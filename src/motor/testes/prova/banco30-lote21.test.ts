// src/motor/testes/prova/banco30-lote21.test.ts — T69 lote 21: banco de 30 por frequência (Izzet/Orzhov: Signet, Lotus Petal,
// terrenos, Guttersnipe, pescaria de 1 mana, Windfall, Frantic Search, Grapeshot; aristocratas: Doomed Traveler, Skeleton,
// Ophiomancer, Plunderer, Bats, Haruspex, Pawn, Spiritkeeper; Simian Spirit Guide, Fertile Ground, Curiosity).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, podeConjurar, ate, atacaCom, fecha, andaAte } from './ajuda';

const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const bolt = (e: any, alvo: string, f = (_p: any) => -1) => joga(e, 'Lightning Bolt', ou(f, pega(e, alvo)));

// ---------- mana: Signet, Petal, Simian, terrenos ----------
prova('Izzet Signet', '{1}, {T}: {U}{R} (Wastes + Signet pagam Bolt; sozinho não)', () => {
  const e = cena({ campo: [[0, 'Izzet Signet'], [0, 'Wastes']], mao: [[0, 'Lightning Bolt']] }); ok(podeConjurar(e, 'Lightning Bolt'), 'Wastes + Signet pagam {R}');
  const s = cena({ campo: [[0, 'Izzet Signet']], mao: [[0, 'Lightning Bolt']] }); ok(!podeConjurar(s, 'Lightning Bolt'), 'sem o {1} não');
});
prova('Lotus Petal', '{T}, sacrifica: uma mana de qualquer cor (paga Llanowar Elves e vai ao cemitério)', () => {
  const e = cena({ campo: [[0, 'Lotus Petal']], mao: [[0, 'Llanowar Elves']] }); ok(podeConjurar(e, 'Llanowar Elves'), 'paga {G}');
  joga(e, 'Llanowar Elves'); ok(noCampo(e, 0).includes('Llanowar Elves'), 'Elves no campo'); ok(naZona(e, 0, 'cemiterio').includes('Lotus Petal'), 'Petal sacrificada');
});
// exilar da mão para gerar mana fica fora do plano automático (como sacrificar: ação 'manaEsc'); gera a mana e conjura com ela
prova('Simian Spirit Guide', 'exila da mão: {R} (o Simian vai ao exílio e o {R} paga Lightning Bolt sem terreno)', () => {
  const e = cena({ mao: [[0, 'Simian Spirit Guide'], [0, 'Lightning Bolt']] }); M.avancar(e);
  const k = e.perg.ops.findIndex((o: any) => (o.a === 'manaEsc' || o.a === 'mana') && e.objs[o.id]?.n === 'Simian Spirit Guide'); ok(k >= 0, 'Simian não oferecido');
  M.responder(e, k, () => true); igual(e.jogs[0].reserva.R, 1, '{R} na reserva'); ok(naZona(e, 0, 'exilio').includes('Simian Spirit Guide'), 'Simian exilado');
  ok(podeConjurar(e, 'Lightning Bolt'), 'Bolt com o {R}'); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoJ(1)); igual(e.jogs[1].vida, 37);
});
prova('Orzhov Basilica', 'entra virado; devolve um terreno seu à mão; {T}: {W}{B}', () => {
  const e = cena({ campo: [[0, 'Plains']], mao: [[0, 'Orzhov Basilica']] }); const o = jogaTerreno(e, 'Orzhov Basilica', pega(e, 'Plains'));
  ok(o.virada, 'virado'); ok(naZona(e, 0, 'mao').includes('Plains'), 'Plains voltou'); o.virada = false;
  ok(pacotes(e, o).some((p: any) => p.W >= 1 && p.B >= 1), 'W e B juntos');
});
prova('Tainted Field', '{T}: {C}; {W} ou {B} só com Swamp', () => {
  const e = cena({ campo: [[0, 'Tainted Field']] }); const o = objN(e, 0, 'Tainted Field'); const ps = pacotes(e, o);
  ok(tem(ps, 'C'), 'C'); ok(!ps.some((p: any) => p.W || p.B), 'sem Swamp: nada de W/B');
  const s = cena({ campo: [[0, 'Tainted Field'], [0, 'Swamp']] }); ok(tem(pacotes(s, objN(s, 0, 'Tainted Field')), 'W', 'B'), 'com Swamp: W e B');
});
prova('Temple of Silence', 'entra virado; vidência 1; {T}: {W} ou {B}', () => {
  const e = cena({ mao: [[0, 'Temple of Silence']] }); const perg: string[] = [];
  const o = jogaTerreno(e, 'Temple of Silence', (p: any) => { perg.push(p.tipo); return -1; }); ok(o.virada, 'virado');
  ok(perg.length > 0, 'vidência não perguntou nada'); o.virada = false; ok(tem(pacotes(e, o), 'W', 'B'), 'W e B');
});
for (const t of ['Shivan Reef', 'Fiery Islet'])
  prova(t, '{U}/{R} custa 1 de vida (paga Lightning Bolt: vida 39)', () => {
    const e = cena({ campo: [[0, t]], mao: [[0, 'Lightning Bolt']] }); ok(podeConjurar(e, 'Lightning Bolt'), 'paga {R}');
    bolt(e, '', alvoJ(1)); igual(e.jogs[1].vida, 37, 'Bolt no oponente'); igual(e.jogs[0].vida, 39, '1 de dano/vida');
  });
