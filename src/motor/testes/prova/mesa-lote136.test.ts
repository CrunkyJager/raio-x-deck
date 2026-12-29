// src/motor/testes/prova/mesa-lote136.test.ts — T69 lote 136: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Angrath's Marauders a Guardian Augmenter).
// O esperado vem do texto Oracle, não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const veneno = (e: any, j: number) => e.jogs[j].veneno || 0;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const topo = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const podeAtivar = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const cor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === c) : -1;
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest', WA = 'Wastes', MT = 'Mountain', PL = 'Plains', IS = 'Island', SW = 'Swamp', LB = 'Lightning Bolt', OT = 'Ornithopter', SA = 'Serra Angel';
const T = (...ns: string[]) => ns.map(n => [0, n]);
/** uma opção de bloqueio de `blq` contra `atq` (ou "pronto") */
const bloqueia = (e: any, blq: string, atq: string) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id]?.n === blq && e.objs[o.atk]?.n === atq) : -1;
const sacar = (e: any, n: number) => M.comprar(e, 0, n);
const naMaoPorNome = (e: any, n: string) => e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === n)];
/** o oponente bloqueia só com `blq` o atacante `atq`; as outras perguntas vão para `f` */
const bloqSo = (e: any, blq: string, atq: string, f = (_p: any) => -1) => (p: any) => { if (p.tipo !== 'bloquear') return f(p); const k = bloqueia(e, blq, atq)(p); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };

