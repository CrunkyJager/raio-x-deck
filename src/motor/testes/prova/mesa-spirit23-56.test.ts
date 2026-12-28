// src/motor/testes/prova/mesa-spirit23-56.test.ts — SPIRITSEER nuvem 23/12: 10 cartas novas entre as mais jogadas no Commander (EDHREC).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, andaAte, podeConjurar, ativa } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const SW = 'Swamp', IS = 'Island', FO = 'Forest', MT = 'Mountain', PL = 'Plains', GB = 'Grizzly Bears', HG = 'Hill Giant';
const sim = (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' || p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim' || o.sim) : -1;
const nao = (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' || p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v === false || o.a === 'nao' || o.nao) : -1;
const e2 = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const comMoeda = <T,>(cara: boolean, fn: () => T): T => { const A = M.aleat; try { M.aleat = () => (cara ? 0.9 : 0.1); return fn(); } finally { M.aleat = A; } };
const fichas = (e: any, j = 0) => e.campo.filter((id: number) => e.objs[id].ficha && e.objs[id].ctrl === j).map((id: number) => e.objs[id]);

// ── Knight Exemplar ({W}{W} Human Knight 2/2) ──
const KE = 'Knight Exemplar', KN = 'Knight of the White Orchid';
prova(KE, 'First strike: 2/2 com primeiro ataque', () => {
  const e = cena({ campo: [[0, KE]] }); const o = objN(e, 0, KE); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'primeiroAtaque'));
});
prova(KE, 'Other Knight creatures you control get +1/+1 and have indestructible: o meu Cavaleiro cresce e fica indestrutível; ele mesmo, o Urso e o Cavaleiro do oponente não', () => {
  const e = cena({ campo: [[0, KE], [0, KN], [0, GB], [1, KN]] });
  const k = objN(e, 0, KN); igual(pt(e, k), [3, 3], 'Cavaleiro meu +1/+1'); ok(kw(e, k, 'indestrutivel'), 'indestrutível');
  const x = objN(e, 0, KE); igual(pt(e, x), [2, 2], 'ele mesmo não'); ok(!kw(e, x, 'indestrutivel'));
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso não'); const o = objN(e, 1, KN); igual(pt(e, o), [2, 2], 'do oponente não'); ok(!kw(e, o, 'indestrutivel'));
});
prova(KE, 'indestrutível: o meu Cavaleiro sobrevive a destruir', () => {
  const e = cena({ campo: [[0, KE], [0, KN], ...terrenos(3, 0, SW)], mao: [[0, 'Murder']] });
  conjura(e, 'Murder', alvoN(e, KN, 0)); ok(noCampo(e, 0).includes(KN), 'ficou'); ok(naZona(e, 0, 'cemiterio').includes('Murder'), 'o Murder resolveu');
});

// ── Mardu Siegebreaker ({1}{R}{W}{B} 4/4, toque mortífero, pressa) ──
const MS = 'Mardu Siegebreaker';
const terrMS = () => [...terrenos(2, 0, MT), [0, PL], [0, SW]];
prova(MS, 'Deathtouch, haste: 4/4 com toque mortífero e pressa', () => {
  const e = cena({ campo: [[0, MS]] }); const o = objN(e, 0, MS); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'toqueMortifero') && kw(e, o, 'pressa'));
});
prova(MS, 'When this enters, exile up to one other target creature you control until this leaves: exila o Gigante; saiu o Siegebreaker, o Gigante volta', () => {
  const e = cena({ campo: [...terrMS(), [0, HG]], mao: [[0, MS]] }); conjura(e, MS, alvoN(e, HG, 0));
  ok(naZona(e, 0, 'exilio').includes(HG), 'Gigante exilado'); ok(!noCampo(e, 0).includes(HG));
  M.mover(e, objN(e, 0, MS).id, 'cemiterio'); resolveTudo(e); ok(noCampo(e, 0).includes(HG), 'voltou');
});
prova(MS, 'Whenever this attacks, for each opponent, a tapped token copy of the exiled card attacking that opponent; sacrifice at your next end step (3 jogadores: 2 cópias)', () => {
  const e = cena({ jogs: 3, campo: [...terrMS(), [0, HG]], mao: [[0, MS]] }); conjura(e, MS, alvoN(e, HG, 0));
  const s = objN(e, 0, MS); const v1 = vida(e, 1), v2 = vida(e, 2); ate(e, 'atacar'); atacaCom(e, s); fecha(e, 'atacar'); resolveTudo(e);
  const fx = fichas(e).filter((o: any) => o.n === HG); igual(fx.length, 2, 'uma cópia por oponente'); ok(fx.every((o: any) => o.virada), 'viradas');
  igual([v1 - vida(e, 1), v2 - vida(e, 2)], [4 + 3, 3], 'uma cópia (3) atacando cada oponente; o Siegebreaker (4) no 1');
  andaAte(e, 'limpeza'); igual(fichas(e).filter((o: any) => o.n === HG).length, 0, 'sacrificadas no final'); ok(naZona(e, 0, 'exilio').includes(HG), 'o Gigante segue exilado');
});

