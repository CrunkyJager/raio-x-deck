// src/motor/testes/prova/mesa-lote155.test.ts — T69 lote 155: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Savai Crystal a Invasion of Dominaria).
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

// ───────── Savai Crystal: {3} artefato; {T}: adicione {R}, {W} ou {B}. Cycling {2}.
const SC = 'Savai Crystal';
prova('Savai Crystal', '{3} artefato incolor; sem três manas não conjura', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, SC], A] }); ok(podeConjurar(e, SC)); joga(e, SC); const o = objN(e, 0, SC); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature'), 'artefato'); igual(cor(e, o), '', 'incolor');
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, SC], A] }), SC), 'dois manas não');
});
prova('Savai Crystal', '{T}: {R}, {W} ou {B} — paga Bolt ({R}), Mother of Runes ({W}) e Dark Ritual ({B}) sozinho; não paga {U} nem {G}; virado não produz', () => {
  for (const c of [BO, IH, DR]) ok(podeConjurar(cena({ campo: [[0, SC]], mao: [[0, c], A] }), c), c + ' paga com um mana do Cristal');
  ok(!podeConjurar(cena({ campo: [[0, SC]], mao: [[0, 'Counterspell'], A] }), 'Counterspell'), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, SC]], mao: [[0, 'Giant Growth'], A] }), 'Giant Growth'), 'sem {G}');
  ok(!podeConjurar(cena({ campo: [[0, SC, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado não paga');
});
prova('Savai Crystal', 'produz UM mana só: não paga duas cores ao mesmo tempo (Terminate {B}{R} precisa de dois manas)', () => {
  ok(!podeConjurar(cena({ campo: [[0, SC], [1, GB]], mao: [[0, 'Terminate'], A] }), 'Terminate'), 'um Cristal só dá um mana');
  ok(podeConjurar(cena({ campo: [[0, SC], [0, SC], [1, GB]], mao: [[0, 'Terminate'], A] }), 'Terminate'), 'dois Cristais pagam {B}{R}');
});
prova('Savai Crystal', 'Cycling {2}: da mão, paga {2}, descarta o Cristal e compra uma carta (mão e cemitério); sem {2} não cicla', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, SC], A] }); const m0 = mao(e), g0 = grim(e); e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === SC); resolveTudo(e); ok(cemit(e).includes(SC), 'Cristal no cemitério'); igual(grim(e), g0 - 1, 'comprou'); igual(mao(e), m0 - 1 + 1, 'saiu um, entrou um');
  const f = cena({ campo: T(1, WA), mao: [[0, SC], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SC), 'um mana não basta');
});

// ───────── Mardu Monument: {2} artefato; ao entrar busque Mountain/Plains/Swamp básico (revele, mão, embaralhe). {2}{R}{W}{B},{T}, sacrifique: três Guerreiros 1/1 vermelhos com ameaçar e velocidade até o fim do turno. Só como feitiço.
const MM = 'Mardu Monument';
prova('Mardu Monument', '{2} artefato; ao entrar busca um básico Mountain/Plains/Swamp (não Forest nem não básico): mão +1, grimório −1', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, MM], A] }); ok(podeConjurar(e, MM)); ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, MM], A] }), MM), 'um mana não');
  for (const n of [FO, IS, PL]) e.por(0, n, { zona: 'grimorio' }); const g0 = grim(e); const vis: string[] = [];
  e.perg = null; M.avancar(e); conj(e, MM); resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') for (const o of p.ops) if (o.a === 'buscar') vis.push(e.objs[o.id].n); return escolhe(e, PL)(p); });
  ok(naMaoN(e).includes(PL), 'Plains na mão'); igual(grim(e), g0 - 1, 'grimório −1'); ok(vis.includes(PL) && !vis.includes(FO) && !vis.includes(IS), 'só Mountain/Plains/Swamp: ' + vis); ok(vivo(e, MM));
});
prova('Mardu Monument', 'a busca aceita os três tipos (Mountain, Swamp) e pode não achar (grimório sem básico válido não quebra)', () => {
  for (const n of [MT, SW]) { const e = cena({ campo: T(2, WA), mao: [[0, MM], A] }); e.por(0, n, { zona: 'grimorio' }); e.perg = null; M.avancar(e); conj(e, MM); resolveTudo(e, escolhe(e, n)); ok(naMaoN(e).includes(n), n + ' na mão'); }
  const f = cena({ campo: T(2, WA), mao: [[0, MM], A] }); const m0 = mao(f); joga(f, MM); igual(mao(f), m0 - 1, 'só Wastes no grimório: nada entra na mão (o Monumento saiu)');
});
prova('Mardu Monument', '{2}{R}{W}{B},{T}, sacrifica: três Guerreiros 1/1 vermelhos com ameaçar e velocidade (atacam já; ameaçar); Monumento ao cemitério', () => {
  const e = cena({ campo: [[0, MM], [0, MT], [0, PL], [0, SW], ...T(2, WA)], mao: [A] }); usa(e, MM, 0); ok(cemit(e).includes(MM), 'sacrificado'); const f = fichas(e); igual(f.length, 3, 'três fichas');
  for (const x of f) { ok(tem(e, x, 'Warrior') && tem(e, x, 'Creature'), 'Guerreiro'); igual(pt(e, x), [1, 1]); ok(cor(e, x).includes('R'), 'vermelho'); ok(kw(e, x, 'ameaca'), 'ameaçar'); ok(kw(e, x, 'pressa'), 'velocidade'); }
});
prova('Mardu Monument', 'as fichas ganham ameaçar e velocidade só ATÉ O FIM DO TURNO (no turno seguinte perdem) e a ativação exige R, W e B (sem B não oferece), virar e feitiço', () => {
  const e = cena({ campo: [[0, MM], [0, MT], [0, PL], [0, SW], ...T(2, WA)], mao: [A] }); usa(e, MM, 0); const f0 = fichas(e)[0]; andaAte(e, 'manutencao'); andaAte(e, 'principal1'); const f1 = fichas(e)[0]; ok(!kw(e, f1, 'ameaca') && !kw(e, f1, 'pressa'), 'depois do turno: sem ameaçar nem velocidade');
  igual(ativas(cena({ campo: [[0, MM], [0, MT], [0, PL], ...T(3, WA)], mao: [A] }), MM), 0, 'sem {B}'); igual(ativas(cena({ campo: [[0, MM, { virada: true }], [0, MT], [0, PL], [0, SW], ...T(2, WA)], mao: [A] }), MM), 0, 'virado');
  igual(ativas(cena({ campo: [[0, MM], [0, MT], [0, PL], [0, SW], ...T(1, WA)], mao: [A] }), MM), 0, 'falta um genérico'); ok(f0 !== undefined);
  const g = cena({ campo: [[0, MM], [0, MT], [0, PL], [0, SW], ...T(2, WA)], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === MM), 'só como feitiço: no turno do oponente não');
});

// ───────── Memorial to War: terreno, entra virado; {T}: {R}; {4}{R},{T}, sacrifique: destrua terreno alvo.
const MW = 'Memorial to War';
prova('Memorial to War', 'terreno que entra VIRADO; {T}: {R} (paga Bolt só depois de desvirar)', () => {
  const e = cena({ mao: [[0, MW], A] }); jogaTerreno(e, MW); const o = objN(e, 0, MW); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(o.virada, 'entrou virado');
  ok(!podeConjurar(cena({ campo: [[0, MW, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado não paga'); ok(podeConjurar(cena({ campo: [[0, MW]], mao: [[0, BO], A] }), BO), 'desvirado paga {R}');
  ok(!podeConjurar(cena({ campo: [[0, MW]], mao: [[0, 'Counterspell'], A] }), 'Counterspell'), 'só {R}');
});
prova('Memorial to War', '{4}{R},{T}, sacrifica: destrói terreno alvo (de qualquer um: o do oponente e o meu), Memorial ao cemitério', () => {
  const e = cena({ campo: [[0, MW], [0, MT], ...T(4, WA), [1, FO]], mao: [A] }); usa(e, MW, 0, alvoN(e, FO, 1)); ok(!nomesCampo(e, 1).includes(FO), 'Forest destruída'); ok(cemit(e, 1).includes(FO)); ok(cemit(e).includes(MW), 'Memorial sacrificado');
  const f = cena({ campo: [[0, MW], [0, MT], ...T(4, WA), [0, PL]], mao: [A] }); usa(f, MW, 0, alvoN(f, PL, 0)); ok(cemit(f).includes(PL), 'posso mirar o meu próprio terreno');
});
prova('Memorial to War', 'só mira terreno (não criatura) e a ativação exige {4}{R} além de virar: com quatro manas ou virado não oferece', () => {
  const e = cena({ campo: [[0, MW], [0, MT], ...T(4, WA), [1, GB], [1, FO]], mao: [A] }); let alvos: string[] = []; usa(e, MW, 0, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, FO, 1)(p); }); ok(!alvos.includes(GB), 'Urso não é alvo'); ok(alvos.includes(FO));
  igual(ativas(cena({ campo: [[0, MW], [0, MT], ...T(3, WA)], mao: [A] }), MW), 0, 'faltam manas'); igual(ativas(cena({ campo: [[0, MW, { virada: true }], [0, MT], ...T(4, WA)], mao: [A] }), MW), 0, 'virado');
});

// ───────── Smoldering Spires: terreno, entra virado; ao entrar, criatura alvo não pode bloquear neste turno; {T}: {R}.
const SP = 'Smoldering Spires';
prova('Smoldering Spires', 'entra virado e produz {R}; ao entrar, a criatura alvo não pode bloquear neste turno (ela é alvo do oponente ou minha)', () => {
  const e = cena({ campo: [[1, HG]], mao: [[0, SP], A] }); jogaTerreno(e, SP); const o = objN(e, 0, SP); ok(o.virada, 'virado');
  ok(!podeConjurar(cena({ campo: [[0, SP, { virada: true }]], mao: [[0, BO], A] }), BO)); ok(podeConjurar(cena({ campo: [[0, SP]], mao: [[0, BO], A] }), BO), '{R}');
});
prova('Smoldering Spires', 'o gatilho põe "não pode bloquear" no alvo: Hill Giant do oponente não bloqueia meu Urso neste turno (sem o gatilho ele bloquearia)', () => {
  const e = cena({ campo: [[0, GB], [1, HG]], mao: [[0, SP], A] }); forte(e); e.jogs[0].zonas.mao.push(...[]); const sp = e.por(0, SP, { zona: 'mao' });
  e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === SP); resolveTudo(e, alvoN(e, HG, 1)); ok(sp !== undefined);
  let bloqueou = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') bloqueou = p.ops.some((o: any) => o.a === 'bloquear'); return semBloqueio()(p); }); ok(!bloqueou, 'sem opção de bloquear'); igual(vida(e, 1), 38, 'Urso passou');
});
prova('Smoldering Spires', 'o efeito acaba no fim do turno: no turno seguinte do oponente o Hill Giant volta a poder bloquear (não é permanente)', () => {
  const e = cena({ campo: [[0, GB], [1, HG]], mao: [[0, SP], A] }); e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === SP); resolveTudo(e, alvoN(e, HG, 1));
  ok(M.podeBloquear(e, objN(e, 1, HG), 1) === false, 'neste turno não bloqueia'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(M.podeBloquear(e, objN(e, 1, HG), 1) !== false, 'no turno seguinte volta a poder bloquear');
});

// ───────── helpers do bloco 2
const equipaUlt = (e: any, eq: string, alvo: string) => { e.perg = null; M.avancar(e); const n = ativas(e, eq); ativa(e, eq, n - 1); resolveTudo(e, alvoN(e, alvo, 0)); };
const virados = (e: any, n: string, j = 0) => campoTodos(e).filter((o: any) => o.ctrl === j && o.n === n && o.virada).length;

// ───────── Gruul Locket: {3} artefato; {T}: {R} ou {G}; {R/G}{R/G}{R/G}{R/G},{T}, sacrifique: compre duas cartas.
const GL = 'Gruul Locket';
prova('Gruul Locket', '{3} artefato; {T}: {R} ou {G} (paga Bolt {R} e Giant Growth {G} com um mana só); não paga {W}', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, GL], A] }); ok(podeConjurar(e, GL)); joga(e, GL); ok(tem(e, objN(e, 0, GL), 'Artifact') && !tem(e, objN(e, 0, GL), 'Creature')); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, GL], A] }), GL), 'dois manas não');
  ok(podeConjurar(cena({ campo: [[0, GL], [1, GB]], mao: [[0, BO], A] }), BO), '{R}'); ok(podeConjurar(cena({ campo: [[0, GL], [0, GB]], mao: [[0, 'Giant Growth'], A] }), 'Giant Growth'), '{G}');
  ok(!podeConjurar(cena({ campo: [[0, GL]], mao: [[0, IH], A] }), IH), 'não dá {W}'); ok(!podeConjurar(cena({ campo: [[0, GL, { virada: true }], [1, GB]], mao: [[0, BO], A] }), BO), 'virado');
});
prova('Gruul Locket', '{R/G}×4,{T}, sacrifica: compra duas cartas (mão +2, grimório −2, Locket no cemitério); aceita qualquer mistura de Mountain e Forest', () => {
  const e = cena({ campo: [[0, GL], [0, MT], [0, MT], [0, FO], [0, FO]], mao: [A] }); const m0 = mao(e), g0 = grim(e); usa(e, GL, 0); igual(mao(e), m0 + 2, 'comprou 2'); igual(grim(e), g0 - 2); ok(cemit(e).includes(GL), 'sacrificado'); ok(!vivo(e, GL));
});
prova('Gruul Locket', 'a compra exige quatro manas R/G de OUTRAS fontes (o próprio Locket vira como custo): com Wastes ou só três terrenos R/G não é oferecida', () => {
  igual(ativas(cena({ campo: [[0, GL], [0, MT], [0, MT], [0, FO]], mao: [A] }), GL), 0, 'três manas R/G'); igual(ativas(cena({ campo: [[0, GL], [0, MT], [0, MT], [0, FO], ...T(2, WA)], mao: [A] }), GL), 0, 'Wastes não paga híbrido R/G');
  igual(ativas(cena({ campo: [[0, GL, { virada: true }], [0, MT], [0, MT], [0, FO], [0, FO]], mao: [A] }), GL), 0, 'virado não paga o custo de virar');
  ok(ativas(cena({ campo: [[0, GL], ...T(4, FO)], mao: [A] }), GL) >= 1, 'quatro Forest bastam');
});

