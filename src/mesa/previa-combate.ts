// src/mesa/previa-combate.ts — prévia do combate (plano mesa-amigos, item 1). Antes de confirmar o ataque ou o
// bloqueio, o motor joga o combate numa CÓPIA do estado (clonarLeve) com a escolha da tela e sem ninguém responder nem
// bloquear mais, até o fim do combate (dano, ações de estado, gatilhos de morrer). A partida real não muda.
// Devolve quem morre (ids, para a caveira na carta da mesa), a vida/veneno que fica, quem sai (LETAL) e as palavras-chave
// que mudam a conta (atropelar, toque mortífero, primeiro golpe, golpe duplo, vínculo, infectar).
import { M } from '../motor/index';
import { clonarLeve } from '../motor/ia/montecarlo';

export interface PreviaCombate {
  /** frases prontas para a tela, na ordem: quem morre, vidas, letal, palavras-chave */
  partes: string[];
  /** ids dos objetos que morrem (ou saem do campo) no combate: caveira na carta da mesa */
  mortos: number[];
  /** alguém sai da partida */
  letal: boolean;
}
/** atacar: {alvo: jogador atacado, at: ids das criaturas}; bloquear: a resposta (índice em p.ops) da pergunta atual */
export interface EscolhaCombate { plano?: { alvo: number; at: number[] }; k?: number }

const COMBATE = new Set(['inicioCombate', 'atacantes', 'bloqueadores', 'dano', 'fimCombate']);
const KW_PT: [string, string][] = [['atropelar', 'atropelar'], ['toqueMortifero', 'toque mortífero'], ['primeiroAtaque', 'primeiro golpe'],
  ['golpeDuplo', 'golpe duplo'], ['vinculoVida', 'vínculo com a vida'], ['infectar', 'infectar']];
const PASSOS_MAX = 600;

const ehCriatura = (e: any, id: number) => { const o = e.objs[id]; return !!o && o.zona === 'campo' && M.temTipo(e, o, 'Creature'); };
const idxOp = (p: any, pred: (o: any) => boolean) => p.ops.findIndex(pred);

/** a resposta de cada pergunta dentro da cópia: o plano de ataque da tela, "pronto" no bloqueio, passar a prioridade;
 *  o resto (ordem do dano, pagar custo de combate…) o agente básico decide */
function responderNaCopia(c: any, p: any, plano: { alvo: number; at: Set<number> } | null, basico: any): number {
  if (p.tipo === 'acao') { const k = idxOp(p, o => o.a === 'passar'); if (k >= 0) return k; }
  if (p.tipo === 'atacar' && plano) {
    const k = idxOp(p, o => o.a === 'atacar' && plano.at.has(o.id) && o.jog === plano.alvo);
    if (k >= 0) { plano.at.delete(p.ops[k].id); return k; }
    const pr = idxOp(p, o => o.a === 'pronto'); if (pr >= 0) return pr;
    const f = idxOp(p, o => o.a === 'atacar' && o.jog === plano.alvo); if (f >= 0) return f;   // 508.1d: tem que atacar
  }
  if (p.tipo === 'atacar' || p.tipo === 'bloquear') { const pr = idxOp(p, o => o.a === 'pronto'); if (pr >= 0) return pr; }
  return basico(c, p);
}

/** joga o combate na cópia de `e` (parada numa pergunta de ataque ou de bloqueio) e diz o que acontece */
export function preverCombate(e: any, esc: EscolhaCombate): PreviaCombate | null {
  if (!e || !e.perg) return null;
  try {
    const c: any = clonarLeve(e), basico = M.agenteDe('basico');
    const nomeJ = (j: number) => (e.jogs[j] ? e.jogs[j].nome : '?');
    const antes = e.campo.filter((id: number) => ehCriatura(e, id)).map((id: number) => ({ id, n: e.objs[id].n, k: e.objs[id].ctrl }));
    const vidas = e.jogs.map((J: any) => ({ vida: J.vida, veneno: J.veneno || 0, saiu: !!J.saiu }));
    const turno = c.turno.n;
    const kws = new Map<number, string[]>();
    const notaKws = () => {
      const C = c.turno.combate; if (!C || !C.atk) return;
      const ids = C.atk.flatMap((a: any) => [a.id, ...(a.bloq || []).map((b: any) => b.id)]);
      for (const id of ids) if (ehCriatura(c, id)) {
        const l = KW_PT.filter(([k]) => k === 'infectar' ? M.temInfectar(M.kwDe(c, c.objs[id])) : M.temKw(c, c.objs[id], k)).map(([, t]) => t);
        kws.set(id, l);
      }
    };
    const plano = esc.plano ? { alvo: esc.plano.alvo, at: new Set(esc.plano.at) } : null;
    let primeira = true;
    for (let i = 0; i < PASSOS_MAX && c.perg && !c.fim; i++) {
      if (c.turno.n !== turno || !COMBATE.has(c.turno.passo)) break;
      notaKws();
      const p = c.perg;
      const k = primeira && esc.k !== undefined ? esc.k : responderNaCopia(c, p, plano, basico);
      primeira = false;
      M.responder(c, k);
    }
    const mortos = antes.filter((x: any) => !ehCriatura(c, x.id));
    const partes: string[] = [];
    if (mortos.length) partes.push('☠ Morrem: ' + mortos.map((x: any) => `${x.n} (${nomeJ(x.k)})`).join(', '));
    let letal = false;
    const saem: string[] = [];
    c.jogs.forEach((J: any, j: number) => {
      const A = vidas[j]; if (!A || A.saiu) return;
      const l: string[] = [];
      if (J.vida !== A.vida) l.push(`vida ${A.vida} → ${J.vida} (${J.vida > A.vida ? '+' : ''}${J.vida - A.vida})`);
      if ((J.veneno || 0) !== A.veneno) l.push(`veneno ${A.veneno} → ${J.veneno || 0}`);
      if (l.length) partes.push(`${nomeJ(j)}: ${l.join(', ')}`);
      if (J.saiu) { letal = true; saem.push(nomeJ(j)); }
    });
    if (saem.length) partes.push(`LETAL: ${saem.join(', ')} sai${saem.length > 1 ? 'em' : ''}`);
    for (const [id, l] of kws) if (l.length) partes.push(`${(c.objs[id] || e.objs[id] || { n: '?' }).n}: ${l.join(', ')}`);
    if (!partes.length) partes.push('Ninguém morre e ninguém perde vida neste combate');
    return { partes, mortos: mortos.map((x: any) => x.id), letal };
  } catch { return null; }   // prévia é ajuda: nunca derruba a pergunta
}
