// src/mesa/analise-partida.ts — T09: análise da partida (como no xadrez). Refaz a partida do humano (semente +
// respostas) e, em cada decisão dele, testa as opções que ele tinha por Monte Carlo: o estado daquele momento é
// clonado e "determinizado" (o que ele não via é sorteado de novo: a ordem do grimório dele e, de cada oponente, mão
// e grimório juntos e redistribuídos com as mesmas contagens — nunca a ordem real nem a mão real dos outros); para cada
// opção, o resto da partida é jogado pelo agente do motor em todos os lugares. As mesmas amostras valem para todas as
// opções da decisão (números aleatórios comuns): a diferença entre elas é a da escolha, não a da sorte.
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
export interface ResultadoOpcao { rotulo: string; humano: boolean; ia: boolean; n: number; vitorias: number; pct: number; vidaMedia: number; rodadaMedia: number; vencDe: number[] }
export interface DecisaoAnalisada { n: number; t: number; tipo: string; ops: ResultadoOpcao[] }
export interface OpcoesAnalise { N?: number; maxOps?: number; semente?: number; prog?: (feitas: number, total: number) => void }

// ---------- 1. refazer a partida e guardar cada decisão do humano ----------
export function capturar(Ds: any[], seed: number, esc: any[], cfg: any): Captura[] {
  const eu = cfg.eu ?? 0, caps: Captura[] = [];
  let atk: Captura | null = null;
  novaSessao(Ds, seed, { ...cfg, humano: { k: eu, esc }, aoHumano: (e: any, p: any, k: number, n: number, rel: Relogio) => {
    if (p.tipo === 'atacar') {
      // a resposta da tela ("ataca com estas neste jogador") vira várias perguntas atacar no mesmo turno: guarda a sequência
      if (n >= 0) { atk = { e: M.clonar(e), k, n, rel: { ...rel }, tipo: 'ataque', t: e.turno.n, seq: [k] }; caps.push(atk); return; }
      if (atk && atk.t === e.turno.n) { atk.seq!.push(k); return; }
    }
    if (n < 0) return;                                              // automática (só mana, pilha toda sua): não é escolha
    caps.push({ e: M.clonar(e), k, n, rel: { ...rel }, tipo: p.tipo });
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

// ---------- 4. Monte Carlo ----------
export function analisarDecisao(c: Captura, cfg: any, opt: OpcoesAnalise, rnd: () => number): DecisaoAnalisada {
  const eu = cfg.eu ?? 0, N = opt.N ?? 20, T = cfg.T || 20, n = c.e.jogs.length;
  const ops = opcoesDe(c, eu, opt.maxOps ?? 6), ag: Agente = M.agenteBasico();
  const est = ops.map(() => ({ vit: 0, vida: 0, rod: 0, vencDe: new Array(n + 1).fill(0) }));   // vencDe[n] = ninguém
  for (let a = 0; a < N; a++) {
    const base = determinizar(M.clonar(c.e), eu, (rnd() * 4294967296) >>> 0);
    ops.forEach((o, x) => {
      const e = M.clonar(base);
      if (o.k != null) M.responder(e, o.k);
      const pol = o.pol ? o.pol() : null;
      const agente: Agente = pol ? (e2, p2) => { const k = pol(e2, p2); return k !== undefined ? k : ag(e2, p2); } : ag;
      const r = jogarAteOFim(e, agente, T, { ...c.rel });
      const s = est[x];
      if (r.venc === eu) s.vit++;
      s.vencDe[r.venc >= 0 ? r.venc : n]++;
      s.vida += e.jogs[eu].saiu ? 0 : e.jogs[eu].vida; s.rod += r.rodada;
    });
  }
  return { n: c.n, t: c.rel.rodada, tipo: c.tipo, ops: ops.map((o, x) => ({ rotulo: o.rotulo, humano: !!o.humano, ia: !!o.ia, n: N, vitorias: est[x].vit, pct: est[x].vit / N, vidaMedia: est[x].vida / N, rodadaMedia: est[x].rod / N, vencDe: est[x].vencDe })) };
}

/** a partida inteira: uma DecisaoAnalisada por resposta do humano (o ataque conta uma vez) */
export function analisarPartida(Ds: any[], seed: number, esc: any[], cfg: any, opt: OpcoesAnalise = {}): DecisaoAnalisada[] {
  const caps = capturar(Ds, seed, esc, cfg);
  const rnd = rngDe((opt.semente ?? seed ^ 0x51ED) >>> 0);
  const fora: DecisaoAnalisada[] = [];
  caps.forEach((c, i) => { fora.push(analisarDecisao(c, cfg, opt, rnd)); if (opt.prog) opt.prog(i + 1, caps.length); });
  return fora;
}

// ---------- 5. classificação (como no xadrez) e o motivo em português ----------
/** quanto a sua opção ficou abaixo da melhor, em pontos percentuais de vitória: até cada limiar, a classe dele.
 *  Os limiares estão só aqui (T09, FARSEER): boa < 3, imprecisão 3–8, erro 8–15, grave > 15. */
export const LIMIARES = { boa: 3, imprecisao: 8, erro: 15 } as const;
export type Classe = 'melhor' | 'boa' | 'imprecisao' | 'erro' | 'grave' | 'inconclusivo';
export const NOME_CLASSE: Record<Classe, string> = { melhor: 'Melhor jogada', boa: 'Boa', imprecisao: 'Imprecisão', erro: 'Erro', grave: 'Erro grave', inconclusivo: 'Inconclusivo' };
export interface Veredito { classe: Classe; perda: number; melhor: ResultadoOpcao; sua: ResultadoOpcao; motivo: string }

const pctTxt = (o: ResultadoOpcao) => `${Math.round(o.pct * 100)}%`;
/** a classe de uma perda em pp (perda ≤ 0: a sua foi a melhor) */
export function classeDaPerda(perda: number): Classe {
  if (perda <= 0) return 'melhor';
  if (perda < LIMIARES.boa) return 'boa';
  if (perda < LIMIARES.imprecisao) return 'imprecisao';
  if (perda <= LIMIARES.erro) return 'erro';
  return 'grave';
}

/** o veredito de uma decisão: compara a sua opção com a que mais venceu (empate em vitórias: a vida média desempata) */
export function classificar(d: DecisaoAnalisada): Veredito {
  const sua = d.ops.find(o => o.humano) || d.ops[0];
  const melhor = d.ops.reduce((a, b) => (b.pct > a.pct || (b.pct === a.pct && b.vidaMedia > a.vidaMedia + 1e-9) ? b : a), sua);
  const N = sua.n, ia = d.ops.find(o => o.ia && !o.humano);
  if (d.ops.length < 2) return { classe: 'inconclusivo', perda: 0, melhor, sua, motivo: 'Só havia uma jogada que contava aqui.' };
  if (d.ops.every(o => o.vitorias === sua.vitorias)) {
    const tudo = sua.vitorias === N ? 'você venceu em todas' : sua.vitorias === 0 ? 'você perdeu em todas' : `todas venceram ${pctTxt(sua)}`;
    return { classe: 'inconclusivo', perda: 0, melhor: sua, sua, motivo: `Nenhuma opção mudou o resultado nas ${N} partidas simuladas (${tudo}).` };
  }
  const perda = Math.round((melhor.pct - sua.pct) * 1000) / 10, classe = classeDaPerda(perda);
  let motivo: string;
  if (classe === 'melhor') motivo = `"${sua.rotulo}" foi a jogada que mais venceu: ${pctTxt(sua)} das ${N} partidas simuladas.`;
  else motivo = `"${melhor.rotulo}" venceu ${pctTxt(melhor)} das partidas simuladas; "${sua.rotulo}", ${pctTxt(sua)} (${perda.toLocaleString('pt-BR')} pontos a menos).`;
  if (ia && ia !== melhor && classe !== 'melhor') motivo += ` A IA jogaria "${ia.rotulo}" (${pctTxt(ia)}).`;
  else if (ia && ia === melhor && classe !== 'melhor') motivo += ' É o que a IA jogaria.';
  return { classe, perda: Math.max(0, perda), melhor, sua, motivo };
}
