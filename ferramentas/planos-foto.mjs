// ferramentas/planos-foto.mjs — T27/T28: foto da análise (plano, faixas, peso de cada carta no plano e trocas) nos 34 decks
// (4 exemplos + 30 do banco). Serve para provar que uma mudança na análise não mexe no resultado: rode antes e depois e compare.
// Uso: node ferramentas/planos-foto.mjs saida.json   (depois: diff ou cmp dos dois json)
import { createServer } from 'vite';
import fs from 'node:fs'; import vm from 'node:vm';
const saida = process.argv[2] || 'planos-foto.json';
const g = globalThis, noop = () => {};
const el = new Proxy(function () {}, { get: (_o, k) => (k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : el), set: () => true, apply: () => el });
g.window = g; g.localStorage = { getItem: () => null, setItem: noop, removeItem: noop };
g.document = { addEventListener: noop, dispatchEvent: noop, querySelector: () => el, querySelectorAll: () => [], getElementById: () => el, createElement: () => el, body: el, documentElement: el };
g.location = { search: '', hash: '', protocol: 'file:', href: 'file:///' }; g.fetch = () => Promise.reject(new Error('x'));
g.CustomEvent = function () {}; g.scrollTo = noop; g.scrollY = 0; g.requestAnimationFrame = noop;
g.addEventListener = noop; g.removeEventListener = noop; g.history = { replaceState: noop, pushState: noop };
for (const f of ['cards-db.js', 'sinergia-db.js', 'papeis-ia.js', 'exemplos.js']) vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f });
const srv = await createServer({ root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  await srv.ssrLoadModule('/src/analise/analise.ts'); const R = g.RAIOX;
  const banco = JSON.parse(fs.readFileSync('ferramentas/calibra/banco.json', 'utf8'));
  const decks = [...Object.entries(g.EXEMPLOS), ...Object.entries(banco).map(([k, v]) => [k, v.lista])];
  const out = {};
  for (const [k, lista] of decks) {
    const A = R.analisar(lista);
    const P = A.plano;
    out[k] = {
      plano: P && { ...P, ativos: P.ativos },
      refs: A.refs.map(r => [r.k, r.lo, r.hi, r.why]),
      vp: Object.fromEntries(A.uniq.map(c => [c.name, R.valorPlano(A, c)])),
      trocas: R.montarTrocas(A).map(s => [s.out, s.inn, s.why, s.whyIn, s.pratica]),
    };
  }
  fs.writeFileSync(saida, JSON.stringify(out, null, 1));
  console.log(`${decks.length} decks → ${saida}`);
} finally { await srv.close(); }
