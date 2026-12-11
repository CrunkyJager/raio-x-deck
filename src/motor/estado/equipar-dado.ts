// src/motor/estado/equipar-dado.ts — equipar dado por camada (CR 702.6, 613.1f): Puresteel Paladin dá "equip {0}" aos
// Equipamentos; a kw está no kwDe, mas o dado impresso não a tem. Vira habilidade ativada igual à impressa (equiparDe).
import { M, type Ativada, type Estado, type Obj } from '../nucleo';
import { equiparDe } from './jogo';

/** b = as ativadas do objeto; soma as de equipar que só as camadas dão (a mesma kw = a mesma habilidade: k estável) */
export const comEquipDado = (e: Estado, o: Obj, b: Ativada[]) => {
  if (o.zona !== 'campo' || !(M.dadoDe(e, o).sub || []).includes('Equipment')) return b;
  const d = M.dadoDe(e, o).kw || [], x = M.kwDe(e, o).filter(k => k.k === 'equipar' && !d.includes(k));
  return x.length ? b.concat(x.map(equiparDe)) : b;
};
