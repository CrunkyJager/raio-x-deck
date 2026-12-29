// src/motor/fx/dano-escolhido.ts — "deals N damage to a creature or player" SEM a palavra alvo (Comet, Stellar Pup; 115.10: não mira,
// então hexproof/proteção não impedem a escolha): quem controla escolhe UM, ao resolver, entre os objetos de escolhe.f e (com
// escolhe.jogador) os jogadores vivos. A ordem sugere: oponentes, criaturas dos outros, as suas, você. Sem escolhe: o dano de sempre.
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H } from '../efeitos';

const base: Manipulador = H.dano;
const escolheOk = (x: any) => !!x && typeof x === 'object' && Object.keys(x).every(k => k === 'f' || k === 'jogador')
  && (x.jogador === undefined || x.jogador === true) && (x.f === undefined || M.filtroOk(x.f)) && (x.f !== undefined || x.jogador === true);
H.dano = {
  ...base, campos: [...(base.campos || []), 'escolhe'],
  ok: (f: Efeito) => f.escolhe === undefined ? base.ok!(f)
    : f.em === undefined && f.quem === undefined && escolheOk(f.escolhe) && base.ok!({ ...f, escolhe: undefined }),
  fx(e: Estado, f: Efeito, ctx: Ctx, ask?: any) {
    if (f.escolhe === undefined) return base.fx(e, f, ctx, ask);
    const vivos: number[] = M.vivos(e), outros = vivos.filter(j => j !== ctx.voce);
    const objs: Obj[] = f.escolhe.f ? M.objetosQue(e, { ...f.escolhe.f, zona: f.escolhe.f.zona || 'campo' }, ctx) : [];
    objs.sort((a, b) => Number(a.ctrl === ctx.voce) - Number(b.ctrl === ctx.voce));
    const jogs = f.escolhe.jogador ? [...outros, ...vivos.filter(j => j === ctx.voce)] : [];
    // a: 'escolha' nas duas (não 'jogador': o agente leria como "choose a player", M.oponenteFraco)
    const ops: any[] = [...outros.filter(j => jogs.includes(j)).map(jog => ({ a: 'escolha', jog })), ...objs.map(o => ({ a: 'escolha', id: o.id })),
      ...jogs.filter(j => j === ctx.voce).map(jog => ({ a: 'escolha', jog }))];
    if (!ops.length) return;
    const r = ops.length > 1 && ask ? ask(ctx.voce, 'escolha', ops, { op: 'dano', id: ctx.este }) : ops[0];
    const x = r && (r.id !== undefined || r.jog !== undefined) ? r : ops[0], g = { ...f, escolhe: undefined };
    const c: Ctx = x.id !== undefined ? { ...ctx, movidos: [{ id: x.id, ts: e.objs[x.id].ts }] }
      : { ...ctx, alvos: [[{ jog: x.jog }]] as any, ilegal: {}, defAlvos: [] as any };   // o jogador escolhido como "alvo 0" só para o dano (não mira)
    base.fx(e, x.id !== undefined ? { ...g, em: 'anterior' } : { ...g, em: { alvo: 0 } }, c, ask);
    M.log(e, e.objs[ctx.este]?.n || '', 'escolhe', x.id !== undefined ? e.objs[x.id].n : e.jogs[x.jog].nome);
    ctx.resultado = c.resultado;
  },
};
