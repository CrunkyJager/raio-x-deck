// src/motor/testes/prova/mesa-wraith21-26.test.ts — WRAITHSEER nuvem 21/12 (ramo wraith-faltas21-26): faltas consertadas pela causa
// (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, terrenos, resolveTudo, resolvePilha } from './ajuda';
const nAtv = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length : -1; };
const ctxDe = (e: any, o: any) => ({ voce: o.ctrl, este: o.id, lki: {} }) as any;

// ── família mão máxima somada ("maximum hand size is reduced/increased by N": est maoMax com soma) ──
const JG = 'Jin-Gitaxias, Core Augur';
prova(JG, "Each opponent's maximum hand size is reduced by seven: 7 − 7 = 0; a minha continua 7", () => {
  const e = cena({ campo: [[0, JG]] }); igual([M.maoMax(e, 0), M.maoMax(e, 1)], [7, 0]);
});
prova(JG, 'a redução soma com outro número: Twenty-Toed Toad do oponente (mão 20) fica 20 − 7 = 13', () => {
  const e = cena({ campo: [[0, JG], [1, 'Twenty-Toed Toad']] }); igual(M.maoMax(e, 1), 13);
});
prova(JG, 'controle: oponente sem máximo (Reliquary Tower) continua sem máximo', () => {
  const e = cena({ campo: [[0, JG], [1, 'Reliquary Tower']] }); igual(M.maoMax(e, 1), Infinity);
});
