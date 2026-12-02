/* Montar guiado: metas do passo 3 (ramp, compra, remoção… e terrenos) pelos decks médios do EDHREC. */
import { pagina } from '../../pagina';
import type { Dic, Deck } from './base';

export const num = (v: unknown) => parseFloat(String(v || '').replace(/\./g, '').replace(',', '.')) || 0;
export interface Meta { base: number[]; contraAzul: number; verde: number; azulCompra: number; tema: Dic<number[]>; tribo: Dic<number[]>; bracket: Dic<number[]>; barato: number[]; terrenos: { a: number; b: number; tema: Dic<number>; bracket: Dic<number>; barato: number } }
// metas do Passo 3 calibradas nos decks médios do EDHREC (ferramentas/calibra, 382 decks: os 10 comandantes mais jogados de cada tema,
// 3 de cada tribo, e 36 comandantes em cada bracket e no orçamento baixo). Ordem: ramp, compra, remoção, limpa-mesa, proteção, contramágica.
// Tema/tribo/bracket/orçamento = diferença para a média geral (tema já sem o efeito da cor). Gerado por ferramentas/calibra/gera_meta.py.
export const META: Meta = { base: [10,13.6,7.3,2.5,5.2,1.8], contraAzul: 3.7, verde: 2.1, azulCompra: 0.5,
  tema: { voltron: [-2,-3.6,-2.1,-0.6,9,-0.1], tokens: [-0.7,-2.6,0.5,-0.2,-1,0.5], counters: [-0.4,-0.7,-0.7,-0.3,1,-0.5], graveyard: [0.1,2,0.3,-0.2,-2.6,-0.4], artifacts: [2.4,1.6,-1.7,-0.6,-0.1,-0.1], enchant: [-0.9,0.8,1.2,-0.5,1.4,-1.5], spells: [1.1,7.3,1.8,-0.1,-2,1], sac: [-0.3,-3.2,1.9,1.3,-2.7,-0.3], life: [-0.9,-1.8,0.5,0.5,-2.1,0.1], lands: [2.8,-1.5,-2.4,-1.3,-2.2,-0.8], combat: [0.2,-4,0.9,0.1,2,0], draw: [0.1,10.9,-0.6,-0.3,-1.9,0.7], flying: [0.5,-2.2,-0,0.4,0.8,0.5], tribe: [-0.5,-1.1,0.5,0.3,0.3,0.2] },
  tribo: { Elf: [1.7,-1.1,0.7,-0.1,1.4,-0.9], Goblin: [-1.2,-0.7,1.4,-0.1,-1,-0.9], Zombie: [-1.2,-2.6,-0.8,1.4,-0.6,0.3], Dragon: [0.9,-2.1,1.2,0.3,-0.6,-0.4], Vampire: [-1,0.4,0.4,0.6,-1.1,-0.9], Merfolk: [-1.8,1.9,-1.3,0.8,0.4,2.6], Angel: [-0.7,-2.2,0.6,1.1,3.2,-0.9], Dinosaur: [-0.3,-0.1,1.7,0.1,0.4,-0.9], Wizard: [-0.3,0.4,1.4,0.6,-1.1,2.9], Human: [0.3,-0.4,1.4,-0.1,1.2,0.1], Sliver: [-0.8,-4.3,-1.1,-0.6,0.9,-0.4], Cat: [-1.6,-2.4,-0.1,-0.4,0.5,-0.9] },
  bracket: { 1: [-0.3,0.9,1.1,-0.2,-0.9,-0.5], 2: [-0.2,1.1,1,0.2,-0.6,-0.6], 3: [-0.1,0.1,0,0,0.1,-0.1], 4: [-1.1,-1.2,-1.2,0.1,0.8,0.6] },
  barato: [-0.1,2.2,2.4,-0,-1.7,-0.6],
  // terrenos = a + b × custo médio das mágicas (regressão nos decks médios) + a mais/a menos por tema, bracket e orçamento
  terrenos: { a: 31.53, b: 1.28, tema: { voltron: 0.1, tokens: -0.4, counters: 0.3, graveyard: 0.4, artifacts: -1, enchant: -0.2, spells: -0.7, sac: -0.6, life: -0.3, lands: 1.9, combat: -0.5, draw: 0.1, flying: -0.5, tribe: -0.2 }, bracket: { 1: 1, 2: 0.5, 3: 0.2, 4: -0.5 }, barato: 1 } };
