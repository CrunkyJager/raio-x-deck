// src/motor/testes/prova/banco30-lote27.test.ts — T69 lote 27: banco de 30 por frequência (landfall: mana, vida, fichas,
// marcadores, roubo; terreno extra por turno e do topo/cemitério; terrenos que devolvem outro à mão; compra e remoção avulsas:
// Howling Mine, Night's Whisper, Sheoldred, Go for the Throat, Mortify).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, andaAte, mais1 } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
/** joga o terreno `n` (da mão, do topo ou do cemitério: o que aparecer como opção 'terreno') */
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg && !e.fim) M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
/** a cena põe um Ornithopter (custo 0) na mão quando precisa: sem nada a fazer, o motor passa a vez sozinho e a reserva/turno se perdem */
const podeTerreno = (e: any, n?: string, zona?: string) => { if (!e.perg && !e.fim) M.avancar(e); ok(e.turno.ativo === 0 && e.perg?.tipo === 'acao', 'a vez saiu de mim'); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'terreno' && (!n || e.objs[o.id].n === n) && (!zona || e.objs[o.id].zona === zona)); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const terrenosDe = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const vidas = (e: any) => e.jogs.map((J: any) => J.vida);
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const reserva = (e: any, j = 0) => Object.values(e.jogs[j].reserva || {}).reduce((a: number, b: any) => a + (+b || 0), 0);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);

