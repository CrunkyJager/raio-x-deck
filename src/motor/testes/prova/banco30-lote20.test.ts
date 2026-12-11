// src/motor/testes/prova/banco30-lote20.test.ts — T69 lote 20: banco de 30 por frequência (pontes, terrenos-artefato,
// Scalding Tarn, criaturas-artefato do Breya/Urza: Strix, Sculptor, Inspector, Thought Monitor, Jhoira, Myr Retriever,
// Solemn, Ornithopter of Paradise). O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, podeConjurar } from './ajuda';

const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const jogaTerreno = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); return objN(e, 0, n); };
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });

// ---------- pontes e terrenos-artefato ----------
for (const [t, c1, c2] of [['Mistvault Bridge', 'U', 'B'], ['Razortide Bridge', 'W', 'U'], ['Rustvale Bridge', 'R', 'W'], ['Silverbluff Bridge', 'U', 'R']] as const)
  prova(t, 'entra virado; indestrutível; artefato; {T}: {' + c1 + '} ou {' + c2 + '}', () => {
    const e = cena({ mao: [[0, t]] }); const o = jogaTerreno(e, t); ok(o.virada, 'virado'); ok(M.temKw(e, o, 'indestrutivel'), 'indestrutível');
    ok(M.temTipo(e, o, 'Artifact'), 'artefato'); o.virada = false; ok(tem(pacotes(e, o), c1, c2), c1 + ' e ' + c2);
  });
for (const [t, c] of [['Seat of the Synod', 'U'], ['Vault of Whispers', 'B']] as const)
  prova(t, 'terreno-artefato, entra desvirado; {T}: {' + c + '}', () => {
    const e = cena({ mao: [[0, t]] }); const o = jogaTerreno(e, t); ok(!o.virada, 'desvirado');
    ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Land'), 'artefato e terreno'); ok(tem(pacotes(e, o), c), c);
  });
prova('Scalding Tarn', '{T}, 1 de vida, sacrifica: busca Island ou Mountain e põe no campo; Forest não', () => {
  for (const pede of ['Island', 'Mountain']) {
    const e = cena({ campo: [[0, 'Scalding Tarn']] }); e.por(0, pede, { zona: 'grimorio' });
    M.avancar(e); ativa(e, 'Scalding Tarn'); resolveTudo(e); igual(noCampo(e, 0), [pede]); igual(e.jogs[0].vida, 39);
  }
  const f = cena({ campo: [[0, 'Scalding Tarn']] }); f.por(0, 'Forest', { zona: 'grimorio' });
  M.avancar(f); ativa(f, 'Scalding Tarn'); resolveTudo(f); ok(!noCampo(f, 0).includes('Forest'), 'Forest fica');
});

