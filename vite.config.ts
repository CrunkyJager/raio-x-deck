// T43: Vite + Svelte 5. Enquanto a migração anda (passos b..e), os scripts clássicos da raiz
// (<script src> sem type=module no index.html) e as pastas que eles leem por fetch/Worker
// são copiados como estão para dist/. Cada módulo que for para src/ sai desta lista sozinho
// (quando a tag sair do index.html).
import { defineConfig, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const PASTAS = ['dados', 'db'];   // db/ = pedaços por identidade (T49, gerado no prebuild); dados/*.json (fetch, opcional)
// auditoria 01/12: de planejamento/ só o roadmap vai ao site (diário, decisões e planos internos ficam fora)
// T40: manifest e ícones do app instalável (o sw.js vai à parte, com a versão do build dentro)
const SOLTOS = ['planejamento/roadmap.html', 'manifest.webmanifest', 'icone.svg', 'icone-192.png', 'icone-512.png'];

function classicos(): Plugin {
  let saida = 'dist';
  return {
    name: 'raiox-classicos',
    apply: 'build',
    configResolved(c) { saida = c.build.outDir; },
    closeBundle() {
      const html = readFileSync('index.html', 'utf8');
      const arqs = [...html.matchAll(/<script\s+src="([^"?:]+)(?:\?[^"]*)?"\s*><\/script>/g)].map(m => m[1]);
      for (const a of [...arqs, ...PASTAS, ...SOLTOS]) if (existsSync(a)) { mkdirSync(dirname(resolve(saida, a)), { recursive: true }); cpSync(a, resolve(saida, a), { recursive: true }); }
      // T40: cada build tem um cache novo no service worker (o velho é apagado quando o novo assume)
      const versao = (html.match(/RAIOX_V = "(\d+)"/) || [])[1] || String(Date.now());
      writeFileSync(resolve(saida, 'sw.js'), readFileSync('sw.js', 'utf8').replace("'__VERSAO__'", `'${versao}-${Date.now().toString(36)}'`));
    },
  };
}

// T64 (auditoria 01/12): no bundle do Worker do motor, src/dados/cartas.ts (que põe banco/cartas/*.json no bundle)
// vira src/dados/cartas-worker.ts (o banco chega por mensagem). Sem isso o banco ia duas vezes ao navegador.
function bancoPorMensagem(): Plugin {
  const de = resolve('src/dados/cartas.ts'), para = resolve('src/dados/cartas-worker.ts');
  return {
    name: 'raiox-banco-por-mensagem',
    enforce: 'pre',
    apply: 'build',
    async resolveId(fonte, quem) {
      if (!quem || !/\/dados\/cartas(\.ts)?$/.test(fonte)) return null;
      const r = await this.resolve(fonte, quem, { skipSelf: true });
      return r && r.id === de ? para : null;
    },
  };
}

export default defineConfig({
  base: './',          // GitHub Pages em /raio-x-deck/ e python3 -m http.server na raiz, os dois
  plugins: [svelte(), classicos()],
  build: { outDir: 'dist', emptyOutDir: true },
  // banco de 30 no CI (npm run dev): sem isto o Vite só acha o Firebase (import dinâmico) no meio da rodada,
  // refaz o pré-empacotamento e a página aberta perde o arquivo velho ("Failed to fetch dynamically imported module")
  optimizeDeps: { include: ['firebase/app', 'firebase/app-check', 'firebase/auth', 'firebase/firestore'] },
  worker: { format: 'es', plugins: () => [bancoPorMensagem()] },
});