// ── Krark, the Thumbless ({1}{R} Goblin Wizard 2/2, parceiro) ──
const KR = 'Krark, the Thumbless', LB = 'Lightning Bolt';
const krark = (cara: boolean) => comMoeda(cara, () => {
  const e = cena({ campo: [[0, KR], [0, MT]], mao: [[0, LB]] }); const v = vida(e, 1); conjura(e, LB, alvoJ(1));
  return [v - vida(e, 1), naZona(e, 0, 'mao').includes(LB), naZona(e, 0, 'cemiterio').includes(LB)];
});
prova(KR, 'Partner: 2/2 com parceiro', () => { const e = cena({ campo: [[0, KR]] }); const o = objN(e, 0, KR); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'parceiro')); });
prova(KR, 'ganhou a moeda: copia o Lightning Bolt (6 de dano no oponente)', () => { igual(krark(true), [6, false, true]); });
prova(KR, 'perdeu a moeda: o Lightning Bolt volta para a mão e não resolve', () => { igual(krark(false), [0, true, false]); });
prova(KR, 'controle: mágica de criatura não dispara', () => {
  const e = cena({ campo: [[0, KR], ...terrenos(2, 0, FO)], mao: [[0, GB]] }); const A = M.aleat;
  comMoeda(false, () => conjura(e, GB)); ok(noCampo(e, 0).includes(GB), 'o Urso entrou'); void A;
});

