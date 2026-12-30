// src/motor/testes/varre-mana.test.ts — varredura (FARSEER 16/12): toda fonte de mana do banco (artefato, terreno, encantamento)
// paga uma mágica de referência da cor que produz? Família "mana fora do comum" (WRAITHSEER 16/12): custo pago com a própria
// fonte (exilar, tirar marcador, sacrificar com {1}), marcador a mais, sacrificar criatura. Cena A: a fonte + 4 Wastes + 2
// Ornithopter. A que não paga ganha a cena B, com a condição do Oracle satisfeita: os básicos das OUTRAS cores (Verge, Tainted,
// filtro {U/R}), marcadores na fonte (bateria, storage, depletion, Vivid), tipo/cor escolhidos e mágica de criatura do tipo
// (Cavern, Unclaimed, mana só para criatura). O que não paga nem assim está em SEM_CENA com o motivo do Oracle: se uma fonte
// nova entrar nessa lista (ou sair dela), o teste falha — regressão ou lista a atualizar.
import { test, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { cena, podeConjurar, M, conj, resolveTudo, objN, naZona, noCampo } from './prova/ajuda';
const REF: Record<string, string> = { W: 'Thalia, Guardian of Thraben', U: 'Rhystic Study', B: 'Dark Ritual', R: 'Lightning Bolt', G: 'Llanowar Elves' };
const CRI: Record<string, string> = { W: 'Thalia, Guardian of Thraben', U: 'Storm Crow', B: 'Typhoid Rats', R: 'Goblin Guide', G: 'Llanowar Elves' };
const BAS: Record<string, string> = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' };
const MARC = { charge: 20, storage: 2, depletion: 2, carga: 2, sorte: 1 };
// não pagam nem na cena B: a condição pede outra cena (motivo pelo Oracle)
const SEM_CENA: Record<string, string> = {
  "Baldur's Gate": 'X = outros Portões (cena com Gates abaixo)',
  'Cabal Coffers': 'B por Pântano (cena com Pântanos abaixo)',
  'Cabal Stronghold': 'B por Pântano básico: a mesma conta do Cabal Coffers (conferido abaixo)',
  'Fabrication Foundry': 'só para mágica de artefato (cena com artefato abaixo)',
  'Flywheel Racer': 'só se for criatura (tripulado)',
  'Haven of the Spirit Dragon': 'só para mágica de criatura Dragão',
  'Interplanar Beacon': 'só para mágica de planeswalker',
  "Lion's Eye Diamond": 'descartar a mão como custo: nunca automático (só a ação de mana manual)',
  'Maelstrom of the Spirit Dragon': 'só para mágica de Dragão ou Omen',
  'Mox Jasper': 'só se você controla um Dragão',
  'Orb of Dragonkind': 'só para mágica de Dragão',
  'Plaza of Heroes': 'só para mágica lendária (a de referência W é lendária: paga W)',
  "Serra's Sanctum": 'W por encantamento (cena com encantamento abaixo)',
  'Sliver Hive': 'só para mágica de Fractius',
  'Voldaren Estate': 'só para mágica de Vampiro',
  'Mech Hangar': 'a cor é só para mágica de Piloto ou Veículo (prova em prova/mesa-spirit23-40)',
  'River of Tears': 'o B só depois de jogar um terreno no turno (a cena não joga terreno; prova em mesa-wraith23-5)',
  'Tainted Field': 'o B pede um Pântano: o próprio Pântano paga o B (o W passa na cena B)',
  'Tainted Isle': 'o B pede um Pântano: o próprio Pântano paga o B',
  'Tainted Peak': 'o B pede um Pântano: o próprio Pântano paga o B',
  'Tainted Wood': 'o B pede um Pântano: o próprio Pântano paga o B',
  'Food Chain': 'exilar criatura sua: escolha de quem joga, e só para mágica de criatura',
  'Great Hall of the Citadel': 'só para mágica lendária (cena com lendária abaixo)',
  'Lazotep Quarry': 'sacrificar criatura: escolha de quem joga (ação manaEsc), fora do plano automático',
  'Power Depot': 'a cor é só para mágica ou habilidade de artefato (cena com artefato abaixo)',
  'Phyrexian Altar': 'sacrificar criatura: escolha de quem joga (ação manaEsc), fora do plano automático',
  'Phyrexian Tower': 'sacrificar criatura: escolha de quem joga (ação manaEsc), fora do plano automático',
  'Aether Hub': 'a cor custa {E}: sem energia na cena só {C}; com energia é escolha de quem joga (ação manaEsc), fora do plano automático (prova em mesa-spirit23-47)',
  'Solar Transformer': 'a cor custa {E}: sem energia na cena só {C}; com energia é escolha de quem joga (ação manaEsc), fora do plano automático (prova em mesa-spirit23-32)',
};
const ehFonte = (d: any) => (d.tipos || []).some((t: string) => ['Artifact', 'Land', 'Enchantment'].includes(t)) && !(d.tipos || []).includes('Creature');
const cores = (atv: any[]) => { const q = new Set<string>(); for (const a of atv) for (const x of a.fx || []) if (x.op === 'mana') { const p = x.prod; if (Array.isArray(p)) p.forEach((c: string) => q.add(c)); else if (p === 'qualquer') 'WUBRG'.split('').forEach(c => q.add(c)); } return [...q].filter(c => REF[c]); };
const base = () => [...Array(4).fill(0).map(() => [0, 'Wastes']), [0, 'Ornithopter'], [0, 'Ornithopter']];
const pagaA = (n: string, c: string) => podeConjurar(cena({ campo: [[0, n], ...base()], mao: [[0, REF[c]], [0, 'Ornithopter']] }), REF[c]);
const pagaB = (n: string, c: string) => [REF[c], CRI[c]].some(ref => {
  const sub = (M.carta(ref)?.sub || [])[0];
  const outras = 'WUBRG'.split('').filter(x => x !== c).map(x => [0, BAS[x]]);
  return podeConjurar(cena({ campo: [[0, n, { obj: { marc: { ...MARC }, escolha: { tipo: sub, cor: c } } }], ...base(), ...outras], mao: [[0, ref], [0, 'Ornithopter']] }), ref);
});
test('varredura: toda fonte de mana paga a mágica da cor que produz (ou está em SEM_CENA com o motivo)', () => {
  const ruim: Record<string, string> = {}; let n = 0;
  for (const f of readdirSync('banco/cartas')) {
    let d: any; try { d = JSON.parse(readFileSync('banco/cartas/' + f, 'utf8')); } catch { continue; }
    const atv = Array.isArray(d.atv) ? d.atv.filter((a: any) => a.deMana) : [];
    if (!atv.length || !ehFonte(d)) continue;
    if (atv.some((a: any) => (a.fx || []).some((x: any) => x.op === 'mana' && ['comandante', 'refletida', 'escolhida'].includes(x.prod)))) continue;   // depende da cena
    n++;
    const sem = cores(atv).filter(c => { try { return !pagaA(d.n, c) && !pagaB(d.n, c); } catch { return true; } });
    if (sem.length) ruim[d.n] = sem.join('');
  }
  expect(n).toBeGreaterThan(700);
  console.log(JSON.stringify(ruim));
  expect(Object.keys(ruim).sort()).toEqual(Object.keys(SEM_CENA).sort());
}, 600000);
// as de SEM_CENA que pedem outra cena: a condição do Oracle satisfeita, com o controle (sem ela não paga)
const pode = (campo: any[], n: string) => podeConjurar(cena({ campo, mao: [[0, n], [0, 'Ornithopter']] }), n);
const vezes = (k: number, n: string, o?: any) => Array(k).fill(0).map(() => [0, n, o]);
test('Cabal Coffers: {2},{T}: {B} por Pântano (4 Pântanos e ela pagam {6})', () => {
  expect(pode([[0, 'Cabal Coffers'], ...vezes(4, 'Swamp')], 'Coveted Jewel')).toBe(true);
  expect(pode([[0, 'Wastes'], ...vezes(4, 'Swamp')], 'Coveted Jewel')).toBe(false);
});
test("Serra's Sanctum: {W} por encantamento seu (3 encantamentos + Wastes pagam {4})", () => {
  expect(pode([[0, "Serra's Sanctum"], ...vezes(3, 'Rhystic Study'), [0, 'Wastes']], 'Hedron Archive')).toBe(true);
  expect(pode([[0, "Serra's Sanctum"], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']], 'Hedron Archive')).toBe(false);
});
test("Baldur's Gate: {2},{T}: X de uma cor, X = outros Portões", () => {
  expect(pode([[0, "Baldur's Gate"], ...vezes(3, 'Basilisk Gate'), [0, 'Wastes'], [0, 'Wastes']], 'Dark Ritual')).toBe(true);
  expect(pode([[0, "Baldur's Gate"], [0, 'Wastes'], [0, 'Wastes']], 'Dark Ritual')).toBe(false);
});
test('Fabrication Foundry: {W} só para mágica de artefato', () => {
  expect(pode([[0, 'Fabrication Foundry'], ...vezes(3, 'Wastes')], 'Hedron Archive')).toBe(true);
  expect(pode([[0, 'Fabrication Foundry'], [0, 'Wastes']], 'Thalia, Guardian of Thraben')).toBe(false);
});
test('Great Hall of the Citadel: {1},{T}: duas manas, só para mágica lendária', () => {
  expect(pode([[0, 'Great Hall of the Citadel'], [0, 'Wastes']], 'Thalia, Guardian of Thraben')).toBe(true);
  expect(pode([[0, 'Great Hall of the Citadel'], [0, 'Wastes']], 'Storm Crow')).toBe(false);
});
test('Power Depot: a cor só para artefato; o {C} paga qualquer uma', () => {
  expect(pode([[0, 'Power Depot']], 'Esper Sentinel')).toBe(true);
  expect(pode([[0, 'Power Depot']], 'Llanowar Elves')).toBe(false);
  expect(pode([[0, 'Power Depot']], 'Sol Ring')).toBe(true);
});
// regra (605.3a, 602.2b): o custo da habilidade de mana pago com a própria fonte entra no plano automático, e o efeito a mais
// que só mexe nela (605.3b) acontece junto
const joga = (e: any, n: string) => { M.avancar(e); conj(e, n); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); };
test('regra: tirar marcador da própria fonte paga (Vivid Crag: qualquer cor; sem marcador só o {R})', () => {
  const e = cena({ campo: [[0, 'Vivid Crag', { obj: { marc: { carga: 2 } } }]], mao: [[0, 'Dark Ritual'], [0, 'Ornithopter']] });
  joga(e, 'Dark Ritual'); expect(naZona(e, 0, 'cemiterio')).toContain('Dark Ritual'); expect(objN(e, 0, 'Vivid Crag').marc.carga).toBe(1);
  expect(podeConjurar(cena({ campo: [[0, 'Vivid Crag']], mao: [[0, 'Dark Ritual'], [0, 'Ornithopter']] }), 'Dark Ritual')).toBe(false);
});
test('regra: "remova quantos marcadores quiser" (Mana Battery): com 0 dá um, com 2 dá três', () => {
  const e = cena({ campo: [[0, 'Black Mana Battery']], mao: [[0, 'Dark Ritual'], [0, 'Ornithopter']] }); joga(e, 'Dark Ritual'); expect(e.jogs[0].reserva.B).toBe(3);
  const t = cena({ campo: [[0, 'Black Mana Battery', { obj: { marc: { charge: 2 } } }]], mao: [[0, 'Typhoid Rats'], [0, 'Ornithopter']] });
  expect(podeConjurar(t, 'Typhoid Rats')).toBe(true); const ps = M.fontesDeMana(t, 0).flatMap((x: any) => x.pacotes).map((p: any) => p.B); expect(Math.max(...ps)).toBe(3);
});
test('regra: exilar a fonte paga (Ether vai ao exílio)', () => {
  const e = cena({ campo: [[0, 'Ether'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Rhystic Study'], [0, 'Ornithopter']] }); joga(e, 'Rhystic Study');
  expect(noCampo(e, 0)).toContain('Rhystic Study'); expect(naZona(e, 0, 'exilio')).toContain('Ether');
});
test('regra: marcador a mais na fonte (Hourglass of the Lost, Eumidian Hatchery com 1 de vida)', () => {
  const e = cena({ campo: [[0, 'Hourglass of the Lost'], [0, 'Wastes']], mao: [[0, 'Thalia, Guardian of Thraben'], [0, 'Ornithopter']] }); joga(e, 'Thalia, Guardian of Thraben');
  expect(noCampo(e, 0)).toContain('Thalia, Guardian of Thraben'); expect(objN(e, 0, 'Hourglass of the Lost').marc.time).toBe(1);
  const h = cena({ campo: [[0, 'Eumidian Hatchery']], mao: [[0, 'Dark Ritual'], [0, 'Ornithopter']] }); joga(h, 'Dark Ritual');
  expect(h.jogs[0].vida).toBe(39); expect(objN(h, 0, 'Eumidian Hatchery').marc.hatchling).toBe(1);
});
test('regra: {1}, {T}, sacrifique esta (Chromatic Star): paga a cor e compra ao ir ao cemitério', () => {
  const e = cena({ campo: [[0, 'Chromatic Star'], [0, 'Wastes']], mao: [[0, 'Dark Ritual'], [0, 'Ornithopter']] }); const m = e.jogs[0].zonas.mao.length;
  joga(e, 'Dark Ritual'); expect(naZona(e, 0, 'cemiterio')).toContain('Chromatic Star'); expect(e.jogs[0].zonas.mao.length).toBe(m - 1 + 1);
});
test('regra: depletion (Peat Bog): tira o último marcador e sacrifica', () => {
  const e = cena({ campo: [[0, 'Peat Bog', { obj: { marc: { depletion: 1 } } }]], mao: [[0, 'Dark Ritual'], [0, 'Ornithopter']] }); joga(e, 'Dark Ritual');
  expect(naZona(e, 0, 'cemiterio')).toContain('Peat Bog');
});
// família 'mana de depósito' (WRAITHSEER nuvem 16/12): habilidade de mana com custo de mana E custo da própria fonte
// ("{1}, Remove X storage counters from this land: Add X mana in any combination of {W} and/or {U}", CR 605.3a, 602.2b):
// o {1} sai de uma fonte virada antes (filtro do plano) e o X é um pacote por quantos marcadores tira
test('regra: custo de mana + tirar marcadores da própria fonte (depósito) entra no plano; tira só o que precisa', () => {
  const e = cena({ campo: [[0, 'Calciform Pools', { obj: { marc: { storage: 3 } } }], [0, 'Wastes']], mao: [[0, 'Thalia, Guardian of Thraben'], [0, 'Ornithopter']] });
  joga(e, 'Thalia, Guardian of Thraben'); expect(noCampo(e, 0)).toContain('Thalia, Guardian of Thraben');
  expect(objN(e, 0, 'Calciform Pools').marc.storage).toBeGreaterThanOrEqual(1);   // tira só o que precisa (1 ou 2: o {T}: {C} da Pools pode pagar o {1}, 602.2b)
  // controle: com 1 marcador + Wastes paga (o {T}: {C} da Pools soma, 602.2b); sozinha com 3 paga (o {T}: {C} dela paga o {1}), com 1 não
  expect(pode([[0, 'Calciform Pools', { obj: { marc: { storage: 1 } } }], [0, 'Wastes']], 'Thalia, Guardian of Thraben')).toBe(true);   // {C} da Pools + Wastes: {1} da habilidade + {1} da Thalia
  expect(pode([[0, 'Calciform Pools', { obj: { marc: { storage: 3 } } }]], 'Thalia, Guardian of Thraben')).toBe(true);   // sozinha: {T}: {C} paga o {1} (wraith30-15)
  expect(pode([[0, 'Calciform Pools', { obj: { marc: { storage: 1 } } }]], 'Thalia, Guardian of Thraben')).toBe(false);
});
test('Calciform Pools, Dreadship Reef, Fungal Reaches, Molten Slagheap, Saltcrusted Steppe: 3 marcadores + Wastes pagam as duas cores', () => {
  const duas: Record<string, string> = { 'Calciform Pools': 'WU', 'Dreadship Reef': 'UB', 'Fungal Reaches': 'RG', 'Molten Slagheap': 'BR', 'Saltcrusted Steppe': 'GW' };
  for (const [n, cs] of Object.entries(duas)) for (const c of cs) {
    expect(pode([[0, n, { obj: { marc: { storage: 3 } } }], [0, 'Wastes']], REF[c]), n + ' ' + c).toBe(true);
    expect(pode([[0, n], [0, 'Wastes']], REF[c]), n + ' sem marcador ' + c).toBe(false);
  }
});
