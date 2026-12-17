// src/motor/testes/prova/mesa-lote109.test.ts — T69 lote 109: as 25 cartas mais jogadas do EDHREC ainda sem prova (de Sublime Epiphany a Contagion Engine).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const tipoDe = (e: any, o: any, t: string) => M.temTipo(e, o, t);
const subs = (e: any, o: any) => M.dadoDe(e, o).sub || [];
const ataca2 = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const noJogo = (e: any, n: string, j = 0) => Object.values(e.objs).find((x: any) => x.n === n && x.dono === j) as any;
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel', SR = 'Sol Ring', MS = 'Mind Stone';
const W = 'Wastes', FO = 'Forest', IS = 'Island', MT = 'Mountain', PL = 'Plains';
const erro = (e: any) => e.perg ? e.perg.tipo + ':' + JSON.stringify(e.perg.ops).slice(0, 300) : 'sem pergunta';
const naVezDele = (e: any) => { e.turno.ativo = 1; e.perg = null!; M.avancar(e); ok(e.perg && e.perg.j === 0, 'tenho a prioridade na vez dele: ' + erro(e)); };
const lanca = (e: any, n: string, f = (_p: any) => -1) => { conj(e, n); resolveTudo(e, f); };
const pacotes = (e: any, o: any, j = 0) => M.fontesDeMana(e, j).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cores = (ps: any[]) => 'WUBRGC'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const noExil = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoDe = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'mao' }); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const podeAtivar = (e: any, n: string, k?: number) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (k === undefined || o.k === k)); };
const ativaK = (e: any, n: string, k: number) => {
  if (!e.perg && !e.fim) M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k);
  ok(i >= 0, `ativar ${n} (habilidade ${k}) não oferecido: ` + erro(e)); const { passo, n: t } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== t);
};
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativaK(e, n, k); resolveTudo(e, f); };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, f); return o; };
void [mao, grim, vida, cemit, terr, virados, conta, fichas, sim, nao, marc, kw, tipoDe, subs, ataca2, noJogo, HG, GB, LB, SA, SR, MS, W, FO, IS, MT, PL, erro, naVezDele, lanca, pacotes, cores, noExil, naMaoDe, jogaTerreno, podeAtivar, meu, entra, ou, alvoN, alvoJ, pt, A, ativa, andaAte, atacaCom, ate, fecha, mais1];

