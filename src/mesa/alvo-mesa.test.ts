import { describe, it, expect } from 'vitest';
import { alvosNaMesa, seletorAlvo } from './alvo-mesa';

// mesa de 2: eu (0) com criatura 10 equipada com 11 e terreno 12; oponente (1) com criatura 20 e terreno 21
const Q = { j: [
  { vivo: true, perm: [{ id: 10, an: [{ id: 11 }] }], tl: [{ id: 12, i: 3 }] },
  { vivo: true, perm: [{ id: 20 }], tl: [{ id: 21, i: 0 }] },
] };
const ops = [
  { v: 0, n: 'Alvo: criatura', ao: { o: 20, k: 1 } },
  { v: 1, n: 'Alvo: equipamento', ao: { o: 11, k: 0 } },
  { v: 2, n: 'Alvo: terreno', ao: { o: 21, k: 1 } },
  { v: 3, n: 'Alvo: oponente', ao: { j: 1 } },
  { v: 4, n: 'Alvo: carta no cemitério', ao: { o: 99, k: 1 } },
  { v: 5, n: 'Nenhum', sec: true },
];

describe('alvo clicando na mesa', () => {
  it('acha cada alvo que está na mesa e deixa de fora o que não está', () => {
    const l = alvosNaMesa({ tipo: 'escolha', ops }, Q);
    expect(l.map(a => a.v)).toEqual([0, 1, 2, 3]);
    expect(l[0].onde).toEqual({ tipo: 'perm', k: 1, o: 20 });
    expect(l[1].onde).toEqual({ tipo: 'preso', k: 0, o: 11 });
    expect(l[2].onde).toEqual({ tipo: 'terra', k: 1, o: 21, i: 0 });
    expect(l[3].onde).toEqual({ tipo: 'jog', k: 1 });
  });
  it('outra pergunta, jogador fora do jogo ou nada na mesa: vazio (a grade abre como antes)', () => {
    expect(alvosNaMesa({ tipo: 'lanca', ops }, Q)).toEqual([]);
    expect(alvosNaMesa({ tipo: 'escolha', ops: [ops[4], ops[5]] }, Q)).toEqual([]);
    const morto = { j: [Q.j[0], { ...Q.j[1], vivo: false }] };
    expect(alvosNaMesa({ tipo: 'escolha', ops: [ops[3]] }, morto)).toEqual([]);
    expect(alvosNaMesa(null, Q)).toEqual([]);
  });
  it('seletor: barra do jogador, carta pelo data-oid e grupo de terrenos pelo nome', () => {
    expect(seletorAlvo({ tipo: 'jog', k: 2 })).toBe('.ja-lug[data-j="2"] .ja-bar');
    expect(seletorAlvo({ tipo: 'perm', k: 1, o: 20 })).toBe('.ja-lug [data-oid="20"]');
    expect(seletorAlvo({ tipo: 'terra', k: 1, o: 21, i: 0 }, 'Forest')).toBe('.ja-lug[data-j="1"] .ja-tc[data-n="Forest"]');
  });
});
