// src/motor/qtd-diferenca.ts — o que a quantidade soma e subtrai depois da conta (M.qtdConta, contagem.ts)
// soma: número ou quantidade contada (Wyll). menos: "equal to the difference" — outra quantidade contada subtraída antes
// do piso 0 de quem usa (qtdDe): Ancient Cellarspawn (VM da mágica menos a mana gasta para conjurá-la, 601.2h).
import { M, type Ctx, type Estado, type Quantidade } from './nucleo';

M.somaQtd = (e: Estado, q: Quantidade, ctx: Ctx) =>
  (q.soma && typeof q.soma === 'object' ? M.qtd(e, q.soma, ctx) || 0 : q.soma || 0) - (q.menos ? M.qtd(e, q.menos, ctx) || 0 : 0);
// menos só com quantidade contada (número fixo é o soma negativo)
M.menosOk = (q: Quantidade, qtdOk: (x: Quantidade) => boolean) =>
  q.menos === undefined || (!!q.menos && typeof q.menos === 'object' && qtdOk(q.menos));
