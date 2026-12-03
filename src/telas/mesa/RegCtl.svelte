<script lang="ts">
  // Filtro do registro da Mesa ao vivo (T22 parte 2): chips por tipo de lance, vários juntos; nenhum = todos.
  import { acao, REG, regFiltro } from '../../mesa/mesa.svelte';
  import Reportar from '../Reportar.svelte';
  const f = $derived(regFiltro());
</script>

<div class="vreg" id="v-reg" role="group" aria-label="Filtro do registro"><span class="vreg-k">Mostrar</span>
  <button class="vchip {f.length ? '' : 'on'}" data-reg="todos" aria-pressed={!f.length} onclick={() => acao({ tipo: 'reg', k: 'todos' })}>todos</button>{#each REG as [t, r]}<button class="vchip {f.includes(t) ? 'on' : ''}" data-reg={t} aria-pressed={f.includes(t)} onclick={() => acao({ tipo: 'reg', k: t })}>{r}</button>{/each}<span class="vreg-rep"><Reportar compacto /></span></div>
