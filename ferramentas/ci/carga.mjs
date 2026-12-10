// T49 passo 1 — régua da 1ª carga: soma o que a página baixa antes da 1ª tela.
// = <script src> clássicos do index.html (arquivos da raiz) + o bundle de entrada do Vite (dist/, com os
// <script type=module> e <link modulepreload|stylesheet> do dist/index.html). Pedaços sob demanda (import()) ficam fora.
// uso: node ferramentas/ci/carga.mjs [--sem-build]   → "carga 1ª tela: X MB (clássicos A + bundle B)"
import { readFileSync, statSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
const raiz = new URL('../../', import.meta.url).pathname;
if (!process.argv.includes('--sem-build') || !existsSync(raiz + 'dist/index.html')) execSync('npm run build --silent', { cwd: raiz, stdio: 'ignore' });   // com o prebuild (pedacos.mjs): o índice de nomes entra na conta, como na página de verdade
const tam = f => (existsSync(f) ? statSync(f).size : 0);
const src = readFileSync(raiz + 'index.html', 'utf8');
const classicos = [...src.matchAll(/<script(?![^>]*type="module")[^>]*\ssrc="([^"?]+)/g)].map(m => m[1].replace(/^\//, ''));
const A = classicos.reduce((s, f) => s + tam(raiz + f), 0);
const dist = readFileSync(raiz + 'dist/index.html', 'utf8');
const ent = [...dist.matchAll(/<(?:script[^>]*type="module"[^>]*src|link[^>]*rel="(?:modulepreload|stylesheet)"[^>]*href)="\/?([^"?]+)/g)].map(m => m[1]).filter(f => f.startsWith('assets/'));
const B = ent.reduce((s, f) => s + tam(raiz + 'dist/' + f), 0) + Buffer.byteLength(dist);
const I = tam(raiz + 'dist/db/indice.json');   // T49: a análise espera o índice de nomes antes da 1ª tela
const mb = n => (n / 1048576).toFixed(2);
if (process.argv.includes('-v')) for (const f of classicos) console.log(mb(tam(raiz + f)).padStart(7), f);
console.log(`carga 1ª tela: ${mb(A + B + I)} MB (clássicos ${mb(A)} + bundle ${mb(B)} + índice ${mb(I)}; meta T49 < 1.50)`);
