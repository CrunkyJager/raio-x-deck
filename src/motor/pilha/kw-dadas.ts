// src/motor/pilha/kw-dadas.ts — palavras-chave dadas à mágica na pilha (tirado de pilha/permissoes.ts em 30/12/2026).
import { M, type Estado, type Estatica, type Obj, type PalavraChave } from '../nucleo';

// palavras-chave dadas à mágica na pilha por efeito contínuo ("Instant and sorcery spells you control have split second",
// Samut; "spells you cast have cascade", Maelstrom Nexus; CR 613.1f vale fora do campo: 400.7 a mágica é o objeto da pilha).
// Fontes: estática de permanente e efeito temporário/emblema (t.mag: só a próxima mágica). Lidas também pelo M.kwDe/M.temKw.
M.kwDadasNaPilha = (e: Estado, o: Obj): PalavraChave[] => { const r: PalavraChave[] = [];
  if (!o || o.zona !== 'pilha' || o.hab) return r;
  if (o.pil && o.pil.kwGanhas) r.push(...o.pil.kwGanhas);   // "it gains rebound" (Ojer Pakpatiq): op ganhaKwMagia, fx/kw-magia.ts
  const da = (s: Estatica, ctrl: number, este: number) => { if (s.modo === 'continuo' && s.afeta
    && typeof s.afeta === 'object' && s.afeta.zona === 'pilha' && (s.kw || []).length
    && ctrl === o.ctrl && M.bate(e, o, s.afeta, { voce: ctrl, este }) && (!s.primeiraNoTurno || M.primeiraQueBate(e, o, s.afeta, ctrl, este))
    && (!s.se || M.condicao(e, s.se, { voce: ctrl, este }))) r.push(...s.kw); };   // se: Maelstrom Nexus
  for (const id of M.indiceCampo(e).est) { const p = e.objs[id]; for (const s of M.dadoDe(e, p).est || []) da(s, p.ctrl, p.id); }
  for (const t of e.efTemp || []) if (!t.mag || (t.mag.id === o.id && t.mag.ts === o.ts)) for (const s of t.est) da(s, t.ctrl, -1);
  return r;
};
M.kwNaPilha = (e: Estado, o: Obj, k: string) => (M.dadoDe(e, o).kw || []).filter((x: PalavraChave) => x.k === k).length
  + M.kwDadasNaPilha(e, o).filter((x: PalavraChave) => x.k === k).length;
M.cascatas = (e: Estado, o: Obj) => M.kwNaPilha(e, o, 'cascata');   // 702.85
