// src/motor/testes/prova/mesa-reprova50.test.ts — EXARCH nuvem 23/12: ângulos que as provas dos conserta-dores não cobriam. Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, respE, resolveTudo, terrenos, opsDe, conj, alvoObj, alvoJog, ativa, naZona, noCampo, andaAte } from './ajuda';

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
