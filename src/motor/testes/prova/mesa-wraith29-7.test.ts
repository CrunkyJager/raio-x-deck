// src/motor/testes/prova/mesa-wraith29-7.test.ts — WRAITHSEER nuvem 29/12: cartas com "falta" consertadas pela causa.
import { test } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
// O esperado vem do texto Oracle. O grimório da cena é só Wastes. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena, M, ok, igual, resolveTudo, naZona, noCampo, terrenos, conj, ate, atacaCom, fecha, andaAte, objN, ativa } from './ajuda';
const A: any = [0, 'Ornithopter'];
const WA = 'Wastes';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const conjOps = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };

// ───────── família alternativo-opcional (118.9): o custo alternativo de mana mais barato (evocar, "you may pay … rather than")
// é OPCIONAL. A conjuração normal só era oferecida junto com a alternativa ("normal" dentro do mesmo if): sem como pagar a
// alternativa, a carta sumia mesmo com mana para o custo impresso. Cada jeito de pagar agora vale sozinho (pilha/prioridade.ts).
// Nulldrifter: "When you cast this spell, draw two cards. Flying. Annihilator 1. Evoke {2}{U}"; custo {7}.
const ND = 'Nulldrifter';
prova(ND, 'regra 118.9: com sete Wastes (sem {U}) conjura pelo custo normal {7}: compra 2 ao conjurar e fica no campo (não evocada)', () => {
  const e = cena({ campo: terrenos(7, 0, WA), mao: [[0, ND], A] }); const m = mao(e) - 1;
  ok(conjOps(e, ND).length > 0, 'Nulldrifter oferecido pelo custo normal'); conj(e, ND); resolveTudo(e);
  ok(noCampo(e, 0).includes(ND), 'fica no campo'); igual(mao(e), m + 2, 'comprou 2 ao conjurar');
});
prova(ND, 'controle: com três Islands evoca por {2}{U}: compra 2 e é sacrificada ao entrar', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, ND], A] }); const m = mao(e) - 1;
  conj(e, ND); resolveTudo(e); ok(naZona(e, 0, 'cemiterio').includes(ND), 'evocada: sacrificada'); igual(mao(e), m + 2);
});
test('regra 118.9: toda carta com alternativo de mana mais barato ("evocar") é oferecida pelo custo normal quando só o normal fecha', () => {
  const ruins: string[] = [];
  for (const a of readdirSync('banco/cartas/')) { const s = readFileSync('banco/cartas/' + a, 'utf8'); if (!s.includes('"modo":"custoAlternativo","afeta":"este","pagar":{"mana"')) continue;
    const d = JSON.parse(s); if (!(d.tipos || []).includes('Creature') || d.falta || (d.alvos || []).length) continue;   // criatura sem alvo: só o custo decide
    const g = (d.custo.g || 0) + (d.custo.p || []).length; if ((d.custo.p || []).some((x: string) => x.length > 1)) continue;
    const cor = (d.custo.p || [])[0]; const terr = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' } as any;
    // terrenos que pagam o normal mas não a alternativa: Wastes para o genérico, a cor do normal só se a alternativa pedir outra cor
    const alt = d.est.find((x: any) => x.modo === 'custoAlternativo').pagar.mana; if (cor && (alt.p || []).every((x: string) => x === cor)) continue;
    const campo = [...terrenos(g - (d.custo.p || []).length, 0, WA), ...(d.custo.p || []).map((x: string) => [0, terr[x]])];
    const e = cena({ campo, mao: [[0, d.n], A] }); if (!conjOps(e, d.n).length) ruins.push(d.n); }
  igual(ruins, [], 'sem oferta pelo custo normal');
});

