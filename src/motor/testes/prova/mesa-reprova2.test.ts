// src/motor/testes/prova/mesa-reprova2.test.ts — 18/12: cartas que ganharam habilidade nova nas famílias 1–5 e não tinham prova própria.
// O esperado vem do texto Oracle (db/*.json), não do banco/cartas. O grimório da cena é só Wastes; o Ornithopter na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, andaAte, podeConjurar, tipos, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0, leal = (o: any) => marc(o, 'loyalty');
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio'), mao = (e: any, j = 0) => naZona(e, j, 'mao'), exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const semAlvo = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const diz = (tipo: string, a: string) => (p: any) => p.tipo === tipo ? p.ops.findIndex((o: any) => o.a === a) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
/** ativa a habilidade de lealdade k (posição no texto) com `l` de lealdade antes */
const usa = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? 0) === k); resolveTudo(e, f); };
const pw = (n: string, l: number, campo: any[] = [], resto: any = {}) => { const e = cena({ campo: [[0, n], ...campo], mao: [A], ...resto }); objN(e, 0, n).marc = { loyalty: l } as any; return e; };
const noTopo = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });

// ───────── The Eternal Wanderer
const EW = 'The Eternal Wanderer', GB = 'Grizzly Bears', HG = 'Hill Giant';
prova(EW, '{4}{W}{W}, lealdade 5; 0: Samurai branco 2/2 com golpe duplo', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(4, 0, 'Wastes')], mao: [[0, EW], A] }); joga(e, EW); igual(leal(objN(e, 0, EW)), 5); usa(e, EW, 1); igual(leal(objN(e, 0, EW)), 5, 'custa 0');
  const s = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ficha); ok(s, 'criou a ficha'); igual(pt(e, s), [2, 2]); ok(M.temKw(e, s, 'golpeDuplo'), 'golpe duplo'); ok(M.dadoDe(e, s).sub.includes('Samurai'), 'Samurai'); igual(M.coresEntre(e, [s]), ['W']);
});
prova(EW, '+1 na MINHA criatura: sai para o exílio e volta no meu passo final, sob meu controle', () => {
  const e = pw(EW, 5, [[0, GB]]); usa(e, EW, 0, alvoN(e, GB)); igual(leal(objN(e, 0, EW)), 6); ok(exilio(e).includes(GB), 'exilada'); ok(!objN(e, 0, GB)); andaAte(e, 'final'); M.avancar(e); resolveTudo(e); ok(objN(e, 0, GB), 'voltou no meu passo final');
});
prova(EW, '+1 "até um alvo": pode não escolher nada e ainda sobe para 6', () => {
  const e = pw(EW, 5, [[0, GB]]); usa(e, EW, 0, semAlvo); igual(leal(objN(e, 0, EW)), 6); ok(objN(e, 0, GB), 'o Urso fica');
});
prova(EW, '+1 na criatura do OPONENTE: só volta no passo final DELE (no meu passo final continua exilada)', () => {
  const e = pw(EW, 5, [[1, GB]]); usa(e, EW, 0, alvoN(e, GB, 1)); ok(exilio(e, 1).includes(GB)); let volta = '';
  const para = (x: any) => !volta && !!objN(x, 1, GB) && !!(volta = x.turno.ativo + ' ' + x.turno.passo);
  for (let g = 0; g < 200 && !volta && e.turno.n < 6; g++) { if (!e.perg) M.avancar(e, para); if (volta || !e.perg) continue; M.responder(e, M.agenteBasico()(e, e.perg), para); }
  igual(volta, '1 final', 'voltou no passo final dele, sob o controle do dono');
});
prova(EW, '−4: EU escolho uma criatura de cada jogador; o resto é sacrificado', () => {
  const e = pw(EW, 5, [[0, GB], [0, HG], [1, GB], [1, HG], [1, 'Serra Angel']]); const quem = new Set<number>(); usa(e, EW, 2, (p: any) => { if (p.tipo !== 'acao') quem.add(p.j); return -1; });
  igual(leal(objN(e, 0, EW)), 1); for (const j of [0, 1]) igual(e.campo.filter((i: number) => e.objs[i].ctrl === j && M.temTipo(e, e.objs[i], 'Creature')).length, 1, 'jogador ' + j + ' fica com uma'); igual([...quem], [0], 'só eu escolho');
});
prova(EW, 'só uma criatura pode atacar a Eternal Wanderer por combate', () => {
  const e = pw(EW, 5, [[1, GB], [1, HG]]); const w = objN(e, 0, EW); e.turno.ativo = 1; for (const i of e.campo) e.objs[i].doente = false; e.perg = null; ate(e, 'atacar');
  respE(e, (o: any) => o.a === 'atacar' && o.o === w.id); ok(e.perg && e.perg.tipo === 'atacar', 'a outra ainda pode atacar a mim'); ok(!e.perg.ops.some((o: any) => o.o === w.id), 'a segunda não pode atacar a Wanderer: ' + tipos(e)); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && o.jog === 0), 'mas pode me atacar');
});

