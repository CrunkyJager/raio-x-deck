// src/motor/testes/prova/mesa-lote70.test.ts — T69 lote 70: 24 cartas da lista fixa do FARSEER (de Borne Upon a Wind a Pyretic Ritual).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Cada carta testada em tudo o que o Oracle diz.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, objN, terrenos, respE, conj, andaAte, podeConjurar } from './ajuda';
const LOG = process.env.LOG70;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} j${p.j} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
beforeEach((ctx: any) => { if (LOG) appendFileSync(LOG, '=== ' + ctx.task.name.slice(0, 40) + '\n'); });
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
const A: any = [0, 'Ornithopter'];
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoTem = (e: any, n: string, j = 0) => naZona(e, j, 'mao').includes(n);
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const listaAlvos = (e: any, guarda: string[], f: (p: any) => number) => (p: any) => { if (p.tipo === 'alvo' && !guarda.length) guarda.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j' + q.jog)); return f(p); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const manaDe = (e: any, n: string, j = 0) => pacotes(e, objN(e, j, n));
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const podeConj2 = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, loga(f)); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const face = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const pagaVida = (sim: boolean) => (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => sim ? o.a === 'pagar' : o.a === 'naoPagar') : -1;
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade */
const oponenteConjura = (e: any, nome: string, ilhas = 4, terra = 'Island', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, terra); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
/** com a pilha vazia no turno do oponente, passa a prioridade dele até chegar em mim */
const minhaVez = (e: any) => { e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === 0 ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };
/** segue até a manutenção do próximo turno (do jogador 1) e de novo até a minha principal */
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); };

const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', DV = 'Divination', CT = 'Counterspell', SR = 'Sol Ring', LE = 'Llanowar Elves';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';

