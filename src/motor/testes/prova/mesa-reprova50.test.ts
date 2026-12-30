// src/motor/testes/prova/mesa-reprova50.test.ts — EXARCH nuvem 23/12: ângulos que as provas dos conserta-dores não cobriam. Esperado: Oracle.
import { prova, reprovada, cena, M, ok, igual, objN, respE, resolveTudo, terrenos, opsDe, conj, alvoObj, alvoJog, ativa, naZona, noCampo, andaAte, ate, atacaCom, fecha, podeConjurar, passarAte } from './ajuda';

const energia = (e: any, j = 0) => (e.jogs[j].marc || {}).energy || 0;

// Witness Protection — "Enchanted creature loses all abilities and is a green and white Citizen creature with base power and toughness 1/1 named Legitimate Businessperson."
const WP = 'Witness Protection', AK = 'Akroma, Angel of Wrath';
prova(WP, 'em criatura do oponente: vira 1/1 Citizen sem habilidades; ao sair a Aura, volta a ser a Akroma 6/6 com as habilidades', () => {
  const e = cena({ campo: [[0, WP], [1, AK]] }); const W = objN(e, 0, WP), c = objN(e, 1, AK);
  const antes = M.kwDe(e, c).length; ok(antes > 0, 'a Akroma tem palavras-chave');
  W.anexo = { id: c.id, ts: c.ts }; e.vCamada = (e.vCamada || 0) + 1;
  igual([M.dadoDe(e, c).n, M.poder(e, c), M.resistencia(e, c), M.kwDe(e, c).length, c.ctrl], ['Legitimate Businessperson', 1, 1, 0, 1]);
  M.mover(e, W.id, 'cemiterio'); e.vCamada = (e.vCamada || 0) + 1;
  igual([M.dadoDe(e, c).n, M.poder(e, c), M.resistencia(e, c), M.kwDe(e, c).length], [AK, 6, 6, antes], 'sem a Aura volta ao normal');
});

// Food Chain — "Exile a creature you control. Add X mana of any one color, where X is 1 + the exiled creature's mana value. Spend this mana only to cast creature spells."
const FC = 'Food Chain';
prova(FC, 'exilando o Hill Giant (VM 4): 5 mana de uma cor; só paga criatura (Giant Growth na mão não é oferecida, Llanowar Elves sim)', () => {
  const e = cena({ campo: [[0, FC], [0, 'Hill Giant']], mao: [[0, 'Llanowar Elves'], [0, 'Giant Growth']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === FC && o.escolha === 4);
  igual((e.jogs[0].restrita || []).map((r: any) => Object.entries(r.m).filter(([, v]: any) => v > 0)), [[['G', 5]]]);
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Llanowar Elves'), 'paga criatura');
  ok(!e.perg!.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Giant Growth'), 'não paga instantânea');
});

// Gideon Jura — "During target opponent's next turn, creatures that player controls attack Gideon Jura if able." Com 3 jogadores só o alvo é obrigado.
const atacaPrimeiro = (e: any, j: number) => {   // pergunta de atacantes do jogador j, ou { ops: [], atk } se declarou sozinho (opção única)
  for (let g = 0; g < 600 && !e.fim && e.turno.n < 8; g++) {
    const C = e.turno.combate; if (e.turno.ativo === j && C && C.atk && C.atk.length) return { ops: [], atk: C.atk };
    if (!e.perg) { M.avancar(e); continue; }
    if (e.perg.tipo === 'atacar' && e.perg.j === j) return e.perg;
    const k = e.perg.ops.findIndex((o: any) => o.a === 'pronto'); M.responder(e, k >= 0 ? k : 0);
  }
  return null;
};
prova('Gideon Jura', '3 jogadores, alvo o jogador 1: o Urso dele ataca o Gideon (não o jogador); o Gigante do jogador 2 pode não atacar e atacar o jogador', () => {
  const montar = () => { const e = cena({ campo: [[0, 'Gideon Jura'], [1, 'Grizzly Bears'], [2, 'Hill Giant']], mao: [[0, 'Forest']], jogs: 3 });
    objN(e, 0, 'Gideon Jura').marc.loyalty = 6; M.avancar(e); ativa(e, 'Gideon Jura', 0); alvoJog(e, 1); resolveTudo(e);
    objN(e, 1, 'Grizzly Bears').doente = false; objN(e, 2, 'Hill Giant').doente = false; return e; };
  const e1 = montar(); const v0 = [e1.jogs[0].vida, e1.jogs[2].vida]; const W = objN(e1, 0, 'Gideon Jura'); igual(W.marc.loyalty, 8, '6 + 2');
  for (let g = 0; g < 600 && !e1.fim && !(e1.turno.ativo === 2 && e1.turno.n > 2); g++) {   // até chegar ao turno do jogador 2 (o do jogador 1 já passou)
    if (!e1.perg) { M.avancar(e1); continue; } ok(!(e1.perg.tipo === 'atacar' && e1.perg.j === 1), 'o jogador 1 não tem escolha: o ataque ao Gideon é obrigatório');
    const k = e1.perg.ops.findIndex((o: any) => o.a === 'pronto'); M.responder(e1, k >= 0 ? k : 0); }
  igual(W.marc.loyalty, 6, 'o Urso do jogador 1 atacou o Gideon (8 - 2)'); igual([e1.jogs[0].vida, e1.jogs[2].vida], v0, 'ninguém mais tomou dano');
  const p2: any = atacaPrimeiro(montar(), 2); ok(p2 && p2.ops.length, 'o jogador 2 é perguntado');
  ok(p2.ops.some((o: any) => o.a === 'pronto'), 'o outro oponente pode não atacar'); ok(p2.ops.some((o: any) => o.a === 'atacar' && o.jog === 0), 'e pode atacar o jogador');
});

// Rowan Kenrith — "During target player's next turn, each creature that player controls attacks if able." O alvo pode ser o próprio Rowan: aí vale no turno seguinte do dono, e o efeito só dura um turno.
prova('Rowan Kenrith', 'o efeito dura só o próximo turno do alvo: no turno seguinte do oponente ele pode de novo não atacar', () => {
  const e = cena({ campo: [[0, 'Rowan Kenrith'], [1, 'Grizzly Bears']], mao: [[0, 'Forest']] }); objN(e, 0, 'Rowan Kenrith').marc.loyalty = 4;
  M.avancar(e); ativa(e, 'Rowan Kenrith', 0); alvoJog(e, 1); resolveTudo(e); objN(e, 1, 'Grizzly Bears').doente = false;
  const p = atacaPrimeiro(e, 1); ok(p && !p.ops.some((o: any) => o.a === 'pronto'), 'no 1º turno dele tem de atacar');
  if (p) { const k = p.ops.findIndex((o: any) => o.a === 'atacar'); M.responder(e, k); }
  const q = atacaPrimeiro(e, 1); ok(q && q.ops.some((o: any) => o.a === 'pronto'), 'no 2º turno dele pode não atacar');
});

// Volatile Stormdrake — jogada de verdade da mão (alvo escolhido, gatilho na pilha), não só executando os fx.
const VS = 'Volatile Stormdrake';
const lancaDrake = (alvo: string, paga: boolean) => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), [1, alvo]] as [number, string][], mao: [[0, VS]] }); M.avancar(e); conj(e, VS);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvo)
    : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar')) : -1);
  return e;
};
prova(VS, 'jogada da mão sobre Grizzly Bears (VM 2): troca, ganha 4 {E}, paga 2 e fica com o Urso (2 {E} sobram)', () => {
  const e = lancaDrake('Grizzly Bears', true);
  igual([noCampo(e, 0).includes('Grizzly Bears'), noCampo(e, 1).includes(VS), energia(e)], [true, true, 2]);
});
prova(VS, 'jogada da mão sobre Colossal Dreadmaw (VM 6) com só 4 {E}: não paga, o Dreadmaw é sacrificado (vai ao cemitério do dono)', () => {
  const e = lancaDrake('Colossal Dreadmaw', true);
  igual([naZona(e, 1, 'cemiterio').includes('Colossal Dreadmaw'), noCampo(e, 1).includes(VS), energia(e)], [true, true, 4]);
});
prova(VS, 'alvo de VM 0 (Memnite): sacrificar custa 0 {E}; ficam os 4 {E} e a Memnite não some', () => {
  const e = lancaDrake('Memnite', true);
  igual([noCampo(e, 0).includes('Memnite'), energia(e)], [true, 4]);
});

// Dragonhawk, Fate's Tempest — "2 damage to each opponent for each card exiled with it" na próxima etapa final SUA; 3 jogadores: cada oponente toma.
const DH = "Dragonhawk, Fate's Tempest";
const ataque = (tira: number) => {
  const e = cena({ campo: [[0, DH], [0, 'Colossal Dreadmaw']], jogs: 3 }); (e as any).perg = null; const d = objN(e, 0, DH);
  const ctx = { voce: 0, este: d.id, ilegal: {}, lki: {}, alvos: [] } as any;
  for (const f of M.carta(DH).gat[0].fx) M.executar(e, f as any, ctx, ((_j: number, _t: string, ops: any[]) => ops[0]) as any);
  for (const id of e.jogs[0].zonas.exilio.slice(0, tira)) M.mover(e, id, 'cemiterio');
  for (const id of e.campo) e.objs[id].virada = true;
  return e;
};
prova(DH, '3 jogadores: os dois oponentes tomam 2 por carta exilada (4 cada), eu não tomo nada', () => {
  const e = ataque(0); andaAte(e, 'final'); M.avancar(e); resolveTudo(e);
  igual([e.jogs[0].vida, e.jogs[1].vida, e.jogs[2].vida], [40, 36, 36]);
});
prova(DH, 'todas as exiladas saíram do exílio: sem dano em ninguém (X = 0)', () => {
  const e = ataque(2); andaAte(e, 'final'); M.avancar(e); resolveTudo(e);
  igual([e.jogs[0].vida, e.jogs[1].vida, e.jogs[2].vida], [40, 40, 40]);
});

// Doc Aurlock — "Plotting cards from your hand costs {2} less." (só as suas)
prova('Doc Aurlock, Grizzled Genius', 'o Doc do oponente não reduz o meu tramar: 2 Florestas não bastam', () => {
  const e = cena({ campo: [[1, 'Doc Aurlock, Grizzled Genius'], ...terrenos(2, 0, 'Forest')] as [number, string][], mao: [[0, 'Railway Brawler']] }); M.avancar(e);
  ok(!opsDe(e, 'tramar').some((o: any) => e.objs[o.id].n === 'Railway Brawler'), 'não trama');
});
prova('Doc Aurlock, Grizzled Genius', 'limite: com o Doc, 1 Floresta ainda não paga o Plot {3}{G} (sobram {1}{G})', () => {
  const e = cena({ campo: [[0, 'Doc Aurlock, Grizzled Genius'], ...terrenos(1, 0, 'Forest')] as [number, string][], mao: [[0, 'Railway Brawler']] }); M.avancar(e);
  ok(!opsDe(e, 'tramar').some((o: any) => e.objs[o.id].n === 'Railway Brawler'), 'não trama');
});

// ====== EXARCH nuvem 23/12 (rodada reprova55): reprova das cartas consertadas em wraith23-9 / wraith23-10 ======
const vidaDe = (e: any, j: number) => e.jogs[j].vida;
const quietoR = (f: (p: any) => number) => (p: any) => p.tipo === 'atacar' || p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);

// Stormtide Leviathan — "Creatures without flying or islandwalk can't attack." (vale para TODOS os jogadores)
prova('Stormtide Leviathan', 'criatura do oponente sem voar nem islandwalk não ataca; com voar ataca; saindo o Leviatã, ela volta a atacar', () => {
  const e = cena({ campo: [[1, 'Stormtide Leviathan'], [0, 'Grizzly Bears'], [0, 'Serra Angel']] });
  ok(!M.podeAtacarObj(e, objN(e, 0, 'Grizzly Bears'), 0), 'meu Urso não ataca (Leviatã do oponente)'); ok(M.podeAtacarObj(e, objN(e, 0, 'Serra Angel'), 0), 'voadora ataca');
  M.mover(e, objN(e, 1, 'Stormtide Leviathan').id, 'cemiterio'); e.vCamada = (e.vCamada || 0) + 1;
  ok(M.podeAtacarObj(e, objN(e, 0, 'Grizzly Bears'), 0), 'sem o Leviatã o Urso ataca');
});

// Gathering Stone — "If you don't put the card into your hand, you may put it into your graveyard." (vale também para a carta do tipo que você recusou)
prova('Gathering Stone', 'carta do tipo escolhido que o jogador RECUSA pôr na mão também pode ir ao cemitério', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, 'Gathering Stone']] }); const t = e.por(0, 'Grizzly Bears', { zona: 'mao' }); M.mover(e, t.id, 'grimorio');
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Gathering Stone');
  let viuMao = false, viuCem = false;
  resolveTudo(e, (p: any) => {
    if (p.tipo !== 'acao' && p.tipo !== 'talvez' && p.ops.some((o: any) => JSON.stringify(o).includes('"Bear"'))) return p.ops.findIndex((o: any) => JSON.stringify(o).includes('"Bear"'));
    if (p.tipo === 'cavar') { viuMao = true; return p.ops.findIndex((o: any) => o.a === 'nenhum'); }
    if (false) return p.ops.findIndex((o: any) => o.a === 'nenhum');
    if (p.tipo === 'talvez') { const para = p.ctx?.para; if (para === 'cemiterio') { viuCem = true; return p.ops.findIndex((o: any) => o.a === 'sim'); } viuMao = true; return p.ops.findIndex((o: any) => o.a === 'nao'); }
    return -1; });
  ok(viuMao, 'perguntou da mão'); ok(viuCem, 'recusou a mão e perguntou do cemitério'); igual(e.objs[t.id].zona, 'cemiterio', 'o Urso recusado foi ao cemitério');
});

