// src/motor/protecao.ts — proteção (CR 702.16): a fonte tem a qualidade do "de"? (saiu de combate.ts: teto de tamanho)
// Usada no bloqueio e no dano de combate (702.16b/e), em alvo (702.16b), anexar (702.16c-d) e dano de efeito.
import { M, type Ctx, type Estado, type Filtro, type Obj, type Dado } from './nucleo';

// proteção (CR 702.16): cor da fonte bate com "de"? 'tudo'/'everything' pega qualquer fonte; o resto (texto que o
// conversor não separou) ainda não é lido — fica anotado em NOTAS.md.
// f (filtro): "protection from [permanents that …]" lido contra o OBJETO fonte (F), não só o dado — marcadores, estado
// (Geyadrone Dihada: "permanents that have corruption counters on them"); sem F (fonte só dado) não protege
function protegeDe(e: Estado, alvo: Obj, fonteDado: Dado, F?: Obj) {
  const cores = fonteDado.cores || '';
  for (const x of M.kwDe(e, alvo)) {
    if (x.k !== 'protecao') continue;
    if (x.de === 'tudo' || x.de === 'everything') return true;
    if (x.de === 'multicolorida' && M.nCores(fonteDado) > 1) return true;   // Stonecoil
    if ((x.de === 'cadaCor' || x.de === 'each color') && cores) return true;
    if (x.de === 'foraDaIdentidade' && M.foraDaId(e, alvo, cores)) return true;
    if (x.de && M.protKwBate(x.de, fonteDado)) return true;
    if (x.f && F && F.id !== alvo.id && M.bateSeguro(e, F, x.f, { voce: alvo.ctrl, este: alvo.id })) return true;
  }
  return false;
}
M.protegeDe = protegeDe;
M.bateSeguro = (e: Estado, o: Obj, f: Filtro, ctx: Ctx) => {   // filtro que o núcleo não lê: não protege
  try { return M.bate(e, o, f.zona ? f : { ...f, zona: o.zona }, ctx); } catch (_) { return false; }
};
// M.protKwBate (o "de" bate com a fonte?) fica em estado/leituras.ts
