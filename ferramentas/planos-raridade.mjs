// T65 (principal pelo peso): quantos comandantes ligam cada plano do catálogo. Passa toda criatura lendária da base
// (cards-db.js) pelo mesmo palpite do planoDe (banco próprio do comandante; regex de reserva para quem está fora dele)
// e grava src/analise/raridade-planos.json. O plano que poucos comandantes ligam diz mais sobre o comandante: quando
// dois planos pesam igual, o mais raro é o principal (compararPlanos em src/analise/planos.ts).
// Rodar de novo quando o catálogo de planos ou o banco de comandantes mudar: node ferramentas/planos-raridade.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const aqui = path.dirname(fileURLToPath(import.meta.url)), raiz = path.join(aqui, '..');
globalThis.window = globalThis;
for (const arq of ['cards-db.js', 'sinergia-db.js', 'papeis-ia.js']) if (fs.existsSync(path.join(raiz, arq))) vm.runInThisContext(fs.readFileSync(path.join(raiz, arq), 'utf8'), { filename: arq });
const { createServer } = await import('vite');
const vite = await createServer({ root: raiz, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
const { PLANOS, pelosComandantes } = await vite.ssrLoadModule('/src/analise/planos.ts');
const { comandanteBanco } = await vite.ssrLoadModule('/src/analise/planos-banco.ts');
const { C } = await vite.ssrLoadModule('/src/analise/cartas.ts');
await vite.close();

const conta = Object.fromEntries(PLANOS.map(p => [p.k, 0]));
let total = 0, peloBanco = 0;
for (const nome of Object.keys(globalThis.CARD_DB.cards)) {
  const c = C(nome);
  if (!c || !/\bLegendary\b/.test(c.t || '') || !/\bCreature\b/.test((c.t || '').split(' // ')[0])) continue;
  const b = comandanteBanco(nome); total++; if (b) peloBanco++;
  const ctx = { A: { cmds: [c], uniq: [], tribe: null }, o: (c.o || '').split('\n//\n')[0], nome, mv: c.v, nAnexo: 0, ativos: new Set(), pb: b ? [b.perfil] : [] };
  // na ordem do catálogo, como no planoDe (alguns palpites olham os planos já ligados)
  for (const p of PLANOS) if (pelosComandantes(p, ctx, [b])) { conta[p.k]++; ctx.ativos.add(p.k); }
}
const saida = { _nota: 'gerado por ferramentas/planos-raridade.mjs: criaturas lendárias da base que ligam cada plano (n = total)', n: total, peloBanco, conta };
fs.writeFileSync(path.join(raiz, 'src/analise/raridade-planos.json'), JSON.stringify(saida, null, 1) + '\n');
console.log(`${total} criaturas lendárias (${peloBanco} pelo banco próprio)`);
console.log(Object.entries(conta).sort((a, b) => a[1] - b[1]).map(([k, v]) => `${k} ${v}`).join(' · '));
