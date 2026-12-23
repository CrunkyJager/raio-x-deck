// src/motor/gat-estado.ts — gatilho de estado (CR 603.8): "when [condição]" sem evento (Dark Depths: "when … has no ice counters
// on it"). Lido depois de cada verificação das ações de estado (M.abe); dispara quando a condição (se) vale e não dispara de novo
// enquanto a habilidade dela estiver pendente ou na pilha (603.8). Escrito no banco como gat {ev:'estado', se:{…}}.
import { M, type Estado } from './nucleo';

const naPilhaOuPendente = (e: Estado, F: any, k: number) =>
  (e.pend || []).some((p: any) => p.fonte === F.id && p.ts === F.ts && p.k === k)
  || e.pilha.some((id: number) => { const h = e.objs[id].hab; return !!h && h.fonte === F.id && h.fonteTs === F.ts && h.gat === k; });

function dispararEstado(e: Estado) {
  if (!e.pend || e.turno.passo === 'mulligan') return;
  for (const id of M.indiceCampo(e).gat) {
    const F = e.objs[id], gs = M.gatDe(e, F);
    for (let k = 0; k < gs.length; k++) {
      const g = gs[k]; if (g.ev !== 'estado' || !g.se || !M.gatOk(g) || naPilhaOuPendente(e, F, k)) continue;
      let vale = false; try { vale = M.condicao(e, g.se, { voce: F.ctrl, este: F.id }); } catch (_) { vale = false; }
      if (!vale) continue;
      e.pend.push({ fonte: F.id, ts: F.ts, ctrl: F.ctrl, k, acao: e.nAcao, n: F.n, face: F.face ?? null, ficha: F.ficha || null,
        lki: M.lkiDe(e, F), ev: { ev: 'estado' } });
    }
  }
}
const abeAntes = M.abe;
M.abe = (e: Estado) => { abeAntes(e); if (!e.perg && !e.fim) dispararEstado(e); };
