// src/motor/testes/prova/mesa-wraith23-4.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, objN, opsDe, terrenos } from './ajuda';

// ---------- família: ativação de lealdade a mais no turno (fx lealdadeExtra; o limite de 606.3 soma em M.lealPode) ----------
// "{4}, {T}: For each planeswalker you control, you may activate one of its loyalty abilities once this turn as though none of
// its loyalty abilities have been activated this turn."
const ajaniPode = (e: any) => opsDe(e, 'ativar').some((o: any) => e.objs[o.id].n === 'Ajani Goldmane');
const veu = (usaVeu: boolean) => {
  const e = cena({ campo: [[0, 'The Chain Veil'], [0, 'Ajani Goldmane'], ...terrenos(4, 0, 'Plains') as [number, string][]] });
  objN(e, 0, 'Ajani Goldmane').marc.loyalty = 4; M.avancar(e);
  ativa(e, 'Ajani Goldmane', 0); resolveTudo(e);
  if (usaVeu) { ativa(e, 'The Chain Veil', 0); resolveTudo(e); }
  if (!e.perg) M.avancar(e);
  return e;
};
prova('The Chain Veil', '{4},{T}: depois do +1 do Ajani, ele pode ativar lealdade de novo neste turno', () => {
  const e = veu(true); ok(ajaniPode(e), 'segunda ativação oferecida');
  ativa(e, 'Ajani Goldmane', 0); resolveTudo(e); igual(e.jogs[0].vida, 44, '40 + 2 + 2');
  if (!e.perg) M.avancar(e); ok(!ajaniPode(e), 'a terceira não');
});
prova('The Chain Veil', 'controle: sem ativar o Véu, uma só por turno', () => { ok(!ajaniPode(veu(false)), 'não oferece a segunda'); });
prova('regra 606.3', 'lealdadeExtra: +1 ativação só no turno em que resolveu', () => {
  const e = cena({ campo: [[0, 'Ajani Goldmane']] }); const a = objN(e, 0, 'Ajani Goldmane');
  a.lealTurno = e.turno.n; a.lealN = 1; ok(!M.lealPode(e, a, 0), 'já usou');
  (a as any).lealExtra = { t: e.turno.n, n: 1 }; ok(M.lealPode(e, a, 0), 'com a extra');
  (a as any).lealExtra = { t: e.turno.n - 1, n: 1 }; ok(!M.lealPode(e, a, 0), 'extra de outro turno não vale');
});