// ---------- landfall ----------
prova('Lotus Cobra', 'terreno seu entra: uma mana de qualquer cor', () => {
  const e = cena({ campo: [[0, 'Lotus Cobra']], mao: [[0, 'Forest'], [0, 'Ornithopter']] }); jogaTerreno(e, 'Forest'); igual(e.turno.passo, 'principal1'); igual(reserva(e), 1, 'uma mana na reserva');
});
prova('Courser of Kruphix', 'terreno seu entra: ganha 1; pode jogar terreno do topo do grimório', () => {
  const e = cena({ campo: [[0, 'Courser of Kruphix']] }); ok(podeTerreno(e, 'Wastes', 'grimorio'), 'Wastes do topo é jogável');
  jogaTerreno(e, 'Wastes'); igual(e.jogs[0].vida, 41); igual(terrenosDe(e).length, 1, 'Wastes no campo');
  const s = cena({ campo: [[0, 'Courser of Kruphix']], mao: [[0, 'Ornithopter']] }); noGrim(s, 'Grizzly Bears'); ok(!podeTerreno(s, undefined, 'grimorio'), 'topo não terreno: nada');
});
prova('Tireless Tracker', 'terreno seu entra: Pista; sacrificou Pista: +1/+1 nele', () => {
  const e = cena({ campo: [[0, 'Tireless Tracker'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Forest']] }); jogaTerreno(e, 'Forest');
  igual(fichas(e).map((o: any) => o.n), ['Clue']); const m0 = mao(e);
  ativa(e, 'Clue'); resolveTudo(e); igual(mao(e), m0 + 1, 'Pista comprou'); igual(mais1(objN(e, 0, 'Tireless Tracker')), 1, '+1/+1');
});
prova('Rampaging Baloths', 'atropelar; terreno seu entra: Fera 4/4', () => {
  const e = cena({ campo: [[0, 'Rampaging Baloths']], mao: [[0, 'Forest']] }); ok(M.temKw(e, objN(e, 0, 'Rampaging Baloths'), 'atropelar'), 'atropelar');
  jogaTerreno(e, 'Forest'); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [4, 4]);
});
prova('Emeria Angel', 'voar; terreno seu entra: pode criar Pássaro 1/1 que voa', () => {
  const e = cena({ campo: [[0, 'Emeria Angel']], mao: [[0, 'Plains']] }); ok(M.temKw(e, objN(e, 0, 'Emeria Angel'), 'voar'), 'voa');
  jogaTerreno(e, 'Plains', sim); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]); ok(M.temKw(e, f[0], 'voar'), 'Pássaro voa');
});
prova('Omnath, Locus of Rage', 'terreno seu entra: Elemental 5/5; Elemental seu morre: 3 de dano em qualquer alvo', () => {
  const e = cena({ campo: [[0, 'Omnath, Locus of Rage'], ...terrenos(2, 0, 'Swamp')], mao: [[0, 'Forest'], [0, 'Go for the Throat']] });
  jogaTerreno(e, 'Forest'); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [5, 5]);
  joga(e, 'Go for the Throat', ou((p: any) => p.tipo === 'alvo' && p.ops.some((o: any) => o.o === f[0].id) ? p.ops.findIndex((o: any) => o.o === f[0].id) : -1, alvoJ(1)));
  igual(fichas(e).length, 0, 'ficha morreu'); igual(e.jogs[1].vida, 37, '3 no oponente');
});
prova('Omnath, Locus of the Roil', 'entra: dano igual ao nº de Elementais seus; terreno entra: +1/+1 em Elemental alvo seu', () => {
  const e = cena({ campo: [...['Forest', 'Island', 'Mountain', 'Wastes'].map(n => [0, n]), [0, 'Risen Reef']], mao: [[0, 'Omnath, Locus of the Roil'], [0, 'Forest']] });
  noGrim(e, 'Grizzly Bears');   // gatilho da Risen Reef (Omnath é Elemental) pega carta não terreno para a mão
  joga(e, 'Omnath, Locus of the Roil', alvoJ(1)); igual(e.jogs[1].vida, 38, 'Omnath + Risen Reef = 2');
  jogaTerreno(e, 'Forest', alvoN(e, 'Omnath, Locus of the Roil')); igual(mais1(objN(e, 0, 'Omnath, Locus of the Roil')), 1);
});
prova('Risen Reef', 'Elemental seu entra: olha o topo; terreno pode entrar virado, senão vai à mão', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Wastes']], mao: [[0, 'Risen Reef']] }); joga(e, 'Risen Reef', sim);   // topo: Wastes
  const ts = terrenosDe(e); igual(ts.length, 4, 'Wastes do topo entrou'); ok(ts.filter((o: any) => o.virada).length >= 1, 'virado');
  const s = cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Wastes']], mao: [[0, 'Risen Reef']] }); noGrim(s, 'Grizzly Bears'); joga(s, 'Risen Reef');
  ok(naZona(s, 0, 'mao').includes('Grizzly Bears'), 'não terreno: vai à mão');
});
prova('Roil Elemental', 'voar; terreno seu entra: pode ganhar controle de criatura alvo', () => {
  const e = cena({ campo: [[0, 'Roil Elemental'], [1, 'Hill Giant']], mao: [[0, 'Island']] }); ok(M.temKw(e, objN(e, 0, 'Roil Elemental'), 'voar'), 'voa');
  jogaTerreno(e, 'Island', ou(sim, alvoN(e, 'Hill Giant'))); ok(noCampo(e, 0).includes('Hill Giant'), 'Hill Giant agora é meu');
});
prova('Retreat to Coralhelm', 'terreno seu entra: desvira criatura alvo (ou vidência 1)', () => {
  const e = cena({ campo: [[0, 'Retreat to Coralhelm'], [0, 'Grizzly Bears', { virada: true }]], mao: [[0, 'Island']] });
  jogaTerreno(e, 'Island', ou((p: any) => p.tipo === 'modo' ? 1 : -1, sim, alvoN(e, 'Grizzly Bears')));   // modos: virar, desvirar, vidência
  ok(!objN(e, 0, 'Grizzly Bears').virada, 'urso desvirado');
});
prova('Valakut Exploration', 'terreno seu entra: exila o topo e pode jogá-lo', () => {
  const e = cena({ campo: [[0, 'Valakut Exploration'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Mountain']] }); noGrim(e, 'Hill Giant');
  jogaTerreno(e, 'Mountain'); ok(naZona(e, 0, 'exilio').includes('Hill Giant'), 'Hill Giant exilado');
  joga(e, 'Hill Giant'); ok(noCampo(e, 0).includes('Hill Giant'), 'conjurado do exílio');
});
reprovada('Valakut Exploration', 'no seu passo final, as exiladas por ela vão ao cemitério e causam esse tanto de dano a cada oponente',
  'com Hill Giant exilado pelo landfall, no meu passo final o gatilho não dispara: o se {existe lembrada no exílio} do gat de fase não acha as exiladas (a ligação 607 entre os dois gatilhos não é guardada)', () => {
  const e = cena({ campo: [[0, 'Valakut Exploration']], mao: [[0, 'Mountain'], [0, 'Ornithopter']] }); noGrim(e, 'Hill Giant');
  jogaTerreno(e, 'Mountain'); ok(naZona(e, 0, 'exilio').includes('Hill Giant'), 'Hill Giant exilado');
  andaAte(e, 'final'); igual(e.turno.ativo, 0, 'meu passo final'); if (!e.perg) M.avancar(e); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'foi ao cemitério'); igual(e.jogs[1].vida, 39, '1 de dano');
});
prova('Mossborn Hydra', 'atropelar; entra com +1/+1; terreno seu entra: dobra os marcadores', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, 'Mossborn Hydra'], [0, 'Forest']] }); joga(e, 'Mossborn Hydra');
  const h = objN(e, 0, 'Mossborn Hydra'); igual(mais1(h), 1); ok(M.temKw(e, h, 'atropelar'), 'atropelar');
  jogaTerreno(e, 'Forest'); igual(mais1(h), 2, 'dobrou');
});
prova('Ancient Greenwarden', 'alcance; joga terreno do cemitério; gatilho de terreno entrando dispara mais uma vez', () => {
  const e = cena({ campo: [[0, 'Ancient Greenwarden'], [0, 'Rampaging Baloths']] }); noCemit(e, 'Forest');
  ok(M.temKw(e, objN(e, 0, 'Ancient Greenwarden'), 'alcance'), 'alcance'); ok(podeTerreno(e, 'Forest', 'cemiterio'), 'Forest do cemitério');
  jogaTerreno(e, 'Forest'); igual(fichas(e).length, 2, 'duas Feras');
});
prova('Aesi, Tyrant of Gyre Strait', 'terreno extra por turno; terreno seu entra: pode comprar 1', () => {
  const e = cena({ campo: [[0, 'Aesi, Tyrant of Gyre Strait']], mao: [[0, 'Forest'], [0, 'Island'], [0, 'Plains'], [0, 'Ornithopter']] });
  jogaTerreno(e, 'Forest', sim); igual(mao(e), 4, 'comprou 1 (3 + 1)'); jogaTerreno(e, 'Island', sim);
  igual(terrenosDe(e).length, 2, 'dois terrenos no turno'); ok(!podeTerreno(e), 'terceiro não');
});
prova('Springheart Nantuko', 'sem estar anexada: terreno seu entra cria Inseto 1/1', () => {
  const e = cena({ campo: [[0, 'Springheart Nantuko']], mao: [[0, 'Forest']] }); jogaTerreno(e, 'Forest');
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]);
});