// ---------- mágicas ----------
prova('Borne Upon a Wind', 'neste turno posso conjurar como se tivessem lampejo; compre um card', () => {
  const X = 'Borne Upon a Wind';
  // no turno do oponente, com a mágica dele na pilha
  const e = cena({ campo: terrenos(6, 0, IS), mao: [[0, X], [0, DV], [0, GB], [0, LB]] }); e.por(0, FO); e.por(0, FO); e.por(0, MT);
  oponenteConjura(e, DV, 3); ok(!podeConj2(e, GB), 'antes não dá'); const m = mao(e); conj(e, X); resolveTudo(e, loga(() => -1)); igual(mao(e), m, 'saiu a carta, entrou uma');
  ok(e.turno.ativo === 1, 'ainda no turno dele'); const l = minhaVez(e); ok(l.includes(GB), 'criatura com lampejo: ' + l + ' ' + e.turno.passo); ok(l.includes(DV), 'feitiço com lampejo: ' + l);
  // só neste turno
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'inicioCombate'); for (const i of e.campo) e.objs[i].virada = false; const depois = minhaVez(e); igual(e.turno.passo, 'inicioCombate'); ok(depois.includes(LB), 'a instantânea segue'); ok(!depois.includes(GB) && !depois.includes(DV), 'no turno seguinte não vale: ' + depois);
  const v = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(2, 0, FO)], mao: [[0, GB], A] }); oponenteConjura(v, DV, 3); ok(!podeConj2(v, GB), 'sem a mágica não há lampejo');
});
prova('Treasure Cruise', 'escavar: cada card exilado do meu cemitério paga {1}; compre três', () => {
  const X = 'Treasure Cruise';
  const cen = (ilhas: number, cem: number) => { const e = cena({ campo: terrenos(ilhas, 0, IS), mao: [[0, X], A] }); for (let i = 0; i < cem; i++) noCemit(e, GB); return e; };
  const c = cen(8, 0); const m = mao(c); joga(c, X); igual(mao(c), m - 1 + 3); igual(virados(c, IS), 8, 'custo cheio 8');
  const d = cen(1, 7); joga(d, X, escolhe(d, GB)); igual(mao(d), 2 - 1 + 3); igual(exil(d).length, 7, 'exilou sete'); igual(cemit(d), [X]);
  const p = cen(4, 4); joga(p, X, escolhe(p, GB)); igual(exil(p).length, 4); igual(mao(p), 4);
  ok(!podeConjurar(cen(1, 6), X), 'falta 1'); ok(!podeConjurar(cen(0, 20), X), '{U} não se paga escavando');
  const o = cen(1, 0); for (let i = 0; i < 7; i++) noCemit(o, GB, 1); ok(!podeConjurar(o, X), 'o cemitério do oponente não conta');
});
prova('Snuff Out', 'se controlo um Pântano posso pagar 4 de vida; destrua a criatura não preta alvo, sem regeneração', () => {
  const X = 'Snuff Out';
  const e = cena({ campo: [[0, SW, { virada: true }], [1, HG], [1, 'Typhoid Rats'], [0, GB], [1, SR]], mao: [[0, X], A] }); const al: string[] = []; joga(e, X, listaAlvos(e, al, alvoN(e, HG))); ok(cemit(e, 1).includes(HG), 'destruída'); igual(vida(e, 0), 36, 'paguei 4 de vida'); ok(al.includes(GB) && !al.includes('Typhoid Rats') && !al.includes(SR), 'alvos: ' + al);
  // sem Pântano só o custo de mana
  ok(!podeConjurar(cena({ campo: [[1, HG], [0, MT, { virada: true }]], mao: [[0, X], A] }), X), 'sem Pântano não há custo alternativo');
  ok(!podeConjurar(cena({ campo: [[1, HG], [1, SW]], mao: [[0, X], A] }), X), 'Pântano do oponente não vale');
  const m = cena({ campo: [[1, HG], ...terrenos(4, 0, SW)], mao: [[0, X], A] }); joga(m, X, p => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v?.alt) : alvoN(m, HG)(p)); ok(cemit(m, 1).includes(HG)); igual(vida(m, 0), 40, 'paguei o custo de mana, sem perder vida');
  // não pode ser regenerada
  const r = cena({ campo: [[1, HG], ...terrenos(4, 0, SW)], mao: [[0, X], A] });
  M.avancar(r); M.porRegen(r, objN(r, 1, HG)); joga(r, X, alvoN(r, HG)); ok(cemit(r, 1).includes(HG), 'escudo de regeneração não salva');
});
prova('Sea Gate Restoration', 'compro cartas na mão + 1; sem máximo de mão pelo resto do jogo; atrás é terreno que paga 3 de vida ou entra virado; {T}: {U}', () => {
  const X = 'Sea Gate Restoration';
  const e = cena({ campo: terrenos(7, 0, IS), mao: [[0, X], [0, GB], [0, HG], [0, LB], [0, DV], [0, CT], [0, SR], [0, LE]] }); const m = mao(e) - 1; joga(e, X); igual(mao(e), m + m + 1);
  const t = mao(e); ok(t > 7); andaAte(e, 'manutencao'); igual(mao(e), t, 'não descartei na limpeza'); proximoMeu(e); ok(mao(e) >= t, 'vale nos turnos seguintes: ' + mao(e));
  const so = cena({ campo: terrenos(7, 0, IS), mao: [[0, X]] }); M.avancar(so); conj(so, X); resolveTudo(so); igual(mao(so), 1, 'mão vazia: compra 1');
  for (const sim of [true, false]) { const v = cena({ mao: [[0, X], A] }); face(v, X, pagaVida(sim)); const o = objN(v, 0, X); igual(vida(v, 0), sim ? 37 : 40); igual(o.virada, !sim); o.virada = false; igual(cores(pacotes(v, o)), 'U'); }
});
prova('Bridgeworks Battle', 'minha criatura ganha +2/+2 e luta com até uma que não controlo; atrás é terreno que paga 3 de vida ou entra virado; {T}: {G}', () => {
  const X = 'Bridgeworks Battle';
  const cen = () => cena({ campo: [...terrenos(3, 0, FO), [0, GB], [1, HG]], mao: [[0, X], A] });
  const e = cen(); joga(e, X, p => { const k = alvoN(e, HG)(p); return k >= 0 ? k : alvoN(e, GB)(p); }); ok(cemit(e, 1).includes(HG), '4 de dano mata o Gigante'); const g = objN(e, 0, GB); igual(pt(e, g), [4, 4]); igual(g.dano, 3, 'levou o poder do Gigante'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  const z = cen(); joga(z, X, p => p.tipo !== 'alvo' ? -1 : alvoN(z, GB)(p) >= 0 ? alvoN(z, GB)(p) : p.ops.findIndex((o: any) => o.o === undefined && o.jog === undefined)); igual(pt(z, objN(z, 0, GB)), [4, 4]); ok(objN(z, 1, HG) && objN(z, 1, HG).dano === 0, 'até um: posso não escolher');
  const s = cena({ campo: [...terrenos(3, 0, FO), [0, GB]], mao: [[0, X], A] }); joga(s, X); igual(pt(s, objN(s, 0, GB)), [4, 4], 'sem criatura alheia ainda bombeia');
  ok(!podeConjurar(cena({ campo: [...terrenos(3, 0, FO), [1, HG]], mao: [[0, X], A] }), X), 'sem criatura minha não');
  for (const sim of [true, false]) { const v = cena({ mao: [[0, X], A] }); face(v, X, pagaVida(sim)); const o = objN(v, 0, X); igual(vida(v, 0), sim ? 37 : 40); igual(o.virada, !sim); o.virada = false; igual(cores(pacotes(v, o)), 'G'); }
});
prova('Dramatic Reversal', 'desvire todos os permanentes que não são terreno que controlo', () => {
  const X = 'Dramatic Reversal'; const v = { virada: true };
  const e = cena({ campo: [...terrenos(2, 0, IS), [0, SR, v], [0, GB, v], [0, 'Dryad Arbor', v], [0, FO, v], [1, HG, v], [1, SR, v]], mao: [[0, X], A] }); joga(e, X); ok(!objN(e, 0, SR).virada && !objN(e, 0, GB).virada); ok(objN(e, 0, FO).virada && objN(e, 0, 'Dryad Arbor').virada, 'terreno (mesmo criatura) continua virado'); ok(objN(e, 1, HG).virada && objN(e, 1, SR).virada, 'do oponente não');
  igual(virados(e, IS), 2, 'as Ilhas que pagaram seguem viradas');
});
prova('Krosan Grip', 'segundo dividido; destrua o artefato ou encantamento alvo', () => {
  const X = 'Krosan Grip';
  for (const n of [SR, 'Intangible Virtue']) { const e = cena({ campo: [...terrenos(3, 0, FO), [1, n], [1, GB]], mao: [[0, X], A] }); const al: string[] = []; joga(e, X, listaAlvos(e, al, alvoN(e, n))); ok(cemit(e, 1).includes(n)); ok(!al.includes(GB), 'criatura não: ' + al); }
  // controle: a mesma mesa com Naturalize (sem segundo dividido) dá resposta ao oponente
  const c = cena({ campo: [...terrenos(3, 0, FO), [1, SR], ...terrenos(2, 1, IS)], mao: [[0, 'Naturalize'], [1, CT]] }); M.avancar(c); conj(c, 'Naturalize'); if (c.perg?.tipo === 'alvo') respE(c, (o: any) => o.o !== undefined && c.objs[o.o].n === SR);
  let pode = false; for (let g = 0; c.pilha.length && c.perg && g < 10; g++) { pode ||= c.perg.ops.some((o: any) => o.a === 'conjurar' && c.objs[o.id].n === CT); respE(c, (o: any) => o.a === 'passar'); } ok(pode, 'controle: o Counterspell aparece');
  // segundo dividido: ninguém conjura nem ativa (só mana)
  const s = cena({ campo: [...terrenos(3, 0, FO), [1, SR], ...terrenos(2, 1, IS), [1, 'Haywire Mite'], [1, FO], [0, 'Arbor Elf'], [0, SW, { virada: true }]], mao: [[0, X], [0, LB], [1, CT]] }); s.por(0, MT);
  M.avancar(s); conj(s, X); if (s.perg.tipo === 'alvo') respE(s, (o: any) => o.o !== undefined && s.objs[o.o].n === SR);
  for (let g = 0; s.pilha.length && s.perg && g < 10; g++) { const ruim = s.perg.ops.filter((o: any) => o.a === 'conjurar' || o.a === 'ativar'); ok(!ruim.length, 'j' + s.perg.j + ' pôde agir: ' + ruim.map((o: any) => s.objs[o.id].n)); respE(s, (o: any) => o.a === 'passar'); }
  ok(cemit(s, 1).includes(SR));
});
prova('Pyretic Ritual', 'instantânea: acrescente {R}{R}{R}', () => {
  const X = 'Pyretic Ritual';
  const e = cena({ campo: terrenos(3, 0, MT), mao: [[0, X], [0, HG]] }); M.avancar(e); ok(!podeConjurar(e, HG), 'com 3 montanhas não dá o Gigante'); conj(e, X); resolveTudo(e, loga(() => -1)); igual((e.jogs[0] as any).reserva.R, 3, 'três vermelhas'); ok(cemit(e).includes(X));
  ok(podeConj2(e, HG), 'a mana serve para conjurar o Gigante');
  const i = cena({ campo: terrenos(2, 0, MT), mao: [[0, X], A] }); oponenteConjura(i, DV, 3); ok(podeConj2(i, X), 'é instantânea');
});

// ---------- encantamentos ----------
prova('All That Glitters', 'encante criatura; +1/+1 por artefato e/ou encantamento que controlo', () => {
  const X = 'All That Glitters';
  const e = cena({ campo: [...terrenos(2, 0, PL), [0, GB], [0, SR], [0, 'Intangible Virtue'], [1, SR], [1, 'Black Market'], [1, HG]], mao: [[0, X], A] }); const al: string[] = []; joga(e, X, p => p.tipo === 'encantar' || p.tipo === 'alvo' ? (al.length || al.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : '?')), p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB)) : -1);
  const g = objN(e, 0, GB); igual(pt(e, g), [5, 5], 'Sol Ring + Virtue + a própria'); e.por(0, 'Ornithopter'); igual(pt(e, g), [6, 6], 'artefato criatura conta'); e.por(0, PL); igual(pt(e, g), [6, 6]);
  e.perg = null!; M.mover(e, objN(e, 0, SR).id, 'cemiterio'); igual(pt(e, g), [5, 5], 'muda na hora');
  // artefato que também é encantamento conta uma vez só
  e.por(0, 'Spear of Heliod'); igual(pt(e, g), [7, 7], 'Spear conta 1 (+1 dele mesmo nas criaturas)');
  const o = cena({ campo: [...terrenos(2, 0, PL), [1, HG]], mao: [[0, X], A] }); joga(o, X); igual(pt(o, objN(o, 1, HG)), [4, 4], 'pode encantar a do oponente; conta só os meus');
  ok(!podeConjurar(cena({ campo: terrenos(2, 0, PL), mao: [[0, X], [0, DV]] }), X), 'sem criatura não');
});
prova('Intangible Virtue', 'fichas de criatura que controlo ganham +1/+1 e vigilância', () => {
  const X = 'Intangible Virtue';
  const e = cena({ campo: [...terrenos(3, 0, PL), ...terrenos(3, 0, MT), [0, GB]], mao: [[0, X], [0, 'Dragon Fodder'], A] }); joga(e, X); joga(e, 'Dragon Fodder');
  const fs = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha); igual(fs.length, 2); for (const f of fs) { igual(pt(e, f), [2, 2]); ok(kw(e, f, 'vigilancia')); }
  const g = objN(e, 0, GB); igual(pt(e, g), [2, 2], 'não ficha não'); ok(!kw(e, g, 'vigilancia'));
  const o = cena({ campo: [[0, X], ...terrenos(2, 1, MT)], mao: [A] }); oponenteConjura(o, 'Dragon Fodder', 0, 'Mountain'); resolveTudo(o, loga(() => -1)); const of = o.campo.map((i: number) => o.objs[i]).filter((x: any) => x.ficha); igual(of.length, 2); for (const f of of) { igual(pt(o, f), [1, 1], 'do oponente não'); ok(!kw(o, f, 'vigilancia')); }
});
prova('Black Market', 'toda criatura que morre põe um marcador de carga; no começo da minha primeira principal acrescento {B} por marcador', () => {
  const X = 'Black Market';
  const e = cena({ campo: [[0, X], [0, GB], [1, HG], [0, SR], ...terrenos(3, 0, MT)], mao: [[0, LB], [0, LB], [0, LB], A] }); const b = objN(e, 0, X); const cg = () => (b.marc as any).charge || 0;
  joga(e, LB, alvoN(e, GB)); igual(cg(), 1, 'a minha conta'); joga(e, LB, alvoN(e, HG)); igual(cg(), 2, 'a do oponente conta'); e.perg = null!; M.mover(e, objN(e, 0, SR).id, 'cemiterio'); M.avancar(e); resolveTudo(e); igual(cg(), 2, 'artefato não');
  let antes = -1; andaAte(e, 'manutencao'); andaAte(e, 'principal1'); if (e.perg) { resolveTudo(e); } antes = (e.jogs[0] as any).reserva.B; igual(antes || 0, 0, 'não na principal do oponente');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); if (!e.perg) M.avancar(e); resolveTudo(e); igual(e.turno.ativo, 0); igual((e.jogs[0] as any).reserva.B, 2, 'duas pretas na minha principal'); igual(cg(), 2, 'marcadores ficam');
});

