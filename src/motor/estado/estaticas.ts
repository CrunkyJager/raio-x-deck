// src/motor/estado/estaticas.ts — peças das estáticas contínuas que mudam o objeto inteiro (T18, 02/12/2026).
// "Enchanted permanent is a [cor] [tipo] with base P/R [n/n] and loses all other abilities" (Kenrith's Transformation,
// Darksteel Mutation, Amphibian Downpour, Imprisoned in the Moon, Super State; Song of the Dryads com terreno básico).
// Quem lê cada camada: tipo e P/R base no M.dadoDe (4, 7b; base.ts tipoEquip, índice I.tp), a perda no perdeTs (6;
// dados.ts), a cor pelo I.cor (5), kw/habil/P-R somado pelas camadas (dados.ts camadas0). Só funções puras: sem M.
import type { Estatica } from '../nucleo';

export const TERRA_BASICA = new Set(['Plains', 'Island', 'Swamp', 'Mountain', 'Forest']);
const temBasica = (s: Estatica) => (s.sub || []).some((x: string) => TERRA_BASICA.has(x));

/** a estática da equipada muda tipo ou P/R base (camadas 4/7b)? */
export const equipMuda = (s: Estatica) => !!(s.tipo || s.sub || s.tiraTipo) || Number.isInteger(s.pBase) || typeof s.nome === 'string';
/** campos de camada 4/7b da equipada (o resto passa pelo contOk como estática comum) */
export const EQ_K = new Set(['tipo', 'sub', 'trocaSub', 'tiraTipo', 'pBase', 'rBase', 'nome']);   // nome: "is named X" (Witness Protection, 201.2)
/** a estática sem os campos de camada 4/7b (o resto é validado como estática comum) */
const SEM = new WeakMap<object, Estatica>();
export const semEquip = (s: Estatica) => {
  let r = SEM.get(s); if (!r) SEM.set(s, (r = Object.fromEntries(Object.entries(s).filter(([k]) => !EQ_K.has(k))) as Estatica)); return r; };
/** além do tipo, dá alguma coisa que as camadas 5–7c leem? */
export const equipMais = (s: Estatica) => s.p !== undefined || s.r !== undefined || (s.kw || []).length > 0 || !!s.habil
  || s.cores !== undefined || !!s.tiraTudo;

/** a parte de tipo e P/R base que o M.dadoDe aplica (misto); tiraTudo só com terreno básico (como a Blood Moon, 305.7) */
// P/R base junto do tipo dado a 'este' (7b, "is a 7/7 Dragon God creature": Grand Master of Flowers); só de criatura
export const ptBaseOk = (s: Estatica) => s.pBase === undefined ? s.rBase === undefined
  : Number.isInteger(s.pBase) && Number.isInteger(s.rBase) && (s.tipo || []).includes('Creature');
export const equipTipo = (s: Estatica) => ({
  tipo: s.tipo, sub: s.sub, se: s.se, trocaSub: s.trocaSub, tiraTipo: s.tiraTipo,
  ...(Number.isInteger(s.pBase) ? { pt: [s.pBase, s.rBase] } : {}),
  ...(s.tiraTudo && temBasica(s) ? { tiraTudo: true } : {}), ...(typeof s.nome === 'string' ? { nome: s.nome } : {}),
});

/** fonte de "perde todas as habilidades" (613.1f) lida no perdeTs. Terreno básico: no misto (camada 4, 305.7);
 *  com tipo/sub, só a da equipada (Kenrith's Transformation): a de filtro com tipo ainda não é lida */
export const PERDE_OK = (s: Estatica) => s.modo === 'continuo' && s.tiraTudo === true && !temBasica(s)
  && (s.afeta === 'equipada' || (!s.sub && !s.tipo));
/** há "perde todas as habilidades" vindo de efeito temporário (e.efTemp: "All creatures lose all abilities until end of turn",
 *  Final Showdown)? Lido no perdeTs junto das estáticas do campo */
export const perdaTemp = (e: { efTemp?: any[] }) => !!e.efTemp && e.efTemp.some(t => t.est.some(PERDE_OK));

// ---- ordem de timestamp nas camadas 4, 5 e 7b (613.7; T18 pedaço 5) ----
// o animar (o.anim) junta camadas 4, 5 e 7b num registro; a cor vai à parte, para a camada 5 ficar em ordem com as
// estáticas de cor. As cópias são guardadas por objeto (WeakMap): ler continua sem alocar.
const SEM_COR = new WeakMap<object, any>(), COR_DE = new WeakMap<object, any>(), SEM_PT = new WeakMap<object, any>();
export const semCor = (a: any) => {
  if (a.cores === undefined && !a.maisCores) return a;
  let r = SEM_COR.get(a); if (!r) { const { cores, maisCores, ...x } = a; SEM_COR.set(a, (r = x)); } return r; };
export const corDe = (a: any) => {
  if (a.cores === undefined && !a.maisCores) return null;
  let r = COR_DE.get(a); if (!r) COR_DE.set(a, (r = { cores: a.cores, maisCores: a.maisCores })); return r; };
/** a estática de filtro sem o P/R base (um 7b mais novo já fixou) */
export const semPt = (s: any) => { let r = SEM_PT.get(s); if (!r) { const { pt, ...x } = s; SEM_PT.set(s, (r = x)); } return r; };
/** o dado com o timestamp de quem fixou o P/R base nele (_ptTs): M.poder compara com o 7b das camadas */
const PT_TS = new WeakMap<object, Map<number, any>>();
export const comPtTs = (d: any, ts: number) => {
  let m = PT_TS.get(d); if (!m) PT_TS.set(d, (m = new Map()));
  let r = m.get(ts); if (!r) m.set(ts, (r = { ...d, _ptTs: ts })); return r; };

// soma dos 'modificar' até o fim do turno por objeto (id:ts). e.temp só cresce no turno (e vira [] novo na virada),
// então o índice só acrescenta as entradas novas.
const SOMA_T = new WeakMap<any[], { n: number; m: Map<string, { p: number; r: number; kw: any[]; kts: number[]; base?: number[]; baseTs?: number }> }>();
export function somaTemp(temp: any[]) {
  let I = SOMA_T.get(temp);
  if (!I || I.n > temp.length) SOMA_T.set(temp, I = { n: 0, m: new Map() });
  for (; I.n < temp.length; I.n++) {
    const t = temp[I.n];
    for (const x of t.ids) {
      const k = x.id + ':' + x.ts; let v = I.m.get(k); if (!v) I.m.set(k, v = { p: 0, r: 0, kw: [], kts: [] });
      v.p += t.p || 0; v.r += t.r || 0; for (const w of t.kw || []) { v.kw.push(w); v.kts.push(t.ts || 0); }
      if (t.base) { v.base = t.base; v.baseTs = t.ts || 0; }   // 7b: o mais novo vale (613.7, ordem de ts = ordem do e.temp)
    }
  }
  return I.m;
}
