// src/motor/testes/casos-familias-109.test.ts — casos de REGRA das famílias consertadas pelo WRAITHSEER (nuvem, lotes 109–112):
// cada peça nova do motor com uma carta de exemplo que não é a reprovada (a reprovada tem o caso dela na prova do lote).
import { test, expect } from 'vitest';
import { cena, M, conj, resolveTudo, objN, mais1 } from './prova/ajuda';

// 701.34 + pilha.ts (processo que roda de novo a cada resposta): proliferar N vezes guarda a rodada no ctx; a escolha de
// uma rodada não se repete nas seguintes (família "efeito repetido com pergunta no meio")
test('701.34 — Expansion Algorithm com X=2: escolher o Urso só na 1ª rodada dá +1 (não +2); nas duas, +2', () => {
  const joga = (escolhas: boolean[]) => {
    const e = cena({ campo: Array(4).fill([0, 'Island']).concat([[0, 'Grizzly Bears']]), mao: [[0, 'Expansion Algorithm'], [0, 'Ornithopter']] });
    objN(e, 0, 'Grizzly Bears').marc['+1/+1'] = 1; M.avancar(e); conj(e, 'Expansion Algorithm');
    let r = 0;
    const quer = () => escolhas[r++] ? 'proliferar' : 'pronto';
    resolveTudo(e, (p: any) => { if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.v === 2); if (p.tipo !== 'proliferar') return -1; const a = quer(); return p.ops.findIndex((o: any) => o.a === a); });
    return mais1(objN(e, 0, 'Grizzly Bears'));
  };
  expect(joga([true, true])).toBe(3);
  expect(joga([true, false])).toBe(2);
  expect(joga([false, true])).toBe(2);
});

// 702.21a: resguardo—[custo] com custo que não é mana: qualquer custo que o "a menos que pague" (fx/amenosque.ts) paga
// vira o gatilho (família "resguardo com custo não-mana": Maha descartar; vida, sacrificar, virar, exilar). Sem custo: nulo.
test('702.21a — resguardo lê todo custo pagável (descartar, vida, sacrificar, virar, exilar); mana fica em custo', () => {
  const lido = (k: any) => (M as any).custoResg({ k: 'resguardo', ...k });
  for (const pagar of [{ descartar: 1 }, { vida: 2 }, { sacrificar: { f: { tipo: ['Permanent'] }, qtd: 2 } }, { virarOutros: { qtd: 1 } }, { exilarDe: { zona: 'cemiterio', qtd: 1 } }])
    expect(lido({ pagar })).toEqual(pagar);
  expect(lido({ custo: { g: 2 } })).toEqual({ mana: { g: 2 } });
  expect(lido({})).toBe(null);
});
