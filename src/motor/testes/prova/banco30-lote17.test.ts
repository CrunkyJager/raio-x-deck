// src/motor/testes/prova/banco30-lote17.test.ts — T69 lote 17: banco de 30 por frequência (cemitério de volta, rampa
// de terreno, reanimar, terrenos com ciclagem, landfall). O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };   // custo extra (sacrificar) pode deixar sem pergunta
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const grim = (e: any, j: number) => e.jogs[j].zonas.grimorio.length;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const terrenosDe = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const naMaoTem = (e: any, n: string) => naZona(e, 0, 'mao').includes(n);
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const entraVirado = (n: string) => { const e = cena({ mao: [[0, n]] }); jogaTerreno(e, n); ok(objN(e, 0, n).virada, 'entra virado'); return e; };

// ---------- do cemitério para a mão ----------
prova('Eternal Witness', 'entra: pode devolver carta alvo do seu cemitério à mão', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, 'Eternal Witness']] }); noCemit(e, 'Lightning Bolt');
  joga(e, 'Eternal Witness', ou(sim, alvoN(e, 'Lightning Bolt'))); ok(naMaoTem(e, 'Lightning Bolt'), 'Bolt voltou à mão'); ok(noCampo(e, 0).includes('Eternal Witness'), 'no campo');
});
prova('Timeless Witness', 'entra: devolve carta alvo do seu cemitério à mão', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, 'Timeless Witness']] }); noCemit(e, 'Lightning Bolt');
  joga(e, 'Timeless Witness', ou(sim, alvoN(e, 'Lightning Bolt'))); ok(naMaoTem(e, 'Lightning Bolt'), 'Bolt voltou à mão');
});
prova('Phyrexian Reclamation', '{1}{B}, pague 2 de vida: criatura alvo do seu cemitério volta à mão', () => {
  const e = cena({ campo: [[0, 'Phyrexian Reclamation'], [0, 'Swamp'], [0, 'Wastes']] }); noCemit(e, 'Hill Giant');
  M.avancar(e); ativa(e, 'Phyrexian Reclamation'); resolveTudo(e, alvoN(e, 'Hill Giant')); ok(naMaoTem(e, 'Hill Giant'), 'Hill Giant na mão'); igual(e.jogs[0].vida, 38);
});
prova('Memorial to Folly', 'entra virado; {2}{B},{T}, sacrifique: criatura alvo do seu cemitério volta à mão', () => {
  entraVirado('Memorial to Folly');
  const e = cena({ campo: [[0, 'Memorial to Folly'], [0, 'Swamp'], ...terrenos(2, 0, 'Wastes')] }); noCemit(e, 'Hill Giant');
  M.avancar(e); ativa(e, 'Memorial to Folly'); resolveTudo(e, alvoN(e, 'Hill Giant'));
  ok(naMaoTem(e, 'Hill Giant'), 'Hill Giant na mão'); ok(naZona(e, 0, 'cemiterio').includes('Memorial to Folly'), 'sacrificado');
});
prova('Life from the Loam', 'devolve até três terrenos alvo do seu cemitério à mão', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Life from the Loam']] }); for (const n of ['Swamp', 'Island', 'Mountain']) noCemit(e, n);
  joga(e, 'Life from the Loam'); for (const n of ['Swamp', 'Island', 'Mountain']) ok(naMaoTem(e, n), n + ' na mão');
});
prova('Grisly Salvage', 'revela 5 do topo: pode pôr criatura ou terreno na mão; o resto no cemitério', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest']], mao: [[0, 'Grisly Salvage']] }); e.por(0, 'Grizzly Bears', { zona: 'grimorio' }); const g0 = grim(e, 0);
  joga(e, 'Grisly Salvage', pega(e, 'Grizzly Bears')); ok(naMaoTem(e, 'Grizzly Bears'), 'Bears na mão'); igual(g0 - grim(e, 0), 5); igual(naZona(e, 0, 'cemiterio').length, 4 + 1, '4 reveladas + a mágica');
});
prova('Grapple with the Past', 'mói 3; pode devolver criatura ou terreno do cemitério à mão', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Grapple with the Past']] }); e.por(0, 'Grizzly Bears', { zona: 'grimorio' }); const g0 = grim(e, 0);
  joga(e, 'Grapple with the Past', ou(sim, pega(e, 'Grizzly Bears'))); igual(g0 - grim(e, 0), 3); ok(naMaoTem(e, 'Grizzly Bears'), 'Bears moído e devolvido');
});

