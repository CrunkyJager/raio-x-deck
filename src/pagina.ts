// T63 pedaço 1: o estado que as partes da página trocam entre si (era window.RAIOX_*), agora com tipo.
// window.RAIOX e window.RAIOX_TESTE seguem espelhados porque ferramentas de fora leem deles
// (ferramentas/partida.mjs, calibra/banco_mesa.py, coleta.py…); o código do src lê só daqui.
import type { RaioX } from './analise/analise';
import type { Analise, Dic } from './analise/tipos';

/** resultado do teste das trocas na Mesa, que a tela Trocas desenha (vale para este deck e estas trocas) */
interface ResultadoTeste {
  deck: Analise; N: number; nOp: number; base: any; todas: any;
  pares: { out: string; inn: string; d: any; se: any; ok: any; wr: any; cSai: any; cEntra: any }[];
  testadas: string[];
}
/** metas do Montar (por tema, bracket e orçamento), que a análise usa com raiox:refsMeta ligado */
type Metas = (on: Set<string>, I: Set<string>, d: any, tb: string) => Dic<any>;

export const pagina = {
  /** a API da análise (analise.ts); null até a análise subir */
  raioX: null as RaioX | null,
  /** gancho que desenha o #out (Saida.svelte); o main.ts liga, no node (mede.js) fica vazio */
  saida: null as ((out: Element, A: Analise) => void) | null,
  teste: null as ResultadoTeste | null,
  /** Trocas → Mesa → "Testar trocas": volta para a tela Trocas no fim */
  volta: null as 'trocas' | null,
  /** Trocas → "Jogar ao vivo com as trocas": a partida ao vivo começa sozinha */
  vivoJa: false,
  metas: null as Metas | null,
  /** a construção guiada (objeto G) e o texto/deck do Montar, para olhar no console */
  guiado: null as unknown,
  montar: null as unknown,
  /** Felipe 03/12 (Reportar problema): o que a Mesa sabe da partida aberta (mesa, turno, registro); null fora da Mesa */
  contextoMesa: null as (() => { mesa: string; turno: number | null; registro: string[]; escolhas?: string[] }) | null,
};

export function definirRaioX(R: RaioX) { pagina.raioX = R; window.RAIOX = R; }
export function definirTeste(T: ResultadoTeste) { pagina.teste = T; window.RAIOX_TESTE = T; }
