// src/motor/testes/cena.ts — mesa montada à mão para um caso (casos.test.ts) e para o teste isolado de carta
import { M } from '../index';
import type { CfgJogo, Deck, Estado, Obj, Pergunta } from '../tipos';
export interface EstadoTeste extends Estado { perg: Pergunta; por: (j: number, n: string, o?: any) => Obj }
const novoJogo = (decks: Deck[], cfg?: CfgJogo) => M.novoJogo(decks, cfg) as EstadoTeste;
export const enche = (n: number, c = 'Wastes') => Array(n).fill(c);

export function cena({ jogs = 2, cmd = [], campo = [], mao = [], grimorio = 30, passo = 'principal1' }: any = {}): EstadoTeste {
  const decks: Deck[] = [];
  for (let i = 0; i < jogs; i++) decks.push({ comandante: cmd[i] ? [cmd[i]] : [], cartas: enche(grimorio) });
  const e = novoJogo(decks, { semente: 3 });
  Object.assign(e.turno, { n: 2, ativo: 0, primeiro: 0, passo, feito: true, passar: false });
  const por = (j: number, n: string, o: any = {}): Obj => {
    const id = e.prox;
    const obj = { id, n, dono: j, ctrl: j, zona: 'grimorio' as const, ts: ++e.ts, virada: false, dano: 0, marc: {} as any, doente: false, cmd: false };
    e.objs[id] = obj; e.prox++; e.jogs[j].zonas.grimorio.push(id);
    const z = o.zona || 'campo';
    M.mover(e, id, z, { virada: !!o.virada });
    Object.assign(obj, { doente: !!o.doente }, o.obj || {});
    return obj;
  };
  for (const [j, n, o] of campo) por(j, n, o);
  for (const [j, n] of mao) por(j, n, { zona: 'mao' });
  e.entrouCemiterioOuExilio = []; e.pend = []; e.lote = [];
  e.por = por;
  return e;
}
