// src/motor/testes/prova/mesa-wraith21-4.test.ts — WRAITHSEER nuvem 21/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, objN, ate, atacaCom, fecha, andaAte, terrenos, conj } from './ajuda';

const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nomeN = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === n);
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };

// ---------- família: animar com habilidade estática por prazo maior que o turno (habil.est com dura sempre) ----------
// "−7: Target artifact you control becomes a 9/9 Construct artifact creature and gains vigilance, indestructible, and
// "This creature can't be blocked.""
prova('Vronos, Masked Inquisitor', '−7: o artefato vira Construto 9/9 que não pode ser bloqueado, também nos próximos turnos', () => {
  const e = cena({ campo: [[0, 'Vronos, Masked Inquisitor'], [0, 'Sol Ring'], [1, 'Grizzly Bears']] });
  objN(e, 0, 'Vronos, Masked Inquisitor').marc.loyalty = 7;
  ativa(e, 'Vronos, Masked Inquisitor', 2); resolveTudo(e, ou(nomeN(e, 'Sol Ring'), sim));
  const s = objN(e, 0, 'Sol Ring'), u = objN(e, 1, 'Grizzly Bears');
  igual([M.poder(e, s), M.temTipo(e, s, 'Creature'), M.temKw(e, s, 'indestrutivel')], [9, true, true]);
  ok(!M.bloqueiaEste(e, u, s), 'não pode ser bloqueada');
  ok(s.anim.every((a: any) => a.fim === null), 'sem prazo de fim de turno (para sempre)');
});
prova('Grizzly Bears', 'controle: criatura comum pode ser bloqueada', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  ok(M.bloqueiaEste(e, objN(e, 1, 'Hill Giant'), objN(e, 0, 'Grizzly Bears')), 'bloqueia');
});
prova('regra 613.1f', 'animar: habil.est vale com qualquer prazo; habil.gat só até o fim do turno (o.ganhos sai na limpeza)', () => {
  const est = { est: [{ modo: 'naoPodeSerBloqueada', afeta: 'este' }] }, gat = { gat: [{ ev: 'ataca', quem: { este: true }, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] }] };
  const fx = (dura: string, habil: any) => [{ op: 'animar', em: { alvo: 0 }, p: 2, r: 2, tipos: ['Creature'], dura, habil }];
  ok(M.fxSuportado(fx('sempre', est)), 'est para sempre'); ok(M.fxSuportado(fx('fimDoTurno', gat)), 'gat até o fim do turno');
  ok(!M.fxSuportado(fx('sempre', gat)), 'gat para sempre ainda não');
});

