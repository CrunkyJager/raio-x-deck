// 29/12 (v0.362): emblema na Mesa — o retrato do jogador traz um selo por emblema (114); o que tem habilidade ativada
// (Karn, Living Legacy −7) leva o id, e a tela acende o selo e ativa com um clique.
import { it, expect } from 'vitest';
import { criarNarrador } from './narrador';
import { cena, ativa, resolveTudo } from '../motor/testes/prova/ajuda';

const sessao = (e: any) => ({ e, n: 2, nomes: ['A', 'B'], idx: [new Map(), new Map()], lacs: [[], []], humanos: [0], daVez: 0, log: [], quadros: [], piDe: new Map(),
  rodada: 1, ultAtivo: 0, ultTurno: 1, resolvendo: 0 }) as any;

it('Karn −7: o selo do emblema aparece só para quem o tem, com o id do objeto', () => {
  const e: any = cena({ jogs: 2, campo: [[0, 'Karn, Living Legacy', { obj: { marc: { loyalty: 7 } } }], [0, 'Sol Ring']] });
  ativa(e, 'Karn, Living Legacy', 2); resolveTudo(e);
  const s = sessao(e); criarNarrador(s).foto(0);
  const [eu, op] = s.quadros[0].j;
  expect(eu.emb).toHaveLength(1);
  expect(eu.emb[0].n).toBe('Emblema (Karn, Living Legacy)');
  expect(e.emblemas).toContain(eu.emb[0].id);
  expect(op.emb).toBeUndefined();
});

it('sem emblema o retrato não traz o campo emb', () => {
  const e: any = cena({ jogs: 2, campo: [[0, 'Sol Ring']] });
  const s = sessao(e); criarNarrador(s).foto(0);
  expect(s.quadros[0].j[0].emb).toBeUndefined();
});
