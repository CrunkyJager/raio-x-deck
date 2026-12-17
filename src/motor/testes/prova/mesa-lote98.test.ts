// src/motor/testes/prova/mesa-lote98.test.ts — T69 lote 98: 25 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Deathreap Ritual a Greed).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { test } from 'vitest';
import { prova, reprovada, resolvePilha, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const topo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio[e.jogs[j].zonas.grimorio.length - 1]].n;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e); };
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const ataca2 = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const pegaCarta = (e: any, ...ns: string[]) => (p: any) => ['escolherCarta', 'buscar'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id]?.n)) : -1;
const listaCartas = (e: any, l: string[]) => (p: any) => { if (['escolherCarta', 'buscar'].includes(p.tipo)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const opDobra = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.dobra) : -1;
const opNormal = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && !o.v.dobra) : -1;
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
const veneno = (e: any, j: number) => e.jogs[j].veneno || 0;

const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const modoSel = (v: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === v) : -1;
const modosSeq = (...ms: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; if (k < ms.length) { const i = p.ops.findIndex((o: any) => o.m === ms[k]); k++; return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };
const tipos = (e: any) => e.perg ? e.perg.tipo + ':' + JSON.stringify(e.perg.ops).slice(0, 300) : 'sem pergunta';

// ---------- Deathreap Ritual ----------
const DR = 'Deathreap Ritual';
const fim = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); const sf = (x: any) => x.turno.passo !== 'final'; M.avancar(e, sf); resolveTudo(e, f); };
prova('Deathreap Ritual', 'no passo final do MEU turno, se uma criatura morreu neste turno (qualquer uma), posso comprar uma carta', () => {
  const e = cena({ campo: [[0, DR], [0, GB]], mao: [A] }); sai(e, objN(e, 0, GB)); const m = mao(e);
  fim(e, sim); igual(mao(e), m + 1, 'comprei uma');
  const f = cena({ campo: [[0, DR], [1, GB]], mao: [A] }); sai(f, objN(f, 1, GB)); const n = mao(f);
  fim(f, sim); igual(mao(f), n + 1, 'criatura do oponente também vale');
});
prova('Deathreap Ritual', 'sem morte no turno não compra; "pode": recusando também não', () => {
  const e = cena({ campo: [[0, DR], [0, GB]], mao: [A] }); const m = mao(e);
  fim(e, sim); igual(mao(e), m, 'ninguém morreu: nada');
  const f = cena({ campo: [[0, DR], [0, GB]], mao: [A] }); sai(f, objN(f, 0, GB)); const n = mao(f);
  fim(f, nao); igual(mao(f), n, 'recusei');
});
prova('Deathreap Ritual', 'vale em CADA passo final: no turno do oponente, se morreu criatura nesse turno, EU compro (ele não)', () => {
  const e = cena({ campo: [[0, DR], [1, GB]], mao: [A], passo: 'principal2' }); e.turno.ativo = 1; sai(e, objN(e, 1, GB)); const m = mao(e), mo = mao(e, 1);
  fim(e, sim); igual(mao(e), m + 1, 'eu comprei'); igual(mao(e, 1), mo, 'o oponente não');
});
prova('Deathreap Ritual', 'a morte de turnos anteriores não conta: no turno seguinte sem morte não compra', () => {
  const e = cena({ campo: [[0, DR], [0, GB]], mao: [A] }); sai(e, objN(e, 0, GB)); fim(e, sim);
  let g = 0; while (e.turno.n < 4 && g++ < 5) { andaAte(e, 'manutencao', sim); andaAte(e, 'principal1', sim); }
  const m = mao(e); fim(e, sim); igual(mao(e), m, 'sem morte neste turno');
});

// ---------- Carnelian Orb of Dragonkind ----------
const CO = 'Carnelian Orb of Dragonkind', KO = 'Kokusho, the Evening Star';
prova('Carnelian Orb of Dragonkind', '{T}: adiciona {R} (só vermelho)', () => {
  const e = cena({ campo: [[0, CO]], mao: [A] }); M.avancar(e);
  const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === objN(e, 0, CO).id).flatMap((x: any) => x.pacotes);
  ok(ps.length && ps.every((x: any) => x.R === 1 && !x.W && !x.U && !x.B && !x.G && !x.C), 'só {R}: ' + JSON.stringify(ps));
});
prova('Carnelian Orb of Dragonkind', 'a mana gasta numa criatura Dragão dá pressa até o fim do turno (Kokusho)', () => {
  const e = cena({ campo: [[0, CO], ...terr(5, SW)], mao: [[0, KO], A] }); joga(e, KO);
  const k = objN(e, 0, KO); ok(k, 'Kokusho entrou'); ok(kw(e, k, 'pressa'), 'pressa'); igual(virados(e, CO), 1, 'o Orbe pagou');
  proximoMeu(e); ok(!kw(e, objN(e, 0, KO), 'pressa'), 'a pressa acaba no fim do turno');
});
prova('Carnelian Orb of Dragonkind', 'mana gasta em criatura que NÃO é Dragão não dá pressa (Grizzly Bears paga com Orbe + Forest)', () => {
  const e = cena({ campo: [[0, CO], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); const g = objN(e, 0, GB);
  igual(virados(e, CO), 1, 'o Orbe pagou'); ok(!kw(e, g, 'pressa'), 'sem pressa');
});

// ---------- Funeral Room ----------
const FR = 'Funeral Room';
prova('Funeral Room', 'porta Funeral Room ({2}{B}): quando uma criatura MINHA morre, cada oponente perde 1 e eu ganho 1', () => {
  ok(podeConjurar(cena({ campo: terr(3, SW), mao: [[0, FR], A] }), FR), 'três pântanos'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, FR], A] }), FR), 'sem preto não');
  const e = cena({ campo: terr(3, SW), mao: [[0, FR], A] }); joga(e, FR); ok(noCampo(e, 0).includes(FR), 'entrou');
  e.por(0, GB); sai(e, objN(e, 0, GB)); igual([vida(e, 0), vida(e, 1)], [41, 39], '1 de dreno');
});
const salaAberta = (n = 3, extra: any[] = [], mao_: any[] = []) => { const e = cena({ campo: [...terr(n, SW), ...extra], mao: [[0, FR], A, ...mao_] }); joga(e, FR); return e; };
prova('Funeral Room', 'criatura do OPONENTE morrendo não drena; duas minhas morrem = dois drenos', () => {
  const e = salaAberta(3, [[1, GB], [0, GB], [0, HG]]); sai(e, objN(e, 1, GB)); igual([vida(e, 0), vida(e, 1)], [40, 40], 'a dele não conta');
  sai(e, objN(e, 0, GB)); sai(e, objN(e, 0, HG)); igual([vida(e, 0), vida(e, 1)], [42, 38], 'duas minhas');
});
prova('Funeral Room', 'ficha minha que morre também conta (é criatura)', () => {
  const e = salaAberta(); const t = e.por(0, 'Ornithopter'); sai(e, t); igual([vida(e, 0), vida(e, 1)], [41, 39]);
});
prova('Funeral Room', 'só a porta Funeral Room está destrancada: a Awakening Hall fica trancada ({6}{B}{B}: só com onze terrenos)', () => {
  const e = salaAberta(3); const o = objN(e, 0, FR); ok(o.portas && o.portas.e && !o.portas.d, 'só a porta da esquerda'); M.avancar(e);
  ok(!e.perg.ops.some((x: any) => x.a === 'destrancar'), 'sem mana para a outra porta');
});
prova('Funeral Room', 'Awakening Hall ({6}{B}{B}): ao destrancar devolve ao campo TODAS as criaturas do MEU cemitério (não as do oponente) e não reentra mais', () => {
  const e = cena({ campo: [...terr(11, SW)], mao: [[0, FR], A] }); joga(e, FR);
  e.por(0, GB, { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' }); e.por(1, SA, { zona: 'cemiterio' }); e.por(0, 'Sol Ring', { zona: 'cemiterio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'destrancar' && e.objs[o.id].n === FR && o.porta === 'd'); resolveTudo(e);
  ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(HG), 'minhas criaturas voltaram'); ok(!noCampo(e).includes(SA), 'a do oponente não');
  ok(cemit(e).includes('Sol Ring') && !cemit(e).includes(GB), 'o artefato fica; as criaturas saíram'); ok(cemit(e, 1).includes(SA), 'a do oponente fica no cemitério dele');
  igual(virados(e, SW), 11, 'paguei {6}{B}{B} além do {2}{B}'); ok(objN(e, 0, FR).portas.d, 'a porta ficou destrancada');
});

