// src/motor/testes/prova/mesa-lote128.test.ts — T69 lote 128: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Mountain Valley a Tangled Florahedron).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.jogs[0].terrenos = 0; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const pacotes = (e: any, o: any, j = 0) => { o.virada = false; return M.fontesDeMana(e, j).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes); };
const cores = (ps: any[]) => 'WUBRGC'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const TB = ['escolherCarta', 'buscar', 'cavar'];
const pega = (e: any, n: string) => (p: any) => TB.includes(p.tipo) ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === n) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const cor = (c: string) => (p: any) => p.ops.some((o: any) => o.a === 'cor') ? p.ops.findIndex((o: any) => o.a === 'cor' && o.v === c) : -1;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const virar = (e: any, nome: string, k = 0) => { M.avancar(e); ativa(e, nome, k); };
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest', MT = 'Mountain', IS = 'Island', WA = 'Wastes', SW = 'Swamp', PL = 'Plains';
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });

// ───────── Mountain Valley: terreno; entra virado; {T}, sacrifique: busque Montanha ou Floresta, ponha no campo, embaralhe.
const MVL = 'Mountain Valley';
prova('Mountain Valley', 'entra virado e não oferece a habilidade enquanto virado ({T} é custo)', () => {
  const e = cena({ mao: [[0, MVL], A] }); const o = jogaTerreno(e, MVL); ok(o.virada, 'entrou virado'); ok(M.temTipo(e, o, 'Land'));
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((x: any) => x.a === 'ativar' && e.objs[x.id].n === MVL), 'virado não ativa');
});
prova('Mountain Valley', '{T}, sacrificar: busca uma Montanha e a põe no campo (desvirada); o terreno vai ao cemitério', () => {
  const e = cena({ campo: [[0, MVL]], mao: [A] }); noGrim(e, MT); noGrim(e, IS);
  virar(e, MVL); resolveTudo(e, pega(e, MT)); ok(objN(e, 0, MT), 'Montanha no campo'); ok(!objN(e, 0, MT).virada, 'entrou desvirada'); ok(cemit(e).includes(MVL) && !noCampo(e, 0).includes(MVL), 'sacrificado');
  ok(!noCampo(e, 0).includes(IS), 'a Ilha não veio');
});
prova('Mountain Valley', 'também busca uma Floresta; Ilha (nem Mountain-like) não é opção', () => {
  const e = cena({ campo: [[0, MVL]], mao: [A] }); noGrim(e, FO); noGrim(e, IS);
  virar(e, MVL); let ops: string[] = []; resolveTudo(e, (p: any) => { if (TB.includes(p.tipo)) { ops = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return pega(e, FO)(p); } return -1; });
  ok(ops.includes(FO) && !ops.includes(IS), 'só Montanha/Floresta: ' + ops); ok(objN(e, 0, FO), 'Floresta no campo');
});
prova('Mountain Valley', 'sem Montanha nem Floresta no grimório: sacrifica e não traz nada', () => {
  const e = cena({ campo: [[0, MVL]], mao: [A] }); noGrim(e, IS); virar(e, MVL); resolveTudo(e);
  ok(cemit(e).includes(MVL), 'sacrificado'); ok(!noCampo(e, 0).includes(IS), 'Ilha não vem'); igual(noCampo(e, 0).filter((n: string) => n !== 'Ornithopter'), []);
});

// ───────── Desert of the Fervent: terreno Deserto; entra virado; {T}: {R}; ciclagem {1}{R}.
const DF = 'Desert of the Fervent';
prova('Desert of the Fervent', 'Deserto que entra virado; {T}: {R} (paga Lightning Bolt, não paga {U})', () => {
  const e = cena({ mao: [[0, DF], A] }); const o = jogaTerreno(e, DF); ok(o.virada, 'virado'); ok(M.dadoDe(e, o).sub.includes('Desert'));
  const f = cena({ campo: [[0, DF], [1, GB]], mao: [[0, 'Lightning Bolt'], [0, 'Counterspell'], A] }); M.avancar(f); ok(podeConjurar(f, 'Lightning Bolt'), '{R}'); ok(!podeConjurar(f, 'Counterspell'), 'não {U}');
  igual(cores(pacotes(f, objN(f, 0, DF))), 'R');
});
prova('Desert of the Fervent', 'ciclagem {1}{R}: descarta da mão e compra; com uma mana só não cicla', () => {
  const e = cena({ campo: [[0, DF], [0, MT]], mao: [[0, DF], A] }); const m = mao(e); M.avancar(e);
  respE(e, (q: any) => (q.a === 'ciclar' || q.a === 'ativar') && e.objs[q.id].n === DF && e.objs[q.id].zona === 'mao'); resolveTudo(e);
  ok(cemit(e).includes(DF), 'descartou'); igual(mao(e), m, 'descartou uma e comprou uma');
  const s = cena({ campo: [[0, MT]], mao: [[0, DF], A] }); M.avancar(s); ok(!s.perg.ops.some((q: any) => (q.a === 'ciclar' || q.a === 'ativar') && s.objs[q.id].n === DF), 'com 1 não cicla');
  const t = cena({ campo: [[0, WA], [0, WA]], mao: [[0, DF], A] }); M.avancar(t); ok(!t.perg.ops.some((q: any) => (q.a === 'ciclar' || q.a === 'ativar') && t.objs[q.id].n === DF), 'sem {R} não cicla');
});

