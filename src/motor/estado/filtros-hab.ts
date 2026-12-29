// src/motor/estado/filtros-hab.ts — filtros de poder/resistência e de habilidades ativadas, tirados do filtros.ts (teto de tamanho, 23/12).
import { M, type Dado, type Estado, type Filtro, type Obj } from '../nucleo';

/** false = o objeto não bate nalgum destes campos do filtro (os outros campos ficam no M.bate) */
export function bateHabPt(e: Estado, o: Obj, f: Filtro, d: Dado, ctx?: any): boolean {
  // poderAcimaBase "power greater than its base power" (Kutzil; base = P do dado, 7b, sem 7c–d)
  // resistAcimaPoder: "toughness greater than its power" (Fecund Greenshell)
  if (f.poderAcimaBase && !(M.temTipo(e, o, 'Creature') && M.poder(e, o) > ((d.pt || [0])[0] || 0))) return false;
  if (f.resistAcimaPoder && !(M.temTipo(e, o, 'Creature') && M.resistencia(e, o) > M.poder(e, o))) return false;
  if (f.comHabMana !== undefined && (d.atv || []).some((h: any) => h.deMana) !== !!f.comHabMana) return false;   // "with a mana ability" (605.1a)
  // "activated ability with {T} in its cost" (Magewright's Stone): as de mana e as dadas por outros também (atvDe)
  if (f.comAtvVirar !== undefined && M.atvDe(e, o).some((h: any) => !!h.custo?.virar) !== !!f.comAtvVirar) return false;
  // "with activated abilities" (artesanato da The Enigma Jewel, 602.1): as do dado/dadas (atvDe) e as palavras-chave que são habilidade ativada
  if (f.comAtv !== undefined && (M.atvDe(e, o).length > 0 || (d.kw || []).some((k: any) => KW_ATV.has(k.k))) !== !!f.comAtv) return false;
  // "with the same name as a card exiled with [this]" (Godsend): o nome de uma das exiladas por esta (exPor, 607.2a)
  if (f.nomeDeExilada && !(ctx && e.objs[ctx.este] && M.exiladasPor(e, e.objs[ctx.este]).some((x: Obj) => x.n === d.n))) return false;
  return true;
}
const KW_ATV = new Set(['equipar', 'ciclar', 'tripular', 'desenterrar', 'ninjutsu', 'embalsamar', 'eternizar', 'reconfigurar', 'fortificar', 'transmutar']);
