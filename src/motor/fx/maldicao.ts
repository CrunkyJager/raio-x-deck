// src/motor/fx/maldicao.ts — buscar uma Aura de jogador e pô-la presa ao jogador encantado (CR 303.4f/303.4a).
// Curse of Misfortunes: "search your library for a Curse card that doesn't have the same name as a Curse attached to
// enchanted player, put it onto the battlefield attached to that player, then shuffle".
// buscar com anexarJog 'encantado': os nomes das Curses já presas a esse jogador saem da busca; a que entra no campo e
// encanta jogador fica presa a ele (sem mirar, 303.4f). Sem jogador encantado, não busca nada.
import { M, type Ctx, type Efeito, type Estado, type PalavraChave } from '../nucleo';
import { H } from '../efeitos';

const ehCurse = (e: Estado, id: number) => (M.dadoDe(e, e.objs[id]).sub || []).includes('Curse');
const encantaJogador = (e: Estado, id: number) => (M.dadoDe(e, e.objs[id]).kw || []).some((k: PalavraChave) => k.k === 'encantar' && k.jog === 'jogador');
const B = H.buscar, buscar0 = B.fx, ok0 = B.ok;
B.campos = [...(B.campos || []), 'anexarJog'];
B.ok = (f: Efeito) => (f.anexarJog === undefined || (f.anexarJog === 'encantado' && f.para === 'campo')) && (!ok0 || ok0(f));
B.fx = (e: Estado, f: Efeito, ctx: Ctx, ask: any) => {
  if (!f.anexarJog) return buscar0(e, f, ctx, ask);
  const j = M.encantadoDe(e, ctx); if (j === undefined) return;
  const presas = e.campo.filter(id => e.objs[id].encJog === j && ehCurse(e, id)).map(id => e.objs[id].n);
  const naoNome = ([] as string[]).concat(f.f?.naoNome ?? [], presas);
  buscar0(e, { ...f, f: { ...(f.f || {}), ...(naoNome.length ? { naoNome } : {}) } }, ctx, ask);
  for (const m of ctx.movidos || []) {
    const o = e.objs[m.id];
    if (o && o.zona === 'campo' && o.ts === m.ts && encantaJogador(e, o.id)) { o.encJog = j; M.log(e, o.n, 'encanta', e.jogs[j].nome); }
  }
};

// "a spell other than the first spell they cast each turn" (Curse of Shaken Faith): a mágica do evento é a 1ª do turno de quem conjurou
M.primeiraConj = (e: Estado, ev: any) => { const H = e.jogs[ev.j] && e.jogs[ev.j].conjH; return !!H && H.t === e.turno.n && !!H.l[0] && H.l[0].id === ev.id; };

// CR 706.1: rolar um dado de N lados; o número fica em ctx.resultado ("damage equal to the result", Maddening Hex)
Object.assign(H, {
  rolarDado: {
    campos: ['lados'],
    ok: (f: Efeito) => Number.isInteger(f.lados) && f.lados! > 1,
    fx(e: Estado, f: Efeito, ctx: Ctx) { const r = 1 + Math.floor(M.aleat(e) * f.lados!); ctx.resultado = r; M.log(e, e.jogs[ctx.voce].nome, `rola d${f.lados}:`, r); },
  },
});

// anexar com anexarJog 'oponenteAleatorio': esta Aura de jogador passa a encantar outro oponente seu, sorteado, que
// não seja o que ela encanta agora ("attach this Aura to another one of your opponents chosen at random", Maddening Hex)
const A = H.anexar, anexar0 = A.fx, okA = A.ok;
A.campos = [...(A.campos || []), 'anexarJog'];
A.ok = (f: Efeito) => f.anexarJog === undefined ? !okA || okA(f) : f.anexarJog === 'oponenteAleatorio' && f.em === 'este' && f.a === undefined;
A.fx = (e: Estado, f: Efeito, ctx: Ctx, ask: any) => {
  if (f.anexarJog !== 'oponenteAleatorio') return anexar0(e, f, ctx, ask);
  const o = e.objs[ctx.este]; if (!o || o.zona !== 'campo' || (ctx.lki?.este && o.ts !== ctx.lki.este.ts)) return;
  const ops = M.vivos(e).filter(j => j !== ctx.voce && j !== o.encJog); if (!ops.length) return;
  o.encJog = ops[Math.floor(M.aleat(e) * ops.length)]; e.vCamada = (e.vCamada || 0) + 1; M.log(e, o.n, 'encanta', e.jogs[o.encJog].nome);
};
