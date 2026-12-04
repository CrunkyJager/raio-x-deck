// ferramentas/mesa.mjs — T22: joga uma partida da Mesa ao vivo com o motor novo (src/mesa/arena.ts) no node,
// com os 4 decks de exemplo montados como a página monta (src/mesa/modelo.ts).
// Uso: node ferramentas/mesa.mjs [semente] [--log] [--humano] [--x1] [--ia]   (--ia: T21 p6, os oponentes com a IA nova, como a Mesa)   (--x1: T47, dois humanos em dois "PCs" com a mesma lista de escolhas)
import { createServer } from 'vite';
import fs from 'node:fs';
import vm from 'node:vm';
const arg = process.argv.slice(2), seed = +(arg.find(a => /^\d+$/.test(a)) || 7);
// base de cartas e exemplos (scripts globais num contexto só); os decks são montados por src/mesa/modelo.ts (T49)
const ctx = { console, window: {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['cards-db.js', 'exemplos.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
const DB = ctx.CARD_DB, F = Object.fromEntries(DB.fields.map((f, i) => [f, i]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const IDX = {}; for (const k of Object.keys(DB.cards)) { IDX[norm(k)] = k; IDX[norm(k.split(' // ')[0])] = k; }
const achar = n => { const k = IDX[norm(n)]; if (!k) return null; const e = DB.cards[k]; const p = String(e[F.p] || '').split(' // ')[0]; return [k, e[F.m], e[F.v], e[F.t], p, p, e[F.o], e[F.ci], e[F.usd], false]; };
const nomes = Object.keys(ctx.EXEMPLOS);
const srv = await createServer({ root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { rodarArena, novaSessao } = await srv.ssrLoadModule('/src/mesa/arena.ts');
  const { monta, parseLista } = await srv.ssrLoadModule('/src/mesa/modelo.ts');
  // os decks passam por JSON, como na mensagem para o Worker
  const Ds = JSON.parse(JSON.stringify(nomes.map(n => monta(parseLista(ctx.EXEMPLOS[n]), achar, null))));
  const cfg = { log: true, T: 20, vida: 40, nomes: ['Você', ...nomes.slice(1)], ...(arg.includes('--ia') ? { agentes: ['basico', 'ia', 'ia', 'ia'] } : {}) };
  let t = Date.now();
  const r = rodarArena(Ds, seed, cfg); const tn = Date.now() - t;
  const conta = R => { const c = {}; for (const l of R.log) c[l.tp] = (c[l.tp] || 0) + 1; return JSON.stringify(c); };
  console.log(`novo:  venc ${cfg.nomes[r.venc]} rodada ${r.turno} (${r.fim}) · ${r.quadros.length} quadros · ${tn} ms · ${conta(r)}`);
  const sem = r.lacs.map((L, k) => L.filter((x, i) => x && x[0].startsWith('fora') && Ds[k].base.includes(i)).length);
  console.log('cartas pela reserva (fora do banco):', sem.join(' / '), '· com ⓘ de motivo:', r.lacs.map((L, k) => L.filter((x, i) => x && !x[0].startsWith('fora') && Ds[k].base.includes(i)).length).join(' / '));
  if (arg.includes('--log')) for (const l of r.log.slice(0, 160)) console.log(`R${l.t} [${l.tp}] ${l.txt}`);
  if (arg.includes('--humano')) {          // humano escolhe sempre a 1ª opção; confere que continuar = refazer do zero
    const S = novaSessao(Ds, seed, { ...cfg, humano: { k: 0, esc: [] } }); const esc = []; let q, nP = 0, t2 = Date.now(), fimH = null;
    for (;;) { try { const fim = S.rodar(); fimH = fim; console.log(`humano: fim, venc ${cfg.nomes[fim.venc]}, ${fim.quadros.length} quadros, ${JSON.stringify(fim.log)===JSON.stringify(fim.log)?"":""}${nP} perguntas, ${Date.now() - t2} ms`); break; } catch (x) { if (!x.raioxPergunta) throw x; q = x.raioxPergunta; nP++;
      const v = q.tipo === 'mulligan' ? 0 : q.tipo === 'lanca' ? (q.ops[0] ? q.ops[0].v : -1) : q.tipo === 'ataque' ? { alvo: q.alvos[0].v, at: q.ops.map(o => o.v) } : q.ops && q.ops[0] ? q.ops[0].v : 0;
      esc.push(v); S.continua(esc.slice(), q.nq); if (nP > 3000) { console.log('humano: perguntas demais'); break; } } }
    const S2 = novaSessao(Ds, seed, { ...cfg, humano: { k: 0, esc } }); const f2 = S2.rodar();
    const iguais = JSON.stringify(f2.log) === JSON.stringify(fimH.log);
    console.log('refeito do zero com as mesmas respostas:', f2.quadros.length, 'quadros, venc', cfg.nomes[f2.venc], iguais ? '· IGUAL' : '· DIFERENTE');
    if (!iguais) { const k = f2.log.findIndex((l, i) => JSON.stringify(l) !== JSON.stringify(fimH.log[i])); console.log('1ª diferença no lance', k, '\n aos poucos:', JSON.stringify(fimH.log[k]), '\n do zero:   ', JSON.stringify(f2.log[k])); }
  }
  if (arg.includes('--x1')) {             // T47: lugares 0 e 1 humanos; A e B são os dois PCs (cada um responde a sua, a lista é uma só)
    const cx = { ...cfg, nomes: ['Anfitrião', 'Amigo', ...nomes.slice(2)] };
    const ses = () => novaSessao(Ds, seed, { ...cx, humano: { k: 0, ks: [0, 1], esc: [] } });
    const A = ses(), B = ses(), esc = [], deQuem = { 0: 0, 1: 0 }; let fA = null, fB = null, nP = 0, t2 = Date.now();
    const roda = S => { try { return { fim: S.rodar() }; } catch (x) { if (!x.raioxPergunta) throw x; return { q: x.raioxPergunta }; } };
    for (;;) {
      const a = roda(A), b = roda(B);
      if (a.fim || b.fim) { fA = a.fim; fB = b.fim; break; }
      if (a.q.j !== b.q.j || a.q.tipo !== b.q.tipo || a.q.n !== b.q.n) { console.log('x1: DESSINCRONIZOU', a.q.j, a.q.tipo, a.q.n, '×', b.q.j, b.q.tipo, b.q.n); break; }
      const q = a.q; nP++; deQuem[q.j]++;
      const v = q.tipo === 'mulligan' ? 0 : q.tipo === 'lanca' ? (q.ops[0] ? q.ops[0].v : -1) : q.tipo === 'ataque' ? { alvo: q.alvos[0].v, at: q.ops.map(o => o.v) } : q.ops && q.ops[0] ? q.ops[0].v : 0;
      esc.push(v); A.continua(esc.slice(), q.nq); B.continua(esc.slice(), q.nq);
      if (nP > 4000) { console.log('x1: perguntas demais'); break; }
    }
    const ig = fA && fB && JSON.stringify(fA.log) === JSON.stringify(fB.log) && fA.venc === fB.venc;
    console.log(`x1: ${nP} perguntas (anfitrião ${deQuem[0]}, amigo ${deQuem[1]}) · ${Date.now() - t2} ms · ${fA ? 'venc ' + cx.nomes[fA.venc] + ', ' + fA.quadros.length + ' quadros' : 'sem fim'} · os dois PCs ${ig ? 'IGUAIS' : 'DIFERENTES'}`);
  }
} finally { await srv.close(); }
