// src/mesa/analise-partida.ts — T09: análise da partida (como no xadrez). Refaz a partida do humano (semente +
// respostas) e, em cada decisão dele, testa as opções que ele tinha por Monte Carlo: o estado daquele momento é
// clonado e "determinizado" (o que ele não via é sorteado de novo: a ordem do grimório dele e, de cada oponente, mão
// e grimório juntos e redistribuídos com as mesmas contagens — nunca a ordem real nem a mão real dos outros); para cada
// opção, o resto da partida é jogado pelo agente do motor em todos os lugares. As mesmas amostras valem para todas as
// opções da decisão (números aleatórios comuns): a diferença entre elas é a da escolha, não a da sorte.
// Pedaço 3b (FARSEER): horizonte curto, como num motor de xadrez — depois da opção joga só H rodadas e dá uma nota à
// posição (avaliar, 0 a 1). Quem morre ou vence dentro do horizonte vale 0 ou 1 de verdade.
// O ataque é uma decisão só (T09, FARSEER): o plano do humano × o plano da IA × não atacar.
import { M } from '../motor/index';
import { novaSessao } from './arena';
import { jogarAteOFim, type Relogio } from './rodada';
import { rngDe } from './simulada';

type Agente = (e: any, p: any) => number;
/** responde por cima do agente enquanto quiser (undefined = o agente decide) */
type Politica = (e: any, p: any) => number | undefined;

/** o momento de uma decisão do humano: o estado antes da resposta, a resposta e o relógio */
export interface Captura { e: any; k: number; n: number; rel: Relogio; tipo: string; t?: number; seq?: number[] }
/** uma opção testada: k = resposta forçada na pergunta (null = só a política); pol = cria a política de uma amostra */
export interface Opcao { rotulo: string; de: 'humano' | 'ia' | 'outra'; k: number | null; pol?: () => Politica; humano?: boolean; ia?: boolean }
export interface ResultadoOpcao { rotulo: string; humano: boolean; ia: boolean; n: number; nota: number; vitorias: number; pct: number; vidaMedia: number; rodadaMedia: number; vencDe: number[] }
export interface DecisaoAnalisada { n: number; t: number; tipo: string; ops: ResultadoOpcao[] }
export interface OpcoesAnalise { N?: number; H?: number; maxOps?: number; semente?: number; prog?: (feitas: number, total: number) => void }

// ---------- 1. refazer a partida e guardar cada decisão do humano ----------
/** cópia para a análise: sem o registro de lances (não serve para jogar e pesa em cada clone) */
function cloneLeve(e: any) {
  const log = e.log; e.log = [];
  try { const c = M.clonar(e); c.cfg = { ...c.cfg, log: false }; return c; } finally { e.log = log; }
}
export function capturar(Ds: any[], seed: number, esc: any[], cfg: any): Captura[] {
  const eu = cfg.eu ?? 0, caps: Captura[] = [];
  let atk: Captura | null = null;
  novaSessao(Ds, seed, { ...cfg, humano: { k: eu, esc }, aoHumano: (e: any, p: any, k: number, n: number, rel: Relogio) => {
    if (p.tipo === 'atacar') {
      // a resposta da tela ("ataca com estas neste jogador") vira várias perguntas atacar no mesmo turno: guarda a sequência
      if (n >= 0) { atk = { e: cloneLeve(e), k, n, rel: { ...rel }, tipo: 'ataque', t: e.turno.n, seq: [k] }; caps.push(atk); return; }
      if (atk && atk.t === e.turno.n) { atk.seq!.push(k); return; }
    }
    if (n < 0) return;                                              // automática (só mana, pilha toda sua): não é escolha
    caps.push({ e: cloneLeve(e), k, n, rel: { ...rel }, tipo: p.tipo });
  } }).rodar();
  return caps;
}

// ---------- 2. o que o humano não via, sorteado de novo ----------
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

