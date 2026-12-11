// src/motor/testes/prova/banco30-lote30.test.ts — T69 lote 30: banco de 30 por frequência (terrenos que voltam à mão, de
// dor e de entrada condicional; Signet e Talismãs; busca de terreno e landfall; Dolmen Gate; atacantes que criam fichas
// atacando: Hero of Bladehold, Skyknight Vanguard, Hanweir Garrison; Sun Titan).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || /n[ãa]o/i.test(JSON.stringify(o))) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG30;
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
const nTerras = (e: any) => noCampo(e, 0).filter(n => /Wastes|Forest|Plains|Island|Swamp|Mountain/.test(n)).length;
const dano = (e: any) => e.jogs[1].vida;

// ---------- terrenos ----------
const karoo = (t: string, basico: string, c1: string, c2: string) => () => {
  const e = cena({ campo: [[0, basico]], mao: [[0, t]] }); jogaTerreno(e, t, pega(e, basico)); const k = objN(e, 0, t); ok(k.virada, 'entra virado');
  ok(naZona(e, 0, 'mao').includes(basico), basico + ' voltou à mão'); const ps = pacotes(e, desvira(k)); ok(ps.some((p: any) => p[c1] === 1 && p[c2] === 1), c1 + c2 + ': ' + JSON.stringify(ps));
};
prova('Izzet Boilerworks', 'entra virado; entra: volta um terreno seu à mão; {T}: {U}{R}', karoo('Izzet Boilerworks', 'Island', 'U', 'R'));
prova('Selesnya Sanctuary', 'entra virado; entra: volta um terreno seu à mão; {T}: {G}{W}', karoo('Selesnya Sanctuary', 'Forest', 'G', 'W'));
prova('Smoldering Marsh', 'entra virado sem dois básicos; desvirado com; {B} ou {R}', () => {
  entraVirado('Smoldering Marsh', [[0, 'Swamp']]); const e = entraDesvirado('Smoldering Marsh', [[0, 'Swamp'], [0, 'Mountain']]); ok(tem(pacotes(e, objN(e, 0, 'Smoldering Marsh')), 'B', 'R'), 'B e R');
});
prova('Sundown Pass', 'entra virado sem dois outros terrenos; desvirado com; {R} ou {W}', () => {
  entraVirado('Sundown Pass', [[0, 'Wastes']]); const e = entraDesvirado('Sundown Pass', [[0, 'Wastes'], [0, 'Wastes']]); ok(tem(pacotes(e, objN(e, 0, 'Sundown Pass')), 'R', 'W'), 'R e W');
});
prova('Sulfurous Springs', '{T}: {C}; ou {B}/{R} com 1 de dano em você', () => {
  const e = cena({ campo: [[0, 'Sulfurous Springs']], mao: [[0, 'Dark Ritual']] }); ok(tem(pacotes(e, objN(e, 0, 'Sulfurous Springs')), 'C', 'B', 'R'), 'C, B e R');
  joga(e, 'Dark Ritual'); igual(e.jogs[0].vida, 39, '{B} dói 1');
});
// ---------- artefatos de mana ----------
prova('Boros Signet', '{1}, {T}: {R}{W} (paga Boros Charm com um Wastes)', () => {
  const e = cena({ campo: [[0, 'Boros Signet'], [0, 'Wastes']], mao: [[0, 'Boros Charm']] }); ok(podeConjurar(e, 'Boros Charm'), 'Signet + Wastes pagam {R}{W}');
  const s = cena({ campo: [[0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Boros Charm']] }); ok(!podeConjurar(s, 'Boros Charm'), 'sem o Signet não');
});
const talisma = (t: string, c1: string, c2: string) => () => {
  const e = cena({ campo: [[0, t]] }); const ps = pacotes(e, objN(e, 0, t));
  ok(['C', c1, c2].every(c => ps.some((p: any) => p[c] === 1)), 'C, ' + c1 + ', ' + c2 + ': ' + JSON.stringify(ps));
  const r = cena({ campo: [[0, t]], mao: [[0, 'Lightning Bolt']] }); joga(r, 'Lightning Bolt', alvoJ(1)); igual(dano(r), 37, 'Bolt'); igual(r.jogs[0].vida, 39, '{R} dói 1');
};
prova('Talisman of Conviction', '{T}: {C}; {T}: {R} ou {W} com 1 de dano em você', talisma('Talisman of Conviction', 'R', 'W'));
prova('Talisman of Indulgence', '{T}: {C}; {T}: {B} ou {R} com 1 de dano em você', talisma('Talisman of Indulgence', 'B', 'R'));
// ---------- terrenos: busca e landfall ----------
prova('Spelunking', 'entra: compra e pode pôr terreno da mão; seus terrenos entram desvirados', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Spelunking'], [0, 'Plains'], [0, 'Izzet Boilerworks']] }); const m0 = mao(e);
  joga(e, 'Spelunking', ou(sim, pega(e, 'Plains'))); ok(noCampo(e, 0).includes('Plains'), 'Plains no campo'); ok(!objN(e, 0, 'Plains').virada, 'Plains desvirado');
  igual(mao(e) - m0, -1, 'conjurou (-1), comprou (+1), pôs Plains (-1)');
  jogaTerreno(e, 'Izzet Boilerworks', pega(e, 'Plains')); ok(!objN(e, 0, 'Izzet Boilerworks').virada, 'Boilerworks entra desvirado');
});
prova("Zendikar's Roil", 'terreno seu entra: ficha Elemental 2/2', () => {
  const e = cena({ campo: [[0, "Zendikar's Roil"]], mao: [[0, 'Forest']] }); jogaTerreno(e, 'Forest'); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [2, 2]);
});
prova('Roiling Regrowth', 'sacrifica um terreno; busca até dois básicos virados', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Roiling Regrowth']] }); const t0 = nTerras(e);
  joga(e, 'Roiling Regrowth', ou(pega(e, 'Wastes', 0), (p: any) => p.ops.findIndex((o: any) => o.a === 'pronto'))); igual(nTerras(e) - t0, 1, '-1 +2');
  ok(naZona(e, 0, 'cemiterio').some(n => /Forest|Wastes/.test(n)), 'sacrificou um terreno');
});
prova('Entish Restoration', 'sacrifica um terreno; busca dois básicos, ou três com criatura de poder 4+', () => {
  for (const [cri, n] of [['Hill Giant', 1], ['Rampaging Baloths', 2]] as [string, number][]) {
    const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes'], [0, 'Wastes'], [0, cri]], mao: [[0, 'Entish Restoration']] }); const t0 = nTerras(e);
    joga(e, 'Entish Restoration', ou(pega(e, 'Wastes', 0), (p: any) => p.ops.findIndex((o: any) => o.a === 'pronto'))); igual(nTerras(e) - t0, n, cri);
  }
});
prova('Many Partings', 'busca terreno básico para a mão; Comida', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, 'Many Partings']] }); joga(e, 'Many Partings', pega(e, 'Wastes'));
  ok(naZona(e, 0, 'mao').includes('Wastes'), 'Wastes na mão'); igual(comidas(e).length, 1);
});
prova('Revive the Shire', 'permanente alvo do seu cemitério à mão; Comida', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Revive the Shire']] }); noCemit(e, 'Sol Ring'); noCemit(e, 'Lightning Bolt');
  joga(e, 'Revive the Shire', alvoN(e, 'Sol Ring')); ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'Sol Ring na mão'); igual(comidas(e).length, 1);
});
prova('Crypt Incursion', 'exila as criaturas do cemitério do jogador alvo (o Sol Ring fica)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Crypt Incursion']] }); noCemit(e, 'Hill Giant', 1); noCemit(e, 'Grizzly Bears', 1); noCemit(e, 'Sol Ring', 1);
  joga(e, 'Crypt Incursion', alvoJ(1)); igual(naZona(e, 1, 'cemiterio'), ['Sol Ring'], 'só o Sol Ring fica');
});
reprovada('Crypt Incursion', 'ganha 3 de vida por carta exilada', 'o exilar não grava ctx.resultado: ganharVida {conta resultado} x3 dá 0 (exilou 2, vida segue 40)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Crypt Incursion']] }); noCemit(e, 'Hill Giant', 1); noCemit(e, 'Grizzly Bears', 1); noCemit(e, 'Sol Ring', 1);
  joga(e, 'Crypt Incursion', alvoJ(1)); igual(naZona(e, 1, 'cemiterio'), ['Sol Ring'], 'só o Sol Ring fica'); igual(e.jogs[0].vida, 46);
});
// ---------- combate ----------
prova('Dolmen Gate', 'previne o dano de combate nas suas criaturas atacantes', () => {
  const e = cena({ campo: [[0, 'Dolmen Gate'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); const h = objN(e, 0, 'Grizzly Bears'); const g = objN(e, 1, 'Hill Giant');
  ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar'); andaAte(e, 'principal2', p => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && o.id === g.id) : -1);
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'Bears vivo'); igual(g.dano, 2, 'Hill Giant levou 2');
});
prova('Hero of Bladehold', 'grito de guerra; ataca: dois Soldados 1/1 virados e atacando', () => {
  const e = cena({ campo: [[0, 'Hero of Bladehold']] }); ataca(e, ['Hero of Bladehold']); igual(fichas(e).length, 2); igual(dano(e), 40 - 3 - 2 - 2, '3 + (1+1) x 2');
});
prova('Skyknight Vanguard', 'voar; ataca: Soldado 1/1 virado e atacando', () => {
  const e = cena({ campo: [[0, 'Skyknight Vanguard']] }); ok(M.temKw(e, objN(e, 0, 'Skyknight Vanguard'), 'voar'), 'voar'); ataca(e, ['Skyknight Vanguard']); igual(fichas(e).length, 1); igual(dano(e), 38);
});
prova('Hanweir Garrison', 'ataca: dois Humanos 1/1 virados e atacando', () => {
  const e = cena({ campo: [[0, 'Hanweir Garrison']] }); ataca(e, ['Hanweir Garrison']); igual(fichas(e).length, 2); igual(dano(e), 36);
});
prova('Sun Titan', 'vigilância; entra ou ataca: pode voltar permanente de VM 3 ou menos do cemitério ao campo', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Sun Titan']] }); noCemit(e, 'Sol Ring'); noCemit(e, 'Rampaging Baloths');
  joga(e, 'Sun Titan', ou(sim, alvoN(e, 'Sol Ring'))); ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring voltou');
  const c = cena({ campo: [[0, 'Sun Titan']] }); noCemit(c, 'Ornithopter'); const t = objN(c, 0, 'Sun Titan'); ok(M.temKw(c, t, 'vigilancia'), 'vigilância');
  ataca(c, ['Sun Titan'], ou(sim, alvoN(c, 'Ornithopter'))); ok(noCampo(c, 0).includes('Ornithopter'), 'Ornithopter voltou no ataque'); ok(!t.virada, 'não virou');
});
