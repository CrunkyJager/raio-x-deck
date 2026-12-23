// src/motor/estado/entra-sub.ts — substituição de entrada que dá subtipo a mais (614.1c; WRAITHSEER nuvem 23/12).
// "Each other creature you control enters ... and as a Mutant in addition to its other types" (Master Biomancer):
// subst ev entra com muda.sub (sozinha ou com marcadores). Aplicada junto com os marcadores (efeitos.ts entraComMarcadores).
import { M, type Estado, type Obj } from '../nucleo';
export const subEntraOk = (sub: unknown) => sub === undefined || (Array.isArray(sub) && sub.length > 0 && sub.every(t => typeof t === 'string'));
export const porSubEntrada = (e: Estado, o: Obj, sub?: string[]) => {
  if (!sub) return;
  (o.anim || (o.anim = [])).push({ ts: o.ts, sub, fim: null, tE: ++e.ts } as any); e.vCamada = (e.vCamada || 0) + 1;
};
M.porSubEntrada = porSubEntrada; M.subEntraOk = subEntraOk;
