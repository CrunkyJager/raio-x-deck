// src/motor/testes/prova/mesa-wraith30-3.test.ts — WRAITHSEER nuvem 30/12: reprovadas consertadas pela causa. Esperado: Oracle.
import { test } from 'vitest';
import { prova, cena as cenaBase, M, ok, igual, noCampo, objN, conj, resolveTudo, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const HG = 'Hill Giant', SA = 'Serra Angel', BO = 'Lightning Bolt', VN = 'Vampire Nighthawk', MT = 'Mountain';
const T = (n: number, t: string, j = 0): any[] => Array.from({ length: n }, () => [j, t]);
const vida = (e: any, j: number) => e.jogs[j].vida;
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const virar = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, 0); resolveTudo(e, f); };
/** a Aura/Equipamento n já presa à criatura c (sem pagar; sem o gatilho de entrar dela) */
const presa = (e: any, n: string, c: string) => { const o = objN(e, 0, c); e.por(0, n, { obj: { anexo: { id: o.id, ts: o.ts } } }); e.vCamada = (e.vCamada || 0) + 1; e.pend = []; };

// ── família: "a presa à fonte" do gatilho depois que ela saiu do campo (última informação conhecida, 608.2h / 113.7a) ──
// A criatura equipada/encantada que morre pelo dano: "it" e "its power" seguem sendo ela, como estava ao sair do campo.
test('608.2h: a última informação da criatura que saiu guarda P/R com as camadas (o +2/+0 do Equipamento) e o controlador', () => {
  const e = cena({ campo: [[0, 'Fiendlash'], [0, HG]], mao: [A] }); presa(e, 'Fiendlash', HG); const h = objN(e, 0, HG), r = { id: h.id, ts: h.ts };
  igual(M.ultimaDe(e, r).poder, 5, 'no campo: o de agora'); M.mover(e, h.id, 'cemiterio');
  const u = M.ultimaDe(e, r); igual([u.poder, u.resist, u.ctrl], [5, 3, 0], 'fora: como estava'); ok(!u.o);
  ok(M.ultimaDe(e, { id: h.id, ts: h.ts + 999 }) === null, 'outro ts: outro objeto (400.7)');
});
prova('Fiendlash', 'Hill Giant equipado (5/3) morre pelo Lightning Bolt: ainda causa 5 (o poder que tinha) ao oponente alvo', () => {
  const e = cena({ campo: [[0, 'Fiendlash'], [0, HG], ...T(1, MT)], mao: [[0, BO], A] }); presa(e, 'Fiendlash', HG);
  joga(e, BO, ou(alvoN(e, HG), alvoJ(1))); ok(!noCampo(e, 0).includes(HG), 'morreu'); igual(vida(e, 1), 35);
});
prova('Fiendlash', 'controle: Serra Angel equipado (6/4) sobrevive ao Bolt e causa 6', () => {
  const e = cena({ campo: [[0, 'Fiendlash'], [0, SA], ...T(1, MT)], mao: [[0, BO], A] }); presa(e, 'Fiendlash', SA);
  joga(e, BO, ou(alvoN(e, SA), alvoJ(1))); ok(noCampo(e, 0).includes(SA)); igual(vida(e, 1), 34);
});
prova('Pain for All', 'Vampire Nighthawk encantado (2/3, vínculo) morre pelo Bolt: causa 3 a cada oponente e o vínculo da última informação vale', () => {
  const e = cena({ jogs: 3, campo: [[0, VN], ...T(1, MT)], mao: [[0, BO], A] }); presa(e, 'Pain for All', VN);
  joga(e, BO, alvoN(e, VN)); ok(!noCampo(e, 0).includes(VN), 'morreu'); igual([vida(e, 1), vida(e, 2), vida(e, 0)], [37, 37, 46]);
});
prova('Pain for All', 'controle: ao entrar, a encantada (Hill Giant 3/3) causa 3 ao jogador alvo', () => {
  const e = cena({ campo: [[0, HG], ...T(3, MT)], mao: [[0, 'Pain for All'], A] }); joga(e, 'Pain for All', ou(alvoN(e, HG), alvoJ(1)));
  igual(vida(e, 1), 37);
});
prova('Blazing Sunsteel', 'Hill Giant equipado morre pelo Bolt: ele causa 3 (o dano levado) ao oponente alvo', () => {
  const e = cena({ campo: [[0, 'Blazing Sunsteel'], [0, HG], ...T(1, MT)], mao: [[0, BO], A] }); presa(e, 'Blazing Sunsteel', HG);
  joga(e, BO, ou(alvoN(e, HG), alvoJ(1))); ok(!noCampo(e, 0).includes(HG), 'morreu'); igual(vida(e, 1), 37);
});
prova('Blazing Sunsteel', 'controle: equipar custa {4} e dá +1/+0 por oponente', () => {
  const e = cena({ campo: [[0, 'Blazing Sunsteel'], [0, HG], ...T(4, MT)], mao: [A] }); virar(e, 'Blazing Sunsteel', alvoN(e, HG));
  igual(M.poder(e, objN(e, 0, HG)), 4);
});
