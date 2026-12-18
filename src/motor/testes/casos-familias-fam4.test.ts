// src/motor/testes/casos-familias-fam4.test.ts — casos de REGRA das famílias consertadas pelo WRAITHSEER (nuvem, ramo conserto-fam4):
// cada peça nova do motor com uma carta de exemplo que não é a reprovada (a reprovada tem o caso dela na prova do lote).
import { test, expect } from 'vitest';
import { cena, M } from './prova/ajuda';

// 402.2: est maoMax lê "afeta" relativo a quem controla a fonte (voce / cadaJogador / cadaOponente). Família "mão máxima
// de outros jogadores": Folio of Fancies (todos sem máximo), Jin-Gitaxias (oponentes com 0; o meu não muda)
test('402.2 — mão máxima imposta: Jin-Gitaxias zera a do oponente e não mexe na minha; Reliquary Tower do oponente o livra', () => {
  const e = cena({ campo: [[0, 'Jin-Gitaxias, Core Augur']], mao: [[0, 'Ornithopter']] });
  expect([M.maoMax(e, 0), M.maoMax(e, 1)]).toEqual([7, 0]);
  const f = cena({ campo: [[0, 'Jin-Gitaxias, Core Augur'], [1, 'Reliquary Tower']], mao: [[0, 'Ornithopter']] });
  expect(M.maoMax(f, 1)).toBe(Infinity);
});
