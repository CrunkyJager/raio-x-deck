// src/motor/pilha/tirar-marcadores.ts — "Remove three counters from among other artifacts, creatures, and planeswalkers
// you control" como custo de habilidade ativada (Tekuthal, Inquiry Dominus; CR 602.2b, 118.3, 122.8). custo.tirarMarcadores
// = {f, qtd}: qtd marcadores de QUALQUER tipo, somados entre as permanentes suas que batem em f (várias de uma ou de várias).
// Quem ativa escolhe um a um (permanente + tipo) junto dos outros custos (601.2h); pagar = tirar (não é "pôr": 122.1).
import { M, type Custo, type Estado, type Obj, type Responder } from '../nucleo';

type Tirado = { id: number; ts: number; tipo: string };
M.tirarMarcsOk = (d: any) => d === undefined || (!!d && typeof d === 'object' && M.filtroOk(d.f || {}) && Number.isInteger(d.qtd) && d.qtd > 0
  && (d.tipoMarc === undefined || (typeof d.tipoMarc === 'string' && !!d.tipoMarc))
  && Object.keys(d).every(k => k === 'f' || k === 'qtd' || k === 'tipoMarc'));   // ausente = ok
const candTirar = (e: Estado, j: number, c: Custo, fonte: Obj | null): Obj[] =>
  M.objetosQue(e, { ...(c.tirarMarcadores.f || {}), ctrl: 'voce', zona: 'campo' }, { voce: j, este: fonte && fonte.id });
// tipoMarc: "Remove two +1/+1 counters from among..." (Iron Spider) só aceita marcador daquele tipo; sem tipoMarc, qualquer um
const marcsDe = (o: Obj, c?: Custo) => Object.entries(o.marc || {}).filter(([t, n]) => (n as number) > 0
  && (!c || !c.tirarMarcadores.tipoMarc || t === c.tirarMarcadores.tipoMarc)) as [string, number][];
// dá para pagar? a soma dos marcadores das candidatas chega na qtd
M.podeTirarMarcs = (e: Estado, j: number, c: Custo, fonte: Obj | null) => !c.tirarMarcadores
  || candTirar(e, j, c, fonte).reduce((s, o) => s + marcsDe(o, c).reduce((t, [, n]) => t + n, 0), 0) >= c.tirarMarcadores.qtd;
M.escolherTirarMarcs = (e: Estado, j: number, c: Custo, fonte: Obj, ask: Responder): Tirado[] => {
  if (!c || !c.tirarMarcadores) return [];
  const r: Tirado[] = [], usado = (id: number, tipo: string) => r.filter(x => x.id === id && x.tipo === tipo).length;
  for (let i = 0; i < c.tirarMarcadores.qtd; i++) {
    const ops = candTirar(e, j, c, fonte).flatMap(o => marcsDe(o, c).filter(([t, n]) => n > usado(o.id, t))
      .map(([tipo]) => ({ a: 'tirarMarcador', id: o.id, tipo })));
    if (!ops.length) break;
    const op = ask(j, 'custo', ops, { o: 'tirarMarcador' }); r.push({ id: op.id, ts: e.objs[op.id].ts, tipo: op.tipo });
  }
  return r;
};
M.pagarTirarMarcs = (e: Estado, l: Tirado[]) => {
  for (const t of l) { const o = e.objs[t.id]; if (!o || o.ts !== t.ts || !(o.marc[t.tipo] > 0)) continue;
    o.marc[t.tipo] -= 1; e.vCamada = (e.vCamada || 0) + 1; }   // porta-ok: custo: tirar marcador (122.8)
  if (l.length) M.log(e, 'tira', l.length, 'marcadores (custo):', l.map(t => e.objs[t.id].n + ' ' + t.tipo).join(', '));
};
// no custo de mágica (fonte null: custo adicional, "by removing six counters from among creatures you control", Quilled Greatwurm,
// 601.2b/601.2h): escolhido junto dos outros custos físicos (pagar.ts) e pago no pagarFisico; na habilidade ativada o pilha.ts escolhe à parte
M.tirarMarcsMagica = (e: Estado, j: number, c: Custo, fonte: number | null, daMao: number | null, ask: Responder): Tirado[] =>
  c.tirarMarcadores && fonte === null && daMao !== null ? M.escolherTirarMarcs(e, j, c, e.objs[daMao], ask) : [];
