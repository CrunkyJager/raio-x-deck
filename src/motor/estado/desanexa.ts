// src/motor/estado/desanexa.ts — "whenever this Equipment becomes unattached from a permanent" (Grafted Exoskeleton; CR 701.3d, 301.5c).
// Todo lugar que solta um anexo passa por M.soltarAnexo: equipar de novo em outra (anexar), op desanexar/soltar, custo
// "unattach" (pilha/desanexar.ts) e as ações de estado 704.5n (turno.ts). Cada um dispara o evento 'desanexa' {id, ts, de}.
// O anexo que SAI do campo também fica solto (ev zona com snap.anexo: o gatilho olha para trás, 603.10a).
// em 'desanexado': a permanente de que se soltou, se ainda é o mesmo objeto no campo (400.7).
import { M, type Ctx, type Estado, type Obj } from '../nucleo';

M.soltarAnexo = (e: Estado, o: Obj) => {
  const de = o.anexo; if (!de) return; o.anexo = null; e.vCamada = (e.vCamada || 0) + 1;
  if (M.evento && o.zona === 'campo') M.evento(e, { ev: 'desanexa', id: o.id, ts: o.ts, de: { id: de.id, ts: de.ts } });
};
/** gatilho ev 'desanexa': soltou-se no campo ou saiu do campo preso a algo */
M.bateDesanexa = (ev: any, q: (o?: Obj) => boolean, e: Estado) => (ev.ev === 'desanexa' && !!e.objs[ev.id] && e.objs[ev.id].ts === ev.ts && q(e.objs[ev.id]))
  || (ev.ev === 'zona' && ev.de === 'campo' && !!ev.anexoDe && q(ev.snap));
M.desanexadoDe = (e: Estado, ctx: Ctx): Obj[] => {
  const ev = ctx.ev, de = !ev ? null : ev.ev === 'desanexa' ? ev.de : ev.ev === 'zona' ? ev.anexoDe : null;   // anexoDe: o snap não vai no pendente
  const t = de && e.objs[de.id];
  return t && t.ts === de.ts && t.zona === 'campo' ? [t] : [];
};
