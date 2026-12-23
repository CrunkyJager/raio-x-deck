// src/motor/testes/prova/mesa-spirit23-3.test.ts — SPIRITSEER nuvem 23/12: 10 cartas pedidas por jogadores (split, aftermath, Room, dupla face).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ativa, podeConjurar, andaAte } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const virados = (e: any, n: string) => e.campo.filter((id: number) => e.objs[id].n === n && e.objs[id].virada).length;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const doCem = (e: any, n: string, j = 0) => e.jogs[j].zonas.cemiterio.map((id: number) => e.objs[id]).find((o: any) => o.n === n);
/** conjura a metade (face 'esq' = a da esquerda; 0 = a outra) da carta n que está na mão ou no cemitério */
const metade = (e: any, n: string, face: any, f = (_p: any) => -1) => {
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f);
};
const facesOfertadas = (e: any, n: string, zona: string) => {
  if (!e.perg) M.avancar(e);
  return e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona).map((o: any) => o.face ?? null);
};
const SW = 'Swamp', IS = 'Island', MT = 'Mountain', FO = 'Forest', PL = 'Plains', GB = 'Grizzly Bears', HG = 'Hill Giant';

// ── Rags // Riches ({2}{B}{B} // {5}{U}{U}, aftermath). Riches ("cada oponente escolhe") está em falta: não se testa ──
const RG = 'Rags';
prova('Rags', 'All creatures get -2/-2 until end of turn: o Urso (2/2) dos dois lados morre, o Gigante (3/3) fica 1/1 e volta a 3/3 depois', () => {
  const e = cena({ campo: [...terrenos(4, 0, SW), [0, GB], [1, GB], [1, HG]], mao: [[0, RG]] });
  igual(facesOfertadas(e, RG, 'mao'), ['esq'], 'da mão só Rags (Riches é aftermath)');
  metade(e, RG, 'esq'); igual(virados(e, SW), 4, 'paguei {2}{B}{B}');
  ok(!noCampo(e).includes(GB), 'os dois Ursos morreram'); igual(pt(e, objN(e, 1, HG)), [1, 1], 'Gigante -2/-2');
  ok(naZona(e, 0, 'cemiterio').includes(RG), 'Rags no cemitério');
  M.mover(e, objN(e, 1, HG).id, 'mao'); M.mover(e, e.jogs[1].zonas.mao.find((id: number) => e.objs[id].n === HG)!, 'campo');
  igual(pt(e, objN(e, 1, HG)), [3, 3], 'objeto novo não é afetado (o efeito vale só para as que estavam)');
});

// ── Refuse // Cooperate ({3}{R} // {2}{U}, aftermath) ──
const RF = 'Refuse';
prova('Refuse', 'Refuse deals damage to target spell\'s controller equal to that spell\'s mana value: Gigante (vm 4) na pilha = 4 em quem o conjurou', () => {
  const e = cena({ campo: terrenos(8, 0, MT), mao: [[0, HG], [0, RF]] }); const v0 = vida(e, 0), v1 = vida(e, 1);
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === HG);
  ok(e.pilha.some((id: number) => e.objs[id].n === HG), 'Gigante na pilha');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RF && o.face === 'esq'); resolveTudo(e, alvoN(e, HG));
  igual(vida(e, 0), v0 - 4, 'o controlador da mágica (eu) leva 4'); igual(vida(e, 1), v1, 'o oponente não');
  ok(noCampo(e, 0).includes(HG), 'a mágica alvo não é anulada'); ok(naZona(e, 0, 'cemiterio').includes(RF));
});
prova('Refuse', 'Cooperate (aftermath, do cemitério): copia o Lightning Bolt; a cópia também acerta o oponente (6 no total) e Refuse vai para o exílio', () => {
  const e = cena({ campo: [...terrenos(1, 0, MT), ...terrenos(3, 0, IS), [0, RF, { zona: 'cemiterio' }]], mao: [[0, 'Lightning Bolt']] }); const v1 = vida(e, 1);
  igual(facesOfertadas(e, RF, 'cemiterio'), [], 'sem mágica na pilha Cooperate não tem alvo');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
  if (e.perg.tipo === 'alvo') respE(e, (o: any) => o.jog === 1);
  igual(facesOfertadas(e, RF, 'cemiterio'), [0], 'com o Bolt na pilha: do cemitério só Cooperate');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RF && o.face === 0);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1 || (o.o !== undefined && e.objs[o.o].n === 'Lightning Bolt')) : -1);
  igual(vida(e, 1), v1 - 6, 'Bolt + cópia'); ok(naZona(e, 0, 'exilio').includes(RF), 'Refuse exilada');
});

