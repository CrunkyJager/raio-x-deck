// src/motor/testes/prova/mesa-spirit23-24.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Welding Jar … Planetarium of Wan Shi Tong). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, fecha, atacaCom } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ativar = (e: any, n: string, k = 0, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k); resolveTudo(e, f); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const GB = 'Grizzly Bears', SA = 'Serra Angel', LB = 'Lightning Bolt';
const miraObj = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ativs = (e: any, n: string) => { if (!e.perg) M.avancar(e); return (e.perg?.ops || []).filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };

// ── Welding Jar ──
const WJ = 'Welding Jar';
prova(WJ, 'Sacrifice this artifact: Regenerate target artifact (o artefato destruído fica, virado; o Jar vai ao cemitério)', () => {
  const e = cena({ campo: [[0, WJ], [0, 'Ornithopter']] });
  ativar(e, WJ, 0, miraObj(e, 'Ornithopter'));
  ok(naZona(e, 0, 'cemiterio').includes(WJ), 'o Jar foi sacrificado');
  const o = objN(e, 0, 'Ornithopter'); e.perg = null;
  M.executar(e, { op: 'destruir', em: 'este' }, { voce: 1, este: o.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  ok(noCampo(e, 0).includes('Ornithopter'), 'regenerou'); ok(objN(e, 0, 'Ornithopter').virada, 'regenerado fica virado');
});
prova(WJ, 'controle: sem ativar, o artefato destruído morre; criatura não-artefato não é alvo', () => {
  const e = cena({ campo: [[0, WJ], [0, 'Ornithopter'], [0, GB]] }); const o = objN(e, 0, 'Ornithopter');
  M.executar(e, { op: 'destruir', em: 'este' }, { voce: 1, este: o.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'morreu');
  const ids = M.alvosPossiveis(e, M.carta(WJ).atv[0].alvos[0], { voce: 0, este: objN(e, 0, WJ).id }).map((x: any) => x.o);
  ok(!ids.includes(objN(e, 0, GB).id), 'o Urso não é artefato'); ok(ids.includes(objN(e, 0, WJ).id), 'o próprio Jar é artefato');
});

// ── Empyrean Eagle ──
const EE = 'Empyrean Eagle';
prova(EE, 'Flying; other creatures you control with flying get +1/+1 (o Anjo meu sim; o Urso, o Anjo do oponente e a própria Águia não)', () => {
  const e = cena({ campo: [[0, EE], [0, SA], [0, GB], [1, SA]] });
  ok(M.temKw(e, objN(e, 0, EE), 'voar'), 'voa');
  igual([pt(e, objN(e, 0, SA)), pt(e, objN(e, 0, GB)), pt(e, objN(e, 1, SA)), pt(e, objN(e, 0, EE))], [[5, 5], [2, 2], [4, 4], [2, 3]]);
});

// ── Blinkmoth Nexus ──
const BN = 'Blinkmoth Nexus';
prova(BN, '{T}: Add {C}', () => {
  const e = cena({ campo: [[0, BN]] }); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'mana' && e.objs[o.id].n === BN), 'dá mana');
  ok(!M.temTipo(e, objN(e, 0, BN), 'Creature'), 'parada não é criatura');
});
prova(BN, '{1}: vira criatura artefato Blinkmoth 1/1 voadora até o fim do turno, ainda terreno', () => {
  const e = cena({ campo: [[0, BN], [0, 'Wastes']] }); ativar(e, BN, 1);
  const b = objN(e, 0, BN);
  ok(M.temTipo(e, b, 'Creature') && M.temTipo(e, b, 'Artifact') && M.temTipo(e, b, 'Land'), 'criatura artefato terreno');
  igual(pt(e, b), [1, 1]); ok(M.temKw(e, b, 'voar'), 'voa'); ok((M.dadoDe(e, b).sub || []).includes('Blinkmoth'), 'Blinkmoth');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(!M.temTipo(e, objN(e, 0, BN), 'Creature'), 'no turno seguinte não é mais criatura');
});
prova(BN, '{1},{T}: Blinkmoth alvo +1/+1 até o fim do turno (um Nexus dá +1/+1 no outro animado)', () => {
  const e = cena({ campo: [[0, BN], [0, BN], ...terrenos(3, 0, 'Wastes')] });
  const [b1, b2] = e.campo.filter((i: number) => e.objs[i].n === BN).map((i: number) => e.objs[i]);
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === b2.id && o.k === 1); resolveTudo(e);
  ok(M.temTipo(e, b2, 'Creature'), 'b2 criatura');
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === b2.id && o.k === 2);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === b2.id) : -1);
  igual(pt(e, b2), [2, 2], 'b2 2/2 (mira a si mesmo: é criatura Blinkmoth)'); ok(b2.virada, 'b2 virou'); ok(!M.temTipo(e, b1, 'Creature'), 'b1 parado');
});
prova(BN, 'controle: o alvo tem que ser criatura Blinkmoth (o Urso não serve)', () => {
  const e = cena({ campo: [[0, BN], [0, GB]] }); const ids = M.alvosPossiveis(e, M.carta(BN).atv[2].alvos[0], { voce: 0, este: objN(e, 0, BN).id }).map((x: any) => x.o);
  ok(!ids.includes(objN(e, 0, GB).id), 'Urso'); ok(!ids.includes(objN(e, 0, BN).id), 'o Nexus parado não é criatura');
});

