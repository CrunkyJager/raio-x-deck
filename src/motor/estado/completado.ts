// src/motor/estado/completado.ts — vira ficha predefinida (no fim) e completado (compleated, CR 702.150a): "If this permanent would enter with one or more
// loyalty counters on it and the spell that became it was cast with life paid for any {H} in its cost, it enters with two
// fewer loyalty counters for each {H} paid with life" (Vraska, Betrayal's Sting; Ajani, Sleeper Agent; Jace, the Perfected
// Mind; Nissa, Ascended Animist). kw {k:'completado'}; o pagamento grava em o.firVida quantos phyrexianos saíram em vida (pilha.ts).
import { M, type Dado, type Estado, type Obj } from '../nucleo';

/** a lealdade com que o planeswalker entra (306.5b): a impressa, menos 2 por {H} pago com vida se for completado e veio da pilha */
M.lealEntra = (e: Estado, o: Obj, d: Dado, zDe?: string) => {
  const n = zDe === 'pilha' && (d.kw || []).some((k: any) => k.k === 'completado') ? o.firVida || 0 : 0;
  o.firVida = 0;
  return Math.max(0, d.leal - 2 * n);
};
// "becomes a Treasure artifact with '{T}, Sacrifice this artifact: Add one mana of any color' and loses all other card types and
// abilities" (Vraska −2; 111.10, 613.1f): animar tiraTudo com sub de ficha predefinida (M.FICHAS) leva a habilidade dela no
// o.anim (atv), devolvida depois da perda de habilidades (estado/dados.ts) porque o mesmo efeito a dá
M.atvFichaDe = (sub?: string[]) => { const l = (sub || []).flatMap(t => M.FICHAS?.[t]?.atv || []); return l.length ? { atv: l } : {}; };
M.comAtvFicha = (d: Dado, a: any) => a.atv || a.atvAnim ? { ...d, atv: [...(d.atv || []), ...(a.atv || []), ...(a.atvAnim || [])] } : d;
/** a mágica completada paga o {H} com mana quando dá (601.2g: quem paga escolhe; a vida custaria 2 de lealdade cada) */
M.preferirMana = (e: Estado, o: Obj | null) => !!o && !o.hab && (M.dadoDe(e, o).kw || []).some((k: any) => k.k === 'completado');
