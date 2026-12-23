// src/motor/etapa-extra.ts — etapa extra dentro da fase (CR 500.8): "that player gets an additional upkeep step after this
// step" (Paradox Haze; op faseExtra com fase 'manutencao'). Fica em turno.etapasExtra e o M.depoisDoPasso (combate.ts) vai a
// ela ao fim da etapa atual. turno.manut conta as manutenções já terminadas no turno (condição primeiraManutencao).
import { M, type Estado } from './nucleo';

M.etapaExtra = (e: Estado) => {
  const T = e.turno; (T.etapasExtra ||= []).push({ passo: 'manutencao', apos: T.passo, t: T.n });
  M.log(e, 'etapa de manutenção extra depois desta');
};
/** é a primeira etapa de manutenção do turno ("first upkeep each turn"): a extra não é */
M.ehPrimeiraManutencao = (e: Estado) => e.turno.passo === 'manutencao' && !(e.turno.manut && e.turno.manut.t === e.turno.n);
