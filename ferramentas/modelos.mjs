// ferramentas/modelos.mjs — mede os MODELOS de frase do Oracle (plano estilo Arena, sem Forge; Felipe 04/12).
// Cada carta (Scryfall oracle-cards, legal no Commander) vira frases; cada frase é normalizada num MODELO:
// nome da carta → CARDNAME, números → N, custos de mana → {M}, tipos/subtipos/cores → classe, sem lembrete.
// Depois a fila gulosa: a cada passo entra o modelo que mais COMPLETA cartas (cartas com só ele faltando).
// "Conhecido" de saída = modelos das cartas do banco/cartas sem 'falta' (já temos a tradução de exemplo).
// Uso: node ferramentas/modelos.mjs [--zero] [--top N] [--json arquivo] [--popular N]
//   --zero      começa sem nada conhecido (ignora o banco)
//   --popular N  só as N cartas mais jogadas (edhrec_rank)
//   --pedacos   modelo = pedaço (custo de ativação, gatilho, efeito) em vez da frase inteira
//   --comuns N  lista os N modelos mais frequentes nas cartas incompletas
//   --top N     quantos modelos da fila listar (padrão 40)
//
// MEDIDO 04/12 (--pedacos --popular 5000). Base do leitor composicional (FARSEER):
// Pedaços mais comuns nas 5000 (com --zero; nº de cartas): CUSTO {T} 829 · GAT When CARDNAME enters 533 · Add {M}. 528 ·
//   Flying 416 · CUSTO {M}, {T} 286 · CARDNAME enters tapped. 254 · Draw a card. 226 · CUSTO {M} 191 · Add {M} or {M}. 163 ·
//   Trample 134 · GAT At the beginning of your upkeep 127 · Equip {M} 125 · Add N mana of any color. 121 ·
//   GAT Whenever CARDNAME attacks 112 · Choose N — 103 · GAT At the beginning of your end step 96 · Flash 92 · Vigilance 92 ·
//   CUSTO −N 81 · Activate only as a TIPO. 78.  Sozinhos não destravam nada: são a gramática (custo/gatilho/efeito).
// Faltando de verdade (banco sem falta como conhecido; cartas que têm / que destrava sozinho): Exile target card from a
//   graveyard. 7/0 · Create a token that's a copy of CARDNAME. 6/4 · Create a N/N colorless … token 5/2 · Copy target TIPO
//   spell you control 5/1 · Exile CARDNAME, then return it transformed 5/0 · Paradigm 5/1 · If that spell would be put into
//   your graveyard, exile it instead 5/0 · enters tapped unless opponents control N or more TIPO 5/5 · You may play it this
//   turn 5/0 · It deals N damage to target opponent 5/5. Cauda longa: nenhum pedaço faltando passa de 7 cartas.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import os from 'node:os';

const raiz = new URL('..', import.meta.url).pathname;
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const ZERO = process.argv.includes('--zero');
const TOP = +arg('--top', 40);
const POP = +arg('--popular', 0);
const PEDACOS = process.argv.includes('--pedacos');   // quebra a frase em custo / gatilho / efeito (cada pedaço é um modelo)

const bulk = readdirSync(os.homedir() + '/.cache/raiox/scryfall').filter(a => a.startsWith('oracle-cards')).sort().pop();
let cartas = gunzipSync(readFileSync(os.homedir() + '/.cache/raiox/scryfall/' + bulk)).toString('utf8')
  .split('\n').filter(Boolean).map(l => JSON.parse(l))
  .filter(c => c.legalities?.commander === 'legal' && !['token', 'double_faced_token', 'art_series', 'emblem', 'front_card'].includes(c.layout));
if (POP) cartas = cartas.filter(c => c.edhrec_rank).sort((a, b) => a.edhrec_rank - b.edhrec_rank).slice(0, POP);

