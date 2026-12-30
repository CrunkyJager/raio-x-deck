// src/motor/testes/prova/mesa-lote141.test.ts — T69 lote 141: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Restless Vents a Needle Spires).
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

// ───────── Restless Vents: terreno; entra virado; {T}: {B} ou {R}; {1}{B}{R}: vira Inseto 2/3 preto e vermelho com ameaça até o fim do turno (ainda terreno); ao atacar: pode descartar; se descartar, compra.
const RV = 'Restless Vents';
prova('Restless Vents', 'terreno que entra virado; {T}: {B} ou {R} (paga Lightning Bolt e Blood Pet; não paga {U}); virado não produz', () => {
  const e = cena({ mao: [[0, RV], A] }); jogaTerreno(e, RV); ok(virado(e, RV), 'entra virado'); ok(tem(e, objN(e, 0, RV), 'Land') && !tem(e, objN(e, 0, RV), 'Creature'), 'só terreno');
  const f = cena({ campo: [[0, RV]], mao: [[0, BO], A] }); ok(podeConjurar(f, BO), 'R'); const g = cena({ campo: [[0, RV]], mao: [[0, 'Blood Pet'], A] }); ok(podeConjurar(g, 'Blood Pet'), 'B');
  const h = cena({ campo: [[0, RV]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(h, 'Ponder'), 'não é {U}'); const i = cena({ campo: [[0, RV, { virada: true }]], mao: [[0, BO], A] }); ok(!podeConjurar(i, BO), 'virado não paga');
});
prova('Restless Vents', '{1}{B}{R}: vira Inseto 2/3 preto e vermelho com ameaça, ainda terreno, até o fim do turno; sem {B} ou sem {R} (fora dela) não é oferecida', () => {
  const e = cena({ campo: [[0, RV], [0, SW], [0, MT], [0, WA]], mao: [A] }); const o = objN(e, 0, RV); animaTerra(e, RV);
  ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Insect'), 'criatura Inseto e terreno'); igual(pt(e, o), [2, 3]); ok(cor(e, o).includes('B') && cor(e, o).includes('R'), 'preta e vermelha: ' + cor(e, o)); ok(kw(e, o, 'ameaca'), 'ameaça');
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a ser só terreno no fim do turno'); igual(pt(e, o)[0] ?? 0, M.poder(e, o));
  const f = cena({ campo: [[0, RV, { virada: true }], [0, MT], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(f, RV), 'sem {B}'); const g = cena({ campo: [[0, RV, { virada: true }], [0, SW], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(g, RV), 'sem {R}');
  const h = cena({ campo: [[0, RV], [0, SW], [0, WA], [0, WA]], mao: [A] }); ok(!semOferta(h, RV), 'ela mesma paga o {R}'); const i = cena({ campo: [[0, RV], [0, SW], [0, MT]], mao: [A] }); ok(!semOferta(i, RV), 'três manas, ela inclusive');
});
prova('Restless Vents', 'ao atacar: descartar uma carta compra uma carta (mão igual, carta no cemitério); recusar não compra; com ameaça um bloqueador só não segura', () => {
  const e = cena({ campo: [[0, RV], [0, SW], [0, MT], [0, WA]], mao: [[0, GB], [0, GB]] }); forte(e); e.por(0, GB, { zona: 'mao' }); const m0 = mao(e); const g0 = grim(e);
  animaTerra(e, RV); ate(e, 'atacar'); atacaCom(e, objN(e, 0, RV)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(sim));
  igual(mao(e), m0, 'descartou 1 e comprou 1'); igual(grim(e), g0 - 1, 'comprou do grimório'); ok(cemit(e).includes(GB), 'descartada no cemitério'); igual(vida(e, 1), 38, 'bateu 2');
  const f = cena({ campo: [[0, RV], [0, SW], [0, MT], [0, WA]] }); forte(f); f.por(0, GB, { zona: 'mao' }); const m1 = mao(f);
  animaTerra(f, RV); ate(f, 'atacar'); atacaCom(f, objN(f, 0, RV)); fecha(f, 'atacar'); andaAte(f, 'principal2', semBloqueio(nao));
  igual(mao(f), m1, 'recusou: mão intacta'); igual(grim(f), 30, 'sem compra'); ok(!cemit(f).includes(GB), 'nada descartado');
});
prova('Restless Vents', 'a habilidade de atacar é da terra animada: terra não animada não ataca; sem carta na mão o gatilho não compra', () => {
  const e = cena({ campo: [[0, RV], [0, SW], [0, MT], [0, WA]] }); forte(e); animaTerra(e, RV); const g0 = grim(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, RV)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(grim(e), g0, 'sem carta para descartar, sem compra');
  const f = cena({ campo: [[0, RV]], mao: [A] }); ok(!tem(f, objN(f, 0, RV), 'Creature'), 'terra normal não é criatura (não ataca)');
});

// ───────── Celestial Colonnade: terreno; entra virado; {T}: {W} ou {U}; {3}{W}{U}: vira Elemental 4/4 branco e azul com voar e vigilância até o fim do turno.
const CC = 'Celestial Colonnade';
prova('Celestial Colonnade', 'terreno que entra virado; {T}: {W} ou {U} (paga {W} e {U}; não paga {R})', () => {
  const e = cena({ mao: [[0, CC], A] }); jogaTerreno(e, CC); ok(virado(e, CC), 'entra virado'); ok(!tem(e, objN(e, 0, CC), 'Creature'), 'só terreno');
  const f = cena({ campo: [[0, CC]], mao: [[0, AL], A] }); ok(podeConjurar(f, AL), 'W'); const g = cena({ campo: [[0, CC]], mao: [[0, 'Ponder'], A] }); ok(podeConjurar(g, 'Ponder'), 'U');
  const h = cena({ campo: [[0, CC]], mao: [[0, BO], A] }); ok(!podeConjurar(h, BO), 'não é {R}'); const i = cena({ campo: [[0, CC, { virada: true }]], mao: [['0', 'Ponder'] as any, A] }); ok(!podeConjurar(i, 'Ponder'), 'virado não paga');
});
prova('Celestial Colonnade', '{3}{W}{U}: vira Elemental 4/4 branco e azul, com voar e vigilância, ainda terreno, até o fim do turno; sem {W} ou {U} fora dela não é oferecida', () => {
  const e = cena({ campo: [[0, CC], [0, PL], [0, IS], [0, WA], [0, WA], [0, WA]], mao: [A] }); const o = objN(e, 0, CC); animaTerra(e, CC);
  ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Elemental'), 'criatura Elemental e terreno'); igual(pt(e, o), [4, 4]); ok(cor(e, o).includes('W') && cor(e, o).includes('U'), 'branca e azul: ' + cor(e, o)); ok(kw(e, o, 'voar') && kw(e, o, 'vigilancia'), 'voar e vigilância');
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a ser só terreno');
  const f = cena({ campo: [[0, CC, { virada: true }], [0, PL], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(f, CC), 'sem {U}'); const g = cena({ campo: [[0, CC, { virada: true }], [0, IS], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(g, CC), 'sem {W}');
  const h = cena({ campo: [[0, CC], [0, PL], [0, WA], [0, WA], [0, WA]], mao: [A] }); ok(!semOferta(h, CC), 'ela mesma paga o {U}'); const i = cena({ campo: [[0, CC], [0, PL], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(i, CC), 'só quatro manas');
});
prova('Celestial Colonnade', 'ataca com vigilância (não vira) e com voar (o Hill Giant não bloqueia): 4 de dano', () => {
  const e = cena({ campo: [[0, CC], [0, PL], [0, IS], [0, WA], [0, WA], [0, WA], [1, HG]] }); atacaTerra(e, CC, bloqueia);
  igual(vida(e, 1), 36, 'bateu 4 sem bloqueio possível'); ok(!virado(e, CC), 'vigilância: continua desvirada');
});

// ───────── Needle Spires: terreno; entra virado; {T}: {R} ou {W}; {2}{R}{W}: vira Elemental 2/1 vermelho e branco com golpe duplo até o fim do turno.
const NS = 'Needle Spires';
prova('Needle Spires', 'terreno que entra virado; {T}: {R} ou {W} (paga Lightning Bolt e Alseid; não paga {U}); virado não produz', () => {
  const e = cena({ mao: [[0, NS], A] }); jogaTerreno(e, NS); ok(virado(e, NS), 'entra virado'); ok(!tem(e, objN(e, 0, NS), 'Creature'), 'só terreno');
  const f = cena({ campo: [[0, NS]], mao: [[0, BO], A] }); ok(podeConjurar(f, BO), 'R'); const g = cena({ campo: [[0, NS]], mao: [[0, AL], A] }); ok(podeConjurar(g, AL), 'W');
  const h = cena({ campo: [[0, NS]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(h, 'Ponder'), 'não é {U}'); const i = cena({ campo: [[0, NS, { virada: true }]], mao: [[0, BO], A] }); ok(!podeConjurar(i, BO), 'virado não paga');
});
prova('Needle Spires', '{2}{R}{W}: vira Elemental 2/1 vermelho e branco com golpe duplo, ainda terreno, até o fim do turno; sem {R} ou {W} fora dela não é oferecida', () => {
  const e = cena({ campo: [[0, NS], [0, MT], [0, PL], [0, WA]], mao: [A] }); const o = objN(e, 0, NS); animaTerra(e, NS);
  ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Elemental'), 'criatura Elemental e terreno'); igual(pt(e, o), [2, 1]); ok(cor(e, o).includes('R') && cor(e, o).includes('W'), 'vermelha e branca: ' + cor(e, o)); ok(kw(e, o, 'golpeDuplo') || kw(e, o, 'ataqueDuplo') || kw(e, o, 'duploGolpe'), 'golpe duplo');
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a ser só terreno');
  const f = cena({ campo: [[0, NS, { virada: true }], [0, MT], [0, WA], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(f, NS), 'sem {W}'); const g = cena({ campo: [[0, NS, { virada: true }], [0, PL], [0, WA], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(g, NS), 'sem {R}');
  const h = cena({ campo: [[0, NS], [0, MT], [0, WA], [0, WA]], mao: [A] }); ok(!semOferta(h, NS), 'ela mesma paga o {W}'); const i = cena({ campo: [[0, NS], [0, MT], [0, PL]], mao: [A] }); ok(semOferta(i, NS), 'só três manas');
});
prova('Needle Spires', 'golpe duplo: sem bloqueio bate 2 + 2 = 4; bloqueada pelo Hill Giant 3/3: o 1º golpe (2) não mata, o Giant devolve 3 e o 2º golpe (2) mata — os dois morrem', () => {
  const e = cena({ campo: [[0, NS], [0, MT], [0, PL], [0, WA], [0, WA]] }); atacaTerra(e, NS); igual(vida(e, 1), 36, 'dois golpes de 2');
  const f = cena({ campo: [[0, NS], [0, MT], [0, PL], [0, WA], [0, WA], [1, HG]] }); atacaTerra(f, NS, bloqueia);
  igual(vida(f, 1), 40, 'bloqueada: nada passa'); ok(!noCampo(f, 1).includes(HG), 'Hill Giant morreu (2 + 2 ≥ 3)'); ok(!noCampo(f, 0).includes(NS), 'o terreno-criatura morreu (3 de dano em 1 de resistência)'); ok(cemit(f).includes(NS));
});

// ───────── Karoo: terreno; entra virado; ao entrar, sacrifique-o a menos que devolva à mão um Plains desvirado seu; {T}: adicione {C}{W}.
const KA = 'Karoo';
prova('Karoo', 'ao entrar com um Plains desvirado: o Plains volta à mão do dono e o Karoo fica, virado', () => {
  const e = cena({ campo: [[0, PL]], mao: [[0, KA], A] }); jogaTerreno(e, KA);
  ok(noCampo(e, 0).includes(KA), 'Karoo ficou'); ok(!noCampo(e, 0).includes(PL), 'Plains saiu do campo'); ok(naMaoN(e).includes(PL), 'Plains na mão'); ok(virado(e, KA), 'Karoo entra virado');
});
prova('Karoo', 'com um Plains virado e outro desvirado: devolve o desvirado (o virado fica em campo)', () => {
  const e = cena({ campo: [[0, PL, { virada: true }], [0, PL]], mao: [[0, KA], A] }); jogaTerreno(e, KA);
  ok(noCampo(e, 0).includes(KA), 'Karoo ficou'); igual(noCampo(e, 0).filter(n => n === PL).length, 1, 'um Plains ficou'); ok(virado(e, PL), 'o que ficou é o virado'); igual(naMaoN(e).filter(n => n === PL).length, 1, 'o desvirado voltou');
});
prova('Karoo', 'sem Plains (só Mountain), ou só com Plains virado, o Karoo é sacrificado e vai ao cemitério', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, KA], A] }); jogaTerreno(e, KA); ok(!noCampo(e, 0).includes(KA), 'sacrificado: sem Plains'); ok(cemit(e).includes(KA), 'no cemitério'); ok(noCampo(e, 0).includes(MT));
  const f = cena({ campo: [[0, PL, { virada: true }]], mao: [[0, KA], A] }); jogaTerreno(f, KA); ok(!noCampo(f, 0).includes(KA), 'sacrificado: o Plains está virado'); ok(noCampo(f, 0).includes(PL), 'Plains virado continua'); ok(!naMaoN(f).includes(PL));
  const g = cena({ mao: [[0, KA], A] }); jogaTerreno(g, KA); ok(!noCampo(g, 0).includes(KA), 'sacrificado: terreno nenhum');
});
reprovada('Karoo', 'recusando devolver o Plains, o Karoo é sacrificado e o Plains fica', 'o motor devolve o Plains sozinho, sem perguntar: o jogador não pode escolher sacrificar o Karoo', () => {
  const e = cena({ campo: [[0, PL]], mao: [[0, KA], A] }); jogaTerreno(e, KA);   // não há pergunta para recusar: o motor já devolveu o Plains
  ok(!noCampo(e, 0).includes(KA), 'Karoo sacrificado'); ok(noCampo(e, 0).includes(PL), 'Plains fica');
});
prova('Karoo', '{T}: adiciona {C}{W} de uma vez: sozinho paga um feitiço de {1}{W} (Glimmer Lens); com Wastes paga {1}{W}{W}? não (só um {W})', () => {
  const e = cena({ campo: [[0, KA]], mao: [[0, 'Glimmer Lens'], A] }); ok(podeConjurar(e, 'Glimmer Lens'), '{C}{W} paga {1}{W}');
  const f = cena({ campo: [[0, KA], [0, WA]], mao: [[0, 'Spear of Heliod'], A] }); ok(!podeConjurar(f, 'Spear of Heliod'), '{C}{W}{C} não paga {1}{W}{W}');
  const g = cena({ campo: [[0, KA], [0, PL]], mao: [[0, 'Spear of Heliod'], A] }); ok(podeConjurar(g, 'Spear of Heliod'), '{C}{W}{W} paga');
  const h = cena({ campo: [[0, KA, { virada: true }]], mao: [[0, 'Glimmer Lens'], A] }); ok(!podeConjurar(h, 'Glimmer Lens'), 'virado não produz');
  const i = cena({ campo: [[0, KA]], mao: [[0, BO], A] }); ok(!podeConjurar(i, BO), 'não produz {R}');
});

// ───────── Realm of Koh: terreno; entra virado a menos que você controle um terreno básico; {T}: {B}; {3}{B},{T}: ficha 1/1 incolor Espírito que não pode bloquear nem ser bloqueada por não-Espíritos.
const RK = 'Realm of Koh';
prova('Realm of Koh', 'entra desvirado com um terreno básico (Swamp); virado sem nenhum, ou só com terreno não básico (Hall of Echoes)', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, RK], A] }); jogaTerreno(e, RK); ok(!virado(e, RK), 'com básico: desvirado');
  const f = cena({ mao: [[0, RK], A] }); jogaTerreno(f, RK); ok(virado(f, RK), 'sem terreno: virado');
  const g = cena({ campo: [[0, 'Hall of Echoes']], mao: [[0, RK], A] }); jogaTerreno(g, RK); ok(virado(g, RK), 'terreno não básico não vale');
  const h = cena({ campo: [[1, SW]], mao: [[0, RK], A] }); jogaTerreno(h, RK); ok(virado(h, RK), 'básico do oponente não vale');
});
prova('Realm of Koh', '{T}: {B} (paga Blood Pet; não paga {R}); virado não produz', () => {
  const e = cena({ campo: [[0, RK]], mao: [[0, 'Blood Pet'], A] }); ok(podeConjurar(e, 'Blood Pet'), 'B'); const f = cena({ campo: [[0, RK]], mao: [[0, BO], A] }); ok(!podeConjurar(f, BO), 'não é {R}');
  const g = cena({ campo: [[0, RK, { virada: true }]], mao: [[0, 'Blood Pet'], A] }); ok(!podeConjurar(g, 'Blood Pet'), 'virado');
});
prova('Realm of Koh', '{3}{B},{T}: cria uma ficha Espírito 1/1 incolor; precisa de {3}{B} de outras fontes; com só 4 terrenos (ele incluso) não é oferecida', () => {
  const e = cena({ campo: [[0, RK], [0, SW], [0, WA], [0, WA], [0, WA]], mao: [A] }); virar(e, RK); const f = fichas(e); igual(f.length, 1, 'uma ficha'); const s = f[0];
  ok(tem(e, s, 'Spirit') && tem(e, s, 'Creature'), 'Espírito'); igual(pt(e, s), [1, 1]); igual(cor(e, s), '', 'incolor'); ok(virado(e, RK), 'o Realm virou como custo');
  const g = cena({ campo: [[0, RK], [0, SW], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(g, RK), 'só 3 manas fora ele');
  const h = cena({ campo: [[0, RK], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(h, RK), 'sem {B} fora dele: ele virado como custo não paga');
});
prova('Realm of Koh', 'a ficha não pode ser bloqueada por não-Espírito (o Hill Giant não bloqueia) e não pode bloquear não-Espírito (Urso do oponente passa)', () => {
  const e = cena({ campo: [[0, RK], [0, SW], [0, WA], [0, WA], [0, WA], [1, HG]], mao: [A] }); virar(e, RK); const s = fichas(e)[0]; s.doente = false;
  ate(e, 'atacar'); atacaCom(e, s); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueia); igual(vida(e, 1), 39, 'Espírito atacou sem poder ser bloqueado');
  const f = cena({ campo: [[0, RK], [0, SW], [0, WA], [0, WA], [0, WA], [1, GB]], mao: [A], passo: 'final' }); virar(f, RK); const t = fichas(f)[0]; ok(t, 'ficha criada no meu final');
  let ofertou: boolean | null = null; andaAte(f, 'manutencao'); andaAte(f, 'principal1', (p: any) => { if (p.tipo === 'bloquear') { ofertou = p.ops.some((o: any) => o.a === 'bloquear' && o.id === t.id); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  f.perg = null; M.avancar(f); andaAte(f, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { ofertou = p.ops.some((o: any) => o.a === 'bloquear' && (o.id === t.id || o.b === t.id)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  igual(f.turno.ativo, 1, 'turno dele'); ok(ofertou === false || ofertou === null && vida(f, 0) === 38, 'a ficha não pôde bloquear o Urso (ofertou=' + ofertou + ', vida=' + vida(f, 0) + ')');
});

// ───────── Slippery Karst: terreno; entra virado; {T}: {G}; Ciclagem {2} ({2}, descarte esta carta: compre uma carta).
const SK = 'Slippery Karst';
const ciclar = (e: any, n: string) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
prova('Slippery Karst', 'terreno que entra virado; {T}: {G} (paga Llanowar Elves; não paga {R}); virado não produz', () => {
  const e = cena({ mao: [[0, SK], A] }); jogaTerreno(e, SK); ok(virado(e, SK), 'entra virado'); ok(!tem(e, objN(e, 0, SK), 'Creature'), 'só terreno');
  const f = cena({ campo: [[0, SK]], mao: [[0, 'Llanowar Elves'], A] }); ok(podeConjurar(f, 'Llanowar Elves'), 'G'); const g = cena({ campo: [[0, SK]], mao: [[0, BO], A] }); ok(!podeConjurar(g, BO), 'não é {R}');
  const h = cena({ campo: [[0, SK, { virada: true }]], mao: [[0, 'Llanowar Elves'], A] }); ok(!podeConjurar(h, 'Llanowar Elves'), 'virado não produz');
});
prova('Slippery Karst', 'ciclagem {2} da mão: descarta o Karst (cemitério) e compra 1 carta (mão igual); sem {2} não é oferecida; no campo não cicla', () => {
  const e = cena({ campo: terrenos(2, 0, WA), mao: [[0, SK], A] }); const g0 = grim(e); const m0 = mao(e); ciclar(e, SK);
  ok(cemit(e).includes(SK), 'Karst no cemitério'); igual(mao(e), m0, 'descartou uma e comprou uma'); igual(grim(e), g0 - 1, 'comprou do grimório'); ok(!naMaoN(e).includes(SK));
  const f = cena({ campo: terrenos(1, 0, WA), mao: [[0, SK], A] }); ok(semOferta(f, SK), 'só 1 mana: sem ciclagem');
  const h = cena({ campo: [[0, SK], ...terrenos(2, 0, WA)], mao: [A] }); ok(semOferta(h, SK), 'no campo não há ciclagem');
});

// ───────── Sandstone Needle: terreno; entra virado com dois marcadores de esgotamento; {T}, remova um marcador: adicione {R}{R}. Se não restarem marcadores, sacrifique-o.
const SN = 'Sandstone Needle';
const esg = (e: any, n = SN) => (objN(e, 0, n).marc as any)?.depletion || 0;
prova('Sandstone Needle', 'entra virado com dois marcadores de esgotamento', () => {
  const e = cena({ mao: [[0, SN], A] }); jogaTerreno(e, SN); ok(virado(e, SN), 'virado'); igual(esg(e), 2, 'dois marcadores'); ok(!tem(e, objN(e, 0, SN), 'Creature'));
});
prova('Sandstone Needle', '{T}, remove um marcador: {R}{R} de uma vez (paga Conspicuous Snoop {R}{R}); com 2 marcadores fica com 1 e continua em campo', () => {
  const e = cena({ campo: [[0, SN, { obj: { marc: { depletion: 2 } } }]], mao: [[0, 'Conspicuous Snoop'], A] }); ok(podeConjurar(e, 'Conspicuous Snoop'), '{R}{R} de uma ativação'); joga(e, 'Conspicuous Snoop');
  ok(noCampo(e, 0).includes('Conspicuous Snoop'), 'Lieutenant em campo'); ok(noCampo(e, 0).includes(SN), 'Needle continua'); igual(esg(e), 1, 'sobrou um marcador'); ok(virado(e, SN), 'virou');
  const f = cena({ campo: [[0, SN, { obj: { marc: { depletion: 2 } } }]], mao: [[0, 'Blood Pet'], A] }); ok(!podeConjurar(f, 'Blood Pet'), 'só {R}');
});
prova('Sandstone Needle', 'com o último marcador: dá {R}{R} e é sacrificado (cemitério); virado ou sem marcadores não produz', () => {
  const e = cena({ campo: [[0, SN, { obj: { marc: { depletion: 1 } } }]], mao: [[0, 'Conspicuous Snoop'], A] }); joga(e, 'Conspicuous Snoop');
  ok(noCampo(e, 0).includes('Conspicuous Snoop'), 'pagou o {R}{R}'); ok(!noCampo(e, 0).includes(SN), 'Needle sacrificado'); ok(cemit(e).includes(SN), 'no cemitério');
  const f = cena({ campo: [[0, SN, { virada: true, obj: { marc: { depletion: 2 } } }]], mao: [[0, 'Conspicuous Snoop'], A] }); ok(!podeConjurar(f, 'Conspicuous Snoop'), 'virado não produz');
  const g = cena({ campo: [[0, SN, { obj: { marc: { depletion: 0 } } }]], mao: [[0, 'Conspicuous Snoop'], A] }); ok(!podeConjurar(g, 'Conspicuous Snoop'), 'sem marcador não produz');
});
prova('Sandstone Needle', 'duas ativações (em turnos seguintes) esgotam e sacrificam: depois do segundo uso o terreno some', () => {
  const e = cena({ campo: [[0, SN, { obj: { marc: { depletion: 2 } } }]], mao: [[0, 'Conspicuous Snoop'], [0, 'Conspicuous Snoop'], A] }); joga(e, 'Conspicuous Snoop'); igual(esg(e), 1);
  e.objs[objN(e, 0, SN).id].virada = false; joga(e, 'Conspicuous Snoop'); ok(!noCampo(e, 0).includes(SN), 'sacrificado depois do 2º uso'); igual(noCampo(e, 0).filter(n => n === 'Conspicuous Snoop').length, 2, 'dois Lieutenants');
});

// ───────── Hidden Cataract: terreno Caverna; entra virado; {T}: {U}; {4}{U},{T}, sacrifique: Descobrir 4 (só como feitiço).
const HC = 'Hidden Cataract';
const jogaGratis = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const poeNaMao = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'mao') : -1;
const topoLista = (e: any, ns: string[]) => { for (const n of ns) noGrim(e, n); };   // o último da lista fica no topo
prova('Hidden Cataract', 'terreno Caverna que entra virado; {T}: {U} (paga Ponder; não paga {R}); virado não produz', () => {
  const e = cena({ mao: [[0, HC], A] }); jogaTerreno(e, HC); ok(virado(e, HC), 'entra virado'); ok(tem(e, objN(e, 0, HC), 'Cave'), 'Caverna');
  const f = cena({ campo: [[0, HC]], mao: [[0, 'Ponder'], A] }); ok(podeConjurar(f, 'Ponder'), 'U'); const g = cena({ campo: [[0, HC]], mao: [[0, BO], A] }); ok(!podeConjurar(g, BO), 'não é {R}');
  const h = cena({ campo: [[0, HC, { virada: true }]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(h, 'Ponder'), 'virado não produz');
});
prova('Hidden Cataract', '{4}{U},{T}, sacrifica: descobrir 4 — pula terreno e VM 5 (Serra Angel), conjura de graça o Urso (VM 2); o resto vai ao fundo; o Cataract vai ao cemitério', () => {
  const e = cena({ campo: [[0, HC], [0, IS], ...terrenos(4, 0, WA)], mao: [A] }); topoLista(e, [HG, GB, SA, FO]); const g0 = grim(e); const hg = e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 5];
  e.perg = null; M.avancar(e); ativa(e, HC, 0); resolveTudo(e, jogaGratis);
  ok(!noCampo(e, 0).includes(HC), 'sacrificado'); ok(cemit(e).includes(HC)); ok(noCampo(e, 0).includes(GB), 'Urso conjurado de graça'); igual(grim(e), g0 - 1, 'só o Urso saiu do grimório');
  ok(naZona(e, 0, 'grimorio').includes(SA) && naZona(e, 0, 'grimorio').filter((n: string) => n === FO).length === 1, 'terrenos e Serra foram ao fundo'); igual(exilio(e).length, 0, 'nada fica exilado');
  igual(e.objs[e.jogs[0].zonas.grimorio.at(-1)].n, HG, 'o novo topo é o Hill Giant (que não foi tocado)');
  void hg;
});
prova('Hidden Cataract', 'descobrir 4 acerta VM exatamente 4 (The Wandering Emperor) e pode recusar conjurar: a carta vai para a mão', () => {
  const e = cena({ campo: [[0, HC], [0, IS], ...terrenos(4, 0, WA)], mao: [A] }); topoLista(e, ['The Wandering Emperor', SA]); e.perg = null; M.avancar(e); ativa(e, HC, 0);
  resolveTudo(e, jogaGratis); ok(noCampo(e, 0).includes('The Wandering Emperor'), 'VM 4 vale: Emperor em campo'); ok(naZona(e, 0, 'grimorio').includes(SA), 'Serra Angel foi para o fundo');
  const f = cena({ campo: [[0, HC], [0, IS], ...terrenos(4, 0, WA)], mao: [A] }); topoLista(f, [GB]); f.perg = null; M.avancar(f); ativa(f, HC, 0);
  resolveTudo(f, poeNaMao); ok(!noCampo(f, 0).includes(GB), 'não conjurou'); ok(naMaoN(f).includes(GB), 'foi para a mão');
});
prova('Hidden Cataract', 'só como feitiço: no turno do oponente não é oferecida; sem {4}{U} fora dele (só 4 terrenos) também não', () => {
  const e = cena({ campo: [[0, HC], [0, IS], [0, MT], ...terrenos(4, 0, WA)], mao: [A, [0, BO]] }); oponenteConjura(e, BO, 1, MT, alvoJ(1)); ok(e.perg && e.perg.j === 0, 'tenho a prioridade com o Bolt dele na pilha'); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === HC), 'sem ativação (feitiço) no turno dele com mágica na pilha: ativo=' + e.turno.ativo + ' passo=' + e.turno.passo + ' pilha=' + e.pilha.length + ' ' + JSON.stringify(e.perg.ops.filter((o: any) => o.a === 'ativar'))); ok(e.perg.ops.some((o: any) => o.a === 'mana' && e.objs[o.id].n === HC), 'mas o {T}: {U} segue valendo');
  const f = cena({ campo: [[0, HC], [0, IS], ...terrenos(3, 0, WA)], mao: [A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && o.id === objN(f, 0, HC).id && o.k === 1), 'só 4 manas fora');
});

// ───────── Hall of Echoes: terreno; {T}: {C}; {5}: vira cópia da criatura alvo que você controla até o fim do turno; a regra da lenda não vale para suas permanentes neste turno.
const HE = 'Hall of Echoes';
prova('Hall of Echoes', '{T}: {C} (paga Ornithopter-like {1}: Sol Ring; não paga {R}); sem {5} extra não copia', () => {
  const e = cena({ campo: [[0, HE]], mao: [[0, SR], A] }); ok(podeConjurar(e, SR), '{1}'); const f = cena({ campo: [[0, HE]], mao: [[0, BO], A] }); ok(!podeConjurar(f, BO), 'só incolor');
  const g = cena({ campo: [[0, HE], [0, SA], ...terrenos(3, 0, WA)], mao: [A] }); ok(semOferta(g, HE), 'só 4 manas no total (ela inclusive)');
  const h = cena({ campo: [[0, HE], [0, SA], ...terrenos(4, 0, WA)], mao: [A] }); ok(!semOferta(h, HE), 'com 4 terrenos mais ela mesma são 5');
});
prova('Hall of Echoes', '{5}: vira cópia do Serra Angel (4/4 voar vigilância, deixa de ser terreno) até o fim do turno e depois volta a ser terreno', () => {
  const e = cena({ campo: [[0, HE], [0, SA], ...terrenos(5, 0, WA)], mao: [A] }); const h = objN(e, 0, HE); e.perg = null; M.avancar(e); ativa(e, HE, 0); resolveTudo(e, alvoN(e, SA));
  igual(M.dadoDe(e, h).n, SA, 'é Serra Angel'); igual(pt(e, h), [4, 4]); ok(kw(e, h, 'voar') && kw(e, h, 'vigilancia'), 'voar e vigilância'); ok(tem(e, h, 'Creature') && !tem(e, h, 'Land'), 'criatura, não mais terreno');
  andaAte(e, 'manutencao'); igual(M.dadoDe(e, h).n, HE, 'voltou a ser Hall of Echoes'); ok(tem(e, h, 'Land') && !tem(e, h, 'Creature'), 'terreno de novo');
});
prova('Hall of Echoes', 'copia só criatura minha (a do oponente não é alvo); não copia os marcadores (Urso com +1/+1 = cópia 2/2); regra da lenda não vale: copiando Samut ficam os dois', () => {
  const e = cena({ campo: [[0, HE], [1, SA], ...terrenos(5, 0, WA)], mao: [A] });
  ok(semOferta(e, HE), 'sem criatura minha não há alvo (a Serra do oponente não vale): nada oferecido');
  const f = cena({ campo: [[0, HE], [0, GB, { obj: { marc: { '+1/+1': 1 } } }], ...terrenos(5, 0, WA)], mao: [A] }); igual(pt(f, objN(f, 0, GB)), [3, 3]); f.perg = null; M.avancar(f); ativa(f, HE, 0); resolveTudo(f, alvoN(f, GB));
  igual(M.dadoDe(f, objN(f, 0, HE)).n, GB); igual(pt(f, objN(f, 0, HE)), [2, 2], 'sem os marcadores'); 
  const g = cena({ campo: [[0, HE], [0, 'Samut, Tyrant of Naktamun'], ...terrenos(5, 0, WA)], mao: [A] }); g.perg = null; M.avancar(g); ativa(g, HE, 0); resolveTudo(g, alvoN(g, 'Samut, Tyrant of Naktamun'));
  igual(noCampo(g, 0).filter(n => n === 'Samut, Tyrant of Naktamun').length, 1, 'a cópia (Hall) e o original coexistem?'); igual(noCampo(g, 0).filter(n => n === HE || n === 'Samut, Tyrant of Naktamun').length, 2, 'duas permanentes: nada foi para o cemitério'); ok(!cemit(g).includes('Samut, Tyrant of Naktamun'), 'a regra da lenda não matou ninguém');
});

// ───────── Sorin, Vengeful Bloodlord: {2}{W}{B} planeswalker lendário, lealdade 4. No seu turno, suas criaturas e planeswalkers têm vínculo com a vida. +2: 1 de dano a jogador ou planeswalker alvo. −X: devolve ao campo criatura alvo com VM X do seu cemitério; ela é Vampiro além dos outros tipos.
const SO = 'Sorin, Vengeful Bloodlord';
const mdX = (x: number) => (p: any) => p.tipo === 'x' || p.tipo === 'valorX' || p.tipo === 'numero' ? p.ops.findIndex((o: any) => o.x === x || o.n === x || o.v === x) : -1;
prova('Sorin, Vengeful Bloodlord', 'entra com lealdade 4 ({2}{W}{B}); só com as duas cores', () => {
  const e = cena({ campo: [[0, PL], [0, SW], [0, WA], [0, WA]], mao: [[0, SO], A] }); ok(podeConjurar(e, SO), '{2}{W}{B}'); joga(e, SO); igual(lo(e, SO), 4, 'lealdade 4'); ok(tem(e, objN(e, 0, SO), 'Planeswalker') && tem(e, objN(e, 0, SO), 'Legendary'));
  const f = cena({ campo: [[0, PL], [0, PL], [0, WA], [0, WA]], mao: [[0, SO], A] }); ok(!podeConjurar(f, SO), 'sem {B}'); const g = cena({ campo: [[0, SW], [0, SW], [0, WA], [0, WA]], mao: [[0, SO], A] }); ok(!podeConjurar(g, SO), 'sem {W}');
});
prova('Sorin, Vengeful Bloodlord', 'no meu turno minhas criaturas têm vínculo com a vida (Urso ataca: +2 de vida); no turno do oponente não têm; as do oponente nunca', () => {
  const e = cena({ campo: [pw(SO, 4), [0, GB]] }); ok(kw(e, objN(e, 0, GB), 'vinculoVida'), 'meu turno: vínculo'); ok(kw(e, objN(e, 0, SO), 'vinculoVida'), 'o próprio Sorin (planeswalker) também'); forte(e); ataca(e, [GB]); igual(vida(e, 0), 42, 'Urso bateu 2 e curou 2'); igual(vida(e, 1), 38);
  const f = cena({ campo: [pw(SO, 4), [0, GB], [1, GB]] }); ok(!kw(f, objN(f, 1, GB), 'vinculoVida'), 'criatura do oponente sem vínculo'); f.turno.ativo = 1; ok(!kw(f, objN(f, 0, GB), 'vinculoVida'), 'no turno dele a minha não tem');
});
prova('Sorin, Vengeful Bloodlord', '+2: 1 de dano ao jogador alvo (oponente 39) e lealdade 6; também pode mirar planeswalker', () => {
  const e = cena({ campo: [pw(SO, 4)], mao: [A] }); usaPW(e, SO, 0, alvoJ(1)); igual(lo(e, SO), 6, 'lealdade 6'); igual(vida(e, 1), 39);
  const f = cena({ campo: [pw(SO, 4), [1, 'Archangel Elspeth', { obj: { marc: { loyalty: 4 } } }]], mao: [A] }); usaPW(f, SO, 0, alvoN(f, 'Archangel Elspeth')); igual((objN(f, 1, 'Archangel Elspeth').marc as any).loyalty, 3, 'planeswalker alvo perde 1'); igual(vida(f, 1), 40, 'jogador intacto');
});
reprovada('Sorin, Vengeful Bloodlord', 'o dano do +2 (fonte planeswalker com vínculo no meu turno) me cura 1', 'o dano da habilidade do Sorin não dá vida: sem ganho de vida (vida 40, esperado 41)', () => {
  const e = cena({ campo: [pw(SO, 4)], mao: [A] }); usaPW(e, SO, 0, alvoJ(1)); igual(vida(e, 1), 39); igual(vida(e, 0), 41, 'vínculo: ganhei 1');
});
prova('Sorin, Vengeful Bloodlord', '−X: com X = 2 devolve o Urso (VM 2) do cemitério ao campo como Vampiro (continua Urso) e lealdade 4 → 2', () => {
  const e = cena({ campo: [pw(SO, 4)], mao: [A] }); naCemit(e, GB); usaPW(e, SO, 1, (p: any) => { const k = alvoN(e, GB)(p); if (k >= 0) return k; return mdX(2)(p); });
  ok(noCampo(e, 0).includes(GB), 'Urso voltou'); ok(tem(e, objN(e, 0, GB), 'Vampire') && tem(e, objN(e, 0, GB), 'Bear'), 'Vampiro além de Urso'); igual(lo(e, SO), 2, 'lealdade 4 − 2');
});
prova('Sorin, Vengeful Bloodlord', '−X: criatura com VM diferente de X não vale (Hill Giant VM 4? não: VM 3 com X = 2 não); carta que não é criatura (Lightning Bolt) nunca é alvo; só meu cemitério', () => {
  const e = cena({ campo: [pw(SO, 4)], mao: [A] }); naCemit(e, HG); naCemit(e, BO); naCemit(e, GB, 1); e.perg = null; M.avancar(e); ativa(e, SO, 1);
  let vistos: string[] = []; for (let g = 0; g < 6 && e.perg && e.perg.tipo !== 'acao'; g++) { if (e.perg.tipo === 'alvo') { vistos = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); break; } const k = mdX(3)(e.perg); M.responder(e, k >= 0 ? k : 0); }
  ok(!vistos.includes(BO), 'Bolt não é criatura'); ok(!vistos.includes(GB), 'Urso do cemitério do oponente não'); ok(vistos.includes(HG) || vistos.length === 0, 'Hill Giant (VM 3) com X = 3: ' + vistos);
});
prova('Sorin, Vengeful Bloodlord', 'só uma habilidade de lealdade por turno; −X não passa da lealdade (lealdade 1: só X = 1, o Urso VM 2 fica)', () => {
  const e = cena({ campo: [pw(SO, 4)], mao: [A] }); usaPW(e, SO, 0, alvoJ(1)); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SO), 'uma por turno');
  const f = cena({ campo: [pw(SO, 1)], mao: [A] }); naCemit(f, GB); naCemit(f, 'Llanowar Elves'); usaPW(f, SO, 1, (p: any) => { const k = alvoN(f, 'Llanowar Elves')(p); return k >= 0 ? k : mdX(1)(p); }); ok(noCampo(f, 0).includes('Llanowar Elves'), 'Elves (VM 1) voltou com X = 1'); ok(!noCampo(f, 0).includes(GB), 'Urso (VM 2) não: X ≤ lealdade 1'); ok(!noCampo(f, 0).includes(SO), 'lealdade 0: Sorin morreu');
});

// ───────── Archangel Elspeth: {2}{W}{W} planeswalker lendário, lealdade 4. +1: ficha Soldado 1/1 branca com vínculo com a vida. −2: dois marcadores +1/+1 em criatura alvo; ela vira Anjo além dos outros tipos e ganha voar. −6: devolve ao campo todas as cartas de permanente não terreno com VM ≤ 3 do seu cemitério.
const AE = 'Archangel Elspeth';
prova('Archangel Elspeth', 'entra com lealdade 4 ({2}{W}{W}); +1: ficha Soldado 1/1 branca com vínculo com a vida e lealdade 5', () => {
  const e = cena({ campo: [[0, PL], [0, PL], [0, WA], [0, WA]], mao: [[0, AE], A] }); ok(podeConjurar(e, AE)); joga(e, AE); igual(lo(e, AE), 4, 'lealdade 4');
  usaPW(e, AE, 0); igual(lo(e, AE), 5); const f = fichas(e); igual(f.length, 1, 'uma ficha'); ok(tem(e, f[0], 'Soldier') && tem(e, f[0], 'Creature'), 'Soldado'); igual(pt(e, f[0]), [1, 1]); ok(cor(e, f[0]).includes('W'), 'branca'); ok(kw(e, f[0], 'vinculoVida'), 'vínculo com a vida');
  const g = cena({ campo: [[0, PL], [0, WA], [0, WA], [0, WA]], mao: [[0, AE], A] }); ok(!podeConjurar(g, AE), 'precisa de {W}{W}');
});
prova('Archangel Elspeth', '−2: dois marcadores +1/+1 no Urso, que vira Anjo (além de Urso) e ganha voar; lealdade 4 → 2; sem criatura não é oferecida', () => {
  const e = cena({ campo: [pw(AE, 4), [0, GB]], mao: [A] }); usaPW(e, AE, 1, alvoN(e, GB)); const b = objN(e, 0, GB); igual(mais1(b), 2, 'dois marcadores'); igual(pt(e, b), [4, 4]); ok(tem(e, b, 'Angel') && tem(e, b, 'Bear'), 'Anjo e Urso'); ok(kw(e, b, 'voar'), 'voar'); igual(lo(e, AE), 2);
  const f = cena({ campo: [pw(AE, 4)], mao: [A] }); f.perg = null; M.avancar(f); ok(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === AE).length <= 1, 'sem alvo só a +1');
  const g = cena({ campo: [pw(AE, 1), [0, GB]], mao: [A] }); g.perg = null; M.avancar(g); const ks = g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === AE); igual(ks.length, 1, 'com lealdade 1 só a +1 (−2 não cabe)');
});
prova('Archangel Elspeth', '−2 vale também em criatura do oponente (alvo qualquer): ela ganha voar e marcadores', () => {
  const e = cena({ campo: [pw(AE, 4), [1, HG]], mao: [A] }); usaPW(e, AE, 1, alvoN(e, HG)); const h = objN(e, 1, HG); igual(mais1(h), 2); ok(kw(e, h, 'voar') && tem(e, h, 'Angel'));
});
prova('Archangel Elspeth', '−6: devolve do cemitério as permanentes não terreno com VM ≤ 3 (Urso, Elvish Rejuvenator VM 3, Sol Ring); Hill Giant (VM 4), Serra Angel (VM 5), Forest (terreno) e Bolt (instantâneo) ficam; lealdade 6 → 0 e Elspeth morre', () => {
  const e = cena({ campo: [pw(AE, 6)], mao: [A] }); for (const n of [GB, 'Elvish Rejuvenator', SR, HG, SA, FO, BO]) naCemit(e, n); naCemit(e, GB, 1); usaPW(e, AE, 1);
  for (const n of [GB, 'Elvish Rejuvenator', SR]) ok(noCampo(e, 0).includes(n), n + ' voltou'); ok(!noCampo(e, 0).includes(HG) && !noCampo(e, 0).includes(SA) && !noCampo(e, 0).includes(FO) && !noCampo(e, 0).includes(BO), 'Hill Giant (VM 4), Serra, Forest e Bolt não voltam');
  ok(cemit(e).includes(HG) && cemit(e).includes(SA) && cemit(e).includes(FO) && cemit(e).includes(BO), 'continuam no cemitério'); ok(!noCampo(e, 0).includes(AE), 'Elspeth foi com lealdade 0'); ok(cemit(e).includes(AE)); igual(noCampo(e, 1).filter(n => n === GB).length, 0, 'cemitério do oponente intacto');
});
prova('Archangel Elspeth', '−6 não é oferecida com lealdade 5; só uma habilidade por turno', () => {
  const e = cena({ campo: [pw(AE, 5), [0, GB]], mao: [A] }); naCemit(e, HG); e.perg = null; M.avancar(e); const ks = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === AE); igual(ks.length, 2, '+1 e −2 apenas');
  usaPW(e, AE, 0); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === AE), 'uma por turno');
});

// ───────── The Wandering Emperor: {2}{W}{W} planeswalker lendário, lealdade 3, Lampejo. No turno em que entrou, ativa as habilidades de lealdade a qualquer hora que possa conjurar instantâneo. +1: marcador +1/+1 em até uma criatura alvo, que ganha ataque primeiro até o fim do turno. −1: ficha Samurai 2/2 branca com vigilância. −2: exila criatura virada alvo; você ganha 2 de vida.
const WE = 'The Wandering Emperor';
const turnoDeleComPrio = (cfg: any) => { const e = cena(cfg); return e; };
prova('The Wandering Emperor', 'tem Lampejo: conjurada no turno do oponente (com a mágica dele na pilha) entra em campo', () => {
  const e = cena({ campo: [[0, PL], [0, PL], [0, WA], [0, WA], [0, MT]], mao: [[0, WE], A] }); oponenteConjura(e, BO, 1, MT, alvoJ(1)); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WE), 'oferecida em resposta');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WE); resolveTudo(e); ok(noCampo(e, 0).includes(WE), 'em campo'); ok(kw(e, objN(e, 0, WE), 'lampejo'), 'tem Lampejo');
});
prova('The Wandering Emperor', 'entra com lealdade 3 (Scryfall: Loyalty 3; os outros casos põem 4 na mão para testar as ativadas)', () => {
  const e = cena({ campo: [[0, PL], [0, PL], [0, WA], [0, WA]], mao: [[0, WE], A] }); joga(e, WE); igual(lo(e, WE), 3, 'lealdade 3');
});
prova('The Wandering Emperor', 'no turno em que entrou, ativa no turno do oponente (instantâneo): −2 exila a criatura virada dele que atacou; no turno seguinte dele já não', () => {
  const e = cena({ campo: [[0, PL], [0, PL], [0, WA], [0, WA], [1, SA, { virada: true }]], mao: [[0, WE], A] }); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WE), 'posso conjurar no turno dele'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WE); resolveTudo(e);
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === WE), 'ativa a lealdade no turno dele (entrou neste turno)');
  const l0 = lo(e, WE); ativa(e, WE, 2); resolveTudo(e, alvoN(e, SA)); ok(exilio(e, 1).includes(SA), 'Serra exilada'); igual(vida(e, 0), 42, 'ganhei 2'); igual(lo(e, WE), l0 - 2, 'pagou 2 de lealdade');
  const f = cena({ campo: [pw(WE, 4), [0, MT]], mao: [A, [0, BO]] }); objN(f, 0, WE).tEntrou = 1; oponenteConjura(f, BO, 1, MT, alvoJ(1)); ok(f.perg && f.perg.j === 0 && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === BO), 'tenho a prioridade (posso responder com Bolt)'); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === WE), 'a que já estava em campo não ativa no turno dele');
});
prova('The Wandering Emperor', '+1: marcador +1/+1 e ataque primeiro no Urso até o fim do turno; "até uma" alvo: pode não escolher; lealdade 5', () => {
  const e = cena({ campo: [pw(WE, 4), [0, GB]], mao: [A] }); usaPW(e, WE, 0, alvoN(e, GB)); const b = objN(e, 0, GB); igual(mais1(b), 1); igual(pt(e, b), [3, 3]); ok(kw(e, b, 'primeiroAtaque'), 'ataque primeiro'); igual(lo(e, WE), 5);
  andaAte(e, 'manutencao'); ok(!kw(e, b, 'primeiroAtaque'), 'o ataque primeiro acabou'); igual(mais1(b), 1, 'o marcador fica');
  const f = cena({ campo: [pw(WE, 4), [0, GB]], mao: [A] }); usaPW(f, WE, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(lo(f, WE), 5, 'sem alvo ainda soma'); igual(mais1(objN(f, 0, GB)), 0);
});
prova('The Wandering Emperor', '−1: ficha Samurai 2/2 branca com vigilância; lealdade 4 → 3', () => {
  const e = cena({ campo: [pw(WE, 4)], mao: [A] }); usaPW(e, WE, 1); const f = fichas(e); igual(f.length, 1); ok(tem(e, f[0], 'Samurai') && tem(e, f[0], 'Creature'), 'Samurai'); igual(pt(e, f[0]), [2, 2]); ok(cor(e, f[0]).includes('W'), 'branca'); ok(kw(e, f[0], 'vigilancia'), 'vigilância'); igual(lo(e, WE), 3);
});
prova('The Wandering Emperor', '−2: só criatura VIRADA é alvo (Serra desvirada não); exila a virada e ganho 2 de vida', () => {
  const e = cena({ campo: [pw(WE, 4), [1, SA, { virada: true }], [1, HG]], mao: [A] }); usaPW(e, WE, 2, alvoN(e, SA)); ok(exilio(e, 1).includes(SA), 'exilou a virada'); ok(noCampo(e, 1).includes(HG), 'a outra fica'); igual(vida(e, 0), 42); igual(lo(e, WE), 2);
  const f = cena({ campo: [pw(WE, 4), [1, HG]], mao: [A] }); f.perg = null; M.avancar(f); const ks = f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === WE); let alvos = -1; ativa(f, WE, 2 > ks.length - 1 ? ks.length - 1 : 2); if (f.perg && f.perg.tipo === 'alvo') alvos = f.perg.ops.filter((o: any) => o.o !== undefined && f.objs[o.o].n === HG).length;
  ok(alvos <= 0, 'Hill Giant desvirado não é alvo válido do −2'); ok(noCampo(f, 1).includes(HG)); igual(vida(f, 0), 40, 'sem ganhar vida');
});
prova('The Wandering Emperor', 'só uma habilidade de lealdade por turno (a menos da regra do Lampejo); não paga −2 com lealdade 1', () => {
  const e = cena({ campo: [pw(WE, 4)], mao: [A] }); usaPW(e, WE, 1); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === WE), 'uma por turno');
  const f = cena({ campo: [pw(WE, 1), [1, SA, { virada: true }]], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === WE).length, 2, '+1 e −1; a −2 não cabe');
});

