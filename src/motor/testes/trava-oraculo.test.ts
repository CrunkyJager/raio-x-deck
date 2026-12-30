// src/motor/testes/trava-oraculo.test.ts — travas Oracle × banco por FAMÍLIA (WRAITHSEER nuvem 16/12, "conserte a causa"):
// um padrão do texto Oracle (cards-db.js, só para ler o texto) que o formato escreve de um jeito certo; toda carta do
// banco com o padrão tem de estar escrita assim. Carta nova escrita pela metade falha aqui, não na prova de mesa.
import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { bancoProprio } from '../../dados/cartas';

const db = bancoProprio();
const fonte = readFileSync(new URL('../../../cards-db.js', import.meta.url), 'utf8');
const cdb = JSON.parse(fonte.slice(fonte.indexOf('{'), fonte.lastIndexOf('}') + 1)).cards as Record<string, unknown>;
// carta de duas faces está no cards-db como "Frente // Verso" (Silundi Vision // Silundi Isle): sem isto a varredura
// pulava a carta inteira e o banco escrito pela metade passava (Silundi Vision sem aleatorio, lote 95)
const chave: Record<string, string> = {};
for (const k of Object.keys(cdb)) { chave[k] = k; if (k.includes(' // ') && !chave[k.split(' // ')[0]]) chave[k.split(' // ')[0]] = k; }
const cartaDe = (n: string) => cdb[chave[n] ?? n] as any;
const oraculo = (n: string) => JSON.stringify(cartaDe(n) ?? '').replace(/\\n/g, '\n');
/** todas as listas de efeitos da carta (fx, atv[].fx, gat[].fx, modos, faces…), andando pelo json */
const listas = (x: any, r: any[][] = []): any[][] => {
  if (Array.isArray(x)) { if (x.some(y => y && typeof y === 'object' && typeof y.op === 'string')) r.push(x); x.forEach(y => listas(y, r)); }
  else if (x && typeof x === 'object') Object.values(x).forEach(y => listas(y, r));
  return r;
};

// CR 500.8: "there is an additional combat phase followed by an additional main phase" = dois ops em seguida, faseExtra
// combate e faseExtra principal, com a mesma condição (Overpowering Attack: "if it's your main phase"). Sem o 2º o turno
// vai do combate extra direto para a etapa final (Relentless Assault, Seize the Day, reprovadas no lote 89).
test('Oracle "combate adicional seguido de principal adicional": banco com faseExtra combate + principal', () => {
  const re = /additional combat phase[^.]*followed by an additional main phase/i;
  const ruim: string[] = [], vistas: string[] = [];
  for (const n of Object.keys(db)) {
    if (!re.test(oraculo(n))) continue;
    vistas.push(n);
    const par = listas(db[n]).some(l => l.some((f, i) => f.op === 'faseExtra' && f.fase === 'combate' && l[i + 1]?.op === 'faseExtra'
      && l[i + 1].fase === 'principal' && JSON.stringify(l[i + 1].se) === JSON.stringify(f.se)));
    if (!par) ruim.push(n);
  }
  expect(vistas.length).toBeGreaterThanOrEqual(5);
  expect(ruim).toEqual([]);
});

// CR 702.11 × 702.18: "Hexproof" (só o OPONENTE não mira) é `antimagia`; "Shroud" (ninguém mira, nem o dono) é `manto`.
// Os nomes em português confundem: Valgavoth's Lair (lote 94) tinha manto e o dono não mirava a própria Lair;
// Argothian Enchantress e Wall of Denial tinham o contrário. Linha de palavra-chave do Oracle × kw da carta.
test('Oracle "Hexproof"/"Shroud" como palavra-chave da carta: kw antimagia/manto, nunca trocados', () => {
  const linha = (t: string, k: string) => new RegExp(`(^|\\n)([A-Z][a-z]+( [a-z]+)?, )*${k}(,|\\n|$| \\()`).test(t);
  const ruim: string[] = []; let vistas = 0;
  for (const n of Object.keys(db)) {
    const t = String(cartaDe(n)?.[3] ?? ''), kws = ((db[n] as any).kw || []).map((x: any) => x.k);
    const hex = linha(t, 'Hexproof'), man = linha(t, 'Shroud');
    if (!hex && !man) continue;
    vistas++;
    if ((hex && (!kws.includes('antimagia') || (!man && kws.includes('manto')))) || (man && (!kws.includes('manto') || (!hex && kws.includes('antimagia'))))) ruim.push(n);
  }
  expect(vistas).toBeGreaterThanOrEqual(5);
  expect(ruim).toEqual([]);
});

