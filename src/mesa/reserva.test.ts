// Carta fora do banco próprio (reserva da Mesa): lê as palavras-chave simples do Oracle.
// Felipe 01/12: Grand Warlord Radha (Haste) entrou e não pôde atacar — a reserva só tinha o corpo.
import { describe, it, expect } from 'vitest';
import { M } from '../motor/index';
import { bancoProprio } from '../dados/cartas';
import { kwDoOracle, reservaDe } from './arena-nova';
import { modelo } from './modelo';

const RADHA = ['Grand Warlord Radha', '{2}{R}{G}', 4, 'Legendary Creature — Elf Warrior', '3', '4',
  'Haste\nWhenever one or more creatures you control attack, add that much mana in any combination of {R} and/or {G}. Until end of turn, you don\'t lose this mana as steps and phases end.', 'GR', 0.76];

describe('reserva: palavras-chave do Oracle', () => {
  it('lê só linha que é inteira uma lista de palavras-chave', () => {
    expect(kwDoOracle('Haste\nWhenever …')).toEqual([{ k: 'pressa' }]);
    expect(kwDoOracle('Flying, vigilance\nLifelink (Damage dealt by this creature also causes you to gain that much life.)')).toEqual([{ k: 'voar' }, { k: 'vigilancia' }, { k: 'vinculoVida' }]);
    expect(kwDoOracle('Creatures you control have haste.')).toEqual([]);
    expect(kwDoOracle('Flash\nWhen this enters, draw a card.')).toEqual([{ k: 'lampejo' }]);
    expect(kwDoOracle('Ward {2}')).toEqual([]);
  });

  it('Radha de reserva ataca no turno em que entrou', () => {
    const r = reservaDe(modelo(RADHA));
    expect(r._reserva).toBe(true);
    M.usarCartas({ ...bancoProprio(), 'Grand Warlord Radha': r, 'Wastes': bancoProprio()['Wastes'] });
    const e: any = M.novoJogo([{ comandante: [], cartas: Array(30).fill('Wastes') }, { comandante: [], cartas: Array(30).fill('Wastes') }], { semente: 3 });
    Object.assign(e.turno, { n: 2, ativo: 0, primeiro: 0, passo: 'principal1', feito: true, passar: false });
    const id = e.prox++;
    e.objs[id] = { id, n: 'Grand Warlord Radha', dono: 0, ctrl: 0, zona: 'grimorio', ts: ++e.ts, virada: false, dano: 0, marc: {}, doente: false, cmd: false };
    e.jogs[0].zonas.grimorio.push(id);
    M.mover(e, id, 'campo', {});
    const o = e.objs[id];
    expect(o.doente).toBe(true);
    expect(M.temKw(e, o, 'pressa')).toBe(true);
    expect(M.podeAtacarObj(e, o, 0)).toBe(true);
  });
});
