// src/motor/testes/prova/mesa-spirit23-4.test.ts — SPIRITSEER nuvem 23/12: cartas split/aftermath/fusão/Room/dupla face pedidas por jogadores. Esperado: Oracle.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ate, atacaCom, fecha } from './ajuda';
const vida = (e: any, j: number) => e.jogs[j].vida;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
/** conjura a carta `n` pela face (esq | 0 | fundida), da mão ou do cemitério, respondendo alvos na ordem dada (ids de objeto ou {jog}) */
const joga = (e: any, n: string, face: any, alvos: any[] = [], extra = (_p: any) => -1) => {
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face);
  const fila = [...alvos];
  resolveTudo(e, (p: any) => {
    if (p.tipo === 'alvo') {
      if (!fila.length) { const k = p.ops.findIndex((o: any) => o.a !== 'alvo'); return k; }
      const acha = (a: any) => p.ops.findIndex((o: any) => o.a === 'alvo' && (typeof a === 'number' ? o.o === a : o.jog === a.jog));
      if (!fila.length) return p.ops.findIndex((o: any) => o.a !== 'alvo');
      const k = acha(fila[0]); if (k >= 0) fila.shift(); return k;   // alvo único (só um legal): o motor escolhe sozinho e não pergunta
    }
    return extra(p);
  });
};
const cem = (e: any, j: number, n: string) => e.objs[e.jogs[j].zonas.cemiterio.find((id: number) => e.objs[id].n === n)];
const xMax = (p: any) => p.tipo === 'x' ? 0 : -1;

// ── Incubation // Incongruity ──
const INC = 'Incubation';
prova(INC, 'Incubation ({G/U}): olha as 5 de cima, revela uma criatura e põe na mão; o resto vai para o fundo', () => {
  const e = cena({ campo: terrenos(1, 0, 'Forest'), mao: [[0, INC]] });
  for (const n of ['Mountain', 'Island', 'Grizzly Bears', 'Plains', 'Swamp']) e.por(0, n, { zona: 'grimorio' });
  const antes = e.jogs[0].zonas.grimorio.length;
  joga(e, INC, 'esq', [], (p: any) => p.tipo === 'escolha' || p.tipo === 'cavar' || p.tipo === 'escolherCartas' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Grizzly Bears') : -1);
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'o Urso foi para a mão');
  igual(e.jogs[0].zonas.grimorio.length, antes - 1, 'só uma saiu do grimório');
  const g = naZona(e, 0, 'grimorio');
  igual([...g.slice(0, 4)].sort(), ['Island', 'Mountain', 'Plains', 'Swamp'], 'as outras quatro no fundo');
  igual(g.at(-1), 'Wastes', 'o topo agora é o que estava embaixo delas');
});
prova(INC, 'Incongruity ({1}{G}{U}): exila a criatura alvo e o controlador dela cria uma ficha 3/3 verde Frog Lizard', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [0, 'Island'], [1, 'Hill Giant']], mao: [[0, INC]] });
  joga(e, INC, 0, [objN(e, 1, 'Hill Giant').id]);
  ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'exilado');
  const f: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ficha && o.ctrl === 1);
  ok(f, 'ficha do oponente'); igual(pt(e, f), [3, 3]); ok(M.dadoDe(e, f).sub.includes('Frog') && M.dadoDe(e, f).sub.includes('Lizard'), 'Frog Lizard');
  ok(!e.campo.some((id: number) => e.objs[id].ficha && e.objs[id].ctrl === 0), 'eu não ganho ficha');
});

// ── Integrity // Intervention ──
const INT = 'Integrity';
prova(INT, 'Integrity ({R/W}): criatura alvo ganha +2/+2 até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Grizzly Bears']], mao: [[0, INT]] });
  joga(e, INT, 'esq', [objN(e, 0, 'Grizzly Bears').id]);
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4]);
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'acabou no fim do turno');
});
prova(INT, 'Intervention ({2}{R}{W}): 3 de dano a qualquer alvo e eu ganho 3 de vida', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), [0, 'Plains'], [1, 'Hill Giant']], mao: [[0, INT]] });
  const v0 = vida(e, 0); joga(e, INT, 0, [objN(e, 1, 'Hill Giant').id]);
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'o Gigante 3/3 morreu'); igual(vida(e, 0), v0 + 3, 'ganhei 3');
  const f = cena({ campo: [...terrenos(3, 0, 'Mountain'), [0, 'Plains']], mao: [[0, INT]] });
  const v1 = vida(f, 1); joga(f, INT, 0, [{ jog: 1 }]); igual(vida(f, 1), v1 - 3, 'no jogador também');
});

