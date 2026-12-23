// src/motor/fx/destruir.ts — destruir (CR 701.8). exceto {qtd: N}: "choose up to N [f], then destroy the rest" (Mount Doom):
// quem resolve escolhe até N entre as afetadas (escolher não mira: 115.10a) e as outras são destruídas juntas (o mesmo
// 'exceto' do sacrificar; lá quem sacrifica escolhe as que ficam). A IA (agente 'manter') fica com as de mais valor.
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H, objsDe, escolherN } from '../efeitos';

const excetoOk = (x: any) => x === undefined || (!!x && typeof x === 'object' && Object.keys(x).length === 1 && Number.isInteger(x.qtd) && x.qtd > 0);
Object.assign(H, {
  destruir: {
    campos: ['semRegenerar', 'semFichas', 'exceto'], ok: (f: Efeito) => excetoOk(f.exceto),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?: any) {
      let os = objsDe(e, f, ctx);
      if (f.exceto && os.length) {
        const ids = os.map(o => o.id);
        const ficam = new Set(ask ? escolherN(ask, ctx.voce, 'manter', ids, Math.min(f.exceto.qtd, ids.length), { podeMenos: true }) : []);
        if (ficam.size) M.log(e, e.jogs[ctx.voce].nome, 'escolhe', [...ficam].map(id => e.objs[id].n).join(', '));
        os = os.filter(o => !ficam.has(o.id));
      }
      M.destruirGuardando(e, os, !!f.semRegenerar, ctx, f.semFichas);
    },
  },
} satisfies Record<string, Manipulador>);
