// "✎ Ajustar a mesa" (plano mesa-amigos item 2): o ajuste vai como resposta {aj, txt} na lista de escolhas; o motor aplica,
// o registro ganha a linha "Ajuste manual de Você: …", a prioridade volta, e refazer do zero com a mesma lista dá o mesmo.
import { it, expect } from 'vitest';
import { novaSessao } from './arena';
import { monta } from './modelo';
import { textoEscolha } from './escolhas';

const LINHAS: Record<string, any[]> = {
  'Grizzly Bears': ['Grizzly Bears', '{1}{G}', 2, 'Creature — Bear', '2', '2', '', 'G', 1],
  'Forest': ['Forest', '', 0, 'Basic Land — Forest', '', '', '({T}: Add {G}.)', 'G', 0],
  'Craterhoof Behemoth': ['Craterhoof Behemoth', '{5}{G}{G}{G}', 8, 'Legendary Creature — Beast', '5', '5', 'Haste', 'G', 30],
};
const deck = (nome: string) => { const D = monta([{ q: 1, nome: 'Craterhoof Behemoth', set: '', num: '', cmd: true }, { q: 30, nome: 'Grizzly Bears', set: '', num: '', cmd: false },
  { q: 30, nome: 'Forest', set: '', num: '', cmd: false }], (n: string) => LINHAS[n] || null);
  return { M: D.M, base: D.base, cmd: D.cmd, nome, cand: D.cand, vazio: D.vazio, extras: [] }; };
const Ds = [deck('Você'), deck('Oponente')];
const sessao = (esc: any[]) => novaSessao(Ds, 11, { log: true, T: 6, vida: 20, nomes: ['Você', 'Oponente'], humano: { k: 0, esc, espera: true } });
const pergunta = (S: any) => { try { S.rodar(); return null; } catch (x: any) { if (!x.raioxPergunta) throw x; return x.raioxPergunta; } };
const padrao = (q: any) => q.tipo === 'mulligan' ? 0 : q.tipo === 'ataque' ? { alvo: q.alvos[0].v, at: [] } : q.tipo === 'lanca' ? -1 : q.tipo === 'pagar' ? 'auto' : q.ops && q.ops[0] ? q.ops[0].v : 0;

it('ajuste de vida e mão → cemitério: registro, prioridade de volta e refazer igual', () => {
  const esc: any[] = []; const S = sessao(esc); let q: any = pergunta(S);
  for (let i = 0; i < 200 && q && !(q.tipo === 'lanca' && q.da === 0 && q.passo === 'principal1' && q.mao.length); i++) { esc.push(padrao(q)); S.continua(esc.slice(), q.nq); q = pergunta(S); }
  expect(q && q.tipo).toBe('lanca');
  const mao0 = q.mao.length, carta = q.mao[0].v;
  const r1 = { aj: { q: 'vida', j: 1, v: 15 }, txt: 'vida de Oponente: 20 → 15' };
  expect(textoEscolha(q, r1)).toMatch(/Ajuste manual → vida de Oponente/);
  esc.push(r1); S.continua(esc.slice(), q.nq); q = pergunta(S);
  expect(q.tipo).toBe('lanca');
  expect(q.quadro.j[1].vida).toBe(15);
  expect(q.log.some((l: any) => l.txt === 'Ajuste manual de Você: vida de Oponente: 20 → 15' && l.tp === 'ajuste')).toBe(true);
  esc.push({ aj: { q: 'mover', c: { k: 0, z: 'mao', i: carta }, para: 'cemiterio' }, txt: '' }); S.continua(esc.slice(), q.nq); q = pergunta(S);
  expect(q.tipo).toBe('lanca');
  expect(q.quadro.j[0].mao.length).toBe(mao0 - 1);
  expect(q.quadro.j[0].gyL).toContain(carta);
  // carta que já não está lá: o ajuste não vale e a partida segue
  esc.push({ aj: { q: 'virar', c: { id: 99999 } } }); S.continua(esc.slice(), q.nq); q = pergunta(S);
  expect(q.tipo).toBe('lanca');
  // refazer do zero (desfazer, recarregar, X1): mesma lista, mesma mesa
  const q2: any = pergunta(sessao(esc.slice()));
  expect(q2.quadro.j[1].vida).toBe(15);
  expect(q2.quadro.j[0].gyL).toEqual(q.quadro.j[0].gyL);
  expect(q2.n).toBe(q.n);
}, 120000);
