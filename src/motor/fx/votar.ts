// src/motor/fx/votar.ts — votação ("Council's dilemma": Tivit, Seller of Secrets). Começando por você, cada jogador vota
// numa das opções (você vota mais vezes se a carta der); depois, para cada voto numa opção, os efeitos dela acontecem.
// Votar não muda o jogo: os votos saem todos antes (uma etapa só) e os efeitos vêm um voto por vez, cada um uma etapa.
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H } from '../efeitos';

type Perguntar = ((j: number, tipo: string, ops: any[], extra?: any) => any) & { etapa?(): void };

Object.assign(H, {
  // votos: o nome de cada opção; modos: os efeitos de cada voto nela (mesma ordem); mais: votos a mais de quem controla
  votar: {
    campos: ['votos', 'modos', 'mais'],
    qtd: (q: unknown) => q === undefined,
    ok: (f: Efeito) => Array.isArray(f.votos) && f.votos.length > 1 && f.votos.every((v: unknown) => typeof v === 'string')
      && Array.isArray(f.modos) && f.modos.length === f.votos.length && (f.mais === undefined || Number.isInteger(f.mais))
      && f.modos.every((m: Efeito[]) => Array.isArray(m) && m.length > 0 && M.fxSuportado(m, { topo: false })),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?: Perguntar) {
      let R = ctx.votacao;
      if (!R) {
        const n = e.jogs.length, conta = f.votos.map(() => 0);
        for (let d = 0; d < n; d++) {
          const j = (ctx.voce + d) % n; if (e.jogs[j].saiu) continue;
          for (let v = 0; v < 1 + (j === ctx.voce ? f.mais || 0 : 0); v++) {
            const r = ask ? ask(j, 'voto', f.votos.map((nome: string, k: number) => ({ a: 'voto', k, nome })), { ctx: { o: 'votar' } }) : null;
            const k = r && Number.isInteger(r.k) ? r.k : 0; conta[k]++; M.log(e, e.jogs[j].nome, 'vota em', f.votos[k]);
          }
        }
        R = ctx.votacao = { fila: conta.flatMap((q: number, k: number) => Array(q).fill(k)), i: 0, m: 0 };
        if (ask && ask.etapa) ask.etapa();
      }
      while (R.i < R.fila.length && !e.fim) {
        const fx = f.modos[R.fila[R.i]];
        while (R.m < fx.length && !e.fim) { M.executar(e, fx[R.m], ctx, ask); R.m++; if (ask && ask.etapa) ask.etapa(); }
        R.m = 0; R.i++;
      }
      delete ctx.votacao;
    },
  },
} satisfies Record<string, Manipulador>);
