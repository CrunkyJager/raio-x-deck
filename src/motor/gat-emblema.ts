// src/motor/gat-emblema.ts — dobraGatilho com emblemas (CR 603.2d; The Masamune: "a triggered ability of … an emblem you own"):
// o gatilho do emblema do dono dispara uma vez a mais por estática que vale (lido em gatilhos.ts: temporarios).
// s.se é lido na hora (a Masamune precisa estar presa a uma criatura); evs e causa como no dobraGatilho comum.
import { M, type Estado } from './nucleo';
import type { Evento, Gatilho, Obj } from './tipos';

M.gatExtrasEmblema = (e: Estado, dono: number, g: Gatilho, ev: Evento) => {
  let n = 0;
  for (const id of M.indiceCampo(e).est) {
    const S = e.objs[id]; if (S.ctrl !== dono) continue;
    for (const s of M.dadoDe(e, S).est || []) {
      if (s.modo !== 'dobraGatilho' || !s.emblemas || (s.evs && !M.gatEvsBatem(e, s.evs, g, ev))) continue;
      const ctx = { voce: S.ctrl, este: S.id };
      const causaOk = (c: Obj) => { try { return M.bate(e, c, s.causa, ctx); } catch (_) { return false; } };
      if (s.causa && (!M.filtroOk(s.causa) || !M.gatCausas(e, ev).some(causaOk))) continue;
      if (s.se) { try { if (!M.condicao(e, s.se, { ...ctx, ev })) continue; } catch (_) { continue; } }
      n++;
    }
  }
  return n;
};
