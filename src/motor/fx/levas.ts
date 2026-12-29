// src/motor/fx/levas.ts — "each player shuffles all permanents they own into their library, then reveals that many cards ... puts all
// artifact, creature, and land cards revealed this way onto the battlefield, then does the same for enchantment cards, then puts all
// cards revealed this way that weren't put onto the battlefield on the bottom" (Warp World). Peça genérica: revelarLevas.
// porMovidos: cada jogador revela tantas do topo quantos objetos dele (dono) o efeito anterior moveu (ctx.movidos; fichas contam:
// foram permanentes embaralhadas). levas: lista de filtros; cada leva entra no campo de uma vez (todas as cartas de todos os
// jogadores juntas, 614.12/603.6a), sob o dono; a leva seguinte depois (as Auras da 2ª veem as criaturas da 1ª). O resto vai ao fundo.
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H, qtdDe } from '../efeitos';

Object.assign(H, {
  revelarLevas: {
    campos: ['levas', 'porMovidos'],
    ok: (f: Efeito) => (f.quem === undefined || f.quem === 'cadaJogador') && f.em === undefined && Array.isArray(f.levas) && f.levas.length > 0
      && f.levas.every((x: any) => M.filtroOk(x)) && (f.porMovidos === true ? f.qtd === undefined : f.porMovidos === undefined && f.qtd !== undefined),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?: any) {
      const n = e.jogs.length, js = Array.from({ length: n }, (_, k) => (e.turno.ativo + k) % n)   // 101.4: na ordem do turno
        .filter(j => !e.jogs[j].saiu && (f.quem === 'cadaJogador' || j === ctx.voce));
      const mov = (ctx.movidos || []) as { id: number }[], vistos: Record<number, number[]> = {};
      for (const j of js) {
        const q = f.porMovidos ? mov.filter(r => e.objs[r.id] && e.objs[r.id].dono === j).length : qtdDe(e, f.qtd, ctx);
        // "that many CARDS": a ficha embaralhada ainda está no grimório até as ações de estado (704.5d), mas não é carta nem volta (111.8)
        const g = e.jogs[j].zonas.grimorio.filter(id => !e.objs[id].ficha); vistos[j] = g.slice(Math.max(0, g.length - q)).reverse();   // do topo
        if (vistos[j].length) M.log(e, e.jogs[j].nome, 'revela', vistos[j].map(id => e.objs[id].n).join(', '));
      }
      const postos = new Set<number>(), entraram: number[] = [];
      for (const filt of f.levas) {
        const leva: { id: number; j: number }[] = [];
        for (const j of js) for (const id of vistos[j])
          if (!postos.has(id) && e.objs[id].zona === 'grimorio' && M.bate(e, e.objs[id], filt, { ...ctx, voce: j })) leva.push({ id, j });
        const ent = leva.map(p => M.decidirEntrada(e, p.id, p.j, {}, ask));   // as perguntas (Aura: o que encantar) antes de mexer
        leva.forEach((p, k) => { postos.add(p.id); const o = M.aplicarEntrada(e, ent[k]); if (o) entraram.push(o.id); });
      }
      for (const j of js) for (const id of vistos[j]) if (!postos.has(id) && e.objs[id].zona === 'grimorio') {
        const g = e.jogs[j].zonas.grimorio, k = g.indexOf(id); g.splice(k, 1); g.unshift(id); }   // fundo = começo da lista
      ctx.movidos = entraram.map(id => ({ id, ts: e.objs[id].ts })); ctx.resultado = entraram.length;
    },
  },
} satisfies Record<string, Manipulador>);
