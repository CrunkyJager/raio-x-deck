// T30: planos combinados com peso (misturar em efeitos.ts + peloBancoFraco em planos.ts).
import { describe, test, expect, beforeAll } from 'vitest';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
let planoDe: (A: any) => any, valorPlano: (A: any, c: any) => { v: number }, C: (n: string) => any;
beforeAll(async () => {
  const g = globalThis as any, RAIZ = path.resolve(__dirname, '..', '..'); g.window = g;
  for (const f of ['cards-db.js', 'sinergia-db.js', 'papeis-ia.js']) vm.runInThisContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), { filename: f });
  ({ planoDe, valorPlano } = await import('./efeitos')); ({ C } = await import('./cartas'));
}, 120000);

const deck = (cmd: string | string[], outras: string[], ideia = '') => {
  const cmds = (Array.isArray(cmd) ? cmd : [cmd]).map(n => C(n)), uniq = [...cmds, ...outras.map(n => C(n))];
  expect(uniq.every(Boolean), 'cartas na base').toBe(true);
  const A: any = { cmds, uniq, cards: uniq, cmdThemes: new Set(), tribe: null, ideia };
  A.plano = planoDe(A); return A;
};
describe('T30: mistura de planos', () => {
  test('Nekusar: punir mão inteiro, dreno de lado', () => {
    const P = deck('Nekusar, the Mindrazer', []).plano;
    expect(P.ativos).toContain('mao'); expect(P.ativos).not.toContain('dreno');
    expect(P.fracos).toContain('dreno');
    const mao = P.mistura.find((m: any) => m.k === 'mao'), dreno = P.mistura.find((m: any) => m.k === 'dreno');
    expect(mao.fator).toBe(1); expect(dreno.fator).toBeCloseTo(0.5);
    expect(P.mistura.reduce((s: number, m: any) => s + m.pct, 0)).toBeCloseTo(1);
  });
  test('o deck que serve ao plano de lado aumenta o peso dele', () => {
    // drenos que não punem compra (Underworld Dreams e Kederekt contam nos dois planos)
    const drenos = ['Blood Artist', 'Zulaport Cutthroat', 'Cruel Celebrant', 'Falkenrath Noble', 'Bastion of Remembrance', 'Mirkwood Bats'];
    const vazio = deck('Nekusar, the Mindrazer', []).plano, cheio = deck('Nekusar, the Mindrazer', drenos).plano;
    const fd = (P: any) => P.mistura.find((m: any) => m.k === 'dreno').pct;
    expect(fd(cheio)).toBeGreaterThan(fd(vazio));
  });
  test('a carta do plano de lado vale menos que a do plano principal, mas não zero', () => {
    const A = deck('Nekusar, the Mindrazer', ['Zulaport Cutthroat', 'Windfall']);
    const dreno = valorPlano(A, C('Zulaport Cutthroat')).v, wheel = valorPlano(A, C('Windfall')).v;
    expect(dreno).toBeGreaterThan(0); expect(wheel).toBeGreaterThan(dreno);
  });
  test('plano só: sem mistura dividida (peso cheio)', () => {
    const P = deck('Kwain, Itinerant Meddler', []).plano;
    for (const m of P.mistura.filter((x: any) => !P.fracos.includes(x.k))) expect(m.forca).toBe(1);
  });
  test('a ideia escrita manda: nada de lado', () => {
    const P = deck('Nekusar, the Mindrazer', [], 'wheel').plano;
    expect(P.fonte).toBe('ideia'); expect(P.fracos).toEqual([]);
  });
});
describe('T30: casos do gabarito', () => {
  test('Hope Estheim: mill inteiro, vida de lado', () => {
    const P = deck('Hope Estheim', []).plano;
    expect(P.ativos).toContain('mill'); expect(P.fracos).toContain('vida');
    expect(P.mistura[0].k).toBe('mill');
  });
  test('só de lado vira o plano (Frodo)', () => {
    const P = deck(['Frodo, Adventurous Hobbit', 'Sam, Loyal Attendant'], []).plano;
    expect(P.fonte).toBe('comandante'); expect(P.ativos).toContain('vida'); expect(P.fracos).toEqual([]);
  });
});
describe('T30 parte 2: pesa do dreno pelo banco', () => {
  test('Blood Artist (mira um jogador) e Impact Tremors pesam no dreno', () => {
    const A = deck('Kwain, Itinerant Meddler', ['Blood Artist', 'Impact Tremors', 'Exsanguinate'], 'dreno');
    expect(A.plano.ativos).toContain('dreno');
    const artista = valorPlano(A, C('Blood Artist')).v, tremor = valorPlano(A, C('Impact Tremors')).v;
    expect(artista).toBeGreaterThan(0); expect(tremor).toBeGreaterThan(0);
  });
});
describe('T30 parte 2: motor de compra do tema (casos do WARLOCK)', () => {
  test('Skullclamp pesa na mesa larga (Clavileño)', () => {
    const A = deck('Clavileño, First of the Blessed', ['Skullclamp', 'Arcane Signet'], 'fichas');
    expect(A.plano.ativos).toContain('largo');
    expect(valorPlano(A, C('Skullclamp')).v).toBeGreaterThan(valorPlano(A, C('Arcane Signet')).v);
  });
  test('Kindred Discovery pesa na tribo (Hakbal, Merfolk)', () => {
    const A = deck('Hakbal of the Surging Soul', ['Kindred Discovery', 'Arcane Signet']);
    A.tribe = ['Merfolk', 1]; A.plano = planoDe(A);
    expect(valorPlano(A, C('Kindred Discovery')).v).toBeGreaterThan(valorPlano(A, C('Arcane Signet')).v);
  });
});
describe('T30 parte 2: alvo de cobertura por plano', () => {
  test('plano estreito (combate extra) chega ao peso cheio com menos cartas que o padrão', async () => {
    const { PLANOS } = await import('./planos'), { ALVO_DECK } = await import('./efeitos');
    const alvo = (k: string) => PLANOS.find((p: any) => p.k === k)!.alvo ?? ALVO_DECK;
    expect(alvo('combates')).toBeLessThan(ALVO_DECK); expect(alvo('ataque')).toBeLessThan(ALVO_DECK); expect(alvo('largo')).toBe(ALVO_DECK);
  });
});

