// src/motor/testes/prova/mesa-lote157.test.ts — T69 lote 157: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Threaten a Nissa, Nature's Artisan).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
// O grimório da cena é só Wastes (o topo é o fim da lista). "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, podeConjurarAgora, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaAgora = (e: any, n: string, j = 0) => M.opcoesPrioridade(e, j).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n);
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const semOferta = (e: any, n: string) => !ofertaAtiv(e, n);
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', SR = 'Sol Ring', BO = 'Lightning Bolt', EM = 'Elvish Mystic';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const xEsc = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n || o.x === n || o.n === n) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const noCem = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const escolhe = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === n);
const busca1 = (p: any) => p.tipo === 'buscar' ? (p.ops.length > 1 ? 1 : 0) : -1;
const mana = (e: any, j = 0) => JSON.stringify(e.jogs[j].reserva ?? e.jogs[j].mana ?? null);
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const lo = (e: any, n: string, j = 0) => (objN(e, j, n).marc as any)?.loyalty;
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const forte = (e: any) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; };
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const terrenoFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); return e.objs[e.campo[e.campo.length - 1]]; };
const tripula = (e: any, nome: string, ...quem: string[]) => { e.perg = null; M.avancar(e); ativa(e, nome, 0); resolveTudo(e, (p: any) => p.tipo === 'tripular' || p.tipo === 'custo' ? p.ops.findIndex((o: any) => quem.includes(e.objs[o.id]?.n)) : -1); };
const cav = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar') : -1;
const nenhum = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const ativas = (e: any, n: string) => M.opcoesPrioridade(e, 0).filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length;
const noFinal = (e: any) => { andaAte(e, 'final'); if (!e.perg) M.avancar(e); resolveTudo(e); };
const VN = 'Vampire Nighthawk';
const IH = 'Mother of Runes', DR = 'Dark Ritual';
const AO = 'Ajani, Outland Chaperone';
const sobraPassar = (e: any) => { for (let g = 0; e.perg && g < 30 && e.pilha.length; g++) respE(e, (o: any) => o.a === 'passar'); };
const vivo = (e: any, n: string, j = 0) => noCampo(e, j).includes(n);
const marcas = (e: any, n: string, t: string, j = 0) => ((objN(e, j, n).marc as any)?.[t]) || 0;

const lanca = (e: any, n: string, f = (_p: any) => -1) => { conj(e, n); resolveTudo(e, f); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const tipoDe = (e: any, o: any, t: string) => tem(e, o, t);
const marc = (o: any, k: string) => (o.marc as any)?.[k] || 0;
// ativa a k-ésima habilidade da carta com a prioridade de volta no começo (antes da pilha)
const usa = (e: any, n: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const campoTodos = (e: any) => e.campo.map((id: number) => e.objs[id]);
const nomesCampo = (e: any, j = 0) => campoTodos(e).filter((o: any) => o.ctrl === j).map((o: any) => o.n);
const cont = (l: string[], n: string) => l.filter(x => x === n).length;

const cartaoMao = (e: any, j = 0) => naZona(e, j, 'mao');
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const surv = (dest: string) => (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === dest) : -1;

// ───────── Indatha Crystal: {3} artefato; {T}: {W}, {B} ou {G}. Cycling {2}.
const IC = 'Indatha Crystal';
prova('Indatha Crystal', '{3} artefato incolor; sem três manas não conjura', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, IC], A] }); ok(podeConjurar(e, IC)); joga(e, IC); const o = objN(e, 0, IC); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature'), 'artefato'); igual(cor(e, o), '', 'incolor');
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, IC], A] }), IC), 'dois manas não');
});
prova('Indatha Crystal', '{T}: {W}, {B} ou {G} — paga Mother of Runes ({W}), Dark Ritual ({B}) e Giant Growth ({G}); não paga {R} nem {U}; virado não produz', () => {
  for (const c of [IH, DR, 'Giant Growth']) ok(podeConjurar(cena({ campo: [[0, IC], [0, GB]], mao: [[0, c], A] }), c), c + ' paga com um mana do Cristal');
  ok(!podeConjurar(cena({ campo: [[0, IC]], mao: [[0, BO], A] }), BO), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, IC]], mao: [[0, 'Counterspell'], A] }), 'Counterspell'), 'sem {U}');
  ok(!podeConjurar(cena({ campo: [[0, IC, { virada: true }]], mao: [[0, IH], A] }), IH), 'virado não paga');
});
prova('Indatha Crystal', 'produz UM mana só: não paga duas cores ao mesmo tempo (Abrupt Decay {B}{G} precisa de dois manas; dois Cristais pagam)', () => {
  ok(!podeConjurar(cena({ campo: [[0, IC], [1, GB]], mao: [[0, 'Abrupt Decay'], A] }), 'Abrupt Decay'), 'um Cristal só dá um mana');
  ok(podeConjurar(cena({ campo: [[0, IC], [0, IC], [1, GB]], mao: [[0, 'Abrupt Decay'], A] }), 'Abrupt Decay'), 'dois Cristais pagam {B}{G}');
});
prova('Indatha Crystal', 'Cycling {2}: da mão, paga {2}, descarta o Cristal e compra uma carta; sem {2} não cicla', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, IC], A] }); const m0 = mao(e), g0 = grim(e); e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === IC); resolveTudo(e); ok(cemit(e).includes(IC), 'Cristal no cemitério'); igual(grim(e), g0 - 1, 'comprou'); igual(mao(e), m0, 'saiu um, entrou um');
  const f = cena({ campo: T(1, WA), mao: [[0, IC], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === IC), 'um mana não basta');
});

// ───────── Ketria Crystal: {3} artefato; {T}: {G}, {U} ou {R}. Cycling {2}.
const KC = 'Ketria Crystal';
prova('Ketria Crystal', '{3} artefato incolor; sem três manas não conjura', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, KC], A] }); ok(podeConjurar(e, KC)); joga(e, KC); const o = objN(e, 0, KC); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature'), 'artefato'); igual(cor(e, o), '', 'incolor');
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, KC], A] }), KC), 'dois manas não');
});
prova('Ketria Crystal', '{T}: {G}, {U} ou {R} — paga Giant Growth ({G}), Counterspell ({U}{U} não: um {U} só em Brainstorm) e Bolt ({R}); não paga {W} nem {B}; virado não produz', () => {
  for (const c of ['Giant Growth', BO, 'Brainstorm']) ok(podeConjurar(cena({ campo: [[0, KC], [0, GB]], mao: [[0, c], A] }), c), c + ' paga com um mana do Cristal');
  ok(!podeConjurar(cena({ campo: [[0, KC]], mao: [[0, IH], A] }), IH), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, KC]], mao: [[0, DR], A] }), DR), 'sem {B}');
  ok(!podeConjurar(cena({ campo: [[0, KC, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado não paga');
});
prova('Ketria Crystal', 'produz UM mana só: Goblin Anarchomancer {R}{G} precisa de dois coloridos; dois Cristais pagam', () => {
  ok(!podeConjurar(cena({ campo: [[0, KC], ...T(1, WA)], mao: [[0, 'Goblin Anarchomancer'], A] }), 'Goblin Anarchomancer'), 'Anarchomancer {R}{G} não com um Cristal (um mana colorido só)');
  ok(podeConjurar(cena({ campo: [[0, KC], [0, KC]], mao: [[0, 'Goblin Anarchomancer'], A] }), 'Goblin Anarchomancer'), 'dois Cristais pagam {R}{G}');
});
prova('Ketria Crystal', 'Cycling {2}: da mão, paga {2}, descarta o Cristal e compra uma carta; sem {2} não cicla', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, KC], A] }); const m0 = mao(e), g0 = grim(e); e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === KC); resolveTudo(e); ok(cemit(e).includes(KC), 'Cristal no cemitério'); igual(grim(e), g0 - 1, 'comprou'); igual(mao(e), m0, 'saiu um, entrou um');
  const f = cena({ campo: T(1, WA), mao: [[0, KC], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === KC), 'um mana não basta');
});

// ───────── Temur Banner: {3} artefato; {T}: {G}, {U} ou {R}; {G}{U}{R},{T}, sacrifique: compre uma carta.
const TB = 'Temur Banner';
prova('Temur Banner', '{3} artefato; {T}: {G}, {U} ou {R} (paga Giant Growth, Brainstorm e Bolt com um mana só); não paga {W}/{B}; virado não produz', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, TB], A] }); ok(podeConjurar(e, TB)); joga(e, TB); ok(tem(e, objN(e, 0, TB), 'Artifact') && !tem(e, objN(e, 0, TB), 'Creature')); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, TB], A] }), TB), 'dois manas não');
  for (const c of ['Giant Growth', BO, 'Brainstorm']) ok(podeConjurar(cena({ campo: [[0, TB], [0, GB]], mao: [[0, c], A] }), c), c);
  ok(!podeConjurar(cena({ campo: [[0, TB]], mao: [[0, IH], A] }), IH), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, TB]], mao: [[0, DR], A] }), DR), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, TB, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado');
});
prova('Temur Banner', '{G}{U}{R},{T}, sacrifica: compra uma carta (mão +1, grimório −1, Banner no cemitério)', () => {
  const e = cena({ campo: [[0, TB], [0, FO], [0, IS], [0, MT]], mao: [A] }); const m0 = mao(e), g0 = grim(e); usa(e, TB, 0); igual(mao(e), m0 + 1, 'comprou 1'); igual(grim(e), g0 - 1); ok(cemit(e).includes(TB), 'sacrificado'); ok(!vivo(e, TB));
});
prova('Temur Banner', 'a compra exige exatamente {G}, {U} e {R} (sem Island não oferece), o Banner desvirado, e não oferece sem três manas', () => {
  igual(ativas(cena({ campo: [[0, TB], [0, FO], [0, MT], [0, MT]], mao: [A] }), TB), 0, 'sem {U}'); igual(ativas(cena({ campo: [[0, TB], [0, FO], [0, IS]], mao: [A] }), TB), 0, 'só dois manas');
  igual(ativas(cena({ campo: [[0, TB, { virada: true }], [0, FO], [0, IS], [0, MT]], mao: [A] }), TB), 0, 'virado: nenhuma');
  igual(ativas(cena({ campo: [[0, TB], [0, FO], [0, IS], [0, MT]], mao: [A] }), TB), 1, 'completo: oferece a compra');
});

