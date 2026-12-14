// src/motor/pilha/xAlvo.ts — X anunciado ao ativar (602.2b → 601.2b) quando o alvo depende dele ("target … with mana
// value X"): só vale o X que deixa alvo legal. −X de planeswalker (Sorin, Vengeful Bloodlord), {X} na mana (Bronzebeak
// Foragers, The Mycosynth Gardens) e "Pay X {E}" (Chthonian Nightmare, custo energia 'X').
import { M, type Alvo, type Dado, type Estado, type Obj } from '../nucleo';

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
