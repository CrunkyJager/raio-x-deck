// src/motor/testes/prova/mesa-wraith23-9.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, ativa, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ate } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', OR = 'Ornithopter';
const A: any = [0, OR];

// ---------- família: palavra-chave com parâmetro no filtro (kw/semKw 'caminhadaTerreno:Island', pilha.ts temKw) ----------
// Stormtide Leviathan: "Creatures without flying or islandwalk can't attack."
const SL = 'Stormtide Leviathan', CF = 'Chatterfang, Squirrel General', LA = 'Lord of Atlantis';
prova(SL, 'criatura com forestwalk (Chatterfang) não ataca: só islandwalk isenta', () => {
  const e = cena({ campo: [[0, SL], [0, CF], [0, 'Cold-Eyed Selkie']], mao: [A] });
  ok(!M.podeAtacarObj(e, objN(e, 0, CF), 0), 'forestwalk não basta'); ok(M.podeAtacarObj(e, objN(e, 0, 'Cold-Eyed Selkie'), 0), 'islandwalk ataca');
});
prova(SL, 'controle: sem o Leviatã a Chatterfang ataca; com o Leviatã o próprio Leviatã ataca', () => {
  const s = cena({ campo: [[0, CF]], mao: [A] }); ok(M.podeAtacarObj(s, objN(s, 0, CF), 0), 'sem Leviatã');
  const e = cena({ campo: [[0, SL]], mao: [A] }); ok(M.podeAtacarObj(e, objN(e, 0, SL), 0), 'o Leviatã tem islandwalk');
});
prova('regra 702.14', "temKw com parâmetro: 'caminhadaTerreno:Island' só bate na de Ilha; sem parâmetro bate em qualquer uma", () => {
  const e = cena({ campo: [[0, CF], [0, LA]], mao: [A] }); const c = objN(e, 0, CF);
  ok(M.temKw(e, c, 'caminhadaTerreno'), 'tem caminhada'); ok(M.temKw(e, c, 'caminhadaTerreno:Forest'), 'de Floresta'); ok(!M.temKw(e, c, 'caminhadaTerreno:Island'), 'não de Ilha');
  ok(!M.temKw(e, c, 'voar:Island'), 'palavra sem parâmetro não'); ok(M.temKw(e, objN(e, 0, LA), 'caminhadaTerreno:Island') === false, 'o Senhor dá aos Tritões, não a si');
});