prova('Shivan Reef', '{T}: {C} sem dano', () => {
  const e = cena({ campo: [[0, 'Shivan Reef']] }); ok(tem(pacotes(e, objN(e, 0, 'Shivan Reef')), 'C', 'U', 'R'), 'C, U e R');
});
prova('Fiery Islet', '{1}, {T}, sacrifica: compra 1', () => {
  const e = cena({ campo: [[0, 'Fiery Islet'], [0, 'Wastes']] }); const m0 = mao(e);
  M.avancar(e); ativa(e, 'Fiery Islet'); resolveTudo(e); igual(mao(e), m0 + 1); ok(naZona(e, 0, 'cemiterio').includes('Fiery Islet'), 'sacrificada');
});
prova('Fertile Ground', 'terreno encantado gera uma mana a mais de qualquer cor (a Forest encantada dá 2)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest']], mao: [[0, 'Fertile Ground'], [0, 'Grizzly Bears']] });
  joga(e, 'Fertile Ground', pega(e, 'Forest')); ok(noCampo(e, 0).includes('Fertile Ground'), 'Aura no campo');
  for (const id of e.campo) if (e.objs[id].n === 'Forest') e.objs[id].virada = false;
  const fg: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Fertile Ground'); const f = e.objs[fg.anexo?.id];
  ok(f, 'Aura sem terreno'); const ps = pacotes(e, f); const soma = (p: any) => p.W + p.U + p.B + p.R + p.G + p.C;
  ok(ps.length && ps.every((p: any) => soma(p) === 2 && p.G >= 1), 'cada virada dá {G} + 1'); ok(tem(ps, 'W', 'U', 'B', 'R'), 'a mais: qualquer cor');
  const o = objN(e, 0, 'Forest') === f ? e.objs[e.campo.find((id: number) => e.objs[id].n === 'Forest' && id !== f.id)!] : objN(e, 0, 'Forest');
  ok(pacotes(e, o).every((p: any) => soma(p) === 1), 'a outra Forest segue dando 1');
});

// ---------- mágicas azuis/vermelhas ----------
prova('Guttersnipe', 'conjurar instantânea/feitiço: 2 de dano em cada oponente (Bolt no oponente: 35)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Guttersnipe'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  bolt(e, '', alvoJ(1)); igual(e.jogs[1].vida, 35); igual(e.jogs[2].vida, 38); igual(e.jogs[0].vida, 40);
});
for (const c of ['Consider', 'Opt'])
  prova(c, '{U}: olha o topo e compra 1', () => {
    const e = cena({ campo: [[0, 'Island']], mao: [[0, c]] }); const m0 = mao(e); joga(e, c); igual(mao(e), m0, 'saiu 1, comprou 1');
    ok(naZona(e, 0, 'cemiterio').includes(c), 'no cemitério');
  });
prova('Gitaxian Probe', '{U/P} pago com 2 de vida; compra 1', () => {
  const e = cena({ mao: [[0, 'Gitaxian Probe']] }); ok(podeConjurar(e, 'Gitaxian Probe'), 'sem terreno, com vida'); const m0 = mao(e);
  joga(e, 'Gitaxian Probe', alvoJ(1)); igual(e.jogs[0].vida, 38); igual(mao(e), m0, 'saiu 1, comprou 1');
});
prova('Windfall', 'todos descartam a mão e compram o maior número descartado', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, 'Windfall'], [0, 'Forest'], [1, 'Forest'], [1, 'Forest'], [1, 'Forest'], [1, 'Forest']] });
  const g1 = e.jogs[1].zonas.mao.length; ok(g1 >= 4, 'oponente com 4+');
  joga(e, 'Windfall'); igual(mao(e, 0), g1); igual(mao(e, 1), g1); ok(naZona(e, 0, 'cemiterio').includes('Forest'), 'descartou');
});
prova('Frantic Search', 'compra 2, descarta 2, desvira até três terrenos', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, 'Frantic Search'], [0, 'Forest']] }); const m0 = mao(e);
  joga(e, 'Frantic Search'); igual(mao(e), m0 - 1, '−1 +2 −2'); igual(e.campo.filter((id: number) => e.objs[id].n === 'Island' && e.objs[id].virada).length, 0, 'Islands desviradas');
});
prova('Grapeshot', 'tempestade: com 1 mágica antes, 2 de dano no total', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Opt'], [0, 'Grapeshot']] });
  joga(e, 'Opt'); joga(e, 'Grapeshot', alvoJ(1)); igual(e.jogs[1].vida, 38);
});

