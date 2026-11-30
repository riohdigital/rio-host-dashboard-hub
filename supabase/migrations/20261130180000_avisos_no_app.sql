-- =====================================================================
-- RIOH HOST — AVISOS NO APP (notificações push no celular/computador)
-- =====================================================================
-- Pedido do Dono em 30/11/2026: avisos de check-in e checkout a 5 e a 2 dias,
-- mais os avisos de reservas, operação e sistema (sem os financeiros).
--
-- Peças:
--   push_inscricoes      aparelhos de cada usuário que aceitaram receber avisos
--   push_preferencias    o que cada usuário quer receber (chave ausente = ligado)
--   push_eventos         fila de mudanças de reserva (nova, cancelada, alterada)
--   push_enviados        o que já foi enviado (evita repetir) e histórico na tela
--   push_notificacoes_pendentes()  calcula o que falta enviar agora
--   cron a cada 15 min → Edge Function enviar-avisos (envia o Web Push)
--
-- Multi-inquilino: quem recebe é quem enxerga a reserva/imóvel pelas mesmas
-- regras do RLS (master, permissão reservations_view_all ou acesso ao imóvel).
-- Faxineiras e destinos só de WhatsApp ficam de fora.

-- ---------------------------------------------------------------------
-- 1. Tabelas
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.push_inscricoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  aparelho text,
  falhas integer NOT NULL DEFAULT 0,
  criado_em timestamptz NOT NULL DEFAULT now(),
  ultimo_envio_em timestamptz
);
CREATE INDEX IF NOT EXISTS idx_push_inscricoes_user ON public.push_inscricoes (user_id);
COMMENT ON TABLE public.push_inscricoes IS 'Aparelhos (navegador/app instalado) que aceitaram receber avisos do Rioh Host.';

CREATE TABLE IF NOT EXISTS public.push_preferencias (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  preferencias jsonb NOT NULL DEFAULT '{}'::jsonb,
  atualizado_em timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.push_preferencias IS 'Tipos de aviso no app que cada usuário quer receber. Chave ausente = ligado.';

CREATE TABLE IF NOT EXISTS public.push_eventos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo text NOT NULL CHECK (tipo IN ('nova_reserva', 'reserva_cancelada', 'reserva_alterada')),
  reservation_id uuid NOT NULL REFERENCES public.reservations(id) ON DELETE CASCADE,
  detalhe text,
  criado_em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_push_eventos_criado ON public.push_eventos (criado_em DESC);
COMMENT ON TABLE public.push_eventos IS 'Fila de mudanças de reserva para os avisos no app. Preenchida por gatilho.';

CREATE TABLE IF NOT EXISTS public.push_enviados (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo text NOT NULL,
  chave text NOT NULL,
  titulo text NOT NULL,
  corpo text,
  url text,
  aparelhos integer NOT NULL DEFAULT 0,
  enviado_em timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, tipo, chave)
);
CREATE INDEX IF NOT EXISTS idx_push_enviados_user ON public.push_enviados (user_id, enviado_em DESC);
COMMENT ON TABLE public.push_enviados IS 'Avisos no app já enviados: evita repetição e alimenta o histórico na tela.';

-- ---------------------------------------------------------------------
-- 2. RLS: cada um mexe só no que é seu; a fila fica só para o servidor
-- ---------------------------------------------------------------------
ALTER TABLE public.push_inscricoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_preferencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_enviados ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Avisos: ver os próprios aparelhos" ON public.push_inscricoes;
CREATE POLICY "Avisos: ver os próprios aparelhos" ON public.push_inscricoes
  FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS "Avisos: cadastrar o próprio aparelho" ON public.push_inscricoes;
CREATE POLICY "Avisos: cadastrar o próprio aparelho" ON public.push_inscricoes
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "Avisos: atualizar o próprio aparelho" ON public.push_inscricoes;
CREATE POLICY "Avisos: atualizar o próprio aparelho" ON public.push_inscricoes
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "Avisos: remover o próprio aparelho" ON public.push_inscricoes;
CREATE POLICY "Avisos: remover o próprio aparelho" ON public.push_inscricoes
  FOR DELETE TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Avisos: ver as próprias preferências" ON public.push_preferencias;
CREATE POLICY "Avisos: ver as próprias preferências" ON public.push_preferencias
  FOR SELECT TO authenticated USING (user_id = auth.uid());