// ---------- terreno extra / de outro lugar ----------
prova('Azusa, Lost but Seeking', 'dois terrenos adicionais por turno (três no total)', () => {
  const e = cena({ campo: [[0, 'Azusa, Lost but Seeking']], mao: [[0, 'Forest'], [0, 'Island'], [0, 'Plains'], [0, 'Swamp'], [0, 'Ornithopter']] });
  for (const n of ['Forest', 'Island', 'Plains']) jogaTerreno(e, n); igual(terrenosDe(e).length, 3); ok(!podeTerreno(e), 'quarto não');
});
prova('Exploration', 'um terreno adicional por turno', () => {
  const e = cena({ campo: [[0, 'Exploration']], mao: [[0, 'Forest'], [0, 'Island'], [0, 'Plains'], [0, 'Ornithopter']] });
  jogaTerreno(e, 'Forest'); jogaTerreno(e, 'Island'); igual(terrenosDe(e).length, 2); ok(!podeTerreno(e), 'terceiro não');
});
prova('Explore', 'terreno adicional neste turno e compra 1', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Explore'], [0, 'Island'], [0, 'Plains']] }); joga(e, 'Explore');
  igual(mao(e), 3, 'comprou 1'); jogaTerreno(e, 'Island'); jogaTerreno(e, 'Plains'); igual(terrenosDe(e).length, 4, 'dois terrenos no turno');
});
prova('Ramunap Excavator', 'joga terrenos do cemitério', () => {
  const e = cena({ campo: [[0, 'Ramunap Excavator']] }); noCemit(e, 'Forest'); ok(podeTerreno(e, 'Forest', 'cemiterio'), 'oferecido');
  jogaTerreno(e, 'Forest'); ok(noCampo(e, 0).includes('Forest'), 'Forest no campo');
  const s = cena({ mao: [[0, 'Ornithopter']] }); noCemit(s, 'Forest'); ok(!podeTerreno(s, 'Forest', 'cemiterio'), 'sem ela, não');
});
prova('Growth Spiral', 'compra 1 e pode pôr terreno da mão no campo', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island']], mao: [[0, 'Growth Spiral'], [0, 'Plains']] });
  joga(e, 'Growth Spiral', ou(sim, pega(e, 'Plains'))); ok(noCampo(e, 0).includes('Plains'), 'Plains entrou'); igual(mao(e), 1, 'comprou 1 (Plains saiu)');
});
prova('Scapeshift', 'sacrifica N terrenos e busca N terrenos, que entram virados', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, 'Scapeshift']] }); noGrim(e, 'Mountain'); noGrim(e, 'Island');
  joga(e, 'Scapeshift', (p: any) => p.tipo === 'sacrificar' ? p.ops.findIndex((o: any) => o.a === 'sacrificar') : -1);   // sacrifica as quatro
  igual(terrenosDe(e).length, 4, 'quatro terrenos de novo'); ok(terrenosDe(e).every((o: any) => o.virada), 'todos virados');
  igual(naZona(e, 0, 'cemiterio').filter(n => n === 'Forest').length, 4, 'as quatro Forests sacrificadas');
});
prova('Splendid Reclamation', 'devolve todos os terrenos do cemitério ao campo virados', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, 'Splendid Reclamation']] }); noCemit(e, 'Island'); noCemit(e, 'Plains'); noCemit(e, 'Hill Giant');
  joga(e, 'Splendid Reclamation'); ok(objN(e, 0, 'Island')?.virada && objN(e, 0, 'Plains')?.virada, 'Island e Plains virados no campo');
  ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'não terreno fica');
});

