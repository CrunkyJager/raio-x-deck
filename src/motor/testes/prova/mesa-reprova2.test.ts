// src/motor/testes/prova/mesa-reprova2.test.ts — 18/12: cartas que ganharam habilidade nova nas famílias 1–5 e não tinham prova própria.
// O esperado vem do texto Oracle (db/*.json), não do banco/cartas. O grimório da cena é só Wastes; o Ornithopter na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, andaAte, podeConjurar, tipos, atacaCom, fecha, ativa } from './ajuda';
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


// ───────── EXARCH nuvem 21/12: reprova das cartas consertadas (ângulos que faltavam)
const vidaDe = (e: any, j = 0) => e.jogs[j].vida;
const virados2 = (e: any, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.n === n && o.virada).length;
prova('Birthing Pod', 'EXARCH: com Floresta livre a escolha do híbrido É oferecida (vidaFir 0 e 2) e escolher 2 de vida deixa a Floresta desvirada', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Forest']], mao: [[0, 'Birthing Pod']] }); const vistas: number[] = [];
  joga(e, 'Birthing Pod', (p: any) => { if (p.tipo === 'vidaFir') { vistas.push(...p.ops.map((o: any) => o.v)); return p.ops.findIndex((o: any) => o.v === 2); } return -1; });
  ok(vistas.includes(0) && vistas.includes(2), 'ofereceu 0 e 2 de vida: ' + vistas); ok(noCampo(e, 0).includes('Birthing Pod')); igual(vidaDe(e), 38, 'pagou 2 de vida'); igual(virados2(e, 'Forest'), 0, 'Floresta ficou livre');
});
prova('Baird, Steward of Argive', 'EXARCH: duas criaturas e DUAS Wastes: as duas atacam pagando {1} cada (4 de dano, as duas Wastes viradas)', () => {
  const e = cena({ campo: [[0, 'Baird, Steward of Argive'], [1, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Wastes'], [1, 'Wastes']], mao: [A] });
  for (const i of e.campo) if (e.objs[i].ctrl === 1) e.objs[i].doente = false; e.turno.ativo = 1; e.perg = null; const v = vidaDe(e, 0); ate(e, 'atacar');
  const ursos = e.perg.ops.filter((o: any) => o.a === 'atacar').map((o: any) => o.id); ok(ursos.length >= 2, 'dois Ursos oferecidos'); atacaCom(e, e.objs[ursos[0]], { jog: 0 });
  ok(e.perg.ops.some((o: any) => o.a === 'atacar'), 'a segunda ainda é oferecida (sobra {1})'); atacaCom(e, e.objs[ursos[1]], { jog: 0 }); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vidaDe(e, 0), v - 4, 'dois Ursos causaram dano');
  igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 1 && o.n === 'Wastes' && o.virada).length, 2, 'pagou com as duas Wastes');
});
const grimDe = (e: any, j: number) => e.jogs[j].zonas.grimorio.length;
prova('Coveted Jewel', 'EXARCH: duas criaturas sem bloqueio disparam UMA vez (compra três, não seis)', () => {
  const e = cena({ campo: [[0, 'Coveted Jewel', { virada: true }], [1, 'Hill Giant'], [1, 'Hill Giant']], mao: [A] }); e.turno.ativo = 1; const g = grimDe(e, 1);
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  ok(noCampo(e, 1).includes('Coveted Jewel'), 'a joia passou'); igual(grimDe(e, 1), g - 3, 'uma vez só: três cartas');
});
prova('Coveted Jewel', 'EXARCH: criatura BLOQUEADA não dispara (a joia fica comigo e ele não compra)', () => {
  const e = cena({ campo: [[0, 'Coveted Jewel', { virada: true }], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); e.turno.ativo = 1; const g = grimDe(e, 1);
  for (const i of e.campo) if (e.objs[i].ctrl === 1) e.objs[i].doente = false; let bloqueou = false;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear'); if (k >= 0 && !bloqueou) { bloqueou = true; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  ok(bloqueou, 'bloqueei'); ok(noCampo(e, 0).includes('Coveted Jewel'), 'a joia continua comigo'); igual(grimDe(e, 1), g, 'ele não comprou');
});
prova('Crackling Doom', 'EXARCH: três jogadores, o maior poder do campo é de um só oponente, mas CADA um sacrifica a sua de maior poder (o outro perde o Urso)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Mountain'], [0, 'Plains'], [0, 'Swamp'], [1, 'Serra Angel'], [1, 'Grizzly Bears'], [2, 'Grizzly Bears']], mao: [[0, 'Crackling Doom'], A] }); joga(e, 'Crackling Doom');
  ok(!noCampo(e, 1).includes('Serra Angel') && noCampo(e, 1).includes('Grizzly Bears'), 'oponente 1: perde só a Serra'); ok(!noCampo(e, 2).includes('Grizzly Bears'), 'oponente 2 sacrifica o Urso (a maior que ele controla)');
});
prova('Cunning Rhetoric', 'EXARCH: três jogadores, o oponente 1 ataca o jogador 2 (não a mim): nada é exilado', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Cunning Rhetoric'], [1, 'Grizzly Bears']], mao: [A] }); e.por(1, 'Lightning Bolt', { zona: 'grimorio', topo: true });
  e.turno.ativo = 1; e.perg = null; let atacouOutro = false;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'atacar') { const k = p.ops.findIndex((o: any) => o.a === 'atacar' && o.jog === 2); if (k >= 0 && !atacouOutro) { atacouOutro = true; return k; } } return p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1; });
  ok(atacouOutro, 'atacou o jogador 2'); igual(exilio(e, 1).length, 0, 'nada exilado do grimório dele');
});
const teatro = (extra: any[], mao: any[]) => { const e = cena({ campo: [...terrenos(4, 0, 'Plains'), ...extra], mao: [[0, 'Dazzling Theater'], ...mao] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Dazzling Theater' && o.face === 'esq'); resolveTudo(e); return e; };
prova('Dazzling Theater', 'EXARCH: Wall of Omens {1}{W} NÃO sai sem criatura branca (só verdes/vermelhas viram {1}, falta o {W}); e com a Serra por último a conjuração acontece e vira as certas', () => {
  ok(!podeConjurar(teatro([[0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Llanowar Elves']], [[0, 'Wall of Omens']]), 'Wall of Omens'), 'sem branca não paga {W}');
  ok(!podeConjurar(teatro([[0, 'Serra Angel']], [[0, 'Wall of Omens']]), 'Wall of Omens'), 'uma criatura só paga um símbolo: falta o {1}');
  const e = teatro([[0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Serra Angel']], [[0, 'Wall of Omens']]); ok(podeConjurar(e, 'Wall of Omens')); M.avancar(e); e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Wall of Omens'); resolveTudo(e, (p: any) => p.tipo === 'convocar' ? 0 : -1);
  ok(noCampo(e, 0).includes('Wall of Omens'), 'Wall entrou'); ok(objN(e, 0, 'Serra Angel').virada, 'a Serra pagou o {W}');
});
const jogaTerr2 = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'terreno' && e.objs[o.id].n === n); ok(k >= 0, 'terreno ' + n + ' não oferecido'); M.responder(e, k);
  if (!e.perg) M.avancar(e);
  for (let g = 0; g < 40 && e.perg && !(e.perg.tipo === 'acao' && !e.pilha.length); g++) { const p = e.perg; const c = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : f(p); M.responder(e, c >= 0 ? c : M.agenteBasico()(e, p)); } };
prova('Earthbender Ascension', 'EXARCH: atropelar na criatura ALVO (a outra não ganha), lido sem forçar nova camada, e a criatura sem o alvo não ganha +1/+1', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest'), [0, 'Exploration'], [0, 'Exploration'], [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [[0, 'Earthbender Ascension'], [0, 'Plains'], [0, 'Mountain'], [0, 'Swamp'], A] });
  joga(e, 'Earthbender Ascension', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Forest') : -1);
  const alvoHG = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant') : -1;
  jogaTerr2(e, 'Plains', alvoHG); jogaTerr2(e, 'Mountain', alvoHG); jogaTerr2(e, 'Swamp', alvoHG);
  const hg = objN(e, 0, 'Hill Giant'), gb = objN(e, 0, 'Grizzly Bears'); igual(objN(e, 0, 'Earthbender Ascension').marc.quest, 4);
  ok(M.temKw(e, hg, 'atropelar'), 'o alvo ganhou atropelar (sem bump de camada)'); ok(!M.temKw(e, gb, 'atropelar'), 'a outra não'); igual(pt(e, gb), [2, 2]); igual(pt(e, hg), [4, 4]);
});
prova('Everybody Lives!', 'EXARCH: vale para o OPONENTE e para dano de combate/dreno: o oponente em 0 de vida não sai até a limpeza, e o dano que eu causo não o faz perder vida', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Hill Giant']], mao: [[0, 'Everybody Lives!']] }); joga(e, 'Everybody Lives!'); e.jogs[1].vida = 1; e.perg = null; M.avancar(e);
  const hg = objN(e, 0, 'Hill Giant'); hg.doente = false; ate(e, 'atacar'); atacaCom(e, hg); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(vidaDe(e, 1), 1, 'não perdeu vida com 3 de combate'); ok(!e.fim && !e.jogs[1].saiu, 'e não foi eliminado');
  e.jogs[1].vida = 0; M.avancar(e, (x: any) => x.turno.passo === 'final'); ok(!e.fim && !e.jogs[1].saiu, 'vida 0 dele: segue vivo até o passo final'); e.perg = null; M.avancar(e); ok(!!e.fim, 'na limpeza o efeito acaba e ele é eliminado (514.3a)');
});
reprovada("Ezuri's Predation", 'EXARCH: três jogadores (2 criaturas de um oponente + 1 do outro) = 3 Feras, cada uma luta com UMA diferente', 'com 3 jogadores nasce uma Fera a menos que o número de criaturas dos oponentes (a contagem ctrl oponente parece ler só um oponente): 2 Feras para 3 criaturas', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(8, 0, 'Forest'), [1, 'Hill Giant'], [1, 'Llanowar Elves'], [2, 'Grizzly Bears']], mao: [[0, "Ezuri's Predation"], A] }); joga(e, "Ezuri's Predation");
  const f = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.ficha); igual(f.length, 3, 'três fichas'); ok(f.every((o: any) => pt(e, o)[0] === 4 && pt(e, o)[1] === 4));
  igual(e.campo.filter((i: number) => e.objs[i].ctrl !== 0).length, 0, 'as três criaturas deles morreram'); igual(f.map((o: any) => o.dano).sort(), [1, 2, 3], 'danos 3 (Giant), 2 (Urso), 1 (Elfo): cada Fera luta com uma');
});
prova('Deflecting Palm', 'EXARCH: três jogadores, a fonte é do oponente 2: o dano é devolvido SÓ ao controlador dela (o oponente 1 não perde nada)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Mountain'], [0, 'Plains'], [1, 'Grizzly Bears'], [2, 'Hill Giant']], mao: [[0, 'Deflecting Palm'], A] });
  const hg = objN(e, 2, 'Hill Giant'); joga(e, 'Deflecting Palm', (p: any) => { const k = p.ops.findIndex((o: any) => (o.o ?? o.id) === hg.id); return k; });
  const v1 = vidaDe(e, 1), v2 = vidaDe(e, 2), v0 = vidaDe(e, 0);
  igual(M.substDano(e, 3, { fonte: objN(e, 1, 'Grizzly Bears'), jog: 0 }), 3, 'a fonte do oponente 1 não é a escolhida'); igual(vidaDe(e, 1), v1);
  igual(M.substDano(e, 3, { fonte: hg, jog: 0 }), 0, 'a escolhida é evitada'); igual(vidaDe(e, 2), v2 - 3, 'devolvido ao controlador'); igual(vidaDe(e, 1), v1, 'o outro oponente intacto'); igual(vidaDe(e, 0), v0);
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