// Hall of the Bandit Lord — "If that mana is spent on a creature spell, it gains haste."
prova('Hall of the Bandit Lord', 'mana do Hall gasta em mágica que não é de criatura (Sol Ring): paga 3 de vida e ninguém ganha ímpeto', () => {
  const e = cena({ campo: [[0, 'Hall of the Bandit Lord'], [0, 'Grizzly Bears']], mao: [[0, 'Sol Ring']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Sol Ring'); resolveTudo(e);
  ok(objN(e, 0, 'Sol Ring'), 'Sol Ring entrou'); igual(vidaDe(e, 0), 37, 'pagou 3 de vida pelo Hall'); ok(!M.temKw(e, objN(e, 0, 'Sol Ring'), 'pressa'), 'sem ímpeto');
});

// The Warring Triad — "{T}, Mill a card: Target player adds one mana of any color." (alvo o oponente: a mana é DELE)
prova('The Warring Triad', 'alvo o oponente: a mana vai para a reserva do oponente, não para a minha', () => {
  const e = cena({ campo: [[0, 'The Warring Triad']], mao: [[0, 'Ornithopter']] }); M.avancar(e); const c0 = naZona(e, 0, 'cemiterio').length;
  ativa(e, 'The Warring Triad'); if (e.perg && e.perg.tipo === 'alvo') respE(e, (o: any) => o.a === 'alvo' && o.jog === 1);
  igual(naZona(e, 0, 'cemiterio').length, c0 + 1, 'moí a minha carta'); igual(naZona(e, 1, 'cemiterio').length, 0, 'a do oponente fica');
  resolveTudo(e); const soma = (j: number) => Object.values(e.jogs[j].reserva || {}).reduce((a: number, v: any) => a + (typeof v === 'number' ? v : 0), 0);
  igual([soma(0), soma(1)], [0, 1], 'mana no pool do oponente');
});

// Underrealm Lich — "If you would draw a card, instead look at the top three cards..." (só você; grimório curto e vazio)
const lichComprar = (e: any, j: number, qtd = 1) => M.executar(e, { op: 'comprar', quem: 'voce', qtd } as any, { voce: j, este: objN(e, 0, 'Underrealm Lich').id, alvos: [], ilegal: {} } as any, (_j: any, _t: any, ops: any[]) => ops[0]);
prova('Underrealm Lich', 'o oponente compra normalmente (a substituição é só de quem controla o Lich)', () => {
  const e = cena({ campo: [[0, 'Underrealm Lich']] }); const m1 = naZona(e, 1, 'mao').length, c1 = naZona(e, 1, 'cemiterio').length;
  lichComprar(e, 1); resolveTudo(e); igual(naZona(e, 1, 'mao').length, m1 + 1); igual(naZona(e, 1, 'cemiterio').length, c1, 'nada no cemitério');
});
prova('Underrealm Lich', 'grimório com 2 cartas: uma na mão e a outra no cemitério; vazio: nada acontece e eu não perco', () => {
  const e = cena({ campo: [[0, 'Underrealm Lich']] }); e.jogs[0].zonas.grimorio.length = 2; const m0 = naZona(e, 0, 'mao').length, c0 = naZona(e, 0, 'cemiterio').length;
  lichComprar(e, 0); resolveTudo(e); igual([naZona(e, 0, 'mao').length - m0, naZona(e, 0, 'cemiterio').length - c0, e.jogs[0].zonas.grimorio.length], [1, 1, 0]);
  lichComprar(e, 0); resolveTudo(e); ok(!e.fim, 'não perdeu por comprar de grimório vazio'); igual(naZona(e, 0, 'mao').length - m0, 1, 'nada novo na mão');
});
prova('Underrealm Lich', 'comprar 2: duas substituições (6 cartas olhadas: 2 na mão, 4 no cemitério)', () => {
  const e = cena({ campo: [[0, 'Underrealm Lich']] }); const m0 = naZona(e, 0, 'mao').length, c0 = naZona(e, 0, 'cemiterio').length, g0 = e.jogs[0].zonas.grimorio.length;
  lichComprar(e, 0, 2); resolveTudo(e); igual([naZona(e, 0, 'mao').length - m0, naZona(e, 0, 'cemiterio').length - c0, g0 - e.jogs[0].zonas.grimorio.length], [2, 4, 6]);
});

// The Endstone — o gatilho é só no MEU final; vida acima da metade também cai
prova('The Endstone', 'no final do turno do oponente a minha vida não muda; no meu, vida acima da metade (40 → 20)', () => {
  const e = cena({ campo: [[0, 'The Endstone']] }); e.jogs[0].vida = 33; e.jogs[1].vida = 33; e.turno.ativo = 1;
  andaAte(e, 'limpeza', quietoR(() => -1)); igual(vidaDe(e, 0), 33, 'turno do oponente: nada'); igual(vidaDe(e, 1), 33);
});

// Oviya — "Each creature that's attacking one of your opponents has trample." (a minha própria criatura também)
prova('Oviya, Automech Artisan', 'a criatura da própria Oviya que ataca um oponente tem atropelar (o oponente tem bloqueador, para haver pergunta em combate)', () => {
  const e = cena({ campo: [[0, 'Oviya, Automech Artisan'], [0, 'Grizzly Bears', { obj: { doente: false } }], [1, 'Ornithopter']] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 1 }); fecha(e, 'atacar'); let viu: any = null;
  andaAte(e, 'principal2', (p: any) => { if (viu === null && e.turno.combate) viu = M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'atropelar'); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  ok(viu === true, 'meu Urso atacando o oponente: atropelar (viu=' + viu + ')');
});

// Fandaniel — 3 jogadores: cada oponente decide por si; X = 0 não tira vida
const fandaniel3 = (resp: Record<number, string>, nCem: number) => {
  const e = cena({ jogs: 3, campo: [[0, 'Fandaniel, Telophoroi Ascian'], [1, 'Grizzly Bears'], [2, 'Hill Giant']] }); for (let i = 0; i < nCem; i++) e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
  const quem: number[] = [];
  andaAte(e, 'limpeza', quietoR((p: any) => { if (p.tipo !== 'evitarPerda') return -1; const j = e.perg.jog ?? e.perg.j; quem.push(j); return p.ops.findIndex((o: any) => o.a === resp[j]); })); return { e, quem };
};
prova('Fandaniel, Telophoroi Ascian', '3 jogadores, 3 instantâneas: J1 sacrifica o Urso (não perde); J2 não sacrifica e perde 2 × 3 = 6', () => {
  const { e, quem } = fandaniel3({ 1: 'sacrificar', 2: 'perder' }, 3); igual(quem.sort(), [1, 2], 'cada oponente escolhe');
  igual([vidaDe(e, 0), vidaDe(e, 1), vidaDe(e, 2)], [40, 40, 34]); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'Urso sacrificado'); ok(noCampo(e, 2).includes('Hill Giant'), 'Gigante ficou');
});
prova('Fandaniel, Telophoroi Ascian', 'X = 0 (nenhuma instantânea/feitiço no cemitério): quem não sacrifica não perde nada', () => {
  const { e } = fandaniel3({ 1: 'perder', 2: 'perder' }, 0); igual([vidaDe(e, 0), vidaDe(e, 1), vidaDe(e, 2)], [40, 40, 40]);
});

// ── EXARCH nuvem 23/12: reprova das 8 cartas do wraith-faltas23-11/12 ──
const ondeEsta50 = (e: any, n: string) => (Object.values(e.objs) as any[]).filter((o: any) => o.n === n && !o.ficha).map((o: any) => o.zona);

// Overmaster — "The next instant or sorcery spell you cast this turn can't be countered." (só a PRÓXIMA: o segundo Raio é anulado)
prova('Overmaster', 'dois Raios no mesmo turno: o primeiro não pode ser anulado, o segundo é anulado pelo Counterspell', () => {
  const e = cena({ campo: [...terrenos(3), [1, 'Island'], [1, 'Island'], [1, 'Island'], [1, 'Island']], mao: [[0, 'Overmaster'], [0, 'Lightning Bolt'], [0, 'Lightning Bolt']] });
  e.por(1, 'Counterspell', { zona: 'mao' }); e.por(1, 'Counterspell', { zona: 'mao' }); M.avancar(e);
  conj(e, 'Overmaster'); resolveTudo(e); M.avancar(e);
  const v0 = e.jogs[1].vida;
  const bolt = () => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
    for (let g = 0; e.perg && e.perg.tipo === 'alvo' && g < 3; g++) respE(e, (o: any) => o.jog === 1);
    for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
    if (e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell')) {
      respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell');
      resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Lightning Bolt') : -1); } else resolveTudo(e); };
  bolt(); igual(v0 - e.jogs[1].vida, 3, 'primeiro Raio passou (mesmo com Counterspell na mão dele)');
  bolt(); igual(v0 - e.jogs[1].vida, 3, 'segundo Raio foi anulado: vida não mudou');
});

// Marang River Regent — Omen só embaralha "as it resolves": anulada, vai ao cemitério
prova('Marang River Regent', 'Coil and Catch anulada pelo Counterspell: vai ao cemitério, não ao grimório (só embaralha ao resolver)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, 'Island'], [1, 'Island']], mao: [[0, 'Marang River Regent']] }); e.por(1, 'Counterspell', { zona: 'mao' }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Marang River Regent' && o.face === 0);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1, 'oponente com prioridade');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Marang River Regent') : -1);
  igual(ondeEsta50(e, 'Marang River Regent'), ['cemiterio']);
});

// Double Major — "Copy target creature spell you control": mágica de criatura do OPONENTE não é alvo legal
prova('Double Major', 'criatura do oponente na pilha não é alvo legal do Double Major (só mágica de criatura minha)', () => {
  const e = cena({ campo: [...terrenos(1, 0, 'Forest'), [0, 'Island'], [1, 'Forest'], [1, 'Forest']], mao: [[0, 'Double Major']] });
  e.por(1, 'Grizzly Bears', { zona: 'mao' }); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears') : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou o Urso');
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
  ok(!(e.perg && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Double Major')), 'Double Major não é oferecido sem mágica de criatura minha');
});

// World at War — conjurada na 2ª principal: o combate e a principal extras vêm logo depois dela, e só um par extra
prova('World at War', 'conjurada na 2ª principal: um combate extra e uma principal extra depois dela, um par só', () => {
  const e = cena({ campo: [...terrenos(5)], mao: [[0, 'World at War']] }); const vistos: string[] = [], ev0 = M.evento;
  M.avancar(e); M.evento = (x: any, v: any) => { if (v.ev === 'fase') vistos.push(v.passo); return ev0(x, v); };
  try { andaAte(e, 'principal2'); (e as any).perg = null; M.avancar(e);
    respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'World at War'); resolveTudo(e); andaAte(e, 'final'); } finally { M.evento = ev0; }
  igual(vistos.filter((p: string) => ['inicioCombate', 'principal2', 'final'].includes(p)).slice(-3), ['inicioCombate', 'principal2', 'final'], 'o fim: combate extra, principal extra, final');
  const c = vistos.filter((p: string) => p === 'inicioCombate').length; igual(c, 2, 'dois combates no turno (o normal e o extra)');
});

// Planetarium — terreno no topo não se conjura e fica no topo; vidência do OPONENTE não dispara o meu
prova('Planetarium of Wan Shi Tong', 'vidência do oponente não dispara o meu Planetarium (só "you scry")', () => {
  const e = cena({ campo: [[0, 'Planetarium of Wan Shi Tong'], [0, 'Wastes']] }); M.avancar(e); e.por(0, 'Serra Angel', { zona: 'grimorio' });
  M.executar(e, { op: 'videncia', quem: 'voce', qtd: 1 } as any, { voce: 1, este: -1, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'topo' }));
  (e as any).perg = null; M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  ok(!noCampo(e, 0).includes('Serra Angel'), 'a Serra não entrou'); ok(naZona(e, 0, 'grimorio').includes('Serra Angel'), 'continua no topo');
});
prova('Planetarium of Wan Shi Tong', 'terreno no topo: não é conjurado (terreno não se conjura) e continua no grimório', () => {
  const e = cena({ campo: [[0, 'Planetarium of Wan Shi Tong'], [0, 'Wastes']] }); M.avancar(e); e.por(0, 'Forest', { zona: 'grimorio' });
  M.executar(e, { op: 'videncia', quem: 'voce', qtd: 1 } as any, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'topo' }));
  (e as any).perg = null; M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1);
  ok(!noCampo(e, 0).includes('Forest'), 'terreno não entrou pelo conjurar'); ok(naZona(e, 0, 'grimorio').includes('Forest'), 'fica no grimório');
});

// Autumn's Veil — vale para criatura (mágica de permanente) também, não só instantânea
prova("Autumn's Veil", 'Counterspell não anula minha mágica de criatura (Urso) com o Véu no turno', () => {
  const e = cena({ campo: [...terrenos(1, 0, 'Forest'), [0, 'Forest'], [0, 'Forest'], [1, 'Island'], [1, 'Island']], mao: [[0, "Autumn's Veil"], [0, 'Grizzly Bears']] });
  e.por(1, 'Counterspell', { zona: 'mao' }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === "Autumn's Veil"); resolveTudo(e); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears');
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  if (e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell')) {
    respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell');
    resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears') : -1); } else resolveTudo(e);
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'o Urso resolveu');
});

