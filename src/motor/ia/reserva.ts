// src/motor/ia/reserva.ts — ia-combate pedaço 4 (acréscimo do Felipe, 04/12): não gastar toda a mana no próprio turno
// quando vale segurar. O básico gasta tudo na principal (agentes.ts, pergunta 'acao'), então o deck azul nunca guarda a
// mana da contramágica ou da remoção instantânea para o turno dos outros. Regra barata: com a resposta na mão, a mágica
// ou habilidade que deixaria de caber junto com ela só sai se vale mais que a resposta (valorCarta, o valor Raio-X).
// Lido do dado da carta (fx 'anular'; instantânea que destrói/exila), não do texto.
import { M, type Estado, type Pergunta } from '../nucleo';
import { valorCarta } from './valor';

const temOp = (fx: any, ops: string[]): boolean => JSON.stringify(fx || []).match(/"op":"(\w+)"/g)?.some(s => ops.includes(s.slice(6, -1))) || false;

/** a carta da mão é resposta para o turno dos outros: contramágica (anular) ou instantânea que destrói/exila com alvo */
export function ehResposta(e: Estado, id: number): boolean {
  const o = e.objs[id], d = o && M.dadoDe(e, o);
  if (!d || !(d.tipos || []).includes('Instant')) return false;
  return temOp(d.fx, ['anular']) || (!!(d.alvos || []).length && temOp(d.fx, ['destruir', 'exilar']));
}

/** o custo de mana da opção (conjurar ou ativar), ou null quando não gasta mana */
function custoDe(e: Estado, op: any): any {
  const o = e.objs[op.id]; if (!o) return null;
  if (op.a === 'conjurar') return M.custoComImposto(e, o);
  if (op.a === 'ativar') { const a = M.atvDe(e, o)[op.k]; return a && !a.deMana && a.custo?.mana ? a.custo.mana : null; }
  return null;
}

/** ação no próprio turno, pilha vazia, fase principal: se a opção do básico impede pagar a resposta mais valiosa da mão
 *  e vale menos que ela, troca pela opção que ainda deixa a resposta paga (a mais cara) ou por passar. -1 = não mexe */
export function reservarMana(e: Estado, p: Pergunta, kb: number): number {
  if (e.turno.ativo !== p.j || !/^principal/.test(e.turno.passo) || e.pilha.length) return -1;
  const opb: any = p.ops[kb], cb = opb && custoDe(e, opb);
  if (!cb) return -1;
  const resps = e.jogs[p.j].zonas.mao.filter(id => id !== opb.id && ehResposta(e, id))
    .sort((a, b) => valorCarta(e.objs[b].n) - valorCarta(e.objs[a].n));
  if (!resps.length) return -1;
  const r = resps[0], cr = M.custoComImposto(e, e.objs[r]);
  if (!M.planoMana(e, p.j, cr)) return -1;                                  // nem a resposta sozinha cabe: não há o que guardar
  const cabeJunto = (c: any) => !!M.planoMana(e, p.j, M.somaCusto(c, cr));
  if (cabeJunto(cb)) return -1;
  const vb = opb.a === 'conjurar' ? valorCarta(e.objs[opb.id].n) : 0;
  if (vb >= valorCarta(e.objs[r].n)) return -1;                             // a jogada vale mais que a resposta: joga
  let melhor = -1, mv = -1;
  p.ops.forEach((op: any, i: number) => {
    const c = custoDe(e, op); if (!c || op.a !== 'conjurar' || !cabeJunto(c)) return;
    const v = M.dadoDe(e, e.objs[op.id]).vm || 0; if (v > mv) { mv = v; melhor = i; }
  });
  return melhor >= 0 ? melhor : p.ops.findIndex((op: any) => op.a === 'passar');
}
