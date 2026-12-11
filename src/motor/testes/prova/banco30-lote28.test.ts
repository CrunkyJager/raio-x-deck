// src/motor/testes/prova/banco30-lote28.test.ts — T69 lote 28: banco de 30 por frequência (terrenos de duas/três cores,
// filtro e entrada condicional; mágicas Izzet: Flame of Anor, Expressive Iteration, Jeska's Will, Niv-Mizzet, Hullbreaker;
// remoção avulsa; os Hobbits da Comida: Banquet Guests, Feasting Hobbit, Rapacious Guest, Prize Pig, Innkeeper, Pony).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || /n[ãa]o/i.test(JSON.stringify(o))) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG28;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, loga(f)); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg && !e.fim) M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
/** os modos vêm um por pergunta (a segunda traz 'pronto'): pega o primeiro de `ms` ainda oferecido, senão 'pronto' */
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const comidas = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Food');
const comida = (e: any, j = 0) => M.criarFicha(e, j, { nome: 'Food' } as any);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const reserva = (e: any, j = 0) => e.jogs[j].reserva || {};
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const entraVirado = (n: string, campo: any[] = []) => { const e = cena({ campo, mao: [[0, n]] }); jogaTerreno(e, n); ok(objN(e, 0, n).virada, 'entra virado'); return e; };
const entraDesvirado = (n: string, campo: any[] = [], f = (_p: any) => -1, mao2: any[] = []) => { const e = cena({ campo, mao: [[0, n], ...mao2] }); jogaTerreno(e, n, f); ok(!objN(e, 0, n).virada, 'entra desvirado'); return e; };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const desvira = (o: any) => Object.assign(o, { virada: false });

