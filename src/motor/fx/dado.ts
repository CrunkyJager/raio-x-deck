// src/motor/fx/dado.ts — rolar dado (CR 706) como ação com evento: "whenever you roll a 4 or higher" (Mr. House,
// President and CEO). O {dado:N} das quantidades (efeitos.ts) só sorteia um número; aqui cada dado rolado vira o evento
// rolaDado {j, v, lados}. maisPorTesouro: "plus an additional d6 for each mana from Treasures spent to activate this ability".
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H, qtdDe } from '../efeitos';

Object.assign(H, {
  rolarDado: {
    campos: ['lados', 'maisPorTesouro', 'moeda'],
    ok: (f: Efeito) => Number.isInteger(f.lados) && f.lados >= 2 && f.em === undefined && (f.quem === undefined || f.quem === 'voce')
      && (f.moeda === undefined || (f.moeda === true && f.lados === 2))
      && (f.maisPorTesouro === undefined || f.maisPorTesouro === true),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const item = e.objs[ctx.item], n = (f.qtd === undefined ? 1 : qtdDe(e, f.qtd, ctx)) + (f.maisPorTesouro && item && item.pil ? item.pil.tesouros || 0 : 0);
      if (f.moeda) ctx.resultado = 0;
      for (let i = 0; i < n && !e.fim; i++) {
        const v = 1 + Math.floor(M.aleat(e) * f.lados);
        // moeda (705.1): não é dado, não vira evento rolaDado; ctx.resultado = quantas ganhou (Invert Polarity: 1 ou 0; Ral Zarek: de cinco)
        if (f.moeda) { ctx.resultado! += v - 1; M.log(e, e.jogs[ctx.voce].nome, v === 2 ? 'ganha no cara ou coroa' : 'perde no cara ou coroa'); continue; }
        M.log(e, e.jogs[ctx.voce].nome, 'rola d' + f.lados + ':', v);
        ctx.dado = v;   // conta {de:'dado'}: o último que saiu ("1—9 | X is one", Wand of Wonder); o ctx.resultado o próximo efeito troca
        M.evento(e, { ev: 'rolaDado', j: ctx.voce, v, lados: f.lados });
      }
    },
  },
} satisfies Record<string, Manipulador>);
// o que o reflexo leva ao gatilho (pend.mem → ctx): x, sac (LKI, Minsc & Boo) e o dado que saiu ("roll a d20. When you
// do, put X +1/+1 counters on each of up to two target creatures": um dado só para todos os alvos, Ancient Bronze Dragon)
M.memReflexo = (ctx: Ctx) => {
  const m: any = {}; for (const k of ['x', 'sac', 'dado', 'resultado']) if ((ctx as any)[k]) m[k] = (ctx as any)[k];
  return Object.keys(m).length ? m : null;
};
