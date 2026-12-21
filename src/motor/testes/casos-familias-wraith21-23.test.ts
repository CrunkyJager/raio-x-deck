// src/motor/testes/casos-familias-wraith21-23.test.ts — casos de REGRA das famílias consertadas no ramo wraith-faltas21-23 (WRAITHSEER nuvem 21/12).
import { test, expect } from 'vitest';
import { cena, M, objN } from './prova/ajuda';

// 702.11d/e: "hexproof from [qualidade]" — a palavra-chave antimagia com filtro f lido contra o OBJETO fonte (como a proteção, 702.16)
test('702.11d — antimagia com f: só a fonte que bate no filtro deixa de mirar (Grizzly Bears, nCores 1)', () => {
  const e: any = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Prodigal Pyromancer'], [1, 'Ornithopter']] });
  const k = { k: 'antimagia', f: { nCores: 1 } };
  expect([M.antimagiaVale(e, k, objN(e, 1, 'Prodigal Pyromancer')), M.antimagiaVale(e, k, objN(e, 1, 'Ornithopter')), M.antimagiaVale(e, k)]).toEqual([true, false, false]);
  expect(M.antimagiaVale(e, { k: 'antimagia' }, objN(e, 1, 'Ornithopter'))).toBe(true);   // sem de/f: contra qualquer fonte
});

// 608.2h: a conta "dos marcadores do alvo" lê o objeto como está agora (ainda no campo), não o retrato do começo da resolução;
// e na sobrecarga (702.96b) o {alvo: 0} da conta vira o objeto da vez do repetirCada ('cada'), não o jogador da vez
test('608.2h/702.96b — conta de marcadores do alvo depois de pôr marcador; na sobrecarga lê cada objeto', () => {
  const e: any = cena({ campo: [[0, 'Grizzly Bears']] }); const u = objN(e, 0, 'Grizzly Bears'); u.marc = { '+1/+1': 4 };
  const ctx: any = { voce: 0, alvos: [[{ o: u.id, ts: u.ts }]], lki: { alvos: [[{ marcadores: 1 }]] } };
  expect(M.qtd(e, { conta: { de: { alvo: 0 }, o: 'marcadores', marc: '+1/+1' } }, ctx)).toBe(4);
  const d: any = { kw: [{ k: 'sobrecarga', custo: { g: 1 } }], alvos: [{ f: { tipo: ['Creature'] } }],
    fx: [{ op: 'marcador', em: { alvo: 0 }, tipoMarc: '+1/+1', qtd: { conta: { de: { alvo: 0 }, o: 'marcadores', marc: '+1/+1' } } }] };
  expect(JSON.stringify(M.fxSobrecarga(d, d.fx))).toContain('"de":"cada"');
});
