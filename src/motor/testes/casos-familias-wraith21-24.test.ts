// src/motor/testes/casos-familias-wraith21-24.test.ts — casos de REGRA das famílias consertadas no ramo wraith-faltas21-24 (WRAITHSEER nuvem 21/12).
import { test, expect } from 'vitest';
import { cena, M, objN } from './prova/ajuda';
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