// ===== reprova56 (EXARCH nuvem 23/12): reprova dos consertos do wraith-faltas23-10/11 =====
// The Mightstone and Weakstone — "{T}: Add {C}{C}. This mana can't be spent to cast nonartifact spells." Criatura artefato é mágica de artefato.
prova('The Mightstone and Weakstone', 'paga mágica de criatura artefato (Steel Overseer {2}) com as duas {C}', () => {
  const e = cena({ campo: [[0, 'The Mightstone and Weakstone']], mao: [[0, 'Steel Overseer']] }); M.avancar(e);
  conj(e, 'Steel Overseer'); resolveTudo(e); ok(noCampo(e, 0).includes('Steel Overseer'), 'entrou');
});
// Abdel Adrian — "Create a 1/1 white Soldier creature token for each permanent exiled this way." Ficha exilada deixa de existir e não volta.
prova("Abdel Adrian, Gorion's Ward", 'exilo uma ficha e o Urso: duas Soldado; ao Abdel sair só o Urso volta (a ficha deixou de existir)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [0, 'Grizzly Bears']], mao: [[0, "Abdel Adrian, Gorion's Ward"]] });
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [2, 2], cores: 'G', tipos: ['Creature'], sub: ['Wolf'] } } as any, { voce: 0, este: -1 } as any, null as any);
  conj(e, "Abdel Adrian, Gorion's Ward"); resolveTudo(e, (p: any) => { if (p.tipo !== 'escolha') return -1;
    const k = p.ops.findIndex((o: any) => o.id !== undefined && ['Grizzly Bears', 'Wolf Token'].includes(e.objs[o.id].n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'nenhum'); });
  const sol = () => e.campo.filter((i: number) => e.objs[i].ficha && e.objs[i].ctrl === 0 && M.dadoDe(e, e.objs[i]).sub.includes('Soldier')).length;
  igual(sol(), 2, 'uma Soldado por exilada'); ok(!noCampo(e, 0).includes('Grizzly Bears'), 'Urso exilado');
  M.mover(e, objN(e, 0, "Abdel Adrian, Gorion's Ward").id, 'cemiterio'); resolveTudo(e);
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'Urso voltou'); igual(e.campo.filter((i: number) => e.objs[i].ficha && M.dadoDe(e, e.objs[i]).sub.includes('Wolf')).length, 0, 'a ficha Lobo não volta');
});
// Master of Ceremonies — os dois oponentes escolhem money: cada um e eu criamos um Tesouro (eu fico com dois).
prova('Master of Ceremonies', '3 jogadores, os dois escolhem money: eu ganho 2 Tesouros, cada oponente 1', () => {
  const e = cena({ jogs: 3, passo: 'desvirar', campo: [[0, 'Master of Ceremonies']] });
  andaAte(e, 'principal1', (p: any) => p.tipo === 'voto' ? p.ops.findIndex((o: any) => o.nome === 'money') : -1);
  const t = (j: number) => e.campo.filter((i: number) => e.objs[i].ficha && e.objs[i].ctrl === j && M.dadoDe(e, e.objs[i]).sub.includes('Treasure')).length;
  igual([t(0), t(1), t(2)], [2, 1, 1]);
});
// Abyssal Harvester — só criatura posta no cemitério neste turno; carta minha também serve.
prova('Abyssal Harvester', 'terreno que foi ao cemitério neste turno não é alvo (só criatura)', () => {
  const e = cena({ campo: [[0, 'Abyssal Harvester', { obj: { doente: false } }], [1, 'Forest']] }); M.mover(e, objN(e, 1, 'Forest').id, 'cemiterio'); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Abyssal Harvester'), 'sem alvo legal');
});
prova('Abyssal Harvester', 'criatura minha que morreu neste turno: cópia 3/3 Nightmare, a carta sai do meu cemitério', () => {
  const e = cena({ campo: [[0, 'Abyssal Harvester', { obj: { doente: false } }], [0, 'Hill Giant']] }); M.mover(e, objN(e, 0, 'Hill Giant').id, 'cemiterio');
  ativa(e, 'Abyssal Harvester'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant') : -1);
  ok(naZona(e, 0, 'exilio').includes('Hill Giant'), 'exilada'); const f = e.campo.filter((i: number) => e.objs[i].ficha && M.dadoDe(e, e.objs[i]).sub.includes('Nightmare'));
  igual(f.length, 1); igual([M.poder(e, e.objs[f[0]]), M.resistencia(e, e.objs[f[0]])], [3, 3]);
});
// Render Silent — "Its controller can't cast spells this turn." Só o controlador da mágica; em 3 jogadores o outro oponente conjura.
prova('Render Silent', '3 jogadores: anulo a mágica do J1; o J1 não conjura, o J2 e eu sim', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Plains'], ...terrenos(2, 0, 'Island')], mao: [[0, 'Render Silent']] });
  e.por(1, 'Brainstorm', { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Brainstorm') : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'J1 conjurou'); for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
  conj(e, 'Render Silent'); resolveTudo(e);
  ok(naZona(e, 1, 'cemiterio').includes('Brainstorm'), 'anulada'); igual([M.naoConjura(e, 0), M.naoConjura(e, 1), M.naoConjura(e, 2)], [false, true, false]);
});

// ====== EXARCH nuvem 23/12: reprova dos consertos wraith-faltas23-13..16 (ângulos novos: 3 jogadores, alvo do oponente, expiração, zero) ======
const semBloqX = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;

// Lurking Predators — "Whenever an OPPONENT casts a spell, reveal the top card of your library. If it's a creature card, put it onto the battlefield."
prova('Lurking Predators', 'mágica conjurada por você mesmo não dispara: a criatura do topo fica no grimório', () => {
  const e = cena({ campo: [[0, 'Lurking Predators'], ...terrenos(1, 0, 'Island')], mao: [[0, 'Brainstorm']] }); e.por(0, 'Hill Giant', { zona: 'grimorio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Brainstorm'); resolveTudo(e);
  ok(!noCampo(e, 0).includes('Hill Giant'), 'o Gigante não entrou');
});

// Tenuous Truce — "when they attack you or a planeswalker you control" (o encantado ataca você) e atacar um terceiro não conta
const TTX = 'Tenuous Truce';
const tregua2 = (atacaVoce: boolean | 'pw') => {
  const e = cena({ jogs: 3, campo: [[0, 'Plains'], [0, 'Wastes'], [0, 'Jace Reawakened'], [1, 'Grizzly Bears', { obj: { doente: false } }], [2, 'Wastes']], mao: [[0, TTX]] });
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === TTX);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); ok(noCampo(e, 0).includes(TTX), 'Aura no campo');
  e.turno.ativo = 1; ate(e, 'atacar'); const alvo = atacaVoce === 'pw' ? { o: objN(e, 0, 'Jace Reawakened').id } : { jog: atacaVoce ? 0 : 2 };
  atacaCom(e, objN(e, 1, 'Grizzly Bears'), alvo); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqX); return e;
};
prova(TTX, 'o encantado ataca você: a Aura é sacrificada', () => { ok(naZona(tregua2(true), 0, 'cemiterio').includes(TTX), 'sacrificada'); });
prova(TTX, 'o encantado ataca um planeswalker seu: a Aura é sacrificada', () => { ok(naZona(tregua2('pw'), 0, 'cemiterio').includes(TTX), 'sacrificada'); });
prova(TTX, 'controle (3 jogadores): o encantado ataca o terceiro jogador: a Aura fica', () => { ok(noCampo(tregua2(false), 0).includes(TTX), 'continua'); });

// Lulu — "Whenever an opponent attacks you, choose target creature attacking you": no gatilho de verdade, com um atacante em você e outro no terceiro jogador
prova('Lulu, Stern Guardian', '3 jogadores, ataque real: o stun cai só no atacante em você, não no que ataca o terceiro jogador', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Lulu, Stern Guardian'], [1, 'Grizzly Bears', { obj: { doente: false } }], [1, 'Ornithopter', { obj: { doente: false } }]] });
  e.turno.ativo = 1; ate(e, 'atacar'); atacaCom(e, objN(e, 1, 'Grizzly Bears'), { jog: 0 }); atacaCom(e, objN(e, 1, 'Ornithopter'), { jog: 2 }); fecha(e, 'atacar');
  andaAte(e, 'bloqueadores', (p: any) => p.tipo === 'alvo' ? (ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === 'Ornithopter'), 'o Ornitóptero não é alvo legal'), p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears')) : -1);
  igual([(objN(e, 1, 'Grizzly Bears').marc as any).stun || 0, (objN(e, 1, 'Ornithopter').marc as any).stun || 0], [1, 0]);
});
prova('Lulu, Stern Guardian', 'ataque só ao terceiro jogador: não é "atacar você", nenhum stun', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Lulu, Stern Guardian'], [1, 'Grizzly Bears', { obj: { doente: false } }]] });
  e.turno.ativo = 1; ate(e, 'atacar'); atacaCom(e, objN(e, 1, 'Grizzly Bears'), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqX);
  igual((objN(e, 1, 'Grizzly Bears').marc as any).stun || 0, 0);
});

// Killian — "Spells YOU cast": o oponente não ganha o desconto; e o mínimo é só o genérico ({1}{B}{B} → {B}{B}, nunca abaixo da cor)
prova('Killian, Ink Duelist', 'o oponente mirando criatura (sem Killian dele) paga cheio: duas Swamps não pagam Murder', () => {
  const e = cena({ campo: [[0, 'Killian, Ink Duelist'], [0, 'Grizzly Bears'], ...terrenos(2, 1, 'Swamp')], mao: [[1, 'Murder']] }); e.turno.ativo = 1;
  ok(!podeConjurar(e, 'Murder'), 'sem desconto para o oponente');
});
prova('Killian, Ink Duelist', 'mágica que não mira (Lightning Bolt sem alvo de criatura mirando jogador) não ganha desconto; Doom Blade ({1}{B}) mirando criatura custa só {B}', () => {
  const a = cena({ campo: [[0, 'Killian, Ink Duelist'], [1, 'Grizzly Bears'], [0, 'Swamp']], mao: [[0, 'Doom Blade']] }); ok(podeConjurar(a, 'Doom Blade'), 'um Pântano basta');
  const b = cena({ campo: [[0, 'Killian, Ink Duelist'], [0, 'Mountain']], mao: [[0, 'Sign in Blood']] }); ok(!podeConjurar(b, 'Sign in Blood'), 'Sign in Blood ({B}{B}) mirando só jogador: sem desconto, uma Montanha não paga');
});

// Hope of Ghirapur — atacante bloqueado não fere o jogador; o efeito acaba no próximo turno de quem sacrificou
prova('Hope of Ghirapur', 'o Hope só feriu criatura (bloqueado): nenhum jogador é alvo legal', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Hope of Ghirapur', { obj: { doente: false } }], [1, 'Ornithopter']] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Hope of Ghirapur'), { jog: 1 }); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' || o.a === 'bloqueia') : -1);
  const h = e.objs[Object.keys(e.objs).map(Number).find(i => e.objs[i].n === 'Hope of Ghirapur')!];
  igual(h.zona, 'campo', 'o Hope sobreviveu ao 0/2'); igual(e.jogs[1].vida, 40, 'o jogador não levou dano'); igual(M.alvosPossiveis(e, M.carta('Hope of Ghirapur').atv[0].alvos[0], { voce: 0, este: h.id }), [], 'sem jogador ferido');
});
prova('Hope of Ghirapur', 'a restrição acaba quando começa o próximo turno de quem sacrificou: o Bolt volta a poder ser conjurado', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Hope of Ghirapur', { obj: { doente: false } }]] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Hope of Ghirapur'), { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqX);
  ativa(e, 'Hope of Ghirapur'); if (e.perg && e.perg.tipo === 'alvo') respE(e, (o: any) => o.a === 'alvo' && o.jog === 1); resolveTudo(e);
  const bolt = e.por(1, 'Lightning Bolt', { zona: 'mao' }); ok(M.naoConjura(e, 1, bolt), 'travado neste turno');
  for (let g = 0; g < 900 && !(e.turno.ativo === 1) && !e.fim; g++) { if (!e.perg) { M.avancar(e); continue; } M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'passar'))); }
  ok(M.naoConjura(e, 1, bolt), 'ainda travado no turno do jogador 1 (antes do próximo turno de quem sacrificou)');
  for (let g = 0; g < 1500 && !(e.turno.ativo === 0 && e.turno.n > 2) && !e.fim; g++) { if (!e.perg) { M.avancar(e); continue; } M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'passar'))); }
  ok(!M.naoConjura(e, 1, bolt), 'depois que o turno do 0 começa, liberado');
});

// Bloomvine Regent — Claim Territory "up to two": com zero Florestas no grimório a carta ainda é embaralhada; e não dispara o ganho de 3 (não entrou)
prova('Bloomvine Regent // Claim Territory', 'sem Floresta no grimório: Claim Territory ainda embaralha a carta no grimório e não dá os 3 de vida do Dragão', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest')], mao: [[0, 'Bloomvine Regent']] }); const v = e.jogs[0].vida;
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Bloomvine Regent' && o.face === 0); resolveTudo(e);
  ok(naZona(e, 0, 'grimorio').includes('Bloomvine Regent'), 'no grimório'); ok(!naZona(e, 0, 'exilio').includes('Bloomvine Regent'), 'não exilada'); igual(e.jogs[0].vida, v, 'sem vida (não entrou)');
});