// ───────── Angrath's Marauders: {5}{R}{R} 4/4; se uma fonte que EU controlo causaria dano a um permanente ou jogador, causa o dobro.
const AM = "Angrath's Marauders";
prova("Angrath's Marauders", '4/4 de 7 manas; Lightning Bolt meu no oponente causa 6 e no Serra Angel 4/4 (que sobreviveria a 3) o mata', () => {
  const e = cena({ campo: [[0, AM], [0, MT], [0, MT], [1, SA]], mao: [[0, LB], [0, LB]] }); igual(pt(e, objN(e, 0, AM)), [4, 4]); ok(M.temTipo(e, objN(e, 0, AM), 'Creature'));
  joga(e, LB, alvoJ(1)); igual(vida(e, 1), 34, '3 dobrado = 6');
  joga(e, LB, alvoN(e, SA)); ok(cemit(e, 1).includes(SA), '6 de dano mata o Serra Angel 4/4');
  const f = cena({ campo: [[0, MT], [1, SA]], mao: [[0, LB]] }); joga(f, LB, alvoN(f, SA)); ok(noCampo(f, 1).includes(SA), 'sem o Marauders 3 de dano não mata'); igual(objN(f, 1, SA).dano, 3);
});
prova("Angrath's Marauders", 'o dano de combate também dobra: o Urso 2/2 bate por 4 e o próprio Marauders 4/4 bate por 8', () => {
  const e = cena({ campo: [[0, AM], [0, GB]] }); ataca(e, [GB]); igual(vida(e, 1), 36, 'Urso: 2 × 2');
  const f = cena({ campo: [[0, AM]] }); ataca(f, [AM]); igual(vida(f, 1), 32, 'Marauders: 4 × 2');
});
prova("Angrath's Marauders", 'dois Marauders dobram duas vezes (Lightning Bolt: 3 → 12) e dano a mim mesmo ou ao meu permanente também dobra', () => {
  const e = cena({ campo: [[0, AM], [0, AM], [0, MT]], mao: [[0, LB]] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 28, '3 × 2 × 2');
  const f = cena({ campo: [[0, AM], [0, MT], [0, SA]], mao: [[0, LB]] }); joga(f, LB, alvoN(f, SA)); ok(cemit(f).includes(SA), 'meu próprio permanente leva o dobro (6 mata o 4/4)');
});
prova("Angrath's Marauders", 'só vale para fontes que EU controlo: com o Marauders do oponente, o meu Lightning Bolt causa só 3', () => {
  const e = cena({ campo: [[0, MT], [1, AM]], mao: [[0, LB]] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37, 'meu Bolt não dobra');
  const f = cena({ campo: [[0, MT], [1, AM]], mao: [[0, LB]] }); joga(f, LB, alvoJ(0)); igual(vida(f, 0), 37, 'dano a mim por fonte minha também só 3');
});

// ───────── Retreat to Kazandu: {2}{G} encantamento; Landfall — quando um terreno entra sob meu controle, escolha um: marcador +1/+1 em criatura alvo; ou ganho 2 de vida.
const RK = 'Retreat to Kazandu';
prova('Retreat to Kazandu', 'terreno entra: modo 1 põe marcador +1/+1 na criatura alvo (até a do oponente); modo 2 me dá 2 de vida (sem alvo)', () => {
  const e = cena({ campo: [[0, RK], [0, GB], [1, HG]], mao: [[0, MT], A] }); jogaTerreno(e, MT, ou(modo(0), alvoN(e, GB))); igual(pt(e, objN(e, 0, GB)), [3, 3], 'Urso com +1/+1'); igual(vida(e, 0), 40);
  const f = cena({ campo: [[0, RK], [0, GB], [1, HG]], mao: [[0, MT], A] }); jogaTerreno(f, MT, ou(modo(0), alvoN(f, HG, 1))); igual(pt(f, objN(f, 1, HG)), [4, 4], 'a criatura do oponente também pode ser o alvo'); igual(pt(f, objN(f, 0, GB)), [2, 2]);
  const g = cena({ campo: [[0, RK], [0, GB]], mao: [[0, MT], A] }); jogaTerreno(g, MT, modo(1)); igual(vida(g, 0), 42, 'ganhou 2'); igual(pt(g, objN(g, 0, GB)), [2, 2], 'sem marcador');
});
prova('Retreat to Kazandu', 'sem nenhuma criatura em campo o modo de ganhar 2 de vida ainda funciona; terreno do oponente não dispara; o próprio Retreat entrando não dispara', () => {
  const e = cena({ campo: [[0, RK]], mao: [[0, MT], A] }); jogaTerreno(e, MT, modo(1)); igual(vida(e, 0), 42);
  const f = cena({ campo: [[0, RK]], mao: [A], jogs: 2 }); f.por(1, MT, { zona: 'mao' }); const t = f.por(1, MT, { zona: 'mao' }); f.perg = null; M.mover(f, t.id, 'campo'); M.avancar(f); resolveTudo(f); igual(vida(f, 0), 40, 'terreno do oponente: nada'); ok(!f.perg || f.perg.tipo === 'acao');
  const g = cena({ campo: [[0, FO], [0, FO], [0, FO]], mao: [[0, RK], A] }); joga(g, RK); igual(vida(g, 0), 40, 'Retreat entrando não é terreno');
});
prova('Retreat to Kazandu', 'terreno que entra por efeito (não só jogando da mão) também dispara: dois terrenos = duas escolhas', () => {
  const e = cena({ campo: [[0, RK]], mao: [[0, MT], [0, MT], A] }); const ids = e.jogs[0].zonas.mao.filter((i: number) => e.objs[i].n === MT);
  e.perg = null; M.mover(e, ids[0], 'campo'); M.avancar(e); resolveTudo(e, modo(1)); e.perg = null; M.mover(e, ids[1], 'campo'); M.avancar(e); resolveTudo(e, modo(1)); igual(vida(e, 0), 44, 'duas vezes +2');
});

// ───────── Niv-Mizzet, the Firemind: {2}{U}{U}{R}{R} 4/4 lendária, voar; sempre que eu compro, 1 de dano a qualquer alvo; {T}: compro uma carta.
const NM = 'Niv-Mizzet, the Firemind';
prova('Niv-Mizzet, the Firemind', '4/4 lendária com voar; {T}: compra uma carta e o gatilho dá 1 de dano a qualquer alvo (jogador ou criatura)', () => {
  const e = cena({ campo: [[0, NM]], mao: [A] }); const n = objN(e, 0, NM); igual(pt(e, n), [4, 4]); ok(kw(e, n, 'voar') && M.temTipo(e, n, 'Creature'));
  const m0 = mao(e); M.avancar(e); ativa(e, NM); resolveTudo(e, alvoJ(1)); ok(n.virada, 'virou'); igual(mao(e) - m0, 1, 'comprou'); igual(vida(e, 1), 39, '1 de dano');
  const f = cena({ campo: [[0, NM], [1, HG]], mao: [A] }); M.avancar(f); ativa(f, NM); resolveTudo(f, alvoN(f, HG)); igual(objN(f, 1, HG).dano, 1, 'dano na criatura'); igual(vida(f, 1), 40);
  const g = cena({ campo: [[0, NM]], mao: [A] }); M.avancar(g); ativa(g, NM); resolveTudo(g, alvoJ(0)); igual(vida(g, 0), 39, 'pode mirar em mim mesmo');
});
prova('Niv-Mizzet, the Firemind', 'uma carta que compra duas (Quick Study) causa 2 danos; a compra do oponente não dispara; sem {T} a habilidade não é oferecida estando virada', () => {
  const e = cena({ campo: [[0, NM], ...terrenos(3, 0, IS)], mao: [[0, 'Quick Study'], A] }); joga(e, 'Quick Study', alvoJ(1)); igual(vida(e, 1), 38, 'dois danos, um por carta');
  const f = cena({ campo: [[0, NM]], mao: [A] }); M.comprar(f, 1, 2); M.avancar(f); resolveTudo(f); igual(vida(f, 1), 40); igual(vida(f, 0), 40, 'compra do oponente não dispara');
  const g = cena({ campo: [[0, NM, { virada: true }]], mao: [A] }); ok(!podeAtivar(g, NM), 'virada: não pode');
  const h = cena({ campo: [[0, NM, { obj: { doente: true } }]], mao: [A] }); ok(!podeAtivar(h, NM), 'com enjoo de invocação não vira (o custo é {T})');
});
prova('Niv-Mizzet, the Firemind', 'a compra do passo de compra do meu turno também dispara o gatilho', () => {
  const e = cena({ campo: [[0, NM]], mao: [A], passo: 'final' }); e.turno.ativo = 1; const m0 = mao(e); andaAte(e, 'compra'); andaAte(e, 'principal1', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); resolveTudo(e, alvoJ(1));
  igual(e.turno.ativo, 0, 'meu turno'); igual(mao(e) - m0, 1, 'comprei no passo de compra'); igual(vida(e, 1), 39, 'um dano');
});

// ───────── Quick Study: {2}{U} instantâneo; compre duas cartas.
prova('Quick Study', 'instantâneo {2}{U}: compra duas cartas e vai ao cemitério; sem {U} (só Wastes) não pode ser conjurado', () => {
  const e = cena({ campo: [...terrenos(2, 0, WA), [0, IS]], mao: [[0, 'Quick Study']] }); ok(M.temTipo(e, e.objs[e.jogs[0].zonas.mao[0]], 'Instant')); const g0 = grim(e); const m0 = mao(e);
  joga(e, 'Quick Study'); igual(grim(e), g0 - 2, 'tirou duas do grimório'); igual(mao(e), m0 + 1, 'saiu a Quick Study (−1) e entraram duas (+2)'); ok(cemit(e).includes('Quick Study'));
  const f = cena({ campo: terrenos(3, 0, WA), mao: [[0, 'Quick Study']] }); ok(!podeConjurar(f, 'Quick Study'), 'sem {U}');
  const g = cena({ campo: [...terrenos(2, 0, IS)], mao: [[0, 'Quick Study']] }); ok(!podeConjurar(g, 'Quick Study'), 'só 2 manas não bastam');
});
prova('Quick Study', 'pode ser conjurado no turno do oponente (instantâneo) e eu compro as duas', () => {
  const e = turnoDele({ campo: [...terrenos(2, 0, WA), [0, IS]], mao: [[0, 'Quick Study']] }); const m0 = mao(e); conj(e, 'Quick Study'); resolveTudo(e); igual(mao(e), m0 + 1, '+2 −1 (a própria carta)'); igual(e.turno.ativo, 1, 'ainda no turno dele');
});

// ───────── Bloated Contaminator: {2}{G} 4/4 atropelar, tóxico 1; dano de combate a jogador: prolifere.
const BC = 'Bloated Contaminator';
/** proliferar: escolhe todos (o que ainda não está marcado) e confirma */
const todosProlif = (p: any) => p.tipo === 'proliferar' ? (p.ops.findIndex((o: any) => o.a !== 'pronto' && !o.marcado) >= 0 ? p.ops.findIndex((o: any) => o.a !== 'pronto' && !o.marcado) : p.ops.findIndex((o: any) => o.a === 'pronto')) : -1;
const nenhumProlif = (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
prova('Bloated Contaminator', '4/4 com atropelar e tóxico 1; sem bloqueio: 4 de dano, 1 de veneno do tóxico e o prolifere (escolhendo o oponente) põe o segundo', () => {
  const e = cena({ campo: [[0, BC]] }); const c = objN(e, 0, BC); igual(pt(e, c), [4, 4]); ok(kw(e, c, 'atropelar')); ataca(e, [BC], semBloqueio(todosProlif)); igual(vida(e, 1), 36); igual(veneno(e, 1), 2, '1 do tóxico + 1 do prolifere');
});
prova('Bloated Contaminator', 'o prolifere é opcional ("qualquer número"): escolhendo nada fica só o veneno do tóxico; também prolifera meus marcadores +1/+1', () => {
  const e = cena({ campo: [[0, BC]] }); ataca(e, [BC], semBloqueio(nenhumProlif)); igual(veneno(e, 1), 1, 'só o tóxico'); igual(vida(e, 1), 36);
  const f = cena({ campo: [[0, BC], [0, GB]] }); objN(f, 0, GB).marc = { '+1/+1': 1 } as any; ataca(f, [BC], semBloqueio(todosProlif)); igual(pt(f, objN(f, 0, GB)), [4, 4], 'Urso: 1 marcador virou 2'); igual(veneno(f, 1), 2);
});
prova('Bloated Contaminator', 'atropelar: bloqueado pelo Hill Giant 3/3 passa 1 de dano ao jogador (1 de veneno do tóxico + prolifere); bloqueado por 4/4 nada passa e não há prolifere nem veneno', () => {
  const e = cena({ campo: [[0, BC], [1, HG]] }); ataca(e, [BC], bloqSo(e, HG, BC, todosProlif)); igual(vida(e, 1), 39, '4 − 3 = 1 passa'); igual(veneno(e, 1), 2); ok(cemit(e, 1).includes(HG), 'o Gigante morreu');
  const f = cena({ campo: [[0, BC], [1, SA]] }); ataca(f, [BC], bloqSo(f, SA, BC, todosProlif)); igual(vida(f, 1), 40, 'nada passa'); igual(veneno(f, 1), 0, 'nenhum dano ao jogador: sem tóxico'); 
});

// ───────── Arch of Orazca: terreno; ascender; {T}: {C}; {5},{T}: compro uma carta — só com a bênção da cidade (10+ permanentes, vale pelo resto do jogo).
const AO = 'Arch of Orazca';
prova('Arch of Orazca', '{T}: adiciona {C} (paga uma mágica de {1}); com menos de 10 permanentes {5},{T} comprar não é oferecido', () => {
  const e = cena({ campo: [[0, AO]], mao: [[0, 'Sol Ring']] }); ok(M.temTipo(e, objN(e, 0, AO), 'Land')); ok(podeConjurar(e, 'Sol Ring'), 'a Arch paga {1}');
  const f = cena({ campo: [[0, AO], ...terrenos(5, 0, WA)], mao: [A] }); ok(!podeAtivar(f, AO), 'seis permanentes: sem a bênção, não compra');
});
prova('Arch of Orazca', 'com dez ou mais permanentes tenho a bênção da cidade: {5},{T} compra uma carta (gasta as cinco manas e vira a Arch)', () => {
  const e = cena({ campo: [[0, AO], ...terrenos(5, 0, WA), ...Array(4).fill(0).map(() => [0, OT])], mao: [A] }); const g0 = grim(e); const m0 = mao(e);
  ok(podeAtivar(e, AO), 'dez permanentes: oferecido'); ativa(e, AO); resolveTudo(e); igual(mao(e) - m0, 1, 'comprou'); igual(grim(e), g0 - 1); ok(objN(e, 0, AO).virada, 'a Arch virou');
  ok(todos(e, 0, WA).every((o: any) => o.virada), 'as cinco Wastes pagaram');
  const f = cena({ campo: [[0, AO], ...terrenos(4, 0, WA), ...Array(5).fill(0).map(() => [0, OT])], mao: [A] }); ok(!podeAtivar(f, AO), 'só 4 manas além da Arch: falta mana');
  const g = cena({ campo: [[0, AO], ...terrenos(5, 0, WA), ...Array(3).fill(0).map(() => [0, OT])], mao: [A] }); ok(!podeAtivar(g, AO), 'nove permanentes: sem bênção');
});
prova('Arch of Orazca', 'a bênção da cidade fica pelo resto do jogo: perdendo permanentes depois, ainda compra', () => {
  const e = cena({ campo: [[0, AO], ...terrenos(5, 0, WA), ...Array(4).fill(0).map(() => [0, OT])], mao: [A] }); M.avancar(e); resolveTudo(e);
  for (const o of todos(e, 0, OT)) { e.perg = null; M.mover(e, o.id, 'cemiterio'); } M.avancar(e); igual(noCampo(e, 0).length, 6); ok(podeAtivar(e, AO), 'só 6 permanentes, mas a bênção ficou');
});

// ───────── Skithiryx, the Blight Dragon: {3}{B}{B} 4/4 lendária, voar, infectar; {B}: ganha pressa até o fim do turno; {B}{B}: regenere.
const SK = 'Skithiryx, the Blight Dragon';
prova('Skithiryx, the Blight Dragon', '4/4 voar e infectar: ataca o oponente e dá 4 marcadores de veneno em vez de dano (vida continua em 40)', () => {
  const e = cena({ campo: [[0, SK]] }); const s = objN(e, 0, SK); igual(pt(e, s), [4, 4]); ok(kw(e, s, 'voar') && kw(e, s, 'infectar')); ataca(e, [SK]); igual(vida(e, 1), 40); igual(veneno(e, 1), 4);
});
prova('Skithiryx, the Blight Dragon', '{B}: pressa até o fim do turno — recém-chegada não ataca sem ela; paga {B}, ataca; sem {B} a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, SK, { obj: { doente: true } }], [0, SW]] }); ok(!kw(e, objN(e, 0, SK), 'pressa')); M.avancar(e); ativa(e, SK, 0); resolveTudo(e); ok(kw(e, objN(e, 0, SK), 'pressa'), 'ganhou pressa'); ataca(e, [SK]); igual(veneno(e, 1), 4, 'atacou com pressa');
  const f = cena({ campo: [[0, SK, { obj: { doente: true } }], [0, MT]] }); ok(!podeAtivar(f, SK), 'sem {B} não há como pagar');
  const g = cena({ campo: [[0, SK, { obj: { doente: true } }], [0, SW]] }); M.avancar(g); ativa(g, SK, 0); resolveTudo(g); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); ok(!kw(g, objN(g, 0, SK), 'pressa'), 'a pressa acabou no fim do turno');
});
prova('Skithiryx, the Blight Dragon', '{B}{B}: regenerar — com o escudo, bloqueada/destruída por dano letal ela fica viva (virada); sem o escudo morre; infectar põe −1/−1 no Serra Angel que a bloqueia', () => {
  const e = cena({ campo: [[0, SK], [0, SW], [0, SW], [1, SA]] }); M.avancar(e); ativa(e, SK, 1); resolveTudo(e); ataca(e, [SK], bloqSo(e, SA, SK)); ok(noCampo(e, 0).includes(SK), 'regenerou'); ok(objN(e, 0, SK).virada, 'regenerar vira a criatura'); ok(cemit(e, 1).includes(SA), 'Serra Angel recebeu 4 marcadores −1/−1 e morreu');
  const f = cena({ campo: [[0, SK], [0, SW], [0, SW], [1, SA]] }); ataca(f, [SK], bloqSo(f, SA, SK)); ok(cemit(f).includes(SK), 'sem o escudo morre'); ok(cemit(f, 1).includes(SA));
  const g = cena({ campo: [[0, SK], [0, SW]] }); g.perg = null; M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === SK).length, 1, 'com um só {B} só a pressa é oferecida, não a regeneração {B}{B}');
});

