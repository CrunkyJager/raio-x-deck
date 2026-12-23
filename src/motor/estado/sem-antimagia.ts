// src/motor/estado/sem-antimagia.ts — "[filtro] can be the targets of spells and abilities as though they didn't have hexproof"
// (est modo 'comoSemAntimagia', afeta = filtro do objeto; CR 702.11b) e, com semResguardo, "Ward abilities of those creatures
// don't trigger" (702.21a: o gatilho nem dispara). Nowhere to Run. Vale para quem mira, de qualquer jogador; o manto fica.
// Também com prazo (efeitoTemporario: e.efTemp), com jogadores 'oponentes' ("your opponents … can be the targets", 702.11c)
// e soSuas ("of spells and abilities you control": só quando quem mira é o controlador). Detection Tower.
import { M, type Estado, type Obj } from '../nucleo';

const ehEst = (s: any) => s && s.modo === 'comoSemAntimagia' && s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta);
/** as estáticas comoSemAntimagia que valem agora, com quem as controla: do campo e dos efeitos temporários */
const fontes = (e: Estado): { s: any, ctrl: number, este: number }[] => {
  const r: { s: any, ctrl: number, este: number }[] = [];
  for (const id of M.indiceCampo(e).est) {
    const F = e.objs[id]; for (const s of M.dadoDe(e, F).est || []) if (ehEst(s)) r.push({ s, ctrl: F.ctrl, este: F.id });
  }
  for (const t of e.efTemp || []) for (const s of t.est || []) if (ehEst(s)) r.push({ s, ctrl: t.ctrl, este: -1 });
  return r;
};
const algumaVale = (e: Estado, o: Obj, resguardo: boolean, voce?: number) => {
  if (!o || o.zona !== 'campo') return false;
  return fontes(e).some(({ s, ctrl, este }) => !(resguardo && s.semResguardo !== true) && !(s.soSuas && voce !== ctrl)
    && M.bateSeguro(e, o, { ...s.afeta, zona: 'campo' }, { voce: ctrl, este }));
};
/** a antimagia de o não vale para quem controla voce (pode ser alvo como se não a tivesse) */
M.ignoraAntimagia = (e: Estado, o: Obj, voce?: number) => algumaVale(e, o, false, voce);
/** o resguardo de o não dispara */
M.ignoraResguardo = (e: Estado, o: Obj) => algumaVale(e, o, true);
/** a antimagia do jogador j não vale para quem controla voce (jogadores 'oponentes': os oponentes de quem controla a estática) */
M.ignoraAntimagiaJog = (e: Estado, j: number, voce: number) =>
  fontes(e).some(({ s, ctrl }) => s.jogadores === 'oponentes' && j !== ctrl && !(s.soSuas && voce !== ctrl));
