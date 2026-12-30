// src/motor/testes/prova/mesa-wraith30-20.test.ts — reprovadas consertadas no ramo wraith30-20 (WRAITHSEER nuvem 30/12).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena, M, ok, igual, resolveTudo, objN, conj } from './ajuda';
const A: any = [0, 'Ornithopter'];
const T = (n: number, t: string): any[] => Array.from({ length: n }, () => [0, t]);
const vida = (e: any, j: number) => e.jogs[j].vida;
const IU = 'Invasion of Ulgrotha', SA = 'Serra Angel', SW = 'Swamp', WA = 'Wastes';
/** pergunta de alvo do gatilho de entrada da Ulgrotha (a Batalha já está no campo quando o gatilho vai para a pilha) */
const alvosDaEntrada = (e: any) => { e.perg = null; M.avancar(e); conj(e, IU); ok(e.perg && e.perg.tipo === 'alvo', 'perguntou o alvo'); return e.perg.ops as any[]; };

// Oracle: "When this Siege enters, it deals 3 damage to any other target and you gain 3 life."
prova('Invasion of Ulgrotha', '"any other target": a própria Batalha (já no campo) não está entre os alvos; jogadores, a criatura do oponente e uma OUTRA Invasion of Ulgrotha estão', () => {
  const e = cena({ campo: [[0, SW], ...T(4, WA), [1, SA], [1, IU, { obj: { marc: { defense: 5 }, protetor: 0 } }]], mao: [[0, IU], A] });
  const ops = alvosDaEntrada(e), outra = objN(e, 1, IU);
  ok(!ops.some(o => o.o !== undefined && e.objs[o.o].n === IU && e.objs[o.o].ctrl === 0), 'não mira a si mesma');
  ok(ops.some(o => o.o === outra.id), 'a outra Batalha de mesmo nome é alvo legal');
  ok(ops.some(o => o.jog === 0) && ops.some(o => o.jog === 1), 'jogadores');
  ok(ops.some(o => o.o !== undefined && e.objs[o.o].n === SA), 'a Serra Angel do oponente');
});
prova('Invasion of Ulgrotha', 'controle: mirando a outra Batalha, ela perde 3 de defesa (5 → 2) e eu ganho 3; a minha segue com defesa 5', () => {
  const e = cena({ campo: [[0, SW], ...T(4, WA), [1, IU, { obj: { marc: { defense: 5 }, protetor: 0 } }]], mao: [[0, IU], A] });
  const outra = objN(e, 1, IU); const ops = alvosDaEntrada(e); M.responder(e, ops.findIndex(o => o.o === outra.id)); resolveTudo(e);
  igual(outra.marc.defense, 2, 'a outra perdeu 3'); igual(vida(e, 0), 43, '+3 de vida'); igual(objN(e, 0, IU).marc.defense, 5, 'a minha intacta');
});
prova('Invasion of Ulgrotha', 'sem outro alvo além de jogadores (mesa vazia), o gatilho ainda acha alvo: mira o oponente (40 → 37) e eu ganho 3', () => {
  const e = cena({ campo: [[0, SW], ...T(4, WA)], mao: [[0, IU], A] }); const ops = alvosDaEntrada(e);
  ok(ops.every(o => o.o === undefined || e.objs[o.o].n !== IU), 'nunca a própria'); M.responder(e, ops.findIndex(o => o.jog === 1)); resolveTudo(e);
  igual(vida(e, 1), 37); igual(vida(e, 0), 43);
});
