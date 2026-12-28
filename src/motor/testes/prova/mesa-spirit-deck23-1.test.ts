// src/motor/testes/prova/mesa-spirit-deck23-1.test.ts — SPIRITSEER nuvem 23/12: cartas dos decks Gorbag of Minas Morgul e Okaun/Zndrsplt.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` (prowl) não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, ativa, andaAte } from './ajuda';
const GB = 'Grizzly Bears', HG = 'Hill Giant', BB = 'Boggart Brute', OE = 'Orzhov Enforcer', MU = 'Murder', LB = 'Lightning Bolt';
const SW = 'Swamp', MT = 'Mountain', IS = 'Island', FO = 'Forest';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? 1 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? pega(e, n, j)(p) : -1;
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const podeConjurar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const pronta = (o: any) => { o.doente = false; o.entrouT = -1; return o; };
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, pronta(objN(e, 0, n))); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const noCemiterio = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const temSub = (e: any, o: any, ...ss: string[]) => ss.every(x => (M.dadoDe(e, o).sub || []).includes(x));
const comMoeda = <T,>(cara: boolean, fn: () => T): T => { const A = M.aleat; try { M.aleat = () => (cara ? 0.9 : 0.1); return fn(); } finally { M.aleat = A; } };

// ── Auntie's Snitch ({2}{B} Goblin Rogue 3/1) ──
const AS = "Auntie's Snitch";
prova(AS, "3/1 Goblin Rogue; This creature can't block (o Urso pode)", () => {
  const e = cena({ campo: [[0, AS], [0, GB]] }); const s = objN(e, 0, AS); igual(pt(e, s), [3, 1]);
  ok(M.estEste(e, s, 'naoPodeBloquear', true), 'não bloqueia'); ok(!M.estEste(e, objN(e, 0, GB), 'naoPodeBloquear', true), 'controle: o Urso bloqueia');
});
prova(AS, 'Goblin seu causa dano de combate a jogador com o Snitch no cemitério: pode voltar para a mão', () => {
  const e = cena({ campo: [[0, BB]] }); noCemiterio(e, AS); ataca(e, [BB], sim);
  ok(naZona(e, 0, 'mao').includes(AS), 'voltou para a mão'); ok(!naZona(e, 0, 'cemiterio').includes(AS));
});
prova(AS, 'Rogue também serve; recusando fica no cemitério', () => {
  const e = cena({ campo: [[0, OE]] }); noCemiterio(e, AS); ataca(e, [OE], sim); ok(naZona(e, 0, 'mao').includes(AS), 'Rogue: voltou');
  const n = cena({ campo: [[0, BB]] }); noCemiterio(n, AS); ataca(n, [BB], nao); ok(naZona(n, 0, 'cemiterio').includes(AS), 'disse não: fica');
});
prova(AS, 'controle: o Urso (nem Goblin nem Rogue) causando dano não traz o Snitch', () => {
  const e = cena({ campo: [[0, GB]] }); noCemiterio(e, AS); ataca(e, [GB], sim);
  igual(vida(e, 1), 38, 'o Urso bateu'); ok(naZona(e, 0, 'cemiterio').includes(AS), 'ficou no cemitério');
});

// ── Boggart Birth Rite ({B} feitiço tribal Goblin) ──
const BR = 'Boggart Birth Rite';
const objDoCem = (e: any, n: string) => e.objs[e.jogs[0].zonas.cemiterio.find((id: number) => e.objs[id].n === n)];
prova(BR, 'Return target Goblin card from your graveyard to your hand: o Boggart Brute volta; o Urso não é alvo', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, BR]] }); noCemiterio(e, BB); noCemiterio(e, GB);
  let vistos: string[] = [];
  conjura(e, BR, (p: any) => { if (p.tipo !== 'alvo') return -1; vistos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return pega(e, BB)(p); });
  ok(!vistos.includes(GB), 'Urso não é alvo: ' + vistos); ok(naZona(e, 0, 'mao').includes(BB), 'Brute na mão'); ok(naZona(e, 0, 'cemiterio').includes(GB));
  ok(naZona(e, 0, 'cemiterio').includes(BR), 'o feitiço vai ao cemitério'); ok(M.temTipo(e, objDoCem(e, BR), 'Kindred'), 'tribal');
});