// ---- classes de palavra (tiradas das próprias linhas de tipo) ----
const TIPOS_CARTA = ['artifact', 'creature', 'enchantment', 'land', 'planeswalker', 'instant', 'sorcery', 'battle', 'kindred', 'tribal'];
const BASICOS = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];
const SUB_COMPOSTOS = ['Time Lord']; // CR 205.3m: um subtipo só
const subtipos = new Set(SUB_COMPOSTOS);
for (const c of cartas) for (const tl of (c.card_faces ? c.card_faces.map(f => f.type_line) : [c.type_line])) {
  const d = (tl || '').split(' — ')[1]; if (d) for (const s of SUB_COMPOSTOS.reduce((t, x) => t.replace(x, ''), d).split(' ')) if (s && !BASICOS.includes(s)) subtipos.add(s);
}
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const reSub = new RegExp('\\b(' + [...subtipos].sort((a, b) => b.length - a.length).map(esc).join('|') + ')s?\\b', 'g');
const reBas = new RegExp('\\b(' + BASICOS.join('|') + ')(e?s)?\\b', 'g');
const reTipo = new RegExp('\\b(non-?)?(' + TIPOS_CARTA.join('|') + ')(s)?\\b', 'gi');
const reCor = /\b(non)?(white|blue|black|red|green)\b/gi;
const NUM = 'a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|twenty';
const reNumPal = new RegExp(`\\b(${NUM.split('|').slice(2).join('|')})\\b`, 'gi');

function modelo(f, c) {
  let s = f;
  const nomes = new Set([c.name, ...(c.card_faces || []).map(x => x.name)]);
  for (const n of [...nomes]) { const v = n.split(', ')[0]; if (v !== n && v.length > 3) nomes.add(v); const p = n.split(' ')[0]; if (/legendary/i.test(c.type_line) && p.length > 3 && p !== n) nomes.add(p); }
  for (const n of [...nomes].sort((a, b) => b.length - a.length)) s = s.split(n).join('CARDNAME');
  s = s.replace(/\bthis (creature|artifact|enchantment|land|planeswalker|spell|permanent|card|Equipment|Aura|Vehicle|Saga|battle|token|class|Room|Siege|Case)\b/gi, 'CARDNAME');
  s = s.replace(/(\{(?:\d+|[WUBRGCSX]|[WUBRG2C]\/[WUBRGP]|[WUBRG]\/[WUBRG]\/P)\})+/g, '{M}');
  s = s.replace(/[+-]?\d+\/[+-]?\d+/g, m => m.replace(/\d+/g, 'N'));
  s = s.replace(/\b\d+\b/g, 'N').replace(reNumPal, 'N');
  s = s.replace(reBas, 'BASICO').replace(reSub, 'SUBTIPO').replace(reCor, (m, n) => (n ? 'non' : '') + 'COR')
    .replace(reTipo, (m, n) => (n ? 'non' : '') + 'TIPO');
  return s.trim();
}

// ---- frases de uma carta ----
function frases(c) {
  const txt = c.card_faces ? c.card_faces.map(f => f.oracle_text || '').join('\n') : (c.oracle_text || '');
  const kws = (c.keywords || []).map(k => k.toLowerCase());
  const out = [];
  for (let l of txt.replace(/\s*\([^)]*\)/g, '').split('\n')) {
    l = l.trim(); if (!l) continue;
    if (!/^(Choose|•)/.test(l)) l = l.replace(/^[A-Z][^.—:"•]{0,40}? — (?=[A-Z{"])/, '');   // palavra de habilidade / capítulo
    const partes = l.split(/, |; /);
    if (kws.length && partes.every(p => kws.some(k => p.toLowerCase().startsWith(k)))) { out.push(...partes); continue; }
    // quebra em frases fora de aspas
    let aspas = false, ini = 0;
    for (let i = 0; i < l.length; i++) {
      if (l[i] === '"') aspas = !aspas;
      else if (!aspas && l[i] === '.' && l[i + 1] === ' ' && /[A-Z]/.test(l[i + 2] || '')) { out.push(l.slice(ini, i + 1)); ini = i + 2; }
    }
    out.push(l.slice(ini));
  }
  const ms = out.map(f => modelo(f.trim(), c)).filter(Boolean);
  return [...new Set(PEDACOS ? ms.flatMap(pedacos) : ms)];
}