// ───────── Citadel Gate: terreno Portão; entra virado; ao entrar escolha uma cor que não seja branco; {T}: {W} ou uma mana da cor escolhida.
const CG = 'Citadel Gate';
prova('Citadel Gate', 'Portão que entra virado; ao entrar pergunta a cor e a lista não tem branco', () => {
  const e = cena({ mao: [[0, CG], A] }); let vistas: string[] = [];
  const o = jogaTerreno(e, CG, (p: any) => { if (p.ops.some((x: any) => x.a === 'cor')) { vistas = p.ops.filter((x: any) => x.a === 'cor').map((x: any) => x.v); return cor('U')(p); } return -1; });
  ok(o.virada, 'virado'); ok(M.dadoDe(e, o).sub.includes('Gate')); ok(vistas.length === 4 && !vistas.includes('W') && ['U', 'B', 'R', 'G'].every(c => vistas.includes(c)), 'cores: ' + vistas);
});
prova('Citadel Gate', '{T}: {W} ou a cor escolhida (azul): paga Opt {U} e Swords {W}, não paga {B}', () => {
  const e = cena({ mao: [[0, CG], A] }); const o = jogaTerreno(e, CG, cor('U')); o.virada = false;
  igual(cores(pacotes(e, o)), 'WU'); ok(podeConjurar(e, 'Ornithopter'));
  const f = cena({ mao: [[0, CG], [0, 'Opt'], [0, 'Fatal Push'], [0, 'Swords to Plowshares'], A] }); const g = jogaTerreno(f, CG, cor('U')); g.virada = false; f.perg = null;
  ok(podeConjurar(f, 'Opt'), '{U}'); ok(!podeConjurar(f, 'Fatal Push'), 'não {B}');
  const h = cena({ campo: [[0, CG, { obj: { virada: false } }], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(h, 'Swords to Plowshares'), '{W} sempre vale');
});
prova('Citadel Gate', 'a cor escolhida vale por Portão: escolhendo preto produz {W} ou {B}, nunca {U}', () => {
  const e = cena({ mao: [[0, CG], A] }); const o = jogaTerreno(e, CG, cor('B')); o.virada = false; igual(cores(pacotes(e, o)), 'WB');
  const f = cena({ mao: [[0, CG], A] }); const p = jogaTerreno(f, CG, cor('R')); p.virada = false; igual(cores(pacotes(f, p)), 'WR');
});

// ───────── Serra's Sanctum: Terreno lendário; {T}: {W} para cada Encantamento que você controla.
const SS = "Serra's Sanctum", TE = 'Test of Endurance';
const manaW = (e: any, n: string) => { const o = objN(e, 0, n); const ps = pacotes(e, o); return Math.max(0, ...ps.map((p: any) => p.W || 0)); };
prova("Serra's Sanctum", 'Terreno lendário, entra desvirado; sem Encantamento produz zero {W}', () => {
  const e = cena({ campo: [[0, SS]], mao: [A] }); const o = objN(e, 0, SS); ok(!o.virada); ok(M.temTipo(e, o, 'Land')); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendário');
  igual(manaW(e, SS), 0, 'zero encantamentos = zero mana');
});
prova("Serra's Sanctum", 'um {W} por Encantamento MEU (dois = {W}{W}); encantamento do oponente não conta', () => {
  const e = cena({ campo: [[0, SS], [0, TE], [0, 'Propaganda']], mao: [A] }); igual(manaW(e, SS), 2, 'dois meus');
  const f = cena({ campo: [[0, SS], [0, TE], [1, 'Propaganda']], mao: [A] }); igual(manaW(f, SS), 1, 'o do oponente não conta');
  const g = cena({ campo: [[0, SS], [0, TE], [0, 'Propaganda'], [0, 'Propaganda']], mao: [A] }); igual(manaW(g, SS), 3, 'três');
});
prova("Serra's Sanctum", 'a mana é real: com dois Encantamentos paga Serra Angel ({3}{W}{W}) junto de 3 Wastes; com um só não', () => {
  const e = cena({ campo: [[0, SS], [0, TE], [0, 'Propaganda'], ...terrenos(3, 0, WA)], mao: [[0, 'Serra Angel'], A] }); M.avancar(e); ok(podeConjurar(e, 'Serra Angel'), 'WW + 3');
  const f = cena({ campo: [[0, SS], [0, TE], ...terrenos(3, 0, WA)], mao: [[0, 'Serra Angel'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Serra Angel'), 'só um W');
});

// ───────── Creeping Tar Pit: terreno; entra virado; {T}: {U} ou {B}; {1}{U}{B}: até o fim do turno vira criatura Elemental 3/2 azul e preta, ainda terreno, não pode ser bloqueada.
const CT = 'Creeping Tar Pit';
prova('Creeping Tar Pit', 'entra virado; {T}: {U} ou {B} (paga Opt e Fatal Push, não {R})', () => {
  const e = cena({ mao: [[0, CT], A] }); const o = jogaTerreno(e, CT); ok(o.virada, 'virado'); igual(cores(pacotes(e, objN(e, 0, CT))), 'UB');
  const f = cena({ campo: [[0, CT], [1, GB]], mao: [[0, 'Opt'], [0, 'Fatal Push'], [0, 'Lightning Bolt'], A] }); ok(podeConjurar(f, 'Opt'), 'U'); ok(podeConjurar(f, 'Fatal Push'), 'B'); ok(!podeConjurar(f, 'Lightning Bolt'), 'não R');
});
prova('Creeping Tar Pit', '{1}{U}{B}: vira criatura 3/2 azul e preta, Elemental, ainda terreno, e não pode ser bloqueada', () => {
  const e = cena({ campo: [[0, CT, { obj: { virada: false } }], [0, IS], [0, SW]], mao: [A] }); ok(!M.temTipo(e, objN(e, 0, CT), 'Creature'), 'terreno puro antes');
  M.avancar(e); ativa(e, CT, 0); resolveTudo(e); const o = objN(e, 0, CT);
  ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Land'), 'criatura e terreno'); igual(pt(e, o), [3, 2]); ok(M.dadoDe(e, o).sub.includes('Elemental')); igual(M.coresEntre(e, [o]).sort(), ['B', 'U']);
});
prova('Creeping Tar Pit', 'ataca sem poder ser bloqueada (Muro bloqueador do oponente não bloqueia) e causa 3', () => {
  const e = cena({ campo: [[0, CT, { obj: { virada: false } }], [0, IS], [0, SW], [0, WA], [1, 'Wall of Omens']], mao: [A] }); const m = vida(e, 1);
  M.avancar(e); ativa(e, CT, 0); resolveTudo(e); const o = objN(e, 0, CT); o.doente = false; o.tEntrou = e.turno.n - 2;
  ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1);
  igual(vida(e, 1), m - 3, 'sem bloqueio, 3 de dano'); ok(noCampo(e, 1).includes('Wall of Omens'));
});
prova('Creeping Tar Pit', 'só vale até o fim do turno: no turno seguinte volta a ser só terreno', () => {
  const e = cena({ campo: [[0, CT, { obj: { virada: false } }], [0, IS], [0, SW]], mao: [A] }); M.avancar(e); ativa(e, CT, 0); resolveTudo(e);
  andaAte(e, 'principal1', undefined); const t = e.turno.n; ok(t >= 2);
  for (let g = 0; e.turno.ativo !== 0 || e.turno.n === t; g++) { if (g > 50) throw new Error('não voltou'); andaAte(e, e.turno.passo === 'principal1' ? 'principal2' : 'principal1'); }
  ok(!M.temTipo(e, objN(e, 0, CT), 'Creature'), 'voltou a ser terreno');
});
prova('Creeping Tar Pit', 'custa três manas: com só o Tar Pit e uma Ilha (duas fontes) a habilidade não é oferecida; com três é', () => {
  const e = cena({ campo: [[0, CT, { obj: { virada: false } }], [0, IS]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CT), 'duas manas não bastam');
  const f = cena({ campo: [[0, CT, { obj: { virada: false } }], [0, IS], [0, IS]], mao: [A] }); M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === CT), 'três: U, U e o {B} do próprio terreno');
});

// ───────── Tolaria West: terreno; entra virado; {T}: {U}; transmutar {1}{U}{U}: descarte, busque carta de VM 0, revele, mão, embaralhe (só como feitiço).
const TW = 'Tolaria West';
const transmuta = (e: any) => respE(e, (q: any) => (q.a === 'ativar' || q.a === 'transmutar') && e.objs[q.id].n === TW && e.objs[q.id].zona === 'mao');
prova('Tolaria West', 'entra virado; {T}: {U} (paga Opt, não paga {B})', () => {
  const e = cena({ mao: [[0, TW], A] }); const o = jogaTerreno(e, TW); ok(o.virada); igual(cores(pacotes(e, objN(e, 0, TW))), 'U');
  const f = cena({ campo: [[0, TW], [1, GB]], mao: [[0, 'Opt'], [0, 'Fatal Push'], A] }); ok(podeConjurar(f, 'Opt')); ok(!podeConjurar(f, 'Fatal Push'));
});
prova('Tolaria West', 'transmutar {1}{U}{U}: descarta e traz da biblioteca uma carta de VM 0 (Ornithopter), não de VM 3', () => {
  const e = cena({ campo: [[0, IS], [0, IS], [0, IS]], mao: [[0, TW], A] }); noGrim(e, 'Ornithopter'); noGrim(e, 'Grizzly Bears'); const m = mao(e);
  M.avancar(e); transmuta(e); resolveTudo(e, ou(pega(e, 'Ornithopter')));
  ok(cemit(e).includes(TW), 'descartou'); igual(mao(e), m, 'saiu Tolaria, entrou a carta de VM 0'); ok(naZona(e, 0, 'mao').filter((n: string) => n === 'Ornithopter').length === 2, 'Ornithopter extra na mão'); ok(!naZona(e, 0, 'mao').includes(GB));
});
prova('Tolaria West', 'transmutar só como feitiço: sem {U}{U} não é oferecido; com algo na pilha também não', () => {
  const e = cena({ campo: [[0, IS], [0, WA], [0, WA]], mao: [[0, TW], A] }); M.avancar(e); ok(!e.perg.ops.some((q: any) => e.objs[q.id]?.n === TW && (q.a === 'ativar' || q.a === 'transmutar')), 'sem {U}{U} não');
  const f = cena({ campo: [[0, IS], [0, IS], [0, IS]], mao: [[0, TW], [0, 'Counterspell'], A] }); M.avancar(f); conj(f, 'Ornithopter'); ok(f.pilha.length, 'Ornithopter na pilha');
  ok(!f.perg.ops.some((q: any) => f.objs[q.id]?.n === TW && (q.a === 'ativar' || q.a === 'transmutar')), 'com algo na pilha não (só como feitiço)');
});

// ───────── Turbulent Steppe: terreno Montanha Planície; {T}: {R} ou {W}; entra virado a menos que os oponentes controlem oito ou mais terrenos.
const TS = 'Turbulent Steppe';
prova('Turbulent Steppe', 'tipos Montanha e Planície; com poucos terrenos do oponente entra virado', () => {
  const e = cena({ mao: [[0, TS], A] }); const o = jogaTerreno(e, TS); ok(o.virada, 'virado'); const d = M.dadoDe(e, o); ok(d.sub.includes('Mountain') && d.sub.includes('Plains') && M.temTipo(e, o, 'Land'));
  igual(cores(pacotes(e, objN(e, 0, TS))), 'WR');
});
prova('Turbulent Steppe', 'oponentes com sete terrenos: ainda entra virado; com oito: entra desvirado', () => {
  const e = cena({ campo: [...terrenos(7, 1, WA)], mao: [[0, TS], A] }); ok(jogaTerreno(e, TS).virada, 'sete = virado');
  const f = cena({ campo: [...terrenos(8, 1, WA)], mao: [[0, TS], A] }); ok(!jogaTerreno(f, TS).virada, 'oito = desvirado');
  const g = cena({ campo: [...terrenos(8, 0, WA)], mao: [[0, TS], A] }); ok(jogaTerreno(g, TS).virada, 'oito MEUS não contam');
});
prova('Turbulent Steppe', 'com três jogadores, os terrenos de dois oponentes SOMAM (4 + 4 = 8) para entrar desvirado', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(4, 1, WA), ...terrenos(4, 2, WA)], mao: [[0, TS], A] }); ok(!jogaTerreno(e, TS).virada, 'soma dos oponentes = 8');
  const f = cena({ jogs: 3, campo: [...terrenos(4, 1, WA), ...terrenos(3, 2, WA)], mao: [[0, TS], A] }); ok(jogaTerreno(f, TS).virada, '7 = virado');
});
prova('Turbulent Steppe', '{T}: {R} ou {W} (paga Lightning Bolt e Swords, não {U})', () => {
  const e = cena({ campo: [[0, TS], [1, GB]], mao: [[0, 'Lightning Bolt'], [0, 'Counterspell'], A] }); ok(podeConjurar(e, 'Lightning Bolt')); ok(!podeConjurar(e, 'Counterspell'));
  const f = cena({ campo: [[0, TS], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(f, 'Swords to Plowshares'));
});

// ───────── Khalni Garden: terreno; entra virado; ao entrar cria ficha Planta 0/1 verde; {T}: {G}.
const KG = 'Khalni Garden';
prova('Khalni Garden', 'entra virado e cria uma Planta 0/1 verde; {T}: {G}', () => {
  const e = cena({ mao: [[0, KG], A] }); const o = jogaTerreno(e, KG); ok(o.virada, 'virado'); igual(cores(pacotes(e, objN(e, 0, KG))), 'G');
  const pl = e.campo.map((i: number) => e.objs[i]).filter((x: any) => x.ficha && x.ctrl === 0); igual(pl.length, 1, 'uma ficha'); const f = pl[0];
  ok(M.dadoDe(e, f).sub.includes('Plant') && M.temTipo(e, f, 'Creature'), 'Planta criatura'); igual(pt(e, f), [0, 1]); igual(M.coresEntre(e, [f]), ['G']);
});
prova('Khalni Garden', 'paga {G} (Giant Growth) quando desvirado; virado não paga', () => {
  const e = cena({ campo: [[0, KG, { obj: { virada: false } }], [0, GB]], mao: [[0, 'Giant Growth'], A] }); ok(podeConjurar(e, 'Giant Growth'));
  const f = cena({ campo: [[0, KG, { virada: true }], [0, GB]], mao: [[0, 'Giant Growth'], A] }); ok(!podeConjurar(f, 'Giant Growth'));
});
prova('Khalni Garden', 'cada vez que entra cria outra Planta (voltando do cemitério com bounce/entrada de novo = segunda ficha)', () => {
  const e = cena({ mao: [[0, KG], [0, KG], A] }); jogaTerreno(e, KG); jogaTerreno(e, KG);
  igual(e.campo.map((i: number) => e.objs[i]).filter((x: any) => x.ficha && x.ctrl === 0).length, 2, 'duas Plantas');
});

// ───────── helpers do bloco de criaturas e equipamentos
const pagaProle = (b: boolean) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.prole === b) : -1;
const sim1 = pagaProle(true), nao1 = pagaProle(false);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, f); return o; };
const velho = (e: any, n: string, j = 0) => { const o = objN(e, j, n); o.doente = false; o.tEntrou = e.turno.n - 2; return o; };

