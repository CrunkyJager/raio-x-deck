// src/motor/testes/prova/mesa-lote154.test.ts — T69 lote 154: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Soaring Seacliff a Svyelunite Temple).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (o topo é o fim da lista).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar, podeConjurarAgora } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const passarAteFim = (e: any) => { andaAte(e, 'final'); andaAte(e, 'manutencao'); for (let g = 0; g < 6 && e.perg && e.perg.j === 1; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.turno.ativo === 1, 'turno dele'); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', BO = 'Lightning Bolt';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const BR = 'Brainstorm';

// ───────── Soaring Seacliff: terreno; entra virado; ao entrar, criatura alvo ganha voar até o fim do turno; {T}: {U}.
const SS = 'Soaring Seacliff';
prova('Soaring Seacliff', 'entra virado; ao entrar, a criatura alvo ganha voar até o fim do turno (e perde no fim); não é criatura nem dá mana no turno em que entra', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, SS], A] }); ok(!kw(e, objN(e, 0, GB), 'voar')); jogaTerreno(e, SS);
  const t = objN(e, 0, SS); ok(t.virada, 'entrou virado'); ok(tem(e, t, 'Land') && !tem(e, t, 'Creature')); ok(kw(e, objN(e, 0, GB), 'voar'), 'Urso voa');
  const f = cena({ campo: [[0, GB]], mao: [[0, SS], [0, BR], A] }); jogaTerreno(f, SS); ok(!podeConjurar(f, BR), 'virado: sem {U}');
  andaAte(e, 'final'); ok(kw(e, objN(e, 0, GB), 'voar'), 'ainda no final'); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, GB), 'voar'), 'acabou com o turno');
});
prova('Soaring Seacliff', 'o alvo é qualquer criatura: com Urso meu e Hill Giant dele escolho a do oponente e só ela voa; sem criatura em campo o gatilho não faz nada', () => {
  const e = cena({ campo: [[0, GB], [1, HG]], mao: [[0, SS], A] }); jogaTerreno(e, SS, alvoN(e, HG, 1)); ok(kw(e, objN(e, 1, HG), 'voar'), 'Hill Giant dele voa'); ok(!kw(e, objN(e, 0, GB), 'voar'), 'meu Urso não');
  const f = cena({ campo: [], mao: [[0, SS], A] }); jogaTerreno(f, SS); ok(noCampo(f, 0).includes(SS), 'entrou sem alvo'); ok(!f.perg || f.perg.tipo !== 'alvo');
});
prova('Soaring Seacliff', '{T}: adiciona {U} (paga Brainstorm; não paga {R}); virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, SS], [0, GB]], mao: [[0, BR], A] }), BR), '{U}'); ok(!podeConjurar(cena({ campo: [[0, SS]], mao: [[0, BO], A] }), BO), 'não dá {R}');
  ok(!podeConjurar(cena({ campo: [[0, SS, { virada: true }]], mao: [[0, BR], A] }), BR), 'virado');
});

// ───────── Svogthos, the Restless Tomb: terreno; {T}: {C}; {3}{B}{G}: até o fim do turno vira criatura Planta Zumbi preta e verde, P/R = nº de cartas de criatura no meu cemitério; continua terreno.
const SV = 'Svogthos, the Restless Tomb';
const cem = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const CINCO = [[0, SW], [0, FO], ...T(3, WA)];
prova('Svogthos, the Restless Tomb', '{T}: adiciona {C} (com uma Floresta paga o Urso {1}{G}; sozinho não paga {G} nem {R}); virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, SV], [0, FO]], mao: [[0, GB], A] }), GB), '{C}+{G} paga Urso'); ok(!podeConjurar(cena({ campo: [[0, SV]], mao: [[0, GB], A] }), GB), 'só {C}');
  ok(!podeConjurar(cena({ campo: [[0, SV], [0, FO]], mao: [[0, BO], A] }), BO), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, SV, { virada: true }], [0, FO]], mao: [[0, GB], A] }), GB), 'virado');
});
prova('Svogthos, the Restless Tomb', '{3}{B}{G}: vira Planta Zumbi preta e verde, ainda terreno, com P/R = criaturas no meu cemitério (2 Ursos + Bolt no cemitério → 2/2; só cartas de criatura contam); só até o fim do turno', () => {
  const e = cena({ campo: [[0, SV], ...CINCO], mao: [A] }); cem(e, GB); cem(e, GB); cem(e, BO); e.por(1, HG, { zona: 'cemiterio' }); e.perg = null; M.avancar(e); ativa(e, SV); resolveTudo(e);
  const o = objN(e, 0, SV); ok(tem(e, o, 'Creature') && tem(e, o, 'Land'), 'criatura e terreno'); ok(tem(e, o, 'Plant') && tem(e, o, 'Zombie'), 'Planta Zumbi'); igual(cor(e, o), 'BG', 'preto e verde'); igual(pt(e, o), [2, 2], 'P/R 2/2: Bolt e o Hill Giant dele não contam');
  cem(e, SA); igual(pt(e, o), [3, 3], 'cresce com um novo no cemitério'); andaAte(e, 'final'); ok(tem(e, objN(e, 0, SV), 'Creature'), 'ainda no final'); andaAte(e, 'manutencao'); ok(!tem(e, objN(e, 0, SV), 'Creature') && tem(e, objN(e, 0, SV), 'Land'), 'volta a ser só terreno');
});
prova('Svogthos, the Restless Tomb', 'sem criaturas no cemitério vira 0/0 e morre (vai ao cemitério)', () => {
  const e = cena({ campo: [[0, SV], ...CINCO], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, SV); resolveTudo(e); ok(!noCampo(e, 0).includes(SV), 'morreu 0/0'); ok(cemit(e).includes(SV), 'no cemitério');
});
prova('Svogthos, the Restless Tomb', 'exige {3}{B}{G}: ela mesma paga o {C} (ela + Pântano + Floresta + 2 Wastes basta e ela fica virada); com só 4 manas, sem {B} ou sem {G} não é oferecida', () => {
  ok(ofertaAtiv(cena({ campo: [[0, SV], [0, SW], [0, FO], ...T(2, WA)], mao: [A] }), SV), 'ela paga uma das 3 genéricas'); const e = cena({ campo: [[0, SV], [0, SW], [0, FO], ...T(2, WA)], mao: [A] }); cem(e, GB); e.perg = null; M.avancar(e); ativa(e, SV); resolveTudo(e);
  ok(objN(e, 0, SV).virada, 'virou-se para pagar'); igual(pt(e, objN(e, 0, SV)), [1, 1]);
  ok(!ofertaAtiv(cena({ campo: [[0, SV], [0, SW], [0, FO], ...T(1, WA)], mao: [A] }), SV), '4 manas'); ok(!ofertaAtiv(cena({ campo: [[0, SV], [0, FO], ...T(4, WA)], mao: [A] }), SV), 'sem {B}'); ok(!ofertaAtiv(cena({ campo: [[0, SV], [0, SW], ...T(4, WA)], mao: [A] }), SV), 'sem {G}');
});
prova('Svogthos, the Restless Tomb', 'como criatura ataca (terreno antigo, sem enjoo): com 2 criaturas no cemitério causa 2 de dano; cartas no cemitério do oponente não contam', () => {
  const e = cena({ campo: [[0, SV], ...CINCO], mao: [A] }); cem(e, GB); cem(e, HG); e.por(1, SA, { zona: 'cemiterio' }); e.perg = null; M.avancar(e); ativa(e, SV); resolveTudo(e); igual(pt(e, objN(e, 0, SV)), [2, 2]);
  ataca(e, [SV]); igual(vida(e, 1), 38, '2 de dano');
});

// ───────── Memorial to Unity: terreno; entra virado; {T}: {G}; {2}{G}, {T}, sacrifique: olhe as 5 do topo, pode revelar uma criatura e pôr na mão; o resto embaixo em ordem aleatória.
const MU = 'Memorial to Unity';
/** põe no topo (na ordem dada: o último fica no topo) */
const topo = (e: any, ...nomes: string[]) => { for (const n of nomes.reverse()) e.por(0, n, { zona: 'grimorio' }); };
const olha = (e: any, quem: string) => { const vistas: string[] = []; return { vistas, f: (p: any) => { if (p.ops.some((o: any) => o.id !== undefined)) { vistas.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => quem ? o.id !== undefined && e.objs[o.id].n === quem : o.a === 'nenhum'); } return -1; } }; };
prova('Memorial to Unity', 'entra virado e não produz {G} no turno em que entra; {T}: {G} nos seguintes (paga Urso com Floresta + Memorial)', () => {
  const e = cena({ campo: [], mao: [[0, MU], A] }); jogaTerreno(e, MU); ok(objN(e, 0, MU).virada, 'entrou virado');
  ok(podeConjurar(cena({ campo: [[0, MU], [0, WA]], mao: [[0, GB], A] }), GB), '{G} + {C}'); ok(!podeConjurar(cena({ campo: [[0, MU, { virada: true }], [0, WA]], mao: [[0, GB], A] }), GB), 'virado'); ok(!podeConjurar(cena({ campo: [[0, MU], [0, WA]], mao: [[0, BO], A] }), BO), 'não dá {R}');
});
prova('Memorial to Unity', '{2}{G}, {T}, sacrifique: olho as 5 do topo, revelo a criatura (Hill Giant) e ponho na mão (só criaturas são opção: Bolt, terreno e feitiço não); ela vai ao cemitério; a 6ª carta não é vista', () => {
  const e = cena({ campo: [[0, MU], [0, FO], ...T(2, WA)], mao: [A] }); topo(e, BO, FO, HG, 'Divination', SA, 'Giant Growth', 'Serra Angel'); const g0 = grim(e), m0 = mao(e); const v = olha(e, HG);
  e.perg = null; M.avancar(e); ativa(e, MU); resolveTudo(e, v.f);
  ok(naMaoN(e).includes(HG), 'Hill Giant na mão'); igual(mao(e), m0 + 1); ok(cemit(e).includes(MU) && !noCampo(e, 0).includes(MU), 'sacrificado'); igual(grim(e), g0 - 1, 'sai só uma do grimório');
  ok(v.vistas.includes(HG) && v.vistas.includes(SA) && !v.vistas.includes(BO) && !v.vistas.includes(FO) && !v.vistas.includes('Giant Growth'), 'só criaturas como opção: ' + v.vistas);
  ok(!ofertaAtiv(cena({ campo: [[0, MU], [0, FO], [0, WA]], mao: [A] }), MU), 'só 2 manas além dela: não paga {2}{G}'); ok(!ofertaAtiv(cena({ campo: [[0, MU], ...T(3, WA)], mao: [A] }), MU), 'sem {G}');
});
prova('Memorial to Unity', 'posso recusar a criatura: nada na mão e a carta ainda é sacrificada', () => {
  const e = cena({ campo: [[0, MU], [0, FO], ...T(2, WA)], mao: [A] }); topo(e, HG, BO, FO, 'Divination', SA); const m0 = mao(e); const v = olha(e, ''); e.perg = null; M.avancar(e); ativa(e, MU); resolveTudo(e, v.f);
  igual(mao(e), m0, 'nada na mão'); ok(cemit(e).includes(MU), 'sacrificado mesmo assim');
});
prova('Memorial to Unity', 'o resto das 5 cartas vai ao FUNDO do grimório em ordem aleatória (as não escolhidas saem de cima)', () => {
  const e = cena({ campo: [[0, MU], [0, FO], ...T(2, WA)], mao: [A] }); topo(e, BO, FO, HG, 'Divination', SA, 'Giant Growth'); const v = olha(e, HG); e.perg = null; M.avancar(e); ativa(e, MU); resolveTudo(e, v.f);
  const nomes = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); igual(nomes[nomes.length - 1], 'Giant Growth', 'a 6ª carta continua no topo'); igual(nomes.slice(0, 4).sort(), [BO, FO, 'Divination', SA].sort(), 'as 4 foram para o fundo');
});