// ---------- artefatos ----------
prova("Bontu's Monument", 'criaturas pretas custam {1} a menos; ao conjurar criatura, cada oponente perde 1 e ganho 1', () => {
  const X = "Bontu's Monument"; const R = 'Typhoid Rats', VS = 'Vampire Nighthawk';
  const com = (n: string, q: number, t = SW, j = 0) => podeConjurar(cena({ campo: [[j, X], ...terrenos(q, 0, t)], mao: [[0, n], A] }), n);
  ok(com(VS, 2), 'Nighthawk por 2'); ok(!com(VS, 1)); ok(!com(VS, 2, SW, 1), 'o do oponente não'); ok(!com(HG, 3, MT), 'vermelha não reduz'); ok(!com('Sign in Blood', 1), 'não criatura não reduz');
  const e = cena({ jogs: 3, campo: [[0, X], ...terrenos(5, 0, MT)], mao: [[0, HG], [0, LB], A] }); joga(e, HG); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [41, 39, 39], 'qualquer cor de criatura');
  e.turno.ativo = 0; const n = cena({ campo: [[0, X], ...terrenos(1, 0, MT)], mao: [[0, LB], A] }); joga(n, LB, p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual([vida(n, 0), vida(n, 1)], [40, 37], 'instantânea não dispara');
  const o = cena({ campo: [[0, X]], mao: [A] }); oponenteConjura(o, GB, 2, FO); resolveTudo(o, loga(() => -1)); igual([vida(o, 0), vida(o, 1)], [40, 40], 'criatura do oponente não');
});
prova('Midnight Clock', '{T}: {U}; {2}{U}: marcador de hora; um a cada manutenção; no 12º embaralho mão e cemitério, compro 7 e exilo o relógio', () => {
  const X = 'Midnight Clock';
  const c = cena({ campo: [[0, X]], mao: [A] }); igual(cores(manaDe(c, X)), 'U');
  const e = cena({ campo: [[0, X], ...terrenos(3, 0, IS)], mao: [A] }); const r = objN(e, 0, X); const h = () => (r.marc as any).hour || 0; meu(e, X); igual(h(), 1, 'ativada'); e.perg = null!; const k = cena({ campo: [[0, X, { virada: true }], ...terrenos(3, 0, IS)], mao: [A] }); meu(k, X); igual((objN(k, 0, X).marc as any).hour, 1, 'ativa mesmo virado: o custo é só mana'); void r.virada;
  andaAte(e, 'manutencao'); if (!e.perg) M.avancar(e); resolveTudo(e); igual(h(), 2, 'manutenção do oponente'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); if (!e.perg) M.avancar(e); resolveTudo(e); igual(h(), 3, 'a minha também');
  for (const jeito of ['ativada', 'manutencao']) {
    const d = cena({ campo: [[0, X], ...terrenos(3, 0, IS)], mao: [[0, GB], [0, HG], A] }); noCemit(d, LB); noCemit(d, DV); noCemit(d, CT, 1); const q = objN(d, 0, X); q.marc = { hour: 11 } as any; const total = grim(d) + mao(d) + cemit(d).length;
    if (jeito === 'ativada') meu(d, X); else { andaAte(d, 'manutencao'); if (!d.perg) M.avancar(d); resolveTudo(d, loga(() => -1)); }
    igual(mao(d), 7, jeito + ': sete cartas'); igual(cemit(d), [], 'cemitério embaralhado'); igual(grim(d), total - 7, 'mão e cemitério foram para o grimório'); ok(exil(d).includes(X), 'exilado'); igual(cemit(d, 1), [CT], 'o do oponente fica');
  }
  const p = cena({ campo: [[0, X], ...terrenos(3, 0, IS)], mao: [[0, GB], A] }); objN(p, 0, X).marc = { hour: 10 } as any; meu(p, X); ok(objN(p, 0, X), 'com 11 ainda não'); igual(mao(p), 2);
});
prova('Grim Monolith', 'não desvira na minha etapa de desvirar; {T}: {C}{C}{C}; {4}: desvire', () => {
  const X = 'Grim Monolith';
  const c = cena({ campo: [[0, X]], mao: [A] }); ok(manaDe(c, X).some((p: any) => p.C === 3), 'três incolores');
  const e = cena({ campo: [[0, X, { virada: true }], [0, SR, { virada: true }]], mao: [A] }); proximoMeu(e); igual(e.turno.ativo, 0); ok(objN(e, 0, X).virada, 'segue virado'); ok(!objN(e, 0, SR).virada);
  const d = cena({ campo: [[0, X, { virada: true }], ...terrenos(4, 0, W)], mao: [A] }); meu(d, X); ok(!objN(d, 0, X).virada, '{4} desvira');
  ok(!podeAtivar(cena({ campo: [[0, X, { virada: true }], ...terrenos(3, 0, W)], mao: [A] }), X), 'com 3 não');
});
prova('Haywire Mite', '1/1; ao morrer ganho 2; {G}, sacrifique: exile o artefato ou encantamento não criatura alvo', () => {
  const X = 'Haywire Mite';
  const e = cena({ campo: terrenos(1, 0, MT), mao: [[0, LB], A] }); const h = e.por(0, X); igual(pt(e, h), [1, 1]); joga(e, LB, alvoN(e, X)); igual(vida(e, 0), 42); ok(cemit(e).includes(X));
  for (const n of [SR, 'Intangible Virtue']) { const a = cena({ campo: [[0, X], [0, FO], [1, n], [1, 'Ornithopter'], [1, GB]], mao: [A] }); const al: string[] = []; meu(a, X, listaAlvos(a, al, alvoN(a, n))); ok(exil(a, 1).includes(n), 'exilado'); ok(cemit(a).includes(X), 'sacrificado'); igual(vida(a, 0), 42, 'morreu: ganho 2'); ok(!al.includes('Ornithopter') && !al.includes(GB), 'criatura não: ' + al); }
  ok(!podeAtivar(cena({ campo: [[0, X], [0, MT], [1, SR]], mao: [A] }), X), 'precisa de {G}');
});