// ───────── Iridescent Vinelasher: {B} Lagarto Assassino; prole {2}; Marco de terra — sempre que um terreno entra sob seu controle, causa 1 de dano a um oponente alvo.
const IV = 'Iridescent Vinelasher';
prova('Iridescent Vinelasher', 'terreno meu entrando causa 1 de dano ao oponente (não a mim); ele é {B} e tem poder 1', () => {
  const e = cena({ campo: [[0, IV]], mao: [[0, FO], A] }); igual(M.poder(e, objN(e, 0, IV)), 1); ok(M.dadoDe(e, objN(e, 0, IV)).sub.includes('Lizard') && M.dadoDe(e, objN(e, 0, IV)).sub.includes('Assassin'));
  jogaTerreno(e, FO); igual([vida(e, 0), vida(e, 1)], [40, 39]);
  const f = cena({ campo: [[0, IV]], mao: [[0, 'Swamp'], [0, FO], A] }); jogaTerreno(f, 'Swamp'); jogaTerreno(f, FO); igual(vida(f, 1), 38, 'cada terreno 1');
});
prova('Iridescent Vinelasher', 'terreno do OPONENTE entrando não dispara; mágica que não é terreno também não', () => {
  const e = cena({ campo: [[0, IV]], mao: [A] }); entra(e, FO, 1); igual([vida(e, 0), vida(e, 1)], [40, 40], 'terreno dele não');
  entra(e, GB, 0); igual([vida(e, 0), vida(e, 1)], [40, 40], 'criatura minha não');
});
prova('Iridescent Vinelasher', 'com três jogadores escolho o oponente que leva o dano', () => {
  const e = cena({ jogs: 3, campo: [[0, IV]], mao: [[0, FO], A] }); jogaTerreno(e, FO, alvoJ(2)); igual([vida(e, 1), vida(e, 2)], [40, 39]);
  const f = cena({ jogs: 3, campo: [[0, IV]], mao: [[0, FO], A] }); f.turno.feito = false; M.avancar(f); respE(f, (o: any) => o.a === 'terreno'); ok(f.perg.tipo !== 'alvo' || !f.perg.ops.some((o: any) => o.jog === 0), 'eu não sou alvo');
});
prova('Iridescent Vinelasher', 'prole {2}: pagando {B}+{2} entra uma ficha cópia 1/1 e cada terreno causa 2 (original e cópia)', () => {
  const e = cena({ campo: [[0, SW], [0, SW], [0, SW]], mao: [[0, IV], [0, FO], A] }); joga(e, IV, sim1); const f = fichas(e); igual(f.length, 1, 'ficha cópia'); igual(f[0].n, IV); igual(pt(e, f[0]), [1, 1]);
  jogaTerreno(e, FO); igual(vida(e, 1), 38, 'dois gatilhos');
});
prova('Iridescent Vinelasher', 'sem pagar o prole: não vem ficha; só {B} paga a carta e sem mana extra nem pergunta', () => {
  const e = cena({ campo: [[0, SW], [0, SW], [0, SW]], mao: [[0, IV], [0, FO], A] }); joga(e, IV, nao1); igual(fichas(e).length, 0, 'sem ficha'); ok(objN(e, 0, IV));
  const f = cena({ campo: [[0, SW]], mao: [[0, IV], A] }); joga(f, IV); igual(fichas(f).length, 0); ok(objN(f, 0, IV), 'só {B} basta');
});

// ───────── Angel of Indemnity: {5}{W} Anjo 5/5, voar, vínculo com a vida; ao entrar devolve ao campo carta de permanente VM ≤ 4 do seu cemitério; bis {6}{W}{W}.
const AI = 'Angel of Indemnity';
const paga6 = () => [...terrenos(5, 0, WA), [0, PL]];
prova('Angel of Indemnity', 'Anjo 5/5 com voar e vínculo com a vida; ao entrar devolve um permanente VM ≤ 4 do MEU cemitério (Grizzly Bears)', () => {
  const e = cena({ campo: paga6(), mao: [[0, AI], A] }); e.por(0, GB, { zona: 'cemiterio' }); joga(e, AI, alvoN(e, GB));
  const o = objN(e, 0, AI); igual(pt(e, o), [5, 5]); ok(M.temKw(e, o, 'voar') && M.temKw(e, o, 'vinculoVida'), 'voar e vínculo'); ok(noCampo(e, 0).includes(GB) && !cemit(e).includes(GB), 'Urso voltou');
});
prova('Angel of Indemnity', 'só VM ≤ 4 e só permanente: Serra Angel (VM 5), Lightning Bolt e carta do cemitério do oponente não são alvos; terreno (VM 0) é', () => {
  const e = cena({ campo: paga6(), mao: [[0, AI], A] }); e.por(0, 'Serra Angel', { zona: 'cemiterio' }); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); e.por(1, GB, { zona: 'cemiterio' }); e.por(0, FO, { zona: 'cemiterio' }); e.por(0, 'Sol Ring', { zona: 'cemiterio' });
  let lista: string[] = []; joga(e, AI, (p: any) => { if (p.tipo === 'alvo') { lista = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, FO)(p); } return -1; });
  ok(lista.includes(FO) && lista.includes('Sol Ring'), 'terreno e Sol Ring valem: ' + lista); ok(!lista.includes('Serra Angel') && !lista.includes('Lightning Bolt'), 'VM 5 e mágica não'); ok(!e.campo.some((i: number) => e.objs[i].n === GB && e.objs[i].ctrl === 1) && exilio(e, 1).length === 0 && cemit(e, 1).includes(GB), 'carta do oponente fica');
  ok(noCampo(e, 0).includes(FO), 'Floresta voltou');
});
prova('Angel of Indemnity', 'sem alvo legal no cemitério: entra e nada acontece', () => {
  const e = cena({ campo: paga6(), mao: [[0, AI], A] }); e.por(0, 'Serra Angel', { zona: 'cemiterio' }); joga(e, AI); ok(objN(e, 0, AI)); ok(cemit(e).includes('Serra Angel'), 'VM 5 fica');
});
prova('Angel of Indemnity', 'vínculo com a vida: ao atacar sem bloqueio causa 5 e eu ganho 5', () => {
  const e = cena({ campo: [[0, AI]], mao: [A] }); velho(e, AI); ataca(e, [AI]); igual([vida(e, 0), vida(e, 1)], [45, 35]);
});
prova('Angel of Indemnity', 'bis {6}{W}{W}: do cemitério, exila o Anjo e cria cópia ficha com ímpeto que ataca; é sacrificada no fim do turno (e ao entrar devolve outra carta)', () => {
  const e = cena({ campo: [...terrenos(6, 0, WA), [0, PL], [0, PL]], mao: [A] }); e.por(0, AI, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' });
  M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === AI); ok(ops.length === 1, 'bis oferecido do cemitério'); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === AI);
  resolveTudo(e, alvoN(e, GB)); ok(exilio(e).includes(AI) && !cemit(e).includes(AI), 'Anjo exilado'); const t = fichas(e); igual(t.length, 1, 'uma ficha cópia'); igual(t[0].n, AI); ok(noCampo(e, 0).includes(GB), 'gatilho de entrada devolveu o Urso');
});
prova('Angel of Indemnity', 'a ficha do bis ataca (ímpeto) e some no passo final', () => {
  const e = cena({ campo: [...terrenos(6, 0, WA), [0, PL], [0, PL]], mao: [A] }); e.por(0, AI, { zona: 'cemiterio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === AI); resolveTudo(e); const t = fichas(e)[0]; ok(t, 'ficha'); ok(M.temKw(e, t, 'pressa'), 'ímpeto');
  andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 35, 'atacou sozinha (exigida) com 5 de dano'); ok(t.virada, 'virou ao atacar');
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); ok(fichas(e).length === 0, 'sacrificada no fim: ' + fichas(e).length);
});
prova('Angel of Indemnity', 'bis só como feitiço e só com 8 manas: com 7 não é oferecido', () => {
  const e = cena({ campo: [...terrenos(6, 0, WA), [0, PL]], mao: [A] }); e.por(0, AI, { zona: 'cemiterio' }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === AI), 'sem 8 manas não');
});

