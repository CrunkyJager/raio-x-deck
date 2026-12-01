<script lang="ts">
  // Mesa ao vivo, a partida para rever lance a lance (T49 passo 5): era mesaHTML()/vaiPara()/lugarHTML()/carta() do
  // mesa-ui.js. Desenha o quadro S.mostrado (e o anterior, S.prev, para marcar o que mudou); os botões mandam acao({tipo:'ir'}).
  import { S, acao, TP, TPN, imgDe, meuLugar, regMostra, txtLance } from '../../mesa/mesa.svelte';
  import RegCtl from './RegCtl.svelte';
  import Pausa from './Pausa.svelte';
  const J = $derived(S.jogo);
  const n = $derived(J.quadros[0].j.length);
  const lugares = $derived(n === 2 ? ['me', 'top'] : ['me', 'left', 'top', 'right']);
  const Q = $derived(S.mostrado);
  const ev = $derived(Q ? J.log[Q.log - 1] : null);
  const eu = $derived(meuLugar());
  // lances deste turno
  const lances = $derived.by(() => { if (!Q) return []; const ini = J.log.findIndex((l: any) => l.t === Q.t); return J.log.slice(Math.max(0, ini), Q.log); });
  const vis = $derived(lances.filter((l: any) => regMostra(l.tp)));
  const ult = $derived(lances[lances.length - 1]);
  let ol: HTMLOListElement | undefined = $state();
  $effect(() => { void vis; if (ol) ol.scrollTop = ol.scrollHeight; });
  const KW_PT: Record<string, string> = { flying: 'voar', haste: 'ímpeto', trample: 'atropelar', vigilance: 'vigilância', reach: 'alcance', lifelink: 'vínculo com a vida', deathtouch: 'toque mortífero', menace: 'ameaçar', 'first strike': 'iniciativa', 'double strike': 'golpe duplo', hexproof: 'resistência a magia', indestructible: 'indestrutível', ward: 'proteção (ward)', shroud: 'manto', mountainwalk: 'montanhismo', forestwalk: 'florestalismo' };
  const lacDe = (M: any[], x: any) => { const m = x.i >= 0 && !x.tok ? M[x.i] : null; return m && m.lac ? m.lac : null; };
  function buffDe(x: any) {
    const sn = (v: number) => (v > 0 ? '+' : '') + v, p: string[] = [];
    if (x.bp || x.bt) p.push(`Bônus de outras cartas (lordes, anexos, efeitos): ${sn(x.bp || 0)}/${sn(x.bt || 0)}`);
    if (x.ct) p.push(`${x.ct} marcador${x.ct > 1 ? 'es' : ''} +1/+1`);
    if (x.cm) p.push(`${x.cm} marcador${x.cm > 1 ? 'es' : ''} -1/-1`);
    return p.join('\n');
  }
  // um lugar da mesa: o jogador k no quadro p (pv = o mesmo jogador no quadro anterior)
  function lugar(p: any, k: number) {
    const pv = S.prev ? S.prev.j[k] : null, M = J.Ms[k], nome = (i: number) => (M[i] ? (M[i].frente || M[i].nome) : '?');
    const antes = new Set(pv ? pv.perm.map((x: any) => x.n + '|' + x.i) : []);
    const cri = p.perm.filter((x: any) => x.p != null).sort((a: any, b: any) => b.c - a.c || (b.p || 0) - (a.p || 0));
    const out = p.perm.filter((x: any) => x.p == null);
    const novo = (x: any) => !!pv && !antes.has(x.n + '|' + x.i);
    const vez = !!ev && ev.k === k, alvo = !!ev && ev.a === k && ev.k !== k;
    const dv = pv ? p.vida - pv.vida : 0;
    const cmd = J.cmdNome[k]; const cmdIm = cmd ? imgDe(cmd) : null;
    const me = k === eu;
    // terrenos: as cartas de verdade, agrupadas por nome (×2, ×3…), com quantas estão viradas
    const pvT = pv ? pv.tl.length : p.tl.length;
    const grupos = new Map<string, { n: string; q: number; tap: number }>(); let tap = 0;
    p.tl.forEach((l: any) => { if (l.tap) tap++; const n = l.i != null ? nome(l.i) : 'Terreno'; const g = grupos.get(n) || { n, q: 0, tap: 0 }; g.q++; if (l.tap) g.tap++; grupos.set(n, g); });
    const terras = [...grupos.values()].sort((a, b) => b.q - a.q);
    const cmdTxt = !cmd ? '' : p.zona ? `na zona de comando${p.tax ? ` (custa +${p.tax})` : ''}` : p.perm.some((x: any) => x.c) ? 'em jogo' : '—';
    const gyL = (p.gyL || []).slice().reverse();
    const cmdD = p.cmdD.some((x: number) => x) ? Math.max(...p.cmdD) : 0;
    const nMao = Math.min(p.mao.length, 10);
    return { M, nome, cri, out, novo, vez, alvo, dv, cmd, cmdIm, me, pvT, terras, tap, cmdTxt, gyL, cmdD, nMao };
  }
  const nomeEv = (ev: any) => { const M = J.Ms[ev.k]; return ev.c >= 0 && M[ev.c] ? (M[ev.c].frente || M[ev.c].nome) : null; };