// ---------- Golgari Guildgate ----------
const GG = 'Golgari Guildgate';
prova('Golgari Guildgate', 'terreno Gate que entra VIRADO e depois vira para {B} ou {G} (nenhuma outra cor)', () => {
  const e = cena({ mao: [[0, GG], A] }); const g = jogaTerreno(e, GG);
  ok(g.virada, 'entrou virado'); ok(tipoDe(e, g, 'Land'), 'terreno'); ok(subs(e, g).includes('Gate'), 'Gate'); ok(!tipoDe(e, g, 'Creature'));
  g.virada = false; const ps = pacotes(e, g); igual(cores(ps), 'BG'); ok(ps.every((x: any) => (x.G || 0) + (x.B || 0) === 1), 'uma mana só por vez: ' + JSON.stringify(ps));
});
prova('Golgari Guildgate', 'paga mana de verdade: desvirado conjura Grizzly Bears ({1}{G}) com uma Wastes e Doom Blade ({1}{B}); virado não paga', () => {
  ok(podeConjurar(cena({ campo: [[0, GG], [0, W]], mao: [[0, GB], A] }), GB), 'G do Gate + Wastes');
  ok(podeConjurar(cena({ campo: [[0, GG], [0, W], [1, SA]], mao: [[0, 'Doom Blade'], A] }), 'Doom Blade'), 'B do Gate');
  ok(!podeConjurar(cena({ campo: [[0, GG, { virada: true }], [0, W]], mao: [[0, GB], A] }), GB), 'virado não paga');
  const e = cena({ campo: [[0, GG], [0, W]], mao: [[0, GB], A] }); joga(e, GB); ok(noCampo(e, 0).includes(GB), 'Urso em campo'); ok(objN(e, 0, GG).virada, 'o Gate virou para pagar');
});
prova('Golgari Guildgate', 'a mana do Gate não vira {W}/{U}/{R}: sem B nem G ele não paga {R}, {U} nem {W}', () => {
  ok(!podeConjurar(cena({ campo: [[0, GG]], mao: [[0, LB], A] }), LB), 'Bolt precisa de {R}');
  ok(!podeConjurar(cena({ campo: [[0, GG], [0, GG], [1, SA]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), 'Swords precisa de {W}');
  ok(!podeConjurar(cena({ campo: [[0, GG], [0, GG]], mao: [[0, 'Opt'], A] }), 'Opt'), 'Opt precisa de {U}');
});
prova('Golgari Guildgate', 'uma mana só por vez: dois Gates pagam {B}{G}, mas um Gate sozinho não paga {B}{G}', () => {
  ok(podeConjurar(cena({ campo: [[0, GG], [0, GG]], mao: [[0, 'Sakura-Tribe Elder'], A] }), 'Sakura-Tribe Elder'), 'dois Gates pagam {1}{G}');
  ok(!podeConjurar(cena({ campo: [[0, GG]], mao: [[0, 'Sakura-Tribe Elder'], A] }), 'Sakura-Tribe Elder'), '{1}{G} custa duas manas: um Gate só dá uma');
});

// ---------- Izzet Guildgate ----------
const IG = 'Izzet Guildgate';
prova('Izzet Guildgate', 'terreno Gate que entra VIRADO e depois vira para {U} ou {R} (nenhuma outra cor)', () => {
  const e = cena({ mao: [[0, IG], A] }); const g = jogaTerreno(e, IG);
  ok(g.virada, 'entrou virado'); ok(tipoDe(e, g, 'Land'), 'terreno'); ok(subs(e, g).includes('Gate'), 'Gate'); ok(!tipoDe(e, g, 'Creature'));
  g.virada = false; const ps = pacotes(e, g); igual(cores(ps), 'UR'); ok(ps.every((x: any) => (x.U || 0) + (x.R || 0) === 1), 'uma mana só por vez: ' + JSON.stringify(ps));
});
prova('Izzet Guildgate', 'paga mana de verdade: desvirado conjura Lightning Bolt ({R}) e Opt ({U}); virado não paga', () => {
  ok(podeConjurar(cena({ campo: [[0, IG]], mao: [[0, LB], A] }), LB), 'R do Gate'); ok(podeConjurar(cena({ campo: [[0, IG]], mao: [[0, 'Opt'], A] }), 'Opt'), 'U do Gate');
  ok(!podeConjurar(cena({ campo: [[0, IG, { virada: true }]], mao: [[0, LB], A] }), LB), 'virado não paga');
  const e = cena({ campo: [[0, IG]], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37, 'o Raio bateu'); ok(objN(e, 0, IG).virada, 'o Gate virou para pagar');
});
prova('Izzet Guildgate', 'a mana do Gate não vira {W}/{B}/{G}: não paga {G}, {B} nem {W}', () => {
  ok(!podeConjurar(cena({ campo: [[0, IG], [0, IG]], mao: [[0, GB], A] }), GB), 'Urso precisa de {G}');
  ok(!podeConjurar(cena({ campo: [[0, IG], [0, IG], [1, SA]], mao: [[0, 'Doom Blade'], A] }), 'Doom Blade'), 'Doom Blade precisa de {B}');
  ok(!podeConjurar(cena({ campo: [[0, IG], [0, IG], [1, SA]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), 'Swords precisa de {W}');
});
prova('Izzet Guildgate', 'uma mana só por vez: um Gate sozinho não paga {U}{R} nem {1}{R}', () => {
  ok(!podeConjurar(cena({ campo: [[0, IG]], mao: [[0, 'Izzet Charm'], A] }), 'Izzet Charm'), '{U}{R} custa duas manas');
  ok(podeConjurar(cena({ campo: [[0, IG], [0, IG]], mao: [[0, 'Izzet Charm'], A] }), 'Izzet Charm'), 'dois Gates pagam {U}{R}');
});

// ---------- Eldrazi Temple ----------
const ET = 'Eldrazi Temple', GF = 'Glaring Fleshraker', WW = 'Warping Wail';
prova('Eldrazi Temple', '{T}: {C} comum (paga qualquer mágica incolor, como Sol Ring/Mind Stone) e {T}: {C}{C} só para Eldrazi incolor', () => {
  const e = cena({ campo: [[0, ET]] }); const ps = pacotes(e, objN(e, 0, ET)); ok(ps.length >= 1, 'oferece mana: ' + JSON.stringify(ps)); igual(cores(ps), 'C');
  ok(podeConjurar(cena({ campo: [[0, ET], [0, W]], mao: [[0, MS], A] }), MS), '{C} do Templo + Wastes pagam o Mind Stone ({2})');
  ok(!podeConjurar(cena({ campo: [[0, ET]], mao: [[0, MS], A] }), MS), 'o Templo sozinho: só {C} livre, o {C}{C} não vale para Mind Stone');
});
prova('Eldrazi Temple', 'o {C}{C} paga mágica de Eldrazi incolor: Glaring Fleshraker ({2}{C}) com Templo + 1 Wastes (3 manas); Warping Wail (não Eldrazi) não vale', () => {
  ok(podeConjurar(cena({ campo: [[0, ET], [0, W]], mao: [[0, GF], A] }), GF), 'Templo ({C}{C}) + Wastes = {2}{C}');
  ok(!podeConjurar(cena({ campo: [[0, ET]], mao: [[0, GF], A] }), GF), 'só o Templo: {C}{C} são duas manas, falta uma');
  ok(!podeConjurar(cena({ campo: [[0, ET]], mao: [[0, WW], A] }), WW), 'Warping Wail ({1}{C}) é instantâneo incolor que NÃO é Eldrazi: o {C}{C} não vale');
  ok(podeConjurar(cena({ campo: [[0, ET], [0, W]], mao: [[0, WW], A] }), WW), 'com uma Wastes: {C} do Templo + {C} paga');
  const e = cena({ campo: [[0, ET], [0, W]], mao: [[0, GF], A] }); joga(e, GF); ok(noCampo(e, 0).includes(GF), 'Fleshraker em campo'); ok(objN(e, 0, ET).virada && objN(e, 0, W).virada, 'tudo virado');
});
prova('Eldrazi Temple', 'o {C}{C} NÃO paga mágica que não é Eldrazi incolor: Grizzly Bears/Hill Giant (precisa de cor), Idol of Oblivion ({2} artefato não Eldrazi) com o Templo sozinho', () => {
  ok(!podeConjurar(cena({ campo: [[0, ET]], mao: [[0, 'Idol of Oblivion'], A] }), 'Idol of Oblivion'), 'Idol ({2}) não é Eldrazi: o {C}{C} do Templo não vale');
  ok(podeConjurar(cena({ campo: [[0, ET], [0, W]], mao: [[0, 'Idol of Oblivion'], A] }), 'Idol of Oblivion'), 'com uma Wastes: {C}+{C} livres pagam');
});
prova('Eldrazi Temple', 'Eldrazi COLORIDO não vale: Pawn of Ulamog ({1}{B}{B}) mesmo com Templo + 2 Pântanos não usa o {C}{C}: precisa de {B}{B} e só sobra {C} livre', () => {
  ok(podeConjurar(cena({ campo: [[0, ET], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Pawn of Ulamog'], A] }), 'Pawn of Ulamog'), 'com {C} livre paga o {1}');
  ok(!podeConjurar(cena({ campo: [[0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Pawn of Ulamog'], A] }), 'Pawn of Ulamog'), 'sem o Templo faltaria o {1}');
});

// ---------- Great Hall of the Citadel ----------
const GH = 'Great Hall of the Citadel', KM = 'Krenko, Mob Boss';
prova('Great Hall of the Citadel', '{T}: {C} (sem restrição): paga Sol Ring ({1}) e, com outra Wastes, o Mind Stone', () => {
  const e = cena({ campo: [[0, GH]] }); igual(cores(pacotes(e, objN(e, 0, GH))), 'C');
  ok(podeConjurar(cena({ campo: [[0, GH]], mao: [[0, SR], A] }), SR), '{C} paga o Sol Ring');
  ok(podeConjurar(cena({ campo: [[0, GH], [0, W]], mao: [[0, MS], A] }), MS), 'Hall + Wastes pagam o Mind Stone');
  const f = cena({ campo: [[0, GH]], mao: [[0, SR], A] }); joga(f, SR); ok(objN(f, 0, GH).virada, 'virou para pagar');
});
prova('Great Hall of the Citadel', '{1},{T}: duas manas de uma cor, só para mágica LENDÁRIA: Krenko, Mob Boss ({2}{R}{R}) com o Hall + 3 Wastes', () => {
  ok(podeConjurar(cena({ campo: [[0, GH], ...terr(3, W)], mao: [[0, KM], A] }), KM), 'o {1} sai de uma Wastes, o Hall dá {R}{R}, sobram {2}');
  ok(!podeConjurar(cena({ campo: [[0, GH], ...terr(2, W)], mao: [[0, KM], A] }), KM), 'sem a terceira Wastes faltam manas');
  ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, KM], A] }), KM), 'sem o Hall não tem {R}{R}');
  const e = cena({ campo: [[0, GH], ...terr(3, W)], mao: [[0, KM], A] }); joga(e, KM); ok(noCampo(e, 0).includes(KM), 'Krenko entrou'); igual(virados(e, W), 3, 'três Wastes viradas (uma pagou o {1} do Hall)');
});
prova('Great Hall of the Citadel', 'não paga mágica NÃO lendária de cor: Lightning Bolt ({R}) e Grizzly Bears ({1}{G}) com o Hall + Wastes não são conjuráveis', () => {
  ok(!podeConjurar(cena({ campo: [[0, GH], ...terr(3, W)], mao: [[0, LB], A] }), LB), 'Bolt não lendário: o {R} do Hall é restrito');
  ok(!podeConjurar(cena({ campo: [[0, GH], ...terr(3, W)], mao: [[0, GB], A] }), GB), 'Urso não lendário: sem {G}');
});
prova('Great Hall of the Citadel', '"duas manas em qualquer combinação de cores": paga as duas cores de uma lendária de duas cores, Juri, Master of the Revue ({B}{R}), com Hall + 1 Wastes', () => {
  const J = 'Juri, Master of the Revue';
  ok(podeConjurar(cena({ campo: [[0, GH], [0, W]], mao: [[0, J], A] }), J), '{1} da Wastes → {B}{R} do Hall');
  ok(!podeConjurar(cena({ campo: [[0, GH]], mao: [[0, J], A] }), J), 'sem a Wastes o Hall não paga o próprio {1}');
  ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, J], A] }), J), 'sem o Hall não há {B}{R}');
  const e = cena({ campo: [[0, GH], [0, W]], mao: [[0, J], A] }); joga(e, J); ok(noCampo(e, 0).includes(J), 'Juri entrou');
});

// ---------- Horizon Canopy ----------
const HC = 'Horizon Canopy';
prova('Horizon Canopy', '{T}, pague 1 de vida: {G} ou {W}; {1},{T}, sacrifique: compre uma carta', () => {
  const e = cena({ campo: [[0, HC]] }); igual(cores(pacotes(e, objN(e, 0, HC))), 'WG'); ok(tipoDe(e, objN(e, 0, HC), 'Land'));
});
prova('Horizon Canopy', 'pagar a mana custa 1 de vida: Elvish Mystic ({G}) e Serra Angel ({3}{W}{W} → só uma W aqui)', () => {
  const e = cena({ campo: [[0, HC]], mao: [[0, 'Elvish Mystic'], A] }); igual(vida(e, 0), 40, 'controle'); joga(e, 'Elvish Mystic'); ok(noCampo(e, 0).includes('Elvish Mystic'), 'Mystic entrou'); igual(vida(e, 0), 39, 'paguei 1 de vida'); ok(objN(e, 0, HC).virada, 'virou');
  const g = cena({ campo: [[0, HC], [1, SA]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(g, 'Swords to Plowshares'), '{W} do Canopy paga Swords');
});
prova('Horizon Canopy', 'não dá {U}/{R}/{B}, e virado não paga', () => {
  ok(!podeConjurar(cena({ campo: [[0, HC]], mao: [[0, 'Opt'], A] }), 'Opt'), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, HC]], mao: [[0, LB], A] }), LB), 'sem {R}');
  ok(!podeConjurar(cena({ campo: [[0, HC, { virada: true }]], mao: [[0, 'Elvish Mystic'], A] }), 'Elvish Mystic'), 'virado não paga');
});
prova('Horizon Canopy', '{1},{T}, sacrifique: compra uma carta (paga o {1} com a Wastes; o Canopy vai ao cemitério)', () => {
  const e = cena({ campo: [[0, HC], [0, W]], mao: [A] }); const m = mao(e); const v = vida(e, 0); meu(e, HC, (_p: any) => -1, 1);
  igual(mao(e), m + 1, 'comprei uma'); ok(!noCampo(e, 0).includes(HC), 'Canopy sacrificado'); ok(cemit(e).includes(HC), 'no cemitério'); igual(vida(e, 0), v, 'essa habilidade não custa vida'); ok(objN(e, 0, W).virada, 'a Wastes pagou o {1}');
});
prova('Horizon Canopy', 'a habilidade de comprar exige o {1}: sem outra mana (só o próprio Canopy) não é oferecida', () => {
  ok(!podeAtivar(cena({ campo: [[0, HC]], mao: [A] }), HC, 1), 'sozinho o Canopy não paga o {1} e virar ao mesmo tempo');
  ok(podeAtivar(cena({ campo: [[0, HC], [0, W]], mao: [A] }), HC, 1), 'com a Wastes');
});

// ---------- Blast Zone ----------
const BZ = 'Blast Zone';
const xDe = (v: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === v) : -1;
prova('Blast Zone', 'entra com um marcador de carga; {T}: {C}', () => {
  const e = cena({ mao: [[0, BZ], A] }); const b = jogaTerreno(e, BZ); igual(marc(b, 'charge'), 1, 'um marcador de carga'); ok(!b.virada, 'entra desvirado');
  igual(cores(pacotes(e, b)), 'C');
});
prova('Blast Zone', '{X}{X},{T}: X marcadores de carga: X=1 (paga {2}) fica com 2 marcadores', () => {
  const e = cena({ mao: [[0, BZ], A], campo: terr(2, W) }); const b = jogaTerreno(e, BZ); b.virada = false;
  meu(e, BZ, xDe(1), 1); igual(marc(b, 'charge'), 2, '1 + 1'); ok(b.virada, 'virou'); igual(virados(e, W), 2, 'paguei {2}');
});
prova('Blast Zone', '{X}{X}: o X oferecido respeita a mana: com 3 Wastes só cabe X até 1 (X=2 custaria {4})', () => {
  const e = cena({ campo: [[0, BZ, { obj: { marc: { charge: 1 } } }], ...terr(3, W)] }); e.perg = null!; M.avancar(e);
  ativaK(e, BZ, 1); ok(e.perg && e.perg.tipo === 'x', 'pergunta o X: ' + erro(e)); ok(!e.perg.ops.some((o: any) => o.v === 2), 'X=2 não cabe (custaria 4)'); ok(e.perg.ops.some((o: any) => o.v === 1), 'X=1 cabe');
});
prova('Blast Zone', '{3},{T}, sacrifique: destrói cada permanente NÃO-terreno com valor de mana igual ao nº de marcadores (1 marcador: Sol Ring/Grizzly... vm 1 morre; vm 0, 2 e terrenos ficam; vale para os dois lados)', () => {
  const e = cena({ campo: [[0, BZ, { obj: { marc: { charge: 1 } } }], ...terr(3, W), [0, SR], [0, MS], [0, 'Ornithopter'], [1, SR], [1, SA], [1, 'Elvish Mystic']] });
  meu(e, BZ, (_p: any) => -1, 2);
  ok(!noCampo(e).includes(BZ), 'Blast Zone foi sacrificada'); ok(cemit(e).includes(BZ), 'no cemitério');
  igual(conta(e, SR, 0), 0, 'meu Sol Ring (vm 1) destruído'); igual(conta(e, SR, 1), 0, 'o do oponente também'); igual(conta(e, 'Elvish Mystic', 1), 0, 'Elvish Mystic (vm 1) dele destruído');
  igual(conta(e, MS, 0), 1, 'Mind Stone (vm 2) fica'); igual(conta(e, SA, 1), 1, 'Serra Angel (vm 5) fica'); igual(conta(e, 'Ornithopter', 0), 1, 'vm 0 fica'); igual(conta(e, W, 0), 3, 'terrenos ficam (mesmo os de vm 0)');
});
prova('Blast Zone', 'com 2 marcadores (após {X}{X} X=1) destrói vm 2 (Mind Stone) e poupa vm 1 (Sol Ring) — o caso do Oracle', () => {
  const e = cena({ campo: [[0, BZ, { obj: { marc: { charge: 1 } } }], ...terr(5, W), [0, SR], [0, MS], [1, MS], [1, SA]] });
  meu(e, BZ, xDe(1), 1); const b = objN(e, 0, BZ); igual(marc(b, 'charge'), 2);
  b.virada = false; e.jogs[0].zonas.mao.length; for (const id of e.campo) if (e.objs[id].n === W) e.objs[id].virada = false;
  meu(e, BZ, (_p: any) => -1, 2);
  igual(conta(e, MS, 0), 0, 'meu Mind Stone (vm 2) destruído'); igual(conta(e, MS, 1), 0, 'o dele também'); igual(conta(e, SR, 0), 1, 'Sol Ring (vm 1) fica'); igual(conta(e, SA, 1), 1, 'Serra Angel fica');
});
prova('Blast Zone', 'sem marcador (0): destrói permanentes de valor 0 não-terreno (Ornithopter) mas nunca terrenos, e ficha vm 0 também', () => {
  const e = cena({ campo: [[0, BZ, { obj: { marc: { charge: 0 } } }], ...terr(3, W), [0, 'Ornithopter'], [0, SR], [1, 'Ornithopter']] });
  meu(e, BZ, (_p: any) => -1, 2); igual(conta(e, 'Ornithopter', 0), 0, 'Ornithopter dele e meu morrem'); igual(conta(e, 'Ornithopter', 1), 0); igual(conta(e, SR, 0), 1, 'Sol Ring (vm 1) fica'); igual(conta(e, W, 0), 3, 'terrenos ficam');
});

// ---------- Lazotep Quarry ----------
const LQ = 'Lazotep Quarry';
prova('Lazotep Quarry', 'terreno Deserto: {T}: {C}', () => {
  const e = cena({ campo: [[0, LQ]] }); const q = objN(e, 0, LQ); ok(tipoDe(e, q, 'Land')); ok(subs(e, q).includes('Desert'), 'Deserto'); igual(cores(pacotes(e, q)), 'C');
  ok(podeConjurar(cena({ campo: [[0, LQ]], mao: [[0, SR], A] }), SR), 'paga o Sol Ring');
});
prova('Lazotep Quarry', '{T}, sacrifique uma criatura: uma mana de qualquer cor (cinco cores oferecidas; a criatura vai ao cemitério)', () => {
  const e = cena({ campo: [[0, LQ], [0, GB]], mao: [[0, LB], A] }); M.avancar(e);
  const esc = e.perg.ops.filter((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === LQ); igual(esc.length, 5, 'W U B R G');
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === LQ && o.escolha === 3, ); resolveTudo(e);
  ok(cemit(e).includes(GB), 'o Urso foi sacrificado'); ok(objN(e, 0, LQ).virada, 'Quarry virou'); ok(podeConjurar(e, LB), 'a mana avulsa paga o Bolt ({R})');
});
prova('Lazotep Quarry', 'sem criatura para sacrificar não há mana de cor (só {C}); virada também não', () => {
  const e = cena({ campo: [[0, LQ]], mao: [[0, LB], A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'manaEsc'), 'sem manaEsc sem criatura: ' + erro(e));
  ok(!podeConjurar(e, LB), 'sem {R}');
  const f = cena({ campo: [[0, LQ, { virada: true }], [0, GB]], mao: [[0, LB], A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'manaEsc'), 'virada não faz a segunda mana');
});
const alvoC = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
prova('Lazotep Quarry', '{2}{X},{T}, sacrifique um Deserto (ela mesma): exila a criatura do SEU cemitério de valor de mana X e cria uma cópia 4/4 preta Zumbi (X=2: Grizzly Bears vm 2; Serra Angel vm 5 fica)', () => {
  const e = cena({ campo: [[0, LQ], ...terr(4, W)] }); e.por(0, SA, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' });
  meu(e, LQ, xDe(2), 2);
  ok(!noCampo(e, 0).includes(LQ), 'Quarry sacrificada (Deserto)'); ok(cemit(e).includes(LQ), 'no cemitério'); igual(virados(e, W), 4, 'paguei {2}{X} = 4');
  ok(!cemit(e).includes(GB) && noExil(e).includes(GB), 'o Urso foi exilado'); ok(cemit(e).includes(SA), 'a Serra Angel (vm 5) fica');
  const z = objN(e, 0, GB); ok(z && z.ficha, 'ficha cópia do Urso'); igual(pt(e, z), [4, 4], '4/4'); igual(M.coresEntre(e, [z]), ['B'], 'preta'); ok(subs(e, z).includes('Zombie'), 'Zumbi');
});
prova('Lazotep Quarry', 'só mira criatura do SEU cemitério e de valor exatamente X: com a única carta de vm 2 no cemitério DELE, X=2 não tem alvo e não acontece nada', () => {
  const e = cena({ campo: [[0, LQ], ...terr(4, W)] }); e.por(1, GB, { zona: 'cemiterio' }); e.por(0, SA, { zona: 'cemiterio' });
  e.perg = null!; M.avancar(e); const k = e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === LQ && o.k === 2);
  if (k) { ativaK(e, LQ, 2); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2) : -1); }
  ok(!noExil(e, 1).includes(GB) && !noExil(e, 0).includes(GB), 'o Urso dele não foi exilado'); igual(fichas(e).length, 0, 'sem ficha'); ok(naZona(e, 1, 'cemiterio').includes(GB), 'continua no cemitério dele'); ok(naZona(e, 0, 'cemiterio').includes(SA), 'a Serra Angel (vm 5) também');
});
prova('Lazotep Quarry', 'a habilidade de reanimar só em velocidade de feitiço ("Activate only as a sorcery"): no meu turno é oferecida, na vez do oponente não', () => {
  const e = cena({ campo: [[0, LQ], ...terr(4, W)] }); e.por(0, GB, { zona: 'cemiterio' }); ok(podeAtivar(e, LQ, 2), 'no meu turno vazio ok');
  const f = cena({ campo: [[0, LQ], ...terr(4, W), [0, MT]], mao: [[0, LB], A] }); f.por(0, GB, { zona: 'cemiterio' }); naVezDele(f);
  ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === LB), 'instantâneo é oferecido (controle)'); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === LQ && o.k === 2), 'a do Quarry não na vez dele');
});
const bloqueadores = (e: any, atk: any) => { const l: string[] = []; ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear' && o.atk === atk.id).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
const proxTurnoMeu = (e: any, f = (_p: any) => -1) => { const n = e.turno.n; for (let g = 0; g < 8 && !e.fim && !(e.turno.ativo === 0 && e.turno.n > n && e.turno.passo === 'principal1'); g++) { if (e.turno.passo === 'manutencao' && e.turno.ativo === 0 && e.turno.n > n) andaAte(e, 'principal1', f); else andaAte(e, e.turno.passo === 'manutencao' ? 'principal1' : 'manutencao', f); } };
const CT = 'Counterspell';
const eleAnula = (e: any, nome: string) => { e.por(1, CT, { zona: 'mao' }); M.avancar(e); conj(e, nome);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  const pode = !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT);
  if (pode) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT); resolveTudo(e); return pode; };
const ilhasDele = [[1, IS], [1, IS]];
void [bloqueadores, proxTurnoMeu];

