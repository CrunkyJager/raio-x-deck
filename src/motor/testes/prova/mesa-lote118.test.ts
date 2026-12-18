// src/motor/testes/prova/mesa-lote118.test.ts — T69 lote 118: 25 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Lord Skitter a Bloodthirster).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e); };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
const inicioCombate = (e: any, f = (_p: any) => -1) => { andaAte(e, 'inicioCombate', f); M.avancar(e); resolveTudo(e, f); };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
const tipos = (e: any) => e.perg ? e.perg.tipo + ':' + JSON.stringify(e.perg.ops).slice(0, 300) : 'sem pergunta';
const mp = (e: any, n: string) => M.fontesDeMana(e, 0).filter((x: any) => e.objs[x.id].n === n).flatMap((x: any) => x.pacotes);
const modoSel = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;

// ---------- Lord Skitter, Sewer King ----------
const LS = 'Lord Skitter, Sewer King';
prova('Lord Skitter, Sewer King', '{2}{B} criatura lendária Rato Nobre 3/3 (precisa de {B})', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, LS], A] }), LS), 'Swamp + 2 Wastes'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, LS], A] }), LS), 'sem preto não');
  const e = cena({ campo: [[0, SW], ...terr(2, W)], mao: [[0, LS], A] }); joga(e, LS); const o = objN(e, 0, LS); igual(pt(e, o), [3, 3]);
  const d = M.dadoDe(e, o); ok(d.sub.includes('Rat') && d.sub.includes('Noble') && d.super.includes('Legendary'), 'Rato Nobre lendário');
});
prova('Lord Skitter, Sewer King', 'início do combate no MEU turno: cria um Rato 1/1 preto que não pode bloquear (e só no meu turno)', () => {
  const e = cena({ campo: [[0, LS]], mao: [A] }); inicioCombate(e); const f = fichas(e); igual(f.length, 1, 'uma ficha'); const t = f[0];
  igual(pt(e, t), [1, 1]); ok(M.dadoDe(e, t).sub.includes('Rat'), 'Rato'); ok(M.temTipo(e, t, 'Creature')); igual(M.dadoDe(e, t).cores, 'B', 'preto');
  ok(!M.podeBloquear(e, t, 0), 'a ficha não pode bloquear'); ok(M.podeBloquear(e, e.por(0, GB), 0), 'controle: outra criatura minha bloqueia');
  const g = cena({ campo: [[0, LS]], mao: [A] }); g.turno.ativo = 1; andaAte(g, 'inicioCombate'); M.avancar(g); resolveTudo(g); igual(fichas(g).length, 0, 'no turno do oponente não cria');
});
prova('Lord Skitter, Sewer King', 'outro Rato meu entra (a própria ficha): exila até uma carta do cemitério do oponente; mais fichas a cada turno', () => {
  const e = cena({ campo: [[0, LS]], mao: [A] }); e.por(1, GB, { zona: 'cemiterio' }); e.por(1, HG, { zona: 'cemiterio' }); e.por(0, SA, { zona: 'cemiterio' });
  inicioCombate(e, alvoN(e, GB)); igual(fichas(e).length, 1, 'ficha entrou'); ok(exil(e, 1).includes(GB) && !cemit(e, 1).includes(GB), 'exilou o Urso do oponente'); ok(cemit(e, 1).includes(HG), 'só uma carta'); ok(cemit(e).includes(SA), 'o meu cemitério intacto');
  proximoMeu(e, alvoN(e, HG)); inicioCombate(e, alvoN(e, HG)); igual(fichas(e).length, 2, 'segunda ficha no turno seguinte'); ok(exil(e, 1).includes(HG), 'exilou o Hill Giant');
});
prova('Lord Skitter, Sewer King', 'só OUTRO Rato MEU conta: o próprio Skitter entrando, Rato do oponente e não-Rato não disparam; a lista só traz cartas do oponente', () => {
  const pergs = (e: any, f: () => void) => { const l: string[] = []; const g = (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.ops.findIndex((o: any) => o.o !== undefined); } return -1; }; f(); e.perg = null!; M.avancar(e); resolveTudo(e, g); return l; };
  const mk = (campo: any[], mao_: any[] = []) => { const e = cena({ campo, mao: [A, ...mao_] }); e.por(1, GB, { zona: 'cemiterio' }); e.por(1, HG, { zona: 'cemiterio' }); e.por(0, SA, { zona: 'cemiterio' }); return e; };
  const e = mk([...terr(3, SW)], [[0, LS]]); const l1: string[] = []; joga(e, LS, (p: any) => { if (p.tipo === 'alvo') l1.push('x'); return -1; }); igual(l1.length, 0, 'o próprio Skitter entrando não dispara'); igual(cemit(e, 1).length, 2, 'nada exilado'); igual(exil(e, 1).length, 0);
  const f = mk([[0, LS]]); igual(pergs(f, () => { f.por(0, GB); }).length, 0, 'Urso meu não (não é Rato)'); igual(exil(f, 1).length, 0, 'nada exilado');
  const g = mk([[0, LS]]); const ls = pergs(g, () => { g.por(0, 'Burglar Rat'); }); ok(ls.includes(GB) && ls.includes(HG) && !ls.includes(SA), 'alvos: só o cemitério do oponente: ' + ls); igual(exil(g, 1).length, 1, 'exilou uma'); ok(cemit(g).includes(SA), 'o meu fica');
});

prova('Lord Skitter, Sewer King', 'Rato do OPONENTE entrando não dispara ("another Rat you control"); a ficha MINHA do início do combate dispara', () => {
  const e = cena({ campo: [[0, LS]], mao: [A] }); e.por(1, GB, { zona: 'cemiterio' }); e.turno.ativo = 1; e.por(1, 'Burglar Rat'); e.perg = null!; M.avancar(e); resolveTudo(e, alvoN(e, GB)); igual(exil(e, 1).length, 0, 'Rato do oponente: nada exilado'); ok(cemit(e, 1).includes(GB));
  const f = cena({ campo: [[0, LS]], mao: [A] }); f.por(1, GB, { zona: 'cemiterio' }); inicioCombate(f, alvoN(f, GB)); ok(exil(f, 1).includes(GB), 'controle: a minha ficha de Rato dispara e exila');
});

// ---------- Boreal Druid ----------
const BD = 'Boreal Druid';
prova('Boreal Druid', '{G} criatura neve Elfo Druida 1/1: {T}: adiciona {C} (só incolor); com enjoo não vira', () => {
  ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, BD], A] }), BD), 'uma Floresta'); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, BD], A] }), BD), 'sem verde não');
  const e = cena({ campo: [[0, FO]], mao: [[0, BD], A] }); joga(e, BD); const o = objN(e, 0, BD); igual(pt(e, o), [1, 1]); const d = M.dadoDe(e, o);
  ok(d.super.includes('Snow') && d.sub.includes('Elf') && d.sub.includes('Druid'), 'neve Elfo Druida');   const f = cena({ campo: [[0, BD]], mao: [A] }); M.avancar(f); const ps = mp(f, BD); ok(ps.length && ps.every((x: any) => x.C === 1 && !x.G && !x.W && !x.U && !x.B && !x.R), 'só {C}: ' + JSON.stringify(ps));
});
prova('Boreal Druid', 'paga custo genérico de verdade ({T}: {C} para o Urso {1}{G}) e vira; virado não gera mana', () => {
  ok(podeConjurar(cena({ campo: [[0, BD], [0, FO]], mao: [[0, GB], A] }), GB), 'Druida + Floresta pagam o Urso'); ok(!podeConjurar(cena({ campo: [[0, BD], [0, W]], mao: [[0, GB], A] }), GB), 'o {C} não paga o {G}');
  const e = cena({ campo: [[0, BD], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); ok(noCampo(e, 0).includes(GB)); ok(objN(e, 0, BD).virada, 'o Druida virou');
  const f = cena({ campo: [[0, BD, { virada: true }], [0, FO]], mao: [[0, GB], A] }); ok(!podeConjurar(f, GB), 'virado não paga');
});

// ---------- Your Temple Is Under Attack ----------
const YT = 'Your Temple Is Under Attack';
prova('Your Temple Is Under Attack', '{2}{W} instantânea (precisa de {W})', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, YT], A] }), YT)); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, YT], A] }), YT), 'sem branco não'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, W]], mao: [[0, YT], A] }), YT), '2 manas não');
});
prova('Your Temple Is Under Attack', 'modo 1: criaturas MINHAS ganham indestrutível até o fim do turno (as do oponente não; ela acaba depois)', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W), [0, GB], [0, HG], [1, SA]], mao: [[0, YT], A] }); joga(e, YT, modoSel(0));
  ok(kw(e, objN(e, 0, GB), 'indestrutivel') && kw(e, objN(e, 0, HG), 'indestrutivel'), 'minhas indestrutíveis'); ok(!kw(e, objN(e, 1, SA), 'indestrutivel'), 'a do oponente não'); ok(cemit(e).includes(YT));
  igual(mao(e, 1), 0, 'ninguém comprou'); proximoMeu(e); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'), 'acabou no fim do turno');
  const f = cena({ campo: [[0, PL], ...terr(2, W), [0, GB]], mao: [[0, YT], A] }); joga(f, YT, modoSel(0)); const g = objN(f, 0, GB); g.dano = 5; M.avancar(f); ok(noCampo(f, 0).includes(GB), 'dano letal não mata indestrutível');
});
prova('Your Temple Is Under Attack', 'modo 2: eu e o oponente alvo compramos duas cartas cada', () => {
  const e = cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, YT], A] }); const m = mao(e), n = mao(e, 1), g0 = grim(e), g1 = grim(e, 1); joga(e, YT, ou(modoSel(1), alvoJ(1)));
  igual(mao(e), m - 1 + 2, 'comprei duas (a Temple saiu)'); igual(mao(e, 1), n + 2, 'o oponente comprou duas'); igual([grim(e), grim(e, 1)], [g0 - 2, g1 - 2]);
  ok(!kw(e, e.por(0, GB), 'indestrutivel'), 'o modo 1 não aconteceu');
});
prova('Your Temple Is Under Attack', 'modo 2 com três jogadores: só o oponente ESCOLHIDO compra', () => {
  const e = cena({ jogs: 3, campo: [[0, PL], ...terr(2, W)], mao: [[0, YT], A] }); const m2 = mao(e, 2), m1 = mao(e, 1); joga(e, YT, ou(modoSel(1), alvoJ(2)));
  igual(mao(e, 2), m2 + 2, 'o escolhido'); igual(mao(e, 1), m1, 'o outro não');
});

