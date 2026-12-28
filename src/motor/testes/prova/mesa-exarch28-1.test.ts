// src/motor/testes/prova/mesa-exarch28-1.test.ts — FARSEER 28/12 (o lote do EXARCH na nuvem não rodou): cartas de moeda do deck Okaun/Zndrsplt.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, naZona, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, andaAte } from './ajuda';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const comMoedas = <T,>(seq: boolean[], fn: () => T): T => { const A = M.aleat; let i = 0;
  try { M.aleat = () => (seq[Math.min(i++, seq.length - 1)] ? 0.9 : 0.1); return fn(); } finally { M.aleat = A; } };
const MT = 'Mountain', GB = 'Grizzly Bears', OK = 'Okaun, Eye of Chaos';

// ── Fiery Gambit ({2}{R} feitiço) ──
const FG = 'Fiery Gambit';
// k = quantas moedas no máximo (a escolha de parar); seq = o que sai
const gambit = (seq: boolean[], k = 3, extra: any[] = []) => {
  const e = cena({ jogs: 3, campo: [...terrenos(3, 0, MT), [1, GB], ...extra], mao: [[0, FG]] });
  for (let i = 0; i < 12; i++) e.por(0, 'Wastes', { zona: 'grimorio' });
  const v = [vida(e, 1), vida(e, 2)], m0 = mao(e) - 1;
  comMoedas(seq, () => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === FG);
    resolveTudo(e, (p: any) => { return p.tipo === 'escolha' && p.ops?.[0]?.v !== undefined ? p.ops.findIndex((o: any) => o.v === k) : -1; }); });
  return { e, urso: naZona(e, 1, 'cemiterio').includes(GB), dano: [v[0] - vida(e, 1), v[1] - vida(e, 2)], compra: mao(e) - m0,
    viradas: Object.values(e.objs).filter((o: any) => o.zona === 'campo' && o.ctrl === 0 && o.n === MT && o.virada).length };
};
prova(FG, 'ganhou 3 de 3: 3 de dano na criatura alvo, 6 em cada oponente, compra nove e desvira os terrenos', () => {
  const r = gambit([true]); ok(r.urso, 'Urso morto'); igual(r.dano, [6, 6]); igual(r.compra, 9); igual(r.viradas, 0);
  ok(naZona(r.e, 0, 'cemiterio').includes(FG));
});
prova(FG, 'parou depois de 2 vitórias: 3 na criatura e 6 em cada oponente, não compra nem desvira', () => {
  const r = gambit([true], 2); ok(r.urso); igual(r.dano, [6, 6]); igual(r.compra, 0); igual(r.viradas, 3);
});
prova(FG, 'parou depois de 1 vitória: só os 3 de dano na criatura', () => {
  const r = gambit([true], 1); ok(r.urso); igual(r.dano, [0, 0]); igual(r.compra, 0);
});
prova(FG, 'ganhou 2 e perdeu a 3ª: "if you lose a flip, ~ has no effect" — nada acontece', () => {
  const r = gambit([true, true, false]); ok(!r.urso, 'Urso vivo'); igual(r.dano, [0, 0]); igual(r.compra, 0);
});
prova(FG, 'perdeu a 1ª: nada acontece', () => { const r = gambit([false]); ok(!r.urso); igual(r.dano, [0, 0]); });
prova(FG, 'as moedas ganhas antes da perda ainda contam como vitórias (Okaun dobra 2 vezes)', () => {
  const r = gambit([true, true, false], 3, [[0, OK]]); const o = objN(r.e, 0, OK); igual(M.poder(r.e, o), 3 * 4);
});
prova(FG, 'controle: sem criatura para alvo não dá para conjurar', () => {
  const e = cena({ campo: [...terrenos(3, 0, MT)], mao: [[0, FG]] }); if (!e.perg) M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id]?.n === FG));
});

