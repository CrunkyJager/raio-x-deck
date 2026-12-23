/* Raio-X do Deck: aba Montar — construtor de decks com busca na base, análise ao vivo e ida e volta com o Moxfield. */
// T43 (c): era o montar.js (script clássico dentro de uma função anônima); virou módulo ES, carregado pelo src/main.ts.
// T43 (d): virou montar.ts estrito, só com anotações de tipo (o JS que sai é o mesmo). Conversa com as outras partes
// pelo src/pagina.ts (T63); o tipo do pagina.raioX vem do analise.ts (RaioX).
import type { RaioX, Carta, Analise } from '../analise/analise';
import { mount, flushSync } from 'svelte';
import Montar from '../telas/montar/Montar.svelte';
import { papelIA, temCores, carregarCores } from '../dados/porta';
import { pagina } from '../pagina';
import { ligar } from './guiado/base';
import { guiado } from './guiado/guiado';
type Dic<T = any> = Record<string, T>;
type Campo = HTMLInputElement;   // input, select ou textarea: aqui só se lê e escreve o value
/** um deck salvo: comandantes, cartas (nome → cópias), alvo (bracket e orçamento) e o estado da montagem guiada */
interface Deck { nome: string; cmds: string[]; cartas: Dic<number>; alvo: { br: string; teto: string; tetoCarta?: string }; t: number; passo?: number; ideia?: { texto: string; man: Dic<boolean> | null }; recusadas?: Dic<number> }
/** D() sempre devolve o deck com passo, ideia e recusadas preenchidos */
type DeckPronto = Deck & Required<Pick<Deck, 'passo' | 'ideia' | 'recusadas'>>;
interface Salvos { atual: string | null; decks: Dic<Deck> }
/** linha do índice da busca: nome, nome normalizado, nomes em português, tipo, identidade, valor de mana, posição, banida */
interface Item { n: string; k: string; pt: string; t: string; ci: string; v: number; r: number; ban: boolean }
const R: RaioX = pagina.raioX!;   // o src/main.ts só carrega o Montar se a Análise subiu (antes: if (!R) return)
// o código sempre supôs que o elemento existe: o tipo segue a mesma suposição (como no analise.ts)
const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => (<Dic<string>>{ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// C(n) devolve null para nome fora da base; o Montar quase sempre pergunta por nome que veio da própria base, então o
// tipo aqui é Carta (o código que já testava o null continua testando)
const { C, norm, rolesOf, isLand, canBeCommander, brl, manaHTML, ROLES, DB } = R as Omit<RaioX, 'C'> & { C: (n: string) => Carta };

// ---------- decks salvos (localStorage) ----------
const KEY = 'raiox:montar';
let S: Salvos = (() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } })() || { atual: null, decks: {} };
const salva = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const novoId = () => 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
function novoDeck(nome?: string) { const id = novoId(); S.decks[id] = { nome: nome || 'Deck novo', cmds: [], cartas: {}, alvo: { br: '', teto: '' }, t: Date.now() }; S.atual = id; salva(); return S.decks[id]; }
const D = (): DeckPronto => { const d = S.decks[S.atual!] || novoDeck(); if (!d.passo) d.passo = d.cmds.length ? (Object.keys(d.cartas).length ? 4 : 2) : 1; if (!d.ideia) d.ideia = { texto: '', man: null }; if (!d.recusadas) d.recusadas = {}; if (!d.alvo) d.alvo = { br: '', teto: '' }; return d as DeckPronto; };
const toque = () => { D().t = Date.now(); salva(); };

// ---------- regras de cópia e identidade ----------
const isBasic = (c: Carta) => /Basic/.test(c.t) && isLand(c);
const multiOk = (c: Carta, q = 1) => q < R.limiteCopias(c);   // cabe mais uma além das q (banco `copias`: Nazgûl até 9)
const ident = () => new Set(D().cmds.map(n => (C(n) || {}).ci || '').join('').split('').filter(Boolean));
const cabeCor = (c: Carta, I: Set<string>) => (c.ci || '').split('').every(x => !x || I.has(x));
const temPar = (c: Carta) => /Partner|Choose a Background|Friends forever|Doctor's companion/.test(c.o || '') || /Background/.test(c.t);
const total = () => D().cmds.length + Object.values(D().cartas).reduce((s, q) => s + q, 0);

