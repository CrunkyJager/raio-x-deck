// src/motor/testes/prova/mesa-wraith23-21.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela CAUSA (uma família por bloco).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { test } from 'vitest';
import { prova, cena as cenaBase, M, ok, igual, objN, podeConjurar, conj, resolveTudo, noCampo } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);

// ── família "conta de estado fora do efeito": tipoMaisComum só olha o campo, mas não era aceita em estática/condição/mana ──
test('regra: a conta tipoMaisComum vale em estática e condição (não só em efeito)', () => {
  ok(M.contaOk({ de: 'tipoMaisComum' }, 'est'), 'estática'); ok(M.contaOk({ de: 'tipoMaisComum' }, 'cond'), 'condição');
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Ornithopter'], [1, 'Grizzly Bears']] });
  igual(M.qtd(e, { conta: { de: 'tipoMaisComum' } }, { voce: 0, este: -1 }), 2, 'dois Ursos seus (o do oponente não conta)');
});
const WT = 'White Lotus Tile', VC = 'Victory Chimes';
prova(WT, '{T}: Add X mana of any one color, where X is the greatest number of creatures you control that have a creature type in common (3 Ursos: paga {3})', () => {
  const e = cena({ campo: [[0, WT], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Ornithopter']], mao: [[0, VC]] });
  ok(podeConjurar(e, VC), 'a Tile sozinha paga {3}'); conj(e, VC); resolveTudo(e);
  ok(noCampo(e, 0).includes(VC), 'Victory Chimes no campo'); ok(objN(e, 0, WT).virada, 'a Tile virou');
});
prova(WT, 'controle: com dois Ursos (X = 2) a Tile não paga {3}; e entra virada', () => {
  const e = cena({ campo: [[0, WT], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Ornithopter']], mao: [[0, VC]] });
  ok(!podeConjurar(e, VC), 'X = 2 não paga {3}');
  igual(M.carta(WT).subst[0].muda, { virada: true }, 'This artifact enters tapped');
});