prova('Kinnan, Bonder Prodigy', '{5}{G}{U}: olha as 5 de cima, põe uma criatura não Humana no campo e o resto vai ao FUNDO em ordem aleatória (a 6ª carta fica no topo)', () => {
  const e = cena({ campo: [[0, 'Kinnan, Bonder Prodigy'], ...T(3, FO), ...T(4, IS)], mao: [A] }); topo(e, BO, HG, FO, 'Divination', SA, 'Giant Growth'); const v = olha(e, HG); e.perg = null; M.avancar(e); ativa(e, 'Kinnan, Bonder Prodigy'); resolveTudo(e, v.f);
  ok(noCampo(e, 0).includes(HG), 'Hill Giant no campo'); const nomes = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); igual(nomes[nomes.length - 1], 'Giant Growth', 'a 6ª carta continua no topo'); igual(nomes.slice(0, 4).sort(), [BO, FO, 'Divination', SA].sort(), 'as 4 foram para o fundo');
});

// ───────── Blighted Cataract: terreno; {T}: {C}; {5}{U}, {T}, sacrifique: compre duas cartas.
const BC = 'Blighted Cataract';
prova('Blighted Cataract', '{T}: adiciona {C} (com uma Floresta paga o Urso {1}{G}; não dá {U}); entra desvirado; virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, BC], [0, FO]], mao: [[0, GB], A] }), GB), '{C}+{G}'); ok(!podeConjurar(cena({ campo: [[0, BC]], mao: [[0, BR], A] }), BR), 'não dá {U}');
  ok(!podeConjurar(cena({ campo: [[0, BC, { virada: true }], [0, FO]], mao: [[0, GB], A] }), GB), 'virado'); const e = cena({ campo: [], mao: [[0, BC], A] }); jogaTerreno(e, BC); ok(!objN(e, 0, BC).virada, 'entra desvirado');
});
prova('Blighted Cataract', '{5}{U}, {T}, sacrifique: compro duas cartas (vai ao cemitério; Ilha e 5 Wastes viram)', () => {
  const e = cena({ campo: [[0, BC], [0, IS], ...T(5, WA)], mao: [A] }); const m0 = mao(e), g0 = grim(e); e.perg = null; M.avancar(e); ativa(e, BC); resolveTudo(e);
  igual(mao(e), m0 + 2, 'duas cartas'); igual(grim(e), g0 - 2); ok(cemit(e).includes(BC) && !noCampo(e, 0).includes(BC), 'sacrificado'); ok(objN(e, 0, IS).virada, 'a Ilha virou');
});
prova('Blighted Cataract', 'a compra exige {U} e seis manas fora ela: 4 Wastes + Ilha, ou 6 Wastes sem {U}, ou ela virada não ativam', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, BC], [0, IS], ...T(4, WA)], mao: [A] }), BC), 'só 5 além dela'); ok(!ofertaAtiv(cena({ campo: [[0, BC], ...T(6, WA)], mao: [A] }), BC), 'sem {U}');
  ok(!ofertaAtiv(cena({ campo: [[0, BC, { virada: true }], [0, IS], ...T(5, WA)], mao: [A] }), BC), 'virada'); ok(ofertaAtiv(cena({ campo: [[0, BC], [0, IS], ...T(5, WA)], mao: [A] }), BC), 'controle: com tudo é oferecida');
});

// ───────── Nomad Stadium: terreno; {T}: {W} e 1 de dano em mim; Limiar — {W}, {T}, sacrifique: ganhe 4 de vida; só com 7+ cartas no meu cemitério.
const NS = 'Nomad Stadium';
const enchoCem = (e: any, n: number, j = 0) => { for (let i = 0; i < n; i++) cem(e, WA, j); };
prova('Nomad Stadium', '{T}: adiciona {W} e causa 1 de dano a mim (conjurar o Urso com ela + Floresta custa 1 de vida); não dá {R}; virado não produz', () => {
  const e = cena({ campo: [[0, NS], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); ok(noCampo(e, 0).includes(GB), 'Urso entrou'); igual(vida(e, 0), 39, '1 de dano'); ok(objN(e, 0, NS).virada);
  ok(!podeConjurar(cena({ campo: [[0, NS]], mao: [[0, BO], A] }), BO), 'não dá {R}'); ok(!podeConjurar(cena({ campo: [[0, NS, { virada: true }], [0, FO]], mao: [[0, GB], A] }), GB), 'virado');
  const f = cena({ campo: [[0, NS], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(f, 'Swords to Plowshares'), 'dá {W}');
});
prova('Nomad Stadium', 'Limiar: com 7 cartas no cemitério, {W}, {T}, sacrifique → ganho 4 de vida (40 → 44, sem o dano do {T}: é custo, não mana), ela vai ao cemitério', () => {
  const e = cena({ campo: [[0, NS], [0, PL]], mao: [A] }); enchoCem(e, 7); e.perg = null; M.avancar(e); ativa(e, NS); resolveTudo(e);
  igual(vida(e, 0), 44, '+4'); ok(cemit(e).includes(NS) && !noCampo(e, 0).includes(NS), 'sacrificado'); ok(objN(e, 0, PL).virada, 'Planície pagou {W}');
});
prova('Nomad Stadium', 'Limiar: com 6 cartas no cemitério não é oferecida; com 7 (contando só o MEU cemitério, não o do oponente) é', () => {
  const e = cena({ campo: [[0, NS], [0, PL]], mao: [A] }); enchoCem(e, 6); ok(!ofertaAtiv(e, NS), '6 cartas'); const f = cena({ campo: [[0, NS], [0, PL]], mao: [A] }); enchoCem(f, 6); enchoCem(f, 5, 1); ok(!ofertaAtiv(f, NS), 'cemitério dele não conta');
  const g = cena({ campo: [[0, NS], [0, PL]], mao: [A] }); enchoCem(g, 7); ok(ofertaAtiv(g, NS), '7 cartas');
  const h = cena({ campo: [[0, NS]], mao: [A] }); enchoCem(h, 7); ok(!ofertaAtiv(h, NS), 'sem {W} de outra fonte (ela vira no custo)'); const i = cena({ campo: [[0, NS, { virada: true }], [0, PL]], mao: [A] }); enchoCem(i, 7); ok(!ofertaAtiv(i, NS), 'virada');
});

// ───────── Svyelunite Temple: terreno; entra virado; {T}: {U}; {T}, sacrifique: {U}{U}.
const ST = 'Svyelunite Temple', DI = 'Divination';
prova('Svyelunite Temple', 'entra virado; {T}: adiciona {U} (paga Brainstorm; não {R}); virado não produz', () => {
  const e = cena({ campo: [], mao: [[0, ST], A] }); jogaTerreno(e, ST); ok(objN(e, 0, ST).virada, 'entrou virado');
  ok(podeConjurar(cena({ campo: [[0, ST]], mao: [[0, BR], A] }), BR), '{U}'); ok(!podeConjurar(cena({ campo: [[0, ST]], mao: [[0, BO], A] }), BO), 'não dá {R}'); ok(!podeConjurar(cena({ campo: [[0, ST, { virada: true }]], mao: [[0, BR], A] }), BR), 'virado');
});
prova('Svyelunite Temple', '{T}, sacrifique: adiciona {U}{U} — com Wastes paga Divination {2}{U} (só virar daria 2 manas e não pagaria); o Templo vai ao cemitério e compro 3', () => {
  ok(!podeConjurar(cena({ campo: [[0, ST]], mao: [[0, DI], A] }), DI), 'sozinho: UU não paga 3 manas'); const e = cena({ campo: [[0, ST], [0, WA]], mao: [[0, DI], A] }); const m0 = mao(e); joga(e, DI);
  ok(cemit(e).includes(DI), 'Divination resolveu'); ok(cemit(e).includes(ST) && !noCampo(e, 0).includes(ST), 'Templo sacrificado'); igual(mao(e), m0 - 1 + 2, 'Divination: compro duas');
});
prova('Svyelunite Temple', 'o sacrifício dá exatamente {U}{U}: sozinho paga Lord of Atlantis ({U}{U}) — o Templo vai ao cemitério e o Lord entra; virado não paga', () => {
  const e = cena({ campo: [[0, ST]], mao: [[0, 'Lord of Atlantis'], A] }); joga(e, 'Lord of Atlantis'); ok(noCampo(e, 0).includes('Lord of Atlantis'), 'Lord em campo'); ok(cemit(e).includes(ST) && !noCampo(e, 0).includes(ST), 'Templo sacrificado');
  ok(!podeConjurar(cena({ campo: [[0, ST, { virada: true }]], mao: [[0, 'Lord of Atlantis'], A] }), 'Lord of Atlantis'), 'virado');
});

// ───────── Pedras de cor: {3} artefato incolor; {T}: mana de cores; (Locket/Banner) com custo de cores, {T}, sacrifique: compre cartas. Obelisk of Esper: só a mana.
const FEIT: any = { W: 'Swords to Plowshares', U: 'Brainstorm', B: 'Dark Ritual', R: BO, G: 'Giant Growth' };
const BAS: any = { W: PL, U: IS, B: SW, R: MT, G: FO };
const URSOS: any = [[0, GB], [1, GB]];
const pagaCores = (n: string, cores: string) => {
  for (const c of 'WUBRG') {
    const e = cena({ campo: [[0, n], ...URSOS], mao: [[0, FEIT[c]], A] });
    igual(podeConjurar(e, FEIT[c]), cores.includes(c), `${n}: ${FEIT[c]} (${c}) ${cores.includes(c) ? 'deve' : 'não deve'} pagar`);
  }
  ok(!podeConjurar(cena({ campo: [[0, n, { virada: true }], ...URSOS], mao: [[0, FEIT[cores[0]]], A] }), FEIT[cores[0]]), 'virada não produz');
};
const custa3 = (n: string) => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, n], A] }), n), '2 manas não bastam');
  const e = cena({ campo: T(3, WA), mao: [[0, n], A] }); ok(podeConjurar(e, n)); joga(e, n); const o = objN(e, 0, n);
  ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), '', 'incolor'); igual(M.dadoDe(e, o).vm, 3);
};

const GL = 'Golgari Locket';
prova('Golgari Locket', '{3} artefato incolor: com 3 manas conjura, com 2 não', () => custa3(GL));
prova('Golgari Locket', '{T}: adiciona {B} ou {G} (paga Dark Ritual e Giant Growth; não paga {W}, {U} nem {R})', () => pagaCores(GL, 'BG'));
prova('Golgari Locket', '{B/G}{B/G}{B/G}{B/G}, {T}, sacrifique: compro duas cartas, pagando com qualquer mistura de Pântano e Floresta (4 Pântanos; 2+2; 4 Florestas)', () => {
  for (const campo of [[SW, SW, SW, SW], [SW, SW, FO, FO], [FO, FO, FO, FO], [SW, FO, FO, FO]]) {
    const e = cena({ campo: [[0, GL], ...campo.map(t => [0, t])], mao: [A] }); const m0 = mao(e), g0 = grim(e); e.perg = null; M.avancar(e); ativa(e, GL); resolveTudo(e);
    igual(mao(e), m0 + 2, 'comprou duas: ' + campo); igual(grim(e), g0 - 2); ok(cemit(e).includes(GL) && !noCampo(e, 0).includes(GL), 'sacrificado'); ok(noCampo(e, 0).filter(n => n === SW || n === FO).length === 4); ok(e.campo.every((i: number) => e.objs[i].n === GL || e.objs[i].virada || e.objs[i].n === 'Ornithopter'), 'os 4 terrenos viraram');
  }
});
prova('Golgari Locket', 'a compra exige 4 manas B/G (Wastes, Montanha e a própria pedra não pagam); 3 terrenos, Wastes no meio ou pedra virada não ativam', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, GL], [0, SW], [0, SW], [0, SW]], mao: [A] }), GL), 'só 3'); ok(!ofertaAtiv(cena({ campo: [[0, GL], [0, SW], [0, SW], [0, SW], [0, WA]], mao: [A] }), GL), 'Wastes não é B/G');
  ok(!ofertaAtiv(cena({ campo: [[0, GL], [0, SW], [0, SW], [0, FO], [0, MT]], mao: [A] }), GL), 'Montanha não é B/G'); ok(!ofertaAtiv(cena({ campo: [[0, GL], [0, SW], [0, SW], [0, SW]], mao: [A] }), GL), 'a pedra não se paga');
  ok(!ofertaAtiv(cena({ campo: [[0, GL, { virada: true }], [0, SW], [0, SW], [0, SW], [0, SW]], mao: [A] }), GL), 'virada'); ok(ofertaAtiv(cena({ campo: [[0, GL], [0, SW], [0, SW], [0, SW], [0, SW]], mao: [A] }), GL), 'controle: com 4 é oferecida');
  const e = cena({ campo: [[0, GL], [0, SW], [0, SW], [0, SW], [0, SW]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, GL); resolveTudo(e); ok(!ofertaAtiv(e, GL), 'não há segunda');
});