// ───────── família custo-fixo-da-copia (118.9): "you may cast the copy by paying {N} rather than paying its mana cost". O jogar
// "agora" (sem dura) ignorava custoJogar (só valia com dura); agora o custo fixo vale nos dois (fx/conjurar.ts, custoBase).
// Blue Mage's Cane: "Equipped creature gets +0/+2, is a Wizard …, and has 'Whenever this creature attacks, exile up to one target
// instant or sorcery card in defending player's graveyard. If you do, copy it. You may cast the copy by paying {3} rather than
// paying its mana cost.'" Equip {2}.
const BC = 'Blue Mage\'s Cane';
const bengala = (n: number) => { const e = cena({ campo: [[0, BC], [0, 'Grizzly Bears'], ...terrenos(n, 0, WA)], mao: [A] }); e.por(1, 'Lightning Bolt', { zona: 'cemiterio' });
  M.avancar(e); ativa(e, BC); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears') : -1); return e; };
const atacaBengala = (e: any, quer = true) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  andaAte(e, 'fimCombate', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => (o.o !== undefined && e.objs[o.o].n === 'Lightning Bolt') || o.jog === 1)
    : p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === (quer ? 'jogar' : 'nenhum')) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (quer ? 'sim' : 'nao')) : -1); };
prova(BC, 'ao atacar exila o Lightning Bolt do cemitério do defensor e conjura a cópia por {3} (com três Wastes): 3 no oponente + 2 do Urso', () => {
  const e = bengala(5); igual(M.resistencia(e, objN(e, 0, 'Grizzly Bears')), 4, '+0/+2');
  const v = e.jogs[1].vida; atacaBengala(e); ok(naZona(e, 1, 'exilio').includes('Lightning Bolt'), 'Bolt exilado'); igual(e.jogs[1].vida, v - 3 - 2, 'cópia do Bolt + Urso');
});
prova(BC, 'controle: sem mana sobrando ({3} não fecha) exila o Bolt mas não conjura a cópia: só os 2 do Urso', () => {
  const e = bengala(2), v = e.jogs[1].vida; atacaBengala(e); ok(naZona(e, 1, 'exilio').includes('Lightning Bolt')); igual(e.jogs[1].vida, v - 2);
});

// ───────── família custo-a-mais-na-permissão (601.2f): "for as long as that card remains exiled, its owner may play it. A spell cast
// this way costs {2} more to cast." O op jogar só tinha custo NO LUGAR (custoJogar); agora custoMais soma ao custo que pagaria.
// Invasion of Gobakhan: "When this Siege enters, look at target opponent's hand. You may exile a nonland card from it. For as long
// as that card remains exiled, its owner may play it. A spell cast this way costs {2} more to cast."
const IG = 'Invasion of Gobakhan', GB = 'Grizzly Bears';
const invade = (forests: number) => { const e = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, IG], A] }); e.por(1, GB, { zona: 'mao' }); e.por(1, 'Forest', { zona: 'mao' });
  for (let i = 0; i < forests; i++) e.por(1, 'Forest');
  conj(e, IG); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim')
    : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === GB)); return e; };
prova(IG, 'ao entrar exila o Urso da mão do oponente (o Forest, terreno, fica); no turno dele, com quatro Forests, ele conjura o Urso do exílio por {1}{G}+{2}', () => {
  const e = invade(4); ok(naZona(e, 1, 'exilio').includes(GB), 'Urso exilado'); ok(naZona(e, 1, 'mao').includes('Forest'), 'terreno fica');
  andaAte(e, 'final'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); M.avancar(e); conj(e, GB); resolveTudo(e); ok(noCampo(e, 1).includes(GB), 'conjurou do exílio');
  igual(e.campo.filter((id: number) => e.objs[id].ctrl === 1 && e.objs[id].n === 'Forest' && !e.objs[id].virada).length, 0, 'pagou 4 (2 do Urso + 2 a mais)');
});
prova(IG, 'controle: com só três Forests (o {2} a mais não fecha) o Urso exilado não é oferecido', () => {
  const e = invade(3); andaAte(e, 'final'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), 'não oferecido com 3');
});

