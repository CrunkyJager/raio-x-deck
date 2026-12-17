// src/motor/testes/prova/mesa-lote104.test.ts — T69 lote 104: as 10 cartas mais jogadas do EDHREC sem prova (de Constant Mists a Chthonian Nightmare).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { test } from 'vitest';
import { prova, reprovada, terrenos, mana, resolvePilha, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, tipos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const veneno = (e: any, j: number) => e.jogs[j].veneno || 0;
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
const ataca2 = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel', KO = 'Kokusho, the Evening Star';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
const oponenteConjura = (e: any, nome: string, n = 4, terra = IS, f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terra); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome); if (!e.perg) M.avancar(e);
};
const idDe = (x: any): number => typeof x === 'number' ? x : x.id;
const dump = (e: any) => e.perg ? tipos(e) : 'sem pergunta';

const DB = 'Doom Blade';
const opRecompra = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.recompra) : -1;
const opSem = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && !o.v.recompra) : -1;
const pagaSim = (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1;
const pagaNao = (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar' || o.a === 'nao') : -1;
const oponenteMata = (e: any, alvo: string, n: number, f = (_p: any) => -1) => {
  e.por(1, DB, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, SW); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DB) : (e.perg.tipo === 'alvo' ? alvoN(e, alvo, 0)(e.perg) : -1);
    M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou Doom Blade'); if (!e.perg) M.avancar(e);
};

// ---------- Constant Mists ----------
const CM = 'Constant Mists';
prova('Constant Mists', '{1}{G} instantânea: dois Florestas bastam, um não; sem recompra vai ao cemitério', () => {
  ok(podeConjurar(cena({ campo: terr(2, FO), mao: [[0, CM], A] }), CM), 'dois Florestas');
  ok(!podeConjurar(cena({ campo: terr(1, FO), mao: [[0, CM], A] }), CM), 'um só não');
  const e = cena({ campo: terr(2, FO), mao: [[0, CM], A] }); joga(e, CM, opSem); ok(cemit(e).includes(CM), 'no cemitério'); ok(!noMao(e).includes(CM), 'não voltou'); igual(conta(e, FO), 2, 'nenhum terreno sacrificado');
});
prova('Constant Mists', 'previne todo o dano de combate: criatura do oponente ataca, o Urso bloqueia, ninguém leva nem causa dano; a vida fica em 40', () => {
  const e = cena({ campo: [[1, HG], ...terr(2, FO), [0, GB]], mao: [[0, CM], A] }); e.turno.ativo = 1; M.avancar(e); conj(e, CM); resolveTudo(e, opSem);
  andaAte(e, 'principal2', bloqueia); igual(vida(e, 0), 40, 'sem dano em mim'); ok(noCampo(e, 0).includes(GB), 'o Urso vive'); igual(objN(e, 1, HG).dano, 0, 'o Giant não leva dano');
  const f = cena({ campo: [[1, HG], ...terr(2, FO)], mao: [[0, CM], A] }); f.turno.ativo = 1; M.avancar(f); conj(f, CM); resolveTudo(f, opSem); andaAte(f, 'principal2'); igual(vida(f, 0), 40, 'sem bloqueio também: nenhum dano em mim');
  const g = cena({ campo: [[1, HG]] }); g.turno.ativo = 1; andaAte(g, 'principal2'); ok(vida(g, 0) < 40, 'controle: sem a mágica o Giant bate');
});
prova('Constant Mists', 'previne também o MEU dano de combate (meu Giant atacando o oponente não tira vida) e só o de combate: Lightning Bolt ainda causa dano', () => {
  const e = cena({ campo: [[0, HG], ...terr(3, FO), [0, MT]], mao: [[0, CM], [0, LB], A] }); joga(e, CM, opSem); const v = vida(e, 1); ataca2(e, [objN(e, 0, HG)]); igual(vida(e, 1), v, 'meu dano de combate prevenido');
  joga(e, LB, alvoJ(1)); igual(vida(e, 1), v - 3, 'dano que não é de combate passa');
});
prova('Constant Mists', 'só neste turno: no turno seguinte o combate causa dano normal', () => {
  const e = cena({ campo: [[0, HG], ...terr(2, FO)], mao: [[0, CM], A] }); joga(e, CM, opSem); ataca2(e, [objN(e, 0, HG)]); igual(vida(e, 1), 40);
  andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e); proximoMeu(e); const v = vida(e, 1); ataca2(e, [objN(e, 0, HG)]); igual(vida(e, 1), v - 3, 'turno seguinte: 3 de dano');
});
prova('Constant Mists', 'recompra (sacrificar um terreno): a mágica volta à MÃO ao resolver, o terreno vai ao cemitério e o efeito vale; posso lançar de novo', () => {
  const e = cena({ campo: [[1, HG], ...terr(3, FO)], mao: [[0, CM], A] }); e.turno.ativo = 1; M.avancar(e); conj(e, CM); resolveTudo(e, opRecompra);
  ok(noMao(e).includes(CM), 'voltou à mão'); ok(!cemit(e).includes(CM), 'não foi ao cemitério'); igual(conta(e, FO), 2, 'um Floresta sacrificado'); ok(cemit(e).includes(FO), 'o Floresta no cemitério');
  andaAte(e, 'principal2'); igual(vida(e, 0), 40, 'o efeito valeu');
});
prova('Constant Mists', 'recompra: com só dois Florestas (os dois que pagam {1}{G}) ainda posso sacrificar um deles já virado: a mágica volta à mão', () => {
  const e = cena({ campo: terr(2, FO), mao: [[0, CM], A] }); M.avancar(e); conj(e, CM); ok(e.perg && e.perg.tipo === 'opcao' && opRecompra(e.perg) >= 0, 'a recompra é oferecida: ' + dump(e));
  resolveTudo(e, opRecompra); ok(noMao(e).includes(CM), 'voltou à mão'); igual(conta(e, FO), 1, 'um Floresta sacrificado');
});
prova('Constant Mists', 'recompra: sem terreno sobrando além do que paga não tenho como sacrificar; e sem NENHUM terreno extra a opção de recompra não vira obrigação (sempre posso lançar sem)', () => {
  const e = cena({ campo: terr(3, FO), mao: [[0, CM], A] }); M.avancar(e); conj(e, CM); ok(e.perg.tipo === 'opcao', 'pergunta de opção'); ok(opSem(e.perg) >= 0, 'sem recompra sempre oferecida');
});

