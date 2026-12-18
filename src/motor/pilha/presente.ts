// src/motor/pilha/presente.ts — presente (702.174): ao conjurar, pode prometer um presente a um oponente, que o recebe antes dos
// efeitos (702.174b): uma carta, um Peixe 1/1 azul virado, um Tesouro (Bilbo's Gambit) ou um turno extra (Perch Protection).
import { M, type Dado, type Estado, type PalavraChave } from '../nucleo';

const TIPOS = ['carta', 'peixeVirado', 'turnoExtra', 'tesouro'];
export const presenteDe = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'ofertaPresente' && TIPOS.includes(k.tipo));
const PEIXE = { n: 'Fish', tipos: ['Creature'], sub: ['Fish'], pt: [1, 1], cores: 'U', vm: 0 };
M.darPresente = (e: Estado, j: number, d: Dado, tipo = presenteDe(d)?.tipo) => {
  if (tipo === 'turnoExtra') return (e.turnosExtra ||= []).push(j);
  if (tipo === 'tesouro') return M.criarFichas(e, j, { nome: 'Treasure' }, 1);
  return tipo === 'peixeVirado' ? M.criarFichas(e, j, PEIXE, 1, { virada: true }) : M.comprar(e, j, 1);
};
