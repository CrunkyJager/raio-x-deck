<script lang="ts">
  // Mesa simulada (T49 passo 5): era o painel() do mesa-ui.js. Só desenha o estado de src/mesa/mesa.svelte.ts e manda
  // ações (acao({tipo, k})); os resultados (partidas, trocas, terrenos) estão em Resultados.svelte.
  import { S, acao, listaOps, selecionados } from '../../mesa/mesa.svelte';
  import Resultados from './Resultados.svelte';
  const ops = $derived(listaOps());
  const sel = $derived(new Set(selecionados().map(o => o.id)));
  const fmt = $derived(S.P.formato), n = $derived(S.P.n);
  let amNome = $state(''), amLista = $state(''), amMsg = $state('');
  function addAmigo() {
    const r = acao({ tipo: 'addAmigo', k: { nome: amNome.trim(), lista: amLista.trim() } });
    if (r) { amMsg = r; return; }
    amNome = ''; amLista = ''; amMsg = '';
  }
</script>

{#if S.A}
<section class="panel">
  <h2>Mesa simulada</h2>
  <p class="lead">Seu deck joga partidas inteiras contra decks de verdade. Cada jogador joga o próprio deck, carta a carta: terreno, mana, criaturas, remoção, limpa-mesa, contramágica, combate e combos conhecidos. Vida 40, 21 de dano de comandante, até 20 rodadas. O motor é o do Grimório Arena, do Edgar.</p>
  {#if !S.rows}<p class="note">Base de cartas reduzida: sem a resistência das criaturas (o motor usa a força no lugar). Com o arquivo dados/cards.json do Grimório o combate fica mais fiel.</p>{/if}
  <div class="row" style="gap:14px">
    <label class="field">Formato <select id="m-fmt" onchange={(e) => acao({ tipo: 'formato', k: e.currentTarget.value })}><option value="4" selected={fmt === '4'}>Mesa de 4</option><option value="1" selected={fmt === '1'}>1 contra 1</option></select></label>
    <label class="field">Partidas <select id="m-n" onchange={(e) => acao({ tipo: 'n', k: e.currentTarget.value })}>{#each [200, 500, 1000, 2000] as v}<option selected={+n === v}>{v}</option>{/each}</select></label>
    <button class="btn primary" id="m-go" disabled={S.busy} onclick={() => acao({ tipo: 'jogar' })}>Jogar as partidas</button>
    <button class="btn" id="m-tro" disabled={S.busy} onclick={() => acao({ tipo: 'trocas' })}>Testar as trocas marcadas</button>
    <button class="btn" id="m-ter" disabled={S.busy} title="Joga a lista com a quantidade de terrenos da fórmula pura, da ajustada e dos decks médios do EDHREC, contra a lista atual" onclick={() => acao({ tipo: 'terrenos' })}>Comparar terrenos (fórmula)</button>
    <button class="btn" id="m-stop" hidden={!S.busy} onclick={() => acao({ tipo: 'parar' })}>Parar</button>
  </div>
  <div class="prog" id="m-prog" hidden={!S.busy}><div style="width:{Math.round(100 * S.prog.f)}%"></div><span class="note" id="m-prog-l">{S.prog.label}</span></div>
</section>
<section class="panel">
  <h2>Contra quem</h2>
  <p class="lead">Marque quem pode cair na sua mesa. A cada partida, {fmt === '1' ? '1 oponente é sorteado' : '3 oponentes são sorteados'} entre os marcados. {S.nDecks ? '' : 'Por enquanto são os decks médios do EDHREC que vêm de exemplo; com o arquivo dados/decks.json entram os decks do Grimório.'}</p>
  <div class="ops">{#each ops as o (o.id)}<label class="op {sel.has(o.id) ? 'on' : ''}"><input type="checkbox" data-op={o.id} checked={sel.has(o.id)} onchange={(e) => acao({ tipo: 'op', k: { id: o.id, on: e.currentTarget.checked } })}><span><b>{o.nome}</b><span class="note">{o.fonte}</span></span>{#if o.amigo}<button class="btn small" data-del={o.nome} title="Remover" onclick={(e) => { e.preventDefault(); acao({ tipo: 'delAmigo', k: o.nome }); }}>✕</button>{/if}</label>{/each}</div>
  <details style="margin-top:12px"><summary>Colocar o deck de um amigo</summary>
    <p class="note">Exporte do Moxfield, Archidekt ou LigaMagic e cole aqui. Fica salvo neste navegador.</p>
    <div class="row" style="margin-top:6px"><input id="am-nome" class="txt" placeholder="Nome (ex.: Krenko do Edgar)" bind:value={amNome}></div>
    <textarea id="am-lista" rows="5" style="min-height:100px;margin-top:6px" placeholder={'1 Krenko, Mob Boss\n1 Sol Ring\n…'} bind:value={amLista}></textarea>
    <div class="row"><button class="btn" id="am-add" onclick={addAmigo}>Colocar na mesa</button><span class="note" id="am-msg">{amMsg}</span></div>
  </details>
</section>
<div id="m-out" class="tout">{#if S.erro}<div class="verdict v-bad">O motor falhou: {S.erro}</div>{/if}<Resultados /></div>
{/if}
