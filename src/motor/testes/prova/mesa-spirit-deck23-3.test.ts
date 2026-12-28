// src/motor/testes/prova/mesa-spirit-deck23-3.test.ts — SPIRITSEER nuvem 23/12: cartas dos decks Gorbag of Minas Morgul e Okaun/Zndrsplt.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, andaAte, ativa, mais1 } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const nomes = (e: any, j: number) => noCampo(e, j);
const meus = (e: any, j = 0) => e.campo.filter((id: number) => e.objs[id].ctrl === j).map((id: number) => e.objs[id]);
const GB = 'Grizzly Bears', CROW = 'Storm Crow', GG = 'Goblin Guide', GL = 'Goblin Lackey', HG = 'Hill Giant', W = 'Wastes';
const SW = 'Swamp';
const morre = (e: any, o: any, f = (_p: any) => -1) => { e.perg = null; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e, f); };

// ── Raise the Draugr ({1}{B} instantânea) ──
// "Choose one — • Return target creature card from your graveyard to your hand.
//  • Return two target creature cards that share a creature type from your graveyard to your hand."
const RD = 'Raise the Draugr';
prova(RD, 'modo 1: devolve um card de criatura do meu cemitério para a mão', () => {
  const e = cena({ campo: terrenos(2, 0, SW), mao: [[0, RD]] }); e.por(0, GB, { zona: 'cemiterio' });
  conjura(e, RD, ou(modo(0), alvoN(e, GB)));
  ok(naZona(e, 0, 'mao').includes(GB), 'Urso na mão'); ok(!naZona(e, 0, 'cemiterio').includes(GB));
});
prova(RD, 'modo 2: dois cards de criatura que dividem um tipo (dois Goblins) voltam para a mão', () => {
  const e = cena({ campo: terrenos(2, 0, SW), mao: [[0, RD]] }); e.por(0, GG, { zona: 'cemiterio' }); e.por(0, GL, { zona: 'cemiterio' });
  conjura(e, RD, ou(modo(1), alvoN(e, GG), alvoN(e, GL)));
  ok(naZona(e, 0, 'mao').includes(GG) && naZona(e, 0, 'mao').includes(GL), 'os dois Goblins na mão: ' + naZona(e, 0, 'mao'));
});
prova(RD, 'controle: modo 2 com Goblin e Urso (sem tipo em comum) não pode escolher os dois', () => {
  const e = cena({ campo: terrenos(2, 0, SW), mao: [[0, RD]] }); e.por(0, GG, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' });
  let viuUrsoDepoisGoblin = false; let escolheuGoblin = false;
  conjura(e, RD, (p: any) => {
    if (p.tipo === 'modo') return p.ops.findIndex((o: any) => o.m === 1);
    if (p.tipo === 'alvo') {
      if (escolheuGoblin && p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === GB)) viuUrsoDepoisGoblin = true;
      const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GG); if (k >= 0) { escolheuGoblin = true; return k; }
    }
    return -1;
  });
  ok(!viuUrsoDepoisGoblin, 'o Urso não é oferecido junto com o Goblin');
  ok(!(naZona(e, 0, 'mao').includes(GG) && naZona(e, 0, 'mao').includes(GB)), 'os dois não voltaram juntos');
});