// ---------- 3. as opções de cada decisão ----------
const VERBO: Record<string, string> = { conjurar: 'Conjurar', terreno: 'Baixar', ativar: 'Ativar', passar: 'Passar', virarParaCima: 'Desvirar', suspender: 'Suspender', prever: 'Prever', tramar: 'Tramar', destrancar: 'Destrancar' };
export function rotuloOp(e: any, op: any): string {
  const ob = op.id !== undefined ? e.objs[op.id] : null, jog = op.jog !== undefined ? e.jogs[op.jog] : null;
  if (op.a === 'passar') return 'Passar';
  if (op.a === 'pronto') return 'Pronto';
  if (op.a === 'sim') return 'Sim'; if (op.a === 'nao') return 'Não';
  if (VERBO[op.a]) return `${VERBO[op.a]} ${ob ? ob.n : ''}`.trim();
  const alvo = jog ? jog.nome : op.o !== undefined && e.objs[op.o] ? e.objs[op.o].n : '';
  return [op.a, ob ? ob.n : '', alvo ? '→ ' + alvo : '', op.v !== undefined && typeof op.v !== 'object' ? String(op.v) : ''].filter(Boolean).join(' ');
}
const MANA = new Set(['mana', 'manaEsc']);
/** a ação que conta (mana não é decisão; cópias da mesma carta valem uma) */
const chaveOp = (e: any, op: any) => op.a + '|' + (op.id !== undefined ? e.objs[op.id].n : '') + '|' + JSON.stringify({ ...op, id: undefined });

export function opcoesDe(c: Captura, eu: number, maxOps: number): Opcao[] {
  const e = c.e, p = e.perg, ia = M.agenteBasico()(M.clonar(e), M.clonar(p));
  if (c.tipo === 'ataque') {
    const t = c.t, seq = c.seq!;
    const meu = (e2: any, p2: any) => p2.tipo === 'atacar' && p2.j === eu && e2.turno.n === t;
    const ops: Opcao[] = [{ rotulo: 'O seu ataque', de: 'humano', k: null, humano: true, pol: () => { let i = 0; return (e2, p2) => (meu(e2, p2) && i < seq.length && seq[i] < p2.ops.length ? seq[i++] : undefined); } }];
    ops.push({ rotulo: 'O ataque da IA', de: 'ia', k: null, ia: true });
    if (p.ops.some((o: any) => o.a === 'pronto')) ops.push({ rotulo: 'Não atacar', de: 'outra', k: null, pol: () => (e2, p2) => { if (!meu(e2, p2)) return undefined; const k = p2.ops.findIndex((o: any) => o.a === 'pronto'); return k >= 0 ? k : undefined; } });
    return ops;
  }
  const ks: number[] = [c.k];
  if (!ks.includes(ia)) ks.push(ia);
  const vistas = new Set(ks.map(k => chaveOp(e, p.ops[k])));
  const passar = p.ops.findIndex((o: any) => o.a === 'passar');
  const resto = p.ops.map((_: any, k: number) => k).filter((k: number) => k !== passar);
  for (const k of (passar >= 0 ? [passar, ...resto] : resto)) {
    if (ks.length >= maxOps) break;
    const op = p.ops[k], ch = chaveOp(e, op);
    if (MANA.has(op.a) || vistas.has(ch)) continue;
    vistas.add(ch); ks.push(k);
  }
  return ks.map(k => ({ rotulo: rotuloOp(e, p.ops[k]), de: k === c.k ? 'humano' : k === ia ? 'ia' : 'outra', k, humano: k === c.k, ia: k === ia }));
}

// ---------- 4. a nota da posição ----------
/** pesos da nota (pontos de "força"; a vida conta 1 por ponto). Próprios da Mesa: os pesos da análise do deck
 *  (src/analise/efeitos.ts) pedem a Analise inteira, e aqui só há o estado da partida. */