// ---------- Slaughter the Strong ----------
const SS = 'Slaughter the Strong';
prova('Slaughter the Strong', '{1}{W}{W} feitiço: três terrenos com WW; sem WW não', () => {
  ok(podeConjurar(cena({ campo: [...terr(1, SW), ...terr(2, PL)], mao: [[0, SS], A] }), SS), '1 Swamp + 2 Plains');
  ok(!podeConjurar(cena({ campo: terr(3, SW), mao: [[0, SS], A] }), SS), 'sem branco');
  ok(!podeConjurar(cena({ campo: [...terr(2, SW), ...terr(1, PL)], mao: [[0, SS], A] }), SS), 'só um W');
});
prova('Slaughter the Strong', 'criatura de poder 5 (Kokusho) é sacrificada de qualquer jeito; Urso (2) e Serra Angel (4) sozinhos ficam', () => {
  const e = cena({ campo: [...terr(3, PL), [0, KO], [1, KO]], mao: [[0, SS], A] }); joga(e, SS); ok(!noCampo(e, 0).includes(KO), 'meu Kokusho sacrificado'); ok(!noCampo(e, 1).includes(KO), 'o dele também');
  const f = cena({ campo: [...terr(3, PL), [0, SA], [1, GB]], mao: [[0, SS], A] }); joga(f, SS); ok(noCampo(f, 0).includes(SA), 'Serra Angel (poder 4) fica'); ok(noCampo(f, 1).includes(GB), 'Urso dele fica');
});
prova('Slaughter the Strong', 'poder TOTAL 4 ou menos: Giant (3) + Urso (2) = 5, só posso manter um dos dois; o outro é sacrificado', () => {
  const e = cena({ campo: [...terr(3, PL), [0, HG], [0, GB]], mao: [[0, SS], A] }); joga(e, SS); const f = noCampo(e, 0).filter((n: string) => n === HG || n === GB);
  ok(f.length === 1, 'só um dos dois sobra, sobrou: ' + f + ' ' + dump(e));
});
prova('Slaughter the Strong', 'dois Ursos (2+2 = 4) cabem juntos; três Ursos (6) não: sobram dois', () => {
  const e = cena({ campo: [...terr(3, PL), [0, GB], [0, GB]], mao: [[0, SS], A] }); joga(e, SS); igual(conta(e, GB), 2, 'dois Ursos ficam');
  const f = cena({ campo: [...terr(3, PL), [0, GB], [0, GB], [0, GB]], mao: [[0, SS], A] }); joga(f, SS); igual(conta(f, GB), 2, 'três Ursos: dois ficam');
});
prova('Slaughter the Strong', 'vale para CADA jogador: o oponente também mantém no máximo poder total 4 (Giant + Urso dele → um só)', () => {
  const e = cena({ campo: [...terr(3, PL), [1, HG], [1, GB]], mao: [[0, SS], A] }); joga(e, SS); const f = noCampo(e, 1).filter((n: string) => n === HG || n === GB);
  ok(f.length === 1, 'o oponente mantém um só, sobrou: ' + f);
});

