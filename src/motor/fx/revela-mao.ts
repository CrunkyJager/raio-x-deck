// src/motor/fx/revela-mao.ts — "Target opponent reveals their hand. You choose a card from it" (Pelakka Predation): mostra a mão de
// j e devolve quem escolhe o descarte (fx/zonas.ts descartar, decide 'voce').
import { M, type Estado } from '../nucleo';

M.revelaMaoA = (e: Estado, j: number, quem: number) => {
  M.log(e, e.jogs[j].nome, 'revela a mão:', e.jogs[j].zonas.mao.map((id: number) => e.objs[id].n).join(', '));
  return quem;
};
