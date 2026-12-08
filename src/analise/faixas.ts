// src/analise/faixas.ts — faixa de ramp e de compra pelo deck (FARSEER 08/12/2026, ramo faixa-ramp-curva).
// Antes: fixa (ramp 10–15, compra 10–16) para todo deck. Agora o mínimo anda com a curva, as cores e a pressa do plano:
// curva baixa e plano que ganha cedo pedem menos; 4–5 cores, curva alta e plano lento pedem mais. A largura da faixa fica igual.
// Só conta (custo médio, cores, plano); nada de ler o texto das cartas.
import type { Analise, Ref } from './tipos';

/** planos que ganham cedo (batem ou vão largo logo) e planos que precisam de mana grande para virar */
const RAPIDOS = new Set(['ataque', 'largo', 'aristo', 'voltron', 'veneno', 'combates', 'tempo']);
const LENTOS = new Set(['grande', 'trapaca', 'fireball', 'controle', 'turnos', 'pw', 'landfall', 'limpa', 'stax', 'fort']);
const CURVA_MEDIA = 3;   // custo médio de um deck comum de Commander

const limitar = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const virgula = (n: number) => n.toFixed(2).replace('.', ',');

/** pressa do plano: −1 ganha cedo, +1 precisa de mana grande, 0 os dois ou nenhum */
export function pressaDoPlano(ativos: string[]) {
  const rapido = ativos.some(k => RAPIDOS.has(k)), lento = ativos.some(k => LENTOS.has(k));
  return rapido === lento ? 0 : rapido ? -1 : 1;
}

/** mínimos de ramp e de compra para este deck (a largura é a de antes: ramp +5, compra +6) */
export function faixaRampCompra(custoMedio: number, nCores: number, pressa: number) {
  const curva = custoMedio - CURVA_MEDIA;
  const cores = (nCores >= 4 ? 1 : 0) + (nCores >= 5 ? 1 : 0);
  const ramp = limitar(Math.round(10 + 2 * curva + cores + pressa), 7, 14);
  const compra = limitar(Math.round(10 + curva + 0.5 * pressa), 8, 12);
  return { ramp: { lo: ramp, hi: ramp + 5 }, draw: { lo: compra, hi: compra + 6 } };
}

/** troca as faixas de ramp e compra do deck (depois do plano lido; antes das faixas próprias de cada plano) */
export function ajustarRampCompra(analise: Analise) {
  const ativos = analise.plano?.ativos || [], pressa = pressaDoPlano(ativos), nCores = analise.ident.size;
  const fx = faixaRampCompra(analise.avgMV, nCores, pressa);
  const motivo = [`custo médio ${virgula(analise.avgMV)}`, `${nCores} ${nCores === 1 ? 'cor' : 'cores'}`];
  if (pressa) motivo.push(pressa < 0 ? 'plano que ganha cedo' : 'plano que precisa de mana grande');
  const por = ` Faixa deste deck pela curva, cores e plano (${motivo.join(', ')}); a comum é `;
  for (const [k, comum] of [['ramp', '10–15'], ['draw', '10–16']] as const) {
    const ref = analise.refs.find(r => r.k === k) as Ref | undefined; if (!ref) continue;
    Object.assign(ref, fx[k], { why: ref.why + por + comum + '.' });
  }
}