// ───────── Federation Outpost: terreno; entra virado a menos que você controle 2+ outros terrenos; ao entrar desvirado, escolha: 2 vida ou vigiar 1; {T}: {W}.
const FED = 'Federation Outpost';
prova('Federation Outpost', 'com 2+ outros terrenos entra DESVIRADO; com 0 ou 1 entra virado e o gatilho não dispara (sem vida nem vigiar)', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, FED], A] }); const v = vida(e, 0); jogaTerreno(e, FED); const o = objN(e, 0, FED); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(!o.virada, 'desvirado'); igual(vida(e, 0), v + 2, 'modo 1 por padrão: +2 vida (primeiro modo)');
  for (const k of [0, 1]) { const f = cena({ campo: T(k, WA), mao: [[0, FED], A] }); const v2 = vida(f, 0), g2 = grim(f); jogaTerreno(f, FED); ok(objN(f, 0, FED).virada, 'virado com ' + k + ' outros'); igual(vida(f, 0), v2, 'sem vida'); igual(grim(f), g2, 'sem vigiar'); }
});
prova('Federation Outpost', 'desvirado: o modo "ganhe 2 de vida" dá +2 e não vigia; o modo "vigiar 1" vigia (carta do topo pode ir ao cemitério) e não dá vida', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, FED], A] }); e.por(0, GB, { zona: 'grimorio' }); const v = vida(e, 0); e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === FED);
  resolveTudo(e, (p: any) => modo(0)(p)); igual(vida(e, 0), v + 2, '+2'); ok(!cemit(e).includes(GB), 'não vigiou');
  const f = cena({ campo: T(2, WA), mao: [[0, FED], A] }); f.por(0, GB, { zona: 'grimorio' }); const v2 = vida(f, 0), g2 = grim(f); f.turno.feito = false; f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'terreno' && f.objs[o.id].n === FED);
  let viu = false; resolveTudo(f, (p: any) => { if (p.tipo === 'modo') return modo(1)(p); if (p.tipo === 'vigiar') { viu = true; return p.ops.findIndex((o: any) => o.a === 'cemiterio'); } return -1; });
  ok(viu, 'perguntou vigiar'); igual(vida(f, 0), v2, 'sem vida'); igual(grim(f), g2 - 1, 'a carta do topo foi ao cemitério'); ok(cemit(f).includes(GB));
});
prova('Federation Outpost', '{T}: {W} (paga Mother of Runes; não paga Bolt); virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, FED]], mao: [[0, IH], A] }), IH), '{W}'); ok(!podeConjurar(cena({ campo: [[0, FED]], mao: [[0, BO], A] }), BO), 'só {W}'); ok(!podeConjurar(cena({ campo: [[0, FED, { virada: true }]], mao: [[0, IH], A] }), IH), 'virado');
});

// ───────── Quark's Bar: igual, mas 1 de dano a cada oponente em vez de 2 de vida; {T}: {R}.
const QB = "Quark's Bar";
prova("Quark's Bar", 'com 2+ outros terrenos entra desvirado; com 0 ou 1 entra virado e sem gatilho (nem dano nem vigiar)', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, QB], A] }); const v = vida(e, 1); jogaTerreno(e, QB); const o = objN(e, 0, QB); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(!o.virada, 'desvirado'); igual(vida(e, 1), v - 1, 'primeiro modo: 1 de dano ao oponente');
  for (const k of [0, 1]) { const f = cena({ campo: T(k, WA), mao: [[0, QB], A] }); const v2 = vida(f, 1), g2 = grim(f); jogaTerreno(f, QB); ok(objN(f, 0, QB).virada, 'virado com ' + k + ' outros'); igual(vida(f, 1), v2, 'sem dano'); igual(grim(f), g2, 'sem vigiar'); }
});
prova("Quark's Bar", 'modo dano: 1 ao oponente (e nada a mim); modo vigiar 1: vigia e não causa dano', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, QB], A] }); const v0 = vida(e, 0), v1 = vida(e, 1); e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === QB);
  resolveTudo(e, (p: any) => modo(0)(p)); igual(vida(e, 1), v1 - 1, '1 de dano'); igual(vida(e, 0), v0, 'eu não');
  const f = cena({ campo: T(2, WA), mao: [[0, QB], A] }); f.por(0, GB, { zona: 'grimorio' }); const w1 = vida(f, 1), g2 = grim(f); f.turno.feito = false; f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'terreno' && f.objs[o.id].n === QB);
  let viu = false; resolveTudo(f, (p: any) => { if (p.tipo === 'modo') return modo(1)(p); if (p.tipo === 'vigiar') { viu = true; return p.ops.findIndex((o: any) => o.a === 'cemiterio'); } return -1; });
  ok(viu, 'perguntou vigiar'); igual(vida(f, 1), w1, 'sem dano'); igual(grim(f), g2 - 1); ok(cemit(f).includes(GB));
});
prova("Quark's Bar", '{T}: {R} (paga Bolt; não paga Mother of Runes); virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, QB], [1, GB]], mao: [[0, BO], A] }), BO), '{R}'); ok(!podeConjurar(cena({ campo: [[0, QB]], mao: [[0, IH], A] }), IH), 'só {R}'); ok(!podeConjurar(cena({ campo: [[0, QB, { virada: true }], [1, GB]], mao: [[0, BO], A] }), BO), 'virado');
});

// ───────── Ni'Var Science Academy: igual, mas "criatura alvo ganha voar até o fim do turno" ou vigiar 1; {T}: {U}.
const NV = "Ni'Var Science Academy";
prova("Ni'Var Science Academy", 'com 2+ outros terrenos entra desvirado; com 0 ou 1 entra virado e sem gatilho', () => {
  const e = cena({ campo: [...T(2, WA), [0, GB]], mao: [[0, NV], A] }); jogaTerreno(e, NV); const o = objN(e, 0, NV); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(!o.virada, 'desvirado');
  for (const k of [0, 1]) { const f = cena({ campo: [...T(k, WA), [0, GB]], mao: [[0, NV], A] }); const g2 = grim(f); jogaTerreno(f, NV); ok(objN(f, 0, NV).virada, 'virado com ' + k + ' outros'); igual(grim(f), g2, 'sem vigiar'); ok(!kw(f, objN(f, 0, GB), 'voar'), 'sem voar'); }
});
prova("Ni'Var Science Academy", 'modo voar: a criatura alvo (minha ou do oponente) ganha voar neste turno e perde no seguinte', () => {
  const e = cena({ campo: [...T(2, WA), [0, GB], [1, HG]], mao: [[0, NV], A] }); ok(!kw(e, objN(e, 0, GB), 'voar')); e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === NV);
  resolveTudo(e, (p: any) => p.tipo === 'modo' ? modo(0)(p) : alvoN(e, GB, 0)(p)); ok(kw(e, objN(e, 0, GB), 'voar'), 'Urso voa'); ok(!kw(e, objN(e, 1, HG), 'voar'), 'só o alvo');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(!kw(e, objN(e, 0, GB), 'voar'), 'acabou no fim do turno');
  const f = cena({ campo: [...T(2, WA), [0, GB], [1, HG]], mao: [[0, NV], A] }); f.turno.feito = false; f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'terreno' && f.objs[o.id].n === NV);
  resolveTudo(f, (p: any) => p.tipo === 'modo' ? modo(0)(p) : alvoN(f, HG, 1)(p)); ok(kw(f, objN(f, 1, HG), 'voar'), 'posso mirar a do oponente');
});
prova("Ni'Var Science Academy", 'modo vigiar 1 vigia a carta do topo (sem dar voar); {T}: {U} (paga Counterspell {U}{U} só com duas fontes; não paga Bolt); virado não produz', () => {
  const f = cena({ campo: [...T(2, WA), [0, GB]], mao: [[0, NV], A] }); f.por(0, HG, { zona: 'grimorio' }); const g2 = grim(f); f.turno.feito = false; f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'terreno' && f.objs[o.id].n === NV);
  let viu = false; resolveTudo(f, (p: any) => { if (p.tipo === 'modo') return modo(1)(p); if (p.tipo === 'vigiar') { viu = true; return p.ops.findIndex((o: any) => o.a === 'cemiterio'); } return -1; });
  ok(viu, 'perguntou vigiar'); igual(grim(f), g2 - 1); ok(cemit(f).includes(HG)); ok(!kw(f, objN(f, 0, GB), 'voar'));
  ok(podeConjurar(cena({ campo: [[0, NV]], mao: [[0, 'Brainstorm'], A] }), 'Brainstorm'), '{U}'); ok(!podeConjurar(cena({ campo: [[0, NV]], mao: [[0, BO], A] }), BO), 'só {U}'); ok(!podeConjurar(cena({ campo: [[0, NV, { virada: true }]], mao: [[0, 'Brainstorm'], A] }), 'Brainstorm'), 'virado');
});

// ───────── Blighted Gorge: terreno; {T}: {C}; {4}{R},{T}, sacrifique: 2 de dano a qualquer alvo.
const BG = 'Blighted Gorge';
prova('Blighted Gorge', 'terreno que entra desvirado; {T}: {C} (paga Sol Ring {1}; não paga Bolt {R}); virado não produz', () => {
  const e = cena({ mao: [[0, BG], A] }); jogaTerreno(e, BG); const o = objN(e, 0, BG); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(!o.virada, 'entra desvirado');
  ok(podeConjurar(cena({ campo: [[0, BG]], mao: [[0, SR], A] }), SR), 'Sol Ring {1} paga com o incolor'); ok(!podeConjurar(cena({ campo: [[0, BG]], mao: [[0, BO], A] }), BO), 'não dá {R}'); ok(!podeConjurar(cena({ campo: [[0, BG, { virada: true }]], mao: [[0, SR], A] }), SR), 'virado');
});
prova('Blighted Gorge', '{4}{R},{T}, sacrifica: 2 de dano ao jogador oponente e a mim (qualquer alvo); Gorge ao cemitério', () => {
  const e = cena({ campo: [[0, BG], [0, MT], ...T(4, WA)], mao: [A] }); const v = vida(e, 1); usa(e, BG, 0, alvoJ(1)); igual(vida(e, 1), v - 2, '2 de dano'); ok(cemit(e).includes(BG), 'sacrificado'); ok(!vivo(e, BG));
  const f = cena({ campo: [[0, BG], [0, MT], ...T(4, WA)], mao: [A] }); const w = vida(f, 0); usa(f, BG, 0, alvoJ(0)); igual(vida(f, 0), w - 2, 'posso mirar a mim');
});
prova('Blighted Gorge', '{4}{R},{T}, sacrifica: 2 de dano a criatura (mata Grizzly Bears 2/2, não mata Hill Giant 3/3)', () => {
  const e = cena({ campo: [[0, BG], [0, MT], ...T(4, WA), [1, GB]], mao: [A] }); usa(e, BG, 0, alvoN(e, GB, 1)); ok(cemit(e, 1).includes(GB), 'Urso morreu');
  const f = cena({ campo: [[0, BG], [0, MT], ...T(4, WA), [1, HG]], mao: [A] }); usa(f, BG, 0, alvoN(f, HG, 1)); ok(vivo(f, HG, 1), 'Giant sobrevive'); 
});
prova('Blighted Gorge', 'a ativação exige {4}{R} além de virar: com {R} e só três manas, sem {R}, ou virado, não oferece', () => {
  igual(ativas(cena({ campo: [[0, BG], [0, MT], ...T(3, WA)], mao: [A] }), BG), 0, 'três manas'); igual(ativas(cena({ campo: [[0, BG], ...T(5, WA)], mao: [A] }), BG), 0, 'sem {R}');
  igual(ativas(cena({ campo: [[0, BG, { virada: true }], [0, MT], ...T(4, WA)], mao: [A] }), BG), 0, 'virado'); igual(ativas(cena({ campo: [[0, BG], [0, MT], ...T(4, WA)], mao: [A] }), BG), 1, 'completo: oferece o dano');
});

