// T09: análise da partida. Pedaço 1: o registro das decisões do humano e o relógio comum (src/mesa/rodada.ts).
// Mesa pequena (2 jogadores, 5 rodadas) com decks verdes simples, para caber no Vitest.
import { describe, it, expect } from 'vitest';
import { novaSessao } from './arena';
import { monta } from './modelo';
import { M } from '../motor/index';
import { jogarAteOFim } from './rodada';

const LINHAS: Record<string, any[]> = {
  'Llanowar Elves': ['Llanowar Elves', '{G}', 1, 'Creature — Elf Druid', '1', '1', '{T}: Add {G}.', 'G', 0.2],
  'Grizzly Bears': ['Grizzly Bears', '{1}{G}', 2, 'Creature — Bear', '2', '2', '', 'G', 0.1],
  'Forest': ['Forest', '', 0, 'Basic Land — Forest', '', '', '({T}: Add {G}.)', 'G', 0],
  'Craterhoof Behemoth': ['Craterhoof Behemoth', '{5}{G}{G}{G}', 8, 'Legendary Creature — Beast', '5', '5', 'Haste', 'G', 30],
};
const achar = (n: string) => LINHAS[n] || null;
export const deckVerde = (nome: string) => { const D = monta([{ q: 1, nome: 'Craterhoof Behemoth', set: '', num: '', cmd: true }, { q: 10, nome: 'Llanowar Elves', set: '', num: '', cmd: false },
  { q: 15, nome: 'Grizzly Bears', set: '', num: '', cmd: false }, { q: 20, nome: 'Forest', set: '', num: '', cmd: false }], achar);
  return { M: D.M, base: D.base, cmd: D.cmd, nome, cand: D.cand, vazio: D.vazio, extras: [] }; };

const CFG = { log: true, T: 5, vida: 20, nomes: ['Você', 'Oponente'] };
/** o humano responde sempre a 2ª opção que a tela oferece (a 1ª quando só há uma); ataca com tudo */
function resposta(q: any) {
  if (q.tipo === 'mulligan') return 0;
  if (q.tipo === 'ataque') return { alvo: q.alvos[0].v, at: q.ops.map((o: any) => o.v) };
  if (q.tipo === 'lanca') return q.ops[1] ? q.ops[1].v : q.ops[0] ? q.ops[0].v : -1;
  return q.ops && q.ops[0] ? q.ops[0].v : 0;
}
/** joga a partida inteira respondendo pela tela; devolve o fim e a lista de respostas */
export function jogaHumano(Ds: any[], seed: number, cfg: any = CFG) {
  const S = novaSessao(Ds, seed, { ...cfg, humano: { k: 0, esc: [] } }), esc: any[] = [];
  for (let i = 0; i < 2000; i++) {
    try { return { fim: S.rodar() as any, esc }; } catch (x: any) {
      if (!x.raioxPergunta) throw x;
      esc.push(resposta(x.raioxPergunta)); S.continua(esc.slice(), x.raioxPergunta.nq);
    }
  }
  throw new Error('perguntas demais');
}

