// src/motor/testes/prova/mesa-wraith30-6.test.ts — WRAITHSEER nuvem 30/12: reprovadas do EXARCH 30/12 (Karoo, Sorin, Vengeful Bloodlord, Demon of Fate's Design).
// O esperado vem do texto Oracle, nunca do que o motor devolve.
import { prova, cena as cenaBase, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, podeConjurar, ativa } from './ajuda';
import { test } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const PL = 'Plains', MT = 'Mountain', KA = 'Karoo', IS = 'Island';
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const talvez = (r: 'sim' | 'nao') => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === r) : -1;
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };

// ───────── Karoo e a família "sacrifice it unless you return an untapped <tipo> you control" (CR 118.12: quem paga escolhe)
prova('Karoo', 'recusando devolver o Plains, o Karoo é sacrificado e o Plains fica', () => {
  const e = cena({ campo: [[0, PL]], mao: [[0, KA], A] }); jogaTerreno(e, KA, talvez('nao'));
  ok(!noCampo(e, 0).includes(KA), 'Karoo sacrificado'); ok(cemit(e).includes(KA), 'no cemitério'); ok(noCampo(e, 0).includes(PL), 'Plains fica');
});
prova('Karoo', 'aceitando: o Plains volta à mão e o Karoo fica virado (controle)', () => {
  const e = cena({ campo: [[0, PL]], mao: [[0, KA], A] }); jogaTerreno(e, KA, talvez('sim'));
  ok(noCampo(e, 0).includes(KA), 'Karoo ficou'); ok(naMaoN(e).includes(PL), 'Plains na mão'); ok(virado(e, KA), 'virado');
});
prova('Karoo', 'sem Plains desvirado (só Mountain, ou Plains virado) o Karoo é sacrificado mesmo dizendo sim', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, KA], A] }); jogaTerreno(e, KA, talvez('sim')); ok(!noCampo(e, 0).includes(KA), 'sem Plains');
  const f = cena({ campo: [[0, PL, { virada: true }]], mao: [[0, KA], A] }); jogaTerreno(f, KA, talvez('sim')); ok(!noCampo(f, 0).includes(KA), 'Plains virado'); ok(noCampo(f, 0).includes(PL));
});
prova('Coral Atoll', 'mesma família: recusar devolver a Island sacrifica o Coral Atoll; aceitar devolve a Island', () => {
  const e = cena({ campo: [[0, IS]], mao: [[0, 'Coral Atoll'], A] }); jogaTerreno(e, 'Coral Atoll', talvez('nao'));
  ok(!noCampo(e, 0).includes('Coral Atoll'), 'sacrificado'); ok(noCampo(e, 0).includes(IS), 'Island fica');
  const f = cena({ campo: [[0, IS]], mao: [[0, 'Coral Atoll'], A] }); jogaTerreno(f, 'Coral Atoll', talvez('sim'));
  ok(noCampo(f, 0).includes('Coral Atoll'), 'fica'); ok(naMaoN(f).includes(IS), 'Island na mão');
});
// regra genérica (banco): "sacrifice it unless you <ação>" é escolha (118.12). A ação vem com talvez e o sacrifício com se.pagou false;
// nenhuma carta pode sacrificar-se só quando "não existe" o alvo da ação e depois fazer a ação sem perguntar (o erro antigo do Karoo).
test('banco: "sacrifique a menos que" nunca vira ação obrigatória (118.12)', () => {
  const dir = 'banco/cartas'; const ruins: string[] = [];
  for (const a of readdirSync(dir)) {
    const c = JSON.parse(readFileSync(dir + '/' + a, 'utf8'));
    for (const g of c.gat || []) { const fx = g.fx || []; for (let i = 0; i + 1 < fx.length; i++) if (fx[i].op === 'sacrificar' && fx[i].em === 'este' && fx[i].se?.nao?.existe && !fx[i + 1].talvez && fx[i + 1].op === 'mover') ruins.push(c.n); }
  }
  igual(ruins, [], 'cartas com o sacrifício trocado por ação obrigatória');
});

