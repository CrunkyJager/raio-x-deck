/* Montar guiado: nomes e símbolos das cores. */
import { raioX, type Dic } from './base';

export const ORDEM = 'WUBRG';
export const ordena = (s: string) => [...new Set(String(s).split(''))].filter(x => ORDEM.includes(x)).sort((a, b) => ORDEM.indexOf(a) - ORDEM.indexOf(b)).join('');
export const NOMES: Dic<string> = {
  '': 'Incolor', W: 'Branco', U: 'Azul', B: 'Preto', R: 'Vermelho', G: 'Verde',
  WU: 'Azorius', UB: 'Dimir', BR: 'Rakdos', RG: 'Gruul', WG: 'Selesnya', WB: 'Orzhov', UR: 'Izzet', BG: 'Golgari', WR: 'Boros', UG: 'Simic',
  WUB: 'Esper', UBR: 'Grixis', BRG: 'Jund', WRG: 'Naya', WUG: 'Bant', WBG: 'Abzan', WUR: 'Jeskai', UBG: 'Sultai', WBR: 'Mardu', URG: 'Temur',
  WUBR: 'Sem verde (Yore-Tiller)', UBRG: 'Sem branco (Glint-Eye)', WBRG: 'Sem azul (Dune-Brood)', WURG: 'Sem preto (Ink-Treader)', WUBG: 'Sem vermelho (Witch-Maw)', WUBRG: 'Cinco cores',
};
export const nomeCores = (k: string | null) => k == null ? 'todas as cores' : (NOMES[ordena(k)] || ordena(k));
export const pipsHTML = (k: string | null) => k == null ? ORDEM.split('').map(x => `<span class="ms ${x}"></span>`).join('') : k ? k.split('').map(x => `<span class="ms ${x}"></span>`).join('') : '<span class="ms">C</span>';
export const temaNome = (k: string) => (raioX.THEMES.find(t => t.k === k) || {}).n || k;
