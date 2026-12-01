// src/analise/html.ts — T61: pedaços de HTML em texto (escapar, símbolo de mana, link de carta). Saiu do analise.ts sem mudar o código.
import type { Dic } from './tipos';

export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => (<Dic<string>>{ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// ---------- desenho ----------
export function manaHTML(m: string) { return (m || '').split(' // ')[0].replace(/\{([^}]+)\}/g, (_: string, s: string) => { const c = s.includes('/') ? s.split('/')[0] : s; return `<span class="ms ${/^[WUBRG]$/.test(c) ? c : ''}">${/^[WUBRG]$/.test(c) ? '' : esc(s)}</span>`; }); }
export const cardLink = (n: string) => `<button class="cn" data-card="${esc(n)}">${esc(n)}</button>`;
export const listLinks = (arr: string[], max = 40) => arr.slice(0, max).map(cardLink).join('') + (arr.length > max ? `<span class="note"> e mais ${arr.length - max}</span>` : '');