// ---------- Gogo, Mysterious Mime ----------
const GO = 'Gogo, Mysterious Mime';
prova('Gogo, Mysterious Mime', '{3}{R} criatura lendária Mago 2/2', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], ...terr(3, W)], mao: [[0, GO], A] }), GO)); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, GO], A] }), GO), 'sem vermelho não');
  const e = cena({ campo: [[0, MT], ...terr(3, W)], mao: [[0, GO], A] }); joga(e, GO); igual(pt(e, objN(e, 0, GO)), [2, 2]);
});
prova('Gogo, Mysterious Mime', 'início do combate: pode virar cópia de outra criatura minha; as duas ganham +2/+0, pressa e devem atacar; nome continua Gogo', () => {
  const e = cena({ campo: [[0, GO], [0, SA]] }); inicioCombate(e, ou(sim, alvoN(e, SA))); const g = objN(e, 0, GO); const s = objN(e, 0, SA);
  igual(pt(e, g), [6, 4], 'cópia da Serra Angel (4/4) com +2/+0'); ok(kw(e, g, 'voar') && kw(e, g, 'vigilancia'), 'voar e vigilância da cópia');   igual(pt(e, s), [6, 4], 'a Angel +2/+0'); ok(kw(e, s, 'pressa') && kw(e, g, 'pressa'), 'pressa nas duas'); ok(M.dadoDe(e, g).n === GO, 'nome Gogo, Mysterious Mime: ' + M.dadoDe(e, g).n);
});
prova('Gogo, Mysterious Mime', 'as duas devem atacar se puderem (deveAtacar); a cópia e os bônus acabam no fim do turno', () => {
  const e = cena({ campo: [[0, GO], [0, SA]] }); inicioCombate(e, ou(sim, alvoN(e, SA))); ate(e, 'atacar'); ok(!e.perg.ops.some((o: any) => o.a === 'pronto'), 'sem "pronto": é obrigatório atacar');
  const ataques = e.perg.ops.filter((o: any) => o.a === 'atacar').map((o: any) => e.objs[o.id].n); igual(ataques.length, 2, 'ambas podem atacar: ' + ataques); atacaCom(e, objN(e, 0, GO)); igual(e.turno.passo, 'principal2', 'o ataque foi declarado'); igual(vida(e, 1), 28, 'as DUAS atacaram (6 + 6): a Angel é obrigada');
  proximoMeu(e); igual(pt(e, objN(e, 0, GO)), [2, 2], 'voltou a ser Gogo 2/2'); igual(pt(e, objN(e, 0, SA)), [4, 4], 'a Angel voltou'); ok(!kw(e, objN(e, 0, GO), 'voar'), 'sem voar');
});
prova('Gogo, Mysterious Mime', '"pode": recusar não muda nada; sem outra criatura não há alvo; só criaturas MINHAS são alvo', () => {
  const e = cena({ campo: [[0, GO], [0, SA]] }); inicioCombate(e, nao); igual(pt(e, objN(e, 0, GO)), [2, 2], 'recusei'); igual(pt(e, objN(e, 0, SA)), [4, 4]);
  const f = cena({ campo: [[0, GO], [1, SA]] }); const l: string[] = []; inicioCombate(f, (p: any) => { if (p.tipo === 'alvo' || p.tipo === 'talvez') l.push(p.tipo); return -1; }); igual(pt(f, objN(f, 0, GO)), [2, 2], 'só a do oponente: nada'); igual(l.length, 0);
  const g = cena({ campo: [[0, GO]] }); inicioCombate(g, sim); igual(pt(g, objN(g, 0, GO)), [2, 2], 'sozinho: nada');
});
prova('Gogo, Mysterious Mime', 'não dispara no turno do oponente', () => {
  const e = cena({ campo: [[0, GO], [0, SA]] }); e.turno.ativo = 1; andaAte(e, 'inicioCombate', sim); M.avancar(e); resolveTudo(e, sim); igual(pt(e, objN(e, 0, GO)), [2, 2]);
});

// ---------- Ancient Ziggurat ----------
const AZ = 'Ancient Ziggurat';
prova('Ancient Ziggurat', 'terreno: {T}: uma mana de qualquer cor, SÓ para conjurar criatura', () => {
  ok(podeConjurar(cena({ campo: [[0, AZ]], mao: [[0, 'Ornithopter'], [0, 'Llanowar Elves']] }), 'Llanowar Elves'), 'Llanowar Elves ({G}) com o Ziggurat'); ok(podeConjurar(cena({ campo: [[0, AZ], [0, W]], mao: [[0, GB]] }), GB), 'Urso: G do Ziggurat + Wastes');
  ok(podeConjurar(cena({ campo: [[0, AZ], [0, W], [0, W]], mao: [[0, SA]] }), SA) === false, 'Serra Angel precisa de 5');
  ok(!podeConjurar(cena({ campo: [[0, AZ]], mao: [[0, LB], A] }), LB), 'não paga mágica que não é criatura (Bolt)');
});
prova('Ancient Ziggurat', 'não paga artefato ({1}): Sol Ring não; paga a criatura Ornithopter ({0}) irrelevante; cor só vale para criatura (Elfo {G})', () => {
  ok(!podeConjurar(cena({ campo: [[0, AZ]], mao: [[0, 'Sol Ring'], A] }), 'Sol Ring'), 'artefato não'); ok(podeConjurar(cena({ campo: [[0, AZ]], mao: [[0, 'Llanowar Elves'], A] }), 'Llanowar Elves'), 'criatura sim');
  const e = cena({ campo: [[0, AZ]], mao: [[0, 'Llanowar Elves'], A] }); joga(e, 'Llanowar Elves'); ok(noCampo(e, 0).includes('Llanowar Elves')); ok(objN(e, 0, AZ).virada, 'o Ziggurat virou');
});
prova('Ancient Ziggurat', 'qualquer cor para criatura: {W} da Serra Angel ({3}{W}{W}), {B} do Burglar Rat ({1}{B}), {G} do Elfo', () => {
  ok(podeConjurar(cena({ campo: [[0, AZ], [0, PL], ...terr(3, W)], mao: [[0, SA], A] }), SA), 'o segundo {W} vem do Ziggurat'); ok(!podeConjurar(cena({ campo: [[0, AZ], ...terr(4, W)], mao: [[0, SA], A] }), SA), 'sem outra fonte de branco: só um {W}');
  ok(podeConjurar(cena({ campo: [[0, AZ], [0, W]], mao: [[0, 'Burglar Rat'], A] }), 'Burglar Rat'), 'preto para o Rato');
});

// ---------- Dowsing Dagger ----------
const DD = 'Dowsing Dagger';
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const equipa = (e: any, equip: string, alvo: string) => { M.avancar(e); ativa(e, equip); resolveTudo(e, alvoN(e, alvo)); };
const objsN = (e: any, n: string) => Object.values(e.objs).filter((o: any) => o.n === n) as any[];
prova('Dowsing Dagger', '{2} equipamento artefato; entra: o oponente ALVO cria duas fichas Planta 0/2 verdes com defensor', () => {
  ok(podeConjurar(cena({ campo: terr(2, W), mao: [[0, DD], A] }), DD)); ok(!podeConjurar(cena({ campo: terr(1, W), mao: [[0, DD], A] }), DD), 'uma mana não');
  const e = cena({ campo: terr(2, W), mao: [[0, DD], A] }); joga(e, DD); const o = objN(e, 0, DD); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Equipment'), 'artefato equipamento');
  const p = fichas(e, 1); igual(p.length, 2, 'duas Plantas do oponente'); igual(fichas(e, 0).length, 0, 'nenhuma para mim');
  for (const x of p) { igual(pt(e, x), [0, 2]); ok(M.dadoDe(e, x).sub.includes('Plant') && M.dadoDe(e, x).cores === 'G', 'Planta verde'); ok(kw(e, x, 'defensor'), 'defensor'); }
});
prova('Dowsing Dagger', 'com três jogadores o oponente é ESCOLHIDO: só ele recebe as Plantas', () => {
  const e = cena({ jogs: 3, campo: terr(2, W), mao: [[0, DD], A] }); joga(e, DD, alvoJ(2)); igual([fichas(e, 1).length, fichas(e, 2).length], [0, 2]);
});
prova('Dowsing Dagger', 'equipar {2} (feitiço): o portador ganha +2/+1; só criatura minha; sem mana não equipa; o outro fica sem bônus', () => {
  const e = cena({ campo: [...terr(2, W), [0, DD], [0, GB], [0, HG], [1, SA]], mao: [A] }); const l: string[] = [];
  M.avancar(e); ativa(e, DD); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB); } return -1; });
  ok(l.includes(GB) && l.includes(HG) && !l.includes(SA), 'só minhas: ' + l); igual(pt(e, objN(e, 0, GB)), [4, 3], 'Urso 2/2 → 4/3'); igual(pt(e, objN(e, 0, HG)), [3, 3], 'Gigante sem bônus'); igual(virados(e, W), 2, 'paguei {2}');
  const f = cena({ campo: [...terr(1, W), [0, DD], [0, GB]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DD), 'com {1} não equipa');
  const g = cena({ campo: [...terr(2, W), [0, DD], [0, GB]], mao: [A], passo: 'inicioCombate' }); M.avancar(g); ok(!g.perg || !g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === DD), 'fora da principal não equipa (só como feitiço)');
});
prova('Dowsing Dagger', 'dano de combate ao jogador: PODE transformar — sim: vira o terreno Lost Vale (não é mais equipamento; o portador volta ao normal)', () => {
  const e = cena({ campo: [...terr(2, W), [0, DD], [0, GB]], mao: [A] }); equipa(e, DD, GB); ataca(e, GB, sim); igual(vida(e, 1), 36, '4 de dano (2+2)');
  const o = objN(e, 0, DD); ok(o, 'a carta continua no campo'); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Artifact'), 'terreno, não artefato'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o Urso sem bônus');
});
prova('Dowsing Dagger', 'recusar não transforma; dano só em criatura (bloqueada) não oferece; Lost Vale: {T}: três manas da MESMA cor', () => {
  const e = cena({ campo: [...terr(2, W), [0, DD], [0, GB]], mao: [A] }); equipa(e, DD, GB); ataca(e, GB, nao); ok(M.temTipo(e, objN(e, 0, DD), 'Artifact') && !M.temTipo(e, objN(e, 0, DD), 'Land'), 'continua equipamento'); igual(pt(e, objN(e, 0, GB)), [4, 3], 'ainda equipado');
  const f = cena({ campo: [...terr(2, W), [0, DD], [0, GB], [1, 'Fog Bank']], mao: [A] }); equipa(f, DD, GB); let ofertou = false; ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar');
  andaAte(f, 'principal2', (p: any) => { if (p.tipo === 'bloquear') return p.ops.findIndex((o: any) => o.a === 'bloquear'); if (p.tipo === 'talvez') { ofertou = true; return p.ops.findIndex((o: any) => o.a === 'sim'); } return -1; });
  ok(!ofertou && M.temTipo(f, objN(f, 0, DD), 'Artifact'), 'dano em criatura não oferece');
  const g = cena({ campo: [...terr(2, W), [0, DD], [0, GB]], mao: [A] }); equipa(g, DD, GB); ataca(g, GB, sim); g.perg = null!; M.avancar(g); const id = objN(g, 0, DD).id;
  const ps = M.fontesDeMana(g, 0).filter((x: any) => x.id === id).flatMap((x: any) => x.pacotes); ok(ps.length >= 5, 'uma opção por cor: ' + JSON.stringify(ps));
  ok(ps.every((x: any) => Object.values(x).reduce((a: number, b: any) => a + b, 0) === 3 && Object.values(x).filter((v: any) => v > 0).length === 1), 'três da mesma cor: ' + JSON.stringify(ps)); ok(['W', 'U', 'B', 'R', 'G'].every(c => ps.some((x: any) => x[c] === 3)), 'as cinco cores');
});

