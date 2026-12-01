// src/analise/edh.ts — T61: EDHREC (desligado desde 19/11; busca com cache no navegador). Saiu do analise.ts sem mudar o código.
import type { Carta, PaginaEdh, Ideia, Dic } from './tipos';

// "decks <tema> nessas cores", escolhido pela pessoa no passo 2 (ou na ideia das trocas), não o jeito mais comum do comandante.
// De cada carta sai: syn (o quanto ela é DO TEMA) e base = inc − syn (o quanto ela é jogada nessas cores em geral: qualidade sem tema).
// A página do comandante (pages/commanders/<slug>) só serve de informação ("como costumam jogar"), sem peso.
// Tudo guardado 7 dias em localStorage ('raiox:edh:<caminho>').
export const EDH: Dic = {};
// DESLIGADO em 19/11/2026 a pedido do usuário: nada de depender de dados de fora (tema pouco jogado não teria base).
// O código fica para consulta até a lógica própria (efetividade + triangulação) entrar; com false nada é buscado nem pesa.
export const EDH_LIGADO = false;
export const EDH_TEMA: Dic<string> = { voltron: 'voltron', tokens: 'tokens', counters: 'plus-1-plus-1-counters', graveyard: 'graveyard', artifacts: 'artifacts', enchant: 'enchantress', spells: 'spellslinger', sac: 'aristocrats', life: 'lifegain', lands: 'landfall', combat: 'aggro', draw: 'card-draw', flying: 'flying' };
export const EDH_PLURAL: Dic<string> = { Elf: 'elves', Dwarf: 'dwarves', Wolf: 'wolves', Werewolf: 'werewolves', Fungus: 'fungi', Sphinx: 'sphinxes', Fox: 'foxes', Mouse: 'mice', Ox: 'oxen', Octopus: 'octopuses', Djinn: 'djinn', Phoenix: 'phoenixes' };
export const EDH_COR: Dic<string> = { '': 'colorless', W: 'mono-white', U: 'mono-blue', B: 'mono-black', R: 'mono-red', G: 'mono-green', WU: 'azorius', UB: 'dimir', BR: 'rakdos', RG: 'gruul', GW: 'selesnya', WB: 'orzhov', UR: 'izzet', BG: 'golgari', RW: 'boros', GU: 'simic', WUB: 'esper', UBR: 'grixis', BRG: 'jund', RGW: 'naya', GWU: 'bant', WBG: 'abzan', URW: 'jeskai', BGU: 'sultai', RWB: 'mardu', GUR: 'temur', WUBR: 'yore-tiller', UBRG: 'glint-eye', BRGW: 'dune-brood', RGWU: 'ink-treader', GWUB: 'witch-maw', WUBRG: 'five-color' };
export function edhCor(ident: Iterable<string>) { const ks = Object.keys(EDH_COR); const set = [...ident].sort().join(''); return EDH_COR[ks.find(k => [...k].sort().join('') === set)!] || ''; }
export const edhSlug = (names: string[]) => [...names].map(n => n.split(' // ')[0]).sort().map(n => n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 -]/g, '').trim().replace(/[\s-]+/g, '-')).join('-');
export function edhLe(d: any): PaginaEdh | null {
  const j = d && d.container && d.container.json_dict; if (!j) return null;
  const cards: Dic = {};
  for (const l of j.cardlists || []) for (const v of l.cardviews || []) {
    if (!v.potential_decks) continue;
    const inc = v.num_decks / v.potential_decks, syn = v.synergy || 0;
    if (!cards[v.name] || cards[v.name].inc < inc) cards[v.name] = { inc: +inc.toFixed(3), syn: +syn.toFixed(3) };
  }
  return { t: Date.now(), n: (j.card && j.card.num_decks) || 0, cards, tags: ((d.panels || {}).taglinks || []).slice(0, 5).map((x: any) => [x.value, x.count]) };
}
export function edhPagina(cam: string) {
  if (!cam) return Promise.resolve(null);
  if (EDH[cam]) return EDH[cam] instanceof Promise ? EDH[cam] : Promise.resolve(EDH[cam]);
  try { const c = JSON.parse(localStorage.getItem('raiox:edh:' + cam) || 'null'); if (c && Date.now() - c.t < 7 * 864e5) return Promise.resolve(EDH[cam] = c); } catch (e) {}
  return (EDH[cam] = fetch('https://json.edhrec.com/pages/' + cam + '.json').then(r => r.ok ? r.json() : null).then(d => {
    const o = edhLe(d); if (!o) return (EDH[cam] = { erro: 1 });
    try { localStorage.setItem('raiox:edh:' + cam, JSON.stringify(o)); } catch (e) {}
    return (EDH[cam] = o);
  }).catch(() => (EDH[cam] = { erro: 1 })));
}
export function edhJa(cam: string) { const v = EDH[cam]; if (v && !(v instanceof Promise)) return v.erro ? null : v; try { const c = JSON.parse(localStorage.getItem('raiox:edh:' + cam) || 'null'); if (c) return (EDH[cam] = c); } catch (e) {} return null; }
export const edhCmdCam = (names: string[]) => names && names.length ? 'commanders/' + edhSlug(names) : '';
export function edhTemaCam(k: string, ident: Set<string>, tribo?: string | null) {
  const t = k === 'tribe' ? (tribo ? (EDH_PLURAL[tribo] || tribo.toLowerCase() + 's') : '') : EDH_TEMA[k];
  if (!t) return ''; const cor = edhCor(ident); return 'tags/' + t + (cor ? '/' + cor : '');
}
export const EDH_TEMA_N = (k: string, tribo?: string | null) => k === 'tribe' ? 'de ' + (tribo || 'tribo') : ({ voltron: 'Voltron', tokens: 'de fichas', counters: 'de marcadores +1/+1', graveyard: 'de cemitério', artifacts: 'de artefatos', enchant: 'de encantamentos', spells: 'de mágicas', sac: 'de sacrifício', life: 'de ganho de vida', lands: 'de landfall', combat: 'de ataque (aggro)', draw: 'de compra', flying: 'de voadores' })[k] || k;
// ideia = temas escolhidos; devolve as páginas que já chegaram e uma promessa das que faltam
export function edhIdeia(temas: Iterable<string>, ident: Set<string>, tribo?: string | null): Ideia {
  if (!EDH_LIGADO) return { pags: [] as any[], cor: '', tribo, carrega: null };
  const cams = [...temas].map(k => [k, edhTemaCam(k, ident, tribo)]).filter(([, c]) => c);
  const pags = cams.map(([k, cam]) => ({ k, cam, d: edhJa(cam) })).filter(x => x.d);
  const falta = cams.filter(([, cam]) => !edhJa(cam) && !(EDH[cam] && EDH[cam].erro));
  return { pags, cor: edhCor(ident), tribo, carrega: falta.length ? Promise.all(falta.map(([, cam]) => edhPagina(cam))) : null };
}
// o que a comunidade diz da carta, medido contra a IDEIA: syn = maior sinergia entre os temas; base = inclusão nas cores sem o tema
export function edhCarta(I: Ideia | null, c: Carta) {
  if (!I || !I.pags.length || !c) return null;
  let best: any = null;
  for (const p of I.pags) { const x = p.d.cards[c.name] || p.d.cards[c.name.split(' // ')[0]]; if (!x) continue; const r = { k: p.k, n: p.d.n, inc: x.inc, syn: x.syn, base: Math.max(0, x.inc - x.syn) }; if (!best || r.syn > best.syn) best = { ...r, base: Math.max(best ? best.base : 0, r.base) }; else best.base = Math.max(best.base, r.base); }
  return best;
}
// nota: sinergia com a ideia pesa mais que a qualidade geral; fora das listas = um pouco abaixo de zero (ninguém joga nesse tema)
export const edhNota = (I: Ideia | null, c: Carta) => { if (!I || !I.pags.length) return 0; const x = edhCarta(I, c); return x ? 1.1 * Math.max(-0.25, x.syn) + 0.7 * x.base : -0.12; };
export function edhPorque(I: Ideia | null, c: Carta) {
  const x = edhCarta(I, c); if (!I || !I.pags.length) return '';
  const temas = I.pags.map(p => EDH_TEMA_N(p.k, I.tribo)).join(' / ');
  if (!x) return `No EDHREC: não aparece nos decks ${temas} dessas cores`;
  const pi = Math.round(100 * x.inc), pb = Math.round(100 * x.base), sy = Math.round(100 * x.syn);
  return `Sinergia com a ideia (EDHREC): em ${pi}% dos decks ${EDH_TEMA_N(x.k, I.tribo)} dessas cores contra ${pb}% dos decks dessas cores em geral (${sy >= 0 ? '+' : ''}${sy}%: ${sy >= 15 ? 'é carta do tema' : sy <= -3 ? 'carta boa em geral, não do tema' : 'carta comum, pouco ligada ao tema'})`;
}
