// src/motor/testes/prova/mesa-wraith29-1.test.ts — WRAITHSEER nuvem 29/12: faltas consertadas pela CAUSA.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import fs from 'node:fs';
import { test } from 'vitest';
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, conj, terrenos, naZona, noCampo, objN, ate, atacaCom, fecha, andaAte } from './ajuda';
import { H } from '../../efeitos';
const cena = (cfg?: any): any => cenaBase(cfg);
const BANCO = 'banco/cartas/';
const cartas = () => fs.readdirSync(BANCO).map(f => JSON.parse(fs.readFileSync(BANCO + f, 'utf8')));

// ── família "manifestar de outra zona" (701.40a): manifestar com de 'mao' (o jogador escolhe na mão) e resultado = quantas ──
const KZ = 'Kozilek, the Broken Reality';
const kozilek = (alvos: number[]) => {
  const e = cena({ campo: terrenos(9, 0, 'Wastes'), mao: [[0, KZ], [0, 'Grizzly Bears'], [0, 'Shock'], [0, 'Forest'], [1, 'Llanowar Elves'], [1, 'Mountain'], [1, 'Island']] });
  const compras0 = e.jogs[0].zonas.grimorio.length;
  conj(e, KZ);
  let usados: number[] = [];
  resolveTudo(e, (p: any) => {
    if (p.tipo !== 'alvo') return -1;
    const k = p.ops.findIndex((o: any) => o.jog !== undefined && alvos.includes(o.jog) && !usados.includes(o.jog));
    if (k >= 0) { usados.push(p.ops[k].jog); return k; }
    return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum');
  });
  return { e, comprou: compras0 - e.jogs[0].zonas.grimorio.length };
};
const viradas = (e: any, j: number) => e.campo.filter((id: number) => e.objs[id].ctrl === j && M.viradaBaixo(e.objs[id])).length;
prova(KZ, 'When you cast this spell, up to two target players each manifest two cards from their hands. For each card manifested this way, you draw a card', () => {
  const { e, comprou } = kozilek([0, 1]);
  ok(noCampo(e, 0).includes(KZ), 'Kozilek resolveu');
  igual(viradas(e, 0), 2, 'eu manifestei duas da mão');
  igual(viradas(e, 1), 2, 'o oponente manifestou duas da mão');
  igual(e.jogs[1].zonas.mao.length, 1, 'o oponente ficou com uma na mão');
  igual(comprou, 4, 'quatro manifestadas: compro quatro');
  const m = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 1 && M.viradaBaixo(o));
  igual([M.poder(e, m), M.resistencia(e, m)], [2, 2], 'manifestada é 2/2');
});
prova(KZ, 'controle: só o oponente como alvo — eu não manifesto e compro duas', () => {
  const { e, comprou } = kozilek([1]);
  igual(viradas(e, 0), 0); igual(viradas(e, 1), 2); igual(comprou, 2);
});
test('regra: manifestar de mao — escolhe na mão, não no grimório; com menos cartas manifesta as que tem', () => {
  const e = cena({ mao: [[1, 'Island']] }); const g = e.jogs[1].zonas.grimorio.length;
  const ctx: any = { voce: 1, este: -1, alvos: [] };
  H.manifestar.fx(e, { op: 'manifestar', de: 'mao', qtd: 2 } as any, ctx, (_j: number, _t: string, ops: any[]) => ops[0]);
  igual(ctx.resultado, 1, 'só uma na mão'); igual(e.jogs[1].zonas.mao.length, 0); igual(e.jogs[1].zonas.grimorio.length, g, 'grimório intacto');
  ok(!H.manifestar.ok!({ op: 'manifestar', de: 'mao', pavor: true } as any), 'pavor da mão não existe');
  ok(!H.manifestar.ok!({ op: 'manifestar', de: 'cemiterio' } as any));
  ok(cartas().some(d => JSON.stringify(d).includes('"op":"manifestar","quem":{"alvo":0},"de":"mao"')), 'o Kozilek usa o campo');
  ok(naZona(e, 1, 'mao').length === 0);
});

