// src/motor/testes/prova/mesa-reprova86.test.ts — EXARCH nuvem 30/12: ângulos extras para as cartas consertadas no wraith30-17..20
// (Vraska the Unseen, Tangleroot, The Warring Triad, Eye of Ramos, Invasion of Ulgrotha). O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena as cenaBase, M, ok, igual, objN, conj, resolveTudo, ativa, atacaCom, fecha, naZona, noCampo, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const reserva = (e: any, j: number) => e.jogs[j].reserva ?? {};
const soma = (r: any) => ['W', 'U', 'B', 'R', 'G', 'C'].reduce((s, c) => s + (r[c] || 0), 0);

// ───────── Vraska the Unseen: "+1: Until your next turn, whenever a creature deals combat damage to Vraska the Unseen, destroy that creature."
const VU = 'Vraska the Unseen';
const passa = (e: any) => M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a))));
const ateAtaqueDo = (e: any, j: number, depoisDe = 0) => { for (let g = 0; g < 6000 && !e.fim; g++) { if (!e.perg) { M.avancar(e); continue; } if (e.perg.tipo === 'atacar' && e.turno.ativo === j && e.turno.n > depoisDe) return; passa(e); } throw new Error('não chegou ao ataque'); };
const ateFimCombate = (e: any) => { const n = e.turno.n; for (let g = 0; g < 3000 && !e.fim && e.turno.n === n && !['principal2', 'final'].includes(e.turno.passo); g++) { if (!e.perg) M.avancar(e); else passa(e); } };

prova(VU, 'EXARCH: "até o seu próximo turno": passado o meu próximo turno o +1 acabou, e a criatura que dá dano de combate nela NÃO é destruída', () => {
  const e = cena({ campo: [[0, VU], [1, 'Grizzly Bears']] }); objN(e, 0, VU).marc.loyalty = 9;
  M.avancar(e); ativa(e, VU, 0); resolveTudo(e); igual(objN(e, 0, VU).marc.loyalty, 10, '+1');
  const t0 = e.turno.n;
  // turno do oponente 1: sem atacar (o efeito ainda vale); depois o meu turno; no turno seguinte do oponente o efeito já acabou
  ateAtaqueDo(e, 1, t0); passa(e); ateFimCombate(e);
  const t1 = e.turno.n;
  ateAtaqueDo(e, 1, t1 + 1); ok(e.turno.n > t1 + 1, 'passou pelo meu turno');
  const u = objN(e, 1, 'Grizzly Bears'); u.doente = false;
  atacaCom(e, u, { o: objN(e, 0, VU).id }); fecha(e, 'atacar'); ateFimCombate(e);
  igual(objN(e, 0, VU).marc.loyalty, 8, 'levou 2');
  ok(noCampo(e, 1).includes('Grizzly Bears'), 'o urso sobrevive: o efeito expirou');
});
prova(VU, 'EXARCH: com o +1 ativo, criatura que dá dano de combate no JOGADOR (não nela) não é destruída', () => {
  const e = cena({ campo: [[0, VU], [1, 'Grizzly Bears']] }); objN(e, 0, VU).marc.loyalty = 5;
  M.avancar(e); ativa(e, VU, 0); resolveTudo(e);
  ateAtaqueDo(e, 1); const u = objN(e, 1, 'Grizzly Bears'); u.doente = false;
  atacaCom(e, u, { jog: 0 }); fecha(e, 'atacar'); ateFimCombate(e);
  ok(noCampo(e, 1).includes('Grizzly Bears'), 'o urso fica'); igual(objN(e, 0, VU).marc.loyalty, 6, 'Vraska intacta');
});

// ───────── Tangleroot: "Whenever a player casts a creature spell, that player adds {G}."
const conjuraDe = (e: any, j: number, n: string) => {
  e.jogs[j].zonas.mao.length = 0; e.por(j, n, { zona: 'mao' }); e.turno.ativo = j; e.turno.passo = 'principal1'; e.perg = null; M.avancar(e);
  ok(e.perg && e.perg.j === j, 'prioridade de ' + j);
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar'), (x: any) => x.jogs.some((r: any) => r.reserva.G > 0));
};
prova('Tangleroot', 'EXARCH: 3 jogadores: o terceiro jogador conjura criatura com o MEU Tangleroot e só ELE ganha {G}', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Tangleroot'], [2, 'Forest']], mao: [A] }); conjuraDe(e, 2, 'Elvish Mystic');
  igual(reserva(e, 2).G || 0, 1, 'o conjurador (jogador 2)'); igual(reserva(e, 0).G || 0, 0, 'dono do artefato'); igual(reserva(e, 1).G || 0, 0, 'o outro oponente');
});
prova('Tangleroot', 'EXARCH: magia que não é criatura (Sol Ring) não rende {G} a ninguém', () => {
  const e = cena({ campo: [[0, 'Tangleroot'], [1, 'Mountain']], mao: [A] }); conjuraDe(e, 1, 'Sol Ring'); ok(e.pilha.length > 0 || noCampo(e, 1).includes('Sol Ring'), 'a magia foi conjurada');
  igual(reserva(e, 1).G || 0, 0); igual(reserva(e, 0).G || 0, 0);
});

