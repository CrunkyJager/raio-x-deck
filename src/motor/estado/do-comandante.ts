// src/motor/estado/do-comandante.ts — estática dada ao comandante (est continuo com doComandante: "Commander creatures you
// own have '…'", as Backgrounds). Lida a cada camadas0 (dados.ts): a fonte passa a ser cada comandante-criatura que quem
// controla a estática possui, e o 'voce' do afeta é quem controla o comandante (113.6/613.1; dois comandantes = duas vezes).
import { M, type Estado, type Obj } from '../nucleo';
/** comandantes-criatura no campo que o controlador de S possui (tipo impresso: temTipo aqui leria as próprias camadas) */
const cmdsDe = (e: Estado, S: Obj) => e.campo.filter(c => {
  const o = e.objs[c]; return o.cmd && o.dono === S.ctrl && (M.dadoDe(e, o).tipos || []).includes('Creature'); });
/** troca cada [fonte, est doComandante] por [comandante, est] */
export const comComandantes = (e: Estado, fontes: [any, any][]) =>
  fontes.flatMap(([x, s]): [any, any][] => s.doComandante ? cmdsDe(e, e.objs[x]).map((c): [any, any] => [c, s]) : [[x, s]]);