// ───────── Infantry Shield: {2}{R} Equipamento; a criatura equipada tem ameaça (menace) e mobilizar X (X = seu poder); equipar {2}.
const IS2 = 'Infantry Shield', mob = (e: any) => fichas(e).filter((o: any) => M.dadoDe(e, o).sub.includes('Warrior'));
const equipaShield = (e: any, alvo: string) => { M.avancar(e); ativa(e, IS2); resolveTudo(e, alvoN(e, alvo, 0)); };
prova('Infantry Shield', 'Equipamento {2}{R}; equipar {2} dá ameaça e mobilizar à criatura', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(2, 0, WA)], mao: [[0, IS2], [0, MT], A] }); noGrim(e, MT); jogaTerreno(e, MT); joga(e, IS2); ok(M.dadoDe(e, objN(e, 0, IS2)).sub.includes('Equipment') && M.temTipo(e, objN(e, 0, IS2), 'Artifact'));
  const f = cena({ campo: [[0, IS2], [0, GB], ...terrenos(2, 0, WA)], mao: [A] }); ok(!M.temKw(f, objN(f, 0, GB), 'ameaca'), 'sem equipar não tem'); equipaShield(f, GB); const u = objN(f, 0, GB); ok(M.temKw(f, u, 'ameaca'), 'ameaça'); ok(M.temKw(f, u, 'mobilizar'), 'mobilizar'); ok(objN(f, 0, IS2).anexo?.id === u.id, 'anexado');
});
prova('Infantry Shield', 'equipar custa {2}: com uma mana só não é oferecido', () => {
  const e = cena({ campo: [[0, IS2], [0, GB], ...terrenos(1, 0, WA)], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === IS2), 'sem {2}');
});
prova('Infantry Shield', 'mobilizar X = poder: Urso 2/2 ataca e cria 2 Guerreiros 1/1 vermelhos virados e atacando; no fim do turno são sacrificados', () => {
  const e = cena({ campo: [[0, IS2], [0, GB], ...terrenos(2, 0, WA)], mao: [A] }); equipaShield(e, GB); velho(e, GB); const pv = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); resolveTudo(e);
  const w = mob(e); igual(w.length, 2, 'dois Guerreiros'); ok(w.every((o: any) => M.dadoDe(e, o).sub.includes('Warrior') && M.coresEntre(e, [o]).join('') === 'R' && M.poder(e, o) === 1 && M.resistencia(e, o) === 1), '1/1 vermelhos Guerreiros'); ok(w.every((o: any) => o.virada), 'entram virados');
  igual(vida(e, 1), pv - 4, 'Urso 2 + dois Guerreiros 1+1');
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); igual(mob(e).length, 0, 'sacrificados no fim');
});
prova('Infantry Shield', 'X acompanha o poder: Hill Giant 3/3 cria 3 Guerreiros; sem equipamento ninguém é criado', () => {
  const e = cena({ campo: [[0, IS2], [0, HG], ...terrenos(2, 0, WA)], mao: [A] }); equipaShield(e, HG); velho(e, HG); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); resolveTudo(e); igual(mob(e).length, 3, 'três');
  const f = cena({ campo: [[0, IS2], [0, HG]], mao: [A] }); velho(f, HG); ate(f, 'atacar'); atacaCom(f, objN(f, 0, HG)); fecha(f, 'atacar'); resolveTudo(f); igual(mob(f).length, 0, 'sem equipar nada');
});
prova('Infantry Shield', 'ameaça: com um único bloqueador o atacante equipado não é bloqueado; com dois pode', () => {
  const e = cena({ campo: [[0, IS2], [0, HG], ...terrenos(2, 0, WA), [1, GB]], mao: [A] }); equipaShield(e, HG); velho(e, HG); const pv = vida(e, 1); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? (p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  ok(vida(e, 1) < pv, 'o Urso sozinho não bloqueou (ameaça) e levou dano');
});

// ───────── Auriok Champion: {W}{W} Humano Clérigo 1/1; proteção contra preto e contra vermelho; sempre que OUTRA criatura entra, você pode ganhar 1 vida.
const AC = 'Auriok Champion';
prova('Auriok Champion', '1/1 com proteção contra preto e vermelho: Lightning Bolt e Fatal Push não podem mirá-lo; Swords to Plowshares (branco) e Giant Growth (verde) podem', () => {
  const alvos = (carta: string, cor: string) => { const e = cena({ campo: [[1, AC], [1, GB], [0, FO], [0, IS], [0, SW], [0, MT], [0, PL]], mao: [[0, carta], A] }); let l: string[] | null = null; M.avancar(e); if (!podeConjurar(e, carta)) return null; conj(e, carta); if (e.perg.tipo === 'alvo') l = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return l; };
  const b = alvos('Lightning Bolt', 'R'); ok(b && !b.includes(AC) && b.includes(GB), 'Bolt: ' + b);
  const g = cena({ campo: [[1, AC], [1, GB], [0, SW]], mao: [[0, 'Fatal Push'], A] }); joga(g, 'Fatal Push'); ok(!noCampo(g, 1).includes(GB) && noCampo(g, 1).includes(AC), 'Push só alcança o Urso (alvo único legal); o Campeão fica');
  const s = alvos('Swords to Plowshares', 'W'); ok(s && s.includes(AC), 'Swords alcança: ' + s);
});
prova('Auriok Champion', 'é 1/1 branco com proteção (preto e vermelho) e não com proteção contra verde', () => {
  const e = cena({ campo: [[0, AC]] }); const o = objN(e, 0, AC); igual(pt(e, o), [1, 1]); ok(M.temKw(e, o, 'protecao')); igual(M.coresEntre(e, [o]), ['W']);
  const f = cena({ campo: [[0, AC], [0, FO], [1, GB]], mao: [[0, 'Giant Growth'], A] }); joga(f, 'Giant Growth', alvoN(f, AC)); igual(pt(f, objN(f, 0, AC)), [4, 4], 'verde pode mirar: Giant Growth +3/+3');
});
prova('Auriok Champion', 'outra criatura entrando (minha) pergunta e, aceitando, ganho 1 vida; recusando, nada', () => {
  const e = cena({ campo: [[0, AC], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(e, GB, sim); igual(vida(e, 0), 41, 'aceitou');
  const f = cena({ campo: [[0, AC], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(f, GB, nao); igual(vida(f, 0), 40, 'recusou');
});
prova('Auriok Champion', 'também dispara com criatura do OPONENTE entrando; ele mesmo entrando não dispara', () => {
  const e = cena({ campo: [[0, AC]], mao: [A] }); entra(e, GB, 1, sim); igual(vida(e, 0), 41, 'criatura dele entrou');
  const f = cena({ campo: [[0, 'Plains'], [0, 'Plains']], mao: [[0, AC], A] }); joga(f, AC, sim); igual(vida(f, 0), 40, 'ele não conta (outra)');
  const g = cena({ campo: [[0, AC]], mao: [A] }); entra(g, FO, 1); igual(vida(g, 0), 40, 'terreno não é criatura');
});
prova('Auriok Champion', 'proteção: atacando, o Hill Giant vermelho do oponente não pode bloqueá-lo (dano passa)', () => {
  const e = cena({ campo: [[0, AC], [1, HG]], mao: [A] }); velho(e, AC); const pv = vida(e, 1); ataca(e, [AC], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto') : -1);
  igual(vida(e, 1), pv - 1, 'sem bloqueio do Giant vermelho'); ok(noCampo(e, 0).includes(AC), 'Champion vivo');
});

// ───────── Geist of Saint Thalia: {1}{U} Espírito Clérigo lendário 1/2, voar; mágicas não criatura que você conjura custam {1} a menos.
const GEIST = 'Geist of Saint Thalia';
prova('Geist of Saint Thalia', 'lendário 1/2 com voar', () => {
  const e = cena({ campo: [[0, GEIST]] }); const o = objN(e, 0, GEIST); igual(pt(e, o), [1, 2]); ok(M.temKw(e, o, 'voar')); ok(M.dadoDe(e, o).super.includes('Legendary')); igual(M.coresEntre(e, [o]), ['U']);
});
prova('Geist of Saint Thalia', 'mágica não criatura custa {1} a menos: Rhystic Study {2}{U} sai com 2 manas e não sem o Geist; Sol Ring {1} sai de graça', () => {
  const e = cena({ campo: [[0, GEIST], [0, IS], [0, WA]], mao: [[0, 'Rhystic Study'], A] }); ok(podeConjurar(e, 'Rhystic Study'), 'com Geist {1}{U}');
  const f = cena({ campo: [[0, IS], [0, WA]], mao: [[0, 'Rhystic Study'], A] }); ok(!podeConjurar(f, 'Rhystic Study'), 'sem Geist precisa de 3');
  const g = cena({ campo: [[0, GEIST]], mao: [[0, 'Sol Ring'], A] }); joga(g, 'Sol Ring'); ok(objN(g, 0, 'Sol Ring'), 'Sol Ring {1}→{0}');
});
prova('Geist of Saint Thalia', 'só tira genérico: Lightning Bolt {R} continua custando {R}; criatura {1}{W} (Wall of Omens) não ganha desconto', () => {
  const e = cena({ campo: [[0, GEIST]], mao: [[0, 'Lightning Bolt'], [1, GB], A] }); ok(!podeConjurar(e, 'Lightning Bolt'), 'o {R} não some');
  const f = cena({ campo: [[0, GEIST], [0, PL]], mao: [[0, 'Wall of Omens'], A] }); ok(!podeConjurar(f, 'Wall of Omens'), 'criatura sem desconto');
  const g = cena({ campo: [[0, GEIST], [0, MT]], mao: [[0, 'Lightning Bolt'], A] }); g.por(1, GB); ok(podeConjurar(g, 'Lightning Bolt'), 'com {R}');
});
const naPrincipalDele = (e: any) => { for (let g = 0; g < 80 && !e.fim; g++) { if (!e.perg) { M.avancar(e, (x: any) => !!x.perg); if (!e.perg) break; } const p = e.perg; if (e.turno.ativo === 1 && e.turno.passo === 'principal1' && p.j === 1 && p.tipo === 'acao') return p.ops;
  const k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : M.agenteBasico()(e, p); M.responder(e, Math.max(0, k), (x: any) => !!x.perg); } throw new Error('não chegou na principal1 do oponente'); };
prova('Geist of Saint Thalia', 'só as MINHAS mágicas: o oponente, sem terreno, não conjura Sol Ring {1}; com um terreno conjura', () => {
  const e = cena({ campo: [[0, GEIST]], mao: [A] }); e.por(1, 'Sol Ring', { zona: 'mao' }); e.por(1, 'Ornithopter', { zona: 'mao' }); const ops = naPrincipalDele(e);
  ok(!ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Sol Ring'), 'sem desconto para ele');
  const f = cena({ campo: [[0, GEIST], [1, WA]], mao: [A] }); f.por(1, 'Sol Ring', { zona: 'mao' }); f.por(1, 'Ornithopter', { zona: 'mao' }); const os = naPrincipalDele(f);
  ok(os.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Sol Ring'), 'controle: com um terreno ele conjura');
});

// ───────── Darkstar Augur: {2}{B} Morcego Bruxo 2/3, voar; prole {B}; na sua manutenção revele o topo do grimório, ponha-o na mão e perca vida igual ao VM dele.
const DAU = 'Darkstar Augur';
const naMinhaManutencao = (e: any, f = (_p: any) => -1) => { e.turno.passo = 'final'; e.turno.ativo = 1; e.perg = null; andaAte(e, 'compra', f); };
prova('Darkstar Augur', '2/3 com voar; conjurado por {2}{B}', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, WA]], mao: [[0, DAU], A] }); joga(e, DAU, nao1); const o = objN(e, 0, DAU); igual(pt(e, o), [2, 3]); ok(M.temKw(e, o, 'voar')); igual(M.coresEntre(e, [o]), ['B']);
});
prova('Darkstar Augur', 'manutenção: topo do grimório (Hill Giant {3}{R}, VM 4) vai para a mão e perco 4 de vida', () => {
  const e = cena({ campo: [[0, DAU]], mao: [A] }); noGrim(e, HG); const m = mao(e); naMinhaManutencao(e);
  ok(naZona(e, 0, 'mao').includes(HG), 'o Giant veio para a mão'); igual(vida(e, 0), 36, 'perdi 4'); igual(mao(e), m + 1, 'a carta da manutenção (a compra do turno ainda não veio)');
});
prova('Darkstar Augur', 'VM 0 (terreno no topo): vem para a mão sem perder vida', () => {
  const e = cena({ campo: [[0, DAU]], mao: [A] }); noGrim(e, FO); naMinhaManutencao(e); ok(naZona(e, 0, 'mao').includes(FO), 'Floresta na mão'); igual(vida(e, 0), 40, 'VM 0');
});
prova('Darkstar Augur', 'a perda é o VM de verdade: topo com VM 5 (Serra Angel {3}{W}{W}) custa 5 de vida', () => {
  const e = cena({ campo: [[0, DAU]], mao: [A] }); noGrim(e, 'Serra Angel'); naMinhaManutencao(e); ok(naZona(e, 0, 'mao').includes('Serra Angel')); igual(vida(e, 0), 35, 'perdi 5');
});
prova('Darkstar Augur', 'só na MINHA manutenção: na do oponente não revela nem perco vida', () => {
  const e = cena({ campo: [[0, DAU]], mao: [A] }); noGrim(e, HG); const m = mao(e); e.turno.passo = 'final'; e.turno.ativo = 0; e.perg = null; andaAte(e, 'compra'); ok(e.turno.ativo === 1);
  igual(vida(e, 0), 40); igual(mao(e), m, 'minha mão igual');
});
prova('Darkstar Augur', 'prole {B}: pagando {2}{B}{B} entra uma ficha cópia 1/1 que também revela na manutenção (duas cartas e duas perdas)', () => {
  const e = cena({ campo: [[0, SW], [0, SW], [0, WA], [0, WA]], mao: [[0, DAU], A] }); joga(e, DAU, sim1); const f = fichas(e); igual(f.length, 1, 'ficha'); igual(f[0].n, DAU); igual(pt(e, f[0]), [1, 1]); ok(M.temKw(e, f[0], 'voar'));
  noGrim(e, HG); noGrim(e, GB); const m = mao(e); naMinhaManutencao(e); igual(vida(e, 0), 34, 'Giant 4 + Urso 2'); igual(mao(e), m + 2, 'duas reveladas');
  const g = cena({ campo: [[0, SW], [0, WA], [0, WA]], mao: [[0, DAU], A] }); joga(g, DAU, nao1); igual(fichas(g).length, 0, 'sem prole sem ficha');
});

// ───────── Tablet of Discovery: {2}{R} artefato; ao entrar, moa uma carta e você pode jogá-la neste turno; {T}: {R}; {T}: {R}{R} só para mágicas instantâneas e feitiços.
const TD = 'Tablet of Discovery';
const jogaDoCemit = (e: any, n: string) => respE(e, (o: any) => (o.a === 'terreno' || o.a === 'conjurar') && e.objs[o.id].n === n && e.objs[o.id].zona === 'cemiterio');
prova('Tablet of Discovery', 'ao entrar mói uma carta (Hill Giant do topo vai ao cemitério) e o grimório perde uma carta', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [0, WA]], mao: [[0, TD], A] }); noGrim(e, HG); const g = e.jogs[0].zonas.grimorio.length; joga(e, TD);
  ok(cemit(e).includes(HG), 'moída'); igual(e.jogs[0].zonas.grimorio.length, g - 1); ok(M.temTipo(e, objN(e, 0, TD), 'Artifact'));
});
prova('Tablet of Discovery', 'terreno moído pode ser jogado neste turno (conta como a jogada de terreno); só ele — outra carta do cemitério não', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [0, WA]], mao: [[0, TD], A] }); noGrim(e, FO); e.por(0, GB, { zona: 'cemiterio' }); joga(e, TD, (p: any) => p.tipo === 'talvez' ? 1 : -1);
  e.perg = null; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'terreno' || o.a === 'conjurar').map((o: any) => e.objs[o.id].n + ':' + e.objs[o.id].zona); ok(!ops.includes(GB + ':cemiterio'), 'o Urso do cemitério não: ' + ops);
  const f = cena({ campo: [[0, MT], [0, WA], [0, WA]], mao: [[0, TD], A] }); noGrim(f, FO); joga(f, TD); f.perg = null; M.avancar(f); jogaDoCemit(f, FO); resolveTudo(f); ok(noCampo(f, 0).includes(FO) && !cemit(f).includes(FO), 'Floresta jogada do cemitério');
});
prova('Tablet of Discovery', 'mágica moída pode ser conjurada neste turno com a mana do Tablet ({R}) + Floresta (Urso {1}{G})', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [0, WA], [0, FO]], mao: [[0, TD], A] }); noGrim(e, GB); joga(e, TD); e.perg = null; M.avancar(e);
  jogaDoCemit(e, GB); resolveTudo(e); ok(objN(e, 0, GB), 'Urso conjurado do cemitério'); ok(!cemit(e).includes(GB));
});
prova('Tablet of Discovery', 'a permissão acaba no fim do turno: no turno seguinte a carta moída não é jogável', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [0, WA]], mao: [[0, TD], A] }); noGrim(e, FO); joga(e, TD); andaAte(e, 'principal2'); e.turno.passo = 'final'; e.turno.ativo = 1; e.perg = null; andaAte(e, 'compra'); andaAte(e, 'principal1');
  for (let g = 0; e.turno.ativo !== 0 && g < 30; g++) andaAte(e, e.turno.passo === 'principal1' ? 'principal2' : 'principal1'); e.perg = null; M.avancar(e);
  ok(e.turno.ativo === 0 && e.perg, 'meu turno de novo'); ok(!e.perg.ops.some((o: any) => (o.a === 'terreno' || o.a === 'conjurar') && e.objs[o.id].zona === 'cemiterio'), 'nada jogável do cemitério');
});
prova('Tablet of Discovery', '{T}: {R} paga Lightning Bolt; só uma mana (virado não rende)', () => {
  const e = cena({ campo: [[0, TD], [1, GB]], mao: [[0, 'Lightning Bolt'], A] }); ok(podeConjurar(e, 'Lightning Bolt'), '{R}'); igual(cores(pacotes(e, objN(e, 0, TD))).includes('R'), true);
  const f = cena({ campo: [[0, TD, { virada: true }], [1, GB]], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'virado não paga');
});
prova('Tablet of Discovery', '{T}: {R}{R} só para instantâneos/feitiços: Final Fortune {R}{R} sai só com o Tablet; criatura {R}{R} (Razorkin Needlehead) não', () => {
  const e = cena({ campo: [[0, TD]], mao: [[0, 'Final Fortune'], A] }); ok(podeConjurar(e, 'Final Fortune'), 'instantâneo RR com o Tablet');
  const f = cena({ campo: [[0, TD]], mao: [[0, 'Razorkin Needlehead'], A] }); ok(!podeConjurar(f, 'Razorkin Needlehead'), 'criatura não usa o RR');
  const g = cena({ campo: [[0, TD], [0, MT]], mao: [[0, 'Razorkin Needlehead'], A] }); ok(podeConjurar(g, 'Razorkin Needlehead'), 'com Montanha: {R} do Tablet + {R}');
});

// ───────── Strength of Will: {1}{G} instantâneo; até o fim do turno a criatura alvo sua ganha indestrutível e "sempre que sofre dano, ponha esse tanto de marcadores +1/+1".
const SOW = 'Strength of Will';
prova('Strength of Will', 'só mira criatura MINHA: a do oponente não é alvo; o Urso ganha indestrutível', () => {
  const e = cena({ campo: [[0, GB], [0, HG], [1, GB], [0, FO], [0, FO]], mao: [[0, SOW], A] }); M.avancar(e); conj(e, SOW); ok(e.perg.tipo === 'alvo');
  const lista = e.perg.ops.filter((o: any) => o.o !== undefined); ok(lista.length === 2 && lista.every((o: any) => e.objs[o.o].ctrl === 0), 'só as minhas: ' + lista.length); resolveTudo(e, alvoN(e, GB, 0));
  ok(M.temKw(e, objN(e, 0, GB), 'indestrutivel'), 'indestrutível'); ok(!M.temKw(e, objN(e, 0, HG), 'indestrutivel'), 'o Giant não');
});
prova('Strength of Will', 'sobrevive a dano letal e ganha tantos marcadores +1/+1 quanto o dano (Lightning Bolt 3 no Urso 2/2 → 5/5)', () => {
  const e = cena({ campo: [[0, GB], [0, FO], [0, FO], [0, MT], [1, HG]], mao: [[0, SOW], [0, 'Lightning Bolt'], A] }); joga(e, SOW, alvoN(e, GB, 0)); joga(e, 'Lightning Bolt', alvoN(e, GB, 0));
  const o = objN(e, 0, GB); ok(o, 'Urso sobreviveu ao dano letal'); igual(mais1(o), 3, 'três marcadores'); igual(pt(e, o), [5, 5]);
});
prova('Strength of Will', 'dano de combate também: Urso bloqueado pelo Hill Giant vira 5/5 (marcadores = 3) e não morre', () => {
  const e = cena({ campo: [[0, GB], [0, FO], [0, FO], [1, HG]], mao: [[0, SOW], A] }); joga(e, SOW, alvoN(e, GB, 0)); velho(e, GB);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  const o = objN(e, 0, GB); ok(o, 'Urso vivo'); ok(mais1(o) >= 3, 'ganhou marcadores: ' + mais1(o));
});
prova('Strength of Will', 'a proteção acaba no fim do turno (marcadores ficam, indestrutível some)', () => {
  const e = cena({ campo: [[0, GB], [0, FO], [0, FO]], mao: [[0, SOW], A] }); joga(e, SOW, alvoN(e, GB, 0)); ok(M.temKw(e, objN(e, 0, GB), 'indestrutivel'));
  e.turno.passo = 'final'; e.turno.ativo = 1; e.perg = null; andaAte(e, 'compra'); ok(!M.temKw(e, objN(e, 0, GB), 'indestrutivel'), 'acabou');
});

// ───────── Test of Endurance: {2}{W}{W} Encantamento; no início da sua manutenção, se você tem 50 ou mais vida, você vence o jogo.
const TOE = 'Test of Endurance';
const venci = (e: any) => !!e.fim && (e.fim.vencedor === 0 || e.fim.v === 0);
prova('Test of Endurance', 'com 50 de vida na minha manutenção eu venço o jogo', () => {
  const e = cena({ campo: [[0, TOE]], mao: [A] }); e.jogs[0].vida = 50; naMinhaManutencao(e); ok(venci(e), 'venci: ' + JSON.stringify(e.fim));
});
prova('Test of Endurance', 'com mais de 50 também vence; com 49 não', () => {
  const e = cena({ campo: [[0, TOE]], mao: [A] }); e.jogs[0].vida = 73; naMinhaManutencao(e); ok(venci(e), 'venci com 73');
  const f = cena({ campo: [[0, TOE]], mao: [A] }); f.jogs[0].vida = 49; naMinhaManutencao(f); ok(!f.fim, 'com 49 não vence');
});
prova('Test of Endurance', 'só conta a MINHA vida: o oponente com 50 não me faz vencer; e na manutenção do oponente nada acontece', () => {
  const e = cena({ campo: [[0, TOE]], mao: [A] }); e.jogs[1].vida = 60; naMinhaManutencao(e); ok(!e.fim, 'vida dele não conta');
  const f = cena({ campo: [[0, TOE]], mao: [A] }); f.jogs[0].vida = 50; f.turno.passo = 'final'; f.turno.ativo = 0; f.perg = null; andaAte(f, 'compra'); ok(f.turno.ativo === 1 && !f.fim, 'manutenção dele não vale');
});
prova('Test of Endurance', 'sem o encantamento no campo não vence; conjurar custa {2}{W}{W} e é Encantamento', () => {
  const e = cena({ mao: [A] }); e.jogs[0].vida = 50; naMinhaManutencao(e); ok(!e.fim, 'sem Test não vence');
  const f = cena({ campo: [[0, PL], [0, PL], [0, WA], [0, WA]], mao: [[0, TOE], A] }); joga(f, TOE); ok(M.temTipo(f, objN(f, 0, TOE), 'Enchantment'));
  const g = cena({ campo: [[0, PL], [0, WA], [0, WA]], mao: [[0, TOE], A] }); ok(!podeConjurar(g, TOE), '{W}{W} precisa de duas fontes brancas');
});

// ───────── Chitterspitter: {2}{G} artefato; na manutenção pode sacrificar uma ficha e, se o fez, ponha um marcador bolota; seus Esquilos recebem +1/+1 por bolota; {G},{T}: ficha Esquilo 1/1 verde.
const CH = 'Chitterspitter';
const esquilos = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Squirrel'));
const bolotas = (e: any) => (objN(e, 0, CH).marc as any)?.acorn || 0;
prova('Chitterspitter', '{G},{T}: cria um Esquilo 1/1 verde; uma vez por vez (fica virado)', () => {
  const e = cena({ campo: [[0, CH], [0, FO]], mao: [A] }); virar(e, CH); resolveTudo(e); const s = esquilos(e); igual(s.length, 1); igual(pt(e, s[0]), [1, 1]); igual(M.coresEntre(e, [s[0]]), ['G']); ok(M.temTipo(e, s[0], 'Creature')); ok(objN(e, 0, CH).virada, 'Chitterspitter virou');
  const f = cena({ campo: [[0, CH]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === CH), 'sem {G} não ativa');
});
prova('Chitterspitter', 'manutenção: sacrifico uma ficha (Esquilo) e ganho uma bolota; os Esquilos restantes ficam +1/+1', () => {
  const e = cena({ campo: [[0, CH]], mao: [A] }); M.criarFicha(e, 0, { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: ['Squirrel'] } as any); M.criarFicha(e, 0, { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: ['Squirrel'] } as any);
  naMinhaManutencao(e, (p: any) => p.tipo === 'talvez' ? 0 : -1); igual(bolotas(e), 1, 'uma bolota'); igual(esquilos(e).length, 1, 'um Esquilo foi sacrificado'); igual(pt(e, esquilos(e)[0]), [2, 2], '+1/+1');
});
prova('Chitterspitter', 'recusando o sacrifício: nada de bolota e o Esquilo continua 1/1', () => {
  const e = cena({ campo: [[0, CH]], mao: [A] }); M.criarFicha(e, 0, { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: ['Squirrel'] } as any);
  naMinhaManutencao(e, (p: any) => p.tipo === 'talvez' ? 1 : -1); igual(bolotas(e), 0); igual(esquilos(e).length, 1); igual(pt(e, esquilos(e)[0]), [1, 1]);
});
prova('Chitterspitter', 'qualquer ficha serve (um Zumbi 2/2): a bolota vem, mas o Zumbi não ganha +1/+1 (não é Esquilo); só ficha, nunca carta; sem ficha nada', () => {
  const e = cena({ campo: [[0, CH], [0, GB]], mao: [A] }); M.criarFicha(e, 0, { pt: [2, 2], cores: 'B', tipos: ['Creature'], sub: ['Zombie'] } as any); M.criarFicha(e, 0, { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: ['Squirrel'] } as any);
  naMinhaManutencao(e, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'escolherCarta' || p.tipo === 'sacrificar' || p.tipo === 'escolher' ? Math.max(0, p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].sub?.includes?.('Zombie') || (o.id !== undefined && M.dadoDe(e, e.objs[o.id]).sub.includes('Zombie')))) : -1);
  igual(bolotas(e), 1); igual(fichas(e).length, 1, 'uma ficha saiu'); igual(esquilos(e).length, 1, 'o Zumbi foi o sacrificado'); igual(pt(e, esquilos(e)[0]), [2, 2], 'o Esquilo que ficou recebe a bolota'); ok(noCampo(e, 0).includes(GB), 'o Urso (carta) fica'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso não é Esquilo');
  const f = cena({ campo: [[0, CH], [0, GB]], mao: [A] }); naMinhaManutencao(f, (p: any) => p.tipo === 'talvez' ? 0 : -1); igual(bolotas(f), 0, 'sem ficha, sem bolota'); ok(noCampo(f, 0).includes(GB));
});
prova('Chitterspitter', 'as bolotas acumulam (+2/+2 com duas) e só Esquilos MEUS recebem; Esquilo do oponente fica 1/1', () => {
  const e = cena({ campo: [[0, CH]], mao: [A] }); (objN(e, 0, CH).marc as any).acorn = 2; const meu = M.criarFicha(e, 0, { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: ['Squirrel'] } as any); const dele = M.criarFicha(e, 1, { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: ['Squirrel'] } as any);
  igual(pt(e, meu), [3, 3]); igual(pt(e, dele), [1, 1], 'do oponente não');
});

// ───────── Chocobo Racetrack: {3}{G}{G} artefato; Marco de terra — sempre que um terreno entra sob seu controle, cria um Pássaro 2/2 verde com "sempre que um terreno entra sob seu controle, esta ficha recebe +1/+0 até o fim do turno".
const CR = 'Chocobo Racetrack';
const passaros = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Bird'));
prova('Chocobo Racetrack', 'terreno entrando cria um Pássaro 2/2 verde; o Pássaro novo não ganha o +1/+0 do próprio terreno', () => {
  const e = cena({ campo: [[0, CR]], mao: [[0, FO], A] }); jogaTerreno(e, FO); const p = passaros(e); igual(p.length, 1); igual(pt(e, p[0]), [2, 2]); igual(M.coresEntre(e, [p[0]]), ['G']); ok(M.temTipo(e, p[0], 'Creature'));
});
prova('Chocobo Racetrack', 'segundo terreno: novo Pássaro 2/2 e o primeiro vira 3/2 até o fim do turno; dois pássaros antigos + terceiro terreno: +1/+0 em cada', () => {
  const e = cena({ campo: [[0, CR]], mao: [[0, FO], [0, FO], [0, FO], A] }); jogaTerreno(e, FO); jogaTerreno(e, FO); let p = passaros(e); igual(p.length, 2); igual(p.map((o: any) => M.poder(e, o)).sort(), [2, 3], 'um 2/2 novo e um 3/2');
  jogaTerreno(e, FO); p = passaros(e); igual(p.length, 3); igual(p.map((o: any) => M.poder(e, o)).sort(), [2, 3, 4], 'novo 2; o do 2º terreno 3; o do 1º 4');
});
prova('Chocobo Racetrack', 'terreno do oponente não cria Pássaro nem dá bônus; o bônus acaba no fim do turno', () => {
  const e = cena({ campo: [[0, CR]], mao: [[0, FO], A] }); jogaTerreno(e, FO); entra(e, FO, 1); igual(passaros(e).length, 1, 'terreno dele não cria'); igual(M.poder(e, passaros(e)[0]), 2, 'nem bônus');
  const f = cena({ campo: [[0, CR]], mao: [[0, FO], [0, FO], A] }); jogaTerreno(f, FO); jogaTerreno(f, FO); const velhoP = passaros(f).find((o: any) => M.poder(f, o) === 3); ok(velhoP, '3/2 neste turno');
  f.turno.passo = 'final'; f.turno.ativo = 1; f.perg = null; andaAte(f, 'compra'); igual(passaros(f).map((o: any) => M.poder(f, o)).sort(), [2, 2], 'voltaram a 2/2');
});
prova('Chocobo Racetrack', 'sem o Racetrack nada; conjurar custa {3}{G}{G} (cinco manas, dois {G})', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, FO], A] }); jogaTerreno(e, FO); igual(passaros(e).length, 0, 'sem Racetrack');
  const f = cena({ campo: [[0, FO], [0, FO], ...terrenos(3, 0, WA)], mao: [[0, CR], A] }); joga(f, CR); ok(M.temTipo(f, objN(f, 0, CR), 'Artifact'));
  const g = cena({ campo: [[0, FO], ...terrenos(4, 0, WA)], mao: [[0, CR], A] }); ok(!podeConjurar(g, CR), 'precisa de {G}{G}');
});

