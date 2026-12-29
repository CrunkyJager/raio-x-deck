// src/motor/fx/topo.ts — biblioteca de efeitos: cartas do topo do grimório (o resto fica em fx/zonas.ts, que está no teto
// de tamanho). Cada chave é um `op` do formato RX; M.executar (efeitos.ts) chama H[op].fx. Ver src/motor/MAPA.md.
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H, jogsDe, movidos, escolherN } from '../efeitos';
import { topoDe } from '../estado/topo';

// "a land card and/or an instant or sorcery card" (Explore the Vastlands; Kaalia: "an Angel card, a Demon card, and/or a Dragon
// card"): cavar umDeCada, cada carta pega ocupa uma vaga diferente. As vagas: cada tipo/subtipo do filtro, ou cada filtro do
// f.ou (aí um filtro pode juntar tipos: {tipo:['Instant','Sorcery']} é uma vaga só)
M.umDeCadaOk = (f: Efeito) => !!f.f && (f.f.sub || f.f.tipo || f.f.ou || []).length > 1;
M.vagasCavar = (e: Estado, f: Efeito) => (id: number): string[] => {
  const o = e.objs[id];
  if (f.f.ou) return f.f.ou.map((x: any, k: number) => M.bate(e, o, { ...x, zona: o.zona }, { voce: o.dono }) ? String(k) : '').filter(Boolean);
  return f.f.sub ? f.f.sub.filter((t: string) => (M.dadoDe(e, o).sub || []).includes(t)) : f.f.tipo.filter((t: string) => M.temTipo(e, o, t));
};

