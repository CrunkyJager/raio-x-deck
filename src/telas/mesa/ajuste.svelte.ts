// src/telas/mesa/ajuste.svelte.ts — o "✎ Ajustar a mesa" fica ligado de uma pergunta para a outra (o Jogar.svelte é
// recriado a cada tela nova): o que está ligado e o que foi escolhido ficam aqui fora.
import type { RefCarta } from '../../mesa/ajuste';

export type AlvoAjuste = { tipo: 'jog'; k: number } | { tipo: 'carta'; k: number; c: RefCarta } | { tipo: 'zona'; k: number; z: 'cemiterio' | 'exilio' };
export const AJ = $state<{ on: boolean; alvo: AlvoAjuste | null; marc: string }>({ on: false, alvo: null, marc: '+1/+1' });
