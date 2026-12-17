// 17/12 (reporte de tester de 16/12): a pergunta de proliferar mostrava as cartas sem dizer o que acontecia.
// Título fixo e, em cada opção, os marcadores que ela já tem (cada tipo ganha +1, CR 701.34a).
import { it, expect } from 'vitest';
import { marcadoresTexto } from './perguntas';

it('marcadores de cada opção do proliferar', () => {
  expect(marcadoresTexto({ '+1/+1': 3 })).toBe('+1/+1 ×3');
  expect(marcadoresTexto({ veneno: 1 })).toBe('veneno 1');
  expect(marcadoresTexto({ '-1/-1': 2, loyalty: 4, charge: 0 })).toBe('-1/-1 ×2, lealdade 4');
  expect(marcadoresTexto({})).toBe('');
});