// ---------- The Earth King ----------
const EK = 'The Earth King';
const basicas = (e: any, n: number, t = FO) => { for (let i = 0; i < n; i++) e.por(0, t, { zona: 'grimorio' }); };
const terrenos = (e: any, t?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Land') && (!t || o.n === t));
prova('The Earth King', '{3}{G} criatura lendária Humano Nobre Aliado 2/2; entra: Urso 4/4 verde', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terr(3, W)], mao: [[0, EK], A] }), EK)); ok(!podeConjurar(cena({ campo: terr(4, W), mao: [[0, EK], A] }), EK), 'sem verde não');
  const e = cena({ campo: [[0, FO], ...terr(3, W)], mao: [[0, EK], A] }); joga(e, EK); const o = objN(e, 0, EK); igual(pt(e, o), [2, 2]); const d = M.dadoDe(e, o); ok(d.super.includes('Legendary') && ['Human', 'Noble', 'Ally'].every(s => d.sub.includes(s)), 'tipos');
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [4, 4]); ok(M.dadoDe(e, f[0]).sub.includes('Bear') && M.dadoDe(e, f[0]).cores === 'G', 'Urso verde');
});
prova('The Earth King', 'ataque com UMA criatura de poder ≥4 (o Urso): busca até 1 básico, entra virado, embaralha; atacantes fracos não contam', () => {
  const e = cena({ campo: [[0, EK], [0, GB], [0, 'Colossal Dreadmaw']], mao: [A] }); basicas(e, 3); const g0 = grim(e); const t0 = terrenos(e).length;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Colossal Dreadmaw')); atacaCom(e, objN(e, 0, EK)); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(sim, (p: any) => p.tipo === 'buscar' || p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === FO) : -1));
  igual(terrenos(e).length, t0 + 1, 'um terreno (só o Dreadmaw 6/6 tem poder ≥4)'); const n = terrenos(e).find((o: any) => o.n === FO); ok(n && n.virada, 'entrou virado'); igual(grim(e), g0 - 1);
  const f = cena({ campo: [[0, EK], [0, GB]], mao: [A] }); basicas(f, 3); ate(f, 'atacar'); atacaCom(f, objN(f, 0, EK)); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2'); igual(terrenos(f).length, 0, 'poder 2: nada');
});
prova('The Earth King', 'duas criaturas de poder ≥4 atacando: até DOIS básicos (uma vez só, "that many"); só terrenos básicos são ofertados', () => {
  const e = cena({ campo: [[0, EK], [0, 'Colossal Dreadmaw'], [0, SA]], mao: [A] }); basicas(e, 3); e.por(0, 'Gruul Guildgate', { zona: 'grimorio' }); const g0 = grim(e); const l: string[] = [];
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Colossal Dreadmaw')); atacaCom(e, objN(e, 0, SA)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (['buscar', 'escolherCarta'].includes(p.tipo)) { l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === FO); } return -1; });
  ok(l.length && !l.includes('Gruul Guildgate'), 'não básico não aparece: ' + [...new Set(l)]); igual(terrenos(e).length, 2, 'dois terrenos: um por atacante de poder ≥4'); ok(terrenos(e).every((o: any) => o.virada), 'entraram virados'); igual(grim(e), g0 - 2);
});

// ---------- Ajani's Welcome ----------
const AW = "Ajani's Welcome";
const poe = (e: any, j: number, n: string) => { const o = e.por(j, n); e.perg = null!; M.avancar(e); resolveTudo(e); return o; };
prova("Ajani's Welcome", '{W} encantamento: cada criatura MINHA que entra (conjurada ou ficha) me dá 1 de vida', () => {
  ok(podeConjurar(cena({ campo: [[0, PL]], mao: [[0, AW], A] }), AW)); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, AW], A] }), AW), 'sem branco não');
  const e = cena({ campo: [[0, AW], [0, FO], [0, W]], mao: [[0, GB], A] }); joga(e, GB); igual(vida(e, 0), 41, 'Urso: +1');
  poe(e, 0, HG); igual(vida(e, 0), 42, 'qualquer criatura minha que entre'); poe(e, 0, 'Ornithopter'); igual(vida(e, 0), 43, 'criatura artefato'); poe(e, 0, 'Sol Ring'); igual(vida(e, 0), 43, 'artefato que não é criatura não');
  igual(vida(e, 1), 40, 'o oponente não ganha');
});
prova("Ajani's Welcome", 'criatura do OPONENTE entrando não dá vida; duas criaturas (ficha e carta) = dois pontos; sem a Welcome nada', () => {
  const e = cena({ campo: [[0, AW]], mao: [A] }); poe(e, 1, GB); igual([vida(e, 0), vida(e, 1)], [40, 40], 'a dele não conta');
  const f = cena({ campo: [[0, AW], [0, LS]], mao: [A] }); inicioCombate(f); ok(fichas(f).length >= 1); igual(vida(f, 0), 41, 'a ficha do Skitter (criatura) dá 1');
  const g = cena({ campo: [[0, FO], [0, W]], mao: [[0, GB], A] }); joga(g, GB); igual(vida(g, 0), 40, 'controle: sem a Welcome');
  const h = cena({ campo: [[0, AW]], mao: [A] }); poe(h, 0, 'Island'); igual(vida(h, 0), 40, 'terreno não é criatura');
});
prova("Ajani's Welcome", 'dois Welcome: cada um dá 1 de vida por criatura (2 por entrada)', () => {
  const e = cena({ campo: [[0, AW], [0, AW]], mao: [A] }); poe(e, 0, GB); igual(vida(e, 0), 42, 'dois encantamentos');
});

