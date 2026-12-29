// src/motor/fx/exilar-resolve.ts — "you may exile that spell instead of putting it into its owner's graveyard as it resolves"
// (Forger's Foundry; CR 608.2n, 614.1a substituição de destino; 607.2a "exiled with this"). O op exilarAoResolver (em 'doEvento':
// a mágica do evento conjura, vinda do aoGastar da mana) marca a mágica na pilha com a fonte; pilha.ts, ao resolver, pergunta
// a quem a controla (talvez) e exila em vez do cemitério, guardando o vínculo (o.exPor) para "cards exiled with this".
import { M, type Estado, type Obj } from '../nucleo';
import { H } from '../efeitos';

Object.assign(H, {
  exilarAoResolver: {
    campos: [],
    ok: (f: any) => f.em === 'doEvento',
    fx(e: Estado, _f: any, ctx: any) {
      const ev = ctx.ev, o = ev && e.objs[ev.id], F = e.objs[ctx.este];
      if (!o || o.zona !== 'pilha' || o.ts !== ev.ts || o.hab || !F) return;
      (o as any).exAoRes = { id: F.id, ts: F.ts, mts: o.ts };
    },
  },
});
/** ao sair da pilha (pilha.ts): resolveu, marcada e quem controla quer → exílio com vínculo; true se tratou */
M.exilaAoResolver = (e: Estado, o: Obj, ctrl: number, resolveu: boolean, ask?: any) => {
  const m = (o as any).exAoRes; if (!resolveu || !m || m.mts !== o.ts) return false;
  if (ask && ask(ctrl, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'exilarAoResolver', id: o.id }).a !== 'sim') return false;
  const x = M.mover(e, o.id, 'exilio'); const c = x || e.objs[o.id];
  if (c && c.zona === 'exilio') c.exPor = { id: m.id, ts: m.ts, t: e.turno.n };
  M.log(e, o.n, 'vai para o exílio em vez do cemitério'); return true;
};