// ── Boggart Mob ({3}{B} Goblin Warrior 5/5, champion a Goblin) ──
const BM = 'Boggart Mob';
prova(BM, 'Champion a Goblin: entra e exila outro Goblin seu (o Brute); a Mob fica', () => {
  const e = cena({ campo: [[0, BB], ...terrenos(4, 0, SW)], mao: [[0, BM]] }); conjura(e, BM, ou(sim, pega(e, BB)));
  ok(noCampo(e, 0).includes(BM), 'a Mob ficou'); ok(naZona(e, 0, 'exilio').includes(BB), 'Brute exilado'); igual(pt(e, objN(e, 0, BM)), [5, 5]);
});
prova(BM, 'Champion: sem outro Goblin (só o Urso) é sacrificada', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(4, 0, SW)], mao: [[0, BM]] }); conjura(e, BM, sim);
  ok(!noCampo(e, 0).includes(BM), 'saiu'); ok(naZona(e, 0, 'cemiterio').includes(BM)); ok(noCampo(e, 0).includes(GB), 'o Urso não é exilado');
});
prova(BM, 'When this leaves the battlefield, that card returns to the battlefield (Murder na Mob: o Brute volta)', () => {
  const e = cena({ campo: [[0, BB], ...terrenos(7, 0, SW)], mao: [[0, BM], [0, MU]] }); conjura(e, BM, ou(sim, pega(e, BB)));
  ok(naZona(e, 0, 'exilio').includes(BB)); conjura(e, MU, alvoN(e, BM, 0));
  ok(noCampo(e, 0).includes(BB), 'o Brute voltou'); ok(!noCampo(e, 0).includes(BM));
});
prova(BM, 'Goblin seu causa dano de combate a jogador: pode criar ficha 1/1 preta Goblin Rogue (não Goblin: nada)', () => {
  const e = cena({ campo: [[0, BM], [0, BB], [0, GB]] }); ataca(e, [BB, GB], sim);
  const f = fichas(e); igual(f.length, 1, 'uma ficha (só o Brute é Goblin)'); igual(pt(e, f[0]), [1, 1]);
  ok(temSub(e, f[0], 'Goblin', 'Rogue'), 'Goblin Rogue'); ok(JSON.stringify(M.dadoDe(e, f[0]).cores || f[0].cores || '').includes('B'), 'preta');
  const n = cena({ campo: [[0, BM], [0, BB]] }); ataca(n, [BB], nao); igual(fichas(n).length, 0, 'disse não');
});

// ── Cauldron of Souls ({5} artefato) ──
const CS = 'Cauldron of Souls';
prova(CS, '{T}: alvos ganham persist até o fim do turno: o Urso morre e volta com −1/−1', () => {
  const e = cena({ campo: [[0, CS], [0, GB], ...terrenos(3, 0, SW)], mao: [[0, MU]] }); M.avancar(e);
  ativa(e, CS); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? (pega(e, GB, 0)(p) >= 0 && !e.perg.ops.some((o: any) => o.escolhido) ? pega(e, GB, 0)(p) : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'fim')) : -1);
  ok(kw(e, objN(e, 0, GB), 'persistir'), 'Urso com persist');
  conjura(e, MU, alvoN(e, GB, 0)); const v = objN(e, 0, GB); ok(v, 'voltou'); igual((v.marc as any)['-1/-1'], 1); igual(pt(e, v), [1, 1]);
});
prova(CS, 'controle: sem o Cauldron o Urso morto fica no cemitério', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(3, 0, SW)], mao: [[0, MU]] }); conjura(e, MU, alvoN(e, GB, 0));
  ok(!noCampo(e, 0).includes(GB)); ok(naZona(e, 0, 'cemiterio').includes(GB));
});

