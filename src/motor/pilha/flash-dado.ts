// src/motor/pilha/flash-dado.ts — flashback DADO a cartas do cemitério (702.34a): por efeito temporário (Past in Flames,
// _presos (fx/temporario.ts, 611.2c): o efeito de mágica resolvida vale só para as cartas que já estavam no cemitério (Will of the Jeskai)
// Snapcaster) ou por estática de permanente em campo (Lier). Custo = o da palavra-chave ou o custo de mana da carta.
import { M, type Estado, type Obj, type PalavraChave } from '../nucleo';
// flashback dado a cartas do cemitério por efeito "neste turno" (Past in Flames, 702.34a): custo = o custo de mana da carta
export const flashDado = (e: Estado, o: Obj) => {
  // a carta alvo (Flashback, Snapcaster): presa por id+ts
  for (const t of e.efTemp || []) for (const s of t.est) if (s.modo === 'darFlashback' && M.tempTem(t, o)) return M.dadoDe(e, o).custo || null;
  else if (s.modo === 'continuo' && s.afeta && s.afeta.zona === 'cemiterio') {
    const k = (s.kw || []).find((x: PalavraChave) => x.k === 'flashback');
    if (k && M.bate(e, o, s.afeta, { voce: t.ctrl, este: -1 })
      && (!s._presos || M.tempTem({ ids: s._presos }, o))) return k.custo || M.dadoDe(e, o).custo || null;
  }
  // estática de permanente em campo (Lier: "each instant and sorcery card in your graveyard has flashback"; se: "during your turn")
  for (const id of e.campo) {
    const P = e.objs[id];
    for (const s of M.dadoDe(e, P).est || []) if (s.modo === 'continuo' && s.afeta?.zona === 'cemiterio') {
      const k = (s.kw || []).find((x: PalavraChave) => x.k === 'flashback'), c = { voce: P.ctrl, este: P.id };
      if (k && M.bate(e, o, s.afeta, c) && (!s.se || M.condicao(e, s.se, c))) return k.custo || M.dadoDe(e, o).custo || null;
    }
  }
  return null;
};
// embalsamar/eternizar dado a UMA carta do cemitério até o fim do turno (Cursecloth Wrappings: "gains embalm until end of turn.
// The embalm cost is equal to its mana cost"): efTemp darKwCem {k} preso por id+ts; a palavra-chave volta com o custo de mana dela
const KW_CEM = new WeakMap<object, PalavraChave>();
export const kwCemDada = (e: Estado, o: Obj) => {
  for (const t of e.efTemp || []) for (const s of t.est) if (s.modo === 'darKwCem' && M.tempTem(t, o)) {
    const d = M.dadoDe(e, o); let k = KW_CEM.get(d); if (!k) KW_CEM.set(d, (k = { k: s.k, custo: d.custo || {} } as PalavraChave)); return k; }
  return null;
};
// eternizar (702.129a): ficha Zumbi 4/4 preta; embalsamar (702.128a): ficha Zumbi branca com o P/R da carta; as duas sem custo de mana
export const fichaEternizar = (kw: PalavraChave) => kw.k === 'embalsamar' ? { copiaDe: 'este', cores: 'W', maisSub: ['Zombie'], semCusto: true }
  : { copiaDe: 'este', pt: [4, 4], cores: 'B', maisSub: ['Zombie'], semCusto: true };
// "gains flashback / embalm until end of turn" na carta alvo do cemitério (Snapcaster, Cursecloth Wrappings): efTemp preso por id+ts, custo = o de mana dela
export const darKwCem = (e: Estado, f: any, ctx: any, noCem: Obj[]) => {
  const k = noCem.length && (f.kw || []).length === 1 && !f.kw[0].custo && f.dura === 'fimDoTurno' ? f.kw[0].k : null;
  const est = k === 'flashback' ? { modo: 'darFlashback' } : k === 'embalsamar' || k === 'eternizar' ? { modo: 'darKwCem', k } : null;
  if (est) (e.efTemp || (e.efTemp = [])).push({ ctrl: ctx.voce, est: [est], este: null, ids: noCem.map(o => ({ id: o.id, ts: o.ts })),
    fim: 'turno', ts: ++e.ts });
};
