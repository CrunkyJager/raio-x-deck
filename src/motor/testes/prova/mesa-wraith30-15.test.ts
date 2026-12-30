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
