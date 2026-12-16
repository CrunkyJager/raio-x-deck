// Reporte L9VK (16/12, "ainda tem gatilhos acontecendo sozinho"): com o humano que espera (J.espera), o gatilho SEU na
// pilha fora da fase principal (manutenção da Phyrexian Arena) para e pergunta "Deixar resolver"; antes passava sozinho.
import { it, expect } from 'vitest';
import { novaSessao } from './arena';
import { monta } from './modelo';

const LINHAS: Record<string, any[]> = {
  'Phyrexian Arena': ['Phyrexian Arena', '{1}{B}{B}', 3, 'Enchantment', '', '', 'At the beginning of your upkeep, you draw a card and you lose 1 life.', 'B', 1],
  'Swamp': ['Swamp', '', 0, 'Basic Land — Swamp', '', '', '({T}: Add {B}.)', 'B', 0],
  'Craterhoof Behemoth': ['Craterhoof Behemoth', '{5}{G}{G}{G}', 8, 'Legendary Creature — Beast', '5', '5', 'Haste', 'G', 30],
};
const deck = (nome: string) => { const D = monta([{ q: 1, nome: 'Craterhoof Behemoth', set: '', num: '', cmd: true }, { q: 25, nome: 'Phyrexian Arena', set: '', num: '', cmd: false },
  { q: 35, nome: 'Swamp', set: '', num: '', cmd: false }], (n: string) => LINHAS[n] || null);
  return { M: D.M, base: D.base, cmd: D.cmd, nome, cand: D.cand, vazio: D.vazio, extras: [] }; };

it('gatilho seu na manutenção para a Mesa (espera) com "Deixar resolver"', () => {
  const Ds = [deck('Você'), deck('Oponente')];
  const S = novaSessao(Ds, 7, { log: true, T: 6, vida: 20, nomes: ['Você', 'Oponente'], humano: { k: 0, esc: [], espera: true } }), esc: any[] = [];
  let achou: any = null;
  for (let i = 0; i < 600 && !achou; i++) {
    try { S.rodar(); break; } catch (x: any) {
      if (!x.raioxPergunta) throw x;
      const q = x.raioxPergunta;
      if (q.tipo === 'lanca' && q.passo === 'manutencao' && q.da === 0 && q.pl.some((p: any) => p.n === 'Phyrexian Arena' && p.k === 0)) { achou = q; break; }
      esc.push(q.tipo === 'mulligan' ? 0 : q.tipo === 'ataque' ? { alvo: q.alvos[0].v, at: [] } : q.tipo === 'lanca' ? (q.ops.find((o: any) => typeof o.v === 'number') || { v: -1 }).v : q.tipo === 'pagar' ? 'auto' : q.ops && q.ops[0] ? q.ops[0].v : 0);
      S.continua(esc.slice(), q.nq);
    }
  }
  expect(achou, 'parou com o gatilho da Phyrexian Arena na pilha').toBeTruthy();
  expect(achou.pilha).toBeGreaterThan(0);
  // o quadro da tela leva mão, grimório e terrenos de cada jogador (um comentário no meio da linha os apagou em bfe0877e)
  const eu = achou.quadro.j[0];
  expect(Array.isArray(eu.mao)).toBe(true); expect(typeof eu.lib).toBe('number'); expect(typeof eu.terr).toBe('number');
}, 120000);