// ── Dark Prophecy ({B}{B}{B} encantamento) ──
const DP = 'Dark Prophecy';
prova(DP, 'Whenever a creature you control dies, you draw a card and you lose 1 life', () => {
  const e = cena({ campo: [[0, DP], [0, GB], ...terrenos(3, 0, SW)], mao: [[0, MU]] }); M.avancar(e); const m0 = mao(e), v0 = vida(e, 0);
  conjura(e, MU, alvoN(e, GB, 0)); igual(mao(e), m0 - 1 + 1, 'comprou 1'); igual(vida(e, 0), v0 - 1, 'perdeu 1');
});
prova(DP, 'controle: criatura do oponente morrendo não dispara', () => {
  const e = cena({ campo: [[0, DP], [1, GB], ...terrenos(3, 0, SW)], mao: [[0, MU]] }); M.avancar(e); const m0 = mao(e), v0 = vida(e, 0);
  conjura(e, MU, alvoN(e, GB, 1)); igual(mao(e), m0 - 1); igual(vida(e, 0), v0);
});

// ── Earwig Squad ({3}{B}{B} Goblin Rogue 5/3; prowl e o gatilho dele em falta) ──
const ES = 'Earwig Squad';
prova(ES, 'pelo custo normal: 5/3 Goblin Rogue e não exila nada do oponente (o prowl não foi pago)', () => {
  const e = cena({ campo: [...terrenos(5, 0, SW)], mao: [[0, ES]] }); const g1 = e.jogs[1].zonas.grimorio.length; conjura(e, ES);
  const o = objN(e, 0, ES); ok(o, 'entrou'); igual(pt(e, o), [5, 3]); ok(temSub(e, o, 'Goblin', 'Rogue'));
  igual(e.jogs[1].zonas.grimorio.length, g1, 'grimório do oponente intacto'); igual(naZona(e, 1, 'exilio').length, 0);
});

// ── Festering Goblin ({B} Zombie Goblin 1/1) ──
const FG = 'Festering Goblin';
prova(FG, 'When this creature dies, target creature gets -1/-1 until end of turn (o Urso dele vira 1/1 e volta no fim)', () => {
  const e = cena({ campo: [[0, FG], [1, GB], ...terrenos(3, 0, SW)], mao: [[0, MU]] });
  conjura(e, MU, ou(alvoN(e, FG, 0), alvoN(e, GB, 1)));
  const u = objN(e, 1, GB); igual(pt(e, u), [1, 1], '−1/−1'); andaAte(e, 'limpeza'); M.avancar(e); igual(pt(e, objN(e, 1, GB)), [2, 2], 'passou o turno');
});
prova(FG, 'a −1/−1 mata uma 1/1 (Llanowar Elves dele)', () => {
  const e = cena({ campo: [[0, FG], [1, 'Llanowar Elves'], ...terrenos(3, 0, SW)], mao: [[0, MU]] });
  conjura(e, MU, ou(alvoN(e, FG, 0), alvoN(e, 'Llanowar Elves', 1))); ok(naZona(e, 1, 'cemiterio').includes('Llanowar Elves'), 'morreu');
});

// ── Footbottom Feast ({2}{B} instantânea) ──
const FF = 'Footbottom Feast';
prova(FF, 'Put any number of target creature cards from your graveyard on top of your library. Draw a card.', () => {
  const e = cena({ campo: [...terrenos(3, 0, SW)], mao: [[0, FF]] }); noCemiterio(e, GB); noCemiterio(e, HG); noCemiterio(e, LB);
  M.avancar(e); const m0 = mao(e), g0 = e.jogs[0].zonas.grimorio.length; let vistos: string[] = [];
  const escolhe = (p: any) => {
    if (p.tipo !== 'alvo') return -1; vistos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n);
    for (const n of [GB, HG]) { const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && !o.marcado); if (k >= 0) return k; }
    return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'fim');
  };
  conjura(e, FF, escolhe);
  ok(!vistos.includes(LB), 'o Bolt não é alvo'); ok(!naZona(e, 0, 'cemiterio').includes(GB) && !naZona(e, 0, 'cemiterio').includes(HG), 'as duas saíram do cemitério');
  igual(mao(e), m0 - 1 + 1, 'comprou 1'); igual(e.jogs[0].zonas.grimorio.length, g0 + 1, 'duas no topo, uma comprada');
  const comprada = naZona(e, 0, 'mao').filter(n => n === GB || n === HG); igual(comprada.length, 1, 'comprou uma delas');
  const g = e.jogs[0].zonas.grimorio; ok([GB, HG].includes(e.objs[g[g.length - 1]].n), 'a outra está no topo');
});

