// src/motor/testes/prova/mesa-wraith21-14.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, naZona, noCampo, objN, conj, resolveTudo, andaAte, ativa, mana } from './ajuda';
const LB = 'Lightning Bolt';
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };
const bolt = (e: any) => { conj(e, LB); resolveTudo(e, ou(alvoJ(1), sim)); };

// ── família "copiar a próxima instantânea/feitiço deste turno" (gatilhoAtrasado ev conjura nesteTurno: dispara uma vez só, 603.7c) ──
prova('Ether', '{T}, exilar: adiciona {U}; a próxima instantânea ou feitiço que você conjurar neste turno é copiada (só a próxima)', () => {
  const e = cena({ campo: [[0, 'Ether'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, LB], [0, LB]] }); const v = e.jogs[1].vida;
  mana(e, 'Ether'); ok(naZona(e, 0, 'exilio').includes('Ether'), 'Ether exilada');
  bolt(e); igual(v - e.jogs[1].vida, 6, 'Bolt e a cópia');
  bolt(e); igual(v - e.jogs[1].vida, 9, 'a segunda não é copiada');
});
prova('Ether', 'regra: habilidade de mana com gatilho atrasado não usa a pilha (605.3b) e o gatilho acaba no fim do turno', () => {
  const e = cena({ campo: [[0, 'Ether'], [0, 'Mountain']], mao: [[0, LB]] }); mana(e, 'Ether'); igual(e.pilha.length, 0, 'sem pilha');
  const t = e.turno.n; andaAte(e, 'final', sim); andaAte(e, 'principal1', sim); ok(e.turno.n > t, 'virou o turno'); ok(!(e.atras || []).length, 'o atrasado de conjura morreu com o turno');
});
prova('Chandra, the Firebrand', '−2: copia a próxima instantânea ou feitiço que você conjurar neste turno; a seguinte não', () => {
  const e = cena({ campo: [[0, 'Chandra, the Firebrand'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, LB], [0, LB]] }); const v = e.jogs[1].vida;
  leal(e, 'Chandra, the Firebrand', 3); ativa(e, 'Chandra, the Firebrand', 1); resolveTudo(e);
  bolt(e); igual(v - e.jogs[1].vida, 6, 'Bolt e a cópia'); bolt(e); igual(v - e.jogs[1].vida, 9, 'só a próxima');
  const f = cena({ campo: [[0, 'Mountain']], mao: [[0, LB]] }); const w = f.jogs[1].vida; bolt(f); igual(w - f.jogs[1].vida, 3, 'controle: sem o −2, sem cópia');
});
