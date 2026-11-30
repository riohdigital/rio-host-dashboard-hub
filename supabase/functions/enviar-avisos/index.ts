/**
 * enviar-avisos
 *
 * Avisos no app (Web Push) — pedido do Dono em 30/11/2026.
 *
 * Ações (corpo { acao }):
 * - "rodada": chamada pelo cron a cada 15 min com o cabeçalho x-cron-secret.
 *   Lê public.push_notificacoes_pendentes() (o banco decide o quê, para quem e
 *   quando), agrupa por pessoa e tipo, envia para cada aparelho e registra em
 *   push_enviados para não repetir.
 * - "chave": devolve a chave pública VAPID para o app inscrever o aparelho.
 * - "teste": envia um aviso de teste para os aparelhos de quem pediu.
 *
 * As chaves VAPID e o segredo do cron ficam no Vault do Supabase
 * (push_vapid_publica, push_vapid_privada, push_cron_secret), lidos pela
 * função public.push_config(), que só o service_role executa.
 */

import { serve } from 'https://deno.land/std@0.190.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.3';
import webpush from 'npm:web-push@3.6.7';

import { corsHeaders, jsonResponse } from '../_shared/reservationSync.ts';

/** Cliente do Supabase (o tipo vem do esm.sh, sem declaração aqui) */
type Cliente = ReturnType<typeof createClient>;

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const CONTATO_VAPID = 'mailto:rioh.host@gmail.com';

/** Máximo de linhas no corpo de um aviso agrupado */
const MAX_LINHAS = 6;

interface Pendente {
  user_id: string;
  tipo: string;
  chave: string;
  titulo: string;
  corpo: string;
  linha: string;
  url: string;
}

interface Inscricao {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  falhas: number;
}

interface Aviso {
  titulo: string;
  corpo: string;
  url: string;
  tag: string;
}

/** Título quando vários avisos do mesmo tipo saem juntos */
function tituloAgrupado(tipo: string, quantidade: number, tituloUnico: string): string {
  const mapa: Record<string, string> = {
    checkin_5d: `${quantidade} check-ins em 5 dias`,
    checkin_2d: `${quantidade} check-ins em 2 dias`,
    checkout_5d: `${quantidade} checkouts em 5 dias`,
    checkout_2d: `${quantidade} checkouts em 2 dias`,
    nova_reserva: `${quantidade} novas reservas`,
    reserva_cancelada: `${quantidade} reservas canceladas`,
    reserva_alterada: `${quantidade} reservas alteradas`,
    faxina_sem_responsavel: `${quantidade} faxinas sem responsável`,
    faxina_atrasada: `${quantidade} faxinas ainda pendentes`,
    documento_vencendo: `${quantidade} documentos vencendo`,
    noites_vagas: `Noites vagas em ${quantidade} imóveis`,
    sincronizacao_falhou: `Sincronização com problema (${quantidade})`,
    sincronizacao_pendente: `${quantidade} reservas para revisar`,
    mesmo_dia: `${quantidade} trocas de hóspede no mesmo dia`,
  };
  return mapa[tipo] ?? `${tituloUnico} (${quantidade})`;
}

/** Junta os itens de um mesmo tipo num aviso só (o resumo do dia é sempre um só) */
export function montarAviso(itens: Pendente[]): Aviso {
  const primeiro = itens[0];
  const tag = `${primeiro.tipo}:${primeiro.chave.split(':')[0]}`;
  if (primeiro.tipo === 'resumo_dia') {
    const entradas = itens.filter((i) => i.linha.startsWith('Entrada')).length;
    const saidas = itens.length - entradas;
    const partes = [
      entradas ? `${entradas} ${entradas === 1 ? 'entrada' : 'entradas'}` : '',
      saidas ? `${saidas} ${saidas === 1 ? 'saída' : 'saídas'}` : '',
    ].filter(Boolean);
    return {
      titulo: `Hoje: ${partes.join(' e ')}`,
      corpo: linhas(itens),
      url: primeiro.url,
      tag: `resumo_dia:${primeiro.chave.split(':')[0]}`,
    };
  }
  if (itens.length === 1) {
    return { titulo: primeiro.titulo, corpo: primeiro.corpo, url: primeiro.url, tag };
  }
  const urls = new Set(itens.map((i) => i.url.split('?')[0]));
  return {
    titulo: tituloAgrupado(primeiro.tipo, itens.length, primeiro.titulo),
    corpo: linhas(itens),
    // Vários itens: abre a lista da página, sem filtro de um código só
    url: urls.size === 1 ? [...urls][0] : '/dashboard',
    tag,
  };
}

function linhas(itens: Pendente[]): string {
  const texto = itens.slice(0, MAX_LINHAS).map((i) => i.linha);
  if (itens.length > MAX_LINHAS) texto.push(`e mais ${itens.length - MAX_LINHAS}`);
  return texto.join('\n');
}

async function lerConfig(admin: Cliente): Promise<Record<string, string>> {
  const { data, error } = await admin.rpc('push_config');
  if (error) throw new Error(`Configuração dos avisos indisponível: ${error.message}`);
  return (data ?? {}) as Record<string, string>;
}

