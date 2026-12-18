// 18/12 (v0.330): com Brave the Sands uma criatura bloqueia duas; a Mesa guardava só a última seta de bloqueio.
import { it, expect } from 'vitest';
import { criarNarrador } from './narrador';
import { cena, objN } from '../motor/testes/prova/ajuda';

it('quem bloqueia duas atacantes tem uma seta para cada', () => {
  const e: any = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Memnite'], [1, 'Wall of Stone'], [1, 'Hill Giant']] });
  const u = objN(e, 0, 'Grizzly Bears'), m = objN(e, 0, 'Memnite'), w = objN(e, 1, 'Wall of Stone'), g = objN(e, 1, 'Hill Giant');
  e.turno.combate = { atk: [{ id: u.id, alvo: { jog: 1 }, bloq: [{ id: w.id }] }, { id: m.id, alvo: { jog: 1 }, bloq: [{ id: w.id }] }] };
  const s: any = { e, n: 2, nomes: ['A', 'B'], idx: [new Map(), new Map()], lacs: [[], []], humanos: [1], daVez: 1, log: [], quadros: [], piDe: new Map(),
    rodada: 1, ultAtivo: 0, ultTurno: 1, resolvendo: 0 };
  criarNarrador(s).foto(1);
  const perm = s.quadros[0].j[1].perm;
  expect(perm.find((x: any) => x.id === w.id).bq).toEqual([u.id, m.id]);
  expect(perm.find((x: any) => x.id === g.id).bq).toBeUndefined();
});
