// ferramentas/partida-hash.mjs — régua de velocidade do motor novo: joga as mesmas partidas de partida.mjs (modo leve)
// e imprime um hash por partida (cada pergunta: tipo, jogador, opções, resposta, vidas + o resultado final) e o tempo.
// Uso: node ferramentas/partida-hash.mjs Stangg 40 5 [só=5002,5017]  > antes.txt   (depois diff com o depois)
// BANCO=<chave do banco.json>: joga esse deck (com o nome dado em quem) contra os 3 primeiros exemplos.
// Partida idêntica = mesma linha 'semente hash vencedor turno' (o tempo vem depois do TAB: cut -f1 antes de comparar).
import { createServer } from 'vite';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import path from 'node:path';
const [quem = 'Stangg', nArg = '1', sArg = '1', soArg = ''] = process.argv.slice(2);
const N = +nArg, seed = +sArg, SO = soArg ? soArg.replace(/^só=/, '').split(',').map(Number) : null;
const ctx = { console, window: {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['cards-db.js', 'exemplos.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
const DB = ctx.CARD_DB, F = Object.fromEntries(DB.fields.map((f, i) => [f, i]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const IDX = {}; for (const k of Object.keys(DB.cards)) { IDX[norm(k)] = k; IDX[norm(k.split(' // ')[0])] = k; }
const achar = n => { const k = IDX[norm(n)]; if (!k) return null; const e = DB.cards[k]; const p = String(e[F.p] || '').split(' // ')[0]; return [k, e[F.m], e[F.v], e[F.t], p, p, e[F.o], e[F.ci], e[F.usd], false]; };
// BUND=pasta: usa um motor já empacotado (arena.mjs/motor.mjs/modelo.mjs; ex. de outro commit, para comparar);
// RAIOX_PACOTE=1: empacota o desta pasta (ferramentas/motor-pacote.mjs). Sem nenhum: Vite SSR. NOHASH=1: só o tempo.
const BUND = process.env.BUND;
const PAC = !BUND && process.env.RAIOX_PACOTE ? await (await import('./motor-pacote.mjs')).motorPacote() : null;
const srv = BUND ? { close: async () => {} } : PAC ? { close: PAC.fecha } : await createServer({ root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
const carrega = async n => PAC ? PAC : BUND ? import(path.resolve(BUND, { '/src/mesa/arena.ts': 'arena.mjs', '/src/motor/index.ts': 'motor.mjs', '/src/mesa/modelo.ts': 'modelo.mjs' }[n])) : srv.ssrLoadModule(n);
try {
  const { rodarArena } = await carrega('/src/mesa/arena.ts');
  const { M } = await carrega('/src/motor/index.ts');
  const { monta, parseLista } = await carrega('/src/mesa/modelo.ts');
  const decks = Object.entries(ctx.EXEMPLOS).map(([nome, lista]) => { const D = monta(parseLista(lista), achar, null); D.nome = nome; return D; });
  // BANCO=chave do banco de 30 (ex. omnath-locus-of-creation/landfall): esse deck no lugar do quem (T23, decks que estouram no CI)
  if (process.env.BANCO) { const b = JSON.parse(fs.readFileSync('ferramentas/calibra/banco.json', 'utf8'))[process.env.BANCO]; const D = monta(parseLista(b.lista), achar, null); D.nome = quem; decks.unshift(D); decks.length = 4; }
  const eu = decks.findIndex(d => d.nome.startsWith(quem)), ordem = JSON.parse(JSON.stringify([decks[eu], ...decks.filter((_, j) => j !== eu)]));
  let H = null;
  const resp = M.responder;
  const opk = o => { try { return JSON.stringify(o); } catch { return '?'; } };
  M.responder = (e, k, parar) => {
    const p = e.perg;
    if (H && p && !process.env.NOHASH) H.update(`${p.tipo}|${p.j}|${p.ops.length}|${p.ops.map(opk).join(';')}|${k}|${e.jogs.map(J => J.vida).join(',')}\n`);
    return resp(e, k, parar);
  };
  const tot = Date.now(); const ts = [];
  const sems = SO || Array.from({ length: N }, (_, g) => seed * 1000 + g);
  for (const s of sems) {
    H = crypto.createHash('sha1'); const t0 = performance.now(); let r, err = '';
    try { r = rodarArena(ordem, s, { T: 20, leve: true }); } catch (e) { err = String(e.message || e).slice(0, 200); }
    const ms = performance.now() - t0; ts.push(ms);
    if (r) H.update(JSON.stringify(r));
    console.log(`${s} ${H.digest('hex').slice(0, 16)} ${r ? r.venc + ' t' + r.turno : 'ERRO ' + err}\t${ms.toFixed(0)} ms`);
  }
  ts.sort((a, b) => a - b);
  console.error(`total ${Date.now() - tot} ms | mediana ${ts[ts.length >> 1].toFixed(0)} ms | média ${(ts.reduce((a, b) => a + b, 0) / ts.length).toFixed(0)} ms`);
} finally { await srv.close(); }
