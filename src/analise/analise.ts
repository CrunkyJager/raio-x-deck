/* Raio-X do Deck: a TELA da análise (T61). Liga a página ao cálculo: run (lista → análise → telas), cotação do dólar,
   ideia do deck no localStorage, imagens do Scryfall, abas (hash) e a API (pagina.raioX, espelhada no window.RAIOX) que as telas Svelte e o Montar usam.
   O cálculo fica em módulos sem DOM, que recebem a carta/análise por parâmetro:
     cartas.ts (nome → carta, lista, temas, funções) · analisa.ts (analisar) · efeitos.ts (efetividade, plano, ramp, terrenos)
     sinergia.ts · trocas.ts (triangula, cutScore, montarTrocas) · conceito.ts (a ideia) · precos.ts · edh.ts (desligado)
     estado.ts (o pouco que a tela muda e o cálculo lê) · tipos.ts · html.ts
   História: T43 (c) analise.js → módulo ES; T43 (d) → .ts; T61 separado do cálculo sem mudar o código (snapshot da T60 igual). */
import type { Carta, Analise, Ideia, Dic, Troca } from './tipos';
export type { Carta, Analise, Faixa, Ref, TemaDeck, Troca } from './tipos';
import { esc, manaHTML, cardLink } from './html';
import { addPtNames, DB, F, norm, C, ANY_NUMBER, limiteCopias, PTIDX, lookupName, parseList, canBeCommander, guessCommanders, THEMES, themesOf, subtypes, ROLES, rolesOf, fmtD, isLand, isMdfcLand, fmt, isTutor, COLORNAME, roleNames, listPt } from './cartas';
import { analisar } from './analisa';
import { temMyp, fonteMyp, fontePrecos, aplicaMyp, brlTxt, brl } from './precos';
import { suggestions, TAPPED_RX, whyCut, semPreco, montarTrocas } from './trocas';
import { CONCEITOS, MODOS, concKey, concDetected, concOn, resolveNames } from './conceito';
import { planoPorK } from './planos';
import { nomesMarcas } from './banco';
import { efeitos, planoDe, TIPO_RAMP, RAMP_N, tipoRamp, custoRamp, TERR_EDH, terrenosFormula, valorPlano, perfilDeck, EF, efetividade, efPlano } from './efeitos';
import { EDH_LIGADO, edhPagina, edhJa, edhCmdCam, EDH_TEMA_N, edhIdeia, edhCarta, edhNota, edhPorque } from './edh';
import { TETO_EF, PORTA_EF, temaSin, sinTema, sinergia, sinTexto } from './sinergia';
import { papelIA, papeisIA, carregarCores, temCores, identidadeDe } from '../dados/porta';
import { est } from './estado';
import { pagina, definirRaioX } from '../pagina';
// nomes em português (dados/nomes-pt.json, ferramentas/nomes-pt.mjs): 1 MB, então só baixa quando a lista colada tem
// carta que o índice em inglês não reconheceu (run); depois entram no índice de nomes (addPtNames, cartas.ts)
let PT: Promise<void> | null = null;
const carregarPt = () => (PT ??= fetch('dados/nomes-pt.json').then(r => (r.ok ? r.json() : null)).then(m => { if (m) addPtNames(m); }).catch(() => {}));
// o código sempre supôs que o elemento existe: o tipo segue a mesma suposição (HTMLElement, não null)
const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];

// ---------- Claude dentro da página (opcional) ----------
let SAMPLE: any = null;
if (window.claude && window.claude.use) window.claude.use('sample').then((s: any) => { SAMPLE = s; $$('[data-claude]').forEach(b => { b.hidden = false; }); }).catch(() => {});

// A análise espera a cotação (COTA_OK): o preço do MYP vira dólar pela cotação na hora da soma (A.price), e uma
// cotação que chega depois corrige as cartas, mas não a soma já feita, e o pinta() multiplicava essa soma antiga pela
// nova (a 1ª análise saía ~6% acima quando não havia cotação guardada). Agora a soma espera até 2,5 s; se a cotação
// chega depois disso, a análise é refeita na mesma tela.
let COTA_OK = false;
let COTA_ESPERA: Promise<void> = Promise.resolve();
(function cotacao() {
  const pinta = () => { document.querySelectorAll('[data-usd]').forEach((el: any) => { el.textContent = brlTxt(+el.dataset.usd, !!el.dataset.cents); }); document.querySelectorAll('[data-cotacao]').forEach(el => { el.textContent = est.usdBrlInfo; }); };
  try { const c = JSON.parse(localStorage.getItem('raiox:usdbrl') || 'null'); if (c && Date.now() - c.t < 12 * 3600e3) { est.usdBrl = c.v; est.usdBrlInfo = c.info; COTA_OK = true; } } catch (e) {}
  aplicaMyp();
  if (COTA_OK) return; // cotação guardada há menos de 12 h: fica ela (a página toda soma com a mesma)
  if (typeof fetch !== 'function') { COTA_OK = true; return; }
  const busca = fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL').then(r => r.json()).then(j => {
    const v = +(j.USDBRL && j.USDBRL.bid); if (!(v > 3 && v < 12)) return;
    const d = new Date((+j.USDBRL.timestamp || Date.now() / 1000) * 1000);
    est.usdBrl = v; est.usdBrlInfo = `dólar a R$ ${v.toFixed(2).replace('.', ',')} em ${d.toLocaleDateString('pt-BR')}`;
    try { localStorage.setItem('raiox:usdbrl', JSON.stringify({ v, info: est.usdBrlInfo, t: Date.now() })); } catch (e) {}
    aplicaMyp(); // a carta do MYP continua com o mesmo preço em reais
    if (COTA_OK && LAST && !LAST.empty) run(LAST.cmds.map((c: Carta) => c.name), location.hash.slice(1) || 'resumo'); // chegou tarde: refaz a soma
    pinta();
  }).catch(() => {});
  COTA_ESPERA = Promise.race([busca, new Promise(r => setTimeout(r, 2500))]).then(() => { COTA_OK = true; });
})();

