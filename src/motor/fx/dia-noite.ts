// src/motor/fx/dia-noite.ts — dia e noite (CR 726) e diurno/noturno (daybound/nightbound, CR 702.145).
// e.diaNoite: undefined (nem dia nem noite, 726.1), 'dia' ou 'noite'. É do jogo, não de um jogador.
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H } from '../efeitos';

type Hora = 'dia' | 'noite';
const ehDiurna = (e: Estado, o: Obj) => M.temKw(e, o, 'diurno'), ehNoturna = (e: Estado, o: Obj) => M.temKw(e, o, 'noturno');
// 702.145b/e: a permanente diurna/noturna só transforma pela própria regra (transformar de efeito não a vira)
M.ehDiaNoite = (e: Estado, o: Obj) => ehDiurna(e, o) || ehNoturna(e, o);
// vira a face; silenciosa = "entra transformada" (702.145c/f: não é o evento transforma)
const virarFace = (e: Estado, o: Obj, silenciosa: boolean) => {
  const c = M.carta(o.n); if (!c || c.forma !== 'duplaFace' || !c.faces) return false;
  const nova = o.face == null ? 0 : null; o.face = nova; e.vCamada = (e.vCamada || 0) + 1;
  if (silenciosa) return true;
  o.transf = (o.transf || 0) + 1; M.log(e, M.carta(o.n).n, 'transforma em', M.dadoFace(c, nova).n); M.evento(e, { ev: 'transforma', id: o.id, ts: o.ts });
  return true;
};
// 726.2: vira dia/noite; 702.145c/f: ao virar noite cada diurna transforma, ao virar dia cada noturna transforma
M.mudarDiaNoite = (e: Estado, para: Hora) => {
  if (e.diaNoite === para) return;
  e.diaNoite = para; M.log(e, 'jogo', para === 'dia' ? 'vira dia' : 'vira noite');
  const vira = para === 'noite' ? ehDiurna : ehNoturna;
  for (const id of [...e.campo]) { const o = e.objs[id]; if (o && vira(e, o)) virarFace(e, o, false); }
};
// verificado com as ações de estado: 702.145d/g (nem dia nem noite e há diurna → dia; só noturna → noite) e a diurna
// que entra de noite (ou a noturna de dia) entra transformada (702.145c/f). Devolve se mudou algo.
M.diaNoiteEstado = (e: Estado): boolean => {
  let mudou = false;
  const perm = e.campo.map((id: number) => e.objs[id]).filter(Boolean) as Obj[];
  if (!e.diaNoite) {
    if (perm.some(o => ehDiurna(e, o))) { M.mudarDiaNoite(e, 'dia'); mudou = true; }
    else if (perm.some(o => ehNoturna(e, o))) { M.mudarDiaNoite(e, 'noite'); mudou = true; }
    if (!e.diaNoite) return mudou;
  }
  for (const o of perm) {
    if ((e.diaNoite === 'noite' && ehDiurna(e, o)) || (e.diaNoite === 'dia' && ehNoturna(e, o))) mudou = virarFace(e, o, true) || mudou;
  }
  return mudou;
};
// 726.3a: ao começar o turno seguinte. De dia, se o ativo do turno que acaba não conjurou mágica nele → noite;
// de noite, se conjurou duas ou mais → dia. Chamada antes de trocar o ativo (T.ativo/T.n ainda são do turno que acaba).
M.diaNoiteTurno = (e: Estado) => {
  if (!e.diaNoite) return;
  const T = e.turno, J = e.jogs[T.ativo], qtd = J && J.conjT && J.conjT.t === T.n ? J.conjT.n : 0;
  if (e.diaNoite === 'dia' && qtd === 0) M.mudarDiaNoite(e, 'noite');
  else if (e.diaNoite === 'noite' && qtd >= 2) M.mudarDiaNoite(e, 'dia');
};

Object.assign(H, {
  tornarDia: { ok: f => f.em === undefined, fx(e: Estado, _f: Efeito, _c: Ctx) { M.mudarDiaNoite(e, 'dia'); } },     // "it becomes day" (726.2)
  tornarNoite: { ok: f => f.em === undefined, fx(e: Estado, _f: Efeito, _c: Ctx) { M.mudarDiaNoite(e, 'noite'); } }, // "it becomes night"
} satisfies Record<string, Manipulador>);