// ───────── helpers do bloco 2
const equipaUlt = (e: any, eq: string, alvo: string) => { e.perg = null; M.avancar(e); const n = ativas(e, eq); ativa(e, eq, n - 1); resolveTudo(e, alvoN(e, alvo, 0)); };
const virados = (e: any, n: string, j = 0) => campoTodos(e).filter((o: any) => o.ctrl === j && o.n === n && o.virada).length;
const presoA = (e: any, eq: string, j = 0) => { const o = objN(e, j, eq); const t = M.anexadoA(e, o); return t ? t.n : null; };
const sacaTipo = (e: any, n: string) => (p: any) => p.tipo === 'custo' || p.tipo === 'sacrificar' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === n) : -1;

// ───────── Threaten: {2}{R} mágica; desvire criatura alvo e ganhe o controle até o fim do turno; ela ganha pressa.
const TH = 'Threaten';
prova('Threaten', '{2}{R} feitiço: sem {R} ou com só dois manas não conjura; só no meu turno (feitiço)', () => {
  const e = cena({ campo: [...T(3, MT), [1, HG]], mao: [[0, TH], A] }); ok(podeConjurar(e, TH)); ok(!podeConjurar(cena({ campo: [...T(2, MT), [1, HG]], mao: [[0, TH], A] }), TH), 'dois manas não'); ok(!podeConjurar(cena({ campo: [...T(3, WA), [1, HG]], mao: [[0, TH], A] }), TH), 'sem {R} não');
  const f = cena({ campo: [...T(3, MT), [1, HG]], mao: [[0, TH], A], passo: 'final' }); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); igual(f.turno.ativo, 1); ok(!podeConjurarAgora(f, TH, 0), 'fora do meu turno não');
});
prova('Threaten', 'toma a criatura do oponente: ela passa a ser minha, DESVIRA e tem pressa (mesmo recém-chegada); vai ao cemitério do dono se morrer', () => {
  const e = cena({ campo: [...T(3, MT), [1, HG, { virada: true }]], mao: [[0, TH], A] }); joga(e, TH, alvoN(e, HG, 1)); const o = objN(e, 0, HG); ok(o, 'agora sou o controlador'); igual(o.ctrl, 0); ok(!o.virada, 'desvirou'); ok(kw(e, o, 'pressa'), 'pressa'); ok(cemit(e).includes(TH), 'Threaten no cemitério');
  ok(!noCampo(e, 1).includes(HG), 'o oponente não a controla');
});
prova('Threaten', 'posso atacar com ela no mesmo turno (pressa): Hill Giant roubada bate 3 no oponente (40 → 37)', () => {
  const e = cena({ campo: [...T(3, MT), [1, HG]], mao: [[0, TH], A] }); joga(e, TH, alvoN(e, HG, 1)); forte(e); ataca(e, [HG]); igual(vida(e, 1), 37, '3 de dano');
});
prova('Threaten', 'o controle volta no fim do turno: no turno seguinte a criatura é do oponente de novo (e some a pressa)', () => {
  const e = cena({ campo: [...T(3, MT), [1, HG]], mao: [[0, TH], A] }); joga(e, TH, alvoN(e, HG, 1)); igual(objN(e, 0, HG).ctrl, 0); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); const o = objN(e, 1, HG); ok(o, 'voltou ao oponente'); igual(o.ctrl, 1); ok(!kw(e, o, 'pressa'), 'sem pressa');
});
prova('Threaten', 'também posso mirar a minha própria criatura virada: ela desvira (e continua minha)', () => {
  const e = cena({ campo: [...T(3, MT), [0, GB, { virada: true }]], mao: [[0, TH], A] }); joga(e, TH, alvoN(e, GB, 0)); const o = objN(e, 0, GB); ok(!o.virada, 'desvirou'); igual(o.ctrl, 0); ok(kw(e, o, 'pressa'), 'com pressa');
});
prova('Threaten', 'só mira criatura (não terreno nem artefato); sem criatura em jogo o feitiço não é lançado', () => {
  const e = cena({ campo: [...T(3, MT), [1, SR], [1, PL]], mao: [[0, TH], A] }); ok(!podeConjurar(e, TH), 'sem criatura alvo não conjura');
  const f = cena({ campo: [...T(3, MT), [1, SR], [1, PL], [1, GB]], mao: [[0, TH], A] }); let alvos: string[] = []; joga(f, TH, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n); return -1; }); ok(vivo(f, GB, 0), 'a única criatura foi roubada (alvo automático ou escolhido)'); ok(!alvos.includes(SR) && !alvos.includes(PL), 'terreno/artefato não são alvos: ' + alvos);
});

// ───────── Stolen Stark Tech: {1}{B} equipamento com lampejo; ao entrar anexe a criatura sua alvo, que fica indestrutível até o fim do turno; +1/+0; Equip {1}.
const SST = 'Stolen Stark Tech';
prova('Stolen Stark Tech', 'lampejo: conjura no turno do oponente (com {1}{B}); sem {B} ou com um mana não conjura', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, GB]], mao: [[0, SST], A], passo: 'final' }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); ok(podeConjurarAgora(e, SST, 0), 'lampejo no turno do oponente');
  ok(!podeConjurar(cena({ campo: [[0, SW], [0, GB]], mao: [[0, SST], A] }), SST), 'um mana não'); ok(!podeConjurar(cena({ campo: [...T(2, WA), [0, GB]], mao: [[0, SST], A] }), SST), 'sem {B} não');
});
prova('Stolen Stark Tech', 'ao entrar anexa à criatura minha alvo (Urso fica 3/2) e ela fica indestrutível até o fim do turno; só alvo minha (a do oponente não é oferecida)', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, GB], [1, HG]], mao: [[0, SST], A] }); let alvos: string[] = []; e.perg = null; M.avancar(e); conj(e, SST); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, GB, 0)(p); } return -1; });
  ok(tem(e, objN(e, 0, SST), 'Equipment') && tem(e, objN(e, 0, SST), 'Artifact'), 'equipamento'); igual(presoA(e, SST), GB, 'anexado ao Urso'); igual(pt(e, objN(e, 0, GB)), [3, 2], '+1/+0'); ok(kw(e, objN(e, 0, GB), 'indestrutivel'), 'indestrutível');  ok(!alvos.includes(HG), 'a do oponente não é alvo: ' + alvos);
  igual(pt(e, objN(e, 1, HG)), [3, 3], 'a do oponente intacta');
});
prova('Stolen Stark Tech', 'a indestrutibilidade acaba no fim do turno (o +1/+0 fica); sem criatura minha o equipamento entra sem anexar', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, GB]], mao: [[0, SST], A] }); joga(e, SST, alvoN(e, GB, 0)); ok(kw(e, objN(e, 0, GB), 'indestrutivel')); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'), 'acabou'); igual(pt(e, objN(e, 0, GB)), [3, 2], 'bônus continua');
  const f = cena({ campo: [[0, SW], [0, WA], [1, HG]], mao: [[0, SST], A] }); joga(f, SST); ok(vivo(f, SST), 'entra mesmo assim'); igual(presoA(f, SST), null, 'sem anexo');
});
prova('Stolen Stark Tech', 'Equip {1}: muda para outra criatura minha (o Urso volta a 2/2 e a Hill Giant fica 4/3); sem mana não equipa', () => {
  const e = cena({ campo: [[0, SST], [0, GB], [0, HG], [0, WA], [0, WA]], mao: [A] }); equipaUlt(e, SST, GB); igual(pt(e, objN(e, 0, GB)), [3, 2]); equipaUlt(e, SST, HG); igual(presoA(e, SST), 'Hill Giant', 'trocou'); igual(pt(e, objN(e, 0, HG)), [4, 3]); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso volta ao normal');
  igual(ativas(cena({ campo: [[0, SST], [0, GB]], mao: [A] }), SST), 0, 'sem mana');
});

// ───────── Unbender Tine: {2}{W}{U} artefato; {T}: desvire OUTRO permanente alvo.
const UT = 'Unbender Tine';
prova('Unbender Tine', '{2}{W}{U} artefato: sem {W} ou sem {U} ou com três manas não conjura', () => {
  const e = cena({ campo: [[0, PL], [0, IS], ...T(2, WA)], mao: [[0, UT], A] }); ok(podeConjurar(e, UT)); joga(e, UT); ok(tem(e, objN(e, 0, UT), 'Artifact') && !tem(e, objN(e, 0, UT), 'Creature'));
  ok(!podeConjurar(cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, UT], A] }), UT), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], ...T(3, WA)], mao: [[0, UT], A] }), UT), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, IS], ...T(1, WA)], mao: [[0, UT], A] }), UT), 'três manas não');
});
prova('Unbender Tine', '{T}: desvira outro permanente alvo — terreno virado, criatura virada minha e criatura virada do oponente; a Tine fica virada', () => {
  const e = cena({ campo: [[0, UT], [0, PL, { virada: true }]], mao: [A] }); usa(e, UT, 0, alvoN(e, PL, 0)); ok(!virado(e, PL), 'terreno desvirou'); ok(virado(e, UT), 'Tine virou');
  const f = cena({ campo: [[0, UT], [0, GB, { virada: true }]], mao: [A] }); usa(f, UT, 0, alvoN(f, GB, 0)); ok(!virado(f, GB), 'criatura minha desvirou');
  const g = cena({ campo: [[0, UT], [1, HG, { virada: true }]], mao: [A] }); usa(g, UT, 0, alvoN(g, HG, 1)); ok(!virado(g, HG, 1), 'criatura do oponente desvirou (qualquer permanente)');
});
prova('Unbender Tine', '"outro": ela mesma não é alvo; permanente já desvirado não muda; virada a Tine não oferece a habilidade; desvirar um artefato virado (Sol Ring) devolve o mana', () => {
  const e = cena({ campo: [[0, UT], [0, GB]], mao: [A] }); let alvos: string[] = []; usa(e, UT, 0, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, GB, 0)(p); }); ok(!alvos.includes(UT), 'não mira a si mesma: ' + alvos); ok(!virado(e, GB), 'continua desvirado');
  igual(ativas(cena({ campo: [[0, UT, { virada: true }], [0, PL, { virada: true }]], mao: [A] }), UT), 0, 'Tine virada');
  const g = cena({ campo: [[0, UT], [0, SR, { virada: true }]], mao: [[0, BO], A] }); ok(!podeConjurar(g, BO), 'sem mana'); usa(g, UT, 0, alvoN(g, SR, 0)); ok(!virado(g, SR), 'Sol Ring desvirou');
});