// ---------- família: contar os TIPOS de marcador num objeto (conta {de:'este', o:'tiposMarcador'}) ----------
// "{3}, {T}: Target creature can't be blocked this turn. Until end of turn, it also gains "Whenever this creature deals combat
// damage to a player, draw a card for each kind of counter on it.""
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const blitz = (marc: Record<string, number>) => {
  const e = cena({ campo: [[0, 'Blitzball Stadium'], ...terrenos(3, 0, 'Island') as [number, string][], [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  const u = objN(e, 0, 'Grizzly Bears'); Object.assign(u.marc, marc); const mao0 = e.jogs[0].zonas.mao.length;
  M.avancar(e); ativa(e, 'Blitzball Stadium', 0); resolveTudo(e, nomeN(e, 'Grizzly Bears'));
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio);
  return { e, compradas: e.jogs[0].zonas.mao.length - mao0 };
};
prova('Blitzball Stadium', '{3},{T}: a criatura que causa dano de combate compra uma carta por tipo de marcador nela (+1/+1 e escudo = 2)', () => {
  const { e, compradas } = blitz({ '+1/+1': 2, shield: 1 }); igual(compradas, 2); igual(e.jogs[1].vida, 36, '40 − 4');
});
prova('Blitzball Stadium', 'controle: sem marcador não compra nada', () => { igual(blitz({}).compradas, 0); });
prova('regra 122.1', 'conta tiposMarcador: tipos distintos com pelo menos um marcador, não a soma', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const u = objN(e, 0, 'Grizzly Bears'); Object.assign(u.marc, { '+1/+1': 3, oil: 2, stun: 0 });
  igual(M.qtdDe(e, { conta: { de: 'este', o: 'tiposMarcador' } }, { voce: 0, este: u.id }), 2);
});

// ---------- família: "o controlador do objeto alvo pode" (talvez com decide 'controladorDoAlvo') ----------
// "{T}: Until end of turn, target creature gains "Whenever this creature is dealt damage, you draw that many cards and you lose
// that much life." That creature's controller may have this artifact deal 1 damage to it. Activate only as a sorcery."
const requiem = (alvo: number, resposta: 'sim' | 'nao') => {
  const e = cena({ campo: [[0, 'Requiem Monolith'], [alvo, 'Hill Giant']] }); const perguntados: number[] = [];
  const mao = [0, 1].map(j => e.jogs[j].zonas.mao.length), vida = [0, 1].map(j => e.jogs[j].vida);
  M.avancar(e); ativa(e, 'Requiem Monolith', 0);
  resolveTudo(e, (p: any) => { if (p.tipo === 'talvez') { perguntados.push(p.j); return p.ops.findIndex((o: any) => o.a === resposta); } return nomeN(e, 'Hill Giant')(p); });
  return { e, perguntados, compra: [0, 1].map(j => e.jogs[j].zonas.mao.length - mao[j]), perde: [0, 1].map(j => vida[j] - e.jogs[j].vida) };
};
prova('Requiem Monolith', 'na criatura do oponente: ele decide; aceitando, leva 1, compra 1 e perde 1 (o "you" é o controlador dela)', () => {
  const r = requiem(1, 'sim'); igual(r.perguntados, [1], 'quem decide'); igual([r.compra, r.perde], [[0, 1], [0, 1]]);
  igual(objN(r.e, 1, 'Hill Giant').dano, 1);
});
prova('Requiem Monolith', 'na sua criatura recusando: nada de dano agora, mas o gatilho fica até o fim do turno', () => {
  const r = requiem(0, 'nao'); igual(r.perguntados, [0]); igual([r.compra, r.perde], [[0, 0], [0, 0]]);
  const g = objN(r.e, 0, 'Hill Giant'); M.executar(r.e, { op: 'dano', em: 'este', qtd: 2 } as any, { voce: 1, este: g.id, alvos: [], ilegal: {}, lki: {} } as any, null);
  M.avancar(r.e); resolveTudo(r.e); igual([r.e.jogs[0].zonas.mao.length, 40 - r.e.jogs[0].vida], [2, 2], 'compra 2 e perde 2');
});

// ---------- família: cópia com lealdade inicial trocada (ficha copiaDe com leal, 707.9b) ----------
// "Kicker {2}. When Jace, Mirror Mage enters, if Jace was kicked, create a token that's a copy of Jace, Mirror Mage, except
// it's not legendary and its starting loyalty is 1."
const jace = (chute: boolean) => {
  const e = cena({ mao: [[0, 'Jace, Mirror Mage']], campo: terrenos(5, 0, 'Island') as [number, string][] });
  M.avancar(e); conj(e, 'Jace, Mirror Mage');
  resolveTudo(e, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => chute ? o.v && o.v.chute : !(o.v && o.v.chute)) : -1);
  return { e, jaces: e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === 'Jace, Mirror Mage') };
};
prova('Jace, Mirror Mage', 'com chute: a cópia não é lendária e entra com lealdade 1 (as duas ficam: sem regra da lenda)', () => {
  const { e, jaces } = jace(true); igual(jaces.length, 2);
  const tok: any = jaces.find((o: any) => o.ficha), ori: any = jaces.find((o: any) => !o.ficha);
  ok(tok && ori, 'uma ficha e o original');
  igual([tok.marc.loyalty, ori.marc.loyalty], [1, 4]); ok(!(M.dadoDe(e, tok).super || []).includes('Legendary'), 'ficha não lendária');
  ok((M.dadoDe(e, ori).super || []).includes('Legendary'), 'o original continua lendário');
});
prova('Jace, Mirror Mage', 'controle: sem chute não há cópia', () => { igual(jace(false).jaces.length, 1); });
prova('regra 707.9b', 'cópia "exceto a lealdade inicial é N": o leal da ficha troca o copiado (qualquer planeswalker)', () => {
  const e = cena({ campo: [[0, 'Vronos, Masked Inquisitor']] }); const v = objN(e, 0, 'Vronos, Masked Inquisitor');
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { copiaDe: 'este', naoLendaria: true, leal: 2 } } as any,
    { voce: 0, este: v.id, alvos: [], ilegal: {}, lki: {} } as any, null);
  const tok: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ficha); ok(tok, 'ficha'); igual(tok.marc.loyalty, 2);
});
// "0: Draw a card, then reveal it. Remove a number of loyalty counters from Jace, Mirror Mage equal to the revealed card's mana value."
const jace0 = (topo: string) => {
  const e = cena({ campo: [[0, 'Jace, Mirror Mage']] }); e.jogs[0].zonas.grimorio.length = 0;
  e.por(0, 'Island', { zona: 'grimorio' }); e.por(0, topo, { zona: 'grimorio' });   // o último é o topo
  M.avancar(e); ativa(e, 'Jace, Mirror Mage', 1); resolveTudo(e);
  return { e, mao: e.jogs[0].zonas.mao.map((id: number) => e.objs[id].n), jace: objN(e, 0, 'Jace, Mirror Mage') };
};
prova('Jace, Mirror Mage', '0: compra, revela e tira de Jace lealdade igual ao VM da comprada (Grizzly Bears: 4 − 2 = 2)', () => {
  const r = jace0('Grizzly Bears'); igual(r.mao, ['Grizzly Bears']); igual(r.jace.marc.loyalty, 2);
});
prova('Jace, Mirror Mage', '0: comprando Hill Giant (VM 4) Jace fica com 0 e vai ao cemitério (704.5i)', () => {
  const r = jace0('Hill Giant'); igual(r.mao, ['Hill Giant']); ok(!r.jace, 'saiu do campo'); ok(r.e.jogs[0].zonas.cemiterio.some((id: number) => r.e.objs[id].n === 'Jace, Mirror Mage'), 'no cemitério');
});
prova('Jace, Mirror Mage', 'controle: terreno (VM 0) não tira nada', () => { igual(jace0('Forest').jace.marc.loyalty, 4); });

