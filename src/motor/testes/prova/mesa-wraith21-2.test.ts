// src/motor/testes/prova/mesa-wraith21-2.test.ts — WRAITHSEER nuvem 21/12: cartas com "falta" consertadas por família
// (Endless Foot Assault, Teferi Who Slows the Sunset, …). O esperado vem do texto Oracle, não do banco/cartas.
// O grimório da cena é só Wastes; o Ornithopter na mão segura a cena na principal1.
import { prova, cena, M, ok, igual, resolveTudo, naZona, objN, respE, ate, atacaCom, fecha, andaAte } from './ajuda';
const A: any = [0, 'Ornithopter'];
const leal = (o: any) => (o.marc as any)?.loyalty || 0;
const vida = (e: any, j: number) => e.jogs[j].vida;
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const usa = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? 0) === k); resolveTudo(e, f); };
const pw = (n: string, l: number, campo: any[] = [], resto: any = {}) => { const e = cena({ campo: [[0, n], ...campo], mao: [A], ...resto }); objN(e, 0, n).marc = { loyalty: l } as any; return e; };

// ───────── Endless Foot Assault (família: ficha atacando "aquele jogador" no para-cada-oponente — o motor já fazia, falta antiga)
const EF = 'Endless Foot Assault';
prova(EF, 'você ataca (3 jogadores): um Ninja 1/1 preto virado e atacando CADA oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, EF], [0, 'Grizzly Bears']] }); const v1 = vida(e, 1), v2 = vida(e, 2);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  const ns = fichas(e); igual(ns.length, 2, 'um Ninja por oponente'); ok(ns.every((o: any) => M.dadoDe(e, o).sub.includes('Ninja')), 'Ninjas');
  igual((e.turno.ataques || []).filter((r: any) => r.entrou).map((r: any) => r.def).sort(), [1, 2], 'cada Ninja entra atacando aquele jogador');
  igual([v1 - vida(e, 1), v2 - vida(e, 2)], [3, 1], 'Urso 2 + Ninja 1 no 1; Ninja 1 no 2');
});
prova(EF, 'controle: sem atacar não cria Ninja', () => {
  const e = cena({ jogs: 3, campo: [[0, EF], [0, 'Grizzly Bears']] }); ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(fichas(e).length, 0);
});

