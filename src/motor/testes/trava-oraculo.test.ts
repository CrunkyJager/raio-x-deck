// src/motor/testes/trava-oraculo.test.ts — travas Oracle × banco por FAMÍLIA (WRAITHSEER nuvem 16/12, "conserte a causa"):
// um padrão do texto Oracle (cards-db.js, só para ler o texto) que o formato escreve de um jeito certo; toda carta do
// banco com o padrão tem de estar escrita assim. Carta nova escrita pela metade falha aqui, não na prova de mesa.
import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { bancoProprio } from '../../dados/cartas';

const db = bancoProprio();
const fonte = readFileSync(new URL('../../../cards-db.js', import.meta.url), 'utf8');
const cdb = JSON.parse(fonte.slice(fonte.indexOf('{'), fonte.lastIndexOf('}') + 1)).cards as Record<string, unknown>;
const oraculo = (n: string) => JSON.stringify(cdb[n] ?? '').replace(/\\n/g, '\n');
/** todas as listas de efeitos da carta (fx, atv[].fx, gat[].fx, modos, faces…), andando pelo json */
const listas = (x: any, r: any[][] = []): any[][] => {
  if (Array.isArray(x)) { if (x.some(y => y && typeof y === 'object' && typeof y.op === 'string')) r.push(x); x.forEach(y => listas(y, r)); }
  else if (x && typeof x === 'object') Object.values(x).forEach(y => listas(y, r));
  return r;
};

// CR 500.8: "there is an additional combat phase followed by an additional main phase" = dois ops em seguida, faseExtra
// combate e faseExtra principal, com a mesma condição (Overpowering Attack: "if it's your main phase"). Sem o 2º o turno
// vai do combate extra direto para a etapa final (Relentless Assault, Seize the Day, reprovadas no lote 89).
test('Oracle "combate adicional seguido de principal adicional": banco com faseExtra combate + principal', () => {
  const re = /additional combat phase[^.]*followed by an additional main phase/i;
  const ruim: string[] = [], vistas: string[] = [];
  for (const n of Object.keys(db)) {
    if (!re.test(oraculo(n))) continue;
    vistas.push(n);
    const par = listas(db[n]).some(l => l.some((f, i) => f.op === 'faseExtra' && f.fase === 'combate' && l[i + 1]?.op === 'faseExtra'
      && l[i + 1].fase === 'principal' && JSON.stringify(l[i + 1].se) === JSON.stringify(f.se)));
    if (!par) ruim.push(n);
  }
  expect(vistas.length).toBeGreaterThanOrEqual(5);
  expect(ruim).toEqual([]);
});