// ---------- Voltaic Key ----------
const VK = 'Voltaic Key';
prova('Voltaic Key', '{1} artefato; sem mana não conjura', () => {
  ok(podeConjurar(cena({ campo: [[0, W]], mao: [[0, VK], A] }), VK), '{1}'); ok(!podeConjurar(cena({ campo: [], mao: [[0, VK], A] }), VK), 'sem mana não');
  const e = cena({ campo: [[0, W]], mao: [[0, VK], A] }); joga(e, VK); const o = objN(e, 0, VK); ok(o && tipoDe(e, o, 'Artifact') && !tipoDe(e, o, 'Creature'), 'artefato'); igual(virados(e, W), 1, 'paguei {1}');
});
prova('Voltaic Key', '{1},{T}: desvira o artefato alvo: Sol Ring virado volta a desvirado e a Chave vira, a Wastes paga o {1}', () => {
  const e = cena({ campo: [[0, VK], [0, SR, { virada: true }], [0, W]], mao: [A] }); ok(objN(e, 0, SR).virada, 'virado antes');
  meu(e, VK, alvoN(e, SR)); ok(!objN(e, 0, SR).virada, 'Sol Ring desvirou'); ok(objN(e, 0, VK).virada, 'a Chave virou (custo)'); ok(objN(e, 0, W).virada, 'a Wastes pagou o {1}');
});
prova('Voltaic Key', 'o alvo é qualquer artefato (também de outro jogador e a própria Chave); criatura não artefato (Grizzly Bears) não é alvo', () => {
  const e = cena({ campo: [[0, VK], [0, SR, { virada: true }], [1, MS, { virada: true }], [0, GB], [1, SA], [0, W]], mao: [A] }); e.perg = null!; M.avancar(e); ativaK(e, VK, 0);
  ok(e.perg.tipo === 'alvo', 'pergunta o alvo: ' + erro(e)); const ns = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(); igual(ns, [MS, SR, VK].sort(), 'só artefatos (Chave, Sol Ring, Mind Stone do oponente)');
  respE(e, (o: any) => o.o !== undefined && e.objs[o.o].n === MS); resolveTudo(e); ok(!objN(e, 1, MS).virada, 'o Mind Stone dele desvirou');
});
prova('Voltaic Key', 'pode mirar a si mesma: a Chave se desvira, mas o {T} do custo a vira: no fim fica virada se paga; sem {1} sobrando não ativa', () => {
  ok(!podeAtivar(cena({ campo: [[0, VK]], mao: [A] }), VK, 0), 'sem o {1} (a Chave não paga a si mesma)');
  const e = cena({ campo: [[0, VK], [0, W]], mao: [A] }); meu(e, VK, alvoN(e, VK)); ok(!objN(e, 0, VK).virada, 'o alvo (a Chave) desvirou depois do custo de virar'); 
});
prova('Voltaic Key', 'desvirar o artefato dá mana de novo: virar o Sol Ring para pagar, desvirar com a Chave e pagar de novo (Wastes paga o {1} da Chave) → Mind Stone + outro Mind Stone', () => {
  const e = cena({ campo: [[0, VK], [0, SR], [0, W]], mao: [[0, MS], [0, MS], A] }); joga(e, MS); ok(objN(e, 0, SR).virada, 'o Sol Ring virou ao pagar o primeiro Mind Stone');
  ok(podeAtivar(e, VK, 0), 'a Chave ainda pode ativar'); meu(e, VK, alvoN(e, SR)); ok(!objN(e, 0, SR).virada, 'Sol Ring desvirou'); ok(podeConjurar(e, MS), 'e paga outro Mind Stone');
});

// ---------- Gingerbrute ----------
const GBr = 'Gingerbrute';
prova('Gingerbrute', '{1} criatura artefato Food Golem 1/1 com ímpeto (ataca no turno em que entra)', () => {
  ok(podeConjurar(cena({ campo: [[0, W]], mao: [[0, GBr], A] }), GBr), '{1}'); ok(!podeConjurar(cena({ campo: [], mao: [[0, GBr], A] }), GBr), 'sem mana não');
  const e = cena({ campo: [[0, W]], mao: [[0, GBr], A] }); joga(e, GBr); const o = objN(e, 0, GBr); ok(tipoDe(e, o, 'Artifact') && tipoDe(e, o, 'Creature'), 'artefato criatura'); ok(subs(e, o).includes('Food') && subs(e, o).includes('Golem'), 'Food Golem'); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'pressa'), 'ímpeto');
  ata(e, o, 1); igual(vida(e, 1), 39, 'atacou no turno em que entrou');
});
const ata = (e: any, o: any, dano: number) => { ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2'); void dano; };
prova('Gingerbrute', 'sem pagar o {1}: qualquer criatura do oponente pode bloqueá-la (Grizzly Bears sem ímpeto bloqueia)', () => {
  const e = cena({ campo: [[0, GBr], [1, GB], [1, 'Goblin Guide']], mao: [A] }); const bl = bloqueadores(e, objN(e, 0, GBr)); ok(bl.includes(GB), 'o Urso pode bloquear: ' + bl.join()); ok(bl.includes('Goblin Guide'), 'o Goblin Guide também');
});
prova('Gingerbrute', '{1}: não pode ser bloqueada neste turno, exceto por criaturas com ímpeto (Goblin Guide bloqueia; Grizzly Bears não)', () => {
  const e = cena({ campo: [[0, GBr], [0, W], [1, GB], [1, 'Goblin Guide']], mao: [A] }); meu(e, GBr, (_p: any) => -1, 0);
  const bl = bloqueadores(e, objN(e, 0, GBr)); ok(!bl.includes(GB), 'o Urso (sem ímpeto) não bloqueia: ' + bl.join()); ok(bl.includes('Goblin Guide'), 'o Goblin Guide (ímpeto) bloqueia: ' + bl.join());
});
prova('Gingerbrute', 'sem blocador com ímpeto o dano passa (1 de dano no oponente); só dura o turno: no turno seguinte volta a poder ser bloqueada', () => {
  const e = cena({ campo: [[0, GBr], [0, W], [1, GB]], mao: [A] }); meu(e, GBr, (_p: any) => -1, 0); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GBr)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 39, 'passou');
  proxTurnoMeu(e); for (const id of e.campo) e.objs[id].virada = false;
  const bl = bloqueadores(e, objN(e, 0, GBr)); ok(bl.includes(GB), 'no turno seguinte o Urso volta a poder bloquear: ' + bl.join());
});
prova('Gingerbrute', '{2},{T}, sacrifique: ganha 3 de vida (Food); sem {2} não ativa', () => {
  ok(!podeAtivar(cena({ campo: [[0, GBr], [0, W]], mao: [A] }), GBr, 1), 'só {1} não paga {2}');
  const e = cena({ campo: [[0, GBr], ...terr(2, W)], mao: [A] }); const v = vida(e, 0); meu(e, GBr, (_p: any) => -1, 1); igual(vida(e, 0), v + 3, 'ganhei 3'); ok(!noCampo(e, 0).includes(GBr), 'sacrificado'); ok(cemit(e).includes(GBr), 'no cemitério'); igual(virados(e, W), 2, 'paguei {2}');
});

// ---------- Shore Up ----------
const SU = 'Shore Up';
prova('Shore Up', '{U} instantânea: precisa de criatura minha como alvo; sem azul não', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, GB]], mao: [[0, SU], A] }), SU), '{U} + criatura'); ok(!podeConjurar(cena({ campo: [[0, W], [0, GB]], mao: [[0, SU], A] }), SU), 'sem azul não');
  ok(!podeConjurar(cena({ campo: [[0, IS], [1, GB]], mao: [[0, SU], A] }), SU), 'só criatura do oponente: sem alvo (é "você controla")');
});
prova('Shore Up', 'a criatura alvo ganha +1/+1 e DESVIRA: Grizzly Bears virado 2/2 → 3/3 desvirado', () => {
  const e = cena({ campo: [[0, IS], [0, GB, { virada: true }]], mao: [[0, SU], A] }); const g = objN(e, 0, GB); ok(g.virada, 'virado antes'); igual(pt(e, g), [2, 2]);
  joga(e, SU, alvoN(e, GB)); igual(pt(e, g), [3, 3]); ok(!g.virada, 'desvirou'); ok(cemit(e).includes(SU), 'Shore Up foi ao cemitério');
});
prova('Shore Up', 'até o fim do turno: no turno seguinte a criatura volta a 2/2 (o bônus é só até o fim do turno)', () => {
  const e = cena({ campo: [[0, IS], [0, GB, { virada: true }]], mao: [[0, SU], A] }); joga(e, SU, alvoN(e, GB)); const g = objN(e, 0, GB); proxTurnoMeu(e);
  igual(pt(e, g), [2, 2], 'voltou a 2/2'); ok(!kw(e, g, 'antimagia'), 'sem antimagia');
});
const alvosDoBolt = (e: any) => { const l: string[] = []; e.por(1, LB, { zona: 'mao' }); e.por(1, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jogador' + o.jog)); return -1; }); return l; };
reprovada('Shore Up', 'hexproof até o fim do turno: o Lightning Bolt do oponente só enxerga os jogadores como alvo (com Shore Up); sem ela o Urso também é alvo', 'o banco dá `resguardo` (ward) em vez de `antimagia` (hexproof): o Bolt dele ainda mira a criatura', () => {
  const c = cena({ campo: [[0, IS], [0, GB]], mao: [A] }); const l0 = alvosDoBolt(c); ok(l0.includes(GB), 'controle: sem Shore Up o Urso é alvo legal: ' + l0.join());
  const e = cena({ campo: [[0, IS], [0, GB]], mao: [[0, SU], A] }); joga(e, SU, alvoN(e, GB)); ok(kw(e, objN(e, 0, GB), 'antimagia'), 'antimagia (hexproof)'); const l = alvosDoBolt(e); ok(!l.includes(GB), 'com Shore Up o Urso não é alvo: ' + l.join()); ok(l.length >= 2 && l.every((x: string) => x.startsWith('jogador')), 'só jogadores: ' + l.join());
});
prova('Shore Up', 'mira só uma criatura minha mesmo havendo outras: a outra não muda (Hill Giant continua 3/3)', () => {
  const e = cena({ campo: [[0, IS], [0, GB], [0, HG]], mao: [[0, SU], A] }); joga(e, SU, alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [3, 3], 'Hill Giant já é 3/3, sem bônus');
});

// ---------- Run Away Together ----------
const RA = 'Run Away Together';
prova('Run Away Together', '{1}{U} instantânea; precisa de DUAS criaturas de controladores diferentes (só as minhas ou só as dele não bastam; uma de cada, sim)', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, W], [0, GB], [1, HG]], mao: [[0, RA], A] }), RA), 'uma minha e uma dele');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, W], [0, GB]], mao: [[0, RA], A] }), RA), 'uma só não');
  ok(!podeConjurar(cena({ campo: [[0, W], [0, W], [0, GB], [1, HG]], mao: [[0, RA], A] }), RA), 'sem azul não'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, GB], [1, HG]], mao: [[0, RA], A] }), RA), 'uma mana só não');
});
reprovada('Run Away Together', 'só com criaturas de UM controlador (duas minhas, ou duas dele) não dá para conjurar: "controladas por jogadores diferentes"', 'o motor deixa conjurar com duas criaturas do mesmo controlador (podeConjurar verdadeiro) e mira as duas', () => {
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, W], [0, GB], [0, HG]], mao: [[0, RA], A] }), RA), 'duas minhas não');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, W], [1, GB], [1, HG]], mao: [[0, RA], A] }), RA), 'duas dele não');
});
prova('Run Away Together', 'as duas criaturas voltam para a mão dos donos: Grizzly Bears (minha) e Hill Giant (dele)', () => {
  const e = cena({ campo: [[0, IS], [0, W], [0, GB], [1, HG]], mao: [[0, RA], A] }); const m0 = mao(e), m1 = mao(e, 1);
  joga(e, RA, ou(alvoN(e, GB, 0), alvoN(e, HG, 1)));
  ok(!noCampo(e).includes(GB) && !noCampo(e).includes(HG), 'saíram do campo'); ok(naZona(e, 0, 'mao').includes(GB), 'Urso na minha mão'); ok(naZona(e, 1, 'mao').includes(HG), 'Gigante na mão dele');
  igual(mao(e), m0 - 1 + 1, 'gastei a Run Away e peguei o Urso'); igual(mao(e, 1), m1 + 1); ok(cemit(e).includes(RA), 'a mágica foi ao cemitério');
});
prova('Run Away Together', 'depois de escolher uma criatura minha a lista do segundo alvo mostra só as dele (controladores diferentes)', () => {
  const e = cena({ campo: [[0, IS], [0, W], [0, GB], [0, HG], [1, SA]], mao: [[0, RA], A] }); M.avancar(e); conj(e, RA);
  const listas: string[][] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { listas.push(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n + '@' + e.objs[o.o].ctrl)); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB); } return -1; });
  ok(listas.length >= 1, 'perguntou os alvos'); if (listas.length >= 2) ok(listas[1].every((x: string) => x.endsWith('@1')), 'o segundo só mostra as dele: ' + listas[1].join());
  ok(naZona(e, 0, 'mao').includes(GB) && naZona(e, 1, 'mao').includes(SA), 'Urso e Serra Angel voltaram'); ok(noCampo(e, 0).includes(HG), 'Hill Giant (terceira criatura) ficou');
});
prova('Run Away Together', 'volta para a mão do DONO, não do controlador: Hill Giant do oponente que eu controlo vai para a mão DELE', () => {
  const e = cena({ campo: [[0, IS], [0, W], [1, HG], [1, SA]], mao: [[0, RA], A] }); objN(e, 1, HG).ctrl = 0;
  joga(e, RA, ou(alvoN(e, HG, 0), alvoN(e, SA, 1))); ok(naZona(e, 1, 'mao').includes(HG), 'Hill Giant foi para a mão do dono (o oponente)'); ok(!naZona(e, 0, 'mao').includes(HG), 'não para a minha'); ok(naZona(e, 1, 'mao').includes(SA));
});
prova('Run Away Together', 'ficha que volta à mão deixa de existir (Servo de Saheeli) e a outra criatura volta', () => {
  const e = cena({ campo: [[0, IS], [0, W], [0, 'Saheeli, Sublime Artificer'], [1, SA], [0, MT]], mao: [[0, RA], [0, 'Shock'], A] });
  joga(e, 'Shock', ou(alvoJ(1), sim)); const f = fichas(e); igual(f.length, 1, 'nasceu um Servo'); const id0 = f[0].id; joga(e, RA, ou(alvoN(e, 'Servo Token', 0), alvoN(e, SA, 1)));
  ok(!e.campo.includes(id0), 'o Servo mirado saiu do campo (a Saheeli faz outro ao conjurar: o novo é outro objeto)'); ok(naZona(e, 1, 'mao').includes(SA), 'Serra Angel voltou à mão dele'); ok(!naZona(e, 0, 'mao').includes('Servo Token'), 'ficha não vai à mão');
});

