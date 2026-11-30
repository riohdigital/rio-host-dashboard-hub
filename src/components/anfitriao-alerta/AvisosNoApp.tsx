import React, { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { BellOff, BellRing, Send, Smartphone, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import BotaoInstalarApp from '@/components/pwa/BotaoInstalarApp';
import {
  CATALOGO_AVISOS,
  ativarNesteAparelho,
  desativarNesteAparelho,
  enviarTeste,
  estadoDoAparelho,
  type EstadoAparelho,
} from '@/lib/avisosNoApp';

interface Aparelho {
  id: string;
  aparelho: string | null;
  criado_em: string;
  ultimo_envio_em: string | null;
}

interface Enviado {
  id: string;
  titulo: string;
  corpo: string | null;
  enviado_em: string;
}

const dataCurta = (iso: string) => format(new Date(iso), "dd/MM 'às' HH:mm", { locale: ptBR });

/**
 * Aba "No app" do Anfitrião Alerta: ativa os avisos neste aparelho e escolhe
 * quais tipos receber. As preferências são da pessoa (valem em todos os aparelhos).
 */
const AvisosNoApp = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [estado, setEstado] = useState<EstadoAparelho | 'carregando'>('carregando');
  const [ocupado, setOcupado] = useState(false);
  const [preferencias, setPreferencias] = useState<Record<string, boolean>>({});
  const [aparelhos, setAparelhos] = useState<Aparelho[]>([]);
  const [enviados, setEnviados] = useState<Enviado[]>([]);

  const carregar = useCallback(async () => {
    if (!user) return;
    const [pref, apar, hist] = await Promise.all([
      supabase.from('push_preferencias').select('preferencias').eq('user_id', user.id).maybeSingle(),
      supabase.from('push_inscricoes').select('id, aparelho, criado_em, ultimo_envio_em').order('criado_em', { ascending: false }),
      supabase.from('push_enviados').select('id, titulo, corpo, enviado_em').order('enviado_em', { ascending: false }).limit(15),
    ]);
    setPreferencias((pref.data?.preferencias as Record<string, boolean> | null) ?? {});
    setAparelhos((apar.data as Aparelho[] | null) ?? []);
    setEnviados((hist.data as Enviado[] | null) ?? []);
  }, [user]);

  useEffect(() => {
    void estadoDoAparelho().then(setEstado).then(carregar);
  }, [carregar]);

  const executar = async (acao: () => Promise<void>, sucesso: string) => {
    setOcupado(true);
    try {
      await acao();
      toast({ title: sucesso });
      setEstado(await estadoDoAparelho());
      await carregar();
    } catch (e) {
      toast({ title: 'Não deu certo', description: (e as Error).message, variant: 'destructive' });
      setEstado(await estadoDoAparelho());
    } finally {
      setOcupado(false);
    }
  };

  const alternar = async (tipo: string) => {
    if (!user) return;
    const novas = { ...preferencias, [tipo]: !(preferencias[tipo] ?? true) };
    setPreferencias(novas);
    const { error } = await supabase
      .from('push_preferencias')
      .upsert({ user_id: user.id, preferencias: novas, atualizado_em: new Date().toISOString() });
    if (error) {
      setPreferencias(preferencias);
      toast({ title: 'Não foi possível salvar', description: error.message, variant: 'destructive' });
    }
  };

  const removerAparelho = async (id: string) => {
    const { error } = await supabase.from('push_inscricoes').delete().eq('id', id);
    if (error) toast({ title: 'Não foi possível remover', description: error.message, variant: 'destructive' });
    setEstado(await estadoDoAparelho());
    await carregar();
  };

  return (
    <div className="min-w-0 space-y-6 [overflow-wrap:anywhere]">
      {/* Este aparelho */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Smartphone className="h-5 w-5" /> Este aparelho
          </CardTitle>
          <CardDescription>
            Os avisos chegam como notificação do celular ou do computador, mesmo com o app fechado.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {estado === 'carregando' && <p className="text-sm text-muted-foreground">Verificando…</p>}

          {estado === 'ios-instalar' && (
            <div className="space-y-3 text-sm">
              <p>No iPhone, os avisos só funcionam com o app instalado na Tela de Início (iOS 16.4 ou mais recente).</p>
              <BotaoInstalarApp />
              <p className="text-muted-foreground">Depois de instalar, abra o Rioh Host pelo ícone e volte a esta tela.</p>
            </div>
          )}

          {estado === 'sem-suporte' && (
            <p className="text-sm text-muted-foreground">Este navegador não recebe notificações. Use o Chrome, o Edge ou o app instalado.</p>
          )}

          {estado === 'bloqueado' && (
            <p className="text-sm">
              As notificações estão bloqueadas para o Rioh Host neste navegador. Libere em
              <strong> Configurações do site → Notificações → Permitir</strong> (ícone de cadeado ao lado do endereço) e recarregue a página.
            </p>
          )}

          {estado === 'desativado' && (
            <Button
              disabled={ocupado}
              onClick={() => executar(ativarNesteAparelho, 'Avisos ativados neste aparelho')}
              className="gap-2 max-lg:min-h-11 max-lg:w-full"
            >
              <BellRing className="h-4 w-4" /> Ativar avisos neste aparelho
            </Button>
          )}

          {estado === 'ativado' && (
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Button
                disabled={ocupado}
                onClick={() => executar(enviarTeste, 'Aviso de teste enviado')}
                className="gap-2 max-lg:min-h-11"
              >
                <Send className="h-4 w-4" /> Enviar aviso de teste
              </Button>
              <Button
                variant="outline"
                disabled={ocupado}
                onClick={() => executar(desativarNesteAparelho, 'Avisos desativados neste aparelho')}
                className="gap-2 max-lg:min-h-11"
              >
                <BellOff className="h-4 w-4" /> Desativar neste aparelho
              </Button>
            </div>
          )}

          {aparelhos.length > 0 && (
            <div className="border-t pt-3">
              <p className="mb-2 text-sm font-medium">Aparelhos que recebem seus avisos</p>
              <ul className="space-y-1">
                {aparelhos.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="min-w-0">
                      {a.aparelho || 'Aparelho'}
                      <span className="text-muted-foreground"> · desde {dataCurta(a.criado_em)}</span>
                    </span>
                    <Button variant="ghost" size="icon" aria-label="Remover aparelho" onClick={() => removerAparelho(a.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* O que receber */}
      {CATALOGO_AVISOS.map((grupo) => (
        <Card key={grupo.grupo}>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">{grupo.grupo}</CardTitle>
          </CardHeader>
          <CardContent className="divide-y">
            {grupo.tipos.map((t) => (
              <label key={t.tipo} className="flex cursor-pointer items-center justify-between gap-4 py-3">
                <span className="min-w-0">
                  <span className="block font-medium">{t.titulo}</span>
                  <span className="block text-sm text-muted-foreground">{t.descricao}</span>
                </span>
                <Switch checked={preferencias[t.tipo] ?? true} onCheckedChange={() => alternar(t.tipo)} />
              </label>
            ))}
          </CardContent>
        </Card>
      ))}

      {/* Histórico */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Últimos avisos</CardTitle>
        </CardHeader>
        <CardContent>
          {enviados.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum aviso enviado ainda.</p>
          ) : (
            <ul className="divide-y">
              {enviados.map((e) => (
                <li key={e.id} className="py-2 text-sm">
                  <span className="font-medium">{e.titulo}</span>
                  <span className="text-muted-foreground"> · {dataCurta(e.enviado_em)}</span>
                  {e.corpo && <span className="block text-muted-foreground">{e.corpo}</span>}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AvisosNoApp;