// ───────── Grist, the Hunger Tide
const GR = 'Grist, the Hunger Tide';
const insetos = (e: any) => e.campo.filter((i: number) => e.objs[i].ficha && e.objs[i].ctrl === 0).length;
prova(GR, '+1: Inseto 1/1 preto e verde e mói uma; não era Inseto: para, lealdade 4', () => {
  const e = pw(GR, 3); usa(e, GR, 0); igual(insetos(e), 1); igual(leal(objN(e, 0, GR)), 4); igual(cemit(e).length, 1); const s = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ficha); igual(pt(e, s), [1, 1]); ok(M.dadoDe(e, s).sub.includes('Insect')); igual(M.coresEntre(e, [s]).sort(), ['B', 'G']);
});
prova(GR, '+1 moendo um Inseto (Agitator Ant): mais um marcador e repete o processo', () => {
  const e = pw(GR, 3); noTopo(e, 'Agitator Ant'); usa(e, GR, 0); igual(insetos(e), 2, 'repetiu'); igual(leal(objN(e, 0, GR)), 5, '+1 do custo e +1 do Inseto'); igual(cemit(e).length, 2);
});
prova(GR, '−2: sacrifico uma criatura e destruo a criatura alvo; sem sacrificar, nada é destruído', () => {
  const e = pw(GR, 3, [[0, GB], [1, 'Serra Angel']]); usa(e, GR, 1, ou(diz('talvez', 'sim'), diz('sacrificar', 'sacrificar'), alvoN(e, 'Serra Angel', 1))); ok(cemit(e).includes(GB), 'sacrifiquei o Urso'); ok(cemit(e, 1).includes('Serra Angel'), 'destruiu a Angel'); igual(leal(objN(e, 0, GR)), 1);
  const f = pw(GR, 3, [[1, 'Serra Angel']]); usa(f, GR, 1); ok(objN(f, 1, 'Serra Angel'), 'sem criatura para sacrificar a Angel fica');
});
prova(GR, '−5: cada oponente perde vida igual às cartas de CRIATURA do meu cemitério (3 jogadores; mágica não conta; a própria Grist, já sem lealdade no cemitério, conta)', () => {
  const e = pw(GR, 5, [], { jogs: 3 }); for (const n of [GB, HG, 'Lightning Bolt']) noCemit(e, n); noCemit(e, 'Serra Angel', 1); usa(e, GR, 2); igual(e.jogs.map((J: any) => J.vida), [40, 37, 37]);
  const f = pw(GR, 6); for (const n of [GB, HG, 'Lightning Bolt']) noCemit(f, n); usa(f, GR, 2); igual(f.jogs[1].vida, 38, 'com lealdade sobrando ela fica no campo e não conta');
});
prova(GR, 'fora do campo é também criatura Inseto 1/1; no campo não', () => {
  const e = pw(GR, 3); ok(!M.temTipo(e, objN(e, 0, GR), 'Creature'), 'no campo não é criatura'); const o = noCemit(e, GR); ok(M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Insect'), 'no cemitério é criatura Inseto');
});

// ───────── Chandra, Chill of Compliance
const CH = 'Chandra, Chill of Compliance';
const proCem = diz('vigiar', 'cemiterio'), pegaCarta = ou(diz('talvez', 'sim'), (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.id !== undefined) : -1);
prova(CH, '+1 vigiar 1: mágica posta no cemitério vai para a mão', () => {
  const e = pw(CH, 3); noTopo(e, 'Lightning Bolt'); usa(e, CH, 0, ou(proCem, pegaCarta)); ok(mao(e).includes('Lightning Bolt'), 'Bolt na mão'); ok(!cemit(e).includes('Lightning Bolt')); igual(leal(objN(e, 0, CH)), 4);
});
prova(CH, '+1 vigiar 1: criatura ou terreno posto no cemitério fica lá; e a Bolt antiga do cemitério não volta', () => {
  for (const n of [GB, 'Forest']) { const e = pw(CH, 3); noCemit(e, 'Lightning Bolt'); noTopo(e, n); usa(e, CH, 0, ou(proCem, pegaCarta)); ok(cemit(e).includes(n), n + ' fica no cemitério'); ok(cemit(e).includes('Lightning Bolt'), 'a antiga não conta'); igual(mao(e), ['Ornithopter']); }
});
prova(CH, '+1 vigiar 1: deixando no topo, nada vai para a mão', () => {
  const e = pw(CH, 3); noTopo(e, 'Lightning Bolt'); usa(e, CH, 0, diz('vigiar', 'topo')); igual(mao(e), ['Ornithopter']); igual(naZona(e, 0, 'grimorio').at(-1), 'Lightning Bolt');
});
prova(CH, '+1 {U} restrito: paga mágica que não é criatura (Opt), não paga criatura (Slither Blade)', () => {
  const e = pw(CH, 3); e.por(0, 'Opt', { zona: 'mao' }); e.por(0, 'Slither Blade', { zona: 'mao' }); usa(e, CH, 1); igual(leal(objN(e, 0, CH)), 4); ok(podeConjurar(e, 'Opt'), 'Opt com o {U}'); ok(!podeConjurar(e, 'Slither Blade'), 'criatura não');
});
prova(CH, '−X com X=2: vira a criatura alvo e põe dois marcadores de atordoar; lealdade 3 → 1', () => {
  const e = pw(CH, 3, [[1, GB]]); usa(e, CH, 2, ou((p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2) : -1, alvoN(e, GB, 1))); const u = objN(e, 1, GB); ok(u.virada, 'virada'); igual(marc(u, 'stun'), 2); igual(leal(objN(e, 0, CH)), 1);
});
prova(CH, '−6: emblema "sempre que conjurar uma mágica, compre uma carta" (minha, não a do oponente)', () => {
  const e = pw(CH, 6, [[0, 'Mountain'], [1, 'Mountain']]); usa(e, CH, 3); ok(!objN(e, 0, CH), 'sem lealdade, sai'); e.por(0, 'Lightning Bolt', { zona: 'mao' }); const n = mao(e).length; e.perg = null; joga(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(mao(e).length, n, 'gastei uma, comprei uma'); igual(e.jogs[1].vida, 37);
});

// ───────── Trailtracker Scout
const TS = 'Trailtracker Scout';
const gasta8 = (cartas: [string, number][], cem: string[]) => { const e = cena({ campo: [[0, TS], ...terrenos(8, 0, 'Wastes')], mao: [...cartas.map(([n]) => [0, n]), A] }); objN(e, 0, TS).virada = true; for (const n of cem) noCemit(e, n); return e; };
prova(TS, '{1}{G} 1/3 Guaxinim Batedor; {T}: uma mana de qualquer cor', () => {
  const e = cena({ campo: [[0, TS]], mao: [[0, 'Lightning Bolt'], A] }); const o = objN(e, 0, TS); igual(pt(e, o), [1, 3]); ok(M.dadoDe(e, o).sub.includes('Raccoon') && M.dadoDe(e, o).sub.includes('Scout')); o.doente = false; e.perg = null; ok(podeConjurar(e, 'Lightning Bolt'), 'paga o {R}');
});
prova(TS, 'gastando a 8ª mana do turno em mágicas: devolve a permanente alvo do meu cemitério para a mão', () => {
  const e = gasta8([['Meteor Golem', 7], ['Sol Ring', 1]], [GB, 'Lightning Bolt']); joga(e, 'Meteor Golem', ou(diz('alvo', 'pronto'))); ok(cemit(e).includes(GB), 'com 7 ainda não'); let viu: string[] = [];
  joga(e, 'Sol Ring', (p: any) => { if (p.tipo === 'alvo') { viu = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, GB)(p); } return -1; }); ok(viu.includes(GB) && !viu.includes('Lightning Bolt'), 'só permanente: ' + viu); ok(mao(e).includes(GB), 'Urso na mão');
});
prova(TS, '"até um alvo": posso não devolver nada', () => {
  const e = gasta8([['Meteor Golem', 7], ['Sol Ring', 1]], [GB]); joga(e, 'Meteor Golem', semAlvo); joga(e, 'Sol Ring', semAlvo); ok(cemit(e).includes(GB)); ok(noCampo(e, 0).includes('Sol Ring'));
});

// ───────── EXARCH nuvem 21/12: segunda prova das cartas consertadas nos conserto-nuvem (ângulos que faltavam)
const ataca2 = (e: any, n: string) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2'); };
const kwE = (e: any, o: any, k: string) => M.temKw(e, o, k);
const jogsAlvo = (...js: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; if (k < js.length) { const i = p.ops.findIndex((o: any) => o.jog === js[k]); k++; if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || (o.o === undefined && o.jog === undefined)); }; };
const alvoJ2 = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;