</script>

<!-- uma carta na mesa: imagem do Scryfall; ficha sem imagem vira um cartão desenhado -->
{#snippet carta(nome: string, o: any)}{@const im = o.tok ? null : imgDe(nome)}{@const an = o.an || []}<span class="mcw {o.tap ? 'tap' : ''} {an.length ? 'com-anx' : ''}" style={an.length ? `--n:${an.length}` : ''}>{#each an as a, j}{@const n0 = a.n.replace(/ \(cópia\)$/, '')}{@const ia = a.i >= 0 ? imgDe(n0) : null}<button class="manx" style="--j:{j + 1}" data-card={n0} title={a.n}>{#if ia}<img src={ia[0]} alt={a.n} data-big={ia[1]}>{:else}<span class="mtok"><b>{a.n}</b></span>{/if}</button>{/each}<button class={['mc', o.tap ? 'tap' : '', o.atk ? 'atk' : '', o.cmd ? 'cmd' : '', o.tok ? 'tok' : '', o.novo ? 'novo' : '', o.cls || ''].join(' ')} data-card={o.tok ? undefined : nome} title={nome}>{#if im}<img src={im[0]} alt={nome} loading="lazy" data-big={im[1]}>{:else}<span class="mtok"><b>{nome}</b>{#if o.tok}<i>ficha</i>{/if}</span>{/if}{#if o.p != null}<span class="mpt {o.bon ? 'buff' : ''}" title={o.buff || undefined}>{o.p}/{o.t}</span>{/if}{#if o.ct}<span class="mct" title="{o.ct} marcador{o.ct > 1 ? 'es' : ''} +1/+1 (conta para quem pede marcadores)">+{o.ct}</span>{/if}{#if o.cm}<span class="mct mcm" title="{o.cm} marcador{o.cm > 1 ? 'es' : ''} -1/-1">−{o.cm}</span>{/if}{#if o.lac && o.lac.length}<i class="mlac" title={'O motor não simula esta parte da carta:\n• ' + o.lac.join('\n• ')}>ⓘ</i>{/if}{#if o.solto}<em class="msolto">solto</em>{:else}{#if o.baixo}<em class="msolto" title="virada para baixo (CR 708): 2/2 sem nome nem texto; quem controla pode olhar e desvirar pagando o custo de metamorfose/disfarce">virada para baixo</em>{/if}{#if o.port}<em class="msolto" title="porta trancada (Room): paga o custo dela, como feitiço, para destrancar">{o.port}</em>{/if}{/if}</button>{#if an.length || (o.kw && o.kw.length)}<span class="msub">{#if an.length}<span class="mcom" title={an.map((a: any) => a.n).join(', ')}>{an.length > 1 ? 'equipada/encantada com' : 'com'}: {an.map((a: any) => a.n).join(', ')}</span>{/if}{#if o.kw && o.kw.length}<span class="mkw">{o.kw.map((k: string) => KW_PT[k] || k).join(' · ')}</span>{/if}</span>{/if}</span>{/snippet}
{#snippet zona(rot: string, n: any, extra: string, cls: string, corpo: import('svelte').Snippet)}<div class="zn {cls}"><div class="zn-k"><span>{rot}</span>{#if n != null}<b>{n}</b>{/if}{#if extra}<span class="zn-x">{@html extra}</span>{/if}</div>{@render corpo()}</div>{/snippet}
{#snippet stat(rot: string, v: any, t: string, cls: string)}<span class="stt {cls}" title={t}><em>{rot}</em><b>{v}</b></span>{/snippet}

{#snippet seat(p: any, k: number)}{@const L = lugar(p, k)}
<div class="seat-in {L.vez ? 'vez' : ''} {L.alvo ? 'alvo' : ''} {p.vivo ? '' : 'morto'}">
  <div class="s-h">
    <button class="s-av" data-card={L.cmd || undefined} style={L.cmdIm ? `background-image:url('${L.cmdIm[2]}')` : ''} title={L.cmd}></button>
    <div class="s-n"><b>{L.me ? 'Você' : S.nomes[k]}</b><span>{L.me ? L.cmd + (S.jogoTrocas ? ` · com as ${S.jogoTrocas} trocas` : '') : (L.cmd && L.cmd !== S.nomes[k] ? L.cmd : 'Oponente ' + k)}{#if L.vez}{' · '}<i class="s-vez">jogando agora</i>{:else if L.alvo}{' · '}<i class="s-alvo">é o alvo</i>{/if}</span></div>
    <div class="s-v {L.dv < 0 ? 'baixou' : L.dv > 0 ? 'subiu' : ''}" title="Pontos de vida"><small>vida</small><span>{p.vida}</span>{#if L.dv}<i>{L.dv > 0 ? '+' : ''}{L.dv}</i>{/if}</div>
  </div>
  <div class="s-stats">{@render stat('Mão', p.mao.length, 'Cartas na mão', '')}{@render stat('Grimório', p.lib, 'Cartas que faltam comprar', '')}{@render stat('Cemitério', p.gy, 'Cartas no cemitério', '')}{#if L.cmd}{@render stat('Comandante', L.cmdTxt, 'Onde está o comandante', 'cmdz')}{/if}{#if L.cmdD}{@render stat('Dano de comandante', L.cmdD + '/21', 'Maior dano de um mesmo comandante; 21 elimina', L.cmdD >= 15 ? 'perigo' : '')}{/if}</div>
  {#snippet terras()}{#if L.terras.length}<div class="s-lands2">{#each L.terras as g}<span class="lgrp">{@render carta(g.n, { tap: g.tap === g.q, cls: 'terra' })}{#if g.q > 1}<em class="lq">×{g.q}</em>{/if}{#if g.tap && g.tap < g.q}<em class="lv">{g.tap} virado{g.tap > 1 ? 's' : ''}</em>{/if}</span>{/each}</div>{:else}<span class="vazio">nenhum ainda</span>{/if}{/snippet}
  {@render zona('Terrenos', p.terr, p.terr ? (L.tap ? `${L.tap} virado${L.tap > 1 ? 's' : ''} · ${p.terr - L.tap} para usar` : 'todos para usar') + (p.terr > L.pvT ? ' · <i class="novo-t">+1 agora</i>' : '') : '', 'zn-terra', terras)}
  {#snippet cris()}<div class="s-bf cri">{#each L.cri as x}{@render carta(x.n, { tap: x.tap, atk: x.atk, cmd: x.c, tok: x.tok && !(x.i >= 0), p: x.p, t: x.t, novo: L.novo(x), an: x.an, ct: x.ct, cm: x.cm, bon: x.bp || x.bt ? 1 : 0, kw: x.kw, buff: buffDe(x), baixo: x.baixo, lac: lacDe(L.M, x) })}{:else}<span class="vazio">nenhuma</span>{/each}</div>{/snippet}
  {@render zona('Criaturas', L.cri.length || null, L.cri.some((x: any) => x.atk) ? '<i class="atk-t">atacando</i>' : '', '', cris)}
  {#snippet outs()}<div class="s-bf out">{#each L.out as x}{@render carta(x.n, { tap: x.tap, tok: x.tok, novo: L.novo(x), cls: 'mini', solto: x.solto, port: x.port, an: x.an, lac: lacDe(L.M, x) })}{/each}</div>{/snippet}
  {#if L.out.length}{@render zona('Outras permanentes', L.out.length, 'artefatos, encantamentos…', '', outs)}{/if}
  {#snippet mao()}<div class="s-mao">{#each p.mao as i, j}<span style="--r:{(j - (p.mao.length - 1) / 2) * 4}deg">{@render carta(L.nome(i), { cls: 'mao' })}</span>{/each}</div>{/snippet}
  {#if L.me && p.mao.length}{@render zona('Sua mão', p.mao.length, '', 'zn-mao', mao)}{:else if !L.me && p.mao.length}<div class="s-dorso" title="{p.mao.length} cartas na mão">{#each Array.from({ length: L.nMao }, (_, j) => j) as j}<i style="--r:{(j - (L.nMao - 1) / 2) * 5}deg"></i>{/each}</div>{/if}
  {#if L.gyL.length}<div class="s-gy"><em>Cemitério, mais recentes:</em> {#each L.gyL.slice(0, 5) as i}<button class="cn" data-card={L.nome(i)}>{L.nome(i)}</button>{/each}{#if p.gy > 5}<span class="note">e mais {p.gy - 5}</span>{/if}</div>{/if}
  {#if !p.vivo}<div class="s-x">fora da partida</div>{/if}
</div>{/snippet}

<section class="arena n{n}">
  <div class="vctl">
    <button class="vb" data-v="ini" title="Começo" onclick={() => acao({ tipo: 'ir', k: 'ini' })}>⏮</button><button class="vb" data-v="vt" title="Turno anterior" onclick={() => acao({ tipo: 'ir', k: 'vt' })}>⏪</button><button class="vb" data-v="ant" title="Lance anterior" onclick={() => acao({ tipo: 'ir', k: 'ant' })}>◀</button>
    <button class="vb play" id="v-play" onclick={() => acao({ tipo: 'play' })}>{S.tocando === 'play' ? '❚❚ Pausar' : S.tocando === 'cont' ? '▶ Continuar' : '▶ Rodar'}</button>
    <button class="vb" data-v="prox" title="Próximo lance" onclick={() => acao({ tipo: 'ir', k: 'prox' })}>▶</button><button class="vb" data-v="pt" title="Próximo turno" onclick={() => acao({ tipo: 'ir', k: 'pt' })}>⏩</button><button class="vb" data-v="fim" title="Fim" onclick={() => acao({ tipo: 'ir', k: 'fim' })}>⏭</button>
    <select id="v-vel" class="vsel" aria-label="Velocidade" onchange={(e) => acao({ tipo: 'vel', k: e.currentTarget.value })}>{#each [[1500, 'devagar'], [800, 'normal'], [350, 'rápido'], [100, 'turbo']] as [v, r]}<option value={v} selected={S.vel === v}>{r}</option>{/each}</select>
    <input type="range" id="v-bar" min="0" max={J.quadros.length - 1} value={S.passo} aria-label="Momento da partida" oninput={(e) => acao({ tipo: 'ir', k: +e.currentTarget.value })}>
    <span class="vpos" id="v-pos">{Q ? `Turno ${Q.t} · ${S.passo + 1}/${J.quadros.length}` : ''}</span><Pausa />
  </div>
  <div class="vleg"><span><i class="lg vez"></i>de quem é a vez</span><span><i class="lg alvo"></i>alvo do lance</span><span><i class="lg atk"></i>criatura atacando</span><span><i class="lg cmd"></i>comandante</span><span><i class="lg tap"></i>carta virada (já usada no turno)</span><span><b class="lg-pt">3/3</b>força/resistência</span></div>
  <div class="feltro">
    {#each lugares as l, k}<div class="seat {l}" id="seat-{k}" style="grid-area:{l}">{#if Q && Q.j[k]}{#key Q}{@render seat(Q.j[k], k)}{/key}{/if}</div>{/each}
    <div class="centro" id="v-centro" style="grid-area:center">{#if Q}{#key Q}
      {#if !ev}<div class="c-vazio"><span class="c-k">Turno 0</span><p>Mãos compradas.<br>A partida vai começar.</p></div>
      {:else}{@const nomeC = nomeEv(ev)}{@const im = nomeC ? imgDe(nomeC) : null}{@const quem = ev.k >= 0 ? (ev.k === eu ? 'Você' : S.nomes[ev.k]) : ''}
      <div class="c-ev {ev.tp}">
        <span class="c-k"><span class="vt {ev.tp}">{TP[ev.tp] || '•'}</span>{TPN[ev.tp] || ev.tp} · turno {Q.t}</span>
        {#if im}<button class="c-card" data-card={nomeC}><img src={im[1]} alt={nomeC}></button>{:else if nomeC}<button class="c-card" data-card={nomeC}><span class="mtok big"><b>{nomeC}</b></span></button>{/if}
        <p class="c-txt">{@html txtLance(ev, quem, eu)}</p>
      </div>{/if}
    {/key}{/if}</div>
  </div>
  <section class="vlog2"><h3>Lances deste turno</h3><RegCtl /><ol id="v-log" bind:this={ol}>{#each vis as l}<li class={l === ult ? 'agora' : ''}><span class="vt {l.tp}">{TP[l.tp] || '•'}</span><span>{l.txt}</span></li>{:else}{#if lances.length}<li class="note">Nenhum lance destes tipos ainda.</li>{:else}<li class="note">Nada ainda neste turno.</li>{/if}{/each}</ol></section>
</section>
