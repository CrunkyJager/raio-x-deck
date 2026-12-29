// src/motor/testes/prova/mesa-spirit23-60.test.ts — SPIRITSEER nuvem 23/12: cartas novas (populares do EDHREC sem arquivo).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, reprovada, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, ativa, andaAte, mais1 } from './ajuda';
const GB = 'Grizzly Bears', OR = 'Ornithopter', SA = 'Serra Angel';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? 1 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? pega(e, n, j)(p) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const podeConjurar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
/** troca o grimório do jogador por estas cartas (a 1ª fica no topo) */
const grimorio = (e: any, nomes: string[], j = 0) => {
  e.jogs[j].zonas.grimorio.length = 0;
  for (const n of [...nomes].reverse()) e.por(j, n, { zona: 'grimorio' });
  const g = e.jogs[j].zonas.grimorio; if (g.length > 1 && e.objs[g[g.length - 1]].n !== nomes[0] && e.objs[g[0]].n === nomes[0]) g.reverse();
};
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]]?.n; };

// ── Putrid Goblin ──
const PG = 'Putrid Goblin';
prova(PG, 'Persist: morre sem marcador −1/−1 e volta com um (1/1); morre de novo com ele e fica no cemitério', () => {
  const e = cena({ campo: [[0, PG], ...terrenos(4, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Murder']] });
  igual(pt(e, objN(e, 0, PG)), [2, 2]);
  conjura(e, 'Murder', alvoN(e, PG, 0)); const v = objN(e, 0, PG); ok(v, 'voltou ao campo');
  igual((v.marc as any)['-1/-1'], 1, 'com um −1/−1'); igual(pt(e, v), [1, 1]);
  const t = cena({ campo: [[0, PG], ...terrenos(6, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Murder']] });
  conjura(t, 'Murder', alvoN(t, PG, 0)); conjura(t, 'Murder', alvoN(t, PG, 0));
  ok(!noCampo(t, 0).includes(PG), 'com o −1/−1 não volta'); ok(naZona(t, 0, 'cemiterio').includes(PG));
});

// ── Invigorating Surge ──
const IS = 'Invigorating Surge';
prova(IS, 'põe um +1/+1 na criatura alvo minha e depois dobra os +1/+1 dela (2 → 3 → 6)', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(3, 0, 'Forest')], mao: [[0, IS]] }); (objN(e, 0, GB).marc as any)['+1/+1'] = 2;
  conjura(e, IS, alvoN(e, GB, 0)); igual(mais1(objN(e, 0, GB)), 6, '2 + 1 = 3, dobrado = 6'); igual(pt(e, objN(e, 0, GB)), [8, 8]);
  const z = cena({ campo: [[0, GB], ...terrenos(3, 0, 'Forest')], mao: [[0, IS]] });
  conjura(z, IS, alvoN(z, GB, 0)); igual(mais1(objN(z, 0, GB)), 2, 'sem marcador: 0 + 1 = 1, dobrado = 2');
});
prova(IS, 'o alvo é só criatura que eu controlo', () => {
  const e = cena({ campo: [[1, GB], ...terrenos(3, 0, 'Forest')], mao: [[0, IS]] });
  ok(!podeConjurar(e, IS), 'sem criatura minha não há alvo');
});

// ── Arcbound Ravager ──
const AR = 'Arcbound Ravager';
prova(AR, 'Modular 1: entra com um +1/+1 (é 0/0)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, AR]] }); conjura(e, AR);
  const o = objN(e, 0, AR); igual(mais1(o), 1); igual(pt(e, o), [1, 1]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'));
});
prova(AR, 'Sacrifique um artefato: põe um +1/+1 nesta', () => {
  const e = cena({ campo: [[0, AR], [0, OR]] }); (objN(e, 0, AR).marc as any)['+1/+1'] = 1;
  ativa(e, AR); resolveTudo(e, (p: any) => pega(e, OR, 0)(p));
  ok(naZona(e, 0, 'cemiterio').includes(OR), 'o Ornithopter foi sacrificado'); igual(mais1(objN(e, 0, AR)), 2);
});
prova(AR, 'Modular: quando morre, pode pôr os +1/+1 dela na criatura artefato alvo', () => {
  const e = cena({ campo: [[0, AR], [0, OR], [0, GB], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder']] }); (objN(e, 0, AR).marc as any)['+1/+1'] = 3;
  const alvos: string[] = [];
  conjura(e, 'Murder', (p: any) => {
    if (p.tipo !== 'alvo') return sim(p);
    if (!naZona(e, 0, 'cemiterio').includes(AR)) return pega(e, AR, 0)(p);
    alvos.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j')); return pega(e, OR, 0)(p);
  });
  ok(naZona(e, 0, 'cemiterio').includes(AR), 'morreu'); igual(mais1(objN(e, 0, OR)), 3, 'os três foram para o Ornithopter');
  ok(!alvos.includes(GB), 'criatura que não é artefato não é alvo: ' + alvos);
});

// ── Nylea, Keen-Eyed ──
const NK = 'Nylea, Keen-Eyed';
prova(NK, 'indestrutível; com devoção ao verde menor que cinco não é criatura', () => {
  const e = cena({ campo: [[0, NK]] }); M.avancar(e); const o = objN(e, 0, NK);
  ok(!M.temTipo(e, o, 'Creature'), 'devoção 1: não é criatura'); ok(kw(e, o, 'indestrutivel'));
  const d = cena({ campo: [[0, NK], [0, 'Llanowar Elves'], [0, 'Llanowar Elves'], [0, 'Llanowar Elves'], [0, 'Llanowar Elves']] }); M.avancar(d); const q = objN(d, 0, NK);
  ok(M.temTipo(d, q, 'Creature'), 'devoção 5 (1 + quatro elfos): é criatura'); igual(pt(d, q), [5, 6]);
});
prova(NK, 'mágicas de criatura que eu conjuro custam {1} a menos (Grizzly Bears com uma Forest)', () => {
  const e = cena({ campo: [[0, NK], [0, 'Forest']], mao: [[0, GB]] }); ok(podeConjurar(e, GB), '{1}{G} − {1} = {G}');
  const s = cena({ campo: [[0, 'Forest']], mao: [[0, GB]] }); ok(!podeConjurar(s, GB), 'controle: sem a Nylea não dá');
});
prova(NK, '{2}{G}: revela o topo; criatura vai para a mão', () => {
  const e = cena({ campo: [[0, NK], ...terrenos(3, 0, 'Forest')] }); grimorio(e, [GB, 'Forest', 'Forest']); igual(topo(e), GB);
  const m0 = mao(e); ativa(e, NK); resolveTudo(e);
  igual(mao(e), m0 + 1); ok(naZona(e, 0, 'mao').includes(GB), 'o urso na mão');
});
prova(NK, '{2}{G}: se não é criatura, pode pô-la no cemitério (ou deixar no topo)', () => {
  for (const [esc, noCem] of [[sim, true], [nao, false]] as const) {
    const e = cena({ campo: [[0, NK], ...terrenos(3, 0, 'Forest')] }); grimorio(e, ['Island', GB]); igual(topo(e), 'Island');
    const m0 = mao(e); ativa(e, NK); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? esc(p) : (p.tipo === 'opcao' ? (noCem ? p.ops.findIndex((o: any) => /cemiterio/.test(JSON.stringify(o))) : p.ops.findIndex((o: any) => !/cemiterio/.test(JSON.stringify(o)))) : -1));
    igual(mao(e), m0, 'nada na mão'); igual(naZona(e, 0, 'cemiterio').includes('Island'), noCem, 'cemitério? ' + noCem);
    if (!noCem) igual(topo(e), 'Island', 'ficou no topo');
  }
});

// ── Ozai, the Phoenix King ──
const OZ = 'Ozai, the Phoenix King';
prova(OZ, 'Trample, haste; voar e indestrutível só com seis ou mais de mana na reserva', () => {
  const e = cena({ campo: [[0, OZ]] }); M.avancar(e); const o = objN(e, 0, OZ);
  ok(kw(e, o, 'atropelar') && kw(e, o, 'pressa'), 'atropelar e ímpeto'); ok(!kw(e, o, 'voar') && !kw(e, o, 'indestrutivel'), 'reserva vazia');
  e.jogs[0].reserva.R = 5; ok(!kw(e, o, 'voar'), 'cinco não basta');
  e.jogs[0].reserva.B = 1; ok(kw(e, o, 'voar') && kw(e, o, 'indestrutivel'), 'seis (de cores diferentes): voar e indestrutível');
});
prova(OZ, 'firebending 4: ao atacar ganha {R}{R}{R}{R} que fica até o fim do combate', () => {
  const e = cena({ campo: [[0, OZ], [1, GB]] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, OZ)); fecha(e, 'atacar');
  let noBloqueio = -1; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { noBloqueio = e.jogs[0].reserva.R || 0; return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  igual(noBloqueio, 4, 'quatro vermelhas na reserva ainda no bloqueio'); igual(e.jogs[0].reserva.R || 0, 4, 'depois do combate não some: vira vermelha (Ozai, mesa-wraith23-20)');
  igual(e.jogs[1].vida, 33, '7 de combate');
});

// ── Clone Legion ──
const CL = 'Clone Legion';
prova(CL, 'para cada criatura do jogador alvo, cria uma ficha cópia dela', () => {
  const e = cena({ campo: [[1, GB], [1, SA], [1, 'Forest'], [0, OR], ...terrenos(9, 0, 'Island')], mao: [[0, CL]] });
  conjura(e, CL, alvoJ(1)); const f = fichas(e).map((o: any) => o.n).sort();
  igual(f, [GB, SA].sort(), 'uma cópia de cada criatura (o terreno não)'); igual(fichas(e, 1).length, 0, 'as fichas são minhas');
  const sa = fichas(e).find((o: any) => o.n === SA); igual(pt(e, sa), [4, 4]); ok(kw(e, sa, 'voar'));
  const m = cena({ campo: [[1, GB], [0, OR], ...terrenos(9, 0, 'Island')], mao: [[0, CL]] });
  conjura(m, CL, alvoJ(0)); igual(fichas(m).map((o: any) => o.n), [OR], 'em mim: copia o meu Ornithopter');
});

// ── Mind's Desire ──
const MD = "Mind's Desire";
prova(MD, 'embaralha, exila o topo e posso jogá-la neste turno sem pagar', () => {
  const e = cena({ campo: terrenos(6, 0, 'Island'), mao: [[0, MD]] }); grimorio(e, [GB, GB, GB, GB]);
  conjura(e, MD); ok(naZona(e, 0, 'exilio').includes(GB), 'exilou um urso');
  ok(podeConjurar(e, GB), 'conjura o urso exilado sem mana'); conjura(e, GB); ok(noCampo(e, 0).includes(GB), 'o urso entrou de graça');
});
prova(MD, 'tempestade: com uma mágica antes, exila duas e posso jogar as duas', () => {
  const e = cena({ campo: terrenos(6, 0, 'Island'), mao: [[0, MD]] }); grimorio(e, [GB, GB, GB, GB]); M.avancar(e);
  e.conjTodas = { t: e.turno.n, n: 1 }; conjura(e, MD);
  igual(naZona(e, 0, 'exilio').filter(n => n === GB).length, 2, 'duas exiladas'); conjura(e, GB); conjura(e, GB);
  igual(noCampo(e, 0).filter(n => n === GB).length, 2, 'as duas de graça');
});
prova(MD, 'só até o fim do turno', () => {
  const e = cena({ campo: terrenos(6, 0, 'Island'), mao: [[0, MD]] }); grimorio(e, [GB, GB, GB, GB, GB, GB]);
  conjura(e, MD); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu próximo turno');
  andaAte(e, 'principal1'); ok(naZona(e, 0, 'exilio').includes(GB)); ok(!podeConjurar(e, GB), 'a permissão acabou');
});

// ── Prisoner's Dilemma ──
const PD = "Prisoner's Dilemma";
prova(PD, 'Flashback {5}{R}{R}: a palavra-chave e o custo estão no dado', () => {
  const e = cena({ campo: [] }); const o = e.por(0, PD, { zona: 'cemiterio' }); const d = M.dadoDe(e, typeof o === 'number' ? e.objs[o] : o);
  igual((d.kw || []).find((k: any) => k.k === 'flashback')?.custo, { g: 5, p: ['R', 'R'] });
});
const vota = (v: Record<number, number>) => (p: any) => p.tipo === 'voto' ? v[p.j] : -1;
const vidas = (e: any) => e.jogs.slice(1).map((j: any) => j.vida);
prova(PD, 'todos os oponentes calam: 4 de dano em cada um', () => {
  const e = cena({ jogs: 4, campo: terrenos(5, 0, 'Mountain'), mao: [[0, PD]] }); conjura(e, PD, vota({ 1: 0, 2: 0, 3: 0 }));
  igual(vidas(e), [36, 36, 36]); igual(e.jogs[0].vida, 40, 'eu não levo nada');
});
prova(PD, 'todos delatam: 8 de dano em cada um', () => {
  const e = cena({ jogs: 4, campo: terrenos(5, 0, 'Mountain'), mao: [[0, PD]] }); conjura(e, PD, vota({ 1: 1, 2: 1, 3: 1 }));
  igual(vidas(e), [32, 32, 32]);
});
prova(PD, 'misto: 12 só em quem calou; quem delatou não leva nada', () => {
  const e = cena({ jogs: 4, campo: terrenos(5, 0, 'Mountain'), mao: [[0, PD]] }); conjura(e, PD, vota({ 1: 0, 2: 1, 3: 0 }));
  igual(vidas(e), [28, 40, 28]);
});
prova(PD, 'Flashback: conjura do cemitério com sete e vai ao exílio', () => {
  const e = cena({ jogs: 4, campo: terrenos(7, 0, 'Mountain') }); e.por(0, PD, { zona: 'cemiterio' });
  ok(podeConjurar(e, PD)); conjura(e, PD, vota({ 1: 1, 2: 1, 3: 1 })); ok(naZona(e, 0, 'exilio').includes(PD)); igual(vidas(e), [32, 32, 32]);
});

// ── Idolized ──
const ID = 'Idolized';
prova(ID, 'a encantada que ataca sozinha ganha +X/+X, X = permanentes não-terreno meus', () => {
  const e = cena({ campo: [[0, GB], [0, OR], [0, 'Plains'], [0, 'Plains']], mao: [[0, ID]] });
  conjura(e, ID, alvoN(e, GB, 0)); ok(noCampo(e, 0).includes(ID), 'aura no campo');
  ataca(e, [GB]); igual(e.jogs[1].vida, 35, '2 + 3 (urso, Ornithopter e a aura)');
});
prova(ID, 'controle: atacando com outra criatura não ganha nada', () => {
  const e = cena({ campo: [[0, GB], [0, OR], [0, 'Plains'], [0, 'Plains']], mao: [[0, ID]] });
  conjura(e, ID, alvoN(e, GB, 0)); ataca(e, [GB, OR]); igual(e.jogs[1].vida, 38, '2 + 0 (Ornithopter 0/2), sem bônus');
});

// ── Overlord of the Mistmoors ──
const OM = 'Overlord of the Mistmoors';
const jogaOpc = (e: any, n: string, iminente: boolean, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.iminente === iminente) : -1, f)); };
const insetos = (e: any) => fichas(e).filter((o: any) => o.n !== OM);
prova(OM, 'custo cheio: criatura 6/6; entra: duas fichas 2/1 brancas de Inseto com voar', () => {
  const e = cena({ campo: terrenos(7, 0, 'Plains'), mao: [[0, OM], [0, OR]] }); jogaOpc(e, OM, false);
  const o = objN(e, 0, OM); ok(M.temTipo(e, o, 'Creature')); igual(pt(e, o), [6, 6]);
  const f = insetos(e); igual(f.length, 2); ok(f.every((x: any) => kw(e, x, 'voar') && M.poder(e, x) === 2 && M.resistencia(e, x) === 1), '2/1 voar');
  ok(f.every((x: any) => (M.dadoDe(e, x).sub || []).includes('Insect')), 'Insetos');
});
prova(OM, 'iminente 4 por {2}{W}{W}: quatro marcadores de tempo, não é criatura, cria os Insetos; minha etapa final tira um', () => {
  const e = cena({ campo: terrenos(7, 0, 'Plains'), mao: [[0, OM], [0, OR]] }); jogaOpc(e, OM, true); const o = objN(e, 0, OM);
  igual((o.marc as any).time, 4); ok(!M.temTipo(e, o, 'Creature'), 'não é criatura'); igual(insetos(e).length, 2, 'entrou: dois Insetos');
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); igual((o.marc as any).time, 3, 'etapa final: tira um');
});
prova(OM, 'ataca: mais duas fichas', () => {
  const e = cena({ campo: [[0, OM]] }); ataca(e, [OM]); igual(insetos(e).length, 2); igual(e.jogs[1].vida, 34);
});
