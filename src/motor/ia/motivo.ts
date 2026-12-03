// src/motor/ia/motivo.ts — T21 pedaço 5: o motivo em português de cada decisão da IA. A política (politica.ts) chama
// estas funções e o texto vai para o registro da partida com M.log(e, nome, 'pensa:', texto); o narrador da Mesa
// ignora o verbo 'pensa:' por enquanto (mostrar na tela fica para depois). Só monta o texto com cfg.log ligado.
import { M, type Estado, type Pergunta } from '../nucleo';

const VERBO: Record<string, string> = { conjurar: 'Conjurar', terreno: 'Baixar', ativar: 'Ativar', passar: 'Passar',
  virarParaCima: 'Desvirar', suspender: 'Suspender', prever: 'Prever', tramar: 'Tramar', destrancar: 'Destrancar' };
/** a opção em palavras ("Conjurar Fling", "Passar"); a análise da Mesa (analise-partida.ts) usa a mesma */
export function rotuloOp(e: any, op: any): string {
  const ob = op.id !== undefined ? e.objs[op.id] : null, jog = op.jog !== undefined ? e.jogs[op.jog] : null;
  if (op.a === 'passar') return 'Passar';
  if (op.a === 'pronto') return 'Pronto';
  if (op.a === 'sim') return 'Sim'; if (op.a === 'nao') return 'Não';
  const nomeDe = (id: number) => e.objs[id]?.n ?? '?', quem = jog ? jog.nome : op.o !== undefined ? nomeDe(op.o) : '';
  if (op.a === 'atacar') return `Atacar ${quem} com ${ob ? ob.n : '?'}`;
  if (op.a === 'todos') return `Atacar ${quem} com todas`;
  if (op.a === 'bloquear') return `Bloquear ${nomeDe(op.atk)} com ${ob ? ob.n : '?'}`;
  if (VERBO[op.a]) return `${VERBO[op.a]} ${ob ? ob.n : ''}`.trim();
  const alvo = jog ? jog.nome : op.o !== undefined && e.objs[op.o] ? e.objs[op.o].n : '';
  return [op.a, ob ? ob.n : '', alvo ? '→ ' + alvo : '', op.v !== undefined && typeof op.v !== 'object' ? String(op.v) : ''].filter(Boolean).join(' ');
}

/** nota de 0 a 1 em pontos com uma casa ("61,2") */
const pts = (v: number) => (v * 100).toFixed(1).replace('.', ',');
const sinal = (v: number) => (v >= 0 ? '+' : '−') + pts(Math.abs(v));

/** a nota que cada opção tirou no passo à frente (sem o bônus MARGEM da opção do básico) */
export type NotaOp = { k: number; v: number };
/** o que o Monte Carlo achou: a média de cada opção nos mundos sorteados */
export type ResultadoMC = { ks: number[]; medias: number[]; mundos: number };

export const logLigado = (e: Estado) => !!e.cfg.log;
export function registrar(e: Estado, j: number, texto: string) {
  M.log(e, e.jogs[j]?.nome ?? 'J' + (j + 1), 'pensa:', texto);
}

/** motivo da ação: k escolhida, kb a do básico, ord as notas do passo à frente em ordem (a melhor primeiro) */
export function motivoAcao(e: Estado, p: Pergunta, k: number, kb: number, ord: NotaOp[], mc?: ResultadoMC): string {
  const todas = ord, r = (x: number) => `"${rotuloOp(e, p.ops[x])}"`, nota = (x: number) => todas.find(o => o.k === x)?.v ?? NaN;
  // cópias da mesma carta (duas Forest na mão) contam como uma opção só
  const vistos = new Set<string>(); ord = ord.filter(o => { const t = rotuloOp(e, p.ops[o.k]); if (vistos.has(t)) return false; vistos.add(t); return true; });
  const n = ord.length;
  if (mc && ord.length >= 2) {
    const m = (x: number) => mc.medias[mc.ks.indexOf(x)];
    const outra = mc.ks.filter(x => x !== k).sort((a, b) => m(b) - m(a))[0];
    const troca = k === kb ? 'igual ao básico' : `em vez de ${r(kb)} (a do básico)`;
    return `${r(k)}, ${troca}: no passo à frente ${r(ord[0].k)} e ${r(ord[1].k)} ficaram quase empatadas (${pts(ord[0].v)} × ${pts(ord[1].v)}), `
      + `então joguei ${mc.mundos} mundos sorteados (mão dos outros e grimórios re-embaralhados) até o fim do próximo turno: `
      + `média ${pts(m(k))}` + (outra !== undefined ? ` contra ${pts(m(outra))} de ${r(outra)}` : '') + '.';
  }
  if (k !== kb && rotuloOp(e, p.ops[k]) !== rotuloOp(e, p.ops[kb])) {
    return `${r(k)} em vez de ${r(kb)} (a do básico): olhando um passo à frente, nota ${pts(nota(k))} contra ${pts(nota(kb))} `
      + `(${sinal(nota(k) - nota(kb))} pontos), a melhor de ${n} opções.`;
  }
  const seg = ord.find(o => o.k !== k && rotuloOp(e, p.ops[o.k]) !== rotuloOp(e, p.ops[k]));
  return `${r(k)}, igual ao básico: a melhor nota entre ${n} opções (${pts(nota(k))}`
    + (seg && isFinite(seg.v) ? `; a seguinte, ${r(seg.k)}, ${pts(seg.v)}` : '') + ').';
}

/** motivo do alvo, quando a IA troca o alvo do básico pelo objeto de oponente que mais pesa */
export function motivoAlvo(e: Estado, p: Pergunta, k: number, kb: number, peso: (id: number) => number): string {
  const a = p.ops[k].o, b = p.ops[kb].o, dono = (id: number) => e.jogs[e.objs[id].ctrl]?.nome ?? '';
  return `mirei ${e.objs[a].n} (de ${dono(a)}, pesa ${peso(a).toFixed(1).replace('.', ',')}) em vez de ${e.objs[b].n} `
    + `(de ${dono(b)}, pesa ${peso(b).toFixed(1).replace('.', ',')}): é a maior ameaça entre os alvos de oponente.`;
}
