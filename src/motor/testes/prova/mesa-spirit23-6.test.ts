// src/motor/testes/prova/mesa-spirit23-6.test.ts — SPIRITSEER nuvem 23/12: cartas novas pedidas por jogadores (split/aftermath/fusão e Nadaar).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Faces de split: 'esq' = metade da esquerda, 0 = da direita, 'fundida' = as duas.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha } from './ajuda';
const GB = 'Grizzly Bears', OR = 'Ornithopter';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio;
const vida = (e: any, j: number) => e.jogs[j].vida;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
/** conjura a carta `n` pela face pedida (undefined = qualquer) e resolve tudo */
const usa = (e: any, n: string, face: any, f = (_p: any) => -1) => {
  e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && (face === undefined || o.face === face)); resolveTudo(e, f);
};
const formas = (e: any, n: string) => { e.perg = null!; M.avancar(e); return (e.perg?.ops || []).filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n).map((o: any) => o.face); };

// ── Commit // Memory ──
const CO = 'Commit // Memory'.split(' //')[0];
prova('Commit // Memory', 'Commit: põe a permanente não terreno alvo no grimório do dono, segunda a partir do topo', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, GB]], mao: [[0, CO], [0, OR]] });
  const l: string[] = [];
  usa(e, CO, 'esq', (p: any) => { if (p.tipo === 'alvo' && !l.length) l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j')); return alvoN(e, GB, 1)(p); });
  ok(!noCampo(e, 1).includes(GB), 'saiu do campo'); const g = grim(e, 1);
  igual(e.objs[g[g.length - 2]].n, GB, 'segunda do topo'); ok(e.objs[g[g.length - 1]].n !== GB, 'não é a do topo');
  ok(!l.includes('Island'), 'terreno não é alvo: ' + l);
});
prova('Commit // Memory', 'Commit: a mágica alvo na pilha vai para o grimório do dono, segunda do topo (não resolve)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), ...terrenos(2, 0, 'Forest')], mao: [[0, CO], [0, GB]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB);
  ok(e.pilha.length === 1, 'Bears na pilha');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CO && o.face === 'esq');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  ok(!noCampo(e, 0).includes(GB), 'não entrou'); const g = grim(e, 0); igual(e.objs[g[g.length - 2]].n, GB, 'segunda do topo');
});
prova('Commit // Memory', 'Memory (aftermath, do cemitério): cada um embaralha mão e cemitério no grimório e compra sete; depois se exila', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island')], mao: [[0, OR], [0, GB]] }); noCemit(e, CO); noCemit(e, GB); noCemit(e, OR, 1);
  e.por(1, GB, { zona: 'mao' });
  const g0 = grim(e, 0).length, g1 = grim(e, 1).length;
  usa(e, CO, 0);
  igual(mao(e, 0), 7, 'eu compro sete'); igual(mao(e, 1), 7, 'ele compra sete');
  igual(naZona(e, 0, 'cemiterio'), [], 'meu cemitério foi embaralhado'); igual(naZona(e, 1, 'cemiterio'), [], 'o dele também');
  igual(grim(e, 0).length, g0 + 3 - 7, 'mão (2) e cemitério (Bears) no grimório'); igual(grim(e, 1).length, g1 + 2 - 7);
  ok(naZona(e, 0, 'exilio').includes(CO), 'exilada');
});
prova('Commit // Memory', 'Memory só sai do cemitério (aftermath): da mão só Commit', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island'), [1, GB]], mao: [[0, CO]] });
  const f = formas(e, CO); ok(f.length === 1 && f[0] !== 0, 'da mão só a esquerda: ' + JSON.stringify(f));
});

// ── Connive // Concoct ──
const CN = 'Connive';
prova('Connive // Concoct', 'Connive: ganho o controle da criatura alvo de poder 2 ou menos (para sempre)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, GB], [1, 'Hill Giant']], mao: [[0, CN], [0, OR]] });
  const l: string[] = [];
  usa(e, CN, 'esq', (p: any) => { if (p.tipo === 'alvo' && !l.length) l.push(...p.ops.map((q: any) => e.objs[q.o]?.n)); return alvoN(e, GB, 1)(p); });
  ok(noCampo(e, 0).includes(GB), 'é meu'); ok(!l.includes('Hill Giant'), 'poder 3 não é alvo: ' + l);
  e.turno.n += 2; ok(noCampo(e, 0).includes(GB), 'continua meu');
});
prova('Connive // Concoct', 'Concoct: vidência 3, depois devolve uma carta de criatura do meu cemitério ao campo', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [0, 'Swamp']], mao: [[0, CN], [0, OR]] }); noCemit(e, GB); noCemit(e, 'Hill Giant', 1);
  let vigiou = false;
  usa(e, CN, 0, (p: any) => { if (/vigi|videncia|surveil/i.test(JSON.stringify(p)) ) vigiou = true; return -1; });
  ok(noCampo(e, 0).includes(GB), 'Bears voltou'); ok(!noCampo(e, 0).includes('Hill Giant'), 'só do meu cemitério'); ok(vigiou, 'vigiou');
});