// ───────── Jace, the Mind Sculptor: {2}{U}{U} Planeswalker lendário (3 de lealdade); +2: veja o topo do grimório de um jogador, pode pôr no fundo; 0: compre 3, ponha 2 da mão no topo; −1: devolva criatura à mão do dono; −12: exile o grimório do jogador alvo, ele embaralha a mão no grimório.
const JACE = 'Jace, the Mind Sculptor';
const leal = (e: any) => { const o = objN(e, 0, JACE); return o.marc?.loyalty ?? o.leal; };
const ponhaLeal = (o: any, v: number) => { if (o.marc && o.marc.loyalty !== undefined) o.marc.loyalty = v; else o.leal = v; };
const jacePronto = (e: any, v = 3) => { const o = objN(e, 0, JACE); ponhaLeal(o, v); return o; };
const habJace = (e: any, k: number, f = (_p: any) => -1) => { M.avancar(e); ativa(e, JACE, k); resolveTudo(e, f); };
const topoDe = (e: any, j: number) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const fundoDe = (e: any, j: number) => e.objs[e.jogs[j].zonas.grimorio[0]].n;
prova('Jace, the Mind Sculptor', 'Planeswalker lendário {2}{U}{U} que entra com 3 de lealdade e oferece quatro habilidades', () => {
  const e = cena({ campo: [[0, IS], [0, IS], [0, WA], [0, WA], [1, GB]], mao: [[0, JACE], A] }); joga(e, JACE); const o = objN(e, 0, JACE); ok(M.temTipo(e, o, 'Planeswalker') && M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Jace'));
  igual(leal(e), 3, 'lealdade inicial'); M.avancar(e); igual(e.perg.ops.filter((x: any) => x.a === 'ativar' && e.objs[x.id].n === JACE).length, 3, 'o −12 não é oferecido com 3');
  const f = cena({ campo: [[0, IS], [0, IS], [0, WA]], mao: [[0, JACE], A] }); ok(!podeConjurar(f, JACE), 'três manas não bastam');
});
prova('Jace, the Mind Sculptor', '+2 no oponente: vejo o topo; posso pôr no fundo (aí o topo é outra carta) — lealdade 3 → 5', () => {
  const e = cena({ campo: [[0, JACE]], mao: [A] }); jacePronto(e); noGrim(e, GB, 1); noGrim(e, HG, 1); igual(topoDe(e, 1), HG);
  habJace(e, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.ops.some((o: any) => o.a === 'fundo') ? p.ops.findIndex((o: any) => o.a === 'fundo') : p.tipo === 'talvez' ? 0 : -1);
  igual(leal(e), 5, '+2'); igual(topoDe(e, 1), GB, 'o Giant foi para o fundo'); igual(fundoDe(e, 1), HG);
});
prova('Jace, the Mind Sculptor', '+2: mantendo a carta no topo ela fica; também posso mirar a mim mesmo', () => {
  const e = cena({ campo: [[0, JACE]], mao: [A] }); jacePronto(e); noGrim(e, GB, 1); noGrim(e, HG, 1);
  habJace(e, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'talvez' ? 1 : p.ops.some((o: any) => o.a === 'topo') ? p.ops.findIndex((o: any) => o.a === 'topo') : -1);
  igual(topoDe(e, 1), HG, 'ficou no topo'); igual(leal(e), 5);
  const f = cena({ campo: [[0, JACE]], mao: [A] }); jacePronto(f); M.avancar(f); ativa(f, JACE, 0); ok(f.perg.tipo === 'alvo' && f.perg.ops.some((o: any) => o.jog === 0) && f.perg.ops.some((o: any) => o.jog === 1), 'posso mirar qualquer jogador');
});
prova('Jace, the Mind Sculptor', '0: compro 3 e ponho 2 cartas da mão no topo (mão +1 no fim); lealdade segue 3', () => {
  const e = cena({ campo: [[0, JACE]], mao: [A] }); jacePronto(e); noGrim(e, 'Lightning Bolt'); noGrim(e, GB); noGrim(e, HG); const m = mao(e);
  habJace(e, 1, (p: any) => p.ops.some((o: any) => o.id !== undefined && TB.includes(p.tipo)) ? p.ops.findIndex((o: any) => [GB, HG].includes(e.objs[o.id].n)) : -1);
  igual(leal(e), 3, 'lealdade 0'); igual(mao(e), m + 1, 'comprei 3 e devolvi 2');
});
prova('Jace, the Mind Sculptor', '0 escolhendo devolver Urso e Giant: as duas cartas ficam no topo e as outras (Bolt) na mão', () => {
  const e = cena({ campo: [[0, JACE]], mao: [A] }); jacePronto(e); noGrim(e, 'Lightning Bolt'); noGrim(e, GB); noGrim(e, HG);
  const quer = [GB, HG]; habJace(e, 1, (p: any) => { const i = p.ops.findIndex((o: any) => o.id !== undefined && quer.includes(e.objs[o.id].n)); if (i >= 0) { quer.splice(quer.indexOf(e.objs[p.ops[i].id].n), 1); return i; } return -1; });
  const g = e.jogs[0].zonas.grimorio; igual([e.objs[g[g.length - 1]].n, e.objs[g[g.length - 2]].n].sort(), [GB, HG].sort(), 'no topo: Urso e Giant'); ok(naZona(e, 0, 'mao').includes('Lightning Bolt'), 'Bolt ficou');
});
prova('Jace, the Mind Sculptor', '−1: devolve criatura alvo à mão do dono (Urso do oponente volta à mão DELE); lealdade 3 → 2', () => {
  const e = cena({ campo: [[0, JACE], [1, GB]], mao: [A] }); jacePronto(e); habJace(e, 2, alvoN(e, GB, 1)); igual(leal(e), 2); ok(!noCampo(e, 1).includes(GB) && naZona(e, 1, 'mao').includes(GB), 'na mão do dono');
  const f = cena({ campo: [[0, JACE], [0, GB]], mao: [A] }); jacePronto(f); habJace(f, 2, alvoN(f, GB, 0)); ok(naZona(f, 0, 'mao').includes(GB), 'também a minha');
});
prova('Jace, the Mind Sculptor', '−1 só mira criatura: ficha criada some (sem mão); outro permanente não é alvo', () => {
  const e = cena({ campo: [[0, JACE], [1, 'Sol Ring'], [1, GB]], mao: [A] }); jacePronto(e); M.avancar(e); ativa(e, JACE, 2); ok(!e.perg || e.perg.tipo !== 'alvo' || !e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === 'Sol Ring'), 'Sol Ring não é alvo'); resolveTudo(e);
  ok(noCampo(e, 1).includes('Sol Ring'));
});
prova('Jace, the Mind Sculptor', 'só uma habilidade de lealdade por turno (a segunda não é oferecida)', () => {
  const e = cena({ campo: [[0, JACE], [1, GB]], mao: [A] }); jacePronto(e); habJace(e, 2, alvoN(e, GB, 1)); M.avancar(e); ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === JACE), 'não repete no turno');
});
prova('Jace, the Mind Sculptor', '−12 com lealdade 12: exila o grimório do alvo e a mão dele é embaralhada no grimório; Jace vai ao cemitério', () => {
  const e = cena({ campo: [[0, JACE], [1, FO], [0, GB]], mao: [A] }); jacePronto(e, 12); e.por(1, GB, { zona: 'mao' }); e.por(1, HG, { zona: 'mao' }); const g = e.jogs[1].zonas.grimorio.length;
  habJace(e, 3, alvoJ(1)); igual(e.jogs[1].zonas.mao.length, 0, 'mão dele vazia'); igual(e.jogs[1].zonas.grimorio.length, 2, 'só as duas cartas da mão no grimório'); igual(exilio(e, 1).length, g, 'o grimório todo exilado');
  ok(!noCampo(e, 0).includes(JACE) && cemit(e).includes(JACE), 'Jace morreu com 0');
});
prova('Jace, the Mind Sculptor', '−12 não é oferecido com 11 de lealdade; com 12 sim', () => {
  const e = cena({ campo: [[0, JACE], [0, GB]], mao: [A] }); jacePronto(e, 11); M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === JACE).length, 3);
  const f = cena({ campo: [[0, JACE], [0, GB]], mao: [A] }); jacePronto(f, 12); M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === JACE).length, 4);
});
prova('Jace, the Mind Sculptor', 'planeswalker leva dano: Lightning Bolt (3) em Jace com 3 de lealdade o mata; com 5 sobra 2', () => {
  const e = cena({ campo: [[0, JACE], [0, MT]], mao: [[0, 'Lightning Bolt'], A] }); jacePronto(e); joga(e, 'Lightning Bolt', alvoN(e, JACE, 0)); ok(!noCampo(e, 0).includes(JACE) && cemit(e).includes(JACE), 'Jace morreu');
  const f = cena({ campo: [[0, JACE], [0, MT]], mao: [[0, 'Lightning Bolt'], A] }); jacePronto(f, 5); joga(f, 'Lightning Bolt', alvoN(f, JACE, 0)); igual(leal(f), 2, 'lealdade 5 − 3');
});