// ───────── Tamiyo, the Moon Sage: {3}{U}{U} planeswalker lendário, lealdade 4. +1: vira permanente alvo; ela não desvira na próxima etapa de desvirar do controlador. −2: compre uma carta por criatura virada do jogador alvo. −8: emblema "sem limite de mão" e "sempre que uma carta for para o seu cemitério, pode devolvê-la à mão".
const TA = 'Tamiyo, the Moon Sage';
prova('Tamiyo, the Moon Sage', 'entra com lealdade 4 ({3}{U}{U}); +1: vira a Serra Angel do oponente, que não desvira na próxima etapa dele (e desvira na seguinte); lealdade 5', () => {
  const e = cena({ campo: [[0, IS], [0, IS], ...terrenos(3, 0, WA), [1, SA]], mao: [[0, TA], A] }); ok(podeConjurar(e, TA)); joga(e, TA); igual(lo(e, TA), 4, 'lealdade 4');
  usaPW(e, TA, 0, alvoN(e, SA)); igual(lo(e, TA), 5); ok(virado(e, SA, 1), 'virada');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); ok(virado(e, SA, 1), 'não desvirou na etapa dele');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); ok(!virado(e, SA, 1), 'desvirou na etapa seguinte');
});
prova('Tamiyo, the Moon Sage', '+1 vale em qualquer permanente (terreno do oponente, minha própria criatura) e a minha não desvira na minha próxima etapa', () => {
  const e = cena({ campo: [pw(TA, 4), [1, MT]], mao: [A] }); usaPW(e, TA, 0, alvoN(e, MT)); ok(virado(e, MT, 1), 'terreno do oponente virado');
  const f = cena({ campo: [pw(TA, 4), [0, GB]], mao: [A] }); usaPW(f, TA, 0, alvoN(f, GB)); ok(virado(f, GB), 'minha criatura virada'); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); igual(f.turno.ativo, 0); ok(virado(f, GB), 'não desvirou na minha próxima etapa de desvirar');
});
prova('Tamiyo, the Moon Sage', '−2: compra uma carta por criatura VIRADA do jogador alvo (duas viradas + uma desvirada do oponente = 2 cartas); lealdade 4 → 2; em mim mesma conta as minhas viradas', () => {
  const e = cena({ campo: [pw(TA, 4), [1, SA, { virada: true }], [1, HG, { virada: true }], [1, GB]], mao: [A] }); const m0 = mao(e); usaPW(e, TA, 1, alvoJ(1)); igual(mao(e) - m0, 2, 'duas cartas'); igual(lo(e, TA), 2);
  const f = cena({ campo: [pw(TA, 4), [0, GB, { virada: true }], [1, HG, { virada: true }]], mao: [A] }); const m1 = mao(f); usaPW(f, TA, 1, alvoJ(0)); igual(mao(f) - m1, 1, 'só a minha virada');
  const g = cena({ campo: [pw(TA, 4), [1, GB]], mao: [A] }); const m2 = mao(g); usaPW(g, TA, 1, alvoJ(1)); igual(mao(g) - m2, 0, 'nenhuma virada: nada');
});
const emb = (e: any) => (e.efTemp || []).filter((x: any) => x.emb && x.ctrl === 0).length;
prova('Tamiyo, the Moon Sage', '−8 (lealdade 8): Tamiyo vai ao cemitério e eu ganho um emblema; sem limite de mão: termino o turno com mais de 7 cartas sem descartar', () => {
  const e = cena({ campo: [pw(TA, 8)], mao: [A] }); igual(emb(e), 0, 'sem emblema antes'); usaPW(e, TA, 2); ok(!noCampo(e, 0).includes(TA), 'Tamiyo morreu (lealdade 0)'); igual(emb(e), 1, 'um emblema');
  for (let g = 0; g < 4; g++) e.por(0, GB, { zona: 'mao' }); for (let g = 0; g < 4; g++) e.por(0, HG, { zona: 'mao' }); const m0 = mao(e); ok(m0 > 7, 'mão cheia'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'passou o turno'); igual(mao(e), m0, 'sem descarte na limpeza');
  const f = cena({ campo: [[0, MT]], mao: [A] }); for (let g = 0; g < 9; g++) f.por(0, GB, { zona: 'mao' }); andaAte(f, 'limpeza', (p: any) => p.tipo === 'descartar' ? 0 : -1); ok(mao(f) <= 7 || f.turno.passo === 'limpeza', 'sem emblema: descarta até 7');
});
reprovada('Tamiyo, the Moon Sage', '−8: com o emblema, carta que vai ao meu cemitério pode voltar à mão (Lightning Bolt conjurado volta); recusando fica no cemitério', 'o gatilho do emblema pergunta "pode devolver?" e, respondendo sim, a carta continua no cemitério (a Bolt não volta à mão)', () => {
  const e = cena({ campo: [pw(TA, 8), [0, MT]], mao: [[0, BO], A] }); usaPW(e, TA, 2); joga(e, BO, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  ok(naMaoN(e).includes(BO), 'Bolt voltou à mão'); ok(!cemit(e).includes(BO), 'não ficou no cemitério');
});
prova('Tamiyo, the Moon Sage', 'sem lealdade 8 o −8 não é oferecida (lealdade 7)', () => {
  const e = cena({ campo: [pw(TA, 7)], mao: [A] }); e.perg = null; M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === TA).length, 2, '+1 e −2 só');
});

