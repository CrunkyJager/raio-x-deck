// T33: cartas coladas sem registro no banco próprio. Junta as listas que o projeto usa de prova (banco de 30 em
// ferramentas/calibra/banco.json, exemplos.js e os comandantes do gabarito de planos) e conta quantas cartas não têm
// arquivo em banco/cartas. A fila sai ordenada pela popularidade no EDHREC (campo r = edhrec_rank do Scryfall no
// cards-db.js: menor = mais decks) e vai para planejamento/t33-fila.md, que o adepto dos lotes usa como a t65-fila.md.
// Leve (só leitura de arquivos, sem rede e sem Mesa): roda como passo do workflow "Testes e site".
// Uso: node ferramentas/sem-registro.mjs            → resumo + fila na tela e grava planejamento/t33-fila.md
//      node ferramentas/sem-registro.mjs --confere  → só confere: sai com 1 se a fila gravada está desatualizada
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (arq) => fs.readFileSync(path.join(raiz, arq), 'utf8');
const ARQ_FILA = 'planejamento/t33-fila.md';
const BASICOS = new Set(['plains', 'island', 'swamp', 'mountain', 'forest', 'wastes',
  'snow-covered plains', 'snow-covered island', 'snow-covered swamp', 'snow-covered mountain', 'snow-covered forest']);

// base de nomes do Scryfall (nome oficial, apelido do Universes Within, rank do EDHREC)
const contexto = { window: {} };
vm.runInNewContext(ler('cards-db.js'), contexto, { filename: 'cards-db.js' });
const BASE = contexto.window.CARD_DB;
const posRank = BASE.fields.indexOf('r');
const minusculo = new Map(Object.keys(BASE.cards).map((n) => [n.toLowerCase(), n]));
for (const n of Object.keys(BASE.cards)) if (n.includes(' // ')) { const frente = n.split(' // ')[0].toLowerCase(); if (!minusculo.has(frente)) minusculo.set(frente, n); }
/** nome como veio na lista → nome oficial do Scryfall (ou o próprio, se a base não conhece) */
function oficial(nome) {
  const apelido = BASE.alias[nome]; if (apelido) return apelido;
  return minusculo.get(nome.toLowerCase()) || minusculo.get(nome.split(' // ')[0].toLowerCase()) || nome;
}
const rankDe = (nome) => { const c = BASE.cards[nome]; const r = c ? c[posRank] : 0; return r > 0 ? r : Infinity; };

// nomes que já têm arquivo (frente, faces e o nome cheio "A // B")
const registradas = new Set();
for (const arq of fs.readdirSync(path.join(raiz, 'banco/cartas'))) {
  if (!arq.endsWith('.json')) continue;
  const carta = JSON.parse(ler('banco/cartas/' + arq));
  const faces = (carta.faces || []).map((f) => f.n);
  for (const n of [carta.n, ...faces, [carta.n, ...faces].join(' // ')]) registradas.add(String(n).toLowerCase());
}
const temRegistro = (nome) => registradas.has(nome.toLowerCase()) || registradas.has(nome.split(' // ')[0].toLowerCase());

// decks do EDHREC que jogam a carta, quando ela está na tabela da T65 (só as que faltavam em 01/12/2026)
const decksEdhrec = new Map();
for (const linha of ler('planejamento/t65-fila.md').split('\n')) {
  const m = linha.match(/^\| \d+ \| (.+?) \| [\d.]+ \| \w+ \| (\d+) \|/);
  if (m) decksEdhrec.set(m[1].toLowerCase(), +m[2]);
}

/** "1 Sol Ring (C21) 263" → "Sol Ring"; linha que não é carta → null */
function nomeDaLinha(linha) {
  const m = linha.trim().match(/^\d+x?\s+(.+?)\s*$/); if (!m) return null;
  return m[1].replace(/\s*\([A-Z0-9]+\).*$/, '').replace(' *F*', '').trim() || null;
}
/** "A // B": carta de duas faces se a base conhece o nome cheio; senão são dois comandantes (parceiros) */
function separar(nome) {
  if (!nome.includes(' // ') || BASE.cards[oficial(nome)] || BASE.alias[nome]) return [nome];
  return nome.split(' // ');
}