prova('Wandering Archaic', 'Explore the Vastlands: CADA jogador olha as cinco do topo e pega no máximo um terreno e uma instantânea/feitiço; o resto vai ao fundo; cada um ganha 3', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [['0' as any, 'x'] as any].slice(1).concat([[0, 'Wandering Archaic'], A]) });
  for (const j of [0, 1]) for (const n of [GB, 'Brainstorm', 'Forest', 'Mountain', HG]) noTopo(e, n, j);
  const m0 = [mao(e, 0).length, mao(e, 1).length], v0 = [e.jogs[0].vida, e.jogs[1].vida]; const vistas: string[] = [];
  e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Wandering Archaic' && o.face === 0);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'cavar') return -1; vistas.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.id !== undefined && ['Forest', 'Brainstorm'].includes(e.objs[o.id].n)); });
  ok(!vistas.includes(GB) && !vistas.includes(HG), 'criatura nunca é ofertada: ' + vistas);
  for (const j of [0, 1]) { ok(mao(e, j).includes('Forest') && mao(e, j).includes('Brainstorm'), 'jogador ' + j + ' pegou terreno e instantânea: ' + mao(e, j)); ok(!mao(e, j).includes('Mountain'), 'só um terreno'); ok(!mao(e, j).includes(GB)); }
  igual(mao(e, 1).length, m0[1] + 2, 'o oponente também pegou duas'); igual(mao(e, 0).length, m0[0] - 1 + 2, 'eu: −Archaic +2'); igual([e.jogs[0].vida, e.jogs[1].vida], [v0[0] + 3, v0[1] + 3]);
  for (const j of [0, 1]) { const fundo = e.jogs[j].zonas.grimorio.slice(0, 3).map((i: number) => e.objs[i].n).sort(); igual(fundo, [GB, HG, 'Mountain'], 'o resto no fundo do jogador ' + j); }
});

