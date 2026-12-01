// T49 passo 5: monta as duas telas da Mesa nas caixas da casca (App.svelte): #mesa (Mesa simulada) e #aovivo (Mesa ao
// vivo). Carregado pelo main.ts depois da análise (a Mesa usa o window.RAIOX: nomes das cartas, imagens, trocas).
import { mount } from 'svelte';
import Simulada from './Simulada.svelte';
import AoVivo from './AoVivo.svelte';

export function montaMesa() {
  const m = document.getElementById('mesa'), v = document.getElementById('aovivo');
  if (m) mount(Simulada, { target: m });
  if (v) mount(AoVivo, { target: v });
}
