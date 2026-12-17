// src/mesa/resposta.ts — reporte ULPY (16/12, Safana × Voja, turno 7: "eu não bloqueei com o comandante").
// A resposta da tela é a POSIÇÃO da opção na lista. No bloqueio o motor pergunta um bloqueador por vez, e a lista
// muda depois de cada escolha ([Pronto, Secret Door, Safana] → [Pronto, Safana]). Um clique a mais na mesma tela
// (clique duplo na carta e depois Confirmar; a tela não travava porque o Jogar lê T só ao nascer) entrava como
// resposta da pergunta SEGUINTE: a posição 1 agora era o Safana, e o registro dizia "Safana×Voja, Secret Door×Voja".
// Regra: só vale a resposta da pergunta que está aberta (G.q), e só da tela daquela pergunta (n = q.n).

/** true = a resposta é da pergunta aberta; false = clique velho (sem pergunta aberta ou de outra tela) */
export function respostaVale(G: { q: any } | null | undefined, n?: number): boolean {
  return !!G && !!G.q && (n === undefined || n === G.q.n);
}
