// src/analise/analisa.ts — analisar(): a lista colada vira a análise (funções, temas, curva, bracket, problemas).
// T61 parte 2: a função de 133 linhas virou uma etapa por função, na mesma ordem (os campos da análise entram na mesma ordem de antes).
import type { Carta, Analise, Dic, Ref, Problema } from './tipos';
import { C, ANY_NUMBER, parseList, canBeCommander, guessCommanders, THEMES, themesOf, subtypes, ROLES, rolesOf, fmtD, isLand, isMdfcLand, fmt, isTutor, COLORNAME, COLORADJ, tribosDe, ehDaTribo } from './cartas';
import { planoDe, TERR_EDH, terrenosFormula, valorPlano } from './efeitos';
import { perfilBanco, cmdAnima, montagemPermite, montagemSemMaximo } from './banco';
import { comandanteBanco, filtros } from './planos-banco';
import { est } from './estado';
import { planoPorK } from './planos';
import { ajustarRampCompra } from './faixas';

/** ideia: o texto que a pessoa escreveu em "A ideia do deck" (T28: se nomeia um plano, o plano é esse) */
export function analisar(texto: string, comandantesForcados?: string[] | null, ideia?: string): Analise {
  const lista = parseList(texto);
  if (!lista.cards.length) return { empty: true, unknown: lista.unknown } as unknown as Analise;   // a tela olha A.empty antes de tudo
  const nomesCmd = comandantesForcados && comandantesForcados.length ? comandantesForcados : guessCommanders(lista);
  const deck = lista.cards.slice();
  // o comandante pode ou não estar na lista: tiramos uma cópia
  for (const nome of nomesCmd) { const i = deck.indexOf(nome); if (i >= 0) deck.splice(i, 1); }
  const comandantes = nomesCmd.map(C) as Carta[];
  const ident = new Set(comandantes.map(c => c.ci).join('').split('').filter(Boolean));
  const cartas = deck.map(C) as Carta[];
  const unicas = [...new Set(deck)].map(C) as Carta[];
  const analise = { cmds: comandantes, ident, cards: cartas, uniq: unicas, unknown: lista.unknown, total: deck.length + nomesCmd.length, issues: [] as Problema[], ideia: ideia || '' } as Analise;   // o resto entra nas etapas abaixo
  const copias: Dic<number> = {}; deck.forEach(n => (copias[n] = (copias[n] || 0) + 1));

  lerRegras(analise, lista.cards, copias);
  medirFuncoesECurva(analise, copias);
  contarCores(analise);
  lerTemasEPlano(analise);
  aplicarMetasDoMontar(analise);
  medirDependencia(analise);
  medirBracket(analise);
  medirPreco(analise);
  listarProblemas(analise);
  analise.verdict = darVeredito(analise.issues);
  return analise;
}

/** quantas cartas do deck fazem a função k (contando cópias) */
/** Quantas cartas (com cópias) o deck tem na função k (ramp, draw, removal…). Usado aqui e nas trocas. */
export const contarFuncao = (analise: Analise, k: string) => (analise.byRole[k] || []).reduce((s, [, q]) => s + q, 0);
const semTerreno = (analise: Analise) => analise.cards.filter(c => !isLand(c));
const limitarTerrenos = (n: number) => Math.max(30, Math.min(42, Math.round(n)));

/** regras do Commander: repetidas, fora da cor, banidas; e quem da lista pode ser comandante */
function lerRegras(analise: Analise, nomesColados: string[], copias: Dic<number>) {
  analise.dupes = Object.entries(copias).filter(([n, q]) => q > 1 && !/Basic Land/.test(C(n)!.t) && !ANY_NUMBER.test(C(n)!.o)).map(([n, q]) => [n, q]);
  // T78: Rulebreaker (banco `montagem`) deixa entrar carta fora da identidade (The Unluckiest Planeswalker: Auras e básicos)
  const nomesCmd = analise.cmds.map(c => c.name), extra = new Set<string>();
  const permite = (c: Carta) => !est.semBanco && montagemPermite(nomesCmd, c.name, /Basic Land/.test(c.t), isLand(c), c.ci, analise.ident, extra);
  analise.offColor = analise.uniq.filter(c => c.ci.split('').some(x => x && !analise.ident.has(x)) && !permite(c));
  analise.banned = analise.uniq.concat(analise.cmds).filter(c => c.ban);
  analise.legendCandidates = ([...new Set(nomesColados)].map(C) as Carta[]).filter(canBeCommander).map(c => c.name);
}