const JB = 'Jeskai Banner';
prova('Jeskai Banner', '{3} artefato incolor: com 3 manas conjura, com 2 não', () => custa3(JB));
prova('Jeskai Banner', '{T}: adiciona {U}, {R} ou {W} (paga Brainstorm, Bolt e Swords; não paga {B} nem {G})', () => pagaCores(JB, 'URW'));
prova('Jeskai Banner', '{U}{R}{W}, {T}, sacrifique: compro uma carta (a pedra vai ao cemitério; os três terrenos viram)', () => {
  const e = cena({ campo: [[0, JB], [0, IS], [0, MT], [0, PL]], mao: [A] }); const m0 = mao(e), g0 = grim(e); e.perg = null; M.avancar(e); ativa(e, JB); resolveTudo(e);
  igual(mao(e), m0 + 1, 'uma carta'); igual(grim(e), g0 - 1); ok(cemit(e).includes(JB) && !noCampo(e, 0).includes(JB)); for (const t of [IS, MT, PL]) ok(objN(e, 0, t).virada, t + ' virou');
});
prova('Jeskai Banner', 'a compra exige as TRÊS cores; faltando uma, só a pedra (ela vira no custo), com Wastes no lugar ou virada não ativam; não repete', () => {
  for (const c of 'URW') ok(!ofertaAtiv(cena({ campo: [[0, JB], ...[...'URW'].filter(x => x !== c).map(x => [0, BAS[x]]), [0, WA]], mao: [A] }), JB), `sem ${c}`);
  ok(!ofertaAtiv(cena({ campo: [[0, JB]], mao: [A] }), JB), 'só a pedra'); ok(!ofertaAtiv(cena({ campo: [[0, JB, { virada: true }], [0, IS], [0, MT], [0, PL]], mao: [A] }), JB), 'virada');
  const e = cena({ campo: [[0, JB], [0, IS], [0, MT], [0, PL]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, JB); resolveTudo(e); ok(!ofertaAtiv(e, JB), 'a pedra sumiu');
});

const OE = 'Obelisk of Esper';
prova('Obelisk of Esper', '{3} artefato incolor: com 3 manas conjura, com 2 não', () => custa3(OE));
prova('Obelisk of Esper', '{T}: adiciona {W}, {U} ou {B} (paga Swords, Brainstorm e Dark Ritual; não paga {R} nem {G}); virado não produz', () => pagaCores(OE, 'WUB'));
prova('Obelisk of Esper', 'só mana: não tem habilidade de sacrifício/compra; produz UMA mana por vez (não paga dois feitiços de uma cor)', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, OE], [0, IS], [0, PL], [0, SW]], mao: [A] }), OE), 'nenhuma ativada além da mana');
  ok(!podeConjurar(cena({ campo: [[0, OE]], mao: [[0, 'Counterspell'], A] }), 'Counterspell'), '{U}{U} com uma só mana não'); ok(!podeConjurar(cena({ campo: [[0, OE]], mao: [[0, GB], A] }), GB), 'Urso {1}{G}: uma mana só');
  const e = cena({ campo: [[0, OE]], mao: [[0, BR], A] }); joga(e, BR); ok(objN(e, 0, OE).virada, 'virou para pagar'); ok(cemit(e).includes(BR));
});

// ───────── Akoum Warrior // Akoum Teeth: {5}{R} criatura Minotauro Guerreiro 4/5 com atropelar. Verso: terreno que entra virado e dá {R}.
const AW = 'Akoum Warrior';
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const terrenoFace = (e: any, n: string, face: number | undefined) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === face); resolveTudo(e); return e.objs[e.campo[e.campo.length - 1]]; };
prova('Akoum Warrior', 'frente {5}{R}: Minotauro Guerreiro 4/5 vermelho com atropelar; seis manas com {R} conjuram, cinco não, seis Wastes (sem {R}) não', () => {
  ok(!podeConjurar(cena({ campo: [[0, MT], ...T(4, WA)], mao: [[0, AW], A] }), AW), '5 manas'); ok(!podeConjurar(cena({ campo: T(6, WA), mao: [[0, AW], A] }), AW), 'sem {R}');
  const e = cena({ campo: [[0, MT], ...T(5, WA)], mao: [[0, AW], A] }); ok(podeConjurar(e, AW)); jogaFace(e, AW, undefined); const o = objN(e, 0, AW); ok(tem(e, o, 'Creature') && tem(e, o, 'Minotaur') && tem(e, o, 'Warrior') && !tem(e, o, 'Land'), 'criatura Minotauro Guerreiro'); igual(pt(e, o), [4, 5]); ok(kw(e, o, 'atropelar'), 'atropelar'); igual(cor(e, o), 'R'); igual(M.dadoDe(e, o).vm, 6);
});
prova('Akoum Warrior', 'atropelar de verdade: 4/5 ataca contra Urso bloqueando (2 de resistência): 4 − 2 = 2 de dano no oponente', () => {
  const e = cena({ campo: [[0, AW, { doente: false }], [1, GB]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, AW)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' || o.id !== undefined) : -1);
  igual(vida(e, 1), 38, '2 por cima do Urso'); ok(!noCampo(e, 1).includes(GB), 'Urso morreu');
});
prova('Akoum Warrior', 'verso Akoum Teeth jogado como terreno: entra virado, é só terreno (não criatura), gasta a jogada de terreno; desvirado dá {R} (paga Bolt) e não {G}', () => {
  const e = cena({ campo: [], mao: [[0, AW], A] }); const t = terrenoFace(e, AW, 0); ok(t.virada, 'entrou virado'); ok(tem(e, t, 'Land') && !tem(e, t, 'Creature'), 'terreno'); igual(M.dadoDe(e, t).n, 'Akoum Teeth', 'nome do verso'); ok(!naMaoN(e).includes(AW));
  const f = cena({ campo: [[0, AW, { obj: { face: 0 } }]], mao: [[0, BO], A] }); f.vCamada = (f.vCamada || 0) + 1; ok(podeConjurar(f, BO), 'desvirado paga {R}'); const g = cena({ campo: [[0, AW, { virada: true, obj: { face: 0 } }]], mao: [[0, BO], A] }); g.vCamada = (g.vCamada || 0) + 1; ok(!podeConjurar(g, BO), 'virado não');
  const h = cena({ campo: [[0, AW, { obj: { face: 0 } }]], mao: [[0, 'Giant Growth'], A] }); h.vCamada = (h.vCamada || 0) + 1; ok(!podeConjurar(h, 'Giant Growth'), 'não dá {G}');
});
prova('Akoum Warrior', 'a frente (criatura) não pode ser jogada como terreno: só a face 0 (o verso) é oferecida como jogada de terreno', () => {
  const e = cena({ campo: [], mao: [[0, AW], A] }); e.turno.feito = false; e.perg = null; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'terreno' && e.objs[o.id].n === AW); igual(ops.map((o: any) => o.face), [0]);
});

// ───────── Expanded Anatomy: {3} feitiço Lição; ponha dois marcadores +1/+1 em criatura alvo; ela ganha vigilância até o fim do turno.
const EA = 'Expanded Anatomy';
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
prova('Expanded Anatomy', '{3} feitiço Lição: com 3 manas conjura, com 2 não; sem criatura em campo não pode ser conjurada (precisa de alvo)', () => {
  ok(!podeConjurar(cena({ campo: [[0, GB], ...T(2, WA)], mao: [[0, EA], A] }), EA), '2 manas'); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, EA], A] }), EA), 'sem criatura alvo'); ok(podeConjurar(cena({ campo: [[0, GB], ...T(3, WA)], mao: [[0, EA], A] }), EA));
  const e = cena({ campo: [[0, GB], ...T(3, WA)], mao: [[0, EA], A] }); joga(e, EA); const c = e.objs[e.jogs[0].zonas.cemiterio.find((i: number) => e.objs[i].n === EA)]; ok(tem(e, c, 'Sorcery') && tem(e, c, 'Lesson'), 'Feitiço — Lição'); ok(cemit(e).includes(EA));
});
prova('Expanded Anatomy', 'dois marcadores +1/+1 (Urso 2/2 → 4/4) e vigilância até o fim do turno: ataca sem virar; no turno seguinte não tem mais vigilância mas os marcadores ficam', () => {
  const e = cena({ campo: [[0, GB], ...T(3, WA)], mao: [[0, EA], A] }); ok(!kw(e, objN(e, 0, GB), 'vigilancia')); joga(e, EA); const o = objN(e, 0, GB); igual(mais1(o), 2, 'dois marcadores'); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'vigilancia'), 'vigilância');
  ataca(e, [GB]); igual(vida(e, 1), 36, '4 de dano'); ok(!objN(e, 0, GB).virada, 'atacou sem virar'); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, GB), 'vigilancia'), 'acabou'); igual(pt(e, objN(e, 0, GB)), [4, 4], 'marcadores ficam');
});
prova('Expanded Anatomy', 'alvo qualquer criatura (também a do oponente, com a escolha entre as duas); duas Lições dão quatro marcadores', () => {
  const e = cena({ campo: [[0, GB], [1, HG], ...T(3, WA)], mao: [[0, EA], A] }); joga(e, EA, alvoN(e, HG, 1)); igual(mais1(objN(e, 1, HG)), 2, 'Hill Giant dele'); igual(mais1(objN(e, 0, GB)), 0); ok(kw(e, objN(e, 1, HG), 'vigilancia'));
  const f = cena({ campo: [[0, GB], ...T(6, WA)], mao: [[0, EA], A] }); f.por(0, EA, { zona: 'mao' }); joga(f, EA); joga(f, EA); igual(mais1(objN(f, 0, GB)), 4); igual(pt(f, objN(f, 0, GB)), [6, 6]);
});

// ───────── Madcap Skills: {1}{R} Aura; Encante criatura; a encantada recebe +3/+0 e tem ameaçar.
const MS = 'Madcap Skills';
prova('Madcap Skills', '{1}{R} Aura que encanta criatura: Urso vira 5/2 com ameaçar; sem {R} ou sem criatura não conjura', () => {
  ok(!podeConjurar(cena({ campo: [[0, GB], ...T(2, WA)], mao: [[0, MS], A] }), MS), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA]], mao: [[0, MS], A] }), MS), 'sem criatura'); ok(!podeConjurar(cena({ campo: [[0, GB], [0, MT]], mao: [[0, MS], A] }), MS), '1 mana');
  const e = cena({ campo: [[0, GB], [0, MT], [0, WA]], mao: [[0, MS], A] }); joga(e, MS); const a = objN(e, 0, MS); ok(tem(e, a, 'Aura') && tem(e, a, 'Enchantment'), 'Aura encantamento'); const g = objN(e, 0, GB); igual(pt(e, g), [5, 2], '+3/+0'); ok(kw(e, g, 'ameaca'), 'ameaçar'); igual(cor(e, a), 'R');
});
const bloqueiaCom = (e: any, ...nomes: string[]) => (p: any) => { if (p.tipo !== 'bloquear') return -1; const i = p.ops.findIndex((o: any) => o.a === 'bloquear' && nomes.includes(e.objs[o.id].n) && !(p.ja || []).includes(o.id)); const feito = nomes.every(n => (e.blocosFeitos || []).includes(n)); return i >= 0 && !feito ? (e.blocosFeitos = [...(e.blocosFeitos || []), e.objs[p.ops[i].id].n], i) : p.ops.findIndex((o: any) => o.a === 'pronto'); };
prova('Madcap Skills', 'ameaçar de verdade: sem a Aura um Hill Giant sozinho bloqueia o Urso; com ela um bloqueador só não vale (apanho 5); dois bloqueadores (Hill Giant + Serra Angel) valem e o Urso 5/2 morre', () => {
  const sem = cena({ campo: [[0, GB], [1, HG]], mao: [A] }); ate(sem, 'atacar'); atacaCom(sem, objN(sem, 0, GB)); fecha(sem, 'atacar'); andaAte(sem, 'principal2', bloqueiaCom(sem, HG)); igual(vida(sem, 1), 40, 'controle: bloqueou');
  const e = cena({ campo: [[0, GB], [0, MT], [0, WA], [1, HG]], mao: [[0, MS], A] }); joga(e, MS); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueiaCom(e, HG)); igual(vida(e, 1), 35, 'um bloqueador só não segura o ameaçar: 5 de dano');
  const f = cena({ campo: [[0, GB], [0, MT], [0, WA], [1, HG], [1, SA]], mao: [[0, MS], A] }); joga(f, MS); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2', bloqueiaCom(f, HG, SA)); igual(vida(f, 1), 40, 'dois bloqueadores seguram'); ok(!noCampo(f, 0).includes(GB), 'o Urso 5/2 morreu'); ok(cemit(f).includes(MS), 'a Aura foi ao cemitério com ele');
});
prova('Madcap Skills', 'pode encantar a criatura do oponente (ele ganha +3/+0 e ameaçar; a minha não); se a encantada morre (Bolt no Urso 5/2) a Aura vai ao cemitério', () => {
  const e = cena({ campo: [[0, GB], [1, HG], [0, MT], [0, WA]], mao: [[0, MS], A] }); joga(e, MS, alvoN(e, HG, 1)); igual(pt(e, objN(e, 1, HG)), [6, 3]); ok(kw(e, objN(e, 1, HG), 'ameaca')); igual(pt(e, objN(e, 0, GB)), [2, 2], 'meu Urso não'); ok(!kw(e, objN(e, 0, GB), 'ameaca'));
  const f = cena({ campo: [[0, GB], [0, MT], [0, MT], [0, MT], [0, WA]], mao: [[0, MS], [0, BO], A] }); joga(f, MS); joga(f, BO, alvoN(f, GB, 0)); ok(!noCampo(f, 0).includes(GB), 'Urso morreu'); ok(cemit(f).includes(MS) && !noCampo(f, 0).includes(MS), 'Aura no cemitério');
});