// 508.1d: "can't attack you or planeswalkers you control unless … pays" taxa também o ataque ao planeswalker: ataqueCusta
// com contra {jog: 'voce', f: planeswalker seu}. Só {jog: 'voce'} deixava o ataque à Elspeth de graça (Norn's Annex, lote 94;
// Sphere of Safety igual). "can't attack you unless" (Ghostly Prison) fica só no jogador.
test('Oracle "can\'t attack you or planeswalkers you control unless": ataqueCusta contra o jogador E os planeswalkers dele', () => {
  const ruim: string[] = [], vistas: string[] = [];
  for (const n of Object.keys(db)) {
    const t = String(cartaDe(n)?.[3] ?? '');
    const pw = /attack you or (a )?planeswalkers? you control[^.]*unless/i.test(t), so = /can't attack you unless/i.test(t);
    if (!pw && !so) continue;
    vistas.push(n);
    if (((db[n] as any).falta || []).some((x: string) => /can't attack you/i.test(x))) continue;   // lacuna declarada na carta: não promete o efeito
    // com prazo ("until your next turn", Summon: Yojimbo): o efeitoTemporario dos gatilhos
    const temp = ((db[n] as any).gat || []).flatMap((g: any) => g.fx || []).filter((f: any) => f.op === 'efeitoTemporario').flatMap((f: any) => f.est || []);
    const est = [...((db[n] as any).est || []), ...temp].filter((s: any) => s.modo === 'ataqueCusta');
    if (!est.length || est.some((s: any) => !!s.contra?.f !== pw || (pw && !(s.contra.f.tipo || []).includes('Planeswalker')))) ruim.push(n);
  }
  expect(vistas.length).toBeGreaterThanOrEqual(5);
  expect(ruim).toEqual([]);
});

// 701.24 (embaralhar) × 401.4: "put the rest on the bottom of your library in a random order" = cavar com aleatorio; sem ele o
// motor pergunta a ordem do fundo ao jogador (ordemFundo), e a ordem é sorteada pela regra (Silundi Vision, lote 95). O texto de
// lembrete entre parênteses (cascata, descobrir, esconderijo) não conta: a palavra-chave já embaralha.
test('Oracle "rest on the bottom … in a random order": todo cavar que manda o resto ao grimório leva aleatorio', () => {
  const ruim: string[] = [], vistas: string[] = [];
  for (const n of Object.keys(db)) {
    if (!/the rest on the bottom[^.]*in a random order/i.test(oraculo(n).replace(/\([^)]*\)/g, ''))) continue;
    const cavs = listas(db[n]).flat().filter((f: any) => f.op === 'cavar' && f.resto === 'grimorio');
    if (!cavs.length) continue;
    vistas.push(n);
    if (cavs.some((f: any) => !f.aleatorio)) ruim.push(n);
  }
  expect(vistas.length).toBeGreaterThanOrEqual(20);
  expect(ruim).toEqual([]);
});

// 401.4: "put the rest on the bottom of your library" = cavar com resto grimorio E fundo; com só aleatorio o motor embaralha o
// resto e o devolve ao TOPO (Pictures of Spider-Man, Kinnan, Bonder Prodigy, Memorial to Unity; EXARCH lote 153). Carta que
// também põe carta no topo ("on top of your library") fica de fora: pode ter um cavar para cada lado.
test('Oracle "the rest on the bottom of your library": todo cavar que manda o resto ao grimório leva fundo', () => {
  const ruim: string[] = [], vistas: string[] = [];
  for (const n of Object.keys(db)) {
    const t = oraculo(n).replace(/\([^)]*\)/g, '');
    if (!/the rest on the bottom of (your|their|its owner's) library/i.test(t) || /on top of (your|their|its owner's) library|back on top/i.test(t)) continue;
    const cavs = listas(db[n]).flat().filter((f: any) => f.op === 'cavar' && f.resto === 'grimorio');
    if (!cavs.length) continue;
    vistas.push(n);
    if (cavs.some((f: any) => !f.fundo)) ruim.push(n);
  }
  expect(vistas.length).toBeGreaterThanOrEqual(20);
  expect(ruim).toEqual([]);
});

// CR 714.x/712: "III — Exile this Saga, then return it to the battlefield transformed" = mover este para o exílio e mover
// anterior do exílio ao campo transformada (objeto novo: enjoado, sem marcador de história; Fable of the Mirror-Breaker).
// Escrito só "transformar" a criatura podia atacar no mesmo turno (The Kami War, The Legend of Kyoshi/Roku; WRAITHSEER 21/12).
test('Oracle "Exile this Saga, then return it … transformed": banco com mover exílio + mover anterior transformada', () => {
  const re = /Exile this Saga, then return it to the battlefield transformed/i;
  const ruim: string[] = [], vistas: string[] = [];
  for (const n of Object.keys(db)) {
    if (!re.test(oraculo(n))) continue;
    vistas.push(n);
    const ok = listas(db[n]).some(l => l.some((f, i) => f.op === 'mover' && f.em === 'este' && f.para === 'exilio' && l[i + 1]?.op === 'mover'
      && l[i + 1].em === 'anterior' && l[i + 1].para === 'campo' && l[i + 1].transformada === true));
    const so = listas(db[n]).some(l => l.some(f => f.op === 'transformar' && f.em === 'este'));
    if (!ok || so) ruim.push(n);
  }
  expect(vistas.length).toBeGreaterThanOrEqual(3);
  expect(ruim).toEqual([]);
});
