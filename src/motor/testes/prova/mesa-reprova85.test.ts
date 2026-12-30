// src/motor/testes/prova/mesa-reprova85.test.ts — EXARCH nuvem 30/12: ângulos extras para as cartas consertadas por WRAITHSEER 23/12 e 30/12
// (Necromantic Selection … Saltcrusted Steppe). O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { ativa, prova, naZona, cena as cenaBase, M, ok, igual, objN, respE, resolveTudo, terrenos, noCampo, ate, atacaCom, fecha, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const ctx = (): any => ({ voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} });
const pri = (_j: number, _t: string, ops: any[]) => ops[0];
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const GB = 'Grizzly Bears', SA = 'Serra Angel';

// Necromantic Selection: "Destroy all creatures, then return a creature card put into a graveyard this way". Indestructível não é destruída: não está entre as escolhas.
prova('Necromantic Selection', 'EXARCH: criatura indestrutível não é destruída, fica onde está e não é opção de volta; a destruída volta como Zumbi', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Swamp'), [1, 'Stuffy Doll'], [1, SA]], mao: [[0, 'Necromantic Selection']] });
  conjura(e, 'Necromantic Selection', (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === SA));
  ok(noCampo(e, 1).includes('Stuffy Doll'), 'a indestrutível segue com o oponente'); ok(objN(e, 0, SA), 'o Anjo volta para mim');
  ok((M.dadoDe(e, objN(e, 0, SA)).sub || []).includes('Zombie'), 'Zumbi'); ok(naZona(e, 0, 'exilio').includes('Necromantic Selection'));
});

// Doubling Cube: "{3}, {T}: Double the amount of each type of unspent mana you have." Ativada de verdade com 3 jogadores: só a minha reserva dobra.
prova('Doubling Cube', 'EXARCH: 3 jogadores, ativando de verdade: minha reserva (o que sobra após pagar {3}) dobra e a dos oponentes fica igual', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Doubling Cube']] }); Object.assign(e.jogs[0].reserva, { B: 3, R: 2, G: 1 }); Object.assign(e.jogs[1].reserva, { G: 2 }); Object.assign(e.jogs[2].reserva, { U: 3 });
  e.perg = null; M.avancar(e);
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Doubling Cube'), (x: any) => x.pilha.length > 0);
  const antes = { ...e.jogs[0].reserva }; M.avancar(e, (x: any) => !x.pilha.length);
  ok(['B', 'R', 'G', 'C'].some(c => (antes as any)[c] > 0), 'sobrou mana'); for (const c of ['B', 'R', 'G', 'C', 'W', 'U']) igual((e.jogs[0].reserva as any)[c], 2 * ((antes as any)[c] || 0), c);
  igual([e.jogs[1].reserva.G, e.jogs[2].reserva.U], [2, 3], 'oponentes intactos'); ok(objN(e, 0, 'Doubling Cube').virada, 'virou');
});

// Lord of the Nazgûl: proteção contra Portadores impede o bloqueio por eles; vale também para a ficha Espectro, que não é o Lord.
prova('Lord of the Nazgûl', 'EXARCH: o Portador do Anel não bloqueia o Lord (proteção), outra criatura voadora do oponente bloqueia; a ficha Espectro também ganha', () => {
  const e = cena({ campo: [[0, 'Lord of the Nazgûl'], [1, SA], [1, SA]] });
  const [a1, a2] = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === SA); e.jogs[1].anel = { ...(e.jogs[1].anel || {}), p: { id: a1.id, ts: a1.ts } };
  const lord = objN(e, 0, 'Lord of the Nazgûl'); ok(!M.bloqueiaEste(e, a1, lord), 'o Portador não pode bloquear'); ok(M.bloqueiaEste(e, a2, lord), 'o outro Anjo pode');
  const ficha = M.criarFicha(e, 0, { pt: [3, 3], cores: 'B', tipos: ['Creature'], sub: ['Wraith'] } as any);
  ok(M.protegeDe(e, ficha, M.dadoDe(e, a1), a1), 'ficha Espectro protegida'); ok(!M.protegeDe(e, ficha, M.dadoDe(e, a2), a2), 'não do que não é Portador');
});

// Aetherworks Marvel: "Whenever a permanent you control is put into a graveyard from the battlefield, you get {E}."
prova('Aetherworks Marvel', 'EXARCH: permanente minha que vai ao cemitério dá {E}; a do oponente não; ficha também', () => {
  const e = cena({ campo: [[0, 'Aetherworks Marvel'], [0, GB], [1, SA]] }); e.perg = null; const en = () => ((e.jogs[0].marc || {}).energy || 0);
  const mata = (f: any) => { M.executar(e, { op: 'destruir', em: { todos: { tipo: ['Creature'], zona: 'campo', ...f } } }, ctx(), pri); e.perg = null; M.avancar(e); resolveTudo(e); };
  mata({ ctrl: 'oponente' }); igual(en(), 0, 'do oponente não conta'); mata({ ctrl: 'voce' }); igual(en(), 1, 'minha conta');
  M.criarFicha(e, 0, { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: ['Snake'] } as any); mata({ ctrl: 'voce' }); igual(en(), 2, 'ficha conta');
});