// ───────── Fire // Ice: Fire {1}{R} instantâneo: 2 de dano divididos como quiser entre um ou dois alvos. Ice {1}{U}: vire permanente alvo; compre uma carta.
const FI = 'Fire';
const dano = (o: any) => o.dano || 0;
const faces = (e: any) => { e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === FI).map((o: any) => o.face).sort(); };
/** alvos em ordem: [nome, ctrl] ou jogador (número); quando acaba, 'pronto' */
const miraFire = (e: any, ...alvos: ([string, number] | number)[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; const a = alvos[k++]; if (a === undefined) return p.ops.findIndex((o: any) => o.a === 'pronto'); return typeof a === 'number' ? p.ops.findIndex((o: any) => o.jog === a) : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === a[0] && e.objs[o.o].ctrl === a[1]); }; };
const fire = (e: any, f: (p: any) => number) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === FI && o.face === 'esq'); resolveTudo(e, f); };
const ice = (e: any, f: (p: any) => number) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === FI && o.face === 0); resolveTudo(e, f); };
prova('Fire', 'metades pelo custo: Montanha + Wastes só oferecem Fire ({1}{R}); Ilha + Wastes só Ice ({1}{U}); as duas cores oferecem as duas; uma mana só nenhuma; as duas são instantâneos', () => {
  igual(faces(cena({ campo: [[0, MT], [0, WA], [1, GB]], mao: [[0, FI], A] })), ['esq'], 'só Fire'); igual(faces(cena({ campo: [[0, IS], [0, WA], [1, GB]], mao: [[0, FI], A] })), [0], 'só Ice'); igual(faces(cena({ campo: [[0, IS], [0, MT], [1, GB]], mao: [[0, FI], A] })), [0, 'esq'], 'as duas');
  ok(!podeConjurar(cena({ campo: [[0, MT], [1, GB]], mao: [[0, FI], A] }), FI), 'uma mana'); ok(!podeConjurar(cena({ campo: [[0, WA], [0, WA], [1, GB]], mao: [[0, FI], A] }), FI), 'sem cor');
  const e = cena({ campo: [[0, IS], [0, MT], [1, GB]], mao: [[0, FI], A] }); const o = e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === FI)]; ok(tem(e, o, 'Instant'), 'instantâneo');
});
prova('Fire', 'Fire com um alvo: os 2 de dano vão todos nele — mata o Urso 2/2; o Hill Giant 3/3 sobrevive com 2 de dano', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [1, GB], [1, HG]], mao: [[0, FI], A] }); fire(e, miraFire(e, ['Grizzly Bears', 1])); ok(!noCampo(e, 1).includes(GB), 'Urso morreu'); ok(cemit(e, 1).includes(GB)); ok(cemit(e).includes(FI), 'Fire no meu cemitério');
  const f = cena({ campo: [[0, MT], [0, WA], [1, HG]], mao: [[0, FI], A] }); fire(f, miraFire(f, ['Hill Giant', 1])); igual(dano(objN(f, 1, HG)), 2, 'Giant com 2'); ok(noCampo(f, 1).includes(HG), 'vivo');
});
prova('Fire', 'Fire com um alvo jogador: 2 de dano (40 → 38); em mim mesmo também (40 → 38)', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [1, GB]], mao: [[0, FI], A] }); fire(e, miraFire(e, 1)); igual(vida(e, 1), 38); igual(vida(e, 0), 40);
  const f = cena({ campo: [[0, MT], [0, WA], [1, GB]], mao: [[0, FI], A] }); fire(f, miraFire(f, 0)); igual(vida(f, 0), 38);
});
prova('Fire', 'Fire com dois alvos: 1 de dano em cada (dois Ursos 2/2 sobrevivem com 1; criatura + jogador: 1 e 39); mais de dois alvos não é oferecido', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [1, GB], [1, HG]], mao: [[0, FI], A] }); fire(e, miraFire(e, ['Grizzly Bears', 1], ['Hill Giant', 1])); igual(dano(objN(e, 1, GB)), 1); igual(dano(objN(e, 1, HG)), 1); ok(noCampo(e, 1).includes(GB), 'Urso vivo com 1');
  const f = cena({ campo: [[0, MT], [0, WA], [1, GB]], mao: [[0, FI], A] }); fire(f, miraFire(f, ['Grizzly Bears', 1], 1)); igual(dano(objN(f, 1, GB)), 1); igual(vida(f, 1), 39);
  const g = cena({ campo: [[0, MT], [0, WA], [1, GB], [1, HG], [1, SA]], mao: [[0, FI], A] }); let escolhas = 0; fire(g, (p: any) => { if (p.tipo === 'alvo') { escolhas++; if (escolhas === 3) throw new Error('terceiro alvo foi oferecido'); const a = [['Grizzly Bears', 1], ['Hill Giant', 1]][escolhas - 1]; return p.ops.findIndex((o: any) => o.o !== undefined && g.objs[o.o].n === a[0]); } return -1; });
  ok(escolhas <= 2, 'no máximo dois alvos: ' + escolhas);
});
prova('Fire', 'Ice: vira a permanente alvo (a Hill Giant do oponente, ou meu terreno) e compro uma carta', () => {
  const e = cena({ campo: [[0, IS], [0, WA], [1, HG]], mao: [[0, FI], A] }); const m0 = mao(e); ice(e, miraFire(e, ['Hill Giant', 1])); ok(objN(e, 1, HG).virada, 'virou'); igual(mao(e), m0 - 1 + 1, 'saiu Ice, comprei uma'); ok(cemit(e).includes(FI), 'no cemitério');
  const f = cena({ campo: [[0, IS], [0, WA], [1, HG], [1, PL]], mao: [[0, FI], A] }); ice(f, miraFire(f, ['Plains', 1])); ok(objN(f, 1, PL).virada, 'terreno dele virou'); ok(!objN(f, 1, HG).virada);
  const g = cena({ campo: [[0, IS], [0, WA], [1, HG, { virada: true }]], mao: [[0, FI], A] }); const n0 = mao(g); ice(g, miraFire(g, ['Hill Giant', 1])); ok(objN(g, 1, HG).virada, 'já virada continua virada'); igual(mao(g), n0, 'e compro mesmo assim (−1 Ice +1)');
});
prova('Fire', 'instantâneo de verdade: no turno do oponente (com a pilha vazia, sem ser minha principal) ainda posso conjurar Fire e ela mata o Urso dele', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [1, GB]], mao: [[0, FI], A] }); passarAteFim(e); ok(e.turno.ativo === 1, 'turno dele'); ok(podeConjurarAgora(e, FI, 0), 'Fire é oferecida no turno dele');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === FI && o.face === 'esq'); resolveTudo(e, miraFire(e, ['Grizzly Bears', 1])); ok(!noCampo(e, 1).includes(GB), 'Urso morreu no turno dele');
});

// ───────── Mascot Exhibition: {7} feitiço Lição; crio três fichas: 2/1 branca e preta Inkling voadora, 3/2 vermelha e branca Espírito, 4/4 azul e vermelha Elemental.
const ME = 'Mascot Exhibition';
const doTipo = (e: any, sub: string) => fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes(sub));
prova('Mascot Exhibition', '{7} feitiço Lição: com 7 manas conjura, com 6 não; vai ao cemitério', () => {
  ok(!podeConjurar(cena({ campo: T(6, WA), mao: [[0, ME], A] }), ME), '6 manas'); const e = cena({ campo: T(7, WA), mao: [[0, ME], A] }); ok(podeConjurar(e, ME)); joga(e, ME); ok(cemit(e).includes(ME));
  const o = e.objs[e.jogs[0].zonas.cemiterio.find((i: number) => e.objs[i].n === ME)]; ok(tem(e, o, 'Sorcery') && tem(e, o, 'Lesson'), 'Feitiço — Lição'); igual(M.dadoDe(e, o).vm, 7);
});
prova('Mascot Exhibition', 'três fichas minhas: Inkling 2/1 branca e preta com voar; Espírito 3/2 vermelha e branca; Elemental 4/4 azul e vermelha (só o Inkling voa); nada para o oponente', () => {
  const e = cena({ campo: T(7, WA), mao: [[0, ME], A] }); joga(e, ME); igual(fichas(e).length, 3, 'três fichas'); igual(fichas(e, 1).length, 0, 'nenhuma dele');
  const ink = doTipo(e, 'Inkling')[0], esp = doTipo(e, 'Spirit')[0], ele = doTipo(e, 'Elemental')[0]; ok(ink && esp && ele, 'os três tipos');
  igual(pt(e, ink), [2, 1]); igual(pt(e, esp), [3, 2]); igual(pt(e, ele), [4, 4]); for (const t of [ink, esp, ele]) ok(tem(e, t, 'Creature'), 'criatura');
  ok([...cor(e, ink)].sort().join('') === 'BW' || cor(e, ink).split(',').sort().join('') === 'B,W', 'Inkling branca e preta: ' + cor(e, ink)); ok(cor(e, esp).includes('R') && cor(e, esp).includes('W') && cor(e, esp).length <= 3, 'Espírito vermelha e branca: ' + cor(e, esp)); ok(cor(e, ele).includes('U') && cor(e, ele).includes('R'), 'Elemental azul e vermelha: ' + cor(e, ele));
  ok(kw(e, ink, 'voar'), 'Inkling voa'); ok(!kw(e, esp, 'voar') && !kw(e, ele, 'voar'), 'só ele voa');
});
prova('Mascot Exhibition', 'as fichas ficam em campo e lutam: sem enjoo (mexendo no doente) atacam juntas e causam 2 + 3 + 4 = 9 (40 → 31)', () => {
  const e = cena({ campo: T(7, WA), mao: [[0, ME], A] }); joga(e, ME); for (const f of fichas(e)) f.doente = false; ate(e, 'atacar'); for (const f of fichas(e)) atacaCom(e, f); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 31);
});

