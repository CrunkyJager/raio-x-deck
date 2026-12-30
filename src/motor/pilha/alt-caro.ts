// src/motor/pilha/alt-caro.ts — custo alternativo só de mana que NÃO sai mais barato que o impresso (118.9: é escolha de quem
// conjura). O altInfo (conjurar.ts) só usa o alternativo mais barato; este vira opção {alt: i} de conjurar (opcoes.ts altFis, M.altOpc),
// como o alternativo físico: paga a mana dele e se.conjuradaCom 'alternativo' vale (evoke {5}{W} do Reveillark).
import { M, type Dado, type Estado, type Estatica, type Obj } from '../nucleo';
import { altUsado } from './conjurar';
import { estAltManaOk } from './opcoes';

const altCaro = (s: Estatica, d: Dado) => s.afeta === 'este' && estAltManaOk(s) && !!s.pagar?.mana && M.vmDe(s.pagar.mana) >= M.vmDe(d.custo || {});
// opção {alt: i}: o alternativo físico (estAltOk sem ser o só de mana; Force of Will) ou o só de mana que custa mais
M.altOpc = (s: Estatica, d: Dado) => (M.estAltOk(s) && !estAltManaOk(s) && s.afeta === 'este') || altCaro(s, d);

// alternativo dado por permanente/emblema seu (Fist of Suns: "rather than pay the mana cost for spells you cast") também é escolha
// (118.9, 601.2b): vale mesmo sem ser mais barato que o normal ou quando o normal não fecha ({B}{B}{B} com um terreno de cada cor).
// O altInfo (conjurar.ts) só usa sozinho o mais barato; com opts.altCaro usa o de permanente mais barato (empate: menos vida).
M.altCaroDe = (ls: any[]) => { let b: any = null;
  for (const a of ls) if (!b || M.vmDe(a.custo) < M.vmDe(b.custo) || (M.vmDe(a.custo) === M.vmDe(b.custo) && a.vida < b.vida)) b = a;
  return b ? { custo: b.custo, F: b.F, s: b.s, vida: b.vida } : undefined; };
// a opção 'conjurar' com altCaro (prioridade.ts) existe quando há esse alternativo e o motor não o usaria sozinho
M.altCaroConj = (e: Estado, j: number, o: Obj, face?: number) => { const antes = o.face; o.face = face ?? null;
  try { return !altUsado(e, j, o, {}) && !!altUsado(e, j, o, { altCaro: true }); } finally { o.face = antes; } };
