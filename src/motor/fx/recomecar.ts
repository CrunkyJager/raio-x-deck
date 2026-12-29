// src/motor/fx/recomecar.ts — "Restart the game" (CR 727; Karn Liberated −14).
// 727.1: o jogo acaba na hora e começa outro; cada jogador recolhe as suas cartas (as fichas e as cópias somem) e
// começa como no 103 (vida, grimório embaralhado, mão e mulligan); o comandante volta ao comando (903.6).
// 727.2: as cartas que o efeito separa ficam de fora: {op:'recomecarJogo', devolveExiladas:true} = as exiladas por
// esta fonte (exPor, 607.2a) não voltam ao grimório; as não-Aura de permanente entram no campo do controlador da fonte
// no jogo novo, as outras seguem exiladas. 727.3: quem controlava a fonte começa (é o primeiro a jogar).
// O op só marca e.recomecar: o jogo novo é montado na próxima verificação de ações de estado (antes da prioridade),
// fora da resolução (a pilha que resolvia já não existe no jogo novo).
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H } from '../efeitos';

Object.assign(H, {
  recomecarJogo: {
    campos: ['devolveExiladas'],
    ok: f => f.em === undefined && f.quem === undefined && (f.devolveExiladas === undefined || f.devolveExiladas === true),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const F = e.objs[ctx.este], ts = ctx.lki?.este?.ts ?? (F ? F.ts : -1);
      e.recomecar = { j: ctx.voce, fonte: f.devolveExiladas ? { id: ctx.este, ts } : null };
      M.log(e, e.jogs[ctx.voce].nome, 'recomeça o jogo');
    },
  },
} satisfies Record<string, Manipulador>);

const ehLigada = (o: Obj, F: { id: number; ts: number } | null) => !!F && o.zona === 'exilio' && !!o.exPor && o.exPor.id === F.id && o.exPor.ts === F.ts;
const ehCarta = (o: Obj) => !o.ficha && !o.copia && !o.hab && o.zona !== 'fora' && !o.emblema;

M.recomecarJogo = (e: Estado) => {
  const R = e.recomecar; e.recomecar = null; if (!R) return;
  const objs = Object.values<Obj>(e.objs).filter(ehCarta);
  const ligadas = objs.filter(o => ehLigada(o, R.fonte));
  const decks = e.jogs.map((J: any, i: number) => {
    const meus = objs.filter(o => o.dono === i && !ligadas.includes(o));
    return {
      nome: J.nome, comandante: meus.filter(o => o.cmd).map(o => o.n),
      cartas: meus.filter(o => !o.cmd && o.zona !== 'foraDoJogo').map(o => o.n),
      foraDoJogo: [...meus.filter(o => o.zona === 'foraDoJogo').map(o => o.n), ...ligadas.filter(o => o.dono === i).map(o => o.n)],
    };
  });
  const saiu = e.jogs.map((J: any) => !!J.saiu), cfg = e.cfg, rng = e.rng;
  const novo: any = M.novoJogo(decks, { semente: rng });
  for (const k of Object.keys(e)) delete e[k];
  Object.assign(e, novo, { cfg, log: novo.log });
  e.jogs.forEach((J: any, i: number) => { if (saiu[i]) J.saiu = true; });
  e.turno.primeiro = e.turno.ativo = R.j;                          // 727.3
  M.log(e, 'jogo', 'recomeçou');
  // as ligadas: estão no foraDoJogo (as últimas de cada um); vão ao exílio e as não-Aura de permanente ao campo
  ligadas.forEach(L => {
    const fora = e.jogs[L.dono].zonas.foraDoJogo, id = fora.find((x: number) => e.objs[x].n === L.n && !(e.objs[x] as any)._ligada);
    if (id === undefined) return; const o = e.objs[id]; (o as any)._ligada = true;
    const d = M.carta(o.n), perm = (d.tipos || []).some((t: string) => ['Artifact', 'Creature', 'Enchantment', 'Land', 'Planeswalker', 'Battle'].includes(t));
    if (perm && !(d.sub || []).includes('Aura')) M.mover(e, id, 'campo', { ctrl: R.j }); else M.mover(e, id, 'exilio');
  });
  for (const id of Object.keys(e.objs)) delete (e.objs[+id] as any)._ligada;
};
// a montagem fica antes das ações de estado (turno.ts chama M.abe antes de cada prioridade, 117.5)
const abe0 = M.abe;
M.abe = (e: Estado) => { if (e.recomecar) M.recomecarJogo(e); return abe0(e); };
