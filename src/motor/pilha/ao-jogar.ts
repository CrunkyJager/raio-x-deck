// src/motor/pilha/ao-jogar.ts — "If you do, it gains …" (Serra Paragon): est podeJogar com aoJogar (lista de efeitos)
// roda ao usar a permissão, com o evento = a carta jogada (em 'doEvento': a mágica na pilha ou o terreno no campo;
// habil.gat dura 'sempre' passa ao permanente pelo gatPilha). Terreno jogado pela permissão também gasta o limite (pjUso).
// Falta: kw fimDoTurno na mágica não passa ao permanente (Thundermane Dragon "it gains haste" continua em falta).
import { M, type Ctx, type Estado, type Estatica, type Obj } from '../nucleo';
import { permDe } from './conjurar';

type Perm = { s: Estatica; ctx: Ctx };
const semSe = (f: any) => { if (!f.se) return f; const { se: _se, ...r } = f; return r; };
M.aplicarAoJogar = (e: Estado, p: Perm, o: Obj) => {
  const fxs = (p.s as any).aoJogar; if (!Array.isArray(fxs)) return;
  const ev = { ev: o.zona === 'pilha' ? 'conjura' : 'jogaTerreno', id: o.id, ts: o.ts, j: p.ctx.voce };
  const ctx: any = { voce: p.ctx.voce, este: p.ctx.este, alvos: [], ilegal: {}, lki: { alvos: [] }, ev };
  for (const f of fxs) if (!f.se || M.bate(e, o, { ...f.se, zona: o.zona }, ctx))
    M.executar(e, semSe(f), ctx, () => ({ a: 'nao' }));
};
/** antes de jogar o terreno de fora da mão: a permissão de permanente usada (null se veio da mão ou de efeito temporário) */
M.permDoTerreno = (e: Estado, j: number, o: Obj): Perm | null =>
  o.zona === 'mao' || M.permJogar(e, j, o) ? null : permDe(e, j, o, true) || null;
M.usarPermTerreno = (e: Estado, p: Perm | null, o: Obj) => {
  if (!p) return; const F = e.objs[p.ctx.este]; if (p.s.limite && F) F.pjUso = { t: e.turno.n, ts: F.ts };
  if (o.zona === 'campo') M.aplicarAoJogar(e, p, o);
};