// ───────── Final Parting: {3}{B}{B} feitiço; procuro duas cartas no grimório, uma vai para a mão e a outra para o cemitério; embaralho.
const FP = 'Final Parting';
const busca = (e: any, ...ns: string[]) => { let i = 0; return (p: any) => { if (p.tipo !== 'buscar') return -1; const n = ns[Math.min(i++, ns.length - 1)]; return p.ops.findIndex((o: any) => o.a === 'buscar' && e.objs[o.id].n === n); }; };
prova('Final Parting', 'procura duas cartas quaisquer (terreno, mágica, criatura): a primeira vai para a mão, a outra para o cemitério; a própria Final Parting vai ao cemitério', () => {
  const e = cena({ campo: terrenos(5, 0, SW), mao: [[0, FP], A] }); topo(e, 'Sol Ring'); topo(e, HG); topo(e, MT); const g0 = grim(e); joga(e, FP, busca(e, 'Sol Ring', MT));
  ok(naZona(e, 0, 'mao').includes('Sol Ring') && !naZona(e, 0, 'mao').includes(MT), 'Sol Ring na mão'); ok(cemit(e).includes(MT) && cemit(e).includes(FP), 'Mountain e a Final Parting no cemitério'); igual(grim(e), g0 - 2, 'duas cartas saíram do grimório');
  const f = cena({ campo: terrenos(5, 0, SW), mao: [[0, FP], A] }); topo(f, 'Sol Ring'); topo(f, HG); joga(f, FP, busca(f, HG, 'Sol Ring')); ok(naZona(f, 0, 'mao').includes(HG) && cemit(f).includes('Sol Ring'), 'ordem inversa: o Gigante na mão e o Sol Ring no cemitério');
});
prova('Final Parting', 'procura QUALQUER carta (a pergunta oferece todas as do grimório, incluindo terrenos); o grimório de um jogador não é tocado no outro', () => {
  const e = cena({ campo: terrenos(5, 0, SW), mao: [[0, FP], A], grimorio: 0 }); topo(e, 'Sol Ring'); topo(e, HG); topo(e, MT); topo(e, 'Opt'); topo(e, 'Lightning Bolt', 1);
  e.perg = null; M.avancar(e); conj(e, FP); ok(e.perg.tipo === 'buscar'); const nomes = e.perg.ops.filter((o: any) => o.a === 'buscar').map((o: any) => e.objs[o.id].n).sort(); igual(nomes, ['Opt', MT, HG, 'Sol Ring'].sort(), 'todas as quatro do meu grimório, nenhuma do oponente');
});
prova('Final Parting', 'com só UMA carta no grimório acha uma (vai para a mão) e nada para o cemitério; com o grimório vazio não acha nada', () => {
  const e = cena({ campo: terrenos(5, 0, SW), mao: [[0, FP], A], grimorio: 0 }); topo(e, HG); joga(e, FP, busca(e, HG)); ok(naZona(e, 0, 'mao').includes(HG), 'a única vai para a mão'); igual(cemit(e), [FP], 'o cemitério só tem a Final Parting');
  const f = cena({ campo: terrenos(5, 0, SW), mao: [[0, FP], A], grimorio: 0 }); joga(f, FP); igual(cemit(f), [FP]); igual(mao(f), 1, 'só a âncora');
});

// ───────── Chulane, Teller of Tales: {2}{G}{W}{U} 2/4 lendária, vigilância; sempre que conjuro criatura, compro uma carta e posso pôr um terreno da mão no campo; {3},{T}: devolvo à mão uma criatura minha.
const CH = 'Chulane, Teller of Tales';
prova('Chulane, Teller of Tales', '2/4 com vigilância: atacando não vira', () => {
  const e = cena({ campo: [[0, CH]] }); const c = objN(e, 0, CH); igual(pt(e, c), [2, 4]); ok(kw(e, c, 'vigilancia')); ataca(e, [CH]); igual(vida(e, 1), 38); ok(!objN(e, 0, CH).virada, 'não virou ao atacar');
});
prova('Chulane, Teller of Tales', 'conjurar criatura: compra uma carta e depois posso pôr um terreno da mão no campo (inclusive o terreno comprado); posso recusar', () => {
  const e = cena({ campo: [[0, CH], ...terrenos(2, 0, FO)], mao: [[0, GB], [0, MT], A] }); const m0 = mao(e); joga(e, GB, sim); igual(mao(e), m0 - 2 + 1, 'saiu o Urso e o terreno, entrou a compra'); ok(noCampo(e, 0).includes(MT), 'Mountain da mão entrou no campo'); ok(noCampo(e, 0).includes(GB));
  const f = cena({ campo: [[0, CH], ...terrenos(2, 0, FO)], mao: [[0, GB], A] }); topo(f, MT); joga(f, GB, sim); ok(noCampo(f, 0).includes(MT), '"compre, depois ponha": o terreno recém-comprado também serve'); ok(!naZona(f, 0, 'mao').includes(MT));
  const g = cena({ campo: [[0, CH], ...terrenos(2, 0, FO)], mao: [[0, GB], [0, MT], A] }); joga(g, GB, nao); ok(naZona(g, 0, 'mao').includes(MT), 'recusei: o terreno fica na mão'); ok(!noCampo(g, 0).includes(MT));
});
prova('Chulane, Teller of Tales', 'só criatura conjurada por mim dispara: Lightning Bolt (não-criatura) não; criatura do oponente não; ela mesma conjurada não (ainda não está em campo)', () => {
  const e = cena({ campo: [[0, CH], [0, MT]], mao: [[0, LB], A] }); const g0 = grim(e); joga(e, LB, alvoJ(1)); igual(grim(e), g0, 'não comprou');
  const f = cena({ campo: terrenos(5, 0, FO).concat(terrenos(1, 0, PL), terrenos(1, 0, IS)), mao: [[0, CH], A] }); const h0 = grim(f); joga(f, CH); igual(grim(f), h0, 'Chulane conjurando a si mesma não compra');
  const g = cena({ campo: [[0, CH]], mao: [A] }); g.por(1, GB, { zona: 'mao' }); const i0 = grim(g); const o = g.por(1, 'Hill Giant', { zona: 'mao' }); g.perg = null; M.mover(g, o.id, 'campo'); M.avancar(g); resolveTudo(g); igual(grim(g), i0, 'criatura do oponente entrando: nada');
});
prova('Chulane, Teller of Tales', '{3},{T}: devolve à mão uma criatura minha (inclusive ela mesma); com enjoo de invocação não pode (custo {T}); sem 3 manas não é oferecida', () => {
  const e = cena({ campo: [[0, CH], [0, GB], ...terrenos(3, 0, WA)], mao: [A] }); M.avancar(e); ativa(e, CH); resolveTudo(e, alvoN(e, GB)); ok(naZona(e, 0, 'mao').includes(GB) && !noCampo(e, 0).includes(GB), 'Urso voltou para a mão'); ok(objN(e, 0, CH).virada);
  const f = cena({ campo: [[0, CH], ...terrenos(3, 0, WA)], mao: [A] }); M.avancar(f); ativa(f, CH); resolveTudo(f, alvoN(f, CH)); ok(naZona(f, 0, 'mao').includes(CH), 'ela mesma pode ser o alvo');
  const g = cena({ campo: [[0, CH, { obj: { doente: true } }], [0, GB], ...terrenos(3, 0, WA)], mao: [A] }); ok(!podeAtivar(g, CH), 'enjoada');
  const h = cena({ campo: [[0, CH], [0, GB], ...terrenos(2, 0, WA)], mao: [A] }); ok(!podeAtivar(h, CH), 'só duas manas');
  const i = cena({ campo: [[0, CH], [1, HG], ...terrenos(3, 0, WA)], mao: [A] }); M.avancar(i); ativa(i, CH); resolveTudo(i); ok(noCampo(i, 1).includes(HG), 'criatura do oponente não é alvo válido ("você controla"): fica'); ok(naZona(i, 0, 'mao').includes(CH), 'o único alvo possível é ela mesma');
});

