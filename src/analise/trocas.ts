// src/analise/trocas.ts — T61: trocas: quem sai e quem entra (triangula, cutScore, buildSwaps) e sugestões por função. Saiu do analise.ts sem mudar o código.
import type { Carta, Analise, Faixa, Ref, Dic, Troca } from './tipos';
import { DB, C, THEMES, themesOf, ROLES, rolesOf, fmtD, isLand, isMdfcLand, fmt, isTutor, COLORNAME, roleNames, listPt } from './cartas';
import { brlTxt, toUsd } from './precos';
import { concOn, conceptFit, resolveNames } from './conceito';
import { efeitos, valorPlano, EF_K, OVERRUN, semLembrete, perfilDeck, efetiv, efMax, precisa, PESO_K, USA_CORPOS, REF_CORPOS, comboPar, efPlano } from './efeitos';
import { EDH_TEMA, edhIdeia, edhNota } from './edh';
import { TETO_EF, PORTA_EF, PESO_SIN, sinNome, temaSin, sinTema, sinergia, sinTexto, efPlanoTema } from './sinergia';
import { est } from './estado';

// sugestões: opções para estudar (nunca adiciona sozinho)
export function suggestions(A: Analise, roleK: string, n = 8) {
  const role = ROLES.find(r => r.k === roleK); if (!role) return [];
  const inDeck = new Set(A.uniq.map((c: Carta) => c.name).concat(A.cmds.map((c: Carta) => c.name)));
  const out: any[] = [];
  for (const name of Object.keys(DB.cards)) {
    if (inDeck.has(name)) continue;
    const c = C(name)!;   // o nome veio do próprio DB.cards
    if (c.ban || !c.r) continue;
    if (!c.ci.split('').every(x => !x || A.ident.has(x))) continue;
    if (!role.tags.some(t => c.tags.includes(t))) continue;
    if (roleK === 'removal' && c.tags.includes('board-wipe')) continue;
    out.push(c);
  }
  return out.sort((a, b) => ((efetiv(A, b).v[roleK] || 0) - (efetiv(A, a).v[roleK] || 0)) || a.r - b.r).slice(0, n); // pela efetividade na função; popularidade só desempata
}

