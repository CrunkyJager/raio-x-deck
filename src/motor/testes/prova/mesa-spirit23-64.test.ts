// src/motor/testes/prova/mesa-spirit23-64.test.ts — SPIRITSEER nuvem 23/12: cartas novas (populares do EDHREC sem arquivo).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, ativa, andaAte, podeConjurar } from './ajuda';
const GB = 'Grizzly Bears', HG = 'Hill Giant';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const noGrim = (e: any, n: string, q: number, j = 0) => { for (let i = 0; i < q; i++) e.por(j, n, { zona: 'grimorio' }); };
const ofereceAtivar = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };

// ── Bureau Headmaster ──
const BH = 'Bureau Headmaster', BS = 'Bonesplitter';
prova(BH, 'Equipment spells you cast cost {1} less: Bonesplitter ({1}) sem terreno', () => {
  ok(podeConjurar(cena({ campo: [[0, BH]], mao: [[0, BS]] }), BS), 'de graça');
  ok(!podeConjurar(cena({ campo: [], mao: [[0, BS]] }), BS), 'controle: sem a Headmaster não paga');
});
prova(BH, 'Equip abilities you activate cost {1} less: equipar {1} sem mana', () => {
  const e = cena({ campo: [[0, BH], [0, BS], [0, GB]] }); ok(ofereceAtivar(e, BS), 'equipar oferecido sem mana');
  ativa(e, BS); resolveTudo(e, pega(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 2]);
  ok(!ofereceAtivar(cena({ campo: [[0, BS], [0, GB]] }), BS), 'controle: sem ela não equipa sem mana');
});

// ── Nibelheim Aflame ──
const NA = 'Nibelheim Aflame';
prova(NA, 'criatura alvo minha causa dano igual ao poder a cada OUTRA criatura', () => {
  const e = cena({ campo: [...terrenos(4), [0, HG], [0, GB], [1, HG], [1, 'Colossal Dreadmaw']], mao: [[0, NA]] });
  conjura(e, NA, pega(e, HG, 0));
  ok(noCampo(e, 0).includes(HG), 'a escolhida não leva dano'); ok(!noCampo(e, 0).includes(GB), 'meu Urso morre');
  ok(!noCampo(e, 1).includes(HG), 'o Gigante dele morre'); igual(objN(e, 1, 'Colossal Dreadmaw').dano, 3, 'Dreadmaw leva 3');
  igual(mao(e), 0, 'pela mão: não descarta nem compra');
});
prova(NA, 'flashback {5}{R}{R}: do cemitério, descarta a mão e compra quatro; vai ao exílio', () => {
  const e = cena({ campo: [...terrenos(7), [0, GB]], mao: [[0, HG], [0, 'Forest']] }); e.por(0, NA, { zona: 'cemiterio' }); noGrim(e, 'Island', 5);
  ok(podeConjurar(e, NA), 'flashback oferecido'); conjura(e, NA, pega(e, GB, 0));
  igual(naZona(e, 0, 'mao'), ['Island', 'Island', 'Island', 'Island'], 'mão descartada e quatro compradas');
  ok(naZona(e, 0, 'cemiterio').includes(HG), 'descartou'); ok(naZona(e, 0, 'exilio').includes(NA), 'exilada');
});

// ── Komainu Battle Armor ──
const KB = 'Komainu Battle Armor';
prova(KB, 'Menace; como criatura, dano de combate a jogador: incita cada criatura desse jogador', () => {
  const e = cena({ campo: [[0, KB], [1, GB], [1, HG]] }); ok(M.temKw(e, objN(e, 0, KB), 'ameaca'), 'ameaça');
  ataca(e, [KB]); igual(e.jogs[1].vida, 38);
  ok(M.tempNoObj(e, objN(e, 1, GB), 'incitado') && M.tempNoObj(e, objN(e, 1, HG), 'incitado'), 'as duas incitadas');
});
prova(KB, 'reconfigurar {4}: equipada +2/+2 e ameaça; ela causa dano de combate e incita', () => {
  const e = cena({ campo: [[0, KB], ...terrenos(4), [0, GB], [1, HG]] });
  M.avancar(e); ativa(e, KB); resolveTudo(e, pega(e, GB, 0));
  const b = objN(e, 0, GB); igual(pt(e, b), [4, 4]); ok(M.temKw(e, b, 'ameaca'), 'ameaça'); ok(!M.temTipo(e, objN(e, 0, KB), 'Creature'), 'não é criatura');
  ataca(e, [GB]); igual(e.jogs[1].vida, 36); ok(M.tempNoObj(e, objN(e, 1, HG), 'incitado'), 'Gigante incitado');
});

