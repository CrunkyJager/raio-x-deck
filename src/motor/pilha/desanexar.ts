// src/motor/pilha/desanexar.ts — "Unattach an Equipment from this" como custo de habilidade ativada (Captain America,
// First Avenger: Arremessar; CR 602.2b, 701.3d). custo.desanexar = {f}: um anexo da fonte que bate em f.
// Quem ativa escolhe qual ANTES dos alvos (601.2b): o valor de mana dele é o total que se divide entre os alvos (601.2d).
// O escolhido vai como LKI em pil.mem.desan → ctx.desan; {conta:{de:'desanexadas',o:'vm'}} lê de lá (contagem.ts).
// 'este' = "Unattach this Equipment" (Sunforger): solta a própria fonte; solta de tudo, não dá para pagar (602.5b).
// Pagar = soltar: o Equipamento continua no campo (301.5c).
import { M, type Custo, type Estado, type Obj, type Responder } from '../nucleo';

M.desanOk = (d: any) => d === 'este' || !!d && typeof d === 'object' && M.filtroOk(d.f || {}) && Object.keys(d).every(k => k === 'f');
M.candDesan = (e: Estado, j: number, c: Custo, fonte: Obj | null): Obj[] => !fonte || fonte.zona !== 'campo' ? []
  : c.desanexar === 'este' ? (M.anexadoA(e, fonte) ? [fonte] : [])
  : M.anexosDe(e, fonte).filter((x: Obj) => M.bate(e, x, { ...(c.desanexar.f || {}), zona: 'campo' }, { voce: j, este: fonte.id }));
M.escolherDesan = (e: Estado, j: number, c: Custo, fonte: Obj, ask: Responder) => {
  if (!c || !c.desanexar) return [];
  if (c.desanexar === 'este') return [M.lkiDe(e, fonte)];
  const ops = M.candDesan(e, j, c, fonte).map((x: Obj) => ({ a: 'desanexar', id: x.id }));
  return [M.lkiDe(e, e.objs[ask(j, 'custo', ops, { o: 'desanexar' }).id])];
};
M.pagarDesan = (e: Estado, desan: { id: number; ts: number }[]) => {
  for (const l of desan) { const x = e.objs[l.id]; if (!x || x.ts !== l.ts || !x.anexo) continue;
    const de = M.anexadoA(e, x); x.anexo = null; e.vCamada = (e.vCamada || 0) + 1; M.log(e, x.n, 'desanexado de', de ? de.n : '?', '(custo)'); }
};