describe('T09 pedaço 1: registro das decisões', () => {
  const Ds = [deckVerde('Você'), deckVerde('Oponente')];
  it('cada resposta vira uma decisão, na ordem; refazer do zero dá o mesmo registro', () => {
    const { fim, esc } = jogaHumano(Ds, 3);
    expect(esc.length).toBeGreaterThan(3);
    expect(fim.decisoes.map((d: any) => d.n)).toEqual(esc.map((_, i) => i));
    expect(fim.decisoes.map((d: any) => d.r)).toEqual(esc);
    for (const d of fim.decisoes) { expect(d.j).toBe(0); expect(typeof d.tipo).toBe('string'); }
    const de2: any = novaSessao(Ds, 3, { ...CFG, humano: { k: 0, esc } }).rodar();
    expect(de2.decisoes).toEqual(fim.decisoes);
    expect(de2.log).toEqual(fim.log);
  }, 120000);
  it('aoHumano vê o estado antes de cada resposta; o clone joga até o fim sem mexer no original', () => {
    const { esc } = jogaHumano(Ds, 7);
    const vistos: any[] = [];
    const fim: any = novaSessao(Ds, 7, { ...CFG, humano: { k: 0, esc }, aoHumano: (e: any, p: any, k: number, n: number, rel: any) => {
      vistos.push({ n, k, rodada: rel.rodada, tipo: p.tipo });
      if (vistos.length === 2) {
        const c = M.clonar(e), antes = JSON.stringify(e);
        M.responder(c, k);
        const r = jogarAteOFim(c, M.agenteBasico(), 5, { ...rel });
        expect(r.venc).toBeGreaterThanOrEqual(-1);
        expect(JSON.stringify(e)).toBe(antes);
      }
    } }).rodar();
    const ns = vistos.filter(v => v.n >= 0).map(v => v.n);
    expect(ns).toEqual(esc.map((_, i) => i));                       // toda resposta da tela passou pelo gancho, uma vez
    expect(vistos.length).toBeGreaterThanOrEqual(esc.length);        // e as automáticas (n = -1) também
    expect(fim.decisoes.length).toBe(esc.length);
  }, 120000);
});

// ---------- pedaço 2: o núcleo Monte Carlo (src/mesa/analise-partida.ts) ----------
import { capturar, determinizar, analisarDecisao, analisarPartida, opcoesDe } from './analise-partida';
import { rngDe } from './simulada';