// ── Karplusan Minotaur ({2}{R}{R} Minotaur Warrior 3/3) 
const KM = 'Karplusan Minotaur';
prova(KM, 'Creature — Minotaur Warrior 3/3', () => { const e = cena({ campo: [[0, KM]] }); const o = objN(e, 0, KM); igual([M.poder(e, o), M.resistencia(e, o)], [3, 3]); });
prova(KM, '"Whenever you win a coin flip, this creature deals 1 damage to any target": ganhou → 1 de dano', () => {
  const e = cena({ jogs: 2, campo: [[0, KM]] }); const v = vida(e, 1); const km = objN(e, 0, KM);
  M.evento(e, { ev: 'ganhaMoeda', j: 0 }); if (!e.perg) M.avancar(e);
  resolveTudo(e, (p: any) => p.ops ? p.ops.findIndex((o: any) => o.j === 1 || o.jog === 1) : -1); igual(v - vida(e, 1), 1); igual(km.dano || 0, 0);
});
prova(KM, 'controle: o oponente ganhar a moeda não dispara', () => {
  const e = cena({ jogs: 2, campo: [[0, KM]] }); M.evento(e, { ev: 'ganhaMoeda', j: 1 }); ok(!(e.pend || []).length && !e.pilha.length);
});

prova(KM, '"Whenever you lose a coin flip, … 1 damage to any target of an opponent\'s choice": quem escolhe o alvo é o oponente', () => {
  const e = cena({ jogs: 2, campo: [[0, KM]] }); const v = vida(e, 0); const quem: number[] = [];
  M.evento(e, { ev: 'perdeMoeda', j: 0 }); if (!e.perg) M.avancar(e);
  resolveTudo(e, (p: any) => { if (!p.ops?.some((o: any) => o.jog !== undefined)) return -1; quem.push(p.j); return p.ops.findIndex((o: any) => o.jog === 0); });
  igual(quem, [1], 'o oponente escolhe'); igual(v - vida(e, 0), 1, 'ele mirou em mim');
});
prova(KM, 'controle: o oponente perder a moeda não dispara', () => {
  const e = cena({ jogs: 2, campo: [[0, KM]] }); M.evento(e, { ev: 'perdeMoeda', j: 1 }); ok(!(e.pend || []).length && !e.pilha.length);
});
prova(KM, 'manutenção cumulativa: 1 marcador de idade e 1 moeda; na manutenção seguinte 2 marcadores e 2 moedas', () => {
  const e = cena({ jogs: 2, campo: [[0, KM]] }); const km = objN(e, 0, KM);
  const tiro = (p: any) => p.ops?.some((o: any) => o.jog !== undefined) ? p.ops.findIndex((o: any) => o.jog === 1) : -1;
  // para no fim do turno do oponente (o ataque do Minotaur fica de fora da conta) e anda até a minha compra: só a manutenção no meio
  const minhaManut = () => { let v = 0; comMoedas([true], () => { andaAte(e, 'final', tiro); while (e.turno.ativo !== 1) { andaAte(e, 'principal2', tiro); andaAte(e, 'final', tiro); }
    v = vida(e, 1); andaAte(e, 'compra', tiro); }); igual(e.turno.ativo, 0); return v - vida(e, 1); };
  igual(minhaManut(), 1, '1 moeda ganha = 1 de dano'); igual((km.marc as any)?.age, 1);
  igual(minhaManut(), 2, '2 moedas ganhas = 2 de dano'); igual((km.marc as any)?.age, 2);
});

prova(KM, '"Cumulative upkeep—Flip a coin": não pagar = sacrifica, sem jogar moeda', () => {
  const e = cena({ jogs: 2, campo: [[0, KM]] }); const km = objN(e, 0, KM); let viu = false, v = 0;
  const nao = (p: any) => { if (p.tipo === 'aMenosQuePagar') { viu = p.ops.some((o: any) => o.a === 'pagar'); return p.ops.findIndex((o: any) => o.a === 'naoPagar'); } return -1; };
  comMoedas([true], () => { andaAte(e, 'final', nao); while (e.turno.ativo !== 1) { andaAte(e, 'principal2', nao); andaAte(e, 'final', nao); }
    v = vida(e, 1); andaAte(e, 'compra', nao); });
  ok(viu, 'pagar era oferecido'); igual(km.zona, 'cemiterio', 'sacrificado'); igual(vida(e, 1), v, 'nenhuma moeda');
});

