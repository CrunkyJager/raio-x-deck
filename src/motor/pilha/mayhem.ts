// src/motor/pilha/mayhem.ts — mayhem {custo}: "You may cast this card from your graveyard for [custo] if you discarded it
// this turn. Timing rules still apply." (Chameleon, Master of Disguise). Custo alternativo (118.9): entra pelo mesmo caminho da
// fuga (permissoes.ts fugaDe), sem exilar nada; ao sair da pilha a carta vai para onde iria normalmente.
import { M, type Custo, type Estado, type Obj, type PalavraChave } from '../nucleo';

const descartar0 = M.descartar;
// a marca leva o ts: se a carta sair do cemitério e voltar, é outro objeto (400.7) e não foi descartada
M.descartar = (e: Estado, j: number, ids: number[], opc: any = {}) => {
  const feitas = descartar0(e, j, ids, opc);
  for (const id of feitas) { const o = e.objs[id] as any; if (o && o.zona === 'cemiterio') o.descEm = { t: e.turno.n, ts: o.ts, j }; }
  return feitas;
};
M.mayhemDe = (e: Estado, j: number, o: Obj): Custo | null => {
  const m = (o as any).descEm; if (!m || m.t !== e.turno.n || m.ts !== o.ts || m.j !== j) return null;
  const k = (M.dadoDe(e, o).kw || []).find((x: PalavraChave) => x.k === 'mayhem' && x.custo); return k ? k.custo : null;
};
