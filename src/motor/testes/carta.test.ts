// src/motor/testes/carta.test.ts — roda o teste isolado (carta.ts). CARTA="Nome" testa uma; BANCO=1 testa o banco
// inteiro e grava a fila de reprovadas em SAIDA (padrão: fila-teste-carta.json). Sem nada, testa 5 cartas de amostra.
import { test, expect } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { M } from '../index';
import { bancoProprio } from '../../dados/cartas';
import { testaCarta, partidasCarta, citado } from './carta';
import { motivosCarta } from '../cobertura';
import { exemplos } from './cartas';

const db = bancoProprio();
M.usarCartas(db);
// a régua: src/mesa/cobertura.json (selo ⓘ da Mesa; o lacunas.mjs lê) tem de bater com o motor de agora.
// Não bateu → node ferramentas/motor-cobertura.mjs --por-carta src/mesa/cobertura.json
test('cobertura.json em dia com o motor', () => {
  const agora: Record<string, string[]> = {};
  for (const n of Object.keys(db).sort()) { const ms = motivosCarta(db[n], citado()); if (ms.length) agora[n] = ms; }
  const salvo = JSON.parse(readFileSync(new URL('../../mesa/cobertura.json', import.meta.url), 'utf8'));
  expect(agora).toEqual(salvo);
});

// a ficha velha do Dark Confidant (mover com "revelar", campo que o motor não lê) vira falta na régua e no testaCarta;
// antes o gatilho era pulado em silêncio (gatilhos.ts: gat não-ok não dispara) e a carta passava como jogada.
test('régua: ficha velha do Dark Confidant vira falta', () => {
  const velha = structuredClone(db['Dark Confidant']);
  velha.gat![0].fx = [{ op: 'mover', em: { todos: { topo: true, dono: 'voce', zona: 'grimorio' } }, para: 'mao', revelar: true },
    { op: 'perderVida', quem: 'voce', qtd: { conta: { de: 'lembradas', o: 'vm' } } }];
  expect(motivosCarta(db['Dark Confidant'], citado())).toEqual([]);
  const ms = motivosCarta(velha, citado());
  expect(ms).toContain('op mover.revelar');
  expect(testaCarta('Dark Confidant', { ...db, 'Dark Confidant': velha }).motivos).toContain('falta (motor): op mover.revelar');
});

const amostra = ['Lightning Bolt', 'Blood Artist', 'Sol Ring', 'Grizzly Bears', 'Forest'];

if (process.env.BANCO) test('teste isolado: banco inteiro', () => {
  const nomes = Object.keys(db).sort(); const fila: any[] = []; let usos = 0, pulou = 0; const t0 = Date.now();
  const decks = Object.values<string>(exemplos()); let avisos = 0;
  const lista = process.env.QTD ? nomes.slice(0, +process.env.QTD) : nomes;
  for (const n of lista) {
    const r = testaCarta(n, db), p = partidasCarta(n, db, decks); usos += r.usos;
    r.motivos.push(...p.motivos);
    const nunca = [...(r.avisos || []), ...(db[n].gat || []).map((g: any, k: number) => p.disparou.has(k) ? '' : `gatilho#${k} (${g.ev}) não disparou em 3 partidas`)].filter(Boolean);
    if (nunca.length) avisos++;
    if (r.pulos?.length) pulou++;
    if (r.motivos.length || nunca.length) fila.push({ n, motivos: r.motivos, pulos: r.pulos, avisos: nunca });
  }
  writeFileSync(process.env.SAIDA || 'fila-teste-carta.json', JSON.stringify(fila, null, 1));
  const repr = fila.filter(f => f.motivos.length);
  const comFalta = repr.filter(f => f.motivos.some((m: string) => m.startsWith('falta'))).length;
  console.log(`teste isolado: ${lista.length} cartas · reprovadas ${repr.length} (com falta ${comFalta}, outras ${repr.length - comFalta}) · com aviso ${avisos} · com parte pulada ${pulou} · ${usos} usos · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}, 3_600_000);
else for (const n of (process.env.CARTA ? process.env.CARTA.split('|') : amostra)) test(`teste isolado: ${n}`, () => {
  const r = testaCarta(n, db);
  const p = partidasCarta(n, db, Object.values<string>(exemplos()));
  r.motivos.push(...p.motivos);
  if (process.env.CARTA) console.log(n, JSON.stringify(r), 'gatilhos', db[n]?.gat?.length || 0, 'dispararam', [...p.disparou]);
  expect([...r.motivos, ...(r.avisos || [])]).toEqual([]);
}, 120_000);