// ───────── Impulse: {1}{U} instantâneo; olho as 4 cartas do topo, uma vai para a mão e o resto no fundo em qualquer ordem.
prova('Impulse', 'olha as 4 de cima: uma para a mão, as outras três no fundo; a 5ª carta não é vista e fica no grimório em cima delas', () => {
  const e = cena({ campo: [[0, IS], [0, IS]], mao: [[0, 'Impulse']] }); ok(M.temTipo(e, e.objs[e.jogs[0].zonas.mao[0]], 'Instant'));
  for (const n of ['Sol Ring', 'Opt', 'Shock', 'Fog', HG]) topo(e, n); const g0 = grim(e); const m0 = mao(e);
  e.perg = null; M.avancar(e); conj(e, 'Impulse'); ok(e.perg.tipo === 'cavar'); const vistas = e.perg.ops.filter((o: any) => o.a === 'cavar').map((o: any) => e.objs[o.id].n).sort(); igual(vistas, ['Fog', 'Opt', 'Shock', HG].sort(), 'só as quatro de cima (o Sol Ring é a quinta)');
  resolveTudo(e, (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar' && e.objs[o.id].n === 'Fog') : p.tipo === 'ordemFundo' ? 0 : -1);
  ok(naZona(e, 0, 'mao').includes('Fog'), 'Fog na mão'); igual(mao(e), m0, 'Impulse saiu e entrou 1'); igual(grim(e), g0 - 1, 'o grimório perdeu só uma'); const gr = naZona(e, 0, 'grimorio');
  igual(gr.slice(0, 3).sort(), ['Opt', 'Shock', HG].sort(), 'as três restantes no fundo'); igual(gr[gr.length - 1], 'Sol Ring', 'a quinta continua no topo'); ok(cemit(e).includes('Impulse'));
});
prova('Impulse', 'com menos de 4 cartas no grimório olha as que tem; custa {1}{U} (sem {U} não pode)', () => {
  const e = cena({ campo: [[0, IS], [0, IS]], mao: [[0, 'Impulse']], grimorio: 0 }); topo(e, 'Opt'); topo(e, 'Shock'); e.perg = null; M.avancar(e); conj(e, 'Impulse'); igual(e.perg.ops.filter((o: any) => o.a === 'cavar').length, 2, 'só duas para olhar');
  const f = cena({ campo: terrenos(2, 0, WA), mao: [[0, 'Impulse']] }); ok(!podeConjurar(f, 'Impulse'), 'sem {U}');
});

// ───────── Gauntlet of Power: {5} artefato; ao entrar escolho uma cor; criaturas da cor escolhida (de todos) têm +1/+1; terreno básico virado para mana da cor escolhida: seu controlador adiciona mais uma dessa cor.
const GP = 'Gauntlet of Power';
const cenaGP = (c: string, extra: any = {}) => { const e = cena({ campo: terrenos(5, 0, WA), mao: [[0, GP], [0, FO], [0, GB], A], ...extra }); joga(e, GP, cor(c)); return e; };
prova('Gauntlet of Power', 'ao entrar pergunta a cor; criaturas da cor escolhida (minhas E do oponente) ganham +1/+1 e as de outras cores não', () => {
  const e = cena({ campo: [...terrenos(5, 0, WA), [0, GB], [0, HG], [1, GB], [1, 'Llanowar Elves']], mao: [[0, GP], A] }); igual(pt(e, objN(e, 0, GB)), [2, 2]); joga(e, GP, cor('G'));
  igual(pt(e, objN(e, 0, GB)), [3, 3], 'meu Urso verde'); igual(pt(e, objN(e, 1, GB)), [3, 3], 'o Urso do oponente também'); igual(pt(e, objN(e, 1, 'Llanowar Elves')), [2, 2], 'Elfo verde 1/1 → 2/2'); igual(pt(e, objN(e, 0, HG)), [3, 3], 'Gigante vermelho não muda');
  const f = cena({ campo: [...terrenos(5, 0, WA), [0, GB], [0, HG]], mao: [[0, GP], A] }); joga(f, GP, cor('R')); igual(pt(f, objN(f, 0, HG)), [4, 4], 'agora o vermelho'); igual(pt(f, objN(f, 0, GB)), [2, 2]);
});
prova('Gauntlet of Power', 'terreno básico virado para a cor escolhida rende uma mana a mais: só a Forest paga o Urso {1}{G}; escolhendo outra cor (branco) a Forest rende só uma', () => {
  const e = cenaGP('G'); jogaTerreno(e, FO); ok(podeConjurar(e, GB), 'Forest = {G}{G} paga {1}{G}');
  const f = cenaGP('W'); jogaTerreno(f, FO); ok(!podeConjurar(f, GB), 'cor escolhida branca: a Forest rende uma só');
});
prova('Gauntlet of Power', 'só vale para terreno BÁSICO (Llanowar Wastes, não básico, rende uma só) e básico "Snow-Covered Forest" conta', () => {
  const f = cenaGP('G'); jogaTerreno(f, FO); ok(podeConjurar(f, GB));
  const g = cena({ campo: terrenos(5, 0, WA), mao: [[0, GP], [0, 'Llanowar Wastes'], [0, GB], A] }); joga(g, GP, cor('G')); jogaTerreno(g, 'Llanowar Wastes'); ok(!podeConjurar(g, GB), 'terreno não básico: uma mana só');
  const h = cena({ campo: terrenos(5, 0, WA), mao: [[0, GP], [0, 'Snow-Covered Forest'], [0, GB], A] }); joga(h, GP, cor('G')); jogaTerreno(h, 'Snow-Covered Forest'); ok(podeConjurar(h, GB), 'Snow-Covered Forest é básico');
});

// ───────── Blade Historian: {R/W}{R/W}{R/W}{R/W} 2/3; criaturas atacantes sob meu controle têm golpe duplo.
const BH = 'Blade Historian';
prova('Blade Historian', '2/3 de custo híbrido: pago com Plains, ou Mountain misturada; Forest não paga', () => {
  const e = cena({ campo: terrenos(4, 0, PL), mao: [[0, BH]] }); ok(podeConjurar(e, BH), '4 Plains'); const f = cena({ campo: [...terrenos(2, 0, MT), ...terrenos(2, 0, PL)], mao: [[0, BH]] }); ok(podeConjurar(f, BH), '2 Mountain + 2 Plains');
  const g = cena({ campo: [...terrenos(3, 0, MT), [0, FO]], mao: [[0, BH]] }); ok(!podeConjurar(g, BH), 'Forest não paga'); igual(pt(e, e.por(0, BH)), [2, 3]);
});
prova('Blade Historian', 'atacantes meus ganham golpe duplo (Urso 2/2 bate 4, o próprio Historian 2/3 bate 4); fora do ataque e do lado do oponente não', () => {
  const e = cena({ campo: [[0, BH], [0, GB]] }); const u = objN(e, 0, GB); ok(!kw(e, u, 'golpeDuplo'), 'parado não tem'); ataca(e, [GB]); igual(vida(e, 1), 36, 'dois golpes de 2');
  const f = cena({ campo: [[0, BH]] }); ataca(f, [BH]); igual(vida(f, 1), 36, 'Historian ataca por 2 + 2');
  const g = cena({ campo: [[0, BH], [0, GB]] }); ataca(g, [GB]); ok(!kw(g, objN(g, 0, BH), 'golpeDuplo'), 'o Historian que não atacou não tem'); 
  const h = cena({ campo: [[0, BH], [1, GB], [0, HG]] }); const o = objN(h, 1, GB); ok(!kw(h, o, 'golpeDuplo'), 'criatura do oponente não ganha');
});
prova('Blade Historian', 'golpe duplo no combate de verdade: Urso 2/2 bloqueado por Hill Giant 3/3 causa 2 + 2 e mata o Gigante; o Urso também morre', () => {
  const e = cena({ campo: [[0, BH], [0, GB], [1, HG]] }); ataca(e, [GB], bloqSo(e, HG, GB)); ok(cemit(e, 1).includes(HG), 'o Gigante morreu'); ok(cemit(e).includes(GB), 'o Urso morreu com o dano do Gigante');
});

// ───────── Invisible Stalker: {1}{U} 1/1; antimagia (hexproof); não pode ser bloqueada.
const IV = 'Invisible Stalker';
prova('Invisible Stalker', '1/1 com antimagia: o oponente não consegue mirar nela (Lightning Bolt dele só oferece o outro alvo), mas eu mesmo posso', () => {
  const e = cena({ campo: [[0, IV], [0, GB], [1, MT]], mao: [A] }); e.por(1, LB, { zona: 'mao' }); e.turno.ativo = 1; igual(pt(e, objN(e, 0, IV)), [1, 1]); ok(kw(e, objN(e, 0, IV), 'antimagia'));
  e.perg = null; M.avancar(e); conj(e, LB); ok(e.perg.tipo === 'alvo', 'pede alvo'); const alvos = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); ok(alvos.includes(GB), 'Urso é alvo válido'); ok(!alvos.includes(IV), 'Stalker não: ' + alvos);
  const f = cena({ campo: [[0, IV], [0, MT]], mao: [[0, LB], A] }); f.perg = null; M.avancar(f); conj(f, LB); ok(f.perg.ops.some((o: any) => o.o !== undefined && f.objs[o.o].n === IV), 'eu mesmo posso mirar no meu Stalker (antimagia só vale contra o oponente)');
});
prova('Invisible Stalker', 'não pode ser bloqueada: nem o Hill Giant nem o Serra Angel (que voa) do oponente bloqueiam; o dano passa', () => {
  const e = cena({ campo: [[0, IV], [0, GB], [1, HG], [1, SA]] }); ok(!M.bloqueiaEste(e, objN(e, 1, HG), objN(e, 0, IV)), 'Gigante não bloqueia'); ok(!M.bloqueiaEste(e, objN(e, 1, SA), objN(e, 0, IV)), 'Serra não bloqueia'); ok(M.bloqueiaEste(e, objN(e, 1, HG), objN(e, 0, GB)), 'o Urso comum pode ser bloqueado (controle)');
  ataca(e, [IV], bloqSo(e, HG, IV)); igual(vida(e, 1), 39, 'o Stalker bateu por 1');
});

// ───────── Gandalf the White: {3}{W}{W} 4/5 lendária, lampejo; posso conjurar mágicas lendárias e de artefato como se tivessem lampejo; gatilho que um permanente lendário ou artefato entrando/saindo causa em permanente meu dispara uma vez a mais.
const GW = 'Gandalf the White';
/** a principal1 do turno do OPONENTE de verdade: anda do meu fim de turno e passa a prioridade dele até eu receber a minha */
const turnoDele = (cfg: any) => { const e = cena({ ...cfg, passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); e.perg = null; M.avancar(e); for (let g = 0; g < 10 && e.perg && e.perg.j !== 0; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); ok(e.perg && e.perg.j === 0, 'prioridade minha'); return e; };
prova('Gandalf the White', '4/5 lendária com lampejo: pode ser conjurada no turno do oponente (e só ela; criatura comum sem lampejo não é oferecida)', () => {
  const e = turnoDele({ campo: [...terrenos(2, 0, PL), ...terrenos(3, 0, WA)], mao: [[0, GW], [0, HG]] }); const of = (n: string) => e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n);
  ok(of(GW), 'lampejo: conjurável no turno dele'); ok(!of(HG), 'Hill Giant não tem lampejo'); conj(e, GW); resolveTudo(e); ok(noCampo(e, 0).includes(GW)); igual(pt(e, objN(e, 0, GW)), [4, 5]); ok(kw(e, objN(e, 0, GW), 'lampejo'));
});
prova('Gandalf the White', 'com ela em campo, mágica de artefato (Sol Ring) e mágica lendária (Krenko) podem ser conjuradas no turno do oponente; criatura comum, feitiço comum e o que não é nenhum dos dois, não', () => {
  const e = turnoDele({ campo: [[0, GW], ...terrenos(3, 0, WA), [0, MT], [0, MT], [0, IS]], mao: [[0, 'Sol Ring'], [0, 'Krenko, Mob Boss'], [0, HG], [0, 'Divination']] }); const of = (n: string) => e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n);
  ok(of('Sol Ring'), 'artefato com lampejo'); ok(of('Krenko, Mob Boss'), 'lendária com lampejo'); ok(!of(HG), 'criatura comum: sem lampejo'); ok(!of('Divination'), 'feitiço comum: sem lampejo');
  conj(e, 'Krenko, Mob Boss'); resolveTudo(e); ok(noCampo(e, 0).includes('Krenko, Mob Boss'), 'a lendária entrou no turno dele');
  const f = turnoDele({ campo: [...terrenos(3, 0, WA), [0, MT], [0, MT], [0, IS]], mao: [[0, 'Sol Ring'], [0, 'Krenko, Mob Boss'], [0, HG], [0, 'Divination'], [0, LB]] }); igual(f.turno.ativo, 1, 'ainda no turno dele'); igual(f.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => f.objs[o.id].n), [LB], 'sem a Gandalf só o instantâneo é oferecido no turno dele');
});
prova('Gandalf the White', 'permanente lendário que entra faz o gatilho de um permanente meu disparar duas vezes (Soul Warden: criatura entra, ganho 1 de vida); não lendário dispara uma vez', () => {
  const e = cena({ campo: [[0, GW], [0, 'Soul Warden']], mao: [[0, 'Krenko, Mob Boss'], [0, GB], A] }); const v = vida(e, 0);
  const entra = (x: any, n: string) => { const o = x.por(0, n, { zona: 'mao' }); x.perg = null; M.mover(x, o.id, 'campo'); M.avancar(x); resolveTudo(x); };
  entra(e, GB); igual(vida(e, 0) - v, 1, 'Urso comum: uma vez'); entra(e, 'Krenko, Mob Boss'); igual(vida(e, 0) - v, 3, 'Krenko lendário: duas vezes (+2)');
  const f = cena({ campo: [[0, 'Soul Warden']], mao: [A] }); const o = f.por(0, 'Krenko, Mob Boss', { zona: 'mao' }); f.perg = null; M.mover(f, o.id, 'campo'); M.avancar(f); resolveTudo(f); igual(vida(f, 0) - 40, 1, 'sem a Gandalf: uma vez só');
});
prova('Gandalf the White', 'artefato entrando também dobra (Ornithopter é criatura artefato: Soul Warden ganha 2), e o do oponente também (lendário entrando sob controle dele)', () => {
  const e = cena({ campo: [[0, GW], [0, 'Soul Warden']], mao: [A] }); const o = naMaoPorNome(e, OT); e.perg = null; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e); igual(vida(e, 0) - 40, 2, 'artefato + criatura: duas vezes');
  const f = cena({ campo: [[0, GW], [0, 'Soul Warden']], mao: [A] }); const k = f.por(1, 'Krenko, Mob Boss', { zona: 'mao' }); f.perg = null; M.mover(f, k.id, 'campo'); M.avancar(f); resolveTudo(f); igual(vida(f, 0) - 40, 2, 'lendária do oponente entrando: dobra o meu Soul Warden');
});
reprovada('Gandalf the White', 'saindo do campo também dobra: Blood Artist (criatura morre, oponente perde 1) dispara duas vezes quando uma criatura lendária minha MORRE, uma quando é criatura comum', 'o dobraGatilho do banco só lista os eventos "entra" e "sai": o gatilho de morte ("morre", Blood Artist) não dobra — morrer é sair do campo (700.4)', () => {
  const e = cena({ campo: [[0, GW], [0, 'Blood Artist'], [0, 'Krenko, Mob Boss'], [0, GB]], mao: [A] }); const v = vida(e, 1);
  let o = objN(e, 0, GB); e.perg = null; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e, alvoJ(1)); igual(v - vida(e, 1), 1, 'Urso comum morrendo: um');
  o = objN(e, 0, 'Krenko, Mob Boss'); e.perg = null; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e, alvoJ(1)); igual(v - vida(e, 1), 3, 'Krenko lendário morrendo: dois');
});