prova('Wheel of Misfortune', 'três jogadores (3, 2, 1): só o 3 leva dano; quem NÃO escolheu o menor (3 e 2) descarta e compra sete; o 1 guarda a mão', () => {
  const e = cena({ jogs: 3, campo: terrenos(3, 0, 'Mountain'), mao: [[0, 'Wheel of Misfortune'], A, [0, HG]] }); e.por(1, 'Lightning Bolt', { zona: 'mao' }); e.por(2, 'Lightning Bolt', { zona: 'mao' });
  joga(e, 'Wheel of Misfortune', (p: any) => p.tipo === 'numero' ? p.ops.findIndex((o: any) => o.v === [3, 2, 1][p.j]) : -1);
  igual(e.jogs.map((J: any) => J.vida), [37, 40, 40], 'só o maior número leva dano'); igual([mao(e, 0).length, mao(e, 1).length, mao(e, 2).length], [7, 7, 1], '3 e 2 compram sete; o 1 guarda'); ok(mao(e, 2).includes('Lightning Bolt'));
});

prova('Sphere Grid', 'o marcador vai só na criatura que causou o dano; sem marcador (minha parada ou do oponente) não há alcance nem atropelar', () => {
  const e = cena({ campo: [[0, 'Sphere Grid'], [0, GB], [0, HG], [1, 'Serra Angel', { virada: true, obj: { marc: { '+1/+1': 1 } } }]], mao: [A] }); objN(e, 0, GB).doente = false; objN(e, 0, HG).doente = false;
  ok(!kwE(e, objN(e, 0, GB), 'alcance'), 'antes do dano nada'); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2');
  const u = objN(e, 0, GB), p = objN(e, 0, HG), s = objN(e, 1, 'Serra Angel'); igual((u.marc as any)['+1/+1'], 1); ok(kwE(e, u, 'alcance') && kwE(e, u, 'atropelar'), 'quem bateu ganha');
  ok(!kwE(e, p, 'alcance') && !kwE(e, p, 'atropelar'), 'a que ficou parada não'); ok(!kwE(e, s, 'alcance') && !kwE(e, s, 'atropelar'), 'a do oponente, com marcador, não');
});

