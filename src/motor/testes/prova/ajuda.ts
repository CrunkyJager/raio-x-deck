// src/motor/testes/prova/ajuda.ts — T69 "testada em jogo": ajudantes dos casos de prova de carta.
// Cada caso se registra com prova('Nome exato da carta', 'o que o Oracle diz', fn): o nome é o que o
// ferramentas/testada.mjs conta. A cena joga a carta de verdade (conjura, ativa, ataca) e confere o estado
// pelo texto Oracle — nunca pelo JSON do banco (se o banco estiver errado, o caso tem que falhar).
import { test, type TestContext } from 'vitest';
import { M } from '../../index';
import type { Estado, Obj, Pergunta, ZonaJog } from '../../tipos';
import { bancoProprio, anotandoFaltas } from '../../../dados/cartas';
import { cena, enche, type EstadoTeste } from '../cena';
export { cena, enche, M };
export type { EstadoTeste };

const banco = anotandoFaltas(bancoProprio());
M.usarCartas(banco.db);

type Opcao = Pergunta['ops'][number];
type Pred = (o: Opcao) => boolean;

/** registra o caso que joga a carta e confere pelo Oracle */
export function prova(carta: string, nome: string, fn: (ctx: TestContext) => void) {
  test(`${carta} — ${nome}`, ctx => {
    banco.faltas.clear();
    let erro: unknown = null;
    try { fn(ctx); } catch (err) { erro = err; }
    if (banco.faltas.size) return ctx.skip(`faltam no banco/cartas: ${[...banco.faltas].sort().join(', ')}`);
    if (erro) throw erro;
  });
}
/** caso que falhou: fica pulado com o motivo (anotado em planejamento/provas-falhas.md) até o conserto; não conta como testada */
export function reprovada(carta: string, nome: string, motivo: string, _fn: (ctx: TestContext) => void) {
  test.skip(`${carta} — ${nome} [reprovada: ${motivo}]`, () => {});
}

export const ok = (c: unknown, msg?: string) => { if (!c) throw new Error(msg || 'falhou'); };
export const igual = (a: unknown, b: unknown, msg?: string) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };

export const opsDe = (e: EstadoTeste, a: string): Opcao[] => e.perg ? e.perg.ops.filter(o => o.a === a) : [];
/** responde e para quando a etapa muda */
export const respE = (e: EstadoTeste, pred: Pred) => {
  if (!e.perg && !e.fim) M.avancar(e);
  ok(e.perg, 'sem pergunta');
  const k = e.perg.ops.findIndex(pred); ok(k >= 0, 'opção não existe: ' + e.perg.tipo + ' ' + JSON.stringify(e.perg.ops).slice(0, 300));
  const { passo, n } = e.turno; M.responder(e, k, (x: Estado) => x.turno.passo !== passo || x.turno.n !== n);
};
export const conj = (e: EstadoTeste, nome: string) => respE(e, o => o.a === 'conjurar' && e.objs[o.id].n === nome);
export const ativa = (e: EstadoTeste, nome: string, k = 0) => {
  if (!e.perg && !e.fim) M.avancar(e);
  const ops = e.perg.ops.map((o, i) => [o, i] as const).filter(([o]) => o.a === 'ativar' && e.objs[o.id].n === nome);
  ok(ops.length > k, `ativar ${nome} não oferecido: ` + JSON.stringify(e.perg.ops).slice(0, 300));
  const { passo, n } = e.turno; M.responder(e, ops[k][1], (x: Estado) => x.turno.passo !== passo || x.turno.n !== n);
};
export const alvoObj = (e: EstadoTeste, nome: string) => !e.perg || e.perg.tipo !== 'alvo' ? null : respE(e, o => o.a === 'alvo' && o.o !== undefined && e.objs[o.o].n === nome);
export const alvoJog = (e: EstadoTeste, j: number) => !e.perg || e.perg.tipo !== 'alvo' ? null : respE(e, o => o.a === 'alvo' && o.jog === j);
export const resolvePilha = (e: EstadoTeste) => { for (let g = 0; e.pilha.length && e.perg && g < 20; g++) respE(e, o => o.a === 'passar'); };
export const naZona = (e: Estado, j: number, z: ZonaJog) => e.jogs[j].zonas[z].map(id => e.objs[id].n);
export const noCampo = (e: Estado, j?: number) => e.campo.filter(id => j === undefined || e.objs[id].ctrl === j).map(id => e.objs[id].n);
export const objN = (e: Estado, j: number, n: string) => e.objs[e.campo.find(id => e.objs[id].n === n && e.objs[id].ctrl === j)!];
export const naMao = (e: EstadoTeste, j: number, n: string) => e.por(j, n, { zona: 'mao' });

