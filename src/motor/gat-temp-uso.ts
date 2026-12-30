// src/motor/gat-temp-uso.ts — quanto um gatilho de efeito temporário/emblema (603.7) pode disparar (lido em gatilhos.ts: temporarios).
// proxima ("when you next …", 603.7c): uma vez só; "when you next cast X or activate Y" é UM gatilho escrito em dois (Magus Lucea
// Kane): o primeiro que dispara gasta todos os proxima do efeito. limite umaPorTurno ("once each turn"): uma vez por turno.
import { M, type Estado } from './nucleo';
import type { Gatilho } from './tipos';

// antes de bater: já gasto? (um proxima tirado por outro do mesmo efeito, ou o umaPorTurno que já disparou neste turno)
M.tempGasto = (e: Estado, t: any, g: Gatilho) => (g.proxima && !t.gat.includes(g))
  || (g.limite === 'umaPorTurno' && !!(e.turno.lim || {})['t' + t.ts + ':' + t.gat.indexOf(g)]);
// depois de bater (a condição vale): marca o uso
M.tempUsar = (e: Estado, t: any, g: Gatilho) => {
  if (g.limite === 'umaPorTurno') { const T: any = e.turno; (T.lim = T.lim || {})['t' + t.ts + ':' + t.gat.indexOf(g)] = true; }
  if (g.proxima) t.gat = t.gat.filter((x: Gatilho) => !x.proxima);
};

// contagem por jogador e por turno do evento (CR 603.2): o mesmo filtro no gatilho da permanente e no do emblema/efeito
// temporário (Jace, Unraveler of Secrets −8: "their first spell each turn" só anula a primeira de cada turno do oponente).
// primeiraNoTurno: a mágica do evento é a 1ª do turno daquele jogador que bate o quem ("first noncreature spell", Esper Sentinel);
// naoPrimeira: não a primeira (Xyris na compra; Shaken Faith); nCompra: "draw your second card each turn", a N-ésima.
M.contaNoTurnoOk = (e: Estado, g: Gatilho, ev: any, F: { id: number; ctrl: number }) => {
  if (g.primeiraNoTurno) {
    const H = e.jogs[ev.j] && e.jogs[ev.j].conjH, l = H && H.t === e.turno.n ? H.l : [];
    const k0 = l.findIndex((x: any) => !g.quem || M.bate(e, x, g.quem, { voce: F.ctrl, este: F.id }));
    if (k0 < 0 || l[k0].id !== ev.id) return false;
  }
  if (g.naoPrimeira && (ev.ev === 'conjura' ? M.primeiraConj(e, ev) : ev.primeiraEtapa)) return false;
  if (g.nCompra !== undefined && ev.nT !== g.nCompra) return false;
  return true;
};