// ───────── Dwarven Shortsword: {3}{W} Equipamento; ao entrar, crio ficha Anão 2/2 vermelha e anexo a ela; equipada +1/+2; Equipar {2}.
const DS = 'Dwarven Shortsword';
const anexoDe = (e: any, o: any) => { const x = e.campo.map((id: number) => e.objs[id]).find((p: any) => p.anexo?.id === o.id); return x; };
prova('Dwarven Shortsword', '{3}{W} Equipamento: precisa de {W} e 4 manas; ao entrar cria Anão vermelho 2/2 ficha e anexa nele (vira 3/4)', () => {
  ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, DS], A] }), DS), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, DS], A] }), DS), '3 manas');
  const e = cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, DS], A] }); joga(e, DS); const s = objN(e, 0, DS); ok(tem(e, s, 'Artifact') && tem(e, s, 'Equipment'), 'Artefato Equipamento'); const f = fichas(e); igual(f.length, 1, 'uma ficha'); ok(tem(e, f[0], 'Dwarf'), 'Anão'); igual(cor(e, f[0]), 'R', 'vermelha');
  igual(s.anexo?.id, f[0].id, 'anexada à ficha'); igual(pt(e, f[0]), [3, 4], '2/2 + 1/+2');
});
prova('Dwarven Shortsword', 'Equipar {2}: troca para o meu Urso (Urso 3/4, a ficha volta a 2/2) — só criatura minha; sem {2} não oferece', () => {
  const e = cena({ campo: [[0, PL], ...T(3, WA), [0, GB]], mao: [[0, DS], A] }); joga(e, DS); const f = fichas(e)[0]; igual(pt(e, f), [3, 4]); for (const o of e.campo.map((i: number) => e.objs[i])) o.virada = false;
  ok(!ofertaAtiv(cena({ campo: [[0, DS, { virada: false }], [0, GB]], mao: [A] }), DS), 'sem mana não equipa'); 
  virar(e, DS, 0, alvoN(e, GB, 0)); igual(objN(e, 0, DS).anexo?.id, objN(e, 0, GB).id, 'no Urso'); igual(pt(e, objN(e, 0, GB)), [3, 4]); igual(pt(e, f), [2, 2], 'a ficha voltou a 2/2');
});
prova('Dwarven Shortsword', 'Equipar só alcança criaturas minhas (a do oponente não é alvo) e dá +1/+2 ao Urso; só como feitiço (não é oferecido no turno do oponente)', () => {
  const e = cena({ campo: [[0, DS], [0, GB], [1, HG], ...T(2, WA)], mao: [A] }); const vistos: string[] = []; virar(e, DS, 0, (p: any) => { if (p.tipo === 'alvo') for (const o of p.ops) if (o.o !== undefined) vistos.push(e.objs[o.o].n + ':' + e.objs[o.o].ctrl); return -1; });
  ok(!vistos.some(v => v.endsWith(':1')), 'só minhas: ' + vistos); igual(pt(e, objN(e, 1, HG)), [3, 3]); igual(pt(e, objN(e, 0, GB)), [3, 4]);
  const f = cena({ campo: [[0, DS], [0, GB], ...T(2, WA)], mao: [A] }); passarAteFim(f); ok(!M.opcoesPrioridade(f, 0).some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DS), 'não equipa no turno dele');
});

// ───────── Galadhrim Bow: {2}{G} Equipamento com lampejo; ao entrar anexo a criatura alvo minha e a desvirou; equipada +1/+2 e alcance; Equipar {2}.
const GBW = 'Galadhrim Bow';
prova('Galadhrim Bow', '{2}{G} Equipamento com lampejo: precisa de {G}; no meu turno ao entrar anexa à criatura alvo minha (Urso 3/4 com alcance) e a desvira', () => {
  ok(!podeConjurar(cena({ campo: [[0, GB], ...T(3, WA)], mao: [[0, GBW], A] }), GBW), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, WA]], mao: [[0, GBW], A] }), GBW), '2 manas');
  const e = cena({ campo: [[0, FO], ...T(2, WA), [0, GB, { virada: true }]], mao: [[0, GBW], A] }); const b0 = e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === GBW)]; ok(tem(e, b0, 'Equipment') && tem(e, b0, 'Artifact') && kw(e, b0, 'lampejo'), 'Equipamento com lampejo');
  ok(!kw(e, objN(e, 0, GB), 'alcance')); joga(e, GBW); const o = objN(e, 0, GBW); igual(o.anexo?.id, objN(e, 0, GB).id, 'anexado'); igual(pt(e, objN(e, 0, GB)), [3, 4]); ok(kw(e, objN(e, 0, GB), 'alcance'), 'alcance'); ok(!objN(e, 0, GB).virada, 'desvirou');
});
prova('Galadhrim Bow', 'o alvo é só criatura MINHA (a do oponente não é oferecida); com duas minhas escolho a Serra Angel; sem criatura minha entra sem anexar', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA), [0, GB], [0, SA], [1, HG]], mao: [[0, GBW], A] }); const vistos: string[] = []; joga(e, GBW, (p: any) => { if (p.tipo === 'alvo') { for (const o of p.ops) if (o.o !== undefined) vistos.push(e.objs[o.o].n + ':' + e.objs[o.o].ctrl); return alvoN(e, SA, 0)(p); } return -1; });
  ok(vistos.length >= 2 && !vistos.some(v => v.endsWith(':1')), 'só minhas: ' + vistos); igual(objN(e, 0, GBW).anexo?.id, objN(e, 0, SA).id); igual(pt(e, objN(e, 0, SA)), [5, 6]); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  const f = cena({ campo: [[0, FO], ...T(2, WA), [1, HG]], mao: [[0, GBW], A] }); joga(f, GBW); ok(noCampo(f, 0).includes(GBW), 'entrou'); ok(!objN(f, 0, GBW).anexo, 'sem anexar'); igual(pt(f, objN(f, 1, HG)), [3, 3]);
});
prova('Galadhrim Bow', 'lampejo: posso conjurar no turno do oponente (para desvirar a criatura que bloqueia/ataca) mas o Equipar {2} só no meu turno', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA), [0, GB, { virada: true }]], mao: [[0, GBW], A] }); passarAteFim(e); ok(podeConjurarAgora(e, GBW, 0), 'lampejo no turno dele');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GBW); resolveTudo(e); igual(objN(e, 0, GBW).anexo?.id, objN(e, 0, GB).id, 'anexou no turno dele'); ok(!objN(e, 0, GB).virada, 'desvirou');
  ok(!M.opcoesPrioridade(e, 0).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === GBW), 'Equipar não é oferecido no turno dele');
});
prova('Galadhrim Bow', 'Equipar {2}: passa o Arco para o outro Urso (alcance e +1/+2 mudam de criatura)', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA), [0, GB], [0, SA]], mao: [[0, GBW], A] }); joga(e, GBW, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [3, 4]); e.jogs[0].zonas.mao.length = 0; for (const o of e.campo.map((i: number) => e.objs[i])) o.virada = false;
  virar(e, GBW, 0, alvoN(e, SA, 0)); igual(objN(e, 0, GBW).anexo?.id, objN(e, 0, SA).id); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(pt(e, objN(e, 0, SA)), [5, 6]); ok(!kw(e, objN(e, 0, GB), 'alcance'));
});

// ───────── Colossal Dreadmask: {4}{G}{G} Equipamento; arma viva (Germe 0/0 preto Phyrexiano anexado); equipada +6/+6 e atropelar; Equipar {3}{G}{G}.
const CD = 'Colossal Dreadmask';
prova('Colossal Dreadmask', '{4}{G}{G}: precisa de {G}{G} e seis manas; arma viva: ficha Germe preta Phyrexiana 0/0 já equipada → 6/6 com atropelar', () => {
  ok(!podeConjurar(cena({ campo: [[0, FO], ...T(5, WA)], mao: [[0, CD], A] }), CD), 'só um {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, CD], A] }), CD), '5 manas');
  const e = cena({ campo: [[0, FO], [0, FO], ...T(4, WA)], mao: [[0, CD], A] }); joga(e, CD); const m = objN(e, 0, CD); ok(tem(e, m, 'Artifact') && tem(e, m, 'Equipment'), 'Artefato Equipamento'); const f = fichas(e); igual(f.length, 1, 'um Germe'); ok(tem(e, f[0], 'Phyrexian') && tem(e, f[0], 'Germ'), 'Germe Phyrexiano'); igual(cor(e, f[0]), 'B', 'preto');
  igual(m.anexo?.id, f[0].id, 'anexada'); igual(pt(e, f[0]), [6, 6]); ok(kw(e, f[0], 'atropelar'), 'atropelar');
});
prova('Colossal Dreadmask', 'o Germe 6/6 atropelar ataca (recém-criado: tiro o enjoo) contra o Urso bloqueando: 6 − 2 = 4 de dano no jogador', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(4, WA), [1, GB]], mao: [[0, CD], A] }); joga(e, CD); const g = fichas(e)[0]; g.doente = false; ate(e, 'atacar'); atacaCom(e, g); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  igual(vida(e, 1), 36, '6 − 2'); ok(!noCampo(e, 1).includes(GB), 'Urso morreu');
});
prova('Colossal Dreadmask', 'Equipar {3}{G}{G}: passa a Máscara ao Urso (8/8 atropelar) e o Germe 0/0 morre; sem 5 manas com {G}{G} não é oferecido', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(4, WA), [0, GB]], mao: [[0, CD], A] }); joga(e, CD); const g = fichas(e)[0]; for (const o of e.campo.map((i: number) => e.objs[i])) o.virada = false; e.jogs[0].zonas.mao.length = 0;
  ok(!ofertaAtiv(cena({ campo: [[0, CD], [0, GB], [0, FO], ...T(4, WA)], mao: [A] }), CD), 'só um {G}: não equipa'); ok(!ofertaAtiv(cena({ campo: [[0, CD], [0, GB], [0, FO], [0, FO], ...T(2, WA)], mao: [A] }), CD), '4 manas: não equipa');
  virar(e, CD, 0, alvoN(e, GB, 0)); igual(objN(e, 0, CD).anexo?.id, objN(e, 0, GB).id); igual(pt(e, objN(e, 0, GB)), [8, 8]); ok(kw(e, objN(e, 0, GB), 'atropelar')); ok(!noCampo(e, 0).includes('Phyrexian Germ Token') && fichas(e).length === 0, 'o Germe morreu: ' + noCampo(e, 0)); void g;
});

