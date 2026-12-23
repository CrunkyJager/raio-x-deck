// src/motor/pilha/conjurar-so.ts — "cast this spell only during/before …" (CR 601.3): conjurarSo da carta (passo, antesDe, turno, se).
import { M, type Ctx, type Dado, type Estado, type Obj } from '../nucleo';

// passo do turno e/ou de quem é o turno; 'combate' = qualquer passo dele (506.1)
const COMBATE_SO = new Set(['inicioCombate', 'atacantes', 'bloqueadores', 'dano', 'fimCombate']);
const passoOk = (e: Estado, p?: string) => !p || e.turno.passo === p || (p === 'combate' && COMBATE_SO.has(e.turno.passo));
// antesDe: "cast this spell only before the combat damage step" (Berserk), em qualquer turno
const antesOk = (e: Estado, p?: string) => !p || M.PASSOS.indexOf(e.turno.passo) < M.PASSOS.indexOf(p);
M.conjurarSoOk = (e: Estado, j: number, c: Dado, o: Obj) => passoOk(e, c.passo) && antesOk(e, c.antesDe)
  && (!c.turno || (c.turno === 'seu') === (e.turno.ativo === j))
  && (!c.se || M.condicao(e, c.se, { voce: j, este: o.id } as Ctx));   // se: Jace Reawakened (só depois do seu 3º turno)
