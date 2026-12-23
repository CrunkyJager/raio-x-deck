// src/motor/fx/jogador-escolhido.ts — "choose an opponent / a player" sem mirar (115.10a): o jogador fica guardado na fonte
// (o.escolha.jog, some ao mudar de zona: 400.7) e o gatilho lê com jog 'escolhido' (gatilhos.ts relJog).
// Shinryu, Transcendent Rival: "As this creature transforms into Shinryu, choose an opponent. Whenever the chosen player
// loses the game, you win the game." (o escolherJogador vem logo antes do transformar no mesmo efeito)
import { M, type Ctx, type Efeito, type Estado, type Perguntar } from '../nucleo';
import { H } from '../efeitos';

Object.assign(H, {
  escolherJogador: {
    campos: ['jog'], ok: (f: Efeito) => f.jog === 'oponente' || f.jog === 'jogador',
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?: Perguntar) {
      const F = e.objs[ctx.este], l = M.vivos(e).filter((j: number) => f.jog === 'jogador' || j !== ctx.voce); if (!l.length || !F) return;
      const ops = l.map((j: number) => ({ a: 'jogador', jog: j }));
      const j = l.length < 2 || !ask ? l[0] : ask(ctx.voce, 'escolha', ops, { o: 'jogador', fonte: F.n }).jog;
      if (F.zona === 'campo') F.escolha = { ...(F.escolha || {}), jog: j };
      M.log(e, e.jogs[ctx.voce].nome, 'escolhe', e.jogs[j].nome);
    },
  },
});
/** o jogador escolhido pela fonte (o.escolha.jog), ou undefined */
M.jogEscolhido = (e: Estado, ctx?: Ctx) => { const F = ctx ? e.objs[ctx.este] : undefined; return F && F.escolha ? F.escolha.jog : undefined; };
/** quem 'escolhido' (efeitos.ts jogsDe): o jogador guardado, se ainda está no jogo */
M.jogsEscolhido = (e: Estado, ctx: Ctx) => { const j = M.jogEscolhido(e, ctx); return j !== undefined && M.vivos(e).includes(j) ? [j] : []; };
