// src/motor/fx/porjogador.ts — mover com porJogador: "for each player, choose a ... card in that player's graveyard. Put those
// cards onto the battlefield" (Breach the Multiverse). Quem resolve escolhe, na zona de cada jogador; o mover põe todas juntas.
import { M, type Ctx, type Efeito, type Estado } from '../nucleo';
import type { Perguntar } from '../tipos';

M.escolherPorJogador = (e: Estado, ask: Perguntar, f: Efeito, ctx: Ctx): number[] => {
  const ids: number[] = [], n = e.jogs.length;
  for (let k = 0; k < n; k++) {                                     // na ordem dos turnos, começando por quem resolve
    const j = (ctx.voce + k) % n;
    const cand = M.objetosQue(e, { ...f.f, zona: f.de || f.f.zona, dono: 'voce' }, { ...ctx, voce: j }).map(o => o.id);
    const q = Math.min(f.qtd as number, cand.length);
    if (q) ids.push(...M.escolherMover(e, ask, ctx.voce, cand, q, f, ctx) as number[]);
  }
  return ids;
};