prova('Steel Hellkite', 'sem dano de combate neste turno nada é destruído, nem com X certo; X=0 pega a ficha (valor 0) do jogador ferido', () => {
  const e = cena({ campo: [[0, 'Steel Hellkite'], ...terrenos(6, 0, 'Wastes'), [1, HG], [0, HG]], mao: [A] }); objN(e, 0, 'Steel Hellkite').doente = false; e.perg = null; M.avancar(e);
  const op = e.perg.ops.find((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Steel Hellkite' && o.k === 1); if (op) { respE(e, (o: any) => o === op); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 4) : -1); }
  ok(objN(e, 1, HG) && objN(e, 0, HG), 'sem ter ferido ninguém, nenhum Gigante morre');
  const f = cena({ campo: [[0, 'Steel Hellkite'], ...terrenos(6, 0, 'Wastes'), [1, HG]], mao: [A] }); objN(f, 0, 'Steel Hellkite').doente = false; M.criarFicha(f, 1, { nome: 'Soldier', tipos: ['Creature'], sub: ['Soldier'], pt: [1, 1], cores: 'W', vm: 0 } as any);
  ataca2(f, 'Steel Hellkite'); f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'ativar' && f.objs[o.id].n === 'Steel Hellkite' && o.k === 1); resolveTudo(f, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 0) : -1);
  ok(!f.campo.map((i: number) => f.objs[i]).some((o: any) => o.ficha && o.ctrl === 1), 'a ficha (valor 0) morreu com X=0'); ok(objN(f, 1, HG), 'o Gigante (valor 4) fica');
});