/** terrenos, curva, cartas por função e as faixas recomendadas (refs) */
function medirFuncoesECurva(analise: Analise, copias: Dic<number>) {
  const cartas = analise.cards, naoTerrenos = semTerreno(analise);
  analise.lands = cartas.filter(isLand).length; analise.mdfc = cartas.filter(isMdfcLand).length;
  analise.avgMV = naoTerrenos.length ? naoTerrenos.reduce((s, c) => s + c.v, 0) / naoTerrenos.length : 0;
  analise.curve = Array(8).fill(0); naoTerrenos.forEach(c => analise.curve[Math.min(7, Math.floor(c.v))]++);
  analise.byRole = Object.fromEntries(ROLES.map(r => [r.k, []]));
  for (const c of cartas) for (const r of rolesOf(c)) (analise.byRole as Dic<any[]>)[r].push(c.name);   // nomes primeiro; viram [nome, qtd] na linha de baixo
  for (const r of ROLES) analise.byRole[r.k] = [...new Set<string>(analise.byRole[r.k] as any[])].map(n => [n, copias[n] || 1]);
  analise.cheapRamp = cartas.filter(c => !isLand(c) && c.v <= 2 && rolesOf(c).has('ramp')).length;
  analise.terrF = terrenosFormula(cartas, analise.cmds);
  analise.recLands = limitarTerrenos(analise.terrF.ajust);
  analise.recEdh = limitarTerrenos(analise.terrF.edh);
  analise.recPura = limitarTerrenos(analise.terrF.pura);
  analise.refs = montarFaixas(analise);
  analise.plano = null; // precisa dos temas do comandante: preenchido em lerTemasEPlano
}

/** faixa recomendada de cada função; com azul entra a contramágica */
function montarFaixas(analise: Analise): Ref[] {
  const faixas: Ref[] = [
    { k: 'lands', n: 'Terrenos', have: analise.lands + analise.mdfc * 0.5, lo: analise.recLands - 1, hi: analise.recLands + 2, why: `Pela fórmula do Frank Karsten (custo médio ${analise.avgMV.toFixed(2).replace('.', ',')}, ${analise.terrF.barato} cartas de compra ou ramp de custo até 2): ${fmtD(analise.terrF.pura)} pura, ${fmtD(analise.terrF.ajust)} com os ajustes. Para comparar, os decks médios do EDHREC com esse custo médio jogam ${fmtD(analise.terrF.edh)} (${String(TERR_EDH.a).replace('.', ',')} + ${String(TERR_EDH.b).replace('.', ',')} × custo médio). A conta está em Mana e curva. Terreno de menos trava a mão; demais faz faltar ação no fim do jogo.` },
    { k: 'ramp', n: 'Ramp', have: contarFuncao(analise, 'ramp'), lo: 10, hi: 15, why: 'Mana extra cedo põe você um turno à frente da mesa. Ramp de 2 manas vale mais que o de 4.' },
    { k: 'draw', n: 'Compra de cartas', have: contarFuncao(analise, 'draw'), lo: 10, hi: 16, why: 'Em mesa de 4 jogadores, quem fica sem cartas na mão perde. Prefira fontes que compram mais de uma vez.' },
    { k: 'removal', n: 'Remoção pontual', have: contarFuncao(analise, 'removal'), lo: 8, hi: 12, why: 'Responde ao comandante dos outros e às peças que viram o jogo. Instantâneas e baratas valem mais.' },
    { k: 'wipe', n: 'Limpa-mesa', have: contarFuncao(analise, 'wipe'), lo: 2, hi: 4, why: 'Salva você quando alguém dispara na frente. Deck de criaturas usa menos; deck de controle usa mais.' },
    { k: 'protect', n: 'Proteção', have: contarFuncao(analise, 'protect'), lo: 3, hi: 8, why: 'Segura o plano quando a mesa tenta remover sua peça principal. Importa mais quanto mais o deck depende de uma criatura.' },
  ];
  if (analise.ident.has('U')) faixas.push({ k: 'counter', n: 'Contramágica', have: contarFuncao(analise, 'counter'), lo: 2, hi: 8, why: 'Com azul, guardar mana para anular a jogada que ganharia o jogo é a melhor interação.' });
  return faixas;
}