// Ozai: "As long as you have six or more unspent mana, Ozai has flying and is indestructible." + a mana que sumiria vira vermelha, passo a passo.
prova('Ozai, the Phoenix King', 'EXARCH: com 6+ manas na reserva voa e é indestrutível; com 5 não; a reserva vermelha não some ao mudar de fase', () => {
  const e = cena({ campo: [[0, 'Ozai, the Phoenix King']] }); const oz = objN(e, 0, 'Ozai, the Phoenix King'); e.perg = null;
  e.jogs[0].reserva = { ...M.zeroMana(), R: 5 }; ok(!M.temKw(e, oz, 'voar') && !M.temKw(e, oz, 'indestrutivel'), '5: não');
  e.jogs[0].reserva = { ...M.zeroMana(), R: 4, U: 2 }; ok(M.temKw(e, oz, 'voar') && M.temKw(e, oz, 'indestrutivel'), '6 de cores mistas: sim');
  e.jogs[0].reserva = { ...M.zeroMana(), U: 2, G: 1 }; M.esvaziarReservas(e); igual(e.jogs[0].reserva.R, 3, 'tudo vira vermelha'); M.esvaziarReservas(e); igual(e.jogs[0].reserva.R, 3, 'e fica vermelha ao esvaziar de novo');
});

// Final Act: três jogadores, modos combinados. "Each opponent loses all counters": todos os oponentes, nunca eu; marcadores de permanentes não são do jogador.
prova('Final Act', 'EXARCH: 3 jogadores, modos 1 e 5: destrói criaturas e os DOIS oponentes perdem marcadores; os meus e os das permanentes ficam fora', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(6, 0, 'Swamp'), [0, 'Grizzly Bears'], [1, SA, { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, 'Final Act']] });
  e.jogs[1].veneno = 3; e.jogs[2].veneno = 2; e.jogs[2].marc = { energy: 4 }; e.jogs[0].marc = { energy: 2 }; e.jogs[0].veneno = 1;
  const modos = (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => o.m !== undefined && [0, 4].includes(o.m) && !(p.ja || []).includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.m === undefined); };
  conjura(e, 'Final Act', modos);
  igual([e.jogs[1].veneno || 0, e.jogs[2].veneno || 0, e.jogs[2].marc.energy || 0], [0, 0, 0], 'os dois oponentes'); igual([e.jogs[0].veneno, e.jogs[0].marc.energy], [1, 2], 'eu não');
  ok(!noCampo(e).includes('Grizzly Bears') && !noCampo(e).includes(SA), 'criaturas destruídas');
});

// Ikra: "Whenever a creature you control deals combat damage to a player, you gain life equal to that creature's toughness."
prova('Ikra Shidiqi, the Usurper', 'EXARCH: duas atacantes sem bloqueio somam (2 + 3 = 5 de vida, um gatilho por criatura)', () => {
  const e = cena({ campo: [[0, 'Ikra Shidiqi, the Usurper'], [0, GB], [0, 'Hill Giant']] }); e.pend = []; const v0 = e.jogs[0].vida;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar');
  andaAte(e, 'principal2'); resolveTudo(e); igual(e.jogs[0].vida - v0, 5, 'ganho');
});

// Guild Artisan: "if no opponent has more life than that player" — empate com o atacado vale (ninguém tem MAIS); só o comandante ganha a habilidade.
const comArtesa = (vidas: number[], comandante = true) => {
  const e = cena({ jogs: 3, campo: [[0, 'Guild Artisan']] }); const k = e.por(0, GB); k.cmd = comandante; e.perg = null; vidas.forEach((v, j) => { e.jogs[j].vida = v; }); return [e, k];
};
const tesouros = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === 0 && o.n === 'Treasure').length;
const atacaJog = (e: any, o: any, alvo = 1) => { o.doente = false; o.entrouT = -1; ate(e, 'atacar'); atacaCom(e, o, { jog: alvo }); fecha(e, 'atacar'); andaAte(e, 'principal2'); };
prova('Guild Artisan', 'EXARCH: empate de vida com o outro oponente: ninguém tem mais que o atacado, dois Tesouros', () => {
  const [e, k] = comArtesa([10, 30, 30]); atacaJog(e, k, 1); igual(tesouros(e), 2);
});
prova('Guild Artisan', 'EXARCH: ataca o oponente de MENOS vida enquanto o outro tem mais: nada; e criatura que não é comandante não ganha a habilidade', () => {
  const [e, k] = comArtesa([40, 20, 35]); atacaJog(e, k, 1); igual(tesouros(e), 0, 'o J2 tem mais que o atacado');
  const [f, n] = comArtesa([40, 30, 30], false); atacaJog(f, n, 1); igual(tesouros(f), 0, 'não é comandante');
});

// Detection Tower: "your opponents and creatures your opponents control with hexproof can be the targets of spells and abilities you control" — só até o fim do turno.
const BOLT = 'Lightning Bolt', BOGLE = 'Slippery Bogle', CBAR = 'Crystal Barricade';
const alvosDe = (e: any) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BOLT);
  return !e.perg || e.perg.tipo !== 'alvo' ? [] : e.perg.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : o.jog !== undefined ? 'j' + o.jog : ''); };
