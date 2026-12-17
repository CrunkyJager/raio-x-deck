// src/motor/fx/anel.ts — o Anel tenta você (CR 701.54). Saiu de fx/jogo.ts (teto de tamanho, 17/12) quando a escolha do
// Portador passou a vir antes de o nível subir (There and Back Again, Ringsight: com duas criaturas o Anel subia dois níveis).
import { M, type Ctx, type Efeito, type Estado, type Perguntar } from '../nucleo';
import { H, jogsDe, escolherN } from '../efeitos';

Object.assign(H, {
  tentarAnel: {
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) {
      const criaturas = (j: number) => M.objetosQue(e, { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' }, { ...ctx, voce: j }).map(o => o.id);
      const esc = jogsDe(e, f, ctx).map(j => ({ j, cand: criaturas(j) }));
      // o processo roda de novo do início a cada resposta (pilha.ts): todos escolhem o Portador ANTES de o nível subir
      const ids = esc.map(x => x.cand.length ? escolherN(ask, x.j, 'escolherCarta', x.cand, 1, { ctx: { op: 'portador' } })[0] : undefined);
      for (const [k, { j, cand }] of esc.entries()) {
        const J = e.jogs[j], id = ids[k], ant = J.anel ? J.anel.p : null;
        const A = J.anel = { n: ((J.anel && J.anel.n) || 0) + 1, p: id !== undefined ? { id, ts: e.objs[id].ts } : ant };
        e.vCamada = (e.vCamada || 0) + 1;
        M.log(e, J.nome, 'é tentado pelo Anel (' + A.n + ')', A.p ? '→ ' + e.objs[A.p.id].n : '');
        if (A.p && M.evento && cand.length) M.evento(e, { ev: 'portador', j, id: A.p.id });   // 701.54a (Call of the Ring)
      }
    },
  },
});