// ── Restricted Office // Lecture Hall (Room: {2}{W}{W} // {5}{U}{U}) ──
const RO = 'Restricted Office';
prova('Restricted Office', 'When you unlock this door, destroy all creatures with power 3 or greater: os Gigantes (meu e do oponente) morrem, o Urso fica', () => {
  const e = cena({ campo: [...terrenos(4, 0, PL), [0, HG], [1, HG], [1, GB]], mao: [[0, RO]] });
  metade(e, RO, 'esq'); igual(virados(e, PL), 4, 'paguei {2}{W}{W}');
  ok(!noCampo(e).includes(HG), 'os Gigantes morreram'); ok(noCampo(e, 1).includes(GB), 'o Urso (poder 2) fica'); ok(objN(e, 0, RO).portas.e, 'porta destrancada');
});
prova('Restricted Office', 'Lecture Hall: Other permanents you control have hexproof (as minhas outras, não a própria Room nem as do oponente)', () => {
  const e = cena({ campo: [...terrenos(7, 0, IS), [0, GB], [1, GB]], mao: [[0, RO]] });
  metade(e, RO, 0); const r = objN(e, 0, RO); ok(r.portas.d && !r.portas.e, 'só a Lecture Hall destrancada');
  ok(M.temKw(e, objN(e, 0, GB), 'antimagia'), 'meu Urso tem hexproof'); ok(M.temKw(e, objN(e, 0, IS), 'antimagia'), 'meu terreno também');
  ok(!M.temKw(e, r, 'antimagia'), 'a própria Room não'); ok(!M.temKw(e, objN(e, 1, GB), 'antimagia'), 'o do oponente não');
  const s = cena({ campo: [...terrenos(4, 0, PL), [0, GB]], mao: [[0, RO]] }); metade(s, RO, 'esq');
  ok(!M.temKw(s, objN(s, 0, GB), 'antimagia'), 'controle: só a porta Restricted Office não dá hexproof');
});

// ── Mystic Skull // Mystic Monstrosity ({2} artefato; transforma em 5/6) ──
const MS = 'Mystic Skull', EL = 'Llanowar Elves';
prova('Mystic Skull', '{1}, {T}: Add one mana of any color: com uma Montanha conjuro Llanowar Elves ({G}); sem a Caveira não', () => {
  const e = cena({ campo: [[0, MS], [0, MT]], mao: [[0, EL]] }); ok(podeConjurar(e, EL), 'pode conjurar com a Caveira');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === EL); resolveTudo(e);
  ok(noCampo(e, 0).includes(EL), 'Elfo no campo'); ok(objN(e, 0, MS).virada && objN(e, 0, MT).virada, 'Caveira e Montanha viradas');
  const s = cena({ campo: [[0, MT]], mao: [[0, EL]] }); ok(!podeConjurar(s, EL), 'controle: sem a Caveira não há {G}');
});
prova('Mystic Skull', '{5}, {T}: Transform: vira Mystic Monstrosity 5/6 artefato criatura; Lands you control have "{T}: Add one mana of any color" (a Montanha paga o {G})', () => {
  const e = cena({ campo: [[0, MS], ...terrenos(6, 0, MT)], mao: [[0, EL]] });
  ativa(e, MS, 0); resolveTudo(e);
  const o = e.objs[e.campo.find((id: number) => e.objs[id].dono === 0 && /^Mystic/.test(e.objs[id].n))!];
  ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Artifact'), 'artefato criatura'); igual(pt(e, o), [5, 6]);
  igual(virados(e, MT), 5, 'paguei {5}'); ok(podeConjurar(e, EL), 'a Montanha que sobrou dá {G}');
  respE(e, (x: any) => x.a === 'conjurar' && e.objs[x.id].n === EL); resolveTudo(e); ok(noCampo(e, 0).includes(EL));
  ok(!podeConjurar(cena({ campo: [[1, MS], ...terrenos(1, 0, MT)], mao: [[0, EL]] }), EL), 'controle: Caveira do oponente não dá nada');
});