// ---------- índice leve para a busca ----------
let IX: Item[] | null = null;
let baixando = false;
function indice() {
  if (IX) return IX;
  // T49: sem o cards-db.js no index, a busca do Montar precisa de todas as cores; baixa uma vez e redesenha
  const tudo = temCores('WUBRG');
  if (!tudo && !baixando) { baixando = true; carregarCores('WUBRG').then(() => { R.aplicaMyp && R.aplicaMyp(); IX = null; desenha(); }, (e: Error) => { baixando = false; console.error(e); }); } // falhou: a próxima busca tenta de novo
  const F: Dic<number> = Object.fromEntries(DB.fields.map((f: string, i: number) => [f, i]));
  const pt: Dic<string[]> = {}; for (const [k, en] of Object.entries<string>(R.PTIDX || {})) (pt[en] = pt[en] || []).push(k);
  const ix: Item[] = Object.keys(DB.cards).map(n => { const e = DB.cards[n]; return { n, k: norm(n), pt: (pt[n] || []).join(' '), t: e[F.t], ci: e[F.ci], v: e[F.v], r: e[F.r] || 1e6, ban: !!e[F.ban] }; });
  if (tudo) IX = ix;
  return ix;
}
const ROLEC = new Map<string, Set<string>>();
const papeis = (n: string) => { if (!ROLEC.has(n)) ROLEC.set(n, rolesOf(C(n))); return ROLEC.get(n)!; };
const TIPOS = [['', 'Todos os tipos'], ['Creature', 'Criatura'], ['Instant', 'Instantânea'], ['Sorcery', 'Feitiço'], ['Artifact', 'Artefato'], ['Enchantment', 'Encantamento'], ['Planeswalker', 'Planeswalker'], ['Land', 'Terreno'], ['Battle', 'Batalha']];
const GRUPOS = [['Creature', 'Criaturas'], ['Planeswalker', 'Planeswalkers'], ['Instant', 'Instantâneas'], ['Sorcery', 'Feitiços'], ['Artifact', 'Artefatos'], ['Enchantment', 'Encantamentos'], ['Battle', 'Batalhas'], ['Land', 'Terrenos']];
const grupoDe = (c: Carta) => { const f = c.t.split(' // ')[0]; if (/Land/.test(f)) return 'Land'; for (const [k] of GRUPOS) if (new RegExp(k).test(f)) return k; return 'Artifact'; };
let Q: { txt: string; tipo: string; papel: string; cmc: string; cor: string; cmd: boolean; pag: number; [k: string]: any } = { txt: '', tipo: '', papel: '', cmc: '', cor: '', cmd: false, pag: 40 };

function busca() {
  const I = ident(), modoCmd = !D().cmds.length || Q.cmd;
  const q = norm(Q.txt), deck = D();
  const out: Item[] = [];
  for (const x of indice()) {
    if (x.ban) continue;
    if (q && !x.k.includes(q) && !(x.pt && x.pt.includes(q))) continue;
    const f = x.t.split(' // ')[0];
    if (modoCmd) { const c = C(x.n); if (!canBeCommander(c)) continue; if (Q.cmd && deck.cmds.length && !(temPar(c) || /Background/.test(c.t))) continue; if (deck.cmds.includes(x.n)) continue; }
    else {
      if (!(x.ci || '').split('').every(c => !c || I.has(c))) continue;
      if (Q.tipo && !new RegExp(Q.tipo).test(f)) continue;
      if (Q.cmc !== '' && (Q.cmc === '7' ? x.v < 7 : Math.floor(x.v) !== +Q.cmc)) continue;
      if (Q.cor && (Q.cor === 'C' ? x.ci : !x.ci.includes(Q.cor))) continue;
      if (deck.cmds.includes(x.n)) continue;
    }
    out.push(x);
  }
  out.sort((a, b) => (q ? (<number><unknown>b.k.startsWith(q) - <number><unknown>a.k.startsWith(q)) : 0) || a.r - b.r);
  let res = out;
  if (!modoCmd && Q.papel) { res = []; for (const x of out) { if (papeis(x.n).has(Q.papel)) res.push(x); if (res.length >= Q.pag + 1) break; } }
  return { lista: res.slice(0, Q.pag), mais: res.length > Q.pag, modoCmd };
}

