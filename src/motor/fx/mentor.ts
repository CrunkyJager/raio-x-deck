// src/motor/fx/mentor.ts — "whenever [this/equipped creature] mentors a creature" (CR 702.134a, Aegis of the Legion, Danny Pink):
// a habilidade de mentor (gatilhos.ts) termina com op mentorou, que dá o evento mentora — id: a criatura que recebeu o +1/+1,
// fonte: quem mentorou. Só sai se a habilidade resolveu com o alvo legal (608.2b: sem alvo legal ela não resolve, ninguém mentorou).
// No gatilho, quem filtra QUEM MENTOROU (fonte: {este}, {equipada}); doEvento é a criatura mentorada.
import { M, type Ctx, type Efeito, type Estado } from '../nucleo';
import { H, objsDe } from '../efeitos';

Object.assign(H, {
  mentorou: {
    campos: [],
    ok: (f: Efeito) => f.em !== undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const F = e.objs[ctx.este]; if (!F) return;
      for (const o of objsDe(e, f, ctx)) if (o.zona === 'campo')
        M.evento(e, { ev: 'mentora', id: o.id, ts: o.ts, fonte: F.id, fonteTs: F.ts, j: ctx.voce });
    },
  },
});
// bateEv (gatilhos.ts): q é o filtro quem do gatilho, lido em quem mentorou (ainda no campo, o mesmo objeto)
M.bateMentora = (ev: any, q: (o: any) => boolean, e: Estado) => {
  const F = ev.ev === 'mentora' && e.objs[ev.fonte]; return !!F && F.ts === ev.fonteTs && q(F);
};
