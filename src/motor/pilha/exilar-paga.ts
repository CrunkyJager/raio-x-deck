// src/motor/pilha/exilar-paga.ts — cartas exiladas que pagam mana genérica da mágica ao conjurar (601.2b/601.2f):
// delve (CR 702.66: do seu cemitério, {1} cada) e o custo adicional opcional "exile any number of <cor> cards from your
// hand. This spell costs {N} less to cast for each card exiled this way" (campo de topo exilaParaPagar: March of Swirling Mist).
// Com de 'campo' e sacrifica: "you may sacrifice any number of nonland permanents. This spell costs {1} less to cast for each
// permanent sacrificed this way" (Rottenmouth Viper, 601.2b/601.2f): as suas permanentes que batem em f vão ao cemitério (sacrifício).
import { M, type Custo, type Estado, type Obj } from '../nucleo';
type Ids = number[] | null | undefined;
export type Exila = { de: 'cemiterio' | 'mao' | 'campo'; f?: any; vale: number; delve?: boolean; sacrifica?: boolean };
/** a regra de exílio que paga esta mágica (null = nenhuma; habilidade não usa) */
export const exilaDe = (e: Estado, para: any): Exila | null => {
  if (!para || para.hab || !para.n) return null;
  if (M.temKw(e, para, 'delve')) return { de: 'cemiterio', vale: 1, delve: true };
  const x = (M.dadoDe(e, para) as any).exilaParaPagar;   // de campo + sacrifica: Rottenmouth Viper
  return x ? { de: x.de || 'mao', f: x.f, vale: x.vale || 1, ...(x.sacrifica ? { sacrifica: true } : {}) } : null;
};
/** as cartas que podem ir para o exílio: no delve primeiro as que não são criatura (a criatura pode ser alvo de reanimação);
 *  os alvos da própria mágica ficam (vêm em excluir) */
export const candExila = (e: Estado, j: number, excluir: Ids, para: Obj, s: Exila) => {
  const fora = new Set(excluir || []);
  if (s.de === 'campo') return candSacPaga(e, j, fora, para, s);
  const cs = e.jogs[j].zonas[s.de].filter(id => id !== para.id && !fora.has(id)).map(id => e.objs[id])
    .filter(o => !s.f || M.bate(e, o, s.f, { voce: j, este: para.id }));
  return [...cs.filter(o => !M.temTipo(e, o, 'Creature')), ...cs.filter(o => M.temTipo(e, o, 'Creature'))].map(o => o.id);
};
/** sacrifício que paga (de 'campo'): primeiro as fichas e as que não dão mana, de menor valor de mana; o comandante por último */
const candSacPaga = (e: Estado, j: number, fora: Set<number>, para: Obj, s: Exila) => {
  const fontes = new Set(M.fontesDeMana(e, j, { soVirar: true }).map((f: any) => f.id));
  const peso = (o: Obj) => (o.cmd ? 100 : 0) + (fontes.has(o.id) ? 50 : 0) + (o.ficha ? 0 : 10 + (M.dadoDe(e, o).vm || 0));
  const bate = (o: Obj) => !s.f || M.bate(e, o, { ...s.f, zona: 'campo' }, { voce: j, este: para.id });
  return e.campo.map(id => e.objs[id]).filter(o => o.ctrl === j && !fora.has(o.id) && bate(o))
    .sort((a, b) => peso(a) - peso(b)).map(o => o.id);
};
/** o plano com as exiladas: delve exila de saída as que não são criatura (como antes); a da mão (custo de verdade: perde
 *  carta) só o mínimo que fecha. O {X} entra no genérico que a exilada paga */
export const planoExila = (e: Estado, j: number, custo: Custo, x: number, excluir: Ids, para: Obj, s: Exila,
  plano0: (c: Custo, fora?: number[]) => any) => {
  const ordem = candExila(e, j, excluir, para, s);
  if (s.delve) {
    const semCr = ordem.filter(id => !M.temTipo(e, e.objs[id], 'Creature')).length;
    for (let n = Math.min(custo.g || 0, semCr); n <= Math.min(custo.g || 0, ordem.length); n++) {
      const c = { ...custo, g: (custo.g || 0) - n }, pl = plano0(c);
      if (pl) return n ? { ...pl, delve: ordem.slice(0, n), custo: c } : pl;
    }
    return null;
  }
  const G = (custo.g || 0) + Math.max(0, (custo.x || 0) * x - ((custo as any).redX || 0));
  for (let n = 0; n <= ordem.length && (n === 0 || G - (n - 1) * s.vale > 0); n++) {
    const c: Custo = n ? { ...custo, g: Math.max(0, G - n * s.vale), x: 0, redX: 0 } as any : custo, ids = ordem.slice(0, n);
    const pl = plano0(c, s.de === 'campo' ? [...(excluir || []), ...ids] : undefined);   // a sacrificada não paga mana também
    if (pl) return n ? { ...pl, delve: ids, custo: c, ...(s.sacrifica ? { delveSac: true } : {}) } : pl;
  }
  return null;
};
M.exilaDe = exilaDe;
