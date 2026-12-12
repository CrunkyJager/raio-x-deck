// src/analise/sinergia.ts — T61: sinergia da carta com o tema e com o resto do deck (sinergia-db). Saiu do analise.ts sem mudar o código.
import type { Carta, Analise, Dic } from './tipos';
import { THEMES, themesOf, rolesOf, fmtD, isLand, isTutor, listPt } from './cartas';
import { CONCEITOS, concOn } from './conceito';
import { OVERRUN, semLembrete, comboPar, animaCmd } from './efeitos';
import { sinergia as sinergiaDb } from '../dados/porta';
import { perfilBanco, cmdBusca } from './banco';
import { est } from './estado';

const SIN = sinergiaDb();
const G = globalThis as unknown as Window;   // no site é o window; no node, o global
export const TETO_EF = G.RAIOX_TETO ?? 1.0, PORTA_EF = G.RAIOX_PORTA ?? 0.5, PESO_SIN = G.RAIOX_PSIN ?? 0.4; // S vai de 0 a 2,5: a carta mais ligada ao tema vale até 2× na função
const SIN_TEMA: Dic<Dic<number>> = { tokens: { f: 1, e: 0.6 }, sac: { m: 1, f: 0.5 }, counters: { c: 1 }, life: { v: 1 }, artifacts: { a: 1 }, enchant: { n: 1 }, spells: { s: 1 }, graveyard: { g: 1 }, lands: { t: 1 }, combat: { k: 1 }, voltron: { x: 1, k: 0.4 }, draw: { d: 1 }, flying: { k: 1 } };
const SIN_NOME: Dic<string> = { f: 'fichas', e: 'criaturas entrando', m: 'criaturas morrendo', c: 'marcadores +1/+1', v: 'ganho de vida', a: 'artefatos', n: 'encantamentos', s: 'mágicas', g: 'cemitério', t: 'terrenos entrando', k: 'ataques', x: 'auras e equipamentos', d: 'compra de cartas' };
export const sinNome = (r: string) => r.startsWith('T:') ? r.slice(2) : SIN_NOME[r] || r;
const sinDe = (n: string) => SIN[n] || SIN[(n || '').split(' // ')[0]] || [{}, {}];
// o tema: os conceitos marcados na ideia; sem ideia, os temas que mais aparecem nas cartas do deck (sem o comandante)
export function temaSin(A: Analise) {
  if (A._temaSin) return A._temaSin;
  let ks = [...concOn(A)], origem = 'ideia';
  if (!ks.length) {
    origem = 'deck'; const cmd = new Set(A.cmds.map((c: Carta) => c.name)), nl = A.uniq.filter((c: Carta) => !isLand(c) && !cmd.has(c.name)), n: Dic = {};
    for (const c of nl) themesOf(c).forEach(t => (n[t] = (n[t] || 0) + 1));
    const top = Object.entries(n).filter(([k]) => SIN_TEMA[k]).sort((a, b) => b[1] - a[1]);
    if (top.length && top[0][1] >= 8) ks = top.filter(([, q], i) => i === 0 || q >= 0.7 * top[0][1]).slice(0, 2).map(([k]) => k);
    const nCri = A.uniq.filter((c: Carta) => /Creature/.test(c.t.split(' // ')[0])).length;
    if (A.tribe && (A.tribe[1] >= 18 || A.tribe[1] >= 0.5 * nCri)) ks.push('tribe'); // tribo de verdade, não 10 humanos por acaso
    // o plano é o do comandante: os temas dele entram mesmo sem 8 cartas do tema no deck (Xyris faz fichas; o deck é de compra)
    for (const t of A.cmdThemes || []) if (SIN_TEMA[t] && !ks.includes(t)) ks.push(t);
  }
  const T: Dic = {};
  for (const k of ks) { const w = k === 'tribe' && A.tribe ? { ['T:' + A.tribe![0]]: 1, f: 0.3 } : SIN_TEMA[k] || {}; for (const r in w) T[r] = Math.max(T[r] || 0, w[r]); }
  const nomes = ks.map(k => k === 'tribe' ? (A.tribe ? A.tribe![0] : '') : ((CONCEITOS.find(x => x.k === k) || THEMES.find(x => x.k === k) || {}).n || k).toLowerCase()).filter(Boolean);
  return (A._temaSin = { T, ks, nomes, origem });
}
// quanto a carta conversa com o tema: consome (paga por ele) vale 1, alimenta vale 0,7; as duas coisas = motor (+0,3)
export function sinTema(c: Carta, T: Dic<number>) {
  const [p, u] = sinDe(c.name); let su = 0, sp = 0; const rU: any[] = [], rP: any[] = [];
  // T60: carta de tribo que não cita o tipo (Coat of Arms, Shared Animosity) paga pela tribo do deck, qualquer que seja
  const tq = !est.semBanco && !!perfilBanco(c.name)?.triboQualquer;
  for (const r in T) { const ur = u[r] || (tq && r.startsWith('T:') ? 10 : 0); if (ur) { su += T[r] * ur / 10; rU.push(r); } if (p[r]) { sp += T[r] * p[r] / 10; rP.push(r); } }
  let s = su + 0.7 * sp; if (su > 0 && sp > 0) s += 0.3;
  return { s: Math.min(1.5, s), papel: su && sp ? 'motor' : su ? 'paga' : sp ? 'alimenta' : '', rU, rP };
}
// ligações com as outras cartas do deck: o que esta alimenta e outra consome, e o contrário (recurso do tema pesa cheio, os outros 0,3)
function sinDeck(c: Carta, nomes: string[], T: Dic<number>) {
  const [pc, uc] = sinDe(c.name); let L = 0; const quem: any[] = [];
  for (const d of nomes) {
    if (d === c.name) continue; const [pd, ud] = sinDe(d); let l = 0;
    for (const r in pc) if (ud[r]) l += (T[r] != null ? T[r] : r === 'e' ? 0.1 : 0.3) * pc[r] * ud[r] / 100;
    for (const r in uc) if (pd[r]) l += (T[r] != null ? T[r] : r === 'e' ? 0.1 : 0.3) * uc[r] * pd[r] / 100;
    if (l > 0.25) quem.push([l, d]); L += l;
  }
  quem.sort((a, b) => b[0] - a[0]);
  return { s: 1 - Math.exp(-L / 4), quem: quem.slice(0, 3).map(x => x[1]) };
}
// sinergia total da carta com o tema e com o deck (cache por deck)
export function sinergia(A: Analise, c: Carta) {
  const k = A._sinC || (A._sinC = {}); if (k[c.name]) return k[c.name];
  if (isLand(c)) return (k[c.name] = { s: 0, t: { s: 0, papel: '', rU: [] as any[], rP: [] as any[] }, d: { s: 0, quem: [] as any[] } });
  const S = temaSin(A), cmd = new Set(A.cmds.map(x => x.name));
  const nomes = A._sinNomes || (A._sinNomes = A.uniq.filter(x => !isLand(x) && !cmd.has(x.name)).map(x => x.name));
  const t = sinTema(c, S.T), d = sinDeck(c, nomes, S.T);
  return (k[c.name] = { s: t.s + d.s, t, d });
}
export function sinTexto(A: Analise, c: Carta) {
  const x = sinergia(A, c), S = temaSin(A); if (!S.ks.length) return '';
  const parte = x.t.papel ? `${x.t.papel === 'motor' ? 'alimenta e consome' : x.t.papel === 'paga' ? 'paga por' : 'alimenta'} ${listPt([...new Set<string>(x.t.rU.concat(x.t.rP))].map(sinNome))}` : 'não conversa com o tema';
  return `Sinergia com o tema (${listPt(S.nomes)}): ${parte}${x.d.quem.length ? '; liga com ' + listPt(x.d.quem) : ''} (${fmtD(x.s, 2)})`;
}
// fila do Plano pelo TEMA (opção 1, escolhida pelo usuário em 20/11): a nota não pergunta mais o que o comandante quer.
// base 0,3 + 0,5 × sinergia (0 a 2,5) + o que fecha o jogo (ameaça, finalizador, metade de combo, tutor) − corpo sem nada
export function efPlanoTema(A: Analise, c: Carta) {
  if (!c || isLand(c)) return 0; const rl = rolesOf(c), o = semLembrete(c), S = sinergia(A, c).s;
  let x = 0.3 + 0.5 * S;
  if (rl.has('wincon')) x += 0.4; else if (rl.has('threat')) x += /Planeswalker/.test(c.t.split(' // ')[0]) ? 0.15 : 0.4;
  // T68: o comandante a transforma em criatura (Bello: artefato/encantamento 4+ vira 4/4 com pressa): é ameaça do plano
  else if (animaCmd(A, c)) x += 0.4;
  // T77: o comandante a busca no grimório (Sisay: permanente lendária): é peça do plano, como a ameaça; sem isso entravam
  // cartas do tema genérico (Garruk's Uprising, Temur Ascendancy) que o Sisay não acha
  if (!est.semBanco && A.cmds.some(k => cmdBusca(k.name, c.name))) x += 0.5;
  if (['amplify', 'extra', 'copy'].some(k => rl.has(k))) x += 0.2;
  if (OVERRUN.test(o)) x += 0.4;
  // T60: num deck de tribo, a que cresce com a tribo inteira (Coat of Arms, Shared Animosity) fecha o jogo como um Overrun
  else if (temaSin(A).ks.includes('tribe') && !est.semBanco && perfilBanco(c.name)?.triboQualquer) x += 0.4;
  if (comboPar(A, c)) x += 1.1;
  if (isTutor(c)) x += c.v <= 2 ? 0.5 : 0.3;
  if (S === 0 && (A.noRole.includes(c.name) || A.bodyOnly.includes(c.name))) x -= 0.2;
  return Math.max(0, Math.min(1.6, x));
}
// valor do deck = soma, em cada função, da efetividade de cada carta × o quanto o deck ainda precisa dela (retorno decrescente)
// + sinergia de cada carta com o tema e o deck. A troca é o par (sai, entra) que mais sobe esse valor.
