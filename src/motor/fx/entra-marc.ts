// src/motor/fx/entra-marc.ts — "put onto the battlefield with N counters" / "enters with an additional counter" (614.1c) no
// efeito que põe no campo (cavar e mover). entraMarc = {marcadores, f?} ou lista deles: cada item cujo f bate no objeto soma os
// seus marcadores ("an additional +1/+1 counter on it if it's a creature and an additional loyalty counter on it if it's a
// planeswalker", Semester's End). Somam aos de sempre (lealdade inicial, entraMarc das substituições): aplicarEntrada põe por cima.
import { M, type Ctx, type Estado } from '../nucleo';

const itemOk = (x: any) => !!x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).every(k => k === 'marcadores' || k === 'f')
  && !!x.marcadores && typeof x.marcadores === 'object' && Object.values(x.marcadores).every(n => Number.isInteger(n) && (n as number) > 0)
  && (x.f === undefined || M.filtroOk(x.f));
M.entraMarcOk = (d: any) => d === undefined || (Array.isArray(d) ? d.length > 0 && d.every(itemOk) : itemOk(d));
/** os marcadores com que o objeto id entra ({marc} para o plano de entrada) ou {} */
M.marcEntrando = (e: Estado, d: any, id: number, ctx: Ctx): { marc?: Record<string, number> } => {
  if (!d) return {};
  const marc: Record<string, number> = {};
  for (const x of Array.isArray(d) ? d : [d]) if (!x.f || M.bate(e, e.objs[id], { ...x.f, zona: e.objs[id].zona }, ctx))
    for (const t in x.marcadores) marc[t] = (marc[t] || 0) + x.marcadores[t];
  return Object.keys(marc).length ? { marc } : {};
};
