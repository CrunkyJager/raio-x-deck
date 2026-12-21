// src/motor/testes/prova/mesa-wraith21-13.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, naZona, noCampo, objN, conj, resolveTudo, andaAte, ativa, podeConjurar } from './ajuda';
const URSO = 'Grizzly Bears', LB = 'Lightning Bolt';
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const bolt = (e: any, n: string) => { M.avancar(e); conj(e, LB); resolveTudo(e, ou(pega(e, n), sim)); };
const manutencaoMinha = (e: any) => { for (let k = 0; k < 6 && !(e.turno.ativo === 0 && e.turno.passo === 'manutencao'); k++) { andaAte(e, 'compra', sim); andaAte(e, 'manutencao', sim); } M.avancar(e); resolveTudo(e, sim); };

// ── família "volta ao campo com marcador": mover + marcador em 'anterior' (a que acabou de voltar, 400.7) ──
const CS = "Chaos Shrine's Black Crystal";
prova(CS, 'criatura sua (não ficha) morre: exila; na sua manutenção volta ao campo com marcador de finalidade e, se morrer de novo, vai para o exílio (122.1h)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, CS], [0, URSO]], mao: [[0, LB], [0, LB]] });
  bolt(e, URSO); igual([naZona(e, 0, 'exilio'), naZona(e, 0, 'cemiterio')], [[URSO], [LB]], 'morreu e foi exilada');
  manutencaoMinha(e); ok(noCampo(e, 0).includes(URSO), 'voltou'); igual((objN(e, 0, URSO).marc as any).finality, 1, 'marcador de finalidade');
  andaAte(e, 'principal1', sim); bolt(e, URSO); igual([naZona(e, 0, 'exilio'), naZona(e, 0, 'cemiterio').includes(URSO)], [[URSO], false], 'com finalidade: exilada');
});
prova('Patron of the Vein', 'regra: "exile it" no gatilho de morte pega a carta no cemitério; Vampiros seus ganham +1/+1', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Patron of the Vein'], [1, URSO]], mao: [[0, LB]] });
  bolt(e, URSO); igual([naZona(e, 1, 'exilio'), naZona(e, 1, 'cemiterio'), (objN(e, 0, 'Patron of the Vein').marc as any)['+1/+1']], [[URSO], [], 1]);
});
prova('Mari, the Killing Quill', 'criatura do oponente morre: exila com um marcador de acerto (hit)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mari, the Killing Quill'], [1, URSO]], mao: [[0, LB]] });
  bolt(e, URSO); igual(naZona(e, 1, 'exilio'), [URSO]); const o = e.objs[e.jogs[1].zonas.exilio[0]]; igual((o.marc as any).hit, 1, 'marcador de acerto');
});

// ── Chandra −8: "until end of turn, you may cast spells from your hand without paying" (efeitoTemporario custoAlternativo grátis, como o emblema da Tamiyo) ──
const CH = "Chandra, Flame's Catalyst";
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };
prova(CH, '−8: descarta a mão, compra sete e neste turno conjura da mão sem pagar; sem o −8 paga', () => {
  const e = cena({ campo: [[0, CH]], mao: [[0, 'Island']] }); for (let k = 0; k < 9; k++) e.por(0, 'Craterhoof Behemoth', { zona: 'grimorio' });
  leal(e, CH, 8); ativa(e, CH, 1); resolveTudo(e);
  igual([naZona(e, 0, 'cemiterio').includes('Island'), naZona(e, 0, 'mao').length], [true, 7], 'descartou e comprou sete');
  ok(podeConjurar(e, 'Craterhoof Behemoth'), 'sem terreno: conjura de graça'); conj(e, 'Craterhoof Behemoth'); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : -1);
  ok(noCampo(e, 0).includes('Craterhoof Behemoth'), 'entrou'); 
  const f = cena({ campo: [[0, CH]], mao: [[0, 'Craterhoof Behemoth']] }); ok(!podeConjurar(f, 'Craterhoof Behemoth'), 'controle: sem o −8, sem mana não conjura');
});
