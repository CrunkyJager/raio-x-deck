// ia/manaesc.ts: a IA sacrifica por mana (Skirk Prospector) quando é isso que falta para conjurar a mágica boa.
import { describe, it, expect } from 'vitest';
import { M } from '../index';
import { bancoProprio } from '../../dados/cartas';
import { cena } from '../testes/cena';
M.usarCartas(bancoProprio());

/** a escolha da IA (Médio) na primeira pergunta de ação da cena */
function escolha(campo: [number, string, any?][], mao: [number, string][]) {
  const e: any = cena({ campo, mao }); delete e.por;   // a cena guarda uma função: o clone da IA não copia função
  M.avancar(e);
  const p = e.perg, k = M.agenteIA(true)(e, p);
  return p.ops[k];
}

describe('IA usa mana com sacrifício (manaEsc)', () => {
  it('Skirk Prospector + Goblin Guide + 2 Mountain: sacrifica para conjurar Beetleback Chief (4: 2 Mountain + 2 sacrifícios)', () => {
    const op = escolha([[0, 'Skirk Prospector'], [0, 'Goblin Guide'], [0, 'Mountain'], [0, 'Mountain']], [[0, 'Beetleback Chief']]);
    expect(op.a).toBe('manaEsc');
  });
  it('com 4 Mountain a mágica já cabe: não sacrifica', () => {
    const campo: [number, string][] = [[0, 'Skirk Prospector'], [0, 'Goblin Guide'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']];
    const op = escolha(campo, [[0, 'Beetleback Chief']]);
    expect(op.a).not.toBe('manaEsc');
  });
  it('nada na mão para conjurar: não sacrifica', () => {
    const op = escolha([[0, 'Skirk Prospector'], [0, 'Goblin Guide'], [0, 'Mountain']], []);
    expect(op.a).not.toBe('manaEsc');
  });
});