// ── Skirk Ridge Exhumer ({1}{B} 1/1) ──
// "{B}, {T}, Discard a card: Create a 1/1 black Zombie Goblin creature token named Festering Goblin.
//  It has "When this token dies, target creature gets -1/-1 until end of turn.""
const SK = 'Skirk Ridge Exhumer', FG = 'Festering Goblin';
prova(SK, '{B},{T}, descarta: ficha 1/1 preta Zombie Goblin chamada Festering Goblin', () => {
  const e = cena({ campo: [[0, SK], [0, SW]], mao: [[0, CROW]] }); ativa(e, SK); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes(CROW), 'descartou'); const f = objN(e, 0, FG); ok(f, 'ficha: ' + nomes(e, 0));
  igual(pt(e, f), [1, 1]); ok(f.ficha, 'é ficha'); ok(objN(e, 0, SK).virada, 'virou');
  const d = M.dadoDe(e, f); ok(d.sub.includes('Zombie') && d.sub.includes('Goblin'), 'Zombie Goblin: ' + d.sub); igual(d.cores, 'B');
});
prova(SK, 'a ficha morre: a criatura alvo recebe -1/-1 até o fim do turno', () => {
  const e = cena({ campo: [[0, SK], [0, SW], [1, GB]], mao: [[0, CROW]] }); ativa(e, SK); resolveTudo(e);
  morre(e, objN(e, 0, FG), alvoN(e, GB, 1));
  igual(pt(e, objN(e, 1, GB)), [1, 1], 'Urso 1/1');
});
prova(SK, 'controle: sem carta na mão não ativa (custo: descartar)', () => {
  const e = cena({ campo: [[0, SK], [0, SW]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SK), 'não oferece');
});

// ── Sling-Gang Lieutenant ({3}{B} 1/1 Goblin) ──
// "When this creature enters, create two 1/1 red Goblin creature tokens. Sacrifice a Goblin: Target player loses 1 life and you gain 1 life."
const SL = 'Sling-Gang Lieutenant';
const goblinsFicha = (e: any) => meus(e).filter((o: any) => o.ficha && M.dadoDe(e, o).sub?.includes('Goblin')).length;
prova(SL, 'entra: duas fichas 1/1 vermelhas de Goblin', () => {
  const e = cena({ campo: terrenos(4, 0, SW), mao: [[0, SL]] }); conjura(e, SL);
  igual(goblinsFicha(e), 2, 'duas fichas: ' + nomes(e, 0));
});
prova(SL, 'sacrifica um Goblin: o jogador alvo perde 1 e eu ganho 1', () => {
  const e = cena({ campo: terrenos(4, 0, SW), mao: [[0, SL]] }); conjura(e, SL);
  const v0 = vida(e, 0), v1 = vida(e, 1);
  ativa(e, SL); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1 || o.j === 1) : -1);
  igual([vida(e, 0) - v0, vida(e, 1) - v1], [1, -1]); igual(goblinsFicha(e) + (objN(e, 0, SL) ? 1 : 0), 2, 'um Goblin a menos');
});
prova(SL, 'ele mesmo é Goblin e pode ser o sacrificado', () => {
  const s = cena({ campo: [[0, SL]] }); ativa(s, SL); resolveTudo(s, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1 || o.j === 1) : -1);
  ok(naZona(s, 0, 'cemiterio').includes(SL), 'ele próprio é Goblin e pode ser sacrificado');
});

// ── Stalactite Stalker ({B} 1/1) ──
// "Menace. At the beginning of your end step, if you descended this turn, put a +1/+1 counter on this creature.
//  {2}{B}, Sacrifice this creature: Target creature gets -X/-X until end of turn, where X is this creature's power."
const ST = 'Stalactite Stalker';
prova(ST, 'ameaça; no meu final, se desci (permanente foi ao meu cemitério), +1/+1', () => {
  const e = cena({ campo: [[0, ST], [0, GB]] }); ok(kw(e, objN(e, 0, ST), 'ameaca'), 'ameaça');
  M.avancar(e); M.mover(e, objN(e, 0, GB).id, 'cemiterio'); andaAte(e, 'limpeza');
  igual(mais1(objN(e, 0, ST)), 1);
});
prova(ST, 'controle: sem descer no turno, nenhum marcador', () => {
  const e = cena({ campo: [[0, ST], [0, GB]] }); andaAte(e, 'limpeza'); igual(mais1(objN(e, 0, ST)), 0);
});
prova(ST, '{2}{B}, sacrifica: alvo recebe -X/-X, X = poder dele (2 com um marcador)', () => {
  const e = cena({ campo: [[0, ST], ...terrenos(3, 0, SW), [1, HG]] }); (objN(e, 0, ST).marc as any) = { '+1/+1': 1 };
  ativa(e, ST); resolveTudo(e, alvoN(e, HG, 1));
  ok(naZona(e, 0, 'cemiterio').includes(ST), 'sacrificado'); igual(pt(e, objN(e, 1, HG)), [1, 1], 'Gigante 3/3 → 1/1');
});