// ── Desperate Gambit ({R} instantânea) ──
const DG = 'Desperate Gambit', LB = 'Lightning Bolt', SH = 'Shock';
// conjura o Gambit (escolhe o Raio na pilha como fonte) e depois o Raio resolve no oponente
const gambito = (cara: boolean, fonte = LB) => {
  const e = cena({ jogs: 2, campo: [...terrenos(2, 0, MT)], mao: [[0, DG], [0, LB]] }); const v = vida(e, 1);
  comMoedas([cara], () => {
    if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB);
    const alvoOp = (p: any) => p.ops.findIndex((o: any) => o.j === 1 || o.jog === 1);
    while (e.perg && e.perg.tipo !== 'acao') M.responder(e, Math.max(0, alvoOp(e.perg)));   // Raio no oponente, fica na pilha
    respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DG);
    resolveTudo(e, (p: any) => p.ops ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === fonte) : -1);
  });
  ok(naZona(e, 0, 'cemiterio').includes(LB), 'o Raio resolveu'); igual(vida(e, 0), 40, 'nada em mim');
  return v - vida(e, 1);
};
prova(DG, 'ganhou: a fonte escolhida (Lightning Bolt na pilha) causa o dobro — 6', () => { igual(gambito(true), 6); });
prova(DG, 'perdeu: o próximo dano dela é prevenido — 0', () => { igual(gambito(false), 0); });
prova(DG, '"the next time": só a primeira vez dobra (um 2º dano da mesma criatura vem normal)', () => {
  const e = cena({ jogs: 2, campo: [[0, 'Prodigal Pyromancer'], ...terrenos(1, 0, MT)], mao: [[0, DG]] }); const v = vida(e, 1);
  const pp = objN(e, 0, 'Prodigal Pyromancer'); pp.doente = false; pp.entrouT = -1;
  comMoedas([true], () => { conjDG(e); });
  const q1 = M.substDano(e, 1, { fonte: pp, jog: 1 }), q2 = M.substDano(e, 1, { fonte: pp, jog: 1 });
  igual([q1, q2], [2, 1]); igual(vida(e, 1), v);
});
const conjDG = (e: any) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DG); resolveTudo(e); };
prova(DG, 'controle: a fonte é sua — a do oponente não é oferecida', () => {
  const e = cena({ jogs: 2, campo: [...terrenos(1, 0, MT), [1, GB]], mao: [[0, DG]] }); let viu: string[] = [];
  comMoedas([true], () => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DG);
    resolveTudo(e, (p: any) => { if (p.ctx?.fonteDano) viu = p.ops.map((o: any) => e.objs[o.o].n); return -1; }); });
  ok(!viu.includes(GB), 'Urso do oponente: ' + viu);
});

// ── Impulsive Maneuvers ({2}{R}{R} encantamento) ──
const IM = 'Impulsive Maneuvers';
const manobra = (cara: boolean) => {
  const e = cena({ jogs: 2, campo: [[0, IM], [0, GB]] }); const v = [vida(e, 0), vida(e, 1)];
  const o = objN(e, 0, GB); o.doente = false; o.entrouT = -1;
  comMoedas([cara], () => { ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); resolveTudo(e); andaAte(e, 'fimCombate'); });
  return [v[0] - vida(e, 0), v[1] - vida(e, 1)];
};
prova(IM, 'criatura ataca e ganhou a moeda: dano de combate em dobro (Urso 2 → 4)', () => { igual(manobra(true), [0, 4]); });
prova(IM, 'perdeu a moeda: o dano de combate dela é prevenido', () => { igual(manobra(false), [0, 0]); });