// ---------- texto do deck (formato que o Moxfield, o Archidekt e a aba Lista entendem) ----------
function texto(d = D()) {
  const linhas: string[] = [];
  if (d.cmds.length) linhas.push('Commander', ...d.cmds.map(n => '1 ' + n), '', 'Deck');
  for (const [n, q] of Object.entries(d.cartas).sort((a, b) => a[0].localeCompare(b[0]))) linhas.push(q + ' ' + n);
  return linhas.join('\n');
}
function deTexto(txt: string, nome?: string): { erro: string; d?: undefined; unknown?: undefined } | { erro?: undefined; d: Deck; unknown: string[] } {
  const p = R.parseList(txt); if (!p.cards.length) return { erro: 'Não reconheci nenhuma carta.' + (p.unknown.length ? ' Exemplos do que não achei: ' + p.unknown.slice(0, 5).join(', ') : '') };
  const cmds = R.guessCommanders(p);
  const cartas: Dic<number> = {}; const resto = p.cards.slice(); for (const c of cmds) { const i = resto.indexOf(c); if (i >= 0) resto.splice(i, 1); }
  for (const n of resto) cartas[n] = (cartas[n] || 0) + 1;
  const d = novoDeck(nome || (cmds[0] ? cmds[0].split(',')[0] : 'Deck importado')); d.cmds = cmds; d.cartas = cartas; salva();
  return { d, unknown: p.unknown };
}

// ---------- análise ao vivo ----------
let A: Analise | null = null;
function analisa() { const d = D(); A = (d.cmds.length && total() > d.cmds.length) ? R.analisar(texto(d), d.cmds) : null; if (A && A.empty) A = null; }
const LIM_GC: Dic<number> = { 2: 0, 3: 3 };

// ---------- desenho ----------
// T43 (d): o HTML da tela está nos componentes de src/telas/montar (Montar.svelte e um por painel). Aqui fica o estado
// (decks salvos, busca, passos) e as ações; cada ação muda o estado e chama desenha(), que refaz a tela inteira, como
// o innerHTML de antes (o Montar.svelte troca o {#key}), ou só o painel da busca enquanto se digita.
const ROOT = () => $('#montar');
const contar = (d: Deck) => d.cmds.length + Object.values(d.cartas).reduce((s, q) => s + q, 0);
let TELA: { tudo: () => void; busca: () => void } | null = null;
let VIVA: ReturnType<typeof mount> | null = null;
function desenha(soBusca?: boolean) {
  const root = ROOT(); if (!root) return;
  if (soBusca && TELA && $('.mt-busca', root)) {
    const y = window.scrollY; const foco = document.activeElement && document.activeElement.id; const pos = foco === 'mt-q' ? (document.activeElement as HTMLInputElement).selectionStart : null;
    TELA.busca(); flushSync();
    if (foco) { const el = $<HTMLInputElement>('#' + foco); if (el) { el.focus(); if (pos != null && el.setSelectionRange) el.setSelectionRange(pos, pos); } }
    window.scrollTo(0, y); return;
  }
  // tirar da tela o campo com foco dispara o change dele de novo, no meio do flushSync: essa ação entra na fila e a
  // tela é refeita mais uma vez depois (com o innerHTML de antes o desenho aninhado não fazia mal)
  if (PINTANDO) { DE_NOVO = true; return; }
  PINTANDO = true;
  try {
    do {
      DE_NOVO = false;
      const d = D(); if (!d.cmds.length && d.passo > 1) d.passo = 1;
      analisa();
      if (TELA) TELA.tudo(); else VIVA = mount(Montar, { target: root, props: { mt: API } });
      flushSync();
    } while (DE_NOVO);
  } finally { PINTANDO = false; }
  G.imagens(root);
}
let PINTANDO = false, DE_NOVO = false;
// redesenha tudo, sem perder o lugar da tela nem o campo de busca
function atualiza() { const y = window.scrollY; const lista = $('#mt-lista'); const ly = lista ? lista.scrollTop : 0; const foco = document.activeElement && document.activeElement.id; desenha(); window.scrollTo(0, y); const l2 = $('#mt-lista'); if (l2) l2.scrollTop = ly; if (foco === 'mt-q') $('#mt-q').focus(); }
const rolaPara = (s: string, folga: number) => { const t = $(s); if (t) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - folga); };