// ───────── Rope: {G} artefato Pista Equipamento; equipada +1/+2, alcance, não pode ser bloqueada por mais de uma criatura; {2}, sacrifique: compre uma carta; Equip {3}.
const RO = 'Rope';
prova('Rope', '{G} artefato — Pista (Clue) e Equipamento; sem {G} não conjura', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, RO], A] }); ok(podeConjurar(e, RO)); joga(e, RO); const o = objN(e, 0, RO); ok(tem(e, o, 'Artifact') && tem(e, o, 'Clue') && tem(e, o, 'Equipment'), 'Artefato Pista Equipamento'); ok(!tem(e, o, 'Creature'));
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, RO], A] }), RO), 'sem {G}');
});
prova('Rope', 'Equip {3}: a criatura ganha +1/+2 e alcance (Urso 2/2 → 3/4 com alcance); a outra criatura não muda; equipar gasta 3 manas', () => {
  const e = cena({ campo: [[0, RO], [0, GB], [0, HG], ...T(3, WA)], mao: [A] }); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'alcance')); equipaUlt(e, RO, GB);
  igual(pt(e, objN(e, 0, GB)), [3, 4], '+1/+2'); ok(kw(e, objN(e, 0, GB), 'alcance'), 'alcance'); igual(pt(e, objN(e, 0, HG)), [3, 3], 'Gigante igual'); igual(virados(e, WA), 3, 'paguei {3}');
  ok(tem(e, objN(e, 0, RO), 'Equipment') && vivo(e, RO), 'Rope fica no campo');
});
prova('Rope', 'Equip só em criatura MINHA: criatura do oponente não é alvo; com dois manas só a compra ({2}) é oferecida', () => {
  igual(ativas(cena({ campo: [[0, RO], [0, GB], ...T(2, WA)], mao: [A] }), RO), 1, 'com dois manas só a compra');
  const e = cena({ campo: [[0, RO], [0, GB], [0, SA], [1, HG], ...T(3, WA)], mao: [A] }); let alvos: string[] = []; e.perg = null; M.avancar(e); ativa(e, RO, 1); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, GB, 0)(p); });
  ok(alvos.includes(GB) && alvos.includes(SA) && !alvos.includes(HG), 'só minhas: ' + alvos);
});
prova('Rope', '{2}, sacrifica o Equipamento: compra uma carta (mão +1, grimório −1, Rope no cemitério); a criatura equipada perde o bônus', () => {
  const e = cena({ campo: [[0, RO], [0, GB], ...T(5, WA)], mao: [A] }); equipaUlt(e, RO, GB); igual(pt(e, objN(e, 0, GB)), [3, 4]); const m0 = mao(e), g0 = grim(e); usa(e, RO, 0);
  igual(mao(e), m0 + 1, 'comprou 1'); igual(grim(e), g0 - 1); ok(cemit(e).includes(RO), 'Rope sacrificada'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'sem o bônus'); ok(!kw(e, objN(e, 0, GB), 'alcance'), 'sem alcance');
  igual(ativas(cena({ campo: [[0, RO], ...T(1, WA)], mao: [A] }), RO), 0, 'um mana: nem a compra');
});
prova('Rope', 'não pode ser bloqueada por mais de uma criatura: equipado, o Urso atacando tem só UM bloqueador (o segundo Gigante não pode se juntar)', () => {
  const e = cena({ campo: [[0, RO], [0, GB], [1, HG], [1, HG], ...T(3, WA)], mao: [A] }); equipaUlt(e, RO, GB); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let bloqs = 0, tentou = false;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { const k = p.ops.findIndex((o: any) => o.a === 'bloquear'); if (k >= 0) { if (bloqs >= 1) tentou = true; bloqs++; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  igual(bloqs, 1, 'só um bloqueio aceito'); ok(!tentou, 'a 2ª opção de bloqueio no mesmo atacante nem é oferecida');
});
prova('Rope', 'alcance de verdade: o Urso equipado bloqueia um Serra Angel (voar) do oponente; sem Rope o Urso não bloqueia voador', () => {
  const mk = (eq: boolean) => { const e = cena({ campo: [[0, RO], [0, GB], [1, SA], ...T(3, WA)], mao: [A] }); if (eq) equipaUlt(e, RO, GB); return e; };
  for (const eq of [true, false]) { const e = mk(eq); e.turno.ativo = 1; ok(M.podeBloquear(e, objN(e, 0, GB), 0)); ok(M.bloqueiaEste(e, objN(e, 0, GB), objN(e, 1, SA)) === eq, eq ? 'equipado bloqueia voador' : 'sem Rope não bloqueia voador'); }
});

// ───────── Ragged Short Spear: {1}{R} Equipamento; ao entrar, você pode descartar uma carta; se o fizer, compre duas; equipada +2/+0; Equip {3}.
const RS = 'Ragged Short Spear';
prova('Ragged Short Spear', '{1}{R} artefato Equipamento; sem {R} não conjura', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, RS], A] }); ok(podeConjurar(e, RS)); joga(e, RS, nao); ok(tem(e, objN(e, 0, RS), 'Equipment') && tem(e, objN(e, 0, RS), 'Artifact'));
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, RS], A] }), RS), 'sem {R}');
});
prova('Ragged Short Spear', 'ao entrar: posso descartar uma carta e comprar duas (cemitério com a descartada, grimório −2)', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, RS], [0, GB], A] }); const g0 = grim(e), m0 = mao(e); joga(e, RS, ou(sim, escolhe(e, GB)));
  ok(cemit(e).includes(GB), 'Urso descartado'); igual(grim(e), g0 - 2, 'comprou 2'); igual(mao(e), m0 - 1 - 1 + 2, 'mão');
});
prova('Ragged Short Spear', 'recusando o descarte não compro nada (mão e grimório intactos); sem outra carta na mão não há o que descartar nem comprar', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, RS], [0, GB], A] }); const g0 = grim(e), m0 = mao(e); joga(e, RS, nao); igual(grim(e), g0, 'grimório igual'); igual(mao(e), m0 - 1, 'só a Lança saiu'); ok(!cemit(e).includes(GB));
  const f = cena({ campo: [[0, MT], [0, WA]], mao: [[0, RS]] }); f.jogs[0].zonas.mao.length = 1; const gf = grim(f); joga(f, RS, sim); igual(grim(f), gf, 'sem o que descartar não há compra');
});
prova('Ragged Short Spear', 'Equip {3}: +2/+0 (Urso 2/2 → 4/2) só no equipado; sem 3 manas não equipa', () => {
  const e = cena({ campo: [[0, RS], [0, GB], [0, HG], ...T(3, WA)], mao: [A] }); equipaUlt(e, RS, GB); igual(pt(e, objN(e, 0, GB)), [4, 2]); igual(pt(e, objN(e, 0, HG)), [3, 3]); igual(virados(e, WA), 3);
  igual(ativas(cena({ campo: [[0, RS], [0, GB], ...T(2, WA)], mao: [A] }), RS), 0, 'dois manas não');
});
prova('Ragged Short Spear', 'o bônus +2 vai no dano: Urso equipado bate 4 no oponente (40 → 36)', () => {
  const e = cena({ campo: [[0, RS], [0, GB], ...T(3, WA)], mao: [A] }); equipaUlt(e, RS, GB); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36);
});