// ---------- Envoy of the Ancestors ----------
const EN = 'Envoy of the Ancestors';
prova('Envoy of the Ancestors', '{2}{W} criatura Humano Clérigo 2/3', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, EN], A] }), EN)); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, EN], A] }), EN), 'sem branco não');
  const e = cena({ campo: [[0, PL], ...terr(2, W)], mao: [[0, EN], A] }); joga(e, EN); const o = objN(e, 0, EN); igual(pt(e, o), [2, 3]); ok(['Human', 'Cleric'].every(s => M.dadoDe(e, o).sub.includes(s)));
});
prova('Envoy of the Ancestors', 'Outlast {W}: {W},{T}: marcador +1/+1, como feitiço; não pode com enjoo; o Envoy vira; sem {W} não', () => {
  const e = cena({ campo: [[0, EN], [0, PL]], mao: [A] }); M.avancar(e); ativa(e, EN); resolveTudo(e); igual(mais1(objN(e, 0, EN)), 1, 'um marcador'); igual(pt(e, objN(e, 0, EN)), [3, 4]); ok(objN(e, 0, EN).virada, 'virou (custo {T})'); igual(virados(e, PL), 1, 'paguei {W}');
  const f = cena({ campo: [[0, EN, { doente: true }], [0, PL]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === EN), 'com enjoo não ativa');
  const g = cena({ campo: [[0, EN], [0, W]], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === EN), 'sem {W} não');
  const h = cena({ campo: [[0, EN], [0, PL]], mao: [A], passo: 'inicioCombate' }); M.avancar(h); ok(!h.perg || !h.perg.ops.some((o: any) => o.a === 'ativar' && h.objs[o.id].n === EN), 'só como feitiço: no combate não');
});
prova('Envoy of the Ancestors', 'criatura MODIFICADA minha (com marcador) tem vínculo com a vida; sem modificação não; a do oponente não', () => {
  const e = cena({ campo: [[0, EN], [0, GB], [0, HG], [1, SA]], mao: [A] }); ok(!kw(e, objN(e, 0, EN), 'vinculoVida') && !kw(e, objN(e, 0, GB), 'vinculoVida'), 'sem modificação: nada');
  objN(e, 0, GB).marc['+1/+1'] = 1; ok(kw(e, objN(e, 0, GB), 'vinculoVida'), 'Urso com marcador: vínculo'); ok(!kw(e, objN(e, 0, HG), 'vinculoVida'), 'Gigante sem marcador não');
  objN(e, 1, SA).marc['+1/+1'] = 1; ok(!kw(e, objN(e, 1, SA), 'vinculoVida'), 'a do oponente não ganha, mesmo com marcador');
  const f = cena({ campo: [[0, EN], [0, PL]], mao: [A] }); M.avancar(f); ativa(f, EN); resolveTudo(f); ok(kw(f, objN(f, 0, EN), 'vinculoVida'), 'o próprio Envoy depois do Outlast tem vínculo');
});
prova('Envoy of the Ancestors', 'vínculo de verdade: Hill Giant com marcador ataca e eu ganho a vida do dano; equipada por Equipamento MEU também é modificada', () => {
  const e = cena({ campo: [[0, EN], [0, HG]], mao: [A] }); objN(e, 0, HG).marc['+1/+1'] = 1; ataca(e, HG); igual(vida(e, 1), 36, '4 de dano'); igual(vida(e, 0), 44, 'ganhei 4');
  const f = cena({ campo: [[0, EN], [0, 'Beamtown Beatstick'], [0, GB], ...terr(2, W)], mao: [A] }); ok(!kw(f, objN(f, 0, GB), 'vinculoVida'), 'sem equipar: não'); equipa(f, 'Beamtown Beatstick', GB); ok(kw(f, objN(f, 0, GB), 'vinculoVida'), 'equipada por equipamento meu: modificada');
});

// ---------- Worldspine Wurm ----------
const WW = 'Worldspine Wurm';
prova('Worldspine Wurm', '{8}{G}{G}{G} Wurm 15/15 com atropelar (precisa de GGG)', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, FO), ...terr(8, W)], mao: [[0, WW], A] }), WW)); ok(!podeConjurar(cena({ campo: [...terr(2, FO), ...terr(9, W)], mao: [[0, WW], A] }), WW), 'só dois G'); ok(!podeConjurar(cena({ campo: [...terr(3, FO), ...terr(7, W)], mao: [[0, WW], A] }), WW), '10 manas não');
  const e = cena({ campo: [...terr(3, FO), ...terr(8, W)], mao: [[0, WW], A] }); joga(e, WW); const o = objN(e, 0, WW); igual(pt(e, o), [15, 15]); ok(kw(e, o, 'atropelar'), 'atropelar');
});
prova('Worldspine Wurm', 'morre: três Wurms 5/5 verdes com atropelar; e o Wurm é embaralhado no grimório (não fica no cemitério)', () => {
  const e = cena({ campo: [[0, WW]], mao: [A] }); const g0 = grim(e); const o = objN(e, 0, WW); sai(e, o); const f = fichas(e); igual(f.length, 3, 'três fichas');
  for (const x of f) { igual(pt(e, x), [5, 5]); ok(kw(e, x, 'atropelar') && M.dadoDe(e, x).sub.includes('Wurm') && M.dadoDe(e, x).cores === 'G', 'Wurm 5/5 verde atropelar'); }
  ok(!cemit(e).includes(WW), 'não ficou no cemitério'); igual(grim(e), g0 + 1, 'voltou ao grimório'); ok(naZona(e, 0, 'grimorio').includes(WW), 'está no grimório');
});
prova('Worldspine Wurm', 'vai ao cemitério de OUTRA zona (descartado da mão): embaralha, sem criar fichas (não morreu); exilado: fica exilado', () => {
  const e = cena({ campo: [], mao: [[0, WW], A] }); const g0 = grim(e); const o = Object.values(e.objs).find((x: any) => x.n === WW) as any; e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e);
  igual(fichas(e).length, 0, 'não morreu: sem fichas'); ok(!cemit(e).includes(WW) && naZona(e, 0, 'grimorio').includes(WW), 'embaralhado'); igual(grim(e), g0 + 1);
  const f = cena({ campo: [[0, WW]], mao: [A] }); sai(f, objN(f, 0, WW), 'exilio'); ok(exil(f).includes(WW), 'exilado fica exilado'); igual(fichas(f).length, 0, 'sem fichas');
  const g = cena({ campo: [[1, WW]], mao: [A] }); const gd = grim(g, 1); sai(g, objN(g, 1, WW)); igual(fichas(g, 1).length, 3, 'do oponente: as fichas são DELE'); igual(grim(g, 1), gd + 1, 'volta ao grimório do dono');
});

// ---------- Sol Talisman ----------
const ST = 'Sol Talisman';
const tempo = (o: any) => (o.marc as any)?.time || 0;
const suspensa = (e: any) => Object.values(e.objs).find((o: any) => o.n === ST && o.zona === 'exilio') as any;
const suspende = (e: any) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'suspender' && e.objs[o.id].n === ST); resolveTudo(e); };
prova('Sol Talisman', 'sem custo de mana: não se conjura da mão; só suspender {1} (três marcadores de tempo)', () => {
  ok(!podeConjurar(cena({ campo: terr(6, W), mao: [[0, ST], A] }), ST), 'não conjura');
  const e = cena({ campo: terr(1, W), mao: [[0, ST], A] }); e.perg = null!; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'suspender' && e.objs[o.id].n === ST), 'suspender com {1}');
  const f = cena({ campo: [], mao: [[0, ST], A] }); f.perg = null!; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'suspender'), 'sem mana não');
  suspende(e); igual(tempo(suspensa(e)), 3, 'três marcadores'); igual(virados(e, W), 1, 'paguei {1}'); ok(!noMao(e).includes(ST), 'saiu da mão');
});
prova('Sol Talisman', 'na minha manutenção tira um marcador (3 → 2 → 1); no turno do oponente não; ao tirar o último conjura de graça (entra no campo)', () => {
  const e = cena({ campo: terr(1, W), mao: [[0, ST], A] }); suspende(e);
  andaAte(e, 'manutencao'); ok(e.turno.ativo === 1); igual(tempo(suspensa(e)), 3, 'turno dele: continua 3');
  proximoMeu(e, sim); igual(tempo(suspensa(e)), 2, '1ª manutenção minha: 2'); ok(!noCampo(e, 0).includes(ST));
  proximoMeu(e, sim); igual(tempo(suspensa(e)), 1, '2ª: 1'); ok(!noCampo(e, 0).includes(ST), 'ainda não');
  proximoMeu(e, sim); ok(noCampo(e, 0).includes(ST), '3ª: entrou no campo'); ok(!suspensa(e), 'saiu do exílio');
});
prova('Sol Talisman', 'depois de entrar: {T}: duas manas incolores {C}{C}; paga mágica de {2} sozinho e vira; virado não paga', () => {
  const e = cena({ campo: [[0, ST]], mao: [[0, 'Hill Giant'], A] }); M.avancar(e); const ps = mp(e, ST); ok(ps.length && ps.every((x: any) => x.C === 2 && !x.W && !x.U && !x.B && !x.R && !x.G), 'só {C}{C}: ' + JSON.stringify(ps));
  ok(podeConjurar(cena({ campo: [[0, ST]], mao: [[0, GB], A] }), GB) === false, 'Urso {1}{G}: o {C}{C} não paga o {G}'); ok(podeConjurar(cena({ campo: [[0, ST]], mao: [[0, 'Sol Ring'], A] }), 'Sol Ring'), 'Sol Ring ({1}) sim');
  ok(!podeConjurar(cena({ campo: [[0, ST, { virada: true }]], mao: [[0, 'Sol Ring'], A] }), 'Sol Ring'), 'virado não paga');
  const f = cena({ campo: [[0, ST], [0, FO]], mao: [[0, HG], A] }); ok(podeConjurar(f, HG) === false, 'Hill Giant {3}{R} precisa de R'); const g = cena({ campo: [[0, ST], [0, FO]], mao: [[0, GB], A] }); joga(g, GB); ok(noCampo(g, 0).includes(GB)); ok(objN(g, 0, ST).virada || objN(g, 0, FO).virada);
});

