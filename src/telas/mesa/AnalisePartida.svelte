<script lang="ts">
  // T09 pedaço 5: a análise da partida (estilo xadrez) abaixo do replay. Roda num Worker próprio: a barra anda,
  // as notas aparecem conforme saem e o site segue usável; Parar termina o Worker (o que já saiu fica).
  // Só desenha S.an (src/mesa/mesa.svelte.ts) e manda ações.
  import { S, acao, podeAnalisar } from '../../mesa/mesa.svelte';
  import { NOME_CLASSE, type Classe } from '../../mesa/analise-partida';
  const an = $derived(S.an);
  const ORDEM: Classe[] = ['melhor', 'boa', 'imprecisao', 'erro', 'grave', 'inconclusivo'];
  // gerar mana não é decisão: fica fora da lista (só a contagem)
  const decs = $derived(an ? an.decs.filter(d => !d.mana) : []);
  const nMana = $derived(an ? an.decs.length - decs.length : 0);
  const conta = $derived(Object.fromEntries(ORDEM.map(c => [c, decs.filter(d => d.classe === c).length])) as Record<Classe, number>);
  let agora = $state(Date.now());
  $effect(() => { if (!an?.on) return; const t = setInterval(() => (agora = Date.now()), 1000); return () => clearInterval(t); });
  const minTxt = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`; };
  const falta = $derived(an && an.on && an.p > 0.03 ? ((agora - an.t0) / an.p) * (1 - an.p) : null);
  const pct = (x: number) => Math.round(100 * x) + '%';
  const nota = (x: number) => Math.round(100 * x);
  const vida = (x: number) => x.toFixed(1).replace('.', ',');
</script>

{#if podeAnalisar()}
<section class="an" id="v-analise">
  <div class="an-cab">
    <h3>Análise da partida</h3>
    {#if !an || (!an.on && (an.parado || an.erro))}
      <button class="btn primary" id="an-go" onclick={() => acao({ tipo: 'analisar' })}>{an ? 'Analisar de novo' : 'Analisar a partida'}</button>
    {:else if an.on}
      <button class="btn" id="an-stop" onclick={() => acao({ tipo: 'pararAn' })}>Parar</button>
    {/if}
  </div>
  {#if !an}
    <p class="note">Cada decisão sua é refeita várias vezes (até 20) com cada alternativa, sorteando de novo o que você não via, e jogada mais 2 rodadas. A nota (0 a 100) diz como ficou a sua posição. Leva alguns minutos e roda em segundo plano: pode continuar usando o site enquanto isso.</p>
  {:else}
    {#if an.on}
      <div class="prog" id="an-prog"><div style="width:{pct(an.p)}"></div><span class="note">{an.fase === 'refazer' ? 'Refazendo a partida…' : `Analisando: ${pct(an.p)}${falta != null ? ` · falta cerca de ${minTxt(falta)}` : ''}`}</span></div>
    {:else if an.erro}<div class="verdict v-bad">A análise falhou: {an.erro}</div>
    {:else if an.parado}<p class="note">Análise parada{decs.length ? `: ficaram as ${decs.length} decisões que já tinham saído` : ''}.</p>
    {:else}<p class="note" id="an-fim">Pronta em {minTxt(an.ms || 0)}: {decs.length} decisões{nMana ? ` (mais ${nMana} vezes que você só gerou mana, que não contam)` : ''}.</p>{/if}
    {#if decs.length}
      <div class="an-conta">
        {#each ORDEM as c}{#if conta[c]}<span class="an-cl an-{c}">{conta[c]} {NOME_CLASSE[c]}</span>{/if}{/each}
      </div>
      <ol class="an-lista">
        {#each decs as d (d.n)}
          <li class="an-d">
            <div class="an-l">
              <span class="an-t">Rodada {d.t}</span>
              <span class="an-cl an-{d.classe}">{NOME_CLASSE[d.classe]}</span>
              <span class="an-m">{d.motivo}</span>
              <button class="btn an-ir" title="Ir para este momento no replay" onclick={() => acao({ tipo: 'irDec', k: d.n })}>Ver</button>
            </div>
            {#if d.ops.length > 1}
              <details><summary>As {d.ops.length} opções ({d.ops[0].n} simulações cada{d.H ? `, ${d.H} rodada${d.H > 1 ? 's' : ''} à frente` : ''})</summary>
                <table class="an-tab">
                  <thead><tr><th>Jogada</th><th>Nota</th><th>Venceu</th><th>Vida média</th></tr></thead>
                  <tbody>
                    {#each d.ops as o, i}
                      <tr class:an-sua={o.humano} class:an-best={i === d.melhor}>
                        <td>{o.rotulo}{o.humano ? ' (você)' : ''}{o.ia ? ' (IA)' : ''}</td><td>{nota(o.nota)}</td><td>{pct(o.pct)}</td><td>{vida(o.vidaMedia)}</td>
                      </tr>
                    {/each}
                  </tbody>
                </table>
              </details>
            {/if}
          </li>
        {/each}
      </ol>
    {/if}
  {/if}
</section>
{/if}

<style>
  .an { margin-top: 18px; padding: 14px 16px; border: 1px solid var(--line); border-radius: 10px; }
  .an-cab { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .an-cab h3 { margin: 0; }
  .an-conta { display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0; }
  .an-lista { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 10px; }
  .an-d { padding: 10px 0; border-top: 1px solid var(--line); }
  .an-l { display: grid; grid-template-columns: auto auto 1fr auto; gap: 10px; align-items: baseline; }
  .an-t { color: var(--ink-3, var(--muted)); white-space: nowrap; }
  .an-m { line-height: 1.45; }
  .an-ir { padding: 2px 10px; }
  .an-cl { padding: 2px 8px; border-radius: 999px; border: 1px solid currentColor; white-space: nowrap; font-size: .9em; }
  .an-melhor, .an-boa { color: var(--good, var(--p3)); }
  .an-imprecisao { color: var(--warn, var(--p2)); }
  .an-erro { color: var(--bad, var(--p1)); }
  .an-grave { color: var(--crit, var(--p1)); font-weight: 700; }
  .an-inconclusivo { color: var(--ink-3, var(--muted)); }
  details { margin: 8px 0 0; }
  .an-tab { border-collapse: collapse; margin-top: 6px; width: 100%; }
  .an-tab th, .an-tab td { padding: 4px 10px; text-align: left; border-bottom: 1px solid var(--line); }
  .an-tab td:not(:first-child), .an-tab th:not(:first-child) { text-align: right; }
  .an-sua td:first-child { font-weight: 700; }
  .an-best td { color: var(--good, var(--p3)); }
  @media (max-width: 640px) { .an-l { grid-template-columns: auto 1fr auto; } .an-m { grid-column: 1 / -1; } }
</style>
