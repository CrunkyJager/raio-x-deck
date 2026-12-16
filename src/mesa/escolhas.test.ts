// Reporte ULPY (16/12): as escolhas vão no reporte, legíveis e cruas (para refazer a partida igual)
import { describe, it, expect, vi } from 'vitest';
import { textoEscolha, blocoEscolhas, listaDoModelo } from './escolhas';
import { camposDoReporte } from '../reportar';

describe('escolhas no reporte (ULPY)', () => {
  it('bloqueio: diz quem bloqueou quem', () => {
    const q = { tipo: 'escolha', t: 7, x: { n: 'Bloqueio: quem bloqueia quem?' }, ops: [{ v: 0, n: 'Bloquear Voja com Safana' }, { v: 1, n: 'Bloquear Voja com Secret Door' }, { v: 2, n: 'Pronto' }] };
    expect(textoEscolha(q, 1)).toBe('T7 Bloqueio: quem bloqueia quem? → Bloquear Voja com Secret Door');
  });
  it('lance, passar, ataque, pagamento e mulligan', () => {
    const lanca = { tipo: 'lanca', t: 3, ops: [{ v: 4, n: 'Forest', a: 'terreno' }, { v: 7, n: 'Llanowar Elves', a: 'conjurar' }, { v: 'eq2', n: 'Ativar Dungeon Descent' }, { v: 'mn0', n: 'Forest → {G}', a: 'mana' }] };
    expect(textoEscolha(lanca, 4)).toBe('T3 Baixar Forest');
    expect(textoEscolha(lanca, 7)).toBe('T3 Conjurar Llanowar Elves');
    expect(textoEscolha(lanca, 'eq2')).toBe('T3 Ativar Dungeon Descent');
    expect(textoEscolha(lanca, 'mn0')).toBe('T3 Mana: Forest → {G}');
    expect(textoEscolha(lanca, -1)).toBe('T3 Passar');
    expect(textoEscolha({ ...lanca, pilha: 1 }, -1)).toBe('T3 Deixar resolver');
    const atk = { tipo: 'ataque', t: 5, alvos: [{ v: 1, n: 'Voja' }], ops: [{ v: 30, n: 'Safana' }, { v: 31, n: 'Plague Stinger' }] };
    expect(textoEscolha(atk, { alvo: 1, at: [31] })).toBe('T5 Ataque → Plague Stinger em Voja');
    expect(textoEscolha(atk, { alvo: 1, at: [] })).toBe('T5 Ataque → não atacar');
    const pg = { tipo: 'pagar', t: 2, x: { n: 'Sol Ring' }, fontes: [{ n: 'Forest', pacs: [{ v: '9:0:0' }] }] };
    expect(textoEscolha(pg, { k: ['9:0:0'] })).toBe('T2 Pagar Sol Ring → Forest');
    expect(textoEscolha(pg, 'auto')).toBe('T2 Pagar Sol Ring → automático');
    expect(textoEscolha({ tipo: 'mulligan', t: 0 }, 0)).toBe('T0 Mão inicial → manter');
  });
  it('lista do deck jogado e bloco do reporte', () => {
    const D = { M: [{ nome: 'Safana' }, { nome: 'Swamp' }, { nome: 'Sol Ring' }], base: [1, 1, 2], cmd: { i: 0 } };
    expect(listaDoModelo(D)).toEqual(['Comandante: Safana', '2 Swamp', '1 Sol Ring']);
    const b = blocoEscolhas({ txt: ['T0 Mão inicial → manter', undefined], esc: [0, { alvo: 1, at: [] }], seed: 60212359, vida: 40, ops: ['rx:Voja'], deck: listaDoModelo(D) });
    expect(b[0]).toBe('— suas escolhas (2) —');
    expect(b[2]).toBe('2. (escolha do amigo ou de antes)');
    expect(b).toContain('esc=[0,{"alvo":1,"at":[]}]');
    expect(b.at(-1)).toBe('deck=Comandante: Safana; 2 Swamp; 1 Sol Ring');
  });
  it('o reporte leva as 30 linhas do registro e depois as escolhas', () => {
    vi.stubGlobal('window', {}); vi.stubGlobal('location', { hash: '#mesa' }); vi.stubGlobal('navigator', { userAgent: 'teste' });
    const reg = Array.from({ length: 50 }, (_, i) => `T1 linha ${i}`);
    const f = camposDoReporte('erro', 'x', '', { deck: 'd', mesa: 'm', turno: 1, registro: reg, escolhas: ['— suas escolhas (1) —', '1. T1 Passar'] });
    const l = f.registro.stringValue.split('\n');
    expect(l).toHaveLength(32);
    expect(l.at(-1)).toBe('1. T1 Passar');
    vi.unstubAllGlobals();
  });
});
