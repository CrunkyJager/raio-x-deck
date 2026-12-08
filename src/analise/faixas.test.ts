// faixas.ts: faixa de ramp e compra pela curva, cores e pressa do plano (ramo faixa-ramp-curva, 08/12/2026)
// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { faixaRampCompra, pressaDoPlano } from './faixas';

describe('faixa de ramp e compra pelo deck', () => {
  it('deck comum (curva 3, 2 cores, plano neutro) fica na faixa de antes', () => {
    expect(faixaRampCompra(3, 2, 0)).toEqual({ ramp: { lo: 10, hi: 15 }, draw: { lo: 10, hi: 16 } });
  });
  it('5 cores pede mais ramp (First Sliver: curva 3,03)', () => {
    expect(faixaRampCompra(3.03, 5, 0).ramp).toEqual({ lo: 12, hi: 17 });
  });
  it('curva baixa e plano que ganha cedo pedem menos', () => {
    const f = faixaRampCompra(2.6, 2, -1);
    expect(f.ramp.lo).toBe(8); expect(f.draw.lo).toBe(9);
  });
  it('curva alta e plano lento pedem mais, com teto', () => {
    expect(faixaRampCompra(4.4, 3, 1).ramp.lo).toBe(14);
    expect(faixaRampCompra(6, 5, 1)).toEqual({ ramp: { lo: 14, hi: 19 }, draw: { lo: 12, hi: 18 } });
  });
  it('pressa: ataque ganha cedo, trapaça é lenta, os dois juntos se anulam', () => {
    expect(pressaDoPlano(['ataque', 'tribo'])).toBe(-1);
    expect(pressaDoPlano(['trapaca'])).toBe(1);
    expect(pressaDoPlano(['ataque', 'trapaca', 'tribo'])).toBe(0);
    expect(pressaDoPlano([])).toBe(0);
  });
});
