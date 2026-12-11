// src/motor/fx/anexada.ts — ficha que entra presa (token.anexadaA, CR 303.4f/301.5c: entra anexada sem mirar).
// Stangg, Echo Warrior: "para cada Aura e Equipamento preso ao Stangg, crie uma ficha cópia dele presa à Stangg Twin".
// 'criadas' = presa a uma criatura que ESTE efeito já criou (a lista de criadas segue somando, para o "sacrifique todas
// as fichas criadas assim" pegar a gêmea e as cópias); 'este' = presa a esta; 'cadaAtual' = o objeto da vez do repetirCada. Ver src/motor/MAPA.md.
import { M, type Ctx, type Efeito, type Estado, type Obj, type Ref } from '../nucleo';

// chamado no começo do op ficha: arruma ctx.criadas e devolve a hospedeira (null = sem anexadaA; false = não há onde prender)
M.hospedeFicha = (e: Estado, f: Efeito, ctx: Ctx): Obj | null | false => {
  const anx = f.token && f.token.anexadaA, ant = ctx.criadas || [];
  ctx.criadas = anx === 'criadas' ? ant : [];
  if (!anx) return null;
  const vivo = (c: Ref): Obj | undefined => (o => o && o.zona === 'campo' && o.ts === c.ts ? o : undefined)(e.objs[c.id]);
  const h = anx === 'criadas' ? ant.map(vivo).find((o: Obj | undefined) => o && M.temTipo(e, o, 'Creature'))
    : anx === 'este' && ctx.este !== undefined ? vivo({ id: ctx.este, ts: (e.objs[ctx.este] || {}).ts })
    : anx === 'cadaAtual' && ctx.cadaObj ? vivo(ctx.cadaObj) : undefined;   // cadaAtual: o alvo da vez do repetirCada (Smoke Spirits' Aid)
  return h || false;
};

// a ficha recém-criada fica presa à hospedeira (sem passar pelo anexar: a cópia de Aura/Equipamento já nasce presa)
M.prenderFicha = (e: Estado, o: Obj, h: Obj) => {
  o.anexo = { id: h.id, ts: h.ts }; e.vCamada = (e.vCamada || 0) + 1;
  M.log(e, o.n, 'anexado a', h.n);
};