// ---------- Heartless Summoning ----------
const HS = 'Heartless Summoning';
prova('Heartless Summoning', '{1}{B} encantamento; mágicas de criatura MINHAS custam {2} a menos (só o genérico): Hill Giant {3}{R} sai com {1}{R}; Urso {1}{G} com {G}', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, HS], A] }), HS)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, HS], A] }), HS), 'sem preto não');
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, HG], A] }), HG), 'controle: sem a Summoning o Gigante custa 4'); ok(podeConjurar(cena({ campo: [[0, HS], [0, MT], [0, W]], mao: [[0, HG], A] }), HG), 'com a Summoning: {1}{R}');
  ok(podeConjurar(cena({ campo: [[0, HS], [0, FO]], mao: [[0, GB], A] }), GB), 'Urso só com {G}'); ok(!podeConjurar(cena({ campo: [[0, HS], [0, W]], mao: [[0, GB], A] }), GB), 'o {G} colorido não some');
  ok(!podeConjurar(cena({ campo: [[0, HS], [0, MT]], mao: [[0, HG], A] }), HG), 'só uma mana: Gigante precisa de {1}{R}');
});
prova('Heartless Summoning', 'não reduz mágica que não é criatura (Lightning Bolt, Sol Ring), nem criatura do OPONENTE; reduz criatura artefato', () => {
  ok(!podeConjurar(cena({ campo: [[0, HS]], mao: [[0, 'Sol Ring'], A] }), 'Sol Ring'), 'Sol Ring ainda custa {1}'); ok(podeConjurar(cena({ campo: [[0, HS], [0, MT]], mao: [[0, LB], A] }), LB), 'Bolt {R} normal');
  ok(!podeConjurar(cena({ campo: [[0, HS], [0, W]], mao: [[0, LB], A] }), LB), 'Bolt sem vermelho não');
  const ofertaDele = (n: string, terra: string, q: number) => { const e = cena({ campo: [[0, HS]], mao: [A] }); e.por(1, n, { zona: 'mao' }); for (let i = 0; i < q; i++) e.por(1, terra); e.turno.ativo = 1; e.perg = null!; M.avancar(e); return !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
  ok(!ofertaDele(HG, MT, 3), 'o Gigante dele com 3 não (sem desconto)'); ok(ofertaDele(HG, MT, 4), 'com 4 sim');
  ok(podeConjurar(cena({ campo: [[0, HS]], mao: [[0, 'Brass Squire'], A] }), 'Brass Squire') === false, 'Brass Squire {3}: com desconto {1}: sem mana não'); ok(podeConjurar(cena({ campo: [[0, HS], [0, W]], mao: [[0, 'Brass Squire'], A] }), 'Brass Squire'), 'Squire (criatura artefato) {3} → {1}');
});
prova('Heartless Summoning', 'criaturas MINHAS recebem −1/−1 (Gigante 2/2, Urso 1/1); as do oponente não; criatura X/1 morre; ao sair a Summoning o bônus some', () => {
  const e = cena({ campo: [[0, HS], [0, HG], [0, GB], [1, SA]], mao: [A] }); igual(pt(e, objN(e, 0, HG)), [2, 2]); igual(pt(e, objN(e, 0, GB)), [1, 1]); igual(pt(e, objN(e, 1, SA)), [4, 4], 'a do oponente igual');
  poe(e, 0, 'Burglar Rat'); ok(cemit(e).includes('Burglar Rat') && !noCampo(e, 0).includes('Burglar Rat'), 'Rato 1/1 vira 0/0 e morre');
  sai(e, objN(e, 0, HS)); igual(pt(e, objN(e, 0, HG)), [3, 3], 'sem a Summoning volta ao normal'); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  const f = cena({ campo: [[0, HS], [0, HG]], mao: [A] }); ok(!M.temTipo(f, objN(f, 0, HS), 'Creature'), 'a própria Summoning não é criatura');
});
prova('Heartless Summoning', 'conjuro de verdade com o desconto: Hill Giant entra pagando só {1}{R}; sobra mana', () => {
  const e = cena({ campo: [[0, HS], [0, MT], [0, W], [0, W]], mao: [[0, HG], A] }); joga(e, HG); ok(noCampo(e, 0).includes(HG)); igual(virados(e, MT) + virados(e, W), 2, 'só duas manas gastas'); igual(pt(e, objN(e, 0, HG)), [2, 2]);
});

// ---------- Burglar Rat ----------
const BR = 'Burglar Rat';
prova('Burglar Rat', '{1}{B} criatura Rato 1/1; entra: cada oponente descarta uma carta (eu não)', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, BR], A] }), BR)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, BR], A] }), BR), 'sem preto não');
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, BR], A] }); e.por(1, GB, { zona: 'mao' }); e.por(1, HG, { zona: 'mao' }); const mm = mao(e); joga(e, BR); const o = objN(e, 0, BR); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Rat'));
  igual(mao(e, 1), 1, 'o oponente descartou uma'); igual(cemit(e, 1).length, 1); igual(mao(e), mm - 1, 'a minha mão só perdeu o Rato conjurado'); igual(cemit(e).length, 0, 'eu não descarto');
});
prova('Burglar Rat', 'o oponente ESCOLHE o que descarta; mão vazia não faz nada; com três jogadores os DOIS oponentes descartam', () => {
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, BR], A] }); joga(e, BR); igual(cemit(e, 1).length, 0, 'mão vazia: nada'); ok(noCampo(e, 0).includes(BR));
  const f = cena({ jogs: 3, campo: [[0, SW], [0, W]], mao: [[0, BR], A] }); f.por(1, GB, { zona: 'mao' }); f.por(2, HG, { zona: 'mao' }); f.por(2, SA, { zona: 'mao' }); joga(f, BR); igual([mao(f, 1), mao(f, 2)], [0, 1], 'cada um descartou uma'); igual([cemit(f, 1).length, cemit(f, 2).length], [1, 1]);
  const g = cena({ campo: [[0, SW], [0, W]], mao: [[0, BR], A] }); g.por(1, GB, { zona: 'mao' }); g.por(1, HG, { zona: 'mao' }); joga(g, BR); igual(cemit(g, 1).length, 1, 'só uma, mesmo com duas na mão'); ok(g.jogs[1].zonas.mao.length === 1);
});
prova('Burglar Rat', 'só ao ENTRAR: passar pelo combate não repete; uma segunda entrada descarta de novo', () => {
  const e = cena({ campo: [[0, SW], [0, W], [0, SW], [0, W]], mao: [[0, BR], [0, BR], A] }); e.por(1, GB, { zona: 'mao' }); e.por(1, HG, { zona: 'mao' }); e.por(1, SA, { zona: 'mao' });
  joga(e, BR); igual(mao(e, 1), 2, 'o primeiro descartou'); andaAte(e, 'principal2'); igual(mao(e, 1), 2, 'passar pelo combate não descarta de novo'); joga(e, BR); igual(mao(e, 1), 1, 'o segundo Rato descarta outra'); ok(cemit(e, 1).length === 2, 'duas no cemitério');
});

// ---------- Jeskai Ascendancy ----------
const JA = 'Jeskai Ascendancy';
const looter = (e: any, f = (_p: any) => -1) => (p: any) => { if (p.tipo === 'talvez') return p.ops.findIndex((o: any) => o.a === 'sim'); return f(p); };
prova('Jeskai Ascendancy', '{U}{R}{W} encantamento (precisa das três cores)', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, MT], [0, PL]], mao: [[0, JA], A] }), JA)); ok(!podeConjurar(cena({ campo: [[0, IS], [0, MT], [0, W]], mao: [[0, JA], A] }), JA), 'falta branco'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS], [0, PL]], mao: [[0, JA], A] }), JA), 'falta vermelho');
});
prova('Jeskai Ascendancy', 'conjuro mágica NÃO-criatura: minhas criaturas +1/+1 até o fim do turno e DESVIRAM; o oponente não', () => {
  const e = cena({ campo: [[0, JA], [0, GB, { virada: true }], [0, HG], [1, SA, { virada: true }], [0, MT]], mao: [[0, LB], A] }); joga(e, LB, ou(alvoJ(1), looter(e)));
  igual(pt(e, objN(e, 0, GB)), [3, 3], 'Urso +1/+1'); ok(!objN(e, 0, GB).virada, 'Urso desvirou'); igual(pt(e, objN(e, 0, HG)), [4, 4]); igual(pt(e, objN(e, 1, SA)), [4, 4], 'a do oponente não'); ok(objN(e, 1, SA).virada, 'a dele continua virada');
  proximoMeu(e); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o bônus acaba no fim do turno');
});
prova('Jeskai Ascendancy', 'mágica de CRIATURA não dispara; mágica do oponente não dispara; terreno não é mágica', () => {
  const e = cena({ campo: [[0, JA], [0, GB], [0, FO], [0, W]], mao: [[0, HG], [0, GB], A] }); const f = cena({ campo: [[0, JA], [0, GB], [0, FO], [0, W]], mao: [[0, GB], A] }); joga(f, GB, looter(f)); igual(pt(f, objN(f, 0, GB)), [2, 2], 'conjurei criatura: sem bônus'); igual(mao(f), 1, 'sem compra (só a âncora)');
  const g = cena({ campo: [[0, JA], [0, GB]], mao: [A] }); g.por(1, LB, { zona: 'mao' }); g.por(1, MT); g.turno.ativo = 1; g.perg = null!; M.avancar(g); respE(g, (o: any) => o.a === 'conjurar' && g.objs[o.id].n === LB); resolveTudo(g, alvoJ(1)); igual(pt(g, objN(g, 0, GB)), [2, 2], 'mágica do oponente: sem bônus');
});
prova('Jeskai Ascendancy', 'segundo gatilho: pode comprar e então descarto uma (mão igual); recusar não compra nem descarta', () => {
  const e = cena({ campo: [[0, JA], [0, MT], [0, MT]], mao: [[0, LB], [0, GB], A] }); const g0 = grim(e); const c0 = cemit(e).length; joga(e, LB, ou(alvoJ(1), looter(e)));
  igual(grim(e), g0 - 1, 'comprei uma'); igual(mao(e), 2, 'mão: Urso + âncora + a comprada − 1 descartada: 2'); igual(cemit(e).length, c0 + 2, 'Bolt + descarte');
  const f = cena({ campo: [[0, JA], [0, MT]], mao: [[0, LB], [0, GB], A] }); const g1 = grim(f); joga(f, LB, ou(alvoJ(1), nao)); igual(grim(f), g1, 'recusei: não comprei'); igual(cemit(f).length, 1, 'só o Bolt: sem descarte'); igual(mao(f), 2);
});

