// src/motor/testes/casos-familias-wraith29-6.test.ts — casos de REGRA das famílias consertadas no ramo wraith29-6 (WRAITHSEER nuvem 29/12).
import { test, expect } from 'vitest';
import { cena, M } from './prova/ajuda';

// 701.20 (revelar) + 608.2c: "reveal any number of X cards from your hand" — escolherObjeto f (zona mão) + qtd {ate}; a contagem fica em resultado
test("701.20 — escolherObjeto f+qtd: quantas foram escolhidas vira {conta: {de: 'resultado'}}; sem ask, nenhuma", () => {
  const e: any = cena({ mao: [[0, 'Balefire Dragon'], [0, 'Balefire Dragon'], [0, 'Grizzly Bears']] });
  const f = { op: 'escolherObjeto', f: { sub: ['Dragon'], dono: 'voce', zona: 'mao' }, qtd: { ate: 99 } };
  expect(M.fxSuportado([f], { topo: true })).toBe(true);
  const ctx: any = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } };
  const ask = (_j: number, _t: string, ops: any[]) => ops.find((o: any) => o.a !== 'nenhum') || ops[0];
  M.executar(e, f as any, ctx, ask as any);
  expect(ctx.resultado).toBe(2); expect(e.jogs[0].zonas.mao.length).toBe(3);
  const ctx2: any = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }; M.executar(e, f as any, ctx2, null as any); expect(ctx2.resultado).toBe(0);
});
