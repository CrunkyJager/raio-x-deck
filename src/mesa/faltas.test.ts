import { describe, it, expect } from 'vitest';
import { faltasDoDeck, idFalta } from './faltas';

describe('faltas do deck (carta fora do banco)', () => {
  it('conta cópias completas e lista as de fora sem repetir', () => {
    const A = { cmds: [{ name: 'Carta Inventada Dois' }], cards: [{ name: 'Wastes' }, { name: 'Wastes' }, { name: 'Karn Liberated' }, { name: 'Carta Que Não Existe' }] };
    const F = faltasDoDeck(A);
    expect(F.tot).toBe(5);
    expect(F.fora).toEqual(['Carta Inventada Dois', 'Carta Que Não Existe']);
    expect(F.parcial).toEqual(['Karn Liberated']);   // carta com falta que não sai tão cedo (−14 recomeçar o jogo); a Wheel saiu da falta no lote 88
    expect(F.completas).toBe(2);
  });
  it('id do documento sem barra', () => { expect(idFalta('Wear // Tear')).toBe('Wear __ Tear'); });
});