// ---------- Desolate Lighthouse ----------
const DL = 'Desolate Lighthouse', DM = 'Colossal Dreadmaw';
const mp = (e: any, n: string) => M.fontesDeMana(e, 0).filter((x: any) => e.objs[x.id].n === n).flatMap((x: any) => x.pacotes);
prova('Desolate Lighthouse', '{T}: adiciona {C} (só incolor) e é terreno que entra desvirado', () => {
  const e = cena({ campo: [[0, DL]], mao: [A] }); M.avancar(e); const ps = mp(e, DL); ok(ps.length && ps.every((x: any) => x.C === 1 && !x.W && !x.U && !x.B && !x.R && !x.G), 'só {C}: ' + JSON.stringify(ps));
  const f = cena({ mao: [[0, DL], A] }); f.turno.feito = false; M.avancar(f); respE(f, (o: any) => o.a === 'terreno' && f.objs[o.id].n === DL); resolveTudo(f); ok(!objN(f, 0, DL).virada, 'entra desvirado');
});
prova('Desolate Lighthouse', '{1}{U}{R},{T}: compro e depois descarto (mão igual; grimório −1; cemitério +1) e o terreno vira', () => {
  const e = cena({ campo: [[0, DL], [0, IS], [0, MT], [0, W]], mao: [[0, GB], A] }); M.avancar(e); const m = mao(e), g = grim(e), c = cemit(e).length;
  ativa(e, DL); resolveTudo(e); igual([mao(e), grim(e), cemit(e).length], [m, g - 1, c + 1], 'comprei e descartei'); ok(objN(e, 0, DL).virada, 'o próprio Farol virou (custo)'); igual(virados(e, IS) + virados(e, MT) + virados(e, W), 3, 'paguei {1}{U}{R}');
});
prova('Desolate Lighthouse', 'sem {U} e {R} não ativa (só Wastes ao lado); com só um deles também não', () => {
  const a = cena({ campo: [[0, DL], ...terr(3, W)], mao: [A] }); M.avancar(a); ok(!a.perg.ops.some((o: any) => o.a === 'ativar' && a.objs[o.id].n === DL), 'sem cores');
  const b = cena({ campo: [[0, DL], ...terr(3, IS)], mao: [A] }); M.avancar(b); ok(!b.perg.ops.some((o: any) => o.a === 'ativar' && b.objs[o.id].n === DL), 'só {U} não basta');
});

// ---------- Tribute Mage ----------
const TM = 'Tribute Mage';
const noGrim = (e: any, ...ns: string[]) => { for (const n of ns) e.por(0, n, { zona: 'grimorio' }); };
prova('Tribute Mage', '{2}{U} criatura Humano Mago 2/2', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, IS), [0, W]], mao: [[0, TM], A] }), TM), 'três com azul'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, TM], A] }), TM), 'sem azul não');
  const e = cena({ campo: [...terr(2, IS), [0, W]], mao: [[0, TM], A] }); joga(e, TM, nao); const o = objN(e, 0, TM); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Wizard'));
});
prova('Tribute Mage', 'entra: busca artefato de valor de mana 2 (só esses: Sol Ring {1} e Ornithopter {0} não são ofertados), revela, põe na mão e embaralha', () => {
  const e = cena({ campo: [...terr(2, IS), [0, W]], mao: [[0, TM], A] }); noGrim(e, 'Sol Ring', 'Arcane Signet', 'Mind Stone', GB); const l: string[] = []; const m = mao(e);
  joga(e, TM, ou(sim, listaCartas(e, l), pegaCarta(e, 'Arcane Signet')));
  ok(l.includes('Arcane Signet') && l.includes('Mind Stone'), 'os dois de valor 2: ' + l); ok(!l.includes('Sol Ring') && !l.includes(GB), 'Sol Ring (1) e criatura não: ' + l);
  igual(mao(e), m - 1 + 1, 'saiu o Mago, entrou o Signet'); ok(noMao(e).includes('Arcane Signet'), 'Signet na mão'); ok(!noMao(e).includes('Mind Stone'), 'só um');
});
prova('Tribute Mage', '"pode": recusando a busca a mão não muda; sem artefato de valor 2 no grimório nada é ganho', () => {
  const e = cena({ campo: [...terr(2, IS), [0, W]], mao: [[0, TM], A] }); noGrim(e, 'Arcane Signet'); const m = mao(e); joga(e, TM, nao); igual(mao(e), m - 1, 'recusei'); ok(!noMao(e).includes('Arcane Signet'));
  const f = cena({ campo: [...terr(2, IS), [0, W]], mao: [[0, TM], A] }); noGrim(f, 'Sol Ring', GB); const n = mao(f); joga(f, TM, ou(sim, pegaCarta(f, 'Sol Ring'))); igual(mao(f), n - 1, 'nada de valor 2 para pegar');
});

// ---------- Aura of Silence ----------
const AS = 'Aura of Silence';
const ofertaDele = (e: any, nome: string, terra: string, n: number) => { e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terra); e.turno.ativo = 1; e.perg = null!; M.avancar(e); return !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); };
prova('Aura of Silence', 'mágicas de ARTEFATO e ENCANTAMENTO do oponente custam {2} a mais (Sol Ring {1} → 3; Greed {3}{B} → 6); a de criatura e a minha não', () => {
  ok(ofertaDele(cena({ mao: [A] }), 'Sol Ring', W, 1), 'controle: sem a Aura o Sol Ring sai com 1');
  ok(!ofertaDele(cena({ campo: [[0, AS]] }), 'Sol Ring', W, 1) && !ofertaDele(cena({ campo: [[0, AS]] }), 'Sol Ring', W, 2), 'com a Aura 1 e 2 não bastam');
  ok(ofertaDele(cena({ campo: [[0, AS]] }), 'Sol Ring', W, 3), 'com 3 sim');
  ok(ofertaDele(cena({ mao: [A] }), 'Greed', SW, 4), 'controle: Greed com 4'); ok(!ofertaDele(cena({ campo: [[0, AS]] }), 'Greed', SW, 5) && ofertaDele(cena({ campo: [[0, AS]] }), 'Greed', SW, 6), 'encantamento: 6');
  ok(ofertaDele(cena({ campo: [[0, AS]] }), GB, FO, 2), 'criatura: custo normal'); ok(ofertaDele(cena({ campo: [[0, AS]] }), LB, MT, 1), 'instantânea: custo normal');
  const e = cena({ campo: [[0, AS], [0, W]], mao: [[0, 'Sol Ring'], A] }); joga(e, 'Sol Ring'); ok(noCampo(e, 0).includes('Sol Ring'), 'a minha custa o normal ({1})');
});
prova('Aura of Silence', 'sacrificar: destrói artefato ou encantamento alvo (o Sol Ring do oponente); a Aura sai de jogo e o imposto some', () => {
  const e = cena({ campo: [[0, AS], [1, 'Sol Ring'], [1, GB]], mao: [A] }); M.avancar(e); ativa(e, AS); resolveTudo(e, alvoN(e, 'Sol Ring'));
  ok(!noCampo(e, 1).includes('Sol Ring'), 'Sol Ring destruído'); ok(cemit(e, 1).includes('Sol Ring')); ok(cemit(e).includes(AS), 'a Aura foi sacrificada'); ok(noCampo(e, 1).includes(GB), 'a criatura fica');
});
prova('Aura of Silence', 'os alvos são só artefatos e encantamentos (a criatura e o terreno não aparecem) e pode mirar um permanente MEU', () => {
  const e = cena({ campo: [[0, AS], [1, 'Sol Ring'], [0, 'Mind Stone'], [1, 'Greed'], [1, GB], [1, FO]], mao: [A] }); M.avancar(e); ativa(e, AS); const l: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Mind Stone'); } return -1; });
  ok(['Sol Ring', 'Mind Stone', 'Greed'].every(n => l.includes(n)), 'artefatos e encantamento: ' + l); ok(!l.includes(GB) && !l.includes(FO), 'criatura/terreno não: ' + l); ok(!noCampo(e, 0).includes('Mind Stone'), 'destruí o meu');
});

// ---------- Insight Engine ----------
const IE = 'Insight Engine';
prova('Insight Engine', '{2},{T}: põe um marcador de carga e compra uma carta por marcador: 1ª vez compra 1, 2ª vez compra 2 (total três marcadores = 3 na 3ª)', () => {
  const e = cena({ campo: [[0, IE], ...terr(2, W)], mao: [A] }); M.avancar(e); const o = objN(e, 0, IE); const m = mao(e);
  ativa(e, IE); resolveTudo(e); igual(marc(o, 'charge'), 1); igual(mao(e), m + 1, '1 marcador: 1 carta'); ok(o.virada, 'virou (custo)'); igual(virados(e, W), 2, 'paguei {2}');
  o.virada = false; for (const i of e.campo) if (e.objs[i].n === W) e.objs[i].virada = false; e.perg = null!; M.avancar(e); ativa(e, IE); resolveTudo(e); igual(marc(o, 'charge'), 2); igual(mao(e), m + 3, '2 marcadores: +2');
  o.virada = false; for (const i of e.campo) if (e.objs[i].n === W) e.objs[i].virada = false; e.perg = null!; M.avancar(e); ativa(e, IE); resolveTudo(e); igual(marc(o, 'charge'), 3); igual(mao(e), m + 6, '3 marcadores: +3');
});
prova('Insight Engine', 'sem {2} ou já virado não ativa; custa {2}{U} para conjurar', () => {
  const a = cena({ campo: [[0, IE], [0, W]], mao: [A] }); M.avancar(a); ok(!a.perg.ops.some((o: any) => o.a === 'ativar'), 'só uma mana');
  const b = cena({ campo: [[0, IE], ...terr(2, W)], mao: [A] }); objN(b, 0, IE).virada = true; M.avancar(b); ok(!b.perg.ops.some((o: any) => o.a === 'ativar'), 'virado');
  ok(podeConjurar(cena({ campo: [[0, IS], ...terr(2, W)], mao: [[0, IE], A] }), IE), 'conjura {2}{U}'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, IE], A] }), IE), 'sem azul não');
});

