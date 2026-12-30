// src/motor/testes/prova/mesa-wraith30-2.test.ts — WRAITHSEER nuvem 30/12: reprovada do lote 138 consertada pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, ativa, resolveTudo, objN } from './ajuda';
import { separarSubtipos } from '../../../analise/subtipos';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const TC = 'Trenzalore Clocktower', DOC = 'The Second Doctor', MST = 'The Master, Multiplied', IS = 'Island', WA = 'Wastes';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const relogio = (marc: number, outros: any[]) => cena({ campo: [[0, TC, { obj: { marc: { time: marc } } }], ...outros, [0, IS], [0, WA]], mao: [A, [0, 'Grizzly Bears']] });

// ── família: subtipo de duas palavras (CR 205.3m: "Time Lord" é UM tipo de criatura) ──
// Regra genérica: a linha de tipo "Creature — Time Lord Doctor" tem dois subtipos (Time Lord, Doctor), não três; "Lord" sozinho continua um subtipo.
prova('The Second Doctor', 'regra CR 205.3m: subtipo composto fica inteiro — banco e leitor da linha de tipo dão Time Lord + Doctor; "Human Lord" segue Human + Lord', () => {
  const e = cena({ campo: [[0, DOC], [0, MST]], mao: [A] });
  igual(M.dadoDe(e, objN(e, 0, DOC)).sub, ['Time Lord', 'Doctor']); igual(M.dadoDe(e, objN(e, 0, MST)).sub, ['Time Lord', 'Rogue']);
  igual(separarSubtipos('Time Lord Doctor'), ['Time Lord', 'Doctor']); igual(separarSubtipos('Human Lord'), ['Human', 'Lord']); igual(separarSubtipos('Lord Time'), ['Lord', 'Time']);
});
// Trenzalore Clocktower: {T}: {U} e um marcador de tempo; {1}{U},{T}, remova doze marcadores de tempo e exile-o: embaralhe cemitério e mão no grimório, compre sete. Só se você controla um Time Lord.
prova('Trenzalore Clocktower', 'com 12 marcadores e The Second Doctor: {1}{U},{T} remove os doze e exila — mão e cemitério voltam ao grimório e compro sete', () => {
  const e = relogio(12, [[0, DOC]]); e.por(0, 'Hill Giant', { zona: 'cemiterio' }); const total = grim(e) + mao(e) + naZona(e, 0, 'cemiterio').length;
  ok(ofertaAtiv(e, TC), 'oferecido'); ativa(e, TC, 0); resolveTudo(e);
  ok(!noCampo(e, 0).includes(TC), 'saiu do campo'); ok(naZona(e, 0, 'exilio').includes(TC), 'exilado'); igual(mao(e), 7); igual(naZona(e, 0, 'cemiterio').length, 0); igual(grim(e) + mao(e), total, 'cartas conservadas');
});
prova('Trenzalore Clocktower', 'The Master, Multiplied também é Time Lord: habilidade oferecida', () => {
  ok(ofertaAtiv(relogio(12, [[0, MST]]), TC));
});
prova('Trenzalore Clocktower', 'sem Time Lord (só Grizzly Bears), Time Lord do oponente ou só 11 marcadores: não é oferecida', () => {
  ok(!ofertaAtiv(relogio(12, [[0, 'Grizzly Bears']]), TC), 'sem Time Lord');
  ok(!ofertaAtiv(relogio(12, [[1, DOC]]), TC), 'Time Lord dele não conta');
  ok(!ofertaAtiv(relogio(11, [[0, DOC]]), TC), '11 marcadores');
});