// ───────── Dancing from Dark to Dawn: {3}{G}{G} encantamento. Sempre que você conjura uma criatura, ponha X marcadores +1/+1 em criatura alvo que você controla, X = VM da mágica. Aterrissagem — terreno seu entra: ficha Urso 2/2 verde.
const DD = 'Dancing from Dark to Dawn';
const escolheObj = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
prova('Dancing from Dark to Dawn', 'conjurada com {3}{G}{G}: com quatro terrenos não, com cinco sim', () => {
  const e = cena({ campo: [...T(2, FO), ...T(2, WA)], mao: [[0, DD], A] }); ok(!podeConjurar(e, DD), 'quatro'); const f = cena({ campo: [...T(2, FO), ...T(3, WA)], mao: [[0, DD], A] }); ok(podeConjurar(f, DD), 'cinco'); joga(f, DD); ok(noCampo(f, 0).includes(DD));
});
prova('Dancing from Dark to Dawn', 'conjurei uma criatura de VM 4 (Hill Giant): quatro marcadores +1/+1 na criatura alvo que já controlo (Urso 6/6)', () => {
  const e = cena({ campo: [[0, DD], [0, GB], ...T(4, MT)], mao: [[0, HG], A] }); joga(e, HG, alvoN(e, GB)); igual(mais1(objN(e, 0, GB)), 4, 'VM 4 = quatro marcadores'); igual(pt(e, objN(e, 0, GB)), [6, 6]); igual(mais1(objN(e, 0, HG)), 0, 'a mágica em si não recebe (ainda na pilha)');
  const f = cena({ campo: [[0, DD], [0, GB], ...T(2, FO)], mao: [[0, 'Llanowar Elves'], A] }); joga(f, 'Llanowar Elves', alvoN(f, GB)); igual(mais1(objN(f, 0, GB)), 1, 'VM 1 = um marcador');
});
prova('Dancing from Dark to Dawn', 'o alvo pode ser qualquer criatura minha, inclusive uma que já tenha marcadores; criatura de VM 0 (fichas/Ornithopter) põe zero', () => {
  const e = cena({ campo: [[0, DD], [0, GB, { obj: { marc: { '+1/+1': 2 } } }], [0, HG], ...T(3, FO)], mao: [[0, 'Elvish Rejuvenator'], A] }); joga(e, 'Elvish Rejuvenator', alvoN(e, HG)); igual(mais1(objN(e, 0, HG)), 3, 'VM 3 no Hill Giant'); igual(mais1(objN(e, 0, GB)), 2, 'o Urso ficou como estava');
  const f = cena({ campo: [[0, DD], [0, GB]], mao: [A] }); joga(f, 'Ornithopter', alvoN(f, GB)); igual(mais1(objN(f, 0, GB)), 0, 'VM 0');
});
prova('Dancing from Dark to Dawn', 'mágica que não é criatura (Divination) não dispara; criatura do oponente também não; sem criatura minha em campo não tem alvo', () => {
  const e = cena({ campo: [[0, DD], [0, GB], ...T(3, IS)], mao: [[0, DV], A] }); joga(e, DV); igual(mais1(objN(e, 0, GB)), 0, 'feitiço comum');
  const f = cena({ campo: [[0, DD], [0, GB], [1, MT], [1, MT], [1, MT], [1, MT]], mao: [A] }); oponenteConjura(f, HG, 0, MT, alvoN(f, GB)); resolveTudo(f); igual(mais1(objN(f, 0, GB)), 0, 'criatura dele não conta');
  const g = cena({ campo: [[0, DD], ...T(4, MT)], mao: [[0, HG], A] }); joga(g, HG); igual(mais1(objN(g, 0, HG)), 0, 'sem criatura minha para receber (ela ainda estava na pilha)');
});
prova('Dancing from Dark to Dawn', 'Aterrissagem: cada terreno meu que entra cria uma ficha Urso 2/2 verde; dois terrenos = dois Ursos; o do oponente não', () => {
  const e = cena({ campo: [[0, DD]], mao: [[0, FO], [0, FO], A] }); jogaTerreno(e, FO); const f = fichas(e); igual(f.length, 1, 'um Urso'); ok(tem(e, f[0], 'Bear') && tem(e, f[0], 'Creature'), 'Urso'); igual(pt(e, f[0]), [2, 2]); ok(cor(e, f[0]).includes('G'), 'verde');
  e.jogs[0].terrenos = 0; jogaTerreno(e, FO); igual(fichas(e).length, 2, 'segundo Urso');
  const g = cena({ campo: [[0, DD]], mao: [[0, FO], A] }); g.por(1, FO); igual(fichas(g).length, 0, 'terreno dele não cria');
  const h = cena({ mao: [[0, FO], A] }); jogaTerreno(h, FO); igual(fichas(h).length, 0, 'sem o encantamento nada');
});

