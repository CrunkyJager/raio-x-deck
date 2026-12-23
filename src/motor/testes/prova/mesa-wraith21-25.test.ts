// src/motor/testes/prova/mesa-wraith21-25.test.ts — WRAITHSEER nuvem 21/12 (faltas 21-25): faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, resolveTudo, objN, respE, terrenos } from './ajuda';
const conjura = (e: any, n: string, f = (_p: any) => 0) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const exila = (e: any, j: number, n: string) => { const o = objN(e, j, n) || e.objs[e.jogs[j].zonas.mao.find((id: number) => e.objs[id].n === n)]; M.mover(e, o.id, 'exilio'); return e.objs[o.id]; };

// ── família "mágica conjurada de uma zona ganha palavra-chave" (afeta.conjurada no convocar dado por permanente, M.convoca) ──
const HB = 'Hoarding Broodlord';
prova(HB, 'ao entrar: busca uma carta e a exila virada para baixo; pode jogá-la enquanto estiver exilada', () => {
  const e = cena({ campo: [...terrenos(8, 0, 'Swamp')], mao: [[0, HB]] }); conjura(e, HB, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a !== 'nenhum') : 0);
  const ex = e.jogs[0].zonas.exilio.map((id: number) => e.objs[id]); igual(ex.length, 1, 'uma exilada');
  ok(ex[0].faceBaixo, 'virada para baixo'); ok((ex[0].olham || []).includes(0), 'quem buscou olha');
});
prova(HB, 'mágicas que você conjura do exílio têm convocar (da mão não; do oponente não)', () => {
  const e = cena({ campo: [[0, HB]], mao: [[0, 'Hill Giant'], [0, 'Shock'], [1, 'Hill Giant']] });
  const mao = e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === 'Shock')!];
  const gi = exila(e, 0, 'Hill Giant'), dele = e.objs[e.jogs[1].zonas.mao[0]]; M.mover(e, dele.id, 'exilio');
  igual([M.convoca(e, 0, gi), M.convoca(e, 0, mao), M.convoca(e, 1, e.objs[dele.id])], [true, false, false]);
});
prova('Party Thrasher', 'mágicas não-criatura que você conjura do exílio têm convocar', () => {
  const e = cena({ campo: [[0, 'Party Thrasher']], mao: [[0, 'Hill Giant'], [0, 'Shock'], [0, 'Lightning Bolt']] });
  const gi = exila(e, 0, 'Hill Giant'), sh = exila(e, 0, 'Shock'), lb = e.objs[e.jogs[0].zonas.mao[0]];
  igual([M.convoca(e, 0, sh), M.convoca(e, 0, gi), M.convoca(e, 0, lb)], [true, false, false]);
});
prova('regra: convocar dado só à mágica conjurada de uma zona (702.51a, 601.2f)', 'na pilha vale a zona de onde veio (pil.de)', () => {
  const e = cena({ campo: [[0, HB]], mao: [[0, 'Hill Giant']] }); const gi = e.objs[e.jogs[0].zonas.mao[0]];
  M.mover(e, gi.id, 'pilha'); const g = e.objs[gi.id]; g.ctrl = 0; g.pil = { de: 'exilio' }; ok(M.convoca(e, 0, g), 'veio do exílio');
  g.pil = { de: 'mao' }; ok(!M.convoca(e, 0, g), 'veio da mão');
});