// ── Erebos, God of the Dead ──
const ER = 'Erebos, God of the Dead';
prova(ER, 'Indestructible; com devoção ao preto menor que cinco não é criatura', () => {
  const e = cena({ campo: [[0, ER]] }); const x = objN(e, 0, ER);
  ok(!M.temTipo(e, x, 'Creature'), 'devoção 1: não é criatura'); ok(M.temKw(e, x, 'indestrutivel'), 'indestrutível');
});
prova(ER, 'com devoção ao preto cinco ou mais é criatura 5/7 (Erebos {B} + Phyrexian Obliterator {B}{B}{B}{B})', () => {
  const e = cena({ campo: [[0, ER], [0, 'Phyrexian Obliterator']] }); const x = objN(e, 0, ER);
  ok(M.temTipo(e, x, 'Creature'), 'criatura'); igual(pt(e, x), [5, 7]);
});
prova(ER, 'Your opponents can\'t gain life (eu ganho)', () => {
  const e = cena({ campo: [[0, ER]] }); M.avancar(e); M.ganharVida(e, 1, 5); M.ganharVida(e, 0, 5);
  igual([vida(e, 1), vida(e, 0)], [40, 45]);
});
prova(ER, '{1}{B}, Pay 2 life: Draw a card', () => {
  const e = cena({ campo: [[0, ER], ...terrenos(2, 0, 'Swamp')] }); const m0 = mao(e);
  ativar(e, ER, 0); igual([mao(e) - m0, vida(e, 0)], [1, 38]);
});

// ── Eaten Alive ──
const EA = 'Eaten Alive';
prova(EA, 'custo adicional: sacrifica uma criatura; exila criatura alvo', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, GB], [1, SA]], mao: [[0, EA]] });
  conjura(e, EA, (p: any) => p.tipo === 'alvo' ? miraObj(e, SA, 1)(p) : -1);
  ok(naZona(e, 1, 'exilio').includes(SA), 'o Anjo exilado'); ok(naZona(e, 0, 'cemiterio').includes(GB), 'o Urso sacrificado');
});
prova(EA, 'ou paga {3}{B} a mais (sem criatura para sacrificar, com 5 Pântanos)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), [1, SA]], mao: [[0, EA]] });
  conjura(e, EA, (p: any) => p.tipo === 'alvo' ? miraObj(e, SA, 1)(p) : -1);
  ok(naZona(e, 1, 'exilio').includes(SA), 'exilado');
  igual(e.campo.filter((i: number) => e.objs[i].n === 'Swamp' && e.objs[i].virada).length, 5, 'pagou {B} + {3}{B}');
});
prova(EA, 'controle: sem criatura e com só 1 Pântano não dá para conjurar', () => {
  const e = cena({ campo: [[0, 'Swamp'], [1, SA]], mao: [[0, EA]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === EA));
});

// ── Lathiel, the Bounteous Dawn ──
const LT = 'Lathiel, the Bounteous Dawn';
prova(LT, 'Lifelink; no final, se ganhei vida, distribuo até esse tanto de +1/+1 entre outras criaturas (3 de vida: 3 marcadores no Urso)', () => {
  const e = cena({ campo: [[0, LT, { virada: true }], [0, GB]] }); ok(M.temKw(e, objN(e, 0, LT), 'vinculoVida'), 'vínculo');
  M.ganharVida(e, 0, 3);
  andaAte(e, 'limpeza', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  igual([mais1(objN(e, 0, GB)), mais1(objN(e, 0, LT))], [3, 0], 'o Urso ganhou 3; a Lathiel (não é outra) nada');
});
prova(LT, 'controle: sem vida ganha no turno, nenhum marcador', () => {
  const e = cena({ campo: [[0, LT, { virada: true }], [0, GB]] });
  andaAte(e, 'limpeza', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined) : -1);
  igual(mais1(objN(e, 0, GB)), 0);
});

// ── Render Silent ──
const RS = 'Render Silent';
const oponenteConjura = (e: any, nome: string) => {   // o mesmo de mesa-resto.test.ts
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
prova(RS, 'Counter target spell (o Brainstorm do oponente vai ao cemitério sem resolver)', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(2, 0, 'Island')], mao: [[0, RS]] }); oponenteConjura(e, 'Brainstorm');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RS); resolveTudo(e);
  ok(naZona(e, 1, 'cemiterio').includes('Brainstorm'), 'o Brainstorm foi anulado'); ok(naZona(e, 0, 'cemiterio').includes(RS));
  igual(e.jogs[1].zonas.mao.length, 0, 'não comprou');
});
prova(RS, 'controle: custo {W}{U}{U}: sem branco não conjura', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, RS]] }); oponenteConjura(e, 'Brainstorm');
  ok(!(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === RS)));
});

