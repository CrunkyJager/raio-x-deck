// src/motor/atrasados.ts (T17) — gatilho atrasado (CR 603.7): o que ele aceita e o que leva de quem o criou.
// Disparo: gatilhos.ts (atrasados(), uma vez só, 603.7c); criação: op gatilhoAtrasado (fx/conjurar.ts).
import { M, type Ctx, type Estado, type Gatilho, type Ref } from './nucleo';

// eventos que olham a própria fonte viva (capítulo, nível, porta, mana): num atrasado a fonte já pode ser outra coisa
const SO_DA_FONTE = new Set(['reflexo', 'capitulo', 'nivel', 'destranca', 'viraParaMana']);
const memo = new WeakMap();
M.atrasadoOk = (g: Gatilho) => {
  if (!g || typeof g !== 'object') return false;
  if (memo.has(g)) return memo.get(g);
  const { nesteTurno, proximoTurno, ...resto } = g;
  // {alvo:N} dentro do atrasado = o alvo N de quem o criou (Alora: "devolva aquela criatura"), herdado no mem; o ts diz se ainda é o mesmo (400.7)
  const us = M.alvosUsados(g.fx), comAlvos = us.length ? { ...resto, alvos: Array.from({ length: Math.max(...us) + 1 }, () => ({ f: {} })) } : resto;
  // "anterior" = o que o efeito antes dele moveu (Hellkite Courser), guardado no mem com o ts; quem {lembrada} = as criadas ou os alvos (Ugin +1)
  const ok = !SO_DA_FONTE.has(g.ev) && !g.alvos && !g.zonaAtiva && !(g.quem && g.quem.este) && M.gatOk(comAlvos);
  memo.set(g, ok);
  return ok;
};

const moveAlvoDe = (fx: any): boolean => Array.isArray(fx)
  && fx.some((f: any) => f && (f.op === 'mover' && f.de && f.em && Number.isInteger(f.em.alvo) || moveAlvoDe(f.fx)));

// mem do atrasado: as fichas criadas; o oponente escolhido; os alvos (com lki); o que o efeito anterior moveu (anterior,
// e anexarA {lembrada}: Gift of Immortality); lembradas = o que o quem {lembrada} acompanha ("when that token leaves")
M.memAtrasado = (e: Estado, q: Gatilho, ctx: Ctx, jog?: number) => {
  const fx = JSON.stringify(q.fx), mem: Record<string, any> = { criadas: ctx.criadas || [] };
  if (jog !== undefined) mem.jog = jog;
  if (M.alvosUsados(q.fx).length) Object.assign(mem, { alvos: ctx.alvos, ilegal: ctx.ilegal, lkiAlvos: ctx.lki && ctx.lki.alvos });
  // mover {alvo:N} com de (Oath of Teferi, Eerie Interlude: "return it at the beginning of the next end step"): o alvo já é
  // objeto novo no exílio (400.7) e é achado pelo que o efeito de antes moveu (610.3), como no Ephemerate (fx/zonas.ts)
  if (fx.includes('"anterior"') || fx.includes('"lembrada"') || moveAlvoDe(q.fx)) mem.movidos = (ctx.movidos || []).slice();
  // em 'doEvento' num atrasado de fase = o objeto do evento que o criou (Liesa: "return that card at the next end step"),
  // com o ts de agora: se mudar de zona até lá, é outro objeto (400.7)
  const oEv = q.ev === 'fase' && fx.includes('"doEvento"') && ctx.ev && ctx.ev.id !== undefined ? e.objs[ctx.ev.id] : null;
  if (oEv) mem.ev = { id: oEv.id, ts: oEv.ts };
  if (q.quem && q.quem.lembrada) {
    const alvos: Ref[] = (ctx.alvos || []).flat().map((a: any) => e.objs[a.o]).filter(Boolean).map((o: any) => ({ id: o.id, ts: o.ts }));
    mem.lembradas = (ctx.criadas || []).length ? ctx.criadas.slice() : alvos;
  }
  return mem;
};
