// src/motor/testes/casos-familias-fam5.test.ts — casos de REGRA das famílias consertadas pelo WRAITHSEER (nuvem, ramo conserto-fam5):
// cada peça nova do motor com uma carta de exemplo que não é a reprovada (a reprovada tem o caso dela na prova do lote).
import { test, expect } from 'vitest';
import { cena, M, objN, conj, resolveTudo } from './prova/ajuda';

// 613.4b: est ptDefinido com filtro/equipada cujo P/R base é contagem ({conta}), lida na hora. Família "P/R base contado":
// Aettir and Priwen (sua vida), Porcelain Gallery (quantas criaturas você controla)
test('613.4b — Porcelain Gallery destrancada: minhas criaturas têm P/R base = quantas criaturas controlo; marcador soma por cima', () => {
  const e = cena({ campo: [[0, "Dollmaker's Shop"], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, 'Ornithopter']] });
  M.porPorta(e, objN(e, 0, "Dollmaker's Shop"), 'd', true);
  const u = objN(e, 0, 'Grizzly Bears'), pt = (o: any) => [M.poder(e, o), M.resistencia(e, o)];
  expect(pt(u)).toEqual([2, 2]); expect(pt(objN(e, 0, 'Hill Giant'))).toEqual([2, 2]); expect(pt(objN(e, 1, 'Grizzly Bears'))).toEqual([2, 2]);
  e.por(0, 'Serra Angel'); expect(pt(u)).toEqual([3, 3]);
  (u.marc as any)['+1/+1'] = 1; expect(pt(u)).toEqual([4, 4]);
});