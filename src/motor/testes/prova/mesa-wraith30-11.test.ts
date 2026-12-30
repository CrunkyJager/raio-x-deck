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

// ───────── família "você pode conjurar/jogar neste turno" (impulso, CR 601.2/305.1 com permissão até o fim do turno):
// a carta exilada fica marcada (permJogar) e é oferecida sempre que houver prioridade na velocidade dela; nada é perguntado na resolução.
const CD = 'Chandra, Dressed to Kill', topo = (e: any, n: string) => noGrim(e, n);
const temPergJogar = (f: (r: (p: any) => number) => void) => { let viu = false; f((p: any) => { if (p.tipo === 'jogar') viu = true; return -1; }); return viu; };
const oferecidas = (e: any) => M.opcoesPrioridade(e, 0).filter((o: any) => (o.a === 'conjurar' || o.a === 'terreno') && e.objs[o.id].zona === 'exilio').map((o: any) => e.objs[o.id].n).sort();
prova('Chandra, Dressed to Kill', '+1 (exilar): "you may cast it this turn" — sem pergunta na resolução; sem mana na hora (Montanha virada), com mana depois o Bolt exilado é conjurado no mesmo turno; no turno seguinte não', () => {
  const e = cena({ campo: [pw(CD, 3), [0, MT, { virada: true }]], mao: [A] }); topo(e, BO); e.perg = null; M.avancar(e); ativa(e, CD, 1); ok(!temPergJogar(r => resolveTudo(e, r)), 'não pergunta jogar/nenhum na resolução');
  ok(exilio(e).includes(BO), 'Bolt exilado'); ok(!podeConjurar(e, BO), 'sem mana ainda não'); objN(e, 0, MT).virada = false; e.perg = null; ok(podeConjurar(e, BO), 'com a Montanha desvirada depois: pode'); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 37); ok(cemit(e).includes(BO));
  const g = cena({ campo: [pw(CD, 3), [0, MT]], mao: [A] }); topo(g, BO); g.perg = null; M.avancar(g); ativa(g, CD, 1); resolveTudo(g); ok(podeConjurar(g, BO), 'neste turno sim');
  andaAte(g, 'final'); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); andaAte(g, 'final'); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); ok(exilio(g).includes(BO)); ok(!podeConjurar(g, BO), 'acabou o turno: não mais');
});
prova('Chandra, Dressed to Kill', '−7: o emblema já existe quando as vermelhas exiladas são conjuradas: Bolt 3 + X=1 (vida 36), depois o Hill Giant dispara X=4 (vida 32); a verde exilada não é oferecida', () => {
  const e = cena({ campo: [pw(CD, 7), ...T(5, MT)], mao: [A] }); noGrim(e, GB); noGrim(e, HG); noGrim(e, BO); e.perg = null; M.avancar(e); ativa(e, CD, 2); resolveTudo(e);
  igual(oferecidas(e), [BO, HG].sort(), 'só as vermelhas'); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 36, 'Bolt + emblema'); joga(e, HG, alvoJ(1)); igual(vida(e, 1), 32, 'emblema X=4 pelo Hill Giant'); ok(noCampo(e, 0).includes(HG));
});
prova('Chandra, Fire Artisan', '+1: "you may PLAY it this turn" — terreno exilado (Montanha) pode ser jogado como jogada de terreno; sem pergunta na resolução', () => {
  const e = cena({ campo: [pw('Chandra, Fire Artisan', 4)], mao: [A] }); topo(e, MT); e.perg = null; M.avancar(e); ativa(e, 'Chandra, Fire Artisan', 0); ok(!temPergJogar(r => resolveTudo(e, r)));
  igual(oferecidas(e), [MT], 'a Montanha do exílio é oferecida como terreno');
});
prova('Experimental Synthesizer', 'ao entrar: exila o topo e "until end of turn, you may play that card" — o Bolt exilado fica conjurável neste turno (com a Montanha), não na hora da resolução', () => {
  const e = cena({ campo: [[0, MT], [0, MT]], mao: [[0, 'Experimental Synthesizer'], A] }); topo(e, BO); e.perg = null; M.avancar(e); conj(e, 'Experimental Synthesizer'); ok(!temPergJogar(r => resolveTudo(e, r)));
  ok(exilio(e).includes(BO)); ok(podeConjurar(e, BO), 'Bolt conjurável do exílio'); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 37);
});
