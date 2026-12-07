// ferramentas/motor-cobertura.mjs — o que o motor (src/motor) ainda não joga das cartas do banco próprio (banco/cartas).
// Os motivos de cada carta vêm de motivosCarta (src/motor/cobertura.ts), a mesma régua do testaCarta e do lacunas.
// Uso: node ferramentas/motor-cobertura.mjs [--cartas] [--json saida.json] [--por-carta src/mesa/cobertura.json]
//   sai a fila: cada motivo com quantas cartas do banco ele trava (e as cartas), do mais para o menos.
import { createServer } from 'vite';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv.slice(2);
const srv = await createServer({ root: raiz, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
try {
  const { motivosCarta, citadoDe } = await srv.ssrLoadModule('/src/motor/cobertura.ts');   // a régua por carta (motivosCarta)
  const { bancoProprio } = await srv.ssrLoadModule('/src/dados/cartas.ts');
  // inclui as subpastas (fx/, pilha/, estado/: arquivos divididos em 01/12), menos testes/
  const tsDe = d => readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory() ? (x.name === 'testes' ? [] : tsDe(path.join(d, x.name))) : x.name.endsWith('.ts') ? [path.join(d, x.name)] : []);
  const citado = citadoDe(tsDe(path.join(raiz, 'src/motor')).map(f => readFileSync(f, 'utf8')).join('\n'));

  const motivos = new Map();          // motivo → Set(cartas)
  const cartas = Object.values(bancoProprio());
  const travadas = new Set(), daCarta = {};
  for (const c of cartas) {
    const ms = motivosCarta(c, citado);
    if (ms.length) daCarta[c.n] = ms;
    for (const m of ms) { if (!motivos.has(m)) motivos.set(m, new Set()); motivos.get(m).add(c.n); }
    if (ms.length) travadas.add(c.n);
  }
  const fila = [...motivos].map(([m, s]) => ({ motivo: m, cartas: [...s].sort() })).sort((a, b) => b.cartas.length - a.cartas.length || a.motivo.localeCompare(b.motivo));
  // cartas que só têm UM motivo: consertar ele libera a carta inteira
  const porCarta = new Map();
  for (const { motivo, cartas: cs } of fila) for (const n of cs) porCarta.set(n, (porCarta.get(n) || []).concat(motivo));
  for (const it of fila) it.liberaSozinho = it.cartas.filter(n => porCarta.get(n).length === 1).length;
  console.log(`banco: ${cartas.length} cartas; o motor joga inteiras ${cartas.length - travadas.size}; travadas ${travadas.size}; ${fila.length} motivos`);
  console.log('cartas  só-ele  motivo');
  for (const it of fila) console.log(`${String(it.cartas.length).padStart(6)}  ${String(it.liberaSozinho).padStart(6)}  ${it.motivo}${arg.includes('--cartas') ? '  — ' + it.cartas.slice(0, 8).join('; ') + (it.cartas.length > 8 ? ' …' : '') : ''}`);
  // --por-carta f: {carta: [motivos]} só das travadas (a Mesa ao vivo com o motor novo mostra o selo ⓘ com isso)
  const pc = arg.indexOf('--por-carta');
  if (pc >= 0) { const o = {}; for (const n of Object.keys(daCarta).sort()) o[n] = daCarta[n];   // a ordem do motivosCarta (o caso do carta.test compara)
  writeFileSync(arg[pc + 1], JSON.stringify(o, null, 0).replace(/\],"/g, '],\n"') + '\n'); }
  const j = arg.indexOf('--json'); if (j >= 0) writeFileSync(arg[j + 1], JSON.stringify({ total: cartas.length, inteiras: cartas.length - travadas.size, fila }, null, 1));
} finally { await srv.close(); }
