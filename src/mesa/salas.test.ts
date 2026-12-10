// toda sala de masmorra do motor tem o texto em português que a pergunta "para qual sala seguir?" mostra (reporte 10/12)
import { test, expect } from 'vitest';
import { M } from '../motor/index';
import { SALA_TEXTO } from './salas';

test('toda sala tem texto', () => {
  const salas = Object.values(M.MASMORRAS as Record<string, { salas: { n: string }[] }>).flatMap(m => m.salas.map(s => s.n));
  expect(salas.length).toBe(30);
  expect(salas.filter(n => !SALA_TEXTO[n])).toEqual([]);
});