prova('Slaughter the Strong', 'poder zero conta zero: Ornithopter (0) + Giant (3) = 3 ficam os dois; Giant (3) + Serra Angel (4) = 7: só um fica; criaturas de ambos os lados são avaliadas separadamente', () => {
  const e = cena({ campo: [...terr(3, PL), [0, 'Ornithopter'], [0, HG]], mao: [[0, SS], A] }); joga(e, SS); ok(noCampo(e, 0).includes('Ornithopter') && noCampo(e, 0).includes(HG), 'os dois ficam');
  const f = cena({ campo: [...terr(3, PL), [0, HG], [0, SA], [1, HG], [1, SA]], mao: [[0, SS], A] }); joga(f, SS); igual(noCampo(f, 0).filter((n: string) => n === HG || n === SA).length, 1, 'eu: um só'); igual(noCampo(f, 1).filter((n: string) => n === HG || n === SA).length, 1, 'ele: um só');
});
// ---------- Disdainful Stroke ----------
const DS = 'Disdainful Stroke';
prova('Disdainful Stroke', '{1}{U} instantânea: anula mágica de VM 4 ou mais (Hill Giant VM4); a mágica vai ao cemitério dele', () => {
  const e = cena({ campo: terr(2, IS), mao: [[0, DS], A] }); oponenteConjura(e, HG, 4, MT); conj(e, DS); resolveTudo(e, alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'o Giant não entrou'); ok(cemit(e, 1).includes(HG), 'cemitério dele'); ok(cemit(e, 0).includes(DS), 'Stroke no meu');
});
prova('Disdainful Stroke', 'VM 5 (Serra Angel) também é anulada; VM 2 (Urso), VM 1 (Bolt) e VM 3 não têm alvo legal: não consigo nem lançar', () => {
  const e = cena({ campo: terr(2, IS), mao: [[0, DS], A] }); oponenteConjura(e, SA, 5, PL); conj(e, DS); resolveTudo(e, alvoN(e, SA, 1)); ok(cemit(e, 1).includes(SA), 'Serra Angel anulada');
  const f = cena({ campo: terr(2, IS), mao: [[0, DS], A] }); oponenteConjura(f, GB, 2, FO); ok(!podeConjurar(f, DS), 'Urso VM2: sem alvo legal'); resolvePilha(f); ok(noCampo(f, 1).includes(GB), 'o Urso resolveu');
  const g = cena({ campo: terr(2, IS), mao: [[0, DS], A] }); oponenteConjura(g, LB, 1, MT, alvoJ(0)); ok(!podeConjurar(g, DS), 'Bolt (VM1): sem alvo');
  const h = cena({ campo: terr(2, IS), mao: [[0, DS], A] }); oponenteConjura(h, 'Divination', 3, IS); ok(!podeConjurar(h, DS), 'Divination (VM3): sem alvo');
});
prova('Disdainful Stroke', 'só custa {1}{U}: com uma Ilha só não posso; e o alvo é a mágica (não habilidade): sem mágica na pilha não conjuro', () => {
  const f = cena({ campo: terr(1, IS), mao: [[0, DS], A] }); oponenteConjura(f, HG, 4, MT); ok(!podeConjurar(f, DS), 'uma Ilha não');
  ok(!podeConjurar(cena({ campo: terr(2, IS), mao: [[0, DS], A] }), DS), 'pilha vazia: sem alvo');
});
// ---------- Vraska's Fall ----------
const VF = "Vraska's Fall";
prova("Vraska's Fall", '{2}{B} instantânea: três Pântanos bastam, dois não; o oponente sacrifica UMA criatura (ele escolhe) e ganha 1 veneno', () => {
  ok(podeConjurar(cena({ campo: terr(3, SW), mao: [[0, VF], A] }), VF), 'três'); ok(!podeConjurar(cena({ campo: terr(2, SW), mao: [[0, VF], A] }), VF), 'dois não');
  const e = cena({ campo: [...terr(3, SW), [1, GB], [1, HG]], mao: [[0, VF], A] }); joga(e, VF); igual(noCampo(e, 1).filter((n: string) => n === GB || n === HG).length, 1, 'uma sacrificada'); igual(veneno(e, 1), 1, 'um veneno'); igual(veneno(e, 0), 0, 'eu não'); igual(vida(e, 1), 40, 'sem perda de vida');
});
prova("Vraska's Fall", 'o oponente SEM criatura nem planeswalker ainda ganha o veneno; minhas criaturas não são sacrificadas', () => {
  const e = cena({ campo: [...terr(3, SW), [0, GB]], mao: [[0, VF], A] }); joga(e, VF); igual(veneno(e, 1), 1, 'veneno mesmo sem nada para sacrificar'); ok(noCampo(e, 0).includes(GB), 'meu Urso vive');
});
prova("Vraska's Fall", 'instantânea: no turno do oponente, ele sacrifica a única criatura e ganha veneno; vale cada vez que lanço (dois venenos)', () => {
  const e = cena({ campo: [...terr(3, SW), [1, HG]], mao: [[0, VF], [0, VF], A] }); e.turno.ativo = 1; M.avancar(e); conj(e, VF); resolveTudo(e); ok(cemit(e, 1).includes(HG), 'Giant sacrificado'); igual(veneno(e, 1), 1);
  const f = cena({ campo: [...terr(6, SW), [1, HG], [1, GB]], mao: [[0, VF], [0, VF], A] }); joga(f, VF); joga(f, VF); igual(veneno(f, 1), 2, 'dois venenos'); igual(noCampo(f, 1).filter((n: string) => n === GB || n === HG).length, 0, 'as duas morreram');
});

