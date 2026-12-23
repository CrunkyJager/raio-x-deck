// src/motor/pilha/alvos-par.ts — viabilidade das restrições ENTRE alvos (saiu de pilha/alvos.ts, teto de tamanho).
import { M, type Alvo, type Ctx, type Estado } from '../nucleo';

// restrição ENTRE os alvos (escolher.ts filtra um a um): com mínimo ≥ 2 a viabilidade conta quantos dá para escolher juntos,
// senão conjura e o 2º alvo some ("two target creatures controlled by different players", Run Away Together).
// ctrlDiferentes: um por controlador; porJogador/porOponente: um por jogador; vmDiferentes: um por VM; mesmoJogador: o maior grupo
const jogDe = (e: Estado, x: any) => x.jog !== undefined ? x.jog : e.objs[x.o].zona === 'campo' ? e.objs[x.o].ctrl : e.objs[x.o].dono;
const distintos = (k: (x: any) => unknown) => (l: any[]) => new Set(l.map(k)).size;
export function chaveDoPar(e: Estado, a: Alvo, ctx: Ctx): ((l: any[]) => number) | null {
  if (a.ctrlDiferentes) return distintos(x => x.o === undefined ? 'j' + x.jog : 'c' + e.objs[x.o].ctrl);
  if (a.porOponente) return l => distintos(x => jogDe(e, x))(l.filter(x => jogDe(e, x) !== ctx.voce));
  if (a.porJogador) return distintos(x => jogDe(e, x));
  if (a.vmDiferentes) return distintos(x => x.o === undefined ? 'j' + x.jog : 'v' + M.dadoDe(e, e.objs[x.o]).vm);
  if (a.mesmoJogador) return l => {
    const m: Record<number, number> = {}; for (const x of l) m[jogDe(e, x)] = (m[jogDe(e, x)] || 0) + 1;
    return Math.max(0, ...Object.values(m));
  };
  return null;
}
// alvo "player or planeswalker" (def com jog): "that player or that planeswalker's controller" (Chandra, Pyrogenius −10)
// = o controlador do objeto mirado (filtro ctrl/dono 'alvo', estado/filtros.ts)
M.ctlDoAlvoJog = (e: Estado, ctx: Ctx, i: number, a: any) => {
  const d = (ctx.defAlvos || [])[i], o = a.o !== undefined && e.objs[a.o]; return d && d.jog && o && o.ts === a.ts ? o.ctrl : -1;
};