const PARA2 = (x: Estado) => x.turno.passo === 'principal2';
const respC = (e: EstadoTeste, pred: Pred) => { const k = e.perg.ops.findIndex(pred); ok(k >= 0, 'opção não existe: ' + e.perg.tipo + ' ' + JSON.stringify(e.perg.ops).slice(0, 200)); M.responder(e, k, PARA2); };
/** avança até a pergunta do tipo (passando prioridade) */
export const ate = (e: EstadoTeste, tipo: string) => { M.avancar(e); let g = 0; while (e.perg && e.perg.tipo !== tipo) { ok(e.perg.tipo === 'acao', 'pergunta inesperada: ' + e.perg.tipo); M.responder(e, 0); if (++g > 500) throw new Error('não chegou em ' + tipo); } ok(e.perg, 'não perguntou ' + tipo); };
export const atacaCom = (e: EstadoTeste, o: Obj, alvo: any = { jog: 1 }) => respC(e, x => x.a === 'atacar' && x.id === o.id && (alvo.jog !== undefined ? x.jog === alvo.jog : x.o === alvo.o));
export const pronto = (e: EstadoTeste) => respC(e, x => x.a === 'pronto');
export const fecha = (e: EstadoTeste, tipo: string) => { if (e.perg && e.perg.tipo === tipo) pronto(e); };
/** anda até o passo, passando a prioridade; as outras perguntas: f(p) ou o agente básico */
export const andaAte = (e: EstadoTeste, passo: string, f = (_p: Pergunta) => -1) => {
  const pr = (x: Estado) => x.turno.passo === passo;
  for (let g = 0; !pr(e) && !e.fim; g++) {
    if (g > 400) throw new Error('não chegou em ' + passo);
    if (!e.perg) { M.avancar(e, pr); continue; }
    const p = e.perg;
    if (p.tipo === 'acao') { M.responder(e, p.ops.findIndex((o: Opcao) => o.a === 'passar'), pr); continue; }
    const k = f(p); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p), pr);
  }
};
/** marcadores +1/+1 do objeto */
export const mais1 = (o: Obj) => (o.marc as any)?.['+1/+1'] || 0;
/** resolve até a pilha esvaziar e voltar à prioridade; perguntas que não são de prioridade: f(p) ou o agente básico */
export const resolveTudo = (e: EstadoTeste, f = (_p: Pergunta) => -1) => {
  const { passo, n } = e.turno; const para = (x: Estado) => x.turno.passo !== passo || x.turno.n !== n;
  for (let g = 0; e.perg && !e.fim && (e.pilha.length || e.perg.tipo !== 'acao'); g++) {
    if (g > 200) throw new Error('não resolveu: ' + e.perg.tipo);
    const p = e.perg;
    if (p.tipo === 'acao') { M.responder(e, p.ops.findIndex((o: Opcao) => o.a === 'passar'), para); continue; }
    const k = f(p); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p), para);
  }
};
/** grava as perguntas que aparecem (para depurar o caso) */
export const tipos = (e: EstadoTeste) => e.perg ? e.perg.tipo + ':' + JSON.stringify(e.perg.ops).slice(0, 200) : 'sem pergunta';
export const mana = (e: EstadoTeste, nome: string) => respE(e, o => o.a === 'mana' && e.objs[o.id].n === nome);
export const terrenos = (n: number, j = 0, t = 'Mountain') => Array(n).fill(0).map(() => [j, t]);
/** a mágica `n` aparece para conjurar (o motor acha como pagar com o que está no campo) */
export const podeConjurar = (e: EstadoTeste, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
/** a mágica `n` está entre as opções de j AGORA, sem avançar: o podeConjurar sem pergunta avança, e sem jogada a prioridade passa
 *  sozinha (117.3d) até o próximo passo/turno, onde a condição do turno já mudou ("if you played a land this turn": River of Tears) */
export const podeConjurarAgora = (e: EstadoTeste, n: string, j = 0) => M.opcoesPrioridade(e, j).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n);
/** passa a prioridade até chegar no passo (para nele) */
export const passarAte = (e: EstadoTeste, passo: string) => { let g = 0; while (e.turno.passo !== passo && !e.fim) { const pr = (x: Estado) => x.turno.passo === passo; M.avancar(e, pr); if (e.perg && e.perg.tipo === 'acao') M.responder(e, 0, pr); if (++g > 500) throw new Error('não chegou em ' + passo); } };