// ───────── Nadir Kraken: {1}{U}{U} 2/3; sempre que eu compro, posso pagar {1}: marcador +1/+1 nele e uma ficha Tentáculo 1/1 azul.
const NK = 'Nadir Kraken';
const pagaSim = (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1;
const naoPaga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const compra = (e: any, n: number, f = (_p: any) => -1) => { e.perg = null; M.comprar(e, 0, n); M.avancar(e); resolveTudo(e, f); };
prova('Nadir Kraken', 'comprei e paguei {1}: o Kraken ganha +1/+1 (3/4) e vem um Tentáculo 1/1 azul; pagar de novo (outra compra) soma outro', () => {
  const e = cena({ campo: [[0, NK], ...terrenos(2, 0, WA)], mao: [A] }); igual(pt(e, objN(e, 0, NK)), [2, 3]); compra(e, 1, pagaSim);
  igual(pt(e, objN(e, 0, NK)), [3, 4]); const t = fichas(e); igual(t.length, 1, 'um Tentáculo'); igual(pt(e, t[0]), [1, 1]); ok(M.temTipo(e, t[0], 'Creature')); ok(M.tiposCriatura(e, t[0]).includes('Tentacle'), 'Tentáculo');
  compra(e, 1, pagaSim); igual(pt(e, objN(e, 0, NK)), [4, 5]); igual(fichas(e).length, 2, 'dois Tentáculos');
});
prova('Nadir Kraken', 'o pagamento é opcional: recusando não há marcador nem ficha; sem mana nem se oferece; compra do oponente não dispara', () => {
  const e = cena({ campo: [[0, NK], ...terrenos(2, 0, WA)], mao: [A] }); compra(e, 1, naoPaga); igual(pt(e, objN(e, 0, NK)), [2, 3], 'recusou'); igual(fichas(e).length, 0);
  const f = cena({ campo: [[0, NK]], mao: [A] }); compra(f, 1, pagaSim); igual(pt(f, objN(f, 0, NK)), [2, 3], 'sem {1} para pagar'); igual(fichas(f).length, 0);
  const g = cena({ campo: [[0, NK], ...terrenos(2, 0, WA)], mao: [A] }); g.perg = null; M.comprar(g, 1, 1); M.avancar(g); resolveTudo(g, pagaSim); igual(pt(g, objN(g, 0, NK)), [2, 3], 'o oponente comprou: nada'); igual(fichas(g).length, 0);
});
prova('Nadir Kraken', 'uma carta que compra duas (duas compras) = dois gatilhos, cada um com seu {1}; com só uma mana paga um só', () => {
  const e = cena({ campo: [[0, NK], ...terrenos(2, 0, WA)], mao: [A] }); compra(e, 2, pagaSim); igual(pt(e, objN(e, 0, NK)), [4, 5], 'dois pagamentos'); igual(fichas(e).length, 2);
  const f = cena({ campo: [[0, NK], ...terrenos(1, 0, WA)], mao: [A] }); compra(f, 2, pagaSim); igual(pt(f, objN(f, 0, NK)), [3, 4], 'só uma mana: um pagamento'); igual(fichas(f).length, 1);
});

// ───────── Rampaging Ferocidon: {2}{R} 3/3 ameaça; jogadores não podem ganhar vida; sempre que OUTRA criatura entra, 1 de dano ao controlador dela.
const RF = 'Rampaging Ferocidon';
prova('Rampaging Ferocidon', '3/3 com ameaça: um único bloqueador não consegue bloqueá-la', () => {
  const e = cena({ campo: [[0, RF], [1, HG]] }); const r = objN(e, 0, RF); igual(pt(e, r), [3, 3]); ok(kw(e, r, 'ameaca')); ataca(e, [RF], bloqSo(e, HG, RF)); igual(vida(e, 1), 37, 'não foi bloqueada (ameaça): 3 de dano'); ok(noCampo(e, 1).includes(HG));
});
prova('Rampaging Ferocidon', 'outra criatura entra: 1 de dano ao controlador dela — a minha (Urso conjurado) e a do oponente; ela mesma entrando não conta; não-criatura não conta', () => {
  const e = cena({ campo: [[0, RF], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); igual(vida(e, 0), 39, 'meu Urso: 1 em mim'); igual(vida(e, 1), 40);
  const f = cena({ campo: [[0, RF]], mao: [A] }); const o = f.por(1, HG, { zona: 'mao' }); f.perg = null; M.mover(f, o.id, 'campo'); M.avancar(f); resolveTudo(f); igual(vida(f, 1), 39, 'a criatura do oponente: 1 nele'); igual(vida(f, 0), 40);
  const g = cena({ campo: terrenos(3, 0, MT), mao: [[0, RF], A] }); joga(g, RF); igual(vida(g, 0), 40, 'ela mesma entrando não dispara'); const h = cena({ campo: [[0, RF], [0, MT]], mao: [[0, LB]] }); joga(h, LB, alvoJ(1)); igual(vida(h, 0), 40, 'mágica sem criatura: nada');
  const i = cena({ campo: [[0, RF], ...terrenos(2, 0, MT)], mao: [[0, 'Sol Ring'], A] }); joga(i, 'Sol Ring'); igual(vida(i, 0), 40, 'artefato não-criatura: nada');
});
prova('Rampaging Ferocidon', 'jogadores não podem ganhar vida (nem eu nem o oponente): Retreat to Kazandu (+2) não rende, e a vida só cai com os danos das criaturas', () => {
  const e = cena({ campo: [[0, RF], [0, 'Retreat to Kazandu']], mao: [[0, MT], A] }); jogaTerreno(e, MT, modo(1)); igual(vida(e, 0), 40, 'sem ganho de vida');
  const f = cena({ campo: [[0, RF], [1, 'Retreat to Kazandu']], mao: [A] }); const t = f.por(1, MT, { zona: 'mao' }); f.perg = null; M.mover(f, t.id, 'campo'); M.avancar(f); resolveTudo(f, modo(1)); igual(vida(f, 1), 40, 'o oponente também não ganha (o gatilho dele escolhe ganhar 2)');
  const g = cena({ campo: [[0, 'Retreat to Kazandu']], mao: [[0, MT], A] }); jogaTerreno(g, MT, modo(1)); igual(vida(g, 0), 42, 'controle: sem a Ferocidon ganha');
});

// ───────── Skysovereign, Consul Flagship: {5} artefato lendário Veículo 6/5, voar, tripular 3; ao entrar ou atacar: 3 de dano a criatura ou planeswalker alvo que o oponente controla.
const SS = 'Skysovereign, Consul Flagship';
prova('Skysovereign, Consul Flagship', 'ao entrar causa 3 de dano a criatura do oponente (Hill Giant 3/3 morre); só criatura/planeswalker do OPONENTE são alvos (nem a minha nem jogador)', () => {
  const e = cena({ campo: [...terrenos(5, 0, WA), [0, GB], [1, HG], [1, GB]], mao: [[0, SS], A] }); e.perg = null; M.avancar(e); conj(e, SS); ok(e.perg.tipo === 'alvo', 'pede o alvo ao entrar'); const alvos = e.perg.ops.filter((o: any) => o.o !== undefined || o.jog !== undefined);
  ok(alvos.every((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1), 'só permanentes do oponente'); resolveTudo(e, alvoN(e, HG)); ok(cemit(e, 1).includes(HG), 'Gigante morreu'); ok(noCampo(e, 0).includes(GB) && noCampo(e, 1).includes(GB), 'os Ursos intactos'); igual(vida(e, 1), 40, 'jogador não é alvo');
  const f = cena({ campo: [...terrenos(5, 0, WA), [1, SA]], mao: [[0, SS], A] }); joga(f, SS, alvoN(f, SA)); igual(objN(f, 1, SA).dano, 3, 'Serra 4/4 leva 3 e sobrevive');
});
prova('Skysovereign, Consul Flagship', 'planeswalker do oponente também é alvo: perde 3 de lealdade', () => {
  const e = cena({ campo: [...terrenos(5, 0, WA), [1, 'Jace Beleren', { obj: { marc: { loyalty: 5 } } }]], mao: [[0, SS], A] }); joga(e, SS, alvoN(e, 'Jace Beleren')); igual((objN(e, 1, 'Jace Beleren').marc as any).loyalty, 2, '5 − 3');
});
prova('Skysovereign, Consul Flagship', 'é artefato lendário Veículo 6/5 com voar: parado não é criatura; tripular 3 (Urso 2 + Llanowar 1) a torna criatura; só o Urso não basta', () => {
  const e = cena({ campo: [[0, SS], [0, GB], [0, 'Llanowar Elves']] }); const s = objN(e, 0, SS); ok(M.temTipo(e, s, 'Artifact') && !M.temTipo(e, s, 'Creature'), 'parado: só artefato'); ok(kw(e, s, 'voar'));
  M.avancar(e); ativa(e, SS); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ['Llanowar Elves', GB].includes(e.objs[i]?.n)))); ok(M.temTipo(e, s, 'Creature'), 'tripulada'); igual(pt(e, s), [6, 5]);
  const f = cena({ campo: [[0, SS], [0, GB]] }); ok(!podeAtivar(f, SS), 'poder 2 < 3: não tripula');
});
prova('Skysovereign, Consul Flagship', 'tripulada ataca por 6 com voar e, ao atacar, dá 3 de dano a criatura do oponente (Hill Giant sem voar não bloqueia)', () => {
  const e = cena({ campo: [[0, SS, { obj: { doente: false } }], [0, HG], [1, GB]] }); M.avancar(e); ativa(e, SS); resolveTudo(e, pega(e, HG)); ok(M.temTipo(e, objN(e, 0, SS), 'Creature'));
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, SS)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(alvoN(e, GB), semBloqueio())); ok(cemit(e, 1).includes(GB), 'o gatilho de ataque matou o Urso (2/2 leva 3)'); igual(vida(e, 1), 34, '6 de dano');
});

