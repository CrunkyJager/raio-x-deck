// src/motor/testes/casos-familias2.test.ts — casos de regra trazidos do conserto-lote96-108 em 18/12 (o ramo tinha ficado sem
// juntar): The Eternal Wanderer −4, Trailtracker Scout, Grist +1 e o marcador de atordoamento da Chandra, Chill of Compliance.
import { test, expect } from 'vitest';
import { cena, M, noCampo, objN } from './prova/ajuda';

test('701.21 — sacrificar com exceto e decide voce: The Eternal Wanderer −4, eu escolho quem fica de cada jogador', () => {
  // The Eternal Wanderer −4 ("for each player, choose a creature that player controls"): exceto {qtd 1} com decide 'voce' = EU escolho
  const w = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Serra Angel'], [1, 'Grizzly Bears']] }), quem: number[] = [];
  for (const fx of M.carta('The Eternal Wanderer').atv[2].fx) M.executar(w, fx, { voce: 0 }, (j: number, _t: string, ops: any[]) => { quem.push(j); return ops[0]; });
  expect([noCampo(w, 0).length, noCampo(w, 1).length, [...new Set(quem)]]).toEqual([1, 1, [0]]);
});

test('603.2 — Trailtracker Scout: só a MINHA gasta 8 dispara; Horn of Greed: o terreno do oponente dispara', () => {
  const e = cena({ campo: [[0, 'Trailtracker Scout'], [0, 'Horn of Greed']] }), dispara = (ev: any) => { e.pend = []; M.evento(e, ev); return e.pend.length; };
  expect([dispara({ ev: 'gasta', j: 1, n: 8 }), dispara({ ev: 'gasta', j: 0, n: 8 })]).toEqual([0, 1]);
  const f = e.por(1, 'Forest');
  expect(dispara({ ev: 'jogaTerreno', id: f.id, j: 1 })).toBe(1);
});

test('608.2 — repetir enquanto: Grist +1 repete enquanto mói Inseto (dois Insetos e um Urso: três fichas, +2 de lealdade)', () => {
  const e = cena({ campo: [[0, 'Grist, the Hunger Tide', { obj: { marc: { loyalty: 3 } } }]] }), g = objN(e, 0, 'Grist, the Hunger Tide');
  e.por(0, 'Grizzly Bears', { zona: 'grimorio' }); e.por(0, 'Duskshell Crawler', { zona: 'grimorio' }); e.por(0, 'Giant Adephage', { zona: 'grimorio' });
  const ctx: any = { voce: 0, este: g.id, lki: {} };
  for (const fx of M.carta('Grist, the Hunger Tide').atv[0].fx) M.executar(e, fx, ctx, (_j: number, _t: string, ops: any[]) => ops[0]);
  expect([noCampo(e, 0).filter(n => n.includes('Insect')).length, g.marc.loyalty]).toEqual([3, 5]);
});

test('122.1d — stun: dois marcadores seguram dois desvirar; no terceiro desvira (e a −X da Chandra tem suporte)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears', { virada: true, obj: { marc: { stun: 2 } } }]] }), b = objN(e, 0, 'Grizzly Bears'), r: any[] = [];
  for (let i = 0; i < 3; i++) { M.desvirarObj(e, b); r.push([b.virada, b.marc.stun]); }
  expect(r).toEqual([[true, 1], [true, 0], [false, 0]]);
  const x = M.carta('Chandra, Chill of Compliance').atv.find((a: any) => a.lealdade === '-X');
  expect(M.fxSuportado(x.fx, { topo: false })).toBe(true);
});