/** símbolos de cada cor nas mágicas, fontes de cada cor e terrenos que entram virados */
function contarCores(analise: Analise) {
  const pips: Dic<number> = {}; for (const x of analise.ident) pips[x] = 0;
  for (const c of semTerreno(analise)) (c.m.split(' // ')[0].match(/\{[^}]+\}/g) || []).forEach(s => { const partes = s.slice(1, -1).split('/'); const cores = partes.filter(x => /[WUBRG]/.test(x)); cores.forEach(x => { if (x in pips) pips[x] += 1 / cores.length; }); });
  const fontes: Dic = {}; for (const x of analise.ident) fontes[x] = 0;
  let virados = 0;
  for (const c of analise.cards) {
    const daMana = isLand(c) || c.tags.includes('mana-rock') || c.tags.includes('mana-dork');
    if (!daMana) continue;
    const qualquerCor = /any color|one mana of any color|in your commander's color identity/.test(c.o);
    for (const x of analise.ident) if (qualquerCor || c.pm.includes(x)) fontes[x]++;
    if (isLand(c) && /enters tapped\./.test(c.o) && !/unless|you may pay|If you don't/.test(c.o)) virados++;
  }
  analise.pips = pips; analise.sources = fontes; analise.tapped = virados;
  const totalPips = Object.values(pips).reduce((a, b) => a + b, 0) || 1;
  analise.colorNeed = Object.fromEntries([...analise.ident].map(x => { const parte = pips[x] / totalPips; return [x, parte >= 0.3 ? 16 : parte >= 0.12 ? 12 : 8]; }));
}

/** T67: a maior tribo e as outras que o comandante pede pelo banco (filtro com subtipo em gatilho, estática ou contagem; Rin and
 *  Seri: Dog e Cat), se o deck tiver ao menos 5 criaturas daquele tipo. Sem tribo principal, nenhuma. */
function tribosPedidas(analise: Analise, contagem: Dic): string[] {
  if (!analise.tribe) return [];
  const lista = [analise.tribe[0]];
  if (!est.semBanco) for (const k of analise.cmds) {
    const b = comandanteBanco(k.name); if (!b) continue;
    for (const f of filtros(b, true)) for (const s of (Array.isArray(f.sub) ? f.sub : [])) if (s !== 'escolhido' && (contagem[s] || 0) >= 5 && !lista.includes(s)) lista.push(s);
  }
  return lista;
}

/** temas do comandante e do deck, tribo e plano; deck de voltron troca parte da remoção por proteção */
function lerTemasEPlano(analise: Analise) {
  const temasCmd = new Set<string>(); analise.cmds.forEach(c => themesOf(c).forEach(t => temasCmd.add(t)));
  analise.cmdThemes = temasCmd;
  const porTema: Dic<string[]> = Object.fromEntries(THEMES.map(t => [t.k, []]));
  for (const c of analise.uniq) if (!isLand(c)) for (const t of themesOf(c, temasCmd)) porTema[t].push(c.name);
  const tribos: Dic = {}; analise.cards.filter(c => /Creature/.test(c.t)).forEach(c => subtypes(c).forEach(s => (tribos[s] = (tribos[s] || 0) + 1)));
  const maiorTribo = Object.entries(tribos).sort((a, b) => b[1] - a[1])[0];
  analise.tribe = maiorTribo && maiorTribo[1] >= 10 ? maiorTribo : null;
  analise.tribos = tribosPedidas(analise, tribos);
  // @ts-ignore T43 (c): ordena por booleano (true - false), de propósito
  analise.themes = THEMES.map(t => ({ ...t, cards: porTema[t.k], cmd: temasCmd.has(t.k) })).filter(t => t.cards.length >= 6 || t.cmd).sort((a, b) => (b.cmd - a.cmd) || b.cards.length - a.cards.length);
  analise.plano = planoDe(analise);
  ajustarRampCompra(analise);   // ramp e compra pela curva, cores e pressa do plano (faixas.ts)
  for (const k of analise.plano.ativos) {   // T27: faixas que o plano troca (voltron: mais proteção, menos remoção)
    const fx = planoPorK(k)?.faixas?.(analise.plano.nome) || {};
    for (const [f, faixa] of Object.entries(fx)) { const ref = analise.refs.find(r => r.k === f); if (ref) Object.assign(ref, faixa); }
  }
}

/** teste (19/11/2026): faixas das funções pelas metas do Montar (decks médios do EDHREC) em vez das fixas */
function aplicarMetasDoMontar(analise: Analise) {
  const metas = est.metasDoMontar();
  if (!metas) return;
  const ligados = new Set(analise.themes.filter(t => t.cmd).map(t => t.k)); if (analise.tribe) ligados.add('tribe');
  const meta = metas(ligados, analise.ident, { alvo: { br: '', teto: '', tetoCarta: '' } }, analise.tribe ? analise.tribe[0] : null);
  for (const r of analise.refs) if (meta[r.k] && meta[r.k].alvo != null) { const largura = r.hi - r.lo; r.lo = meta[r.k].alvo; r.hi = meta[r.k].alvo + largura; r.why += ` (meta pelos ${meta[r.k].conta})`; }
}

