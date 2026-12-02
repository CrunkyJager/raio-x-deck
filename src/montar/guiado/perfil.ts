/* Montar guiado: perfil dos comandantes (temas e tribo) e a lista de comandantes da base. */
import type { Carta } from '../../analise/analise';
import { base, raioX, carta, type Dic } from './base';
import { ordena } from './cores';

// ---------- comandantes: perfil (temas e tribo) ----------
export let TIPOS_CRI: Set<string> | null = null;
export function tiposCriatura() {
  if (TIPOS_CRI) return TIPOS_CRI;
  const s = new Set<string>();
  for (const x of base.indice()) if (/Creature/.test(x.t)) for (const t of raioX.subtypes(carta(x.n))) if (t.length > 2) s.add(t);
  if (base.temIndice()) TIPOS_CRI = s; return s;
}
export const PLURAL: Dic<string> = { Elf: 'Elves', Dwarf: 'Dwarves', Wolf: 'Wolves', Werewolf: 'Werewolves', Fungus: 'Fungi', Sphinx: 'Sphinxes', Fox: 'Foxes', Ox: 'Oxen', Mouse: 'Mice', Octopus: 'Octopuses', Djinn: 'Djinn', Leech: 'Leeches', Witch: 'Witches', Lynx: 'Lynxes', Phoenix: 'Phoenixes', Thief: 'Thieves' };
export function triboDe(c: Carta) {
  const o = (c.o || '').split('\n//\n')[0];
  const tipos = tiposCriatura();
  const achou: string[] = [];
  for (const t of tipos) {
    const pl = PLURAL[t] || t + 's';
    const rx = new RegExp(`\\b${pl}\\b|\\b(?:other|another) ${t}\\b|\\b${t} (?:spells?|cards?|creatures? you control|you control)\\b|\\bnon-?${t}\\b`);
    if (rx.test(o)) achou.push(t);
  }
  if (!achou.length) return '';
  const proprios = raioX.subtypes(c);
  return achou.find(t => proprios.includes(t)) || achou[0];
}
export const PERF = new Map<string, { temas: string[]; tribo: string }>();
export function perfil(n: string) {
  if (PERF.has(n)) return PERF.get(n)!;
  const c = carta(n);
  const p = { temas: [...raioX.themesOf(c)], tribo: triboDe(c) };
  PERF.set(n, p); return p;
}
export let CMDS: { n: string; k: string; pt: string; ci: string; r: number; usd: number }[] | null = null;
export function comandantes() {
  if (CMDS) return CMDS;
  const l = base.indice().filter(x => !x.ban && base.canBeCommander(carta(x.n))).map(x => ({ n: x.n, k: x.k, pt: x.pt, ci: ordena(x.ci || ''), r: x.r, usd: carta(x.n).usd || 0 }));
  if (base.temIndice()) CMDS = l;   // T49: só guarda com o banco inteiro (base.temIndice() completo)
  return l;
}
