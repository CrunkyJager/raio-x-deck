// src/motor/testes/prova/mesa-spirit23-11.test.ts — SPIRITSEER nuvem 23/12: cartas novas do banco (EDHREC). Esperado: Oracle.
import { prova, reprovada, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, podeConjurar, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };

// ── Meekstone ──
const MK = 'Meekstone';
prova(MK, 'Creatures with power 3 or greater don\'t untap during their controllers\' untap steps (a 2/2 desvira; o terreno também)', () => {
  const e = cena({ campo: [[1, MK], [0, 'Hill Giant', { virada: true }], [0, 'Grizzly Bears', { virada: true }], [0, 'Forest', { virada: true }]] });
  M.desvirarPermanentes(e, 0);
  igual([objN(e, 0, 'Hill Giant').virada, objN(e, 0, 'Grizzly Bears').virada, objN(e, 0, 'Forest').virada], [true, false, false]);
  const s = cena({ campo: [[0, 'Hill Giant', { virada: true }]] }); M.desvirarPermanentes(s, 0);
  igual(objN(s, 0, 'Hill Giant').virada, false, 'controle: sem a pedra desvira');
});

// ── Crystalline Crawler ──
const CC = 'Crystalline Crawler';
reprovada(CC, 'Converge: paga com W, U, B e R e entra com quatro marcadores +1/+1', 'a conta coresPagas (de este) não chega à substituição de entrar de permanente: entra com 0', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Island'], [0, 'Swamp'], [0, 'Mountain']], mao: [[0, CC]] }); conjura(e, CC);
  igual(mais1(objN(e, 0, CC)), 4);
});
prova(CC, 'Converge com uma cor só (quatro Wastes = incolor): entra sem marcador; {T} põe um', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Wastes')], mao: [[0, CC]] }); conjura(e, CC);
  igual(mais1(objN(e, 0, CC)), 0, 'incolor não é cor');
  const t = cena({ campo: [[0, CC]] }); M.avancar(t);
  respE(t, (o: any) => o.a === 'ativar' && t.objs[o.id].n === CC && !t.objs[o.id].virada && o.k === 1); resolveTudo(t);
  igual(mais1(objN(t, 0, CC)), 1, '{T}: +1/+1');
});
prova(CC, 'Remove a +1/+1 counter from this creature: Add one mana of any color (tira um, sobra um)', () => {
  const e = cena({ campo: [[0, CC]] }); const c = objN(e, 0, CC); c.marc['+1/+1'] = 2;
  M.avancar(e); respE(e, (o: any) => (o.a === 'manaEsc' || o.a === 'mana') && o.id === c.id);
  const res = e.jogs[0].reserva; igual([c.marc['+1/+1'], Object.values<any>(res).reduce((a: number, b: number) => a + b, 0)], [1, 1], 'um marcador vira uma mana');
  const z = cena({ campo: [[0, CC]] }); igual(M.opcoesPrioridade(z, 0).filter((o: any) => o.a === 'manaEsc' && o.id === objN(z, 0, CC).id).length, 0, 'controle: sem marcador não');
});

// ── Inquisitive Glimmer ──
const IG = 'Inquisitive Glimmer';
prova(IG, 'Enchantment spells you cast cost {1} less: Ghostly Prison ({2}{W}) com duas Planícies', () => {
  ok(podeConjurar(cena({ campo: [[0, IG], ...terrenos(2, 0, 'Plains')], mao: [[0, 'Ghostly Prison']] }), 'Ghostly Prison'), 'com o Glimmer');
  ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, 'Plains')], mao: [[0, 'Ghostly Prison']] }), 'Ghostly Prison'), 'controle: sem ele não');
  ok(!podeConjurar(cena({ campo: [[0, IG], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }), 'Grizzly Bears'), 'criatura não fica mais barata');
});

