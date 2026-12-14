// src/motor/pagar-simbolos.ts — a conta pura de "esta reserva paga estes símbolos?" (sem estado do jogo). O motor
// (M.pagarDaReserva) e a tela do pagamento à mão (src/mesa/pagamento.ts) usam a mesma, para a tela nunca dizer
// "paga" quando o motor diria que não.
export type ManaPura = Record<string, number>;
export interface Simbolos { cor: string[]; hib: string[][]; fir: string[]; dois: string[]; g: number; neve: number }
const CORES = ['W', 'U', 'B', 'R', 'G'];

// Retorna {resto, vida} ou null. vidaDisp = quanto de vida pode gastar em phyrexiano (0 = não).
// Ordem: símbolo exato → híbridos (testa as opções) → phyrexiano → 2/cor → genérico (gasta incolor primeiro,
// depois uma a uma da cor que mais sobra).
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
    const inc = Math.min(g, q.C || 0); q.C = (q.C || 0) - inc; g -= inc;
    // uma mana por vez, sempre da cor que mais sobra: o resto fica com o máximo de cores (Savage Ventmaw: R3 G3 paga
    // {3}{R} e sobra R1 G1 para o {1}{G}; tirar tudo de uma cor só deixava RR e a segunda mágica não saía)
    for (; g > 0; g--) { const c = CORES.reduce((m, x) => (q[x] || 0) > (q[m] || 0) ? x : m); if (!(q[c] > 0)) break; q[c]--; }
    return g > 0 ? null : { resto: q, vida: v };
  };
  return resto(r, 0, 0);
}
