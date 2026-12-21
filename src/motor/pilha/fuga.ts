// src/motor/pilha/fuga.ts — fuga e retrace (saiu de pilha/permissoes.ts em 21/12 pelo teto de tamanho).
import { M, type Estado, type Estatica, type Obj, type PalavraChave } from '../nucleo';

// fuga (CR 702.138): conjurar do cemitério pagando o custo de fuga + exilar N OUTRAS cartas do seu cemitério. Da própria
// carta (kw fuga {custo, exilar, comMarc}: Ox of Agonas) ou dada por um permanente seu (est darFuga {afeta, exilar}:
// Underworld Breach, custo = o custo de mana dela; com custo: fuga de custo fixo, The Grim Captain's Locker).
// "Foge com N marcadores" (702.138c) só vale se fugiu. Retrace (702.81a): custo da carta + descartar um terreno.
// As estáticas valem também num efeito temporário ou emblema seu (M.fugaTemp, fx/temporario.ts: Wrenn and Six −7).
const ehDoador = (s: Estatica) => s.modo === 'darRetrace' || s.modo === 'darFuga';
export const fugaDe = (e: Estado, j: number, o: Obj) => {
  if (o.zona !== 'cemiterio' || o.dono !== j) return null;   // mayhemDe: pilha/mayhem.ts
  const my = M.mayhemDe(e, j, o); if (my) return { mana: my, exilar: 0, comMarc: null };
  const k = (M.dadoDe(e, o).kw || []).find((x: PalavraChave) => x.k === 'fuga' && x.custo && Number.isInteger(x.exilar));
  if (k) return { mana: k.custo, exilar: k.exilar, comMarc: k.comMarc || null };
  const custo = M.dadoDe(e, o).custo; if (!custo) return null;
  const da = (id: number) => e.objs[id].ctrl === j && (M.dadoDe(e, e.objs[id]).est || []).some(ehDoador);
  const fs = M.memo ? (M.memo['fg' + j] ??= e.campo.filter(da)) : e.campo;   // T50: só quem dá fuga/retrace
  const doCampo = fs.filter((id: number) => e.objs[id].ctrl === j)
    .map((id: number) => ({ est: M.dadoDe(e, e.objs[id]).est || [], ctx: { voce: j, este: id } }));
  const cond = (s: Estatica, ctx: any) => { try { return !s.se || M.condicao(e, s.se, ctx); } catch (_) { return false; } };
  for (const { est, ctx } of [...doCampo, ...M.fugaTemp(e, j)]) for (const s of est) {
    if (!ehDoador(s) || !s.afeta || !M.bate(e, o, { ...s.afeta, zona: 'cemiterio' }, ctx) || !cond(s, ctx)) continue;
    if (s.modo === 'darRetrace') return { mana: custo, exilar: 0, comMarc: null, descTerreno: true };
    if (Number.isInteger(s.exilar)) return { mana: s.custo || custo, exilar: s.exilar, comMarc: null };
  }
  return null;
};
