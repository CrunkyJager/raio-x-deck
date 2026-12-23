// src/motor/combate-extra.ts — "Only land creatures can attack during that combat phase" (Bumi, Unleashed; CR 500.8):
// faseExtra {fase:'combate', soAtacam: filtro}. A fila T.extras guarda {fase, so, voce}; ao entrar nessa fase (turno.ts)
// fica em T.soAtacam até a fase acabar; podeAtacar (combate.ts) pergunta aqui.
import { M, type Estado, type Obj } from './nucleo';

M.soAtacamOk = (f: any) => !f.soAtacam || (f.fase === 'combate' && !f.depoisDe && M.filtroOk(f.soAtacam));
M.atacaNoExtra = (e: Estado, o: Obj) => { const R = e.turno.soAtacam;
  return !R || M.bate(e, o, { ...R.so, zona: 'campo' }, { voce: R.voce } as any); };
