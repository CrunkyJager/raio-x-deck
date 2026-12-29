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

// 702.128a (embalsamar) + 611.2c: "target creature card in your graveyard gains embalm until end of turn. The embalm cost is equal to its mana cost"
test("702.128a — modificar kw embalsamar (sem custo) fimDoTurno numa carta do cemitério: ganha a ativada com o custo de mana dela; outra não", () => {
  const e: any = cena({ mao: [[0, 'Grizzly Bears'], [0, 'Hill Giant']] }); const [a, b] = e.jogs[0].zonas.mao.slice();
  M.mover(e, a, 'cemiterio'); M.mover(e, b, 'cemiterio'); const ga = e.jogs[0].zonas.cemiterio.map((id: number) => e.objs[id]);
  const urso = ga.find((o: any) => o.n === 'Grizzly Bears'), gig = ga.find((o: any) => o.n === 'Hill Giant');
  const f = { op: 'modificar', em: { alvo: 0 }, kw: [{ k: 'embalsamar' }], dura: 'fimDoTurno' };
  M.executar(e, f as any, { voce: 0, este: -1, alvos: [[{ o: urso.id, ts: urso.ts }]], ilegal: {}, lki: { alvos: [] } } as any, null as any);
  const l = M.atvDe(e, urso); expect(l.length).toBe(1); expect(l[0].custo.mana).toEqual(M.dadoDe(e, urso).custo); expect(l[0].custo.exilarEste).toBe(true);
  expect(M.atvDe(e, gig).length).toBe(0);
});
