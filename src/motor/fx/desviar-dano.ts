// src/motor/fx/desviar-dano.ts — op prevenirDeFonte: "The next time a source of your choice would deal damage to you this
// turn, prevent that damage. If damage is prevented this way, [this] deals that much damage to that source's controller."
// (Deflecting Palm; CR 615.7 escudo de prevenção que se gasta, 609.7a fonte à escolha, 615.5 o "if prevented" vem junto).
// A fonte é escolhida na resolução (não é alvo: qualquer permanente ou mágica na pilha; habilidade = o objeto dela). Vira uma
// substituição de dano em e.efTemp com _fonte (a escolhida, id+ts) e _uma (some na primeira vez: substdano.ts). devolve =
// a carta causa o mesmo tanto ao controlador da fonte na hora (sem pilha), com as palavras-chave que tinha ao resolver.
import { M, type Ctx, type Efeito, type Estado, type Obj, type Perguntar } from '../nucleo';
import { H, fonteDado, objsDe, qtdDe } from '../efeitos';

Object.assign(H, {
  prevenirDeFonte: {
    campos: ['devolve', 'todo'],   // todo: "prevent all damage a source of your choice would deal this turn" (Prahv): a tudo, o turno todo
    qtd: (q: unknown) => q === undefined,
    ok: (f: Efeito) => (f.quem === undefined || f.quem === 'voce') && f.em === undefined && (f.devolve === undefined || f.devolve === true)
      && (f.todo === undefined || (f.todo === true && !f.devolve)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) {
      const pilha = [...e.pilha].reverse().map(id => e.objs[id]).filter(o => o && !o.hab && o.id !== ctx.item);   // do topo
      const ops = [...pilha, ...e.campo.map(id => e.objs[id])].map(o => ({ o: o.id }));
      if (!ops.length) return;
      const k = ask ? ask(ctx.voce, 'alvo', ops, { fonteDano: true }) : null, x = e.objs[(k && k.o) ?? ops[0].o];
      const C = e.objs[ctx.item], devolve = f.devolve ? { id: ctx.item, n: C ? C.n : '?', kw: fonteDado(e, ctx).kw || [] } : undefined;
      const s = { ev: 'dano', ...(f.todo ? {} : { jog: 'voce', _uma: true }), muda: { prevenir: true }, _fonte: { id: x.id, ts: x.ts }, _ctrl: ctx.voce,
        ...(devolve ? { _devolve: devolve } : {}) };
      const t = { ctrl: ctx.voce, est: [], subst: [s], gat: [], n: C ? C.n : '?', este: null, ids: null, fim: 'turno' as const, ts: ++e.ts };
      (e.efTemp || (e.efTemp = [])).push(t);
      M.log(e, e.jogs[ctx.voce].nome, 'escolhe a fonte', x.n);
    },
  },
  // "Choose a source you control and flip a coin. If you win the flip, the next time that source would deal damage this turn,
  // it deals double that damage instead. If you lose the flip, the next time it would deal damage this turn, prevent that
  // damage." (Desperate Gambit; Impulsive Maneuvers com combate e a criatura do evento). Escolhe a fonte ANTES da moeda
  // (a ordem do texto; pergunta antes de mexer no estado), joga a moeda (rolarDado: ganhaMoeda, Okaun) e deixa um escudo
  // _uma na fonte: dobrar ou prevenir, a qualquer recebedor, some na primeira vez (substdano.ts)
  apostaDano: {
    campos: ['combate'],
    qtd: (q: unknown) => q === undefined,
    ok: (f: Efeito) => f.quem === undefined && (f.em === undefined || f.em === 'doEvento') && (f.combate === undefined || f.combate === true),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) {
      let x: Obj | undefined;
      if (f.em === 'doEvento') x = objsDe(e, f, ctx)[0];
      else {   // "a source you control": permanente sua ou mágica sua na pilha (609.7a, não é alvo)
        const pilha = [...e.pilha].reverse().map(id => e.objs[id]).filter(o => o && !o.hab && o.id !== ctx.item && o.ctrl === ctx.voce);
        const ops = [...pilha, ...e.campo.map(id => e.objs[id]).filter(o => o.ctrl === ctx.voce)].map(o => ({ o: o.id }));
        if (!ops.length) return;
        const k = ask ? ask(ctx.voce, 'alvo', ops, { fonteDano: true }) : null; x = e.objs[(k && k.o) ?? ops[0].o];
      }
      if (!x) return;
      const c: Ctx = { ...ctx }; H.rolarDado.fx(e, { op: 'rolarDado', lados: 2, moeda: true } as Efeito, c, ask);
      const ganhou = (c.resultado || 0) > 0, C = e.objs[ctx.item] || e.objs[ctx.este];
      const s = { ev: 'dano', _uma: true, muda: ganhou ? { mult: 2 } : { prevenir: true }, ...(f.combate ? { combate: true } : {}),
        _fonte: { id: x.id, ts: x.ts }, _ctrl: ctx.voce };
      const t = { ctrl: ctx.voce, est: [], subst: [s], gat: [], n: C ? C.n : '?', este: null, ids: null, fim: 'turno' as const, ts: ++e.ts };
      (e.efTemp || (e.efTemp = [])).push(t);
      M.log(e, x.n, ganhou ? 'causa o dobro da próxima vez' : 'tem o próximo dano prevenido');
    },
  },
  // "Prevent the next 2 damage that would be dealt to target legendary creature this turn" (Eiganjo Castle; CR 615.7): escudo de
  // qtd pontos no objeto alvo (id+ts: saiu de zona, acabou, 400.7), gasto ponto a ponto por qualquer fonte até o fim do turno
  prevenirProximo: {
    campos: [],
    ok: (f: Efeito) => f.em !== undefined && f.quem === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const q = qtdDe(e, f.qtd, ctx); if (!(q > 0)) return;
      for (const o of objsDe(e, f, ctx)) {
        const t = { ctrl: ctx.voce, est: [], subst: [], gat: [], n: (e.objs[ctx.este] || o).n, este: null, ids: null, fim: 'turno' as const,
          ts: ++e.ts, escudo: { id: o.id, ts: o.ts, resta: q } };
        (e.efTemp || (e.efTemp = [])).push(t); M.log(e, t.n, 'previne os próximos', q, 'de dano em', o.n);
      }
    },
  },
});
// tira do dano o que os escudos de pontos do objeto seguram (o mais antigo primeiro) e devolve o que passa
M.gastarEscudoPontos = (e: Estado, q: number, o: Obj) => {
  for (const t of e.efTemp || []) {
    const E = (t as any).escudo; if (!E || E.id !== o.id || E.ts !== o.ts) continue;
    const p = Math.min(q, E.resta); q -= p;
    e.efTemp = e.efTemp!.flatMap(x => x !== t ? [x] : E.resta > p ? [{ ...t, escudo: { ...E, resta: E.resta - p } } as any] : []);
    M.log(e, p, 'de dano em', o.n, 'prevenido'); if (!q) break;
  }
  return q;
};
// a escolhida é a fonte deste dano? (mesmo objeto: saiu de zona = outro, 400.7)
M.ehFonteEscolhida = (s: any, fonte?: Obj) => !s._fonte || (!!fonte && fonte.id === s._fonte.id && fonte.ts === s._fonte.ts);
// gasta o escudo (some do e.efTemp sem mexer no objeto, que pode ser de outro estado) e devolve o dano
M.gastarEscudoFonte = (e: Estado, s: any, q: number, fonte?: Obj) => {
  e.efTemp = (e.efTemp || []).filter(t => !(t.subst || []).includes(s));
  const D = s._devolve; if (!D || !fonte || !(q > 0)) return;
  const j = fonte.ctrl, o: Obj | undefined = e.objs[D.id];
  const v = M.substDano(e, q, { fonte: o, jog: j }); if (!(v > 0) || M.protegeJog(e, j, o)) return;
  M.danoJogador(e, j, v, D.kw, false, s._ctrl); M.log(e, D.n, 'causa', v, 'a', e.jogs[j].nome);
  if (D.kw.some((k: any) => k.k === 'vinculoVida')) M.ganharVida(e, s._ctrl, v);   // 702.15b
  M.evento(e, { ev: 'dano', fonte: D.id, combate: false, jog: j, q: v });
};
