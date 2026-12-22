// src/motor/testes/prova/mesa-wraith21-15.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { bancoProprio } from '../../../dados/cartas';
import { prova, reprovada, cena, M, ok, igual, naZona, noCampo, objN, conj, resolveTudo, ativa, ate, andaAte, atacaCom, fecha } from './ajuda';
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
// carta achada pelo nome que ainda não tem arquivo no banco: só no teste, uma criatura comum com esse nome (a busca é por nome)
const comNome = (e: any, n: string, z: string) => { const db: any = bancoProprio(); if (!db[n]) db[n] = { ...db['Grizzly Bears'], n }; e.por(0, n, { zona: z }); };
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };

// ── família "search your library and/or graveyard" = buscar ouCemiterio (campo que já existia: Sanctum of All; as cartas não usavam) ──
const RV = 'Raven Clan War-Axe', EV = 'Eivor, Battle-Ready', MK = 'Monk of the Open Hand', GM = 'Grand Master of Flowers';
for (const z of ['grimorio', 'cemiterio'] as const) prova(RV, `ao entrar: procura Eivor no grimório e/ou no cemitério e põe na mão (achou no ${z})`, () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], [0, 'Plains']], mao: [[0, RV]] }); comNome(e, EV, z);
  M.avancar(e); conj(e, RV); resolveTudo(e, ou(pega(e, EV), sim));
  ok(noCampo(e, 0).includes(RV), 'entrou'); ok(naZona(e, 0, 'mao').includes(EV), 'Eivor na mão'); ok(!naZona(e, 0, z).includes(EV), 'saiu do ' + z);
});
prova(GM, '+1 (2º): procura Monk of the Open Hand no grimório e/ou no cemitério', () => {
  const e = cena({ campo: [[0, GM]] }); comNome(e, MK, 'cemiterio');
  leal(e, GM, 3); ativa(e, GM, 0);   // sem criatura no campo só o 2º +1 é oferecido
  resolveTudo(e, ou(pega(e, MK), sim));
  igual([naZona(e, 0, 'mao'), naZona(e, 0, 'cemiterio')], [[MK], []], 'do cemitério para a mão');
});

// ── família "target player or planeswalker" = alvo com f Planeswalker + jog 'jogador' (já lido em alvos.ts; nenhum arquivo usava);
//    "each creature that player or that planeswalker's controller controls": ctrl 'alvo' conta o controlador do planeswalker alvo ──
const CN = 'Chandra Nalaar', CP = 'Chandra, Pyrogenius', JB = 'Jace Beleren', URSO = 'Grizzly Bears';
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const pw = (l: number) => [1, JB, { obj: { marc: { loyalty: l } } }];
prova(CN, '+1: 1 de dano no planeswalker alvo (Jace 3 → 2); controle: ou no jogador alvo', () => {
  const e = cena({ campo: [[0, CN], pw(3)] }); leal(e, CN, 6); ativa(e, CN, 0); resolveTudo(e, alvoN(e, JB));
  igual(objN(e, 1, JB).marc.loyalty, 2, 'Jace perdeu 1'); igual(objN(e, 0, CN).marc.loyalty, 7);
  const f = cena({ campo: [[0, CN]] }); const v = f.jogs[1].vida; leal(f, CN, 6); ativa(f, CN, 0); resolveTudo(f, alvoJ(1)); igual(v - f.jogs[1].vida, 1);
});
prova(CN, '−X: X de dano na criatura alvo (X=2: o Urso morre, lealdade 6 → 4)', () => {
  const e = cena({ campo: [[0, CN], [1, URSO]] }); leal(e, CN, 6); ativa(e, CN, 1); resolveTudo(e, ou(xis(2), alvoN(e, URSO)));
  ok(!noCampo(e, 1).includes(URSO), 'Urso morreu'); igual(objN(e, 0, CN).marc.loyalty, 4);
});
prova(CN, '−8: 10 no planeswalker alvo e em cada criatura do controlador dele; as suas ficam', () => {
  const e = cena({ campo: [[0, CN], [0, URSO], pw(3), [1, URSO]] }); const v = e.jogs[1].vida; leal(e, CN, 8); ativa(e, CN, 2); resolveTudo(e, alvoN(e, JB));
  igual([noCampo(e, 1), noCampo(e, 0).includes(URSO), e.jogs[1].vida], [[], true, v], 'Jace e o Urso dele morreram; o jogador não tomou');
});
prova(CP, '−10: 6 no planeswalker alvo e em cada criatura do controlador dele', () => {
  const e = cena({ campo: [[0, CP], [0, URSO], pw(5), [1, URSO]] }); leal(e, CP, 10); ativa(e, CP, 2); resolveTudo(e, alvoN(e, JB));
  igual([noCampo(e, 1), noCampo(e, 0).includes(URSO)], [[], true]);
});
prova(CP, 'controle: −10 no jogador alvo segue valendo (6 nele e nas criaturas dele)', () => {
  const e = cena({ campo: [[0, CP], [1, URSO]] }); const v = e.jogs[1].vida; leal(e, CP, 10); ativa(e, CP, 2); resolveTudo(e, alvoJ(1));
  igual([noCampo(e, 1), v - e.jogs[1].vida], [[], 6]);
});

