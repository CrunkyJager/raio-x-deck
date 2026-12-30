// src/motor/testes/prova/mesa-wraith30-1.test.ts — WRAITHSEER nuvem 30/12: reprovadas consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, noCampo, respE, resolveTudo } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const SA = 'Serra Angel', PO = 'Phyrexian Obliterator', FS = 'Fist of Suns', LM = 'Leyline of Mutation';
const cincoCores = (j = 0): any[] => [[j, 'Plains'], [j, 'Island'], [j, 'Swamp'], [j, 'Mountain'], [j, 'Forest']];
const opsConj = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n) : []; };
const virados = (e: any) => e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].virada).map((i: number) => e.objs[i].n).sort();
const jogaCom = (e: any, n: string, f: (o: any) => boolean) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && f(o)); resolveTudo(e); };

// ── família: custo alternativo dado por permanente é escolha (118.9, 601.2b), não só quando é mais barato ──
// Fist of Suns: "You may pay {W}{U}{B}{R}{G} rather than pay the mana cost for spells you cast."
prova('Fist of Suns', 'a escolha do custo alternativo {W}{U}{B}{R}{G} existe mesmo quando ele não é mais barato: a Serra Angel ({3}{W}{W}) com um terreno de cada cor sai e vira os cinco', () => {
  const f = cena({ campo: [[0, FS], ...cincoCores()], mao: [[0, SA], A] }); const ops = opsConj(f, SA);
  igual(ops.length, 1, 'só pelo alternativo (o normal não fecha)'); ok(ops[0].altCaro);
  jogaCom(f, SA, (o: any) => o.altCaro); ok(noCampo(f, 0).includes(SA)); igual(virados(f).length, 5);
});
prova('Fist of Suns', 'mágica de custo menor que o normal não consegue pagar: Phyrexian Obliterator ({B}{B}{B}{B}) com um terreno de cada cor sai pelo {W}{U}{B}{R}{G}; sem a Fist, não', () => {
  const f = cena({ campo: [[0, FS], ...cincoCores()], mao: [[0, PO], A] }); jogaCom(f, PO, (o: any) => o.altCaro); ok(noCampo(f, 0).includes(PO)); igual(virados(f).length, 5);
  const g = cena({ campo: cincoCores(), mao: [[0, PO], A] }); igual(opsConj(g, PO).length, 0, 'sem a Fist');
  const h = cena({ campo: [[1, FS], ...cincoCores()], mao: [[0, PO], A] }); igual(opsConj(h, PO).length, 0, 'Fist do oponente');
});
prova('Fist of Suns', 'com os dois custos pagáveis há as duas opções; pelo alternativo as duas Planícies a mais ficam desviradas, e o agente fica com o normal', () => {
  const e = cena({ campo: [[0, FS], ...cincoCores(), [0, 'Plains'], [0, 'Plains']], mao: [[0, SA], A] }); const ops = opsConj(e, SA);
  igual(ops.length, 2); ok(!ops[0].altCaro && ops[1].altCaro, 'normal primeiro');
  jogaCom(e, SA, (o: any) => o.altCaro); igual(virados(e), ['Forest', 'Island', 'Mountain', 'Plains', 'Swamp']);
  const g = cena({ campo: [[0, FS], ...cincoCores(), [0, 'Plains'], [0, 'Plains']], mao: [[0, SA], A] }); g.perg = null; M.avancar(g);
  const k = M.agenteBasico()(g, g.perg); ok(g.perg.ops[k].a === 'conjurar' && !g.perg.ops[k].altCaro, 'o agente paga o normal');
});
// Leyline of Mutation: o mesmo custo para mágicas da mão
prova('Leyline of Mutation', '{W}{U}{B}{R}{G} no lugar do custo de mana: a Serra Angel sai com um terreno de cada cor; sem a Leyline não', () => {
  const f = cena({ campo: [[0, LM], ...cincoCores()], mao: [[0, SA], A] }); jogaCom(f, SA, (o: any) => o.altCaro); ok(noCampo(f, 0).includes(SA)); igual(virados(f).length, 5);
  const g = cena({ campo: cincoCores(), mao: [[0, SA], A] }); igual(opsConj(g, SA).length, 0);
});
