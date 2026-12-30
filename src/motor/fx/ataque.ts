// src/motor/fx/ataque.ts — "não pode atacar você nem os planeswalkers que você controla" vindo de uma permanente
// (est naoPodeAtacar com afeta filtro e contra {jog:'voce'}: Eriette of the Charmed Apple, CR 508.1c; contra 'dono': Alexios). Fica fora do
// combate.ts (teto de tamanho, 10/12). Devolve os jogadores que aquela criatura não pode atacar (nem os planeswalkers deles).
import { M, type Estado, type Estatica, type Obj } from '../nucleo';
M.naoAtacaEst = (e: Estado, id: number): number[] => {
  const o = e.objs[id], r: number[] = [];
  if ((M.dadoDe(e, o).est || []).some((s: Estatica) => s.modo === 'naoPodeAtacar' && s.afeta === 'este' && s.contra?.jog === 'dono')) r.push(o.dono);
  // Aura/Equipamento: "enchanted creature can't attack you" (Vow of Duty, 508.1c)
  for (const [F, s] of M.estDaEquipada(e, o, 'naoPodeAtacar') as [Obj, Estatica][])
    if (s.contra?.jog === 'voce') r.push(F.ctrl); else if (s.contra?.jog === 'dono') r.push(o.dono);
  for (const fid of M.indiceCampo(e).est) {
    const F = e.objs[fid];
    for (const s of (M.dadoDe(e, F).est || []) as Estatica[]) {
      if (s.modo !== 'naoPodeAtacar' || !s.contra || s.contra.jog !== 'voce' || !s.afeta || typeof s.afeta !== 'object') continue;
      try { if (M.bate(e, o, { ...s.afeta, zona: 'campo' }, { voce: F.ctrl, este: F.id })) r.push(F.ctrl); } catch (_) { /* filtro que o motor não lê */ }
    }
  }
  return r;
};
// "can't be sacrificed" (Alexios, CR 701.21): fora das escolhas de sacrifício (efeito e custo) e o sacrifício dito não acontece
M.naoSacrificavel = (e: Estado, o: Obj) => (M.dadoDe(e, o).est || []).some((s: Estatica) => s.modo === 'naoPodeSerSacrificada' && s.afeta === 'este');
/** 508.1d/508.1h (Baird, Propaganda): dá para declarar id → t pagando também o imposto das já declaradas em decl? Quem não fecha nem é
 *  oferecida. soma: a escolhida entra na conta (atacar com todas até onde a mana dá). */
M.pagaAtaque = (e: Estado, a: number, decl: Record<string, any>) => {
  const taxa = M.indiceCampo(e).est.some((id: number) => e.objs[id]?.zona === 'campo'
    && (M.dadoDe(e, e.objs[id]).est || []).some((s: Estatica) => s.modo === 'ataqueCusta'))
    || (e.efTemp || []).some(t => t.est.some((s: Estatica) => s.modo === 'ataqueCusta'));   // com prazo (Summon: Yojimbo)
  if (!taxa) return () => true;
  const junta = (x: any, y: any) => ({ g: x.g + y.g, p: [...x.p, ...y.p] }), memo = new Map<string, boolean>();
  let ja = Object.keys(decl).reduce((s, k) => junta(s, M.custoCombate(e, 'ataqueCusta', e.objs[+k], decl[k])), { g: 0, p: [] as string[] });
  return (id: number, t: any, soma = false) => {
    const c = M.custoCombate(e, 'ataqueCusta', e.objs[id], t); if (!c.g && !c.p.length) return true;
    const tot = junta(ja, c), k = tot.g + '|' + tot.p.join(',');
    if (!memo.has(k)) memo.set(k, !!M.planoPagar(e, a, tot));
    if (soma && memo.get(k)) ja = tot;
    return memo.get(k)!;
  };
};
/** agente: entre as opções de carta, a de maior valor de mana ('nenhum' por último) */
M.maiorVm = (e: Estado, ops: any[]): number => {
  let b = 0, bv = -2; ops.forEach((op, i) => { const v = op.id === undefined ? -1 : M.dadoDe(e, e.objs[op.id]).vm || 0; if (v > bv) { bv = v; b = i; } });
  return b;
};
/** "no more than one creature can attack [este] each combat" (The Eternal Wanderer, 508.1c): o teto do planeswalker atacado */
M.maxNeste = (e: Estado, id: number): number => Math.min(Infinity, ...(M.dadoDe(e, e.objs[id]).est || [])
  .filter((s: Estatica) => s.modo === 'maxAtacantesNeste').map((s: Estatica) => s.qtd as number));
