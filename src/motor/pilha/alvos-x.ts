// src/motor/pilha/alvos-x.ts — alvo cujo filtro depende do {X} que ainda não foi anunciado ("o card exilado de valor
// de mana X", Bronzebeak Foragers). O X é anunciado antes de escolher o alvo (CR 601.2b, depois 601.2c; 602.2b para
// habilidade), então para oferecer a ativação basta haver alvo para algum X que dê para pagar.
import { M, type Alvo, type Ativada, type Ctx, type Estado, type Obj } from '../nucleo';
import { maxX } from './custos';
import { minAlvo } from './escolher';

const USA_X = new WeakMap<object, boolean>();
const dependeDeX = (alvo: Alvo) => {
  let usa = USA_X.get(alvo);
  if (usa === undefined) USA_X.set(alvo, usa = JSON.stringify(alvo.f ?? null).includes('"de":"X"'));
  return usa;
};
M.temAlvosComX = (e: Estado, j: number, o: Obj, atv: Ativada, alvo: Alvo, ctx: Ctx) => {
  const minimo = minAlvo(alvo), custo = atv.custo;
  if (M.temAlvos(e, alvo, ctx, minimo)) return true;
  if (ctx.x !== undefined || !custo.mana || !custo.mana.x || !dependeDeX(alvo)) return false;
  const fora = custo.virar || custo.sacrificar === 'este' || (custo.sacrificar && custo.sacrificar.comEste) || custo.devolver === 'este' ? [o.id] : [];
  for (let x = maxX(e, j, M.custoAtv(e, o, atv), fora); x > 0; x--) if (M.temAlvos(e, alvo, { ...ctx, x }, minimo)) return true;
  return false;
};
// as opções de X ao ativar: só os valores em que todo alvo obrigatório que depende do X tem alvo legal (The Mycosynth
// Gardens: "target nontoken artifact you control with mana value X"; X sem alvo voltaria a ativação, 602.2b → 601.2c, 727)
M.opsXAtivar = (e: Estado, atv: Ativada, ctx: Ctx, mn: number, mx: number) => {
  const xs = Array.from({ length: mx - mn + 1 }, (_, v) => ({ a: 'x', v: v + mn })).reverse();
  const deX = (atv.alvos || []).filter((al: Alvo) => minAlvo(al) > 0 && dependeDeX(al)); if (!deX.length) return xs;
  const bons = xs.filter(op => deX.every((al: Alvo) => M.temAlvos(e, al, { ...ctx, x: op.v }, minAlvo(al))));
  return bons.length ? bons : xs;
};
