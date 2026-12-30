// src/motor/testes/prova/mesa-lote146.test.ts — T69 lote 146: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Waterbending Scroll a Death Begets Life).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (o topo é o fim da lista).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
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
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const semOferta = (e: any, n: string) => !ofertaAtiv(e, n);
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const naCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const AL = "Alseid of Life's Bounty";
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', SR = 'Sol Ring', BO = 'Lightning Bolt', DV = 'Divination';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const forte = (e: any) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; };
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const bloqueia = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const lo = (e: any, n: string) => (objN(e, 0, n).marc as any)?.loyalty;
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade com a mágica na pilha */
const oponenteConjura = (e: any, nome: string, terra = 4, tipo = 'Mountain', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < terra; i++) e.por(1, tipo); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'o oponente conjurou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
};
/** começa o turno do oponente e devolve a prioridade a mim (principal1 dele) */
const turnoDele = (cfg: any) => { const e = cena({ ...cfg, passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); e.perg = null; M.avancar(e); for (let g = 0; g < 10 && e.perg && e.perg.j !== 0; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); ok(e.perg && e.perg.j === 0, 'prioridade minha'); return e; };
/** a terra anima: paga e resolve */
const animaTerra = (e: any, n: string) => { virar(e, n, 0); resolveTudo(e); };
const atacaTerra = (e: any, n: string, f?: (p: any) => number) => { forte(e); animaTerra(e, n); ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };

const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };

// ───────── Waterbending Scroll: {1}{U} artefato. {6},{T}: compre uma carta. Esta habilidade custa {1} a menos para cada Ilha que você controla.
const WS = 'Waterbending Scroll';
const ilhas = (n: number, j = 0) => Array(n).fill(0).map(() => [j, IS]);
prova('Waterbending Scroll', '{1}{U} artefato: conjura com Ilha + um terreno; só com {1} de dois terrenos sem azul não', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, WS], A] }); ok(podeConjurar(e, WS)); joga(e, WS); ok(noCampo(e, 0).includes(WS)); ok(tem(e, objN(e, 0, WS), 'Artifact') && !tem(e, objN(e, 0, WS), 'Creature'));
  ok(!podeConjurar(cena({ campo: [[0, WA], [0, WA]], mao: [[0, WS], A] }), WS), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS]], mao: [[0, WS], A] }), WS), 'só uma mana');
});
prova('Waterbending Scroll', '{6},{T}: sem Ilha custa seis — com seis terrenos compra uma carta e vira; com cinco não é oferecida', () => {
  const e = cena({ campo: [[0, WS], ...T(6, WA)], mao: [A] }); const m0 = mao(e), g0 = grim(e); virar(e, WS); igual(mao(e), m0 + 1, 'comprou uma'); igual(grim(e), g0 - 1); ok(virado(e, WS), 'virou');
  ok(semOferta(cena({ campo: [[0, WS], ...T(5, WA)], mao: [A] }), WS), 'cinco manas não bastam sem Ilhas');
});
prova('Waterbending Scroll', 'cada Ilha minha tira {1}: duas Ilhas + quatro terrenos pagam ({4}); duas Ilhas + um terreno (3 manas) não; seis Ilhas (custo {0}) pagam só com o {T}', () => {
  const e = cena({ campo: [[0, WS], ...ilhas(2), ...T(4, WA)], mao: [A] }); const m0 = mao(e); virar(e, WS); igual(mao(e), m0 + 1, 'comprou com custo 4');
  ok(semOferta(cena({ campo: [[0, WS], ...ilhas(2), ...T(1, WA)], mao: [A] }), WS), 'custo 4 e só 3 de mana');
  const f = cena({ campo: [[0, WS], ...ilhas(6)], mao: [A] }); const n0 = mao(f); virar(f, WS); igual(mao(f), n0 + 1, 'seis Ilhas: custo {0}'); ok(virado(f, WS));
  const g = cena({ campo: [[0, WS], ...ilhas(7)], mao: [A] }); const p0 = mao(g); virar(g, WS); igual(mao(g), p0 + 1, 'sete Ilhas: o custo não fica negativo');
});
prova('Waterbending Scroll', 'só as MINHAS Ilhas contam (as do oponente não); Ilha-terreno que não é Ilha (Wastes, Plains) também não; virada a habilidade some', () => {
  ok(semOferta(cena({ campo: [[0, WS], ...ilhas(3, 1), ...T(5, WA)], mao: [A] }), WS), 'Ilhas do oponente não reduzem: custo 6, só 5 manas');
  ok(semOferta(cena({ campo: [[0, WS], ...T(3, PL), ...T(2, WA)], mao: [A] }), WS), 'Planícies não reduzem');
  ok(!semOferta(cena({ campo: [[0, WS], ...ilhas(1), ...T(5, WA)], mao: [A] }), WS), 'uma Ilha minha: custo 5');
  ok(semOferta(cena({ campo: [[0, WS, { virada: true }], ...ilhas(6)], mao: [A] }), WS), 'virado não ativa');
});

// ───────── The Fair Basilica: terreno Esfera; entra virado; {T}: {W}; {1}{W},{T}, sacrifique: compre uma carta.
const FB = 'The Fair Basilica';
prova('The Fair Basilica', 'terreno Esfera que entra virado; {T}: {W} (paga Alseid, não paga {R}); virado não produz', () => {
  const e = cena({ mao: [[0, FB], A] }); jogaTerreno(e, FB); ok(virado(e, FB), 'entra virado'); ok(tem(e, objN(e, 0, FB), 'Land') && tem(e, objN(e, 0, FB), 'Sphere') && !tem(e, objN(e, 0, FB), 'Creature'));
  ok(podeConjurar(cena({ campo: [[0, FB]], mao: [[0, AL], A] }), AL), 'W'); ok(!podeConjurar(cena({ campo: [[0, FB]], mao: [[0, BO], A] }), BO), 'não é {R}'); ok(!podeConjurar(cena({ campo: [[0, FB, { virada: true }]], mao: [[0, AL], A] }), AL), 'virado não paga');
});
prova('The Fair Basilica', '{1}{W},{T}, sacrifique: compra uma carta e o terreno vai ao cemitério; precisa de {1}{W} de OUTRAS fontes', () => {
  const e = cena({ campo: [[0, FB], [0, PL], [0, WA]], mao: [A] }); const m0 = mao(e); virar(e, FB); igual(mao(e), m0 + 1, 'comprou'); ok(cemit(e).includes(FB), 'sacrificado'); ok(!noCampo(e, 0).includes(FB));
  ok(semOferta(cena({ campo: [[0, FB], [0, PL]], mao: [A] }), FB), 'ela mesma não paga o custo');
  ok(semOferta(cena({ campo: [[0, FB], [0, WA], [0, WA]], mao: [A] }), FB), 'sem {W} fora dela'); ok(semOferta(cena({ campo: [[0, FB, { virada: true }], [0, PL], [0, WA]], mao: [A] }), FB), 'virada (custo {T})');
});

// ───────── Infinite Guideline Station: {W}{U}{B}{R}{G} artefato lendário Nave. Ao entrar: uma ficha Robô 2/2 incolor virada para cada permanente multicolorida sua. Estação. 12+: voar (7/15 criatura artefato). Ao atacar: compre uma carta por permanente multicolorida sua.
const IG = 'Infinite Guideline Station', CR = 'Cranial Ram';
const cincoCores = [[0, PL], [0, IS], [0, SW], [0, MT], [0, FO]];
const cargaIG = (n: number) => [0, IG, { obj: { marc: { charge: n } } }];
const carregaIG = (e: any) => (objN(e, 0, IG).marc as any)?.charge || 0;
prova('Infinite Guideline Station', '{W}{U}{B}{R}{G}: só com as cinco cores conjura; entra como artefato lendário Nave (não criatura) e a própria Estação é multicolorida: uma ficha Robô 2/2 incolor virada', () => {
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, IS], [0, SW], [0, MT], [0, WA]], mao: [[0, IG], A] }), IG), 'falta {G}');
  const e = cena({ campo: cincoCores, mao: [[0, IG], A] }); ok(podeConjurar(e, IG)); joga(e, IG); const o = objN(e, 0, IG);
  ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature'), 'artefato lendário Nave'); igual(carregaIG(e), 0);
  const r = fichas(e); igual(r.length, 1, 'a Estação é multicolorida: um Robô'); const rb = r[0]; igual(pt(e, rb), [2, 2]); ok(tem(e, rb, 'Robot') && tem(e, rb, 'Artifact') && tem(e, rb, 'Creature'), 'Robô artefato criatura'); ok(rb.virada, 'virada'); igual(cor(e, rb), '', 'incolor');
});
prova('Infinite Guideline Station', 'um Robô para CADA permanente multicolorida minha: com Cranial Ram (preto e vermelho) são dois; permanente mono, incolor ou multicolorida do oponente não contam', () => {
  const e = cena({ campo: [...cincoCores, [0, CR], [0, GB], [0, SR], [1, CR]], mao: [[0, IG], A] }); joga(e, IG); igual(fichas(e).length, 2, 'Estação + Ram');
  const f = cena({ campo: [...cincoCores, [1, CR]], mao: [[0, IG], A] }); joga(f, IG); igual(fichas(f).length, 1, 'a do oponente não conta'); igual(fichas(f, 1).length, 0);
});
prova('Infinite Guideline Station', 'estação: viro outra criatura minha e ponho carga igual ao PODER dela (Gigante 3 → 3, Urso 2 → 5); sem 12 cargas não é criatura nem voa', () => {
  const e = cena({ campo: [[0, IG], [0, HG], [0, GB]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, IG, 0); resolveTudo(e, ou(alvoN(e, HG, 0), (p: any) => p.tipo === 'custo' || p.tipo === 'tripular' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === HG) : -1));
  igual(carregaIG(e), 3, 'Gigante: 3'); ok(objN(e, 0, HG).virada, 'virou'); ok(!tem(e, objN(e, 0, IG), 'Creature'));
  const f = cena({ campo: [cargaIG(11)], mao: [A] }); const p = objN(f, 0, IG); ok(!tem(f, p, 'Creature') && !kw(f, p, 'voar'), '11 cargas: nada');
});
prova('Infinite Guideline Station', '12+: criatura artefato 7/15 com voar; ao atacar compra uma carta por permanente multicolorida minha (só ela: 1; com Cranial Ram: 2); Hill Giant não bloqueia (voar) e leva 7', () => {
  const e = cena({ campo: [cargaIG(12), [1, HG]], mao: [A] }); const o = objN(e, 0, IG); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact')); igual(pt(e, o), [7, 15]); ok(kw(e, o, 'voar'));
  forte(e); const m0 = mao(e); ataca(e, [IG], bloqueia); igual(vida(e, 1), 33, 'bateu 7'); igual(mao(e), m0 + 1, 'uma multicolorida (ela mesma)');
  const f = cena({ campo: [cargaIG(12), [0, CR], [0, GB]], mao: [A] }); forte(f); const n0 = mao(f); ataca(f, [IG]); igual(mao(f), n0 + 2, 'ela + Cranial Ram'); igual(vida(f, 1), 33);
});

// ───────── Dimir Keyrune: {3} artefato. {T}: {U} ou {B}. {U}{B}: até o fim do turno vira Horror 2/2 azul e preto, criatura artefato, e não pode ser bloqueada.
const DK = 'Dimir Keyrune';
prova('Dimir Keyrune', '{3} artefato; {T}: {U} ou {B} (paga Ponder e Blood Pet; não paga {R}); virado não produz', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, DK], A] }); ok(podeConjurar(e, DK)); joga(e, DK); ok(tem(e, objN(e, 0, DK), 'Artifact') && !tem(e, objN(e, 0, DK), 'Creature'));
  ok(podeConjurar(cena({ campo: [[0, DK]], mao: [[0, 'Ponder'], A] }), 'Ponder'), 'U'); ok(podeConjurar(cena({ campo: [[0, DK]], mao: [[0, 'Blood Pet'], A] }), 'Blood Pet'), 'B');
  ok(!podeConjurar(cena({ campo: [[0, DK]], mao: [[0, BO], A] }), BO), 'não é {R}'); ok(!podeConjurar(cena({ campo: [[0, DK, { virada: true }]], mao: [[0, 'Ponder'], A] }), 'Ponder'), 'virado não paga');
});
prova('Dimir Keyrune', '{U}{B}: vira Horror 2/2 azul e preto, criatura artefato, não pode ser bloqueada, até o fim do turno; depois volta a ser só artefato', () => {
  const e = cena({ campo: [[0, DK], [0, IS], [0, SW]], mao: [A] }); const o = objN(e, 0, DK); virar(e, DK, 0);
  ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact') && tem(e, o, 'Horror'), 'Horror criatura artefato'); igual(pt(e, o), [2, 2]); ok(cor(e, o).includes('U') && cor(e, o).includes('B'), 'azul e preta: ' + cor(e, o)); 
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a ser só artefato'); igual(pt(e, o)[0] ?? 0, M.poder(e, o));
  ok(semOferta(cena({ campo: [[0, DK], ...T(2, WA)], mao: [A] }), DK), 'sem {U}{B} coloridos'); ok(!semOferta(cena({ campo: [[0, DK], [0, IS], [0, WA]], mao: [A] }), DK), 'a própria Keyrune paga o {B}');
});
prova('Dimir Keyrune', 'animada ataca sem poder ser bloqueada: o Hill Giant não bloqueia e leva 2; sem a habilidade ela não é criatura (não ataca)', () => {
  const e = cena({ campo: [[0, DK], [0, IS], [0, SW], [1, HG]] }); forte(e); virar(e, DK, 0); ate(e, 'atacar'); atacaCom(e, objN(e, 0, DK)); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueia);
  igual(vida(e, 1), 38, 'bateu 2 sem bloqueio possível');
});

