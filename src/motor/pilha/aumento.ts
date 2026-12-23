// src/motor/pilha/aumento.ts — "as mágicas custam {N} a mais" (CR 601.2f): Sphere of Resistance, Thalia, God-Pharaoh's Statue.
// O aumento de quem mira (Kopala, aoMirar) está em pagar.ts (impostoAlvo); este é o da mágica conjurada, somado em
// M.custoComImposto antes das reduções (601.2f: aumentos primeiro, depois reduções).
import { M, type Custo, type Estado, type Estatica, type Obj } from '../nucleo';
// afeta: filtro da mágica conjurada (zona 'pilha': ainda na mão quando o custo é calculado); ctrl relativo a quem tem a estática
M.estAumentaMagOk = (s: Estatica) => !!s && s.modo === 'aumentaCusto' && !s.aoMirar && Number.isInteger(s.qtd) && s.qtd > 0
  && Object.keys(s).every(k => ['modo', 'afeta', 'qtd', 'foraDoTurno', 'deZonas'].includes(k))
  && (s.deZonas === undefined || (Array.isArray(s.deZonas) && s.deZonas.length > 0
    && s.deZonas.every((z: string) => ['mao', 'cemiterio', 'exilio', 'grimorio', 'comando'].includes(z))))
  && !!s.afeta && typeof s.afeta === 'object' && s.afeta.zona === 'pilha' && M.filtroOk(s.afeta);
/** genérico a mais que j paga para conjurar a mágica o */
export const aumentoMag = (e: Estado, j: number, o: Obj): number => {
  let g = 0;
  for (const id of M.indiceCampo(e).est) {
    const F = e.objs[id]; if (!F) continue;
    for (const s of M.dadoDe(e, F).est || []) {
      if (!M.estAumentaMagOk(s) || (s.foraDoTurno && e.turno.ativo === j)) continue;   // foraDoTurno: "except during its controller's turn" (Defense Grid)
      const { zona, ctrl, ...f } = s.afeta;
      const fora = ctrl === 'encantado' ? j !== M.encantadoDe(e, { voce: F.ctrl, este: F.id })   // Curse of Silence
        : ctrl && ctrl !== 'qualquer' && (ctrl === 'voce') !== (j === F.ctrl);
      // deZonas: "cast from graveyards or from exile" (Aven Interrupter): a zona de onde a mágica sai
      if (fora || (s.deZonas && !s.deZonas.includes(o.zona))) continue;
      if (zona !== 'pilha' || !M.bate(e, o, f, { voce: F.ctrl, este: F.id })) continue;
      g += s.qtd;
    }
  }
  // "noncreature spells your opponents cast cost {2} more until your next turn" (Elspeth Conquers Death II): efeito temporário (611.2a)
  for (const t of M.efTempVivos(e)) for (const s of t.est || []) {
    if (!M.estAumentaMagOk(s) || s.foraDoTurno || s.deZonas) continue;
    const { zona, ctrl, ...f } = s.afeta;
    if (ctrl === 'encantado' || (ctrl && ctrl !== 'qualquer' && (ctrl === 'voce') !== (j === t.ctrl))) continue;
    if (zona === 'pilha' && M.bate(e, o, f, { voce: t.ctrl, este: -1 })) g += s.qtd;
  }
  return g;
};
M.aumentoMag = aumentoMag;
// soma ao custo c (genérico) o imposto do comandante (903.8: +{2} por vez já conjurado da zona de comando) e os aumentos
M.custoMais = (e: Estado, o: Obj, c: Custo) => {
  const mais = (o.cmd && o.zona === 'comando' ? 2 * (e.jogs[o.dono].imposto[o.id] || 0) : 0) + aumentoMag(e, o.dono, o);
  if (mais) c.g = (c.g || 0) + mais;
};