let LAST: Analise | null = null;
// T61: o cálculo (trocas.ts, analisa.ts) não olha a tela; estes ganchos fazem a ponte
est.aoEdhChegar = A => { if (LAST === A) rerenderTrocas(A); };
est.metasDoMontar = () => { let refsMeta = false; try { refsMeta = localStorage.getItem('raiox:refsMeta') === '1'; } catch (e) {} return refsMeta ? pagina.metas : null; };
// T43 (d): o objeto ganha nome só para o tipo (RaioX) que o montar.ts importa; vai para pagina.raioX (e window.RAIOX, para as ferramentas)
const API = { esc, fmt, planoQuadro: (A: Analise) => planoQuadro(A, 'trocas'), suggestions: (A: Analise, k: string, n?: number) => suggestions(A, k, n), terrenosHTML: (A: Analise) => terrenosHTML(A), THEMES, themesOf, valorPlano: (A: Analise, c: Carta) => valorPlano(A, c), edhPagina: (c: string) => edhPagina(c), edhJa: (c: string) => edhJa(c), edhCmdCam: (n: string[]) => edhCmdCam(n), edhIdeia: (t: Iterable<string>, i: Set<string>, tb?: string | null) => edhIdeia(t, i, tb), edhCarta: (I: Ideia | null, c: Carta) => edhCarta(I, c), edhNota: (I: Ideia | null, c: Carta) => edhNota(I, c), edhPorque: (I: Ideia | null, c: Carta) => edhPorque(I, c), planoDe: (A: Analise) => planoDe(A), tipoRamp: (c: Carta) => tipoRamp(c), custoRamp: (c: Carta) => custoRamp(c), terrenosFormula: (cs: Carta[], cm: Carta[]) => terrenosFormula(cs, cm), isMdfcLand, get RAMP_N() { return RAMP_N; }, efeitos: (c: Carta) => efeitos(c), subtypes, CONCEITOS: null as typeof CONCEITOS | null, COLORNAME, parseList, guessCommanders, C, rolesOf, isLand, lookupName: (n: string) => lookupName(n), analisar, ROLES, canBeCommander, norm, brl, brlTxt, fonteMyp, fontePrecos, temMyp, manaHTML, cardLink, isTutor, semPreco: (c: Carta) => semPreco(c), ANY_NUMBER, limiteCopias, DB, PTIDX, aplicaMyp: () => aplicaMyp(), run: (cmds?: string[] | null, goTo?: string) => run(cmds, goTo), get usd() { return est.usdBrl; }, swaps: () => SWAPS.map((s, i) => ({ out: s.out, inn: s.inn, on: !!SWAP_ON[i] })), swapsFull: () => SWAPS, efetividade: (A: Analise, c: Carta) => efetividade(A, c), nomesMarcas: (nome: string) => nomesMarcas(nome), sinergia: (A: Analise, c: Carta) => sinergia(A, c), temaSin: (A: Analise) => temaSin(A), sinTema: (c: Carta, T: Dic<number>) => sinTema(c, T), sinTexto: (A: Analise, c: Carta) => sinTexto(A, c), montarTrocas: (A: Analise) => montarTrocas(A), get TETO_EF() { return TETO_EF; }, get PORTA_EF() { return PORTA_EF; }, perfilDeck: (A: Analise) => perfilDeck(A), efPlano: (A: Analise, c: Carta) => efPlano(A, c), imgFor: (n: string, v?: string) => imgFor(n, v), SCRY: (n: string, v?: string) => SCRY(n, v), roleNames: (c: Carta) => roleNames(c), imgsDe: (l: string[]) => imgsDe(l), get imgCache() { return IMGC; }, get last() { return LAST; },
  /** o botão "Pedir a leitura do Claude" só aparece com o window.claude (sample) ligado */
  get temClaude() { return !!SAMPLE; }, perguntaClaude: (A: Analise, onText: (t: string) => void) => askClaude(A, onText) };
// tela Trocas (src/telas/Trocas.svelte): o estado das trocas (SWAPS, SWAP_ON) e a ideia (est.conc) continuam aqui,
// porque o montarTrocas, o newList e a Mesa (RAIOX.swaps) leem deles; a tela pede e muda por estas funções.
const TROCAS = {
  get CONC() { return est.conc; }, get CONCEITOS() { return CONCEITOS; }, get MODOS() { return MODOS; },
  concOn: (A: Analise) => concOn(A), concDetected: (A: Analise) => concDetected(A), salva: (A: Analise) => saveConcept(A),
  resolveNames: (t: string) => resolveNames(t),
  /** refaz as trocas (todas marcadas), como o renderSwaps fazia a cada desenho */
  novas: (A: Analise) => { SWAPS = montarTrocas(A); SWAP_ON = SWAPS.map(() => true); return SWAPS; },
  marca: (i: number, v: boolean) => { SWAP_ON[i] = v; },
  marcada: (i: number) => !!SWAP_ON[i],
  algumaMarcada: () => SWAP_ON.some(Boolean),
  nMarcadas: () => SWAP_ON.filter(Boolean).length,
  /** outra carta para entrar (lado 'in') ou para sair ('out') na troca i; false se ela já está em outra troca */
  alt: (A: Analise, i: number, lado: 'in' | 'out', n: string) => {
    const s = SWAPS[i];
    if (lado === 'in') { if (SWAPS.some((x, j) => j !== i && x.inn === n)) return false; s.alts = s.alts.map(x => (x === n ? s.inn : x)); s.inn = n; }
    else { if (SWAPS.some((x, j) => j !== i && x.out === n)) return false; s.altsOut = s.altsOut.map(x => (x === n ? s.out : x)); s.out = n; s.whyOut = whyCut(A, C(n)!); }
    return true;
  },
  listaNova: (A: Analise) => newList(A), imgs: (root: ParentNode) => swapImgs(root),
  soma: (A: Analise) => swapSum(A), graf: (A: Analise) => swapGraf(A), nums: (A: Analise, s: Troca) => swapNums(A, s),
  planoBox: (A: Analise) => planoBox(A), planoQuadro: (A: Analise) => planoQuadro(A, 'aqui'), box: (n: string, tag: string) => swapBox(n, tag), compara: (A: Analise, s: Troca) => compareText(A, s),
  planoTroca: (A: Analise, s: Troca) => planoTroca(A, s), edhTroca: (A: Analise, s: Troca) => edhTroca(A, s),
};
(API as any).trocas = TROCAS;
/** T44: liga/desliga o banco na leitura das funções (para medir a diferença); limpa os caches */
(API as any).semBanco = (v: boolean) => { est.semBanco = v; for (const k in TIPO_RAMP) delete TIPO_RAMP[k]; for (const k in EF) delete EF[k]; };
definirRaioX(API as RaioX);
export type RaioX = typeof API & { trocas: typeof TROCAS };
function run(forcedCmd?: string[] | null, goTo?: string) {
  if (!COTA_OK) { const m = $('#go-msg'); if (m) m.textContent = 'Buscando a cotação do dólar…'; COTA_ESPERA.then(() => run(forcedCmd, goTo)); return; }
  const text = $<HTMLInputElement>('#deck-in').value;
  // 09/12: lista com nome em português (LigaMagic): baixa o mapa de nomes e refaz
  if (!PT && location.protocol !== 'file:' && parseList(text).unknown.length) { const m = $('#go-msg'); if (m) m.textContent = 'Procurando nomes em português…'; carregarPt().then(() => run(forcedCmd, goTo)); return; }
  // T49: baixa antes os pedaços do banco contidos na identidade das cartas coladas (e dos comandantes escolhidos)
  const ident = [...parseList(text).cards, ...(forcedCmd || [])].map(n => identidadeDe(n) || '').join('');
  if (!temCores(ident)) { const m = $('#go-msg'); if (m) m.textContent = 'Baixando as cartas…'; carregarCores(ident).then(() => { aplicaMyp(); run(forcedCmd, goTo); }, (e: Error) => { if (m) m.textContent = 'Não consegui baixar as cartas (' + e.message + '). Clique em Analisar de novo.'; }); return; }
  let A = analisar(text, forcedCmd);
  const out = $('#out');
  if (A.empty) { $('#go-msg').textContent = 'Não reconheci nenhuma carta.' + (A.unknown.length ? ' Exemplos do que não achei: ' + A.unknown.slice(0, 5).join(', ') : ''); return; }
  LAST = A;
  // Felipe 03/12: o deck analisado fica salvo neste navegador; ao recarregar, a análise volta sozinha (fim do arquivo)
  try { localStorage.setItem('raiox:deckAtual', JSON.stringify({ texto: text, cmds: A.cmds.map(c => c.name), t: Date.now() })); } catch (e) { /* sem espaço */ }
  $('#go-msg').textContent = '';
  loadConcept(A);
  // T28: a ideia salva para este comandante manda no plano: com ela escrita, a análise é refeita lendo a ideia
  if ((est.conc.text || '').trim()) { A = analisar(text, A.cmds.map(c => c.name), est.conc.text); LAST = A; }
  telas(out, A);
  document.dispatchEvent(new CustomEvent('raiox:deck', { detail: A }));
  // EDHREC ainda não veio para este comandante: busca e refaz a análise uma vez (fica guardado 7 dias)
  // página do comandante no EDHREC (só informação): busca uma vez e redesenha as trocas
  if (EDH_LIGADO && A.cmds.length && !edhJa(edhCmdCam(A.cmds.map(c => c.name)))) edhPagina(edhCmdCam(A.cmds.map(c => c.name))).then(e => { if (e && !e.erro && LAST === A) rerenderTrocas(A); });
  const dest = goTo || 'resumo';
  if (location.hash === '#' + dest) show(dest); else location.hash = dest;
}