// ── Never // Return ({1}{B}{B} // {3}{B}, aftermath) ──
const NV = 'Never';
prova('Never', 'Destroy target creature or planeswalker: o Gigante do oponente morre', () => {
  const e = cena({ campo: [...terrenos(3, 0, SW), [1, HG]], mao: [[0, NV]] });
  metade(e, NV, 'esq', alvoN(e, HG, 1)); ok(naZona(e, 1, 'cemiterio').includes(HG), 'Gigante destruído'); ok(naZona(e, 0, 'cemiterio').includes(NV));
});
prova('Never', 'Return (aftermath): exile target card from a graveyard, create a 2/2 black Zombie; Never vai para o exílio', () => {
  const e = cena({ campo: [...terrenos(4, 0, SW), [0, NV, { zona: 'cemiterio' }], [1, HG, { zona: 'cemiterio' }]] });
  igual(facesOfertadas(e, NV, 'cemiterio'), [0], 'do cemitério só Return');
  metade(e, NV, 0, alvoN(e, HG, 1)); ok(naZona(e, 1, 'exilio').includes(HG), 'carta do cemitério do oponente exilada');
  const z = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ficha && o.ctrl === 0)!; ok(z, 'ficha criada');
  igual(pt(e, z), [2, 2]); ok(M.dadoDe(e, z).sub.includes('Zombie'), 'Zumbi'); ok(naZona(e, 0, 'exilio').includes(NV), 'Never exilada');
});

// ── Pure // Simple ({1}{R}{G} // {1}{G}{W}) ──
const PU = 'Pure', CM = 'Corpsejack Menace';
prova('Pure', 'Destroy target multicolored permanent: o Corpsejack Menace (BG) é alvo e morre; o Urso (só verde) não pode ser alvo', () => {
  const e = cena({ campo: [...terrenos(2, 0, FO), ...terrenos(1, 0, MT), [1, CM], [1, GB]], mao: [[0, PU]] }); let vistos: string[] = [];
  metade(e, PU, 'esq', (p: any) => { if (p.tipo !== 'alvo') return -1; vistos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, CM)(p); });
  ok(!vistos.includes(GB), 'Urso não é alvo: ' + vistos); ok(naZona(e, 1, 'cemiterio').includes(CM), 'Menace destruído'); ok(noCampo(e, 1).includes(GB));
});
prova('Pure', 'Simple: Destroy all Auras and Equipment (o Rancor e o Bonesplitter saem; o Urso fica)', () => {
  const e = cena({ campo: [...terrenos(2, 0, FO), ...terrenos(1, 0, PL), [0, GB], [1, 'Bonesplitter'], [0, 'Rancor', { obj: {} }]], mao: [[0, PU]] });
  const ur = objN(e, 0, GB), ra = objN(e, 0, 'Rancor'); (ra as any).anexo = { id: ur.id, ts: ur.ts };
  ok(podeConjurar(e, PU), 'Simple conjurável'); ok(noCampo(e).includes('Rancor') && noCampo(e).includes('Bonesplitter'), 'antes: Aura presa e Equipamento no campo'); igual(pt(e, ur), [4, 2], 'Rancor dá +2/+0');
  metade(e, PU, 0); ok(!noCampo(e).includes('Bonesplitter'), 'Equipamento destruído'); ok(!noCampo(e).includes('Rancor'), 'Aura destruída');
  ok(noCampo(e, 0).includes(GB), 'a criatura fica');
});