/** o quanto o deck depende do comandante: o que apoia, o que joga sozinho, o que só é corpo, o que não tem função */
function medirDependencia(analise: Analise) {
  const temasCmd = analise.cmdThemes, tribo = analise.tribe ? analise.tribe[0] : null, tribos = tribosDe(analise);
  const apoiaCmd = (c: Carta) => [...themesOf(c, temasCmd)].some(t => temasCmd.has(t)) || (tribo && analise.cmds.some(k => subtypes(k).includes(tribo)) && (ehDaTribo(c, tribos) || (!est.semBanco && !!perfilBanco(c.name)?.triboQualquer))) || (!est.semBanco && analise.cmds.some(k => cmdAnima(k.name, c.name)));   // Bello anima artefato/encantamento 4+; T60: Coat of Arms também puxa para a tribo
  const alvoUnico = (c: Carta) => /Aura/.test(c.t) && /Enchant creature/.test(c.o) || /Equipment/.test(c.t);
  const naoTerrenos = analise.uniq.filter(c => !isLand(c));
  analise.cmdSupport = naoTerrenos.filter(apoiaCmd).map(c => c.name);
  analise.voltronCards = analise.uniq.filter(alvoUnico).map(c => c.name);
  analise.standalone = naoTerrenos.filter(c => !apoiaCmd(c) && (rolesOf(c).size || themesOf(c, temasCmd).size)).map(c => c.name);
  // T66: peça do plano pelo catálogo/banco (valorPlano.peca ≥ 1: Underworld Dreams, Fevered Visions no Nekusar) tem função
  const pecaDoPlano = (c: Carta) => valorPlano(analise, c).peca >= 1;
  analise.bodyOnly = naoTerrenos.filter(c => [...rolesOf(c)].every(k => k === 'body') && rolesOf(c).size && !themesOf(c, temasCmd).size && !pecaDoPlano(c)).map(c => c.name);
  analise.noRole = naoTerrenos.filter(c => !rolesOf(c).size && !themesOf(c, temasCmd).size && !ehDaTribo(c, tribos) && !pecaDoPlano(c)).map(c => c.name);
  delete analise._vp;   // o valorPlano lido aqui não pode ficar no cache antes do resto da análise
}

/** nível de poder: game changers, tutores, turnos extras, destruição de terrenos em massa → bracket e o porquê */
function medirBracket(analise: Analise) {
  analise.gc = analise.uniq.filter(c => c.gc).map(c => c.name).concat(analise.cmds.filter(c => c.gc).map(c => c.name));
  analise.tutorCards = analise.uniq.filter(isTutor); analise.tutors = analise.tutorCards.length;
  analise.extraTurns = analise.uniq.filter(c => c.tags.includes('extra-turn')).map(c => c.name);
  analise.mld = analise.uniq.filter(c => c.tags.includes('mass-land-denial')).map(c => c.name);
  let nivel = 2; const porque: string[] = [];
  if (analise.gc.length) { nivel = 3; porque.push(`${analise.gc.length} carta(s) da lista de "game changers"`); }
  if (analise.gc.length > 3) { nivel = 4; }
  if (analise.mld.length) { nivel = 4; porque.push('destruição de terrenos em massa'); }
  if (analise.extraTurns.length >= 2) { nivel = Math.max(nivel, 3); porque.push(`${analise.extraTurns.length} cartas de turno extra`); }
  if (analise.tutors >= 4) { nivel = Math.max(nivel, 3); porque.push(`${analise.tutors} tutores`); }
  if (nivel === 2 && analise.avgMV < 2.6 && contarFuncao(analise, 'ramp') >= 12 && analise.tutors >= 2) { nivel = 3; porque.push('curva baixa com muito ramp'); }
  analise.bracket = nivel; analise.bracketWhy = porque;
}

/** preço do deck, as mais caras e as pouco jogadas */
function medirPreco(analise: Analise) {
  analise.price = analise.cards.concat(analise.cmds).reduce((s, c) => s + (c.usd || 0), 0);
  analise.pricey = analise.uniq.concat(analise.cmds).filter(c => c.usd >= 15).sort((a, b) => b.usd - a.usd).slice(0, 6);
  analise.obscure = analise.uniq.filter(c => !isLand(c) && (!c.r || c.r > 12000)).map(c => c.name);
}