// ---------- reanimar ----------
reprovada('Victimize', 'dois cards de criatura alvo do cemitério; sacrifique uma criatura: voltam ao campo virados', 'com Grizzly Bears e Hill Giant como alvos e Llanowar Elves sacrificado, as duas ficam no cemitério (o mover com se:pagou não dispara depois do sacrificar)', () => {
  const e = cena({ campo: [[0, 'Swamp'], ...terrenos(2, 0, 'Wastes'), [0, 'Llanowar Elves']], mao: [[0, 'Victimize']] }); noCemit(e, 'Grizzly Bears'); noCemit(e, 'Hill Giant');
  joga(e, 'Victimize', ou(alvoN(e, 'Grizzly Bears'), alvoN(e, 'Hill Giant'), pega(e, 'Llanowar Elves')));
  ok(noCampo(e, 0).includes('Grizzly Bears') && noCampo(e, 0).includes('Hill Giant'), 'os dois voltaram'); ok(objN(e, 0, 'Grizzly Bears').virada && objN(e, 0, 'Hill Giant').virada, 'virados');
  ok(naZona(e, 0, 'cemiterio').includes('Llanowar Elves'), 'Elves sacrificado');
});
prova('Dread Return', 'criatura alvo do seu cemitério volta ao campo', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Dread Return']] }); noCemit(e, 'Hill Giant');
  joga(e, 'Dread Return', alvoN(e, 'Hill Giant')); ok(noCampo(e, 0).includes('Hill Giant'), 'Hill Giant voltou');
});
reprovada('Dread Return', 'flashback: sacrifique três criaturas, conjura do cemitério e vai ao exílio', 'com 3 criaturas no campo e Dread Return no cemitério, o flashback não é oferecido (custo de flashback só de sacrifício, sem mana)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Ornithopter']] }); noCemit(e, 'Dread Return'); noCemit(e, 'Hill Giant');
  joga(e, 'Dread Return', alvoN(e, 'Hill Giant'));
  ok(noCampo(e, 0).includes('Hill Giant'), 'Hill Giant voltou'); igual(noCampo(e, 0), ['Hill Giant'], 'as três sacrificadas'); igual(naZona(e, 0, 'exilio'), ['Dread Return']);
});
prova('Living Death', 'cada jogador exila as criaturas do cemitério, sacrifica as do campo e põe as exiladas no campo', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears'], [1, 'Llanowar Elves']], mao: [[0, 'Living Death']] });
  noCemit(e, 'Hill Giant', 0); noCemit(e, 'Colossal Dreadmaw', 1);
  joga(e, 'Living Death');
  ok(noCampo(e, 0).includes('Hill Giant') && !noCampo(e, 0).includes('Grizzly Bears'), 'o meu trocou'); ok(noCampo(e, 1).includes('Colossal Dreadmaw') && !noCampo(e, 1).includes('Llanowar Elves'), 'o dele trocou');
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears') && naZona(e, 1, 'cemiterio').includes('Llanowar Elves'), 'as sacrificadas no cemitério');
});

// ---------- remoção ----------
prova('Tear Asunder', 'exila artefato ou encantamento alvo', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes'], [1, 'Mind Stone'], [1, 'Hill Giant']], mao: [[0, 'Tear Asunder']] });
  joga(e, 'Tear Asunder', alvoN(e, 'Mind Stone')); igual(naZona(e, 1, 'exilio'), ['Mind Stone']);
});
prova('Tear Asunder', 'com chute {1}{B}: exila permanente não-terreno alvo', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Swamp'], ...terrenos(2, 0, 'Wastes'), [1, 'Hill Giant']], mao: [[0, 'Tear Asunder']] });
  joga(e, 'Tear Asunder', ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v?.chute) : -1, alvoN(e, 'Hill Giant'))); igual(naZona(e, 1, 'exilio'), ['Hill Giant']);
});

