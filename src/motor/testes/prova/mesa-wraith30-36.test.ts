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

// ── família: peças já existentes (o falta estava velho): conta comandanteConjurado na entrada, efeitoTemporario com subst em alvo lembrado, −X ──
const JK = 'Jeska, Thrice Reborn';
const ativaJ = (e: any, J: any, leal: any, f: (p: any) => number) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === J.id && M.atvDe(e, J)[o.k ?? o.i]?.lealdade === leal); resolveTudo(e, f); };
prova('Regra: lealdade inicial contada', 'planeswalker com leal 0 e subst de entrada contada: entra com tantos marcadores quantos o efeito conta', () => {
  const e = cena({ cmd: [JK], campo: terrenos(3, 0, 'Mountain') }); const J = e.objs[e.jogs[0].cmd[0]];
  conjura(e, JK); igual([J.zona, J.marc.loyalty], ['campo', 1], 'conjurada da zona de comando uma vez: 1');
  const s = cena({ cmd: [JK], campo: terrenos(3, 0, 'Mountain') }); const K = s.objs[s.jogs[0].cmd[0]];
  const G = s.por(0, 'Grizzly Bears', { zona: 'comando' }); G.cmd = true; s.jogs[0].cmd.push(G.id); s.jogs[0].imposto[G.id] = 2;   // parceiro conjurado duas vezes
  conjura(s, JK); igual(K.marc.loyalty, 3, 'soma de todos os comandantes: 2 do Urso + 1 desta (903.8)');
});
prova(JK, 'entra com 1 lealdade por vez que conjurei comandante da zona de comando; sem conjurar do comando (da mão) entra com 0 e morre', () => {
  const e = cena({ campo: terrenos(3, 0, 'Mountain'), mao: [[0, JK]] }); conjura(e, JK); ok(!noCampo(e, 0).includes(JK), 'nenhum comandante conjurado: 0 de lealdade (704.5i)');
});
prova(JK, '0: até meu próximo turno, o dano de combate da criatura alvo a um oponente é triplicado', () => {
  const e = cena({ campo: [[0, JK, { obj: { marc: { loyalty: 2 } } }], [0, 'Grizzly Bears', { doente: false }], [0, 'Hill Giant', { doente: false }]] }); const J = objN(e, 0, JK);
  ativaJ(e, J, 0, alvoN(e, 'Grizzly Bears')); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar');
  andaAte(e, 'principal2'); igual(e.jogs[1].vida, 40 - 6 - 3, 'Urso 2×3 = 6; Hill Giant normal 3');
});
prova(JK, '−X: X de dano em cada um de até três alvos', () => {
  const e = cena({ campo: [[0, JK, { obj: { marc: { loyalty: 3 } } }], [1, 'Grizzly Bears'], [1, 'Hill Giant']] }); const J = objN(e, 0, JK);
  let k = 0; const quer = [(o: any) => o.jog === 1, (o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears', (o: any) => o.a === 'pronto'];
  const xs: string[] = []; ativaJ(e, J, '-X', (p: any) => { if (p.tipo === 'alvo') return p.ops.findIndex(quer[Math.min(k++, 2)]); if (p.tipo === 'x') { xs.push(p.tipo); return p.ops.findIndex((o: any) => o.v === 2); } return -1; });
  ok(xs.length === 1, 'perguntou o X');
  igual([noCampo(e, 1).includes('Grizzly Bears'), e.jogs[1].vida, J.marc.loyalty], [false, 38, 1], 'X = 2 no oponente e no Urso; o Hill Giant não foi alvo; lealdade 3 − 2');
  ok(noCampo(e, 1).includes('Hill Giant'), 'até três: dois alvos valem');
});
