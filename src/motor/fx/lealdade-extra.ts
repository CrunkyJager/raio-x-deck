// src/motor/fx/lealdade-extra.ts — "for each planeswalker you control, you may activate one of its loyalty abilities once this
// turn as though none of its loyalty abilities have been activated this turn" (The Chain Veil; CR 606.3): cada permanente de `em`
// ganha, só neste turno, uma ativação de lealdade a mais além do limite (o.lealExtra = {t: turno, n}). M.lealPode soma (leituras.ts).
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H, objsDe, qtdDe } from '../efeitos';

Object.assign(H, {
  lealdadeExtra: {
    ok: f => f.em !== undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      for (const o of objsDe(e, f, ctx)) {
        if (o.zona !== 'campo') continue;
        const t = e.turno.n, x = (o as any).lealExtra, q = f.qtd === undefined ? 1 : qtdDe(e, f.qtd, ctx);   // qtd: "two more times" (Comet, Stellar Pup)
        (o as any).lealExtra = { t, n: (x && x.t === t ? x.n : 0) + q };   // duas Chain Veil no mesmo turno: duas a mais
        M.log(e, o.n, 'pode ativar mais', q, 'habilidade(s) de lealdade neste turno');
      }
    },
  },
} satisfies Record<string, Manipulador>);

/** quantas ativações de lealdade a mais este objeto tem neste turno (lealdadeExtra) */
M.lealExtraN = (e: Estado, o: any) => (o.lealExtra && o.lealExtra.t === e.turno.n ? o.lealExtra.n : 0);
