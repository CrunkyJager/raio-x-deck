// src/motor/pilha/artesanato.ts — artesanato (craft, CR 702.167), a peça que serve a todas as cartas com Craft.
// Custo: {exilarEste:true, exilarDe:{zona:'cemiterio', comCampo:true, f, qtd | min}} — qtd fixa ("Craft with an artifact")
// ou min ("one or more" = 1, "four or more" = 4: depois do mínimo quem paga escolhe parar, pilha/pagar.ts).
// O efeito {op:'mover', em:'este', de:'exilio', para:'campo', transformada:true} devolve a carta e, na volta, as exiladas
// do custo (pil.mem.exiCusto) ficam ligadas à face nova (exPor = o objeto novo): 702.167c "the exiled cards used to craft
// it" = filtro {zona:'exilio', exiladaPorEste:true}; e kw {k, de:'exiladas'} numa estática dá a palavra-chave k que
// alguma dessas cartas tenha, com os parâmetros dela (proteção de quê: Wretched Bonemass).
import { M, type Ctx, type Custo, type Estado, type Obj, type PalavraChave, type Responder } from '../nucleo';
import { candExi } from './custos';

// as exiladas do custo exilarDe, uma a uma; com min, depois do mínimo vem 'parar' (quem paga escolhe quantas, 601.2b)
M.escolherExiCusto = (e: Estado, j: number, c: Custo, fora: number | null | undefined, ask: Responder): number[] => {
  const r: number[] = [], x = c.exilarDe;
  for (let i = 0; x.min || i < (x.qtd || 1); i++) {
    const ops: any[] = candExi(e, j, c, fora).filter(o => !r.includes(o.id)).map(o => ({ a: 'exilar', id: o.id }));
    if (x.min && i >= x.min) { if (!ops.length) break; ops.push({ a: 'parar' }); }
    const v = ask(j, 'custo', ops, { o: 'exilar' }); if (v.a === 'parar') break; r.push(v.id);
  }
  return r;
};

M.minExiOk = (x: any) => x.min === undefined || (Number.isInteger(x.min) && x.min >= 1 && x.qtd === undefined);
// 'este' voltou ao campo pelo efeito (608.2c: ctx.esteVoltou); se o custo exilou cartas (artesanato), elas ficam ligadas a ele
M.esteVoltou = (e: Estado, ctx: Ctx) => {
  const F = e.objs[ctx.este]; ctx.esteVoltou = F.ts; if (F.zona !== 'campo') return;
  for (const id of ctx.exiCusto || []) { const x = e.objs[id]; if (x && x.zona === 'exilio') x.exPor = { id: F.id, ts: F.ts, t: e.turno.n }; }
};
M.exiladasPor = (e: Estado, F: Obj): Obj[] => {
  const r: Obj[] = [];
  for (const J of e.jogs) for (const id of J.zonas.exilio || []) {
    const x = e.objs[id]; if (x && x.exPor && x.exPor.id === F.id && x.exPor.ts === F.ts) r.push(x);
  }
  return r;
};
M.kwDasExiladas = (e: Estado, F: Obj, k: string): PalavraChave[] =>
  M.exiladasPor(e, F).flatMap((x: Obj) => ((M.carta(x.n) || {}).kw || []).filter((y: PalavraChave) => y.k === k));
