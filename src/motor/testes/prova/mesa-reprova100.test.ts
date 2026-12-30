// src/motor/testes/prova/mesa-reprova100.test.ts — EXARCH nuvem 30/12: ângulos que faltavam nas provas das consertadas (Oracle é o esperado).
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, mais1, andaAte, ate, fecha, atacaCom, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };

// Crystalline Crawler — "Converge — enters with a +1/+1 counter for each color of mana spent to cast it" ({4}).
const CC = 'Crystalline Crawler';
prova(CC, 'custo {4} com cinco cores disponíveis: só se gasta quatro mana, então no máximo quatro cores (4 marcadores)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Island'], [0, 'Swamp'], [0, 'Mountain'], [0, 'Forest']], mao: [[0, CC]] }); conjura(e, CC);
  igual(mais1(objN(e, 0, CC)), 4);
});
prova(CC, 'só mana incolor: entra sem marcador (e entra mesmo assim)', () => {
  const e = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, CC]] }); conjura(e, CC);
  ok(noCampo(e, 0).includes(CC), 'entrou'); igual(mais1(objN(e, 0, CC)), 0);
});
prova(CC, 'duas Planícies: a mesma cor gasta várias vezes conta uma só', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, CC]] }); conjura(e, CC);
  igual(mais1(objN(e, 0, CC)), 1);
});

