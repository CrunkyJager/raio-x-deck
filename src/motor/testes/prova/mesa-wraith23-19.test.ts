// src/motor/testes/prova/mesa-wraith23-19.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela CAUSA (uma família por bloco).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { test } from 'vitest';
import { prova, reprovada, cena as cenaBase, M, ok, igual, objN, terrenos, andaAte, resolveTudo, respE, noCampo, naZona } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const ctxDe = (): any => ({ voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} });

// ── família "counters among …": a conta sobre filtro exigia marc (um tipo só); sem marc agora soma todos os tipos ──
test('regra: conta marcadores sobre filtro sem marc soma todos os tipos; com marc, só aquele', () => {
  const e = cena({ campo: [[0, 'Ornithopter'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  objN(e, 0, 'Ornithopter').marc = { '+1/+1': 2, charge: 3 }; objN(e, 0, 'Grizzly Bears').marc = { '-1/-1': 1 }; objN(e, 1, 'Llanowar Elves').marc = { '+1/+1': 5 };
  const f = { tipo: ['Artifact', 'Creature'], ctrl: 'voce', zona: 'campo' };
  ok(M.contaOk({ de: { f }, o: 'marcadores', junta: 'soma' }), 'sem marc é válido');
  igual(M.contar(e, { de: { f }, o: 'marcadores', junta: 'soma' }, ctxDe()), 6, 'todos os tipos, só os seus');
  igual(M.contar(e, { de: { f }, o: 'marcadores', junta: 'soma', marc: '+1/+1' }, ctxDe()), 2, 'com marc: só +1/+1');
});
const LA = 'Lux Artillery';
prova(LA, 'At the beginning of your end step, if there are thirty or more counters among artifacts and creatures you control, deals 10 damage to each opponent', () => {
  const e = cena({ passo: 'principal2', campo: [[0, LA], [0, 'Ornithopter'], [0, 'Grizzly Bears']] });
  objN(e, 0, 'Ornithopter').marc = { '+1/+1': 15 }; objN(e, 0, 'Grizzly Bears').marc = { charge: 10, '-1/-1': 1 }; objN(e, 0, LA).marc = { oil: 4 };
  andaAte(e, 'final'); const v0 = e.jogs[1].vida; M.avancar(e); resolveTudo(e);
  igual(e.jogs[1].vida, v0 - 10, '30 marcadores de vários tipos: 10 de dano');
});
prova(LA, 'controle: com 29 marcadores não causa dano', () => {
  const e = cena({ passo: 'principal2', campo: [[0, LA], [0, 'Ornithopter']] }); objN(e, 0, 'Ornithopter').marc = { '+1/+1': 20, charge: 9 };
  andaAte(e, 'final'); const v0 = e.jogs[1].vida; M.avancar(e); resolveTudo(e);
  igual(e.jogs[1].vida, v0, 'sem dano');
});

