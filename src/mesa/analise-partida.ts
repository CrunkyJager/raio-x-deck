// src/mesa/analise-partida.ts — T09: análise da partida (como no xadrez). Refaz a partida do humano (semente +
// respostas) e, em cada decisão dele, testa as opções que ele tinha por Monte Carlo: o estado daquele momento é
// clonado e "determinizado" (o que ele não via é sorteado de novo: a ordem do grimório dele e, de cada oponente, mão
// e grimório juntos e redistribuídos com as mesmas contagens — nunca a ordem real nem a mão real dos outros); para cada
// opção, o resto da partida é jogado pelo agente do motor em todos os lugares. As mesmas amostras valem para todas as
// opções da decisão (números aleatórios comuns): a diferença entre elas é a da escolha, não a da sorte.
// Pedaço 3b (FARSEER): horizonte curto, como num motor de xadrez — depois da opção joga só H rodadas e dá uma nota à
// posição (avaliar, 0 a 1). Quem morre ou vence dentro do horizonte vale 0 ou 1 de verdade.
// O ataque é uma decisão só (T09, FARSEER): o plano do humano × o plano da IA × não atacar.
// Pedaço 4 (Felipe/FARSEER 02/12, atalhos a+b+c, meta 4–6 min analisando tudo): (a) decisão com uma opção só não
// simula, e a que dá a mesma nota em todas as amostras para cedo; (b) N adaptativo: começa com NMIN amostras e só vai
// até N enquanto a classe ainda pode mudar (intervalo de 2 erros-padrão da diferença pareada); (c) H=1 no fim da
// partida (rodada ≥ HFIM.desde), onde cada rodada custa mais. Inconclusivo = uma opção real ou notas empatadas dentro do ruído.
import { M } from '../motor/index';
import { novaSessao } from './arena';
import { jogarAteOFim, type Relogio } from './rodada';
import { rngDe } from './simulada';

type Agente = (e: any, p: any) => number;
/** responde por cima do agente enquanto quiser (undefined = o agente decide) */
type Politica = (e: any, p: any) => number | undefined;

/** o momento de uma decisão do humano: o estado antes da resposta, a resposta e o relógio */
export interface Captura { e: any; k: number; n: number; rel: Relogio; tipo: string; t?: number; seq?: number[]; passos?: any[] }
/** uma opção testada: k = resposta forçada na pergunta (null = só a política); pol = cria a política de uma amostra */
export interface Opcao { rotulo: string; de: 'humano' | 'ia' | 'outra'; k: number | null; pol?: () => Politica; humano?: boolean; ia?: boolean }
export interface ResultadoOpcao { rotulo: string; humano: boolean; ia: boolean; n: number; nota: number; vitorias: number; pct: number; vidaMedia: number; rodadaMedia: number; vencDe: number[] }
/** ruido = 2 erros-padrão (pontos de 0 a 100) da diferença pareada entre a maior e a menor nota; H = o horizonte usado */
export interface DecisaoAnalisada { n: number; t: number; tipo: string; ops: ResultadoOpcao[]; ruido?: number; H?: number; mana?: boolean }
export interface OpcoesAnalise { N?: number; H?: number; maxOps?: number; semente?: number; prog?: (feitas: number, total: number) => void;
  /** dentro de uma decisão: amostras feitas de N (a barra anda entre uma decisão e outra) */
  passo?: (feitas: number, N: number) => void;
  /** (b) amostras mínimas antes de poder parar (padrão NMIN); N é o máximo */
  Nmin?: number;
  /** (c) horizonte do fim da partida (padrão HFIM) */
  Hfim?: { desde: number; H: number } }
