<script lang="ts">
  // Resultados da Mesa simulada (T49 passo 5): terrenos pela fórmula, como o deck se saiu e o teste das trocas.
  // Era resTerrenos()/resultado()/resTrocas() do mesa-ui.js; mesmos textos e a mesma ordem.
  import { S, pct, pts, fx } from '../../mesa/mesa.svelte';

  // ---------- terrenos: fórmula pura × ajustada × decks do EDHREC ----------
  const ver = (v: any) => !v.r ? 'igual à lista atual' : v.r.d > 1.5 * v.r.se ? 'ganha da lista atual' : v.r.d < -1.5 * v.r.se ? 'perde da lista atual' : 'empate (dentro do ruído)';

  // ---------- como o deck se saiu ----------
  const R = $derived(S.res);
  const par = $derived(R && R.nOp === 1 ? 0.5 : 0.25);
  const causas = $derived(R ? (Object.entries(R.r.causas) as [string, number][]).sort((a, b) => b[1] - a[1]) : []);
  const totC = $derived(causas.reduce((s, x) => s + x[1], 0) || 1);
  const cartas = $derived(R ? R.r.cartas.filter((c: any) => c.viu >= R.N * 0.12 && !R.M[c.i].land) : []);
  const boas = $derived(cartas.slice().sort((a: any, b: any) => b.imp - a.imp).slice(0, 6));
  const ruins = $derived(cartas.slice().sort((a: any, b: any) => a.imp - b.imp).slice(0, 6));
  const porT = $derived(R ? Object.entries(R.r.porT || {}).map(([t, q]) => [+t, q as number]).sort((a, b) => a[0] - b[0]) : []);
  const maxQ = $derived(Math.max(1, ...porT.map(x => x[1])));
  const W = 460, H = 130, bw = (W - 30) / 20;

  // ---------- teste das trocas ----------
  const TR = $derived(S.rtrocas ? (S.rtrocas.r.pares || S.rtrocas.r) : []);
  const verd = (t: any) => t.d == null ? ['só junto', 'info'] : t.ok ? ['ajuda', 'good'] : t.d < -1.5 * t.se ? ['piora', 'bad'] : ['empate', 'info'];
</script>

