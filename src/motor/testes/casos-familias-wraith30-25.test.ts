// src/motor/testes/casos-familias-wraith30-25.test.ts — casos de REGRA das famílias consertadas no ramo wraith30-25 (WRAITHSEER nuvem 30/12).
import { test, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Família "json que não bate com o Oracle" (Pick Your Poison descrevia outra carta, EXARCH 30/12): o oracleHash de cada
// arquivo do banco é sha1(texto Oracle)[:8] (banco/ferramentas/oraculo.py); o texto vem do cards-db.js (só para ler o
// texto). Arquivo escrito a partir do texto de OUTRA carta tem hash, valor de mana ou tipos diferentes: falha aqui.
test('banco × Oracle: oracleHash, valor de mana e tipos de cada carta batem com o texto da carta de mesmo nome', () => {
  const fonte = readFileSync(new URL('../../../cards-db.js', import.meta.url), 'utf8');
  const cdb = JSON.parse(fonte.slice(fonte.indexOf('{'), fonte.lastIndexOf('}') + 1)).cards as Record<string, any[]>;
  const dir = new URL('../../../banco/cartas/', import.meta.url);
  const ruim: string[] = []; let vistas = 0;
  for (const arq of readdirSync(dir)) {
    const d = JSON.parse(readFileSync(new URL(arq, dir), 'utf8')); const c = cdb[d.n];
    if (!c || d.n.includes(' // ')) continue;   // dupla face: o cards-db guarda o texto de outro jeito
    vistas++;
    const hash = createHash('sha1').update(String(c[3] ?? '')).digest('hex').slice(0, 8);
    if (hash !== d.oracleHash || c[1] !== d.vm || !(d.tipos || []).every((t: string) => String(c[2]).includes(t))) ruim.push(d.n);
  }
  expect(vistas).toBeGreaterThan(4000);
  expect(ruim).toEqual([]);
});