// ── Storm of Saruman ──
const SS = 'Storm of Saruman', LB = 'Lightning Bolt';
const noOponente = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1;
prova(SS, 'Ward {3}; a 2ª mágica do turno é copiada (a 1ª não)', () => {
  const e = cena({ campo: [[0, SS], ...terrenos(2)], mao: [[0, LB], [0, LB]] });
  ok(JSON.stringify(M.dadoDe(e, objN(e, 0, SS)).kw).includes('resguardo'), 'resguardo');
  conjura(e, LB, noOponente); igual(e.jogs[1].vida, 37, '1ª: sem cópia');
  conjura(e, LB, noOponente); igual(e.jogs[1].vida, 31, '2ª: original + cópia');
});
prova(SS, 'a cópia de mágica de permanente lendária vira ficha NÃO lendária (as duas ficam)', () => {
  const e = cena({ campo: [[0, SS], ...terrenos(2)], mao: [[0, 'Ornithopter'], [0, 'Ragavan, Nimble Pilferer']] });
  conjura(e, 'Ornithopter'); conjura(e, 'Ragavan, Nimble Pilferer');
  igual(noCampo(e, 0).filter(n => n === 'Ragavan, Nimble Pilferer').length, 2, 'original + ficha');
  const f = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ficha && o.n === 'Ragavan, Nimble Pilferer'); ok(f, 'é ficha');
});

// ── Hunter's Talent ──
const HT = "Hunter's Talent", CD = 'Colossal Dreadmaw', FO = 'Forest';
const talento = (nivel: number, campo: any[]) => { const e = cena({ campo: [[0, HT], ...campo] }); objN(e, 0, HT).nivel = nivel; e.vCamada = (e.vCamada || 0) + 1; return e; };
prova(HT, 'ao entrar: criatura alvo minha causa dano igual ao poder a criatura alvo que não controlo', () => {
  const e = cena({ campo: [...terrenos(2, 0, FO), [0, HG], [1, GB]], mao: [[0, HT]] });
  conjura(e, HT, (p: any) => p.tipo === 'alvo' ? (pega(e, HG, 0)(p) >= 0 ? pega(e, HG, 0)(p) : pega(e, GB, 1)(p)) : -1);
  ok(!noCampo(e, 1).includes(GB), 'Urso dele morre'); igual(objN(e, 0, HG).dano || 0, 0, 'mordida: o meu não leva dano');
});
prova(HT, 'nível 2 ({1}{G}): quando ataco, atacante alvo +1/+0 e atropelar', () => {
  const e = cena({ campo: [[0, HT], ...terrenos(2, 0, FO), [0, GB]] }); M.avancar(e); ativa(e, HT, 0); resolveTudo(e);
  ataca(e, [GB], pega(e, GB, 0)); igual(e.jogs[1].vida, 37, '2 + 1');
});
prova(HT, 'nível 3: no meu final, com criatura de poder 4+ compro 1 (sem ela não; viradas para não atacar e ganhar +1/+0 do nível 2)', () => {
  const e = talento(3, [[0, CD, { virada: true }]]); noGrim(e, 'Island', 3); andaAte(e, 'final'); const m0 = mao(e); andaAte(e, 'limpeza'); igual(mao(e), m0 + 1, 'comprou');
  const s = talento(3, [[0, HG, { virada: true }]]); noGrim(s, 'Island', 3); andaAte(s, 'final'); const s0 = mao(s); andaAte(s, 'limpeza'); igual(mao(s), s0, 'poder 3: não compra');
});

// ── Transmute Artifact ──
const TA = 'Transmute Artifact', MS = 'Mind Stone', OR = 'Ornithopter';
const pegaGrim = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && e.objs[i].zona === 'grimorio'));
prova(TA, 'sacrifica um artefato; busca artefato de valor de mana ≤ o sacrificado e põe no campo', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), [0, MS]], mao: [[0, TA]] }); noGrim(e, OR, 1); noGrim(e, 'Island', 2);
  conjura(e, TA, (p: any) => pega(e, MS, 0)(p) >= 0 ? pega(e, MS, 0)(p) : pegaGrim(e, OR)(p));
  ok(naZona(e, 0, 'cemiterio').includes(MS), 'Mind Stone sacrificada'); ok(noCampo(e, 0).includes(OR), 'Ornithopter (VM 0 ≤ 2) no campo');
});
prova(TA, 'If you do: sem artefato para sacrificar não busca', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island')], mao: [[0, TA]] }); noGrim(e, OR, 1); noGrim(e, 'Island', 2);
  conjura(e, TA, pegaGrim(e, OR)); ok(!noCampo(e, 0).includes(OR), 'não buscou'); ok(naZona(e, 0, 'grimorio').includes(OR));
});

