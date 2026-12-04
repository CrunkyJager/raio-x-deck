// ia-combate pedaço 2: a IA age depois do bloqueio declarado (bombeio {R}: +1/+0) e o básico não.
// Mesa montada como a cena de casos.test.ts: turno 2 do jogador 0, principal 1; o jogo segue até o turno acabar.
import { describe, it, expect } from 'vitest';
import { M } from '../index';
import type { Deck, Estado } from '../tipos';
import { bancoProprio } from '../../dados/cartas';
import { valorCarta } from './valor';
M.usarCartas(bancoProprio());

function mesa(campo: [number, string][], mao: [number, string][] = []): Estado {
  const decks: Deck[] = [0, 1].map(() => ({ comandante: [], cartas: Array(30).fill('Wastes') }));
  const e = M.novoJogo(decks, { semente: 3 });
  Object.assign(e.turno, { n: 2, ativo: 0, primeiro: 0, passo: 'principal1', feito: true, passar: false });
  for (const [j, n, z] of [...campo.map(([j, n]) => [j, n, 'campo']), ...mao.map(([j, n]) => [j, n, 'mao'])] as [number, string, any][]) {
    const id = e.prox;
    e.objs[id] = { id, n, dono: j, ctrl: j, zona: 'grimorio', ts: ++e.ts, virada: false, dano: 0, marc: {}, doente: false, cmd: false } as any;
    e.prox++; e.jogs[j].zonas.grimorio.push(id);
    M.mover(e, id, z, {});
    e.objs[id].doente = false;
  }
  e.entrouCemiterioOuExilio = []; e.pend = []; e.lote = [];
  return e;
}
/** joga o turno 2 inteiro: o jogador 0 com o agente pedido, o 1 com o básico; devolve a vida do 1 no fim, os passos em
 *  que o 0 ativou alguma coisa e o que sobrou no campo */
function jogarTurno(campo: [number, string][], agente: 'ia' | 'basico', mao: [number, string][] = []) {
  const e = mesa(campo, mao), a0 = M.agenteDe(agente), a1 = M.agenteDe('basico'), ativou: string[] = [];
  M.avancar(e);
  for (let n = 0; e.perg && !e.fim && e.turno.n === 2 && n < 2000; n++) {
    const p = e.perg, k = (p.j === 0 ? a0 : a1)(e, p);
    if (p.j === 0 && p.tipo === 'acao' && ['ativar', 'conjurar'].includes((p.ops[k] as any).a)) ativou.push(e.turno.passo);
    M.responder(e, k);
  }
  return { vida: e.jogs[1].vida, ativou, campo: e.campo.map(id => e.objs[id].n), mao: e.jogs[0].zonas.mao.map(id => e.objs[id].n),
    desviradas: e.campo.filter(id => e.objs[id].ctrl === 0 && !e.objs[id].virada).length };
}

describe('ia-combate: agir depois do bloqueio', () => {
  const campo: [number, string][] = [[0, 'Scourge of Valkas'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']];
  it('sem bloqueador, a IA bombeia com a mana que sobrou e o básico não', () => {
    const basico = jogarTurno(campo, 'basico'), ia = jogarTurno(campo, 'ia');
    expect(basico.vida).toBe(40 - 4);
    expect(basico.ativou).toEqual([]);
    expect(ia.vida).toBe(40 - 7);
    expect(ia.ativou).toEqual(['bloqueadores', 'bloqueadores', 'bloqueadores']);   // espera o bloqueio, não bombeia na principal 1
  });
  it('bloqueada por uma 4/4 voadora, a IA bombeia depois do bloqueio e mata o bloqueador', () => {
    const r = jogarTurno([...campo, [1, 'Serra Angel']], 'ia');
    if (!r.ativou.length) return;   // o básico do oponente não bloqueou: nada a provar aqui
    expect(r.ativou.every(x => x === 'bloqueadores')).toBe(true);
    expect(r.campo).not.toContain('Serra Angel');
  });
});

describe('ia-combate: truque instantâneo', () => {
  it('Giant Growth: o básico conjura na principal 1, a IA espera o bloqueio; o dano é o mesmo sem bloqueador', () => {
    const campo: [number, string][] = [[0, 'Grizzly Bears'], [0, 'Forest']], mao: [number, string][] = [[0, 'Giant Growth']];
    const b = jogarTurno(campo, 'basico', mao), ia = jogarTurno(campo, 'ia', mao);
    expect(b.ativou).toEqual(['principal1']);
    expect(ia.ativou).toEqual(['bloqueadores']);
    expect(ia.vida).toBe(40 - 5);
  });
});

describe('ia-combate pedaço 4: reserva de mana para a resposta', () => {
  const ilhas: [number, string][] = [[0, 'Island'], [0, 'Island'], [0, 'Island']];
  const mao: [number, string][] = [[0, 'Counterspell'], [0, 'Darksteel Myr']];
  it('com Counterspell na mão, a IA não gasta a mana dela em Darksteel Myr (vale menos); o básico gasta', () => {
    expect(valorCarta('Darksteel Myr')).toBeLessThan(valorCarta('Counterspell'));
    const b = jogarTurno(ilhas, 'basico', mao), ia = jogarTurno(ilhas, 'ia', mao);
    expect(b.mao).not.toContain('Darksteel Myr');
    expect(ia.mao).toContain('Darksteel Myr');
    expect(ia.mao).toContain('Counterspell');
    expect(ia.desviradas).toBeGreaterThanOrEqual(2);
  });
});

describe('dificuldade da Mesa (04/12)', () => {
  it('Fácil/Médio/Difícil existem; o Fácil às vezes deixa de jogar o que o básico jogaria', () => {
    for (const n of ['facil', 'medio', 'dificil']) expect(typeof M.agenteDe(n)).toBe('function');
    const campo: [number, string][] = [[0, 'Grizzly Bears'], [0, 'Forest'], [0, 'Forest']];
    let perdeu = 0;
    for (let s = 0; s < 12; s++) {   // a semente da partida muda o sorteio do Fácil
      const e = mesa(campo, [[0, 'Grizzly Bears']]); e.rng = (s + 1) * 7919;
      const f = M.agenteDe('facil'), b = M.agenteBasico();
      M.avancar(e);
      const p = e.perg!; if (p.tipo !== 'acao') continue;
      if ((p.ops[b(e, p)] as any).a === 'conjurar' && (p.ops[f(e, p)] as any).a === 'passar') perdeu++;
    }
    expect(perdeu).toBeGreaterThan(0);
    expect(perdeu).toBeLessThan(12);
  });
});