// custo de ativação "…: efeito" e gatilho "When/Whenever/At …, efeito" viram pedaços separados (fora de aspas)
function pedacos(m) {
  const fora = (s, ch) => { let a = false; for (let i = 0; i < s.length; i++) { if (s[i] === '"') a = !a; else if (!a && s.startsWith(ch, i)) return i; } return -1; };
  const out = [];
  const dp = fora(m, ': ');
  if (dp > 0 && dp < 80 && !/^(Choose|•)/.test(m)) { out.push('CUSTO ' + m.slice(0, dp).split(', ').map(x => /^\{M\}$/.test(x) ? '{M}' : x).sort().join(', ')); m = m.slice(dp + 2); }
  const g = /^((?:When|Whenever|At) [^"]+?), (?=[a-zA-Z])/.exec(m);
  if (g) { out.push('GAT ' + g[1]); m = m.slice(g[0].length); }
  out.push(m.charAt(0).toUpperCase() + m.slice(1));
  return out;
}

// ---- conhecidos: cartas do banco sem 'falta' ----
const conhecido = new Set(); const noBanco = new Set();
if (!ZERO) {
  const porNome = new Map(cartas.map(c => [c.name.toLowerCase(), c]));
  for (const c of cartas) if (c.card_faces) porNome.set(c.card_faces[0].name.toLowerCase(), c);
  for (const a of readdirSync(raiz + 'banco/cartas')) {
    const t = readFileSync(raiz + 'banco/cartas/' + a, 'utf8');
    const c = porNome.get(JSON.parse(t).n.toLowerCase()); if (!c) continue;
    noBanco.add(c.name);
    if (!t.includes('"falta"')) for (const m of frases(c)) conhecido.add(m);
  }
}

// ---- fila gulosa ----
const C = cartas.map(c => ({ c, falta: new Set(frases(c).filter(m => !conhecido.has(m))) }));
const total = C.length;
const freq = new Map(); for (const x of C) for (const m of x.falta) freq.set(m, (freq.get(m) || 0) + 1);
const prontas = () => C.filter(x => !x.falta.size).length;
console.log(`cartas: ${total}${POP ? ` (as ${POP} mais jogadas)` : ''} · modelos distintos: ${new Set([...freq.keys(), ...conhecido]).size} · conhecidos (banco sem falta): ${conhecido.size}`);
console.log(`frases por carta: média ${(C.reduce((s, x) => s + frases(x.c).length, 0) / total).toFixed(2)} · modelos usados por 1 carta só: ${[...freq.values()].filter(v => v === 1).length}`);
const base = prontas();
console.log(`completas sem nada novo: ${base} (${(100 * base / total).toFixed(1)}%)`);
const COMUNS = +arg('--comuns', 0);   // os N modelos que mais aparecem nas cartas que faltam (base do leitor composicional)
if (COMUNS) {
  console.log(`\nmais comuns entre as cartas incompletas: modelo · cartas que o têm · cartas que destrava sozinho`);
  const so = new Map(); for (const x of C) if (x.falta.size === 1) { const [m] = x.falta; so.set(m, (so.get(m) || 0) + 1); }
  for (const [m, v] of [...freq].sort((a, b) => b[1] - a[1]).slice(0, COMUNS)) console.log(`${v}\t${so.get(m) || 0}\t${m}`);
}
const fila = []; const marcos = [10, 50, 100, 200, 500, 1000, 2000];
for (let passo = 1; passo <= Math.max(...marcos); passo++) {
  const ganho = new Map(), meio = new Map();
  for (const x of C) {
    if (x.falta.size === 1) { const [m] = x.falta; ganho.set(m, (ganho.get(m) || 0) + 1); }
    for (const m of x.falta) meio.set(m, (meio.get(m) || 0) + 1 / x.falta.size);
  }
  if (!meio.size) break;
  let best = null, bg = -1, bm = -1;
  for (const [m, v] of meio) { const g = ganho.get(m) || 0; if (g > bg || (g === bg && v > bm)) { best = m; bg = g; bm = v; } }
  const ex = C.find(x => x.falta.has(best)).c.name;
  const novas = C.filter(x => x.falta.size === 1 && x.falta.has(best)).map(x => x.c.name);
  for (const x of C) x.falta.delete(best);
  const p = prontas();
  fila.push({ passo, modelo: best, completa: bg, usada: freq.get(best), ex, cartas: novas, pct: +(100 * p / total).toFixed(2) });
  if (marcos.includes(passo)) console.log(`+${passo} modelos → ${p} cartas completas (${(100 * p / total).toFixed(1)}%)`);
}
console.log(`\nfila (primeiros ${TOP}): passo · completa · usada em · modelo · exemplo`);
for (const f of fila.slice(0, TOP)) console.log(`${f.passo}\t${f.completa}\t${f.usada}\t${f.modelo}\t[${f.cartas.join(' | ')}]`);
const j = arg('--json'); if (j) writeFileSync(j, JSON.stringify(fila, null, 1));
