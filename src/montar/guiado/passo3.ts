/* Montar guiado, passo 3: montar junto (estado do deck, sugestões e o porquê de cada uma). */
import { papelIA } from '../../dados/porta';
import type { Carta, Analise, RaioX } from '../../analise/analise';
import { base, raioX, carta, type Dic, type Deck } from './base';
import { PLURAL } from './perfil';
import { CONC, temasIdeia, triboDeck } from './passo2';
import { META, metas, num } from './metas';

// ---------- passo 3: montar junto ----------
export let POOL: Carta[] | null = null, POOLK = '';
export function pool() {
  const I = base.ident(), k = [...I].sort().join('');
  if (POOL && POOLK === k) return POOL;
  POOL = []; POOLK = k;
  for (const x of base.indice()) {
    if (x.ban || x.r >= 1e6) continue;
    if (!(x.ci || '').split('').every(c => !c || I.has(c))) continue;
    const c = carta(x.n); if (!c || canBeCommanderOnly(c)) continue;
    POOL.push(c);
  }
  POOL.sort((a, b) => a.r - b.r);
  return POOL;
}
export const canBeCommanderOnly = (c: Carta) => /Background/.test(c.t) && !/Creature/.test(c.t); // antecedentes só como segundo comandante
export const isLandC = (c: Carta) => base.isLand(c);
export function encaixa(c: Carta, on: Set<string>, tb: string) {
  if (isLandC(c)) return [];
  const out: string[] = [];
  for (const k of on) {
    if (k === 'tribe') { if (tb && (raioX.subtypes(c).includes(tb) || /Changeling/.test(c.o) || new RegExp('\\b' + tb + '|' + (PLURAL[tb] || tb + 's') + '\\b').test(c.o))) out.push(k); }
    else if (k === 'flying') { if (/Flying/.test(c.o)) out.push(k); }
    else if (raioX.themesOf(c, new Set([k])).has(k)) out.push(k);
  }
  return out;
}
export function estado() {
  const d = base.deck(), I = base.ident();
  const cartas = Object.entries(d.cartas).map(([n, q]) => <[Carta, number]>[carta(n), q]).filter(([c]) => c);
  const on = temasIdeia(), tb = triboDeck();
  const cnt: Dic<number> = {}; let lands = 0, spells = 0, sv = 0, tema = 0, gc = d.cmds.filter(n => carta(n).gc).length, tut = 0, usd = d.cmds.reduce((s, n) => s + (carta(n).usd || 0), 0);
  for (const [c, q] of cartas) {
    usd += (c.usd || 0) * q;
    if (c.gc) gc++; if (raioX.isTutor(c)) tut++;
    if (isLandC(c)) { lands += q; continue; }
    spells += q; sv += c.v * q;
    // ramp só conta se for de verdade (pedra, criatura de mana, busca de terreno, tesouros): Ragavan e rituais não aceleram o comandante
    for (const k of base.papeis(c.name)) if (k !== 'ramp' || RAMP_OK.has(raioX.tipoRamp(c))) cnt[k] = (cnt[k] || 0) + q;
    if (on.size && encaixa(c, on, tb).length) tema += q;
  }
  const media = spells ? sv / spells : 3;
  // plano do comandante (o mesmo das trocas): o que adianta Nelly/Stangg/… entrar e atacar
  const cmdC = d.cmds.map(carta).filter(Boolean), cth = new Set(on); cmdC.forEach(c => raioX.themesOf(c).forEach(t => cth.add(t)));
  const AP = <Analise>{ cmds: cmdC, uniq: cartas.map(([c]) => c), cmdThemes: cth, tribe: tb ? [tb, 10] : null };
  AP.plano = raioX.planoDe ? raioX.planoDe(AP) : null;
  // terrenos pela fórmula do Karsten (pura e ajustada, lado a lado); com poucas mágicas ainda, a média fica em 3
  const lista: Carta[] = []; for (const [c, q] of cartas) for (let j = 0; j < q; j++) lista.push(c);
  const TF: ReturnType<RaioX['terrenosFormula']> & { cedo?: boolean } = raioX.terrenosFormula(lista, cmdC);
  // no começo: média 3 e pelo menos 8 de compra/ramp baratos (as metas de 10 ramp e 10 compra ainda vão entrar)
  if (spells < 15) { TF.media = 3; TF.barato = Math.max(TF.barato, 8); TF.pura = 31.42 + 3.13 * 3 - 0.28 * TF.barato; TF.ajust = TF.pura + TF.ajustes.reduce((s, a) => s + a.v, 0); TF.cedo = true; }
  const M = metas(on, I, d, tb);
  const landsK = Math.max(30, Math.min(42, Math.round(TF.ajust))), landsPura = Math.max(30, Math.min(42, Math.round(TF.pura)));
  // meta = Karsten ajustada; o EDHREC (decks médios, com tema/bracket/orçamento) fica só para comparar
  const landsT = landsK, baseT = META.terrenos.a + META.terrenos.b * TF.media, landsE = Math.max(30, Math.min(42, Math.round(baseT + M.lands!.adj)));
  const fD = (v: number) => v.toFixed(1).replace('.', ',').replace(',0', '');
  const slots = <Slot[]>[
    { k: 'ramp', n: 'Ramp', why: 'mana extra cedo põe você um turno à frente da mesa' },
    { k: 'draw', n: 'Compra de cartas', why: 'em mesa de 4, quem fica sem cartas na mão perde' },
    { k: 'removal', n: 'Remoção pontual', why: 'responde ao comandante dos outros e às peças que viram o jogo' },
    { k: 'wipe', n: 'Limpa-mesa', why: 'salva você quando alguém dispara na frente' },
    { k: 'protect', n: 'Proteção', why: 'segura o plano quando tentam remover a peça principal' },
  ];
  if (M.counter) slots.push(<Slot>{ k: 'counter', n: 'Contramágica', why: 'anula a jogada que ganharia o jogo' });
  for (const x of slots) { x.alvo = M[x.k].alvo; x.why += ` (meta pelos ${M[x.k].conta})`; }
  const soma = slots.reduce((s, x) => s + x.alvo, 0);
  const temaAlvo = on.size ? Math.max(12, 99 - (d.cmds.length - 1) - landsT - soma) : 0;
  if (on.size) slots.push(<Slot>{ k: 'tema', n: 'Cartas da ideia', alvo: temaAlvo, why: 'é o que faz o deck ser o seu deck' });
  slots.push(<Slot>{ k: 'lands', n: 'Terrenos', alvo: landsT, why: `pela fórmula do Frank Karsten (custo médio ${TF.media.toFixed(2).replace('.', ',')}${TF.cedo ? ', estimado até haver 15 mágicas' : ''}, ${TF.barato} de compra ou ramp até 2): ${landsPura} pura, ${landsK} com os ajustes${TF.ajustes.length ? '; ' + TF.ajustes.map(a => a.t).join('; ') : ''}. O Montar segue a ajustada. Para comparar, os decks médios do EDHREC jogam ${landsE} (${fD(META.terrenos.a)} + ${fD(META.terrenos.b)} × custo médio = ${fD(baseT)}${M.lands!.conta ? `; ${M.lands!.conta}` : ''})` });
  for (const x of slots) x.tem = x.k === 'lands' ? lands : x.k === 'tema' ? tema : (cnt[x.k] || 0);
  const total = d.cmds.length + lands + spells;
  const vagasSpells = Math.max(0, 100 - d.cmds.length - landsT - spells);
  // sinergia com a IDEIA escolhida no passo 2 (páginas de tema do EDHREC nessas cores), não com o jeito comum do comandante
  let edh = raioX.edhIdeia ? raioX.edhIdeia(on, I, tb) : null;
  if (edh && edh.carrega) edh.carrega.then(() => { if (base.deck() === d && d.passo === 3) base.atualiza(); });
  if (edh && !edh.pags.length) edh = null;
  return { d, I, on, tb, AP, edh, slots, lands, spells, total, usd, gc, tut, landsT, landsPura, TF, vagasSpells, media };
}
export type Estado = ReturnType<typeof estado>;
/** uma etapa do trilho do passo 3: meta (alvo) e quanto o deck já tem */
export interface Slot { k: string; n: string; why: string; alvo: number; tem: number }
export interface Sug { c: Carta; nota: number; fit: string[]; ps: Set<string> }
export let P3 = { slot: '', pag: 6 };
export const RAMP_OK = new Set(['pedra', 'dork', 'terreno', 'tesouro']);
export const RAMP_BASE: Dic<number> = { pedra: 1, terreno: 0.95, dork: 0.85, tesouro: 0.45 };
// preço pesa sempre (a mesma função existe barata); com orçamento definido pesa o dobro
export function pesoPreco(c: Carta, E: Estado) {
  const brlC = (c.usd || 0) * (raioX.usd || 5.56); if (brlC < 3) return 0;
  const capC = num(E.d.alvo.tetoCarta), teto = num(E.d.alvo.teto);
  const ref = capC || (teto ? Math.max(5, teto / 60) : 25);
  return (capC || teto ? 0.4 : 0.22) * Math.log2(1 + brlC / ref);
}
export function proximo(E: Estado) {
  if (E.total >= 100) return null;
  const falta = E.slots.filter(x => x.tem < x.alvo);
  // feitiços primeiro (a curva decide os terrenos); terreno quando as mágicas já ocupam a vaga delas
  const naoTerra = falta.find(x => x.k !== 'lands' && E.vagasSpells > 0);
  if (naoTerra) return naoTerra.k;
  if (E.vagasSpells > 0) return E.on.size ? 'tema' : 'mais';   // esqueleto pronto, mas ainda há vaga de mágica
  if (E.lands < E.landsT) return 'lands';
  return E.on.size ? 'tema' : 'mais';
}
export function cabeNivel(c: Carta, E: Estado) {
  const br = +E.d.alvo.br || 0;
  if (br) {
    if (br < 4 && c.tags.includes('mass-land-denial')) return false;
    if (br < 3 && c.tags.includes('extra-turn')) return false;
    if (c.gc && br < 4 && E.gc >= base.LIM_GC[br]) return false;
    if (br < 4 && raioX.isTutor(c) && E.tut >= 3) return false;
  }
  const usdBrl = raioX.usd || 5.56;
  const capC = num(E.d.alvo.tetoCarta), teto = num(E.d.alvo.teto);
  if ((capC || teto) && !c.usd && !/Basic/.test(c.t || '')) return false; // sem preço conhecido: não entra como se fosse de graça
  if (capC && (c.usd || 0) * usdBrl > capC) return false;
  if (teto) { const resto = Math.max(0, 100 - E.total - 1); if ((E.usd + (c.usd || 0) + resto * 0.25) * usdBrl > teto) return false; }
  return true;
}
export function sugestoes(k: string, E: Estado, n: number) {
  const d = E.d, out: Sug[] = [];
  const FUN: Dic<Slot> = {}; for (const x of E.slots) if (x.k !== 'tema' && x.k !== 'lands') FUN[x.k] = x;
  for (const c of pool()) {
    if (d.cartas[c.name] || d.cmds.includes(c.name) || d.recusadas[c.name]) continue;
    const land = isLandC(c);
    if (k === 'lands') { if (!land || base.isBasic(c)) continue; }
    else if (land) continue;
    const ps = base.papeis(c.name);
    const fit = encaixa(c, E.on, E.tb);
    const ed = E.edh ? raioX.edhCarta(E.edh, c) : null, en = E.edh ? raioX.edhNota(E.edh, c) : 0;
    if (k === 'tema') { if (!fit.length && !(ed && ed.syn >= 0.15)) continue; }   // sinergia alta com o tema escolhido também conta como da ideia
    else if (k !== 'lands' && k !== 'mais' && !ps.has(k)) continue;
    if (!cabeNivel(c, E)) continue;
    // nota (desde 19/11 à noite): o que a carta faz pelo plano do comandante vem antes da popularidade.
    // Antes a popularidade mandava e o Ragavan (R$ 234, só faz tesouro se causar dano) era o 1º ramp da Nelly Borca.
    const pop = Math.max(0, 1 - Math.log10(c.r) / 5);
    const P = E.AP.plano, vp = P && raioX.valorPlano ? raioX.valorPlano(E.AP, c).v : 0;
    let nota;
    if (k === 'ramp') {
      const tr = raioX.tipoRamp(c); if (!RAMP_OK.has(tr)) continue;
      const mv = P ? P.mv : 4, alvoMv = Math.max(1, mv - 2);
      const cv = raioX.custoRamp(c);   // custo real: X e multikicker (Astral Cornucopia, Everflowing Chalice) e Mox Diamond contam como 2
      if (c.v >= mv && mv >= 3) continue;                       // chega junto com o comandante: não acelera
      nota = RAMP_BASE[tr] + (cv <= alvoMv ? 0.35 + 0.08 * (alvoMv - cv) : -0.25) + (E.edh ? 0.5 * en : 0.2 * pop);
      if (/enters tapped|enters the battlefield tapped/.test(c.o) && tr !== 'terreno') nota -= 0.1;
    } else {
      // com o EDHREC do comandante: inclusão + sinergia nos decks dele mandam; sem ele, popularidade geral e encaixe por palavra
      nota = E.edh ? 1.2 * en + 0.1 * pop + (fit.length ? 0.12 : 0) : 0.45 * pop + (fit.length ? 0.35 + 0.1 * Math.min(2, fit.length - 1) : 0);
      if (['removal', 'protect', 'counter'].includes(k) && c.v <= 2) nota += 0.12;
    }
    if (k !== 'lands') nota += 0.12 * Math.max(-2, Math.min(3, vp));
    nota -= pesoPreco(c, E);
    // função que já passou da meta perde peso (no Krenko as vagas da ideia puxavam goblins de mana e o ramp ia a 25/10);
    // carta que cobre outra função ainda faltando ganha um pouco
    if (k !== 'lands') for (const r of ps) {
      if (r === k) continue;
      const sl = FUN[r]; if (!sl) continue;
      if (sl.tem >= sl.alvo) nota -= 0.18 + 0.04 * Math.min(5, sl.tem - sl.alvo);
      else nota += 0.08;
    }
    if (k === 'lands') { const fora = [...E.I].filter(x => (c.pm || '').includes(x)).length; nota += fora >= 2 ? 0.2 : 0; if (/enters tapped\./.test(c.o) && !/unless|you may pay|If you don't/.test(c.o)) nota -= 0.15; }
    if (out.length > 600 && !ed) { if (!E.edh) break; continue; }   // com o EDHREC, cartas pouco jogadas no geral mas deste comandante ainda entram
    out.push({ c, nota, fit, ps });
  }
  return out.sort((a, b) => b.nota - a.nota).slice(0, n);
}
export function porque(s: Sug, k: string, E: Estado) {
  const c = s.c, r: string[] = [];
  const roleN = (x: string) => (base.ROLES.find(o => o.k === x) || {}).n;
  const fun = [...s.ps].filter(x => x !== 'body' && x !== 'enabler').map(roleN).filter(Boolean);
  if (fun.length && k !== 'lands') r.push('Faz: ' + fun.slice(0, 3).join(', ').toLowerCase());
  const P = E.AP.plano;
  if (k === 'ramp') {
    const tr = raioX.tipoRamp(c), mv = P ? P.mv : 0;
    const quando = mv >= 3 && raioX.custoRamp(c) <= mv - 2 ? `: jogada no turno ${Math.max(1, raioX.custoRamp(c))}, põe ${P.nome} (custo ${mv}) na mesa no turno ${mv - 1} em vez do ${mv}` : mv >= 3 ? `: custa ${raioX.custoRamp(c)} na prática, adianta pouco ${P.nome} (custo ${mv})` : '';
    r.push((raioX.RAMP_N[tr] || 'ramp').replace(/^./, x => x.toUpperCase()) + (tr === 'tesouro' ? ' (ajuda uma vez, não todo turno)' : '') + quando);
  }
  if (P && raioX.valorPlano && k !== 'lands') for (const w of raioX.valorPlano(E.AP, c).why) if (!(k === 'ramp' && /^ramp de/.test(w))) r.push('Pelo plano de ' + P.nome + ': ' + w);
  if (s.fit.length) r.push('Cabe na ideia: ' + s.fit.map(x => x === 'tribe' ? 'tribo ' + E.tb : (CONC().find(o => o.k === x) || {}).n || x).join(', ').toLowerCase());
  if (k !== 'lands' && c.v <= 2 && ['removal', 'protect', 'counter', 'draw'].includes(k)) r.push(`custa ${c.v}: dá para jogar cedo ou junto com outra coisa`);
  if (k === 'lands') { const cs = [...E.I].filter(x => (c.pm || '').includes(x)); if (cs.length) r.push('Dá mana ' + cs.map(x => raioX.COLORNAME[x].toLowerCase()).join(' e ')); if (/enters tapped\./.test(c.o) && !/unless|you may pay|If you don't/.test(c.o)) r.push('entra virado'); }
  if (E.edh) { const t = raioX.edhPorque(E.edh, c); if (t && (k !== 'lands' || raioX.edhCarta(E.edh, c))) r.push(t); }
  const brlC = (c.usd || 0) * (raioX.usd || 5.56); if (brlC >= 50) r.push(`cara (${raioX.brlTxt ? raioX.brlTxt(c.usd) : 'R$ ' + Math.round(brlC)}): só vale se couber no seu orçamento`);
  r.push(`Popularidade: nº ${c.r.toLocaleString('pt-BR')} no Commander`);
  return r;
}
export function pipsDeck(d: Deck) {
  const p: Dic<number> = {}; for (const x of base.ident()) p[x] = 0;
  for (const [n, q] of Object.entries(d.cartas)) { const c = carta(n); if (!c || isLandC(c)) continue; ((c.m || '').split(' // ')[0].match(/\{[^}]+\}/g) || []).forEach(s => s.slice(1, -1).split('/').forEach(x => { if (x in p) p[x] += q; })); }
  for (const n of d.cmds) ((carta(n).m || '').match(/\{[^}]+\}/g) || []).forEach(s => s.slice(1, -1).split('/').forEach(x => { if (x in p) p[x] += 2; }));
  return p;
}
export const BASICO: Dic<string> = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' };
export function planoBasicos(E: Estado): [string, number][] {
  const falta = Math.min(E.landsT - E.lands, 100 - E.total); if (falta <= 0) return [];
  const cores = [...E.I]; if (!cores.length) return [['Wastes', falta]];
  const p = pipsDeck(E.d); const tot = cores.reduce((s, x) => s + p[x], 0) || cores.length;
  const q = cores.map(x => <[string, number]>[x, (p[x] || (tot === cores.length ? 1 : 0)) / tot * falta]);
  const base = q.map(([x, v]) => <[string, number]>[x, Math.floor(v)]); let sobra = falta - base.reduce((s, [, v]) => s + v, 0);
  q.map(([x, v], i) => [i, v - Math.floor(v)]).sort((a, b) => b[1] - a[1]).forEach(([i]) => { if (sobra > 0) { base[i][1]++; sobra--; } });
  return base.filter(([, v]) => v > 0).map(([x, v]) => [BASICO[x], v]);
}
// ---------- passo 3: o que a tela mostra (Junto.svelte) ----------
export function junto() {
  const E = estado();
  const auto = proximo(E);
  const k = P3.slot && (P3.slot !== 'tema' || E.on.size) ? P3.slot : auto;
  if (!k) return { E, auto, k };
  const slot = <Slot>(E.slots.find(x => x.k === k) || { n: 'Mais cartas', alvo: 0, tem: 0, why: 'o deck ainda tem vagas' });
  let falta = Math.max(0, slot.alvo - slot.tem);
  const extra = !falta && k !== 'lands' && E.vagasSpells > 0; if (extra) falta = E.vagasSpells;
  const lista = sugestoes(k, E, P3.pag);
  const bas = k === 'lands' ? planoBasicos(E) : [];
  const sugs = lista.map(s => ({ ...s, ia: papelIA(s.c.name), pq: porque(s, k, E) }));
  const filtros = [E.d.alvo.br ? 'bracket ' + E.d.alvo.br : '', num(E.d.alvo.tetoCarta) ? 'até R$ ' + num(E.d.alvo.tetoCarta) + ' por carta' : '', num(E.d.alvo.teto) ? 'orçamento de R$ ' + num(E.d.alvo.teto) : ''].filter(Boolean);
  return { E, auto, k, slot, falta, extra, sugs, bas, filtros };
}

// ações do passo 3
export const acoesPasso3 = {
  slot(k: string) { P3.slot = k; P3.pag = 6; base.desenha(); },
  todas(ns: string[]) { const d = base.deck(); const E = estado(); const kk = P3.slot || proximo(E); const slot = E.slots.find(x => x.k === kk); const falta = (slot ? Math.max(0, slot.alvo - slot.tem) : 0) || (kk !== 'lands' ? E.vagasSpells : 0) || ns.length; ns.slice(0, falta || ns.length).forEach(n => { if (!d.cartas[n]) d.cartas[n] = 1; }); base.toque(); base.atualiza(); },
  mais3() { P3.pag += 6; base.atualiza(); },
  desrec() { base.deck().recusadas = {}; base.toque(); base.atualiza(); },
  auto() { P3.slot = ''; P3.pag = 6; base.atualiza(); },
  bas() { const d = base.deck(); for (const [n, q] of planoBasicos(estado())) d.cartas[n] = (d.cartas[n] || 0) + q; base.toque(); base.atualiza(); },
  aceita(n: string) { const d = base.deck(); if (!d.cartas[n]) d.cartas[n] = 1; base.toque(); base.atualiza(); },
  nao(n: string) { base.deck().recusadas[n] = 1; base.toque(); base.atualiza(); },
};
