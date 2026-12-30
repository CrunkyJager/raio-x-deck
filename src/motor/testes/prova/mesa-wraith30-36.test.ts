// src/motor/testes/prova/mesa-wraith30-36.test.ts — WRAITHSEER nuvem 30/12: reprovadas viradas (consertos pela causa). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const transforma = (e: any, o: any) => { M.executar(e, { op: 'transformar', em: 'este' } as any, { voce: o.ctrl, alvos: [], ilegal: {}, lki: {}, este: o.id } as any, () => ({ a: 'nao' })); M.porGatilhos(e); if (!e.perg) M.avancar(e); resolveTudo(e); };
const cem = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'cemiterio' }); };

// ── família: gatilho "quando transforma em [face]" (712.6d: dispara com o gatilho da face nova) + vínculo "a criatura posta no campo por esta" ──
const HL = 'Havengul Laboratory';
prova('Regra: gatilho ao transformar', 'dispara só na face que tem o gatilho (a nova); transformar de volta não dispara de novo', () => {
  const e = cena({ campo: [[0, HL]] }); cem(e, 0, 'Grizzly Bears', 'Hill Giant'); const L = objN(e, 0, HL);
  transforma(e, L); igual(L.face, 0, 'Havengul Mystery'); igual(noCampo(e, 0).filter((n: string) => n === 'Grizzly Bears' || n === 'Hill Giant').length, 1, 'uma criatura voltou');
  transforma(e, L); igual(L.face ?? null, null, 'de volta ao Laboratory'); igual(noCampo(e, 0).filter((n: string) => n === 'Grizzly Bears' || n === 'Hill Giant').length, 1, 'sem novo retorno');
});
prova(HL, 'Havengul Mystery: ao transformar, volta criatura alvo do seu cemitério; quando ela sai do campo, transforma de volta', () => {
  const e = cena({ campo: [[0, HL], [1, 'Hill Giant']] }); cem(e, 0, 'Grizzly Bears'); cem(e, 1, 'Colossal Dreadmaw'); const L = objN(e, 0, HL);
  transforma(e, L); ok(noCampo(e, 0).includes('Grizzly Bears'), 'o Urso do meu cemitério voltou'); ok(naZona(e, 1, 'cemiterio').includes('Colossal Dreadmaw'), 'o do oponente não é alvo');
  ok(M.temTipo(e, L, 'Land') && L.face === 0, 'é Havengul Mystery');
  M.mover(e, objN(e, 1, 'Hill Giant').id, 'cemiterio'); M.porGatilhos(e); if (!e.perg) M.avancar(e); resolveTudo(e); igual(L.face, 0, 'outra criatura saindo não transforma');
  M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio'); M.porGatilhos(e); if (!e.perg) M.avancar(e); resolveTudo(e); igual(L.face ?? null, null, 'a criatura trazida saiu: transforma de volta');
});

// ── família: virada para baixo com características ditas pelo efeito (708.2b), vinda da mão ──
const TZ = 'Tezzeret, Cruel Machinist';
const todas = (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'escolherCarta') : -1;
const nenhuma = (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const menos7 = (mao: string[], f: (p: any) => number) => {
  const e2 = cena({ campo: [[0, TZ]], mao: mao.map(n => [0, n]) }); const T = objN(e2, 0, TZ); T.marc.loyalty = 8;
  M.avancar(e2); respE(e2, (o: any) => o.a === 'ativar' && o.id === T.id && M.atvDe(e2, T)[o.k ?? o.i]?.lealdade === -7); resolveTudo(e2, f);
  return { e: e2, T, vs: e2.campo.map((i: number) => e2.objs[i]).filter((o: any) => o.faceBaixo) };
};
prova('Regra: virada para baixo dita, da mão', 'qualquer número (até nenhuma); mágica também vai, como permanente virada com as características do efeito', () => {
  const { e, vs } = menos7(['Lightning Bolt', 'Colossal Dreadmaw'], todas);
  igual(vs.length, 2, 'as duas, até a instantânea'); igual(e.jogs[0].zonas.mao.length, 0, 'mão vazia');
  for (const o of vs) { igual(M.dadoDe(e, o).n, '', 'sem nome'); igual(M.dadoDe(e, o).vm, 0, 'sem custo'); }
  const r = menos7(['Grizzly Bears'], nenhuma); igual([r.vs.length, r.e.jogs[0].zonas.mao.length], [0, 1], 'escolher nenhuma vale');
});
prova(TZ, '−7: cartas da mão vão para o campo viradas para baixo como criaturas artefato 5/5', () => {
  const { e, T, vs } = menos7(['Grizzly Bears', 'Island'], todas);
  igual(vs.length, 2, 'as duas cartas'); for (const o of vs) igual([M.poder(e, o), M.resistencia(e, o), M.temTipo(e, o, 'Artifact'), M.temTipo(e, o, 'Creature'), M.temTipo(e, o, 'Land')], [5, 5, true, true, false]);
  igual(T.marc.loyalty, 1, 'lealdade 8 − 7');
});
