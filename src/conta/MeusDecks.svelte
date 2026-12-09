<script lang="ts">
  // T48: "Meus decks" na aba Lista. Entrar com Google ou e-mail; salvar a lista da caixa; abrir em qualquer PC.
  import { conta, entrarGoogle, entrarEmail, sair, salvar, apagar, iniciar, preCarregar } from './nuvem.svelte';
  import { onMount } from 'svelte';
  import { pagina } from '../pagina';
  import { resumoDeck, nomeEhLista } from './resumo';
  let { analisa }: { analisa: () => void } = $props();
  let porEmail = $state(false), email = $state(''), senha = $state(''), nome = $state(''), aviso = $state('');
  iniciar();
  // pré-carrega o SDK quando o bloco aparece na tela (o popup do Google precisa abrir direto no clique)
  let caixaMd: HTMLDivElement;
  onMount(() => {
    if (!('IntersectionObserver' in window)) { preCarregar(); return; }
    const o = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { o.disconnect(); preCarregar(); } });
    o.observe(caixaMd); return () => o.disconnect();
  });
  // nome sugerido = comandante(s) do último deck analisado
  document.addEventListener('raiox:deck', (e: any) => { const c = (e.detail?.cmds || []).map((x: any) => x.name).join(' + '); if (c && !nome) nome = c; });
  const caixa = () => document.getElementById('deck-in') as HTMLTextAreaElement;
  async function guarda() {
    const lista = caixa().value.trim();
    if (!lista) { aviso = 'Cole ou abra uma lista antes de salvar.'; return; }
    if (nomeEhLista(nome)) nome = '';   // colaram a lista no campo do nome: usa o comandante
    const n = nome.trim() || resumoDeck({ nome: '', lista }, R).titulo;
    aviso = ''; if (await salvar(n, lista)) { aviso = 'Salvo.'; nome = ''; }
  }
  function abre(l: string, n: string) { caixa().value = l; aviso = ''; analisa(); caixa().scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  // a análise (comandante, cores, imagens) sobe depois da 1ª tela: os cartões se refazem quando ela chega
  let R = $state<any>(pagina.raioX);
  onMount(() => { if (R) return; const t = setInterval(() => { if (pagina.raioX) { R = pagina.raioX; clearInterval(t); } }, 500); return () => clearInterval(t); });
  const cartoes = $derived(conta.decks.map(d => ({ d, ...resumoDeck(d, R) })));
  // arte e cores do comandante: um pedido só ao Scryfall para os cartões todos, guardado no navegador
  const GUARDA = 'raiox:mdcmd';
  let info = $state<Record<string, { arte: string; ci: string }>>((() => { try { return JSON.parse(localStorage.getItem(GUARDA) || '{}'); } catch (e) { return {}; } })());
  const pedidos = new Set<string>();
  $effect(() => {
    const faltam = [...new Set(cartoes.flatMap(c => c.cmds))].filter(n => n && !info[n] && !pedidos.has(n)).slice(0, 75);
    if (!faltam.length) return;
    faltam.forEach(n => pedidos.add(n));
    fetch('https://api.scryfall.com/cards/collection', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ identifiers: faltam.map(name => ({ name })) }) })
      .then(r => (r.ok ? r.json() : null)).then(j => {
        if (!j) return;
        for (const c of j.data || []) {
          const iu = c.image_uris || c.card_faces?.[0]?.image_uris;
          const v = { arte: iu?.art_crop || '', ci: (c.color_identity || []).join('') };
          const k = faltam.find(n => n.toLowerCase() === c.name.toLowerCase() || n.toLowerCase() === c.name.split(' // ')[0].toLowerCase());
          if (k) info[k] = v;
        }
        try { localStorage.setItem(GUARDA, JSON.stringify(info)); } catch (e) {}
      }).catch(() => {});
  });
  const cores = (c: { cmds: string[]; ci: string }) => 'WUBRG'.split('').filter(x => (c.ci + c.cmds.map(n => info[n]?.ci || '').join('')).includes(x));
  async function tira(id: string, n: string) { if (confirm(`Apagar o deck "${n}"?`)) await apagar(id); }
  const quando = (t: number) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
