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
