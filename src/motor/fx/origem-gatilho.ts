// src/motor/fx/origem-gatilho.ts — origem do efeito na resolução: "triggered abilities you control can't cause you to sacrifice or exile
// creature tokens you control" (The Master, Multiplied). Quem resolve é o processo 'resolver' (pilha.ts); o item da pilha é habilidade
// desencadeada quando tem hab.gat (inclui o gatilho atrasado, k 'atrasado', 603.7 — a ficha da miríade não é exilada no fim do combate).
// est {modo:'gatilhoNaoTiraFicha', afeta:'voce'}: lido em M.naoSacrificavel (fx/ataque.ts: some das escolhas e o sacrifício não acontece)
// e em M.mover para o exílio (embrulhado aqui: estado/zonas.ts está no teto). Ativada e mágica seguem sacrificando/exilando normalmente.
import { M, type Estado, type Estatica, type Obj } from '../nucleo';

/** o item da pilha que está resolvendo agora, se for habilidade desencadeada: o controlador dela; senão undefined */
M.resolvendoGatilhoDe = (e: Estado): number | undefined => {
  const P: any = e.proc; if (!P || P.tp !== 'resolver') return undefined;
  const it = e.objs[P.id]; return it && it.hab && it.hab.gat !== undefined ? it.ctrl : undefined;
};
M.gatilhoPoupaFicha = (e: Estado, o: Obj): boolean => {
  if (!o || o.zona !== 'campo' || !o.ficha || !M.temTipo(e, o, 'Creature')) return false;
  if (M.resolvendoGatilhoDe(e) !== o.ctrl) return false;
  return M.indiceCampo(e).est.some((id: number) => e.objs[id]?.zona === 'campo' && e.objs[id].ctrl === o.ctrl
    && (M.dadoDe(e, e.objs[id]).est || []).some((s: Estatica) => s.modo === 'gatilhoNaoTiraFicha'));
};
const moverAntes = M.mover;
M.mover = (e: Estado, id: number, zona: any, op?: any) => {
  const o = e.objs[id];
  if (zona === 'exilio' && M.gatilhoPoupaFicha(e, o)) { M.log(e, o.n, 'fica: gatilho seu não exila ficha de criatura sua'); return o; }
  return moverAntes(e, id, zona, op);
};