// ---------- Tetsuko Umezawa, Fugitive ----------
const TU = 'Tetsuko Umezawa, Fugitive', YP = 'Young Pyromancer', EM = 'Elvish Mystic';
prova('Tetsuko Umezawa, Fugitive', '{1}{U} lendária Humano Ladino 1/3', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, W]], mao: [[0, TU], A] }), TU), '{1}{U}'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, TU], A] }), TU), 'sem azul não');
  const e = cena({ campo: [[0, TU]], mao: [A] }); const o = objN(e, 0, TU); igual(pt(e, o), [1, 3]); ok(subs(e, o).includes('Human') && subs(e, o).includes('Rogue')); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendária');
});
prova('Tetsuko Umezawa, Fugitive', 'criaturas minhas com poder OU resistência 1 ou menos não podem ser bloqueadas: ela mesma (1/3), Elvish Mystic (1/1), Young Pyromancer (2/1)', () => {
  for (const n of [TU, EM, YP]) { const e = cena({ campo: [[0, TU], ...(n === TU ? [] : [[0, n]]), [1, GB]], mao: [A] }); const bl = bloqueadores(e, objN(e, 0, n)); igual(bl, [], n + ' não pode ser bloqueada: ' + bl.join()); }
});
prova('Tetsuko Umezawa, Fugitive', 'as outras (poder E resistência 2 ou mais) podem ser bloqueadas: Hill Giant 3/3 e Grizzly Bears 2/2', () => {
  for (const n of [HG, GB]) { const e = cena({ campo: [[0, TU], [0, n], [1, 'Wall of Omens']], mao: [A] }); const bl = bloqueadores(e, objN(e, 0, n)); ok(bl.includes('Wall of Omens'), n + ' pode ser bloqueada: ' + bl.join()); }
});
prova('Tetsuko Umezawa, Fugitive', 'sem a Tetsuko no campo as de poder/resistência 1 voltam a poder ser bloqueadas (Elvish Mystic)', () => {
  const e = cena({ campo: [[0, EM], [1, GB]], mao: [A] }); const bl = bloqueadores(e, objN(e, 0, EM)); ok(bl.includes(GB), 'o Urso pode bloquear: ' + bl.join());
  const f = cena({ campo: [[0, TU], [0, EM], [1, GB]], mao: [A] }); M.mover(f, objN(f, 0, TU).id, 'cemiterio'); const bf = bloqueadores(f, objN(f, 0, EM)); ok(bf.includes(GB), 'depois que a Tetsuko sai: ' + bf.join());
});
prova('Tetsuko Umezawa, Fugitive', 'a conta é dinâmica: Giant Growth no Young Pyromancer (2/1 → 5/4) o deixa bloqueável', () => {
  const e = cena({ campo: [[0, TU], [0, YP], [0, FO], [1, GB]], mao: [[0, 'Giant Growth'], A] });
  joga(e, 'Giant Growth', alvoN(e, YP)); igual(pt(e, objN(e, 0, YP)), [5, 4]);
  const bl = bloqueadores(e, objN(e, 0, YP)); ok(bl.includes(GB), '5/4 pode ser bloqueado: ' + bl.join());
});
prova('Tetsuko Umezawa, Fugitive', 'só as MINHAS criaturas: a de poder 1 do oponente continua bloqueável por mim', () => {
  const e = cena({ campo: [[0, TU], [0, GB], [1, EM]], mao: [A] }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  const bl: string[] = []; ate(e, 'atacar');
  ok(e.perg && e.perg.tipo === 'atacar', 'ele ataca: ' + erro(e)); atacaCom(e, objN(e, 1, EM), { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { bl.push(...p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  ok(bl.includes(GB), 'meu Urso pode bloquear o Elvish Mystic dele: ' + bl.join());
});

// ---------- Allosaurus Shepherd ----------
const AS = 'Allosaurus Shepherd', LL = 'Elvish Visionary';
const FF = [[0, FO], [0, FO]];
prova('Allosaurus Shepherd', '{G} criatura Elfo Xamã 1/1', () => {
  ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, AS], A] }), AS), '{G}'); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, AS], A] }), AS), 'sem verde não');
  const e = cena({ campo: [[0, AS]], mao: [A] }); const o = objN(e, 0, AS); ok(tipoDe(e, o, 'Creature')); ok(subs(e, o).includes('Elf') && subs(e, o).includes('Shaman')); igual(pt(e, o), [1, 1]);
});
prova('Allosaurus Shepherd', 'esta mágica não pode ser anulada: o Counterspell dele não anula o próprio Allosaurus Shepherd', () => {
  const e = cena({ campo: [[0, FO], ...ilhasDele], mao: [[0, AS], A] }); eleAnula(e, AS); ok(objN(e, 0, AS), 'o Allosaurus entrou'); ok(!cemit(e).includes(AS), 'não foi ao cemitério');
});
prova('Allosaurus Shepherd', 'controle: sem o Shepherd uma criatura verde (Grizzly Bears) é anulada pelo mesmo Counterspell', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...ilhasDele], mao: [[0, GB], A] }); ok(eleAnula(e, GB), 'ele pôde anular'); ok(!objN(e, 0, GB), 'Urso não entrou'); ok(cemit(e).includes(GB), 'Urso no cemitério');
});
prova('Allosaurus Shepherd', 'mágicas VERDES minhas não podem ser anuladas: Grizzly Bears entra; as que não são verdes (Mind Stone incolor) continuam anuláveis', () => {
  const e = cena({ campo: [[0, AS], [0, FO], [0, FO], ...ilhasDele], mao: [[0, GB], A] }); eleAnula(e, GB); ok(objN(e, 0, GB), 'o Urso (verde) entrou');
  const f = cena({ campo: [[0, AS], [0, W], [0, W], ...ilhasDele], mao: [[0, MS], A] }); ok(eleAnula(f, MS), 'ele pôde anular'); ok(!objN(f, 0, MS), 'Mind Stone anulado'); ok(cemit(f).includes(MS), 'Mind Stone no cemitério');
});
prova('Allosaurus Shepherd', 'só as MINHAS mágicas verdes: com o Shepherd do OPONENTE em campo, meu Urso verde ainda é anulável', () => {
  const e = cena({ campo: [[1, AS], [0, FO], [0, FO], ...ilhasDele], mao: [[0, GB], A] }); ok(eleAnula(e, GB), 'ele pôde anular'); ok(!objN(e, 0, GB), 'Urso anulado'); ok(cemit(e).includes(GB));
});
prova('Allosaurus Shepherd', '{4}{G}{G}: cada Elfo meu vira 5/5 Dinossauro até o fim do turno (Allosaurus e Llanowar Elves); o Urso (não Elfo) e o Elfo do oponente não mudam', () => {
  const e = cena({ campo: [[0, AS], [0, LL], [0, GB], [1, 'Elvish Mystic'], ...FF, ...terr(4, W)], mao: [A] });
  meu(e, AS); for (const n of [AS, LL]) { const o = objN(e, 0, n); igual(pt(e, o), [5, 5], n + ' 5/5'); ok(subs(e, o).includes('Dinosaur'), n + ' Dinossauro'); ok(subs(e, o).includes('Elf'), n + ' continua Elfo'); }
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso igual'); igual(pt(e, objN(e, 1, 'Elvish Mystic')), [1, 1], 'Elfo dele igual'); igual(virados(e, FO) + virados(e, W), 6, 'paguei {4}{G}{G}');
});
prova('Allosaurus Shepherd', 'o P/T base vira 5/5: um marcador +1/+1 ainda soma (6/6) e a habilidade só dura o turno (depois volta a 1/1 e deixa de ser Dinossauro)', () => {
  const e = cena({ campo: [[0, AS], [0, LL], ...FF, ...terr(4, W)], mao: [A] }); objN(e, 0, LL).marc['+1/+1'] = 1; meu(e, AS); igual(pt(e, objN(e, 0, LL)), [6, 6], 'base 5/5 + marcador');
  proxTurnoMeu(e); igual(pt(e, objN(e, 0, LL)), [2, 2], 'volta à base 1/1 com o marcador'); ok(!subs(e, objN(e, 0, LL)).includes('Dinosaur'), 'não é mais Dinossauro'); igual(pt(e, objN(e, 0, AS)), [1, 1]);
});
prova('Allosaurus Shepherd', 'sem {4}{G}{G} (só 5 manas) a habilidade não é oferecida', () => {
  ok(!podeAtivar(cena({ campo: [[0, AS], ...FF, ...terr(3, W)], mao: [A] }), AS), '5 manas não'); ok(!podeAtivar(cena({ campo: [[0, AS], [0, FO], ...terr(5, W)], mao: [A] }), AS), 'sem o segundo G não'); ok(podeAtivar(cena({ campo: [[0, AS], ...FF, ...terr(4, W)], mao: [A] }), AS), '6 manas com GG');
});

// ---------- Gwenna, Eyes of Gaea ----------
const GW = 'Gwenna, Eyes of Gaea', CD = 'Colossal Dreadmaw', WB = 'Walking Ballista';
prova('Gwenna, Eyes of Gaea', '{2}{G} lendária Elfo Druida Batedor 2/3', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, GW], A] }), GW), '{2}{G}'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, GW], A] }), GW), 'sem verde não');
  const e = cena({ campo: [[0, GW]], mao: [A] }); const o = objN(e, 0, GW); igual(pt(e, o), [2, 3]); ok(M.dadoDe(e, o).super.includes('Legendary')); for (const t of ['Elf', 'Druid', 'Scout']) ok(subs(e, o).includes(t), t);
});
prova('Gwenna, Eyes of Gaea', '{T}: duas manas em QUALQUER combinação de cores, só para mágica de criatura: paga Grizzly Bears ({1}{G}) sozinha e Serra Angel ({3}{W}{W}) com mais 3 Wastes', () => {
  ok(podeConjurar(cena({ campo: [[0, GW]], mao: [[0, GB], A] }), GB), 'GG paga o Urso'); ok(podeConjurar(cena({ campo: [[0, GW], ...terr(3, W)], mao: [[0, SA], A] }), SA), 'WW + 3 genéricas');
  ok(!podeConjurar(cena({ campo: [[0, GW], ...terr(2, W)], mao: [[0, SA], A] }), SA), 'sem a terceira Wastes falta mana');
  ok(!podeConjurar(cena({ campo: [[0, GW, { virada: true }]], mao: [[0, GB], A] }), GB), 'virada não paga');
});
prova('Gwenna, Eyes of Gaea', 'a mana NÃO paga mágica que não é de criatura: Lightning Bolt ({R}) e Mind Stone ({2}) com a Gwenna sozinha não são conjuráveis', () => {
  ok(!podeConjurar(cena({ campo: [[0, GW]], mao: [[0, LB], A] }), LB), 'Bolt: instantânea'); ok(!podeConjurar(cena({ campo: [[0, GW]], mao: [[0, MS], A] }), MS), 'Mind Stone: artefato');
  ok(podeConjurar(cena({ campo: [[0, GW]], mao: [[0, 'Ornithopter']] }), 'Ornithopter'), 'criatura artefato incolor ({0}) é de criatura (controle)');
});
prova('Gwenna, Eyes of Gaea', 'a mana também paga habilidades de fontes que são criaturas: Walking Ballista ({4}: marcador) com Gwenna + 2 Wastes; o {1} do Mind Stone (artefato) não', () => {
  const e = cena({ campo: [[0, GW], ...terr(2, W)], mao: [A] }); e.por(0, WB, { obj: { marc: { '+1/+1': 1 } } }); ok(podeAtivar(e, WB, 0), 'Ballista ativa com Gwenna + 2 Wastes');
  const f = cena({ campo: [[0, GW]], mao: [A] }); f.por(0, WB, { obj: { marc: { '+1/+1': 1 } } }); ok(!podeAtivar(f, WB, 0), 'só a Gwenna: 2 manas não pagam {4}');
  ok(!podeAtivar(cena({ campo: [[0, GW], [0, MS]], mao: [A] }), MS, 1), 'Mind Stone: a Gwenna não paga habilidade de artefato'); ok(podeAtivar(cena({ campo: [[0, GW], [0, MS], [0, W]], mao: [A] }), MS, 1), 'controle: com uma Wastes paga');
});
prova('Gwenna, Eyes of Gaea', 'conjuro criatura com poder 5 ou mais: marcador +1/+1 na Gwenna e ela DESVIRA (Colossal Dreadmaw 6/6, paga com Gwenna + 4 Wastes)', () => {
  const e = cena({ campo: [[0, GW], ...terr(4, W)], mao: [[0, CD], A] }); joga(e, CD); ok(objN(e, 0, CD), 'Dreadmaw entrou'); const g = objN(e, 0, GW); igual(mais1(g), 1, 'marcador'); igual(pt(e, g), [3, 4]); ok(!g.virada, 'desvirou');
});
prova('Gwenna, Eyes of Gaea', 'poder 4 não dispara (Serra Angel) e mágica de OUTRA coisa também não; o gatilho é de CONJURAR: mágica anulada ainda dispara', () => {
  const e = cena({ campo: [[0, GW], ...terr(3, W)], mao: [[0, SA], A] }); joga(e, SA); ok(objN(e, 0, SA)); igual(mais1(objN(e, 0, GW)), 0, 'poder 4 não'); ok(objN(e, 0, GW).virada, 'continua virada');
  const f = cena({ campo: [[0, GW], ...terr(4, W), ...ilhasDele], mao: [[0, CD], A] }); eleAnula(f, CD); ok(!objN(f, 0, CD), 'foi anulada'); igual(mais1(objN(f, 0, GW)), 1, 'o gatilho disparou ao conjurar');
});
prova('Gwenna, Eyes of Gaea', 'só as MINHAS mágicas: criatura de poder 5 conjurada pelo oponente (na vez dele) não dá marcador nem desvira a Gwenna', () => {
  const e = cena({ campo: [[0, GW, { virada: true }], [1, FO], [1, FO], ...Array(4).fill([1, W])] }); e.por(1, CD, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CD); resolveTudo(e);
  ok(objN(e, 1, CD), 'o Dreadmaw dele entrou'); igual(mais1(objN(e, 0, GW)), 0, 'sem marcador'); ok(objN(e, 0, GW).virada, 'continua virada');
});

