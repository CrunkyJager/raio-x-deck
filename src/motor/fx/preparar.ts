// src/motor/fx/preparar.ts — op 'preparar': "this creature becomes prepared" (Grave Researcher, Emeritus of Woe).
// O resto já está em M.preparar (estado/jogo.ts): só criatura de forma 'preparar' no campo; já preparada, nada (não dobra).
// Também a palavra 'corrupted' (um oponente tem 3 ou mais marcadores de veneno: Skrelv's Hive). Fora do extra.ts (teto de tamanho).
import { M, type Ctx, type Efeito, type Estado } from '../nucleo';
import { H } from '../efeitos';

Object.assign(H, {
  preparar: {
    ok: (f: Efeito) => f.em === 'este',
    fx(e: Estado, f: Efeito, ctx: Ctx) { const o = e.objs[ctx.este]; if (o) M.preparar(e, o); },
  },
});
M.PALAVRA.corrupted = (e: Estado, ctx: Ctx) => M.vivos(e).some((j: number) => j !== ctx.voce && (e.jogs[j].veneno || 0) >= 3);