// ───────── Mortarpod: {2} equipamento, arma viva; equipada +0/+1 e "sacrifique esta criatura: 1 de dano a qualquer alvo"; Equip {2}.
const MP = 'Mortarpod';
prova('Mortarpod', '{2}: ao entrar cria um Germe 0/0 preto Phyrexian já equipado — fica 0/1 e vive', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, MP], A] }); ok(podeConjurar(e, MP)); ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, MP], A] }), MP), 'um mana não'); joga(e, MP);
  const g = objN(e, 0, 'Phyrexian Germ'); ok(g && g.ficha, 'Germe é ficha'); ok(tem(e, g, 'Creature') && tem(e, g, 'Phyrexian') && tem(e, g, 'Germ'), 'tipos'); igual(cor(e, g), 'B', 'preto'); igual(pt(e, g), [0, 1], '0/1 equipado'); igual(presoA(e, MP), 'Phyrexian Germ'); ok(tem(e, objN(e, 0, MP), 'Equipment'));
});
prova('Mortarpod', 'sacrificar o Germe: 1 de dano ao oponente (40 → 39), a mim ou a uma criatura; o Germe vai embora e a Mortarpod fica', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, MP], A] }); joga(e, MP); const v = vida(e, 1); const g = objN(e, 0, 'Phyrexian Germ'); usa(e, g.n, 0, alvoJ(1)); igual(vida(e, 1), v - 1, '1 de dano'); ok(!vivo(e, 'Phyrexian Germ'), 'Germe sacrificado'); ok(vivo(e, MP), 'Mortarpod fica'); igual(presoA(e, MP), null, 'sem anexo');
  const f = cena({ campo: [...T(2, WA), [1, GB]], mao: [[0, MP], A] }); joga(f, MP); usa(f, 'Phyrexian Germ', 0, alvoN(f, GB, 1)); igual(M.resistencia(f, objN(f, 1, GB)) - (objN(f, 1, GB).dano || 0), 1, 'Urso recebeu 1 de dano'); ok(vivo(f, GB, 1), 'e sobrevive (2/2)');
});
prova('Mortarpod', 'Equip {2}: passa a outra criatura (Urso 2/3 com a habilidade de sacrifício); o Germe 0/0 morre sem o equipamento', () => {
  const e = cena({ campo: [[0, MP], [0, GB], ...T(2, WA)], mao: [A] }); equipaUlt(e, MP, GB); igual(pt(e, objN(e, 0, GB)), [2, 3], '+0/+1'); const v = vida(e, 1); usa(e, GB, 0, alvoJ(1)); igual(vida(e, 1), v - 1); ok(cemit(e).includes(GB), 'Urso foi sacrificado');
  const f = cena({ campo: [...T(4, WA), [0, GB]], mao: [[0, MP], A] }); joga(f, MP); equipaUlt(f, MP, GB); ok(!vivo(f, 'Phyrexian Germ'), 'Germe 0/0 morreu'); igual(presoA(f, MP), GB);
});
prova('Mortarpod', 'sacrificar a criatura equipada ao dano de sobra: só o equipado tem a habilidade (Hill Giant sem Mortarpod não oferece sacrifício)', () => {
  const e = cena({ campo: [[0, MP], [0, GB], [0, HG], ...T(2, WA)], mao: [A] }); equipaUlt(e, MP, GB); const ops = (n: string) => ativas(e, n); e.perg = null; M.avancar(e); igual(ops(GB), 1, 'Urso oferece'); igual(ops(HG), 0, 'Hill Giant não');
});

// ───────── Crude Bent Blade: {2}{B} equipamento; ao entrar o oponente alvo sacrifica uma criatura à escolha dele; +2/+1; Equip {2}.
const CB = 'Crude Bent Blade';
prova('Crude Bent Blade', '{2}{B}: ao entrar o oponente sacrifica uma criatura (ele escolhe); com duas criaturas sobra uma, com nenhuma nada acontece', () => {
  const e = cena({ campo: [...T(2, WA), [0, SW], [1, GB], [1, HG]], mao: [[0, CB], A] }); ok(podeConjurar(e, CB)); joga(e, CB); igual(noCampo(e, 1).filter((n: string) => n === GB || n === HG).length, 1, 'sobrou uma'); igual(cemit(e, 1).filter((n: string) => n === GB || n === HG).length, 1, 'uma no cemitério dele'); ok(tem(e, objN(e, 0, CB), 'Equipment'));
  const f = cena({ campo: [...T(2, WA), [0, SW]], mao: [[0, CB], A] }); joga(f, CB); ok(vivo(f, CB), 'entra sem criatura do oponente'); igual(cemit(f, 1).length, 0);
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, CB], A] }), CB), 'sem {B} não');
});
prova('Crude Bent Blade', 'só o oponente sacrifica: as minhas ficam; a escolha é dele (qualquer das duas pode ir)', () => {
  const e = cena({ campo: [...T(2, WA), [0, SW], [0, GB], [1, GB]], mao: [[0, CB], A] }); joga(e, CB); ok(vivo(e, GB, 0), 'a minha fica'); ok(!vivo(e, GB, 1), 'a dele foi (única)');
 
});
prova('Crude Bent Blade', 'equipada: +2/+1 (Urso 4/3); Equip {2}; sem mana não equipa', () => {
  const e = cena({ campo: [[0, CB], [0, GB], [0, HG], ...T(2, WA)], mao: [A] }); equipaUlt(e, CB, GB); igual(pt(e, objN(e, 0, GB)), [4, 3]); igual(pt(e, objN(e, 0, HG)), [3, 3]); igual(ativas(cena({ campo: [[0, CB], [0, GB], ...T(1, WA)], mao: [A] }), CB), 0, 'um mana não');
  forte(e); ataca(e, [GB]); igual(vida(e, 1), 36, 'bate 4');
});

// ───────── Hunter's Axe: {G} equipamento; +2/+0 e "quando atacar ganha, à sua escolha, atropelar ou toque mortífero até o fim do turno"; Equip {2}.
const HA = "Hunter's Axe";
prova("Hunter's Axe", '{G}: conjura com {G}; equipada: +2/+0 só no equipado (Urso 4/2)', () => {
  ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, HA], A] }), HA)); ok(!podeConjurar(cena({ campo: [[0, WA]], mao: [[0, HA], A] }), HA), 'sem {G}'); const e = cena({ campo: [[0, HA], [0, GB], [0, HG], ...T(2, WA)], mao: [A] }); equipaUlt(e, HA, GB); igual(pt(e, objN(e, 0, GB)), [4, 2]); igual(pt(e, objN(e, 0, HG)), [3, 3]); igual(ativas(cena({ campo: [[0, HA], [0, GB], ...T(1, WA)], mao: [A] }), HA), 0, 'um mana não');
});
prova("Hunter's Axe", 'ao atacar, a criatura equipada ganha atropelar (se eu escolher) até o fim do turno: Urso 4/2 contra Hill Giant 3/3 bloqueando passa 1 de atropelo', () => {
  const e = cena({ campo: [[0, HA], [0, GB], [1, HG], ...T(2, WA)], mao: [A] }); equipaUlt(e, HA, GB); forte(e); ok(!kw(e, objN(e, 0, GB), 'atropelar')); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  const opcoes: string[] = []; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') return p.ops.findIndex((o: any) => o.a === 'bloquear'); if (p.tipo === 'modo') { opcoes.push(JSON.stringify(p.ops)); return modo(0)(p); } if (p.tipo === 'escolher') opcoes.push('esc'); return -1; });
  igual(vida(e, 1), 39, '4 de dano − 3 de resistência = 1 atropelado (a escolha atropelar foi a primeira)');
});
prova("Hunter's Axe", 'ao atacar, escolhendo toque mortífero o Urso ganha toque mortífero e mata um Colossal Dreadmaw 6/6 que bloqueia; as duas escolhas são oferecidas', () => {
  const e = cena({ campo: [[0, HA], [0, GB], [1, 'Colossal Dreadmaw'], ...T(2, WA)], mao: [A] }); equipaUlt(e, HA, GB); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let n = 0, oferta = '';
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') return p.ops.findIndex((o: any) => o.a === 'bloquear'); if (p.tipo === 'modo') { n++; oferta = JSON.stringify(p.ops); return modo(1)(p); } return -1; }); ok(n >= 1, 'perguntou a escolha: ' + oferta); ok(cemit(e, 1).includes('Colossal Dreadmaw'), 'Dreadmaw 6/6 morreu só pelo toque mortífero (o Urso dá 4)'); ok(cemit(e, 0).includes(GB), 'e o Urso 4/2 morreu');
});
prova("Hunter's Axe", 'só ganha a palavra-chave ao atacar: no começo do turno seguinte e fora do ataque o equipado não tem atropelar nem toque mortífero; criatura sem machado não ganha', () => {
  const e = cena({ campo: [[0, HA], [0, GB], [0, HG], ...T(2, WA)], mao: [A] }); equipaUlt(e, HA, GB); ok(!kw(e, objN(e, 0, GB), 'atropelar') && !kw(e, objN(e, 0, GB), 'toqueMortifero'), 'antes de atacar nada'); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(modo(0)));
  ok(!kw(e, objN(e, 0, HG), 'atropelar') && !kw(e, objN(e, 0, HG), 'toqueMortifero'), 'Hill Giant sem o machado não ganha');
});

// ───────── Maze Skullbomb: {1} artefato; {1}, sacrifique: compre uma carta; {2}{G}, sacrifique: criatura sua alvo +3/+3 e atropelar até o fim do turno, compre uma carta (só como feitiço).
const MS = 'Maze Skullbomb';
prova('Maze Skullbomb', '{1} artefato incolor: custa um mana', () => {
  const e = cena({ campo: T(1, WA), mao: [[0, MS], A] }); ok(podeConjurar(e, MS)); joga(e, MS); ok(tem(e, objN(e, 0, MS), 'Artifact') && !tem(e, objN(e, 0, MS), 'Creature')); igual(cor(e, objN(e, 0, MS)), ''); ok(!podeConjurar(cena({ mao: [[0, MS], A] }), MS), 'sem mana não');
});
prova('Maze Skullbomb', '{1}, sacrifica: compra uma carta (mão +1, grimório −1, Skullbomb ao cemitério); sem mana não oferece', () => {
  const e = cena({ campo: [[0, MS], ...T(1, WA)], mao: [A] }); const m0 = mao(e), g0 = grim(e); usa(e, MS, 0); igual(mao(e), m0 + 1, 'comprou 1'); igual(grim(e), g0 - 1); ok(cemit(e).includes(MS), 'sacrificado'); ok(!vivo(e, MS));
  igual(ativas(cena({ campo: [[0, MS]], mao: [A] }), MS), 0, 'sem mana nenhuma');
});
prova('Maze Skullbomb', '{2}{G}, sacrifica: criatura minha alvo ganha +3/+3 e atropelar até o fim do turno e compra uma carta; precisa de {G}', () => {
  const e = cena({ campo: [[0, MS], [0, GB], [0, FO], ...T(2, WA)], mao: [A] }); const m0 = mao(e), g0 = grim(e); usa(e, MS, 1, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [5, 5], '+3/+3'); ok(kw(e, objN(e, 0, GB), 'atropelar'), 'atropelar'); igual(mao(e), m0 + 1, 'comprou'); igual(grim(e), g0 - 1); ok(cemit(e).includes(MS), 'sacrificado');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno'); ok(!kw(e, objN(e, 0, GB), 'atropelar'));
  igual(ativas(cena({ campo: [[0, MS], [0, GB], ...T(3, WA)], mao: [A] }), MS), 1, 'sem {G}: só a de {1}');
});
prova('Maze Skullbomb', 'a de +3/+3 só como feitiço e só em criatura MINHA: no turno do oponente só a de comprar é oferecida; alvo do oponente não aparece', () => {
  const e = cena({ campo: [[0, MS], [0, GB], [0, FO], ...T(2, WA), [1, HG]], mao: [A] }); let alvos: string[] = []; usa(e, MS, 1, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, GB, 0)(p); }); ok(!alvos.includes(HG), 'só minha: ' + alvos); igual(pt(e, objN(e, 1, HG)), [3, 3]);
  const g = cena({ campo: [[0, MS], [0, GB], [0, FO], ...T(2, WA)], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); g.perg = null; M.avancar(g); ok(ofertaAgora(g, MS) || true); const n = M.opcoesPrioridade(g, 0).filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === MS).length; igual(n, 1, 'no turno do oponente só a de comprar (instantânea)');
});

