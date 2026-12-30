// src/motor/testes/prova/mesa-wraith30-18.test.ts — WRAITHSEER nuvem 30/12: família "that player adds" (o mana vai para o
// jogador que o efeito nomeia, não para o controlador da fonte; CR 106.4). O esperado vem do texto Oracle (cards-db.js).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, objN, conj, resolveTudo, ativa } from './ajuda';
import { H } from '../../efeitos';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const reserva = (e: any, j: number) => e.jogs[j].reserva ?? {};
const TG = 'Tangleroot', WT = 'The Warring Triad', EM = 'Elvish Mystic', FO = 'Forest';
const conjuraOponente = (e: any, n: string) => {
  e.jogs[1].zonas.mao.length = 0; e.por(1, n, { zona: 'mao' }); e.turno.ativo = 1; e.turno.passo = 'principal1'; e.perg = null; M.avancar(e);
  ok(e.perg && e.perg.j === 1, 'prioridade do oponente');
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar'), (x: any) => x.jogs[1].reserva.G > 0 || x.jogs[0].reserva.G > 0);
};

// ───────── regra genérica (106.4): o efeito de mana com quem ≠ você entrega a quem ele nomeia
prova('Tangleroot', 'regra: op mana com quem "doEvento" vai para o jogador do evento; "cadaJogador" vai para todos; sem quem, para você', () => {
  const e = cena({ campo: [[0, TG]], mao: [A] }); const t = objN(e, 0, TG);
  H.mana.fx(e, { op: 'mana', quem: 'doEvento', prod: ['G'], qtd: 1 } as any, { voce: 0, este: t.id, ev: { ev: 'conjura', id: t.id, j: 1 } } as any);
  igual(reserva(e, 1).G || 0, 1, 'doEvento: o jogador 1'); igual(reserva(e, 0).G || 0, 0, 'e não o controlador da fonte');
  H.mana.fx(e, { op: 'mana', quem: 'cadaJogador', prod: ['G'], qtd: 1 } as any, { voce: 0, este: t.id } as any);
  igual(reserva(e, 0).G || 0, 1, 'cadaJogador: eu'); igual(reserva(e, 1).G || 0, 2, 'e o outro');
  H.mana.fx(e, { op: 'mana', prod: ['G'], qtd: 1 } as any, { voce: 0, este: t.id } as any); igual(reserva(e, 0).G || 0, 2, 'sem quem: você');
});

// ───────── Tangleroot: {3} artefato; "Whenever a player casts a creature spell, that player adds {G}."
prova('Tangleroot', 'o OPONENTE conjura uma criatura com o MEU Tangleroot: ele ganha {G}, eu não', () => {
  const e = cena({ campo: [[0, TG], [1, FO]], mao: [A] }); conjuraOponente(e, EM);
  igual(reserva(e, 1).G || 0, 1, 'o conjurador ganhou {G}'); igual(reserva(e, 0).G || 0, 0, 'o dono do artefato não');
});
prova('Tangleroot', 'eu conjuro uma criatura com o Tangleroot do OPONENTE: o {G} é meu (controle: com o meu, também é meu)', () => {
  const e = cena({ campo: [[1, TG], [0, FO]], mao: [[0, EM], A] }); e.perg = null; M.avancar(e); conj(e, EM); resolveTudo(e);
  igual(reserva(e, 0).G || 0, 1, 'eu conjurei'); igual(reserva(e, 1).G || 0, 0, 'o controlador do Tangleroot não');
  const f = cena({ campo: [[0, TG], [0, FO]], mao: [[0, EM], A] }); f.perg = null; M.avancar(f); conj(f, EM); resolveTudo(f);
  igual(reserva(f, 0).G || 0, 1, 'com o meu: o {G} é meu'); igual(reserva(f, 1).G || 0, 0);
});

// ───────── The Warring Triad: "{T}, Mill a card: Target player adds one mana of any color." (quem = o alvo)
prova('The Warring Triad', '"target player adds": mirando o oponente, o mana é dele e não meu; mirando a mim, é meu', () => {
  const alvo = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : p.tipo === 'escolha' ? 0 : -1;
  const soma = (r: any) => ['W', 'U', 'B', 'R', 'G'].reduce((s, c) => s + (r[c] || 0), 0);
  const e = cena({ campo: [[0, WT]], mao: [A] }); ativa(e, WT); resolveTudo(e, alvo(1));
  igual(soma(reserva(e, 1)), 1, 'o oponente recebeu um mana'); igual(soma(reserva(e, 0)), 0, 'eu não');
  const f = cena({ campo: [[0, WT]], mao: [A] }); ativa(f, WT); resolveTudo(f, alvo(0)); igual(soma(reserva(f, 0)), 1, 'mirando a mim'); igual(soma(reserva(f, 1)), 0);
});