// ───────── Rocketeer Boostbuggy: {R}{G} Veículo 3/2; ao atacar crio um Tesouro; Exaustão — {3}: vira criatura artefato (permanente) e ganha um marcador +1/+1 (uma vez só); Tripular 1.
const RB = 'Rocketeer Boostbuggy';
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const tripula = (e: any, v: string, quem: string) => { e.perg = null; ativa(e, v); resolveTudo(e, pega(e, quem)); };
const ativas = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length : 0; };
prova('Rocketeer Boostbuggy', '{R}{G} Veículo artefato 3/2 vermelho e verde: precisa das duas cores; parado não é criatura', () => {
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA]], mao: [[0, RB], A] }), RB), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, WA]], mao: [[0, RB], A] }), RB), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, RB], A] }), RB), '1 mana');
  const e = cena({ campo: [[0, MT], [0, FO]], mao: [[0, RB], A] }); ok(podeConjurar(e, RB)); joga(e, RB); const o = objN(e, 0, RB); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle'), 'Artefato Veículo'); ok(!tem(e, o, 'Creature'), 'não é criatura'); ok(cor(e, o).includes('R') && cor(e, o).includes('G')); igual(M.dadoDe(e, o).vm, 2);
});
prova('Rocketeer Boostbuggy', 'Tripular 1: o Urso (poder 2) vira e ela vira criatura 3/2 até o fim do turno; Ornithopter (poder 0), criatura virada ou ninguém não tripulam', () => {
  const e = cena({ campo: [[0, RB], [0, GB]], mao: [A] }); tripula(e, RB, GB); const r = objN(e, 0, RB); ok(tem(e, r, 'Creature') && tem(e, r, 'Artifact'), 'criatura artefato'); igual(pt(e, r), [3, 2]); ok(objN(e, 0, GB).virada, 'o Urso virou'); andaAte(e, 'manutencao'); ok(!tem(e, objN(e, 0, RB), 'Creature'), 'volta a Veículo no fim do turno');
  ok(!ofertaAtiv(cena({ campo: [[0, RB], [0, 'Ornithopter']] }), RB), 'poder 0 não tripula'); ok(!ofertaAtiv(cena({ campo: [[0, RB]], mao: [A] }), RB), 'sem criatura'); ok(!ofertaAtiv(cena({ campo: [[0, RB], [0, GB, { virada: true }]], mao: [A] }), RB), 'virada não tripula');
});
prova('Rocketeer Boostbuggy', 'ao atacar crio um Tesouro (ficha artefato Tesouro: {T}, sacrifique: uma mana de qualquer cor) — um por ataque, e o dano de 3 passa (40 → 37)', () => {
  const e = cena({ campo: [[0, RB, { doente: false }], [0, GB]], mao: [[0, BR], A] }); tripula(e, RB, GB); igual(fichas(e).length, 0, 'sem ficha antes'); ate(e, 'atacar'); atacaCom(e, objN(e, 0, RB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  const f = fichas(e); igual(f.length, 1, 'um Tesouro'); ok(tem(e, f[0], 'Treasure') && tem(e, f[0], 'Artifact'), 'Tesouro'); igual(vida(e, 1), 37, '3 de dano');
  ok(podeConjurarAgora(e, BR, 0), 'o Tesouro paga {U} (qualquer cor)'); joga(e, BR); ok(cemit(e).includes(BR), 'Brainstorm resolveu'); igual(fichas(e).length, 0, 'o Tesouro foi sacrificado');
});
prova('Rocketeer Boostbuggy', 'Exaustão {3}: vira criatura artefato PERMANENTE com marcador +1/+1 (4/3), sem tripular: no turno seguinte continua criatura; só uma vez (a segunda não é oferecida mesmo com mana)', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, RB], ...T(2, WA)], mao: [A] }), RB), 'com 2 manas não'); const e = cena({ campo: [[0, RB], ...T(6, WA)], mao: [A] }); igual(ativas(e, RB), 1, 'só a exaustão (sem criatura para tripular)'); e.perg = null; M.avancar(e); ativa(e, RB); resolveTudo(e);
  const r = objN(e, 0, RB); ok(tem(e, r, 'Creature') && tem(e, r, 'Artifact'), 'criatura artefato'); igual((r.marc as any)['+1/+1'], 1, 'marcador'); igual(pt(e, r), [4, 3]); igual(ativas(e, RB), 0, 'exaustão usada: não repete (4 manas sobraram)');
  andaAte(e, 'manutencao'); ok(tem(e, objN(e, 0, RB), 'Creature'), 'passa o turno e continua criatura'); igual(pt(e, objN(e, 0, RB)), [4, 3]);
});
prova('Rocketeer Boostbuggy', 'depois da Exaustão ela ataca sem tripular (criatura de verdade) e ainda cria o Tesouro; sem Exaustão e sem tripulante não ataca', () => {
  const e = cena({ campo: [[0, RB, { doente: false }], ...T(3, WA)], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, RB); resolveTudo(e); for (const o of e.campo.map((i: number) => e.objs[i])) o.virada = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, RB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(vida(e, 1), 36, '4 de dano'); igual(fichas(e).length, 1, 'Tesouro');
  const f = cena({ campo: [[0, RB, { doente: false }]], mao: [A] }); f.perg = null; M.avancar(f); ok(!f.perg || !f.perg.ops.some((o: any) => o.a === 'atacar'), 'Veículo sem tripular não ataca');
});

// ───────── Planeswalkers: ajudantes
const pw = (n: string, l: number, j = 0) => [j, n, { obj: { marc: { loyalty: l } } }];
const lealdade = (e: any, n: string, j = 0) => objN(e, j, n).marc.loyalty;
const habil = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const ativas2 = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length : 0; };
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;

// ───────── Liliana, Death Mage: {4}{B}{B} planeswalker lendário (lealdade 4). +1: devolva até uma criatura alvo do meu cemitério à mão. −3: destrua criatura alvo; o controlador perde 2 de vida. −7: oponente alvo perde 2 de vida por criatura no cemitério dele.
const LI = 'Liliana, Death Mage';
const liliana = (extra: any[] = [], l = 4) => cena({ campo: [pw(LI, l), ...extra], mao: [A] });
prova('Liliana, Death Mage', '{4}{B}{B} planeswalker lendário (Liliana), lealdade 4; sem {B}{B} ou com 5 manas não conjura', () => {
  ok(!podeConjurar(cena({ campo: [[0, SW], ...T(5, WA)], mao: [[0, LI], A] }), LI), 'só um {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW], ...T(3, WA)], mao: [[0, LI], A] }), LI), '5 manas');
  const e = cena({ campo: [[0, SW], [0, SW], ...T(4, WA)], mao: [[0, LI], A] }); ok(podeConjurar(e, LI)); joga(e, LI); const o = objN(e, 0, LI); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Liliana'), 'Liliana lendária'); igual(o.marc.loyalty, 4, 'lealdade 4'); igual(M.dadoDe(e, o).vm, 6);
});
prova('Liliana, Death Mage', '+1: devolvo a criatura do meu cemitério (Hill Giant) à mão — Bolt no cemitério não é opção, nem a criatura do oponente; lealdade 5', () => {
  const e = liliana(); cem(e, HG); cem(e, BO); cem(e, SA, 1); const vistas: string[] = []; const m0 = mao(e); habil(e, LI, 0, (p: any) => { if (p.tipo === 'alvo') { for (const o of p.ops) if (o.o !== undefined) vistas.push(e.objs[o.o].n + ':' + e.objs[o.o].ctrl); return alvoN(e, HG, 0)(p); } return -1; });
  igual(lealdade(e, LI), 5, '4 + 1'); ok(naMaoN(e).includes(HG) && !cemit(e).includes(HG), 'Giant voltou à mão'); igual(mao(e), m0 + 1); ok(cemit(e).includes(BO), 'Bolt ficou'); ok(cemit(e, 1).includes(SA), 'a do oponente ficou'); ok(vistas.includes(HG + ':0') && !vistas.some(v => v === BO + ':0' || v.endsWith(':1')), 'só criatura minha: ' + vistas);
});
prova('Liliana, Death Mage', '+1 "até uma": sem criatura no cemitério (só Bolt) a habilidade ainda vale e a lealdade sobe a 5; posso recusar com criatura lá (nada volta)', () => {
  const e = liliana(); cem(e, BO); const m0 = mao(e); habil(e, LI, 0); igual(lealdade(e, LI), 5); igual(mao(e), m0, 'nada voltou');
  const f = liliana(); cem(f, HG); habil(f, LI, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(lealdade(f, LI), 5); ok(cemit(f).includes(HG), 'Giant continua no cemitério');
});
prova('Liliana, Death Mage', '−3: destrói criatura alvo e o controlador dela perde 2 de vida — a do oponente (40 → 38) ou a minha (eu perco 2); lealdade 1', () => {
  const e = liliana([[1, HG]]); habil(e, LI, 1, alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG) && cemit(e, 1).includes(HG), 'destruída'); igual(vida(e, 1), 38, 'dono perde 2'); igual(vida(e, 0), 40); igual(lealdade(e, LI), 1, '4 − 3');
  const f = liliana([[0, GB], [1, HG]]); habil(f, LI, 1, alvoN(f, GB, 0)); ok(!noCampo(f, 0).includes(GB), 'meu Urso destruído'); igual(vida(f, 0), 38, 'EU perco 2: sou o controlador'); igual(vida(f, 1), 40);
});
prova('Liliana, Death Mage', '−3 com lealdade 2 não é oferecido (só +1); −7 só com lealdade 7+; uma habilidade de lealdade por turno', () => {
  igual(ativas2(liliana([[1, HG]], 2), LI), 1, 'lealdade 2: só +1'); igual(ativas2(liliana([[1, HG]], 3), LI), 2, 'lealdade 3: +1 e −3'); igual(ativas2(liliana([[1, HG]], 6), LI), 2, 'lealdade 6: sem o −7'); igual(ativas2(liliana([[1, HG]], 7), LI), 3, 'lealdade 7: as três');
  const e = liliana([[1, HG]]); habil(e, LI, 0); igual(ativas2(e, LI), 0, 'já usou neste turno');
});
prova('Liliana, Death Mage', '−7: o oponente perde 2 de vida por criatura no cemitério DELE (3 criaturas + 1 feitiço, e uma criatura minha não conta: 40 → 34); lealdade 0 e ela morre', () => {
  const e = liliana([[1, HG]], 7); cem(e, HG, 1); cem(e, GB, 1); cem(e, SA, 1); cem(e, BO, 1); cem(e, GB, 0); habil(e, LI, 2, alvoJ(1)); igual(vida(e, 1), 34, '3 × 2'); igual(vida(e, 0), 40); ok(!noCampo(e, 0).includes(LI), 'lealdade 0: morreu'); ok(cemit(e).includes(LI));
  const f = liliana([[1, HG]], 7); habil(f, LI, 2, alvoJ(1)); igual(vida(f, 1), 40, 'cemitério dele sem criatura: nada');
});

// ───────── Jaya, Venerated Firemage: {4}{R} planeswalker lendário (lealdade 5). Se OUTRA fonte vermelha minha fosse causar dano a permanente ou jogador, causa esse dano +1. −2: 2 de dano a qualquer alvo.
const JA = 'Jaya, Venerated Firemage';
const jaya = (extra: any[] = [], mao2: any[] = []) => cena({ campo: [pw(JA, 5), ...extra], mao: [...mao2, A] });
prova('Jaya, Venerated Firemage', '{4}{R} planeswalker lendário (Jaya), lealdade 5; sem {R} ou com 4 manas não conjura', () => {
  ok(!podeConjurar(cena({ campo: T(5, WA), mao: [[0, JA], A] }), JA), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, JA], A] }), JA), '4 manas');
  const e = cena({ campo: [[0, MT], ...T(4, WA)], mao: [[0, JA], A] }); ok(podeConjurar(e, JA)); joga(e, JA); const o = objN(e, 0, JA); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Jaya'), 'Jaya lendária'); igual(o.marc.loyalty, 5); igual(cor(e, o), 'R');
});
prova('Jaya, Venerated Firemage', '−2: 2 de dano a qualquer alvo — NÃO 3: "outra" fonte exclui a própria Jaya (jogador 40 → 38; Urso 2/2 morre); lealdade 3', () => {
  const e = jaya([[1, GB]]); habil(e, JA, 0, alvoJ(1)); igual(vida(e, 1), 38, 'só 2'); igual(lealdade(e, JA), 3, '5 − 2'); ok(noCampo(e, 1).includes(GB));
  const f = jaya([[1, HG]]); habil(f, JA, 0, alvoN(f, HG, 1)); igual(dano(objN(f, 1, HG)), 2, 'Hill Giant com 2, não 3: vivo'); ok(noCampo(f, 1).includes(HG), 'sobreviveu (não deu 3)');
  const g = jaya([[1, GB]]); habil(g, JA, 0, alvoN(g, GB, 1)); ok(!noCampo(g, 1).includes(GB), 'Urso morreu');
  igual(ativas2(jaya([[1, GB]]), JA) > 0, true); const h = cena({ campo: [pw(JA, 1), [1, GB]], mao: [A] }); igual(ativas2(h, JA), 0, 'lealdade 1: sem −2');
});
prova('Jaya, Venerated Firemage', 'outra fonte vermelha minha: Lightning Bolt no jogador causa 4 (40 → 36) e no Hill Giant 3/3 mata com 4; sem Jaya causa 3', () => {
  const e = jaya([[0, MT]], [[0, BO]]); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 36, '3 + 1'); const f = cena({ campo: [[0, MT]], mao: [[0, BO], A] }); joga(f, BO, alvoJ(1)); igual(vida(f, 1), 37, 'controle: sem Jaya, 3');
  const g = jaya([[0, MT], [1, GB]], [[0, BO]]); joga(g, BO, alvoN(g, GB, 1)); ok(!noCampo(g, 1).includes(GB), 'Urso morreu'); const h = jaya([[0, MT], [1, HG]], [[0, BO]]); joga(h, BO, alvoN(h, HG, 1)); ok(!noCampo(h, 1).includes(HG), 'Hill Giant 3/3 morre: Bolt dá 4 (com Jaya, sem ela 3 já bastava)');
});
prova('Jaya, Venerated Firemage', '+1 no dano em combate: Hill Giant (vermelho) ataca causando 3 + 1 = 4 (40 → 36); Urso (verde) só 2; a criatura vermelha do OPONENTE não ganha o bônus', () => {
  const e = jaya([[0, HG, { doente: false }]]); ataca(e, [HG]); igual(vida(e, 1), 36, '3 + 1'); const f = jaya([[0, GB, { doente: false }]]); ataca(f, [GB]); igual(vida(f, 1), 38, 'verde: sem bônus');
});
prova('Jaya, Venerated Firemage', 'só fontes MINHAS: o Hill Giant vermelho do OPONENTE ataca e causa só 3 em mim (40 → 37), sem o +1; e ele não é afetado se a Jaya sai', () => {
  const e = jaya([[1, HG, { doente: false }]]); passarAteFim(e); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 0), 37, 'dano de 3, não 4');
});