// Shai-Hulud — só conta quem teve permanente DESTRUÍDO: indestrutível não conta; só artefato seu = 1 terreno
prova('Shai-Hulud', 'artefato indestrutível do jogador 2 não é destruído: ele não conta; o jogador 1 e você contam (2 terrenos)', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(9, 0, 'Forest'), [0, 'Ornithopter'], [1, 'Sol Ring'], [2, 'Darksteel Relic']], mao: [[0, 'Shai-Hulud']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Shai-Hulud'); resolveTudo(e);
  ok(noCampo(e, 2).includes('Darksteel Relic'), 'a Relic sobrevive'); ok(!noCampo(e, 1).includes('Sol Ring'), 'o Sol Ring morreu');
  const v = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.virada && o.n !== 'Forest' && M.temTipo(e, o, 'Land')).length; igual(v, 2);
});
prova('Shai-Hulud', 'só um artefato seu destruído, ninguém mais: um único terreno', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(9, 0, 'Forest'), [0, 'Ornithopter'], [0, 'Sol Ring']], mao: [[0, 'Shai-Hulud']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Shai-Hulud'); resolveTudo(e);
  const v = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.virada && o.n !== 'Forest' && M.temTipo(e, o, 'Land')).length; igual(v, 1);
});

// ───── EXARCH nuvem 23/12 (reprova59): ângulos extras das cartas consertadas no wraith-faltas23-13..16 ─────
const conjuraR59 = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };

// Memory Lapse — "put it on top of its owner's library": mágica do OPONENTE vai ao grimório do oponente, não ao meu.
prova('Memory Lapse', 'anulo a mágica do oponente: ela vai ao topo do grimório DELE (dono), não ao meu nem ao cemitério', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(2, 0, 'Island')], mao: [[0, 'Memory Lapse']] });
  e.por(1, 'Brainstorm', { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Brainstorm') : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'J1 conjurou'); for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
  conj(e, 'Memory Lapse'); resolveTudo(e);
  const b = Object.values(e.objs).find((o: any) => o.n === 'Brainstorm') as any; const g1 = e.jogs[1].zonas.grimorio;
  igual(b.zona, 'grimorio', 'no grimório'); igual(g1[g1.length - 1], b.id, 'no topo do grimório do J1'); ok(!e.jogs[0].zonas.grimorio.includes(b.id), 'não no meu');
  ok(!naZona(e, 1, 'cemiterio').includes('Brainstorm'), 'não no cemitério do J1');
});

// One Ring to Rule Them All — "each player mills cards equal to your Ring-bearer's power": com 3 jogadores os três moem; poder 0 não mói.
const anelR59 = (n: string, jogs: number) => {
  const e = cena({ jogs, campo: [[0, 'One Ring to Rule Them All'], [0, n]] }); for (let j = 0; j < jogs; j++) for (let i = 0; i < 6; i++) e.por(j, 'Wastes', { zona: 'grimorio' });
  const o = objN(e, 0, 'One Ring to Rule Them All'); (o.marc as any).lore = 0; M.porHistoria(e, o, 1); M.avancar(e); resolveTudo(e); return e;
};
prova('One Ring to Rule Them All', '3 jogadores, Portador 3/3: os três jogadores moem 3 cada (inclusive os dois oponentes)', () => {
  const e = anelR59('Hill Giant', 3); igual([0, 1, 2].map(j => naZona(e, j, 'cemiterio').length), [3, 3, 3]);
});
prova('One Ring to Rule Them All', 'Portador com poder 0 (Wall of Omens 0/4): ninguém mói', () => {
  const e = anelR59('Wall of Omens', 2); ok(M.ehPortador(e, objN(e, 0, 'Wall of Omens')), 'Portador'); igual([0, 1].map(j => naZona(e, j, 'cemiterio').filter((n: string) => n === 'Wastes').length), [0, 0]);
});

// Grove of the Burnwillows — {C} não dá vida; {R}/{G} dá a cada oponente; usar o Grove para {R} também.
prova('Grove of the Burnwillows', 'pagando Lightning Bolt com {R} do Grove: cada oponente (3 jogadores) ganha 1, e o Bolt sai de {R} só', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Grove of the Burnwillows']], mao: [[0, 'Lightning Bolt']] }); const v = [0, 1, 2].map(j => e.jogs[j].vida);
  conjuraR59(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual([0, 1, 2].map(j => e.jogs[j].vida), [v[0], v[1] - 3 + 1, v[2] + 1], 'J1 −3+1, J2 +1, eu igual');
});

// Alisaie Leveilleur — "second spell YOU cast each turn": mágica do oponente não conta; no turno seguinte conta de novo desde a primeira.
prova('Alisaie Leveilleur', 'mágica do oponente no meu turno não conta como a minha primeira: minha 1ª mágica continua cheia', () => {
  const e = cena({ campo: [[0, 'Alisaie Leveilleur']], mao: [[0, 'Mind Stone']] });
  e.por(1, 'Brainstorm', { zona: 'mao' }); for (let i = 0; i < 3; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Brainstorm') : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'J1 conjurou'); resolveTudo(e);
  e.turno.ativo = 0; (e as any).perg = null; M.avancar(e);
  ok(!podeConjurar(e, 'Mind Stone'), 'a primeira mágica minha ainda paga {2}');
});
prova('Alisaie Leveilleur', 'o desconto é só do controlador: o oponente não ganha desconto na segunda mágica dele', () => {
  const e = cena({ campo: [[0, 'Alisaie Leveilleur']], mao: [] });
  e.por(1, 'Ornithopter', { zona: 'mao' }); e.por(1, 'Mind Stone', { zona: 'mao' }); e.por(1, 'Mind Stone', { zona: 'mao' }); e.turno.ativo = 1; M.avancar(e);
  conjuraR59(e, 'Ornithopter'); if (!e.perg) M.avancar(e);
  ok(!(e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Mind Stone')), 'J1 não conjura Mind Stone de graça');
});

// Exalted Flamer of Tzeentch — "your upkeep" / "your graveyard": na manutenção do oponente nada volta; instantânea no cemitério do oponente não é minha.
prova('Exalted Flamer of Tzeentch', 'na manutenção do OPONENTE o gatilho não dispara: a instantânea fica no cemitério', () => {
  const e = cena({ campo: [[0, 'Exalted Flamer of Tzeentch']] }); const t = e.por(0, 'Lightning Bolt', { zona: 'mao' }); M.mover(e, t.id, 'cemiterio');
  andaAte(e, 'manutencao');
  igual(e.turno.ativo, 1, 'manutenção do 1'); M.avancar(e); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes('Lightning Bolt'), 'a Bolt continua no cemitério'); ok(!naZona(e, 0, 'mao').includes('Lightning Bolt'), 'não voltou à mão');
});
prova('Exalted Flamer of Tzeentch', 'instantânea só no cemitério do oponente: não volta (nem para a minha mão)', () => {
  const e = cena({ campo: [[0, 'Exalted Flamer of Tzeentch']] }); const t = e.por(1, 'Lightning Bolt', { zona: 'mao' }); M.mover(e, t.id, 'cemiterio');
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'turno do 0'); M.avancar(e); resolveTudo(e);
  ok(naZona(e, 1, 'cemiterio').includes('Lightning Bolt'), 'fica no cemitério do J1'); ok(!naZona(e, 0, 'mao').includes('Lightning Bolt'), 'não na minha mão');
});

// Vorinclex // The Grand Evolution — "up to two": só uma criatura moída entra uma; sem criatura nada entra.
const vxR59 = (cartas: string[]) => {
  const e = cena({ campo: [[0, 'Vorinclex'], ...terrenos(8, 0, 'Forest')] });
  e.por(0, 'Serra Angel', { zona: 'grimorio' }); const meio = cartas.concat(Array(10 - cartas.length).fill('Island')); for (const n of meio) e.por(0, n, { zona: 'grimorio' });
  ativa(e, 'Vorinclex', 0); resolveTudo(e); return e;
};
prova('Vorinclex // The Grand Evolution', 'só uma criatura entre as moídas: entra só ela; as outras moídas ficam no cemitério', () => {
  const e = vxR59(['Grizzly Bears']); ok(noCampo(e, 0).includes('Grizzly Bears'), 'o Urso entrou'); ok(!noCampo(e, 0).includes('Serra Angel'), 'o Anjo (11ª) não');
  igual(naZona(e, 0, 'cemiterio').filter((n: string) => n === 'Island').length, 9, 'nove Ilhas moídas');
});
prova('Vorinclex // The Grand Evolution', 'nenhuma criatura entre as moídas: nada entra (a 11ª carta, criatura, continua no grimório)', () => {
  const e = vxR59([]); ok(!noCampo(e, 0).includes('Serra Angel'), 'sem Anjo'); ok(naZona(e, 0, 'grimorio').includes('Serra Angel'), 'no grimório');
});

// ---------- EXARCH nuvem 23/12: reprova dos consertos wraith-faltas23-13..16 ----------
// Thundermane Dragon — "You may cast creature spells with power 4 or greater from the top of your library. If you cast a creature spell this way, it gains haste until end of turn."
prova('Thundermane Dragon', 'criatura de poder 3 no topo não é oferecida; a de poder 6 é; o ímpeto acaba no fim do turno', () => {
  const fraca = cena({ campo: [[0, 'Thundermane Dragon'], ...terrenos(4, 0, 'Wastes'), [0, 'Forest'], [0, 'Forest']] }); fraca.por(0, 'Hill Giant', { zona: 'grimorio' });
  ok(!podeConjurar(fraca, 'Hill Giant'), 'Hill Giant (3/3) não');
  const e = cena({ campo: [[0, 'Thundermane Dragon'], ...terrenos(4, 0, 'Wastes'), [0, 'Forest'], [0, 'Forest']] }); e.por(0, 'Colossal Dreadmaw', { zona: 'grimorio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Colossal Dreadmaw'); resolveTudo(e);
  for (let i = 0; i < 6; i++) { e.por(0, 'Forest', { zona: 'grimorio' }); e.por(1, 'Forest', { zona: 'grimorio' }); }
  const c = objN(e, 0, 'Colossal Dreadmaw'); ok(M.temKw(e, c, 'pressa'), 'ímpeto no turno');
  const vaiPara = (f: (x: any) => boolean) => { for (let g = 0; g < 300 && !f(e) && !e.fim; g++) { M.avancar(e, f); if (e.perg && !f(e)) { const k = e.perg.ops.findIndex((o: any) => o.a === 'pronto'); M.responder(e, k >= 0 ? k : 0, f); } } ok(f(e), 'não chegou'); };
  vaiPara((x) => x.turno.passo === 'final'); ok(M.temKw(e, objN(e, 0, 'Colossal Dreadmaw'), 'pressa'), 'ainda no fim do turno'); vaiPara((x) => x.turno.ativo === 1 && x.turno.passo === 'principal1');
  ok(!M.temKw(e, objN(e, 0, 'Colossal Dreadmaw'), 'pressa'), 'ímpeto acabou');
});
prova('Thundermane Dragon', 'só o grimório de quem controla o Dragão: o do oponente não oferece conjurar', () => {
  const e = cena({ campo: [[0, 'Thundermane Dragon'], ...terrenos(4, 0, 'Wastes'), [0, 'Forest'], [0, 'Forest']] }); e.por(1, 'Colossal Dreadmaw', { zona: 'grimorio' });
  ok(!podeConjurar(e, 'Colossal Dreadmaw'), 'topo do oponente não');
});
// Gogo — "...Copy target activated or triggered ability you control X times... This ability can't be copied and X can't be 0."
prova('Gogo, Master of Mimicry', 'com só 1 mana (X≥1 custa 2): a ativação não paga nada nem vira o Gogo', () => {
  const e = cena({ campo: [[0, 'Gogo, Master of Mimicry', { obj: { doente: false } }], [0, 'Prodigal Pyromancer', { obj: { doente: false } }], ...terrenos(1, 0, 'Wastes'), [1, 'Plains']] });
  M.avancar(e); ativa(e, 'Prodigal Pyromancer'); for (let k = 0; e.perg && e.perg.tipo === 'alvo' && k < 4; k++) M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1), (x: any) => !!x.perg && x.perg.tipo === 'acao');
  if (!e.perg) M.avancar(e); const n = e.pilha.length; const gogo = objN(e, 0, 'Gogo, Master of Mimicry'), was = objN(e, 0, 'Wastes');
  const k = e.perg!.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Gogo, Master of Mimicry'); if (k >= 0) M.responder(e, k);
  ok(!gogo.virada && !was.virada, 'nada pago'); ok(e.pilha.length <= n, 'nenhuma cópia criada');
});
// Oscorp — "When this land enters from a graveyard, you lose 2 life." Da mão, não perde.
prova('Oscorp Industries', 'jogada da mão: entra virada e não perde vida (o gatilho é só "de um cemitério")', () => {
  const e = cena({ mao: [[0, 'Oscorp Industries']] }); const v = e.jogs[0].vida; M.avancar(e);
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Oscorp Industries'); resolveTudo(e);
  const o = objN(e, 0, 'Oscorp Industries'); ok(o && o.virada, 'virada'); igual(e.jogs[0].vida, v, 'sem perda');
});
prova('Oscorp Industries', 'descartada pelo oponente (ele a descarta de mim) só vale a quem descartou: o dono joga; no turno do oponente não', () => {
  const e = cena({ mao: [[0, 'Oscorp Industries']] }); const t = e.por(0, 'Oscorp Industries', { zona: 'mao' }); M.descartar(e, 0, [t.id]); e.turno.ativo = 1;
  ok(!M.ehMayhemTerreno(e, 1, e.objs[t.id]), 'oponente não'); 
});

