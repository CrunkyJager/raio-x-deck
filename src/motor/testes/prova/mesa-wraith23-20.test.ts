// src/motor/testes/prova/mesa-wraith23-20.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela CAUSA (uma família por bloco).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { test } from 'vitest';
import { prova, reprovada, naZona, cena as cenaBase, M, ok, igual, objN, respE, resolveTudo, terrenos, noCampo, ate, atacaCom, fecha, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);

// ── família "mana que sairia vira <cor>" (106.4): manaFica só sabia virar incolor; agora viraCor ──
const OZ = 'Ozai, the Phoenix King';
test('regra: manaFica viraCor troca a mana que sairia pela cor; incolor segue virando {C}', () => {
  const e = cena({ campo: [[0, OZ], [1, 'Horizon Stone']] });
  e.jogs[0].reserva = { ...M.zeroMana(), G: 2, U: 1 }; e.jogs[1].reserva = { ...M.zeroMana(), B: 3 };
  M.esvaziarReservas(e);
  igual(e.jogs[0].reserva.R, 3, 'Ozai: 3 vermelhas'); igual(e.jogs[0].reserva.G, 0); igual(e.jogs[1].reserva.C, 3, 'Horizon Stone: incolor');
});
prova(OZ, 'If you would lose unspent mana, that mana becomes red instead', () => {
  const e = cena({ campo: [[0, OZ]] }); e.jogs[0].reserva = { ...M.zeroMana(), W: 1, B: 1, C: 2 };
  M.esvaziarReservas(e); igual(e.jogs[0].reserva.R, 4, 'tudo vira vermelha'); igual(e.jogs[0].reserva.C, 0);
});
prova(OZ, 'controle: o oponente perde a mana normalmente', () => {
  const e = cena({ campo: [[0, OZ]] }); e.jogs[1].reserva = { ...M.zeroMana(), G: 2 };
  M.esvaziarReservas(e); igual(e.jogs[1].reserva.G + e.jogs[1].reserva.R, 0, 'sumiu');
});

// ── família "jogador perde todos os marcadores" (122.1): tipoMarc 'todos' só valia para objeto; agora também com quem (jogador) ──
const FA = 'Final Act';
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const modos = (quero: number[]) => (p: any) => {
  if (p.tipo !== 'modo') return -1;
  const k = p.ops.findIndex((o: any) => o.m !== undefined && quero.includes(o.m) && !(p.ja || []).includes(o.m));
  return k >= 0 ? k : p.ops.findIndex((o: any) => o.m === undefined);
};
test('regra: marcador tipoMarc todos com quem tira veneno e os de J.marc do jogador', () => {
  const e = cena({}); e.jogs[1].veneno = 4; e.jogs[1].marc = { energy: 3, experience: 2 }; e.jogs[0].marc = { energy: 5 };
  M.executar(e, { op: 'marcador', quem: 'cadaOponente', tipoMarc: 'todos', tirar: true, qtd: 1 }, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} });
  igual([e.jogs[1].veneno || 0, e.jogs[1].marc.energy, e.jogs[1].marc.experience, e.jogs[0].marc.energy], [0, 0, 0, 5]);
});
prova(FA, '• Each opponent loses all counters (quinto modo)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Swamp'), [0, 'Grizzly Bears']], mao: [[0, FA]] });
  e.jogs[1].veneno = 3; e.jogs[1].marc = { energy: 4 }; e.jogs[0].marc = { energy: 2 };
  conjura(e, FA, modos([4]));
  igual([e.jogs[1].veneno || 0, e.jogs[1].marc.energy, e.jogs[0].marc.energy], [0, 0, 2], 'o oponente perde, você não');
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'sem o modo das criaturas, ficam');
});
prova(FA, 'controle: os quatro primeiros modos seguem (criaturas e cemitérios)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Swamp'), [0, 'Grizzly Bears']], mao: [[0, FA]] }); e.jogs[1].marc = { energy: 4 };
  conjura(e, FA, modos([0]));
  ok(!noCampo(e).includes('Grizzly Bears'), 'destruída'); igual(e.jogs[1].marc.energy, 4, 'sem o quinto modo, fica');
});

