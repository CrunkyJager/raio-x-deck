import { describe, it, expect } from 'vitest';
import { lerLista, resumoDeck, nomeEhLista } from './resumo';

describe('cartão de Meus decks', () => {
  it('conta as cartas e pega o comandante marcado', () => {
    const l = 'Commander\n1 Stangg, Echo Warrior (DMC) 42\n\nDeck\n1 Abrade (SOA) 37\n2 Mountain\nSideboard\n1 Sol Ring';
    expect(lerLista(l)).toEqual({ total: 4, cmds: ['Stangg, Echo Warrior'] });
  });
  it('sem marca, a 1ª carta; nome que é a lista vira o comandante', () => {
    const d = { nome: '1 Stangg, Echo Warrior (DMC) 42 1 Abrade (SOA) 37', lista: '1 Stangg, Echo Warrior (DMC) 42\n1 Abrade (SOA) 37' };
    expect(nomeEhLista(d.nome)).toBe(true);
    const r = resumoDeck(d, null);
    expect(r.titulo).toBe('Stangg, Echo Warrior'); expect(r.total).toBe(2); expect(r.ci).toBe('');
  });
  it('com a análise carregada usa o comandante e as cores dela', () => {
    const R = { parseList: () => ({ cards: ['a'], cmdHint: [] }), guessCommanders: () => ['Ivora, Insatiable Heir'], C: () => ({ ci: 'RB' }) };
    const r = resumoDeck({ nome: 'Deck importado', lista: '1 X' }, R);
    expect(r).toMatchObject({ titulo: 'Deck importado', cmd: 'Ivora, Insatiable Heir', ci: 'BR' });
  });
});