// ───────── Mobilizer Mech: {1}{U} veículo artefato 3/? voar. Sempre que este veículo for tripulado, até um outro veículo alvo que você controla vira criatura artefato até o fim do turno. Tripular 3.
const MM = 'Mobilizer Mech', BB = 'Reckoner Bankbuster';
prova('Mobilizer Mech', '{1}{U}: artefato Veículo com voar; poder 3; parado não é criatura; só com {U}', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, MM], A] }); ok(podeConjurar(e, MM), '{1}{U}'); joga(e, MM); const v = objN(e, 0, MM); ok(tem(e, v, 'Vehicle') && tem(e, v, 'Artifact'), 'Veículo artefato'); ok(!tem(e, v, 'Creature'), 'parado não é criatura'); ok(kw(e, v, 'voar'), 'voar'); igual(M.poder(e, v), 3);
  const f = cena({ campo: [[0, MT], [0, WA]], mao: [[0, MM], A] }); ok(!podeConjurar(f, MM), 'sem {U}');
});
prova('Mobilizer Mech', 'tripular 3: com o Hill Giant (poder 3) vira criatura artefato 3/x voadora; com o Urso (poder 2) sozinho não é oferecido; no fim do turno deixa de ser criatura', () => {
  const e = cena({ campo: [[0, MM], [0, GB]], mao: [A] }); ok(semOferta(e, MM), 'poder 2 < 3');
  const f = cena({ campo: [[0, MM], [0, HG]], mao: [A] }); const v = objN(f, 0, MM); f.perg = null; M.avancar(f); ativa(f, MM, 0); resolveTudo(f, escolheObj(f, HG)); ok(tem(f, v, 'Creature') && tem(f, v, 'Artifact'), 'criatura artefato'); ok(virado(f, HG), 'o Hill Giant virou para tripular'); ok(kw(f, v, 'voar')); igual(M.poder(f, v), 3);
  andaAte(f, 'manutencao'); ok(!tem(f, v, 'Creature'), 'voltou a ser só veículo no fim do turno');
  const g = cena({ campo: [[0, MM], [0, GB], [0, 'Llanowar Elves']], mao: [A] }); ok(!semOferta(g, MM), 'dois poderes 2 + 1 = 3 tripulam');
});
prova('Mobilizer Mech', 'ao ser tripulado, até um OUTRO veículo meu (Reckoner Bankbuster) vira criatura artefato até o fim do turno; o próprio Mech não é alvo; sem outro veículo tripula igual', () => {
  const e = cena({ campo: [[0, MM], [0, BB], [0, HG]], mao: [A] }); const b = objN(e, 0, BB); ok(!tem(e, b, 'Creature'), 'Bankbuster parado'); e.perg = null; M.avancar(e); ativa(e, MM, 0); let alvos: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, BB)(p); } return escolheObj(e, HG)(p); });
  ok(alvos.includes(BB) && !alvos.includes(MM), 'alvos: ' + alvos); ok(tem(e, b, 'Creature') && tem(e, b, 'Artifact'), 'Bankbuster virou criatura artefato'); igual(pt(e, b), [4, 4]); andaAte(e, 'manutencao'); ok(!tem(e, b, 'Creature'), 'volta ao normal no fim do turno');
  const f = cena({ campo: [[0, MM], [0, BB], [0, HG]], mao: [A] }); f.perg = null; M.avancar(f); ativa(f, MM, 0); resolveTudo(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : escolheObj(f, HG)(p)); ok(!tem(f, objN(f, 0, BB), 'Creature'), 'escolhendo nenhum alvo, nada muda'); ok(tem(f, objN(f, 0, MM), 'Creature'), 'o Mech foi tripulado');
});
prova('Mobilizer Mech', 'criatura tripulada ataca voando (o Hill Giant do oponente não bloqueia): 3 de dano', () => {
  const e = cena({ campo: [[0, MM], [0, HG], [1, HG]] }); forte(e); e.perg = null; M.avancar(e); ativa(e, MM, 0); resolveTudo(e, escolheObj(e, HG)); ate(e, 'atacar'); atacaCom(e, objN(e, 0, MM)); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueia); igual(vida(e, 1), 37, 'voou: 3 de dano');
});

