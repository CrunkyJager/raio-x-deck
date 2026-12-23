// src/motor/testes/casos-familias-wraith21-24.test.ts — casos de REGRA das famílias consertadas no ramo wraith-faltas21-24 (WRAITHSEER nuvem 21/12).
import { test, expect } from 'vitest';
import { cena, M, objN, andaAte } from './prova/ajuda';
const efTempDe = (n: string) => { const ach = (x: any): any => { if (!x || typeof x !== 'object') return null; if (x.op === 'efeitoTemporario') return x; for (const v of Object.values(x)) { const r = ach(v); if (r) return r; } return null; }; return ach(M.carta(n)); };
const ctx0 = (voce: number) => ({ voce, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } }) as any;

// 615.12: "can't be prevented" como estática de permanente; soCombate = só o de combate; por = só o dano dessas fontes
test("615.12 — estática danoNaoPrevenivel soCombate: o Spore Frog não previne o dano de combate (Frenzied Baloth)", () => {
  const e: any = cena({ campo: [[0, 'Frenzied Baloth']] }); e.pend = [];
  M.executar(e, efTempDe('Spore Frog'), ctx0(1), null as any);
  expect(M.substDano(e, 3, { jog: 1, combate: true })).toBe(3);
  expect(M.danoNaoPrevenivel(e, false)).toBe(false);   // fora do combate a estática não vale
  M.mover(e, objN(e, 0, 'Frenzied Baloth').id, 'cemiterio'); expect(M.substDano(e, 3, { jog: 1, combate: true })).toBe(0);
});
test("615.12 — danoNaoPrevenivel com por: só o dano das criaturas de quem controla (Questing Beast)", () => {
  const e: any = cena({ campo: [[0, 'Questing Beast'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); e.pend = [];
  M.executar(e, efTempDe('Spore Frog'), ctx0(1), null as any);
  expect(M.substDano(e, 2, { jog: 1, combate: true, fonte: objN(e, 0, 'Grizzly Bears') })).toBe(2);
  expect(M.substDano(e, 3, { jog: 0, combate: true, fonte: objN(e, 1, 'Hill Giant') })).toBe(0);
});

// 611.2a/514.2: "gains '[ativada]' until end of turn" — modificar habil.atv fimDoTurno em qualquer objeto; a limpeza tira
test("514.2 — modificar habil.atv com dura fimDoTurno: o alvo ganha a ativada e a perde na limpeza (Glorious Sunrise)", () => {
  const e: any = cena({ campo: [[0, 'Wastes'], [0, 'Hill Giant']] }); const w = objN(e, 0, 'Wastes');
  const f = { op: 'modificar', em: { alvo: 0 }, habil: { atv: [{ custo: { virar: true }, deMana: true, fx: [{ op: 'mana', prod: ['G'], qtd: 3 }] }] }, dura: 'fimDoTurno' };
  expect(M.fxSuportado([f], { topo: true })).toBe(true);
  M.executar(e, f, { voce: 0, este: -1, alvos: [[{ o: w.id, ts: w.ts }]], ilegal: {}, lki: { alvos: [] } } as any, null as any);
  expect(M.atvDe(e, w).length).toBe(2);
  expect(M.atvDe(e, objN(e, 0, 'Hill Giant')).length).toBe(0);
  andaAte(e, 'manutencao'); expect(M.atvDe(e, w).length).toBe(1);
});

// 106.7: "any color/type that a [filtro] could produce" — {poderiaProduzir: filtro, soCores}; os que leem outras fontes não contam
test("106.7 — prod poderiaProduzir lê as habilidades de mana só dos objetos do filtro; soCores tira o incolor (Gond Gate)", () => {
  const e: any = cena({ campo: [[0, 'Azorius Guildgate'], [0, 'Wastes'], [0, 'Mountain']] }); const w = objN(e, 0, 'Wastes');
  expect(M.coresDeProd(e, w, { poderiaProduzir: { sub: ['Gate'], ctrl: 'voce' }, soCores: true })).toEqual(['W', 'U']);
  expect(M.coresDeProd(e, w, { poderiaProduzir: { tipo: ['Land'], ctrl: 'voce' } })).toEqual(['W', 'U', 'R', 'C']);
  expect(M.coresDeProd(e, w, { poderiaProduzir: { tipo: ['Land'], ctrl: 'voce' }, soCores: true })).toEqual(['W', 'U', 'R']);
  expect(M.coresDeProd(e, w, 'deSeusTerrenos')).toEqual(['W', 'U', 'R', 'C']);
});

// 122.8/701: "remove up to N counters from target permanent" — tipoMarc 'quaisquer': um a um, de qualquer tipo; para quando acaba
test("122 — marcador tirar tipoMarc quaisquer: até qtd marcadores, de tipos misturados; resultado = quantos saíram (Glissa Sunslayer)", () => {
  const e: any = cena({ campo: [[0, 'Hill Giant']] }); const g = objN(e, 0, 'Hill Giant'); g.marc = { '+1/+1': 1, charge: 1 };
  const f = { op: 'marcador', em: { alvo: 0 }, tirar: true, tipoMarc: 'quaisquer', qtd: 3 };
  expect(M.fxSuportado([f], { topo: true })).toBe(true);
  const ctx: any = { voce: 0, este: -1, alvos: [[{ o: g.id, ts: g.ts }]], ilegal: {}, lki: { alvos: [] } };
  M.executar(e, f, ctx, (_j: number, _t: string, ops: any[]) => ops[0]);
  expect([g.marc['+1/+1'], g.marc.charge, ctx.resultado]).toEqual([0, 0, 2]);
});

// 118.12/603.5: "its controller may pay N. If they do, …" — pagando com quem controlador: paga (e decide) o controlador do objeto
test("118.12 — pagando com quem controlador em doEvento: a vida sai do controlador do objeto do evento, não de quem tem a habilidade (Gix)", () => {
  const e: any = cena({ campo: [[1, 'Grizzly Bears']] }); const u = objN(e, 1, 'Grizzly Bears'); const v0 = e.jogs[0].vida, v1 = e.jogs[1].vida, m1 = e.jogs[1].zonas.mao.length;
  const f = { op: 'comprar', quem: 'controlador', em: 'doEvento', qtd: 1, pagando: { vida: 1 } };
  const ctx: any = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] }, ev: { ev: 'dano', fonte: u.id, id: u.id, combate: true, jog: 2 } };
  M.executar(e, f, ctx, (_j: number, _t: string, ops: any[]) => ops.find((o: any) => o.a === 'pagar') || ops[0]);
  expect([v0 - e.jogs[0].vida, v1 - e.jogs[1].vida, e.jogs[1].zonas.mao.length - m1]).toEqual([0, 1, 1]);
});
