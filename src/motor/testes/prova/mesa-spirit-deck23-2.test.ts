// src/motor/testes/prova/mesa-spirit-deck23-2.test.ts — SPIRITSEER nuvem 23/12: cartas dos decks da Mesa (Gorbag of Minas Morgul, Okaun/Zndrsplt).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ate, atacaCom, fecha, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const podeConjurar = (e: any, n: string) => { if (!e.perg) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const destroi = (e: any, os: any[], f = (_p: any) => -1) => { M.destruirGuardando(e, os, false, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } } as any); e.perg = null; M.avancar(e); resolveTudo(e, f); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const vida = (e: any, j: number) => e.jogs[j].vida;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const exercito = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Army'));
const SW = 'Swamp', GB = 'Grizzly Bears';

// ── Grim Wanderer ──
const GW = 'Grim Wanderer';
prova(GW, 'Tragic Backstory: só se conjura se uma criatura morreu neste turno (sem morte não oferece)', () => {
  const e = cena({ campo: terrenos(2, 0, SW), mao: [[0, GW]] });
  ok(!podeConjurar(e, GW), 'sem morte no turno: não pode');
});
prova(GW, 'com uma criatura morta neste turno: conjura e entra 5/3', () => {
  const e = cena({ campo: [...terrenos(2, 0, SW), [1, GB]], mao: [[0, GW]] });
  destroi(e, [objN(e, 1, GB)]); ok(podeConjurar(e, GW), 'morreu um Urso: pode');
  conjura(e, GW); ok(noCampo(e, 0).includes(GW)); igual(pt(e, objN(e, 0, GW)), [5, 3]);
});
prova(GW, 'Flash', () => {
  const e = cena({ campo: [...terrenos(2, 0, SW)] });
  const g = e.por(0, GW, { zona: 'mao' }); ok((M.dadoDe(e, g).kw || []).some((k: any) => k.k === 'lampejo'), 'tem lampejo');
});

// ── Knucklebone Witch ──
const KW = 'Knucklebone Witch';
prova(KW, 'quando um Goblin seu vai do campo ao cemitério, pode pôr um marcador +1/+1 nela', () => {
  const e = cena({ campo: [[0, KW], [0, 'Goblin Guide']] });
  destroi(e, [objN(e, 0, 'Goblin Guide')], (p: any) => p.tipo === 'talvez' || p.tipo === 'opcao' ? 0 : -1);
  igual((objN(e, 0, KW).marc as any)['+1/+1'] || 0, 1); igual(pt(e, objN(e, 0, KW)), [2, 2]);
});
prova(KW, 'controle: criatura que não é Goblin, ou Goblin do oponente, não conta', () => {
  const e = cena({ campo: [[0, KW], [0, GB], [1, 'Goblin Guide']] });
  destroi(e, [objN(e, 0, GB), objN(e, 1, 'Goblin Guide')], (p: any) => p.tipo === 'talvez' || p.tipo === 'opcao' ? 0 : -1);
  igual((objN(e, 0, KW).marc as any)['+1/+1'] || 0, 0);
});

// ── Mad Auntie ──
const MA = 'Mad Auntie';
prova(MA, 'outras criaturas Goblin suas ganham +1/+1 (ela não, Goblin do oponente não)', () => {
  const e = cena({ campo: [[0, MA], [0, 'Goblin Guide'], [1, 'Goblin Guide'], [0, GB]] });
  igual(pt(e, objN(e, 0, 'Goblin Guide')), [3, 3]); igual(pt(e, objN(e, 1, 'Goblin Guide')), [2, 2]);
  igual(pt(e, objN(e, 0, MA)), [2, 2]); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});
prova(MA, '{T}: regenera outro Goblin alvo; destruído depois, ele fica', () => {
  const e = cena({ campo: [[0, MA], [0, 'Goblin Guide']] }); M.avancar(e);
  ativa(e, MA); resolveTudo(e, alvoN(e, 'Goblin Guide'));
  ok(objN(e, 0, MA).virada, 'virou'); destroi(e, [objN(e, 0, 'Goblin Guide')]);
  ok(noCampo(e, 0).includes('Goblin Guide'), 'regenerou');
});

// ── March from the Black Gate ──
const MB = 'March from the Black Gate';
prova(MB, 'ao entrar: amass Orcs 1 (cria Exército 0/0 Orc com um +1/+1)', () => {
  const e = cena({ campo: terrenos(2, 0, SW), mao: [[0, MB]] }); conjura(e, MB);
  const a = exercito(e); igual(a.length, 1); igual(pt(e, a[0]), [1, 1]); ok(M.dadoDe(e, a[0]).sub.includes('Orc'), 'é Orc');
});
prova(MB, 'quando um Exército seu ataca: amass Orcs 1 de novo', () => {
  const e = cena({ campo: terrenos(2, 0, SW), mao: [[0, MB]] }); conjura(e, MB);
  const a = exercito(e)[0]; a.doente = false; ate(e, 'atacar'); atacaCom(e, a); fecha(e, 'atacar'); resolveTudo(e);
  igual((a.marc as any)['+1/+1'], 2); igual(exercito(e).length, 1, 'o mesmo Exército');
});

// ── Mordor Muster ──
const MM = 'Mordor Muster';
prova(MM, 'compra uma, perde 1 de vida e amass Orcs 1', () => {
  const e = cena({ campo: terrenos(2, 0, SW), mao: [[0, MM]] }); const v = vida(e, 0);
  conjura(e, MM); igual(e.jogs[0].zonas.mao.length, 1, 'comprou 1'); igual(vida(e, 0), v - 1);
  const a = exercito(e); igual(a.length, 1); igual(pt(e, a[0]), [1, 1]); ok(naZona(e, 0, 'cemiterio').includes(MM));
});

