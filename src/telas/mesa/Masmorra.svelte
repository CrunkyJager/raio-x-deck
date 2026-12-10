<script lang="ts">
  // Felipe 10/12: a masmorra grande na Mesa. Entrar numa masmorra aparece no meio da tela para todos; escolher uma
  // abre a janela com as masmorras; ela fica no quadro do centro com uma ficha por jogador (azul = quem entrou
  // primeiro, vermelho o 2º, amarelo, verde). Na escolha de sala as salas possíveis ficam marcadas (quadrado
  // translúcido + seta na porta); clicar anda a ficha pela porta até a sala e responde.
  import { MAPAS, CORES, lugarFicha, retSala, caminho, pct } from '../../mesa/masmorra-mapa';
  const { P, nomes, eu, q, ev, trava, escolhe }: { P: any[] | null; nomes: string[]; eu: number; q: any; ev: any; trava: boolean; escolhe: (v: any) => void } = $props();

  const quem = (k: number) => (k === eu ? 'Você' : nomes[k] || '?');
  // a tela é recriada a cada lance ({#key T.n} no AoVivo): ler q/ev só no início é de propósito
  // svelte-ignore state_referenced_locally
  const mq = q && q.masm ? q.masm : null;
  // masmorras em jogo: uma imagem por masmorra, com as fichas de quem está nela
  const ativas = $derived.by(() => {
    const m = new Map<string, { k: number; s: number; cor: string }[]>();
    (P || []).forEach((p: any, k: number) => { if (p && p.ms && MAPAS[p.ms.n]) { if (!m.has(p.ms.n)) m.set(p.ms.n, []); m.get(p.ms.n)!.push({ k, s: p.ms.s, cor: CORES[(p.mc ?? k) % CORES.length] }); } });
    if (mq && mq.k === 'sala' && !m.has(mq.nome)) m.set(mq.nome, [{ k: eu, s: mq.desde, cor: CORES[0] }]);
    return [...m.entries()];
  });
  // a ficha de cada um na sala (várias na mesma sala ficam lado a lado)
  const fichas = (nome: string, l: { k: number; s: number; cor: string }[]) => l.map(f => {
    const mesma = l.filter(g => g.s === f.s), i = mesma.indexOf(f);
    return { ...f, pos: lugarFicha(nome, f.s, i, mesma.length) };
  });

  // anda: a ficha que está se movendo (pontos do caminho) e onde ela está agora
  let anda = $state<{ nome: string; k: number; cor: string; pts: { x: number; y: number }[]; i: number } | null>(null);
  function vaiPara(op: any) {
    if (trava || anda) return;
    const pts = caminho(mq.nome, mq.desde, op.i);
    anda = { nome: mq.nome, k: eu, cor: (ativas.find(([n]) => n === mq.nome)?.[1].find(f => f.k === eu) || { cor: CORES[0] }).cor, pts, i: 0 };
    const passo = () => { if (!anda) return; if (anda.i < anda.pts.length - 1) { anda = { ...anda, i: anda.i + 1 }; setTimeout(passo, 420); } else setTimeout(() => escolhe(op.v), 250); };
    setTimeout(passo, 30);
  }
  // escolher a masmorra nova: a escolhida cresce no meio antes de responder
  let escolhida = $state<any>(null);
  function entra(op: any) { if (trava || escolhida) return; escolhida = op; setTimeout(() => escolhe(op.v), 900); }
  // anúncio grande quando alguém entra numa masmorra (lance 'masm')
  // svelte-ignore state_referenced_locally
  const anuncio = ev && ev.tp === 'masm' && !ev.sala && ev.m && MAPAS[ev.m] ? ev : null;
</script>

