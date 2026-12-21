// src/motor/fx/fasear.ts — op fasear (CR 702.26: sai de fase; volta no desvirar de quem a controlava, estado/zonas.ts).
// dura 'fimProximoTurnoSeu': "until the end of your next turn, they can't phase in" (Teferi, Timeless Voyager −8): o
// objeto (e o que está preso nele) guarda a trava {fimDe: você, n: turno atual} e só volta num desvirar depois que um
// turno seu de número maior terminou. Saiu de fx/zonas.ts (WRAITHSEER 21/12, teto de linhas).
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H, objsDe } from '../efeitos';

Object.assign(H, {
  fasear: {
    campos: ['dura'],
    ok: (f: Efeito) => f.dura === undefined || f.dura === 'fimProximoTurnoSeu',
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const trava = f.dura === 'fimProximoTurnoSeu' ? M.fimDe(e, ctx.voce) : undefined;
      for (const o of objsDe(e, f, ctx)) M.fasearFora(e, o.id, undefined, trava);
    },
  },
} satisfies Record<string, Manipulador>);
// pode voltar de fase? sem trava, sim; com trava, só quando o "seu próximo turno" (n maior que o da trava) já acabou
M.faseLivre = (e: Estado, o: Obj) => {
  const t = o.faseTrava; if (!t) return true;
  const ult = e.jogs[t.fimDe].turnoN || 0;
  return ult > t.n && !(e.turno.ativo === t.fimDe && e.turno.n === ult);
};
