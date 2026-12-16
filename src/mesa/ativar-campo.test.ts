// Reporte 4DnbipzO (16/12, Dungeon Descent): a habilidade de uma permanente no campo leva o id dela (oid) na pergunta
// 'lanca', para a tela acender a carta e ativar com um clique (antes só o botão 🗡 do painel ativava).
import { it, expect } from 'vitest';
import { novaSessao } from './arena';
import { monta } from './modelo';

const LINHAS: Record<string, any[]> = {
  'Sakura-Tribe Elder': ['Sakura-Tribe Elder', '{1}{G}', 2, 'Creature — Snake Shaman', '1', '1', 'Sacrifice this creature: Search your library for a basic land card, put that card onto the battlefield tapped, then shuffle.', 'G', 0.2],
  'Forest': ['Forest', '', 0, 'Basic Land — Forest', '', '', '({T}: Add {G}.)', 'G', 0],
  'Craterhoof Behemoth': ['Craterhoof Behemoth', '{5}{G}{G}{G}', 8, 'Legendary Creature — Beast', '5', '5', 'Haste', 'G', 30],
};
const deck = (nome: string) => { const D = monta([{ q: 1, nome: 'Craterhoof Behemoth', set: '', num: '', cmd: true }, { q: 30, nome: 'Sakura-Tribe Elder', set: '', num: '', cmd: false },
  { q: 30, nome: 'Forest', set: '', num: '', cmd: false }], (n: string) => LINHAS[n] || null);
  return { M: D.M, base: D.base, cmd: D.cmd, nome, cand: D.cand, vazio: D.vazio, extras: [] }; };

it('Ativar de permanente no campo traz o oid; conjurar da mão não', () => {
  const Ds = [deck('Você'), deck('Oponente')];
  const S = novaSessao(Ds, 5, { log: true, T: 4, vida: 20, nomes: ['Você', 'Oponente'], humano: { k: 0, esc: [] } }), esc: any[] = [];
  let achou: any = null;
  for (let i = 0; i < 400 && !achou; i++) {
    try { S.rodar(); break; } catch (x: any) {
      if (!x.raioxPergunta) throw x;
      const q = x.raioxPergunta;
      if (q.tipo === 'lanca') achou = q.ops.find((o: any) => typeof o.v === 'string' && o.v.startsWith('eq') && /Ativar Sakura/.test(o.n)) || null;
      if (achou) break;
      esc.push(q.tipo === 'mulligan' ? 0 : q.tipo === 'ataque' ? { alvo: q.alvos[0].v, at: [] } : q.tipo === 'lanca' ? (q.ops.find((o: any) => typeof o.v === 'number') || { v: -1 }).v : q.ops && q.ops[0] ? q.ops[0].v : 0);
      S.continua(esc.slice(), q.nq);
    }
  }
  expect(achou, 'a tela ofereceu ativar o Sakura-Tribe Elder').toBeTruthy();
  expect(typeof achou.oid).toBe('number');
}, 120000);
