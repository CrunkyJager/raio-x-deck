// src/motor/testes/prova/mesa-wraith29-11.test.ts — WRAITHSEER nuvem 29/12: faltas consertadas pela CAUSA (ramo wraith29-11).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena as cenaBase, M, ok, igual, conj, resolveTudo, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];

// ── família "mana que não se perde ao esvaziar" (106.4/500.4, est manaFica): a sobra vira incolor/da cor sem descontar a que já fica ──
// Horizon Stone {5} Artifact: "If you would lose unspent mana, that mana becomes colorless instead."
const reserva = (e: any, j: number, m: any) => { e.jogs[j].reserva = { ...M.zeroMana(), ...m }; };
prova('Horizon Stone', 'regra: a incolor que já está na reserva e a colorida que sairia somam ({C}{C}{C}{U}{U} → {C}x5)', () => {
  const e = cena({ campo: [[0, 'Horizon Stone']] }); reserva(e, 0, { C: 3, U: 2 }); M.esvaziarReservas(e); igual(e.jogs[0].reserva.C, 5); igual(e.jogs[0].reserva.U, 0);
  const f = cena({ campo: [[0, 'Horizon Stone']] }); reserva(f, 0, { C: 1, W: 1, B: 1, R: 1, G: 1 }); M.esvaziarReservas(f); igual(f.jogs[0].reserva.C, 5, 'WUBRG+C');
});
prova('Kruphix, God of Horizons', 'mesma regra: {C}{C} + {G}{R} → {C}x4', () => {
  const e = cena({ campo: [[0, 'Kruphix, God of Horizons']] }); reserva(e, 0, { C: 2, G: 1, R: 1 }); M.esvaziarReservas(e); igual(e.jogs[0].reserva.C, 4); igual(e.jogs[0].reserva.G, 0);
});
prova('Omnath, Locus of the Void', 'mesma regra: {C} + {B}{B} → {C}x3', () => {
  const e = cena({ campo: [[0, 'Omnath, Locus of the Void']] }); reserva(e, 0, { C: 1, B: 2 }); M.esvaziarReservas(e); igual(e.jogs[0].reserva.C, 3);
});
prova('Ozai, the Phoenix King', 'viraCor: {R}{R} já na reserva + {U}{G} que sairiam → {R}x4', () => {
  const e = cena({ campo: [[0, 'Ozai, the Phoenix King']] }); reserva(e, 0, { R: 2, U: 1, G: 1 }); M.esvaziarReservas(e); igual(e.jogs[0].reserva.R, 4); igual(e.jogs[0].reserva.U, 0);
});
prova('Horizon Stone', 'controle: com Omnath, Locus of Mana a verde fica verde e só a outra vira incolor ({G}{G}{U}{C} → {G}{G} + {C}{C})', () => {
  const e = cena({ campo: [[0, 'Horizon Stone'], [0, 'Omnath, Locus of Mana']] }); reserva(e, 0, { G: 2, U: 1, C: 1 }); M.esvaziarReservas(e);
  igual(e.jogs[0].reserva.G, 2); igual(e.jogs[0].reserva.C, 2); igual(e.jogs[0].reserva.U, 0);
});