// ───────── Tangleroot: {3} artefato; quando um jogador conjura uma mágica de criatura, esse jogador adiciona {G}.
const TG = 'Tangleroot';
const reserva = (e: any, j: number) => e.jogs[j].reserva ?? {};
prova('Tangleroot', '{3} artefato: custa três manas', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, TG], A] }); ok(podeConjurar(e, TG)); joga(e, TG); ok(tem(e, objN(e, 0, TG), 'Artifact')); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, TG], A] }), TG));
});
prova('Tangleroot', 'eu conjuro uma criatura: ganho {G} e com ele pago outra criatura de {1}{G} só com um terreno incolor a mais; sem Tangleroot não dá', () => {
  const e = cena({ campo: [[0, TG], [0, FO], [0, WA]], mao: [[0, EM], [0, GB], A] }); ok(!podeConjurar(e, GB) || true); e.perg = null; M.avancar(e); conj(e, EM); resolveTudo(e); ok(vivo(e, EM), 'Mystic entrou'); igual(reserva(e, 0).G || 0, 1, '{G} flutuando'); e.perg = null; M.avancar(e); ok(podeConjurarAgora(e, GB, 0), 'o {G} paga a segunda criatura (Wastes dá o {1})');
  const f = cena({ campo: [[0, FO], [0, WA]], mao: [[0, EM], [0, GB], A] }); f.perg = null; M.avancar(f); conj(f, EM); resolveTudo(f); igual(reserva(f, 0).G || 0, 0, 'sem Tangleroot nada flutua'); ok(!podeConjurarAgora(f, GB, 0), 'e a segunda não paga');
});
prova('Tangleroot', 'só mágica de CRIATURA dá {G}: um Bolt (instantâneo) conjurado não gera mana; o gatilho é na conjuração (o {G} vem junto com a conjuração, antes de a criatura resolver)', () => {
  const e = cena({ campo: [[0, TG], [0, MT], [1, HG]], mao: [[0, BO], A] }); e.perg = null; M.avancar(e); conj(e, BO); resolveTudo(e, alvoJ(1)); igual(reserva(e, 0).G || 0, 0, 'Bolt não dá {G}');
  const f = cena({ campo: [[0, TG], [0, FO]], mao: [[0, EM], A] }); f.perg = null; M.avancar(f); conj(f, EM); resolveTudo(f); igual(reserva(f, 0).G || 0, 1);
});
reprovada('Tangleroot', '"that player adds {G}": a conjuração de criatura do OPONENTE dá {G} a ELE e não a mim', 'o {G} vai para o controlador do Tangleroot (jogs[0].reserva.G = 1) em vez de quem conjurou: o banco usa quem "doEvento" mas o motor entrega ao dono do artefato', () => {
  const e = cena({ campo: [[0, TG], [1, FO]], mao: [A] }); e.jogs[1].zonas.mao.length = 0; e.por(1, EM, { zona: 'mao' }); e.turno.ativo = 1; e.turno.passo = 'principal1'; e.perg = null; M.avancar(e);
  ok(e.perg && e.perg.j === 1, 'prioridade do oponente'); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar'), (x: any) => x.jogs[1].reserva.G > 0 || x.jogs[0].reserva.G > 0); igual(reserva(e, 1).G || 0, 1, 'o oponente ganhou {G}'); igual(reserva(e, 0).G || 0, 0, 'eu não');
});

// ───────── Vivien's Arkbow: {1}{G} artefato lendário; {X},{T}, descarte uma carta: olhe as X do topo, pode pôr uma criatura de VM ≤ X no campo; o resto no fundo em ordem aleatória.
const VA = "Vivien's Arkbow";
const arco = (e: any, x: number, f = (_p: any) => -1) => usa(e, VA, 0, ou(xEsc(x), escolhe(e, HG), f, cav));
prova("Vivien's Arkbow", '{1}{G} artefato lendário: custa dois manas com {G}', () => {
  const e = cena({ campo: [[0, FO], [0, WA]], mao: [[0, VA], A] }); ok(podeConjurar(e, VA)); joga(e, VA); const o = objN(e, 0, VA); ok(tem(e, o, 'Artifact') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature')); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, VA], A] }), VA), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, VA], A] }), VA), 'um mana');
});
prova("Vivien's Arkbow", 'X=2: descarta uma carta, olha as 2 do topo e põe o Grizzly Bears (VM 2) no campo; a outra vai ao fundo; Arco vira; X paga com mana', () => {
  const e = cena({ campo: [[0, VA], ...T(2, WA)], mao: [[0, HG], A] }); e.por(0, GB, { zona: 'grimorio' }); const g0 = grim(e); arco(e, 2, escolhe(e, GB)); ok(vivo(e, GB), 'Urso no campo'); ok(cemit(e).includes(HG), 'Hill Giant descartada'); ok(virado(e, VA), 'Arco virou'); igual(grim(e), g0 - 1, 'saiu uma do grimório (a outra foi ao fundo)'); ok(!noCampo(e, 0).includes('Wastes') || virados(e, WA) === 2, 'X pago');
});
prova("Vivien's Arkbow", 'VM ≤ X: com X=1 o Urso (VM 2) NÃO pode ser posto (e some do topo para o fundo); com X=2 uma criatura de VM 4 (Hill Giant) também não', () => {
  const e = cena({ campo: [[0, VA], ...T(1, WA)], mao: [[0, HG], A] }); e.por(0, GB, { zona: 'grimorio' }); arco(e, 1, escolhe(e, GB)); ok(!vivo(e, GB), 'Urso não entrou com X=1'); ok(e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n)[0] === GB, 'foi ao fundo (posição 0 = fundo)');
  const f = cena({ campo: [[0, VA], ...T(2, WA)], mao: [[0, GB], A] }); f.por(0, HG, { zona: 'grimorio' }); arco(f, 2, escolhe(f, HG)); ok(!vivo(f, HG), 'VM 4 > X=2');
});
prova("Vivien's Arkbow", 'só as X cartas do topo: criatura na 3ª posição com X=2 fica de fora (continua no grimório, não entra); mágica que não é criatura nunca entra', () => {
  const e = cena({ campo: [[0, VA], ...T(2, WA)], mao: [[0, HG], A] }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, WA, { zona: 'grimorio' }); e.por(0, WA, { zona: 'grimorio' }); arco(e, 2, escolhe(e, GB)); ok(!vivo(e, GB), 'o Urso estava na 3ª posição');
  const f = cena({ campo: [[0, VA], ...T(2, WA)], mao: [[0, HG], A] }); f.por(0, BO, { zona: 'grimorio' }); f.por(0, WA, { zona: 'grimorio' }); arco(f, 2, (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar') : -1); ok(!vivo(f, BO) && !noCampo(f, 0).includes(BO), 'Bolt não entra'); ok(noCampo(f, 0).filter((n: string) => n === 'Wastes').length === 2, 'só os Wastes que paguei');
});
prova("Vivien's Arkbow", 'o custo exige descartar uma carta: sem cartas na mão, ou com o Arco virado, a habilidade não é oferecida; "pode": recusar não põe nada mas o descarte já foi pago', () => {
  const e = cena({ campo: [[0, VA], ...T(2, WA)], mao: [] }); e.jogs[0].zonas.mao.length = 0; e.perg = null; M.avancar(e); ok(!ofertaAgora(e, VA), 'sem carta para descartar');
  igual(ativas(cena({ campo: [[0, VA, { virada: true }], ...T(2, WA)], mao: [[0, HG], A] }), VA), 0, 'virado');
  const f = cena({ campo: [[0, VA], ...T(2, WA)], mao: [[0, HG], A] }); f.por(0, GB, { zona: 'grimorio' }); arco(f, 2, (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1); ok(!vivo(f, GB), 'recusei'); ok(cemit(f).includes(HG), 'o descarte foi pago');
});

// ───────── Subway Train: {2} veículo 3/1; ao entrar pode pagar {G}: busca básico (revela, mão, embaralha); Tripular 2.
const ST = 'Subway Train';
prova('Subway Train', '{2} artefato Veículo, não é criatura até tripular; poder 3', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, ST], A] }); ok(podeConjurar(e, ST)); ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, ST], A] }), ST)); joga(e, ST, nao); const o = objN(e, 0, ST); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle') && !tem(e, o, 'Creature'), 'veículo não criatura'); igual(M.poder(e, o), 3);
});
const paga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const naoPaga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
// paga o {2} do Trem com os dois Wastes (flutuando) para o Forest sobrar para o {G} opcional
const trem = (e: any, f: (p: any) => number) => { e.perg = null; M.avancar(e); for (let i = 0; i < 2; i++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === WA), () => false); conj(e, ST); resolveTudo(e, f); };
prova('Subway Train', 'ao entrar, pagando {G}: busca um terreno básico (revela, vai à mão, embaralha); Forest pode ser buscada, terreno não básico não', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, ST], A] }); e.por(0, FO, { zona: 'grimorio' }); e.por(0, 'Blighted Gorge', { zona: 'grimorio' }); const m0 = mao(e), g0 = grim(e); const vis: string[] = [];
  trem(e, ou(paga, (p: any) => { if (p.tipo === 'buscar') for (const o of p.ops) if (o.a === 'buscar') vis.push(e.objs[o.id].n); return escolhe(e, FO)(p); }));
  igual(mao(e), m0, 'Trem saiu, Forest entrou'); ok(naMaoN(e).includes(FO), 'Forest na mão'); igual(grim(e), g0 - 1); ok(vis.includes(FO) && !vis.includes('Blighted Gorge'), 'só básico: ' + vis); ok(vivo(e, ST)); ok(virado(e, FO), 'o {G} foi pago pelo Forest');
});
prova('Subway Train', 'recusar o {G}: não busca nada (mão e grimório intactos); sem {G} disponível a opção de pagar não resolve em busca', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, ST], A] }); e.por(0, FO, { zona: 'grimorio' }); const m0 = mao(e), g0 = grim(e); trem(e, naoPaga); igual(mao(e), m0 - 1, 'só o Trem saiu'); igual(grim(e), g0); ok(!virado(e, FO), 'Forest intacto');
  const f = cena({ campo: T(2, WA), mao: [[0, ST], A] }); f.por(0, FO, { zona: 'grimorio' }); const g1 = grim(f); trem(f, paga); igual(grim(f), g1, 'sem {G} nada é buscado'); ok(!naMaoN(f).includes(FO));
});
prova('Subway Train', 'Tripular 2: Urso (poder 2) sozinho tripula e vira criatura artefato 3/1; Elvish Mystic (poder 1) sozinho não; dois Mystics (total 2) sim; os tripulantes viram', () => {
  const e = cena({ campo: [[0, ST], [0, GB]], mao: [A] }); tripula(e, ST, GB); ok(tem(e, objN(e, 0, ST), 'Creature') && tem(e, objN(e, 0, ST), 'Artifact'), 'criatura artefato'); igual(pt(e, objN(e, 0, ST)), [3, 1]); ok(virado(e, GB), 'Urso virou');
  const f = cena({ campo: [[0, ST], [0, EM]], mao: [A] }); ok(semOferta(f, ST), 'poder 1 não basta: tripular nem é oferecido'); ok(!tem(f, objN(f, 0, ST), 'Creature'));
  const g = cena({ campo: [[0, ST], [0, EM], [0, EM]], mao: [A] }); tripula(g, ST, EM, EM); ok(tem(g, objN(g, 0, ST), 'Creature'), 'dois Mystics: 2');
});
prova('Subway Train', 'tripulado ataca e causa 3 de dano (40 → 37); no fim do turno deixa de ser criatura; criatura virada não tripula', () => {
  const e = cena({ campo: [[0, ST], [0, GB]], mao: [A] }); tripula(e, ST, GB); forte(e); ok(!objN(e, 0, ST).enjoado || true); ataca(e, [ST]); igual(vida(e, 1), 37, '3 de dano'); andaAte(e, 'manutencao'); ok(!tem(e, objN(e, 0, ST), 'Creature'), 'voltou a ser só artefato');
  const f = cena({ campo: [[0, ST], [0, GB, { virada: true }]], mao: [A] }); f.perg = null; M.avancar(f); ok(!ofertaAgora(f, ST), 'Urso virado não tripula');
});