prova('Singularity Rupture', 'três jogadores: os dois alvos (1 e 2) moem a metade do PRÓPRIO grimório (30→15 e 40→20); eu, sem ser alvo, não moo', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(3, 0, 'Plains'), [0, 'Island'], ...terrenos(2, 0, 'Swamp')], mao: [[0, 'Singularity Rupture'], A] }); for (let i = 0; i < 10; i++) e.por(2, 'Wastes', { zona: 'grimorio' });
  const g = (j: number) => e.jogs[j].zonas.grimorio.length; const g0 = g(0); joga(e, 'Singularity Rupture', jogsAlvo(1, 2)); igual([g(0), g(1), g(2)].map((x, i) => i === 0 ? x - g0 : x), [0, 15, 20]);
});

prova('Sudden Spoiling', 'três jogadores: só as criaturas do jogador alvo viram 0/2; as do outro oponente seguem como eram', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(3, 0, 'Swamp'), [1, 'Serra Angel'], [2, 'Serra Angel']], mao: [[0, 'Sudden Spoiling'], A] }); joga(e, 'Sudden Spoiling', alvoJ2(2));
  igual(pt(e, objN(e, 2, 'Serra Angel')), [0, 2]); ok(!kwE(e, objN(e, 2, 'Serra Angel'), 'voar'), 'sem voar'); igual(pt(e, objN(e, 1, 'Serra Angel')), [4, 4]); ok(kwE(e, objN(e, 1, 'Serra Angel'), 'voar'));
});

prova('Squee, the Immortal', 'só a MINHA carta no exílio vale: Squee exilado do oponente não é oferecido para mim', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Wastes']], mao: [A] }); e.por(1, 'Squee, the Immortal', { zona: 'exilio' }); ok(!podeConjurar(e, 'Squee, the Immortal'), 'exílio dele: não');
});

prova("Vraska, Betrayal's Sting", '−2 na MINHA criatura: vira Tesouro (sem tipo criatura) e o Tesouro paga uma mágica sozinho ({T}, sacrificar: uma mana de qualquer cor)', () => {
  const V = "Vraska, Betrayal's Sting"; const e = cena({ campo: [[0, V, { obj: { marc: { loyalty: 6 } } }], [0, GB]], mao: [[0, 'Lightning Bolt'], A] }); usa(e, V, 1, alvoN(e, GB, 0));
  const o = objN(e, 0, GB); ok(M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature'), 'Tesouro, não criatura'); igual(leal(objN(e, 0, V)), 4);
  e.perg = null; M.avancar(e); ok(podeConjurar(e, 'Lightning Bolt'), 'o Tesouro paga o {R} do Raio'); joga(e, 'Lightning Bolt', alvoJ2(1)); igual(e.jogs[1].vida, 37); ok(!objN(e, 0, GB), 'o Tesouro foi sacrificado');
});

prova('Tekuthal, Inquiry Dominus', 'com UM terreno só os dois {U/P} saem da vida (4): Tekuthal ganha o marcador; sem terreno nenhum não ativa', () => {
  const T = 'Tekuthal, Inquiry Dominus'; const e = cena({ campo: [[0, T], [0, GB, { obj: { marc: { '+1/+1': 3 } } }], [0, 'Island']], mao: [A] }); const v = e.jogs[0].vida; e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === T); resolveTudo(e); igual(e.jogs[0].vida, v - 4, '4 de vida'); igual(marc(objN(e, 0, T), 'indestructible'), 1);
  const f = cena({ campo: [[0, T], [0, GB, { obj: { marc: { '+1/+1': 3 } } }]], mao: [A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === T), 'sem {1} não paga');
});

prova('Teferi, Master of Time', 'no turno do oponente, com a mágica dele na pilha, ATIVO de verdade (+1) uma vez; uma segunda no mesmo turno dele não é oferecida', () => {
  const TF = 'Teferi, Master of Time'; const e = cena({ campo: [[0, TF, { obj: { marc: { loyalty: 3 } } }], [1, HG], [1, 'Wastes'], ...terrenos(2, 0, 'Wastes')], mao: [[0, GB], A] }); e.por(1, 'Sol Ring', { zona: 'mao' }); e.por(1, 'Sol Ring', { zona: 'mao' });
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Sol Ring');
  ok(e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TF && o.k === 0), 'oferecido (+1) com a mágica dele na pilha'); const m0 = mao(e, 0).length;
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === TF && o.k === 0); igual(leal(objN(e, 0, TF)), 4, 'lealdade 4');
  let outra = false, g = 0; while (e.perg && e.turno.ativo === 1 && e.turno.passo === 'principal1' && g++ < 12) { if (e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TF)) outra = true; if (e.perg.tipo === 'descartar' || e.perg.tipo === 'escolherCarta') M.responder(e, 0); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar'))); if (e.pilha.length === 0 && g > 3) break; }
  ok(!outra, 'uma só habilidade neste turno dele'); igual(mao(e, 0).length, m0, 'comprei e descartei: mão igual');
});

