// src/motor/ia/politica.ts — T21 pedaço 3: a política barata da IA, um passo à frente. Para a pergunta de ação no
// próprio turno: clona o estado, responde cada opção, deixa o básico jogar até a pilha esvaziar e a vez voltar (ou o
// passo mudar) e dá a nota (avaliarIA). A opção do básico só perde para outra que ganha por mais de MARGEM.
import { M, type Estado, type Pergunta } from '../nucleo';
import { avaliarIA } from './avaliar';
import { valorCarta } from './valor';
import { CAMPO_SIM, clonarLeve, ehGrande, escolherMC, MAX_MC_TURNO, PERTO } from './montecarlo';
import { logLigado, motivoAcao, motivoAlvo, registrar, type ResultadoMC } from './motivo';
export { clonarLeve };

type Agente = (e: Estado, p: Pergunta) => number;
/** quanto (na nota de 0 a 1) a opção precisa ganhar da do básico para trocar: abaixo disso é ruído da nota */
export const MARGEM = 0.004;
/** opções avaliadas por pergunta (a do básico sempre entra) e respostas do básico no clone, no máximo */
export const MAX_OPS = 8, MAX_PASSOS = 400;
/** ativações da mesma carta no turno que a IA ainda escolhe por conta própria (sem isso, uma habilidade que sempre
 *  "melhora" a nota vira laço sem fim; o básico tem o freio dele, 30, em agentes.ts) */
export const MAX_ATV = 10;

/** os passos do combate (506.1): no combate o passo à frente para quando ele acaba (soCombate) */
const PASSOS_COMBATE = new Set(['inicioCombate', 'atacantes', 'bloqueadores', 'dano', 'fimCombate']);
/** responde k num clone e joga com o básico até o fim do turno (o mesmo horizonte para toda opção: parar quando a vez
 *  volta deixava a última mágica do turno pagar a compra do oponente, que vem junto quando o turno passa sozinho) */
export function olharAFrente(e: Estado, p: Pergunta, k: number, basico: Agente, soCombate = false): number {
  const c = clonarLeve(e), t = c.turno.n;
  try {
    M.responder(c, k);
    for (let n = 0; c.perg && !c.fim && n < MAX_PASSOS; n++) {
      if (c.turno.n !== t || (soCombate && !PASSOS_COMBATE.has(c.turno.passo)) || c.campo.length > CAMPO_SIM) break;
      M.responder(c, basico(c, c.perg));
    }
  } catch { return -Infinity; }
  return avaliarIA(c, p.j);
}

/** quantas decisões já foram ao Monte Carlo no turno t e quantas olhadas já foram feitas (uma por agente: closure de agente.ts) */
export type MemoMC = { t: number; n: number; olh?: { t: number; n: number } };
/** olhadas à frente (uma por opção) por turno; acabou o orçamento, decide o básico. Limita o custo (R4 ≤ ×3) */
export const OLHADAS_TURNO = 12;

/** ação no próprio turno, na fase principal, com mais de uma opção de verdade. Passo à frente em cada opção; se as duas
 *  melhores ficam a menos de PERTO e a decisão é grande (montecarlo.ts), o Monte Carlo desempata (até MAX_MC_TURNO) */
export function decidirAcao(e: Estado, p: Pergunta, basico: Agente, memo?: MemoMC): number {
  const kb = basico(e, p);
  if (e.turno.ativo !== p.j || !/^principal/.test(e.turno.passo) || e.pilha.length) return kb;
  const atvs = e.turno.atvs || {};
  // "Passar" quando o básico quer agir não entra: até o fim do turno o básico faria a mesma jogada depois (empate), e
  // o horizonte não vê o turno dos outros, onde segurar a carta poderia valer
  // Terreno do básico: só outros terrenos (a mágica que viria antes volta como escolha logo depois, com o terreno já na
  // mesa). Pular terreno contra terreno de vez custou 6 pontos no R1 N=20
  const kbPassa = (p.ops[kb] as any)?.a === 'passar', kbTerreno = (p.ops[kb] as any)?.a === 'terreno';
  const cands = p.ops.map((op: any, i: number) => ({ op, i })).filter(({ op }) => op.a !== 'mana' && (kbPassa || op.a !== 'passar')
    && (!kbTerreno || op.a === 'terreno')
    && !(op.a === 'ativar' && (atvs[p.j + ':' + e.objs[op.id]?.n] || 0) >= MAX_ATV));
  if (cands.length < 2) return kb;
  // cópias da mesma carta (quatro Forest na mão) dão o mesmo futuro: olha uma só (a do básico, se for uma delas)
  const chave = (i: number) => { const op: any = p.ops[i], o = op.id !== undefined ? e.objs[op.id] : null;
    return op.a + ':' + (!o ? '' : o.zona === 'mao' ? o.n : '#' + op.id) + ':' + (op.k ?? ''); };   // no campo, cada objeto é um
  const vistas = new Set([chave(kb)]);
  const unicas = cands.map(x => x.i).filter((i: number) => {
    const c = chave(i); if (i === kb || vistas.has(c)) return false; vistas.add(c); return true; });
  if (!unicas.length) return kb;
  return escolherOlhando(e, p, basico, kb, [kb, ...unicas], memo);
}

