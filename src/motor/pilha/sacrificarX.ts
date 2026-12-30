// src/motor/pilha/sacrificarX.ts — "As an additional cost to cast this spell, you may sacrifice one or more creatures"
// (Plumb the Forbidden, CR 601.2b): custoAd com sacrificar.qtd 'X'. Quantas é anunciado ao conjurar; 0 tira o sacrifício.
// Casualty N (702.153a: "you may sacrifice a creature with power N or greater. When you do, copy this spell", Cut Your Losses):
// o mesmo custo com xMax 1 e f poder {min: N}; o gatilho de conjurar copia uma vez por sacrificada (novoAlvo).
// As sacrificadas ficam em o.pil.sac (LKI): {conta:{de:'sacrificadas',o:'quantos'}} lê de lá, também no gatilho da
// própria mágica ("When you do, copy this spell for each creature sacrificed this way").
import { M, type Ctx, type Custo, type Estado, type Obj, type Responder } from '../nucleo';
import { candSac } from './custos';

/** o custo adicional é "sacrifique X" (o X vem dele, não da mana) */
M.ehSacXAd = (c: any) => !!c && !c.ou && !!c.sacrificar && c.sacrificar !== 'este' && c.sacrificar.qtd === 'X';
/** CR 601.2b antes de 601.2c: o X do "sacrifique X" é anunciado ANTES dos alvos, que podem depender dele ("destroy X target
 * nonland permanents", Immoral Bargain: alvos min 'X'). teto: as sacrificáveis e os alvos possíveis (tetoXAlvos) */
M.anunciarSacXAd = (e: Estado, j: number, o: Obj, c: Custo, ask: Responder, teto: (mx: number) => number): number => {
  const mn = c.sacrificar.xMin || 0, mx = teto(Math.min(c.sacrificar.xMax ?? Infinity, candSac(e, j, c, null).length));
  return mx <= mn ? mn : ask(j, 'x', Array.from({ length: mx - mn + 1 }, (_, v) => ({ a: 'x', v: v + mn })).reverse(), { id: o.id, sacX: true }).v;
};
/** o X do "sacrifique X" anunciado antes dos alvos quando eles dependem dele (Immoral Bargain); senão undefined (casualty, Plumb) */
M.sacXAntesDosAlvos = (e: Estado, j: number, o: Obj, d: any, c: Custo, ask: Responder, usados?: number[]): number | undefined =>
  M.ehSacXAd(c) && M.alvoDependeDeX(d) ? M.anunciarSacXAd(e, j, o, c, ask, (mx: number) => M.tetoXAlvos(e, d, { voce: j, este: o.id }, mx, usados)) : undefined;
M.sacrificarXAd = (e: Estado, j: number, o: Obj, c: Custo, ask: Responder, fixo?: number): Custo => {   // fixo: o X já anunciado (anunciarSacXAd)
  if (!M.ehSacXAd(c)) return c;
  const n = fixo ?? M.anunciarSacXAd(e, j, o, c, ask, (mx: number) => mx);   // xMax: casualty (702.153a: uma)
  if (n > 0) return { ...c, sacrificar: { ...c.sacrificar, qtd: n } };
  const { sacrificar: _, ...resto } = c; return resto;
};
// as sacrificadas do custo: as da habilidade/mágica que resolve, ou as da mágica-fonte ainda na pilha (gatilho dela)
M.sacDoCtx = (e: Estado, ctx: Ctx, de?: string) => { if (de === 'desanexadas') return ctx.desan || [];   // pilha/desanexar.ts
  // exiladas no custo: LKI na mana (Food Chain; pilha/manaesc.ts) ou ids em pil.mem.exiCusto na ativada da pilha (Fabrication Foundry)
  if (de === 'exiladasCusto') return ctx.exi || ((ctx as any).exiCusto || []).map((id: number) => M.lkiDe(e, e.objs[id])).filter(Boolean);
  const S = e.objs[ctx.este]; return ctx.sac || (S && S.zona === 'pilha' && !S.hab && S.pil && S.pil.sac) || []; };
// agente: sacrifica só fichas, sem deixar a vida abaixo de 6 (cada cópia do Plumb perde 1)
M.xSacrificio = (e: Estado, j: number, ops: { v: number }[], id: number) => {
  const c = M.dadoDe(e, e.objs[id]).custoAd;
  const fichas = candSac(e, j, c, null).filter(x => x.ficha).length, v = Math.max(0, Math.min(fichas, e.jogs[j].vida - 6));
  return Math.max(0, ops.findIndex(op => op.v === v));
};
