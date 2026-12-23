// src/motor/testes/prova/mesa-spirit23-58.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Rose Room Treasurer … Ikra Shidiqi). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, podeConjurar, ate, fecha, atacaCom, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const comDado = (v: number, fn: () => void) => { const a = M.aleat; M.aleat = () => (v - 0.5) / 20; try { fn(); } finally { M.aleat = a; } };
const conta = (e: any, j: number, n: string) => noCampo(e, j).filter(x => x === n).length;
const GB = 'Grizzly Bears', HG = 'Hill Giant', LE = 'Llanowar Elves';

// ── Copper Myr ──
const CM = 'Copper Myr';
prova(CM, '{T}: Add {G}: só com o Myr (e uma Montanha) dá para conjurar Llanowar Elves; sem ele não', () => {
  ok(podeConjurar(cena({ campo: [[0, CM]], mao: [[0, LE]] }), LE), 'com o Myr');
  ok(!podeConjurar(cena({ campo: [[0, 'Mountain']], mao: [[0, LE]] }), LE), 'controle: Montanha não paga {G}');
});

// ── Timetwister ──
const TT = 'Timetwister';
prova(TT, 'Each player shuffles their hand and graveyard into their library, then draws seven cards', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island')], mao: [[0, TT], [0, GB], [1, GB], [1, HG]], cemiterio: [[0, HG], [1, LE]] });
  conjura(e, TT);
  igual([e.jogs[0].zonas.mao.length, e.jogs[1].zonas.mao.length], [7, 7], 'cada um compra 7');
  igual(naZona(e, 0, 'cemiterio'), [TT], 'meu cemitério: só o Timetwister'); igual(naZona(e, 1, 'cemiterio'), [], 'o dele foi embaralhado');
});

// ── Flow of Knowledge ──
const FK = 'Flow of Knowledge';
prova(FK, 'Draw a card for each Island you control (3), then discard two cards', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), ...terrenos(2, 0, 'Mountain'), [1, 'Island']], mao: [[0, FK], [0, GB], [0, HG]] });
  const g0 = e.jogs[0].zonas.grimorio.length; conjura(e, FK);
  igual(g0 - e.jogs[0].zonas.grimorio.length, 3, 'comprou 3 (a Ilha do oponente não conta)');
  igual(e.jogs[0].zonas.mao.length, 3, '2 + 3 − 2'); igual(e.jogs[0].zonas.cemiterio.length, 3, 'Flow + 2 descartadas');
});

// ── Fire Magic ──
const FM = 'Fire Magic';
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
prova(FM, 'Fire — {0}: 1 de dano em cada criatura (o Elves morre, o Urso não)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, LE], [1, GB]], mao: [[0, FM]] }); conjura(e, FM, modo(0));
  ok(!noCampo(e, 0).includes(LE), 'Elves morreu'); ok(noCampo(e, 1).includes(GB), 'Urso 2/2 fica');
});
prova(FM, 'Firaga — {5}: 3 de dano em cada criatura (Hill Giant 3/3 morre); com 1 terreno só o Fire', () => {
  const e = cena({ campo: [...terrenos(6), [0, GB], [1, HG]], mao: [[0, FM]] }); conjura(e, FM, modo(2));
  ok(!noCampo(e, 1).includes(HG) && !noCampo(e, 0).includes(GB), 'os dois morreram');
  const s = cena({ campo: [[0, 'Mountain'], [1, GB]], mao: [[0, FM]] }); const vistos: number[][] = [];
  conjura(s, FM, (p: any) => { if (p.tipo === 'modo') { vistos.push(p.ops.map((o: any) => o.m)); return 0; } return -1; });
  ok(!vistos.length || !vistos[0].includes(2), 'sem mana não oferece o Firaga: ' + JSON.stringify(vistos));
});

// ── Hoarding Ogre ──
const HO = 'Hoarding Ogre';
const ogro = (v: number) => { const e = cena({ campo: [[0, HO]] }); comDado(v, () => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, HO)); fecha(e, 'atacar'); resolveTudo(e); }); return conta(e, 0, 'Treasure'); };
prova(HO, 'Whenever this attacks, roll a d20: 1—9 um Tesouro, 10—19 dois, 20 três', () => {
  igual([ogro(5), ogro(9), ogro(10), ogro(19), ogro(20)], [1, 1, 2, 2, 3]);
});

