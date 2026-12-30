// src/motor/testes/casos-familias-wraith30-30.test.ts — casos de REGRA das famílias consertadas no ramo wraith30-30 (WRAITHSEER nuvem 30/12).
import { test, expect } from 'vitest';
import { cena, M, naZona, noCampo } from './prova/ajuda';

// Família "busca obrigatória, campo opcional" (buscar para 'campo' + paraOu, busca.ts): "you may put that card onto the battlefield.
// If you don't put the card onto the battlefield, put it into your hand" — recusar o campo manda a carta ao paraOu, nunca a deixa no grimório.
const buscaCampoOuMao = (resposta: 'sim' | 'nao') => {
  const e: any = cena({ campo: [[0, 'Grizzly Bears']] }); e.perg = null; e.jogs[0].zonas.grimorio.length = 0; e.por(0, 'Forest', { zona: 'grimorio' });
  const perguntas: string[] = [];
  M.executar(e, { op: 'buscar', f: { tipo: ['Land'] }, qtd: 1, para: 'campo', virada: true, paraOu: 'mao' }, { voce: 0, este: e.campo[0], alvos: [], ilegal: {}, lki: {} },
    (_j: number, tipo: string, ops: any[]) => { perguntas.push(tipo); return tipo === 'talvez' ? ops.find(o => o.a === resposta) : ops.find(o => o.a !== 'nenhum') ?? ops[0]; });
  return { e, perguntas };
};
test('buscar para campo com paraOu: sim → entra virada no campo; não → vai à mão (nunca fica no grimório)', () => {
  const sim = buscaCampoOuMao('sim'); expect(noCampo(sim.e, 0)).toContain('Forest'); expect(sim.perguntas).toContain('talvez');
  expect(sim.e.objs[sim.e.campo.find((id: number) => sim.e.objs[id].n === 'Forest')].virada).toBe(true);
  const nao = buscaCampoOuMao('nao'); expect(naZona(nao.e, 0, 'mao')).toContain('Forest');
  expect(noCampo(nao.e, 0)).not.toContain('Forest'); expect(naZona(nao.e, 0, 'grimorio')).not.toContain('Forest');
});