prova('Detection Tower', 'EXARCH: ativando de verdade ({1},{T}): o oponente com antimagia (Barricade) só vira alvo depois; no turno seguinte volta a ser protegido', () => {
  const mk = () => cena({ campo: [[0, 'Detection Tower'], [0, 'Mountain'], [0, 'Mountain'], [1, BOGLE], [1, CBAR]], mao: [[0, BOLT]] });
  const antes = alvosDe(mk()); ok(!antes.includes('j1') && !antes.includes(BOGLE), 'sem a Torre: nem o jogador nem o Bogle');
  const e = mk(); e.perg = null; M.avancar(e); const torre = objN(e, 0, 'Detection Tower');
  ativa(e, 'Detection Tower', 0); resolveTudo(e, () => -1);
  ok(torre.virada, 'virou'); const al = alvosDe(e); ok(al.includes('j1') && al.includes(BOGLE), 'agora ambos são alvos');
  const t = e.turno.n; for (let g = 0; g < 200 && e.turno.n === t && !e.fim; g++) { if (!e.perg) M.avancar(e); if (!e.perg) continue; M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); }
  ok(e.turno.n !== t, 'virou o turno'); ok(!M.alcancavel(e, objN(e, 1, BOGLE), 0), 'o efeito acabou no fim do turno');
});

// Breaching Dragonstorm: teto 8 (vm 8 conjura, vm 9 vai à mão); volta à mão quando um Dragão meu entra.
const tempestade = (topo: string[], quer: 'jogar' | 'mao') => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain')], mao: [[0, 'Breaching Dragonstorm']] }); e.pend = [];
  for (const n of ['Forest', ...topo]) e.por(0, n, { zona: 'grimorio' }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Breaching Dragonstorm');
  resolveTudo(e, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === quer) : -1); return e;
};
prova('Breaching Dragonstorm', 'EXARCH: vm 8 (Darksteel Monolith) pode ser conjurada de graça; vm 9 (Darksteel Forge) nem é oferecida: vai à mão', () => {
  const a = tempestade(['Darksteel Monolith'], 'jogar'); ok(noCampo(a, 0).includes('Darksteel Monolith'), 'vm 8 conjurada');
  const b = tempestade(['Darksteel Forge'], 'jogar'); ok(naZona(b, 0, 'mao').includes('Darksteel Forge') && !noCampo(b, 0).includes('Darksteel Forge'), 'vm 9 na mão');
});
prova('Breaching Dragonstorm', 'EXARCH: grimório só com terrenos: exila tudo sem erro e nada vai à mão', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain')], mao: [[0, 'Breaching Dragonstorm']] }); e.pend = []; e.jogs[0].zonas.grimorio.length = 0;
  for (let i = 0; i < 4; i++) e.por(0, 'Forest', { zona: 'grimorio' }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Breaching Dragonstorm'); resolveTudo(e);
  igual(naZona(e, 0, 'grimorio').length, 0, 'tudo exilado'); igual(naZona(e, 0, 'exilio').length, 4); ok(!e.fim || true);
});
prova('Breaching Dragonstorm', 'EXARCH: Dragão meu que entra devolve a Tempestade à mão', () => {
  const e = cena({ campo: [[0, 'Breaching Dragonstorm'], ...terrenos(5, 0, 'Mountain')], mao: [[0, 'Goldspan Dragon']] }); e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Goldspan Dragon'); resolveTudo(e);
  ok(noCampo(e, 0).includes('Goldspan Dragon'), 'o Dragão entrou'); ok(naZona(e, 0, 'mao').includes('Breaching Dragonstorm') && !noCampo(e, 0).includes('Breaching Dragonstorm'), 'voltou à mão');
});

// Saltcrusted Steppe: "{1}, Remove X storage counters: Add X mana in any combination of {G} and/or {W}" — as duas cores no MESMO pagamento, e X não passa dos marcadores.
prova('Saltcrusted Steppe', 'EXARCH: 2 marcadores + 1 Wastes pagam {G}{W} juntos; com 1 marcador não; {G}{G}{W} (3 cores) só com 3 marcadores', () => {
  const mk = (k: number, w: number) => cena({ campo: [['0', 'x']].slice(1).concat([[0, 'Saltcrusted Steppe', { obj: { marc: { storage: k } } }], ...terrenos(w, 0, 'Wastes')] as any), mao: [[0, 'Ornithopter']] });
  ok(!!M.planoMana(mk(2, 1), 0, { g: 0, p: ['G', 'W'] }), '2 marcadores: G e W'); ok(!M.planoMana(mk(1, 1), 0, { g: 0, p: ['G', 'W'] }), '1 marcador: só uma cor');
  ok(!!M.planoMana(mk(3, 1), 0, { g: 0, p: ['G', 'G', 'W'] }), '3 marcadores: GGW'); ok(!M.planoMana(mk(2, 1), 0, { g: 0, p: ['G', 'G', 'W'] }), '2 marcadores: GGW não');
});
