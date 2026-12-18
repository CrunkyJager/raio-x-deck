// src/motor/pilha/pagar-vida.ts — custo de mana pago fora da conjuração com phyrexiano em vida (WRAITHSEER nuvem 17/12,
// família "phyrexiano fora da conjuração"; saiu de custos.ts pelo teto de tamanho).
import { M, type Custo, type Estado } from '../nucleo';
import { planoAgua } from './dobrar-agua';

// phyrexiano: o plano pode gastar vida sem morrer (119.8: vida fixa não paga). Saiu de custos.ts pelo teto de tamanho.
export const TETO_VIDA = { v: -1 };   // a vida que o plano pode pôr no phyrexiano (-1 = toda): a escolha do jogador em pagar-mao.ts
export const vidaPhy = (e: Estado, j: number) => M.memo ? (M.memo['vp' + j + ':' + TETO_VIDA.v] ??= vidaPhy0(e, j)) : vidaPhy0(e, j);
const vidaPhy0 = (e: Estado, j: number) => M.vidaFixa(e, j) || M.custoProibido(e, 'vida') ? 0
  : Math.max(0, TETO_VIDA.v >= 0 ? Math.min(TETO_VIDA.v, e.jogs[j].vida - 1) : e.jogs[j].vida - 1);

// custo de mana pago FORA da conjuração (imposto de ataque/bloqueio 508.1d/509.1d, "a menos que pague" 118.12): o phyrexiano
// também sai em 2 de vida (107.4f). Prefere mana; só gasta a vida que falta, 2 por símbolo (Norn's Annex sem Planície).
// O plano volta com vidaDisp, para pagarComVida pagar exatamente esse plano.
M.planoPagar = (e: Estado, j: number, custo: Custo, opc: any = {}) => {
  if (custo.agua) return planoAgua(e, j, custo, opc.excluir, opc.para, (c, excluir) => M.planoPagar(e, j, c, { ...opc, excluir }));
  const pl = M.planoMana(e, j, custo, opc); if (pl) return { ...pl, vidaDisp: 0 };
  const fir = (custo.p || []).filter((p: string) => /\/P$/.test(p)).length, teto = Math.min(vidaPhy(e, j), 2 * fir);
  for (let v = 2; v <= teto; v += 2) { const q = M.planoMana(e, j, custo, { ...opc, vidaDisp: v }); if (q) return { ...q, vidaDisp: v }; }
  return null;
};
M.pagarComVida = (e: Estado, j: number, custo: Custo, opc: any = {}) => {
  const pl = M.planoPagar(e, j, custo, opc); if (!pl) return false;
  for (const id of pl.improv || []) M.virarObj(e, e.objs[id]);      // dobrar água: viradas, já não servem de fonte
  return M.pagarComPlano(e, j, pl.custo || custo, { ...opc, vidaDisp: pl.vidaDisp });
};
