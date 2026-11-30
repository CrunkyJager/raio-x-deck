<script lang="ts">
  // Com a partida andando sozinha, para a cada gatilho ou efeito até a pessoa clicar em continuar (T22 parte 2).
  import { S, acao } from '../../mesa/mesa.svelte';
</script>

<label class="vpausa" title="Com a partida andando sozinha, para a cada gatilho ou efeito até você clicar em continuar"><input type="checkbox" data-pausa checked={S.P.vivoPausa === true} onchange={(e) => acao({ tipo: 'pausa', k: e.currentTarget.checked })}> parar em ⚡ gatilho / ✧ efeito</label>
