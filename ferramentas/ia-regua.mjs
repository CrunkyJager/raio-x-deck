// ferramentas/ia-regua.mjs — T21: a régua da IA que joga. Mede se a IA nova (cfg.agentes 'ia', src/motor/ia/) joga melhor
// que o agente básico, sem mexer na base dos 4 decks (o padrão da arena continua o básico).
// Uso (pesado: sempre por raiox-pesado; N=400 só no fechamento do pedaço):
//   raiox-pesado node ferramentas/ia-regua.mjs [cabeca|espelho|tudo] [N=50] [semente=7]
// R1 cabeca: os 4 decks de exemplo, as mesmas sementes; cada deck jogado pela IA (os outros 3 no básico) contra todos no
//    básico. Δ de vitória por deck (pareado partida a partida) com o erro-padrão; "mudou" = partidas com vencedor diferente
//    (com a IA ainda igual ao básico tem de dar 0).
// R2 espelho: o mesmo deck nos 4 lugares, a IA num lugar que roda a cada partida (tira a vantagem de começar). Esperado
//    sem ganho: 25%.
// R4: erros (tem de dar 0) e ms por partida, básico × IA.
import { createServer } from 'vite';
import fs from 'node:fs';
import vm from 'node:vm';
const [modo = 'tudo', nArg = '50', sArg = '7'] = process.argv.slice(2);
const N = +nArg, seed = +sArg;
const ctx = { console, window: {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['cards-db.js', 'exemplos.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
const DB = ctx.CARD_DB, F = Object.fromEntries(DB.fields.map((f, i) => [f, i]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const IDX = {}; for (const k of Object.keys(DB.cards)) { IDX[norm(k)] = k; IDX[norm(k.split(' // ')[0])] = k; }
const achar = n => { const k = IDX[norm(n)]; if (!k) return null; const e = DB.cards[k]; const p = String(e[F.p] || '').split(' // ')[0]; return [k, e[F.m], e[F.v], e[F.t], p, p, e[F.o], e[F.ci], e[F.usd], false]; };
const srv = await createServer({ root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
const pct = x => (100 * x).toFixed(1);
const mediaEp = v => { const n = v.length, m = v.reduce((a, b) => a + b, 0) / n; return { m, ep: n > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1) / n) : 0 }; };
try {
  const { rodarArena } = await srv.ssrLoadModule('/src/mesa/arena.ts');
  const { monta, parseLista } = await srv.ssrLoadModule('/src/mesa/modelo.ts');
  const decks = Object.entries(ctx.EXEMPLOS).map(([nome, lista]) => { const D = monta(parseLista(lista), achar, null); D.nome = nome; return D; });
  const nomes = decks.map(d => d.nome.split(',')[0]);
  const ms = { basico: [0, 0], ia: [0, 0] }; let erros = 0;
  // uma partida: o vencedor (-1 = ninguém/erro); conta o tempo no agente de quem tem a IA (ou básico, se ninguém tem)
  const jogar = (Ds, s, agentes) => {
    const t0 = performance.now(), qual = agentes.includes('ia') ? 'ia' : 'basico';
    try { const r = rodarArena(JSON.parse(JSON.stringify(Ds)), s, { T: 20, leve: true, agentes }); return r.venc; }
    catch (e) { erros++; if (erros < 3) console.log(String(e.stack || e).slice(0, 800)); return -1; }
    finally { ms[qual][0] += performance.now() - t0; ms[qual][1]++; }
  };
  const t0 = Date.now();
  if (modo === 'cabeca' || modo === 'tudo') {
    // intercalado (a do básico e as 4 da IA de cada semente, em seguida): com outros processos na máquina, a carga pesa
    // igual nos dois lados do R4 (rodar todas do básico antes mudava a razão de uma rodada para outra)
    const base = [], jogo = decks.map(() => []);
    for (let g = 0; g < N; g++) {
      base.push(jogar(decks, seed * 1000 + g, decks.map(() => 'basico')));
      decks.forEach((_, d) => jogo[d].push(jogar(decks, seed * 1000 + g, decks.map((_, j) => (j === d ? 'ia' : 'basico')))));
    }
    console.log(`R1 cabeça a cabeça (N=${N}, semente ${seed})`);
    const deltas = [];
    decks.forEach((_, d) => {
      const dif = []; let mudou = 0, vIA = 0, vB = 0;
      for (let g = 0; g < N; g++) {
        const v = jogo[d][g];
        if (v !== base[g]) mudou++;
        vIA += v === d; vB += base[g] === d; dif.push((v === d) - (base[g] === d));
      }
      const { m, ep } = mediaEp(dif); deltas.push(m);
      console.log(`  ${nomes[d].padEnd(14)} básico ${pct(vB / N).padStart(5)}% → IA ${pct(vIA / N).padStart(5)}%   Δ ${(m >= 0 ? '+' : '') + pct(m)} ± ${pct(ep)}   mudou ${mudou}/${N}`);
    });
    const md = deltas.reduce((a, b) => a + b, 0) / deltas.length;
    console.log(`  Δ médio ${(md >= 0 ? '+' : '') + pct(md)} pontos (meta ≥ +8)`);
  }
  if (modo === 'espelho' || modo === 'tudo') {
    console.log(`R2 espelho (N=${N}, semente ${seed}): IA num lugar que roda; sem ganho = 25%`);
    decks.forEach((D, d) => {
      const Ds = decks.map(() => D), v = [];
      for (let g = 0; g < N; g++) { const k = g % Ds.length; v.push(+(jogar(Ds, seed * 1000 + g, Ds.map((_, j) => (j === k ? 'ia' : 'basico'))) === k)); }
      const { m, ep } = mediaEp(v);
      console.log(`  ${nomes[d].padEnd(14)} IA vence ${pct(m).padStart(5)}% ± ${pct(ep)}`);
    });
  }
  const msp = q => (ms[q][1] ? (ms[q][0] / ms[q][1]).toFixed(0) : '—');
  console.log(`R4 erros ${erros} | ms/partida básico ${msp('basico')} · IA ${msp('ia')} | total ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} finally { await srv.close(); }
