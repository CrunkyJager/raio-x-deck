// src/analise/analisa.ts — T61: analyze(): a lista colada vira a análise (funções, temas, curva, bracket, problemas). Saiu do analise.ts sem mudar o código.
import type { Carta, Analise, Dic } from './tipos';
import { C, ANY_NUMBER, parseList, canBeCommander, guessCommanders, THEMES, themesOf, subtypes, ROLES, rolesOf, fmtD, isLand, isMdfcLand, fmt, isTutor, COLORNAME, COLORADJ } from './cartas';
import { planoDe, TERR_EDH, terrenosFormula } from './efeitos';
import { perfilBanco } from './banco';
import { est } from './estado';

export function analyze(text: string, forcedCmd?: string[] | null): Analise {
  const p = parseList(text);
  if (!p.cards.length) return { empty: true, unknown: p.unknown } as unknown as Analise;   // a tela olha A.empty antes de tudo
  const cmds = forcedCmd && forcedCmd.length ? forcedCmd : guessCommanders(p);
  const deck = p.cards.slice();
  // o comandante pode ou não estar na lista: tiramos uma cópia
  for (const c of cmds) { const i = deck.indexOf(c); if (i >= 0) deck.splice(i, 1); }
  const cmdCards = cmds.map(C) as Carta[];
  const ident = new Set(cmdCards.map(c => c.ci).join('').split('').filter(Boolean));
  const cards = deck.map(C) as Carta[];
  const uniq = [...new Set(deck)].map(C) as Carta[];
  const A = { cmds: cmdCards, ident, cards, uniq, unknown: p.unknown, total: deck.length + cmds.length, issues: [] as any[] } as Analise;   // o resto entra logo abaixo

  // regras
  const counts: Dic<number> = {}; deck.forEach(n => (counts[n] = (counts[n] || 0) + 1));
  A.dupes = Object.entries(counts).filter(([n, q]) => q > 1 && !/Basic Land/.test(C(n)!.t) && !ANY_NUMBER.test(C(n)!.o)).map(([n, q]) => [n, q]);
  A.offColor = uniq.filter(c => c.ci.split('').some(x => x && !ident.has(x)));
  A.banned = uniq.concat(cmdCards).filter(c => c.ban);
  A.legendCandidates = ([...new Set(p.cards)].map(C) as Carta[]).filter(canBeCommander).map(c => c.name);

  // funções e curva
  const nonland = cards.filter(c => !isLand(c));
  A.lands = cards.filter(isLand).length; A.mdfc = cards.filter(isMdfcLand).length;
  A.avgMV = nonland.length ? nonland.reduce((s, c) => s + c.v, 0) / nonland.length : 0;
  A.curve = Array(8).fill(0); nonland.forEach(c => A.curve[Math.min(7, Math.floor(c.v))]++);
  A.byRole = Object.fromEntries(ROLES.map(r => [r.k, []]));
  for (const c of cards) for (const r of rolesOf(c)) (A.byRole as Dic<any[]>)[r].push(c.name);   // nomes primeiro; viram [nome, qtd] na linha de baixo
  for (const r of ROLES) A.byRole[r.k] = [...new Set<string>(A.byRole[r.k] as any[])].map(n => [n, counts[n] || 1]);
  const cnt = (k: string) => A.byRole[k].reduce((s, [, q]) => s + q, 0);
  A.cheapRamp = cards.filter(c => !isLand(c) && c.v <= 2 && rolesOf(c).has('ramp')).length;
  A.terrF = terrenosFormula(cards, cmdCards);
  A.recLands = Math.max(30, Math.min(42, Math.round(A.terrF.ajust)));
  A.recEdh = Math.max(30, Math.min(42, Math.round(A.terrF.edh)));
  A.recPura = Math.max(30, Math.min(42, Math.round(A.terrF.pura)));
  const blue = ident.has('U');
  A.refs = [
    { k: 'lands', n: 'Terrenos', have: A.lands + A.mdfc * 0.5, lo: A.recLands - 1, hi: A.recLands + 2, why: `Pela fórmula do Frank Karsten (custo médio ${A.avgMV.toFixed(2).replace('.', ',')}, ${A.terrF.barato} cartas de compra ou ramp de custo até 2): ${fmtD(A.terrF.pura)} pura, ${fmtD(A.terrF.ajust)} com os ajustes. Para comparar, os decks médios do EDHREC com esse custo médio jogam ${fmtD(A.terrF.edh)} (${String(TERR_EDH.a).replace('.', ',')} + ${String(TERR_EDH.b).replace('.', ',')} × custo médio). A conta está em Mana e curva. Terreno de menos trava a mão; demais faz faltar ação no fim do jogo.` },
    { k: 'ramp', n: 'Ramp', have: cnt('ramp'), lo: 10, hi: 15, why: 'Mana extra cedo põe você um turno à frente da mesa. Ramp de 2 manas vale mais que o de 4.' },
    { k: 'draw', n: 'Compra de cartas', have: cnt('draw'), lo: 10, hi: 16, why: 'Em mesa de 4 jogadores, quem fica sem cartas na mão perde. Prefira fontes que compram mais de uma vez.' },
    { k: 'removal', n: 'Remoção pontual', have: cnt('removal'), lo: 8, hi: 12, why: 'Responde ao comandante dos outros e às peças que viram o jogo. Instantâneas e baratas valem mais.' },
    { k: 'wipe', n: 'Limpa-mesa', have: cnt('wipe'), lo: 2, hi: 4, why: 'Salva você quando alguém dispara na frente. Deck de criaturas usa menos; deck de controle usa mais.' },
    { k: 'protect', n: 'Proteção', have: cnt('protect'), lo: 3, hi: 8, why: 'Segura o plano quando a mesa tenta remover sua peça principal. Importa mais quanto mais o deck depende de uma criatura.' },
  ];
  A.plano = null; // precisa de cmdThemes: preenchido mais abaixo
  if (blue) A.refs.push({ k: 'counter', n: 'Contramágica', have: cnt('counter'), lo: 2, hi: 8, why: 'Com azul, guardar mana para anular a jogada que ganharia o jogo é a melhor interação.' });

  // cores
  const pips: Dic<number> = {}; for (const x of ident) pips[x] = 0;
  for (const c of nonland) (c.m.split(' // ')[0].match(/\{[^}]+\}/g) || []).forEach(s => { const parts = s.slice(1, -1).split('/'); const cols = parts.filter(x => /[WUBRG]/.test(x)); cols.forEach(x => { if (x in pips) pips[x] += 1 / cols.length; }); });
  const sources: Dic = {}; for (const x of ident) sources[x] = 0;
  let tapped = 0;
  for (const c of cards) {
    const mana = isLand(c) || c.tags.includes('mana-rock') || c.tags.includes('mana-dork');
    if (!mana) continue;
    const any = /any color|one mana of any color|in your commander's color identity/.test(c.o);
    for (const x of ident) if (any || c.pm.includes(x)) sources[x]++;
    if (isLand(c) && /enters tapped\./.test(c.o) && !/unless|you may pay|If you don't/.test(c.o)) tapped++;
  }
  A.pips = pips; A.sources = sources; A.tapped = tapped;
  const totalPips = Object.values(pips).reduce((a, b) => a + b, 0) || 1;
  A.colorNeed = Object.fromEntries([...ident].map(x => { const share = pips[x] / totalPips; return [x, share >= 0.3 ? 16 : share >= 0.12 ? 12 : 8]; }));

  // temas e plano
  const cmdThemes = new Set<string>(); cmdCards.forEach(c => themesOf(c).forEach(t => cmdThemes.add(t)));
  A.cmdThemes = cmdThemes;
  const themeCount: Dic<string[]> = Object.fromEntries(THEMES.map(t => [t.k, []]));
  for (const c of uniq) if (!isLand(c)) for (const t of themesOf(c, cmdThemes)) themeCount[t].push(c.name);
  // tribo
  const tribe: Dic = {}; cards.filter(c => /Creature/.test(c.t)).forEach(c => subtypes(c).forEach(s => (tribe[s] = (tribe[s] || 0) + 1)));
  const topTribe = Object.entries(tribe).sort((a, b) => b[1] - a[1])[0];
  A.tribe = topTribe && topTribe[1] >= 10 ? topTribe : null;
  // @ts-ignore T43 (c): ordena por booleano (true - false), de propósito
  A.themes = THEMES.map(t => ({ ...t, cards: themeCount[t.k], cmd: cmdThemes.has(t.k) })).filter(t => t.cards.length >= 6 || t.cmd).sort((a, b) => (b.cmd - a.cmd) || b.cards.length - a.cards.length);
  // plano do comandante: deck de voltron troca parte da remoção por proteção (guias pedem 8–12 proteções)
  A.plano = planoDe(A);
  if (A.plano.voltron) {
    const rp = A.refs.find(r => r.k === 'protect'); if (rp) Object.assign(rp, { lo: 7, hi: 14, why: `${A.plano.nome} carrega o deck: uma remoção nele leva junto as auras e equipamentos. Deck de voltron costuma ter 8–12 proteções.` });
    const rr = A.refs.find(r => r.k === 'removal'); if (rr) Object.assign(rr, { lo: 5, hi: 10, why: 'Deck que vence atacando com o comandante usa um pouco menos de remoção e mais proteção; prefira as baratas e instantâneas.' });
  }
  // teste (19/11/2026): faixas das funções pelas metas do Montar (decks médios do EDHREC) em vez das fixas
  const metas = est.metasDoMontar();
  if (metas) {
    const on = new Set(A.themes.filter(t => t.cmd).map(t => t.k)); if (A.tribe) on.add('tribe');
    const M = metas(on, ident, { alvo: { br: '', teto: '', tetoCarta: '' } }, A.tribe ? A.tribe![0] : null);
    for (const r of A.refs) if (M[r.k] && M[r.k].alvo != null) { const larg = r.hi - r.lo; r.lo = M[r.k].alvo; r.hi = M[r.k].alvo + larg; r.why += ` (meta pelos ${M[r.k].conta})`; }
  }
  // dependência do comandante
  const supportsCmd = (c: Carta) => [...themesOf(c, cmdThemes)].some(t => cmdThemes.has(t)) || (A.tribe && cmdCards.some(k => subtypes(k).includes(A.tribe![0])) && (subtypes(c).includes(A.tribe![0]) || (!est.semBanco && !!perfilBanco(c.name)?.triboQualquer)));   // T60: Coat of Arms também puxa para a tribo
  const singleTarget = (c: Carta) => /Aura/.test(c.t) && /Enchant creature/.test(c.o) || /Equipment/.test(c.t);
  A.cmdSupport = uniq.filter(c => !isLand(c) && supportsCmd(c)).map(c => c.name);
  A.voltronCards = uniq.filter(singleTarget).map(c => c.name);
  A.standalone = uniq.filter(c => !isLand(c) && !supportsCmd(c) && (rolesOf(c).size || themesOf(c, cmdThemes).size)).map(c => c.name);
  A.bodyOnly = uniq.filter(c => !isLand(c) && [...rolesOf(c)].every(k => k === 'body') && rolesOf(c).size && !themesOf(c, cmdThemes).size).map(c => c.name);
  A.noRole = uniq.filter(c => !isLand(c) && !rolesOf(c).size && !themesOf(c, cmdThemes).size && !(A.tribe && subtypes(c).includes(A.tribe![0]))).map(c => c.name);

  // nível de poder
  A.gc = uniq.filter(c => c.gc).map(c => c.name).concat(cmdCards.filter(c => c.gc).map(c => c.name));
  A.tutorCards = uniq.filter(isTutor); A.tutors = A.tutorCards.length;
  A.extraTurns = uniq.filter(c => c.tags.includes('extra-turn')).map(c => c.name);
  A.mld = uniq.filter(c => c.tags.includes('mass-land-denial')).map(c => c.name);
  let br = 2, why: string[] = [];
  if (A.gc.length) { br = 3; why.push(`${A.gc.length} carta(s) da lista de "game changers"`); }
  if (A.gc.length > 3) { br = 4; }
  if (A.mld.length) { br = 4; why.push('destruição de terrenos em massa'); }
  if (A.extraTurns.length >= 2) { br = Math.max(br, 3); why.push(`${A.extraTurns.length} cartas de turno extra`); }
  if (A.tutors >= 4) { br = Math.max(br, 3); why.push(`${A.tutors} tutores`); }
  if (br === 2 && A.avgMV < 2.6 && cnt('ramp') >= 12 && A.tutors >= 2) { br = 3; why.push('curva baixa com muito ramp'); }
  A.bracket = br; A.bracketWhy = why;

  // preço e popularidade
  A.price = cards.concat(cmdCards).reduce((s, c) => s + (c.usd || 0), 0);
  A.pricey = uniq.concat(cmdCards).filter(c => c.usd >= 15).sort((a, b) => b.usd - a.usd).slice(0, 6);
  A.obscure = uniq.filter(c => !isLand(c) && (!c.r || c.r > 12000)).map(c => c.name);

  // problemas e prioridades
  const I = A.issues;
  if (A.total !== 100) I.push({ sev: 3, area: 'Regras', t: `O deck tem ${A.total} cartas contando o comandante; Commander pede exatamente 100.` });
  if (A.dupes.length) I.push({ sev: 3, area: 'Regras', t: `Cartas repetidas (só pode 1 de cada, fora terrenos básicos): ${A.dupes.map(([n, q]: [string, number]) => `${n} ×${q}`).join(', ')}.` });
  if (A.offColor.length) I.push({ sev: 3, area: 'Regras', t: `Fora da identidade de cor do comandante: ${A.offColor.map((c: Carta) => c.name).join(', ')}.` });
  if (A.banned.length) I.push({ sev: 3, area: 'Regras', t: `Banida no Commander: ${A.banned.map((c: Carta) => c.name).join(', ')}.` });
  for (const r of A.refs) {
    if (r.have < r.lo) I.push({ sev: r.have < r.lo - 3 ? 2 : 1, area: 'Funções', t: `${r.n}: ${fmt(r.have)} (o normal é ${r.lo}–${r.hi}). ${r.why}`, role: r.k, gap: r.lo - r.have });
    else if (r.have > r.hi && r.k === 'lands') I.push({ sev: 1, area: 'Funções', t: `Terrenos: ${fmt(r.have)}, acima do necessário para a sua curva (${r.lo}–${r.hi}). O excedente pode virar ação: veja a aba Trocas.` });
    else if (r.have > r.hi) I.push({ sev: 1, area: 'Funções', t: `${r.n}: ${fmt(r.have)}, acima da faixa comum (${r.lo}–${r.hi}). As que sobram podem pagar as funções que faltam: veja a aba Trocas.` });
  }
  if (A.avgMV > 3.6) I.push({ sev: A.avgMV > 4 ? 2 : 1, area: 'Curva', t: `Custo médio ${A.avgMV.toFixed(2)} é alto. Você vai passar os primeiros turnos sem jogar nada se não tiver ramp de sobra.` });
  for (const x of ident) if (A.pips[x] >= 1 && A.sources[x] < A.colorNeed[x]) I.push({ sev: A.sources[x] < A.colorNeed[x] - 4 ? 2 : 1, area: 'Cores', t: `${COLORNAME[x]}: ${A.sources[x]} fontes de mana para ${A.pips[x].toFixed(0)} símbolos ${COLORADJ[x]} nas cartas. Recomendado: ${A.colorNeed[x]} ou mais.` });
  if (A.tapped > 6) I.push({ sev: 1, area: 'Cores', t: `${A.tapped} terrenos sempre entram virados. Cada um atrasa uma jogada; acima de 6 começa a pesar.` });
  if (A.noRole.length > 8) I.push({ sev: 1, area: 'Foco', t: `${A.noRole.length} cartas não têm função clara nem conversam com os temas do deck. São as primeiras candidatas a corte.` });
  if (A.voltronCards.length >= 15 && cnt('protect') < 6) I.push({ sev: 2, area: 'Foco', t: `${A.voltronCards.length} auras e equipamentos com só ${cnt('protect')} proteções: uma remoção na criatura certa leva várias cartas junto.` });
  I.sort((a, b) => b.sev - a.sev || (b.gap || 0) - (a.gap || 0));
  A.verdict = I.some(i => i.sev === 3) ? { k: 'bad', t: 'O deck tem problemas de regra para resolver antes de jogar.' } : I.filter(i => i.sev >= 2).length >= 2 ? { k: 'warn', t: 'O deck tem buracos importantes. Comece pelas prioridades abaixo.' } : I.length ? { k: 'ok', t: 'O deck é sólido, com ajustes finos para fazer.' } : { k: 'good', t: 'O deck está bem montado nos pontos que dá para medir pela lista.' };
  return A;
}