// ── Consecrate // Consume ──
const CS = 'Consecrate';
prova('Consecrate // Consume', 'Consecrate: exila a carta alvo de um cemitério e compra uma', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains')], mao: [[0, CS], [0, OR]] }); noCemit(e, GB, 1);
  const m0 = mao(e); usa(e, CS, 'esq', alvoN(e, GB));
  ok(naZona(e, 1, 'exilio').includes(GB), 'exilada'); igual(mao(e), m0 - 1 + 1, 'comprou uma');
});
prova('Consecrate // Consume', 'Consume: o jogador alvo sacrifica a criatura de maior poder e eu ganho vida igual ao poder dela', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(2, 0, 'Swamp'), [1, GB], [1, 'Hill Giant']], mao: [[0, CS], [0, OR]] });
  usa(e, CS, 0, alvoJ(1));
  ok(!noCampo(e, 1).includes('Hill Giant'), 'o maior saiu'); ok(noCampo(e, 1).includes(GB), 'o menor fica'); igual(vida(e, 0), 43, '+3');
});

// ── Consign // Oblivion ──
const CG = 'Consign';
prova('Consign // Oblivion', 'Consign: devolve a permanente não terreno alvo à mão do dono', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), [1, GB]], mao: [[0, CG], [0, OR]] });
  usa(e, CG, 'esq', alvoN(e, GB)); ok(naZona(e, 1, 'mao').includes(GB));
});
prova('Consign // Oblivion', 'Oblivion (aftermath, do cemitério): o oponente alvo descarta duas; depois se exila', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp')], mao: [[0, OR]] }); noCemit(e, CG);
  for (const n of [GB, OR, 'Hill Giant']) e.por(1, n, { zona: 'mao' });
  usa(e, CG, 0, alvoJ(1)); igual(mao(e, 1), 1, 'descartou duas'); ok(naZona(e, 0, 'exilio').includes(CG), 'exilada');
});

// ── Alive // Well ──
const AL = 'Alive';
prova('Alive // Well', 'Alive: cria uma ficha de Centauro verde 3/3', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Forest')], mao: [[0, AL], [0, OR]] }); usa(e, AL, 'esq');
  const f = fichas(e); igual(f.length, 1); igual([M.poder(e, f[0]), M.resistencia(e, f[0])], [3, 3]);
});
prova('Alive // Well', 'Well: ganho 2 de vida por criatura que controlo', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, GB], [0, GB], [1, GB]], mao: [[0, AL], [0, OR]] }); usa(e, AL, 0); igual(vida(e, 0), 44);
});
prova('Alive // Well', 'fundida: o Centauro entra antes e conta para a vida (3 criaturas = 6)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Forest'), [0, 'Plains'], [0, GB], [0, GB]], mao: [[0, AL], [0, OR]] });
  usa(e, AL, 'fundida'); igual(fichas(e).length, 1); igual(vida(e, 0), 46);
});

// ── Assure // Assemble ──
const AS = 'Assure';
prova('Assure // Assemble', 'Assure: +1/+1 na criatura alvo e indestrutível até o fim do turno', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [0, GB]], mao: [[0, AS], [0, OR]] }); usa(e, AS, 'esq', alvoN(e, GB));
  const b = objN(e, 0, GB); igual((b.marc as any)['+1/+1'], 1); ok(M.temKw(e, b, 'indestrutivel'), 'indestrutível');
});
prova('Assure // Assemble', 'Assemble: três fichas 2/2 Elfo Cavaleiro com vigilância', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest'), ...terrenos(3, 0, 'Plains')], mao: [[0, AS], [0, OR]] }); usa(e, AS, 0);
  const f = fichas(e); igual(f.length, 3); ok(f.every((o: any) => M.temKw(e, o, 'vigilancia') && M.poder(e, o) === 2 && M.resistencia(e, o) === 2));
});

// ── Beck // Call ──
const BK = 'Beck';
prova('Beck // Call', 'Call: quatro fichas 1/1 Pássaro voadoras', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(3, 0, 'Island')], mao: [[0, BK], [0, OR]] }); usa(e, BK, 0);
  const f = fichas(e); igual(f.length, 4); ok(f.every((o: any) => M.temKw(e, o, 'voar')));
});
prova('Beck // Call', 'fundida: neste turno, cada criatura que entra me deixa comprar (os quatro Pássaros = 4 cartas)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(2, 0, 'Island'), ...terrenos(3, 0, 'Forest')], mao: [[0, BK], [0, OR]] });
  const m0 = mao(e); usa(e, BK, 'fundida', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim') : -1);
  igual(fichas(e).length, 4); igual(mao(e), m0 - 1 + 4, 'comprou quatro');
});
prova('Beck // Call', 'Beck: neste turno, criatura que entra (conjurada depois) me deixa comprar', () => {
  const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim') : -1;
  const e = cena({ campo: [...terrenos(3, 0, 'Forest'), [0, 'Island']], mao: [[0, BK], [0, OR], [0, GB]] });
  usa(e, BK, 'esq'); const m0 = mao(e);
  usa(e, GB, undefined, sim); igual(mao(e), m0 - 1 + 1, 'neste turno compra');
  const s = cena({ campo: [...terrenos(3, 0, 'Forest'), [0, 'Island']], mao: [[0, OR], [0, GB]] }); const m1 = mao(s);
  usa(s, GB, undefined, sim); igual(mao(s), m1 - 1, 'controle: sem Beck não compra');
});

