// src/motor/testes/prova/mesa-reprova81.test.ts — EXARCH nuvem 30/12: ângulos extras para Chandra, Dressed to Kill e Thunderous Velocipede.
// O esperado vem do texto Oracle, não do banco/cartas. O grimório da cena é só Wastes (o topo é o fim da lista).
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, andaAte, podeConjurar, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const CD = 'Chandra, Dressed to Kill', TV = 'Thunderous Velocipede', ZA = 'Zariel, Archduke of Avernus';
const BO = 'Lightning Bolt', HG = 'Hill Giant', GB = 'Grizzly Bears', MT = 'Mountain', WA = 'Wastes', FO = 'Forest';
const pw = (n: string, l: number, j = 0) => [j, n, { obj: { marc: { loyalty: l } } }];
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const T = (n: number, t: string) => terrenos(n, 0, t);
const exilio = (e: any) => naZona(e, 0, 'exilio');
const esperaMeuTurno = (e: any) => { const n0 = e.turno.n; for (let g = 0; g < 8 && !(e.turno.ativo === 0 && e.turno.n > n0); g++) { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); } };
const recusaJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);

prova(CD, '−7 em 3 jogadores: o Bolt do exílio mirando o terceiro jogador causa 3 + X=1 só a ele; os outros não mudam', () => {
  const e = cena({ campo: [pw(CD, 7), ...T(5, MT)], mao: [A], jogs: 3 }); noGrim(e, BO); usaPW(e, CD, 2); resolveTudo(e);
  joga(e, BO, alvoJ(2)); igual(e.jogs[2].vida, 36, '3 + 1'); igual(e.jogs[1].vida, 40); igual(e.jogs[0].vida, 40);
});
prova(CD, '−7: Hill Giant do exílio (VM 4, X=4) com o emblema causa 4 ao alvo oponente, e a criatura entra', () => {
  const e = cena({ campo: [pw(CD, 7), ...T(5, MT)], mao: [A] }); noGrim(e, HG); usaPW(e, CD, 2); resolveTudo(e);
  joga(e, HG, alvoJ(1)); ok(noCampo(e, 0).includes(HG), 'Hill Giant em jogo'); igual(e.jogs[1].vida, 36, 'X = 4');
});
prova(CD, '−7: a permissão acaba no fim do turno — as vermelhas exiladas não são conjuráveis no turno seguinte', () => {
  const e = cena({ campo: [pw(CD, 7), ...T(5, MT)], mao: [A] }); noGrim(e, BO); usaPW(e, CD, 2); resolveTudo(e, recusaJogar);
  ok(exilio(e).includes(BO), 'Bolt segue exilado'); esperaMeuTurno(e); ok(!podeConjurar(e, BO), 'turno seguinte: não');
});
prova(CD, '+1 (exilar): carta vermelha que não é mágica instantânea (Hill Giant) pode ser conjurada no turno, pagando o custo cheio; sem mana não conjura', () => {
  const e = cena({ campo: [pw(CD, 3), ...T(4, MT)], mao: [A] }); noGrim(e, HG); usaPW(e, CD, 1); resolveTudo(e); joga(e, HG); ok(noCampo(e, 0).includes(HG), 'conjurou');
  const f = cena({ campo: [pw(CD, 3), ...T(3, MT)], mao: [A] }); noGrim(f, HG); usaPW(f, CD, 1); resolveTudo(f); ok(!podeConjurar(f, HG), 'só 3 manas: não paga {3}{R}');
});

prova(TV, 'ficha criada pelo OPONENTE não recebe o marcador (só o que eu controlo)', () => {
  const e = cena({ campo: [[0, TV], pw(ZA, 4, 1)], mao: [A] }); e.turno.ativo = 1; e.perg = null; M.avancar(e); ativa(e, ZA, 1); resolveTudo(e);
  const f = fichas(e, 1); ok(f.length >= 1, 'ficha do oponente existe'); igual(mais1(f[0]), 0, 'sem marcador');
});
prova(TV, 'dois Velocipedes: cada um soma um marcador (Urso entra com +2)', () => {
  const e = cena({ campo: [[0, TV], [0, TV], [0, FO], [0, WA]], mao: [[0, GB], A] }); joga(e, GB); igual(mais1(objN(e, 0, GB)), 2, 'Urso: 2');
});
prova(TV, 'criatura do oponente conjurada com o Velocipede em jogo meu não recebe marcador', () => {
  const e = cena({ campo: [[0, TV]], mao: [A, [1, GB]] }); const o = e.por(1, GB, { zona: 'mao' }); ok(o, 'Urso do oponente'); 
  M.mover(e, o.id ?? o, 'campo'); igual(mais1(objN(e, 1, GB)), 0, 'sem marcador');
});