// ── Heaven // Earth ──
const HV = 'Heaven';
prova(HV, 'Heaven ({X}{G}): X de dano a cada criatura com voar (as sem voar não)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Forest'), [1, 'Serra Angel'], [0, 'Grizzly Bears']], mao: [[0, HV]] });
  joga(e, HV, 'esq', [], xMax);
  ok(naZona(e, 1, 'cemiterio').includes('Serra Angel'), 'X=4 mata o Anjo 4/4'); ok(noCampo(e, 0).includes('Grizzly Bears'), 'o Urso fica');
});
prova(HV, 'Earth ({X}{R}{R}, aftermath): só do cemitério; X de dano a cada criatura sem voar; depois vai para o exílio', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Mountain'), [0, HV, { zona: 'cemiterio' }], [1, 'Serra Angel'], [1, 'Grizzly Bears']], mao: [[0, HV]] });
  M.avancar(e); const mao = e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === HV);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === mao && o.face === 0), 'Earth não sai da mão');
  joga(e, HV, 0, [], xMax);
  ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'X=2 mata o Urso'); ok(noCampo(e, 1).includes('Serra Angel'), 'o Anjo voa e fica');
  ok(naZona(e, 0, 'exilio').includes(HV), 'exilada');
});

// ── Foreboding Statue // Forsaken Thresher ──
const FS = 'Foreboding Statue';
prova(FS, '{T}: um mana de qualquer cor e um marcador de presságio; no meu final, com 3+, desvira e transforma (5/5)', () => {
  const e = cena({ campo: [[0, FS, { obj: { marc: { omen: 2 } } }]], mao: [[0, 'Opt']] });   // o Opt na mão faz a principal oferecer a mana
  const s = objN(e, 0, FS); M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'mana' && o.id === s.id), () => true);
  igual((s.marc as any).omen, 3, 'ganhou o terceiro'); ok(s.virada, 'virada');
  const r = e.jogs[0].reserva; igual(Object.values(r).reduce((a: number, b: any) => a + b, 0), 1, 'um mana');
  andaAte(e, 'limpeza');
  const t = objN(e, 0, FS) || e.objs[e.campo.find((id: number) => e.objs[id].ctrl === 0)!];
  igual(M.dadoDe(e, t).n, 'Forsaken Thresher', 'transformou'); ok(!t.virada, 'desvirou'); igual(pt(e, t), [5, 5]);
});
prova(FS, 'controle: com só 1 marcador no final não transforma', () => {
  const e = cena({ campo: [[0, FS]], mao: [[0, 'Opt']] }); const s = objN(e, 0, FS); M.avancar(e);
  respE(e, (o: any) => o.a === 'mana' && o.id === s.id); resolveTudo(e, (p: any) => p.tipo === 'cor' || p.tipo === 'opcao' ? 0 : -1);
  andaAte(e, 'limpeza'); igual(M.dadoDe(e, objN(e, 0, FS)).n, FS, 'continua a Estátua'); ok(objN(e, 0, FS).virada, 'e virada');
});
prova(FS, 'Forsaken Thresher: no começo da minha primeira fase principal, um mana de qualquer cor', () => {
  const e = cena({ campo: [[0, FS, { obj: { marc: { omen: 3 } } }]], mao: [[0, 'Opt']] }); const s = objN(e, 0, FS);   // Opt: a principal para e a mana fica visível
  andaAte(e, 'limpeza'); igual(M.dadoDe(e, s).n, 'Forsaken Thresher');
  andaAte(e, 'principal1'); igual(e.turno.ativo, 1); andaAte(e, 'final'); andaAte(e, 'principal1', (p: any) => p.tipo === 'cor' || p.tipo === 'opcao' ? 0 : -1);
  igual(e.turno.ativo, 0, 'meu turno de novo'); if (!e.perg) M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'cor' || p.tipo === 'opcao' ? 0 : -1);
  igual(Object.values(e.jogs[0].reserva).reduce((a: number, b: any) => a + b, 0), 1, 'um mana na principal 1');
});

