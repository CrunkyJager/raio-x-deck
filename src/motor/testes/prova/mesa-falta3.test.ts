// src/motor/testes/prova/mesa-falta3.test.ts — 18/12: cartas que tinham um pedaço do texto em "falta" no banco (dominar o ar).
// O esperado vem do texto Oracle (db/*.json), não do banco/cartas. O grimório da cena é só Wastes.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, naZona, objN, terrenos, conj, podeConjurar, noCampo, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const exil = (e: any, j: number, n: string) => e.jogs[j].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === n);
const viradas = (e: any, j = 0) => e.campo.filter((i: number) => e.objs[i].ctrl === j && e.objs[i].virada).length;
const mira = (e: any, n: string | null) => (p: any) => p.tipo !== 'alvo' ? -1 : p.ops.findIndex((o: any) => n === null ? o.o === undefined : o.o !== undefined && e.objs[o.o].n === n);
const joga = (e: any, n: string, alvo: string | null) => { M.avancar(e); conj(e, n); resolveTudo(e, mira(e, alvo)); };

// ───────── Avatar's Wrath
const AW = "Avatar's Wrath";
const ira = (campo: any[], alvo: string | null, terras = 6) => { const e = cena({ campo: [...terrenos(terras, 0, 'Plains'), ...terrenos(6, 1, 'Mountain'), ...campo], mao: [[0, AW], A, [1, 'Hill Giant']] }); joga(e, AW, alvo); return e; };
prova(AW, 'a escolhida fica; as outras criaturas, dos dois lados, vão para o exílio, e ela também', () => {
  const e = ira([[0, 'Grizzly Bears'], [0, 'Serra Angel'], [1, 'Colossal Dreadmaw']], 'Grizzly Bears');
  ok(noCampo(e, 0).includes('Grizzly Bears')); ok(!noCampo(e, 0).includes('Serra Angel')); ok(!noCampo(e, 1).includes('Colossal Dreadmaw'));
  ok(exil(e, 0, 'Serra Angel')); ok(exil(e, 1, 'Colossal Dreadmaw')); ok(naZona(e, 0, 'exilio').includes(AW), 'exila a si mesma');
});
prova(AW, 'conjuro a minha do exílio por {2} em vez de {3}{W}{W}: com 2 terrenos sobrando dá, e vira só os 2', () => {
  const e = ira([[0, 'Serra Angel'], [1, 'Colossal Dreadmaw']], null); igual(viradas(e), 4); ok(podeConjurar(e, 'Serra Angel')); ok(!podeConjurar(e, 'Colossal Dreadmaw'), 'a do oponente é do dono');
  conj(e, 'Serra Angel'); resolveTudo(e); ok(noCampo(e, 0).includes('Serra Angel')); igual(viradas(e), 6);
});
prova(AW, 'com 1 terreno sobrando não dá para conjurar por {2}', () => { const e = ira([[0, 'Serra Angel']], null, 5); ok(exil(e, 0, 'Serra Angel')); ok(!podeConjurar(e, 'Serra Angel')); });
prova(AW, 'até o meu próximo turno o oponente só conjura da mão; depois conjura a dele do exílio por {2}', () => {
  const e = ira([[1, 'Colossal Dreadmaw']], null); const d = exil(e, 1, 'Colossal Dreadmaw'), g = e.jogs[1].zonas.mao.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Hill Giant');
  andaAte(e, 'manutencao'); while (e.turno.ativo !== 1 || e.turno.passo !== 'principal1') andaAte(e, e.turno.ativo === 1 ? 'principal1' : 'manutencao');
  ok(M.podeConjurar(e, 1, g), 'da mão pode'); ok(!M.podeConjurar(e, 1, d), 'do exílio ainda não');
  M.fimProxTurno(e, 0); ok(M.podeConjurar(e, 1, d), 'acabou a trava: pode');
  e.campo.filter((i: number) => e.objs[i].ctrl === 1).slice(2).forEach((i: number) => { e.objs[i].virada = true; }); ok(M.podeConjurar(e, 1, d), 'bastam 2 terrenos para uma criatura de 6');
});
prova(AW, 'a trava não me atinge e o {2} acaba quando a carta sai do exílio', () => {
  const e = ira([[0, 'Serra Angel']], null); const s = exil(e, 0, 'Serra Angel'); ok(M.podeConjurar(e, 0, s)); M.mover(e, s.id, 'mao'); ok(!M.podeConjurar(e, 0, s), 'na mão volta a custar 5'); M.mover(e, s.id, 'exilio'); ok(!M.podeConjurar(e, 0, s), 'outro exílio não dá permissão');
});

// ───────── Airbender Ascension
const AB = 'Airbender Ascension';
prova(AB, 'ao entrar exila até uma criatura; o dono pode conjurá-la por {2} (a minha Serra Angel volta e põe um marcador)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, 'Serra Angel']], mao: [[0, AB], A] }); joga(e, AB, 'Serra Angel'); ok(exil(e, 0, 'Serra Angel'));
  conj(e, 'Serra Angel'); resolveTudo(e); ok(noCampo(e, 0).includes('Serra Angel')); igual(viradas(e), 4); igual(objN(e, 0, AB).marc.quest, 1);
});
prova(AB, 'a criatura do oponente: quem pode conjurar por {2} é ele, no turno dele, não eu', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), ...terrenos(2, 1, 'Plains'), [1, 'Colossal Dreadmaw']], mao: [[0, AB], A] }); joga(e, AB, 'Colossal Dreadmaw'); const d = exil(e, 1, 'Colossal Dreadmaw'); ok(d);
  ok(!M.podeConjurar(e, 0, d)); ok(!M.podeConjurar(e, 1, d), 'criatura: só no turno dele'); while (e.turno.ativo !== 1 || e.turno.passo !== 'principal1') andaAte(e, e.turno.ativo === 1 ? 'principal1' : 'manutencao'); ok(M.podeConjurar(e, 1, d));
});
prova(AB, 'pode não escolher criatura nenhuma', () => { const e = cena({ campo: [...terrenos(2, 0, 'Plains'), [1, 'Hill Giant']], mao: [[0, AB], A] }); joga(e, AB, null); ok(noCampo(e, 1).includes('Hill Giant')); ok(noCampo(e, 0).includes(AB)); });
