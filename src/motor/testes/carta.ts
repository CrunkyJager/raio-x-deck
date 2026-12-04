// src/motor/testes/carta.ts — teste isolado de UMA carta (plano Arena, Felipe 04/12: sem Forge).
// Regras: (1) mesa mínima com o que a carta pede; (2) cada jeito de usar (conjurar/jogar/ativar, cada escolha do
// dono na 1ª decisão) roda sem erro nem trava; (3) quem tem fx muda o estado (diff antes/depois).
// Gatilhos provocados e partidas fuzz entram nos pedaços seguintes. Saída {ok, motivos[]}; reprovou → fila.
import { M } from '../index';
import type { Estado } from '../tipos';
import { cena, type EstadoTeste } from './cena';
import { invariantes } from './invariantes';

const BASICOS = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];
const LIMITE = 2000;      // perguntas por uso: passou disso = trava
const RAMOS = 6;          // opções testadas por decisão do dono

export interface Resultado { ok: boolean; motivos: string[]; pulos?: string[]; usos: number }

function mesa(nome: string, noCampo?: string): EstadoTeste {
  const campo: any[] = [];
  for (const b of BASICOS) campo.push([0, b, { virada: true }]);   // viradas: desvirar terra aparece no efeito
  for (const j of [0, 1]) campo.push([j, 'Grizzly Bears'], [j, 'Ornithopter']);
  campo.push([1, 'Forest']);
  const e = cena({ campo, mao: [[0, nome], [1, 'Grizzly Bears']] });
  for (const j of [0, 1]) { e.por(j, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(j, 'Ornithopter', { zona: 'exilio' }); }
  if (noCampo) e.alvoTeste = e.por(0, noCampo).id;
  e.jogs[0].reserva = { W: 6, U: 6, B: 6, R: 6, G: 6, C: 8 } as any;   // paga da reserva: as terras ficam como alvo
  delete (e as any).por;   // função não clona (structuredClone)
  return e;
}

// o que importa no estado; da própria carta não conta onde está nem se está virada (pagar e resolver mexem nisso)
const SEM = new Set(['ts', 'zona', 'virada', 'doente', 'id']);
function retrato(e: Estado, id: number): string {
  const objs: any[] = [];
  for (const k in e.objs) {
    const o: any = e.objs[k];
    if (+k === id) { objs.push(JSON.stringify(o, (c, v) => SEM.has(c) ? undefined : v)); continue; }
    objs.push([k, o.n, o.zona, o.ctrl, o.dano, JSON.stringify(o.marc), o.virada, o.anexo ?? null]);
  }
  const jogs = e.jogs.map((J: any) => { const { reserva, zonas, ...r } = J; return [JSON.stringify(r), Object.values(zonas).map((z: any) => z.filter((x: number) => x !== id).length)]; });
  const listas = Object.keys(e).filter(k => Array.isArray((e as any)[k]) && !['campo', 'pilha', 'jogs', 'pend', 'lote', 'entrouCemiterioOuExilio', 'hist', 'log'].includes(k)).map(k => k + ':' + (e as any)[k].length);
  return JSON.stringify([objs, jogs, listas]);
}

const temFx = (c: any) => !!(c && (c.fx?.length || c.faces?.some((f: any) => f.fx?.length)));

// roda até a pilha esvaziar com a prioridade de volta ao dono (ou o passo mudar); script[i] = opção na i-ésima decisão do dono
// pago = retrato quando a mágica/habilidade chegou à pilha (custo já pago); o efeito se mede dali até o fim
function usa(e0: EstadoTeste, op: number, script: number[], visto: number[][], id: number): { e: EstadoTeste; pago: string } {
  const e = M.clonar(e0) as EstadoTeste;
  const { passo, n } = e.turno;
  const para = (x: Estado) => x.turno.passo !== passo || x.turno.n !== n;
  const ag = M.agenteBasico();
  let pago = '';
  const olha = () => { if (!pago && e.pilha.length) pago = retrato(e, id); };
  M.responder(e, op, para); olha();
  let perg = 0, dec = 0;
  while (e.perg && !e.fim && !para(e)) {
    if (e.perg.tipo === 'acao' && e.pilha.length === 0 && e.perg.j === 0) break;
    invariantes(e);
    let k: number;
    if (e.perg.j === 0 && e.perg.tipo !== 'acao' && e.perg.ops.length > 1) {
      visto[dec] = visto[dec] || []; visto[dec].push(e.perg.ops.length);
      k = script[dec] !== undefined && script[dec] < e.perg.ops.length ? script[dec] : ag(e, e.perg);
      dec++;
    } else k = ag(e, e.perg);
    M.responder(e, k, para); olha();
    if (++perg > LIMITE) throw new Error(`trava: mais de ${LIMITE} perguntas (última: ${e.perg?.tipo})`);
  }
  invariantes(e);
  return { e, pago };
}

export function testaCarta(nome: string, db: Record<string, any>): Resultado {
  const motivos: string[] = [], pulos: string[] = []; let usos = 0;
  const carta = db[nome];
  if (!carta) return { ok: false, motivos: ['fora do banco'], usos };
  if (carta.falta) motivos.push('falta: ' + String(typeof carta.falta === 'string' ? carta.falta : JSON.stringify(carta.falta)).slice(0, 120));
  let e0: EstadoTeste;
  try { e0 = mesa(nome); M.avancar(e0); } catch (err: any) { return { ok: false, motivos: [...motivos, 'mesa: ' + err.message], usos }; }
  const id = e0.jogs[0].zonas.mao.find(x => e0.objs[x].n === nome)!;
  const terra = (carta.tipos || []).includes('Land');

  const testaOp = (e: EstadoTeste, id: number, pred: (o: any) => boolean, rotulo: string, querDiff: (o: any) => boolean): boolean => {
    const ops = e.perg ? e.perg.ops.map((o, k) => [o, k] as const).filter(([o]) => pred(o)) : [];
    if (!ops.length) return false;
    for (const [o, k] of ops) {
      const r = `${rotulo} ${o.a}${o.k !== undefined ? '#' + o.k : ''}${o.face !== undefined ? '/' + o.face : ''}`;
      const antes = retrato(e, id);
      const efeito = (x: { e: EstadoTeste; pago: string }) => retrato(x.e, id) !== (x.pago || antes);
      const visto: number[][] = [];
      try {
        let mudou = efeito(usa(e, k, [], visto, id)); usos++;
        // cada opção da 1ª e da 2ª decisão do dono (modo, alvo, X…), uma de cada vez
        for (let d = 0; d < Math.min(2, visto.length); d++) for (let i = 0; i < Math.min(RAMOS, visto[d][0]); i++) {
          const s: number[] = []; s[d] = i;
          if (efeito(usa(e, k, s, [], id))) mudou = true; usos++;
        }
        if (querDiff(o) && !mudou) motivos.push(r + ': não mudou nada');
      } catch (err: any) { motivos.push(r + ': ' + String(err.message).slice(0, 160)); }
    }
    return true;
  };

  // (2a) da mão: conjurar (cada face/jeito) ou jogar a terra
  if (!testaOp(e0, id, o => o.id === id && o.a !== 'mana' && o.a !== 'passar', 'mão', () => temFx(carta) && !terra)) {
    if (/"magica"|"zona":"pilha"/.test(JSON.stringify(carta.alvos || []))) pulos.push('mão: precisa de mágica/habilidade na pilha');
    else if (carta.custoAd || carta.conjurarSo) pulos.push('mão: custo adicional/condição de conjurar que a mesa mínima não cumpre');
    else motivos.push('mão: sem opção de conjurar/jogar');
  }
  // (2b) no campo, sem enjoo: cada habilidade ativada
  if (!(carta.tipos || []).some((t: string) => ['Instant', 'Sorcery'].includes(t)) && carta.atv?.length) {
    try {
      const e1 = mesa('Wastes', nome); M.avancar(e1);
      const oid: number = e1.alvoTeste;
      const temAtv = testaOp(e1, oid, o => o.id === oid && o.a === 'ativar', 'campo', o => !!carta.atv[o.k]?.fx?.length);
      if (!temAtv && carta.atv.some((a: any) => !a.deMana && (!a.zona || a.zona === 'campo'))) pulos.push('campo: nenhuma habilidade ativável na mesa mínima');
    } catch (err: any) { motivos.push('campo: ' + String(err.message).slice(0, 160)); }
  }
  return { ok: motivos.length === 0, motivos, pulos, usos };
}
