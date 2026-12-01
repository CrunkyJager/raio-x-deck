// T61: o cálculo da análise (analisa.ts, trocas.ts) roda sem DOM — sem document, localStorage nem fetch.
// Antes da T61 só dava para testar carregando o analise.ts inteiro com um DOM falso (analise.test.ts).
// @vitest-environment node
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const RAIZ = path.resolve(__dirname, '..', '..');
const g = globalThis as any;
let analisar: (t: string) => any, montarTrocas: (A: any) => any[];

beforeAll(async () => {
  g.window = g;   // os arquivos de dados gravam em window.* (no node, o global)
  for (const f of ['cards-db.js', 'sinergia-db.js', 'papeis-ia.js', 'exemplos.js'])
    vm.runInThisContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), { filename: f });
  ({ analisar } = await import('./analisa'));
  ({ montarTrocas } = await import('./trocas'));
}, 120000);

describe('cálculo sem tela (T61)', () => {
  it('não há DOM neste teste', () => {
    expect(typeof g.document).toBe('undefined');
    expect(typeof g.localStorage).toBe('undefined');
  });
  it('Krenko: analisa e sugere trocas sem tocar a tela', () => {
    const A = analisar(g.EXEMPLOS['Krenko, Mob Boss']);
    expect(A.cmds.map((c: any) => c.name)).toEqual(['Krenko, Mob Boss']);
    expect(A.unknown).toEqual([]);
    const sw = montarTrocas(A);
    expect(sw.length).toBeGreaterThan(0);
    expect(sw.map(s => s.out)).not.toContain('Coat of Arms');
  });
});
