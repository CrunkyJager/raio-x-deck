// src/motor/ia/valor.ts — T21 pedaço 2: quanto vale uma carta para a IA, pelo que ela FAZ no Raio-X (ramp, compra,
// remoção, limpa-mesa, proteção, contramágica), lido do banco próprio (perfilBanco, src/analise/banco.ts: os fx de
// banco/cartas/*.json). Nunca regex no inglês nem forge-db. Carta sem dado (ou com falta) vale só o corpo/vm.
import { perfilBanco, type Perfil } from '../../analise/banco';

/** os pesos de cada função no Raio-X: os mesmos de PESO_K (src/analise/efeitos.ts; o teste confere) */
export const PESO_FUNCAO = { ramp: 1, draw: 1, removal: 1, wipe: 0.8, protect: 0.8, counter: 0.7 } as const;
const RAMP: Record<string, number> = { pedra: 1, dork: 1, terreno: 1, tesouro: 0.7, reduz: 0.6, altar: 0.5, condicional: 0.4, ritual: 0.3 };
const ALCANCE: Record<string, number> = { permanente: 1.1, criaturaMais: 1, criatura: 0.9, artenc: 0.7, outro: 0.5, '': 0.5 };

/** o valor de cada função que a carta faz (0 = não faz); repetir (gatilho, ativada, estática) vale mais */
export function funcoesDe(P: Perfil): Record<keyof typeof PESO_FUNCAO, number> {
  const rep = (k: string, x: number) => (P.rep.has(k) ? x * 2.5 : x);
  const v = { ramp: 0, draw: 0, removal: 0, wipe: 0, protect: 0, counter: 0 };
  if (P.ramp) v.ramp = RAMP[P.ramp] ?? 0.5;
  if (P.f.has('draw')) v.draw = rep('draw', P.draw.loot ? 0.3 : 0.4 * Math.min(4, Math.max(1, P.draw.n)));
  if (P.f.has('removal')) v.removal = rep('removal', (ALCANCE[P.removal.alcance] ?? 0.5) * (P.removal.restrito ? 0.7 : 1));
  if (P.f.has('wipe')) v.wipe = P.wipe.lado ? 2.2 : 1.5;
  if (P.f.has('protect')) v.protect = P.protect.todas ? 1.2 : 0.6;
  if (P.f.has('counter')) v.counter = rep('counter', P.counter.pagavel ? 0.5 : 0.8);
  return v;
}

const CACHE = new Map<string, number>();
/** o valor Raio-X da carta (soma das funções × PESO_FUNCAO); 0 sem perfil ou com falta */
export function valorCarta(nome: string): number {
  let x = CACHE.get(nome);
  if (x !== undefined) return x;
  const P = perfilBanco(nome);
  x = 0;
  if (P && !P.falta) { const f = funcoesDe(P); for (const k of Object.keys(PESO_FUNCAO) as (keyof typeof PESO_FUNCAO)[]) x += f[k] * PESO_FUNCAO[k]; }
  CACHE.set(nome, x);
  return x;
}