// ── Frogtosser Banneret ({1}{B} Goblin Rogue 1/1, pressa) ──
const FB = 'Frogtosser Banneret';
prova(FB, 'Haste; Goblin spells you cast cost {1} less: o Boggart Brute ({2}{R}) sai com duas Montanhas', () => {
  const e = cena({ campo: [[0, FB], ...terrenos(2, 0, MT)], mao: [[0, BB]] }); const b = objN(e, 0, FB); igual(pt(e, b), [1, 1]); ok(kw(e, b, 'pressa'));
  ok(podeConjurar(e, BB), 'Goblin mais barato'); const c = cena({ campo: [...terrenos(2, 0, MT)], mao: [[0, BB]] }); ok(!podeConjurar(c, BB), 'controle: sem a Banneret não');
});
prova(FB, 'Rogue spells também (Orzhov Enforcer {1}{B} com um Pântano); o Urso não fica mais barato', () => {
  const e = cena({ campo: [[0, FB], [0, SW]], mao: [[0, OE]] }); ok(podeConjurar(e, OE), 'Rogue por {B}');
  const u = cena({ campo: [[0, FB], [0, FO]], mao: [[0, GB]] }); ok(!podeConjurar(u, GB), 'Urso continua {1}{G}');
});

// ── Gorbag of Minas Morgul ({1}{B} Orc Soldier 2/2, lendária) ──
const GO = 'Gorbag of Minas Morgul';
prova(GO, 'Orc seu causa dano de combate: pode sacrificá-lo; quando o faz, • Draw a card', () => {
  const e = cena({ campo: [[0, GO]] }); M.avancar(e); const m0 = mao(e); ataca(e, [GO], ou(sim, modo(0)));
  igual(vida(e, 1), 38, '2 de dano'); ok(naZona(e, 0, 'cemiterio').includes(GO), 'sacrificou o Gorbag'); igual(mao(e), m0 + 1, 'comprou 1');
});
prova(GO, 'Goblin seu (Boggart Brute) causa dano: sacrifica; • Create a Treasure token; o Gorbag fica', () => {
  const e = cena({ campo: [[0, GO], [0, BB]] }); ataca(e, [BB], ou(sim, modo(1)));
  ok(naZona(e, 0, 'cemiterio').includes(BB), 'o Brute foi sacrificado'); ok(noCampo(e, 0).includes(GO));
  const f = fichas(e); igual(f.length, 1); igual(f[0].n, 'Treasure');
});
prova(GO, 'não sacrificar: nada acontece; controle: o Urso (nem Goblin nem Orc) não dispara', () => {
  const e = cena({ campo: [[0, GO], [0, BB]] }); M.avancar(e); const m0 = mao(e); ataca(e, [BB], nao);
  ok(noCampo(e, 0).includes(BB), 'Brute fica'); igual(mao(e), m0); igual(fichas(e).length, 0);
  const u = cena({ campo: [[0, GO], [0, GB]] }); let perguntou = false;
  ataca(u, [GB], (p: any) => { if (p.tipo === 'talvez' || p.tipo === 'modo') perguntou = true; return -1; });
  ok(!perguntou, 'sem gatilho'); ok(noCampo(u, 0).includes(GB));
});