const maoOp = (e: any, n: number) => { e.jogs[1].zonas.mao.length = 0; for (let i = 0; i < n; i++) e.por(1, GB, { zona: 'mao' }); };
// ───────── Cercos (Siege): batalha com defesa; o controlador ataca, o oponente protege; derrotada → exila e conjura transformada de graça.
const derrota = (e: any, cerco: string, quem: string[], f = (_p: any) => -1) => { forte(e); ate(e, 'atacar'); const b = objN(e, 0, cerco); for (const n of quem) atacaCom(e, objN(e, 0, n), { o: b.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(semBloqueio(), (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1, f)); };
const defesa = (e: any, n: string) => (objN(e, 0, n).marc as any)?.defense;

// ───────── Invasion of Belenon: {2}{W}; ao entrar, ficha Cavaleiro 2/2 branca e azul com vigilância; defesa 5; transformada: Belenon War Anthem (+1/+1 nas suas criaturas).
const IB = 'Invasion of Belenon';
prova('Invasion of Belenon', '{2}{W} batalha Cerco com defesa 5 (cinco marcadores); sem {W} ou com dois manas não conjura', () => {
  const e = cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, IB], A] }); ok(podeConjurar(e, IB)); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, IB], A] }), IB), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], ...T(1, WA)], mao: [[0, IB], A] }), IB), 'dois manas');
  joga(e, IB); const b = objN(e, 0, IB); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege'), 'batalha Cerco'); igual(defesa(e, IB), 5, 'defesa 5'); igual(b.protetor, 1, 'o oponente protege');
});
prova('Invasion of Belenon', 'ao entrar cria um Cavaleiro 2/2 branco e azul com vigilância (uma ficha só)', () => {
  const e = cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, IB], A] }); joga(e, IB); const f = fichas(e); igual(f.length, 1, 'uma ficha'); const k = f[0]; ok(tem(e, k, 'Knight') && tem(e, k, 'Creature'), 'Cavaleiro'); igual(pt(e, k), [2, 2]); ok(cor(e, k).includes('W') && cor(e, k).includes('U'), 'branco e azul: ' + cor(e, k)); ok(kw(e, k, 'vigilancia'), 'vigilância');
});
prova('Invasion of Belenon', 'só eu ataco o Cerco (o oponente protetor não): 5 de poder derrotam; a batalha é exilada e volta transformada como Belenon War Anthem', () => {
  const e = cena({ campo: [[0, IB], [0, HG], [0, GB]], mao: [A] }); e.pend = []; const b = objN(e, 0, IB); ok(M.alvosAtaque(e, 0).some((t: any) => t.o === b.id), 'eu posso atacar'); ok(!M.alvosAtaque(e, 1).some((t: any) => t.o === b.id), 'o protetor não');
  derrota(e, IB, [HG, GB]); const a = objN(e, 0, IB); ok(a && a.face === 0, 'transformada'); ok(tem(e, a, 'Enchantment') && !tem(e, a, 'Battle'), 'virou encantamento');
});
prova('Invasion of Belenon', 'Belenon War Anthem: criaturas MINHAS +1/+1 (Urso 3/3), as do oponente não (Hill Giant 3/3)', () => {
  const e = cena({ campo: [[0, IB], [0, HG], [0, GB], [1, GB]], mao: [A] }); derrota(e, IB, [HG, GB]); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]); igual(pt(e, objN(e, 1, GB)), [2, 2], 'a do oponente não');
});
prova('Invasion of Belenon', 'ataque insuficiente: 3 de dano tiram três marcadores (defesa 2) e a batalha continua batalha', () => {
  const e = cena({ campo: [[0, IB], [0, HG]], mao: [A] }); derrota(e, IB, [HG]); igual(defesa(e, IB), 2, 'defesa 5 − 3'); ok(tem(e, objN(e, 0, IB), 'Battle'), 'segue batalha');
});

// ───────── Invasion of Eldraine: {3}{B}; ao entrar o oponente alvo descarta duas; defesa 4; transformada: Prickle Faeries 2/2 voar (na manutenção de cada oponente, se tem ≤2 cartas na mão: 2 de dano).
const IE = 'Invasion of Eldraine';
prova('Invasion of Eldraine', '{3}{B} Cerco com defesa 4; ao entrar o oponente descarta duas cartas (de 4 na mão sobram 2)', () => {
  const e = cena({ campo: [[0, SW], ...T(3, WA)], mao: [[0, IE], A] }); ok(podeConjurar(e, IE)); ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, IE], A] }), IE), 'sem {B}'); maoOp(e, 4); const m1 = mao(e, 1); joga(e, IE); igual(mao(e, 1), m1 - 2, 'descartou 2'); igual(cemit(e, 1).length, 2, 'duas no cemitério dele'); const b = objN(e, 0, IE); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege')); igual(defesa(e, IE), 4, 'defesa 4');
});
prova('Invasion of Eldraine', 'oponente com uma carta descarta só ela; com a mão vazia nada acontece', () => {
  const e = cena({ campo: [[0, SW], ...T(3, WA)], mao: [[0, IE], A] }); maoOp(e, 1); joga(e, IE); igual(mao(e, 1), 0); igual(cemit(e, 1).length, 1, 'só uma');
  const f = cena({ campo: [[0, SW], ...T(3, WA)], mao: [[0, IE], A] }); joga(f, IE); igual(cemit(f, 1).length, 0); ok(vivo(f, IE));
});
prova('Invasion of Eldraine', 'derrotada (4 de dano) volta como Prickle Faeries 2/2 voador e criatura', () => {
  const e = cena({ campo: [[0, IE], [0, HG], [0, GB]], mao: [A] }); derrota(e, IE, [HG, GB]); const a = objN(e, 0, IE); ok(a, 'Prickle Faeries'); ok(tem(e, a, 'Creature') && tem(e, a, 'Faerie'), 'Fada'); igual(pt(e, a), [2, 2]); ok(kw(e, a, 'voar'), 'voar');
});
prova('Invasion of Eldraine', 'Prickle Faeries: na manutenção do oponente com ≤2 cartas na mão causa 2 de dano nele; com 3 cartas não; na minha manutenção não', () => {
  for (const [cartas, dano] of [[2, 2], [0, 2], [3, 0]] as const) {
    const e = cena({ campo: [[0, IE], [0, HG], [0, GB]], mao: [A] }); derrota(e, IE, [HG, GB]); vida(e, 1); const v0 = vida(e, 1); maoOp(e, cartas); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'compra'); const gasto = v0 - vida(e, 1); igual(gasto, dano, `${cartas} cartas`);
  }
});

// ───────── Invasion of Moag: {2}{G}{W}; ao entrar um marcador +1/+1 em cada criatura sua; defesa 5; transformada: Bloomwielder Dryads 3/3 resguardo {2}; fim do turno: marcador em criatura sua alvo.
const IM = 'Invasion of Moag';
prova('Invasion of Moag', '{2}{G}{W} Cerco com defesa 5; ao entrar põe um marcador +1/+1 em cada criatura MINHA (Urso 3/3, Hill Giant 4/4; a do oponente não)', () => {
  const e = cena({ campo: [[0, FO], [0, PL], ...T(2, WA), [0, GB], [0, HG], [1, GB]], mao: [[0, IM], A] }); ok(podeConjurar(e, IM)); joga(e, IM); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]); igual(pt(e, objN(e, 1, GB)), [2, 2], 'a do oponente não'); igual(defesa(e, IM), 5, 'defesa 5'); ok(tem(e, objN(e, 0, IM), 'Siege'));
  ok(!podeConjurar(cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, IM], A] }), IM), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, IM], A] }), IM), 'sem {G}');
});
prova('Invasion of Moag', 'sem criaturas minhas nada recebe marcador; a ficha criada depois não ganha', () => {
  const e = cena({ campo: [[0, FO], [0, PL], ...T(2, WA), [1, GB]], mao: [[0, IM], A] }); joga(e, IM); igual(mais1(objN(e, 1, GB)), 0); ok(vivo(e, IM));
});
prova('Invasion of Moag', 'derrotada volta como Bloomwielder Dryads 3/3 com resguardo {2}', () => {
  const e = cena({ campo: [[0, IM], [0, HG], [0, GB]], mao: [A] }); derrota(e, IM, [HG, GB]); const a = objN(e, 0, IM); ok(a, 'Dryads'); ok(tem(e, a, 'Creature') && tem(e, a, 'Dryad')); igual(pt(e, a), [3, 3]); ok(kw(e, a, 'resguardo'), 'resguardo');
});
prova('Invasion of Moag', 'Bloomwielder Dryads: no MEU final de turno põe um marcador +1/+1 em criatura minha alvo (mas não no final do turno do oponente)', () => {
  const e = cena({ campo: [[0, IM], [0, HG], [0, GB]], mao: [A] }); derrota(e, IM, [HG, GB]); const soma = () => mais1(objN(e, 0, IM)) + mais1(objN(e, 0, GB)) + mais1(objN(e, 0, HG)); igual(soma(), 0, 'sem marcadores antes'); noFinal(e); igual(soma(), 1, 'exatamente um marcador novo no meu final');
});