// ---------- criaturas-artefato ----------
prova('Baleful Strix', 'voar e toque mortífero; ao entrar compra 1', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Swamp']], mao: [[0, 'Baleful Strix']] }); const m0 = mao(e); joga(e, 'Baleful Strix');
  const s = objN(e, 0, 'Baleful Strix'); ok(s, 'no campo'); ok(M.temKw(e, s, 'voar') && M.temKw(e, s, 'toqueMortifero'), 'voar e toque'); igual(mao(e), m0, 'saiu 1, comprou 1');
});
for (const r of ['Etherium Sculptor', 'Foundry Inspector'])
  prova(r, 'mágica de artefato custa {1} a menos (Mind Stone com 1 terreno); criatura não', () => {
    const e = cena({ campo: [[0, r], [0, 'Wastes']], mao: [[0, 'Mind Stone']] }); ok(podeConjurar(e, 'Mind Stone'), 'Mind Stone por {1}');
    const s = cena({ campo: [[0, 'Wastes']], mao: [[0, 'Mind Stone']] }); ok(!podeConjurar(s, 'Mind Stone'), 'sem ele não');
    const c = cena({ campo: [[0, r], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); ok(!podeConjurar(c, 'Grizzly Bears'), 'Bears segue {1}{G}');
  });
prova('Thought Monitor', 'afinidade: com 4 artefatos custa {2}{U}; voar; ao entrar compra 2', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Darksteel Citadel'), [0, 'Island']], mao: [[0, 'Thought Monitor']] }); ok(podeConjurar(e, 'Thought Monitor'), 'paga com 5');
  const m0 = mao(e); joga(e, 'Thought Monitor'); const t = objN(e, 0, 'Thought Monitor'); ok(t && M.temKw(e, t, 'voar'), 'no campo, voa'); igual(mao(e), m0 + 1, 'saiu 1, comprou 2');
  const s = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Island']], mao: [[0, 'Thought Monitor']] }); ok(!podeConjurar(s, 'Thought Monitor'), 'sem artefatos não');
});
prova('Jhoira, Weatherlight Captain', 'conjurar artefato (histórica) compra 1; criatura comum não', () => {
  const e = cena({ campo: [[0, 'Jhoira, Weatherlight Captain'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Forest']], mao: [[0, 'Mind Stone'], [0, 'Grizzly Bears']] });
  const m0 = mao(e); joga(e, 'Mind Stone'); igual(mao(e), m0, 'Mind Stone: saiu 1, comprou 1');
  joga(e, 'Grizzly Bears'); igual(mao(e), m0 - 1, 'Bears não compra');
});
prova('Myr Retriever', 'morre: outro artefato do seu cemitério volta à mão', () => {
  const e = cena({ campo: [[0, 'Myr Retriever'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); noCemit(e, 'Sol Ring'); noCemit(e, 'Grizzly Bears');
  joga(e, 'Lightning Bolt', ou(pega(e, 'Myr Retriever'), pega(e, 'Sol Ring')));
  ok(naZona(e, 0, 'cemiterio').includes('Myr Retriever'), 'morreu'); ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'Sol Ring voltou');
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'criatura não');
});
prova('Solemn Simulacrum', 'entra: pode buscar terreno básico e pôr virado', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, 'Solemn Simulacrum']] }); e.por(0, 'Forest', { zona: 'grimorio' });
  joga(e, 'Solemn Simulacrum', ou(sim, pega(e, 'Forest'))); const f = objN(e, 0, 'Forest'); ok(f, 'Forest no campo'); ok(f.virada, 'virado');
});
prova('Solemn Simulacrum', 'morre: pode comprar 1', () => {
  const e = cena({ campo: [[0, 'Solemn Simulacrum'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); const m0 = mao(e);
  joga(e, 'Lightning Bolt', ou(sim, pega(e, 'Solemn Simulacrum'))); ok(naZona(e, 0, 'cemiterio').includes('Solemn Simulacrum'), 'morreu'); igual(mao(e), m0, 'Bolt saiu, comprou 1');
});
prova('Ornithopter of Paradise', 'voar; {T}: mana de qualquer cor', () => {
  const e = cena({ campo: [[0, 'Ornithopter of Paradise']] }); const o = objN(e, 0, 'Ornithopter of Paradise'); ok(M.temKw(e, o, 'voar'), 'voa');
  ok(tem(pacotes(e, o), 'W', 'U', 'B', 'R', 'G'), 'cinco cores');
});

// ---------- Moonsnare Prototype (conserto-lacunas-1 @ 4ed10c92) ----------
/** canaliza da mão em Hill Giant do oponente; o DONO responde a pergunta 'noTopo' (sim = topo, não = fundo) */
const moonsnare = (resp: 'sim' | 'nao') => {
  const e = cena({ campo: [[0, 'Island'], ...terrenos(4, 0, 'Wastes'), [1, 'Hill Giant']], mao: [[0, 'Moonsnare Prototype']] }); const quem: number[] = [];
  M.avancar(e); ativa(e, 'Moonsnare Prototype');
  resolveTudo(e, ou(pega(e, 'Hill Giant'), (p: any) => p.tipo === 'talvez' ? (quem.push(p.j ?? p.jog ?? -1), p.ops.findIndex((o: any) => o.a === resp)) : -1));
  ok(!noCampo(e, 1).includes('Hill Giant'), 'saiu do campo'); ok(naZona(e, 0, 'cemiterio').includes('Moonsnare Prototype'), 'descartada');
  return { e, g: e.jogs[1].zonas.grimorio.map((id: number) => e.objs[id].n), quem };
};
prova('Moonsnare Prototype', 'canalizar {4}{U}: o dono escolhe topo', () => { const { g } = moonsnare('sim'); igual(g[g.length - 1], 'Hill Giant'); });
prova('Moonsnare Prototype', 'canalizar {4}{U}: o dono escolhe fundo', () => { const { g } = moonsnare('nao'); igual(g[0], 'Hill Giant'); });
prova('Moonsnare Prototype', '{T}, vire um artefato ou criatura sua desvirada: {C} (paga Sol Ring)', () => {
  const e = cena({ campo: [[0, 'Moonsnare Prototype'], [0, 'Ornithopter']], mao: [[0, 'Sol Ring']] }); ok(podeConjurar(e, 'Sol Ring'), 'com Ornithopter paga');
  const s = cena({ campo: [[0, 'Moonsnare Prototype']], mao: [[0, 'Sol Ring']] }); ok(!podeConjurar(s, 'Sol Ring'), 'sozinha não');
});
prova('Moonsnare Prototype', 'cada {C} vira a Moonsnare E outra permanente: 2 Moonsnare + Ornithopter dão só {C} (Sol Ring sim, Mind Stone não)', () => {
  const e = cena({ campo: [[0, 'Moonsnare Prototype'], [0, 'Moonsnare Prototype'], [0, 'Ornithopter']], mao: [[0, 'Sol Ring'], [0, 'Mind Stone']] });
  ok(podeConjurar(e, 'Sol Ring'), 'Sol Ring'); ok(!podeConjurar(e, 'Mind Stone'), 'Mind Stone ({2}) não');
});
