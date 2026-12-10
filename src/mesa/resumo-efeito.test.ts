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
test('texto sem número quando a quantidade depende do jogo, e "no alvo"', () => {
  expect(resumirEfeito([{ op: 'ficha', qtd: { conta: { de: 'x' } }, token: { pt: [1, 1], sub: ['Goblin'] } }], L())).toBe('cria X fichas 1/1 de Goblin');
  expect(resumirEfeito([{ op: 'ficha', qtd: { conta: { de: 'resultado' } }, token: { pt: [1, 1], sub: ['Pest'] } }], L())).toBe('cria fichas 1/1 de Pest');
  expect(resumirEfeito([{ op: 'marcador', em: { alvo: 0 }, tipoMarc: '+1/+1', qtd: 1 }], L())).toBe('põe 1 marcador +1/+1 no alvo');
  expect(resumirEfeito([{ op: 'sacrificar', quem: 'voce', f: { tipo: ['Creature'] }, qtd: 1 }], L())).toBe('Wilhelt sacrifica uma criatura');
});
test('efeito com condição avisa (Dispatch: exila só com metalcraft)', () => {
  expect(resumirEfeito(B['Dispatch'].fx, L([['Avacyn\'s Pilgrim']]))).toBe("vira Avacyn's Pilgrim; exila Avacyn's Pilgrim (se a condição da carta valer)");
});
