// src/analise/conceito.ts — T61: a ideia do deck que a pessoa escreve nas Trocas (o texto fica em est.conc; ler/gravar no navegador é da tela). Saiu do analise.ts sem mudar o código.
import type { Carta, Analise } from './tipos';
import { lookupName, themesOf, subtypes, isLand } from './cartas';
import { est } from './estado';

// ---------- conceito do deck: a ideia que as trocas seguem ----------
export const CONCEITOS: { k: string; n: string; rx: RegExp; [k: string]: any }[] = [
  { k: 'voltron', n: 'Auras e equipamentos', rx: /aura|equipamento|equip|voltron/i },
  { k: 'tokens', n: 'Fichas', rx: /ficha|tokens?\b/i },
  { k: 'counters', n: 'Marcadores +1/+1', rx: /marcador|\+1\/\+1|counters?\b/i },
  { k: 'graveyard', n: 'Cemitério', rx: /cemit[eé]rio|graveyard|reanima|recurs/i },
  { k: 'artifacts', n: 'Artefatos', rx: /artefato|artifact/i },
  { k: 'enchant', n: 'Encantamentos', rx: /encantamento|enchant/i },
  { k: 'spells', n: 'Mágicas', rx: /m[aá]gicas?|instant[aâ]ne|feiti[cç]o|spellslinger/i },
  { k: 'sac', n: 'Sacrifício e morte', rx: /sacrif|aristocrat|morre|morte/i },
  { k: 'life', n: 'Ganho de vida', rx: /ganh\w* (de )?vida|lifegain|life ?gain/i },
  { k: 'lands', n: 'Terrenos (landfall)', rx: /landfall|terrenos? extras?/i },
  { k: 'combat', n: 'Ataque e combate', rx: /ataqu|atacar|combate|aggro|agressiv|bater/i },
  { k: 'draw', n: 'Comprar muitas cartas', rx: /comprar muit|card draw|compra/i },
  { k: 'flying', n: 'Voar', rx: /\bvoa|voador|flying/i },
  { k: 'tribe', n: 'Tribo', rx: /tribal|tribo/i },
];
export const MODOS = [['seguir', 'Seguir a ideia'], ['preferir', 'Preferir a ideia (aceita fora se for bem melhor)'], ['so', 'Só dentro da ideia'], ['livre', 'Livre (ignorar a ideia)']];
export const concKey = (A: Analise) => 'raiox:conceito:' + A.cmds.map((c: Carta) => c.name).join('+');
export function concDetected(A: Analise) { const t = est.conc.text || ''; const on = new Set(CONCEITOS.filter(x => x.rx.test(t)).map(x => x.k)); if (A.tribe && new RegExp('\\b' + A.tribe![0].toLowerCase().slice(0, 5), 'i').test(t)) on.add('tribe'); return on; }
export function concOn(A: Analise) { const on = concDetected(A); for (const [k, v] of Object.entries(est.conc.man || {})) v ? on.add(k) : on.delete(k); if (!A.tribe) on.delete('tribe'); return on; }
export function fitsK(A: Analise, c: Carta, k: string) {
  if (k === 'tribe') return !!(A.tribe && subtypes(c).includes(A.tribe![0]));
  if (k === 'flying') return /Flying/.test(c.o);
  return themesOf(c, new Set([k])).has(k);
}
// null = sem ideia (não pesa); true/false = encaixa ou não
export function conceptFit(A: Analise, c: Carta) { if (est.conc.mode === 'livre' || isLand(c)) return null; const on = A._concOn || concOn(A); if (!on.size) return null; return [...on].some(k => fitsK(A, c, k)); }
export const namesFrom = (txt: string) => String(txt || '').split(/[\n,;]+/).map(s => s.trim()).filter(Boolean);
export function resolveNames(txt: string) { const ok: any[] = [], bad: string[] = []; for (const n of namesFrom(txt)) { const k = lookupName(n.replace(/^\d+\s*x?\s+/i, '')); k ? ok.push(k) : bad.push(n); } return { ok, bad }; }
