// src/motor/testes/casos-familias-wraith30-20.test.ts — casos de REGRA das famílias consertadas no ramo wraith30-20 (WRAITHSEER nuvem 30/12).
import { test, expect } from 'vitest';
import { cena, M } from './prova/ajuda';

// 115.1 + 109.1 (família "any other target / another target que exclui a própria fonte"): alvo com exceto 'este' tira só o
// OBJETO fonte da lista — outro permanente de mesmo nome e os jogadores continuam alvos legais; sem o exceto a fonte entra.
test("115.1 — qualquerAlvo com exceto 'este': a fonte fica de fora, a cópia de mesmo nome e os jogadores não", () => {
  const alvo: any = { f: 'qualquerAlvo', exceto: 'este' };
  expect(M.alvoSuportado(alvo)).toBe(true);
  const e: any = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Grizzly Bears']] });
  const [meu, dele] = e.campo.filter((id: number) => e.objs[id].n === 'Grizzly Bears');
  const ops = M.alvosPossiveis(e, alvo, { voce: 0, este: meu } as any);
  expect(ops.some((x: any) => x.o === meu)).toBe(false);
  expect(ops.some((x: any) => x.o === dele)).toBe(true);
  expect(ops.some((x: any) => x.jog === 0) && ops.some((x: any) => x.jog === 1)).toBe(true);
  expect(M.alvosPossiveis(e, { f: 'qualquerAlvo' } as any, { voce: 0, este: meu } as any).some((x: any) => x.o === meu)).toBe(true);   // controle
});