// ═════════ EXARCH nuvem 21/12 — ângulos que faltavam (Oracle: cards-db.js)
const proxTurno = (e: any) => { const n = e.turno.n; for (let g = 0; g < 600 && e.turno.n === n && !e.fim; g++) { if (!e.perg) M.avancar(e); if (!e.perg) continue; M.responder(e, M.agenteBasico()(e, e.perg)); } };
const qtdX = (v: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === v) : -1;

prova(EW, '−4 com 3 jogadores: cada um fica com uma criatura (só eu escolho) e quem não tem nenhuma não perde nada', () => {
  const e = pw(EW, 5, [[0, GB], [0, HG], [1, GB], [1, HG], [2, GB]], { jogs: 3 }); usa(e, EW, 2);
  for (const j of [0, 1, 2]) igual(e.campo.filter((i: number) => e.objs[i].ctrl === j && M.temTipo(e, e.objs[i], 'Creature')).length, 1, 'jogador ' + j);
  igual(leal(objN(e, 0, EW)), 1);
});
prova(EW, '+1 em artefato: Sol Ring do oponente também volta no passo final DELE (não no meu)', () => {
  const e = pw(EW, 5, [[1, 'Sol Ring']]); usa(e, EW, 0, alvoN(e, 'Sol Ring', 1)); ok(exilio(e, 1).includes('Sol Ring'), 'exilado'); andaAte(e, 'final'); M.avancar(e); resolveTudo(e); ok(!objN(e, 1, 'Sol Ring'), 'não volta no meu passo final');
});
prova(GR, '+1 moendo a PRÓPRIA Grist (no grimório é Inseto): conta como Inseto, mais um marcador e repete', () => {
  const e = pw(GR, 3); noTopo(e, 'Wastes'); noTopo(e, GR); usa(e, GR, 0); igual(insetos(e), 2, 'repetiu'); igual(leal(objN(e, 0, GR)), 5); ok(cemit(e).includes(GR), 'a outra Grist no cemitério');
});
prova(GR, '+1 com o grimório vazio: cria o Inseto, não explode, lealdade 4', () => {
  const e = pw(GR, 3); e.jogs[0].zonas.grimorio.length = 0; usa(e, GR, 0); igual(insetos(e), 1); igual(leal(objN(e, 0, GR)), 4);
});
prova(GR, '−5 sem carta de criatura no cemitério (só mágica) e lealdade sobrando: ninguém perde vida', () => {
  const e = pw(GR, 6); noCemit(e, 'Lightning Bolt'); usa(e, GR, 2); igual(e.jogs[1].vida, 40); ok(objN(e, 0, GR), 'Grist fica no campo');
});

