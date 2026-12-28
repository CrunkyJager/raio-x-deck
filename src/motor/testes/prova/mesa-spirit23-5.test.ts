// src/motor/testes/prova/mesa-spirit23-5.test.ts — SPIRITSEER nuvem 23/12: cartas split/modais novas pedidas por jogadores. Esperado: Oracle.
import { prova, cena, M, ok, igual, naZona, noCampo, resolveTudo, objN, terrenos, respE, opsDe } from './ajuda';

/** conjura a face `face` ('esq' = a da esquerda, 0 = a da direita) da carta `n` (na mão ou no cemitério) e resolve tudo com `f` */
const lanca = (e: any, n: string, face: any, f = (_p: any) => -1, zona = 'mao') => {
  M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona && (o.face ?? 'esq') === face);
  resolveTudo(e, f);
};
const xIgual = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === x || o.x === x) : -1;
const alvoO = (e: any, n: string, j = 1) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === n && (e.objs[o.o].zona === 'pilha' || e.objs[o.o].ctrl === j || e.objs[o.o].dono === j)) : -1;
const ou = (...fs: any[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim') : -1;

// ── Flotsam // Jetsam ──
const FJ = 'Flotsam';
prova('Flotsam // Jetsam', 'Flotsam: Mill three cards. Investigate (uma Clue)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest')], mao: [[0, FJ]] }); const g0 = e.jogs[0].zonas.grimorio.length;
  lanca(e, FJ, 'esq');
  igual(g0 - e.jogs[0].zonas.grimorio.length, 3, 'moeu 3'); igual(naZona(e, 0, 'cemiterio').filter(n => n === 'Wastes').length, 3);
  ok(noCampo(e, 0).includes('Clue'), 'Clue no campo');
});
prova('Flotsam // Jetsam', 'Jetsam: cada oponente moe 3, depois conjuro de graça uma mágica do cemitério dele, que vai ao exílio', () => {
  const e = cena({ grimorio: 0, campo: [...terrenos(6, 0, 'Island')], mao: [[0, FJ]] });
  for (let k = 0; k < 4; k++) e.por(0, 'Wastes', { zona: 'grimorio' });
  for (const n of ['Divination', 'Wastes', 'Wastes']) e.por(1, n, { zona: 'grimorio' });
  const m0 = e.jogs[0].zonas.mao.length;
  lanca(e, FJ, 0, ou(sim, (p: any) => p.tipo === 'jogar' || p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === 'Divination') : -1));
  igual(e.jogs[1].zonas.grimorio.length, 0, 'o oponente moeu 3');
  igual(e.jogs[0].zonas.mao.length, m0 - 1 + 2, 'Divination de graça: comprei 2');
  ok(naZona(e, 1, 'exilio').includes('Divination'), 'exilada em vez do cemitério');
});

// ── Flower // Flourish ──
const FF = 'Flower';
prova('Flower // Flourish', 'Flower: busca Forest ou Plains básica e põe na mão', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, FF]] });
  e.por(0, 'Plains', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' });
  lanca(e, FF, 'esq');
  ok(naZona(e, 0, 'mao').includes('Plains'), 'Plains na mão'); ok(!naZona(e, 0, 'mao').includes('Island'));
});
prova('Flower // Flourish', 'Flourish: minhas criaturas +2/+2 até o fim do turno (a do oponente não)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Forest'), [0, 'Plains'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears']], mao: [[0, FF]] });
  lanca(e, FF, 0);
  igual([M.poder(e, objN(e, 0, 'Grizzly Bears')), M.resistencia(e, objN(e, 0, 'Grizzly Bears'))], [4, 4]);
  igual(M.poder(e, objN(e, 1, 'Grizzly Bears')), 2, 'a do oponente não');
});

