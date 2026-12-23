// src/motor/testes/prova/mesa-spirit23-63.test.ts — SPIRITSEER nuvem 23/12: 10 cartas novas entre as mais jogadas no Commander (EDHREC).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, andaAte, ativa, mais1 } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const sim = (p: any) => ['sim', 'talvez', 'opcao'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim' || o.sim) : -1;
const nao = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a !== 'jogar') : ['sim', 'talvez', 'opcao'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.v === false || o.a === 'nao' || o.nao) : -1;
const GB = 'Grizzly Bears', CROW = 'Storm Crow', IS = 'Island', FO = 'Forest', PL = 'Plains';
/** ataca com as criaturas nomeadas (o oponente sem criaturas: ninguém bloqueia) e anda até a 2ª fase principal */
const ataca = (e: any, nomes: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of nomes) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };

// ── Syncopate ({X}{U} instantânea) ──
// "Counter target spell unless its controller pays {X}. If that spell is countered this way, exile it instead of putting it into its owner's graveyard."
const SY = 'Syncopate';
const sincopa = (x: number, paga: boolean) => {
  const e = cena({ campo: [...terrenos(x, 0, 'Wastes'), [0, IS]], mao: [[0, SY]] });
  e.por(1, CROW, { zona: 'mao' }); for (let i = 0; i < 5; i++) e.por(1, IS); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CROW) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (s: any) => s.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou o Storm Crow (sobram {3})');
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'));
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SY && (o.x === undefined || o.x === x));
  resolveTudo(e, (p: any) => {
    if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.x === x || o.v === x);
    if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === CROW);
    if (p.tipo === 'aMenosQuePagar') return p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar'));
    return -1;
  });
  return e;
};
prova(SY, 'X=4: o oponente só tem {3}, não paga: o Storm Crow é anulado e vai para o exílio (não o cemitério)', () => {
  const e = sincopa(4, true);
  ok(!noCampo(e, 1).includes(CROW), 'não entrou'); ok(naZona(e, 1, 'exilio').includes(CROW), 'exilado'); ok(!naZona(e, 1, 'cemiterio').includes(CROW), 'não no cemitério');
});
prova(SY, 'controle: X=2, o oponente paga {2} e o Storm Crow entra', () => {
  const e = sincopa(2, true); ok(noCampo(e, 1).includes(CROW), 'pagou e entrou'); ok(naZona(e, 0, 'cemiterio').includes(SY));
});
prova(SY, 'X=2 e o oponente escolhe não pagar: anulado e exilado', () => {
  const e = sincopa(2, false); ok(naZona(e, 1, 'exilio').includes(CROW), 'exilado');
});

// ── Rashmi, Eternities Crafter ({2}{G}{U} 2/3) ──
// "Whenever you cast your first spell each turn, reveal the top card of your library. You may cast it without paying its mana cost
//  if it's a spell with lesser mana value. If you don't cast it, put it into your hand."
const RA = 'Rashmi, Eternities Crafter';
const rashmi = (topo: string, f = sim) => {
  const e = cena({ campo: [[0, RA], ...terrenos(4, 0, FO)], mao: [[0, GB]], grimorio: 0 });
  e.por(0, topo, { zona: 'grimorio' }); conjura(e, GB, f); return e;
};
prova(RA, 'primeira mágica do turno (Urso, VM 2): o topo é Ornithopter (VM 0), conjuro de graça e ele entra', () => {
  const e = rashmi('Ornithopter');
  ok(noCampo(e, 0).includes(GB), 'Urso'); ok(noCampo(e, 0).includes('Ornithopter'), 'Ornithopter entrou sem pagar');
  igual(e.jogs[0].zonas.grimorio.length, 0, 'saiu do grimório');
});
prova(RA, 'o topo tem VM maior (Hill Giant, VM 4): não pode conjurar, vai para a mão', () => {
  const e = rashmi('Hill Giant'); ok(!noCampo(e, 0).includes('Hill Giant'), 'não conjurou'); ok(naZona(e, 0, 'mao').includes('Hill Giant'), 'foi para a mão');
});
prova(RA, 'topo com VM igual (outro Grizzly Bears) não é "lesser": vai para a mão', () => {
  const e = rashmi(GB); igual(noCampo(e, 0).filter(n => n === GB).length, 1, 'só o conjurado'); ok(naZona(e, 0, 'mao').includes(GB), 'na mão');
});
prova(RA, 'terreno no topo não é mágica: vai para a mão', () => {
  const e = rashmi(IS); ok(naZona(e, 0, 'mao').includes(IS), 'Ilha na mão'); ok(!noCampo(e, 0).includes(IS) || noCampo(e, 0).filter(n => n === IS).length === 0);
});
prova(RA, 'posso não conjurar o Ornithopter: então ele vai para a mão', () => {
  const e = rashmi('Ornithopter', nao); ok(!noCampo(e, 0).includes('Ornithopter'), 'não conjurei'); ok(naZona(e, 0, 'mao').includes('Ornithopter'), 'na mão');
});
prova(RA, 'só a primeira mágica do turno: a segunda não revela', () => {
  const e = cena({ campo: [[0, RA], ...terrenos(4, 0, FO)], mao: [[0, GB], [0, 'Llanowar Elves']], grimorio: 0 });
  e.por(0, 'Hill Giant', { zona: 'grimorio' }); e.por(0, 'Ornithopter', { zona: 'grimorio' });
  conjura(e, GB, sim); const g1 = e.jogs[0].zonas.grimorio.length; igual(g1, 1, 'a 1ª revelou uma');
  conjura(e, 'Llanowar Elves', sim); igual(e.jogs[0].zonas.grimorio.length, g1, 'a 2ª não mexe no grimório');
});