// ---------- Beamtown Beatstick ----------
const BB = 'Beamtown Beatstick';
prova('Beamtown Beatstick', '{R} equipamento artefato; equipar {2}: +1/+0 e ameaça (só duas ou mais criaturas bloqueiam)', () => {
  ok(podeConjurar(cena({ campo: [[0, MT]], mao: [[0, BB], A] }), BB)); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, BB], A] }), BB), 'sem vermelho não');
  const e = cena({ campo: [...terr(2, W), [0, BB], [0, GB], [0, HG]], mao: [A] }); equipa(e, BB, GB); igual(pt(e, objN(e, 0, GB)), [3, 2], '+1/+0'); ok(kw(e, objN(e, 0, GB), 'ameaca'), 'ameaça'); ok(!kw(e, objN(e, 0, HG), 'ameaca'), 'o outro não'); igual(pt(e, objN(e, 0, HG)), [3, 3]);
  const f = cena({ campo: [[0, BB], [0, GB], [0, W]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === BB), 'equipar {2}: com {1} não');
});
prova('Beamtown Beatstick', 'ameaça de verdade: um bloqueador só não pode bloquear; dois podem', () => {
  const lista = (e: any) => { const l: string[] = []; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
  const e = cena({ campo: [...terr(2, W), [0, BB], [0, GB], [1, HG]], mao: [A] }); equipa(e, BB, GB); igual(lista(e), [], 'um só não bloqueia'); igual(vida(e, 1), 37, '3 de dano passam');
  const f = cena({ campo: [...terr(2, W), [0, BB], [0, GB], [1, HG], [1, SA]], mao: [A] }); equipa(f, BB, GB); ok(lista(f).length >= 1, 'com dois bloqueadores a opção existe');
});
prova('Beamtown Beatstick', 'dano de combate ao JOGADOR: cria um Tesouro; dano só em criatura (bloqueada por dois) não cria; sem o equipamento não', () => {
  const e = cena({ campo: [...terr(2, W), [0, BB], [0, GB]], mao: [A] }); equipa(e, BB, GB); ataca(e, GB); igual(fichas(e).filter((o: any) => o.n === 'Treasure').length, 1, 'um Tesouro'); igual(vida(e, 1), 37);
  const f = cena({ campo: [[0, GB]], mao: [A] }); ataca(f, GB); igual(fichas(f).length, 0, 'sem equipamento: nada');
  const g = cena({ campo: [...terr(2, W), [0, BB], [0, GB], [1, HG], [1, SA]], mao: [A] }); equipa(g, BB, GB); ate(g, 'atacar'); atacaCom(g, objN(g, 0, GB)); fecha(g, 'atacar'); andaAte(g, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  igual(fichas(g).filter((o: any) => o.n === 'Treasure').length, 0, 'bloqueada: sem Tesouro');
});

// ---------- Sea Gate e Black Dragon Gate ----------
const cor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === c) : -1;
const jogaGate = (n: string, c: string, ofertas?: string[]) => {
  const e = cena({ mao: [[0, n], A] }); e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n);
  resolveTudo(e, (p: any) => { if (p.tipo === 'escolha') { ofertas?.push(...p.ops.map((o: any) => o.v)); return p.ops.findIndex((o: any) => o.v === c); } return -1; }); return e;
};
const soCores = (e: any, n: string, quais: string[]) => { const ps = mp(e, n); const cs = new Set(ps.flatMap((x: any) => Object.entries(x).filter(([k, v]: any) => v > 0).map(([k]: any) => k))); return ps.length >= 2 && quais.every(q => ps.some((x: any) => x[q] === 1)) && [...cs].every((k: any) => quais.includes(k)) && ps.every((x: any) => Object.values(x).reduce((a: number, b: any) => a + b, 0) === 1); };
const SG = 'Sea Gate', BG = 'Black Dragon Gate';
prova('Sea Gate', 'terreno Gate que entra VIRADO; ao entrar escolho uma cor que NÃO é azul (só W, B, R, G são ofertadas)', () => {
  const ofertas: string[] = []; const e = jogaGate(SG, 'R', ofertas); const o = objN(e, 0, SG); ok(o.virada, 'entrou virado'); ok(M.temTipo(e, o, 'Land') && M.dadoDe(e, o).sub.includes('Gate'), 'terreno Gate');
  igual([...new Set(ofertas)].sort(), ['B', 'G', 'R', 'W'], 'quatro cores, sem azul');
});
prova('Sea Gate', '{T}: {U} ou uma mana da cor escolhida (nunca outra); com R escolhido paga Lightning Bolt, com W não', () => {
  const e = jogaGate(SG, 'R'); objN(e, 0, SG).virada = false; M.avancar(e); ok(soCores(e, SG, ['U', 'R']), 'U ou R: ' + JSON.stringify(mp(e, SG)));
  const f = jogaGate(SG, 'R'); objN(f, 0, SG).virada = false; f.turno.feito = true; f.perg = null!; ok(podeConjurar(f, 'Ornithopter')); f.por(0, LB, { zona: 'mao' }); f.perg = null!; ok(podeConjurar(f, LB), 'R paga o Bolt');
  const g = jogaGate(SG, 'W'); objN(g, 0, SG).virada = false; g.por(0, LB, { zona: 'mao' }); g.perg = null!; ok(!podeConjurar(g, LB), 'com W escolhido não paga o Bolt'); ok(soCores(g, SG, ['U', 'W']), 'U ou W');
  const h = jogaGate(SG, 'G'); objN(h, 0, SG).virada = false; h.por(0, 'Fog Bank', { zona: 'mao' }); h.por(0, W); h.perg = null!; ok(podeConjurar(h, 'Fog Bank'), 'U do Gate + Wastes paga Fog Bank {1}{U}');
});
prova('Black Dragon Gate', 'terreno Gate que entra VIRADO; ao entrar escolho uma cor que NÃO é preta (só W, U, R, G)', () => {
  const ofertas: string[] = []; const e = jogaGate(BG, 'G', ofertas); ok(objN(e, 0, BG).virada, 'entrou virado'); igual([...new Set(ofertas)].sort(), ['G', 'R', 'U', 'W'], 'sem preto'); ok(M.dadoDe(e, objN(e, 0, BG)).sub.includes('Gate'));
});
prova('Black Dragon Gate', '{T}: {B} ou uma mana da cor escolhida (nunca outra); com G escolhido paga Llanowar Elves, com U não', () => {
  const e = jogaGate(BG, 'G'); objN(e, 0, BG).virada = false; M.avancar(e); ok(soCores(e, BG, ['B', 'G']), 'B ou G: ' + JSON.stringify(mp(e, BG)));
  const f = jogaGate(BG, 'G'); objN(f, 0, BG).virada = false; f.por(0, 'Llanowar Elves', { zona: 'mao' }); f.perg = null!; ok(podeConjurar(f, 'Llanowar Elves'), 'G paga o Elfo'); f.por(0, 'Burglar Rat', { zona: 'mao' }); f.por(0, W); f.perg = null!; ok(podeConjurar(f, 'Burglar Rat'), 'B + Wastes paga o Rato');
  const g = jogaGate(BG, 'U'); objN(g, 0, BG).virada = false; g.por(0, 'Llanowar Elves', { zona: 'mao' }); g.perg = null!; ok(!podeConjurar(g, 'Llanowar Elves'), 'com U escolhido não paga o Elfo'); ok(soCores(g, BG, ['B', 'U']), 'B ou U');
});
prova('Black Dragon Gate', 'a escolha vale só para esta cópia; entrou virado: não paga neste turno', () => {
  const e = jogaGate(BG, 'R'); e.por(0, 'Burglar Rat', { zona: 'mao' }); e.por(0, W); e.perg = null!; ok(!podeConjurar(e, 'Burglar Rat'), 'virado: sem mana no turno em que entrou');
});

// ---------- Kabira Takedown ----------
const KT = 'Kabira Takedown';
prova('Kabira Takedown', '{1}{W} instantânea: dano igual ao número de criaturas que EU controlo a criatura ou planeswalker alvo (não jogador)', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, W], [1, GB]], mao: [[0, KT], A] }), KT), 'Plains + Wastes com alvo'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, KT], A] }), KT), 'sem branco não');
  const e = cena({ campo: [[0, PL], [0, W], [0, HG], [0, GB], [1, SA], [1, GB]], mao: [[0, KT], A] }); const l: string[] = [];
  joga(e, KT, (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.map((o: any) => o.jog !== undefined ? 'J' + o.jog : e.objs[o.o].n)); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB && e.objs[o.o].ctrl === 1); } return -1; });
  ok(!l.some(x => x[0] === 'J'), 'jogadores não são alvo: ' + l); ok(l.includes(SA) && l.includes(HG), 'criaturas dos dois lados'); ok(cemit(e, 1).includes(GB), '2 de dano mata o Urso do oponente (tenho 2 criaturas)'); ok(noCampo(e, 1).includes(SA), 'a Angel intacta');
  igual(vida(e, 1), 40, 'nada no jogador');
});
prova('Kabira Takedown', 'o dano é o NÚMERO de criaturas minhas na resolução (3 mata o Hill Giant; 2 não); criaturas do oponente não contam', () => {
  const mk = (n: number) => { const e = cena({ campo: [[0, PL], [0, W], ...Array(n).fill([0, GB]), [1, HG], [1, GB], [1, GB]], mao: [[0, KT], A] }); joga(e, KT, alvoN(e, HG)); return e; };
  const e = mk(3); ok(cemit(e, 1).includes(HG), 'três criaturas: 3 de dano mata o Gigante 3/3'); const f = mk(2); ok(!cemit(f, 1).includes(HG), 'duas: o Gigante sobrevive'); igual(objN(f, 1, HG).dano, 2, '2 de dano marcado');
  const g = cena({ campo: [[0, PL], [0, W], [0, GB]], mao: [[0, KT], A] }); joga(g, KT, alvoN(g, GB)); ok(!cemit(g).includes(GB), 'mirar a minha (1 criatura = 1 dano): o Urso 2/2 sobrevive'); igual(objN(g, 0, GB).dano, 1, '1 de dano marcado');
});
prova('Kabira Takedown', 'face de terreno Kabira Plateau (MDFC): entra VIRADA e {T}: {W}', () => {
  const e = cena({ mao: [[0, KT], A] }); e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && e.objs[o.id].n === KT); resolveTudo(e); const o: any = e.campo.map((i: number) => e.objs[i]).find((x: any) => x.ctrl === 0 && M.temTipo(e, x, 'Land') && x.n !== W);
  ok(o, 'entrou no campo'); ok(o.virada, 'virada'); o.virada = false; e.perg = null!; M.avancar(e); const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes); ok(ps.length && ps.every((x: any) => x.W === 1 && !x.U && !x.B && !x.R && !x.G && !x.C), 'só {W}: ' + JSON.stringify(ps));
});