// ── Ral, Monsoon Mage ({1}{R} 1/3) // Ral, Leyline Prodigy (planeswalker, lealdade 2) ──
const RA = 'Ral, Monsoon Mage', DV = 'Divination', LA = 'Lord of Atlantis';
const RAL_PW = { obj: { face: 1 } };
const leal = (e: any, o: any) => (o.marc as any)?.loyalty ?? o.leal;
prova(RA, 'Instant and sorcery spells you cast cost {1} less: o Divination ({2}{U}) sai com dois terrenos; sem o Ral não', () => {
  const e = cena({ campo: [[0, RA], [0, IS], [0, MT]], mao: [[0, DV]] }); igual(pt(e, objN(e, 0, RA)), [1, 3]); ok(podeConjurar(e, DV), 'com o Ral');
  const c = cena({ campo: [[0, IS], [0, MT]], mao: [[0, DV]] }); ok(!podeConjurar(c, DV), 'controle: sem o Ral não dá');
});
prova(RA, 'conjurou no seu turno e perdeu a moeda: Ral causa 1 de dano a você (o Divination resolve)', () => {
  const e = cena({ campo: [[0, RA], [0, IS], [0, MT]], mao: [[0, DV]] }); const v = vida(e, 0), m = mao(e);
  comMoeda(false, () => conjura(e, DV)); igual(vida(e, 0), v - 1, '1 de dano'); igual(mao(e), m - 1 + 2, 'comprou 2');
  ok(M.temTipo(e, objN(e, 0, RA), 'Creature'), 'o Ral ficou e não transformou');
});
prova(RA, 'ganhou a moeda: pode exilar o Ral e ele volta transformado (Ral, Leyline Prodigy); sem dano', () => {
  const e = cena({ campo: [[0, RA], [0, IS], [0, MT]], mao: [[0, DV]] }); const v = vida(e, 0);
  comMoeda(true, () => conjura(e, DV, sim)); igual(vida(e, 0), v, 'sem dano');
  const o = objN(e, 0, RA); ok(M.temTipo(e, o, 'Planeswalker') && !M.temTipo(e, o, 'Creature'), 'transformado: planeswalker'); igual(leal(e, o), 3, 'lealdade 2 + 1 (a instantânea conjurada no turno; consertada no wraith-faltas23-21)');
});
prova(RA, 'ganhou a moeda e disse não: o Ral fica como criatura', () => {
  const e = cena({ campo: [[0, RA], [0, IS], [0, MT]], mao: [[0, DV]] });
  comMoeda(true, () => conjura(e, DV, nao)); const o = objN(e, 0, RA); ok(M.temTipo(e, o, 'Creature') && !M.temTipo(e, o, 'Planeswalker'), 'segue criatura');
});
prova(RA, 'controle: o gatilho da moeda vale só no seu turno (condição do dado)', () => {
  const e = cena({ campo: [[0, RA]] });
  const d = M.dadoDe(e, objN(e, 0, RA)); igual(d.gat[0].se, { turno: 'seu' }, 'gatilho só no seu turno');
});
prova(RA, 'Leyline Prodigy +1: até seu próximo turno, instantâneas e feitiços custam {1} a menos', () => {
  const e = cena({ campo: [[0, RA, RAL_PW], [0, IS], [0, MT]], mao: [[0, DV]] }); const o = objN(e, 0, RA); o.marc.loyalty = 2; const l = leal(e, o);
  ok(!podeConjurar(e, DV), 'antes não'); ativa(e, RA, 0); resolveTudo(e); igual(leal(e, objN(e, 0, RA)), l + 1, '+1');
  ok(podeConjurar(e, DV), 'depois sai com dois terrenos');
});
prova(RA, 'Leyline Prodigy −2: 2 de dano divididos (2 no oponente); com outra permanente azul compra 1', () => {
  const e = cena({ campo: [[0, RA, RAL_PW], [0, LA]] }); const o = objN(e, 0, RA); o.marc.loyalty = 5; const v = vida(e, 1), m = mao(e);
  ativa(e, RA, 1); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), v - 2, '2 de dano'); igual(mao(e), m + 1, 'comprou');
});
prova(RA, 'Leyline Prodigy −2 controle: o Ral é azul mas não conta; sem outra azul não compra', () => {
  const e = cena({ campo: [[0, RA, RAL_PW]] }); const o = objN(e, 0, RA); o.marc.loyalty = 5; const m = mao(e);
  ativa(e, RA, 1); resolveTudo(e, alvoJ(1)); igual(mao(e), m, 'não comprou');
});
prova(RA, 'Leyline Prodigy −8: exila as 8 do topo e pode conjurar de graça as instantâneas e feitiços entre elas neste turno', () => {
  const e = cena({ campo: [[0, RA, RAL_PW]] }); const o = objN(e, 0, RA); o.marc.loyalty = 9; e.por(0, LB, { zona: 'grimorio' }); const v = vida(e, 1);
  // e.por põe o Bolt no topo do grimório
  ativa(e, RA, 2); resolveTudo(e); ok(naZona(e, 0, 'exilio').includes(LB), 'Bolt exilado'); igual(naZona(e, 0, 'exilio').length, 8, 'oito');
  ok(podeConjurar(e, LB), 'pode conjurar do exílio sem terrenos'); conjura(e, LB, alvoJ(1)); igual(vida(e, 1), v - 3);
});

