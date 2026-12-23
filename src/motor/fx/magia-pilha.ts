// src/motor/fx/magia-pilha.ts — o que muda numa mágica que já está na pilha.
// 1) "double the value of X" (Unbound Flourishing): o X escolhido ao conjurar (CR 107.3, 601.2b) muda
// na mágica que está na pilha; quem lê o X depois (entra com X marcadores, efeito com X) já vê o valor novo (pil.x).
// em: 'doEvento' (a mágica do gatilho "whenever you cast") ou {alvo:N}; mult: o fator (padrão 2).
import { M, type Ctx, type Efeito, type Estado } from '../nucleo';
import { H, objsDe } from '../efeitos';

// 2) "If you would copy a spell one or more times, instead copy it that many times plus an additional time" (Twinning Staff):
// est {modo:'copiaMais'} nos permanentes de quem copia; cada uma soma uma cópia (614.1a, substituição). Lido no copiarMagica.
M.copiasMais = (e: Estado, j: number) => e.campo.reduce((t, id) => {
  const o = e.objs[id]; return o.ctrl !== j ? t : t + (M.dadoDe(e, o).est || []).filter((s: any) => s.modo === 'copiaMais').length; }, 0);

Object.assign(H, {
  dobrarX: {
    campos: ['mult'],
    qtd: (q: unknown) => q === undefined,
    ok: (f: Efeito) => (f.em === 'doEvento' || (!!f.em && typeof f.em === 'object' && Number.isInteger((f.em as any).alvo)))
      && (f.mult === undefined || (Number.isInteger(f.mult) && f.mult > 1)),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const o: any = objsDe(e, f.em === 'doEvento' ? { em: 'doEvento', de: 'pilha' } : f, ctx).find((x: any) => x.zona === 'pilha');
      if (!o || !o.pil || o.hab || !o.pil.x) return;   // sem X (ou X = 0) nada muda
      o.pil.x *= f.mult || 2;
    },
  },
});
