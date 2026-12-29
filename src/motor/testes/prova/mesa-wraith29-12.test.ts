// src/motor/testes/prova/mesa-wraith29-12.test.ts — WRAITHSEER nuvem 29/12: reprovadas do lote 136 (Gandalf the White, Settle the Wreckage) consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, objN } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const vida = (e: any, j: number) => e.jogs[j].vida;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
/** põe `n` (meu, no campo) no cemitério e resolve o que disparar mirando o oponente */
const morre = (e: any, n: string) => { const o = objN(e, 0, n); e.perg = null; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e, ou(alvoJ(1), sim)); };
const BS = 'Boggart Shenanigans', GC = 'Goblin Chieftain', KR = 'Krenko, Mob Boss';

// ── família: dobraGatilho/naoDispara com evs pela CAUSA (sair do campo, morrer), não pelo nome do gatilho (CR 603.2d, 700.4) ──
// Caso de regra: "is put into a graveyard from the battlefield" (Boggart Shenanigans) é um gatilho de morte quando é criatura (700.4),
// então Teysa Karlov ("a creature dying causes a triggered ability… triggers an additional time") dobra e Hushbringer ("dying don't cause") cala.
prova('Teysa Karlov', 'regra: criatura morrendo dispara "vai ao cemitério vindo do campo" (Boggart Shenanigans) uma vez a mais — 2 de dano em vez de 1', () => {
  const e = cena({ campo: [[0, 'Teysa Karlov'], [0, BS], [0, GC]], mao: [A] }); morre(e, GC); igual(40 - vida(e, 1), 2, 'duas vezes');
  const f = cena({ campo: [[0, BS], [0, GC]], mao: [A] }); morre(f, GC); igual(40 - vida(f, 1), 1, 'controle: sem a Teysa, uma vez');
});
prova('Hushbringer', 'regra: criatura morrendo não faz disparar "vai ao cemitério vindo do campo" (Boggart Shenanigans)', () => {
  const e = cena({ campo: [[0, 'Hushbringer'], [0, BS], [0, GC]], mao: [A] }); morre(e, GC); igual(vida(e, 1), 40, 'nada');
});
// Gandalf the White: "a legendary permanent or an artifact entering or LEAVING the battlefield causes…" — morrer e ir ao cemitério do campo são sair (a prova do Blood Artist está em mesa-lote136.test.ts)
prova('Gandalf the White', 'lendária saindo do campo (Krenko indo ao cemitério) dispara o Boggart Shenanigans duas vezes; Goblin comum, uma', () => {
  const e = cena({ campo: [[0, 'Gandalf the White'], [0, BS], [0, GC], [0, KR]], mao: [A] }); morre(e, GC); igual(40 - vida(e, 1), 1, 'Goblin comum: uma');
  morre(e, KR); igual(40 - vida(e, 1), 3, 'Krenko lendário: mais duas');
});
prova('Gandalf the White', 'controle: com Blood Artist, criatura lendária morrendo sem a Gandalf dispara uma vez só', () => {
  const e = cena({ campo: [[0, 'Blood Artist'], [0, KR]], mao: [A] }); morre(e, KR); igual(40 - vida(e, 1), 1, 'uma');
});

