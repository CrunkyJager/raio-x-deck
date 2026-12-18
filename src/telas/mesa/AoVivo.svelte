<script lang="ts">
  // Mesa ao vivo (T49 passo 5): era o painelVivo() do mesa-ui.js. O painel (formato, vida, oponentes, botões) e o
  // #v-mesa, que mostra o que o estado manda: a partida para rever (Replay), a sua vez de jogar (Jogar), a sala do X1
  // ou um aviso. Só desenha S (src/mesa/mesa.svelte.ts) e manda ações.
  import { S, FALTAS, TP, acao, listaOps, vivoSel, trocasOn, vivoComTrocas, salaUrl, nivelOps, podeAnalisar } from '../../mesa/mesa.svelte';
  import Replay from './Replay.svelte';
  import AnalisePartida from './AnalisePartida.svelte';
  import Jogar from './Jogar.svelte';
  import { entra } from './cheia.svelte';
  const ops = $derived(listaOps());
  const fmt = $derived(S.P.vivoFmt), vida = $derived(S.P.vivoVida), nO = $derived(fmt === '1' ? 1 : 3);
  const sel = $derived(vivoSel());
  const nTro = $derived(trocasOn().length);
  const sala = salaUrl();
  const vm = $derived(S.vm);
  let copiado = $state(false);
  // reporte WmMo (16/12, "quando morro não mostra tela nem nada, só sai do jogo"): janela de fim por cima da mesa, com o
  // resultado, como acabou (as linhas do registro até você sair) e o que fazer agora. Fecha e fica o replay de sempre.
  let fimVisto = $state.raw<any>(null);
  const fimAberto = $derived(vm.k === 'replay' && !!vm.fim && !!S.jogo && fimVisto !== S.jogo);
  function comoAcabou(): string[] {
    const log: any[] = (S.jogo && S.jogo.log) || [];
    let i = log.findIndex((l: any) => /^Você sai do jogo/.test(String(l.txt || '')));
    if (i < 0) i = log.length - 1;
    return log.slice(Math.max(0, i - 3), i + 1).map((l: any) => (l.t != null ? `Turno ${l.t}: ` : '') + String(l.txt || ''));
  }
  const fecharFim = () => { fimVisto = S.jogo; verReg = false; };
  let verReg = $state(false);   // "Ver registro": a partida inteira, lance a lance, dentro da janela
  function copia(url: string) { try { navigator.clipboard.writeText(url); copiado = true; } catch (_) { /* sem área de transferência */ } }
</script>