// ---------- terrenos ----------
prova('Fabled Passage', '{T}, sacrifica: busca básico virado; com 4+ terrenos, desvira', () => {
  const e = cena({ campo: [[0, 'Fabled Passage']] }); M.avancar(e); ativa(e, 'Fabled Passage'); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes('Fabled Passage'), 'sacrificado'); ok(objN(e, 0, 'Wastes')?.virada, 'Wastes virado (1 terreno)');
  const s = cena({ campo: [[0, 'Fabled Passage'], ...terrenos(3, 0, 'Forest')] }); M.avancar(s); ativa(s, 'Fabled Passage'); resolveTudo(s);
  ok(objN(s, 0, 'Wastes') && !objN(s, 0, 'Wastes').virada, '4 terrenos: Wastes desvirado');
});
for (const [t, a, b] of [['Boros Garrison', 'R', 'W'], ['Simic Growth Chamber', 'G', 'U']]) {
  prova(t, `entra virado; devolve um terreno seu à mão; {${a}}{${b}}`, () => {
    const e = cena({ campo: [[0, 'Forest']], mao: [[0, t]] }); jogaTerreno(e, t, pega(e, 'Forest'));
    const o = objN(e, 0, t); ok(o.virada, 'virado'); ok(naZona(e, 0, 'mao').includes('Forest'), 'Forest voltou à mão');
    o.virada = false; ok(pacotes(e, o).some((p: any) => p[a] >= 1 && p[b] >= 1), `{${a}}{${b}} juntos`);
  });
}