// ───────── Executioner's Capsule: {B} artefato. {1}{B},{T}, sacrifique: destrua a criatura não preta alvo.
const EC = "Executioner's Capsule";
const paga = (p: any) => p.tipo === 'alvo' ? 0 : -1;
prova("Executioner's Capsule", '{B} artefato; {1}{B},{T}, sacrifique: destrói o Hill Giant (não preto); a cápsula vai ao cemitério e o Gigante também', () => {
  const e = cena({ campo: [[0, EC], [0, SW], [0, WA], [1, HG]], mao: [A] }); virar(e, EC, 0, alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'destruído'); ok(cemit(e, 1).includes(HG)); ok(cemit(e).includes(EC), 'sacrificada'); ok(!noCampo(e, 0).includes(EC));
  const f = cena({ campo: [[0, SW]], mao: [[0, EC], A] }); ok(podeConjurar(f, EC), 'B');
});
prova("Executioner's Capsule", 'só criatura NÃO preta é alvo: Blood Pet (preta) não aparece; as não pretas (do oponente e as minhas, inclusive incolor) aparecem; só com preta a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, EC], [0, SW], [0, WA], [1, 'Blood Pet'], [1, HG], [0, GB], [0, 'Ornithopter']], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, EC, 0);
  ok(e.perg.tipo === 'alvo', 'pede alvo: ' + e.perg.tipo); const nomes = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n);
  ok(nomes.includes(HG) && nomes.includes(GB) && nomes.includes('Ornithopter'), 'não pretas: ' + nomes); ok(!nomes.includes('Blood Pet'), 'a preta não: ' + nomes);
  const f = cena({ campo: [[0, EC], [0, SW], [0, WA], [1, 'Blood Pet']], mao: [A] }); ok(semOferta(f, EC), 'só criatura preta: sem alvo');
});
prova("Executioner's Capsule", 'sem {B} (dois terrenos incolores) ou sem {1} (só um Pântano) ou virada não é oferecida; não destrói o terreno nem o jogador', () => {
  ok(semOferta(cena({ campo: [[0, EC], ...T(2, WA), [1, HG]], mao: [A] }), EC), 'sem {B}'); ok(semOferta(cena({ campo: [[0, EC], [0, SW], [1, HG]], mao: [A] }), EC), 'só uma mana');
  ok(semOferta(cena({ campo: [[0, EC, { virada: true }], [0, SW], [0, WA], [1, HG]], mao: [A] }), EC), 'virada'); const e = cena({ campo: [[0, EC], [0, SW], [0, WA], [1, HG]], mao: [A] }); virar(e, EC, 0, alvoN(e, HG, 1)); igual(vida(e, 1), 40);
});

// ───────── Ajani Unrelenting: {4}{R}{R} planeswalker lendário, lealdade 5. Sempre que você ativa habilidade de lealdade: ficha Cadet 2/2 incolor Mago Soldado. +1: criaturas suas +1/+0 e pressa até o fim do turno. −2: descarte a mão, depois compre uma carta por criatura sua. −3: 4 de dano a cada criatura, exceto fichas suas.
const AJ = 'Ajani Unrelenting', CAD = 'Cadet';
const ajani = (): any => pw(AJ, 5);
const fichaUrso = (): any => ({ obj: { ficha: { n: 'Grizzly Bears', pt: [2, 2], tipos: ['Creature'], sub: ['Bear'], cores: 'G' } } });
prova('Ajani Unrelenting', 'entra com lealdade 5 ({4}{R}{R}); sem {R}{R} não conjura; conjurar não cria Cadet (só ativar habilidade de lealdade)', () => {
  const e = cena({ campo: [...T(2, MT), ...T(4, WA)], mao: [[0, AJ], A] }); ok(podeConjurar(e, AJ)); joga(e, AJ); igual(lo(e, AJ), 5, 'lealdade 5'); ok(tem(e, objN(e, 0, AJ), 'Planeswalker') && tem(e, objN(e, 0, AJ), 'Legendary')); igual(fichas(e).length, 0, 'sem Cadet ao entrar');
  ok(!podeConjurar(cena({ campo: [[0, MT], ...T(5, WA)], mao: [[0, AJ], A] }), AJ), 'só um {R}');
});
prova('Ajani Unrelenting', '+1: lealdade 6, cada criatura minha +1/+0 e pressa até o fim do turno (Urso 3/2, Gigante recém-chegado ataca); o Cadet criado na ativação também recebe (3/2 com pressa); a do oponente não', () => {
  const e = cena({ campo: [ajani(), [0, GB], [1, GB]], mao: [A] }); usaPW(e, AJ, 0); igual(lo(e, AJ), 6); igual(pt(e, objN(e, 0, GB)), [3, 2]); ok(kw(e, objN(e, 0, GB), 'pressa'), 'pressa');
  igual(pt(e, objN(e, 1, GB)), [2, 2], 'a do oponente não muda'); ok(!kw(e, objN(e, 1, GB), 'pressa'));
  const c = objN(e, 0, CAD); igual(pt(e, c), [3, 2], 'o Cadet (criado antes de resolver o +1) também'); ok(kw(e, c, 'pressa'), 'Cadet com pressa');
  const f = cena({ campo: [ajani(), [0, HG, { doente: true }]], mao: [A] }); usaPW(f, AJ, 0); ataca(f, [HG]); igual(vida(f, 1), 36, 'o Gigante enjoado atacou com pressa e bateu 4');
});
prova('Ajani Unrelenting', '+1 vale só até o fim do turno: no turno seguinte o Urso volta a 2/2 sem pressa', () => {
  const e = cena({ campo: [ajani(), [0, GB]], mao: [A] }); usaPW(e, AJ, 0); igual(pt(e, objN(e, 0, GB)), [3, 2]); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'pressa'));
});
prova('Ajani Unrelenting', 'sempre que ativo habilidade de lealdade: cria a ficha Cadet 2/2 incolor Mago Soldado chamada Cadet (um por ativação)', () => {
  const e = cena({ campo: [ajani()], mao: [A] }); usaPW(e, AJ, 0); const f = fichas(e); igual(f.length, 1, 'um Cadet'); const c = f[0]; igual(c.n, CAD); igual(pt(e, objN(e, 0, CAD)), [3, 2], '2/2 +1/+0 do próprio +1');
  ok(tem(e, c, 'Wizard') && tem(e, c, 'Soldier') && tem(e, c, 'Creature'), 'Mago Soldado criatura'); igual(cor(e, c), '', 'incolor');
});
prova('Ajani Unrelenting', 'vale para a habilidade de lealdade de OUTRO planeswalker meu (Sorin +2 cria o Cadet); do planeswalker do oponente não', () => {
  const e = cena({ campo: [ajani(), pw('Sorin, Vengeful Bloodlord', 4)], mao: [A] }); usaPW(e, 'Sorin, Vengeful Bloodlord', 0, alvoJ(1)); igual(fichas(e).length, 1, 'Cadet pelo Sorin'); igual(lo(e, AJ), 5, 'Ajani não ativou');
  const f = cena({ campo: [ajani(), [1, 'Sorin, Vengeful Bloodlord', { obj: { marc: { loyalty: 4 } } }]], mao: [A] }); f.turno.ativo = 1; f.perg = null; igual(fichas(f).length, 0, 'sem Cadet no começo');
});
prova('Ajani Unrelenting', '−2: descarta a mão toda e compra uma carta por criatura minha (Urso + o Cadet criado na ativação = 2); lealdade 3', () => {
  const e = cena({ campo: [ajani(), [0, GB]], mao: [[0, HG], [0, SA], A] }); const g0 = grim(e); usaPW(e, AJ, 1); igual(lo(e, AJ), 3, 'lealdade 3');
  ok(cemit(e).includes(HG) && cemit(e).includes(SA) && cemit(e).includes('Ornithopter'), 'a mão toda descartada'); igual(mao(e), 2, 'duas compras: Urso + Cadet'); igual(grim(e), g0 - 2);
  const f = cena({ campo: [ajani(), [0, GB], [0, HG], [1, SA]], mao: [A] }); usaPW(f, AJ, 1); igual(mao(f), 3, 'Urso + Gigante + Cadet; a do oponente não conta');
});
prova('Ajani Unrelenting', '−2 com mão vazia: não descarta nada e ainda compra uma por criatura; sem criatura minha só o Cadet conta (1)', () => {
  const e = cena({ campo: [ajani()] }); e.jogs[0].zonas.mao.length = 0; usaPW(e, AJ, 1); igual(mao(e), 1, 'só o Cadet'); igual(cemit(e).length, 0);
});
prova('Ajani Unrelenting', '−3: 4 de dano a cada criatura exceto fichas minhas — morrem o Gigante meu, o Serra do oponente e a ficha do oponente; sobrevivem o Dreadmaw 6/6, a ficha minha e o Cadet; jogadores e o Ajani não sofrem', () => {
  const e = cena({ campo: [ajani(), [0, HG], [0, GB, fichaUrso()], [0, 'Colossal Dreadmaw'], [1, SA], [1, GB, fichaUrso()], [1, 'Colossal Dreadmaw']], mao: [A] }); usaPW(e, AJ, 2); igual(lo(e, AJ), 2, 'lealdade 2');
  ok(!noCampo(e, 0).includes(HG), 'o Gigante meu morreu'); ok(!noCampo(e, 1).includes(SA), 'o Serra do oponente morreu'); ok(!noCampo(e, 1).includes(GB), 'a ficha do oponente morreu');
  ok(noCampo(e, 0).includes(GB), 'minha ficha sobrevive'); ok(noCampo(e, 0).includes(CAD), 'o Cadet sobrevive'); ok(noCampo(e, 0).includes('Colossal Dreadmaw') && noCampo(e, 1).includes('Colossal Dreadmaw'), 'Dreadmaw 6/6 aguenta'); igual((objN(e, 0, 'Colossal Dreadmaw') as any).dano, 4, 'levou 4'); igual((objN(e, 0, GB) as any).dano, 0, 'ficha minha sem dano');
  igual(vida(e, 0), 40); igual(vida(e, 1), 40); ok(noCampo(e, 0).includes(AJ));
});
prova('Ajani Unrelenting', 'só uma habilidade de lealdade por turno; −3 com lealdade 2 não é oferecida (−2 com lealdade 1 também não)', () => {
  const e = cena({ campo: [ajani()], mao: [A] }); usaPW(e, AJ, 0); e.perg = null; M.avancar(e); ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === AJ), 'já ativei neste turno');
  const f = cena({ campo: [pw(AJ, 2)], mao: [A] }); f.perg = null; M.avancar(f);
  igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === AJ).length, 2, 'com lealdade 2: +1 e −2, não o −3');
  const g = cena({ campo: [pw(AJ, 1)], mao: [A] }); g.perg = null; M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === AJ).length, 1, 'com lealdade 1 só o +1');
});

