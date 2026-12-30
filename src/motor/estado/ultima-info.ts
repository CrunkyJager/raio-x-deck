// src/motor/estado/ultima-info.ts — última informação conhecida (CR 608.2h, 113.7a) da criatura que saiu do campo, e "a presa
// à fonte" do gatilho de Aura/Equipamento. "Whenever equipped creature is dealt damage, it deals damage equal to its power"
// (Fiendlash): se ela morre pelo dano, "it"/"its power" continuam sendo a mesma criatura, como estava ao sair do campo (o
// Equipamento já se soltou: 704.5n). Vale para "fonte: equipada" (quem causa o dano: Pain for All, Blazing Sunsteel) e para a
// conta {de:'equipada', o:'poder'|'resist'}.
import { M, type Ctx, type Estado, type Obj, type Ref } from '../nucleo';

/** ao sair do campo (lembrarSaida, antes do ts mudar): P/R, controlador e palavras-chave como estavam, com as camadas */
// toda permanente guarda as palavras-chave com as camadas (113.7a: a fonte de uma habilidade que saiu do campo usa a
// última informação, com o vínculo concedido: Sorin, Vengeful Bloodlord; lido por fonteDado em efeitos.ts); P/R só de criatura
M.guardarUltima = (e: Estado, o: Obj) => {
  const cri = M.temTipo(e, o, 'Creature');
  const pr = cri ? { poder: M.poder(e, o), resist: M.resistencia(e, o) } : { naoCriatura: true };
  (e.ultimaInfo ||= {})[o.id] = { ts: o.ts, ...pr, ctrl: o.ctrl, kw: M.kwDe(e, o) };
};
/** {kw} da permanente que saiu do campo, como estava (com as concedidas); {} se não há registro desse objeto */
M.kwUltima = (e: Estado, r: Ref) => { const u = (e.ultimaInfo || {})[r.id]; return u && u.ts === r.ts ? { kw: u.kw } : {}; };
/** o objeto {id, ts}: o de agora se ainda está no campo; senão a última informação dele (null se não há) */
M.ultimaDe = (e: Estado, r: Ref | null) => {
  if (!r) return null; const o = e.objs[r.id];
  if (o && o.ts === r.ts && o.zona === 'campo') return { o, ts: o.ts, poder: M.poder(e, o), resist: M.resistencia(e, o), ctrl: o.ctrl, kw: M.kwDe(e, o) };
  const u = (e.ultimaInfo || {})[r.id]; return u && u.ts === r.ts && !u.naoCriatura ? u : null;   // só criatura (P/R da presa)
};
/** a presa à fonte: a de quando o gatilho disparou (lki.este.anexo, a mesma criatura até o fim: 608.2h); sem LKI, a de agora */
M.presaRef = (e: Estado, ctx: Ctx): Ref | null => {
  const F = e.objs[ctx.este!], L: any = ctx.lki && ctx.lki.este, A = (L && L.anexo) || (F && F.zona === 'campo' && F.anexo);
  return A && A.id !== undefined && A.zona === undefined ? { id: A.id, ts: A.ts } : null;   // zona: presa a carta fora do campo (não é criatura)
};
/** conta {de:'equipada', o}: poder/resistência da presa à fonte (LKI se saiu) */
M.contarPresa = (e: Estado, o: string, ctx: Ctx) => { const u = M.ultimaDe(e, M.presaRef(e, ctx)); return !u ? 0 : o === 'resist' ? u.resist : u.poder; };