// ───────── família vidência-pôs-no-fundo (701.22): "whenever you put one or more cards on the bottom of your library while scrying,
// [faça X] that many". A vidência só avisava "vidência" (sem quantas foram ao fundo); agora o evento videnciaFundo leva n, e o
// mover com doFundo pega as N de baixo do grimório (sem escolha).
// The Temporal Anchor: "At the beginning of your upkeep, scry 2. Whenever you put one or more cards on the bottom of your library
// while scrying, exile that many cards from the bottom of your library. During each of your turns, you may play cards exiled with
// The Temporal Anchor."
const TA = 'The Temporal Anchor';
const ancora = (fundo: boolean) => { const e = cena({ campo: [[0, TA], ...terrenos(2, 0, 'Forest')], mao: [A], passo: 'desvirar' }); e.por(0, GB, { zona: 'grimorio' });
  andaAte(e, 'principal1', (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === (fundo ? 'fundo' : 'topo')) : -1); return e; };
prova(TA, 'manutenção: vidência 2 com as duas no fundo exila as duas de baixo do grimório; no meu turno conjuro o Urso exilado e jogo o Wastes exilado', () => {
  const e = ancora(true); igual(naZona(e, 0, 'exilio').sort(), [GB, WA].sort(), 'duas exiladas do fundo');
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].zona === 'exilio'), 'Wastes do exílio jogável');
  conj(e, GB); resolveTudo(e); ok(noCampo(e, 0).includes(GB), 'Urso conjurado do exílio');
});
prova(TA, 'controle: deixando as duas no topo, nada vai ao fundo e nada é exilado', () => {
  const e = ancora(false); igual(naZona(e, 0, 'exilio'), [], 'nada exilado');
});

// ───────── família duração-ligada-ao-exílio (611.2b): "[terreno] gains '{T}: Add {C}{C}' until [esta] is cast from exile". O ganho de
// habilidade só sabia "enquanto no campo" ou "até o fim do turno"; agora dura 'enquantoExilado' liga o ganho à carta exilada
// (vale enquanto ela seguir no exílio: conjurada, o ganho some).
// Emrakul, the Exigent Doom ({10}): "{3}, exile this card from your hand: target land gains '{T}: Add {C}{C}' until Emrakul is cast
// from exile. You may cast it from exile." (+ ao conjurar, desvira seus terrenos).
const EM = 'Emrakul, the Exigent Doom';
prova(EM, 'da mão por {3} exila-se; o Forest alvo ganha "{T}: {C}{C}" e com ele + oito Wastes conjuro a Emrakul do exílio; conjurada, o Forest perde o ganho', () => {
  const e = cena({ campo: [...terrenos(11, 0, WA), [0, 'Forest']], mao: [[0, EM], A] }); const fo = objN(e, 0, 'Forest'), n0 = M.atvDe(e, fo).length;
  M.avancar(e); ativa(e, EM); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === fo.id) : -1);
  ok(naZona(e, 0, 'exilio').includes(EM), 'exilada da mão'); igual(M.atvDe(e, fo).length, n0 + 1, 'Forest ganhou {T}: {C}{C}');
  if (fo.virada) { fo.virada = false; e.objs[e.campo.find((id: number) => e.objs[id].n === WA && !e.objs[id].virada)!].virada = true; }   // o agente pagou o {3} com o Forest
  igual(e.campo.filter((id: number) => !e.objs[id].virada).length, 9, 'oito Wastes + o Forest: só fecha {10} com o {C}{C}');
  (e as any).perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === EM), 'conjurável do exílio');
  conj(e, EM); resolveTudo(e); ok(noCampo(e, 0).includes(EM), 'Emrakul no campo'); igual(M.atvDe(e, fo).length, n0, 'conjurada: o ganho acabou');
});
prova(EM, 'controle: sem ativar, a Emrakul na mão não deixa o Forest com habilidade a mais', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, EM], A] }); const fo = objN(e, 0, 'Forest'); igual(M.atvDe(e, fo).length, 1);
});
