// src/motor/combate-atrai.ts — requisito do ATACANTE: "must be blocked if able" (509.1c; est deveSerBloqueada no
// atacante: estática 'este' ou modificar até o fim do turno, Anzrag, the Quake-Mole). Lido no PROC.bloquear (combate.ts).
import { M, type Estado, type Pergunta } from './nucleo';
import type { Combate } from './nucleo';

// Atacante ainda sem bloqueador, com bloqueadoras livres que podem bloqueá-lo (ameaça: tantas quanto o mínimo) e sem
// requisito próprio (o de bloquear outro vem antes: simplificação do máximo de requisitos) → o defensor não fecha.
// Limite de bloqueadoras já cheio (Mirri) → nada. Devolve os ids desses atacantes.
M.devemSerBloqueados = (e: Estado, C: Combate, meus: number[], cands: number[], bl: Record<string, number>,
  conta: Record<number, number>, semComo: Set<number>, lim?: number): number[] => {
  if (lim !== undefined && Object.keys(bl).length >= lim) return [];
  return meus.filter(i => {
    const at = e.objs[C.atk[i].id];
    if (conta[i] || semComo.has(i) || !M.estEste(e, at, 'deveSerBloqueada', false)) return false;
    const livres = cands.filter(id => bl[id] === undefined && !M.requisitoBloqueio(e, e.objs[id], meus, C, cands, bl) && M.bloqueiaEste(e, e.objs[id], at));
    return livres.length >= Math.max(1, M.minBloq(e, at));
  }).map(i => C.atk[i].id);
};
// IA básica: bloqueia o atacante que deve ser bloqueado com a que sobrevive; senão com a de menor VM
M.bloqueioDevido = (e: Estado, p: Pergunta): number => {
  const ks = p.ops.map((op, i) => [op, i] as const).filter(([op]) => op.a === 'bloquear' && p.ctx.devemSer.includes(op.atk));
  if (!ks.length) return Math.max(0, p.ops.findIndex(op => op.a === 'bloquear'));
  const vm = (id: number) => M.dadoDe(e, e.objs[id]).vm || 0;
  const vive = ks.find(([op]) => M.poder(e, e.objs[op.atk]) < M.resistencia(e, e.objs[op.id]));
  return (vive || ks.reduce((a, b) => vm(b[0].id) < vm(a[0].id) ? b : a))[1];
};