// ── Ikra Shidiqi: o banco não tinha o gatilho (a peça {de evento, o resist} já existia: dano de combate de criatura sua) ──
const IK = 'Ikra Shidiqi, the Usurper';
prova(IK, "Whenever a creature you control deals combat damage to a player, you gain life equal to that creature's toughness", () => {
  const e = cena({ campo: [[0, IK], [0, 'Grizzly Bears']] }); e.pend = []; const v0 = e.jogs[0].vida;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  andaAte(e, 'principal2'); resolveTudo(e);
  igual(e.jogs[0].vida, v0 + 2, 'ganha 2 (resistência do Grizzly Bears)');
});
prova(IK, 'controle: atacando com a própria Ikra (3/7), ganha 7', () => {
  const e = cena({ campo: [[0, IK]] }); e.pend = []; const v0 = e.jogs[0].vida;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, IK)); fecha(e, 'atacar');
  andaAte(e, 'principal2'); resolveTudo(e);
  igual(e.jogs[0].vida, v0 + 7);
});

// ── família "a maior vida entre os OPONENTES" ("no opponent has more life"): só havia {de jogadores, o vida, junta maior} (você incluído) ──
const GA = 'Guild Artisan';
const comArtesa = (vidas: number[]) => {
  const e = cena({ jogs: 3, campo: [[0, GA]] }); const k = e.por(0, 'Grizzly Bears'); k.cmd = true; e.perg = null;
  vidas.forEach((v, j) => { e.jogs[j].vida = v; }); return [e, k];
};
const tesouros = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === 0 && o.n === 'Treasure').length;
const atacaJog = (e: any, o: any, alvo = 1) => { o.doente = false; o.entrouT = -1; ate(e, 'atacar'); atacaCom(e, o, { jog: alvo }); fecha(e, 'atacar'); andaAte(e, 'principal2'); };
test('regra: {de oponentes, o vida, junta maior} é a maior vida entre os oponentes (você fora)', () => {
  ok(M.contaOk({ de: 'oponentes', o: 'vida', junta: 'maior' }), 'válida'); ok(!M.contaOk({ de: 'oponentes', o: 'vida' }), 'sem junta: não');
  const e = cena({ jogs: 3 }); e.jogs[0].vida = 50; e.jogs[1].vida = 20; e.jogs[2].vida = 31;
  igual(M.contar(e, { de: 'oponentes', o: 'vida', junta: 'maior' }, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} }), 31);
  igual(M.contar(e, { de: 'jogadores', o: 'vida', junta: 'maior' }, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} }), 50, 'jogadores segue com você');
});
prova(GA, 'if no opponent has more life than that player: você com mais vida que todos não atrapalha (dois Tesouros)', () => {
  const [e, k] = comArtesa([60, 30, 25]); atacaJog(e, k, 1); igual(tesouros(e), 2);
});
prova(GA, 'controle: outro oponente tem mais vida que o atacado → nada', () => {
  const [e, k] = comArtesa([60, 20, 35]); atacaJog(e, k, 1); igual(tesouros(e), 0);
});

// ── família "como se não tivesse antimagia" com prazo, em jogador e só para as suas (702.11b/c): comoSemAntimagia só era estática
//    de permanente, só objeto e para todos; agora também em efeitoTemporario, com jogadores 'oponentes' e soSuas ──
const DT = 'Detection Tower', BOLT = 'Lightning Bolt', BOGLE = 'Slippery Bogle', CBAR = 'Crystal Barricade';
const torreAtiva = (e: any) => M.executar(e, M.carta(DT).atv[1].fx[0], { voce: 0, este: objN(e, 0, DT).id, alvos: [], ilegal: {}, lki: {} } as any);
const alvosDoRaio = (e: any, j = 0) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BOLT);
  return !e.perg || e.perg.tipo !== 'alvo' ? [] : e.perg.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : o.jog !== undefined ? 'j' + o.jog : ''); };
