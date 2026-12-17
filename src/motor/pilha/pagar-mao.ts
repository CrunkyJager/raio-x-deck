// src/motor/pilha/pagar-mao.ts — o pagamento de mana escolhido à mão pelo humano (parte de pilha.ts; ver MAPA.md).
import { M, type Custo, type Estado, type Obj, type PlanoPago, type Responder } from '../nucleo';
import { plano } from './custos';
import { TETO_VIDA, vidaPhy } from './pagar-vida';

// Felipe 03/12 (reporte C5apEoo2Iic0mEQ4ZXLV): o humano escolhe à mão de quais fontes sai a mana, como no ataque.
// Uma pergunta por fonte marcada ('pagarMana'): ops = auto (o plano do motor), pronto (quando o que marcou + a reserva
// pagam), cancelar (volta atrás, CR 727) e cada pacote de cada fonte ainda livre. A sobra fica na reserva (106.4).
// Só para quem tem J.pagaAMao (a Mesa marca os humanos): a IA não ganha pergunta nenhuma.
export function pagarAMao(e: Estado, j: number, pl: PlanoPago | null, custo: Custo, x: number, excluir: number[], para: Obj | null,
  ask: Responder): PlanoPago | null {
  if (pl && pl.vida > 0) pl = escolherVidaFir(e, j, pl, custo, x, excluir, para, ask);
  if (!pl || !e.jogs[j].pagaAMao || pl.improv || pl.delve || !pl.passos.length) return pl;
  const fontes = M.fontesDeMana(e, j, { soVirar: true, para }).filter((f: any) => !excluir.includes(f.id));
  const R = M.reservaCom(e, j, para), vida = vidaPhy(e, j), esc: any[] = [];
  for (;;) {
    const r = { ...R };
    for (const p of esc) {
      const pac = fontes.find((f: any) => f.id === p.id && f.k === p.k).pacotes[p.escolha];
      for (const c in pac) r[c] = (r[c] || 0) + pac[c];
    }
    const paga = M.pagarDaReserva(r, custo, { x, vidaDisp: vida }), usados = new Set(esc.map(p => p.id));
    const livres = fontes.filter((f: any) => !usados.has(f.id));
    const ops: any[] = [{ a: 'auto' }, ...(paga ? [{ a: 'pronto' }] : []), { a: 'cancelar' },
      ...livres.flatMap((f: any) => f.pacotes.map((_: any, k: number) => ({ a: 'fonte', id: f.id, k: f.k, escolha: k })))];
    const plano = pl.passos.map(p => ({ id: p.id, k: p.k, escolha: p.escolha }));
    const op = ask(j, 'pagarMana', ops, { id: para ? para.id : undefined, custo, x, vida, plano, marcadas: esc.slice() });
    if (op.a === 'auto') return pl;
    if (op.a === 'cancelar') return null;
    if (op.a === 'pronto') return { passos: esc.map(p => ({ ...p, para })), resto: paga!.resto, vida: paga!.vida } as PlanoPago;
    esc.push({ id: op.id, k: op.k, escolha: op.escolha });
  }
}
// habilidade sem custo de mana: o plano vazio
export const semMana = () => ({ passos: [], vida: 0, resto: {} }) as unknown as PlanoPago;

// CR 107.4f/601.2g: cada phyrexiano é pago com a mana da cor OU com 2 de vida, à escolha de quem paga. O plano automático
// gasta a vida que dá (menos fontes viradas); quando dá para pagar com menos vida (terreno desvirado: Gut Shot com Mountain,
// Dismember com Pântanos), pergunta 'vidaFir' com cada total de vida possível, do menor ao maior (a 1ª = mana sempre que der).
function escolherVidaFir(e: Estado, j: number, pl: PlanoPago, custo: Custo, x: number, excluir: number[], para: Obj | null,
  ask: Responder): PlanoPago {
  const ops: { a: string; v: number }[] = [], planos: PlanoPago[] = [];
  for (let v = 0; v < pl.vida; v += 2) {
    TETO_VIDA.v = v;
    let q: PlanoPago | null = null;
    try { q = plano(e, j, custo, x, excluir, para || undefined); } finally { TETO_VIDA.v = -1; }
    if (q && !ops.some(o => o.v === (q!.vida || 0))) { ops.push({ a: 'vidaFir', v: q.vida || 0 }); planos.push(q); }
  }
  if (!ops.length) return pl;
  ops.push({ a: 'vidaFir', v: pl.vida }); planos.push(pl);
  const op = ask(j, 'vidaFir', ops, { id: para ? para.id : undefined, custo, x });
  return planos[Math.max(0, ops.findIndex(o => o.v === op.v))];
}
