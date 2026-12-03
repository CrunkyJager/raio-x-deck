// src/motor/ia/avaliar.ts — a nota da posição (T09, saiu de src/mesa/analise-partida.ts na T21) e, da T21, a mesma nota
// com o valor Raio-X das cartas (valor.ts): carta na mão e permanente no campo valem também pelo que fazem.
import { M } from '../nucleo';
import { valorCarta } from './valor';

export const PESOS = {
  vida: 1, criatura: 1.5, evasao: 2, permanente: 1.5, mao: 2, terreno: 3, terrenosMax: 10, comandante: 6, danoCmd: 1.5, veneno: 3,
} as const;
const EVASAO = ['voar', 'atropelar', 'ameaca'];
/** a força de um jogador vivo: vida, mesa, mão, terrenos, comandante na mesa; menos o dano de comandante e veneno */
export function forca(e: any, j: number): number {
  const J = e.jogs[j];
  let f = Math.max(0, J.vida) * PESOS.vida + J.zonas.mao.length * PESOS.mao, terrenos = 0;
  for (const id of e.campo) {
    const o = e.objs[id]; if (!o || o.ctrl !== j) continue;
    if (M.temTipo(e, o, 'Land')) { terrenos++; continue; }
    if (M.temTipo(e, o, 'Creature')) {
      f += (Math.max(0, M.poder(e, o)) + Math.max(0, M.resistencia(e, o)) / 2) * PESOS.criatura;
      if (EVASAO.some(k => M.temKw(e, o, k))) f += PESOS.evasao;
    } else f += Math.max(1, M.dadoDe(e, o).vm || 0) * PESOS.permanente;
    if (o.cmd) f += PESOS.comandante;
  }
  f += Math.min(terrenos, PESOS.terrenosMax) * PESOS.terreno;
  f -= Math.max(0, ...Object.values<number>(J.danoCmd || {})) * PESOS.danoCmd + (J.veneno || 0) * PESOS.veneno;
  return Math.max(0, f);
}
/** a nota da posição para o lugar eu, de 0 a 1: a minha força contra a média dos oponentes vivos (0,5 = parelho).
 *  Fim de jogo vale de verdade: venceu 1, saiu 0. */
export function avaliar(e: any, eu: number): number {
  if (e.fim && e.fim.vencedor != null) return e.fim.vencedor === eu ? 1 : 0;
  if (e.jogs[eu].saiu) return 0;
  const ops = e.jogs.filter((J: any) => J.i !== eu && !J.saiu);
  if (!ops.length) return 1;
  const minha = forca(e, eu), deles = ops.reduce((s: number, J: any) => s + forca(e, J.i), 0) / ops.length;
  return minha + deles > 0 ? minha / (minha + deles) : 0.5;
}

/** T21: quanto pesa o valor Raio-X (valor.ts) de cada carta na mão e de cada permanente que não é terreno */
export const PESOS_IA = { maoRX: 1, campoRX: 1.5, fonte: 2.5, fonteSac: 0.7 } as const;
/** T21 (ramp): quanto a permanente que não é terreno soma de mana todo turno (elfo, pedra) ou uma vez (Treasure);
 *  0 se não tem habilidade de mana. Lido do motor (atvDe), não do texto. */
export function fonteDeMana(e: any, o: any): number {
  let r = 0;
  for (const a of M.atvDe(e, o)) if (a.deMana) r = Math.max(r, a.custo?.sacrificar === 'este' ? PESOS_IA.fonteSac : PESOS_IA.fonte);
  return r;
}
/** a força da IA: a da T09 + o valor Raio-X do que está na mão e no campo + o potencial de mana (as fontes que não são
 *  terreno contam quase como terreno, até o mesmo teto de terrenosMax: sem isso o elfo de mana vale menos que na mão) */
export function forcaIA(e: any, j: number): number {
  const J = e.jogs[j];
  let f = forca(e, j), terrenos = 0, fontes = 0;
  for (const id of J.zonas.mao) f += valorCarta(e.objs[id].n) * PESOS_IA.maoRX;
  for (const id of e.campo) {
    const o = e.objs[id]; if (!o || o.ctrl !== j) continue;
    if (M.temTipo(e, o, 'Land')) { terrenos++; continue; }
    if (!o.ficha) f += valorCarta(o.n) * PESOS_IA.campoRX;
    fontes += fonteDeMana(e, o);
  }
  f += Math.min(fontes, Math.max(0, PESOS.terrenosMax - terrenos) * PESOS_IA.fonte);
  return f;
}
/** a nota da IA, de 0 a 1, no mesmo molde de avaliar (fim de jogo vale 0 ou 1) */
export function avaliarIA(e: any, eu: number): number {
  if (e.fim && e.fim.vencedor != null) return e.fim.vencedor === eu ? 1 : 0;
  if (e.jogs[eu].saiu) return 0;
  const ops = e.jogs.filter((J: any) => J.i !== eu && !J.saiu);
  if (!ops.length) return 1;
  const minha = forcaIA(e, eu), deles = ops.reduce((s: number, J: any) => s + forcaIA(e, J.i), 0) / ops.length;
  return minha + deles > 0 ? minha / (minha + deles) : 0.5;
}