// ── Invert // Invent ({U/R} // {4}{U}{R}) ──
const IV = 'Invert';
prova('Invert', 'Switch the power and toughness of each of up to two target creatures: Ornithopter 0/2 vira 2/0 e morre; Winding Constrictor 2/3 vira 3/2 até o fim do turno', () => {
  const WC = 'Winding Constrictor', e = cena({ campo: [[0, IS], [1, 'Ornithopter'], [1, WC]], mao: [[0, IV]] }); const quero = ['Ornithopter', WC];
  metade(e, IV, 'esq', (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === quero[0]); if (k >= 0) { quero.shift(); return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  igual(quero, [], 'escolhi os dois alvos'); ok(naZona(e, 1, 'cemiterio').includes('Ornithopter'), 'Ornithopter 2/0 morreu');
  igual(pt(e, objN(e, 1, WC)), [3, 2], 'Constrictor 3/2'); andaAte(e, 'limpeza'); M.avancar(e); igual(pt(e, objN(e, 1, WC)), [2, 3], 'volta a 2/3 depois do turno');
});
prova('Invert', 'Invent: busca um instantâneo e/ou um feitiço no grimório e põe na mão, depois embaralha', () => {
  const e = cena({ campo: [...terrenos(4, 0, IS), ...terrenos(2, 0, MT)], mao: [[0, IV]] }); e.por(0, 'Opt', { zona: 'grimorio' }); e.por(0, 'Divination', { zona: 'grimorio' });
  metade(e, IV, 0); igual([naZona(e, 0, 'mao').includes('Opt'), naZona(e, 0, 'mao').includes('Divination')], [true, true], 'os dois na mão');
  ok(!naZona(e, 0, 'grimorio').includes('Opt'), 'saiu do grimório'); ok(naZona(e, 0, 'cemiterio').includes(IV));
});

// ── Leave // Chance ({1}{W} instantâneo // {3}{R} feitiço, aftermath) ──
const LV = 'Leave';
prova('Leave', 'Return any number of target permanents you own to your hand: devolvo meu Urso e meu Gigante (o do oponente nem é alvo)', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL), [0, GB], [0, HG], [1, GB]], mao: [[0, LV]] }); const vistos: number[] = []; const quero = [GB, HG];
  metade(e, LV, 'esq', (p: any) => {
    if (p.tipo !== 'alvo') return -1; vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].ctrl));
    const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 0 && e.objs[o.o].n === quero[0]); if (k >= 0) { quero.shift(); return k; } return p.ops.findIndex((o: any) => o.a === 'pronto');
  });
  ok(!vistos.includes(1), 'permanente do oponente não é alvo'); igual(naZona(e, 0, 'mao').sort(), [GB, HG].sort(), 'os dois voltaram para a mão');
  ok(noCampo(e, 1).includes(GB), 'o do oponente fica'); ok(naZona(e, 0, 'cemiterio').includes(LV), 'Leave no cemitério (a metade de cima não exila)');
});
prova('Leave', 'Leave é instantâneo: dá para conjurar no turno do oponente', () => {
  ok(M.carta('Leave').tipos.includes('Instant'), 'metade de cima instantânea'); ok(M.carta('Leave').faces[0].tipos.includes('Sorcery'), 'Chance é feitiço');
});
prova('Leave', 'Chance (aftermath, feitiço): Discard any number of cards, then draw that many cards (descarto duas, compro duas); Leave vai para o exílio', () => {
  const e = cena({ campo: [...terrenos(4, 0, MT), [0, LV, { zona: 'cemiterio' }]], mao: [[0, GB], [0, HG]] });
  igual(facesOfertadas(e, LV, 'cemiterio'), [0], 'do cemitério só Chance');
  metade(e, LV, 0, (p: any) => p.tipo === 'descartar' ? (p.ops.findIndex((o: any) => o.a === 'descartar') >= 0 ? p.ops.findIndex((o: any) => o.a === 'descartar') : p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto')) : -1);
  ok(naZona(e, 0, 'exilio').includes(LV), 'Leave exilada'); igual(naZona(e, 0, 'cemiterio').sort(), [GB, HG].sort(), 'descartei as duas');
  igual(naZona(e, 0, 'mao'), ['Wastes', 'Wastes'], 'e comprei duas');
  const s = cena({ campo: [...terrenos(4, 0, MT), [0, LV, { zona: 'cemiterio' }]], mao: [[0, GB], [0, HG]] });
  metade(s, LV, 0, (p: any) => p.tipo === 'descartar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1);
  igual(naZona(s, 0, 'mao').sort(), [GB, HG].sort(), 'descartar zero: compra zero');
});

// ── Moldering Gym // Weight Room (Room: {2}{G} // {5}{G}). Weight Room (manifest dread): mesa-wraith23-8.test.ts ──
const MG = 'Moldering Gym';
prova('Moldering Gym', 'When you unlock this door, search for a basic land, put it onto the battlefield tapped (Wastes do grimório)', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, MG]] }); const t0 = e.campo.filter((id: number) => e.objs[id].n === 'Wastes').length;
  metade(e, MG, 'esq'); const w = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === 'Wastes' && o.ctrl === 0);
  igual(w.length, t0 + 1, 'um terreno básico entrou'); ok(w[0].virada, 'entrou virado'); ok(objN(e, 0, MG).portas.e && !objN(e, 0, MG).portas.d, 'só a porta Moldering Gym');
});

// ── Mouth // Feed ({2}{G} // {3}{G}, aftermath) ──
const MO = 'Mouth';
prova('Mouth', 'Create a 3/3 green Hippo creature token', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, MO]] }); metade(e, MO, 'esq');
  const h = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ficha && o.ctrl === 0)!; ok(h, 'ficha');
  igual(pt(e, h), [3, 3]); ok(M.dadoDe(e, h).sub.includes('Hippo'), 'Hipopótamo'); ok(M.dadoDe(e, h).cores.includes('G'), 'verde');
});
prova('Mouth', 'Feed (aftermath): Draw a card for each creature you control with power 3 or greater (Gigante 3/3 e Gigante = 2; o Urso não; o do oponente não)', () => {
  const e = cena({ campo: [...terrenos(4, 0, FO), [0, HG], [0, HG], [0, GB], [1, HG], [0, MO, { zona: 'cemiterio' }]] }); const m0 = mao(e);
  igual(facesOfertadas(e, MO, 'cemiterio'), [0], 'do cemitério só Feed');
  metade(e, MO, 0); igual(mao(e), m0 + 2, 'compro 2'); ok(naZona(e, 0, 'exilio').includes(MO), 'Mouth exilada');
});
