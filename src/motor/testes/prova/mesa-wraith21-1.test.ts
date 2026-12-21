// src/motor/testes/prova/mesa-wraith21-1.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, ativa, conj, resolveTudo, objN } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const TZ = 'Tezzeret, Betrayer of Flesh', HA = 'Hedron Archive', MS = 'Mind Stone', SOL = 'Sol Ring', SC = "Smuggler's Copter", URSO = 'Grizzly Bears', LB = 'Lightning Bolt';
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };
const custo = (e: any, j: number, n: string, k: number) => { const o = objN(e, j, n); return M.custoAtv(e, o, M.atvDe(e, o)[k]); };
const idx = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id].n === n) || (o.o !== undefined && e.objs[o.o].n === n));

// ── família "primeira habilidade ativada do turno custa menos" (reduzCusto deHabil primeiraNoTurno) ──
prova(TZ, 'regra: só a primeira habilidade de artefato ativada no turno fica {2} mais barata; uma de mana antes já conta (605)', () => {
  const e = cena({ campo: [[0, TZ], [0, HA], [0, MS], [1, HA]] }); M.avancar(e);
  igual([custo(e, 0, HA, 1), custo(e, 1, HA, 1)], [{ g: 0 }, { g: 2 }], 'o do oponente não');
  M.ativarMana(e, 0, objN(e, 0, MS).id, 0); igual(custo(e, 0, HA, 1), { g: 2 }, 'Mind Stone (mana) foi a primeira');
  e.turno.n++; igual(custo(e, 0, HA, 1), { g: 0 }, 'turno novo');
});
prova(TZ, 'a primeira ativada paga {2} a menos e a segunda paga cheio; habilidade de não-artefato não gasta a vez', () => {
  const e = cena({ campo: [[0, TZ], [0, HA], [0, 'Wayfarer\'s Bauble']] }); M.avancar(e); const m = naZona(e, 0, 'mao').length;
  ativa(e, HA, 0); resolveTudo(e); igual([naZona(e, 0, 'mao').length - m, noCampo(e, 0).includes(HA)], [2, false], 'Hedron Archive de graça');
  igual(custo(e, 0, 'Wayfarer\'s Bauble', 0), { g: 2 }, 'a segunda paga cheio');
  const f = cena({ campo: [[0, TZ], [0, HA]] }); M.avancar(f); leal(f, TZ, 4); ativa(f, TZ, 0); resolveTudo(f); igual(custo(f, 0, HA, 1), { g: 0 }, 'lealdade do Tezzeret (não é artefato) não conta');
});
prova(TZ, '+1: compra duas e descarta duas, a menos que descarte uma carta de artefato', () => {
  const faz = (art: boolean) => {
    const e = cena({ campo: [[0, TZ]], mao: [[0, URSO], [0, LB], ...(art ? [[0, SOL]] : [[0, 'Hill Giant']])] }); e.por(0, 'Island', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' });
    leal(e, TZ, 4); ativa(e, TZ, 0); resolveTudo(e, (p: any) => art && p.ops.some((o: any) => o.id !== undefined && e.objs[o.id].n === SOL) ? idx(e, SOL)(p) : -1); return naZona(e, 0, 'cemiterio');
  };
  igual(faz(true), [SOL]); igual(faz(false).length, 2);
});
prova(TZ, '−2: artefato vira criatura-artefato 4/4; Veículo vira criatura mas fica com a P/R dele', () => {
  const faz = (n: string) => { const e = cena({ campo: [[0, TZ], [0, n]] }); leal(e, TZ, 4); ativa(e, TZ, 1); resolveTudo(e, idx(e, n)); const o = objN(e, 0, n); return [M.dadoDe(e, o).tipos.includes('Creature'), M.poder(e, o), M.resistencia(e, o)]; };
  igual(faz(SOL), [true, 4, 4]); igual(faz(SC), [true, 3, 3]);
});

// ── família adamante: a mana gasta de um tipo (contagem manaGasta de este com cores, WUBRG e C) ──
const DR = 'Desecrate Reality', HG = 'Hill Giant';
for (const [incolor, volta] of [[3, true], [2, false]] as const) prova(DR, `exila o permanente de vm par do oponente; ${incolor} incolores gastas: ${volta ? 'volta' : 'não volta'} do cemitério um permanente de vm ímpar`, () => {
  const e = cena({ campo: [...Array(incolor).fill([0, 'Wastes']), ...Array(7 - incolor).fill([0, 'Swamp']), [1, URSO], [1, SOL]], mao: [[0, DR]] });
  e.por(0, SOL, { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' }); M.avancar(e); conj(e, DR); resolveTudo(e, idx(e, URSO));
  igual([naZona(e, 1, 'exilio'), noCampo(e, 1), noCampo(e, 0).includes(SOL), naZona(e, 0, 'cemiterio').includes(HG)], [[URSO], [SOL], volta, true]);
});
prova(DR, 'regra: adamante conta só a mana daquele tipo (3 pretas não valem incolor)', () => {
  const e = cena({ campo: [...Array(7).fill([0, 'Swamp'])], mao: [[0, DR]] }); e.por(0, SOL, { zona: 'cemiterio' }); M.avancar(e); conj(e, DR); resolveTudo(e);
  igual(noCampo(e, 0).includes(SOL), false);
});
