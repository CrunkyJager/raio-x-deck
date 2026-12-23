// src/motor/testes/prova/mesa-spirit23-40.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Hope of Ghirapur … Pathbreaker Ibex). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, mais1, ate, atacaCom, fecha, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k); resolveTudo(e, f); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ctxDe = (e: any, este = -1) => ({ voce: 0, este, alvos: [], ilegal: {}, lki: {} });
const executar = (e: any, fx: any, este = -1) => { e.perg = null; M.executar(e, fx, ctxDe(e, este) as any, ((_j: number, _t: string, ops: any[]) => ops[0]) as any); };
const doMeu = (e: any, f: (o: any) => boolean) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && f(o));
const fichas = (e: any) => doMeu(e, (o: any) => !!o.ficha);
const GB = 'Grizzly Bears', SA = 'Serra Angel', FO = 'Forest';
const URSO = { nome: 'Bear', pt: [2, 2], cores: 'G', tipos: ['Creature'], sub: ['Bear'] };
const naPilha = (e: any, j: number, n: string) => { const o = e.por(j, n, { zona: 'mao' }); M.mover(e, o.id, 'pilha'); return o.id; };

// ── Hope of Ghirapur ──
const HG = 'Hope of Ghirapur';
prova(HG, 'Flying; 1/1 artefato criatura lendária Thopter', () => {
  const e = cena({ campo: [[0, HG]] }); const h = objN(e, 0, HG);
  ok(M.temKw(e, h, 'voar'), 'voa'); igual(pt(e, h), [1, 1]); ok(M.temTipo(e, h, 'Artifact') && M.temTipo(e, h, 'Creature'), 'artefato criatura');
});
// o sacrifício ("target player who was dealt combat damage by Hope … can't cast noncreature spells") está em falta

// ── Sigarda, Font of Blessings ──
const SG = 'Sigarda, Font of Blessings';
prova(SG, 'Flying; Other permanents you control have hexproof (a própria Sigarda e as do oponente não)', () => {
  const e = cena({ campo: [[0, SG], [0, GB], [0, FO], [1, GB]] });
  ok(M.temKw(e, objN(e, 0, SG), 'voar'), 'voa'); ok(M.temKw(e, objN(e, 0, GB), 'antimagia'), 'meu Urso'); ok(M.temKw(e, objN(e, 0, FO), 'antimagia'), 'meu terreno (permanente)');
  ok(!M.temKw(e, objN(e, 0, SG), 'antimagia'), 'ela mesma não'); ok(!M.temKw(e, objN(e, 1, GB), 'antimagia'), 'a do oponente não');
});
prova(SG, 'You may look at the top card of your library any time (só eu, só com ela)', () => {
  const e = cena({ campo: [[0, SG]] }); ok(M.olhaTopo(e, 0), 'eu olho'); ok(!M.olhaTopo(e, 1), 'o oponente não');
  ok(!M.olhaTopo(cena({ campo: [] }), 0), 'sem ela não');
});
prova(SG, 'You may cast Angel spells and Human spells from the top of your library (Urso não)', () => {
  const doTopo = (topo: string) => { const e = cena({ campo: [[0, SG], ...terrenos(5, 0, 'Plains')] }); e.por(0, topo, { zona: 'grimorio' }); M.avancar(e);
    return e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === topo && e.objs[o.id].zona === 'grimorio'); };
  ok(doTopo(SA), 'Anjo do topo'); ok(doTopo('White Knight'), 'Humano do topo'); ok(!doTopo(GB), 'Urso não');
  const e = cena({ campo: [[0, SG], ...terrenos(5, 0, 'Plains')] }); e.por(0, SA, { zona: 'grimorio' }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SA && e.objs[o.id].zona === 'grimorio'); resolveTudo(e); ok(noCampo(e, 0).includes(SA), 'Anjo conjurado do topo');
});

