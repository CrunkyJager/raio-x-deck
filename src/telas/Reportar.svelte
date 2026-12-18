<script lang="ts">
  // Felipe 03/12: "Reportar problema" para os testers. Caixinha com tipo, texto e contato opcional; vai junto, sozinho,
  // a versão, o deck, a mesa, o turno, as últimas 30 linhas do registro, o navegador e a data (src/reportar.ts).
  import { pagina } from '../pagina';
  // T35: com `correcao`, vira o botão "Isso está errado?" de um ponto da análise (plano, troca, função da carta): pede só o
  // que a pessoa esperava e manda junto o que o Raio-X disse e a lista do deck (sem nada que identifique).
  import { mandarReporte, LIMITE, ALVO_TXT, textoCorrecao, textoDaCarta, listaDoDeck, type TipoReporte, type Contexto, type Correcao } from '../reportar';
  // reporte WmMo (16/12): `ouvir` = esta caixa atende o pedido "raiox:reportar" de qualquer lugar (carta ampliada da Mesa e
  // da análise: "⚑ Reportar esta carta"; botão ⚑ do menu de abas, sem carta); o texto vai marcado "[carta: Nome]".
  import { onMount } from 'svelte';
  const props: { compacto?: boolean; correcao?: () => Correcao; ouvir?: boolean } = $props();
  let carta = $state<string | null>(null);
  onMount(() => {
    if (!props.ouvir) return;
    const pede = (e: Event) => { const n = (e as CustomEvent).detail && (e as CustomEvent).detail.carta; abreCom(n ? String(n) : null); };
    window.addEventListener('raiox:reportar', pede);
    return () => window.removeEventListener('raiox:reportar', pede);
  });
  function abreCom(n: string | null) { ctx = contexto(); estado = ''; cor = null; carta = n; oracle = n ? oracleDe(n) : null; tipo = 'erro'; aberto = true; }
  // 17/12: o Oracle da carta vai no texto do reporte (textoDaCarta); a base é a da análise (pagina.raioX.C)
  let oracle = $state<string | null>(null);
  function oracleDe(n: string): string | null {
    try { const R: any = pagina.raioX; if (!R) return null; const c = R.C(n) || R.C(n.split(' // ')[0]) || (R.lookupName && R.lookupName(n) ? R.C(R.lookupName(n)) : null); return c && c.o ? String(c.o) : null; }
    catch { return null; }
  }
  let cor = $state.raw<Correcao | null>(null);
  const TIPOS: [TipoReporte, string][] = [['erro', 'Erro'], ['duvida', 'Dúvida'], ['sugestao', 'Sugestão']];
  let aberto = $state(false), tipo = $state<TipoReporte>('erro'), texto = $state(''), contato = $state('');
  let estado = $state<'' | 'enviando' | 'ok' | 'erro'>(''), ctx = $state.raw<Contexto | null>(null);

  function contexto(): Contexto {
    const A: any = pagina.raioX?.last, m = pagina.contextoMesa ? pagina.contextoMesa() : null;
    const deck = A && !A.empty ? `${(A.cmds || []).map((c: any) => c.name).join(' + ') || 'sem comandante'} (${(A.cards || []).length + (A.cmds || []).length} cartas)` : '';
    return { deck, mesa: m ? m.mesa : '', turno: m ? m.turno : null, registro: m ? m.registro : [], escolhas: m && m.escolhas ? m.escolhas : [] };
  }
  function abre(e: MouseEvent) {
    e.stopPropagation(); ctx = contexto(); estado = ''; aberto = true; carta = null;
    cor = props.correcao ? props.correcao() : null;
    if (cor) { tipo = 'erro'; ctx = { ...ctx, lista: listaDoDeck(pagina.raioX?.last) }; }
  }
  function fecha() { aberto = false; if (estado === 'ok') { texto = ''; estado = ''; } }
  async function envia() {
    if (!texto.trim() || estado === 'enviando') return;
    estado = 'enviando';
    const t = cor ? textoCorrecao(cor, texto) : carta ? textoDaCarta(carta, oracle, texto) : texto;
    estado = (await mandarReporte(tipo, t.slice(0, LIMITE.texto), contato, ctx || contexto())) ? 'ok' : 'erro';
  }