// ── Give // Take ──
const GV = 'Give';
prova(GV, 'Give ({2}{G}): três marcadores +1/+1 na criatura alvo', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest'), [0, 'Grizzly Bears']], mao: [[0, GV]] });
  joga(e, GV, 'esq', [objN(e, 0, 'Grizzly Bears').id]); igual((objN(e, 0, 'Grizzly Bears').marc as any)['+1/+1'], 3);
});
prova(GV, 'Take ({2}{U}): tira todos os +1/+1 de uma criatura minha e compro esse tanto', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, GV]] });
  const m0 = e.jogs[0].zonas.mao.length; joga(e, GV, 0, [objN(e, 0, 'Grizzly Bears').id]);
  igual((objN(e, 0, 'Grizzly Bears').marc as any)['+1/+1'] || 0, 0, 'sem marcadores'); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 2, 'comprei 2');
});
prova(GV, 'fusão ({2}{G}+{2}{U}, da mão): Give e depois Take na mesma criatura = compro 3', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), ...terrenos(3, 0, 'Forest'), [0, 'Grizzly Bears']], mao: [[0, GV]] });
  const u = objN(e, 0, 'Grizzly Bears').id, m0 = e.jogs[0].zonas.mao.length; joga(e, GV, 'fundida', [u, u]);
  igual((objN(e, 0, 'Grizzly Bears').marc as any)['+1/+1'] || 0, 0); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 3, 'comprei 3');
});

// ── Greenhouse // Rickety Gazebo ──
const GH = 'Greenhouse';
prova(GH, 'Greenhouse ({2}{G}): meus terrenos têm "{T}: um mana de qualquer cor" (Floresta paga o {U} do Opt)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, GH], [0, 'Opt']] });
  M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Opt'), 'controle: sem a porta, Floresta não paga {U}');
  joga(e, GH, 'esq'); ok(objN(e, 0, GH).portas.e, 'porta Greenhouse destrancada');
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Opt'), 'agora a Floresta paga {U}');
});
prova(GH, 'Rickety Gazebo ({3}{G}): ao destrancar, moo 4 e devolvo até duas cartas de permanente dentre elas para a mão', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, GH]] });
  for (const n of ['Lightning Bolt', 'Sol Ring', 'Divination', 'Grizzly Bears']) e.por(0, n, { zona: 'grimorio' });
  joga(e, GH, 0, [], (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.id !== undefined && ['Grizzly Bears', 'Sol Ring'].includes(e.objs[o.id].n)) : -1);
  const mao = naZona(e, 0, 'mao'), cm = naZona(e, 0, 'cemiterio');
  ok(mao.includes('Grizzly Bears') && mao.includes('Sol Ring'), 'as duas permanentes voltaram: ' + mao);
  ok(cm.includes('Lightning Bolt') && cm.includes('Divination'), 'mágicas ficam no cemitério: ' + cm);
});

// ── Grind // Dust ──
const GR = 'Grind';
prova(GR, 'Grind ({1}{B}): um marcador -1/-1 em cada uma de até duas criaturas alvo', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [1, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, GR]] });
  joga(e, GR, 'esq', [objN(e, 1, 'Grizzly Bears').id, objN(e, 1, 'Hill Giant').id]);
  igual(pt(e, objN(e, 1, 'Grizzly Bears')), [1, 1]); igual(pt(e, objN(e, 1, 'Hill Giant')), [2, 2]);
});
prova(GR, 'Dust ({3}{W}, aftermath do cemitério): exila quantas quiser criaturas com -1/-1 (a sem marcador não pode ser alvo)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, GR, { zona: 'cemiterio' }], [1, 'Grizzly Bears', { obj: { marc: { '-1/-1': 1 } } }], [1, 'Hill Giant', { obj: { marc: { '-1/-1': 1 } } }], [1, 'Serra Angel']], mao: [] });
  const anjo = objN(e, 1, 'Serra Angel').id; let viuAnjo = false;
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GR && o.face === 0);
  const fila = [objN(e, 1, 'Grizzly Bears').id, objN(e, 1, 'Hill Giant').id];
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; if (p.ops.some((o: any) => o.o === anjo)) viuAnjo = true; if (!fila.length) return p.ops.findIndex((o: any) => o.a !== 'alvo'); const q = fila.shift(); return p.ops.findIndex((o: any) => o.o === q); });
  ok(!viuAnjo, 'o Anjo sem marcador não é alvo');
  ok(naZona(e, 1, 'exilio').includes('Grizzly Bears') && naZona(e, 1, 'exilio').includes('Hill Giant'), 'os dois exilados');
  ok(noCampo(e, 1).includes('Serra Angel')); ok(naZona(e, 0, 'exilio').includes(GR), 'Grind // Dust exilada');
});

