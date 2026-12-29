// src/motor/testes/casos-familias-wraith29-10.test.ts — casos de REGRA das famílias consertadas no ramo wraith29-10 (WRAITHSEER nuvem 29/12).
import { test, expect } from 'vitest';
import { cena, M } from './prova/ajuda';
const ctx0 = (): any => ({ voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } });

// 701.19 (procurar): "put it into your hand or graveyard" — buscar paraOu: cada achada vai para o para OU o paraOu, à escolha de quem procura
test('701.19 — buscar com paraOu: escolhendo o paraOu a carta vai ao cemitério; sem escolha (1ª opção) vai ao para (mão)', () => {
  const f = { op: 'buscar', f: { tipo: ['Creature'] }, qtd: 1, para: 'mao', paraOu: 'cemiterio' };
  expect(M.fxSuportado([f], { topo: true })).toBe(true);
  for (const quer of ['cemiterio', 'mao']) {
    const e: any = cena({ mao: [[0, 'Grizzly Bears']] }); const urso = e.jogs[0].zonas.mao[0]; M.mover(e, urso, 'grimorio');
    const ask = (_j: number, t: string, ops: any[]) => t === 'destinoOu' ? ops.find((o: any) => o.a === quer) : ops.find((o: any) => o.id !== undefined) || ops[0];
    M.executar(e, f as any, ctx0(), ask as any);
    const zona = quer === 'mao' ? 'mao' : 'cemiterio'; expect(e.jogs[0].zonas[zona].some((id: number) => e.objs[id].n === 'Grizzly Bears')).toBe(true);
  }
  expect(M.fxSuportado([{ ...f, paraOu: 'mao' }], { topo: true })).toBe(false);   // paraOu igual ao para não é escolha
});

// 115.1 + 601.2c: "for each player, up to one target creature that player controls" — porJogador com max número = teto POR jogador, não no total
test('601.2c — alvos porJogador com max 1: um alvo de cada jogador (dois no total), nunca dois do mesmo', () => {
  const e: any = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Grizzly Bears'], [1, 'Serra Angel']] });
  const d: any = { alvos: [{ f: { tipo: ['Creature'], zona: 'campo' }, min: 0, max: 1, porJogador: true }] }, fx: any = [{ op: 'destruir', em: { alvo: 0 } }];
  const vistos: number[] = [];
  const ask = (_j: number, _t: string, ops: any[]) => { const o = ops.find((x: any) => x.o !== undefined); if (o) vistos.push(e.objs[o.o].ctrl); return o || ops[0]; };
  const esc = M.escolherAlvos(e, 0, d, fx, ctx0(), ask as any);
  expect(esc[0].length).toBe(2); expect(new Set(esc[0].map((a: any) => e.objs[a.o].ctrl))).toEqual(new Set([0, 1]));
});
