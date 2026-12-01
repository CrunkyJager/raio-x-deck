// ferramentas/vitrine.mjs — partida vitrine (Felipe 01/12/2026): os 4 decks de exemplo numa mesa só, cada grimório
// arrumado para a "mão perfeita" (3 terrenos + as mágicas mais baratas; depois terreno até ter o bastante e mágicas
// em ordem de custo), vida 100000 e dano de comandante contado à parte (o motor vê 0): ninguém morre, o máximo de cartas
// entra em jogo. Não mede força do deck: confere, carta a carta, se o que ela faz acontece no motor.
// Uso: node ferramentas/vitrine.mjs [rodadas=20] [semente=1] [--compra 3] [--log] [--inicio] [--deck Krenko]
// --compra N: compra N no passo de compra (só na vitrine, para mais cartas passarem pela mesa).
// Saída: por deck, cada carta com o que aconteceu (conjurada / entrou / efeitos no registro) e a lista das que
// passaram pela mesa sem nenhum efeito registrado (as que pedem olho humano).
import { createServer } from 'vite';
import fs from 'node:fs';
import vm from 'node:vm';
const arg = process.argv.slice(2), num = arg.filter(a => /^\d+$/.test(a)).map(Number);
const T = num[0] || 20, seed = num[1] || 1, COMPRA = arg.includes('--compra') ? +arg[arg.indexOf('--compra') + 1] : 3, soDeck = arg.includes('--deck') ? arg[arg.indexOf('--deck') + 1] : null;
const ctx = { console, window: {} }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['cards-db.js', 'exemplos.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f });
const DB = ctx.CARD_DB, F = Object.fromEntries(DB.fields.map((f, i) => [f, i]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const IDX = {}; for (const k of Object.keys(DB.cards)) { IDX[norm(k)] = k; IDX[norm(k.split(' // ')[0])] = k; }
const achar = n => { const k = IDX[norm(n)]; if (!k) return null; const e = DB.cards[k]; const p = String(e[F.p] || '').split(' // ')[0]; return [k, e[F.m], e[F.v], e[F.t], p, p, e[F.o], e[F.ci], e[F.r] || '', e[F.k] || '', e[F.u] || 0, e[F.pr] || 0]; };
const nomes = Object.keys(ctx.EXEMPLOS);
const srv = await createServer({ root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { arenaNova } = await srv.ssrLoadModule('/src/mesa/arena-nova.ts');
  const { M } = await srv.ssrLoadModule('/src/motor/index.ts');
  const { monta, parseLista } = await srv.ssrLoadModule('/src/mesa/modelo.ts');
  const Ds = JSON.parse(JSON.stringify(nomes.map(n => monta(parseLista(ctx.EXEMPLOS[n]), achar, null))));

  // grimório arrumado: o topo é o fim do array (M.comprar tira do fim)
  const ehTerreno = n => (M.carta(n).tipos || []).includes('Land');
  const arruma = (e, J) => {
    const ids = J.zonas.grimorio.slice(), o = id => e.objs[id];
    const ter = ids.filter(id => ehTerreno(o(id).n)), mag = ids.filter(id => !ehTerreno(o(id).n));
    mag.sort((a, b) => (M.carta(o(a).n).vm || 0) - (M.carta(o(b).n).vm || 0) || o(a).n.localeCompare(o(b).n));
    const seq = [...ter.splice(0, 3), ...mag.splice(0, 4)];          // mão inicial
    let nTer = 3;
    for (let t = 1; ter.length || mag.length; t++) {                    // 1 compra por turno: terreno até ter t+3 (teto 10)
      if (ter.length && (nTer < Math.min(t + 3, 10) || !mag.length)) { seq.push(ter.shift()); nTer++; } else seq.push(mag.shift());
    }
    J.zonas.grimorio = seq.reverse();
  };
  const novoJogo = M.novoJogo, cmdTot = [];
  M.novoJogo = (...a) => { const e = novoJogo(...a); for (const J of e.jogs) {
    arruma(e, J);
    const tot = cmdTot[J.i] = {};                                        // dano de comandante: conta à parte, o motor vê 0
    J.danoCmd = new Proxy({}, { set: (t, k, v) => { tot[k] = (tot[k] || 0) + Math.max(0, v - (t[k] || 0)); t[k] = 0; return true; } });
  } return e; };
  const agente = M.agenteBasico;
  M.agenteBasico = () => { const ag = agente(); return (e, p) => {
    if (p.tipo === 'mulligan') return p.ops ? Math.max(0, p.ops.findIndex(op => op.a === 'ficar')) : 0;   // fica com a mão arrumada
    return ag(e, p);
  }; };

  const comprar = M.comprar;
  M.comprar = (e, j, q = 1, o = {}) => comprar(e, j, e.turno.passo === 'compra' && q === 1 && !o.ask ? COMPRA : q, o);
  const sair = M.sair; const porque = [];
  M.sair = (e, j, m) => { const J = e.jogs[j]; porque[j] = `vida ${J.vida}, veneno ${J.veneno}, dano de comandante ${JSON.stringify(J.danoCmd)}, grimório ${J.zonas.grimorio.length}`; return sair(e, j, m); };
  const cfg = { log: true, T, vida: 100000, nomes };
  const t0 = Date.now();
  let r, erro = null;
  try { r = arenaNova(Ds, seed, cfg); } catch (x) { erro = x; }
  M.novoJogo = novoJogo; M.agenteBasico = agente; M.sair = sair; M.comprar = comprar;
  if (erro) { console.log('O MOTOR QUEBROU:', erro.stack); process.exitCode = 1; }
  else {
    console.log(`vitrine: ${T} rodadas, semente ${seed}, ${Date.now() - t0} ms · fim ${r.fim} rodada ${r.turno} · ${r.log.length} lances · mortos: ${r.P ? r.P.filter(p => !p.vivo).length : '?'}`);
    const tps = {}; for (const l of r.log) tps[l.tp] = (tps[l.tp] || 0) + 1; console.log('lances por tipo:', JSON.stringify(tps));
    console.log('dano de comandante (só contado):', cmdTot.map((t, k) => nomes[k].split(',')[0] + ' levou ' + Object.values(t).reduce((a, b) => a + b, 0)).join(' · '));
    console.log(`compras por turno: ${COMPRA}`);
    r.P.forEach((p, k) => { if (!p.vivo) console.log(`MORREU: ${nomes[k]} (${p.causa}): ${porque[k]}`); });
    if (arg.includes('--inicio')) for (const l of r.log.filter(l => !process.env.QUEM || l.txt.includes(process.env.QUEM)).slice(0, +(process.env.N || 80))) console.log(`R${l.t} [${l.tp}] ${l.txt}`);
    Ds.forEach((D, k) => {
      if (soDeck && !norm(nomes[k]).includes(norm(soDeck))) return;
      const por = new Map();
      for (const l of r.log) if (l.c != null && l.c >= 0 && l.k === k) { if (!por.has(l.c)) por.set(l.c, []); por.get(l.c).push(l); }
      const uni = [...new Map(D.base.map(i => [D.M[i].nome, i])).values()];   // básicos repetidos contam uma vez
      const vistas = uni.filter(i => por.has(i)), mudas = [], lacs = [], nunca = [];
      console.log(`\n== ${nomes[k]}: ${vistas.length}/${uni.length} cartas diferentes apareceram no registro`);
      for (const i of uni) {
        const L = por.get(i) || [], n = D.M[i].nome, c = {};
        for (const l of L) c[l.tp] = (c[l.tp] || 0) + 1;
        if (r.lacs[k][i]) lacs.push(`${n} (${r.lacs[k][i].join('; ')})`);
        if (!L.length) { nunca.push(n); continue; }
        const soEntrou = L.every(l => /magia|terreno/.test(l.tp));
        if (soEntrou && !ehTerreno(M.nomeBase(n.split(' // ')[0])) ) mudas.push(n);
        console.log(`  ${n}: ${Object.entries(c).map(([a, b]) => a + ' ' + b).join(', ')}`);
        if (arg.includes('--log')) for (const l of L.slice(0, 6)) console.log(`      R${l.t} ${l.txt}`);
      }
      console.log(`  -- nunca apareceram (${nunca.length}): ${nunca.join(', ')}`);
      if (mudas.length) console.log(`  -- entraram sem nenhum efeito registrado (conferir à mão): ${mudas.join(', ')}`);
      if (lacs.length) console.log(`  -- o motor avisa que não lê tudo: ${lacs.join(' | ')}`);
    });
  }
} finally { await srv.close(); }
