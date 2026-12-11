// src/motor/estado/poder-tripular.ts — com quanto poder a criatura conta para tripular (CR 702.122a). Normalmente o poder;
// com a estática tripulaComMais (o Piloto do Prodigy's Prototype: "This token crews Vehicles as though its power were 2
// greater"), o poder + qtd. Só vale para tripular: o poder dela no resto do jogo não muda.
import { M, type Estado, type Estatica, type Obj } from '../nucleo';

const mais = (e: Estado, o: Obj) => (M.dadoDe(e, o).est || []).reduce((s: number, x: Estatica) =>
  s + (x.modo === 'tripulaComMais' && x.afeta === 'este' && Number.isInteger(x.qtd) ? (x.qtd as number) : 0), 0);
M.poderTripular = (e: Estado, o: Obj) => M.poder(e, o) + mais(e, o);
// no custo "vire criaturas com poder total N" (pilha/custos.ts, pilha/pagar.ts): o bônus só no tripular (habilidades.ts marca
// virarOutros.tripular); selar N (702.171a) usa o mesmo custo e conta o poder de verdade
M.poderNoCusto = (e: Estado, o: Obj, vo: { tripular?: boolean }) => vo && vo.tripular ? M.poderTripular(e, o) : M.poder(e, o);