// ── Drowner of Truth // Drowned Jungle ──
const DT = 'Drowner of Truth';
prova('Drowner of Truth // Drowned Jungle', 'Drowned Jungle: entra virada e vira para {G} ou {U}', () => {
  const e = cena({ mao: [[0, DT]] }); const c: any = e.jogs[0].zonas.mao.map((id: number) => e.objs[id]).find((o: any) => o.n === DT);
  M.avancar(e); igual(opsDe(e, 'terreno').filter((o: any) => o.id === c.id).map((o: any) => o.face ?? null), [0], 'só a face de terreno');
  respE(e, (o: any) => o.a === 'terreno' && o.id === c.id && o.face === 0);
  ok(c.zona === 'campo' && c.virada, 'entrou virada');
  igual(M.dadoDe(e, c).atv[0].fx[0].prod, ['G', 'U']);
});
prova('Drowner of Truth // Drowned Jungle', 'Drowner of Truth: criatura 7/6 incolor (devoid) por {5}{G/U}{G/U}', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Forest')], mao: [[0, DT]] }); lanca(e, DT, 'esq');
  const d = objN(e, 0, DT); ok(d, 'no campo'); igual([M.poder(e, d), M.resistencia(e, d)], [7, 6]); igual(M.dadoDe(e, d).cores, '');
});
const spawns = (e: any) => noCampo(e, 0).filter(n => /^Eldrazi Spawn/.test(n)).length;
prova('Drowner of Truth // Drowned Jungle', 'When you cast this spell, if {C} was spent to cast it, create two 0/1 colorless Eldrazi Spawn creature tokens', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Forest'), ...terrenos(1, 0, 'Wastes')], mao: [[0, DT]] }); lanca(e, DT, 'esq');
  igual(spawns(e), 2, 'pagou {C} com o Wastes: duas Spawn');
  const f = cena({ campo: [...terrenos(7, 0, 'Forest')], mao: [[0, DT]] }); lanca(f, DT, 'esq');
  igual(spawns(f), 0, 'só mana verde: nenhuma'); ok(objN(f, 0, DT), 'a criatura entrou');
});

// ── Expansion // Explosion ──
const EX = 'Expansion';
prova('Expansion // Explosion', 'Expansion: copia a Divination na pilha (compro 4)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Island')], mao: [[0, 'Divination'], [0, EX]] }); const m0 = e.jogs[0].zonas.mao.length;
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Divination');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === EX && (o.face ?? 'esq') === 'esq');
  resolveTudo(e, alvoO(e, 'Divination'));
  igual(e.jogs[0].zonas.mao.length, m0 - 2 + 4, 'duas Divinations');
});
prova('Expansion // Explosion', 'Expansion: mágica de valor de mana maior que 4 não é alvo', () => {
  const e = cena({ mao: [[0, 'Divination']] }); const a = M.dadoFace(M.carta(EX), 'esq').alvos?.[0] ?? M.carta(EX).alvos[0];
  const d = e.jogs[0].zonas.mao.map((id: number) => e.objs[id])[0]; M.mover(e, d.id, 'pilha');
  ok(M.alvosPossiveis(e, a, { voce: 0, este: -1 }).some((x: any) => x.o === d.id), 'Divination (3) serve');
  igual(a.f.vm, { max: 4 });
});
prova('Expansion // Explosion', 'Explosion com X=2: 2 de dano no oponente e o jogador alvo (eu) compra 2', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), ...terrenos(3, 0, 'Mountain')], mao: [[0, EX]] });
  const v1 = e.jogs[1].vida, m0 = e.jogs[0].zonas.mao.length; let n = 0;
  lanca(e, EX, 0, ou(xIgual(2), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === (n++ === 0 ? 1 : 0)) : -1));
  igual(v1 - e.jogs[1].vida, 2, 'dano X'); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 2, 'comprou X');
});

// ── Failure // Comply ──
prova('Failure // Comply', 'Failure: devolve a mágica alvo à mão do dono', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Island')], mao: [[0, 'Divination'], [0, 'Failure']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Divination');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Failure' && (o.face ?? 'esq') === 'esq');
  resolveTudo(e, alvoO(e, 'Divination'));
  ok(naZona(e, 0, 'mao').includes('Divination'), 'voltou para a mão'); ok(naZona(e, 0, 'cemiterio').includes('Failure'));
});

// ── Crime // Punishment ──
prova('Crime // Punishment', 'Crime: criatura do cemitério do oponente entra sob meu controle', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(2, 0, 'Swamp'), [1, 'Grizzly Bears', { zona: 'cemiterio' }]], mao: [[0, 'Crime']] });
  lanca(e, 'Crime', 'esq', alvoO(e, 'Grizzly Bears'));
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'sob meu controle');
});
prova('Crime // Punishment', 'Punishment X=2: destrói artefato/criatura/encantamento de valor 2; o de 4 fica', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), ...terrenos(2, 0, 'Forest'), [1, 'Grizzly Bears'], [1, 'Arcane Signet'], [1, 'Hill Giant'], [0, 'Rhystic Study']], mao: [[0, 'Crime']] });
  lanca(e, 'Crime', 0, xIgual(2));
  igual(noCampo(e, 1).filter(n => n !== 'Swamp' && n !== 'Forest'), ['Hill Giant']); ok(noCampo(e, 0).includes('Rhystic Study'), 'Rhystic (3) fica');
});