// ───────── Scene of the Crime: terreno artefato — Pista; entra virado; {T}: {C}; {T}, virar uma criatura desvirada minha: uma mana de qualquer cor; {2}, sacrificar: compro uma carta.
const SC = 'Scene of the Crime';
prova('Scene of the Crime', 'é Terreno Artefato (Pista); entra virado e dá {C} depois de desvirar', () => {
  const e = cena({ campo: [], mao: [[0, SC], [0, 'Sol Ring'], A] }); jogaTerreno(e, SC); const s = objN(e, 0, SC); ok(M.temTipo(e, s, 'Land') && M.temTipo(e, s, 'Artifact'), 'Terreno Artefato'); ok(s.virada, 'entrou virada'); e.perg = null; ok(!podeConjurar(e, 'Sol Ring'), 'virada não paga');
  s.virada = false; e.perg = null; ok(podeConjurar(e, 'Sol Ring'), 'desvirada, {C} paga o Sol Ring');
});
prova('Scene of the Crime', '{T}, virar uma criatura minha desvirada: uma mana de QUALQUER cor (paga Lightning Bolt {R}); sem criatura só dá {C} e não paga; a criatura vira', () => {
  const e = cena({ campo: [[0, SC], [0, GB]], mao: [[0, LB]] }); e.objs[e.campo.find((i: number) => e.objs[i].n === SC)!].virada = false; ok(podeConjurar(e, LB), 'com a criatura: mana vermelha'); joga(e, LB, alvoJ(1)); ok(objN(e, 0, GB).virada, 'o Urso virou para pagar'); igual(vida(e, 1), 37);
  const f = cena({ campo: [[0, SC]], mao: [[0, LB]] }); ok(!podeConjurar(f, LB), 'sem criatura só {C}');
  const g = cena({ campo: [[0, SC], [0, GB, { virada: true }]], mao: [[0, LB]] }); ok(!podeConjurar(g, LB), 'criatura já virada não serve');
});
prova('Scene of the Crime', '{2}, sacrificar: compra uma carta (Pista); precisa de duas manas além da própria', () => {
  const e = cena({ campo: [[0, SC], ...terrenos(2, 0, WA)], mao: [A] }); const m0 = mao(e); M.avancar(e); ativa(e, SC); resolveTudo(e); ok(!noCampo(e, 0).includes(SC), 'sacrificada'); ok(cemit(e).includes(SC)); igual(mao(e) - m0, 1, 'comprou');
  const f = cena({ campo: [[0, SC], ...terrenos(1, 0, WA)], mao: [A] }); ok(!podeAtivar(f, SC), 'uma mana de fora só: falta');
});