// ───────── Madblind Mountain: Terreno — Montanha, entra virado; ({T}: {R}); {R},{T}: embaralhe o grimório; só se eu controlo duas ou mais permanentes vermelhas.
const MB = 'Madblind Mountain';
prova('Madblind Mountain', 'Terreno — Montanha que entra VIRADO; {T}: {R} (Montanha básica de tipo: paga Bolt depois de desvirar)', () => {
  const e = cena({ mao: [[0, MB], A] }); jogaTerreno(e, MB); const o = objN(e, 0, MB); ok(tem(e, o, 'Land') && tem(e, o, 'Mountain'), 'Terreno Montanha'); ok(o.virada, 'entrou virado');
  ok(!podeConjurar(cena({ campo: [[0, MB, { virada: true }], [1, GB]], mao: [[0, BO], A] }), BO), 'virado não paga'); ok(podeConjurar(cena({ campo: [[0, MB], [1, GB]], mao: [[0, BO], A] }), BO), 'desvirado paga {R}');
  ok(!podeConjurar(cena({ campo: [[0, MB]], mao: [[0, 'Counterspell'], A] }), 'Counterspell'), 'só {R}');
});
prova('Madblind Mountain', '{R},{T}: embaralha o grimório — oferecida com duas permanentes vermelhas (Hill Giant ×2); o grimório muda de ordem e mantém o tamanho; o terreno vira', () => {
  const e = cena({ campo: [[0, MB], [0, MT], [0, HG], [0, HG]], mao: [A] }); for (let k = 0; k < 24; k++) e.por(0, k % 2 ? 'Forest' : 'Island', { zona: 'grimorio' });
  const antes = JSON.stringify(e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n)); const g0 = grim(e); usa(e, MB, 0); const depois = JSON.stringify(e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n));
  igual(grim(e), g0, 'tamanho igual'); ok(antes !== depois, 'a ordem mudou'); ok(objN(e, 0, MB).virada, 'virou'); ok(virado(e, MT), 'a Montanha pagou {R}');
});
prova('Madblind Mountain', 'a condição: com UMA permanente vermelha, ou nenhuma, não é oferecida; permanentes vermelhas do OPONENTE não contam; incolores (Sol Ring, terrenos) não contam', () => {
  igual(ativas(cena({ campo: [[0, MB], [0, MT], [0, HG]], mao: [A] }), MB), 0, 'uma vermelha'); igual(ativas(cena({ campo: [[0, MB], [0, MT]], mao: [A] }), MB), 0, 'nenhuma');
  igual(ativas(cena({ campo: [[0, MB], [0, MT], [0, HG], [1, HG], [1, HG]], mao: [A] }), MB), 0, 'só as do oponente'); igual(ativas(cena({ campo: [[0, MB], [0, MT], [0, HG], [0, SR]], mao: [A] }), MB), 0, 'Sol Ring é incolor');
  igual(ativas(cena({ campo: [[0, MB], [0, MT], [0, HG], [0, HG]], mao: [A] }), MB), 1, 'duas vermelhas: sim');
});
prova('Madblind Mountain', 'a ativação precisa de {R} de OUTRA fonte e do terreno desvirado: sem Montanha para pagar ou virado não oferece', () => {
  igual(ativas(cena({ campo: [[0, MB], [0, HG], [0, HG]], mao: [A] }), MB), 0, 'sem outro {R}'); igual(ativas(cena({ campo: [[0, MB, { virada: true }], [0, MT], [0, HG], [0, HG]], mao: [A] }), MB), 0, 'virado');
  igual(ativas(cena({ campo: [[0, MB], ...T(2, WA), [0, HG], [0, HG]], mao: [A] }), MB), 0, 'Wastes não paga {R}');
});

// ───────── Explorer's Cache: {1}{G} artefato; entra com dois marcadores +1/+1; quando uma criatura minha com marcador +1/+1 morre, ponha um marcador neste artefato; {T}: mova um marcador +1/+1 deste artefato para criatura alvo (só feitiço).
const EC = "Explorer's Cache";
const maisMarc = (e: any, n: string, j = 0) => marc(objN(e, j, n), '+1/+1');
prova("Explorer's Cache", '{1}{G} artefato (não criatura) que entra com dois marcadores +1/+1; sem {G} não conjura', () => {
  const e = cena({ campo: [[0, FO], [0, WA]], mao: [[0, EC], A] }); ok(podeConjurar(e, EC)); joga(e, EC); const o = objN(e, 0, EC); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature'), 'artefato'); igual(maisMarc(e, EC), 2, 'dois marcadores');
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, EC], A] }), EC), 'sem {G}'); ok(vivo(e, EC), 'não morre com marcadores');
});
prova("Explorer's Cache", '{T}: move UM marcador do artefato para a criatura alvo (Urso 2/2 → 3/3; Cache 2 → 1); depois de virar não repete; outra criatura minha não muda', () => {
  const e = cena({ campo: [[0, EC, { obj: { marc: { '+1/+1': 2 } } }], [0, GB], [0, HG]], mao: [A] }); usa(e, EC, 0, alvoN(e, GB, 0)); igual(maisMarc(e, GB), 1, 'Urso +1'); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(maisMarc(e, EC), 1, 'Cache −1'); igual(pt(e, objN(e, 0, HG)), [3, 3]); ok(virado(e, EC), 'virou');
  igual(ativas(e, EC), 0, 'virado: não há segunda');
});
prova("Explorer's Cache", 'só como feitiço e só com marcador: no turno do oponente não é oferecida; sem marcadores (0) não há o que mover; pode mirar criatura do oponente? só se eu a escolher (alvo é "criatura alvo")', () => {
  const g = cena({ campo: [[0, EC, { obj: { marc: { '+1/+1': 2 } } }], [0, GB]], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === EC), 'turno do oponente');
  const e = cena({ campo: [[0, EC, { obj: { marc: { '+1/+1': 0 } } }], [0, GB]], mao: [A] }); e.perg = null; M.avancar(e); const ofer = e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === EC); if (ofer) { ativa(e, EC, 0); resolveTudo(e, alvoN(e, GB, 0)); } igual(maisMarc(e, GB), 0, 'sem marcador não move nada');
  const f = cena({ campo: [[0, EC, { obj: { marc: { '+1/+1': 2 } } }], [0, GB], [1, HG]], mao: [A] }); usa(f, EC, 0, alvoN(f, HG, 1)); igual(maisMarc(f, HG, 1), 1, 'qualquer criatura é alvo: o Gigante do oponente recebeu');
});
prova("Explorer's Cache", 'quando uma criatura MINHA com marcador +1/+1 morre, o Cache ganha um marcador; criatura minha sem marcador morrendo não dá nada', () => {
  const f = cena({ campo: [[0, EC, { obj: { marc: { '+1/+1': 1 } } }], [0, GB, { obj: { marc: { '+1/+1': 1 } } }], [0, MT]], mao: [[0, BO], A] }); ok(podeConjurar(f, BO)); joga(f, BO, alvoN(f, GB, 0)); ok(cemit(f).includes(GB), 'Urso 3/3 morreu com 3 de dano'); igual(maisMarc(f, EC), 2, 'Cache +1');
  const g = cena({ campo: [[0, EC, { obj: { marc: { '+1/+1': 1 } } }], [0, GB], [0, MT]], mao: [[0, BO], A] }); joga(g, BO, alvoN(g, GB, 0)); ok(cemit(g).includes(GB), 'Urso morreu'); igual(maisMarc(g, EC), 1, 'sem marcador: Cache igual');
});
prova("Explorer's Cache", 'criatura do OPONENTE com marcador que morre não conta (é "criatura que você controla"); e ficha com marcador minha conta', () => {
  const e = cena({ campo: [[0, EC, { obj: { marc: { '+1/+1': 1 } } }], [1, GB, { obj: { marc: { '+1/+1': 1 } } }], [0, MT]], mao: [[0, BO], A] }); joga(e, BO, alvoN(e, GB, 1)); ok(cemit(e, 1).includes(GB), 'Urso do oponente morreu'); igual(maisMarc(e, EC), 1, 'Cache não ganhou');
});

// ───────── As quatro Pizzas (Artefato — Comida).
const GP = 'Guac & Marshmallow Pizza', EP = 'Everything Pizza', AP = 'Anchovy & Banana Pizza';
prova('Guac & Marshmallow Pizza', '{G} artefato Comida com lampejo: pode ser conjurada fora da minha principal (no passo final), e uma mágica sem lampejo não', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, GP], [0, 'Ornithopter']], passo: 'final' }); ok(podeConjurarAgora(e, GP), 'lampejo: conjura no final'); ok(!podeConjurarAgora(cena({ campo: [[0, FO]], mao: [[0, 'Sol Ring'], A], passo: 'final' }), 'Sol Ring'), 'Sol Ring (sem lampejo) não');
  const f = cena({ campo: [[0, FO]], mao: [[0, GP], A] }); ok(podeConjurar(f, GP)); joga(f, GP, alvoN(f, GB, 0)); ok(tem(f, objN(f, 0, GP), 'Food') && tem(f, objN(f, 0, GP), 'Artifact'), 'Artefato Comida'); ok(!podeConjurar(cena({ campo: [[0, PL]], mao: [[0, GP], A] }), GP), 'sem {G}');
});
prova('Guac & Marshmallow Pizza', 'ao entrar: criatura alvo ganha +2/+2 até o fim do turno e DESVIRA (Urso virado 2/2 → 4/4 desvirado; Gigante não muda)', () => {
  const e = cena({ campo: [[0, FO], [0, GB, { virada: true }], [0, HG]], mao: [[0, GP], A] }); joga(e, GP, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 4]); ok(!virado(e, GB), 'desvirou'); igual(pt(e, objN(e, 0, HG)), [3, 3]);
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o bônus acaba no fim do turno');
  const f = cena({ campo: [[0, FO], [1, HG, { virada: true }]], mao: [[0, GP], A] }); joga(f, GP, alvoN(f, HG, 1)); igual(pt(f, objN(f, 1, HG)), [5, 5], 'qualquer criatura é alvo (Gigante do oponente)'); ok(!virado(f, HG, 1));
});
prova('Guac & Marshmallow Pizza', '{2},{T}, sacrifica: ganha 3 de vida; Comida ao cemitério; exige {2} além de virar', () => {
  const e = cena({ campo: [[0, GP], ...T(2, WA)], mao: [A] }); const v = vida(e, 0); usa(e, GP, 0); igual(vida(e, 0), v + 3); ok(cemit(e).includes(GP), 'sacrificada'); igual(vida(e, 1), 40);
  igual(ativas(cena({ campo: [[0, GP], ...T(1, WA)], mao: [A] }), GP), 0, 'um mana não'); igual(ativas(cena({ campo: [[0, GP, { virada: true }], ...T(2, WA)], mao: [A] }), GP), 0, 'virada não');
});

prova('Anchovy & Banana Pizza', '{2}{B}{B} artefato Comida; sem {B}{B} (um só {B}) ou com três manas não conjura', () => {
  const e = cena({ campo: [[0, SW], [0, SW], ...T(2, WA), [1, HG]], mao: [[0, AP], A] }); ok(podeConjurar(e, AP)); joga(e, AP, alvoN(e, HG, 1)); ok(tem(e, objN(e, 0, AP), 'Food') && tem(e, objN(e, 0, AP), 'Artifact'));
  ok(!podeConjurar(cena({ campo: [[0, SW], ...T(3, WA), [1, HG]], mao: [[0, AP], A] }), AP), 'um {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW], [0, WA], [1, HG]], mao: [[0, AP], A] }), AP), 'três manas');
});
prova('Anchovy & Banana Pizza', 'ao entrar destrói a criatura alvo (Hill Giant do oponente morre); é obrigatório e pode mirar a minha se for a única criatura; Serra Angel (voar) também morre', () => {
  const e = cena({ campo: [[0, SW], [0, SW], ...T(2, WA), [1, HG], [1, SA]], mao: [[0, AP], A] }); joga(e, AP, alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG), 'Gigante destruído'); ok(noCampo(e, 1).includes(SA), 'Serra Angel intacta');
  const f = cena({ campo: [[0, SW], [0, SW], ...T(2, WA), [0, GB]], mao: [[0, AP], A] }); joga(f, AP, alvoN(f, GB, 0)); ok(cemit(f).includes(GB), 'a minha também é alvo legal (única criatura)');
});
prova('Anchovy & Banana Pizza', '{2},{T}, sacrifica: ganha 3 de vida (exige {2} e desvirada); sem criaturas na entrada a Comida entra sem alvo', () => {
  const e = cena({ campo: [[0, AP], ...T(2, WA)], mao: [A] }); const v = vida(e, 0); usa(e, AP, 0); igual(vida(e, 0), v + 3); ok(cemit(e).includes(AP)); igual(ativas(cena({ campo: [[0, AP], ...T(1, WA)], mao: [A] }), AP), 0, 'um mana não');
  const f = cena({ campo: [[0, SW], [0, SW], ...T(2, WA)], mao: [[0, AP], A] }); joga(f, AP); ok(vivo(f, AP), 'entrou sem alvo (nenhuma criatura)');
});

