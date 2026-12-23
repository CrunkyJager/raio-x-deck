// src/motor/testes/prova/mesa-wraith23-6.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { test } from 'vitest';
import { prova, cena, M, ok, igual, respE, naZona, noCampo, opsDe, resolveTudo, objN, terrenos, mais1 } from './ajuda';

// ---------- família: mana com custo de descartar (pilha/manaesc.ts: descartar N fixo é custo com escolha, ação manaEsc) ----------
// Skirge Familiar: "Flying / Discard a card: Add {B}."
test('regra (605.3a, 602.2b): habilidade de mana com "descartar N" é custo com escolha — manaEsc sim, plano automático não; X não', () => {
  const fx = [{ op: 'mana', prod: ['B'], qtd: 1 }];
  ok(M.manaEscSuportada({ deMana: true, custo: { descartar: 2 }, fx } as any), 'descartar 2: manaEsc');
  ok(!M.custoManaOk({ descartar: 1 } as any), 'fora do plano automático (não descarta sem perguntar)');
  ok(!M.manaEscSuportada({ deMana: true, custo: { descartar: 'X' }, fx } as any), "descartar 'X' fica de fora");
});
const SF = 'Skirge Familiar';
const descMana = (e: any) => opsDe(e, 'manaEsc').filter((o: any) => e.objs[o.id].n === SF);
prova('Skirge Familiar', 'Discard a card: Add {B} — descarta uma carta da mão e põe {B} na reserva (sem usar a pilha)', () => {
  const e = cena({ campo: [[0, SF]], mao: [[0, 'Grizzly Bears'], [0, 'Hill Giant']] }); M.avancar(e);
  ok(descMana(e).length > 0, 'a opção de mana aparece');
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === SF); resolveTudo(e, () => 0);
  igual(e.jogs[0].reserva.B, 1, '{B} na reserva'); igual(naZona(e, 0, 'mao').length, 1, 'uma carta saiu da mão');
  igual(naZona(e, 0, 'cemiterio').length, 1, 'foi para o cemitério (descartada)'); igual(e.pilha.length, 0, 'sem pilha (605.3a)');
});
prova('Skirge Familiar', 'controle: mão vazia, não há o que descartar — sem a opção', () => {
  const e = cena({ campo: [[0, SF]] }); M.avancar(e); igual(descMana(e).length, 0);
});

// ---------- família: "a menos que pague" com mana contada (fx anular + aMenosQue.qtd: conta junta 'maior') ----------
// Repulsive Mutation: "Put X +1/+1 counters on target creature you control. Then counter up to one target spell unless its
// controller pays mana equal to the greatest power among creatures you control." O formato já tinha: custo {mana:{x:1}} + qtd.
const RM = 'Repulsive Mutation', CROW = 'Storm Crow', BEARS = 'Grizzly Bears';
const mutacao = (x: number, paga: boolean) => {
  const e = cena({ campo: [[0, BEARS], ...terrenos(x, 0, 'Wastes'), [0, 'Forest'], [0, 'Island']], mao: [[0, RM]] });
  e.por(1, CROW, { zona: 'mao' }); for (let i = 0; i < 5; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CROW) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (s: any) => s.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou o Storm Crow (sobram {3})');
  for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'));
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === RM && (o.x === undefined || o.x === x));
  resolveTudo(e, (p: any) => {
    if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.x === x || o.v === x);
    if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.o !== undefined && [BEARS, CROW].includes(e.objs[o.o].n));
    if (p.tipo === 'aMenosQuePagar') return p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar'));
    return -1;
  });
  return e;
};
prova('Repulsive Mutation', 'X=2: Urso 4/4; o oponente tem {3} e não paga 4 (maior poder) — Storm Crow anulado', () => {
  const e = mutacao(2, true);
  igual(mais1(objN(e, 0, BEARS)), 2, 'dois +1/+1'); ok(!noCampo(e, 1).includes(CROW), 'não entrou'); ok(naZona(e, 1, 'cemiterio').includes(CROW), 'anulado');
});
prova('Repulsive Mutation', 'controle: X=1, Urso 3/3: com {3} o oponente paga e o Storm Crow entra', () => {
  const e = mutacao(1, true); igual(mais1(objN(e, 0, BEARS)), 1); ok(noCampo(e, 1).includes(CROW), 'pagou 3 e entrou');
});

