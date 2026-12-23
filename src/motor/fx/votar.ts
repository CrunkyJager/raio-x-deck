// src/motor/fx/votar.ts — votação ("Council's dilemma": Tivit, Seller of Secrets). Começando por você, cada jogador vota
// numa das opções (você vota mais vezes se a carta der); depois, para cada voto numa opção, os efeitos dela acontecem.
// quem 'cadaOponente': só os oponentes escolhem ("each opponent chooses fame or fortune", Seize the Spotlight).
// Nos efeitos de cada voto, 'cadaAtual' = quem votou ("a permanent owned by the voter", Expropriate).
// Votar não muda o jogo: os votos saem todos antes (uma etapa só) e os efeitos vêm um voto por vez, cada um uma etapa.
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H, comCada } from '../efeitos';

type Perguntar = ((j: number, tipo: string, ops: any[], extra?: any) => any) & { etapa?(): void };

Object.assign(H, {
  // votos: o nome de cada opção; modos: os efeitos de cada voto nela (mesma ordem); mais: votos a mais de quem controla
  // maioria k: "Will of the council": só a opção com mais votos acontece, uma vez; empate → a opção k (Coercive Portal)
  votar: {
    campos: ['votos', 'modos', 'mais', 'maioria'],
    qtd: (q: unknown) => q === undefined,
    ok: (f: Efeito) => Array.isArray(f.votos) && f.votos.length > 1 && f.votos.every((v: unknown) => typeof v === 'string')
      && Array.isArray(f.modos) && f.modos.length === f.votos.length && (f.mais === undefined || Number.isInteger(f.mais))
      && (f.maioria === undefined || (Number.isInteger(f.maioria) && f.maioria >= 0 && f.maioria < f.votos.length))
      && [undefined, 'cadaJogador', 'cadaOponente'].includes(f.quem)
      && comCada(() => f.modos.every((m: Efeito[]) => Array.isArray(m) && m.length > 0 && M.fxSuportado(m, { topo: false }))),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?: Perguntar) {
      let R = ctx.votacao;
      if (!R) {
        const n = e.jogs.length, votos: { k: number; j: number }[] = [], soOp = f.quem === 'cadaOponente';
        for (let d = 0; d < n; d++) {
          const j = (ctx.voce + d) % n; if (e.jogs[j].saiu || (soOp && j === ctx.voce)) continue;
          for (let v = 0; v < 1 + (j === ctx.voce ? f.mais || 0 : 0); v++) {
            const ops = f.votos.map((nome: string, k: number) => ({ a: 'voto', k, nome }));
            const r = ask ? ask(j, 'voto', ops, { o: 'votar', de: ctx.voce, modos: f.modos }) : null;
            const k = r && Number.isInteger(r.k) ? r.k : 0; votos.push({ k, j }); M.log(e, e.jogs[j].nome, soOp ? 'escolhe' : 'vota em', f.votos[k]);
          }
        }
        R = ctx.votacao = { fila: f.maioria === undefined ? votos.sort((a, b) => a.k - b.k) : [{ k: maisVotada(votos, f), j: ctx.voce }], i: 0, m: 0 };
        if (ask && ask.etapa) ask.etapa();
      }
      while (R.i < R.fila.length && !e.fim) {
        const fx = f.modos[R.fila[R.i].k]; ctx.cadaAtual = R.fila[R.i].j;
        while (R.m < fx.length && !e.fim) { M.executar(e, fx[R.m], ctx, ask); R.m++; if (ask && ask.etapa) ask.etapa(); }
        R.m = 0; R.i++;
      }
      delete ctx.votacao; delete ctx.cadaAtual;
    },
  },
} satisfies Record<string, Manipulador>);
// a opção com mais votos; empate no topo → f.maioria ("If homage gets more votes or the vote is tied", Coercive Portal)
function maisVotada(votos: { k: number }[], f: Efeito): number {
  const n = f.votos.map((_: string, k: number) => votos.filter(v => v.k === k).length), top = Math.max(...n);
  return n.filter((x: number) => x === top).length > 1 ? f.maioria : n.indexOf(top);
}

// ---------- a IA votando: quem lançou quer o modo que mais vale para ele; os outros, o que menos vale ----------
function valeVoto(e: Estado, de: number, votante: number, f: Efeito): number {
  const q = typeof f.qtd === 'number' ? f.qtd : 1;
  if (f.op === 'turnoExtra') return 8 * q;
  if (f.op === 'comprar') return 1.5 * q;
  if (f.op === 'ficha') return f.token && f.token.nome === 'Treasure' ? q : 0.5 * q;
  if (f.op === 'ganharControle' && f.em && f.em.um) {   // o melhor que dá para tomar; o que já é dele não vale nada
    const os = M.objetosQue(e, f.em.um, { voce: de, cadaAtual: votante }).filter((o: any) => o.ctrl !== de);
    return Math.max(0, ...os.map((o: any) => f.dura === 'fimDoTurno' ? M.poder(e, o) : 1 + (M.dadoDe(e, o).vm || 0)));
  }
  return 0;
}
M.escolherVoto = (e: Estado, p: any): number => {
  const { de, modos } = p.ctx, sinal = p.j === de ? 1 : -1;
  const v = p.ops.map((o: any) => sinal * modos[o.k].reduce((s: number, f: Efeito) => s + valeVoto(e, de, p.j, f), 0));
  return v.indexOf(Math.max(...v));
};