// ───────── Ugin's Labyrinth: terreno; Gravar — ao entrar posso exilar da mão uma carta incolor de VM 7+; {T}: {C} (se há carta exilada por ele, {C}{C}); {T}: devolve a carta exilada à mão do dono.
const UL = "Ugin's Labyrinth", UG = 'Ulamog, the Infinite Gyre';
const cenaUL = (mao: string[] = [UG]) => cena({ campo: [], mao: [[0, UL], ...mao.map(n => [0, n]), A] });
const exiladaPor = (e: any) => e.jogs[0].zonas.exilio.map((i: number) => e.objs[i].n);
prova("Ugin's Labyrinth", 'ao entrar oferece só carta INCOLOR de VM 7+ da mão (Ulamog sim; Angrath\'s Marauders vermelha de VM 7 não; Sol Ring incolor de VM 1 não) e a exila', () => {
  const e = cenaUL([UG, "Angrath's Marauders", 'Sol Ring']); jogaTerreno(e, UL, ou(sim, pega(e, UG)));
  igual(exiladaPor(e), [UG], 'só a Ulamog (incolor, VM 11) foi exilada'); ok(!naZona(e, 0, 'mao').includes(UG)); ok(naZona(e, 0, 'mao').includes("Angrath's Marauders") && naZona(e, 0, 'mao').includes('Sol Ring'), 'a vermelha de VM 7 e o Sol Ring continuam na mão');
  const f = cenaUL(["Angrath's Marauders", UG, 'Kozilek, Butcher of Truth']); jogaTerreno(f, UL, ou(sim, pega(f, 'Kozilek, Butcher of Truth'))); igual(exiladaPor(f), ['Kozilek, Butcher of Truth'], 'com duas elegíveis a escolha é minha');
});
prova("Ugin's Labyrinth", 'sem carta elegível na mão (só coloridas e baratas) não pergunta nada; posso também recusar exilar', () => {
  const e = cenaUL(["Angrath's Marauders", 'Sol Ring']); jogaTerreno(e, UL); igual(exiladaPor(e), [], 'nada exilado'); ok(noCampo(e, 0).includes(UL));
  const f = cenaUL([UG]); jogaTerreno(f, UL, ou(nao, (p: any) => p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto' || o.a === 'passar'))); igual(exiladaPor(f), [], 'recusei'); ok(naZona(f, 0, 'mao').includes(UG), 'Ulamog continua na mão');
});
prova("Ugin's Labyrinth", '{T}: {C}; com a carta exilada rende {C}{C} (paga um artefato de {2}); sem ela só {C} (não paga)', () => {
  const c = cenaUL(['Mind Stone']); jogaTerreno(c, UL); const l = objN(c, 0, UL); l.virada = false; c.perg = null; ok(!podeConjurar(c, 'Mind Stone'), 'sem exilada só uma mana: não paga {2}');
  const e = cenaUL([UG, 'Mind Stone']); jogaTerreno(e, UL, ou(sim, pega(e, UG))); igual(exiladaPor(e), [UG]); objN(e, 0, UL).virada = false; e.perg = null; ok(podeConjurar(e, 'Mind Stone'), 'com a exilada rende duas');
});
prova("Ugin's Labyrinth", '{T}: devolve a carta exilada à mão (e depois rende só {C} de novo)', () => {
  const e = cenaUL([UG, 'Mind Stone']); jogaTerreno(e, UL, ou(sim, pega(e, UG))); const l = objN(e, 0, UL); l.virada = false; e.perg = null; M.avancar(e); ativa(e, UL); resolveTudo(e);
  ok(naZona(e, 0, 'mao').includes(UG), 'Ulamog voltou à mão'); igual(exiladaPor(e), []); l.virada = false; e.perg = null; ok(!podeConjurar(e, 'Mind Stone'), 'sem exilada: uma mana só');
});

// ───────── Settle the Wreckage: {2}{W}{W} instantâneo; exila todas as criaturas atacantes que o jogador alvo controla; ele pode buscar tantas básicas, põe viradas no campo e embaralha.
const SW2 = 'Settle the Wreckage';
/** turno do oponente: ele ataca com `quem` e eu fico com a prioridade na declaração de atacantes (com o ataque já declarado) */
const ataqueDele = (cfg: any, quem: string[]) => {
  const e = cena({ ...cfg, passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'atacantes');
  for (let g = 0; g < 40 && e.turno.passo === 'atacantes'; g++) {
    if (!e.perg) M.avancar(e); if (!e.perg) break; const p = e.perg;
    if (p.j === 0 && p.tipo === 'acao' && e.turno.combate?.atk?.length) return e;
    let k = -1; if (p.tipo === 'atacar') k = p.ops.findIndex((o: any) => o.a === 'atacar' && o.jog === 0 && quem.includes(e.objs[o.id].n) && !(e.objs[o.id] as any)._ja);
    if (k >= 0) { (e.objs[p.ops[k].id] as any)._ja = true; M.responder(e, k); continue; }
    M.responder(e, Math.max(0, p.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')));
  }
  throw new Error('não cheguei na prioridade com o ataque declarado');
};
const basicasNoGrim = (e: any, j: number, ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'grimorio' }); };
/** na busca escolhe a carta de nome `n` (o grimório de teste tem Wastes, que também é básica) */
const buscaN = (e: any, n: string) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar' && e.objs[o.id].n === n) : -1;
prova('Settle the Wreckage', 'o oponente ataca com Hill Giant e Urso: exila os dois atacantes e ele põe duas básicas viradas no campo; a criatura que ficou em casa não é exilada', () => {
  const e = ataqueDele({ campo: [...terrenos(2, 0, PL), ...terrenos(2, 0, WA), [1, HG], [1, GB], [1, 'Llanowar Elves']], mao: [[0, SW2]] }, [HG, GB]); basicasNoGrim(e, 1, [FO, FO, FO]); const t0 = noCampo(e, 1).filter(n => n === FO).length;
  conj(e, SW2); ok(e.perg.tipo === 'alvo', 'pede o jogador alvo'); respE(e, (o: any) => o.a === 'alvo' && o.jog === 1); resolveTudo(e, ou(buscaN(e, FO), sim));
  ok(exilio(e, 1).includes(HG) && exilio(e, 1).includes(GB), 'os dois atacantes exilados'); ok(noCampo(e, 1).includes('Llanowar Elves'), 'a criatura que não atacou fica'); igual(noCampo(e, 1).filter(n => n === FO).length - t0, 2, 'duas Forests (uma por atacante)');
  ok(todos(e, 1, FO).filter((o: any) => o.virada).length >= 2, 'entraram viradas'); ok(cemit(e).includes(SW2)); igual(vida(e, 0), 40, 'ninguém me atingiu');
});
prova('Settle the Wreckage', 'a busca é opcional ("pode"): recusando, o oponente fica sem terreno novo; e com menos básicas no grimório que atacantes, pega as que tem', () => {
  const e = ataqueDele({ campo: [...terrenos(2, 0, PL), ...terrenos(2, 0, WA), [1, HG], [1, GB]], mao: [[0, SW2]] }, [HG, GB]); basicasNoGrim(e, 1, [FO, FO]); const t0 = noCampo(e, 1).length;
  conj(e, SW2); respE(e, (o: any) => o.a === 'alvo' && o.jog === 1); resolveTudo(e, ou(nao, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1)); ok(exilio(e, 1).includes(HG) && exilio(e, 1).includes(GB)); igual(noCampo(e, 1).length - t0, -2, 'perdeu os dois atacantes e não ganhou terreno');
  const f = ataqueDele({ campo: [...terrenos(2, 0, PL), ...terrenos(2, 0, WA), [1, HG], [1, GB]], mao: [[0, SW2]] }, [HG, GB]); basicasNoGrim(f, 1, [FO]); const u0 = noCampo(f, 1).filter(n => n === FO).length; conj(f, SW2); respE(f, (o: any) => o.a === 'alvo' && o.jog === 1); resolveTudo(f, ou(buscaN(f, FO), sim)); igual(noCampo(f, 1).filter(n => n === FO).length - u0, 1, 'só havia uma básica');
});
prova('Settle the Wreckage', 'só terra BÁSICA pode ser buscada (Temple of the False God no grimório não é oferecido) e só atacantes do jogador ALVO: mirando em mim mesmo nada do oponente é exilado', () => {
  const e = ataqueDele({ campo: [...terrenos(2, 0, PL), ...terrenos(2, 0, WA), [1, HG]], mao: [[0, SW2]] }, [HG]); e.por(1, 'Temple of the False God', { zona: 'grimorio' }); e.por(1, FO, { zona: 'grimorio' });
  conj(e, SW2); respE(e, (o: any) => o.a === 'alvo' && o.jog === 1); let nomes: string[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') { nomes = p.ops.filter((o: any) => o.a === 'buscar').map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.a === 'buscar'); } return sim(p); }); ok(!nomes.includes('Temple of the False God'), 'o Temple não é básico: ' + nomes);
  const f = ataqueDele({ campo: [...terrenos(2, 0, PL), ...terrenos(2, 0, WA), [1, HG]], mao: [[0, SW2]] }, [HG]); conj(f, SW2); respE(f, (o: any) => o.a === 'alvo' && o.jog === 0); resolveTudo(f, sim); ok(noCampo(f, 1).includes(HG), 'mirei em mim: o Gigante atacante dele não foi exilado'); ok(!exilio(f, 1).includes(HG));
});
prova('Settle the Wreckage', 'custa {2}{W}{W} (sem {W}{W} não é oferecida) e é instantâneo', () => {
  const e = cena({ campo: [[0, PL], ...terrenos(3, 0, WA)], mao: [[0, SW2]] }); ok(!podeConjurar(e, SW2), 'só um {W}'); const f = cena({ campo: terrenos(2, 0, PL).concat(terrenos(2, 0, WA)), mao: [[0, SW2]] }); ok(M.temTipo(f, f.objs[f.jogs[0].zonas.mao[0]], 'Instant')); ok(podeConjurar(f, SW2), 'com {W}{W}{2}');
});
reprovada('Settle the Wreckage', 'o JOGADOR ALVO é quem decide se busca ("that player may search"): a pergunta "pode buscar?" vai para ele', 'a pergunta talvez (pode buscar) é feita a quem conjurou (j0), não ao jogador alvo (j1) — só a escolha da carta (buscar) vai ao alvo', () => {
  const e = ataqueDele({ campo: [...terrenos(2, 0, PL), ...terrenos(2, 0, WA), [1, HG]], mao: [[0, SW2]] }, [HG]); conj(e, SW2); respE(e, (o: any) => o.a === 'alvo' && o.jog === 1); let quem = -1; resolveTudo(e, (p: any) => { if (p.tipo === 'talvez' && quem < 0) quem = p.j; return sim(p); }); igual(quem, 1, 'quem decide se busca');
});

// ───────── Thalisse, Reverent Medium: {3}{W}{B} 3/4 lendária; no início de CADA passo final, crio X Espíritos 1/1 brancos com voar, X = fichas que EU criei neste turno.
const TH = 'Thalisse, Reverent Medium';
const doFinal = (e: any) => { andaAte(e, 'final'); if (!e.perg) M.avancar(e); resolveTudo(e); };
prova('Thalisse, Reverent Medium', '3/4 lendária; no meu passo final, com duas fichas criadas neste turno (Krenko, Mob Boss ataca → Goblins), crio dois Espíritos 1/1 brancos com voar', () => {
  const e = cena({ campo: [[0, TH], [0, 'Krenko, Mob Boss']] }); const t = objN(e, 0, TH); igual(pt(e, t), [3, 4]); M.avancar(e); const k = objN(e, 0, 'Krenko, Mob Boss'); k.doente = false;
  M.avancar(e); ativa(e, 'Krenko, Mob Boss'); resolveTudo(e); const gob = fichas(e).length; ok(gob >= 1, 'Krenko criou Goblins: ' + gob); doFinal(e);
  const esp = fichas(e).filter((o: any) => o.n.includes('Spirit')); igual(esp.length, gob, 'um Espírito por ficha criada'); ok(esp.every((o: any) => kw(e, o, 'voar') && pt(e, o).join() === '1,1'), 'Espíritos 1/1 com voar');
});
prova('Thalisse, Reverent Medium', 'sem ficha criada no turno: X = 0, nenhum Espírito; os Espíritos criados no próprio passo final não contam (nada de cascata no mesmo turno)', () => {
  const e = cena({ campo: [[0, TH]] }); doFinal(e); igual(fichas(e).length, 0, 'X = 0');
  const f = cena({ campo: [[0, TH], [0, 'Krenko, Mob Boss']] }); objN(f, 0, 'Krenko, Mob Boss').doente = false; M.avancar(f); ativa(f, 'Krenko, Mob Boss'); resolveTudo(f); const n = fichas(f).length; doFinal(f); igual(fichas(f).length, 2 * n, 'só uma rodada: n Goblins + n Espíritos');
});
prova('Thalisse, Reverent Medium', 'também no passo final do OPONENTE o gatilho olha as fichas que EU criei naquele turno (nenhuma: X = 0)', () => {
  const e = cena({ campo: [[0, TH], [1, 'Krenko, Mob Boss']], passo: 'final' }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); doFinal(e); igual(fichas(e, 0).length, 0, 'nenhum Espírito: não criei ficha no turno dele');
});

// ───────── Venat, Heart of Hydaelyn // Hydaelyn, the Mothercrystal: {1}{W}{W} 3/3 lendária; conjuro mágica lendária: compro uma carta (uma vez por turno); {7},{T}: exilo permanente não-terreno alvo e transformo (só como feitiço). Hydaelyn 4/4 indestrutível; no início do combate no meu turno, +1/+1 em OUTRA criatura alvo minha, que fica indestrutível até meu próximo turno; se for lendária, compro.
const VE = 'Venat, Heart of Hydaelyn', HY = 'Hydaelyn, the Mothercrystal', KR = 'Krenko, Mob Boss';
const nomeFace = (e: any, o: any) => M.dadoDe(e, o).n;
prova('Venat, Heart of Hydaelyn', '3/3 lendária; conjurar uma mágica lendária (Krenko) compra uma carta; não lendária (Hill Giant) não compra', () => {
  const e = cena({ campo: [[0, VE], ...terrenos(8, 0, MT)], mao: [[0, KR], [0, HG], A] }); igual(pt(e, objN(e, 0, VE)), [3, 3]); ok(M.temTipo(e, objN(e, 0, VE), 'Creature')); const g0 = grim(e);
  joga(e, KR); igual(grim(e), g0 - 1, 'lendária: comprou'); joga(e, HG); igual(grim(e), g0 - 1, 'não lendária: nada');
});
prova('Venat, Heart of Hydaelyn', 'só UMA compra por turno: duas mágicas lendárias (Krenko e Heroes\' Podium) no mesmo turno compram só uma carta', () => {
  const e = cena({ campo: [[0, VE], ...terrenos(4, 0, MT), ...terrenos(5, 0, WA)], mao: [[0, KR], [0, "Heroes' Podium"], A] }); const g0 = grim(e); joga(e, KR); igual(grim(e), g0 - 1); joga(e, "Heroes' Podium"); igual(grim(e), g0 - 1, 'a segunda lendária no mesmo turno não compra');
});
prova('Venat, Heart of Hydaelyn', 'a mágica lendária que o OPONENTE conjura não me faz comprar ("whenever you cast")', () => {
  const e = cena({ campo: [[0, VE], ...terrenos(4, 1, MT)], mao: [[1, KR], [0, LB]], passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); const g0 = grim(e, 0); e.perg = null; M.avancar(e); conj(e, KR); resolveTudo(e);
  ok(noCampo(e, 1).includes(KR), 'o oponente conjurou Krenko'); igual(grim(e, 0), g0, 'eu não comprei');
});
prova('Venat, Heart of Hydaelyn', '{7},{T}: exila permanente não-terreno alvo e Venat vira Hydaelyn 4/4 indestrutível; terreno não é alvo; precisa de 7 manas e de não estar enjoada', () => {
  const e = cena({ campo: [[0, VE, { obj: { doente: false } }], ...terrenos(7, 0, WA), [1, SA], [1, MT]] }); M.avancar(e); ativa(e, VE); ok(e.perg.tipo === 'alvo'); ok(!e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === MT), 'terreno não é alvo'); resolveTudo(e, alvoN(e, SA));
  ok(exilio(e, 1).includes(SA), 'exilou o Serra Angel'); const h = e.objs[e.campo.find((i: number) => nomeFace(e, e.objs[i]) === HY)!]; ok(h, 'virou Hydaelyn'); igual(pt(e, h), [4, 4]); ok(kw(e, h, 'indestrutivel'), 'indestrutível'); ok(M.temTipo(e, h, 'Creature'));
  const f = cena({ campo: [[0, VE, { obj: { doente: false } }], ...terrenos(6, 0, WA), [1, SA]] }); ok(!podeAtivar(f, VE), 'só 6 manas');
  const g = cena({ campo: [[0, VE, { obj: { doente: true } }], ...terrenos(7, 0, WA), [1, SA]] }); ok(!podeAtivar(g, VE), 'enjoada: o custo tem {T}');
});
prova('Venat, Heart of Hydaelyn', 'pode exilar uma permanente MINHA também (qualquer não-terreno), e "só como feitiço": no turno do oponente a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, VE, { obj: { doente: false } }], ...terrenos(7, 0, WA), [0, GB]] }); M.avancar(e); ativa(e, VE); resolveTudo(e, alvoN(e, GB, 0)); ok(exilio(e, 0).includes(GB), 'meu Urso exilado');
  const f = cena({ campo: [[0, VE, { obj: { doente: false } }], ...terrenos(7, 0, WA), [0, MT], [1, SA]], mao: [[0, LB]], passo: 'final' }); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); f.perg = null; M.avancar(f); for (let g = 0; g < 10 && f.perg && f.perg.j !== 0; g++) M.responder(f, Math.max(0, f.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')));
  igual(f.turno.ativo, 1, 'turno dele'); ok(f.perg && !f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === VE), 'só como feitiço');
});
prova('Venat, Heart of Hydaelyn', 'Hydaelyn: no início do meu combate +1/+1 em OUTRA criatura minha e indestrutível até meu próximo turno; se a criatura é lendária (Krenko) também compro uma carta', () => {
  const e = cena({ campo: [[0, VE, { obj: { doente: false } }], ...terrenos(7, 0, WA), [0, GB], [1, SA]] }); M.avancar(e); ativa(e, VE); resolveTudo(e, alvoN(e, SA)); const g0 = grim(e);
  andaAte(e, 'inicioCombate'); M.avancar(e); resolveTudo(e, alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [3, 3], '+1/+1 no Urso'); ok(kw(e, objN(e, 0, GB), 'indestrutivel'), 'indestrutível'); igual(grim(e), g0, 'Urso não é lendário: não comprei');
  const f = cena({ campo: [[0, VE, { obj: { doente: false } }], ...terrenos(7, 0, WA), [0, KR], [1, SA]] }); M.avancar(f); ativa(f, VE); resolveTudo(f, alvoN(f, SA)); const h0 = grim(f);
  andaAte(f, 'inicioCombate'); M.avancar(f); resolveTudo(f, alvoN(f, KR)); igual(pt(f, objN(f, 0, KR)), [4, 4], 'Krenko 3/3 + marcador'); igual(grim(f), h0 - 1, 'lendária: comprei uma carta');
});
prova('Venat, Heart of Hydaelyn', 'a indestrutibilidade dura até o MEU próximo turno (continua no turno do oponente, some quando o meu recomeça)', () => {
  const e = cena({ campo: [[0, VE, { obj: { doente: false } }], ...terrenos(7, 0, WA), [0, GB], [1, SA]] }); M.avancar(e); ativa(e, VE); resolveTudo(e, alvoN(e, SA)); andaAte(e, 'inicioCombate'); M.avancar(e); resolveTudo(e, alvoN(e, GB)); ok(kw(e, objN(e, 0, GB), 'indestrutivel'));
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); ok(kw(e, objN(e, 0, GB), 'indestrutivel'), 'ainda indestrutível'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno de novo'); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'), 'acabou');
});

// ───────── Heroes' Podium: {5} artefato lendário; cada criatura lendária minha tem +1/+1 para cada OUTRA criatura lendária minha; {X},{T}: olho as X de cima, posso revelar uma criatura lendária e pô-la na mão, o resto vai ao fundo em ordem aleatória.
const HP = "Heroes' Podium", CHU = 'Chulane, Teller of Tales';
prova("Heroes' Podium", 'cada lendária minha ganha +1/+1 por OUTRA lendária minha: duas lendárias +1 cada; três lendárias +2 cada; uma sozinha nada', () => {
  const base = cena({ campo: [[0, KR], [0, TH], [0, CHU]] }); const b = (n: string) => pt(base, objN(base, 0, n)); const mais = (e: any, n: string, d: number) => igual(pt(e, objN(e, 0, n)), [b(n)[0] + d, b(n)[1] + d], n + ' +' + d);
  const um = cena({ campo: [[0, HP], [0, KR]] }); igual(pt(um, objN(um, 0, KR)), b(KR), 'uma só: sem bônus');
  const dois = cena({ campo: [[0, HP], [0, KR], [0, TH]] }); mais(dois, KR, 1); mais(dois, TH, 1);
  const tres = cena({ campo: [[0, HP], [0, KR], [0, TH], [0, CHU]] }); mais(tres, KR, 2); mais(tres, TH, 2); mais(tres, CHU, 2);
});
prova("Heroes' Podium", 'criatura não lendária não ganha nem conta; lendária do OPONENTE não conta nem é beneficiada; o próprio Podium (lendário, mas artefato) não conta', () => {
  const base = cena({ campo: [[0, KR], [0, GB], [1, TH]] }); const e = cena({ campo: [[0, HP], [0, KR], [0, GB], [1, TH]] });
  igual(pt(e, objN(e, 0, KR)), pt(base, objN(base, 0, KR)), 'Krenko sozinho (o Podium e a lendária do oponente não contam)'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso não ganha'); igual(pt(e, objN(e, 1, TH)), pt(base, objN(base, 1, TH)), 'a do oponente não ganha');
  const f = cena({ campo: [[0, HP], [0, KR], [0, TH], [0, GB]] }); igual(pt(f, objN(f, 0, GB)), [2, 2], 'Urso continua 2/2 com duas lendárias');
});
prova("Heroes' Podium", '{X},{T} com X = 3: olha as 3 cartas de cima, só criatura LENDÁRIA é oferecida (Hill Giant e Skysovereign, lendário mas Veículo, não); Krenko vai para a mão e as outras duas ao fundo', () => {
  const e = cena({ campo: [[0, HP], ...terrenos(3, 0, WA)], mao: [A] }); for (const n of [HG, SS, KR, GB]) topo(e, n); const g0 = grim(e); M.avancar(e); ativa(e, HP);
  let ofertas: string[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.v === 3); if (p.tipo === 'cavar') { ofertas = p.ops.filter((o: any) => o.a === 'cavar').map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.a === 'cavar' && e.objs[o.id].n === KR); } return -1; });
  igual(ofertas, [KR], 'só a criatura lendária (olhou GB, KR e SS: o Hill Giant era a 4ª)'); ok(naZona(e, 0, 'mao').includes(KR), 'Krenko na mão'); igual(grim(e), g0 - 1); igual(naZona(e, 0, 'grimorio').slice(0, 2).sort(), [GB, SS].sort(), 'as duas restantes foram ao fundo'); ok(objN(e, 0, HP).virada, 'virou');
});
prova("Heroes' Podium", 'X pequeno olha poucas cartas (X = 1 vê só a de cima, sem lendária); X = 0 não olha nada; posso não pegar; sem a mana do X não dá para um X maior', () => {
  const e = cena({ campo: [[0, HP], ...terrenos(3, 0, WA)], mao: [A] }); for (const n of [KR, GB]) topo(e, n); const g0 = grim(e); M.avancar(e); ativa(e, HP); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : -1); ok(!naZona(e, 0, 'mao').includes(KR), 'Krenko era a 2ª: não vista'); igual(grim(e), g0, 'a carta vista voltou ao fundo');
  const f = cena({ campo: [[0, HP], ...terrenos(3, 0, WA)], mao: [A] }); topo(f, KR); M.avancar(f); ativa(f, HP); resolveTudo(f, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1); ok(!naZona(f, 0, 'mao').includes(KR), 'recusei a lendária');
  const g = cena({ campo: [[0, HP], ...terrenos(2, 0, WA)], mao: [A] }); M.avancar(g); ativa(g, HP); ok(g.perg.tipo === 'x' && !g.perg.ops.some((o: any) => o.v > 2), 'X máximo é o número de manas (2)');
});

