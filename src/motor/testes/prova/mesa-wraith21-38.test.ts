// src/motor/testes/prova/mesa-wraith21-38.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, resolveTudo, respE, naZona, andaAte } from './ajuda';

// ── família "Will of the council" (votar com vence 'mais': só o mais votado vale; votoEm: voto num objeto, sem mirar) ──
const CJ = "Council's Judgment", CP = 'Coercive Portal';
const votaEm = (e: any, nomes: string[]) => (p: any) => p.tipo !== 'voto' || !nomes[p.j] ? -1 : p.ops.findIndex((o: any) => e.objs[o.id].n === nomes[p.j]);
const julga = (jogs: number, campo: any[], nomes: string[]) => {
  const e = cena({ jogs, campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], ...campo], mao: [[0, CJ]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CJ); resolveTudo(e, votaEm(e, nomes)); return e;
};
prova(CJ, '3 jogadores: 2 votos no Hill Giant, 1 no Urso — exila só o Giant (não mira: nem pergunta alvo)', () => {
  const e = julga(3, [[1, 'Hill Giant'], [2, 'Grizzly Bears'], [0, 'Llanowar Elves']], ['Hill Giant', 'Grizzly Bears', 'Hill Giant']);
  ok(naZona(e, 1, 'exilio').includes('Hill Giant')); ok(e.campo.some((id: number) => e.objs[id].n === 'Grizzly Bears'), 'Urso fica');
});
prova(CJ, 'empate 1 a 1 a 1: exila as três mais votadas; terreno e permanente sua não entram no voto', () => {
  const e = julga(3, [[1, 'Hill Giant'], [2, 'Grizzly Bears'], [1, 'Llanowar Elves'], [0, 'Wall of Omens']], ['Hill Giant', 'Grizzly Bears', 'Llanowar Elves']);
  igual([...naZona(e, 1, 'exilio'), ...naZona(e, 2, 'exilio')].sort(), ['Grizzly Bears', 'Hill Giant', 'Llanowar Elves']);
  ok(e.campo.some((id: number) => e.objs[id].n === 'Wall of Omens'), 'a sua fica');
});
prova(CJ, 'IA: cada um vota no que vale mais e não é dele', () => {
  const e = julga(2, [[1, 'Hill Giant'], [1, 'Llanowar Elves']], []);
  ok(naZona(e, 1, 'exilio').includes('Hill Giant'));
});
const portal = (resp: (p: any) => number) => {
  const e = cena({ campo: [[0, CP], [1, 'Hill Giant'], [0, 'Forest']], passo: 'desvirar' }); const n0 = e.jogs[0].zonas.mao.length;
  andaAte(e, 'compra', resp); igual(e.turno.ativo, 0); return { e, comprou: e.jogs[0].zonas.mao.length - n0 };
};
prova(CP, 'empate (1 a 1): homenagem — compra 1, nada é destruído', () => {
  const { e, comprou } = portal((p: any) => p.tipo === 'voto' ? p.ops.findIndex((o: any) => o.nome === (p.j === 0 ? 'carnificina' : 'homenagem')) : -1);
  igual(comprou, 1, 'comprou 1 (homenagem)'); ok(e.campo.some((id: number) => e.objs[id].n === 'Hill Giant')); ok(e.campo.some((id: number) => e.objs[id].n === CP));
});
prova(CP, 'carnificina com mais votos: sacrifica o Portal e destrói toda permanente não terreno', () => {
  const { e, comprou } = portal((p: any) => p.tipo === 'voto' ? p.ops.findIndex((o: any) => o.nome === 'carnificina') : -1);
  igual(comprou, 0, 'não compra'); ok(!e.campo.some((id: number) => e.objs[id].n === 'Hill Giant' || e.objs[id].n === CP)); ok(e.campo.some((id: number) => e.objs[id].n === 'Forest'));
});
prova('regra: votar sem vence (Council\'s dilemma) continua valendo cada voto', 'controle: Tivit ainda passa pelo ok do op', () => {
  ok(M.fxSuportado([{ op: 'votar', votos: ['a', 'b'], modos: [[{ op: 'comprar', quem: 'voce', qtd: 1 }], [{ op: 'comprar', quem: 'voce', qtd: 1 }]] }], { topo: false }));
  ok(!M.fxSuportado([{ op: 'votar', votos: ['a', 'b'], empate: 0, modos: [[{ op: 'comprar', quem: 'voce', qtd: 1 }], [{ op: 'comprar', quem: 'voce', qtd: 1 }]] }], { topo: false }), 'empate sem vence: inválido');
});