describe('18/12: equipar de graça é peça do voltron', () => {
  const peca = (A: any, n: string) => (valorPlano(A, C(n)) as any).peca;
  test('Hammer of Nazahn, Sigarda\'s Aid e Forge Anew valem como peça; carta fora do plano não', () => {
    const A = deck('Cloud, Ex-SOLDIER', []);
    for (const n of ['Hammer of Nazahn', "Sigarda's Aid", 'Forge Anew']) expect(peca(A, n), n).toBeGreaterThanOrEqual(1);
    expect(peca(A, 'Cemetery Prowler')).toBeLessThan(1);
  });
  test('equipamento que se prende à própria ficha continua pagando o equipar; quem prende uma vez só não é peça', async () => {
    const { equipaGratis } = await import('./banco'), g = (n: string) => equipaGratis(n, ['Cloud, Ex-SOLDIER']);
    expect(g('Embercleave')).toEqual({ sozinha: true, outras: false });
    expect(g("Hero's Blade")).toEqual({ sozinha: true, outras: false });
    expect(g('Nettlecyst')).toEqual({ sozinha: false, outras: false });
    expect(g('Yuffie, Materia Hunter').outras).toBe(false);
    expect(g('Brass Squire').outras).toBe(true); expect(g('Ardenn, Intrepid Archaeologist').outras).toBe(true);
    expect(g('Sword of Fire and Ice')).toEqual({ sozinha: false, outras: false });
  });
  test('Excalibur não conta como carta de 12 manas: ela barateia a si mesma', () => {
    const A = deck('Cloud, Ex-SOLDIER', []);
    expect(valorPlano(A, C('Excalibur, Sword of Eden')).v).toBeGreaterThan(-1);   // era −6,8 com o custo cheio
  });
});