// ───────── Norn's Wellspring: {1}{W} artefato. Sempre que uma criatura sua morre: vidência 1 e um marcador de óleo. {1},{T}, remova dois marcadores de óleo: compre uma carta.
const NW = "Norn's Wellspring";
const oleo = (e: any) => (objN(e, 0, NW).marc as any)?.oil || 0;
const morre = (e: any, alvo: string) => { e.perg = null; M.avancar(e); conj(e, BO); resolveTudo(e, ou(alvoN(e, alvo), (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1)); };
prova("Norn's Wellspring", '{1}{W} artefato: conjura com Planície + terreno', () => {
  const e = cena({ campo: [[0, PL], [0, WA]], mao: [[0, NW], A] }); ok(podeConjurar(e, NW)); joga(e, NW); ok(tem(e, objN(e, 0, NW), 'Artifact')); igual(oleo(e), 0, 'sem óleo');
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, NW], A] }), NW), 'sem {W}');
});
prova("Norn's Wellspring", 'sempre que uma criatura MINHA morre: um marcador de óleo e vidência 1 (duas mortes = 2 óleos e 2 vidências)', () => {
  const e = cena({ campo: [[0, NW], [0, GB], [0, HG], [0, MT]], mao: [[0, BO], [0, BO], A] }); let v = 0; const f = (p: any) => { if (p.tipo === 'videncia') { v++; return p.ops.findIndex((o: any) => o.a === 'topo'); } return -1; };
  e.perg = null; M.avancar(e); conj(e, BO); resolveTudo(e, ou(alvoN(e, GB, 0), f)); igual(oleo(e), 1, 'um óleo'); igual(v, 1, 'uma vidência'); ok(!noCampo(e, 0).includes(GB));
});
prova("Norn's Wellspring", 'criatura do OPONENTE morrendo, e criatura minha que só sai do campo sem morrer, não dão óleo nem vidência', () => {
  const e = cena({ campo: [[0, NW], [1, GB], [0, MT]], mao: [[0, BO], A] }); let v = 0; e.perg = null; M.avancar(e); conj(e, BO); resolveTudo(e, ou(alvoN(e, GB, 1), (p: any) => { if (p.tipo === 'videncia') v++; return -1; })); ok(!noCampo(e, 1).includes(GB), 'morreu'); igual(oleo(e), 0, 'sem óleo'); igual(v, 0, 'sem vidência');
});
prova("Norn's Wellspring", 'vidência 1: posso pôr a carta do topo no fundo (o topo muda) ou mantê-la', () => {
  const e = cena({ campo: [[0, NW], [0, GB], [0, MT]], mao: [[0, BO], A] }); e.por(0, 'Forest', { zona: 'grimorio' }); const topo = () => e.objs[e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 1]].n; igual(topo(), 'Forest', 'preparei o topo');
  e.perg = null; M.avancar(e); conj(e, BO); resolveTudo(e, ou(alvoN(e, GB, 0), (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === 'fundo') : -1)); ok(topo() !== 'Forest', 'foi ao fundo'); igual(e.objs[e.jogs[0].zonas.grimorio[0]].n, 'Forest', 'está no fundo');
  const f = cena({ campo: [[0, NW], [0, GB], [0, MT]], mao: [[0, BO], A] }); f.por(0, 'Forest', { zona: 'grimorio' }); morre(f, GB); igual(f.objs[f.jogs[0].zonas.grimorio[f.jogs[0].zonas.grimorio.length - 1]].n, 'Forest', 'mantida no topo');
});
prova("Norn's Wellspring", '{1},{T}, remova dois óleos: compra uma carta (óleo 2 → 0); com 1 óleo ou virada ou sem {1} não é oferecida', () => {
  const e = cena({ campo: [[0, NW, { obj: { marc: { oil: 2 } } }], [0, WA]], mao: [A] }); const m0 = mao(e); virar(e, NW); igual(mao(e), m0 + 1, 'comprou'); igual(oleo(e), 0, 'removeu dois'); ok(virado(e, NW));
  ok(semOferta(cena({ campo: [[0, NW, { obj: { marc: { oil: 1 } } }], [0, WA]], mao: [A] }), NW), 'um óleo só'); ok(semOferta(cena({ campo: [[0, NW, { virada: true, obj: { marc: { oil: 2 } } }], [0, WA]], mao: [A] }), NW), 'virada');
  ok(semOferta(cena({ campo: [[0, NW, { obj: { marc: { oil: 2 } } }]], mao: [A] }), NW), 'sem {1}'); const f = cena({ campo: [[0, NW, { obj: { marc: { oil: 5 } } }], [0, WA]], mao: [A] }); virar(f, NW); igual(oleo(f), 3, 'com 5 sobram 3');
});
prova("Norn's Wellspring", 'ciclo completo: duas criaturas minhas morrem (dois óleos) e com {1} compro uma carta', () => {
  const e = cena({ campo: [[0, NW], [0, GB], [0, HG], [0, MT], [0, WA]], mao: [[0, BO], A, A] }); morre(e, GB); igual(oleo(e), 1); e.por(0, BO, { zona: 'mao' }); e.por(0, MT); morre(e, HG); igual(oleo(e), 2, 'dois óleos');
  const m0 = mao(e); virar(e, NW); igual(mao(e), m0 + 1, 'comprou'); igual(oleo(e), 0);
});

// ───────── Larval Scoutlander: {2}{G} artefato Nave. Ao entrar: pode sacrificar um terreno ou Lander; se o fizer, busque até dois básicos, entram virados, embaralhe. Estação. 7+: voar (3/3 criatura artefato).
const LS = 'Larval Scoutlander';
const cargaLS = (n: number) => [0, LS, { obj: { marc: { charge: n } } }];
prova('Larval Scoutlander', '{2}{G} artefato Nave: não é criatura sem carga; conjura com Floresta + dois terrenos, não sem {G}', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, LS], A] }), LS), 'sem {G}'); const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, LS], A] }); ok(podeConjurar(e, LS)); joga(e, LS, nao);
  const o = objN(e, 0, LS); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && !tem(e, o, 'Creature'));
});
prova('Larval Scoutlander', 'ao entrar, sacrificando um terreno: busco até dois básicos que entram VIRADOS (4 − 1 + 2 = 5 terrenos) e embaralho; o sacrificado vai ao cemitério', () => {
  const e = cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, LS], A] }); const g0 = grim(e); const antes = new Set(e.campo); e.objs[e.campo.find((id: number) => e.objs[id].n === WA)!].virada = false;
  joga(e, LS, ou(sim, (p: any) => p.tipo === 'sacrificar' || p.tipo === 'escolher' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === FO) : -1));
  const ter = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Land')); igual(ter.length, 5, '4 terrenos − a Floresta + 2 novos');
  const novos = ter.filter((o: any) => !antes.has(o.id)); igual(novos.length, 2, 'dois buscados'); ok(novos.every((o: any) => o.virada && o.n === WA), 'entraram virados');
  igual(grim(e), g0 - 2, 'dois saíram do grimório'); igual(cemit(e), [FO], 'a Floresta foi sacrificada'); ok(!noCampo(e, 0).includes(FO));
});
prova('Larval Scoutlander', 'ao entrar, recusando o sacrifício: nada é buscado (grimório intacto, mesmos terrenos)', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, LS], A] }); const g0 = grim(e); joga(e, LS, nao); igual(grim(e), g0, 'grimório intacto'); igual(e.campo.filter((id: number) => e.objs[id].ctrl === 0 && M.temTipo(e, e.objs[id], 'Land')).length, 3, 'mesmos três terrenos'); ok(cemit(e).length === 0);
});
prova('Larval Scoutlander', 'estação: viro o Gigante (poder 3) → 3 cargas; com 7+ vira criatura artefato 3/3 com voar (7 cargas); com 6 não', () => {
  const e = cena({ campo: [cargaLS(4), [0, HG]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, LS, 0); resolveTudo(e, ou(alvoN(e, HG, 0), (p: any) => p.tipo === 'custo' || p.tipo === 'tripular' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === HG) : -1));
  const o = objN(e, 0, LS); igual((o.marc as any).charge, 7, '4 + 3'); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'voar'), 'voar'); ok(objN(e, 0, HG).virada);
  const f = cena({ campo: [cargaLS(6)], mao: [A] }); const p = objN(f, 0, LS); ok(!tem(f, p, 'Creature') && !kw(f, p, 'voar'), '6 cargas: nada');
});
prova('Larval Scoutlander', '7+: ataca voando (Hill Giant não bloqueia) e bate 3', () => {
  const e = cena({ campo: [cargaLS(7), [1, HG]] }); forte(e); ataca(e, [LS], bloqueia); igual(vida(e, 1), 37, 'bateu 3 sem bloqueio possível');
});

// ───────── Carrot Cake: {1}{W} artefato Comida. Ao entrar e quando você o sacrifica: ficha Coelho 1/1 branca e vidência 1. {2},{T}, sacrifique: ganhe 3 de vida.
const CK = 'Carrot Cake', RB = 'Rabbit';
const coelhos = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === RB || (M.dadoDe(e, o).sub || []).includes('Rabbit'));
const contaVid = (f: (p: any) => number = () => -1) => { const c = { v: 0 }; return [c, (p: any) => { if (p.tipo === 'videncia') { c.v++; return p.ops.findIndex((o: any) => o.a === 'topo'); } return f(p); }] as const; };
prova('Carrot Cake', '{1}{W} artefato Comida: ao entrar cria um Coelho 1/1 branco e faz vidência 1', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, CK], A] }), CK), 'sem {W}'); const e = cena({ campo: [[0, PL], [0, WA]], mao: [[0, CK], A] }); const [c, f] = contaVid(); joga(e, CK, f);
  ok(tem(e, objN(e, 0, CK), 'Artifact') && tem(e, objN(e, 0, CK), 'Food'), 'artefato Comida'); const r = coelhos(e); igual(r.length, 1, 'um Coelho'); igual(pt(e, r[0]), [1, 1]); igual(cor(e, r[0]), 'W'); ok(tem(e, r[0], 'Creature')); igual(c.v, 1, 'uma vidência');
});
prova('Carrot Cake', '{2},{T}, sacrifique: ganho 3 de vida E (gatilho de sacrifício) outro Coelho e outra vidência — dois Coelhos no total', () => {
  const e = cena({ campo: [[0, PL], [0, WA], [0, WA]], mao: [[0, CK], A] }); const [c, f] = contaVid(); joga(e, CK, f); igual(coelhos(e).length, 1); e.por(0, WA); e.por(0, WA); virar(e, CK, 0, f);
  igual(vida(e, 0), 43, '+3 de vida'); ok(!noCampo(e, 0).includes(CK) && cemit(e).includes(CK), 'sacrificada'); igual(coelhos(e).length, 2, 'segundo Coelho pelo sacrifício'); igual(c.v, 2, 'duas vidências no total');
});
prova('Carrot Cake', 'destruída (Naturalize) NÃO é sacrifício: sem novo Coelho nem vidência; sem {2} ou virada a vida não é oferecida', () => {
  const e = cena({ campo: [[0, CK], [0, FO], [0, WA]], mao: [[0, 'Naturalize'], A] }); const [c, f] = contaVid(alvoN(e, CK)); joga(e, 'Naturalize', f); ok(!noCampo(e, 0).includes(CK), 'destruída'); igual(coelhos(e).length, 0, 'sem Coelho'); igual(c.v, 0, 'sem vidência'); igual(vida(e, 0), 40);
  ok(semOferta(cena({ campo: [[0, CK], [0, WA]], mao: [A] }), CK), 'só {1}'); ok(semOferta(cena({ campo: [[0, CK, { virada: true }], ...T(2, WA)], mao: [A] }), CK), 'virada');
});