test('regra: comoSemAntimagia temporária — jogadores oponentes e soSuas só para quem controla', () => {
  const e = cena({ campo: [[0, DT], [1, BOGLE], [1, CBAR]] });
  ok(!M.ignoraAntimagiaJog(e, 1, 0), 'antes: nada'); torreAtiva(e);
  ok(M.ignoraAntimagiaJog(e, 1, 0), 'o oponente, para mim'); ok(!M.ignoraAntimagiaJog(e, 0, 1), 'eu não sou oponente de mim mesmo');
  ok(M.alcancavel(e, objN(e, 1, BOGLE), 0), 'a criatura dele, para mim');
  igual(M.ignoraAntimagia(e, objN(e, 1, BOGLE), 1), false, 'soSuas: para outro jogador não vale');
});
prova(DT, '{1}, {T}: until end of turn, your opponents and creatures your opponents control with hexproof can be the targets of your spells', () => {
  const e = cena({ campo: [[0, DT], [0, 'Mountain'], [1, BOGLE], [1, CBAR]], mao: [[0, BOLT]] });
  ok(!alvosDoRaio(cena({ campo: [[0, DT], [0, 'Mountain'], [1, BOGLE], [1, CBAR]], mao: [[0, BOLT]] })).includes(BOGLE), 'sem ativar: o Bogle não é alvo');
  torreAtiva(e); const al = alvosDoRaio(e);
  ok(al.includes(BOGLE), 'o Bogle vira alvo'); ok(al.includes('j1'), 'o oponente com antimagia vira alvo');
});
prova(DT, 'controle: sem o efeito temporário a antimagia volta; e a habilidade de mana segue dando {C}', () => {
  const e = cena({ campo: [[0, DT], [1, BOGLE]] }); torreAtiva(e); ok(M.alcancavel(e, objN(e, 1, BOGLE), 0));
  e.efTemp = []; ok(!M.alcancavel(e, objN(e, 1, BOGLE), 0), 'sem o efeito: antimagia volta');
  igual(M.carta(DT).atv[0].fx[0].prod, ['C']);
});

// ── família "exile until you exile a nonland card; cast it if mana value ≤ N, else to hand" (não é descobrir, 701.57):
//    descobrir pulava a de vm maior e mandava o resto ao fundo; agora descobrir ateNaoTerreno ──
const BD = 'Breaching Dragonstorm';
const tempestade = (topo: string[], quer: 'jogar' | 'mao') => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain')], mao: [[0, BD]] }); e.pend = [];
  for (const n of ['Forest', ...topo]) e.por(0, n, { zona: 'grimorio' });   // o último é o topo
  e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BD);
  resolveTudo(e, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === quer) : -1);
  return e;
};
test('regra: descobrir ateNaoTerreno para na primeira não-terreno; o resto fica exilado', () => {
  ok(M.carta(BD).gat[0].fx[0].ateNaoTerreno === true);
  const e = tempestade(['Ancient Stone Idol', 'Island', 'Plains'], 'jogar');   // topo: Plains, Island, depois o Idol (vm 10)
  igual(naZona(e, 0, 'mao').includes('Ancient Stone Idol'), true, 'vm 10 > 8: vai para a mão (não pula)');
  igual(['Island', 'Plains'].every(n => naZona(e, 0, 'exilio').includes(n)), true, 'terrenos exilados ficam no exílio');
  ok(naZona(e, 0, 'grimorio').includes('Forest'), 'o resto do grimório não mexe');
});
prova(BD, "When this enters, exile until a nonland card. You may cast it without paying its mana cost if that spell's mana value is 8 or less", () => {
  const e = tempestade(['Grizzly Bears', 'Island'], 'jogar');
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'conjurou de graça (vm 2)'); ok(naZona(e, 0, 'exilio').includes('Island'), 'a Island fica no exílio');
});
prova(BD, "controle: If you don't, put that card into your hand", () => {
  const e = tempestade(['Grizzly Bears', 'Island'], 'mao');
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'recusou: para a mão'); ok(!noCampo(e, 0).includes('Grizzly Bears'));
});

// ── reprovadas desta rodada (o motivo diz a peça que falta) ──
reprovada('Sower of Discord', 'As this enters, choose two players; damage to one makes the other lose that much life',
  'não há "escolha N jogadores ao entrar" guardada no objeto, nem gatilho de dano filtrado pelo par escolhido com "o outro" como alvo da perda: peça nova (escolha de jogadores ligada à permanente) maior que esta rodada', () => {});
reprovada('Vexing Puzzlebox', '{T}: Add one mana of any color. Roll a d20; whenever you roll one or more dice, charge counters equal to the result',
  'habilidade de mana do motor não resolve outros efeitos junto (605.3b: rolar o d20 na própria habilidade de mana); o gatilho ev rolaDado existe, mas a conta não lê o resultado do evento ({de evento} sem v), e sem o d20 na mana quase nunca rola. Mexer no caminho de mana (mana.ts, plano de pagamento) não é seguro nesta rodada', () => {});