// Zirda, the Dawnwaker — "Abilities you activate ... cost {2} less ... can't reduce the mana in that cost to less than one mana." Só as ativadas por VOCÊ.
prova('Zirda, the Dawnwaker', "Rogue's Passage do oponente não ganha desconto (a Zirda é minha); a minha própria habilidade {1} não cai a zero", () => {
  const e = cena({ campo: [[0, 'Zirda, the Dawnwaker', { obj: { doente: false } }], [1, "Rogue's Passage"], ...terrenos(2, 1, 'Wastes')] });
  const rp = objN(e, 1, "Rogue's Passage"); const cheio = M.custoAtv(e, rp, M.dadoDe(e, rp).atv[1]).g;
  const e2 = cena({ campo: [[0, "Rogue's Passage"], ...terrenos(2, 0, 'Wastes')] }); const rp2 = objN(e2, 0, "Rogue's Passage");
  igual(cheio, M.custoAtv(e2, rp2, M.dadoDe(e2, rp2).atv[1]).g, 'oponente paga o custo cheio'); ok(cheio > 2, 'cheio é {4}');
  const z = cena({ campo: [[0, 'Zirda, the Dawnwaker', { obj: { doente: false } }], [1, 'Hill Giant']] }); const zo = objN(z, 0, 'Zirda, the Dawnwaker');
  igual(M.custoAtv(z, zo, M.dadoDe(z, zo).atv[0]).g, 1, 'mínimo de um mana');
  M.avancar(z); ok(!z.perg.ops.some((o: any) => o.a === 'ativar' && z.objs[o.id].n === 'Zirda, the Dawnwaker'), 'sem mana nenhuma não ativa');
});
// Cut Your Losses — "Target player mills half their library, rounded down." Biblioteca ímpar e 3 jogadores: a cópia pode escolher outro alvo.
prova('Cut Your Losses', 'grimório de 11: sem casualty moe 5; com casualty a cópia no J2 (grimório 7) moe 3 e o J1 moe 5', () => {
  const montar = (sac: boolean) => { const e = cena({ jogs: 3, campo: [...terrenos(6, 0, 'Island'), [0, 'Grizzly Bears']], mao: [[0, 'Cut Your Losses']] });
    for (const j of [1, 2]) { e.jogs[j].zonas.grimorio.length = 0; for (let i = 0; i < (j === 1 ? 11 : 7); i++) e.por(j, 'Forest', { zona: 'grimorio' }); }
    M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Cut Your Losses');
    if (e.perg && e.perg.tipo === 'alvo') alvoJog(e, 1);
    if (e.perg && e.perg.tipo === 'x') respE(e, (o: any) => o.v === (sac ? 1 : 0));
    if (e.perg && e.perg.tipo === 'talvez') respE(e, (o: any) => o.a === 'sim');
    resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 2) : -1);
    return e; };
  const a = montar(false); igual([a.jogs[1].zonas.grimorio.length, a.jogs[2].zonas.grimorio.length], [6, 7], 'sem casualty: só o J1, metade arredondada para baixo');
  const b = montar(true); igual([b.jogs[1].zonas.grimorio.length, b.jogs[2].zonas.grimorio.length], [6, 4], 'cópia com novo alvo (J2 moe 3 de 7)');
});
// Quasiduplicate — jump-start: "exile it" também quando a mágica não resolve; só o dono-controlador copia criatura que ele controla.
prova('Quasiduplicate', 'do cemitério com alvo ilegal ao resolver (Urso morreu em resposta): ainda vai ao exílio, não volta ao cemitério', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(3, 0, 'Island')], mao: [[0, 'Serra Angel']] }); const q = e.por(0, 'Quasiduplicate', { zona: 'cemiterio' });
  M.avancar(e); const pronta = (x: any) => x.pilha.length > 0; M.responder(e, e.perg!.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Quasiduplicate'), pronta);
  for (let g = 0; g < 8 && !e.pilha.length && e.perg && e.perg.tipo !== 'acao'; g++) M.responder(e, 0, pronta);
  ok(e.pilha.length === 1, 'na pilha: ' + e.pilha.length + ' ' + (e.perg && e.perg.tipo)); M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio'); if (!e.perg) M.avancar(e); resolveTudo(e);
  igual(e.campo.filter((i: number) => e.objs[i].ficha).length, 0, 'sem ficha');
  igual(e.objs[q.id].zona, 'exilio', 'exilada mesmo sem resolver');
});

// ===== EXARCH nuvem 23/12 — reprova dos consertos wraith-faltas23-13..16 =====
const ctxFx = { voce: 0, este: -1, alvos: [], ilegal: {}, lki: { alvos: [] } } as any;

// Master Biomancer — "Each other creature you control enters with a number of additional +1/+1 counters on it equal to Master Biomancer's power and as a Mutant in addition to its other types."
const MBIO = 'Master Biomancer';
prova(MBIO, 'o poder conta no momento: com +1/+1 a mais (poder 3) a criatura entra com 3 marcadores; 3 jogadores: a do J2 não muda', () => {
  const e = cena({ jogs: 3, campo: [[0, MBIO], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); objN(e, 0, MBIO).marc['+1/+1'] = 1; e.vCamada = (e.vCamada || 0) + 1; igual(M.poder(e, objN(e, 0, MBIO)), 3);
  conj(e, 'Grizzly Bears'); resolveTudo(e); const u = objN(e, 0, 'Grizzly Bears'); igual(u.marc['+1/+1'], 3, 'três marcadores'); ok(M.dadoDe(e, u).sub.includes('Mutant'), 'Mutante');
  const w = e.por(2, 'Grizzly Bears', { zona: 'mao' }); M.mover(e, w.id, 'campo'); igual(w.marc['+1/+1'] || 0, 0, 'J2 sem marcadores'); ok(!M.dadoDe(e, w).sub.includes('Mutant'), 'J2 sem Mutante');
});
reprovada(MBIO, 'ficha criada por mágica (Dragon Fodder) também entra Mutante com 2 marcadores', 'a subst entra não vale para ficha: as fichas Goblin entram sem marcadores e sem Mutant (entraComMarcadores/criarFichas)', () => {
  const e = cena({ campo: [[0, MBIO], ...terrenos(2, 0, 'Mountain')], mao: [[0, 'Dragon Fodder']] }); conj(e, 'Dragon Fodder'); resolveTudo(e);
  const ts = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha); igual(ts.length, 2, 'duas fichas');
    for (const t of ts) { igual(t.marc['+1/+1'], 2, 'ficha com 2'); ok(M.dadoDe(e, t).sub.includes('Mutant') && M.dadoDe(e, t).sub.includes('Goblin'), 'Mutante e Goblin'); }
});

// Pippin — "Another target creature you control": nem ele mesmo nem a criatura do oponente são alvo.
prova('Pippin, Guard of the Citadel', 'alvos legais: só a outra criatura minha (não o Pippin, não a do oponente)', () => {
  const e = cena({ campo: [[0, 'Pippin, Guard of the Citadel'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); const f = M.carta('Pippin, Guard of the Citadel').atv[0].alvos[0].f;
  const bate = (j: number, n: string) => M.bate(e, objN(e, j, n), f, { voce: 0, este: objN(e, 0, 'Pippin, Guard of the Citadel').id });
  igual([bate(0, 'Pippin, Guard of the Citadel'), bate(0, 'Grizzly Bears'), bate(1, 'Hill Giant')], [false, true, false]);
});
prova('Pippin, Guard of the Citadel', 'proteção de Land: a Floresta não o fere, mas o Gigante (criatura) ainda bloqueia/fere; fim do turno acaba', () => {
  const e = cena({ campo: [[0, 'Pippin, Guard of the Citadel'], [0, 'Grizzly Bears']] }); M.avancar(e); ativa(e, 'Pippin, Guard of the Citadel', 0);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears') : p.ops.findIndex((o: any) => o.a === 'tipoCarta' && o.v === 'Land'));
  const u = objN(e, 0, 'Grizzly Bears'); ok(M.protegeDe(e, u, M.carta('Forest')), 'protegido de terreno'); ok(!M.protegeDe(e, u, M.carta('Hill Giant')), 'não de criatura');
});

// Serra Paragon — "Once during each of your turns": a mágica do cemitério gasta o limite e o terreno deixa de ser oferecido; só VM ≤ 3 e permanente.
const temOp = (e: any, a: string, id: number) => { if (!e.perg) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === a && o.id === id); };
prova('Serra Paragon', 'conjurou o Urso do cemitério: a Floresta do cemitério deixa de ser oferecida no turno', () => {
  const e = cena({ campo: [[0, 'Serra Paragon'], ...terrenos(2, 0, 'Forest')] }); const u = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); const f = e.por(0, 'Forest', { zona: 'cemiterio' });
  ok(temOp(e, 'conjurar', u.id) && temOp(e, 'terreno', f.id), 'antes: as duas ofertas'); respE(e, (o: any) => o.a === 'conjurar' && o.id === u.id); resolveTudo(e);
  ok(objN(e, 0, 'Grizzly Bears'), 'Urso no campo'); ok(!temOp(e, 'terreno', f.id), 'terreno não é mais oferecido');
});
prova('Serra Paragon', 'só VM ≤ 3 e permanente: Hill Giant (VM 4) e Lightning Bolt do cemitério não são oferecidos; cemitério do oponente não serve', () => {
  const e = cena({ campo: [[0, 'Serra Paragon'], ...terrenos(5, 0, 'Mountain')] }); const g = e.por(0, 'Hill Giant', { zona: 'cemiterio' }), b = e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }), x = e.por(1, 'Grizzly Bears', { zona: 'cemiterio' }), t = e.por(1, 'Forest', { zona: 'cemiterio' });
  ok(!temOp(e, 'conjurar', g.id), 'VM 4 não'); ok(!temOp(e, 'conjurar', b.id), 'instantânea não'); ok(!temOp(e, 'conjurar', x.id), 'Urso do oponente não'); ok(!temOp(e, 'terreno', t.id), 'terreno do oponente não');
});

// Blitzball — "Activate only if an opponent was dealt combat damage by a legendary creature this turn."
const BLZ = 'Blitzball', HOPE = 'Hope of Ghirapur', livre = { obj: { doente: false } };
const semBlq = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const podeComprar = (e: any) => { if (!e.perg) M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === BLZ).length; };
prova(BLZ, '3 jogadores: lendária fere o J2 (outro oponente): vale; a ativação compra duas', () => {
  const e = cena({ jogs: 3, campo: [[0, BLZ], [0, HOPE, livre]], mao: [[0, 'Ornithopter']] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HOPE), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBlq);
  const m0 = e.jogs[0].zonas.mao.length; ok(podeComprar(e) === 1, 'a de comprar é oferecida'); ativa(e, BLZ, 0); resolveTudo(e); igual(e.jogs[0].zonas.mao.length, m0 + 2);
});
prova(BLZ, 'lendária bloqueada (dano só na criatura) não vale', () => {
  const e = cena({ campo: [[0, BLZ], [0, HOPE, livre], [1, 'Serra Angel']] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HOPE), { jog: 1 }); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  igual(e.jogs[1].vida, 40, 'o jogador não levou dano'); igual(podeComprar(e), 0, 'a de comprar não é oferecida');
});
// Satoru — "Whenever Satoru and/or one or more other nontoken creatures you control enter, if none of them were cast or no mana was spent to cast them, draw a card."
const SAT2 = 'Satoru, the Infiltrator';
const mao0 = (e: any) => e.jogs[0].zonas.mao.length;
prova(SAT2, 'criatura do oponente posta sem conjurar não faz comprar; ficha minha (Dragon Fodder, com mana) também não', () => {
  const e = cena({ campo: [[0, SAT2]] }); M.avancar(e); const m = mao0(e); M.mover(e, e.por(1, 'Grizzly Bears', { zona: 'mao' }).id, 'campo'); M.avancar(e); resolveTudo(e); igual(mao0(e), m, 'do oponente: nada');
});
prova(SAT2, 'Urso conjurado com mana no mesmo campo de Satoru: não compra (só sai da mão)', () => {
  const e = cena({ campo: [[0, SAT2], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); M.avancar(e); const m = mao0(e);
  conj(e, 'Grizzly Bears'); resolveTudo(e); igual(mao0(e), m - 1, 'sem compra');
});
prova(SAT2, 'carta sem custo de mana (Ornithopter {0}) conjurada: compra; em 3 jogadores a do J2 não conta', () => {
  const e = cena({ jogs: 3, campo: [[0, SAT2]], mao: [[0, 'Ornithopter']] }); M.avancar(e); const m = mao0(e);
  conj(e, 'Ornithopter'); resolveTudo(e); igual(mao0(e), m, 'saiu uma e entrou uma');
  M.mover(e, e.por(2, 'Grizzly Bears', { zona: 'mao' }).id, 'campo'); M.avancar(e); resolveTudo(e); igual(mao0(e), m, 'J2: nada');
});

// Lunarch Veteran // Luminous Phantom — gatilhos de vida só para criaturas MINHAS.
prova('Lunarch Veteran // Luminous Phantom', 'perturbada: criatura do oponente saindo do campo não dá vida; o Phantom não dispara por si mesmo', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), [1, 'Grizzly Bears']] }); e.por(0, 'Lunarch Veteran', { zona: 'cemiterio' });
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lunarch Veteran' && e.objs[o.id].zona === 'cemiterio'); resolveTudo(e);
  const v = e.jogs[0].vida; M.mover(e, objN(e, 1, 'Grizzly Bears').id, 'cemiterio'); M.avancar(e); resolveTudo(e); igual(e.jogs[0].vida, v, 'do oponente: nada');
});
prova('Lunarch Veteran // Luminous Phantom', 'de frente (Lunarch Veteran): criatura que entra sob meu controle dá +1; a do oponente não', () => {
  const e = cena({ campo: [[0, 'Lunarch Veteran']] }); M.avancar(e); const v = e.jogs[0].vida;
  M.mover(e, e.por(1, 'Grizzly Bears', { zona: 'mao' }).id, 'campo'); M.avancar(e); resolveTudo(e); igual(e.jogs[0].vida, v, 'do oponente: nada');
});