// ── Charix, the Raging Isle ({2}{U}{U} 0/17) ──
// "Spells your opponents cast that target Charix cost {2} more to cast. {3}: Charix gets +X/-X until end of turn, where X is the number of Islands you control."
const CH = 'Charix, the Raging Isle';
prova(CH, '{3}: +X/-X com X = Ilhas que eu controlo (4 Ilhas: 4/13); a Ilha do oponente não conta; acaba no fim do turno', () => {
  const e = cena({ campo: [[0, CH], ...terrenos(4, 0, IS), [1, IS]] }); const o = objN(e, 0, CH);
  igual(pt(e, o), [0, 17], 'base'); ativa(e, CH); resolveTudo(e); igual(pt(e, o), [4, 13], '+4/-4');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, CH)), [0, 17], 'acabou no fim do turno');
});
const alvosDoBolt = (mont: number) => {
  const e = cena({ campo: [[0, CH], [0, GB], ...terrenos(mont, 1)], mao: [[0, 'Ornithopter']] }); e.por(1, 'Lightning Bolt', { zona: 'mao' }); e.turno.ativo = 1; (e as any).perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'); ok(e.perg && e.perg.tipo === 'alvo', 'pergunta o alvo'); return e;
};
const viradas1 = (e: any) => e.campo.filter((i: number) => e.objs[i].ctrl === 1 && e.objs[i].virada).length;
prova(CH, 'Lightning Bolt do oponente com 1 Montanha: mirar o Charix custa {2} a mais, a conjuração é desfeita; o Urso ele mira', () => {
  const e = alvosDoBolt(1); respE(e, (o: any) => e.objs[o.o]?.n === CH);
  ok(!e.pilha.length, 'mirou o Charix sem os {2}: desfeita'); igual(naZona(e, 1, 'mao'), ['Lightning Bolt'], 'o Bolt volta à mão'); igual(viradas1(e), 0, 'a Montanha não vira');
  const u = alvosDoBolt(1); resolveTudo(u, alvoN(u, GB, 0)); ok(naZona(u, 0, 'cemiterio').includes(GB), 'o Urso morre: sem custo a mais');
});
prova(CH, 'com 3 Montanhas o oponente paga {R}+{2} e mira o Charix', () => {
  const e = alvosDoBolt(3); resolveTudo(e, alvoN(e, CH, 0)); ok(naZona(e, 1, 'cemiterio').includes('Lightning Bolt'), 'Bolt resolveu'); igual(viradas1(e), 3, 'pagou {R} + {2}');
});

// ── Whisper of the Dross ({B} instantânea) ──
// "Target creature gets -1/-1 until end of turn. Proliferate."
const WD = 'Whisper of the Dross';
prova(WD, '-1/-1 na criatura alvo até o fim do turno e prolifera (o +1/+1 do meu Urso vira 2)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, GB], [1, 'Hill Giant']], mao: [[0, WD]] }); objN(e, 0, GB).marc['+1/+1'] = 1;
  conjura(e, WD, (p: any) => p.tipo === 'alvo' ? alvoN(e, 'Hill Giant', 1)(p) : -1);
  igual(pt(e, objN(e, 1, 'Hill Giant')), [2, 2], 'gigante 3/3 com -1/-1'); igual(mais1(objN(e, 0, GB)), 2, 'proliferou');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 1, 'Hill Giant')), [3, 3], 'acabou no fim do turno');
});
prova(WD, 'mata uma 1/1 (Llanowar Elves)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [1, 'Llanowar Elves']], mao: [[0, WD]] });
  conjura(e, WD, alvoN(e, 'Llanowar Elves', 1)); ok(naZona(e, 1, 'cemiterio').includes('Llanowar Elves'));
});

