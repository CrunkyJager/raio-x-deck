// src/motor/pilha/flash-dado.ts — flashback DADO a cartas do cemitério (702.34a): por efeito temporário (Past in Flames,
// Snapcaster) ou por estática de permanente em campo (Lier). Custo = o da palavra-chave ou o custo de mana da carta.
import { M, type Estado, type Obj, type PalavraChave } from '../nucleo';
// flashback dado a cartas do cemitério por efeito "neste turno" (Past in Flames, 702.34a): custo = o custo de mana da carta
export const flashDado = (e: Estado, o: Obj) => {
  // a carta alvo (Flashback, Snapcaster): presa por id+ts
  for (const t of e.efTemp || []) for (const s of t.est) if (s.modo === 'darFlashback' && M.tempTem(t, o)) return M.dadoDe(e, o).custo || null;
  else if (s.modo === 'continuo' && s.afeta && s.afeta.zona === 'cemiterio') {
    const k = (s.kw || []).find((x: PalavraChave) => x.k === 'flashback');
    if (k && M.bate(e, o, s.afeta, { voce: t.ctrl, este: -1 })) return k.custo || M.dadoDe(e, o).custo || null;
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