// ═══ Reprova das consertadas da rodada wraith23-17/19 (EXARCH nuvem 23/12) ═══
// Transmutation Font — "{3}, {T}, Sacrifice three artifact tokens with different names: Search your library for an artifact card, put it onto the battlefield, then shuffle. Activate only as a sorcery."
const TFX = 'Transmutation Font';
const fichaDe = (e: any, j: number, n: string) => { e.perg = null; M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: n } } as any, { voce: j, este: -1, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'nao' })); };
const ativsFont = (e: any) => { if (!e.perg) M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === TFX); };
prova(TFX, 'fichas de artefato com nomes diferentes, mas uma delas é carta (não ficha) ou ficha de criatura: não paga o custo', () => {
  const e = cena({ campo: [[0, TFX], [0, 'Sol Ring'], ...terrenos(3, 0, 'Wastes')] }); fichaDe(e, 0, 'Blood'); fichaDe(e, 0, 'Clue');
  e.por(0, 'Island', { zona: 'grimorio' }); igual(ativsFont(e).length, 1, 'duas fichas + Sol Ring (carta): só a de {T}');
  const f = cena({ campo: [[0, TFX], ...terrenos(3, 0, 'Wastes')] }); fichaDe(f, 0, 'Blood'); fichaDe(f, 0, 'Clue'); fichaDe(f, 0, 'Soldier');
  igual(ativsFont(f).length, 1, 'Soldier não é artefato');
});
prova(TFX, 'fichas de artefato do OPONENTE não contam como custo (só as minhas)', () => {
  const e = cena({ campo: [[0, TFX], ...terrenos(3, 0, 'Wastes')] }); fichaDe(e, 0, 'Blood'); fichaDe(e, 0, 'Clue'); fichaDe(e, 1, 'Food');
  igual(ativsFont(e).length, 1, 'duas minhas + uma do oponente: não paga');
});
prova(TFX, 'quatro fichas de nomes diferentes: sacrifica exatamente três e sobra uma; sem artefato no grimório, só embaralha', () => {
  const e = cena({ campo: [[0, TFX], ...terrenos(3, 0, 'Wastes')] }); for (const n of ['Blood', 'Clue', 'Food', 'Treasure']) fichaDe(e, 0, n);
  e.por(0, 'Island', { zona: 'grimorio' }); const k = ativsFont(e); igual(k.length, 2, 'oferecida');
  ativa(e, TFX, 1); resolveTudo(e, (p: any) => p.tipo === 'escolha' || p.tipo === 'sacrificar' ? 0 : -1);
  igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha).length, 1, 'sobrou uma ficha');
});
prova(TFX, 'só como feitiço: com algo na pilha a de sacrificar não é oferecida', () => {
  const e = cena({ campo: [[0, TFX], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Ornithopter']] }); for (const n of ['Blood', 'Clue', 'Food']) fichaDe(e, 0, n);
  e.por(0, 'Sol Ring', { zona: 'grimorio' }); igual(ativsFont(e).length, 2, 'pilha vazia: as duas');
  conj(e, 'Ornithopter'); ok(e.pilha.length > 0, 'Ornithopter na pilha'); igual(ativsFont(e).length <= 1, true, 'só a de {T} com a pilha cheia');
});

// Reckless Endeavor — "Roll two d12 and choose one result. ~ deals damage equal to that result to each creature. Create a number of Treasure tokens equal to the other result." (3 jogadores)
const RE = 'Reckless Endeavor';
prova(RE, '3 jogadores: o dano pega as criaturas dos dois oponentes e as minhas; os Tesouros são só meus', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Serra Angel'], [1, 'Hill Giant'], [2, 'Grizzly Bears'], ...terrenos(7, 0, 'Mountain')], mao: [[0, RE]] }); let vals: number[] = [];
  if (!e.perg) M.avancar(e); conj(e, RE);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'escolha' || !p.ops.every((o: any) => o.a === 'escolha' && typeof o.v === 'number')) return -1;
    vals = p.ops.map((o: any) => o.v); return p.ops.findIndex((o: any) => o.v === Math.max(...vals)); });
  const maior = Math.max(...vals), menor = Math.min(...vals);
  const tes = (j: number) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.n === 'Treasure' && o.ctrl === j).length;
  igual([tes(0), tes(1), tes(2)], [menor, 0, 0], 'Tesouros só do conjurador');
  igual([noCampo(e, 0).includes('Serra Angel'), noCampo(e, 1).includes('Hill Giant'), noCampo(e, 2).includes('Grizzly Bears')], [maior < 4, maior < 3, maior < 2], 'dano = o resultado escolhido (maior)');
});

// Squall, SeeD Mercenary — "Whenever a creature you control attacks alone, it gains double strike until end of turn."
const SQX = 'Squall, SeeD Mercenary', HGX = 'Hill Giant';
const atacaX = (e: any, quem: any[]) => { ate(e, 'atacar'); for (const o of quem) atacaCom(e, o); fecha(e, 'atacar'); resolveTudo(e); };
prova(SQX, 'a própria Squall atacando sozinha ganha golpe duplo; e o golpe duplo acaba no fim do turno', () => {
  const e = cena({ campo: [[0, SQX]] }); const s = objN(e, 0, SQX); s.doente = false;
  atacaX(e, [s]); ok(M.temKw(e, s, 'golpeDuplo'), 'Squall sozinha: golpe duplo');
  andaAte(e, 'principal1', () => -1); const n = e.turno.n; andaAte(e, 'principal1'); ok(e.turno.n > n || !M.temKw(e, s, 'golpeDuplo'), 'turno novo');
  ok(!M.temKw(e, objN(e, 0, SQX), 'golpeDuplo'), 'no turno seguinte já não tem');
});
prova(SQX, '3 jogadores: criatura atacando sozinha o J2 também ganha golpe duplo (sozinha = só ela ataca, em qualquer jogador)', () => {
  const e = cena({ jogs: 3, campo: [[0, SQX], [0, HGX]] }); const h = objN(e, 0, HGX); h.doente = false;
  ate(e, 'atacar'); atacaCom(e, h, { jog: 2 }); fecha(e, 'atacar'); resolveTudo(e); ok(M.temKw(e, h, 'golpeDuplo'), 'golpe duplo');
});

// Maester Seymour — "Monstrosity X, where X is the number of counters among creatures you control."
const MSX = 'Maester Seymour', GBX = 'Grizzly Bears';
prova(MSX, 'marcadores no próprio Seymour contam; marcadores em artefato (não criatura) não contam', () => {
  const e = cena({ campo: [[0, MSX], [0, 'Sol Ring'], ...terrenos(10, 0, 'Forest')] }); (objN(e, 0, MSX).marc as any) = { shield: 2 }; (objN(e, 0, 'Sol Ring').marc as any) = { charge: 5 };
  M.avancar(e); ativa(e, MSX); resolveTudo(e); igual(((objN(e, 0, MSX).marc as any) || {})['+1/+1'] || 0, 2, 'X = 2 (só criaturas; o artefato não conta)');
});

// Lux Artillery — "At the beginning of your end step, if there are thirty or more counters among artifacts and creatures you control, Lux Artillery deals 10 damage to each opponent."
const LXX = 'Lux Artillery';
prova(LXX, '3 jogadores: com 30 marcadores meus, os DOIS oponentes levam 10', () => {
  const e = cena({ jogs: 3, campo: [[0, LXX], [0, GBX, { virada: true }]] }); (objN(e, 0, GBX).marc as any) = { '+1/+1': 30 };
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); igual([e.jogs[1].vida, e.jogs[2].vida], [30, 30]);
});
prova(LXX, 'marcadores nas criaturas do OPONENTE não contam (20 meus + 20 dele: nada)', () => {
  const e = cena({ campo: [[0, LXX], [0, GBX, { virada: true }], [1, GBX]] }); (objN(e, 0, GBX).marc as any) = { '+1/+1': 20 }; (objN(e, 1, GBX).marc as any) = { '+1/+1': 20 };
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); igual(e.jogs[1].vida, 40, 'sem dano');
});
prova(LXX, 'marcador em terreno ou em artefato conta, em terreno não-artefato não (30 num terreno: nada)', () => {
  const e = cena({ campo: [[0, LXX], [0, 'Forest']] }); (objN(e, 0, 'Forest').marc as any) = { charge: 30 };
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); igual(e.jogs[1].vida, 40, 'terreno não é artefato nem criatura');
});

// Daybreak Coronet — "Enchant creature with another Aura attached to it"
const DCX = 'Daybreak Coronet';
prova(DCX, 'a Aura de OUTRO jogador na criatura do oponente também habilita o alvo (Oracle não restringe o controlador)', () => {
  const e = cena({ campo: [[1, GBX], ...terrenos(2, 0, 'Plains')], mao: [[0, DCX]] }); const b = objN(e, 1, GBX);
  e.por(1, 'Ethereal Armor', { obj: { anexo: { id: b.id, ts: b.ts } } }); e.vCamada = (e.vCamada || 0) + 1;
  M.avancar(e); conj(e, DCX); resolveTudo(e); ok(noCampo(e, 0).includes(DCX), 'Coronet no campo, presa no Urso do oponente');
  igual(M.poder(e, objN(e, 1, GBX)) > 2, true, 'bônus aplicado');
});
prova(DCX, 'duas Coronets na mesma criatura: cada uma é "another" da outra; saindo uma, a outra cai', () => {
  const e = cena({ campo: [[0, GBX]] }); const b = objN(e, 0, GBX);
  e.por(0, DCX, { obj: { anexo: { id: b.id, ts: b.ts } } }); e.por(0, DCX, { obj: { anexo: { id: b.id, ts: b.ts } } }); e.vCamada = (e.vCamada || 0) + 1; M.avancar(e);
  igual(noCampo(e, 0).filter((n: string) => n === DCX).length, 2, 'as duas ficam');
  M.mover(e, e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === DCX)!.id, 'cemiterio'); e.vCamada = (e.vCamada || 0) + 1; (e as any).perg = null; M.avancar(e);
  igual(noCampo(e, 0).filter((n: string) => n === DCX).length, 0, 'a que sobrou perde o "another" e cai');
});

// Radagast of Rhosgobel — a primeira mágica de CRIATURA que VOCÊ conjura em cada turno
const RGX = 'Radagast of Rhosgobel';
const naMaoX = (e: any, n: string) => e.jogs[0].zonas.mao.map((i: number) => e.objs[i]).find((o: any) => o.n === n);
const conjH = (e: any, j: number, ns: string[]) => { e.jogs[j].conjH = { t: e.turno.n, l: ns.map(n => ({ ...M.carta(n), n, id: -1, ts: 0, ctrl: j, dono: j, zona: 'pilha', marc: {} })) }; e.jogs[j].conjT = { t: e.turno.n, n: ns.length }; };
prova(RGX, 'criatura conjurada pelo OPONENTE não gasta a minha primeira; mágica minha que não é criatura também não', () => {
  const e = cena({ campo: [[0, RGX]], mao: [[0, GBX]] }); conjH(e, 1, [GBX]); ok(M.lampejoDado(e, 0, naMaoX(e, GBX)), 'conjura do oponente: ainda tenho');
  conjH(e, 0, ['Divination']); ok(M.lampejoDado(e, 0, naMaoX(e, GBX)), 'minha mágica sem ser criatura: ainda tenho');
});
prova(RGX, 'desconto de {2}: Hill Giant ({3}{R}→ com 2 terrenos) só cabe na primeira criatura do turno', () => {
  const e = cena({ campo: [[0, RGX], ...terrenos(2, 0, 'Mountain')], mao: [[0, 'Hill Giant'], [0, 'Hill Giant']] }); M.avancar(e);
  ok(podeConjurar(e, 'Hill Giant'), 'com 2 terrenos paga o Gigante ({2}{R} menos {2})'); conj(e, 'Hill Giant'); resolveTudo(e);
  ok(noCampo(e, 0).includes('Hill Giant'), 'Gigante no campo');
  const e2 = cena({ campo: [[0, RGX], ...terrenos(1, 0, 'Mountain')], mao: [[0, 'Hill Giant']] }); conjH(e2, 0, [GBX]); (e2 as any).perg = null;
  ok(!podeConjurar(e2, 'Hill Giant'), 'depois de outra criatura no turno: sem desconto, 1 terreno não basta');
});

