// src/motor/mana-reducao.ts — redução de custo com prazo (CR 601.2f + 611.2a): a estática reduzCusto dada por um
// efeitoTemporario ("until your next turn, instant, sorcery, and planeswalker spells that player casts cost {2} less",
// Will Kenrith −2). O 'voce' do filtro é quem recebeu o efeito (t.ctrl: o jogador alvo); o resto é igual ao do campo (mana.ts).
import { M, type Estado, type Estatica, type Obj, type Reducoes } from './nucleo';

M.reducoesTemp = (e: Estado, j: number, o: Obj, r: Reducoes) => {
  for (const t of e.efTemp || []) for (const s of (t.est || []) as Estatica[]) {
    if (s.modo !== 'reduzCusto' || !M.estReduzOk(s) || typeof s.afeta !== 'object' || j !== t.ctrl) continue;
    const { zona, ctrl, ...f } = s.afeta, ctx = { voce: t.ctrl, este: t.este ? t.este.id : -1 };
    if ((zona && zona !== 'pilha') || (ctrl && ctrl !== 'voce' && ctrl !== 'qualquer') || !M.bate(e, o, f, ctx)) continue;
    if (s.custo) r.p.push(...s.custo.p); else r.g += Math.max(0, M.qtdEst(e, s.qtd, ctx));
  }
};