export const NMIN = 6;
/** (a) empate exato (mesma nota em cada amostra, em todas as opções) já para com estas amostras */
export const NIGUAL = 3;
/** (b) a partir daqui basta a classe ficar entre duas vizinhas (ex.: imprecisão ou erro) */
export const NVIZINHA = 12;
export const HFIM = { desde: 8, H: 1 } as const;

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
      const passo = passoAtk(e, p.ops[k]);
      if (n >= 0) { atk = { e: cloneLeve(e), k, n, rel: { ...rel }, tipo: 'ataque', t: e.turno.n, seq: [k], passos: [passo] }; caps.push(atk); return; }
      if (atk && atk.t === e.turno.n) { atk.seq!.push(k); atk.passos!.push(passo); return; }
    }
    if (n < 0) return;                                              // automática (só mana, pilha toda sua): não é escolha
    if (e.jogs[eu].saiu) return;                                    // FARSEER 02/12: depois que você sai, nada é analisado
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
/** um passo da declaração de ataque, já com nomes: {quem, alvo} ('todas' = o atalho da tela; null = pronto) */
function passoAtk(e: any, op: any) {
  if (!op || op.a === 'pronto') return null;
  const alvo = op.jog !== undefined ? e.jogs[op.jog].nome : op.o !== undefined && e.objs[op.o] ? e.objs[op.o].n : '?';
  return { quem: op.a === 'todos' ? 'todas' : e.objs[op.id] ? e.objs[op.id].n : '?', alvo };
}
/** "Atacar Oponente com Grizzly Bears e Llanowar Elves" (vários alvos separados por ";"); nenhum = "Não atacar" */
export function rotuloAtaque(passos: any[]): string {
  const por = new Map<string, string[]>();
  for (const x of passos) if (x) { if (!por.has(x.alvo)) por.set(x.alvo, []); por.get(x.alvo)!.push(x.quem === 'todas' ? 'todas as criaturas' : x.quem); }
  if (!por.size) return 'Não atacar';
  const lista = (v: string[]) => (v.length > 1 ? v.slice(0, -1).join(', ') + ' e ' + v[v.length - 1] : v[0]);
  return [...por].map(([alvo, v]) => `Atacar ${alvo} com ${lista(v)}`).join('; ');
}
/** o ataque que a IA declararia aqui (num clone: pergunta a pergunta até sair do 'atacar' deste turno) */
function ataqueDaIA(e0: any, eu: number): string {
  const e = cloneLeve(e0), ag = M.agenteBasico(), t = e.turno.n, passos: any[] = [];
  for (let i = 0; i < 60 && e.perg && !e.fim && e.perg.tipo === 'atacar' && e.perg.j === eu && e.turno.n === t; i++) {
    const k = ag(e, e.perg); passos.push(passoAtk(e, e.perg.ops[k])); M.responder(e, k);
  }
  return rotuloAtaque(passos);
}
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
    const seu = c.passos ? rotuloAtaque(c.passos) : 'O seu ataque', daIA = ataqueDaIA(e, eu);
    const ops: Opcao[] = [{ rotulo: seu, de: 'humano', k: null, humano: true, ia: daIA === seu, pol: () => { let i = 0; return (e2, p2) => (meu(e2, p2) && i < seq.length && seq[i] < p2.ops.length ? seq[i++] : undefined); } }];
    if (daIA !== seu) ops.push({ rotulo: daIA, de: 'ia', k: null, ia: true });
    if (p.ops.some((o: any) => o.a === 'pronto') && !ops.some(o => o.rotulo === 'Não atacar')) ops.push({ rotulo: 'Não atacar', de: 'outra', k: null, pol: () => (e2, p2) => { if (!meu(e2, p2)) return undefined; const k = p2.ops.findIndex((o: any) => o.a === 'pronto'); return k >= 0 ? k : undefined; } });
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
  // FARSEER 02/12: no seu turno, "Passar" é passar o turno: sem isto a IA, que joga o resto do turno, baixava o
  // terreno na 2ª fase principal e "Baixar terreno × Passar" empatava sempre (as duas acabavam no mesmo lugar)
  const t = e.turno.n, seuTurno = e.turno.ativo === eu;
  const passaTurno = () => (e2: any, p2: any) => {
    if (e2.turno.n !== t || p2.j !== eu || p2.tipo !== p.tipo) return undefined;
    const k = p2.ops.findIndex((o: any) => o.a === 'passar'); return k >= 0 ? k : undefined;
  };
  return ks.map(k => ({ rotulo: seuTurno && k === passar ? 'Passar o turno' : rotuloOp(e, p.ops[k]), de: k === c.k ? 'humano' : k === ia ? 'ia' : 'outra', k, humano: k === c.k, ia: k === ia,
    ...(seuTurno && k === passar ? { pol: passaTurno } : {}) }));
}

// ---------- 4. a nota da posição ----------
/** pesos da nota (pontos de "força"; a vida conta 1 por ponto). Próprios da Mesa: os pesos da análise do deck
 *  (src/analise/efeitos.ts) pedem a Analise inteira, e aqui só há o estado da partida. */
export const PESOS = { vida: 1, criatura: 1.5, evasao: 2, permanente: 1.5, mao: 2, terreno: 3, terrenosMax: 10, comandante: 6, danoCmd: 1.5, veneno: 3 } as const;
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
/** média e erro-padrão de uma lista */
function mediaEp(v: number[]) {
  const n = v.length, m = v.reduce((a, b) => a + b, 0) / n;
  return { m, ep: n > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1) / n) : Infinity };
}
/** a diferença pareada (amostra a amostra, mesmos números aleatórios) entre duas opções, em pontos de 0 a 100 */
const difPar = (va: number[], vb: number[]) => mediaEp(va.map((x, a) => (x - vb[a]) * 100));
const ORDEM: Classe[] = ['melhor', 'boa', 'imprecisao', 'erro', 'grave'];
/** (a)+(b): dá para parar? notas iguais em todas as amostras (desde NIGUAL), ou a classe da perda não muda dentro de
 *  2 erros-padrão (desde Nmin), ou muda só para a vizinha (desde NVIZINHA) */
