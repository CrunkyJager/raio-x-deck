// src/motor/fx/mover-se.ts — mover com paraSe (lote 125); fora do fx/zonas.ts e do fx/extra.ts, que estão no teto de tamanho.
import { M, type Ctx, type Efeito, type Estado, type Perguntar, type Ref } from '../nucleo';
import { H } from '../efeitos';

// ---- mover com paraSe (Deadbridge Chant: "If it's a creature card, put it onto the battlefield. Otherwise, put it into
// your hand"): das escolhidas, as que batem em paraSe.f vão para paraSe.para; as outras, para f.para. Cada grupo anda
// pelo mover comum (em 'anterior'); no fim o 'anterior' são todas as movidas ----
M.paraSeOk = (f: Efeito) => !!f.paraSe && ['mao', 'campo', 'cemiterio', 'exilio'].includes(f.paraSe.para) && M.filtroOk(f.paraSe.f) && f.em === undefined;
M.moverParaSe = (e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar, ids: number[]) => {
  const bate = (id: number) => M.bate(e, e.objs[id], { ...f.paraSe.f, zona: e.objs[id].zona }, ctx), todas: Ref[] = [];
  for (const [para, grupo] of [[f.paraSe.para, ids.filter(bate)], [f.para, ids.filter(id => !bate(id))]] as [string, number[]][]) {
    if (!grupo.length) continue;
    ctx.movidos = grupo.map(id => ({ id, ts: e.objs[id].ts }));
    H.mover.fx(e, { op: 'mover', em: 'anterior', para, sobControle: f.sobControle, virada: f.virada } as Efeito, ctx, ask);
    todas.push(...(ctx.movidos || []));
  }
  ctx.movidos = todas; ctx.resultado = todas.length;
};
