// src/motor/fx/ripple.ts — ripple (CR 702.60) e os gatilhos de conjurar que revelam do grimório (cascata 702.85, ripple 702.60).
// O op ripple entra em H (M.executar, efeitos.ts); M.gatCascRipple é chamado pelo PROC.conjurar (pilha.ts). Ver src/motor/MAPA.md.
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj, type Responder } from '../nucleo';
import { H, qtdDe } from '../efeitos';
// cada instância dispara uma vez por conjuração (vezes: 603.2d); todo ripple impresso é 4
M.gatCascRipple = (e: Estado, o: Obj, j: number, vezes: number) => {
  const pend = (k: string, fx: Efeito) => e.pend.push({ fonte: o.id, ts: o.ts, ctrl: j, k, g: { ev: 'conjura', fx: [fx] }, n: o.n, face: o.face ?? null,
    ficha: null, lki: M.lkiDe(e, o), ev: { ev: 'conjura', id: o.id, j } });
  for (let c = M.cascatas(e, o) * vezes; c > 0; c--) pend('cascata', { op: 'descobrir', qtd: Math.max(-1, (M.dadoDe(e, o).vm || 0) - 1), cascata: true });
  for (let c = M.kwNaPilha(e, o, 'ripple') * vezes; c > 0; c--) pend('ripple', { op: 'ripple', qtd: 4, nome: o.n });   // Thrumming Stone
};
Object.assign(H, {
  // CR 702.60a ripple N: "you may reveal the top N cards of your library. If you do, you may cast any revealed cards with
  // the same name as this spell without paying their mana costs. Put the rest on the bottom of your library in any order."
  // O processo refaz o efeito a cada resposta: as reveladas e as recusadas ficam no ctx; a conjurada já saiu do grimório.
  ripple: {
    campos: ['nome'],
    qtd: q => typeof q === 'number' && q > 0,
    ok: f => typeof f.nome === 'string',
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Responder) {
      const j = ctx.voce, J = e.jogs[j]; if (!J) return;
      const R = (ctx.rip || (ctx.rip = new Map())) as Map<Efeito, { ids: number[]; nao: Set<number> }>;
      if (!R.has(f)) { const ids = J.zonas.grimorio.slice(-qtdDe(e, f.qtd, ctx)).reverse(); R.set(f, { ids, nao: new Set() });
        M.log(e, J.nome, 'ripple', ids.length, '→ revela', ids.map(id => e.objs[id].n).join(', ') || '(nada)'); }
      const r = R.get(f)!, noGrim = (id: number) => e.objs[id] && e.objs[id].zona === 'grimorio' && e.objs[id].dono === j;
      for (;;) {
        const o = r.ids.map(id => e.objs[id]).find(o => noGrim(o.id) && !r.nao.has(o.id) && o.n === f.nome
          && M.podeConjurar(e, j, o, undefined, { agora: true, gratis: true }));
        if (!o) break;
        const a = ask(j, 'jogar', [{ a: 'jogar', id: o.id }, { a: 'nao', id: o.id }], { gratis: true });
        if (a.a !== 'jogar') { r.nao.add(o.id); ask.etapa(); continue; }
        const P0 = e.proc; M.PROC.conjurar(e, { j, id: o.id, agora: true, gratis: true, resp: [] }, ask); e.proc = P0; ask.etapa();
        if (noGrim(o.id)) r.nao.add(o.id);   // não saiu (desistiu no meio): não pergunta de novo
      }
      const resto = r.ids.filter(noGrim); M.embaralhar(e, resto);   // "in any order": ordem aleatória
      for (const id of resto) M.mover(e, id, 'grimorio', { topo: false });
    },
    talvezDentro: true,
  },
} satisfies Record<string, Manipulador>);
