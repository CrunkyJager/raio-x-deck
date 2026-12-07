// ferramentas/trocas-hash.mjs — T23: régua do banco de 30. Joga o MESMO pedido 'trocas' que a Mesa manda ao Worker
// (deck, oponentes, pares, N, semente, nOp, soTodas; capturado do navegador) com o motor empacotado, e imprime um hash
// por partida (perguntas, respostas, vidas e o resultado) e o tempo. Resultado idêntico = mesmas linhas sem o tempo.
// Uso: node ferramentas/trocas-hash.mjs pedido.json [só=3,17] > saida.txt   (cut -f1 antes do diff; o tempo vem depois do TAB)
//      BUND=pasta usa um pacote já feito (arena/motor/modelo/simulada.mjs). NOHASH=1: só o tempo.
// Capturar o pedido: na página, embrulhar Worker.prototype.postMessage e guardar a mensagem com tipo 'trocas'.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { motorPacote } from './motor-pacote.mjs';
const [arq, soArg = ''] = process.argv.slice(2);
const SO = soArg ? new Set(soArg.replace(/^só=/, '').split(',').map(Number)) : null;
const d = JSON.parse(fs.readFileSync(arq, 'utf8'));
const B = process.env.BUND;
const P = B ? { M: (await import(path.resolve(B, 'motor.mjs'))).M, rodarArena: (await import(path.resolve(B, 'arena.mjs'))).rodarArena, simulada: await import(path.resolve(B, 'simulada.mjs')), fecha: async () => {} } : await motorPacote();
try {
  const { M, rodarArena, simulada } = P;
  let H = null;
  const resp = M.responder, opk = o => { try { return JSON.stringify(o); } catch { return '?'; } };
  let nR = 0; const DIAG = +process.env.DIAG || 0;   // DIAG=N: a cada N perguntas, turno/campo/pergunta no stderr (partida que trava)
  M.responder = (e, k, parar) => {
    const p = e.perg;
    if (DIAG && ++nR % DIAG === 0) console.error(`diag ${nR} t${e.turno && e.turno.n} fase ${e.turno && e.turno.passo} campo ${e.campo.length} pilha ${(e.pilha || []).length} ${p && p.tipo} j${p && p.j} ops ${p && p.ops.length} vidas ${e.jogs.map(J => J.vida).join(',')} mem ${(process.memoryUsage().heapUsed / 1e6).toFixed(0)}MB | pilha: ${(e.pilha || []).map(x => { const o = e.objs[x] || x; return o.nome || (o.hab && o.hab.nome) || JSON.stringify(o).slice(0, 80); }).join(' / ')} | ops: ${opk(p && p.ops).slice(0, 300)} → ${k}${p && p.ops[k] && p.ops[k].id !== undefined ? ' = ' + (e.objs[p.ops[k].id] || {}).n + ' atvs ' + opk(e.turno.atvs) : ''}${p && p.tipo === 'alvo' ? ' | alvos: ' + p.ops.map(op => { const x = e.objs[op.o] || {}; return op.o + '=' + x.n + (x.anexo !== undefined ? '@' + x.anexo : '') + (M.temTipo && x.n ? (M.temTipo(e, x, 'Creature') ? ' [criatura]' : '') : ''); }).join(', ') + ' ctx ' + opk(p.ctx).slice(0, 200) : ''}`);
    if (H && p && !process.env.NOHASH) H.update(`${p.tipo}|${p.j}|${p.ops.length}|${p.ops.map(opk).join(';')}|${k}|${e.jogs.map(J => J.vida).join(',')}\n`);
    return resp(e, k, parar);
  };
  let g = 0; const ts = [], tot = Date.now();
  const arena = (Ds, seed, cfg) => {
    const i = g++;
    if (SO && !SO.has(i)) return { venc: -1, turno: 0, P: [{ st: { viu: [] }, vivo: true }] };
    H = crypto.createHash('sha1'); const t0 = performance.now(); let r, err = '';
    try { r = rodarArena(Ds, seed, { ...cfg, leve: true }); } catch (x) { err = String(x.message || x).slice(0, 200); if (process.env.PILHA) console.error(x.stack); }
    const ms = performance.now() - t0; ts.push(ms);
    if (r) H.update(JSON.stringify(r));
    console.log(`${i} ${seed} ${H.digest('hex').slice(0, 16)} ${r ? r.venc + ' t' + r.turno : 'ERRO ' + err}\t${ms.toFixed(0)} ms`);
    if (!r) throw new Error(err);
    return r;
  };
  const R = simulada.testaTrocas(d.Dv, d.Ops, d.pares, d.N, d.seed, null, d.nOp, arena, !!d.soTodas);
  console.log(`resultado ${JSON.stringify({ base: R.base, todas: R.todas })}`);
  ts.sort((a, b) => a - b);
  console.error(`total ${Date.now() - tot} ms | ${ts.length} partidas | mediana ${ts[ts.length >> 1].toFixed(0)} ms | média ${(ts.reduce((a, b) => a + b, 0) / ts.length).toFixed(0)} ms | máx ${ts[ts.length - 1].toFixed(0)} ms`);
} finally { await P.fecha(); }