// ---------- Gruul Guildgate ----------
const GG = 'Gruul Guildgate';

prova('Gruul Guildgate', 'terreno Gate que entra VIRADO; depois vira para {R} ou {G} (nunca outra cor)', () => {
  const e = cena({ mao: [[0, GG], A] }); e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === GG); resolveTudo(e); const g = objN(e, 0, GG);
  ok(g.virada, 'entrou virado'); ok(M.dadoDe(e, g).sub.includes('Gate'), 'Gate'); ok(M.temTipo(e, g, 'Land'));
  g.virada = false; const ps = mp(e, GG); ok(ps.some((x: any) => x.R === 1) && ps.some((x: any) => x.G === 1), 'R e G: ' + JSON.stringify(ps)); ok(!ps.some((x: any) => x.W || x.U || x.B || x.C), 'nenhuma outra cor');
});
prova('Gruul Guildgate', 'paga mana de verdade: com um Gate desvirado conjuro Grizzly Bears ({1}{G}) junto de uma Wastes e Lightning Bolt ({R})', () => {
  ok(podeConjurar(cena({ campo: [[0, GG], [0, W]], mao: [[0, GB], A] }), GB), 'Urso: G do Gate + Wastes'); ok(podeConjurar(cena({ campo: [[0, GG]], mao: [[0, LB], A] }), LB), 'Bolt: R do Gate');
  ok(!podeConjurar(cena({ campo: [[0, GG, { virada: true }], [0, W]], mao: [[0, GB], A] }), GB), 'virado não paga');
});

// ---------- Lightning Strike ----------
const LS = 'Lightning Strike';
const mira = (e: any, nome: string, f = (_p: any) => -1) => { joga(e, nome, f); };
prova('Lightning Strike', '{1}{R} instantânea: 3 de dano a qualquer alvo — jogador (40 → 37) e eu mesmo; precisa de {R}', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, LS], A] }), LS), 'Mountain + Wastes'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, LS], A] }), LS), 'sem vermelho não'); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, LS], A] }), LS), 'uma mana só não');
  const e = cena({ campo: [[0, MT], [0, W]], mao: [[0, LS], A] }); mira(e, LS, alvoJ(1)); igual(vida(e, 1), 37); ok(cemit(e).includes(LS), 'foi ao cemitério');
  const f = cena({ campo: [[0, MT], [0, W]], mao: [[0, LS], A] }); mira(f, LS, alvoJ(0)); igual(vida(f, 0), 37, 'qualquer alvo: eu também');
});
prova('Lightning Strike', 'criatura: 3 de dano mata Hill Giant (3/3) mas não a Serra Angel (4/4); mata em resposta (é instantânea, no turno do oponente)', () => {
  const e = cena({ campo: [[0, MT], [0, W], [1, HG]], mao: [[0, LS], A] }); mira(e, LS, alvoN(e, HG)); ok(!noCampo(e, 1).includes(HG), 'Giant morreu'); ok(cemit(e, 1).includes(HG));
  const f = cena({ campo: [[0, MT], [0, W], [1, SA]], mao: [[0, LS], A] }); mira(f, LS, alvoN(f, SA)); ok(noCampo(f, 1).includes(SA), 'Anjo sobrevive'); igual(objN(f, 1, SA).dano, 3, '3 de dano marcado');
  const g = cena({ campo: [[0, MT], [0, W], [1, HG]], mao: [[0, LS], A], passo: 'principal2' }); g.turno.ativo = 1; mira(g, LS, alvoN(g, HG)); ok(!noCampo(g, 1).includes(HG), 'instantânea: no turno dele');
});

// ---------- Scourge of Fleets ----------
const SF = 'Scourge of Fleets';
const bounce = (ilhas: number, outros: number, campo: any[]) => { const e = cena({ campo: [...terr(ilhas, IS), ...terr(outros, W), ...campo], mao: [[0, SF], A] }); joga(e, SF); return e; };
prova('Scourge of Fleets', '{5}{U}{U} Kraken 6/6; precisa de {U}{U}', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, IS), ...terr(5, W)], mao: [[0, SF], A] }), SF), 'sete com UU'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terr(6, W)], mao: [[0, SF], A] }), SF), 'um azul só não');
  const e = bounce(2, 5, []); const o = objN(e, 0, SF); igual(pt(e, o), [6, 6]); ok(M.dadoDe(e, o).sub.includes('Kraken'));
});
prova('Scourge of Fleets', 'entra: devolve à mão do dono cada criatura dos oponentes com resistência ≤ Ilhas que EU controlo (2 Ilhas: o Urso 2/2 volta; o Gigante 3/3 não)', () => {
  const e = bounce(2, 5, [[1, GB], [1, HG], [0, GB]]); ok(!noCampo(e, 1).includes(GB), 'Urso dele voltou'); ok(noMao(e, 1).includes(GB), 'à mão dele'); ok(noCampo(e, 1).includes(HG), 'Gigante fica'); ok(noCampo(e, 0).includes(GB), 'o MEU Urso fica');
});
prova('Scourge of Fleets', 'com 4 Ilhas voltam as de resistência até 4 (Urso, Gigante, Anjo) e a de 6 (Dreadmaw) fica; ficha dele some', () => {
  const e = bounce(4, 3, [[1, GB], [1, HG], [1, SA], [1, DM]]); const ficha = e.por(1, 'Ornithopter'); void ficha;
  igual(noCampo(e, 1).filter((n: string) => n !== 'Ornithopter').sort(), [DM], 'só o Dreadmaw'); ok(noMao(e, 1).includes(GB) && noMao(e, 1).includes(HG) && noMao(e, 1).includes(SA), 'três na mão dele');
});
prova('Scourge of Fleets', 'conta as Ilhas na resolução, inclusive viradas, e só Ilhas (Wastes não contam): com 7 Ilhas ou mais voltam todas até 7, o Dreadmaw 6/6 também', () => {
  const e = cena({ campo: [...terr(7, IS), [1, DM], [1, GB]], mao: [[0, SF], A] }); joga(e, SF); igual(noCampo(e, 1), [], 'todas voltaram'); ok(noMao(e, 1).includes(DM));
});

// ---------- Kokusho, the Evening Star ----------
prova('Kokusho, the Evening Star', 'lendária Dragão Espírito 5/5 voadora, {4}{B}{B}', () => {
  ok(podeConjurar(cena({ campo: terr(6, SW), mao: [[0, KO], A] }), KO), 'seis pântanos'); ok(!podeConjurar(cena({ campo: terr(5, SW), mao: [[0, KO], A] }), KO), 'cinco não'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terr(5, W)], mao: [[0, KO], A] }), KO), 'um preto só não');
  const e = cena({ campo: [[0, KO]] }); const k = objN(e, 0, KO); igual(pt(e, k), [5, 5]); ok(kw(e, k, 'voar')); const d = M.dadoDe(e, k); ok(d.sub.includes('Dragon') && d.sub.includes('Spirit') && (d.super || []).includes('Legendary'));
});
prova('Kokusho, the Evening Star', 'quando morre: cada oponente perde 5 e eu ganho essa vida (2 jogadores: +5)', () => {
  const e = cena({ campo: [[0, KO]] }); sai(e, objN(e, 0, KO)); igual([vida(e, 0), vida(e, 1)], [45, 35]); ok(cemit(e).includes(KO));
});
prova('Kokusho, the Evening Star', 'com três jogadores ganho a vida perdida pelos DOIS oponentes (+10)', () => {
  const e = cena({ jogs: 3, campo: [[0, KO]] }); sai(e, objN(e, 0, KO)); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [50, 35, 35]);
});
prova('Kokusho, the Evening Star', 'exilada (não morre) não dispara; destruída por dano em combate dispara', () => {
  const e = cena({ campo: [[0, KO]] }); sai(e, objN(e, 0, KO), 'exilio'); igual([vida(e, 0), vida(e, 1)], [40, 40], 'exílio: nada');
  const f = cena({ campo: [[0, KO], [1, DM]], mao: [A] }); f.turno.ativo = 1; f.turno.passo = 'principal1'; M.avancar(f); const d = objN(f, 1, DM); void d;
  ate(f, 'atacar'); atacaCom(f, objN(f, 1, DM), { jog: 0 }); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  igual([vida(f, 0), vida(f, 1)], [44, 35], 'Kokusho bloqueou o 6/6 com atropelar (1 passa), morreu e drenou 5');
});

