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

// Escalate—Tap an untapped creature you control (702.120a, Collective Effort): escolhe.escalarVirar = vira uma criatura sua
// desvirada por modo além do primeiro. Não é habilidade com {T}: a que entrou agora também serve.
const ESCALA = (n: number) => ({ virarOutros: { f: { tipo: ['Creature'] }, qtd: n } });
/** as n criaturas que viraria para isso, primeiro as que não dão mana; null = não há n */
M.escalaVira = (e: Estado, j: number, n: number): number[] | null => {
  const fontes = new Set(M.fontesDeMana(e, j, { soVirar: true }).map((f: any) => f.id)), ids = M.candVir(e, j, ESCALA(n), null).map((o: Obj) => o.id);
  return ids.length < n ? null : [...ids.filter((i: number) => !fontes.has(i)), ...ids.filter((i: number) => fontes.has(i))].slice(0, n);
};
M.cadEscala = (cad: Custo | null, d: Dado, modos: number[] | null): Custo | null => modos && modos.length > 1 && d.fx![0].escolhe?.escalarVirar
  ? { ...(cad || {}), ...ESCALA(modos.length - 1) } : cad;
/** das candidatas, as que servem (nenhuma serve: todas) */
M.soServe = (serve: ((ids: number[]) => boolean) | null | undefined, ja: number[], os: Obj[]): Obj[] => {
  const boas = serve ? os.filter(o => serve([...ja, o.id])) : os; return boas.length ? boas : os;
};
/** 601.2g: a criatura que dá mana só é oferecida para virar se o resto ainda paga a mágica (completa com as que não dão mana) */
M.escalaServe = (e: Estado, j: number, d: Dado, modos: number[] | null, paga: (ids: number[]) => boolean): ((ids: number[]) => boolean) | null => {
  if (!modos || modos.length < 2 || !d.fx![0].escolhe?.escalarVirar) return null;
  const n = modos.length - 1, ordem: number[] = M.escalaVira(e, j, M.candVir(e, j, ESCALA(n), null).length) || [];
  return ids => paga([...ids, ...ordem.filter(i => !ids.includes(i)).slice(0, n - ids.length)]);
};
