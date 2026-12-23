// src/motor/estado/sem-antimagia.ts — "[filtro] can be the targets of spells and abilities as though they didn't have hexproof"
// (est modo 'comoSemAntimagia', afeta = filtro do objeto; CR 702.11b) e, com semResguardo, "Ward abilities of those creatures
// don't trigger" (702.21a: o gatilho nem dispara). Nowhere to Run. Vale para quem mira, de qualquer jogador; o manto fica.
import { M, type Estado, type Obj } from '../nucleo';

const ehEst = (s: any) => s && s.modo === 'comoSemAntimagia' && s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta);
const algumaVale = (e: Estado, o: Obj, resguardo: boolean) => {
  if (!o || o.zona !== 'campo') return false;
  for (const id of M.indiceCampo(e).est) {
    const F = e.objs[id];
    for (const s of M.dadoDe(e, F).est || []) {
      if (!ehEst(s) || (resguardo && s.semResguardo !== true)) continue;
      if (M.bateSeguro(e, o, { ...s.afeta, zona: 'campo' }, { voce: F.ctrl, este: F.id })) return true;
    }
  }
  return false;
};
/** a antimagia de o não vale (pode ser alvo como se não a tivesse) */
M.ignoraAntimagia = (e: Estado, o: Obj) => algumaVale(e, o, false);
/** o resguardo de o não dispara */
M.ignoraResguardo = (e: Estado, o: Obj) => algumaVale(e, o, true);
