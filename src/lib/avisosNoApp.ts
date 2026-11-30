/**
 * Avisos no app (Web Push) — pedido do Dono em 30/11/2026.
 *
 * O aparelho se inscreve no navegador, a inscrição vai para
 * public.push_inscricoes e o servidor (Edge Function enviar-avisos, a cada
 * 15 min) manda os avisos. As chaves `tipo` abaixo são as mesmas de
 * public.push_notificacoes_pendentes(); chave ausente nas preferências = ligado.
 */
import { supabase } from '@/integrations/supabase/client';
import { ehIOS } from '@/lib/pwa';

export interface TipoAviso {
  tipo: string;
  titulo: string;
  descricao: string;
}

export interface GrupoAvisos {
  grupo: string;
  tipos: TipoAviso[];
}

export const CATALOGO_AVISOS: GrupoAvisos[] = [
  {
    grupo: 'Reservas',
    tipos: [
      { tipo: 'checkin_5d', titulo: 'Check-in em 5 dias', descricao: 'Às 8h, cinco dias antes da entrada' },
      { tipo: 'checkin_2d', titulo: 'Check-in em 2 dias', descricao: 'Às 8h, dois dias antes da entrada' },
      { tipo: 'checkout_5d', titulo: 'Checkout em 5 dias', descricao: 'Às 8h, cinco dias antes da saída' },
      { tipo: 'checkout_2d', titulo: 'Checkout em 2 dias', descricao: 'Às 8h, dois dias antes da saída' },
      { tipo: 'resumo_dia', titulo: 'Resumo do dia', descricao: 'Às 8h, as entradas e saídas de hoje' },
      { tipo: 'nova_reserva', titulo: 'Nova reserva', descricao: 'Assim que uma reserva entra no sistema' },
      { tipo: 'reserva_cancelada', titulo: 'Reserva cancelada', descricao: 'Assim que uma reserva é cancelada' },
      { tipo: 'reserva_alterada', titulo: 'Reserva alterada', descricao: 'Quando mudam as datas ou o número de hóspedes' },
      { tipo: 'mesmo_dia', titulo: 'Saída e entrada no mesmo dia', descricao: 'Nos próximos 3 dias, para garantir a faxina a tempo' },
    ],
  },
  {
    grupo: 'Operação',
    tipos: [
      { tipo: 'faxina_sem_responsavel', titulo: 'Faxina sem responsável', descricao: 'Checkout nos próximos 3 dias sem faxineira atribuída' },
      { tipo: 'faxina_atrasada', titulo: 'Faxina ainda pendente', descricao: '3 horas depois do checkout, se a faxina não foi marcada como realizada' },
      { tipo: 'documento_vencendo', titulo: 'Documento vencendo', descricao: 'Dedetização, contratos e outros, 30 e 7 dias antes' },
      { tipo: 'noites_vagas', titulo: 'Noites vagas', descricao: 'Segundas às 9h, imóveis com 3 ou mais noites livres nos próximos 14 dias' },
    ],
  },
  {
    grupo: 'Sistema',
    tipos: [
      { tipo: 'sincronizacao_falhou', titulo: 'Sincronização com problema', descricao: 'Leitura do Airbnb/Booking com erro ou parada há mais de 3 horas' },
      { tipo: 'sincronizacao_pendente', titulo: 'Reserva para revisar', descricao: 'A sincronização encontrou algo que precisa de você' },
    ],
  },
];

export type EstadoAparelho =
  | 'sem-suporte'          // navegador não tem Web Push
  | 'ios-instalar'         // iPhone fora do app instalado: precisa instalar antes
  | 'bloqueado'            // a pessoa negou a permissão no navegador
  | 'desativado'           // pode ativar
  | 'ativado';             // este aparelho já recebe

const rodandoInstalado = () =>
  window.matchMedia?.('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const temSuporte = () =>
  typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

async function registroSW(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null;
  const existente = await navigator.serviceWorker.getRegistration();
  if (existente) return existente;
  // Em desenvolvimento o SW não existe; espera o registro do AvisoAtualizacao
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise<null>((r) => setTimeout(() => r(null), 4000)),
  ]);
}

export async function estadoDoAparelho(): Promise<EstadoAparelho> {
  if (!temSuporte()) return ehIOS() && !rodandoInstalado() ? 'ios-instalar' : 'sem-suporte';
  if (Notification.permission === 'denied') return 'bloqueado';
  const reg = await registroSW();
  const inscricao = await reg?.pushManager.getSubscription();
  if (!inscricao) return 'desativado';
  // Garante que o banco conhece este aparelho (pode ter sido limpo)
  await salvarInscricao(inscricao).catch(() => undefined);
  return 'ativado';
}

function base64UrlParaBytes(base64: string): Uint8Array {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const bruto = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bruto, (c) => c.charCodeAt(0));
}

function nomeDoAparelho(): string {
  const ua = navigator.userAgent;
  const so = /iphone|ipad/i.test(ua) ? 'iPhone/iPad' : /android/i.test(ua) ? 'Android' : /mac/i.test(ua) ? 'Mac' : /windows/i.test(ua) ? 'Windows' : 'Navegador';
  const nav = /edg\//i.test(ua) ? 'Edge' : /chrome|crios/i.test(ua) ? 'Chrome' : /firefox|fxios/i.test(ua) ? 'Firefox' : /safari/i.test(ua) ? 'Safari' : '';
  return [so, nav, rodandoInstalado() ? '(app)' : ''].filter(Boolean).join(' ');
}

async function salvarInscricao(inscricao: PushSubscription): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Faça login de novo');
  const json = inscricao.toJSON();
  const { error } = await supabase
    .from('push_inscricoes')
    .upsert(
      {
        user_id: user.id,
        endpoint: inscricao.endpoint,
        p256dh: json.keys?.p256dh ?? '',
        auth: json.keys?.auth ?? '',
        aparelho: nomeDoAparelho(),
      },
      { onConflict: 'endpoint' },
    );
  if (error) throw new Error(error.message);
}

/** Pede a permissão, inscreve o aparelho e salva no banco */
export async function ativarNesteAparelho(): Promise<void> {
  const permissao = await Notification.requestPermission();
  if (permissao !== 'granted') throw new Error('Permissão de notificações não concedida');
  const reg = await registroSW();
  if (!reg) throw new Error('O app ainda está carregando. Tente de novo em alguns segundos.');

  const { data, error } = await supabase.functions.invoke('enviar-avisos', { body: { acao: 'chave' } });
  if (error || !data?.chave) throw new Error('Não foi possível obter a chave dos avisos');

  let inscricao = await reg.pushManager.getSubscription();
  if (!inscricao) {
    inscricao = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: base64UrlParaBytes(data.chave),
    });
  }
  await salvarInscricao(inscricao);
}

export async function desativarNesteAparelho(): Promise<void> {
  const reg = await registroSW();
  const inscricao = await reg?.pushManager.getSubscription();
  if (!inscricao) return;
  await supabase.from('push_inscricoes').delete().eq('endpoint', inscricao.endpoint);
  await inscricao.unsubscribe();
}

export async function enviarTeste(): Promise<void> {
  const { data, error } = await supabase.functions.invoke('enviar-avisos', { body: { acao: 'teste' } });
  if (error || !data?.ok) throw new Error(data?.error || 'O aviso de teste não chegou a nenhum aparelho');
}
