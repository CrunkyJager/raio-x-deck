// src/motor/fx/escolha-opcao.ts — um jogador escolhe, na resolução, UMA de duas (ou mais) listas de efeitos.
// "Each opponent faces a villainous choice — A, or B" (CR 701.56a: o jogador escolhe uma das opções e ela acontece;
// Ensnared by the Mara): dentro de repetirCada com quem 'cadaAtual' cada oponente escolhe a sua; sem quem, quem controla.
// Os efeitos da opção valem com o mesmo ctx (quem/ctrl 'cadaAtual' = quem escolheu). Cada efeito de dentro é uma
// etapa (ctx.opcao guarda a opção e o progresso), como no repetirCada (fx/conjurar.ts).
import { M, type Ctx, type Efeito, type Estado } from '../nucleo';
import { H, dentroCada } from '../efeitos';

Object.assign(H, {
  escolherOpcao: {
    campos: ['opcoes', 'vilanesca'],
    qtd: (q: any) => q === undefined,
    ok: (f: Efeito) => Array.isArray(f.opcoes) && f.opcoes.length >= 2 && (f.vilanesca === undefined || f.vilanesca === true)
      && (f.quem === undefined || f.quem === 'voce' || (f.quem === 'cadaAtual' && dentroCada > 0))
      && f.opcoes.every((l: Efeito[]) => Array.isArray(l) && l.length > 0
        && l.every(x => x.op !== 'escolherOpcao' && x.op !== 'modal') && M.fxSuportado(l, { topo: false })),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: any) {
      const quem = f.quem === 'cadaAtual' ? ctx.cadaAtual : ctx.voce; if (quem === undefined || e.jogs[quem].saiu) return;
      let R = ctx.opcao;
      if (!R || R.f !== f || R.quem !== quem) {
        const r = ask(quem, 'opcao', f.opcoes.map((_: any, v: number) => ({ a: 'opcao', v })), { fonte: (e.objs[ctx.este] || {}).n, vilanesca: !!f.vilanesca });
        R = ctx.opcao = { f, quem, k: r.v, i: 0 }; M.log(e, e.jogs[quem].nome, 'escolhe a opção', r.v + 1, f.vilanesca ? '(escolha vilanesca)' : '');
        if (ask.etapa) ask.etapa();
      }
      const l: Efeito[] = f.opcoes[R.k];
      while (R.i < l.length) { M.executar(e, l[R.i], ctx, ask); R.i++; if (ask.etapa) ask.etapa(); if (e.fim) break; }
      delete ctx.opcao;
    },
  },
});