const msg = (t: string, id = 'mt-msg') => { const el = $('#' + id); if (el) el.textContent = t; };
function poe(n: string) {
  const c = C(n); if (!c) return; const d = D();
  if (d.cartas[n] && !multiOk(c, d.cartas[n])) return;
  d.cartas[n] = (d.cartas[n] || 0) + 1; toque(); atualiza();
}
let BT: any = null;
const abreImp = () => { $<HTMLDetailsElement>('#mt-imp').open = true; };
// ações dos painéis do passo 4 e do topo (antes: liga(), que punha onclick/onchange depois de cada innerHTML)
const acoes = {
  selDeck(id: string) { S.atual = id; salva(); Q.cmd = false; desenha(); },
  nome(v: string) { D().nome = v.trim() || 'Deck sem nome'; toque(); desenha(); },
  novo() { novoDeck(); Q = { ...Q, txt: '', cmd: false }; desenha(); $('#mt-q') && $('#mt-q').focus(); },
  dup() { const o = D(); const n = novoDeck(o.nome + ' (cópia)'); n.cmds = o.cmds.slice(); n.cartas = { ...o.cartas }; n.alvo = { ...o.alvo }; salva(); desenha(); },
  apaga() { const d = D(); if (!confirmar('Apagar o deck "' + d.nome + '"?')) return; delete S.decks[S.atual!]; S.atual = Object.keys(S.decks).sort((a, b) => S.decks[b].t - S.decks[a].t)[0] || null; if (!S.atual) novoDeck(); salva(); desenha(); },
  impTexto(t: string) { const r = deTexto(t); if (r.erro) { msg(r.erro, 'mt-imp-msg'); return; } desenha(); msg(`Importado: ${contar(r.d!)} cartas${r.unknown!.length ? `. Não reconheci ${r.unknown!.length}: ${r.unknown!.slice(0, 6).join(', ')}` : ''}.`, 'mt-imp-msg'); abreImp(); },
  impLista() { const t = ($<Campo>('#deck-in') || <Campo>{}).value || ''; const r = deTexto(t, 'Da aba Lista'); if (r.erro) { msg('A aba Lista está vazia. ' + r.erro, 'mt-imp-msg'); return; } desenha(); msg(`Trazido da Lista: ${contar(r.d!)} cartas.`, 'mt-imp-msg'); abreImp(); },
  impArch: (url: string) => archidekt(url),
  // busca
  buscaTxt(v: string) { Q.txt = v; Q.pag = 40; adiar(() => desenha(true), 140); },
  filtro(k: 'tipo' | 'papel' | 'cmc', v: string) { Q[k] = v; Q.pag = 40; desenha(true); },
  cor(x: string) { Q.cor = x; Q.pag = 40; desenha(true); },
  mais() { Q.pag += 40; desenha(true); },
  cmdX() { Q.cmd = false; Q.txt = ''; desenha(); },
  cmd2() { Q.cmd = true; Q.txt = ''; desenha(); $('#mt-q').focus(); },
  limpa() { if (!confirmar('Tirar todas as cartas (o comandante fica)?')) return; D().cartas = {}; toque(); atualiza(); },
  // análise
  alvo(k: 'br' | 'teto', v: string) { D().alvo[k] = k === 'teto' ? v.trim() : v; toque(); atualiza(); },
  buscarPapel(papel: string, tipo: string) { Q = { ...Q, txt: '', papel, tipo, cmc: '', cor: '', cmd: false, pag: 40 }; desenha(); rolaPara('.mt-busca', 90); },
  // saída
  async copia() { try { await navigator.clipboard.writeText(texto()); msg('Lista copiada. No Moxfield: Create Deck → Import → colar.'); } catch (e) { msg('Não deu para copiar daqui. Use "Baixar .txt".'); } },
  baixa() { const d = D(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto()], { type: 'text/plain' })); a.download = (d.nome || 'deck').replace(/[^\w\- ]+/g, '').trim() + '.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); },
  analisar() { $<Campo>('#deck-in').value = texto(); R.run(D().cmds.slice(), 'resumo'); },
  mesa() {
    const d = D();
    try { const k = 'raiox:amigos'; const am = JSON.parse(localStorage.getItem(k) || '[]').filter((a: { nome: string }) => a.nome !== d.nome); am.push({ nome: d.nome, lista: texto() }); localStorage.setItem(k, JSON.stringify(am)); } catch (e) {}
    msg(`"${d.nome}" entrou na Mesa simulada como deck de amigo. Para ele jogar como o seu deck, use "Analisar no Raio-X".`);
    document.dispatchEvent(new CustomEvent('raiox:amigos'));
  },
};
const confirmar = (t: string) => { try { return window.confirm(t); } catch (e) { return true; } };