// ── Cut // Ribbons ──
prova('Cut // Ribbons', 'Cut: 4 de dano na criatura alvo', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), [1, 'Hill Giant']], mao: [[0, 'Cut']] });
  lanca(e, 'Cut', 'esq', alvoO(e, 'Hill Giant')); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'));
});
prova('Cut // Ribbons', 'Ribbons (aftermath, do cemitério) X=2: cada oponente perde 2; Ribbons vai ao exílio', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(4, 0, 'Swamp'), [0, 'Cut', { zona: 'cemiterio' }]] });
  const v = [0, 1, 2].map(j => e.jogs[j].vida);
  lanca(e, 'Cut', 0, xIgual(2), 'cemiterio');
  igual([0, 1, 2].map(j => v[j] - e.jogs[j].vida), [0, 2, 2]); ok(naZona(e, 0, 'exilio').includes('Cut'));
});

// ── Depose // Deploy ──
prova('Depose // Deploy', 'Depose: vira a criatura alvo e compro 1', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), [1, 'Grizzly Bears']], mao: [[0, 'Depose']] }); const m0 = e.jogs[0].zonas.mao.length;
  lanca(e, 'Depose', 'esq', alvoO(e, 'Grizzly Bears'));
  ok(objN(e, 1, 'Grizzly Bears').virada, 'virou'); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 1);
});
prova('Depose // Deploy', 'Deploy: duas Thopter 1/1 voadoras, depois 1 de vida por criatura minha (3)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(3, 0, 'Island'), [0, 'Grizzly Bears'], [1, 'Grizzly Bears']], mao: [[0, 'Depose']] });
  const v = e.jogs[0].vida; lanca(e, 'Depose', 0);
  const th = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && M.dadoDe(e, o).sub?.includes('Thopter'));
  igual(th.length, 2); ok(M.temKw(e, th[0], 'voar'), 'voar'); igual(e.jogs[0].vida - v, 3);
});

// ── Discovery // Dispersal ──
prova('Discovery // Dispersal', 'Discovery: vigiar 2 e compro 1', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Swamp']], mao: [[0, 'Discovery']] }); const m0 = e.jogs[0].zonas.mao.length, g0 = e.jogs[0].zonas.grimorio.length;
  lanca(e, 'Discovery', 'esq'); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 1); igual(g0 - e.jogs[0].zonas.grimorio.length, 1 + naZona(e, 0, 'cemiterio').filter(n => n === 'Wastes').length);
});
prova('Discovery // Dispersal', 'Dispersal: o oponente devolve a não-terreno de maior valor (Hill Giant) e descarta 1', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [0, 'Swamp'], [1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Forest']], mao: [[0, 'Discovery'], [1, 'Lightning Bolt']] });
  lanca(e, 'Discovery', 0);
  ok(!noCampo(e, 1).includes('Hill Giant') && noCampo(e, 1).includes('Grizzly Bears') && noCampo(e, 1).includes('Forest'), 'só o Gigante saiu');
  igual(e.jogs[1].zonas.mao.length, 1, 'voltou 1 e descartou 1'); igual(naZona(e, 1, 'cemiterio').length, 1);
});

// ── Cease // Desist ──
prova('Cease // Desist', 'Cease: exila até duas cartas de um só cemitério; o jogador alvo ganha 2 e compra 1', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], [1, 'Grizzly Bears', { zona: 'cemiterio' }], [1, 'Hill Giant', { zona: 'cemiterio' }]], mao: [[0, 'Cease']] });
  const v = e.jogs[0].vida, m0 = e.jogs[0].zonas.mao.length;
  lanca(e, 'Cease', 'esq', (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.zona === 'cemiterio' && e.objs[o.o].dono === 1 && !(p.ja || []).includes(o.o)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.jog === 0); });
  igual(naZona(e, 1, 'exilio').sort(), ['Grizzly Bears', 'Hill Giant']); igual(e.jogs[0].vida - v, 2); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 1);
});
prova('Cease // Desist', 'Cease: alvos de dois cemitérios diferentes não valem (from a single graveyard)', () => {
  igual(M.carta('Cease').alvos[0].mesmoJogador, true); igual(M.carta('Cease').alvos[0].max, 2);
});
prova('Cease // Desist', 'Desist: destrói todos os artefatos e encantamentos (criatura fica)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Forest'), ...terrenos(2, 0, 'Plains'), [1, 'Arcane Signet'], [0, 'Rhystic Study'], [1, 'Grizzly Bears']], mao: [[0, 'Cease']] });
  lanca(e, 'Cease', 0);
  ok(!noCampo(e).includes('Arcane Signet') && !noCampo(e).includes('Rhystic Study'), 'foram'); ok(noCampo(e, 1).includes('Grizzly Bears'));
});