// ---------- vida, compra e remoção ----------
prova('Essence Warden', 'outra criatura entra (de qualquer um): ganha 1', () => {
  const e = cena({ campo: [[0, 'Essence Warden'], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); joga(e, 'Grizzly Bears'); igual(e.jogs[0].vida, 41);
  const s = cena({ campo: [[0, 'Essence Warden'], [0, 'Rampaging Baloths']], mao: [[0, 'Forest']] }); jogaTerreno(s, 'Forest'); igual(s.jogs[0].vida, 41, 'ficha também');
});
prova('Howling Mine', 'no passo de compra de cada jogador, se desvirada, ele compra mais 1', () => {
  const e = cena({ campo: [[0, 'Howling Mine']], passo: 'final' }); e.turno.ativo = 1; andaAte(e, 'principal1'); igual(mao(e), 2, 'eu compro 2');
  const s = cena({ campo: [[0, 'Howling Mine']], passo: 'final' }); andaAte(s, 'principal1'); igual(mao(s, 1), 2, 'o oponente também');
  const v = cena({ campo: [[0, 'Howling Mine', { virada: true }]], passo: 'final' }); v.turno.ativo = 1; andaAte(v, 'compra'); objN(v, 0, 'Howling Mine').virada = true; andaAte(v, 'principal1');
  igual(mao(v), 1, 'virada: não');
});
prova('Night\'s Whisper', 'compra 2 e perde 2', () => {
  const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, 'Night\'s Whisper']] }); joga(e, 'Night\'s Whisper'); igual(mao(e), 2); igual(e.jogs[0].vida, 38);
});
prova('Sheoldred, the Apocalypse', 'toque mortífero; você compra: +2; oponente compra: −2', () => {
  const e = cena({ campo: [[0, 'Sheoldred, the Apocalypse'], ...terrenos(2, 0, 'Swamp')], mao: [[0, 'Night\'s Whisper']] });
  ok(M.temKw(e, objN(e, 0, 'Sheoldred, the Apocalypse'), 'toqueMortifero'), 'toque mortífero');
  joga(e, 'Night\'s Whisper'); igual(e.jogs[0].vida, 42, '−2 + 2×2');
  const s = cena({ campo: [[0, 'Sheoldred, the Apocalypse']], passo: 'final' }); andaAte(s, 'principal1'); igual(s.jogs[1].vida, 38, 'oponente comprou 1');
});
prova('Go for the Throat', 'destrói criatura alvo que não é artefato', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [1, 'Hill Giant'], [1, 'Ornithopter']], mao: [[0, 'Go for the Throat']] }); M.avancar(e); conj(e, 'Go for the Throat');
  if (e.perg && e.perg.tipo === 'alvo') ok(!e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === 'Ornithopter'), 'Ornithopter (artefato) não é alvo');
  resolveTudo(e, alvoN(e, 'Hill Giant')); igual(noCampo(e, 1), ['Ornithopter']);
});
prova('Mortify', 'destrói criatura ou encantamento alvo', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Swamp'], [0, 'Wastes'], [1, 'Exploration']], mao: [[0, 'Mortify']] }); joga(e, 'Mortify', alvoN(e, 'Exploration'));
  ok(naZona(e, 1, 'cemiterio').includes('Exploration'), 'encantamento destruído');
  const s = cena({ campo: [[0, 'Plains'], [0, 'Swamp'], [0, 'Wastes'], [1, 'Hill Giant']], mao: [[0, 'Mortify']] }); joga(s, 'Mortify', alvoN(s, 'Hill Giant'));
  ok(naZona(s, 1, 'cemiterio').includes('Hill Giant'), 'criatura destruída');
});