async function enviarParaAparelhos(admin: Cliente, inscricoes: Inscricao[], aviso: Aviso): Promise<number> {
  let entregues = 0;
  const payload = JSON.stringify(aviso);
  for (const ins of inscricoes) {
    try {
      await webpush.sendNotification(
        { endpoint: ins.endpoint, keys: { p256dh: ins.p256dh, auth: ins.auth } },
        payload,
        { TTL: 60 * 60 * 24, urgency: 'normal' },
      );
      entregues++;
      await admin.from('push_inscricoes')
        .update({ falhas: 0, ultimo_envio_em: new Date().toISOString() })
        .eq('id', ins.id);
    } catch (erro) {
      const status = (erro as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) {
        // Aparelho desinstalou o app ou revogou a permissão
        await admin.from('push_inscricoes').delete().eq('id', ins.id);
      } else {
        console.error('Falha ao enviar aviso', status, (erro as Error).message);
        await admin.from('push_inscricoes').update({ falhas: ins.falhas + 1 }).eq('id', ins.id);
      }
    }
  }
  return entregues;
}

async function rodada(admin: Cliente): Promise<Record<string, number>> {
  const { data: pendentes, error } = await admin.rpc('push_notificacoes_pendentes');
  if (error) throw new Error(`Falha ao calcular avisos: ${error.message}`);
  const lista = (pendentes ?? []) as Pendente[];
  if (!lista.length) return { pendentes: 0, avisos: 0, entregues: 0 };

  const usuarios = [...new Set(lista.map((p) => p.user_id))];
  const { data: inscricoesData } = await admin
    .from('push_inscricoes')
    .select('id, user_id, endpoint, p256dh, auth, falhas')
    .in('user_id', usuarios);
  const inscricoes = (inscricoesData ?? []) as Inscricao[];

  // Agrupa por pessoa + tipo
  const grupos = new Map<string, Pendente[]>();
  for (const p of lista) {
    const k = `${p.user_id}|${p.tipo}`;
    grupos.set(k, [...(grupos.get(k) ?? []), p]);
  }

  let avisos = 0;
  let entregues = 0;
  for (const itens of grupos.values()) {
    const userId = itens[0].user_id;
    const aparelhos = inscricoes.filter((i) => i.user_id === userId);
    if (!aparelhos.length) continue;
    const aviso = montarAviso(itens);
    const qtd = await enviarParaAparelhos(admin, aparelhos, aviso);
    avisos++;
    entregues += qtd;
    // Só registra quando chegou a algum aparelho; falha passageira tenta de novo na próxima rodada
    if (qtd > 0) {
      await admin.from('push_enviados').upsert(
        itens.map((i) => ({
          user_id: i.user_id, tipo: i.tipo, chave: i.chave,
          titulo: i.titulo, corpo: i.corpo, url: i.url, aparelhos: qtd,
        })),
        { onConflict: 'user_id,tipo,chave', ignoreDuplicates: true },
      );
    }
  }
  return { pendentes: lista.length, avisos, entregues };
}

serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return jsonResponse({ error: 'Método não permitido' }, 405);

  let acao = '';
  try {
    acao = String((await req.json())?.acao || '');
  } catch {
    return jsonResponse({ error: 'Pedido inválido' }, 400);
  }

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

  let config: Record<string, string>;
  try {
    config = await lerConfig(admin);
  } catch (e) {
    return jsonResponse({ error: (e as Error).message }, 500);
  }
  if (!config.push_vapid_publica || !config.push_vapid_privada) {
    return jsonResponse({ error: 'Chaves dos avisos não configuradas' }, 500);
  }
  webpush.setVapidDetails(CONTATO_VAPID, config.push_vapid_publica, config.push_vapid_privada);

  // Cron
  if (acao === 'rodada') {
    const segredo = req.headers.get('x-cron-secret') ?? '';
    if (!config.push_cron_secret || segredo !== config.push_cron_secret) {
      return jsonResponse({ error: 'Não autorizado' }, 401);
    }
    try {
      return jsonResponse({ ok: true, ...(await rodada(admin)) });
    } catch (e) {
      console.error(e);
      return jsonResponse({ ok: false, error: (e as Error).message }, 500);
    }
  }

  // Ações do app: exigem login
  const authHeader = req.headers.get('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) return jsonResponse({ error: 'Não autorizado' }, 401);
  const db = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
    auth: { persistSession: false },
  });
  const { data: userData, error: userError } = await db.auth.getUser();
  if (userError || !userData.user) return jsonResponse({ error: 'Não autorizado' }, 401);

  if (acao === 'chave') return jsonResponse({ chave: config.push_vapid_publica });

  if (acao === 'teste') {
    const { data } = await admin
      .from('push_inscricoes')
      .select('id, user_id, endpoint, p256dh, auth, falhas')
      .eq('user_id', userData.user.id);
    const aparelhos = (data ?? []) as Inscricao[];
    if (!aparelhos.length) return jsonResponse({ ok: false, error: 'Nenhum aparelho ativado' }, 400);
    const entregues = await enviarParaAparelhos(admin, aparelhos, {
      titulo: 'Avisos ativados',
      corpo: 'Este aparelho vai receber os avisos do Rioh Host.',
      url: '/anfitriao-alerta',
      tag: 'teste',
    });
    return jsonResponse({ ok: entregues > 0, aparelhos: aparelhos.length, entregues });
  }

  return jsonResponse({ error: 'Ação desconhecida' }, 400);
});
