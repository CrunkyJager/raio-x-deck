// src/motor/fx/ameaca.ts — mínimo de bloqueadores (ameaça, 702.110) e o bloqueio que nunca fecha; saiu de fx/extra.ts (teto de linhas)
import { M, type Estado, type Obj } from '../nucleo';

// ---- mínimo de bloqueadores (702.110b ameaça: 2; est bloqueadaPorMinimo qtd, 509.1b: Pathrazer of Ulamog, 3+) ----
M.minBloq = (e: Estado, at: Obj): number => Math.max(M.temKw(e, at, 'ameaca') ? 2 : 1,
  ...(M.dadoDe(e, at).est || []).filter((s: any) => s.modo === 'bloqueadaPorMinimo' && s.afeta === 'este' && !s.se && Number.isInteger(s.qtd))
    .map((s: any) => s.qtd));
// 702.110b: com menos candidatas do que o mínimo o bloqueio nunca fecha; não oferecer (na Mesa a mesma pergunta voltava igual)
M.semComoBloquear = (e: Estado, C: any, meus: number[], cands: number[]) => new Set(M.lote(() => meus.filter(i => {
  const a = e.objs[C.atk[i].id], mn = M.minBloq(e, a); return mn > 1 && cands.filter(id => M.bloqueiaEste(e, e.objs[id], a)).length < mn;
})));
