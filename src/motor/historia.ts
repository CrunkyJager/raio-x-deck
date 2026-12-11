// src/motor/historia.ts — Storied (cartas do Hobbit: Óin, Balin, Thorin…): "If you control three or more artifacts,
// legendaries, and/or Sagas, you have an enduring story for the rest of the game." Mesmo molde da bênção da cidade
// (ascender, M.bencao em estado/filtros.ts): com uma permanente com a palavra-chave 'historiada' e 3+ permanentes que são
// artefato, lendária ou Saga (cada uma conta uma vez), o jogador fica com a história duradoura para sempre (J.historia).
// Checado nas ABE (turno.ts, junto da bênção) e ao ler a condição {palavra: 'enduringStory'}.
import { M, type Ctx, type Estado } from './nucleo';

const contaParaHistoria = (e: Estado, id: number) => {
  const o = e.objs[id], d = M.dadoDe(e, o);
  return M.temTipo(e, o, 'Artifact') || (d.super || []).includes('Legendary') || (d.sub || []).includes('Saga');
};
M.historia = (e: Estado, j: number) => {
  const J = e.jogs[j]; if (!J || J.historia) return !!(J && J.historia);
  const meus = e.campo.filter(id => e.objs[id].ctrl === j);
  if (M.lote(() => meus.some(id => M.temKw(e, e.objs[id], 'historiada')) && meus.filter(id => contaParaHistoria(e, id)).length >= 3)) {
    J.historia = true; M.loteMesmo(e, false); M.log(e, J.nome, 'tem uma história duradoura');
  }
  return !!J.historia;
};
M.PALAVRA.enduringStory = (e: Estado, ctx: Ctx) => M.historia(e, ctx.voce);   // "as long as you have an enduring story"
