<script lang="ts" module>
  // a tela é recriada a cada lance: o que já foi anunciado (letreiro do turno, fase acesa) fica aqui fora
  let banFeito = '', faseAntes = '';
  // sons: um por tela nova (T.n), e o aviso de "sua vez" uma vez por turno
  let somFeito = -1, vezTurno = -1;
</script>

<script lang="ts">
  // Mesa ao vivo, você joga (T27/T47; T49 passo 5): era mesaEuHTML()/jaLugarHTML()/jc()/ligaMesaEu() do mesa-ui.js.
  // Desenha a tela T (um retrato do estado feito pelo mesa.svelte.ts: o quadro, a pergunta ou o lance, o anterior)
  // e manda as respostas por acao({tipo, k}). AoVivo.svelte recria este componente a cada tela nova (T.n).
  import { S, acao, TP, TPN, JVEL, JVN, jVel, imgDe, regMostra, paraAqui, txtLance, fundoDe, contaPerm, zoomCarta, type TelaEu } from '../../mesa/mesa.svelte';
  import RegCtl from './RegCtl.svelte';
  import Ajuste from './Ajuste.svelte';   // ✎ Ajustar a mesa (plano mesa-amigos item 2)
  import Reportar from '../Reportar.svelte';
  import Pausa from './Pausa.svelte';
  import Masmorra from './Masmorra.svelte';
  import Setas, { type Seta } from './Setas.svelte';
  import PreviaCombate from './PreviaCombate.svelte';
  import AlvoNaMesa from './AlvoNaMesa.svelte';   // alvo clicando na mesa (plano mesa-amigos item 6.3)
  import { alvosNaMesa } from '../../mesa/alvo-mesa';
  import { CORES } from '../../mesa/masmorra-mapa';
  import { TC, entra, sai } from './cheia.svelte';
  import { contaPagamento, fmtM, somaM } from '../../mesa/pagamento';
  import { manaHTML } from '../../analise/html';
  import { atalho, botaoDo } from '../../mesa/atalhos';
  import { tocar, somDoLance, estaMudo, trocarMudo } from './sons';
  const CHAVE_AMPLIA = 'raiox-mesa-clique-amplia';
  const lerAmplia = () => { try { return localStorage.getItem(CHAVE_AMPLIA) !== '0'; } catch { return true; } };
  // a tela é recriada a cada T novo ({#key T.n} no AoVivo): ler T só no início é de propósito
  const props: { T: TelaEu } = $props();
  // svelte-ignore state_referenced_locally
  const T = props.T;
  const { Q, q, ev, eu } = T;
  // reporte ULPY (16/12): a trava chega depois (mesmo T.n, outro T): lida das props, senão o 2º clique ainda valia.
  // Cada resposta leva o número da pergunta desta tela (q.n): clique velho não responde a pergunta seguinte (resposta.ts)
  const trava = $derived(!!props.T.trava);
  const passaTxt = T.passa === 'novo' ? 'Passando sozinho até algo novo acontecer (ou o seu turno).' : 'Passando sozinho até o seu turno.';
  const resp = (k: any) => { if (!trava) acao({ tipo: 'resp', k, n: q ? q.n : undefined }); };
  const n = T.Ms.length;
  // Felipe 10/12 17h40: som curto por evento (Web Audio, sons.ts); "sua vez" quando o turno é seu ou o oponente pôs algo na pilha
  if (T.n !== somFeito) {
    somFeito = T.n;
    const som = somDoLance(ev, eu, ev ? ev.k : undefined);
    const suaVez = !!q && ((q.tipo === 'lanca' && !q.resp && q.da === eu && vezTurno !== q.t) || q.tipo === 'bloqueio' || (q.tipo === 'lanca' && (q.pl || []).some((x: any) => x.k !== eu)));
    if (q && q.tipo === 'lanca' && !q.resp && q.da === eu) vezTurno = q.t;
    if (suaVez) tocar('vez'); else if (som) tocar(som);
  }
  let mudo = $state(estaMudo());
  // reporte Jw0zlySL (16/12): o clique esquerdo pode não ampliar a carta (fica salvo neste navegador); ampliar continua no
  // botão direito e em segurar a carta (celular)
  let amplia = $state(lerAmplia());
  function trocaAmplia() { amplia = !amplia; try { localStorage.setItem(CHAVE_AMPLIA, amplia ? '1' : '0'); } catch { /* sem armazenamento */ } }
  // atalhos de teclado (atalhos.ts): clicam nos botões da tela. noTab = a pessoa anda com Tab (Espaço/Enter são do botão em foco)
  let raizEl = $state<HTMLElement | null>(null), noTab = false;
  const nasceu = performance.now();
  function tecla(e: KeyboardEvent) {
    if (e.key === 'Tab') { noTab = true; return; }
    const f = document.activeElement as HTMLElement | null;
    if (!raizEl || e.defaultPrevented || document.querySelector('#zoom:not([hidden]), .rep-caixa, .fim-caixa, .msm-fundo, .aj-painel')) return;   // ajustando a mesa: o Espaço não passa a vez sem querer
    const b = atalho(e, { digitando: !!f?.closest('input, select, textarea, [contenteditable]'), foco: noTab && !!f?.closest('button, summary, a'),
      idade: performance.now() - nasceu, janela: !!raizEl.querySelector('.ja-esc-fundo'), grade: !!raizEl.querySelector('.ja-trilho') });
    if (e.key === ' ' && b === null && !noTab && !f?.closest('input, select, textarea, [contenteditable]')) { f?.blur(); e.preventDefault(); return; }
    const alvo = b && botaoDo(raizEl, b); if (!b) return;
    if (b !== 'volta' || alvo) e.preventDefault();
    if (!noTab) f?.blur();   // senão o Espaço também clica, ao soltar, no último botão clicado com o mouse
    if (!alvo) return;
    alvo.click(); if (b === 'anterior' || b === 'proxima') alvo.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  let desistindo = $state(false);   // 1º clique no Desistir arma; o 2º (em até 4 s) desiste
  let segura: ReturnType<typeof setTimeout> | null = null, seguraXY = [0, 0], engole = false;
  function apertou(e: PointerEvent) {
    if (e.button !== 0) return; const im = (e.target as HTMLElement).closest<HTMLElement>('[data-zoom]'); if (!im) return;
    seguraXY = [e.clientX, e.clientY]; if (segura) clearTimeout(segura);
    segura = setTimeout(() => { segura = null; engole = true; zoomCarta(im.dataset.zoom!, (im as HTMLImageElement).alt || im.dataset.n); }, 500);
  }
  function soltou() { if (segura) { clearTimeout(segura); segura = null; } }
  function mexeu(e: PointerEvent) { if (segura && Math.hypot(e.clientX - seguraXY[0], e.clientY - seguraXY[1]) > 8) soltou(); }
  // setas (Felipe 10/12 17h45): pilha (fonte → alvo), ataque (atacante → atacado), bloqueio (bloqueador → atacante); cor de quem controla
  let mesaEl = $state<HTMLElement | null>(null);
  const corJ = (k: number) => CORES[((k - eu) % n + n) % n % CORES.length];
  const destino = (a: any) => a.j !== undefined ? `[data-j="${a.j}"]` : [`[data-oid="${a.o}"]`, ...(a.k !== undefined ? [`[data-j="${a.k}"]`] : [])];
  const setas: Seta[] = (() => {
    const l: Seta[] = [];
    if (q && q.pl) q.pl.forEach((x: any, j: number) => { for (const a of x.ao || []) l.push({ de: x.fo !== undefined ? `[data-oid="${x.fo}"]` : `[data-pl="${j}"]`, para: destino(a), cor: corJ(x.k), tipo: 'pilha' }); });
    if (Q && Q.j) Q.j.forEach((p: any, k: number) => { for (const x of (p && p.perm) || []) {
      if (x.ao) l.push({ de: `[data-oid="${x.id}"]`, para: x.ao.j !== undefined ? `[data-j="${x.ao.j}"]` : `[data-oid="${x.ao.o}"]`, cor: corJ(k), tipo: 'ataque' });
      for (const bq of x.bq || []) l.push({ de: `[data-oid="${x.id}"]`, para: `[data-oid="${bq}"]`, cor: corJ(k), tipo: 'bloqueio' });
    } });
    return l; })();
  const PERG: Record<string, (q: any) => string> = {
    mulligan: (q) => `Fica com esta mão?${q.nm ? ` (${q.nm}º mulligan)` : ''}`,
    fundo: (q) => `Clique na carta que vai para o fundo do grimório (falta${q.falta > 1 ? 'm' : ''} ${q.falta}).`,
    terreno: () => 'Baixe um terreno.',
    lanca: (q) => (q.resp ? `Sua prioridade${q.passo ? ' · ' + (PASSO_NOME[q.passo] || q.passo) : ''}: responda ou passe.` : 'Lance uma carta ou passe.') + (q.reserva ? ` Reserva: ${q.reserva}.` : ''),
    ataque: () => 'Clique nas criaturas que atacam.',
    equipar: (q) => `Clique na criatura que vai receber ${q.x.n}.`,
    escolha: (q) => q.x.n,
    alvo: (q) => `${q.x.n}: ${q.x.dano} de dano — escolha o alvo.`,
    sacrificar: (q) => `${q.x.n} pede um sacrifício: clique no que vai sacrificar.`,
    bloqueio: (q) => `${q.x.de} ataca com ${q.x.n} (${q.x.p}/${q.x.t}). Quem bloqueia?`,
    descarte: (q) => q.exilar ? `Exile ${q.falta} carta${q.falta > 1 ? 's' : ''} da mão.` : `Descarte ${q.falta} carta${q.falta > 1 ? 's' : ''}.`,
    pagar: () => 'De onde sai a mana? Clique nas fontes para marcar ou desmarcar.',
  };
  const MJ: Record<string, string> = { energy: '⚡ energia', experience: 'experiência', rad: '☢ radiação', ticket: 'bilhete' };   // reporte t8F4 (16/12)
  const ZI: Record<string, string> = { exi: '⊘', gri: '▤', cem: '✝', mao: '' };
  const PASSO_NOME: Record<string, string> = { manutencao: 'manutenção', compra: 'compra', principal1: '1ª fase principal', inicioCombate: 'início do combate', atacantes: 'declarar atacantes', bloqueadores: 'declarar bloqueadores', dano: 'dano de combate', fimCombate: 'fim do combate', principal2: '2ª fase principal', final: 'etapa final', limpeza: 'limpeza' };
  // barra de fases (Felipe 03/12, como a da Arena): a fase do turno, não o tipo da pergunta
  const FASES = [['mao', 'Mão'], ['inicio', 'Início'], ['p1', 'Principal 1'], ['combate', 'Combate'], ['p2', 'Principal 2'], ['fim', 'Fim']];
  const FASE_DO_PASSO: Record<string, string> = { manutencao: 'inicio', compra: 'inicio', principal1: 'p1', inicioCombate: 'combate', atacantes: 'combate', bloqueadores: 'combate', dano: 'combate', fimCombate: 'combate', principal2: 'p2', final: 'fim', limpeza: 'fim' };
  const FASE_DO_LANCE: Record<string, string> = { turno: 'inicio', compra: 'inicio', terreno: 'p1', ataque: 'combate', bloqueio: 'combate', dano: 'combate' };
  // lugares na mesa: você é o s0 (embaixo, largo); os oponentes seguem no sentido horário em cima
  const lugarDe = (k: number) => 's' + ((k - eu + n) % n);
  const nomeDe = (k: number, i: number) => { const m = T.Ms[k][i]; return m ? (m.frente || m.nome) : '?'; };
  const quemDe = (k: number) => (k === eu ? 'Você' : S.nomes[k] || '');

  // o que dá para clicar nesta pergunta
  const okMao = new Set<number>(), okPi = new Set<number>(), alvoOk = !!q && q.tipo === 'ataque';
  if (q && ['terreno', 'lanca', 'descarte'].includes(q.tipo)) q.ops.forEach((x: any) => { if (typeof x.v === 'number' && x.v >= 0) okMao.add(x.v); });
  if (q && (q.tipo === 'ataque' || q.tipo === 'bloqueio' || q.tipo === 'equipar' || q.tipo === 'sacrificar')) q.ops.forEach((x: any) => { if (x.pi >= 0) okPi.add(x.pi); });
  // Felipe 16/12 (reporte 4DnbipzO, Dungeon Descent): permanente sua com habilidade para ativar acende e ativa com um clique
  // (antes só pelo botão 🗡 do painel, e o clique na carta só ampliava). Mais de uma habilidade: o painel mostra só as dela.
  const atvPor = new Map<number, string[]>();
  if (q && q.tipo === 'lanca') q.ops.forEach((x: any) => { if (x.oid !== undefined) atvPor.set(x.oid, [...(atvPor.get(x.oid) || []), x.v]); });
  let atvSo = $state<number | null>(null);
  const atkSel = new Set<number>(q && q.tipo === 'ataque' ? [...T.sel].map(j => q.ops[j].pi) : []);
  const P = Q ? Q.j : null, me = P ? P[eu] : null;
  // comandantes que dá para lançar agora: 'cmd' = o 1º, 'cmd1' = o parceiro/antecedente
  const cmdOk = new Set<string>(q && q.tipo === 'lanca' ? q.ops.filter((x: any) => typeof x.v === 'string' && /^cmd\d*$/.test(x.v)).map((x: any) => x.v) : []);
  const maoIs: number[] = q && q.mao ? q.mao.map((c: any) => c.v) : me ? me.mao : [];
  const lacs = new Set(q && q.tipo === 'lanca' ? q.ops.filter((x: any) => x.lac).map((x: any) => x.v) : []);
  const fase = (() => {
    if (q) { if (q.tipo === 'mulligan' || q.tipo === 'fundo') return 'mao'; if (q.tipo === 'ataque' || q.tipo === 'bloqueio') return 'combate'; if (q.tipo === 'descarte') return 'fim';
      return FASE_DO_PASSO[q.passo] || 'p1'; }
    return ev ? FASE_DO_LANCE[ev.tp] || faseAntes : faseAntes;
  })();
  const faseMuda = !!fase && fase !== faseAntes; faseAntes = fase;
  // letreiro atravessando a mesa uma vez por turno (no lance "turno" ou na sua 1ª decisão do turno)
  const ban = (() => { const k = ev && ev.tp === 'turno' ? ev.k : q && Q && Q.k === eu ? (q.da ?? eu) : -1;   // Felipe 10/12: no turno do oponente não é "Seu turno" if (k < 0 || !Q || !Q.t || (q && (q.tipo === 'mulligan' || q.tipo === 'fundo'))) return null;
    const chave = Q.t + ':' + k; if (chave === banFeito) return null; banFeito = chave;
    const nome = S.nomes[k] || (T.cmdNome && T.cmdNome[k]) || '';   // "Vez de ?" no bloqueio (10/12): sem nome, sem letreiro
    if (k !== eu && !nome) return null;
    return { t: k === eu ? 'Seu turno' : `Vez de ${nome}`, n: Q.t, eu: k === eu }; })();
  // cartas que chegaram na mão desde o quadro anterior (animação de compra)
  const maoAntes = T.prev && T.prev.j[eu] ? new Set<number>(T.prev.j[eu].mao) : null;
  // Felipe 04/12: clique esquerdo na carta da mão joga/conjura direto (sem menu); o direito amplia (direito())
  // escolha com cartas: janela grande em carrossel (marca e confirma, ou clique duplo)
  let escV = $state<any>(null), escSome = $state(alvosNaMesa(q, Q).length > 0), trilho = $state<HTMLElement | null>(null);
  const toque = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;   // celular: sem clique duplo nem botão direito
  // escolhendo alvo: seta da fonte até o alvo marcado na janela (aparece ao clicar em "Ver a mesa")
  const setaAlvo: Seta[] = $derived.by(() => {
    if (!q || q.tipo !== 'escolha' || !q.x || escV == null) return [];
    const de = q.x.fo !== undefined ? `[data-oid="${q.x.fo}"]` : q.x.fpl !== undefined ? `[data-pl="${q.x.fpl}"]` : q.x.fm !== undefined && q.x.fm >= 0 ? `.ja-mao [data-mi="${q.x.fm}"]` : null;
    const op = de && q.ops.find((o: any) => o.v === escV && o.ao);
    return op ? [{ de: de!, para: [`[data-am~="${escV}"]`, ...[destino(op.ao)].flat()], cor: corJ(q.x.k), tipo: 'pilha' }] : [];
  });
  const rola = (lado: number) => (ev: MouseEvent) => { ev.stopPropagation(); trilho?.scrollBy({ left: lado * trilho.clientWidth * .8, behavior: 'smooth' }); };
  const logV = (q ? q.log : []).filter((l: any) => regMostra(l.tp)).slice(-14);

  // placar do jogador: terrenos livres/total, criaturas e poder em mesa
  const placarDe = (p: any) => { const cri = p.perm.filter((x: any) => x.p != null); return { cri: cri.length, pod: cri.reduce((s: number, x: any) => s + (x.p || 0), 0), liv: p.tl.filter((l: any) => !l.tap).length }; };
  // terrenos viram fichas: "Mountain ×3"; os virados num grupo à parte, girados (Felipe 04/12: "não estão aparecendo tapadas")
  function gruposTerra(p: any, M: any[]) {
    const g = new Map<string, { n: string; q: number; tap: number; ids: number[] }>();
    p.tl.forEach((l: any) => { const n = l.i != null && M[l.i] ? (M[l.i].frente || M[l.i].nome) : 'Terreno', k = n + (l.tap ? '|v' : '');
      const x = g.get(k) || { n, q: 0, tap: 0, ids: [] as number[] }; x.q++; if (l.tap) x.tap++; if (l.id !== undefined) x.ids.push(l.id); g.set(k, x); });
    return [...g.values()].sort((a, b) => a.n.localeCompare(b.n) || a.tap - b.tap);
  }
  // carta que saiu do campo desde o quadro anterior (morreu, foi exilada, voltou à mão): fica um instante no lugar
  // onde estava e se desfaz (a tela é refeita a cada lance; sem isto ela sumia de repente). Sem data-oid: setas não a acham.
  function comSaidas(atual: any[], pp: any, p: any, daFila: (x: any) => boolean, base: string) {
    if (!pp || !pp.perm) return atual;
    // continua no campo: na fileira, preso a uma criatura (equipamento/aura aparecem junto dela) ou virou terreno
    const ficou = new Set<number>();
    for (const x of p.perm) { if (x.id !== undefined) ficou.add(x.id); for (const y of x.an || []) if (y.id !== undefined) ficou.add(y.id); }
    for (const l of p.tl || []) if (l.id !== undefined) ficou.add(l.id);
    const ant = pp.perm.filter(daFila), lista = [...atual];
    const exilio = (p.ex ?? 0) > (pp.ex ?? 0) && !(p.gy > pp.gy);
    ant.forEach((x: any, i: number) => {
      if (x.id === undefined || ficou.has(x.id)) return;
      // entra logo depois da vizinha anterior que ficou (ou no começo)
      let pos = 0;
      for (let j = i - 1; j >= 0; j--) { const v = lista.findIndex(c => c.o.id !== undefined && c.o.id === ant[j].id); if (v >= 0) { pos = v + 1; break; } }
      lista.splice(pos, 0, { n: x.n, sai: true, o: { tok: x.tok && !(x.i >= 0), p: x.p, t: x.t, cls: [base, 'sai', exilio ? 'exi' : ''].join(' ') } });
    });
    return lista;
  }
  function lugar(p: any, k: number) {
    const M = T.Ms[k], ehEu = k === eu, cmd = T.cmdNome[k], ci = cmd ? imgDe(cmd) : null;
    const pp = T.prev ? T.prev.j[k] : null, d = pp ? p.vida - pp.vida : 0;
    const vez = ev ? ev.k === k : !!Q && Q.k === k, alvo = (!!ev && ev.a === k && ev.k !== k) || (!ehEu && alvoOk && T.alvo === k);
    const escolhe = !ehEu && alvoOk && q.alvos.some((a: any) => a.v === k);
    // novo = passou do que havia na sua última decisão; entra = passou do quadro anterior (animação de entrada)
    const a = T.antes && T.antes[k], vist: Record<string, number> = {};
    const novo = new Set(a ? p.perm.filter((x: any) => { vist[x.n] = (vist[x.n] || 0) + 1; return vist[x.n] > (a[x.n] || 0); }).map((x: any) => x.pi) : []);
    const ant = pp ? contaPerm({ j: [pp] })![0] : null, vis: Record<string, number> = {};
    const entrou = (x: any) => { if (!ant) return false; vis[x.n] = (vis[x.n] || 0) + 1; return vis[x.n] > (ant[x.n] || 0); };
    // virou/desvirou desde o quadro anterior (pelo id do motor): anima o giro, que antes aparecia pronto
    const atkAntes = new Set<number>(pp && pp.perm ? pp.perm.filter((y: any) => y.atk && y.id !== undefined).map((y: any) => y.id) : []);   // reporte kanQQELi: só pisca quando começa a atacar
    const tapAntes = new Map<number, number>(pp && pp.perm ? pp.perm.filter((y: any) => y.id !== undefined).map((y: any) => [y.id, y.tap]) : []);
    const giro = (x: any) => x.id === undefined || !tapAntes.has(x.id) || tapAntes.get(x.id) === x.tap ? '' : x.tap ? 'vira' : 'desvira';
    const cls = (x: any, base: string) => [base, novo.has(x.pi) ? 'novo' : '', entrou(x) ? 'entra' : '', giro(x)].join(' ');
    const ehCri = (x: any) => x.p != null || x.veic;
    const cri = comSaidas(p.perm.filter(ehCri).map((x: any) => { const ok = ehEu && okPi.has(x.pi), sel = ehEu && atkSel.has(x.pi), atv = ehEu && !ok && atvPor.has(x.id);
      return { n: x.n, o: { tap: x.tap, atk: x.atk || sel, cmd: x.c, tok: x.tok && !(x.i >= 0), p: x.p, t: x.t, ok: ok || atv, sel, h: ok ? 'p' + x.pi : atv ? 'a' + x.id : null, cls: cls(x, 'pq') + (x.atk && !atkAntes.has(x.id) ? ' atkNovo' : ''), id: x.id, an: x.an, tam: 'pq' } }; }), pp, p, ehCri, 'pq');
    const out = comSaidas(p.perm.filter((x: any) => !ehCri(x)).map((x: any) => ({ n: x.n, o: { tap: x.tap, tok: x.tok, ok: ehEu && atvPor.has(x.id), h: ehEu && atvPor.has(x.id) ? 'a' + x.id : null, cls: cls(x, 'mini'), id: x.id, an: x.an, tam: 'mini' } })), pp, p, (x: any) => !ehCri(x), 'mini');
    const antesT = pp ? new Map(gruposTerra(pp, M).map(x => [x.n, x.q])) : null;
    const terras = gruposTerra(p, M).map(x => ({ ...x, im: imgDe(x.n), nv: !!antesT && x.q > (antesT.get(x.n) || 0), atv: ehEu ? x.ids.find((id: number) => atvPor.has(id)) : undefined }));
    const cima = !ehEu;   // Felipe 03/12 (Arena): você embaixo, largo; todos os oponentes em cima
    const gyTop = p.gyL && p.gyL.length ? (M[p.gyL[p.gyL.length - 1]] || {}) : null, gyN = gyTop ? (gyTop.frente || gyTop.nome) : null, gyIm = gyN ? imgDe(gyN) : null;
    const topo = p.topo != null && p.topo >= 0 && M[p.topo] ? (M[p.topo].frente || M[p.topo].nome) : null;
    // zona de comando: um ícone por comandante (parceiro/antecedente = 2); apagado quando ele não está lá
    const czs = p.cz ? p.cz.map((c: any) => { const nm = c.i >= 0 && M[c.i] ? (M[c.i].frente || M[c.i].nome) : cmd; return { n: nm, im: nm ? imgDe(nm) : null, z: c.z }; }) : cmd ? [{ n: cmd, im: ci, z: p.zona ? 1 : 0 }] : [];
    // carta chegando ao cemitério/exílio: a zona pisca (a carta some do campo e o olho acha para onde foi)
    const sobeCem = !!pp && p.gy > pp.gy, sobeExi = !!pp && (p.ex ?? 0) > (pp.ex ?? 0);
    return { ehEu, cmd, ci, czs, d, vez, alvo, escolhe, cri, out, terras, cima, fundo: fundoDe(k), gyIm, topo, cmdD: Math.max(0, ...p.cmdD), pl: placarDe(p), sobeCem, sobeExi };
  }
  // resumo: os lances desde a sua última decisão, por jogador
  const R0 = (T.resumo || []).filter((e: any) => e.tp !== 'turno'), RV = R0.filter((e: any) => regMostra(e.tp));
  const porJ = (() => { const m = new Map<number, any[]>(); RV.forEach((e: any) => { if (!m.has(e.k)) m.set(e.k, []); m.get(e.k)!.push(e); }); return [...m]; })();
  // o lance do centro
  const nomeEv = ev && ev.c >= 0 && T.Ms[ev.k] && T.Ms[ev.k][ev.c] ? (T.Ms[ev.k][ev.c].frente || T.Ms[ev.k][ev.c].nome) : null;
  const imEv = nomeEv ? imgDe(nomeEv) : null;
  const pausado = !!ev && paraAqui(ev) && jVel() !== 'clique';
  const atkIm = q && q.tipo === 'bloqueio' ? imgDe(q.x.n) : null;
  const alvoNome = q && q.tipo === 'ataque' ? ((q.alvos.find((a: any) => a.v === T.alvo) || q.alvos[0] || {}).n || '') : '';
  const dev = /[?&]dev=1/.test(location.search);
  // Felipe 03/12: escolha que envolve carta mostra a carta (variante = nome e arte do deck de quem é dona dela)
  const cartaOp = (x: any) => { const c = x.c; if (!c) return null; const m = c.i >= 0 && T.Ms[c.k] ? T.Ms[c.k][c.i] : null, nome = m ? (m.frente || m.nome) : c.n;
    return { nome, im: c.tok ? null : imgDe(nome), tok: !!c.tok }; };
  const comCarta = !!q && (q.tipo === 'escolha' || q.tipo === 'alvo') && q.ops.some((x: any) => x.c);
  const alvoMesa = comCarta && alvosNaMesa(q, Q).length > 0;
  // cópias iguais (Forest, Forest…) viram uma carta só com ×N (qualquer uma serve); embaixo vai o nome, sem o "buscar: "
  const grade = (() => { if (!comCarta) return [];
    const g = new Map<string, { x: any; C: any; rot: string; q: number }>();
    for (const x of q.ops.filter((o: any) => o.c)) { const C = cartaOp(x)!, curto = String(x.n).replace(/^[^\s:]+: /, ''), rot = curto === C.nome ? C.nome : x.n, k = C.nome + '|' + rot;
      const j = g.get(k); if (j) j.q++; else g.set(k, { x, C, rot, q: 1 }); }
    return [...g.values()]; })();
  // Felipe 03/12 (reporte C5apEoo2Iic0mEQ4ZXLV): pagamento à mão. As fontes vêm já marcadas como o motor pagaria;
  // fontes iguais de uma cor só (Pântano ×3) viram uma carta com "marcadas/total"; a de várias cores mostra uma
  // pílula por cor. Pagar só acende quando o marcado + a reserva pagam (a mesma conta do motor).
  const pag = q && q.tipo === 'pagar' ? contaPagamento(q, T.sel) : null;
  const pgCarta = q && q.tipo === 'pagar' && q.carta ? cartaOp({ c: q.carta }) : null;
  const pgGrupos = (() => { if (!q || q.tipo !== 'pagar') return [];
    const g = new Map<string, any[]>();
    for (const f of q.fontes) { const k = f.pacs.length === 1 ? `${f.n}|${f.pacs[0].v.split(':')[1]}|${f.pacs[0].txt}|${f.sac ? 1 : 0}` : 'u' + f.id; const x = g.get(k); if (x) x.push(f); else g.set(k, [f]); }
    return [...g.values()].map(fs => ({ fs, f0: fs[0], C: cartaOp({ c: fs[0].c }), marc: fs.filter((f: any) => f.pacs.some((p: any) => T.sel.has(p.v))).length })); })();
  function marcaPag(G: any, ev: MouseEvent, menos = false) {
    ev.stopPropagation(); if (menos) ev.preventDefault(); if (trava) return;
    if (G.fs.length === 1) { const f = G.f0, on = f.pacs.some((p: any) => T.sel.has(p.v)); acao({ tipo: 'selPag', k: on || menos ? { tira: f.pacs.map((p: any) => p.v) } : { poe: [f.pacs[0].v] } }); return; }
    const marcadas = G.fs.filter((f: any) => T.sel.has(f.pacs[0].v)), livre = G.fs.find((f: any) => !T.sel.has(f.pacs[0].v));
    if (menos) { if (marcadas.length) acao({ tipo: 'selPag', k: { tira: [marcadas[marcadas.length - 1].pacs[0].v] } }); return; }   // botão direito: uma a menos
    acao({ tipo: 'selPag', k: livre ? { poe: [livre.pacs[0].v] } : { tira: G.fs.map((f: any) => f.pacs[0].v) } });   // uma a mais; todas marcadas → desmarca todas
  }
  function corPag(f: any, v: string, ev: MouseEvent) { ev.stopPropagation(); if (trava) return; acao({ tipo: 'selPag', k: { tira: f.pacs.map((p: any) => p.v), poe: T.sel.has(v) ? [] : [v] } }); }
  const pagaCom = (k: string) => (ev: MouseEvent) => { ev.stopPropagation(); acao({ tipo: 'pagar', k }); };
  const limpaPag = (ev: MouseEvent) => { ev.stopPropagation(); acao({ tipo: 'selPag', k: { tira: [...T.sel] } }); };

  // Felipe 10/12: cemitério e exílio abrem numa janela com as cartas (o mais recente primeiro); a pilha aparece inteira no centro
  let ver = $state<{ t: string; cs: { n: string; im: string[] | null }[] } | null>(null);
  function abreZona(v: string) {
    const [cl, ks] = v.split(':'), k = +ks; if (!P || !P[k]) return;
    const p = P[k], M = T.Ms[k], ids: number[] = (cl === 'cem' ? p.gyL : p.exL) || [];
    const cs = ids.slice().reverse().map((i: number) => { const n = i === -2 ? 'Virada para baixo' : i >= 0 && M[i] ? (M[i].frente || M[i].nome) : 'Ficha'; return { n, im: i >= 0 ? imgDe(n) : null }; });
    const zn = cl === 'cem' ? 'cemitério' : 'exílio';
    ver = { t: `${k === eu ? 'Seu ' + zn : zn[0].toUpperCase() + zn.slice(1) + ' de ' + (S.nomes[k] || '?')} (${cl === 'cem' ? p.gy : p.ex ?? 0})`, cs };
  }
  const TIPO_PL: Record<string, string> = { magica: 'mágica', habilidade: 'habilidade', gatilho: 'gatilho' };
  const recentes = RV.filter((x: any) => x.k !== eu).slice(-4);   // o que os oponentes fizeram desde a sua última decisão

  // Felipe 10/12: a Mesa nunca passa sozinha (o relógio de 5 s de 03/12 saiu: a pausa entregava se você tinha resposta)

  // cliques: os mesmos de antes (data-b = botão, data-h = carta que responde, data-alvo = lugar do oponente, data-zoom = ampliar)
  function clique(e: MouseEvent) {
    if (engole) { engole = false; e.stopPropagation(); return; }   // segurou para ampliar: o clique que vem junto não conta
    const t = e.target as HTMLElement;
    const fb = t.closest<HTMLElement>('[data-fundo]'); if (fb) { e.stopPropagation(); acao({ tipo: 'fundo', k: +fb.dataset.fundo! }); return; }
    const zn = t.closest<HTMLElement>('[data-zona]'); if (zn) { e.stopPropagation(); abreZona(zn.dataset.zona!); return; }
    const b = t.closest<HTMLElement>('[data-b]'), h = t.closest<HTMLElement>('[data-h]'), al = t.closest<HTMLElement>('[data-alvo]');
    if (b) {
      const v = b.dataset.b!;
      // Desistir pede um 2º clique (antes um clique só jogava a partida fora; jogando com amigos, um engano custa a mesa)
      if (v === 'sai' && !desistindo) { desistindo = true; setTimeout(() => { desistindo = false; }, 4000); return; }
      if (['prox', 'pula', 'desf', 'sai', 'motor', 'passaTurno', 'passaNovo', 'paraPasse'].includes(v)) { acao({ tipo: v }); return; }
      if (!q) return;
      if (v === 'todos' || v === 'atk' || v === 'nao') { acao({ tipo: v }); return; }
      if (['eq', 'mn', 'me'].includes(v.slice(0, 2))) { resp(v); return; }
      resp(+v); return;
    }
    if (!q) { const im = amplia && t.closest<HTMLElement>('[data-zoom]'); if (im) zoomCarta(im.dataset.zoom!, (im as HTMLImageElement).alt || im.dataset.n); return; }
    if (h) {
      const v = h.dataset.h!;
      if (/^cmd\d*$/.test(v)) { resp(v); return; }
      if (v[0] === 'a') { const l = atvPor.get(+v.slice(1)) || []; if (l.length === 1) { resp(l[0]); return; } if (l.length) { atvSo = +v.slice(1); return; } }
      if (v[0] === 'm') { resp(+v.slice(1)); return; }
      if (v[0] === 'p') { const pi = +v.slice(1), j = q.ops.findIndex((x: any) => x.pi === pi);
        if (q.tipo === 'bloqueio' || q.tipo === 'equipar' || q.tipo === 'sacrificar') { resp(q.ops[j].v); return; }
        acao({ tipo: 'selAtk', k: j }); return; }
    }
    if (al && q.tipo === 'ataque' && q.alvos.some((a: any) => a.v === +al.dataset.alvo!)) { acao({ tipo: 'alvo', k: +al.dataset.alvo! }); return; }
    const im = amplia && t.closest<HTMLElement>('[data-zoom]'); if (im) zoomCarta(im.dataset.zoom!, (im as HTMLImageElement).alt || im.dataset.n);
  }
  function direito(e: MouseEvent) {
    const t = e.target as HTMLElement;
    const fb = t.closest<HTMLElement>('[data-fundo]'); if (fb) { e.preventDefault(); acao({ tipo: 'tiraFundo', k: +fb.dataset.fundo! }); return; }
    const im = t.closest<HTMLElement>('[data-zoom]'); if (!im) return; e.preventDefault(); zoomCarta(im.dataset.zoom!, (im as HTMLImageElement).alt || im.dataset.n);
  }
</script>

<!-- carta da mesa jogável: botão próprio (data-h = o que o clique faz); botão direito ou a lupa ampliam -->
{#snippet jc(nome: string, o: any)}{@const im = o.tok ? null : imgDe(nome)}<button class={['jc', o.tap ? 'tap' : '', o.atk ? 'atk' : '', o.cmd ? 'cmd' : '', o.ok ? 'ok' : '', o.sel ? 'sel' : '', o.cls || ''].join(' ')} data-h={o.h != null ? String(o.h) : undefined} data-oid={o.id} title="{nome}{o.ok ? ' — clique para escolher' : ''}" disabled={trava}>{#if im}<img src={im[0]} alt={nome} data-zoom={im[1]}>{:else}<span class="mtok"><b>{nome}</b>{#if o.tok}<i>ficha</i>{/if}</span>{/if}{#if o.p != null}<span class="mpt">{o.p}/{o.t}</span>{/if}{#if o.q > 1}<em class="jq">×{o.q}</em>{/if}{#if o.lac}<em class="jlac" title="O motor ainda ignora parte do texto desta carta: ela pode gastar a mana sem fazer tudo">⚠</em>{/if}</button>{/snippet}
<!-- Felipe 14/12: Aura/Equipamento presos aparecem por baixo da carta em que estão (antes sumiam da tela); passar o mouse levanta, clique amplia -->
{#snippet jcCom(nome: string, o: any)}{#if o.an && o.an.length}<span class="jc-pilha" style="--na:{o.an.length}">{#each o.an as a, j}{@const n0 = a.n.replace(/ \(cópia\)$/, '')}{@const ia = a.i >= 0 ? imgDe(n0) : null}<span class="jc an {o.tam || ''}" style="--j:{j}" data-oid={a.id} data-n={n0} title="{a.n} — em {nome}{a.de !== undefined ? ' (de outro jogador)' : ''}">{#if ia}<img src={ia[0]} alt={a.n} data-zoom={ia[1]}>{:else}<span class="mtok"><b>{a.n}</b></span>{/if}</span>{/each}{@render jc(nome, o)}</span>{:else}{@render jc(nome, o)}{/if}{/snippet}
<!-- carta saindo do campo: só a imagem se desfazendo, sem clique -->
{#snippet jcSai(nome: string, o: any)}{@const im = o.tok ? null : imgDe(nome)}<span class="jc {o.cls}" aria-hidden="true">{#if im}<img src={im[0]} alt="">{:else}<span class="mtok"><b>{nome}</b>{#if o.tok}<i>ficha</i>{/if}</span>{/if}</span>{/snippet}
{#snippet zona(cl: string, rot: string, n: any, st: string, extra?: import('svelte').Snippet, dz?: string)}<span class="ja-z {cl} {dz ? 'abre' : ''}" style={st} title="{rot}: {n}{dz ? ' — clique para ver as cartas' : ''}" data-zona={dz} role={dz ? 'button' : undefined}><i class={cl === 'mao' ? 'ic-mao' : ''}>{ZI[cl] || ''}</i><b>{n}</b>{@render extra?.()}</span>{/snippet}

{#snippet jaLugar(p: any, k: number)}{@const L = lugar(p, k)}
<div class="ja-lug {lugarDe(k)} {L.cima ? 'cima' : 'baixo'} {L.fundo ? 'comfundo' : ''} {L.ehEu ? 'eu' : ''} {L.vez ? 'vez' : ''} {L.alvo ? 'alvo' : ''} {L.escolhe ? 'escolhe' : ''} {p.vivo ? '' : 'morto'}" data-j={k} data-alvo={L.ehEu ? undefined : k} style={L.fundo ? `--fundo:url('${L.fundo}')` : undefined}>
  <!-- Felipe 03/12 (mistura com a Arena): uma barra por jogador (selo de vida, nome, contadores redondos) e o campo largo -->
  <div class="ja-bar">
    <span class="ja-selo {L.ehEu ? 'eu' : ''} {L.d < 0 ? 'dor' : L.d > 0 ? 'cura' : ''}" title="Vida de {L.ehEu ? 'você' : S.nomes[k]}"><i>{(L.ehEu ? 'Você' : S.nomes[k] || '?').slice(0, 1).toUpperCase()}</i><b class="ja-vida">{p.vida}</b>{#if L.d}<i class="ja-flut {L.d < 0 ? 'neg' : 'pos'}">{L.d > 0 ? '+' : ''}{L.d}</i>{/if}</span>
    <span class="ja-nm"><b>{L.ehEu ? 'Você' : S.nomes[k]}</b>{#if L.cmd && (L.ehEu || L.cmd !== S.nomes[k] || L.czs.length > 1)}<small>{L.czs.length > 1 ? L.czs.map((c: any) => c.n).join(' + ') : L.cmd}</small>{/if}{#if L.cmdD}<small class="mau" title="Maior dano de um comandante">cmd {L.cmdD}/21</small>{/if}{#if p.ven}<small class="mau" title="Marcadores de veneno: com 10 o jogador perde">☠ {p.ven}/10</small>{/if}{#each Object.entries(p.mj || {}) as [t, v]}<small title="Marcadores de {MJ[t] || t} do jogador">{MJ[t] || t} {v}</small>{/each}</span>
    <span class="ja-cz {L.czs.length > 1 ? 'dois' : ''}" title="Zona de comando{p.tax ? ` (imposto +${p.tax})` : ''}">{#each L.czs as c, j}{@const v = j ? 'cmd' + j : 'cmd'}{@const ok = L.ehEu && cmdOk.has(v)}{#if L.ehEu}<button class="ja-av {ok ? 'ok' : ''} {c.z ? '' : 'fora'}" data-h={ok ? v : undefined} data-zoom={c.im ? c.im[1] : undefined} style={c.im ? `background-image:url('${c.im[2]}')` : ''} title="{c.n}{ok ? ' — clique para lançar da zona de comando' : c.z ? '' : ' — fora da zona de comando'}" disabled={trava}></button>{:else}<span class="ja-av {c.z ? '' : 'fora'}" data-zoom={c.im ? c.im[1] : undefined} style={c.im ? `background-image:url('${c.im[2]}')` : ''} title="{c.n}{c.z ? '' : ' — fora da zona de comando'}"></span>{/if}{/each}{#if p.tax}<small>+{p.tax}</small>{/if}</span>{#if p.emb}<span class="ja-emb">{#each p.emb as m}{@const ok = L.ehEu && m.id !== undefined && atvPor.has(m.id)}{#if ok}<button class="ja-embl ok" data-h={'a' + m.id} title="{m.n} — clique para ativar" disabled={trava}>✦</button>{:else}<span class="ja-embl" title={m.n}>✦</span>{/if}{/each}</span>{/if}
    <span class="ja-pl"><span title="Terrenos: {L.pl.liv} livres de {p.terr}">◆ <b>{L.pl.liv}</b><i>/{p.terr}</i></span><span title="{L.pl.cri} criatura{L.pl.cri === 1 ? '' : 's'}, poder somado {L.pl.pod}">⚔ <b>{L.pl.cri}</b><i>·{L.pl.pod}</i></span></span>
    <span class="ja-zonas">
      {@render zona('cem', 'Cemitério', p.gy, (L.gyIm ? `background-image:linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5)),url('${L.gyIm[2] || L.gyIm[0]}');` : '') + (L.sobeCem ? 'animation:jaZona .5s ease-out' : ''), undefined, 'cem:' + k)}
      {@render zona('exi', 'Exílio', p.ex ?? 0, L.sobeExi ? 'animation:jaZona .5s ease-out' : '', undefined, 'exi:' + k)}
      {#snippet topo()}{#if L.topo}<small class="ja-topo-c" title="Você pode olhar a carta do topo do seu grimório a qualquer momento">topo: {L.topo}</small>{/if}{/snippet}
      {@render zona('gri', 'Grimório', p.lib, '', topo)}
      {@render zona('mao', 'Mão', p.mao.length, '')}
    </span>
    <button class="ja-fb" data-fundo={k} title="Escolher a imagem de fundo deste lugar{L.fundo ? ' (clique direito: tirar)' : ''}" disabled={trava}>◩</button>
  </div>
  <div class="ja-campo"><div class="ja-row cri">{#each L.cri as c}{#if c.sai}{@render jcSai(c.n, c.o)}{:else}{@render jcCom(c.n, c.o)}{/if}{/each}</div>{#if !L.cri.some((c: any) => !c.sai)}<span class="ja-vz">{L.out.length || L.terras.length ? 'Sem criaturas.' : 'Campo vazio.'}</span>{/if}</div>
  <!-- desenho do Felipe (01/12): criaturas no espaço grande, sagas/artefatos/encantamentos ao lado, terrenos numa faixa larga -->
  <div class="ja-outros" title="Sagas, artefatos, encantamentos e outras permanentes">{#each L.out as c}{#if c.sai}{@render jcSai(c.n, c.o)}{:else}{@render jcCom(c.n, c.o)}{/if}{/each}</div>
  <div class="ja-terras">{#each L.terras as x}<span class="ja-tc {x.tap === x.q ? 'tap' : ''} {x.nv ? 'entra' : ''} {x.atv !== undefined ? 'ok' : ''}" data-zoom={x.im ? x.im[1] : undefined} data-n={x.n} data-h={x.atv !== undefined ? 'a' + x.atv : undefined} title="{x.n}: {x.q} {x.tap ? 'virado' : 'livre'}{x.q === 1 ? '' : 's'}{x.atv !== undefined ? ' — clique para ativar a habilidade' : ''}">{#if x.im}<img src={x.im[0]} alt={x.n}>{:else}<b class="tn">{x.n}</b>{/if}{#if x.q > 1}<em class="tq">×{x.q}</em>{/if}</span>{/each}</div>
  {#if !p.vivo}<div class="s-x">fora</div>{/if}
</div>{/snippet}

<svelte:window onkeydown={tecla} onpointerdown={() => { noTab = false; }} />
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<section bind:this={raizEl} class="ja n{n} {TC.on ? 'cheia' : ''} {TC.on && TC.reg ? 'comreg' : ''}" onclick={clique} oncontextmenu={direito} onpointerdown={apertou} onpointerup={soltou} onpointercancel={soltou} onpointerleave={soltou} onpointermove={mexeu}>
  {#if ban}<div class="ja-letreiro {ban.eu ? 'eu' : ''}" aria-hidden="true"><b>{ban.t}</b><small>Turno {ban.n}</small></div>{/if}
  <div class="ja-topo"><div class="ja-fases">{#each FASES as [t, r]}<span class={fase === t ? (faseMuda ? 'on muda' : 'on') : ''}>{r}</span>{/each}</div>
    <span class="ja-tb"><Reportar compacto />{#if S.salva}<button class="btn small" data-descarta onclick={(e) => { e.stopPropagation(); acao({ tipo: 'descartaSalva' }); }} title="Esta partida voltou de onde parou depois de recarregar a página. Descartar apaga a partida salva">Descartar partida salva</button>{/if}{#if q && q.tipo === 'lanca'}<Ajuste {T} />{/if}{#if q}<button class="btn small {TC.reg ? 'primary' : ''}" onclick={(e) => { e.stopPropagation(); TC.reg = !TC.reg; }} title="Mostrar o que aconteceu desde a sua última decisão">☰ Registro</button>{/if}<button class="btn small" aria-pressed={mudo} onclick={(e) => { e.stopPropagation(); mudo = trocarMudo(); }} title={mudo ? 'Ligar os sons da Mesa' : 'Desligar os sons da Mesa (fica salvo neste navegador)'}>{mudo ? '🔇 Sem som' : '🔊 Som'}</button><button class="btn small" aria-pressed={!amplia} onclick={(e) => { e.stopPropagation(); trocaAmplia(); }} title={amplia ? 'Hoje o clique esquerdo amplia a carta. Clique para desligar (ampliar fica no botão direito ou segurando a carta; fica salvo neste navegador)' : 'O clique esquerdo não amplia: use o botão direito ou segure a carta. Clique para voltar a ampliar no clique'}>{amplia ? '🔍 Clique amplia' : '🔍 Clique não amplia'}</button>{#if TC.on}<button class="btn small" onclick={(e) => { e.stopPropagation(); sai(); }} title="Volta a mesa para dentro da página">✕ Sair da tela cheia</button>{:else}<button class="btn small" onclick={(e) => { e.stopPropagation(); entra(); }} title="A mesa ocupa a tela toda e fica parada">⛶ Tela cheia</button>{/if}</span></div>
  <div class="ja-mesa" bind:this={mesaEl}><Setas mesa={mesaEl} setas={setaAlvo.length ? [...setas, ...setaAlvo] : setas} />{#if P}{#each P as p, k}{@render jaLugar(p, k)}{/each}{/if}<div class="ja-centro">
    <Masmorra {P} nomes={S.nomes} {eu} {q} {ev} trava={trava} escolhe={(v: any) => resp(v)} />
    {#if q}
      <div class="ja-meio perg"><span class="c-k">{q.da != null && q.da !== eu ? `Turno ${q.t} de ${S.nomes[q.da] || '?'} · sua prioridade` : `Sua vez · turno ${q.t}`}</span>{#if q.tipo === 'lanca'}<span class="ja-mana" title="Mana disponível">⚡ {q.mana}</span>{/if}
        {#if atkIm}<img class="ja-evim" src={atkIm[1] || atkIm[0]} alt={q.x.n} data-zoom={atkIm[1]}>{/if}<p><b>{PERG[q.tipo] ? PERG[q.tipo](q) : q.tipo}</b></p><PreviaCombate {q} {escV} marca />
        {#if T.aviso}<p class="ja-aviso" role="status">⚡ {T.aviso}</p>{/if}{#if T.passa}<p class="vpausou">⏩ {passaTxt} <button class="btn small" data-b="paraPasse">⏸ Parar de passar</button></p>{/if}
        {#if q.pl && q.pl.length}<div class="ja-pilha"><span class="c-k">Na pilha ({q.pl.length}) · resolve de cima para baixo</span><ol>{#each q.pl as x, j}{@const im = x.oc ? null : imgDe(x.n)}<li class={j ? '' : 'topo'} data-pl={j}>{#if im}<img src={im[0]} alt={x.n} data-zoom={im[1]} title="Ampliar {x.n}">{/if}<span><b>{x.n}</b><small>{TIPO_PL[x.tp] || x.tp} de {quemDe(x.k)}{x.al ? ' → ' + x.al.join(', ') : ''}{j ? '' : ' · resolve primeiro'}</small>{#if x.fz}<em class="ja-fz">{x.fz[0].toUpperCase() + x.fz.slice(1)}.</em>{/if}</span></li>{/each}</ol></div>
        {:else if q.tipo === 'lanca' && recentes.length}<div class="ja-pilha"><span class="c-k">Acabou de acontecer</span><ul>{#each recentes as x}<li><span class="vt {x.tp}">{TP[x.tp] || '•'}</span><span>{x.txt}</span></li>{/each}</ul></div>{/if}
        <div class="j-ops">
          {#if q.tipo === 'mulligan'}<button class="btn primary" data-b="0" disabled={trava}>Ficar com a mão</button><button class="btn" data-b="1" disabled={trava}>Mulligan</button>{/if}
          {#if q.tipo === 'terreno'}<button class="btn" data-b="-1" disabled={trava}>Não baixar terreno</button>{/if}
          {#if q.tipo === 'lanca'}{@const mn = q.ops.filter((x: any) => typeof x.v === 'string' && x.v.slice(0, 2) === 'mn')}{@const me = q.ops.filter((x: any) => typeof x.v === 'string' && x.v.slice(0, 2) === 'me')}{#each q.ops.filter((x: any) => typeof x.v === 'string' && x.v.slice(0, 2) === 'eq' && (atvSo == null || x.oid === atvSo)) as x}<button class="btn small" data-b={x.v} disabled={trava}>🗡 {x.n}</button>{/each}{#if atvSo != null}<button class="btn small" onclick={(ev) => { ev.stopPropagation(); atvSo = null; }} title="Mostrar as habilidades de todas as cartas">✕ todas</button>{/if}{#each me as x}<button class="btn small" data-b={x.v} title="Mana com custo ou escolha: não entra no pagamento automático" disabled={trava}>⚡ {x.n}</button>{/each}{#if mn.length}<details class="ja-mais"><summary class="c-k" title="Não precisa: ao clicar numa carta, você escolhe as fontes na hora de pagar">mais ▾</summary><div class="ja-alvos"><span class="c-k">Gerar mana à mão (fica na reserva até o fim da etapa):</span>{#each mn as x}<button class="btn small" data-b={x.v} title="Vira a carta e põe a mana na sua reserva" disabled={trava}>⚡ {x.n}</button>{/each}</div></details>{/if}<button class="btn primary" data-b="-1" disabled={trava} title={q.pilha ? 'O que está na pilha resolve (de cima para baixo)' : undefined}>{q.pilha ? 'Deixar resolver ▶' : 'Passar ▶'}</button><button class="btn small" data-b="passaTurno" disabled={trava} title="Passa a prioridade sozinho (deixa resolver o que vier) até começar o seu próximo turno. Bloqueio, alvos e pagamentos continuam perguntando.">⏩ Passar até o meu turno</button><button class="btn small" data-b="passaNovo" disabled={trava} title="Passa a prioridade sozinho até algo novo: mágica ou gatilho de oponente entrando na pilha, um oponente atacando você, ou o seu turno. Bloqueio, alvos e pagamentos continuam perguntando.">⏭ Passar até algo novo acontecer</button>{/if}
          {#if q.tipo === 'equipar' || q.tipo === 'sacrificar'}<button class="btn" data-b="-1" disabled={trava}>Cancelar</button>{/if}
          {#if q.tipo === 'ataque'}<div class="ja-alvos"><span class="c-k">Atacar quem?</span>{#each q.alvos as a}<button class="btn small {a.v === T.alvo ? 'primary' : ''}" data-alvo={a.v} disabled={trava}>{a.n} ♥{a.vida}</button>{/each}</div><button class="btn small" data-b="todos" disabled={trava}>Todas as criaturas</button><button class="btn primary" data-b="atk" disabled={trava || !T.sel.size}>⚔ Atacar {alvoNome} com {T.sel.size}</button><button class="btn" data-b="nao" disabled={trava}>Não atacar</button>{/if}
          {#if q.tipo === 'pagar' && pag}
            <div class="pg-cab">{#if pgCarta && pgCarta.im}<img class="pg-carta" src={pgCarta.im[0]} alt={pgCarta.nome} data-zoom={pgCarta.im[1]}>{/if}<div class="pg-info"><b>{q.x.n}</b><span class="pg-custo" title="Custo a pagar">{@html manaHTML(q.custo)}</span>{#if somaM(q.reserva || {})}<small title="Mana que já está na sua reserva entra primeiro">reserva: {@html manaHTML(fmtM(q.reserva))}</small>{/if}<span class="pg-st {pag.paga ? 'ok' : 'mau'}">{pag.paga ? '✓ ' : ''}{@html manaHTML(pag.txt)}</span></div></div>
            <div class="j-grade pg">{#each pgGrupos as G}<div class="pg-f {G.marc ? 'on' : ''}"><button class="jgo pg" onclick={(ev) => marcaPag(G, ev)} oncontextmenu={(ev) => marcaPag(G, ev, true)} title="{G.f0.n}{G.fs.length > 1 ? ` (${G.fs.length} livres): clique marca mais uma, botão direito desmarca uma` : ': clique para marcar ou desmarcar'}" disabled={trava}>{#if G.C && G.C.im}<img src={G.C.im[0]} alt={G.C.nome}>{:else}<span class="mtok"><b>{G.f0.n}</b></span>{/if}{#if G.marc}<i class="pg-v">✓</i>{/if}{#if G.fs.length > 1}<em class="jq">{G.marc}/{G.fs.length}</em>{/if}<small>{G.f0.n}{G.f0.sac ? ' (sacrifica)' : ''}</small></button>
              <span class="pg-pacs">{#if G.fs.length === 1 && G.f0.pacs.length > 1}{#each G.f0.pacs as pc}<button class="pg-pac {T.sel.has(pc.v) ? 'on' : ''}" onclick={(ev) => corPag(G.f0, pc.v, ev)} title="Tirar esta mana: {pc.txt}" disabled={trava}>{@html manaHTML(fmtM(pc.mana))}</button>{/each}{:else}<span class="pg-pac">{@html manaHTML(fmtM(G.f0.pacs[0].mana))}</span>{/if}</span></div>{/each}</div>
            <button class="btn primary" onclick={pagaCom('pagar')} disabled={trava || !pag.paga} title={pag.paga ? 'Vira as fontes marcadas e paga; o que sobrar fica na reserva' : 'O que está marcado ainda não paga o custo'}>✓ Pagar</button><button class="btn small" onclick={pagaCom('auto')} disabled={trava} title="Paga como o motor escolher (sem mexer nas marcações)">Automático</button><button class="btn small" onclick={limpaPag} disabled={trava || !T.sel.size}>Limpar</button><button class="btn" onclick={pagaCom('cancelar')} disabled={trava} title="Não conjura: a carta volta para onde estava">Cancelar</button>
          {/if}
          {#if q.tipo === 'bloqueio'}<button class="btn" data-b="-1" disabled={trava}>Não bloquear</button>{/if}
          {#if comCarta}<button class="btn" data-volta onclick={(e) => { e.stopPropagation(); escSome = false; }} hidden={!escSome}>{alvoMesa ? 'Ver a lista ▲' : 'Voltar à escolha ▲'}</button>{/if}{#if alvoMesa}<AlvoNaMesa {T} mesa={mesaEl} ativo={escSome} {trava} {resp} mira={(v: any) => { escV = v; }} />{/if}
          {#if q.tipo === 'escolha'}{#each q.ops.filter((x: any) => !comCarta || !x.c) as x}<button class="btn{x.v === -1 || x.sec ? '' : ' primary'}" data-b={x.v} disabled={trava}>{x.n}</button>{/each}{/if}
          {#if q.tipo === 'alvo'}{#each q.ops.filter((x: any) => !comCarta || !x.c) as x}<button class="btn" data-b={x.v} disabled={trava}>🎯 {x.n}</button>{/each}{/if}
        </div>
        <div class="j-ops"><button class="btn small" data-b="desf" disabled={trava || !(T.nEsc && !T.rede)} title={T.rede ? 'No X1 não dá para desfazer: a escolha já foi para o amigo' : undefined}>↶ Desfazer</button><button class="btn small" hidden={!dev} data-b="motor" title="Lê de novo motor/*.js e forge-motor.js do servidor e refaz a partida com as mesmas escolhas, sem recarregar a página" disabled={trava}>↻ Recarregar motor</button><button class="btn small" data-b="sai" disabled={trava} class:mau={desistindo} title={desistindo ? 'Clique de novo para desistir (a partida acaba e conta como derrota sua)' : 'Desistir da partida (pede confirmação)'}>{desistindo ? 'Desistir mesmo? Clique de novo' : 'Desistir'}</button></div>{#if !toque}<small class="ja-tec">⌨ Espaço: botão principal · Z: desfazer{q.tipo === 'ataque' ? ' · A: todas as criaturas' : ''}</small>{/if}</div>
    {:else if ev}
      {#snippet ctl()}<div class="j-ops"><button class="btn primary" data-b="prox">{pausado ? 'Continuar ▶' : 'Próximo ▶'}{T.fila ? ` (faltam ${T.fila})` : ''}</button><select class="vsel" id="ja-vel" aria-label="Velocidade" onchange={(e) => acao({ tipo: 'jVel', k: e.currentTarget.value })}>{#each Object.keys(JVEL) as k}<option value={k} selected={jVel() === k}>{JVN[k]}</option>{/each}</select>
        <button class="btn small" data-b="pula" title="Deixa os lances seguirem sozinhos até a sua próxima decisão">⏭ Deixar acontecer</button>{#if T.passa}<button class="btn small" data-b="paraPasse" title="Volta a parar em cada prioridade">⏸ Parar de passar</button>{/if}<Pausa /></div>{#if T.passa}<p class="vpausou">⏩ {passaTxt}</p>{/if}{#if pausado}<p class="vpausou">Parado neste lance (parar em gatilho/efeito ligado).</p>{/if}{/snippet}
      {#if ev.tp === 'turno'}<div class="ja-meio ev turno"><div class="ja-ban"><b>Turno {Q.t}</b><span>vez de {quemDe(ev.k)}</span></div>{@render ctl()}</div>
      {:else}<div class="ja-meio ev {ev.tp}"><span class="c-k"><span class="vt {ev.tp}">{TP[ev.tp] || '•'}</span>{TPN[ev.tp] || ev.tp} · {quemDe(ev.k)}</span>
        <div class="ja-palco">{#if imEv}<img class="ja-evim lanca" src={imEv[1] || imEv[0]} alt={nomeEv} data-zoom={imEv[1]}>{/if}</div><p>{@html txtLance(ev, quemDe(ev.k), eu)}</p>{@render ctl()}</div>{/if}
    {:else}<div class="ja-meio"><p>A partida vai começar.</p></div>{/if}
  </div></div>
  <div class="ja-mao">{#each maoIs as i, j}{@const ok = okMao.has(i) || (!!q && q.tipo === 'fundo')}{@const d = j - (maoIs.length - 1) / 2}<span class="ja-mc {maoAntes && !maoAntes.has(i) ? 'compra' : ''}" data-mi={i} style="--r:{d * 3.2}deg;--y:{d * d * 1.6}px">{@render jc(nomeDe(eu, i), { ok, h: ok ? 'm' + i : null, cls: 'mao', lac: lacs.has(i) })}</span>{/each}</div>
  {#if comCarta && !escSome}{@const nEsc = grade.filter((G) => G.x.v === escV).length}
    <div class="ja-esc-fundo"><div class="ja-esc" role="dialog" aria-label="Escolha">
      <header><b>{PERG[q.tipo](q)}</b><button class="ja-x" onclick={(e) => { e.stopPropagation(); escSome = true; }} title="Esconde a janela para olhar a mesa (o botão 'Voltar à escolha' traz de volta)">▾ Ver a mesa</button></header>
      <span class="ja-esc-n">{nEsc} de 1 escolhida</span>
      <div class="ja-car">{#if grade.length > 3}<button class="ja-seta" onclick={rola(-1)} aria-label="Anteriores">‹</button>{/if}
        <div class="ja-trilho" bind:this={trilho}>{#each grade as G}<button class="jgo esc {G.x.v === escV ? 'on' : ''}" onclick={(e) => { e.stopPropagation(); escV = G.x.v; }} ondblclick={(e) => { e.stopPropagation(); resp(G.x.v); }} title="{G.x.n}{G.q > 1 ? ` (${G.q} cópias)` : ''} — clique marca, clique duplo escolhe; botão direito amplia" disabled={trava}>{#if G.C.im}<img src={G.C.im[1] || G.C.im[0]} alt={G.C.nome} data-zoom={G.C.im[1]}>{:else}<span class="mtok"><b>{G.C.nome}</b>{#if G.C.tok}<i>ficha</i>{/if}</span>{/if}{#if G.x.v === escV}<i class="pg-v">✓</i>{/if}{#if G.q > 1}<em class="jq">×{G.q}</em>{/if}<small>{G.rot}</small></button>{/each}</div>
        {#if grade.length > 3}<button class="ja-seta" onclick={rola(1)} aria-label="Próximas">›</button>{/if}</div>
      <PreviaCombate {q} {escV} />
      <p class="ja-esc-dica">{toque ? 'Toque na carta e depois em Confirmar. Para ampliar, segure o dedo na carta.' : 'Clique na carta e confirme (ou clique duas vezes). Botão direito: ampliar a carta. Teclado: setas escolhem, Espaço confirma, Esc mostra a mesa.'}</p>
      <footer>{#each q.ops.filter((x: any) => !x.c) as x}<button class="btn" data-b={x.v} disabled={trava}>{x.n}</button>{/each}<button class="btn primary" onclick={(e) => { e.stopPropagation(); resp(escV); }} disabled={trava || escV == null}>Confirmar</button></footer>
    </div></div>{/if}
  {#if ver}<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <div class="ja-esc-fundo" onclick={(e) => { e.stopPropagation(); ver = null; }} oncontextmenu={(e) => e.stopPropagation()}><div class="ja-esc ja-zv" role="dialog" aria-label={ver.t} tabindex="-1" onclick={(e) => { e.stopPropagation(); const im = (e.target as HTMLElement).closest<HTMLElement>('[data-zoom]'); if (im) zoomCarta(im.dataset.zoom!, im.dataset.n); }}>
      <header><b>{ver.t}</b><button class="ja-x" onclick={(e) => { e.stopPropagation(); ver = null; }}>Fechar ✕</button></header>
      {#if !ver.cs.length}<p class="note">Vazio.</p>{:else}<div class="ja-zv-g">{#each ver.cs as c}<span class="ja-zv-c" data-zoom={c.im ? c.im[1] : undefined} data-n={c.n} title="{c.n}{c.im ? ' — clique para ampliar' : ''}">{#if c.im}<img src={c.im[0]} alt={c.n}>{:else}<span class="mtok"><b>{c.n}</b></span>{/if}<small>{c.n}</small></span>{/each}</div>{/if}
    </div></div>{/if}
  {#if q}<RegCtl /><div class="ja-lado">{#if R0.length}<div class="ja-res"><span class="c-k">Desde a sua última decisão</span>{#if !RV.length}<ul><li class="note">Nenhum lance destes tipos ainda.</li></ul>{:else}{#each porJ as [k, es]}<div><b>{k === eu ? 'Você' : S.nomes[k] || ''}</b><ul>{#each es as e}<li><span class="vt {e.tp}">{TP[e.tp] || '•'}</span>{e.txt}</li>{/each}</ul></div>{/each}{/if}</div>{/if}<details class="ja-hist"><summary>Histórico</summary><ol class="ja-log">{#each logV as l}<li><span class="vt {l.tp}">{TP[l.tp] || '•'}</span><span>{l.txt}</span></li>{/each}</ol></details></div>{/if}
</section>