// ───────── Chandra, Novice Pyromancer: {3}{R} planeswalker lendário (lealdade 5). +1: Elementais meus ganham +2/+0 até o fim do turno. −1: adicione {R}{R}. −2: 2 de dano a qualquer alvo.
const CN = 'Chandra, Novice Pyromancer';
const chandra = (extra: any[] = [], l = 5, mao2: any[] = []) => cena({ campo: [pw(CN, l), ...extra], mao: [...mao2, A] });
const elemental = (e: any, j = 0) => M.criarFicha(e, j, { pt: [2, 2], cores: 'R', tipos: ['Creature'], sub: ['Elemental'] } as any);
prova('Chandra, Novice Pyromancer', '{3}{R} planeswalker lendário (Chandra), lealdade 5; sem {R} ou com 3 manas não conjura', () => {
  ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, CN], A] }), CN), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, CN], A] }), CN), '3 manas');
  const e = cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, CN], A] }); ok(podeConjurar(e, CN)); joga(e, CN); const o = objN(e, 0, CN); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Chandra'), 'Chandra lendária'); igual(o.marc.loyalty, 5); igual(cor(e, o), 'R');
});
prova('Chandra, Novice Pyromancer', '+1: só Elementais MEUS ganham +2/+0 até o fim do turno (ficha Elemental 2/2 → 4/2; Urso, Elemental do oponente e o Giant não); lealdade 6; some no turno seguinte', () => {
  const e = chandra([[0, GB], [1, HG]]); const el = elemental(e, 0), ele2 = elemental(e, 1); habil(e, CN, 0); igual(lealdade(e, CN), 6); igual(pt(e, el), [4, 2], 'meu Elemental'); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(pt(e, ele2), [2, 2], 'o do oponente não'); igual(pt(e, objN(e, 1, HG)), [3, 3]);
  andaAte(e, 'manutencao'); igual(pt(e, el), [2, 2], 'acabou com o turno');
});
prova('Chandra, Novice Pyromancer', '+1 vale só para os Elementais que já existem quando resolve (611.2c): um Elemental que entra depois, no mesmo turno, fica 2/2', () => {
  const e = chandra(); habil(e, CN, 0); const tardio = elemental(e, 0); igual(pt(e, tardio), [2, 2]);
});
prova('Chandra, Novice Pyromancer', '+1 de verdade em combate: ficha Elemental 2/2 ataca com +2/+0 e causa 4 (40 → 36)', () => {
  const e = chandra(); const el = elemental(e, 0); el.doente = false; habil(e, CN, 0); ate(e, 'atacar'); atacaCom(e, el); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36);
});
prova('Chandra, Novice Pyromancer', '−1: adiciono {R}{R} — pago dois Lightning Bolts sem terreno (terceiro não); lealdade 4', () => {
  const e = chandra([], 5, [[0, BO], [0, BO], [0, BO]]); ok(!podeConjurarAgora(e, BO, 0), 'sem mana antes'); habil(e, CN, 1); igual(lealdade(e, CN), 4);
  joga(e, BO, alvoJ(1)); ok(podeConjurarAgora(e, BO, 0), 'sobrou um {R}'); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 34, 'dois Bolts'); ok(!podeConjurarAgora(e, BO, 0), 'acabaram as duas manas');
});
prova('Chandra, Novice Pyromancer', '−2: 2 de dano a qualquer alvo — jogador (40 → 38), criatura (Urso morre; Giant 3/3 fica com 2) ou eu mesmo; lealdade 3', () => {
  const e = chandra([[1, GB]]); habil(e, CN, 2, alvoJ(1)); igual(vida(e, 1), 38); igual(lealdade(e, CN), 3, '5 − 2');
  const f = chandra([[1, GB], [1, HG]]); habil(f, CN, 2, alvoN(f, GB, 1)); ok(!noCampo(f, 1).includes(GB), 'Urso morreu'); const g = chandra([[1, HG]]); habil(g, CN, 2, alvoN(g, HG, 1)); igual(dano(objN(g, 1, HG)), 2); ok(noCampo(g, 1).includes(HG));
});
prova('Chandra, Novice Pyromancer', 'lealdade: com 1 só +1 e −1 (o −2 não é oferecido); −1 leva a 0 e ela morre; uma habilidade por turno', () => {
  const e = chandra([[1, GB]], 1); igual(ativas2(e, CN), 2, '+1 e −1'); const f = chandra([[1, GB]], 2); igual(ativas2(f, CN), 3, 'com 2: as três');
  const g = chandra([[1, GB]], 1); habil(g, CN, 1); ok(!noCampo(g, 0).includes(CN), 'lealdade 0: morreu'); const h = chandra([[1, GB]]); habil(h, CN, 0); igual(ativas2(h, CN), 0, 'já usou');
});

// ───────── Invasion of Ixalan // Belligerent Regisaur: {1}{G} Batalha Cerco, defesa 4; ao entrar olhe as 5 do topo, pode revelar uma carta de permanente e pôr na mão, o resto embaixo em ordem aleatória. Derrotada: exilada e conjurada transformada (Dinossauro 4/3 atropelar; ao conjurar mágica, indestrutível até o fim do turno).
const II = 'Invasion of Ixalan', RE = 'Belligerent Regisaur';
const defesa = (e: any, n: string) => (objN(e, 0, n).marc as any)?.defense || 0;
const forte = (e: any) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; };
const atacaBatalha = (e: any, atk: string, n: string, f = semBloqueio()) => { forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, atk), { o: objN(e, 0, n).id }); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
prova('Invasion of Ixalan', '{1}{G} batalha Cerco: precisa de {G} e 2 manas; entra com 4 marcadores de defesa, o oponente a protege, não é criatura', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, II], A] }), II), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, II], A] }), II), '1 mana');
  const e = cena({ campo: [[0, FO], [0, WA]], mao: [[0, II], A] }); ok(podeConjurar(e, II)); joga(e, II); const b = objN(e, 0, II); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'batalha Cerco'); igual(defesa(e, II), 4, 'defesa 4'); igual(b.protetor, 1, 'o oponente protege'); igual(cor(e, b), 'G');
});
prova('Invasion of Ixalan', 'ao entrar: das 5 do topo só carta de PERMANENTE é opção (terreno, criatura e artefato sim; Bolt e Divination não); pego o Sol Ring, a 6ª carta não é vista', () => {
  const e = cena({ campo: [[0, FO], [0, WA]], mao: [[0, II], A] }); topo(e, BO, 'Divination', FO, HG, 'Sol Ring', 'Giant Growth'); const m0 = mao(e); const v = olha(e, 'Sol Ring'); joga(e, II, v.f);
  ok(naMaoN(e).includes('Sol Ring'), 'Sol Ring na mão'); igual(mao(e), m0 - 1 + 1, 'saiu a Invasion, entrou uma carta'); ok(v.vistas.includes(FO) && v.vistas.includes(HG) && v.vistas.includes('Sol Ring'), 'permanentes: ' + v.vistas); ok(!v.vistas.includes(BO) && !v.vistas.includes('Divination') && !v.vistas.includes('Giant Growth'), 'não-permanentes e a 6ª fora: ' + v.vistas);
});
prova('Invasion of Ixalan', 'posso recusar tudo (nada na mão); sem permanente entre as 5 também nada', () => {
  const e = cena({ campo: [[0, FO], [0, WA]], mao: [[0, II], A] }); topo(e, BO, FO, HG, 'Divination', SA); const m0 = mao(e); const v = olha(e, ''); joga(e, II, v.f); igual(mao(e), m0 - 1, 'só saiu a Invasion');
  const f = cena({ campo: [[0, FO], [0, WA]], mao: [[0, II], A] }); topo(f, BO, 'Divination', 'Giant Growth', 'Brainstorm', 'Dark Ritual'); const n0 = mao(f); joga(f, II); igual(mao(f), n0 - 1, 'nada a pegar');
});
prova('Invasion of Ixalan', 'o resto das 5 cartas vai ao FUNDO do grimório em ordem aleatória', () => {
  const e = cena({ campo: [[0, FO], [0, WA]], mao: [[0, II], A] }); topo(e, BO, 'Divination', FO, HG, 'Sol Ring', 'Giant Growth'); const v = olha(e, 'Sol Ring'); joga(e, II, v.f);
  const nomes = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); igual(nomes[nomes.length - 1], 'Giant Growth', 'a 6ª carta continua no topo'); igual(nomes.slice(0, 4).sort(), [BO, 'Divination', FO, HG].sort(), 'as 4 foram para o fundo');
});
prova('Invasion of Ixalan', 'o dano reduz a defesa (Urso 2 → defesa 2) e o jogador não apanha; derrotada (Serra Angel, 4) é exilada e posso conjurar o verso: Belligerent Regisaur 4/3 Dinossauro verde com atropelar', () => {
  const e = cena({ campo: [[0, II, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, GB]] }); atacaBatalha(e, GB, II); igual(defesa(e, II), 2); igual(vida(e, 1), 40, 'jogador intacto'); ok(noCampo(e, 0).includes(II));
  const f = cena({ campo: [[0, II, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, SA]] }); atacaBatalha(f, SA, II, ou(semBloqueio(), sim)); const r = objN(f, 0, II); ok(r, 'Regisaur em campo: ' + noCampo(f, 0)); ok(tem(f, r, 'Creature') && tem(f, r, 'Dinosaur') && !tem(f, r, 'Battle'), 'Dinossauro'); igual(pt(f, r), [4, 3]); ok(kw(f, r, 'atropelar'), 'atropelar'); igual(M.dadoDe(f, r).n, RE); igual(cor(f, r), 'G');
});
prova('Invasion of Ixalan', 'Regisaur: sempre que EU conjuro uma mágica ganha indestrutível até o fim do turno (a do oponente não conta; sem mágica não tem)', () => {
  const e = cena({ campo: [[0, II, { obj: { face: 0 } }], [0, MT]], mao: [[0, BO], A] }); e.vCamada = (e.vCamada || 0) + 1; const r = objN(e, 0, II); ok(!kw(e, r, 'indestrutivel'), 'antes: não'); joga(e, BO, alvoJ(1)); ok(kw(e, objN(e, 0, II), 'indestrutivel'), 'depois de conjurar: indestrutível'); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, II), 'indestrutivel'), 'acaba no fim do turno');
});

