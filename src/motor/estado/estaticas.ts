// src/motor/estado/estaticas.ts — peças das estáticas contínuas que mudam o objeto inteiro (T18, 02/12/2026).
// "Enchanted permanent is a [cor] [tipo] with base P/R [n/n] and loses all other abilities" (Kenrith's Transformation,
// Darksteel Mutation, Amphibian Downpour, Imprisoned in the Moon, Super State; Song of the Dryads com terreno básico).
// Quem lê cada camada: tipo e P/R base no M.dadoDe (4, 7b; base.ts tipoEquip, índice I.tp), a perda no perdeTs (6;
// dados.ts), a cor pelo I.cor (5), kw/habil/P-R somado pelas camadas (dados.ts camadas0). Só funções puras: sem M.
import type { Estatica } from '../nucleo';

export const TERRA_BASICA = new Set(['Plains', 'Island', 'Swamp', 'Mountain', 'Forest']);
const temBasica = (s: Estatica) => (s.sub || []).some((x: string) => TERRA_BASICA.has(x));

/** a estática da equipada muda tipo ou P/R base (camadas 4/7b)? */
export const equipMuda = (s: Estatica) => !!(s.tipo || s.sub || s.tiraTipo) || Number.isInteger(s.pBase);
/** campos de camada 4/7b da equipada (o resto passa pelo contOk como estática comum) */
export const EQ_K = new Set(['tipo', 'sub', 'trocaSub', 'tiraTipo', 'pBase', 'rBase']);
/** a estática sem os campos de camada 4/7b (o resto é validado como estática comum) */
const SEM = new WeakMap<object, Estatica>();
export const semEquip = (s: Estatica) => {
  let r = SEM.get(s); if (!r) SEM.set(s, (r = Object.fromEntries(Object.entries(s).filter(([k]) => !EQ_K.has(k))) as Estatica)); return r; };
/** além do tipo, dá alguma coisa que as camadas 5–7c leem? */
export const equipMais = (s: Estatica) => s.p !== undefined || s.r !== undefined || (s.kw || []).length > 0 || !!s.habil
  || s.cores !== undefined || !!s.tiraTudo;

/** a parte de tipo e P/R base que o M.dadoDe aplica (misto); tiraTudo só com terreno básico (como a Blood Moon, 305.7) */
export const equipTipo = (s: Estatica) => ({
  tipo: s.tipo, sub: s.sub, se: s.se, trocaSub: s.trocaSub, tiraTipo: s.tiraTipo,
  ...(Number.isInteger(s.pBase) ? { pt: [s.pBase, s.rBase] } : {}),
  ...(s.tiraTudo && temBasica(s) ? { tiraTudo: true } : {}),
});

/** fonte de "perde todas as habilidades" (613.1f) lida no perdeTs. Terreno básico: no misto (camada 4, 305.7);
 *  com tipo/sub, só a da equipada (Kenrith's Transformation): a de filtro com tipo ainda não é lida */
export const PERDE_OK = (s: Estatica) => s.modo === 'continuo' && s.tiraTudo === true && !temBasica(s)
  && (s.afeta === 'equipada' || (!s.sub && !s.tipo));