// ── On Wings of Gold ──
const OW = 'On Wings of Gold';
prova(OW, 'Creatures you control that are Zombies and/or tokens get +1/+1 and have flying (Urso não-ficha não)', () => {
  const e = cena({ campo: [[0, OW], [0, 'Contagious Nim'], [0, GB], [1, 'Contagious Nim']] }); M.criarFicha(e, 0, URSO);
  const z = objN(e, 0, 'Contagious Nim'), u = objN(e, 0, GB), f = fichas(e)[0];
  igual(pt(e, z), [3, 3], 'Zumbi'); ok(M.temKw(e, z, 'voar'), 'Zumbi voa'); igual(pt(e, f), [3, 3], 'ficha'); ok(M.temKw(e, f, 'voar'), 'ficha voa');
  igual(pt(e, u), [2, 2], 'Urso de carta não'); ok(!M.temKw(e, u, 'voar')); igual(pt(e, objN(e, 1, 'Contagious Nim')), [2, 2], 'Zumbi do oponente não');
});
prova(OW, 'Whenever one or more cards leave your graveyard, create a 1/1 white Zombie (duas cartas juntas = uma ficha; do cemitério do oponente não)', () => {
  const e = cena({ campo: [[0, OW]] }); const a = e.por(0, GB, { zona: 'cemiterio' }), b = e.por(0, SA, { zona: 'cemiterio' });
  executar(e, { op: 'exilar', em: { todos: { dono: 'voce', zona: 'cemiterio' } } }); M.avancar(e); resolveTudo(e);
  ok(naZona(e, 0, 'exilio').includes(GB) && naZona(e, 0, 'exilio').includes(SA), 'saíram ' + [a.zona, b.zona]);
  const z = fichas(e); igual(z.length, 1, 'uma ficha'); ok((M.dadoDe(e, z[0]).sub || []).includes('Zombie'), 'Zumbi'); igual(pt(e, z[0]), [2, 2], '1/1 +1/+1 dela mesma'); igual(M.dadoDe(e, z[0]).cores, 'W', 'branca');
  const s = cena({ campo: [[0, OW]] }); const c = s.por(1, GB, { zona: 'cemiterio' }); M.mover(s, c.id, 'exilio'); M.avancar(s); resolveTudo(s); igual(fichas(s).length, 0, 'cemitério do oponente não');
});

// ── Surrak Dragonclaw ──
const SK = 'Surrak Dragonclaw';
prova(SK, 'This spell can\'t be countered; Creature spells you control can\'t be countered (as do oponente e não-criatura sim)', () => {
  const e = cena({ campo: [[0, SK]] }); const ids = [naPilha(e, 0, GB), naPilha(e, 0, 'Lightning Bolt'), naPilha(e, 1, GB)];
  igual(ids.map(i => M.anular(e, i)), [false, true, true]);
  const s = cena({ campo: [] }); igual(M.anular(s, naPilha(s, 0, SK)), false, 'o próprio Surrak na pilha'); igual(M.anular(s, naPilha(s, 0, GB)), true, 'sem ele no campo, Urso é anulado');
});
prova(SK, 'Flash; Other creatures you control have trample (ele mesmo e as do oponente não)', () => {
  const e = cena({ campo: [[0, SK], [0, GB], [1, GB]] }); const s = objN(e, 0, SK);
  ok(M.temKw(e, s, 'lampejo'), 'lampejo'); ok(M.temKw(e, objN(e, 0, GB), 'atropelar'), 'meu Urso'); ok(!M.temKw(e, objN(e, 1, GB), 'atropelar'), 'do oponente não'); igual(pt(e, s), [6, 6]);
});

// ── Make a Stand ──
const MS = 'Make a Stand';
prova(MS, 'Creatures you control get +1/+0 and gain indestructible until end of turn (as do oponente não)', () => {
  const e = cena({ campo: [[0, GB], [1, GB], ...terrenos(3, 0, 'Plains')], mao: [[0, MS]] }); conjura(e, MS);
  const u = objN(e, 0, GB); igual(pt(e, u), [3, 2]); ok(M.temKw(e, u, 'indestrutivel'), 'indestrutível');
  igual(pt(e, objN(e, 1, GB)), [2, 2], 'oponente'); ok(!M.temKw(e, objN(e, 1, GB), 'indestrutivel'));
  executar(e, { op: 'destruir', em: { todos: { tipo: ['Creature'], zona: 'campo' } } }); ok(noCampo(e, 0).includes(GB), 'o meu fica'); ok(!noCampo(e, 1).includes(GB), 'o dele morre');
});

// ── Satoru, the Infiltrator ──
const ST = 'Satoru, the Infiltrator';
prova(ST, 'Menace; 2/3 Human Ninja Rogue', () => {
  const e = cena({ campo: [[0, ST]] }); const s = objN(e, 0, ST); ok(M.temKw(e, s, 'ameaca'), 'ameaça'); igual(pt(e, s), [2, 3]);
});
// o gatilho de compra ("if none of them were cast or no mana was spent") está em falta

