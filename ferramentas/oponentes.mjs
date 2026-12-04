// ferramentas/oponentes.mjs — T24: decks de oponente PRÓPRIOS da Mesa (saem os 30 decks médios do oponentes-edhrec.js).
// Para cada comandante da lista abaixo (nome + tema: fato, não lista de ninguém) o Raio-X monta o deck sozinho, só com
// dado público do Scryfall (cards-db.js) e os pesos dele mesmo: função de cada carta (rolesOf) e quanto rende no deck
// (efetividade), quanto serve ao plano do comandante (efPlano), a sinergia com o deck e o tema (themesOf). A
// popularidade do Scryfall (c.r) só desempata nota igual, como nas sugestões do site (trocas.ts suggestions).
// Regras do deck: identidade de cor, legal no Commander, sem game changer, sem destruir terrenos em massa nem turno
// extra (bracket 2, mesa casual), carta até US$ TETO; terrenos pela fórmula do próprio Raio-X.
// Só entra carta que está no banco próprio (banco/cartas): "no banco ≠ funciona", mas fora dele o motor nem lê a carta
// (1ª versão sem esse filtro: metade das cartas fora do banco; os decks do EDHREC estavam 99,7% dentro).
// Uso: raiox-pesado node ferramentas/oponentes.mjs [só este comandante]  → grava oponentes.js (window.OPONENTES)
import { createServer } from 'vite';
import fs from 'node:fs';
import vm from 'node:vm';

const TETO = 10;   // US$ por carta (deck de mesa casual; o preço vem do Scryfall)
export const COMANDANTES = [
  ['Cloud, Ex-SOLDIER', 'voltron'], ['Baylen, the Haymaker', 'tokens'], ['The Wise Mothman', 'counters'],
  ['Teval, the Balanced Scale', 'graveyard'], ['Breya, Etherium Shaper', 'artifacts'], ["Go-Shintai of Life's Origin", 'enchant'],
  ['Vivi Ornitier', 'spells'], ['Teysa Karlov', 'sac'], ['Frodo, Adventurous Hobbit // Sam, Loyal Attendant', 'life'],
  ['Omnath, Locus of Creation', 'lands'], ['Isshin, Two Heavens as One', 'combat'], ['Nekusar, the Mindrazer', 'draw'],
  ['Giada, Font of Hope', 'flying'], ['Voja, Jaws of the Conclave', 'tribe:elves'], ['Zada, Hedron Grinder', 'tribe:goblins'],
  ['Wilhelt, the Rotcleaver', 'tribe:zombies'], ['The Ur-Dragon', 'tribe:dragons'], ['Clavileño, First of the Blessed', 'tribe:vampires'],
  ['Hakbal of the Surging Soul', 'tribe:merfolk'], ['Kaalia of the Vast', 'tribe:angels'], ['Pantlaza, Sun-Favored', 'tribe:dinosaurs'],
  ['Inalla, Archmage Ritualist', 'tribe:wizards'], ['Éowyn, Shieldmaiden', 'tribe:humans'], ['The First Sliver', 'tribe:slivers'],
  ['Rin and Seri, Inseparable', 'tribe:cats'], ['Urza, Chief Artificer', 'artifacts'], ['Bello, Bard of the Brambles', 'combat'],
  ['Ms. Bumbleflower', 'counters'], ['Xyris, the Writhing Storm', 'draw'], ['Anikthea, Hand of Erebos', 'enchant'],
];
// cotas por função (meio da faixa do Raio-X em montarFaixas); o resto do deck vai para o plano/tema
const COTA = { ramp: 10, draw: 10, removal: 8, wipe: 2, protect: 3, counter: 2 };
const TRIBO = { elves: 'Elf', goblins: 'Goblin', zombies: 'Zombie', dragons: 'Dragon', vampires: 'Vampire', merfolk: 'Merfolk', angels: 'Angel', dinosaurs: 'Dinosaur', wizards: 'Wizard', humans: 'Human', slivers: 'Sliver', cats: 'Cat' };
const BASICO = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' };

function domFalso(g) {
  const noop = () => {};
  const el = new Proxy(function () {}, { get: (_o, k) => (k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : el), set: () => true, apply: () => el });
  g.window = g;
  g.document = { addEventListener: noop, dispatchEvent: noop, querySelector: () => el, querySelectorAll: () => [], getElementById: () => el, createElement: () => el, body: el, documentElement: el };
  g.localStorage = { getItem: () => null, setItem: noop, removeItem: noop };
  g.location = { search: '', hash: '', protocol: 'file:', href: 'file:///' };
  g.fetch = () => Promise.reject(new Error('sem rede'));
  g.CustomEvent = function () {}; g.scrollTo = noop; g.scrollY = 0; g.requestAnimationFrame = noop;
  g.addEventListener = noop; g.removeEventListener = noop; g.history = { replaceState: noop, pushState: noop };
}

