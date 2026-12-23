// src/motor/fx/virar.ts — op virar (CR 701.26a). Saiu de fx/permanentes.ts (teto de linhas, WRAITHSEER nuvem 23/12).
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H, ateOk, objsDe, escolherAte } from '../efeitos';

Object.assign(H, {
  virar: {
    // qtd {ate: N | 'qualquer'}: "tap X untapped Myr you control" (Myr Battlesphere): escolhe quais entre as desviradas
    // que batem; ctx.resultado = quantas virou (o "+X/+0" e o "X de dano" do efeito seguinte)
    campos: ['naoDesvira', 'soNaoDesvira'],
    qtd: q => q === undefined || (ateOk(q) && q.ate !== 'X'),
    ok: f => (!f.soNaoDesvira || f.naoDesvira === true) && (f.qtd === undefined || !f.naoDesvira),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {   // e.viraPor: quem virou ("whenever you tap": Hylda, gat vira porVoce)
      if (f.qtd !== undefined) {
        const os = escolherAte(e, f, ctx, ask, 'virar', o => !o.virada);
        e.viraPor = ctx.voce; for (const o of os) M.virarObj(e, o); e.viraPor = null; ctx.resultado = os.length; return;
      }
      e.viraPor = ctx.voce; const vir: Obj[] = [];
      for (const o of objsDe(e, f, ctx)) { if (!f.soNaoDesvira) { if (!o.virada) vir.push(o); M.virarObj(e, o); } if (f.naoDesvira) o.naoDesv = o.ts; }
      e.viraPor = null;   // em todos: 'anterior' = as viradas desta vez ("creatures tapped this way": Suppression Ray)
      if (f.em && typeof f.em === 'object' && f.em.todos) ctx.movidos = vir.filter(o => o.virada).map(o => ({ id: o.id, ts: o.ts }));
    },
  },
} satisfies Record<string, Manipulador>);