</script>

{#if props.correcao}<button class="btn small rep-bt rep-errado" onclick={abre} title="O Raio-X errou aqui? Conte o que você esperava: vira caso de teste">✗ Isso está errado?</button>
{:else}<button class="btn small rep-bt" class:compacto={props.compacto} onclick={abre} title="Achou um erro, ficou com dúvida ou tem uma ideia? Conte aqui: vai direto para o Felipe">⚑ Reportar problema</button>{/if}
{#if aberto}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
  <div class="rep-fundo" onclick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) fecha(); }}>
    <div class="rep-caixa" role="dialog" aria-modal="true" aria-labelledby="rep-tit">
      <h3 id="rep-tit">{cor ? 'Isso está errado?' : carta ? 'Reportar esta carta' : 'Reportar problema'}</h3>
      {#if estado === 'ok'}
        <p class="rep-ok">Recebido, obrigado!</p>
        <div class="rep-bts"><button class="btn primary" onclick={fecha}>Fechar</button></div>
      {:else}
        {#if cor}
          <p class="note">Sobre {ALVO_TXT[cor.alvo]}: <b>{cor.item}</b></p>
          <p class="rep-disse">O Raio-X disse: {cor.disse}</p>
          <label class="rep-campo"><span>O que você esperava?</span><textarea bind:value={texto} maxlength={LIMITE.texto - 600} rows="5" placeholder={cor.alvo === 'plano' ? 'Ex.: o deck é de fichas, não de ataque com o comandante.' : cor.alvo === 'troca' ? 'Ex.: essa carta não deveria sair, ela é o finalizador do deck.' : 'Ex.: essa carta é remoção, não compra.'}></textarea><small>{texto.length}/{LIMITE.texto - 600}</small></label>
        {:else}
        {#if carta}<p class="note">Sobre a carta: <b>{carta}</b></p>{#if oracle}<p class="oracle rep-oracle" title="Vai junto no reporte">{oracle}</p>{/if}{/if}
        <div class="rep-tipos" role="radiogroup" aria-label="Tipo">{#each TIPOS as [v, r]}<button class="vchip {tipo === v ? 'on' : ''}" role="radio" aria-checked={tipo === v} onclick={() => (tipo = v)}>{r}</button>{/each}</div>
        <label class="rep-campo"><span>O que aconteceu?</span><textarea bind:value={texto} maxlength={LIMITE.texto} rows="6" placeholder="Ex.: conjurei Cultivate e nenhum terreno apareceu para escolher."></textarea><small>{texto.length}/{LIMITE.texto}</small></label>
        {/if}
        <label class="rep-campo"><span>Seu nome ou contato (opcional)</span><input bind:value={contato} maxlength={LIMITE.contato} placeholder="para o Felipe poder responder"></label>
        <p class="note rep-priv">O contato só serve para te responder e é apagado em até 90 dias. Junto vão a versão do site, o navegador e o deck/partida da tela, sem nada que te identifique.</p>
        <details class="rep-junto"><summary>Vai junto, sozinho</summary><ul>
          <li>Versão {(window as any).RAIOX_V || '?'} · {navigator.userAgent.slice(0, 80)}…</li>
          {#if ctx?.deck}<li>Deck: {ctx.deck}</li>{/if}
          {#if ctx?.mesa}<li>Mesa: {ctx.mesa}{ctx.turno ? ` · turno ${ctx.turno}` : ''}</li>{/if}
          {#if ctx?.lista}<li>A lista do deck ({ctx.lista.length} linhas)</li>{:else if ctx?.registro.length}<li>Últimas {Math.min(30, ctx.registro.length)} linhas do registro da partida</li>{/if}
          {#if !ctx?.lista && ctx?.escolhas?.length}<li>As suas escolhas na partida e a sua lista (para refazer a partida igual)</li>{/if}
        </ul></details>
        {#if estado === 'erro'}<p class="rep-erro">Não foi enviado (sem internet?). Seu texto continua aqui: tente de novo.</p>{/if}
        <div class="rep-bts"><button class="btn" onclick={fecha}>Cancelar</button><button class="btn primary" onclick={envia} disabled={!texto.trim() || estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Enviar'}</button></div>
      {/if}
    </div>
  </div>
{/if}
