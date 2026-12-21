// src/motor/testes/prova/mesa-wraith21-7.test.ts — WRAITHSEER nuvem 21/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, objN, noCampo } from './ajuda';

// ---------- família: ganharControle já cobre "o jogador alvo ganha o controle deste" e "todas até o fim do turno" ----------
prova('Pumpkin Bombs', '{T}, descarta 2: compra 3, marcador de pavio, dano ao oponente alvo e ele ganha o controle deste', () => {
  const e = cena({ campo: [[0, 'Pumpkin Bombs']], mao: [[0, 'Island'], [0, 'Forest']] });
  const vida = e.jogs[1].vida;
  ativa(e, 'Pumpkin Bombs'); resolveTudo(e);
  igual(naZona(e, 0, 'mao').length, 3, 'compra 3');
  igual(e.jogs[1].vida, vida - 1, '1 marcador de pavio = 1 de dano');
  ok(noCampo(e, 1).includes('Pumpkin Bombs'), 'o oponente controla');
  ok(!noCampo(e, 0).includes('Pumpkin Bombs'), 'você não controla mais');
});
prova('Rowan, Fearless Sparkmage', '−9: ganha o controle de todas as criaturas até o fim do turno, desvira e dá ímpeto', () => {
  const e = cena({ campo: [[0, 'Rowan, Fearless Sparkmage'], [1, 'Hill Giant', { virada: true, doente: true }]] });
  objN(e, 0, 'Rowan, Fearless Sparkmage').marc.loyalty = 9;
  ativa(e, 'Rowan, Fearless Sparkmage', 2); resolveTudo(e);
  const g = objN(e, 0, 'Hill Giant'); ok(!!g, 'você controla o Hill Giant');
  ok(!g.virada, 'desvirada'); ok(M.temKw(e, g, 'pressa'), 'ímpeto');
});