/** quem pode bloquear o atacante `atq` quando ele ataca o jogador `defensor` (a lista de blocos oferecidos ao defensor) */
const bloqueadores2 = (e: any, atq: string, defensor: number) => { let l: string[] = []; ate(e, 'atacar'); respE(e, (o: any) => o.a === 'atacar' && o.id === objN(e, 0, atq).id && o.jog === defensor); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { if (p.j === defensor) l = p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
prova('The Black Gate', 'três jogadores, EU empatado com o maior (40/40/30): a escolha é só entre os empatados (eu e o 1); o escolhido não bloqueia, o outro bloqueia', () => {
  const BG = 'The Black Gate'; const mk = (escolhe: number) => { const e = cena({ jogs: 3, campo: [[0, BG], ...terrenos(2, 0, 'Swamp'), [0, GB], [1, HG], [2, HG]], mao: [A] }); e.jogs[2].vida = 30; objN(e, 0, GB).doente = false; e.perg = null; M.avancar(e);
    respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === BG && o.k === 1); const ofertados: number[] = [];
    resolveTudo(e, (p: any) => { if (p.tipo === 'jogador') { ofertados.push(...p.ops.map((o: any) => o.jog)); return p.ops.findIndex((o: any) => o.jog === escolhe); } return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1; }); return { e, ofertados }; };
  const a = mk(1); igual(a.ofertados, [0, 1], 'só os empatados no maior (o 2 tem 30)'); ok(!bloqueadores2(a.e, GB, 1).includes(HG), 'o 1 escolhido não bloqueia');
  const b = mk(1); ok(bloqueadores2(b.e, GB, 2).includes(HG), 'o 2 (não escolhido) bloqueia normalmente');
});

reprovada('Will of the Jeskai', 'retrospectiva só nas cartas que JÁ estão no meu cemitério quando a mágica resolve (611.2c): o Raio que lanço depois da Will não ganha retrospectiva',
  'o motor dá retrospectiva também ao Raio que entra no cemitério depois (efeito contínuo de mágica resolvida vira filtro vivo, não conjunto fixado); o caso de mesa-lote96 afirma o contrário', () => {
    const e = cena({ campo: terrenos(6, 0, 'Mountain'), mao: [[0, 'Will of the Jeskai'], [0, 'Lightning Bolt']] }); joga(e, 'Will of the Jeskai', (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 1) : -1);
    joga(e, 'Lightning Bolt', alvoJ2(1)); ok(!podeConjurar(e, 'Lightning Bolt'), 'o Raio posterior NÃO tem retrospectiva');
  });