// ── Map the Frontier ──
const MF = 'Map the Frontier', DT = 'Desert of the True';
prova(MF, 'busca até dois terrenos básicos e/ou Desertos, entram virados', () => {
  const e = cena({ campo: [...terrenos(4, 0, FO)], mao: [[0, MF]] }); noGrim(e, DT, 1); noGrim(e, 'Plains', 1); noGrim(e, 'Command Tower', 1);
  const vistos: string[] = [];
  conjura(e, MF, (p: any) => { const ops = p.ops.map((o: any) => [o.id, o.o].map((i: any) => i !== undefined ? e.objs[i]?.n : undefined).find(Boolean)); vistos.push(...ops.filter(Boolean)); const k = ops.findIndex((n: any) => n === DT && !noCampo(e, 0).includes(DT)); return k >= 0 ? k : ops.findIndex((n: any) => n === 'Plains'); });
  ok(!vistos.includes('Command Tower'), 'terreno não básico e não Deserto não serve');
  const novos = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === DT || o.n === 'Plains');
  igual(novos.map((o: any) => o.n).sort(), [DT, 'Plains'], 'Deserto + básico'); ok(novos.every((o: any) => o.virada), 'virados');
});

// ── Dread Summons ──
const DS = 'Dread Summons', SW = 'Swamp';
const xMax = (p: any) => p.tipo === 'x' ? 0 : -1;
prova(DS, 'cada jogador moe X; uma ficha Zumbi 2/2 virada por carta de criatura moída', () => {
  const e = cena({ campo: [...terrenos(5, 0, SW)], mao: [[0, DS]] });
  noGrim(e, 'Island', 2); noGrim(e, GB, 1); noGrim(e, HG, 1); noGrim(e, 'Island', 2, 1); noGrim(e, GB, 1, 1); noGrim(e, 'Island', 1, 1);
  conjura(e, DS, xMax);   // X = 3: eu moo Hill Giant, Bears, Island; ele moo Island, Bears, Island
  igual(e.jogs[0].zonas.cemiterio.length, 4, 'eu moí 3 (+ a própria mágica)'); igual(e.jogs[1].zonas.cemiterio.length, 3, 'ele moeu 3');
  const z = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0);
  igual(z.length, 3, 'três criaturas moídas'); ok(z.every((o: any) => o.virada && M.poder(e, o) === 2 && M.temTipo(e, o, 'Creature')), 'Zumbis 2/2 virados');
  ok(!e.campo.some((i: number) => e.objs[i].ficha && e.objs[i].ctrl === 1), 'só eu crio');
});

// ── Scaled Nurturer ──
const SN = 'Scaled Nurturer', LT = 'Leyline Tyrant', MT = 'Mountain';
prova(SN, '{T}: {G}; gasta numa mágica de criatura Dragão: ganho 2 de vida', () => {
  const e = cena({ campo: [[0, SN], ...terrenos(3, 0, MT)], mao: [[0, LT]] });
  ok(M.fontesDeMana(e, 0).some((x: any) => x.id === objN(e, 0, SN).id && x.pacotes.some((p: any) => p.G === 1)), 'dá {G}');
  conjura(e, LT); ok(noCampo(e, 0).includes(LT), 'Dragão conjurado'); igual(e.jogs[0].vida, 42, '+2');
});
prova(SN, 'controle: gasta em criatura que não é Dragão, sem vida', () => {
  const e = cena({ campo: [[0, SN], ...terrenos(3, 0, MT)], mao: [[0, HG]] });
  conjura(e, HG); ok(objN(e, 0, SN).virada, 'usou a mana dela'); igual(e.jogs[0].vida, 40);
});

// ── Secrets of the Dead ──
const SD = 'Secrets of the Dead', SR = 'Strike It Rich';
prova(SD, 'conjuro mágica do meu cemitério: compro 1 (da mão não)', () => {
  const e = cena({ campo: [[0, SD], ...terrenos(4, 0, MT)], mao: [[0, LB]] }); e.por(0, SR, { zona: 'cemiterio' }); noGrim(e, 'Island', 3);
  conjura(e, LB, noOponente); igual(mao(e), 0, 'da mão: não compra');
  conjura(e, SR); ok(naZona(e, 0, 'exilio').includes(SR), 'flashback'); igual(mao(e), 1, 'do cemitério: compra 1');
});
