// src/motor/pilha/tramar.ts — tramar (plot, 702.170), saído de pilha/conjurar.ts (23/12): a ação especial da mão; o custo passa
// pela redução de ação especial (M.custoAcao, mana-reducao.ts: Doc Aurlock). Conjurar a tramada: porTrama (conjurar.ts).
import { M, type Estado, type Obj, type PalavraChave } from '../nucleo';
import { plano } from './custos';
import { pagarMana } from './pagar';
import { auraNaoConjura } from './conjurar';
const kwsDe = (e: Estado, o: Obj): PalavraChave[] => M.dadoDe(e, o).kw || [];

M.tramaDe = (e: Estado, o: Obj) => {
  const k = kwsDe(e, o).find(x => x.k === 'tramar' && x.custo); return k ? M.custoAcao(e, o.dono, o, 'tramar', k.custo) : null;
};
M.podeTramar = (e: Estado, j: number, o: Obj) => o.zona === 'mao' && o.dono === j && M.velFeitico(e, j) && !!M.tramaDe(e, o)
  && !auraNaoConjura(e, j, o, M.dadoDe(e, o)) && !!plano(e, j, M.tramaDe(e, o), 0, null, o);
M.tramar = (e: Estado, j: number, id: number) => {
  const o = e.objs[id], c = M.tramaDe(e, o), pl = M.podeTramar(e, j, o) && plano(e, j, c, 0, null, o); if (!pl) return;
  pagarMana(e, j, pl, c, 0);
  M.mover(e, id, 'exilio'); o.tramado = e.turno.n;   // face para cima (702.170b)
  M.log(e, e.jogs[j].nome, 'trama', o.n); M.agiu(e, j);
};
