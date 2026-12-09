// src/dados/cartas.ts — carregador do banco próprio de cartas (banco/cartas/*.json, formato banco/esquema.json v2).
// T43: o banco v2 é o formato RX sem o campo `forge` e com metadados (v, id, oracleHash, rev) que o motor ignora,
// então o carregador entrega a carta como está, indexada pelo nome (`n`). Serve aos testes (Vitest) e ao site (Vite):
// o import.meta.glob põe os arquivos no bundle. Desde a T45 é a única fonte de cartas (sem reserva do Forge).
import type { Carta } from '../tipos/carta';

const arquivos = import.meta.glob<Carta>('../../banco/cartas/*.json', { eager: true, import: 'default' });

let cache: Record<string, Carta> | null = null;

/** Todas as cartas do banco próprio, por nome. */
export function bancoProprio(): Record<string, Carta> {
  if (cache) return cache;
  const db: Record<string, Carta> = {};
  for (const [arq, c] of Object.entries(arquivos) as [string, Carta][]) {
    if (db[c.n]) throw new Error(`carta repetida no banco: ${c.n} (${arq})`);
    db[c.n] = c;
  }
  return (cache = db);
}

/**
 * Embrulha uma base para anotar os nomes pedidos que não estão nela. O motor engole erro de carta em alguns
 * caminhos (filtros, condições), então o teste não pode confiar só na exceção "carta fora da base".
 */
export function anotandoFaltas<T extends object>(db: T): { db: T; faltas: Set<string> } {
  const faltas = new Set<string>();
  const p = new Proxy(db, {
    get(t, k) { if (typeof k === 'string' && !(k in t)) faltas.add(k); return (t as any)[k]; },
  });
  return { db: p, faltas };
}