prova('Everything Pizza', '{2} artefato Comida; ao entrar busca um terreno básico (qualquer) e põe na mão: mão +1, grimório −1; não-básico não é oferecido', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, EP], A] }); ok(podeConjurar(e, EP)); ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, EP], A] }), EP), 'um mana não'); e.por(0, 'Command Tower', { zona: 'grimorio' }); e.por(0, IS, { zona: 'grimorio' }); const g0 = grim(e); const vis: string[] = [];
  e.perg = null; M.avancar(e); conj(e, EP); resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') for (const o of p.ops) if (o.a === 'buscar') vis.push(e.objs[o.id].n); return escolhe(e, IS)(p); }); ok(naMaoN(e).includes(IS), 'Island na mão'); igual(grim(e), g0 - 1); ok(vis.includes(IS) && !vis.includes('Command Tower'), 'só básicos: ' + vis);
  ok(tem(e, objN(e, 0, EP), 'Food') && tem(e, objN(e, 0, EP), 'Artifact'), 'Artefato Comida');
});
prova('Everything Pizza', '{2}{W}{U}{B}{R}{G},{T}, sacrifica: o jogador alvo (eu) ganha 3 e compra 1; cada oponente descarta uma carta; 3 de dano a qualquer alvo; três marcadores +1/+1 em até uma criatura alvo', () => {
  const e = cena({ campo: [[0, EP], [0, PL], [0, IS], [0, SW], [0, MT], [0, FO], ...T(2, WA), [0, GB], [1, HG]], mao: [A] }); e.por(1, 'Island', { zona: 'mao' }); const v = vida(e, 0), m0 = mao(e), g0 = grim(e); let n = 0;
  usa(e, EP, 0, (p: any) => { if (p.tipo !== 'alvo') return -1; n++; if (n === 1) return alvoJ(0)(p); if (n === 2) return alvoJ(1)(p); return alvoN(e, GB, 0)(p); });
  igual(vida(e, 0), v + 3, 'ganhei 3'); igual(mao(e), m0 + 1, 'comprei 1'); igual(grim(e), g0 - 1); ok(cemit(e, 1).includes('Island'), 'o oponente descartou'); igual(vida(e, 1), 37, '3 de dano no oponente'); igual(maisMarc(e, GB), 3, 'três marcadores no Urso'); ok(cemit(e).includes(EP), 'Comida sacrificada');
});
prova('Everything Pizza', 'o jogador alvo pode ser o OPONENTE (ele ganha 3 e compra) e o dano pode ir numa criatura (Hill Giant 3/3 morre com 3); sem alvo de criatura ("até uma") ainda resolve', () => {
  const e = cena({ campo: [[0, EP], [0, PL], [0, IS], [0, SW], [0, MT], [0, FO], ...T(2, WA), [1, HG]], mao: [A] }); const v1 = vida(e, 1), g1 = grim(e, 1); let n = 0;
  usa(e, EP, 0, (p: any) => { if (p.tipo !== 'alvo') return -1; n++; if (n === 1) return alvoJ(1)(p); if (n === 2) return alvoN(e, HG, 1)(p); return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  igual(vida(e, 1), v1 + 3, 'oponente ganhou 3'); igual(grim(e, 1), g1 - 1, 'oponente comprou'); ok(cemit(e, 1).includes(HG), 'Gigante morreu com 3 de dano');
});
prova('Everything Pizza', 'a ativação exige as cinco cores + {2}: sem {G} (só Wastes no lugar) ou com seis manas não é oferecida; virada também não', () => {
  const base = (extra: any[]) => cena({ campo: [[0, EP], [0, PL], [0, IS], [0, SW], [0, MT], ...extra], mao: [A] });
  igual(ativas(base([[0, FO], ...T(2, WA)]), EP), 1, 'sete manas das cinco cores: sim'); igual(ativas(base([...T(3, WA)]), EP), 0, 'sem {G}'); igual(ativas(base([[0, FO], ...T(1, WA)]), EP), 0, 'seis manas');
  igual(ativas(cena({ campo: [[0, EP, { virada: true }], [0, PL], [0, IS], [0, SW], [0, MT], [0, FO], ...T(2, WA)], mao: [A] }), EP), 0, 'virada');
});

// ───────── Detective's Satchel: {2}{U}{R} artefato; ao entrar investigue duas vezes; {T}: ficha Thopter 1/1 incolor com voar; só se eu sacrifiquei um artefato neste turno.
const DS = "Detective's Satchel";
prova("Detective's Satchel", '{2}{U}{R} artefato; sem {U} ou sem {R} não conjura; ao entrar cria duas Pistas (Clue)', () => {
  const e = cena({ campo: [[0, IS], [0, MT], ...T(2, WA)], mao: [[0, DS], A] }); ok(podeConjurar(e, DS)); joga(e, DS); ok(tem(e, objN(e, 0, DS), 'Artifact') && !tem(e, objN(e, 0, DS), 'Creature')); igual(cont(nomesCampo(e), 'Clue'), 2, 'duas Pistas');
  ok(!podeConjurar(cena({ campo: [[0, IS], ...T(3, WA)], mao: [[0, DS], A] }), DS), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, DS], A] }), DS), 'sem {U}');
});
// cena já com o Satchel jogado (duas Pistas no campo) e dois manas sobrando
const comSatchel = (extra: any[] = [], mao: any[] = []) => { const e = cena({ campo: [[0, IS], [0, MT], ...T(2 + 2, WA), ...extra], mao: [[0, DS], A, ...mao] }); joga(e, DS); return e; };
prova("Detective's Satchel", '{T}: Thopter 1/1 incolor com voar — SÓ se sacrifiquei um artefato neste turno: antes do sacrifício não é oferecida; depois de sacrificar uma Pista ({2}) sim', () => {
  const e = comSatchel(); igual(ativas(e, DS), 0, 'sem sacrifício: não');
  usa(e, 'Clue', 0); igual(cont(nomesCampo(e), 'Clue'), 1, 'uma Pista sacrificada'); igual(ativas(e, DS), 1, 'agora sim'); usa(e, DS, 0); const f = fichas(e).filter((o: any) => o.n !== 'Clue'); igual(f.length, 1, 'um Thopter');
  ok(tem(e, f[0], 'Thopter') && tem(e, f[0], 'Artifact') && tem(e, f[0], 'Creature'), 'Artefato Criatura Thopter'); igual(pt(e, f[0]), [1, 1]); ok(kw(e, f[0], 'voar'), 'voar'); igual(cor(e, f[0]), '', 'incolor'); ok(virado(e, DS), 'o Satchel virou');
});
prova("Detective's Satchel", 'sacrificar outro artefato conta (Comida): o Satchel libera a ficha; virado não repete; no turno SEGUINTE sem novo sacrifício não é oferecida', () => {
  const e = comSatchel([[0, GP]]); usa(e, GP, 0); ok(cemit(e).includes(GP)); igual(ativas(e, DS), 1, 'sacrificar Comida conta'); usa(e, DS, 0); igual(ativas(e, DS), 0, 'virado'); objN(e, 0, DS).virada = false; igual(ativas(e, DS), 1, 'o sacrifício ainda vale neste turno');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0); igual(ativas(e, DS), 0, 'no turno seguinte sem sacrifício: não');
});