const nomesDe = (e: any, ids: number[]) => ids.map(id => e.objs[id].n).sort();
describe('T09 pedaço 2: Monte Carlo', () => {
  const Ds = [deckVerde('Você'), deckVerde('Oponente')];
  const { esc } = jogaHumano(Ds, 5);
  const caps = capturar(Ds, 5, esc, CFG);

  it('capturar: uma decisão por resposta (o ataque da tela conta uma vez), na ordem', () => {
    expect(caps.length).toBeGreaterThan(2);
    expect(caps.length).toBeLessThanOrEqual(esc.length);
    const ns = caps.map(c => c.n);
    expect(ns).toEqual([...ns].sort((a, b) => a - b));
    for (const c of caps) expect(c.e.perg).toBeTruthy();
  }, 120000);

  it('determinizar não vaza: o que eu vejo fica igual; o escondido mantém as contagens e muda de ordem', () => {
    const c = caps[caps.length - 1], antes = JSON.stringify(c.e);
    const d = determinizar(M.clonar(c.e), 0, 12345);
    expect(JSON.stringify(c.e)).toBe(antes);                          // o original não muda
    const eu0 = c.e.jogs[0], eu1 = d.jogs[0];
    expect(eu1.zonas.mao).toEqual(eu0.zonas.mao);                     // a minha mão é a mesma
    expect([...eu1.zonas.grimorio].sort()).toEqual([...eu0.zonas.grimorio].sort());
    for (const z of Object.keys(eu0.zonas)) if (z !== 'grimorio' && z !== 'mao') expect(eu1.zonas[z]).toEqual(eu0.zonas[z]);
    const o0 = c.e.jogs[1], o1 = d.jogs[1];
    expect(o1.zonas.mao.length).toBe(o0.zonas.mao.length);           // contagens iguais
    expect(o1.zonas.grimorio.length).toBe(o0.zonas.grimorio.length);
    expect(nomesDe(d, [...o1.zonas.mao, ...o1.zonas.grimorio])).toEqual(nomesDe(c.e, [...o0.zonas.mao, ...o0.zonas.grimorio]));
    for (const id of o1.zonas.mao) expect(d.objs[id].zona).toBe('mao');
    for (const id of o1.zonas.grimorio) expect(d.objs[id].zona).toBe('grimorio');
    // sementes diferentes sorteiam ordens diferentes (não é a ordem real)
    const d2 = determinizar(M.clonar(c.e), 0, 999);
    expect([...d2.jogs[1].zonas.mao, ...d2.jogs[1].zonas.grimorio]).not.toEqual([...o1.zonas.mao, ...o1.zonas.grimorio]);
  }, 120000);

  it('opções: a do humano vem primeiro, a da IA marcada, sem repetir a mesma ação', () => {
    for (const c of caps) {
      const ops = opcoesDe(c, 0, 4);
      expect(ops[0].humano).toBe(true);
      expect(ops.length).toBeLessThanOrEqual(4);
      expect(ops.filter(o => o.ia).length).toBeLessThanOrEqual(1);
      expect(new Set(ops.map(o => o.rotulo + '|' + o.k)).size).toBe(ops.length);
    }
  }, 120000);

  it('opções: no seu turno, "Passar" é passar o turno (a IA não faz mais nada por você até o turno acabar)', () => {
    const c = caps.find(x => x.tipo !== 'ataque' && x.e.turno.ativo === 0 && x.e.perg.ops.some((o: any) => o.a === 'passar'))!;
    expect(c).toBeTruthy();
    const pass = opcoesDe(c, 0, 9).find(o => o.k === c.e.perg.ops.findIndex((o2: any) => o2.a === 'passar'))!;
    expect(pass.rotulo).toBe('Passar o turno');
    const pol = pass.pol!(), p = c.e.perg;
    expect(p.ops[pol(c.e, p)!].a).toBe('passar');                                        // mesma pergunta: passa
    expect(pol({ ...c.e, turno: { ...c.e.turno, n: c.e.turno.n + 1 } }, p)).toBeUndefined(); // turno seguinte: volta a ser a IA
  }, 120000);

  it('analisarDecisao: mesma semente, mesmo resultado; as contas de cada opção fecham', () => {
    const c = caps.find(x => x.tipo !== 'ataque')!;
    const d = analisarDecisao(c, CFG, { N: 3, maxOps: 2 }, rngDe(42));
    const r = analisarDecisao({ ...c }, CFG, { N: 3, maxOps: 2 }, rngDe(42));
    expect(r).toEqual(d);                                              // mesma semente, mesmo resultado
    for (const o of d.ops) { expect(o.n).toBe(3); expect(o.vencDe.reduce((a, b) => a + b, 0)).toBe(3); expect(o.pct).toBe(o.vitorias / 3); expect(o.nota).toBeGreaterThanOrEqual(0); expect(o.nota).toBeLessThanOrEqual(1); }
  }, 120000);

  it('analisarPartida é determinística pela semente e avisa o progresso', () => {
    const prog: number[] = [];
    const a = analisarPartida(Ds, 5, esc, CFG, { N: 2, maxOps: 2, prog: (f) => prog.push(f) });
    const b = analisarPartida(Ds, 5, esc, CFG, { N: 2, maxOps: 2 });
    expect(a).toEqual(b);
    expect(a.length).toBe(caps.length);
    expect(prog).toEqual(caps.map((_, i) => i + 1));
  }, 240000);
});

