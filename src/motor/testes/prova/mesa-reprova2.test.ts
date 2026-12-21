// src/motor/testes/prova/mesa-reprova2.test.ts — 18/12: cartas que ganharam habilidade nova nas famílias 1–5 e não tinham prova própria.
// O esperado vem do texto Oracle (db/*.json), não do banco/cartas. O grimório da cena é só Wastes; o Ornithopter na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, andaAte, podeConjurar, tipos } from './ajuda';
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

// ───────── 21/12 (EXARCH nuvem): ângulos que faltavam nas provas das cartas consertadas (X=0, 3 jogadores, uma vez por turno)
const vidaJ = (e: any, j: number) => e.jogs[j].vida;
const xisN = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const porNome = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));

prova('Genesis Wave', 'X=0: não revela nada, nada entra no campo e o grimório não muda', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, 'Genesis Wave'], A] }); const g0 = e.jogs[0].zonas.grimorio.length, c0 = noCampo(e, 0).length;
  joga(e, 'Genesis Wave', xisN(0)); igual(e.jogs[0].zonas.grimorio.length, g0, 'grimório igual'); igual(noCampo(e, 0).length, c0, 'campo igual'); ok(cemit(e).includes('Genesis Wave') && cemit(e).length === 1, 'só a mágica no cemitério: ' + cemit(e));
});
prova('Ingenious Artillerist', '3 jogadores, dois Tesouros ao mesmo tempo (Pirate\'s Pillage): cada oponente perde 2, eu não perco nada', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Ingenious Artillerist'], ...terrenos(4, 0, 'Mountain')], mao: [[0, "Pirate's Pillage"], [0, 'Hill Giant'], A] });
  joga(e, "Pirate's Pillage", porNome(e, 'Hill Giant')); igual(vidaJ(e, 1), 38, 'oponente 1'); igual(vidaJ(e, 2), 38, 'oponente 2'); igual(vidaJ(e, 0), 40, 'eu');
});
prova('Kambal, Profiteering Mayor', '"só uma vez por turno": um segundo grupo de fichas do oponente no mesmo turno não é copiado (mas as copias do primeiro seguem minhas)', () => {
  const gob = (e: any, j: number) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && o.sub?.includes?.('Goblin') || (o.ficha && o.ctrl === j && M.dadoDe(e, o).sub?.includes('Goblin')));
  const t = cena({ campo: [[0, 'Kambal, Profiteering Mayor']], mao: [A] }); t.perg = null;
  M.criarFichas(t, 1, { pt: [1, 1], cores: 'R', tipos: ['Creature'], sub: ['Goblin'] }, 2); M.avancar(t); resolveTudo(t); igual(gob(t, 0).length, 2, 'primeiro grupo: duas cópias');
  const turno = t.turno.n; M.criarFichas(t, 1, { pt: [1, 1], cores: 'R', tipos: ['Creature'], sub: ['Goblin'] }, 2); M.avancar(t); resolveTudo(t);
  igual(t.turno.n, turno, 'mesmo turno'); igual(gob(t, 1).length, 4, 'ele tem quatro'); igual(gob(t, 0).length, 2, 'o segundo grupo não gera cópias');
});
prova('Shark Typhoon', 'ciclar com X=0: o Tubarão 0/0 não fica no campo (morre na ação de estado) e eu compro a carta', () => {
  const e = cena({ campo: [[0, 'Island'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Shark Typhoon'], A] }); const g = e.jogs[0].zonas.grimorio.length; e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Shark Typhoon' && e.objs[o.id].zona === 'mao'); resolveTudo(e, xisN(0));
  ok(cemit(e).includes('Shark Typhoon'), 'descartada'); igual(e.jogs[0].zonas.grimorio.length, g - 1, 'comprei'); igual(e.campo.filter((i: number) => e.objs[i].ficha && e.objs[i].ctrl === 0).length, 0, 'sem Tubarão');
});
prova('Gonti, Lord of Luxury', '3 jogadores: miro o oponente 2; EU escolho a carta e ela sai do exílio-dono 2 (o oponente 1 não é tocado)', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(2, 0, 'Wastes'), [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Gonti, Lord of Luxury'], A] }); for (const n of ['Sol Ring', 'Forest', 'Grizzly Bears', 'Hill Giant']) e.por(2, n, { zona: 'grimorio' });
  const g1 = e.jogs[1].zonas.grimorio.length; let quem = -1;
  joga(e, 'Gonti, Lord of Luxury', (p: any) => { if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.jog === 2); if (p.tipo === 'cavar') { quem = p.j; return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Hill Giant'); } return -1; });
  igual(quem, 0, 'quem escolhe sou eu'); igual(exilio(e, 2), ['Hill Giant'], 'exilada do oponente 2'); igual(exilio(e, 1), [], 'oponente 1 intocado'); igual(e.jogs[1].zonas.grimorio.length, g1, 'grimório do 1 igual');
});
