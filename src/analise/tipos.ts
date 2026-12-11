// src/analise/tipos.ts — T61: Tipos da análise (Carta, Analise, Troca…). Saiu do analise.ts sem mudar o código.


/** Carta como a análise lê do cards-db.js (C). */
export interface Carta { name: string; m: string; v: number; t: string; o: string; ci: string; r: number; gc: boolean; pm: any; usd: any; ban: boolean; tags: string[]; p: string }
/** Resultado de analisar(): saco de campos montado aos poucos; os principais têm tipo, o resto fica aberto. */
export interface Analise {
  [k: string]: any; cmds: Carta[]; ident: Set<string>; cards: Carta[]; uniq: Carta[]; unknown: string[]; total: number; issues: Problema[];
  refs: Ref[]; themes: TemaDeck[]; byRole: Dic<[string, number][]>; curve: number[]; legendCandidates: string[]; cmdThemes: Set<string>;
  tribe: [string, number] | null; tribos?: string[]; edh: Ideia | null; price: number; pricey: Carta[];
  /** T28: a ideia escrita que a análise usou para o plano ('' = nenhuma) */
  ideia: string;
}
/** Um problema do deck (aba Resumo): gravidade 1–3, área, texto; nas funções, qual e quanto falta. */
export interface Problema { sev: number; area: string; t: string; role?: string; gap?: number }
/** Faixa de uma função (terrenos, ramp, compra…): quanto o deck tem e quanto se recomenda. */
export interface Faixa { k: string; n: string; lo: number; hi: number; [k: string]: any }
export interface Ref extends Faixa { have: number; why: string }
/** Tema que aparece no deck (THEMES + as cartas e se o comandante puxa). */
export interface TemaDeck { k: string; n: string; rx: RegExp; cards: string[]; cmd: boolean; [k: string]: any }
/** Página do EDHREC já lida (edhLe). */
export interface PaginaEdh { t: number; n: number; cards: Dic<{ inc: number; syn: number }>; tags: [string, number][] }
/** A ideia do deck medida no EDHREC: as páginas de tema já carregadas (edhIdeia). */
export interface Ideia { pags: { k: string; cam: string; d: PaginaEdh }[]; cor: string; tribo: string | null | undefined; carrega: Promise<unknown> | null }
export type Dic<T = any> = Record<string, T>;
/** Uma troca sugerida: sai `out`, entra `inn`, com o porquê de cada lado e as alternativas. */
export interface Troca { goal: string; out: string; inn: string; whyOut: string; whyIn: string; alts: string[]; altsOut: string[]; on?: boolean; [k: string]: any }
/** A ideia do deck que a pessoa escreveu (Trocas): texto, ligados/desligados à mão, modo, travas, teste, bracket e tetos. */
export interface Conceito { text: string; man: Dic<boolean>; mode: string; lock: string; test: string; br: string; teto: string; tetoCarta: string }
