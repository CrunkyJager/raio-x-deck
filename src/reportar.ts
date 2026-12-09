// Felipe 03/12: botão "Reportar problema" para os testers. Grava um documento novo (id automático) na coleção
// reportes do Firestore, pela API REST com a apiKey pública (sem o SDK, como src/mesa/faltas.ts). Quem protege é a
// regra (firestore.rules): qualquer um cria, com campos e tamanhos fixos; ninguém lê pelo site. O Felipe lê com
// ferramentas/reportes.mjs (conta do projeto).

import { cabecalhos } from './conta/firebase';   // App Check (desligado sem SITE_KEY)
const PROJ = 'raiox-do-deck', KEY = 'AIzaSyACRqJt9UWt3bWJG7AXCV3n1X27_aVgenE';
const URL_COL = `https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents/reportes?key=${KEY}`;

export type TipoReporte = 'erro' | 'duvida' | 'sugestao';
/** o que vai junto sem o tester escrever (a Mesa preenche deck, mesa, turno e registro quando há partida) */
export type Contexto = { deck: string; mesa: string; turno: number | null; registro: string[] };
export const LIMITE = { texto: 4000, contato: 150, deck: 1500, mesa: 600, registro: 12000, ua: 400, pagina: 200, versao: 40 };

const corta = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
/** o registro vai com as linhas mais novas: corta do começo se passar do limite */
const cortaRegistro = (l: string[]) => { let s = l.join('\n'); while (s.length > LIMITE.registro && l.length) { l = l.slice(1); s = l.join('\n'); } return s; };

/** monta os campos do documento (exportado para o teste) */
export function camposDoReporte(tipo: TipoReporte, texto: string, contato: string, ctx: Contexto) {
  const S = (v: string) => ({ stringValue: v });
  return {
    tipo: S(tipo), texto: S(corta(texto.trim(), LIMITE.texto)), contato: S(corta(contato.trim(), LIMITE.contato)),
    versao: S(corta(String((window as any).RAIOX_V || ''), LIMITE.versao)), pagina: S(corta(location.hash || '#', LIMITE.pagina)),
    deck: S(corta(ctx.deck, LIMITE.deck)), mesa: S(corta(ctx.mesa, LIMITE.mesa)), turno: { integerValue: String(ctx.turno ?? 0) },
    registro: S(cortaRegistro(ctx.registro.slice(-30))), ua: S(corta(navigator.userAgent, LIMITE.ua)), em: { timestampValue: new Date().toISOString() },
  };
}

/** true = gravou; false = sem internet ou recusado (a tela avisa) */
export async function mandarReporte(tipo: TipoReporte, texto: string, contato: string, ctx: Contexto): Promise<boolean> {
  try {
    const r = await fetch(URL_COL, { method: 'POST', headers: await cabecalhos(), body: JSON.stringify({ fields: camposDoReporte(tipo, texto, contato, ctx) }) });
    return r.ok;
  } catch (_) { return false; }
}
