// 17/12 (reporte de 16/12: "não tem botão para passar a prioridade sozinho / gatilhos acontecendo sozinhos"):
// "Passar até o meu turno" e "Passar até algo novo acontecer" (passe.ts). Desligam no começo do seu turno; o "novo"
// para com mágica/gatilho de oponente que entrou na pilha ou com ataque contra você; o aviso diz o que vai resolver.
import { it, expect } from 'vitest';
import { ligarPasse, decidirPasse, avisoDoPasse, atacandoVoce } from './passe';

const EU = 0, nomes = ['Você', 'Voja'];
const q = (da: number, pl: any[] = [], quadro: any = null) => ({ tipo: 'lanca', da, pl, quadro });
const gat = { n: 'Voja, Jaws of the Conclave', k: 1, tp: 'gatilho', fz: 'cria uma ficha Elfo 1/1' };

it('até o meu turno: passa no turno do oponente e desliga no começo do seu', () => {
  const P = ligarPasse('turno', q(EU), EU);
  expect(decidirPasse(P, q(EU), EU)).toBe('passa');            // resto do seu turno
  expect(decidirPasse(P, q(1, [gat]), EU)).toBe('passa');      // gatilho do oponente: passa (com aviso)
  expect(decidirPasse(P, q(EU), EU)).toBe('para');             // seu turno começou
});

it('até algo novo: para com item de oponente que entrou na pilha', () => {
  const P = ligarPasse('novo', q(1), EU);
  expect(decidirPasse(P, q(1), EU)).toBe('passa');
  expect(decidirPasse(P, q(1, [gat]), EU)).toBe('para');
  // o que já estava na pilha ao ligar não conta
  const P2 = ligarPasse('novo', q(1, [gat]), EU);
  expect(decidirPasse(P2, q(1, [gat]), EU)).toBe('passa');
  // a sua própria mágica na pilha não é novidade
  expect(decidirPasse(P2, q(1, [{ n: 'Swords to Plowshares', k: EU, tp: 'magica' }]), EU)).toBe('passa');
});

it('até algo novo: para quando um oponente ataca você', () => {
  const quadro = { j: [{ perm: [{ id: 5 }] }, { perm: [{ id: 9, ao: { j: EU } }] }] };
  expect(atacandoVoce(q(1, [], quadro), EU)).toBe(true);
  expect(atacandoVoce(q(1, [], { j: [{ perm: [] }, { perm: [{ id: 9 }] }] }), EU)).toBe(false);
  const P = ligarPasse('novo', q(1), EU);
  expect(decidirPasse(P, q(1, [], quadro), EU)).toBe('para');
  // o "até o meu turno" não para no ataque (o bloqueio continua perguntado à parte)
  expect(decidirPasse(ligarPasse('turno', q(1), EU), q(1, [], quadro), EU)).toBe('passa');
});

it('aviso curto do que o oponente põe na pilha', () => {
  expect(avisoDoPasse(q(1, [gat]), EU, nomes)).toBe('Gatilho de Voja — Voja, Jaws of the Conclave: cria uma ficha Elfo 1/1');
  expect(avisoDoPasse(q(1, [{ n: 'Brainstorm', k: EU, tp: 'magica' }]), EU, nomes)).toBe(null);
});