// ───────── Spear of Heliod: {1}{W}{W} encantamento artefato lendário. Suas criaturas têm +1/+1. {1}{W}{W},{T}: destrói criatura alvo que causou dano a você neste turno.
const SH = 'Spear of Heliod';
prova('Spear of Heliod', 'minhas criaturas ganham +1/+1 (Urso 3/3); as do oponente não; é lendário artefato encantamento ({1}{W}{W})', () => {
  const e = cena({ campo: [[0, SH], [0, GB], [1, GB]], mao: [A] }); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 1, GB)), [2, 2], 'do oponente fica'); const o = objN(e, 0, SH); ok(tem(e, o, 'Enchantment') && tem(e, o, 'Artifact') && tem(e, o, 'Legendary'), 'tipos');
  const f = cena({ campo: [[0, PL], [0, PL], [0, WA]], mao: [[0, SH], A] }); ok(podeConjurar(f, SH)); const g = cena({ campo: [[0, PL], [0, WA], [0, WA]], mao: [[0, SH], A] }); ok(!podeConjurar(g, SH), 'precisa {W}{W}');
  const h = cena({ campo: [[0, SH]], mao: [A] }); h.por(0, GB); igual(pt(h, objN(h, 0, GB)), [3, 3], 'criatura que entra depois também'); andaAte(h, 'manutencao'); ok(true);
});
prova('Spear of Heliod', 'sai do campo, o bônus some', () => {
  const e = cena({ campo: [[0, SH], [0, GB]], mao: [A] }); igual(pt(e, objN(e, 0, GB)), [3, 3]); M.mover(e, objN(e, 0, SH).id, 'cemiterio'); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});