// ---------- Kaya the Inexorable: só dado (gatilho "sai para o exílio" dado + emblema com jogar em várias zonas) ----------
// "+1: Put a ghostform counter on up to one target nontoken creature. It gains "When this creature dies or is put into exile,
// return it to its owner's hand and create a 1/1 white Spirit creature token with flying.""
// "−7: You get an emblem with "At the beginning of your upkeep, you may cast a legendary spell from your hand, from your
// graveyard, or from among cards you own in exile without paying its mana cost.""
const kaya1 = (sai: 'exilio' | 'cemiterio') => {
  const e = cena({ campo: [[0, 'Kaya the Inexorable'], [0, 'Grizzly Bears']] });
  M.avancar(e); ativa(e, 'Kaya the Inexorable', 0); resolveTudo(e, ou(nomeN(e, 'Grizzly Bears'), sim));
  const u = objN(e, 0, 'Grizzly Bears'); igual(u.marc.ghostform, 1, 'ghostform');
  M.mover(e, u.id, sai); M.avancar(e); resolveTudo(e, sim);
  return { e, mao: e.jogs[0].zonas.mao.map((id: number) => e.objs[id].n), espiritos: e.campo.filter((id: number) => (M.dadoDe(e, e.objs[id]).sub || []).includes('Spirit')).length };
};
prova('Kaya the Inexorable', '+1: exilada, a criatura volta para a mão e cria o Espírito 1/1 voador', () => {
  const r = kaya1('exilio'); igual(r.mao, ['Grizzly Bears']); igual(r.espiritos, 1);
});
prova('Kaya the Inexorable', '+1: controle: morrendo também volta e cria o Espírito', () => {
  const r = kaya1('cemiterio'); igual(r.mao, ['Grizzly Bears']); igual(r.espiritos, 1);
});
const kaya7 = (zona: 'mao' | 'cemiterio' | 'exilio', carta: string) => {
  const e = cena({ campo: [[0, 'Kaya the Inexorable']] }); objN(e, 0, 'Kaya the Inexorable').marc.loyalty = 7;
  M.avancar(e); ativa(e, 'Kaya the Inexorable', 2); resolveTudo(e, sim);
  e.por(0, carta, { zona });
  const n0 = e.turno.n; let ofereceu = false;
  for (let g = 0; g < 800 && !(e.turno.ativo === 0 && e.turno.n > n0 && e.turno.passo === 'principal1'); g++) {
    if (!e.perg) { M.avancar(e); continue; }
    const p = e.perg; let k = p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
    if (k < 0) k = p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id]?.n === carta && o.a !== 'ativar' && o.a !== 'terreno' && p.tipo !== 'acao'));
    if (k >= 0 && p.tipo !== 'talvez') ofereceu = true;
    if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto' || o.a === 'nenhum');
    M.responder(e, k >= 0 ? k : 0, () => false);
  }
  return { e, ofereceu, noCampo: e.campo.some((id: number) => e.objs[id].n === carta && e.objs[id].ctrl === 0) };
};
prova('Kaya the Inexorable', '−7: emblema — na sua manutenção conjura de graça uma lendária do cemitério', () => {
  const r = kaya7('cemiterio', 'Sram, Senior Edificer'); ok(r.noCampo, 'Sram entrou sem pagar');
});
prova('Kaya the Inexorable', '−7: emblema — também do exílio (carta sua)', () => {
  const r = kaya7('exilio', 'Sram, Senior Edificer'); ok(r.noCampo, 'Sram entrou');
});
prova('Kaya the Inexorable', '−7: controle — criatura não lendária no cemitério não é oferecida', () => {
  const r = kaya7('cemiterio', 'Grizzly Bears'); ok(!r.noCampo && !r.ofereceu, 'Grizzly Bears fica');
});

