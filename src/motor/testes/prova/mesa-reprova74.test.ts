// src/motor/testes/prova/mesa-reprova74.test.ts — EXARCH nuvem 30/12: ângulos que faltavam nas provas das cartas consertadas (rodada reprova74).
// O esperado vem do texto Oracle, nunca do que o motor devolve.
import { prova, reprovada, cena as cenaBase, M, ok, igual, podeConjurar, respE, resolveTudo, terrenos, andaAte, objN } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const SA = 'Serra Angel', DF = "Demon of Fate's Design", SY = "Sythis, Harvest's Hand", ZM = 'Zombie Master';
const jogaCom = (e: any, n: string) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };
const cincoCores = (j = 0): any[] => [[j, 'Plains'], [j, 'Island'], [j, 'Swamp'], [j, 'Mountain'], [j, 'Forest']];

// ── Leyline of Mutation: quatro cores não bastam; a Leyline do oponente não vale para mim (comandante também) ──
prova('Leyline of Mutation', 'só quatro das cinco cores: o comandante não sai pelo custo da Leyline', () => {
  ok(!podeConjurar(cena({ cmd: [SA], campo: [[0, 'Leyline of Mutation'], [0, 'Plains'], [0, 'Island'], [0, 'Swamp'], [0, 'Mountain']] }), SA));
});
prova('Leyline of Mutation', 'Leyline do oponente (3 jogadores): o meu comandante não ganha o custo alternativo', () => {
  ok(!podeConjurar(cena({ jogs: 3, cmd: [SA], campo: [[1, 'Leyline of Mutation'], [2, 'Leyline of Mutation'], ...cincoCores()] }), SA));
});

// ── Rooftop Storm: só Zumbi ("Zombie creature spells"), só as mágicas minhas ──
prova('Rooftop Storm', 'criatura que não é Zumbi (Serra Angel) comandante continua pagando o custo; Rooftop do oponente não vale', () => {
  ok(!podeConjurar(cena({ cmd: [SA], campo: [[0, 'Rooftop Storm']] }), SA), 'não é Zumbi');
  ok(!podeConjurar(cena({ jogs: 3, cmd: [ZM], campo: [[2, 'Rooftop Storm']] }), ZM), 'Rooftop alheia');
  ok(podeConjurar(cena({ cmd: [ZM], campo: [[0, 'Rooftop Storm']] }), ZM), 'controle: a minha vale');
});

// ── Demon of Fate's Design: "once during each of your turns", só encantamento, vida não pode passar da que tenho ──
prova("Demon of Fate's Design", 'uma vez por turno: após o 1º encantamento pela vida (Rhystic Study, VM 3), o 2º (Smothering Tithe) não sai pela vida; controle: o 1º sai', () => {
  const e = cena({ campo: [[0, DF]], mao: [[0, 'Rhystic Study'], [0, 'Smothering Tithe'], A] });
  ok(podeConjurar(e, 'Rhystic Study') && podeConjurar(e, 'Smothering Tithe'), 'antes: os dois pela vida');
  const v0 = e.jogs[0].vida; jogaCom(e, 'Rhystic Study'); igual(v0 - e.jogs[0].vida, 3);
  ok(!podeConjurar(e, 'Smothering Tithe'), 'o 2º no mesmo turno não');
});
prova("Demon of Fate's Design", 'não vale para o que não é encantamento (Serra Angel); o Demônio do oponente não vale para mim', () => {
  ok(!podeConjurar(cena({ campo: [[0, DF]], mao: [[0, SA], A] }), SA), 'criatura comum: paga o custo');
  ok(!podeConjurar(cena({ jogs: 3, campo: [[2, DF]], mao: [[0, 'Rhystic Study'], A] }), 'Rhystic Study'), 'Demônio alheio');
});
// 119.4: só se paga vida se a vida for >= ao valor
prova("Demon of Fate's Design", 'vida 2 e encantamento de VM 3: não dá para pagar 3 de vida (119.4)', () => {
  const e = cena({ campo: [[0, DF]], mao: [[0, 'Rhystic Study'], A] }); e.jogs[0].vida = 2;
  ok(!podeConjurar(e, 'Rhystic Study'));
});
reprovada("Demon of Fate's Design", 'comandante (Sythis, VM 3) com 2 de vida: não paga 3 de vida (119.4)', 'da zona de comando o motor oferece o custo em vida mesmo com vida menor que o VM (da mão recusa)', () => {
  const e = cena({ cmd: [SY], campo: [[0, DF]], mao: [A] }); e.jogs[0].vida = 2;
  ok(!podeConjurar(e, SY));
});
prova("Demon of Fate's Design", 'controle: comandante com 3 de vida paga os 3', () => {
  const e = cena({ cmd: [SY], campo: [[0, DF]], mao: [A] }); e.jogs[0].vida = 3;
  ok(podeConjurar(e, SY));
});