// ── Krark, the Thumbless (já no banco) ──
const KR = 'Krark, the Thumbless';
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const krark = (cara: boolean) => comMoeda(cara, () => {
  const e = cena({ campo: [[0, KR], [0, MT]], mao: [[0, LB]] }); const v = vida(e, 1); conjura(e, LB, alvoJ(1));
  return [v - vida(e, 1), naZona(e, 0, 'mao').includes(LB), naZona(e, 0, 'cemiterio').includes(LB)];
});
prova(KR, '2/2 Goblin Wizard com Partner', () => { const e = cena({ campo: [[0, KR]] }); const o = objN(e, 0, KR); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'parceiro')); });
prova(KR, 'If you win the flip, copy that spell: o Bolt e a cópia causam 6', () => { igual(krark(true), [6, false, true]); });
prova(KR, 'If you lose the flip, return that spell to its owner\'s hand: o Bolt não resolve', () => { igual(krark(false), [0, true, false]); });
prova(KR, 'controle: mágica de criatura não dispara (o Urso entra mesmo perdendo a moeda)', () => {
  const e = cena({ campo: [[0, KR], ...terrenos(2, 0, FO)], mao: [[0, GB]] }); comMoeda(false, () => conjura(e, GB)); ok(noCampo(e, 0).includes(GB));
});

// ── Restless Spire (já no banco) ──
const RS = 'Restless Spire';
prova(RS, 'This land enters tapped; {T}: Add {U} or {R}', () => {
  const e = cena({ mao: [[0, RS]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === RS); resolveTudo(e);
  const o = objN(e, 0, RS); ok(o && o.virada, 'entrou virada');
  const d = M.dadoDe(e, o); igual(d.atv.find((a: any) => a.deMana).fx[0].prod, ['U', 'R']);
});
prova(RS, '{U}{R}: vira 2/1 Elemental azul e vermelho (ainda terreno), com primeiro ataque no seu turno; ataca e vidência 1', () => {
  const e = cena({ campo: [[0, RS], [0, IS], [0, MT]] }); M.avancar(e); pronta(objN(e, 0, RS)); ativa(e, RS, 0); resolveTudo(e);
  const o = objN(e, 0, RS); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Land'), 'criatura e terreno'); igual(pt(e, o), [2, 1]);
  ok(temSub(e, o, 'Elemental')); ok(kw(e, o, 'primeiroAtaque'), 'primeiro ataque no meu turno');
  let viu = false; ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio((p: any) => { if (/videncia|scry/i.test(p.tipo + JSON.stringify(p.ctx || {}))) viu = true; return -1; }));
  ok(viu, 'vidência 1 ao atacar'); igual(vida(e, 1), 38, '2 de dano');
});
prova(RS, 'controle: sem ativar não é criatura', () => { const e = cena({ campo: [[0, RS]] }); ok(!M.temTipo(e, objN(e, 0, RS), 'Creature')); });

// ── Cori-Steel Cutter (já no banco) ──
const CC = 'Cori-Steel Cutter';
prova(CC, 'Equip {1}{R}: equipada +1/+1, atropelar e pressa', () => {
  const e = cena({ campo: [[0, CC], [0, GB], ...terrenos(2, 0, MT)] }); M.avancar(e); ativa(e, CC); resolveTudo(e, alvoN(e, GB, 0));
  const u = objN(e, 0, GB); igual(pt(e, u), [3, 3]); ok(kw(e, u, 'atropelar') && kw(e, u, 'pressa'));
});
prova(CC, 'Flurry: na segunda mágica do turno cria Monk 1/1 branco com proeza e pode equipá-lo; a primeira não', () => {
  const e = cena({ campo: [[0, CC], ...terrenos(2, 0, MT)], mao: [[0, LB], [0, LB]] });
  conjura(e, LB, alvoJ(1)); igual(fichas(e).length, 0, 'primeira: nada');
  conjura(e, LB, ou(alvoJ(1), sim)); const f = fichas(e); igual(f.length, 1, 'segunda: um Monk');
  ok(temSub(e, f[0], 'Monk') && kw(e, f[0], 'proeza')); igual((objN(e, 0, CC) as any).anexo?.id, f[0].id, 'a Cutter foi presa ao Monk');
  igual(pt(e, f[0]), [2, 2], '+1/+1 da Cutter');
});