export const PESOS = { vida: 1, criatura: 1.5, evasao: 2, permanente: 1.5, mao: 2, terreno: 2, terrenosMax: 10, comandante: 6, danoCmd: 1.5, veneno: 3 } as const;
const EVASAO = ['voar', 'atropelar', 'ameaca'];
/** a força de um jogador vivo: vida, mesa, mão, terrenos, comandante na mesa; menos o dano de comandante e veneno */
export function forca(e: any, j: number): number {
  const J = e.jogs[j];
  let f = Math.max(0, J.vida) * PESOS.vida + J.zonas.mao.length * PESOS.mao, terrenos = 0;
  for (const id of e.campo) {
    const o = e.objs[id]; if (!o || o.ctrl !== j) continue;
    if (M.temTipo(e, o, 'Land')) { terrenos++; continue; }
    if (M.temTipo(e, o, 'Creature')) {
      f += (Math.max(0, M.poder(e, o)) + Math.max(0, M.resistencia(e, o)) / 2) * PESOS.criatura;
      if (EVASAO.some(k => M.temKw(e, o, k))) f += PESOS.evasao;
    } else f += Math.max(1, M.dadoDe(e, o).vm || 0) * PESOS.permanente;
    if (o.cmd) f += PESOS.comandante;
  }
  f += Math.min(terrenos, PESOS.terrenosMax) * PESOS.terreno;
  f -= Math.max(0, ...Object.values<number>(J.danoCmd || {})) * PESOS.danoCmd + (J.veneno || 0) * PESOS.veneno;
  return Math.max(0, f);
}
/** a nota da posição para o lugar eu, de 0 a 1: a minha força contra a média dos oponentes vivos (0,5 = parelho).
 *  Fim de jogo vale de verdade: venceu 1, saiu 0. */
export function avaliar(e: any, eu: number): number {
  if (e.fim && e.fim.vencedor != null) return e.fim.vencedor === eu ? 1 : 0;
  if (e.jogs[eu].saiu) return 0;
  const ops = e.jogs.filter((J: any) => J.i !== eu && !J.saiu);
  if (!ops.length) return 1;
  const minha = forca(e, eu), deles = ops.reduce((s: number, J: any) => s + forca(e, J.i), 0) / ops.length;
  return minha + deles > 0 ? minha / (minha + deles) : 0.5;
}

// ---------- 5. Monte Carlo ----------
export function analisarDecisao(c: Captura, cfg: any, opt: OpcoesAnalise, rnd: () => number): DecisaoAnalisada {
  const eu = cfg.eu ?? 0, N = opt.N ?? 20, T = cfg.T || 20, n = c.e.jogs.length, H = opt.H ?? 2;
  const ops = opcoesDe(c, eu, opt.maxOps ?? 6), ag: Agente = M.agenteBasico();
  const est = ops.map(() => ({ nota: 0, vit: 0, vida: 0, rod: 0, vencDe: new Array(n + 1).fill(0) }));   // vencDe[n] = ninguém (ou não acabou)
  for (let a = 0; a < N; a++) {
    const base = determinizar(M.clonar(c.e), eu, (rnd() * 4294967296) >>> 0);
    ops.forEach((o, x) => {
      const e = M.clonar(base);
      if (o.k != null) M.responder(e, o.k);
      const pol = o.pol ? o.pol() : null;
      const agente: Agente = pol ? (e2, p2) => { const k = pol(e2, p2); return k !== undefined ? k : ag(e2, p2); } : ag;
      const r = jogarAteOFim(e, agente, Math.min(T, c.rel.rodada + H), { ...c.rel });
      const s = est[x], acabou = !!(e.fim && e.fim.vencedor != null);
      if (acabou && r.venc === eu) s.vit++;
      s.vencDe[acabou && r.venc >= 0 ? r.venc : n]++;
      s.nota += avaliar(e, eu);
      s.vida += e.jogs[eu].saiu ? 0 : e.jogs[eu].vida; s.rod += r.rodada;
    });
  }
  return { n: c.n, t: c.rel.rodada, tipo: c.tipo, ops: ops.map((o, x) => ({ rotulo: o.rotulo, humano: !!o.humano, ia: !!o.ia, n: N, nota: est[x].nota / N, vitorias: est[x].vit, pct: est[x].vit / N, vidaMedia: est[x].vida / N, rodadaMedia: est[x].rod / N, vencDe: est[x].vencDe })) };
}