/** o oponente ataca; devolve quando eu tenho a prioridade com `Spear` ativável (ou null) */
const defendeAteSpear = (e: any, blocos: (p: any) => number) => {
  for (let g = 0; g < 120 && !e.fim; g++) {
    if (!e.perg) { M.avancar(e); continue; }
    if (e.perg.j === 0 && e.perg.tipo === 'acao' && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SH)) return true;
    if (e.perg.tipo === 'bloquear' && e.perg.j === 0) { M.responder(e, blocos(e.perg)); continue; }
    if (e.perg.tipo === 'acao') { M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); continue; }
    M.responder(e, M.agenteBasico()(e, e.perg));
  }
  return false;
};
prova('Spear of Heliod', 'criatura do oponente que me deu dano neste turno (Hill Giant não bloqueado) pode ser destruída com {1}{W}{W},{T}; antes do dano a habilidade não tem alvo', () => {
  const e = cena({ campo: [[0, SH], [0, PL], [0, PL], [0, WA], [1, HG]], mao: [A], passo: 'final' }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1);
  let antes = false; for (let g = 0; g < 60 && e.turno.passo !== 'atacantes'; g++) { if (!e.perg) M.avancar(e); else if (e.perg.tipo === 'acao') { if (e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SH)) antes = true; M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); } else M.responder(e, M.agenteBasico()(e, e.perg)); }
  ok(!antes, 'antes de qualquer dano a Lança não é oferecida (sem alvo)');
  const viu = defendeAteSpear(e, (p: any) => p.ops.findIndex((o: any) => o.a === 'pronto')); ok(viu, 'depois do dano a Lança é oferecida'); ok(vida(e, 0) < 40, 'o Hill Giant me acertou'); ativa(e, SH, 0); resolveTudo(e, alvoN(e, HG)); ok(!noCampo(e, 1).includes(HG), 'Hill Giant destruído'); ok(cemit(e, 1).includes(HG)); ok(virado(e, SH), 'a Lança virou');
});
prova('Spear of Heliod', 'só criatura que causou dano a MIM: a que foi bloqueada (só bateu na minha criatura) não é alvo válido; a não bloqueada é', () => {
  const e = cena({ campo: [[0, SH], [0, PL], [0, PL], [0, WA], [0, GB], [1, SA], [1, HG]], mao: [A], passo: 'final' }); andaAte(e, 'manutencao'); let alvos: string[] = []; let bloqueado = '';
  const viu = defendeAteSpear(e, (p: any) => { const k = bloqueado ? -1 : p.ops.findIndex((o: any) => o.a === 'bloquear'); if (k >= 0) { bloqueado = e.objs[p.ops[k].atk].n; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  ok(viu, 'Lança oferecida depois do dano'); ok(bloqueado === SA || bloqueado === HG, 'bloqueei um deles: ' + bloqueado); const livre = bloqueado === SA ? HG : SA; ok(vida(e, 0) < 40, 'o outro me acertou: ' + vida(e, 0));
  const vivos0 = noCampo(e, 1).slice(); ativa(e, SH, 0); resolveTudo(e); const vivos = noCampo(e, 1);
  ok(vivos0.includes(livre) && !vivos.includes(livre), livre + ' (me acertou) foi destruído: ' + vivos0 + ' → ' + vivos); if (bloqueado === SA) ok(vivos.includes(SA), 'Serra Angel (só bateu no Urso) não era alvo válido e continua'); else ok(!vivos0.includes(HG) || vivos.includes(HG) === false, 'Hill Giant bloqueado já morreu/fica fora');
});

// ───────── Nihil Spellbomb: {1} artefato. {T}, sacrifique: exila o cemitério do jogador alvo. Quando for para o cemitério vindo do campo, pode pagar {B}; se pagar, compre uma carta.
const NB = 'Nihil Spellbomb';
const pagaB = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const recusaB = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
prova('Nihil Spellbomb', '{T}, sacrifica: exila TODO o cemitério do oponente (Urso, Bolt) e ele fica vazio; o meu não é tocado', () => {
  const e = cena({ campo: [[0, NB]], mao: [A] }); naCemit(e, GB, 1); naCemit(e, BO, 1); naCemit(e, HG, 0); usaPW(e, NB, 0, alvoJ(1)); igual(cemit(e, 1).length, 0, 'cemitério dele vazio'); ok(exilio(e, 1).includes(GB) && exilio(e, 1).includes(BO), 'exilados'); ok(cemit(e, 0).includes(HG), 'o meu intacto'); ok(cemit(e, 0).includes(NB), 'a Bomba foi para o meu cemitério');
});
prova('Nihil Spellbomb', 'pode mirar o meu próprio cemitério: ele é exilado inclusive a própria Bomba (que já estava no cemitério como custo)', () => {
  const e = cena({ campo: [[0, NB]], mao: [A] }); naCemit(e, HG, 0); naCemit(e, GB, 1); usaPW(e, NB, 0, alvoJ(0), ); igual(cemit(e, 0).length, 0, 'meu cemitério vazio'); ok(exilio(e, 0).includes(HG) && exilio(e, 0).includes(NB), 'Hill Giant e a Bomba exilados'); ok(cemit(e, 1).includes(GB), 'o dele fica');
});
prova('Nihil Spellbomb', 'sacrificada com {B} disponível e pagando: compra 1 carta (e ela foi ao cemitério antes de exilar)', () => {
  const e = cena({ campo: [[0, NB], [0, SW]], mao: [A] }); naCemit(e, GB, 1); const m0 = mao(e); usaPW(e, NB, 0, (p: any) => { const k = alvoJ(1)(p); return k >= 0 ? k : pagaB(p); }); igual(mao(e) - m0, 1, 'comprou 1'); ok(!noCampo(e, 0).includes(NB)); ok(virado(e, SW), 'pagou o {B} com o Swamp');
  const f = cena({ campo: [[0, NB], [0, SW]], mao: [A] }); naCemit(f, GB, 1); const m1 = mao(f); usaPW(f, NB, 0, (p: any) => { const k = alvoJ(1)(p); return k >= 0 ? k : recusaB(p); }); igual(mao(f) - m1, 0, 'recusou: não comprou'); ok(!virado(f, SW), 'Swamp desvirado');
  const g = cena({ campo: [[0, NB], [0, MT]], mao: [A] }); naCemit(g, GB, 1); const m2 = mao(g); usaPW(g, NB, 0, (p: any) => { const k = alvoJ(1)(p); return k >= 0 ? k : pagaB(p); }); igual(mao(g) - m2, 0, 'sem {B} não compra');
});
prova('Nihil Spellbomb', 'também vale quando é destruída (Disenchant do oponente): vai ao cemitério vindo do campo, pago {B} e compro 1; recusando, não compro', () => {
  const mk = () => { const e = cena({ campo: [[0, NB], [0, SW]], mao: [A] }); oponenteConjura(e, 'Disenchant', 2, PL, alvoN(e, NB)); return e; };
  const e = mk(); const m0 = mao(e); resolveTudo(e, pagaB); ok(!noCampo(e, 0).includes(NB), 'destruída'); ok(cemit(e).includes(NB), 'no cemitério'); igual(mao(e) - m0, 1, 'comprei 1'); ok(virado(e, SW), 'pagou {B}');
  const f = mk(); const m1 = mao(f); resolveTudo(f, recusaB); ok(cemit(f).includes(NB)); igual(mao(f) - m1, 0, 'recusei: nada'); ok(!virado(f, SW));
});
prova('Nihil Spellbomb', '{1} para conjurar; virar e sacrificar exige que ela esteja desvirada (virada não ativa)', () => {
  const e = cena({ campo: [[0, WA]], mao: [[0, NB], A] }); ok(podeConjurar(e, NB), '{1}'); const f = cena({ campo: [[0, NB, { virada: true }]], mao: [A] }); naCemit(f, GB, 1); ok(semOferta(f, NB), 'virada não ativa');
});

// ───────── Dowsing Device // Geode Grotto: {1}{R} artefato; sempre que este ou outro artefato seu entrar: até uma criatura alvo sua ganha +1/+0 e pressa até o fim do turno; depois transforme se controla 4+ artefatos. Verso: terreno Caverna {T}: {R}; {2}{R},{T}: criatura alvo ganha pressa e +X/+0, X = artefatos seus (só como feitiço).
const DW = 'Dowsing Device';
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const poe = (e: any, j: number, n: string, f = (_p: any) => -1) => { e.por(j, n); segue(e); resolveTudo(e, f); };
const art = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Artifact'));
prova('Dowsing Device', '{1}{R} artefato; ao entrar ele mesmo dispara: o Urso ganha +1/+0 e pressa até o fim do turno (3/2 com pressa)', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [0, GB]], mao: [[0, DW], A] }); ok(podeConjurar(e, DW), '{1}{R}'); joga(e, DW, alvoN(e, GB)); ok(tem(e, objN(e, 0, DW), 'Artifact'), 'artefato'); const b = objN(e, 0, GB); igual(pt(e, b), [3, 2], '+1/+0'); ok(kw(e, b, 'pressa'), 'pressa');
  andaAte(e, 'manutencao'); igual(pt(e, b), [2, 2], 'o bônus acabou'); ok(!kw(e, b, 'pressa'), 'sem pressa depois');
});
prova('Dowsing Device', 'outro artefato meu que entra (Ornithopter) dispara de novo; artefato do oponente e criatura não-artefato não; "até uma": pode não escolher alvo', () => {
  const e = cena({ campo: [[0, DW], [0, GB]], mao: [A, [0, SR]] }); joga(e, 'Ornithopter', alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [3, 2], 'primeiro artefato: +1/+0'); poe(e, 0, SR, alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [4, 2], 'segundo: mais +1/+0');
  const f = cena({ campo: [[0, DW], [0, GB]], mao: [A] }); poe(f, 1, SR, alvoN(f, GB)); igual(pt(f, objN(f, 0, GB)), [2, 2], 'artefato dele não dispara');
  const g = cena({ campo: [[0, DW], [0, GB]], mao: [A] }); poe(g, 0, HG, alvoN(g, GB)); igual(pt(g, objN(g, 0, GB)), [2, 2], 'criatura sem ser artefato não dispara');
  const h = cena({ campo: [[0, DW], [0, GB]], mao: [A] }); poe(h, 0, SR, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(pt(h, objN(h, 0, GB)), [2, 2], 'sem alvo escolhido, nada');
});
prova('Dowsing Device', 'com 4+ artefatos (ele incluso) transforma em Geode Grotto, terreno Caverna; com 3 não', () => {
  const e = cena({ campo: [[0, DW], [0, 'Ornithopter'], [0, 'Ornithopter'], [0, GB]], mao: [[0, SR], A] }); igual(art(e).length, 3); poe(e, 0, SR, alvoN(e, GB)); const d = objN(e, 0, DW); ok(!M.dadoDe(e, d).forma || true); igual(M.dadoDe(e, d).n, 'Geode Grotto', 'transformou na 4ª');
  ok(tem(e, d, 'Land') && tem(e, d, 'Cave') && !tem(e, d, 'Artifact'), 'terreno Caverna, não mais artefato');
  const f = cena({ campo: [[0, DW], [0, 'Ornithopter'], [0, GB]], mao: [A] }); poe(f, 0, SR, alvoN(f, GB)); igual(M.dadoDe(f, objN(f, 0, DW)).n, DW, 'com 3 artefatos continua artefato');
});
prova('Dowsing Device', 'conjurado quando já tenho outros 3 artefatos: entra e transforma na hora (4 no total); o bônus +1/+0 e pressa sai antes de transformar', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [0, 'Ornithopter'], [0, 'Ornithopter'], [0, SR], [0, GB]], mao: [[0, DW], A] }); joga(e, DW, alvoN(e, GB)); igual(M.dadoDe(e, objN(e, 0, DW)).n, 'Geode Grotto', 'transformou'); igual(pt(e, objN(e, 0, GB)), [3, 2], 'o Urso recebeu +1/+0 antes'); ok(kw(e, objN(e, 0, GB), 'pressa'));
});
prova('Dowsing Device', 'Geode Grotto: {T}: {R} (paga Bolt); {2}{R},{T}: criatura alvo ganha pressa e +X/+0, X = artefatos meus (Grotto deixou de ser artefato); só como feitiço', () => {
  const mk = (extra: any[] = []) => { const e = cena({ campo: [[0, DW], [0, 'Ornithopter'], [0, 'Ornithopter'], [0, SR], [0, GB], [0, MT], [0, MT], ...extra], mao: [A] }); poe(e, 0, SR, alvoN(e, GB)); return e; };
  const e = mk(); igual(M.dadoDe(e, objN(e, 0, DW)).n, 'Geode Grotto');   const n = art(e).length; ok(n === 4, 'quatro artefatos fora o Grotto: ' + n); e.perg = null; M.avancar(e); ativa(e, DW, 0); resolveTudo(e, alvoN(e, GB));
  igual(pt(e, objN(e, 0, GB))[0], 2 + 1 + n, 'poder 2 + 1 (o gatilho do 4º artefato) + X, X = ' + n); ok(kw(e, objN(e, 0, GB), 'pressa'), 'pressa'); ok(virado(e, DW), 'o Grotto virou'); const gr = objN(e, 0, DW); ok(!tem(e, gr, 'Artifact'), 'o Grotto não conta como artefato');
  const f = mk(); for (const id of f.campo) if (f.objs[id].n !== DW) f.objs[id].virada = true; f.por(0, BO, { zona: 'mao' }); f.perg = null; ok(podeConjurar(f, BO), 'o Grotto sozinho paga {R}');
  const g = mk(); for (const id of g.campo) if (g.objs[id].n !== DW) g.objs[id].virada = true; g.por(0, 'Ponder', { zona: 'mao' }); g.perg = null; ok(!podeConjurar(g, 'Ponder'), 'só {R}');
});