// ── família "exila até achar o que bate" (cascata com filtro só: soFiltro) e "tudo o exilado com isto vai ao fundo" (fundoCom 'anterior') ──
const PS = 'Possibility Storm';
const tempestade = (mao: string, topo: string[], campo: [number, string][] = terrenos(4, 0, 'Forest') as any) => {
  const e = cena({ campo: [[1, PS], ...campo], mao: [[0, mao]] });
  for (const n of topo) e.por(0, n, { zona: 'grimorio' });   // o último fica no topo
  conj(e, mao); resolveTudo(e, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1);
  const g = e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n);
  return { e, g };
};
prova(PS, 'Whenever a player casts a spell from their hand, that player exiles it, then exiles cards from the top until a card that shares a card type with it; may cast that card free; the rest on the bottom', () => {
  const { e, g } = tempestade('Grizzly Bears', ['Llanowar Elves', 'Shock']);
  ok(!noCampo(e, 0).includes('Grizzly Bears'), 'a mágica conjurada foi exilada (não resolve)');
  ok(noCampo(e, 0).includes('Llanowar Elves'), 'achou a criatura e conjurou de graça');
  igual(g.slice(0, 2).sort(), ['Grizzly Bears', 'Shock'], 'a mágica e a instantânea pulada foram ao fundo');
  igual(e.jogs[0].zonas.exilio.length, 0, 'nada fica no exílio');
});
prova(PS, 'controle: terreno artefato tem o tipo Artifact em comum com o Sol Ring: para nele, não se conjura terreno, os dois vão ao fundo', () => {
  const { e, g } = tempestade('Sol Ring', ['Grizzly Bears', 'Seat of the Synod'], terrenos(1, 0, 'Wastes') as any);
  ok(!noCampo(e, 0).includes('Sol Ring') && !noCampo(e, 0).includes('Seat of the Synod'));
  igual(g.slice(0, 2).sort(), ['Seat of the Synod', 'Sol Ring']);
  igual(g[g.length - 1], 'Grizzly Bears', 'o que vinha depois do Seat ficou no topo');
});
test('regra: descobrir soFiltro/fundoCom só valem com cascata (e soFiltro com f)', () => {
  ok(H.descobrir.ok!({ op: 'descobrir', cascata: true, soFiltro: true, fundoCom: 'anterior', f: { tipoCartaEmComum: 'doEvento' } } as any));
  ok(!H.descobrir.ok!({ op: 'descobrir', cascata: true, soFiltro: true } as any), 'soFiltro sem f');
  ok(!H.descobrir.ok!({ op: 'descobrir', soFiltro: true, f: { tipo: ['Creature'] } } as any), 'soFiltro sem cascata');
  ok(!H.descobrir.ok!({ op: 'descobrir', fundoCom: 'anterior' } as any), 'fundoCom sem cascata');
});

// ── família "outro jogador declara os bloqueios" (509.1): op escolherBloqueios, só neste combate, sem obrigar ──
const OD = 'Odric, Master Tactician';
const odric = (atacam: string[]) => {
  const e = cena({ campo: [[0, OD], [0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Ornithopter'], [1, 'Hill Giant'], [1, 'Wall of Blossoms']] });
  for (const o of e.campo.map((id: number) => e.objs[id])) o.doente = false;
  const quem: number[] = [];
  ate(e, 'atacar'); for (const n of atacam) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  const gig = objN(e, 1, 'Hill Giant'), urso = objN(e, 0, 'Grizzly Bears');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; quem.push(p.j);
    const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && o.id === gig.id && o.atk === urso.id);
    return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); });
  return { e, quem };
};
prova(OD, 'Whenever Odric and at least three other creatures attack, you choose which creatures block this combat and how those creatures block', () => {
  const { e, quem } = odric([OD, 'Grizzly Bears', 'Llanowar Elves', 'Ornithopter']);
  ok(quem.length > 0 && quem.every(j => j === 0), 'quem declara os bloqueios é o atacante: ' + JSON.stringify(quem));
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'escolhi o Hill Giant bloqueando o urso');
  igual(e.jogs[1].vida, 40 - 3 - 1 - 0, 'o Wall of Blossoms não bloqueou: escolhi que não');
});
prova(OD, 'controle: Odric e só mais duas atacando — o defensor declara', () => {
  const { quem } = odric([OD, 'Grizzly Bears', 'Llanowar Elves']);
  ok(quem.length > 0 && quem.every(j => j === 1), 'o defensor declara: ' + JSON.stringify(quem));
});
test('regra: escolherBloqueios vale só no combate em que resolveu (fica em e.turno.combate)', () => {
  const e = cena({ campo: [[0, OD]] });
  H.escolherBloqueios.fx(e, { op: 'escolherBloqueios' } as any, { voce: 0, este: -1, alvos: [] } as any, undefined as any);
  ok(!e.turno.combate, 'fora do combate não faz nada');
  ok(!H.escolherBloqueios.ok!({ op: 'escolherBloqueios', quem: 'cadaOponente' } as any));
  ok(cartas().filter(d => JSON.stringify(d).includes('"op":"escolherBloqueios"')).some(d => d.n === OD));
});