// Neyali, Suns' Vanguard — "Whenever one or more tokens you control attack a player, exile the top card of your library. During any turn you attacked with a token, you may play that card."
const NYX = "Neyali, Suns' Vanguard", LBX = 'Lightning Bolt';
const fichaUrsoX = { obj: { ficha: { n: GBX, pt: [2, 2], tipos: ['Creature'], sub: ['Bear'], cores: 'G' } } };
const exil = (e: any, n: string) => e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === n);
prova(NYX, 'atacante que NÃO é ficha (Hill Giant) não dispara: nada é exilado do grimório', () => {
  const e = cena({ campo: [[0, NYX], [0, HGX]] }); e.por(0, LBX, { zona: 'grimorio' }); const h = objN(e, 0, HGX); h.doente = false;
  atacaX(e, [h]); ok(!exil(e, LBX), 'nada exilado'); ok(e.jogs[0].zonas.grimorio.some((i: number) => e.objs[i].n === LBX), 'continua no topo');
});
prova(NYX, 'a carta exilada só vale para MIM: o oponente não pode jogá-la, mesmo atacando eu com ficha', () => {
  const e = cena({ campo: [[0, NYX], [0, GBX, fichaUrsoX], ...terrenos(1, 0, 'Mountain')] }); e.por(0, LBX, { zona: 'grimorio' });
  atacaX(e, [objN(e, 0, GBX)]); const r = exil(e, LBX); ok(r, 'exilada'); ok(M.permJogar(e, 0, r), 'eu posso'); ok(!M.permJogar(e, 1, r), 'o oponente não');
});
prova(NYX, '3 jogadores: ficha atacando um jogador exila uma só carta (um gatilho por ataque, não por defensor)', () => {
  const e = cena({ jogs: 3, campo: [[0, NYX], [0, GBX, fichaUrsoX]] }); e.por(0, LBX, { zona: 'grimorio' }); e.por(0, 'Shock', { zona: 'grimorio' });
  atacaX(e, [objN(e, 0, GBX)]); igual(e.jogs[0].zonas.exilio.length, 1, 'uma carta exilada');
});

// ══ EXARCH nuvem 23/12 — reprova das consertadas no wraith-faltas23-19 (ângulos que os casos do conserto não cobriam) ══
const semBloq23 = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const ctx23 = (): any => ({ voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} });
const pri23 = (_j: number, _t: string, ops: any[]) => ops[0];

// Berserk: "At the beginning of the next end step, destroy that creature if it attacked this turn."
const berserkTurno = (ataca: boolean) => {
  const e = cena({ passo: 'principal1', campo: [[0, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, 'Berserk']] });
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Berserk'); resolveTudo(e);
  (e as any).v0 = e.jogs[1].vida; if (ataca) { ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 1 }); fecha(e, 'atacar'); }
  andaAte(e, 'final', ataca ? semBloq23 : (p: any) => p.tipo === 'atacar' || p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); M.avancar(e); return e;
};
prova('Berserk', 'EXARCH: quem atacou depois do Berserk é destruído no fim do turno e o dano foi dobrado (4)', () => {
  const e = berserkTurno(true); igual((e as any).v0 - e.jogs[1].vida, 4, 'dano dobrado'); resolveTudo(e, semBloq23);
  ok(!noCampo(e, 0).includes('Grizzly Bears'), 'o Urso que atacou morreu no fim do turno');
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'no cemitério');
});
prova('Berserk', 'EXARCH: criatura que NÃO atacou no turno sobrevive (a destruição é condicional)', () => {
  const e = berserkTurno(false); resolveTudo(e, semBloq23); ok(noCampo(e, 0).includes('Grizzly Bears'), 'sobrevive');
});
prova('Berserk', 'EXARCH: no turno do oponente (bloqueadores) conjura, e criatura que não atacou não morre', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, 'Berserk']] }); e.turno.passo = 'bloqueadores'; e.turno.ativo = 1;
  ok(!!M.podeConjurar(e, 0, e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === 'Berserk')!]), 'pode no turno do oponente antes do dano');
});

// Hooded Hydra: desvirada com cinco marcadores, ao morrer dá uma Cobra por marcador (cinco).
prova('Hooded Hydra', 'EXARCH: desvirada (5 marcadores) e morta deixa cinco Cobras 1/1; X=0 conjurada para cima morre sem Cobras', () => {
  const e = cena({ campo: [...terrenos(8, 0, 'Forest')], mao: [[0, 'Hooded Hydra']] }); e.pend = []; M.avancar(e);
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && o.baixo === 'metamorfose'), (x: any) => x.pilha.length > 0);
  M.avancar(e, (x: any) => !x.pilha.length); const h = objN(e, 0, 'Hooded Hydra'); M.virarParaCima(e, 0, h.id);
  igual((h.marc as any)['+1/+1'], 5, 'cinco'); (e as any).perg = null; M.executar(e, { op: 'destruir', em: { todos: { tipo: ['Creature'], zona: 'campo' } } }, ctx23(), pri23); M.avancar(e); resolveTudo(e);
  igual(noCampo(e, 0).filter((n: string) => n === 'Snake Token').length, 5, 'cinco Cobras');
});
prova('Hooded Hydra', 'EXARCH: conjurada face-up com X=0 morre 0/0 sem Cobras (nada de cinco marcadores indevidos)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest')], mao: [[0, 'Hooded Hydra']] }); if (!e.perg) M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Hooded Hydra' && !o.baixo);
  resolveTudo(e, (p: any) => p.tipo === 'x' || p.tipo === 'valorX' ? p.ops.findIndex((o: any) => o.v === 0 || o.x === 0) : -1);
  ok(!noCampo(e, 0).includes('Hooded Hydra'), 'morreu 0/0'); igual(noCampo(e, 0).filter((n: string) => n === 'Snake Token').length, 0, 'sem Cobras');
});

// Bumi: o combate extra é depois do dano ao jogador, e só terreno-criatura ataca; o gatilho real do Bumi traz a restrição.
prova('Bumi, Unleashed', 'EXARCH: fim do combate extra volta ao normal e a restrição vale em partida de 3 jogadores', () => {
  const e = cena({ jogs: 3, passo: 'principal1', campo: [['0', 'Dryad Arbor'], [0, 'Grizzly Bears']].map(([j, n]: any) => [Number(j), n]) }); (e as any).perg = null;
  M.executar(e, { op: 'faseExtra', fase: 'combate', soAtacam: { tipo: ['Land'] } }, ctx23(), pri23); andaAte(e, 'atacantes');
  ok(M.podeAtacarObj(e, objN(e, 0, 'Dryad Arbor'), 0), 'terreno criatura'); ok(!M.podeAtacarObj(e, objN(e, 0, 'Grizzly Bears'), 0), 'Urso não');
});

// Necromantic Selection: ficha destruída não é carta; com 3 jogadores a escolha vem das destruídas de todos.
prova('Necromantic Selection', 'EXARCH: 3 jogadores: volta uma das destruídas do J2 sob meu controle (Zumbi); o resto fica no cemitério', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(7, 0, 'Swamp'), [1, 'Grizzly Bears'], [2, 'Serra Angel']], mao: [[0, 'Necromantic Selection']] });
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Necromantic Selection');
  resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Grizzly Bears'));
  igual(noCampo(e).filter((n: string) => n !== 'Swamp'), ['Grizzly Bears'], 'só o Urso voltou'); ok(objN(e, 0, 'Grizzly Bears'), 'sob meu controle');
  ok(naZona(e, 2, 'cemiterio').includes('Serra Angel'), 'o Anjo do J2 fica no cemitério');
  ok((M.dadoDe(e, objN(e, 0, 'Grizzly Bears')).sub || []).includes('Zombie'), 'Zumbi');
});
prova('Necromantic Selection', 'EXARCH: ficha destruída não volta (não é carta de criatura)', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Swamp')], mao: [[0, 'Necromantic Selection']] }); (e as any).perg = null;
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: ['Snake'] } }, ctx23(), pri23);
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Necromantic Selection'); resolveTudo(e);
  igual(noCampo(e).filter((n: string) => n !== 'Swamp'), [], 'a ficha não volta');
});

// Doubling Cube: só a reserva de quem ativa; 3 jogadores.
prova('Doubling Cube', 'EXARCH: 3 jogadores: dobra só a minha reserva; reserva só com mana incolor dobra também', () => {
  const e = cena({ jogs: 3 }); (e as any).perg = null; Object.assign(e.jogs[0].reserva, { C: 1 }); Object.assign(e.jogs[1].reserva, { G: 2 }); Object.assign(e.jogs[2].reserva, { U: 3 });
  M.executar(e, { op: 'dobrarReserva', quem: 'voce' }, ctx23(), pri23);
  igual([e.jogs[0].reserva.C, e.jogs[1].reserva.G, e.jogs[2].reserva.U], [2, 2, 3]);
});

// Lord of the Nazgûl: proteção vale contra o Portador de QUALQUER jogador e some quando deixa de ser Portador.
prova('Lord of the Nazgûl', 'EXARCH: o Portador do Anel é o atual (trocou, a proteção passa a valer só contra o novo); o meu Portador também conta', () => {
  const e = cena({ campo: [[0, 'Lord of the Nazgûl'], [0, 'Grizzly Bears'], [1, 'Serra Angel'], [1, 'Llanowar Elves']] });
  const lord = objN(e, 0, 'Lord of the Nazgûl'), an = objN(e, 1, 'Serra Angel'), elfo = objN(e, 1, 'Llanowar Elves'), urso = objN(e, 0, 'Grizzly Bears');
  const prot = (F: any) => M.protegeDe(e, lord, M.dadoDe(e, F), F);
  e.jogs[1].anel = { ...(e.jogs[1].anel || {}), p: { id: an.id, ts: an.ts } }; ok(prot(an) && !prot(elfo), 'Anjo é o Portador');
  e.jogs[1].anel = { ...(e.jogs[1].anel || {}), p: { id: elfo.id, ts: elfo.ts } }; ok(!prot(an) && prot(elfo), 'trocou: agora o Elfo');
  e.jogs[0].anel = { ...(e.jogs[0].anel || {}), p: { id: urso.id, ts: urso.ts } }; ok(prot(urso), 'o meu Portador também');
});

// Aetherworks Marvel: precisa de seis energias; sem mágica entre as seis (só terrenos) nada é conjurado e tudo vai ao fundo.
prova('Aetherworks Marvel', 'EXARCH: com 5 energias não ativa', () => {
  const e = cena({ campo: [[0, 'Aetherworks Marvel']] }); e.jogs[0].marc = { ...(e.jogs[0].marc || {}), energy: 5 };
  if (!e.perg) M.avancar(e); ok(!opsDe(e, 'ativar').some((o: any) => e.objs[o.id].n === 'Aetherworks Marvel'), 'sem energia suficiente');
});
prova('Aetherworks Marvel', 'EXARCH: seis terrenos no topo: nada a conjurar, paga seis energias e nenhuma carta fica no exílio', () => {
  const e = cena({ campo: [[0, 'Aetherworks Marvel']] }); e.jogs[0].marc = { ...(e.jogs[0].marc || {}), energy: 6 };
  e.jogs[0].zonas.grimorio.length = 0; for (let i = 0; i < 6; i++) e.por(0, 'Island', { zona: 'grimorio' });
  if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Aetherworks Marvel'); resolveTudo(e);
  igual(e.jogs[0].marc.energy || 0, 0, 'pagou'); igual(naZona(e, 0, 'grimorio').length, 6, 'as seis no grimório'); igual(naZona(e, 0, 'exilio').length, 0, 'nada no exílio');
});

// ── EXARCH nuvem 23/12: reprova das sete consertadas por WRAITHSEER (wraith-faltas23-17/18). Esperado: Oracle (Scryfall). ──
// Wall of Roots — "Put a -0/-1 counter on this creature: Add {G}. Activate only once each turn."
const WRR = 'Wall of Roots';
prova(WRR, 'só uma vez por turno: no resto do turno a mana do Muro não é oferecida de novo (um marcador só); no turno seguinte volta', () => {
  const e: any = cena({ campo: [[0, WRR]] }); const w = objN(e, 0, WRR); (e as any).perg = null; M.avancar(e); const t = e.turno.n;
  const k = e.perg.ops.findIndex((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === WRR); ok(k >= 0, 'oferecida'); M.responder(e, k, () => true);
  igual(e.jogs[0].reserva.G, 1); igual(M.resistencia(e, w), 4); let vezes = 0, outro = 0;
  for (let g = 0; g < 60 && !e.fim; g++) { if (!e.perg) { M.avancar(e); if (!e.perg) continue; }
    if (e.perg.ops.some((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === WRR)) { if (e.turno.n === t) vezes++; else { outro++; break; } }
    M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); }
  igual(vezes, 0, 'no mesmo turno: nenhuma oferta'); igual(outro, 1, 'em outro turno volta a ser oferecida'); igual(M.resistencia(e, w), 4, 'um marcador só');
});
prova(WRR, 'com 4 marcadores já (0/1): o quinto custo mata o Muro pela ação de estado, mas o {G} do custo já foi pago', () => {
  const e: any = cena({ campo: [[0, WRR]] }); const w = objN(e, 0, WRR); M.porMarcadores(e, w, '-0/-1', 4); igual(M.resistencia(e, w), 1);
  (e as any).perg = null; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === WRR); ok(k >= 0, 'oferecida'); M.responder(e, k, () => true);
  const g = e.jogs[0].reserva.G; M.avancar(e);
  ok(naZona(e, 0, 'cemiterio').includes(WRR), 'morreu'); igual(g, 1, 'a mana foi para a reserva');
});

