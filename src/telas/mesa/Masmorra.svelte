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
    const passo = () => { if (!anda) return; if (anda.i < anda.pts.length - 1) { anda = { ...anda, i: anda.i + 1 }; setTimeout(passo, semMovimento() ? 0 : 320); } else setTimeout(() => escolhe(op.v), semMovimento() ? 0 : 180); };
    setTimeout(passo, 30);
  }
  // escolher a masmorra nova: a escolhida acende, as outras somem e a janela apaga (0,1 s + 0,2 s) antes de responder
  // (17/12: a causa do "cresce no meio" era a largura em % sem largura na janela; ver .msm-jan no estilo).
  // Antes: responde logo (Felipe 10/12: a escolhida "crescia no meio"
  // e a tela parecia travada por quase 1 s, e depois o anúncio grande cobria a masmorra do tabuleiro com uma 2ª imagem)
  // $state.raw: com $state a escolhida virava cópia vigiada (proxy), escolhida === op dava sempre falso e as três apagavam
  // juntas, sem a escolhida acender (era o "bug da animação" da nota das 18h45)
  let escolhida = $state.raw<any>(null);
  function entra(op: any) { if (trava || escolhida) return; escolhida = op; setTimeout(() => escolhe(op.v), semMovimento() ? 0 : 320); }
  const semMovimento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // anúncio quando alguém entra numa masmorra (lance 'masm'): a própria masmorra do tabuleiro acende, com uma faixa por cima
  // svelte-ignore state_referenced_locally
  const anuncio = ev && ev.tp === 'masm' && !ev.sala && ev.m && MAPAS[ev.m] ? ev : null;
  // a masmorra anunciada já está no quadro: não abre uma 2ª imagem por cima
  const noQuadro = $derived(!!anuncio && ativas.some(([n]) => n === anuncio.m));
</script>