// ── Mordor Trebuchet ──
const MT = 'Mordor Trebuchet';
prova(MT, 'defensor 1/4', () => {
  const e = cena({ campo: [[0, MT]] }); const t = objN(e, 0, MT);
  ok(M.temKw(e, t, 'defensor')); igual(pt(e, t), [1, 4]);
});
prova(MT, 'atacou com Goblin: ficha Ballistic Boulder 2/1 voadora artefato, virada e atacando; sacrificada no fim do combate', () => {
  const e = cena({ campo: [[0, MT], [0, 'Goblin Guide']] }); const v = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Goblin Guide')); fecha(e, 'atacar'); resolveTudo(e);
  const f = fichas(e); igual(f.length, 1); igual(f[0].n, 'Ballistic Boulder'); igual(pt(e, f[0]), [2, 1]);
  ok(M.temKw(e, f[0], 'voar') && f[0].virada, 'voa e virada'); ok(M.dadoDe(e, f[0]).tipos.includes('Artifact'));
  andaAte(e, 'principal2'); igual(fichas(e).length, 0, 'sacrificada no fim do combate'); igual(vida(e, 1), v - 4, '2 do Piker + 2 da pedra');
});
prova(MT, 'controle: atacar só com criatura que não é Goblin nem Orc não cria a pedra', () => {
  const e = cena({ campo: [[0, MT], [0, GB]] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); resolveTudo(e); igual(fichas(e).length, 0);
});

// ── Obelisk of Urd ──
const OU = 'Obelisk of Urd';
const tipoGoblin = (p: any) => /tipo|escolh/i.test(p.tipo) ? Math.max(0, p.ops.findIndex((o: any) => JSON.stringify(o).includes('Goblin'))) : -1;
prova(OU, 'escolhe tipo ao entrar: suas criaturas do tipo ganham +2/+2 (as do oponente não)', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, OU]] }); e.por(0, 'Goblin Guide'); e.por(1, 'Goblin Guide'); e.por(0, GB);
  conjura(e, OU, tipoGoblin); ok(noCampo(e, 0).includes(OU));
  igual(pt(e, objN(e, 0, 'Goblin Guide')), [4, 4]); igual(pt(e, objN(e, 1, 'Goblin Guide')), [2, 2]); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});
prova(OU, 'convocar: 2 terrenos + 4 criaturas viradas pagam {6}', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Wastes'), [0, GB], [0, GB], [0, GB], [0, GB]], mao: [[0, OU]] });
  ok(podeConjurar(e, OU), 'convocar paga o resto');
  const s = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, OU]] }); ok(!podeConjurar(s, OU), 'controle: sem criaturas não paga');
});

// ── Orc Sureshot ──
const OS = 'Orc Sureshot';
prova(OS, 'outra criatura sua entra: criatura alvo do oponente ganha -1/-1 até o fim do turno', () => {
  const e = cena({ campo: [[0, OS], ...terrenos(1, 0), [1, 'Goblin Lackey'], [1, GB]], mao: [[0, 'Goblin Guide']] });
  conjura(e, 'Goblin Guide', alvoN(e, GB, 1));
  igual(pt(e, objN(e, 1, GB)), [1, 1]); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'passou o turno');
});
prova(OS, '-1/-1 mata a criatura 1/1 do oponente', () => {
  const e = cena({ campo: [[0, OS], ...terrenos(1, 0), [1, 'Goblin Lackey']], mao: [[0, 'Goblin Guide']] });
  conjura(e, 'Goblin Guide', alvoN(e, 'Goblin Lackey', 1)); ok(!noCampo(e, 1).includes('Goblin Lackey'), 'morreu');
});

// ── Orcish Medicine ──
const OM = 'Orcish Medicine';
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
prova(OM, 'modo indestrutível: a criatura alvo sobrevive a destruir; e amass Orcs 1', () => {
  const e = cena({ campo: [...terrenos(2, 0, SW), [0, GB]], mao: [[0, OM]] });
  conjura(e, OM, (p: any) => alvoN(e, GB)(p) >= 0 ? alvoN(e, GB)(p) : modo(1)(p));
  ok(M.temKw(e, objN(e, 0, GB), 'indestrutivel')); ok(!M.temKw(e, objN(e, 0, GB), 'vinculoVida'), 'só um modo');
  destroi(e, [objN(e, 0, GB)]); ok(noCampo(e, 0).includes(GB), 'indestrutível');
  igual(exercito(e).length, 1); igual(pt(e, exercito(e)[0]), [1, 1]);
});
prova(OM, 'modo vínculo com a vida: a criatura ganha lifelink até o fim do turno', () => {
  const e = cena({ campo: [...terrenos(2, 0, SW), [0, GB]], mao: [[0, OM]] });
  conjura(e, OM, (p: any) => alvoN(e, GB)(p) >= 0 ? alvoN(e, GB)(p) : modo(0)(p));
  ok(M.temKw(e, objN(e, 0, GB), 'vinculoVida')); andaAte(e, 'manutencao'); ok(!M.temKw(e, objN(e, 0, GB), 'vinculoVida'), 'acabou no fim do turno');
});

// ── Prickly Boggart ──
const PB = 'Prickly Boggart';
prova(PB, 'Fear: só bloqueada por criatura artefato e/ou preta', () => {
  const e = cena({ campo: [[0, PB]] }); const b = objN(e, 0, PB);
  ok(M.temKw(e, b, 'medo')); igual(pt(e, b), [1, 1]);
});
