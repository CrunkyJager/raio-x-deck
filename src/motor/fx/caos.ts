// src/motor/fx/caos.ts — op jogoDoCaos (Game of Chaos): "Flip a coin. If you win the flip, you gain 1 life and target opponent
// loses 1 life, and you decide whether to flip again. If you lose the flip, you lose 1 life and that opponent gains 1 life,
// and that player decides whether to flip again. Double the life stakes with each flip."
// Quem decide continuar é quem GANHOU a última moeda; a aposta dobra a cada moeda (1, 2, 4…). A IA continua só se, perdendo a
// próxima, ainda fica viva com folga (vida > 2 × a próxima aposta). Ganhou = evento ganhaMoeda (Okaun, Zndrsplt; 705).
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H, jogsDe } from '../efeitos';

const TETO = 30;   // trava: 2^30 de vida já acabou o jogo muito antes
Object.assign(H, {
  jogoDoCaos: {
    campos: [],
    ok: (f: Efeito) => f.quem === 'alvoJogador' && f.qtd === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?: any) {
      const op = jogsDe(e, f, ctx)[0]; if (op === undefined) return;
      const eu = ctx.voce;
      // 1º perguntar tudo (pilha.ts: o passo roda de novo a cada resposta): as moedas sorteadas ficam no processo para a
      // volta seguinte ler as mesmas; a vida é só de conta para a IA decidir
      const P: any = e.proc || {}, moedas: boolean[] = P.caos || (P.caos = []);
      const vida = [e.jogs[eu].vida, e.jogs[op].vida]; let n = 0;
      for (let aposta = 1; n < TETO; n++, aposta *= 2) {
        if (moedas.length <= n) moedas.push(M.ganhaMoeda(e, eu));
        const g = moedas[n] ? 0 : 1; vida[g] += aposta; vida[1 - g] -= aposta;
        if (vida[0] <= 0 || vida[1] <= 0) { n++; break; }
        const segue = vida[g] > 4 * aposta;   // a próxima aposta é 2×: perdendo, ainda sobra outro tanto
        const sim = { a: 'escolha', v: 1, t: 'jogar de novo' }, nao = { a: 'escolha', v: 0, t: 'parar' };
        const ops = segue ? [sim, nao] : [nao, sim];
        const r = ask ? ask(g ? op : eu, 'escolha', ops, { op: 'jogoDoCaos', id: ctx.este }) : ops[0];
        if (!((r && r.v !== undefined ? r : ops[0]).v)) { n++; break; }
      }
      delete P.caos;
      // 2º aplicar: ganhou = evento ganhaMoeda (Okaun, Zndrsplt; 705), perdeu = perdeMoeda (Karplusan Minotaur)
      for (let i = 0, aposta = 1; i < n && !e.fim; i++, aposta *= 2) {
        M.log(e, e.jogs[eu].nome, moedas[i] ? 'ganha no cara ou coroa' : 'perde no cara ou coroa', '(aposta ' + aposta + ')');
        const [g, p] = moedas[i] ? [eu, op] : [op, eu];
        M.ganharVida(e, g, aposta); M.perderVidaFx(e, [p], aposta);
        M.evento(e, { ev: moedas[i] ? 'ganhaMoeda' : 'perdeMoeda', j: eu });
      }
    },
  },
} satisfies Record<string, Manipulador>);