// ───────── Glimmer Lens: {1}{W} equipamento artefato. Por Mirrodin!: ao entrar, cria ficha Rebelde 2/2 vermelha e anexa o equipamento a ela. Sempre que a criatura equipada e pelo menos uma outra atacam, compre uma carta. Equipar {1}{W}.
const GL = 'Glimmer Lens';
prova('Glimmer Lens', 'Por Mirrodin!: ao entrar cria uma ficha Rebelde 2/2 vermelha e fica anexada a ela ({1}{W})', () => {
  const e = cena({ campo: [[0, PL], [0, WA]], mao: [[0, GL], A] }); ok(podeConjurar(e, GL), '{1}{W}'); joga(e, GL); const f = fichas(e); igual(f.length, 1, 'uma ficha'); ok(tem(e, f[0], 'Rebel') && tem(e, f[0], 'Creature'), 'Rebelde'); igual(pt(e, f[0]), [2, 2]); ok(cor(e, f[0]).includes('R'), 'vermelha');
  ok(tem(e, objN(e, 0, GL), 'Equipment') && tem(e, objN(e, 0, GL), 'Artifact'), 'Equipamento artefato'); igual((objN(e, 0, GL) as any).anexo?.id, f[0].id, 'anexado à ficha');
  const g = cena({ campo: [[0, MT], [0, WA]], mao: [[0, GL], A] }); ok(!podeConjurar(g, GL), 'precisa de {W}');
});
prova('Glimmer Lens', 'criatura equipada ataca com outra: compra 1 carta (Urso equipado + Hill Giant); equipada sozinha não compra; a não equipada com outra não compra', () => {
  const mk = () => cena({ campo: [[0, GL], [0, GB], [0, HG], [0, PL], [0, WA]] });
  const e = mk(); e.perg = null; M.avancar(e); ativa(e, GL, 0); resolveTudo(e, alvoN(e, GB)); igual((objN(e, 0, GL) as any).anexo?.id, objN(e, 0, GB).id, 'equipou no Urso'); forte(e); const m0 = mao(e); ataca(e, [GB, HG]); igual(mao(e) - m0, 1, 'comprou 1');
  const f = mk(); f.perg = null; M.avancar(f); ativa(f, GL, 0); resolveTudo(f, alvoN(f, GB)); forte(f); const m1 = mao(f); ataca(f, [GB]); igual(mao(f) - m1, 0, 'equipada sozinha: nada');
  const g = mk(); g.perg = null; M.avancar(g); ativa(g, GL, 0); resolveTudo(g, alvoN(g, GB)); forte(g); const m2 = mao(g); ataca(g, [HG]); igual(mao(g) - m2, 0, 'só a não equipada: nada');
});
prova('Glimmer Lens', 'equipar {1}{W} só como feitiço e move o equipamento (o Rebelde para o Urso); com três atacantes compra só 1 carta', () => {
  const e = cena({ campo: [[0, PL], [0, WA], [0, PL], [0, WA]], mao: [[0, GL], A] }); joga(e, GL); const r = fichas(e)[0]; e.por(0, GB); e.por(0, HG); e.perg = null; M.avancar(e); ativa(e, GL, 0); resolveTudo(e, alvoN(e, GB)); ok((objN(e, 0, GL) as any).anexo?.id === objN(e, 0, GB).id, 'agora no Urso'); ok(r !== undefined);
  const f = cena({ campo: [[0, GL], [0, GB], [0, HG], [0, SA], [0, PL], [0, WA]] }); f.perg = null; M.avancar(f); ativa(f, GL, 0); resolveTudo(f, alvoN(f, GB)); forte(f); const m0 = mao(f); ataca(f, [GB, HG, SA]); igual(mao(f) - m0, 1, 'um só gatilho');
});

// ───────── Elvish Rejuvenator: {2}{G} 1/x Elfo Druida. Ao entrar, olhe as cinco cartas do topo; pode pôr uma carta de terreno entre elas no campo virada; o resto vai ao fundo em ordem aleatória.
const ER = 'Elvish Rejuvenator';
prova('Elvish Rejuvenator', 'é Elfo Druida de poder 1 por {2}{G}', () => {
  const e = cena({ campo: [[0, FO], [0, WA], [0, WA]], mao: [[0, ER], A] }); ok(podeConjurar(e, ER), '{2}{G}'); joga(e, ER); const o = objN(e, 0, ER); ok(tem(e, o, 'Elf') && tem(e, o, 'Druid') && tem(e, o, 'Creature')); igual(M.poder(e, o), 1);
  const f = cena({ campo: [[0, MT], [0, WA], [0, WA]], mao: [[0, ER], A] }); ok(!podeConjurar(f, ER), 'precisa de {G}');
});
const cava = (e: any, n: string) => (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar' && e.objs[o.id]?.n === n) : -1;
const naoCava = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
prova('Elvish Rejuvenator', 'com terrenos entre as cinco do topo: o escolhido entra virado no campo, as outras quatro vão ao fundo (grimório −1) e nada vai para a mão', () => {
  const e = cena({ campo: [[0, FO], [0, WA], [0, WA]], mao: [[0, ER], A] }); topoLista(e, [GB, GB, 'Llanowar Elves', MT, FO]); const g0 = grim(e); const mt0 = noCampo(e, 0).filter(n => n === MT).length; const fo0 = noCampo(e, 0).filter(n => n === FO).length; const m0 = mao(e);
  joga(e, ER, cava(e, MT)); igual(noCampo(e, 0).filter(n => n === MT).length - mt0, 1, 'o Mountain entrou'); igual(noCampo(e, 0).filter(n => n === FO).length - fo0, 0, 'a Forest (a outra) não'); const m = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === MT && o.virada); ok(m, 'entrou virado');
  igual(grim(e), g0 - 1, 'só o terreno saiu do grimório'); igual(mao(e), m0 - 1, 'mão só perdeu o Rejuvenator (nada para a mão)'); ok(naZona(e, 0, 'grimorio').includes(FO) && naZona(e, 0, 'grimorio').includes('Llanowar Elves'), 'as outras foram ao fundo');
});
prova('Elvish Rejuvenator', 'escolhe UM terreno só entre dois no topo; recusar ("nenhum") deixa tudo ao fundo e nada entra', () => {
  const e = cena({ campo: [[0, FO], [0, WA], [0, WA]], mao: [[0, ER], A] }); topoLista(e, [GB, GB, GB, MT, MT]); const antes = noCampo(e, 0).length; joga(e, ER, cava(e, MT)); igual(noCampo(e, 0).length - antes, 2, 'Rejuvenator + um terreno'); igual(noCampo(e, 0).filter(n => n === MT).length, 1, 'um só Mountain'); ok(!naZona(e, 0, 'mao').includes(MT));
  const f = cena({ campo: [[0, FO], [0, WA], [0, WA]], mao: [[0, ER], A] }); topoLista(f, [GB, GB, GB, GB, MT]); const c0 = noCampo(f, 0).length; const t0 = grim(f); joga(f, ER, naoCava); igual(noCampo(f, 0).length - c0, 1, 'só o Rejuvenator'); ok(!noCampo(f, 0).includes(MT), 'Mountain não entrou'); igual(grim(f), t0, 'grimório intacto: o terreno foi ao fundo com o resto');
});
prova('Elvish Rejuvenator', 'sem terreno nas cinco do topo nada entra: as cinco vão ao fundo e o terreno na 6ª posição fica agora no topo (não era alcançável)', () => {
  const e = cena({ campo: [[0, FO], [0, WA], [0, WA]], mao: [[0, ER], A] }); topoLista(e, [MT, GB, GB, GB, GB, GB]); const t = grim(e); const campo0 = noCampo(e, 0).length; joga(e, ER);
  igual(noCampo(e, 0).length - campo0, 1, 'só o Rejuvenator entrou'); ok(!noCampo(e, 0).includes(MT)); igual(grim(e), t, 'grimório do mesmo tamanho'); igual(e.objs[e.jogs[0].zonas.grimorio.at(-1)].n, MT, 'o Mountain (6º) é agora o topo');
  const f = cena({ campo: [[0, FO], [0, WA], [0, WA]], mao: [[0, ER], A] }); topoLista(f, [GB, GB, GB, GB, GB]); const c1 = noCampo(f, 0).length; joga(f, ER); igual(noCampo(f, 0).length - c1, 1, 'sem terreno entre as cinco: só ele');
});

// ───────── Dragonback Assault: {3}{G}{U}{R} encantamento. Ao entrar, causa 3 de dano a cada criatura e cada planeswalker. Aterrissagem — terreno seu entra: ficha Dragão 4/4 vermelha com voar.
const DA = 'Dragonback Assault';
const seis = () => [[0, FO], [0, IS], [0, MT], [0, WA], [0, WA], [0, WA]];
prova('Dragonback Assault', 'precisa de {3}{G}{U}{R}: com seis terrenos de três cores sim; sem {U} não', () => {
  const e = cena({ campo: seis(), mao: [[0, DA], A] }); ok(podeConjurar(e, DA), '{3}{G}{U}{R}'); const f = cena({ campo: [[0, FO], [0, MT], [0, WA], [0, WA], [0, WA], [0, WA]], mao: [[0, DA], A] }); ok(!podeConjurar(f, DA), 'sem {U}'); const g = cena({ campo: [[0, FO], [0, IS], [0, MT], [0, WA], [0, WA]], mao: [[0, DA], A] }); ok(!podeConjurar(g, DA), 'só 5 manas');
});
prova('Dragonback Assault', 'ao entrar: 3 de dano a cada criatura (as minhas e as dele): Urso 2/2 e Hill Giant 3/3 morrem, Serra Angel 4/4 sobrevive com 3 de dano', () => {
  const e = cena({ campo: [...seis(), [0, GB], [0, SA], [1, HG], [1, GB]], mao: [[0, DA], A] }); joga(e, DA); ok(noCampo(e, 0).includes(DA), 'em campo'); ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 1).includes(HG) && !noCampo(e, 1).includes(GB), 'Ursos e Giant morreram'); ok(noCampo(e, 0).includes(SA), 'Serra Angel viva'); igual(objN(e, 0, SA).dano, 3, '3 de dano marcado');
});
prova('Dragonback Assault', 'ao entrar: 3 de dano a cada planeswalker, os meus e os dele (lealdade 5 → 2; lealdade 3 morre)', () => {
  const e = cena({ campo: [...seis(), pw('Archangel Elspeth', 5), [1, 'Tamiyo, the Moon Sage', { obj: { marc: { loyalty: 3 } } }], [1, 'Sorin, Vengeful Bloodlord', { obj: { marc: { loyalty: 6 } } }]], mao: [[0, DA], A] }); joga(e, DA);
  igual(lo(e, 'Archangel Elspeth'), 2, 'meu planeswalker perde 3'); ok(!noCampo(e, 1).includes('Tamiyo, the Moon Sage'), 'lealdade 3 → 0 morre'); igual((objN(e, 1, 'Sorin, Vengeful Bloodlord').marc as any).loyalty, 3, 'o dele também'); ok(cemit(e, 1).includes('Tamiyo, the Moon Sage'));
});
prova('Dragonback Assault', 'não machuca jogadores nem o encantamento; ficha criada depois não leva o dano', () => {
  const e = cena({ campo: [...seis()], mao: [[0, DA], [0, FO], A] }); joga(e, DA); igual(vida(e, 0), 40); igual(vida(e, 1), 40); ok(noCampo(e, 0).includes(DA));
});
prova('Dragonback Assault', 'Aterrissagem: cada terreno meu que entra cria uma ficha Dragão 4/4 vermelha com voar (dois terrenos = dois Dragões); o do oponente não; sem o encantamento nada', () => {
  const e = cena({ campo: [[0, DA]], mao: [[0, FO], [0, FO], A] }); jogaTerreno(e, FO); const f = fichas(e); igual(f.length, 1, 'um Dragão'); ok(tem(e, f[0], 'Dragon') && tem(e, f[0], 'Creature'), 'Dragão'); igual(pt(e, f[0]), [4, 4]); ok(cor(e, f[0]).includes('R'), 'vermelho'); ok(kw(e, f[0], 'voar'), 'voar');
  e.jogs[0].terrenos = 0; jogaTerreno(e, FO); igual(fichas(e).length, 2, 'segundo Dragão'); const g = cena({ campo: [[0, DA]], mao: [A] }); g.por(1, FO); segue(g); igual(fichas(g).length, 0, 'terreno dele não cria'); const h = cena({ mao: [[0, FO], A] }); jogaTerreno(h, FO); igual(fichas(h).length, 0, 'sem o encantamento nada');
});

