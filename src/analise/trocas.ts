// src/analise/trocas.ts — trocas: quem sai e quem entra (triangula, cutScore, montarTrocas) e sugestões por função. T61: saiu do analise.ts; T61 parte 2: montarTrocas em etapas.
import type { Carta, Analise, Faixa, Ref, Dic, Troca } from './tipos';
import { DB, C, THEMES, themesOf, tribosDe, ehDaTribo, ROLES, rolesOf, fmtD, isLand, isMdfcLand, fmt, isTutor, COLORNAME, roleNames, listPt } from './cartas';
import { brlTxt, toUsd } from './precos';
import { concOn, conceptFit, resolveNames } from './conceito';
import { efeitos, valorPlano, EF_K, OVERRUN, semLembrete, perfilDeck, efetividade, efMax, precisa, PESO_K, USA_CORPOS, REF_CORPOS, comboPar, efPlano, baratoTerreno, KARSTEN_BARATO, fechaJogo, motorReduz, animaCmd, ocupaTerreno } from './efeitos';
import { EDH_TEMA, edhIdeia, edhNota } from './edh';
import { TETO_EF, PORTA_EF, PESO_SIN, sinNome, temaSin, sinTema, sinergia, sinTexto, efPlanoTema } from './sinergia';
import { est } from './estado';
import { contarFuncao } from './analisa';
import { perfilBanco, terrenoNoCampo, montagemPermite } from './banco';

// sugestões: opções para estudar (nunca adiciona sozinho)
export function suggestions(A: Analise, roleK: string, n = 8) {
  const role = ROLES.find(r => r.k === roleK); if (!role) return [];
  const inDeck = new Set(A.uniq.map((c: Carta) => c.name).concat(A.cmds.map((c: Carta) => c.name)));
  const out: any[] = [];
  for (const name of Object.keys(DB.cards)) {
    if (inDeck.has(name)) continue;
    const c = C(name)!;   // o nome veio do próprio DB.cards
    if (c.ban || !c.r) continue;
    if (!cabeNaCor(A, c)) continue;
    if (!role.tags.some(t => c.tags.includes(t))) continue;
    if (roleK === 'removal' && c.tags.includes('board-wipe')) continue;
    out.push(c);
  }
  return out.sort((a, b) => ((efetividade(A, b).v[roleK] || 0) - (efetividade(A, a).v[roleK] || 0)) || a.r - b.r).slice(0, n); // pela efetividade na função; popularidade só desempata
}

// ---------- trocas: quem sai e quem entra ----------
export const TAPPED_RX = (c: Carta) => /enters tapped\./.test(c.o) && !/unless|you may pay|If you don't/.test(c.o);
/** o que a carta faz e não pode perder na troca: ramp ou compra com efetividade ≥ EF_PAPEL e peso no plano ≥ EF_PECA.
 * Carta guardada só sai por outra que faça cada um desses papéis igual ou melhor (terreno genérico não faz nenhum).
 * Medido na Mesa: Cultivate→The Fire Crystal e Elemental Bond→City of Brass (Pantlaza), Solemn Simulacrum→Pashalik Mons
 * (Breya), Pack Leader e Beastmaster Ascension (Rin and Seri) saíam perdendo, todos entre −1,5 e −1,7. */
const EF_PAPEL = 0.4, EF_PECA = 0.4, VP_MOTOR = 2, VP_PECA = 1;
const PAPEIS_GUARDADOS = ['ramp', 'draw'];
/** remoção a partir daqui é de primeira (Swords to Plowshares, Path to Exile): instantânea e barata */
const EF_REMOCAO_BOA = 1.2;
/** proteção e contramágica que fazem a função direito (Swiftfoot Boots, Heroic Intervention, Counterspell) */
const EF_PROTECAO_BOA = 1;
/** a carta pode entrar pela cor: dentro da identidade do comandante, ou liberada pelo Rulebreaker (T78: The Unluckiest
 *  Planeswalker, Auras de qualquer cor) e o deck já tem terreno que faz as cores de fora */