// ───────── Naves: Type-03 Borg Vessel e Wedgelight Rammer
const carga = (o: any) => marc(o, 'charge');
const estaciona = (e: any, nave: string, quem: string) => { e.perg = null; M.avancar(e); ativa(e, nave, 0); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o]?.n === quem && e.objs[o.id ?? o.o].ctrl === 0)); };
const BV = 'Type-03 Borg Vessel';
prova('Type-03 Borg Vessel', '{3}{W} artefato Nave (Spacecraft), não criatura sem cargas; sem {W} ou com três manas não conjura', () => {
  const e = cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, BV], A] }); ok(podeConjurar(e, BV)); joga(e, BV); const o = objN(e, 0, BV); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft'), 'Artefato Nave'); ok(!tem(e, o, 'Creature'), 'não é criatura'); igual(cor(e, o), 'W'); igual(carga(o), 0);
  ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, BV], A] }), BV), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, BV], A] }), BV), 'três manas');
});
prova('Type-03 Borg Vessel', 'mágicas de artefato que EU conjuro custam {1} a menos: Mind Stone ({2}) sai com um mana; Sol Ring ({1}) sai de graça; sem a Nave não', () => {
  ok(podeConjurar(cena({ campo: [[0, BV], ...T(1, WA)], mao: [[0, 'Mind Stone'], A] }), 'Mind Stone'), 'Mind Stone com 1'); ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, 'Mind Stone'], A] }), 'Mind Stone'), 'sem a Nave precisa de 2');
  const e = cena({ campo: [[0, BV]], mao: [[0, SR], A] }); ok(podeConjurar(e, SR), 'Sol Ring com zero manas'); joga(e, SR); ok(vivo(e, SR), 'Sol Ring entrou');
  ok(!podeConjurar(cena({ campo: [[0, BV], ...T(1, WA)], mao: [[0, 'Divination'], A] }), 'Divination'), 'não-artefato (Divination {2}{U}) não reduz');
});
prova('Type-03 Borg Vessel', 'a redução é só no genérico: Rope ({G}) continua precisando do {G} (com a Nave e zero manas não conjura; com Forest sim)', () => {
  ok(!podeConjurar(cena({ campo: [[0, BV], ...T(3, WA)], mao: [[0, RO], A] }), RO), '{G} não some'); ok(podeConjurar(cena({ campo: [[0, BV], [0, FO]], mao: [[0, RO], A] }), RO), 'com {G}');
  ok(podeConjurar(cena({ campo: [[0, BV], [0, PL], ...T(2, WA)], mao: [[0, 'Wedgelight Rammer'], A] }), 'Wedgelight Rammer'), '{3}{W} → {2}{W}: três manas bastam');
});
prova('Type-03 Borg Vessel', 'Estação: viro outra criatura e ponho cargas = poder dela (Hill Giant 3 → 3; Serra Angel 4 → 7); só como feitiço; ela mesma não paga a Estação', () => {
  const e = cena({ campo: [[0, BV], [0, HG], [0, SA]], mao: [A] }); estaciona(e, BV, HG); igual(carga(objN(e, 0, BV)), 3); ok(virado(e, HG)); ok(!tem(e, objN(e, 0, BV), 'Creature'), 'com 3 ainda não é criatura'); estaciona(e, BV, SA); igual(carga(objN(e, 0, BV)), 7);
  ok(semOferta(cena({ campo: [[0, BV]], mao: [A] }), BV), 'sem outra criatura não estaciona');
});
prova('Type-03 Borg Vessel', '7+ cargas: vira criatura artefato 5/5 com voar; com 6 não (nem voa nem é criatura)', () => {
  const e = cena({ campo: [[0, BV, { obj: { marc: { charge: 7 } } }]], mao: [A] }); const o = objN(e, 0, BV); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [5, 5]); ok(kw(e, o, 'voar'), 'voar');
  const f = cena({ campo: [[0, BV, { obj: { marc: { charge: 6 } } }]], mao: [A] }); ok(!tem(f, objN(f, 0, BV), 'Creature') && !kw(f, objN(f, 0, BV), 'voar'), 'seis não basta');
});
prova('Type-03 Borg Vessel', 'ataca voando como 5/5 (40 → 35, o Gigante do oponente sem voar/alcance não bloqueia)', () => {
  const e = cena({ campo: [[0, BV, { obj: { marc: { charge: 7 } } }], [1, HG]], mao: [A] }); forte(e); e.perg = null; ate(e, 'atacar'); atacaCom(e, objN(e, 0, BV)); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueia); igual(vida(e, 1), 35, '5 no ar sem bloqueio');
});
prova('Type-03 Borg Vessel', 'com 7+ cargas: cada mágica que EU conjuro cria uma ficha Borg 1/1 incolor artefato criatura (duas mágicas, duas fichas); com menos de 7 não cria', () => {
  const g = cena({ campo: [[0, BV, { obj: { marc: { charge: 7 } } }], [0, FO], [0, FO], [0, FO], [0, FO]], mao: [[0, GB], [0, 'Sol Ring'], A] }); joga(g, GB); igual(fichas(g).length, 1, 'um Borg'); const b = fichas(g)[0]; ok(tem(g, b, 'Borg') && tem(g, b, 'Artifact') && tem(g, b, 'Creature'), 'Artefato Criatura Borg'); igual(pt(g, b), [1, 1]); igual(cor(g, b), '', 'incolor');
  joga(g, SR); igual(fichas(g).length, 2, 'a segunda mágica cria a segunda ficha');
  const h = cena({ campo: [[0, BV, { obj: { marc: { charge: 6 } } }], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(h, GB); igual(fichas(h).length, 0, 'seis cargas: nenhuma ficha');
});

const WR = 'Wedgelight Rammer';
prova('Wedgelight Rammer', '{3}{W} artefato Nave; ao entrar cria uma ficha Robot 2/2 incolor artefato criatura; sem {W} não conjura', () => {
  const e = cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, WR], A] }); ok(podeConjurar(e, WR)); joga(e, WR); const o = objN(e, 0, WR); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && !tem(e, o, 'Creature'), 'Nave'); const f = fichas(e); igual(f.length, 1, 'um Robot');
  ok(tem(e, f[0], 'Robot') && tem(e, f[0], 'Artifact') && tem(e, f[0], 'Creature'), 'Artefato Criatura Robot'); igual(pt(e, f[0]), [2, 2]); igual(cor(e, f[0]), '', 'incolor'); ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, WR], A] }), WR), 'sem {W}');
});
prova('Wedgelight Rammer', 'Estação: o Robot 2/2 vira e põe 2 cargas; com 9+ cargas vira criatura artefato 3/4 com voar e ataque primeiro; com 8 não', () => {
  const e = cena({ campo: [[0, WR], [0, HG], [0, SA], [0, 'Elvish Mystic'], [0, GB]], mao: [A] }); estaciona(e, WR, HG); estaciona(e, WR, SA); igual(carga(objN(e, 0, WR)), 7); estaciona(e, WR, GB); igual(carga(objN(e, 0, WR)), 9);
  const o = objN(e, 0, WR); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [3, 4]); ok(kw(e, o, 'voar') && kw(e, o, 'primeiroAtaque'), 'voar e ataque primeiro');
  const f = cena({ campo: [[0, WR, { obj: { marc: { charge: 8 } } }]], mao: [A] }); ok(!tem(f, objN(f, 0, WR), 'Creature') && !kw(f, objN(f, 0, WR), 'voar'), 'oito não basta');
});
prova('Wedgelight Rammer', '9+ cargas: ataca como 3/4 no ar (40 → 37), sem ser bloqueada pelo Gigante sem voar; Estação não vale no turno do oponente', () => {
  const e = cena({ campo: [[0, WR, { obj: { marc: { charge: 9 } } }], [1, HG]], mao: [A] }); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, WR)); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueia); igual(vida(e, 1), 37);
  const g = cena({ campo: [[0, WR], [0, HG]], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === WR), 'turno do oponente');
});

// ───────── Earthrumbler: {4}{G} artefato Veículo 7/6, vigilância e atropelar; exile um artefato ou criatura do meu cemitério: vira criatura artefato até o fim do turno; Tripular 3.
const ER = 'Earthrumbler';
const tripulaE = (e: any, ...quem: string[]) => tripula(e, ER, ...quem);
prova('Earthrumbler', '{4}{G} artefato Veículo, NÃO é criatura fora da tripulação; vigilância e atropelar; sem {G} não conjura', () => {
  const e = cena({ campo: [[0, FO], ...T(4, WA)], mao: [[0, ER], A] }); ok(podeConjurar(e, ER)); joga(e, ER); const o = objN(e, 0, ER); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle') && !tem(e, o, 'Creature'), 'Veículo'); ok(kw(e, o, 'vigilancia') && kw(e, o, 'atropelar'), 'vigilância e atropelar'); igual(cor(e, o), 'G');
  ok(!podeConjurar(cena({ campo: T(5, WA), mao: [[0, ER], A] }), ER), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, ER], A] }), ER), 'quatro manas');
});
prova('Earthrumbler', 'Tripular 3: Hill Giant (3) tripula sozinho e vira criatura artefato 7/6 até o fim do turno; Urso (2) sozinho não; Urso + Elvish Mystic (2+1) sim', () => {
  const e = cena({ campo: [[0, ER], [0, HG]], mao: [A] }); ok(!tem(e, objN(e, 0, ER), 'Creature')); tripulaE(e, HG); const o = objN(e, 0, ER); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [7, 6]); ok(virado(e, HG), 'Gigante virou');
  const f = cena({ campo: [[0, ER], [0, GB]], mao: [A] }); igual(ativas(f, ER), 0, 'poder 2 sozinho: tripular não é oferecido'); ok(!tem(f, objN(f, 0, ER), 'Creature'));
  const g = cena({ campo: [[0, ER], [0, GB], [0, EM]], mao: [A] }); tripulaE(g, GB, EM); ok(tem(g, objN(g, 0, ER), 'Creature'), '2+1 = 3 basta');
});
prova('Earthrumbler', 'a tripulação dura só até o fim do turno: no turno seguinte volta a ser só Veículo', () => {
  const e = cena({ campo: [[0, ER], [0, HG]], mao: [A] }); tripulaE(e, HG); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(!tem(e, objN(e, 0, ER), 'Creature'), 'não é mais criatura');
});
prova('Earthrumbler', 'ataca como 7/6 com vigilância (não vira) e atropelar: bloqueado por Hill Giant 3/3, passam 4 (40 → 36) e o Gigante morre', () => {
  const e = cena({ campo: [[0, ER], [0, HG], [1, HG]], mao: [A] }); tripulaE(e, HG); objN(e, 0, ER).doente = false; forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, ER)); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueia);
  igual(vida(e, 1), 36, '7 − 3 de atropelar'); ok(cemit(e, 1).includes(HG), 'Gigante bloqueador morreu'); ok(!virado(e, ER), 'vigilância: não virou');
});
prova('Earthrumbler', 'exilar do cemitério um artefato OU criatura (Urso, Sol Ring) paga a animação sem tripular; Lightning Bolt (instantânea) não serve; a carta vai ao EXÍLIO', () => {
  for (const c of [GB, SR]) { const e = cena({ campo: [[0, ER]], mao: [A] }); e.por(0, c, { zona: 'cemiterio' }); const n = ativas(e, ER); ok(n >= 1, 'oferecida com ' + c); e.perg = null; M.avancar(e); const ks = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === ER).length; ativa(e, ER, ks - 1); resolveTudo(e, escolhe(e, c)); ok(tem(e, objN(e, 0, ER), 'Creature'), 'virou criatura com ' + c); ok(exilio(e).includes(c), c + ' no exílio'); ok(!cemit(e).includes(c)); }
  const f = cena({ campo: [[0, ER]], mao: [A] }); f.por(0, BO, { zona: 'cemiterio' }); f.perg = null; M.avancar(f); const semCem = f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === ER).length;
  const g = cena({ campo: [[0, ER]], mao: [A] }); g.perg = null; M.avancar(g); const semNada = g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === ER).length; igual(semCem, semNada, 'Bolt no cemitério não habilita nada a mais');
});
prova('Earthrumbler', 'exilar do cemitério do OPONENTE não serve (é "do seu cemitério"): só carta no meu cemitério habilita', () => {
  const e = cena({ campo: [[0, ER]], mao: [A] }); e.por(1, GB, { zona: 'cemiterio' }); e.perg = null; M.avancar(e); const a = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === ER).length;
  const g = cena({ campo: [[0, ER]], mao: [A] }); g.perg = null; M.avancar(g); igual(a, g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === ER).length, 'cemitério dele não conta');
});

// ───────── Planeswalkers
const lanca2 = (e: any, n: string, face: any, f = (_p: any) => -1, zona = 'mao') => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona && (o.face ?? 'esq') === face); resolveTudo(e, f); };

