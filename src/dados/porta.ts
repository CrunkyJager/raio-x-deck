// src/dados/porta.ts — T49 passo 2: porta única dos dados do site. As telas e a análise pedem por aqui, nunca ao window.
// Hoje cada função lê o global do script clássico (cards-db.js, papeis-ia.js…); no passo 3 a porta passa a baixar
// pedaços por identidade de cor (public/db/) e os scripts grandes saem do index.html. Quem chama não muda.
const w = (typeof window !== 'undefined' ? window : globalThis) as any;

/** Banco do Raio-X: {fields, tags, cards: {nome: linha}, alias}. */
export const bancoRaiox = () => w.CARD_DB || MEM;
/** Papéis por carta escritos pela IA: {nome: {p: [...], ...}} (vazio se não carregado). */
export const papeisIA = (): Record<string, any> => w.PAPEIS_IA || PAP;
export const papelIA = (nome: string | null | undefined) => (nome && papeisIA()[nome]) || null;
/** Sinergia por carta (S de 0 a 2,5 por tema). Com o banco no global (scripts clássicos, node) e sem o sinergia-db.js, dá erro:
 *  antes devolvia {} calado e as trocas mudavam sem aviso (auditoria 01/12). Sem global, vem dos pedaços (carregarCores). */
export function sinergia(): Record<string, any> {
  if (w.SINERGIA) return w.SINERGIA;
  if (usaGlobal()) throw new Error('porta: sinergia-db.js não carregado (o CARD_DB está no global, a SINERGIA não)');
  return SIN;
}
/** Preços do MYP Cards: {p: {nome: R$}, data}. */
export const precosMyp = (): { p?: Record<string, number>; data?: string } | null => w.PRECOS_MYP || (IND ? { p: MYP, data: IND.data } : null);
/** T39: decks de exemplo do site = 4 decks montados pelo próprio Raio-X (oponentes.js), de planos diferentes. As listas
 *  médias do EDHREC (exemplos.js) não vão mais ao site (termos de uso, planejamento/licencas.md §4): ficam só para as
 *  ferramentas e os testes offline. {nome do comandante: lista}. */
export const EXEMPLOS_SITE = ['Cloud, Ex-SOLDIER (voltron)', 'Baylen, the Haymaker (tokens)', 'Teysa Karlov (sac)', 'Zada, Hedron Grinder (tribe:goblins)'];
export function exemplos(): Record<string, string> {
  const op = oponentes(), out: Record<string, string> = {};
  for (const k of EXEMPLOS_SITE) if (op[k]) out[k.replace(/ \([^)]*\)$/, '')] = op[k];
  return out;
}
/** Decks de oponente montados pelo próprio Raio-X (oponentes.js, gerado por ferramentas/oponentes.mjs; T24): {nome: lista}. */
export const oponentes = (): Record<string, string> => w.OPONENTES || {};

// ---------- T49 passo 3: pedaços por identidade de cor (db/, gerado por ferramentas/db/pedacos.mjs) ----------
// Enquanto o index.html ainda carrega os scripts grandes, o global vale e nada é baixado. Sem o global, a porta
// baixa db/indice.json (nomes → identidade) e, antes de analisar um deck, os pedaços contidos na identidade dele.
type Indice = { fields: string[]; tags: string[]; alias: Record<string, string>; ci: Record<string, string>; data: string };
let IND: Indice | null = null, MEM: any = null;
const SIN: Record<string, any> = {}, PAP: Record<string, any> = {}, MYP: Record<string, number> = {};
const feitos = new Map<string, Promise<void>>();
const usaGlobal = () => !!w.CARD_DB;
export const chave = (ci: string) => 'WUBRG'.split('').filter(c => (ci || '').includes(c)).join('') || 'C';

/** Baixa o índice (uma vez). Com o global presente, não faz nada. */
// uma promessa só: duas chamadas juntas (análise e Mesa) não baixam duas vezes nem recriam MEM vazio por cima das cartas
let INDP: Promise<void> | null = null;
export function carregarIndice(): Promise<void> {
  if (usaGlobal()) return Promise.resolve();
  return (INDP ??= fetch('db/indice.json').then(r => r.json()).then((i: Indice) => {
    IND = i; MEM = { fields: i.fields, tags: i.tags, alias: i.alias, cards: {} };
  }));
}
/** Todos os nomes do banco (para ler a lista colada), mesmo sem as cartas baixadas. */
export const nomesDoBanco = (): string[] => (usaGlobal() ? Object.keys(w.CARD_DB.cards) : Object.keys(IND ? IND.ci : {}));
/** Identidade de uma carta pelo índice (chave WUBRG ou "C"), sem baixar a carta. */
export const identidadeDe = (nome: string): string | null => (usaGlobal() ? (w.CARD_DB.cards[nome] ? chave(w.CARD_DB.cards[nome][w.CARD_DB.fields.indexOf('ci')]) : null) : (IND && IND.ci[nome]) || null);

/** Garante as cartas de todas as identidades contidas em `ident` (ex.: "RG" → C, R, G, RG). */
export async function carregarCores(ident: string): Promise<void> {
  if (usaGlobal()) return;
  await carregarIndice();
  const cores = chave(ident).replace('C', '').split('').filter(Boolean), ks: string[] = [];
  for (let m = 0; m < 1 << cores.length; m++) ks.push(chave(cores.filter((_, i) => m & (1 << i)).join('')));
  await Promise.all(ks.map(k => {
    if (!feitos.has(k)) feitos.set(k, fetch(`db/${k}.json`).then(r => { if (!r.ok) throw new Error(`porta: db/${k}.json não veio (${r.status})`); return r.json(); }).then((p: Record<string, any>) => {
      for (const [n, e] of Object.entries(p)) { MEM.cards[n] = e.c; if (e.s) SIN[n] = e.s; if (e.i) PAP[n] = e.i; if (e.m != null) MYP[n] = e.m; }
    }).catch(e => { feitos.delete(k); throw e; })); // pedaço que falhou não fica marcado como baixado: a próxima chamada tenta de novo
    return feitos.get(k);
  }));
}
/** Já tem as cartas desta identidade? (sem global: só se todos os pedaços vieram) */
export const temCores = (ident: string) => usaGlobal() || chave(ident).replace('C', '').split('').filter(Boolean).every(c => feitos.has(c)) && feitos.has(chave(ident));
