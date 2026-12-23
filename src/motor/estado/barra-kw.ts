// src/motor/estado/barra-kw.ts — "can't have or gain [palavra-chave]" numa estática contínua (est barraKw com tiraKw, 613.1f)
// A perda comum (tiraKw) vale por timestamp (613.7): a palavra-chave dada depois fica. Com barraKw a perda não tem
// timestamp (Infinity): tira a impressa, a de qualquer estática ou efeito e a de marcador (Archetype of Imagination).
import { M, type Estatica, type Obj, type PalavraChave } from '../nucleo';

M.tsDaPerda = (s: Estatica, F: Obj) => s.barraKw ? Infinity : F.ts || 0;
M.barrarKw = (b: PalavraChave[], tiras: [string, number][]) =>
  tiras.some(t => t[1] === Infinity) ? b.filter(x => !tiras.some(([k, T]) => T === Infinity && M.kwTirada(k, x))) : b;
M.barraKwOk = (s: Estatica) => s.barraKw === undefined || (s.barraKw === true && (s.tiraKw || []).length > 0);
