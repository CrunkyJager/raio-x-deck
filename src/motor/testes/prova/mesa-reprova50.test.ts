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
