// src/motor/pagar-simbolos.ts — a conta pura de "esta reserva paga estes símbolos?" (sem estado do jogo). O motor
// (M.pagarDaReserva) e a tela do pagamento à mão (src/mesa/pagamento.ts) usam a mesma, para a tela nunca dizer
// "paga" quando o motor diria que não.
export type ManaPura = Record<string, number>;
export interface Simbolos { cor: string[]; hib: string[][]; fir: string[]; dois: string[]; g: number; neve: number }
const CORES = ['W', 'U', 'B', 'R', 'G'];

// Retorna {resto, vida} ou null. vidaDisp = quanto de vida pode gastar em phyrexiano (0 = não).
// Ordem: símbolo exato → híbridos (testa as opções) → phyrexiano → 2/cor → genérico (gasta incolor primeiro,
// depois as cores do próprio custo e, por fim, uma a uma da cor que mais sobra).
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
    // phyrexiano: na cor quando há; se o genérico não fechar, os primeiros `emVida` vão para a vida e a cor paga o genérico
    // ({1}{U/P}{U/P} com duas Ilhas: Ilha no {1}, Ilha num {U/P}, 2 de vida no outro — Tekuthal, Dismember)
    for (let emVida = 0; emVida <= s.fir.length && vida + 2 * emVida <= vidaDisp; emVida++) { const p = fecha(r, vida, emVida); if (p) return p; }
    return null;
  };
  const fecha = (r: ManaPura, vida: number, emVida: number): { resto: ManaPura; vida: number } | null => {
    const q = { ...r }; let v = vida + 2 * emVida;
    for (const c of s.fir.slice(emVida)) { if (q[c] > 0) q[c]--; else if (v + 2 <= vidaDisp) v += 2; else return null; }
    let g = s.g;
    for (const c of s.dois) { if (q[c] > 0) q[c]--; else g += 2; }
    const gasta = (c: string, n: number) => { const t = Math.min(g, n, q[c] || 0); q[c] = (q[c] || 0) - t; g -= t; };
    // genérico: incolor primeiro; depois as cores do próprio custo (a mágica vermelha gasta o vermelho e deixa as outras
    // cores para as outras mágicas: Klauth R4 G2 paga {3}{R} e sobra GG); o que faltar, uma mana por vez da cor que mais
    // sobra (não zera uma cor só). Savage Ventmaw: R3 G3 paga {3}{R} e sobra GG para o {1}{G}; antes sobrava RR.
    // semGenerico (CR 106.6, Jegantha: "can't be spent to pay generic mana costs"): nW… = quanto daquela cor só paga símbolo
    // colorido. Os símbolos coloridos gastam essa parte primeiro; o que sobrar dela fica fora do genérico e volta no resto.
    const presa: ManaPura = {};
    for (const c of CORES) {
      const n = Math.min(reserva['n' + c] || 0, reserva[c] || 0); if (!n) continue;
      presa[c] = Math.max(0, n - ((reserva[c] || 0) - (q[c] || 0))); q[c] -= presa[c];
    }
    gasta('C', g); for (const c of new Set([...s.cor, ...s.fir, ...s.dois])) gasta(c, g);
    while (g > 0) { const c = CORES.reduce((m, x) => (q[x] || 0) > (q[m] || 0) ? x : m); if (!(q[c] > 0)) break; gasta(c, 1); }
    for (const c of CORES) if (presa[c] !== undefined) { q[c] += presa[c]; if (presa[c]) q['n' + c] = presa[c]; else delete q['n' + c]; }
    return g > 0 ? null : { resto: q, vida: v };
  };
  return resto(r, 0, 0);
}
