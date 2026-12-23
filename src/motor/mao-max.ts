// src/motor/mao-max.ts — tamanho máximo de mão (CR 402.2), lido pelo descarte da limpeza (turno.ts, 514.1).
import { M, type Estado } from './nucleo';
// Reliquary Tower e cia. (est maoMax, padrão 7) lidos aqui até as camadas da T18
export function maoMax(e: Estado, j: number) {
  let m = 7;
  // afeta é relativo a quem controla a fonte: voce, cadaJogador (Folio of Fancies) ou cadaOponente (Jin-Gitaxias: número
  // imposto ao oponente limita para baixo; o meu próprio só aumenta)
  let teto = Infinity, soma = 0;
  for (const id of e.campo) {
    const o = e.objs[id];
    for (const s of M.dadoDe(e, o).est || []) {
      if (s.modo !== 'maoMax' || !atingeMao(s.afeta, o.ctrl, j)) continue;
      // "increased/reduced by N" (soma): ajuste depois dos números fixos (Jin-Gitaxias: -7 a cada oponente)
      if (typeof s.soma === 'number') soma += s.soma;
      else if (s.qtd === 'tudo') m = Infinity; else if (o.ctrl === j) m = Math.max(m, s.qtd); else teto = Math.min(teto, s.qtd);
    }
  }
  if (m !== Infinity) m = Math.max(0, Math.min(m, teto) + soma);
  // Ancient Silver Dragon, emblema da Wrenn
  for (const t of e.efTemp || []) if (t.ctrl === j) for (const s of t.est) if (s.modo === 'maoMax') m = s.qtd === 'tudo' ? Infinity : Math.max(m, s.qtd);
  return m;
}
const atingeMao = (afeta: string | undefined, dono: number, j: number) => afeta === 'cadaJogador' || (afeta === 'cadaOponente' ? dono !== j : dono === j);
M.maoMax = maoMax;
