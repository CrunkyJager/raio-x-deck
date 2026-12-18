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

// ---------- Folio of Fancies ----------
prova('Folio of Fancies', 'o OPONENTE também não tem limite de mão: na limpeza do turno DELE com 10 cartas na mão ninguém descarta (controle: sem o Folio ele descarta até 7)', () => {
  const passa = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
  const roda = (comFolio: boolean) => { const e = cena({ campo: comFolio ? [[0, 'Folio of Fancies']] : [], mao: [A] }); for (let i = 0; i < 9; i++) e.por(1, GB, { zona: 'mao' });
    andaAte(e, 'manutencao', passa); andaAte(e, 'principal1', passa); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'manutencao', passa); igual(e.turno.ativo, 0, 'voltou ao meu turno: a limpeza dele já passou'); return e; };
  const e = roda(true); ok(!cemit(e, 1).includes(GB), 'com o Folio ele não descartou'); ok(e.jogs[1].zonas.mao.length >= 10, 'mão dele intacta: ' + e.jogs[1].zonas.mao.length);
  const c = roda(false); ok(cemit(c, 1).includes(GB) && c.jogs[1].zonas.mao.length <= 7, 'controle: sem o Folio ele descarta até 7');
});

// ---------- Lier, Disciple of the Drowned ----------
const LI = 'Lier, Disciple of the Drowned';
const temConjurarDe = (e: any, n: string, zona: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); };
prova('Lier, Disciple of the Drowned', 'só INSTANTÂNEAS e FEITIÇOS do MEU cemitério: criatura (Grizzly Bears) no meu cemitério e Bolt no cemitério DELE não têm flashback', () => {
  const e = cena({ campo: [[0, LI], [0, 'Forest'], [0, 'Forest'], [0, 'Mountain']], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(1, 'Lightning Bolt', { zona: 'cemiterio' });
  ok(!temConjurarDe(e, GB, 'cemiterio'), 'criatura não ganha flashback'); ok(!temConjurarDe(e, 'Lightning Bolt', 'cemiterio'), 'o Bolt do cemitério dele não é meu');
  const c = cena({ campo: [[0, LI], [0, 'Mountain']], mao: [A] }); c.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); ok(temConjurarDe(c, 'Lightning Bolt', 'cemiterio'), 'controle: o meu Bolt tem');
});
prova('Lier, Disciple of the Drowned', 'sem a Lier em campo o Bolt do cemitério NÃO é conjurável (a Lier é quem concede o flashback)', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [A] }); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); ok(!temConjurarDe(e, 'Lightning Bolt', 'cemiterio'), 'sem Lier não');
});
