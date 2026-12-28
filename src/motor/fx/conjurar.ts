// src/motor/fx/conjurar.ts — biblioteca de efeitos: jogar e copiar mágicas e habilidades, anular, escolhas e repetições (CR 601, 608, 707).
// Cada chave é um `op` do formato RX; M.executar (efeitos.ts) chama H[op].fx. Ver src/motor/MAPA.md.
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj, type Perguntar, type Responder } from '../nucleo';
import type { AlvoEscolhido, PalavraChave } from '../nucleo';
type Escolhidos = AlvoEscolhido[] | null;   // os alvos de um índice na mágica copiada
import { H, dentroCada, dentroObj, comCada, comObj, objsDeQualquer, movidos, objsDe, jogsDe, qtdDe, qtdOk, copiaDe } from '../efeitos';
// escolhe agora um oponente vivo (quem resolve; um só ou sem pergunta: o primeiro) — Faramir, Wishclaw Talisman
M.escolherOponente = (e: Estado, ctx: Ctx, ask?: Perguntar) => { const ops = M.vivos(e).filter(x => x !== ctx.voce);
  return ops.length < 2 || !ask ? ops[0] : ask(ctx.voce, 'escolha', ops.map(x => ({ a: 'jogador', jog: x })), { o: 'oponente', fonte: (e.objs[ctx.este] || {}).n }).jog; };