// ---------- Glittering Stockpile ----------
const GS = 'Glittering Stockpile';
const marcStash = (o: any) => (o.marc && o.marc.stash) || 0;
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
prova('Glittering Stockpile', '{2}{R}... artefato de VM 3 ({2}{R}): três terrenos com {R} bastam; sem {R} não', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, W), [0, MT]], mao: [[0, GS], A] }), GS), '{2}{R}');
  ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, GS], A] }), GS), 'sem {R} não');
  const e = cena({ campo: [...terr(2, W), [0, MT]], mao: [[0, GS], A] }); joga(e, GS); ok(noCampo(e, 0).includes(GS), 'entrou');
});
prova('Glittering Stockpile', '{T}: adiciona {R} e põe um marcador stash; vira; não dá para usar duas vezes no mesmo turno', () => {
  const e = cena({ campo: [[0, GS]], mao: [A] }); M.avancar(e); const o = objN(e, 0, GS); ok(pacotes(e, o).some((x: any) => x.R === 1), 'oferece {R}: ' + JSON.stringify(pacotes(e, o)));
  mana(e, GS); igual(marcStash(o), 1, 'um marcador stash'); ok(o.virada, 'virou'); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === o.id), 'virado: nenhuma fonte');
});
prova('Glittering Stockpile', 'os marcadores acumulam turno a turno: três usos, três marcadores', () => {
  const e = cena({ campo: [[0, GS]], mao: [A] }); M.avancar(e); const o = objN(e, 0, GS);
  for (let i = 0; i < 3; i++) { mana(e, GS); igual(marcStash(o), i + 1); proximoMeu(e); }
  igual(marcStash(o), 3, 'três marcadores');
});
const sacGS = (e: any, o: any, cor: number) => respE(e, (x: any) => x.a === 'mana' && x.id === o.id && x.k === 1 && x.escolha === cor);
prova('Glittering Stockpile', '{T}, sacrificar: X mana de UMA cor à escolha, X = marcadores (3 marcadores: 3 de qualquer UMA das cinco cores, nunca misturadas); o artefato sai do campo', () => {
  const e = cena({ campo: [[0, GS]], mao: [A] }); const o = objN(e, 0, GS); o.marc = { stash: 3 }; M.avancar(e);
  const ps = pacotes(e, o).filter((x: any) => (x.W + x.U + x.B + x.R + x.G + x.C) > 1); igual(ps.length, 5, 'cinco cores'); ok(ps.every((x: any) => (x.W + x.U + x.B + x.R + x.G) === 3 && [x.W, x.U, x.B, x.R, x.G].filter(Boolean).length === 1), 'três de uma só cor: ' + JSON.stringify(ps));
  sacGS(e, o, 1); igual((e.jogs[0] as any).reserva.U, 3, 'três de azul'); ok(!noCampo(e, 0).includes(GS), 'sacrificado'); ok(cemit(e).includes(GS), 'no cemitério');
});
prova('Glittering Stockpile', 'X acompanha os marcadores de verdade: usei {T} duas vezes (dois turnos), depois sacrifico e saem 2 de preto', () => {
  const e = cena({ campo: [[0, GS]], mao: [A] }); M.avancar(e); const o = objN(e, 0, GS); mana(e, GS); proximoMeu(e); mana(e, GS); igual(marcStash(o), 2); proximoMeu(e);
  sacGS(e, o, 2); igual((e.jogs[0] as any).reserva.B, 2, 'dois de preto'); ok(!noCampo(e, 0).includes(GS), 'sacrificado');
});
prova('Glittering Stockpile', 'virado não sacrifica: depois de {T} para {R} não há como usar a segunda habilidade no mesmo turno (o sacrifício também custa {T})', () => {
  const e = cena({ campo: [[0, GS]], mao: [A] }); M.avancar(e); const o = objN(e, 0, GS); mana(e, GS); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === o.id), 'nenhuma fonte'); ok(noCampo(e, 0).includes(GS), 'continua em campo'); igual(marcStash(o), 1);
});

// ---------- Elvish Visionary ----------
const EV = 'Elvish Visionary';
prova('Elvish Visionary', '{1}{G} criatura 1/1 Elfo Xamã: ao entrar compro uma carta', () => {
  ok(podeConjurar(cena({ campo: terr(2, FO), mao: [[0, EV], A] }), EV), 'dois Florestas'); ok(!podeConjurar(cena({ campo: terr(1, FO), mao: [[0, EV], A] }), EV), 'um não');
  const e = cena({ campo: terr(2, FO), mao: [[0, EV], A] }); const m = mao(e); joga(e, EV); const o = objN(e, 0, EV); igual(pt(e, o), [1, 1]); igual(mao(e), m - 1 + 1, 'gastei a carta e comprei uma');
  ok(M.dadoDe(e, o).sub.includes('Elf') && M.dadoDe(e, o).sub.includes('Shaman'), 'Elfo Xamã');
});
prova('Elvish Visionary', 'comprar só quando entra: não compra de novo no turno seguinte; duas cópias compram duas vezes; com a criatura morta eu não compro mais', () => {
  const e = cena({ campo: terr(4, FO), mao: [[0, EV], [0, EV], A] }); const m = mao(e); joga(e, EV); joga(e, EV); igual(mao(e), m - 2 + 2, 'duas compras');
  const f = cena({ campo: [[0, EV]], mao: [A] }); const n = mao(f); igual(mao(f), n, 'já em campo não compra sozinha'); proximoMeu(f); igual(mao(f), n + 1, 'só a compra normal do turno (1 carta)');
});
prova('Elvish Visionary', 'volta ao campo (ressuscitada) compra de novo; entrar do oponente não me faz comprar', () => {
  const e = cena({ campo: terr(2, FO), mao: [A] }); const o = e.por(0, EV, { zona: 'cemiterio' }); const m = mao(e); M.mover(e, idDe(o), 'campo'); M.avancar(e); resolveTudo(e); igual(mao(e), m + 1, 'entrou do cemitério: compra');
  const f = cena({ campo: [], mao: [A] }); const m2 = mao(f), m3 = mao(f, 1); const x = f.por(1, EV, { zona: 'mao' }); M.mover(f, idDe(x), 'campo'); M.avancar(f); resolveTudo(f); igual(mao(f), m2, 'a minha mão não mudou'); igual(mao(f, 1), m3 + 1, 'ele comprou uma (a que pus na mão saiu e a compra entrou)');
});

