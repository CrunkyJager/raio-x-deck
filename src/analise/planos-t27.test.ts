// T27 parte 2 (#32–#36): cada plano novo liga no deck feito para ele e não liga num deck comum.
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
    const ativos: string[] = R.analisar(lista).plano.ativos;
    expect(ativos).toContain(k);
    expect(ativos).not.toContain(outro);
  }, 60000);
  test('deck comum não liga nenhum', () => {
    const ativos: string[] = R.analisar(deck(['Krenko, Mob Boss', 'Goblin Chieftain', 'Lightning Bolt'], ['97 Mountain'])).plano.ativos;
    for (const k of ['caos', 'pw', 'combo', 'altwin', 'toolbox']) expect(ativos).not.toContain(k);
  }, 60000);
});