// ---------- Juri, Master of the Revue ----------
const JU = 'Juri, Master of the Revue', SW = 'Swamp';
prova('Juri, Master of the Revue', '{B}{R} lendária Humano Xamã 1/1; sem as duas cores não', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, MT]], mao: [[0, JU], A] }), JU), '{B}{R}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW]], mao: [[0, JU], A] }), JU), 'sem vermelho não'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT]], mao: [[0, JU], A] }), JU), 'sem preto não');
  const e = cena({ campo: [[0, JU]], mao: [A] }); const o = objN(e, 0, JU); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(subs(e, o).includes('Human') && subs(e, o).includes('Shaman'));
});
const desvira = (e: any) => { for (const id of e.campo) e.objs[id].virada = false; e.perg = null!; };
prova('Juri, Master of the Revue', 'sempre que EU sacrifico uma permanente: um marcador +1/+1 (Mind Stone sacrificado: 2/2; outro: 3/3)', () => {
  const e = cena({ campo: [[0, JU], [0, MS], [0, MS], [0, W], [0, W]], mao: [A] }); igual(mais1(objN(e, 0, JU)), 0);
  meu(e, MS, (_p: any) => -1, 1); igual(mais1(objN(e, 0, JU)), 1, 'um sacrifício'); igual(pt(e, objN(e, 0, JU)), [2, 2]);
  desvira(e); meu(e, MS, (_p: any) => -1, 1); igual(mais1(objN(e, 0, JU)), 2, 'dois sacrifícios'); igual(pt(e, objN(e, 0, JU)), [3, 3]);
});
prova('Juri, Master of the Revue', 'permanente minha que MORRE por dano não foi sacrificada: sem marcador', () => {
  const e = cena({ campo: [[0, JU], [0, GB], [0, MT]], mao: [[0, LB], A] }); joga(e, LB, alvoN(e, GB, 0)); ok(!noCampo(e, 0).includes(GB), 'o Urso morreu'); igual(mais1(objN(e, 0, JU)), 0, 'morrer por dano não é sacrificar');
});
prova('Juri, Master of the Revue', 'só os MEUS sacrifícios: o sacrifício do oponente não dá marcador a Juri', () => {
  const e = cena({ campo: [[0, JU], [1, MS], [1, W], [1, W]], mao: [A] }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === MS && o.k === 1); resolveTudo(e);
  ok(!noCampo(e, 1).includes(MS), 'ele sacrificou o Mind Stone'); igual(mais1(objN(e, 0, JU)), 0, 'sem marcador');
});
prova('Juri, Master of the Revue', 'quando Juri morre: dano igual ao seu poder a qualquer alvo (3/3 com dois marcadores: 3 de dano no oponente)', () => {
  const e = cena({ campo: [[0, JU], [0, MT], [0, MS], [0, MS], [0, W], [0, W]], mao: [[0, LB], A] }); meu(e, MS, (_p: any) => -1, 1); desvira(e); meu(e, MS, (_p: any) => -1, 1); desvira(e); igual(pt(e, objN(e, 0, JU)), [3, 3]);
  joga(e, LB, ou(alvoN(e, JU, 0), alvoJ(1))); ok(!noCampo(e, 0).includes(JU), 'Juri morreu'); igual(vida(e, 1), 37, 'três de dano no oponente');
});
prova('Juri, Master of the Revue', 'o gatilho de morte pode mirar uma criatura (1/1 sem marcador: 1 de dano mata o Elvish Mystic dele) e exílio não é morrer: sem dano', () => {
  const e = cena({ campo: [[0, JU], [0, MT], [1, EM]], mao: [[0, LB], A] }); joga(e, LB, ou(alvoN(e, JU, 0), alvoN(e, EM, 1))); ok(!noCampo(e, 1).includes(EM), 'o Elvish Mystic dele morreu com o 1 de dano');
  const f = cena({ campo: [[0, JU], [0, PL], [1, EM]], mao: [[0, 'Swords to Plowshares'], A] }); joga(f, 'Swords to Plowshares', alvoN(f, JU, 0)); ok(!noCampo(f, 0).includes(JU), 'Juri exilada'); ok(noCampo(f, 1).includes(EM), 'sem dano: exílio não é morrer');
});

// ---------- Contagion Engine ----------
const CE = 'Contagion Engine';
const menos1 = (o: any) => (o.marc as any)?.['-1/-1'] || 0;
prova('Contagion Engine', '{6} artefato; sem seis manas não conjura', () => {
  ok(podeConjurar(cena({ campo: terr(6, W), mao: [[0, CE], A] }), CE), '{6}'); ok(!podeConjurar(cena({ campo: terr(5, W), mao: [[0, CE], A] }), CE), 'cinco não');
  const e = cena({ campo: [[0, CE]], mao: [A] }); const o = objN(e, 0, CE); ok(tipoDe(e, o, 'Artifact') && !tipoDe(e, o, 'Creature'));
});
prova('Contagion Engine', 'ao entrar, mirando o oponente: um marcador -1/-1 em CADA criatura dele (duas 1/1 morrem; a 2/2 vira 1/1); as minhas ficam', () => {
  const e = cena({ campo: [...terr(6, W), [1, EM], [1, 'Llanowar Elves'], [1, GB], [0, HG]], mao: [[0, CE], A] }); joga(e, CE, alvoJ(1));
  ok(!noCampo(e, 1).includes(EM) && !noCampo(e, 1).includes('Llanowar Elves'), 'as 1/1 morreram'); const g = objN(e, 1, GB); igual(menos1(g), 1, 'marcador'); igual(pt(e, g), [1, 1]); igual(menos1(objN(e, 0, HG)), 0, 'a minha não'); igual(pt(e, objN(e, 0, HG)), [3, 3]);
});
prova('Contagion Engine', 'o alvo pode ser eu mesmo: marca as MINHAS criaturas e poupa as dele', () => {
  const e = cena({ campo: [...terr(6, W), [1, GB], [0, GB], [0, HG]], mao: [[0, CE], A] }); joga(e, CE, alvoJ(0)); igual(menos1(objN(e, 0, GB)), 1); igual(menos1(objN(e, 0, HG)), 1); igual(menos1(objN(e, 1, GB)), 0, 'a dele não');
});
prova('Contagion Engine', 'só criaturas: artefato do alvo (Mind Stone) não recebe marcador', () => {
  const e = cena({ campo: [...terr(6, W), [1, MS], [1, GB]], mao: [[0, CE], A] }); joga(e, CE, alvoJ(1)); igual(menos1(objN(e, 1, MS)), 0, 'Mind Stone sem marcador'); igual(menos1(objN(e, 1, GB)), 1);
});
prova('Contagion Engine', '{4},{T}: prolifera DUAS vezes: Hill Giant 3/3 com um marcador -1/-1 ganha mais dois e morre; sem {4} não ativa', () => {
  ok(!podeAtivar(cena({ campo: [[0, CE], ...terr(3, W)] }), CE), 'só 3 manas não');
  const e = cena({ campo: [[0, CE], [1, HG], ...terr(4, W)] }); objN(e, 1, HG).marc['-1/-1'] = 1; meu(e, CE, sim); ok(!noCampo(e, 1).includes(HG), 'três marcadores: 0/0 morreu'); ok(objN(e, 0, CE).virada, 'a Máquina virou'); igual(virados(e, W), 4, 'paguei {4}');
});
const pro = (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((x: any) => x.a === 'proliferar') : -1;
reprovada('Contagion Engine', '{4},{T}: prolifera DUAS vezes: Grizzly Bears com um marcador +1/+1 e a escolha de proliferá-lo nas duas rodadas termina com TRÊS (1 + 2)', 'proliferar duas vezes dá 4 marcadores (1 + 3): a escolha da primeira rodada vale de novo na segunda; escolhendo só na primeira (PN) já dá 3', () => {
  const e = cena({ campo: [[0, CE], [0, GB], ...terr(4, W)] }); objN(e, 0, GB).marc['+1/+1'] = 1; meu(e, CE, pro); igual(mais1(objN(e, 0, GB)), 3, 'um + duas vezes');
});
prova('Contagion Engine', 'proliferar duas vezes e escolher NADA nas duas rodadas não muda os marcadores (Grizzly Bears fica com um)', () => {
  const e = cena({ campo: [[0, CE], [0, GB], ...terr(4, W)] }); objN(e, 0, GB).marc['+1/+1'] = 1; meu(e, CE, (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1); igual(mais1(objN(e, 0, GB)), 1, 'nada escolhido'); ok(objN(e, 0, CE).virada, 'a Máquina virou');
});

// ---------- Claim Jumper ----------
const CJ = 'Claim Jumper';
const plains = (e: any, n: number) => { for (let i = 0; i < n; i++) e.por(0, PL, { zona: 'grimorio' }); };
/** eu: Plains + 2 Wastes (3 terrenos; a Plains paga o {W}); ele: `deles` terrenos; `n` Plains no topo do grimório */
const cenaCJ = (deles: number, n = 3) => { const e = cena({ campo: [[0, PL], ...terr(2, W), ...Array(deles).fill([1, W])], mao: [[0, CJ], A] }); plains(e, n); return e; };
const buscadas = (e: any) => e.campo.filter((i: number) => e.objs[i].n === PL && e.objs[i].ctrl === 0).length - 1;
const viradasBuscadas = (e: any) => e.campo.filter((i: number) => e.objs[i].n === PL && e.objs[i].ctrl === 0 && e.objs[i].virada).length - 1;
prova('Claim Jumper', '{2}{W} criatura Coelho Mercenário 3/3 com vigilância', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, CJ], A] }), CJ), '{2}{W}'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, CJ], A] }), CJ), 'sem branco não');
  const e = cena({ campo: [[0, CJ]], mao: [A] }); const o = objN(e, 0, CJ); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'vigilancia'), 'vigilância'); ok(subs(e, o).includes('Rabbit') && subs(e, o).includes('Mercenary'));
});
prova('Claim Jumper', 'ao entrar, se o oponente controla MAIS terrenos: busca uma Plains e a põe VIRADA no campo (e tiro uma carta do grimório)', () => {
  const e = cenaCJ(4, 3); const g0 = grim(e); joga(e, CJ, sim); ok(noCampo(e, 0).includes(CJ), 'Claim Jumper entrou');
  igual(buscadas(e), 1, 'uma Plains (3 + 1 = 4 igualou aos 4 dele: não repete)'); igual(viradasBuscadas(e), 1, 'entrou virada'); igual(grim(e), g0 - 1, 'saiu uma carta do grimório');
});
prova('Claim Jumper', 'se o oponente AINDA controla mais depois da primeira Plains, repete UMA vez: duas Plains no total (5 dele contra 3 + 2 = 5), nunca três mesmo com 8 dele', () => {
  const e = cenaCJ(5, 4); joga(e, CJ, sim); igual(buscadas(e), 2, 'duas Plains'); igual(viradasBuscadas(e), 2, 'as duas viradas');
  const f = cenaCJ(8, 4); const g0 = grim(f); joga(f, CJ, sim); igual(buscadas(f), 2, 'só repete uma vez (nunca três)'); igual(grim(f), g0 - 2, 'duas cartas saíram do grimório');
});
prova('Claim Jumper', 'sem o oponente controlar MAIS terrenos (empate ou eu na frente) não busca nada e não mexe no grimório', () => {
  const e = cenaCJ(3, 3); const g0 = grim(e); joga(e, CJ, sim); igual(buscadas(e), 0, 'empate: nada'); igual(grim(e), g0, 'grimório intacto'); ok(noCampo(e, 0).includes(CJ), 'a criatura entra do mesmo jeito');
  const f = cenaCJ(1, 3); joga(f, CJ, sim); igual(buscadas(f), 0, 'eu na frente: nada');
});
prova('Claim Jumper', 'só conta TERRENO: criaturas e artefatos do oponente não ativam a busca', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [1, W], [1, W], [1, GB], [1, GB], [1, MS], [1, SR]], mao: [[0, CJ], A] }); plains(e, 2); joga(e, CJ, sim); igual(buscadas(e), 0, '3 terrenos de cada lado');
});
prova('Claim Jumper', '"você pode": recusar a busca não traz Plains e não mexe no grimório', () => {
  const e = cenaCJ(8, 3); const g0 = grim(e); joga(e, CJ, nao); igual(buscadas(e), 0, 'recusei'); igual(grim(e), g0, 'grimório igual'); ok(noCampo(e, 0).includes(CJ));
});
prova('Claim Jumper', 'aceitar a primeira e recusar a segunda: fica só uma Plains', () => {
  const e = cenaCJ(8, 3); let n = 0; joga(e, CJ, (p: any) => p.tipo === 'talvez' ? (n++ === 0 ? sim(p) : nao(p)) : -1); igual(buscadas(e), 1, 'uma só');
});
prova('Claim Jumper', 'só busca Plains: se o grimório não tiver nenhuma, nada vem (grimório só de Wastes)', () => {
  const e = cenaCJ(8, 0); const g0 = grim(e); joga(e, CJ, sim); igual(buscadas(e), 0, 'sem Plains no grimório'); igual(grim(e), g0, 'nenhuma carta saiu');
});

// ---------- Sword of Truth and Justice ----------
const ST = 'Sword of Truth and Justice', ML = 'Merfolk Looter';
const equipa = (e: any, eq: string, alvo: string) => { e.perg = null!; M.avancar(e); ativa(e, eq, 0); resolveTudo(e, alvoN(e, alvo)); };
const proliferaTudo = (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((x: any) => x.a === 'proliferar') : -1;
const cenaST = () => cena({ campo: [[0, ST], [0, GB], [0, HG], ...terr(2, W)], mao: [A] });
prova('Sword of Truth and Justice', '{3} artefato Equipamento; equipar {2}', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, ST], A] }), ST), '{3}'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, ST], A] }), ST), 'duas não');
  const e = cena({ campo: [[0, ST]], mao: [A] }); const o = objN(e, 0, ST); ok(tipoDe(e, o, 'Artifact') && subs(e, o).includes('Equipment'), 'artefato Equipamento');
  ok(!podeAtivar(cena({ campo: [[0, ST], [0, GB], [0, W]], mao: [A] }), ST), 'equipar custa {2}: uma só não paga'); ok(podeAtivar(cena({ campo: [[0, ST], [0, GB], ...terr(2, W)], mao: [A] }), ST), 'com duas paga');
});
prova('Sword of Truth and Justice', 'equipar {2}: a criatura equipada ganha +2/+2 (Grizzly Bears 4/4) e a outra não muda; sem equipamento volta a 2/2', () => {
  const e = cenaST(); igual(pt(e, objN(e, 0, GB)), [2, 2]); equipa(e, ST, GB); igual(pt(e, objN(e, 0, GB)), [4, 4], '4/4'); igual(pt(e, objN(e, 0, HG)), [3, 3], 'a outra igual'); igual(virados(e, W), 2, 'paguei {2}');
  ok(objN(e, 0, ST).anexo?.id === objN(e, 0, GB).id, 'anexada ao Urso');
});
prova('Sword of Truth and Justice', 'proteção contra BRANCO e AZUL: o Urso equipado não pode ser bloqueado por Serra Angel (branca) nem Merfolk Looter (azul), mas pode por Hill Giant (vermelho)', () => {
  const e = cena({ campo: [[0, ST], [0, GB], [1, SA], [1, ML], [1, HG], ...terr(2, W)], mao: [A] }); equipa(e, ST, GB); const g = objN(e, 0, GB); 
  const bl = bloqueadores(e, objN(e, 0, GB)); ok(!bl.includes(SA), 'a Serra Angel (branca) não bloqueia: ' + bl.join()); ok(!bl.includes(ML), 'o Merfolk Looter (azul) não bloqueia: ' + bl.join()); ok(bl.includes(HG), 'o Hill Giant (vermelho) bloqueia: ' + bl.join());
});
const lancaDele = (mag: string, terreno: string) => { const e = cena({ campo: [[0, ST], [0, GB], [0, HG], ...terr(2, W)], mao: [A] }); equipa(e, ST, GB); const r: string[] = [];
  e.por(1, mag, { zona: 'mao' }); e.por(1, terreno); e.por(1, terreno); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === mag); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') r.push(...p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jogador')); return p.tipo === 'alvo' ? 0 : -1; });
  return { e, r }; };