// ───────── Sorin, Vengeful Bloodlord e a família "palavra-chave concedida vale no dano de habilidade da própria permanente" (702.15b, 702.2b)
const SO = 'Sorin, Vengeful Bloodlord';
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usa = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
prova(SO, '+2 no meu turno: 1 de dano ao oponente (39) e eu ganho 1 (41): o Sorin tem vínculo com a vida', () => {
  const e = cena({ campo: [pw(SO, 4)], mao: [A] }); usa(e, SO, 0, alvoJ(1)); igual(e.jogs[1].vida, 39); igual(e.jogs[0].vida, 41, 'vínculo do próprio Sorin');
});
prova(SO, 'controle: +2 num planeswalker do oponente também cura 1 (dano a qualquer coisa conta)', () => {
  const e = cena({ campo: [pw(SO, 4), [1, 'Archangel Elspeth', { obj: { marc: { loyalty: 4 } } }]], mao: [A] }); usa(e, SO, 0, alvoN(e, 'Archangel Elspeth'));
  igual((objN(e, 1, 'Archangel Elspeth').marc as any).loyalty, 3); igual(e.jogs[0].vida, 41);
});
prova('Basilisk Collar', 'regra geral: Prodigal Pyromancer equipado (vínculo e toque mortífero concedidos) ganha 1 ao pingar e mata o Hill Giant com 1 de dano', () => {
  const e = cena({ campo: [[0, 'Prodigal Pyromancer']], mao: [A] }); const py = objN(e, 0, 'Prodigal Pyromancer'); py.doente = false;
  e.por(0, 'Basilisk Collar', { obj: { anexo: { id: py.id, ts: py.ts } } }); usa(e, 'Prodigal Pyromancer', 0, alvoJ(1)); igual(e.jogs[1].vida, 39); igual(e.jogs[0].vida, 41, 'vínculo da Collar');
  const f = cena({ campo: [[0, 'Prodigal Pyromancer'], [1, 'Hill Giant']], mao: [A] }); const pf = objN(f, 0, 'Prodigal Pyromancer'); pf.doente = false;
  f.por(0, 'Basilisk Collar', { obj: { anexo: { id: pf.id, ts: pf.ts } } }); usa(f, 'Prodigal Pyromancer', 0, alvoN(f, 'Hill Giant')); ok(!noCampo(f, 1).includes('Hill Giant'), 'toque mortífero concedido');
  const g = cena({ campo: [[0, 'Prodigal Pyromancer']], mao: [A] }); objN(g, 0, 'Prodigal Pyromancer').doente = false; usa(g, 'Prodigal Pyromancer', 0, alvoJ(1)); igual(g.jogs[0].vida, 40, 'sem a Collar: sem vínculo');
});

// ───────── Demon of Fate's Design: custo em vida igual ao VM (119.4, 118.3): a mesma conta na mão e na zona de comando
const DF = "Demon of Fate's Design", SY = "Sythis, Harvest's Hand";   // Sythis: {G}{W}, VM 2 (Scryfall)
const jogaCom = (e: any, n: string) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };
prova(DF, 'Sythis (VM 2) com 1 de vida: não sai pela vida nem da mão nem da zona de comando', () => {
  const m = cena({ campo: [[0, DF]], mao: [[0, SY], A] }); m.jogs[0].vida = 1; ok(!podeConjurar(m, SY), 'mão');
  const c = cena({ cmd: [SY], campo: [[0, DF]], mao: [A] }); c.jogs[0].vida = 1; ok(!podeConjurar(c, SY), 'comando');
});
prova(DF, 'Sythis com 2 de vida pode pagar 2 (119.4: vida igual ao custo basta) da mão e da zona de comando; com 3 paga e fica com 1, igual nas duas', () => {
  const m = cena({ campo: [[0, DF]], mao: [[0, SY], A] }); m.jogs[0].vida = 2; ok(podeConjurar(m, SY), 'mão');
  const c = cena({ cmd: [SY], campo: [[0, DF]], mao: [A] }); c.jogs[0].vida = 2; ok(podeConjurar(c, SY), 'comando');
  const n = cena({ campo: [[0, DF]], mao: [[0, SY], A] }); n.jogs[0].vida = 3; jogaCom(n, SY); ok(noCampo(n, 0).includes(SY)); igual(n.jogs[0].vida, 1, 'mão: pagou 2');
  const d = cena({ cmd: [SY], campo: [[0, DF]], mao: [A] }); d.jogs[0].vida = 3; jogaCom(d, SY); ok(noCampo(d, 0).includes(SY)); igual(d.jogs[0].vida, 1, 'comando: pagou 2');
});
prova(DF, 'Rhystic Study (VM 3) com 2 de vida: não; com 4: sim e fica com 1', () => {
  const e = cena({ campo: [[0, DF]], mao: [[0, 'Rhystic Study'], A] }); e.jogs[0].vida = 2; ok(!podeConjurar(e, 'Rhystic Study'));
  const f = cena({ campo: [[0, DF]], mao: [[0, 'Rhystic Study'], A] }); f.jogs[0].vida = 4; jogaCom(f, 'Rhystic Study'); igual(f.jogs[0].vida, 1);
});
