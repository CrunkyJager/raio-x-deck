// src/motor/testes/prova/mesa-wraith30-12.test.ts — WRAITHSEER nuvem 30/12: consertos das reprovadas do EXARCH 30/12
// (Vow of Duty, Vivien on the Hunt). O esperado vem do texto Oracle, não do banco/cartas.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, objN, terrenos, conj } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const T = (n: number, t: string) => terrenos(n, 0, t);
const pw = (n: string, l: number, j = 0) => [j, n, { obj: { marc: { loyalty: l } } }];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const GB = 'Grizzly Bears', HG = 'Hill Giant', PL = 'Plains', WA = 'Wastes', SO = 'Sorin, Vengeful Bloodlord';

// ───────── família "restrição de ataque contra um jogador só" (CR 508.1c): "can't attack you [or planeswalkers you control]"
// dada por Aura/Equipamento (afeta 'equipada', contra {jog:'voce'}) só tira aquele jogador (e os planeswalkers dele) dos alvos.
const VD = 'Vow of Duty';
const encanta = (e: any, alvo: string, j?: number) => { e.perg = null; M.avancar(e); conj(e, VD); resolveTudo(e, alvoN(e, alvo, j)); };
// opções de ataque de uma criatura na primeira declaração do jogador j: [{jog} | {o: nome}]
const alvosDe = (e: any, j: number, n: string) => {
  for (let g = 0; g < 200 && !(e.perg && e.perg.tipo === 'atacar' && e.perg.j === j); g++) { if (!e.perg) M.avancar(e); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); }
  ok(e.perg && e.perg.tipo === 'atacar' && e.perg.j === j, 'declaração de ataque do jogador ' + j);
  return e.perg.ops.filter((o: any) => o.a === 'atacar' && e.objs[o.id].n === n).map((o: any) => o.jog !== undefined ? 'j' + o.jog : e.objs[o.o].n);
};
prova('Vow of Duty', 'regra (508.1c, mesa de 3): a criatura do oponente 1 encantada por mim não ataca a mim nem o meu planeswalker, mas ataca o oponente 2', () => {
  const e = cena({ jogs: 3, campo: [[0, PL], ...T(2, WA), [1, HG], pw(SO, 4)], mao: [[0, VD], A] }); encanta(e, HG, 1);
  const at = alvosDe(e, 1, HG); ok(at.includes('j2'), 'ataca o terceiro jogador: ' + at); ok(!at.includes('j0') && !at.includes(SO), 'nem eu nem o meu planeswalker: ' + at);
});
prova('Vow of Duty', 'Oracle "can\'t attack you": na MINHA criatura (mesa de 3) ela ataca os dois oponentes e o planeswalker deles; +2/+2 e vigilância seguem', () => {
  const e = cena({ jogs: 3, campo: [[0, PL], ...T(2, WA), [0, GB], pw(SO, 4, 2)], mao: [[0, VD], A] }); encanta(e, GB, 0);
  igual([M.poder(e, objN(e, 0, GB)), M.resistencia(e, objN(e, 0, GB))], [4, 4]); ok(M.temKw(e, objN(e, 0, GB), 'vigilancia'));
  e.jogs[0].zonas.mao.length = 0; const at = alvosDe(e, 0, GB); ok(at.includes('j1') && at.includes('j2') && at.includes(SO), 'todos os alvos: ' + at);
});
prova('Vow of Duty', 'controle: a outra criatura do oponente (sem Aura) segue podendo me atacar', () => {
  const e = cena({ jogs: 3, campo: [[0, PL], ...T(2, WA), [1, HG], [1, GB]], mao: [[0, VD], A] }); encanta(e, HG, 1);
  const at = alvosDe(e, 1, GB); ok(at.includes('j0') && at.includes('j2'), 'o Urso dele me ataca: ' + at);
});

// ───────── família "any number of … milled/revealed this way" (escolha de 0..N entre as cartas movidas): mover com em {todos: lembrada}
// e qtd {ate:'qualquer'} pergunta uma a uma (com 'nenhum' para parar); cavar com pega {ate:'qualquer'} idem (Xenagos -6).
const VV = 'Vivien on the Hunt', XG = 'Xenagos, the Reveler', SA = 'Serra Angel';
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const noTopo = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const mao = (e: any) => naZona(e, 0, 'mao'), cemit = (e: any) => naZona(e, 0, 'cemiterio'), exilio = (e: any) => naZona(e, 0, 'exilio');
// escolhe só a carta de nome n (uma vez) e depois para
const soEsta = (e: any, n: string) => { let ja = false; return (p: any) => { const k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === n); if (!ja && k >= 0) { ja = true; return k; } const z = p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto'); return z; }; };
prova('Vivien on the Hunt', 'regra: "any number of creature cards milled this way": levo só o Urso e deixo o Hill Giant moído no cemitério (para reanimar)', () => {
  const e = cena({ campo: [pw(VV, 4)], mao: [A] }); for (let i = 0; i < 3; i++) noTopo(e, WA); noTopo(e, HG); noTopo(e, GB);
  usaPW(e, VV, 1, soEsta(e, GB)); ok(mao(e).includes(GB), 'Urso na mão: ' + mao(e)); ok(!mao(e).includes(HG) && cemit(e).includes(HG), 'Gigante ficou no cemitério: ' + cemit(e));
  igual(objN(e, 0, VV).marc.loyalty, 5, '+1');
});
prova('Vivien on the Hunt', 'Oracle: só as criaturas MOÍDAS desta vez são oferecidas — a criatura que já estava no cemitério (Serra Angel) não; nenhuma escolhida = nada na mão', () => {
  const e = cena({ campo: [pw(VV, 4)], mao: [A] }); e.por(0, SA, { zona: 'cemiterio' }); for (let i = 0; i < 4; i++) noTopo(e, WA); noTopo(e, GB); let nomes: string[] = [];
  const m0 = mao(e).length; usaPW(e, VV, 1, (p: any) => { if (p.tipo === 'escolherCarta') nomes = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.a === 'nenhum'); });
  igual(nomes, [GB], 'só o Urso moído'); igual(mao(e).length, m0, 'nenhuma'); ok(cemit(e).includes(GB) && cemit(e).includes(SA));
});
prova('Vivien on the Hunt', 'controle: sem escolher nada à mão (agente), as criaturas moídas vão todas para a mão e as Wastes ficam no cemitério', () => {
  const e = cena({ campo: [pw(VV, 4)], mao: [A] }); for (let i = 0; i < 3; i++) noTopo(e, WA); noTopo(e, HG); noTopo(e, GB);
  usaPW(e, VV, 1); ok(mao(e).includes(GB) && mao(e).includes(HG), 'as duas: ' + mao(e)); igual(cemit(e).filter((n: string) => n === WA).length, 3);
});
prova('Xenagos, the Reveler', '−6 (Oracle "any number of creature and/or land cards from among them"): ponho só o Urso no campo; o Hill Giant e o resto vão para o exílio', () => {
  const e = cena({ campo: [pw(XG, 6)], mao: [A] }); for (let i = 0; i < 5; i++) noTopo(e, SA); noTopo(e, HG); noTopo(e, GB);
  usaPW(e, XG, 2, soEsta(e, GB)); ok(objN(e, 0, GB), 'Urso no campo'); ok(exilio(e).includes(HG), 'Gigante exilado: ' + exilio(e)); igual(exilio(e).length, 6, 'as outras seis');
});
