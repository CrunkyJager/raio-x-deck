// src/motor/estado/poder-tripular.ts — com quanto poder a criatura conta para tripular (CR 702.122a) e selar (702.171a).
// Normalmente o poder; com a estática tripulaComMais (o Piloto do Prodigy's Prototype: "This token crews Vehicles as though
// its power were 2 greater") ou selaComMais (o Piloto do Country Roads também sela assim), o poder + qtd. Só vale nesse
// custo: o poder dela no resto do jogo não muda.
import { M, type Estado, type Estatica, type Obj } from '../nucleo';

const mais = (e: Estado, o: Obj, modo: string) => (M.dadoDe(e, o).est || []).reduce((s: number, x: Estatica) =>
  s + (x.modo === modo && x.afeta === 'este' && Number.isInteger(x.qtd) ? (x.qtd as number) : 0), 0);
M.poderTripular = (e: Estado, o: Obj) => M.poder(e, o) + mais(e, o, 'tripulaComMais');
// no custo "vire criaturas com poder total N" (pilha/custos.ts, pilha/pagar.ts): habilidades.ts marca virarOutros.tripular
// ou virarOutros.selar; sem marca (custo escrito na carta), o poder de verdade
M.poderNoCusto = (e: Estado, o: Obj, vo: { tripular?: boolean, selar?: boolean }) =>
  M.poder(e, o) + (!vo ? 0 : vo.tripular ? mais(e, o, 'tripulaComMais') : vo.selar ? mais(e, o, 'selaComMais') : 0);
// "the greatest power among creatures you control" agora (0 sem criatura): pilha.ts guarda ao conjurar (Lifestream's Blessing)
M.maiorPoderDe = (e: Estado, j: number) => e.campo.reduce((m: number, id: number) => {
  const o = e.objs[id]; return o.ctrl === j && M.temTipo(e, o, 'Creature') ? Math.max(m, M.poder(e, o)) : m;
}, 0);
