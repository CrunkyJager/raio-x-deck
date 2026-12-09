// src/dados/cartas-worker.ts — T64: o banco de cartas dentro do Worker do motor (src/mesa/worker.ts).
// No build, o vite.config.ts troca src/dados/cartas.ts por este arquivo só no bundle do Worker: assim o banco
// (banco/cartas/*.json) vai uma vez só ao navegador (no chunk banco-*) e a página o manda ao Worker por mensagem
// ({tipo: 'banco', db}) logo depois de criá-lo. Mesma interface do cartas.ts.
import type { Carta } from '../tipos/carta';
export { anotandoFaltas } from './faltas-banco';

let cache: Record<string, Carta> | null = null;

/** Guarda o banco que a página mandou (primeira mensagem do Worker). */
export function definirBanco(db: Record<string, Carta>): void { cache = db; }

/** Todas as cartas do banco próprio, por nome (o que a página mandou). */
export function bancoProprio(): Record<string, Carta> {
  if (!cache) throw new Error('motor: banco de cartas ainda não chegou ao Worker');
  return cache;
}
