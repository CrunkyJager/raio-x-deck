// src/motor/testes/prova/mesa-wraith29-10.test.ts — WRAITHSEER nuvem 29/12: faltas consertadas pela CAUSA (ramo wraith29-10).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, terrenos, naZona, noCampo, objN, conj, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', A: any = [0, 'Ornithopter'];
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };

// ── família "um alvo para cada jogador" (alvos porJogador com max = teto POR jogador) ──
// Demonic Junker: "When this Vehicle enters, for each player, destroy up to one target creature that player controls. If a creature you controlled was destroyed this way, put two +1/+1 counters on this Vehicle."
const DJ = 'Demonic Junker';
const cenaDJ = (campo: any[]) => cena({ campo: [...terrenos(7, 0, 'Swamp'), ...campo], mao: [[0, DJ], A] });
const alvos = (e: any, nomes: string[]) => (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && nomes.includes(e.objs[o.o].n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
prova('Demonic Junker', 'ao entrar destrói uma criatura de CADA jogador (a minha Hill Giant e a Serra Angel do oponente): dois marcadores +1/+1; os Ursos ficam', () => {
  const e = cenaDJ([[0, GB], [0, HG], [1, SA], [1, GB]]); joga(e, DJ, alvos(e, [HG, SA]));
  ok(naZona(e, 0, 'cemiterio').includes(HG) && naZona(e, 1, 'cemiterio').includes(SA), 'as duas destruídas'); ok(noCampo(e, 0).includes(GB) && noCampo(e, 1).includes(GB), 'uma por jogador');
  igual(mais1(objN(e, 0, DJ)), 2, 'minha foi destruída: +2');
});
prova('Demonic Junker', 'controle: nunca duas criaturas do mesmo jogador (pedindo as duas do oponente só uma morre); destruindo só a do oponente, sem marcadores', () => {
  const e = cenaDJ([[1, SA], [1, HG]]); joga(e, DJ, alvos(e, [SA, HG]));
  igual(naZona(e, 1, 'cemiterio').filter((n: string) => n === SA || n === HG).length, 1, 'só uma do oponente'); igual(mais1(objN(e, 0, DJ)), 0, 'nenhuma minha: sem marcadores');
});
