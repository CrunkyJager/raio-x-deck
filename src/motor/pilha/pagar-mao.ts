// src/motor/pilha/pagar-mao.ts — o pagamento de mana escolhido à mão pelo humano (parte de pilha.ts; ver MAPA.md).
import { M, type Custo, type Estado, type Obj, type PlanoPago, type Responder } from '../nucleo';
import { vidaPhy } from './custos';

// Felipe 03/12 (reporte C5apEoo2Iic0mEQ4ZXLV): o humano escolhe à mão de quais fontes sai a mana, como no ataque.
// Uma pergunta por fonte marcada ('pagarMana'): ops = auto (o plano do motor), pronto (quando o que marcou + a reserva
// pagam), cancelar (volta atrás, CR 727) e cada pacote de cada fonte ainda livre. A sobra fica na reserva (106.4).
// Só para quem tem J.pagaAMao (a Mesa marca os humanos): a IA não ganha pergunta nenhuma.
export function pagarAMao(e: Estado, j: number, pl: PlanoPago | null, custo: Custo, x: number, excluir: number[], para: Obj | null,
  ask: Responder): PlanoPago | null {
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
