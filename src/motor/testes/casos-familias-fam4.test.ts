// src/motor/testes/casos-familias-fam4.test.ts — casos de REGRA das famílias consertadas pelo WRAITHSEER (nuvem, ramo conserto-fam4):
// cada peça nova do motor com uma carta de exemplo que não é a reprovada (a reprovada tem o caso dela na prova do lote).
import { test, expect } from 'vitest';
import { cena, M, conj, resolveTudo, objN } from './prova/ajuda';

// 402.2: est maoMax lê "afeta" relativo a quem controla a fonte (voce / cadaJogador / cadaOponente). Família "mão máxima
// de outros jogadores": Folio of Fancies (todos sem máximo), Jin-Gitaxias (oponentes com 0; o meu não muda)
test('402.2 — mão máxima imposta: Jin-Gitaxias zera a do oponente e não mexe na minha; Reliquary Tower do oponente o livra', () => {
  const e = cena({ campo: [[0, 'Jin-Gitaxias, Core Augur']], mao: [[0, 'Ornithopter']] });
  expect([M.maoMax(e, 0), M.maoMax(e, 1)]).toEqual([7, 0]);
  const f = cena({ campo: [[0, 'Jin-Gitaxias, Core Augur'], [1, 'Reliquary Tower']], mao: [[0, 'Ornithopter']] });
  expect(M.maoMax(f, 1)).toBe(Infinity);
});

// 608.2c: "its controller" sem objeto explícito (quem controlador/dono sem em) é o do objeto do evento no gatilho ou, numa
// mágica, o do 1º alvo. Família "its controller sem vínculo": Parasitic Impetus, Introduction to Annihilation, Proteus Staff, Selvala
test('608.2c — Introduction to Annihilation no Grizzly Bears do oponente: ele (o controlador do alvo) compra uma carta', () => {
  const e = cena({ campo: Array(5).fill([0, 'Wastes']).concat([[1, 'Grizzly Bears']]), mao: [[0, 'Introduction to Annihilation'], [0, 'Ornithopter']] });
  const m1 = e.jogs[1].zonas.mao.length, m0 = e.jogs[0].zonas.mao.length;
  M.avancar(e); conj(e, 'Introduction to Annihilation');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears') : -1);
  expect(objN(e, 1, 'Grizzly Bears')).toBeFalsy();
  expect([e.jogs[0].zonas.mao.length - m0, e.jogs[1].zonas.mao.length - m1]).toEqual([-1, 1]);
});
