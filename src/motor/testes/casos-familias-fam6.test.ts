// src/motor/testes/casos-familias-fam6.test.ts — casos de REGRA das famílias consertadas em 18/12 (ramo v328-dez-cartas),
// com uma carta de exemplo que não é a reprovada (a reprovada tem o caso dela na prova do lote).
import { test, expect } from 'vitest';
import { cena, M, objN, conj, resolveTudo, andaAte, terrenos } from './prova/ajuda';

// 110.2a: a permanente já entra sob o controle de quem a pôs em campo; "enters under your control" vê certo. Família
// "carta do oponente que entra comigo": Brainstealer Dragon, Impact Tremors, Ajani's Welcome, Warstorm Surge
const reanima = (dono: number) => {
  const e = cena({ campo: [[0, 'Swamp'], [dono, 'Impact Tremors']], mao: [[0, 'Reanimate'], [0, 'Ornithopter']] }); e.por(1, 'Hill Giant', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Reanimate'); resolveTudo(e); expect(objN(e, 0, 'Hill Giant')).toBeTruthy(); return [e.jogs[0].vida, e.jogs[1].vida];
};
test('110.2a — reanimo o Gigante do oponente: o MEU Impact Tremors dispara', () => { expect(reanima(0)).toEqual([36, 39]); });
test('110.2a — reanimo o Gigante do oponente: o Impact Tremors DELE não dispara', () => { expect(reanima(1)).toEqual([36, 40]); });

// 508.1h: "atacar com todas" contra imposto declara só até onde a mana dá. Família ataqueCusta: Baird, Propaganda, Ghostly Prison
test('508.1h — Propaganda, três Ursos e quatro manas: "todos" ataca com dois (4 de dano)', () => {
  const e = cena({ campo: [[1, 'Propaganda'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Ornithopter']] });
  andaAte(e, 'principal2', (p: any) => p.tipo === 'atacar' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'todos')) : p.tipo === 'custoCombate' ? 0 : -1);
  expect(e.jogs[1].vida).toBe(36);
});