<svelte:window onkeydown={(e) => { if (fimAberto && e.key === 'Escape') fecharFim(); }} />
{#if S.A}
<section class="panel">
  <span class="eyebrow">Jogo · uma partida</span>
  <h2>Mesa ao vivo</h2>
  <p class="lead">Uma partida jogada lance a lance pelo mesmo motor da Mesa simulada, com as cartas na mesa. Avance passo a passo ou deixe rodar; clique em qualquer carta para ler e na imagem para ampliar.</p>
  <div class="row" style="gap:12px">
    <label class="field">Formato <select id="v-fmt" onchange={(e) => acao({ tipo: 'vivoFmt', k: e.currentTarget.value })}><option value="4" selected={fmt === '4'}>Mesa de 4</option><option value="1" selected={fmt === '1'}>1 contra 1</option></select></label>
    <label class="field">Vida <select id="v-vida" onchange={(e) => acao({ tipo: 'vivoVida', k: e.currentTarget.value })}>{#each [40, 30, 20] as v}<option selected={+vida === v}>{v}</option>{/each}</select></label>
    <label class="field" title="A IA nova (T21, em teste) olha um passo à frente antes de cada decisão e escreve no registro por que escolheu (lances ❝)">Quem joga o seu deck <select id="v-ia" onchange={(e) => acao({ tipo: 'vivoIA', k: e.currentTarget.value })}><option value="0" selected={S.P.vivoIA !== '1'}>Robô básico</option><option value="1" selected={S.P.vivoIA === '1'}>IA nova (mostra o que pensa)</option></select></label>
    <label class="field" title="Fácil: o robô básico, que às vezes deixa de jogar ou ataca/bloqueia mal. Médio: a IA que olha um passo à frente. Difícil: a IA que também sorteia o que não vê nas decisões grandes (mais lenta)">Dificuldade dos oponentes <select id="v-opia" onchange={(e) => acao({ tipo: 'vivoOpIA', k: e.currentTarget.value })}>{#each [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil']] as [v, r]}<option value={v} selected={nivelOps() === v}>{r}</option>{/each}</select></label>
    {#each Array.from({ length: nO }, (_, k) => k) as k (fmt + k)}<label class="field">Oponente {k + 1} <select data-vop={k} onchange={(e) => acao({ tipo: 'vivoOp', k: { j: k, id: e.currentTarget.value } })}>{#each ops as o (o.id)}<option value={o.id} selected={sel[k] === o.id}>{o.nome}</option>{/each}</select></label>{/each}
    {#if nTro}<label class="field">Seu deck <select id="v-tro" onchange={(e) => acao({ tipo: 'vivoTrocas', k: e.currentTarget.value })}><option value="0" selected={!vivoComTrocas()}>Lista atual</option><option value="1" selected={vivoComTrocas()}>Com as {nTro} trocas marcadas</option></select></label>{/if}
    <button class="btn" id="v-sort" onclick={() => acao({ tipo: 'sortear' })}>Sortear oponentes</button>
    <button class="btn" id="v-eu" disabled={S.euOff} title="Você decide mulligan, terreno, o que lançar, ataques, bloqueios e descartes; o resto o motor faz por você" onclick={() => { entra(); acao({ tipo: 'eu' }); }}>{S.euTxt ?? (S.jgOn ? 'Recomeçar jogando' : 'Jogar você mesmo')}</button>
    <button class="btn" id="v-x1" title="X1 contra um amigo, cada um no seu PC: cria um link de sala para mandar a ele" onclick={() => { if (sala) entra(); acao({ tipo: 'x1' }); }}>{sala ? 'Entrar na sala do amigo' : 'Jogar com amigo'}</button>
    <button class="btn primary" id="v-go" disabled={S.goOff} onclick={() => acao({ tipo: 'partida' })}>{S.goTxt ?? (S.jogo ? 'Jogar outra partida' : 'Jogar uma partida')}</button>
  </div>
  {#if FALTAS.f}{@const F = FALTAS.f}
    {#if F.fora.length || F.parcial.length}{@const um = F.fora.length === 1}<div class="verdict v-bad" id="v-faltas"><b>{F.completas} de {F.tot}</b> cartas do seu deck jogam completas.{' '}
      {#if F.fora.length}{um ? 'Esta ainda não está' : `Estas ${F.fora.length} ainda não estão`} no banco do motor e {um ? 'entra' : 'entram'} só com o básico (tipo, custo, força/resistência e palavras-chave como ímpeto e voar), sem as outras habilidades: <b>{F.fora.join(', ')}</b>.{' '}{/if}
      {#if F.parcial.length}Com parte do texto que o motor ainda não faz: <b>{F.parcial.join(', ')}</b>.{' '}{/if}
      {#if FALTAS.env}Já mandamos para a fila; quando a ficha entrar no banco, a carta passa a jogar completa.{/if}</div>
    {:else}<div class="verdict v-good" id="v-faltas">Todas as {F.tot} cartas do seu deck estão no banco do motor e jogam completas.</div>{/if}
  {/if}
</section>
{#if S.salva}<div class="verdict v-good" id="v-salva">Partida retomada de onde você parou (salva neste navegador às {new Date(S.salva.t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}, {S.salva.n} escolha{S.salva.n === 1 ? '' : 's'}). <button class="btn small" data-descarta onclick={() => acao({ tipo: 'descartaSalva' })}>Descartar partida salva</button></div>{/if}
<div id="v-mesa">
  {#if vm.k === 'replay' && S.jogo}
    {#if vm.fim}<div class="verdict {vm.fim.bom ? 'v-good' : 'v-bad'}">{vm.fim.txt} Reveja a partida abaixo, lance a lance.</div>{/if}
    {#if fimAberto && vm.k === 'replay' && vm.fim}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="fim-fundo" onclick={(e) => { if (e.target === e.currentTarget) fecharFim(); }}>
        <div class="fim-caixa {vm.fim.bom ? 'v-good' : 'v-bad'}" role="dialog" aria-modal="true" aria-labelledby="fim-tit">
          <h3 id="fim-tit">{vm.fim.titulo}</h3>
          <p class="fim-res">{vm.fim.txt}</p>
          {#if vm.fim.como.length}<p class="note">Como acabou:</p><ul class="fim-log">{#each vm.fim.como as l}<li>{l}</li>{/each}</ul>{/if}
          {#if !vm.fim.bom}<details class="fim-ult"><summary class="note">Os últimos lances antes de você sair</summary><ul class="fim-log">{#each comoAcabou() as l}<li>{l}</li>{/each}</ul></details>{/if}
          {#if verReg}<ol class="fim-reg" aria-label="Registro da partida">{#each (S.jogo.log || []) as l}<li><span class="vt {l.tp}">{TP[l.tp] || '•'}</span>{l.t != null ? `T${l.t} ` : ''}{l.txt}</li>{/each}</ol>{/if}
          <div class="fim-bts">
            <button class="btn primary" onclick={() => { fecharFim(); entra(); acao({ tipo: 'eu' }); }}>Jogar de novo</button>
            <button class="btn" onclick={() => { verReg = !verReg; }} aria-expanded={verReg}>{verReg ? 'Esconder registro' : 'Ver registro'}</button>
            <button class="btn" onclick={() => { fecharFim(); window.dispatchEvent(new CustomEvent('raiox:reportar', { detail: {} })); }} title="Algo errado nesta partida? A partida inteira vai junto (suas escolhas e a semente)">⚑ Reportar problema</button>
            <button class="btn" onclick={fecharFim}>Rever a partida</button>
            {#if podeAnalisar()}<button class="btn" onclick={() => { fecharFim(); acao({ tipo: 'analisar' }); }} title="O Raio-X refaz a partida e diz, em cada decisão sua, o que ele faria">Analisar minhas escolhas</button>{/if}
          </div>
        </div>
      </div>
    {/if}
    <Replay />
    <AnalisePartida />
  {:else if vm.k === 'erro'}<div class="verdict v-bad">O motor falhou: {vm.msg}</div>
  {:else if vm.k === 'aviso'}<div class="verdict {vm.mau ? 'v-bad' : ''}">{vm.txt}</div>
  {:else if vm.k === 'sala'}{@const url = vm.url}<div class="verdict">Sala criada. Mande este link para o seu amigo (ele abre, cola o deck dele e clica em <b>Entrar na sala do amigo</b>):<br><input readonly value={url} style="width:100%" onclick={(e) => e.currentTarget.select()}> <button class="btn" id="x1-cp" onclick={() => copia(url)}>{copiado ? 'Copiado' : 'Copiar link'}</button><br>Esperando ele entrar…</div>
  {:else if vm.k === 'eu'}
    {#if vm.T.espera}<div class="verdict">{vm.T.espera}</div>{/if}
    {#key vm.T.n}<Jogar T={vm.T} />{/key}
  {/if}
</div>
{/if}