function cabeNaCor(A: Analise, c: Carta) {
  const fora = c.ci.split('').filter(x => x && !A.ident.has(x)); if (!fora.length) return true;
  if (est.semBanco || !montagemPermite(A.cmds.map((k: Carta) => k.name), c.name, /Basic Land/.test(c.t), isLand(c), c.ci, A.ident)) return false;
  const cores = A._coresTerra || (A._coresTerra = new Set(A.cards.filter(isLand).flatMap((l: Carta) => l.pm.replace(/[^WUBRG]/g, '').split(''))));
  return fora.every(x => cores.has(x));
}
function papeisGuardados(A: Analise, c: Carta): Dic<number> {
  if (!c || isLand(c)) return {};
  const cache: Dic<Dic<number>> = A._guardados || (A._guardados = {});
  if (cache[c.name]) return cache[c.name];
  const efetiva = efetividade(A, c).v, guardados: Dic<number> = {};
  for (const k of PAPEIS_GUARDADOS) if ((efetiva[k] || 0) >= EF_PAPEL) guardados[k] = efetiva[k];
  // remoção de primeira só sai por outra igual ou melhor na função, salvo quando o deck tem remoção acima da faixa: o bônus do
  // tema multiplica toda função, e Aura que remove mal passava por cima do Swords to Plowshares (Cloud, 18/12)
  if ((efetiva.removal || 0) >= EF_REMOCAO_BOA) {
    const faixa = (A.refs as Faixa[]).find(r => r.k === 'removal');
    if (!faixa || contarFuncao(A, 'removal') <= faixa.hi) guardados.removal = efetiva.removal;
  }
  // as melhores proteções, até o meio da faixa, só saem por outra igual: a triangulação descia a proteção até o mínimo em quase
  // todo deck do banco (Voja: Lightning Greaves, Heroic Intervention e mais 3 saíam de uma vez). Contramágica boa, idem
  if ((efetiva.protect || 0) >= EF_PROTECAO_BOA) {
    const faixa = (A.refs as Faixa[]).find(r => r.k === 'protect');
    const ordem: string[] = A._protecoes || (A._protecoes = A.uniq.filter((x: Carta) => !isLand(x)).map((x: Carta) => ({ n: x.name, e: efetividade(A, x).v.protect || 0 })).filter(x => x.e > 0).sort((a, b) => b.e - a.e || a.n.localeCompare(b.n)).map(x => x.n));
    if (faixa && ordem.indexOf(c.name) < Math.ceil((faixa.lo + faixa.hi) / 2)) guardados.protect = efetiva.protect;
  }
  if ((efetiva.counter || 0) >= EF_PROTECAO_BOA) guardados.counter = efetiva.counter;
  const peca = efPlano(A, c); if (peca >= EF_PECA) guardados.plano = peca;
  // motor do plano do comandante (Underworld Dreams no Nekusar): o efPlano soma ameaça genérica e empata com qualquer
  // criatura grande; quem serve ao plano só sai por carta que sirva tanto quanto (valorPlano)
  const motor = valorPlano(A, c).v; if (motor >= VP_MOTOR) guardados.motor = motor;
  // T66: peça do plano pelo catálogo/banco (Fevered Visions, Master of the Feast no Nekusar: fazem o oponente comprar) só sai
  // por carta que seja peça do plano tanto quanto; ramp ou ameaça genérica com o mesmo vp não conta
  const pecaPlano = valorPlano(A, c).peca; if (pecaPlano >= VP_PECA) guardados.peca = pecaPlano;
  return (cache[c.name] = guardados);
}
/** sai pode dar lugar a entra? (entra null ou terreno: só se sai não guarda nada) */
function podeSairPor(A: Analise, sai: Carta, entra: Carta | null): boolean {
  // voltron: o que arma o comandante só dá lugar a outra aura/equipamento ou peça do plano que renda ao menos o mesmo; o tema
  // genérico (ataca, é artefato) punha Cemetery Prowler no lugar da Excalibur (Cloud, 18/12)
  if (A.plano?.voltron && entra && !isLand(entra) && efeitos(sai).anexo) {
    const vs = valorPlano(A, sai), ve = valorPlano(A, entra);
    if (!(efeitos(entra).anexo || ve.peca >= VP_PECA) || ve.v < vs.v) return false;
  }
  const guardados = Object.entries(papeisGuardados(A, sai)); if (!guardados.length) return true;
  if (!entra || isLand(entra)) return false;
  const efetiva = efetividade(A, entra).v, peca = efPlano(A, entra);
  return guardados.every(([k, x]) => (k === 'plano' ? peca : k === 'motor' ? valorPlano(A, entra).v : k === 'peca' ? valorPlano(A, entra).peca : efetiva[k] || 0) >= x);
}
function deckCounts(A: Analise) { const k: Dic = {}; A.cards.forEach((c: Carta) => (k[c.name] = (k[c.name] || 0) + 1)); return k; }
function triangula(A: Analise, ctx: Dic) {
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
  const efDe = (c: Carta) => isLand(c) ? { lands: TAPPED_RX(c) ? 0.9 : 1 } : Object.assign(isMdfcLand(c) ? { lands: 0.5 } : {}, teto(c, efetividade(A, c).v), efMax(A, c) >= 0.6 && !fechaJogo(c) && !motorReduz(A, c) && !animaCmd(A, c) ? {} : { plano: efPlanoTema(A, c) }, ataca && USA_CORPOS && corpo(c) != null ? { corpos: corpo(c) } : {});
  const conta = (c: Carta, q: number) => { const e = efDe(c); for (const k in e) if (listas[k]) for (let i = 0; i < q; i++) listas[k].push(e[k]); };
  const qtd = deckCounts(A);
  for (const c of A.uniq) conta(c, qtd[c.name] || 1);
  const valorK = (k: string, arr: number[]) => { const r = refs.find(x => x.k === k); const s = arr.filter(x => x > 0).sort((a, b) => b - a); return PESO_K[k] * s.reduce((t, x, i) => t + x * precisa(r!, i), 0); };
  // Karsten: cada compra/ramp de custo ≤ 2 faz as vezes de 0,28 terreno; tirar uma custa 0,28 do próximo terreno, pôr uma rende
  // isso (sem isso o Bello, 35 terrenos, trocava ramp barato por ameaça e caía 5,4 no banco de 30)
  const bar = (c: Carta | null) => c && baratoTerreno(c) ? 1 : 0;
  const terraB = () => listas.lands ? KARSTEN_BARATO * (valorK('lands', listas.lands.concat([1])) - valorK('lands', listas.lands)) : 0;
  const tira = <T,>(arr: T[], x: T) => { const i = arr.indexOf(x); if (i >= 0) arr.splice(i, 1); };
  const plano: (c?: any) => number = () => 0;
  // ganho de trocar sai → entra (só as funções que mudam)
  const ganho = (sai: Carta, entra: Carta | null) => {
    const es = efDe(sai), ee = entra ? efDe(entra) : {}; let g = (entra ? plano(entra) : 0) - plano(sai); const det: any[] = [];
    const dB = bar(entra) - bar(sai); if (dB) { const d = dB * terraB(); g += d; det.push(['lands', d]); }
    for (const k of new Set([...Object.keys(es), ...Object.keys(ee)])) {
      if (!listas[k]) continue; const a = listas[k], b = a.slice(); if (es[k] != null) tira(b, es[k]); if (ee[k] != null) b.push(ee[k]);
      const d = valorK(k, b) - valorK(k, a); g += d; det.push([k, d]);
    }
    return { g, det };
  };
  const aplica = (sai: Carta, entra: Carta | null) => { const es = efDe(sai), ee = efDe(entra!); for (const k in es) if (listas[k]) tira(listas[k], es[k]); for (const k in ee) if (listas[k]) listas[k].push(ee[k]); };
  // quem pode sair: não-terrenos (menos travadas e já usadas; Mox conta como terreno na conta, T77) e, se sobra terreno, o terreno que menos falta faz
  const saiC = () => {
    const nl = A.uniq.filter((c: Carta) => !isLand(c) && !ocupaTerreno(c) && !ctx.usedOut.has(c.name) && !(ctx.LOCK && ctx.LOCK.has(c.name)) && !(ctx.fica && ctx.fica.has(c.name))).map((c: Carta) => ({ c, ...ganho(c, null) })).sort((a, b) => b.g - a.g).slice(0, 18);
    const lr = refs.find(r => r.k === 'lands');
    if (lr) { const terra = ctx.terraQueSai(); if (terra) nl.push({ c: terra, ...ganho(terra, null) }); }
    return nl;
  };
  // quem pode entrar: cartas das cores com efetividade em alguma função ou que servem ao plano
  const inDeck = new Set(A.uniq.map((c: Carta) => c.name).concat(A.cmds.map((c: Carta) => c.name)));
  const pool: any[] = [];
  for (const name of Object.keys(DB.cards)) {
    if (inDeck.has(name)) continue; const c = C(name)!; if (c.ban || !c.r || isLand(c)) continue;
    if (!cabeNaCor(A, c)) continue; if (!addOk(A, c)) continue;
    // porta: carta de função básica só entra se faz a função direito; sem função básica, só se conversa com o tema (ou com o plano)
    const rl = rolesOf(c), temF = EF_K.some(k => rl.has(k));
    if (temF ? efMax(A, c) < PORTA_EF : !(sinTema(c, temaSin(A).T).s >= 0.6 || rl.has('wincon') || OVERRUN.test(semLembrete(c)))) continue;
    pool.push(c);
  }
  const out: any[] = [];
  for (let n = 0; n < ctx.max; n++) {
    const sais = saiC(); if (!sais.length) break;
    // pré-seleção: as 80 que mais somem com o deck como está
    const ent = pool.filter(c => !ctx.usedIn.has(c.name)).map(c => { const e = efDe(c); let g = plano(c); for (const k in e) if (listas[k]) { const b = listas[k].concat([e[k]]); g += valorK(k, b) - valorK(k, listas[k]); } g += bar(c) * terraB(); return { c, g }; }).sort((a, b) => b.g - a.g).slice(0, 80);
    let best: any = null;
    // piso da faixa: função que já está no mínimo (ou abaixo) não perde carta, a não ser que a que entra também a faça
    // (Baylen: a triangulação levava a proteção de 6 para 2, com a faixa 3–8)
    const tem = (k: string) => listas[k].filter((x: number) => x > 0).length;
    const noPiso = (c: Carta) => Object.entries(efDe(c)).filter(([k, x]) => EF_K.includes(k) && (x || 0) > 0 && listas[k] && tem(k) - 1 < refs.find(r => r.k === k)!.lo).map(([k]) => k);
    const piso = new Map(sais.map(s => [s.c, noPiso(s.c)]));
    for (const s of sais) for (const e of ent) {
      if (!ctx.cabe(e.c, s.c)) continue;
      if (!podeSairPor(A, s.c, e.c)) continue;   // ramp, compra e peça do plano só saem por carta que faça o mesmo
      const pisoS = piso.get(s.c)!; if (pisoS.length) { const ee = efDe(e.c) as Dic<number>; if (pisoS.some(k => !(ee[k] > 0))) continue; }
      const r = ganho(s.c, e.c); const g = r.g - 0.04 * Math.log10(1 + (e.c.usd || 0));
      if (!best || g > best.g) best = { sai: s.c, entra: e.c, g, det: r.det, corpoV: { [s.c.name]: corpo(s.c) || 0, [e.c.name]: corpo(e.c) || 0 } };
    }
    if (!best || best.g < 0.12) break;
    best.alts = ent.filter(x => x.c.name !== best.entra.name && ctx.cabe(x.c, best.sai) && podeSairPor(A, best.sai, x.c)).map(x => ({ c: x.c, g: ganho(best.sai, x.c).g })).sort((a, b) => b.g - a.g).slice(0, 5).map(x => x.c.name);
    best.altsOut = sais.filter(x => x.c.name !== best.sai.name && !isLand(x.c)).sort((a, b) => b.g - a.g).slice(0, 4).map(x => x.c.name);
    best.cnt = Object.fromEntries(refs.map(r => [r.k, listas[r.k].length]));
    aplica(best.sai, best.entra); ctx.usedOut.add(best.sai.name); ctx.usedIn.add(best.entra.name);
    if (!ctx.aceita(best)) { ctx.usedOut.delete(best.sai.name); aplica(best.entra, best.sai); ctx.usedIn.add(best.entra.name); continue; }
    out.push(best);
  }
  return out;
}
// texto das trocas da triangulação
function textoTri(A: Analise, b: Dic) {
  const refOf = (k: string): Omit<Faixa, 'k'> | undefined => k === 'plano' ? { n: 'O plano (cartas do tema e ameaças)', lo: 30, hi: 48 } : k === 'corpos' ? REF_CORPOS : A.refs.find(r => r.k === k);
  // carta que não é terreno também mexe em 'lands' (Karsten: compra/ramp ≤ 2 vale 0,28 terreno), mas o motivo do corte é a função dela
  const pior = b.det.filter(([k, d]: [string, number]) => d < 0 && !(k === 'lands' && !isLand(b.sai))).sort((x: [string, number], y: [string, number]) => x[1] - y[1])[0], melhor = b.det.filter(([, d]: [string, number]) => d > 0).sort((x: [string, number], y: [string, number]) => y[1] - x[1])[0];
  const efS = efetividade(A, b.sai), efE = efetividade(A, b.entra), vpS = valorPlano(A, b.sai), vpE = valorPlano(A, b.entra);
  const wP = (c: Carta) => { const x = sinergia(A, c); return x.t.papel ? `${x.t.papel === 'motor' ? 'alimenta e consome' : x.t.papel === 'paga' ? 'paga por' : 'alimenta'} ${listPt([...new Set<string>(x.t.rU.concat(x.t.rP))].map(sinNome))}` : rolesOf(c).has('threat') || rolesOf(c).has('wincon') ? 'é ameaça' : 'faz pouco pelo tema do deck'; };
  // @ts-ignore T43 (c): wP ignora o 2º argumento
  const ev = (k, c, e) => k === 'plano' ? efPlanoTema(A, c) : k === 'corpos' ? (b.corpoV || {})[c.name] || 0 : (e.v[k] || 0), ew = (k, c, e, vp) => k === 'plano' ? wP(c, vp) : k === 'corpos' ? `é criatura de poder ${c.p || 0}` : (e.why[k] || 'efeito fraco');
  const faixa = (k: string) => { const r = refOf(k); return r ? `${r.n} está em ${fmt(b.cnt[k])} (faixa ${r.lo}–${r.hi})` : ''; };
  let whyOut;
  if (isLand(b.sai)) whyOut = `${faixa('lands')}: um terreno a mais rende pouco; ${TAPPED_RX(b.sai) ? 'este entra virado' : 'é um básico de uma cor que tem fontes de sobra'}.`;
  else if (pior) whyOut = `${faixa(pior[0])}. Entre elas, esta é das que menos rendem: ${ew(pior[0], b.sai, efS, vpS)} (efetividade ${fmtD(ev(pior[0], b.sai, efS))}).`;
  else whyOut = roleNames(b.sai).length ? `A que entra também faz ${listPt(roleNames(b.sai).map(x => x.toLowerCase()))}: a função continua coberta, e esta rende menos no resto.` : `Não cumpre nenhuma função básica do deck.`;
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

function cutScore(A: Analise, c: Carta, needRoles: Set<string>) {
  if (isLand(c)) return -1e9;
  const roles = rolesOf(c); const real = [...roles].filter(k => k !== 'body');
  let s = 0;
  if (comboPar(A, c)) s -= 60; // metade de um laço que ganha o jogo: não sai
  if (isTutor(c)) s -= 25; // tutor vira a peça que falta
  if (fechaJogo(c)) s -= 25; // dreno/dano repetido em cada oponente (Impact Tremors): fecha o jogo, não sai para pôr terreno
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
    const ref = A.refs.find(r => r.k === k); if (ref && contarFuncao(A, k) <= ref.lo) s -= 60; // tirar deixaria abaixo do mínimo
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
function addOk(A: Analise, c: Carta) {
  if (!A._tgt) return true;
  if ((c.usd || 0) > A._capCard) return false;
  if (semPreco(c) && (A._capCard < Infinity || A._capDeck < Infinity)) return false; // com orçamento, carta sem preço não entra (não é de graça)
  if (c.gc && !A._gcOk) return false;
  if (A._tgt < 4 && c.tags.includes('mass-land-denial')) return false;
  if (A._tgt < 3 && c.tags.includes('extra-turn')) return false;
  if (A._tgt < 3 && isTutor(c)) return false;
  return true;
}
function rankAdds(A: Analise, list: Carta[]) {
  const cmdTh = A.cmdThemes;
  return list.filter((c: Carta) => addOk(A, c)).map((c: Carta) => { const th = [...themesOf(c, cmdTh)].some(t => cmdTh.has(t)); let s = (1 + (c.r || 1e5) / 1e5) * Math.exp(-2.5 * efMax(A, c)); if (th) s *= 0.45; if (c.v > Math.max(3, A.avgMV + 1)) s *= 1.6; const fit = conceptFit(A, c); if (fit) s *= ({ seguir: 0.4, preferir: 0.7, so: 0.4 })[est.conc.mode] || 1; if (A._capDeck < Infinity && c.usd > 1) s *= 1 + Math.min(3, c.usd / 10); const vp = valorPlano(A, c).v; s *= Math.exp(-0.45 * vp); if (A.edh) s *= Math.exp(-2.5 * edhNota(A.edh, c)); return { c, s, th, fit, vp }; }).filter(x => !(A.plano && A.plano.ativo && x.vp <= -1.5)).filter(x => !(est.conc.mode === 'so' && x.fit === false)).sort((a, b) => a.s - b.s);
}
function addPool(A: Analise, test: (c: Carta) => boolean, n = 30) {
  const inDeck = new Set(A.uniq.map((c: Carta) => c.name).concat(A.cmds.map((c: Carta) => c.name)));
  const out: any[] = [];
  for (const name of Object.keys(DB.cards)) {
    if (inDeck.has(name)) continue;
    const c = C(name)!; if (c.ban || !c.r) continue;
    if (!cabeNaCor(A, c)) continue;
    if (!test(c)) continue; out.push(c);
  }
  return out.sort((a, b) => a.r - b.r).slice(0, n);
}
// temas da ideia nas trocas: os chips/texto da ideia; sem ideia, os temas que o comandante pede (lidos do texto)
function temasTroca(A: Analise) { const on = new Set(concOn(A)); if (!on.size) for (const t of A.cmdThemes) if (EDH_TEMA[t]) on.add(t); if (A.tribe && (on.has('tribe') || A.plano && A.plano.tribo)) on.add('tribe'); return on; }

// ---------- montarTrocas: a lista de trocas sugeridas ----------
// T61 parte 2: a função de 182 linhas (buildSwaps) virou a Montagem (o estado que as etapas dividem: quem já sai, quem já entra,
// a conta de cada função, o preço) + uma função por etapa, na mesma ordem de antes.
type Opcao = ReturnType<typeof rankAdds>[number];
type Corte = { c: Carta; k: string | null; why: string };
/** a carta que entra no lugar de uma cara (trocasDePreco) e as alternativas */
type Substituta = { add: Opcao | { c: Carta }; k: string | null; alts: string[] };

/** juiz pela ideia: estas trocas passam mesmo quando a carta que entra é menos ligada à ideia que a que sai */
const REGRAS_DURAS = new Set(['Seu teste', 'Nível de poder', 'Preço', 'Base de mana']);
const NOME_FUNCAO: Dic<string> = { ramp: 'Ramp', draw: 'Compra de cartas', removal: 'Remoção pontual', wipe: 'Limpa-mesa', protect: 'Proteção', counter: 'Contramágica' };
const BASICO_DA_COR: Dic<string> = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' };
const MAX_GAME_CHANGERS: Dic<number> = { 1: 0, 2: 0, 3: 3, 4: 99 };
const precoDe = (nome: string) => (C(nome) || <Partial<Carta>>{}).usd || 0;
const textoFuncao = (k: string | null) => (k ? (NOME_FUNCAO[k] || (ROLES.find(r => r.k === k) || {}).n || '').toLowerCase() : 'o tema do comandante');
const coresDe = (c: Carta) => c.pm.replace(/[^WUBRG]/g, '');
const ehBasico = (c: Carta) => /Basic Land/.test(c.t);
const ehTerraVirada = (c: Carta) => isLand(c) && !/Basic/.test(c.t) && TAPPED_RX(c);

export function montarTrocas(analise: Analise) {
  prepararIdeia(analise);
  const montagem = new Montagem(analise);
  trocasDeTeste(montagem);
  trocasDeBracketMenor(montagem);
  trocasDeBracketMaior(montagem);
  trocasDePreco(montagem);
  // faltando 5 ou mais terrenos abaixo do mínimo da faixa, terreno vem antes da triangulação: senão ela gasta os cortes
  // e não sobra carta para dar lugar a terreno (The Ur-Dragon: 36 terrenos para 41–44, nenhuma troca de terreno)
  const terrenoPrimeiro = faltaMuitoTerreno(montagem);
  if (terrenoPrimeiro) trocasDeTerrenos(montagem);
  trocasDaTriangulacao(montagem);
  // faltando 2 a 4 terrenos: o terreno toma a vaga das trocas mais fracas da triangulação, nunca de proteção nem do plano
  // (Wilhelt: com o terreno antes da triangulação, saíam Counterspell → Overcharged Amalgam e Negate → Teferi's Response)
  if (!terrenoPrimeiro) terrenoNaTrocaFraca(montagem);
  trocasDeCores(montagem);
  if (!terrenoPrimeiro) trocasDeTerrenos(montagem);
  return montagem.trocas;
}

/** a ideia do deck (EDHREC dos temas, chips ligados) e os limites que a pessoa pediu: bracket alvo, teto por carta e do deck */
export function prepararIdeia(analise: Analise) {
  analise._concOn = null;
  analise.edh = edhIdeia(temasTroca(analise), analise.ident, analise.tribe && analise.tribe![0]);
  if (analise.edh.carrega) analise.edh.carrega.then(() => { est.aoEdhChegar(analise); });
  if (!analise.edh.pags.length) analise.edh = null;
  analise._concOn = concOn(analise); analise._testBad = [];
  analise._tgt = +est.conc.br || analise.bracket; analise._gcMax = MAX_GAME_CHANGERS[analise._tgt];
  analise._gcOk = analise.gc.length < analise._gcMax; analise._capCard = toUsd(+est.conc.tetoCarta); analise._capDeck = toUsd(+est.conc.teto);
}

/** o estado que as etapas dividem: trocas aceitas, quem já sai/entra, a conta de cada função, o preço e as game changers do deck */
export class Montagem {
  readonly trocas: Troca[] = [];
  readonly travadas: Set<string>;
  readonly saem: Set<string>;
  readonly entram = new Set<string>();
  /** as cartas do deck (sem terrenos) da mais cortável para a menos; nota ≤ -20 = não sai */
  readonly cortes: { c: Carta; s: number }[];
  readonly maximo: number;
  readonly faixaTerra: Ref | undefined;
  /** quanto o deck tem de cada função, já contando as trocas aceitas */
  readonly conta: Dic<number>;
  /** cartas do tema do comandante para entrar */
  readonly opcoesDoTema: Opcao[];
  preco: number;
  gameChangers: number;
  private readonly opcoesPorFuncao: Dic<Opcao[]> = {};

  constructor(readonly analise: Analise) {
    this.preco = analise.price; this.gameChangers = analise.gc.length;
    this.travadas = new Set(resolveNames(est.conc.lock).ok);
    this.saem = new Set(this.travadas);
    const faltam = new Set(analise.refs.filter(r => r.k !== 'lands' && r.have < r.lo).map(r => r.k));
    this.cortes = analise.uniq.filter((c: Carta) => !isLand(c)).map((c: Carta) => ({ c, s: cutScore(analise, c, faltam) })).sort((a, b) => b.s - a.s);
    this.maximo = (est.conc.br || est.conc.teto || est.conc.tetoCarta) ? 26 : 16;
    this.faixaTerra = analise.refs.find(r => r.k === 'lands');
    this.conta = Object.fromEntries(analise.refs.map(r => [r.k, r.have]));
    const temasCmd = THEMES.filter(t => analise.cmdThemes.has(t.k));
    this.opcoesDoTema = temasCmd.length ? rankAdds(analise, addPool(analise, (c: Carta) => !isLand(c) && temasCmd.some(t => t.rx.test(c.o) || (t.type && t.type.test(c.t))), 40)) : [];
  }

  /** a carta que entra respeita o limite de game changers e o teto de preço (por carta e do deck) */
  cabe(entra: Carta, sai: Carta | null) {
    const analise = this.analise;
    return (!entra.gc || analise._gcOk || (sai && sai.gc)) && !(semPreco(entra) && (analise._capDeck < Infinity || analise._capCard < Infinity)) && (analise._capDeck === Infinity || (entra.usd || 0) <= (sai ? sai.usd || 0 : 0) || this.preco + (entra.usd || 0) - (sai ? sai.usd || 0 : 0) <= analise._capDeck);
  }

  /** aceita a troca (false se a lista encheu ou se o juiz da ideia vetou) e atualiza quem sai/entra, o preço e as game changers */
  aceitar(troca: Troca) {
    const analise = this.analise;
    if (this.trocas.length >= this.maximo) return false;
    if (analise.edh && !REGRAS_DURAS.has(troca.goal) && edhNota(analise.edh, C(troca.inn)!) < edhNota(analise.edh, C(troca.out)!) - 0.2) { (analise._vetoEdh = analise._vetoEdh || []).push(troca.out + ' → ' + troca.inn); return false; }
    this.trocas.push(troca); this.saem.add(troca.out); this.entram.add(troca.inn);
    this.preco += precoDe(troca.inn) - precoDe(troca.out);
    const entra = C(troca.inn), sai = C(troca.out);
    this.gameChangers += (entra && entra.gc ? 1 : 0) - (sai && sai.gc ? 1 : 0); analise._gcOk = this.gameChangers < analise._gcMax;
    return true;
  }

  /** troca a carta que entra numa troca já aceita (o preço e as game changers acompanham; a conta das funções fica com quem chama) */
  trocarEntrada(i: number, nova: Carta, campos: Partial<Troca>) {
    const troca = this.trocas[i], velha = C(troca.inn);
    this.entram.delete(troca.inn); this.entram.add(nova.name);
    this.preco += precoDe(nova.name) - precoDe(troca.inn);
    this.gameChangers += (nova.gc ? 1 : 0) - (velha && velha.gc ? 1 : 0); this.analise._gcOk = this.gameChangers < this.analise._gcMax;
    Object.assign(troca, campos, { inn: nova.name });
  }

  /** ainda não sai e não está no "não sai" (nota ≤ -20) */
  private ehCortavel(x: { c: Carta; s: number }, evitar?: (c: Carta) => boolean) { return !this.saem.has(x.c.name) && x.s > -20 && !(evitar && evitar(x.c)); }
  proximoCorte(evitar?: (c: Carta) => boolean) { return this.cortes.find(x => this.ehCortavel(x, evitar)); }
  /** outras 4 que poderiam sair no lugar */
  outrosCortes(evitar?: (c: Carta) => boolean) { return this.cortes.filter(x => this.ehCortavel(x, evitar)).slice(0, 4).map(x => x.c.name); }

  faixaDe(k: string) { return this.analise.refs.find(r => r.k === k); }
  /** funções da carta que têm faixa no deck (sem terrenos) */
  funcoesReais(c: Carta) { return [...rolesOf(c)].filter(k => k !== 'lands' && this.faixaDe(k)); }
  /** tirar a carta não pode derrubar outra função para baixo da faixa */
  podeSair(c: Carta) { return this.funcoesReais(c).every(k => this.conta[k] - 1 >= this.faixaDe(k)!.lo); }
  estaLivre(c: Carta) { return !this.travadas.has(c.name) && !this.saem.has(c.name); }
  opcoesDaFuncao(k: string) { return this.opcoesPorFuncao[k] || (this.opcoesPorFuncao[k] = rankAdds(this.analise, suggestions(this.analise, k, 40))); }

  contarEntrada(c: Carta) { this.funcoesReais(c).forEach(k => { if (this.conta[k] < 1e8) this.conta[k]++; }); }
  descontarCarta(c: Carta) { this.funcoesReais(c).forEach(k => this.conta[k]--); }
  descontarCorte(corte: Corte) { if (corte.k === 'lands') this.conta.lands--; else this.descontarCarta(corte.c); }
  /** terreno sai da conta de terrenos; o resto, das suas funções */
  descontarSaida(c: Carta) { if (isLand(c)) this.conta.lands--; else this.descontarCarta(c); }

  /** o que sobra paga: terreno acima da faixa, depois a função mais acima da faixa */
  escolherSobra(): Corte | null {
    const analise = this.analise, faixa = this.faixaTerra, conta = this.conta;
    if (faixa && conta.lands > faixa.hi) {
      const viradas = analise.uniq.filter((c: Carta) => ehTerraVirada(c) && !this.saem.has(c.name));
      const sobraDa = (x: string) => analise.sources[x] - analise.colorNeed[x];
      const basicos = analise.uniq.filter((c: Carta) => ehBasico(c) && !this.saem.has(c.name)).sort((a, b) => sobraDa(coresDe(b)[0]) - sobraDa(coresDe(a)[0]));
      const c = viradas[0] || basicos[0];
      if (c) return { c, k: 'lands', why: `o deck tem ${fmt(conta.lands)} terrenos e a curva pede ${faixa.lo}–${faixa.hi}${TAPPED_RX(c) ? '; este ainda entra virado' : '; é um básico de uma cor que já tem fontes de sobra'}` };
    }
    const acima = analise.refs.filter(r => r.k !== 'lands' && conta[r.k] > r.hi).sort((a, b) => (conta[b.k] - b.hi) / (b.hi - b.lo) - (conta[a.k] - a.hi) / (a.hi - a.lo));
    for (const r of acima) {
      const candidatas = ((analise.byRole[r.k] || []).map(([n]) => C(n)) as Carta[]).filter((c: Carta) => c && !isLand(c) && !this.saem.has(c.name) && !c.gc && this.podeSair(c))
        .map((c: Carta) => ({ c, s: cutScore(analise, c, new Set()) + (r.k === 'ramp' ? 6 * c.v : 0) + 6 * this.funcoesReais(c).filter(k => k === r.k).length })).sort((a, b) => b.s - a.s);
      if (candidatas.length) { const c = candidatas[0].c; return { c, k: r.k, why: `${r.n} está em ${fmt(conta[r.k])}, acima da faixa ${r.lo}–${r.hi}; ${r.k === 'ramp' && c.v >= 3 ? `esta custa ${c.v}, e ramp barato rende mais` : 'esta é das que menos rendem entre elas'}` }; }
    }
    return null;
  }

  /** sem sobra: a mais cortável que não derruba função */
  escolherCorteComum(): Corte | null { const x = this.cortes.find(x => this.ehCortavel(x) && this.podeSair(x.c)); return x ? { c: x.c, k: null, why: whyCut(this.analise, x.c) } : null; }

  /** uma carta que faz a mesma função (ou o tema do comandante) no lugar de c */
  substituta(c: Carta, extra?: (c: Carta) => boolean) {
    for (const k of this.funcoesReais(c)) { const opcao = this.opcoesDaFuncao(k).find(x => !this.entram.has(x.c.name) && !(extra && !extra(x.c)) && this.cabe(x.c, c)); if (opcao) return { add: opcao, k }; }
    const opcao = this.opcoesDoTema.find(x => !this.entram.has(x.c.name) && !isLand(x.c) && !(extra && !extra(x.c)) && this.cabe(x.c, c)); return opcao ? { add: opcao, k: null } : null;
  }
}

// T67: troca recusada (aceitar() devolve false) não mexe na conta: cada etapa só desconta/conta depois de aceita.
/** cartas que você quer testar entrando: cada uma vira uma troca */
export function trocasDeTeste(m: Montagem) {
  const analise = m.analise;
  const noDeck = new Set(analise.uniq.map((c: Carta) => c.name).concat(analise.cmds.map((c: Carta) => c.name)));
  for (const nome of resolveNames(est.conc.test).ok) {
    const carta = C(nome); if (!carta || noDeck.has(nome) || m.entram.has(nome)) continue;
    if (!carta.ci.split('').every(x => !x || analise.ident.has(x))) { (analise._testBad = analise._testBad || []).push(nome); continue; }
    const corte = m.escolherSobra() || m.escolherCorteComum(); if (!corte) break;
    const funcoes = roleNames(carta);
    if (!m.aceitar({ goal: 'Seu teste', out: corte.c.name, inn: nome, whyOut: corte.why, whyIn: `Você pediu para testar. ${funcoes.length ? 'Ela traz ' + listPt(funcoes.map(x => x.toLowerCase())) + '.' : ''}${conceptFit(analise, carta) ? ' Encaixa na ideia do deck.' : ''}`, alts: [] as any[], altsOut: m.outrosCortes().filter(x => x !== corte.c.name).slice(0, 4) })) break;   // lista cheia
    m.descontarCorte(corte);
    m.contarEntrada(carta);
  }
}

/** o que o bracket alvo não permite: game changers acima do limite, destruição de terrenos, turnos extras, tutores demais */
function foraDoBracket(m: Montagem): [Carta, string][] {
  const analise = m.analise, lista: [Carta, string][] = [];
  if (analise._tgt < analise.bracket || analise.gc.length > analise._gcMax) {
    const gcs = analise.uniq.filter((c: Carta) => c.gc && m.estaLivre(c)).sort((a, b) => cutScore(analise, b, new Set()) - cutScore(analise, a, new Set()));
    gcs.slice(0, Math.max(0, analise.gc.length - analise._gcMax)).forEach((c: Carta) => lista.push([c, `é uma das "game changers"; o Bracket ${analise._tgt} ${analise._gcMax ? `aceita no máximo ${analise._gcMax}` : 'não aceita nenhuma'} e o deck tem ${analise.gc.length}`]));
  }
  if (analise._tgt < 4) analise.uniq.filter((c: Carta) => c.tags.includes('mass-land-denial') && m.estaLivre(c)).forEach((c: Carta) => lista.push([c, `destrói terrenos em massa, o que só cabe no Bracket 4`]));
  if (analise._tgt < 3) {
    analise.uniq.filter((c: Carta) => c.tags.includes('extra-turn') && m.estaLivre(c)).slice(analise.extraTurns.length >= 2 ? 0 : 99).forEach((c: Carta) => lista.push([c, `turnos extras em sequência sobem o deck para o Bracket 3`]));
    const tutores = analise.tutorCards.filter((c: Carta) => m.estaLivre(c) && !c.gc).sort((a: Carta, b: Carta) => (b.r || 1e6) - (a.r || 1e6));
    tutores.slice(0, Math.max(0, analise.tutors - 3)).forEach((c: Carta) => lista.push([c, `o deck tem ${analise.tutors} tutores; no Bracket ${analise._tgt} o comum é até 3`]));
  }
  return lista;
}

/** 0a) bracket alvo menor: sai o que o bracket não permite, entra carta da mesma função */
export function trocasDeBracketMenor(m: Montagem) {
  const analise = m.analise;
  for (const [c, why] of foraDoBracket(m)) {
    if (m.saem.has(c.name)) continue;
    const sub = m.substituta(c, (x: Carta) => !isLand(x) && (!isTutor(x) || analise._tgt >= 3)); if (!sub) continue;
    const opcoes = sub.k ? m.opcoesDaFuncao(sub.k) : m.opcoesDoTema;
    if (!m.aceitar({ goal: 'Nível de poder', out: c.name, inn: sub.add.c.name, whyOut: why, whyIn: `Cobre ${textoFuncao(sub.k)} sem passar do Bracket ${analise._tgt}${sub.add.c.usd ? `, por ${brlTxt(sub.add.c.usd)}` : ''}.`, alts: opcoes.filter(x => !m.entram.has(x.c.name) && x.c.name !== sub.add.c.name && m.cabe(x.c, c)).slice(0, 5).map(x => x.c.name), altsOut: [] as any[] })) continue;
    m.contarEntrada(sub.add.c); m.descontarCarta(c);
  }
}

/** 0b) bracket alvo maior: entram game changers das suas cores, até o limite do bracket */
export function trocasDeBracketMaior(m: Montagem) {
  const analise = m.analise;
  if (!(est.conc.br && analise._tgt > analise.bracket && analise._gcOk)) return;
  const quer = Math.min(analise._gcMax - m.gameChangers, analise._tgt >= 4 ? 4 : 3);
  const opcoes = rankAdds(analise, addPool(analise, (c: Carta) => c.gc && !isLand(c), 40));
  for (let i = 0; i < quer; i++) {
    const corte = m.escolherSobra() || m.escolherCorteComum(); if (!corte) break;
    const entra = opcoes.find(x => !m.entram.has(x.c.name) && m.cabe(x.c, corte.c)); if (!entra) break;
    const funcoes = roleNames(entra.c);
    if (!m.aceitar({ goal: 'Nível de poder', out: corte.c.name, inn: entra.c.name, whyOut: corte.why, whyIn: `É uma das "game changers" mais jogadas nas suas cores${funcoes.length ? ` (${listPt(funcoes.map(x => x.toLowerCase()))})` : ''}: o tipo de carta que leva o deck ao Bracket ${analise._tgt}.`, alts: opcoes.filter(x => !m.entram.has(x.c.name) && x.c.name !== entra.c.name && m.cabe(x.c, corte.c)).slice(0, 5).map(x => x.c.name), altsOut: [] as any[] })) break;
    m.descontarCorte(corte);
    m.contarEntrada(entra.c);
  }
}

/** 0c) preço: carta acima do teto por carta sai; se o deck passa do orçamento, as mais caras saem por outras da mesma função */
function trocasDePreco(m: Montagem) {
  const analise = m.analise;
  if (!(analise._capCard < Infinity || analise._capDeck < Infinity)) return;
  const caras = analise.uniq.filter((c: Carta) => (c.usd || 0) > 1 && m.estaLivre(c)).sort((a, b) => b.usd - a.usd);
  for (const c of caras) {
    if (m.saem.has(c.name)) continue;
    const acimaDoTeto = c.usd > analise._capCard; if (!acimaDoTeto && m.preco <= analise._capDeck) break;
    const sub = isLand(c) ? terraMaisBarata(m, c) : mesmaFuncaoMaisBarata(m, c);
    if (!sub) continue;
    const porque = acimaDoTeto ? `custa ${brlTxt(c.usd)}, acima do seu teto de ${brlTxt(analise._capCard)} por carta` : `é das mais caras do deck (${brlTxt(c.usd)}) e o deck está ${brlTxt(m.preco - analise._capDeck)} acima do orçamento de ${brlTxt(analise._capDeck)}`;
    if (!m.aceitar({ goal: 'Preço', out: c.name, inn: sub.add.c.name, whyOut: porque, whyIn: `Faz ${sub.k === 'lands' ? 'o papel de terreno' : 'o mesmo papel (' + textoFuncao(sub.k) + ')'} por ${brlTxt(sub.add.c.usd, 1)}, uma economia de ${brlTxt(c.usd - (sub.add.c.usd || 0))}.`, alts: sub.alts, altsOut: [] as any[] })) break;
    if (sub.k !== 'lands') { m.descontarCarta(c); m.contarEntrada(sub.add.c); }
  }
}

/** terreno que faz as mesmas cores por menos da metade do preço; sem ele, o básico da cor com menos fontes */
function terraMaisBarata(m: Montagem, c: Carta): Substituta | null {
  const analise = m.analise, cores = coresDe(c);
  const terras = rankAdds(analise, addPool(analise, (l: Carta) => isLand(l) && !/Basic/.test(l.t) && (l.usd || 0) < c.usd * 0.5 && [...cores].every(x => l.pm.includes(x)), 30)).filter(x => !m.entram.has(x.c.name));
  const porFalta = [...analise.ident].sort((a, b) => (analise.sources[a] - analise.colorNeed[a]) - (analise.sources[b] - analise.colorNeed[b]));
  const basico = porFalta.length ? C(BASICO_DA_COR[porFalta[0]]) : null;
  const add = terras.find(x => m.cabe(x.c, c)) || (basico ? { c: basico } : null);
  return add ? { add, k: 'lands', alts: terras.filter(x => x.c.name !== add.c.name).slice(0, 5).map(x => x.c.name) } : null;
}

/** carta da mesma função (ou do tema) por menos da metade do preço */
function mesmaFuncaoMaisBarata(m: Montagem, c: Carta): Substituta | null {
  for (const k of m.funcoesReais(c)) { const opcoes = m.opcoesDaFuncao(k).filter(x => !m.entram.has(x.c.name) && !isLand(x.c) && (x.c.usd || 0) < c.usd * 0.5 && m.cabe(x.c, c)); if (opcoes.length) return { add: opcoes[0], k, alts: opcoes.slice(1, 6).map(x => x.c.name) }; }
  const opcoes = m.opcoesDoTema.filter(x => !m.entram.has(x.c.name) && (x.c.usd || 0) < c.usd * 0.5 && m.cabe(x.c, c));
  return opcoes.length ? { add: opcoes[0], k: null, alts: opcoes.slice(1, 6).map(x => x.c.name) } : null;
}

/** 1b) triangulação (20/11/2026): falta × sobra, pela efetividade de cada carta em cada função; o par de maior ganho vira troca */
function trocasDaTriangulacao(m: Montagem) {
  const analise = m.analise;
  const terraQueSai = () => {
    // 18/12: conta.lands só anda depois da triangulação; contar pelas trocas já aceitas (Cloud ia de 33 para 28, com mínimo 29)
    if (!m.faixaTerra || terrenosDaMontagem(m) - 1 < m.faixaTerra.lo) return null;
    // T73: no plano landfall, terreno que dispara o landfall de novo (Boros Garrison devolve um terreno para jogar outra vez) não sai primeiro
    const landfall = !est.semBanco && (analise.plano?.mistura || []).some((p: any) => p.k === 'landfall');
    const servePlano = (c: Carta) => landfall && (terrenoNoCampo(c.name)?.n || 0) > 0;
    const viradas = analise.uniq.filter((c: Carta) => ehTerraVirada(c) && !servePlano(c) && !m.saem.has(c.name) && !m.travadas.has(c.name));
    const sobraDa = (x: string) => (x in analise.sources ? analise.sources[x] - analise.colorNeed[x] : -99);
    const basicos = analise.uniq.filter((c: Carta) => ehBasico(c) && !m.saem.has(c.name)).sort((a, b) => sobraDa(coresDe(b)[0]) - sobraDa(coresDe(a)[0]));
    return viradas[0] || basicos[0] || null;
  };
  // T60: a triangulação respeita a mesma regra de "não sai" das outras trocas (tutor, combo, game changer dentro do limite, função no mínimo)
  const fica = new Set(m.cortes.filter(x => x.s <= -20).map(x => x.c.name));
  const aceita = (b: Dic) => { const t = textoTri(analise, b); return m.aceitar({ goal: t.goal, out: b.sai.name, inn: b.entra.name, whyOut: t.whyOut, whyIn: t.whyIn, alts: b.alts, altsOut: b.altsOut, ganho: b.g }); };
  const pares = triangula(analise, { max: 10, usedOut: m.saem, usedIn: m.entram, LOCK: m.travadas, fica, cabe: (entra: Carta, sai: Carta | null) => m.cabe(entra, sai), terraQueSai, aceita });
  for (const b of pares) { m.descontarSaida(b.sai); m.contarEntrada(b.entra); }
  analise._tri = pares.length;
}

/** 2) cores com poucas fontes: um básico da cor que sobra sai, um terreno que faz a cor que falta entra */
function trocasDeCores(m: Montagem) {
  const analise = m.analise, ident = [...analise.ident], fontes = Object.assign({}, analise.sources);
  if (ident.length < 2) return;
  const faltando = ident.filter(x => analise.pips[x] >= 1 && fontes[x] < analise.colorNeed[x]).sort((a, b) => (fontes[a] - analise.colorNeed[a]) - (fontes[b] - analise.colorNeed[b]));
  const sobraDa = (x: string) => (x in fontes ? fontes[x] - analise.colorNeed[x] : -99);
  for (const x of faltando) {
    const quantas = Math.min(3, analise.colorNeed[x] - fontes[x]);
    // @ts-ignore T43 (c): TAPPED_RX devolve booleano: ordena terreno desvirado primeiro
    const terras = rankAdds(analise, addPool(analise, c => isLand(c) && !/Basic/.test(c.t) && c.pm.includes(x) && coresDe(c).length >= 2, 40)).sort((a, b) => (TAPPED_RX(a.c) - TAPPED_RX(b.c)) || a.s - b.s);
    for (let i = 0; i < quantas; i++) {
      const entra = terras.find(l => !m.entram.has(l.c.name) && m.cabe(l.c, null)); if (!entra) break;
      const basicos = analise.uniq.filter((c: Carta) => ehBasico(c) && !m.saem.has(c.name) && !c.pm.includes(x)).sort((a, b) => sobraDa(coresDe(b)[0]) - sobraDa(coresDe(a)[0]));
      const viradas = analise.uniq.filter((c: Carta) => ehTerraVirada(c) && !c.pm.includes(x) && !m.saem.has(c.name));
      const sai = basicos[0] || viradas[0]; if (!sai) break;
      const alts = terras.filter(l => !m.entram.has(l.c.name) && l.c.name !== entra.c.name).slice(0, 5).map(l => l.c.name);
      if (!m.aceitar({ goal: 'Base de mana', out: sai.name, inn: entra.c.name, whyOut: /Basic/.test(sai.t) ? `é um básico de uma cor que já tem fontes de sobra` : 'entra virado e não faz a cor que falta', whyIn: `${COLORNAME[x]}: ${fontes[x]} fontes para ${analise.pips[x].toFixed(0)} símbolos; o recomendado é ${analise.colorNeed[x]}. Este terreno faz ${COLORNAME[x].toLowerCase()} e mais uma cor${TAPPED_RX(entra.c) ? '' : ', sem entrar virado'}.`, alts, altsOut: [] as any[] })) break;
      fontes[x]++; // conta a troca para não pedir a mesma cor de novo
    }
  }
}

/** terrenos que faltam a partir dos quais as trocas de terreno passam à frente da triangulação */
const FALTA_TERRENO_PRIMEIRO = 5;
/** a partir de quantos terrenos faltando o terreno toma a vaga de troca fraca da triangulação */
const FALTA_TERRENO_TROCA_FRACA = 2;
/** trocas da triangulação que o terreno não toma: proteção e plano do deck */
const OBJETIVOS_QUE_FICAM = new Set(['Proteção', 'Contramágica', 'Cartas do tema', 'Sinergia com o tema', 'Plano do comandante']);

/** 1c) faltando terreno, a carta que entrou pela troca mais fraca da triangulação dá lugar a um terreno (a que sai continua saindo) */
function terrenoNaTrocaFraca(m: Montagem) {
  const analise = m.analise, faixa = m.faixaTerra;
  // a falta conta os terrenos que a montagem já põe: a conta.lands não sobe quando um terreno entra pela triangulação ou
  // pelo teste, nem pelo de duas faces (Hakbal: o terreno tomou a vaga do Urza's Incubator com terrenos que já entravam)
  const falta = faixa ? faixa.lo - terrenosDaMontagem(m) : 0;
  if (!faixa || falta < FALTA_TERRENO_TROCA_FRACA) return;
  const quantas = Math.min(3, Math.ceil(falta));
  const terras = rankAdds(analise, addPool(analise, (c: Carta) => isLand(c) && !/Basic/.test(c.t) && !TAPPED_RX(c) && (analise.ident.size < 2 ? true : coresDe(c).length >= 2), 40));
  const textoTerra = () => `O deck tem ${fmt(faixa.have)} terrenos e a curva pede ${faixa.lo}–${faixa.hi}. Com menos que isso a mão inicial trava com frequência.`;
  // a carta que entra e é do tema do comandante fica, mesmo numa troca de Ramp (Go-Shintai: Trace of Abundance e Fable
  // são encantamentos num deck de encantamentos; o terreno no lugar deles derrubou o deck de +4,0 para +2,0)
  // tribo: a criatura do tipo do comandante e o redutor de custo do tipo também são tema (Hakbal: Sea Scryer e Urza's Incubator);
  // e qualquer peso que o plano do deck dá à carta (valorPlano.peca > 0: Go-Shintai e Anikthea perdiam Trace of Abundance,
  // Starfield Mystic e Hardlight Containment, porque o tema de encantamentos vem do plano pelo banco, não do texto do comandante)
  const cmdTh = analise.cmdThemes, tribos = tribosDe(analise);
  const doTema = (c: Carta) => [...themesOf(c, cmdTh)].some(t => cmdTh.has(t)) || ehDaTribo(c, tribos) || ehRedutorDaTribo(c, tribos) || valorPlano(analise, c).peca > 0;
  for (let n = 0; n < quantas; n++) {
    const fraca = m.trocas
      .map((t, i) => ({ t, i, entra: C(t.inn) as Carta, sai: C(t.out) as Carta }))
      .filter(x => x.t.ganho != null && x.entra && x.sai && !isLand(x.entra) && !isLand(x.sai) && !OBJETIVOS_QUE_FICAM.has(x.t.goal) && !doTema(x.entra)
        && m.funcoesReais(x.entra).every(k => m.conta[k] - 1 >= m.faixaDe(k)!.lo))
      .sort((a, b) => (a.t.ganho as number) - (b.t.ganho as number))[0];
    if (!fraca) break;
    const terra = terras.find(l => !m.entram.has(l.c.name) && m.cabe(l.c, fraca.sai)); if (!terra) break;
    m.trocarEntrada(fraca.i, terra.c, { goal: 'Terrenos', whyIn: textoTerra(), ganho: undefined, alts: terras.filter(l => !m.entram.has(l.c.name) && l.c.name !== terra.c.name).slice(0, 5).map(l => l.c.name) });
    m.descontarCarta(fraca.entra); m.conta.lands++;
  }
}
/** terrenos do deck depois das trocas já aceitas: terreno que entra soma 1, o de duas faces (mágica // terreno) soma ½,
 *  como na faixa (Hakbal: Deeproot Pilgrimage → Beyeen Veil // Beyeen Coast já entrava pela triangulação) */
const pesoTerreno = (c: Carta | null | undefined) => (!c ? 0 : isLand(c) ? 1 : isMdfcLand(c) ? 0.5 : 0);
function terrenosDaMontagem(m: Montagem) {
  return m.faixaTerra!.have + m.trocas.reduce((n, t) => n + pesoTerreno(C(t.inn)) - pesoTerreno(C(t.out)), 0);
}
/** o banco diz que a carta barateia criaturas do tipo escolhido ou de uma das tribos do deck (Urza's Incubator, Herald's Horn) */
function ehRedutorDaTribo(c: Carta, tribos: string[]) {
  if (!tribos.length || est.semBanco) return false;
  const perfil = perfilBanco(c.name), afeta = perfil && !perfil.falta && perfil.reduz ? perfil.reduz.afeta as any : null;
  if (!afeta) return false;
  const sub: string[] = Array.isArray(afeta.sub) ? afeta.sub : afeta.sub ? [afeta.sub] : [];
  return sub.some(x => x === 'escolhido' || tribos.includes(x));
}
function faltaMuitoTerreno(m: Montagem) { const faixa = m.faixaTerra; return !!faixa && faixa.lo - m.conta.lands >= FALTA_TERRENO_PRIMEIRO; }

/** 3b) terrenos de menos */
function trocasDeTerrenos(m: Montagem) {
  const analise = m.analise, faixa = m.faixaTerra;
  if (!faixa || m.conta.lands >= faixa.lo) return;
  const quantas = Math.min(3, Math.ceil(faixa.lo - faixa.have));
  const terras = rankAdds(analise, addPool(analise, (c: Carta) => isLand(c) && !/Basic/.test(c.t) && !TAPPED_RX(c) && (analise.ident.size < 2 ? true : coresDe(c).length >= 2), 40));
  // terreno é genérico: carta guardada não sai por ele, a não ser que cada função guardada dela (ramp, compra) esteja acima
  // do máximo da faixa: aí o deck tem dessa função de sobra e falta terreno (peça do plano continua guardada)
  const sobraTudo = (c: Carta) => { const k = Object.keys(papeisGuardados(analise, c)); return !k.includes('plano') && k.every(f => { const r = m.faixaDe(f); return !!r && m.conta[f] > r.hi; }); };
  // piso da faixa (como na triangulação): o terreno não tira a carta que deixaria uma função abaixo do mínimo
  // (Baylen: depois da triangulação a proteção estava em 3, e o Grand Crescendo saía por Opal Palace)
  // T77: Mox já conta como terreno na conta (Sisay: Mox Diamond saía por Hallowed Fountain)
  const guardada = (c: Carta) => ocupaTerreno(c) || (!podeSairPor(analise, c, null) && !sobraTudo(c)) || !m.podeSair(c);
  // compra/ramp de sobra criada pelas próprias trocas: o terreno toma o lugar de uma carta que entrou, não de uma peça do deck
  // (Clavileño: a triangulação levou a compra de 11 para 15+ e o terreno tirava o Skullclamp)
  const liberadaPelaSobra = (c: Carta) => !podeSairPor(analise, c, null) && sobraTudo(c);
  const saidaLivre = (c: Carta) => podeSairPor(analise, c, null) || sobraTudo(c);
  const entradaQueSobra = (funcoes: string[]) => m.trocas
    .map((t, i) => ({ t, i, c: C(t.inn) as Carta, sai: C(t.out) as Carta }))
    .filter(x => x.c && x.sai && x.t.goal !== 'Terrenos' && !isLand(x.c) && !isLand(x.sai) && saidaLivre(x.sai)
      && funcoes.some(f => m.funcoesReais(x.c).includes(f)) && m.funcoesReais(x.c).every(k => m.conta[k] - 1 >= m.faixaDe(k)!.lo))
    .sort((a, b) => Math.min(...funcoes.map(f => efetividade(analise, a.c).v[f] ?? 9)) - Math.min(...funcoes.map(f => efetividade(analise, b.c).v[f] ?? 9)))[0];
  const textoTerra = () => `O deck tem ${fmt(faixa.have)} terrenos e a curva pede ${faixa.lo}–${faixa.hi}. Com menos que isso a mão inicial trava com frequência.`;
  for (let i = 0; i < quantas; i++) {
    const corte = m.proximoCorte(guardada); if (!corte) break;
    if (liberadaPelaSobra(corte.c)) {
      const funcoes = Object.keys(papeisGuardados(analise, corte.c));
      const alvo = entradaQueSobra(funcoes); const terra = alvo && terras.find(l => !m.entram.has(l.c.name) && m.cabe(l.c, alvo.sai));
      if (alvo && terra) {
        m.trocarEntrada(alvo.i, terra.c, { goal: 'Terrenos', whyIn: textoTerra(), alts: terras.filter(l => !m.entram.has(l.c.name)).slice(0, 5).map(l => l.c.name) });
        m.descontarCarta(alvo.c); m.conta.lands++;
        continue;
      }
    }
    // a última candidata (sem alternativa de corte) não sai por terreno: melhor um terreno a menos que cortar peça do deck
    // (Hakbal: depois do Deeproot Waters só sobrava o Kindred Discovery)
    if (!m.outrosCortes(guardada).some(n => n !== corte.c.name)) break;
    const entra = terras.find(l => !m.entram.has(l.c.name) && m.cabe(l.c, corte.c)); if (!entra) break;
    const aceita = m.aceitar({ goal: 'Terrenos', out: corte.c.name, inn: entra.c.name, whyOut: whyCut(analise, corte.c), whyIn: textoTerra(), alts: terras.filter(l => !m.entram.has(l.c.name) && l.c.name !== entra.c.name).slice(0, 5).map(l => l.c.name), altsOut: m.outrosCortes(guardada).filter(n => n !== corte.c.name).slice(0, 4) });
    if (!aceita) break;
    m.descontarSaida(corte.c); m.conta.lands++;   // a próxima volta vê a função e os terrenos já com esta troca
  }
}
