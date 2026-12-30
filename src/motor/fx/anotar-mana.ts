// src/motor/fx/anotar-mana.ts — "Note the type of mana spent to pay this activation cost" (Jeweled Amulet): a habilidade
// guarda o tipo (WUBRG ou C) da mana gasta no custo dela (pilha.ts grava manaPorTipo no item ao pagar). A nota fica na
// permanente fonte enquanto ela for o mesmo objeto (ts, 400.7); prod 'anotada' no op mana dá o último tipo anotado.
import { type Ctx, type Efeito, type Estado } from '../nucleo';
import { H } from '../efeitos';

Object.assign(H, {
  anotarMana: {
    campos: [],
    ok: (f: Efeito) => f.em === undefined && f.qtd === undefined,
    fx(e: Estado, _f: Efeito, ctx: Ctx) {
      const item: any = e.objs[ctx.item], gasto = item && item.pil && item.pil.manaPorTipo, F: any = e.objs[ctx.este];
      const tipo = gasto ? 'WUBRGC'.split('').find(k => (gasto[k] || 0) > 0) : undefined;
      if (tipo && F && F.zona === 'campo') F.anotada = { t: tipo, ts: F.ts };
    },
  },
});