// =====================================================================
// Construção guiada (src/montar/guiado, um módulo por passo): o que ela usa daqui vai no base, ligado uma vez
// =====================================================================
const adiar = (f: () => void, ms: number) => { clearTimeout(BT); BT = setTimeout(f, ms); };   // a busca e o passo 1 dividem o mesmo relógio
const base = {
  raioX: R, carta: C, deck: D, ident, indice, temIndice: () => !!IX, toque, desenha, atualiza, rolaPara, Q: () => Q, adiar, confirmar,
  papeis, isBasic, LIM_GC, $, $$, esc, norm, isLand, canBeCommander, ROLES,
};
export type Base = typeof base;
ligar(base);
const G = guiado;
pagina.guiado = G;

// cliques nas listas (um só ouvinte para a tela toda)
document.addEventListener('click', (e: any) => {
  const root = ROOT(); if (!root || !root.contains(e.target)) return;
  const b = e.target.closest('[data-add],[data-sub],[data-cmd],[data-uncmd]'); if (!b || b.disabled) return;
  const d = D();
  if (b.dataset.add) poe(b.dataset.add);
  else if (b.dataset.sub) { const n = b.dataset.sub; if (d.cartas[n] > 1) d.cartas[n]--; else delete d.cartas[n]; toque(); atualiza(); }
  else if (b.dataset.cmd) {
    const n = b.dataset.cmd; d.cmds.push(n); delete d.cartas[n];
    if (!d.nome || d.nome === 'Deck novo') d.nome = n.split(',')[0];
    const I = ident(); const fora = Object.keys(d.cartas).filter(x => !cabeCor(C(x), I));
    Q = { ...Q, txt: '', cmd: false, cor: '', pag: 40 }; if (d.cmds.length === 1 && d.passo < 2) { d.passo = 2; d.ideia = { texto: '', man: null }; } toque(); desenha(); { const t = $('.g-passos'); if (t) window.scrollTo(0, t.getBoundingClientRect().top + window.scrollY - 80); }
    if (fora.length) msg(`Atenção: ${fora.length} carta(s) fora das cores do comandante: ${fora.slice(0, 5).join(', ')}.`);
  } else if (b.dataset.uncmd) { d.cmds = d.cmds.filter(x => x !== b.dataset.uncmd); Q.cmd = false; if (!d.cmds.length) d.passo = 1; toque(); desenha(); }
});

