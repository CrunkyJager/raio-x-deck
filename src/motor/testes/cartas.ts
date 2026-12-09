// exemplos.js é um script que pendura em window: carregado pelo require do node (sem passar pelo transformador do Vite).
// T45: o cartas-rx.js (conversão do Forge) saiu; o motor lê só o banco próprio.
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const g = globalThis as any;
g.window = g.window || g;
export const exemplos = () => { if (!g.window.EXEMPLOS) req('../../../exemplos.js'); return g.window.EXEMPLOS; };