// ---------- Doom Blade ----------
const DB = 'Doom Blade', NH = 'Vampire Nighthawk';
prova('Doom Blade', '{1}{B} instantânea: destrói criatura alvo NÃO preta (Urso e Ornithopter incolor morrem); precisa de {B}', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, W], [1, GB]], mao: [[0, DB], A] }), DB), 'Swamp + Wastes'); ok(!podeConjurar(cena({ campo: [...terr(2, W), [1, GB]], mao: [[0, DB], A] }), DB), 'sem preto não');
  const e = cena({ campo: [[0, SW], [0, W], [1, GB]], mao: [[0, DB], A] }); joga(e, DB); ok(!noCampo(e, 1).includes(GB), 'Urso destruído'); ok(cemit(e).includes(DB));
  const f = cena({ campo: [[0, SW], [0, W], [1, 'Ornithopter']], mao: [[0, DB], A] }); joga(f, DB); ok(!noCampo(f, 1).includes('Ornithopter'), 'incolor vale');
});
prova('Doom Blade', 'criatura PRETA não é alvo legal: com o Vampire Nighthawk e o Urso o alvo oferecido é só o Urso; só com o Nighthawk a mágica nem é conjurável', () => {
  const e = cena({ campo: [[0, SW], [0, W], [1, NH], [1, GB]], mao: [[0, DB], A] }); const l: string[] = [];
  joga(e, DB, (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return -1; });
  ok(!noCampo(e, 1).includes(GB), 'o Urso foi o alvo'); ok(noCampo(e, 1).includes(NH), 'Nighthawk vivo'); ok(!l.includes(NH), 'preta nunca ofertada: ' + l);
  ok(!podeConjurar(cena({ campo: [[0, SW], [0, W], [1, NH]], mao: [[0, DB], A] }), DB), 'só alvo preto: sem alvo legal');
});
prova('Doom Blade', 'serve contra a MINHA criatura não preta também, e contra criatura grande (Dreadmaw 6/6)', () => {
  const e = cena({ campo: [[0, SW], [0, W], [1, DM]], mao: [[0, DB], A] }); joga(e, DB); ok(!noCampo(e, 1).includes(DM), 'Dreadmaw destruído');
  const f = cena({ campo: [[0, SW], [0, W], [0, GB]], mao: [[0, DB], A] }); joga(f, DB); ok(!noCampo(f, 0).includes(GB), 'a minha');
});

// ---------- Greed ----------
const GR = 'Greed';
prova('Greed', '{B}, pague 2 de vida: compro uma carta; pode repetir quantas vezes tiver {B} e vida; sem {B} não ativa', () => {
  const e = cena({ campo: [[0, GR], ...terr(2, SW)], mao: [A] }); M.avancar(e); const m = mao(e), g = grim(e);
  ativa(e, GR); resolveTudo(e); igual([mao(e), vida(e, 0), grim(e)], [m + 1, 38, g - 1], '1ª'); e.perg = null!; M.avancar(e); ativa(e, GR); resolveTudo(e); igual([mao(e), vida(e, 0), grim(e)], [m + 2, 36, g - 2], '2ª (sem virar)');
  igual(virados(e, SW), 2, 'paguei {B} duas vezes'); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === GR), 'sem preto sobrando não ativa');
  const f = cena({ campo: [[0, GR], ...terr(2, W)], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar'), 'só incolor: não');
});
prova('Greed', 'o Greed não vira (sem {T}) e a vida paga é custo: com 1 de vida não dá para pagar 2', () => {
  const e = cena({ campo: [[0, GR], [0, SW]], mao: [A] }); e.jogs[0].vida = 1; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar'), '1 de vida: não paga 2');
  const f = cena({ campo: [[0, GR], [0, SW]], mao: [A] }); f.jogs[0].vida = 3; M.avancar(f); ativa(f, GR); resolveTudo(f); igual(vida(f, 0), 1, 'com 3 de vida paga e fica em 1'); ok(!objN(f, 0, GR).virada, 'não vira');
});

// ---------- Gut Shot ----------
const GS = 'Gut Shot';
prova('Gut Shot', '{R/P} instantânea: 1 de dano a qualquer alvo; paga {R} ou 2 de vida — sem terreno nenhum pago 2 de vida', () => {
  ok(podeConjurar(cena({ mao: [[0, GS], A] }), GS), 'sem mana: 2 de vida'); const e = cena({ mao: [[0, GS], A] }); joga(e, GS, alvoJ(1)); igual([vida(e, 0), vida(e, 1)], [38, 39], '2 de vida minha, 1 dano nele');
});
prova('Gut Shot', '1 de dano mata criatura de resistência 1 (Llanowar Elves) mas só marca dano no Urso 2/2; mira jogador ou criatura', () => {
  const e = cena({ campo: [[1, 'Llanowar Elves'], [1, GB], [0, MT]], mao: [[0, GS], A] }); joga(e, GS, alvoN(e, 'Llanowar Elves')); ok(!noCampo(e, 1).includes('Llanowar Elves'), 'Elfo morreu');
  const f = cena({ campo: [[1, GB], [0, MT]], mao: [[0, GS], A] }); joga(f, GS, alvoN(f, GB)); ok(noCampo(f, 1).includes(GB), 'Urso sobrevive'); igual(objN(f, 1, GB).dano, 1);
});
prova('Gut Shot', 'com uma Mountain no campo posso pagar o {R/P} com {R} (vida 40 continua, Mountain virada): a escolha é minha', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, GS], A] }); joga(e, GS, alvoJ(1)); igual(vida(e, 0), 40, 'sem pagar vida'); igual(virados(e, MT), 1, 'pagou com a Mountain');
});

// ---------- Treasonous Ogre ----------
const TO = 'Treasonous Ogre';
prova('Treasonous Ogre', '{3}{R} criatura Ogro Xamã 2/3 com usurpar; precisa de {R}', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], ...terr(3, W)], mao: [[0, TO], A] }), TO), 'quatro com R'); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, TO], A] }), TO), 'sem vermelho não');
  const e = cena({ campo: [[0, TO]] }); const o = objN(e, 0, TO); igual(pt(e, o), [2, 3]); ok(M.dadoDe(e, o).sub.includes('Ogre') && M.dadoDe(e, o).sub.includes('Shaman'));
});
prova('Treasonous Ogre', 'usurpar: ao atacar o jogador com MAIS vida (ou empatado no maior) ganha +1/+1; atacando quem tem menos vida não ganha', () => {
  const e = cena({ campo: [[0, TO]], mao: [A] }); objN(e, 0, TO).doente = false; ataca(e, TO); igual(mais1(objN(e, 0, TO)), 1, 'vidas empatadas em 40'); igual(pt(e, objN(e, 0, TO)), [3, 4]);
  const f = cena({ campo: [[0, TO]], mao: [A] }); f.jogs[1].vida = 30; objN(f, 0, TO).doente = false; ataca(f, TO); igual(mais1(objN(f, 0, TO)), 0, 'ele tem menos que eu');
  const g = cena({ campo: [[0, TO]], mao: [A] }); g.jogs[0].vida = 30; objN(g, 0, TO).doente = false; ataca(g, TO); igual(mais1(objN(g, 0, TO)), 1, 'ele tem mais que eu');
});
prova('Treasonous Ogre', 'usurpar com três jogadores: só conta se o defensor tem a MAIOR vida entre todos (ou empata)', () => {
  const e = cena({ jogs: 3, campo: [[0, TO]], mao: [A] }); e.jogs[2].vida = 50; objN(e, 0, TO).doente = false; ataca(e, TO); igual(mais1(objN(e, 0, TO)), 0, 'o jogador 2 tem 50, o 1 tem 40: o 1 não é o maior');
});
prova('Treasonous Ogre', 'pague 3 de vida: adiciona {R} (sem virar, mesmo com enjoo) — paga o Lightning Bolt sem terrenos; com uma Wastes paga o {1}{R} do Lightning Strike', () => {
  const h = cena({ campo: [[0, TO], [0, W]], mao: [[0, LS], A] }); joga(h, LS, alvoJ(1)); igual([vida(h, 0), vida(h, 1)], [37, 37], 'Ogro {R} + Wastes {1}');
  const e = cena({ campo: [[0, TO]], mao: [[0, LB], A] }); ok(podeConjurar(e, LB), 'Bolt só com o Ogro'); joga(e, LB, alvoJ(1)); igual([vida(e, 0), vida(e, 1)], [37, 37], '3 de vida minha, 3 de dano nele'); ok(!objN(e, 0, TO).virada, 'o Ogro não virou');
  const f = cena({ campo: [[0, TO]], mao: [[0, GB], A] }); ok(!podeConjurar(f, GB), 'só {R} (não {G})');
});
prova('Treasonous Ogre', 'sem {T}, a habilidade de mana pode ser usada duas vezes (6 de vida): paga {1}{R} do Lightning Strike só com o Ogro', () => {
  const e = cena({ campo: [[0, TO]], mao: [[0, LS], A] }); joga(e, LS, alvoJ(1)); igual([vida(e, 0), vida(e, 1)], [34, 37], '6 de vida: {1}{R} com duas manas do Ogro');
  const g = cena({ campo: [[0, TO]], mao: [[0, LS], A] }); g.jogs[0].vida = 5; ok(!podeConjurar(g, LS), 'com 5 de vida não paga 3+3');
});