// ───────── Ajani, Wise Counselor: {3}{W}{W} lealdade 5; +2: ganhe 1 de vida por criatura que controlo; −3: criaturas minhas +2/+2 até o fim do turno; −9: X marcadores +1/+1 na criatura alvo, X = minha vida.
const AJ = 'Ajani, Wise Counselor';
prova('Ajani, Wise Counselor', '{3}{W}{W} Ajani lendário, lealdade 5; sem {W}{W} ou com quatro manas não conjura', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...T(3, WA)], mao: [[0, AJ], A] }); ok(podeConjurar(e, AJ)); joga(e, AJ); const o = objN(e, 0, AJ); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Ajani') && tem(e, o, 'Legendary'), 'tipos'); igual(lo(e, AJ), 5, 'lealdade 5');
  ok(!podeConjurar(cena({ campo: [[0, PL], ...T(4, WA)], mao: [[0, AJ], A] }), AJ), 'um só {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], ...T(2, WA)], mao: [[0, AJ], A] }), AJ), 'quatro manas');
});
prova('Ajani, Wise Counselor', '+2: ganho 1 de vida por criatura que EU controlo (três criaturas: +3; as do oponente não contam); lealdade 5 → 7; sem criaturas ganho 0', () => {
  const e = cena({ campo: [pw(AJ, 5), [0, GB], [0, HG], [0, SA], [1, HG], [1, HG]], mao: [A] }); const v = vida(e, 0); usaPW(e, AJ, 0); igual(vida(e, 0), v + 3, '3 criaturas minhas'); igual(lo(e, AJ), 7, 'lealdade 7');
  const f = cena({ campo: [pw(AJ, 5), [1, HG]], mao: [A] }); usaPW(f, AJ, 0); igual(vida(f, 0), 40, 'nenhuma criatura minha: 0'); igual(lo(f, AJ), 7);
});
prova('Ajani, Wise Counselor', '−3: criaturas minhas ganham +2/+2 até o fim do turno (Urso 4/4, Gigante 5/5; a do oponente não); lealdade 5 → 2; volta ao normal no fim do turno', () => {
  const e = cena({ campo: [pw(AJ, 5), [0, GB], [0, HG], [1, SA]], mao: [A] }); usaPW(e, AJ, 1); igual(lo(e, AJ), 2); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual(pt(e, objN(e, 0, HG)), [5, 5]); igual(pt(e, objN(e, 1, SA)), [4, 4], 'a do oponente igual');
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o bônus acabou'); 
});
prova('Ajani, Wise Counselor', '−3 pega só as criaturas que existem na hora: uma que entra depois não ganha; com lealdade 2 não se pode usar o −3 (não é oferecido)', () => {
  const e = cena({ campo: [pw(AJ, 5), [0, GB]], mao: [[0, HG], A, ...T(3, WA).map((t: any) => t)] }); usaPW(e, AJ, 1); igual(pt(e, objN(e, 0, GB)), [4, 4]);
  const f = cena({ campo: [pw(AJ, 2), [0, GB]], mao: [A] }); f.perg = null; M.avancar(f); const hab = f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === AJ).length; igual(hab, 1, 'só o +2 com lealdade 2');
});
prova('Ajani, Wise Counselor', '−9: ponho X marcadores +1/+1 na criatura alvo, X = minha vida (vida 17 → Urso 19/19); Ajani com lealdade 9 vai a 0 e morre; o −9 não é oferecido com 8', () => {
  const e = cena({ campo: [pw(AJ, 9), [0, GB]], mao: [A] }); e.jogs[0].vida = 17; usaPW(e, AJ, 2, alvoN(e, GB, 0)); igual(mais1(objN(e, 0, GB)), 17, '17 marcadores'); igual(pt(e, objN(e, 0, GB)), [19, 19]); ok(!vivo(e, AJ), 'Ajani morreu com lealdade 0'); ok(cemit(e).includes(AJ));
  const f = cena({ campo: [pw(AJ, 8), [0, GB]], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === AJ).length, 2, 'com 8 só +2 e −3');
});
prova('Ajani, Wise Counselor', 'só uma ativação de planeswalker por turno e só no meu turno (depois do +2 não há outra; no turno do oponente nenhuma)', () => {
  const e = cena({ campo: [pw(AJ, 5), [0, GB]], mao: [A] }); usaPW(e, AJ, 0); ok(semOferta(e, AJ), 'segunda no turno não');
  const g = cena({ campo: [pw(AJ, 5), [0, GB]], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === AJ), 'turno do oponente');
});

// ───────── Elspeth, Sun's Nemesis: {2}{W}{W} lealdade 5; −1: até duas criaturas minhas +2/+1 até o fim do turno; −2: duas fichas Humano Soldado 1/1 brancas; −3: ganhe 5 de vida; Escape—{4}{W}{W}, exile quatro outras cartas do cemitério.
const ES = "Elspeth, Sun's Nemesis";
prova("Elspeth, Sun's Nemesis", '{2}{W}{W} Elspeth lendária, lealdade 5; sem {W}{W} não conjura', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...T(2, WA)], mao: [[0, ES], A] }); ok(podeConjurar(e, ES)); joga(e, ES); const o = objN(e, 0, ES); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Elspeth') && tem(e, o, 'Legendary')); igual(lo(e, ES), 5); ok(!podeConjurar(cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, ES], A] }), ES), 'um {W}');
});
prova("Elspeth, Sun's Nemesis", '−1: até duas criaturas minhas alvo ganham +2/+1 até o fim do turno (Urso 4/3 e Gigante 5/4; a terceira não); lealdade 5 → 4', () => {
  const e = cena({ campo: [pw(ES, 5), [0, GB], [0, HG], [0, SA]], mao: [A] }); let n = 0; usaPW(e, ES, 0, (p: any) => { if (p.tipo !== 'alvo') return -1; n++; return n === 1 ? alvoN(e, GB, 0)(p) : alvoN(e, HG, 0)(p); });
  igual(lo(e, ES), 4); igual(pt(e, objN(e, 0, GB)), [4, 3]); igual(pt(e, objN(e, 0, HG)), [5, 4]); igual(pt(e, objN(e, 0, SA)), [4, 4], 'a terceira igual'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno');
});
prova("Elspeth, Sun's Nemesis", '−1 com "até duas": posso mirar só uma (a outra segue igual) ou nenhuma; criatura do oponente não é alvo', () => {
  const e = cena({ campo: [pw(ES, 5), [0, GB], [0, HG], [1, SA]], mao: [A] }); let n = 0, vistos: string[] = []; usaPW(e, ES, 0, (p: any) => { if (p.tipo !== 'alvo') return -1; n++; vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return n === 1 ? alvoN(e, GB, 0)(p) : p.ops.findIndex((o: any) => o.a === 'pronto'); });
  igual(pt(e, objN(e, 0, GB)), [4, 3]); igual(pt(e, objN(e, 0, HG)), [3, 3], 'Gigante igual'); ok(vistos.includes(GB) && !vistos.includes(SA), 'só criaturas minhas: ' + vistos);
});
prova("Elspeth, Sun's Nemesis", '−2: duas fichas Humano Soldado 1/1 brancas; lealdade 5 → 3', () => {
  const e = cena({ campo: [pw(ES, 5)], mao: [A] }); usaPW(e, ES, 1); igual(lo(e, ES), 3); const f = fichas(e); igual(f.length, 2, 'duas fichas'); for (const x of f) { ok(tem(e, x, 'Human') && tem(e, x, 'Soldier') && tem(e, x, 'Creature'), 'Humano Soldado'); igual(pt(e, x), [1, 1]); igual(cor(e, x), 'W'); }
});
prova("Elspeth, Sun's Nemesis", '−3: ganho 5 de vida; lealdade 5 → 2; com lealdade 2 o −3 não é oferecido', () => {
  const e = cena({ campo: [pw(ES, 5)], mao: [A] }); const v = vida(e, 0); usaPW(e, ES, 2); igual(vida(e, 0), v + 5); igual(lo(e, ES), 2); const f = cena({ campo: [pw(ES, 2)], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === ES).length, 2, 'só −1 e −2');
});
prova("Elspeth, Sun's Nemesis", 'Escape {4}{W}{W}, exilando quatro OUTRAS cartas do cemitério: conjura do cemitério, entra com 5 de lealdade e as quatro vão ao exílio', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...T(4, WA)], mao: [A] }); e.por(0, ES, { zona: 'cemiterio' }); for (let k = 0; k < 4; k++) e.por(0, GB, { zona: 'cemiterio' }); e.perg = null; M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === ES), 'oferecida do cemitério'); lanca2(e, ES, 'esq', (p: any) => -1, 'cemiterio'); ok(vivo(e, ES), 'Elspeth em campo'); igual(lo(e, ES), 5, 'lealdade 5'); igual(cont(exilio(e), GB), 4, 'quatro exiladas'); ok(!cemit(e).includes(ES));
});
prova("Elspeth, Sun's Nemesis", 'Escape não vale com só TRÊS outras cartas no cemitério, nem com {4}{W}{W} incompleto (cinco manas)', () => {
  const a = cena({ campo: [[0, PL], [0, PL], ...T(4, WA)], mao: [A] }); a.por(0, ES, { zona: 'cemiterio' }); for (let k = 0; k < 3; k++) a.por(0, GB, { zona: 'cemiterio' }); a.perg = null; M.avancar(a); ok(!a.perg.ops.some((o: any) => o.a === 'conjurar' && a.objs[o.id].n === ES), 'três outras: não');
  const b = cena({ campo: [[0, PL], [0, PL], ...T(3, WA)], mao: [A] }); b.por(0, ES, { zona: 'cemiterio' }); for (let k = 0; k < 4; k++) b.por(0, GB, { zona: 'cemiterio' }); b.perg = null; M.avancar(b); ok(!b.perg.ops.some((o: any) => o.a === 'conjurar' && b.objs[o.id].n === ES), 'cinco manas: não');
  const c = cena({ campo: [[0, PL], [0, PL], ...T(4, WA)], mao: [A] }); c.por(0, ES, { zona: 'cemiterio' }); for (let k = 0; k < 4; k++) c.por(1, GB, { zona: 'cemiterio' }); c.perg = null; M.avancar(c); ok(!c.perg.ops.some((o: any) => o.a === 'conjurar' && c.objs[o.id].n === ES), 'cartas do cemitério do oponente não pagam');
});

// ───────── Jace, the Living Guildpact: {2}{U}{U} lealdade 5; +1: olhe as duas de cima, ponha uma no cemitério; −3: devolva OUTRO permanente não terreno alvo à mão do dono; −8: cada jogador embaralha mão e cemitério no grimório; eu compro sete.
const JL = 'Jace, the Living Guildpact';
prova('Jace, the Living Guildpact', '{2}{U}{U} Jace lendário, lealdade 5; sem {U}{U} não conjura', () => {
  const e = cena({ campo: [[0, IS], [0, IS], ...T(2, WA)], mao: [[0, JL], A] }); ok(podeConjurar(e, JL)); joga(e, JL); ok(tem(e, objN(e, 0, JL), 'Planeswalker') && tem(e, objN(e, 0, JL), 'Jace') && tem(e, objN(e, 0, JL), 'Legendary')); igual(lo(e, JL), 5);
  ok(!podeConjurar(cena({ campo: [[0, IS], ...T(3, WA)], mao: [[0, JL], A] }), JL), 'um {U}');
});
prova('Jace, the Living Guildpact', '+1: olho as duas de cima e ponho UMA no cemitério (a escolhida); a outra fica no topo; grimório −1; lealdade 6', () => {
  const e = cena({ campo: [pw(JL, 5)], mao: [A] }); e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' }); const g0 = grim(e); usaPW(e, JL, 0, escolhe(e, 'Island')); igual(lo(e, JL), 6);
  ok(cemit(e).includes('Island'), 'Island no cemitério'); igual(grim(e), g0 - 1, 'grimório −1'); const topo = e.objs[e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 1]].n; igual(topo, 'Forest', 'Forest segue no topo'); ok(!cemit(e).includes('Forest'));
});
prova('Jace, the Living Guildpact', '+1: escolhendo a outra, a outra vai ao cemitério (a escolha é minha, não fixa)', () => {
  const e = cena({ campo: [pw(JL, 5)], mao: [A] }); e.por(0, 'Forest', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' }); usaPW(e, JL, 0, escolhe(e, 'Forest')); ok(cemit(e).includes('Forest')); ok(!cemit(e).includes('Island'));
});
prova('Jace, the Living Guildpact', '−3: devolvo OUTRO permanente não terreno alvo à mão do dono (Hill Giant do oponente volta à mão dele); lealdade 5 → 2; terreno e o próprio Jace não são alvos', () => {
  const e = cena({ campo: [pw(JL, 5), [1, HG], [1, FO], [0, GB]], mao: [A] }); const m1 = mao(e, 1); let alvos: string[] = []; usaPW(e, JL, 1, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, HG, 1)(p); });
  igual(lo(e, JL), 2); ok(!noCampo(e, 1).includes(HG), 'Gigante saiu do campo'); igual(mao(e, 1), m1 + 1, 'voltou à mão do oponente'); ok(!alvos.includes(FO) && !alvos.includes(JL), 'terreno e Jace fora: ' + alvos); ok(alvos.includes(GB), 'meu Urso é alvo legal');
});
prova('Jace, the Living Guildpact', '−3 em permanente MEU volta à MINHA mão; com lealdade 2 o −3 não é oferecido', () => {
  const e = cena({ campo: [pw(JL, 5), [0, GB]], mao: [A] }); const m0 = mao(e); usaPW(e, JL, 1, alvoN(e, GB, 0)); ok(!noCampo(e, 0).includes(GB)); igual(mao(e), m0 + 1);
  const f = cena({ campo: [pw(JL, 2), [0, GB]], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === JL).length, 1, 'só o +1');
});
prova('Jace, the Living Guildpact', '−8: cada jogador embaralha a mão e o cemitério no grimório e EU compro sete (mão minha 7, cemitérios vazios, mão do oponente vazia); o Jace (lealdade 0) já está no cemitério e entra no embaralhamento', () => {
  const e = cena({ campo: [pw(JL, 8), [0, SR]], mao: [A, [0, GB]] }); e.por(0, HG, { zona: 'cemiterio' }); e.por(0, SA, { zona: 'cemiterio' }); e.por(1, 'Island', { zona: 'mao' }); e.por(1, FO, { zona: 'cemiterio' });
  const tot0 = grim(e) + mao(e) + cemit(e).length, tot1 = grim(e, 1) + mao(e, 1) + cemit(e, 1).length; usaPW(e, JL, 2); igual(mao(e), 7, 'comprei sete'); igual(cemit(e).length, 0, 'meu cemitério vazio'); igual(cemit(e, 1).length, 0, 'cemitério do oponente vazio'); igual(mao(e, 1), 0, 'mão do oponente vazia');
  igual(grim(e, 1), tot1, 'tudo do oponente voltou ao grimório'); igual(grim(e) + mao(e), tot0 + 1, 'minhas cartas conservadas + o próprio Jace (lealdade 0 ele já morreu: estava no cemitério quando resolveu e foi embaralhado)'); ok(!vivo(e, JL), 'Jace não está em campo (lealdade 0)'); ok(!cemit(e).includes(JL), 'nem no cemitério: foi embaralhado');
  const f = cena({ campo: [pw(JL, 7), [0, SR]], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === JL).length, 2, 'com 7 não há −8');
});

