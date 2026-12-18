// src/mesa/mesa.svelte.ts — T49 passo 5: estado e ações da Mesa simulada e da Mesa ao vivo (era o src/mesa/mesa-ui.js).
// As telas (src/telas/mesa/*.svelte) só desenham o que está em S e mandam ações acao({tipo, k}); quem fala com o
// motor (Worker src/mesa/worker.ts: torneio, trocas, variantes, partida, jogar) é este módulo.
// Textos, abas e comportamento iguais aos do mesa-ui.js (v0.81.0). Os dados grandes que vêm do Worker (resultados,
// quadros da partida, decks) ficam em $state.raw: não viram proxy (o deck volta para o Worker pelo postMessage).
import { tick } from 'svelte';
import { bancoRaiox, carregarCores, exemplos, oponentes } from '../dados/porta';
import { parseLista, modelo, monta } from './modelo';
import { faltasDoDeck, mandarFaltas, mandarPedidas, type Faltas } from './faltas';
import { textoEscolha, blocoEscolhas, listaDoModelo } from './escolhas';
import { respostaVale } from './resposta';
import { resumoDoFim, textoDesistiu, type Fim } from './fim';
import { ligarPasse, decidirPasse, avisoDoPasse, type ModoPasse } from './passe';
import { bancoProprio } from '../dados/cartas';
import { pagina, definirTeste } from '../pagina';
import type { DecisaoNaTela } from './analise-partida';
import { pedirPreviaAtaque } from './previa.svelte';