// ---------- Agna Qel'a ----------
const AQ = "Agna Qel'a";
const entraTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); return objN(e, 0, n); };
prova("Agna Qel'a", 'entra virado a menos que eu controle um terreno básico (Island ou Wastes valem; um terreno não básico não)', () => {
  ok(entraTerreno(cena({ mao: [[0, AQ], A] }), AQ).virada, 'sem básico: virado'); ok(!entraTerreno(cena({ campo: [[0, IS]], mao: [[0, AQ], A] }), AQ).virada, 'com Island: desvirado'); ok(!entraTerreno(cena({ campo: [[0, W]], mao: [[0, AQ], A] }), AQ).virada, 'Wastes é básico');
  ok(entraTerreno(cena({ campo: [[0, DL]], mao: [[0, AQ], A] }), AQ).virada, 'Desolate Lighthouse não é básico: virado');
});
prova("Agna Qel'a", '{T}: adiciona {U} (só azul)', () => {
  const e = cena({ campo: [[0, AQ]], mao: [A] }); M.avancar(e); const ps = mp(e, AQ); ok(ps.length && ps.every((x: any) => x.U === 1 && !x.W && !x.R && !x.B && !x.G && !x.C), JSON.stringify(ps));
});
prova("Agna Qel'a", '{2}{U},{T}: compro e descarto (mão igual, grimório −1, cemitério +1); exige o {U} (Wastes sozinhas não)', () => {
  const e = cena({ campo: [[0, AQ], [0, IS], ...terr(2, W)], mao: [[0, GB], A] }); M.avancar(e); const m = mao(e), g = grim(e), c = cemit(e).length; ativa(e, AQ); resolveTudo(e);
  igual([mao(e), grim(e), cemit(e).length], [m, g - 1, c + 1]); ok(objN(e, 0, AQ).virada, 'o próprio terreno virou'); igual(virados(e, IS) + virados(e, W), 3, 'paguei {2}{U}');
  const f = cena({ campo: [[0, AQ], ...terr(3, W)], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === AQ), 'sem {U} de outra fonte não ativa (o próprio Agna é virado no custo)');
});

// ---------- Final Showdown ----------
const FS = 'Final Showdown';
const showdown = (n: number, modos: number[], campoExtra: any[], f = (_p: any) => -1) => { const e = cena({ campo: [...terr(n, PL), ...campoExtra], mao: [[0, FS], A] }); joga(e, FS, ou(modosSeq(...modos), f)); return e; };
const ofertaShow = (n: number, ...antes: number[]) => { const e: any = cena({ campo: terr(n, PL), mao: [[0, FS], A] }); M.avancar(e); conj(e, FS); for (const m of antes) M.responder(e, e.perg.ops.findIndex((o: any) => o.m === m)); return e.perg.tipo === 'modo' ? e.perg.ops.filter((o: any) => o.a === 'modo').map((o: any) => o.m) : ['sem:' + e.perg.tipo]; };
prova('Final Showdown', 'Spree: {W} mais o custo de cada modo (+{1}, +{1}, +{3}{W}{W}); precisa de pelo menos um modo: com só {W} não conjura', () => {
  ok(!podeConjurar(cena({ campo: terr(1, PL), mao: [[0, FS], A] }), FS), 'um terreno só ({W}): sem modo pago não conjura'); ok(podeConjurar(cena({ campo: terr(2, PL), mao: [[0, FS], A] }), FS), 'dois: {W}+{1}'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, FS], A] }), FS), 'sem {W} não');
  igual(ofertaShow(2), [0, 1], 'com 2 terrenos só os modos de +{1} (o do destruir não cabe)'); igual(ofertaShow(6), [0, 1, 2], 'com 6 cabem os três modos isolados'); 
  igual(ofertaShow(6, 2).filter((m: any) => typeof m === 'number'), [], 'depois do destruir ({W}+{3}{W}{W}=6) não sobra mana para outro modo');
  igual(ofertaShow(7, 2), [0, 1], 'com 7: depois do destruir cabe mais um +{1}');
});
prova('Final Showdown', 'modo +{1}: todas as criaturas perdem todas as habilidades até o fim do turno (Serra Angel perde voar e vigilância; criatura do oponente também; as habilidades voltam no turno seguinte)', () => {
  const e = showdown(2, [0], [[0, SA], [1, 'Llanowar Elves']]); const a = objN(e, 0, SA); ok(!kw(e, a, 'voar') && !kw(e, a, 'vigilancia'), 'sem voar/vigilância');
  ok(!M.fontesDeMana(e, 1).some((x: any) => e.objs[x.id].n === 'Llanowar Elves'), 'o Elfo dele perdeu a habilidade de mana'); igual(pt(e, a), [4, 4], 'continua 4/4');
  const nova = e.por(0, 'Wall of Omens'); ok(kw(e, nova, 'defensor'), 'a que entra depois da resolução não perde (611.2c)');
  andaAte(e, 'manutencao'); ok(kw(e, a, 'voar') && kw(e, a, 'vigilancia'), 'no turno seguinte voltam');
});
prova('Final Showdown', 'modo +{1}: escolho uma criatura MINHA: ganha indestrutível até o fim do turno (e só ela)', () => {
  const e = showdown(2, [1], [[0, SA], [0, GB], [1, HG]], (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'escolha' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].n === SA) : -1);
  ok(kw(e, objN(e, 0, SA), 'indestrutivel'), 'o Anjo é indestrutível'); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'), 'o Urso não'); ok(!kw(e, objN(e, 1, HG), 'indestrutivel'), 'o dele não');
});
prova('Final Showdown', 'modo +{3}{W}{W}: destrói TODAS as criaturas (minhas e do oponente)', () => {
  const e = showdown(6, [2], [[0, SA], [0, GB], [1, HG], [1, DM]]); igual(noCampo(e).filter((n: string) => ![PL].includes(n)), [], 'campo sem criaturas'); ok(cemit(e).includes(SA) && cemit(e, 1).includes(DM));
});
prova('Final Showdown', 'indestrutível + destruir (7 de mana): minha criatura escolhida sobrevive e todas as outras morrem', () => {
  const e = showdown(7, [1, 2], [[0, SA], [0, GB], [1, HG]], (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'escolha' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].n === SA) : -1);
  ok(noCampo(e, 0).includes(SA), 'Anjo vivo'); ok(!noCampo(e, 0).includes(GB), 'Urso morreu'); ok(!noCampo(e, 1).includes(HG), 'Gigante dele morreu');
});
prova('Final Showdown', 'os três modos (9 de mana): o indestrutível é dado depois de perder as habilidades, então o escolhido sobrevive ao destruir (os outros morrem)', () => {
  const e = showdown(9, [0, 1, 2], [[0, SA], [0, GB], [1, HG]], (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'escolha' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].n === SA) : -1);
  ok(noCampo(e, 0).includes(SA), 'o Anjo, com indestrutível dado depois, sobrevive'); ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 1).includes(HG), 'os outros morreram');
});