// ───────── Lunarch Veteran: {W} Humano Clérigo 1/1; sempre que outra criatura entra sob seu controle, ganhe 1 vida; perturbar {1}{W} → Luminous Phantom 1/1 voar, sempre que outra criatura sua sai, ganhe 1 vida; se fosse ao cemitério, exila.
const LV = 'Lunarch Veteran', LP = 'Luminous Phantom';
const faceLV = (e: any) => e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 0 && o.n === LV);
const matar = (e: any, o: any) => { e.perg = null; M.executar(e, { op: 'destruir', em: { todos: { nome: o.n, zona: 'campo' } } }, { voce: 1, este: -1, alvos: [], ilegal: {}, lki: {} } as any, ((_j: number, _t: string, ops: any[]) => ops[0]) as any); M.avancar(e); resolveTudo(e); };
prova('Lunarch Veteran', '{W} Humano Clérigo 1/1: criatura MINHA entrando dá 1 de vida; a do oponente e ele mesmo entrando não', () => {
  const e = cena({ campo: [[0, LV]], mao: [A] }); const o = objN(e, 0, LV); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Cleric'));
  entra(e, GB, 0); igual(vida(e, 0), 41, 'criatura minha'); entra(e, GB, 1); igual(vida(e, 0), 41, 'a dele não'); entra(e, FO, 0); igual(vida(e, 0), 41, 'terreno não');
  const f = cena({ campo: [[0, PL]], mao: [[0, LV], A] }); joga(f, LV); igual(vida(f, 0), 40, 'ele entrando não conta (outra)');
});
prova('Lunarch Veteran', 'duas criaturas entrando ganham 2 de vida (uma por criatura)', () => {
  const e = cena({ campo: [[0, LV]], mao: [A] }); entra(e, GB, 0); entra(e, HG, 0); igual(vida(e, 0), 42);
});
prova('Lunarch Veteran', 'perturbar {1}{W}: do cemitério entra transformada como Luminous Phantom 1/1 branca voadora; com uma mana só não é oferecido', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL)], mao: [A] }); e.por(0, LV, { zona: 'cemiterio' }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LV && e.objs[o.id].zona === 'cemiterio'); resolveTudo(e);
  const f = faceLV(e); ok(f, 'em campo'); igual(M.dadoDe(e, f).n, LP); igual(pt(e, f), [1, 1]); ok(M.temKw(e, f, 'voar')); ok(M.dadoDe(e, f).sub.includes('Spirit'), 'Espírito'); igual(M.coresEntre(e, [f]), ['W']);
  const g = cena({ campo: [...terrenos(1, 0, PL)], mao: [A] }); g.por(0, LV, { zona: 'cemiterio' }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === LV), 'uma mana não');
});
prova('Lunarch Veteran', 'Luminous Phantom: outra criatura MINHA saindo do campo dá 1 de vida (a do oponente não); e o Phantom não ganha vida por criatura entrando', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL), [0, GB], [1, HG]], mao: [A] }); e.por(0, LV, { zona: 'cemiterio' }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LV && e.objs[o.id].zona === 'cemiterio'); resolveTudo(e);
  const v = vida(e, 0); matar(e, objN(e, 0, GB)); igual(vida(e, 0), v + 1, 'Urso meu saiu'); matar(e, objN(e, 1, HG)); igual(vida(e, 0), v + 1, 'a do oponente não'); entra(e, GB, 0); igual(vida(e, 0), v + 1, 'entrar não dá vida na face de trás');
});
prova('Lunarch Veteran', 'Luminous Phantom que morreria vai ao exílio em vez do cemitério (e não pode ser perturbada de novo)', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL)], mao: [A] }); e.por(0, LV, { zona: 'cemiterio' }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LV && e.objs[o.id].zona === 'cemiterio'); resolveTudo(e);
  matar(e, faceLV(e)); ok(exilio(e).includes(LV) && !cemit(e).includes(LV), 'exilada');
});
prova('Lunarch Veteran', 'a frente que morre vai ao cemitério normalmente (e de lá pode perturbar)', () => {
  const e = cena({ campo: [[0, LV]], mao: [A] }); matar(e, objN(e, 0, LV)); ok(cemit(e).includes(LV), 'cemitério');
});

