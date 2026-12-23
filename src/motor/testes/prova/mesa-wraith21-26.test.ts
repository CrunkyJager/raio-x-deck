// src/motor/testes/prova/mesa-wraith21-26.test.ts — WRAITHSEER nuvem 21/12 (ramo wraith-faltas21-26): faltas consertadas pela causa
// (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, terrenos, resolveTudo, resolvePilha } from './ajuda';
const nAtv = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length : -1; };
const ctxDe = (e: any, o: any) => ({ voce: o.ctrl, este: o.id, lki: {} }) as any;

// ── família mão máxima somada ("maximum hand size is reduced/increased by N": est maoMax com soma) ──
const JG = 'Jin-Gitaxias, Core Augur';
prova(JG, "Each opponent's maximum hand size is reduced by seven: 7 − 7 = 0; a minha continua 7", () => {
  const e = cena({ campo: [[0, JG]] }); igual([M.maoMax(e, 0), M.maoMax(e, 1)], [7, 0]);
});
prova(JG, 'a redução soma com outro número: Twenty-Toed Toad do oponente (mão 20) fica 20 − 7 = 13', () => {
  const e = cena({ campo: [[0, JG], [1, 'Twenty-Toed Toad']] }); igual(M.maoMax(e, 1), 13);
});
prova(JG, 'controle: oponente sem máximo (Reliquary Tower) continua sem máximo', () => {
  const e = cena({ campo: [[0, JG], [1, 'Reliquary Tower']] }); igual(M.maoMax(e, 1), Infinity);
});

// ── família mana que paga mágica filtrada OU qualquer habilidade (so.qualquerHabilidade) ──
const KR = 'Karn, Legacy Reforged';
const manaKarn = (e: any) => { const k = objN(e, 0, KR); M.executar(e, M.dadoDe(e, k).gat[0].fx[0], ctxDe(e, k), undefined as any); return e.jogs[0].restrita; };
prova(KR, "This mana can't be spent to cast nonartifact spells: paga Sol Ring, não paga Grizzly Bears", () => {
  const e = cena({ campo: [[0, KR], [0, 'Ornithopter']], mao: [[0, 'Sol Ring'], [0, 'Grizzly Bears']] }); manaKarn(e);
  const mao = e.jogs[0].zonas.mao.map((id: number) => e.objs[id]);
  igual(mao.map((o: any) => M.restritaPara(e, 0, o).length), [1, 0], 'artefato sim, criatura não-artefato não');
});
prova(KR, 'a mesma mana paga habilidade de fonte não-artefato: Mutavault virado ganha a ativada de {1}', () => {
  const e = cena({ campo: [[0, KR], [0, 'Ornithopter'], [0, 'Mutavault']] }); objN(e, 0, 'Mutavault').virada = true;
  const n0 = nAtv(e, 'Mutavault'); (e as any).perg = null; manaKarn(e); M.avancar(e);
  ok(nAtv(e, 'Mutavault') > n0, 'com a mana do Karn o {1}: vira 2/2 fica disponível');
});