// ── Captivating Crew ──
const CC = 'Captivating Crew';
prova(CC, '{3}{R}: ganha o controle da criatura do oponente até o fim do turno, desvira e dá pressa; depois volta', () => {
  const e = cena({ campo: [...terrenos(4), [0, CC], [1, HG]] }); objN(e, 1, HG).virada = true;
  ativa(e, CC); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : -1);
  const h = objN(e, 0, HG); ok(h, 'é minha'); ok(!h.virada, 'desvirou'); ok(M.temKw(e, h, 'pressa'), 'com pressa');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(noCampo(e, 1).includes(HG), 'voltou no fim do turno');
});
prova(CC, 'Activate only as a sorcery: com a mágica na pilha (ou no turno do oponente) não oferece', () => {
  const e = cena({ campo: [...terrenos(4), [0, CC], [1, HG]] }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1);
  const p = e.perg; ok(!p || !p.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CC), 'no turno dele não');
});

// ── Ikra Shidiqi ──
const IK = 'Ikra Shidiqi, the Usurper';
prova(IK, 'Menace e Partner (o gatilho de vida está na falta)', () => { const e = cena({ campo: [[0, IK]] }); const o = objN(e, 0, IK); ok(M.temKw(e, o, 'ameaca')); ok(M.temKw(e, o, 'parceiro')); });

// ── Sower of Discord ──
const SD = 'Sower of Discord';
prova(SD, 'Flying (o resto está na falta)', () => { const e = cena({ campo: [[0, SD]] }); ok(M.temKw(e, objN(e, 0, SD), 'voar')); });

// ── Rabble Rousing ──
const RR = 'Rabble Rousing';
prova(RR, 'Hideaway 5: ao entrar exila uma das 5 do topo virada; ataque com 2: duas fichas Citizen 1/1 verde e branca', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [0, GB], [0, HG]], mao: [[0, RR]] }); conjura(e, RR);
  igual(e.jogs[0].zonas.exilio.length, 1, 'uma exilada');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); resolveTudo(e);
  igual(conta(e, 0, 'Citizen Token'), 2); const c = objN(e, 0, 'Citizen Token'); ok(M.dadoDe(e, c).cores === 'GW' || M.dadoDe(e, c).cores === 'WG', 'verde e branca'); igual([M.poder(e, c), M.resistencia(e, c)], [1, 1]);
  igual(e.jogs[0].zonas.exilio.length, 1, 'com 4 criaturas não joga a exilada');
});
prova(RR, 'com dez ou mais criaturas: pode jogar a exilada sem pagar', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), ...Array(8).fill([0, GB])], mao: [[0, RR], ...Array(5).fill([0, HG])] });
  for (let k = 0; k < 5; k++) M.mover(e, e.por(0, HG, { zona: 'mao' }).id, 'grimorio');   // fim do array = topo
  conjura(e, RR); igual(naZona(e, 0, 'exilio'), [HG]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, e.objs[e.campo.filter((id: number) => e.objs[id].n === GB)[1]]); fecha(e, 'atacar'); resolveTudo(e, sim);
  ok(noCampo(e, 0).includes(HG), 'o Hill Giant exilado entrou de graça'); igual(naZona(e, 0, 'exilio'), []);
});

// ── Rose Room Treasurer ──
const RT = 'Rose Room Treasurer', MN = 'Memnite';
prova(RT, 'Alliance: 1ª e 2ª resolução no turno criam Tesouro; na 3ª pago {X} e causo X de dano (X=2 no oponente)', () => {
  const e = cena({ campo: [...terrenos(2), [0, RT]], mao: [[0, MN], [0, MN], [0, MN]] }); const v1 = e.jogs[1].vida;
  conjura(e, MN); conjura(e, MN); igual(conta(e, 0, 'Treasure'), 2, 'dois Tesouros');
  conjura(e, MN, ou(sim, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === 2) : -1,
    (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1));
  igual(conta(e, 0, 'Treasure') <= 2, true, 'a 3ª não cria Tesouro'); igual(e.jogs[1].vida, v1 - 2, 'X = 2 no oponente');
});
prova(RT, 'controle: a própria entrada não dispara (another creature)', () => {
  const e = cena({ campo: [...terrenos(4)], mao: [[0, RT]] }); conjura(e, RT); igual(conta(e, 0, 'Treasure'), 0);
});
