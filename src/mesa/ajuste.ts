// src/mesa/ajuste.ts — "✎ Ajustar a mesa" (plano mesa-amigos item 2): a resposta da tela {aj, txt} vira o M.ajustar do
// motor (src/motor/ajuste.ts). A carta do campo vai pelo id do objeto (o mesmo nos dois PCs do X1 e ao refazer); a da
// mão, do cemitério e do exílio pela posição no deck (o que a tela conhece) e o dono: a última cópia daquela zona.
import { M } from '../motor/index';
import { indiceDe, type Sessao } from './narrador';

/** a carta: {id} no campo; {k, z, i} = dono, zona ('mao' | 'cemiterio' | 'exilio') e índice no deck */
export type RefCarta = { id: number } | { k: number; z: 'mao' | 'cemiterio' | 'exilio'; i: number };
/** o que a tela manda (aj da resposta) */
export type AjusteTela =
  | { q: 'vida' | 'veneno'; j: number; v: number }
  | { q: 'marc'; c: RefCarta; m: string; d: number }
  | { q: 'virar'; c: RefCarta }
  | { q: 'mover'; c: RefCarta; para: 'mao' | 'cemiterio' | 'exilio' | 'topo' | 'fundo' | 'campo' };

/** perguntas.humano devolve isto depois de um ajuste: o motor já seguiu, a arena não responde nada */
export const AJUSTOU = -2;

export const ehAjuste = (r: any): r is { aj: AjusteTela; txt?: string } => !!r && typeof r === 'object' && !!r.aj && typeof r.aj.q === 'string';

/** o id do objeto da carta (null: não está mais lá) */
export function idDaCarta(s: Sessao, c: RefCarta): number | null {
  const e = s.e;
  if ('id' in c) return e.objs[c.id] ? c.id : null;
  const J = e.jogs[c.k]; if (!J || !J.zonas[c.z]) return null;
  const ids: number[] = J.zonas[c.z];
  for (let x = ids.length - 1; x >= 0; x--) if (indiceDe(s, e.objs[ids[x]]) === c.i) return ids[x];
  return null;
}

/** aplica o ajuste da tela no motor por quem tem a prioridade (s.daVez); devolve o texto do registro */
export function aplicarAjuste(s: Sessao, aj: AjusteTela): string {
  if (aj.q === 'vida' || aj.q === 'veneno') return M.ajustar(s.e, s.daVez, aj);
  const id = idDaCarta(s, (aj as { c: RefCarta }).c);
  if (id == null) throw new Error('ajuste: a carta não está mais lá');
  const { c: _c, ...resto } = aj as any;
  return M.ajustar(s.e, s.daVez, { ...resto, id });
}