// ---------- Ondu Inversion ----------
const OI = 'Ondu Inversion';
const pegaN = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
prova('Ondu Inversion', 'feitiço {6}{W}{W}: destrói todas as permanentes que não são terreno (criaturas, artefatos e encantamentos, meus e do oponente); terrenos ficam; a carta vai ao cemitério', () => {
  ok(podeConjurar(cena({ campo: terr(8, PL), mao: [[0, OI], A] }), OI), 'oito'); ok(!podeConjurar(cena({ campo: terr(7, PL), mao: [[0, OI], A] }), OI), 'sete não'); ok(!podeConjurar(cena({ campo: [...terr(6, W), ...terr(2, FO)], mao: [[0, OI], A] }), OI), 'sem WW não');
  const e = cena({ campo: [...terr(8, PL), [0, GB], [1, HG], [0, 'Sol Ring'], [1, 'Mind Stone'], [1, GR], [1, FO], [1, DL]], mao: [[0, OI], A] }); joga(e, OI);
  igual(noCampo(e).filter((n: string) => n !== PL).sort(), [DL, FO].sort(), 'só os terrenos do oponente ficam'); igual(conta(e, PL), 8, 'meus terrenos ficam'); ok(cemit(e).includes(OI), 'a carta no cemitério'); ok(cemit(e).includes(GB) && cemit(e).includes('Sol Ring') && cemit(e, 1).includes(HG) && cemit(e, 1).includes(GR));
});
prova('Ondu Inversion', 'não é "destruir tudo": criatura indestrutível (Final Showdown, modo indestrutível) sobrevive e o resto (Ornithopter) morre', () => {
  const e = cena({ campo: [...terr(9, PL), [0, SA]], mao: [[0, FS], [0, OI], A] }); e.por(0, 'Ornithopter');
  joga(e, FS, ou(modosSeq(1), pegaN(e, SA))); ok(kw(e, objN(e, 0, SA), 'indestrutivel'));
  for (const i of e.campo) e.objs[i].virada = false; e.perg = null!;
  joga(e, OI); ok(noCampo(e, 0).includes(SA), 'o Anjo indestrutível sobrevive'); ok(!noCampo(e, 0).includes('Ornithopter'), 'o resto morre');
});
prova('Ondu Inversion', 'a outra face, Ondu Skyruins, é terreno: entra virada e vira para {W}', () => {
  const e = cena({ mao: [[0, OI], A] }); e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === OI); resolveTudo(e);
  const t = e.campo.map((i: number) => e.objs[i]).find((o: any) => /^Ondu/.test(o.n)) as any; ok(t, 'a face de terreno está no campo'); ok(M.temTipo(e, t, 'Land'), 'terreno'); ok(!M.temTipo(e, t, 'Sorcery'), 'não é feitiço'); ok(t.virada, 'entrou virada');
  t.virada = false; const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === t.id).flatMap((x: any) => x.pacotes); ok(ps.length && ps.every((x: any) => x.W === 1 && !x.U && !x.B && !x.R && !x.G && !x.C), 'só {W}: ' + JSON.stringify(ps));
  const f = cena({ mao: [[0, OI], A] }); f.turno.feito = false; M.avancar(f); respE(f, (o: any) => o.a === 'terreno' && f.objs[o.id].n === OI); resolveTudo(f); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'terreno'), 'gastou a jogada de terreno do turno');
});

// ---------- Imposter Mech ----------
const IM = 'Imposter Mech';
const tripula = (e: any, n: string) => { ativa(e, n); resolveTudo(e); };
const copiaDe = (e: any, quem: string) => (p: any) => p.tipo !== 'acao' ? pegaN(e, quem)(p) : -1;
const temTripular = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
prova('Imposter Mech', 'sem copiar: Veículo artefato 3/1 que custa {1}{U}; tripular 3: criatura de força 2 não basta, uma de força 3 tripula e vira criatura artefato 3/1', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, W]], mao: [[0, IM], A] }), IM), '{1}{U}'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, IM], A] }), IM), 'sem azul não');
  const e = cena({ campo: [[0, IS], [0, W], [0, GB]], mao: [[0, IM], A] }); joga(e, IM, nao); const m = objN(e, 0, IM); ok(M.temTipo(e, m, 'Artifact') && !M.temTipo(e, m, 'Creature'), 'artefato, ainda não criatura'); ok(M.dadoDe(e, m).sub.includes('Vehicle'));
  ok(!temTripular(e, IM), 'o Urso (força 2) sozinho não tripula');
  const f = cena({ campo: [[0, IM], [0, HG]] }); const v = objN(f, 0, IM); M.avancar(f); tripula(f, IM); ok(M.temTipo(f, v, 'Creature') && M.temTipo(f, v, 'Artifact'), 'tripulado: criatura artefato'); igual(pt(f, v), [3, 1]); ok(objN(f, 0, HG).virada, 'o Gigante virou');
  const g = cena({ campo: [[0, IM], [0, GB], [0, GB]] }); ok(temTripular(g, IM), 'dois Ursos somam força 4: tripula');
});
prova('Imposter Mech', 'pode entrar como cópia de criatura do oponente: o nome e as palavras-chave são os dela (Serra Angel), é artefato Veículo, não é criatura (perde o outro tipo) e tem tripular 3', () => {
  const e = cena({ campo: [[0, IS], [0, W], [1, SA]], mao: [[0, IM], A] }); joga(e, IM, ou(sim, copiaDe(e, SA))); const c = objN(e, 0, IM); const d = M.dadoDe(e, c);
  igual(d.n, SA, 'cópia da Serra Angel'); ok(M.temTipo(e, c, 'Artifact'), 'artefato'); ok(!M.temTipo(e, c, 'Creature'), 'não é criatura'); ok(d.sub.includes('Vehicle'), 'Veículo');
  ok((d.kw || []).some((k: any) => k.k === 'tripular' && k.n === 3), 'tripular 3'); ok((d.kw || []).some((k: any) => k.k === 'voar') && (d.kw || []).some((k: any) => k.k === 'vigilancia'), 'voar e vigilância copiados');
  ok(noCampo(e, 1).includes(SA), 'a Serra Angel dele continua lá');
});
prova('Imposter Mech', 'a cópia de criatura (Serra Angel 4/4 voadora): tripulada vira criatura artefato 4/4 com voar e vigilância', () => {
  const e = cena({ campo: [[0, IS], [0, W], [1, SA], [0, HG]], mao: [[0, IM], A] }); joga(e, IM, ou(sim, copiaDe(e, SA))); const c = objN(e, 0, IM);
  ok(!M.temTipo(e, c, 'Creature'), 'antes de tripular não é criatura'); igual(M.dadoDe(e, c).pt, [4, 4], 'o P/R copiado é o da Serra Angel (valor copiável, 707.2)');
  tripula(e, IM); ok(objN(e, 0, HG).virada, 'o Gigante tripulou');
  ok(M.temTipo(e, c, 'Creature') && M.temTipo(e, c, 'Artifact'), 'tripulada: criatura artefato'); igual(pt(e, c), [4, 4]); ok(kw(e, c, 'voar') && kw(e, c, 'vigilancia'), 'voar e vigilância');
  andaAte(e, 'manutencao'); ok(!M.temTipo(e, c, 'Creature'), 'no fim do turno deixa de ser criatura');
});
prova('Imposter Mech', 'o "pode": recusando, ele entra como o Imposter Mech normal; sem criatura do oponente (só a minha) não há o que copiar e entra como Mech', () => {
  const e = cena({ campo: [[0, IS], [0, W], [1, HG]], mao: [[0, IM], A] }); joga(e, IM, (p: any) => p.ops.findIndex((o: any) => o.a === 'nenhum')); igual(M.dadoDe(e, objN(e, 0, IM)).n, IM, 'recusei: é o Mech');
  const f = cena({ campo: [[0, IS], [0, W], [0, HG]], mao: [[0, IM], A] }); joga(f, IM, ou(sim, copiaDe(f, HG))); igual(M.dadoDe(f, objN(f, 0, IM)).n, IM, 'meu Gigante não é opção'); igual(pt(f, objN(f, 0, IM)), [3, 1]);
});

// ---------- Flare of Cultivation ----------
const FC = 'Flare of Cultivation';
const noGrim2 = (e: any, ...ns: string[]) => { for (const n of ns) e.por(0, n, { zona: 'grimorio' }); };
/** pega as cartas de `ns` na ordem; no destino manda `aoCampo` para o campo; anota o que foi ofertado em `l` */
const busca = (e: any, ns: string[], aoCampo: string, l: string[] = []) => { let k = 0; return (p: any) => {
  if (p.tipo === 'buscar') { l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); const n = ns[k++]; return n ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : p.ops.findIndex((o: any) => o.a === 'nenhum'); }
  if (p.tipo === 'destino') return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === aoCampo); return -1; }; };
