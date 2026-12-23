// src/motor/pilha/alvo-hab.ts — alvo que é habilidade na pilha: quem controla, ativada/desencadeada, de que fonte (Weaver of Harmony, Spider-Sense).
import { M, type Alvo, type Ctx, type Estado, type Obj } from '../nucleo';
export function habBate(e: Estado, o: Obj, h: Alvo, ctx: Ctx) {
  const ctl = o.pil ? o.pil.ctrl ?? o.ctrl : o.ctrl;
  if (h.ctrl === 'voce' && ctl !== ctx.voce) return false;
  if (h.ctrl === 'oponente' && ctl === ctx.voce) return false;
  if (h.tipo && h.tipo !== (o.hab.gat !== undefined ? 'desencadeada' : 'ativada')) return false;
  if (!h.fonte) return true; const F = e.objs[o.hab.fonte];
  if (F && F.ts === o.hab.fonteTs) return M.bate(e, F, { ...h.fonte, zona: F.zona }, ctx);
  const d = o.hab.ficha || M.carta(o.n) || {};                       // a fonte mudou de zona: os tipos impressos dela
  return (h.fonte.tipo || []).every((t: string) => (d.tipos || []).includes(t)) && Object.keys(h.fonte).every(k => k === 'tipo');
}