// ---------- terrenos ----------
prova('Graypelt Refuge', 'entra virado; entra: ganha 1; {G} ou {W}', () => {
  const e = entraVirado('Graypelt Refuge'); igual(e.jogs[0].vida, 41); ok(tem(pacotes(e, desvira(objN(e, 0, 'Graypelt Refuge'))), 'G', 'W'), 'G e W');
});
prova('Scoured Barrens', 'entra virado; entra: ganha 1; {W} ou {B}', () => {
  const e = entraVirado('Scoured Barrens'); igual(e.jogs[0].vida, 41); ok(tem(pacotes(e, desvira(objN(e, 0, 'Scoured Barrens'))), 'W', 'B'), 'W e B');
});
prova('Sandsteppe Citadel', 'entra virado; {W}, {B} ou {G}', () => {
  const e = entraVirado('Sandsteppe Citadel'); ok(tem(pacotes(e, desvira(objN(e, 0, 'Sandsteppe Citadel'))), 'W', 'B', 'G'), 'W, B e G');
});
prova('Scattered Groves', 'Floresta Planície; entra virado; {G} ou {W}; ciclagem {2}', () => {
  const e = entraVirado('Scattered Groves'); const g = objN(e, 0, 'Scattered Groves'); ok(M.temTipo(e, g, 'Land'), 'terreno');
  ok(['Forest', 'Plains'].every(s => (M.dadoDe(e, g).sub || []).includes(s)), 'Forest e Plains'); ok(tem(pacotes(e, desvira(g)), 'G', 'W'), 'G e W');
  const c = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, 'Scattered Groves']] }); ciclar(c, 'Scattered Groves');
  ok(naZona(c, 0, 'cemiterio').includes('Scattered Groves'), 'ciclou'); igual(mao(c), 1, 'comprou 1');
});
prova('Murmuring Bosk', 'Floresta; revelar Treefolk da mão ou entra virado; {W} ou {B} com 1 de dano', () => {
  const e = entraVirado('Murmuring Bosk'); const b = desvira(objN(e, 0, 'Murmuring Bosk')); ok(tem(pacotes(e, b), 'G', 'W', 'B'), 'G, W e B');
  const t = cena({ mao: [[0, 'Murmuring Bosk'], [0, 'Faeburrow Elder']] }); jogaTerreno(t, 'Murmuring Bosk', ou(sim, pega(t, 'Faeburrow Elder'))); ok(!objN(t, 0, 'Murmuring Bosk').virada, 'revelou Treefolk: desvirado');
});
prova('Stormcarved Coast', 'entra virado se não controla outros dois terrenos; {U} ou {R}', () => {
  entraVirado('Stormcarved Coast', [[0, 'Island']]); const e = entraDesvirado('Stormcarved Coast', [[0, 'Island'], [0, 'Mountain']]);
  ok(tem(pacotes(e, objN(e, 0, 'Stormcarved Coast')), 'U', 'R'), 'U e R');
});
prova('Mistrise Village', 'entra virado se não controla Montanha ou Floresta; {U}', () => {
  entraVirado('Mistrise Village', [[0, 'Island']]); const e = entraDesvirado('Mistrise Village', [[0, 'Mountain']]);
  ok(tem(pacotes(e, objN(e, 0, 'Mistrise Village')), 'U'), 'U');
});
prova('Cascade Bluffs', '{C}; {U/R},{T}: {U}{U}, {U}{R} ou {R}{R}', () => {
  const e = cena({ campo: [[0, 'Cascade Bluffs'], [0, 'Island'], [0, 'Wastes'], [0, 'Ornithopter']], mao: [[0, 'Cackling Counterpart']] }); ok(tem(pacotes(e, objN(e, 0, 'Cascade Bluffs')), 'C'), 'C');
  ok(podeConjurar(e, 'Cackling Counterpart'), 'Island paga o {U/R} e a Bluffs dá {U}{U}: {1}{U}{U} cabe');
  const s = cena({ campo: [[0, 'Cascade Bluffs'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Ornithopter']], mao: [[0, 'Cackling Counterpart'], [0, 'Ornithopter']] }); ok(!podeConjurar(s, 'Cackling Counterpart'), 'sem quem pague o filtro: não cabe');
});
prova('Access Tunnel', '{C}; {3},{T}: criatura alvo de poder 3 ou menos não pode ser bloqueada', () => {
  const e = cena({ campo: [[0, 'Access Tunnel'], ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears'], [0, 'Rampaging Baloths'], [1, 'Hill Giant']] });
  ok(tem(pacotes(e, objN(e, 0, 'Access Tunnel')), 'C'), 'C');
  let alvos: string[] = []; ok(M.bloqueiaEste(e, objN(e, 1, 'Hill Giant'), objN(e, 0, 'Grizzly Bears')), 'antes, bloqueável'); ativa(e, 'Access Tunnel');
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, 'Grizzly Bears')(p); } return -1; });
  ok(alvos.includes('Grizzly Bears') && !alvos.includes('Rampaging Baloths'), 'só poder ≤ 3: ' + alvos);
  ok(!M.bloqueiaEste(e, objN(e, 1, 'Hill Giant'), objN(e, 0, 'Grizzly Bears')), 'depois, Hill Giant não bloqueia o urso');
});

// ---------- Izzet ----------
prova('Flame of Anor', 'escolha um (dois com Mago): compra 2; destrói artefato; 5 de dano em criatura', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Mountain'], [0, 'Wastes'], [1, 'Hill Giant'], [1, 'Sol Ring']], mao: [[0, 'Flame of Anor']] });
  joga(e, 'Flame of Anor', ou(modos(2), alvoN(e, 'Hill Giant'))); ok(!noCampo(e, 1).includes('Hill Giant'), '5 de dano matou'); ok(noCampo(e, 1).includes('Sol Ring'), 'só um modo');
  const w = cena({ campo: [[0, 'Island'], [0, 'Mountain'], [0, 'Wastes'], [0, 'Snapcaster Mage'], [1, 'Sol Ring']], mao: [[0, 'Flame of Anor']] });
  joga(w, 'Flame of Anor', ou(modos(0, 1), alvoJ(0), alvoN(w, 'Sol Ring'))); ok(!noCampo(w, 1).includes('Sol Ring'), 'artefato destruído'); igual(mao(w), 2, 'comprou 2');
});
prova('Expressive Iteration', 'olha 3: uma à mão, uma ao fundo, uma exilada que pode jogar neste turno', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Mountain']], mao: [[0, 'Expressive Iteration']] }); noGrim(e, 'Grizzly Bears'); noGrim(e, 'Hill Giant'); noGrim(e, 'Forest');
  joga(e, 'Expressive Iteration'); igual(mao(e), 1, 'uma à mão'); igual(naZona(e, 0, 'exilio').length, 1, 'uma exilada');
  const ex = naZona(e, 0, 'exilio')[0]; const g = e.jogs[0].zonas.grimorio; ok(['Grizzly Bears', 'Hill Giant', 'Forest'].includes(e.objs[g[0]].n) || ['Grizzly Bears', 'Hill Giant', 'Forest'].includes(e.objs[g[g.length - 1]].n), 'uma no fundo');
  if (ex === 'Forest') { M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Forest'), 'Forest exilado é jogável'); }
});
prova('Jeska\'s Will', 'escolha um (os dois com comandante): {R} por carta na mão do oponente; exila 3 do topo e pode jogá-las', () => {
  const e = cena({ campo: terrenos(3), mao: [[0, 'Jeska\'s Will'], [0, 'Ornithopter'], [1, 'Hill Giant'], [1, 'Grizzly Bears'], [1, 'Forest']] });
  M.avancar(e); conj(e, 'Jeska\'s Will'); resolveTudo(e, loga(ou(modos(0), alvoJ(1)))); igual((reserva(e) as any).R, 3, '3 vermelhas');
  const s = cena({ campo: terrenos(3), mao: [[0, 'Jeska\'s Will']] }); joga(s, 'Jeska\'s Will', modos(1)); igual(naZona(s, 0, 'exilio').length, 3, '3 exiladas');
  M.avancar(s); ok(s.perg.ops.some((o: any) => o.a === 'terreno' && s.objs[o.id].zona === 'exilio'), 'pode jogar Wastes do exílio');
});
prova('Niv-Mizzet, Parun', 'voar; não pode ser anulado; você compra: 1 de dano em qualquer alvo; alguém conjura instantânea/feitiço: compra', () => {
  const e = cena({ campo: [[0, 'Niv-Mizzet, Parun'], [0, 'Island'], [0, 'Island']], mao: [[0, 'Opt']] }); ok(M.temKw(e, objN(e, 0, 'Niv-Mizzet, Parun'), 'voar'), 'voa');
  const m0 = mao(e); joga(e, 'Opt', alvoJ(1)); igual(mao(e), m0 - 1 + 2, 'Opt + gatilho: 2 compras'); igual(e.jogs[1].vida, 38, '2 de dano (uma por compra)');
});
prova('Hullbreaker Horror', 'lampejo; você conjura mágica: pode devolver permanente não-terreno à mão do dono', () => {
  const e = cena({ campo: [[0, 'Hullbreaker Horror'], [0, 'Wastes'], [1, 'Hill Giant']], mao: [[0, 'Ornithopter']] });
  joga(e, 'Ornithopter', ou(modos(1), alvoN(e, 'Hill Giant'))); ok(naZona(e, 1, 'mao').includes('Hill Giant'), 'Hill Giant voltou à mão');
  const c = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, 'Hullbreaker Horror']], passo: 'final' }); ok(podeConjurar(c, 'Hullbreaker Horror'), 'lampejo');
});