{#if ativas.length}
  <div class="msm {ativas.length > 1 ? 'varias' : ''}">
    {#each ativas as [nome, l]}
      <div class="msm-carta {anuncio && anuncio.m === nome ? 'chega' : ''}" title={nome}>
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
        {#if anuncio && anuncio.m === nome}<b class="msm-faixa" aria-live="polite">{quem(anuncio.k)} {anuncio.k === eu ? 'entra' : 'entra'} {nome === 'Undercity' ? 'na Undercity' : 'em ' + nome}</b>{/if}
      </div>
    {/each}
    <div class="msm-leg">{#each ativas.flatMap(([, l]) => l) as f}<span><i style="--c:{f.cor}"></i>{quem(f.k)}</span>{/each}</div>
  </div>
{/if}

{#if mq && mq.k === 'nova'}
  <div class="msm-fundo {escolhida ? 'sai' : ''}" role="dialog" aria-label="Escolha a masmorra">
    <div class="msm-jan">
      <header><b>{mq.undercity ? 'Você entra na Undercity' : 'Aventurar: escolha a masmorra'}</b></header>
      <div class="msm-ops">{#each mq.ops as op}{#if MAPAS[op.nome]}
        <button class="msm-op {escolhida === op ? 'on' : ''} {escolhida && escolhida !== op ? 'some' : ''}" onclick={(e) => { e.stopPropagation(); entra(op); }} disabled={trava} title="Entrar em {op.nome}"><img src={MAPAS[op.nome].img} alt={op.nome}></button>
      {/if}{/each}</div>
      <p class="msm-dica">Clique na masmorra para entrar (a 1ª sala acontece na hora).</p>
    </div>
  </div>
{/if}

{#if anuncio && !noQuadro}
  <div class="msm-anuncio" aria-hidden="true"><img src={MAPAS[anuncio.m].img} alt=""><b>{quem(anuncio.k)} {anuncio.k === eu ? 'entra' : 'entra'} {anuncio.m === 'Undercity' ? 'na Undercity' : 'em ' + anuncio.m}</b></div>
{/if}

<style>
  /* o quadro do centro vira coluna: masmorra em cima, a pergunta/lance embaixo (Felipe 10/12: o quadrado vazio do centro) */
  :global(.ja-centro:has(.msm)) { display: flex; flex-direction: column; gap: 6px; }
  :global(.ja-centro:has(.msm) > .ja-meio) { height: auto; flex: 1 1 auto; min-height: 0; }
  .msm { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px; width: 100%; flex: 0 1 auto; }
  /* Felipe 14/12: "ficou muito grande na tela" (era 46vh/440px e 30vh/300px); clicar amplia */
  .msm-carta { position: relative; height: min(38vh, 360px); aspect-ratio: 672 / 936; }
  .msm.varias .msm-carta { height: min(26vh, 260px); }
  .msm-leg { flex-basis: 100%; }
  .msm-carta img { width: 100%; height: 100%; border-radius: 4.5%; display: block; box-shadow: 0 6px 24px #000a; }
  .msm-ficha { position: absolute; width: 7%; aspect-ratio: 1; border-radius: 50%; transform: translate(-50%, -50%); background: radial-gradient(circle at 35% 35%, #fff8, var(--c) 45%, #000c 100%);
    border: 2px solid #fff; box-shadow: 0 0 10px var(--c), 0 2px 4px #000; pointer-events: none; transition: left .4s ease-in-out, top .4s ease-in-out; z-index: 3; }
  .msm-vai { position: absolute; border: 2px solid #6cf; background: #4af3; border-radius: 4px; cursor: pointer; animation: msmPulsa 1.2s ease-in-out 3; z-index: 2; padding: 0; }
  .msm-vai:hover { background: #4af6; }
  .msm-vai span { position: absolute; left: 0; right: 0; bottom: 100%; font-size: 11px; color: #fff; text-shadow: 0 1px 2px #000; opacity: 0; }
  .msm-vai:hover span { opacity: 1; }
  .msm-seta { position: absolute; transform: translate(-50%, -50%); color: #6cf; font-style: normal; font-size: 18px; text-shadow: 0 0 6px #000; animation: msmSeta .9s ease-in-out 3; pointer-events: none; z-index: 2; }
  @keyframes msmPulsa { 50% { background: #4af5; box-shadow: 0 0 12px #4af; } }
  @keyframes msmSeta { 50% { transform: translate(-50%, -20%); } }
  .msm-leg { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; font-size: 12px; }
  .msm-leg i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: var(--c); margin-right: 4px; vertical-align: middle; }
  .msm-fundo { position: fixed; inset: 0; background: #000b; z-index: 60; display: flex; align-items: center; justify-content: center; }
  /* largura definida (17/12, a causa do "cresce no meio" de 10/12): a carta tinha width 30% de uma janela sem largura, que
     encolhia ao conteúdo; a cada passo do layout (e a cada imagem que chegava) a conta mudava e as cartas cresciam em
     degraus no meio da tela (medido no headless: 106 → 215 → 280 px nos primeiros 150 ms) */
  .msm-jan { background: #0d1530; border: 1px solid #c9a227; border-radius: 10px; padding: 16px; width: min(940px, 96vw); box-sizing: border-box; text-align: center; }
  .msm-ops { display: flex; gap: 16px; justify-content: center; margin: 12px 0; }
  .msm-op { border: 2px solid transparent; background: none; padding: 0; cursor: pointer; border-radius: 12px; transition: transform .2s ease-out, opacity .25s ease-out, box-shadow .2s ease-out, border-color .2s; }
  .msm-op { flex: 0 0 auto; min-width: 0; width: min(280px, calc((100% - 32px) / 3), calc(58vh * 672 / 936)); }
  .msm-op img { width: 100%; height: auto; aspect-ratio: 672 / 936; border-radius: 10px; display: block; }
  .msm-op:hover:not(:disabled) { border-color: #6cf; transform: translateY(-4px); }
  .msm-op.on, .msm-op.on:hover { transform: translateY(-4px); border-color: #6cf; box-shadow: 0 0 0 3px #6cf8, 0 0 26px #6cf; }   /* fica onde o hover deixou (antes caía 4 px no clique) */
  .msm-op.some { opacity: .15; transform: scale(.96); pointer-events: none; }
  .msm-fundo { animation: msmAbre .2s ease-out backwards; transition: opacity .2s ease-in .1s; }   /* a escolhida acende 0,1 s antes de tudo apagar; backwards: com both a animação de abrir segurava a opacidade e a saída era de estalo */
  .msm-fundo.sai { opacity: 0; pointer-events: none; }   /* escolheu: a janela some devagar antes da resposta (antes sumia de estalo) */
  @keyframes msmAbre { from { opacity: 0; } }
  .msm-jan { animation: msmJan .2s ease-out both; }
  @keyframes msmJan { from { transform: translateY(8px); } }
  /* chegou no quadro: aparece (opacidade e um leve deslize, sem mudar de tamanho) e o brilho dourado apaga devagar.
     Antes entrava já 3% maior e encolhia: junto com a janela sumindo de estalo, parecia a carta "crescer no meio" */
  .msm-carta.chega { animation: msmEntra .3s ease-out both; }
  .msm-carta.chega img { animation: msmChega 1.4s ease-out both; }
  @keyframes msmEntra { from { opacity: 0; transform: translateY(6px); } }
  @keyframes msmChega { 0% { box-shadow: 0 0 0 3px #c9a227, 0 0 40px #c9a227; } 100% { box-shadow: 0 6px 24px #000a; } }
  .msm-faixa { position: absolute; left: 50%; bottom: 6%; transform: translateX(-50%); white-space: nowrap; font-size: 15px; background: #000d; padding: 5px 12px; border-radius: 8px;
    border: 1px solid #c9a227; z-index: 4; pointer-events: none; animation: msmFaixa 2s ease-out both; }
  @keyframes msmFaixa { 0% { opacity: 0; transform: translate(-50%, 8px); } 12%, 80% { opacity: 1; transform: translate(-50%, 0); } 100% { opacity: 0; } }
  .msm-dica { font-size: 13px; opacity: .8; }
  .msm-anuncio { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); z-index: 55; display: flex; flex-direction: column; align-items: center; gap: 10px; pointer-events: none; animation: msmAnuncio 2.2s ease-out both; }
  .msm-anuncio img { height: min(70vh, 640px); border-radius: 18px; box-shadow: 0 0 40px #000, 0 0 30px #c9a22788; }
  .msm-anuncio b { font-size: 22px; background: #000c; padding: 6px 16px; border-radius: 8px; border: 1px solid #c9a227; }
  @keyframes msmAnuncio { 0% { opacity: 0; transform: translate(-50%, -50%) scale(.92); } 15%, 75% { opacity: 1; transform: translate(-50%, -50%) scale(1); } 100% { opacity: 0; transform: translate(-50%, -50%) scale(.96); } }
  .msm-ficha { transition-duration: .3s; }
  @media (prefers-reduced-motion: reduce) {
    .msm-vai, .msm-seta, .msm-anuncio, .msm-faixa, .msm-fundo, .msm-jan, .msm-carta.chega, .msm-carta.chega img { animation: none; }
    .msm-op, .msm-ficha, .msm-fundo { transition: none; }
    .msm-op:hover:not(:disabled), .msm-op.on, .msm-op.some { transform: none; }
  }
</style>
