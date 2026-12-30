// src/motor/ia/manaesc.ts — a IA usa a mana com escolha no custo (CR 605.3a: Skirk Prospector, altares, Phyrexian Tower)
// quando falta mana para uma jogada boa. O motor já oferece a opção 'manaEsc'; a IA olhava um passo à frente, via só a ficha
// a menos e a mana solta na reserva, e passava (pedido do FARSEER, 10/12: Krenko com Skirk Prospector).
// Regra: no seu turno, fase principal e pilha vazia, se com a mana de 1 a MAX_SAC ativações sobra para conjurar uma mágica
// (não terreno) de valor de mana ≥ 2 que hoje não dá, ativa uma vez. A próxima pergunta repete a conta até a mágica caber.
// O que sai é o que o básico escolhe no custo (ficha primeiro, depois o de menor valor de mana); aqui só se garante que há
// o que sacrificar que não seja o comandante nem a criatura que vale mais que a mágica.
import { M, type Estado, type Pergunta, type Obj, type Mana } from '../nucleo';
import { pacotesEsc } from '../pilha/manaesc';
import { clonarLeve } from './montecarlo';

/** quantas ativações a IA soma de uma vez para ver se a mágica cabe */
const MAX_SAC = 3;
/** a mágica que vale o sacrifício custa pelo menos isto */
const VM_MAGICA = 2;

type Agente = (e: Estado, p: Pergunta) => number;

/** o que pode ser sacrificado pelo custo: do jogador, bate o filtro, não é o comandante e vale pouco (ficha ou valor de mana ≤ 2) */
function forragem(e: Estado, j: number, o: Obj, k: number): number {
  const a = M.atvDe(e, o)[k], sac = a && a.custo && a.custo.sacrificar;
  if (!sac && !a.custo.descartar) return MAX_SAC;   // sem sacrifício (tirar marcador, exilar da mão): o limite é o MAX_SAC
  if (sac === 'este') return 1;
  if (a.custo.descartar) return Math.min(MAX_SAC, Math.floor((e.jogs[j].zonas.mao.length - 1) / a.custo.descartar));   // a mágica fica na mão
  return e.campo.map(id => e.objs[id]).filter(x => x.ctrl === j && !x.cmd && M.bate(e, x, { ...(sac.f || {}), zona: 'campo' }, { voce: j })
    && (x.ficha || (M.dadoDe(e, x).vm || 0) <= 2)).length;
}

/** índice da opção 'manaEsc' que abre uma mágica boa, ou -1 */
export function manaEscParaJogada(e: Estado, p: Pergunta, basico: Agente): number {
  if (p.tipo !== 'acao' || e.turno.ativo !== p.j || e.pilha.length || !/^principal/.test(e.turno.passo)) return -1;
  const esc = p.ops.map((op: any, i: number) => ({ op, i })).filter(({ op }) => op.a === 'manaEsc' && op.jog === undefined);
  // (op.jog: dar a mana a outro jogador, Victory Chimes, não abre jogada sua)
  if (!esc.length) return -1;
  const jaDa = new Set(p.ops.filter((op: any) => op.a === 'conjurar').map((op: any) => op.id));
  for (const { op, i } of esc) {
    const o = e.objs[op.id], a = M.atvDe(e, o)[op.k];
    if (a.custo && a.custo.sacrificar === 'este' && !o.ficha && (M.dadoDe(e, o).vm || 0) > 2) continue;   // não queima peça cara por 1 mana
    const pac: Mana | undefined = pacotesEsc(e, o, a)[op.escolha || 0];
    if (!pac) continue;
    const vezes = Math.min(MAX_SAC, forragem(e, p.j, o, op.k));
    for (let n = 1; n <= vezes; n++) {
      const c = clonarLeve(e), R = c.jogs[p.j].reserva as any;
      for (const cor in pac) R[cor] += (pac as any)[cor] * n;
      const ops = M.opcoesPrioridade(c, p.j);
      const novas = ops.map((x: any, k: number) => ({ x, k })).filter(({ x }) => x.a === 'conjurar' && !jaDa.has(x.id)
        && !M.temTipo(c, c.objs[x.id], 'Land') && (M.dadoDe(c, c.objs[x.id]).vm || 0) >= VM_MAGICA);
      if (!novas.length) continue;
      const kb = basico(c, { ...p, ops });   // o básico, com a mana a mais, conjura uma delas?
      if (novas.some(({ k }) => k === kb)) return i;
      break;   // com mais mana o básico também não quer: não sacrifica
    }
  }
  return -1;
}