// ── Far // Away ──
const FA = 'Far';
prova(FA, 'Far ({1}{U}): devolve a criatura alvo à mão do dono', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), [1, 'Hill Giant']], mao: [[0, FA]] });
  joga(e, FA, 'esq', [objN(e, 1, 'Hill Giant').id]); ok(naZona(e, 1, 'mao').includes('Hill Giant'));
});
prova(FA, 'Away ({2}{B}): jogador alvo sacrifica uma criatura', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), [1, 'Hill Giant']], mao: [[0, FA]] });
  joga(e, FA, 0, [{ jog: 1 }]); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'));
});
prova(FA, 'fusão ({1}{U}+{2}{B}): devolve uma e o oponente sacrifica a outra', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), ...terrenos(3, 0, 'Swamp'), [1, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, FA]] });
  joga(e, FA, 'fundida', [objN(e, 1, 'Hill Giant').id, { jog: 1 }]);
  ok(naZona(e, 1, 'mao').includes('Hill Giant'), 'Gigante na mão'); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'Urso sacrificado');
});

// ── Farm // Market ──
const FM = 'Farm';
prova(FM, 'Farm ({2}{W}): destrói criatura alvo atacando ou bloqueando (a parada não é alvo)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [[0, FM]] });
  M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === FM && o.face === 'esq'), 'fora do combate não tem alvo');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  const urso = objN(e, 0, 'Grizzly Bears').id, giga = objN(e, 0, 'Hill Giant').id; let viuGiga = false;
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === FM && o.face === 'esq');
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; if (p.ops.some((o: any) => o.o === giga)) viuGiga = true; return p.ops.findIndex((o: any) => o.o === urso); });
  ok(!viuGiga, 'o Gigante parado não é alvo'); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'o atacante morreu');
});
prova(FM, 'Market ({2}{U}, aftermath do cemitério): compra 2 e descarta 2; depois exilada', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, FM, { zona: 'cemiterio' }]], mao: [[0, 'Hill Giant'], [0, 'Grizzly Bears']] });
  const m0 = e.jogs[0].zonas.mao.length; joga(e, FM, 0);
  igual(e.jogs[0].zonas.mao.length, m0, '+2 −2'); ok(naZona(e, 0, 'exilio').includes(FM), 'exilada');
  igual(naZona(e, 0, 'cemiterio').length, 2, 'duas descartadas');
});

// ── Flesh // Blood ──
const FB = 'Flesh';
prova(FB, 'Flesh ({3}{B}{G}): exila card de criatura de um cemitério e põe X +1/+1 na criatura alvo, X = poder do exilado', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), ...terrenos(2, 0, 'Forest'), [1, 'Hill Giant', { zona: 'cemiterio' }], [0, 'Grizzly Bears']], mao: [[0, FB]] });
  joga(e, FB, 'esq', [cem(e, 1, 'Hill Giant').id, objN(e, 0, 'Grizzly Bears').id]);
  ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'exilado do cemitério dele'); igual((objN(e, 0, 'Grizzly Bears').marc as any)['+1/+1'], 3, 'poder 3');
});
prova(FB, 'Blood ({R}{G}): criatura minha causa dano igual ao poder dela a qualquer alvo', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Forest'], [0, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, FB]] });
  joga(e, FB, 0, [objN(e, 1, 'Grizzly Bears').id]);   // o Gigante é a única criatura minha: alvo automático ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), '3 de dano mata o Urso');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Forest'], [0, 'Hill Giant']], mao: [[0, FB]] });
  const v = vida(f, 1); joga(f, FB, 0, [{ jog: 1 }]); igual(vida(f, 1), v - 3, 'no jogador');
});
prova(FB, 'fusão: Flesh e depois Blood — a criatura engordada causa o dano com o poder novo', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Swamp'), ...terrenos(3, 0, 'Forest'), [0, 'Mountain'], [1, 'Hill Giant', { zona: 'cemiterio' }], [0, 'Grizzly Bears']], mao: [[0, FB]] });
  const v = vida(e, 1);
  joga(e, FB, 'fundida', [{ jog: 1 }]);   // o Gigante no cemitério e o Urso são os únicos alvos legais: automáticos igual(vida(e, 1), v - 5, '2 + 3 marcadores = 5');
});
