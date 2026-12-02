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