/** passo à frente em cada opção de lista (kb, a do básico, primeiro; no máximo MAX_OPS); se as duas melhores ficam a menos
 *  de PERTO e a decisão é grande, o Monte Carlo desempata. Serve à ação (acima) e ao combate (combate.ts) */
export function escolherOlhando(e: Estado, p: Pergunta, basico: Agente, kb: number, todas: number[], memo?: MemoMC): number {
  const soCombate = p.tipo === 'atacar' || p.tipo === 'bloquear';
  let lista = todas.slice(0, MAX_OPS);
  if (memo) {
    const o = memo.olh || (memo.olh = { t: -1, n: 0 });
    if (o.t !== e.turno.n) { o.t = e.turno.n; o.n = 0; }
    lista = lista.slice(0, OLHADAS_TURNO - o.n);
    if (lista.length < 2) return kb;
    o.n += lista.length;
  }
  const notas = lista.map(i => olharAFrente(e, p, i, basico, soCombate) + (i === kb ? MARGEM : 0));
  const ord = lista.map((k, x) => ({ k, v: notas[x] })).sort((a, b) => b.v - a.v);
  // empate exato (sem a MARGEM) = o mesmo futuro (o básico joga a outra depois): não vale o Monte Carlo
  const empate = ord.length >= 2 && Math.abs(semMargem(ord, kb)[0].v - semMargem(ord, kb)[1].v) < 1e-9;
  if (memo && !empate && ord.length >= 2 && isFinite(ord[1].v) && ord[0].v - ord[1].v < PERTO) {
    if (memo.t !== e.turno.n) { memo.t = e.turno.n; memo.n = 0; }
    const ks = [...new Set([ord[0].k, ord[1].k, kb])];
    if (memo.n < MAX_MC_TURNO && ehGrande(e, p, ks)) {
      memo.n++;
      const mc = {} as ResultadoMC, k = escolherMC(e, p, ks, kb, basico, MARGEM, mc);
      if (logLigado(e)) registrar(e, p.j, motivoAcao(e, p, k, kb, semMargem(ord, kb), mc));
      return k;
    }
  }
  if (logLigado(e)) registrar(e, p.j, motivoAcao(e, p, ord[0].k, kb, semMargem(ord, kb)));
  return ord[0].k;
}
/** as notas como saíram do passo à frente (a do básico sem o bônus MARGEM), na mesma ordem */
const semMargem = (ord: { k: number; v: number }[], kb: number) => ord.map(o => ({ k: o.k, v: o.k === kb ? o.v - MARGEM : o.v }));

/** quanto um objeto pesa na força do dono (a mesma conta de forcaIA, só dele) */
export function pesoObjeto(e: Estado, id: number): number {
  const o = e.objs[id];
  if (!o || M.temTipo(e, o, 'Land')) return 1;
  let v = M.temTipo(e, o, 'Creature') ? (Math.max(0, M.poder(e, o)) + Math.max(0, M.resistencia(e, o)) / 2) * 1.5 : Math.max(1, M.dadoDe(e, o).vm || 0) * 1.5;
  if (['voar', 'atropelar', 'ameaca'].some(k => M.temKw(e, o, k))) v += 2;
  if (o.cmd) v += 6;
  return v + (o.ficha ? 0 : valorCarta(o.n) * 1.5);
}

/** alvo: quando o básico mira um objeto de oponente, troca pelo objeto de oponente que mais pesa (a maior ameaça) */
export function decidirAlvo(e: Estado, p: Pergunta, kb: number): number {
  const ob = p.ops[kb];
  if (!ob || ob.o === undefined || (p.ctx && (p.ctx.traz || p.ctx.dano || p.ctx.de < 0))) return kb;
  const x = e.objs[ob.o];
  if (!x || x.ctrl === p.j) return kb;
  let melhor = kb, mv = pesoObjeto(e, ob.o);
  p.ops.forEach((op: any, i: number) => {
    if (op.o === undefined) return;
    const y = e.objs[op.o];
    if (!y || y.ctrl === p.j) return;
    const v = pesoObjeto(e, op.o);
    if (v > mv) { mv = v; melhor = i; }
  });
  if (melhor !== kb && logLigado(e)) registrar(e, p.j, motivoAlvo(e, p, melhor, kb, id => pesoObjeto(e, id)));
  return melhor;
}