// ── Brave the Elements ({W} instantânea) ──
// "Choose a color. White creatures you control gain protection from the chosen color until end of turn."
const BE = 'Brave the Elements';
prova(BE, 'escolho vermelho: minhas criaturas brancas ganham proteção contra vermelho; a verde e a branca do oponente não', () => {
  const e = cena({ campo: [[0, PL], [0, 'Serra Angel'], [0, GB], [1, 'Serra Angel']], mao: [[0, BE]], passo: 'principal2' });
  conjura(e, BE, (p: any) => p.tipo === 'cor' || (p.ops || []).some((o: any) => o.v === 'R' || o.cor === 'R') ? p.ops.findIndex((o: any) => o.v === 'R' || o.cor === 'R') : -1);
  const pr = (o: any, c: string) => M.protegeDe(e, o, { cores: c }), anjo = objN(e, 0, 'Serra Angel');
  ok(pr(anjo, 'R'), 'Anjo: proteção contra vermelho'); ok(!pr(anjo, 'B'), 'não contra preto');
  ok(!pr(objN(e, 0, GB), 'R'), 'o Urso (verde) não'); ok(!pr(objN(e, 1, 'Serra Angel'), 'R'), 'a do oponente não');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); const a2 = objN(e, 0, 'Serra Angel'); ok(a2, 'anjo no campo: ' + noCampo(e, 0) + ' / ' + naZona(e, 0, 'cemiterio') + ' / ' + e.turno.n); ok(!pr(a2, 'R'), 'acabou no fim do turno');
});

// ── Ambition's Cost ({3}{B} feitiço) ──
// "You draw three cards and lose 3 life."
const AC = "Ambition's Cost";
prova(AC, 'compro três e perco 3 de vida', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Swamp')], mao: [[0, AC]] }); const m0 = mao(e), v0 = vida(e, 0);
  conjura(e, AC); igual(mao(e), m0 - 1 + 3, '+3 cartas'); igual(vida(e, 0), v0 - 3, '-3 de vida');
});

// ── Aether Gale ({3}{U}{U} feitiço) ──
// "Return six target nonland permanents to their owners' hands."
const AG = 'Aether Gale';
const seis = [GB, 'Hill Giant', 'Ornithopter', 'Llanowar Elves', 'Mind Stone', 'Storm Crow'];
prova(AG, 'devolve seis permanentes não terreno (minhas e do oponente) à mão dos donos', () => {
  const e = cena({ campo: [...terrenos(5, 0, IS), [0, GB], ...seis.slice(1).map(n => [1, n])], mao: [[0, AG]] });
  const usados: number[] = [];
  conjura(e, AG, (p: any) => {
    if (p.tipo !== 'alvo') return -1;
    const k = p.ops.findIndex((o: any) => o.o !== undefined && !usados.includes(o.o) && seis.includes(e.objs[o.o].n)); if (k >= 0) usados.push(p.ops[k].o); return k;
  });
  ok(naZona(e, 0, 'mao').includes(GB), 'o meu Urso voltou para a minha mão');
  for (const n of seis.slice(1)) ok(naZona(e, 1, 'mao').includes(n), n + ' voltou para a mão do dono');
  igual(noCampo(e, 0).filter(n => n === IS).length, 5, 'terrenos ficam');
});
prova(AG, 'são exatamente seis alvos: com só cinco permanentes não terreno não dá para conjurar', () => {
  const e = cena({ campo: [...terrenos(5, 0, IS), ...seis.slice(1).map(n => [1, n])], mao: [[0, AG]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === AG), 'sem seis alvos não oferece');
});

// ── Selfless Safewright ({3}{G}{G} 4/2; lampejo; convocar) ──
// "When this creature enters, choose a creature type. Other permanents you control of that type gain hexproof and indestructible until end of turn."
const SS = 'Selfless Safewright';
prova(SS, 'lampejo e convocar', () => {
  const e = cena({ campo: [[0, SS]] }); const o = objN(e, 0, SS); ok(kw(e, o, 'lampejo'), 'lampejo'); ok(kw(e, o, 'convocar'), 'convocar');
});
prova(SS, 'ao entrar escolho Elf: meus outros Elfos ganham antimagia e indestrutível até o fim do turno; o Urso e o Elfo do oponente não', () => {
  const e = cena({ campo: [...terrenos(5, 0, FO), [0, 'Llanowar Elves'], [0, GB], [1, 'Llanowar Elves']], mao: [[0, SS]] });
  conjura(e, SS, (p: any) => (p.ops || []).findIndex((o: any) => o.v === 'Elf' || o.tipo === 'Elf' || o.sub === 'Elf'));
  const elfo = objN(e, 0, 'Llanowar Elves');
  ok(kw(e, elfo, 'antimagia') && kw(e, elfo, 'indestrutivel'), 'meu Elfo protegido');
  ok(!kw(e, objN(e, 0, SS), 'indestrutivel'), 'o próprio Safewright não ("other")');
  ok(!kw(e, objN(e, 0, GB), 'antimagia'), 'o Urso não'); ok(!kw(e, objN(e, 1, 'Llanowar Elves'), 'antimagia'), 'o do oponente não');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, 'Llanowar Elves'), 'indestrutivel'), 'acabou no fim do turno');
});
prova(SS, 'convocar: com 3 Florestas e duas criaturas verdes viradas pago {3}{G}{G}', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, 'Llanowar Elves'], [0, GB]], mao: [[0, SS]] }); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === SS), 'oferece conjurar com convocar');
});

