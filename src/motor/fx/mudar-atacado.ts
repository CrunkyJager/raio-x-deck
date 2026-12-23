// src/motor/fx/mudar-atacado.ts — op 'mudarAtacado': "reselect which player or permanent target attacking creature is attacking.
// (It can't attack its controller or their permanents.)" (Misleading Signpost). A criatura segue atacando (não é nova declaração:
// 508.1 já passou, nada de "ataca" de novo); quem resolve escolhe entre o que ela poderia atacar (M.alvosAtaque do controlador
// dela: oponentes vivos, planeswalkers e batalhas deles) ou deixar como está. O defensor muda junto (506.2).
import { M, type Ctx, type Efeito, type Estado, type Perguntar } from '../nucleo';
import { H, objsDe } from '../efeitos';

const igualAlvo = (a: any, b: any) => (a.jog !== undefined ? a.jog === b.jog : a.o === b.o);
Object.assign(H, {
  mudarAtacado: {
    ok: (f: Efeito) => !!f.em && typeof f.em === 'object' && Number.isInteger((f.em as any).alvo)
      && Object.keys(f).every(k => k === 'op' || k === 'em'),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) {
      const C = e.turno.combate; if (!C) return;
      for (const o of objsDe(e, f, ctx)) {
        const r = C.atk.find((x: any) => x.id === o.id && x.ts === o.ts); if (!r) continue;   // já não ataca: nada (608.2b)
        const ops = [r.alvo, ...M.alvosAtaque(e, o.ctrl).filter((x: any) => !igualAlvo(x, r.alvo))];
        const pergunta = ops.map((x: any) => ({ a: 'atacado', ...x }));   // a 1ª é deixar como está ("you may")
        const v = ops.length < 2 || !ask ? ops[0] : ask(ctx.voce, 'escolha', pergunta, { o: 'mudarAtacado', id: o.id });
        const alvo = v.jog !== undefined ? { jog: v.jog } : { o: v.o };
        if (igualAlvo(alvo, r.alvo)) continue;
        r.alvo = alvo; r.def = alvo.jog !== undefined ? alvo.jog : e.objs[alvo.o].protetor ?? e.objs[alvo.o].ctrl;
        for (const h of e.turno.ataques || []) if (h.id === r.id && h.ts === r.ts) { h.def = r.def; h.jog = alvo.jog; }
        M.log(e, `${o.n} agora ataca ${alvo.jog !== undefined ? 'J' + (alvo.jog + 1) : e.objs[alvo.o].n}`);
      }
    },
  },
});