// ── Genesis Chamber ──
const GC = 'Genesis Chamber';
const temMyr = (e: any, j: number) => noCampo(e, j).filter(n => /Myr/.test(n)).length;
prova(GC, 'Whenever a nontoken creature enters, if untapped, that creature\'s controller creates a 1/1 Myr (o meu e o do oponente)', () => {
  const e = cena({ campo: [[0, GC], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); conjura(e, 'Grizzly Bears');
  igual(temMyr(e, 0), 1, 'eu ganho um Myr (e o Myr, ficha, não dispara de novo)');
  const o = cena({ campo: [[1, GC], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); conjura(o, 'Grizzly Bears');
  igual([temMyr(o, 0), temMyr(o, 1)], [1, 0], 'câmara do oponente: o Myr vai para mim, controlador da criatura');
});
prova(GC, 'controle: virada, não cria', () => {
  const e = cena({ campo: [[0, GC, { virada: true }], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); conjura(e, 'Grizzly Bears');
  igual(temMyr(e, 0), 0);
});

// ── Sanctum of Ugin ──
const SU = 'Sanctum of Ugin';
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
prova(SU, 'conjura mágica incolor de valor 7+ (Myr Battlesphere): pode sacrificar e busca criatura incolor para a mão', () => {
  const e = cena({ campo: [[0, SU], ...terrenos(7, 0, 'Wastes')], mao: [[0, 'Myr Battlesphere']] }); noGrim(e, 'Wurmcoil Engine'); noGrim(e, 'Grizzly Bears');
  conjura(e, 'Myr Battlesphere', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.tipo === 'buscar' ? pega(e, 'Wurmcoil Engine')(p) : -1);
  ok(naZona(e, 0, 'cemiterio').includes(SU), 'sacrificou'); ok(naZona(e, 0, 'mao').includes('Wurmcoil Engine'), 'Wurmcoil na mão');
});
prova(SU, 'recusa o "may": fica no campo e não busca; valor 6 (Wurmcoil Engine) não dispara', () => {
  const e = cena({ campo: [[0, SU], ...terrenos(7, 0, 'Wastes')], mao: [[0, 'Myr Battlesphere']] }); noGrim(e, 'Wurmcoil Engine');
  conjura(e, 'Myr Battlesphere', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1);
  ok(noCampo(e, 0).includes(SU), 'ficou'); ok(!naZona(e, 0, 'mao').includes('Wurmcoil Engine'));
  const s = cena({ campo: [[0, SU], ...terrenos(6, 0, 'Wastes')], mao: [[0, 'Wurmcoil Engine']] }); let perguntou = false;
  conjura(s, 'Wurmcoil Engine', (p: any) => { if (p.tipo === 'talvez') perguntou = true; return -1; });
  ok(!perguntou && noCampo(s, 0).includes(SU), 'valor 6: nada');
});
prova(SU, '{T}: Add {C} (paga um Sol Ring)', () => {
  const e = cena({ campo: [[0, SU]], mao: [[0, 'Sol Ring']] }); conjura(e, 'Sol Ring'); ok(noCampo(e, 0).includes('Sol Ring'));
});

// ── Nightshade Dryad ──
const ND = 'Nightshade Dryad';
prova(ND, '{T}: Add {C} ou mana de qualquer cor (paga Lightning Bolt {R} e Sol Ring {1})', () => {
  const e = cena({ campo: [[0, ND]], mao: [[0, 'Lightning Bolt']] });
  conjura(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  ok(naZona(e, 0, 'cemiterio').includes('Lightning Bolt'), 'qualquer cor: {R}'); igual(e.jogs[1].vida, 37);
  const s = cena({ campo: [[0, ND]], mao: [[0, 'Sol Ring']] }); conjura(s, 'Sol Ring'); ok(noCampo(s, 0).includes('Sol Ring'), '{C}');
});
prova(ND, 'Deathtouch', () => {
  ok(M.temKw(cena({ campo: [[0, ND]] }), objN(cena({ campo: [[0, ND]] }), 0, ND), 'toqueMortifero'));
});

// ── Greensleeves, Maro-Sorcerer ──
const GS = 'Greensleeves, Maro-Sorcerer';
prova(GS, 'P/T = número de terrenos que você controla (os do oponente não contam)', () => {
  const e = cena({ campo: [[0, GS], ...terrenos(4, 0, 'Forest'), ...terrenos(3, 1, 'Forest')] }); const g = objN(e, 0, GS);
  igual([M.poder(e, g), M.resistencia(e, g)], [4, 4]);
});
prova(GS, 'Landfall: terreno meu entra, ficha 3/3 verde Badger', () => {
  const e = cena({ campo: [[0, GS], [0, 'Forest']], mao: [[0, 'Forest']] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); resolveTudo(e);
  const b = e.campo.map((id: number) => e.objs[id]).find((o: any) => /Badger/.test(o.n)); ok(b, 'ficha: ' + noCampo(e, 0)); igual([M.poder(e, b), M.resistencia(e, b)], [3, 3]);
  igual([M.poder(e, objN(e, 0, GS))], [2], 'duas Florestas');
});
prova(GS, 'Protection from planeswalkers and from Wizards (criatura comum não)', () => {
  const e = cena({ campo: [[0, GS]] }); const g = objN(e, 0, GS);
  ok(M.protegeDe(e, g, { tipos: ['Planeswalker'] }), 'planeswalker'); ok(M.protegeDe(e, g, { tipos: ['Creature'], sub: ['Human', 'Wizard'] }), 'Wizard');
  ok(!M.protegeDe(e, g, { tipos: ['Creature'], sub: ['Bear'] }), 'urso não');
});