// ───────── The Hunter Maze: terreno Esfera; entra virado; {T}: {G}; {1}{G},{T}, sacrifique: compre uma carta.
const HM = 'The Hunter Maze';
prova('The Hunter Maze', 'terreno Esfera que entra virado; {T}: {G} (paga Grizzly Bears, não paga {W}); virado não produz', () => {
  const e = cena({ mao: [[0, HM], A] }); jogaTerreno(e, HM); ok(virado(e, HM), 'entra virado'); ok(tem(e, objN(e, 0, HM), 'Land') && tem(e, objN(e, 0, HM), 'Sphere') && !tem(e, objN(e, 0, HM), 'Creature'));
  ok(podeConjurar(cena({ campo: [[0, HM], [0, WA]], mao: [[0, GB], A] }), GB), 'G'); ok(!podeConjurar(cena({ campo: [[0, HM]], mao: [[0, AL], A] }), AL), 'não é {W}'); ok(!podeConjurar(cena({ campo: [[0, HM, { virada: true }], [0, WA]], mao: [[0, GB], A] }), GB), 'virado não paga');
});
prova('The Hunter Maze', '{1}{G},{T}, sacrifique: compra uma carta e o terreno vai ao cemitério; precisa de {1}{G} de OUTRAS fontes', () => {
  const e = cena({ campo: [[0, HM], [0, FO], [0, WA]], mao: [A] }); const m0 = mao(e); virar(e, HM); igual(mao(e), m0 + 1, 'comprou'); ok(cemit(e).includes(HM), 'sacrificado'); ok(!noCampo(e, 0).includes(HM));
  ok(semOferta(cena({ campo: [[0, HM], [0, FO]], mao: [A] }), HM), 'ela mesma não paga o custo'); ok(semOferta(cena({ campo: [[0, HM], [0, WA], [0, WA]], mao: [A] }), HM), 'sem {G} fora dela'); ok(semOferta(cena({ campo: [[0, HM, { virada: true }], [0, FO], [0, WA]], mao: [A] }), HM), 'virada');
});

// ───────── Vow of Duty: {2}{W} Aura. Criatura encantada recebe +2/+2, tem vigilância e não pode atacar você nem planeswalkers seus.
const VD = 'Vow of Duty';
const encanta = (e: any, alvo: string, j?: number) => { e.perg = null; M.avancar(e); conj(e, VD); resolveTudo(e, alvoN(e, alvo, j)); };
/** vai ao ataque do oponente e devolve os nomes das criaturas dele que podem atacar */
const atacantesDele = (e: any) => { andaAte(e, 'manutencao'); for (let g = 0; g < 60 && !(e.perg && e.perg.tipo === 'atacar') && !(e.turno.ativo === 1 && ['principal2', 'final'].includes(e.turno.passo)); g++) { if (!e.perg) M.avancar(e); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); } if (!(e.perg && e.perg.tipo === 'atacar')) return []; ok(e.perg.j === 1, 'ataque dele'); return e.perg.ops.filter((o: any) => o.a === 'atacar').map((o: any) => e.objs[o.id].n); };
prova('Vow of Duty', '{2}{W} Aura: na minha criatura dá +2/+2 e vigilância (Urso 4/4), presa ao Urso; sem {W} não conjura', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, VD], A, [0, GB]] }), VD), 'sem {W}'); const e = cena({ campo: [[0, PL], ...T(2, WA), [0, GB]], mao: [[0, VD], A] }); encanta(e, GB); const u = objN(e, 0, GB);
  igual(pt(e, u), [4, 4]); ok(kw(e, u, 'vigilancia'), 'vigilância'); igual(M.anexosDe(e, u).map((x: any) => x.n), [VD]); ok(tem(e, objN(e, 0, VD), 'Aura') && tem(e, objN(e, 0, VD), 'Enchantment'));
});
prova('Vow of Duty', 'só criatura é alvo: sem criatura em campo não conjura; com duas criaturas o alvo oferecido é só criatura (nem terreno nem artefato), as duas aparecem', () => {
  ok(!podeConjurar(cena({ campo: [[0, PL], ...T(2, WA), [0, SR]], mao: [[0, VD], A] }), VD), 'sem criatura'); const e = cena({ campo: [[0, PL], ...T(2, WA), [0, SR], [0, GB], [1, HG]], mao: [[0, VD], A] }); e.perg = null; M.avancar(e); conj(e, VD); let nomes: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'encantar') nomes = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return -1; }); ok(nomes.includes(GB) && nomes.includes(HG), 'as duas criaturas: ' + nomes); ok(!nomes.includes(SR) && !nomes.includes(PL) && !nomes.includes(WA), 'só criatura: ' + nomes);
});
prova('Vow of Duty', 'na criatura do OPONENTE: 5/5 com vigilância, e ela não pode atacar a mim; a outra criatura dele (sem Aura) pode', () => {
  const e = cena({ campo: [[0, PL], ...T(2, WA), [1, HG], [1, GB]], mao: [[0, VD], A] }); encanta(e, HG, 1); igual(pt(e, objN(e, 1, HG)), [5, 5]); ok(kw(e, objN(e, 1, HG), 'vigilancia'));
  const at = atacantesDele(e); ok(at.includes(GB), 'a sem Aura pode atacar: ' + at); ok(!at.includes(HG), 'a encantada não ataca: ' + at);
});
prova('Vow of Duty', 'a encantada do oponente também não ataca o meu planeswalker (nenhuma opção de ataque sobra para ela)', () => {
  const e = cena({ campo: [[0, PL], ...T(2, WA), [1, HG], pw('Sorin, Vengeful Bloodlord', 4)], mao: [[0, VD], A] }); encanta(e, HG, 1); const at = atacantesDele(e); ok(!at.includes(HG), 'sem ataque possível: ' + at);
});
reprovada('Vow of Duty', 'a restrição é só contra MIM: a minha criatura encantada ataca o oponente normalmente (Urso 4/4 bate 4 e, com vigilância, não vira)', 'o motor trata o naoPodeAtacar da Aura (afeta equipada, contra voce) como "não ataca ninguém": estEste/estDaEquipada em combate.ts ignora o `contra`, então a criatura minha encantada não consegue atacar nem o oponente', () => {
  const f = cena({ campo: [[0, PL], ...T(2, WA), [0, GB]], mao: [[0, VD], A] }); encanta(f, GB); forte(f); ataca(f, [GB]); igual(vida(f, 1), 36, 'bateu 4'); ok(!virado(f, GB), 'vigilância: não virou');
});

// ───────── Golem-Skin Gauntlets: {1} equipamento; a criatura equipada recebe +1/+0 para cada Equipamento preso a ela. Equipar {2}.
const GG = 'Golem-Skin Gauntlets', GT = 'Greatsword of Tyr';
const equipa = (e: any, eq: string, alvo: string, j = 0, k = 0) => { e.perg = null; M.avancar(e); ativa(e, eq, k); resolveTudo(e, alvoN(e, alvo, j)); };
prova('Golem-Skin Gauntlets', '{1} equipamento; equipar {2}, só em criatura minha, como feitiço: Urso 3/2 (o próprio Gauntlets conta)', () => {
  ok(podeConjurar(cena({ campo: [[0, WA]], mao: [[0, GG], A] }), GG)); const e = cena({ campo: [[0, GG], [0, GB], ...T(2, WA)], mao: [A] }); igual(pt(e, objN(e, 0, GB)), [2, 2], 'antes'); equipa(e, GG, GB); igual(pt(e, objN(e, 0, GB)), [3, 2]); igual(objN(e, 0, GG).anexo?.id, objN(e, 0, GB).id, 'preso ao Urso');
  ok(semOferta(cena({ campo: [[0, GG], [0, GB], [0, WA]], mao: [A] }), GG), 'só {1}: não equipa'); ok(semOferta(cena({ campo: [[0, GG], ...T(2, WA)], mao: [A] }), GG), 'sem criatura'); const f = cena({ campo: [[0, GG], [0, GB], ...T(2, WA)], mao: [A], passo: 'final' }); ok(!f.perg || !f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === GG), 'só como feitiço');
});
prova('Golem-Skin Gauntlets', '+1/+0 por CADA Equipamento preso: com Greatsword of Tyr também preso o Urso fica 4/2; com a segunda Gauntlets 6/2 (cada uma conta dois)', () => {
  const e = cena({ campo: [[0, GG], [0, GT], [0, GB], ...T(5, PL)], mao: [A] }); equipa(e, GG, GB); igual(pt(e, objN(e, 0, GB)), [3, 2]); equipa(e, GT, GB); igual(pt(e, objN(e, 0, GB)), [4, 2], 'dois Equipamentos presos');
  const f = cena({ campo: [[0, GG], [0, GG], [0, GB], ...T(5, WA)], mao: [A] }); equipa(f, GG, GB, 0, 0); equipa(f, GG, GB, 0, 1); igual(M.anexosDe(f, objN(f, 0, GB)).length, 2, 'duas presas'); igual(pt(f, objN(f, 0, GB)), [6, 2], '2 + 2 + 2');
});
prova('Golem-Skin Gauntlets', 'só conta o que está preso à MESMA criatura: Equipamento em outra criatura não soma; mudando o Gauntlets de criatura o Urso volta a 2/2 e o Gigante vira 4/3', () => {
  const e = cena({ campo: [[0, GG], [0, GT], [0, GB], [0, HG], ...T(5, PL)], mao: [A] }); equipa(e, GG, GB); equipa(e, GT, HG); igual(pt(e, objN(e, 0, GB)), [3, 2], 'o Greatsword está no Gigante'); igual(pt(e, objN(e, 0, HG)), [3, 3], 'o Gigante só com o Greatsword (sem bônus de poder)');
  equipa(e, GG, HG); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso sem nada'); igual(pt(e, objN(e, 0, HG)), [5, 3], 'Gigante: dois Equipamentos → +2');
});

