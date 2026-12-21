// src/motor/fx/turnos.ts — quem joga o próximo turno: turno extra (500.7), turno pulado (500.11, 614.10) e saída do jogo (800.4k).
// Saiu de turno.ts (teto de tamanho, 21/12) quando ganhou o "skip your next turn" (Magosi, Chronatog Totem, Ral Zarek).
import { M, type Efeito, type Estado, type Ctx } from '../nucleo';
import { H, jogsDe, qtdDe, qtdOk } from '../efeitos';

Object.assign(H, {
  // "you skip your next turn" / "target opponent skips their next X turns": o jogador fica devendo N turnos (jog.pular);
  // o próximo turno dele (extra ou não) não acontece e a ordem segue (614.10: é substituição, pular de novo pula o seguinte)
  pularTurno: {
    qtd: (q: any) => q === undefined || qtdOk(q),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const q = f.qtd === undefined ? 1 : qtdDe(e, f.qtd, ctx); if (q <= 0) return;
      for (const j of jogsDe(e, f, ctx)) {
        const J: any = e.jogs[j]; J.pular = (J.pular || 0) + q; M.log(e, J.nome, `pulará ${q > 1 ? `os próximos ${q} turnos` : 'o próximo turno'}`);
      }
    },
  },
});

// o próximo ativo. Turno extra (500.7): o último criado vem primeiro; de quem saiu ou tem substituição que impede é tirado;
// depois dele a ordem segue de onde estava (T.baseOrdem). Quem deve turno pulado perde o próximo dele (extra ou não).
M.proximoAtivo = (e: Estado) => {
  const T = e.turno, n = e.jogs.length, ex = () => e.turnosExtra || [];
  let base = T.baseOrdem ?? T.ativo, p = base; T.baseOrdem = null;
  for (let g = 0; g < 8 * n + 40; g++) {
    while (ex().length && (j => e.jogs[j].saiu || M.pulaTurnoExtra(e, j))(ex()[ex().length - 1])) e.turnosExtra.pop();
    if (ex().length) { T.baseOrdem = base; p = e.turnosExtra.pop(); }
    else { do base = (base + 1) % n; while (e.jogs[base].saiu); p = base; T.baseOrdem = null; }
    const J: any = e.jogs[p]; if (!(J.pular > 0)) break;
    J.pular--; M.log(e, J.nome, 'pula o turno');
  }
  return p;
};
