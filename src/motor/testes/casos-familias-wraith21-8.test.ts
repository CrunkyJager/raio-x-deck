// src/motor/testes/casos-familias-wraith21-8.test.ts — casos de REGRA das famílias consertadas no ramo wraith-faltas21-8 (WRAITHSEER nuvem 21/12).
import { test, expect } from 'vitest';
import { cena, M, objN, resolveTudo, ativa, terrenos, andaAte } from './prova/ajuda';
const nAtv = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length : -1; };

// 613.1f/514.2: a ativada dada pelo animar ("becomes a … creature with '…'") vai junto da animação (o.anim) e some quando ela acaba
test("613.1f — animar com habil.atv: a ativada dada some na limpeza junto com a animação (Spawning Pool)", () => {
  const e: any = cena({ campo: [[0, 'Spawning Pool'], ...terrenos(3, 0, 'Swamp')] });
  const n0 = nAtv(e, 'Spawning Pool'); ativa(e, 'Spawning Pool', n0 - 1); resolveTudo(e);
  expect(nAtv(e, 'Spawning Pool')).toBe(n0 + 1);
  andaAte(e, 'manutencao'); const s = objN(e, 0, 'Spawning Pool');
  expect([M.temTipo(e, s, 'Creature'), M.atvDe(e, s).length]).toEqual([false, 2]);   // mana + animar
});
