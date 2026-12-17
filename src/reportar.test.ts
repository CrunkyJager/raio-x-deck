// T35: "Isso está errado?" — texto no formato que a triagem (T36) separa e lista do deck inteira no campo registro.
import { describe, it, expect, vi } from 'vitest';
import { textoCorrecao, listaDoDeck, camposDoReporte, textoDaCarta } from './reportar';

describe('correção da análise (T35)', () => {
  it('texto com alvo, item, o que o Raio-X disse e o que a pessoa esperava', () => {
    const t = textoCorrecao({ alvo: 'troca', item: 'Shock → Lightning Bolt', disse: 'Remoção. Sai porque é fraca.' }, '  não tirar o Shock ');
    expect(t).toBe('[isso está errado: troca] Shock → Lightning Bolt\nO Raio-X disse: Remoção. Sai porque é fraca.\nEu esperava: não tirar o Shock');
  });
  it('lista: comandante primeiro, cópias juntas', () => {
    const A = { cmds: [{ name: 'Krenko, Mob Boss' }], cards: [{ name: 'Mountain' }, { name: 'Goblin Bushwhacker' }, { name: 'Mountain' }] };
    expect(listaDoDeck(A)).toEqual(['Comandante: Krenko, Mob Boss', '2 Mountain', '1 Goblin Bushwhacker']);
    expect(listaDoDeck(null)).toEqual([]);
  });
  it('com lista, o registro leva a lista inteira (não só as 30 últimas linhas)', () => {
    vi.stubGlobal('window', {}); vi.stubGlobal('location', { hash: '#trocas' }); vi.stubGlobal('navigator', { userAgent: 'teste' });
    const lista = Array.from({ length: 100 }, (_, i) => `1 Carta ${i}`);
    const f = camposDoReporte('erro', 'x', '', { deck: 'd', mesa: '', turno: null, registro: [], lista });
    expect(f.registro.stringValue.split('\n')).toHaveLength(100);
    const g = camposDoReporte('erro', 'x', '', { deck: 'd', mesa: '', turno: 3, registro: lista });
    expect(g.registro.stringValue.split('\n')).toHaveLength(30);
    vi.unstubAllGlobals();
  });
});

// T36: a triagem (ferramentas/gabarito/triagem-lib.mjs) lê de volta o texto que o botão grava
import { lerCorrecao, agrupar } from '../ferramentas/gabarito/triagem-lib.mjs';
describe('triagem das correções (T36)', () => {
  it('lê de volta o que textoCorrecao grava, com a lista', () => {
    const texto = textoCorrecao({ alvo: 'funcao', item: 'Sol Ring', disse: 'funções: ramp' }, 'também\nfinalizador');
    const c = lerCorrecao({ id: 'x', texto, registro: 'Comandante: Krenko, Mob Boss\n1 Sol Ring' })!;
    expect(c).toMatchObject({ alvo: 'funcao', item: 'Sol Ring', disse: 'funções: ramp', esperava: 'também\nfinalizador', cmds: ['Krenko, Mob Boss'] });
    expect(c.lista).toHaveLength(2);
    expect(lerCorrecao({ id: 'y', texto: 'conjurei Cultivate e nada' })).toBeNull();
  });
  it('agrupa por alvo e item, o item com mais pedidos primeiro', () => {
    const t = (alvo: any, item: string) => lerCorrecao({ texto: textoCorrecao({ alvo, item, disse: 'd' }, 'e') })!;
    const g = agrupar([t('funcao', 'A'), t('funcao', 'B'), t('funcao', 'B'), t('plano', 'Krenko')]);
    expect(Object.keys(g)).toEqual(['plano', 'funcao']);
    expect(g.funcao.map(([i, l]: any) => [i, l.length])).toEqual([['B', 2], ['A', 1]]);
  });
});

// 17/12: "Reportar esta carta" (menu da carta na Mesa e na análise) já vai com o nome e o Oracle da carta
describe('reportar esta carta', () => {
  it('nome e Oracle antes do texto da pessoa', () => {
    expect(textoDaCarta('Voja, Jaws of the Conclave', 'Vigilance, trample, ward {3}\nWhenever Voja attacks, ...', ' não ganhou ward ')).toBe(
      '[carta: Voja, Jaws of the Conclave]\nOracle: Vigilance, trample, ward {3}\nWhenever Voja attacks, ...\n\nnão ganhou ward');
    expect(textoDaCarta('Muro 6', null, 'x')).toBe('[carta: Muro 6]\n\nx');
  });
});