{#if ativas.length}
  <div class="msm {ativas.length > 1 ? 'varias' : ''}">
    {#each ativas as [nome, l]}
      <div class="msm-carta" title={nome}>
        <img src={MAPAS[nome].img} alt={nome} data-zoom={MAPAS[nome].img}>
        {#if mq && mq.k === 'sala' && mq.nome === nome}
          {#each mq.ops as op}{@const r = retSala(nome, op.i)}{@const pr = MAPAS[nome].portas[mq.desde + '-' + op.i]}
            {#if r}<button class="msm-vai" style="left:{r.x}%;top:{r.y}%;width:{r.w}%;height:{r.h}%" onclick={(e) => { e.stopPropagation(); vaiPara(op); }} disabled={trava} title="Ir para esta sala">{#if op.n}<span>{op.n}</span>{/if}</button>{/if}
            {#if pr}{@const pp = pct(pr[0], pr[1])}<i class="msm-seta" style="left:{pp.x}%;top:{pp.y}%">▼</i>{/if}
          {/each}
        {/if}
        {#each fichas(nome, l) as f}
          {#if f.pos && !(anda && anda.nome === nome && anda.k === f.k)}<i class="msm-ficha" style="left:{f.pos.x}%;top:{f.pos.y}%;--c:{f.cor}" title={quem(f.k)}></i>{/if}
        {/each}
        {#if anda && anda.nome === nome}{@const pt = anda.pts[anda.i]}<i class="msm-ficha anda" style="left:{pt.x}%;top:{pt.y}%;--c:{anda.cor}"></i>{/if}
      </div>
    {/each}
    <div class="msm-leg">{#each ativas.flatMap(([, l]) => l) as f}<span><i style="--c:{f.cor}"></i>{quem(f.k)}</span>{/each}</div>
  </div>
{/if}

{#if mq && mq.k === 'nova'}
  <div class="msm-fundo" role="dialog" aria-label="Escolha a masmorra">
    <div class="msm-jan">
      <header><b>{mq.undercity ? 'Você entra na Undercity' : 'Aventurar: escolha a masmorra'}</b></header>
      <div class="msm-ops">{#each mq.ops as op}{#if MAPAS[op.nome]}
        <button class="msm-op {escolhida === op ? 'on' : ''} {escolhida && escolhida !== op ? 'some' : ''}" onclick={(e) => { e.stopPropagation(); entra(op); }} disabled={trava} title="Entrar em {op.nome}"><img src={MAPAS[op.nome].img} alt={op.nome}></button>
      {/if}{/each}</div>
      <p class="msm-dica">Clique na masmorra para entrar (a 1ª sala acontece na hora).</p>
    </div>
  </div>
{/if}

{#if anuncio}
  <div class="msm-anuncio" aria-hidden="true"><img src={MAPAS[anuncio.m].img} alt=""><b>{quem(anuncio.k)} {anuncio.k === eu ? 'entra' : 'entra'} {anuncio.m === 'Undercity' ? 'na Undercity' : 'em ' + anuncio.m}</b></div>
{/if}

<style>
  /* o quadro do centro vira coluna: masmorra em cima, a pergunta/lance embaixo (Felipe 10/12: o quadrado vazio do centro) */
  :global(.ja-centro:has(.msm)) { display: flex; flex-direction: column; gap: 6px; }
  :global(.ja-centro:has(.msm) > .ja-meio) { height: auto; flex: 1 1 auto; min-height: 0; }
  .msm { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px; width: 100%; flex: 0 1 auto; }
  .msm-carta { position: relative; height: min(46vh, 440px); aspect-ratio: 672 / 936; }
  .msm.varias .msm-carta { height: min(30vh, 300px); }
  .msm-leg { flex-basis: 100%; }
  .msm-carta img { width: 100%; height: 100%; border-radius: 4.5%; display: block; box-shadow: 0 6px 24px #000a; }
  .msm-ficha { position: absolute; width: 7%; aspect-ratio: 1; border-radius: 50%; transform: translate(-50%, -50%); background: radial-gradient(circle at 35% 35%, #fff8, var(--c) 45%, #000c 100%);
    border: 2px solid #fff; box-shadow: 0 0 10px var(--c), 0 2px 4px #000; pointer-events: none; transition: left .4s ease-in-out, top .4s ease-in-out; z-index: 3; }
  .msm-vai { position: absolute; border: 2px solid #6cf; background: #4af3; border-radius: 4px; cursor: pointer; animation: msmPulsa 1.2s ease-in-out infinite; z-index: 2; padding: 0; }
  .msm-vai:hover { background: #4af6; }
  .msm-vai span { position: absolute; left: 0; right: 0; bottom: 100%; font-size: 11px; color: #fff; text-shadow: 0 1px 2px #000; opacity: 0; }
  .msm-vai:hover span { opacity: 1; }
  .msm-seta { position: absolute; transform: translate(-50%, -50%); color: #6cf; font-style: normal; font-size: 18px; text-shadow: 0 0 6px #000; animation: msmSeta .9s ease-in-out infinite; pointer-events: none; z-index: 2; }
  @keyframes msmPulsa { 50% { background: #4af5; box-shadow: 0 0 12px #4af; } }
  @keyframes msmSeta { 50% { transform: translate(-50%, -20%); } }
  .msm-leg { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; font-size: 12px; }
  .msm-leg i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: var(--c); margin-right: 4px; vertical-align: middle; }
  .msm-fundo { position: fixed; inset: 0; background: #000b; z-index: 60; display: flex; align-items: center; justify-content: center; }
  .msm-jan { background: #0d1530; border: 1px solid #c9a227; border-radius: 10px; padding: 16px; max-width: 96vw; text-align: center; }
  .msm-ops { display: flex; gap: 16px; justify-content: center; margin: 12px 0; }
  .msm-op { border: 2px solid transparent; background: none; padding: 0; cursor: pointer; border-radius: 12px; transition: transform .5s, opacity .4s; }
  .msm-op img { width: min(28vw, 300px); border-radius: 12px; display: block; }
  .msm-op:hover { border-color: #6cf; transform: translateY(-4px); }
  .msm-op.on { transform: scale(1.25); border-color: #6cf; z-index: 2; }
  .msm-op.some { opacity: 0; transform: scale(.8); }
  .msm-dica { font-size: 13px; opacity: .8; }
  .msm-anuncio { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 55; display: flex; flex-direction: column; align-items: center; gap: 10px; pointer-events: none; animation: msmAnuncio 2.2s ease-out both; }
  .msm-anuncio img { height: min(70vh, 640px); border-radius: 18px; box-shadow: 0 0 40px #000, 0 0 30px #c9a22788; }
  .msm-anuncio b { font-size: 22px; background: #000c; padding: 6px 16px; border-radius: 8px; border: 1px solid #c9a227; }
  @keyframes msmAnuncio { 0% { opacity: 0; transform: translate(-50%, -50%) scale(.6); } 15% { opacity: 1; transform: translate(-50%, -50%) scale(1); } 80% { opacity: 1; } 100% { opacity: 0; transform: translate(40%, -40%) scale(.3); } }
</style>
