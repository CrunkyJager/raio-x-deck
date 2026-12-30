// src/motor/testes/prova/mesa-wraith30-15.test.ts — WRAITHSEER nuvem 30/12: consertos das reprovadas do EXARCH 30/12 no lote 153
// (Pictures of Spider-Man, Saltcrusted Steppe) e das cartas da mesma família. O esperado vem do texto Oracle (cards-db.js).
// O grimório da cena é só Wastes (o topo é o fim da lista). "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, terrenos, conj, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const T = (n: number, t: string) => terrenos(n, 0, t);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const mao = (e: any, j = 0) => naZona(e, j, 'mao');
const grimN = (e: any, j = 0) => e.jogs[j].zonas.grimorio.map((id: number) => e.objs[id].n);
const topo5 = (e: any, nomes: string[]) => { for (const n of [...nomes].reverse()) e.por(0, n, { zona: 'grimorio' }); };   // nomes[0] = topo
const pegaCav = (e: any, ...nomes: string[]) => { const fila = [...nomes]; return (p: any) => { if (p.tipo !== 'cavar') return -1; const n = fila.shift(); if (n === undefined) return p.ops.findIndex((o: any) => o.a === 'nenhum'); const i = p.ops.findIndex((o: any) => o.a === 'cavar' && e.objs[o.id].n === n); return i >= 0 ? i : p.ops.findIndex((o: any) => o.a === 'nenhum'); }; };
const GB = 'Grizzly Bears', HG = 'Hill Giant', EM = 'Elvish Mystic', FO = 'Forest', WA = 'Wastes';

// ───────── família "olhe as N do topo, pegue X, o resto no FUNDO" (401.4): cavar com resto grimorio precisa de fundo: true;
// só aleatorio embaralhava o resto e o devolvia ao topo. Trava Oracle × banco em trava-oraculo.test.ts.
const PS = 'Pictures of Spider-Man';
prova('Pictures of Spider-Man', 'regra (401.4): o resto vai ao fundo — as três não escolhidas ficam nas três últimas posições, o topo volta a ser o Wastes de antes', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, PS], A] }); const g0 = grimN(e); topo5(e, [WA, GB, WA, HG, EM]);
  joga(e, PS, pegaCav(e, GB, HG)); const g = grimN(e);
  ok(mao(e).includes(GB) && mao(e).includes(HG), 'Urso e Giant na mão'); igual(g.length, g0.length + 3, 'três voltam');
  igual([...g.slice(0, 3)].sort(), [EM, WA, WA].sort(), 'as três no fundo'); igual(g.slice(3), g0, 'o resto do grimório intacto em cima');
});
prova('Pictures of Spider-Man', 'controle: só criaturas são oferecidas, até duas; recusar deixa as cinco no fundo', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, PS], A] }); topo5(e, [GB, HG, EM, WA, WA]); const ofertas: string[] = []; const f = pegaCav(e);
  joga(e, PS, (p: any) => { if (p.tipo === 'cavar') for (const o of p.ops) if (o.a === 'cavar') ofertas.push(e.objs[o.id].n); return f(p); });
  ok(!ofertas.includes(WA), 'terreno não'); ok(ofertas.includes(GB), 'criatura sim'); igual([...grimN(e).slice(0, 5)].sort(), [GB, HG, EM, WA, WA].sort(), 'as cinco no fundo');
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, PS], A] }), PS), 'sem {G}');
});
prova('Memorial to Unity', '{2}{G},{T}, sacrifique: olha cinco, pega uma criatura; o resto vai ao FUNDO em ordem aleatória', () => {
  const e = cena({ campo: [[0, 'Memorial to Unity'], ...T(3, FO)], mao: [A] }); const g0 = grimN(e); topo5(e, [WA, GB, WA, WA, EM]);
  virar(e, 'Memorial to Unity', 0, pegaCav(e, GB)); const g = grimN(e);
  ok(mao(e).includes(GB), 'Urso na mão'); ok(naZona(e, 0, 'cemiterio').includes('Memorial to Unity'), 'sacrificado');
  igual([...g.slice(0, 4)].sort(), [EM, WA, WA, WA].sort(), 'quatro no fundo'); igual(g.slice(4), g0, 'topo de antes');
});
prova('Invasion of Ixalan', 'ao entrar: olha cinco, pega uma permanente; o resto vai ao FUNDO', () => {
  const e = cena({ campo: T(2, FO), mao: [[0, 'Invasion of Ixalan'], A] }); const g0 = grimN(e); topo5(e, [EM, GB, WA, WA, HG]);
  joga(e, 'Invasion of Ixalan', pegaCav(e, GB)); const g = grimN(e);
  ok(mao(e).includes(GB), 'Urso na mão'); igual([...g.slice(0, 4)].sort(), [EM, HG, WA, WA].sort(), 'quatro no fundo'); igual(g.slice(4), g0);
});

