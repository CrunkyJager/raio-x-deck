// src/mesa/rodada.ts — T09 pedaço 1: o relógio da Mesa (rodada = volta na mesa a partir de quem começou), o
// desempate por vida quando acabam as rodadas e o laço "joga até o fim" — os mesmos da arena.ts, num lugar só,
// para a análise da partida jogar o resto a partir de um clone do estado.
import { M } from '../motor/index';

/** o que conta as rodadas (a Sessao da arena tem estes campos) */
export interface Relogio { rodada: number; ultAtivo: number; ultTurno: number }

/** começou um turno novo? Conta a rodada quando a vez volta a quem começou; antesDaVolta roda antes de somar */
export function contarRodada(r: Relogio, e: any, n: number, antesDaVolta?: () => void): boolean {
  if (e.turno.n === r.ultTurno || e.turno.passo === 'mulligan') return false;
  const pos = (e.turno.ativo - e.turno.primeiro + n) % n;
  if (pos <= r.ultAtivo || r.ultAtivo < 0) { if (antesDaVolta) antesDaVolta(); r.rodada++; }
  r.ultAtivo = pos; r.ultTurno = e.turno.n;
  return true;
}

/** acabou o tempo: vence quem está vivo com mais vida (empate: o primeiro na ordem dos jogadores); -1 = ninguém */
export function vencedorPorVida(e: any): number {
  const v = e.jogs.filter((J: any) => !J.saiu).sort((a: any, b: any) => b.vida - a.vida);
  return v.length ? v[0].i : -1;
}

/** quem venceu: o motor (e.fim) ou, sem ele, a vida */
export function vencedorDe(e: any): { venc: number; tempo: boolean } {
  if (e.fim && e.fim.vencedor != null) return { venc: e.fim.vencedor, tempo: false };
  return { venc: vencedorPorVida(e), tempo: true };
}

/** joga até o fim com um agente em todos os lugares (a regra das rodadas da Mesa: passou de tmax, acaba) */
export function jogarAteOFim(e: any, agente: (e: any, p: any) => number, tmax: number, r: Relogio) {
  const n = e.jogs.length;
  contarRodada(r, e, n);
  while (e.perg && !e.fim) {
    if (r.rodada > tmax) break;
    M.responder(e, agente(e, e.perg));
    contarRodada(r, e, n);
  }
  return { ...vencedorDe(e), rodada: r.rodada };
}
