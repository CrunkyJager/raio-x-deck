// src/motor/pilha/xAlvo.ts — X anunciado ao ativar (602.2b → 601.2b) quando o alvo depende dele ("target … with mana
// value X"): só vale o X que deixa alvo legal. −X de planeswalker (Sorin, Vengeful Bloodlord), {X} na mana (Bronzebeak
// Foragers, The Mycosynth Gardens) e "Pay X {E}" (Chthonian Nightmare, custo energia 'X').
import { M, type Alvo, type Dado, type Estado, type Obj } from '../nucleo';
import { candDesc, candSac, maxX } from './custos';
import { tetoXAlvos, xPorSac } from './escolher';

/** dos X da lista, os que deixam alvo legal em cada alvo exigido */
M.filtrarXViaveis = (e: Estado, j: number, o: Obj, a: Dado, vs: number[]): number[] => vs.filter(v => (a.alvos || []).every((alvo: Alvo) => {
  const min = alvo.min === 'X' ? v : alvo.min ?? 1;
  return alvo.modo !== undefined || min <= 0 || M.temAlvos(e, alvo, { voce: j, este: o.id, x: v }, min);
}));
/** o alvo da habilidade depende do X anunciado (filtro com 'X') */
M.alvoDependeDeX = (a: Dado) => JSON.stringify(a.alvos || []).includes('"X"');
/** os X possíveis do −X: de 0 à lealdade, só os que deixam alvo legal */
M.listarXLealdade = (e: Estado, j: number, o: Obj, a: Dado): number[] =>
  M.filtrarXViaveis(e, j, o, a, Array.from({ length: (o.marc.loyalty || 0) + 1 }, (_, v) => v));
/** viabilidade (podeAtivar): os X com alvo de uma habilidade de {X} ou X {E} cujo alvo depende do X; null = não é o caso */
M.listarXAlvo = (e: Estado, j: number, o: Obj, a: Dado): number[] | null => {
  const porEnergia = a.custo.energia === 'X';
  if (!(porEnergia || (a.custo.mana && a.custo.mana.x)) || !M.alvoDependeDeX(a)) return null;
  const teto = porEnergia ? (e.jogs[j].marc || {}).energy || 0 : 30, min = a.xMin || 0;
  return M.filtrarXViaveis(e, j, o, a, Array.from({ length: Math.max(0, teto - min + 1) }, (_, v) => v + min));
};
/** ao ativar: as opções de X ({X} na mana, X {E} ou "Sacrifice X"), do maior ao menor; com alvo que depende do X, só os X com alvo
 *  (Bronzebeak Foragers). O teto do {X} conta a mana que paga ESTA habilidade ("only to activate abilities": Boommobile, Enigma Jewel) */
M.opsXAtivar = (e: Estado, j: number, o: Obj, a: Dado, mana: any, ex: number[], porMana: boolean, porEn: boolean) => {
  const c = a.custo, ctx = { voce: j, este: o.id }, porDesc = !porMana && !porEn && c.descartar === 'X';
  const porVir = !porMana && !porEn && !porDesc && M.virarXCusto(c);   // "Tap X untapped artifacts" (Secluded Starforge)
  const mn = (porMana ? a.xMin : porEn || porDesc || porVir ? 0 : c.sacrificar.xMin) || 0;
  const mx = porMana ? tetoXAlvos(e, a, ctx, maxX(e, j, mana, ex, { ...o, hab: { fonte: o.id } } as any)) : porEn ? (e.jogs[j].marc || {}).energy || 0
    : porDesc ? candDesc(e, j, null).length : porVir ? M.candVir(e, j, c, o.id).length
    : xPorSac(e, a, ctx, candSac(e, j, c, o.id).length);   // "Discard X cards" (Gix): de 0 à mão
  let vs = Array.from({ length: Math.max(0, mx - mn + 1) }, (_, v) => v + mn);
  if ((porMana || porEn) && M.alvoDependeDeX(a)) vs = M.filtrarXViaveis(e, j, o, a, vs);
  return vs.map(v => ({ a: 'x', v })).reverse();
};
/** "Tap X untapped artifacts you control" (Secluded Starforge): virarOutros qtd 'X', anunciado como o X (601.2b via 602.2b) */
M.virarXCusto = (c: any) => !!(c && c.virarOutros && c.virarOutros.qtd === 'X');
/** o custo com o X anunciado: "Sacrifice X" (Ruthless Technomancer) e "Discard X cards" (Gix, Yawgmoth Praetor) */
M.custoComX = (c: any, x: number) => c.sacrificar && c.sacrificar.qtd === 'X' ? { ...c, sacrificar: { ...c.sacrificar, qtd: x } }
  : M.virarXCusto(c) ? (x ? { ...c, virarOutros: { ...c.virarOutros, qtd: x } } : (({ virarOutros, ...r }) => r)(c))
  : c.descartar === 'X' ? (x ? { ...c, descartar: x } : (({ descartar, ...r }) => r)(c)) : c;
