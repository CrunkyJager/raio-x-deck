// o que a pilha mostra em português (Felipe 10/12 15:40: "não sei o que está acontecendo para decidir se respondo")
import { expect, test } from 'vitest';
import { bancoProprio } from '../dados/cartas';
import { resumirEfeito, resumirPermanente } from './resumo-efeito';

const B: any = bancoProprio();
const L = (alvos: string[][] = [], dono = 'Wilhelt') => ({ dono, este: 'esta', alvo: (k: number) => alvos[k] || [] });

test('contramágica modal: Null Elemental Blast anula o Ultra Magnus', () => {
  expect(resumirEfeito(B['Null Elemental Blast'].fx, L([['Ultra Magnus, Tactician']]), [0])).toBe('anula Ultra Magnus, Tactician');
});
test('Phelia: exila e devolve no fim do turno', () => {
  const g = B['Phelia, Exuberant Shepherd'].gat.find((x: any) => x.ev === 'ataca');
  const r = resumirEfeito(g.fx, L([['Ivora, Insatiable Heir']]))!;
  expect(r).toMatch(/^exila Ivora, Insatiable Heir; no fim do turno, /);
});
test('compra e remoção comuns', () => {
  expect(resumirEfeito(B['Brainstorm'].fx, L())).toMatch(/^Wilhelt compra 3 cartas/);
  expect(resumirEfeito(B['Swords to Plowshares'].fx, L([['Stangg, Echo Warrior']]))).toMatch(/^exila Stangg, Echo Warrior/);
});
test('permanente sem efeito: entra no campo', () => {
  expect(resumirPermanente(B['Tomb Tyrant'] || { tipos: ['Creature'], pt: [3, 3] })).toMatch(/^entra no campo \(criatura/);
  expect(resumirPermanente(B['Brainstorm'])).toBeNull();
});
test('efeito desconhecido não inventa nada', () => {
  expect(resumirEfeito([{ op: 'algoNovo' }], L())).toBeNull();
});