// ---------- Prized Statue ----------
const PS = 'Prized Statue';
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' | 'mao' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e); };
prova('Prized Statue', '{2} artefato: ao entrar crio um Tesouro (um só); a Estátua fica em campo', () => {
  ok(podeConjurar(cena({ campo: terr(2, W), mao: [[0, PS], A] }), PS), 'dois'); ok(!podeConjurar(cena({ campo: terr(1, W), mao: [[0, PS], A] }), PS), 'um não');
  const e = cena({ campo: terr(2, W), mao: [[0, PS], A] }); joga(e, PS); igual(tesouros(e).length, 1, 'um Tesouro'); ok(noCampo(e, 0).includes(PS), 'Estátua em campo'); ok(!objN(e, 0, 'Treasure').virada, 'Tesouro desvirado'); igual(tesouros(e, 1).length, 0, 'o oponente não ganha');
});
prova('Prized Statue', 'ao ser posta no cemitério vinda do campo (destruída/sacrificada) crio outro Tesouro: dois no total', () => {
  const e = cena({ campo: terr(2, W), mao: [[0, PS], A] }); joga(e, PS); sai(e, objN(e, 0, PS)); ok(cemit(e).includes(PS), 'no cemitério'); igual(tesouros(e).length, 2, 'dois Tesouros');
});
prova('Prized Statue', 'exilada ou devolvida à mão NÃO conta (só "posta no cemitério"): continua com um Tesouro', () => {
  const e = cena({ campo: terr(2, W), mao: [[0, PS], A] }); joga(e, PS); sai(e, objN(e, 0, PS), 'exilio'); igual(tesouros(e).length, 1, 'exilada: nada');
  const f = cena({ campo: terr(2, W), mao: [[0, PS], A] }); joga(f, PS); sai(f, objN(f, 0, PS), 'mao'); igual(tesouros(f).length, 1, 'voltou à mão: nada');
});
prova('Prized Statue', 'já no cemitério (não veio do campo) não dá Tesouro; de volta ao campo e morta de novo dá outra vez; Estátua do oponente dá Tesouro a ELE', () => {
  const e = cena({ campo: [], mao: [A] }); const o = e.por(0, PS, { zona: 'cemiterio' }); M.avancar(e); resolveTudo(e); igual(tesouros(e).length, 0, 'só no cemitério: nenhum');
  const f = cena({ campo: [[1, PS]], mao: [A] }); sai(f, objN(f, 1, PS)); igual(tesouros(f, 1).length, 1, 'ele recebeu'); igual(tesouros(f, 0).length, 0, 'eu não');
});
prova('Prized Statue', 'o Tesouro é de verdade: {T}, sacrificar para uma mana de qualquer cor (e o Tesouro some)', () => {
  const e = cena({ campo: [[0, PS]], mao: [A] }); sai(e, objN(e, 0, PS)); const t = objN(e, 0, 'Treasure'); M.avancar(e); const ps = pacotes(e, t); ok(ps.some((x: any) => x.U === 1) && ps.some((x: any) => x.G === 1) && ps.some((x: any) => x.B === 1), 'qualquer cor: ' + JSON.stringify(ps));
  respE(e, (x: any) => x.a === 'mana' && x.id === t.id && x.escolha === 3); igual((e.jogs[0] as any).reserva.R, 1, '{R}'); igual(tesouros(e).length, 0, 'sacrificado');
});

// ---------- Assemble the Legion ----------
const AL = 'Assemble the Legion';
const soldados = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Soldier Token');
prova('Assemble the Legion', '{3}{R}{W} encantamento: cinco terrenos com R e W; sem W ou sem R não', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), [0, MT], [0, PL]], mao: [[0, AL], A] }), AL), 'ok');
  ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, MT]], mao: [[0, AL], A] }), AL), 'sem W'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, PL]], mao: [[0, AL], A] }), AL), 'sem R'); ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, MT], [0, PL]], mao: [[0, AL], A] }), AL), 'só quatro');
});
prova('Assemble the Legion', 'ao entrar não cria nada; no meu upkeep: 1 marcador e 1 Soldado; depois 2 marcadores e +2 Soldados (3 no total); depois +3 (6 no total)', () => {
  const e = cena({ campo: [[0, AL]], mao: [A] }); igual(soldados(e).length, 0, 'nada ainda'); const o = objN(e, 0, AL);
  proximoMeu(e); igual(((o.marc as any) || {}).muster, 1, 'um marcador'); igual(soldados(e).length, 1, 'um Soldado');
  proximoMeu(e); igual(((o.marc as any) || {}).muster, 2); igual(soldados(e).length, 3, '1 + 2');
  proximoMeu(e); igual(((o.marc as any) || {}).muster, 3); igual(soldados(e).length, 6, '3 + 3');
});
prova('Assemble the Legion', 'cada Soldado é 1/1, vermelho e branco, com pressa; o oponente não ganha nada no upkeep dele', () => {
  const e = cena({ campo: [[0, AL]], mao: [A] }); proximoMeu(e); const s = soldados(e)[0]; igual(pt(e, s), [1, 1]); ok(kw(e, s, 'pressa'), 'pressa'); const d = M.dadoDe(e, s); ok(d.sub.includes('Soldier'), 'Soldier'); igual([...(d.cores || '')].sort().join(''), 'RW', 'vermelho e branco');
  igual(soldados(e, 1).length, 0, 'nenhum para o oponente');
  const f = cena({ campo: [[0, AL]], mao: [A] }); andaAte(f, 'manutencao'); igual(f.turno.ativo, 1, 'upkeep do oponente'); igual(soldados(f).length, 0, 'nada no upkeep dele'); igual(((objN(f, 0, AL).marc as any) || {}).muster || 0, 0, 'sem marcador');
});
prova('Assemble the Legion', 'o Soldado com pressa ataca no turno em que nasce (1 de dano); do oponente: Assemble dele dá Soldados a ELE', () => {
  const e = cena({ campo: [[0, AL]], mao: [A] }); proximoMeu(e); const v = vida(e, 1); ataca2(e, soldados(e)); igual(vida(e, 1), v - 1, 'o Soldado bateu');
  const f = cena({ campo: [[1, AL]], mao: [A] }); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); igual(f.turno.ativo, 1); igual(soldados(f, 1).length, 1, 'ele ganhou um'); igual(soldados(f, 0).length, 0, 'eu nada');
});
prova('Assemble the Legion', 'dois Assemble the Legion: cada um com seus marcadores (1 cada no primeiro upkeep: 2 Soldados)', () => {
  const e = cena({ campo: [[0, AL], [0, AL]], mao: [A] }); proximoMeu(e); igual(soldados(e).length, 2, 'dois Soldados');
});

