// ferramentas/analisa.mjs — T09: análise da partida no node. Joga uma partida da Mesa ao vivo com os 4 decks de
// exemplo e um "humano" de mentira (responde sempre a 2ª opção da tela, sem contar gerar mana; ataca com tudo no 1º alvo) e analisa cada
// decisão dele por Monte Carlo (src/mesa/analise-partida.ts). Pesado: rode por raiox-pesado.
// Pedaço 4: N é o máximo (N adaptativo a partir de NMIN), H=1 no fim (HFIM).
// Uso: raiox-pesado node ferramentas/analisa.mjs [semente] [N amostras por opção = 20] [máx. decisões = todas] [H rodadas = 2]
import { createServer } from 'vite';
import fs from 'node:fs';
import vm from 'node:vm';
const arg = process.argv.slice(2), seed = +(arg[0] || 7), N = +(arg[1] || 20), maxD = +(arg[2] || 0), H = +(arg[3] || 2);
const ctx = { console, window: {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['cards-db.js', 'exemplos.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
const DB = ctx.CARD_DB, F = Object.fromEntries(DB.fields.map((f, i) => [f, i]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const IDX = {}; for (const k of Object.keys(DB.cards)) { IDX[norm(k)] = k; IDX[norm(k.split(' // ')[0])] = k; }
const achar = n => { const k = IDX[norm(n)]; if (!k) return null; const e = DB.cards[k]; const p = String(e[F.p] || '').split(' // ')[0]; return [k, e[F.m], e[F.v], e[F.t], p, p, e[F.o], e[F.ci], e[F.usd], false]; };
const nomes = Object.keys(ctx.EXEMPLOS);
const srv = await createServer({ root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { novaSessao } = await srv.ssrLoadModule('/src/mesa/arena.ts');
  const { monta, parseLista } = await srv.ssrLoadModule('/src/mesa/modelo.ts');
  const A = await srv.ssrLoadModule('/src/mesa/analise-partida.ts');
  const Ds = JSON.parse(JSON.stringify(nomes.map(n => monta(parseLista(ctx.EXEMPLOS[n]), achar, null))));
  const cfg = { log: true, T: 20, vida: 40, nomes: ['Você', ...nomes.slice(1)], eu: 0 };
  // 1. a partida do "humano"
  const S = novaSessao(Ds, seed, { ...cfg, humano: { k: 0, esc: [] } }), esc = []; let fim;
  for (;;) { try { fim = S.rodar(); break; } catch (x) { if (!x.raioxPergunta) throw x; const q = x.raioxPergunta;
    esc.push(q.tipo === 'mulligan' ? 0 : q.tipo === 'lanca' ? ((l) => (l[1] ? l[1].v : l[0] ? l[0].v : -1))(q.ops.filter(o => o.a !== 'mana')) : q.tipo === 'ataque' ? { alvo: q.alvos[0].v, at: q.ops.map(o => o.v) } : q.ops && q.ops[0] ? q.ops[0].v : 0);
    S.continua(esc.slice(), q.nq); } }
  console.log(`partida ${seed}: venc ${cfg.nomes[fim.venc]} rodada ${fim.turno} · ${esc.length} respostas do humano`);
  // 2. a análise
  let t = Date.now();
  const caps = A.capturar(Ds, seed, esc, cfg);
  console.log(`refazer e clonar: ${caps.length} decisões, ${Date.now() - t} ms`);
  const lista = maxD ? caps.slice(0, maxD) : caps;
  const { rngDe } = await srv.ssrLoadModule('/src/mesa/simulada.ts');
  const rnd = rngDe((seed ^ 0x51ED) >>> 0);
  t = Date.now(); let nOps = 0, nAm = 0; const classes = {};
  for (const c of lista) {
    const t1 = Date.now(), d = A.analisarDecisao(c, cfg, { N, H }, rnd); nOps += d.ops.length; nAm += d.ops.length * (d.ops[0] ? d.ops[0].n : 0);
    const v = A.classificar(d); classes[A.NOME_CLASSE[v.classe]] = (classes[A.NOME_CLASSE[v.classe]] || 0) + 1;
    console.log(`R${d.t} #${d.n} ${d.tipo} (${Date.now() - t1} ms, n=${d.ops[0] ? d.ops[0].n : 0}, H=${d.H}, ±${d.ruido}) [${A.NOME_CLASSE[v.classe]}]: ` + d.ops.map(o => `${o.humano ? '*' : ''}${o.ia ? '◆' : ''}${o.rotulo} ${Math.round(o.nota * 100)}`).join(' | ') + `\n    ${v.motivo}`);
  }
  const ms = Date.now() - t;
  console.log(`análise (H=${H}): ${lista.length} decisões em ${(ms / 1000).toFixed(1)} s, ${(ms / Math.max(1, lista.length)).toFixed(0)} ms por decisão; ${nOps} opções, ${nAm} partidas (N máx. ${N}) em ${ms} ms (${(ms / Math.max(1, nAm)).toFixed(1)} ms por partida)`);
  console.log('classes: ' + Object.entries(classes).map(([k, v]) => `${v} ${k}`).join(', '));
} finally { await srv.close(); }