// T43 (d): o #out inteiro é o componente src/telas/Saida.svelte (Resumo, Trocas e Análise), que o main.ts registra
// em pagina.saida. Sem o gancho (no node, pelo mede.js) a tela só não aparece.
function telas(out: HTMLElement, A: Analise) {
  const f = pagina.saida;
  if (f) f(out, A); else out.innerHTML = '';
}

/** leitura do Claude (botão do Resumo): devolve o texto aos pedaços por onText; o erro vira texto também */
async function askClaude(A: Analise, onText: (t: string) => void) {
  onText('Lendo o deck…');
  const resumo = [
    `Comandante: ${A.cmds.map((c: Carta) => c.name).join(' + ')} (cores ${[...A.ident].join('') || 'incolor'}). ${A.total} cartas, custo médio ${A.avgMV.toFixed(2)}, ${A.lands} terrenos.`,
    'Funções: ' + A.refs.map(r => `${r.n} ${fmt(r.have)} (faixa ${r.lo}-${r.hi})`).join('; '),
    'Temas: ' + A.themes.slice(0, 4).map(t => `${t.n} ${t.cards.length}${t.cmd ? ' (do comandante)' : ''}`).join('; '),
    `Dependência do comandante: ${A.cmdSupport.length} cartas no tema dele. Auras/equipamentos: ${A.voltronCards.length}. Bracket estimado ${A.bracket}.`,
    'Problemas apontados: ' + A.issues.map(i => i.t).join(' | '),
    'Lista: ' + A.uniq.map((c: Carta) => c.name).join('; '),
  ].join('\n');
  try {
    await SAMPLE(`Você é um professor de Commander (Magic: The Gathering) ajudando um jogador brasileiro a APRENDER a montar decks. Ele não quer que você monte o deck por ele: quer entender o raciocínio.\n\nAnálise automática do deck dele:\n${resumo}\n\nEscreva em português do Brasil, em até 3 parágrafos curtos: 1) como esse deck ganha e se o plano está claro; 2) o ponto mais fraco e o raciocínio para corrigir, citando tipos de carta e não uma lista pronta; 3) um hábito de construção que ele deve treinar. Pode discordar da análise automática se a lista mostrar outra coisa. Não invente cartas que não estão na lista.`, { onText: ({ text }: { text: string }) => onText(text) });
  } catch (e: any) { onText(e && e.code === 'rate_limited' ? 'Muitas perguntas seguidas. Espere um pouco.' : 'Não deu para perguntar agora.'); }
}

if (pagina.raioX) (pagina.raioX as any).CONCEITOS = CONCEITOS;
function loadConcept(A: Analise) { est.conc = { text: '', man: {}, mode: 'seguir', lock: '', test: '', br: '', teto: '', tetoCarta: '' }; try { const s = localStorage.getItem(concKey(A)); if (s) est.conc = Object.assign(est.conc, JSON.parse(s)); } catch (e) {} }
function saveConcept(A: Analise) { try { localStorage.setItem(concKey(A), JSON.stringify(est.conc)); } catch (e) {} }