// ── Moon-Circuit Hacker ({1}{U} 2/1; ninjutsu {U}) ──
// "Whenever this creature deals combat damage to a player, you may draw a card. If you do, discard a card unless this creature entered this turn."
const MH = 'Moon-Circuit Hacker';
prova(MH, 'bate num jogador, compro uma e (não entrou neste turno) descarto uma', () => {
  const e = cena({ campo: [[0, MH, { obj: { tEntrou: 1 } }]], mao: [[0, GB]] }); const m0 = mao(e), v1 = vida(e, 1);
  ataca(e, [MH], sim); igual(vida(e, 1), v1 - 2, '2 de dano'); igual(mao(e), m0, 'comprei e descartei'); ok(e.jogs[0].zonas.cemiterio.length === 1, 'uma descartada');
});
prova(MH, 'posso não comprar: então não descarto', () => {
  const e = cena({ campo: [[0, MH, { obj: { tEntrou: 1 } }]], mao: [[0, GB]] }); const m0 = mao(e);
  ataca(e, [MH], nao); igual(mao(e), m0, 'nada mudou'); igual(e.jogs[0].zonas.cemiterio.length, 0, 'sem descarte');
});
prova(MH, 'Ninjutsu {U}: entra atacando neste turno, bate e compro sem descartar', () => {
  const e = cena({ campo: [[0, GB], [0, IS]], mao: [[0, MH]] }); const v1 = vida(e, 1), m0 = mao(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let usou = false;
  for (let g = 0; g < 40 && e.perg && !usou && e.turno.passo !== 'principal2'; g++) {
    const k = e.perg.tipo === 'acao' ? e.perg.ops.findIndex((q: any) => q.a === 'ativar' && e.objs[q.id].n === MH) : -1;
    if (k >= 0) { usou = true; M.responder(e, k, (x: any) => !!x.perg); }
    else M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg);
  }
  ok(usou, 'ninjutsu oferecido'); resolveTudo(e, alvoN(e, GB, 0)); ok(objN(e, 0, MH)?.virada, 'entrou virado');
  andaAte(e, 'principal2', sim);
  igual(vida(e, 1), v1 - 2, 'o Hacker bateu 2'); igual(mao(e), m0 + 1, 'saiu o Hacker, voltou o Urso e comprei 1'); igual(e.jogs[0].zonas.cemiterio.length, 0, 'sem descarte');
});

// ── White Lotus Tile ({4} artefato) ──
// "This artifact enters tapped. {T}: Add X mana of any one color, where X is the greatest number of creatures you control that have a creature type in common."
const WL = 'White Lotus Tile';
prova(WL, 'entra virado', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Wastes')], mao: [[0, WL]] }); conjura(e, WL); ok(objN(e, 0, WL).virada, 'virado');
});
// o {T} (X de uma cor pelo maior grupo com tipo em comum) está em `falta`: não se testa.
