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
// R1 em pedaços (03/12, o N=400 de uma vez morria no timeout sem saída nenhuma):
//   RAIOX_TIMEOUT=14400 raiox-pesado node ferramentas/ia-regua.mjs cabeca 100 7 0 arq.jsonl   (sementes 0–99)
//   ... cabeca 100 7 100 arq.jsonl (100–199) etc., em paralelo se houver vaga; cada semente vira uma linha no arquivo
//   na hora (o que já está lá é pulado: dá para retomar). Soma: node ferramentas/ia-regua.mjs soma 0 7 0 arq.jsonl
// Uma partida só (achar a que trava): ... uma <d (-1 = todos no básico)> <semente> <g>   (com timeout: saída 124 = estourou)
import { createServer } from 'vite';
import fs from 'node:fs';
import vm from 'node:vm';
// dificuldade (04/12): RAIOX_NIVEL=facil|medio|dificil mede esse nível no lugar da 'ia' (padrão 'ia' = Difícil)
const NIVEL = process.env.RAIOX_NIVEL || 'ia';
const [modo = 'tudo', nArg = '50', sArg = '7', iArg = '0', arq = ''] = process.argv.slice(2);
const N = +nArg, seed = +sArg, inicio = +iArg;
// soma dos pedaços: lê as linhas do arquivo e mostra o R1 como se fosse uma rodada só
if (modo === 'soma') {
  const L = [...new Map(fs.readFileSync(arq, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(x => x.s === seed).map(x => [x.g, x])).values()].sort((a, b) => a.g - b.g);
  const nm = L[0].nomes, n = L.length, pc = x => (100 * x).toFixed(1), deltas = [];
  console.log(`R1 cabeça a cabeça (N=${n}, semente ${seed}, sementes ${L[0].g}–${L[n - 1].g}, somado de ${arq})`);
  nm.forEach((nome, d) => {
    const dif = L.map(x => (x.ia[d] === d) - (x.base === d)), m = dif.reduce((a, b) => a + b, 0) / n, ep = Math.sqrt(dif.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1) / n);
    deltas.push(m);
    console.log(`  ${nome.padEnd(14)} básico ${pc(L.filter(x => x.base === d).length / n).padStart(5)}% → IA ${pc(L.filter(x => x.ia[d] === d).length / n).padStart(5)}%   Δ ${(m >= 0 ? '+' : '') + pc(m)} ± ${pc(ep)}   mudou ${L.filter(x => x.ia[d] !== x.base).length}/${n}`);
  });
  const md = deltas.reduce((a, b) => a + b, 0) / deltas.length, sm = k => L.reduce((a, x) => a + x.ms[k], 0);
  console.log(`  Δ médio ${(md >= 0 ? '+' : '') + pc(md)} pontos (meta ≥ +8)`);
  console.log(`R4 erros ${L.reduce((a, x) => a + x.erros, 0)} | ms/partida básico ${(sm('basico') / n).toFixed(0)} · IA ${(sm('ia') / n / nm.length).toFixed(0)} | razão ×${((sm('ia') / nm.length) / sm('basico')).toFixed(2)}`);
  process.exit(0);
}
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
    const t0 = performance.now(), qual = agentes.includes(NIVEL) ? 'ia' : 'basico';
    try { const r = rodarArena(JSON.parse(JSON.stringify(Ds)), s, { T: 20, leve: true, agentes }); return r.venc; }
    catch (e) { erros++; if (erros < 3) console.log(String(e.stack || e).slice(0, 800)); return -1; }
    finally { ms[qual][0] += performance.now() - t0; ms[qual][1]++; }
  };
  const t0 = Date.now();
  // uma partida só (para achar a que trava): ia-regua.mjs uma <d: -1 = todos no básico, 0–3 = deck com a IA> <semente> <g>
  if (modo === 'uma') {
    const d = N, g = inicio, t1 = Date.now();
    const v = jogar(decks, seed * 1000 + g, decks.map((_, j) => (j === d ? NIVEL : 'basico')));
    console.log(`uma: semente ${seed}·${g}, IA no deck ${d < 0 ? '(nenhum)' : nomes[d]} → vencedor ${v} em ${((Date.now() - t1) / 1000).toFixed(1)} s, erros ${erros}`);
  }
  if (modo === 'cabeca' || modo === 'tudo') {
    // intercalado (a do básico e as 4 da IA de cada semente, em seguida): com outros processos na máquina, a carga pesa
    // igual nos dois lados do R4 (rodar todas do básico antes mudava a razão de uma rodada para outra)
    const base = [], jogo = decks.map(() => []);
    const feitas = arq && fs.existsSync(arq) ? new Set(fs.readFileSync(arq, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(x => x.s === seed).map(x => x.g)) : new Set();
    for (let g = inicio; g < inicio + N; g++) {
      if (feitas.has(g)) continue;
      const e0 = erros, b0 = ms.basico[0], i0 = ms.ia[0];
      base.push(jogar(decks, seed * 1000 + g, decks.map(() => 'basico')));
      decks.forEach((_, d) => jogo[d].push(jogar(decks, seed * 1000 + g, decks.map((_, j) => (j === d ? NIVEL : 'basico')))));
      if (arq) fs.appendFileSync(arq, JSON.stringify({ s: seed, g, nomes, base: base.at(-1), ia: jogo.map(v => v.at(-1)), erros: erros - e0, ms: { basico: Math.round(ms.basico[0] - b0), ia: Math.round(ms.ia[0] - i0) } }) + '\n');
    }
    if (!base.length) { console.log('nada a fazer: todas as sementes já estão no arquivo'); process.exit(0); }
    console.log(`R1 cabeça a cabeça (N=${base.length}, semente ${seed}, sementes ${inicio}–${inicio + N - 1})`);
    const deltas = [];
    decks.forEach((_, d) => {
      const dif = []; let mudou = 0, vIA = 0, vB = 0;
      for (let g = 0; g < base.length; g++) {
        const v = jogo[d][g];
        if (v !== base[g]) mudou++;
        vIA += v === d; vB += base[g] === d; dif.push((v === d) - (base[g] === d));
      }
      const { m, ep } = mediaEp(dif); deltas.push(m);
      console.log(`  ${nomes[d].padEnd(14)} básico ${pct(vB / base.length).padStart(5)}% → IA ${pct(vIA / base.length).padStart(5)}%   Δ ${(m >= 0 ? '+' : '') + pct(m)} ± ${pct(ep)}   mudou ${mudou}/${base.length}`);
    });
    const md = deltas.reduce((a, b) => a + b, 0) / deltas.length;
    console.log(`  Δ médio ${(md >= 0 ? '+' : '') + pct(md)} pontos (meta ≥ +8)`);
  }
  if (modo === 'espelho' || modo === 'tudo') {
    console.log(`R2 espelho (N=${N}, semente ${seed}): IA num lugar que roda; sem ganho = 25%`);
    decks.forEach((D, d) => {
      const Ds = decks.map(() => D), v = [];
      for (let g = 0; g < N; g++) { const k = g % Ds.length; v.push(+(jogar(Ds, seed * 1000 + g, Ds.map((_, j) => (j === k ? NIVEL : 'basico'))) === k)); }
      const { m, ep } = mediaEp(v);
      console.log(`  ${nomes[d].padEnd(14)} IA vence ${pct(m).padStart(5)}% ± ${pct(ep)}`);
    });
  }
  const msp = q => (ms[q][1] ? (ms[q][0] / ms[q][1]).toFixed(0) : '—');
  console.log(`R4 erros ${erros} | ms/partida básico ${msp('basico')} · IA ${msp('ia')} | total ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} finally { await srv.close(); }
