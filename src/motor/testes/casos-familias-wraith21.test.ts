// src/motor/testes/casos-familias-wraith21.test.ts — casos de REGRA das famílias consertadas em 21/12 (WRAITHSEER nuvem,
// ramo wraith-faltas21-2), com carta de exemplo que não é a da fila (a da fila tem o caso na prova mesa-wraith21-2).
import { test, expect } from 'vitest';
import { cena, M, objN } from './prova/ajuda';

/** anda até a manutenção do jogador 1 e devolve se os meus (nomes) estavam desvirados ali */
const naManutencaoDele = (e: any, ns: string[]) => { let visto: any = null;
  const para = (x: any) => !visto && x.turno.ativo === 1 && x.turno.passo === 'manutencao' && !!(visto = ns.map(n => !objN(x, 0, n).virada));
  for (let g = 0; g < 200 && !visto && e.turno.n < 4; g++) { if (!e.perg) M.avancar(e, para); if (visto || !e.perg) continue; M.responder(e, M.agenteBasico()(e, e.perg), para); }
  return visto; };

// 502.3 + 114.4: "desvire o que você controla na etapa de desvirar de cada outro jogador" vale em permanente (Seedborn Muse)
// e em emblema (efeitoTemporario emblema com est desviraNoTurnoDeOutro, e.efTemp). Família "desvirar no turno dos outros".
test('502.3 — Seedborn Muse desvira os meus no desvirar do oponente (continua valendo depois da mudança)', () => {
  const e = cena({ campo: [[0, 'Seedborn Muse'], [0, 'Grizzly Bears']], mao: [[0, 'Ornithopter']] }); objN(e, 0, 'Grizzly Bears').virada = true;
  expect(naManutencaoDele(e, ['Grizzly Bears'])).toEqual([true]);
});
test('114.4 — emblema com desviraNoTurnoDeOutro (filtro Artifact): desvira só os artefatos, no desvirar do oponente', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Sol Ring']], mao: [[0, 'Ornithopter']] });
  const f = { op: 'efeitoTemporario', emblema: true, dura: 'sempre', est: [{ modo: 'desviraNoTurnoDeOutro', afeta: { tipo: ['Artifact'] } }] };
  expect(M.fxSuportado([f])).toBe(true);
  M.executar(e, f, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, null);
  for (const n of ['Grizzly Bears', 'Sol Ring']) objN(e, 0, n).virada = true;
  expect(naManutencaoDele(e, ['Grizzly Bears', 'Sol Ring'])).toEqual([false, true]);
});
// 608.2c: "untap the chosen permanents you control, tap the ones you don't" = um fx por alvo com se.objBate no controlador
test('608.2c — desvirar/virar condicionados ao controlador do alvo (objBate {ctrl: voce} / nao)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant']] }); const u = objN(e, 0, 'Grizzly Bears'), g = objN(e, 1, 'Hill Giant'); u.virada = true;
  const fx = (i: number) => [{ op: 'desvirar', em: { alvo: i }, se: { objBate: { em: { alvo: i }, f: { ctrl: 'voce' } } } }, { op: 'virar', em: { alvo: i }, se: { objBate: { em: { alvo: i }, f: { ctrl: 'voce' }, nao: true } } }];
  expect(M.fxSuportado([...fx(0), ...fx(1)])).toBe(true);
  const ctx: any = { voce: 0, alvos: [[{ o: u.id, ts: u.ts }], [{ o: g.id, ts: g.ts }]], ilegal: {}, lki: { alvos: [] } };
  for (const f of [...fx(0), ...fx(1)]) M.executar(e, f, ctx, null);
  expect([u.virada, g.virada]).toEqual([false, true]);
});

