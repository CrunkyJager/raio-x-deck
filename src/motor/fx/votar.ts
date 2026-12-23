// src/motor/fx/votar.ts — votação ("Council's dilemma": Tivit, Seller of Secrets). Começando por você, cada jogador vota
// numa das opções (você vota mais vezes se a carta der); depois, para cada voto numa opção, os efeitos dela acontecem.
// quem 'cadaOponente': só os oponentes escolhem ("each opponent chooses fame or fortune", Seize the Spotlight).
// Nos efeitos de cada voto, 'cadaAtual' = quem votou ("a permanent owned by the voter", Expropriate).
// vence 'mais' ("Will of the council", Council's Judgment, Coercive Portal): só a(s) opção(ões) com mais votos acontece(m), uma vez;
// empate: índice da opção que vale se empatar (Coercive Portal: homenagem). votoEm: um filtro — cada um vota num objeto que bata
// (do ponto de vista de quem controla); modos tem uma lista só, feita com em 'anterior' = os mais votados (empatados entram todos).
// Votar não muda o jogo: os votos saem todos antes (uma etapa só) e os efeitos vêm um voto por vez, cada um uma etapa.
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H, comCada } from '../efeitos';

type Perguntar = ((j: number, tipo: string, ops: any[], extra?: any) => any) & { etapa?(): void };

Object.assign(H, {
  // votos: o nome de cada opção; modos: os efeitos de cada voto nela (mesma ordem); mais: votos a mais de quem controla
  votar: {
    campos: ['votos', 'modos', 'mais', 'vence', 'empate', 'votoEm'],
    qtd: (q: unknown) => q === undefined,
    ok: (f: Efeito) => (f.votoEm
      ? f.votos === undefined && f.vence === 'mais' && f.empate === undefined && Array.isArray(f.modos) && f.modos.length === 1
      : Array.isArray(f.votos) && f.votos.length > 1 && f.votos.every((v: unknown) => typeof v === 'string')
        && Array.isArray(f.modos) && f.modos.length === f.votos.length)
      && (f.mais === undefined || Number.isInteger(f.mais)) && [undefined, 'mais'].includes(f.vence)
      && (f.empate === undefined || (f.vence === 'mais' && Number.isInteger(f.empate) && f.empate >= 0 && f.empate < f.modos.length))
      && [undefined, 'cadaJogador', 'cadaOponente'].includes(f.quem)
      && comCada(() => f.modos.every((m: Efeito[]) => Array.isArray(m) && m.length > 0 && M.fxSuportado(m, { topo: false }))),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?: Perguntar) {
      let R = ctx.votacao;
      if (!R) {
        const n = e.jogs.length, votos: { k: number; j: number }[] = [], soOp = f.quem === 'cadaOponente';
        for (let d = 0; d < n; d++) {
          const j = (ctx.voce + d) % n; if (e.jogs[j].saiu || (soOp && j === ctx.voce)) continue;
          for (let v = 0; v < 1 + (j === ctx.voce ? f.mais || 0 : 0); v++) {
            const ids = f.votoEm ? M.objetosQue(e, f.votoEm, ctx).map((o: any) => o.id) : null;
            if (ids && !ids.length) break;
            const ops = ids ? ids.map((id: number, k: number) => ({ a: 'voto', k: id, id, nome: e.objs[id].n }))
              : f.votos.map((nome: string, k: number) => ({ a: 'voto', k, nome }));
            const r = ask ? ask(j, 'voto', ops, { o: 'votar', de: ctx.voce, modos: f.modos, votoEm: !!ids }) : null;
            const k = r && ops.some((o: any) => o.k === r.k) ? r.k : ops[0].k; votos.push({ k, j });
            M.log(e, e.jogs[j].nome, soOp ? 'escolhe' : 'vota em', ids ? e.objs[k].n : f.votos[k]);
          }
        }
        R = ctx.votacao = { fila: f.vence === 'mais' ? maisVotados(e, f, votos, ctx) : votos.sort((a, b) => a.k - b.k), i: 0, m: 0 };
        if (ask && ask.etapa) ask.etapa();
      }
      while (R.i < R.fila.length && !e.fim) {
        const V = R.fila[R.i], fx = f.modos[f.votoEm ? 0 : V.k]; if (V.ids) ctx.movidos = V.ids; else ctx.cadaAtual = V.j;
        while (R.m < fx.length && !e.fim) { M.executar(e, fx[R.m], ctx, ask); R.m++; if (ask && ask.etapa) ask.etapa(); }
        R.m = 0; R.i++;
      }
      delete ctx.votacao; delete ctx.cadaAtual;
    },
  },
} satisfies Record<string, Manipulador>);

// "Will of the council": conta os votos; só os mais votados valem (empate com f.empate: só essa opção). Com votoEm, uma volta só
// com todos os objetos mais votados (ainda no campo, mesmo objeto) como 'anterior'.
function maisVotados(e: Estado, f: Efeito, votos: { k: number; j: number }[], ctx: Ctx): any[] {
  const conta = new Map<number, number>(); for (const v of votos) conta.set(v.k, (conta.get(v.k) || 0) + 1);
  const max = Math.max(0, ...conta.values()), top = [...conta.keys()].filter(k => conta.get(k) === max).sort((a, b) => a - b);
  if (!top.length) return [];
  if (f.votoEm) return [{ k: 0, j: ctx.voce, ids: top.map(id => ({ id, ts: e.objs[id].ts })) }];
  const ks = top.length > 1 && f.empate !== undefined ? [f.empate] : top;
  M.log(e, 'Votação:', ks.map(k => f.votos[k]).join(', '), 'vence'); return ks.map(k => ({ k, j: ctx.voce }));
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
  if (p.ctx.votoEm) {   // voto num objeto: o que mais vale entre os que não são de quem vota (o seu, nunca)
    const v = p.ops.map((o: any) => (e.objs[o.id].ctrl === p.j ? -1 : 1) * (1 + (M.dadoDe(e, e.objs[o.id]).vm || 0)));
    return v.indexOf(Math.max(...v));
  }
  const v = p.ops.map((o: any) => sinal * modos[o.k].reduce((s: number, f: Efeito) => s + valeVoto(e, de, p.j, f), 0));
  return v.indexOf(Math.max(...v));
};
