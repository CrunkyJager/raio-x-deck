// src/motor/estado/copia-anexo.ts — cópia "enquanto anexado" (CR 707.2, 613.2a camada 1; 607.2a "exiled with"):
// carta com anexadaCopia: 'exiladaPorEste' (Assimilation Aegis: "Whenever this Equipment becomes attached to a creature, for as long as
// this Equipment remains attached to it, that creature becomes a copy of a creature card exiled with this Equipment").
// A permanente a que o anexo está preso usa os valores copiáveis da carta de criatura exilada por ele (o.exPor do op exilar).
// Soltou ou o anexo saiu: volta ao que era (nada guardado no objeto; é lido a cada vez). A varredura só liga depois que
// alguma carta com anexadaCopia foi lida (M.carta), para não pesar nas outras partidas.
import { M, type Estado, type Obj } from '../nucleo';

const base0 = M.dadoBase, carta0 = M.carta; let ligada = false;
M.carta = (n: string) => { const c = carta0(n); if (c && c.anexadaCopia) ligada = true; return c; };
const exiladaPor = (e: Estado, X: Obj): Obj | undefined => {
  for (const J of e.jogs) for (const id of J.zonas.exilio) {
    const c = e.objs[id];
    if (c.exPor && c.exPor.id === X.id && c.exPor.ts === X.ts && !c.faceBaixo && (M.carta(c.n).tipos || []).includes('Creature')) return c;
  }
  return undefined;
};
M.dadoBase = (e: Estado, o: Obj) => {
  if (!ligada || o.zona !== 'campo' || o.faceBaixo) return base0(e, o);
  for (const id of e.campo) {
    const X = e.objs[id]; if (!X.anexo || X.anexo.id !== o.id || X.anexo.ts !== o.ts || X.faceBaixo) continue;
    // sem M.temTipo: ele lê o dadoBase (laço); "attached to a creature": a criatura pelos valores copiáveis dela
    if (base0(e, X).anexadaCopia !== 'exiladaPorEste' || !(base0(e, o).tipos || []).includes('Creature')) continue;
    const c = exiladaPor(e, X); if (!c) continue;
    const { faces, forma, ...d } = M.dadoFace(M.carta(c.n), null); return d;   // 707.2: só a face da frente, valores copiáveis
  }
  return base0(e, o);
};