// ---------- pedaço 3: classificação ----------
import { classificar, classeDaPerda, LIMIARES, rotuloAtaque } from './analise-partida';
const op = (rotulo: string, vit: number, extra: any = {}) => ({ rotulo, humano: false, ia: false, n: 20, nota: vit / 20, vitorias: vit, pct: vit / 20, vidaMedia: 10, rodadaMedia: 8, vencDe: [], ...extra });
const dec = (ops: any[]) => ({ n: 0, t: 1, tipo: 'prioridade', ops });
describe('T09 pedaço 3: classificação', () => {
  it('limiares: melhor / boa / imprecisão / erro / grave', () => {
    expect(classeDaPerda(0)).toBe('melhor');
    expect(classeDaPerda(LIMIARES.boa - 0.1)).toBe('boa');
    expect(classeDaPerda(LIMIARES.boa)).toBe('imprecisao');
    expect(classeDaPerda(LIMIARES.imprecisao)).toBe('erro');
    expect(classeDaPerda(LIMIARES.erro)).toBe('erro');
    expect(classeDaPerda(LIMIARES.erro + 0.1)).toBe('grave');
  });
  it('a sua foi a melhor', () => {
    const v = classificar(dec([op('Passar', 9, { humano: true }), op('Conjurar Bear', 5, { ia: true })]));
    expect(v.classe).toBe('melhor'); expect(v.perda).toBe(0);
    expect(v.motivo).toBe('Você jogou "Passar" (nota 45), a melhor jogada (20 simulações). A IA jogaria "Conjurar Bear" (nota 25).');
  });
  it('erro grave: diz o que você jogou, a melhor e o que a IA jogaria', () => {
    const v = classificar(dec([op('Passar', 2, { humano: true }), op('Conjurar Bear', 8), op('Baixar Forest', 4, { ia: true })]));
    expect(v.classe).toBe('grave'); expect(v.perda).toBe(30); expect(v.melhor.rotulo).toBe('Conjurar Bear');
    expect(v.motivo).toBe('Você jogou "Passar" (nota 10). Melhor: "Conjurar Bear" (nota 40, +30 pontos). A IA jogaria "Baixar Forest" (nota 20).');
  });
  it('imprecisão quando a melhor é a da IA', () => {
    const v = classificar(dec([op('Passar', 10, { humano: true }), op('Conjurar Bear', 11, { ia: true })]));
    expect(v.classe).toBe('imprecisao'); expect(v.motivo).toContain('É o que a IA jogaria.');
  });
  it('inconclusivo: só uma opção, ou empate dentro do ruído; perder em todas não é inconclusivo', () => {
    expect(classificar(dec([op('Passar', 20, { humano: true })])).classe).toBe('inconclusivo');
    const igual = classificar(dec([op('Passar', 0, { humano: true }), op('Conjurar Bear', 0)]));
    expect(igual.classe).toBe('inconclusivo'); expect(igual.motivo).not.toContain('perdeu em todas');
    const ruido = (r: number) => classificar({ ...dec([op('Passar', 10, { humano: true }), op('Conjurar Bear', 10, { nota: 0.52 })]), ruido: r }).classe;
    expect(ruido(2.5)).toBe('inconclusivo');                         // 2 pontos de diferença, ruído ±2,5
    expect(ruido(1)).toBe('boa');                                    // a mesma diferença, medida com folga
    expect(classificar({ ...dec([op('Passar', 2, { humano: true }), op('Conjurar Bear', 8)]), ruido: 40 }).classe).toBe('grave');   // ruído não esconde erro
  });
  it('rótulo do ataque com os nomes', () => {
    expect(rotuloAtaque([{ quem: 'Grizzly Bears', alvo: 'Oponente' }, { quem: 'Llanowar Elves', alvo: 'Oponente' }, null])).toBe('Atacar Oponente com Grizzly Bears e Llanowar Elves');
    expect(rotuloAtaque([null])).toBe('Não atacar');
  });
});

// ---------- pedaço 3b: horizonte curto e nota da posição ----------
import { avaliar, forca } from './analise-partida';
describe('T09 pedaço 3b: nota da posição', () => {
  const Ds = [deckVerde('Você'), deckVerde('Oponente')];
  const { esc } = jogaHumano(Ds, 5);
  const caps = capturar(Ds, 5, esc, CFG);
  const ultimo = () => M.clonar(caps[caps.length - 1].e);

  it('o clone da análise vem sem registro de lances', () => {
    for (const c of caps) { expect(c.e.log).toEqual([]); expect(c.e.cfg.log).toBe(false); }
  }, 120000);

  it('avaliar: fim de jogo vale 0 ou 1; posição igual 0,5; mais vida, mais nota; dano de comandante tira', () => {
    const e = ultimo();
    expect(avaliar({ ...e, fim: { vencedor: 0 } }, 0)).toBe(1);
    expect(avaliar({ ...e, fim: { vencedor: 1 } }, 0)).toBe(0);
    const morto = ultimo(); morto.jogs[0].saiu = true; expect(avaliar(morto, 0)).toBe(0);
    const so = ultimo(); so.jogs[1].saiu = true; expect(avaliar(so, 0)).toBe(1);
    const igual = ultimo(); igual.campo = []; igual.jogs[0].zonas.mao = []; igual.jogs[1].zonas.mao = []; igual.jogs[0].vida = igual.jogs[1].vida = 20;
    expect(avaliar(igual, 0)).toBeCloseTo(0.5, 9);
    const n0 = avaliar(e, 0), mais = ultimo(); mais.jogs[0].vida += 10;
    expect(avaliar(mais, 0)).toBeGreaterThan(n0);
    const cmd = ultimo(); cmd.jogs[0].danoCmd = { 999: 10 };
    expect(forca(cmd, 0)).toBeLessThan(forca(e, 0));
    expect(n0).toBeGreaterThan(0); expect(n0).toBeLessThan(1);
  }, 120000);

  it('horizonte: depois da opção joga só H rodadas', () => {
    const c = caps.find(x => x.tipo !== 'ataque')!;
    const d = analisarDecisao(c, { ...CFG, T: 50 }, { N: 2, maxOps: 2, H: 1 }, rngDe(9));
    for (const o of d.ops) expect(o.rodadaMedia).toBeLessThanOrEqual(c.rel.rodada + 2);
  }, 120000);
});