// ───────── Invasion of Karsus // Refraction Elemental: {2}{R}{R} Batalha Cerco, defesa 4; ao entrar causa 3 de dano a cada criatura e cada planeswalker. Verso 4/4 Elemental: resguardo — pague 2 de vida; ao conjurar mágica, 2 de dano a cada oponente.
const IK = 'Invasion of Karsus', RF = 'Refraction Elemental';
prova('Invasion of Karsus', '{2}{R}{R} batalha Cerco: precisa de {R}{R} e 4 manas; defesa 4; oponente protege', () => {
  ok(!podeConjurar(cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, IK], A] }), IK), 'só um {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT], [0, WA]], mao: [[0, IK], A] }), IK), '3 manas');
  const e = cena({ campo: [[0, MT], [0, MT], ...T(2, WA)], mao: [[0, IK], A] }); ok(podeConjurar(e, IK)); joga(e, IK); const b = objN(e, 0, IK); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'batalha Cerco'); igual(defesa(e, IK), 4); igual(b.protetor, 1); igual(cor(e, b), 'R');
});
prova('Invasion of Karsus', 'ao entrar: 3 de dano a CADA criatura (as minhas também: Urso morre; Hill Giant 3/3 do oponente morre; Serra Angel 4/4 sobrevive com 3) e a cada planeswalker (lealdade 5 → 2), as minhas e as dele; jogadores e a própria batalha não', () => {
  const e = cena({ campo: [[0, MT], [0, MT], ...T(2, WA), [0, GB], [1, HG], [1, SA], pw(CN, 5), pw(JA, 5, 1)], mao: [[0, IK], A] }); joga(e, IK);
  ok(!noCampo(e, 0).includes(GB), 'meu Urso morreu'); ok(!noCampo(e, 1).includes(HG), 'Giant dele morreu'); ok(noCampo(e, 1).includes(SA) && dano(objN(e, 1, SA)) === 3, 'Serra Angel com 3 de dano'); igual(lealdade(e, CN), 2, 'minha PW 5 − 3'); igual(lealdade(e, JA, 1), 2, 'PW dele 5 − 3');
  igual(vida(e, 0), 40); igual(vida(e, 1), 40); ok(noCampo(e, 0).includes(IK), 'a batalha continua'); igual(defesa(e, IK), 4, 'defesa intacta');
});
prova('Invasion of Karsus', 'planeswalker com lealdade 3 morre; sem nenhuma criatura nem planeswalker em campo não faz nada', () => {
  const e = cena({ campo: [[0, MT], [0, MT], ...T(2, WA), pw(CN, 3)], mao: [[0, IK], A] }); joga(e, IK); ok(!noCampo(e, 0).includes(CN), 'Chandra com 3 morreu'); ok(cemit(e).includes(CN));
  const f = cena({ campo: [[0, MT], [0, MT], ...T(2, WA)], mao: [[0, IK], A] }); joga(f, IK); ok(noCampo(f, 0).includes(IK));
});
prova('Invasion of Karsus', 'derrotada é exilada e posso conjurar o verso: Refraction Elemental 4/4 Elemental vermelho com resguardo (pagar 2 de vida)', () => {
  const e = cena({ campo: [[0, IK, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, SA]] }); atacaBatalha(e, SA, IK, ou(semBloqueio(), sim)); const r = objN(e, 0, IK); ok(r, 'em campo: ' + noCampo(e, 0)); ok(tem(e, r, 'Creature') && tem(e, r, 'Elemental') && !tem(e, r, 'Battle'), 'Elemental'); igual(pt(e, r), [4, 4]); igual(M.dadoDe(e, r).n, RF); igual(cor(e, r), 'R'); ok(kw(e, r, 'resguardo'), 'resguardo');
});
prova('Invasion of Karsus', 'Refraction Elemental: sempre que EU conjuro uma mágica, 2 de dano a cada oponente (Bolt: 3 + 2 → 40 → 35; segunda mágica mais 2); a do oponente não dispara', () => {
  const e = cena({ campo: [[0, IK, { obj: { face: 0 } }], [0, MT], [0, MT]], mao: [[0, BO], [0, BO], A] }); e.vCamada = (e.vCamada || 0) + 1; joga(e, BO, alvoJ(1)); igual(vida(e, 1), 35, 'Bolt 3 + gatilho 2'); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 30, 'de novo'); igual(vida(e, 0), 40, 'eu não');
});

// ───────── Arcee, Sharpshooter // Arcee, Acrobatic Coupe: {1}{R}{W} Robô lendário artefato criatura 2/2, iniciativa (golpe 1º). Mais Que Aparenta {R}{W} (conjurar convertida). {1}, remova marcadores +1/+1: dano igual a criatura alvo; converta. Verso Veículo 2/2: Metal Vivo (no meu turno também é criatura); ao conjurar mágica que mira criatura/Veículo meu: marcadores +1/+1 iguais ao número de alvos; converta.
const AR = 'Arcee, Sharpshooter', AC = 'Arcee, Acrobatic Coupe';
const veic = (campo: any[] = [], mao2: any[] = []) => { const e = cena({ campo: [[0, AR, { obj: { face: 0 } }], ...campo], mao: [...mao2, A] }); e.vCamada = (e.vCamada || 0) + 1; return e; };
const marc1 = (e: any, n: string) => (objN(e, 0, n).marc as any)?.['+1/+1'] || 0;
prova('Arcee, Sharpshooter', '{1}{R}{W} com três manas: Robô lendário artefato criatura 2/2 vermelho e branco com golpe primeiro (frente); precisa de {R} e {W}', () => {
  ok(!podeConjurar(cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, AR], A] }), AR), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, AR], A] }), AR), 'sem {R}'); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, AR], A] }), AR), 'incolor');
  const e = cena({ campo: [[0, MT], [0, PL], [0, WA]], mao: [[0, AR], A] }); joga(e, AR); const o = objN(e, 0, AR); igual(M.dadoDe(e, o).n, AR, 'frente'); ok(tem(e, o, 'Artifact') && tem(e, o, 'Creature') && tem(e, o, 'Legendary') && tem(e, o, 'Robot') && !tem(e, o, 'Vehicle'), 'Robô lendário'); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'primeiroAtaque'), 'golpe primeiro'); ok(cor(e, o).includes('R') && cor(e, o).includes('W'), 'vermelho e branco'); igual(M.dadoDe(e, o).vm, 3);
});
prova('Arcee, Sharpshooter', 'Mais Que Aparenta {R}{W}: com só duas manas ({R}{W}) entra convertida — Arcee, Acrobatic Coupe, Veículo lendário artefato 2/2 (criatura no meu turno), sem golpe primeiro', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, AR], A] }), AR), 'duas incolores não'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT]], mao: [[0, AR], A] }), AR), 'sem {W}');
  const e = cena({ campo: [[0, MT], [0, PL]], mao: [[0, AR], A] }); ok(podeConjurar(e, AR)); joga(e, AR); const o = objN(e, 0, AR); igual(M.dadoDe(e, o).n, AC, 'verso'); ok(tem(e, o, 'Vehicle') && tem(e, o, 'Artifact') && tem(e, o, 'Legendary') && !tem(e, o, 'Robot'), 'Veículo lendário'); igual(pt(e, o), [2, 2]); ok(!kw(e, o, 'primeiroAtaque'), 'sem golpe primeiro');
  ok(tem(e, o, 'Creature'), 'no meu turno também é criatura (Metal Vivo)');
});
prova('Arcee, Sharpshooter', 'Metal Vivo: o Veículo é criatura só no MEU turno — no turno do oponente deixa de ser criatura', () => {
  const e = veic([[1, GB]]); ok(tem(e, objN(e, 0, AR), 'Creature'), 'meu turno: criatura'); e.turno.passo = 'principal2'; passarAteFim(e); ok(e.turno.ativo === 1); ok(noCampo(e, 0).includes(AR), 'continua em campo'); ok(!tem(e, objN(e, 0, AR), 'Creature'), 'turno dele: só Veículo'); ok(tem(e, objN(e, 0, AR), 'Vehicle'));
});
prova('Arcee, Sharpshooter', 'Metal Vivo: criatura no meu turno, ataca sem tripular e causa 2 (40 → 38)', () => {
  const e = veic(); objN(e, 0, AR).doente = false; ataca(e, [AR]); igual(vida(e, 1), 38);
});
prova('Arcee, Sharpshooter', 'frente: {1}, remova marcadores +1/+1: dano igual aos removidos a criatura alvo, depois converte (vira o Veículo); com 2 marcadores removo 2 e mato o Hill Giant? não: 2 só dá 2 — removo 1 e causo 1', () => {
  const e = cena({ campo: [[0, AR, { obj: { marc: { '+1/+1': 2 } } }], [0, WA], [1, HG]], mao: [A] }); igual(pt(e, objN(e, 0, AR)), [4, 4]); ok(kw(e, objN(e, 0, AR), 'primeiroAtaque'));
  habilArcee(e, 2, HG); igual(dano(objN(e, 1, HG)), 2, '2 de dano'); igual(marc1(e, AR), 0, 'removeu os 2'); igual(M.dadoDe(e, objN(e, 0, AR)).n, AC, 'converteu'); ok(objN(e, 0, WA).virada, 'pagou {1}');
});
function habilArcee(e: any, qtd: number, alvo: string, j = 1) { e.perg = null; M.avancar(e); ativa(e, AR); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === qtd) : alvoN(e, alvo, j)(p)); }
prova('Arcee, Sharpshooter', 'removo só um dos dois marcadores: 1 de dano; com três marcadores e o Hill Giant 3/3, removo 3 e ele morre', () => {
  const e = cena({ campo: [[0, AR, { obj: { marc: { '+1/+1': 2 } } }], [0, WA], [1, HG]], mao: [A] }); habilArcee(e, 1, HG); igual(dano(objN(e, 1, HG)), 1); igual(marc1(e, AR), 1, 'sobrou um'); igual(M.dadoDe(e, objN(e, 0, AR)).n, AC, 'converteu mesmo assim');
  const f = cena({ campo: [[0, AR, { obj: { marc: { '+1/+1': 3 } } }], [0, WA], [1, HG]], mao: [A] }); habilArcee(f, 3, HG); ok(!noCampo(f, 1).includes(HG), 'Hill Giant morreu');
});
prova('Arcee, Sharpshooter', 'a habilidade exige {1} e pelo menos um marcador +1/+1: sem marcador, sem mana ou sem criatura-alvo não é oferecida', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, AR], [0, WA], [1, HG]], mao: [A] }), AR), 'sem marcador'); ok(!ofertaAtiv(cena({ campo: [[0, AR, { obj: { marc: { '+1/+1': 1 } } }], [1, HG]], mao: [A] }), AR), 'sem {1}'); ok(ofertaAtiv(cena({ campo: [[0, AR, { obj: { marc: { '+1/+1': 1 } } }], [0, WA], [1, HG]], mao: [A] }), AR), 'controle');
});
prova('Arcee, Sharpshooter', 'verso: ao conjurar mágica que mira criatura MINHA ganha um marcador +1/+1 e converte de volta ao Robô (Giant Growth no Urso: Arcee 3/3 com golpe primeiro)', () => {
  const e = veic([[0, GB], [0, FO]], [[0, 'Giant Growth']]); joga(e, 'Giant Growth', alvoN(e, GB, 0)); const o = objN(e, 0, AR); igual(marc1(e, AR), 1, 'um marcador'); igual(M.dadoDe(e, o).n, AR, 'converteu para a frente'); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'primeiroAtaque'), 'golpe primeiro');
});
prova('Arcee, Sharpshooter', 'verso: mágica que mira a própria Arcee (Veículo, criatura no meu turno) também conta; mágica que mira criatura do OPONENTE (Bolt no Hill Giant) ou só jogador não dispara', () => {
  const e = veic([[0, FO]], [[0, 'Giant Growth']]); joga(e, 'Giant Growth', alvoN(e, AC, 0)); igual(marc1(e, AR), 1, 'mirei ela mesma'); igual(M.dadoDe(e, objN(e, 0, AR)).n, AR);
  const f = veic([[0, MT], [1, HG]], [[0, BO]]); joga(f, BO, alvoN(f, HG, 1)); igual(marc1(f, AR), 0, 'alvo do oponente: nada'); igual(M.dadoDe(f, objN(f, 0, AR)).n, AC, 'continua Veículo');
  const g = veic([[0, MT]], [[0, BO]]); joga(g, BO, alvoJ(1)); igual(marc1(g, AR), 0, 'alvo jogador: nada');
});
/** o oponente (jogador 1) responde à minha mágica com Lightning Bolt na criatura `alvo` (meu); `paga`: paga o resguardo ou não */
const boltDele = (e: any, nomeAlvo: string, paga: boolean) => {
  e.por(1, BO, { zona: 'mao' }); e.por(1, MT); e.perg = null; M.avancar(e); conj(e, 'Ornithopter');
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO), 'o oponente pode responder');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') return alvoN(e, nomeAlvo, 0)(p); if (p.tipo === 'aMenosQuePagar') return p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar')); return -1; });
};
prova('Invasion of Karsus', 'Refraction Elemental: resguardo — pague 2 de vida: o Bolt do oponente que mira o Elemental é anulado quando ele não paga (sem dano; só os 2 do meu gatilho: 40 → 38); sem resguardo (Urso) o mesmo Bolt resolve', () => {
  const nao = cena({ campo: [[0, IK, { obj: { face: 0 } }]], mao: [A] }); nao.vCamada = (nao.vCamada || 0) + 1; boltDele(nao, RF, false); igual(dano(objN(nao, 0, IK)), 0, 'Bolt anulado'); ok(cemit(nao, 1).includes(BO), 'o Bolt foi ao cemitério dele'); ok(vida(nao, 1) <= 38, 'não ficou com mais vida');
  const ctl = cena({ campo: [[0, IK, { obj: { face: 0 } }], [0, SA]], mao: [A] }); ctl.vCamada = (ctl.vCamada || 0) + 1; boltDele(ctl, SA, false); igual(dano(objN(ctl, 0, SA)), 3, 'controle: sem resguardo o Bolt resolve');
});