{#snippet linhaT(nome: string, n: number, x: any, d: any)}<tr><td>{nome}</td><td class="n">{n}</td><td class="n">{x ? pct(x.wr) : '—'}</td><td class="n">{#if d}<b>{pts(d.d)}</b> ±{fx(d.se)}{:else}—{/if}</td><td class="n">{x ? fx(x.t3) : '—'}</td><td class="n">{x ? fx(x.t5) : '—'}</td><td class="n">{x && x.cmdT ? fx(x.cmdT) : '—'}</td></tr>{/snippet}
{#snippet tile(v: string, l: string, k: string)}<div class="tile {k}"><b>{v}</b><span>{l}</span></div>{/snippet}
{#snippet linhaC(c: any)}<tr><td><button class="cn" data-card={c.nome}>{c.nome}</button></td><td class="n">{pct(c.gih)}</td><td class="n">{pct(c.nao)}</td><td class="n"><b>{pts(100 * c.imp)}</b></td><td class="n">{pct(c.presa)}</td></tr>{/snippet}
{#snippet tabC(lista: any[])}<div class="tw"><table><thead><tr><th>Carta</th><th>Com ela</th><th>Sem ela</th><th>Diferença</th><th>Presa na mão</th></tr></thead><tbody>{#each lista as c}{@render linhaC(c)}{/each}</tbody></table></div>{/snippet}

{#if S.rterra && S.rterra.deck === S.A}{@const { N, L, vs, base } = S.rterra}
<section class="panel answer"><h2>Terrenos: fórmula pura × ajustada × decks do EDHREC</h2>
  <p class="lead">{N.toLocaleString('pt-BR')} partidas para cada lista, com as mesmas cartas sorteadas, então a diferença vem da quantidade de terrenos. "Ganha" ou "perde" só quando passa de 1,5 vez o ruído.</p>
  <div class="tw"><table><thead><tr><th>Lista</th><th>Terrenos</th><th>Vitórias</th><th>Diferença</th><th>Terrenos no T3</th><th>No T5</th><th>Comandante entra no turno</th></tr></thead><tbody>
    {@render linhaT('Lista atual', L, base, null)}
    {#each vs as v}{@render linhaT(v.nome, v.alvo, v.r || base, v.r)}{/each}
  </tbody></table></div>
  {#each vs as v}<p class="note"><b>{v.nome}</b> ({v.alvo}): {ver(v)}.{v.mud.length ? ' Para chegar nesse número: ' + v.mud.map((m: any) => `${m.sai} → ${m.entra}`).join(', ') + '.' : ''}</p>{/each}
  <p class="note">Com mais terrenos saem as mágicas mais caras e entram básicos da cor mais pedida; com menos, saem básicos e entram ramp ou compra baratos da lista de apoio do motor. A conta das fórmulas está na aba Análise, em Mana e curva; a do EDHREC é a média dos decks médios com o mesmo custo médio (só para comparar).</p></section>
{/if}

{#if R}{@const r = R.r}{@const N = R.N}
<section class="panel answer">
  <h2>Como o deck se saiu</h2>
  <p class="lead">{N.toLocaleString('pt-BR')} partidas {R.nOp === 1 ? 'em 1 contra 1' : 'em mesa de 4'}. Num grupo equilibrado, cada jogador ganha {pct(par)}; acima disso, o deck está na frente da mesa.</p>
  <div class="tiles">
    {@render tile(pct(r.wr), 'das partidas vencidas', r.wr >= par ? 'good' : r.wr >= par * 0.7 ? 'warn' : 'bad')}
    {@render tile(r.tMed ? fx(r.tMed) : '—', 'turno médio das vitórias', 'info')}
    {@render tile(r.cmdT ? fx(r.cmdT) : '—', 'turno em que o comandante entra', 'info')}
    {@render tile(fx(r.t3), 'terrenos no turno 3', r.t3 >= 2.7 ? 'good' : 'warn')}
    {@render tile(fx(r.t5), 'terrenos no turno 5', r.t5 >= 4.3 ? 'good' : 'warn')}
  </div>
  <div class="grid2">
    <div><h3>Contra cada oponente</h3><div class="tw"><table><thead><tr><th>Oponente</th><th>Partidas</th><th>Você vence</th><th>Ele te derruba</th></tr></thead><tbody>{#each r.vs.filter((v: any) => v.j).sort((a: any, b: any) => a.wr - b.wr) as v}<tr><td>{v.nome}</td><td class="n">{v.j}</td><td class="n">{pct(v.wr)}</td><td class="n">{v.mat}</td></tr>{/each}</tbody></table></div></div>
    <div><h3>Como você perde</h3>{#each causas as [c, q]}<div class="crow2"><span>{c}</span><span class="cbar"><span style="width:{100 * q / totC}%;background:var(--bad)"></span></span><span class="num">{Math.round(100 * q / totC)}%</span></div>{:else}<p class="note">Não perdeu nenhuma.</p>{/each}
      <h3>Em que turno vence</h3>{#if porT.length}<svg class="chart" viewBox="0 0 {W} {H + 22}" role="img" aria-label="Turno das vitórias">{#each porT as [t, q]}{@const h = (H - 10) * q / maxQ}<rect x={20 + (t - 1) * bw} y={H - h} width={bw - 3} height={h} rx="2" fill="var(--good)"><title>Turno {t}: {q} vitórias</title></rect>{/each}{#each [1, 5, 10, 15, 20] as t}<text x={20 + (t - 1) * bw + bw / 2} y={H + 16} fill="var(--ink-3)" font-size="11" text-anchor="middle" font-family="JetBrains Mono, monospace">{t}</text>{/each}</svg>{:else}<p class="note">Sem vitórias para mostrar.</p>{/if}</div>
  </div>
</section>
<section class="panel">
  <h2>As cartas que mais pesam</h2>
  <p class="lead">Quanto o deck vence nas partidas em que a carta apareceu (comprou ou começou com ela) contra as partidas em que ela não apareceu. É correlação, não prova: carta que aparece em partida longa tende a parecer pior. Para medir troca por troca, use "Testar as trocas marcadas".</p>
  <div class="grid2">
    <div><h3>Ajudam mais</h3>{@render tabC(boas)}</div>
    <div><h3>Ajudam menos</h3>{@render tabC(ruins)}</div>
  </div>
  <p class="note">"Presa na mão": quantas vezes ela terminou a partida na sua mão sem ser jogada.</p>
</section>
{/if}

{#if S.rtrocas}
{#if !TR.length}<section class="panel"><h2>Teste das trocas</h2><p>Nenhuma das trocas marcadas pôde ser testada (as cartas não foram achadas no deck montado).</p></section>
{:else}<section class="panel answer"><h2>Teste das trocas</h2>
  <p class="lead">Cada troca jogou {S.rtrocas.N.toLocaleString('pt-BR')} partidas com as mesmas cartas sorteadas que a lista atual, então a diferença vem da troca e não da sorte. "Ajuda" só quando o ganho passa de 1,5 vez o ruído.</p>
  <div class="tw"><table><thead><tr><th>Sai</th><th>Entra</th><th>Vitórias</th><th>Ruído</th><th>Resultado</th></tr></thead><tbody>{#each TR as t}{@const [v, k] = verd(t)}<tr><td><button class="cn" data-card={t.nomeS}>{t.nomeS}</button></td><td><button class="cn" data-card={t.nomeE}>{t.nomeE}</button></td>{#if t.d == null}<td class="n">—</td><td class="n">—</td>{:else}<td class="n"><b>{pts(t.d)}</b> ponto{Math.abs(t.d) >= 2 ? 's' : ''}</td><td class="n">±{fx(t.se)}</td>{/if}<td><span class="sev s{k === 'good' ? 1 : k === 'bad' ? 3 : 2}" style="background:var(--{k})">{v}</span></td></tr>{/each}</tbody></table></div>
  <p class="note">Uma troca que empata pode valer pelo conceito do deck ou pelo preço; uma que piora merece outra opção para entrar. Os gráficos de cada troca aparecem na <a href="#trocas">aba Trocas</a>.</p></section>
{/if}
{/if}
