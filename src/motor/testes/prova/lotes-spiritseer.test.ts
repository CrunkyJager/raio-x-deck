// src/motor/testes/prova/lotes-spiritseer.test.ts — T69: prova das cartas que o SPIRITSEER escreveu/consertou (lote a lote).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, conj, ativa, resolveTudo, naZona, noCampo, objN, respE, terrenos, ate, atacaCom, fecha, andaAte } from './ajuda';

const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const joga = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, sim); };

// ---------- lote 91: entram só sacrificando o terreno pedido (substituição, 614.1c) ----------
for (const [carta, pede, desvirada] of [['Kjeldoran Outpost', 'Plains', false], ['Heart of Yavimaya', 'Forest', false],
  ['Balduvian Trading Post', 'Mountain', true], ['Soldevi Excavations', 'Island', true]] as const) {
  prova(carta, `sem ${pede}${desvirada ? ' desvirada' : ''}: vai ao cemitério; com: sacrifica e entra`, () => {
    const e = cena({ campo: [[0, 'Wastes']], mao: [[0, carta]] });
    joga(e, carta);
    igual(naZona(e, 0, 'cemiterio'), [carta], 'sem o terreno pedido'); ok(!noCampo(e).includes(carta), 'não entrou');
    if (desvirada) {
      const v = cena({ campo: [[0, pede, { virada: true }]], mao: [[0, carta]] });
      joga(v, carta);
      igual(naZona(v, 0, 'cemiterio'), [carta], `${pede} virada não serve`); ok(noCampo(v).includes(pede), `${pede} fica`);
    }
    const f = cena({ campo: [[0, pede]], mao: [[0, carta]] });
    joga(f, carta);
    igual(noCampo(f, 0), [carta], `sacrificou a ${pede}`); igual(naZona(f, 0, 'cemiterio'), [pede]);
  });
}
prova('Balduvian Trading Post', '{T}: {C}{R}', () => {
  const e = cena({ campo: [[0, 'Balduvian Trading Post']], mao: [[0, 'Forest']] });
  M.avancar(e); respE(e, o => o.a === 'mana' && e.objs[o.id].n === 'Balduvian Trading Post'); resolveTudo(e);
  igual([e.jogs[0].reserva.C, e.jogs[0].reserva.R], [1, 1]);
});
prova('Soldevi Excavations', '{T}: {C}{U}', () => {
  const e = cena({ campo: [[0, 'Soldevi Excavations']], mao: [[0, 'Forest']] });
  M.avancar(e); respE(e, o => o.a === 'mana' && e.objs[o.id].n === 'Soldevi Excavations'); resolveTudo(e);
  igual([e.jogs[0].reserva.C, e.jogs[0].reserva.U], [1, 1]);
});
prova('Kjeldoran Outpost', '{1}{W}, {T}: ficha 1/1 Soldado', () => {
  const e = cena({ campo: [[0, 'Kjeldoran Outpost'], [0, 'Plains'], [0, 'Plains']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Kjeldoran Outpost', e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Kjeldoran Outpost').length - 1); resolveTudo(e);
  igual(noCampo(e, 0).filter(n => /^Soldier/.test(n)).length, 1, noCampo(e, 0).join());
  const s = objN(e, 0, noCampo(e, 0).find(n => /^Soldier/.test(n))!); igual([M.poder(e, s), M.resistencia(e, s)], [1, 1]);
});

// ---------- lote 92: "Add {R}{R}{R}" e afins dão TODAS as manas ----------
prova('Rapturous Moment', 'compra 3, descarta 2, adiciona {U}{U}{R}{R}{R}', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), ...terrenos(3)], mao: [[0, 'Rapturous Moment']] });
  M.avancar(e); conj(e, 'Rapturous Moment'); resolveTudo(e);
  igual(e.jogs[0].zonas.mao.length, 1); igual(e.jogs[0].zonas.cemiterio.length, 3);
  igual([e.jogs[0].reserva.U, e.jogs[0].reserva.R], [2, 3]);
});
prova('Chandra, Flameshaper', '+2: adiciona {R}{R}{R} e exila o topo 3, escolhe uma para jogar neste turno', () => {
  const e = cena({ campo: [[0, 'Chandra, Flameshaper']], mao: [[0, 'Forest']] });
  const c = objN(e, 0, 'Chandra, Flameshaper'); const l0 = c.marc.loyalty;
  M.avancar(e); ativa(e, 'Chandra, Flameshaper', 0); resolveTudo(e);
  igual(c.marc.loyalty - l0, 2); igual(e.jogs[0].reserva.R, 3); igual(e.jogs[0].zonas.exilio.length, 3);
});
prova('Chandra, Heart of Fire', '−9: adiciona seis {R}', () => {
  const e = cena({ campo: [[0, 'Chandra, Heart of Fire', { obj: { marc: { loyalty: 9 } } }]], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Chandra, Heart of Fire', 2); resolveTudo(e);
  igual(e.jogs[0].reserva.R, 6);
});
reprovada('Chandra, Heart of Fire', '−9: exila as instantâneas/feitiços vermelhos do cemitério e grimório e pode conjurá-las neste turno', 'só a mana está escrita; a busca/exílio/conjurar das instantâneas e feitiços vermelhos não (banco: "falta")', () => {
  const e = cena({ campo: [[0, 'Chandra, Heart of Fire', { obj: { marc: { loyalty: 9 } } }]], mao: [[0, 'Forest']] });
  e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
  M.avancar(e); const ks = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Chandra, Heart of Fire').length;
  ativa(e, 'Chandra, Heart of Fire', ks - 1); resolveTudo(e, p => p.tipo === 'escolherVarios' || p.tipo === 'varios' ? 0 : -1);
  igual(e.jogs[0].reserva.R, 6);
  ok(naZona(e, 0, 'exilio').includes('Lightning Bolt'), 'Bolt exilado: ' + naZona(e, 0, 'exilio'));
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'), 'pode conjurar o Bolt');
});
prova('Jaya Ballard', '+1: {R}{R}{R} só para instantânea/feitiço', () => {
  const e = cena({ campo: [[0, 'Jaya Ballard']], mao: [[0, 'Lightning Bolt'], [0, 'Goblin Guide']] });
  M.avancar(e); ativa(e, 'Jaya Ballard', 0); resolveTudo(e);
  const nomes = e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n);
  ok(nomes.includes('Lightning Bolt'), 'Bolt com a mana da Jaya'); ok(!nomes.includes('Goblin Guide'), 'criatura não');
  conj(e, 'Lightning Bolt'); resolveTudo(e, p => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[1].vida, 37); if (!e.perg) M.avancar(e);
  const n2 = e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n);
  ok(!n2.includes('Goblin Guide'), 'sobrou {R}{R} mas só serve a instantânea/feitiço');
});
prova('Colossal Plow', 'ao atacar: {W}{W}{W} que não some ao trocar de passo, e ganha 3', () => {
  const e = cena({ campo: [[0, 'Colossal Plow'], [0, 'Colossal Dreadmaw']] });
  M.avancar(e); ativa(e, 'Colossal Plow'); resolveTudo(e);
  ok(M.temTipo(e, objN(e, 0, 'Colossal Plow'), 'Creature'), 'tripulado');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Colossal Plow')); fecha(e, 'atacar');
  andaAte(e, 'principal2', p => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(e.jogs[0].vida, 43); igual(e.jogs[1].vida, 34); igual(e.jogs[0].reserva.W, 3, 'WWW ainda no 2º principal');
});