// ---------- remoção ----------
prova('Extinguish All Hope', 'destrói todas as criaturas que não são encantamento', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Swamp'), [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Eidolon of Blossoms']], mao: [[0, 'Extinguish All Hope']] });
  joga(e, 'Extinguish All Hope'); igual([...noCampo(e, 0), ...noCampo(e, 1)].filter(n => n !== 'Swamp'), ['Eidolon of Blossoms']);
});
prova('Rite of Oblivion', 'custo extra: sacrificar permanente não-terreno; exila permanente não-terreno alvo; flashback {2}{W}{B}', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Swamp'], [0, 'Ornithopter'], [1, 'Hill Giant']], mao: [[0, 'Rite of Oblivion']] });
  joga(e, 'Rite of Oblivion', ou(alvoN(e, 'Hill Giant'), (p: any) => p.tipo === 'sacrificar' || p.tipo === 'custo' ? pega(e, 'Ornithopter')(p) : -1));
  ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'exilado'); ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'sacrificado');
  const f = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(2, 0, 'Swamp'), [0, 'Ornithopter'], [1, 'Hill Giant']] }); noCemit(f, 'Rite of Oblivion');
  joga(f, 'Rite of Oblivion', ou(alvoN(f, 'Hill Giant'), (p: any) => p.tipo === 'sacrificar' || p.tipo === 'custo' ? pega(f, 'Ornithopter')(p) : -1));
  ok(naZona(f, 1, 'exilio').includes('Hill Giant'), 'flashback exilou'); ok(naZona(f, 0, 'exilio').includes('Rite of Oblivion'), 'Rite exilada');
});
prova('Lethal Scheme', 'convocar; destrói criatura ou planeswalker; cada criatura que convocou trama', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Lethal Scheme']] });
  ok(podeConjurar(e, 'Lethal Scheme'), '2 Swamps + 2 criaturas pagam {2}{B}{B}'); joga(e, 'Lethal Scheme', alvoN(e, 'Hill Giant'));
  ok(!noCampo(e, 1).includes('Hill Giant'), 'destruída'); igual(naZona(e, 0, 'cemiterio').filter(n => n === 'Wastes').length, 2, 'duas tramas descartaram Wastes');
});
prova('Magic Damper', 'criatura sua: +1/+1, resistência a magia e desvira', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Grizzly Bears', { virada: true }]], mao: [[0, 'Magic Damper'], [0, 'Ornithopter']] }); M.avancar(e); conj(e, 'Magic Damper'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [3, 3]); ok(M.temKw(e, b, 'antimagia'), 'hexproof'); ok(!b.virada, 'desvirou');
});