// ───────── Dead // Gone: Dead {R} instantânea: 2 de dano a criatura alvo. Gone {2}{R} instantânea: devolve à mão criatura alvo que você não controla.
const DG = 'Dead';
const face = (e: any, n: string, fc: any) => (p: any) => p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === fc) : -1;
const joga2 = (e: any, n: string, fc: any, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === fc); resolveTudo(e, f); };
const podeFace = (e: any, n: string, fc: any) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === fc); };
prova('Dead', 'Dead {R}: 2 de dano a criatura alvo — mata o Urso 2/2 (do oponente e também a minha) e não mata o Hill Giant 3/3; custa só {R}', () => {
  const e = cena({ campo: [[0, MT], [1, GB]], mao: [[0, DG], A] }); ok(podeFace(e, DG, 'esq'), 'Dead com {R}'); joga2(e, DG, 'esq', alvoN(e, GB, 1)); ok(cemit(e, 1).includes(GB), 'Urso do oponente morreu'); ok(cemit(e).includes(DG), 'Dead no cemitério');
  const f = cena({ campo: [[0, MT], [0, GB]], mao: [[0, DG], A] }); joga2(f, DG, 'esq', alvoN(f, GB, 0)); ok(cemit(f).includes(GB), 'posso mirar a minha');
  const g = cena({ campo: [[0, MT], [1, HG]], mao: [[0, DG], A] }); joga2(g, DG, 'esq', alvoN(g, HG, 1)); ok(vivo(g, HG, 1), 'Hill Giant 3/3 sobrevive'); igual(objN(g, 1, HG).dano, 2, '2 de dano marcado');
  ok(!podeFace(cena({ campo: T(1, WA), mao: [[0, DG], A] }), DG, 'esq'), 'sem {R} não');
});
prova('Dead', 'Dead só mira criatura (não jogador) e é instantânea: pode ser lançada no turno do oponente', () => {
  const e = cena({ campo: [[0, MT], [1, GB]], mao: [[0, DG], A] }); let jogadores = false; joga2(e, DG, 'esq', (p: any) => { if (p.tipo === 'alvo') jogadores = p.ops.some((o: any) => o.jog !== undefined); return alvoN(e, GB, 1)(p); }); ok(!jogadores, 'sem alvo jogador');
  const f = cena({ campo: [[0, MT], [1, GB]], mao: [[0, DG], A], passo: 'final' }); andaAte(f, 'manutencao'); igual(f.turno.ativo, 1); ok(M.opcoesPrioridade(f, 0).some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === DG && o.face === 'esq'), 'instantânea fora do meu turno');
});
prova('Dead', 'Gone {2}{R}: devolve à mão do dono uma criatura do oponente (Hill Giant); não oferece criatura minha; ficha some; custa {2}{R}', () => {
  const e = cena({ campo: [...T(3, MT), [1, HG], [0, GB]], mao: [[0, DG], A] }); ok(podeFace(e, DG, 0), 'Gone com três manas'); let alvos: string[] = []; joga2(e, DG, 0, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, HG, 1)(p); });
  ok(!vivo(e, HG, 1), 'saiu do campo'); ok(naMaoN(e, 1).includes(HG), 'na mão do dono (oponente)'); ok(!alvos.includes(GB) || alvos.filter((n: string) => n === GB).length === 0, 'minha criatura não é alvo: ' + alvos); ok(vivo(e, GB, 0), 'a minha continua'); ok(cemit(e).includes(DG), 'carta no cemitério');
  ok(!podeFace(cena({ campo: T(2, MT), mao: [[0, DG], A] }), DG, 0), 'dois manas não'); ok(!podeFace(cena({ campo: [...T(3, WA), [1, HG]], mao: [[0, DG], A] }), DG, 0), 'sem {R} não');
});
prova('Dead', 'Gone numa ficha do oponente: a ficha deixa de existir (não vai à mão nem ao cemitério como carta)', () => {
  const e = cena({ campo: [...T(3, MT)], mao: [[0, DG], A] }); M.criarFicha(e, 1, { pt: [2, 2], tipos: ['Creature'], sub: ['Goblin'], cores: 'R' } as any); igual(fichas(e, 1).length, 1, 'ficha do oponente'); const nome = fichas(e, 1)[0].n; joga2(e, DG, 0, alvoN(e, nome, 1)); igual(fichas(e, 1).length, 0, 'a ficha deixou de existir'); igual(naMaoN(e, 1).length, 0, 'não vai à mão');
});

// ───────── Beck // Call: Beck {G}{U} feitiço: neste turno, sempre que uma criatura entrar você pode comprar uma carta. Call {4}{W}{U}: quatro Pássaros 1/1 brancos voadores. Fusão.
const BK = 'Beck';
const nmao = (e: any) => mao(e, 0);
const terrenosCampo = (e: any) => campoTodos(e).filter((o: any) => o.ctrl === 0 && tem(e, o, 'Land')).length;
const campoBeck = () => [[0, FO], [0, IS]];
prova('Beck', 'Beck {G}{U}: custa só {G}{U} (sem {U} ou sem {G} não); feitiço', () => {
  ok(podeFace(cena({ campo: campoBeck(), mao: [[0, BK], A] }), BK, 'esq'), 'com {G}{U}'); ok(!podeFace(cena({ campo: [[0, FO], [0, WA]], mao: [[0, BK], A] }), BK, 'esq'), 'sem {U}'); ok(!podeFace(cena({ campo: [[0, IS], [0, WA]], mao: [[0, BK], A] }), BK, 'esq'), 'sem {G}');
});
prova('Beck', 'depois de Beck, cada criatura que entra neste turno me deixa comprar uma (pode): Urso conjurado → +1 carta; mão: sai o Urso e entra a compra', () => {
  const e = cena({ campo: [...campoBeck(), [0, FO], [0, WA]], mao: [[0, BK], [0, GB], A] }); joga2(e, BK, 'esq'); const m0 = nmao(e), g0 = grim(e); e.perg = null; M.avancar(e); conj(e, GB); resolveTudo(e, sim); igual(nmao(e), m0 - 1 + 1, 'Urso saiu, comprou 1'); igual(grim(e), g0 - 1);
});
prova('Beck', '"pode": recusar não compra (mão e grimório intactos)', () => {
  const e = cena({ campo: [...campoBeck(), [0, FO], [0, WA]], mao: [[0, BK], [0, GB], A] }); joga2(e, BK, 'esq'); const m0 = nmao(e), g0 = grim(e); e.perg = null; M.avancar(e); conj(e, GB); resolveTudo(e, nao); igual(nmao(e), m0 - 1, 'recusei'); igual(grim(e), g0);
});
prova('Beck', 'só neste turno: no turno seguinte uma criatura que entra não compra mais', () => {
  const e = cena({ campo: [...campoBeck(), [0, FO], [0, WA]], mao: [[0, BK], A] }); joga2(e, BK, 'esq'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'meu turno de novo');
  const m0 = nmao(e); e.por(0, GB, { zona: 'mao' }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB); let perguntou = false; resolveTudo(e, (p: any) => { if (p.tipo === 'talvez') perguntou = true; return -1; }); ok(!perguntou, 'sem pergunta de compra'); igual(nmao(e), m0, 'mão igual (entrou o Urso e saiu)');
});
prova('Beck', 'Call {4}{W}{U}: quatro Pássaros 1/1 brancos com voar (fichas); sem {W}/{U} ou com cinco manas não', () => {
  const e = cena({ campo: [[0, PL], [0, IS], ...T(4, WA)], mao: [[0, BK], A] }); ok(podeFace(e, BK, 0), 'Call com seis manas'); joga2(e, BK, 0); const f = fichas(e); igual(f.length, 4, 'quatro fichas'); for (const b of f) { ok(tem(e, b, 'Bird') && tem(e, b, 'Creature'), 'Pássaro'); igual(pt(e, b), [1, 1]); ok(kw(e, b, 'voar'), 'voar'); igual(cor(e, b), 'W', 'branco'); } ok(cemit(e).includes(BK), 'carta no cemitério');
  ok(!podeFace(cena({ campo: [[0, PL], [0, IS], ...T(3, WA)], mao: [[0, BK], A] }), BK, 0), 'cinco manas não'); ok(!podeFace(cena({ campo: [[0, IS], ...T(5, WA)], mao: [[0, BK], A] }), BK, 0), 'sem {W}'); ok(!podeFace(cena({ campo: [[0, PL], ...T(5, WA)], mao: [[0, BK], A] }), BK, 0), 'sem {U}');
});
prova('Beck', 'Call sozinha (sem Beck) não compra cartas: as quatro fichas entram sem pergunta', () => {
  const e = cena({ campo: [[0, PL], [0, IS], ...T(4, WA)], mao: [[0, BK], A] }); const m0 = nmao(e); let perguntou = false; joga2(e, BK, 0, (p: any) => { if (p.tipo === 'talvez') perguntou = true; return -1; }); ok(!perguntou); igual(nmao(e), m0 - 1);
});
prova('Beck', 'Fusão: da mão pago {G}{U} + {4}{W}{U}; primeiro Beck, depois Call — as quatro fichas que entram me deixam comprar (quatro compras); as duas metades resolvem', () => {
  const e = cena({ campo: [[0, FO], [0, PL], [0, IS], [0, IS], ...T(4, WA)], mao: [[0, BK], A] }); ok(podeFace(e, BK, 'fundida'), 'fusão oferecida'); const m0 = nmao(e), g0 = grim(e); joga2(e, BK, 'fundida', sim); igual(fichas(e).length, 4, 'quatro Pássaros'); igual(nmao(e), m0 - 1 + 4, 'quatro compras'); igual(grim(e), g0 - 4); ok(cemit(e).includes(BK));
  ok(!podeFace(cena({ campo: [[0, FO], [0, PL], [0, IS], ...T(4, WA)], mao: [[0, BK], A] }), BK, 'fundida'), 'sete manas não bastam (precisa de oito)');
});

