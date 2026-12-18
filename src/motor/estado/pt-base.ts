// src/motor/estado/pt-base.ts — P/R base dado por estática com filtro ou de equipada (camada 7b, 613.4b), saído do dados.ts.
import { M, type Ctx, type Estado, type Estatica } from '../nucleo';

// est ptDefinido com filtro (7b, 613.4b): "fichas de criatura suas têm P/R base 3/3" (Poppet Factory); 'equipada': Withercrown (só pBase)
// P/R base que é contagem ({conta}: Aettir and Priwen = sua vida; Porcelain Gallery = quantas criaturas você controla): lido na hora (613.4b)
const ehContaPt = (n: any) => !!n && typeof n === 'object' && !!n.conta;
const ptValor = (e: Estado, n: any, ctx: any) => ehContaPt(n) ? M.qtd(e, n, ctx) : n;
const ptAfetaOk = (s: Estatica) => s.afeta === 'equipada' || (!!s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta));
const ptNumOk = (s: Estatica) => [s.pBase, s.rBase].every(n => n === undefined || Number.isInteger(n) || ehContaPt(n));
const PT_K = ['modo', 'afeta', 'pBase', 'rBase', 'se'];
export const ptFiltroOk = (s: Estatica) => s.modo === 'ptDefinido' && ptAfetaOk(s) && ptNumOk(s)
  && (s.pBase !== undefined || s.rBase !== undefined) && Object.keys(s).every(k => PT_K.includes(k));
/** [P, R] base da estática ptDefinido (número fixo ou contagem lida agora) */
export const ptBase = (e: Estado, s: Estatica, ctx: Ctx) => [ptValor(e, s.pBase, ctx), ptValor(e, s.rBase, ctx)];