prova(CH, '−X com X=0: vira o alvo, nenhum marcador de atordoar, lealdade fica 3', () => {
  const e = pw(CH, 3, [[1, GB]]); usa(e, CH, 2, ou(qtdX(0), alvoN(e, GB, 1))); const u = objN(e, 1, GB); ok(u.virada, 'virada'); igual(marc(u, 'stun'), 0); igual(leal(objN(e, 0, CH)), 3);
});
prova(CH, '−X não pode ter X maior que a lealdade (3): o X=4 não é oferecido', () => {
  const e = pw(CH, 3, [[1, GB]]); let xs: number[] = []; usa(e, CH, 2, (p: any) => { if (p.tipo === 'x') xs = p.ops.map((o: any) => o.v); return ou(qtdX(0), alvoN(e, GB, 1))(p); }); ok(xs.length > 0 && Math.max(...xs) <= 3, 'X máximo ' + Math.max(...xs));
});
prova(CH, '−X com X=2 em criatura do oponente: nos desvirares dele ela segue virada (2 → 1 → 0) e só desvira no terceiro', () => {
  const e = pw(CH, 3, [[1, GB]]); usa(e, CH, 2, ou(qtdX(2), alvoN(e, GB, 1))); const u = objN(e, 1, GB); ok(u.virada); e.perg = null;
  proxTurno(e); proxTurno(e); ok(u.virada, '1º desvirar dele: segue virada'); igual(marc(u, 'stun'), 1); igual(e.jogs[0].vida, 40);
  proxTurno(e); proxTurno(e); ok(u.virada, '2º desvirar: ainda virada'); igual(marc(u, 'stun'), 0); igual(e.jogs[0].vida, 40, 'não atacou');
  proxTurno(e); proxTurno(e); ok(e.jogs[0].vida < 40, '3º desvirar: desvirou e atacou (a virada pelo ataque não prova nada sozinha)');
});
prova(CH, '+1 vigiar 1 com o grimório vazio: sem erro, lealdade 4', () => {
  const e = pw(CH, 3); e.jogs[0].zonas.grimorio.length = 0; usa(e, CH, 0, ou(proCem, pegaCarta)); igual(leal(objN(e, 0, CH)), 4);
});

