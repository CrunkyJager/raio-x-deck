// src/motor/mana-origem.ts — de onde veio a mana gasta numa mágica (CR 106.3, 601.2h): "if mana from a Treasure was spent to
// cast it" (Alchemist's Talent, Rain of Riches), "three or more mana from creatures" (Inga and Esika), Mr. House.
// J.origem = {Treasure: Mana, Creature: Mana}: a parte da mana ainda não gasta (reserva + restrita) que veio de cada tipo de
// fonte. Sempre objeto novo: a simulação copia o jogador raso. Quem paga escolhe que mana gasta (601.2h): a conta é a favor dele.
import { M, type Custo, type Estado, type Mana, type ManaRestrita, type Obj, type PlanoPago } from './nucleo';

const TIPOS = ['W', 'U', 'B', 'R', 'G', 'C'] as const;
const DE = ['Treasure', 'Creature'] as const;

/** os tipos da fonte que interessam; ler ANTES de pagar o custo (o Tesouro é sacrificado) */
M.tiposOrigem = (e: Estado, o: Obj): string[] => !o || o.zona !== 'campo' ? []
  : DE.filter(t => t === 'Treasure' ? (M.dadoDe(e, o).sub || []).includes(t) : M.temTipo(e, o, t));

/** a origem não passa do que ainda há para gastar; sem nada, some */
M.limitaOrigem = (J: any) => {
  if (!J.origem) return;
  const r: Record<string, Mana> = {};
  for (const t of Object.keys(J.origem)) {
    const m = M.zeroMana();
    for (const c of TIPOS) m[c] = Math.min(J.origem[t][c], J.reserva[c] + (J.restrita || []).reduce((s: number, x: ManaRestrita) => s + x.m[c], 0));
    if (M.somaMana(m)) r[t] = m;
  }
  if (Object.keys(r).length) J.origem = r; else delete J.origem;
};

/** p vai entrar na reserva (chamar ANTES de somar), vinda de uma fonte com estes tipos */
M.anotaOrigem = (e: Estado, j: number, tipos: string[], p: Mana) => {
  const J = e.jogs[j] as any; M.limitaOrigem(J);
  for (const t of tipos) {
    const m = { ...(J.origem && J.origem[t] || M.zeroMana()) }; for (const c of TIPOS) m[c] += p[c] || 0;
    J.origem = { ...J.origem, [t]: m };
  }
};

/** quantas manas de cada origem o plano vai gastar neste custo (antes de pagar: o evento conjura sai primeiro) */
M.origemGasta = (e: Estado, j: number, pl: PlanoPago, custo: Custo, x: number, para: Obj | null): Record<string, number> => {
  const J = e.jogs[j] as any, passos = (pl.passos || []).map(p => ({ p, t: M.tiposOrigem(e, e.objs[p.id]) }));
  if (!J.origem && !passos.some(s => s.t.length)) return {};
  let R: Mana = { ...J.reserva }; const org: Record<string, Mana> = {};
  for (const t of DE) org[t] = { ...(J.origem && J.origem[t] || M.zeroMana()) };
  for (const { p, t } of passos) {
    const o = e.objs[p.id], a = M.atvDe(e, o)[p.k];
    if (a.custo.mana) { const pg = M.pagarDaReserva(R, a.custo.mana); if (pg) R = { ...pg.resto }; }
    const pac = (M.pacotesFonte(e, o, a, { para: p.para }).pac || [])[p.escolha || 0]; if (!pac) continue;
    for (const c of TIPOS) { R[c] += pac[c] || 0; for (const k of t) org[k][c] += pac[c] || 0; }
  }
  for (const r of M.restritaPara(e, j, para)) for (const c of TIPOS) R[c] += r.m[c];
  const pg = M.pagarDaReserva(R, pl.improv || pl.delve ? pl.custo! : custo, { x, vidaDisp: pl.vida }), g: Record<string, number> = {};
  for (const t of DE) { const n = TIPOS.reduce((s, c) => s + Math.min(org[t][c], R[c] - (pg ? pg.resto[c] : 0)), 0); if (n) g[t] = n; }
  return g;
};

/** depois de pagar: antes = o que havia para gastar, resto = o que sobrou disso */
M.gastaOrigem = (e: Estado, j: number, antes: Mana, resto: Mana) => {
  const J = e.jogs[j] as any; if (!J.origem) return;
  const r: Record<string, Mana> = {};
  for (const t of Object.keys(J.origem)) { r[t] = { ...J.origem[t] }; for (const c of TIPOS) r[t][c] -= Math.min(r[t][c], Math.max(0, antes[c] - resto[c])); }
  J.origem = r; M.limitaOrigem(J);
};

/** filtro manaDe {de, min}: a mágica na pilha gastou ao menos min manas dessa origem */
M.bateManaDe = (o: Obj, f: { de: string; min?: number }): boolean =>
  o.zona === 'pilha' && (((o.pil as any)?.manaDe || {})[f.de] || 0) >= (f.min ?? 1);

/** o é a primeira mágica de ctrl neste turno que bate o filtro ("the first spell you cast each turn", Rain of Riches) */
M.primeiraQueBate = (e: Estado, o: Obj, f: any, ctrl: number, este: number): boolean => {
  const H = e.jogs[ctrl].conjH, p = (H && H.t === e.turno.n ? H.l : []).find((x: Obj) => M.bate(e, x, f, { voce: ctrl, este }));
  return !!p && p.id === o.id && p.ts === o.ts;
};
