// src/motor/testes/trava-oraculo-109.test.ts — travas Oracle × banco das famílias dos lotes 109–112 (WRAITHSEER nuvem 17/12).
// Mesmo jeito de trava-oraculo.test.ts (arquivo à parte para não colidir com o conserto dos lotes 96–108).
import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { M } from '../index';
import { bancoProprio } from '../../dados/cartas';

const db = bancoProprio();
const fonte = readFileSync(new URL('../../../cards-db.js', import.meta.url), 'utf8');
const cdb = JSON.parse(fonte.slice(fonte.indexOf('{'), fonte.lastIndexOf('}') + 1)).cards as Record<string, unknown>;
const chave: Record<string, string> = {};
for (const k of Object.keys(cdb)) { chave[k] = k; if (k.includes(' // ') && !chave[k.split(' // ')[0]]) chave[k.split(' // ')[0]] = k; }
const oraculo = (n: string) => JSON.stringify(cdb[chave[n] ?? n] ?? '').replace(/\\n/g, '\n');
/** todo objeto do json da carta que bate em ok (anda por fx, est, kw, faces…) */
const achar = (x: any, ok: (y: any) => boolean, r: any[] = []): any[] => {
  if (Array.isArray(x)) x.forEach(y => achar(y, ok, r));
  else if (x && typeof x === 'object') { if (ok(x)) r.push(x); Object.values(x).forEach(y => achar(y, ok, r)); }
  return r;
};

// 702.21a: resguardo ("Ward—[custo]") sempre tem custo. Sem custo legível o motor não cria o gatilho e a palavra some calada.
// Família "hexproof escrito como resguardo" (Shore Up, My Precious: o Oracle diz hexproof = antimagia, 702.11) e
// "custo de resguardo que o motor não lia" (Maha: descartar).
test('Oracle "Ward": todo resguardo do banco tem custo que o motor lê; carta sem "ward" no Oracle não tem resguardo', () => {
  const semCusto: string[] = [], semWard: string[] = []; let vistas = 0;
  for (const n of Object.keys(db)) {
    const ks = achar(db[n], y => y.k === 'resguardo'); if (!ks.length) continue;
    vistas++;
    if (ks.some(k => !(M as any).custoResg(k))) semCusto.push(n);
    if (!/\bward\b/i.test(oraculo(n)) && cdb[chave[n] ?? n]) semWard.push(n);
  }
  expect(vistas).toBeGreaterThanOrEqual(30);
  expect(semCusto).toEqual([]);
  expect(semWard).toEqual([]);
});

// 707.10c: "Copy … You may choose new targets for the copy" = copiar* com novoAlvo. Sem ele a cópia repete os alvos do
// original e nunca pergunta (Reiterate e Pyromancer's Goggles, lote 111). Texto de lembrete (tempestade, replicar) fica de
// fora: a palavra-chave já copia com novoAlvo (pilha.ts). Carta com "falta" escrita está avisada e passa.
test('Oracle "choose new targets for the copy": banco com copiar* novoAlvo', () => {
  const re = /choose new targets? for the cop(y|ies)/gi, ruim: string[] = []; let vistas = 0;
  for (const n of Object.keys(db)) {
    const t = oraculo(n).replace(/\([^)]*\)/g, ''), q = (t.match(re) || []).length; if (!q) continue;
    vistas++;
    const com = achar(db[n], y => typeof y.op === 'string' && y.op.startsWith('copiar') && y.novoAlvo).length;
    if (com < q && !(db[n] as any).falta) ruim.push(n);
  }
  expect(vistas).toBeGreaterThanOrEqual(5);
  expect(ruim).toEqual([]);
});

// 115.1 / 109.1 (WRAITHSEER nuvem 30/12, família "any other target / another target que exclui a própria fonte"): numa
// habilidade cujo primeiro alvo já vem com "another"/"other" ("deals 3 damage to any other target", "another target creature"),
// o "outro" é em relação à FONTE (ou à criatura encantada, Pain for All; ou ao jogador do evento, The Lord of Pain), não a um
// alvo anterior. O banco tem de dizer isso no alvo: exceto 'este'/'equipada'/'doEvento' ou f/ou com outro. Sem isso a própria
// Batalha mirava a si mesma (Invasion of Ulgrotha, lote 158). "other target" depois de outro "target" no mesmo parágrafo
// (Return to Dust, Comet Storm, Ral Zarek) é diferente do alvo anterior e fica de fora.
test('Oracle "any other target"/"another target" sem alvo antes: o alvo do banco exclui a fonte', () => {
  const re = /\b(any other|another|other) target/i, ruim: string[] = []; let vistas = 0;
  const exclui = (y: any) => ['este', 'equipada', 'doEvento'].includes(y.exceto) || (y.f && typeof y.f === 'object' && y.f.outro) || (y.ou && y.ou.outro);
  for (const n of Object.keys(db)) {
    const ps = oraculo(n).replace(/\([^)]*\)/g, '').split('\n').filter(l => { const m = l.search(re); return m >= 0 && !/\btarget/i.test(l.slice(0, m)); });
    if (!ps.length) continue;
    vistas++;
    if (!achar(db[n], y => Array.isArray(y.alvos) && y.alvos.some(exclui)).length && !(db[n] as any).falta) ruim.push(n);
  }
  expect(vistas).toBeGreaterThanOrEqual(60);
  expect(ruim).toEqual([]);
});
