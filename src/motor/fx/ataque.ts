// src/motor/fx/ataque.ts — "não pode atacar você nem os planeswalkers que você controla" vindo de uma permanente
// (est naoPodeAtacar com afeta filtro e contra {jog:'voce'}: Eriette of the Charmed Apple, CR 508.1c; contra 'dono': Alexios). Fica fora do
// combate.ts (teto de tamanho, 10/12). Devolve os jogadores que aquela criatura não pode atacar (nem os planeswalkers deles).
import { M, type Estado, type Estatica, type Obj } from '../nucleo';
M.naoAtacaEst = (e: Estado, id: number): number[] => {
  const o = e.objs[id], r: number[] = [];
  if ((M.dadoDe(e, o).est || []).some((s: Estatica) => s.modo === 'naoPodeAtacar' && s.afeta === 'este' && s.contra?.jog === 'dono')) r.push(o.dono);
  for (const fid of M.indiceCampo(e).est) {
    const F = e.objs[fid];
    for (const s of (M.dadoDe(e, F).est || []) as Estatica[]) {
      if (s.modo !== 'naoPodeAtacar' || !s.contra || s.contra.jog !== 'voce' || !s.afeta || typeof s.afeta !== 'object') continue;
      try { if (M.bate(e, o, { ...s.afeta, zona: 'campo' }, { voce: F.ctrl, este: F.id })) r.push(F.ctrl); } catch (_) { /* filtro que o motor não lê */ }
    }
  }
  return r;
};
// "can't be sacrificed" (Alexios, CR 701.21): fora das escolhas de sacrifício (efeito e custo) e o sacrifício dito não acontece
M.naoSacrificavel = (e: Estado, o: Obj) => (M.dadoDe(e, o).est || []).some((s: Estatica) => s.modo === 'naoPodeSerSacrificada' && s.afeta === 'este');