// ── Vorinclex // The Grand Evolution ──
const VX = 'Vorinclex';
const subs = (e: any, o: any) => M.dadoDe(e, o).sub || [];
prova(VX, 'Reach, trample; When Vorinclex enters, search for up to two Forest cards, reveal, put them into your hand', () => {
  const e = cena({ campo: [...terrenos(5, 0, FO)], mao: [[0, VX]] }); for (let i = 0; i < 3; i++) e.por(0, FO, { zona: 'grimorio' });
  const g0 = e.jogs[0].zonas.grimorio.length; conjura(e, VX); const v = objN(e, 0, VX);
  ok(M.temKw(e, v, 'alcance') && M.temKw(e, v, 'atropelar'), 'alcance e atropelar'); igual(pt(e, v), [6, 6]);
  igual(naZona(e, 0, 'mao').filter((n: string) => n === FO).length, 2, 'duas Florestas na mão'); igual(e.jogs[0].zonas.grimorio.length, g0 - 2);
});
const viraVorinclex = (e: any) => { ativar(e, VX, 0); return e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 0 && o.n === VX); };
prova(VX, '{6}{G}{G}: exile Vorinclex, then return it transformed — vira a Saga The Grand Evolution (não criatura); só como feitiço', () => {
  const e = cena({ campo: [[0, VX], ...terrenos(8, 0, FO)] }); const s = viraVorinclex(e);
  ok(s, 'voltou'); ok(M.temTipo(e, s, 'Enchantment') && subs(e, s).includes('Saga') && !M.temTipo(e, s, 'Creature'), 'Encantamento — Saga');
  const f = cena({ campo: [[0, VX], ...terrenos(7, 0, FO)] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === VX), 'com 7 manas não');
});
const capitulo = (e: any, s: any, f = (_p: any) => -1) => {   // põe um marcador de história e resolve só o capítulo (para quando a pilha esvazia, sem passar o passo)
  executar(e, { op: 'marcador', em: 'este', tipoMarc: 'lore', qtd: 1 }, s.id); const vazia = (x: any) => x.pilha.length === 0 && !!x.perg;
  for (let g = 0; g < 80; g++) {
    if (!e.perg) { const tinha = e.pilha.length; M.avancar(e, tinha ? ((x: any) => x.pilha.length === 0) : ((x: any) => x.pilha.length > 0)); if (!e.perg) { if (tinha && !e.pilha.length) break; if (!tinha) break; } }
    const p = e.perg; if (p.tipo === 'acao') { if (!e.pilha.length) break; M.responder(e, p.ops.findIndex((o: any) => o.a === 'passar'), vazia); continue; }
    const k = f(p); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p), vazia);
  }
};
const alvosDiv = (e: any, nomes: string[], v: number) => { let n = 0; return (p: any) => p.tipo === 'alvo' ? (n < nomes.length ? p.ops.findIndex((o: any) => o.a === 'alvo' && e.objs[o.o]?.n === nomes[n++]) : p.ops.findIndex((o: any) => o.a === 'pronto')) : p.tipo === 'dividir' ? p.ops.findIndex((o: any) => o.v === v) : -1; };
prova(VX, 'II — Distribute seven +1/+1 counters among any number of target creatures you control (5 e 2)', () => {
  const e = cena({ campo: [[0, VX], [0, GB], [0, SA], ...terrenos(8, 0, FO)] }); const s = viraVorinclex(e);
  capitulo(e, s, alvosDiv(e, [GB, SA], 5)); igual([mais1(objN(e, 0, GB)), mais1(objN(e, 0, SA))], [5, 2]);
});
prova(VX, 'III — creatures you control gain "{1}: fights target creature you don\'t control"; exile the Saga, return it front face up', () => {
  const e = cena({ campo: [[0, VX], [0, SA], [1, GB], ...terrenos(8, 0, FO)] }); const s = viraVorinclex(e);
  igual(s.marc.lore, 1, 'entrou com um marcador de história'); const fxs = M.dadoDe(e, s).gat.find((g: any) => g.ev === 'capitulo' && g.n === 3).fx;
  ok(fxs.length >= 2, 'capítulo III'); capitulo(e, s); capitulo(e, s);   // II (o agente reparte) e III, na principal
  const v = objN(e, 0, VX); ok(v && M.temTipo(e, v, 'Creature') && !subs(e, v).includes('Saga'), 'voltou Vorinclex criatura ' + JSON.stringify([s.zona, s.marc, s.face, e.turno.passo, e.pilha.length, e.perg?.tipo, noCampo(e, 0), naZona(e, 0, 'exilio')]));
  for (const id of e.campo) if (e.objs[id].ctrl === 0) e.objs[id].virada = false;
  objN(e, 0, SA).doente = false; e.perg = null;
  ativar(e, SA, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  ok(!noCampo(e, 1).includes(GB), 'o Anjo lutou com o Urso do oponente'); ok(noCampo(e, 0).includes(SA), 'o Anjo fica');
});
// o capítulo I ("Mill ten cards. Put up to two creature cards from among the milled cards onto the battlefield") está em falta

// ── Mech Hangar ──
const MH = 'Mech Hangar';
prova(MH, '{T}: Add {C}; {T}: one mana of any color só para Pilot ou Vehicle', () => {
  ok(podeConjurar(cena({ campo: [[0, MH], [0, MH]], mao: [[0, 'Mobilizer Mech']] }), 'Mobilizer Mech'), 'Veículo {1}{U} com dois Hangares');
  ok(!podeConjurar(cena({ campo: [[0, MH], [0, MH]], mao: [[0, GB]] }), GB), 'Urso {1}{G}: a mana colorida não serve');
  ok(podeConjurar(cena({ campo: [[0, MH], [0, FO]], mao: [[0, GB]] }), GB), 'o {C} serve para o genérico');
});
prova(MH, '{3}, {T}: Target Vehicle becomes an artifact creature until end of turn', () => {
  const e = cena({ campo: [[0, MH], [0, 'Mobilizer Mech'], ...terrenos(3, 0, 'Wastes')] });
  M.avancar(e); const op = e.perg.ops.find((o: any) => o.a === 'ativar' && e.objs[o.id].n === MH); ok(op, 'ativável');
  respE(e, (o: any) => o === op); resolveTudo(e);
  const v = objN(e, 0, 'Mobilizer Mech'); ok(M.temTipo(e, v, 'Creature') && M.temTipo(e, v, 'Artifact'), 'virou artefato criatura'); igual(pt(e, v), [3, 4]);
});

// ── Rhys the Redeemed ──
const RR = 'Rhys the Redeemed';
prova(RR, '{2}{G/W}, {T}: Create a 1/1 green and white Elf Warrior creature token', () => {
  const e = cena({ campo: [[0, RR], ...terrenos(3, 0, FO)] }); ativar(e, RR, 0);
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]); ok(subs(e, f[0]).includes('Elf') && subs(e, f[0]).includes('Warrior'), 'Elf Warrior'); ok(objN(e, 0, RR).virada, 'virou');
});
prova(RR, '{4}{G/W}{G/W}, {T}: For each creature token you control, create a copy of it (2 Ursos-ficha → 4; carta não conta)', () => {
  const e = cena({ campo: [[0, RR], [0, GB], ...terrenos(6, 0, 'Plains')] }); M.criarFicha(e, 0, URSO); M.criarFicha(e, 0, URSO);
  ativar(e, RR, 1); const f = fichas(e); igual(f.length, 4); ok(f.every((o: any) => o.n === 'Bear' || subs(e, o).includes('Bear')), 'cópias dos Ursos');
  igual(doMeu(e, (o: any) => o.n === GB).length, 1, 'o Urso de carta não é copiado');
});

// ── Pathbreaker Ibex ──
const PI = 'Pathbreaker Ibex';
prova(PI, 'Whenever it attacks, creatures you control gain trample and get +X/+X, X = greatest power among creatures you control (Anjo 4 → +4/+4)', () => {
  const e = cena({ campo: [[0, PI], [0, SA], [0, GB], [1, GB]] }); const ib = objN(e, 0, PI);
  ate(e, 'atacar'); atacaCom(e, ib); fecha(e, 'atacar'); M.avancar(e); resolveTudo(e);
  igual([pt(e, ib), pt(e, objN(e, 0, SA)), pt(e, objN(e, 0, GB))], [[7, 7], [8, 8], [6, 6]]);
  ok([PI, SA, GB].every(n => M.temKw(e, objN(e, 0, n), 'atropelar')), 'atropelar'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'oponente não');
});