// ───────── Guardian Augmenter: {2}{G} 2/2, lampejo; criaturas comandantes minhas têm +2/+2; comandantes meus têm antimagia (hexproof).
const GA = 'Guardian Augmenter';
const comCmd = (cfg: any = {}) => cena({ cmd: [GB], campo: [[0, GA], ...terrenos(2, 0, FO)], ...cfg });
prova('Guardian Augmenter', '2/2 com lampejo: pode ser conjurada no turno do oponente', () => {
  const e = turnoDele({ campo: terrenos(3, 0, FO), mao: [[0, GA], [0, HG]] }); const of = (n: string) => e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); ok(of(GA), 'lampejo'); ok(!of(HG), 'Hill Giant não tem lampejo (e não há {R})'); conj(e, GA); resolveTudo(e); ok(noCampo(e, 0).includes(GA)); igual(pt(e, objN(e, 0, GA)), [2, 2], 'ela não é comandante: sem bônus'); ok(kw(e, objN(e, 0, GA), 'lampejo'));
});
prova('Guardian Augmenter', 'minha criatura comandante ganha +2/+2 (Urso comandante 4/4); criatura que não é comandante e o comandante do OPONENTE não ganham', () => {
  const e = comCmd({ campo: [[0, GA], ...terrenos(2, 0, FO), [0, HG]] }); e.perg = null; M.avancar(e); conj(e, GB); resolveTudo(e); const c = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === GB && o.ctrl === 0); ok(c, 'comandante em campo'); igual(pt(e, c), [4, 4], 'Urso comandante 2/2 + 2/+2'); igual(pt(e, objN(e, 0, HG)), [3, 3], 'Gigante comum sem bônus');
  const f = cena({ cmd: [undefined, GB], campo: [[0, GA]], mao: [A] }); f.perg = null; const o = f.jogs[1].zonas.comando?.map((i: number) => f.objs[i])[0] || Object.values(f.objs as any).find((x: any) => x.n === GB && x.cmd); ok(o); M.mover(f, (o as any).id, 'campo'); igual(pt(f, f.objs[(o as any).id]), [2, 2], 'comandante do oponente não ganha');
});
prova('Guardian Augmenter', 'comandantes meus têm antimagia: o oponente não consegue mirar no Urso comandante (mas na Hill Giant comum sim) e eu mesmo posso', () => {
  const e = cena({ cmd: [GB], campo: [[0, GA], [0, HG], [0, MT], [1, MT]], mao: [A] }); e.por(1, LB, { zona: 'mao' });
  const c = Object.values(e.objs as any).find((x: any) => x.n === GB && x.cmd) as any; M.mover(e, c.id, 'campo'); ok(kw(e, e.objs[c.id], 'antimagia'), 'comandante com antimagia'); ok(!kw(e, objN(e, 0, HG), 'antimagia'), 'Gigante sem');
  e.turno.ativo = 1; e.perg = null; M.avancar(e); conj(e, LB); const alvos = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].id); ok(alvos.includes(objN(e, 0, HG).id), 'Gigante é alvo válido'); ok(!alvos.includes(c.id), 'o comandante com antimagia não');
});
prova('Guardian Augmenter', 'só vale enquanto ela está em campo: sem a Augmenter o comandante volta a 2/2 e sem antimagia', () => {
  const e = cena({ cmd: [GB], campo: [[0, GA]], mao: [A] }); const c = Object.values(e.objs as any).find((x: any) => x.n === GB && x.cmd) as any; M.mover(e, c.id, 'campo'); igual(pt(e, e.objs[c.id]), [4, 4]);
  e.perg = null; M.mover(e, objN(e, 0, GA).id, 'cemiterio'); igual(pt(e, e.objs[c.id]), [2, 2], 'perdeu o bônus'); ok(!kw(e, e.objs[c.id], 'antimagia'), 'perdeu antimagia');
});