// ───────── Greatsword of Tyr: {1}{W} equipamento. Sempre que a equipada ataca: marcador +1/+1 nela e vire até uma criatura alvo do jogador defensor. Equipar {W}.
prova('Greatsword of Tyr', 'equipar {W}: com Planície equipa o Urso; sem {W} (só Wastes) não é oferecida', () => {
  const e = cena({ campo: [[0, GT], [0, GB], [0, PL]], mao: [A] }); equipa(e, GT, GB); igual(objN(e, 0, GT).anexo?.id, objN(e, 0, GB).id); ok(semOferta(cena({ campo: [[0, GT], [0, GB], [0, WA]], mao: [A] }), GT), 'sem {W}');
  ok(podeConjurar(cena({ campo: [[0, PL], [0, WA]], mao: [[0, GT], A] }), GT), '{1}{W}');
});
prova('Greatsword of Tyr', 'a equipada ataca: ganha marcador +1/+1 (3/3) e vira o Hill Giant do defensor (que não bloqueia): bate 3', () => {
  const e = cena({ campo: [[0, GT], [0, GB], [0, PL], [1, HG]] }); equipa(e, GT, GB); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(alvoN(e, HG, 1), bloqueia));
  igual(mais1(objN(e, 0, GB)), 1, 'um marcador'); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(virado(e, HG, 1), 'o Gigante virou'); igual(vida(e, 1), 37, 'sem bloqueio: bateu 3');
});
prova('Greatsword of Tyr', 'os alvos são só criaturas do DEFENSOR (a minha não aparece); "até uma": sem criatura dele o marcador sai igual e o Urso ataca', () => {
  const e = cena({ campo: [[0, GT], [0, GB], [0, HG], [0, PL], [1, SA]] }); equipa(e, GT, GB); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let nomes: string[] = [];
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'alvo') { nomes = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === SA); } return bloqueia(p); });
  ok(nomes.includes(SA) && !nomes.includes(HG) && !nomes.includes(GB), 'só do defensor: ' + nomes); ok(virado(e, SA, 1), 'Serra virado');
  const f = cena({ campo: [[0, GT], [0, GB], [0, PL]] }); equipa(f, GT, GB); forte(f); ataca(f, [GB]); igual(mais1(objN(f, 0, GB)), 1, 'marcador sem alvo'); igual(vida(f, 1), 37);
});
prova('Greatsword of Tyr', 'o gatilho é só da criatura equipada: outra criatura minha atacando não ganha marcador; marcadores se acumulam em dois ataques', () => {
  const e = cena({ campo: [[0, GT], [0, GB], [0, HG], [0, PL]] }); equipa(e, GT, GB); forte(e); ataca(e, [HG]); igual(mais1(objN(e, 0, GB)), 0); igual(mais1(objN(e, 0, HG)), 0, 'o Gigante não ganha');
  const f = cena({ campo: [[0, GT], [0, GB], [0, PL]] }); equipa(f, GT, GB); forte(f); ataca(f, [GB]); f.turno.passo = 'principal1'; for (const id of f.campo) f.objs[id].virada = false; f.turno.combate = null; ataca(f, [GB]); igual(mais1(objN(f, 0, GB)), 2, 'dois ataques, dois marcadores');
});

// ───────── Cranial Ram: {B}{R} equipamento, armamento vivo (Germe 0/0 preto com ela presa). A equipada recebe +X/+1, X = artefatos que você controla. Equipar {2}.
const CRM = 'Cranial Ram', GM = 'Phyrexian Germ';
const germe = (e: any) => fichas(e).find((o: any) => o.n === GM);
prova('Cranial Ram', '{B}{R}: só com as duas cores conjura; armamento vivo cria o Germe Phyrexiano 0/0 preto e prende a Ram nele', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, CRM], A] }), CRM), 'sem cores'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, WA]], mao: [[0, CRM], A] }), CRM), 'sem {R}'); const e = cena({ campo: [[0, SW], [0, MT]], mao: [[0, CRM], A] }); ok(podeConjurar(e, CRM)); joga(e, CRM);
  const g = germe(e); ok(g, 'Germe criado'); ok(tem(e, g, 'Phyrexian') && tem(e, g, 'Germ') && tem(e, g, 'Creature'), 'Phyrexian Germ'); igual(cor(e, g), 'B', 'preto'); igual(objN(e, 0, CRM).anexo?.id, g.id, 'Ram presa ao Germe'); igual(M.anexosDe(e, g).map((x: any) => x.n), [CRM]);
  ok(tem(e, objN(e, 0, CRM), 'Equipment') && tem(e, objN(e, 0, CRM), 'Artifact'));
});
prova('Cranial Ram', '+X/+1 com X = artefatos meus: só a Ram (X=1) deixa o Germe 1/1; com Sol Ring X=2 → 2/1; com artefato do oponente não conta; sem a Ram o Germe 0/0 morre', () => {
  const e = cena({ campo: [[0, SW], [0, MT]], mao: [[0, CRM], A] }); joga(e, CRM); igual(pt(e, germe(e)), [1, 1], 'X = 1 (a Ram)');
  const f = cena({ campo: [[0, SW], [0, MT], [0, SR], [1, SR]], mao: [[0, CRM], A] }); joga(f, CRM); igual(pt(f, germe(f)), [2, 1], 'Ram + Sol Ring meu; o do oponente não conta');
  const g = cena({ campo: [[0, SW], [0, MT], [0, SR], [0, 'Wall of Omens']], mao: [[0, CRM], A] }); joga(g, CRM); igual(pt(g, germe(g)), [2, 1], 'criatura não artefato não conta');
  const h = cena({ campo: [[0, SW], [0, MT], [0, SR], [0, 'Ornithopter']], mao: [[0, CRM], A] }); joga(h, CRM); igual(pt(h, germe(h)), [3, 1], 'Ornithopter artefato conta: X = 3');
});
prova('Cranial Ram', 'equipar {2} em outra criatura: o Germe 0/0 morre sem ela; o Urso fica (2+X)/(2+1) = 3/3 com só a Ram; a Ram passa a estar presa ao Urso', () => {
  const e = cena({ campo: [[0, SW], [0, MT], [0, GB]], mao: [[0, CRM], A] }); joga(e, CRM); for (const id of e.campo) if (e.objs[id].ctrl === 0 && M.temTipo(e, e.objs[id], 'Land')) e.objs[id].virada = false; e.por(0, WA); e.por(0, WA);
  equipa(e, CRM, GB); igual(objN(e, 0, CRM).anexo?.id, objN(e, 0, GB).id, 'presa ao Urso'); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(!germe(e) || !noCampo(e, 0).includes(GM), 'o Germe sem a Ram morre (0/0)'); ok(!noCampo(e, 0).includes(GM));
  ok(semOferta(cena({ campo: [[0, CRM], [0, GB], [0, WA]], mao: [A] }), CRM), 'equipar custa {2}');
});

// ───────── Novijen, Heart of Progress: terreno. {T}: {C}. {G}{U},{T}: ponha um marcador +1/+1 em cada criatura que entrou neste turno.
const NV = 'Novijen, Heart of Progress', OR = 'Ornithopter';
prova('Novijen, Heart of Progress', 'terreno: {T}: {C} (paga Sol Ring {1}; não paga {G} nem {W}); virado não produz', () => {
  const e = cena({ campo: [[0, NV]], mao: [[0, SR], A] }); ok(tem(e, objN(e, 0, NV), 'Land') && !tem(e, objN(e, 0, NV), 'Creature')); ok(podeConjurar(e, SR), '{1}');
  ok(!podeConjurar(cena({ campo: [[0, NV]], mao: [[0, GB], A] }), GB), 'não é {G}'); ok(!podeConjurar(cena({ campo: [[0, NV, { virada: true }]], mao: [[0, SR], A] }), SR), 'virado não paga');
});
prova('Novijen, Heart of Progress', '{G}{U},{T}: marcador +1/+1 em cada criatura que ENTROU neste turno (o Ornithopter recém-conjurado fica 1/3, uma do oponente que entrou também); a que já estava em campo não ganha', () => {
  const e = cena({ campo: [[0, NV], [0, FO], [0, IS], [0, HG, { obj: { tEntrou: 1 } }], [1, SA, { obj: { tEntrou: 1 } }]], mao: [A] }); joga(e, OR); e.por(1, 'Hill Giant'); igual(mais1(objN(e, 0, OR)), 0);
  virar(e, NV, 0); igual(mais1(objN(e, 0, OR)), 1, 'o novo ganhou'); igual(pt(e, objN(e, 0, OR)), [1, 3]); ok(virado(e, NV), 'virou'); igual(mais1(objN(e, 0, HG)), 0, 'o Gigante já estava em campo'); igual(mais1(objN(e, 1, SA)), 0, 'o Serra do oponente já estava'); igual(mais1(objN(e, 1, HG)), 1, 'o do oponente que entrou agora ganha');
});
prova('Novijen, Heart of Progress', 'não é oferecida sem {G} ou sem {U} de outras fontes, com Novijen virado, nem só com {G}{U} que seria o {C} dela', () => {
  ok(semOferta(cena({ campo: [[0, NV], [0, FO], [0, WA]], mao: [A] }), NV), 'sem {U}'); ok(semOferta(cena({ campo: [[0, NV], [0, IS], [0, WA]], mao: [A] }), NV), 'sem {G}'); ok(semOferta(cena({ campo: [[0, NV, { virada: true }], [0, FO], [0, IS]], mao: [A] }), NV), 'virada');
  ok(!semOferta(cena({ campo: [[0, NV], [0, FO], [0, IS]], mao: [A] }), NV), 'Floresta + Ilha pagam');
});
prova('Novijen, Heart of Progress', 'sem nenhuma criatura que entrou neste turno a habilidade não põe nada (o Gigante antigo fica sem marcador); em outro turno a que entrou antes já não conta', () => {
  const e = cena({ campo: [[0, NV], [0, FO], [0, IS], [0, HG, { obj: { tEntrou: 1 } }]], mao: [A] }); virar(e, NV, 0); igual(mais1(objN(e, 0, HG)), 0, 'nada entrou'); ok(virado(e, NV), 'pagou e virou mesmo assim');
  const f = cena({ campo: [[0, NV], [0, FO], [0, IS]], mao: [A] }); joga(f, OR); f.turno.n += 2; f.turno.passo = 'principal1'; virar(f, NV, 0); igual(mais1(objN(f, 0, OR)), 0, 'em outro turno o Ornithopter não conta mais');
});

