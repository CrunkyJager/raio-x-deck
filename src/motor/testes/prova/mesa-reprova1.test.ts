// src/motor/testes/prova/mesa-reprova1.test.ts — reprova1: casos extras do EXARCH (nuvem 18/12) ao reprovar de novo as cartas consertadas.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { test } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha } from './ajuda';
void [test, reprovada, respE, andaAte, podeConjurar, ate, atacaCom, fecha, objN, naZona];
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const HG = 'Hill Giant', GB = 'Grizzly Bears', SA = 'Serra Angel', W = 'Wastes', PL = 'Plains';
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');

// ---------- Single Combat ----------
prova('Single Combat', 'Oracle: "criatura OU planeswalker" — com criaturas e um planeswalker (Garruk) escolho UM só dos três permanentes e sacrifico o resto', () => {
  const e = cena({ campo: [...terr(3, W), ...terr(2, PL), [0, HG], [0, GB], [0, 'Garruk, Primal Hunter'], [1, SA]], mao: [[0, 'Single Combat'], A] }); joga(e, 'Single Combat');
  igual(noCampo(e, 0).filter((n: string) => [HG, GB, 'Garruk, Primal Hunter'].includes(n)).length, 1, 'sobra um só entre criaturas e planeswalker'); igual(noCampo(e, 1).filter((n: string) => n === SA).length, 1, 'quem só tem uma não sacrifica');
});
prova('Single Combat', 'três jogadores: cada um dos três mantém uma só criatura', () => {
  const e = cena({ jogs: 3, campo: [...terr(3, W), ...terr(2, PL), [0, HG], [0, GB], [1, SA], [1, HG], [2, GB], [2, HG]], mao: [[0, 'Single Combat'], A] }); joga(e, 'Single Combat');
  for (const j of [0, 1, 2]) igual(noCampo(e, j).filter((n: string) => [HG, GB, SA].includes(n)).length, 1, 'jogador ' + j);
});

// ---------- Brilliant Restoration ----------
prova('Brilliant Restoration', 'Aura (Bear Umbra) sem NENHUMA criatura no campo: não há o que encantar, então ela fica no cemitério (303.4g) e o Sol Ring volta normalmente', () => {
  const e = cena({ campo: [...terr(4, PL), ...terr(3, W)], mao: [[0, 'Brilliant Restoration'], A] }); e.por(0, 'Bear Umbra', { zona: 'cemiterio' }); e.por(0, 'Sol Ring', { zona: 'cemiterio' }); e.perg = null!;
  joga(e, 'Brilliant Restoration');
  ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring voltou'); ok(!noCampo(e, 0).includes('Bear Umbra'), 'Aura sem criatura não entra'); ok(cemit(e).includes('Bear Umbra'), 'Aura segue no cemitério');
});
prova('Brilliant Restoration', 'Aura devolvida pode encantar a criatura do OPONENTE (Enchant creature não restringe controlador): com só a Serra dele em campo a Umbra se liga a ela', () => {
  const e = cena({ campo: [...terr(4, PL), ...terr(3, W), [1, SA]], mao: [[0, 'Brilliant Restoration'], A] }); e.por(0, 'Bear Umbra', { zona: 'cemiterio' }); e.perg = null!;
  joga(e, 'Brilliant Restoration', (p: any) => p.tipo === 'encantar' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === SA) : -1);
  ok(noCampo(e, 0).includes('Bear Umbra'), 'a Aura voltou sob meu controle'); igual([M.poder(e, objN(e, 1, SA)), M.resistencia(e, objN(e, 1, SA))], [6, 6], 'a Serra dele ganhou +2/+2');
});
