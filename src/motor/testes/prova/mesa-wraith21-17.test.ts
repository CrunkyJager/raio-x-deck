// src/motor/testes/prova/mesa-wraith21-17.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, noCampo, ativa, resolveTudo, objN } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const mira = (e: any, f: (o: any) => boolean) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && f(o)) : -1;

// ── família "target player or planeswalker … that player or that planeswalker's controller controls" (filtro ctrl 'alvo' lê o controlador do objeto mirado por alvo com jog) ──
const CP = 'Chandra, Pyrogenius';
prova(CP, '−10: 6 no planeswalker alvo e 6 em cada criatura do controlador dele; o jogador não leva', () => {
  const e = cena({ campo: [[0, CP], [1, 'Liliana, the Necromancer'], [1, 'Colossal Dreadmaw'], [0, 'Grizzly Bears']] }); e.perg = null;
  objN(e, 0, CP).marc.loyalty = 10; const L = objN(e, 1, 'Liliana, the Necromancer');
  ativa(e, CP, 2); resolveTudo(e, mira(e, (o: any) => o.o === L.id));
  igual([noCampo(e, 1), noCampo(e, 0).includes('Grizzly Bears'), e.jogs[1].vida], [[], true, 40], 'Liliana e Dreadmaw morrem; o urso seu fica');
});
prova(CP, 'controle: −10 num jogador: 6 nele e 6 em cada criatura dele', () => {
  const e = cena({ campo: [[0, CP], [1, 'Colossal Dreadmaw'], [0, 'Grizzly Bears']] }); e.perg = null; objN(e, 0, CP).marc.loyalty = 10;
  ativa(e, CP, 2); resolveTudo(e, mira(e, (o: any) => o.jog === 1));
  igual([noCampo(e, 1), noCampo(e, 0).includes('Grizzly Bears'), e.jogs[1].vida], [[], true, 34]);
});
prova('Chandra Nalaar', '+1: 1 de dano no jogador ou planeswalker alvo', () => {
  const e = cena({ campo: [[0, 'Chandra Nalaar'], [1, 'Liliana, the Necromancer']] }); e.perg = null; const L = objN(e, 1, 'Liliana, the Necromancer');
  ativa(e, 'Chandra Nalaar', 0); resolveTudo(e, mira(e, (o: any) => o.o === L.id)); igual([L.marc.loyalty, e.jogs[1].vida], [3, 40]);
});
prova('regra: "that player or that planeswalker\'s controller" (ctrl alvo)', 'só o alvo de jogador-ou-objeto conta o controlador; alvo de criatura comum não', () => {
  const e = cena({ campo: [[1, 'Colossal Dreadmaw'], [0, 'Grizzly Bears']] }); const D = objN(e, 1, 'Colossal Dreadmaw'), B = objN(e, 0, 'Grizzly Bears');
  const f = { tipo: ['Creature'], ctrl: 'alvo', zona: 'campo' };
  const ctx = (def: any) => ({ voce: 0, alvos: [[{ o: D.id, ts: D.ts }]], defAlvos: [def], ilegal: {} });
  igual([M.bate(e, D, f, ctx({ f: { tipo: ['Planeswalker'] }, jog: 'jogador' })), M.bate(e, B, f, ctx({ f: { tipo: ['Planeswalker'] }, jog: 'jogador' }))], [true, false]);
  ok(!M.bate(e, D, f, ctx({ f: { tipo: ['Creature'] } })), 'alvo sem jog: não');
});