// ---------- pedaço 4: o pedido do Worker ----------
import { analisarParaTela } from './analise-partida';
describe('T09 pedaço 4: analisar no Worker', () => {
  it('mesma mensagem do jogar; progresso só sobe e chega a 1; veredito em cada decisão', () => {
    const Ds = [deckVerde('Você'), deckVerde('Oponente')];
    const { esc } = jogaHumano(Ds, 5);
    const msg = { Dv: Ds[0], Ops: [Ds[1]], seed: 5, T: CFG.T, vida: CFG.vida, nomes: CFG.nomes, esc, N: 2, H: 1, maxOps: 2 };
    const prog: any[] = [];
    const r = analisarParaTela(JSON.parse(JSON.stringify(msg)), (f, p, d) => prog.push(d ? [f, p, d] : [f, p]));
    expect(prog[0]).toEqual(['refazer', 0]);
    const ps = prog.filter(x => x[0] === 'analise').map(x => x[1]);
    expect(ps).toEqual([...ps].sort((a, b) => a - b));
    expect(ps[ps.length - 1]).toBeCloseTo(1, 9);
    const saidas = prog.filter((x: any) => x[2]).map((x: any) => x[2]);
    expect(saidas).toEqual(r.decisoes);                              // cada decisão sai assim que fica pronta
    expect(r.decisoes.length).toBe(capturar(Ds, 5, esc, { ...CFG, eu: 0 }).length);
    for (const d of r.decisoes) { expect(d.ops[d.melhor]).toBeTruthy(); expect(typeof d.motivo).toBe('string'); }
    expect(JSON.parse(JSON.stringify(r))).toEqual(r);                 // passa pelo postMessage sem perder nada
    expect(analisarParaTela(JSON.parse(JSON.stringify(msg))).decisoes).toEqual(r.decisoes);
  }, 240000);
  it('N adaptativo para entre Nmin e N; H=1 no fim da partida', () => {
    const Ds = [deckVerde('Você'), deckVerde('Oponente')];
    const { esc } = jogaHumano(Ds, 5);
    const caps = capturar(Ds, 5, esc, { ...CFG, eu: 0 });
    const c = caps.find(x => opcoesDe(x, 0, 3).length >= 2)!;
    const d = analisarDecisao(c, CFG, { N: 12, Nmin: 4, maxOps: 3 }, rngDe(9));
    expect(d.ops[0].n).toBeGreaterThanOrEqual(4); expect(d.ops[0].n).toBeLessThanOrEqual(12);
    expect(new Set(d.ops.map(o => o.n)).size).toBe(1);
    expect(analisarDecisao(c, CFG, { N: 2, H: 2, Hfim: { desde: 0, H: 1 }, maxOps: 2 }, rngDe(9)).H).toBe(1);
    expect(analisarDecisao(c, CFG, { N: 2, H: 2, Hfim: { desde: 99, H: 1 }, maxOps: 2 }, rngDe(9)).H).toBe(2);
  }, 240000);
});
