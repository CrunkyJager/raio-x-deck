// src/motor/ia/montecarlo.ts — T21 pedaço 4: Monte Carlo nas decisões grandes. Quando o passo à frente (politica.ts)
// deixa duas opções quase empatadas e uma delas é conjurar uma carta cara, sorteia AMOSTRAS mundos com o que a IA não vê
// (mãos dos outros e grimórios: determinizar, o mesmo da análise da partida, T09), joga cada opção com o básico até o
// fim do turno do próximo jogador e fica com a de maior nota média (pareada: as opções veem os mesmos mundos).
import type { ResultadoMC } from './motivo';
import { M, type Estado, type Pergunta } from '../nucleo';
import { avaliarIA } from './avaliar';
import { herdarFora } from '../estado/dados';

type Agente = (e: Estado, p: Pergunta) => number;
/** mundos sorteados por decisão; "quase empatadas" = nota a menos de PERTO; decisões com Monte Carlo por turno */
export const AMOSTRAS = 2, PERTO = 0.02, MAX_MC_TURNO = 1, MAX_PASSOS_MC = 1500;
/** tetos de segurança (tempo e memória): mesa maior que CAMPO_IA na partida = a IA não olha à frente, decide o básico;
 *  mesa maior que CAMPO_SIM num clone = a simulação para ali e avalia o que tem. Fichas que dobram (Krenko: 8 → 669 →
 *  2430 goblins) faziam cada olhada custar segundos e, nos clones, estourar a memória (sementes 7·193 e 7·338 do R1).
 *  Por tamanho e não por relógio: a mesma partida dá sempre a mesma escolha em qualquer máquina */
export const CAMPO_IA = 200, CAMPO_SIM = 400;
/** mesa maior que CAMPO_TETO na partida = o lugar com a IA não age mais por conta própria (passa a prioridade; combate
 *  e o resto seguem no básico). Krenko com Thornbite Staff (semente 5·158 da base): 13 goblins morrem, 13 desviradas,
 *  13 ativações em resposta e a mesa dobra 13 vezes (160 → 532 mil fichas, memória estourada). A partida já está
 *  decidida bem antes disso; o básico (a base antiga) não muda */
export const CAMPO_TETO = 2000;
/** custo mínimo (valor de mana) da carta conjurada para a decisão contar como grande. Era 3; com o passo à frente
 *  indo até o fim do turno (T21 ramp), R1 N=20 deu o mesmo Δ sem o Monte Carlo e ×2,9 em vez de ×3,5: ficou 5 */
export const VM_GRANDE = 5;

/** cópia para olhar à frente: sem o registro de lances e sem ouvinte (o ouvinte fica no WeakMap do original) */
export function clonarLeve(e: Estado): Estado {
  const log = e.log; e.log = [];
  try { const c = M.clonar(e); c.cfg = { ...c.cfg, log: false }; herdarFora(e, c); return c; } finally { e.log = log; }
}

/** sorteia de novo o que eu não vejo: a mão e o grimório de cada oponente (mesmas contagens) e a ordem do meu grimório */
export function determinizar(e: any, eu: number, semente: number) {
  e.rng = semente >>> 0;
  for (const J of e.jogs) {
    if (J.i === eu) { M.embaralhar(e, J.zonas.grimorio); continue; }
    const nm = J.zonas.mao.length, todos = M.embaralhar(e, [...J.zonas.mao, ...J.zonas.grimorio]);
    J.zonas.mao = todos.slice(0, nm); J.zonas.grimorio = todos.slice(nm);
    for (const id of J.zonas.mao) e.objs[id].zona = 'mao';
    for (const id of J.zonas.grimorio) e.objs[id].zona = 'grimorio';
  }
  e.rng = (semente ^ 0x9E3779B9) >>> 0;                             // a sorte do resto da partida também é a da amostra
  return e;
}

/** a decisão é grande? alguma das opções conjura uma carta de valor de mana ≥ VM_GRANDE */
export function ehGrande(e: Estado, p: Pergunta, ks: number[]): boolean {
  return ks.some(k => { const op = p.ops[k]; return op && op.a === 'conjurar' && (M.dadoDe(e, e.objs[op.id]).vm || 0) >= VM_GRANDE; });
}

/** com a opção já respondida em c, o básico joga até acabar o turno do próximo jogador; devolve a nota de eu */
export function rolar(c: Estado, eu: number, basico: Agente): number {
  const t = c.turno.n;
  for (let n = 0; c.perg && !c.fim && n < MAX_PASSOS_MC; n++) {
    if (c.turno.n > t + 1 || c.campo.length > CAMPO_SIM) break;
    M.responder(c, basico(c, c.perg));
  }
  return avaliarIA(c, eu);
}

/** semente do mundo a: tirada do estado (a mesma partida dá sempre a mesma escolha) sem mexer no sorteio dele */
const sementeDe = (e: Estado, a: number) => ((e.rng >>> 0) ^ Math.imul(a + 1, 0x9E3779B1) ^ Math.imul(e.turno.n + 1, 7919)) >>> 0;

/** compara ks nos mesmos AMOSTRAS mundos; kb (a do básico) leva a MARGEM de vantagem por mundo */
export function escolherMC(e: Estado, p: Pergunta, ks: number[], kb: number, basico: Agente, margem: number, saida?: ResultadoMC): number {
  const soma = ks.map(k => (k === kb ? margem * AMOSTRAS : 0));
  for (let a = 0; a < AMOSTRAS; a++) {
    const base = determinizar(clonarLeve(e), p.j, sementeDe(e, a));
    ks.forEach((k, x) => {
      const c = M.clonar(base);
      try { M.responder(c, k); soma[x] += rolar(c, p.j, basico); } catch { soma[x] = -Infinity; }
    });
  }
  let m = 0;
  soma.forEach((v, x) => { if (v > soma[m]) m = x; });
  if (saida) Object.assign(saida, { ks, mundos: AMOSTRAS, medias: soma.map((v, x) => (v - (ks[x] === kb ? margem * AMOSTRAS : 0)) / AMOSTRAS) });
  return ks[m];
}