// ---------- criaturas ----------
prova('Consecrated Sphinx', '4/6 voar; quando um oponente compra um card, posso comprar dois', () => {
  const X = 'Consecrated Sphinx';
  const c = cena({ campo: terrenos(6, 0, IS), mao: [[0, X], A] }); joga(c, X); const s = objN(c, 0, X); igual(pt(c, s), [4, 6]); ok(kw(c, s, 'voar'));
  const sim = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim' || o.v === true) === v) : -1;
  for (const quer of [true, false]) { const e = cena({ campo: [[0, X]], mao: [A] }); const m = mao(e); andaAte(e, 'manutencao'); andaAte(e, 'principal1', loga(sim(quer))); resolveTudo(e, loga(sim(quer))); igual(mao(e), m + (quer ? 2 : 0), quer ? 'aceito' : 'posso recusar'); }
  // cada card comprado dispara (Divination do oponente: 2 cards, 4 para mim)
  const d = cena({ campo: [[0, X]], mao: [A] }); oponenteConjura(d, DV, 3); const m = mao(d); resolveTudo(d, loga(sim(true))); igual(mao(d), m + 4);
  // minhas compras não disparam
  const n = cena({ campo: [[0, X], ...terrenos(3, 0, IS)], mao: [[0, DV], A] }); const q = mao(n); joga(n, DV, sim(true)); igual(mao(n), q - 1 + 2);
});
prova('Knight of the White Orchid', '2/2 iniciativa; ao entrar, se um oponente tem mais terrenos, posso buscar uma Planície e pô-la em campo', () => {
  const X = 'Knight of the White Orchid';
  const cen = (meus: number, dele: number) => { const e = cena({ campo: [...terrenos(meus, 0, PL), ...terrenos(dele, 1, IS)], mao: [[0, X], A] }); noGrim(e, 'Hallowed Fountain'); return e; };
  const e = cen(2, 3); joga(e, X, p => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : escolhe(e, 'Hallowed Fountain')(p)); const k = objN(e, 0, X); igual(pt(e, k), [2, 2]); ok(kw(e, k, 'primeiroAtaque')); ok(objN(e, 0, 'Hallowed Fountain'), 'não básica com tipo Planície');
  const i = cen(2, 2); joga(i, X, escolhe(i, 'Hallowed Fountain')); ok(!objN(i, 0, 'Hallowed Fountain'), 'igual não vale');
  const n = cen(2, 3); joga(n, X, p => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false) : p.tipo === 'acao' || p.tipo === 'aMenosQue' ? -1 : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.a === 'nao')); ok(!objN(n, 0, 'Hallowed Fountain'), 'posso não buscar');
  const f = cena({ campo: [...terrenos(2, 0, PL), ...terrenos(3, 1, IS)], mao: [[0, X], A] }); noGrim(f, FO); joga(f, X, escolhe(f, FO)); ok(!objN(f, 0, FO), 'só Planície');
});
prova('Wood Elves', '1/1; ao entrar, busque uma Floresta e ponha em campo, depois embaralhe', () => {
  const X = 'Wood Elves';
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, X], A] }); noGrim(e, 'Watery Grave'); noGrim(e, 'Overgrown Tomb'); const g = grim(e); joga(e, X, p => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'pagar') : escolhe(e, 'Overgrown Tomb', 'Watery Grave')(p)); igual(pt(e, objN(e, 0, X)), [1, 1]); ok(objN(e, 0, 'Overgrown Tomb'), 'não básica com tipo Floresta'); ok(!objN(e, 0, 'Watery Grave'), 'só Floresta'); igual(grim(e), g - 1);
  const b = cena({ campo: terrenos(3, 0, FO), mao: [[0, X], A] }); noGrim(b, FO); joga(b, X, escolhe(b, FO)); igual(b.campo.filter((i: number) => b.objs[i].n === FO).length, 4); ok(b.campo.filter((i: number) => b.objs[i].n === FO && !b.objs[i].virada).length >= 1, 'entra desvirada');
});
prova('Mentor of the Meek', '3 manas 2/2; quando outra criatura minha de poder 2 ou menos entra, posso pagar {1} e comprar', () => {
  const X = 'Mentor of the Meek';
  const paga = (v: boolean) => (p: any) => p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => v ? o.a === 'pagar' || o.a === 'sim' || o.v === true : o.a === 'naoPagar' || o.a === 'nao' || o.v === false);
  const proprio = cena({ campo: terrenos(4, 0, PL), mao: [[0, X], A] }); const m0 = mao(proprio); joga(proprio, X, paga(true)); igual(pt(proprio, objN(proprio, 0, X)), [2, 2]); igual(mao(proprio), m0 - 1, 'ele mesmo não dispara');
  for (const quer of [true, false]) { const e = cena({ campo: [[0, X], ...terrenos(3, 0, FO)], mao: [[0, GB], A] }); const m = mao(e); joga(e, GB, paga(quer)); igual(mao(e), m - 1 + (quer ? 1 : 0), quer ? 'paguei e comprei' : 'recusei'); igual(virados(e, FO), quer ? 3 : 2); }
  const s = cena({ campo: [[0, X], ...terrenos(2, 0, FO)], mao: [[0, GB], A] }); const q = mao(s); joga(s, GB, paga(true)); igual(mao(s), q - 1, 'sem mana não compra');
  const g = cena({ campo: [[0, X], ...terrenos(5, 0, MT)], mao: [[0, HG], A] }); const r = mao(g); joga(g, HG, paga(true)); igual(mao(g), r - 1, 'poder 3 não');
  const o = cena({ campo: [[0, X], [0, PL]], mao: [A] }); const t = mao(o); const b = o.por(1, GB, { zona: 'mao' }); M.mover(o, b.id, 'campo'); M.avancar(o); resolveTudo(o, loga(paga(true))); igual(mao(o), t, 'do oponente não');
});
prova('Goblin Electromancer', '2/2; minhas instantâneas e feitiços custam {1} a menos', () => {
  const X = 'Goblin Electromancer';
  const c = cena({ campo: [[0, IS], [0, MT]], mao: [[0, X], A] }); joga(c, X); igual(pt(c, objN(c, 0, X)), [2, 2]);
  const com = (n: string, q: number, t = IS, j = 0) => podeConjurar(cena({ campo: [[j, X], ...terrenos(q, 0, t)], mao: [[0, n], A] }), n);
  ok(com(DV, 2), 'feitiço'); ok(!com(DV, 1)); ok(!com(DV, 2, IS, 1), 'o do oponente não');
  const n = cena({ campo: [[0, X], [0, IS]], mao: [[0, 'Negate'], A] }); oponenteConjura(n, DV, 3); ok(podeConj2(n, 'Negate'), 'instantânea por {U}');
  ok(!com(HG, 3, MT), 'criatura não reduz'); ok(!com(LB, 0, MT), 'a cor não reduz');
});