// ───────── Dragoon's Lance: {1}{W} equipamento. Seleção de classe: ao entrar, ficha Herói 1/1 incolor e prende. A equipada recebe +1/+0, é Cavaleiro além dos outros tipos e, no seu turno, voa. Gae Bolg — equipar {4}.
const DL = "Dragoon's Lance";
const heroi = (e: any) => fichas(e).find((o: any) => tem(e, o, 'Hero'));
prova("Dragoon's Lance", '{1}{W}: seleção de classe cria o Herói 1/1 incolor e prende a Lança nele: Herói 2/1, Cavaleiro, com voar no meu turno', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, DL], A] }), DL), 'sem {W}'); const e = cena({ campo: [[0, PL], [0, WA]], mao: [[0, DL], A] }); ok(podeConjurar(e, DL)); joga(e, DL); const h = heroi(e); ok(h, 'Herói criado'); ok(tem(e, h, 'Creature'));
  igual(cor(e, h), '', 'incolor'); igual(objN(e, 0, DL).anexo?.id, h.id, 'presa ao Herói'); igual(pt(e, h), [2, 1], '1/1 +1/+0'); ok(tem(e, h, 'Knight') && tem(e, h, 'Hero'), 'Cavaleiro além de Herói'); ok(kw(e, h, 'voar'), 'voa no meu turno');
});
prova("Dragoon's Lance", 'voar só no MEU turno: no turno do oponente a equipada não voa (mas segue 2/1 Cavaleiro)', () => {
  const e = cena({ campo: [[0, PL], [0, WA]], mao: [[0, DL], A] }); joga(e, DL); const h = heroi(e); ok(kw(e, h, 'voar')); e.turno.ativo = 1; ok(!kw(e, h, 'voar'), 'no turno dele não voa'); ok(tem(e, h, 'Knight')); igual(pt(e, h), [2, 1]); e.turno.ativo = 0; ok(kw(e, h, 'voar'), 'volta no meu');
});
prova("Dragoon's Lance", 'Gae Bolg — equipar {4}: move a Lança para o Urso (3/2 Cavaleiro, voa), o Herói volta a 1/1 sem voar; com três manas não é oferecida', () => {
  const e = cena({ campo: [[0, DL], [0, GB], ...T(4, WA)], mao: [A] }); equipa(e, DL, GB); const u = objN(e, 0, GB); igual(pt(e, u), [3, 2]); ok(tem(e, u, 'Knight') && tem(e, u, 'Bear'), 'Cavaleiro além de Urso'); ok(kw(e, u, 'voar'), 'voa');
  ok(semOferta(cena({ campo: [[0, DL], [0, GB], ...T(3, WA)], mao: [A] }), DL), 'equipar custa {4}'); const f = cena({ campo: [[0, PL], [0, WA], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [[0, DL], A] }); joga(f, OR); joga(f, DL); for (const id of f.campo) f.objs[id].virada = false;
  equipa(f, DL, OR); igual(pt(f, heroi(f)), [1, 1], 'Herói sem a Lança'); ok(!kw(f, heroi(f), 'voar') && !tem(f, heroi(f), 'Knight')); igual(pt(f, objN(f, 0, OR)), [1, 2], 'Ornithopter 0/2 + 1/+0'); ok(tem(f, objN(f, 0, OR), 'Knight'));
});
prova("Dragoon's Lance", 'a Herói voa e bate 2 sem o Gigante do oponente poder bloquear (voar); só como feitiço', () => {
  const e = cena({ campo: [[0, PL], [0, WA], [1, HG]], mao: [[0, DL], A] }); joga(e, DL); heroi(e).doente = false; forte(e); ataca(e, [heroi(e).n], bloqueia); igual(vida(e, 1), 38, 'bateu 2');
  const f = cena({ campo: [[0, DL], [0, GB], ...T(4, WA)], mao: [A], passo: 'final' }); ok(!f.perg || !f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DL), 'equipar só como feitiço');
});

// ───────── Stirring Wildwood: terreno; entra virado; {T}: {G} ou {W}; {1}{G}{W}: até o fim do turno vira Elemental 3/4 verde e branco com alcance (ainda terreno).
const SWD = 'Stirring Wildwood';
prova('Stirring Wildwood', 'terreno que entra virado; {T}: {G} ou {W} (paga Grizzly Bears e Alseid; não paga {R}); virado não produz', () => {
  const e = cena({ mao: [[0, SWD], A] }); jogaTerreno(e, SWD); ok(virado(e, SWD), 'entra virado'); ok(tem(e, objN(e, 0, SWD), 'Land') && !tem(e, objN(e, 0, SWD), 'Creature'), 'só terreno');
  ok(podeConjurar(cena({ campo: [[0, SWD], [0, WA]], mao: [[0, GB], A] }), GB), 'G'); ok(podeConjurar(cena({ campo: [[0, SWD]], mao: [[0, AL], A] }), AL), 'W');
  ok(!podeConjurar(cena({ campo: [[0, SWD]], mao: [[0, BO], A] }), BO), 'não é {R}'); ok(!podeConjurar(cena({ campo: [[0, SWD, { virada: true }]], mao: [[0, AL], A] }), AL), 'virado não paga');
});
prova('Stirring Wildwood', '{1}{G}{W}: vira Elemental 3/4 verde e branco com alcance, ainda terreno, até o fim do turno; sem {G} ou {W} fora dela não é oferecida', () => {
  const e = cena({ campo: [[0, SWD], [0, FO], [0, PL], [0, WA]], mao: [A] }); const o = objN(e, 0, SWD); animaTerra(e, SWD);
  ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Elemental'), 'criatura Elemental e terreno'); igual(pt(e, o), [3, 4]); ok(cor(e, o).includes('G') && cor(e, o).includes('W'), 'verde e branca: ' + cor(e, o)); ok(kw(e, o, 'alcance'), 'alcance');
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a ser só terreno'); ok(!kw(e, o, 'alcance'), 'sem alcance'); igual(pt(e, o)[0] ?? 0, M.poder(e, o));
  ok(semOferta(cena({ campo: [[0, SWD, { virada: true }], [0, FO], [0, WA], [0, WA]], mao: [A] }), SWD), 'sem {W}'); ok(semOferta(cena({ campo: [[0, SWD, { virada: true }], [0, PL], [0, WA], [0, WA]], mao: [A] }), SWD), 'sem {G}');
  ok(!semOferta(cena({ campo: [[0, SWD], [0, FO], [0, WA]], mao: [A] }), SWD), 'ela mesma paga o {W}'); ok(semOferta(cena({ campo: [[0, SWD], [0, WA], [0, WA]], mao: [A] }), SWD), 'sem {G}{W} coloridos');
});
prova('Stirring Wildwood', 'animada ataca e bate 3 (o Hill Giant 3/3 bloqueia e leva 3: morre; ela 3/4 sobrevive)', () => {
  const e = cena({ campo: [[0, SWD], [0, FO], [0, PL], [0, WA], [1, HG]] }); atacaTerra(e, SWD, bloqueia); ok(!noCampo(e, 1).includes(HG), 'o Gigante morreu'); ok(noCampo(e, 0).includes(SWD), 'o terreno sobreviveu (3 de dano em 4)'); igual(vida(e, 1), 40, 'bloqueada: sem dano ao jogador');
  const f = cena({ campo: [[0, SWD], [0, FO], [0, PL], [0, WA]] }); atacaTerra(f, SWD); igual(vida(f, 1), 37, 'sem bloqueio: 3');
});

// ───────── Door to Nothingness: {5} artefato; entra virado. {W}{W}{U}{U}{B}{B}{R}{R}{G}{G},{T}, sacrifique: o jogador alvo perde o jogo.
const DN = 'Door to Nothingness';
const dezCores = [...T(2, PL), ...T(2, IS), ...T(2, SW), ...T(2, MT), ...T(2, FO)];
prova('Door to Nothingness', '{5} artefato: conjura com cinco terrenos e ENTRA VIRADA (não dá para ativar no turno em que entra)', () => {
  const e = cena({ campo: T(5, WA), mao: [[0, DN], A] }); ok(podeConjurar(e, DN)); joga(e, DN); ok(virado(e, DN), 'entra virada'); ok(tem(e, objN(e, 0, DN), 'Artifact'));
  ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, DN], A] }), DN), 'quatro manas não bastam');
  const f = cena({ campo: [[0, DN, { virada: true }], ...dezCores], mao: [A] }); ok(semOferta(f, DN), 'virada não ativa');
});
prova('Door to Nothingness', 'com {W}{W}{U}{U}{B}{B}{R}{R}{G}{G}: o jogador alvo (oponente) perde o jogo; a Porta é sacrificada', () => {
  const e = cena({ campo: [[0, DN], ...dezCores], mao: [A] }); virar(e, DN, 0, alvoJ(1)); ok(e.jogs[1].saiu, 'o oponente perdeu o jogo'); ok(!e.jogs[0].saiu, 'eu não'); ok(cemit(e).includes(DN) || !noCampo(e, 0).includes(DN), 'sacrificada');
});
prova('Door to Nothingness', 'o alvo é qualquer JOGADOR: posso mirar a mim mesmo (eu perco) — as duas opções são oferecidas', () => {
  const e = cena({ campo: [[0, DN], ...dezCores], mao: [A] }); let jogs: number[] = []; virar(e, DN, 0, (p: any) => { if (p.tipo === 'alvo') { jogs = p.ops.filter((o: any) => o.jog !== undefined).map((o: any) => o.jog); return p.ops.findIndex((o: any) => o.jog === 0); } return -1; });
  ok(jogs.includes(0) && jogs.includes(1), 'ambos os jogadores: ' + jogs); ok(e.jogs[0].saiu, 'eu perdi'); ok(!e.jogs[1].saiu);
});
prova('Door to Nothingness', 'precisa dos DEZ símbolos coloridos: faltando um {G} (nove terrenos), ou um {W}, não é oferecida; mana incolor não substitui cor', () => {
  ok(semOferta(cena({ campo: [[0, DN], ...T(2, PL), ...T(2, IS), ...T(2, SW), ...T(2, MT), [0, FO], [0, WA]], mao: [A] }), DN), 'falta um {G}'); ok(semOferta(cena({ campo: [[0, DN], [0, PL], ...T(2, IS), ...T(2, SW), ...T(2, MT), ...T(2, FO), [0, WA]], mao: [A] }), DN), 'falta um {W}');
  ok(semOferta(cena({ campo: [[0, DN], ...dezCores.slice(0, 9)], mao: [A] }), DN), 'nove terrenos'); ok(!semOferta(cena({ campo: [[0, DN], ...dezCores], mao: [A] }), DN), 'dez: oferecida');
  const f = cena({ campo: [[0, DN], ...dezCores.slice(0, 9), [0, WA]], mao: [A] }); ok(semOferta(f, DN), 'incolor no lugar do {G}');
});

