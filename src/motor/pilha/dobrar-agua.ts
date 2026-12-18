// src/motor/pilha/dobrar-agua.ts — dobrar água (waterbend {N}): ao pagar esse custo, cada artefato ou criatura seu desvirado que
// você virar paga {1}. No banco: custo de mana com agua: N = até N do genérico pago assim. Não é habilidade com {T}: enjoo não importa.
import { M, type Custo, type Estado, type PlanoPago } from '../nucleo';

const cand = (e: Estado, j: number, fora: number[]) => e.campo.map(id => e.objs[id]).filter(o => o.ctrl === j && !o.virada
  && !fora.includes(o.id) && (M.temTipo(e, o, 'Artifact') || M.temTipo(e, o, 'Creature')));
/** teto do que a água cobre do custo (corte rápido antes do plano) */
export const aguaMax = (e: Estado, j: number, c: Custo): number => c.agua ? Math.min(c.agua, cand(e, j, []).length) : 0;
/** tenta(custo sem água, excluir) devolve o plano de mana. Vira o mínimo de permanentes, primeiro as que não dão mana */
export function planoAgua<P extends PlanoPago>(e: Estado, j: number, custo: Custo, excluir: number[] | null | undefined, para: any,
  tenta: (c: Custo, fora: number[]) => P | null): P | null {
  const { agua, ...base } = custo as any, fora = [...(excluir || [])];
  const livre = tenta(base, fora); if (livre) return livre;
  const fontes = new Set(M.fontesDeMana(e, j, { soVirar: true, para }).map((f: any) => f.id)), cs = cand(e, j, fora);
  const ordem = [...cs.filter(o => !fontes.has(o.id)), ...cs.filter(o => fontes.has(o.id))].map(o => o.id);
  for (let n = 1; n <= Math.min(agua, base.g || 0, ordem.length); n++) {
    const ids = ordem.slice(0, n), c = { ...base, g: base.g - n }, pl = tenta(c, [...fora, ...ids]);
    if (pl) return { ...pl, improv: [...(pl.improv || []), ...ids], custo: pl.custo || c };
  }
  return null;
}