/** monta o deck de um comandante: devolve a lista no formato Commander/Deck */
export function montarOponente(R, cmd, tema, banco) {
  const { C, DB, isLand, rolesOf, themesOf, efetividade, valorPlano, efPlano, sinergia, analisar } = R;
  // parceiros vêm como "A // B" (Frodo // Sam): carta dupla de verdade é achada inteira; senão são dois comandantes
  const cmds = C(cmd) ? [cmd] : cmd.split(' // ');
  const ccs = cmds.map(n => C(n)); if (ccs.some(x => !x)) throw new Error('comandante fora da base: ' + cmd);
  const ident = new Set(ccs.flatMap(x => x.ci.split('')).filter(Boolean));
  const cores = [...ident];
  const tribo = tema.startsWith('tribe:') ? TRIBO[tema.slice(6)] : null;
  const temaK = tema.startsWith('tribe:') ? 'tribe' : tema;
  const basicos = n => { const out = {}; const cs = cores.length ? cores : ['C']; cs.forEach((x, i) => { const b = BASICO[x] || 'Wastes'; out[b] = Math.floor(n / cs.length) + (i < n % cs.length ? 1 : 0); }); return out; };
  const lista = (cartas, terrenos) => ['Commander', ...cmds.map(n => '1 ' + n), '', 'Deck', ...cartas.map(n => '1 ' + n), ...Object.entries(terrenos).filter(([, q]) => q > 0).map(([n, q]) => q + ' ' + n)].join('\n');
  // as cartas que podem entrar: identidade, legal, com preço até o teto, fora do bracket 2 não
  const pool = [], terras = [];
  for (const nome of Object.keys(DB.cards)) {
    if (cmds.includes(nome) || (banco && !banco.has(nome))) continue;
    const c = C(nome); if (!c || c.ban || !c.r || c.gc || !c.usd || c.usd > TETO) continue;
    if (!c.ci.split('').every(x => !x || ident.has(x))) continue;
    if (/Basic Land/.test(c.t) || /Token|Emblem|Conspiracy|Attraction|Contraption/.test(c.t)) continue;
    if (c.tags.includes('mass-land-denial') || c.tags.includes('extra-turn')) continue;
    if (!isLand(c) && !c.m) continue;   // sem custo de mana (só suspender, Wheel of Fate): fora
    (isLand(c) ? terras : pool).push(c);
  }
  const ehTribo = c => tribo && /Creature|Kindred|Tribal/.test(c.t) && (c.t.split('—')[1] || '').split(/\s+/).includes(tribo) || (tribo && /Changeling/.test(c.o));
  const nomeOrd = (a, b) => (a.r - b.r) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  const r1 = x => Math.round(x * 4) / 4;   // nota em quartos: dentro do mesmo quarto, a popularidade desempata
  // três passadas: a 1ª lê o plano só com o comandante; as outras com o deck da anterior (efetividade e sinergia dependem do deck)
  let escolha = [], terrenos = basicos(100 - cmds.length);
  for (let passo = 0; passo < 3; passo++) {
    const A = analisar(lista(escolha, terrenos));
    const nTerra = Math.max(33, Math.min(38, Math.round(passo ? A.recLands : 36)));
    const vagas = 100 - cmds.length - nTerra;
    const usadas = new Set(), fora = [];
    const ef = new Map(); const efDe = c => { if (!ef.has(c.name)) ef.set(c.name, efetividade(A, c)); return ef.get(c.name); };
    const cmdTh = A.cmdThemes;
    const doTema = c => [...themesOf(c, cmdTh)].includes(temaK) || (temaK === 'tribe' && ehTribo(c));
    const vp = c => valorPlano(A, c).v;
    const nota = c => efPlano(A, c) + (passo ? sinergia(A, c).s : 0);   // plano do comandante + sinergia com o deck
    const pega = c => { usadas.add(c.name); fora.push(c.name); };
    // 1. funções, pela efetividade na função (desempate: mais barata de mana, nome)
    for (const [k, q] of Object.entries(COTA)) {
      if (k === 'counter' && !ident.has('U')) continue;
      const cand = pool.filter(c => !usadas.has(c.name) && rolesOf(c).has(k) && !(k === 'removal' && c.tags.includes('board-wipe')));
      cand.map(c => ({ c, s: (efDe(c).v[k] || 0) + 0.15 * vp(c) + (doTema(c) ? 0.3 : 0) - 0.05 * c.v }))
        .sort((a, b) => r1(b.s) - r1(a.s) || nomeOrd(a.c, b.c)).slice(0, q).forEach(x => pega(x.c));
    }
    // 2. tribo: pelo menos 18 criaturas da tribo
    if (tribo) {
      const cand = pool.filter(c => !usadas.has(c.name) && ehTribo(c) && /Creature/.test(c.t));
      cand.map(c => ({ c, s: nota(c) + 0.3 * Math.max(0, ...Object.values(efDe(c).v)) - 0.15 * Math.max(0, c.v - 4) }))
        .sort((a, b) => r1(b.s) - r1(a.s) || nomeOrd(a.c, b.c)).slice(0, 18).forEach(x => pega(x.c));
    }
    // 3. o resto: plano + tema + o que a carta faz, com curva (custo alto pesa)
    const resto = vagas - fora.length;
    const cand = pool.filter(c => !usadas.has(c.name));
    cand.map(c => ({ c, s: nota(c) + (doTema(c) ? 0.8 : 0) + 0.4 * Math.max(0, ...Object.values(efDe(c).v)) - 0.2 * Math.max(0, c.v - 4) }))
      .filter(x => x.s > 0).sort((a, b) => r1(b.s) - r1(a.s) || nomeOrd(a.c, b.c)).slice(0, Math.max(0, resto)).forEach(x => pega(x.c));
    // 4. terrenos: Torre de Comando + terrenos que dão 2+ cores do deck e entram desvirados; o resto básico
    const t = {};
    let nao = 0;
    if (cores.length >= 2) {
      const duplos = terras.filter(c => !/sacrifice it|return a land|\{\d\}, \{T\}: Add|deals 1 damage to you|Pay 1 life/.test(c.o))
        .filter(c => { const p = c.ci; return (p.length >= 2 && [...p].every(x => ident.has(x))) || /\{T\}: Add one mana of any color\.$|commander's color identity/m.test(c.o); })
        .filter(c => /\{T\}: Add/.test(c.o))
        .sort((a, b) => (/commander's color identity/.test(b.o) - /commander's color identity/.test(a.o)) || (/enters tapped\./.test(a.o) - /enters tapped\./.test(b.o)) || a.usd - b.usd || nomeOrd(a, b));
      for (const c of duplos.slice(0, Math.min(12, 3 * cores.length))) { t[c.name] = 1; nao++; }
    }
    // básicos na proporção dos símbolos de mana do deck
    const pips = {}; for (const x of cores) pips[x] = 0;
    for (const n of fora) for (const s of (C(n).m.match(/\{[WUBRG]\}/g) || [])) pips[s[1]] = (pips[s[1]] || 0) + 1;
    const tot = Object.values(pips).reduce((a, b) => a + b, 0) || 1, nb = nTerra - nao;
    const bs = cores.length ? cores.map(x => [BASICO[x], Math.max(1, Math.round(nb * pips[x] / tot))]) : [['Wastes', nb]];
    let soma = bs.reduce((a, [, q]) => a + q, 0); bs.sort((a, b) => b[1] - a[1]);
    for (let i = 0; soma !== nb; i = (i + 1) % bs.length) { const d = soma > nb ? -1 : 1; if (d < 0 && bs[i][1] <= 1) continue; bs[i][1] += d; soma += d; }
    for (const [n, q] of bs) t[n] = q;
    escolha = fora.slice(0, vagas).sort(); terrenos = t;
  }
  return lista(escolha, terrenos);
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const so = process.argv[2] || '';
  domFalso(globalThis);
  for (const f of ['cards-db.js', 'sinergia-db.js', 'papeis-ia.js']) vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: f });
  const srv = await createServer({ root: process.cwd(), logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
  try {
    await srv.ssrLoadModule('/src/analise/analise.ts');
    const R = globalThis.RAIOX;
    const banco = new Set(fs.readdirSync('banco/cartas').map(f => JSON.parse(fs.readFileSync('banco/cartas/' + f, 'utf8')).n));
    const out = {};
    for (const [cmd, tema] of COMANDANTES) {
      if (so && !cmd.includes(so)) continue;
      const t0 = Date.now(); const l = montarOponente(R, cmd, tema, banco);
      const nome = `${cmd} (${tema})`; out[nome] = l;
      const n = l.split('\n').filter(x => /^\d+ /.test(x)).reduce((a, x) => a + +x.split(' ')[0], 0);
      console.log(`${nome}: ${n} cartas, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    }
    if (so) { console.log(Object.values(out)[0]); }
    else fs.writeFileSync('oponentes.js', '// oponentes.js — gerado por ferramentas/oponentes.mjs (T24): decks de oponente montados pelo próprio Raio-X\n// (Scryfall + pesos do Raio-X), sem lista de terceiros. Não editar à mão: rode a ferramenta.\nwindow.OPONENTES=' + JSON.stringify(out) + ';\n');
  } finally { await srv.close(); }
}
