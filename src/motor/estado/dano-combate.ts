// src/motor/estado/dano-combate.ts — quanto dano de combate a criatura causa (CR 510.1a). Normalmente o poder; com a
// estática danoPelaResist (Huatli, the Sun's Heart: "each creature you control assigns combat damage equal to its toughness
// rather than its power"), a resistência. O afeta é o filtro de quem segue a regra, lido do ponto de vista de quem controla a fonte.
import { M, type Estado, type Estatica, type Obj } from '../nucleo';

// "during your turn" (Baldin, Century Herdmaster): o se da estática, do ponto de vista de quem controla a fonte
const seVale = (e: Estado, s: Estatica, F: Obj) => {
  if (!s.se) return true; try { return !!M.condicao(e, s.se, { voce: F.ctrl, este: F.id }); } catch (_) { return false; } };
const segueResist = (e: Estado, o: Obj) => M.indiceCampo(e).est.some((id: number) => {
  const F = e.objs[id];
  return (M.dadoDe(e, F).est || []).some((s: Estatica) => s.modo === 'danoPelaResist' && !!s.afeta && typeof s.afeta === 'object'
    && M.bate(e, o, s.afeta, { voce: F.ctrl, este: F.id }) && seVale(e, s, F));
});
M.poderDeDano = (e: Estado, o: Obj) => segueResist(e, o) ? M.resistencia(e, o) : M.poder(e, o);
// kw danoComoNaoBloqueada: "you may have this creature assign its combat damage as though it weren't blocked" (510.1c;
// Zilortha, Garruk, Savage Herald −7). Atacante bloqueado com ela: quem ataca escolhe mandar todo o dano ao atacado.
M.comoNaoBloqueada = (e: Estado, at: Obj, j: number, ask: any, alvo: unknown): boolean => !!alvo && M.temKw(e, at, 'danoComoNaoBloqueada')
  && ask(j, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'comoNaoBloqueada', id: at.id, de: at.id }).a === 'sim';
