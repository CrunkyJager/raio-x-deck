// src/dados/faltas-banco.ts — anotador de cartas pedidas fora da base (usado pelos testes e pela Mesa).

/**
 * Embrulha uma base para anotar os nomes pedidos que não estão nela. O motor engole erro de carta em alguns
 * caminhos (filtros, condições), então o teste não pode confiar só na exceção "carta fora da base".
 */
export function anotandoFaltas<T extends object>(db: T): { db: T; faltas: Set<string> } {
  const faltas = new Set<string>();
  const p = new Proxy(db, {
    // "Emblema (Carta)" é o nome que o motor dá ao emblema (fx/temporario.ts), não carta do banco
    get(t, k) { if (typeof k === 'string' && !(k in t) && !k.startsWith('Emblema (')) faltas.add(k); return (t as any)[k]; },
  });
  return { db: p, faltas };
}