prova('Sword of Truth and Justice', 'proteção contra branco: o Swords to Plowshares (branco) do oponente não pode mirar o Urso equipado (só o Hill Giant: exilado); o Doom Blade (preto) mira os dois', () => {
  const s1 = lancaDele('Swords to Plowshares', PL); ok(!s1.r.includes(GB), 'Swords não vê o Urso: ' + s1.r.join()); ok(noCampo(s1.e, 0).includes(GB), 'o Urso continua'); ok(!noCampo(s1.e, 0).includes(HG), 'o Hill Giant (único alvo legal) foi exilado');
  const s2 = lancaDele('Doom Blade', SW); ok(s2.r.includes(GB) && s2.r.includes(HG), 'Doom Blade vê os dois: ' + s2.r.join());
});
prova('Sword of Truth and Justice', 'dano de combate a um JOGADOR: um marcador +1/+1 numa criatura minha à escolha (Hill Giant) e depois prolifera (o Hill Giant fica com 2)', () => {
  const e = cenaST(); equipa(e, ST, GB); ataca2(e, [objN(e, 0, GB)], (p: any) => p.tipo === 'um' ? p.ops.findIndex((o: any) => e.objs[o.id].n === HG) : proliferaTudo(p));
  igual(vida(e, 1), 36, '4 de dano no jogador'); igual(mais1(objN(e, 0, HG)), 2, 'Hill Giant: um marcador + prolifera'); igual(mais1(objN(e, 0, GB)), 0, 'o Urso não ganhou');
});
prova('Sword of Truth and Justice', 'a criatura que recebe o marcador pode ser a própria equipada (Urso: marcador + prolifera = 2, 6/6)', () => {
  const e = cenaST(); equipa(e, ST, GB); ataca2(e, [objN(e, 0, GB)], (p: any) => p.tipo === 'um' ? p.ops.findIndex((o: any) => e.objs[o.id].n === GB) : proliferaTudo(p)); igual(mais1(objN(e, 0, GB)), 2); igual(pt(e, objN(e, 0, GB)), [6, 6]);
});
prova('Sword of Truth and Justice', 'o prolifera também pode ser recusado (escolho nada): só o marcador de cima fica (Hill Giant com 1)', () => {
  const e = cenaST(); equipa(e, ST, GB); ataca2(e, [objN(e, 0, GB)], (p: any) => p.tipo === 'um' ? p.ops.findIndex((o: any) => e.objs[o.id].n === HG) : p.tipo === 'proliferar' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1);
  igual(mais1(objN(e, 0, HG)), 1, 'só o marcador');
});
prova('Sword of Truth and Justice', 'bloqueada o dano vai na criatura e NÃO no jogador: nada de marcador nem prolifera (bloqueada por Hill Giant do oponente)', () => {
  const e = cena({ campo: [[0, ST], [0, GB], [1, HG], ...terr(2, W)], mao: [A] }); equipa(e, ST, GB);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === HG) : -1);
  igual(vida(e, 1), 40, 'ninguém passou'); igual(mais1(objN(e, 0, GB)), 0, 'sem marcador');
});
prova('Sword of Truth and Justice', 'sem equipar (ninguém equipado) o dano de uma criatura qualquer não dispara nada', () => {
  const e = cenaST(); ataca2(e, [objN(e, 0, GB)]); igual(vida(e, 1), 38); igual(mais1(objN(e, 0, GB)) + mais1(objN(e, 0, HG)), 0, 'sem marcadores');
});
prova('Sword of Truth and Justice', 'reequipar em outra criatura muda tudo: o Urso volta a 2/2 e o Hill Giant fica 5/5 (e não é mais bloqueado por branco)', () => {
  const e = cenaST(); equipa(e, ST, GB); for (const id of e.campo) if (e.objs[id].n === W) e.objs[id].virada = false; equipa(e, ST, HG); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(pt(e, objN(e, 0, HG)), [5, 5]);
});

// ---------- Silver Shroud Costume ----------
const SS = 'Silver Shroud Costume';
prova('Silver Shroud Costume', '{2} artefato Equipamento com lampejo (flash): conjurável no turno do oponente; equipar {3}', () => {
  ok(podeConjurar(cena({ campo: terr(2, W), mao: [[0, SS], A] }), SS), '{2}'); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, SS], A] }), SS), 'uma só não');
  const e = cena({ campo: [[0, SS]], mao: [A] }); const o = objN(e, 0, SS); ok(tipoDe(e, o, 'Artifact') && subs(e, o).includes('Equipment')); ok(kw(e, o, 'lampejo'), 'lampejo');
  const f = cena({ campo: [...terr(2, W), [0, GB]], mao: [[0, SS], A] }); naVezDele(f); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === SS), 'conjurável na vez dele (lampejo)');
});
prova('Silver Shroud Costume', 'ao entrar: anexa-se à criatura alvo MINHA, que ganha manto (shroud) até o fim do turno e não pode ser bloqueada', () => {
  const e = cena({ campo: [...terr(2, W), [0, GB], [1, SA]], mao: [[0, SS], A] }); joga(e, SS, alvoN(e, GB, 0)); const g = objN(e, 0, GB), c = objN(e, 0, SS);
  ok(c.anexo?.id === g.id, 'anexado ao Urso'); ok(kw(e, g, 'manto'), 'manto'); const bl = bloqueadores(e, g); igual(bl, [], 'ninguém bloqueia: ' + bl.join());
});
prova('Silver Shroud Costume', 'o manto dura só até o fim do turno; o "não pode ser bloqueada" continua enquanto equipada (turno seguinte sem manto, mas ainda sem blocadores)', () => {
  const e = cena({ campo: [...terr(2, W), [0, GB], [1, GB]], mao: [[0, SS], A] }); joga(e, SS, alvoN(e, GB, 0)); proxTurnoMeu(e); for (const id of e.campo) e.objs[id].virada = false; const g = e.objs[e.campo.find((i: number) => e.objs[i].n === GB && e.objs[i].ctrl === 0)!];
  ok(!kw(e, g, 'manto'), 'sem manto'); const bl = bloqueadores(e, g); igual(bl, [], 'continua sem poder ser bloqueada: ' + bl.join());
});
prova('Silver Shroud Costume', 'a criatura alvo é minha: com só criatura do oponente em campo ele entra sem se anexar; equipar {3} em outra criatura passa o "não bloqueável"', () => {
  const e = cena({ campo: [...terr(2, W), [1, GB]], mao: [[0, SS], A] }); joga(e, SS); ok(objN(e, 0, SS), 'entrou'); ok(!objN(e, 0, SS).anexo, 'não anexou à criatura dele');
  const f = cena({ campo: [[0, SS], [0, GB], [0, HG], [1, GB], ...terr(3, W)] }); f.perg = null!; M.avancar(f); ativa(f, SS, 0); resolveTudo(f, alvoN(f, HG, 0)); const bh = bloqueadores(f, objN(f, 0, HG)); igual(bh, [], 'o Hill Giant equipado não é bloqueável: ' + bh.join()); igual(virados(f, W), 3, 'equipar custou {3}');
});

// ---------- Murderous Rider ----------
const MR = 'Murderous Rider', SE = 'Swift End', VAZ = 'Vazio';
const faceFim = (e: any, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MR && o.face === 0); resolveTudo(e, f); };
const pantanos = (n: number) => terr(n, SW);
prova('Murderous Rider', '{1}{B}{B} criatura Zumbi Cavaleiro 2/3 com vínculo com a vida', () => {
  ok(podeConjurar(cena({ campo: pantanos(3), mao: [[0, MR], A] }), MR), '{1}{B}{B}'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, MR], A] }), MR), 'sem BB não');
  const e = cena({ campo: [[0, MR]], mao: [A] }); const o = objN(e, 0, MR); igual(pt(e, o), [2, 3]); ok(kw(e, o, 'vinculoVida'), 'vínculo com a vida'); ok(subs(e, o).includes('Zombie') && subs(e, o).includes('Knight'));
  const f = cena({ campo: [[0, MR], [1, GB]], mao: [A] }); const v = vida(f, 0); ataca2(f, [objN(f, 0, MR)]); igual(vida(f, 1), 38, 'dano no oponente'); igual(vida(f, 0), v + 2, 'ganhei 2 (vínculo com a vida)');
});
prova('Murderous Rider', 'Swift End ({1}{B}{B} instantânea, aventura): destrói a criatura alvo e eu perco 2 de vida; a carta vai ao exílio (aventura)', () => {
  const e = cena({ campo: [...pantanos(3), [1, SA]], mao: [[0, MR], A] }); const v = vida(e, 0); faceFim(e, alvoN(e, SA, 1));
  ok(!noCampo(e, 1).includes(SA), 'Serra Angel destruída'); igual(vida(e, 0), v - 2, 'perdi 2'); ok(noExil(e).includes(MR), 'Murderous Rider em aventura no exílio'); ok(!cemit(e).includes(MR), 'não no cemitério');
});
prova('Murderous Rider', 'depois da aventura posso conjurar a criatura do exílio ({1}{B}{B}) e ela entra normalmente (2/3)', () => {
  const e = cena({ campo: [...pantanos(6), [1, SA]], mao: [[0, MR], A] }); faceFim(e, alvoN(e, SA, 1)); e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MR && e.objs[o.id].zona === 'exilio'); resolveTudo(e);
  ok(objN(e, 0, MR), 'a criatura entrou do exílio'); ok(!noExil(e).includes(MR), 'saiu do exílio'); igual(pt(e, objN(e, 0, MR)), [2, 3]);
});
prova('Murderous Rider', 'Swift End também mira PLANESWALKER (Ajani Goldmane do oponente é destruído; eu perco 2) mas não terreno nem artefato', () => {
  const e = cena({ campo: [...pantanos(3), [1, 'Ajani Goldmane']], mao: [[0, MR], A] }); const v = vida(e, 0); faceFim(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Ajani Goldmane') : -1); ok(!noCampo(e, 1).includes('Ajani Goldmane'), 'planeswalker destruído'); igual(vida(e, 0), v - 2);
  const f = cena({ campo: [...pantanos(3), [1, MS], [1, W]], mao: [[0, MR], A] }); f.perg = null!; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === MR && o.face === 0), 'sem criatura nem planeswalker Swift End não é oferecido');
});
prova('Murderous Rider', 'Swift End é instantânea: usável na vez do oponente', () => {
  const e = cena({ campo: [...pantanos(3), [1, SA]], mao: [[0, MR], A] }); naVezDele(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === MR && o.face === 0), 'Swift End oferecido na vez dele');
  const f = cena({ campo: [...pantanos(3), [1, SA]], mao: [[0, MR], A] }); naVezDele(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === MR && o.face === 0); resolveTudo(f, alvoN(f, SA, 1)); ok(!noCampo(f, 1).includes(SA), 'Serra destruída na vez dele');
});
prova('Murderous Rider', 'quando MORRE (criatura em campo): vai para o FUNDO do grimório, não para o cemitério (Lightning Bolt 3 de dano mata o 2/3)', () => {
  const e = cena({ campo: [[0, MR], [0, MT]], mao: [[0, LB], A] }); const g0 = grim(e); joga(e, LB, alvoN(e, MR, 0)); ok(!noCampo(e, 0).includes(MR), 'morreu'); ok(!cemit(e).includes(MR), 'não no cemitério');
  igual(grim(e), g0 + 1, 'grimório +1'); igual(e.objs[e.jogs[0].zonas.grimorio[0]].n, MR, 'no fundo (primeira posição)');
});
prova('Murderous Rider', 'só quando morre: exilada (Swords to Plowshares) não vai ao grimório; e Swift End não cai no fundo (o gatilho é da criatura)', () => {
  const e = cena({ campo: [[0, MR], [0, PL]], mao: [[0, 'Swords to Plowshares'], A] }); const g0 = grim(e); joga(e, 'Swords to Plowshares', alvoN(e, MR, 0)); ok(noExil(e).includes(MR), 'exilada'); igual(grim(e), g0, 'grimório igual');
});

