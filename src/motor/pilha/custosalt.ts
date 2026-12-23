// src/motor/pilha/custosalt.ts — custos alternativos e a mais que dependem do turno (T19, 02/12/2026). Pendurados em M
// (conjurar.ts e pilha.ts estão no teto de tamanho). Ver MAPA.md.
import { M, type Estado, type Obj, type PalavraChave } from '../nucleo';
import { permDe } from './conjurar';
import { porFlash } from './permissoes';

const kwDe = (e: Estado, o: Obj, k: string) => (M.dadoDe(e, o).kw || []).find((x: PalavraChave) => x.k === k && x.custo);

// "Flashback—{1}{U}, Pay 3 life" (Deep Analysis, 702.34a): a vida do kw (pagar.vida) entra como custo a mais (601.2f, 119.4)
// 601.2g–h: as habilidades de mana vêm antes de pagar os custos: a permanente sacrificada ou devolvida como custo pode
// antes virar para mana (Exploration Broodship: vira a Floresta e depois a sacrifica). Fica fora da mana só a fonte que se
// sacrifica para dar mana (Tesouro): a mesma permanente não paga as duas coisas.
M.foraDaMana = (e: Estado, j: number, ids: number[]) => {
  if (!ids.length) return ids;
  const fs = M.fontesDeMana(e, j);
  return ids.filter(id => !fs.some((f: any) => f.id === id && !f.sac));
};
// pagar N de vida como custo (119.4, 119.8): ter N de vida, vida que pode mudar e vida não proibida como custo. A mesma
// conta para oferecer a mágica (conjurar.ts) e para desistir no meio (pilha.ts): o que não paga nem é oferecido
M.vidaPagavel = (e: Estado, j: number, v?: number) => !v || (e.jogs[j].vida >= v && !M.vidaFixa(e, j) && !M.custoProibido(e, 'vida'));
M.vidaFlash = (e: Estado, j: number, o: Obj, imp: any, gratis?: boolean) => {
  const k = !gratis && porFlash(e, j, o) ? kwDe(e, o, 'flashback') : null;
  const v = k && k.pagar && Number.isInteger(k.pagar.vida) ? k.pagar.vida : 0;
  return v ? { ...imp, vida: (imp.vida || 0) + v } : imp;
};

// harmonizar (702.180a): conjurando do cemitério, pode virar UMA criatura desvirada sua (enjoo não importa) e abater do
// genérico, X incluído, o poder dela. Só vira se a mana não fecha sem isso: primeiro as que não dão mana, a de menor poder.
const harmoniza = (e: Estado, o?: Obj | null) => !!o && !o.hab && (o.zona === 'cemiterio' || o.flash) && !!kwDe(e, o, 'harmonizar');
const paraHarmonizar = (e: Estado, j: number, fora: Set<number>) =>
  e.campo.map(id => e.objs[id]).filter(c => c.ctrl === j && !c.virada && !fora.has(c.id) && M.temTipo(e, c, 'Creature') && M.poder(e, c) > 0);
M.poderHarmonizar = (e: Estado, j: number, o: Obj) => harmoniza(e, o) ? Math.max(0, ...paraHarmonizar(e, j, new Set()).map(c => M.poder(e, c))) : 0;
M.planoHarmonizar = (e: Estado, j: number, custo: any, x: number, excluir: number[] | null | undefined, o: Obj | null | undefined, tentar: any) => {
  const sem = tentar(e, j, custo, x, excluir, o);
  if (sem || !o || !harmoniza(e, o)) return sem;
  const g = custo.g || 0, G = g + Math.max(0, (custo.x || 0) * x - (custo.redX || 0));
  const fontes = new Set(M.fontesDeMana(e, j, { soVirar: true, para: o }).map(f => f.id));
  const ordem = paraHarmonizar(e, j, new Set(excluir || [])).sort((a, b) => +fontes.has(a.id) - +fontes.has(b.id) || M.poder(e, a) - M.poder(e, b));
  for (const c of ordem) {
    const n = Math.min(G, M.poder(e, c)); if (!n) break;
    const resto = { ...custo, g: Math.max(0, g - n), redX: (custo.redX || 0) + Math.max(0, n - g) };
    const pl = tentar(e, j, resto, x, [...(excluir || []), c.id], o);
    if (pl) return { ...pl, improv: [c.id], custo: resto };
  }
  return null;
};

// freerunning (702.173a): custo alternativo se neste turno você causou dano de combate a um jogador com um Assassino ou
// com o seu comandante (danoCombT, combate.ts). kw corridaLivre {custo}.
M.corridaLivre = (e: Estado, j: number, o: Obj) => {
  const k = kwDe(e, o, 'corridaLivre'), D = e.jogs[j].danoCombT;
  return k && D && D.t === e.turno.n && (D.cmd || D.sub.includes('Assassin')) ? k.custo : null;
};

// as cartas reveladas para pagar o custo adicional (601.2b: Calamity of the Titans, Titan's Presence): soma do valor de mana
// ou do poder ({conta: {de: 'reveladas', o: 'vm' | 'poder', junta: 'soma'}}); revelar não muda a zona (701.20)
M.somaReveladas = (e: Estado, ctx: any, o: string) => (ctx.rev || []).reduce((t: number, id: number) => {
  const x = e.objs[id];
  return t + ((o === 'vm' ? M.dadoDe(e, x).vm : M.poder(e, x)) || 0);
}, 0);

// o custo adicional da mágica: o da carta e o da permissão que a deixa conjurar daquela zona ("you may cast a permanent
// spell from your graveyard by sacrificing a land in addition to paying its other costs", Exploration Broodship, 601.2b)
M.custoAdDe = (e: Estado, j: number, o: Obj, d: any) => {
  const p = o.zona !== 'mao' && !M.permJogar(e, j, o) && !porFlash(e, j, o) ? permDe(e, j, o) : null;
  const fb = porFlash(e, j, o) ? (M.dadoDe(e, o).kw || []).find((x: PalavraChave) => x.k === 'flashback') : null;
  // "Flashback—Sacrifice three creatures" (Dread Return): o resto do pagar é custo a mais; jump-start: descartar uma carta (702.133a)
  const salto = !fb && porFlash(e, j, o) && M.saltoDe(M.dadoDe(e, o)) ? { descartar: 1 } : {};
  const { vida: _v, ...fp } = (fb && fb.pagar) || salto;
  const extra = (p && p.s.custoAd) || (Object.keys(fp).length ? fp : null);
  if (!extra) return d.custoAd;
  return d.custoAd && !d.custoAd.ou ? { ...extra, ...d.custoAd } : d.custoAd || extra;
};
