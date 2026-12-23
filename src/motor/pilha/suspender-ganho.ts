// src/motor/pilha/suspender-ganho.ts — "If the spell is countered this way, exile it with three time counters on it
// instead of putting it into its owner's graveyard. If it doesn't have suspend, it gains suspend" (Delay; 702.62a, 702.62b):
// op anular com para 'exilio' e suspender N. A carta que ganhou suspender o tem enquanto estiver no exílio com o mesmo ts.
import { M, type Efeito, type Estado, type Obj } from '../nucleo';
M.suspAnuladaOk = (f: Efeito) => f.suspender === undefined || (f.para === 'exilio' && Number.isInteger(f.suspender) && f.suspender > 0);
M.suspGanho = (o: Obj) => o.ganhouSusp === o.ts && o.zona === 'exilio' ? { k: 'suspender', n: 1, custo: { g: 0, p: [] } } : null;
M.suspenderAnulada = (e: Estado, o: Obj, n: number) => {
  if (o.zona !== 'exilio') return;
  const tinha = !!M.suspenderDe(e, o); o.marc.time = n; o.suspensa = true; if (!tinha) o.ganhouSusp = o.ts;
  M.log(e, o.n, 'vai ao exílio com', n, 'marcadores de tempo' + (tinha ? '' : ' e ganha suspender'));
};