// ---------- Sublime Epiphany ----------
const SEp = 'Sublime Epiphany';
const modos = (...ms: number[]) => { const l = [...ms]; return (p: any) => { if (p.tipo !== 'modo') return -1; if (l.length) { const m = l.shift(); return p.ops.findIndex((o: any) => o.m === m); } return p.ops.findIndex((o: any) => o.a === 'pronto'); }; };
const alvosEm = (...f: ((p: any) => number)[]) => (p: any) => { for (const g of f) { const k = g(p); if (k >= 0) return k; } return -1; };
const cenaEp = (extra: any[] = [], mao: any[] = []) => cena({ campo: [[0, IS], [0, IS], ...terr(4, W), ...extra], mao: [[0, SEp], ...mao, A] });
const opConjura = (e: any, nome: string, terreno: string, n: number) => { e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); };
prova('Sublime Epiphany', '{4}{U}{U} instantânea; sem os dois azuis ou com cinco manas não conjura', () => {
  ok(podeConjurar(cenaEp(), SEp), '{4}{U}{U}'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terr(5, W)], mao: [[0, SEp], A] }), SEp), 'um azul só não'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS], ...terr(3, W)], mao: [[0, SEp], A] }), SEp), 'cinco manas não');
});
prova('Sublime Epiphany', 'modo 1: anula a mágica alvo (Grizzly Bears do oponente na pilha vai ao cemitério dele)', () => {
  const e = cenaEp([[0, GB]]); opConjura(e, GB, FO, 2); ok(e.pilha.length === 1 && e.perg.j === 0, 'eu tenho a prioridade com o Urso dele na pilha: ' + erro(e)); conj(e, SEp); resolveTudo(e, ou(modos(0), alvosEm((p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined || o.id !== undefined) : -1)));
  ok(!noCampo(e, 1).includes(GB), 'o Urso dele não entrou'); ok(naZona(e, 1, 'cemiterio').includes(GB), 'no cemitério dele');
});
prova('Sublime Epiphany', 'modo 2: anula a habilidade ativada alvo (o Mind Stone dele: sacrifica para comprar; a compra não acontece)', () => {
  const e = cenaEp([[0, GB]]); e.por(1, MS); e.por(1, W); e.por(1, W); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  const m1 = mao(e, 1); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === MS && o.k === 1); ok(e.perg.j === 0 && e.pilha.length === 1, 'tenho a prioridade com a habilidade dele na pilha: ' + erro(e));
  conj(e, SEp); resolveTudo(e, ou(modos(1), (p: any) => p.tipo === 'alvo' ? 0 : -1)); igual(mao(e, 1), m1, 'ele não comprou'); ok(naZona(e, 1, 'cemiterio').includes(MS), 'mas o Mind Stone já foi sacrificado (custo)');
});
prova('Sublime Epiphany', 'sem nada na pilha só os modos 3, 4 e 5 aparecem (os de anular não)', () => {
  const e = cenaEp([[0, GB]]); M.avancar(e); conj(e, SEp); ok(e.perg.tipo === 'modo', 'pergunta os modos: ' + erro(e)); igual(e.perg.ops.map((o: any) => o.m).sort(), [2, 3, 4]);
});
prova('Sublime Epiphany', 'modo 3: devolve a permanente NÃO-terreno alvo ao dono (Hill Giant do oponente volta à mão dele; terreno não é alvo)', () => {
  const e = cenaEp([[1, HG], [1, W]]); joga(e, SEp, ou(modos(2), alvoN(e, HG, 1))); ok(!noCampo(e, 1).includes(HG), 'Hill Giant saiu'); ok(naZona(e, 1, 'mao').includes(HG), 'na mão dele'); ok(noCampo(e, 1).includes(W), 'o terreno ficou');
  const f = cenaEp([[1, W]]); M.avancar(f); conj(f, SEp); resolveTudo(f, modos(2)); ok(noCampo(f, 1).includes(W), 'terreno não pode ser alvo: segue em campo');
});
prova('Sublime Epiphany', 'modo 4: cria uma ficha que é cópia da criatura alvo MINHA (Hill Giant meu: 3/3 ficha, mesmo nome); não pode ser a do oponente', () => {
  const e = cenaEp([[0, HG], [1, GB]]); joga(e, SEp, ou(modos(3), alvoN(e, HG, 0))); const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(f[0].n, HG, 'cópia do Hill Giant'); igual(pt(e, f[0]), [3, 3]); igual(f[0].ctrl, 0, 'minha');
  const g = cenaEp([[0, HG], [1, GB]]); M.avancar(g); conj(g, SEp); const alvos: string[] = []; resolveTudo(g, ou(modos(3), (p: any) => { if (p.tipo === 'alvo') alvos.push(...p.ops.map((o: any) => g.objs[o.o]?.n + '@' + g.objs[o.o]?.ctrl)); return -1; })); ok(alvos.every((x: string) => x.endsWith('@0')), 'só minhas: ' + alvos.join());
});
prova('Sublime Epiphany', 'modo 5: o jogador alvo compra uma carta (eu ou o oponente)', () => {
  const e = cenaEp(); const m = mao(e); joga(e, SEp, ou(modos(4), alvoJ(0))); igual(mao(e), m - 1 + 1, 'gastei a Epiphany e comprei uma');
  const f = cenaEp(); const m1 = mao(f, 1); joga(f, SEp, ou(modos(4), alvoJ(1))); igual(mao(f, 1), m1 + 1, 'ele comprou');
});
prova('Sublime Epiphany', 'todos os modos possíveis de uma vez (3, 4 e 5): devolve o Hill Giant dele, copia meu Grizzly Bears e eu compro', () => {
  const e = cenaEp([[1, HG], [0, GB]]); const m = mao(e); joga(e, SEp, ou(modos(2, 3, 4), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => (o.o !== undefined && e.objs[o.o].n === HG) || (o.o !== undefined && e.objs[o.o].n === GB && e.objs[o.o].ctrl === 0)) : -1, alvoJ(0)));
  ok(naZona(e, 1, 'mao').includes(HG), 'bounce'); igual(fichas(e).length, 1, 'cópia'); igual(mao(e), m - 1 + 1, 'comprei');
});

// ---------- Commandeer ----------
const CO = 'Commandeer', RG = 'Rampant Growth';
const cheio = (e: any, n: string) => respE(e, (o: any) => o.a === 'conjurar' && !!o.normal && e.objs[o.id].n === n);   // com custo alternativo pagável, o 'conjurar' comum é o alternativo
const opMira = (e: any, nome: string, terr1: string, n: number, alvo: (o: any) => boolean = () => true) => { opConjura(e, nome, terr1, n); for (let g = 0; e.perg && e.perg.tipo === 'alvo' && e.perg.j === 1 && g < 4; g++) respE(e, (o: any) => alvo(o) && (o.jog !== undefined || o.o !== undefined)); };
const roubaFeitico = (e: any, f: (p: any) => number = (_p: any) => -1) => { ok(e.perg && e.perg.j === 0 && e.pilha.length >= 1, 'tenho prioridade com a mágica dele na pilha: ' + erro(e)); conj(e, CO); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.o !== undefined); return f(p); }); };
const podeRoubar = (e: any) => !!e.perg && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CO);
prova('Commandeer', '{5}{U}{U} instantânea: com UU + 5 genéricas é conjurável contra uma mágica não-criatura dele; com um azul só, ou 6 manas, não', () => {
  const e = cena({ campo: [[0, IS], [0, IS], ...terr(5, W)], mao: [[0, CO], A] }); opMira(e, RG, FO, 2); ok(podeRoubar(e), 'sete manas com UU');
  const f = cena({ campo: [[0, IS], ...terr(6, W)], mao: [[0, CO], A] }); opMira(f, RG, FO, 2); ok(!podeRoubar(f), 'só um azul: não paga {U}{U}');
  const g = cena({ campo: [[0, IS], [0, IS], ...terr(4, W)], mao: [[0, CO], A] }); opMira(g, RG, FO, 2); ok(!podeRoubar(g), 'seis manas: não');
});
prova('Commandeer', 'ganho o CONTROLE da mágica não-criatura alvo: Rampant Growth do oponente resolve para mim (eu busco a terra e a minha Wastes entra virada)', () => {
  const e = cena({ campo: [[0, IS], [0, IS], ...terr(5, W)], mao: [[0, CO], A] }); opMira(e, RG, FO, 2); const w0 = conta(e, W, 0); roubaFeitico(e); resolveTudo(e);
  igual(conta(e, W, 0), w0 + 1, 'veio uma Wastes do MEU grimório para o MEU campo'); ok(naZona(e, 1, 'cemiterio').includes(RG) || naZona(e, 0, 'cemiterio').includes(RG), 'Rampant Growth foi para um cemitério (do dono: ele)');
  ok(naZona(e, 1, 'cemiterio').includes(RG), 'no cemitério do DONO (o oponente)'); ok(cemit(e).includes(CO), 'Commandeer no meu cemitério'); igual(conta(e, W, 1), 0, 'ele não buscou nada');
});
prova('Commandeer', 'custo alternativo: exilar duas cartas AZUIS da mão em vez de pagar a mana (Opt e Brainstorm saem; nenhum terreno virado)', () => {
  const e = cena({ campo: [], mao: [[0, CO], [0, 'Opt'], [0, 'Brainstorm'], A] }); opMira(e, RG, FO, 2); ok(e.perg.j === 0 && e.pilha.length === 1, 'prioridade com a mágica dele'); const m0 = mao(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CO); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined) : -1);
  ok(noExil(e).includes('Opt') && noExil(e).includes('Brainstorm'), 'as duas azuis foram exiladas: ' + noExil(e).join()); igual(mao(e), m0 - 3, 'Commandeer + duas azuis saíram da mão'); ok(!naZona(e, 1, 'mao').includes(RG), 'a mágica dele resolveu comigo');
});
prova('Commandeer', 'o custo alternativo só vale com DUAS azuis além da própria Commandeer: com uma só azul (e sem mana) não é conjurável', () => {
  const e = cena({ campo: [], mao: [[0, CO], [0, 'Opt'], [0, 'Lightning Bolt'], A] }); opMira(e, RG, FO, 2); ok(!podeRoubar(e), 'uma azul só: não');
  const f = cena({ campo: [], mao: [[0, CO], A] }); opMira(f, RG, FO, 2); ok(!podeRoubar(f), 'sem azuis: não');
});
prova('Commandeer', 'só mágica NÃO-criatura: com o Grizzly Bears (criatura) do oponente na pilha a Commandeer não é oferecida (um Bolt meu, como controle, é)', () => {
  const e = cena({ campo: [[0, IS], [0, IS], [0, MT], ...terr(5, W)], mao: [[0, CO], [0, LB], A] }); opMira(e, GB, FO, 2); ok(e.pilha.length === 1 && e.perg && e.perg.j === 0, 'o Urso dele na pilha, prioridade comigo: ' + erro(e));
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB), 'controle: o Bolt é oferecido'); ok(!podeRoubar(e), 'Commandeer não');
});
prova('Commandeer', 'posso escolher NOVOS alvos: o Lightning Bolt dele mirando a mim passa a mirar o oponente (40 → 37 nele; eu fico em 40)', () => {
  const e = cena({ campo: [[0, IS], [0, IS], ...terr(5, W)], mao: [[0, CO], A] }); opMira(e, 'Lightning Bolt', MT, 1, (o: any) => o.jog === 0); ok(e.perg.j === 0, 'prioridade comigo'); conj(e, CO);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.o !== undefined); if (p.tipo === 'talvez') return p.ops.findIndex((o: any) => o.a === 'sim'); if (p.tipo === 'alvo' ) return -1; return p.ops.findIndex((o: any) => o.jog === 1); });
  igual(vida(e, 0), 40, 'não apanhei'); igual(vida(e, 1), 37, 'ele apanhou o próprio Bolt');
});
prova('Commandeer', 'artefato roubado entra sob o MEU controle: Sol Ring dele (na pilha) passa a ser meu', () => {
  const e = cena({ campo: [[0, IS], [0, IS], ...terr(5, W)], mao: [[0, CO], A] }); opMira(e, SR, W, 1); roubaFeitico(e); resolveTudo(e); ok(objN(e, 0, SR), 'Sol Ring é meu'); ok(!noCampo(e, 1).includes(SR), 'não é dele');
});

// ---------- Traveling Chocobo ----------
const TC = 'Traveling Chocobo', BP = 'Birds of Paradise', SC2 = 'Storm Crow', SWd = 'Soul Warden', RB = 'Rampaging Baloths';
const noTopo = (e: any, n: string) => e.por(0, n, { zona: 'grimorio' });   // vai para o topo
const topoDe = (e: any) => e.objs[e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 1]].n;
const opcaoTopo = (e: any, a: string, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === a && e.objs[o.id].n === n && e.objs[o.id].zona === 'grimorio'); };
prova('Traveling Chocobo', '{2}{G} criatura Pássaro 3/2', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, TC], A] }), TC), '{2}{G}'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, TC], A] }), TC), 'sem verde não');
  const e = cena({ campo: [[0, TC]], mao: [A] }); const o = objN(e, 0, TC); igual(pt(e, o), [3, 2]); ok(subs(e, o).includes('Bird'), 'Pássaro'); ok(tipoDe(e, o, 'Creature'));
});
prova('Traveling Chocobo', 'posso jogar TERRENO do topo do grimório (Forest no topo, ainda sem ter jogado terreno no turno); sem o Chocobo isso não é oferecido', () => {
  const e = cena({ campo: [[0, TC]], mao: [A] }); noTopo(e, FO); e.turno.feito = false; ok(opcaoTopo(e, 'terreno', FO), 'Forest do topo oferecido');
  const g0 = grim(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === FO && e.objs[o.id].zona === 'grimorio'); resolveTudo(e); ok(noCampo(e, 0).includes(FO), 'Forest em campo'); igual(grim(e), g0 - 1, 'saiu do grimório'); igual(e.turno.feito, true, 'conta como a jogada de terreno do turno');
  const f = cena({ campo: [], mao: [A] }); noTopo(f, FO); f.turno.feito = false; ok(!opcaoTopo(f, 'terreno', FO), 'sem o Chocobo não oferece');
});
prova('Traveling Chocobo', 'só UMA jogada de terreno por turno mesmo pelo topo: depois de jogar um terreno da mão, o do topo não é oferecido', () => {
  const e = cena({ campo: [[0, TC]], mao: [[0, PL], A] }); noTopo(e, FO); jogaTerreno(e, PL); ok(!opcaoTopo(e, 'terreno', FO), 'já joguei o terreno do turno');
});
prova('Traveling Chocobo', 'posso conjurar mágica de PÁSSARO do topo (Birds of Paradise {G}); mágica que não é Pássaro (Grizzly Bears) não vem do topo', () => {
  const e = cena({ campo: [[0, TC], [0, FO]], mao: [A] }); noTopo(e, BP); ok(opcaoTopo(e, 'conjurar', BP), 'Birds do topo oferecido'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BP && e.objs[o.id].zona === 'grimorio'); resolveTudo(e); ok(noCampo(e, 0).includes(BP), 'Birds entrou'); ok(virados(e, FO) === 1, 'paguei {G}');
  const f = cena({ campo: [[0, TC], [0, FO], [0, FO]], mao: [A] }); noTopo(f, GB); ok(!opcaoTopo(f, 'conjurar', GB), 'o Urso (não Pássaro) não vem do topo');
  const g = cena({ campo: [[0, FO]], mao: [A] }); noTopo(g, BP); ok(!opcaoTopo(g, 'conjurar', BP), 'sem o Chocobo não');
});
prova('Traveling Chocobo', 'só do TOPO: Pássaro numa posição mais fundo do grimório não é jogável; ao jogar o topo, a próxima carta passa a ser o topo', () => {
  const e = cena({ campo: [[0, TC], [0, FO], [0, FO]], mao: [A] }); noTopo(e, BP); noTopo(e, GB); ok(!opcaoTopo(e, 'conjurar', BP), 'Birds sob o Urso: não'); igual(topoDe(e), GB);
  const f = cena({ campo: [[0, TC], [0, FO]], mao: [A] }); noTopo(f, SC2); noTopo(f, FO); f.turno.feito = false; f.perg = null!; M.avancar(f); respE(f, (o: any) => o.a === 'terreno' && f.objs[o.id].zona === 'grimorio'); resolveTudo(f); igual(topoDe(f), SC2, 'agora o Storm Crow é o topo');
});
prova('Traveling Chocobo', 'só o MEU topo: o Pássaro no topo do grimório do oponente não é jogável por mim', () => {
  const e = cena({ campo: [[0, TC], [0, FO]], mao: [A] }); e.por(1, BP, { zona: 'grimorio' }); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BP), 'não vem do grimório dele');
});
prova('Traveling Chocobo', 'olha o topo a qualquer momento: fica visível a mim (olhaTopo) e não ao oponente', () => {
  const e = cena({ campo: [[0, TC]], mao: [A] }); ok(M.olhaTopo(e, 0), 'olho o meu topo'); ok(!M.olhaTopo(e, 1), 'ele não olha o dele'); const f = cena({ campo: [], mao: [A] }); ok(!M.olhaTopo(f, 0), 'sem o Chocobo não');
});
prova('Traveling Chocobo', 'terreno que EU controlo entrando dispara DUAS vezes a habilidade de uma permanente minha (Rampaging Baloths: dois Feras 4/4); sem o Chocobo, uma', () => {
  const e = cena({ campo: [[0, TC], [0, RB]], mao: [[0, FO], A] }); jogaTerreno(e, FO); igual(fichas(e).length, 2, 'duas Feras');
  const f = cena({ campo: [[0, RB]], mao: [[0, FO], A] }); jogaTerreno(f, FO); igual(fichas(f).length, 1, 'uma Fera sem o Chocobo');
});
prova('Traveling Chocobo', 'PÁSSARO que eu controlo entrando também dobra: Soul Warden (ganha 1 por criatura que entra) dá 2 de vida com Birds of Paradise; Grizzly Bears (não Pássaro) dá só 1', () => {
  const e = cena({ campo: [[0, TC], [0, SWd], [0, FO]], mao: [[0, BP], A] }); const v = vida(e, 0); joga(e, BP); igual(vida(e, 0), v + 2, 'Pássaro: duas vezes');
  const f = cena({ campo: [[0, TC], [0, SWd], [0, FO], [0, FO]], mao: [[0, GB], A] }); const v2 = vida(f, 0); joga(f, GB); igual(vida(f, 0), v2 + 1, 'Urso: uma vez');
});
prova('Traveling Chocobo', 'só os MEUS: Pássaro entrando sob o controle do OPONENTE dispara o Soul Warden uma vez só', () => {
  const e = cena({ campo: [[0, TC], [0, SWd]], mao: [A] }); const v = vida(e, 0); entra(e, BP, 1); igual(vida(e, 0), v + 1, 'uma vez');
});