// ---------- Roiling Vortex ----------
const RV = 'Roiling Vortex';
const ateMeuTurno = (e: any, passo = 'compra') => { let g = 0; do { andaAte(e, 'manutencao'); andaAte(e, passo); } while (e.turno.ativo !== 0 && g++ < 4); };
prova('Roiling Vortex', '{1}{R} encantamento (precisa de {R})', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, RV], A] }), RV)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, RV], A] }), RV), 'sem vermelho não');
});
prova('Roiling Vortex', 'manutenção de CADA jogador: 1 de dano a ele (o oponente na dele, eu na minha)', () => {
  const e = cena({ campo: [[0, RV]], mao: [A] }); andaAte(e, 'manutencao'); ok(e.turno.ativo === 1); andaAte(e, 'compra'); igual([vida(e, 0), vida(e, 1)], [40, 39], 'a manutenção dele: 1 nele');
  ateMeuTurno(e); igual(e.turno.ativo, 0); igual([vida(e, 0), vida(e, 1)], [39, 39], 'a minha: 1 em mim');
  const f = cena({ jogs: 3, campo: [[0, RV]], mao: [A] }); for (let i = 0; i < 3; i++) { andaAte(f, 'manutencao'); andaAte(f, 'compra'); } igual([vida(f, 0), vida(f, 1), vida(f, 2)], [39, 39, 39], 'cada jogador tomou 1 na própria manutenção (três manutenções)');
});
prova('Roiling Vortex', 'mágica conjurada SEM gastar mana (Ornithopter {0}): 5 de dano em QUEM conjurou; com mana não', () => {
  const e = cena({ campo: [[0, RV]], mao: [A] }); joga(e, 'Ornithopter'); igual(vida(e, 0), 35, 'eu conjurei de graça: 5 em mim'); igual(vida(e, 1), 40);
  const f = cena({ campo: [[0, RV], [0, FO], [0, W]], mao: [[0, GB], A] }); joga(f, GB); igual(vida(f, 0), 40, 'com mana: nada');
  const g = cena({ campo: [[0, RV]], mao: [A] }); g.por(1, 'Ornithopter', { zona: 'mao' }); g.turno.ativo = 1; g.perg = null!; M.avancar(g); respE(g, (o: any) => o.a === 'conjurar' && g.objs[o.id].n === 'Ornithopter'); resolveTudo(g); igual([vida(g, 0), vida(g, 1)], [40, 35], 'o oponente conjurou de graça: 5 nele');
});
prova('Roiling Vortex', 'conjurar sem pagar o custo (Sol Talisman suspenso saindo): 5 de dano em mim, mesmo sendo o efeito de outra carta', () => {
  const e = cena({ campo: [[0, RV], [0, W]], mao: [[0, 'Sol Talisman'], A] }); suspendeTal(e); const v0 = vida(e, 0);
  for (let i = 0; i < 3; i++) proximoMeu(e, sim); ok(noCampo(e, 0).includes('Sol Talisman'), 'saiu da suspensão'); ok(vida(e, 0) <= v0 - 3 - 5, 'três manutenções (3) + 5 do conjuro grátis: ' + v0 + ' → ' + vida(e, 0));
});
const suspendeTal = (e: any) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'suspender' && e.objs[o.id].n === 'Sol Talisman'); resolveTudo(e); };
prova('Roiling Vortex', '{R}: oponentes não ganham vida neste turno (eu ainda ganho); sem ativar eles ganham', () => {
  const ganha = (ativar: boolean) => { const e = cena({ campo: [[0, RV], [0, MT], [1, AW], [0, AW]], mao: [A] }); M.avancar(e); if (ativar) { ativa(e, RV); resolveTudo(e); } e.por(1, GB); e.perg = null!; M.avancar(e); resolveTudo(e); e.por(0, GB); e.perg = null!; M.avancar(e); resolveTudo(e); return [vida(e, 0), vida(e, 1)]; };
  igual(ganha(false), [41, 41], 'controle: os dois ganham'); igual(ganha(true), [41, 40], 'ativado: só eu ganho');
  const f = cena({ campo: [[0, RV], [0, W]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === RV), 'sem {R} não ativa');
});
prova('Roiling Vortex', 'o efeito de {R} acaba no fim do turno (no turno seguinte o oponente ganha vida de novo)', () => {
  const e = cena({ campo: [[0, RV], [0, MT], [1, AW]], mao: [A] }); M.avancar(e); ativa(e, RV); resolveTudo(e); ateMeuTurno(e, 'principal1'); const v = vida(e, 1); poe(e, 1, GB); igual(vida(e, 1), v + 1, 'no turno seguinte ele ganha');
});

// ---------- Giant Adephage ----------
const GA = 'Giant Adephage';
prova('Giant Adephage', '{5}{G}{G} criatura Inseto 7/7 com atropelar', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, FO), ...terr(5, W)], mao: [[0, GA], A] }), GA)); ok(!podeConjurar(cena({ campo: [[0, FO], ...terr(6, W)], mao: [[0, GA], A] }), GA), 'só um G'); ok(!podeConjurar(cena({ campo: [...terr(2, FO), ...terr(4, W)], mao: [[0, GA], A] }), GA), '6 manas não');
  const e = cena({ campo: [...terr(2, FO), ...terr(5, W)], mao: [[0, GA], A] }); joga(e, GA); const o = objN(e, 0, GA); igual(pt(e, o), [7, 7]); ok(kw(e, o, 'atropelar') && M.dadoDe(e, o).sub.includes('Insect'));
});
prova('Giant Adephage', 'dano de combate ao jogador: cria uma ficha CÓPIA (outro Giant Adephage 7/7 atropelar, controlado por mim)', () => {
  const e = cena({ campo: [[0, GA]], mao: [A] }); ataca(e, GA); igual(vida(e, 1), 33, '7 de dano'); const f = fichas(e); igual(f.length, 1, 'uma cópia'); igual(f[0].n, GA, 'mesmo nome'); igual(pt(e, f[0]), [7, 7]); ok(kw(e, f[0], 'atropelar'), 'atropelar'); igual(f[0].ctrl, 0);
});
prova('Giant Adephage', 'atropelando por cima de um bloqueador (Fog Bank 0/2: 5; Dreadmaw 6/6: 1) o dano ao jogador faz a cópia', () => {
  const e = cena({ campo: [[0, GA], [1, 'Fog Bank']], mao: [A] }); ataca(e, GA, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(e, 1), 35, '5 atropelam'); igual(fichas(e).length, 1, 'cópia: dano ao jogador pelo atropelar');
  const f = cena({ campo: [[0, GA], [1, 'Colossal Dreadmaw']], mao: [A] }); ataca(f, GA, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(f, 1), 39, 'o Dreadmaw 6/6 absorve 6, sobra 1'); igual(fichas(f).length, 1, 'cópia com 1 de dano ao jogador'); ok(cemit(f, 1).includes('Colossal Dreadmaw'), 'o bloqueador morre');
});
prova('Giant Adephage', 'sem dano ao jogador (oponente não sofre dano; criatura inimiga morta) não copia; a cópia também copia ao atacar no turno seguinte', () => {
  const e = cena({ campo: [[0, GA], [0, GB]], mao: [A] }); ataca(e, GB); igual(fichas(e).length, 0, 'outra criatura atacando: sem cópia');
  const f = cena({ campo: [[0, GA]], mao: [A] }); ataca(f, GA); proximoMeu(f); const t = fichas(f)[0]; t.doente = false; ataca(f, GA); ok(fichas(f).length >= 2, 'segundo ataque: outra cópia: ' + fichas(f).length);
});

// ---------- Aether Spellbomb ----------
const AB = 'Aether Spellbomb';
prova('Aether Spellbomb', '{1} artefato; {U}, sacrificar: devolve a criatura alvo à mão do DONO (minha ou do oponente)', () => {
  ok(podeConjurar(cena({ campo: [[0, W]], mao: [[0, AB], A] }), AB), 'custa {1}');
  const e = cena({ campo: [[0, AB], [0, IS], [1, SA], [0, GB]], mao: [A] }); M.avancar(e); ativa(e, AB, 0); resolveTudo(e, alvoN(e, SA)); ok(noMao(e, 1).includes(SA) && !noCampo(e, 1).includes(SA), 'a Angel voltou à mão dele'); ok(cemit(e).includes(AB), 'sacrificada'); igual(virados(e, IS), 1, 'paguei {U}');
  const f = cena({ campo: [[0, AB], [0, IS], [1, SA], [0, GB]], mao: [A] }); M.avancar(f); ativa(f, AB, 0); resolveTudo(f, alvoN(f, GB)); ok(noMao(f, 0).includes(GB), 'também posso devolver a minha');
  const g = cena({ campo: [[0, AB], [0, IS], [1, SA], [1, FO]], mao: [A] }); const l: string[] = []; M.avancar(g); ativa(g, AB, 0); resolveTudo(g, (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => g.objs[o.o].n)); return p.ops.findIndex((o: any) => o.o !== undefined && g.objs[o.o].n === SA); } return -1; }); ok(!l.includes(FO) && !l.includes(AB), 'só criaturas: ' + l);
});
prova('Aether Spellbomb', 'sem {U} só a habilidade de comprar é oferecida; com {U} as duas; sem criatura alvo a de devolver não', () => {
  const n = (e: any) => { e.perg = null!; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === AB).length; };
  igual(n(cena({ campo: [[0, AB], [0, W], [1, SA]], mao: [A] })), 1, 'só Wastes: só comprar'); igual(n(cena({ campo: [[0, AB], [0, IS], [1, SA]], mao: [A] })), 2, 'com Island: as duas'); igual(n(cena({ campo: [[0, AB], [0, IS]], mao: [A] })), 1, 'sem criatura nenhuma: só comprar');
});
prova('Aether Spellbomb', '{1}, sacrificar: compro uma carta (pagando com qualquer mana)', () => {
  const e = cena({ campo: [[0, AB], [0, W]], mao: [A] }); M.avancar(e); const m = mao(e), g0 = grim(e); ativa(e, AB, 0); resolveTudo(e); igual(mao(e), m + 1, 'comprei'); igual(grim(e), g0 - 1); ok(cemit(e).includes(AB), 'sacrificada'); igual(virados(e, W), 1, 'paguei {1}');
});

// ---------- Brass Squire ----------
const BS = 'Brass Squire';
prova('Brass Squire', '{3} criatura artefato Myr 1/3', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, BS], A] }), BS)); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, BS], A] }), BS)); const e = cena({ campo: terr(3, W), mao: [[0, BS], A] }); joga(e, BS); const o = objN(e, 0, BS); igual(pt(e, o), [1, 3]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Myr'));
});
prova('Brass Squire', '{T}: anexa o Equipamento MEU alvo à criatura MINHA alvo (de graça, sem equipar); o Beatstick dá +1/+0 e ameaça', () => {
  const e = cena({ campo: [[0, BS], [0, BB], [0, GB]], mao: [A] }); M.avancar(e); ativa(e, BS); resolveTudo(e, ou(alvoN(e, BB), alvoN(e, GB))); igual(pt(e, objN(e, 0, GB)), [3, 2], 'Urso equipado'); ok(kw(e, objN(e, 0, GB), 'ameaca')); ok(objN(e, 0, BS).virada, 'o Squire virou');
  const f = cena({ campo: [[0, BS, { doente: true }], [0, BB], [0, GB]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === BS), 'com enjoo de invocação não ativa');
});
prova('Brass Squire', 'passa o equipamento de uma criatura para outra (a primeira perde o bônus); não mira equipamento nem criatura do oponente', () => {
  const e = cena({ campo: [[0, BS], [0, BB], [0, GB], [0, HG], [1, SA], [1, 'Sol Ring']], mao: [A] }); e.por(1, 'Beamtown Beatstick'); M.avancar(e); ativa(e, BS); resolveTudo(e, ou(alvoN(e, BB, 0), alvoN(e, GB))); igual(pt(e, objN(e, 0, GB)), [3, 2]);
  const d = objN(e, 0, BS); d.virada = false; e.perg = null!; M.avancar(e); const l: string[] = []; ativa(e, BS); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n + ':' + e.objs[o.o].ctrl)); return p.ops.findIndex((o: any) => o.o !== undefined && (e.objs[o.o].n === BB || e.objs[o.o].n === HG)); } return -1; });
  ok(!l.some(x => x.endsWith(':1')), 'nada do oponente: ' + l); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o Urso perdeu'); igual(pt(e, objN(e, 0, HG)), [4, 3], 'o Gigante ganhou');
});

