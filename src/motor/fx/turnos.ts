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
  // CR 722 (Emrakul, the Promised End; Mindslaver): "you gain control of target player during that player's next turn".
  // Fica marcado em e.ctrlTurno; M.proximoAtivo liga e.ctrlAtual quando o turno dele começa. depois: turno extra a ele.
  controlarTurno: {
    campos: ['extraDepois'], ok: (f: any) => f.extraDepois === undefined || f.extraDepois === true,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      for (const j of jogsDe(e, f, ctx)) {
        if (j === ctx.voce) continue;   // 722.2: controlar a si mesmo não muda nada
        ((e as any).ctrlTurno ||= []).push({ de: j, por: ctx.voce, depois: !!(f as any).extraDepois });
        M.log(e, e.jogs[ctx.voce].nome, 'controlará o próximo turno de', e.jogs[j].nome);
      }
    },
  },
});

// o próximo ativo. Turno extra (500.7): o último criado vem primeiro; de quem saiu ou tem substituição que impede é tirado;
// depois dele a ordem segue de onde estava (T.baseOrdem). Quem deve turno pulado perde o próximo dele (extra ou não).
M.proximoAtivo = (e: Estado) => {
  const T = e.turno, n = e.jogs.length, ex = () => e.turnosExtra || [], E: any = e;
  if (E.ctrlAtual) {   // acabou o turno controlado (722.3): Emrakul dá o turno extra "after that turn" (500.7: vem já)
    const c = E.ctrlAtual; E.ctrlAtual = null; M.log(e, e.jogs[c.de].nome, 'volta a controlar a si mesmo');
    if (c.depois) { (e.turnosExtra ||= []).push(c.de); M.log(e, e.jogs[c.de].nome, 'terá um turno extra'); }
  }
  let base = T.baseOrdem ?? T.ativo, p = base; T.baseOrdem = null;
  for (let g = 0; g < 8 * n + 40; g++) {
    while (ex().length && (j => e.jogs[j].saiu || M.pulaTurnoExtra(e, j))(ex()[ex().length - 1])) e.turnosExtra.pop();
    if (ex().length) { T.baseOrdem = base; p = e.turnosExtra.pop(); }
    else { do base = (base + 1) % n; while (e.jogs[base].saiu); p = base; T.baseOrdem = null; }
    const J: any = e.jogs[p]; if (!(J.pular > 0)) break;
    J.pular--; M.log(e, J.nome, 'pula o turno');
  }
  const cs: any[] = E.ctrlTurno || [], ic = cs.findIndex(c => c.de === p && !e.jogs[c.por].saiu);
  if (ic >= 0) {   // 722.1: o mais recente vale (722.4: os outros também acabam neste turno)
    const todos = cs.filter(c => c.de === p), c = todos[todos.length - 1];
    E.ctrlTurno = cs.filter(x => x.de !== p);
    E.ctrlAtual = { ...c, depois: todos.some(x => x.depois) };
    M.log(e, e.jogs[c.por].nome, 'controla o turno de', e.jogs[p].nome);
  }
  return p;
};

// quem toma as decisões do jogador j agora (722.1: o controlador do turno decide tudo por ele)
M.decisor = (e: Estado, j: number) => { const c = (e as any).ctrlAtual; return c && c.de === j && !e.jogs[c.por].saiu ? c.por : j; };
// a IA que controla o turno de outro não joga a favor dele: passa a prioridade e não ataca (722.6 deixa escolher)
M.respostaControlada = (e: Estado, p: any) => {
  if (M.decisor(e, p.j) === p.j) return -1;
  const a = p.tipo === 'acao' ? 'passar' : p.tipo === 'atacar' ? 'pronto' : null;
  return a ? p.ops.findIndex((o: any) => o.a === a) : -1;
};
// agente que responde a pergunta: o de quem decide; IA controlando outro usa a resposta acima quando dá
M.responderCom = (e: Estado, agentes: Record<number, any>, p: any) => {
  const d = M.decisor(e, p.j), k = d !== p.j ? M.respostaControlada(e, p) : -1;
  return k >= 0 ? k : (agentes[d] || agentes[0])(e, p);
};
