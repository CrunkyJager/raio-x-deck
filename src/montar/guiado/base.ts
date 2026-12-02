/* Montar guiado: o que os módulos do guiado usam do montar.ts (deck atual, índice, redesenho, papéis…).
   O montar.ts chama ligar() uma vez ao carregar; antes disso nada aqui é usado (só funções chamadas pela tela). */
import type { RaioX, Carta } from '../../analise/analise';
import type { Base } from '../montar';
export type { Deck } from '../montar';
export type Dic<T = any> = Record<string, T>;
export type Campo = HTMLInputElement;

export let base!: Base;
export let raioX!: RaioX;
export let carta!: (n: string) => Carta;
export function ligar(b: Base) { base = b; raioX = b.raioX; carta = b.carta; }