prova(TS, 'uma mágica de {8} sozinha gasta a 8ª mana e dispara (Darksteel Monolith)', () => {
  const e = gasta8([['Darksteel Monolith', 8]], [GB]); joga(e, 'Darksteel Monolith', ou(alvoN(e, GB), diz('alvo', 'pronto'), semAlvo)); ok(mao(e).includes(GB), 'Urso voltou à mão');
});
prova(TS, 'dispara uma vez só por turno: a 9ª e a 10ª mana não devolvem outra carta', () => {
  const e = cena({ campo: [[0, TS], ...terrenos(10, 0, 'Wastes')], mao: [[0, 'Meteor Golem'], [0, 'Sol Ring'], [0, 'Mind Stone'], A] }); objN(e, 0, TS).virada = true; noCemit(e, GB); noCemit(e, HG);
  joga(e, 'Meteor Golem', semAlvo); joga(e, 'Sol Ring', alvoN(e, GB)); ok(mao(e).includes(GB), '8ª: devolveu'); joga(e, 'Mind Stone', alvoN(e, HG)); ok(cemit(e).includes(HG), 'Hill Giant segue no cemitério'); ok(!mao(e).includes(HG));
});
prova(TS, 'habilidade ativada (Sol Ring {T}) e mana de terreno gasta em habilidade NÃO contam: só mágicas', () => {
  const e = cena({ campo: [[0, TS], ...terrenos(8, 0, 'Wastes')], mao: [[0, 'Meteor Golem'], A] }); objN(e, 0, TS).virada = true; noCemit(e, GB); joga(e, 'Meteor Golem', semAlvo); ok(cemit(e).includes(GB), '7 gastas: nada');
});

