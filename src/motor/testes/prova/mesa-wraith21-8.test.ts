// src/motor/testes/prova/mesa-wraith21-8.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, objN, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const nAtv = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length; };
const xMax = (p: any) => p.tipo === 'x' ? 0 : -1;   // X em ordem decrescente: 0 = o maior que cabe

// ── família ativada dada por animar (habil.atv no animar: vai no o.anim e vale pelo prazo dele) ──
const LR = 'Lavaclaw Reaches', SP = 'Spawning Pool';
prova(LR, "{1}{B}{R}: vira 2/2 Elemental até o fim do turno com '{X}: +X/+0 até o fim do turno'", () => {
  const e = cena({ campo: [[0, LR], ...terrenos(3, 0, 'Swamp'), ...terrenos(3)] });
  const n0 = nAtv(e, LR); ativa(e, LR, n0 - 1); resolveTudo(e);
  const s = objN(e, 0, LR); igual([M.temTipo(e, s, 'Creature'), M.poder(e, s), nAtv(e, LR)], [true, 2, n0 + 1], 'animada ganhou a ativada');
  ativa(e, LR, n0); resolveTudo(e, xMax); igual([M.poder(e, s), M.resistencia(e, s)], [6, 2], 'X = 4 (3 terrenos + ela mesma): +4/+0');
});
prova(SP, 'controle: terreno sem animar não regenera (só a ativada de virar criatura)', () => {
  const e = cena({ campo: [[0, SP], ...terrenos(3, 0, 'Swamp')] }); igual(nAtv(e, SP), 1);
});
prova(SP, "{B}: regenerar só existe enquanto é a Skeleton 1/1 ('{B}: Regenerate this creature')", () => {
  const e = cena({ campo: [[0, SP], ...terrenos(3, 0, 'Swamp')] });
  const n0 = nAtv(e, SP); ativa(e, SP, n0 - 1); resolveTudo(e);
  const s = objN(e, 0, SP); igual([M.temTipo(e, s, 'Creature'), nAtv(e, SP)], [true, n0 + 1], 'ganhou regenerar');
  ativa(e, SP, n0); resolveTudo(e); ok(!!s.regen, 'escudo de regeneração');
});

// ── família trocar poder e resistência (op trocarPR, camada 7d: 613.4d) ──
const WF = 'Wandering Fumarole';
prova(WF, "{2}{U}{R}: vira 1/4 até o fim do turno com '{0}: troca poder e resistência'; trocar de novo destroca", () => {
  const e = cena({ campo: [[0, WF], ...terrenos(2, 0, 'Island'), ...terrenos(2)] });
  const n0 = nAtv(e, WF); ativa(e, WF, n0 - 1); resolveTudo(e); const s = objN(e, 0, WF);
  igual([M.poder(e, s), M.resistencia(e, s), M.atvDe(e, s).length], [1, 4, 4], '1/4 com a ativada (2 de mana + animar + {0})');
  ativa(e, WF, nAtv(e, WF) - 1); resolveTudo(e); igual([M.poder(e, s), M.resistencia(e, s)], [4, 1], 'trocou: 4/1');
  s.marc['+1/+1'] = 1; igual([M.poder(e, s), M.resistencia(e, s)], [5, 2], '7d depois do marcador (7c): 1/4 +1/+1 = 2/5, trocado = 5/2');
  delete s.marc['+1/+1']; ativa(e, WF, nAtv(e, WF) - 1); resolveTudo(e); igual([M.poder(e, s), M.resistencia(e, s)], [1, 4], 'trocou de novo: 1/4');
});

// ── família atrasado "a próxima mágica DESTE turno" (gatilhoAtrasado com quando.nesteTurno, que o motor já tinha) ──
const ATP = 'Adaptive Training Post', LB = 'Lightning Bolt';
const conjBolt = (e: any) => { e.por(0, LB, { zona: 'mao' }); e.por(0, 'Mountain'); M.avancar(e);
  const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); M.responder(e, k);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); };
prova(ATP, 'remover três marcadores: copie a próxima instantânea/feitiço que você conjurar NESTE turno', () => {
  const e = cena({ campo: [[0, ATP]] }); objN(e, 0, ATP).marc.charge = 3; ativa(e, ATP, 0); resolveTudo(e);
  conjBolt(e); igual(e.jogs[1].vida, 34, 'Bolt + cópia: 6');
});
prova(ATP, 'regra: ativada e sem mágica neste turno, no próximo turno não copia', () => {
  const e = cena({ campo: [[0, ATP]] }); objN(e, 0, ATP).marc.charge = 3; ativa(e, ATP, 0); resolveTudo(e);
  e.turno.n += 2; conjBolt(e); igual(e.jogs[1].vida, 37, 'só o Bolt');
});