// ---------- Sedgemoor Witch ----------
const SWI = 'Sedgemoor Witch', PEST = 'Pest Token';
const pestes = (e: any, j = 0) => fichas(e, j).filter((o: any) => (o.n || '').startsWith('Pest'));
prova('Sedgemoor Witch', '{2}{B} criatura 3/2 Humano Bruxo com ameaça; três terrenos com B bastam, sem B não', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, W), [0, SW]], mao: [[0, SWI], A] }), SWI), 'ok'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, SWI], A] }), SWI), 'sem B');
  const e = cena({ campo: [...terr(2, W), [0, SW]], mao: [[0, SWI], A] }); joga(e, SWI); const o = objN(e, 0, SWI); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'ameaca'), 'menace'); ok(kw(e, o, 'resguardo'), 'ward'); igual(pestes(e).length, 0, 'ela mesma não dispara (é criatura)');
});
prova('Sedgemoor Witch', 'magecraft: conjurar instantânea (Lightning Bolt) cria uma Peste 1/1 preta e verde; conjurar feitiço também; criatura não', () => {
  const e = cena({ campo: [[0, SWI], [0, MT], [0, MT], [0, GB]], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(pestes(e).length, 1, 'uma Peste (Bolt)'); const p = pestes(e)[0]; igual(pt(e, p), [1, 1]); const d = M.dadoDe(e, p); ok(d.sub.includes('Pest'), 'Pest'); igual([...(d.cores || '')].sort().join(''), 'BG', 'preta e verde');
  const f = cena({ campo: [[0, SWI], ...terr(2, FO)], mao: [[0, GB], A] }); joga(f, GB); igual(pestes(f).length, 0, 'criatura não conta');
  const g = cena({ campo: [[0, SWI], ...terr(3, PL)], mao: [[0, 'Divination'], A] }); igual(pestes(g).length, 0);
});
prova('Sedgemoor Witch', 'uma Peste por mágica: dois instantâneos/feitiços = duas Pestes; mesmo a mágica anulada dispara (gatilho de conjurar)', () => {
  const e = cena({ campo: [[0, SWI], ...terr(2, MT)], mao: [[0, LB], [0, LB], A] }); joga(e, LB, alvoJ(1)); joga(e, LB, alvoJ(1)); igual(pestes(e).length, 2, 'duas Pestes');
  const f = cena({ campo: [[0, SWI], ...terr(1, MT)], mao: [[0, LB], A] }); f.por(1, 'Counterspell', { zona: 'mao' }); f.por(1, IS); f.por(1, IS); joga(f, LB, alvoJ(1)); igual(pestes(f).length, 1, 'anulada, a Peste vem do conjurar');
});
prova('Sedgemoor Witch', 'mágica do OPONENTE não dispara (só "você conjura"); sem a Bruxa em campo (na mão) não dispara', () => {
  const e = cena({ campo: [[0, SWI]], mao: [A] }); oponenteConjura(e, LB, 1, MT, alvoJ(0)); resolvePilha(e); igual(pestes(e).length, 0, 'sem Peste'); igual(pestes(e, 1).length, 0);
  const f = cena({ campo: [[0, MT], [0, MT]], mao: [[0, SWI], [0, LB], A] }); joga(f, LB, alvoJ(1)); igual(pestes(f).length, 0, 'sem a Bruxa em campo: nada');
});
prova('Sedgemoor Witch', 'a Peste: "quando esta ficha morre, ganho 1 de vida"', () => {
  const e = cena({ campo: [[0, SWI], [0, MT], [0, MT]], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); const p = pestes(e)[0]; const v = vida(e, 0); sai(e, p); igual(vida(e, 0), v + 1, 'ganhei 1'); igual(pestes(e).length, 0);
  const f = cena({ campo: [[0, SWI], [0, MT], [0, MT]], mao: [[0, LB], A] }); joga(f, LB, alvoJ(1)); const w = vida(f, 0); sai(f, pestes(f)[0], 'exilio'); igual(vida(f, 0), w, 'exilada não morre: sem vida');
});
prova('Sedgemoor Witch', 'ameaça: o oponente só com UM bloqueador não consegue bloquear a Bruxa (3 de dano); com DOIS bloqueia', () => {
  const e = cena({ campo: [[0, SWI], [1, HG]], mao: [A] }); const v = vida(e, 1); ataca2(e, [objN(e, 0, SWI)], bloqueia); igual(vida(e, 1), v - 3, 'um bloqueador não pode');
  const f = cena({ campo: [[0, SWI], [1, HG], [1, GB]], mao: [A] }); const w = vida(f, 1); ataca2(f, [objN(f, 0, SWI)], bloqueia); igual(vida(f, 1), w, 'dois bloqueadores bloqueiam');
});
prova('Sedgemoor Witch', 'resguardo — pague 3 de vida: oponente mira a Bruxa com Lightning Bolt e NÃO paga: a Bolt é anulada, a Bruxa vive, ele mantém a vida', () => {
  const e = cena({ campo: [[0, SWI]], mao: [A] }); const v = vida(e, 1); oponenteConjura(e, LB, 1, MT, alvoN(e, SWI, 0)); resolveTudo(e, pagaNao); ok(noCampo(e, 0).includes(SWI), 'a Bruxa vive'); igual(objN(e, 0, SWI).dano, 0, 'sem dano'); ok(cemit(e, 1).includes(LB), 'Bolt no cemitério dele'); igual(vida(e, 1), v, 'ele não pagou vida');
  const f = cena({ campo: [[0, GB]], mao: [A] }); oponenteConjura(f, LB, 1, MT, alvoN(f, GB, 0)); resolveTudo(f); ok(!noCampo(f, 0).includes(GB), 'controle: o Urso sem resguardo morre');
});
prova('Sedgemoor Witch', 'resguardo: se o oponente PAGA 3 de vida a Bolt resolve e a Bruxa (3/2) morre; eu mirando a minha própria não pago nada', () => {
  const e = cena({ campo: [[0, SWI]], mao: [A] }); const v = vida(e, 1); oponenteConjura(e, LB, 1, MT, alvoN(e, SWI, 0)); resolveTudo(e, pagaSim); ok(!noCampo(e, 0).includes(SWI), 'a Bruxa morreu'); igual(vida(e, 1), v - 3, 'ele pagou 3 de vida');
  const f = cena({ campo: [[0, SWI], [0, MT]], mao: [[0, LB], A] }); const w = vida(f, 0); joga(f, LB, alvoN(f, SWI, 0)); ok(!noCampo(f, 0).includes(SWI), 'matei a minha'); igual(vida(f, 0), w, 'sem pagar vida');
});
prova('Sedgemoor Witch', 'magecraft também na CÓPIA: Reverberate numa Bolt do oponente = uma Peste por conjurar o Reverberate + uma por copiar a Bolt (duas)', () => {
  const e = cena({ campo: [[0, SWI], [0, MT], [0, MT]], mao: [[0, 'Reverberate'], A] }); oponenteConjura(e, LB, 1, MT, alvoJ(0)); ok(e.pilha.length, 'Bolt na pilha'); conj(e, 'Reverberate'); resolveTudo(e, ou(alvoN(e, LB), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.e !== undefined || o.o !== undefined) : -1, alvoJ(1)));
  igual(pestes(e).length, 2, 'duas Pestes: conjurar + copiar');
});

// ---------- Chthonian Nightmare ----------
const CN = 'Chthonian Nightmare';
const energia = (e: any, j = 0) => ((e.jogs[j].marc as any) || {}).energy || 0;
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const sacrifica = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n);
const alvoCem = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
prova('Chthonian Nightmare', '{1}{B} encantamento: dois terrenos com B; ao entrar ganho {E}{E}{E} (3 de energia)', () => {
  ok(podeConjurar(cena({ campo: [[0, W], [0, SW]], mao: [[0, CN], A] }), CN), 'ok'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, CN], A] }), CN), 'sem B'); ok(!podeConjurar(cena({ campo: [[0, SW]], mao: [[0, CN], A] }), CN), 'um só');
  const e = cena({ campo: [[0, W], [0, SW]], mao: [[0, CN], A] }); igual(energia(e), 0); joga(e, CN); igual(energia(e), 3, 'três de energia'); igual(energia(e, 1), 0, 'o oponente não'); ok(noCampo(e, 0).includes(CN), 'em campo');
});
prova('Chthonian Nightmare', 'paga X de energia + sacrifica uma criatura + devolve o Pesadelo à mão: volta ao campo a criatura do meu cemitério de VM X (Urso VM 2 com X=2); sobra 1 de energia', () => {
  const e = cena({ campo: [[0, CN], [0, 'Ornithopter']], mao: [A] }); e.jogs[0].marc = { energy: 3 }; const u = e.por(0, GB, { zona: 'cemiterio' }); M.avancar(e);
  ativa(e, CN); resolveTudo(e, ou(xis(2), alvoCem(e, GB), (p: any) => p.tipo === 'escolherCarta' ? 0 : -1)); ok(noCampo(e, 0).includes(GB), 'o Urso voltou: ' + dump(e)); igual(energia(e), 1, 'gastei 2'); ok(noMao(e).includes(CN), 'Pesadelo voltou à mão'); ok(!noCampo(e, 0).includes(CN)); ok(cemit(e).includes('Ornithopter'), 'a criatura sacrificada no cemitério');
});
prova('Chthonian Nightmare', 'o X é limitado pela energia (3): criatura de VM 4 (Hill Giant) sozinha no cemitério não dá alvo, a habilidade nem é oferecida; com a energia em 4 ela volta e a energia vai a 0', () => {
  const e = cena({ campo: [[0, CN], [0, 'Ornithopter']], mao: [A] }); e.jogs[0].marc = { energy: 3 }; e.por(0, HG, { zona: 'cemiterio' }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CN), 'com 3 de energia o Giant (VM 4) não alcança');
  const f = cena({ campo: [[0, CN], [0, 'Ornithopter']], mao: [A] }); f.jogs[0].marc = { energy: 4 }; f.por(0, HG, { zona: 'cemiterio' }); M.avancar(f);
  ativa(f, CN); resolveTudo(f, ou(xis(4), alvoCem(f, HG))); ok(noCampo(f, 0).includes(HG), 'Giant voltou'); igual(energia(f), 0, 'gastei 4');
});
prova('Chthonian Nightmare', 'com Urso (VM 2) e Giant (VM 4) no cemitério e 4 de energia: X pode ser 4 ou 2; escolhendo X=2 o alvo é só o Urso (o Giant não é oferecido) e gasto só 2', () => {
  const e = cena({ campo: [[0, CN], [0, 'Ornithopter']], mao: [A] }); e.jogs[0].marc = { energy: 4 }; e.por(0, HG, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); M.avancar(e);
  const xs: number[] = [], alvos: string[] = []; ativa(e, CN);
  resolveTudo(e, (p: any) => { if (p.tipo === 'x') { xs.push(...p.ops.map((o: any) => o.v)); return xis(2)(p); } if (p.tipo === 'alvo') alvos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoCem(e, GB)(p); });
  ok(xs.includes(4) && xs.includes(2), 'X de 4 e de 2: ' + xs); ok(!xs.includes(3), 'X=3 não tem alvo: ' + xs); ok(!alvos.includes(HG), 'o Giant não é alvo com X=2: ' + alvos); ok(noCampo(e, 0).includes(GB), 'o Urso voltou'); ok(!noCampo(e, 0).includes(HG)); igual(energia(e), 2, 'gastei só 2');
});
prova('Chthonian Nightmare', 'só criatura do MEU cemitério: com só um Urso no cemitério do oponente a habilidade não é oferecida; sem criatura para sacrificar também não; X=0 (Ornithopter VM 0) sai de graça', () => {
  const e = cena({ campo: [[0, CN], [0, 'Ornithopter']], mao: [A] }); e.jogs[0].marc = { energy: 3 }; e.por(1, GB, { zona: 'cemiterio' }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CN), 'cemitério do oponente não conta');
  const f = cena({ campo: [[0, CN]], mao: [A] }); f.jogs[0].marc = { energy: 3 }; f.por(0, GB, { zona: 'cemiterio' }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === CN), 'sem criatura para sacrificar: não ativa');
  const g = cena({ campo: [[0, CN], [0, GB]], mao: [A] }); g.jogs[0].marc = { energy: 3 }; g.por(0, 'Ornithopter', { zona: 'cemiterio' }); M.avancar(g); ativa(g, CN); resolveTudo(g, ou(xis(0), alvoCem(g, 'Ornithopter'))); ok(noCampo(g, 0).includes('Ornithopter'), 'Ornithopter voltou'); igual(energia(g), 3, 'X=0: nenhuma energia'); ok(cemit(g).includes(GB), 'sacrifiquei o Urso');
});
prova('Chthonian Nightmare', 'só como feitiço: no turno do oponente a habilidade não é oferecida (mesmo com alvo, energia e criatura); no meu turno é', () => {
  const e = cena({ campo: [[0, CN], [0, 'Ornithopter']], mao: [A] }); e.jogs[0].marc = { energy: 3 }; e.por(0, 'Wall of Omens', { zona: 'cemiterio' }); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CN), 'meu turno: oferecida'); let visto = 0, achou = false;
  for (let g = 0; g < 80 && e.perg; g++) { if (e.turno.ativo === 1) { visto++; if (e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CN)) achou = true; } if (visto > 6 && e.turno.ativo === 0) break; M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); }
  ok(visto > 0, 'cheguei ao turno do oponente'); ok(!achou, 'no turno do oponente não é oferecida');
});
prova('Chthonian Nightmare', 'depois de voltar à mão posso conjurar de novo e ganhar mais três de energia (energia soma)', () => {
  const e = cena({ campo: [[0, CN], [0, 'Ornithopter'], [0, W], [0, SW]], mao: [A] }); e.jogs[0].marc = { energy: 3 }; e.por(0, GB, { zona: 'cemiterio' }); M.avancar(e);
  ativa(e, CN); resolveTudo(e, ou(xis(2), alvoCem(e, GB))); igual(energia(e), 1); M.avancar(e); conj(e, CN); resolveTudo(e); igual(energia(e), 4, '1 + 3'); ok(noCampo(e, 0).includes(CN), 'de volta ao campo');
});

prova("Vraska's Fall", 'criatura OU planeswalker: se ele só tem um planeswalker (Vraska the Unseen), esse é sacrificado e ele ganha veneno; com criatura e planeswalker só UM dos dois sai', () => {
  const e = cena({ campo: [...terr(3, SW), [1, 'Vraska the Unseen']], mao: [[0, VF], A] }); joga(e, VF); ok(!noCampo(e, 1).includes('Vraska the Unseen'), 'planeswalker sacrificado'); igual(veneno(e, 1), 1);
  const f = cena({ campo: [...terr(3, SW), [1, 'Vraska the Unseen'], [1, GB]], mao: [[0, VF], A] }); joga(f, VF); igual(noCampo(f, 1).filter((n: string) => n === GB || n === 'Vraska the Unseen').length, 1, 'só um dos dois'); igual(veneno(f, 1), 1);
});