// ── "this turn": Overmaster / Autumn's Veil acabam no fim do turno em que foram conjurados ──
const boltDepoisDeUmTurno = (efeito: string, terras: any[]) => {
  const e = cena({ campo: [...terras, ...terrenos(1), [1, 'Island'], [1, 'Island']], mao: [[0, 'Lightning Bolt'], [0, efeito]] });
  e.por(1, 'Counterspell', { zona: 'mao' }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === efeito); resolveTudo(e);
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); andaAte(e, 'principal1');
  if (e.turno.ativo !== 0) throw new Error('não chegou ao meu turno seguinte');
  e.perg = null; M.avancar(e); const v = e.jogs[1].vida;
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
  for (let g = 0; e.perg && e.perg.tipo === 'alvo' && g < 3; g++) respE(e, (o: any) => o.jog === 1);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1, 'oponente com prioridade'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Lightning Bolt') : -1);
  return v - e.jogs[1].vida;
};
prova('Overmaster', 'no meu turno seguinte o efeito acabou: o Bolt é anulado pelo Counterspell (0 de dano)', () => {
  igual(boltDepoisDeUmTurno('Overmaster', terrenos(1)), 0);
});
prova("Autumn's Veil", 'no meu turno seguinte o Véu acabou: o Bolt é anulado pelo Counterspell (0 de dano)', () => {
  igual(boltDepoisDeUmTurno("Autumn's Veil", terrenos(1, 0, 'Forest')), 0);
});

// ── Fandaniel: "your end step" — no final do turno do oponente nada acontece ──
prova('Fandaniel, Telophoroi Ascian', 'no final do turno do oponente (3 jogadores) ninguém perde vida nem é perguntado', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Fandaniel, Telophoroi Ascian'], [1, 'Grizzly Bears'], [2, 'Hill Giant']] }); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
  let perguntou = false; andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do J1'); const antes = [e.jogs[1].vida, e.jogs[2].vida];
  andaAte(e, 'limpeza', (p: any) => { if (p.tipo === 'evitarPerda') perguntou = true; return p.tipo === 'atacar' || p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  ok(e.turno.ativo === 1, 'cheguei ao final do turno do J1'); ok(!perguntou, 'sem pergunta'); igual([e.jogs[1].vida, e.jogs[2].vida], antes);
});

// ── Elspeth Conquers Death II: "your opponents" — com 3 jogadores os dois pagam {2} a mais ──
prova('Elspeth Conquers Death', 'II com 3 jogadores: Brainstorm de cada oponente custa {2} a mais', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Elspeth Conquers Death', { marc: { lore: 1 } }], ...terrenos(3, 0, 'Plains')] });
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao');
  igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1'); e.perg = null; M.avancar(e); resolveTudo(e);
  igual((objN(e, 0, 'Elspeth Conquers Death').marc as any).lore, 2, 'capítulo II');
  const custo = (j: number) => { const o = e.por(j, 'Brainstorm', { zona: 'mao' }); const c: any = {}; M.custoMais(e, o, c); return c.g || 0; };
  igual([custo(1), custo(2)], [2, 2]);
});