Object.assign(H, {
  // "Look at the top card of target player's library" (Mishra's Bauble, 401.3): só informação; quem olha vê no log, a carta fica
  olharTopo: {
    qtd: (q: unknown) => q === undefined || (typeof q === 'number' && q > 0),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      for (const j of jogsDe(e, f, ctx)) { const g = e.jogs[j].zonas.grimorio, ids = topoDe(g, f.qtd ?? 1);
        M.log(e, e.jogs[ctx.voce].nome, 'olha o topo do grimório de', e.jogs[j].nome + ':', ids.map(id => e.objs[id].n).join(', ') || '(vazio)'); }
    },
  },
  // "Exile the top card of your library. You may put that card into your hand unless it has the same name as another card
  // exiled this way. Repeat this process until you put a card into your hand or you exile two cards with the same name"
  // (Tainted Pact). Muda o estado entre as perguntas: o progresso fica no ctx e cada passo é uma etapa (pilha.ts rodarProc)
  exilarAtePegar: {
    ok: (f: Efeito) => f.em === undefined && f.qtd === undefined && f.quem === undefined,
    fx(e: Estado, _f: Efeito, ctx: Ctx, ask: any) {
      const j = ctx.voce, R = ctx.pacto || (ctx.pacto = { nomes: [] as string[], id: null as number | null });
      for (;;) {
        if (R.id === null) {
          const g = e.jogs[j].zonas.grimorio; if (!g.length) break;
          const id = g[g.length - 1], n = M.dadoDe(e, e.objs[id]).n;
          M.mover(e, id, 'exilio'); M.log(e, e.jogs[j].nome, 'exila', n);
          if (R.nomes.includes(n)) break;                            // dois nomes iguais: para sem pegar
          R.nomes.push(n); R.id = id; if (ask.etapa) ask.etapa();
        }
        const fica = ask(j, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'pacto', id: R.id }).a === 'sim';
        if (fica) M.mover(e, R.id, 'mao');
        R.id = null; if (fica) break; if (ask.etapa) ask.etapa();
      }
      ctx.pacto = null;
    },
  },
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
  // pavor: manifest dread (701.62a): olha as duas do topo, manifesta uma e põe a outra no cemitério. A manifestada fica em
  // ctx.criadas: "then put three +1/+1 counters on that creature" (Moldering Gym // Weight Room) é o em 'criadas' seguinte.
  // de 'mao' (701.40a, "manifest two cards from their hands", Kozilek, the Broken Reality): o jogador escolhe na própria mão;
  // ctx.resultado = quantas manifestou ao todo ("for each card manifested this way" é o qtd {conta:{de:'resultado'}} seguinte).
  manifestar: {
    campos: ['pavor', 'de'],
    qtd: q => q === undefined || (Number.isInteger(q) && (q as number) > 0),
    ok: f => f.de === undefined || (f.de === 'mao' && !f.pavor),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      ctx.criadas = [];
      if (f.de === 'mao') {   // todas as escolhas antes de mexer (a pergunta de um jogador não pode ver a mão já mexida do outro)
        const esc = jogsDe(e, f, ctx).map(j => { const m = e.jogs[j].zonas.mao;
          return [j, escolherN(ask, j, 'escolherCarta', [...m], Math.min(f.qtd || 1, m.length), { ctx: { op: 'manifestarMao' } })] as [number, number[]]; });
        for (const [j, ids] of esc) for (const id of ids) {
          const o = M.aplicarEntrada(e, { id, ctrl: j, baixo: 'manifestar' }); if (o) { o.olham = [j]; ctx.criadas.push({ id: o.id, ts: o.ts }); } }
        ctx.resultado = ctx.criadas.length; return; }
      for (const j of jogsDe(e, f, ctx)) for (let i = 0; i < (f.qtd || 1); i++) {
        const g = e.jogs[j].zonas.grimorio; if (!g.length) break;
        const topo = f.pavor ? g.slice(-2) : [g[g.length - 1]];
        const [id] = topo.length > 1 ? escolherN(ask, j, 'escolherCarta', topo, 1, { ctx: { op: 'manifestarPavor' } }) : topo;
        const o = M.aplicarEntrada(e, { id, ctrl: j, baixo: 'manifestar' }); if (o) { o.olham = [j]; ctx.criadas.push({ id: o.id, ts: o.ts }); }
        for (const r of topo) if (r !== id && e.objs[r].zona === 'grimorio') M.mover(e, r, 'cemiterio');
      }
    },
  },
  // "turn a face-down creature you control face up" por efeito (Ugin's Mastery): sem pagar custo; mesmo objeto (708.8,
  // M.porParaCima). Escolhe uma das suas viradas para baixo (filtro f opcional); manifestada que é instantânea/feitiço
  // fica para baixo (regra do manifestar, 701.40). Com talvez ("you may") a pergunta é a do executar.
  virarParaCima: {
    campos: ['f'],
    ok: f => (f.qtd === undefined || f.qtd === 1) && (!f.f || M.filtroOk(f.f)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const pode = (o: any) => !(o.viradaComo === 'manifestar' && (M.carta(o.n).tipos || []).some((t: string) => t === 'Instant' || t === 'Sorcery'));
      const cand = M.objetosQue(e, { ...(f.f || {}), tipo: ['Creature'], ctrl: 'voce', zona: 'campo' }, ctx)
        .filter(o => M.viradaBaixo(o) && !o.ficha && pode(o)).map(o => o.id);
      const [id] = escolherN(ask || ((_j, _t, ops) => ops[0]), ctx.voce, 'virarParaCima', cand, Math.min(1, cand.length), { ctx: { op: 'virarParaCima' } });
      if (id !== undefined) M.porParaCima(e, e.objs[id]);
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
  // "Look at the top five cards … As many times as you choose, you may pay 1 life, put those cards on the bottom of your library
  // in any order, then look at the top five" (Lim-Dûl's Vault): 'nenhum' = fica com estas (embaralha o resto e elas vão ao topo em
  // ordem); escolher uma carta = paga 1 e troca as cinco (a escolhida é a mais de baixo). Cada troca é uma etapa (rodarProc)
  trocarTopo: {
    qtd: q => Number.isInteger(q) && (q as number) > 0,
    ok: f => f.em === undefined && f.quem === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: any) {
      const j = ctx.voce, J = e.jogs[j], g = J.zonas.grimorio;
      const emOrdem = (ids: number[], op: string) => {   // uma por vez, a de baixo primeiro
        const resto = ids.slice(), nova: number[] = [];
        while (resto.length > 1) {
          const [id] = escolherN(ask, j, 'escolherCarta', resto, 1, { ctx: { op } }); resto.splice(resto.indexOf(id), 1); nova.push(id);
        }
        return [...nova, ...resto];
      };
      for (;;) {
        const n = Math.min(f.qtd, g.length), topo = g.slice(g.length - n); if (!n) return;
        const troca = M.vidaPagavel(e, j, 1)
          ? ask(j, 'escolherCarta', [{ a: 'nenhum' }, ...topo.map(id => ({ a: 'escolherCarta', id }))], { op: 'trocarTopo' }) : { a: 'nenhum' };
        if (troca.a === 'nenhum') {
          const nova = emOrdem(topo, 'reordenarTopo'); g.length -= n; M.embaralhar(e, g); g.push(...nova);
          M.log(e, J.nome, 'embaralha e põe', n, 'cartas no topo'); return;
        }
        const baixo = [troca.id, ...emOrdem(topo.filter(id => id !== troca.id), 'trocarFundo')];
        g.length -= n; g.unshift(...baixo); M.perderVida(e, j, 1, { pago: true }); M.log(e, J.nome, 'paga 1 de vida e troca as', n, 'do topo');
        if (ask.etapa) ask.etapa();
      }
    },
  },
  // "Exile any number of cards from your hand face down. Put that many cards from the top of your library into your hand.
  // Then look at the exiled cards and put them on top of your library in any order" (Scroll Rack): troca cartas da mão pelas do
  // topo; pôr na mão não é comprar (121.1, sem gatilho de compra). qtd (opcional): no máximo tantas
  // "Exchange your hand and your library" (Mordenkainen −10, 701.12a): as duas trocam ao mesmo tempo; pôr na mão não é comprar
  trocarMaoGrimorio: {
    ok: f => f.em === undefined && f.quem === undefined,
    fx(e: Estado, _f: Efeito, ctx: Ctx) {
      const J = e.jogs[ctx.voce], mao = J.zonas.mao.slice(), gri = J.zonas.grimorio.slice();
      for (const id of gri) M.mover(e, id, 'mao', { efeito: true });
      for (const id of mao) M.mover(e, id, 'grimorio', { topo: true, efeito: true });
      M.log(e, J.nome, 'troca a mão (' + mao.length + ') com o grimório (' + gri.length + ')');
    },
  },
  trocarMaoTopo: {
    qtd: q => q === undefined || (Number.isInteger(q) && (q as number) > 0),
    ok: f => f.em === undefined && f.quem === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: any) {
      const j = ctx.voce, J = e.jogs[j], g = J.zonas.grimorio;
      const max = Math.min(J.zonas.mao.length, f.qtd ?? Infinity);
      const ids = escolherN(ask, j, 'escolherCarta', J.zonas.mao.slice(), max, { podeMenos: true, ctx: { op: 'trocarMaoTopo' } });
      if (!ids.length) return;
      // as perguntas vêm antes de mexer (a resolução é refeita com as respostas): a ordem de volta das escolhidas já aqui
      const resto = ids.slice(), nova: number[] = [];   // uma por vez, a de baixo primeiro
      while (resto.length > 1) {
        const [id] = escolherN(ask, j, 'escolherCarta', resto, 1, { ctx: { op: 'reordenarTopo' } }); resto.splice(resto.indexOf(id), 1); nova.push(id);
      }
      const exi = [...nova, ...resto].map(id => M.mover(e, id, 'exilio', { baixo: true, efeito: true }))   // virada para baixo (406.3)
        .filter((o: any) => o && o.zona === 'exilio').map((o: any) => o.id);
      const n = Math.min(ids.length, g.length);
      for (let k = 0; k < n; k++) M.mover(e, g[g.length - 1], 'mao', { efeito: true });   // pôr na mão, não comprar
      for (const id of exi) M.mover(e, id, 'grimorio', { topo: true, efeito: true });
      M.log(e, J.nome, 'troca', ids.length, 'cartas da mão pelas', n, 'do topo');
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
