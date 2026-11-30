// src/dados/porta.ts — T49 passo 2: porta única dos dados do site. As telas e a análise pedem por aqui, nunca ao window.
// Hoje cada função lê o global do script clássico (cards-db.js, papeis-ia.js…); no passo 3 a porta passa a baixar
// pedaços por identidade de cor (public/db/) e os scripts grandes saem do index.html. Quem chama não muda.
const w = (typeof window !== 'undefined' ? window : globalThis) as any;

/** Banco do Raio-X: {fields, tags, cards: {nome: linha}, alias}. */
export const bancoRaiox = () => w.CARD_DB;
/** Papéis por carta escritos pela IA: {nome: {p: [...], ...}} (vazio se não carregado). */
export const papeisIA = (): Record<string, any> => w.PAPEIS_IA || {};
export const papelIA = (nome: string | null | undefined) => (nome && w.PAPEIS_IA && w.PAPEIS_IA[nome]) || null;
/** Sinergia por carta (S de 0 a 2,5 por tema). */
export const sinergia = (): Record<string, any> => w.SINERGIA || {};
/** Preços do MYP Cards: {p: {nome: R$}, data}. */
export const precosMyp = (): { p?: Record<string, number>; data?: string } | null => w.PRECOS_MYP || null;
/** Decks de exemplo e oponentes do EDHREC: {nome: lista}. */
export const exemplos = (): Record<string, string> => w.EXEMPLOS || {};
export const oponentesEdhrec = (): Record<string, any> => w.OPONENTES_EDHREC || {};