// ---------- trocas: quem sai e quem entra ----------
export const TAPPED_RX = (c: Carta) => /enters tapped\./.test(c.o) && !/unless|you may pay|If you don't/.test(c.o);
export function deckCounts(A: Analise) { const k: Dic = {}; A.cards.forEach((c: Carta) => (k[c.name] = (k[c.name] || 0) + 1)); return k; }
export function roleCount(A: Analise, k: string) { return (A.byRole[k] || []).reduce((s, [, q]) => s + q, 0); }
export function triangula(A: Analise, ctx: Dic) {
  const refs = (A.refs as Faixa[]).filter(r => r.k === 'lands' || EF_K.includes(r.k)).concat([{ k: 'plano', n: 'Plano (cartas do tema e ameaças)', lo: 30, hi: 48 }]);
  const P = perfilDeck(A), ataca = (A.plano && A.plano.atk) || P.bate >= 0.35;
  if (ataca && USA_CORPOS) refs.push(REF_CORPOS);
  const listas: Dic = {}; for (const r of refs) listas[r.k] = [];
  const corpo = (c: Carta) => { const f = c.t.split(' // ')[0]; if (!/Creature/.test(f)) return null; const pw = parseInt(c.p) || 0; return Math.max(0.3, Math.min(1.3, 0.5 + 0.15 * pw + (efeitos(c).haste ? 0.2 : 0) - 0.05 * Math.max(0, c.v - 4))); };
  // efetividade com teto (acima dele, mais rápida não soma) × (1 + PESO_SIN × sinergia), só nas funções básicas: a sinergia escolhe
  // QUAL carta ocupa cada vaga (qual ramp, qual remoção), mas a vaga continua passando pela faixa da função. A fila do plano
  // (30–48 cartas com peso cheio) fica sem multiplicador: lá a sinergia engolia remoção e limpa-mesa.
  const sinM = (c: Carta) => 1 + PESO_SIN * sinergia(A, c).s;
  const teto = (c: Carta, v: Dic<number>) => { const m = sinM(c); return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Math.min(x, TETO_EF) * m])); };
  const efDe = (c: Carta) => isLand(c) ? { lands: TAPPED_RX(c) ? 0.9 : 1 } : Object.assign(isMdfcLand(c) ? { lands: 0.5 } : {}, teto(c, efetiv(A, c).v), efMax(A, c) >= 0.6 ? {} : { plano: efPlanoTema(A, c) }, ataca && USA_CORPOS && corpo(c) != null ? { corpos: corpo(c) } : {});
  const conta = (c: Carta, q: number) => { const e = efDe(c); for (const k in e) if (listas[k]) for (let i = 0; i < q; i++) listas[k].push(e[k]); };
  const qtd = deckCounts(A);
  for (const c of A.uniq) conta(c, qtd[c.name] || 1);
  const valorK = (k: string, arr: number[]) => { const r = refs.find(x => x.k === k); const s = arr.filter(x => x > 0).sort((a, b) => b - a); return PESO_K[k] * s.reduce((t, x, i) => t + x * precisa(r!, i), 0); };
  const tira = <T,>(arr: T[], x: T) => { const i = arr.indexOf(x); if (i >= 0) arr.splice(i, 1); };
  const plano: (c?: any) => number = () => 0;
  // ganho de trocar sai → entra (só as funções que mudam)
  const ganho = (sai: Carta, entra: Carta | null) => {
    const es = efDe(sai), ee = entra ? efDe(entra) : {}; let g = (entra ? plano(entra) : 0) - plano(sai); const det: any[] = [];
    for (const k of new Set([...Object.keys(es), ...Object.keys(ee)])) {
      if (!listas[k]) continue; const a = listas[k], b = a.slice(); if (es[k] != null) tira(b, es[k]); if (ee[k] != null) b.push(ee[k]);
      const d = valorK(k, b) - valorK(k, a); g += d; det.push([k, d]);
    }
    return { g, det };
  };
  const aplica = (sai: Carta, entra: Carta | null) => { const es = efDe(sai), ee = efDe(entra!); for (const k in es) if (listas[k]) tira(listas[k], es[k]); for (const k in ee) if (listas[k]) listas[k].push(ee[k]); };
  // quem pode sair: não-terrenos (menos travadas e já usadas) e, se sobra terreno, o terreno que menos falta faz
  const saiC = () => {
    const nl = A.uniq.filter((c: Carta) => !isLand(c) && !ctx.usedOut.has(c.name) && !(ctx.LOCK && ctx.LOCK.has(c.name)) && !(ctx.fica && ctx.fica.has(c.name))).map((c: Carta) => ({ c, ...ganho(c, null) })).sort((a, b) => b.g - a.g).slice(0, 18);
    const lr = refs.find(r => r.k === 'lands');
    if (lr) { const terra = ctx.terraQueSai(); if (terra) nl.push({ c: terra, ...ganho(terra, null) }); }
    return nl;
  };
  // quem pode entrar: cartas das cores com efetividade em alguma função ou que servem ao plano
  const inDeck = new Set(A.uniq.map((c: Carta) => c.name).concat(A.cmds.map((c: Carta) => c.name)));
  const pool: any[] = [];
  for (const name of Object.keys(DB.cards)) {
    if (inDeck.has(name)) continue; const c = C(name)!; if (c.ban || !c.r || isLand(c)) continue;
    if (!c.ci.split('').every(x => !x || A.ident.has(x))) continue; if (!addOk(A, c)) continue;
    // porta: carta de função básica só entra se faz a função direito; sem função básica, só se conversa com o tema (ou com o plano)
    const rl = rolesOf(c), temF = EF_K.some(k => rl.has(k));
    if (temF ? efMax(A, c) < PORTA_EF : !(sinTema(c, temaSin(A).T).s >= 0.6 || rl.has('wincon') || OVERRUN.test(semLembrete(c)))) continue;
    pool.push(c);
  }
  const out: any[] = [];
  for (let n = 0; n < ctx.max; n++) {
    const sais = saiC(); if (!sais.length) break;
    // pré-seleção: as 80 que mais somem com o deck como está
    const ent = pool.filter(c => !ctx.usedIn.has(c.name)).map(c => { const e = efDe(c); let g = plano(c); for (const k in e) if (listas[k]) { const b = listas[k].concat([e[k]]); g += valorK(k, b) - valorK(k, listas[k]); } return { c, g }; }).sort((a, b) => b.g - a.g).slice(0, 80);
    let best: any = null;
    for (const s of sais) for (const e of ent) {
      if (!ctx.cabe(e.c, s.c)) continue;
      const r = ganho(s.c, e.c); const g = r.g - 0.04 * Math.log10(1 + (e.c.usd || 0));
      if (!best || g > best.g) best = { sai: s.c, entra: e.c, g, det: r.det, corpoV: { [s.c.name]: corpo(s.c) || 0, [e.c.name]: corpo(e.c) || 0 } };
    }
    if (!best || best.g < 0.12) break;
    best.alts = ent.filter(x => x.c.name !== best.entra.name && ctx.cabe(x.c, best.sai)).map(x => ({ c: x.c, g: ganho(best.sai, x.c).g })).sort((a, b) => b.g - a.g).slice(0, 5).map(x => x.c.name);
    best.altsOut = sais.filter(x => x.c.name !== best.sai.name && !isLand(x.c)).sort((a, b) => b.g - a.g).slice(0, 4).map(x => x.c.name);
    best.cnt = Object.fromEntries(refs.map(r => [r.k, listas[r.k].length]));
    aplica(best.sai, best.entra); ctx.usedOut.add(best.sai.name); ctx.usedIn.add(best.entra.name);
    if (!ctx.aceita(best)) { ctx.usedOut.delete(best.sai.name); aplica(best.entra, best.sai); ctx.usedIn.add(best.entra.name); continue; }
    out.push(best);
  }
  return out;
}
// texto das trocas da triangulação
export function textoTri(A: Analise, b: Dic) {
  const refOf = (k: string): Omit<Faixa, 'k'> | undefined => k === 'plano' ? { n: 'O plano (cartas do tema e ameaças)', lo: 30, hi: 48 } : k === 'corpos' ? REF_CORPOS : A.refs.find(r => r.k === k);
  const pior = b.det.filter(([, d]: [string, number]) => d < 0).sort((x: [string, number], y: [string, number]) => x[1] - y[1])[0], melhor = b.det.filter(([, d]: [string, number]) => d > 0).sort((x: [string, number], y: [string, number]) => y[1] - x[1])[0];
  const efS = efetiv(A, b.sai), efE = efetiv(A, b.entra), vpS = valorPlano(A, b.sai), vpE = valorPlano(A, b.entra);
  const wP = (c: Carta) => { const x = sinergia(A, c); return x.t.papel ? `${x.t.papel === 'motor' ? 'alimenta e consome' : x.t.papel === 'paga' ? 'paga por' : 'alimenta'} ${listPt([...new Set<string>(x.t.rU.concat(x.t.rP))].map(sinNome))}` : rolesOf(c).has('threat') || rolesOf(c).has('wincon') ? 'é ameaça' : 'faz pouco pelo tema do deck'; };
  // @ts-ignore T43 (c): wP ignora o 2º argumento
  const ev = (k, c, e) => k === 'plano' ? efPlanoTema(A, c) : k === 'corpos' ? (b.corpoV || {})[c.name] || 0 : (e.v[k] || 0), ew = (k, c, e, vp) => k === 'plano' ? wP(c, vp) : k === 'corpos' ? `é criatura de poder ${c.p || 0}` : (e.why[k] || 'efeito fraco');
  const faixa = (k: string) => { const r = refOf(k); return r ? `${r.n} está em ${fmt(b.cnt[k])} (faixa ${r.lo}–${r.hi})` : ''; };
  let whyOut;
  if (isLand(b.sai)) whyOut = `${faixa('lands')}: um terreno a mais rende pouco; ${TAPPED_RX(b.sai) ? 'este entra virado' : 'é um básico de uma cor que tem fontes de sobra'}.`;
  else if (pior) whyOut = `${faixa(pior[0])}. Entre elas, esta é das que menos rendem: ${ew(pior[0], b.sai, efS, vpS)} (efetividade ${fmtD(ev(pior[0], b.sai, efS))}).`;
  else whyOut = `Não cumpre nenhuma função básica do deck.`;
  let whyIn = melhor ? `${faixa(melhor[0])}. Esta: ${ew(melhor[0], b.entra, efE, vpE)} (efetividade ${fmtD(ev(melhor[0], b.entra, efE))}).` : '';
  const outras = Object.keys(efE.v).filter(k => !melhor || k !== melhor[0]).map(k => (refOf(k) || <Partial<Faixa>>{}).n).filter(Boolean) as string[];
  if (outras.length) whyIn += ` Também conta como ${listPt(outras.map(x => x.toLowerCase()))}.`;
  whyIn += ` Ganho da troca: +${fmtD(b.g, 2)}.`;
  const goal = melhor ? (<Dic<string>>{ corpos: 'Criaturas', plano: 'Cartas do tema', ramp: 'Ramp', draw: 'Compra de cartas', removal: 'Remoção pontual', wipe: 'Limpa-mesa', protect: 'Proteção', counter: 'Contramágica' })[melhor[0]] || 'Efetividade' : 'Plano do comandante';
  // sinergia com o tema: entra no texto das duas cartas; se foi ela que mais pesou, vira o motivo da troca
  const sS = sinergia(A, b.sai), sE = sinergia(A, b.entra), dS = sE.s - sS.s;
  const goal2 = dS >= 1 && (!melhor || melhor[0] === 'plano' || pior && pior[0] === melhor[0]) ? 'Sinergia com o tema' : goal;
  const tS = sinTexto(A, b.sai), tE = sinTexto(A, b.entra);
  return { goal: goal2, whyOut: whyOut.replace(/\.$/, '') + (tS ? '. ' + tS : ''), whyIn: (whyIn.trim() + (tE ? ' ' + tE + '.' : '')).trim() };
}