// ---------- família: alvo "como se não tivesse antimagia" e resguardo que não dispara (est comoSemAntimagia, estado/sem-antimagia.ts) ----------
// Nowhere to Run: "Creatures your opponents control can be the targets of spells and abilities as though they didn't have
// hexproof. Ward abilities of those creatures don't trigger."
const NR = 'Nowhere to Run', BOLT = 'Lightning Bolt', BOGLE = 'Slippery Bogle', THOP = 'Adrix and Nev, Twincasters';
const alvosDoRaio = (com: boolean, quem: string) => {
  const e = cena({ campo: [...(com ? [[0, NR]] : []), [1, quem], [0, 'Mountain']] as [number, string][], mao: [[0, BOLT]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BOLT);
  const nomes: string[] = []; if (e.perg && e.perg.tipo === 'alvo') nomes.push(...e.perg.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : ''));
  return { e, nomes };
};
test('regra (702.11b): est comoSemAntimagia — o objeto de afeta com antimagia fica alcançável; o de fora, não', () => {
  const e = cena({ campo: [[0, NR], [1, BOGLE], [0, BOGLE]] });
  ok(M.alcancavel(e, objN(e, 1, BOGLE), 0), 'a do oponente: alcançável'); ok(M.ignoraAntimagia(e, objN(e, 1, BOGLE)));
  ok(!M.ignoraAntimagia(e, objN(e, 0, BOGLE)), 'a minha não está em afeta (para o oponente, segue com antimagia)');
  ok(!M.alcancavel(e, objN(e, 0, BOGLE), 1), 'o oponente não mira a minha');
});
prova('Nowhere to Run', 'criatura do oponente com antimagia (Slippery Bogle) pode ser alvo do meu Lightning Bolt', () => {
  const { e, nomes } = alvosDoRaio(true, BOGLE); ok(nomes.includes(BOGLE), 'alvos: ' + nomes);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === BOGLE) : -1);
  ok(naZona(e, 1, 'cemiterio').includes(BOGLE), 'o Bogle morreu');
});
prova('Nowhere to Run', 'controle: sem o encantamento, o Bogle não é alvo', () => { ok(!alvosDoRaio(false, BOGLE).nomes.includes(BOGLE)); });
prova('Nowhere to Run', 'resguardo {2} do oponente não dispara: o Bolt (sem mana sobrando) mata Adrix and Nev', () => {
  const { e } = alvosDoRaio(true, THOP);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === THOP) : -1);
  ok(naZona(e, 1, 'cemiterio').includes(THOP), 'morreu (o resguardo não anulou)');
});
prova('Nowhere to Run', 'controle: sem ele, o resguardo anula o Bolt (não tenho {2})', () => {
  const { e } = alvosDoRaio(false, THOP);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === THOP) : -1);
  ok(noCampo(e, 1).includes(THOP), 'Adrix and Nev ficou');
});

// ---------- família: etapa extra dentro da fase (faseExtra fase 'manutencao' + condição primeiraManutencao; depoisDoPasso em combate.ts) ----------
// Paradox Haze: "Enchant player / At the beginning of enchanted player's first upkeep each turn, that player gets an additional
// upkeep step after this step."
const PH = 'Paradox Haze', ARENA = 'Phyrexian Arena';
const manutencoes = (haze: boolean) => {
  const e = cena({ campo: [[1, ARENA], ...(haze ? [[0, PH]] : [])] as [number, string][] });
  if (haze) objN(e, 0, PH).encJog = 1;
  let n = 0; const v0 = e.jogs[1].vida;
  for (let g = 0; g < 400 && !(e.turno.ativo === 1 && e.turno.passo === 'compra'); g++) {
    if (!e.perg) { M.avancar(e, (x: any) => x.turno.ativo === 1 && x.turno.passo === 'compra'); continue; }
    const antes = e.turno.passo;
    M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : 0);
    if (antes !== 'manutencao' && e.turno.passo === 'manutencao' && e.turno.ativo === 1) n++;
  }
  return { e, perdeu: v0 - e.jogs[1].vida };
};
test('regra (500.8): faseExtra manutencao põe uma etapa de manutenção logo depois desta; primeiraManutencao só na primeira', () => {
  const e = cena({}); e.turno.passo = 'manutencao';
  ok(M.seOk({ primeiraManutencao: true }), 'condição conhecida');
  M.executar(e, { op: 'faseExtra', fase: 'manutencao' } as any, { voce: 0 });
  igual(M.depoisDoPasso(e, 'manutencao'), 'manutencao', 'a próxima etapa é outra manutenção');
  igual(M.depoisDoPasso(e, 'manutencao'), null, 'só uma');
});
prova('Paradox Haze', 'o jogador encantado tem duas manutenções: o Phyrexian Arena dele dispara duas vezes (perde 2)', () => {
  const { e, perdeu } = manutencoes(true); igual(perdeu, 2, 'duas manutenções, não infinitas'); igual(e.turno.ativo, 1);
});
prova('Paradox Haze', 'controle: sem a aura, uma manutenção só (perde 1)', () => { igual(manutencoes(false).perdeu, 1); });

// ---------- família: P/R base do último card exilado com este (conta junta 'ultimo' + ptDefinido de 'este' com se) ----------
// Duplicant: "Imprint — When this creature enters, you may exile target nontoken creature. As long as a card exiled with this
// creature is a creature card, this creature has the power, toughness, and creature types of the last creature card exiled
// with it. It's still a Shapeshifter." (os tipos de criatura seguem em falta)
const DU = 'Duplicant', HG = 'Hill Giant', CRAW = 'Serra Angel';
const conjDup = (alvo: string | null) => {
  const e = cena({ campo: [...terrenos(6, 0, 'Mountain'), [1, HG], [1, CRAW]] as [number, string][], mao: [[0, DU]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DU);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (alvo || HG))
    : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (alvo ? 'sim' : 'nao')) : -1);
  return e;
};
const ptDe = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
test('regra (contagem): junta "ultimo" lê o objeto de ts mais novo do filtro', () => {
  const e = cena({ campo: [[0, HG], [0, CRAW]] }); const f = { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' };
  const ult = [objN(e, 0, HG), objN(e, 0, CRAW)].sort((a: any, b: any) => b.ts - a.ts)[0];
  igual(M.qtd(e, { conta: { de: { f }, o: 'poder', junta: 'ultimo' } }, { voce: 0 }), M.poder(e, ult));
});
prova('Duplicant', 'exila a Serra Angel (4/4): o Duplicant fica 4/4 e continua Shapeshifter', () => {
  const e = conjDup(CRAW), d = objN(e, 0, DU); igual(ptDe(e, d), [4, 4]); ok((M.dadoDe(e, d).sub || []).includes('Shapeshifter'));
});
prova('Duplicant', 'exila o Hill Giant (3/3): fica 3/3', () => { const e = conjDup(HG); igual(ptDe(e, objN(e, 0, DU)), [3, 3]); });
prova('Duplicant', 'controle: sem exilar nada, fica 2/4', () => { const e = conjDup(null); igual(ptDe(e, objN(e, 0, DU)), [2, 4]); });
