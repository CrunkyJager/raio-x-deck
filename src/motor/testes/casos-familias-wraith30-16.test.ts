// src/motor/testes/casos-familias-wraith30-16.test.ts — casos de REGRA das famílias consertadas no ramo wraith30-16 (WRAITHSEER nuvem 30/12).
import { test, expect } from 'vitest';
import { cena, M } from './prova/ajuda';
const ctx0 = (): any => ({ voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } });
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];

// 611.2c (família "criaturas que você controla ganham +X/+0 / palavra-chave até o fim do turno" por efeitoTemporario com estática
// continuo no campo): o conjunto afetado fica preso na resolução — quem entra depois não ganha; emblema (114.4) continua valendo para todas
test('611.2c — efeitoTemporario continuo no campo: só as criaturas que já estavam lá ganham +2/+0 e voar; a que entra depois não; emblema vale para todas', () => {
  const f: any = { op: 'efeitoTemporario', quem: 'voce', dura: 'fimDoTurno', est: [{ modo: 'continuo', afeta: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' }, p: 2, kw: [{ k: 'voar' }] }] };
  expect(M.fxSuportado([f], {})).toBe(true);
  const e: any = cena({ campo: [[0, 'Grizzly Bears']] }); const urso = e.campo.find((id: number) => e.objs[id].n === 'Grizzly Bears');
  M.executar(e, f, ctx0(), null as any);
  const tarde = M.criarFicha(e, 0, { pt: [1, 1], cores: 'W', tipos: ['Creature'], sub: ['Soldier'] } as any);
  expect(pt(e, e.objs[urso])).toEqual([4, 2]); expect(M.temKw(e, e.objs[urso], 'voar')).toBe(true);
  expect(pt(e, tarde)).toEqual([1, 1]); expect(M.temKw(e, tarde, 'voar')).toBe(false);
  const g: any = cena({ campo: [] }); M.executar(g, { ...f, emblema: true, dura: 'sempre' }, ctx0(), null as any);
  const depois = M.criarFicha(g, 0, { pt: [1, 1], cores: 'W', tipos: ['Creature'], sub: ['Soldier'] } as any);
  expect(pt(g, depois)).toEqual([3, 1]);   // emblema é estática de objeto no command zone (114.4), não efeito de resolução
});
