// src/motor/testes/casos-familias-fam3.test.ts — casos de REGRA das famílias consertadas pelo WRAITHSEER (nuvem, ramo conserto-fam3):
// cada peça genérica do motor testada direto (a carta reprovada tem o caso dela na prova do lote).
import { test, expect } from 'vitest';

import { cena, M, objN } from './prova/ajuda';

// 700.6: filtro "historico" vale nos dois sentidos (false = "that's not historic"); antes só o verdadeiro era testado
test('700.6 — filtro historico: false recusa artefato, lendária e Saga; aceita criatura comum', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, 'Ashling, Flame Dancer'], [0, 'The Eldest Reborn'], [0, 'Grizzly Bears']] });
  const bate = (n: string, v: boolean) => M.bate(e, objN(e, 0, n), { historico: v }, { voce: 0 });
  for (const n of ['Sol Ring', 'Ashling, Flame Dancer', 'The Eldest Reborn']) { expect(bate(n, false)).toBe(false); expect(bate(n, true)).toBe(true); }
  expect(bate('Grizzly Bears', false)).toBe(true); expect(bate('Grizzly Bears', true)).toBe(false);
});