prova('Flare of Cultivation', '{1}{G}{G} feitiço: busco até duas básicas (Gruul Guildgate e Sol Ring não são ofertados), uma entra VIRADA no campo e a outra vai à mão', () => {
  ok(podeConjurar(cena({ campo: terr(3, FO), mao: [[0, FC], A] }), FC), '{1}{G}{G}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(2, W)], mao: [[0, FC], A] }), FC), 'um {G} só não');
  const e = cena({ campo: terr(3, FO), mao: [[0, FC], A] }); noGrim2(e, FO, IS, GG, 'Sol Ring'); const l: string[] = []; const m = mao(e), g = grim(e);
  joga(e, FC, busca(e, [IS, FO], IS, l)); ok(l.includes(FO) && l.includes(IS), 'básicas ofertadas: ' + [...new Set(l)]); ok(!l.includes(GG) && !l.includes('Sol Ring'), 'Guildgate e Sol Ring não');
  const ilha = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === IS); ok(ilha && ilha.virada, 'a Island entrou virada'); igual(conta(e, FO), 3, 'a Forest ficou na mão'); ok(noMao(e).includes(FO), 'Forest na mão');
  igual(mao(e), m - 1 + 1, 'saiu o feitiço, entrou a básica'); igual(grim(e), g - 2, 'duas básicas saíram do grimório'); ok(cemit(e).includes(FC));
});
prova('Flare of Cultivation', 'a escolha é minha: a mesma busca com a Forest ao campo e a Island à mão', () => {
  const e = cena({ campo: terr(3, FO), mao: [[0, FC], A] }); noGrim2(e, FO, IS); joga(e, FC, busca(e, [IS, FO], FO)); ok(noMao(e).includes(IS), 'Island na mão'); ok(!noMao(e).includes(FO)); igual(conta(e, FO), 4, 'Forest nova no campo'); ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === FO).filter((o: any) => o.virada).length >= 1, 'virada');
});
prova('Flare of Cultivation', 'custo alternativo: sacrificar criatura verde NÃO ficha em vez de pagar (sem terreno nenhum); incolor e vermelha não servem', () => {
  ok(podeConjurar(cena({ campo: [[0, 'Llanowar Elves']], mao: [[0, FC], A] }), FC), 'Llanowar Elves (verde) sem mana'); ok(!podeConjurar(cena({ campo: [[0, 'Ornithopter']], mao: [[0, FC], A] }), FC), 'Ornithopter incolor não'); ok(!podeConjurar(cena({ campo: [[0, HG]], mao: [[0, FC], A] }), FC), 'Hill Giant é vermelho');
  const e = cena({ campo: [[0, GB]], mao: [[0, FC], A] }); noGrim2(e, FO, IS); const bf = busca(e, [FO, IS], FO); conj(e, FC); resolveTudo(e, (p: any) => p.tipo === 'buscar' || p.tipo === 'destino' ? bf(p) : pegaN(e, GB)(p));
  ok(cemit(e).includes(GB), 'o Urso foi sacrificado'); ok(cemit(e).includes(FC)); ok(noMao(e).includes(IS), 'a outra básica na mão'); ok(noCampo(e, 0).includes(FO), 'a Forest no campo');
});

// ---------- Combat Research ----------
const CR = 'Combat Research';
const encN = (e: any, n: string, j = 0) => (p: any) => p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].ctrl === j) : -1;
prova('Combat Research', 'Aura {U}: criatura encantada compra uma carta quando causa dano de combate a um JOGADOR (não quando é bloqueada)', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, GB]], mao: [[0, CR], A] }), CR), '{U}'); ok(!podeConjurar(cena({ campo: [[0, W], [0, GB]], mao: [[0, CR], A] }), CR), 'sem azul não');
  const e = cena({ campo: [[0, IS], [0, GB]], mao: [[0, CR], A] }); joga(e, CR, encN(e, GB)); ok(noCampo(e, 0).includes(CR), 'a Aura entrou'); objN(e, 0, GB).doente = false; const m = mao(e), g = grim(e);
  ataca(e, GB, ou(sim, (_p: any) => -1)); igual(vida(e, 1), 38, 'dano de combate'); igual([mao(e), grim(e)], [m + 1, g - 1], 'comprei uma');
  const f = cena({ campo: [[0, IS], [0, GB], [1, 'Wall of Omens']], mao: [[0, CR], A] }); joga(f, CR, encN(f, GB)); objN(f, 0, GB).doente = false; const n = mao(f);
  ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2', ou(bloqueia, sim)); igual(vida(f, 1), 40, 'bloqueado: nenhum dano ao jogador'); igual(mao(f), n, 'sem compra'); 
});
prova('Combat Research', 'a criatura NÃO lendária fica como está (2/2 sem resguardo); a LENDÁRIA (Kokusho 5/5) ganha +1/+1 e resguardo {1}', () => {
  const e = cena({ campo: [[0, IS], [0, GB]], mao: [[0, CR], A] }); joga(e, CR, encN(e, GB)); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'resguardo'), 'sem resguardo');
  const f = cena({ campo: [[0, IS], [0, KO]], mao: [[0, CR], A] }); joga(f, CR, encN(f, KO)); igual(pt(f, objN(f, 0, KO)), [6, 6]); ok(kw(f, objN(f, 0, KO), 'resguardo'), 'resguardo');
});
prova('Combat Research', 'o bônus some se a Aura sai (a Kokusho volta a 5/5 sem resguardo)', () => {
  const f = cena({ campo: [[0, IS], [0, KO]], mao: [[0, CR], A] }); joga(f, CR, encN(f, KO)); ok(kw(f, objN(f, 0, KO), 'resguardo')); sai(f, objN(f, 0, CR)); igual(pt(f, objN(f, 0, KO)), [5, 5]); ok(!kw(f, objN(f, 0, KO), 'resguardo'));
});

// ---------- Season of Weaving ----------
const SoW = 'Season of Weaving';
const tecer = (campoExtra: any[], modos: number[], f = (_p: any) => -1) => { const e = cena({ campo: [...terr(6, IS), ...campoExtra], mao: [[0, SoW], A] }); const m = mao(e); joga(e, SoW, ou(modosSeq(...modos), f)); return { e, m }; };
prova('Season of Weaving', '{4}{U}{U} feitiço: custa seis, exige UU', () => {
  ok(podeConjurar(cena({ campo: terr(6, IS), mao: [[0, SoW], A] }), SoW), 'seis'); ok(!podeConjurar(cena({ campo: terr(5, IS), mao: [[0, SoW], A] }), SoW), 'cinco não'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terr(5, W)], mao: [[0, SoW], A] }), SoW), 'um azul só não');
});
prova('Season of Weaving', '{P}: compro uma carta — o mesmo modo cinco vezes (cinco pontos): compro cinco', () => {
  const { e, m } = tecer([], [0, 0, 0, 0, 0]); igual(mao(e), m - 1 + 5, 'cinco cartas'); ok(cemit(e).includes(SoW));
  const f = tecer([], [0]); igual(mao(f.e), f.m - 1 + 1, 'um ponto: uma carta');
});
prova('Season of Weaving', '{P}{P}: cria uma ficha cópia de artefato ou criatura minha (escolho o Urso; as do oponente e terrenos não são ofertados)', () => {
  const e = cena({ campo: [...terr(6, IS), [0, GB], [0, 'Sol Ring'], [1, HG], [1, 'Mind Stone'], [0, FO]], mao: [[0, SoW], A] }); const l: string[] = [];
  joga(e, SoW, ou(modosSeq(1), (p: any) => { if (['escolherCarta', 'escolha', 'alvo', 'um'].includes(p.tipo)) { l.push(...p.ops.filter((o: any) => (o.id ?? o.o) !== undefined).map((o: any) => e.objs[o.id ?? o.o].n)); return p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].n === GB); } return -1; }));
  ok(l.includes(GB) && l.includes('Sol Ring'), 'meu Urso e meu Sol Ring: ' + l); ok(!l.includes(HG) && !l.includes('Mind Stone') && !l.includes(FO), 'dele e terreno não: ' + l);
  igual(conta(e, GB), 2, 'dois Ursos'); const t = fichas(e); igual(t.length, 1, 'uma ficha'); igual(t[0].n, GB);
});
prova('Season of Weaving', '{P}{P}{P}: devolve à mão cada permanente não terreno e não ficha (minha e do oponente); terrenos e fichas ficam', () => {
  const { e } = tecer([[0, GB], [0, 'Sol Ring'], [1, HG], [1, 'Mind Stone'], [1, FO]], [2]); igual(noCampo(e).filter((n: string) => n !== IS).sort(), [FO], 'só o terreno do oponente'); ok(noMao(e).includes(GB) && noMao(e).includes('Sol Ring'), 'minhas na mão'); ok(noMao(e, 1).includes(HG) && noMao(e, 1).includes('Mind Stone'), 'dele na mão');
});
prova('Season of Weaving', 'os modos rodam na ordem impressa: {P}{P} (cópia) e {P}{P}{P} (devolver) juntos: a ficha nasce antes e FICA (é ficha), o Urso original volta à mão', () => {
  const { e } = tecer([[0, GB], [1, HG]], [2, 1], (p: any) => ['escolherCarta', 'escolha', 'alvo', 'um'].includes(p.tipo) ? Math.max(0, p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].n === GB)) : -1);
  igual(fichas(e).length, 1, 'a ficha cópia fica'); ok(noMao(e).includes(GB), 'o Urso original voltou à mão'); ok(noMao(e, 1).includes(HG), 'o Gigante dele voltou'); igual(conta(e, GB), 1, 'só a ficha no campo');
});
prova('Season of Weaving', 'o teto é cinco pontos: depois de {P}{P}{P} só cabem modos de até 2 pontos (não outro de 3)', () => {
  const g = cena({ campo: [...terr(6, IS), [0, GB]], mao: [[0, SoW], A] }); M.avancar(g); conj(g, SoW); M.responder(g, g.perg.ops.findIndex((o: any) => o.m === 2));
  const ms = g.perg.tipo === 'modo' ? g.perg.ops.filter((o: any) => o.m !== undefined).map((o: any) => o.m) : []; ok(!ms.includes(2), 'o de 3 pontos não repete: ' + ms); ok(ms.includes(0) && ms.includes(1), 'os de 1 e 2 cabem: ' + ms);
});