export function cutScore(A: Analise, c: Carta, needRoles: Set<string>) {
  if (isLand(c)) return -1e9;
  const roles = rolesOf(c); const real = [...roles].filter(k => k !== 'body');
  let s = 0;
  if (comboPar(A, c)) s -= 60; // metade de um laço que ganha o jogo: não sai
  if (isTutor(c)) s -= 25; // tutor vira a peça que falta
  if (A.noRole.includes(c.name)) s += 50;
  if (A.bodyOnly.includes(c.name)) s += 35;
  const fit = conceptFit(A, c);
  if (fit !== null) s += ({ seguir: fit ? -25 : 12, preferir: fit ? -12 : 6, so: fit ? -60 : 20 })[est.conc.mode] || 0;
  if (!A.cmdSupport.includes(c.name)) s += 12;
  if (A.edh) s += 40 - 70 * edhNota(A.edh, c); // com o EDHREC: fica o que tem sinergia com a ideia ou é muito jogado nessas cores (antes: popularidade geral)
  else s += 25 - 22 * Math.max(efMax(A, c), efPlano(A, c)); // sem dados de fora: fica o que é efetivo na função (antes: popularidade)
  s -= 7 * real.length;
  if (c.gc) s += A.gc.length > A._gcMax ? 40 : -30; // game changer só é candidata quando o deck passa do limite do bracket (antes: no limite já saía)
  if (A._capCard < Infinity && (c.usd || 0) > A._capCard) s += 40; // acima do teto por carta: candidata a sair
  if (A.avgMV > 3.6 && c.v >= 5) s += 4 * (c.v - 4);
  s -= 18 * valorPlano(A, c).v; // serve ao plano do comandante: fica
  for (const k of real) {
    if (needRoles.has(k)) s -= 60; // já falta: não tira
    const ref = A.refs.find(r => r.k === k); if (ref && roleCount(A, k) <= ref.lo) s -= 60; // tirar deixaria abaixo do mínimo
  }
  return s;
}
export function whyCut(A: Analise, c: Carta) {
  const bits: any[] = [];
  if (A.noRole.includes(c.name)) bits.push('não tem função clara nem conversa com os temas do deck');
  else if (A.bodyOnly.includes(c.name)) bits.push('é só um corpo, sem habilidade que importe para o plano');
  else if (!A.cmdSupport.includes(c.name)) bits.push('não puxa para o tema do comandante');
  if (!c.r || c.r > 12000) bits.push('quase ninguém joga com ela no Commander');
  if (A.avgMV > 3.6 && c.v >= 5) bits.push(`custa ${c.v} numa lista que já está pesada`);
  const vp = valorPlano(A, c); if (vp.v < 0) bits.unshift(...vp.why);
  if (!bits.length) bits.push('é das que menos contribuem entre as que sobram');
  return bits.join('; ');
}
// sem preço conhecido no Scryfall (nem na impressão mais barata): não pode passar por filtro de orçamento como se fosse de graça
export const semPreco = (c: Carta) => !c.usd && !/Basic/.test(c.t || '');
// carta pode entrar? (bracket alvo e teto por carta)
export function addOk(A: Analise, c: Carta) {
  if (!A._tgt) return true;
  if ((c.usd || 0) > A._capCard) return false;
  if (semPreco(c) && (A._capCard < Infinity || A._capDeck < Infinity)) return false; // com orçamento, carta sem preço não entra (não é de graça)
  if (c.gc && !A._gcOk) return false;
  if (A._tgt < 4 && c.tags.includes('mass-land-denial')) return false;
  if (A._tgt < 3 && c.tags.includes('extra-turn')) return false;
  if (A._tgt < 3 && isTutor(c)) return false;
  return true;
}
export function rankAdds(A: Analise, list: Carta[]) {
  const cmdTh = A.cmdThemes;
  return list.filter((c: Carta) => addOk(A, c)).map((c: Carta) => { const th = [...themesOf(c, cmdTh)].some(t => cmdTh.has(t)); let s = (1 + (c.r || 1e5) / 1e5) * Math.exp(-2.5 * efMax(A, c)); if (th) s *= 0.45; if (c.v > Math.max(3, A.avgMV + 1)) s *= 1.6; const fit = conceptFit(A, c); if (fit) s *= ({ seguir: 0.4, preferir: 0.7, so: 0.4 })[est.conc.mode] || 1; if (A._capDeck < Infinity && c.usd > 1) s *= 1 + Math.min(3, c.usd / 10); const vp = valorPlano(A, c).v; s *= Math.exp(-0.45 * vp); if (A.edh) s *= Math.exp(-2.5 * edhNota(A.edh, c)); return { c, s, th, fit, vp }; }).filter(x => !(A.plano && A.plano.ativo && x.vp <= -1.5)).filter(x => !(est.conc.mode === 'so' && x.fit === false)).sort((a, b) => a.s - b.s);
}
export function addPool(A: Analise, test: (c: Carta) => boolean, n = 30) {
  const inDeck = new Set(A.uniq.map((c: Carta) => c.name).concat(A.cmds.map((c: Carta) => c.name)));
  const out: any[] = [];
  for (const name of Object.keys(DB.cards)) {
    if (inDeck.has(name)) continue;
    const c = C(name)!; if (c.ban || !c.r) continue;
    if (!c.ci.split('').every(x => !x || A.ident.has(x))) continue;
    if (!test(c)) continue; out.push(c);
  }
  return out.sort((a, b) => a.r - b.r).slice(0, n);
}
// temas da ideia nas trocas: os chips/texto da ideia; sem ideia, os temas que o comandante pede (lidos do texto)
export function temasTroca(A: Analise) { const on = new Set(concOn(A)); if (!on.size) for (const t of A.cmdThemes) if (EDH_TEMA[t]) on.add(t); if (A.tribe && (on.has('tribe') || A.plano && A.plano.tribo)) on.add('tribe'); return on; }
export function buildSwaps(A: Analise) {
  A._concOn = null;
  A.edh = edhIdeia(temasTroca(A), A.ident, A.tribe && A.tribe![0]);
  if (A.edh.carrega) A.edh.carrega.then(() => { est.aoEdhChegar(A); });
  if (!A.edh.pags.length) A.edh = null;
  A._concOn = concOn(A); A._testBad = [];
  A._tgt = +est.conc.br || A.bracket; A._gcMax = (<Dic<number>>{ 1: 0, 2: 0, 3: 3, 4: 99 })[A._tgt];
  A._gcOk = A.gc.length < A._gcMax; A._capCard = toUsd(+est.conc.tetoCarta); A._capDeck = toUsd(+est.conc.teto);
  let PRICE = A.price, GC = A.gc.length;
  const usd = (n: string) => (C(n) || <Partial<Carta>>{}).usd || 0;
  const cabe = (inC: Carta, outC: Carta | null) => (!inC.gc || A._gcOk || (outC && outC.gc)) && !(semPreco(inC) && (A._capDeck < Infinity || A._capCard < Infinity)) && (A._capDeck === Infinity || (inC.usd || 0) <= (outC ? outC.usd || 0 : 0) || PRICE + (inC.usd || 0) - (outC ? outC.usd || 0 : 0) <= A._capDeck);
  const LOCK = new Set(resolveNames(est.conc.lock).ok);
  const swaps: any[] = []; const usedOut = new Set(LOCK), usedIn = new Set();
  const needRoles = new Set(A.refs.filter(r => r.k !== 'lands' && r.have < r.lo).map(r => r.k));
  const cutsAll = A.uniq.filter((c: Carta) => !isLand(c)).map((c: Carta) => ({ c, s: cutScore(A, c, needRoles) })).sort((a, b) => b.s - a.s);
  const nextCut = (avoid?: (c: Carta) => boolean) => cutsAll.find(x => !usedOut.has(x.c.name) && x.s > -20 && !(avoid && avoid(x.c)));
  const MAX = (est.conc.br || est.conc.teto || est.conc.tetoCarta) ? 26 : 16;
  // juiz pela ideia (EDHREC, decks do tema nessas cores): troca por faixa de função (ramp alto, remoção baixa, terrenos, foco)
  // não tira carta claramente mais ligada à ideia (ou mais jogada nessas cores) do que a que entra. Regras duras (bracket, preço, cores, teste pedido) passam.
  const DURA = new Set(['Seu teste', 'Nível de poder', 'Preço', 'Base de mana']);
  const push = (sw: Troca) => { if (swaps.length >= MAX) return false;
    if (A.edh && !DURA.has(sw.goal) && edhNota(A.edh, C(sw.inn)!) < edhNota(A.edh, C(sw.out)!) - 0.2) { (A._vetoEdh = A._vetoEdh || []).push(sw.out + ' → ' + sw.inn); return false; } swaps.push(sw); usedOut.add(sw.out); usedIn.add(sw.inn); PRICE += usd(sw.inn) - usd(sw.out); const ci = C(sw.inn), co = C(sw.out); GC += (ci && ci.gc ? 1 : 0) - (co && co.gc ? 1 : 0); A._gcOk = GC < A._gcMax; return true; };
  const altsCut = (avoidFn?: (c: Carta) => boolean) => cutsAll.filter(x => !usedOut.has(x.c.name) && x.s > -20 && !(avoidFn && avoidFn(x.c))).slice(0, 4).map(x => x.c.name);
  const label: Dic<string> = { ramp: 'Ramp', draw: 'Compra de cartas', removal: 'Remoção pontual', wipe: 'Limpa-mesa', protect: 'Proteção', counter: 'Contramágica' };

  // 1) equilíbrio das funções: o que sobra (terrenos, ramp, proteção acima da faixa) paga o que falta
  const lr = A.refs.find(r => r.k === 'lands');
  const refOf = (k: string) => A.refs.find(r => r.k === k);
  const cnt = Object.fromEntries(A.refs.map(r => [r.k, r.have]));
  const realRoles = (c: Carta) => [...rolesOf(c)].filter(k => k !== 'lands' && refOf(k));
  const mid = (r: Ref) => (r.lo + r.hi) / 2;
  const pos = (r: Ref) => (cnt[r.k] - r.lo) / Math.max(1, r.hi - r.lo);
  const pools: Dic<ReturnType<typeof rankAdds>> = {};
  const poolFor = (k: string) => pools[k] || (pools[k] = rankAdds(A, suggestions(A, k, 40)));
  const demand = () => {
    const gaps = A.refs.filter(r => r.k !== 'lands' && cnt[r.k] < r.lo).sort((a, b) => pos(a) - pos(b));
    if (gaps.length) return { r: gaps[0], gap: true };
    const low = A.refs.filter(r => r.k !== 'lands' && cnt[r.k] < mid(r) - 0.5).sort((a, b) => pos(a) - pos(b));
    return low.length ? { r: low[0], gap: false } : null;
  };
  // tirar a carta não pode derrubar outra função para baixo da faixa
  const safeOut = (c: Carta) => realRoles(c).every(k => cnt[k] - 1 >= refOf(k)!.lo);
  const pickSurplus = () => {
    if (lr && cnt.lands > lr.hi) {
      const tapped = A.uniq.filter((c: Carta) => isLand(c) && !/Basic/.test(c.t) && TAPPED_RX(c) && !usedOut.has(c.name));
      const ident0 = [...A.ident]; const sur = (x: string) => A.sources[x] - A.colorNeed[x];
      const basics = A.uniq.filter((c: Carta) => /Basic Land/.test(c.t) && !usedOut.has(c.name)).sort((a, b) => sur(b.pm.replace(/[^WUBRG]/g, '')[0]) - sur(a.pm.replace(/[^WUBRG]/g, '')[0]));
      const c = tapped[0] || basics[0] || (ident0.length ? null : null);
      if (c) return { c, k: 'lands', why: `o deck tem ${fmt(cnt.lands)} terrenos e a curva pede ${lr.lo}–${lr.hi}${TAPPED_RX(c) ? '; este ainda entra virado' : '; é um básico de uma cor que já tem fontes de sobra'}` };
    }
    const sur = A.refs.filter(r => r.k !== 'lands' && cnt[r.k] > r.hi).sort((a, b) => (cnt[b.k] - b.hi) / (b.hi - b.lo) - (cnt[a.k] - a.hi) / (a.hi - a.lo));
    for (const r of sur) {
      const cands = ((A.byRole[r.k] || []).map(([n]) => C(n)) as Carta[]).filter((c: Carta) => c && !isLand(c) && !usedOut.has(c.name) && !c.gc && safeOut(c))
        .map((c: Carta) => ({ c, s: cutScore(A, c, new Set()) + (r.k === 'ramp' ? 6 * c.v : 0) + 6 * realRoles(c).filter(k => k === r.k).length })).sort((a, b) => b.s - a.s);
      if (cands.length) { const c = cands[0].c; return { c, k: r.k, why: `${r.n} está em ${fmt(cnt[r.k])}, acima da faixa ${r.lo}–${r.hi}; ${r.k === 'ramp' && c.v >= 3 ? `esta custa ${c.v}, e ramp barato rende mais` : 'esta é das que menos rendem entre elas'}` }; }
    }
    return null;
  };
  const pickGeneric = () => { const x = cutsAll.find(x => !usedOut.has(x.c.name) && x.s > -20 && safeOut(x.c)); return x ? { c: x.c, k: null, why: whyCut(A, x.c) } : null; };
  const thList = THEMES.filter(t => A.cmdThemes.has(t.k));
  const themePool = thList.length ? rankAdds(A, addPool(A, (c: Carta) => !isLand(c) && thList.some(t => t.rx.test(c.o) || (t.type && t.type.test(c.t))), 40)) : [];
  // cartas que você quer testar entrando: cada uma vira uma troca
  const inDeckN = new Set(A.uniq.map((c: Carta) => c.name).concat(A.cmds.map((c: Carta) => c.name)));
  for (const name of resolveNames(est.conc.test).ok) {
    const n = C(name); if (!n || inDeckN.has(name) || usedIn.has(name)) continue;
    if (!n.ci.split('').every(x => !x || A.ident.has(x))) { (A._testBad = A._testBad || []).push(name); continue; }
    const cut = pickSurplus() || pickGeneric(); if (!cut) break;
    const rn = roleNames(n);
    push({ goal: 'Seu teste', out: cut.c.name, inn: name, whyOut: cut.why, whyIn: `Você pediu para testar. ${rn.length ? 'Ela traz ' + listPt(rn.map(x => x.toLowerCase())) + '.' : ''}${conceptFit(A, n) ? ' Encaixa na ideia do deck.' : ''}`, alts: [] as any[], altsOut: altsCut().filter(x => x !== cut.c.name).slice(0, 4) });
    if (cut.k === 'lands') cnt.lands--; else realRoles(cut.c).forEach(k => cnt[k]--);
    realRoles(n).forEach(k => { if (cnt[k] < 1e8) cnt[k]++; });
  }
  // 0a) bracket alvo menor: sai o que o bracket não permite, entra carta da mesma função
  const subst = (c: Carta, extra?: (c: Carta) => boolean) => {
    const rs = realRoles(c);
    for (const k of rs) { const add = poolFor(k).find(x => !usedIn.has(x.c.name) && !(extra && !extra(x.c)) && cabe(x.c, c)); if (add) return { add, k }; }
    const add = themePool.find(x => !usedIn.has(x.c.name) && !isLand(x.c) && !(extra && !extra(x.c)) && cabe(x.c, c)); return add ? { add, k: null } : null;
  };
  const roleTxt = (k: string | null) => (k ? (label[k] || (ROLES.find(r => r.k === k) || {}).n || '').toLowerCase() : 'o tema do comandante');
  const nivel: any[] = [];
  const naoTrava = (c: Carta) => !LOCK.has(c.name) && !usedOut.has(c.name);
  if (A._tgt < A.bracket || A.gc.length > A._gcMax) {
    const gcs = A.uniq.filter((c: Carta) => c.gc && naoTrava(c)).sort((a, b) => cutScore(A, b, new Set()) - cutScore(A, a, new Set()));
    gcs.slice(0, Math.max(0, A.gc.length - A._gcMax)).forEach((c: Carta) => nivel.push([c, `é uma das "game changers"; o Bracket ${A._tgt} ${A._gcMax ? `aceita no máximo ${A._gcMax}` : 'não aceita nenhuma'} e o deck tem ${A.gc.length}`]));
  }
  if (A._tgt < 4) A.uniq.filter((c: Carta) => c.tags.includes('mass-land-denial') && naoTrava(c)).forEach((c: Carta) => nivel.push([c, `destrói terrenos em massa, o que só cabe no Bracket 4`]));
  if (A._tgt < 3) {
    A.uniq.filter((c: Carta) => c.tags.includes('extra-turn') && naoTrava(c)).slice(A.extraTurns.length >= 2 ? 0 : 99).forEach((c: Carta) => nivel.push([c, `turnos extras em sequência sobem o deck para o Bracket 3`]));
    const tut = A.tutorCards.filter((c: Carta) => naoTrava(c) && !c.gc).sort((a: Carta, b: Carta) => (b.r || 1e6) - (a.r || 1e6));
    tut.slice(0, Math.max(0, A.tutors - 3)).forEach((c: Carta) => nivel.push([c, `o deck tem ${A.tutors} tutores; no Bracket ${A._tgt} o comum é até 3`]));
  }
  for (const [c, why] of nivel) {
    if (usedOut.has(c.name)) continue;
    const r = subst(c, (x: Carta) => !isLand(x) && (!isTutor(x) || A._tgt >= 3)); if (!r) continue;
    push({ goal: 'Nível de poder', out: c.name, inn: r.add.c.name, whyOut: why, whyIn: `Cobre ${roleTxt(r.k)} sem passar do Bracket ${A._tgt}${r.add.c.usd ? `, por ${brlTxt(r.add.c.usd)}` : ''}.`, alts: (r.k ? poolFor(r.k) : themePool).filter(x => !usedIn.has(x.c.name) && x.c.name !== r.add.c.name && cabe(x.c, c)).slice(0, 5).map(x => x.c.name), altsOut: [] as any[] });
    realRoles(r.add.c).forEach(k => { if (cnt[k] < 1e8) cnt[k]++; }); realRoles(c).forEach(k => cnt[k]--);
  }
  // 0b) bracket alvo maior: entram game changers das suas cores, até o limite do bracket
  if (est.conc.br && A._tgt > A.bracket && A._gcOk) {
    const quer = Math.min(A._gcMax - GC, A._tgt >= 4 ? 4 : 3);
    const gcPool = rankAdds(A, addPool(A, (c: Carta) => c.gc && !isLand(c), 40));
    for (let i = 0; i < quer; i++) {
      const cut = pickSurplus() || pickGeneric(); if (!cut) break;
      const add = gcPool.find(x => !usedIn.has(x.c.name) && cabe(x.c, cut.c)); if (!add) break;
      const rn = roleNames(add.c);
      push({ goal: 'Nível de poder', out: cut.c.name, inn: add.c.name, whyOut: cut.why, whyIn: `É uma das "game changers" mais jogadas nas suas cores${rn.length ? ` (${listPt(rn.map(x => x.toLowerCase()))})` : ''}: o tipo de carta que leva o deck ao Bracket ${A._tgt}.`, alts: gcPool.filter(x => !usedIn.has(x.c.name) && x.c.name !== add.c.name && cabe(x.c, cut.c)).slice(0, 5).map(x => x.c.name), altsOut: [] as any[] });
      if (cut.k === 'lands') cnt.lands--; else realRoles(cut.c).forEach(k => cnt[k]--);
      realRoles(add.c).forEach(k => { if (cnt[k] < 1e8) cnt[k]++; });
    }
  }
  // 0c) preço: carta acima do teto por carta sai; se o deck passa do orçamento, as mais caras saem por outras da mesma função
  if (A._capCard < Infinity || A._capDeck < Infinity) {
    const caras = A.uniq.filter((c: Carta) => (c.usd || 0) > 1 && naoTrava(c)).sort((a, b) => b.usd - a.usd);
    for (const c of caras) {
      if (usedOut.has(c.name)) continue;
      const acima = c.usd > A._capCard; if (!acima && PRICE <= A._capDeck) break;
      let r: any = null;
      if (isLand(c)) {
        const cores = c.pm.replace(/[^WUBRG]/g, '');
        const basicos: Dic<string> = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' };
        const terras = rankAdds(A, addPool(A, (l: Carta) => isLand(l) && !/Basic/.test(l.t) && (l.usd || 0) < c.usd * 0.5 && [...cores].every(x => l.pm.includes(x)), 30)).filter(x => !usedIn.has(x.c.name));
        const ide = [...A.ident].sort((a, b) => (A.sources[a] - A.colorNeed[a]) - (A.sources[b] - A.colorNeed[b]));
        const b0 = ide.length ? C(basicos[ide[0]]) : null;
        const add = terras.find(x => cabe(x.c, c)) || (b0 ? { c: b0 } : null);
        if (add) r = { add, k: 'lands', alts: terras.filter(x => x.c.name !== add.c.name).slice(0, 5).map(x => x.c.name) };
      } else {
        const rs = realRoles(c);
        for (const k of rs) { const pool = poolFor(k).filter(x => !usedIn.has(x.c.name) && !isLand(x.c) && (x.c.usd || 0) < c.usd * 0.5 && cabe(x.c, c)); if (pool.length) { r = { add: pool[0], k, alts: pool.slice(1, 6).map(x => x.c.name) }; break; } }
        if (!r) { const pool = themePool.filter(x => !usedIn.has(x.c.name) && (x.c.usd || 0) < c.usd * 0.5 && cabe(x.c, c)); if (pool.length) r = { add: pool[0], k: null, alts: pool.slice(1, 6).map(x => x.c.name) }; }
      }
      if (!r) continue;
      const tetoTxt = acima ? `custa ${brlTxt(c.usd)}, acima do seu teto de ${brlTxt(A._capCard)} por carta` : `é das mais caras do deck (${brlTxt(c.usd)}) e o deck está ${brlTxt(PRICE - A._capDeck)} acima do orçamento de ${brlTxt(A._capDeck)}`;
      if (!push({ goal: 'Preço', out: c.name, inn: r.add.c.name, whyOut: tetoTxt, whyIn: `Faz ${r.k === 'lands' ? 'o papel de terreno' : 'o mesmo papel (' + roleTxt(r.k) + ')'} por ${brlTxt(r.add.c.usd, 1)}, uma economia de ${brlTxt(c.usd - (r.add.c.usd || 0))}.`, alts: r.alts, altsOut: [] as any[] })) break;
      if (r.k !== 'lands') { realRoles(c).forEach(k => cnt[k]--); realRoles(r.add.c).forEach(k => { if (cnt[k] < 1e8) cnt[k]++; }); }
    }
  }
  // 1b) triangulação (20/11/2026): falta × sobra, pela efetividade de cada carta em cada função; o par de maior ganho vira troca
  const terraQueSai = () => {
    if (!lr || cnt.lands <= lr.lo) return null;
    const tapped = A.uniq.filter((c: Carta) => isLand(c) && !/Basic/.test(c.t) && TAPPED_RX(c) && !usedOut.has(c.name) && !LOCK.has(c.name));
    const sur = (x: string) => (x in A.sources ? A.sources[x] - A.colorNeed[x] : -99);
    const basics = A.uniq.filter((c: Carta) => /Basic Land/.test(c.t) && !usedOut.has(c.name)).sort((a, b) => sur(b.pm.replace(/[^WUBRG]/g, '')[0]) - sur(a.pm.replace(/[^WUBRG]/g, '')[0]));
    return tapped[0] || basics[0] || null;
  };
  // T60: a triangulação respeita a mesma regra de "não sai" das outras trocas (tutor, combo, game changer dentro do limite, função no mínimo)
  const fica = new Set(cutsAll.filter(x => x.s <= -20).map(x => x.c.name));
  const tri = triangula(A, { max: 10, usedOut, usedIn, LOCK, fica, cabe, terraQueSai, aceita: (b: Dic) => { const t = textoTri(A, b); return push({ goal: t.goal, out: b.sai.name, inn: b.entra.name, whyOut: t.whyOut, whyIn: t.whyIn, alts: b.alts, altsOut: b.altsOut, ganho: b.g }); } });
  for (const b of tri) { if (isLand(b.sai)) cnt.lands--; else realRoles(b.sai).forEach(k => cnt[k]--); realRoles(b.entra).forEach(k => { if (cnt[k] < 1e8) cnt[k]++; }); }
  A._tri = tri.length;

  // 2) cores com poucas fontes: um básico da cor que sobra sai, um terreno que faz a cor que falta entra
  const ident = [...A.ident]; const src = Object.assign({}, A.sources);
  if (ident.length >= 2) {
    const short = ident.filter(x => A.pips[x] >= 1 && src[x] < A.colorNeed[x]).sort((a, b) => (src[a] - A.colorNeed[a]) - (src[b] - A.colorNeed[b]));
    const surplus = (x: string) => (x in src ? src[x] - A.colorNeed[x] : -99);
    for (const x of short) {
      const k = Math.min(3, A.colorNeed[x] - src[x]);
      // @ts-ignore T43 (c): TAPPED_RX devolve booleano: ordena terreno desvirado primeiro
      const lands = rankAdds(A, addPool(A, c => isLand(c) && !/Basic/.test(c.t) && c.pm.includes(x) && c.pm.replace(/[^WUBRG]/g, '').length >= 2, 40)).sort((a, b) => (TAPPED_RX(a.c) - TAPPED_RX(b.c)) || a.s - b.s);
      for (let i = 0; i < k; i++) {
        const add = lands.find(l => !usedIn.has(l.c.name) && cabe(l.c, null)); if (!add) break;
        const basics = A.uniq.filter((c: Carta) => /Basic Land/.test(c.t) && !usedOut.has(c.name) && !c.pm.includes(x)).sort((a, b) => surplus(b.pm.replace(/[^WUBRG]/g, '')[0]) - surplus(a.pm.replace(/[^WUBRG]/g, '')[0]));
        const tappedL = A.uniq.filter((c: Carta) => isLand(c) && !/Basic/.test(c.t) && TAPPED_RX(c) && !c.pm.includes(x) && !usedOut.has(c.name));
        const cut = basics[0] || tappedL[0]; if (!cut) break;
        const alts = lands.filter(l => !usedIn.has(l.c.name) && l.c.name !== add.c.name).slice(0, 5).map(l => l.c.name);
        if (!push({ goal: 'Base de mana', out: cut.name, inn: add.c.name, whyOut: /Basic/.test(cut.t) ? `é um básico de uma cor que já tem fontes de sobra` : 'entra virado e não faz a cor que falta', whyIn: `${COLORNAME[x]}: ${src[x]} fontes para ${A.pips[x].toFixed(0)} símbolos; o recomendado é ${A.colorNeed[x]}. Este terreno faz ${COLORNAME[x].toLowerCase()} e mais uma cor${TAPPED_RX(add.c) ? '' : ', sem entrar virado'}.`, alts, altsOut: [] as any[] })) break;
        src[x]++; // conta a troca para não pedir a mesma cor de novo
      }
    }
  }

  // 3b) terrenos de menos
  if (lr && cnt.lands < lr.lo) {
    const k = Math.min(3, Math.ceil(lr.lo - lr.have));
    const lands = rankAdds(A, addPool(A, (c: Carta) => isLand(c) && !/Basic/.test(c.t) && !TAPPED_RX(c) && (ident.length < 2 ? true : c.pm.replace(/[^WUBRG]/g, '').length >= 2), 40));
    for (let i = 0; i < k; i++) {
      const cut = nextCut(); const add = cut && lands.find(l => !usedIn.has(l.c.name) && cabe(l.c, cut.c)); if (!add || !cut) break;
      push({ goal: 'Terrenos', out: cut.c.name, inn: add.c.name, whyOut: whyCut(A, cut.c), whyIn: `O deck tem ${fmt(lr.have)} terrenos e a curva pede ${lr.lo}–${lr.hi}. Com menos que isso a mão inicial trava com frequência.`, alts: lands.filter(l => !usedIn.has(l.c.name) && l.c.name !== add.c.name).slice(0, 5).map(l => l.c.name), altsOut: altsCut().filter(n => n !== cut.c.name).slice(0, 4) });
    }
  }

  return swaps;
}