// ---------- aristocratas ----------
prova('Doomed Traveler', 'morre: ficha Espírito 1/1 branca voadora', () => {
  const e = cena({ campo: [[0, 'Doomed Traveler'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); bolt(e, 'Doomed Traveler');
  const f = fichas(e); igual(f.length, 1); ok(M.temKw(e, f[0], 'voar'), 'voa'); igual([M.poder(e, f[0]), M.resistencia(e, f[0])], [1, 1]);
});
prova('Reassembling Skeleton', '{1}{B}: volta do cemitério ao campo virado', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes']] }); noCemit(e, 'Reassembling Skeleton');
  M.avancar(e); ativa(e, 'Reassembling Skeleton'); resolveTudo(e); const s = objN(e, 0, 'Reassembling Skeleton'); ok(s, 'voltou'); ok(s.virada, 'virado');
});
prova('Ophiomancer', 'manutenção sem Cobra: ficha 1/1 toque mortífero; com Cobra não cria outra', () => {
  const e = cena({ campo: [[0, 'Ophiomancer']] }); e.turno.ativo = 1; e.turno.passo = 'final';
  andaAte(e, 'principal1'); let f = fichas(e); igual(f.length, 1, 'Cobra na manutenção'); ok(M.temKw(e, f[0], 'toqueMortifero'), 'toque mortífero');
  andaAte(e, 'final'); andaAte(e, 'principal1'); igual(fichas(e).length, 1, 'com Cobra, não cria');
});
prova('Pitiless Plunderer', 'outra criatura sua morre: ficha de Tesouro', () => {
  const e = cena({ campo: [[0, 'Pitiless Plunderer'], [0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); bolt(e, 'Grizzly Bears');
  const f = fichas(e); igual(f.length, 1); ok(M.temTipo(e, f[0], 'Artifact'), 'Tesouro é artefato');
});
prova('Mirkwood Bats', 'voar; criar ficha (Doomed Traveler morre): cada oponente perde 1', () => {
  const e = cena({ campo: [[0, 'Mirkwood Bats'], [0, 'Doomed Traveler'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  ok(M.temKw(e, objN(e, 0, 'Mirkwood Bats'), 'voar'), 'voa'); bolt(e, 'Doomed Traveler'); igual(fichas(e).length, 1); igual(e.jogs[1].vida, 39);
});
prova('Grim Haruspex', 'outra criatura sua (não ficha) morre: compra 1', () => {
  const e = cena({ campo: [[0, 'Grim Haruspex'], [0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); const m0 = mao(e);
  bolt(e, 'Grizzly Bears'); igual(mao(e), m0, 'Bolt saiu, comprou 1');
});
prova('Pawn of Ulamog', 'criatura sua (não ficha) morre: pode criar Eldrazi Spawn 0/1', () => {
  const e = cena({ campo: [[0, 'Pawn of Ulamog'], [0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  bolt(e, 'Grizzly Bears', sim); const f = fichas(e); igual(f.length, 1); igual([M.poder(e, f[0]), M.resistencia(e, f[0])], [0, 1]);
});
prova('Hallowed Spiritkeeper', 'vigilância; morre: X Espíritos 1/1 voadores, X = criaturas no seu cemitério (com ele)', () => {
  const e = cena({ campo: [[0, 'Hallowed Spiritkeeper'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); noCemit(e, 'Grizzly Bears'); noCemit(e, 'Forest');
  ok(M.temKw(e, objN(e, 0, 'Hallowed Spiritkeeper'), 'vigilancia'), 'vigilância'); bolt(e, 'Hallowed Spiritkeeper');
  const f = fichas(e); igual(f.length, 2, 'Bears + ele'); ok(f.every((o: any) => M.temKw(e, o, 'voar')), 'voam');
});

// ---------- Curiosity ----------
prova('Curiosity', 'encantada causa dano a um oponente: pode comprar 1', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Island']], mao: [[0, 'Curiosity']] }); M.avancar(e); conj(e, 'Curiosity'); resolveTudo(e, pega(e, 'Grizzly Bears'));
  ok(noCampo(e, 0).includes('Curiosity'), 'Aura no campo'); const m0 = mao(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(sim));
  igual(e.jogs[1].vida, 38); igual(mao(e), m0 + 1);
});
