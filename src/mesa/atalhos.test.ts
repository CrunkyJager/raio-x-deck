import { describe, expect, it } from 'vitest';
import { atalho, ESPERA, type Onde } from './atalhos';

const onde = (o: Partial<Onde> = {}): Onde => ({ digitando: false, foco: false, idade: 1000, janela: false, grade: false, ...o });
const t = (key: string, x = {}) => ({ key, repeat: false, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, ...x });

describe('atalhos da Mesa', () => {
  it('Espaço e Enter confirmam; Z desfaz; A ataca com todas; Esc volta à escolha', () => {
    expect(['z', 'Z', 'a', ' ', 'Enter', 'Escape', 'q'].map(k => atalho(t(k), onde()))).toEqual(['desfaz', 'desfaz', 'todas', 'confirma', 'confirma', 'volta', null]);
  });
  it('segurar a tecla não passa a prioridade de novo', () => expect(atalho(t(' ', { repeat: true }), onde())).toBeNull());
  it('a 2ª batida de um toque duplo não responde a pergunta seguinte', () => {
    expect(atalho(t(' '), onde({ idade: ESPERA - 1 }))).toBeNull();
    expect(atalho(t(' '), onde({ idade: ESPERA }))).toBe('confirma');
  });
  it('digitando, com Ctrl ou com o foco do Tab num botão, a Mesa não mexe', () => {
    expect(atalho(t('z'), onde({ digitando: true }))).toBeNull();
    expect(atalho(t('z', { ctrlKey: true }), onde())).toBeNull();
    expect(atalho(t('Enter'), onde({ foco: true }))).toBeNull();
  });
  it('com janela aberta: Esc fecha, setas andam na grade, Z e A não agem por baixo', () => {
    const j = onde({ janela: true, grade: true });
    expect(['Escape', 'ArrowLeft', 'ArrowRight', 'z', 'a'].map(k => atalho(t(k), j))).toEqual(['fecha', 'anterior', 'proxima', null, null]);
    expect(atalho(t('ArrowRight'), onde())).toBeNull();
  });
});
