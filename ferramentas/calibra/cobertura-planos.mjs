// T30 parte 2: medida do alvo de cobertura por plano. Para cada deck do banco de 30 (banco.json), liga os planos como o site
// (planoDe sem ideia: só o comandante) e também pelo tema do EDHREC do deck (ideia = tema), e conta quantas cartas do deck
// servem a cada plano (nDeck da mistura, misturar em src/analise/efeitos.ts). A mediana de nDeck de um plano nos decks em
// que ele está ligado é o alvo sugerido: um deck típico do plano chega ao peso cheio (limites 3 e 10).
// Leve (só o cálculo do plano, sem Mesa): roda como passo do workflow do banco de 30 no GitHub.
// Uso: node ferramentas/calibra/cobertura-planos.mjs  → imprime a tabela e grava ferramentas/calibra/cobertura-planos.json
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url)), raiz = path.join(aqui, '..', '..');
globalThis.window = globalThis;   // os arquivos de dados gravam em window.*
for (const arq of ['cards-db.js', 'sinergia-db.js', 'forge-db.js', 'papeis-ia.js']) if (fs.existsSync(path.join(raiz, arq))) vm.runInThisContext(fs.readFileSync(path.join(raiz, arq), 'utf8'), { filename: arq });
const { createServer } = await import('vite');
const vite = await createServer({ root: raiz, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
const { planoDe, ALVO_DECK } = await vite.ssrLoadModule('/src/analise/efeitos.ts');
const { C } = await vite.ssrLoadModule('/src/analise/cartas.ts');
const { PLANOS } = await vite.ssrLoadModule('/src/analise/planos.ts');
await vite.close();

const MIN_ALVO = 3, MIN_DECKS = 3;
const banco = JSON.parse(fs.readFileSync(path.join(aqui, 'banco.json'), 'utf8'));
/** lista do banco ("Commander\n1 X\n\nDeck\n1 Y…") → comandantes e demais cartas */
function lerLista(txt) {
  const cmds = [], outras = []; let secao = '';
  for (const linha of txt.split('\n')) {
    const s = linha.trim();
    if (/^Commander\b/i.test(s)) { secao = 'cmd'; continue; }
    if (/^(Deck|Mainboard|Sideboard)\b/i.test(s)) { secao = 'deck'; continue; }
    const m = s.match(/^\d+x?\s+(.+?)\s*$/); if (!m) continue;
    (secao === 'cmd' ? cmds : outras).push(m[1]);
  }
  return { cmds, outras };
}
const porPlano = {}, porDeck = [], semCarta = new Set();
for (const [chave, d] of Object.entries(banco)) {
  const { cmds: nomesCmd, outras } = lerLista(d.lista);
  const achar = (n) => { const c = C(n); if (!c) semCarta.add(n); return c; };
  const cmds = nomesCmd.map(achar).filter(Boolean), uniq = [...cmds, ...outras.map(achar).filter(Boolean)];
  const vistos = new Map();   // plano → { nDeck, como }
  for (const [como, ideia] of [['comandante', ''], ['tema', d.tema || '']]) {
    if (como === 'tema' && !ideia) continue;
    const P = planoDe({ cmds, uniq, cards: uniq, cmdThemes: new Set(), tribe: null, ideia });
    for (const m of P.mistura || []) if (!vistos.has(m.k)) vistos.set(m.k, { nDeck: m.nDeck, como: (P.fracos || []).includes(m.k) ? como + ' (de lado)' : como });
  }
  porDeck.push({ deck: chave, tema: d.tema, planos: Object.fromEntries(vistos) });
  for (const [k, v] of vistos) (porPlano[k] ||= []).push(v.nDeck);
}
const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const linhas = Object.entries(porPlano).map(([k, ns]) => {
  const atual = PLANOS.find(p => p.k === k)?.alvo ?? ALVO_DECK, med = mediana(ns);
  const sugerido = ns.length >= MIN_DECKS ? Math.max(MIN_ALVO, Math.min(ALVO_DECK, Math.round(med))) : null;
  return { k, decks: ns.length, nDeck: [...ns].sort((a, b) => a - b), mediana: med, atual, sugerido };
}).sort((a, b) => b.decks - a.decks);

console.log('plano        decks  mediana  atual  sugerido  nDeck');
for (const l of linhas) console.log(`${l.k.padEnd(12)} ${String(l.decks).padStart(5)}  ${String(l.mediana).padStart(7)}  ${String(l.atual).padStart(5)}  ${String(l.sugerido ?? '—').padStart(8)}  ${l.nDeck.join(' ')}`);
const mudar = linhas.filter(l => l.sugerido != null && l.sugerido !== l.atual);
console.log(`\ncobertura: ${porDeck.length} decks | ${mudar.length} alvos a mudar${mudar.length ? ': ' + mudar.map(l => `${l.k} ${l.atual}→${l.sugerido}`).join(', ') : ''}`
  + ` | planos com menos de ${MIN_DECKS} decks ficam como estão${semCarta.size ? ` | ${semCarta.size} cartas fora da base` : ''}`);
fs.writeFileSync(path.join(aqui, 'cobertura-planos.json'), JSON.stringify({ alvoPadrao: ALVO_DECK, planos: linhas, decks: porDeck, semCarta: [...semCarta] }, null, 1));
