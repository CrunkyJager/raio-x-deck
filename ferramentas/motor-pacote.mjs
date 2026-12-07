// ferramentas/motor-pacote.mjs — T50: o motor novo empacotado (vite build --ssr, sem minificar) numa pasta temporária,
// como o site o roda (Worker com o bundle). Fora do Vite SSR cada M.x deixa de passar pelo getter do import: ~13% mais
// rápido nas partidas, com o resultado idêntico (hash por partida, ferramentas/partida-hash.mjs).
// Uso: const { rodarArena, M, monta, parseLista, simulada, fecha } = await motorPacote();   (fecha() apaga a pasta)
import { build } from 'vite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
export async function motorPacote(root = process.cwd()) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'raiox-pacote-'));
  await build({ root, logLevel: 'warn', configFile: false, build: { ssr: true, outDir: out, emptyOutDir: true, minify: false,
    rollupOptions: { input: { arena: path.join(root, 'src/mesa/arena.ts'), modelo: path.join(root, 'src/mesa/modelo.ts'), motor: path.join(root, 'src/motor/index.ts'), simulada: path.join(root, 'src/mesa/simulada.ts') },
      output: { format: 'es', entryFileNames: '[name].mjs' } } } });
  const { rodarArena } = await import(path.join(out, 'arena.mjs'));
  const { M } = await import(path.join(out, 'motor.mjs'));
  const { monta, parseLista } = await import(path.join(out, 'modelo.mjs'));
  const simulada = await import(path.join(out, 'simulada.mjs'));
  return { rodarArena, M, monta, parseLista, simulada, fecha: async () => fs.rmSync(out, { recursive: true, force: true }) };
}