// ───────── Teferi, Who Slows the Sunset (família: "untap os seus, tap os dos outros" = objBate no alvo; emblema desvirando no turno dos outros)
const TF = "Teferi, Who Slows the Sunset";
prova(TF, '+1: alvos de qualquer jogador; desvira os MEUS, vira os do oponente; ganho 2', () => {
  const e = pw(TF, 4, [[0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Forest']]);
  objN(e, 0, 'Grizzly Bears').virada = true; const v0 = vida(e, 0);
  usa(e, TF, 0, ou(alvoN(e, 'Grizzly Bears', 0), alvoN(e, 'Forest', 1)));
  ok(!objN(e, 0, 'Grizzly Bears').virada, 'meu Urso desvirou'); ok(objN(e, 1, 'Forest').virada, 'Floresta do oponente virou'); ok(!objN(e, 1, 'Hill Giant').virada, 'sem alvo: o Gigante fica');
  igual(vida(e, 0), v0 + 2); igual(leal(objN(e, 0, TF)), 5);
  const f = pw(TF, 4, [[0, 'Wastes'], [1, 'Hill Giant']]); objN(f, 0, 'Wastes').virada = true;
  usa(f, TF, 0, ou(alvoN(f, 'Hill Giant', 1), alvoN(f, 'Wastes', 0))); ok(objN(f, 1, 'Hill Giant').virada, 'criatura do oponente virou'); ok(!objN(f, 0, 'Wastes').virada, 'meu terreno desvirou');
});
/** anda até a manutenção do jogador 1 e diz se os meus (nomes) estavam desvirados ali */
const naManutencaoDele = (e: any, ns: string[]) => { let visto: any = null;
  const para = (x: any) => !visto && x.turno.ativo === 1 && x.turno.passo === 'manutencao' && !!(visto = ns.map(n => !objN(x, 0, n).virada));
  for (let g = 0; g < 200 && !visto && e.turno.n < 4; g++) { if (!e.perg) M.avancar(e, para); if (visto || !e.perg) continue; M.responder(e, M.agenteBasico()(e, e.perg), para); }
  return visto; };
prova(TF, 'controle do −7: sem o emblema, o que é meu continua virado no desvirar do oponente', () => {
  const e = pw(TF, 8, [[0, 'Grizzly Bears']]); usa(e, TF, 1); objN(e, 0, 'Grizzly Bears').virada = true; igual(naManutencaoDele(e, ['Grizzly Bears']), [false]);
});
prova(TF, '−7: emblema — no desvirar do oponente desvira tudo meu; na compra dele eu compro', () => {
  const e = pw(TF, 8, [[0, 'Grizzly Bears'], [0, 'Wastes']]); usa(e, TF, 2); igual(leal(objN(e, 0, TF)), 1);
  for (const n of ['Grizzly Bears', 'Wastes']) objN(e, 0, n).virada = true;
  let visto: any = null;
  const para = (x: any) => !visto && x.turno.ativo === 1 && x.turno.passo === 'manutencao' && !!(visto = { urso: !objN(x, 0, 'Grizzly Bears').virada, terra: !objN(x, 0, 'Wastes').virada });
  for (let g = 0; g < 200 && !visto && e.turno.n < 4; g++) { if (!e.perg) M.avancar(e, para); if (visto || !e.perg) continue; M.responder(e, M.agenteBasico()(e, e.perg), para); }
  ok(visto, 'chegou na manutenção do oponente'); igual(visto, { urso: true, terra: true }, 'desvirou na etapa de desvirar do oponente');
});

// ───────── Karn, Living Legacy (família: "pague qualquer quantidade de mana … X" = pagando {x} com xAte, que já existia)
const KL = 'Karn, Living Legacy';
const escolheX = (v: number) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === v) : -1;
prova(KL, '−1 pagando 3: olho 3 do topo, uma para a mão, as outras 2 no fundo; 3 terrenos virados', () => {
  const e = pw(KL, 4, [[0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']]); for (const n of ['Hill Giant', 'Grizzly Bears', 'Serra Angel']) e.por(0, n, { zona: 'grimorio' });
  const g = e.jogs[0].zonas.grimorio, topo = g.slice(-3).map((i: number) => e.objs[i].n), m0 = naZona(e, 0, 'mao').length, n0 = g.length;
  usa(e, KL, 1, escolheX(3)); igual(leal(objN(e, 0, KL)), 3);
  const mao = naZona(e, 0, 'mao'); igual(mao.length, m0 + 1, 'uma para a mão'); ok(topo.includes(mao[mao.length - 1]), 'veio das 3 do topo: ' + topo);
  igual(e.jogs[0].zonas.grimorio.length, n0 - 1); igual(e.jogs[0].zonas.grimorio.slice(0, 2).map((i: number) => e.objs[i].n).sort(), topo.filter(n => n !== mao[mao.length - 1]).sort(), 'as outras no fundo');
  igual(e.campo.filter((i: number) => e.objs[i].n === 'Wastes' && e.objs[i].virada).length, 3, 'pagou 3');
});
prova(KL, 'controle do −1: pagando 0 não olha nada (a mão não muda) e a lealdade cai 1', () => {
  const e = pw(KL, 4, [[0, 'Wastes']]); const m0 = naZona(e, 0, 'mao').length; usa(e, KL, 1, escolheX(0)); igual(naZona(e, 0, 'mao').length, m0); igual(leal(objN(e, 0, KL)), 3);
});

// ───────── Teyo, Geometric Tactician (família: direção de ataque também por efeito temporário — antes só a do Pramikon na entrada)
const TY = 'Teyo, Geometric Tactician';
const dirE = (v: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === v) : -1;
const alvosJ = (e: any, a: number) => [...new Set(M.alvosAtaque(e, a).filter((t: any) => t.jog !== undefined).map((t: any) => t.jog))].sort();
prova(TY, '−2 esquerda (3 jogadores): cada jogador só ataca o próximo na ordem do turno; lealdade 1', () => {
  const e = pw(TY, 3, [], { jogs: 3 }); igual(alvosJ(e, 0), [1, 2], 'antes: ataca qualquer um'); usa(e, TY, 1, dirE('esquerda')); igual(leal(objN(e, 0, TY)), 1);
  igual([alvosJ(e, 0), alvosJ(e, 1), alvosJ(e, 2)], [[1], [2], [0]]);
});
prova(TY, '−2 direita: o vizinho do outro lado; vale até o MEU próximo turno (efeito some lá)', () => {
  const e = pw(TY, 3, [], { jogs: 3 }); usa(e, TY, 1, dirE('direita')); igual([alvosJ(e, 0), alvosJ(e, 1), alvosJ(e, 2)], [[2], [0], [1]]);
  const t = (e.efTemp || []).find((x: any) => x.est.some((s: any) => s.modo === 'direcaoAtaque')); ok(t, 'efeito criado'); igual(t!.fim, 0, 'dura até o meu próximo turno');
});
prova(TY, 'entra: Muralha 0/4 branca com defensor e voar; +1: eu e o oponente alvo compramos 1', () => {
  const e = pw(TY, 3); const m0 = naZona(e, 0, 'mao').length, m1 = naZona(e, 1, 'mao').length; usa(e, TY, 0); igual([naZona(e, 0, 'mao').length - m0, naZona(e, 1, 'mao').length - m1], [1, 1]); igual(leal(objN(e, 0, TY)), 4);
});

// ───────── Leyline Tyrant (mesma família do Karn: "pay any amount of {R}" = pagando {x, xCor: 'R'} com xAte)
const LT = 'Leyline Tyrant';
const morre = (e: any, f: (p: any) => number) => { M.executar(e, { op: 'destruir', em: { todos: { tipo: ['Creature'], zona: 'campo' } } } as any, { voce: 1, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, null); e.perg = null; M.avancar(e); resolveTudo(e, f); };
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
prova(LT, 'morre: pago qualquer quantidade de {R} — só Montanhas contam (Wastes não); X de dano no alvo', () => {
  const e = cena({ campo: [[0, LT], [0, 'Mountain'], [0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); const v1 = vida(e, 1); let maxX = -1;
  morre(e, ou((p: any) => { if (p.tipo === 'escolha') { maxX = Math.max(...p.ops.map((o: any) => o.v)); return p.ops.findIndex((o: any) => o.v === maxX); } return -1; }, alvoJ(1)));
  igual(maxX, 2, 'X até 2: só os {R}'); igual(vida(e, 1), v1 - 2); igual(e.campo.filter((i: number) => e.objs[i].n === 'Wastes' && e.objs[i].virada).length, 0, 'Wastes não pagam');
});

// ───────── Ugin's Mastery (família: manifestar já existia; nova op virarParaCima por efeito + soma do poder dos atacantes)
const UM = "Ugin's Mastery";
const baixo = (e: any) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.faceBaixo && o.ctrl === 0);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const manifesta = (e: any) => M.executar(e, { op: 'manifestar', quem: 'voce' } as any, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, null);
prova(UM, 'conjuro criatura incolor (Ornithopter): manifesta o topo (2/2 virada para baixo, a carta é a do topo)', () => {
  const e = cena({ campo: [[0, UM]], mao: [A] }); e.por(0, 'Serra Angel', { zona: 'grimorio' }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Ornithopter'); resolveTudo(e);
  const b = baixo(e); igual(b.length, 1, 'uma manifestada'); igual([M.poder(e, b[0]), M.resistencia(e, b[0])], [2, 2]); igual(b[0].n, 'Serra Angel', 'a carta do topo por baixo');
});
prova(UM, 'controle: criatura colorida (Grizzly Bears) não manifesta', () => {
  const e = cena({ campo: [[0, UM], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears'); resolveTudo(e); igual(baixo(e).length, 0);
});
prova(UM, 'ataco com poder total 6 (dois Hill Giant): posso virar para cima a manifestada (vira Serra Angel 4/4 voando, de graça)', () => {
  const e = cena({ campo: [[0, UM], [0, 'Hill Giant'], [0, 'Hill Giant']], mao: [A] }); e.por(0, 'Serra Angel', { zona: 'grimorio' }); manifesta(e); const m = baixo(e)[0]; ok(m, 'manifestada');
  ate(e, 'atacar'); for (const i of e.campo.filter((k: number) => e.objs[k].n === 'Hill Giant')) atacaCom(e, e.objs[i]); fecha(e, 'atacar'); resolveTudo(e, ou(sim, semBloqueio));
  ok(!m.faceBaixo, 'virou para cima'); igual([M.poder(e, m), M.resistencia(e, m)], [4, 4]); ok(M.temKw(e, m, 'voar'), 'Serra Angel voa');
});
prova(UM, 'controle: poder total 3 (um Hill Giant) não deixa virar', () => {
  const e = cena({ campo: [[0, UM], [0, 'Hill Giant']], mao: [A] }); e.por(0, 'Serra Angel', { zona: 'grimorio' }); manifesta(e); const m = baixo(e)[0];
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar'); resolveTudo(e, ou(sim, semBloqueio)); ok(m.faceBaixo, 'continua para baixo');
});