// Garna — "Whenever another creature you control dies, draw a card if it was attacking. Otherwise, Garna deals 1 damage to each opponent."
const GK = 'Garna, Bloodfist of Keld', GB = 'Grizzly Bears';
prova(GK, 'criatura que morre fora do combate: 1 de dano a CADA oponente (3 jogadores) e nenhuma compra', () => {
  const e = cena({ jogs: 3, campo: [[0, GK], [0, GB]] }); const v = [1, 2].map(j => e.jogs[j].vida), m0 = e.jogs[0].zonas.mao.length;
  M.executar(e, { op: 'destruir', em: 'este' }, { voce: 0, este: objN(e, 0, GB).id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' })); M.avancar(e); resolveTudo(e);
  igual([1, 2].map(j => e.jogs[j].vida), v.map(x => x - 1), 'cada oponente perde 1'); igual(e.jogs[0].zonas.mao.length, m0, 'sem compra');
});
prova(GK, 'criatura do OPONENTE que morre não dispara ("you control")', () => {
  const e = cena({ campo: [[0, GK], [1, GB]] }); const v = e.jogs[1].vida;
  M.executar(e, { op: 'destruir', em: 'este' }, { voce: 1, este: objN(e, 1, GB).id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' })); M.avancar(e); resolveTudo(e);
  igual(e.jogs[1].vida, v);
});

// Scholar of New Horizons — "If an opponent controls more lands than you, you may put that card onto the battlefield tapped. If you don't ... hand."
const SCH = 'Scholar of New Horizons';
const scholar = (op1: number, op2: number, eu = 0) => {
  const e = cena({ jogs: 3, campo: [[0, SCH], ...terrenos(eu, 0, 'Forest'), ...terrenos(op1, 1, 'Forest'), ...terrenos(op2, 2, 'Forest'), [0, 'Ornithopter']] });
  (objN(e, 0, SCH).marc as any)['+1/+1'] = 1; e.por(0, 'Plains', { zona: 'grimorio' }); e.perg = null; M.avancar(e); ativa(e, SCH);
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar') : -1); return e;
};
prova(SCH, '3 jogadores: basta UM oponente com mais terrenos (o outro com menos) para poder pôr no campo', () => {
  const e = scholar(0, 2); ok(noCampo(e, 0).includes('Plains'), 'no campo');
});
prova(SCH, 'empate de terrenos não é "mais": vai à mão', () => {
  const e = scholar(2, 1, 2); ok(naZona(e, 0, 'mao').includes('Plains') && !noCampo(e, 0).includes('Plains'), 'mão');
});

// Wash Away — sem cleave: "Counter target spell that wasn't cast from its owner's hand" (restrição de ALVO).
const WA = 'Wash Away', TT = 'Think Twice';
prova(WA, 'sem cleave ({U}): a mágica conjurada do cemitério (retrospectiva) é alvo legal e é anulada', () => {
  const e = cena({ campo: terrenos(1, 0, 'Island'), mao: [[0, WA]] });
  e.por(1, TT, { zona: 'cemiterio' }); for (let i = 0; i < 3; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === TT) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou do cemitério'); ok(e.objs[e.pilha[0]].pil.de === 'cemiterio', 'de o cemitério');
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && e.perg.tipo === 'acao' && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
  const ops = e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WA); igual(ops.length, 1, 'oferecida só com {U}');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WA); resolveTudo(e);
  ok(naZona(e, 1, 'exilio').includes(TT) || naZona(e, 1, 'cemiterio').includes(TT), 'a Think Twice não resolveu');
  ok(!naZona(e, 1, 'mao').includes(TT), 'não voltou');
});

// ── wraith30-33 ──
import { reprovada, conj, podeConjurar } from './ajuda';
const destroi = (e: any, j: number, n: string) => { M.executar(e, { op: 'destruir', em: { todos: { nome: n, zona: 'campo' } } }, { voce: j, este: objN(e, j, n).id, alvos: [], ilegal: {}, lki: {} }, (_j: any, _t: any, ops: any[]) => ops[0]); M.abe(e); e.perg = null!; M.avancar(e); };
const sim = (p: any) => (p.tipo === 'talvez' ? 0 : -1);
const YG = 'Yedora, Grave Gardener';
prova(YG, 'virada como Floresta: dá {G}; ao sair do campo volta a ser a criatura (cemitério como Grizzly Bears, não Floresta)', () => {
  const e = cena({ campo: [[0, YG], [0, GB]] }); destroi(e, 0, GB); resolveTudo(e, sim);
  const f = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.faceBaixo); ok(f, 'voltou virada');
  M.mover(e, f.id, 'cemiterio'); const c = e.objs[f.id];
  ok(!c.faceBaixo && c.n === GB && M.temTipo(e, c, 'Creature') && !M.temTipo(e, c, 'Land'), 'no cemitério é o Urso criatura');
});
prova(YG, 'ficha criatura que morre não volta (nontoken); 3 jogadores', () => {
  const e = cena({ jogs: 3, campo: [[0, YG]] });
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [1, 1], tipos: ['Creature'], sub: ['Soldier'], cores: 'W' } } as any, { voce: 0, este: objN(e, 0, YG).id, alvos: [], ilegal: {}, lki: {} } as any);
  const t = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n !== YG); ok(t, 'ficha criada');
  M.executar(e, { op: 'destruir', em: { todos: { nome: t.n, zona: 'campo' } } }, { voce: 0, este: objN(e, 0, YG).id, alvos: [], ilegal: {}, lki: {} }, (_j: any, _t: any, ops: any[]) => ops[0]); M.abe(e); e.perg = null!; M.avancar(e); resolveTudo(e, sim);
  igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.faceBaixo).length, 0);
});
const OP = 'Ojer Pakpatiq, Deepest Epoch';
prova(OP, 'rebote: na manutenção seguinte pode conjurar a instantânea do exílio de graça', () => {
  const e = cena({ campo: [[0, OP], [0, 'Island'], [0, 'Island'], [0, 'Island']], mao: [[0, 'Opt']] }); e.perg = null!; M.avancar(e);
  conj(e, 'Opt'); resolveTudo(e); ok(naZona(e, 0, 'exilio').includes('Opt'), 'exilada pelo rebote');
  e.turno.ativo = 1; for (let g = 0; g < 80 && !(e.turno.ativo === 0 && e.turno.passo === 'manutencao'); g++) { if (e.perg) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar') >= 0 ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : 0); else M.avancar(e); }
  resolveTudo(e, sim); ok(naZona(e, 0, 'cemiterio').includes('Opt') && !naZona(e, 0, 'exilio').includes('Opt'), 'conjurada do exílio, foi ao cemitério (rebote não repete)');
});
prova(OP, 'instantânea conjurada do CEMITÉRIO (retrospectiva) não ganha rebote ("from your hand")', () => {
  const e = cena({ campo: [[0, OP], ...terrenos(3, 0, 'Island')] }); e.por(0, 'Think Twice', { zona: 'cemiterio' }); e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Think Twice'); resolveTudo(e);
  ok(naZona(e, 0, 'exilio').includes('Think Twice'), 'retrospectiva exila; sem rebote não volta');
});
reprovada('Ojer Pakpatiq, Deepest Epoch', 'Temple of Cyclical Time: "{T}: Add {U}. Remove a time counter from this land"', 'tirar o marcador de tempo ao dar mana não está no dado (banco falta)', () => {});
const JA = 'Jeweled Amulet';
prova(JA, 'carregado com terreno incolor (Wastes): anota {C}; paga custo genérico mas não {U}', () => {
  const e = cena({ campo: [[0, JA], [0, 'Wastes']], mao: [[0, 'Opt']] }); e.perg = null!; M.avancar(e);
  ativa(e, JA, 0); resolveTudo(e); const A = objN(e, 0, JA); A.virada = false; e.perg = null!; M.avancar(e);
  igual(M.coresDeProd(e, A, 'anotada'), ['C']); ok(!podeConjurar(e, 'Opt'), '{C} não paga {U}');
});
