// src/motor/pilha/sacrificarX.ts — "As an additional cost to cast this spell, you may sacrifice one or more creatures"
// (Plumb the Forbidden, CR 601.2b): custoAd com sacrificar.qtd 'X'. Quantas é anunciado ao conjurar; 0 tira o sacrifício.
// Casualty N (702.153a: "you may sacrifice a creature with power N or greater. When you do, copy this spell", Cut Your Losses):
// o mesmo custo com xMax 1 e f poder {min: N}; o gatilho de conjurar copia uma vez por sacrificada (novoAlvo).
// As sacrificadas ficam em o.pil.sac (LKI): {conta:{de:'sacrificadas',o:'quantos'}} lê de lá, também no gatilho da
// própria mágica ("When you do, copy this spell for each creature sacrificed this way").
import { M, type Ctx, type Custo, type Estado, type Obj, type Responder } from '../nucleo';
import { candSac } from './custos';

M.sacrificarXAd = (e: Estado, j: number, o: Obj, c: Custo, ask: Responder): Custo => {
  if (!c || !c.sacrificar || c.sacrificar === 'este' || c.sacrificar.qtd !== 'X') return c;
  const mn = c.sacrificar.xMin || 0, mx = Math.min(c.sacrificar.xMax ?? Infinity, candSac(e, j, c, null).length);   // xMax: casualty (702.153a: uma)
  const n = mx <= mn ? mn : ask(j, 'x', Array.from({ length: mx - mn + 1 }, (_, v) => ({ a: 'x', v: v + mn })).reverse(), { id: o.id, sacX: true }).v;
  if (n > 0) return { ...c, sacrificar: { ...c.sacrificar, qtd: n } };
  const { sacrificar: _, ...resto } = c; return resto;
};
// as sacrificadas do custo: as da habilidade/mágica que resolve, ou as da mágica-fonte ainda na pilha (gatilho dela)
M.sacDoCtx = (e: Estado, ctx: Ctx, de?: string) => { if (de === 'desanexadas') return ctx.desan || [];   // pilha/desanexar.ts
  if (de === 'exiladasCusto') return ctx.exi || [];   // exiladas no custo (Food Chain; pilha/manaesc.ts)
  const S = e.objs[ctx.este]; return ctx.sac || (S && S.zona === 'pilha' && !S.hab && S.pil && S.pil.sac) || []; };
// agente: sacrifica só fichas, sem deixar a vida abaixo de 6 (cada cópia do Plumb perde 1)
M.xSacrificio = (e: Estado, j: number, ops: { v: number }[], id: number) => {
  const c = M.dadoDe(e, e.objs[id]).custoAd;
  const fichas = candSac(e, j, c, null).filter(x => x.ficha).length, v = Math.max(0, Math.min(fichas, e.jogs[j].vida - 6));
  return Math.max(0, ops.findIndex(op => op.v === v));
};
