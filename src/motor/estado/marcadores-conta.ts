// src/motor/estado/marcadores-conta.ts — leituras pequenas de marcador e de permissão (WRAITHSEER 23/12; saíram dos tetos de
// estado/jogo.ts, contagem.ts e pilha/permissoes.ts).
import { M, type Estado } from '../nucleo';

// 122.1a/613.4c: todo marcador "+X/+Y" (−0/−1 da Wall of Roots, +1/+0, +2/+2…) soma X no poder e Y na resistência (i: 0 poder, 1 resistência)
M.somaMarcPR = (marc: Record<string, number>, i: number) =>
  Object.entries(marc || {}).reduce((s, [k, q]) => { const m = /^([+-]\d+)\/([+-]\d+)$/.exec(k); return m && q ? s + Number(m[i + 1]) * q : s; }, 0);
// marcadores de um objeto: de um tipo (marc) ou, sem marc, de todos os tipos ("the number of counters among…": Maester Seymour, Lux Artillery)
M.marcadoresDe = (o: any, marc?: string): number => marc ? (o.marc || {})[marc] || 0 : Object.values<any>(o.marc || {}).reduce((s, n) => s + n, 0);
// jogar.seJogar: a permissão só vale enquanto a condição é verdadeira agora ("during any turn you attacked with a token", Neyali)
M.seJogarOk = (e: Estado, p: any) => {
  if (!p.se) return true; try { return !!M.condicao(e, p.se, { voce: p.j, este: p.fonte ?? -1 } as any); } catch (_) { return false; } };
