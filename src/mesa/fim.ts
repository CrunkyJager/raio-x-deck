// src/mesa/fim.ts — reporte de 16/12 ("quando perco ou ganho, a partida some sem tela"). A janela de fim (AoVivo.svelte)
// diz quem venceu, em que turno e como: dano, veneno, dano de comandante, grimório vazio ou efeito de carta.
// comoSaiu lê o jogador do motor no fim (a vida, o veneno e o dano de comandante ficam nele depois de sair, CR 800.4a).

/** por que o jogador saiu, em português ("dano de comandante: 21 de Voja") ou null se ainda está na mesa */
export function comoSaiu(J: any, nomeCmd: (id: string) => string | null = () => null): string | null {
  if (!J || !J.saiu) return null;
  const cmd = Object.entries<any>(J.danoCmd || {}).find(([, d]) => d >= 21);
  if (cmd) { const n = nomeCmd(cmd[0]); return `dano de comandante (${cmd[1]}${n ? ' de ' + n : ''})`; }
  if (J.veneno >= 10) return `veneno (${J.veneno} marcadores)`;
  if (J.vida <= 0) return `dano (vida ${J.vida})`;
  if (J.comprouVazio) return 'comprou com o grimório vazio';
  if (typeof J.saiu === 'string' && /efeito/.test(J.saiu)) return 'efeito de carta ("perde o jogo")';
  return 'saiu do jogo';
}

export type Fim = { bom: boolean; titulo: string; txt: string; turno: number | null; como: string[] };

/** o texto da janela: r = o resultado da partida (arena.ts: venc, fim, turno, P[j].como/saiuT), eu = o seu lugar */
export function resumoDoFim(r: any, eu: number, nomes: string[]): Fim {
  const v = r.venc, nome = (j: number) => (j === eu ? 'Você' : nomes[j] || `Jogador ${j + 1}`);
  const P: any[] = r.P || [], turno = r.turno ?? null;
  const txt = r.fim === 'tempo' ? `Acabou o tempo no turno ${turno}: ${v >= 0 ? (v === eu ? 'você estava na frente' : `${nome(v)} estava na frente`) : 'ninguém na frente'} (mais vida).`
    : r.fim === 'campo' ? `Campo cheio no turno ${turno}: ${v === eu ? 'você controla' : `${nome(v)} controla`} a mesa.`
    : v >= 0 ? `${v === eu ? 'Você venceu' : `Venceu ${nome(v)}`} no turno ${turno}.` : `Ninguém venceu (turno ${turno}).`;
  const como = P.map((p, j) => (p && p.como ? `${nome(j)} saiu${p.saiuT ? ` no turno ${p.saiuT}` : ''}: ${p.como}` : null)).filter(Boolean) as string[];
  // você primeiro (é o que a pessoa quer saber)
  const meu = P[eu] && P[eu].como ? como.findIndex(l => l.startsWith('Você')) : -1;
  if (meu > 0) como.unshift(...como.splice(meu, 1));
  return { bom: v === eu, titulo: v === eu ? '🏆 Você venceu!' : P[eu] && P[eu].como ? '☠ Você perdeu' : '⚑ Fim de jogo', txt, turno, como };
}

/** desistir (104.3a): o aviso que fica no lugar da mesa (antes a mesa sumia e voltava o replay da partida anterior) */
export function textoDesistiu(turno: number | null): string {
  return `Você desistiu da partida${turno ? ` no turno ${turno}` : ''}. Para jogar outra, clique em "Jogar você mesmo";`
    + ' se algo deu errado, "⚑ Reportar problema" leva o registro dela junto.';
}
