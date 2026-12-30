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
// a palavra-chave da ativada (702.49 ninjutsu, 702.29 ciclar, 702.6 equipar…): vai no evento 'ativa' e o gatilho filtra por kwAtv
// ("Whenever you activate a ninjutsu ability": Satoru Umezawa)
const KW_MARCA: [string, string][] = [['_ninjutsu', 'ninjutsu'], ['_ciclar', 'ciclar'], ['_equipar', 'equipar'],
  ['_tripular', 'tripular'], ['_eternizar', 'eternizar']];
M.kwDaAtivada = (a: any): string | undefined => (KW_MARCA.find(([m]) => a && a[m]) || [])[1];
// nome único: true = "doesn't have the same name as another permanent you control" (Yenna); 'criaturaOuCemiterio' =
// "… as another creature you control or a creature card in your graveyard" (Guardian Project);
// {f}: "with a different name than each Aura you control" (Light-Paws) — não tem o nome de nenhum outro que bate em f
M.nomeUnicoOk = (e: Estado, o: Obj, nu: any, ctx: any): boolean => {
  if (typeof nu === 'object') return !M.objetosQue(e, nu.f, ctx).some((x: Obj) => x.id !== o.id && x.n === o.n);
  const nm = o.n, voce = ctx.voce, J = e.jogs[voce], cr = nu === 'criaturaOuCemiterio';
  if (e.campo.some(id => id !== o.id && e.objs[id].ctrl === voce && e.objs[id].n === nm && (!cr || M.temTipo(e, e.objs[id], 'Creature')))) return false;
  return !(cr && J && J.zonas.cemiterio.some(id => id !== o.id && e.objs[id].n === nm && M.temTipo(e, e.objs[id], 'Creature')));
};