DROP POLICY IF EXISTS "Avisos: criar as próprias preferências" ON public.push_preferencias;
CREATE POLICY "Avisos: criar as próprias preferências" ON public.push_preferencias
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "Avisos: alterar as próprias preferências" ON public.push_preferencias;
CREATE POLICY "Avisos: alterar as próprias preferências" ON public.push_preferencias
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Avisos: ver o próprio histórico" ON public.push_enviados;
CREATE POLICY "Avisos: ver o próprio histórico" ON public.push_enviados
  FOR SELECT TO authenticated USING (user_id = auth.uid());

-- push_eventos: sem políticas → só service_role (Edge Function) lê.

-- ---------------------------------------------------------------------
-- 3. Gatilho: mudanças de reserva entram na fila
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.fn_push_evento_reserva()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_hoje date := (now() AT TIME ZONE 'America/Sao_Paulo')::date;
BEGIN
  -- Reservas do passado (importação de histórico, extratos) não viram aviso.
  IF NEW.check_out_date IS NULL OR NEW.check_out_date < v_hoje THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF coalesce(NEW.reservation_status, '') NOT ILIKE '%cancel%' THEN
      INSERT INTO push_eventos (tipo, reservation_id) VALUES ('nova_reserva', NEW.id);
    END IF;
    RETURN NEW;
  END IF;

  -- UPDATE
  IF coalesce(NEW.reservation_status, '') ILIKE '%cancel%'
     AND coalesce(OLD.reservation_status, '') NOT ILIKE '%cancel%' THEN
    INSERT INTO push_eventos (tipo, reservation_id) VALUES ('reserva_cancelada', NEW.id);
  ELSIF coalesce(NEW.reservation_status, '') NOT ILIKE '%cancel%'
     AND (NEW.check_in_date IS DISTINCT FROM OLD.check_in_date
          OR NEW.check_out_date IS DISTINCT FROM OLD.check_out_date
          OR NEW.number_of_guests IS DISTINCT FROM OLD.number_of_guests) THEN
    INSERT INTO push_eventos (tipo, reservation_id, detalhe)
    VALUES (
      'reserva_alterada', NEW.id,
      concat_ws(' · ',
        CASE WHEN NEW.check_in_date IS DISTINCT FROM OLD.check_in_date
               OR NEW.check_out_date IS DISTINCT FROM OLD.check_out_date
             THEN 'era ' || to_char(OLD.check_in_date, 'DD/MM') || '–' || to_char(OLD.check_out_date, 'DD/MM') END,
        CASE WHEN NEW.number_of_guests IS DISTINCT FROM OLD.number_of_guests
             THEN coalesce(OLD.number_of_guests::text, '?') || ' → ' || coalesce(NEW.number_of_guests::text, '?') || ' hóspedes' END)
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_push_evento_reserva ON public.reservations;
CREATE TRIGGER trg_push_evento_reserva
  AFTER INSERT OR UPDATE OF reservation_status, check_in_date, check_out_date, number_of_guests
  ON public.reservations
  FOR EACH ROW EXECUTE FUNCTION public.fn_push_evento_reserva();

-- ---------------------------------------------------------------------
-- 4. Quem recebe os avisos de um imóvel (mesmas regras do RLS de reservas)
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.push_destinatarios(p_property_id uuid)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT up.user_id
  FROM user_profiles up
  WHERE coalesce(up.is_active, true)
    AND coalesce(up.is_destination_only, false) = false
    AND coalesce(up.role, '') <> 'faxineira'
    AND (
      up.role = 'master'
      OR (p_property_id IS NOT NULL AND (
            EXISTS (SELECT 1 FROM user_permissions perm
                    WHERE perm.user_id = up.user_id
                      AND perm.permission_type = 'reservations_view_all'
                      AND perm.permission_value = true)
         OR EXISTS (SELECT 1 FROM user_property_access upa
                    WHERE upa.user_id = up.user_id
                      AND upa.property_id = p_property_id)))
    );
$$;

-- ---------------------------------------------------------------------
-- 5. O que falta enviar agora
-- ---------------------------------------------------------------------
-- Horários (Brasília): lembretes, resumo e operação a partir das 8h;
-- documentos e noites vagas a partir das 9h (noites vagas só às segundas).
-- Mudanças de reserva, faxina atrasada e sistema: assim que acontecem.
CREATE OR REPLACE FUNCTION public.push_notificacoes_pendentes()
RETURNS TABLE (user_id uuid, tipo text, chave text, titulo text, corpo text, linha text, url text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
#variable_conflict use_column
DECLARE
  v_agora timestamp := now() AT TIME ZONE 'America/Sao_Paulo';
  v_hoje date := v_agora::date;
  v_hora time := v_agora::time;
BEGIN
  RETURN QUERY
  WITH
  imovel AS (
    SELECT p.id, coalesce(nullif(trim(p.nickname), ''), p.name) AS nome,
           p.default_checkout_time, p.status
    FROM properties p
  ),
  ativa AS (
    SELECT r.*
    FROM reservations r
    WHERE coalesce(r.reservation_status, '') NOT ILIKE '%cancel%'
  ),
  itens AS (
    -- Lembretes de entrada e saída: 5 e 2 dias antes
    SELECT r.property_id, x.tipo, r.id::text AS chave,
           x.titulo,
           i.nome || ' · ' || coalesce(nullif(trim(r.guest_name), ''), 'Hóspede') || ' · ' || x.verbo || ' ' || to_char(x.dia, 'DD/MM') AS corpo,
           '/reservas?code=' || coalesce(r.reservation_code, '') AS url
    FROM ativa r
    JOIN imovel i ON i.id = r.property_id
    CROSS JOIN LATERAL (VALUES
      ('checkin_5d',  'Check-in em 5 dias',  'entrada', r.check_in_date,  r.check_in_date  = v_hoje + 5),
      ('checkin_2d',  'Check-in em 2 dias',  'entrada', r.check_in_date,  r.check_in_date  = v_hoje + 2),
      ('checkout_5d', 'Checkout em 5 dias',  'saída',   r.check_out_date, r.check_out_date = v_hoje + 5),
      ('checkout_2d', 'Checkout em 2 dias',  'saída',   r.check_out_date, r.check_out_date = v_hoje + 2)
    ) AS x(tipo, titulo, verbo, dia, vale)
    WHERE x.vale AND v_hora >= time '08:00'

    UNION ALL
    -- Resumo do dia: entradas e saídas de hoje (um aviso por pessoa)
    SELECT r.property_id, 'resumo_dia', v_hoje::text || ':' || r.id::text,
           'Hoje',
           CASE WHEN r.check_in_date = v_hoje THEN 'Entrada: ' ELSE 'Saída: ' END
             || i.nome || ' (' || coalesce(nullif(trim(r.guest_name), ''), 'hóspede') || ')',
           '/calendario'
    FROM ativa r
    JOIN imovel i ON i.id = r.property_id
    WHERE (r.check_in_date = v_hoje OR r.check_out_date = v_hoje)
      AND v_hora >= time '08:00'

    UNION ALL
    -- Mudanças de reserva (fila do gatilho, últimas 24h)
    SELECT r.property_id, e.tipo, e.id::text,
           CASE e.tipo WHEN 'nova_reserva' THEN 'Nova reserva'
                       WHEN 'reserva_cancelada' THEN 'Reserva cancelada'
                       ELSE 'Reserva alterada' END,
           i.nome || ' · ' || coalesce(nullif(trim(r.guest_name), ''), 'Hóspede') || ' · '
             || to_char(r.check_in_date, 'DD/MM') || '–' || to_char(r.check_out_date, 'DD/MM')
             || coalesce(' · ' || nullif(r.platform, ''), '')
             || coalesce(' (' || e.detalhe || ')', ''),
           '/reservas?code=' || coalesce(r.reservation_code, '')
    FROM push_eventos e
    JOIN reservations r ON r.id = e.reservation_id
    JOIN imovel i ON i.id = r.property_id
    WHERE e.criado_em > now() - interval '24 hours'

    UNION ALL
    -- Saída e entrada no mesmo dia no mesmo imóvel (próximos 3 dias)
    SELECT s.property_id, 'mesmo_dia', s.property_id::text || ':' || s.check_out_date::text,
           'Saída e entrada no mesmo dia',
           i.nome || ' · ' || to_char(s.check_out_date, 'DD/MM') || ' · faxina entre '
             || to_char(coalesce(s.checkout_time, i.default_checkout_time, time '11:00'), 'HH24:MI')
             || ' e ' || to_char(coalesce(e.checkin_time, time '15:00'), 'HH24:MI'),
           '/calendario'
    FROM ativa s
    JOIN ativa e ON e.property_id = s.property_id AND e.check_in_date = s.check_out_date AND e.id <> s.id
    JOIN imovel i ON i.id = s.property_id
    WHERE s.check_out_date BETWEEN v_hoje AND v_hoje + 3
      AND v_hora >= time '08:00'

    UNION ALL
    -- Checkout próximo sem ninguém responsável pela faxina (próximos 3 dias)
    SELECT r.property_id, 'faxina_sem_responsavel', r.id::text,
           'Faxina sem responsável',
           i.nome || ' · saída ' || to_char(r.check_out_date, 'DD/MM') || ' · nenhuma faxineira atribuída',
           '/gestao-faxinas'
    FROM ativa r
    JOIN imovel i ON i.id = r.property_id
    WHERE r.check_out_date BETWEEN v_hoje AND v_hoje + 3
      AND r.cleaner_user_id IS NULL
      AND r.cleaning_allocation IS NULL
      AND coalesce(r.cleaning_status, 'Pendente') = 'Pendente'
      AND v_hora >= time '08:00'

    UNION ALL
    -- Faxina ainda pendente 3h depois do checkout de hoje
    SELECT r.property_id, 'faxina_atrasada', r.id::text,
           'Faxina ainda pendente',
           i.nome || ' · saída às '
             || to_char(coalesce(r.checkout_time, i.default_checkout_time, time '11:00'), 'HH24:MI')
             || ' e a faxina não foi marcada como realizada',
           '/gestao-faxinas'
    FROM ativa r
    JOIN imovel i ON i.id = r.property_id
    WHERE r.check_out_date = v_hoje
      AND coalesce(r.cleaning_status, 'Pendente') = 'Pendente'
      AND v_hora >= coalesce(r.checkout_time, i.default_checkout_time, time '11:00') + interval '3 hours'

    UNION ALL
    -- Documento do imóvel vencendo: aviso a 30 e a 7 dias
    SELECT d.property_id, 'documento_vencendo',
           d.id::text || CASE WHEN d.expires_at - v_hoje <= 7 THEN ':7' ELSE ':30' END,
           'Documento vencendo',
           i.nome || ' · ' || coalesce(nullif(trim(d.title), ''), d.category, 'Documento')
             || ' vence em ' || to_char(d.expires_at, 'DD/MM')
             || CASE WHEN d.expires_at = v_hoje THEN ' (hoje)'
                     ELSE ' (' || (d.expires_at - v_hoje) || ' dias)' END,
           '/propriedades'
    FROM property_documents d
    JOIN imovel i ON i.id = d.property_id
    WHERE d.expires_at BETWEEN v_hoje AND v_hoje + 30
      AND v_hora >= time '09:00'

    UNION ALL
    -- Noites vagas nos próximos 14 dias (segundas, 9h), a partir de 3 noites
    SELECT i.id, 'noites_vagas', i.id::text || ':' || v_hoje::text,
           'Noites vagas nos próximos 14 dias',
           i.nome || ' · ' || v.livres || ' noites livres até ' || to_char(v_hoje + 13, 'DD/MM'),
           '/precificacao'
    FROM imovel i
    CROSS JOIN LATERAL (
      SELECT count(*)::int AS livres
      FROM generate_series(v_hoje, v_hoje + 13, interval '1 day') AS g(dia)
      WHERE NOT EXISTS (
        SELECT 1 FROM ativa r
        WHERE r.property_id = i.id
          AND r.check_in_date <= g.dia::date
          AND r.check_out_date > g.dia::date)
    ) v
    WHERE coalesce(i.status, 'Ativo') = 'Ativo'
      AND extract(isodow FROM v_hoje) = 1
      AND v_hora >= time '09:00'
      AND v.livres >= 3

    UNION ALL
    -- Sincronização das plataformas parada ou com erro (um aviso por dia)
    SELECT s.property_id, 'sincronizacao_falhou', s.id::text || ':' || v_hoje::text,
           'Sincronização com problema',
           coalesce(i.nome, 'Imóvel') || ' · ' || coalesce(s.platform, 'plataforma') || ' · '
             || CASE WHEN s.last_sync_status = 'error' THEN 'última leitura deu erro'
                     ELSE 'sem leitura há mais de 3 horas' END,
           '/configuracoes'
    FROM channel_sync_sources s
    LEFT JOIN imovel i ON i.id = s.property_id
    WHERE s.is_active
      AND (s.last_sync_status = 'error'
           OR s.last_sync_at IS NULL
           OR s.last_sync_at < now() - interval '3 hours')

    UNION ALL
    -- Itens da sincronização esperando revisão
    SELECT p.property_id, 'sincronizacao_pendente', p.id::text,
           'Reserva para revisar',
           coalesce(i.nome || ' · ', '') || coalesce(nullif(trim(p.summary), ''), 'A sincronização encontrou algo que precisa de você'),
           '/configuracoes'
    FROM reservation_sync_pending p
    LEFT JOIN imovel i ON i.id = p.property_id
    WHERE p.status = 'pending'
      AND p.created_at > now() - interval '3 days'
  )
  SELECT DISTINCT ON (d.uid, it.tipo, it.chave, it.corpo)
         d.uid, it.tipo, it.chave, it.titulo, it.corpo, it.corpo, it.url
  FROM itens it
  CROSS JOIN LATERAL (SELECT pd AS uid FROM push_destinatarios(it.property_id) pd) d
  WHERE EXISTS (SELECT 1 FROM push_inscricoes pi WHERE pi.user_id = d.uid)
    AND coalesce((SELECT (pp.preferencias ->> it.tipo)::boolean
                  FROM push_preferencias pp WHERE pp.user_id = d.uid), true)
    AND NOT EXISTS (
      SELECT 1 FROM push_enviados pe
      WHERE pe.user_id = d.uid AND pe.tipo = it.tipo
        AND (pe.chave = it.chave
             -- resumo do dia: um só por dia (chave "data:reserva")
             OR (it.tipo = 'resumo_dia' AND pe.chave LIKE split_part(it.chave, ':', 1) || ':%')))
  ORDER BY d.uid, it.tipo, it.chave, it.corpo;
END;
$$;

REVOKE ALL ON FUNCTION public.push_notificacoes_pendentes() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.push_notificacoes_pendentes() TO service_role;
REVOKE ALL ON FUNCTION public.push_destinatarios(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.push_destinatarios(uuid) TO service_role;

-- ---------------------------------------------------------------------
-- 6. Chaves VAPID e segredo do cron ficam no Vault (nunca no código).
--    Criadas fora desta migration: vault.create_secret(<valor>, 'push_vapid_publica' |
--    'push_vapid_privada' | 'push_cron_secret'). Só o servidor lê.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.push_config()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, vault
AS $$
  SELECT jsonb_object_agg(name, decrypted_secret)
  FROM vault.decrypted_secrets
  WHERE name IN ('push_vapid_publica', 'push_vapid_privada', 'push_cron_secret');
$$;
REVOKE ALL ON FUNCTION public.push_config() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.push_config() TO service_role;

-- ---------------------------------------------------------------------
-- 7. Rotina: a cada 15 min chama a Edge Function; limpeza diária
-- ---------------------------------------------------------------------
DO $$
BEGIN
  PERFORM cron.unschedule('enviar-avisos-no-app') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'enviar-avisos-no-app');
  PERFORM cron.unschedule('limpar-avisos-no-app') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'limpar-avisos-no-app');
END $$;

SELECT cron.schedule(
  'enviar-avisos-no-app',
  '*/15 * * * *',
  $cron$
  SELECT net.http_post(
    url := 'https://cwcauobnbmzjpqjmmomc.supabase.co/functions/v1/enviar-avisos',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'push_cron_secret')),
    body := '{"acao":"rodada"}'::jsonb,
    timeout_milliseconds := 30000
  );
  $cron$
);

SELECT cron.schedule(
  'limpar-avisos-no-app',
  '17 6 * * *',
  $cron$
  DELETE FROM public.push_eventos WHERE criado_em < now() - interval '30 days';
  DELETE FROM public.push_enviados WHERE enviado_em < now() - interval '120 days';
  DELETE FROM public.push_inscricoes WHERE falhas >= 5;
  $cron$
);
