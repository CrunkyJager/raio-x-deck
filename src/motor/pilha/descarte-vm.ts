// src/motor/pilha/descarte-vm.ts — "Discard a card with mana value X: Counter target spell with mana value X" (Kozilek, the
// Great Distortion). custo.descartarF.vm.igual = {conta:{de:{alvo:N},o:'vm'}}: a carta descartada tem o valor de mana do alvo N.
// O alvo é escolhido antes de pagar (602.2b → 601.2c, 601.2h): só é oferecida a mágica para a qual há carta na mão. Essa conta
// vale só ao ativar (ctx.descPor); ao resolver a carta já saiu da mão e o alvo continua legal (608.2b).
import { M, type Alvo, type AlvoEscolhido, type Ctx, type Custo, type Estado } from '../nucleo';

const alvoDoVm = (c: Custo): number | undefined => {
  const v = c && c.descartarF && (c.descartarF as any).vm, q = v && v.igual;
  return q && q.conta && q.conta.o === 'vm' && q.conta.de ? q.conta.de.alvo : undefined;
};
const comVm = (c: Custo, vm: number | null): Custo => {
  const { vm: _, ...f } = c.descartarF as any; return { ...c, descartarF: vm === null ? f : { ...f, vm: { igual: vm } } };
};
/** o ctx de quem está ativando: M.alvoLegal confere o alvo com o custo */
M.descPorAlvo = (c: Custo) => alvoDoVm(c) === undefined ? {} : { descPor: c };
/** antes de haver alvo: o filtro sem o valor de mana (o alvo legal é que garante a carta) */
M.custoSemAlvo = (c: Custo): Custo => alvoDoVm(c) === undefined ? c : comVm(c, null);
/** com os alvos escolhidos: o valor de mana vira número */
M.custoComAlvo = (e: Estado, c: Custo, alvos: AlvoEscolhido[][]): Custo => {
  const i = alvoDoVm(c); if (i === undefined) return c;
  const o = e.objs[((alvos[i] || [])[0] || {}).o!]; return comVm(c, o ? M.dadoDe(e, o).vm || 0 : -1);
};

const alvoLegal0 = M.alvoLegal;
M.alvoLegal = (e: Estado, a: Alvo, esc: AlvoEscolhido, ctx: Ctx) => {
  if (!alvoLegal0(e, a, esc, ctx)) return false;
  const c = (ctx as any).descPor as Custo | undefined; if (!c) return true;
  const f = { ...M.custoComAlvo(e, c, [[esc]]).descartarF, zona: 'mao' };   // a habilidade só tem o alvo 0
  return e.jogs[ctx.voce].zonas.mao.filter((id: number) => M.bate(e, e.objs[id], f, { voce: ctx.voce })).length >= c.descartar!;
};