// ── família "for each multicolored permanent you control" / "isn't exactly two colors" = filtro nCores ({min: 2} já existia; {nao: N} novo) ──
const IG = 'Infinite Guideline Station', RV2 = 'Raven Clan War-Axe', CINCO = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];
const robos = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.n !== RV2 && o.ctrl === 0);
prova(IG, 'ao entrar: uma ficha Robot 2/2 incolor virada para cada permanente multicolorida sua (ela e o War-Axe = 2; o Urso não conta)', () => {
  const e = cena({ campo: [...CINCO.map(t => [0, t]), [0, RV2], [0, URSO], [1, RV2]], mao: [[0, IG]] });
  M.avancar(e); conj(e, IG); resolveTudo(e, sim); const r = robos(e);
  igual([r.length, r.every((o: any) => o.virada), M.poder(e, r[0])], [2, true, 2], 'duas fichas viradas 2/2');
});
prova(IG, 'ao atacar (com 12 marcadores de carga): compra uma para cada permanente multicolorida sua', () => {
  const e = cena({ campo: [[0, IG, { obj: { marc: { charge: 12 } } }], [0, RV2], [0, URSO]], passo: 'manutencao' }); const o = objN(e, 0, IG); o.doente = false; (o as any).entrouTurno = -1;
  andaAte(e, 'principal1', sim); const m = naZona(e, 0, 'mao').length; ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); resolveTudo(e, sim);
  igual(naZona(e, 0, 'mao').length - m, 2, 'comprou duas');
});
const IR = 'Invasion of Ravnica';
for (const [n, pode] of [['Raven Clan War-Axe', false], ['Grizzly Bears', true], [IG, true]] as const)
  prova(IR, `ao entrar: exila permanente não-terreno de oponente que não seja de exatamente duas cores (${n}: ${pode ? 'pode' : 'não pode'})`, () => {
    const alvo = n;
    const e = cena({ campo: [...CINCO.map(t => [0, t]), [1, alvo]], mao: [[0, IR]] }); M.avancar(e); conj(e, IR); resolveTudo(e, ou(alvoN(e, alvo), sim));
    igual(noCampo(e, 1).includes(alvo), !pode);
  });

// ── família "if you sacrificed a creature this way" (sacrificar de cada jogador): se + conta sacrificadas com f ctrl 'voce' (peças que já existiam) ──
const GV = 'Garruk, Veiled Butcher';
const fichasBesta = (e: any) => noCampo(e, 0).filter((n: string) => n !== GV && n !== URSO).length;
for (const minha of [true, false]) prova(GV, `−2: cada jogador sacrifica uma criatura; a Besta 4/4 só se você sacrificou (${minha ? 'com' : 'sem'} criatura sua)`, () => {
  const e = cena({ campo: [[0, GV], ...(minha ? [[0, URSO]] : []), [1, URSO]] }); leal(e, GV, 5); ativa(e, GV, 1); resolveTudo(e, sim);
  igual([noCampo(e, 1).includes(URSO), noCampo(e, 0).includes(URSO), fichasBesta(e)], [false, false, minha ? 1 : 0]);
});

// ── família "when you next cast an instant or sorcery spell this turn, copy that spell" = gatilhoAtrasado conjura + copiarMagica doEvento (peça do Adaptive Training Post) ──
const CF = 'Chandra, the Firebrand', LB = 'Lightning Bolt';
prova(CF, '−2: a próxima instantânea ou feitiço deste turno é copiada (Bolt: 6); a seguinte não', () => {
  const e = cena({ campo: [[0, CF], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, LB], [0, LB]] }); const v = e.jogs[1].vida;
  leal(e, CF, 3); ativa(e, CF, 1); resolveTudo(e, sim); M.avancar(e); conj(e, LB); resolveTudo(e, ou(alvoJ(1), sim));
  igual(v - e.jogs[1].vida, 6, 'Bolt e a cópia'); M.avancar(e); conj(e, LB); resolveTudo(e, ou(alvoJ(1), sim)); igual(v - e.jogs[1].vida, 9, 'o segundo Bolt não copia');
});
prova(CF, 'controle: sem o −2 o Bolt não copia', () => {
  const e = cena({ campo: [[0, CF], [0, 'Mountain']], mao: [[0, LB]] }); const v = e.jogs[1].vida; M.avancar(e); conj(e, LB); resolveTudo(e, ou(alvoJ(1), sim)); igual(v - e.jogs[1].vida, 3);
});
reprovada('Ether', '{T}, exila: {U}; a próxima instantânea ou feitiço deste turno é copiada', 'habilidade de mana com efeito a mais (gatilhoAtrasado) deixa de ser fonte no plano de pagamento: Divination não fica conjurável', () => {});

// ── reprovadas nesta rodada (sem tempo para a peça genérica; ver provas-falhas.md) ──
reprovada("Master's Guide-Mural", 'Craft: exila este e volta transformado; o artefato exilado pode vir do campo ou do cemitério', 'falta a peça genérica de Craft (702.167: exilar a fonte e voltar transformada + material do campo e/ou cemitério)', () => {});
reprovada('Ashiok, Wicked Manipulator', 'pagar vida vira exilar do topo; −2 fichas que crescem se algo foi ao exílio; −7 exila X = soma dos VM no exílio', 'falta substituição de custo de vida por exílio do topo e contagem de cards exilados no turno', () => {});
