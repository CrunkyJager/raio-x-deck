// src/motor/testes/prova/mesa-wraith30-25.test.ts — provas de mesa das cartas consertadas no ramo wraith30-25 (WRAITHSEER nuvem 30/12),
// cada uma conferida com o texto Oracle.
import { prova, cena, M, ok, igual, resolveTudo, naZona, noCampo, conj, podeConjurar } from './ajuda';

const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const modo = (k: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === k) : -1;

// ───────── Pick Your Poison — {G} Sorcery. "Choose one — • Each opponent sacrifices an artifact of their choice.
// • Each opponent sacrifices an enchantment of their choice. • Each opponent sacrifices a creature with flying of their choice."
const PY = 'Pick Your Poison';
prova(PY, 'Oracle: {G}, valor 1, feitiço verde; cada modo faz CADA oponente sacrificar um do tipo pedido e nada mais', () => {
  const c = M.carta(PY); igual(c.vm, 1, 'valor 1'); igual(String(c.cores), 'G', 'verde'); ok(c.tipos.includes('Sorcery'), 'feitiço');
  ok(!podeConjurar(cena({ campo: [[0, 'Wastes']], mao: [[0, PY]] }), PY), 'sem {G} não paga');
  const e = cena({ campo: [[0, 'Forest'], [1, 'Sol Ring'], [1, 'Propaganda'], [2, 'Mind Stone'], [2, 'Serra Angel']], mao: [[0, PY]], jogs: 3 });
  joga(e, PY, modo(0));
  ok(!noCampo(e, 1).includes('Sol Ring') && !noCampo(e, 2).includes('Mind Stone'), 'os dois oponentes sacrificaram um artefato');
  ok(noCampo(e, 1).includes('Propaganda') && noCampo(e, 2).includes('Serra Angel'), 'encantamento e criatura ficam');
  ok(naZona(e, 0, 'cemiterio').includes(PY), 'feitiço no cemitério');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Serra Angel'], [1, 'Serra Angel'], [1, 'Hill Giant']], mao: [[0, PY]] });
  joga(f, PY, modo(2));
  ok(!noCampo(f, 1).includes('Serra Angel') && noCampo(f, 1).includes('Hill Giant'), 'só a voadora do oponente saiu');
  ok(noCampo(f, 0).includes('Serra Angel'), 'a minha voadora fica (só oponentes)');
});
