// src/analise/precos.ts — T61: preços em reais (MYP + cotação do dólar, que a tela busca e grava em est). Saiu do analise.ts sem mudar o código.
import { DB, F, C } from './cartas';
import { precosMyp } from '../dados/porta';
import { est } from './estado';

// ---------- preços em reais ----------
// Fonte principal: menor anúncio no MYP Cards, em reais (precos-myp.js, API pública; ferramentas/precos/coleta_myp.py).
// Carta sem anúncio lá: preço do Scryfall em dólar convertido pela cotação do dia (AwesomeAPI), guardada por 12 h.
// Por dentro tudo continua em "dólar" (campo usd): a carta do MYP vira reais ÷ cotação (aplicaMyp), e brlTxt multiplica de volta.
// Condição da API do MYP: mostrar a fonte com link onde o preço aparece (fonteMyp / fontePrecos).
export const MYP = (precosMyp() || {}).p || {};
export const MYP_DATA = precosMyp()?.data ? precosMyp()!.data!.split('-').reverse().join('/') : '';
export const temMyp = (n: string) => MYP[n] != null;
export const fonteMyp = (txt = 'MYP Cards') => `<a class="fonte" href="https://mypcards.com" target="_blank" rel="noopener">${txt}</a>`;
// frase de fonte para um conjunto de cartas (nomes): quantas têm preço do MYP e o que vale para as outras
export function fontePrecos(nomes: string[]) {
  const ns = [...new Set<string>(nomes)].filter(n => { const c = C(n); return c && !/Basic/.test(c.t || ''); });
  const fora = ns.filter(n => !temMyp(n)).length;
  return `Preços: menor anúncio no ${fonteMyp()}${MYP_DATA ? ` (${MYP_DATA})` : ''}` + (fora ? `; ${fora === ns.length ? 'todas' : fora} sem anúncio lá: Scryfall convertido, <span data-cotacao>${est.usdBrlInfo}</span>` : '');
}
export const aplicaMyp = () => { for (const n in MYP) { const e = DB.cards[n]; if (e) e[F.usd] = MYP[n] / est.usdBrl; } };
export const brlTxt = (usd: number, cents?: boolean | number) => 'R$ ' + ((usd || 0) * est.usdBrl).toLocaleString('pt-BR', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
export const brl = (usd: number, cents?: boolean | number) => `<span data-usd="${usd || 0}"${cents ? ' data-cents="1"' : ''}>${brlTxt(usd, cents)}</span>`;
export const toUsd = (reais: number) => (reais > 0 ? reais / est.usdBrl : Infinity);
