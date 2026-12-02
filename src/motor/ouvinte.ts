// T63 pedaço 2: ouvinte por partida. Quem olha uma partida (a arena da Mesa: o registro de lances e a contagem
// da partida simulada) liga um Ouvinte nela em vez de trocar M.log/M.executar/M.evento/M.perderVida. Vale só
// para aquela partida (o mesmo objeto Estado: as cópias da IA, M.clonar, não levam ouvinte).
import { M, type Ctx, type Efeito, type Estado, type Perguntar } from './nucleo';

export interface Ouvinte {
  /** no lugar do registro em e.log (que só cresce com cfg.log) */
  aoLogar?: (p: any[]) => void;
  /** antes de o motor tratar o evento */
  aoEvento?: (ev: any) => void;
  /** em volta de cada efeito; seguir() executa o efeito de fato */
  aoExecutar?: (f: Efeito, ctx: Ctx, ask: Perguntar | undefined, seguir: () => any) => any;
  /** antes de o jogador j perder q de vida */
  aoPerderVida?: (j: number, q: number) => void;
}

const OUVINTES = new WeakMap<Estado, Ouvinte>();
/** liga (ou, com null, desliga) o ouvinte da partida e */
M.ouvir = (e: Estado, ouv: Ouvinte | null) => { if (ouv) OUVINTES.set(e, ouv); else OUVINTES.delete(e); };

const log = M.log, executar = M.executar, evento = M.evento, perderVida = M.perderVida, novoJogo = M.novoJogo;
M.log = (e, ...p) => { const o = OUVINTES.get(e); if (o?.aoLogar) o.aoLogar(p); else log(e, ...p); };
M.evento = (e, ev, ...r) => { OUVINTES.get(e)?.aoEvento?.(ev); return evento(e, ev, ...r); };
M.executar = (e, f, ctx, ask) => {
  const o = OUVINTES.get(e);
  return o?.aoExecutar ? o.aoExecutar(f, ctx, ask, () => executar(e, f, ctx, ask)) : executar(e, f, ctx, ask);
};
M.perderVida = (e, j, q, ...r) => { OUVINTES.get(e)?.aoPerderVida?.(j, q); return perderVida(e, j, q, ...r); };
M.novoJogo = (decks, cfg, ouv) => { const e = novoJogo(decks, cfg); if (ouv) M.ouvir(e, ouv); return e; };
