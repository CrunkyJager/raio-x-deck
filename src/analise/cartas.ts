// src/analise/cartas.ts — T61: base de cartas: nome → carta, leitura da lista, temas e funções. Saiu do analise.ts sem mudar o código.
import type { Carta, Dic } from './tipos';
import { bancoRaiox, papelIA, carregarIndice, nomesDoBanco } from '../dados/porta';
import { perfilBanco, ehMetamorfo, limiteCopias } from './banco';
export { limiteCopias };
import { est } from './estado';
import { separarSubtipos } from './subtipos';

// ---------- base de cartas ----------
await carregarIndice();   // T49: sem o cards-db.js no index, os nomes vêm do db/indice.json; as cartas, por identidade (run)
export const DB = bancoRaiox();
export const F: Dic<number> = Object.fromEntries(DB.fields.map((f: string, i: number) => [f, i]));
const TAGS: string[] = DB.tags;
export const IDX: Dic<string> = {};
for (const n of nomesDoBanco()) {
  IDX[norm(n)] = n;
  const front = n.split(' // ')[0]; if (!IDX[norm(front)]) IDX[norm(front)] = n;
}
for (const [fn, real] of Object.entries<string>(DB.alias || {})) { if (!IDX[norm(fn)]) IDX[norm(fn)] = real; }
export function norm(s: string): string { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim(); }
export function C(name: string): Carta | null {
  const e = DB.cards[name]; if (!e) return null;
  return { name, m: e[F.m], v: e[F.v], t: e[F.t], o: e[F.o], ci: e[F.ci], r: e[F.r], gc: !!e[F.gc], pm: e[F.pm], usd: e[F.usd], ban: !!e[F.ban], tags: e[F.tags].map((i: number) => TAGS[i]), p: F.p != null ? e[F.p] : '' };
}

