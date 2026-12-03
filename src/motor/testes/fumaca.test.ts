// src/motor/testes/fumaca.test.ts — T23: fumaça por carta. Cada carta do banco próprio (banco/cartas) entra em
// 3 partidas de até 20 turnos, 2 jogadores (terrenos das 5 cores + 3 cópias de cada carta do lote, agente básico) e o motor
// não pode lançar erro nem quebrar as invariantes de zona. Erro num lote → repete carta a carta para dar o nome.
// No CI roda uma amostra fixa (1 a cada 8 cartas, ~460); FUMACA=todas roda o banco inteiro (~3,6 mil).
import { test, expect } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
import { M } from '../index';
import type { Deck, Estado, ZonaJog } from '../tipos';
import { bancoProprio } from '../../dados/cartas';

const banco = bancoProprio();
M.usarCartas(banco);
const TERRA = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'].flatMap(t => Array(8).fill(t));
const todas = Object.keys(banco).filter(n => !(banco[n] as any).tipos?.includes('Land')).sort();
const passo = process.env.FUMACA === 'todas' ? 1 : 8;
const amostra = todas.filter((_, i) => i % passo === 0);
const LOTE = 10;
export const conjuradas = new Set<string>();   // carta do lote que o agente chegou a conjurar (a fumaça testou de verdade)

function zonasOk(e: Estado) {
  const visto = new Set<number>();
  const marca = (id: number) => { if (visto.has(id)) throw new Error(`objeto ${id} (${e.objs[id]?.n}) em duas zonas`); visto.add(id); };
  e.campo.forEach(marca); e.pilha.forEach(marca); (e.faseados || []).forEach(marca);
  for (const J of e.jogs) for (const z of M.ZONAS_JOG as ZonaJog[]) J.zonas[z].forEach(marca);
  for (const J of e.jogs) for (const c in J.reserva) if (J.reserva[c] < 0) throw new Error('mana negativa');
}

function joga(cartas: string[], semente: number) {
  const deck = (nome: string): Deck => ({ nome, comandante: [], cartas: [...TERRA, ...cartas.flatMap(n => [n, n, n])] } as any);
  const e = M.novoJogo([deck('A'), deck('B')], { semente, maxTurnos: 20 });
  const ag = M.agenteBasico();
  let k = 0;
  M.avancar(e);
  while (e.perg && !e.fim) {
    zonasOk(e);
    const k2 = ag(e, e.perg), op: any = e.perg.ops?.[k2];
    if (op && op.a === 'conjurar' && e.objs[op.id]) conjuradas.add(e.objs[op.id].n);
    M.responder(e, k2);
    if (++k > 2e5) throw new Error('não termina (200 mil perguntas)');
  }
  zonasOk(e);
}

/** roda o lote; se der erro, acha qual carta (sozinha) dá o erro */
function culpadas(lote: string[], semente: number): string[] {
  try { for (let r = 0; r < 3; r++) joga(lote, semente + 100000 * r); return []; } catch (err) {
    const r: string[] = [];
    for (const n of lote) try { for (let r = 0; r < 3; r++) joga([n], semente + 100000 * r); } catch (e2) { r.push(`${n}: ${String((e2 as Error).message || e2).slice(0, 160)}`); }
    return r.length ? r : [`lote ${lote[0]}…: ${String((err as Error).message || err).slice(0, 160)}`];
  }
}

const lotes: string[][] = [];
for (let i = 0; i < amostra.length; i += LOTE) lotes.push(amostra.slice(i, i + LOTE));
const ruins: string[] = [];
lotes.forEach((lote, i) => test(`fumaça lote ${i + 1}/${lotes.length} (${lote[0]} …)`, () => {
  const r = culpadas(lote, 7000 + i);
  ruins.push(...r);
  expect(r.join(" || ")).toBe("");
}, 120_000));
test('fumaça: resumo', () => { console.log(`fumaça: ${amostra.length} de ${todas.length} cartas em ${lotes.length} lotes · conjuradas ${amostra.filter(n => conjuradas.has(n)).length} · com erro ${ruins.length}`);
  if (process.env.FUMACA_NUNCA) require('node:fs').writeFileSync(process.env.FUMACA_NUNCA, amostra.filter(n => !conjuradas.has(n)).join('\n'));
});
