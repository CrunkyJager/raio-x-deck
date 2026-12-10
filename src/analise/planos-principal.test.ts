// T65: o plano principal sai do peso na mistura e, no empate, do plano que menos comandantes ligam (raridade-planos.json,
// gerada por ferramentas/planos-raridade.mjs), não da ordem fixa do quadro.
import { describe, test, expect, beforeAll } from 'vitest';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
import RARIDADE from './raridade-planos.json';
let planoDe: (A: any) => any, C: (n: string) => any, PLANOS: any[], compararPlanos: (f: (k: string) => number) => (a: string, b: string) => number;
beforeAll(async () => {
  const g = globalThis as any, RAIZ = path.resolve(__dirname, '..', '..'); g.window = g;
  for (const f of ['cards-db.js', 'sinergia-db.js', 'papeis-ia.js']) vm.runInThisContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), { filename: f });
  ({ planoDe } = await import('./efeitos')); ({ C } = await import('./cartas')); ({ PLANOS, compararPlanos } = await import('./planos'));
}, 120000);

const soComandante = (nome: string) => planoDe({ cmds: [C(nome)], uniq: [], cards: [], cmdThemes: new Set(), tribe: null, ideia: '' });

describe('T65: plano principal pelo peso', () => {
  test('a tabela de raridade cobre o catálogo inteiro', () => {
    for (const p of PLANOS) expect(RARIDADE.conta, p.k).toHaveProperty(p.k);
    expect(RARIDADE.n).toBeGreaterThan(1000);
  });
  test('peso diferente manda; no empate, o plano mais raro vem antes; sem medida (tribo) vai por último', () => {
    const iguais = compararPlanos(() => 1), pesos: Record<string, number> = { ataque: 1, altwin: 0.5 };
    expect(['ataque', 'altwin', 'enchant'].sort(iguais)).toEqual(['altwin', 'enchant', 'ataque']);
    expect(['altwin', 'ataque'].sort(compararPlanos(k => pesos[k]))).toEqual(['ataque', 'altwin']);
    expect(['tribo', 'ataque'].sort(iguais)).toEqual(['ataque', 'tribo']);
  });
  test('a mistura sai na mesma ordem do principal', () => {
    const P = soComandante('Knuckles the Echidna');
    expect(P.mistura.map((m: any) => m.k)).toEqual([...P.ativos].sort(compararPlanos(() => 1)));
  });
});