// painel "Quantos terrenos": a fórmula do Karsten pura e a ajustada lado a lado, com a conta
function terrenosHTML(A: Analise) {
  const F = A.terrF; if (!F) return '';
  const lst = (a: string[]) => a.length ? a.slice(0, 14).map(n => esc(n)).join(', ') + (a.length > 14 ? ` e mais ${a.length - 14}` : '') : 'nenhuma';
  const veredito = (tem: number, rec: number) => { const d = tem - rec; return Math.abs(d) < 1 ? ['na conta', 'good'] : d < 0 ? [`${fmtD(-d)} a menos`, d <= -2 ? 'bad' : 'warn'] : [`${fmtD(d)} a mais`, d >= 3 ? 'warn' : 'info']; };
  const col = (tit: string, rec: number, tem: number, linhas: (string | number)[][], nota: string) => { const [v, k] = veredito(tem, Math.round(rec)); return `<div class="tf-col"><h3>${tit}</h3>
    <div class="tiles"><div class="tile info"><b>${fmtD(rec)}</b><span>terrenos pela conta (≈ ${Math.round(rec)})</span></div><div class="tile ${k}"><b>${tem % 1 ? fmtD(tem) : tem}</b><span>no deck: ${v}</span></div></div>
    <table class="tf-conta"><tbody>${linhas.map(([a, b]) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`).join('')}</tbody></table><p class="note">${nota}</p></div>`; };
  const base = [['base', '31,42'], [`+ 3,13 × ${fmtD(F.media, 2)} (custo médio)`, '+' + fmtD(3.13 * F.media, 2)], [`− 0,28 × ${F.barato} (compra/ramp ≤ 2)`, '−' + fmtD(0.28 * F.barato, 2)]].concat(F.mox?.length ? [[`− ${F.mox.length} Mox (mana de graça que fica: vale um terreno inteiro)`, '−' + fmtD(F.moxDesc, 2)]] : []);
  const pura = col('Fórmula pura', F.pura, F.temPura, base.concat([['= terrenos', fmtD(F.pura, 2)]]), `No deck: ${F.lands} terrenos${F.mdfc ? ` + ${F.mdfc} de duas faces contadas inteiras` : ''}.`);
  const ajs = F.ajustes.length ? F.ajustes.map((a: { t: string; v: number }) => [a.t.replace(/: \+1.*/, ''), (a.v > 0 ? '+' : '−') + fmtD(Math.abs(a.v), 0)]) : [['nenhum ajuste se aplica', '+0']];
  const ajust = col('Com os ajustes', F.ajust, F.temAjust, base.concat(ajs, [['= terrenos', fmtD(F.ajust, 2)]]), `No deck: ${F.lands} terrenos${F.mdfc ? ` + ${F.mdfc} de duas faces valendo meio terreno cada` : ''}. Ajustes: +1 se o comandante custa 6 ou mais (a fórmula só olha as 99); carta de duas faces com terreno no verso vale meio terreno.`);
  return `<section class="panel"><h2>Quantos terrenos</h2>
    <p class="lead">Fórmula do Frank Karsten (ChannelFireball): terrenos = 31,42 + 3,13 × custo médio das cartas que não são terreno − 0,28 × cartas de compra ou ramp que custam até 2. As duas versões ficam lado a lado; a Mesa simulada joga as duas para comparar.</p>
    <p class="note">Conta: ${F.n} cartas que não são terreno somam ${fmtD(F.soma, 0)} manas, custo médio ${fmtD(F.media, 2)}. Ramp até 2 (${F.ramp2.length}): ${lst(F.ramp2)}. Compra até 2 (${F.compra2.length}): ${lst(F.compra2)}. Ramp que só vale uma vez ou depende de algo (rituais, Ragavan) não entram; Everflowing Chalice conta pelo custo de um marcador (2).${F.mox?.length ? ` Mox (custa 0 e fica no campo: ${lst(F.mox)}) vale um terreno inteiro.` : ''}</p>
    <div class="grid2">${pura}${ajust}</div>
    <p class="note"><b>Para comparar com a prática:</b> os decks médios do EDHREC (382 decks, os comandantes mais jogados de cada tema, tribo, bracket e orçamento) com custo médio ${fmtD(F.media, 2)} jogam ${fmtD(F.edh)} terrenos (${String(TERR_EDH.a).replace('.', ',')} + ${String(TERR_EDH.b).replace('.', ',')} × custo médio; erro médio de 1,2 terreno). É só referência: a Mesa simulada joga essa quantidade ao lado das fórmulas para medir qual rende mais.</p>
    <p class="note">O Raio-X usa a ajustada nas faixas e no Montar até você escolher.</p></section>`;
}
// a tela Trocas (Trocas.svelte) escuta e se refaz: a ideia mudou, travou uma carta ou o EDHREC chegou
function rerenderTrocas(A: Analise) { document.dispatchEvent(new CustomEvent('raiox:trocas', { detail: A })); }


// ---------- plano do comandante: o que cada carta faz por ele, lendo o texto (19/11/2026) ----------
// Princípio: a carta vale pelo que adianta o plano (comandante cedo, atacando, forte e protegido), não por ser do tema.
let SWAPS: Troca[] = [], SWAP_ON: boolean[] = [];
function swapBox(name: string, tag: string) {
  const c = C(name); if (!c) return '';
  const ia = papelIA(c.name);
  const roles = [...rolesOf(c)].filter(k => k !== 'body').map(k => ROLES.find(r => r.k === k)!.n).slice(0, 3);
  return `<div class="cbox"><span class="ctag ${tag === 'SAI' ? 'out' : 'in'}">${tag}</span><div class="cimg" data-swimg="${esc(name)}"><span class="note">…</span></div>
    <div><button class="cn" data-card="${esc(name)}"><b>${esc(name)}</b></button><div style="margin-top:4px">${manaHTML(c.m)} <span class="note">${esc(c.t)}</span></div>
    ${ia && ia.r ? `<p class="note" style="margin:6px 0 0">${esc(ia.r)}</p>` : ''}
    <div class="chips" style="margin-top:6px">${roles.map(r => `<span class="tag">${esc(r)}</span>`).join('')}</div>
    <p class="note" style="margin:6px 0 0">${c.r ? `Nº ${c.r.toLocaleString('pt-BR')} entre as mais jogadas` : 'Quase não aparece em decks de Commander'}${c.usd ? ` · ${brl(c.usd, 1)} ${temMyp(c.name) ? `no ${fonteMyp()}` : '(Scryfall convertido)'}` : ''}</p></div></div>`;
}
// por que esta carta no lugar daquela: comparação direta das duas
function compareText(A: Analise, s: Troca) {
  const o = C(s.out), n = C(s.inn); if (!o || !n) return '';
  const ia = papeisIA();
  const lo = roleNames(o).map(x => x.toLowerCase()), ln = roleNames(n).map(x => x.toLowerCase());
  const out: any[] = [];
  const front = (c: Carta) => c.o.split('\n//\n')[0];
  // o que a nova faz
  let gain = ln.length ? `${n.name} traz ${listPt(ln)}` : `${n.name} reforça o plano do deck`;
  if (ia[n.name] && ia[n.name].r) gain += ` (${ia[n.name].r.replace(/\.$/, '').toLowerCase()})`;
  out.push(gain + '.');
  // detalhes que fazem diferença
  const no = front(n);
  if (/target (nonland )?permanent|target artifact, creature, enchantment|nonland permanent/i.test(no) && /Destroy|Exile|Return|shuffles/i.test(no)) out.push('Responde a qualquer tipo de ameaça, não só a criaturas.');
  else if (/artifact or enchantment|artifact and enchantment/i.test(no)) out.push('Serve contra artefatos e encantamentos, que costumam ser as peças que travam a mesa.');
  if (/Destroy all|Exile all|each creature|All creatures get -/i.test(no)) out.push('Zera a mesa quando alguém dispara na frente.');
  if ((/Instant/.test(n.t) || /\bFlash\b/.test(no)) && !isLand(n)) out.push('Pode ser usada no turno dos outros, na hora em que a ameaça aparece.');
  if (/Whenever[^.]*draw a card|At the beginning of[^.]*draw/i.test(no)) out.push('Compra mais de uma vez, então rende mais quanto mais tempo fica na mesa.');
  if (isLand(n) && ln.length) out.push('E ainda é um terreno: dá para jogar como terreno quando a remoção não for necessária.');
  if (isLand(n)) { const cols = n.pm.replace(/[^WUBRG]/g, '').split('').filter((x: string) => A.ident.has(x)); if (cols.length) out.push(`Faz ${listPt(cols.map((x: string) => COLORNAME[x].toLowerCase()))}${TAPPED_RX(n) ? '' : ' e entra desvirado'}.`); }
  if (!isLand(n) && !isLand(o)) {
    if (n.v < o.v) out.push(`Custa ${o.v - n.v} a menos (${n.v} contra ${o.v}), então chega mais cedo na partida.`);
    else if (n.v > o.v + 1) out.push(`Custa ${n.v - o.v} a mais, mas cobre um buraco que a outra não cobre.`);
  }
  const th = [...themesOf(n, A.cmdThemes)].filter(t => A.cmdThemes.has(t)).map(t => THEMES.find(x => x.k === t)!.n.toLowerCase());
  if (th.length) out.push(`De quebra, conversa com ${listPt(th)}, o tema do comandante.`);
  // o que se perde
  if (isLand(o)) out.push(`Você perde um terreno ${/Basic/.test(o.t) ? 'básico' : ''} que estava sobrando.`.replace('  ', ' '));
  else if (lo.length) {
    const keep = [...rolesOf(o)].filter(k => k !== 'body' && k !== 'enabler').map(k => { const r = A.refs.find(x => x.k === k); const have = (A.byRole[k] || []).reduce((p, [, q]) => p + q, 0); return r ? `${r.n.toLowerCase()} fica em ${fmt(have - 1)}` : null; }).filter(Boolean) as string[];
    out.push(`Em troca, sai ${o.name}, que dava ${listPt(lo)}${keep.length ? `; mesmo sem ela, ${listPt(keep)}` : ''}.`);
  } else out.push(`Em troca, sai ${o.name}, que ${ia[o.name] && ia[o.name].r ? 'hoje ' + ia[o.name].r.replace(/\.$/, '').toLowerCase().replace(/^([a-zà-ú])/, (m: string) => m) : 'não cumpre nenhuma função clara no deck'}.`);
  if (n.r && (!o.r || n.r < o.r / 3)) out.push(`Ela também aparece em muito mais decks de Commander (nº ${n.r.toLocaleString('pt-BR')} entre as mais jogadas${o.r ? `, contra nº ${o.r.toLocaleString('pt-BR')}` : ''}), sinal de que a comunidade acha que rende mais.`);
  return out.join(' ');
}

// o que a troca faz pelo plano do comandante (lido do texto das duas cartas)
const USA_CMD = false; // 20/11: as trocas seguem só o tema; o plano do comandante sai da tela (volta pondo true)
function planoTroca(A: Analise, s: Troca) {
  if (!USA_CMD) return '';
  const P = A.plano; if (!P || !P.ativo) return '';
  const pi = valorPlano(A, C(s.inn)!), po = valorPlano(A, C(s.out)!);
  const bits: any[] = [];
  if (pi.why.length) bits.push(`${s.inn}: ${pi.why.join('; ')}`);
  if (po.why.length) bits.push(`${s.out}: ${po.why.join('; ')}`);
  if (!bits.length) return '';
  const d = pi.v - po.v, tom = d >= 1 ? 'adianta o plano' : d <= -1 ? 'atrasa o plano (só faça se a função que falta pesar mais)' : 'quase neutra para o plano';
  return `<dt>Pelo plano de ${esc(P.nome)}</dt><dd>${esc(bits.join('. '))}. <b>Troca ${tom}.</b></dd>`;
}
function edhTroca(A: Analise, s: Troca) {
  if (!A.edh) return '';
  const temas = A.edh!.pags.map(p => EDH_TEMA_N(p.k, A.edh!.tribo)).join(' / ');
  const f = (n: string) => { const x = edhCarta(A.edh, C(n)!); return x ? `${Math.round(100 * x.inc)}% dos decks do tema contra ${Math.round(100 * x.base)}% em geral (sinergia ${x.syn >= 0 ? '+' : ''}${Math.round(100 * x.syn)}%)` : 'não aparece nas listas do tema'; };
  const d = edhNota(A.edh, C(s.inn)!) - edhNota(A.edh, C(s.out)!);
  const tom = d >= 0.12 ? 'serve mais à ideia' : d <= -0.12 ? 'a que sai serve mais à ideia: só faça se a função que falta pesar mais' : 'empate para a ideia';
  return `<dt>Sinergia com a ideia (EDHREC, decks ${esc(temas)} ${esc(A.edh.cor)})</dt><dd>${esc(s.inn)}: ${f(s.inn)}. ${esc(s.out)}: ${f(s.out)}. <b>Troca ${tom}.</b></dd>`;
}
function edhBox(A: Analise) {
  const nome = A.plano ? A.plano.nome : 'o comandante';
  const cm = EDH_LIGADO && A.cmds.length ? edhJa(edhCmdCam(A.cmds.map((c: Carta) => c.name))) : null;
  const bits: any[] = [];
  if (A.edh) bits.push(`A sinergia de cada troca é medida contra a sua ideia: decks ${A.edh!.pags.map(p => EDH_TEMA_N(p.k, A.edh!.tribo)).join(', ')} ${A.edh.cor} no EDHREC (quanto a carta aparece neles a mais que nos decks dessas cores em geral).`);
  if (cm && cm.tags.length) bits.push(`Só para comparar, no EDHREC quem joga ${nome} costuma ir de: ${cm.tags.map(([t, n]: [string, number]) => `${t} (${n.toLocaleString('pt-BR')})`).join(', ')}. Isso não muda as trocas.`);
  return bits.length ? `<p class="note">${esc(bits.join(' '))}</p>` : '';
}
/** T28: o quadro do plano (aba Análise › Plano e cortes, e a ideia nas Trocas): qual é, de onde veio e o que ele quer.
 *  O texto sai do catálogo (planos.ts: nome, frase, quer). */
function planoQuadro(A: Analise, ondeIdeia: 'aqui' | 'trocas') {
  const P = A.plano; if (!P) return '';
  const tribo = P.tribo || (A.tribe ? A.tribe[0] : null);
  const nomes = (ks: string[]) => ks.map(k => { const p = planoPorK(k)!; return k === 'tribo' && tribo ? `Tribo (${tribo})` : p.n; });
  const ir = ondeIdeia === 'aqui' ? 'na caixa acima' : 'em <a href="#trocas">Trocas › A ideia do deck</a>';
  const pistas = P.pistas.length ? `<p class="note">Pelas cartas, o deck parece: ${esc(nomes(P.pistas).join(', '))}. Isso não liga o plano sozinho (a lista pode estar mal montada); se for essa a ideia, escreva ${ir}.</p>` : '';
  if (P.fonte === 'nenhum') return `<div class="plano-box plano-sem"><b>Não sei o plano deste deck</b><p>O texto de ${esc(P.nome)} não aponta um jeito de ganhar e o Raio-X não usa a própria lista como prova. Me diga a ideia ${ir} (por exemplo: "fichas e um finalizador", "equipar o comandante e bater", "aristocratas"). Sem ela, as trocas olham só as funções.</p>${pistas}</div>`;
  const fonte = P.fonte === 'ideia'
    ? `Fonte: <b>a sua ideia</b> (li ${esc(P.ideiaLida.map((x: string) => '"' + x + '"').join(', '))}).`
    : `Fonte: <b>palpite pelo texto de ${esc(P.nome)}</b>. Se o deck quer outra coisa, escreva a ideia ${ir}: ela manda no plano.`;
  const frase = P.frase || `${P.nome} joga ${nomes(P.ativos).join(' + ').toLowerCase()}`;
  // T30: a mistura com o peso de cada plano ("Punir mão 60% · Dreno 40%"); um plano só fica sem porcentagem
  const mistura: { k: string; pct: number; forca: number; nDeck: number }[] = P.mistura || [];
  const titulo = mistura.length > 1 ? mistura.map(m => `${nomes([m.k])[0]} ${Math.round(100 * m.pct)}%`).join(' · ') : nomes(P.ativos).join(' + ');
  const comoPesa = mistura.length > 1 ? `<p class="note">Peso de cada plano: a força com que ${esc(P.nome)} o liga (inteira, ou meia quando o serve de lado${mistura.some(m => m.forca < 1) ? `: ${esc(nomes(mistura.filter(m => m.forca < 1).map(m => m.k)).join(', ').toLowerCase())}` : ''}) e quantas cartas do deck servem a ele (${esc(mistura.map(m => `${nomes([m.k])[0].toLowerCase()} ${m.nDeck}`).join(', '))}). A nota de cada carta soma o que ela vale em cada plano nessa proporção.</p>` : '';
  return `<div class="plano-box"><b>O plano: ${esc(titulo)}</b><p>${esc(frase)}.</p><p class="note">${fonte}</p>${comoPesa}${P.quer.length ? `<p>O que o plano quer:</p><ul>${P.quer.map((q: string) => `<li>${esc(q)}</li>`).join('')}</ul>` : ''}${pistas}</div>`;
}
function planoBox(A: Analise) {
  if (!USA_CMD) return '';
  const P = A.plano; if (!P || !P.ativo || !P.quer.length) return edhBox(A);
  const o = P.frase || `${P.nome} vence atacando`;   // T27: frase vem do catálogo de planos
  return `<div class="plano-box"><b>O plano de ${esc(P.nome)}</b><p>${esc(o)}. Cada turno que ele demora a entrar ou a atacar armado custa a partida. As trocas abaixo protegem e procuram o que adianta isso:</p><ul>${P.quer.map((q: string) => `<li>${esc(q)}</li>`).join('')}</ul><p class="note">Cartas do tema não ficam só por serem do tema: uma aura cara que dá pouco pode sair, e uma barata com evasão ou proteção fica.</p>${edhBox(A)}</div>`;
}
// ---------- gráficos das trocas (linguagem do Grimório Arena: KPI, trilho com a média, colunas, réguas) ----------
const pctTxt = (v: number | null | undefined) => (v == null ? '—' : (100 * v).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%');
const ptsTxt = (d: number) => (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const swKey = (s: Troca) => s.out + '→' + s.inn;
function teste() { const T = pagina.teste; return T && T.deck === LAST ? T : null; }
function testeDe(s: Troca) { const T = teste(); return T ? T.pares.find(t => t.out === s.out && t.inn === s.inn) || null : null; }
function onKeys() { return SWAPS.filter((s, i) => SWAP_ON[i]).map(swKey).sort().join('|'); }
function kpi(rot: string, antes: any, depois: any, nota?: string, tom?: string) {
  const mudou = depois != null && depois !== antes;
  return `<div class="kpi${tom ? ' destaque ' + tom : ''}"><span class="k">${rot}</span><b>${mudou ? `<span class="de">${antes}</span><span class="seta">→</span>${depois}` : antes}</b><small>${nota}</small></div>`;
}
function swapSum(A: Analise) {
  let p = A.price, gc = A.gc.length;
  SWAPS.forEach((s, i) => { if (!SWAP_ON[i]) return; const a: any = C(s.inn) || {}, b: any = C(s.out) || {}; p += (a.usd || 0) - (b.usd || 0); gc += (a.gc ? 1 : 0) - (b.gc ? 1 : 0); });
  const tgt = +est.conc.br, teto = +est.conc.teto;
  const passou = teto > 0 && p * est.usdBrl > teto + 0.5;
  const dP = (p - A.price) * est.usdBrl;
  const precoNota = teto > 0 ? (passou ? `ainda acima do teto de R$ ${teto.toLocaleString('pt-BR')}` : `dentro do teto de R$ ${teto.toLocaleString('pt-BR')}`) : Math.abs(dP) < 1 ? 'as trocas quase não mudam o preço' : dP < 0 ? `economiza R$ ${Math.round(-dP).toLocaleString('pt-BR')}` : `soma R$ ${Math.round(dP).toLocaleString('pt-BR')}`;
  const precoTom = passou ? 'ruim' : Math.abs(dP) < 1 ? '' : dP < 0 ? 'bom' : (teto > 0 ? '' : 'ruim');
  // vitórias: do teste pareado da Mesa simulada, se ele foi feito com as trocas marcadas agora
  const T = teste(); let vit;
  if (!T) vit = `<div class="kpi vazio"><span class="k">Vitórias na mesa simulada</span><b>—</b><small>Ainda sem teste. <button class="btn small" data-swtest>Testar as trocas marcadas</button></small></div>`;
  else {
    const igual = T.testadas.slice().sort().join('|') === onKeys();
    if (T.todas && igual) { const t = T.todas, sig = Math.abs(t.d) > 1.5 * t.se; vit = kpi('Vitórias na mesa simulada', pctTxt(T.base), pctTxt(t.wr), `${ptsTxt(t.d)} pontos (ruído ±${t.se.toFixed(1).replace('.', ',')}) em ${T.N.toLocaleString('pt-BR')} partidas`, sig ? (t.d > 0 ? 'bom' : 'ruim') : ''); }
    else vit = kpi('Vitórias na mesa simulada', pctTxt(T.base), null, `com a lista atual. O teste foi feito com outras trocas marcadas: <button class="btn small" data-swtest>Testar de novo</button>`, '');
  }
  const brTom = tgt && tgt !== A.bracket ? 'bom' : '';
  const gcTom = gc > A._gcMax ? 'ruim' : gc !== A.gc.length ? 'bom' : '';
  return vit
    + kpi('Preço do deck', brlTxt(A.price), Math.abs(dP) >= 1 ? brlTxt(p) : null, precoNota + ` · preços do ${fonteMyp()}`, precoTom)
    + kpi('Bracket', String(A.bracket), tgt && tgt !== A.bracket ? String(tgt) : null, tgt ? 'alvo que você escolheu' : 'estimado pela lista', brTom)
    + kpi('Game changers', String(A.gc.length), gc !== A.gc.length ? String(gc) : null, A._gcMax === 0 ? `o Bracket ${A._tgt} não aceita nenhuma` : A._gcMax === 3 ? 'o Bracket 3 aceita até 3' : 'o Bracket 4 não tem limite', gcTom);
}
// funções e curva: hoje × com as trocas marcadas
function swapGraf(A: Analise) {
  const n = SWAP_ON.filter(Boolean).length;
  const B = n ? analisar(newList(A), A.cmds.map((c: Carta) => c.name), A.ideia) : A;
  const reguas = A.refs.map(r => {
    const r2 = (B.refs || []).find(x => x.k === r.k) || r;
    const max = Math.max(r.hi * 1.35, r.have, r2.have) + 1, x = (v: number) => (100 * v / max).toFixed(1) + '%';
    const mudou = r2.have !== r.have, dentro = (v: number) => v >= r.lo && v <= r.hi;
    const tom = !mudou ? '' : dentro(r2.have) && !dentro(r.have) ? 'bom' : !dentro(r2.have) && dentro(r.have) ? 'ruim' : Math.abs(r2.have - (r.lo + r.hi) / 2) < Math.abs(r.have - (r.lo + r.hi) / 2) ? 'bom' : 'ruim';
    return `<div class="rg${mudou ? '' : ' igual'}"><span class="rg-n">${esc(r.n)}</span>
      <span class="rg-t" title="Faixa comum: ${r.lo}–${r.hi}"><span class="rg-band" style="left:${x(r.lo)};width:calc(${x(r.hi)} - ${x(r.lo)})"></span><i class="rg-hoje" style="left:${x(r.have)}"></i>${mudou ? `<i class="rg-dep ${tom}" style="left:${x(r2.have)}"></i>` : ''}</span>
      <span class="rg-v">${fmt(r.have)}${mudou ? ` <span class="seta">→</span> <b class="${tom}">${fmt(r2.have)}</b>` : ''}</span></div>`;
  }).join('');
  const cmax = Math.max(1, ...A.curve, ...B.curve);
  const curva = A.curve.map((q, v) => { const q2 = B.curve[v], d = q2 - q; return `<div class="col" title="Custo ${v}${v === 7 ? '+' : ''}: ${q} hoje${d ? `, ${q2} com as trocas` : ''}"><span class="col-q">${q2}${d ? `<small class="${d > 0 ? 'mais' : 'menos'}">${d > 0 ? '+' : '−'}${Math.abs(d)}</small>` : ''}</span><span class="col-b"><i class="antes" style="height:${(100 * q / cmax).toFixed(1)}%"></i><i class="dep" style="height:${(100 * q2 / cmax).toFixed(1)}%"></i></span><span class="col-l">${v}${v === 7 ? '+' : ''}</span></div>`; }).join('');
  const mv = B.avgMV - A.avgMV;
  return `<div class="graf2">
    <div class="gbox"><h3>Funções: hoje × com as trocas</h3><p class="note">A faixa clara é o normal para Commander. <span class="lg-hoje"></span> hoje · <span class="lg-dep"></span> com as ${n} troca${n === 1 ? '' : 's'} marcada${n === 1 ? '' : 's'}.</p><div class="reguas">${reguas}</div></div>
    <div class="gbox"><h3>Curva de mana</h3><p class="note"><span class="lg-antes"></span> hoje · <span class="lg-dep"></span> com as trocas. Custo médio ${A.avgMV.toFixed(2).replace('.', ',')}${Math.abs(mv) >= 0.005 ? ` <span class="seta">→</span> <b>${B.avgMV.toFixed(2).replace('.', ',')}</b>` : ''}.</p><div class="curva2">${curva}</div></div>
  </div>`;
}
// em cada troca: sai × entra na mesa, no bolso e nas funções
function swapNums(A: Analise, s: Troca) {
  const o = C(s.out), n = C(s.inn); if (!o || !n) return '';
  const t = testeDe(s), T = teste();
  let mesa;
  // banco de 30 (raiox:soTodas, v0.196.1): só base × todas, a troca sozinha não foi jogada (sem cSai/cEntra/d)
  if (t && T && t.cSai && t.cEntra && t.d != null) {
    const ref = T.base, linhas = [[s.out, t.cSai, 'sai'], [s.inn, t.cEntra, 'entra']];
    const max = Math.max(0.05, ref * 2, ...linhas.map(l => (l[1].wr || 0) * 1.15));
    mesa = linhas.map(([nm, c, k]) => `<div class="vs-l"><span class="vs-n ${k}">${esc(nm)}</span><span class="trilho">${c.wr != null ? `<i class="${c.wr >= ref ? 'bom' : 'ruim'}" style="width:${(100 * c.wr / max).toFixed(1)}%"></i>` : ''}<span class="ref" style="left:${(100 * ref / max).toFixed(1)}%" title="Média do deck: ${pctTxt(ref)}"></span></span><span class="vs-p">${pctTxt(c.wr)}</span><span class="vs-j" title="partidas em que a carta apareceu">${c.j}</span></div>`).join('')
      + `<p class="note vs-r">Vence quando a carta aparece; o tracinho dourado é a média do deck (${pctTxt(ref)}). A troca: <b class="${t.ok ? 'bom' : t.d < -1.5 * t.se ? 'ruim' : ''}">${ptsTxt(t.d)} pontos</b> (±${t.se.toFixed(1).replace('.', ',')}).</p>`;
  } else mesa = `<p class="note">${t && T ? 'Esta troca foi testada só junto com as outras (o teste de cada uma ficou de fora).' : T ? 'Esta troca não estava marcada (ou mudou de carta) no último teste.' : 'Ainda sem teste.'} <button class="btn small" data-swtest>Testar na mesa simulada</button></p>`;
  // preço: barra que vai para a esquerda (economiza) ou para a direita (soma), na escala da maior troca
  const dv = ((n.usd || 0) - (o.usd || 0)) * est.usdBrl;
  const escala = Math.max(5, ...SWAPS.map(x => Math.abs(((C(x.inn) || {}).usd || 0) - ((C(x.out) || {}).usd || 0)) * est.usdBrl));
  const w = Math.min(50, 50 * Math.abs(dv) / escala).toFixed(1);
  const bolso = `<div class="pbar"><span class="pb-t"><i class="${dv < 0 ? 'eco' : 'soma'}" style="${dv < 0 ? `right:50%` : `left:50%`};width:${w}%"></i><span class="pb-0"></span></span><span class="pb-v ${Math.abs(dv) < 0.5 ? '' : dv < 0 ? 'bom' : 'ruim'}">${Math.abs(dv) < 0.5 ? 'mesmo preço' : (dv < 0 ? 'economiza ' : 'soma ') + 'R$ ' + Math.abs(dv).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div><p class="note">${brlTxt(o.usd, 1)} <span class="seta">→</span> ${brlTxt(n.usd, 1)}</p>`;
  // funções: o que ganha e o que perde
  const ks = new Set<string>(A.refs.map(r => r.k)), ro = rolesOf(o), rn = rolesOf(n);
  const fun = [...ks].map(k => { const d = (rn.has(k) ? 1 : 0) - (ro.has(k) ? 1 : 0) + (k === 'lands' ? (isLand(n) ? 1 : 0) - (isLand(o) ? 1 : 0) : 0); return d ? `<span class="fx ${d > 0 ? 'mais' : 'menos'}">${d > 0 ? '+' : '−'}1 ${esc(A.refs.find(r => r.k === k)!.n.toLowerCase())}</span>` : ''; }).join('');
  const mv = !isLand(n) && !isLand(o) && n.v !== o.v ? `<span class="fx ${n.v < o.v ? 'mais' : 'menos'}">custo ${o.v} → ${n.v}</span>` : '';
  return `<div class="sw-num">
    <div><span class="eyebrow">Na mesa simulada</span>${mesa}</div>
    <div><span class="eyebrow">No bolso</span>${bolso}</div>
    <div><span class="eyebrow">Nas funções</span><div class="fxs">${fun + mv || '<span class="note">Mesmas funções medidas.</span>'}</div></div>
  </div>`;
}
function swapImgs(root: ParentNode) { $$('[data-swimg]', root).forEach(el => imgFor(el.dataset.swimg!).then(src => { el.innerHTML = src ? `<img src="${src}" alt="${esc(el.dataset.swimg)}">` : '<span class="note" style="padding:8px;text-align:center">sem imagem</span>'; })); }
function newList(A: Analise) {
  const swapped: Dic = {}; SWAPS.forEach((s, i) => { if (SWAP_ON[i]) swapped[s.out] = s.inn; });
  const names = A.cards.map((c: Carta) => c.name); const done = new Set();
  const out = names.map(n => { if (swapped[n] && !done.has(n)) { done.add(n); return swapped[n]; } return n; });
  const k: Dic = {}; out.forEach(n => (k[n] = (k[n] || 0) + 1));
  return `// Commander\n${A.cmds.map((c: Carta) => '1 ' + c.name).join('\n')}\n// Deck\n${Object.entries(k).map(([n, q]) => `${q} ${n}`).join('\n')}`;
}
// ---------- telas ----------
const SCREENS = ['montar', 'lista', 'resumo', 'trocas', 'funcoes', 'mesa', 'aovivo'];
const SUBS: Dic<string> = { mana: 'funcoes', plano: 'funcoes' }; // Funções, Mana e Plano viraram uma aba só (Análise)
function show(name: string) {
  const sub = SUBS[name] ? name : name === 'funcoes' ? 'funcoes' : null; if (SUBS[name]) name = SUBS[name];
  if (!SCREENS.includes(name)) name = LAST && !LAST.empty ? 'resumo' : 'lista';
  $$('[data-s]').forEach(el => { el.hidden = el.dataset.s !== name; });
  $$('#tabs a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + name ? 'page' : 'false'));
  const noDeck = !LAST || LAST.empty; const em = $('#nodeck'); if (em) em.hidden = !(noDeck && name !== 'lista' && name !== 'montar');
  document.dispatchEvent(new CustomEvent('raiox:tela', { detail: name }));
  $$('.subnav a').forEach(a => a.setAttribute('aria-current', a.dataset.sub === sub ? 'true' : 'false'));
  const alvo = sub && sub !== 'funcoes' && $('#sub-' + sub);
  if (alvo) requestAnimationFrame(() => window.scrollTo(0, alvo.getBoundingClientRect().top + window.scrollY - 90)); else window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => show(location.hash.slice(1)));

// imagens: endereço direto do CDN do Scryfall (cards.scryfall.io, sem limite), descoberto em lotes de até 75 cartas
// pelo /cards/collection. Antes cada imagem era um pedido ao /cards/named, que só aceita ~2 por segundo: com a fila
// de 110 ms, metade voltava barrada (ERR_BLOCKED_BY_ORB) e a carta ficava só com o nome.
// Cache único da página (a Mesa ao vivo usa o mesmo), guardado no navegador em raiox:img como [small, normal, art_crop].
// ampliar carta: um pedido só, na versão grande
const SCRY = (name: string, v?: string) => 'https://api.scryfall.com/cards/named?format=image&version=' + (v || 'normal') + '&exact=' + encodeURIComponent(String(name).split(' // ')[0]);
const IMG_V: Dic<number> = { small: 0, normal: 1, art_crop: 2 };
const IMGC = new Map();
try { for (const [n, v] of Object.entries(JSON.parse(localStorage.getItem('raiox:img') || '{}'))) IMGC.set(n, v); } catch (e) {}
const IMG_NAO = new Set();
const imgKey = (n: string) => String(n).split(' // ')[0];
const IMG_FILA = new Map();
let IMG_T: ReturnType<typeof setTimeout> | null = null, IMG_ULT = 0, IMG_SV: any = null;
function imgGuarda() {
  clearTimeout(IMG_SV);
  IMG_SV = setTimeout(() => { try { localStorage.setItem('raiox:img', JSON.stringify(Object.fromEntries([...IMGC].slice(-4000)))); } catch (e) {} }, 1000);
}
async function imgLote() {
  IMG_T = null;
  const espera = IMG_ULT + 550 - Date.now();
  if (espera > 0) { IMG_T = setTimeout(imgLote, espera); return; }
  const nomes = [...IMG_FILA.keys()].slice(0, 75); if (!nomes.length) return;
  const cbs = nomes.map(n => { const l = IMG_FILA.get(n); IMG_FILA.delete(n); return l; });
  IMG_ULT = Date.now();
  try {
    const r = await fetch('https://api.scryfall.com/cards/collection', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ identifiers: nomes.map(name => ({ name })) }) });
    if (r.status === 429) { nomes.forEach((n, i) => IMG_FILA.set(n, (IMG_FILA.get(n) || []).concat(cbs[i]))); IMG_ULT = Date.now() + 1500; }
    else if (r.ok) {
      const j = await r.json();
      for (const c of j.data || []) {
        const iu = c.image_uris || (c.card_faces && c.card_faces[0] && c.card_faces[0].image_uris); if (!iu) continue;
        const v = [iu.small, iu.normal, iu.art_crop]; IMGC.set(c.name, v); IMGC.set(imgKey(c.name), v);
        for (const f of c.card_faces || []) if (f.name && f.image_uris && !IMGC.has(f.name)) IMGC.set(f.name, [f.image_uris.small, f.image_uris.normal, f.image_uris.art_crop]);   // o outro lado (virada/convertida na Mesa)
      }
      for (const x of j.not_found || []) if (x.name) IMG_NAO.add(x.name);
      imgGuarda();
    }
  } catch (e) {}
  nomes.forEach((n, i) => { if (!IMG_FILA.has(n)) cbs[i].forEach((f: () => void) => f()); });
  if (IMG_FILA.size && !IMG_T) IMG_T = setTimeout(imgLote, 550);
}
function imgFor(name: string, v?: string) {
  if (!name) return Promise.resolve(null);
  const k = imgKey(name), i = IMG_V[v!] != null ? IMG_V[v!] : 1;
  const pega = () => { const t = IMGC.get(name) || IMGC.get(k); return t ? (t[i] || t[1]) : null; };
  if (pega() || IMG_NAO.has(k)) return Promise.resolve(pega());
  return new Promise(res => {
    IMG_FILA.set(k, (IMG_FILA.get(k) || []).concat(() => res(pega())));
    if (!IMG_T) IMG_T = setTimeout(imgLote, 40);   // junta os pedidos da mesma tela num lote só
  });
}
const imgsDe = (nomes: string[]) => Promise.all([...new Set(nomes)].map(n => imgFor(n)));

