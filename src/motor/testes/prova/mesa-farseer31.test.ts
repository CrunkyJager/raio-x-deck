// src/motor/testes/prova/mesa-farseer31.test.ts — FARSEER 29/12: faltas da fila consertadas no motor. Esperado: Oracle.
import { prova, cena, M, igual, ok, conj, alvoJog, resolveTudo, terrenos, noCampo, objN, ativa, atacaCom, fecha, naZona, respE } from './ajuda';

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

// ── Vraska the Unseen ── "+1: Until your next turn, whenever a creature deals combat damage to Vraska the Unseen, destroy that
// creature." (efeitoTemporario proximoTurnoSeu com gat dano recebe este; doEvento no dano = a fonte)
const VU = 'Vraska the Unseen';
const passa = (e: any) => M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a))));
const ateAtaqueDo = (e: any, j: number) => { for (let g = 0; g < 3000 && !e.fim; g++) { if (!e.perg) { M.avancar(e); continue; } if (e.perg.tipo === 'atacar' && e.turno.ativo === j) return; passa(e); } throw new Error('não chegou ao ataque'); };
const ateFimCombate = (e: any) => { const n = e.turno.n; for (let g = 0; g < 3000 && !e.fim && e.turno.n === n && !['principal2', 'final'].includes(e.turno.passo); g++) { if (!e.perg) M.avancar(e); else passa(e); } };
const vraskaMais1 = (bichos: any[]) => {
  const e = cena({ campo: [[0, VU], ...bichos] }); objN(e, 0, VU).marc.loyalty = 5;
  M.avancar(e); ativa(e, VU, 0); resolveTudo(e); igual(objN(e, 0, VU).marc.loyalty, 6, '+1'); return e;
};
const atacaVraska = (e: any, ...nomes: string[]) => {
  ateAtaqueDo(e, 1); const v = objN(e, 0, VU); for (const n of nomes) { const c = objN(e, 1, n); c.doente = false; atacaCom(e, c, { o: v.id }); }
  fecha(e, 'atacar'); ateFimCombate(e);
};
prova(VU, '+1: no turno do oponente, a criatura que dá dano de combate nela é destruída', () => {
  const e = vraskaMais1([[1, 'Grizzly Bears']]); atacaVraska(e, 'Grizzly Bears');
  igual(objN(e, 0, VU).marc.loyalty, 4, 'levou 2'); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'o urso foi destruído');
});
prova(VU, 'sem o +1 nada acontece com quem ataca', () => {
  const e = cena({ campo: [[0, VU], [1, 'Grizzly Bears']] }); objN(e, 0, VU).marc.loyalty = 5; atacaVraska(e, 'Grizzly Bears');
  ok(noCampo(e, 1).includes('Grizzly Bears'), 'o urso fica'); igual(objN(e, 0, VU).marc.loyalty, 3);
});
prova(VU, 'só quem deu dano nela: a outra que atacou o jogador fica', () => {
  const e = vraskaMais1([[1, 'Grizzly Bears'], [1, 'Hill Giant']]);
  ateAtaqueDo(e, 1); const v = objN(e, 0, VU); const u = objN(e, 1, 'Grizzly Bears'), h = objN(e, 1, 'Hill Giant'); u.doente = h.doente = false;
  atacaCom(e, u, { o: v.id }); atacaCom(e, h, { jog: 0 }); fecha(e, 'atacar'); ateFimCombate(e);
  ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'o urso foi'); ok(noCampo(e, 1).includes('Hill Giant'), 'o gigante fica');
});
const ateMeuTurno = (e: any) => { const n = e.turno.n; for (let g = 0; g < 5000 && !e.fim; g++) { if (e.turno.ativo === 0 && e.turno.n > n) return; if (!e.perg) M.avancar(e); else passa(e); } throw new Error('não voltou ao meu turno'); };
prova(VU, 'prazo: no meu turno seguinte o efeito acaba; no 2º ataque do oponente o urso fica', () => {
  const e = vraskaMais1([[1, 'Grizzly Bears']]);
  ateAtaqueDo(e, 1); fecha(e, 'atacar'); ateFimCombate(e); // 1º turno do oponente: não ataca
  ateMeuTurno(e);
  atacaVraska(e, 'Grizzly Bears');
  ok(noCampo(e, 1).includes('Grizzly Bears'), 'o efeito já tinha acabado'); igual(objN(e, 0, VU).marc.loyalty, 4, 'levou 2');
});

