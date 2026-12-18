// src/motor/testes/ajuste.test.ts — corrigir a mesa à mão (M.ajustar, src/motor/ajuste.ts): sem substituição, sem gatilho,
// ações de estado depois, a prioridade volta para quem ajustou, e só com a prioridade aberta.
import { test, expect } from 'vitest';
import { M } from '../index';
import { bancoProprio } from '../../dados/cartas';
import { cena } from './cena';

M.usarCartas(bancoProprio());
const comPrioridade = (e: any) => { e.jogs[0].espera = true; M.avancar(e); expect(e.perg && e.perg.tipo).toBe('acao'); expect(e.perg.j).toBe(0); return e; };

test('vida e veneno: muda, registra e a prioridade volta', () => {
  const e = comPrioridade(cena({ campo: [[0, 'Blood Artist'], [1, 'Grizzly Bears']] }));
  const txt = M.ajustar(e, 0, { q: 'vida', j: 1, v: 15 });
  expect(e.jogs[1].vida).toBe(15);
  expect(txt).toMatch(/vida de .+: 40 → 15|vida de .+: 20 → 15/);
  M.ajustar(e, 0, { q: 'veneno', j: 1, v: 3 });
  expect(e.jogs[1].veneno).toBe(3);
  expect(e.perg && e.perg.j).toBe(0);
  expect(e.perg.tipo).toBe('acao');
});

test('marcador sem Doubling Season dobrar; virar sem evento', () => {
  const e = comPrioridade(cena({ campo: [[0, 'Doubling Season'], [0, 'Grizzly Bears']] }));
  const urso = e.objs[e.campo.find((id: number) => e.objs[id].n === 'Grizzly Bears')];
  M.ajustar(e, 0, { q: 'marc', id: urso.id, m: '+1/+1', d: 1 });
  expect(urso.marc['+1/+1']).toBe(1);
  expect(M.poder(e, urso)).toBe(3);
  M.ajustar(e, 0, { q: 'marc', id: urso.id, m: '+1/+1', d: -1 });
  expect(urso.marc['+1/+1']).toBeUndefined();
  M.ajustar(e, 0, { q: 'virar', id: urso.id });
  expect(urso.virada).toBe(true);
});

test('mover para o cemitério: Blood Artist não dispara; vida 0 perde nas ações de estado', () => {
  const e = comPrioridade(cena({ jogs: 3, campo: [[0, 'Blood Artist'], [1, 'Grizzly Bears']] }));
  const urso = e.campo.find((id: number) => e.objs[id].n === 'Grizzly Bears');
  const vidas = e.jogs.map((J: any) => J.vida);
  M.ajustar(e, 0, { q: 'mover', id: urso, para: 'cemiterio' });
  expect(e.objs[urso].zona).toBe('cemiterio');
  expect(e.pilha.length).toBe(0);
  expect(e.jogs.map((J: any) => J.vida)).toEqual(vidas);
  M.ajustar(e, 0, { q: 'mover', id: urso, para: 'mao' });
  expect(e.objs[urso].zona).toBe('mao');
  M.ajustar(e, 0, { q: 'vida', j: 2, v: 0 });
  expect(e.jogs[2].saiu).toBeTruthy();
});

test('só com a prioridade aberta de quem ajusta', () => {
  const e = comPrioridade(cena());
  expect(() => M.ajustar(e, 1, { q: 'vida', j: 1, v: 10 })).toThrow();
  e.perg = null;
  expect(() => M.ajustar(e, 0, { q: 'vida', j: 1, v: 10 })).toThrow();
});