// ── Thran Vigil ({1}{B} encantamento) ──
// "Whenever one or more artifact and/or creature cards leave your graveyard during your turn, put a +1/+1 counter on target creature you control."
const TV = 'Thran Vigil';
prova(TV, 'no meu turno, criatura sai do meu cemitério: +1/+1 na minha criatura alvo', () => {
  const e = cena({ campo: [[0, TV], [0, GB]] }); const c = e.por(0, CROW, { zona: 'cemiterio' }); M.avancar(e);
  M.mover(e, c.id, 'exilio'); resolveTudo(e, alvoN(e, GB, 0)); igual(mais1(objN(e, 0, GB)), 1);
});
prova(TV, 'controle: no turno do oponente ou carta que não é artefato/criatura, nada', () => {
  const e = cena({ campo: [[0, TV], [0, GB]] }); const c = e.por(0, CROW, { zona: 'cemiterio' }); e.turno.ativo = 1; M.avancar(e);
  M.mover(e, c.id, 'exilio'); resolveTudo(e, alvoN(e, GB, 0)); igual(mais1(objN(e, 0, GB)), 0, 'turno do oponente');
  const s = cena({ campo: [[0, TV], [0, GB]] }); const t = s.por(0, SW, { zona: 'cemiterio' }); M.avancar(s);
  M.mover(s, t.id, 'exilio'); resolveTudo(s, alvoN(s, GB, 0)); igual(mais1(objN(s, 0, GB)), 0, 'terreno não conta');
});

// ── Warg Rider ({4}{B} 4/3 Orc) ──
// "Menace. Other Orcs and Goblins you control have menace. At the beginning of combat on your turn, amass Orcs 2."
const WR = 'Warg Rider';
prova(WR, 'ameaça; outros Orcs e Goblins meus têm ameaça (o Urso e o Goblin do oponente não)', () => {
  const e = cena({ campo: [[0, WR], [0, GG], [0, GB], [1, GL]] });
  ok(kw(e, objN(e, 0, WR), 'ameaca')); ok(kw(e, objN(e, 0, GG), 'ameaca'), 'meu Goblin');
  ok(!kw(e, objN(e, 0, GB), 'ameaca'), 'Urso não'); ok(!kw(e, objN(e, 1, GL), 'ameaca'), 'Goblin do oponente não');
});
prova(WR, 'início do combate no meu turno: amassar Orcs 2 (ficha 0/0 Orc Army com dois +1/+1, e ela tem ameaça)', () => {
  const e = cena({ campo: [[0, WR]] }); ate(e, 'atacar');
  const a = meus(e).find((o: any) => o.n !== WR);
  ok(a, 'Exército: ' + nomes(e, 0)); igual(mais1(a), 2); igual(pt(e, a), [2, 2]); ok(kw(e, a, 'ameaca'), 'Orc ganha ameaça');
});

// ── Warteye Witch ({2}{B} 3/2) ──
// "Whenever this creature or another creature you control dies, scry 1."
const WW = 'Warteye Witch';
const vid = (cont: { n: number }) => (p: any) => { if (p.tipo === 'videncia') { cont.n++; return p.ops.findIndex((o: any) => o.a === 'fundo'); } return -1; };
prova(WW, 'outra criatura minha morre: vidência 1', () => {
  const e = cena({ campo: [[0, WW], [0, GB]] }); const c = { n: 0 }; morre(e, objN(e, 0, GB), vid(c)); igual(c.n, 1);
});
prova(WW, 'ela mesma morre: vidência 1', () => {
  const e = cena({ campo: [[0, WW]] }); const c = { n: 0 }; morre(e, objN(e, 0, WW), vid(c)); igual(c.n, 1);
});
prova(WW, 'controle: criatura do oponente morre, nada', () => {
  const e = cena({ campo: [[0, WW], [1, GB]] }); const c = { n: 0 }; morre(e, objN(e, 1, GB), vid(c)); igual(c.n, 0);
});