// ---------- família: mana que SÓ paga habilidade ativada (so {habilidade: true}, 106.6) ----------
// "{T}: Add {C}{C}. Spend this mana only to activate abilities."
const joia = (outra: string) => {
  const e = cena({ mao: [[0, 'Sol Ring']], campo: [[0, outra], [0, "Wayfarer's Bauble"]] });
  objN(e, 0, outra).virada = false; M.avancar(e);
  const ops = e.perg ? e.perg.ops : [];
  return { e, conjSol: ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Sol Ring'),
    ativaBauble: ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === "Wayfarer's Bauble") };
};
prova('The Enigma Jewel', "{T}: {C}{C} só para habilidade ativada: não conjura Sol Ring, mas paga o {2} da Wayfarer's Bauble", () => {
  const r = joia('The Enigma Jewel'); ok(!r.conjSol, 'Sol Ring não'); ok(r.ativaBauble, 'Bauble sim');
});
prova('The Enigma Jewel', 'controle: com mana comum ({C}{C} da Sol Ring… aqui Wastes x2) conjura e ativa', () => {
  const e = cena({ mao: [[0, 'Sol Ring']], campo: [[0, 'Wastes'], [0, 'Wastes'], [0, "Wayfarer's Bauble"]] }); M.avancar(e);
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Sol Ring'), 'conjura');
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === "Wayfarer's Bauble"), 'ativa');
});
prova('regra 106.6', 'mana restrita a habilidade na reserva: não paga mágica, paga habilidade', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const g = objN(e, 0, 'Grizzly Bears');
  const m = M.zeroMana(); m.C = 2; e.jogs[0].restrita = [{ m, f: {}, ...M.flagsSo({ habilidade: true }) }];
  igual([M.restritaPara(e, 0, g).length, M.restritaPara(e, 0, { ...g, hab: { fonte: g.id } }).length], [0, 1]);
});