// ── Game of Chaos ({R}{R}{R} feitiço) ── a decisão de continuar é de quem ganhou a última; aposta 1, 2, 4…
const GC = 'Game of Chaos';
// seq = moedas (true = eu ganho); cont = respostas de "jogar de novo" na ordem (true = continua)
const caos = (seq: boolean[], cont: boolean[], extra: any[] = [], vidaOp?: number) => {
  const e = cena({ jogs: 2, campo: [...terrenos(3, 0, MT), ...extra], mao: [[0, GC]] }); if (vidaOp) e.jogs[1].vida = vidaOp;
  const v0 = [vida(e, 0), vida(e, 1)]; let k = 0; const quem: number[] = [];
  comMoedas(seq, () => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GC);
    resolveTudo(e, (p: any) => { if (p.tipo !== 'escolha' || p.ops?.[0]?.v === undefined) return -1; quem.push(p.j);
      const c = cont[Math.min(k++, cont.length - 1)]; return p.ops.findIndex((o: any) => o.v === (c ? 1 : 0)); }); });
  return { e, eu: vida(e, 0) - v0[0], op: vida(e, 1) - v0[1], quem };
};
prova(GC, 'ganhou a 1ª e parou: ganha 1 de vida e o oponente perde 1', () => {
  const r = caos([true], [false]); igual([r.eu, r.op], [1, -1]); igual(r.quem, [0]); ok(naZona(r.e, 0, 'cemiterio').includes(GC));
});
prova(GC, 'perdeu a 1ª: perde 1, o oponente ganha 1, e QUEM DECIDE é o oponente', () => {
  const r = caos([false], [false]); igual([r.eu, r.op], [-1, 1]); igual(r.quem, [1]);
});
prova(GC, 'a aposta dobra a cada moeda: ganha (1), ganha (2), perde (4) e o oponente para → −1 eu, +1 ele', () => {
  const r = caos([true, true, false], [true, true, false]); igual([r.eu, r.op], [1 + 2 - 4, -1 - 2 + 4]); igual(r.quem, [0, 0, 1]);
});
prova(GC, 'ganha, perde (o oponente continua), ganha: +1 −2 +4 = +3 para mim', () => {
  const r = caos([true, false, true], [true, true, false]); igual([r.eu, r.op], [3, -3]); igual(r.quem, [0, 1, 0]);
});
prova(GC, 'cada moeda ganha é vitória para o Okaun (dobra o poder)', () => {
  const r = caos([true, true], [true, false], [[0, OK]]); igual(M.poder(r.e, objN(r.e, 0, OK)), 3 * 4);
});
prova(GC, 'controle: oponente com 3 de vida — ganha 1 e 2, ele chega a 0 e perde; não há 3ª moeda', () => {
  const r = caos([true, true, true], [true, true, true], [], 3); igual(r.e.jogs[1].vida, 0); igual(r.quem, [0]); ok(M.vivos(r.e).length === 1, 'só eu vivo');
});

// ── Damocles Base, Sword of Kang (Vehicle 5/5): dano de combate a jogador → escolha vilã do jogador ──
const DB = 'Damocles Base, Sword of Kang';
const vila = (perde: boolean, jv = 40) => {
  const e = cena({ jogs: 2, campo: [[0, DB], [1, GB]] }); e.jogs[1].vida = jv; const db = objN(e, 0, DB); const quem: number[] = [];
  const m0 = mao(e), v0 = vida(e, 1);
  M.evento(e, { ev: 'dano', fonte: db.id, combate: true, q: 5, jog: 1 }); if (!e.perg) M.avancar(e);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'talvez') return -1; quem.push(p.j); return perde ? 0 : 1; });
  return { e, quem, comprou: mao(e) - m0, perdeu: v0 - vida(e, 1) };
};
prova(DB, 'quem escolhe é o jogador atingido', () => { igual(vila(true).quem, [1]); });
prova(DB, 'escolheu perder 2: perde 2 de vida e você compra 2; o Urso fica', () => {
  const r = vila(true); igual([r.perdeu, r.comprou], [2, 2]); ok(r.e.campo.some((id: number) => r.e.objs[id].n === GB));
});
prova(DB, 'escolheu a outra: sacrifica criatura não-ficha; ninguém perde vida nem compra', () => {
  const r = vila(false); igual([r.perdeu, r.comprou], [0, 0]); ok(naZona(r.e, 1, 'cemiterio').includes(GB));
});
prova(DB, 'agente: com vida baixa (8) prefere sacrificar', () => {
  const e = cena({ jogs: 2, campo: [[0, DB], [1, GB]] }); e.jogs[1].vida = 8; const db = objN(e, 0, DB);
  M.evento(e, { ev: 'dano', fonte: db.id, combate: true, q: 5, jog: 1 }); if (!e.perg) M.avancar(e); resolveTudo(e);
  igual(vida(e, 1), 8); ok(naZona(e, 1, 'cemiterio').includes(GB));
});

