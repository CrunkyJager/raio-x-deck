// src/motor/pilha/espera.ts — Felipe 10/12: a Mesa nunca passa sozinha. O humano (J.espera) sem jogada também é
// perguntado quando o oponente poderia ler a pausa: com algo na pilha, nas suas fases principais (passar o turno é
// clique dele) e no passo final do oponente. A IA segue passando (M.passoPrioridade em prioridade.ts).
import { M, type Estado } from '../nucleo';

M.esperaHumano = (e: Estado, j: number) => {
  if (!e.jogs[j].espera) return false;
  const T = e.turno;
  return e.pilha.length > 0 || (T.ativo === j ? T.passo === 'principal1' || T.passo === 'principal2' : T.passo === 'final');
};
/** há lance além de passar e virar mana (o núcleo só pergunta à IA quando há) */
M.temJogada = (ops: any[]) => ops.some(o => o.a !== 'passar' && o.a !== 'mana');
/** sem jogada, o humano que espera vê a lista inteira (com as fontes de mana) */
M.opsEspera = (e: Estado, j: number, ops: any[]) => (M.temJogada(ops) ? ops : M.opcoesPrioridade(e, j));