const FONTES = { banco30: 'banco de 30', exemplos: 'exemplos', gabarito: 'gabarito de planos' };
const cartas = new Map();   // nome oficial → { fontes: Set, decks: nº de decks do banco de 30 }
function anotar(nomeLido, fonte) {
  for (const parte of separar(nomeLido)) {
    const nome = oficial(parte);
    if (BASICOS.has(nome.toLowerCase())) continue;
    const item = cartas.get(nome) || { fontes: new Set(), decks: 0 };
    item.fontes.add(fonte); cartas.set(nome, item);
  }
}
const banco30 = JSON.parse(ler('ferramentas/calibra/banco.json'));
for (const deck of Object.values(banco30)) {
  const nomes = new Set(deck.lista.split('\n').map(nomeDaLinha).filter(Boolean).flatMap(separar).map(oficial));
  for (const nome of nomes) { anotar(nome, 'banco30'); const item = cartas.get(nome); if (item) item.decks++; }
}
const exemplos = JSON.parse(ler('exemplos.js').replace(/^window\.EXEMPLOS\s*=\s*/, '').replace(/;\s*$/, ''));
for (const lista of Object.values(exemplos)) for (const linha of lista.split('\n')) { const n = nomeDaLinha(linha); if (n) anotar(n, 'exemplos'); }
for (const cmd of JSON.parse(ler('ferramentas/gabarito/planos.json')).comandantes) anotar(cmd.nome, 'gabarito');

// conta por fonte e monta a fila
const porFonte = Object.fromEntries(Object.keys(FONTES).map((f) => [f, { total: 0, sem: 0 }]));
const fila = [];
for (const [nome, item] of cartas) {
  const sem = !temRegistro(nome);
  for (const f of item.fontes) { porFonte[f].total++; if (sem) porFonte[f].sem++; }
  if (sem) fila.push({ nome, rank: rankDe(nome), decksEdhrec: decksEdhrec.get(nome.toLowerCase()), ...item });
}
fila.sort((a, b) => a.rank - b.rank || b.decks - a.decks || a.nome.localeCompare(b.nome));

const resumo = `sem registro: ${fila.length} de ${cartas.size} cartas coladas | `
  + Object.entries(FONTES).map(([f, rotulo]) => `${rotulo} ${porFonte[f].sem}/${porFonte[f].total}`).join(' | ');
const desconhecidas = fila.filter((x) => !BASE.cards[x.nome]).map((x) => x.nome);

const texto = [
  '# T33 — fila de cartas coladas sem registro no banco',
  '',
  'Gerada por `node ferramentas/sem-registro.mjs` (não editar à mão; o CI avisa quando fica desatualizada).',
  'Cartas das listas de prova (banco de 30 em `ferramentas/calibra/banco.json`, `exemplos.js` e os comandantes de',
  '`ferramentas/gabarito/planos.json`) sem arquivo em `banco/cartas`. Ordem: rank do EDHREC (`r` do `cards-db.js`,',
  'menor = mais decks). "decks EDHREC" vem da tabela da `t65-fila.md` quando a carta está lá. Lotes: "fila N–M", como na T65.',
  '',
  resumo,
  '',
  '| # | carta | rank EDHREC | decks EDHREC | decks do banco de 30 | onde |',
  '|---|---|---|---|---|---|',
  ...fila.map((x, i) => `| ${i + 1} | ${x.nome} | ${Number.isFinite(x.rank) ? x.rank : '—'} | ${x.decksEdhrec ?? '—'} | ${x.decks} | `
    + [...x.fontes].map((f) => FONTES[f]).join(', ') + ' |'),
  '',
].join('\n');

if (process.argv.includes('--confere')) {
  console.log(resumo);
  if (desconhecidas.length) console.log('fora do cards-db.js (nome a conferir): ' + desconhecidas.join(', '));
  const gravada = fs.existsSync(path.join(raiz, ARQ_FILA)) ? ler(ARQ_FILA) : '';
  if (gravada !== texto) { console.log(`${ARQ_FILA} desatualizada: rode  node ferramentas/sem-registro.mjs  e faça commit`); process.exit(1); }
  console.log(`${ARQ_FILA} em dia`);
} else {
  fs.writeFileSync(path.join(raiz, ARQ_FILA), texto);
  console.log(resumo);
  for (const [i, x] of fila.entries()) console.log(`${String(i + 1).padStart(4)}  ${String(Number.isFinite(x.rank) ? x.rank : '—').padStart(6)}  ${x.nome}`);
  if (desconhecidas.length) console.log('fora do cards-db.js (nome a conferir): ' + desconhecidas.join(', '));
  console.log(`gravada em ${ARQ_FILA}`);
}
