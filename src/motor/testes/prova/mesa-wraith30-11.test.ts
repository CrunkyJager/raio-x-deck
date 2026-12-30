// src/motor/testes/prova/mesa-wraith30-11.test.ts — WRAITHSEER nuvem 30/12: consertos das reprovadas do EXARCH 30/12
// (Thunderous Velocipede, Chandra, Dressed to Kill). O esperado vem do texto Oracle, não do banco/cartas.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, conj, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const T = (n: number, t: string) => terrenos(n, 0, t);
const vida = (e: any, j: number) => e.jogs[j].vida;
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const GB = 'Grizzly Bears', BO = 'Lightning Bolt', HG = 'Hill Giant', MT = 'Mountain', FO = 'Forest', WA = 'Wastes';

// ───────── família "entra com marcadores" para ficha (CR 614.1c, 111.1): a substituição vale para a ficha criada também.
const TV = 'Thunderous Velocipede', ZA = 'Zariel, Archduke of Avernus', DF = 'Dragon Fodder';
prova('Thunderous Velocipede', 'ficha de criatura (VM 0, ≤ 4) entra com +1 marcador: o Diabrete do Zariel 1/1 vira 2/2; as duas fichas do Dragon Fodder também', () => {
  const e = cena({ campo: [[0, TV], pw(ZA, 4)], mao: [A] }); usaPW(e, ZA, 1); igual(fichas(e).length, 1); igual(mais1(fichas(e)[0]), 1, 'Diabrete com +1');
  igual([M.poder(e, fichas(e)[0]), M.resistencia(e, fichas(e)[0])], [2, 2]);
  const f = cena({ campo: [[0, TV], ...T(2, MT)], mao: [[0, DF], A] }); joga(f, DF); igual(fichas(f).map(mais1), [1, 1], 'as duas fichas de Goblin');
});
prova('Thunderous Velocipede', 'controle: sem o Velocipede a ficha entra sem marcador; ficha do OPONENTE não ganha (só "you control"); mágica conjurada segue certa', () => {
  const e = cena({ campo: [pw(ZA, 4)], mao: [A] }); usaPW(e, ZA, 1); igual(mais1(fichas(e)[0]), 0, 'sem Velocipede');
  const f = cena({ campo: [[1, TV], ...T(2, MT)], mao: [[0, DF], A] }); joga(f, DF); igual(fichas(f).map(mais1), [0, 0], 'Velocipede do oponente');
  const g = cena({ campo: [[0, TV], [0, FO], [0, WA]], mao: [[0, GB], A] }); joga(g, GB); igual(mais1(objN(g, 0, GB)), 1, 'Urso conjurado');
});
prova('Renata, Called to the Hunt', 'caso de regra (614.1c em ficha): outra criatura minha entra com +1 — também a ficha criada (Dragon Fodder: duas fichas 2/2)', () => {
  const e = cena({ campo: [[0, 'Renata, Called to the Hunt'], ...T(2, MT)], mao: [[0, DF], A] }); joga(e, DF); igual(fichas(e).map(mais1), [1, 1]);
});
