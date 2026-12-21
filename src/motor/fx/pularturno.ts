// src/motor/fx/pularturno.ts — "skip your next turn" / "target opponent skips their next N turns" (CR 614.10, 500.7):
// op pularTurno {quem, qtd (padrão 1)} soma N turnos a pular no jogador (jogs[j].pulaTurnos). Lido em turno.ts ao
// tirar o próximo turno (normal ou extra): o turno pulado não acontece e o contador desce 1 (614.10a: "skip" é substituição).
// Chronatog Totem/Chronatog ({0}: +3/+3, pula o próximo turno), Magosi ({U},{T}), Ral Zarek (−7). WRAITHSEER 21/12.
import { M, type Ctx, type Efeito, type Estado } from '../nucleo';
import { H, jogsDe, qtdDe, qtdOk } from '../efeitos';

Object.assign(H, {
  pularTurno: {
    qtd: (q: any) => q === undefined || qtdOk(q),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const q = f.qtd === undefined ? 1 : qtdDe(e, f.qtd, ctx);
      for (const j of jogsDe(e, f, ctx)) if (q > 0) {
        e.jogs[j].pulaTurnos = (e.jogs[j].pulaTurnos || 0) + q; M.log(e, e.jogs[j].nome, 'pulará', q, 'turno(s)');
      }
    },
  },
});
// o próximo turno de j é pulado? (consome um): turno.ts, laço do próximo jogador e da fila de turnos extras
M.pulaTurno = (e: Estado, j: number) => {
  const P = e.jogs[j]; if (!P.pulaTurnos) return false;
  P.pulaTurnos--; M.log(e, P.nome, 'pula o turno'); return true;
};