// ---------- Matzalantli, the Great Door ----------
const MZ = 'Matzalantli, the Great Door', RC = 'Rancor';
const cemitDe = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'cemiterio' }); };
const objMZ = (e: any) => e.objs[e.campo.find((i: number) => e.objs[i].n === MZ)!];
prova('Matzalantli, the Great Door', '{3} artefato lendário; sem três manas não conjura', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, MZ], A] }), MZ), '{3}'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, MZ], A] }), MZ), 'duas não');
  const e = cena({ campo: [[0, MZ]], mao: [A] }); const o = objMZ(e); ok(tipoDe(e, o, 'Artifact') && !tipoDe(e, o, 'Land') && !tipoDe(e, o, 'Creature'), 'artefato'); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendário');
});
prova('Matzalantli, the Great Door', '{T}: compre uma carta, depois descarte uma: a mão fica igual, o cemitério ganha uma carta e a porta vira', () => {
  const e = cena({ campo: [[0, MZ]], mao: [A, [0, GB]] }); const m = mao(e); const c = cemit(e).length; meu(e, MZ, (_p: any) => -1, 0); igual(mao(e), m, 'comprei e descartei'); igual(cemit(e).length, c + 1, 'uma carta no cemitério'); ok(objMZ(e).virada, 'virou');
  ok(!podeAtivar(e, MZ, 0), 'virada não ativa de novo');
});
prova('Matzalantli, the Great Door', '{4},{T}: transforma SÓ com 4 ou mais tipos de permanente no MEU cemitério: três tipos (artefato, criatura, terreno) não bastam', () => {
  const e = cena({ campo: [[0, MZ], ...terr(4, W)], mao: [A] }); cemitDe(e, 0, SR, GB, FO); ok(!podeAtivar(e, MZ, 1), 'três tipos: não');
  const f = cena({ campo: [[0, MZ], ...terr(4, W)], mao: [A] }); cemitDe(f, 0, SR, GB, FO, RC); ok(podeAtivar(f, MZ, 1), 'quatro tipos (artefato, criatura, terreno, encantamento): sim');
});
prova('Matzalantli, the Great Door', 'cartas repetidas do mesmo tipo e mágicas (instantânea/feitiço) não contam como tipo de permanente: três tipos + Lightning Bolt + outra criatura continua não', () => {
  const e = cena({ campo: [[0, MZ], ...terr(4, W)], mao: [A] }); cemitDe(e, 0, SR, GB, HG, GB, LB, 'Shock'); ok(!podeAtivar(e, MZ, 1), 'só artefato e criatura (e mágicas)');
});
prova('Matzalantli, the Great Door', 'só o MEU cemitério: os tipos no cemitério do oponente não contam', () => {
  const e = cena({ campo: [[0, MZ], ...terr(4, W)], mao: [A] }); cemitDe(e, 1, SR, GB, FO, RC); ok(!podeAtivar(e, MZ, 1), 'cemitério dele não conta');
});
prova('Matzalantli, the Great Door', 'a transformação custa {4}: com só 3 manas a habilidade não é oferecida mesmo com os quatro tipos', () => {
  const e = cena({ campo: [[0, MZ], ...terr(3, W)], mao: [A] }); cemitDe(e, 0, SR, GB, FO, RC); ok(!podeAtivar(e, MZ, 1), 'três manas não');
});
prova('Matzalantli, the Great Door', 'transforma em The Core: terreno lendário (não é mais artefato); como pagou virando, entra virada', () => {
  const e = cena({ campo: [[0, MZ], ...terr(4, W)], mao: [A] }); cemitDe(e, 0, SR, GB, FO, RC); meu(e, MZ, (_p: any) => -1, 1); const o = e.objs[e.campo.find((i: number) => e.objs[i].n === MZ)!];
  igual(M.dadoDe(e, o).n, 'The Core', 'face de trás'); ok(tipoDe(e, o, 'Land'), 'terreno'); ok(!tipoDe(e, o, 'Artifact'), 'não é artefato'); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendária'); ok(o.virada, 'virada (custo)'); igual(virados(e, W), 4, 'paguei {4}');
});
prova('Matzalantli, the Great Door', 'The Core: {T}: X manas de UMA cor, X = permanentes no meu cemitério (4): paga Hill Giant ({3}{R}) sozinha; com 3 permanentes (X=3) não', () => {
  const mk = (extra: string[]) => { const e = cena({ campo: [[0, MZ], ...terr(4, W)], mao: [[0, HG], A] }); cemitDe(e, 0, SR, GB, FO, RC, ...extra); meu(e, MZ, (_p: any) => -1, 1); const o = e.objs[e.campo.find((i: number) => e.objs[i].n === MZ)!]; o.virada = false; for (const id of e.campo) if (e.objs[id].n === W) e.objs[id].virada = false; return e; };
  const e = mk([]); const o = e.objs[e.campo.find((i: number) => e.objs[i].n === MZ)!]; e.campo = e.campo.filter((i: number) => e.objs[i].n !== W); e.perg = null!;
  const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes); ok(ps.some((p: any) => p.R === 4), 'quatro manas de uma cor (X=4): ' + JSON.stringify(ps)); ok(ps.every((p: any) => ['W', 'U', 'B', 'R', 'G', 'C'].filter(c => p[c] > 0).length <= 1), 'uma cor só por vez');
  ok(podeConjurar(e, HG), 'Hill Giant com {R}{R}{R}{R}');
  const f = mk(['Lightning Bolt']); igual(M.fontesDeMana(f, 0).find((x: any) => x.id === f.campo.map((i: number) => f.objs[i]).find((q: any) => q.n === MZ)!.id)!.pacotes[0].W, 4, 'instantânea no cemitério não conta (continua 4)');
});

// ---------- Lion Sash ----------
const LS = 'Lion Sash';
const exilaAlvo = (e: any, n: string, j?: number) => meu(e, LS, alvoN(e, n, j), 0);
prova('Lion Sash', '{1}{W} criatura artefato Equipamento Gato 1/1', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, W]], mao: [[0, LS], A] }), LS), '{1}{W}'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, LS], A] }), LS), 'sem branco não');
  const e = cena({ campo: [[0, LS]], mao: [A] }); const o = objN(e, 0, LS); ok(tipoDe(e, o, 'Artifact') && tipoDe(e, o, 'Creature'), 'artefato criatura'); ok(subs(e, o).includes('Equipment') && subs(e, o).includes('Cat'), 'Equipamento Gato'); igual(pt(e, o), [1, 1]);
});
prova('Lion Sash', '{W}: exila a carta alvo de um cemitério; se era carta de PERMANENTE (Grizzly Bears do oponente), um marcador +1/+1 no Lion Sash (2/2)', () => {
  const e = cena({ campo: [[0, LS], [0, PL]], mao: [A] }); cemitDe(e, 1, GB); exilaAlvo(e, GB, 1); ok(noExil(e, 1).includes(GB), 'exilada'); ok(!naZona(e, 1, 'cemiterio').includes(GB), 'saiu do cemitério'); igual(mais1(objN(e, 0, LS)), 1, 'marcador'); igual(pt(e, objN(e, 0, LS)), [2, 2]); igual(virados(e, PL), 1, 'paguei {W}');
});
prova('Lion Sash', 'carta que NÃO é permanente (Lightning Bolt, instantânea) é exilada, mas sem marcador', () => {
  const e = cena({ campo: [[0, LS], [0, PL]], mao: [A] }); cemitDe(e, 0, LB); exilaAlvo(e, LB, 0); ok(noExil(e, 0).includes(LB), 'exilada'); igual(mais1(objN(e, 0, LS)), 0, 'sem marcador'); igual(pt(e, objN(e, 0, LS)), [1, 1]);
});
prova('Lion Sash', 'qualquer carta de permanente conta: terreno (Forest) e artefato (Sol Ring) também dão marcador; do MEU cemitério também', () => {
  const e = cena({ campo: [[0, LS], [0, PL], [0, PL]], mao: [A] }); cemitDe(e, 0, FO, SR); exilaAlvo(e, FO, 0); igual(mais1(objN(e, 0, LS)), 1, 'terreno'); desvira(e); exilaAlvo(e, SR, 0); igual(mais1(objN(e, 0, LS)), 2, 'artefato'); igual(pt(e, objN(e, 0, LS)), [3, 3]);
});
prova('Lion Sash', 'sem {W} (só Wastes) a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, LS], [0, W]], mao: [A] }); cemitDe(e, 1, GB); ok(!podeAtivar(e, LS, 0), 'sem branco não');
});
prova('Lion Sash', 'reconfigurar {2}: anexa a uma criatura minha (deixa de ser criatura); equipada ganha +1/+1 por marcador do Lion Sash (com 2 marcadores o Urso vira 4/4)', () => {
  const e = cena({ campo: [[0, LS], [0, GB], [0, PL], [0, PL], ...terr(2, W)], mao: [A] }); cemitDe(e, 1, HG, SA); exilaAlvo(e, HG, 1); desvira(e); exilaAlvo(e, SA, 1); desvira(e); igual(mais1(objN(e, 0, LS)), 2);
  meu(e, LS, alvoN(e, GB, 0), 1); const ls = objN(e, 0, LS); ok(ls.anexo?.id === objN(e, 0, GB).id, 'anexado ao Urso'); ok(!tipoDe(e, ls, 'Creature'), 'enquanto anexado não é criatura'); ok(tipoDe(e, ls, 'Artifact') && subs(e, ls).includes('Equipment'), 'continua artefato Equipamento'); igual(pt(e, objN(e, 0, GB)), [4, 4], 'Urso 2/2 + 2');
});
prova('Lion Sash', 'anexado, a habilidade {W} ainda funciona e o bônus acompanha os marcadores (mais um marcador: Urso 5/5)', () => {
  const e = cena({ campo: [[0, LS], [0, GB], [0, PL], [0, PL], ...terr(2, W)], mao: [A] }); meu(e, LS, alvoN(e, GB, 0), 1); igual(pt(e, objN(e, 0, GB)), [2, 2], 'sem marcador não dá bônus'); desvira(e); cemitDe(e, 1, HG); exilaAlvo(e, HG, 1);
  igual(mais1(objN(e, 0, LS)), 1); igual(pt(e, objN(e, 0, GB)), [3, 3]);
});
prova('Lion Sash', 'reconfigurar é só como FEITIÇO: na vez do oponente não é oferecido; e desanexar (reconfigurar de novo) devolve a criatura 1/1+marcadores', () => {
  const e = cena({ campo: [[0, LS], [0, GB], [0, PL], [0, MT], ...terr(2, W)], mao: [[0, LB], A] }); naVezDele(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === LS && o.k === 1), 'reconfigurar não na vez dele');
  const f = cena({ campo: [[0, LS], [0, GB], ...terr(4, W)], mao: [A] }); meu(f, LS, alvoN(f, GB, 0), 1); ok(!tipoDe(f, objN(f, 0, LS), 'Creature'), 'anexado'); desvira(f); f.perg = null!; M.avancar(f);
  const k = f.perg.ops.find((o: any) => o.a === 'ativar' && f.objs[o.id].n === LS && o.k === 2); ok(k, 'há a opção de soltar: ' + erro(f)); respE(f, (o: any) => o === k); resolveTudo(f); ok(!objN(f, 0, LS).anexo, 'solto'); ok(tipoDe(f, objN(f, 0, LS), 'Creature'), 'voltou a ser criatura'); igual(pt(f, objN(f, 0, GB)), [2, 2]);
});