Object.assign(H, {
  // jogar/conjurar uma carta de outra zona (CR 601.2, 305.1). Com dura: permissão (e.permJogar, por objeto e ts) que
  // vale com a velocidade normal até o fim do turno / até o seu próximo turno / enquanto estiver lá; o mover acaba com
  // ela (ts novo). Sem dura: conjura agora, no meio da resolução, sem olhar a velocidade (608.2g; como a loucura),
  // uma carta por vez e na ordem que escolher; terreno "agora" fica de fora. gratis: sem pagar o custo de mana (o
  // imposto do comandante é custo adicional e continua, 903.8; X = 0, 107.3b). quem 'controlador': o do evento; 'dono': o de cada; custoJogar: 118.9.
  jogar: {
    campos: ['dura', 'seJogar', 'soConjurar', 'gratis', 'f', 'copia', 'cifra', 'qualquerCor', 'exilaAoSair', 'transformada', 'um',
      'umDoGrupo', 'umPorTipo', 'custoJogar', 'pagarVida'],   // pagarVida: "pay life equal to its mana value rather than paying its mana cost" (Nashi)
    qtd: q => q === undefined || typeof q === 'number',
    ok: f => (!f.seJogar || (!!f.dura && M.seOk(f.seJogar))) && (f.em !== undefined) !== (f.f !== undefined) && [undefined, 'fimDoTurno', 'proximoTurnoSeu', 'fimProximoTurnoSeu', 'proximoFinalSeu', 'sempre', 'ateOutra'].includes(f.dura)
      && (f.em === undefined || f.em === 'anterior' || (f.em === 'cifrada' && !!f.cifra && f.copia) || (f.em.todos && M.filtroOk(f.em.todos)) || typeof f.em.alvo === 'number') && !(f.f && f.dura) && !(f.copia && f.dura) && (f.exilaAoSair === undefined || f.exilaAoSair === true) && (f.qualquerCor === undefined || f.qualquerCor === true) && (f.quem === undefined || ((f.quem === 'controlador' || f.quem === 'dono') && !!f.dura)) && (f.custoJogar === undefined || (!!f.dura && !f.gratis)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Responder) {
      const j = f.quem === 'controlador' ? jogsDe(e, { op: 'jogar', quem: 'controlador', em: 'doEvento' }, ctx)[0] : ctx.voce; if (j === undefined) return;
      const cand = () => f.em === 'cifrada' ? [e.objs[f.cifra.id]].filter(o => o && o.ts === f.cifra.ts && o.zona === 'exilio')   // 702.99c: ainda codificada
        : f.f ? M.objetosQue(e, { ...f.f, zona: f.f.zona || 'mao' }, ctx) : objsDeQualquer(e, f, ctx);
      if (f.dura) {   // fx/temporario.ts; Inti: "until your next end step"; ateOutra: "until you exile another card with this" (Unstable Amulet)
        const fim: any = f.dura === 'ateOutra' ? { de: ctx.este + ':' + (e.objs[ctx.este] || {}).ts } : M.fimPermissao(e, f.dura, j);
        if (fim && fim.de) e.permJogar = (e.permJogar || []).filter((p: any) => !(p.fim && p.fim.de === fim.de)); const grupo = f.umDoGrupo || f.umPorTipo ? { grupo: e.permGrupo = (e.permGrupo || 0) + 1, ...(f.umPorTipo ? { porTipo: [] } : {}) } : {}; for (const o of M.soUm(cand(), f, ask, j)) (e.permJogar || (e.permJogar = [])).push({ j: f.quem === 'dono' ? o.dono : j, id: o.id, ts: o.ts, gratis: !!f.gratis, soConjurar: !!f.soConjurar, fim, ...grupo, ...(f.custoJogar ? { custo: f.custoJogar } : {}), ...(f.pagarVida ? { pagarVida: true } : {}), ...(f.qualquerCor ? { qualquerCor: true } : {}), ...(f.exilaAoSair ? { exilaAoSair: true } : {}), ...(f.seJogar ? { se: f.seJogar, fonte: ctx.este } : {}) });
        return;
      }
      if (f.talvez) ctx.pagou = false;                              // "if you don't cast it" (Descendants' Path): {se:{pagou:false}} no efeito seguinte
      const feitos = ctx.jogo || (ctx.jogo = new Map()), max = typeof f.qtd === 'number' ? f.qtd : f.f ? 1 : Infinity;
      for (;;) {
        const n = feitos.get(f) || 0; if (n >= max) return;
        const ops: any[] = cand().filter(o => !(f.copia && ctx.copiasFeitas && ctx.copiasFeitas.has(o.id)) && !M.temTipo(e, o, 'Land') && M.podeConjurar(e, j, o, undefined, { agora: true, gratis: !!f.gratis, qualquerCor: !!f.qualquerCor })).map(o => ({ a: 'jogar', id: o.id }));
        if (!ops.length) return;
        if (f.talvez || ops.length > 1 || f.f) ops.push({ a: 'nenhum' });
        const r = ask(j, 'jogar', ops, { gratis: !!f.gratis });
        if (r.a === 'nenhum') return; const P0 = e.proc;
        let id = r.id;
        if (f.copia) {                                              // CR 707.12: "copy it, and you may cast the copy" (Mizzix's Mastery): a cópia
          const cps = ctx.copiasJogo || (ctx.copiasJogo = new Map());   // nasce na zona da carta e é ela que vai à pilha; fora da pilha deixa de existir
          if (!cps.has(r.id)) {                                     // (704.5e, M.mover); a original fica onde está. Memo: a pergunta repetida não copia de novo
            const o = e.objs[r.id], c = e.prox++;
            e.objs[c] = { id: c, n: o.n, dono: j, ctrl: j, zona: o.zona, ts: ++e.ts, virada: false, dano: 0, marc: {}, doente: false, cmd: false, face: null, copia: true };
            M.listaDe(e, e.objs[c]).push(c); cps.set(r.id, c);
          }
          id = cps.get(r.id);
        }
        M.PROC.conjurar(e, { j, id, agora: true, gratis: !!f.gratis, qualquerCor: f.qualquerCor, resp: [],
          ...(f.transformada ? { face: 0 } : {}) }, ask); e.proc = P0;   // face de trás
        if (f.copia) { (ctx.copiasFeitas || (ctx.copiasFeitas = new Set())).add(r.id); if (e.objs[id].zona !== 'pilha') M.mover(e, id, 'fora'); }   // desistiu: a cópia some
        feitos.set(f, n + 1); if (f.talvez) ctx.pagou = true; if (f.exilaAoSair && e.objs[id].zona === 'pilha') e.objs[id].exPerm = true;   // Gearhulk
        ask.etapa();                                                // o conjurar mexeu no estado: a próxima pergunta começa do zero
      }
    },
    talvezDentro: true,
  },
  // CR 701.57a descobrir N: exila do topo até uma não-terreno com valor de mana ≤ N; conjura de graça ou põe na mão
  // (701.57b: se não conjurar); as outras exiladas vão para o fundo em ordem aleatória. qtd: número ou conta.
  // cascata: exila até uma não-terreno de valor MENOR (qtd = vm − 1); a não conjurada vai ao fundo com as outras (702.85a)
  descobrir: {
    campos: ['cascata', 'f', 'trapaca', 'ateNaoTerreno'],   // f: só para numa carta que também bate ("legendary nonland card", Jodah, the Unifier)
    ok: f => [undefined, true].includes(f.cascata) && [undefined, true].includes(f.ateNaoTerreno) && (f.f === undefined || M.filtroOk(f.f)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Responder) {
      const j = f.quem ? jogsDe(e, f, ctx)[0] : ctx.voce, J = e.jogs[j]; if (!J) return;   // quem: o dono do alvo descobre (Zoyowa's Justice)
      // o exílio mexe no estado antes da pergunta: guarda o achado em ctx para a pergunta repetida não exilar de novo
      const feitos = ctx.desc || (ctx.desc = new Map()), aoFundo = f.cascata || f.trapaca, fica = f.ateNaoTerreno;   // fica: o resto fica no exílio
      if (!feitos.has(f)) {
        const nome = f.trapaca ? M.trapacaMoer(e, f, ctx, ask) : undefined, n = f.trapaca ? Infinity : qtdDe(e, f.qtd, ctx), ex: number[] = [];
        let ach: any = null;
        while (J.zonas.grimorio.length) {
          const id = J.zonas.grimorio[J.zonas.grimorio.length - 1], o = e.objs[id];
          M.mover(e, id, 'exilio');
          if (!M.temTipo(e, o, 'Land') && (f.ateNaoTerreno || (M.dadoDe(e, o).vm || 0) <= n) && M.serveAchar(e, o, f, ctx, nome)) { ach = o; break; }
          ex.push(id);
        }
        if (!aoFundo && !fica) { M.embaralhar(e, ex); for (const id of ex) if (e.objs[id].zona === 'exilio') M.mover(e, id, 'grimorio', { topo: false }); }
        else (ctx.cascEx || (ctx.cascEx = new Map())).set(f, ex);
        M.log(e, J.nome, f.cascata ? 'cascata' : 'descobre', n, ach ? '→ ' + ach.n : '(nada)', ex.length ? `(${ex.length} para o fundo)` : '');
        feitos.set(f, ach ? { id: ach.id, ts: ach.ts } : null); ctx.resultado = ach ? M.dadoDe(e, ach).vm || 0 : n;   // vm achado (Hit the Mother Lode)
      }
      const F0 = feitos.get(f), achou = F0 && e.objs[F0.id];
      const fundo = (ids: number[]) => { const r = ids.filter(id => e.objs[id] && e.objs[id].zona === 'exilio'); M.embaralhar(e, r); for (const id of r) M.mover(e, id, 'grimorio', { topo: false }); };
      if (!achou || achou.ts !== F0.ts || achou.zona !== 'exilio') { if (aoFundo) fundo((ctx.cascEx && ctx.cascEx.get(f)) || []); return; }
      const pode = (!fica || M.dadoDe(e, achou).vm! <= qtdDe(e, f.qtd, ctx)) && M.podeConjurar(e, j, achou, undefined, { agora: true, gratis: true });
      const nao = aoFundo ? 'fundo' : 'mao';
      const r = pode ? ask(j, 'jogar', [{ a: 'jogar', id: achou.id }, { a: nao, id: achou.id }], { gratis: true }) : { a: nao };
      if (aoFundo) fundo([...((ctx.cascEx && ctx.cascEx.get(f)) || []), ...(r.a === 'jogar' ? [] : [achou.id])]);   // 702.85a: o resto (e a não conjurada) ao fundo, ordem aleatória
      if (r.a === 'jogar') { const P0 = e.proc; M.PROC.conjurar(e, { j, id: achou.id, agora: true, gratis: true, resp: [] }, ask); e.proc = P0; ask.etapa(); }
      else if (!aoFundo) M.mover(e, achou.id, 'mao');
    },
    talvezDentro: true,
  },
  // CR 702.60a ripple N: "you may reveal the top N cards of your library. If you do, you may cast any revealed cards with
  // the same name as this spell without paying their mana costs. Put the rest on the bottom of your library in any order."
  // O processo refaz o efeito a cada resposta: as reveladas e as recusadas ficam no ctx; a conjurada já saiu do grimório.
  ripple: {
    campos: ['nome'],
    qtd: q => typeof q === 'number' && q > 0,
    ok: f => typeof f.nome === 'string',
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Responder) {
      const j = ctx.voce, J = e.jogs[j]; if (!J) return;
      const R = (ctx.rip || (ctx.rip = new Map())) as Map<Efeito, { ids: number[]; nao: Set<number> }>;
      if (!R.has(f)) { const ids = J.zonas.grimorio.slice(-qtdDe(e, f.qtd, ctx)).reverse(); R.set(f, { ids, nao: new Set() });
        M.log(e, J.nome, 'ripple', ids.length, '→ revela', ids.map(id => e.objs[id].n).join(', ') || '(nada)'); }
      const r = R.get(f)!, noGrim = (id: number) => e.objs[id] && e.objs[id].zona === 'grimorio' && e.objs[id].dono === j;
      for (;;) {
        const o = r.ids.map(id => e.objs[id]).find(o => noGrim(o.id) && !r.nao.has(o.id) && o.n === f.nome
          && M.podeConjurar(e, j, o, undefined, { agora: true, gratis: true }));
        if (!o) break;
        const a = ask(j, 'jogar', [{ a: 'jogar', id: o.id }, { a: 'nao', id: o.id }], { gratis: true });
        if (a.a !== 'jogar') { r.nao.add(o.id); ask.etapa(); continue; }
        const P0 = e.proc; M.PROC.conjurar(e, { j, id: o.id, agora: true, gratis: true, resp: [] }, ask); e.proc = P0; ask.etapa();
        if (noGrim(o.id)) r.nao.add(o.id);   // não saiu (desistiu no meio): não pergunta de novo
      }
      const resto = r.ids.filter(noGrim); M.embaralhar(e, resto);   // "in any order": ordem aleatória
      for (const id of resto) M.mover(e, id, 'grimorio', { topo: false });
    },
    talvezDentro: true,
  },
  // CR 603.7: gatilho atrasado. Criado na resolução, dispara uma vez só (603.7c) na próxima vez que o evento acontecer
  // (nesteTurno: só neste turno; proximoTurno: só depois deste). Leva o que o efeito sabe: a fonte (este), as fichas
  // criadas e o lki; quem controla é quem o criou (603.7d). Disparo e fim: gatilhos.ts (M.evento) e turno.ts.
  gatilhoAtrasado: {
    campos: ['quando', 'x'],   // x: quantia fixada ao criar (608.2h), lida lá como {conta:{de:'X'}} ("with one fewer revival counter")
    ok: f => M.atrasadoOk(f.quando) && (f.x === undefined || qtdOk(f.x)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?) {
      // "at the beginning of that player's next end step": oponenteEscolhido (Faramir) escolhe agora; donoDoAlvo (The Eternal Wanderer)
      const q = f.quando.deQuem, lk = ctx.lki?.alvos, preso = q === 'oponenteEscolhido' || q === 'donoDoAlvo';
      const jog = !preso ? undefined : q === 'donoDoAlvo' ? lk?.[0]?.[0]?.dono : M.escolherOponente(e, ctx, ask); if (preso && jog === undefined) return;
      (e.atras || (e.atras = [])).push({ g: f.quando, ctrl: ctx.voce, fonte: ctx.este, n: (e.objs[ctx.este] || e.objs[ctx.item] || {}).n, t: e.turno.n,
        lki: (ctx.lki && ctx.lki.este) || (e.objs[ctx.este] && e.objs[ctx.este].zona === 'campo' ? M.lkiDe(e, e.objs[ctx.este]) : null), mem: { ...M.memAtrasado(e, f.quando, ctx, jog), ...(f.x !== undefined ? { x: qtdDe(e, f.x, ctx) } : {}) }, ts: ++e.ts });
    },
  },
  // CR 603.12: gatilho reflexo ("when you do, …"): criado na resolução, dispara na hora; vai à pilha da próxima vez que
  // alguém receberia prioridade, e os alvos dele são escolhidos só então (Inti: o alvo vem depois do descarte); leva o X pago (Electro)
  reflexo: {   // mem: x, sac e dado passam ao gatilho (fx/dado.ts)
    campos: ['quando'], ok: f => !!f.quando && f.quando.ev === 'reflexo' && M.gatOk(f.quando),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const F = e.objs[ctx.este] || {};
      e.pend.push({ fonte: ctx.este, ts: F.ts, ctrl: ctx.voce, k: 'reflexo', g: f.quando, n: F.n, face: F.face ?? null, ficha: F.ficha || null,
        lki: (ctx.lki && ctx.lki.este) || (F.zona === 'campo' ? M.lkiDe(e, F) : null), ev: { ev: 'reflexo', j: ctx.voce },
        mem: M.memReflexo(ctx) });
    },
  },
  // "para cada oponente/jogador, …" (Acererak, Tempt with…): os efeitos de dentro valem para o jogador da vez (quem/ctrl/dono
  // 'cadaAtual'), na ordem do turno (101.4). Cada efeito de dentro é uma etapa: o progresso fica no ctx (ctx.rep) porque o
  // processo roda de novo a cada pergunta. Com filtro de objetos ("para cada criatura sua com marcador +1/+1", Kalonian Hydra,
  // Second Harvest): a lista é tirada ao começar a resolver (608.2h) e em/copiaDe 'cadaAtual' é o objeto da vez; o que saiu
  // do campo no meio fica de fora (400.7). cada {alvo:N}: cada alvo legal daquele grupo (Twinflame). repetirCada dentro de outro: ainda não.
  repetirCada: {
    campos: ['cada', 'fx', 'entre'],   // entre 'maisVida': "choose a player with the most life or tied" (estado/lembrancas.ts)
    ok: f => !dentroCada && !dentroObj && Array.isArray(f.fx) && f.fx.length > 0 && f.fx.every(x => x.op !== 'modal') && M.entreOk(f)
      && ((f.cada === 'cadaOponente' || f.cada === 'cadaJogador' || f.cada === 'umJogador' || f.cada === 'oponente' || f.cada === 'naoEncantado') ? comCada(() => M.fxSuportado(f.fx, { topo: false }))
        : (f.cada === 'anterior' || !!f.cada && typeof f.cada === 'object' && (Number.isInteger(f.cada.alvo) && Object.keys(f.cada).length === 1 || M.filtroOk(f.cada))) && comObj(() => M.fxSuportado(f.fx, { topo: false }))),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?: Perguntar & { etapa?(): void }) {
      const obj = typeof f.cada === 'object' || f.cada === 'anterior';
      let R = ctx.rep;
      if (!R) {   // a lista sai antes de tudo; se perguntou (cada 'umJogador'), a resposta já ficou na lista: zera para os efeitos de dentro
        R = ctx.rep = { f, js: f.cada === 'anterior' ? M.movidosDaVez(e, ctx) : obj ? (Number.isInteger(f.cada.alvo) ? objsDe(e, { em: f.cada }, ctx) : M.objetosQue(e, f.cada.zona ? f.cada : { ...f.cada, zona: 'campo' }, ctx)).map(o => ({ id: o.id, ts: o.ts, ctrl: o.ctrl, dono: o.dono, zona: o.zona }))/* ctrl/dono: quem controlava quando a lista saiu, para o objeto que já deixou o campo (lkisDe; Winds of Abandon) */ : jogsDe(e, { quem: f.cada, op: 'repetirCada', entre: f.entre }, ctx), k: 0, i: 0 };
        if (ask && ask.etapa) ask.etapa();
      }
      while (R.k < R.js.length) {
        if (obj) ctx.cadaObj = R.js[R.k]; else ctx.cadaAtual = R.js[R.k];
        while (R.i < f.fx.length) {
          if (obj || !e.jogs[ctx.cadaAtual].saiu) M.executar(e, f.fx[R.i], ctx, ask);
          R.i++; if (ask && ask.etapa) ask.etapa();
          if (e.fim) break;
        }
        R.i = 0; R.k++; if (e.fim) break;
      }
      delete ctx.rep; delete ctx.cadaAtual; delete ctx.cadaObj;
    },
  },
  copiarMagica: {                                                   // CR 707.10: "copy that spell" (pilha.ts: M.alvosDaCopia/M.criarCopia)
    campos: ['novoAlvo', 'cadaOutroAlvo', 'miraCriada', 'sortear', 'pressaSac', 'naoLendaria'],   // sortear: M.sortearAlvos (pilha/copia.ts)
    ok: f => (f.quem === undefined || f.quem === 'controladorDoAlvo' || f.quem === 'alvoJogador' || (f.quem === 'cadaAtual' && dentroCada > 0)) && (!f.cadaOutroAlvo || (f.em === 'doEvento' && f.qtd === undefined && !f.novoAlvo)) && (!f.miraCriada || (f.em === 'doEvento' && f.qtd === undefined && !f.novoAlvo && !f.cadaOutroAlvo)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      let o: any = null;
      if (f.em === 'doEvento') o = objsDe(e, { em: 'doEvento', de: 'pilha' }, ctx)[0];          // a mágica conjurada (Archmage, Zada)
      else if (f.em === 'este') { const S = e.objs[ctx.este]; o = S && S.zona === 'pilha' && !S.hab && (!ctx.lki.este || S.ts === ctx.lki.este.ts) ? S : null; }   // ela mesma na pilha (Bygone Marvels)
      else o = objsDe(e, f, ctx).find(x => x.zona === 'pilha') || null;                      // a mágica alvo (Dualcaster)
      if (!o || o.zona !== 'pilha' || !o.pil) return; if (o.hab) return void (f.em?.alvo !== undefined && H.copiarHabilidade.fx(e, { ...f }, ctx, ask));
      if (f.cadaOutroAlvo) {                                         // "copy that spell for each other creature you control that the spell could target" (Zada): cada cópia mira uma delas
        const d = M.dadoDe(e, o), F = e.objs[ctx.este], i = (o.pil.alvos || []).findIndex((l: Escolhidos) => l && l.length === 1 && F && l[0].o === F.id);
        const a = i >= 0 && (d.alvos || [])[i]; if (!a) return;
        const cx = { voce: o.pil.ctrl ?? o.ctrl, este: o.id, x: o.pil.x };
        for (const id of [...e.campo]) {
          const x = e.objs[id]; if (id === F.id || x.ctrl !== ctx.voce || !M.temTipo(e, x, 'Creature') || !M.alvoLegal(e, a, { o: x.id, ts: x.ts }, cx)) continue;
          M.criarCopia(e, o, ctx.voce, {
            alvos: o.pil.alvos.map((l: Escolhidos, k: number) => k === i ? [{ o: x.id, ts: x.ts }] : (l || []).map(y => ({ ...y }))), novos: true });
        }
        return;
      }
      if (f.miraCriada) {                                            // "then copy that spell. The copy targets that token" (Frontline Heroism): o único alvo vira a ficha criada
        const t = objsDe(e, { em: 'criadas' }, ctx)[0]; if (!t) return;
        M.criarCopia(e, o, ctx.voce, { alvos: (o.pil.alvos || []).map((l: Escolhidos) => (l || []).map(y => y && y.o !== undefined ? { o: t.id, ts: t.ts } : { ...y })), novos: true });
        return;
      }
      const n = f.qtd === undefined ? 1 : Math.max(0, qtdDe(e, f.qtd, ctx)), planos: any[] = [];
      const j = f.quem === 'cadaAtual' ? ctx.cadaAtual : f.quem ? jogsDe(e, f, ctx)[0] : ctx.voce; if (j === undefined) return;
      for (let k = 0, mais = n > 0 ? M.copiasMais(e, j) : 0; k < n + mais; k++) planos.push({ ...M.alvosDaCopia(e, o, j, !!f.novoAlvo || k >= n, ask), pressaSac: !!f.pressaSac, naoLendaria: !!f.naoLendaria });   // pergunta tudo antes; mais: Twinning Staff
      for (const x of [...planos.map(pl => M.criarCopia(e, o, j, pl)), f.sortear && o]) if (x && f.sortear) M.sortearAlvos(e, x, j);
    },
  },
  // CR 707.10: "copy target activated or triggered ability [you control]" (Weaver of Harmony): a cópia vai para a pilha
  // controlada por quem copiou, com os mesmos alvos/modos/X; novoAlvo = "you may choose new targets for the copy".
  // Copiar não é ativar (602.1): não dispara "whenever you activate", não paga custo de novo.
  // doEvento (sem em): "copy that ability" — a habilidade desencadeada cujo disparo é o evento (disparaAtacando: Firebender
  // Ascension). Se ela já saiu da pilha, não há o que copiar (707.10: copia o objeto na pilha). É a regra, não falta do
  // motor: o gatilho que copia dispara quando a habilidade vai à pilha, então fica por cima dela (caso 603.3b).
  copiarHabilidade: {
    campos: ['novoAlvo', 'doEvento'],
    ok: f => f.doEvento ? f.doEvento === true && f.em === undefined : f.em !== undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const n = f.qtd === undefined ? 1 : Math.max(0, qtdDe(e, f.qtd, ctx));
      const tag = ctx.ev && ctx.ev.tag, hab = ctx.ev && ctx.ev.ev === 'ativa' && f.em === 'doEvento' ? e.objs[ctx.ev.hab] : null;   // hab: Lucea Kane, Dynaheir
      const os = f.doEvento ? (tag === undefined ? [] : e.pilha.map(id => e.objs[id]).filter(o => o?.hab?.tag === tag)) : hab ? [hab] : objsDe(e, f, ctx);
      if (f.doEvento && !os.length) M.log(e, 'a habilidade já saiu da pilha: nada a copiar');
      for (const o of os) {
        if (o.zona !== 'pilha' || !o.hab || !o.pil || o.id === ctx.item || (f.doEvento && o.copia)) continue;   // a cópia não é "aquela habilidade"
        const planos: any[] = [];
        for (let k = 0; k < n; k++) planos.push(M.alvosDaCopia(e, o, ctx.voce, !!f.novoAlvo, ask));
        for (const pl of planos) M.criarCopia(e, o, ctx.voce, pl);
      }
    },
  },
  trocarAlvos: { campos: ['paraEste', 'obrigatorio'], fx(e, f, ctx, ask) {   // "choose new targets" (115.7d)
    for (const o of objsDe(e, f, ctx)) {
      if (o.zona !== 'pilha' || !o.pil || o.id === ctx.item || (f.paraEste && M.trocarParaEste(e, o, ctx))) continue;   // fx/extra.ts
      const pl = M.alvosDaCopia(e, o, ctx.voce, true, ask, !!f.obrigatorio);   // 115.7a: "change the target"
      if (!pl.novos) continue;
      o.pil.alvos = pl.alvos; M.eventosAlvo(e, pl.alvos, o.id);
      M.log(e, o.n, 'muda de alvo');
    }
  } },
  // perdeFonte (Tishana's Tidebinder): anulada uma habilidade de [f], a fonte perde todas as habilidades enquanto esta
  // estiver no campo (613.1f; o.anim semHab com src, lido no M.dadoDe). Fonte que já saiu, ou esta que já saiu: nada.
  anular: {
    campos: ['perdeFonte', 'para', 'suspender'],   // suspender N: pilha/suspender-ganho.ts (Delay)
    ok: f => (f.para === undefined || ['exilio', 'topo', 'fundo'].includes(f.para)) && M.perdeFonteOk(f.perdeFonte) && M.suspAnuladaOk(f),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      for (const o of objsDe(e, f, ctx)) {
        if (o.zona !== 'pilha') continue;
        const h = o.hab, foi = M.anularPara(e, o, f.para); if (foi && f.suspender && !h) M.suspenderAnulada(e, o, f.suspender);
        if (!foi || !f.perdeFonte || !h) continue;
        const S = e.objs[h.fonte], F0 = e.objs[ctx.este];
        if (!S || S.zona !== 'campo' || S.ts !== h.fonteTs || !F0 || F0.zona !== 'campo' || !M.bate(e, S, { ...(f.perdeFonte.f || {}), zona: 'campo' }, ctx)) continue;
        (S.anim || (S.anim = [])).push({ ts: S.ts, semHab: true, tE: ++e.ts, fim: null, src: { id: F0.id, ts: F0.ts } });
        e.vCamada = (e.vCamada || 0) + 1;
        M.log(e, S.n, 'perde todas as habilidades');
      }
    },
  },   // CR 701.6
  // bis (CR 702.141a): uma ficha cópia por oponente, com ímpeto e "ataca aquele oponente neste turno se puder" (o.bisJog
  // + o.bisT, lidos em combate.ts); todas sacrificadas no começo da próxima etapa final (gatilho atrasado)
  bis: {
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const base = copiaDe(e, { copiaDe: 'este' }, ctx); if (!base) return;
      const tok = { ...base, kw: [...(base.kw || []).filter((x: PalavraChave) => x.k !== 'bis'), { k: 'pressa' }] };
      ctx.criadas = [];
      for (const j of M.vivos(e)) if (j !== ctx.voce) for (const o of M.criarFichas(e, ctx.voce, tok, 1)) { o.bisJog = j; o.bisT = e.turno.n; ctx.criadas.push({ id: o.id, ts: o.ts }); }
      H.gatilhoAtrasado.fx(e, { op: 'gatilhoAtrasado', quando: { ev: 'fase', passo: 'final', deQuem: 'cadaJogador', fx: [{ op: 'sacrificar', em: 'criadas' }] } }, ctx);
    },
  },
  // loucura (CR 702.35): o gatilho da carta exilada pela loucura. O dono pode conjurá-la pagando o custo de loucura
  // (na resolução, sem olhar a velocidade: 608.2g); se não conjurar, ela vai para o cemitério.
  loucura: {
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Responder) {
      const o = e.objs[ctx.este], L = ctx.lki && ctx.lki.este;
      if (!o || o.zona !== 'exilio' || !o.loucura || (L && L.ts !== o.ts)) return;
      if (M.podeConjurar(e, o.dono, o, undefined, { loucura: true }) && ask(o.dono, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'loucura', id: o.id }).a === 'sim') {
        const P0 = e.proc;
        M.PROC.conjurar(e, { j: o.dono, id: o.id, loucura: true, resp: [] }, ask);   // as perguntas do conjurar entram nesta resolução
        e.proc = P0;
      }
      if (o.zona === 'exilio' && o.loucura) M.mover(e, o.id, 'cemiterio');
    },
  },
  // milagre (CR 702.94): o gatilho da primeira carta comprada no turno. Se ela ainda está na mão, o dono pode conjurá-la
  // pagando o custo de milagre (na resolução, sem olhar a velocidade: 608.2g).
  milagre: {
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Responder) {
      const o = e.objs[ctx.este], L = ctx.lki && ctx.lki.este;
      if (!o || o.zona !== 'mao' || (L && L.ts !== o.ts)) return;
      if (M.podeConjurar(e, o.dono, o, undefined, { milagre: true }) && ask(o.dono, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'milagre', id: o.id }).a === 'sim') {
        const P0 = e.proc;
        M.PROC.conjurar(e, { j: o.dono, id: o.id, milagre: true, resp: [] }, ask);
        e.proc = P0;
        if ((o.zona as string) === 'pilha') M.log(e, e.jogs[o.dono].nome, 'conjura', o.n, 'pelo milagre');
      }
    },
  },
  // suspender (CR 702.62a): tira um marcador de tempo da carta suspensa; ao tirar o último, dispara "você pode conjurá-la
  // sem pagar o custo de mana (se puder); se não, fica exilada"
  suspensoTira: {
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const o = e.objs[ctx.este], L = ctx.lki && ctx.lki.este;
      if (!M.suspensa(e, o) || (L && L.ts !== o.ts)) return;
      o.marc.time--;
      M.log(e, o.n, 'perde um marcador de tempo', `(${o.marc.time})`);
      if (o.marc.time === 0) e.pend.push({ fonte: o.id, ts: o.ts, ctrl: o.dono, k: 'suspender:conjura', g: { ev: 'fase', fx: [{ op: 'suspensoConjura' }] }, n: o.n, face: null, ficha: null, lki: M.lkiDe(e, o), ev: { ev: 'tiraMarcador', id: o.id, j: o.dono } });
    },
  },
  suspensoConjura: {
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Responder) {
      const o = e.objs[ctx.este], L = ctx.lki && ctx.lki.este;
      if (!o || o.zona !== 'exilio' || (L && L.ts !== o.ts)) return;   // "if it's exiled"
      o.suspensa = false;
      if (M.podeConjurar(e, o.dono, o, undefined, { agora: true, gratis: true }) && ask(o.dono, 'jogar', [{ a: 'jogar', id: o.id }, { a: 'naoJogar', id: o.id }], { gratis: true, suspender: true }).a === 'jogar') {
        const P0 = e.proc;
        M.PROC.conjurar(e, { j: o.dono, id: o.id, agora: true, gratis: true, suspensa: true, resp: [] }, ask);
        e.proc = P0; ask.etapa();
        if ((o.zona as string) === 'pilha') M.log(e, e.jogs[o.dono].nome, 'conjura', o.n, 'pelo suspender');
        return;
      }
      M.log(e, o.n, 'fica no exílio (não conjurada pelo suspender)');
    },
  },
  escolher: {   // "choose a creature type / a color / a number" na resolução: vale para os efeitos seguintes (ctx.escolha)
    campos: ['o', 'tipos', 'xAte', 'incolor', 'nomesDe'],   // xAte: 0 a N, do maior ao 0 (Galvanic Discharge); incolor: 'C' também é opção (Giver of Runes)
    qtd: q => q === undefined,
    ok: f => (f.incolor === undefined || (f.incolor === true && f.o === 'cor' && f.quem !== 'cadaAtual')) && (f.o === 'tipoCriatura' || f.o === 'cor' || ((f.o === 'numero' || f.o === 'nome' || (f.o === 'tipo' && (f.tipos === undefined || (f.tipos.length > 0 && f.tipos.every((t: string) => M.TIPOS_DE_CARTA.includes(t)))))) && f.quem === undefined)) && (f.quem === undefined || f.quem === 'voce' || (f.quem === 'cadaAtual' && (f.o === 'tipoCriatura' || f.o === 'cor') && dentroCada > 0)),   // cor por jogador: Selective Obliteration
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      let ops = f.o === 'tipo' ? (f.tipos || M.TIPOS_DE_CARTA).map((v: string) => ({ a: 'tipoCarta', v })) : f.o === 'nome' ? (f.nomesDe === 'oponentes' ? M.nomesDosOponentes : M.nomesDoGrimorio)(e, ctx.voce) : null;   // Season of Gathering
      if (!ops && f.o !== 'tipoCriatura') ops = f.o === 'cor' ? [...(f.incolor ? 'CWUBRG' : 'WUBRG')].map(v => ({ a: 'cor', v })) : f.xAte !== undefined ? [...Array(Math.max(0, qtdDe(e, f.xAte, ctx)) + 1).keys()].reverse().map(v => ({ a: 'escolha', v })) : M.faixaNumero(e, f, ctx);
      else if (!ops) {                                               // 205.3m: qualquer tipo; as opções são os tipos que existem na partida
        const t = new Set<any>();
        for (const x of Object.values<any>(e.objs)) if (!x.hab && x.zona !== 'fora' && M.temTipo(e, x, 'Creature')) for (const s of M.dadoDe(e, x).sub || []) t.add(s);
        ops = [...(t.size ? t : new Set(['Human']))].sort().map(v => ({ a: 'tipo', v }));
      }
      const quem = f.quem === 'cadaAtual' ? ctx.cadaAtual : ctx.voce;  // cadaAtual (repetirCada): cada jogador escolhe; os tipos se juntam em escolha.tipos
      const r = ask!(quem, 'escolha', ops, { o: f.o, fonte: (e.objs[ctx.este] || {}).n });
      ctx.escolha = f.quem === 'cadaAtual' && f.o === 'cor' ? { ...(ctx.escolha || {}), corDe: { ...((ctx.escolha && ctx.escolha.corDe) || {}), [quem]: r.v } } : f.quem === 'cadaAtual' ? { ...(ctx.escolha || {}), tipos: [...((ctx.escolha && ctx.escolha.tipos) || []), r.v] } : { ...(ctx.escolha || {}), ...(f.o === 'cor' ? { cor: r.v } : f.o === 'numero' ? { n: r.v } : f.o === 'nome' ? { nome: r.v } : f.o === 'tipo' ? { tipoCarta: r.v } : { tipo: r.v }) };
      M.log(e, e.jogs[quem].nome, 'escolhe', r.v);
    },
  },
  // "separate all permanents target player controls into two piles; that player sacrifices all permanents in the pile of
  // their choice" (Liliana of the Veil −6): quem resolve separa (uma pergunta por permanente), o jogador escolhe a pilha
  duasPilhas: { fx(e, f, ctx, ask) {
    for (const j of jogsDe(e, f, ctx)) {
      const P: number[][] = [[], []], soma = [0, 0], val = (id: number) => M.dadoDe(e, e.objs[id]).vm || 0.5;
      for (const id of e.campo.filter(id => e.objs[id].ctrl === j)) {
        const k = ask!(ctx.voce, 'pilha', [0, 1].map(v => ({ a: 'pilha', v, id })), { id, somas: [...soma] }).v;
        P[k].push(id); soma[k] += val(id);
      }
      const sac = ask!(j, 'pilha', [0, 1].map(v => ({ a: 'pilha', v })), { somas: [...soma], sacrifica: true }).v;
      M.log(e, e.jogs[j].nome, 'sacrifica a pilha', sac + 1, '(' + P[sac].length + ' permanentes)');
      for (const id of P[sac]) if (e.objs[id] && e.objs[id].zona === 'campo' && e.objs[id].ctrl === j) M.mover(e, id, 'cemiterio', { sac: true });   // 701.21
    }
  } },
} satisfies Record<string, Manipulador>);
