// src/motor/testes/prova/mesa-spirit23-21.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Xantcha … Starnheim Courser).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ate, atacaCom, fecha, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const podeConjurar = (e: any, n: string) => { if (!e.perg) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const joga = (e: any, n: string, face: any, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const noCemit = (e: any, j: number, n: string) => e.por(j, n, { zona: 'cemiterio' });
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[0 + j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const ehCriatura = (e: any, o: any) => M.dadoDe(e, o).tipos.includes('Creature');
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const GB = 'Grizzly Bears', A = [0, 'Ornithopter'];

// ── Xantcha, Sleeper Agent ──
const XA = 'Xantcha, Sleeper Agent';
prova(XA, 'Xantcha enters under the control of an opponent of your choice', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, XA], A] }); conjura(e, XA);
  ok(noCampo(e, 1).includes(XA), 'com o oponente'); ok(!noCampo(e, 0).includes(XA), 'não comigo');
});
prova(XA, 'attacks each combat if able and can\'t attack its owner (dado)', () => {
  const e = cena({ campo: [[1, XA]] }); const est = M.dadoDe(e, objN(e, 1, XA)).est;
  ok(est.some((x: any) => x.modo === 'deveAtacar'), 'deve atacar'); ok(est.some((x: any) => x.modo === 'naoPodeAtacar' && x.contra?.jog === 'dono'), 'não ataca o dono');
});
prova(XA, '{3}: Xantcha\'s controller loses 2 life and you draw a card (quem controla ativa)', () => {
  const e = cena({ campo: [[0, XA], ...terrenos(3, 0)] }); const v0 = vida(e, 0), m0 = mao(e);
  ativa(e, XA); resolveTudo(e);
  igual(vida(e, 0), v0 - 2, 'perdeu 2'); igual(mao(e), m0 + 1, 'comprou 1');
});

// ── The Warring Triad ──
const WT = 'The Warring Triad';
prova(WT, 'As long as there are fewer than eight cards in your graveyard, isn\'t a creature', () => {
  const e = cena({ campo: [[0, WT]] }); for (let i = 0; i < 7; i++) noCemit(e, 0, GB);
  ok(!ehCriatura(e, objN(e, 0, WT)), 'com 7 no cemitério não é criatura');
  noCemit(e, 0, GB); const t = objN(e, 0, WT); ok(ehCriatura(e, t), 'com 8 é criatura'); igual(pt(e, t), [5, 5]);
  ok(M.temKw(e, t, 'voar') && M.temKw(e, t, 'atropelar') && M.temKw(e, t, 'pressa'), 'flying, trample, haste');
});
prova(WT, '{T}, Mill a card: (a ativação moe uma carta)', () => {
  const e = cena({ campo: [[0, WT]] }); const c0 = naZona(e, 0, 'cemiterio').length;
  ativa(e, WT); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1);
  igual(naZona(e, 0, 'cemiterio').length, c0 + 1, 'moeu 1'); ok(objN(e, 0, WT).virada, 'virou');
});

// ── Renata, Called to the Hunt ──
const RE = 'Renata, Called to the Hunt';
prova(RE, 'power is equal to your devotion to green (Renata GG + Llanowar Elves G = 3)', () => {
  const e = cena({ campo: [[0, RE], [0, 'Llanowar Elves']] }); igual(pt(e, objN(e, 0, RE)), [3, 3]);
  const s = cena({ campo: [[0, RE]] }); igual(pt(s, objN(s, 0, RE)), [2, 3], 'só ela: 2');
});
prova(RE, 'Each other creature you control enters with an additional +1/+1 counter', () => {
  const e = cena({ campo: [[0, RE], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], A] }); conjura(e, GB);
  const b = objN(e, 0, GB); igual((b.marc as any)['+1/+1'], 1); igual(pt(e, b), [3, 3]);
});

// ── The Endstone ──
const ES = 'The Endstone';
prova(ES, 'Whenever you play a land or cast a spell, draw a card', () => {
  const e = cena({ campo: [[0, ES], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Forest'], [0, GB], A] }); const m0 = mao(e);
  M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); resolveTudo(e);
  igual(mao(e), m0, 'jogou o terreno (-1) e comprou (+1)');
  conjura(e, GB); igual(mao(e), m0, 'conjurou o Urso (-1) e comprou (+1)');
});
prova(ES, 'At the beginning of your end step, your life total becomes half your starting life total (40 → 20)', () => {
  const e = cena({ campo: [[0, ES]] }); andaAte(e, 'limpeza'); igual(vida(e, 0), 20);
});

// ── Marang River Regent // Coil and Catch ──
const MR = 'Marang River Regent';
prova('Marang River Regent // Coil and Catch', 'Flying; ao entrar devolve até duas outras permanentes não terreno à mão do dono', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island'), [1, GB], [1, 'Sol Ring']], mao: [[0, MR], A] }); let pediu = 0;
  conjura(e, MR, (p: any) => { if (p.tipo !== 'alvo') return -1; pediu++; const k = p.ops.findIndex((o: any) => o.o !== undefined && [GB, 'Sol Ring'].includes(e.objs[o.o].n) && !(p.escolhidos || []).includes(o.o)); return k; });
  const r = objN(e, 0, MR); ok(r && M.temKw(e, r, 'voar'), 'no campo, com voar');
  ok(naZona(e, 1, 'mao').includes(GB), 'o Urso voltou à mão'); ok(!noCampo(e).includes('Island') || noCampo(e, 0).filter((n: string) => n === 'Island').length === 6, 'terrenos não são alvo');
});
prova('Marang River Regent // Coil and Catch', 'Coil and Catch: draw three cards, then discard a card', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island')], mao: [[0, MR], A] }); const m0 = mao(e);
  joga(e, MR, 0); igual(mao(e), m0 - 1 + 3 - 1, 'saiu a carta, +3, -1');
});