// ── Breaking // Entering ──
const BR = 'Breaking';
prova('Breaking // Entering', 'Breaking: o jogador alvo mói oito', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Swamp']], mao: [[0, BR], [0, OR]] }); usa(e, BR, 'esq', alvoJ(1));
  igual(naZona(e, 1, 'cemiterio').length, 8);
});
prova('Breaking // Entering', 'Entering: uma carta de criatura de qualquer cemitério entra sob meu controle, com ímpeto', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), ...terrenos(3, 0, 'Mountain')], mao: [[0, BR], [0, OR]] }); noCemit(e, 'Hill Giant', 1);
  usa(e, BR, 0); const h = objN(e, 0, 'Hill Giant'); ok(h, 'entrou sob meu controle'); ok(M.temKw(e, h, 'pressa'), 'ímpeto');
});
prova('Breaking // Entering', 'fundida: mói oito do oponente e pega uma criatura que caiu', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), ...terrenos(2, 0, 'Mountain'), [0, 'Island']], mao: [[0, BR], [0, OR]] });
  for (let i = 0; i < 8; i++) e.por(1, GB, { zona: 'grimorio' });
  usa(e, BR, 'fundida', alvoJ(1)); ok(noCampo(e, 0).includes(GB), 'Bears moído entrou do meu lado'); igual(naZona(e, 1, 'cemiterio').length, 7);
});

// ── Catch // Release ──
const CT = 'Catch';
prova('Catch // Release', 'Catch: ganho o controle da permanente alvo até o fim do turno, desvirada e com ímpeto', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), [0, 'Mountain'], [1, 'Hill Giant', { virada: true }]], mao: [[0, CT], [0, OR]] });
  usa(e, CT, 'esq', alvoN(e, 'Hill Giant')); const h = objN(e, 0, 'Hill Giant');
  ok(h, 'é meu'); ok(!h.virada, 'desvirou'); ok(M.temKw(e, h, 'pressa'), 'ímpeto');
});
prova('Catch // Release', 'Release: cada jogador sacrifica um artefato, uma criatura, um encantamento, um terreno e um planeswalker', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), ...terrenos(3, 0, 'Plains'), [0, GB], [0, OR], [1, GB], [1, 'Sol Ring'], [1, 'Ghostly Prison'], [1, 'Island']], mao: [[0, CT]] });
  usa(e, CT, 0);
  igual(noCampo(e, 1), [], 'ele perde os quatro'); ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 0).includes(OR), 'eu perco o Bears e o Ornithopter (criatura + artefato)');
  igual(noCampo(e, 0).filter(n => n === 'Mountain' || n === 'Plains').length, 5, 'e um terreno');
});

// ── Nadaar, Selfless Paladin ──
const NA = 'Nadaar, Selfless Paladin';
prova(NA, 'vigilância; ao entrar e ao atacar entra/avança na masmorra', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains')], mao: [[0, NA]] });
  usa(e, NA, undefined, (p: any) => p.tipo === 'opcao' || p.tipo === 'escolha' ? 0 : -1);
  const n = objN(e, 0, NA); ok(M.temKw(e, n, 'vigilancia')); ok(e.jogs[0].masm, 'entrou numa masmorra'); const s0 = JSON.stringify(e.jogs[0].masm);
  n.doente = false; ate(e, 'atacar'); atacaCom(e, n); fecha(e, 'atacar'); resolveTudo(e, (p: any) => p.tipo === 'opcao' || p.tipo === 'escolha' ? 0 : -1);
  ok(JSON.stringify(e.jogs[0].masm) !== s0, 'avançou ao atacar'); ok(!n.virada, 'vigilância: não virou');
});
prova(NA, 'as outras criaturas que controlo ganham +1/+1 só se completei uma masmorra', () => {
  const e = cena({ campo: [[0, NA], [0, GB], [1, GB]] }); const b = objN(e, 0, GB), n = objN(e, 0, NA);
  igual(M.poder(e, b), 2, 'sem masmorra completa');
  e.jogs[0].completas = ['Lost Mine of Phandelver'];
  igual([M.poder(e, b), M.resistencia(e, b)], [3, 3], 'completou'); igual(M.poder(e, n), 3, 'Nadaar não'); igual(M.poder(e, objN(e, 1, GB)), 2, 'a do oponente não');
});