// ── Lavabrink Floodgates ({3}{R} artefato): manutenção de cada jogador: pode pôr ou tirar 1 marcador de ruína; com 3+, sacrifica; quando fizer, 6 de dano a cada criatura ──
const LF = 'Lavabrink Floodgates';
// anda até a manutenção do próximo jogador e responde o talvez (0 = pôr, depois 0/1 = tirar)
const manutLF = (e: any, resp: (p: any) => number) => { const a = e.turno.ativo; andaAte(e, 'final', resp); while (e.turno.ativo === a) { andaAte(e, 'compra', resp); } };
prova(LF, 'cada manutenção: quem decide é o jogador do turno; pôr 3 → sacrifica e 6 em cada criatura', () => {
  const e = cena({ jogs: 2, campo: [[0, LF], [0, 'Hill Giant'], [1, GB]] }); const lf = objN(e, 0, LF); const quem: number[] = [];
  const sim = (p: any) => { if (p.tipo !== 'talvez') return -1; quem.push(p.j); return 0; };
  manutLF(e, sim); manutLF(e, sim); igual((lf.marc as any)?.doom, 2); ok(e.campo.includes(lf.id));
  manutLF(e, sim); igual(lf.zona, 'cemiterio', 'sacrificado com 3');
  ok(!e.campo.some((id: number) => M.temTipo(e, e.objs[id], 'Creature')), 'todas as criaturas morreram');
  igual(quem, [1, 0, 1], 'decide o jogador do turno');
});
prova(LF, 'não pôr: pode tirar um', () => {
  const e = cena({ jogs: 2, campo: [[0, LF]] }); const lf = objN(e, 0, LF); lf.marc = { doom: 2 } as any; let n = 0;
  manutLF(e, (p: any) => p.tipo !== 'talvez' ? -1 : (n++ === 0 ? 1 : 0)); igual((lf.marc as any)?.doom, 1); igual(n, 2);
});
prova(LF, 'controle: nem pôr nem tirar fica igual; com 0 nem pergunta tirar', () => {
  const e = cena({ jogs: 2, campo: [[0, LF]] }); const lf = objN(e, 0, LF); let n = 0;
  manutLF(e, (p: any) => p.tipo !== 'talvez' ? -1 : (n++, 1)); igual((lf.marc as any)?.doom || 0, 0); igual(n, 1);
});

// ── Aclazotz, Deepest Betrayal: ao atacar, cada oponente descarta 1; para cada um que não puder, você compra 1 ──
const AZ = 'Aclazotz, Deepest Betrayal';
const ataqueAZ = (maos: number[]) => {
  const e = cena({ jogs: 3, campo: [[0, AZ]], mao: maos.flatMap((n, k) => Array.from({ length: n }, () => [k + 1, GB] as [number, string])) });
  const az = objN(e, 0, AZ); const m0 = mao(e);
  ate(e, 'atacar'); atacaCom(e, az); fecha(e, 'atacar'); resolveTudo(e);
  return { e, comprou: mao(e) - m0 };
};
prova(AZ, 'os dois oponentes com carta: descartam, você não compra', () => { const r = ataqueAZ([1, 1]); igual(r.comprou, 0); igual([mao(r.e, 1), mao(r.e, 2)], [0, 0]); });
prova(AZ, 'um oponente sem mão: você compra 1', () => { const r = ataqueAZ([1, 0]); igual(r.comprou, 1); igual(mao(r.e, 1), 0); });
prova(AZ, 'nenhum com mão: compra 2', () => { igual(ataqueAZ([0, 0]).comprou, 2); });
// Temple of the Dead (verso): "{2}{B}, {T}: Transform. Activate only if a player has one or fewer cards in hand and only as a sorcery."
const templo = (maos: number[]) => {
  const e = cena({ jogs: 3, campo: [[0, AZ], ...terrenos(3, 0, 'Swamp')], mao: maos.flatMap((n, k) => Array.from({ length: n }, () => [k, GB] as [number, string])) });
  const az = objN(e, 0, AZ); M.executar(e, { op: 'transformar', em: 'este' } as any, { voce: 0, este: az.id, alvos: [], lki: {} } as any, null);
  M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && o.id === az.id && e.objs[az.id].pil === undefined && o.k === 1);
};
prova(AZ, 'Temple of the Dead: transformar só com algum jogador com 1 carta ou menos na mão', () => {
  igual(templo([2, 2, 2]), false, 'todos com 2: não oferece'); igual(templo([2, 1, 2]), true, 'um oponente com 1: oferece'); igual(templo([0, 2, 2]), true, 'eu sem mão: oferece');
});