// ── Splash Portal ──
const SP = 'Splash Portal';
prova(SP, 'exila criatura minha e devolve; se for Bird/Frog/Otter/Rat compra (Ornithopter não é Bird: não compra; Birds of Paradise compra)', () => {
  for (const [n, compra] of [['Birds of Paradise', 1], [GB, 0]] as const) {
    const e = cena({ campo: [[0, 'Island'], [0, n, { marc: { '+1/+1': 1 } }]], mao: [[0, SP]] }); const m0 = mao(e);
    conjura(e, SP, miraObj(e, n));
    ok(noCampo(e, 0).includes(n), n + ' voltou'); igual(mais1(objN(e, 0, n)), 0, 'objeto novo: sem marcador');
    igual(mao(e) - m0, -1 + compra, n);
  }
});

// ── Bothersome Quasit ──
const BQ = 'Bothersome Quasit';
prova(BQ, 'Menace; ao conjurar mágica não-criatura, incita criatura alvo de oponente', () => {
  const e = cena({ campo: [[0, BQ], [0, 'Mountain'], [1, GB]], mao: [[0, 'Shock']] }); ok(M.temKw(e, objN(e, 0, BQ), 'ameaca'), 'ameaça');
  conjura(e, 'Shock', (p: any) => p.tipo === 'alvo' ? (p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) >= 0 && p.ops.some((o: any) => o.jog === 1) ? p.ops.findIndex((o: any) => o.jog === 1) : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB)) : -1);
  ok(M.tempNoObj(e, objN(e, 1, GB), 'incitado'), 'o Urso foi incitado');
});
prova(BQ, 'criatura de oponente incitada não pode bloquear (a não incitada pode)', () => {
  const e = cena({ campo: [[0, BQ], [1, GB], [1, 'Hill Giant']] }); const u = objN(e, 1, GB);
  e.perg = null; M.executar(e, { op: 'incitar', em: 'este' }, { voce: 0, este: u.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  ok(M.tempNoObj(e, u, 'incitado'), 'incitado');
  ok(!M.podeBloquear(e, u, 1), 'o Urso incitado não bloqueia'); ok(M.podeBloquear(e, objN(e, 1, 'Hill Giant'), 1), 'o Gigante bloqueia');
  const c = cena({ campo: [[1, GB]] }); const v = objN(c, 1, GB); c.perg = null; M.executar(c, { op: 'incitar', em: 'este' }, { voce: 0, este: v.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  ok(M.podeBloquear(c, v, 1), 'controle: sem o Quasit, a incitada pode bloquear');
});
prova(BQ, 'controle: mágica de criatura não dispara', () => {
  const e = cena({ campo: [[0, BQ], ...terrenos(2, 0, 'Forest'), [1, GB]], mao: [[0, GB]] }); conjura(e, GB, miraObj(e, GB, 1));
  ok(!M.tempNoObj(e, objN(e, 1, GB), 'incitado'));
});

// ── Planetarium of Wan Shi Tong ──
const PW = 'Planetarium of Wan Shi Tong';
prova(PW, '{1},{T}: Scry 2 (olho as duas do topo)', () => {
  const e = cena({ campo: [[0, PW], [0, 'Wastes']] }); let viu = 0;
  ativar(e, PW, 0, (p: any) => { if (p.tipo === 'videncia') { viu++; return 0; } return -1; });
  ok(viu >= 1, 'perguntou a vidência'); ok(objN(e, 0, PW).virada, 'virou');
});
