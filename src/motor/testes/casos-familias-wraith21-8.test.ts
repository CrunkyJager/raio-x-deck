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

// 613.4d: trocarPR (camada 7d) vale até a limpeza e só para aquele objeto (mesmo id e ts); a troca vem depois das somas da 7c
test('613.4d — trocarPR troca P/R da criatura até o fim do turno, depois dos marcadores, e acaba na limpeza (Ornithopter)', () => {
  const e: any = cena({ campo: [[0, 'Ornithopter']] }); const s = objN(e, 0, 'Ornithopter'); s.marc['+1/+1'] = 1;
  M.executar(e, { op: 'trocarPR', em: 'este', dura: 'fimDoTurno' }, { voce: 0, este: s.id, lki: {} } as any, undefined as any);
  expect([M.poder(e, s), M.resistencia(e, s)]).toEqual([3, 1]);   // 0/2 +1/+1 = 1/3, trocado
  andaAte(e, 'manutencao'); expect([M.poder(e, s), M.resistencia(e, s)]).toEqual([1, 3]);
});
