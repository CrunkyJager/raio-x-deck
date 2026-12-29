// src/motor/fx/ganho-exilado.ts — modificar com habil e dura 'enquantoExilado' (29/12, WRAITHSEER): "target land gains '{T}: Add
// {C}{C}' until [esta] is cast from exile" (Emrakul, the Exigent Doom). A habilidade ganha leva a ligação com a carta-fonte já no
// exílio (exilada como custo, da mão) e vale enquanto ela segue lá, ou está sendo conjurada de lá (601.2: a mana dela paga a própria
// conjuração); conjurada (601.2i) ou saída do exílio, a ganha some da lista (estado/habilidades.ts, M.ganhosAtv).
import { M, type Ctx, type Efeito, type Estado, type Obj } from '../nucleo';

type Liga = { id: number; ts: number };
const exVivo = (e: Estado, r: Liga, o = e.objs[r.id]) => !!o
  && (o.ts === r.ts ? o.zona === 'exilio' : o.zona === 'pilha' && o.conjDe === 'exilio' && !o.conjurada);
/** as ativadas a ganhar (null = a fonte não está no exílio: a duração acabou antes de começar, 611.2b) */
M.atvLigadas = (e: Estado, f: Efeito, ctx: Ctx) => {
  if (f.dura !== 'enquantoExilado') return f.habil.atv;
  const X = e.objs[ctx.este]; if (!X || X.zona !== 'exilio') return null;
  return f.habil.atv.map((a: any) => ({ ...a, _enqEx: { id: X.id, ts: X.ts } }));
};
M.ganhosAtv = (e: Estado, o: Obj) => (o.ganhos?.atv || []).filter((a: any) => !a._enqEx || exVivo(e, a._enqEx));
