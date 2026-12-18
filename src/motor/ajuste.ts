// src/motor/ajuste.ts — corrigir a mesa à mão (plano mesa-amigos item 2, "Untap"). Quando uma carta joga só em parte, os
// jogadores combinam e corrigem: vida, veneno, marcador, virar/desvirar e mover a carta de zona. Não é efeito de jogo:
// nada substitui (Doubling Season não dobra, o comandante não pergunta zona de comando) e nada dispara (Blood Artist
// fica quieto). Depois rodam as ações de estado (704: vida 0 perde) e a prioridade volta para quem ajustou.
// Só com a prioridade aberta de quem ajusta (pergunta 'acao' sem processo no meio): na Mesa a resposta vai na lista de
// escolhas ({aj, txt}), então desfazer, recarregar e X1 refazem igual.
import { M, type Estado, type Obj } from './nucleo';

/** o que muda: q = vida/veneno (j, v = valor novo), marc (id, m = tipo, d = ±N), virar (id), mover (id, para) */
export type Ajuste =
  | { q: 'vida' | 'veneno'; j: number; v: number }
  | { q: 'marc'; id: number; m: string; d: number }
  | { q: 'virar'; id: number }
  | { q: 'mover'; id: number; para: 'mao' | 'cemiterio' | 'exilio' | 'topo' | 'fundo' | 'campo' };

const ZONA_PT: Record<string, string> = { mao: 'mão', cemiterio: 'cemitério', exilio: 'exílio', topo: 'topo do grimório', fundo: 'fundo do grimório',
  campo: 'campo', grimorio: 'grimório', comando: 'zona de comando' };
export const MOVER_PARA = ['mao', 'cemiterio', 'exilio', 'topo', 'fundo', 'campo'] as const;

/** pode ajustar agora: a pergunta aberta é a prioridade de j, sem conjurar/ativar pela metade */
export function podeAjustar(e: Estado, j: number): boolean {
  const p = e.perg;
  return !!p && p.tipo === 'acao' && p.j === j && !p.proc && !e.fim;
}

function objeto(e: Estado, id: number): Obj {
  const o = e.objs[id];
  const naMesa = !!o && !o.hab && ['campo', 'mao', 'cemiterio', 'exilio', 'grimorio', 'comando'].includes(o.zona);
  if (!naMesa) throw new Error('ajuste: objeto fora da mesa (' + id + ')');
  return o;
}

/** aplica sem substituição nem gatilho; devolve o texto do registro ("vida de Baylen: 20 → 15") */
function aplicar(e: Estado, aj: Ajuste): string {
  if (aj.q === 'vida' || aj.q === 'veneno') {
    const J = e.jogs[aj.j]; if (!J || J.saiu) throw new Error('ajuste: jogador fora da partida');
    const v = Math.max(aj.q === 'veneno' ? 0 : -999, Math.min(999, Math.round(+aj.v || 0)));
    const antes = aj.q === 'vida' ? J.vida : (J.veneno || 0);
    if (aj.q === 'vida') J.vida = v;   // porta-ok: ajuste manual da mesa (não é perder/ganhar vida: sem gatilho, 119.3 não vale)
    else J.veneno = v;   // porta-ok: ajuste manual da mesa
    return `${aj.q === 'vida' ? 'vida' : 'veneno'} de ${J.nome}: ${antes} → ${v}`;
  }
  const o = objeto(e, (aj as { id: number }).id);
  if (aj.q === 'marc') {
    const antes = o.marc[aj.m] || 0, v = Math.max(0, antes + Math.round(+aj.d || 0));
    if (v) o.marc[aj.m] = v;   // porta-ok: ajuste manual (Doubling Season não dobra)
    else delete o.marc[aj.m];
    const cri = o.zona === 'campo' && M.temTipo(e, o, 'Creature');
    return `${o.n}: marcador ${aj.m} ${antes} → ${v}` + (cri ? ` (${M.poder(e, o)}/${M.resistencia(e, o)})` : '');
  }
  if (aj.q === 'virar') {
    if (o.zona !== 'campo') throw new Error('ajuste: só vira permanente no campo');
    o.virada = !o.virada;   // sem o evento vira/desvira (nada dispara)
    return `${o.n} ${o.virada ? 'virada' : 'desvirada'}`;
  }
  if (aj.q === 'mover') {
    if (!(MOVER_PARA as readonly string[]).includes(aj.para)) throw new Error('ajuste: zona desconhecida ' + aj.para);
    const de = o.zona, zona = aj.para === 'topo' || aj.para === 'fundo' ? 'grimorio' : aj.para;
    // comandante: fica onde a pessoa mandou (sem a pergunta da zona de comando, 903.9b)
    const ask = (_j: number, tipo: string, ops: any[]) => (tipo === 'cmdMao' ? ops.find(x => x.a === 'irPara') || ops[0] : ops[0]);
    M.mover(e, o.id, zona, { topo: aj.para !== 'fundo', ask });
    return `${o.n}: ${ZONA_PT[de] || de} → ${ZONA_PT[aj.para]}`;
  }
  throw new Error('ajuste desconhecido');
}

/** M.ajustar(e, j, aj): j = quem ajusta (com a prioridade). Aplica, registra, roda as ações de estado e devolve a prioridade */
M.ajustar = (e: Estado, j: number, aj: Ajuste) => {
  if (!podeAjustar(e, j)) throw new Error('ajuste manual só com a sua prioridade aberta');
  const pend0 = e.pend ? e.pend.length : 0;
  M.loteMesmo(e, false);
  const txt = aplicar(e, aj);
  if (e.pend) e.pend.length = pend0;   // nenhum gatilho do ajuste (entrar, morrer, marcador)
  e.lote = [];
  M.log(e, e.jogs[j].nome, 'ajuste manual:', txt);
  e.perg = null;
  const P = e.turno.prio; if (P) { P.j = j; P.n = 0; }   // a prioridade volta para quem ajustou
  M.avancar(e);
  return txt;
};
