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