// ───────── Aettir and Priwen / Harsh Mentor / Echoing Deeps / Pearl-Ear (EXARCH nuvem 21/12)
const eleAtivaN = (e: any, j: number, nome: string, f = (_p: any) => -1) => { e.turno.ativo = j; e.perg = null; M.avancar(e, (x: any) => !!x.perg); let fez = false;
  for (let g = 0; !fez && e.perg && g < 40; g++) { const k = e.perg.j === j && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome) : -1; if (k >= 0) fez = true;
    M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); }
  ok(fez, 'jogador ' + j + ' ativou ' + nome); resolveTudo(e, f); };
prova('Aettir and Priwen', 'passar o equipamento para outra criatura: a nova vira X/X (vida) e a antiga volta ao normal', () => {
  const AP = 'Aettir and Priwen'; const e = cena({ campo: [[0, AP], [0, GB], [0, HG], ...terrenos(10, 0, 'Wastes')], mao: [A] });
  M.avancar(e); ativa(e, AP, 0); resolveTudo(e, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [40, 40]); e.perg = null; M.avancar(e); ativa(e, AP, 0); resolveTudo(e, alvoN(e, HG, 0));
  igual(pt(e, objN(e, 0, HG)), [40, 40], 'Gigante equipado'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso voltou ao normal');
});
prova('Aettir and Priwen', 'vida baixa: com 1 de vida a criatura equipada é 1/1 (e morre se a vida chegar a 0 pelo P/R 0)', () => {
  const AP = 'Aettir and Priwen'; const e = cena({ campo: [[0, AP], [0, HG], ...terrenos(5, 0, 'Wastes')], mao: [A] }); M.avancar(e); ativa(e, AP, 0); resolveTudo(e, alvoN(e, HG, 0)); e.jogs[0].vida = 1; igual(pt(e, objN(e, 0, HG)), [1, 1]);
});
prova('Harsh Mentor', '3 jogadores: o oponente que ativa leva 2; o outro oponente e eu não levamos nada', () => {
  const HM = 'Harsh Mentor'; const e = cena({ campo: [[0, HM], [2, 'Lightning Greaves'], [2, HG]], mao: [A], jogs: 3 }); eleAtivaN(e, 2, 'Lightning Greaves', alvoN(e, HG, 2)); igual(e.jogs.map((J: any) => J.vida), [40, 40, 38]);
});
prova('Harsh Mentor', 'ciclar (habilidade de carta na MÃO) não é habilidade de artefato/criatura/terreno em jogo: sem dano', () => {
  const HM = 'Harsh Mentor'; const e = cena({ campo: [[0, HM], [1, 'Swamp'], [1, 'Mountain'], [1, 'Forest']], mao: [A] }); e.por(1, 'Twisted Landscape', { zona: 'mao' }); e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg); let ciclou = false; for (let g = 0; !ciclou && e.perg && g < 40; g++) { const k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Twisted Landscape') : -1; if (k >= 0) ciclou = true; M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); } ok(ciclou, 'ele ciclou'); resolveTudo(e); igual(e.jogs[1].vida, 40, 'sem dano');
});
prova('Echoing Deeps', 'recusando a cópia (há Mountain no cemitério): entra desvirado como Echoing Deeps, {C}', () => {
  const ED = 'Echoing Deeps'; const e = cena({ mao: [[0, ED], A] }); noCemit(e, 'Mountain', 0); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === ED);
  resolveTudo(e, (p: any) => { return p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1; }); const o = objN(e, 0, ED); ok(o, 'em campo'); igual(M.dadoDe(e, o).n, ED, 'não copiou'); ok(!o.virada, 'desvirado');
});
prova('Pearl-Ear, Imperial Advisor', 'Aura num permanente EQUIPADO meu (Bonesplitter anexado ao Urso): conta como modificado e compro', () => {
  const PE = 'Pearl-Ear, Imperial Advisor', RC = 'Rancor'; const e = cena({ campo: [[0, PE], [0, GB], [0, 'Bonesplitter'], [0, 'Wastes'], [0, 'Forest']], mao: [[0, RC], A] }); M.avancar(e); ativa(e, 'Bonesplitter', 0); resolveTudo(e, alvoN(e, GB, 0)); ok(objN(e, 0, 'Bonesplitter').anexo, 'equipado'); e.perg = null;
  const n0 = mao(e).length; joga(e, RC, (p: any) => p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1); igual(mao(e).length, n0, 'gastei a Rancor e comprei uma'); ok(M.anexosDe(e, objN(e, 0, GB)).some((x: any) => x.n === RC), 'a Rancor está no Urso');
});

