// src/motor/fx/kw-magia.ts — "Whenever you cast an instant spell from your hand, it gains rebound" (Ojer Pakpatiq, Deepest Epoch):
// a mágica na pilha (em, normalmente doEvento do gatilho de conjurar) ganha as palavras-chave kw enquanto for esse objeto da pilha
// (400.7: ao sair da pilha o pil some). Lidas por M.kwDadasNaPilha (pilha/kw-dadas.ts), logo por M.kwDe/M.temKw/M.kwNaPilha:
// o rebote do pilha.ts (702.88a) e a cascata/tempestade contadas ao conjurar valem.
import { M, type Ctx, type Efeito, type Estado } from '../nucleo';
import { H, objsDe } from '../efeitos';

Object.assign(H, {
  ganhaKwMagia: {
    campos: ['kw'],
    ok: (f: Efeito) => f.em !== undefined && M.kwListaOk(f.kw) && (f.kw || []).length > 0,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      for (const o of objsDe(e, { em: f.em, de: 'pilha' }, ctx)) if (o.zona === 'pilha' && o.pil && !o.hab) (o.pil.kwGanhas ||= []).push(...f.kw!);
    },
  },
});
