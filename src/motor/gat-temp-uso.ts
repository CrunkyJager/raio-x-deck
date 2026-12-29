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
