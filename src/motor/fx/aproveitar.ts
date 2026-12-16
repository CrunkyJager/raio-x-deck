// src/motor/fx/aproveitar.ts — harness (Infinity Stones: The Soul Stone). A permanente fica aproveitada até sair do campo; a
// habilidade ∞ lê a mesma marca do Caso resolvido (se {palavra:'solved'}).
import { M, type Ctx, type Efeito, type Estado } from '../nucleo';
import { H } from '../efeitos';

Object.assign(H, {
  aproveitar: {
    ok: (f: Efeito) => f.em === undefined && f.quem === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const o = e.objs[ctx.este]; if (!o || o.zona !== 'campo' || o.solved === o.ts) return;
      o.solved = o.ts; e.vCamada = (e.vCamada || 0) + 1; M.log(e, o.n, 'aproveitada');
    },
  },
});