pagina.metas = (on: Set<string>, I: Set<string>, d: Deck, tb: string) => metas(on, I, d, tb); // para a análise usar as mesmas metas (teste: raiox:refsMeta)
export const META_N: Dic<string> = { voltron: 'Auras e equipamentos', tokens: 'Fichas', counters: 'Marcadores', graveyard: 'Cemitério', artifacts: 'Artefatos', enchant: 'Encantamentos', spells: 'Mágicas', sac: 'Sacrifício', life: 'Ganho de vida', lands: 'Landfall', combat: 'Ataque', draw: 'Comprar muitas', flying: 'Voar', tribe: 'Tribo' };
// vários temas: média das diferenças dos temas marcados. Cada meta vem com a conta, para a tela mostrar.
export function metas(on: Set<string>, I: Set<string>, d: Deck, tb: string) {
  const ts = [...on].filter(t => META.tema[t]);
  const dif = (t: string, i: number) => t === 'tribe' && META.tribo[tb] ? META.tribo[tb][i] : META.tema[t][i];
  const nomeT = (t: string) => t === 'tribe' && tb ? 'tribo ' + tb + (META.tribo[tb] ? '' : ' (média das tribos)') : META_N[t];
  const br = +d.alvo.br || 0, teto = num(d.alvo.teto), tetoC = num(d.alvo.tetoCarta);
  const barato = (teto && teto <= 1000) || (tetoC && tetoC <= 15) ? 1 : (teto && teto <= 2500) || (tetoC && tetoC <= 30) ? 0.5 : 0;
  const out: Dic<{ alvo: number; conta: string }> & { lands?: { adj: number; conta: string } } = {};
  ['ramp', 'draw', 'removal', 'wipe', 'protect', 'counter'].forEach((k, i) => {
    if (k === 'counter' && !I.has('U')) return;
    const partes: [string, number][] = [];
    let x = k === 'counter' ? META.contraAzul : META.base[i];
    partes.push(['média geral', x]);
    if (ts.length) { const v = ts.reduce((s, t) => s + dif(t, i), 0) / ts.length; partes.push([ts.length > 1 ? 'temas ' + ts.map(nomeT).join(' + ') + ' (média)' : (ts[0] === 'tribe' ? '' : 'tema ') + nomeT(ts[0]), v]); }
    if (k === 'ramp') partes.push([I.has('G') ? 'tem verde' : 'sem verde', I.has('G') ? META.verde : -META.verde]);
    if (k === 'draw') partes.push([I.has('U') ? 'tem azul' : 'sem azul', I.has('U') ? META.azulCompra : -META.azulCompra]);
    if (META.bracket[br]) partes.push(['bracket ' + br, META.bracket[br][i]]);
    if (barato) partes.push([barato === 1 ? 'orçamento baixo' : 'orçamento médio', META.barato[i] * barato]);
    const tot = partes.reduce((s, p) => s + p[1], 0);
    const min = (<Dic<number>>{ ramp: 6, draw: 6, removal: 4, wipe: 1, protect: 2, counter: 1 })[k];
    const alvo = Math.max(min, Math.round(tot));
    const f = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v).toFixed(1).replace('.', ',').replace(',0', '');
    const conta = partes.filter((p, j) => j === 0 || Math.abs(p[1]) >= 0.05).map((p, j) => j === 0 ? `${p[0]} ${p[1].toFixed(1).replace('.', ',')}` : `${p[0]} ${f(p[1])}`).join(', ');
    out[k] = { alvo, conta: `decks médios do EDHREC: ${conta} = ${alvo}` };
  });
  // terrenos: a + b × custo médio (no estado()) + a mais/a menos por tema, bracket e orçamento
  const TT = META.terrenos, pl: [string, number][] = [];
  if (ts.length) { const v = ts.reduce((s, t) => s + (TT.tema[t] || 0), 0) / ts.length; if (Math.abs(v) >= 0.05) pl.push([ts.length > 1 ? 'temas ' + ts.map(nomeT).join(' + ') : (ts[0] === 'tribe' ? 'tribo' : 'tema ' + nomeT(ts[0])), v]); }
  if (TT.bracket[br]) pl.push(['bracket ' + br, TT.bracket[br]]);
  if (barato) pl.push([barato === 1 ? 'orçamento baixo' : 'orçamento médio', TT.barato * barato]);
  const fT = (v: number) => (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1).replace('.', ',').replace(',0', '');
  out.lands = { adj: pl.reduce((s, p) => s + p[1], 0), conta: pl.map(p => `${p[0]} ${fT(p[1])}`).join(', ') };
  return out;
}
