// src/motor/testes/carta.test.ts — roda o teste isolado (carta.ts). CARTA="Nome" testa uma; BANCO=1 testa o banco
// inteiro e grava a fila de reprovadas em SAIDA (padrão: fila-teste-carta.json). Sem nada, testa 5 cartas de amostra.
import { test, expect } from 'vitest';
import { writeFileSync } from 'node:fs';
import { M } from '../index';
import { bancoProprio } from '../../dados/cartas';
import { testaCarta } from './carta';

const db = bancoProprio();
M.usarCartas(db);
const amostra = ['Lightning Bolt', 'Blood Artist', 'Sol Ring', 'Grizzly Bears', 'Forest'];

if (process.env.BANCO) test('teste isolado: banco inteiro', () => {
  const nomes = Object.keys(db).sort(); const fila: any[] = []; let usos = 0, pulou = 0; const t0 = Date.now();
  for (const n of nomes) { const r = testaCarta(n, db); usos += r.usos; if (r.pulos?.length) pulou++; if (!r.ok) fila.push({ n, motivos: r.motivos, pulos: r.pulos }); }
  writeFileSync(process.env.SAIDA || 'fila-teste-carta.json', JSON.stringify(fila, null, 1));
  const comFalta = fila.filter(f => f.motivos.some((m: string) => m.startsWith('falta'))).length;
  console.log(`teste isolado: ${nomes.length} cartas · reprovadas ${fila.length} (com falta ${comFalta}, outras ${fila.length - comFalta}) · com parte pulada ${pulou} · ${usos} usos · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}, 3_600_000);
else for (const n of (process.env.CARTA ? process.env.CARTA.split('|') : amostra)) test(`teste isolado: ${n}`, () => {
  const r = testaCarta(n, db);
  if (process.env.CARTA) console.log(n, JSON.stringify(r));
  expect(r.motivos).toEqual([]);
}, 120_000);
