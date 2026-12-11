// src/motor/testes/prova/banco30-lote19.test.ts — T69 lote 19: banco de 30 por frequência (terrenos-artefato, pontes,
// talismãs, fetch, Academy Ruins, Thopter Foundry, Inventors' Fair). O esperado vem do texto Oracle (cards-db.js).
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj } from './ajuda';

const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const jogaTerreno = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); return objN(e, 0, n); };
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);

// ---------- talismãs ----------
const talisma = (t: string, c1: string, c2: string) => () => {
  const e = cena({ campo: [[0, t]] }); ok(tem(pacotes(e, objN(e, 0, t)), 'C', c1, c2), 'C, ' + c1 + ', ' + c2);
};
prova('Talisman of Creativity', '{T}: {C}; {T}: {U} ou {R} com 1 de dano em você', talisma('Talisman of Creativity', 'U', 'R'));
prova('Talisman of Progress', '{T}: {C}; {T}: {W} ou {U} com 1 de dano em você', talisma('Talisman of Progress', 'W', 'U'));

// ---------- terrenos-artefato ----------
for (const [t, c] of [['Ancient Den', 'W'], ['Great Furnace', 'R'], ['Darksteel Citadel', 'C']] as const)
  prova(t, 'terreno-artefato, entra desvirado; {T}: {' + c + '}', () => {
    const e = cena({ mao: [[0, t]] }); const o = jogaTerreno(e, t); ok(!o.virada, 'desvirado');
    ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Land'), 'artefato e terreno'); ok(tem(pacotes(e, o), c), c);
  });
prova('Darksteel Citadel', 'indestrutível: Naturalize não destrói', () => {
  const e = cena({ campo: [[1, 'Darksteel Citadel'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Naturalize']] });
  joga(e, 'Naturalize', pega(e, 'Darksteel Citadel')); ok(noCampo(e, 1).includes('Darksteel Citadel'), 'continua');
});
prova('Ancient Den', 'sem indestrutível: Naturalize destrói', () => {
  const e = cena({ campo: [[1, 'Ancient Den'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Naturalize']] });
  joga(e, 'Naturalize', pega(e, 'Ancient Den')); ok(!noCampo(e, 1).includes('Ancient Den'), 'destruído');
});
for (const [t, c1, c2] of [['Drossforge Bridge', 'B', 'R'], ['Goldmire Bridge', 'W', 'B']] as const)
  prova(t, 'entra virado; indestrutível; {T}: {' + c1 + '} ou {' + c2 + '}', () => {
    const e = cena({ mao: [[0, t]] }); const o = jogaTerreno(e, t); ok(o.virada, 'virado'); ok(M.temKw(e, o, 'indestrutivel'), 'indestrutível');
    ok(M.temTipo(e, o, 'Artifact'), 'artefato'); o.virada = false; ok(tem(pacotes(e, o), c1, c2), c1 + ' e ' + c2);
  });

// ---------- fetch ----------
prova('Flooded Strand', '{T}, 1 de vida, sacrifica: busca Plains ou Island e põe no campo', () => {
  for (const pede of ['Plains', 'Island']) {
    const e = cena({ campo: [[0, 'Flooded Strand']], mao: [[0, 'Forest']] }); e.por(0, pede, { zona: 'grimorio' });
    M.avancar(e); ativa(e, 'Flooded Strand'); resolveTudo(e); igual(noCampo(e, 0), [pede]); igual(e.jogs[0].vida, 39);
  }
});
prova('Flooded Strand', 'não pega Swamp', () => {
  const e = cena({ campo: [[0, 'Flooded Strand']] }); e.por(0, 'Swamp', { zona: 'grimorio' });
  M.avancar(e); ativa(e, 'Flooded Strand'); resolveTudo(e); ok(!noCampo(e, 0).includes('Swamp'), 'Swamp fica');
});

// ---------- Academy Ruins / Inventors' Fair ----------
prova('Academy Ruins', '{T}: {C}; {1}{U}, {T}: artefato do cemitério vai para o topo do grimório', () => {
  const e = cena({ campo: [[0, 'Academy Ruins'], [0, 'Island'], [0, 'Wastes']] }); ok(tem(pacotes(e, objN(e, 0, 'Academy Ruins')), 'C'), '{C}');
  noCemit(e, 'Sol Ring'); noCemit(e, 'Grizzly Bears');
  M.avancar(e); ativa(e, 'Academy Ruins'); resolveTudo(e, pega(e, 'Sol Ring'));
  const g = e.jogs[0].zonas.grimorio; igual(e.objs[g[g.length - 1]].n, 'Sol Ring'); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'criatura não');
});
prova("Inventors' Fair", 'com três artefatos: {4}, {T}, sacrifica: busca artefato para a mão', () => {
  const e = cena({ campo: [[0, "Inventors' Fair"], [0, 'Sol Ring'], [0, 'Mind Stone'], [0, 'Arcane Signet'], ...terrenos(4, 0, 'Wastes')] });
  e.por(0, 'Skullclamp', { zona: 'grimorio' });
  M.avancar(e); ativa(e, "Inventors' Fair"); resolveTudo(e, pega(e, 'Skullclamp'));
  ok(naZona(e, 0, 'mao').includes('Skullclamp'), 'na mão'); ok(naZona(e, 0, 'cemiterio').includes("Inventors' Fair"), 'sacrificada');
});

// ---------- Thopter Foundry ----------
prova('Thopter Foundry', '{1}, sacrifica artefato não-ficha: Thopter 1/1 voador e 1 de vida', () => {
  const e = cena({ campo: [[0, 'Thopter Foundry'], [0, 'Mind Stone'], [0, 'Wastes']] });
  M.avancar(e); ativa(e, 'Thopter Foundry'); resolveTudo(e, pega(e, 'Mind Stone'));
  const t = fichas(e); igual(t.length, 1); igual([M.poder(e, t[0]), M.resistencia(e, t[0])], [1, 1]); ok(M.temKw(e, t[0], 'voar'), 'voa');
  ok(M.temTipo(e, t[0], 'Artifact'), 'artefato'); igual(e.jogs[0].vida, 41); ok(naZona(e, 0, 'cemiterio').includes('Mind Stone'), 'Mind Stone saiu');
});
