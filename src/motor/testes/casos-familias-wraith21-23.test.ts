// src/motor/testes/casos-familias-wraith21-23.test.ts — casos de REGRA das famílias consertadas no ramo wraith-faltas21-23 (WRAITHSEER nuvem 21/12).
import { test, expect } from 'vitest';
import { cena, M, objN } from './prova/ajuda';

// 702.11d/e: "hexproof from [qualidade]" — a palavra-chave antimagia com filtro f lido contra o OBJETO fonte (como a proteção, 702.16)
test('702.11d — antimagia com f: só a fonte que bate no filtro deixa de mirar (Grizzly Bears, nCores 1)', () => {
  const e: any = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Prodigal Pyromancer'], [1, 'Ornithopter']] });
  const k = { k: 'antimagia', f: { nCores: 1 } };
  expect([M.antimagiaVale(e, k, objN(e, 1, 'Prodigal Pyromancer')), M.antimagiaVale(e, k, objN(e, 1, 'Ornithopter')), M.antimagiaVale(e, k)]).toEqual([true, false, false]);
  expect(M.antimagiaVale(e, { k: 'antimagia' }, objN(e, 1, 'Ornithopter'))).toBe(true);   // sem de/f: contra qualquer fonte
});