// 107.3 + rodarProc (pilha.ts): "pague {X}, X até N" seguido de outra pergunta. O processo refaz o passo a cada resposta;
// o X pago fica em ctx.xPagos — a repetição não paga de novo nem vira X = 0. Família "pague qualquer quantidade de mana".
test('107.3 — pagando {X} com xAte: refazer o passo (mesmo ctx) não paga duas vezes e mantém o X', () => {
  const e = cena({ campo: [[0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']] });
  const f = { op: 'cavar', quem: 'voce', olha: { conta: { de: 'X' } }, pega: 1, para: 'mao', resto: 'grimorio', fundo: true, pagando: { mana: { x: 1 } }, xAte: 99 };
  expect(M.fxSuportado([f])).toBe(true);
  const ctx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }; const PARA = { pausa: 1 }; let vez = 0;
  const ask: any = (_j: number, tipo: string, ops: any[]) => { if (tipo === 'escolha') return ops.find((o: any) => o.v === 2); if (!vez++) throw PARA; return ops[0]; };
  ask.etapa = () => {};
  try { M.executar(e, f, ctx, ask); } catch (x) { expect(x).toBe(PARA); }   // pagou 2 e parou na pergunta do cavar
  const viradas = () => e.campo.filter((i: number) => e.objs[i].virada).length; expect(viradas()).toBe(2);
  const m0 = e.jogs[0].zonas.mao.length; M.executar(e, f, ctx, ask);   // a repetição do passo
  expect([viradas(), ctx.x, e.jogs[0].zonas.mao.length]).toEqual([2, 2, m0 + 1]);
});

// 101.4 + 613.7 ("last chosen direction"): a direção de ataque vem da permanente (Pramikon, escolha ao entrar) OU de efeito
// temporário (est direcaoAtaque, escolhida ao resolver); vale a de timestamp maior. Família "direção de ataque".
test('101.4 — Pramikon esquerda + efeito temporário direita depois: vale a direita; acabou o efeito, volta a esquerda', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Pramikon, Sky Rampart']] }); objN(e, 0, 'Pramikon, Sky Rampart').escolha = { direcao: 'esquerda' } as any;
  const j = (a: number) => [...new Set(M.alvosAtaque(e, a).filter((t: any) => t.jog !== undefined).map((t: any) => t.jog))];
  expect(j(0)).toEqual([1]);
  const f = { op: 'efeitoTemporario', dura: 'proximoTurnoSeu', est: [{ modo: 'direcaoAtaque' }] }; expect(M.fxSuportado([f])).toBe(true);
  M.executar(e, f, { voce: 1, alvos: [], ilegal: {}, lki: { alvos: [] } }, (_j: number, _t: string, ops: any[]) => ops.find((o: any) => o.v === 'direita'));
  expect([j(0), j(1)]).toEqual([[2], [0]]);
  e.efTemp = []; expect(j(0)).toEqual([1]);
});

// 701.40 + 708.8: "turn a face-down creature you control face up" por efeito (op virarParaCima): de graça, mesmo objeto;
// manifestada que é instantânea/feitiço fica para baixo. Família "virar para cima por efeito".
test('701.40 — virarParaCima: a manifestada criatura vira de graça; a instantânea manifestada fica para baixo', () => {
  const ctx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } }, f = { op: 'virarParaCima' };
  expect(M.fxSuportado([f])).toBe(true);
  const e = cena({ campo: [] }); e.por(0, 'Hill Giant', { zona: 'grimorio' }); M.executar(e, { op: 'manifestar', quem: 'voce' } as any, ctx, null);
  const o = e.objs[e.campo[e.campo.length - 1]]; expect(o.faceBaixo).toBe(true); const ts = o.ts;
  M.executar(e, f as any, ctx, null); expect([o.faceBaixo, M.poder(e, o), o.ts]).toEqual([false, 3, ts]);
  const g = cena({ campo: [] }); g.por(0, 'Lightning Bolt', { zona: 'grimorio' }); M.executar(g, { op: 'manifestar', quem: 'voce' } as any, ctx, null);
  const b = g.objs[g.campo[g.campo.length - 1]]; M.executar(g, f as any, ctx, null); expect(b.faceBaixo).toBe(true);
});
