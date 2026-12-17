// src/motor/pilha/pagar-vida.ts — custo de mana pago fora da conjuração com phyrexiano em vida (WRAITHSEER nuvem 17/12,
// família "phyrexiano fora da conjuração"; saiu de custos.ts pelo teto de tamanho).
import { M, type Custo, type Estado } from '../nucleo';
import { vidaPhy } from './custos';

// custo de mana pago FORA da conjuração (imposto de ataque/bloqueio 508.1d/509.1d, "a menos que pague" 118.12): o phyrexiano
// também sai em 2 de vida (107.4f). Prefere mana; só gasta a vida que falta, 2 por símbolo (Norn's Annex sem Planície).
// O plano volta com vidaDisp, para pagarComVida pagar exatamente esse plano.
M.planoPagar = (e: Estado, j: number, custo: Custo, opc: any = {}) => {
  const pl = M.planoMana(e, j, custo, opc); if (pl) return { ...pl, vidaDisp: 0 };
  const fir = (custo.p || []).filter((p: string) => /\/P$/.test(p)).length, teto = Math.min(vidaPhy(e, j), 2 * fir);
  for (let v = 2; v <= teto; v += 2) { const q = M.planoMana(e, j, custo, { ...opc, vidaDisp: v }); if (q) return { ...q, vidaDisp: v }; }
  return null;
};
M.pagarComVida = (e: Estado, j: number, custo: Custo, opc: any = {}) => {
  const pl = M.planoPagar(e, j, custo, opc); return !!pl && M.pagarComPlano(e, j, custo, { ...opc, vidaDisp: pl.vidaDisp });
};
