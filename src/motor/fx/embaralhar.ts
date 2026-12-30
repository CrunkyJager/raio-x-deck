// src/motor/fx/embaralhar.ts — embaralhar o grimório (CR 701.20); saiu de fx/zonas.ts (teto do tamanho.test, 30/12).
// seBuscou: "If you search your library this way, shuffle" (Grand Master of Flowers): pula se o buscar anterior ("and/or") achou tudo fora do grimório.
import { M, type Ctx, type Efeito, type Estado } from '../nucleo';
import { H, jogsDe } from '../efeitos';
Object.assign(H, {
  embaralhar: {
    campos: ['seBuscou'], ok: (f: Efeito) => f.seBuscou === undefined || f.seBuscou === true,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      if (f.seBuscou && ctx.buscouGrimorio === false) return;
      for (const j of jogsDe(e, f, ctx)) M.embaralhar(e, e.jogs[j].zonas.grimorio);
    },
  },
});