// ---------- Jaya's Immolating Inferno ----------
const JI = "Jaya's Immolating Inferno";
const alvosSeq = (e: any, ...qs: (string | number)[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; const q = qs[k++]; if (q === undefined) return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); return p.ops.findIndex((o: any) => typeof q === 'number' ? o.jog === q : o.o !== undefined && e.objs[o.o].n === q); }; };
const inferno = (campo: any[], x: number, ...qs: (string | number)[]) => { const e = cena({ campo: [...terr(2 + x, MT), ...campo], mao: [[0, JI], A] }); joga(e, JI, ou(xis(x), alvosSeq(e, ...qs))); return e; };
prova("Jaya's Immolating Inferno", 'feitiço lendário {X}{R}{R}: só posso conjurar se controlo criatura ou planeswalker LENDÁRIO (Kokusho vale; Urso não)', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, MT), [0, KO]], mao: [[0, JI], A] }), JI), 'com Kokusho (lendária)'); ok(!podeConjurar(cena({ campo: [...terr(3, MT), [0, GB]], mao: [[0, JI], A] }), JI), 'só um Urso: não'); ok(!podeConjurar(cena({ campo: terr(3, MT), mao: [[0, JI], A] }), JI), 'sem nada: não');
  ok(!podeConjurar(cena({ campo: [...terr(1, MT), [0, KO]], mao: [[0, JI], A] }), JI), 'precisa de {R}{R}'); ok(!podeConjurar(cena({ campo: [[0, W], [0, W], [0, W], [1, KO]], mao: [[0, JI], A] }), JI), 'a lendária do OPONENTE não conta');
});
prova("Jaya's Immolating Inferno", 'X de dano a CADA um de até três alvos: X = 2 no oponente, no Urso do oponente e em mim: cada um leva 2', () => {
  const e = inferno([[0, KO], [1, GB]], 2, 1, GB, 0); igual(vida(e, 1), 38, 'oponente −2'); ok(!noCampo(e, 1).includes(GB), 'Urso 2/2 morreu com 2'); igual(vida(e, 0), 38, 'eu −2'); ok(cemit(e).includes(JI));
});
prova("Jaya's Immolating Inferno", 'X = 3 em duas criaturas: cada uma leva 3 (não dividido): Hill Giant 3/3 e Serra Angel 4/4 → só o Gigante morre; sem Kokusho morta', () => {
  const e = inferno([[0, KO], [1, HG], [1, SA]], 3, HG, SA); ok(!noCampo(e, 1).includes(HG), 'Gigante morreu'); ok(noCampo(e, 1).includes(SA), 'Anjo vivo'); igual(objN(e, 1, SA).dano, 3, '3 de dano marcado'); igual(vida(e, 1), 40);
});
prova("Jaya's Immolating Inferno", 'até três alvos: com X = 1 em três alvos diferentes (jogador dele, o meu Kokusho e o Urso dele) cada um leva 1', () => {
  const e = inferno([[0, KO], [1, GB], [1, 'Llanowar Elves']], 1, 1, 'Llanowar Elves', GB); igual(vida(e, 1), 39); ok(!noCampo(e, 1).includes('Llanowar Elves'), 'Elfo 1/1 morreu'); igual(objN(e, 1, GB).dano, 1);
});
prova("Jaya's Immolating Inferno", 'com X = 0 não causa dano nenhum', () => {
  const e = inferno([[0, KO], [1, GB]], 0, 1, GB); igual(vida(e, 1), 40); ok(noCampo(e, 1).includes(GB));
});

// ---------- Explorer's Scope ----------
const ES = "Explorer's Scope";
const cavaSim = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar') : -1;
const cavaNao = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const equipa = (e: any, n: string, alvo: string) => { M.avancar(e); ativa(e, n); resolveTudo(e, pegaN(e, alvo)); };
prova("Explorer's Scope", 'artefato Equipamento {1}; equipar {1}: o Urso equipado ataca, olho o topo e, se for terreno, posso pô-lo no campo VIRADO', () => {
  ok(podeConjurar(cena({ campo: [[0, W]], mao: [[0, ES], A] }), ES), '{1}');
  const e = cena({ campo: [[0, ES], [0, GB], ...terr(1, W)], mao: [A] }); e.por(0, FO, { zona: 'grimorio' }); equipa(e, ES, GB); objN(e, 0, GB).doente = false;
  const g = grim(e), t = conta(e, FO); ataca(e, GB, cavaSim); igual(conta(e, FO), t + 1, 'a Forest do topo entrou'); ok(objN(e, 0, FO).virada, 'virada'); igual(grim(e), g - 1, 'saiu do grimório');
});
prova("Explorer's Scope", 'terreno no topo é opcional ("pode"): recusando, ele continua no topo do grimório', () => {
  const e = cena({ campo: [[0, ES], [0, GB], ...terr(1, W)], mao: [A] }); e.por(0, FO, { zona: 'grimorio' }); equipa(e, ES, GB); objN(e, 0, GB).doente = false; const g = grim(e);
  ataca(e, GB, cavaNao); igual(conta(e, FO), 0, 'não entrou'); igual(grim(e), g); igual(topo(e), FO, 'ainda no topo');
});
prova("Explorer's Scope", 'se o topo NÃO é terreno nada acontece e a carta fica no topo (Sol Ring)', () => {
  const e = cena({ campo: [[0, ES], [0, GB], ...terr(1, W)], mao: [A] }); e.por(0, 'Sol Ring', { zona: 'grimorio' }); equipa(e, ES, GB); objN(e, 0, GB).doente = false; const g = grim(e);
  ataca(e, GB, cavaSim); igual(grim(e), g); igual(topo(e), 'Sol Ring'); ok(!noCampo(e, 0).includes('Sol Ring'));
});
prova("Explorer's Scope", 'só a criatura EQUIPADA dispara: o Gigante sem o Equipamento ataca e o topo não é tocado; equipar custa {1}', () => {
  const e = cena({ campo: [[0, ES], [0, GB], [0, HG], ...terr(1, W)], mao: [A] }); e.por(0, FO, { zona: 'grimorio' }); equipa(e, ES, GB); igual(virados(e, W), 1, 'paguei {1}'); objN(e, 0, HG).doente = false; const g = grim(e);
  ataca2(e, [objN(e, 0, HG)], cavaSim); igual(grim(e), g, 'o Gigante sem Equipamento não dispara'); igual(conta(e, FO), 0);
});

// ---------- Argentum Armor ----------
const AA = 'Argentum Armor';
prova('Argentum Armor', '{6} Equipamento: conjura com seis; equipar {6} dá +6/+6 à criatura equipada (Urso 2/2 → 8/8)', () => {
  ok(podeConjurar(cena({ campo: terr(6, W), mao: [[0, AA], A] }), AA), 'seis'); ok(!podeConjurar(cena({ campo: terr(5, W), mao: [[0, AA], A] }), AA), 'cinco não');
  const e = cena({ campo: [[0, AA], [0, GB], ...terr(6, W)], mao: [A] }); igual(pt(e, objN(e, 0, GB)), [2, 2]); equipa(e, AA, GB); igual(pt(e, objN(e, 0, GB)), [8, 8]); igual(virados(e, W), 6, 'paguei {6}');
  const f = cena({ campo: [[0, AA], [0, GB], ...terr(5, W)], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar'), 'equipar com cinco não');
});
prova('Argentum Armor', 'quando a criatura equipada ataca: destrói uma permanente alvo (qualquer: a Serra Angel do oponente) — e a criatura de 8/8 ainda bate', () => {
  const e = cena({ campo: [[0, AA], [0, GB], [1, SA], ...terr(6, W)], mao: [A] }); equipa(e, AA, GB); objN(e, 0, GB).doente = false;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(alvoN(e, SA, 1), (_p: any) => -1)); ok(!noCampo(e, 1).includes(SA), 'Serra Angel destruída'); ok(cemit(e, 1).includes(SA)); igual(vida(e, 1), 32, '8 de dano sem bloqueio');
});
prova('Argentum Armor', 'a permanente alvo pode ser um terreno ou artefato (qualquer permanente): destrói o Sol Ring do oponente; sem Equipamento no atacante nada é destruído', () => {
  const e = cena({ campo: [[0, AA], [0, GB], [1, 'Sol Ring'], ...terr(6, W)], mao: [A] }); equipa(e, AA, GB); objN(e, 0, GB).doente = false;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(alvoN(e, 'Sol Ring', 1), (_p: any) => -1)); ok(!noCampo(e, 1).includes('Sol Ring'), 'Sol Ring destruído');
  const f = cena({ campo: [[0, AA], [0, GB], [0, HG], [1, SA], ...terr(6, W)], mao: [A] }); equipa(f, AA, GB); objN(f, 0, HG).doente = false; ataca2(f, [objN(f, 0, HG)]); ok(noCampo(f, 1).includes(SA), 'o Gigante sem Armadura não destrói nada');
});