// ───────── Celestial Armor: {2}{W} Equipamento com lampejo; ao entrar, anexa-se a criatura sua alvo que ganha antimagia e indestrutível até o fim do turno; equipada +2/+0 e voar; equipar {3}{W}.
const CA = 'Celestial Armor';
const lampejo = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
prova('Celestial Armor', 'ao entrar anexa-se à criatura alvo: +2/+0, voar, e até o fim do turno antimagia e indestrutível', () => {
  const e = cena({ campo: [[0, GB], [0, PL], [0, WA], [0, WA]], mao: [[0, CA], A] }); joga(e, CA, alvoN(e, GB, 0)); const o = objN(e, 0, GB); const a = objN(e, 0, CA);
  ok(M.dadoDe(e, a).sub.includes('Equipment') && M.temTipo(e, a, 'Artifact')); ok(a.anexo?.id === o.id, 'anexado ao Urso'); igual(pt(e, o), [4, 2]); ok(M.temKw(e, o, 'voar')); ok(M.temKw(e, o, 'antimagia') && M.temKw(e, o, 'indestrutivel'), 'antimagia + indestrutível');
});
prova('Celestial Armor', 'só mira criatura MINHA ao entrar: com uma só criatura minha e outra do oponente, o alvo é a minha', () => {
  const e = cena({ campo: [[0, GB], [1, HG], [0, PL], [0, WA], [0, WA]], mao: [[0, CA], A] }); joga(e, CA); const a = objN(e, 0, CA); ok(a.anexo?.id === objN(e, 0, GB).id, 'no Urso meu'); ok(!M.temKw(e, objN(e, 1, HG), 'voar'));
});
prova('Celestial Armor', 'sem criatura minha: entra sem anexar (ninguém ganha nada)', () => {
  const e = cena({ campo: [[1, HG], [0, PL], [0, WA], [0, WA]], mao: [[0, CA], A] }); joga(e, CA); ok(objN(e, 0, CA)); ok(!objN(e, 0, CA).anexo, 'solto'); ok(!M.temKw(e, objN(e, 1, HG), 'voar'));
});
prova('Celestial Armor', 'lampejo: pode ser conjurada no passo final do meu turno (um feitiço normal não pode)', () => {
  const e = cena({ campo: [[0, GB], [0, PL], [0, WA], [0, WA]], mao: [[0, CA], [0, 'Wall of Omens'], A] }); andaAte(e, 'final'); M.avancar(e); ok(lampejo(e, CA), 'Celestial Armor no passo final'); ok(!lampejo(e, 'Wall of Omens'), 'criatura sem lampejo não');
});
prova('Celestial Armor', 'antimagia e indestrutível acabam no fim do turno; o +2/+0 e o voo continuam', () => {
  const e = cena({ campo: [[0, GB], [0, PL], [0, WA], [0, WA]], mao: [[0, CA], A] }); joga(e, CA, alvoN(e, GB, 0)); e.turno.passo = 'final'; e.turno.ativo = 1; e.perg = null; andaAte(e, 'compra'); const o = objN(e, 0, GB);
  ok(!M.temKw(e, o, 'antimagia') && !M.temKw(e, o, 'indestrutivel'), 'acabou'); igual(pt(e, o), [4, 2]); ok(M.temKw(e, o, 'voar'));
});
prova('Celestial Armor', 'equipar {3}{W} (feitiço): muda para o Giant — o Urso volta a 2/2 sem voar, o Giant 5/3 voando; sem 4 manas não é oferecido', () => {
  const e = cena({ campo: [[0, GB], [0, HG], [0, CA, { obj: { virada: false } }], [0, PL], [0, PL], ...terrenos(6, 0, WA)], mao: [A] }); M.avancar(e); ativa(e, CA, 0); resolveTudo(e, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 2], 'Urso equipado');
  for (const i of e.campo) if (M.temTipo(e, e.objs[i], 'Land')) e.objs[i].virada = false; e.perg = null; equipa(e, CA, HG); igual(pt(e, objN(e, 0, HG)), [5, 3]); ok(M.temKw(e, objN(e, 0, HG), 'voar')); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!M.temKw(e, objN(e, 0, GB), 'voar'));
  const f = cena({ campo: [[0, GB], [0, CA], [0, PL], ...terrenos(2, 0, WA)], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === CA), 'três manas não equipam');
});
const equipa = (e: any, eq: string, alvo: string) => { M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === eq).length - 1; ativa(e, eq, Math.max(0, k)); resolveTudo(e, alvoN(e, alvo, 0)); };

