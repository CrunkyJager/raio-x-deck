// T67: troca recusada (lista cheia ou veto do juiz) não pode mexer na conta das funções nem nas game changers.
// Antes, "Seu teste" e "Nível de poder" (bracket menor e maior) descontavam a carta que sairia e contavam a que entraria
// mesmo quando aceitar() devolvia false; as etapas seguintes partiam de uma conta que não batia com as trocas aceitas.
// @vitest-environment node
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const RAIZ = path.resolve(__dirname, '..', '..');
const g = globalThis as any;
let analisar: (t: string) => any, trocas: any, cartas: any, est: any;

beforeAll(async () => {
  g.window = g;
  for (const f of ['cards-db.js', 'sinergia-db.js', 'papeis-ia.js', 'exemplos.js'])
    vm.runInThisContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), { filename: f });
  ({ analisar } = await import('./analisa'));
  trocas = await import('./trocas');
  cartas = await import('./cartas');
  ({ est } = await import('./estado'));
}, 120000);

const CONC_VAZIO = { text: '', man: {}, mode: 'seguir', lock: '', test: '', br: '', teto: '', tetoCarta: '' };
afterEach(() => Object.assign(est.conc, CONC_VAZIO));

/** os 4 exemplos + o Cloud da tela inicial (33 terrenos, remoção na faixa): foi nele que os dois erros de 18/12 apareceram */
const decksDeTeste = (): [string, string][] => [...Object.entries(g.EXEMPLOS) as [string, string][], ['Cloud, Ex-SOLDIER', fs.readFileSync(path.join(__dirname, 'deck-cloud.txt'), 'utf8')]];

/** n cartas das cores do deck, fora dele, das mais jogadas: viram a lista "quero testar" */
function cartasParaTestar(A: any, n: number) {
  const noDeck = new Set(A.uniq.map((c: any) => c.name).concat(A.cmds.map((c: any) => c.name)));
  return Object.keys(cartas.DB.cards).map(nome => cartas.C(nome)).filter((c: any) => c && c.r && !c.ban && !noDeck.has(c.name)
    && !cartas.isLand(c) && c.ci.split('').every((x: string) => !x || A.ident.has(x))).sort((a: any, b: any) => a.r - b.r).slice(0, n).map((c: any) => c.name);
}

/** monta só a etapa do teste com esta lista e devolve a montagem */
function soTeste(lista: string, lista2: string[]) {
  Object.assign(est.conc, CONC_VAZIO, { test: lista2.join('\n') });
  const A = analisar(lista); trocas.prepararIdeia(A);
  const m = new trocas.Montagem(A); trocas.trocasDeTeste(m);
  return m;
}

describe('troca recusada não mexe na conta (T67)', () => {
  it('teste com mais cartas que a lista aceita: a conta é a mesma de testar só as aceitas', () => {
    const deck = g.EXEMPLOS['Krenko, Mob Boss'];
    const pedidas = cartasParaTestar(analisar(deck), 30);
    const longa = soTeste(deck, pedidas);
    expect(longa.trocas.length).toBe(longa.maximo);   // a lista encheu: houve recusa
    const aceitas = longa.trocas.map((t: any) => t.inn);
    expect(aceitas.length).toBeLessThan(pedidas.length);
    const curta = soTeste(deck, aceitas);
    expect(curta.trocas).toEqual(longa.trocas);
    expect(longa.conta).toEqual(curta.conta);
  });

  it('bracket menor e maior com a lista cheia: nada muda na conta nem nas game changers', () => {
    for (const [deck, br] of [['Edgar Markov', '1'], ['Krenko, Mob Boss', '4'], ['Lathril, Blade of the Elves', '1'], ['Stangg, Echo Warrior', '4']]) {
      const lista = g.EXEMPLOS[deck];
      const m = soTeste(lista, cartasParaTestar(analisar(lista), 30));
      m.maximo = m.trocas.length;   // lista cheia: daqui em diante toda troca é recusada
      est.conc.br = br; trocas.prepararIdeia(m.analise);
      const conta = { ...m.conta }, gcs = m.gameChangers, n = m.trocas.length;
      trocas.trocasDeBracketMenor(m); trocas.trocasDeBracketMaior(m);
      expect(m.trocas.length, deck).toBe(n);
      expect(m.conta, deck).toEqual(conta);
      expect(m.gameChangers, deck).toBe(gcs);
    }
  });
});

describe('remoção de primeira não sai por remoção fraca do tema (18/12)', () => {
  it('nos decks de exemplo dentro da faixa, quem toma o lugar dela remove igual ou melhor', async () => {
    const { efetividade } = await import('./efeitos'), { contarFuncao } = await import('./analisa');
    const ruins: string[] = [];
    for (const [deck, lista] of decksDeTeste()) {
      Object.assign(est.conc, CONC_VAZIO);
      const A = analisar(lista as string), faixa = A.refs.find((r: any) => r.k === 'removal');
      if (contarFuncao(A, 'removal') > faixa.hi) continue;
      const r = trocas.montarTrocas(A), lst = Array.isArray(r) ? r : r.trocas || r.swaps || Object.values(r).find((x: any) => Array.isArray(x) && x[0]?.out) || [];
      for (const x of lst) {
        const sai = efetividade(A, cartas.C(x.out)).v.removal || 0, entra = efetividade(A, cartas.C(x.inn)).v.removal || 0;
        if (cartas.isLand(cartas.C(x.inn))) continue;   // terreno só toma vaga de função que já sobra (trocasDeTerrenos)
        if (sai >= 1.2 && entra < sai) ruins.push(`${deck}: ${x.out} → ${x.inn}`);
      }
    }
    expect(ruins).toEqual([]);
  }, 120000);
});