/** a partida inteira: uma DecisaoAnalisada por resposta do humano (o ataque conta uma vez) */
export function analisarPartida(Ds: any[], seed: number, esc: any[], cfg: any, opt: OpcoesAnalise = {}): DecisaoAnalisada[] {
  const caps = capturar(Ds, seed, esc, cfg);
  const rnd = rngDe((opt.semente ?? seed ^ 0x51ED) >>> 0);
  const fora: DecisaoAnalisada[] = [];
  caps.forEach((c, i) => { fora.push(analisarDecisao(c, cfg, opt, rnd)); if (opt.prog) opt.prog(i + 1, caps.length); });
  return fora;
}

// ---------- 6. classificação (como no xadrez) e o motivo em português ----------
/** quanto a nota da sua opção ficou abaixo da melhor, em pontos (nota de 0 a 100): até cada limiar, a classe dele.
 *  Os limiares estão só aqui (T09, FARSEER): boa < 3, imprecisão 3–8, erro 8–15, grave > 15. */
export const LIMIARES = { boa: 3, imprecisao: 8, erro: 15 } as const;
export type Classe = 'melhor' | 'boa' | 'imprecisao' | 'erro' | 'grave' | 'inconclusivo';
export const NOME_CLASSE: Record<Classe, string> = { melhor: 'Melhor jogada', boa: 'Boa', imprecisao: 'Imprecisão', erro: 'Erro', grave: 'Erro grave', inconclusivo: 'Inconclusivo' };
export interface Veredito { classe: Classe; perda: number; melhor: ResultadoOpcao; sua: ResultadoOpcao; motivo: string }

const notaTxt = (o: ResultadoOpcao) => String(Math.round(o.nota * 100));
/** a classe de uma perda em pp (perda ≤ 0: a sua foi a melhor) */
export function classeDaPerda(perda: number): Classe {
  if (perda <= 0) return 'melhor';
  if (perda < LIMIARES.boa) return 'boa';
  if (perda < LIMIARES.imprecisao) return 'imprecisao';
  if (perda <= LIMIARES.erro) return 'erro';
  return 'grave';
}

/** o veredito de uma decisão: compara a nota média da sua opção com a da melhor (empate: a vida média desempata) */
export function classificar(d: DecisaoAnalisada): Veredito {
  const sua = d.ops.find(o => o.humano) || d.ops[0];
  const melhor = d.ops.reduce((a, b) => (b.nota > a.nota || (b.nota === a.nota && b.vidaMedia > a.vidaMedia + 1e-9) ? b : a), sua);
  const N = sua.n, ia = d.ops.find(o => o.ia && !o.humano);
  if (d.ops.length < 2) return { classe: 'inconclusivo', perda: 0, melhor, sua, motivo: 'Só havia uma jogada que contava aqui.' };
  if (d.ops.every(o => o.nota === sua.nota)) {
    const tudo = sua.nota === 1 ? 'você venceu em todas' : sua.nota === 0 ? 'você perdeu em todas' : `nota ${notaTxt(sua)} em todas`;
    return { classe: 'inconclusivo', perda: 0, melhor: sua, sua, motivo: `Nenhuma opção mudou a posição nas ${N} simulações (${tudo}).` };
  }
  const perda = Math.round((melhor.nota - sua.nota) * 1000) / 10, classe = classeDaPerda(perda);
  let motivo: string;
  if (classe === 'melhor') motivo = `"${sua.rotulo}" foi a jogada que deixou a melhor posição: nota ${notaTxt(sua)} de 100 (média de ${N} simulações).`;
  else motivo = `"${melhor.rotulo}" deixava a posição com nota ${notaTxt(melhor)} de 100; "${sua.rotulo}", ${notaTxt(sua)} (${perda.toLocaleString('pt-BR')} pontos a menos).`;
  if (ia && ia !== melhor && classe !== 'melhor') motivo += ` A IA jogaria "${ia.rotulo}" (${notaTxt(ia)}).`;
  else if (ia && ia === melhor && classe !== 'melhor') motivo += ' É o que a IA jogaria.';
  return { classe, perda: Math.max(0, perda), melhor, sua, motivo };
}