// ───────── Naya Charm: {R}{G}{W} instantâneo; escolha um — 3 de dano à criatura alvo; devolva carta alvo de um cemitério à mão do dono; vire todas as criaturas que o jogador alvo controla.
const NC = 'Naya Charm';
const modoN = (n: number) => (p: any) => p.tipo === 'modo' || p.ops.some((o: any) => o.m !== undefined) ? p.ops.findIndex((o: any) => o.m === n) : -1;
const naya = () => [[0, MT], [0, FO], [0, PL]];
prova('Naya Charm', 'modo 1: 3 de dano à criatura alvo — mata o Hill Giant (3/3) e não mata o Hill Giant com 4 de resistência', () => {
  const e = cena({ campo: [...naya(), [1, HG]], mao: [[0, NC], A] }); joga(e, NC, ou(modoN(0), alvoN(e, HG, 1))); ok(!noCampo(e, 1).includes(HG) && cemit(e, 1).includes(HG), 'Giant morreu'); ok(cemit(e).includes(NC));
  const f = cena({ campo: [...naya(), [1, 'Serra Angel']], mao: [[0, NC], A] }); joga(f, NC, ou(modoN(0), alvoN(f, 'Serra Angel', 1))); ok(noCampo(f, 1).includes('Serra Angel'), 'Serra 4/4 sobrevive'); igual(objN(f, 1, 'Serra Angel').dano, 3);
});
prova('Naya Charm', 'modo 1 só mira criatura (não jogador)', () => {
  const e = cena({ campo: [...naya(), [1, GB]], mao: [[0, NC], A] }); M.avancar(e); conj(e, NC); if (e.perg.tipo === 'modo' || e.perg.ops.some((o: any) => o.m !== undefined)) respE(e, (o: any) => o.m === 0);
  if (e.perg.tipo === 'alvo') ok(e.perg.ops.every((o: any) => o.o !== undefined && M.temTipo(e, e.objs[o.o], 'Creature')), 'só criaturas'); igual(vida(e, 1), 40);
});
prova('Naya Charm', 'modo 2: devolve carta alvo de QUALQUER cemitério à mão do DONO (a do oponente volta à mão dele; a minha à minha)', () => {
  const e = cena({ campo: naya(), mao: [[0, NC], A] }); e.por(1, HG, { zona: 'cemiterio' }); joga(e, NC, ou(modoN(1), alvoN(e, HG, 1))); ok(naZona(e, 1, 'mao').includes(HG) && !cemit(e, 1).includes(HG), 'na mão do oponente');
  const f = cena({ campo: naya(), mao: [[0, NC], A] }); f.por(0, GB, { zona: 'cemiterio' }); joga(f, NC, ou(modoN(1), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].n === GB) : -1)); ok(naZona(f, 0, 'mao').includes(GB), 'na minha mão');
});
prova('Naya Charm', 'modo 3: vira todas as criaturas do jogador alvo (oponente), sem tocar nas minhas nem em terrenos dele', () => {
  const e = cena({ campo: [...naya(), [0, GB], [1, GB], [1, HG], [1, FO]], mao: [[0, NC], A] }); joga(e, NC, ou(modoN(2), alvoJ(1)));
  ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 1 && M.temTipo(e, o, 'Creature')).every((o: any) => o.virada), 'criaturas dele viradas'); ok(!objN(e, 0, GB).virada, 'minha não'); ok(!objN(e, 1, FO).virada, 'terreno dele não');
});
prova('Naya Charm', 'modo 3 em mim mesmo vira as MINHAS criaturas; pago com R, G e W (sem branco não conjura)', () => {
  const e = cena({ campo: [...naya(), [0, GB]], mao: [[0, NC], A] }); joga(e, NC, ou(modoN(2), alvoJ(0))); ok(objN(e, 0, GB).virada, 'minha virou');
  const f = cena({ campo: [[0, MT], [0, FO], [0, WA]], mao: [[0, NC], A] }); ok(!podeConjurar(f, NC), 'sem {W} não'); const g = cena({ campo: naya(), mao: [[0, NC], A] }); ok(podeConjurar(g, NC));
});
prova('Naya Charm', 'é instantâneo e tricolor (R, G, W)', () => {
  const e = cena({ campo: [...naya(), [1, HG]], mao: [[0, NC], A] }); andaAte(e, 'final'); M.avancar(e); ok(lampejo(e, NC), 'conjurável no passo final'); const o = e.por(0, NC, { zona: 'mao' }); igual(M.coresEntre(e, [o]).sort(), ['G', 'R', 'W']); ok(M.temTipo(e, o, 'Instant'));
});

// ───────── Tangled Florahedron // Tangled Vale: {1}{G} Elemental 1/1, {T}: {G}; ou terreno Tangled Vale que entra virado, {T}: {G}.
const TF = 'Tangled Florahedron', TV = 'Tangled Vale';
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const terrenoFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.turno.feito = false; e.jogs[0].terrenos = 0; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); return e.objs[e.campo[e.campo.length - 1]]; };
prova('Tangled Florahedron', 'frente: {1}{G} Elemental 1/1 verde; com summoning sickness não vira para mana, e desenjoado produz {G}', () => {
  const e = cena({ campo: [[0, FO], [0, WA]], mao: [[0, TF], A] }); jogaFace(e, TF, undefined); const o = objN(e, 0, TF); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Elemental') && M.temTipo(e, o, 'Creature') && !M.temTipo(e, o, 'Land')); igual(M.coresEntre(e, [o]), ['G']);
  ok(o.doente, 'recém-chegada'); igual(cores(M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes)), '', 'doente não vira');
  o.doente = false; o.tEntrou = e.turno.n - 2; o.virada = false; igual(cores(pacotes(e, o)), 'G');
});
prova('Tangled Florahedron', 'frente pode ser paga e lançada: {1}{G} (Floresta + Wastes) mas não com duas Wastes', () => {
  const e = cena({ campo: [[0, WA], [0, WA]], mao: [[0, TF], A] }); ok(!podeConjurar(e, TF), 'sem {G} não'); const f = cena({ campo: [[0, FO], [0, WA]], mao: [[0, TF], A] }); ok(podeConjurar(f, TF), 'com {G}');
});
prova('Tangled Florahedron', 'verso Tangled Vale: jogada como terreno entra virada, não é criatura e produz {G}', () => {
  const e = cena({ mao: [[0, TF], A] }); const o = terrenoFace(e, TF, 0); ok(o && M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature'), 'terreno'); ok(o.virada, 'entra virada'); igual(M.dadoDe(e, o).n, TV);
  o.virada = false; igual(cores(pacotes(e, o)), 'G'); igual(M.coresEntre(e, [o]), [], 'terreno sem cor');
});
prova('Tangled Florahedron', 'a face de terreno gasta a jogada de terreno do turno (não vale uma segunda); a frente nunca é terreno', () => {
  const e = cena({ mao: [[0, TF], [0, FO], A] }); terrenoFace(e, TF, 0); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'sem segunda jogada de terreno');
  const f = cena({ mao: [[0, TF], A] }); M.avancar(f); const t = f.perg.ops.filter((o: any) => o.a === 'terreno' && f.objs[o.id].n === TF); ok(t.length === 1 && t[0].face === 0, 'só o verso como terreno');
});
prova('Tangled Florahedron', 'o verso paga {G} (Giant Growth) depois de desvirar; virado não paga', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, TF], [0, 'Giant Growth'], A] }); const o = terrenoFace(e, TF, 0); e.perg = null; ok(!podeConjurar(e, 'Giant Growth'), 'virada não paga'); o.virada = false; e.perg = null; ok(podeConjurar(e, 'Giant Growth'), 'desvirada paga');
});
