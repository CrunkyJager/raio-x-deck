// src/motor/testes/carta.ts — teste isolado de UMA carta (plano Arena, Felipe 04/12: sem Forge).
// Regras: (1) mesa mínima com o que a carta pede; (2) cada jeito de usar (conjurar/jogar/ativar, cada escolha do
// dono na 1ª decisão) roda sem erro nem trava; (3) quem tem fx muda o estado (diff antes/depois).
// Gatilhos provocados e partidas fuzz entram nos pedaços seguintes. Saída {ok, motivos[]}; reprovou → fila.
import { M } from '../index';
import type { Estado } from '../tipos';
import { cena, type EstadoTeste } from './cena';
import { invariantes } from './invariantes';
import { motivosCarta, citadoDe } from '../cobertura';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASICOS = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];
const LIMITE = 2000;      // perguntas por uso: passou disso = trava
const RAMOS = 6;          // opções testadas por decisão do dono

// ok = nada quebrado (motivos: erro, trava, invariante, falta). avisos: não mudou nada / mesa mínima sem o que a carta pede
export interface Resultado { ok: boolean; motivos: string[]; pulos?: string[]; avisos?: string[]; usos: number }

function mesa(nome: string, noCampo?: string): EstadoTeste {
  const campo: any[] = [];
  for (const b of BASICOS) campo.push([0, b, { virada: true }]);   // viradas: desvirar terra aparece no efeito
  for (const j of [0, 1]) campo.push([j, 'Grizzly Bears'], [j, 'Ornithopter']);
  campo.push([0, 'Ornithopter'], [1, 'Forest'], [1, 'Mana Reflection']);   // 2º artefato do dono (Hedron Detonator); encantamento do oponente como alvo (o efeito dele é falta: fica parado)
  const e = cena({ campo, mao: [[0, nome], [1, 'Grizzly Bears']] });
  for (const j of [0, 1]) {
    for (const c of ['Grizzly Bears', 'Ornithopter', 'Lightning Bolt']) e.por(j, c, { zona: 'cemiterio' });
    e.por(j, 'Ornithopter', { zona: 'exilio' });
  }
  for (const id of e.campo) if (e.objs[id].n === 'Grizzly Bears') e.objs[id].marc['+1/+1'] = 1;   // marcador para proliferar/mover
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

// os nomes citados no código do motor (para kw/est soltos da régua), lidos uma vez
let citadoMotor: Set<string> | undefined;
export function citado(): Set<string> {
  if (citadoMotor) return citadoMotor;
  const dir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
  const tsDe = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(x => x.isDirectory()
    ? (x.name === 'testes' ? [] : tsDe(path.join(d, x.name))) : x.name.endsWith('.ts') ? [path.join(d, x.name)] : []);
  return (citadoMotor = citadoDe(tsDe(dir).map(f => readFileSync(f, 'utf8')).join('\n')));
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
    try { invariantes(e); } catch (err: any) { throw new Error(err.message + ` (na pergunta ${e.perg.tipo}${e.perg.ctx?.op ? '/' + e.perg.ctx.op : ''})`); }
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
  const motivos: string[] = [], pulos: string[] = [], avisos: string[] = []; let usos = 0;
  const carta = db[nome];
  if (!carta) return { ok: false, motivos: ['fora do banco'], usos };
  if (carta.falta) motivos.push('falta: ' + String(typeof carta.falta === 'string' ? carta.falta : JSON.stringify(carta.falta)).slice(0, 120));
  for (const m of motivosCarta(carta, citado())) motivos.push('falta (motor): ' + m);   // a régua: o que o motor não lê da ficha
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
        if (querDiff(o) && !mudou) avisos.push(r + ': não mudou nada');
      } catch (err: any) { motivos.push(r + ': ' + String(err.message).slice(0, 160)); }
    }
    return true;
  };

  // (2a) da mão: conjurar (cada face/jeito) ou jogar a terra
  if (!testaOp(e0, id, o => o.id === id && o.a !== 'mana' && o.a !== 'passar', 'mão', () => temFx(carta) && !terra)) {
    if (/"magica"|"zona":"pilha"/.test(JSON.stringify(carta.alvos || []))) pulos.push('mão: precisa de mágica/habilidade na pilha');
    else if (carta.custoAd || carta.conjurarSo || carta.alvos?.length) pulos.push('mão: alvo/custo/condição que a mesa mínima não tem');
    else avisos.push('mão: sem opção de conjurar/jogar');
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
  return { ok: motivos.length === 0, motivos, pulos, avisos, usos };
}

// (4)+(5) partidas curtas (2 jogadores, decks de exemplo) com a carta entrando no campo (permanente, pelo procedimento de entrada) ou na mão desde o
// começo: invariantes a cada pergunta, sem erro nem trava; anota quais gatilhos impressos dela foram à pilha.
export function partidasCarta(nome: string, db: Record<string, any>, decks: string[], n = 3, turnos = 10): { motivos: string[]; disparou: Set<number> } {
  const motivos: string[] = [], disparou = new Set<number>();
  const carta = db[nome]; if (!carta) return { motivos: ['fora do banco'], disparou };
  const perm = !(carta.tipos || []).some((t: string) => ['Instant', 'Sorcery'].includes(t));
  for (let i = 0; i < n; i++) {
    try {
      const ds = [decks[i % decks.length], decks[(i + 1) % decks.length]].map(M.lerLista);
      ds[0].cartas = [...ds[0].cartas.slice(1), nome];
      // o ouvinte vê "gatilho de <carta> (<ev>)" quando o gatilho vai à pilha (gatilhos.ts)
      const aoLogar = (p: any[]) => {
        if (p[1] === 'gatilho de' && p[2] === nome) (carta.gat || []).forEach((g: any, k: number) => { if ('(' + g.ev + ')' === p[3]) disparou.add(k); });
        if (p[0] === nome && /^gatilho (sem alvo|modal sem modo)/.test(String(p[1]))) (carta.gat || []).forEach((g: any, k: number) => { if (g.alvos?.length || g.fx?.some((f: any) => f.op === 'modal')) disparou.add(k); });   // disparou; a mesa não tinha alvo
      };
      const e = M.novoJogo(ds, { semente: 500 + i, maxTurnos: turnos }, { aoLogar });
      const ag = i % 2 ? M.agenteAleatorio() : M.agenteBasico();
      let posta = false, perg = 0;
      M.avancar(e);
      while (e.perg && !e.fim) {
        if (!posta && e.turno.passo !== 'mulligan') {
          const id = Object.values(e.objs).find((o: any) => o.n === nome && o.dono === 0 && o.zona !== 'campo')?.id;
          if (id !== undefined) { if (perm && e.objs[id].zona !== 'campo') M.aplicarEntrada(e, { id, ctrl: 0 }); else if (!perm) M.mover(e, id, 'mao', {}); }   // entra de verdade: 'quando esta entra' dispara
          posta = true;
        }
        invariantes(e);
        M.responder(e, ag(e, e.perg));
        if (++perg > 200_000) throw new Error('trava: partida não termina');
      }
      invariantes(e);
    } catch (err: any) { motivos.push(`partida ${500 + i}: ` + String(err.message).slice(0, 160)); }
  }
  return { motivos, disparou };
}
