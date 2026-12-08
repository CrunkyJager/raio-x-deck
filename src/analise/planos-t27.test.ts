// T27 parte 2 (#32–#36): cada plano novo aparece no deck feito para ele e não num deck comum.
// T28: o deck não liga o plano (só o comandante ou a ideia); o que as cartas sugerem fica em plano.pistas.
import { describe, test, expect, beforeAll } from 'vitest';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
const RAIZ = path.resolve(__dirname, '..', '..'); const g = globalThis as any; let R: any;
beforeAll(async () => {
  const noop = () => {};
  const el: any = new Proxy(function () {}, { get: (_o, k) => (k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : el), set: () => true, apply: () => el });
  g.window = g; g.localStorage = { getItem: () => null, setItem: noop, removeItem: noop };
  g.document = { addEventListener: noop, dispatchEvent: noop, querySelector: () => el, querySelectorAll: () => [], getElementById: () => el, createElement: () => el, body: el, documentElement: el };
  g.location = { search: '', hash: '', protocol: 'file:', href: 'file:///' }; g.fetch = () => Promise.reject(new Error('x'));
  g.CustomEvent = function () {}; g.scrollTo = noop; g.scrollY = 0; g.requestAnimationFrame = noop;
  g.addEventListener = noop; g.removeEventListener = noop; g.history = { replaceState: noop, pushState: noop };
  for (const f of ['cards-db.js', 'sinergia-db.js', 'papeis-ia.js', 'exemplos.js']) vm.runInThisContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), { filename: f });
  await import('./analise'); R = g.RAIOX;
}, 120000);
const deck = (cartas: string[], terras: string[]) => [...cartas, 'Sol Ring', 'Arcane Signet'].map(c => '1 ' + c).join('\n') + '\n' + terras.join('\n');
const casos: [string, string, string][] = [
  ['caos', deck(['Zndrsplt, Eye of Wisdom', 'Okaun, Eye of Chaos', "Krark's Thumb", 'Stitch in Time', 'Fiery Gambit', 'Mana Clash'], ['40 Island', '50 Mountain']), 'combo'],
  ['pw', deck(['Commodore Guff', 'Teferi, Hero of Dominaria', 'Chandra, Torch of Defiance', 'Oath of Teferi', 'Doubling Season'], ['30 Island', '30 Mountain', '31 Plains']), 'caos'],
  ['combo', deck(['Kiki-Jiki, Mirror Breaker', 'Zealous Conscripts', 'Pestermite', 'Enlightened Tutor', 'Mystical Tutor', 'Gamble'], ['30 Island', '30 Mountain', '30 Plains']), 'pw'],
  ['altwin', deck(['Teferi, Temporal Archmage', 'Approach of the Second Sun', "Thassa's Oracle", 'Laboratory Maniac'], ['45 Island', '47 Plains']), 'toolbox'],
  ['toolbox', deck(['Yisan, the Wanderer Bard', 'Birthing Pod', 'Survival of the Fittest', 'Fauna Shaman', 'Eternal Witness'], ['93 Forest']), 'altwin'],
];
describe('planos #32–#36', () => {
  for (const [k, lista, outro] of casos) test(k, () => {
    const P = R.analisar(lista).plano, todos: string[] = [...P.ativos, ...P.pistas];
    expect(todos).toContain(k);
    expect(todos).not.toContain(outro);
  }, 60000);
  test('deck comum não liga nenhum', () => {
    const ativos: string[] = R.analisar(deck(['Krenko, Mob Boss', 'Goblin Chieftain', 'Lightning Bolt'], ['97 Mountain'])).plano.ativos;
    for (const k of ['caos', 'pw', 'combo', 'altwin', 'toolbox']) expect(ativos).not.toContain(k);
  }, 60000);
});

// T28: a ideia manda no plano. Ordem: ideia escrita → palpite pelo comandante → "não sei" (nenhum plano).
describe('T28: a ideia manda no plano', () => {
  const krenko = deck(['Krenko, Mob Boss', 'Goblin Chieftain', 'Lightning Bolt'], ['97 Mountain']);
  test('sem ideia: palpite pelo comandante', () => {
    const P = R.analisar(krenko).plano;
    expect(P.fonte).toBe('comandante');
    expect(P.ativos).toContain('largo');
  }, 60000);
  test('a ideia escrita troca o plano do comandante', () => {
    const P = R.analisar(krenko, null, 'Quero equipar o Krenko e bater com ele (equipamentos baratos)').plano;
    expect(P.fonte).toBe('ideia');
    expect(P.ativos).toEqual(['ataque', 'voltron']);
    expect(P.voltron).toBe(true);
  }, 60000);
  test('"sem combo" não liga combo; "combate extra" não liga também o ataque', () => {
    const P = R.analisar(krenko, null, 'combate extra, sem combo').plano;
    expect(P.ativos).toEqual(['combates']);
  }, 60000);
  test('ideia que não nomeia plano cai no comandante', () => {
    const P = R.analisar(krenko, null, 'um deck divertido para jogar com os amigos').plano;
    expect(P.fonte).toBe('comandante');
  }, 60000);
  test('o deck nunca prova o plano: cartas de vitória alternativa sem o comandante pedir ficam só como pista', () => {
    const P = R.analisar(deck(['Isamaru, Hound of Konda', 'Approach of the Second Sun', "Thassa's Oracle", 'Laboratory Maniac', 'Felidar Sovereign'], ['45 Island', '46 Plains'])).plano;
    expect(P.ativos).not.toContain('altwin');
    expect(P.pistas).toContain('altwin');
  }, 60000);
  test('comandante sem plano e sem ideia: nenhum', () => {
    const P = R.analisar(deck(['Isamaru, Hound of Konda', 'Savannah Lions'], ['97 Plains'])).plano;
    expect(P.fonte).toBe('nenhum');
    expect(P.ativos).toEqual([]);
    expect(P.frase).toBeNull();
  }, 60000);
});
