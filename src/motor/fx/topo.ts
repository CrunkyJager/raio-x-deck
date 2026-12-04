// src/motor/fx/topo.ts — biblioteca de efeitos: cartas do topo do grimório (o resto fica em fx/zonas.ts, que está no teto
// de tamanho). Cada chave é um `op` do formato RX; M.executar (efeitos.ts) chama H[op].fx. Ver src/motor/MAPA.md.
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H, jogsDe, movidos, escolherN } from '../efeitos';

Object.assign(H, {
  // "Each opponent exiles cards from the top of their library until they have exiled cards with total mana value 5 or
  // greater this way" (Dream Harvest): vm = o total; as exiladas ficam em ctx.movidos ('anterior': jogar de graça neste turno)
  exilarTopoAte: {
    campos: ['vm'],
    ok: f => Number.isInteger(f.vm) && f.vm > 0 && f.em === undefined && f.qtd === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const ids: number[] = [];
      for (const j of jogsDe(e, f, ctx)) {
        const g = e.jogs[j].zonas.grimorio; let soma = 0;
        while (soma < f.vm && g.length) { const id = g[g.length - 1]; soma += M.dadoDe(e, e.objs[id]).vm || 0; M.mover(e, id, 'exilio'); ids.push(id); }
        if (ids.length) M.log(e, e.jogs[j].nome, 'exila do topo até VM ' + soma);
      }
      ctx.movidos = movidos(e, ids.filter(id => e.objs[id].zona === 'exilio'));
    },
  },
  // "look at the top three cards of your library, then put them back in any order" (Halimar Depths, 401.4): quem olha escolhe,
  // uma por vez, a que fica mais embaixo das N; a última escolhida fica no topo
  // manifestar (701.40a): a carta do topo do grimório entra virada para baixo como criatura 2/2 sem nada; quem controla pode olhar.
  // Desvirar: pelo custo de mana se é carta de criatura (701.40b, pilha/conjurar.ts). "Its controller manifests" (Reality Shift): quem 'controlador'
  manifestar: {
    qtd: q => q === undefined || (Number.isInteger(q) && (q as number) > 0),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      for (const j of jogsDe(e, f, ctx)) for (let i = 0; i < (f.qtd || 1); i++) {
        const g = e.jogs[j].zonas.grimorio; if (!g.length) break;
        const o = M.aplicarEntrada(e, { id: g[g.length - 1], ctrl: j, baixo: 'manifestar' }); if (o) o.olham = [j];
      }
    },
  },
  reordenarTopo: {
    qtd: q => Number.isInteger(q) && (q as number) > 0,
    ok: f => f.em === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      for (const j of jogsDe(e, f, ctx)) {
        const g = e.jogs[j].zonas.grimorio, n = Math.min(f.qtd, g.length); if (n < 2) continue;
        // as cartas ficam no grimório enquanto o jogador escolhe a ordem (com a pergunta aberta, nenhuma fica sem zona)
        const resto = g.slice(g.length - n), nova: number[] = [];
        while (resto.length > 1) {
          const [id] = escolherN(ask!, j, 'escolherCarta', resto, 1, { ctx: { op: 'reordenarTopo' } }); resto.splice(resto.indexOf(id), 1); nova.push(id);
        }
        g.splice(g.length - n, n, ...nova, ...resto);
      }
    },
  },
  // "An opponent chooses one of those cards. Shuffle that card into your library" (Emergent Ultimatum): das que o efeito anterior
  // moveu, o próximo oponente na ordem do turno escolhe uma, que volta ao grimório do dono embaralhada; 'anterior' fica o resto
  oponenteDevolve: {
    ok: f => f.em === 'anterior' && f.quem === undefined && f.qtd === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const ids = (ctx.movidos || []).map((m: any) => m.id).filter((id: number) => e.objs[id] && e.objs[id].zona === 'exilio');
      const op = M.vivos(e).find((j: number) => j !== ctx.voce); if (op === undefined || !ids.length) return;
      const [v] = escolherN(ask!, op, 'escolherCarta', ids, 1, { ctx: { op: 'oponenteDevolve' } });
      if (v !== undefined) {
        M.mover(e, v, 'grimorio'); M.embaralhar(e, e.jogs[e.objs[v].dono].zonas.grimorio); M.log(e, e.jogs[op].nome, 'devolve', e.objs[v].n);
      }
      ctx.movidos = movidos(e, ids.filter((id: number) => id !== v));
    },
  },
} satisfies Record<string, Manipulador>);
