// T60 (auditoria 01/12): fixa a saída da análise e das trocas antes de mexer no analise.ts (T61).
// O analise.ts ainda é tela + cálculo junto: aqui ele carrega com um DOM mínimo (o mesmo truque do gabarito/mede.js)
// e os dados do repositório (cards-db, sinergia-db, papeis-ia) como no site. Sem rede: EDHREC e Scryfall ficam de fora.
// Decks: os 4 exemplos do site + os 30 do banco de calibração (ferramentas/calibra/banco.json, EDHREC médio por tema).
import { describe, it, expect, beforeAll } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const RAIZ = path.resolve(__dirname, '..', '..');
const g = globalThis as any;
let R: any;

function domFalso() {
  const noop = () => {};
  const el: any = new Proxy(function () {}, { get: (_o, k) => (k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : el), set: () => true, apply: () => el });
  g.window = g;
  g.document = { addEventListener: noop, dispatchEvent: noop, querySelector: () => el, querySelectorAll: () => [], getElementById: () => el, createElement: () => el, body: el, documentElement: el };
  g.localStorage = { getItem: () => null, setItem: noop, removeItem: noop };
  g.location = { search: '', hash: '', protocol: 'file:', href: 'file:///' };
  g.fetch = () => Promise.reject(new Error('sem rede no teste'));
  g.CustomEvent = function () {}; g.scrollTo = noop; g.scrollY = 0; g.requestAnimationFrame = noop;
  g.addEventListener = noop; g.removeEventListener = noop;
  g.history = { replaceState: noop, pushState: noop };
}

beforeAll(async () => {
  domFalso();
  for (const f of ['cards-db.js', 'sinergia-db.js', 'papeis-ia.js', 'exemplos.js'])
    vm.runInThisContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), { filename: f });
  await import('./analise');
  R = g.RAIOX;
}, 120000);

const calibra: Record<string, { nome: string; lista: string }> = JSON.parse(fs.readFileSync(path.join(RAIZ, 'ferramentas/calibra/banco.json'), 'utf8'));
const DECKS: [string, () => string][] = [
  ...['Stangg, Echo Warrior', 'Krenko, Mob Boss', 'Lathril, Blade of the Elves', 'Edgar Markov'].map(n => [n, () => g.EXEMPLOS[n]] as [string, () => string]),
  ...Object.entries(calibra).map(([k, d]) => [k, () => d.lista] as [string, () => string]),
];

/** o que o usuário vê primeiro: comandante, contagem, terrenos, custo médio, bracket e as 3 primeiras trocas */
function resumo(lista: string) {
  const A = R.analisar(lista);
  const sw = R.montarTrocas(A) || [];
  const lands = A.refs.find((r: any) => r.k === 'lands');
  return {
    cmds: A.cmds.map((c: any) => c.name), total: A.total, desconhecidas: A.unknown.length,
    terrenos: lands ? lands.have : null, custoMedio: Math.round(A.avgMV * 100) / 100, bracket: A.bracket,
    trocas: sw.slice(0, 3).map((s: any) => `${s.out} → ${s.inn}`),
    saem: sw.map((s: any) => s.out),
  };
}

describe('análise e trocas (T60)', () => {
  it.each(DECKS)('%s', (_n, lista) => {
    const r = resumo(lista());
    expect(r.cmds.length).toBeGreaterThan(0);
    expect(r.desconhecidas).toBe(0);
    const { saem, ...fixo } = r;
    expect(fixo).toMatchSnapshot();
  });
});

// cartas que pagam o plano do deck e não podem ser a sugestão de corte (auditoria 01/12: saíam com nota 0,00)
describe('não pode sair (T60)', () => {
  const NAO_SAI: [string, string][] = [['Krenko, Mob Boss', 'Coat of Arms'], ['Edgar Markov', 'Shared Animosity']];
  it.each(NAO_SAI)('%s não tira %s', (cmd, carta) => {
    expect(resumo(g.EXEMPLOS[cmd]).saem).not.toContain(carta);
  });
});

// cartas fortes fora do corte (T60 parte 2): tutor, game changer dentro do limite do bracket. Antes saíam pela triangulação,
// que não olhava a regra de "não sai" das outras trocas
describe('não pode sair — cartas fortes (T60)', () => {
  const calib = (k: string) => calibra[k].lista;
  const CASOS: [string, () => string, string][] = [
    ['Edgar Markov', () => g.EXEMPLOS['Edgar Markov'], 'Vampiric Tutor'],
    ['Edgar Markov', () => g.EXEMPLOS['Edgar Markov'], 'Demonic Tutor'],
    ['the-first-sliver/slivers', () => calib('the-first-sliver/slivers'), "Teferi's Protection"],
    ['the-first-sliver/slivers', () => calib('the-first-sliver/slivers'), 'Cyclonic Rift'],
    ['the-first-sliver/slivers', () => calib('the-first-sliver/slivers'), 'Rhystic Study'],
    // dreno no oponente que compra, num deck que faz todo mundo comprar: fecha o jogo (Mesa 07/12: sair custava 4 pontos)
    ['ms-bumbleflower/plus-1-plus-1-counters', () => calib('ms-bumbleflower/plus-1-plus-1-counters'), 'Scrawling Crawler'],
    // dano em cada oponente a cada criatura que entra, num deck de fichas: fecha o jogo (Mesa 07/12: sair para pôr terreno custava 2)
    ['rin-and-seri-inseparable/cats', () => calib('rin-and-seri-inseparable/cats'), 'Impact Tremors'],
  ];
  it.each(CASOS)('%s não tira %s', (_n, lista, carta) => {
    expect(resumo(lista()).saem).not.toContain(carta);
  });
});
