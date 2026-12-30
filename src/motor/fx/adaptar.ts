// src/motor/fx/adaptar.ts — adaptar N (CR 701.46a): "se esta criatura não tem marcadores +1/+1, ponha N marcadores +1/+1 nela".
// proximaAdaptacaoLivre (Biomancer's Familiar): "the next time target creature adapts this turn, it adapts as though it had no +1/+1
// counters on it" — guarda no objeto o turno (o.adaptaLivre); a primeira adaptação desse turno ignora os marcadores e consome a marca.
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H, objsDe, qtdDe } from '../efeitos';

Object.assign(H, {
  adaptar: {
    ok: f => f.qtd !== undefined && (f.em === undefined || f.em === 'este'),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const q = qtdDe(e, f.qtd, ctx);
      for (const o of objsDe(e, { ...f, em: f.em || 'este' }, ctx)) {
        if (o.zona !== 'campo') continue;
        const livre = (o as any).adaptaLivre === e.turno.n; delete (o as any).adaptaLivre;   // "the next time": só a primeira vez
        if (!livre && ((o.marc as any)?.['+1/+1'] || 0) > 0) { M.log(e, o.n, 'não adapta (já tem marcador +1/+1)'); continue; }
        M.porMarcadores(e, o, '+1/+1', q); M.log(e, o.n, 'adapta', q);
      }
    },
  },
  proximaAdaptacaoLivre: {
    fx(e: Estado, f: Efeito, ctx: Ctx) { for (const o of objsDe(e, f, ctx)) (o as any).adaptaLivre = e.turno.n; },
  },
} satisfies Record<string, Manipulador>);
