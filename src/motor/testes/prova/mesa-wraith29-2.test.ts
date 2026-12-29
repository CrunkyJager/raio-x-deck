// src/motor/testes/prova/mesa-wraith29-2.test.ts — WRAITHSEER nuvem 29/12: faltas consertadas pela CAUSA.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena as cenaBase, M, ok, igual, conj, resolveTudo, noCampo, objN, podeConjurar } from './ajuda';
import { pagarSimbolos } from '../../pagar-simbolos';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];

// ── família "mana que não paga genérico" (CR 106.6): op mana com semGenerico; o pacote leva nW… e o pagarSimbolos
// só deixa essa parte pagar símbolo colorido (vale no plano, na reserva e na mana dada ao resolver).
// Jegantha, the Wellspring: {4}{R/G} 5/5 lendária Elemental Elk. "{T}: Add {W}{U}{B}{R}{G}. This mana can't be spent to
// pay generic mana costs." (Companheiro: no Commander ela é o comandante; fora da Mesa.)
const JG = 'Jegantha, the Wellspring';
const comJegantha = (mao: any[], extra: any[] = []) => { const e = cena({ campo: [[0, JG], ...extra], mao: [...mao, A] }); objN(e, 0, JG).doente = false; return e; };
prova(JG, 'é 5/5 lendária Elemental Elk de VM 5', () => {
  const e = comJegantha([]); const o = objN(e, 0, JG); igual([M.poder(e, o), M.resistencia(e, o)], [5, 5]); ok(M.dadoDe(e, o).super.includes('Legendary'));
  ok(M.dadoDe(e, o).sub.includes('Elemental') && M.dadoDe(e, o).sub.includes('Elk')); igual(M.dadoDe(e, o).vm, 5);
});
prova(JG, '{T} paga símbolo colorido: só com ela conjuro Birds of Paradise ({G}) e Counterspell não ({U}{U}: só há um U)', () => {
  const e = comJegantha([[0, 'Birds of Paradise']]); ok(podeConjurar(e, 'Birds of Paradise'), 'Birds com o {G} dela');
  M.avancar(e); conj(e, 'Birds of Paradise'); resolveTudo(e); ok(noCampo(e, 0).includes('Birds of Paradise'), 'Birds entrou'); ok(objN(e, 0, JG).virada, 'Jegantha virou');
  const f = comJegantha([[0, 'Counterspell']]); ok(!podeConjurar(f, 'Counterspell'), 'um U só não paga {U}{U}');
});
prova(JG, 'a mana dela NÃO paga custo genérico: sozinha não conjura Mind Stone ({2}) nem Grizzly Bears ({1}{G})', () => {
  ok(!podeConjurar(comJegantha([[0, 'Mind Stone']]), 'Mind Stone'), 'cinco manas mas nenhuma paga {2}');
  ok(!podeConjurar(comJegantha([[0, 'Grizzly Bears']]), 'Grizzly Bears'), 'o {1} não sai da mana dela');
});
prova(JG, 'com um Wastes para o genérico: Grizzly Bears sai ({G} da Jegantha, {1} do Wastes); sobra W U B R na reserva que ainda não paga genérico', () => {
  const e = comJegantha([[0, 'Grizzly Bears'], [0, 'Mind Stone']], [[0, 'Wastes']]); ok(podeConjurar(e, 'Grizzly Bears'));
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveTudo(e); ok(noCampo(e, 0).includes('Grizzly Bears'), 'Urso entrou');
  const R = e.jogs[0].reserva; igual(['W', 'U', 'B', 'R'].map(c => R[c]), [1, 1, 1, 1], 'sobrou WUBR'); igual(R.G, 0); igual(R.C, 0);
  ok(!M.pagarDaReserva(R, { g: 1 }), 'a sobra não paga {1}'); ok(!podeConjurar(e, 'Mind Stone'), 'Mind Stone ({2}) não sai da sobra');
});
prova(JG, 'controle: mana comum continua pagando genérico (Mind Stone com dois Wastes)', () => {
  const e = cena({ campo: [[0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Mind Stone'], A] }); ok(podeConjurar(e, 'Mind Stone'));
  igual(pagarSimbolos({ W: 0, U: 0, B: 0, R: 0, G: 0, C: 2 }, { cor: [], hib: [], fir: [], dois: [], g: 2, neve: 0 })?.resto.C, 0);
});

// ── família "untap up to N lands" sem "you control" (Cloud of Faeries, Snap, Teferi Hero of Dominaria): qualquer terreno ──
// Snap {1}{U}: "Return target creature to its owner's hand. Untap up to two lands."
const SN = 'Snap';
const doOponente = (e: any) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears')
  : p.tipo !== 'acao' && p.ops.some((o: any) => o.id !== undefined && e.objs[o.id].ctrl === 1) ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].ctrl === 1) : -1;
prova(SN, 'devolve a criatura alvo à mão do dono e "untap up to two lands" alcança terreno do OPONENTE', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [1, 'Grizzly Bears'], [1, 'Forest', { virada: true }]], mao: [[0, SN], A] });
  M.avancar(e); conj(e, SN); resolveTudo(e, doOponente(e)); ok(!noCampo(e, 1).includes('Grizzly Bears'), 'Urso voltou à mão'); ok(!objN(e, 1, 'Forest').virada, 'Floresta do oponente desvirada');
});
prova(SN, 'controle: sem escolher o do oponente desvira os meus (as Ilhas que paguei voltam)', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [1, 'Grizzly Bears']], mao: [[0, SN], A] }); M.avancar(e); conj(e, SN); resolveTudo(e);
  igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].n === 'Island' && e.objs[i].virada).length, 0, 'Ilhas desviradas');
});