// ───────── família "terra de depósito" (CR 602.2b/605.3a): a habilidade de mana sem {T} ("{1}, Remove X storage counters: Add X
// mana in any combination") é outra ativação da mesma permanente: o plano de mana a soma ao {T}: {C} dela, que pode pagar o {1}.
// Antes o plano usava uma habilidade só por permanente (mana-plano.ts, usoFiltro).
const DEPOSITO: [string, string][] = [['Calciform Pools', 'W'], ['Dreadship Reef', 'U'], ['Fungal Reaches', 'R'], ['Molten Slagheap', 'B'], ['Saltcrusted Steppe', 'G']];
const marcN = (e: any, n: string) => (e.objs[e.campo.find((id: number) => e.objs[id].n === n)].marc || {}).storage || 0;
prova('Saltcrusted Steppe', 'regra (602.2b): as cinco terras de depósito sozinhas, com 2 marcadores, pagam {1}{cor} ({T}: {C} paga o {1} da remoção, saem 2 da cor); com 1 marcador não, e {2}{cor} não', () => {
  for (const [n, cor] of DEPOSITO) {
    const mk = (k: number) => cena({ campo: [[0, n, { obj: { marc: { storage: k } } }]], mao: [A] });
    ok(!!M.planoMana(mk(2), 0, { g: 1, p: [cor] }), n + ': {1}{' + cor + '} com 2 marcadores');
    ok(!M.planoMana(mk(1), 0, { g: 1, p: [cor] }), n + ': com 1 marcador só sai 1 mana');
    ok(!M.planoMana(mk(2), 0, { g: 2, p: [cor] }), n + ': 3 manas não');
  }
});
const SP = 'Saltcrusted Steppe', SA = 'Serra Angel';
const passo = (n: number, w: number) => cena({ campo: [[0, SP, { obj: { marc: { storage: n } } }], ...T(w, WA)], mao: [[0, SA], A] });
prova('Saltcrusted Steppe', 'Serra Angel ({3}{W}{W}) com 2 marcadores + 3 Wastes e com 3 marcadores + 2 Wastes; jogando: gasta os 2 marcadores e o Steppe vira', () => {
  ok(podeConjurar(passo(2, 3), SA), '2 + 3'); ok(podeConjurar(passo(3, 2), SA), '3 + 2'); ok(podeConjurar(passo(4, 1), SA), '4 + 1: o {T}: {C} do Steppe paga o {1}');
  const e = passo(2, 3); joga(e, SA); ok(e.campo.some((id: number) => e.objs[id].n === SA), 'Serra entrou'); igual(marcN(e, SP), 0, 'os 2 marcadores');
  ok(e.objs[e.campo.find((id: number) => e.objs[id].n === SP)].virada, 'o Steppe virou para {C}');
});
prova('Saltcrusted Steppe', 'controle: 1 marcador + 3 Wastes não pagam Serra (4 manas); sem marcadores o Steppe dá só {C}; Grizzly Bears com 3 marcadores sozinho paga', () => {
  ok(!podeConjurar(passo(1, 3), SA), '1 + 3'); ok(!podeConjurar(passo(0, 4), SA), 'sem {W}');
  ok(podeConjurar(cena({ campo: [[0, SP, { obj: { marc: { storage: 3 } } }]], mao: [[0, GB], A] }), GB), 'Urso sozinho');
  ok(!podeConjurar(cena({ campo: [[0, SP, { obj: { marc: { storage: 3 } } }]], mao: [[0, 'Lightning Bolt'], A] }), 'Lightning Bolt'), 'não {R}');
});