describe('as trocas não deixam o deck abaixo do mínimo de terrenos (18/12)', () => {
  it('nos decks de exemplo que começam na faixa ou acima, o total depois das trocas fica no mínimo ou acima', () => {
    const ruins: string[] = [];
    const peso = (n: string) => { const c = cartas.C(n); return !c ? 0 : cartas.isLand(c) ? 1 : cartas.isMdfcLand(c) ? 0.5 : 0; };
    for (const [deck, lista] of decksDeTeste()) {
      Object.assign(est.conc, CONC_VAZIO);
      const A = analisar(lista as string), faixa = A.refs.find((r: any) => r.k === 'lands'); if (faixa.have < faixa.lo) continue;
      const r = trocas.montarTrocas(A), lst = Array.isArray(r) ? r : r.trocas || r.swaps || Object.values(r).find((x: any) => Array.isArray(x) && x[0]?.out) || [];
      const fim = lst.reduce((n: number, t: any) => n + peso(t.inn) - peso(t.out), faixa.have);
      if (fim < faixa.lo) ruins.push(`${deck}: ${faixa.have} → ${fim} (mínimo ${faixa.lo})`);
    }
    expect(ruins).toEqual([]);
  }, 120000);
});

// 18/12: Teferi's Response (só anula o que mira terreno seu) e Foot Chopper tinham nota igual e tomavam o lugar destas
describe('carta forte não sai por cópia pior da função', () => {
  const sai = (lista: string) => trocas.montarTrocas(analisar(lista)).map((s: any) => s.out);
  it('Lathril não tira Skullclamp', () => { expect(sai(g.EXEMPLOS['Lathril, Blade of the Elves'])).not.toContain('Skullclamp'); });
});

// 18/12: a Venat (7 manas para ativar) e o Kabira Takedown (dano pela mesa) tinham nota de Path to Exile e tomavam o lugar dele
describe('remoção de primeira não sai por remoção cara ou condicional', () => {
  it('Pantlaza não tira Swords nem Path', () => {
    const lista = JSON.parse(fs.readFileSync(path.join(RAIZ, 'ferramentas/calibra/banco.json'), 'utf8'))['pantlaza-sun-favored/dinosaurs'].lista;
    const saem = trocas.montarTrocas(analisar(lista)).map((s: any) => s.out);
    expect(saem).not.toContain('Swords to Plowshares'); expect(saem).not.toContain('Path to Exile');
  });
});

// 18/12: carta condicional não entra por nota de carta boa. Voidmage Apprentice anula só ao virar (3 + 4 manas); Teferi's Response só
// protege terreno; a Glimmer Lens entrava MAIS quando a nota dela caía, porque abaixo do corte passava a contar cheio no plano
describe('carta condicional não entra nas trocas no lugar de carta boa', () => {
  it('Inalla, Vivi, Wilhelt, Kaalia, Pantlaza e Isshin', () => {
    const bk = JSON.parse(fs.readFileSync(path.join(RAIZ, 'ferramentas/calibra/banco.json'), 'utf8')), ruins: string[] = [];
    for (const d of Object.keys(bk).filter(k => /^(inalla|vivi|wilhelt|kaalia|pantlaza|isshin)/.test(k)))
      for (const s of trocas.montarTrocas(analisar(bk[d].lista))) if (['Voidmage Apprentice', "Teferi's Response", 'Glimmer Lens'].includes(s.inn)) ruins.push(`${d}: ${s.out} → ${s.inn}`);
    expect(ruins).toEqual([]);
  }, 120000);
});

describe('X, reforço e exílio que volta contam o que custam de verdade (18/12)', () => {
  const nota = async (deck: string, n: string) => {
    const bn = JSON.parse(fs.readFileSync(path.join(RAIZ, 'ferramentas/calibra/banco.json'), 'utf8'));
    const { efetividade } = await import('./efeitos');
    return efetividade(analisar(bn[deck].lista), cartas.C(n) || cartas.DB[n]).v;
  };
  it('X não é de graça: Illuminate não é compra boa, Blaze vale menos que Swords', async () => {
    const d = 'omnath-locus-of-creation/landfall';
    expect((await nota(d, 'Illuminate')).draw).toBeLessThan((await nota(d, 'Rhystic Study')).draw);
    expect((await nota(d, 'Blaze')).removal).toBeLessThan((await nota(d, 'Swords to Plowshares')).removal - 0.4);
  });
  it('três oponentes por rodada: Rhystic Study e Smothering Tithe são boas e não saem', async () => {
    const bn = JSON.parse(fs.readFileSync(path.join(RAIZ, 'ferramentas/calibra/banco.json'), 'utf8')), d = 'the-ur-dragon/dragons';
    expect((await nota(d, 'Smothering Tithe')).ramp).toBeGreaterThan(0.6); expect((await nota(d, 'Rhystic Study')).draw).toBeGreaterThan(1);
    expect(trocas.montarTrocas(analisar(bn[d].lista)).map((s: any) => s.out)).not.toContain('Smothering Tithe');
  });
  it('Phelia e Flickerwisp devolvem a carta no fim do turno: não são remoção', async () => {
    const d = 'voja-jaws-of-the-conclave/elves';
    for (const n of ['Phelia, Exuberant Shepherd', 'Flickerwisp']) expect((await nota(d, n)).removal).toBeUndefined();
    expect((await nota(d, 'Path to Exile')).removal).toBeGreaterThan(1.2);
  });
});