</script>

<div class="meus" id="meus-decks" bind:this={caixaMd}>
  <h3>Meus decks</h3>
  {#if conta.uid}
    <p class="note">Conectado como <b>{conta.nome}</b> · <button class="btn small" onclick={sair}>Sair</button></p>
    {#if conta.decks.length}
      <div class="md-grade">
        {#each cartoes as c (c.d.id)}
          <div class="md-cartao">
            <button class="md-abre" title="Abrir e analisar" onclick={() => abre(c.d.lista, c.titulo)}>
              <div class="md-arte" style={info[c.arte]?.arte ? `background-image:url('${info[c.arte].arte}')` : ''}></div>
              <div class="md-txt">
                <b>{c.titulo}</b>
                {#if c.cmd && c.cmd !== c.titulo}<small class="md-cmd">{c.cmd}</small>{/if}
                <div class="md-pe"><span>{#each cores(c) as x}<span class="ms {x}"></span>{/each}</span><span>{c.total} cartas</span></div>
              </div>
            </button>
            <div class="md-acoes"><small>{quando(c.d.atualizado)}</small><button class="btn small" title="Apagar" onclick={() => tira(c.d.id, c.titulo)}>Apagar</button></div>
          </div>
        {/each}
      </div>
    {:else}
      <p class="note">Nenhum deck salvo ainda.</p>
    {/if}
    <div class="row md-salva">
      <input id="md-nome" bind:value={nome} placeholder="Nome (opcional; vazio = nome do comandante)" aria-label="Nome do deck" maxlength="190">
      <button class="btn primary" id="md-salvar" onclick={guarda}>Salvar o deck da caixa</button>
    </div>
    <p class="note">Salva a lista que está na caixa lá em cima. Mesmo nome = atualiza o deck que já existe.</p>
  {:else}
    <p class="note">Entre para salvar seus decks e abrir em qualquer PC.</p>
    <div class="row">
      <button class="btn primary" id="md-google" onclick={entrarGoogle} disabled={conta.carregando}>Entrar com Google</button>
      <button class="btn" onclick={() => (porEmail = !porEmail)}>Entrar com e-mail</button>
    </div>
    {#if porEmail}
      <div class="row">
        <input type="email" bind:value={email} placeholder="E-mail" aria-label="E-mail" autocomplete="email">
        <input type="password" bind:value={senha} placeholder="Senha (6+ letras)" aria-label="Senha" autocomplete="current-password">
        <button class="btn" onclick={() => entrarEmail(email, senha, false)}>Entrar</button>
        <button class="btn" onclick={() => entrarEmail(email, senha, true)}>Criar conta</button>
      </div>
    {/if}
  {/if}
  {#if conta.carregando}<p class="note">Carregando…</p>{/if}
  {#if conta.erro || aviso}<p class="note" role="status">{conta.erro || aviso}</p>{/if}
</div>

<style>
  .meus { margin-top: 18px; padding-top: 12px; border-top: 1px solid var(--line, #8884); }
  .meus h3 { margin: 0 0 6px; }
  .meus input { padding: 6px 8px; min-width: 0; flex: 1 1 180px; }
  .md-grade { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 14px; margin: 10px 0 14px; }
  .md-cartao { border: 1px solid var(--line, #8884); border-radius: 12px; overflow: hidden; background: var(--panel2, #0002); display: flex; flex-direction: column; }
  .md-abre { all: unset; cursor: pointer; display: block; }
  .md-abre:hover .md-arte { filter: brightness(1.12); }
  .md-abre:focus-visible { outline: 2px solid var(--accent, #6af); outline-offset: -2px; }
  .md-arte { height: 120px; background: #8882 center 25% / cover no-repeat; }
  .md-txt { padding: 10px 12px 6px; display: grid; gap: 2px; }
  .md-txt b { font-size: 1.02rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .md-cmd { opacity: .7; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .md-pe { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: .85rem; opacity: .85; }
  .md-pe .ms { width: 1.3em; height: 1.3em; }
  .md-acoes { display: flex; justify-content: space-between; align-items: center; padding: 4px 12px 10px; }
  .md-acoes small { opacity: .6; }
</style>