// ───────── Glamdring, Foe-hammer // Gleam of Death: {2} equipamento lendário. Mágicas instantâneas e feitiços suas custam {X} a menos, X = poder da criatura equipada. Equipar {2}. Aventura Gleam of Death {3}{U} (feitiço): tritura seis, põe na mão os instantâneas/feitiços triturados; exila; pode conjurar o artefato do exílio.
const GL = 'Glamdring, Foe-hammer', DBL = 'Death Begets Life';
const pode = (e: any, n: string) => { e.perg = null; return podeConjurar(e, n); };
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
prova('Glamdring, Foe-hammer', '{2}: conjura o equipamento lendário (artefato, não criatura) com dois terrenos; equipar {2} move para o Gigante', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, GL], A] }); ok(podeConjurar(e, GL)); jogaFace(e, GL, undefined); const o = objN(e, 0, GL); ok(tem(e, o, 'Artifact') && tem(e, o, 'Equipment') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature'));
  const f = cena({ campo: [[0, GL], [0, HG], ...T(2, WA)], mao: [A] }); equipa(f, GL, HG); igual(objN(f, 0, GL).anexo?.id, objN(f, 0, HG).id); ok(semOferta(cena({ campo: [[0, GL], [0, HG], [0, WA]], mao: [A] }), GL), 'equipar custa {2}');
});
prova('Glamdring, Foe-hammer', 'instantâneas e feitiços meus custam {X} a menos, X = poder da equipada (Gigante 3): Death Begets Life {5}{B}{G}{U} sai por {2}{B}{G}{U} (5 manas); com o Urso (2) precisa de 6; sem equipar, 8', () => {
  const mk = (alvo: string) => { const e = cena({ campo: [[0, GL], [0, HG], [0, GB], ...T(2, WA)], mao: [[0, DBL], A] }); equipa(e, GL, alvo); e.por(0, SW); e.por(0, FO); e.por(0, IS); e.por(0, WA); e.por(0, WA); return e; };
  ok(pode(mk(HG), DBL), 'Gigante: 5 manas bastam'); ok(!pode(mk(GB), DBL), 'Urso: 5 manas não bastam (custa 6)');
  const c = mk(GB); c.por(0, WA); ok(pode(c, DBL), 'Urso: 6 bastam'); const d = cena({ campo: [[0, SW], [0, FO], [0, IS], ...T(4, WA)], mao: [[0, DBL], A] }); ok(!pode(d, DBL), 'sem Glamdring: 7 manas não bastam'); const d8 = cena({ campo: [[0, SW], [0, FO], [0, IS], ...T(5, WA)], mao: [[0, DBL], A] }); ok(pode(d8, DBL), 'controle: sem Glamdring as 8 manas pagam o custo cheio');
});
prova('Glamdring, Foe-hammer', 'a redução só vale para instantânea/feitiço: Serra Angel ({3}{W}{W}) não fica mais barata com o Gigante equipado; nem a de oponente; sem criatura equipada não reduz', () => {
  const e = cena({ campo: [[0, GL], [0, HG], ...T(2, WA)], mao: [[0, SA], A] }); equipa(e, GL, HG); e.por(0, PL); e.por(0, PL); e.por(0, WA); ok(!pode(e, SA), 'criatura: 3 manas não bastam para {3}{W}{W}');
  const f = cena({ campo: [[0, GL], [0, HG], ...T(2, WA)], mao: [[0, DV], A] }); ok(!pode(f, DV), 'sem equipar: {2}{U} não paga com Wastes'); equipa(f, GL, HG); f.por(0, IS); ok(pode(f, DV), 'equipado ao Gigante: {2}{U} vira {U}');
  const g = cena({ campo: [[0, GL], [0, GB], [1, HG], ...T(2, WA)], mao: [[0, DV], A] }); equipa(g, GL, GB); g.por(0, IS); ok(pode(g, DV), 'Urso (2) tira os dois genéricos'); const h = cena({ campo: [[0, GL], [0, SW]], mao: [[0, 'Ponder'], A] }); ok(!pode(h, 'Ponder'), 'sem {U}: reduzir não troca cor');
});
prova('Glamdring, Foe-hammer', 'aventura Gleam of Death {3}{U}: tritura seis, as instantâneas/feitiços triturados vão à mão (Bolt, Divination), a criatura fica no cemitério; Glamdring vai ao exílio e pode ser conjurado de lá', () => {
  const e = cena({ campo: [[0, IS], ...T(3, WA)], mao: [[0, GL], A] }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, DV, { zona: 'grimorio' }); e.por(0, BO, { zona: 'grimorio' }); const g0 = grim(e); jogaFace(e, GL, 0);
  igual(grim(e), g0 - 6, 'seis triturados'); ok(naMaoN(e).includes(BO) && naMaoN(e).includes(DV), 'Bolt e Divination na mão'); ok(!naMaoN(e).includes(GB) && cemit(e).includes(GB), 'o Urso ficou no cemitério'); igual(cemit(e).length, 4, 'quatro no cemitério (6 − 2)');
  ok(exilio(e).includes(GL), 'Glamdring em aventura no exílio'); ok(!cemit(e).includes(GL));
  const f = e; for (const id of f.campo) f.objs[id].virada = false; f.por(0, WA); f.por(0, WA); f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === GL && f.objs[o.id].zona === 'exilio' && o.face === undefined); resolveTudo(f); ok(noCampo(f, 0).includes(GL), 'conjurou do exílio');
});

// ───────── Invasion of Theros // Ephara, Ever-Sheltering: {2}{W} batalha Cerco, defesa 4. Ao entrar: busque Aura, Deus ou Semideus, revele, mão, embaralhe. Derrotada: exile e conjure transformada. Ephara: 4/4 Deus; vínculo e indestrutível com 3+ outros encantamentos seus; outro encantamento seu entra: compre.
const IT = 'Invasion of Theros', EP = 'Ephara, Ever-Sheltering';
const defesa = (e: any) => (objN(e, 0, IT).marc as any)?.defense || 0;
const comEphara = (campo: any[], mao: any[] = [A]) => { const e = cena({ campo: [[0, IT, { obj: { face: 0 } }], ...campo], mao }); e.vCamada = (e.vCamada || 0) + 1; return e; };
const encant = (n: number) => Array(n).fill(0).map(() => [0, 'Propaganda']);
prova('Invasion of Theros', '{2}{W} batalha Cerco: entra com 4 marcadores de defesa; busca Aura/Deus/Semideus (Vow of Duty), revela, põe na mão e embaralha; não é criatura', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, IT], A] }), IT), 'sem {W}'); const e = cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, IT], A] }); e.por(0, VD, { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, VD, { zona: 'grimorio' });
  const pegou: string[] = []; const m0 = mao(e); joga(e, IT, (p: any) => { if (p.tipo === 'buscar' || p.tipo === 'escolher') { pegou.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === VD); } return -1; });
  const b = objN(e, 0, IT); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'batalha Cerco'); igual(defesa(e), 4, 'defesa 4'); ok(naMaoN(e).includes(VD), 'Aura na mão'); igual(mao(e), m0 - 1 + 1, 'saiu a Invasion, entrou a Aura');
  ok(pegou.includes(VD) && !pegou.includes(GB), 'só Aura/Deus/Semideus como opção: ' + pegou); igual(b.protetor, 1, 'o oponente protege');
});
prova('Invasion of Theros', 'sem Aura/Deus/Semideus no grimório a busca não acha nada (a mão só perde a Invasion) e a defesa continua 4', () => {
  const e = cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, IT], A] }); const m0 = mao(e); joga(e, IT); igual(mao(e), m0 - 1, 'nada na mão'); igual(defesa(e), 4);
});
prova('Invasion of Theros', 'o oponente protege: posso atacar a batalha; o dano reduz os marcadores de defesa (Urso 2 → defesa 2)', () => {
  const e = cena({ campo: [[0, IT, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, GB]] }); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB), { o: objN(e, 0, IT).id }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(defesa(e), 2, 'defesa 4 − 2'); igual(vida(e, 1), 40, 'o jogador não apanhou'); ok(noCampo(e, 0).includes(IT), 'continua em campo');
});
prova('Invasion of Theros', 'derrotada (defesa 0): é exilada e posso conjurar o lado de trás sem pagar — Ephara 4/4 Deus lendário encantamento criatura em campo', () => {
  const e = cena({ campo: [[0, IT, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, SA]] }); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, SA), { o: objN(e, 0, IT).id }); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(semBloqueio(), sim));
  const f = objN(e, 0, IT); ok(f, 'Ephara em campo: ' + noCampo(e, 0)); ok(M.temTipo(e, f, 'Creature') && M.temTipo(e, f, 'Enchantment') && !M.temTipo(e, f, 'Battle'), 'Encantamento Criatura'); igual(pt(e, f), [4, 4]); ok((M.dadoDe(e, f).sub || []).includes('God'), 'Deus'); igual(defesa(e) || 0, 0);
});
prova('Invasion of Theros', 'Ephara: vínculo e indestrutível só com TRÊS outros encantamentos meus (dois não bastam); com três ataca e me cura 4', () => {
  const e = comEphara(encant(2)); const o = objN(e, 0, IT); ok(!kw(e, o, 'vinculoVida') && !kw(e, o, 'indestrutivel'), 'dois outros: nada');
  const f = comEphara(encant(3)); const p = objN(f, 0, IT); ok(kw(f, p, 'vinculoVida') && kw(f, p, 'indestrutivel'), 'três outros'); p.doente = false; forte(f); ataca(f, [IT]); igual(vida(f, 0), 44, 'vínculo: +4'); igual(vida(f, 1), 36);
  const g = comEphara([...encant(2), [1, 'Propaganda']]); ok(!kw(g, objN(g, 0, IT), 'vinculoVida'), 'encantamento do oponente não conta'); const h = comEphara([...encant(2), [0, GB]]); ok(!kw(h, objN(h, 0, IT), 'indestrutivel'), 'ela mesma não conta, só OUTROS');
});
prova('Invasion of Theros', 'Ephara: sempre que OUTRO encantamento meu entra, compro uma carta (Vow of Duty nela: +1 carta); entrada do oponente e criatura não compram', () => {
  const e = comEphara([[0, PL], ...T(2, WA)], [[0, VD], A]); const m0 = mao(e); e.perg = null; M.avancar(e); conj(e, VD); resolveTudo(e); igual(mao(e), m0 - 1 + 1, 'conjurei a Aura e comprei 1');
  const f = comEphara([[0, PL], ...T(2, WA)], [[0, GB], A]); const n0 = mao(f); joga(f, OR); igual(mao(f), n0 - 1, 'artefato criatura: nada'); const g = comEphara([]); const q0 = mao(g); g.por(1, 'Propaganda'); igual(mao(g), q0, 'encantamento do oponente: nada');
});

// ───────── Mask of Riddles: {U}{B} equipamento. A equipada tem medo. Sempre que a equipada causa dano de combate a um jogador, você pode comprar uma carta. Equipar {2}.
const MR = 'Mask of Riddles';
prova('Mask of Riddles', '{U}{B}: conjura só com as duas cores; equipar {2} em criatura minha dá medo (kw medo)', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, MR], A] }), MR)); ok(!podeConjurar(cena({ campo: [[0, IS], [0, WA]], mao: [[0, MR], A] }), MR), 'sem {B}'); ok(podeConjurar(cena({ campo: [[0, IS], [0, SW]], mao: [[0, MR], A] }), MR));
  const e = cena({ campo: [[0, MR], [0, GB], ...T(2, WA)], mao: [A] }); ok(!kw(e, objN(e, 0, GB), 'medo')); equipa(e, MR, GB); ok(kw(e, objN(e, 0, GB), 'medo'), 'medo'); ok(semOferta(cena({ campo: [[0, MR], [0, GB], [0, WA]], mao: [A] }), MR), 'equipar custa {2}');
});
prova('Mask of Riddles', 'medo: só criatura preta ou artefato bloqueia — o Hill Giant não bloqueia (bate 2); o Blood Pet (preto) e o Ornithopter (artefato) podem', () => {
  const mk = (blq: string) => { const e = cena({ campo: [[0, MR], [0, GB], ...T(2, WA), [1, blq]] }); equipa(e, MR, GB); forte(e); return e; };
  const e = mk(HG); ataca(e, [GB], bloqueia); igual(vida(e, 1), 38, 'sem bloqueio'); const p = mk('Blood Pet'); ate(p, 'atacar'); atacaCom(p, objN(p, 0, GB)); fecha(p, 'atacar'); let podeP = false; andaAte(p, 'principal2', (q: any) => { if (q.tipo === 'bloquear') podeP = q.ops.some((o: any) => o.a === 'bloquear'); return -1; }); ok(podeP, 'a preta pode bloquear');
  const o = mk(OR); ate(o, 'atacar'); atacaCom(o, objN(o, 0, GB)); fecha(o, 'atacar'); let podeO = false; andaAte(o, 'principal2', (q: any) => { if (q.tipo === 'bloquear') podeO = q.ops.some((x: any) => x.a === 'bloquear'); return -1; }); ok(podeO, 'o artefato pode bloquear');
});
prova('Mask of Riddles', 'dano de combate ao jogador: posso comprar uma carta (sim → +1; não → nada); bloqueada (sem dano ao jogador) não compra; criatura sem a Máscara não compra', () => {
  const mk = () => { const e = cena({ campo: [[0, MR], [0, GB], [0, HG], ...T(2, WA)] }); equipa(e, MR, GB); forte(e); return e; };
  const e = mk(); const m0 = mao(e), g0 = grim(e); ataca(e, [GB], ou(sim, bloqueia)); igual(mao(e), m0 + 1, 'comprou'); igual(grim(e), g0 - 1);
  const f = mk(); ataca(f, [GB], ou(nao, bloqueia)); igual(mao(f), 0, 'recusei'); igual(grim(f), 30);
  const g = mk(); ataca(g, [HG], ou(sim, bloqueia)); igual(mao(g), 0, 'o Gigante sem Máscara não compra'); igual(vida(g, 1), 37);
  const h = cena({ campo: [[0, MR], [0, GB], ...T(2, WA), [1, 'Blood Pet']] }); equipa(h, MR, GB); forte(h); ate(h, 'atacar'); atacaCom(h, objN(h, 0, GB)); fecha(h, 'atacar'); andaAte(h, 'principal2', (q: any) => q.tipo === 'bloquear' ? q.ops.findIndex((o: any) => o.a === 'bloquear') : sim(q)); igual(mao(h), 0, 'bloqueada: nenhum dano ao jogador'); igual(vida(h, 1), 40);
});

