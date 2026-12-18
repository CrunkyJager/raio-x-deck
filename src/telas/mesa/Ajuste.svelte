<script lang="ts">
  // "✎ Ajustar a mesa" (plano mesa-amigos item 2): quando uma carta joga só em parte, os jogadores corrigem à mão. Com o botão
  // ligado, o clique numa carta da mesa, da sua mão, do cemitério/exílio ou na barra de um jogador abre este painel (o clique
  // não vai para o Jogar). Cada mudança é uma resposta {aj, txt} da pergunta aberta (src/mesa/ajuste.ts → M.ajustar).
  import { S, acao, type TelaEu } from '../../mesa/mesa.svelte';
  import type { AjusteTela, RefCarta } from '../../mesa/ajuste';
  import { AJ } from './ajuste.svelte';
  const props: { T: TelaEu } = $props();
  const T = $derived(props.T);
  const trava = $derived(!!props.T.trava);
  const eu = $derived(T.eu);
  const P = $derived<any[]>((T.Q || (T.q && T.q.quadro))?.j || []);
  const quem = (k: number) => (k === eu ? 'Você' : S.nomes[k] || 'Jogador ' + (k + 1));
  const nomeI = (k: number, i: number) => { const m = T.Ms[k] && T.Ms[k][i]; return m ? m.frente || m.nome : '?'; };
  const ZN: Record<string, string> = { mao: 'mão', cemiterio: 'cemitério', exilio: 'exílio', campo: 'campo', topo: 'topo do grimório', fundo: 'fundo do grimório' };
  const MARCS = ['+1/+1', '-1/-1', 'loyalty', 'charge', 'time', 'shield', 'stun', 'oil', 'lore'];
  const MARC_PT: Record<string, string> = { loyalty: 'lealdade', charge: 'carga', time: 'tempo', shield: 'escudo', stun: 'atordoar', oil: 'óleo', lore: 'saga' };

  /** a carta do campo pelo id do objeto, no quadro desta tela */
  function noCampo(id: number): { k: number; x: any; n: string } | null {
    for (let k = 0; k < P.length; k++) {
      const p = P[k]; if (!p) continue;
      for (const x of p.perm || []) { if (x.id === id) return { k, x, n: x.n }; for (const a of x.an || []) if (a.id === id) return { k, x: a, n: a.n }; }
      for (const x of p.tl || []) if (x.id === id) return { k, x, n: nomeI(k, x.i) };
    }
    return null;
  }
  /** o que o painel mostra da carta escolhida (null: não está mais lá) */
  const carta = $derived.by(() => {
    const A = AJ.alvo; if (!A || A.tipo !== 'carta') return null;
    const c = A.c;
    if ('id' in c) { const r = noCampo(c.id); return r ? { n: r.n, z: 'campo', x: r.x, k: r.k } : null; }
    const p = P[c.k]; if (!p) return null;
    const l: number[] = c.z === 'mao' ? p.mao : c.z === 'cemiterio' ? p.gyL : p.exL;
    return l && l.includes(c.i) ? { n: nomeI(c.k, c.i), z: c.z, x: null, k: c.k } : null;
  });
  // o alvo vem do AJ ($state, proxy): a resposta vai para o Worker e para a partida salva, então vai como cópia simples
  function manda(aj: AjusteTela, txt: string) { if (!trava && T.q) acao({ tipo: 'resp', k: { aj: $state.snapshot(aj), txt }, n: T.q.n }); }
  function vida(k: number, v: number) { const a = P[k].vida; if (v !== a) manda({ q: 'vida', j: k, v }, `vida de ${quem(k)}: ${a} → ${v}`); }
  function veneno(k: number, v: number) { const a = P[k].ven || 0; v = Math.max(0, v); if (v !== a) manda({ q: 'veneno', j: k, v }, `veneno de ${quem(k)}: ${a} → ${v}`); }
  function marc(d: number) { const A = AJ.alvo; if (A && A.tipo === 'carta' && carta) manda({ q: 'marc', c: A.c, m: AJ.marc, d }, `${carta.n}: marcador ${AJ.marc} ${d > 0 ? '+' : ''}${d}`); }
  function virar() { const A = AJ.alvo; if (A && A.tipo === 'carta' && carta) manda({ q: 'virar', c: A.c }, `${carta.n}: ${carta.x && carta.x.tap ? 'desvirar' : 'virar'}`); }
  function mover(para: 'mao' | 'cemiterio' | 'exilio' | 'topo' | 'fundo' | 'campo') {
    const A = AJ.alvo; if (!A || A.tipo !== 'carta' || !carta) return;
    manda({ q: 'mover', c: A.c, para }, `${carta.n}: ${ZN[carta.z]} → ${ZN[para]}`);
    AJ.alvo = null;   // a carta mudou de lugar: escolha de novo
  }

  // o clique na mesa com o ajuste ligado escolhe o alvo (fase de captura: o Jogar não recebe)
  function pega(ev: MouseEvent) {
    const t = ev.target as HTMLElement;
    if (!AJ.on || !t.closest('.ja') || t.closest('.aj-painel, .aj-bt, .ja-tb, .ja-meio, .ja-esc-fundo')) return;
    const lug = t.closest<HTMLElement>('[data-j]'), k = lug ? +lug.dataset.j! : -1;
    const oid = t.closest<HTMLElement>('[data-oid]'), mi = t.closest<HTMLElement>('.ja-mao [data-mi]'), zn = t.closest<HTMLElement>('[data-zona]');
    const tc = t.closest<HTMLElement>('.ja-tc'), bar = t.closest('.ja-bar');
    let alvo: typeof AJ.alvo = null;
    if (oid && oid.dataset.oid) alvo = { tipo: 'carta', k, c: { id: +oid.dataset.oid } };
    else if (mi) alvo = { tipo: 'carta', k: eu, c: { k: eu, z: 'mao', i: +mi.dataset.mi! } };
    else if (zn) { const [cl, ks] = zn.dataset.zona!.split(':'); alvo = { tipo: 'zona', k: +ks, z: cl === 'cem' ? 'cemiterio' : 'exilio' }; }
    else if (tc && k >= 0 && P[k]) {   // terrenos iguais ficam juntos na tela: pega um deles (o desvirado primeiro)
      const l = (P[k].tl || []).filter((x: any) => nomeI(k, x.i) === tc.dataset.n);
      const x = l.find((y: any) => !y.tap) || l[0]; if (x) alvo = { tipo: 'carta', k, c: { id: x.id } };
    } else if (bar && k >= 0) alvo = { tipo: 'jog', k };
    if (!alvo) return;
    ev.stopPropagation(); ev.preventDefault();
    AJ.alvo = alvo;
  }
  $effect(() => {
    if (!AJ.on) return;
    document.addEventListener('click', pega, true);
    return () => document.removeEventListener('click', pega, true);
  });
  let num = $state('');
