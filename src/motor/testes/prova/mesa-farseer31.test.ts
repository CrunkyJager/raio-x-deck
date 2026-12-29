// src/motor/testes/prova/mesa-farseer31.test.ts — FARSEER 29/12: faltas da fila consertadas no motor. Esperado: Oracle.
import { prova, cena, M, igual, ok, conj, alvoJog, resolveTudo, terrenos, noCampo, objN, ativa } from './ajuda';

// ── Sower of Discord ── "Flying. As this creature enters, choose two players. Whenever damage is dealt to one of the chosen
// players, the other chosen player also loses that much life." (subst entra escolher jogador n 2 → escolha.jogs; quem 'outroEscolhido')
const SD = 'Sower of Discord';
const pegaJog = (...js: number[]) => { let k = 0; return (p: any) => p.tipo === 'escolha' && p.ctx?.o === 'jogador' ? (v => p.ops.findIndex((o: any) => o.v === v))(js[k++]) : -1; };
const monta = (js: number[]) => {
  const e = cena({ jogs: 4, campo: [...terrenos(6, 0, 'Swamp'), ...terrenos(2, 0, 'Mountain')], mao: [[0, SD], [0, 'Shock'], [0, 'Shock']] });
  M.avancar(e); conj(e, SD); resolveTudo(e, pegaJog(...js)); ok(noCampo(e, 0).includes(SD), 'o demônio entrou');
  return e;
};
const shock = (e: any, j: number) => { M.avancar(e); conj(e, 'Shock'); alvoJog(e, j); resolveTudo(e); };
prova(SD, 'escolho os jogadores 1 e 2: Shock no 1 tira 2 dele e o 2 perde 2', () => {
  const e = monta([1, 2]); const v = e.jogs.map((j: any) => j.vida);
  shock(e, 1);
  igual(e.jogs[1].vida, v[1] - 2, 'o 1 levou o dano'); igual(e.jogs[2].vida, v[2] - 2, 'o outro escolhido perde o mesmo');
  igual(e.jogs[3].vida, v[3], 'o 3 fora'); igual(e.jogs[0].vida, v[0], 'eu fora');
});
prova(SD, 'dano a quem não foi escolhido não dispara', () => {
  const e = monta([1, 2]); const v = e.jogs.map((j: any) => j.vida);
  shock(e, 3);
  igual(e.jogs[3].vida, v[3] - 2); igual(e.jogs[1].vida, v[1], 'o 1 fora'); igual(e.jogs[2].vida, v[2], 'o 2 fora');
});
prova(SD, 'posso escolher a mim: dano em mim faz o oponente escolhido perder igual (e vice-versa)', () => {
  const e = monta([0, 3]); const v = e.jogs.map((j: any) => j.vida);
  shock(e, 0); igual(e.jogs[0].vida, v[0] - 2); igual(e.jogs[3].vida, v[3] - 2, 'o 3 perde junto');
  shock(e, 3);
  igual(e.jogs[3].vida, v[3] - 4, 'dano no 3'); igual(e.jogs[0].vida, v[0] - 4, 'eu perco junto');
});
prova(SD, 'pergunta dois jogadores, o segundo sem o primeiro; a IA escolhe dois oponentes', () => {
  const viu: any[] = [];
  const e = cena({ jogs: 4, campo: [...terrenos(6, 0, 'Swamp')], mao: [[0, SD]] });
  M.avancar(e); conj(e, SD); resolveTudo(e, (p: any) => { if (p.tipo === 'escolha' && p.ctx?.o === 'jogador') viu.push(p.ops.map((o: any) => o.v)); return -1; });
  igual(viu.length, 2, 'duas perguntas'); igual(viu[0].length, 4, 'qualquer jogador'); igual(viu[1].length, 3, 'sem o primeiro');
  const F = e.objs[e.campo.find((id: number) => e.objs[id].n === SD)!];
  ok(F.escolha.jogs.length === 2 && !F.escolha.jogs.includes(0), 'dois oponentes: ' + JSON.stringify(F.escolha.jogs));
});

// ── Sorin Markov ── "−7: You control target player during that player's next turn." (CR 722: op controlarTurno, sem extraDepois)
const SM = 'Sorin Markov';
const turnosVistos = (e: any, n: number) => { const r: any[] = []; let ult = -1; for (let g = 0; g < 5000 && r.length < n && !e.fim; g++) {
  if (e.turno.n !== ult) { ult = e.turno.n; r.push([e.turno.ativo, M.decisor(e, e.turno.ativo)]); }
  if (!e.perg) M.avancar(e); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a)))); } return r; };
const menos7 = (jogs: number, alvo: number) => {
  const e = cena({ jogs, campo: [[0, SM]] }); objN(e, 0, SM).marc.loyalty = 7;
  M.avancar(e); ativa(e, SM, 2); alvoJog(e, alvo); resolveTudo(e); return e;
};
prova(SM, '−7 no oponente: controlo o próximo turno dele e depois ele segue normal (sem turno extra)', () => {
  const e = menos7(3, 2);
  igual(objN(e, 0, SM)?.marc?.loyalty ?? 0, 0, 'lealdade 7 − 7');
  igual(turnosVistos(e, 4), [[0, 0], [1, 1], [2, 0], [0, 0]], 'ordem e quem decide');
});
prova(SM, '−7 em mim mesmo não muda nada (722.2)', () => {
  const e = menos7(2, 0);
  igual(turnosVistos(e, 3), [[0, 0], [1, 1], [0, 0]]);
});
