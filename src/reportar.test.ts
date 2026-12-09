// T35: "Isso está errado?" — texto no formato que a triagem (T36) separa e lista do deck inteira no campo registro.
import { describe, it, expect, vi } from 'vitest';
import { textoCorrecao, listaDoDeck, camposDoReporte } from './reportar';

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