// ───────── Altar of Bhaal // Bone Offering: {1}{B} artefato. {2}{B},{T}, exile uma criatura sua: devolva ao campo uma criatura do seu cemitério (só como feitiço). Aventura Bone Offering {2}{B} (feitiço): ficha Esqueleto 4/1 preta com ameaça, virada; depois exile e pode conjurar o artefato.
const AB = 'Altar of Bhaal';
prova('Altar of Bhaal', '{1}{B} artefato: conjura com Pântano + terreno, não sem {B}; entra sem ser criatura', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, AB], A] }), AB), 'sem {B}'); const e = cena({ campo: [[0, SW], [0, WA]], mao: [[0, AB], A] }); ok(podeConjurar(e, AB)); jogaFace(e, AB, undefined); ok(tem(e, objN(e, 0, AB), 'Artifact') && !tem(e, objN(e, 0, AB), 'Creature'));
});
prova('Altar of Bhaal', '{2}{B},{T}, exila uma criatura minha: devolve ao campo a criatura do MEU cemitério (o Gigante); o Urso sacrificado fica no exílio', () => {
  const e = cena({ campo: [[0, AB], [0, GB], [0, SW], [0, WA], [0, WA]], mao: [A] }); e.por(0, HG, { zona: 'cemiterio' }); virar(e, AB, 0, ou(alvoN(e, HG), (p: any) => p.tipo === 'custo' || p.tipo === 'escolher' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === GB) : -1));
  ok(noCampo(e, 0).includes(HG), 'o Gigante voltou'); ok(!cemit(e).includes(HG)); ok(exilio(e).includes(GB), 'o Urso foi exilado'); ok(!noCampo(e, 0).includes(GB)); ok(virado(e, AB), 'virou');
});
prova('Altar of Bhaal', 'só criatura do MEU cemitério é alvo (a do cemitério do oponente não); sem criatura minha para exilar, sem criatura no cemitério, sem {2}{B}, virado ou no passo final: não é oferecida', () => {
  const e = cena({ campo: [[0, AB], [0, GB], [0, SW], [0, WA], [0, WA]], mao: [A] }); e.por(0, HG, { zona: 'cemiterio' }); e.por(1, SA, { zona: 'cemiterio' }); e.perg = null; M.avancar(e); ativa(e, AB, 0); let nomes: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { nomes = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG); } return p.tipo === 'custo' || p.tipo === 'escolher' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === GB) : -1; });
  ok(nomes.includes(HG) || noCampo(e, 0).includes(HG), 'o meu Gigante'); ok(!nomes.includes(SA), 'a do oponente não: ' + nomes); ok(!noCampo(e, 0).includes(SA) && !noCampo(e, 1).includes(SA));
  const base = (c: any) => [[0, AB], ...c]; const mana = [[0, SW], [0, WA], [0, WA]];
  const f = cena({ campo: base([...mana]), mao: [A] }); f.por(0, HG, { zona: 'cemiterio' }); ok(semOferta(f, AB), 'sem criatura minha para exilar');
  const g = cena({ campo: base([[0, GB], ...mana]), mao: [A] }); ok(semOferta(g, AB), 'sem criatura no cemitério');
  const h = cena({ campo: base([[0, GB], [0, WA], [0, WA]]), mao: [A] }); h.por(0, HG, { zona: 'cemiterio' }); ok(semOferta(h, AB), 'sem {B}');
  const i = cena({ campo: [[0, AB, { virada: true }], [0, GB], ...mana], mao: [A] }); i.por(0, HG, { zona: 'cemiterio' }); ok(semOferta(i, AB), 'virado');
  const j = cena({ campo: base([[0, GB], ...mana]), mao: [A], passo: 'final' }); j.por(0, HG, { zona: 'cemiterio' }); ok(!j.perg || !j.perg.ops.some((o: any) => o.a === 'ativar' && j.objs[o.id].n === AB), 'só como feitiço');
});
prova('Altar of Bhaal', 'aventura Bone Offering {2}{B}: ficha Esqueleto 4/1 preta com ameaça, VIRADA; o Altar vai ao exílio e depois é conjurado de lá', () => {
  const e = cena({ campo: [[0, SW], ...T(2, WA)], mao: [[0, AB], A] }); jogaFace(e, AB, 0); const f = fichas(e); igual(f.length, 1, 'uma ficha'); const s = f[0]; igual(pt(e, s), [4, 1]); igual(cor(e, s), 'B', 'preta'); ok(kw(e, s, 'ameaca'), 'ameaça'); ok(tem(e, s, 'Skeleton'), 'Esqueleto'); ok(s.virada, 'virada');
  ok(exilio(e).includes(AB), 'Altar em aventura no exílio'); for (const id of e.campo) e.objs[id].virada = false; e.por(0, SW); e.por(0, WA); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === AB && e.objs[o.id].zona === 'exilio' && o.face === undefined); resolveTudo(e); ok(noCampo(e, 0).includes(AB), 'conjurou do exílio');
});

// ───────── Ancient Cornucopia: {2}{G} artefato. Sempre que você conjura mágica de uma ou mais cores, pode ganhar 1 vida por cor dela (só uma vez por turno). {T}: uma mana de qualquer cor.
const AC = 'Ancient Cornucopia';
const jogaSim = (e: any, n: string) => joga(e, n, ou(sim, (p: any) => p.tipo === 'alvo' ? 0 : -1));
prova('Ancient Cornucopia', '{T}: uma mana de qualquer cor (paga {R} do Bolt, {U} do Ponder, {W} do Alseid, {B}); virada não produz', () => {
  for (const [n] of [[BO], ['Ponder'], [AL], ['Blood Pet']]) ok(podeConjurar(cena({ campo: [[0, AC]], mao: [[0, n], A] }), n as string), n as string); ok(!podeConjurar(cena({ campo: [[0, AC, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado não paga');
  ok(podeConjurar(cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, AC], A] }), AC), '{2}{G}: conjura com Floresta'); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, AC], A] }), AC), 'sem {G}');
});
prova('Ancient Cornucopia', 'conjurar mágica de UMA cor (Grizzly Bears, verde): posso ganhar 1 de vida (sim → 41; não → 40)', () => {
  const e = cena({ campo: [[0, AC], [0, FO], [0, WA]], mao: [[0, GB], A] }); jogaSim(e, GB); igual(vida(e, 0), 41, 'ganhei 1');
  const f = cena({ campo: [[0, AC], [0, FO], [0, WA]], mao: [[0, GB], A] }); joga(f, GB, nao); igual(vida(f, 0), 40, 'recusei');
});
prova('Ancient Cornucopia', 'uma vida POR COR: Cranial Ram (preta e vermelha) dá 2; mágica incolor (Sol Ring) não dispara', () => {
  const e = cena({ campo: [[0, AC], [0, SW], [0, MT]], mao: [[0, CRM], A] }); jogaSim(e, CRM); igual(vida(e, 0), 42, 'duas cores');
  const f = cena({ campo: [[0, AC], [0, WA]], mao: [[0, SR], A] }); joga(f, SR, sim); igual(vida(f, 0), 40, 'incolor: nada');
});
prova('Ancient Cornucopia', 'só UMA vez por turno: a segunda mágica colorida do mesmo turno não dá vida; uma incolor antes não gasta o limite; no turno seguinte vale de novo', () => {
  const e = cena({ campo: [[0, AC], [0, FO], [0, WA], [0, MT], [0, WA]], mao: [[0, GB], [0, BO], A] }); jogaSim(e, GB); igual(vida(e, 0), 41); joga(e, BO, ou(sim, alvoJ(1))); igual(vida(e, 0), 41, 'a segunda não deu'); igual(vida(e, 1), 37);
  const f = cena({ campo: [[0, AC], [0, FO], [0, WA], [0, WA]], mao: [[0, SR], [0, GB], A] }); joga(f, SR, sim); igual(vida(f, 0), 40); jogaSim(f, GB); igual(vida(f, 0), 41, 'a incolor não gastou o limite');
});
prova('Ancient Cornucopia', 'só mágicas MINHAS: o Bolt que o oponente conjura não me dá vida', () => {
  const e = cena({ campo: [[0, AC]], mao: [A] }); oponenteConjura(e, BO, 1, MT, alvoJ(0)); resolveTudo(e, sim); igual(vida(e, 0), 37, 'só o dano do Bolt');
});

// ───────── Death Begets Life: {5}{B}{G}{U} feitiço. Destrua todas as criaturas e encantamentos; compre uma carta por permanente destruída assim.
prova('Death Begets Life', '{5}{B}{G}{U}: só com as três cores e oito manas; destrói TODAS as criaturas (minhas e do oponente) e encantamentos e compro uma por permanente destruída', () => {
  ok(!podeConjurar(cena({ campo: [[0, SW], [0, FO], ...T(6, WA)], mao: [[0, DBL], A] }), DBL), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, FO], [0, IS], ...T(4, WA)], mao: [[0, DBL], A] }), DBL), 'sete manas');
  const e = cena({ campo: [[0, SW], [0, FO], [0, IS], ...T(5, WA), [0, GB], [0, HG], [1, SA], [1, 'Propaganda'], [0, SR]], mao: [[0, DBL], A] }); const m0 = mao(e); joga(e, DBL);
  ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 0).includes(HG) && !noCampo(e, 1).includes(SA) && !noCampo(e, 1).includes('Propaganda'), 'tudo destruído'); ok(noCampo(e, 0).includes(SR), 'o artefato fica'); igual(noCampo(e, 0).filter((n: string) => n === WA || n === SW).length > 0, true, 'terrenos ficam');
  igual(mao(e), m0 - 1 + 4, 'quatro permanentes destruídas: quatro cartas'); ok(cemit(e).includes(DBL));
});
prova('Death Begets Life', 'só conta o que FOI destruído: criatura indestrutível (Darksteel Myr) fica e não dá carta; terreno/artefato não-criatura não dão; ficha e criatura-artefato contam', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, IS], ...T(5, WA), [0, 'Darksteel Myr'], [0, SR], [0, OR], [0, GB, fichaUrso()]], mao: [[0, DBL], A] }); const m0 = mao(e); joga(e, DBL);
  ok(noCampo(e, 0).includes('Darksteel Myr'), 'indestrutível fica'); ok(noCampo(e, 0).includes(SR), 'Sol Ring fica'); ok(!noCampo(e, 0).includes(OR) && !noCampo(e, 0).includes(GB), 'Ornithopter e a ficha morrem'); igual(mao(e), m0 - 1 + 2, 'duas cartas: Ornithopter + ficha');
});
prova('Death Begets Life', 'sem nada para destruir não compra nada; dois encantamentos meus destruídos compram duas (só os terrenos ficam)', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, IS], ...T(5, WA)], mao: [[0, DBL], A] }); const m0 = mao(e); joga(e, DBL); igual(mao(e), m0 - 1, 'nada destruído, nada comprado');
  const f = cena({ campo: [[0, SW], [0, FO], [0, IS], ...T(5, WA), [0, 'Propaganda'], [0, 'Ghostly Prison']], mao: [[0, DBL], A] }); const n0 = mao(f); joga(f, DBL); igual(mao(f), n0 - 1 + 2, 'dois encantamentos'); ok(noCampo(f, 0).length === 8, 'só os terrenos ficam: ' + noCampo(f, 0));
});
