<script lang="ts">
  // 09/12 (Felipe: "não vi nem parte para logar no site"): o login ficava só no fim da aba Lista, fora da 1ª tela.
  // Agora o canto do cabeçalho mostra "Entrar" (abre o Google direto no clique) ou quem está conectado + "Meus decks".
  import { conta, entrarGoogle, preCarregar, iniciar } from './nuvem.svelte';
  iniciar();
  function meus() {
    const vai = () => document.getElementById('meus-decks')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (location.hash !== '#lista') { location.hash = 'lista'; setTimeout(vai, 80); } else vai();
  }
  const primeiro = (n: string) => (n.includes('@') ? n.split('@')[0] : n.split(' ')[0]) || 'você';
</script>

<div class="conta-topo" id="conta-topo">
  {#if conta.uid}
    <span class="quem" title={conta.email}>Olá, <b>{primeiro(conta.nome)}</b></span>
    <button class="btn small" id="ct-meus" onclick={meus}>Meus decks{conta.decks.length ? ` (${conta.decks.length})` : ''}</button>
  {:else}
    <button class="btn primary small" id="ct-entrar" disabled={conta.carregando}
      onmouseenter={preCarregar} onfocus={preCarregar} ontouchstart={preCarregar}
      onclick={() => { entrarGoogle(); meus(); }}>Entrar com Google</button>
    <button class="btn small" id="ct-email" onclick={meus} title="Entrar com e-mail e senha, em Meus decks">e-mail</button>
  {/if}
  {#if conta.erro && !conta.uid}<p class="note erro" role="status">{conta.erro}</p>{/if}
</div>

<style>
  .conta-topo { position: absolute; top: 14px; right: 18px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: flex-end; max-width: 46%; z-index: 2; }
  .quem { font-size: .9em; opacity: .9; }
  .erro { flex-basis: 100%; text-align: right; margin: 0; font-size: .8em; }
  @media (max-width: 700px) { .conta-topo { position: static; justify-content: flex-start; max-width: none; margin-top: 10px; } }
</style>