// imagem que não carregou (sem internet ou carta sem foto): mostra o nome no lugar do ícone quebrado
document.addEventListener('error', (e: any) => {
  const im = e.target; if (!im || im.tagName !== 'IMG') return;
  const box = im.parentElement; if (!box || box.closest('#hov,#pop,#zoom')) return;   // as janelas (src/telas/Janelas.svelte) cuidam das suas
  box.innerHTML = `<span class="noimg">${esc(im.alt || 'sem imagem')}</span>`;
}, true);

// a aba Lista (caixa, Analisar e exemplos) é o src/telas/Lista.svelte; chama RAIOX.run
show(location.hash.slice(1));
// Felipe 03/12 ("quando recarrega a página tudo some"): volta o último deck analisado, na mesma aba (o hash fica na URL)
(() => {
  let sv: { texto: string; cmds: string[] } | null = null;
  try { sv = JSON.parse(localStorage.getItem('raiox:deckAtual') || 'null'); } catch (e) { sv = null; }
  const caixa = $<HTMLInputElement>('#deck-in');
  if (!sv || !sv.texto || !caixa || caixa.value.trim()) return;
  caixa.value = sv.texto;
  run(sv.cmds && sv.cmds.length ? sv.cmds : null, location.hash.slice(1) || 'resumo');
})();
export {};   // é módulo (escopo próprio), não script global