// ── Mordenkainen ── "−10: Exchange your hand and your library, then shuffle your library. You get an emblem with 'You have
// no maximum hand size.'" (op trocarMaoGrimorio + embaralhar + emblema maoMax tudo)
const MK = 'Mordenkainen';
prova(MK, '−10: a mão vira o grimório e o grimório vira a mão; sem tamanho máximo de mão', () => {
  const e = cena({ campo: [[0, MK]], mao: [[0, 'Shock'], [0, 'Grizzly Bears']], grimorio: 12 }); objN(e, 0, MK).marc.loyalty = 10;
  const J = e.jogs[0], gri = J.zonas.grimorio.slice(), mao = J.zonas.mao.slice();
  M.avancar(e); ativa(e, MK, 2); resolveTudo(e);
  igual(J.zonas.mao.slice().sort(), gri.slice().sort(), 'a mão é o grimório antigo'); igual(J.zonas.grimorio.slice().sort(), mao.slice().sort(), 'o grimório é a mão antiga');
  ok(!J.zonas.mao.some((id: any) => e.objs[id].compT), 'pôr na mão não é comprar'); igual(M.maoMax(e, 0), Infinity, 'emblema: sem máximo'); igual(M.maoMax(e, 1), 7, 'o oponente segue com 7');
  ok(!noCampo(e, 0).includes(MK), 'lealdade 0: vai ao cemitério');
});
prova(MK, 'o emblema fica depois que ele sai: na limpeza não descarto', () => {
  const e = cena({ campo: [[0, MK]], grimorio: 12 }); objN(e, 0, MK).marc.loyalty = 10;
  M.avancar(e); ativa(e, MK, 2); resolveTudo(e); const n = e.jogs[0].zonas.mao.length; ok(n > 7);
  for (let g = 0; g < 3000 && !e.fim && e.turno.ativo === 0; g++) { if (!e.perg) M.avancar(e); else passa(e); }
  igual(e.jogs[0].zonas.mao.length, n, 'nada descartado');
});

// ── Dack Fayden ── "−6: You get an emblem with 'Whenever you cast a spell that targets one or more permanents, gain control
// of those permanents.'" (emblema com gat alvoDe por mágica minha → ganharControle doEvento)
const DF = 'Dack Fayden';
const dackEmb = (campo: any[], mao: any[]) => {
  const e = cena({ campo: [[0, DF], ...terrenos(3, 0, 'Forest'), ...campo], mao }); objN(e, 0, DF).marc.loyalty = 6;
  M.avancar(e); ativa(e, DF, 1); resolveTudo(e); ok(!noCampo(e, 0).includes(DF), 'saiu com 0'); ok((e.efTemp || []).some((t: any) => t.emb), 'emblema'); return e;
};
prova(DF, '−6: conjuro Giant Growth na criatura do oponente e ela passa a ser minha', () => {
  const e = dackEmb([[1, 'Grizzly Bears']], [[0, 'Giant Growth']]); const u = objN(e, 1, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Giant Growth'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === u.id) : -1);
  igual(e.objs[u.id].ctrl, 0, 'o urso é meu'); ok(noCampo(e, 0).includes('Grizzly Bears'));
});
prova(DF, 'sem o emblema (só o Dack em campo) a mesma mágica não rouba nada', () => {
  const e = cena({ campo: [[0, DF], ...terrenos(3, 0, 'Forest'), [1, 'Grizzly Bears']], mao: [[0, 'Giant Growth']] }); const u = objN(e, 1, 'Grizzly Bears');
  M.avancar(e); conj(e, 'Giant Growth'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === u.id) : -1);
  igual(e.objs[u.id].ctrl, 1);
});

