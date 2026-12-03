// src/motor/pagar-simbolos.ts — a conta pura de "esta reserva paga estes símbolos?" (sem estado do jogo). O motor
// (M.pagarDaReserva) e a tela do pagamento à mão (src/mesa/pagamento.ts) usam a mesma, para a tela nunca dizer
// "paga" quando o motor diria que não.
export type ManaPura = Record<string, number>;
export interface Simbolos { cor: string[]; hib: string[][]; fir: string[]; dois: string[]; g: number; neve: number }
const CORES = ['W', 'U', 'B', 'R', 'G'];

// Retorna {resto, vida} ou null. vidaDisp = quanto de vida pode gastar em phyrexiano (0 = não).
// Ordem: símbolo exato → híbridos (testa as opções) → phyrexiano → 2/cor → genérico (gasta incolor primeiro,
// depois a cor mais sobrando).
export function pagarSimbolos(reserva: ManaPura, s: Simbolos, vidaDisp = 0): { resto: ManaPura; vida: number } | null {
  if (s.neve) return null;                         // mana de neve: sem fonte modelada ainda
  const r: ManaPura = { ...reserva };
  for (const c of s.cor) { if (!(r[c] > 0)) return null; r[c]--; }
  const resto = (r: ManaPura, i: number, vida: number): { resto: ManaPura; vida: number } | null => {
    if (i < s.hib.length) {
      for (const c of s.hib[i]) {
        if (c === 'P') { if (vida + 2 <= vidaDisp) { const v = resto(r, i + 1, vida + 2); if (v) return v; } continue; }
        if (r[c] > 0) { r[c]--; const v = resto(r, i + 1, vida); if (v) return v; r[c]++; }
      }
      return null;
    }
    const q = { ...r }; let v = vida;
    for (const c of s.fir) { if (q[c] > 0) q[c]--; else if (v + 2 <= vidaDisp) v += 2; else return null; }
    let g = s.g;
    for (const c of s.dois) { if (q[c] > 0) q[c]--; else g += 2; }
    const ordem = ['C', ...CORES.slice().sort((a, b) => (q[b] || 0) - (q[a] || 0))];
    for (const c of ordem) { const t = Math.min(g, q[c] || 0); q[c] = (q[c] || 0) - t; g -= t; }
    return g > 0 ? null : { resto: q, vida: v };
  };
  return resto(r, 0, 0);
}