export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
export const pct = (x: number) => (100 * x).toFixed(1).replace('.', ',') + '%';
export const pts = (x: number) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(1).replace('.', ',');
export const fx = (x: number, d = 1) => (+x).toFixed(d).replace('.', ',');
const store = {
  get(k: string, d: any) { try { const v = localStorage.getItem('raiox:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k: string, v: any) { try { localStorage.setItem('raiox:' + k, JSON.stringify(v)); } catch (e) { /* sem localStorage */ } },
};

// ---------- preferências (localStorage 'raiox:*', as mesmas chaves de antes) ----------
const PREF_PAD = { formato: '4', n: 500, ops: null as string[] | null, amigos: [] as { nome: string; lista: string }[], vivoFmt: '4', vivoVida: 40, vivoOps: null as string[] | null, vivoTrocas: '0' as any, vivoReg: [] as string[], vivoPausa: false, jVel2: 'clique', vivoIA: '0', vivoOpIA: 'medio' };
type Pref = typeof PREF_PAD;
const carregaPref = (): Pref => Object.fromEntries(Object.entries(PREF_PAD).map(([k, d]) => [k, store.get(k, d)])) as Pref;

// ---------- dados: cartas no formato do motor ----------
// A linha de cada carta vem da base do Raio-X (o jogo usa o banco próprio; a linha só monta a reserva de quem está fora dele).
// o banco vem em pedaços por cor (T49 passo 3): a Mesa usa decks de todas as cores, então baixa todos antes de montar
let DB: any = null, F: Record<string, number> = {};
let CORES: Promise<void> | null = null;
/** antes de montar decks: as cartas de todas as cores (só na primeira vez que a Mesa joga) */
const pronto = () => Promise.all([CORES ??= carregarCores('WUBRG').then(() => { DB = bancoRaiox(); F = Object.fromEntries(DB.fields.map((f: string, i: number) => [f, i])); }).catch(e => { CORES = null; throw e; })]); // falhou: a próxima partida baixa de novo
function achar(nome: string): any[] | null {
  const k = pagina.raioX!.lookupName(nome); if (!k) return null;
  const e = DB && DB.cards[k]; if (!e) return null; const p = String(e[F.p] || '').split(' // ')[0];
  // a base do Raio-X não guarda a resistência: a força faz as vezes dela. Só pesa na reserva (criatura fora do banco
  // próprio; o motor joga a carta do banco/cartas, com o P/R certo). Nos decks da Mesa (10/12) era só o Sam, Loyal Attendant.
  return [k, e[F.m], e[F.v], e[F.t], p, p, e[F.o], e[F.ci], e[F.usd], false];
}
const limpo = (D: any) => ({ M: D.M, base: D.base, cmd: D.cmd, cmd2: D.cmd2 || null, nome: D.nome || '', cand: D.cand, vazio: D.vazio, extras: D.extras || [] });

// ---------- motor no Worker ----------
/** T64: Worker do motor já com o banco de cartas (vai por mensagem; o bundle do Worker não leva o banco) */
function novoMotor(): Worker {
  const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  w.postMessage({ tipo: 'banco', db: bancoProprio() });
  return w;
}
let WK: Worker | null = null, WID = 0; const WP = new Map<number, { res: (r: any) => void; rej: (e: Error) => void; prog?: (f: string, p: number, extra?: any) => void }>();
function roda(tipo: string, msg: any, prog?: (f: string, p: number, extra?: any) => void): Promise<any> {
  if (!WK) {
    WK = novoMotor();
    WK.onmessage = (e) => { const p = WP.get(e.data.id); if (!p) return; if (e.data.prog) { if (p.prog) p.prog(e.data.prog.fase, e.data.prog.p, e.data.prog); return; } WP.delete(e.data.id); e.data.erro ? p.rej(new Error(e.data.erro)) : p.res(e.data.r); };
    WK.onerror = (e) => { for (const [id, p] of WP) { p.rej(new Error(e.message || 'o motor parou')); WP.delete(id); } WK = null; };
  }
  const id = ++WID; return new Promise((res, rej) => { WP.set(id, { res, rej, prog }); WK!.postMessage(Object.assign({ id, tipo }, msg)); });
}
function para() { if (WK) { WK.terminate(); WK = null; } for (const [id, p] of WP) { p.rej(new Error('parado')); WP.delete(id); } }
// o motor novo diz carta a carta o que não joga (ou que veio da reserva, fora do banco): vira o selo ⓘ (m.lac)
const comLacs = (Ms: any[][], lacs: any) => (lacs ? Ms.map((M, k) => M.map((m, i) => ({ ...m, lac: (lacs[k] && lacs[k][i]) || null }))) : Ms);

// ---------- o estado que as telas desenham ----------
export type TelaEu = {
  n: number; Q: any; q: any; ev: any; fila: number; prev: any; antes: any; sel: Set<any>; /* ataque: índices das criaturas; pagar: chaves 'id:k:escolha' */ alvo: number | null; nEsc: number; rede: boolean;
  resumo: any[] | null; Ms: any[][]; cmdNome: string[]; eu: number; trava: boolean; espera?: string; passa?: ModoPasse; aviso?: string;   // passa: o passe automático ligado (passe.ts); aviso: o que de oponente vai resolver
};
/** T09 pedaço 5: a análise na tela. on = rodando; p = 0..1; decs = as notas que já saíram (na ordem da partida) */
type Analise = { on: boolean; p: number; fase: string; t0: number; decs: DecisaoNaTela[]; ms?: number; erro?: string; parado?: boolean };
type VMesa = { k: 'nada' } | { k: 'replay'; fim?: Fim } | { k: 'erro'; msg: string } | { k: 'aviso'; txt: string; mau?: boolean } | { k: 'sala'; url: string } | { k: 'eu'; T: TelaEu };
class Mesa {
  A = $state.raw<any>(null);
  ver = $state(0);                       // sobe quando algo de fora muda (trocas marcadas na aba Trocas)
  P = $state<Pref>(carregaPref());
  // Mesa simulada
  busy = $state(false); prog = $state.raw({ f: 0, label: '' }); erro = $state('');
  res = $state.raw<any>(null); rtrocas = $state.raw<any>(null); rterra = $state.raw<any>(null);
  // Mesa ao vivo
  goTxt = $state<string | null>(null); goOff = $state(false); euTxt = $state<string | null>(null); euOff = $state(false); jgOn = $state(false);
  vm = $state.raw<VMesa>({ k: 'nada' });
  jogo = $state.raw<any>(null); passo = $state(0); mostrado = $state.raw<any>(null); prev = $state.raw<any>(null);
  tocando = $state<'' | 'play' | 'cont'>(''); vel = $state(800);
  nomes = $state.raw<string[]>([]); jogoTrocas = $state(0); x1eu = $state(0); fundoV = $state(0);
  an = $state.raw<Analise | null>(null);   // T09: a análise da partida que acabou de ser jogada (Worker próprio)
  salva = $state.raw<{ t: number; n: number } | null>(null);   // Felipe 03/12: partida retomada do navegador (hora em que foi salva, nº de escolhas)
}
export const S = new Mesa();
// Felipe 03/12: o botão "Reportar problema" manda junto a mesa, o turno e as últimas linhas do registro da partida aberta
const linhaReg = (l: any) => (l.t != null ? `T${l.t} ` : '') + String(l.txt || '');
// Felipe 03/12 (reporte sem turno/registro): sem partida aberta, vai a última que acabou (ou de que você desistiu):
// as últimas 30 linhas e o turno final, marcada "partida encerrada"
type CtxMesa = { mesa: string; turno: number | null; registro: string[]; escolhas?: string[] };
let ULTIMA: CtxMesa | null = null;
const encerrada = (mesa: string, turno: number | null, log: any[]): CtxMesa =>
  ({ mesa: `${mesa} · partida encerrada${turno != null ? ' no turno ' + turno : ''}`, turno, registro: ['— partida encerrada —', ...log.slice(-30).map(linhaReg)] });
function guardaUltima(turno: number | null, log: any[]) { if (log && log.length) ULTIMA = { ...encerrada(S.nomes.join(' · ') + (JG && JG.msg && JG.msg.seed != null ? ` · semente ${JG.msg.seed}` : ''), turno, log), escolhas: escolhasDe(JG) }; }
/** reporte ULPY (16/12): as suas escolhas e o que refaz a partida vão no fim do registro do reporte (src/mesa/escolhas.ts) */
function escolhasDe(G: any): string[] {
  if (!G || !G.msg || !Array.isArray(G.esc)) return [];
  return blocoEscolhas({ txt: G.escTxt || [], esc: G.esc, seed: G.msg.seed, vida: G.msg.vida, ops: G.opIds || (G.msg.nomes || []).slice(1), deck: listaDoModelo(G.msg.Dv) });
}
pagina.contextoMesa = () => {
  // Edigar 11/12 ("vinham as mesmas cartas"): a semente vai no reporte para conferir se a partida era nova ou refeita
  const vm = S.vm, mesa = S.nomes.join(' · ') + (JG && JG.msg && JG.msg.seed != null ? ` · semente ${JG.msg.seed}` : '');
  if (vm.k === 'eu') { const T = vm.T, Q = T.q || T.Q, reg = ((T.q || (JG && JG.q) || {}).log || T.resumo || []).slice(-30).map(linhaReg);   // vendo os lances antes da pergunta: o registro da pergunta que vem
    if (reg.length || !ULTIMA) return { mesa, turno: Q ? Q.t ?? null : null, registro: reg, escolhas: escolhasDe(JG) }; }
  if (S.jogo && S.mostrado && S.jogo.log) {
    const fim = S.mostrado.t ?? null, ult = S.jogo.turno ?? fim;
    return { mesa: `${mesa} · partida encerrada no turno ${ult}${fim != null && fim !== ult ? ` (revendo o turno ${fim})` : ''}`, turno: fim, registro: S.jogo.log.slice(0, S.mostrado.log).slice(-30).map(linhaReg), escolhas: escolhasDe(S.jogo.partida) };
  }
  if (S.jogo && S.jogo.log && S.jogo.log.length) return { ...encerrada(mesa, S.jogo.turno ?? null, S.jogo.log), escolhas: escolhasDe(S.jogo.partida) };
  return ULTIMA || { mesa, turno: null, registro: [] };
};
function pref<K extends keyof Pref>(k: K, v: Pref[K]) { S.P[k] = v; store.set(k, v); }

// ---------- seu deck e os oponentes ----------
let EU: any = null; const OPC = new Map<string, any>();
/* o seu deck com as trocas marcadas na aba Trocas (sai → entra) */
export function trocasOn(): { out: string; inn: string; on: boolean }[] { void S.ver; return (pagina.raioX?.swaps?.() || []).filter((s: any) => s.on); }
function deckComTrocas() {
  const D = meuDeck(), M = D.M.slice(), base = D.base.slice(); let n = 0;
  for (const s of trocasOn()) {
    const iS = M.findIndex((m: any) => m.nome === s.out); const pos = iS < 0 ? -1 : base.indexOf(iS); if (pos < 0) continue;
    let iE = M.findIndex((m: any) => m.nome === s.inn);
    if (iE < 0) { const rec = achar(s.inn); if (!rec) continue; M.push(modelo(rec)); iE = M.length - 1; }
    base[pos] = iE; n++;
  }
  return { ...limpo(D), M, base, nome: 'Você (com ' + n + ' troca' + (n === 1 ? '' : 's') + ')' };
}
export const vivoComTrocas = () => String(S.P.vivoTrocas) === '1' && trocasOn().length > 0;
const deckVivo = () => (vivoComTrocas() ? deckComTrocas() : limpo(meuDeck()));
function meuDeck() {
  if (EU) return EU;
  const A = S.A;
  const itens: any[] = A.cmds.map((c: any) => ({ q: 1, nome: c.name, cmd: true }));
  const k: Record<string, number> = {}; A.cards.forEach((c: any) => (k[c.name] = (k[c.name] || 0) + 1));
  for (const [n, q] of Object.entries(k)) itens.push({ q, nome: n, cmd: false });
  const D = monta(itens, achar, A.cmds[0] ? A.cmds[0].name : null); D.nome = 'Você'; EU = D; return D;
}
type Op = { id: string; nome: string; lista: string; cmd: string | null; fonte: string; extra?: boolean; amigo?: boolean };
export function listaOps(): Op[] {
  const out: Op[] = [];
  for (const [n, l] of Object.entries(exemplos())) out.push({ id: 'ex:' + n, nome: n, lista: l, cmd: null, fonte: 'exemplo montado pelo Raio-X' });
  // T24: os 30 extras são montados pelo próprio Raio-X (id 'rx:'; os 'ed:' guardados de antes somem da escolha sozinhos)
  for (const [n, l] of Object.entries(oponentes())) if (!out.some(o => o.nome === n)) out.push({ id: 'rx:' + n, nome: n, lista: l, cmd: null, fonte: 'deck montado pelo Raio-X', extra: true });
  for (const a of S.P.amigos) out.push({ id: 'am:' + a.nome, nome: a.nome, lista: a.lista, cmd: null, fonte: 'deck de amigo', amigo: true });
  return out;
}
function opDe(o: Op) {
  if (OPC.has(o.id)) return OPC.get(o.id);
  const D = monta(parseLista(o.lista), achar, o.cmd); D.nome = o.nome; const L = limpo(D); OPC.set(o.id, L); return L;
}
const meuCmd = () => (S.A && S.A.cmds[0] ? S.A.cmds[0].name : '');
export function selecionados() {
  // T24: escolha salva com os decks do EDHREC ('ed:Nome') passa para o deck do Raio-X do mesmo comandante ('rx:Nome')
  const all = listaOps(); const sel = S.P.ops && S.P.ops.map((id: string) => (id.startsWith('ed:') ? 'rx:' + id.slice(3) : id));
  // por padrão, os decks de sempre menos o que tem o mesmo comandante que o seu (os 30 montados pelo Raio-X ficam desmarcados)
  return all.filter(o => (sel ? sel.includes(o.id) : !o.extra && o.nome !== meuCmd()));
}
/** os oponentes da Mesa ao vivo: os escolhidos (se servem para o formato) ou os primeiros marcados na simulada */
export function vivoSel() {
  const nO = S.P.vivoFmt === '1' ? 1 : 3, esc0 = S.P.vivoOps;
  return (esc0 && esc0.length === nO) ? esc0 : selecionados().slice(0, nO).map(o => o.id);
}

// ---------- Mesa simulada ----------
const nOp = () => (S.P.formato === '1' ? 1 : 3);
function opsEscolhidos() { const s = selecionados(); if (!s.length) throw new Error('Marque pelo menos um oponente.'); return s.map(opDe); }
const progr = (f: number, label: string) => { S.prog = { f, label }; };
async function guard(fn: () => Promise<void>) {
  if (S.busy || !S.A) return; S.busy = true; S.erro = ''; progr(0, '');
  try { await pronto(); await fn(); }
  catch (e: any) { if (e.message !== 'parado') { console.error(e); S.erro = String(e.message).slice(0, 300); } }
  S.busy = false;
}
async function jogar() {
  const Dv = limpo(meuDeck()), Ops = opsEscolhidos(), N = +S.P.n;
  progr(0, 'Jogando partidas');
  const r = await roda('torneio', { Dv, Ops, N, seed: 20261118, nOp: nOp() }, (fase, p) => progr(p, `${fase}: ${Math.round(p * N)} de ${N}`));
  S.res = { r, N, nOp: nOp(), M: Dv.M };
}
async function testarTrocas() {
  const sw = (pagina.raioX!.swaps() || []).filter((s: any) => s.on);
  if (!sw.length) throw new Error('Nenhuma troca marcada na aba Trocas.');
  const D = meuDeck();
  const pares: { sai: number; entra: number; nomeS: string; nomeE: string }[] = [];
  for (const s of sw) {
    const iS = D.M.findIndex((m: any) => m.nome === s.out); if (iS < 0 || !D.base.includes(iS)) continue;
    let iE = D.M.findIndex((m: any) => m.nome === s.inn);
    if (iE < 0) { const rec = achar(s.inn); if (!rec) continue; D.M.push(modelo(rec)); iE = D.M.length - 1; }
    pares.push({ sai: iS, entra: iE, nomeS: s.out, nomeE: s.inn });
  }
  // mínimo de 500 partidas para o resultado valer; o banco de 30 (banco_mesa.py) baixa com raiox:trocasMin (motor novo ~2,7 partidas/s no CI)
  const Ops = opsEscolhidos(), N = Math.max(+(localStorage.getItem('raiox:trocasMin') ?? 500), +S.P.n);
  progr(0, 'Testando trocas');
  const r = await roda('trocas', { Dv: limpo(D), Ops, pares, N, seed: +(localStorage.getItem('raiox:semente') ?? 20261119),   // banco de 30 no CI: fatias de um deck longo com sementes diferentes
     nOp: nOp(), soTodas: localStorage.getItem('raiox:soTodas') === '1' }, (fase, p) => progr(p, `${fase}: ${Math.round(100 * p)}%`));
  S.rtrocas = { r, N };
  // a tela Trocas desenha os gráficos com este resultado (vale para este deck e estas trocas)
  definirTeste({ deck: S.A, N, nOp: nOp(), base: r.base, todas: r.todas, pares: r.pares.map((t: any) => ({ out: t.nomeS, inn: t.nomeE, d: t.d, se: t.se, ok: t.ok, wr: t.wr, cSai: t.cSai, cEntra: t.cEntra })), testadas: pares.map(p => p.nomeS + '→' + p.nomeE) });
  document.dispatchEvent(new CustomEvent('raiox:teste'));
  if (pagina.volta === 'trocas') { pagina.volta = null; setTimeout(() => { location.hash = 'trocas'; }, 400); }
}
// ---------- terrenos pela fórmula do Karsten: pura × ajustada × lista atual (19/11/2026) ----------
const BASICO: Record<string, string> = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' };
function idxDe(D: any, nome: string) { let i = D.M.findIndex((m: any) => m.nome === nome); if (i < 0) { const rec = achar(nome); if (!rec) return -1; D.M.push(modelo(rec)); i = D.M.length - 1; } return i; }
// mais terrenos: saem as mágicas mais caras (não o comandante) e entram básicos da cor mais pedida;
// menos terrenos: saem básicos da cor que mais sobra e entram ramp/compra baratos da lista de apoio do motor
function variaTerrenos(D: any, alvo: number) {
  const A = S.A, b: number[] = D.base.slice(), M = D.M, ci = D.cmd ? D.cmd.i : -1, L = b.filter(i => M[i].land).length, mud: { sai: string; entra: string }[] = [];
  const cores = ([...A.ident] as string[]).filter(x => BASICO[x]);
  const pips = cores.map(x => [x, (A.pips && A.pips[x]) || 1] as [string, number]);
  const cont: Record<string, number> = {}; for (const i of b) { const n = M[i].nome; for (const x of cores) if (n === BASICO[x]) cont[x] = (cont[x] || 0) + 1; }
  if (alvo > L) {
    const caras = b.map((i, p) => [i, p]).filter(([i]) => !M[i].land && i !== ci).sort((x, y) => (M[y[0]].cmc || 0) - (M[x[0]].cmc || 0));
    for (let k = 0; k < alvo - L && k < caras.length; k++) {
      const x = cores.length ? pips.map(([c, q]) => [c, q / ((cont[c] || 0) + 1)] as [string, number]).sort((a, z) => z[1] - a[1])[0][0] : null;
      const ib = idxDe(D, x ? BASICO[x] : 'Wastes'); if (ib < 0) break;
      mud.push({ sai: M[caras[k][0]].nome, entra: M[ib].nome }); b[caras[k][1]] = ib; if (x) cont[x] = (cont[x] || 0) + 1;
    }
  } else if (alvo < L) {
    const naLista = new Set(b);
    const apoio = ((D.cand || []) as number[]).filter(i => !naLista.has(i) && !M[i].land).sort((x, y) => ((M[x].cmc || 0) <= 2 && (M[x].mana || M[x].ramp || M[x].dr) ? 0 : 1) - ((M[y].cmc || 0) <= 2 && (M[y].mana || M[y].ramp || M[y].dr) ? 0 : 1) || (M[x].cmc || 0) - (M[y].cmc || 0));
    for (let k = 0; k < L - alvo && k < apoio.length; k++) {
      const x = cores.length ? pips.map(([c, q]) => [c, (cont[c] || 0) / q] as [string, number]).sort((a, z) => z[1] - a[1])[0][0] : null;
      let p = x ? b.findIndex(i => M[i].nome === BASICO[x]) : -1;
      if (p < 0) p = b.findIndex(i => M[i].land && /Basic/.test(M[i].tl));
      if (p < 0) break;
      mud.push({ sai: M[b[p]].nome, entra: M[apoio[k]].nome }); b[p] = apoio[k]; if (x) cont[x]--;
    }
  }
  return { base: b, mud, L };
}
async function testarTerrenos() {
  const A = S.A, Fm = A.terrF; if (!Fm) throw new Error('Sem a conta de terrenos para este deck.');
  const D = meuDeck(), L = D.base.filter((i: number) => D.M[i].land).length;
  const alvos: [string, number][] = [['Fórmula pura', Math.round(Fm.pura)], ['Com os ajustes', Math.round(Fm.ajust)], ['Decks médios do EDHREC', Math.round(Fm.edh)]];
  const vs: any[] = alvos.map(([nome, alvo]) => ({ nome, alvo, ...variaTerrenos(D, alvo) }));
  const rodar = vs.filter(v => v.mud.length);
  const Ops = opsEscolhidos(), N = Math.max(500, +S.P.n);
  progr(0, 'Comparando terrenos');
  const r = rodar.length ? await roda('variantes', { Dv: limpo(D), Ops, bases: rodar.map(v => v.base), N, seed: 20261120, nOp: nOp() }, (fase, p) => progr(p, `${fase}: ${Math.round(100 * p)}%`)) : null;
  rodar.forEach((v, k) => (v.r = r.out[k]));
  S.rterra = { N, L, vs, base: r ? r.base : null, deck: A };
}
function addAmigo(nome: string, lista: string): string {
  if (!nome || !lista) return 'Dê um nome e cole a lista.';
  const D = monta(parseLista(lista), achar, null);
  if (D.base.length < 40) return 'Reconheci poucas cartas nessa lista. Confira os nomes.';
  pref('amigos', [...S.P.amigos.filter(a => a.nome !== nome), { nome, lista }]);
  const sel = S.P.ops; if (sel) pref('ops', [...sel, 'am:' + nome]);
  return '';
}

// ---------- Mesa ao vivo: registro, pausa, imagens ----------
export const TP: Record<string, string> = { gatilho: '⚡', efeito: '✧', camada: '▲', habil: '⚙', turno: '⟳', terreno: '◆', magia: '✦', remo: '✕', wipe: '☄', resp: '⟲', ataque: '⚔', bloqueio: '⛨', dano: '♥', morte: '☠', compra: '+', tutor: '⌕', combo: '∞', fim: '★', pensa: '❝', masm: '▣', ajuste: '✎' };
export const TPN: Record<string, string> = { gatilho: 'Gatilho', efeito: 'Efeito', camada: 'Camadas (P/R e habilidades)', habil: 'Habilidade', turno: 'Novo turno', terreno: 'Terreno', magia: 'Mágica', remo: 'Remoção', wipe: 'Limpa-mesa', resp: 'Resposta', ataque: 'Ataque', bloqueio: 'Bloqueio', dano: 'Dano', morte: 'Morte', compra: 'Compra', tutor: 'Busca', combo: 'Combo', fim: 'Fim de jogo', pensa: 'A IA pensa', masm: 'Masmorra', ajuste: 'Ajuste manual' };
// T22 parte 2 (Felipe 25/11): filtro do registro por tipo (vários juntos; nenhum = todos) e pausa opcional em gatilho/efeito
export const REG: [string, string][] = [['gatilho', '⚡ gatilho'], ['efeito', '✧ efeito'], ['camada', '▲ camada'], ['habil', '⚙ habilidade'], ['pensa', '❝ IA pensa']];
const PARA_EM = new Set(['gatilho', 'efeito']);
export const regFiltro = () => { const f = S.P.vivoReg; return Array.isArray(f) ? f.filter(t => REG.some(r => r[0] === t)) : []; };
export const regMostra = (tp: string) => { const f = regFiltro(); return !f.length || f.includes(tp); };
export const paraAqui = (ev: any) => S.P.vivoPausa === true && !!ev && PARA_EM.has(ev.tp);
export const JVEL: Record<string, number> = { clique: 0, lento: 3500, normal: 2200, rapido: 900 };
export const JVN: Record<string, string> = { clique: 'passo a passo', lento: 'lento', normal: 'normal', rapido: 'rápido' };
export const jVel = () => { const v = S.P.jVel2; return v in JVEL ? v : 'clique'; };
// imagens do Scryfall: o carregador em lote e o cache ficam no analise.ts (um só para a página)
export const imgDe = (n: string): string[] | null => { const IMGS = pagina.raioX!.imgCache; return IMGS.get(n) || IMGS.get(String(n).split(' // ')[0]) || null; };
const buscaImagens = (nomes: string[]) => pagina.raioX!.imgsDe(nomes.filter(n => n && !/\(carta vazia\)|não achada/.test(n)));
export const meuLugar = () => (JG && JG.eu !== undefined ? JG.eu : S.x1eu);
/** texto do lance com o nome de quem jogou em negrito (HTML já escapado) */
export function txtLance(ev: any, quem: string, eu: number) {
  if (ev.tp === 'turno') return `Vez de <b>${esc(quem)}</b>`;
  const nm = ev.k === eu ? 'Você' : S.nomes[ev.k] || '';
  return nm && ev.txt.startsWith(nm) ? `<b>${esc(nm)}</b>${esc(ev.txt.slice(nm.length))}` : esc(ev.txt);
}
// fundo de cada lugar (Felipe 26/11): o jogador escolhe a imagem; fica só neste navegador (localStorage)
const FUNDO_K = (k: number) => 'raiox_fundo_' + k;
export function fundoDe(k: number) { void S.fundoV; try { return localStorage.getItem(FUNDO_K(k)) || ''; } catch (_) { return ''; } }
function escolheFundo(k: number) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = () => { const f = inp.files && inp.files[0]; if (!f) return;
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = () => { const L = 1400, r = Math.min(1, L / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = Math.round(img.width * r); cv.height = Math.round(img.height * r); cv.getContext('2d')!.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      try { localStorage.setItem(FUNDO_K(k), cv.toDataURL('image/jpeg', .8)); } catch (_) { alert('Não coube no navegador: tente uma imagem menor.'); }
      redesenha(); };
    img.src = url; };
  inp.click();
}
const redesenha = () => { S.fundoV++; if (JG && JG.q) desenhaEu(); };
/** carta ampliada (mesmo visual de ampliar do resto do site) */
export function zoomCarta(src: string, alt?: string | null) {
  // reporte WmMo (16/12): "⚑ Reportar esta carta" abre a caixa de reporte já marcada com o nome (Reportar.svelte, ouvir)
  const z = document.createElement('div'); z.className = 'zoom'; z.innerHTML = `<div class="zoom-box solo">${alt ? '<button class="btn small rep-bt zoom-rep">⚑ Reportar esta carta</button>' : ''}<button class="btn small zoom-x">Fechar ✕</button><div class="zoom-img"><img src="${esc(src)}" alt="${esc(alt || '')}"></div></div>`;
  z.onclick = (e) => { z.remove(); if ((e.target as HTMLElement).closest('.zoom-rep')) window.dispatchEvent(new CustomEvent('raiox:reportar', { detail: { carta: alt } })); };
  document.body.appendChild(z);
}

// ---------- Mesa ao vivo: uma partida para rever lance a lance ----------
let TIMER: ReturnType<typeof setTimeout> | null = null;
function parar() { if (TIMER) { clearTimeout(TIMER); TIMER = null; } S.tocando = ''; }
function vaiPara(i: number) {
  const q = S.jogo.quadros; const p = Math.max(0, Math.min(q.length - 1, i));
  S.prev = S.mostrado; S.passo = p; S.mostrado = q[p];
}
function abreJogo(jogo: any, passo: number, fim?: Fim) {
  guardaUltima(jogo.turno ?? null, jogo.log || []);
  if (jogo !== S.jogo) pararAnalise(true);
  parar(); S.vel = 800; S.jogo = jogo; S.mostrado = null; S.prev = null; S.vm = { k: 'replay', fim }; vaiPara(passo);
}
function rodar() {
  S.tocando = 'play';
  const passo = () => {
    if (S.passo >= S.jogo.quadros.length - 1) { parar(); return; }
    vaiPara(S.passo + 1); const e = S.jogo.log[S.jogo.quadros[S.passo].log - 1];
    if (paraAqui(e)) { parar(); S.tocando = 'cont'; return; }   // pausa em ⚡/✧
    const v = S.vel;
    TIMER = setTimeout(passo, e && /turno|combo|wipe|morte|fim|ataque/.test(e.tp) ? v * 1.7 : v);
  };
  TIMER = setTimeout(passo, 10);
}
function irPara(v: string | number) {
  parar(); const q = S.jogo.quadros, turnoDe = (i: number) => q[i].t, P = S.passo;
  if (typeof v === 'number') vaiPara(v);
  else if (v === 'ini') vaiPara(0); else if (v === 'fim') vaiPara(q.length - 1);
  else if (v === 'ant') vaiPara(P - 1); else if (v === 'prox') vaiPara(P + 1);
  else if (v === 'pt') { const t = turnoDe(P); let i = P; while (i < q.length - 1 && turnoDe(i) <= t) i++; vaiPara(i); }
  else if (v === 'vt') { const t = turnoDe(P); let i = P; while (i > 0 && turnoDe(i) >= t) i--; const t2 = turnoDe(i); while (i > 0 && turnoDe(i - 1) === t2) i--; vaiPara(i); }
}
function opsVivo() {
  const ops = listaOps(), ids = vivoSel(); pref('vivoOps', ids);
  const Ops = ids.map(id => opDe(ops.find(o => o.id === id)!));
  S.nomes = [meuCmd(), ...ids.map(id => ops.find(o => o.id === id)!.nome)];
  return { Ops, nomes: ['Você', ...ids.map(id => ops.find(o => o.id === id)!.nome)] };
}
/** T21 pedaço 6: quem joga cada lugar da Mesa ao vivo. Os oponentes são a IA nova por padrão (vivoOpIA, 'Robô básico' volta
 *  ao de antes); o lugar 0 segue a escolha "Quem joga o seu deck" (no "Jogar você mesmo" é você, e o agente dele não é usado) */
export const nivelOps = () => (['facil', 'medio', 'dificil'].includes(S.P.vivoOpIA) ? S.P.vivoOpIA : S.P.vivoOpIA === '0' ? 'facil' : 'medio');   // '0'/'1' = preferência antiga
const agentesVivo = (nOps: number, eu: string) => [eu, ...Array(nOps).fill(nivelOps())];
const cmdNomes = (Ds: any[], Ms: any[][]) => Ms.map((M, k) => { const D = Ds[k]; return D.cmd ? (M[D.cmd.i].frente || M[D.cmd.i].nome) : ''; });
const espera6s = (p: Promise<any>) => Promise.race([p, new Promise(r => setTimeout(r, 6000))]);
async function jogaPartida() {
  await pronto(); JG = null; S.jgOn = false; pararAnalise(true);
  const { Ops, nomes } = opsVivo();
  S.goOff = true; S.goTxt = 'Embaralhando…';
  try {
    const seed = (Math.random() * 4294967296) >>> 0;
    const Dv = deckVivo(); S.jogoTrocas = vivoComTrocas() ? trocasOn().length : 0;
    const Ms = [Dv.M, ...Ops.map((o: any) => o.M)];
    // T21: 'IA nova' joga o seu deck (lugar 0) e diz o que pensa no registro; pedaço 6: os oponentes são a IA por padrão
    const agentes = agentesVivo(Ops.length, S.P.vivoIA === '1' ? 'ia' : 'basico');
    const jogo = roda('partida', { Dv, Ops, seed, T: 20, vida: +S.P.vivoVida, nomes, agentes });
    S.goTxt = 'Buscando as cartas…';
    const imgs = buscaImagens(Ms.flatMap(M => M.map((m: any) => m.nome)));
    const J = await jogo; J.Ms = comLacs(Ms, J.lacs); J.cmdNome = cmdNomes([Dv, ...Ops], Ms);
    await espera6s(imgs);
    abreJogo(J, 0);
    await tick(); document.querySelector('#v-mesa')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e: any) { S.vm = { k: 'erro', msg: String(e.message).slice(0, 300) }; }
  S.goOff = false; S.goTxt = 'Jogar outra partida';
}

// ---------- T09 pedaço 5: análise da partida (Worker próprio: leva minutos e o resto do site segue usável) ----------
/** a análise é a do lugar 0 com a mesma mensagem do 'jogar': o X1 (o convidado joga no lugar 1) fica de fora */
export const podeAnalisar = () => { const P = S.jogo && S.jogo.partida; return !!(P && !P.rede && P.eu === 0 && P.esc.length); };
let AW: Worker | null = null;
function analisar() {
  if (!podeAnalisar()) return;
  pararAnalise(true);
  const P = S.jogo.partida, jogo = S.jogo, t0 = Date.now();
  S.an = { on: true, p: 0, fase: 'refazer', t0, decs: [] };
  const w = AW = novoMotor();
  const vale = () => AW === w && S.jogo === jogo;
  w.onmessage = (e) => {
    if (!vale()) return; const d = e.data, a = S.an!;
    if (d.prog) { S.an = { ...a, p: d.prog.p, fase: d.prog.fase, decs: d.prog.decisao ? [...a.decs, d.prog.decisao] : a.decs }; return; }
    w.terminate(); AW = null;
    S.an = d.erro ? { ...a, on: false, erro: String(d.erro).slice(0, 300) } : { ...a, on: false, p: 1, decs: d.r.decisoes, ms: d.r.ms };
  };
  w.onerror = (e) => { if (!vale()) return; w.terminate(); AW = null; S.an = { ...S.an!, on: false, erro: e.message || 'o motor parou' }; };
  w.postMessage({ id: 1, tipo: 'analisar', ...P.msg, esc: P.esc, N: 20, H: 2 });
}
/** parar = terminar o Worker (as notas que já saíram ficam na tela); limpa = some com a análise (outra partida) */
function pararAnalise(limpa = false) {
  if (AW) { AW.terminate(); AW = null; if (S.an) S.an = { ...S.an, on: false, parado: true }; }
  if (limpa) S.an = null;
}
/** o replay vai até o quadro da pergunta daquela decisão (registro do motor) */
function irDecisao(n: number) {
  const r = S.jogo && S.jogo.decisoes ? S.jogo.decisoes.find((x: any) => x.n === n) : null;
  if (r && r.q >= 0) { irPara(r.q); document.getElementById('v-bar')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
}

// ---------- T27: você joga (o motor pergunta, a tela responde e o motor refaz a partida do zero com a mesma semente) ----------
let JG: any = null;
// Felipe 03/12 ("quando recarrega a página tudo some, inclusive a batalha"): a partida é a semente + as suas escolhas
// (JG.msg + JG.esc), então guardar isso a cada decisão basta: ao abrir a página o motor refaz tudo até a mesma pergunta
// (como o Desfazer). Só neste navegador (localStorage); o X1 não (depende do amigo do outro lado).
const SALVA_K = 'raiox:partidaSalva';
function salvaPartida(G: any = JG) {
  if (!G || G.rede) return;
  try { localStorage.setItem(SALVA_K, JSON.stringify({ v: 1, t: Date.now(), msg: G.msg, esc: G.esc, escTxt: G.escTxt || [], opIds: G.opIds, Ms: G.Ms, cmdNome: G.cmdNome, nomes: S.nomes, trocas: S.jogoTrocas })); }
  catch (_) { /* sem espaço ou sem localStorage: segue sem salvar */ }
}
function lePartida(): any { try { const v = JSON.parse(localStorage.getItem(SALVA_K) || 'null'); return v && v.v === 1 && v.msg && Array.isArray(v.esc) ? v : null; } catch (_) { return null; } }
function apagaPartida() { try { localStorage.removeItem(SALVA_K); } catch (_) { /* nada */ } S.salva = null; }
/** ao abrir a página: se há partida salva, refaz até a pergunta onde ela parou */
async function retomaPartida() {
  const sv = lePartida(); if (!sv) return;
  await pronto(); parar(); pararAnalise(true); S.jogo = null; S.x1eu = 0; X1 = null;
  S.nomes = sv.nomes || []; S.jogoTrocas = sv.trocas || 0; S.salva = { t: sv.t, n: sv.esc.length };
  JG = { msg: sv.msg, esc: sv.esc, escTxt: sv.escTxt || [], opIds: sv.opIds, Ms: sv.Ms, cmdNome: sv.cmdNome, q: null, visto: 1e9, sel: new Set(), alvo: null };
  S.jgOn = true; S.vm = { k: 'nada' };
  await espera6s(buscaImagens(JG.Ms.flatMap((M: any[]) => M.map((m: any) => m.nome))));
  avancaEu();
}
let retomou = false;
let X1: any = null;
function telaEu(Q: any, o: { q?: any; ev?: any; fila?: number; espera?: string; aviso?: string }): void {
  const G = JG, prev = G.ultQ && G.ultQ !== Q ? G.ultQ : null; G.ultQ = Q;
  // o outro lado de quem virou (Ultra Magnus convertido): a imagem vem do Scryfall na hora e a tela redesenha
  const viradas = Q ? Q.j.flatMap((p: any) => p.perm.filter((x: any) => x.vira && !imgDe(x.n)).map((x: any) => x.n)) : [];
  if (viradas.length) buscaImagens(viradas).then(() => { if (JG === G && S.vm.k === 'eu' && S.vm.T.Q === Q) S.vm = { k: 'eu', T: { ...S.vm.T, n: (G.n = (G.n || 0) + 1) } }; });
  S.vm = { k: 'eu', T: { n: (G.n = (G.n || 0) + 1), Q, q: o.q || null, ev: o.ev || null, fila: o.fila || 0, prev, antes: G.antes, sel: new Set(G.sel), alvo: G.alvo, nEsc: G.esc.length, rede: !!G.rede, resumo: G.resumo || null, Ms: G.Ms, cmdNome: G.cmdNome, eu: meuLugar(), trava: false, espera: o.espera, passa: G.passaAte ? G.passaAte.modo : undefined, aviso: o.aviso } };
}
function desenhaEu() { telaEu(JG.q.quadro, { q: JG.q }); }
/** prévia do combate: o Worker joga o ataque marcado numa cópia do estado (previa.svelte.ts) */
function previaAtk() { if (JG && JG.q && JG.q.tipo === 'ataque') pedirPreviaAtaque(roda, JG.q, JG.alvo, [...JG.sel].map((j: number) => JG.q.ops[j].v)); }
async function jogaEu() {
  await pronto(); parar(); pararAnalise(true); S.jogo = null; S.x1eu = 0; X1 = null;
  const { Ops, nomes } = opsVivo();
  const Dv = deckVivo(); S.jogoTrocas = vivoComTrocas() ? trocasOn().length : 0;
  const Ms = [Dv.M, ...Ops.map((o: any) => o.M)];
  apagaPartida();
  JG = { msg: { Dv, Ops, seed: (Math.random() * 4294967296) >>> 0, T: 20, vida: +S.P.vivoVida, nomes, pagaAMao: true, espera: true, agentes: agentesVivo(Ops.length, 'basico') }, esc: [], escTxt: [], opIds: vivoSel(), Ms, cmdNome: cmdNomes([Dv, ...Ops], Ms), q: null, visto: 0, sel: new Set(), alvo: null };
  S.jgOn = true; S.vm = { k: 'nada' };
  S.euOff = true; S.euTxt = 'Buscando as cartas…';
  await espera6s(buscaImagens(Ms.flatMap(M => M.map((m: any) => m.nome))));
  S.euOff = false; S.euTxt = null;
  avancaEu();
}
async function avancaEu() {
  if (!JG) return;
  let r;
  try { r = await roda('jogar', Object.assign({}, JG.msg, { esc: JG.esc, desde: JG.visto })); }
  catch (e: any) { S.vm = { k: 'erro', msg: String(e.message).slice(0, 300) }; JG = null; S.jgOn = false; return; }
  if (!JG) return;
  const lacsN = r.perg ? r.perg.lacs : r.fim && r.fim.lacs; if (lacsN && !JG.lacs) { JG.lacs = 1; JG.Ms = comLacs(JG.Ms, lacsN); }
  if (r.perg) {
    const q = r.perg; JG.q = q; JG.sel = new Set(q.tipo === 'pagar' ? q.plano : []); JG.alvo = q.alvos ? q.alvos[0].v : null;
    // os lances novos (sobretudo dos oponentes) aparecem um por vez antes da pergunta
    // compras dos oponentes ficam de fora (ruído); a sua aparece, senão parece que o turno passou sem comprar
    const ps = (q.passos || []).filter((p: any) => p.ev && (p.ev.tp !== 'compra' || p.ev.k === JG!.eu));
    if (q.nq) JG.visto = q.nq;
    if (ps.length) { JG.resumo = ps.map((p: any) => p.ev); await mostraPassos(ps); }
    if (!JG || JG.q !== q) return;
    if (JG.rede && q.j !== JG.eu) {                                   // T47: a pergunta é do amigo; espera a escolha dele chegar
      JG.q = null; telaEu(q.quadro, { espera: `Vez de ${S.nomes[q.j] || 'seu amigo'}… esperando a escolha dele.` }); return;
    }
    if (JG.passaAte && q.tipo === 'lanca' && await passaSozinho(q)) return;
    desenhaEu(); rolaMesa(); JG.antes = contaPerm(q.quadro); salvaPartida(); return;
  }
  // acabou: vira a Mesa ao vivo normal, para rever a partida inteira lance a lance
  const G = JG; JG = null; S.jgOn = false;
  const J = r.fim; J.Ms = G.Ms; J.cmdNome = G.cmdNome;
  const eu = G.eu !== undefined ? G.eu : S.x1eu;
  if (G.eu !== undefined) S.x1eu = G.eu;
  J.partida = { msg: G.msg, esc: G.esc.slice(), escTxt: (G.escTxt || []).slice(), opIds: G.opIds, eu, rede: !!G.rede };   // T09: o bastante para refazer a partida e analisar (semente + respostas)
  if (!G.rede) salvaPartida(G);   // a partida que acabou também volta depois de recarregar (como replay)
  abreJogo(J, J.quadros.length - 1, resumoDoFim(J, eu, S.nomes));   // janela de fim: quem, quando e como (fim.ts)
}
// reporte L9VK (16/12) e 17/12: "Passar até o meu turno" / "Passar até algo novo acontecer" (passe.ts) passam sozinhos só a
// prioridade de lançar/deixar resolver; desligam no começo do seu turno. Com mágica/gatilho de oponente na pilha, a tela
// mostra o aviso um instante antes de passar (o jogador tem que ver o que resolve). true = passou (ou a tela mudou).
const AVISO_MS = 1600;
async function passaSozinho(q: any): Promise<boolean> {
  const eu = meuLugar();
  if (decidirPasse(JG.passaAte, q, eu) === 'para') { JG.passaAte = null; return false; }
  const aviso = avisoDoPasse(q, eu, S.nomes);
  if (aviso) {
    telaEu(q.quadro, { q, aviso });
    await new Promise(res => { JG.acorda = res; setTimeout(res, AVISO_MS); });
    if (!JG || JG.q !== q) return true;                                  // respondeu durante o aviso
    if (!JG.passaAte) { desenhaEu(); return true; }                     // "Parar de passar" durante o aviso
  }
  responde(-1); return true;
}
function ligaPasse(modo: ModoPasse) {
  if (!JG || !JG.q || JG.q.tipo !== 'lanca') return;
  JG.passaAte = ligarPasse(modo, JG.q, meuLugar());
  responde(-1);
}
async function mostraPassos(ps: any[]) {
  const q = JG.q; JG.pula = false;
  for (let j = 0; j < ps.length; j++) {
    if (!JG || JG.q !== q || JG.pula) return;
    const { Q, ev } = ps[j];
    telaEu(Q, { ev, fila: ps.length - j - 1 });
    const ms = JVEL[jVel()] || (JG.passaAte ? 700 : 0), tm = paraAqui(ev) && !JG.passaAte ? 0 : ev.tp === 'turno' ? Math.max(ms, 1200) : ms;   // passando sozinho: não espera clique   // pausa em ⚡/✧: espera o clique
    await new Promise(res => { JG.acorda = res; if (tm) setTimeout(res, tm); });
  }
}
// quantas cópias de cada permanente cada jogador tinha na sua última decisão (o que passou disso é "novo")
export function contaPerm(Q: any): Record<string, number>[] | null { return Q ? Q.j.map((p: any) => { const m: Record<string, number> = {}; p.perm.forEach((x: any) => { m[x.n] = (m[x.n] || 0) + 1; }); return m; }) : null; }
// no começo da partida a mesa rola para a tela inteira, longe do cabeçalho
async function rolaMesa() { if (!JG || JG.rolou) return; await tick(); const m = document.querySelector('.ja'); if (m && JG && !JG.rolou) { JG.rolou = true; const nav = document.querySelector('nav, .tabs'), h = nav ? nav.getBoundingClientRect().height : 0; window.scrollTo({ top: m.getBoundingClientRect().top + scrollY - h - 16, behavior: 'smooth' }); } }
function responde(v: any, n?: number) {
  if (!respostaVale(JG, n)) return;   // ULPY (16/12): clique velho não vira resposta da pergunta seguinte (resposta.ts)
  if (JG.q) { try { (JG.escTxt ||= [])[JG.esc.length] = textoEscolha(JG.q, v); } catch (_) { /* texto é ajuda */ } } JG.esc.push(v); if (JG.rede && X1 && X1.c) x1Envia({ tp: 'esc', v, n: JG.esc.length - 1 }); JG.q = null;
  if (S.vm.k === 'eu') S.vm = { k: 'eu', T: { ...S.vm.T, trava: true } };
  avancaEu();
}

// ---------- T47: X1 com amigo, cada um no seu PC ----------
// Lockstep: os dois navegadores rodam o mesmo motor (mesma semente, mesmos decks, humanos nos lugares 0 e 1) e só
// trocam a lista de escolhas (ferramentas/mesa.mjs --x1 confere que dá o mesmo jogo). Sala por PeerJS (WebRTC,
// sem conta; o servidor público deles só apresenta os dois navegadores). Anfitrião = lugar 0, convidado = lugar 1.
const PEERJS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/+esm';
const x1Peer = async () => { const m = await import(/* @vite-ignore */ PEERJS); return new m.Peer(); };
const x1Aviso = (txt: string, mau?: boolean) => { S.vm = { k: 'aviso', txt, mau }; };
export const salaUrl = () => new URLSearchParams(location.search).get('sala');
function x1Comum(eu: number) { apagaPartida(); parar(); pararAnalise(true); S.jogo = null; JG = null; S.jgOn = false; S.x1eu = eu; }
async function x1Criar() {
  await pronto(); x1Comum(0);
  if (!meuCmd()) { x1Aviso('Cole o seu deck na aba Lista antes de criar a sala.', true); return; }
  x1Aviso('Criando a sala…');
  let peer: any; try { peer = await x1Peer(); } catch (er: any) { x1Aviso('Não deu para carregar a conexão (PeerJS): ' + String(er.message || er), true); return; }
  X1 = { peer, eu: 0 };
  peer.on('open', (id: string) => { S.vm = { k: 'sala', url: location.origin + location.pathname + '?sala=' + id }; });
  peer.on('connection', (c: any) => { X1.c = c; c.on('data', x1Recebe); c.on('close', () => x1Aviso('O amigo saiu da sala.', true)); });
  peer.on('error', (er: any) => x1Aviso('A sala falhou: ' + String(er.type || er), true));
}
async function x1Entrar(id: string) {
  await pronto(); x1Comum(1);
  if (!meuCmd()) { x1Aviso('Cole o seu deck na aba Lista e depois clique em Entrar na sala do amigo.', true); return; }
  x1Aviso('Entrando na sala…');
  let peer: any; try { peer = await x1Peer(); } catch (er: any) { x1Aviso('Não deu para carregar a conexão (PeerJS): ' + String(er.message || er), true); return; }
  X1 = { peer, eu: 1 };
  peer.on('open', () => {
    const c = peer.connect(id, { reliable: true }); X1.c = c;
    c.on('open', () => { x1Envia({ tp: 'deck', Dv: deckVivo(), nome: meuCmd() }, c); x1Aviso('Na sala. Esperando o anfitrião começar…'); });
    c.on('data', x1Recebe); c.on('close', () => x1Aviso('O anfitrião fechou a sala.', true));
  });
  peer.on('error', (er: any) => x1Aviso('Não deu para entrar na sala: ' + String(er.type || er), true));
}
// 27/11: o PeerJS não manda Set/Map (o deck tem Set) → vai como texto JSON, Set/Map marcados e refeitos na chegada
const x1Txt = (o: any) => JSON.stringify(o, (_k, v) => v instanceof Set ? { __set: [...v] } : v instanceof Map ? { __map: [...v] } : v);
const x1Obj = (t: string) => JSON.parse(t, (_k, v) => v && typeof v === 'object' && !Array.isArray(v) ? (v.__set ? new Set(v.__set) : v.__map ? new Map(v.__map) : v) : v);
function x1Envia(o: any, c?: any) { (c || X1.c).send(x1Txt(o)); }
function x1Recebe(d: any) {
  if (typeof d === 'string') d = x1Obj(d);
  if (!X1 || !d) return;
  if (d.tp === 'deck' && X1.eu === 0) {
    const msg = { Dv: deckVivo(), Ops: [d.Dv], seed: (Math.random() * 4294967296) >>> 0, T: 20, vida: +S.P.vivoVida, nomes: [meuCmd(), d.nome || 'Amigo'], ks: [0, 1], pagaAMao: true, espera: true };
    x1Envia({ tp: 'inicio', msg }); x1Comeca(msg, 0);
  } else if (d.tp === 'inicio' && X1.eu === 1) x1Comeca(d.msg, 1);
  else if (d.tp === 'esc' && JG && JG.rede && d.n === JG.esc.length) { JG.esc.push(d.v); avancaEu(); }
}
async function x1Comeca(msg: any, eu: number) {
  S.nomes = msg.nomes.slice(); S.jogoTrocas = 0;
  const Ds = [msg.Dv, ...msg.Ops], Ms = Ds.map((D: any) => D.M);
  JG = { msg, esc: [], Ms, cmdNome: cmdNomes(Ds, Ms), q: null, visto: 0, sel: new Set(), alvo: null, eu, rede: true }; S.jgOn = true;
  x1Aviso('Buscando as cartas…');
  await espera6s(buscaImagens(Ms.flatMap((M: any[]) => M.map((m: any) => m.nome))));
  avancaEu();
}

// ---------- ações que as telas mandam ----------
type Acao = { tipo: string; k?: any; n?: number };
/** tudo que a tela pede passa por aqui; devolve um texto quando a ação tem resposta para mostrar (ex.: deck de amigo) */
export function acao(a: Acao): string | void {
  const k = a.k;
  switch (a.tipo) {
    // Mesa simulada
    case 'jogar': guard(jogar); return;
    case 'trocas': guard(testarTrocas); return;
    case 'terrenos': guard(testarTerrenos); return;
    case 'parar': para(); return;
    case 'formato': pref('formato', k); return;
    case 'n': pref('n', +k); return;
    case 'op': { const ids = new Set(selecionados().map(o => o.id)); k.on ? ids.add(k.id) : ids.delete(k.id); pref('ops', listaOps().map(o => o.id).filter(id => ids.has(id))); return; }
    case 'delAmigo': pref('amigos', S.P.amigos.filter(x => x.nome !== k)); OPC.delete('am:' + k); return;
    case 'addAmigo': return addAmigo(k.nome, k.lista);
    // Mesa ao vivo: painel
    case 'vivoFmt': pref('vivoFmt', k); pref('vivoOps', null); S.goTxt = null; return;
    case 'vivoVida': pref('vivoVida', +k); return;
    case 'vivoIA': pref('vivoIA', k === '1' ? '1' : '0'); return;
    case 'vivoOpIA': pref('vivoOpIA', ['facil', 'dificil'].includes(k) ? k : 'medio'); return;
    case 'vivoOp': { const ids = vivoSel().slice(); ids[k.j] = k.id; pref('vivoOps', ids); return; }
    case 'vivoTrocas': pref('vivoTrocas', k); return;
    case 'sortear': { const nO = S.P.vivoFmt === '1' ? 1 : 3; const ids = listaOps().map(o => o.id).filter(id => id !== 'ex:' + meuCmd()); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; } pref('vivoOps', ids.slice(0, nO)); return; }
    case 'partida': JG = null; S.jgOn = false; apagaPartida(); jogaPartida(); return;
    case 'eu': jogaEu(); return;
    case 'x1': { const sala = salaUrl(); sala ? x1Entrar(sala) : x1Criar(); return; }
    case 'reg': { let f = regFiltro(); f = k === 'todos' ? [] : f.includes(k) ? f.filter(x => x !== k) : [...f, k]; if (f.length === REG.length) f = []; pref('vivoReg', f); if (JG && JG.q) desenhaEu(); return; }
    case 'pausa': pref('vivoPausa', !!k); return;
    // rever a partida
    case 'ir': irPara(k); return;
    case 'play': if (TIMER) parar(); else rodar(); return;
    case 'vel': S.vel = +k; return;
    // você joga
    case 'jVel': pref('jVel2', k); return;
    case 'prox': if (JG && JG.acorda) JG.acorda(); return;
    // T09: análise da partida
    case 'analisar': analisar(); return;
    case 'pararAn': pararAnalise(); return;
    case 'irDec': irDecisao(+k); return;
    case 'pula': if (JG) { JG.pula = true; if (JG.acorda) JG.acorda(); } return;
    case 'passaTurno': ligaPasse('turno'); return;
    case 'passaNovo': ligaPasse('novo'); return;
    case 'paraPasse': if (JG && JG.passaAte) { JG.passaAte = null; if (JG.acorda) JG.acorda(); if (S.vm.k === 'eu') S.vm = { k: 'eu', T: { ...S.vm.T, passa: undefined } }; } return;
    case 'desf': if (!JG || JG.rede) return; JG.passaAte = null; JG.esc.pop(); if (JG.escTxt) JG.escTxt.length = Math.min(JG.escTxt.length, JG.esc.length); JG.visto = 1e9; JG.q = null; avancaEu(); return;
    case 'sai': {   // desistir (104.3a): a tela diz o que houve em vez de sumir (antes voltava ao replay da partida anterior ou a nada)
      const turno = JG && JG.q ? JG.q.t ?? null : null;
      if (JG && JG.q) guardaUltima(turno, JG.q.log || []); JG = null; S.jgOn = false; apagaPartida();
      S.vm = { k: 'aviso', mau: true, txt: textoDesistiu(turno) }; return;
    }
    case 'descartaSalva': JG = null; S.jgOn = false; S.jogo = null; parar(); apagaPartida(); S.vm = { k: 'nada' }; return;
    // recarregar só o motor (23/11): Worker novo do zero; a partida refaz com as mesmas escolhas
    case 'motor': if (!JG) return; para(); JG.visto = 1e9; JG.q = null; avancaEu(); return;
    case 'resp': responde(k, a.n); return;
    case 'todos': if (JG && JG.q) { JG.q.ops.forEach((_: any, j: number) => JG.sel.add(j)); desenhaEu(); previaAtk(); } return;
    case 'atk': if (JG && JG.q) responde({ alvo: JG.alvo, at: [...JG.sel].map((j: number) => JG.q.ops[j].v) }); return;
    case 'nao': if (JG && JG.q) responde({ alvo: JG.q.alvos[0].v, at: [] }); return;
    case 'selAtk': if (JG && JG.q) { JG.sel.has(k) ? JG.sel.delete(k) : JG.sel.add(k); desenhaEu(); previaAtk(); } return;
    case 'alvo': if (JG && JG.q) { JG.alvo = k; desenhaEu(); previaAtk(); } return;
    // Felipe 03/12: pagamento à mão. sel = as chaves 'id:k:escolha' marcadas; k = {tira, poe} (trocar a cor de uma fonte = tira uma, põe outra)
    case 'selPag': if (JG && JG.q && JG.q.tipo === 'pagar') { for (const v of k.tira || []) JG.sel.delete(v); for (const v of k.poe || []) JG.sel.add(v); desenhaEu(); } return;
    case 'pagar': if (JG && JG.q && JG.q.tipo === 'pagar') responde(k === 'auto' || k === 'cancelar' ? k : { k: [...JG.sel] }); return;
    case 'fundo': escolheFundo(k); return;
    case 'tiraFundo': try { localStorage.removeItem(FUNDO_K(k)); } catch (_) { /* sem localStorage */ } redesenha(); return;
    default: console.error('Mesa: ação desconhecida', a);
  }
}

// ---------- liga com o resto do Raio-X ----------
// Trocas → "Jogar ao vivo com as trocas": marca pagina.vivoJa e abre #aovivo; a partida começa sozinha
function vivoJa() { if (pagina.vivoJa && S.A) { pagina.vivoJa = false; setTimeout(() => { if (!S.goOff) acao({ tipo: 'partida' }); }, 60); } }
// carta fora do banco: a Mesa mostra e manda para a fila (faltas.ts)
export let FALTAS = $state<{ f: Faltas | null; env: boolean }>({ f: null, env: false });
function contaFaltas(A: any) {
  FALTAS.env = false;
  try { FALTAS.f = A ? faltasDoDeck(A) : null; if (FALTAS.f && FALTAS.f.fora.length + FALTAS.f.parcial.length) mandarFaltas([...FALTAS.f.fora, ...FALTAS.f.parcial]).then(n => { FALTAS.env = n > 0; }); if (A) mandarPedidas([...(A.cmds || []), ...(A.cards || [])].map((c: any) => String(c.name || ''))); } catch (_) { FALTAS.f = null; }
}
function novoDeck(A: any) {
  contaFaltas(A);
  S.A = A; EU = null; S.res = null; S.rtrocas = null; S.rterra = null; S.erro = ''; S.jogo = null; JG = null; S.jgOn = false; parar();
  S.vm = { k: 'nada' }; S.goTxt = null; S.euTxt = null; S.ver++;
  if (location.hash === '#aovivo') vivoJa();
  if (!retomou) { retomou = true; retomaPartida(); }   // 1ª análise depois de abrir a página (o deck salvo): volta a partida
}
document.addEventListener('raiox:deck', (e: any) => novoDeck(e.detail));
if (pagina.raioX?.last) { S.A = pagina.raioX.last; contaFaltas(S.A); retomou = true; retomaPartida(); }
// a aba Trocas mexe nas trocas marcadas e no 'raiox:vivoTrocas' direto: ao voltar para a Mesa ao vivo, relê
window.addEventListener('hashchange', () => { if (location.hash !== '#aovivo') parar(); else if (S.A) { S.P.vivoTrocas = store.get('vivoTrocas', '0'); S.ver++; vivoJa(); } });
Promise.resolve().then(() => { if (location.hash === '#aovivo') vivoJa(); });   // depois de montado o módulo (o S já existe)
// clique na imagem da mesa: abre grande (mesmo visual de ampliar do resto do site)
document.addEventListener('click', (e: any) => {
  const im = e.target.closest('.arena img[data-big], .c-card img'); if (!im) return;
  e.preventDefault(); e.stopPropagation(); zoomCarta(im.dataset.big || im.src, im.alt);
}, true);
