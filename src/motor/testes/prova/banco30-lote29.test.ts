// src/motor/testes/prova/banco30-lote29.test.ts — T69 lote 29: banco de 30 por frequência (o resto dos Hobbits e da Comida:
// Bag End Banquet, Frying Pan, Nuka-Cola, Well of Lost Dreams, Hobbit Hole, The Shire, Bilbo, Elanor, Lobelia, Meriadoc,
// Samwise, Savvy Hunter, The Gaffer, Sackville-Bagginses, Treebeard; e Brain Freeze).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
import { appendFileSync } from 'node:fs';
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || /n[ãa]o/i.test(JSON.stringify(o))) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG29;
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
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final'); igual(e.turno.ativo, 0, 'meu passo final'); if (!e.perg) M.avancar(e); resolveTudo(e, loga(f)); };
const come = (e: any, f = (_p: any) => -1) => { M.avancar(e); ativa(e, 'Food'); resolveTudo(e, loga(f)); };

prova('Bag End Banquet', 'entra: três Comidas; {T}: {C} por Comida sua', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, 'Bag End Banquet']] }); joga(e, 'Bag End Banquet');
  igual(comidas(e).length, 3, 'três Comidas'); const ps = pacotes(e, objN(e, 0, 'Bag End Banquet'));
  ok(ps.some((p: any) => p.C === 3), 'três {C}: ' + JSON.stringify(ps));
});
prova('Field-Tested Frying Pan', 'entra: Comida e Halfling 1/1 equipado; equipada: ganhou vida, +X/+X', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Field-Tested Frying Pan']] }); joga(e, 'Field-Tested Frying Pan');
  igual(comidas(e).length, 1, 'Comida'); const h = fichas(e).find((o: any) => o.n !== 'Food'); ok(h && M.ehCriatura?.(e, h) !== false, 'Halfling');
  igual(pt(e, h), [1, 1]); const p = objN(e, 0, 'Field-Tested Frying Pan'); igual(p.anexo?.id, h.id, 'anexada ao Halfling');
  come(e); igual(e.jogs[0].vida, 43); igual(pt(e, h), [4, 4], '+3/+3');
});
prova('Nuka-Cola Vending Machine', '{1},{T}: Comida; sacrificou Comida: Tesouro virado', () => {
  const e = cena({ campo: [[0, 'Nuka-Cola Vending Machine'], ...terrenos(3, 0, 'Wastes')] }); M.avancar(e); ativa(e, 'Nuka-Cola Vending Machine'); resolveTudo(e);
  igual(comidas(e).length, 1, 'Comida'); come(e); igual(e.jogs[0].vida, 43);
  const t = fichas(e).filter((o: any) => o.n === 'Treasure'); igual(t.length, 1, 'Tesouro'); ok(t[0].virada, 'virado');
});
prova('Well of Lost Dreams', 'ganhou vida: pode pagar {X} (X até a vida ganha) e comprar X', () => {
  const e = cena({ campo: [[0, 'Well of Lost Dreams'], ...terrenos(5, 0, 'Wastes')] }); comida(e); const m0 = mao(e);
  come(e, ou((p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 3) : -1, sim)); igual(e.jogs[0].vida, 43); igual(mao(e) - m0, 3, 'comprou 3');
});
prova('Hobbit Hole', '{T}, sacrifica: busca terreno básico virado', () => {
  const e = cena({ campo: [[0, 'Hobbit Hole']] }); M.avancar(e); ativa(e, 'Hobbit Hole'); resolveTudo(e, pega(e, 'Wastes'));
  ok(naZona(e, 0, 'cemiterio').includes('Hobbit Hole'), 'sacrificado'); const w = objN(e, 0, 'Wastes'); ok(w && w.virada, 'Wastes virado no campo');
});
prova('Hobbit Hole', 'ciclagem de Halfling {4}: busca carta de Halfling', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, 'Hobbit Hole']] }); noGrim(e, 'Samwise Gamgee');
  ciclar(e, 'Hobbit Hole'); resolveTudo(e, pega(e, 'Samwise Gamgee')); ok(naZona(e, 0, 'mao').includes('Samwise Gamgee'), 'Samwise na mão');
  ok(naZona(e, 0, 'cemiterio').includes('Hobbit Hole'), 'descartado');
});
prova('The Shire', 'entra virado sem criatura lendária; desvirado com', () => {
  entraVirado('The Shire'); const e = entraDesvirado('The Shire', [[0, 'Samwise Gamgee']]); ok(tem(pacotes(e, objN(e, 0, 'The Shire')), 'G'), '{G}');
});
prova('The Shire', '{1}{G},{T}, vira criatura desvirada sua: Comida', () => {
  const e = cena({ campo: [[0, 'The Shire'], [0, 'Forest'], [0, 'Wastes'], [0, 'Grizzly Bears']] }); M.avancar(e); ativa(e, 'The Shire', 0); resolveTudo(e, pega(e, 'Grizzly Bears'));
  igual(comidas(e).length, 1, 'Comida'); ok(objN(e, 0, 'Grizzly Bears').virada, 'Bears virado');
});
prova('Bilbo, Birthday Celebrant', 'ganharia vida: ganha 1 a mais', () => {
  const e = cena({ campo: [[0, 'Bilbo, Birthday Celebrant'], ...terrenos(2, 0, 'Wastes')] }); comida(e); come(e); igual(e.jogs[0].vida, 44);
});
prova('Bilbo, Birthday Celebrant', 'com 111 de vida: {2}{W}{B}{G},{T}, exila: criaturas do grimório ao campo', () => {
  const e = cena({ campo: [[0, 'Bilbo, Birthday Celebrant'], [0, 'Plains'], [0, 'Swamp'], [0, 'Forest'], ...terrenos(2, 0, 'Wastes')] }); noGrim(e, 'Hill Giant'); noGrim(e, 'Grizzly Bears');
  e.jogs[0].vida = 110; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Bilbo, Birthday Celebrant'), 'com 110 não ativa');
  e.jogs[0].vida = 111; e.perg = null as any; M.avancar(e); ativa(e, 'Bilbo, Birthday Celebrant'); resolveTudo(e, ou(pega(e, 'Hill Giant'), pega(e, 'Grizzly Bears'), (p: any) => p.ops.findIndex((o: any) => o.a === 'pronto')));
  ok(noCampo(e, 0).includes('Hill Giant') && noCampo(e, 0).includes('Grizzly Bears'), 'as duas no campo'); ok(naZona(e, 0, 'exilio').includes('Bilbo, Birthday Celebrant'), 'Bilbo exilado');
});
prova('Elanor Gardner', 'entra: Comida; passo final, se sacrificou Comida: pode buscar básico virado', () => {
  const e = cena({ campo: [[0, 'Forest'], ...terrenos(5, 0, 'Wastes')], mao: [[0, 'Elanor Gardner']] }); joga(e, 'Elanor Gardner'); igual(comidas(e).length, 1, 'Comida');
  come(e); const t0 = noCampo(e, 0).length; passoFinal(e, ou(sim, pega(e, 'Wastes', 0))); igual(noCampo(e, 0).length - t0, 1, 'um terreno a mais');
  const c = cena({ campo: [[0, 'Elanor Gardner']] }); const c0 = noCampo(c, 0).length; passoFinal(c, ou(sim, pega(c, 'Wastes', 0))); igual(noCampo(c, 0).length, c0, 'sem sacrificar, nada');
});
prova('Lobelia, Defender of Bag End', 'entra: exila o topo de cada oponente', () => {
  const e = cena({ campo: [[0, 'Swamp'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Lobelia, Defender of Bag End']] }); noGrim(e, 'Hill Giant', 1);
  joga(e, 'Lobelia, Defender of Bag End'); ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'Hill Giant exilado');
});
const lobeliaPronta = (e: any) => { M.avancar(e); conj(e, 'Lobelia, Defender of Bag End'); resolveTudo(e); igual(e.turno.ativo, 0, 'meu turno');
  objN(e, 0, 'Lobelia, Defender of Bag End').doente = false; comida(e); ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2'); };
prova('Lobelia, Defender of Bag End', '{T}, sacrifica artefato: cada oponente perde 2 e você ganha 2', () => {
  const e = cena({ campo: [[0, 'Swamp'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Lobelia, Defender of Bag End']] }); lobeliaPronta(e);
  ativa(e, 'Lobelia, Defender of Bag End'); resolveTudo(e, ou(modos(1), pega(e, 'Food'))); igual(e.jogs[1].vida, 38); igual(e.jogs[0].vida, 42); igual(comidas(e).length, 0, 'sacrificou');
});
prova('Lobelia, Defender of Bag End', '{T}, sacrifica artefato: neste turno joga a exilada por ela sem pagar', () => {
  const e = cena({ campo: [[0, 'Swamp'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Lobelia, Defender of Bag End']] }); noGrim(e, 'Hill Giant', 1); lobeliaPronta(e);
  ativa(e, 'Lobelia, Defender of Bag End'); resolveTudo(e, ou(modos(0), pega(e, 'Food'))); joga(e, 'Hill Giant'); ok(noCampo(e, 0).includes('Hill Giant'), 'conjurou o Hill Giant de graça');
});
prova('Meriadoc Brandybuck', 'Halflings seus atacam: Comida', () => {
  const e = cena({ campo: [[0, 'Meriadoc Brandybuck']] }); ataca(e, ['Meriadoc Brandybuck']); igual(comidas(e).length, 1); igual(e.jogs[1].vida, 38);
});
prova('Samwise Gamgee', 'outra criatura não-ficha entra: Comida; sacrifica três Comidas: histórica do cemitério à mão', () => {
  const e = cena({ campo: [[0, 'Samwise Gamgee']], mao: [[0, 'Ornithopter']] }); noCemit(e, 'Sol Ring'); noCemit(e, 'Hill Giant');
  joga(e, 'Ornithopter'); igual(comidas(e).length, 1, 'Comida pelo Ornithopter'); M.criarFicha(e, 0, { nome: 'Soldier' } as any); igual(comidas(e).length, 1, 'ficha não conta');
  comida(e); comida(e); M.avancar(e); ativa(e, 'Samwise Gamgee'); resolveTudo(e, ou(alvoN(e, 'Sol Ring'), pega(e, 'Food')));
  igual(comidas(e).length, 0); ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'Sol Ring na mão');
});
prova('Savvy Hunter', 'ataca: Comida; sacrifica duas Comidas: compra', () => {
  const e = cena({ campo: [[0, 'Savvy Hunter']] }); ataca(e, ['Savvy Hunter']); igual(comidas(e).length, 1); comida(e); const m0 = mao(e);
  M.avancar(e); ativa(e, 'Savvy Hunter'); resolveTudo(e, pega(e, 'Food')); igual(comidas(e).length, 0); igual(mao(e) - m0, 1, 'comprou 1');
});
prova('The Gaffer', 'passo final: se ganhou 3 ou mais neste turno, compra', () => {
  const e = cena({ campo: [[0, 'The Gaffer'], ...terrenos(2, 0, 'Wastes')] }); comida(e); come(e); const m0 = mao(e); passoFinal(e); igual(mao(e) - m0, 1, 'comprou');
  const c = cena({ campo: [[0, 'The Gaffer']] }); const c0 = mao(c); passoFinal(c); igual(mao(c), c0, 'sem ganhar vida, não compra');
});
prova('The Sackville-Bagginses', 'entra: pode sacrificar outra criatura/artefato: compra e Tesouro; sacrificou ficha: oponente perde 1', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Ornithopter']], mao: [[0, 'The Sackville-Bagginses']] }); const m0 = mao(e);
  joga(e, 'The Sackville-Bagginses', ou(sim, pega(e, 'Ornithopter'), alvoJ(1))); ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'sacrificou');
  igual(mao(e) - m0, 0, 'comprou 1 (a mão perdeu a carta conjurada)'); igual(fichas(e).map((o: any) => o.n), ['Treasure']); igual(e.jogs[1].vida, 40);
  M.avancar(e); respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === 'Treasure'); resolveTudo(e, alvoJ(1)); igual(e.jogs[1].vida, 39, 'Tesouro é ficha');
});
prova('Treebeard, Gracious Host', 'atropelar, proteção {2}; entra: duas Comidas; ganhou vida: tantos +1/+1 em Halfling ou Árvore alvo', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Plains'], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Treebeard, Gracious Host']] }); joga(e, 'Treebeard, Gracious Host');
  const t = objN(e, 0, 'Treebeard, Gracious Host'); ok(M.temKw(e, t, 'atropelar'), 'atropelar'); igual(comidas(e).length, 2);
  come(e, alvoN(e, 'Treebeard, Gracious Host')); igual(mais1(t), 3, 'três +1/+1');
});
prova('Brain Freeze', 'jogador alvo mói 3; tempestade', () => {
  const e = cena({ campo: [[0, 'Island'], ...terrenos(1, 0, 'Wastes')], mao: [[0, 'Ornithopter'], [0, 'Brain Freeze']] }); joga(e, 'Ornithopter');
  const g0 = e.jogs[1].zonas.cemiterio.length; joga(e, 'Brain Freeze', alvoJ(1)); igual(e.jogs[1].zonas.cemiterio.length - g0, 6, 'uma cópia: 6 cartas');
});
