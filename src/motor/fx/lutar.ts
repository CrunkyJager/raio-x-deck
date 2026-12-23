// src/motor/fx/lutar.ts — lutar (CR 701.14). Saiu de fx/jogo.ts (teto de tamanho, 11/12) quando passou a ser dano de verdade.
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H, emOk, objsDe, danoEm } from '../efeitos';

Object.assign(H, {
  // CR 701.14: lutar. Cada uma causa dano igual ao seu poder na outra, ao mesmo tempo; se uma não está no campo
  // ou não é criatura, ninguém causa dano (701.14b). É dano de verdade fora do combate (120.3): passa pela prevenção e
  // substituição (615, 614.1a), pela proteção (702.16e) e dá o evento de dano (Enrage, Magmatic Galleon, Ram Through).
  // Toque mortífero e vínculo vêm de cada uma (702.2b, 702.15b).
  // pares: "each of those tokens fights a different one of those creatures" (Ezuri's Predation): cada objeto de em luta com
  // um diferente de com (listas tiradas ao resolver, 608.2h); quem controla escolhe o par; sobra de um lado não luta
  lutar: {
    campos: ['com', 'pares'],
    ok: f => f.em !== undefined && f.com !== undefined && emOk(f.com) && (f.pares === undefined || f.pares === true),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      if (!f.pares) { ctx.resultado = lutarPar(e, objsDe(e, f, ctx)[0], objsDe(e, { em: f.com }, ctx)[0]); return; }
      let resto = objsDe(e, { em: f.com }, ctx); const pares: [Obj, Obj][] = [];
      for (const A of objsDe(e, f, ctx)) {
        if (!resto.length) break;
        const ops = resto.map(o => ({ a: 'um', id: o.id }));
        const B = resto.length === 1 || !ask ? resto[0] : e.objs[ask(ctx.voce, 'um', ops, { op: 'lutar', id: A.id }).id];
        resto = resto.filter(o => o.id !== B.id); pares.push([A, B]);
      }
      // escolhe todos os pares antes de qualquer luta: a pergunta pode suspender e refazer o efeito, e luta já feita
      // repetia (3 jogadores: o Hill Giant lutava duas vezes e uma Fera morria, Ezuri's Predation)
      for (const [A, B] of pares) lutarPar(e, A, B);
    },
  },
} satisfies Record<string, Manipulador>);

/** devolve o dano excedente que B sofreu (120.10: "dealt excess damage this way", The Last Agni Kai) */
function lutarPar(e: Estado, A: Obj, B: Obj): number {
  const ok = (o: Obj) => !!o && o.zona === 'campo' && M.temTipo(e, o, 'Creature');
  if (!ok(A) || !ok(B)) return 0;
  // as duas lutaram, mesmo com dano 0 ou prevenido (701.14a): o filtro lutouNoTurno lê (Boxing Ring)
  e.turno.lutas = [...(e.turno.lutas || []), { id: A.id, ts: A.ts }, { id: B.id, ts: B.ts }];
  const pa = Math.max(0, M.poder(e, A)), pb = Math.max(0, M.poder(e, B));
  const fa = { kw: M.kwDe(e, A), ctrl: A.ctrl, o: A }, fb = { kw: M.kwDe(e, B), ctrl: B.ctrl, o: B };
  // os dois valores saem antes de qualquer dano (ao mesmo tempo, 701.14a)
  const quanto = (de: Obj, em: Obj, q: number) =>
    !q || (M.protegeDe(e, em, M.dadoDe(e, de), de) && !M.danoNaoPrevenivel(e, false, de)) ? 0 : M.substDano(e, q, { fonte: de, o: em });
  const va = quanto(A, B, pa), vb = quanto(B, A, pb);
  const letal = fa.kw.some(k => k.k === 'toqueMortifero') ? (B.dano > 0 ? 0 : 1) : Math.max(0, M.resistencia(e, B) - B.dano);
  const xa = va > 0 && danoEm(e, B, va, fa) > 0, xb = vb > 0 && danoEm(e, A, vb, fb) > 0;
  M.log(e, A.n, 'luta com', B.n, `(${va} e ${vb})`);
  if (va > 0 && fa.kw.some(k => k.k === 'vinculoVida')) M.ganharVida(e, A.ctrl, va);
  if (vb > 0 && fb.kw.some(k => k.k === 'vinculoVida')) M.ganharVida(e, B.ctrl, vb);
  if (M.evento) {
    if (va > 0) M.evento(e, { ev: 'dano', fonte: A.id, combate: false, q: va, o: B.id, exc: xa });
    if (vb > 0) M.evento(e, { ev: 'dano', fonte: B.id, combate: false, q: vb, o: A.id, exc: xb });
  }
  return Math.max(0, va - letal);
}