// ---------- leitura da lista ----------
export const ANY_NUMBER = /A deck can have any number of cards named|A deck can have up to (seven|nine) cards named/;
// nomes em português: carregados de dados/nomes-pt.json quando existe ({"nome em português": "English name"})
export const PTIDX: Dic<string> = {};
export function addPtNames(map: Dic<string> | null) { for (const [pt, en] of Object.entries(map || {})) { const k = IDX[norm(en)] || (DB.cards[en] ? en : null); if (k && !PTIDX[norm(pt)]) PTIDX[norm(pt)] = k; } }
export function lookupName(name: string): string | null {
  const tries = [name, name.split(' // ')[0], name.split(' / ')[0]];
  for (const t of tries) { const k = IDX[norm(t)] || PTIDX[norm(t)]; if (k) return k; }
  return null;
}
// seções que aparecem nas exportações (Moxfield, Archidekt, LigaMagic, MTGO, MTGA), em inglês e português
const SEC_CMD = /^(commanders?|comandantes?|cmdr)$/;
const SEC_MAIN = /^(deck|main|mainboard|lista|companion|companheiro|creatures?|criaturas?|lands?|terrenos?|artifacts?|artefatos?|enchantments?|encantamentos?|instants?|instant[aâ]neas?|m[aá]gicas instant[aâ]neas|sorcer(y|ies)|feiti[cç]os?|planeswalkers?|batalhas?|battles?|other|outros?)$/;
const SEC_OUT = /^(sideboard|maybeboard|maybe|considering|side|reserva|tokens?|fichas?)\b/;
export function parseList(text: string) {
  const out = { cards: [] as string[], cmdHint: [] as string[], unknown: [] as string[] };
  let section = 'main';
  for (const raw of text.split(/\r?\n/)) {
    let line = raw.trim(); if (!line) continue;
    const head = line.replace(/^(\/\/|#)\s*/, '').replace(/:$/, '').replace(/\s*\(\d+\)$/, '').trim().toLowerCase();
    if (SEC_CMD.test(head)) { section = 'cmd'; continue; }
    if (SEC_MAIN.test(head)) { section = 'main'; continue; }
    if (SEC_OUT.test(head)) { section = 'out'; continue; }
    if (/^(\/\/|#)/.test(line) || section === 'out') continue;
    const isCmdTag = /\*CMDR\*|\[commander\]|\(commander\)/i.test(line);
    line = line.replace(/\*[A-Za-z]+\*/g, '').replace(/\[commander\]|\(commander\)/ig, '').replace(/\s+#.*$/, '').trim();
    // quantidade: "1 ", "1x ", "x1 "
    let q = 1; let m = line.match(/^(\d+)\s*x?\s+(.+)$/i) || line.match(/^x(\d+)\s+(.+)$/i);
    if (m) { q = +m[1]; line = m[2]; }
    // edição e número: "[SET]", "[SET:123]", "(SET) 123", " - SET", foil " F" / "*F*"
    let name = line.replace(/\s+\[[^\]]*\]\s*(\d+\S*)?$/, '').replace(/\s+\([A-Za-z0-9]{2,6}\)(\s+[\w★-]+)?$/, '').replace(/\s+[fF]$/, '').trim();
    const key = lookupName(name) || lookupName(line);
    if (!key) { out.unknown.push(name); continue; }
    if (section === 'cmd' || isCmdTag) out.cmdHint.push(key);
    for (let i = 0; i < q; i++) out.cards.push(key);
  }
  return out;
}
export function canBeCommander(c: Carta) { return (/Legendary/.test(c.t.split(' // ')[0]) && /Creature/.test(c.t.split(' // ')[0])) || /can be your commander/.test(c.o); }
export function guessCommanders(p: { cards: string[]; cmdHint: string[] }): string[] {
  if (p.cmdHint.length) return [...new Set(p.cmdHint)].slice(0, 2);
  const legends = ([...new Set(p.cards)].map(C) as Carta[]).filter(canBeCommander);
  const allCI = new Set(p.cards.map(n => C(n)!.ci).join('').split(''));
  // o comandante cobre toda a identidade de cor do deck
  const covers = legends.filter(l => [...allCI].every(c => l.ci.includes(c)));
  const first = C(p.cards[0]);
  if (first && canBeCommander(first) && covers.some(l => l.name === first.name)) return [first.name];
  if (covers.length) return [covers.sort((a, b) => (a.r || 1e6) - (b.r || 1e6))[0].name];
  return legends.length ? [legends[0].name] : [];
}

// ---------- temas ----------
export const THEMES: { k: string; n: string; rx: RegExp; type?: RegExp; typeIfCmd?: RegExp }[] = [
  { k: 'voltron', n: 'Auras e equipamentos', rx: /Equipped creature|Enchanted creature|\bEquip\b|Aura spell|Equipment you control|Aura you control|attached to/, type: /Aura|Equipment/ },
  { k: 'tokens', n: 'Fichas', rx: /create[^.]*tokens?|tokens? you control/i },
  { k: 'counters', n: 'Marcadores +1/+1', rx: /\+1\/\+1 counter/ },
  { k: 'graveyard', n: 'Cemitério', rx: /from (your|a) graveyard|graveyard to|mill|in your graveyard|dredge|flashback|escape|unearth/i },
  { k: 'artifacts', n: 'Artefatos', rx: /artifacts? you control|artifact spell|artifact enters|artifact creature|artifact card|Treasure|for each artifact|Metalcraft|Affinity for artifacts|Improvise/i, typeIfCmd: /Artifact/ },
  { k: 'enchant', n: 'Encantamentos', rx: /enchantments? you control|enchantment spell|Constellation|enchantment enters/i, typeIfCmd: /Enchantment/ },
  { k: 'spells', n: 'Mágicas (instantâneas e feitiços)', rx: /instant or sorcery|noncreature spell|Magecraft|Prowess|copy (target|that) (instant|spell)/i },
  { k: 'sac', n: 'Sacrifício e morte', rx: /Sacrifice (a|another) (creature|permanent|artifact)|whenever (a|another) (creature|nontoken creature) (you control )?dies|whenever .* dies/i },
  { k: 'life', n: 'Ganho de vida', rx: /whenever you gain life|gain \d+ life|lifelink/i },
  { k: 'lands', n: 'Terrenos (landfall)', rx: /Landfall|whenever a land enters|additional land|play lands from/i },
  { k: 'combat', n: 'Ataque e combate', rx: /whenever [^.]* attacks|additional combat|extra combat|attacking creatures|haste|double strike|deals combat damage to a player/i },
  { k: 'draw', n: 'Comprar muitas cartas', rx: /whenever you draw|second card each turn|draw (two|three|an additional)/i },
];
export function themesOf(c: Carta, cmdThemes?: Set<string> | null) {
  const out = new Set<string>();
  for (const th of THEMES) if (th.rx.test(c.o) || (th.type && th.type.test(c.t)) || (cmdThemes && th.typeIfCmd && cmdThemes.has(th.k) && th.typeIfCmd.test(c.t.split(' // ')[0]))) out.add(th.k);
  return out;
}
export function subtypes(c: Carta): string[] { const right = (c.t.split(' // ')[0].split(' — ')[1] || ''); return /Creature|Kindred|Tribal/.test(c.t) ? separarSubtipos(right) : []; }

/** T67: as tribos do deck: a maior (A.tribe) e as outras que o comandante pede pelo banco (Rin and Seri: Cat e Dog) */
export function tribosDe(A: { tribe: [string, number] | null; tribos?: string[] }): string[] { return A.tribos || (A.tribe ? [A.tribe[0]] : []); }
/** T67: a carta é da tribo: tem um dos tipos ou é metamorfo (todos os tipos; pelo banco) */
export function ehDaTribo(c: Carta, tribos: string[]): boolean {
  if (!tribos.length || !/Creature|Kindred|Tribal/.test(c.t)) return false;
  return subtypes(c).some(s => tribos.includes(s)) || (!est.semBanco && ehMetamorfo(c.name));
}

// ---------- funções ----------
export const ROLES: { k: string; n: string; tags: string[]; rx?: RegExp }[] = [
  { k: 'ramp', n: 'Ramp', tags: ['ramp', 'mana-rock', 'mana-dork', 'land-ramp', 'ritual', 'cost-reducer'] },
  { k: 'draw', n: 'Compra de cartas', tags: ['draw', 'card-advantage', 'impulse-draw'] },
  { k: 'removal', n: 'Remoção pontual', tags: ['spot-removal', 'creature-removal', 'artifact-removal', 'enchantment-removal'] },
  { k: 'wipe', n: 'Limpa-mesa', tags: ['board-wipe'] },
  { k: 'protect', n: 'Proteção', tags: ['protection', 'gives-hexproof', 'gives-indestructible'] },
  { k: 'counter', n: 'Contramágica', tags: ['counterspell'] },
  { k: 'recursion', n: 'Recursão', tags: ['recursion', 'reanimate'] },
  { k: 'tutor', n: 'Tutores', tags: ['tutor'] },
  { k: 'threat', n: 'Ameaça / finalizador', tags: [] },
  { k: 'drain', n: 'Dreno e dano aos oponentes', tags: ['lifedrain', 'group-slug', 'burn-player'], rx: /each opponent loses|deals? \d+ damage to each opponent|loses life equal|Extort/ },
  { k: 'tokens', n: 'Fichas', tags: [], rx: /create[^.]*tokens?/i },
  { k: 'copy', n: 'Cópia e clone', tags: ['clone', 'copy-permanent', 'copy-spell'], rx: /enter as a copy|Copy target|create a token that's a copy/ },
  { k: 'blink', n: 'Sumir e voltar (blink)', tags: ['flicker'], rx: /exile [^.]*then return (it|that card|those cards) to the battlefield/ },
  { k: 'stax', n: 'Travar os oponentes', tags: ['tax', 'hatebear', 'lockdown', 'cost-increaser'], rx: /opponents? can't (cast|activate|search|draw)|can't cast spells|cost \{\d\} more|No more than (one|two) creatures? can|Nonbasic lands are|opponents control enter tapped|If an opponent would search/ },
  { k: 'amplify', n: 'Multiplicadores (gatilho, mana, desvirar)', tags: ['trigger-doubler', 'mana-doubler', 'untapper'], rx: /triggers? an additional time|Untap all|twice that many|double the (power|number|amount)|deals? (double|triple|twice|three times) that damage|lose twice that much|that much damage plus|put that many plus/i },
  { k: 'combat', n: 'Bônus de combate e evasão', tags: ['gives-unblockable', 'gives-evasion', 'anthem', 'combat-trick', 'gives-trample', 'gives-haste'], rx: /creatures you control get \+|can't be blocked|gain trample|double strike/ },
  { k: 'gyhate', n: 'Contra cemitério', tags: ['graveyard-hate'] },
  { k: 'sac', n: 'Sacrifício', tags: ['sacrifice-outlet', 'edict'] },
  { k: 'steal', n: 'Roubar permanentes', tags: ['theft', 'threaten'] },
  { k: 'cardflow', n: 'Filtrar a mão (descartar e comprar)', tags: ['discard-outlet', 'wheel', 'cantrip'] },
  { k: 'lifegain', n: 'Ganho de vida', tags: ['lifegain'] },
  { k: 'counters', n: 'Marcadores +1/+1', tags: ['counters-matter'] },
  { k: 'animate', n: 'Animar permanentes', tags: ['animate'] },
  { k: 'extra', n: 'Turno ou combate extra', tags: ['extra-turn', 'extra-combat'] },
  { k: 'politics', n: 'Política (goad, monarca, acordos)', tags: [], rx: /\bGoad|goaded|become the monarch|the monarch|Council's dilemma|Will of the council|each player may/ },
  { k: 'speed', n: 'Acelerar o jogo (flash, de graça)', tags: [], rx: /as though (it|they) had flash|without paying (its|their) mana costs?|begin the game with it on the battlefield/ },
  { k: 'body', n: 'Corpo (criatura sem habilidade relevante)', tags: [] },
  { k: 'enabler', n: 'Habilitador de sinergia', tags: [] },
  { k: 'wincon', n: 'Plano de vitória ou defesa', tags: [] },
];
// T44: as funções vêm do banco próprio (src/analise/banco.ts: o que a carta faz, escrito do Oracle). Etiqueta do Scryfall e
// regex ficam de reserva: carta fora do banco, carta com frase em `falta`, e as funções de tema que o banco ainda não
// separa bem (SEMPRE_RESERVA: multiplicar, combate, acelerar). Travar e política vêm das marcas da T32 (banco.ts).
const SEMPRE_RESERVA = new Set(['amplify', 'combat', 'speed']);
export function rolesOf(c: Carta) {
  const s = new Set<string>(), pb = est.semBanco ? null : perfilBanco(c.name);
  for (const r of ROLES) if (!pb || pb.falta || SEMPRE_RESERVA.has(r.k)) { if (r.tags.some(t => c.tags.includes(t)) || (r.rx && r.rx.test(c.o))) s.add(r.k); }
  if (pb) for (const k of pb.f) s.add(k);
  if (s.has('wipe')) s.delete('removal');
  const ia = papelIA(c.name); if (ia) for (const k of ia.p) s.add(k);
  const front = c.t.split(' // ')[0], o = c.o.split('\n//\n')[0];
  if (!pb && /can't lose the game|win the game|opponents can't win|loses the game|Creatures can't attack you unless/.test(o)) s.add('wincon');
  if (!pb && /choose new targets? for target spell|change the target of target spell|Counter target (spell|activated|triggered)/i.test(o)) s.add(/Counter target/.test(o) ? 'counter' : 'protect');
  const pw = parseInt(String(c.p || '').split(' // ')[0]);
  if (/Planeswalker/.test(front) || (/Creature/.test(front) && ((pw >= 5) || (pw >= 3 && /Flying|Trample|Menace|Double strike|Infect|Indestructible/i.test(o)) || /power is equal to the number|\*/.test(String(c.p || ''))))) s.add('threat');
  return s;
}
export const fmtD = (x: number | string, d = 1) => (+x).toFixed(d).replace('.', ',');
export const isLand = (c: Carta) => /Land/.test(c.t.split(' // ')[0]);
export const transforma = (c: Carta) => /\(Transforms from|transform (it|this|~)|, transform\b|then transform/i.test(c.o || '');
export const isMdfcLand = (c: Carta) => !isLand(c) && /Land/.test(c.t.split(' // ')[1] || '') && !transforma(c);

// ---------- análise ----------
export const fmt = (n: number) => (Number.isInteger(n) ? n : n.toFixed(1));
// tutor para o bracket: procura carta no grimório que não seja só terreno (Rampant Growth não conta)
export const isTutor = (c: Carta) => c.tags.includes('tutor') && /search(?:es)? your library for/i.test((c.o || '').split('\n//\n')[0]) && !/land|forest|plains|island|swamp|mountain/i.test(((c.o || '').match(/search(?:es)? (?:your|their) library for [^.]*/i) || [''])[0]);
export const COLORNAME: Dic<string> = { W: 'Branco', U: 'Azul', B: 'Preto', R: 'Vermelho', G: 'Verde' };
export const COLORADJ: Dic<string> = { W: 'brancos', U: 'azuis', B: 'pretos', R: 'vermelhos', G: 'verdes' };
export function roleNames(c: Carta): string[] { return [...rolesOf(c)].filter(k => k !== 'body' && k !== 'enabler').map(k => (ROLES.find(r => r.k === k) || <Partial<typeof ROLES[number]>>{}).n).filter(Boolean) as string[]; }
export function listPt(a: string[]) { return a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]; }
