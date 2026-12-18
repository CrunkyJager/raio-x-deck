// src/mesa/previa.svelte.ts — prévia do ataque (mesa-amigos item 1): o Worker refaz a cada clique na tela de ataque
// (mensagem 'previa'); a resposta fica aqui até a tela (PreviaCombate.svelte) ler. n = a pergunta (q.n) a que ela vale.
import type { PreviaCombate } from './previa-combate';
export const PREVIA = $state<{ n: number; chave: string; pv: PreviaCombate | null; espera: boolean }>({ n: -1, chave: '', pv: null, espera: false });

/** pede a prévia do ataque marcado (alvo + criaturas); só a última pedida vale */
export function pedirPreviaAtaque(roda: (tipo: string, msg: any) => Promise<any>, q: any, alvo: number, at: number[]) {
  const chave = JSON.stringify([q.n, alvo, at]);
  PREVIA.n = q.n; PREVIA.chave = chave; PREVIA.pv = null; PREVIA.espera = at.length > 0;
  if (!at.length) return;
  roda('previa', { alvo, at }).then(r => { if (PREVIA.chave === chave) { PREVIA.pv = r || null; PREVIA.espera = false; } })
    .catch(() => { if (PREVIA.chave === chave) PREVIA.espera = false; });
}