// ───────── Folio of Fancies / Lier (EXARCH nuvem 21/12)
prova('Folio of Fancies', 'três jogadores: nenhum dos três descarta no fim do PRÓPRIO turno (10 cartas na mão de cada); sem o Folio descartam', () => {
  const FF = 'Folio of Fancies';
  for (const comFolio of [true, false]) {
    const e = cena({ campo: comFolio ? [[0, FF]] : [], mao: [A], jogs: 3 }); for (let i = 0; i < 10; i++) for (const j of [0, 1, 2]) e.por(j, GB, { zona: 'mao' }); const antes = [0, 1, 2].map(j => mao(e, j).length);
    for (let g = 0; g < 3; g++) proxTurno(e);
    const depois = [0, 1, 2].map(j => mao(e, j).length);
    if (comFolio) { for (const j of [0, 1, 2]) ok(depois[j] >= 9, 'jogador ' + j + ' manteve a mão: ' + antes[j] + ' → ' + depois[j]); ok([0, 1, 2].every(j => !cemit(e, j).includes(GB)), 'ninguém descartou'); }
    else ok([0, 1, 2].every(j => depois[j] <= 8), 'controle: sem o Folio o excesso é descartado ' + depois);
  }
});
const lierCena = (campo: any[] = [], resto: any = {}) => cena({ campo: [[0, 'Lier, Disciple of the Drowned'], ...campo], mao: [A], ...resto });
const doCemit = (e: any, n: string) => e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'cemiterio');
prova('Lier, Disciple of the Drowned', 'só instantânea/feitiço e só do MEU cemitério: criatura minha e Bolt no cemitério do oponente não têm flashback', () => {
  const e = lierCena([[0, 'Mountain'], [0, 'Forest']]); e.por(0, GB, { zona: 'cemiterio' }); e.por(1, 'Lightning Bolt', { zona: 'cemiterio' }); M.avancar(e); ok(!doCemit(e, GB), 'criatura não'); ok(!doCemit(e, 'Lightning Bolt'), 'cemitério do oponente não');
  const f = lierCena([[0, 'Mountain']]); f.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); M.avancar(f); ok(doCemit(f, 'Lightning Bolt'), 'controle: a minha Bolt sim');
});
prova('Lier, Disciple of the Drowned', 'sem a Lier em campo (morreu) a Bolt do cemitério deixa de ser conjurável', () => {
  const e = lierCena([[0, 'Mountain']]); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); M.avancar(e); ok(doCemit(e, 'Lightning Bolt'), 'com a Lier'); const l = objN(e, 0, 'Lier, Disciple of the Drowned'); e.perg = null; M.mover(e, l.id, 'cemiterio'); M.avancar(e); ok(!doCemit(e, 'Bolt') && !doCemit(e, 'Lightning Bolt'), 'sem a Lier não');
});

