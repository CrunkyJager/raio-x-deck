// src/motor/pilha/dividir.ts — "divida N entre um, dois ou três alvos" (CR 601.2d): saiu de pilha/escolher.ts (teto de tamanho).
import { M, type AlvoEscolhido, type Ctx, type Efeito, type Estado, type Obj, type Responder } from '../nucleo';

// CR 601.2d: "distribua N entre…": quem conjura/põe na pilha divide agora, ao menos 1 para cada alvo; a parte fica
// no alvo escolhido (esc.n). Alvo ilegal perde a parte (608.2b). N = o qtd do efeito do alvo com a condição valendo (Shatterskull: X≥6 é 2X)
export const totalDividir = (e: Estado, fx: Efeito[], i: number, ctx: Ctx) => { const us = (fx || []).filter((x: Efeito) => x.em && x.em.alvo === i);
  const f = us.find(x => { try { return !x.se || M.condicao(e, x.se, ctx); } catch (_) { return false; } }) || us[0], q = f && f.qtd;
  return typeof q === 'number' ? q : q === 'X' ? ctx.x || 0 : q ? Math.max(0, M.qtdDe(e, q, ctx)) : 0; };   // {conta:{de:'X'}}: o X já anunciado (601.2b)
export function dividir(e: Estado, j: number, fx: Efeito[], i: number, lista: AlvoEscolhido[], ctx: Ctx, ask: Responder) {
  for (let k = 0, resto = totalDividir(e, fx, i, ctx); k < lista.length; k++) {
    const faltam = lista.length - k - 1, mx = resto - faltam;
    const ops = Array.from({ length: Math.max(1, mx) }, (_, v) => ({ a: 'dividir', v: Math.max(1, mx) - v }));
    const n = k === lista.length - 1 ? resto : ask(j, 'dividir', ops, { i, k }).v;
    lista[k].n = n; resto -= n;
  }
}
M.parteDividida = (ctx: Ctx, f: Efeito, alvoObj: Obj, jog?: number) => {
  const ia = f.em && typeof f.em.alvo === 'number' ? f.em.alvo : -1, def = ia >= 0 && (ctx.defAlvos || [])[ia];
  if (!def || def.dividir !== true) return null;
  const x = (ctx.alvos[ia] || []).find((a: AlvoEscolhido) => jog !== undefined ? a.jog === jog : a.o === alvoObj.id);
  return x ? x.n || 0 : 0;
};