function podeParar(vals: number[][], sua: number, feitas: number, Nmin: number): boolean {
  if (feitas >= Math.min(NIGUAL, Nmin) && vals.every(v => v.every((x, a) => x === vals[0][a]))) return true;
  if (feitas < Nmin) return false;
  let pior = -1, dm = -Infinity;
  vals.forEach((v, x) => { if (x === sua) return; const m = difPar(v, vals[sua]).m; if (m > dm) { dm = m; pior = x; } });
  const { m, ep } = difPar(vals[pior], vals[sua]);
  const salto = ORDEM.indexOf(classeDaPerda(Math.max(0, m + 2 * ep))) - ORDEM.indexOf(classeDaPerda(Math.max(0, m - 2 * ep)));
  return salto === 0 || (salto === 1 && feitas >= NVIZINHA);
}

export function analisarDecisao(c: Captura, cfg: any, opt: OpcoesAnalise, rnd: () => number): DecisaoAnalisada {
  const eu = cfg.eu ?? 0, N = opt.N ?? 20, T = cfg.T || 20, n = c.e.jogs.length, hf = opt.Hfim ?? HFIM;
  const H = c.rel.rodada >= hf.desde ? Math.min(hf.H, opt.H ?? 2) : opt.H ?? 2, Nmin = Math.min(N, opt.Nmin ?? NMIN);
  const ops = opcoesDe(c, eu, opt.maxOps ?? 6), ag: Agente = M.agenteBasico();
  const est = ops.map(() => ({ vals: [] as number[], vit: 0, vida: 0, rod: 0, vencDe: new Array(n + 1).fill(0) }));   // vencDe[n] = ninguém (ou não acabou)
  const sua = Math.max(0, ops.findIndex(o => o.humano));
  // (a) gerar mana não é decisão (o que conta é o que se faz com ela): não simula
  const mana = c.tipo !== 'ataque' && !!c.e.perg.ops[c.k] && MANA.has(c.e.perg.ops[c.k].a);
  let feitas = 0;
  if (ops.length >= 2 && !mana) for (let a = 0; a < N; a++) {                // (a) uma opção só: nada a comparar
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
      s.vals.push(avaliar(e, eu));
      s.vida += e.jogs[eu].saiu ? 0 : e.jogs[eu].vida; s.rod += r.rodada;
    });
    feitas = a + 1;
    if (opt.passo) opt.passo(feitas, N);
    if (podeParar(est.map(s => s.vals), sua, feitas, Nmin)) break;
  }
  const div = Math.max(1, feitas), media = (v: number[]) => v.reduce((a, b) => a + b, 0) / div;
  let ruido = 0;
  if (feitas > 0 && ops.length >= 2) {
    const ms = est.map(s => media(s.vals)), hi = ms.indexOf(Math.max(...ms)), lo = ms.indexOf(Math.min(...ms));
    const d = difPar(est[hi].vals, est[lo].vals); ruido = hi === lo || !isFinite(d.ep) ? 0 : Math.round(2 * d.ep * 10) / 10;
  }
  return { n: c.n, t: c.rel.rodada, tipo: c.tipo, H, ruido, ...(mana ? { mana } : {}), ops: ops.map((o, x) => ({ rotulo: o.rotulo, humano: !!o.humano, ia: !!o.ia, n: feitas, nota: media(est[x].vals), vitorias: est[x].vit, pct: est[x].vit / div, vidaMedia: est[x].vida / div, rodadaMedia: est[x].rod / div, vencDe: est[x].vencDe })) };
}

/** a partida inteira: uma DecisaoAnalisada por resposta do humano (o ataque conta uma vez) */
export function analisarPartida(Ds: any[], seed: number, esc: any[], cfg: any, opt: OpcoesAnalise = {}): DecisaoAnalisada[] {
  const caps = capturar(Ds, seed, esc, cfg);
  const rnd = rngDe((opt.semente ?? seed ^ 0x51ED) >>> 0);
  const fora: DecisaoAnalisada[] = [];
  caps.forEach((c, i) => { fora.push(analisarDecisao(c, cfg, opt, rnd)); if (opt.prog) opt.prog(i + 1, caps.length); });
  return fora;
}

