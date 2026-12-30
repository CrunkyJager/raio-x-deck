// src/motor/testes/prova/mesa-wraith30-19.test.ts — WRAITHSEER nuvem 30/12: consertos das reprovadas do EXARCH 30/12 no lote 159
// (Eye, Tooth e Skull of Ramos) e das cartas da mesma família. O esperado vem do texto Oracle (cards-db.js).
// O grimório da cena é só Wastes (o topo é o fim da lista). "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, naZona, terrenos, conj, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const T = (n: number, t: string) => terrenos(n, 0, t);
const WA = 'Wastes';
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const noCampoN = (e: any, n: string) => e.campo.some((id: number) => e.objs[id].n === n);

// ───────── família "duas habilidades de mana no mesmo objeto" (CR 602.2b/605.3a): cada habilidade de mana ativa à parte no mesmo
// pagamento; o objeto só limita o que se gasta dele: o {T} (uma vez) e ele sair do campo (sacrificar a si mesmo: depois nada dele).
// Antes o plano de mana (mana-plano.ts) usava uma habilidade só por objeto: "{T}: {U}" + "Sacrifice this artifact: {U}" não somava UU.
// Agora gastosFonte separa o {T} do sacrifício (e a terra de depósito, wraith30-15, usa o mesmo conjunto 'usados').
// [carta, cor, mágica {X}{c}{c} que pede duas da cor, manas genéricos a mais]
const RAMOS: [string, string, string, number][] = [['Eye of Ramos', 'U', 'Lord of Atlantis', 0], ['Tooth of Ramos', 'W', 'Serra Angel', 3],
  ['Skull of Ramos', 'B', 'Vampire Nighthawk', 1], ['Heart of Ramos', 'R', 'Fire // Ice', -1], ['Horn of Ramos', 'G', 'Lead the Stampede', -1]];
prova('Eye of Ramos', 'regra (602.2b): as cinco joias de Ramos desviradas, sozinhas, dão duas da cor ({T} + sacrifício); viradas só uma; nunca três', () => {
  for (const [n, cor] of RAMOS) {
    const e = cena({ campo: [[0, n]], mao: [A] }), o = e.objs[e.campo.find((id: number) => e.objs[id].n === n)];
    const p = M.planoMana(e, 0, { p: [cor, cor] } as any); ok(!!p, n + ': {' + cor + '}{' + cor + '} desvirada');
    ok(!M.planoMana(e, 0, { g: 1, p: [cor, cor] } as any), n + ': três não');
    o.virada = true; ok(!!M.planoMana(e, 0, { p: [cor] } as any), n + ' virada: o sacrifício paga um'); ok(!M.planoMana(e, 0, { p: [cor, cor] } as any), n + ' virada: dois não');
  }
});
for (const [n, cor, magia, extra] of RAMOS.slice(0, 3)) {
  prova(n, `virar para {${cor}} E sacrificar para outro {${cor}} no mesmo pagamento: ${magia} entra e a joia vai ao cemitério; virada não paga`, () => {
    const e = cena({ campo: [[0, n], ...T(extra, WA)], mao: [[0, magia], A] }); ok(podeConjurar(e, magia), 'desvirada: duas da cor');
    joga(e, magia); ok(noCampoN(e, magia), magia + ' entrou'); ok(cemit(e).includes(n), 'sacrificada'); ok(!noCampoN(e, n));
    ok(!podeConjurar(cena({ campo: [[0, n, { virada: true }], ...T(extra, WA)], mao: [[0, magia], A] }), magia), 'controle: virada só dá uma');
    ok(!podeConjurar(cena({ campo: [[0, n], ...T(Math.max(0, extra - 1), WA)], mao: [[0, magia], A] }), magia) || extra === 0, 'controle: um genérico a menos não paga');
  });
}
prova('Relic of Legends', '"{T}: qualquer cor" e "vire uma criatura lendária desvirada sua: qualquer cor" somam no mesmo pagamento (602.2b): com uma lendária paga {W}{U}; sem ela, não', () => {
  const lend = 'Thalia, Guardian of Thraben';
  ok(!!M.planoMana(cena({ campo: [[0, 'Relic of Legends'], [0, lend]], mao: [A] }), 0, { p: ['W', 'U'] } as any), 'Relíquia + lendária: duas');
  ok(!M.planoMana(cena({ campo: [[0, 'Relic of Legends'], [0, 'Grizzly Bears']], mao: [A] }), 0, { p: ['W', 'U'] } as any), 'criatura não lendária não serve');
  ok(!M.planoMana(cena({ campo: [[0, 'Relic of Legends'], [0, lend]], mao: [A] }), 0, { g: 1, p: ['W', 'U'] } as any), 'três não');
});