// ───────── Fomori Vault: "the rest on the bottom of your library in a random order" (EXARCH nuvem 21/12)
prova('Fomori Vault', 'o resto vai ao fundo em ordem ALEATÓRIA: o motor não pergunta a ordem (nenhuma pergunta ordemFundo)', () => {
  const e = cena({ campo: [[0, 'Fomori Vault'], ...terrenos(3, 0, 'Wastes'), [0, 'Mind Stone'], [0, 'Ornithopter'], [0, 'Sol Ring']], mao: [[0, 'Dark Ritual'], A] }); for (const n of ['Hill Giant', 'Serra Angel', GB]) noTopo(e, n);
  const vistas: string[] = []; M.avancar(e); ativa(e, 'Fomori Vault', 0); resolveTudo(e, (p: any) => { vistas.push(p.tipo); return p.tipo === 'acao' || p.tipo === 'x' ? -1 : (p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === GB)); });
  ok(naZona(e, 0, 'mao').includes(GB), 'escolhi o Urso (' + vistas + ')'); ok(!vistas.some(t => /ordem/i.test(t)), 'perguntou a ordem: ' + vistas); const gr = naZona(e, 0, 'grimorio'); ok(gr.slice(0, 2).sort().join() === ['Hill Giant', 'Serra Angel'].join(), 'as duas no fundo');
});

// ───────── Fury / Parasitic Impetus com três jogadores (EXARCH nuvem 21/12)
prova('Fury', 'três jogadores: 2 + 2 em criaturas de OPONENTES diferentes — as duas morrem; minhas ficam', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(5, 0, 'Mountain'), [0, HG], [1, GB], [2, 'Storm Crow']], mao: [[0, 'Fury'], A] }); let k = 0; const ordem = [GB, 'Storm Crow']; let d = 0;
  joga(e, 'Fury', (p: any) => { if (p.tipo === 'alvo') { const n = ordem[k++]; return n === undefined ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n); } if (p.tipo === 'dividir') { d++; return p.ops.findIndex((o: any) => o.v === 2); } return -1; });
  ok(!objN(e, 1, GB), 'Urso do jogador 1 morreu'); ok(!objN(e, 2, 'Storm Crow'), 'Corvo do jogador 2 morreu'); ok(objN(e, 0, HG) && objN(e, 0, HG).dano === 0, 'meu Gigante intacto'); ok(objN(e, 0, 'Fury'), 'Fury fica');
});
prova('Parasitic Impetus', 'três jogadores: a encantada do jogador 1 é incitada (não ataca a mim), o controlador perde 2 e eu ganho 2; o jogador 2 não perde nada', () => {
  const PI = 'Parasitic Impetus'; const e = cena({ jogs: 3, campo: [...terrenos(3, 0, 'Swamp'), [1, GB]], mao: [[0, PI], A] });
  joga(e, PI, (p: any) => p.tipo === 'encantar' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1); ok(M.anexosDe(e, objN(e, 1, GB)).some((x: any) => x.n === PI), 'Aura no Urso do jogador 1'); objN(e, 1, GB).doente = false;
  proxTurno(e); proxTurno(e); igual(e.jogs[1].vida, 38, 'o controlador perdeu 2'); igual(e.jogs[0].vida, 42, 'ganhei 2 e não fui atacado (incitada)'); ok(e.jogs[2].vida <= 40, 'jogador 2 só pode ter levado dano de combate');
});