// ---------- 5b. o pedido do Worker (pedaço 4) ----------
/** uma decisão pronta para a tela: os números de cada opção e o veredito (melhor = índice em ops) */
export interface DecisaoNaTela extends DecisaoAnalisada { classe: Classe; perda: number; motivo: string; melhor: number }
export interface AnaliseNaTela { decisoes: DecisaoNaTela[]; N: number; H: number; ms: number }
/** o que o Worker roda para 'analisar': a partida do humano (lugar 0) pela mesma mensagem do 'jogar'
 *  {Dv, Ops, seed, T, vida, nomes, esc} + {N, H, maxOps, Nmin}. Progresso: ('refazer', 0) e depois ('analise', 0..1),
 *  que anda a cada amostra (uma decisão leva segundos); no fim de cada decisão vem junto a DecisaoNaTela pronta. */
export function analisarParaTela(d: any, pg: (fase: string, p: number, decisao?: DecisaoNaTela) => void = () => {}): AnaliseNaTela {
  const t0 = Date.now(), N = d.N ?? 20, H = d.H ?? 2;
  const Ds = [d.Dv, ...d.Ops], cfg = { log: true, T: d.T || 20, vida: d.vida, nomes: d.nomes, eu: 0 };
  pg('refazer', 0);
  const caps = capturar(Ds, d.seed, d.esc || [], cfg);
  const rnd = rngDe((d.semente ?? d.seed ^ 0x51ED) >>> 0), total = Math.max(1, caps.length);
  pg('analise', 0);
  const decisoes = caps.map((c, i) => {
    const r = analisarDecisao(c, cfg, { N, H, maxOps: d.maxOps, Nmin: d.Nmin, passo: (a, n) => pg('analise', (i + a / n) / total) }, rnd);
    const v = classificar(r);
    const pronta = { ...r, classe: v.classe, perda: v.perda, motivo: v.motivo, melhor: r.ops.indexOf(v.melhor) };
    pg('analise', (i + 1) / total, pronta);                         // a nota sai assim que fica pronta (a tela vai mostrando)
    return pronta;
  });
  return { decisoes, N, H, ms: Date.now() - t0 };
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

/** abaixo disto (pontos) duas notas contam como iguais mesmo sem ruído medido */
export const EMPATE_MIN = 0.5;
const ptsTxt = (x: number) => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
/** o veredito de uma decisão: compara a nota média da sua opção com a da melhor (empate: a vida média desempata).
 *  Inconclusivo só com uma opção real ou com todas as notas empatadas dentro do ruído (e abaixo de LIMIARES.boa). */
export function classificar(d: DecisaoAnalisada): Veredito {
  const sua = d.ops.find(o => o.humano) || d.ops[0];
  const melhor = d.ops.reduce((a, b) => (b.nota > a.nota || (b.nota === a.nota && b.vidaMedia > a.vidaMedia + 1e-9) ? b : a), sua);
  const N = sua.n, ia = d.ops.find(o => o.ia && !o.humano);
  const voce = `Você jogou "${sua.rotulo}" (nota ${notaTxt(sua)}).`;
  const daIA = ia ? ` A IA jogaria "${ia.rotulo}"${ia === melhor ? '' : ` (nota ${notaTxt(ia)})`}.` : sua.ia ? ' A IA jogaria o mesmo.' : '';
  if (d.mana) return { classe: 'inconclusivo', perda: 0, melhor: sua, sua, motivo: `Você gerou mana ("${sua.rotulo}"): isso não conta como decisão; o que conta é o que você fez com ela.` };
  if (d.ops.length < 2 || !N) return { classe: 'inconclusivo', perda: 0, melhor: sua, sua, motivo: `Só havia uma jogada que contava aqui: "${sua.rotulo}".` };
  const notas = d.ops.map(o => o.nota * 100), espalho = Math.max(...notas) - Math.min(...notas);
  if (espalho < Math.max(EMPATE_MIN, d.ruido ?? 0) && espalho < LIMIARES.boa)
    return { classe: 'inconclusivo', perda: 0, melhor: sua, sua, motivo: `${voce} As ${d.ops.length} opções ficaram empatadas dentro do ruído das ${N} simulações (±${ptsTxt(Math.max(EMPATE_MIN, d.ruido ?? 0))} pontos).` };
  const perda = Math.round((melhor.nota - sua.nota) * 1000) / 10, classe = classeDaPerda(perda);
  const motivo = classe === 'melhor'
    ? `Você jogou "${sua.rotulo}" (nota ${notaTxt(sua)}), a melhor jogada (${N} simulações).` + daIA
    : `${voce} Melhor: "${melhor.rotulo}" (nota ${notaTxt(melhor)}, +${ptsTxt(perda)} pontos).` + (ia === melhor ? ' É o que a IA jogaria.' : daIA);
  return { classe, perda: Math.max(0, perda), melhor, sua, motivo };
}