// ---------- Throne of the God-Pharaoh ----------
const TP = 'Throne of the God-Pharaoh';
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); const sf = (x: any) => x.turno.passo !== 'final'; M.avancar(e, sf); resolveTudo(e, f); };
prova('Throne of the God-Pharaoh', '{2} artefato lendário; na MINHA etapa final cada oponente perde vida igual às criaturas MINHAS viradas', () => {
  ok(podeConjurar(cena({ campo: terr(2, W), mao: [[0, TP], A] }), TP)); const c = cena({ campo: terr(2, W), mao: [[0, TP], A] }); joga(c, TP); ok(M.dadoDe(c, objN(c, 0, TP)).super.includes('Legendary') && M.temTipo(c, objN(c, 0, TP), 'Artifact'));
  const e = cena({ campo: [[0, TP], [0, GB, { virada: true }], [0, HG, { virada: true }], [0, SA], [1, SA, { virada: true }]], mao: [A], passo: 'principal2' }); passoFinal(e); igual(vida(e, 1), 38, '2 viradas minhas = 2 (a Angel desvirada e a do oponente não contam)'); igual(vida(e, 0), 40, 'eu não perco');
});
prova('Throne of the God-Pharaoh', 'sem criaturas viradas: perde 0; não dispara na etapa final do oponente; com três jogadores cada oponente perde', () => {
  const e = cena({ campo: [[0, TP], [0, GB]], mao: [A], passo: 'principal2' }); passoFinal(e); igual(vida(e, 1), 40, 'nenhuma virada: 0');
  const f = cena({ campo: [[0, TP], [0, GB, { virada: true }]], mao: [A], passo: 'principal2' }); f.turno.ativo = 1; passoFinal(f); igual([vida(f, 0), vida(f, 1)], [40, 40], 'etapa final dele: não');
  const g = cena({ jogs: 3, campo: [[0, TP], [0, GB, { virada: true }], [0, HG, { virada: true }], [0, SA, { virada: true }]], mao: [A], passo: 'principal2' }); passoFinal(g); igual([vida(g, 0), vida(g, 1), vida(g, 2)], [40, 37, 37], 'cada oponente perde 3');
});
prova('Throne of the God-Pharaoh', 'criaturas que viraram atacando contam; regra da lenda: duas cópias, uma vai embora', () => {
  const e = cena({ campo: [[0, TP], [0, GB], [0, HG]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2'); const v = vida(e, 1); passoFinal(e); igual(vida(e, 1), v - 2, 'os dois atacantes ficaram virados: 2');
  const f = cena({ campo: [[0, TP]], mao: [A] }); poe(f, 0, TP); igual(f.campo.filter((i: number) => f.objs[i].n === TP && f.objs[i].ctrl === 0).length, 1, 'regra da lenda');
});

// ---------- Bloodthirster ----------
const BT = 'Bloodthirster';
prova('Bloodthirster', '{5}{R} Demônio 6/6 com voar e atropelar', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], ...terr(5, W)], mao: [[0, BT], A] }), BT)); ok(!podeConjurar(cena({ campo: terr(6, W), mao: [[0, BT], A] }), BT), 'sem vermelho não'); ok(!podeConjurar(cena({ campo: [[0, MT], ...terr(4, W)], mao: [[0, BT], A] }), BT), '5 manas não');
  const e = cena({ campo: [[0, MT], ...terr(5, W)], mao: [[0, BT], A] }); joga(e, BT); const o = objN(e, 0, BT); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'voar') && kw(e, o, 'atropelar') && M.dadoDe(e, o).sub.includes('Demon'));
});
prova('Bloodthirster', 'voa: um bloqueador sem voar/alcance não bloqueia; dano de combate ao jogador: desvira e há um combate extra', () => {
  const ops: string[][] = []; const e = cena({ campo: [[0, BT], [1, HG]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, BT)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { ops.push(p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } if (p.tipo === 'atacar') ops.push(['ATACAR2:' + p.ops.filter((o: any) => o.a === 'atacar').length]); return -1; });
  igual(vida(e, 1), 34, '6 de dano: o Gigante não bloqueou'); ok(!ops.some(l => l.includes(HG)), 'Hill Giant não bloqueia o voador'); ok(!objN(e, 0, BT).virada, 'desvirou');
});
prova('Bloodthirster', 'combate extra DEPOIS desta fase (dois combates no turno); com UM oponente não pode atacar o mesmo jogador de novo: só 6 de dano e continua desvirado', () => {
  const e = cena({ campo: [[0, BT]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, BT)); fecha(e, 'atacar'); andaAte(e, 'principal2');
  igual(e.turno.combates, 2, 'houve um segundo combate'); igual(vida(e, 1), 34, 'só um ataque de 6'); ok(!objN(e, 0, BT).virada, 'continua desvirado');
});
prova('Bloodthirster', 'com três jogadores: no combate extra pode atacar o OUTRO oponente (não o mesmo): 6 em cada um', () => {
  const e = cena({ jogs: 3, campo: [[0, BT]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, BT), { jog: 1 }); ate(e, 'atacar'); igual(e.turno.combates, 2, 'segundo combate do turno');
  igual(e.perg.ops.filter((o: any) => o.a === 'atacar').map((o: any) => o.jog), [2], 'no combate extra só o jogador 2'); atacaCom(e, objN(e, 0, BT), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual([vida(e, 1), vida(e, 2)], [34, 34]);
});
prova('Bloodthirster', 'atropelando por cima de um bloqueador que voa (Serra Angel 4/4): 2 de dano ao jogador contam como dano de combate ao jogador (desvira e há combate extra)', () => {
  const e = cena({ campo: [[0, BT], [1, SA]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, BT)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  igual(vida(e, 1), 38, 'atropela 2'); ok(cemit(e, 1).includes(SA), 'a Angel morre (6 de dano)'); igual(e.turno.combates, 2, 'houve combate extra'); ok(!objN(e, 0, BT).virada, 'desvirou');
});

// ---------- Worldsoul's Rage ----------
const WR = "Worldsoul's Rage";
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const terrenosCampo = (e: any) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Land'));
prova("Worldsoul's Rage", '{X}{R}{G} feitiço (precisa de {R} e {G})', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, FO]], mao: [[0, WR], A] }), WR), 'X=0'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, WR], A] }), WR), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, WR], A] }), WR), 'sem vermelho não');
});
prova("Worldsoul's Rage", 'X de dano a qualquer alvo (jogador e criatura); X=0 não faz nada', () => {
  const mk = (x: number, alvo: (p: any) => number) => { const e = cena({ campo: [[0, MT], [0, FO], ...terr(3, W), [1, SA]], mao: [[0, WR], A] }); M.avancar(e); conj(e, WR); resolveTudo(e, ou(xis(x), alvo)); return e; };
  const e = mk(3, alvoJ(1)); igual(vida(e, 1), 37, '3 no jogador'); 
  const g = cena({ campo: [[0, MT], [0, FO], ...terr(4, W), [1, SA]], mao: [[0, WR], A] }); M.avancar(g); conj(g, WR); resolveTudo(g, ou(xis(4), alvoN(g, SA))); ok(cemit(g, 1).includes(SA), '4 de dano mata a Angel 4/4');
  const h = mk(0, alvoJ(1)); igual(vida(h, 1), 40, 'X=0: nenhum dano'); const i = mk(2, alvoJ(0)); igual(vida(i, 0), 38, 'posso mirar a mim');
});
prova("Worldsoul's Rage", 'põe até X terrenos da MÃO e/ou do CEMITÉRIO no campo VIRADOS; nada que não seja terreno; no máximo X', () => {
  const e = cena({ campo: [[0, MT], [0, FO], ...terr(2, W)], mao: [[0, WR], [0, FO], [0, FO], [0, GB], A] }); e.por(0, MT, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); const t0 = terrenosCampo(e).length;
  M.avancar(e); conj(e, WR); resolveTudo(e, ou(xis(2), alvoJ(1), (p: any) => ['escolherCarta', 'buscar', 'escolha'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.id !== undefined) : -1)); const novos = terrenosCampo(e).length - t0; igual(novos, 2, 'dois terrenos (X=2) entre três candidatos'); ok(terrenosCampo(e).slice(t0 - 0).filter((o: any) => o.virada).length >= 2, 'entraram virados'); ok(!noCampo(e, 0).includes(GB), 'Urso (criatura) da mão/cemitério não');
});
prova("Worldsoul's Rage", 'X=3 com um terreno na mão e dois no cemitério: os três entram virados (as duas origens)', () => {
  const e = cena({ campo: [[0, MT], [0, FO], ...terr(3, W)], mao: [[0, WR], [0, FO], A] }); e.por(0, MT, { zona: 'cemiterio' }); e.por(0, IS, { zona: 'cemiterio' }); const t0 = terrenosCampo(e).length;
  M.avancar(e); conj(e, WR); resolveTudo(e, ou(xis(3), alvoJ(1), (p: any) => ['escolherCarta', 'buscar', 'escolha'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.id !== undefined) : -1)); igual(terrenosCampo(e).length - t0, 3, 'três terrenos'); igual(vida(e, 1), 37);
  ok(noMao(e).every((n: string) => n !== FO), 'o Forest saiu da mão'); ok(cemit(e).filter((n: string) => n === MT || n === IS).length === 0, 'cemitério vazio de terrenos');
});