// ---------- Comida ----------
prova('Banquet Guests', 'atropelar; entra com 2X +1/+1; {2}, sacrifica Comida: indestrutível', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Plains'], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Banquet Guests']] }); comida(e);
  joga(e, 'Banquet Guests', (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2) : -1); const g = objN(e, 0, 'Banquet Guests');
  igual(mais1(g), 4, 'X = 2: quatro +1/+1'); ok(M.temKw(e, g, 'atropelar'), 'atropelar');
  ativa(e, 'Banquet Guests'); resolveTudo(e); ok(M.temKw(e, g, 'indestrutivel'), 'indestrutível'); igual(comidas(e).length, 0, 'sacrificou a Comida');
});
reprovada('Banquet Guests', 'afinidade por Comida: {1} a menos por Comida sua',
  'com 4 terrenos e 2 Comidas, o maior X oferecido é 2 (devia ser 4): reducoes() em mana.ts conta a afinidade por tipo ({tipo:[k.tipo]}), e Food é subtipo de artefato, então nenhuma Comida conta', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Banquet Guests']] }); comida(e); comida(e);
  joga(e, 'Banquet Guests', (p: any) => p.tipo === 'x' ? 0 : -1); igual(mais1(objN(e, 0, 'Banquet Guests')), 8, 'X = 4');
});
prova('Feasting Hobbit', 'devorar Comida 3; quem tem poder menor não bloqueia', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Feasting Hobbit']] }); comida(e);
  joga(e, 'Feasting Hobbit', (p: any) => p.tipo === 'sacrificar' ? p.ops.findIndex((o: any) => o.a === 'sacrificar') : sim(p));
  igual(comidas(e).length, 0, 'devorou a Comida'); igual(mais1(objN(e, 0, 'Feasting Hobbit')), 3, '5/5');
  const h = objN(e, 0, 'Feasting Hobbit'); ok(!M.bloqueiaEste(e, e.por(1, 'Hill Giant'), h), 'poder 3 < 5: não bloqueia'); ok(M.bloqueiaEste(e, e.por(1, 'Rampaging Baloths'), h), 'poder 6: bloqueia');
});
prova('Prize Pig', '{T}: mana de qualquer cor; ganha vida: marcadores de fita; 3 ou mais: tira e desvira', () => {
  const e = cena({ campo: [[0, 'Prize Pig', { virada: true }], [0, 'Wastes'], [0, 'Wastes']] }); comida(e);
  ativa(e, 'Food'); resolveTudo(e); igual(e.jogs[0].vida, 43); const p = objN(e, 0, 'Prize Pig'); ok(!p.virada, 'desvirou'); igual((p.marc as any).ribbon || 0, 0, 'tirou as fitas');
  ok(tem(pacotes(e, p), 'W', 'U', 'B', 'R', 'G'), 'qualquer cor');
});
prova('Prosperous Innkeeper', 'entra: Tesouro; outra criatura sua entra: ganha 1', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Prosperous Innkeeper'], [0, 'Ornithopter']] }); joga(e, 'Prosperous Innkeeper');
  igual(fichas(e).map((o: any) => o.n), ['Treasure']); joga(e, 'Ornithopter'); igual(e.jogs[0].vida, 41);
});
prova('Rapacious Guest', 'ameaça; dano de combate em jogador: Comida; sacrifica Comida: +1/+1; sai: oponente perde vida igual ao poder', () => {
  const e = cena({ campo: [[0, 'Rapacious Guest'], [0, 'Wastes'], [0, 'Wastes'], ...terrenos(2, 0, 'Swamp')], mao: [[0, 'Go for the Throat']] }); const g = objN(e, 0, 'Rapacious Guest'); ok(M.temKw(e, g, 'ameaca'), 'ameaça');
  ataca(e, ['Rapacious Guest']); igual(e.jogs[1].vida, 38); igual(comidas(e).length, 1, 'Comida');
  ativa(e, 'Food'); resolveTudo(e); igual(mais1(g), 1, '+1/+1');
  joga(e, 'Go for the Throat', ou(alvoN(e, 'Rapacious Guest'), alvoJ(1))); igual(e.jogs[1].vida, 35, 'perdeu 3');
});
prova('Motivated Pony', 'atropelar, ímpeto; ataca: atacantes +1/+1; se Comida entrou neste turno, desvira e +2/+2 a mais', () => {
  const e = cena({ campo: [[0, 'Motivated Pony', { doente: true }], [0, 'Grizzly Bears']] }); const p = objN(e, 0, 'Motivated Pony');
  ok(M.temKw(e, p, 'atropelar') && M.temKw(e, p, 'pressa'), 'atropelar e ímpeto'); ataca(e, ['Motivated Pony', 'Grizzly Bears']); igual(e.jogs[1].vida, 40 - 4 - 3);
  const c = cena({ campo: [[0, 'Motivated Pony'], [0, 'Grizzly Bears']] }); comida(c); ataca(c, ['Motivated Pony', 'Grizzly Bears']);
  igual(c.jogs[1].vida, 40 - 6 - 5, '+3/+3 cada'); ok(!objN(c, 0, 'Grizzly Bears').virada, 'desvirados');
});
