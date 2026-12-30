// src/motor/estado/sub-de.ts — camada 4 (613.1d): "tem os tipos de criatura de <outro objeto>" (estática continuo com subDe).
// Os tipos de criatura (205.3m) do objeto que bate o filtro somam aos que a permanente já tem ("It's still a Shapeshifter",
// Duplicant). junta 'ultimo': só o de ts mais novo, o último que chegou à zona (como a conta junta 'ultimo' do pt-base.ts).
import { M, type Ctx, type Estado, type Estatica } from '../nucleo';
import { SUB_NAO_CRIAT_TODOS } from './base';

export const subDeOk = (s: any) => !!s && typeof s === 'object' && M.filtroOk(s.f) && [undefined, 'ultimo'].includes(s.junta)
  && Object.keys(s).every(k => k === 'f' || k === 'junta');
const COM_SUB = new WeakMap<object, Map<string, Estatica>>();
/** a estática com o sub já somado aos tipos de criatura lidos agora (objeto fixo por conjunto: o misto guarda por objeto) */
export const comSubDe = (e: Estado, s: Estatica, ctx: Ctx): Estatica => {
  let os: any[] = M.objetosQue(e, s.subDe.f, ctx);
  if (s.subDe.junta === 'ultimo' && os.length) os = [os.reduce((u: any, x: any) => (x.ts || 0) > (u.ts || 0) ? x : u)];
  const ganha = [...new Set(os.flatMap((x: any) => (M.dadoDe(e, x).sub || []).filter((t: string) => !SUB_NAO_CRIAT_TODOS.has(t))))];
  const sub = [...new Set([...(s.sub || []), ...ganha])], k = sub.join('|');
  let c = COM_SUB.get(s); if (!c) COM_SUB.set(s, (c = new Map()));
  let r = c.get(k); if (!r) { const { subDe: _x, ...resto } = s; c.set(k, (r = { ...resto, sub })); }
  return r;
};