// ---------- terrenos ----------
const vigia = (X: string, ts: string[], cs: string, cartaTopo: string) => {
    for (const joga_ of [true, false]) {
      const e = cena({ mao: [[0, X], A] }); noGrim(e, cartaTopo); const g = grim(e); let viu = 0;
      terreno(e, X, p => { if (p.tipo === 'acao') return -1; viu++; const k = p.ops.findIndex((o: any) => (o.a === 'cemiterio' || o.v === 'cemiterio') && joga_); if (k >= 0) return k; const s = p.ops.findIndex((o: any) => joga_ ? o.id !== undefined && e.objs[o.id]?.n === cartaTopo : o.a === 'pronto' || o.a === 'topo' || o.v === 'topo' || o.a === 'nao'); return s >= 0 ? s : p.ops.findIndex((o: any) => o.a === 'pronto'); });
      const o = objN(e, 0, X); ok(o.virada); ok(viu >= 1, 'perguntou a vigília');
      if (joga_) { ok(cemit(e).includes(cartaTopo), 'foi ao cemitério'); igual(grim(e), g - 1); } else { igual(topo(e), cartaTopo, 'ficou no topo'); igual(grim(e), g); }
      const d = M.dadoDe(e, o); ok(ts.every(t => d.sub.includes(t)), 'subtipos ' + d.sub); o.virada = false; igual(cores(pacotes(e, o)), cs.split('').sort((a, b) => 'WUBRG'.indexOf(a) - 'WUBRG'.indexOf(b)).join(''));
    }
};
prova('Commercial District', 'Montanha e Floresta; entra virado; ao entrar, vigiar 1; {T}: {R} ou {G}', () => vigia('Commercial District', [MT, FO], 'RG', GB));
prova('Meticulous Archive', 'Planície e Ilha; entra virado; ao entrar, vigiar 1; {T}: {W} ou {U}', () => vigia('Meticulous Archive', [PL, IS], 'WU', HG));
prova('Canyon Slough', 'Pântano e Montanha; entra virado; {T}: {B} ou {R}; reciclar {2}', () => {
  const X = 'Canyon Slough';
  const e = cena({ mao: [[0, X], A] }); terreno(e, X); const o = objN(e, 0, X); ok(o.virada); const d = M.dadoDe(e, o); ok(d.sub.includes(SW) && d.sub.includes(MT), 'subtipos ' + d.sub); o.virada = false; igual(cores(pacotes(e, o)), 'BR');
  const c = cena({ campo: terrenos(2, 0, W), mao: [[0, X], A] }); const m = mao(c); M.avancar(c); respE(c, (q: any) => (q.a === 'ciclar' || q.a === 'ativar') && c.objs[q.id].n === X); resolveTudo(c); ok(cemit(c).includes(X), 'descartado'); igual(mao(c), m, 'comprou uma');
  const s = cena({ campo: terrenos(1, 0, W), mao: [[0, X], A] }); M.avancar(s); ok(!s.perg.ops.some((q: any) => (q.a === 'ciclar' || q.a === 'ativar') && s.objs[q.id].n === X), 'com 1 não recicla');
});
prova('Hushwood Verge', '{T}: {G}; {T}: {W} só se controlo uma Floresta ou Planície', () => {
  const X = 'Hushwood Verge';
  const com = (...c: any[]) => { const e = cena({ campo: [[0, X], ...c], mao: [A] }); return cores(manaDe(e, X)); };
  igual(com(), 'G'); igual(com([0, PL]), 'WG'); igual(com([0, FO]), 'WG'); igual(com([0, 'Hallowed Fountain']), 'WG'); igual(com([0, SW]), 'G'); igual(com([1, PL], [1, FO]), 'G', 'do oponente não');
  const u = cena({ mao: [[0, X], A] }); terreno(u, X); ok(!objN(u, 0, X).virada, 'entra desvirado');
});
