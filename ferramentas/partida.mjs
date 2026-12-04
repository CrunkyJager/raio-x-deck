// ferramentas/partida.mjs — T49 passo 4: partidas dos 4 decks de exemplo no MOTOR NOVO (src/mesa/arena.ts,
// modo leve, o mesmo da Mesa simulada), fora do navegador. Substitui ferramentas/partida.js (motor velho) no CI.
// Uso: node ferramentas/partida.mjs Stangg 200 5   → "Stangg: x% | Krenko: y% | ... | turno médio t | erros e | ms"
// Os decks são montados por src/mesa/modelo.ts (monta/parseLista), como a Mesa da página.
// RAIOX_PACOTE=1 node ferramentas/partida.mjs …  → roda o motor empacotado em vez do Vite SSR (T50)
// T21 pedaço 6: os 4 lugares jogam com a IA nova (a base nova); RAIOX_AGENTE=basico … → o robô básico de antes
// RAIOX_PROGRESSO=1 … → uma linha por partida no stderr (tempo e memória; achar a semente que explode)
import { createServer } from 'vite';
import fs from 'node:fs';
import vm from 'node:vm';
const [quem = 'Stangg', nArg = '1', sArg = '1'] = process.argv.slice(2);
const N = +nArg, seed = +sArg, AGENTE = process.env.RAIOX_AGENTE === 'basico' ? 'basico' : 'ia', PROGRESSO = !!process.env.RAIOX_PROGRESSO;
const ctx = { console, window: {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['cards-db.js', 'exemplos.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
const DB = ctx.CARD_DB, F = Object.fromEntries(DB.fields.map((f, i) => [f, i]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const IDX = {}; for (const k of Object.keys(DB.cards)) { IDX[norm(k)] = k; IDX[norm(k.split(' // ')[0])] = k; }
const achar = n => { const k = IDX[norm(n)]; if (!k) return null; const e = DB.cards[k]; const p = String(e[F.p] || '').split(' // ')[0]; return [k, e[F.m], e[F.v], e[F.t], p, p, e[F.o], e[F.ci], e[F.usd], false]; };
// RAIOX_PACOTE=1: o motor empacotado (ferramentas/motor-pacote.mjs, como no site; ~13% mais rápido, mesmo resultado)
const PAC = process.env.RAIOX_PACOTE ? await (await import('./motor-pacote.mjs')).motorPacote() : null;
const srv = PAC ? { close: PAC.fecha } : await createServer({ root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { rodarArena } = PAC || await srv.ssrLoadModule('/src/mesa/arena.ts');
  const { monta, parseLista } = PAC || await srv.ssrLoadModule('/src/mesa/modelo.ts');
  const decks = Object.entries(ctx.EXEMPLOS).map(([nome, lista]) => { const D = monta(parseLista(lista), achar, null); D.nome = nome; return D; });
  const eu = decks.findIndex(d => d.nome.startsWith(quem)), ordem = JSON.parse(JSON.stringify([decks[eu], ...decks.filter((_, j) => j !== eu)]));
  const nomes = ordem.map(d => d.nome.split(',')[0]), agentes = ordem.map(() => AGENTE);
  if (N === 1) {
    const r = rodarArena(ordem, seed, { log: true, T: 20, nomes, agentes });
    for (const l of r.log) console.log(`T${l.t} [${nomes[l.k] || '-'}] ${l.txt}`);
    console.log('vencedor:', nomes[r.venc] || '—', r.fim, 'rodada', r.turno);
  } else {
    const v = ordem.map(() => 0); let t = 0, err = 0; const t0 = Date.now();
    for (let g = 0; g < N; g++) {
      const tg = Date.now();
      try { const r = rodarArena(ordem, seed * 1000 + g, { T: 20, leve: true, agentes }); if (r.venc >= 0) v[r.venc]++; t += r.turno; }
      catch (e) { err++; if (err < 3) console.log(String(e.stack || e).slice(0, 800)); }
      if (PROGRESSO) console.error(`partida ${g} (semente ${seed * 1000 + g}): ${Date.now() - tg} ms, heap ${(process.memoryUsage().heapUsed / 1e6).toFixed(0)} MB`);
    }
    console.log(nomes.map((n, k) => `${n}: ${(100 * v[k] / N).toFixed(1)}%`).join(' | '), `| turno médio ${(t / N).toFixed(1)} | erros ${err} | ${Date.now() - t0} ms`);
  }
} finally { await srv.close(); }