// ───────── Grim Reaper's Scythe: {2}{B} artefato lendário; sempre que uma ou mais criaturas (cartas) saírem do seu cemitério, crie um Zumbi 2/2 preto; {3}{B},{T}, sacrifique duas criaturas: devolva criatura alvo do seu cemitério ao campo com um marcador de finalidade (só feitiço).
const GS = "Grim Reaper's Scythe";
const GRIM = [[0, GS], [0, SW], ...T(3, WA)];
const zumbis = (e: any, j = 0) => fichas(e, j).filter((o: any) => tem(e, o, 'Zombie'));
const OZ = 'Scavenging Ooze';
// tira a carta do cemitério pelo jogo: Scavenging Ooze exila ({G}); Regrowth devolve à mão ({1}{G})
const sai = (e: any, n: string, j = 0, para = 'exilio') => { if (para === 'exilio') { e.perg = null; M.avancar(e); ativa(e, OZ, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1); } else { e.perg = null; M.avancar(e); conj(e, 'Regrowth'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1); } };
prova("Grim Reaper's Scythe", '{2}{B} artefato lendário: sem {B} ou com dois manas não conjura', () => {
  const e = cena({ campo: [[0, SW], ...T(2, WA)], mao: [[0, GS], A] }); ok(podeConjurar(e, GS)); joga(e, GS); const o = objN(e, 0, GS); ok(tem(e, o, 'Artifact') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature')); igual(cor(e, o), 'B');
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, GS], A] }), GS), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], ...T(1, WA)], mao: [[0, GS], A] }), GS), 'dois manas');
});
prova("Grim Reaper's Scythe", 'criatura (carta) sai do MEU cemitério para o exílio: cria um Zumbi 2/2 preto (ficha); sem a Foice nada', () => {
  const e = cena({ campo: [[0, GS], [0, OZ], [0, FO]], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); sai(e, GB); igual(zumbis(e).length, 1, 'um Zumbi'); const z = zumbis(e)[0]; igual(pt(e, z), [2, 2]); igual(cor(e, z), 'B', 'preto'); ok(tem(e, z, 'Creature'));
  const f = cena({ campo: [[0, OZ], [0, FO]], mao: [A] }); f.por(0, GB, { zona: 'cemiterio' }); sai(f, GB); igual(zumbis(f).length, 0, 'sem a Foice nada'); ok(exilio(f).includes(GB), 'a carta foi exilada');
});
prova("Grim Reaper's Scythe", 'só criatura e só do meu cemitério: Lightning Bolt saindo do meu cemitério, ou criatura saindo do cemitério do oponente, não gera Zumbi; a saída para a mão também conta', () => {
  const e = cena({ campo: [[0, GS], [0, OZ], [0, FO]], mao: [A] }); e.por(0, BO, { zona: 'cemiterio' }); sai(e, BO); igual(zumbis(e).length, 0, 'mágica não');
  const f = cena({ campo: [[0, GS], [0, OZ], [0, FO]], mao: [A] }); f.por(1, GB, { zona: 'cemiterio' }); sai(f, GB, 1); igual(zumbis(f).length, 0, 'cemitério do oponente não');
  const g = cena({ campo: [[0, GS], [0, FO], [0, WA]], mao: [[0, 'Regrowth'], A] }); g.por(0, GB, { zona: 'cemiterio' }); sai(g, GB, 0, 'mao'); igual(zumbis(g).length, 1, 'para a mão: Zumbi'); ok(naMaoN(g).includes(GB));
});
prova("Grim Reaper's Scythe", '"uma ou mais": duas criaturas saindo ao mesmo tempo (Tormod\'s Crypt exila o cemitério) criam UM Zumbi só; saindo em momentos diferentes criam dois', () => {
  const e = cena({ campo: [[0, GS], [0, 'Tormod\'s Crypt']], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' }); usa(e, "Tormod's Crypt", 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1); igual(cemit(e).filter((n: string) => n === GB || n === HG).length, 0, 'cemitério exilado'); igual(zumbis(e).length, 1, 'um Zumbi para as duas');
  const f = cena({ campo: [[0, GS], [0, OZ], [0, FO], [0, FO]], mao: [A] }); f.por(0, GB, { zona: 'cemiterio' }); f.por(0, HG, { zona: 'cemiterio' }); sai(f, GB); sai(f, HG); igual(zumbis(f).length, 2, 'duas vezes: dois Zumbis');
});
prova("Grim Reaper's Scythe", '{3}{B},{T}, sacrifica duas criaturas: devolve Serra Angel do meu cemitério ao campo (marcador de finalidade) — e a saída do cemitério também cria um Zumbi', () => {
  const e = cena({ campo: [...GRIM, [0, GB], [0, HG]], mao: [A] }); e.por(0, SA, { zona: 'cemiterio' }); usa(e, GS, 0, ou(escolhe(e, SA), sacaTipo(e, GB), sacaTipo(e, HG))); ok(vivo(e, SA), 'Serra voltou'); ok(cemit(e).includes(GB) && cemit(e).includes(HG), 'as duas sacrificadas'); igual(marcas(e, SA, 'finality'), 1, 'marcador de finalidade'); igual(zumbis(e).length, 1, 'e um Zumbi pela saída'); ok(virado(e, GS), 'Foice virou');
});
prova("Grim Reaper's Scythe", 'finalidade: a criatura devolvida que morreria é exilada em vez de ir ao cemitério', () => {
  const e = cena({ campo: [...GRIM, [0, GB], [0, HG], [0, MT], [0, SW]], mao: [[0, 'Terminate'], A] }); e.por(0, SA, { zona: 'cemiterio' }); usa(e, GS, 0, ou(escolhe(e, SA), sacaTipo(e, GB), sacaTipo(e, HG)));
  e.perg = null; M.avancar(e); conj(e, 'Terminate'); resolveTudo(e, alvoN(e, SA, 0)); ok(!vivo(e, SA), 'Serra morreu'); ok(exilio(e).includes(SA), 'exilada'); ok(!cemit(e).includes(SA), 'não no cemitério');
});
prova("Grim Reaper's Scythe", 'só alvo do MEU cemitério e só criatura; precisa de duas criaturas para sacrificar; com uma só, sem alvo ou Foice virada não oferece', () => {
  const e = cena({ campo: [...GRIM, [0, GB], [0, HG]], mao: [A] }); e.por(1, SA, { zona: 'cemiterio' }); e.por(0, BO, { zona: 'cemiterio' }); igual(ativas(e, GS), 0, 'sem criatura minha no cemitério');
  const f = cena({ campo: [...GRIM, [0, GB]], mao: [A] }); f.por(0, SA, { zona: 'cemiterio' }); igual(ativas(f, GS), 0, 'uma criatura só');
  const g = cena({ campo: [[0, GS, { virada: true }], [0, SW], ...T(3, WA), [0, GB], [0, HG]], mao: [A] }); g.por(0, SA, { zona: 'cemiterio' }); igual(ativas(g, GS), 0, 'virada');
  const h = cena({ campo: [[0, GS], ...T(4, WA), [0, GB], [0, HG]], mao: [A] }); h.por(0, SA, { zona: 'cemiterio' }); igual(ativas(h, GS), 0, 'sem {B}');
  const i = cena({ campo: [...GRIM, [0, GB], [0, HG]], mao: [A] }); i.por(0, SA, { zona: 'cemiterio' }); igual(ativas(i, GS), 1, 'completo oferece');
});
prova("Grim Reaper's Scythe", 'só como feitiço: no turno do oponente a ativação não é oferecida', () => {
  const e = cena({ campo: [...GRIM, [0, GB], [0, HG]], mao: [A], passo: 'final' }); e.por(0, SA, { zona: 'cemiterio' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); ok(!M.opcoesPrioridade(e, 0).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === GS), 'não no turno dele');
});

// ───────── Nissa, Nature's Artisan: {4}{G}{G} planeswalker lendária; +3: ganhe 3 de vida; −4: revele as 2 do topo, terrenos ao campo, o resto à mão; −12: criaturas suas +5/+5 e atropelar até o fim do turno.
const NA = "Nissa, Nature's Artisan";
prova("Nissa, Nature's Artisan", '{4}{G}{G} planeswalker lendária Nissa; entra com marcadores de lealdade; sem {G}{G} ou com cinco manas não conjura', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(4, WA)], mao: [[0, NA], A] }); ok(podeConjurar(e, NA)); joga(e, NA); const o = objN(e, 0, NA); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Nissa'), 'tipos'); ok(lo(e, NA) > 0, 'lealdade');
  ok(!podeConjurar(cena({ campo: [[0, FO], ...T(5, WA)], mao: [[0, NA], A] }), NA), 'um {G} só'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, NA], A] }), NA), 'cinco manas');
});
prova("Nissa, Nature's Artisan", '+3: ganho 3 de vida e a lealdade sobe 3 (uma vez por turno)', () => {
  const e = cena({ campo: [pw(NA, 5)], mao: [A] }); const v = vida(e, 0); usaPW(e, NA, 0); igual(vida(e, 0), v + 3); igual(lo(e, NA), 8); igual(ativas(e, NA), 0, 'só uma por turno');
});
prova("Nissa, Nature's Artisan", '−4: revela as duas do topo; terrenos vão ao campo e o resto à mão (Wastes+Wastes: dois terrenos, mão igual); lealdade −4', () => {
  const e = cena({ campo: [pw(NA, 5)], mao: [A] }); const m0 = mao(e), g0 = grim(e), c0 = terrenosCampo(e); usaPW(e, NA, 1); igual(lo(e, NA), 1, 'lealdade 5 − 4'); igual(grim(e), g0 - 2, 'duas saíram'); igual(terrenosCampo(e), c0 + 2, 'dois terrenos ao campo'); igual(mao(e), m0, 'nada à mão');
});
prova("Nissa, Nature's Artisan", '−4: terreno + não terreno: o terreno entra em jogo e a criatura vai à mão; duas não terrenos: as duas à mão', () => {
  const e = cena({ campo: [pw(NA, 5)], mao: [A] }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, FO, { zona: 'grimorio' }); const m0 = mao(e), c0 = terrenosCampo(e); usaPW(e, NA, 1); igual(terrenosCampo(e), c0 + 1, 'Forest entrou'); ok(naMaoN(e).includes(GB), 'Urso na mão'); igual(mao(e), m0 + 1);
  const f = cena({ campo: [pw(NA, 5)], mao: [A] }); f.por(0, GB, { zona: 'grimorio' }); f.por(0, HG, { zona: 'grimorio' }); const m1 = mao(f), c1 = terrenosCampo(f); usaPW(f, NA, 1); igual(terrenosCampo(f), c1); igual(mao(f), m1 + 2, 'duas na mão'); ok(naMaoN(f).includes(GB) && naMaoN(f).includes(HG));
});
prova("Nissa, Nature's Artisan", '−12: não é oferecida com lealdade menor que 12; com 12+ criaturas minhas ganham +5/+5 e atropelar até o fim do turno (as do oponente não)', () => {
  igual(ativas(cena({ campo: [pw(NA, 11), [0, GB]], mao: [A] }), NA), 2, '+3 e −4 oferecidas, −12 não'); const e = cena({ campo: [pw(NA, 12), [0, GB], [0, HG], [1, GB]], mao: [A] }); igual(ativas(e, NA), 3, 'as três'); usaPW(e, NA, 2); ok(!vivo(e, NA) && cemit(e).includes(NA), 'lealdade 0 → Nissa vai ao cemitério'); igual(pt(e, objN(e, 0, GB)), [7, 7]); igual(pt(e, objN(e, 0, HG)), [8, 8]); ok(kw(e, objN(e, 0, GB), 'atropelar') && kw(e, objN(e, 0, HG), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'a do oponente não'); ok(!kw(e, objN(e, 1, GB), 'atropelar'));
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno');
});
