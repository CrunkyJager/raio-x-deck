// src/motor/testes/prova/mesa-wraith30-4.test.ts — WRAITHSEER nuvem 30/12: reprovadas consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, noCampo, respE, resolveTudo, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const SA = 'Serra Angel', LM = 'Leyline of Mutation', RS = 'Rooftop Storm', ZM = 'Zombie Master', DF = "Demon of Fate's Design", SY = "Sythis, Harvest's Hand";
const cincoCores = (j = 0): any[] => [[j, 'Plains'], [j, 'Island'], [j, 'Swamp'], [j, 'Mountain'], [j, 'Forest']];
const opsConj = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n) : []; };
const virados = (e: any) => e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].virada).map((i: number) => e.objs[i].n).sort();
const jogaCom = (e: any, n: string, f: (o: any) => boolean) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && f(o)); resolveTudo(e); };
const cmdDe = (e: any, n: string) => Object.values(e.objs).find((x: any) => x.n === n && x.dono === 0 && x.zona === 'comando') as any;

// ── família: custo alternativo de permanente para "spells you cast" vale em qualquer zona (601.2b), não só na mão ──
// Regra (caso genérico): o filtro da mágica sem "from your hand" não prende a zona; o imposto do comandante (903.8) é custo adicional e soma.
prova('Leyline of Mutation', 'regra: comandante da zona de comando pago com {W}{U}{B}{R}{G} sai e vira os cinco terrenos', () => {
  const e = cena({ cmd: [SA], campo: [[0, LM], ...cincoCores()], mao: [A] }); jogaCom(e, SA, () => true);
  ok(noCampo(e, 0).includes(SA), 'Serra Angel no campo'); igual(virados(e).length, 5);
});
prova('Leyline of Mutation', 'imposto do comandante (903.8) soma ao {W}{U}{B}{R}{G}: já conjurado uma vez, com só os cinco terrenos não sai; com dois Wastes a mais sai e vira os sete', () => {
  const monta = (n: number) => { const e = cena({ cmd: [SA], campo: [[0, LM], ...cincoCores(), ...terrenos(n, 0, 'Wastes')], mao: [A] }); e.jogs[0].imposto[cmdDe(e, SA).id] = 1; return e; };
  igual(opsConj(monta(0), SA).length, 0, 'sem o {2} do imposto');
  const f = monta(2); jogaCom(f, SA, () => true); ok(noCampo(f, 0).includes(SA)); igual(virados(f).length, 7);
});
prova('Leyline of Mutation', 'flashback já é custo alternativo (118.9a): Think Twice no cemitério com a Leyline e só {W}{U}{B}{R}{G} não ganha a opção do custo da Leyline', () => {
  const e = cena({ campo: [[0, LM], ...cincoCores()], mao: [A] }); e.por(0, 'Think Twice', { zona: 'cemiterio' });
  const ops = opsConj(e, 'Think Twice'); ok(ops.length >= 1, 'o flashback {2}{U} continua'); ok(ops.every((o: any) => !o.altCaro), 'nenhuma opção pelo alternativo');
});
prova('Rooftop Storm', '"Zombie creature spells you cast" vale fora da mão: Zombie Master comandante sai por {0} sem terreno; Gravecrawler do cemitério (com um Zumbi) também', () => {
  const e = cena({ cmd: [ZM], campo: [[0, RS]], mao: [A] }); jogaCom(e, ZM, () => true); ok(noCampo(e, 0).includes(ZM), 'comandante por {0}');
  const g = cena({ campo: [[0, RS], [0, ZM]], mao: [A] }); g.por(0, 'Gravecrawler', { zona: 'cemiterio' }); jogaCom(g, 'Gravecrawler', () => true); ok(noCampo(g, 0).includes('Gravecrawler'), 'do cemitério por {0}');
  const h = cena({ cmd: [ZM], campo: [[0, RS]], mao: [A] }); h.jogs[0].imposto[cmdDe(h, ZM).id] = 1; igual(opsConj(h, ZM).length, 0, 'o imposto {2} ainda se paga');
});
prova("Demon of Fate's Design", '"cast an enchantment spell" sem zona: comandante encantamento (Sythis) sai da zona de comando pagando 2 de vida, sem terreno', () => {
  const e = cena({ cmd: [SY], campo: [[0, DF]], mao: [A] }); const v = e.jogs[0].vida; jogaCom(e, SY, () => true);
  ok(noCampo(e, 0).includes(SY)); igual(v - e.jogs[0].vida, 2);
});
// controle: "from your hand" continua preso à mão
prova('Omniscience', '"from your hand": o comandante na zona de comando não sai de graça; da mão sai', () => {
  igual(opsConj(cena({ cmd: [SA], campo: [[0, 'Omniscience']], mao: [A] }), SA).length, 0, 'comando: paga o custo');
  const e = cena({ campo: [[0, 'Omniscience']], mao: [[0, SA], A] }); jogaCom(e, SA, () => true); ok(noCampo(e, 0).includes(SA), 'mão: grátis');
});
