// src/motor/substeventos.ts — substituições de ações de jogador que não mudam zona nem dano (T19, 02/12/2026).
// Registra o validador no SUBST de efeitos.ts e pendura a leitura em M. Ver MAPA.md.
import { M, type Estado, type Subst } from './nucleo';
import { SUBST, substsDe } from './efeitos';

// "If you would proliferate, proliferate twice instead" (Tekuthal, Inquiry Dominus; 614.1a): subst ev 'proliferar',
// jog 'voce', muda.mult N. Duas fontes: cada uma vale uma vez (616.5) e as vezes multiplicam.
SUBST.proliferar = (s: Subst) => !!s.muda && Object.keys(s.muda).length === 1 && Number.isInteger(s.muda.mult) && s.muda.mult > 1
  && Object.keys(s).every(k => ['ev', 'jog', 'muda'].includes(k)) && (s.jog === undefined || s.jog === 'voce');
M.vezesProliferar = (e: Estado, j: number) => substsDe(e, 'proliferar')
  .filter(({ F }) => F.ctrl === j).reduce((n: number, { s }) => n * s.muda.mult, 1);

// "If an opponent would begin an extra turn, that player skips that turn instead" (Trouble in Pairs, 614.1b/614.10):
// subst ev 'turnoExtra', jog (relativo a quem tem a substituição), muda.impedir. Lido em turno.ts ao tirar o próximo turno.
SUBST.turnoExtra = (s: Subst) => !!s.muda && Object.keys(s.muda).length === 1 && s.muda.impedir === true
  && Object.keys(s).every(k => ['ev', 'jog', 'muda'].includes(k)) && ['voce', 'oponente'].includes(s.jog as string);
M.pulaTurnoExtra = (e: Estado, j: number) => substsDe(e, 'turnoExtra').some(({ F, s }) => (s.jog === 'voce') === (F.ctrl === j));