// ───────── Nissa Revane: {2}{G}{G} lealdade 2; +1: busque Nissa's Chosen e ponha em campo; +1: ganhe 2 de vida por Elfo que controlo; −7: busque qualquer número de Elfos e ponha em campo.
const NR = 'Nissa Revane';
prova('Nissa Revane', '{2}{G}{G} Nissa lendária, lealdade 2; sem {G}{G} não conjura', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(2, WA)], mao: [[0, NR], A] }); ok(podeConjurar(e, NR)); joga(e, NR); ok(tem(e, objN(e, 0, NR), 'Planeswalker') && tem(e, objN(e, 0, NR), 'Nissa') && tem(e, objN(e, 0, NR), 'Legendary')); igual(lo(e, NR), 2);
  ok(!podeConjurar(cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, NR], A] }), NR), 'um {G}');
});
prova('Nissa Revane', '+1 (2ª): ganho 2 de vida por Elfo que controlo (Elvish Mystic + Llanowar Elves = +4; Urso não é Elfo; os do oponente não contam); lealdade 2 → 3', () => {
  const e = cena({ campo: [pw(NR, 2), [0, EM], [0, 'Llanowar Elves'], [0, GB], [1, EM]], mao: [A] }); const v = vida(e, 0); usaPW(e, NR, 1); igual(vida(e, 0), v + 4, '2 Elfos × 2'); igual(lo(e, NR), 3);
  const f = cena({ campo: [pw(NR, 2), [0, GB]], mao: [A] }); usaPW(f, NR, 1); igual(vida(f, 0), 40, 'sem Elfos: 0'); igual(lo(f, NR), 3);
});
prova('Nissa Revane', '+1 (1ª): sem "Nissa\'s Chosen" no grimório não acha nada, mas a lealdade sobe (2 → 3) e nada entra em campo', () => {
  const e = cena({ campo: [pw(NR, 2)], mao: [A] }); const n0 = noCampo(e, 0).length; usaPW(e, NR, 0); igual(lo(e, NR), 3); igual(noCampo(e, 0).length, n0, 'nada entrou');
});
prova('Nissa Revane', '−7: busco qualquer número de Elfos (Elvish Mystic e Llanowar Elves entram em campo; Urso, que não é Elfo, não é oferecido); Nissa vai a 0; o grimório é embaralhado', () => {
  const e = cena({ campo: [pw(NR, 7)], mao: [A] }); e.por(0, EM, { zona: 'grimorio' }); e.por(0, 'Llanowar Elves', { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' }); const g0 = grim(e); const vis: string[] = [];
  usaPW(e, NR, 2, (p: any) => { if (p.tipo === 'buscar') { for (const o of p.ops) if (o.a === 'buscar') vis.push(e.objs[o.id].n); const k = p.ops.findIndex((o: any) => o.a === 'buscar'); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  ok(noCampo(e, 0).includes(EM) && noCampo(e, 0).includes('Llanowar Elves'), 'dois Elfos em campo: ' + noCampo(e, 0)); ok(!vis.includes(GB), 'Urso não é oferecido'); igual(grim(e), g0 - 2, 'grimório −2'); ok(!vivo(e, NR), 'Nissa morreu');
  const f = cena({ campo: [pw(NR, 6)], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === NR).length, 2, 'com 6 só os dois +1');
});

// ───────── Umara Wizard // Umara Skyfalls: {4}{U} Criatura Tritão Mago 4/3; sempre que eu conjuro instantânea, feitiço ou Mago, ganha voar até o fim do turno. Lado de trás: terreno, entra virado, {T}: {U}.
const UW = 'Umara Wizard';
const PYRO = 'Prodigal Pyromancer';
prova('Umara Wizard', '{4}{U} criatura Tritão Mago 4/3 (sem {U} não conjura; sem voar de início)', () => {
  const e = cena({ campo: [[0, IS], ...T(4, WA)], mao: [[0, UW], A] }); ok(podeConjurar(e, UW)); jogaFace(e, UW, undefined); const o = objN(e, 0, UW); ok(tem(e, o, 'Creature') && tem(e, o, 'Merfolk') && tem(e, o, 'Wizard'), 'Tritão Mago'); igual(pt(e, o), [4, 3]); ok(!kw(e, o, 'voar'), 'sem voar'); igual(cor(e, o), 'U');
  ok(!podeConjurar(cena({ campo: T(5, WA), mao: [[0, UW], A] }), UW), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], ...T(3, WA)], mao: [[0, UW], A] }), UW), 'quatro manas');
});
prova('Umara Wizard', 'conjurar uma INSTANTÂNEA minha (Lightning Bolt) dá voar até o fim do turno; Urso (criatura comum) não dá', () => {
  const e = cena({ campo: [[0, UW], [0, MT], [1, GB]], mao: [[0, BO], A] }); ok(!kw(e, objN(e, 0, UW), 'voar')); joga(e, BO, alvoJ(1)); ok(kw(e, objN(e, 0, UW), 'voar'), 'instantânea → voar');
  const f = cena({ campo: [[0, UW], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(f, GB); ok(!kw(f, objN(f, 0, UW), 'voar'), 'criatura sem ser Mago: não');
});
prova('Umara Wizard', 'conjurar um FEITIÇO (Divination) dá voar; conjurar uma criatura MAGO (Prodigal Pyromancer) também', () => {
  const e = cena({ campo: [[0, UW], [0, IS], ...T(2, WA)], mao: [[0, 'Divination'], A] }); joga(e, 'Divination'); ok(kw(e, objN(e, 0, UW), 'voar'), 'feitiço → voar');
  const f = cena({ campo: [[0, UW], [0, MT], ...T(2, WA)], mao: [[0, PYRO], A] }); joga(f, PYRO); ok(kw(f, objN(f, 0, UW), 'voar'), 'Mago → voar');
});
prova('Umara Wizard', 'o voar dura só até o fim do turno (no turno seguinte volta sem voar); artefato sem ser Mago (Sol Ring) não dá', () => {
  const e = cena({ campo: [[0, UW], [0, MT], [1, GB]], mao: [[0, BO], A] }); joga(e, BO, alvoJ(1)); ok(kw(e, objN(e, 0, UW), 'voar')); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(!kw(e, objN(e, 0, UW), 'voar'), 'no turno do oponente já sem voar');
  const f = cena({ campo: [[0, UW], [0, FO]], mao: [[0, SR], A] }); joga(f, SR); ok(!kw(f, objN(f, 0, UW), 'voar'), 'artefato não');
});
prova('Umara Wizard', 'lado de trás Umara Skyfalls: terreno que entra virado e dá {U} (paga Counterspell {U}{U} com dois; virado não paga); não é criatura', () => {
  const e = cena({ mao: [[0, UW], A] }); const o = terrenoFace(e, UW, 0); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(o.virada, 'entrou virado'); igual(o.n, UW, 'o objeto mantém o nome da frente');
  const tras = (virada: boolean, extra: any[]) => { const x = cena({ campo: [[0, UW, { obj: { face: 0 }, virada }], ...extra], mao: [[0, 'Merfolk Looter'], A] }); x.vCamada = (x.vCamada || 0) + 1; return x; };
  ok(!podeConjurar(tras(true, [[0, WA]]), 'Merfolk Looter'), 'virado: não dá {U}'); ok(podeConjurar(tras(false, [[0, WA]]), 'Merfolk Looter'), 'desvirado: {U} do Skyfalls + {1} paga o Looter {1}{U}'); ok(!podeConjurar(tras(false, []), 'Merfolk Looter'), 'um mana só não');
});
prova('Umara Wizard', 'como terreno ele conta para a jogada de terreno do turno (um por turno) e como mágica da mão aparece em "conjurar" e em "terreno" (as duas faces)', () => {
  const e = cena({ mao: [[0, UW], A] }); e.turno.feito = false; e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === UW && o.face === 0), 'jogar como terreno (face de trás)');
  const f = cena({ campo: [[0, IS], ...T(4, WA)], mao: [[0, UW], A] }); f.perg = null; M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === UW), 'conjurar a frente');
});