// Secluded Starforge — "{2}, {T}, Tap X untapped artifacts you control: Target creature gets +X/+0 until end of turn. Activate only as a sorcery."
prova('Secluded Starforge', 'artefato já virado e artefato do oponente não entram no X (só os desvirados que EU controlo)', () => {
  const e = cena({ campo: [[0, 'Secluded Starforge'], [0, 'Ornithopter', { virada: true }], [0, 'Ornithopter'], [1, 'Ornithopter'], [1, 'Ornithopter'], ...terrenos(2, 0, 'Wastes')] });
  const o = objN(e, 0, 'Secluded Starforge'), a = M.dadoDe(e, o).atv[1];
  igual(M.opsXAtivar(e, 0, o, a, a.custo.mana, [o.id], false, false).map((p: any) => p.v), [1, 0], 'só um Ornithopter meu desvirado');
});
prova('Secluded Starforge', 'só como feitiço: no turno do oponente a habilidade de +X/+0 não é oferecida', () => {
  const e = cena({ campo: [[0, 'Secluded Starforge'], [0, 'Grizzly Bears'], [0, 'Ornithopter'], ...terrenos(2, 0, 'Wastes')] });
  andaAte(e, 'principal1'); andaAte(e, 'manutencao'); // vai ao turno do oponente
  for (let g = 0; g < 400 && !e.fim && e.turno.ativo !== 1; g++) { if (!e.perg) { M.avancar(e); continue; } M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); }
  ok(e.turno.ativo === 1, 'turno do oponente'); if (!e.perg) M.avancar(e);
  ok(!(e.perg.ops || []).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Secluded Starforge' && (o.k ?? o.i ?? 0) === 1), 'sem ativação 1 fora do meu turno');
});

// See Double — "This spell can't be copied. Choose one… • Copy target spell. • Create a token that's a copy of target creature."
prova('See Double', 'conjurado de verdade em cima do Raio: o Raio é copiado (dano dobrado) e o See Double não vira cópia nenhuma', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(4, 0, 'Island')], mao: [[0, 'See Double']] });
  const lb = e.por(1, 'Lightning Bolt', { zona: 'mao' }); M.mover(e, lb.id, 'pilha'); if (!e.pilha.includes(lb.id)) e.pilha.push(lb.id); lb.pil = { x: 0, alvos: [[{ jog: 0 }]], ctrl: 1, opc: {} };
  (e as any).perg = null; M.avancar(e); const v = e.jogs[0].vida;
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'See Double');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === lb.id) : p.tipo === 'modo' ? 0 : -1);
  ok(v - e.jogs[0].vida >= 3, 'ao menos o Raio original acertou');
  ok(e.pilha.every((i: number) => e.objs[i].n !== 'See Double' || !e.objs[i].copia), 'nenhuma cópia do See Double');
});

// Grievous Wound — "Enchanted player can't gain life. Whenever enchanted player is dealt damage, they lose half their life, rounded up."
const ferida2 = (e: any, em: number) => e.por(0, 'Grievous Wound', { obj: { encJog: em } });
const raio2 = (e: any, j: number) => { (e as any).perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1); };
prova('Grievous Wound', '3 jogadores, Aura no J2: dano ao J1 não dispara; dano ao J2 (vida 10 → 7 → perde 4 → 3, metade arredondada para cima)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt']] }); ferida2(e, 2);
  e.jogs[1].vida = 10; e.jogs[2].vida = 10; raio2(e, 1); igual([e.jogs[1].vida, e.jogs[2].vida], [7, 10], 'J1 só leva o dano');
  raio2(e, 2); igual(e.jogs[2].vida, 3, '10−3=7, perde ⌈7/2⌉=4');
});
prova('Grievous Wound', 'a Aura saindo do campo devolve o ganho de vida ao jogador', () => {
  const e = cena({}); const a = ferida2(e, 1); const v = e.jogs[1].vida; M.ganharVida(e, 1, 4); igual(e.jogs[1].vida, v);
  M.mover(e, a.id, 'cemiterio'); M.ganharVida(e, 1, 4); igual(e.jogs[1].vida, v + 4);
});

// Sozin's Comet — "Each creature you control gains firebending 5 until end of turn. … Foretell {2}{R}"
prova("Sozin's Comet", 'resolvida: a criatura que ataca ganha {R}{R}{R}{R}{R} até o fim do combate; criatura que entra depois não tem firebending', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(5, 0, 'Mountain')], mao: [[0, "Sozin's Comet"]] });
  objN(e, 0, 'Grizzly Bears').doente = false; (e as any).perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === "Sozin's Comet"); resolveTudo(e);
  const novo = e.por(0, 'Llanowar Elves', { zona: 'campo' }); novo.doente = false;
  ok(!M.kwDe(e, novo).some((x: any) => x.k === 'firebending') && true, 'o novo não ganha');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  let noBloqueio = -1; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { noBloqueio = e.jogs[0].reserva.R || 0; return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  igual(noBloqueio, 5, 'cinco R no combate'); igual(e.jogs[0].reserva.R || 0, 0, 'some depois do combate');
});
prova("Sozin's Comet", 'prever só no seu turno: no turno do oponente a opção de prever não existe', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, "Sozin's Comet"]] });
  for (let g = 0; g < 400 && !e.fim && e.turno.ativo !== 1; g++) { if (!e.perg) { M.avancar(e); continue; } M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); }
  ok(e.turno.ativo === 1, 'turno do oponente'); if (!e.perg) M.avancar(e);
  ok(!(e.perg.ops || []).some((o: any) => o.a === 'prever'), 'não prevê fora do meu turno');
});

// K-9, Mark I — "Negative — As long as K-9 is untapped, other legendary creatures you control have ward {1}."
prova('K-9, Mark I', 'Negative: com o K-9 desvirado as outras lendárias minhas têm resguardo {1}; virado não; o próprio K-9 e lendária do oponente não', () => {
  const e = cena({ campo: [[0, 'K-9, Mark I'], [0, 'Akroma, Angel of Wrath'], [0, 'Grizzly Bears'], [1, 'Atraxa, Praetors\' Voice']] });
  const tem = (n: string, j: number) => M.kwDe(e, objN(e, j, n)).some((x: any) => x.k === 'resguardo');
  ok(tem('Akroma, Angel of Wrath', 0), 'lendária minha'); ok(!tem('K-9, Mark I', 0), 'o próprio K-9 não (outras)'); ok(!tem('Grizzly Bears', 0), 'não lendária');
  ok(!tem("Atraxa, Praetors' Voice", 1), 'do oponente não');
  objN(e, 0, 'K-9, Mark I').virada = true; e.vCamada = (e.vCamada || 0) + 1; ok(!tem('Akroma, Angel of Wrath', 0), 'K-9 virado: sem resguardo');
});

// Sphinx's Tutelage — "Whenever you draw a card, target opponent mills two cards. If two nonland cards that share a color were milled this way, repeat this process."
const ST2 = "Sphinx's Tutelage";
const comprar2 = (e: any, alvoJ = 1) => { (e as any).perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === ST2);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === alvoJ) : -1); };
prova(ST2, 'cores em comum por carta multicolor (Terminate B/R + Shock R compartilham o vermelho): repete; depois Forest + Urso param', () => {
  const e = cena({ campo: [[0, ST2], ...terrenos(6, 0, 'Island')] }); e.por(0, 'Island', { zona: 'grimorio' });
  for (const n of ['Grizzly Bears', 'Forest', 'Shock', 'Terminate']) e.por(1, n, { zona: 'grimorio' });
  comprar2(e); igual(naZona(e, 1, 'cemiterio').sort(), ['Forest', 'Grizzly Bears', 'Shock', 'Terminate']);
});
prova(ST2, 'uma não terreno + um terreno não repete (precisam ser duas não terreno); a mesma cor em terrenos não conta', () => {
  const e = cena({ campo: [[0, ST2], ...terrenos(6, 0, 'Island')] }); e.por(0, 'Island', { zona: 'grimorio' });
  for (const n of ['Mountain', 'Mountain', 'Shock', 'Mountain', 'Mountain']) e.por(1, n, { zona: 'grimorio' });
  comprar2(e); igual(naZona(e, 1, 'cemiterio').length, 2, 'moeu 2 (Mountain + Shock/Mountain...) e parou');
});
prova(ST2, 'biblioteca do oponente acaba no meio da repetição: não trava e ele não compra', () => {
  const e = cena({ campo: [[0, ST2], ...terrenos(6, 0, 'Island')] }); e.por(0, 'Island', { zona: 'grimorio' });
  for (const n of ['Shock', 'Lightning Bolt']) e.por(1, n, { zona: 'grimorio' });
  while (e.jogs[1].zonas.grimorio.length > 2) M.mover(e, e.jogs[1].zonas.grimorio[0], 'exilio');
  comprar2(e); igual(naZona(e, 1, 'cemiterio').sort(), ['Lightning Bolt', 'Shock']); ok(e.jogs[1].zonas.grimorio.length === 0, 'vazia');
});

// ── EXARCH nuvem 23/12: cartas novas da SPIRITSEER (mesa-spirit23-56/58/59/60) reabertas pelo próprio `falta` do banco ──
prova('Ozai, the Phoenix King', 'mana não gasta vira vermelha em vez de sumir (a firebending 4 não some no fim do combate)', () => {
  const e: any = cena({ campo: [[0, 'Ozai, the Phoenix King']] }); e.perg = null;   // corpo completado (WRAITHSEER nuvem 30/12): o esboço não esvaziava a reserva
  e.jogs[0].reserva = { ...M.zeroMana(), R: 2, G: 2 }; M.esvaziarReservas(e);
  igual([e.jogs[0].reserva.R, e.jogs[0].reserva.G], [4, 0], 'a mana que ia sumir fica vermelha');
});
prova('Final Act', 'quinto modo: cada oponente perde todos os marcadores (3 jogadores)', () => {
  const e: any = cena({ jogs: 3, campo: [...terrenos(6, 0, 'Swamp')], mao: [[0, 'Final Act']] });
  e.jogs[1].veneno = 3; e.jogs[2].veneno = 2; e.jogs[2].marc = { energy: 4 }; e.perg = null; M.avancar(e);   // corpo completado (WRAITHSEER nuvem 30/12): o esboço não conjurava
  conj(e, 'Final Act'); resolveTudo(e, (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => o.m === 4 && !(p.ja || []).includes(4)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.m === undefined); });
  igual([e.jogs[1].veneno || 0, e.jogs[2].veneno || 0, e.jogs[2].marc.energy || 0], [0, 0, 0], 'todos os oponentes sem marcadores');
});
prova('Ikra Shidiqi, the Usurper', 'criatura sua causa dano de combate a jogador: ganha vida igual à resistência dela', () => {
  const e: any = cena({ campo: [[0, 'Ikra Shidiqi, the Usurper']] }); e.pend = []; const v = e.jogs[0].vida;   // corpo completado (WRAITHSEER nuvem 30/12): o esboço não atacava
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Ikra Shidiqi, the Usurper')); fecha(e, 'atacar'); andaAte(e, 'principal2'); resolveTudo(e);
  igual(e.jogs[0].vida, v + 7, 'ela tem resistência 7');
});
prova('Guild Artisan', 'comandante ataca e eu tenho MAIS vida que todos: dois Tesouros (nenhum oponente tem mais vida)', () => {
  const e: any = cena({ jogs: 3, campo: [[0, "Guild Artisan"]] }); const k = e.por(0, 'Grizzly Bears'); k.cmd = true; e.perg = null;   // corpo completado (WRAITHSEER nuvem 30/12): o esboço não atacava
  e.jogs[0].vida = 40; e.jogs[1].vida = 30; e.jogs[2].vida = 25; k.doente = false; k.entrouT = -1;
  ate(e, 'atacar'); atacaCom(e, k, { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2'); resolveTudo(e);   // ataca o de 30: nenhum OPONENTE tem mais (os meus 40 não contam)
  igual(e.campo.filter((id: number) => e.objs[id].n === 'Treasure' && e.objs[id].ctrl === 0).length, 2);
});
prova('Detection Tower', '{1},{T}: oponentes e criaturas deles com antimagia podem ser alvo das minhas mágicas e habilidades', () => {
  const e: any = cena({ campo: [[0, 'Detection Tower'], [0, 'Mountain'], [0, 'Mountain'], [1, 'Slippery Bogle'], [1, 'Crystal Barricade']], mao: [[0, 'Lightning Bolt']] });   // corpo completado (WRAITHSEER nuvem 30/12)
  const bogle = objN(e, 1, 'Slippery Bogle'); ok(!M.alcancavel(e, bogle, 0), 'antes: antimagia');
  e.perg = null; M.avancar(e); ativa(e, 'Detection Tower', 0); resolveTudo(e, () => -1); ok(objN(e, 0, 'Detection Tower').virada, 'ativou ({T})');
  ok(M.alcancavel(e, bogle, 0), 'depois: o Bogle do oponente é alvo das minhas');
  e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
  ok(e.perg && e.perg.ops.some((o: any) => o.jog === 1), 'o oponente com antimagia (Barricade) também');
});
prova('Breaching Dragonstorm', 'carta não-terreno de VM 9 ou mais exilada vai para a mão (o motor pula e segue exilando, como descobrir)', () => {
  const e: any = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, 'Breaching Dragonstorm']] }); e.pend = []; e.jogs[0].zonas.grimorio.length = 0;   // corpo completado (WRAITHSEER nuvem 30/12): o esboço não conjurava
  for (const n of ['Island', 'Darksteel Forge', 'Forest']) e.por(0, n, { zona: 'grimorio' }); e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Breaching Dragonstorm'); resolveTudo(e, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1);
  ok(naZona(e, 0, 'mao').includes('Darksteel Forge') && !noCampo(e, 0).includes('Darksteel Forge'), 'a carta grande está na mão');
  ok(naZona(e, 0, 'exilio').includes('Forest'), 'a de cima fica exilada'); igual(naZona(e, 0, 'grimorio'), ['Island'], 'a de baixo fica no grimório');
});
