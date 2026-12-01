// T60 parte 3 (auditoria 01/12): a porta dá erro quando os dados não vieram, em vez de devolver {} calado.
import { describe, it, expect } from 'vitest';
import { sinergia, carregarCores, temCores } from './porta';

const g = globalThis as any;

describe('porta sem os dados (T60)', () => {
  it('pedaço que não veio: carregarCores dá erro e o pedaço não fica marcado como baixado', async () => {
    let pedidos = 0;
    g.fetch = async (u: string) => { pedidos++; return u.endsWith('indice.json') ? { ok: true, json: async () => ({ fields: [], tags: [], alias: {}, ci: {}, data: '' }) } : { ok: false, status: 404 }; };
    await expect(carregarCores('R')).rejects.toThrow('não veio (404)');
    expect(temCores('R')).toBe(false);
    const antes = pedidos;
    await expect(carregarCores('R')).rejects.toThrow('404');
    expect(pedidos).toBeGreaterThan(antes); // tentou de novo
  });
  it('sem global e sem pedaço: sinergia vazia (vem dos pedaços depois)', () => {
    expect(sinergia()).toEqual({});
  });
  it('CARD_DB no global sem o sinergia-db.js: erro, não {}', () => {
    g.CARD_DB = { fields: [], tags: [], alias: {}, cards: {} };
    try { expect(() => sinergia()).toThrow('sinergia-db.js não carregado'); }
    finally { delete g.CARD_DB; }
  });
  it('com o sinergia-db.js: devolve ele', () => {
    g.CARD_DB = { fields: [], tags: [], alias: {}, cards: {} }; g.SINERGIA = { 'Sol Ring': [{}, {}] };
    try { expect(sinergia()).toBe(g.SINERGIA); }
    finally { delete g.CARD_DB; delete g.SINERGIA; }
  });
});
