// src/motor/testes/prova/mesa-wraith23-6.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { test } from 'vitest';
import { prova, cena, M, ok, igual, respE, naZona, noCampo, opsDe, resolveTudo, objN, terrenos, mais1 } from './ajuda';

// ---------- família: mana com custo de descartar (pilha/manaesc.ts: descartar N fixo é custo com escolha, ação manaEsc) ----------
// Skirge Familiar: "Flying / Discard a card: Add {B}."
test('regra (605.3a, 602.2b): habilidade de mana com "descartar N" é custo com escolha — manaEsc sim, plano automático não; X não', () => {
  const fx = [{ op: 'mana', prod: ['B'], qtd: 1 }];
  ok(M.manaEscSuportada({ deMana: true, custo: { descartar: 2 }, fx } as any), 'descartar 2: manaEsc');
  ok(!M.custoManaOk({ descartar: 1 } as any), 'fora do plano automático (não descarta sem perguntar)');
  ok(!M.manaEscSuportada({ deMana: true, custo: { descartar: 'X' }, fx } as any), "descartar 'X' fica de fora");
});
const SF = 'Skirge Familiar';
const descMana = (e: any) => opsDe(e, 'manaEsc').filter((o: any) => e.objs[o.id].n === SF);
prova('Skirge Familiar', 'Discard a card: Add {B} — descarta uma carta da mão e põe {B} na reserva (sem usar a pilha)', () => {
  const e = cena({ campo: [[0, SF]], mao: [[0, 'Grizzly Bears'], [0, 'Hill Giant']] }); M.avancar(e);
  ok(descMana(e).length > 0, 'a opção de mana aparece');
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === SF); resolveTudo(e, () => 0);
  igual(e.jogs[0].reserva.B, 1, '{B} na reserva'); igual(naZona(e, 0, 'mao').length, 1, 'uma carta saiu da mão');
  igual(naZona(e, 0, 'cemiterio').length, 1, 'foi para o cemitério (descartada)'); igual(e.pilha.length, 0, 'sem pilha (605.3a)');
});
prova('Skirge Familiar', 'controle: mão vazia, não há o que descartar — sem a opção', () => {
  const e = cena({ campo: [[0, SF]] }); M.avancar(e); igual(descMana(e).length, 0);
});

// ---------- família: "a menos que pague" com mana contada (fx anular + aMenosQue.qtd: conta junta 'maior') ----------
// Repulsive Mutation: "Put X +1/+1 counters on target creature you control. Then counter up to one target spell unless its
// controller pays mana equal to the greatest power among creatures you control." O formato já tinha: custo {mana:{x:1}} + qtd.
const RM = 'Repulsive Mutation', CROW = 'Storm Crow', BEARS = 'Grizzly Bears';
const mutacao = (x: number, paga: boolean) => {
  const e = cena({ campo: [[0, BEARS], ...terrenos(x, 0, 'Wastes'), [0, 'Forest'], [0, 'Island']], mao: [[0, RM]] });
  e.por(1, CROW, { zona: 'mao' }); for (let i = 0; i < 5; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CROW) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (s: any) => s.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou o Storm Crow (sobram {3})');
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'));
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RM && (o.x === undefined || o.x === x));
  resolveTudo(e, (p: any) => {
    if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.x === x || o.v === x);
    if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.o !== undefined && [BEARS, CROW].includes(e.objs[o.o].n));
    if (p.tipo === 'aMenosQuePagar') return p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar'));
    return -1;
  });
  return e;
};
prova('Repulsive Mutation', 'X=2: Urso 4/4; o oponente tem {3} e não paga 4 (maior poder) — Storm Crow anulado', () => {
  const e = mutacao(2, true);
  igual(mais1(objN(e, 0, BEARS)), 2, 'dois +1/+1'); ok(!noCampo(e, 1).includes(CROW), 'não entrou'); ok(naZona(e, 1, 'cemiterio').includes(CROW), 'anulado');
});
prova('Repulsive Mutation', 'controle: X=1, Urso 3/3: com {3} o oponente paga e o Storm Crow entra', () => {
  const e = mutacao(1, true); igual(mais1(objN(e, 0, BEARS)), 1); ok(noCampo(e, 1).includes(CROW), 'pagou 3 e entrou');
});
