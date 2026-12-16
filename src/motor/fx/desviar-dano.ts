// src/motor/fx/desviar-dano.ts — op prevenirDeFonte: "The next time a source of your choice would deal damage to you this
// turn, prevent that damage. If damage is prevented this way, [this] deals that much damage to that source's controller."
// (Deflecting Palm; CR 615.7 escudo de prevenção que se gasta, 609.7a fonte à escolha, 615.5 o "if prevented" vem junto).
// A fonte é escolhida na resolução (não é alvo: qualquer permanente ou mágica na pilha; habilidade = o objeto dela). Vira uma
// substituição de dano em e.efTemp com _fonte (a escolhida, id+ts) e _uma (some na primeira vez: substdano.ts). devolve =
// a carta causa o mesmo tanto ao controlador da fonte na hora (sem pilha), com as palavras-chave que tinha ao resolver.
import { M, type Ctx, type Efeito, type Estado, type Obj, type Perguntar } from '../nucleo';
import { H, fonteDado } from '../efeitos';

Object.assign(H, {
  prevenirDeFonte: {
    campos: ['devolve'],
    qtd: (q: unknown) => q === undefined,
    ok: (f: Efeito) => (f.quem === undefined || f.quem === 'voce') && f.em === undefined && (f.devolve === undefined || f.devolve === true),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) {
      const pilha = [...e.pilha].reverse().map(id => e.objs[id]).filter(o => o && !o.hab && o.id !== ctx.item);   // do topo
      const ops = [...pilha, ...e.campo.map(id => e.objs[id])].map(o => ({ o: o.id }));
      if (!ops.length) return;
      const k = ask ? ask(ctx.voce, 'alvo', ops, { fonteDano: true }) : null, x = e.objs[(k && k.o) ?? ops[0].o];
      const C = e.objs[ctx.item], devolve = f.devolve ? { id: ctx.item, n: C ? C.n : '?', kw: fonteDado(e, ctx).kw || [] } : undefined;
      const s = { ev: 'dano', jog: 'voce', muda: { prevenir: true }, _fonte: { id: x.id, ts: x.ts }, _uma: true, _ctrl: ctx.voce,
        ...(devolve ? { _devolve: devolve } : {}) };
      const t = { ctrl: ctx.voce, est: [], subst: [s], gat: [], n: C ? C.n : '?', este: null, ids: null, fim: 'turno' as const, ts: ++e.ts };
      (e.efTemp || (e.efTemp = [])).push(t);
      M.log(e, e.jogs[ctx.voce].nome, 'escolhe a fonte', x.n);
    },
  },
});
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
