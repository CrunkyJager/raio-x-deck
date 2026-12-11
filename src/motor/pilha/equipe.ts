// src/motor/pilha/equipe.ts — teamwork N ("Teamwork 4 (As an additional cost to cast this spell, you may tap any number of
// creatures you control with total power 4 or more.)", HULK SMASH!): custo adicional opcional (601.2b/601.2h). Na mágica
// modal, "If this spell was cast using teamwork, choose both instead": anunciado junto dos modos (601.2b), por isso a
// pergunta vem antes deles (pilha.ts) e, paga, os modos são todos. O custo é o mesmo virarOutros com poder do tripular.
import { M, type Custo, type Dado, type Estado, type Obj, type PalavraChave, type Proc, type Responder } from '../nucleo';

const equipeDe = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'equipe' && Number.isInteger(k.n) && k.n > 0);
const virarDe = (n: number) => ({ virarOutros: { f: { tipo: ['Creature'] }, poder: n } });
const poderTotal = (e: Estado, j: number, id: number) => M.objetosQue(e, { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' }, { voce: j, este: id })
  .filter((x: Obj) => !x.virada && x.id !== id).reduce((s: number, x: Obj) => s + Math.max(0, M.poderNoCusto(e, x, {})), 0);

/** pergunta (talvez, op 'equipe') se paga o teamwork; só com todos os modos possíveis e poder que alcance. Grátis/sem pagar
 *  ainda pode pagar o custo adicional (601.2b), então não depende de P.gratis. Devolve se vai pagar. */
M.equipeAntes = (e: Estado, j: number, d: Dado, o: Obj, ask: Responder) => {
  const kw = equipeDe(d); if (!kw || !d.fx || d.fx.length !== 1 || d.fx[0].op !== 'modal') return false;
  if (M.modosViaveis(e, j, d) < d.fx[0].modos.length || poderTotal(e, j, o.id) < kw.n) return false;
  return ask(j, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'equipe', id: o.id }).a === 'sim';
};
M.todosModos = (d: Dado) => d.fx[0].modos.map((_: unknown, i: number) => i);
/** o custo adicional com o teamwork somado (junto de outro virarOutros não sabe: mantém o da carta) */
M.cadEquipe = (cad: Custo | null, P: Proc, d: Dado): Custo | null => !P.equipe ? cad
  : cad && cad.virarOutros ? cad : { ...(cad || {}), ...virarDe(equipeDe(d).n) };
