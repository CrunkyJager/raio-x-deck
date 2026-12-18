// src/motor/estado/topo.ts — as N cartas do topo do grimório, do topo para baixo (o topo é o FIM da lista).
// Família "topo com N = 0" (WRAITHSEER nuvem 17/12): g.slice(-0) é a lista INTEIRA, então "olhe/exile/vidência X" com
// X = 0 pegava o grimório todo (Villainous Wealth X=0 exilava as 31 cartas). Toda leitura do topo passa por aqui.
export const topoDe = (g: readonly number[], n: number): number[] => n > 0 ? g.slice(-n).reverse() : [];
