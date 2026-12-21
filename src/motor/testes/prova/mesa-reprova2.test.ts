// src/motor/testes/prova/mesa-reprova2.test.ts — 18/12: cartas que ganharam habilidade nova nas famílias 1–5 e não tinham prova própria.
// O esperado vem do texto Oracle (db/*.json), não do banco/cartas. O grimório da cena é só Wastes; o Ornithopter na mão segura a cena na principal1.
import { ativa, prova, cena as cenaBase, M, ok, igual, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, andaAte, podeConjurar, tipos } from './ajuda';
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
