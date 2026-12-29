// src/mesa/pagamento.ts — Felipe 03/12 (reporte C5apEoo2Iic0mEQ4ZXLV): a conta do pagamento à mão na tela "Você joga".
// A pergunta 'pagar' (src/mesa/perguntas.ts) traz o custo em símbolos, a reserva e as fontes livres; aqui a tela soma
// o que está marcado e diz se paga, o que falta e o que sobra, com a mesma conta do motor (motor/pagar-simbolos.ts).
import { pagarSimbolos, type ManaPura, type Simbolos } from '../motor/pagar-simbolos';

const TIPOS = ['W', 'U', 'B', 'R', 'G', 'C'];
export const somaM = (m: ManaPura) => TIPOS.reduce((t, c) => t + (m[c] || 0), 0);
export const fmtM = (m: ManaPura) => TIPOS.map(c => `{${c}}`.repeat(Math.max(0, m[c] || 0))).join('');

/** a mana que as chaves marcadas ('id:k:escolha') dão, mais a reserva */
function manaMarcada(q: any, sel: Set<any>): ManaPura {
  const r: ManaPura = { ...(q.reserva || {}) };
  for (const f of q.fontes) for (const p of f.pacs) if (sel.has(p.v)) for (const c in p.mana) r[c] = (r[c] || 0) + (p.mana[c] || 0);   // nW…: mana que não paga genérico (Jegantha)
  return r;
}
/** paga? e o texto do que falta / do que sobra para a reserva */
export function contaPagamento(q: any, sel: Set<any>) {
  const r = manaMarcada(q, sel), s: Simbolos = q.sim, pg = pagarSimbolos(r, s, q.vida || 0);
  if (pg) return { paga: true, txt: somaM(pg.resto) ? `paga · sobra ${fmtM(pg.resto)} na reserva` : 'paga certinho', vida: pg.vida };
  const precisa = s.g + s.cor.length + s.hib.length + s.dois.length + s.fir.length, tem = somaM(r);
  if (tem < precisa) return { paga: false, txt: `falta${precisa - tem > 1 ? 'm' : ''} ${precisa - tem} mana${precisa - tem > 1 ? 's' : ''}`, vida: 0 };
  const faltaCor = s.cor.filter(c => { if ((r[c] || 0) > 0) { r[c]--; return false; } return true; });
  return { paga: false, txt: faltaCor.length ? `falta a cor: ${faltaCor.map(c => `{${c}}`).join('')}` : 'as cores não fecham o custo', vida: 0 };
}
