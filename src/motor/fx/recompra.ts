// src/motor/fx/recompra.ts — recompra (Buyback, CR 702.27a): custo adicional opcional; pago, a carta volta para a mão ao
// resolver (anulada vai ao cemitério). Saiu do fx/extra.ts (teto de tamanho, 14/12).
import { M, type Estado, type Obj } from '../nucleo';

const recompraDe = (d: any) => (d.kw || []).find((k: any) => k.k === 'recompra' && (k.custo || k.pagar));
/** opções de conjurar: a com recompra primeiro (o agente pega a primeira que fecha). Recompra paga com permanente
 *  (pagar, "Buyback—Sacrifice a land", Constant Mists): só com o que sacrificar, e depois da normal (não sacrifica à toa) */
M.opcRecompra = (d: any, l: any[], e?: Estado, j?: number) => {
  const r = recompraDe(d); if (!r) return l;
  if (!r.pagar) return l.flatMap(o => [{ ...o, recompra: true }, o]);
  const sac = r.pagar.sacrificar;
  const tem = !!e && !!sac && M.objetosQue(e, { ...sac.f, ctrl: 'voce', zona: 'campo' }, { voce: j, este: -1 }).length >= (sac.qtd || 1);
  return tem ? l.flatMap(o => [o, { ...o, recompra: true }]) : l;
};
M.custoRecompra = (d: any, c: any, opc: any) => { const r = opc.recompra && recompraDe(d); return r && r.custo ? M.somaCusto(c, r.custo) : c; };
/** o custo adicional com os opcionais anunciados: barganha (pilha/barganha.ts) e a recompra paga com permanente */
M.cadOpc = (cad: any, opc: any, d: any) => {
  cad = M.cadBarganha(cad, opc); const r = opc && opc.recompra && recompraDe(d);
  return r && r.pagar ? { ...(cad || {}), ...r.pagar } : cad;
};
/** ao sair da pilha: paga a recompra e resolveu → mão (a cópia já sumiu antes) */
M.voltaRecompra = (e: Estado, o: Obj, sim: boolean) => {
  if (!sim || o.copia) return false;
  M.mover(e, o.id, 'mao'); M.log(e, o.n, 'volta para a mão (recompra)'); return true;
};