/** problemas e prioridades (analise.issues), do mais grave ao mais leve */
function listarProblemas(analise: Analise) {
  const lista = analise.issues;
  const semMaximo = !est.semBanco && montagemSemMaximo(analise.cmds.map((c: Carta) => c.name));
  if (semMaximo ? analise.total < 100 : analise.total !== 100) lista.push({ sev: 3, area: 'Regras', t: `O deck tem ${analise.total} cartas contando o comandante; ${semMaximo ? 'Commander pede pelo menos 100 (este comandante tira o máximo).' : 'Commander pede exatamente 100.'}` });
  if (analise.dupes.length) lista.push({ sev: 3, area: 'Regras', t: `Cartas repetidas (só pode 1 de cada, fora terrenos básicos): ${analise.dupes.map(([n, q]: [string, number]) => `${n} ×${q}`).join(', ')}.` });
  if (analise.offColor.length) lista.push({ sev: 3, area: 'Regras', t: `Fora da identidade de cor do comandante: ${analise.offColor.map((c: Carta) => c.name).join(', ')}.` });
  if (analise.banned.length) lista.push({ sev: 3, area: 'Regras', t: `Banida no Commander: ${analise.banned.map((c: Carta) => c.name).join(', ')}.` });
  for (const r of analise.refs) {
    if (r.have < r.lo) lista.push({ sev: r.have < r.lo - 3 ? 2 : 1, area: 'Funções', t: `${r.n}: ${fmt(r.have)} (o normal é ${r.lo}–${r.hi}). ${r.why}`, role: r.k, gap: r.lo - r.have });
    else if (r.have > r.hi && r.k === 'lands') lista.push({ sev: 1, area: 'Funções', t: `Terrenos: ${fmt(r.have)}, acima do necessário para a sua curva (${r.lo}–${r.hi}). O excedente pode virar ação: veja a aba Trocas.` });
    else if (r.have > r.hi) lista.push({ sev: 1, area: 'Funções', t: `${r.n}: ${fmt(r.have)}, acima da faixa comum (${r.lo}–${r.hi}). As que sobram podem pagar as funções que faltam: veja a aba Trocas.` });
  }
  if (analise.avgMV > 3.6) lista.push({ sev: analise.avgMV > 4 ? 2 : 1, area: 'Curva', t: `Custo médio ${analise.avgMV.toFixed(2)} é alto. Você vai passar os primeiros turnos sem jogar nada se não tiver ramp de sobra.` });
  for (const x of analise.ident) if (analise.pips[x] >= 1 && analise.sources[x] < analise.colorNeed[x]) lista.push({ sev: analise.sources[x] < analise.colorNeed[x] - 4 ? 2 : 1, area: 'Cores', t: `${COLORNAME[x]}: ${analise.sources[x]} fontes de mana para ${analise.pips[x].toFixed(0)} símbolos ${COLORADJ[x]} nas cartas. Recomendado: ${analise.colorNeed[x]} ou mais.` });
  if (analise.tapped > 6) lista.push({ sev: 1, area: 'Cores', t: `${analise.tapped} terrenos sempre entram virados. Cada um atrasa uma jogada; acima de 6 começa a pesar.` });
  if (analise.noRole.length > 8) lista.push({ sev: 1, area: 'Foco', t: `${analise.noRole.length} cartas não têm função clara nem conversam com os temas do deck. São as primeiras candidatas a corte.` });
  const protecoes = contarFuncao(analise, 'protect');
  if (analise.voltronCards.length >= 15 && protecoes < 6) lista.push({ sev: 2, area: 'Foco', t: `${analise.voltronCards.length} auras e equipamentos com só ${protecoes} proteções: uma remoção na criatura certa leva várias cartas junto.` });
  lista.sort((a, b) => b.sev - a.sev || (b.gap || 0) - (a.gap || 0));
}

function darVeredito(problemas: Problema[]) {
  if (problemas.some(i => i.sev === 3)) return { k: 'bad', t: 'O deck tem problemas de regra para resolver antes de jogar.' };
  if (problemas.filter(i => i.sev >= 2).length >= 2) return { k: 'warn', t: 'O deck tem buracos importantes. Comece pelas prioridades abaixo.' };
  if (problemas.length) return { k: 'ok', t: 'O deck é sólido, com ajustes finos para fazer.' };
  return { k: 'good', t: 'O deck está bem montado nos pontos que dá para medir pela lista.' };
}