// ── Joshua, Phoenix's Dominant ({1}{R}{W} 3/4) // Phoenix, Warden of Fire (saga criatura 4/4) ──
const JO = "Joshua, Phoenix's Dominant";
const meuProximo = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra', f); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1', f); };
const descartaN = (e: any, ns: string[]) => (p: any) => p.tipo === 'descartar' ? p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id].n) && !(e as any)._desc?.includes(o.id)) : -1;
prova(JO, 'When Joshua enters, discard up to two cards, then draw that many: descarto o Urso e o Gigante, compro 2', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, PL]], mao: [[0, JO], [0, GB], [0, HG], [0, FO]] }); conjura(e, JO, descartaN(e, [GB, HG]));
  igual(pt(e, objN(e, 0, JO)), [3, 4]); igual(naZona(e, 0, 'cemiterio').sort(), [GB, HG].sort(), 'descartou os dois');
  igual(mao(e), 3, 'comprou 2 (mais a Floresta)');
  ok(naZona(e, 0, 'mao').includes(FO), 'Floresta ficou');
});
prova(JO, '{3}{R}{W}, {T}: exila e volta transformado (velocidade de feitiço): vira a saga Phoenix 4/4 com voar e vínculo; capítulo I: 2 de dano em cada oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, JO], ...terrenos(3, 0, MT), [0, PL], [0, PL]] }); const v1 = vida(e, 1), v2 = vida(e, 2), v0 = vida(e, 0);
  ativa(e, JO, 0); resolveTudo(e); const o = objN(e, 0, JO);
  ok(M.temTipo(e, o, 'Enchantment') && M.temTipo(e, o, 'Creature'), 'saga criatura'); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar') && kw(e, o, 'vinculoVida'), 'voar e vínculo');
  igual([v1 - vida(e, 1), v2 - vida(e, 2)], [2, 2], 'capítulo I'); igual(vida(e, 0), v0 + 4, 'vínculo com a vida: ganha 4');
});
prova(JO, 'capítulo III: volta do cemitério criaturas alvo com VM total até 6 (Gigante 4 + Urso 2) e o Joshua volta com a face da frente', () => {
  const e = cena({ campo: [[0, JO, { obj: { face: 1, marc: { lore: 2 } } }]] }); for (const n of [HG, GB, 'Craterhoof Behemoth']) e.por(0, n, { zona: 'cemiterio' });
  const alvoIII = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && [HG, GB].includes(e.objs[o.o].n) && !p.escolhidos?.includes?.(o.o)) : -1;
  meuProximo(e); (e as any).perg = null; M.avancar(e); resolveTudo(e, alvoIII);   // o marcador III entra na principal 1
  ok(noCampo(e, 0).includes(HG) && noCampo(e, 0).includes(GB), 'Gigante e Urso voltaram'); ok(naZona(e, 0, 'cemiterio').includes('Craterhoof Behemoth'), 'o de VM 8 ficou');
  const o = objN(e, 0, JO); ok(o && M.temTipo(e, o, 'Creature') && !M.temTipo(e, o, 'Enchantment'), 'Joshua de frente'); igual(pt(e, o), [3, 4]);
});

// ── Winged Words ({2}{U} feitiço) ──
const WW = 'Winged Words', SA = 'Serra Angel';
prova(WW, 'This spell costs {1} less if you control a creature with flying: com o Serra Angel sai com duas Ilhas; Draw two cards', () => {
  const e = cena({ campo: [[0, SA], [0, IS], [0, IS]], mao: [[0, WW]] }); ok(podeConjurar(e, WW), 'com voador: {1}{U}');
  const m = mao(e); conjura(e, WW); igual(mao(e), m - 1 + 2, 'comprou 2'); ok(naZona(e, 0, 'cemiterio').includes(WW));
});
prova(WW, 'controle: sem voador (só o Urso) não sai com duas Ilhas; o voador do oponente não conta', () => {
  const e = cena({ campo: [[0, GB], [1, SA], [0, IS], [0, IS]], mao: [[0, WW]] }); ok(!podeConjurar(e, WW));
});

// ── Stone of Erech ({1} artefato lendário) ──
const SE = 'Stone of Erech';
prova(SE, 'If a creature an opponent controls would die, exile it instead: o Urso do oponente vai para o exílio; o meu vai para o cemitério', () => {
  const e = cena({ campo: [[0, SE], [1, GB], [0, HG], ...terrenos(3, 0, SW)], mao: [[0, 'Murder']] });
  conjura(e, 'Murder', alvoN(e, GB, 1)); ok(naZona(e, 1, 'exilio').includes(GB), 'exilado'); ok(!naZona(e, 1, 'cemiterio').includes(GB));
  const c = cena({ campo: [[0, SE], [0, GB], ...terrenos(3, 0, SW)], mao: [[0, 'Murder']] });
  conjura(c, 'Murder', alvoN(c, GB, 0)); ok(naZona(c, 0, 'cemiterio').includes(GB), 'controle: o meu morre normal');
});
prova(SE, '{2}, {T}, Sacrifice: Exile target player\'s graveyard. Draw a card', () => {
  const e = cena({ campo: [[0, SE], ...terrenos(2, 0, MT)] }); for (const n of [GB, HG]) e.por(1, n, { zona: 'cemiterio' }); e.por(0, FO, { zona: 'cemiterio' });
  const m = mao(e); ativa(e, SE, 0); resolveTudo(e, alvoJ(1));
  igual(naZona(e, 1, 'cemiterio'), [], 'cemitério do oponente exilado'); igual(naZona(e, 1, 'exilio').sort(), [GB, HG].sort());
  ok(naZona(e, 0, 'cemiterio').includes(FO), 'o meu fica'); ok(naZona(e, 0, 'cemiterio').includes(SE), 'sacrificada'); igual(mao(e), m + 1, 'comprou');
});