// ── Weirding Shaman ({1}{B} 2/1 Goblin) ──
// "{3}{B}, Sacrifice a Goblin: Create two 1/1 black Goblin Rogue creature tokens."
const WS = 'Weirding Shaman';
prova(WS, '{3}{B}, sacrifica um Goblin: duas fichas 1/1 pretas Goblin Rogue', () => {
  const e = cena({ campo: [[0, WS], [0, GL], ...terrenos(4, 0, SW)] }); ativa(e, WS);
  resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id]?.n === GL) || (o.o !== undefined && e.objs[o.o]?.n === GL)));
  const fichas = meus(e).filter((o: any) => o.ficha);
  igual(fichas.length, 2, 'duas fichas: ' + nomes(e, 0));
  for (const f of fichas) { igual(pt(e, f), [1, 1]); const d = M.dadoDe(e, f); ok(d.sub.includes('Goblin') && d.sub.includes('Rogue'), 'Goblin Rogue'); igual(d.cores, 'B'); }
  ok(naZona(e, 0, 'cemiterio').includes(GL) || naZona(e, 0, 'cemiterio').includes(WS), 'um Goblin sacrificado');
});
prova(WS, 'controle: sem mana suficiente ({3}{B}) não ativa', () => {
  const e = cena({ campo: [[0, WS], ...terrenos(3, 0, SW)] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === WS), 'não oferece com 3 manas');
});

// ── Bloodsworn Steward ({2}{R}{R} 4/4) ──
// "Flying. Commander creatures you control get +2/+2 and have haste."
const BS = 'Bloodsworn Steward', CM = 'Goblin Guide';
prova(BS, 'voa; meu comandante criatura ganha +2/+2 e pressa (a outra criatura não)', () => {
  const e = cena({ cmd: [CM], campo: [[0, BS], [0, GB]] }); const c = e.por(0, CM); c.cmd = true;
  ok(kw(e, objN(e, 0, BS), 'voar'), 'voa'); igual(pt(e, c), [4, 4]); ok(kw(e, c, 'pressa'), 'pressa');
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso não');
});

// ── Chance Encounter ({2}{R}{R} encantamento) ──
// "At the beginning of your upkeep, if this enchantment has ten or more luck counters on it, you win the game."
const CE = 'Chance Encounter';
const sorte = (n: number) => {
  const e = cena({ campo: [[0, CE]] }); (objN(e, 0, CE).marc as any) = { luck: n };
  e.turno.ativo = 1; e.turno.passo = 'final'; andaAte(e, 'compra'); return e;
};
prova(CE, 'na minha manutenção com dez marcadores de sorte: venço o jogo', () => {
  const e = sorte(10); ok(e.fim && e.fim.vencedor === 0 || e.jogs[1].perdeu, 'venci: ' + JSON.stringify(e.fim));
});
prova(CE, 'controle: com nove, nada', () => {
  const e = sorte(9); ok(!(e.fim && e.fim.vencedor === 0) && !e.jogs[1].perdeu, 'não venci');
});
prova(CE, '"Whenever you win a coin flip, put a luck counter": ganhei duas → 2 marcadores; o oponente ganhar não conta', () => {
  const e = cena({ jogs: 2, campo: [[0, CE]] }); const o = objN(e, 0, CE);
  for (const j of [0, 1, 0]) M.evento(e, { ev: 'ganhaMoeda', j });
  if (!e.perg) M.avancar(e); resolveTudo(e);
  igual((o.marc as any)?.luck || 0, 2);
});
void [atacaCom, fecha, noCampo];
