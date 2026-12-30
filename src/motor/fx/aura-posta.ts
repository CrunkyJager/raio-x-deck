// src/motor/fx/aura-posta.ts — CR 303.4f: Aura posta no campo sem ser conjurada (mover, cavar): quem a controla escolhe a que
// objeto prende (não mira); só o que o encantar dela permite e bate em anexarA (Storm Herald: "attached to creatures you
// control"); sem nenhum, fica onde está (303.4g). Saiu de fx/zonas.ts (teto de tamanho) para valer também no cavar (Armored Skyhunter).
import { M, type Ctx, type Estado, type Obj, type PalavraChave } from '../nucleo';

/** false: não pode entrar (Aura sem o que encantar); true: entra solta (não é Aura); Obj: entra presa a ele */
M.hospedeiraPosta = (e: Estado, id: number, f: any, ctx: Ctx, ask?: any): boolean | Obj => {
  const o = e.objs[id], d = M.dadoDe(e, o), k = (d.kw || []).find((x: PalavraChave) => x.k === 'encantar');
  const eq = !!f.anexarA && (d.sub || []).includes('Equipment');
  if (!f.anexarA && !(d.sub || []).includes('Aura')) return true;
  if (!eq && (!(d.sub || []).includes('Aura') || !k || !k.f)) return false;
  const j = f.sobControle === 'voce' ? ctx.voce : o.dono;   // Equipamento: só em criatura (301.5c; Mantle of the Ancients, anexarA {equipada})
  const cs = M.objetosQue(e, { zona: 'campo', ...(f.anexarA || {}) }, { ...ctx, voce: j })
    .filter(t => eq ? M.temTipo(e, t, 'Creature') && !M.protegeDe(e, t, d) : M.bate(e, t, { ...k.f, zona: 'campo' }, { voce: j, este: id }));
  if (!cs.length) return false;
  return cs.length === 1 || !ask ? cs[0] : e.objs[ask(j, 'um', cs.map(c => ({ a: 'um', id: c.id })), { op: 'anexar', aura: o.n }).id];
};