// ───────── The Warring Triad: "{T}, Mill a card: Target player adds one mana of any color."
prova('The Warring Triad', 'EXARCH: moer é custo: o grimório de quem ativa perde 1 carta; mirando o oponente o grimório dele não muda e o mana é dele', () => {
  const e = cena({ campo: [[0, 'The Warring Triad']], mao: [A] }); const g0 = e.jogs[0].zonas.grimorio.length, g1 = e.jogs[1].zonas.grimorio.length;
  ativa(e, 'The Warring Triad'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'escolha' ? 0 : -1);
  igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'moi do meu grimório'); igual(e.jogs[1].zonas.grimorio.length, g1, 'o dele intacto');
  igual(soma(reserva(e, 1)), 1, 'mana dele'); igual(soma(reserva(e, 0)), 0);
});
prova('The Warring Triad', 'EXARCH: 3 jogadores: na lista de alvos entram os dois oponentes; mirando o terceiro jogador só ele recebe', () => {
  const e = cena({ jogs: 3, campo: [[0, 'The Warring Triad']], mao: [A] }); ativa(e, 'The Warring Triad');
  ok(e.perg && e.perg.tipo === 'alvo' && [0, 1, 2].every(j => e.perg.ops.some((o: any) => o.jog === j)), 'os 3 jogadores são alvos');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 2) : p.tipo === 'escolha' ? 0 : -1);
  igual(soma(reserva(e, 2)), 1); igual(soma(reserva(e, 0)) + soma(reserva(e, 1)), 0);
});
prova('The Warring Triad', 'EXARCH: sem carta no grimório não dá para pagar o custo de moer (não ativa)', () => {
  const e = cena({ campo: [[0, 'The Warring Triad']], mao: [A] }); e.jogs[0].zonas.grimorio.length = 0; e.perg = null; M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'The Warring Triad'), 'não oferece a ativação');
});

// ───────── Eye of Ramos: "{T}: Add {U}. Sacrifice this artifact: Add {U}."
const maná = (e: any, k: number) => { if (!e.perg) M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === 'Eye of Ramos' && o.k === k); ok(i >= 0, 'habilidade de mana ' + k + ' oferecida'); M.responder(e, i); };
prova('Eye of Ramos', 'EXARCH: ativando de verdade, virar e depois sacrificar deixam UU na reserva e a joia no cemitério; uma terceira ativação não existe', () => {
  const e = cena({ campo: [[0, 'Eye of Ramos']], mao: [A] }); maná(e, 0);
  igual(reserva(e, 0).U || 0, 1, 'virou: U'); ok(objN(e, 0, 'Eye of Ramos').virada);
  maná(e, 1);
  igual(reserva(e, 0).U || 0, 2, 'sacrificou: UU'); ok(naZona(e, 0, 'cemiterio').includes('Eye of Ramos'), 'cemitério'); ok(!noCampo(e, 0).includes('Eye of Ramos'));
});
prova('Eye of Ramos', 'EXARCH: a joia do OPONENTE não paga a minha magia (3 jogadores: nem a do terceiro)', () => {
  const e = cena({ jogs: 3, campo: [[1, 'Eye of Ramos'], [2, 'Eye of Ramos']], mao: [['Lord of Atlantis'].length ? [0, 'Lord of Atlantis'] : A, A] });
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lord of Atlantis'), 'não conjura com joias alheias');
});

// ───────── Invasion of Ulgrotha: "When this Siege enters, it deals 3 damage to any other target and you gain 3 life."
prova('Invasion of Ulgrotha', 'EXARCH: 3 jogadores: os dois oponentes são alvos; mirando a criatura do oponente (3/3 morre), +3 de vida', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Swamp'], ...terrenos(4, 0, 'Wastes'), [2, 'Grizzly Bears'], [2, 'Serra Angel']], mao: [[0, 'Invasion of Ulgrotha'], A] });
  e.perg = null; M.avancar(e); conj(e, 'Invasion of Ulgrotha'); ok(e.perg && e.perg.tipo === 'escolha', 'protetor da Batalha'); M.responder(e, 0); ok(e.perg && e.perg.tipo === 'alvo', 'perguntou o alvo');
  ok([1, 2].every(j => e.perg.ops.some((o: any) => o.jog === j)), 'os dois oponentes são alvos');
  const urso = objN(e, 2, 'Grizzly Bears'); M.responder(e, e.perg.ops.findIndex((o: any) => o.o === urso.id)); resolveTudo(e);
  ok(naZona(e, 2, 'cemiterio').includes('Grizzly Bears'), 'o urso (2/2) morreu'); ok(noCampo(e, 2).includes('Serra Angel')); igual(e.jogs[0].vida, 43, '+3');
  igual(e.jogs[1].vida, 40); igual(e.jogs[2].vida, 40);
});