</script>

<button class="btn small aj-bt {AJ.on ? 'primary' : ''}" aria-pressed={AJ.on} onclick={(e) => { e.stopPropagation(); AJ.on = !AJ.on; AJ.alvo = null; }}
  title="Corrigir a mesa à mão quando uma carta joga só em parte: vida, veneno, marcadores, virar e mover cartas. Fica no registro">✎ {AJ.on ? 'Ajustando' : 'Ajustar a mesa'}</button>
{#if AJ.on}
  <div class="aj-painel {AJ.alvo ? '' : 'livre'}" role="dialog" aria-label="Ajustar a mesa" tabindex="-1" onclick={(e) => e.stopPropagation()} onkeydown={(e) => { if (e.key === 'Escape') AJ.alvo = null; }}>
    <header><b>✎ Ajustar a mesa</b>{#if AJ.alvo}<button class="btn small" onclick={() => { AJ.alvo = null; }} title="Fecha este painel para escolher outra carta ou jogador">← Escolher outro</button>{/if}<button class="ja-x" onclick={() => { AJ.on = false; AJ.alvo = null; }}>Fechar ✕</button></header>
    {#if !AJ.alvo}
      <p class="note">Clique numa carta da mesa, da sua mão, no cemitério/exílio ou na barra de um jogador. Fica no registro; desfazer volta.</p>
    {:else if AJ.alvo.tipo === 'jog'}{@const k = AJ.alvo.k}{@const p = P[k]}
      {#if p}
        <p><b>{quem(k)}</b></p>
        <div class="aj-l"><span>Vida <b class="aj-v">{p.vida}</b></span>
          <button class="btn small" disabled={trava} onclick={() => vida(k, p.vida - 5)}>−5</button><button class="btn small" disabled={trava} onclick={() => vida(k, p.vida - 1)}>−1</button>
          <input class="aj-n" type="number" inputmode="numeric" placeholder={String(p.vida)} bind:value={num} onkeydown={(e) => { if (e.key === 'Enter' && num !== '') { vida(k, +num); num = ''; } }} aria-label="Vida nova">
          <button class="btn small" disabled={trava || num === ''} onclick={() => { vida(k, +num); num = ''; }}>OK</button>
          <button class="btn small" disabled={trava} onclick={() => vida(k, p.vida + 1)}>+1</button><button class="btn small" disabled={trava} onclick={() => vida(k, p.vida + 5)}>+5</button></div>
        <div class="aj-l"><span>Veneno <b class="aj-v">{p.ven || 0}</b></span>
          <button class="btn small" disabled={trava || !p.ven} onclick={() => veneno(k, (p.ven || 0) - 1)}>−1</button><button class="btn small" disabled={trava} onclick={() => veneno(k, (p.ven || 0) + 1)}>+1</button></div>
      {/if}
    {:else if AJ.alvo.tipo === 'zona'}{@const Z = AJ.alvo}{@const l = (Z.z === 'cemiterio' ? P[Z.k]?.gyL : P[Z.k]?.exL) || []}
      <p><b>{Z.z === 'cemiterio' ? 'Cemitério' : 'Exílio'} de {quem(Z.k)}</b> · escolha a carta</p>
      {#if !l.filter((i: number) => i >= 0).length}<p class="note">Nenhuma carta para ajustar aqui.</p>{/if}
      <div class="aj-zl">{#each [...new Set<number>(l.filter((i: number) => i >= 0))].reverse() as i}<button class="btn small" onclick={() => { AJ.alvo = { tipo: 'carta', k: Z.k, c: { k: Z.k, z: Z.z, i } as RefCarta }; }}>{nomeI(Z.k, i)}</button>{/each}</div>
    {:else if !carta}
      <p class="note">Essa carta não está mais aí. Escolha outra.</p>
    {:else}
      <p><b>{carta.n}</b> · {ZN[carta.z]} de {quem(carta.k)}{#if carta.x && carta.x.p != null} · <b>{carta.x.p}/{carta.x.t}</b>{/if}{#if carta.x && carta.x.tap} · virada{/if}{#if carta.x && carta.x.ct} · +1/+1 ×{carta.x.ct}{/if}{#if carta.x && carta.x.cm} · −1/−1 ×{carta.x.cm}{/if}</p>
      {#if carta.z === 'campo'}
        <div class="aj-l"><span>Marcador</span><select class="vsel" bind:value={AJ.marc} aria-label="Tipo de marcador">{#each MARCS as m}<option value={m}>{MARC_PT[m] || m}</option>{/each}</select>
          <button class="btn small" disabled={trava} onclick={() => marc(-1)}>Tirar 1</button><button class="btn small" disabled={trava} onclick={() => marc(1)}>Pôr 1</button></div>
        <div class="aj-l"><button class="btn small" disabled={trava} onclick={virar}>{carta.x && carta.x.tap ? '↺ Desvirar' : '↻ Virar'}</button></div>
      {/if}
      <div class="aj-l"><span>Mover para</span>{#each ['mao', 'cemiterio', 'exilio', 'topo', 'fundo', 'campo'] as const as z}{#if z !== carta.z}<button class="btn small" disabled={trava} onclick={() => mover(z)}>{ZN[z]}</button>{/if}{/each}</div>
    {/if}
  </div>
{/if}

<style>
  .aj-painel { position: fixed; right: 12px; bottom: 12px; z-index: 60; width: min(440px, calc(100vw - 24px)); max-height: 60vh; overflow: auto; text-align: left;
    background: var(--bg2, #1d2430); color: inherit; border: 1px solid var(--line, #3a4658); border-radius: 10px; padding: 10px 12px; box-shadow: 0 8px 30px rgba(0, 0, 0, .5); }
  /* nada escolhido: o aviso fica na própria barra de cima (linha nova), sem cobrir a mesa nem a mão */
  .aj-painel.livre { position: static; flex: 1 1 100%; order: 99; width: auto; max-width: 520px; margin-left: auto; padding: 4px 10px; box-shadow: none; }
  .aj-painel.livre header { margin-bottom: 0; }
  .aj-painel.livre p { margin: 2px 0; font-size: .9em; }
  @media (max-width: 760px) { .aj-painel { right: 8px; bottom: 8px; max-height: 45vh; } .aj-painel.livre { max-width: none; } }
  .aj-painel header { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px; }
  .aj-painel p { margin: 4px 0 8px; }
  .aj-l { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 6px 0; }
  .aj-l > span { min-width: 90px; }
  .aj-v { font-size: 1.2em; margin-left: 4px; }
  .aj-n { width: 64px; }
  .aj-zl { display: flex; flex-wrap: wrap; gap: 6px; }
</style>
