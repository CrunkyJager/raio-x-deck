// src/motor/mana-reducao.ts — redução de custo com prazo (CR 601.2f + 611.2a): a estática reduzCusto dada por um
// efeitoTemporario ("until your next turn, instant, sorcery, and planeswalker spells that player casts cost {2} less",
// Will Kenrith −2). O 'voce' do filtro é quem recebeu o efeito (t.ctrl: o jogador alvo); o resto é igual ao do campo (mana.ts).
import { M, type Estado, type Estatica, type Obj, type Reducoes } from './nucleo';

M.reducoesTemp = (e: Estado, j: number, o: Obj, r: Reducoes) => {
  for (const t of e.efTemp || []) for (const s of (t.est || []) as Estatica[]) {
    if (s.modo !== 'reduzCusto' || s.acao || !M.estReduzOk(s) || typeof s.afeta !== 'object' || j !== t.ctrl) continue;
    const { zona, ctrl, ...f } = s.afeta, ctx = { voce: t.ctrl, este: t.este ? t.este.id : -1 };
    if ((zona && zona !== 'pilha') || (ctrl && ctrl !== 'voce' && ctrl !== 'qualquer') || !M.bate(e, o, f, ctx)) continue;
    if (s.custo) r.p.push(...s.custo.p); else r.g += Math.max(0, M.qtdEst(e, s.qtd, ctx));
  }
};

// acao: o custo de uma ação especial (116.2): "plotting cards from your hand costs {2} less" (Doc Aurlock: 'tramar', 702.170),
// "unlock costs you pay cost {1} less" (Inquisitive Glimmer: 'destrancar', 709.5e). Não é conjurar: as reduções de mágica não
// valem aqui (601.2f fala de conjurar), e esta não vale em mágica. afeta filtra a carta (ctrl 'voce': quem faz a ação).
M.custoAcao = (e: Estado, j: number, o: Obj, acao: string, c: any) => {
  let g = 0;
  for (const id of M.indiceCampo(e).est) { const F = e.objs[id];
    for (const s of (M.dadoDe(e, F).est || []) as Estatica[]) {
      if (s.modo !== 'reduzCusto' || s.acao !== acao || !M.estReduzOk(s) || typeof s.afeta !== 'object') continue;
      const { zona, ctrl, ...f } = s.afeta, ctx = { voce: F.ctrl, este: F.id };
      if ((ctrl && ctrl !== 'qualquer' && (ctrl === 'voce') !== (j === F.ctrl)) || (s.de && o.zona !== s.de) || !M.bate(e, o, f, ctx)) continue;
      g += Math.max(0, M.qtdEst(e, s.qtd, ctx));
    } }
  return g && c.g ? { ...c, g: Math.max(0, c.g - g) } : c;
};

// soHab: a redução deHabil só vale para habilidades de uma palavra-chave (602.1 + 601.2f): "ninjutsu abilities you activate cost
// {1} less to activate" (Silver-Fur Master: 'ninjutsu', 702.49), "equip abilities you activate cost {1} less" ('equipar', 702.6;
// o soEquipar antigo é o mesmo). A habilidade vem marcada pela palavra-chave que a gerou (_ninjutsu, _equipar).
const SO_HAB = ['equipar', 'ninjutsu'];
// semMana: "abilities you activate that aren't mana abilities" (Zirda, the Dawnwaker; 605.1a): a de mana fica com o custo cheio
M.soHabOk = (s: Estatica) => (s.soHab === undefined || (SO_HAB.includes(s.soHab) && s.deHabil === true))
  && (s.semMana === undefined || (s.semMana === true && s.deHabil === true));
M.ehHabDe = (s: Estatica, hab?: any) => !(s.semMana && hab?.deMana) && (!s.soEquipar || !!(hab && hab._equipar)) && (!s.soHab || !!(hab && hab['_' + s.soHab]));
