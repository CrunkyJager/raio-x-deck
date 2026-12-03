// T21 pedaço 2: o valor Raio-X das cartas vem do banco próprio (perfilBanco), com os pesos de PESO_K.
import { describe, it, expect } from 'vitest';
import { valorCarta, PESO_FUNCAO } from './valor';
import fs from 'node:fs';
// efeitos.ts não carrega no Vitest sem o db (fetch): lê o PESO_K do código
const FONTE = fs.readFileSync('src/analise/efeitos.ts', 'utf8');
const PESO_K: Record<string, number> = Function('return ' + FONTE.match(/export const PESO_K[^=]*= (\{[^}]*\})/)![1])();

describe('valor Raio-X da carta (T21)', () => {
  it('os pesos são os do Raio-X', () => { for (const [k, x] of Object.entries(PESO_FUNCAO)) expect(PESO_K[k]).toBe(x); });
  it('cada carta pelo que faz', () => {
    const v = (n: string) => valorCarta(n);
    const fazem = ['Sol Ring', 'Swords to Plowshares', 'Rhystic Study', 'Wrath of God', 'Counterspell', 'Heroic Intervention'];
    for (const n of fazem) expect(v(n), n).toBeGreaterThan(0);
    expect(v('Forest')).toBe(0);
    expect(v('Grizzly Bears')).toBe(0);
    expect(v('Rhystic Study')).toBeGreaterThan(v('Divination'));   // compra que repete > compra de uma vez
    expect(v('Wrath of God')).toBeGreaterThan(v('Swords to Plowshares'));
    expect(v('carta que não existe')).toBe(0);
  });
});
