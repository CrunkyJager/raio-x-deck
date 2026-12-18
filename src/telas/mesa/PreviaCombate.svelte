<script lang="ts">
  // Prévia do combate (plano mesa-amigos, item 1): o que acontece se confirmar. Bloqueio: a prévia vem em cada opção
  // da pergunta (perguntas.ts; a marcada, ou a do "Pronto" sem marcar). Ataque: o Worker refaz a cada clique
  // (previa.svelte.ts). marca = põe a caveira ☠ nas cartas da mesa que morrem (pelo data-oid, como as setas).
  import { PREVIA } from '../../mesa/previa.svelte';
  import type { PreviaCombate } from '../../mesa/previa-combate';
  const { q, escV = null, marca = false }: { q: any; escV?: any; marca?: boolean } = $props();
  const ehBloqueio = $derived(!!q && q.tipo === 'escolha' && q.ops.some((x: any) => x.pv));
  const pv: PreviaCombate | null = $derived.by(() => {
    if (!q) return null;
    if (q.tipo === 'ataque') return PREVIA.n === q.n ? PREVIA.pv : null;
    if (!ehBloqueio) return null;
    const x = (escV != null && q.ops.find((o: any) => o.v === escV && o.pv)) || q.ops.find((o: any) => o.pr);
    return x ? x.pv : null;
  });
  const espera = $derived(!!q && q.tipo === 'ataque' && PREVIA.n === q.n && PREVIA.espera);
  const titulo = $derived(q && q.tipo === 'ataque' ? 'Se atacar assim' : escV != null ? 'Se escolher esta' : 'Se não bloquear mais');
  $effect(() => {
    if (!marca || !pv || !pv.mortos.length) return;
    const els = pv.mortos.flatMap(id => [...document.querySelectorAll<HTMLElement>(`[data-oid="${id}"]`)]);
    for (const el of els) el.classList.add('pv-morre');
    return () => { for (const el of els) el.classList.remove('pv-morre'); };
  });
</script>

{#if pv || espera}
  <div class="ja-previa {pv && pv.letal ? 'letal' : ''}" role="status" aria-live="polite">
    <span class="c-k">Prévia · {titulo}</span>
    {#if pv}<ul>{#each pv.partes as t}<li class={t.startsWith('LETAL') ? 'le' : t.startsWith('☠') ? 'mo' : ''}>{t}</li>{/each}</ul>{:else}<p class="note">Calculando…</p>{/if}
  </div>
{/if}

<style>
  .ja-previa { margin: 6px 0; padding: 6px 10px; border: 1px solid var(--line, #3a3f4a); border-radius: 8px; background: rgba(0, 0, 0, .25); text-align: left; font-size: .9em; }
  .ja-previa.letal { border-color: #e0574f; }
  .ja-previa ul { margin: 4px 0 0; padding-left: 18px; }
  .ja-previa li.mo { color: #f0a29c; }
  .ja-previa li.le { color: #ff6b61; font-weight: 700; }
  .ja-previa .note { margin: 4px 0 0; }
  /* na janela do bloqueio (celular 390×700): a prévia não empurra o Confirmar para fora da tela */
  :global(.ja-esc) .ja-previa { max-height: 20dvh; overflow: auto; margin: 0; }
  :global(.ja-esc:has(.ja-previa)) { overflow: auto; }
  @media (max-height: 800px) { :global(.ja-esc) .ja-previa { max-height: 16dvh; } :global(.ja-esc:has(.ja-previa) .ja-esc-dica) { display: none; } }
  :global(.jc.pv-morre) { position: relative; outline: 2px solid #e0574f; }
  :global(.jc.pv-morre)::after { content: '☠'; position: absolute; top: 2px; left: 2px; font-size: 20px; line-height: 1; color: #fff; text-shadow: 0 0 4px #000, 0 0 2px #e0574f; pointer-events: none; z-index: 3; }
</style>
