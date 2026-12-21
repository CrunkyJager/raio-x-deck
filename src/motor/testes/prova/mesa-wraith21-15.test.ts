// src/motor/testes/prova/mesa-wraith21-15.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { bancoProprio } from '../../../dados/cartas';
import { prova, reprovada, cena, M, ok, igual, naZona, noCampo, objN, conj, resolveTudo, ativa, ate, andaAte, atacaCom, fecha } from './ajuda';
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
// carta achada pelo nome que ainda não tem arquivo no banco: só no teste, uma criatura comum com esse nome (a busca é por nome)
const comNome = (e: any, n: string, z: string) => { const db: any = bancoProprio(); if (!db[n]) db[n] = { ...db['Grizzly Bears'], n }; e.por(0, n, { zona: z }); };
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };

// ── família "search your library and/or graveyard" = buscar ouCemiterio (campo que já existia: Sanctum of All; as cartas não usavam) ──
const RV = 'Raven Clan War-Axe', EV = 'Eivor, Battle-Ready', MK = 'Monk of the Open Hand', GM = 'Grand Master of Flowers';
for (const z of ['grimorio', 'cemiterio'] as const) prova(RV, `ao entrar: procura Eivor no grimório e/ou no cemitério e põe na mão (achou no ${z})`, () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], [0, 'Plains']], mao: [[0, RV]] }); comNome(e, EV, z);
  M.avancar(e); conj(e, RV); resolveTudo(e, ou(pega(e, EV), sim));
  ok(noCampo(e, 0).includes(RV), 'entrou'); ok(naZona(e, 0, 'mao').includes(EV), 'Eivor na mão'); ok(!naZona(e, 0, z).includes(EV), 'saiu do ' + z);
});
prova(GM, '+1 (2º): procura Monk of the Open Hand no grimório e/ou no cemitério', () => {
  const e = cena({ campo: [[0, GM]] }); comNome(e, MK, 'cemiterio');
  leal(e, GM, 3); ativa(e, GM, 0);   // sem criatura no campo só o 2º +1 é oferecido
  resolveTudo(e, ou(pega(e, MK), sim));
  igual([naZona(e, 0, 'mao'), naZona(e, 0, 'cemiterio')], [[MK], []], 'do cemitério para a mão');
});