// ── Syr Ginger, the Meal Ender ──
const SG = 'Syr Ginger, the Meal Ender';
prova(SG, 'trample, hexproof, and haste as long as an opponent controls a planeswalker', () => {
  const e = cena({ campo: [[0, SG], [1, 'Liliana of the Veil']] }); const g = objN(e, 0, SG);
  ok(M.temKw(e, g, 'atropelar') && M.temKw(e, g, 'antimagia') && M.temKw(e, g, 'pressa'), 'com planeswalker do oponente');
  const s = cena({ campo: [[0, SG], [0, 'Liliana of the Veil']] }); ok(!M.temKw(s, objN(s, 0, SG), 'pressa'), 'controle: o planeswalker é meu');
});
prova(SG, 'outro artefato meu vai do campo ao cemitério: +1/+1 e vidência 1', () => {
  const e = cena({ campo: [[0, SG], [0, 'Ornithopter'], [0, 'Mountain']], mao: [[0, 'Shock'], A] });
  conjura(e, 'Shock', alvoN(e, 'Ornithopter')); ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'o Ornithopter morreu');
  igual((objN(e, 0, SG).marc as any)['+1/+1'], 1); igual(pt(e, objN(e, 0, SG)), [4, 2]);
});
prova(SG, '{2}, {T}, Sacrifice: You gain life equal to its power', () => {
  const e = cena({ campo: [[0, SG], ...terrenos(2, 0)] }); const v0 = vida(e, 0);
  ativa(e, SG); resolveTudo(e); igual(vida(e, 0), v0 + 3); ok(naZona(e, 0, 'cemiterio').includes(SG), 'sacrificada');
});

// ── Lagomos, Hand of Hatred ──
const LH = 'Lagomos, Hand of Hatred';
prova(LH, 'início do combate: ficha 2/1 vermelha Elemental com atropelar e pressa, sacrificada no próximo final', () => {
  const e = cena({ campo: [[0, LH]] }); ate(e, 'atacar');
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [2, 1]); ok(M.temKw(e, f[0], 'atropelar') && M.temKw(e, f[0], 'pressa'));
  ok(M.dadoDe(e, f[0]).sub.includes('Elemental')); fecha(e, 'atacar'); andaAte(e, 'limpeza'); igual(fichas(e).length, 0, 'sacrificada no final');
});
prova(LH, '{T}: tutor só se cinco ou mais criaturas morreram neste turno (sem mortes não ativa)', () => {
  const e = cena({ campo: [[0, LH]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === LH), 'não oferecido sem mortes');
});

// ── Oviya, Automech Artisan ──
const OV = 'Oviya, Automech Artisan';
prova(OV, 'Each creature that\'s attacking one of your opponents has trample (Serra Angel bloqueada por 0/2 passa 2)', () => {
  const SA = 'Serra Angel';
  const e = cena({ campo: [[0, OV], [0, SA], [1, 'Ornithopter']] }); ok(!M.temKw(e, objN(e, 0, SA), 'atropelar'), 'parado não'); const v1 = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, SA)); fecha(e, 'atacar'); let tem = false;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; tem = M.temKw(e, objN(e, 0, SA), 'atropelar'); const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.atk]?.n === SA); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); });
  ok(tem, 'atacando tem atropelar'); igual(vida(e, 1), v1 - 2, 'atropelou 2 por cima do 0/2');
});
prova(OV, '{G}, {T}: You may put a creature card from your hand onto the battlefield', () => {
  const e = cena({ campo: [[0, OV], [0, 'Forest']], mao: [[0, 'Serra Angel'], A] });
  ativa(e, OV); resolveTudo(e, (p: any) => p.tipo === 'opcao' || p.tipo === 'sim' ? 0 : p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Serra Angel') : -1);
  ok(noCampo(e, 0).includes('Serra Angel'), 'o Anjo entrou');
});

// ── Abyssal Harvester ── (a habilidade inteira está em falta: só o corpo)
const AH = 'Abyssal Harvester';
prova(AH, 'corpo 3/2 Demon Warlock por {1}{B}{B}', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp')], mao: [[0, AH], A] }); conjura(e, AH);
  const h = objN(e, 0, AH); igual(pt(e, h), [3, 2]); ok(M.dadoDe(e, h).sub.includes('Demon'));
});

// ── Starnheim Courser ──
const SC = 'Starnheim Courser';
prova(SC, 'Flying; Artifact and enchantment spells you cast cost {1} less (Sol Ring de graça)', () => {
  const e = cena({ campo: [[0, SC]], mao: [[0, 'Sol Ring'], A] }); ok(M.temKw(e, objN(e, 0, SC), 'voar'));
  conjura(e, 'Sol Ring'); ok(noCampo(e, 0).includes('Sol Ring'), 'conjurou sem terreno');
  const s = cena({ campo: [], mao: [[0, 'Sol Ring'], A] }); ok(!podeConjurar(s, 'Sol Ring'), 'controle: sem o Courser não');
});
prova(SC, 'controle: mágica de criatura não fica mais barata', () => {
  const e = cena({ campo: [[0, SC], [0, 'Forest']], mao: [[0, GB], A] }); ok(!podeConjurar(e, GB), 'Urso ainda custa 2');
});