// ── Incarnation Technique ({4}{B} feitiço, demonstrar) ──
const IT = 'Incarnation Technique';
prova(IT, 'Mill five cards, then return a creature card from your graveyard to the battlefield (sem demonstrar): o Gigante do meu cemitério volta', () => {
  const e = cena({ campo: terrenos(5, 0, SW), mao: [[0, IT]] }); e.por(0, HG, { zona: 'cemiterio' }); e.por(1, GB, { zona: 'cemiterio' });
  const g = e.jogs[0].zonas.grimorio.length; conjura(e, IT, nao);
  igual(g - e.jogs[0].zonas.grimorio.length, 5, 'moeu 5'); ok(noCampo(e, 0).includes(HG), 'o Gigante voltou'); ok(naZona(e, 1, 'cemiterio').includes(GB), 'o do oponente fica');
  igual(e.jogs[1].zonas.grimorio.length, 30, 'o oponente não moeu');
});
prova(IT, 'Demonstrate: copio; se copiei, um oponente também copia (eu volto o Gigante; ele mói 5 e volta o Urso dele)', () => {
  const e = cena({ campo: terrenos(5, 0, SW), mao: [[0, IT]] }); e.por(0, HG, { zona: 'cemiterio' }); e.por(0, 'Craterhoof Behemoth', { zona: 'cemiterio' }); e.por(1, GB, { zona: 'cemiterio' });
  const g0 = e.jogs[0].zonas.grimorio.length, g1 = e.jogs[1].zonas.grimorio.length; conjura(e, IT, sim);
  igual(g0 - e.jogs[0].zonas.grimorio.length, 10, 'eu moí 5 + 5 (a original e a minha cópia)'); igual(g1 - e.jogs[1].zonas.grimorio.length, 5, 'o oponente moeu 5');
  ok(noCampo(e, 0).includes(HG) && noCampo(e, 0).includes('Craterhoof Behemoth'), 'voltei duas criaturas'); ok(noCampo(e, 1).includes(GB), 'o oponente voltou o Urso');
});
prova(IT, 'Demonstrate com 3 jogadores: só UM oponente (o escolhido) copia', () => {
  const e = cena({ jogs: 3, campo: terrenos(5, 0, SW), mao: [[0, IT]] }); e.por(0, HG, { zona: 'cemiterio' });
  const g1 = e.jogs[1].zonas.grimorio.length, g2 = e.jogs[2].zonas.grimorio.length; conjura(e, IT, sim);
  igual([g1 - e.jogs[1].zonas.grimorio.length, g2 - e.jogs[2].zonas.grimorio.length].sort(), [0, 5], 'um oponente moeu 5, o outro nada');
});

// ── Detection Tower (terreno) — a habilidade de {1}, {T} está em falta ──
const DT = 'Detection Tower';
prova(DT, '{T}: Add {C}: paga o Sol Ring', () => {
  const e = cena({ campo: [[0, DT]], mao: [[0, 'Sol Ring']] }); conjura(e, 'Sol Ring'); ok(noCampo(e, 0).includes('Sol Ring'), 'pago com o {C}');
  ok(objN(e, 0, DT).virada, 'virou');
});

// ── Skyline Despot ({5}{R}{R} Dragon 5/5, voar) ──
const SD = 'Skyline Despot';
prova(SD, 'Flying; When this creature enters, you become the monarch', () => {
  const e = cena({ campo: terrenos(7, 0, MT), mao: [[0, SD]] }); conjura(e, SD); const o = objN(e, 0, SD);
  igual(pt(e, o), [5, 5]); ok(kw(e, o, 'voar')); igual(e.monarca, 0, 'monarca');
});
prova(SD, 'At the beginning of your upkeep, if you\'re the monarch, create a 5/5 red Dragon token with flying', () => {
  const e = cena({ campo: [[0, SD]] }); e.monarca = 0; meuProximo(e);
  const f = fichas(e).filter((o: any) => o.n !== SD && M.temTipo(e, o, 'Creature')); igual(f.length, 1, 'um Dragão');
  igual(pt(e, f[0]), [5, 5]); ok(kw(e, f[0], 'voar')); ok(M.temTipo(e, f[0], 'Creature'));
});
prova(SD, 'controle: sem ser o monarca, nada na manutenção', () => {
  const e = cena({ campo: [[0, SD, { virada: true }]] }); e.monarca = 1; meuProximo(e); igual(e.monarca, 1, 'segue com o oponente (o Despot virado não atacou)'); igual(fichas(e).length, 0);
});
