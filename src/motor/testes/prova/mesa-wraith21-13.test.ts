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

// ── família "redução de custo com prazo" (efeitoTemporario com estática reduzCusto: lida em mana.ts reducoes, do e.efTemp) ──
const WK = 'Will Kenrith', DV = 'Divination';
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
prova(WK, 'regra: redução com prazo vale só para quem recebeu e só para os tipos dela; o prazo é o próximo turno de quem ativou', () => {
  const e = cena({ campo: [[0, WK], [0, 'Island']], mao: [[0, DV], [0, 'Grizzly Bears']] }); for (let k = 0; k < 4; k++) e.por(0, 'Island', { zona: 'grimorio' });
  ok(!podeConjurar(e, DV), 'controle: com uma Island não conjura Divination');
  leal(e, WK, 4); ativa(e, WK, 1); resolveTudo(e, alvoJ(0));
  igual(naZona(e, 0, 'mao').length, 4, 'comprou duas'); ok(podeConjurar(e, DV), 'feitiço custa {2} a menos'); ok(!podeConjurar(e, 'Grizzly Bears'), 'criatura não');
  const f = cena({ campo: [[0, WK], [1, 'Island']], mao: [[1, DV]] }); for (let k = 0; k < 4; k++) f.por(1, 'Island', { zona: 'grimorio' });
  leal(f, WK, 4); ativa(f, WK, 1); resolveTudo(f, alvoJ(1)); ok((f.efTemp || []).some((t: any) => t.ctrl === 1 && t.fim === 0), 'do oponente alvo, até o próximo turno do Will');
});
prova(WK, '−8: o jogador alvo ganha um emblema que copia cada instantânea ou feitiço que ele conjura', () => {
  const e = cena({ campo: [[0, WK], [0, 'Mountain']], mao: [[0, LB]] }); const v = e.jogs[1].vida;
  leal(e, WK, 8); ativa(e, WK, 2); resolveTudo(e, alvoJ(0)); M.avancar(e); conj(e, LB); resolveTudo(e, ou(alvoJ(1), sim));
  igual(v - e.jogs[1].vida, 6, 'Bolt e a cópia');
});

// ── Caso: "To solve — five colors among permanents you control" (gatilho na etapa final + conta cores diferentes, peças que já existiam) ──
const CP = 'Case of the Shattered Pact', CINCO = ['Serra Angel', 'Merfolk Looter', 'Vampire Nighthawk', 'Hill Giant', 'Llanowar Elves'];
for (const n of [5, 4]) prova(CP, `${n} cores entre as suas permanentes: na sua etapa final ${n === 5 ? 'resolve' : 'não resolve'}`, () => {
  const e = cena({ campo: [[0, CP], ...CINCO.slice(0, n).map(c => [0, c])] }); const o = objN(e, 0, CP);
  andaAte(e, 'final', sim); M.avancar(e); resolveTudo(e, sim); igual(o.solved === o.ts, n === 5);
});
