<script lang="ts">
  // Escolher o alvo clicando na mesa (plano mesa-amigos, item 6.3; Arena). Enquanto a grade de escolha está fechada
  // (Jogar.svelte já começa com ela fechada quando algum alvo está na mesa), os alvos acendem: carta, Aura/Equipamento
  // preso (sobe para dar para tocar), grupo de terrenos e a barra do jogador. Clique responde; passar o mouse chama
  // mira(v), e a seta da fonte até o alvo sai em Jogar (data-am = as opções que o elemento responde).
  // "Ver a lista ▲" (em Jogar) abre a grade de antes, para o que não está na mesa.
  import { onMount } from 'svelte';
  import { alvosNaMesa, seletorAlvo } from '../../mesa/alvo-mesa';
  import type { TelaEu } from '../../mesa/mesa.svelte';
  const { T, mesa, ativo, trava, resp, mira }: { T: TelaEu; mesa: HTMLElement | null; ativo: boolean; trava: boolean;
    resp: (v: any) => void; mira: (v: any) => void } = $props();
  // svelte-ignore state_referenced_locally
  const alvos = alvosNaMesa(T.q, T.Q);
  // svelte-ignore state_referenced_locally
  const nomeTerra = (k: number, i: number) => { const m = i != null && T.Ms[k] ? T.Ms[k][i] : null; return m ? (m.frente || m.nome) : 'Terreno'; };

  let montada = $state(false);
  onMount(() => { montada = true; });
  $effect(() => {
    if (!ativo || !montada || !mesa || !alvos.length) return;
    const raiz = mesa.closest('.ja') || mesa;
    const resposta = new Map<HTMLElement, any>();   // elemento → 1ª opção que ele responde (grupo de terrenos: qualquer um serve)
    for (const a of alvos) {
      const el = mesa.querySelector<HTMLElement>(seletorAlvo(a.onde, a.onde.tipo === 'terra' ? nomeTerra(a.onde.k, a.onde.i) : undefined));
      if (!el) continue;
      if (!resposta.has(el)) resposta.set(el, a.v);
      el.dataset.am = ((el.dataset.am || '') + ' ' + a.v).trim();
    }
    if (!resposta.size) return;
    raiz.classList.add('am-on');
    for (const el of resposta.keys()) { el.classList.add('am-ok'); if (el.matches('.jc.an')) el.classList.add('am-sobe'); }
    // celular: os alvos podem acender atrás da mão ou fora da tela; se nenhum dá para tocar, a mesa rola até o primeiro
    const tocavel = (el: HTMLElement) => { const r = el.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && el.contains(t); };
    const els = [...resposta.keys()];
    if (!els.some(tocavel)) els[0].scrollIntoView({ block: 'center', inline: 'center' });
    const achar = (t: EventTarget | null) => { let el = t instanceof Element ? t as HTMLElement : null;
      while (el && el !== raiz) { if (resposta.has(el)) return el; el = el.parentElement; } return null; };
    // segurar a carta amplia (Jogar.apertou): o clique que vem junto não escolhe
    let desde = 0;
    const apertou = (e: PointerEvent) => { desde = achar(e.target) ? e.timeStamp : 0; };
    const clicou = (e: MouseEvent) => {
      const el = achar(e.target); if (!el || e.button !== 0) return;
      e.stopPropagation(); e.preventDefault();
      if (trava || (desde && e.timeStamp - desde > 450)) return;
      resp(resposta.get(el));
    };
    let sobre: HTMLElement | null = null;
    const passou = (e: PointerEvent) => { const el = achar(e.target); if (el === sobre) return; sobre = el; mira(el ? resposta.get(el) : null); };
    raiz.addEventListener('pointerdown', apertou as EventListener, true);
    raiz.addEventListener('click', clicou as EventListener, true);
    raiz.addEventListener('pointerover', passou as EventListener);
    return () => {
      raiz.removeEventListener('pointerdown', apertou as EventListener, true);
      raiz.removeEventListener('click', clicou as EventListener, true);
      raiz.removeEventListener('pointerover', passou as EventListener);
      raiz.classList.remove('am-on');
      for (const el of resposta.keys()) { el.classList.remove('am-ok', 'am-sobe'); delete el.dataset.am; }
      if (sobre) mira(null);
    };
  });
</script>

{#if ativo && alvos.length}<p class="am-dica">🎯 Clique no alvo aceso na mesa.</p>{/if}
