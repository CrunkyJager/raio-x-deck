// src/motor/fx/dano-turno.ts — dano fora de combate das fontes vermelhas de cada jogador no turno (J.danoVermNC):
// "Activate only if red sources you controlled dealt 4 or more noncombat damage this turn" (Ojer Axonil // Temple of Power).
// Conta todo dano fora de combate (em jogador, criatura, planeswalker ou batalha); cor e controlador são os da fonte ao causar.
// Fica fora do fx/extra.ts (teto de tamanho, 10/12); envolve M.evento como o J.danoT de lá.
import { M, type Ctx, type Estado } from '../nucleo';
const evento0 = M.evento;
M.evento = (e: Estado, ev: any, ...r: any[]) => {
  const F = ev && ev.ev === 'dano' && !ev.combate && ev.q > 0 && ev.fonte >= 0 ? e.objs[ev.fonte] : null;
  if (F && (M.dadoDe(e, F).cores || '').includes('R') && e.jogs[F.ctrl]) {
    const J = e.jogs[F.ctrl], T = J.danoVermNC;
    J.danoVermNC = { t: e.turno.n, q: (T && T.t === e.turno.n ? T.q : 0) + ev.q };
  }
  return evento0(e, ev, ...r);
};
M.PALAVRA.vermelhoNaoCombate4 = (e: Estado, ctx: Ctx) => { const T = e.jogs[ctx.voce].danoVermNC; return !!T && T.t === e.turno.n && T.q >= 4; };
