// src/motor/fx/dano-turno.ts — dano no turno por fonte: J.danoVermNC (fontes vermelhas) e o.feriuJog (jogadores feridos pela fonte):
// "Activate only if red sources you controlled dealt 4 or more noncombat damage this turn" (Ojer Axonil // Temple of Power).
// Conta todo dano fora de combate (em jogador, criatura, planeswalker ou batalha); cor e controlador são os da fonte ao causar.
// Fica fora do fx/extra.ts (teto de tamanho, 10/12); envolve M.evento como o J.danoT de lá.
import { M, type Ctx, type Efeito, type Estado, type Perguntar } from '../nucleo';
import { H } from '../efeitos';
// o.feriuJog = {t, ts, js, jc}: jogadores feridos por esta fonte no turno, enquanto for o mesmo objeto (ts)
const feriu = (e: Estado, o: any) => !!o.feriuJog && o.feriuJog.t === e.turno.n && o.feriuJog.ts === o.ts;
// dano com seMorrerExila (Spikefield Hazard, Chandra, Awakened Inferno −X): quem levou este dano fica marcado no turno
// (o.exilaSeMorrer = {t, ts}); a troca do cemitério pelo exílio é do estado/substzona.ts (614.1a)
let marcando = false;
const dano0 = H.dano.fx; H.dano.campos!.push('seMorrerExila');
H.dano.fx = (e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) => {
  marcando = !!f.seMorrerExila; try { return dano0(e, f, ctx, ask); } finally { marcando = false; }
};
const evento0 = M.evento;
M.evento = (e: Estado, ev: any, ...r: any[]) => {
  const F = ev && ev.ev === 'dano' && !ev.combate && ev.q > 0 && ev.fonte >= 0 ? e.objs[ev.fonte] : null;
  const G = ev && ev.ev === 'dano' && ev.jog !== undefined && ev.q > 0 && ev.fonte >= 0 ? e.objs[ev.fonte] : null;
  const P: any = marcando && ev && ev.ev === 'dano' && ev.o !== undefined && ev.q > 0 ? e.objs[ev.o] : null;
  if (P) P.exilaSeMorrer = { t: e.turno.n, ts: P.ts };
  // quem controlava a ferida (controladorDoFerido, LKI 603.10a: Repercussion)
  if (ev && ev.ev === 'dano' && ev.o !== undefined && ev.octrl === undefined && e.objs[ev.o]) ev.octrl = e.objs[ev.o].ctrl;
  if (G) {   // jc: só os de combate ("dealt combat damage by this creature this turn", Steel Hellkite)
    const H = feriu(e, G) ? (G as any).feriuJog : { js: [], jc: [] };
    (G as any).feriuJog = { t: e.turno.n, ts: G.ts, js: [...H.js, ev.jog], jc: [...(H.jc || []), ...(ev.combate ? [ev.jog] : [])] };
  }
  if (F && (M.dadoDe(e, F).cores || '').includes('R') && e.jogs[F.ctrl]) {
    const J = e.jogs[F.ctrl], T = J.danoVermNC;
    J.danoVermNC = { t: e.turno.n, q: (T && T.t === e.turno.n ? T.q : 0) + ev.q };
  }
  return evento0(e, ev, ...r);
};
M.PALAVRA.vermelhoNaoCombate4 = (e: Estado, ctx: Ctx) => { const T = e.jogs[ctx.voce].danoVermNC; return !!T && T.t === e.turno.n && T.q >= 4; };
// filtro ctrl 'feridosCombatePorEste': o controlador levou dano de combate da fonte (ctx.este) neste turno (Steel Hellkite)
M.feridosCombatePor = (e: Estado, o: any): number[] => (o && feriu(e, o) && o.feriuJog.jc) || [];
// "target creature that dealt damage to you this turn" (Spear of Heliod): filtro feriuVoceNoTurno, o.feriuJog guardado acima (mesmo objeto: ts)
const filtroExtra0 = M.filtroExtra;
M.filtroExtra = (e: Estado, o: any, f: any, ctx: any) =>
  (!!f.feriuVoceNoTurno && !(feriu(e, o) && o.feriuJog.js.includes(ctx.voce)))
  || (!!f.feriuVoceEmCombateNoTurno && !(feriu(e, o) && (o.feriuJog.jc || []).includes(ctrlDaFonte(e, ctx))))   // só o de combate (Witch-king of Angmar)
  || (!!f.ctrlFeridoEmCombatePorEste && !feridoPorEste(e, o, ctx)) || filtroExtra0(e, o, f, ctx);
// o "você" do filtro é quem controla a fonte que o lê, também quando outro jogador escolhe ("each opponent sacrifices a creature … that dealt
// combat damage to you": o sacrificar troca o voce pelo de quem sacrifica)
const ctrlDaFonte = (e: Estado, ctx: any) => (ctx.este >= 0 && e.objs[ctx.este] ? e.objs[ctx.este].ctrl : ctx.voce);
// "whose controller was dealt combat damage by this creature this turn" (Steel Hellkite): o controlador de o está no jc de 'este'
const feridoPorEste = (e: Estado, o: any, ctx: any) => { const F: any = e.objs[ctx.este]; return !!F && feriu(e, F) && F.feriuJog.jc.includes(o.ctrl); };
