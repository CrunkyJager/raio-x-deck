<script lang="ts" module>
  // reporte kanQQELi (16/12): a tela é refeita a cada lance e a seta "ia e voltava" em todos eles; a que já estava
  // no lance anterior aparece pronta, só a nova se desenha
  let vistas = new Set<string>();
</script>

<script lang="ts">
  // Setas da Mesa (Felipe 10/12 17h45): da carta-fonte até o alvo enquanto a mágica/habilidade está na pilha,
  // atacante → jogador/planeswalker atacado, bloqueador → atacante. Uma camada SVG por cima da mesa, cor por
  // jogador; some sozinha quando a pilha resolve ou o combate acaba (a tela é refeita a cada lance).
  // Cada seta liga dois seletores CSS (o destino pode ser uma lista: vale o primeiro que estiver na tela) dentro da mesa: [data-oid="id"] (permanente), [data-j="k"] (lugar do
  // jogador) e [data-pl="i"] (item da pilha, para a mágica que ainda não tem carta no campo).
  import { onMount } from 'svelte';
  export interface Seta { de: string; para: string | string[]; cor: string; tipo: 'pilha' | 'ataque' | 'bloqueio' }
  const { mesa, setas }: { mesa: HTMLElement | null; setas: Seta[] } = $props();

  type Linha = { d: string; cor: string; tipo: string; x2: number; y2: number; ang: number; ja: boolean };
  const antes = vistas;
  let linhas = $state<Linha[]>([]), larg = $state(0), alt = $state(0);

  // centro do elemento, relativo à mesa; lugar de jogador mira no selo de vida
  function ponto(sel: string, base: DOMRect) {
    const el = mesa?.querySelector<HTMLElement>(sel) || mesa?.parentElement?.querySelector<HTMLElement>(sel); if (!el) return null;   // a mão fica fora da mesa (seta ao escolher alvo)
    // jogador: mira no selo de vida; item da pilha: sai da imagem da carta (não do meio do texto)
    const alvo = el.matches('[data-j]') ? el.querySelector<HTMLElement>('.ja-selo') || el : el.matches('[data-pl]') ? el.querySelector<HTMLElement>('img') || el : el;
    const r = alvo.getBoundingClientRect(); if (!r.width && !r.height) return null;
    return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, r };
  }
  function desenhar() {
    if (!mesa) return;
    const base = mesa.getBoundingClientRect(); larg = base.width; alt = base.height;
    const novas: Linha[] = [], chaves = new Set<string>();
    for (const s of setas) {
      const chave = s.tipo + '|' + s.de + '|' + String(s.para); chaves.add(chave);
      const a = ponto(s.de, base), b = (Array.isArray(s.para) ? s.para : [s.para]).map(p => ponto(p, base)).find(Boolean) || null; if (!a || !b || (a.x === b.x && a.y === b.y)) continue;
      // a ponta para na borda do alvo (não no meio da carta), e a linha faz uma curva leve
      const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy), recuo = Math.min(dist * 0.4, Math.max(14, Math.min(b.r.width, b.r.height) * 0.45));
      const x2 = b.x - (dx / dist) * recuo, y2 = b.y - (dy / dist) * recuo;
      const mx = (a.x + x2) / 2 - dy * 0.12, my = (a.y + y2) / 2 + dx * 0.12;
      const ang = Math.atan2(y2 - my, x2 - mx) * 180 / Math.PI;
      novas.push({ d: `M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`, cor: s.cor, tipo: s.tipo, x2, y2, ang, ja: antes.has(chave) });
    }
    linhas = novas; vistas = chaves;
  }
  // a lista muda sem refazer a tela (alvo marcado na janela de escolha): redesenha
  $effect(() => { void setas; requestAnimationFrame(desenhar); });
  onMount(() => {
    let quadro = requestAnimationFrame(() => { quadro = requestAnimationFrame(desenhar); });   // depois do layout (as imagens já têm tamanho reservado)
    const obs = typeof ResizeObserver !== 'undefined' && mesa ? new ResizeObserver(() => desenhar()) : null;
    if (obs && mesa) obs.observe(mesa);
    const tarde = setTimeout(desenhar, 400);   // imagens que chegaram depois mudam o lugar das cartas
    return () => { cancelAnimationFrame(quadro); obs?.disconnect(); clearTimeout(tarde); };
  });
</script>

{#if linhas.length}
  <svg class="ja-setas" width={larg} height={alt} viewBox="0 0 {larg} {alt}" aria-hidden="true">
    {#each linhas as l, i (i)}
      <g class="seta {l.tipo} {l.ja ? 'ja' : ''}" style="--c:{l.cor}">
        <path class="sombra" d={l.d} />
        <path class="linha" d={l.d} pathLength="100" />
        <polygon class="ponta" points="0,0 -13,-7 -13,7" transform="translate({l.x2.toFixed(1)},{l.y2.toFixed(1)}) rotate({l.ang.toFixed(1)})" />
      </g>
    {/each}
  </svg>
{/if}

<style>
  .ja-setas { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 30; overflow: visible; }
  .seta path { fill: none; stroke-linecap: round; }
  .seta .sombra { stroke: #000a; stroke-width: 7; }
  .seta .linha { stroke: var(--c); stroke-width: 3.5; stroke-dasharray: 100; stroke-dashoffset: 100; animation: setaVai .35s ease-out forwards; filter: drop-shadow(0 0 4px var(--c)); }
  .seta.bloqueio .linha { stroke-dasharray: 6 5; stroke-dashoffset: 0; animation: setaPisca .35s ease-out both; }
  .seta .ponta { fill: var(--c); stroke: #000a; stroke-width: 1.5; opacity: 0; animation: setaPisca .2s ease-out .3s forwards; }
  @keyframes setaVai { to { stroke-dashoffset: 0; } }
  @keyframes setaPisca { from { opacity: 0; } to { opacity: 1; } }
  .seta.ja .linha, .seta.ja .ponta { animation: none; stroke-dashoffset: 0; opacity: 1; }
  @media (prefers-reduced-motion: reduce) { .seta .linha, .seta .ponta { animation: none; stroke-dashoffset: 0; opacity: 1; } }
</style>