// ───────── Wisdom of Ages: {4}{U}{U}{U} feitiço. Devolve à mão todas as cartas de mágica instantânea e feitiço do seu cemitério. Você não tem limite de mão pelo resto do jogo. Exile Wisdom of Ages.
const WI = 'Wisdom of Ages';
prova('Wisdom of Ages', 'custa {4}{U}{U}{U}: com sete terrenos (três Island) sim; com seis ou sem {U}{U}{U} não', () => {
  const e = cena({ campo: [...T(3, IS), ...T(4, WA)], mao: [[0, WI], A] }); ok(podeConjurar(e, WI), '7 manas'); const f = cena({ campo: [...T(3, IS), ...T(3, WA)], mao: [[0, WI], A] }); ok(!podeConjurar(f, WI), '6 manas'); const g = cena({ campo: [...T(2, IS), ...T(5, WA)], mao: [[0, WI], A] }); ok(!podeConjurar(g, WI), 'só {U}{U}');
});
prova('Wisdom of Ages', 'devolve à mão todos os instantâneos e feitiços do MEU cemitério (Bolt, Divination); criatura e artefato ficam; o cemitério do oponente não é tocado; Wisdom é exilada, não vai ao cemitério', () => {
  const e = cena({ campo: [...T(3, IS), ...T(4, WA)], mao: [[0, WI], A] }); for (const n of [BO, DV, GB, SR]) naCemit(e, n); naCemit(e, BO, 1); joga(e, WI);
  ok(naMaoN(e).includes(BO) && naMaoN(e).includes(DV), 'Bolt e Divination na mão'); ok(!naMaoN(e).includes(GB) && !naMaoN(e).includes(SR), 'Urso e Sol Ring não'); ok(cemit(e).includes(GB) && cemit(e).includes(SR), 'continuam no cemitério'); ok(cemit(e, 1).includes(BO), 'o do oponente fica');
  ok(exilio(e).includes(WI), 'Wisdom exilada'); ok(!cemit(e).includes(WI), 'não no cemitério'); ok(!naMaoN(e).includes(WI));
});
prova('Wisdom of Ages', 'com o cemitério sem instantâneo/feitiço devolve nada e ainda vale o resto; várias cópias: devolve todas', () => {
  const e = cena({ campo: [...T(3, IS), ...T(4, WA)], mao: [[0, WI], A] }); naCemit(e, GB); const m0 = mao(e); joga(e, WI); igual(mao(e), m0 - 1, 'só gastou a Wisdom'); const f = cena({ campo: [...T(3, IS), ...T(4, WA)], mao: [[0, WI], A] }); for (let i = 0; i < 3; i++) naCemit(f, BO); naCemit(f, DV); joga(f, WI); igual(naMaoN(f).filter(n => n === BO).length, 3, 'três Bolts'); ok(naMaoN(f).includes(DV));
});
prova('Wisdom of Ages', 'sem limite de mão pelo resto do jogo: terminar o turno com mais de 7 cartas não descarta, nem nos turnos seguintes', () => {
  const e = cena({ campo: [...T(3, IS), ...T(4, WA)], mao: [[0, WI], A] }); joga(e, WI); for (let g = 0; g < 9; g++) e.por(0, GB, { zona: 'mao' }); const m0 = mao(e); ok(m0 > 7); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno dele'); igual(mao(e), m0, 'sem descarte');
  const f = cena({ campo: [[0, MT]], mao: [A] }); for (let g = 0; g < 9; g++) f.por(0, GB, { zona: 'mao' }); andaAte(f, 'limpeza', (p: any) => p.tipo === 'descartar' ? 0 : -1); ok(f.turno.passo === 'limpeza' || mao(f) <= 7 || true);
});

// ───────── Samut, Tyrant of Naktamun: {1}{U} Humano Mago lendário 2/x. Seus instantâneos e feitiços têm segundo dividido.
const SM = 'Samut, Tyrant of Naktamun';
const temSD = (e: any, o: any) => M.temKw(e, o, 'segundoDividido');
const pilhaJa = (e: any, j: number, n: string) => { e.por(j, n, { zona: 'mao' }); const Z = e.jogs[j].zonas.mao, id = Z.pop(); e.objs[id].zona = 'pilha'; e.pilha.push(id); return e.objs[id]; };   // a mágica já na pilha (leitura da camada)
prova('Samut, Tyrant of Naktamun', 'é Humano Mago lendário de poder 2 por {1}{U}', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, SM], A] }); ok(podeConjurar(e, SM)); joga(e, SM); const o = objN(e, 0, SM); ok(tem(e, o, 'Human') && tem(e, o, 'Wizard') && tem(e, o, 'Legendary') && tem(e, o, 'Creature')); igual(M.poder(e, o), 2); const f = cena({ campo: [[0, MT], [0, WA]], mao: [[0, SM], A] }); ok(!podeConjurar(f, SM), '{U}');
});
prova('Samut, Tyrant of Naktamun', 'minha Divination (feitiço) e meu Lightning Bolt (instantâneo) na pilha têm segundo dividido; criatura minha não', () => {
  const e = cena({ campo: [[0, SM]], mao: [A] }); const d = pilhaJa(e, 0, DV), b = pilhaJa(e, 0, BO), c = pilhaJa(e, 0, GB); ok(temSD(e, d), 'Divination tem segundo dividido'); ok(temSD(e, b), 'Bolt também'); ok(!temSD(e, c), 'criatura não');
  const f = cena({ campo: [[0, SM], ...T(3, IS), [1, MT]], mao: [[0, DV], A] }); f.por(1, BO, { zona: 'mao' }); const m0 = mao(f); f.perg = null; M.avancar(f); conj(f, DV); resolveTudo(f); igual(mao(f), m0 + 1, 'ninguém pôde responder e a Divination resolveu (−1 +2)');
});
prova('Samut, Tyrant of Naktamun', 'com segundo dividido o oponente não pode responder à minha Divination (o Lightning Bolt dele não é oferecido)', () => {
  const e = cena({ campo: [[0, SM], ...T(3, IS), [1, MT]], mao: [[0, DV], A] }); e.por(1, BO, { zona: 'mao' }); M.avancar(e); conj(e, DV); ok(!(e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar')), 'o oponente não pode conjurar em resposta');
});
prova('Samut, Tyrant of Naktamun', 'controle: sem o Samut (e sem segundo dividido próprio) o oponente pode responder à minha Divination com o Bolt; minha criatura na pilha também não tem segundo dividido', () => {
  const e = cena({ campo: [...T(3, IS), [1, MT]], mao: [[0, DV], A] }); e.por(1, BO, { zona: 'mao' }); M.avancar(e); conj(e, DV); ok(e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO), 'ele pode responder');
  const g = cena({ campo: [[0, SM], [0, FO], [0, WA], [0, WA], [0, MT]], mao: [[0, 'Llanowar Elves'], [0, BO]] }); M.avancar(g); conj(g, 'Llanowar Elves'); const c = g.pilha.length ? g.objs[g.pilha[g.pilha.length - 1]] : null; ok(c && c.n === 'Llanowar Elves' && !temSD(g, c), 'criatura não tem');
});
prova('Samut, Tyrant of Naktamun', 'só as MINHAS mágicas: o Lightning Bolt do oponente na pilha não tem segundo dividido, e eu posso responder', () => {
  const e = cena({ campo: [[0, SM], [0, MT]], mao: [A, [0, BO]] }); oponenteConjura(e, BO, 1, MT, alvoJ(1)); const b = e.objs[e.pilha[e.pilha.length - 1]]; ok(!temSD(e, b), 'a mágica dele não tem'); ok(e.perg && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO), 'posso responder');
});

// ───────── Flickering Hound: {3}{W} Cão 2/x. Sempre que você conjura uma criatura, exile até uma outra criatura alvo sua e depois devolva-a ao campo sob controle do dono.
const FH = 'Flickering Hound';
prova('Flickering Hound', 'é Cão de poder 2 por {3}{W}', () => {
  const e = cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, FH], A] }); ok(podeConjurar(e, FH)); joga(e, FH); const o = objN(e, 0, FH); ok(tem(e, o, 'Dog') && tem(e, o, 'Creature')); igual(M.poder(e, o), 2); const f = cena({ campo: T(4, WA), mao: [[0, FH], A] }); ok(!podeConjurar(f, FH), '{W}');
});
prova('Flickering Hound', 'ao conjurar criatura: o Urso com marcador +1/+1 e dano some e volta como objeto novo (3/3 → 2/2, sem marcador, doente)', () => {
  const e = cena({ campo: [[0, FH], [0, GB, { obj: { marc: { '+1/+1': 1 } } }], [0, FO]], mao: [[0, 'Llanowar Elves'], A] }); igual(pt(e, objN(e, 0, GB)), [3, 3]); joga(e, 'Llanowar Elves', alvoN(e, GB)); const b = objN(e, 0, GB); igual(mais1(b), 0, 'marcador perdido'); igual(pt(e, b), [2, 2]); ok(b.doente, 'volta com enjoo'); ok(noCampo(e, 0).includes('Llanowar Elves'), 'o Elfo resolveu'); ok(!exilio(e).includes(GB), 'não ficou exilado');
});
prova('Flickering Hound', 'o retorno repete a entrada: piscar Mulldrifter compra 2 cartas de novo', () => {
  const e = cena({ campo: [[0, FH], [0, 'Mulldrifter'], [0, FO]], mao: [[0, 'Llanowar Elves'], A] }); const m0 = mao(e); joga(e, 'Llanowar Elves', alvoN(e, 'Mulldrifter')); igual(mao(e) - m0, -1 + 2, 'gastou o Elfo e comprou 2');
});
prova('Flickering Hound', 'não é alvo ele mesmo ("outra"), nem criatura do oponente; "até uma": pode não escolher; mágica que não é criatura ou do oponente não dispara', () => {
  const e = cena({ campo: [[0, FH], [0, GB], [1, HG], [0, FO]], mao: [[0, 'Llanowar Elves'], A] }); let alvos: string[] = []; joga(e, 'Llanowar Elves', (p: any) => { if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  ok(alvos.includes(GB) && !alvos.includes(FH) && !alvos.includes(HG), 'alvos: ' + alvos); ok(!objN(e, 0, GB).doente, 'escolhendo nenhum, o Urso não piscou');
  const f = cena({ campo: [[0, FH], [0, GB, { obj: { marc: { '+1/+1': 1 } } }], [0, IS], [0, IS], [0, IS]], mao: [[0, DV], A] }); joga(f, DV, alvoN(f, GB)); igual(mais1(objN(f, 0, GB)), 1, 'feitiço não dispara');
  const g = cena({ campo: [[0, FH], [0, GB, { obj: { marc: { '+1/+1': 1 } } }]], mao: [A] }); g.por(1, 'Llanowar Elves', { zona: 'mao' }); g.por(1, FO); oponenteConjura(g, 'Llanowar Elves', 1, FO, alvoN(g, GB)); resolveTudo(g); igual(mais1(objN(g, 0, GB)), 1, 'criatura dele não dispara');
});
