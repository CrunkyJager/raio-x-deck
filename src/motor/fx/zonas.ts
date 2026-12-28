// src/motor/fx/zonas.ts — cartas mudando de zona (comprar, descartar, moer, buscar, cavar, mover, exilar, destruir, sacrificar; CR 400, 701).
// Cada chave é um `op` do formato RX; M.executar (efeitos.ts) chama H[op].fx. Ver src/motor/MAPA.md.
import { M, type AlvoEscolhido, type Ctx, type Efeito, type Estado, type Filtro, type Manipulador, type Obj, type PalavraChave, type Ref } from '../nucleo';
import { H, dadoOk, ateOk, ateContaOk, qtdOk, substsDe, substSe, substQuem, movidos, objsDe, jogsDe, qtdDe, SUB_TERRENO, escolherN } from '../efeitos';
import { topoDe, restoOuOk } from '../estado/topo';
const noTopo = (e: Estado, id: number, ask: any) => !ask || ask(e.objs[id].dono, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'noTopo', id }).a === 'sim';
const ctrlEv = (e: Estado, ctx: Ctx) => jogsDe(e, { op: 'jogar', quem: 'controlador', em: 'doEvento' }, ctx)[0];   // no dano: quem controla a fonte
Object.assign(H, {
  // "may draw up to N" (Arcane Denial): cada jogador escolhe quantas, de 0 a N; pergunta a todos antes de comprar
  comprar: {   // revelar: "draw a card and reveal it" (Pact Weapon): as compradas ficam lembradas para o efeito seguinte (lembradas vm)
    campos: ['revelar'], qtd: q => qtdOk(q) || (ateOk(q) && Number.isInteger(q.ate)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) { const q = qtdDe(e, f.qtd, ctx), js = jogsDe(e, f, ctx);
      const n = ateOk(f.qtd) ? js.map(j => ask!(j, 'x', Array.from({ length: q + 1 }, (_, v) => ({ a: 'x', v })).reverse(), { op: 'comprar' }).v) : js.map(() => q);
      const pl = js.map((j, i) => n[i] > 0 ? M.planoCompra(e, j, n[i], ask) : null);   // dragar (702.52a): pergunta a todos antes de comprar
      const feitas: number[] = js.flatMap((j, i) => n[i] > 0 ? M.comprar(e, j, n[i], { plano: pl[i], revelar: f.revelar, ask }) : []); if (f.revelar) ctx.lembrados = feitas; ctx.resultado = feitas.length;   // "for each card drawn this way" (Communal Brewing)
    },
  },
  // persistir (CR 702.79a): a carta que morreu (mesmo objeto no cemitério: ev.tsCem) volta ao campo do dono com um -1/-1
  desaparecer: {                                                    // 702.63a (vanishing), só do gatilho da palavra-chave: tira um marcador de tempo; tirou o último, sacrifica
    ok: () => false,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const o = e.objs[ctx.este]; if (!o || o.zona !== 'campo' || (ctx.lki.este && o.ts !== ctx.lki.este.ts) || !(o.marc.time > 0)) return;
      o.marc.time--; M.log(e, o.n, 'perde um marcador de tempo (' + o.marc.time + ')');
      if (o.marc.time === 0) M.mover(e, o.id, 'cemiterio', { sac: true });   // 701.21
    },
  },
  persistir: { ok: () => false,
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const o = e.objs[ctx.este]; if (!o || o.zona !== 'cemiterio' || !ctx.ev || o.ts !== ctx.ev.tsCem) return;
      M.aplicarEntrada(e, { ...M.decidirEntrada(e, o.id, o.dono, {}, ask), marc: { [f.marc || '-1/-1']: 1 } });   // imortal: marc '+1/+1'
    },
  },
  // explorar (CR 701.44a): revela o topo; terreno vai para a mão; senão, +1/+1 na criatura e o controlador pode pôr a
  // revelada no cemitério (senão fica no topo). A que saiu do campo ainda explora, sem marcador (701.44b). Uma por vez (701.44c).
  explorar: {
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const feitos = ctx.expl || (ctx.expl = new Map());           // o processo roda de novo a cada pergunta: quem já explorou não repete
      const vezes = (o: Obj) => substsDe(e, 'explorar').reduce((m, { F, s }) => substSe(e, F, s) && substQuem(e, F, s, o) ? m * s.muda.mult : m, 1);   // 614.1a: "instead it explores, then it explores again" (Topography Tracker)
      const lista = feitos.get(f) || (feitos.set(f, { ids: objsDe(e, f, ctx).flatMap(o => Array(vezes(o)).fill(o.id)), n: 0 }), feitos.get(f));
      for (; lista.n < lista.ids.length; lista.n++) {
        const o = e.objs[lista.ids[lista.n]], j = o.ctrl, g = e.jogs[j].zonas.grimorio, top = g[g.length - 1];
        if (top === undefined) { if (o.zona === 'campo') M.porMarcadores(e, o, '+1/+1', 1); M.evento(e, { ev: 'explora', id: o.id, j }); continue; }   // grimório vazio: nada revelado, não é terreno
        const t = e.objs[top];
        if (M.temTipo(e, t, 'Land')) { M.mover(e, top, 'mao'); M.log(e, o.n, 'explora: terreno', t.n); M.evento(e, { ev: 'explora', id: o.id, j, terreno: true }); continue; }
        const r = ask!(j, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'explorarCemiterio', id: top });   // pergunta antes de mexer
        if (o.zona === 'campo') M.porMarcadores(e, o, '+1/+1', 1);
        if (r.a === 'sim') M.mover(e, top, 'cemiterio');
        M.log(e, o.n, 'explora:', t.n, r.a === 'sim' ? '→ cemitério' : '(fica no topo)');
        M.evento(e, { ev: 'explora', id: o.id, j, terreno: false });   // gatilho "sempre que uma criatura sua explora" (lote B); terreno: o que revelou (Nicanzil)
      }
    },
  },
  // semRegenerar ("can't be regenerated", 701.15c: Terminate, Putrefy): o escudo de regeneração não vale
  regenerar: { fx(e, f, ctx) { for (const o of objsDe(e, f, ctx)) if (o.zona === 'campo') M.porRegen(e, o); } },   // CR 701.15a
  // dura 'enquantoNoCampo' (CR 610.3): "exile … until [esta] leaves the battlefield" — volta ao campo do dono quando a
  // fonte sai (estado.ts M.mover, e.volta); se a fonte já saiu antes de resolver, não exila (610.3c)
  exilar: { campos: ['dura', 'comEste', 'ateSair', 'tramar'],   // ateSair: até o ALVO sair (Calix); comEste: sem dura (Agatha's Soul Cauldron, 607.2a)
    ok: f => f.ateSair ? f.dura === 'enquantoNoCampo' && Number.isInteger(f.ateSair.alvo) : f.dura === undefined || f.dura === 'enquantoNoCampo',
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      let F: any = f.comEste && e.objs[ctx.este] ? { id: ctx.este, ts: ctx.lki?.este?.ts ?? e.objs[ctx.este].ts } : null;   // comEste (607.2a)
      if (f.ateSair) { F = objsDe(e, { op: 'exilar', em: f.ateSair }, ctx)[0]; if (!F || F.zona !== 'campo') return; }
      else if (f.dura) { F = e.objs[ctx.este]; if (!F || F.zona !== 'campo' || (ctx.lki.este && ctx.lki.este.ts !== F.ts)) return; }
      const os = objsDe(e, f, ctx); os.forEach(o => M.mover(e, o.id, 'exilio')); (ctx.exilados ||= []).push(...(ctx.movidos = movidos(e, os.map(o => o.id))));
      if (f.dura && F && os.length) (e.volta || (e.volta = [])).push({ id: F.id, ts: F.ts, ids: ctx.movidos.map((m: Ref) => ({ id: m.id, ts: m.ts })) });
      if (f.tramar) M.ficaTramada(e, os.map(o => o.id)); ctx.resultado = 0; for (const m of ctx.movidos) if (e.objs[m.id].zona === 'exilio') { ctx.resultado++; if (F) e.objs[m.id].exPor = { id: F.id, ts: F.ts, t: e.turno.n }; }   // "exiled with this" (607.2a: Bronzebeak Foragers {X}{W})
    },
  },
  mover: {
    campos: ['para', 'de', 'virada', 'f', 'fundo', 'sobControle', 'transformada', 'atacando', 'comEste', 'faceBaixo', 'aleatorio', 'exilaAoSair', 'tiraTipo', 'posicao', 'anexarA', 'nomesDiferentes', 'vmTotal', 'cadaPaga', 'paraSe', 'porJogador', 'tramar', 'entraMarc'],   // anexarA: Storm Herald (303.4f)
    qtd: q => qtdOk(q) || ateOk(q) || ateContaOk(q),   // até X contado: "up to X land cards" (The Gitrog, Ravenous Ride)
    ok: f => M.entraMarcOk(f.entraMarc) && (['mao', 'campo', 'cemiterio', 'exilio', 'grimorio'].includes(f.para) || (f.para === 'comando' && f.em !== undefined)) && (f.em !== undefined || (f.f && (typeof f.qtd === 'number' || ateOk(f.qtd) || ateContaOk(f.qtd)))) && (f.paraSe === undefined || M.paraSeOk(f)) && [f.virada, f.atacando].every(x => x === undefined || typeof x === 'boolean' || M.filtroOk(x)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) { let ids: number[] | undefined;   // soAs: virada/atacando com filtro = só as que batem (Summoner's Grimoire)
      const soAs = (x: any, id: number) => x === true || (!!x && typeof x === 'object' && M.bate(e, e.objs[id], { ...x, zona: e.objs[id].zona }, ctx));
      // em 'este' com de: a carta que acabou de ir para lá (o gatilho de mudar de zona acha o objeto novo, CR 603.6/400.7)
      if (f.em === 'este' && f.de) { const o = e.objs[ctx.este]; ids = o && o.zona === f.de && !o.hab ? [o.id] : []; }
      // em alvo com de: o alvo que o efeito anterior acabou de mover para lá ("exile target creature, then return it", Ephemerate; 400.7: objeto novo, achado por ctx.movidos)
      else if (f.de && f.em && typeof f.em === 'object' && Number.isInteger(f.em.alvo)) { const v = objsDe(e, f, ctx).map(o => o.id); ids = [...v, ...((ctx.alvos || [])[f.em.alvo] || []).map((a: AlvoEscolhido) => a.o).filter((id: number) => { const o = e.objs[id]; return o && !v.includes(id) && o.zona === f.de && [...(ctx.movidos || []), ...(ctx.exilados || [])].some((m: Ref) => m.id === id && m.ts === o.ts); })]; }   // exilados: com busca no meio (Sword of Hearth and Home)
      else if (f.em !== undefined) ids = objsDe(e, f, ctx).map(o => o.id);   // porJogador: fx/porjogador.ts
      else if (f.porJogador) ids = M.escolherPorJogador(e, ask, f, ctx); else {       // "ponha N cartas da sua mão…" (Brainstorm)
        const j = jogsDe(e, f, ctx)[0]; if (j === undefined) return;
        const z = f.de || f.f.zona || 'mao';
        const cand = M.objetosQue(e, { ...f.f, zona: z, dono: f.f.dono || 'voce' }, { ...ctx, voce: j }).map(o => o.id);
        const nq = Math.min(qtdDe(e, f.qtd, ctx), cand.length);
        if (f.aleatorio) { const c = [...cand]; ids = []; for (let i = 0; i < nq; i++) ids.push(c.splice(Math.floor(M.aleat(e) * c.length), 1)[0]); }   // "at random" (Tomb Tyrant): ninguém escolhe
        else ids = M.escolherMover(e, ask, f.decide === 'alvoJogador' ? jogsDe(e, { op: 'mover', quem: 'alvoJogador' }, ctx)[0] ?? j : j, cand, nq, f, ctx) as number[];   // estado/leituras.ts (cadaPaga: fx/extra.ts)
      } ids = M.semFichaFora(e, ids) as number[]; if (f.paraSe) return M.moverParaSe(e, f, ctx, ask, ids);   // 111.8; as que batem vão para outra zona (Deadbridge Chant; fx/mover-se.ts)
      if (f.para === 'comando') ids = ids.filter(id => e.objs[id].cmd);   // só comandante vai para a zona de comando (Hellkite Courser, 903)
      // transformada (CR 712.14a): entra com a face de trás; carta que não é de transformar fica onde está
      if (f.transformada) ids = ids.filter(id => { const c = e.objs[id].ficha ? null : M.carta(e.objs[id].n); return f.para === 'campo' && c && c.forma === 'duplaFace' && c.faces; });
      ctx.resultado = ids.length;                                   // "then draw that many" (Valakut Awakening)
      if (f.talvez || ctx.pagou === undefined) ctx.pagou = ids.length > 0;   // "se fizer": pôr ao menos uma (sem 'pode' também: Riders of the Mark)
      // CR 303.4f: Aura posta no campo sem ser conjurada: quem a controla escolhe a que objeto prende (não mira); só o que o
      // encantar dela permite e bate em anexarA (Storm Herald: "attached to creatures you control"); sem nenhum, fica onde está (303.4g)
      const host = new Map<number, any>();
      if (f.para === 'campo') ids = ids.filter(id => {   // sem anexarA: toda Aura (303.4f vale para qualquer "put onto the battlefield")
        const o = e.objs[id], d = M.dadoDe(e, o), k = (d.kw || []).find((x: PalavraChave) => x.k === 'encantar'), eq = !!f.anexarA && (d.sub || []).includes('Equipment'); if (!f.anexarA && !(d.sub || []).includes('Aura')) return true; if (!eq && (!(d.sub || []).includes('Aura') || !k || !k.f)) return false;
        const j = f.sobControle === 'voce' ? ctx.voce : o.dono;   // Equipamento: só em criatura (301.5c; Mantle of the Ancients, anexarA {equipada})
        const cs = M.objetosQue(e, { zona: 'campo', ...(f.anexarA || {}) }, { ...ctx, voce: j }).filter(t => eq ? M.temTipo(e, t, 'Creature') && !M.protegeDe(e, t, d) : M.bate(e, t, { ...k.f, zona: 'campo' }, { voce: j, este: id }));
        if (!cs.length) return false;
        const t = cs.length === 1 || !ask ? cs[0] : e.objs[ask(j, 'um', cs.map(c => ({ a: 'um', id: c.id })), { op: 'anexar', aura: o.n }).id];
        host.set(id, t); return true;
      });
      const ent = f.para === 'campo' ? ids.map(id => ({ ...M.decidirEntrada(e, id, f.sobControle === 'voce' ? ctx.voce : e.objs[id].dono, { virada: soAs(f.virada, id), ...(f.transformada ? { face: 0 } : {}) }, ask), ...M.marcEntrando(e, f.entraMarc, id, ctx) })) : [];
      // CR 508.4: entra atacando (sem declarar: não dispara "ataca"); quem controla escolhe quem ela ataca, entre os que poderia atacar
      const atk = f.atacando && e.turno.combate ? ent.map(p => soAs(f.atacando, p.id) ? M.escolherAtacado(e, p.ctrl, ask) : undefined) : [];
      // posta no campo por esta habilidade (Kodama: "if it wasn't put onto the battlefield with this ability"): e.postoAgora
      // vale durante a entrada (o gatilho de entrar olha na hora, 603.4); depois fica no objeto (id+ts)
      if (f.para === 'campo') ent.forEach((p, k) => { e.postoAgora = { fonte: ctx.este, id: p.id }; let o; const h = host.get(p.id); if (h && h.zona === 'campo') p = { ...p, conc: { o: h.id, ts: h.ts } }; try { o = M.aplicarEntrada(e, f.tiraTipo ? { ...p, anim: [{ tiraTipo: f.tiraTipo }] } : p); } finally { e.postoAgora = null; } if (o && h) o.concedida = false; if (o) o.postoPor = { fonte: ctx.este, ts: o.ts }; if (atk[k] && o) M.porAtacando(e, o, atk[k]); if (f.exilaAoSair && o && o.zona === 'campo') o.exilaAoSair = true; });   // desenterrar (702.84a)
      else for (const id of ids) M.mover(e, id, f.para, { topo: f.fundo === 'dono' ? noTopo(e, id, ask) : !f.fundo, pos: f.posicao });
      if (f.tramar) M.ficaTramada(e, ids); if (f.faceBaixo && f.para === 'exilio') for (const id of ids) { const X = e.objs[id]; if (X.zona === 'exilio') { X.faceBaixo = true; X.olham = []; } }   // 406.3: exilada virada para baixo, ninguém vê
      if (f.para === 'campo' && f.em && typeof f.em.alvo === 'number') ctx.alvos = ctx.alvos.map((g: AlvoEscolhido[]) => (g || []).map(a => a.o !== undefined && ids.includes(a.o) && e.objs[a.o].zona === 'campo' ? { ...a, ts: e.objs[a.o].ts } : a)); if (f.comEste && f.para === 'exilio') { const F = e.objs[ctx.este]; if (F) for (const id of ids) if (e.objs[id].zona === 'exilio') e.objs[id].exPor = { id: F.id, ts: (ctx.lki && ctx.lki.este && ctx.lki.este.ts) ?? F.ts, t: e.turno.n }; }   // "exiled with this" (607.2a); alvos: o alvo posto no campo segue sendo 'it' para os efeitos seguintes (marcador, pressa, atrasado: From the Rubble, Puppeteer Clique; 400.7)
      ctx.movidos = movidos(e, ids); if (f.para === 'campo' && ids.includes(ctx.este)) ctx.esteVoltou = e.objs[ctx.este].ts;   // 608.2c: 'este'
    },
  },
  // "look at target player's hand" (Gitaxian Probe): só informação no log; aleatorio + qtd 1 = "a card at random from" (Urza's Bauble)
  olharMao: { campos: ['aleatorio'], ok: f => f.aleatorio === undefined ? f.qtd === undefined : f.aleatorio === true && f.qtd === 1,
    fx(e: Estado, f: Efeito, ctx: Ctx) {   // ao acaso: o RNG da partida (como o descarte 701.9b)
      for (const j of jogsDe(e, f, ctx)) { const J = e.jogs[j], l = J.zonas.mao.slice(); if (f.aleatorio) { M.embaralhar(e, l); l.splice(1); } M.log(e, e.jogs[ctx.voce].nome, 'olha', f.aleatorio ? 'ao acaso na mão de' : 'a mão de', J.nome + ':', l.map(id => e.objs[id].n).join(', ') || '(vazia)'); }
    },
  },
  // CR 701.9: quem descarta escolhe; {ate:N|'qualquer'} = "descarte quantas quiser". As descartadas ficam lembradas
  // (conta 'lembrados': "draw that many", Neheb, Path of the Pyromancer) e "se descartar" (se.pagou) = ao menos uma.
  descartar: {
    campos: ['aleatorio', 'f'],   // f: só cartas que batem ("unless you discard an artifact card": Thirst for Knowledge)
    ok: f => [undefined, true].includes(f.aleatorio) && !(f.aleatorio && ateOk(f.qtd)) && [undefined, 'voce'].includes(f.decide) && (!f.f || M.filtroOk(f.f)),
    qtd: q => q === undefined || typeof q === 'number' || q === 'maoInteira' || (ateOk(q) && q.ate !== 'X') || (!ateOk(q) && qtdOk(q) && !dadoOk(q)),   // contagem (Honden: uma por Santuário seu)
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const por: any[] = [];
      for (const j of jogsDe(e, f, ctx)) {
        const M0 = e.jogs[j].zonas.mao, mao = f.f ? M0.filter(id => M.bate(e, e.objs[id], f.f, ctx)) : M0;
        if (f.qtd === 'maoInteira') { por.push([j, mao.slice()]); continue; }
        if (f.aleatorio) {                                          // CR 701.9b: ao acaso, com o RNG da partida
          const l = mao.slice(); M.embaralhar(e, l); por.push([j, l.slice(0, Math.min(qtdDe(e, f.qtd, ctx), l.length))]); continue;
        }
        const ate = ateOk(f.qtd);
        por.push([j, escolherN(ask, f.decide === 'voce' ? M.revelaMaoA(e, j, ctx.voce) : j, 'descartar', mao, Math.min(ate ? qtdDe(e, f.qtd, ctx) : qtdDe(e, f.qtd, ctx), mao.length), { podeMenos: ate, ctx: { op: 'descartar' } })]);
      }
      const feitas: any[] = [];
      for (const [j, ids] of por) feitas.push(...M.descartar(e, j, ids, { ask, efeito: true, porJog: ctx.voce }));
      ctx.lembrados = feitas; ctx.pagou = feitas.length > 0; ctx.resultado = feitas.length; ctx.movidos = movidos(e, feitas);   // em 'anterior': as descartadas ("if you discarded a nonland card", conivir 701.50a)
    },
  },
  revelarTopo: { fx(e, f, ctx) { const q = qtdDe(e, f.qtd, ctx); for (const j of jogsDe(e, f, ctx)) { const g = e.jogs[j].zonas.grimorio; const ids = topoDe(g, q); if (ids.length) M.log(e, e.jogs[j].nome, 'revela do topo', ids.map(id => e.objs[id].n).join(', ')); } } },   // CR 701.20: só mostra; quem pega é o efeito seguinte (topo: true)
  moer: { fx(e, f, ctx) {   // CR 701.13. Depois de mover: 'moe' por carta {id, j} e o lote 'moeGrupo' {ids, n} ("uma ou mais", Scorchbeast)
    const ids: any[] = []; let q = qtdDe(e, f.qtd, ctx);   // com alvos, {conta: {de: 'cada'}} = de cada jogador que mói (Riverchurn Monument)
    const total = (j: number) => M.moerTotal(e, j, q);   // 614.1a: "plus four instead", "twice that many" (estado/compras.ts)
    for (const j of jogsDe(e, f, ctx)) { if (ctx.cadaAtual === undefined) q = qtdDe(e, f.qtd, { ...ctx, cadaAtual: j }); const g = e.jogs[j].zonas.grimorio, qj = total(j); for (let i = 0; i < qj && g.length; i++) { const id = g[g.length - 1]; M.mover(e, id, 'cemiterio'); if (e.objs[id].zona === 'cemiterio') { ids.push(id); e.objs[id].moiT = { t: e.turno.n, ts: e.objs[id].ts }; } } }   // substituída para outra zona (Rest in Peace): não foi moída; moiT: filtro moidaNoTurno
    ctx.movidos = movidos(e, ids);                                   // "put a card from among them" (Ripples of Undeath: f.lembrada)
    if (M.evento && ids.length) { for (const id of ids) M.evento(e, { ev: 'moe', id, j: e.objs[id].dono }); M.evento(e, { ev: 'moeGrupo', ids, n: ids.length }); }
  } },

  // qtd 'tudo' = "sacrifica todas" (Living Death, sem escolha); {ate:N|'qualquer'} = "quantas quiser" (Scapeshift)
  sacrificar: {                                                     // CR 701.21: quem sacrifica escolhe
    campos: ['f', 'exceto', 'doCtrl'],   // doCtrl: "that player sacrifices it" — com em, quem controla o objeto sacrifica (Goblin Welder)
    qtd: q => qtdOk(q) || q === 'tudo' || (ateOk(q) && q.ate !== 'X'),
    // exceto: "sacrifica todas menos N" (Promise of Loyalty, Archfiend) ou "escolhe uma de cada tipo e sacrifica o resto"
    // (porTipo: Ajani; cada escolhida vale para um tipo só). Quem sacrifica escolhe as que ficam (o agente: as de menos valor vão).
    ok: f => (f.doCtrl === undefined || (f.doCtrl === true && f.em !== undefined)) && (f.exceto === undefined || (!!f.exceto && typeof f.exceto === 'object' && Object.keys(f.exceto).every(k => ['qtd', 'porTipo', 'marcaFicam', 'votoContra', 'poderMax'].includes(k)) && (!f.exceto.votoContra || typeof f.exceto.marcaFicam === 'string') && (Number.isInteger(f.exceto.qtd) !== Number.isInteger(f.exceto.poderMax)) && f.qtd === undefined
      && (f.exceto.porTipo === undefined || (Array.isArray(f.exceto.porTipo) && f.exceto.porTipo.every((t: unknown) => typeof t === 'string'))))),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const esc: any[] = [];
      if (f.em !== undefined) {                                     // "sacrifique-o(s)": os objetos ditos, se ainda estão no campo sob o controle de quem resolve (701.21a)
        for (const o of objsDe(e, f, ctx)) if (o.zona === 'campo' && (f.doCtrl || o.ctrl === ctx.voce) && !M.naoSacrificavel(e, o)) esc.push(o.id);
        ctx.resultado = esc.length; ctx.pagou ??= esc.length > 0; for (const id of esc) M.mover(e, id, 'cemiterio', { sac: true }); return;   // Riveteers
      }
      const ficam: number[] = [];   // cj: "cadaAtual" fora do repetirCada = quem sacrifica agora (Single Combat)
      for (const j of jogsDe(e, f, ctx)) { const cj = ctx.cadaAtual === undefined ? { ...ctx, cadaAtual: j } : ctx;
        const cand = M.objetosQue(e, { ...(f.f || {}), ctrl: 'voce', zona: 'campo' }, { ...ctx, voce: j }).filter(o => !M.naoSacrificavel(e, o)).map(o => o.id);
        if (f.exceto && f.exceto.porTipo) {
          const fica = new Set<number>(), dec = f.decide === 'voce' ? ctx.voce : j;   // "for each player, YOU choose" (Tragic Arrogance)
          for (const t of f.exceto.porTipo) {
            const ops = cand.filter(id => !fica.has(id) && M.temTipo(e, e.objs[id], t));
            for (let n = 0; n < f.exceto.qtd && ops.length; n++) { const v = ops.filter(id => !fica.has(id)); if (!v.length) break; fica.add(escolherN(ask, dec, 'manter', v, 1)[0]); }
          }
          esc.push(...cand.filter(id => !fica.has(id))); ficam.push(...fica);
          continue;
        }
        if (f.exceto && f.exceto.poderMax === undefined) { esc.push(...escolherN(ask, f.decide === 'voce' ? ctx.voce : j, 'sacrificar', cand, Math.max(0, cand.length - f.exceto.qtd))); { const sai = new Set(esc); ficam.push(...cand.filter(id => !sai.has(id))); } continue; }
        if (f.qtd === 'tudo' || f.exceto) { const r = M.ficamPorPoder(e, j, cand, f.exceto, ask); esc.push(...r.sai); ficam.push(...r.fica); continue; }
        esc.push(...escolherN(ask, j, 'sacrificar', cand, Math.min(qtdDe(e, f.qtd, cj), cand.length), { podeMenos: ateOk(f.qtd) }));
      }
      // marcaFicam/votoContra (Promise of Loyalty): o marcador vai antes do sacrifício (é a mesma ação, mas a ordem não muda nada);
      // "can't attack you … for as long as it has a vow counter": preso ao objeto (o mover zera o.voto), lido em combate.ts
      if (f.exceto && f.exceto.marcaFicam) for (const id of ficam) { const o = e.objs[id]; M.porMarcadores(e, o, f.exceto.marcaFicam, 1); if (f.exceto.votoContra) o.voto = { marc: f.exceto.marcaFicam, js: [...((o.voto && o.voto.js) || []), ctx.voce] }; }
      ctx.resultado = esc.length;                                   // "reveal … until X Zombies" (Empty the Laboratory)
      if (f.talvez ? !esc.length : ctx.pagou === undefined) ctx.pagou = esc.length > 0;   // "if you do" (Victimize); talvez sem nada: não (Braids)
      if (esc.length && !ctx.sacFx) ctx.sacFx = { id: esc[0], ts: e.objs[esc[0]].ts };   // a 1ª sacrificada do efeito (filtro tipoCartaEmComum, Braids)
      if (esc.length) ctx.sac = esc.map(id => M.lkiDe(e, e.objs[id])); for (const id of esc) M.mover(e, id, 'cemiterio', { sac: true });   // LKI
    },
  },
  embaralhar: { fx(e, f, ctx) { for (const j of jogsDe(e, f, ctx)) M.embaralhar(e, e.jogs[j].zonas.grimorio); } },
  buscar: {                                                         // CR 701.19 (pode não achar: 701.19b)
    // fica: acha e deixa no grimório para o efeito seguinte (em 'anterior') conjurar de lá ("search … and cast that card", Sunforger)
    campos: ['f', 'para', 'revelar', 'virada', 'destinos', 'noDe', 'tipoTerrenoComum', 'nomesDiferentes', 'ouCemiterio',
      'ouForaDoJogo', 'faceBaixo', 'fica', 'paraSe', 'vmTotal', 'decide'],   // vmTotal: Protean Hulk; decide 'voce': procura no de cada um (Jace, Architect)
    qtd: q => qtdOk(q) || (ateOk(q) && q.ate !== 'X') || ateContaOk(q),   // "any number of" (Ugin −11): {ate:'qualquer'}
    ok: f => M.paraSeBuscaOk(f) && [undefined, 'voce'].includes(f.decide) && !(f.decide && f.noDe) && (f.fica === undefined || (f.fica === true && !f.para && !f.destinos)) && (f.faceBaixo === undefined || (f.faceBaixo === true && f.para === 'exilio')) && (f.nomesDiferentes === undefined || f.nomesDiferentes === true) && ['mao', 'campo', 'cemiterio', 'grimorio', 'exilio', undefined].includes(f.para) && (!f.destinos || f.destinos.every((d: { para: string }) => ['mao', 'campo', 'cemiterio', 'grimorio'].includes(d.para))),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const plano: any[] = [], procurou: number[] = [];
      for (const j of jogsDe(e, f, ctx)) {
        const bloq = !f.noDe && j === ctx.voce && M.procuraBloqueada(e, j);
        if (bloq && !f.ouCemiterio && !f.ouForaDoJogo) { M.log(e, e.jogs[j].nome, 'não pode procurar no grimório'); continue; }   // Ashiok, Dream Render
        // noDe {alvo:N}: procura no grimório do jogador alvo (Knowledge Exploitation); quem escolhe é j
        const dono = f.noDe ? ((ctx.alvos[f.noDe.alvo] || [])[0] || {}).jog : j; if (dono === undefined || (f.noDe && ctx.ilegal && ctx.ilegal[f.noDe.alvo + ':0'])) continue; if (!bloq && dono === j) procurou.push(j);   const agente = f.noDe ? undefined : M.agenteBusca(e, j), quemEscolhe = agente ?? (f.decide === 'voce' ? ctx.voce : j);   // "whenever an opponent searches their library" (Archivist of Oghma; 701.19)
        // ouCemiterio: "search your library and/or graveyard" (Sanctum of All): as do cemitério do dono também valem
        const cand = [...(bloq ? [] : M.soNoTopo(e, j, dono, M.objetosQue(e, { ...f.f, zona: 'grimorio', dono: 'voce' }, { ...ctx, voce: dono }))),
          ...(['cemiterio', 'foraDoJogo'] as const).filter(z => z === 'cemiterio' ? f.ouCemiterio : f.ouForaDoJogo)   // ouForaDoJogo: 400.11
            .flatMap(z => M.objetosQue(e, { ...f.f, zona: z, dono: 'voce' }, { ...ctx, voce: dono }))].map(o => o.id);
        let pegou: number[];
        if (f.tipoTerrenoComum) {                                   // "that share a land type" (Myriad Landscape): as seguintes têm um tipo de terreno da 1ª
          const n = qtdDe(e, f.qtd, ctx), p1 = escolherN(ask, quemEscolhe, 'buscar', cand, Math.min(1, n), { podeMenos: true });
          const tt = p1.length ? (M.dadoDe(e, e.objs[p1[0]]).sub || []).filter((x: string) => SUB_TERRENO.has(x)) : [];
          pegou = p1.concat(p1.length ? escolherN(ask, quemEscolhe, 'buscar', cand.filter(id => id !== p1[0] && (M.dadoDe(e, e.objs[id]).sub || []).some((x: string) => tt.includes(x))), n - 1, { podeMenos: true }) : []);
        } else if (f.vmTotal !== undefined) pegou = M.porVmTotal(e, ask, quemEscolhe, cand, qtdDe(e, f.qtd, ctx), f, ctx, 'buscar');
        else pegou = escolherN(ask, quemEscolhe, 'buscar', cand, qtdDe(e, f.qtd, ctx), { podeMenos: true, ...(f.nomesDiferentes ? { distinto: (id: number) => e.objs[id].n } : {}) });
        if (agente !== undefined) for (const id of pegou) plano.push({ id, j, para: 'exilio', agente }); else if (f.destinos) {   // Cultivate
          let resto = pegou.slice();
          for (const d of f.destinos) {
            const vai = resto.length <= (d.qtd || 1) ? resto.slice() : escolherN(ask, quemEscolhe, 'destino', resto, d.qtd || 1, { ctx: { para: d.para } });
            resto = resto.filter(id => !vai.includes(id));
            for (const id of vai) plano.push({ id, j, para: d.para, virada: !!d.virada });
          }
        } else for (const id of pegou) plano.push({ id, j, ...M.destinoBusca(e, f, e.objs[id], ctx) });   // paraSe: busca.ts
      }
      const ent = plano.map(p => p.para === 'campo' ? M.decidirEntrada(e, p.id, p.j, { virada: p.virada }, ask) : null);
      for (const j of procurou) M.evento(e, { ev: 'procura', j });   // só depois de todas as perguntas: o processo repete o passo a cada resposta (pilha.ts)
      plano.forEach((p, k) => { if (ent[k]) M.aplicarEntrada(e, ent[k]); else if (!(f.fica && p.para === 'grimorio')) M.mover(e, p.id, p.para); });
      ctx.movidos = movidos(e, plano.map(p => p.id)); M.agentePermite(e, plano); if (f.faceBaixo) M.exilaVirada(e, plano);
    },
  },
  cavar: {   // olhar/revelar do topo (CR 701.16), pegar o que bate (pega {ate:'qualquer'} = "any number of"), o resto vai para outra zona
    campos: ['olha', 'pega', 'f', 'para', 'resto', 'revelar', 'virada', 'atacando', 'fundo', 'destinos', 'ateAchar', 'sobControle', 'aleatorio', 'comEste', 'umDeCada', 'faceBaixo', 'senao', 'entraMarc', 'contaResto', 'pegaAoAcaso', 'decide', 'restoMarc', 'deixaFundo', 'restoOu'],   // entraMarc: Throne of the Dead Three (masmorra), Turntimber Symbiosis
    talvezDentro: true,                                             // "you may put…": o resto vai para a zona dele mesmo se não pegar nada
    ok: f => {
      const Z = ['mao', 'campo', 'cemiterio', 'exilio'];
      if (f.aleatorio !== undefined && (f.aleatorio !== true || !f.resto)) return false; if (f.pegaAoAcaso && f.pega !== 1) return false;   // Getaway Barrel
      if (f.umDeCada !== undefined && !(f.umDeCada === true && M.umDeCadaOk(f) && f.pega && ateOk(f.pega))) return false;   // fx/topo.ts
      if (f.restoMarc !== undefined && !(typeof f.restoMarc === 'string' && f.resto === 'exilio')) return false;   // Karn, Scion of Urza
      if (f.ateAchar ? f.olha !== undefined || !M.filtroOk(f.ateAchar.f) || !qtdOk(f.ateAchar.qtd) || Object.keys(f.ateAchar).some(k => !['f', 'qtd', 'somaVm'].includes(k)) || ![undefined, true].includes(f.ateAchar.somaVm) : f.deixaFundo !== undefined ? f.olha !== undefined || !Number.isInteger(f.deixaFundo) || f.deixaFundo < 0 : !qtdOk(f.olha) || f.olha === undefined) return false;   // deixaFundo N: "all but the bottom N cards" (Jace, Reality Sculptor)   // abaixo: pegaAoAcaso só com pega 1 (Getaway Barrel)
      if (!(f.pega === 'tudo' || Number.isInteger(f.pega) || (ateOk(f.pega) && (Number.isInteger(f.pega.ate) || f.pega.ate === 'qualquer')))) return false;
      if (f.destinos ? !f.destinos.every((d: { para: string }) => (Z.includes(d.para) || d.para === 'grimorio') && Object.keys(d).every(k => ['para', 'qtd', 'virada'].includes(k))) || f.para !== undefined : f.pega !== 0 && !Z.includes(f.para)) return false;
      if ((f.resto !== undefined && ![...Z, 'grimorio'].includes(f.resto)) || !restoOuOk(f, Z)) return false;
      return (f.sobControle === undefined || f.sobControle === 'voce') && (f.senao === undefined || f.senao === 'mao');
    },
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const plano: any[] = [], resto: any[] = [];
      let pegos = 0;
      for (const j of jogsDe(e, f, ctx)) {
        const g = e.jogs[j].zonas.grimorio, c2 = { ...ctx, voce: j }, dec = f.decide === 'voce' ? ctx.voce : f.decide === 'controlador' ? ctrlEv(e, ctx) ?? j : f.decide === 'oponente' ? jogsDe(e, { op: 'cavar', quem: 'oponente' }, c2)[0] ?? j : j;   // dec: quem escolhe (Gonti; Karn, Scion of Urza)
        const bateEm = (filt: Filtro) => new Set(M.objetosQue(e, { ...filt, zona: 'grimorio', dono: 'voce' }, c2).map(o => o.id));
        let vistos;                                                 // do topo para baixo
        if (f.ateAchar) {                                           // revela até achar qtd que batem (o grimório pode acabar antes)
          const q = qtdDe(e, f.ateAchar.qtd, ctx), b = bateEm(f.ateAchar.f), vm = f.ateAchar.somaVm;   // somaVm: até a SOMA dos vm chegar a qtd
          vistos = []; let ach = 0;
          for (let i = g.length - 1; i >= 0 && ach < q; i--) { vistos.push(g[i]); if (b.has(g[i])) ach += vm ? M.dadoDe(e, e.objs[g[i]]).vm || 0 : 1; }
        } else vistos = topoDe(g, f.deixaFundo !== undefined ? g.length - f.deixaFundo : qtdDe(e, f.olha, ctx));   // deixaFundo
        if (!vistos.length) continue;
        if (f.revelar) M.log(e, e.jogs[j].nome, 'revela', vistos.map(id => e.objs[id].n).join(', '));
        const b = f.f ? bateEm(f.f) : null;
        const cand = vistos.filter(id => !b || b.has(id));
        let sobra = cand.slice();
        const tira = (ids: number[]) => { sobra = sobra.filter(id => !ids.includes(id)); };
        if (f.destinos) {                                           // Expressive Iteration: 1 na mão, 1 no exílio, o resto no fundo
          for (const d of f.destinos) {
            const vai = escolherN(ask, dec, 'destino', sobra, Math.min(d.qtd || 1, sobra.length), { podeMenos: !!f.talvez, ctx: { para: d.para } });
            tira(vai);
            for (const id of vai) plano.push({ id, j, para: d.para, virada: !!d.virada });
          }
        } else if (f.pega !== 0) {
          let vai;
          if (f.pega === 'tudo') vai = f.talvez && cand.length && ask!(dec, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'cavar' }).a === 'nao' ? [] : cand.slice(); else if (f.pegaAoAcaso) vai = cand.length ? [cand[Math.floor(M.aleat(e) * cand.length)]] : [];   // sorteada (Getaway Barrel)
          else { const n = typeof f.pega === 'number' ? f.pega : f.pega.ate === 'qualquer' ? cand.length : f.pega.ate; vai = escolherN(ask, dec, 'cavar', cand, Math.min(n, cand.length), { podeMenos: !!f.talvez || typeof f.pega !== 'number', ctx: { para: f.para, ...(dec !== j && f.decide === 'oponente' ? { paraOutro: true } : {}) }, ...(f.umDeCada ? { vagas: M.vagasCavar(e, f) } : {}) }); }
          tira(vai);
          for (const id of vai) plano.push({ id, j, para: f.para, virada: !!f.virada }); if (!vai.length) M.cavarSenao(e, f, j, vistos, plano, ask);
        }
        const pegou = new Set(plano.filter(p => p.j === j).map(p => p.id)); resto.push(...vistos.filter(id => !pegou.has(id)));
      }
      const ordR = M.ordemResto(f, ctx, ask, resto), ent = plano.map(p => p.para === 'campo' ? { ...M.decidirEntrada(e, p.id, f.sobControle === 'voce' ? ctx.voce : p.j, { virada: p.virada }, ask), ...M.marcEntrando(e, f.entraMarc, p.id, ctx) } : null);   // entraMarc: "onto the battlefield with N counters" (614.1c)
      const atk = f.atacando && e.turno.combate ? ent.map(p => p && M.escolherAtacado(e, p.ctrl, ask)) : [];   // 508.4: entra atacando (Winota)
      plano.forEach((p, k) => { if (p.para === 'grimorio') return; if (!ent[k]) return M.mover(e, p.id, p.para);
        const o = M.aplicarEntrada(e, ent[k]); if (atk[k] && o) M.porAtacando(e, o, atk[k]); });
      ctx.movidos = movidos(e, plano.map(p => p.id)); pegos = plano.length;
      if (f.faceBaixo && f.para === 'exilio') for (const p of plano) { const X = e.objs[p.id]; if (X.zona === 'exilio') { X.faceBaixo = true; X.olham = [f.decide === 'controlador' ? ctrlEv(e, ctx) ?? ctx.voce : ctx.voce]; } }   // 406.3: olhou e exilou virada: só quem olhou continua vendo
      if (f.comEste && f.para === 'exilio') { const F = e.objs[ctx.este]; if (F) for (const p of plano) if (e.objs[p.id].zona === 'exilio') e.objs[p.id].exPor = { id: F.id, ts: (ctx.lki && ctx.lki.este && ctx.lki.este.ts) ?? F.ts, t: e.turno.n }; }   // "exile those cards" ... "a card exiled with Lobelia" (607.2a)
      if (f.resto) {   // de volta ao topo: na mesma ordem (uma das ordens que a regra deixa); restoOu: "you may put it into your graveyard" (Gathering Stone)
        const r = f.resto === 'grimorio' && !f.fundo ? ordR.slice().reverse() : ordR;   // ordR: perguntada antes de mexer
        if (f.aleatorio) M.embaralhar(e, r);                        // "in a random order" (Thassa's Oracle)
        for (const id of r) { const z = f.restoOu && ask!(ctx.voce, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'cavar', para: f.restoOu, id }).a === 'sim' ? f.restoOu : f.resto, x = M.mover(e, id, z === 'fundo' ? 'grimorio' : z, { topo: !f.fundo && z !== 'fundo' }); if (f.restoMarc && x && x.zona === 'exilio') M.porMarcadores(e, x, f.restoMarc, 1); }
      }
      for (const p of plano) if (p.para === 'grimorio') { const g = e.jogs[p.j].zonas.grimorio, k = g.indexOf(p.id); if (k >= 0) { g.splice(k, 1); g.push(p.id); } }   // destino grimório = fica no topo (fim da lista), depois do resto ir ao fundo
      ctx.resultado = f.contaResto ? resto.filter(id => e.objs[id].zona === 'cemiterio').length : pegos;   // Dihada −3: um Tesouro por carta no cemitério
    },
  },
  videncia: {   // CR 701.22: olha N, põe qualquer número no fundo; decide 'voce': você olha e decide (Jace TMS +2)
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const q = qtdDe(e, f.qtd, ctx);
      const fundo: any[] = [];
      for (const j of jogsDe(e, f, ctx)) {
        const g = e.jogs[j].zonas.grimorio, topo = topoDe(g, q), dec = f.decide === 'voce' ? ctx.voce : j;
        fundo.push(...topo.filter(id => ask!(dec, 'videncia', [{ a: 'topo', id }, { a: 'fundo', id }], {}).a === 'fundo'));
        if (q > 0) M.evento(e, { ev: 'videncia', j }); }   // 701.22b: vidência 0 não dispara (o gatilho espera em pend)
      for (const id of fundo) M.mover(e, id, 'grimorio', { topo: false });
    },
  },
  vigiar: {                                                         // CR 701.25: olha N, põe qualquer número no cemitério e o resto de volta no topo
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const q = qtdDe(e, f.qtd, ctx);
      for (const j of jogsDe(e, f, ctx)) {
        const g = e.jogs[j].zonas.grimorio, topo = topoDe(g, q);
        const cem = topo.filter(id => ask!(j, 'vigiar', [{ a: 'topo', id }, { a: 'cemiterio', id }], {}).a === 'cemiterio');
        for (const id of cem) M.mover(e, id, 'cemiterio'); ctx.movidos = movidos(e, cem);   // lembrada: Chandra; o resto fica no topo, na mesma ordem
        M.log(e, e.jogs[j].nome, 'vigia', q, cem.length ? '(' + cem.length + ' ao cemitério)' : '');
        if (q > 0) M.evento(e, { ev: 'vigia', j }); }   // 701.25c: vigiar 0 não dispara
    },
  },
  // esconderijo N (CR 702.75a): gatilho de entrar da palavra-chave (gatilhos.ts). Olha os N do topo, exila um virado
  // para baixo ligado a esta permanente (exPor: "the exiled card" das outras habilidades dela, 607.2a → filtro
  // exiladaPorEste) e o resto vai para o fundo em ordem aleatória. Só o gatilho que o motor cria.
  esconder: {
    ok: () => false,
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const J = e.jogs[ctx.voce], g = J.zonas.grimorio, top = g.slice(Math.max(0, g.length - (f.qtd || 0))).reverse();
      if (!top.length) return;
      const [esc] = escolherN(ask, ctx.voce, 'escolherCarta', top, 1, { ctx: { op: 'esconder' } });   // pergunta antes de mexer
      const F = e.objs[ctx.este], ts = (ctx.lki && ctx.lki.este && ctx.lki.este.ts) ?? (F && F.ts);
      const x = M.mover(e, esc, 'exilio'); x.exPor = { id: ctx.este, ts }; x.faceBaixo = true; x.olham = [ctx.voce];   // 702.75a: você pode olhar
      const resto = top.filter(id => id !== esc); M.embaralhar(e, resto);
      for (const id of resto) M.mover(e, id, 'grimorio', { topo: false });
      M.log(e, J.nome, 'esconde 1 de', top.length);
    },
  },
} satisfies Record<string, Manipulador>);
