// T49 passo 4: a Mesa simulada no motor novo (src/mesa/simulada.ts) devolve o formato do motor/mesa.js.
// N pequeno: o motor novo ainda leva ~2 s por partida.
import { describe, it, expect } from 'vitest';
import { torneio, resumoArena, dif, troca, rngDe, testaTrocas } from './simulada';
import { monta } from './modelo';

// corpo mínimo das cartas (o motor novo lê o resto do banco próprio pelo nome)
const LINHAS: Record<string, any[]> = {
  'Llanowar Elves': ['Llanowar Elves', '{G}', 1, 'Creature — Elf Druid', '1', '1', '{T}: Add {G}.', 'G', 0.2],
  'Grizzly Bears': ['Grizzly Bears', '{1}{G}', 2, 'Creature — Bear', '2', '2', '', 'G', 0.1],
  'Forest': ['Forest', '', 0, 'Basic Land — Forest', '', '', '({T}: Add {G}.)', 'G', 0],
  'Craterhoof Behemoth': ['Craterhoof Behemoth', '{5}{G}{G}{G}', 8, 'Legendary Creature — Beast', '5', '5', 'Haste', 'G', 30],
};
const achar = (n: string) => LINHAS[n] || null;
const deck = (nome: string) => { const D = monta([{ q: 1, nome: 'Craterhoof Behemoth', set: '', num: '', cmd: true }, { q: 10, nome: 'Llanowar Elves', set: '', num: '', cmd: false },
  { q: 15, nome: 'Grizzly Bears', set: '', num: '', cmd: false }, { q: 20, nome: 'Forest', set: '', num: '', cmd: false }], achar);
  return { M: D.M, base: D.base, cmd: D.cmd, nome, cand: D.cand, vazio: D.vazio, extras: [] }; };

describe('Mesa simulada (motor novo)', () => {
  it('ajudantes iguais aos do engine.js', () => {
    expect(rngDe(1)()).toBeCloseTo(0.6270739405881613, 12);
    expect(dif([0, 0, 1, 1], [1, 0, 1, 1])).toEqual({ d: 25, se: expect.any(Number) });
    expect(troca([1, 2, 3], 2, 9)).toEqual([1, 9, 3]);
  });
  it('torneio de 3 partidas leves devolve n, wr e cartas', () => {
    const Dv = deck('Você'), Ops = [deck('A'), deck('B'), deck('C')];
    const Q = torneio(Dv, Ops, 3, 7, null, 3);
    expect(Q).toHaveLength(3);
    for (const r of Q) { expect(r.ops).toHaveLength(3); expect(r.P[0].st.viu.length).toBeGreaterThan(0); }
    const R = resumoArena(Dv, Ops, Q);
    expect(R.n).toBe(3);
    expect(R.wr).toBeGreaterThanOrEqual(0); expect(R.wr).toBeLessThanOrEqual(1);
    expect(R.cartas.length).toBeGreaterThan(0);
    expect(R.cartas[0]).toMatchObject({ i: expect.any(Number), nome: expect.any(String), viu: expect.any(Number) });
    expect(R.vs).toHaveLength(3);
  }, 300000);
  it('soTodas (banco de 30): o resultado de todas as trocas sai igual, sem o torneio de cada troca', () => {
    const Dv = deck('Você'), Ops = [deck('A')];
    const iS = Dv.base.find((i: number) => Dv.M[i].nome === 'Grizzly Bears')!, iE = Dv.base.find((i: number) => Dv.M[i].nome === 'Llanowar Elves')!;
    const iS2 = Dv.base.filter((i: number) => Dv.M[i].nome === 'Grizzly Bears')[1];
    const pares = [{ sai: iS, entra: iE }, { sai: iS2, entra: iE }];
    const a = testaTrocas(Dv, Ops, pares, 2, 7, undefined, 1), b = testaTrocas(Dv, Ops, pares, 2, 7, undefined, 1, undefined, true);
    expect(b.base).toBe(a.base); expect(b.todas).toEqual(a.todas);
    expect(b.pares.map((t: any) => t.d)).toEqual([null, null]);
  }, 300000);
});