// ---------- rampa de terreno ----------
prova('Sakura-Tribe Elder', 'sacrifique: busca terreno básico e põe no campo virado', () => {
  const e = cena({ campo: [[0, 'Sakura-Tribe Elder']] }); M.avancar(e); ativa(e, 'Sakura-Tribe Elder'); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes('Sakura-Tribe Elder'), 'sacrificado'); const t = terrenosDe(e); igual(t.length, 1); ok(t[0].virada, 'virado');
});
prova('Harrow', 'custo extra: sacrifique um terreno; busca até dois básicos e põe no campo desvirados', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, 'Harrow']] }); joga(e, 'Harrow');
  igual(terrenosDe(e).length, 4 - 1 + 2); const novos = terrenosDe(e).filter((o: any) => o.n !== 'Forest'); igual(novos.length, 2); ok(novos.every((o: any) => !o.virada), 'desvirados');
  igual(naZona(e, 0, 'cemiterio').filter(n => n === 'Forest').length, 1, 'um Forest sacrificado');
});
prova('Crop Rotation', 'custo extra: sacrifique um terreno; busca um terreno e põe no campo', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Mountain']], mao: [[0, 'Crop Rotation']] }); joga(e, 'Crop Rotation', pega(e, 'Mountain'));   // sacrifica o Mountain (o Forest paga o {G})
  igual(terrenosDe(e).length, 2); ok(terrenosDe(e).some((o: any) => o.n === 'Wastes'), 'achou terreno'); igual(naZona(e, 0, 'cemiterio').length, 2, 'terreno sacrificado + a mágica');
});
prova('Foreboding Landscape', '{T}, sacrifique: busca Swamp, Forest ou Island básico e põe virado', () => {
  const e = cena({ campo: [[0, 'Foreboding Landscape']] }); e.por(0, 'Forest', { zona: 'grimorio' }); M.avancar(e); ativa(e, 'Foreboding Landscape'); resolveTudo(e);
  const t = terrenosDe(e); igual(t.map((o: any) => o.n), ['Forest'], 'Wastes não serve'); ok(t[0].virada, 'virado');
});
prova('Foreboding Landscape', 'ciclagem {B}{G}{U}: descarta e compra', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], [0, 'Island']], mao: [[0, 'Foreboding Landscape']] }); ciclar(e, 'Foreboding Landscape');
  igual(naZona(e, 0, 'cemiterio'), ['Foreboding Landscape']); igual(mao(e), 1);
});

// ---------- terrenos ----------
prova('Llanowar Wastes', '{T}: {C}; ou {B}/{G} com 1 de dano em você', () => {
  const e = cena({ campo: [[0, 'Llanowar Wastes']], mao: [[0, 'Dark Ritual']] }); ok(tem(pacotes(e, objN(e, 0, 'Llanowar Wastes')), 'C', 'B', 'G'), 'C, B e G');
  joga(e, 'Dark Ritual'); igual(e.jogs[0].vida, 39, '{B} dói 1');
});
prova('Fetid Pools', 'entra virado; {U} ou {B}', () => { const e = entraVirado('Fetid Pools'); ok(tem(pacotes(e, Object.assign(objN(e, 0, 'Fetid Pools'), { virada: false })), 'U', 'B'), 'U e B'); });
prova('Fetid Pools', 'ciclagem {2}', () => {
  const e = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, 'Fetid Pools']] }); ciclar(e, 'Fetid Pools'); igual(naZona(e, 0, 'cemiterio'), ['Fetid Pools']); igual(mao(e), 1);
});
prova('Zagoth Triome', 'entra virado; {B}, {G} ou {U}', () => { const e = entraVirado('Zagoth Triome'); ok(tem(pacotes(e, Object.assign(objN(e, 0, 'Zagoth Triome'), { virada: false })), 'B', 'G', 'U'), 'B, G e U'); });
prova('Zagoth Triome', 'ciclagem {3}', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, 'Zagoth Triome']] }); ciclar(e, 'Zagoth Triome'); igual(naZona(e, 0, 'cemiterio'), ['Zagoth Triome']); igual(mao(e), 1);
});

// ---------- landfall ----------
prova('Hedron Crab', 'terreno seu entra: jogador alvo mói 3', () => {
  const e = cena({ campo: [[0, 'Hedron Crab']], mao: [[0, 'Forest']] }); const g1 = grim(e, 1); jogaTerreno(e, 'Forest', alvoJ(1)); igual(g1 - grim(e, 1), 3);
});
prova('Tatyova, Benthic Druid', 'terreno seu entra: ganha 1 de vida e compra 1', () => {
  const e = cena({ campo: [[0, 'Tatyova, Benthic Druid']], mao: [[0, 'Forest']] }); jogaTerreno(e, 'Forest'); igual(e.jogs[0].vida, 41); igual(mao(e), 1);
});
prova('Avenger of Zendikar', 'entra: uma Planta 0/1 por terreno seu; terreno entra: pode pôr +1/+1 em cada Planta', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), ...terrenos(5, 0, 'Wastes')], mao: [[0, 'Avenger of Zendikar'], [0, 'Forest']] });
  joga(e, 'Avenger of Zendikar'); const pl = fichas(e).filter((o: any) => M.temTipo(e, o, 'Creature')); igual(pl.length, 7, 'uma por terreno');
  igual([M.poder(e, pl[0]), M.resistencia(e, pl[0])], [0, 1]);
  jogaTerreno(e, 'Forest', sim); ok(pl.every((o: any) => (o.marc['+1/+1'] || 0) === 1), 'cada Planta com +1/+1');
});
