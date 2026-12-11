// src/motor/estado/dano-combate.ts — quanto dano de combate a criatura causa (CR 510.1a). Normalmente o poder; com a
// estática danoPelaResist (Huatli, the Sun's Heart: "each creature you control assigns combat damage equal to its toughness
// rather than its power"), a resistência. O afeta é o filtro de quem segue a regra, lido do ponto de vista de quem controla a fonte.
import { M, type Estado, type Estatica, type Obj } from '../nucleo';

const segueResist = (e: Estado, o: Obj) => M.indiceCampo(e).est.some((id: number) => {
  const F = e.objs[id];
  return (M.dadoDe(e, F).est || []).some((s: Estatica) => s.modo === 'danoPelaResist' && !!s.afeta && typeof s.afeta === 'object'
    && M.bate(e, o, s.afeta, { voce: F.ctrl, este: F.id }));
});
M.poderDeDano = (e: Estado, o: Obj) => segueResist(e, o) ? M.resistencia(e, o) : M.poder(e, o);