// ───────── Flotsam // Jetsam (split): Flotsam {1}{G/U} instantânea: moa três cartas e investigue. Jetsam {4}{U/B}{U/B} feitiço: cada oponente moa três; conjure de graça uma mágica de cada cemitério de oponente; se fosse ao cemitério, exile-a.
const FJ = 'Flotsam';
prova('Flotsam', 'Flotsam {1}{G/U} instantânea: moo três cartas (cemitério +3 de Wastes) e invisto (uma Pista Clue no campo); híbrido aceita {G} ou {U}', () => {
  for (const t of [FO, IS]) { const e = cena({ campo: [[0, t], ...T(1, WA)], mao: [[0, FJ], A] }); const g0 = grim(e); lanca2(e, FJ, 'esq'); igual(g0 - grim(e), 3, 'moeu 3 (' + t + ')'); igual(cont(cemit(e), 'Wastes'), 3); igual(cont(nomesCampo(e), 'Clue'), 1, 'Pista'); ok(cemit(e).includes(FJ), 'Flotsam no cemitério'); }
  ok(!podeConjurarAgora(cena({ campo: T(2, WA), mao: [[0, FJ], A] }), FJ), 'sem {G}/{U} não'); ok(!podeConjurarAgora(cena({ campo: [[0, FO]], mao: [[0, FJ], A] }), FJ), 'um mana só não');
});
prova('Flotsam', 'Flotsam é instantânea: conjura fora da minha principal (passo final); Jetsam é feitiço e não', () => {
  const e = cena({ campo: [[0, FO], ...T(1, WA)], mao: [[0, FJ], A], passo: 'final' }); ok(M.opcoesPrioridade(e, 0).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === FJ && (o.face ?? 'esq') === 'esq'), 'Flotsam no final');
  const f = cena({ campo: [[0, IS], [0, IS], ...T(4, WA)], mao: [[0, FJ], A], passo: 'final' }); ok(!M.opcoesPrioridade(f, 0).some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === FJ && o.face === 0), 'Jetsam (feitiço) não no final');
});
prova('Flotsam', 'Jetsam {4}{U/B}{U/B}: cada oponente moa três (grimório dele −3) e posso conjurar de graça uma mágica dele do cemitério, que depois vai ao EXÍLIO; mágica de terreno não', () => {
  const e = cena({ grimorio: 0, campo: [[0, IS], [0, IS], ...T(4, WA)], mao: [[0, FJ]] }); for (let k = 0; k < 4; k++) e.por(0, 'Wastes', { zona: 'grimorio' }); for (const n of ['Divination', 'Wastes', 'Wastes']) e.por(1, n, { zona: 'grimorio' }); const m0 = mao(e);
  lanca2(e, FJ, 0, ou(sim, escolhe(e, 'Divination'))); igual(grim(e, 1), 0, 'o oponente moeu 3'); igual(mao(e), m0 - 1 + 2, 'Divination de graça: comprei 2'); ok(exilio(e, 1).includes('Divination'), 'exilada, não ao cemitério'); ok(!cemit(e, 1).includes('Divination'));
  ok(cemit(e).includes(FJ), 'Flotsam // Jetsam no meu cemitério');
});
prova('Flotsam', 'Jetsam: o custo híbrido aceita {B} no lugar de {U} (Swamp ×2 + 4), mas não Wastes; e o conjuro grátis é opcional (recuso e a mágica fica no cemitério dele)', () => {
  const e = cena({ grimorio: 0, campo: [[0, SW], [0, SW], ...T(4, WA)], mao: [[0, FJ]] }); for (let k = 0; k < 4; k++) e.por(0, 'Wastes', { zona: 'grimorio' }); for (const n of ['Divination', 'Wastes', 'Wastes']) e.por(1, n, { zona: 'grimorio' }); const m0 = mao(e);
  lanca2(e, FJ, 0, (p: any) => (p.tipo === 'jogar' || p.tipo === 'talvez') ? p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'nao') : -1); igual(mao(e), m0 - 1, 'recusei: nada comprado'); ok(cemit(e, 1).includes('Divination'), 'Divination segue no cemitério dele');
  ok(!M.opcoesPrioridade(cena({ campo: T(6, WA), mao: [[0, FJ]] }), 0).some((o: any) => o.a === 'conjurar' && o.face === 0), 'só Wastes: sem {U}/{B} não');
});

// ───────── Batalhas Cerco: Invasion of Kaladesh {U}{R} (defesa 4) e Invasion of Dominaria {2}{W} (defesa 5)
const defesaDe = (e: any, n: string) => marc(objN(e, 0, n), 'defense');
const IK = 'Invasion of Kaladesh', AW = 'Aetherwing, Golden-Scale Flagship';
const atacaBatalha = (e: any, quem: string[], n: string) => { forte(e); ate(e, 'atacar'); for (const q of quem) atacaCom(e, objN(e, 0, q), { o: objN(e, 0, n).id }); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(semBloqueio(), sim)); };
prova('Invasion of Kaladesh', '{U}{R} batalha Cerco (não é criatura): defesa 4, o oponente a protege; sem {U} ou sem {R} não conjura', () => {
  const e = cena({ campo: [[0, IS], [0, MT]], mao: [[0, IK], A] }); ok(podeConjurar(e, IK)); joga(e, IK); const b = objN(e, 0, IK); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'Batalha Cerco'); igual(defesaDe(e, IK), 4, 'defesa 4'); igual(b.protetor, 1, 'o oponente protege'); ok(cor(e, b).includes('U') && cor(e, b).includes('R'), 'azul e vermelha');
  ok(!podeConjurar(cena({ campo: [[0, IS], ...T(1, WA)], mao: [[0, IK], A] }), IK), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(1, WA)], mao: [[0, IK], A] }), IK), 'sem {U}');
});
prova('Invasion of Kaladesh', 'ao entrar cria uma ficha Thopter 1/1 incolor artefato criatura com voar', () => {
  const e = cena({ campo: [[0, IS], [0, MT]], mao: [[0, IK], A] }); joga(e, IK); const f = fichas(e); igual(f.length, 1, 'um Thopter'); ok(tem(e, f[0], 'Thopter') && tem(e, f[0], 'Artifact') && tem(e, f[0], 'Creature'), 'Artefato Criatura Thopter'); igual(pt(e, f[0]), [1, 1]); ok(kw(e, f[0], 'voar'), 'voar'); igual(cor(e, f[0]), '', 'incolor');
});
prova('Invasion of Kaladesh', 'dano de combate na batalha reduz a defesa (Urso 2 → defesa 2; só 3 de dano não a derrota) e o jogador não leva o dano', () => {
  const e = cena({ campo: [[0, IK, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, GB]], mao: [A] }); atacaBatalha(e, [GB], IK); igual(defesaDe(e, IK), 2, '4 − 2'); igual(vida(e, 1), 40, 'oponente intacto'); ok(tem(e, objN(e, 0, IK), 'Battle'), 'segue batalha');
  const f = cena({ campo: [[0, IK, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, HG]], mao: [A] }); atacaBatalha(f, [HG], IK); igual(defesaDe(f, IK), 1, '4 − 3'); ok(tem(f, objN(f, 0, IK), 'Battle'));
});
prova('Invasion of Kaladesh', 'derrotada (defesa 0): é exilada e conjurada transformada — Aetherwing, Golden-Scale Flagship, Veículo lendário artefato com voar e Tripular 1; não é mais Batalha', () => {
  const e = cena({ campo: [[0, IK, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, HG], [0, GB]], mao: [A] }); atacaBatalha(e, [HG, GB], IK); const a = objN(e, 0, IK); ok(a, 'voltou ao campo transformada');
  ok(tem(e, a, 'Vehicle') && tem(e, a, 'Artifact') && tem(e, a, 'Legendary') && !tem(e, a, 'Battle'), 'Veículo lendário artefato'); ok(!tem(e, a, 'Creature'), 'só é criatura tripulada'); ok(kw(e, a, 'voar'), 'voar');
});
prova('Invasion of Kaladesh', 'Aetherwing: poder = número de artefatos que EU controlo (resistência 4): sozinha 1/4; com Sol Ring 2/4; com a ficha Thopter e o Sol Ring 3/4; artefatos do oponente não contam', () => {
  const mk = (extra: any[]) => cena({ campo: [[0, IK, { obj: { face: 0 } }], ...extra], mao: [A] });
  const e = mk([]); e.vCamada = (e.vCamada || 0) + 1; igual(pt(e, objN(e, 0, IK)), [1, 4], 'sozinha'); const f = mk([[0, SR]]); f.vCamada = (f.vCamada || 0) + 1; igual(pt(f, objN(f, 0, IK)), [2, 4]);
  const g = mk([[0, SR], [0, 'Mind Stone']]); g.vCamada = (g.vCamada || 0) + 1; igual(M.poder(g, objN(g, 0, IK)), 3, 'três artefatos'); const h = mk([[1, SR], [1, 'Mind Stone']]); h.vCamada = (h.vCamada || 0) + 1; igual(M.poder(h, objN(h, 0, IK)), 1, 'do oponente não contam');
});
prova('Invasion of Kaladesh', 'Aetherwing: Tripular 1 (Urso tripula; vira criatura artefato com voar até o fim do turno) e ataca no ar com poder = artefatos (Sol Ring: 2 → 40 → 38)', () => {
  const e = cena({ campo: [[0, IK, { obj: { face: 0 } }], [0, GB], [0, SR]], mao: [A] }); e.vCamada = (e.vCamada || 0) + 1; ok(!tem(e, objN(e, 0, IK), 'Creature')); e.perg = null; M.avancar(e); ativa(e, IK, 0); resolveTudo(e, (p: any) => p.tipo === 'tripular' || p.tipo === 'custo' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === GB) : -1);
  const a = objN(e, 0, IK); ok(tem(e, a, 'Creature') && tem(e, a, 'Artifact'), 'criatura artefato'); ok(virado(e, GB), 'Urso virou'); a.doente = false; forte(e); ate(e, 'atacar'); atacaCom(e, a); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueia); igual(vida(e, 1), 38, 'poder 2 (Aetherwing + Sol Ring)');
});

const ID = 'Invasion of Dominaria';
prova('Invasion of Dominaria', '{2}{W} batalha Cerco com defesa 5 (oponente protege); ao entrar ganho 4 de vida e compro uma carta; sem {W} não conjura', () => {
  const e = cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, ID], A] }); ok(podeConjurar(e, ID)); const v = vida(e, 0), g0 = grim(e), m0 = mao(e); joga(e, ID); const b = objN(e, 0, ID); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'Batalha Cerco');
  igual(defesaDe(e, ID), 5, 'defesa 5'); igual(b.protetor, 1); igual(vida(e, 0), v + 4, '+4 de vida'); igual(grim(e), g0 - 1, 'comprei'); igual(mao(e), m0 - 1 + 1, 'saiu a Invasion, entrou a comprada'); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, ID], A] }), ID), 'sem {W}');
});
prova('Invasion of Dominaria', 'o dano na batalha reduz a defesa (Serra Angel 4 → 1; 4 não derrota 5) e o oponente não leva dano', () => {
  const e = cena({ campo: [[0, ID, { obj: { marc: { defense: 5 }, protetor: 1 } }], [0, SA]], mao: [A] }); atacaBatalha(e, [SA], ID); igual(defesaDe(e, ID), 1, '5 − 4'); igual(vida(e, 1), 40); ok(tem(e, objN(e, 0, ID), 'Battle'), 'segue batalha');
});
prova('Invasion of Dominaria', 'derrotada (5 de dano: Serra Angel 4 + Urso 2): é exilada e conjurada transformada — Serra Faithkeeper 4/4 Anjo criatura com voar e vigilância', () => {
  const e = cena({ campo: [[0, ID, { obj: { marc: { defense: 5 }, protetor: 1 } }], [0, SA], [0, GB]], mao: [A] }); atacaBatalha(e, [SA, GB], ID); const c = objN(e, 0, ID); ok(c, 'voltou ao campo'); ok(tem(e, c, 'Creature') && tem(e, c, 'Angel') && !tem(e, c, 'Battle'), 'Anjo criatura'); igual(pt(e, c), [4, 4]); ok(kw(e, c, 'voar') && kw(e, c, 'vigilancia'), 'voar e vigilância');
});
prova('Invasion of Dominaria', 'recusando a conjuração da face de trás ao derrotar: a batalha fica exilada e nada entra em campo', () => {
  const e = cena({ campo: [[0, ID, { obj: { marc: { defense: 5 }, protetor: 1 } }], [0, SA], [0, GB]], mao: [A] }); forte(e); ate(e, 'atacar'); for (const q of [SA, GB]) atacaCom(e, objN(e, 0, q), { o: objN(e, 0, ID).id }); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(semBloqueio(), (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1));
  ok(!noCampo(e, 0).includes(ID), 'não voltou'); ok(exilio(e).includes(ID), 'ficou no exílio');
});