// ── Tarrian's Journal // The Tomb of Aclazotz ── "{T}: You may cast a creature spell from your graveyard this turn. If you do,
// it enters with a finality counter on it and is a Vampire in addition to its other types." (est podeJogar aoJogar → pil.marcEntra + pil.subEntra)
const TJ = "Tarrian's Journal", UR = 'Grizzly Bears', temSub = (e: any, o: any, t: string) => (M.dadoDe(e, o).sub || []).includes(t);
const tumba = (extra: any[] = []) => {
  const e = cena({ campo: [[0, TJ, { obj: { face: 1 } }], ...terrenos(2, 0, 'Forest')], mao: extra });
  const u = e.por(0, UR, { zona: 'cemiterio' }); ativa(e, TJ, 0); resolveTudo(e); return { e, u };
};
const doCemT = (e: any, id: number) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === id); resolveTudo(e); };
prova(TJ, 'o Urso conjurado do cemitério entra com marcador de finalidade e é Vampiro além de Urso', () => {
  const { e, u } = tumba(); doCemT(e, u.id);
  const o = objN(e, 0, UR); ok(o, 'Urso no campo');
  igual(o.marc.finality, 1, 'marcador de finalidade'); ok(temSub(e, o, 'Vampire'), 'é Vampiro'); ok(temSub(e, o, 'Bear'), 'continua Urso');
});
prova(TJ, 'com finalidade: ao morrer vai para o exílio, não para o cemitério', () => {
  const { e, u } = tumba(); doCemT(e, u.id); const o = objN(e, 0, UR);
  M.executar(e, { op: 'destruir', em: 'este' } as any, { voce: 0, este: o.id, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, () => 0 as any); resolveTudo(e);
  igual(e.objs[u.id].zona, 'exilio', 'exilado');
});
prova(TJ, 'controle: o Urso conjurado da mão no mesmo turno não ganha nada', () => {
  const { e } = tumba([[0, UR]]); M.avancar(e); conj(e, UR); resolveTudo(e);
  const o = noCampo(e, 0).includes(UR) ? objN(e, 0, UR) : null; ok(o, 'Urso da mão no campo');
  ok(!(o!.marc.finality > 0), 'sem finalidade'); ok(!temSub(e, o!, 'Vampire'), 'não é Vampiro');
});

// ── Tevesh Szat, Doom of Fools ── "−10: Gain control of all commanders. Put all commanders from the command zone onto the
// battlefield under your control." (ganharControle em todos comandante + mover de comando para campo sobControle voce)
const TS = 'Tevesh Szat, Doom of Fools';
const tevesh = () => {
  const e = cena({ jogs: 3, campo: [[0, TS, { obj: { marc: { loyalty: 10 } } }], [1, 'Krenko, Mob Boss', { obj: { cmd: true } }]] });
  const k = objN(e, 1, 'Krenko, Mob Boss'); const c = e.por(2, 'Edgar Markov', { zona: 'comando' }); c.cmd = true;
  const g = e.por(1, 'Grizzly Bears', { zona: 'campo' });
  ativa(e, TS, 2); resolveTudo(e); return { e, k, c, g };
};
prova(TS, '−10: o comandante no campo do oponente passa a ser meu', () => {
  const { e, k } = tevesh(); igual(e.objs[k.id].ctrl, 0, 'controlo o Krenko'); igual(e.objs[k.id].zona, 'campo');
});
prova(TS, '−10: o comandante da zona de comando entra no campo sob meu controle (dono continua o outro)', () => {
  const { e, c } = tevesh(); igual(e.objs[c.id].zona, 'campo', 'Edgar no campo'); igual(e.objs[c.id].ctrl, 0, 'sob meu controle'); igual(e.objs[c.id].dono, 2, 'dono é o 2');
});
prova(TS, 'controle: criatura que não é comandante fica com o dono', () => {
  const { e, g } = tevesh(); igual(e.objs[g.id].ctrl, 1, 'Urso continua do 1');
});

// ── Karn, Living Legacy ── "−7: You get an emblem with 'Tap an untapped artifact you control: This emblem deals 1 damage
// to any target.'" (efeitoTemporario emblema com atv → objeto na zona de comando em e.emblemas; prioridade oferece)
const KL = 'Karn, Living Legacy', EMB = 'Emblema (' + KL + ')';
const karn = (arts = 2) => {
  const e = cena({ jogs: 2, campo: [[0, KL, { obj: { marc: { loyalty: 7 } } }], ...Array.from({ length: arts }, () => [0, 'Sol Ring'] as any)] });
  ativa(e, KL, 2); resolveTudo(e); return e;
};
const embId = (e: any) => (e.emblemas || []).find((id: number) => e.objs[id].n === EMB);
prova(KL, '−7: o emblema fica na zona de comando, fora das zonas do jogador', () => {
  const e = karn(); const id = embId(e); ok(id !== undefined, 'emblema criado');
  igual(e.objs[id].zona, 'comando'); ok(!e.jogs[0].zonas.comando.includes(id), 'não é carta do comando');
  ok(!noCampo(e, 0).includes(EMB), 'não está no campo');
});
prova(KL, 'emblema: virar um artefato desvirado → 1 de dano no oponente (fonte = o emblema)', () => {
  const e = karn(); const v = e.jogs[1].vida;
  ativa(e, EMB, 0); fecha(e, 'custo'); alvoJog(e, 1); resolveTudo(e);
  igual(e.jogs[1].vida, v - 1, 'oponente perdeu 1');
  igual(e.campo.filter((id: number) => e.objs[id].n === 'Sol Ring' && e.objs[id].virada).length, 1, 'um Sol Ring virou');
});
prova(KL, 'emblema: sem artefato desvirado não oferece', () => {
  const e = karn(0); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && o.id === embId(e)), 'não oferece sem artefato');
});
prova(KL, 'emblema: dois artefatos → duas ativações no mesmo turno (sem limite)', () => {
  const e = karn(2); const v = e.jogs[1].vida;
  for (let i = 0; i < 2; i++) { ativa(e, EMB, 0); fecha(e, 'custo'); alvoJog(e, 1); resolveTudo(e); }
  igual(e.jogs[1].vida, v - 2);
});

// ── Ob Nixilis of the Black Oath ── "−8: You get an emblem with '{1}{B}, Sacrifice a creature: You gain X life and draw X
// cards, where X is the sacrificed creature's power.'"
const ON = 'Ob Nixilis of the Black Oath', EMB2 = 'Emblema (' + ON + ')';
prova(ON, 'emblema: {1}{B} + sacrificar criatura de poder 4 → ganho 4 e compro 4', () => {
  const e = cena({ jogs: 2, campo: [[0, ON, { obj: { marc: { loyalty: 8 } } }], ...terrenos(2, 0, 'Swamp'), [0, 'Serra Angel']] });
  ativa(e, ON, 2); resolveTudo(e);
  const v = e.jogs[0].vida, m = e.jogs[0].zonas.mao.length;
  ativa(e, EMB2, 0); fecha(e, 'custo'); resolveTudo(e);
  ok(!noCampo(e, 0).includes('Serra Angel'), 'sacrificou'); igual(e.jogs[0].vida, v + 4, 'ganhou 4'); igual(e.jogs[0].zonas.mao.length, m + 4, 'comprou 4');
});