// Archidekt: API pública de leitura (archidekt.com/api/decks/ID/)
async function archidekt(url: string) {
  const m = String(url || '').match(/archidekt\.com\/(?:api\/)?decks\/(\d+)/i) || String(url || '').match(/^\s*(\d{3,})\s*$/);
  if (!m) { msg('Não achei o número do deck no link. Exemplo: https://archidekt.com/decks/123456/meu_deck', 'mt-imp-msg'); return; }
  msg('Buscando no Archidekt…', 'mt-imp-msg');
  try {
    const r = await fetch(`https://archidekt.com/api/decks/${m[1]}/`, { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(r.status === 404 ? 'deck não encontrado (é público?)' : 'resposta ' + r.status);
    const j = await r.json();
    const fora = new Set((j.categories || []).filter((c: any) => c.includedInDeck === false).map((c: any) => c.name));
    const cmds = [], linhas = [];
    for (const it of j.cards || []) {
      const cats = it.categories || []; const nome = it.card && (it.card.oracleCard && it.card.oracleCard.name || it.card.name); if (!nome) continue;
      if (cats.length && fora.has(cats[0])) continue;
      if (cats.includes('Commander')) cmds.push('1 ' + nome); else linhas.push((it.quantity || 1) + ' ' + nome);
    }
    const t = (cmds.length ? 'Commander\n' + cmds.join('\n') + '\n\nDeck\n' : '') + linhas.join('\n');
    const res = deTexto(t, j.name);
    if (res.erro) { msg(res.erro, 'mt-imp-msg'); return; }
    desenha(); msg(`Importado do Archidekt: "${res.d!.nome}", ${contar(res.d!)} cartas${res.unknown!.length ? `. Não reconheci ${res.unknown!.length}: ${res.unknown!.slice(0, 6).join(', ')}` : ''}.`, 'mt-imp-msg'); $<HTMLDetailsElement>('#mt-imp').open = true;
  } catch (e) {
    // o Archidekt só libera a API para o site dele (CORS; conferido em 19/11/2026): de uma página estática não dá
    const el = $('#mt-imp-msg');
    if (el) el.innerHTML = `O Archidekt não deixa outros sites lerem os decks dele direto. Faça assim: <a href="https://archidekt.com/decks/${esc(m[1])}" target="_blank" rel="noopener">abra o deck no Archidekt</a> → menu <b>Export</b> (ou <b>Exportar</b>) → <b>Copy</b>, e cole o texto em "Importar texto" aqui.`;
  }
}

// o que os componentes da tela (src/telas/montar) leem e chamam; o Montar.svelte põe no contexto ('mt')
const API = {
  S: () => S, D, Q: () => Q, A: () => A, R, C, esc, brl, manaHTML, ROLES, TIPOS, GRUPOS, LIM_GC,
  contar, total, ident, busca, papeis, multiOk, temPar, grupoDe, acoes, G,
  ligaTela(t: { tudo: () => void; busca: () => void }) { TELA = t; },
};
export type MontarAPI = typeof API;
export type { Deck, DeckPronto, Item };

// a tela só é desenhada quando aberta (a base de cartas é grande)
function abre(t: string) { if (t !== 'montar') return; if (!S.atual || !S.decks[S.atual]) { const ids = Object.keys(S.decks); S.atual = ids[0] || null; if (!S.atual) novoDeck(); } desenha(); }
document.addEventListener('raiox:tela', (e: any) => abre(e.detail));
if (location.hash === '#montar') { ROOT() && (ROOT().hidden = false); abre('montar'); }
pagina.montar = { texto: () => texto(), get deck() { return D(); }, deTexto };
