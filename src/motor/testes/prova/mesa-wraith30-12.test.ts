// src/motor/testes/prova/mesa-wraith30-12.test.ts — WRAITHSEER nuvem 30/12: consertos das reprovadas do EXARCH 30/12
// (Vow of Duty, Vivien on the Hunt). O esperado vem do texto Oracle, não do banco/cartas.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, objN, terrenos, conj } from './ajuda';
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
