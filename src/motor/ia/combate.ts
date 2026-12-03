// src/motor/ia/combate.ts — T21: mulligan e combate da IA. Atacar e bloquear usam o mesmo passo à frente da ação
// (politica.ts: cada opção jogada até o fim do turno, que já inclui o dano); o mulligan, que não tem o que jogar à
// frente, olha a mão: terrenos + fontes de mana baratas e o que dá para conjurar nos primeiros turnos.
import { M, type Estado, type Pergunta } from '../nucleo';
import { perfilBanco } from '../../analise/banco';
import { escolherOlhando, type MemoMC } from './politica';
import { logLigado, registrar } from './motivo';

type Agente = (e: Estado, p: Pergunta) => number;
/** opções de combate olhadas por decisão (a do básico, pronto e todos vêm primeiro) */
export const MAX_OPS_COMBATE = 5;

/** as opções de combate que valem um olhar: a do básico, "pronto", "todos" e cada ataque/bloqueio (o de mais poder
 *  primeiro); a mesma criatura no mesmo alvo uma vez só */
function opcoesCombate(e: Estado, p: Pergunta, kb: number): number[] {
  const poder = (i: number) => { const op: any = p.ops[i]; return op.id !== undefined && e.objs[op.id] ? M.poder(e, e.objs[op.id]) : 0; };
  const peso = (i: number) => { const a = (p.ops[i] as any).a; return a === 'pronto' ? 1e4 : a === 'todos' ? 1e3 : poder(i); };
  const chave = (i: number) => { const op: any = p.ops[i]; return [op.a, op.id, op.jog, op.o, op.atk].join(':'); };
  const vistas = new Set([chave(kb)]), r = [kb];
  p.ops.map((_, i) => i).filter(i => i !== kb && ['pronto', 'todos', 'atacar', 'bloquear'].includes((p.ops[i] as any).a))
    .sort((a, b) => peso(b) - peso(a))
    .forEach(i => { const c = chave(i); if (!vistas.has(c)) { vistas.add(c); r.push(i); } });
  return r;
}

/** atacar (508.1) e bloquear (509.1), no 1º passo da declaração: só quando é a IA que declara por ela mesma (no bloqueio de Brutal Hordechief,
 *  quem escolhe é o atacante: fica no básico) */
export function decidirCombate(e: Estado, p: Pergunta, basico: Agente, memo?: MemoMC): number {
  const kb = basico(e, p);
  if (p.tipo === 'bloquear' && (p.ctx?.def ?? p.j) !== p.j) return kb;
  // só o 1º passo da declaração: o passo à frente de cada opção já supôs o básico declarando o resto, então seguir com o
  // básico depois é jogar a linha que ganhou (e decidir a cada passo custava ×5 no tempo)
  if (p.tipo === 'atacar' ? (p.ctx?.declarados || 0) > 0 : (p.ctx?.bl || []).length > 0) return kb;
  const lista = opcoesCombate(e, p, kb).slice(0, MAX_OPS_COMBATE);
  return lista.length < 2 ? kb : escolherOlhando(e, p, basico, kb, lista, memo);
}

/** quanto a carta da mão ajuda a mana nos primeiros turnos: terreno 1; ramp de até 2 de mana ½ (elfo, Sol Ring) */
function manaDaCarta(e: Estado, id: number): number {
  const o = e.objs[id];
  if (M.temTipo(e, o, 'Land')) return 1;
  const P = perfilBanco(o.n);
  return P && !P.falta && P.ramp && (M.dadoDe(e, o).vm || 0) <= 2 ? 0.5 : 0;
}

/** mulligan: devolve a mão com menos de 2 de mana (terreno + ramp barato) ou com 6+ terrenos (como o básico), e a mão
 *  de 2 de mana sem nada para conjurar até o 3º turno. Até 2 mulligans; o 1º é de graça em mesa de mais de 2 (103.5c) */
export function decidirMulligan(e: Estado, p: Pergunta, basico: Agente): number {
  const J = e.jogs[p.j], mao: number[] = J.zonas.mao, kb = basico(e, p);
  const terras = mao.filter(id => M.temTipo(e, e.objs[id], 'Land')).length;
  const mana = mao.reduce((s, id) => s + manaDaCarta(e, id), 0);
  const jogaveis = mao.filter(id => !M.temTipo(e, e.objs[id], 'Land') && (M.dadoDe(e, e.objs[id]).vm || 0) <= 3).length;
  const limite = e.jogs.length > 2 ? 2 : 1;
  let k = 0, porque = '';
  if (J.mulls < limite) {
    if (mana < 2) { k = 1; porque = `só ${String(mana).replace('.', ',')} de mana (${terras} terreno${terras === 1 ? '' : 's'})`; }
    else if (terras > 5) { k = 1; porque = `${terras} terrenos`; }
    else if (mana < 2.5 && !jogaveis) { k = 1; porque = 'pouca mana e nada para conjurar até o 3º turno'; }
  }
  const ki = p.ops.findIndex((op: any) => op.a === (k ? 'mulligan' : 'manter'));
  if (ki < 0) return kb;
  if (logLigado(e)) {
    const r = (x: number) => (x ? '"Mulligan"' : '"Manter"');
    const fica = `${terras} terreno${terras === 1 ? '' : 's'}, ${String(mana).replace('.', ',')} de mana e `
      + `${jogaveis} carta${jogaveis === 1 ? '' : 's'} até 3 de mana`;
    registrar(e, p.j, `${r(k)}, ${ki === kb ? 'igual ao básico' : `em vez de ${r(kb)} (a do básico)`}: ${k ? porque : fica}.`);
  }
  return ki;
}
