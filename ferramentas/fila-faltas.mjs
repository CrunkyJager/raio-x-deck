// ferramentas/fila-faltas.mjs — as cartas do banco com 'falta', na ordem de popularidade do EDHREC (tabela do planejamento/t65-fila.md).
// Uso: node ferramentas/fila-faltas.mjs [raiz]   → 1ª linha = total; depois: decks<TAB>nome<TAB>arquivo<TAB>falta
import { readFileSync, readdirSync } from 'node:fs';
const raiz = process.argv[2] || new URL('..', import.meta.url).pathname;
const pop = new Map();
for (const l of readFileSync(raiz + '/planejamento/t65-fila.md', 'utf8').split('\n')) {
  const m = l.match(/^\| (\d+) \| (.+?) \| [\d.]+ \| \w+ \| (\d+) \|/);
  if (m) pop.set(m[2].toLowerCase(), +m[3]);
}
const out = [];
for (const a of readdirSync(raiz + '/banco/cartas')) {
  if (!a.endsWith('.json')) continue;
  const t = readFileSync(raiz + '/banco/cartas/' + a, 'utf8');
  const d = JSON.parse(t); const fs = [];
  const anda = x => { if (Array.isArray(x)) return x.forEach(anda); if (!x || typeof x !== 'object') return;
    for (const [k, v] of Object.entries(x)) { if (k === 'falta' && Array.isArray(v)) fs.push(...v); else anda(v); } };
  anda(d);
  if (!fs.length) continue;
  const nome = d.n || a;
  out.push([pop.get(String(nome).toLowerCase()) || 0, nome, a, fs.join(' | ').slice(0, 160)]);
}
out.sort((x, y) => y[0] - x[0]);
console.log(out.length);
for (const o of out) console.log(o.join('\t'));
