// src/motor/fx/permanentes.ts — biblioteca de efeitos: mudar permanentes: modificar, controle, animar, fichas, cópia, virar, transformar, anexar (CR 613, 701, 111).
// Cada chave é um `op` do formato RX; M.executar (efeitos.ts) chama H[op].fx. Ver src/motor/MAPA.md.
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj, type Estatica, type Subst, type Gatilho, type Quantidade, type PalavraChave,
  type Atacante, type Combate } from '../nucleo';
import { H, dentroObj, dadoOk, ateOk, qtdOk, emOk, tipoSubst, movidos, objsDe, jogsDe, qtdDe, habilDeOk, ganhoOk, gatSempre, modTipoOk, coresDoAnterior, naoPerdeGanho, EST_REGRA, tempEstOk, desviradas, escolherAte, escolherN, copiaDe } from '../efeitos';
const SERVO = { n: 'Servo', tipos: ['Artifact', 'Creature'], sub: ['Servo'], pt: [1, 1], cores: '', vm: 0 };

Object.assign(H, {
  // "X ganha +N/+N e/ou palavra-chave até o fim do turno" (CR 611.2): números e conjunto afetado presos na resolução
  // (611.2c: quem entrar depois não ganha); vale enquanto o mesmo objeto estiver no campo; a limpeza tira (514.2).
  // Por ora só 'fimDoTurno' e P/R/palavra-chave sem parâmetro; habilidade, tipo e estática dadas = próxima volta.
  // est: estáticas dadas até o fim do turno; por ora só deveBloquear afeta 'este' (509.1c), com atacante 'doEvento' =
  // bloqueia aquela criatura (presa na resolução: Fighter Class, Tolsimir); sem ele, bloqueia se puder (Brutal Hordechief)
  // sub/cores: "it's a black Zombie / becomes a Demon in addition to its other colors and types" (camadas 4 e 5,
  // o.anim preso ao objeto, sem prazo: 611.2a). habil.gat com dura 'sempre': habilidade disparada ganha enquanto o
  // objeto estiver no campo (o.ganhos.gatS; o mover zera) — Rivaz, Clavileño.
  modificar: {
    campos: ['p', 'r', 'kw', 'dura', 'est', 'habil', 'gat', 'sub', 'cores', 'trocaCor', 'habilDe'],
    qtd: q => q === undefined,
    ok: f => f.habilDe !== undefined ? habilDeOk(f) : naoPerdeGanho(f) ? f.em !== undefined && Object.keys(f).every(k => ['op', 'em', 'dura', 'est'].includes(k))
      : f.sub !== undefined || f.cores !== undefined || gatSempre(f) ? modTipoOk(f) : (f.dura === 'enquantoNoCampo' && f.habil !== undefined ? ganhoOk(f) && f.gat === undefined : f.habil === undefined && (f.dura === 'fimDoTurno' || (['sempre', 'proximoTurnoSeu', 'enquantoNoCampo'].includes(f.dura) && !(f.est || []).length && f.gat === undefined)) && f.em !== undefined && (f.p !== undefined || f.r !== undefined || (f.kw || []).length > 0 || (f.est || []).length > 0 || (f.gat || []).length > 0)
      && (f.gat === undefined || (Array.isArray(f.gat) && f.gat.every(g => M.gatOk(g))))   // "ganha 'quando morrer, …'" até o fim do turno (Demonic Gifts)
      && [f.p, f.r].every(q => q === undefined || (qtdOk(q) && !dadoOk(q))) && M.kwListaOk(f.kw)
      && (f.est || []).every((s: Estatica) => s.afeta === 'este' && (s.modo === 'deveBloquear' ? Object.keys(s).every(k => ['modo', 'afeta', 'atacante', 'voceEscolhe'].includes(k)) && (s.atacante === undefined || s.atacante === 'doEvento')
        : EST_REGRA.includes(s.modo) && Object.keys(s).every(k => ['modo', 'afeta'].includes(k))))),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      if (f.habilDe !== undefined) {   // "gains all activated abilities of target creature until end of turn" (Quicksilver Elemental): as que o alvo tem agora
        const ia = f.habilDe.alvo, a = (ctx.alvos[ia] || [])[0], T = a && !(ctx.ilegal && ctx.ilegal[ia + ':0']) ? e.objs[a.o] : null, F = e.objs[ctx.este];
        if (!T || T.zona !== 'campo' || !F || F.zona !== 'campo') return;
        const atv = M.atvDe(e, T);
        if (atv.length) F.ganhos = { ...(F.ganhos || {}), atvT: [...((F.ganhos && F.ganhos.atvT) || []), ...atv] };   // sai na limpeza (514.2) ou ao mudar de zona
        return;
      }
      if (naoPerdeGanho(f)) {                                       // "It gains 'You can't lose the game…'" (Book of Exalted Deeds): sem prazo, o mover zera
        for (const o of objsDe(e, f, ctx).filter(o => o.zona === 'campo')) o.ganhos = { ...(o.ganhos || {}), est: [...((o.ganhos && o.ganhos.est) || []), ...f.est] };
        return;
      }
      if (gatSempre(f) && f.em === 'doEvento' && ctx.ev) for (const o of [e.objs[ctx.ev.id]]) if (o && o.zona === 'pilha' && !o.hab && (ctx.ev.ts === undefined || o.ts === ctx.ev.ts)) o.gatPilha = [...(o.gatPilha || []), ...f.habil.gat];   // a mágica: a permanente que ela vira tem (Rivaz)
      // "target instant or sorcery card in your graveyard gains flashback until end of turn" (Flashback, Snapcaster Mage):
      // a carta no cemitério, presa por id+ts no e.efTemp; custo = o custo de mana dela (lido no flashDe, pilha.ts)
      const noCem = objsDe(e, f, ctx).filter(o => o.zona === 'cemiterio');
      if (noCem.length && (f.kw || []).length === 1 && f.kw[0].k === 'flashback' && !f.kw[0].custo && f.dura === 'fimDoTurno')
        (e.efTemp || (e.efTemp = [])).push({ ctrl: ctx.voce, est: [{ modo: 'darFlashback' }], este: null, ids: noCem.map(o => ({ id: o.id, ts: o.ts })), fim: 'turno', ts: ++e.ts });
      // a mágica conjurada (doEvento na pilha) que ganha só palavra-chave até o fim do turno: a permanente que ela vira a
      // mantém (M.mover passa o ts; Tyvar Kell, emblema: "it gains haste until end of turn"; Arena of Glory)
      const naPilha = f.em === 'doEvento' && f.dura === 'fimDoTurno' && (f.kw || []).length > 0 && f.p === undefined && f.r === undefined && !f.est && !f.gat && !f.sub && !f.cores && !f.habil;
      const os = (naPilha && ctx.ev && (ctx.ev.ev === 'conjura' || ctx.ev.ev === 'copia') ? objsDe(e, { ...f, de: 'pilha' }, ctx) : objsDe(e, f, ctx)).filter(o => o.zona === 'campo' || (naPilha && o.zona === 'pilha' && !o.hab)); if (!os.length) return;
      if (f.sub !== undefined || f.cores !== undefined || gatSempre(f)) {
        for (const o of os) {
          if (f.sub || f.cores) (o.anim || (o.anim = [])).push({ ts: o.ts, sub: f.sub, ...(f.trocaCor ? { cores: f.cores } : { maisCores: f.cores }), fim: f.dura === 'fimDoTurno' ? 'turno' : null });
          if (gatSempre(f)) o.ganhos = { ...(o.ganhos || {}), gatS: [...((o.ganhos && o.ganhos.gatS) || []), ...f.habil.gat] };
        }
        e.vCamada = (e.vCamada || 0) + 1;
        if (f.p === undefined && f.r === undefined && !(f.kw || []).length) return;
      }
      if (f.dura === 'enquantoNoCampo' && f.habil) {                            // habilidade ganha enquanto no campo (o mover zera o.ganhos)
        for (const o of os) o.ganhos = { atv: [...((o.ganhos && o.ganhos.atv) || []), ...f.habil.atv] };
        return;
      }
      // número direto: −4/−4 não vira 0; {conta, mult:-1} = −X/−X (Toxic Deluge, Olivia's Wrath): conta positiva, sinal depois
      const n = (q: Quantidade) => q === undefined ? 0 : typeof q === 'number' ? q
        : q && q.mult < 0 && !q.soma ? -qtdDe(e, { ...q, mult: -q.mult }, ctx) : qtdDe(e, q, ctx), p = n(f.p), r = n(f.r);
      const ev = ctx.ev, at = ev && e.objs[ev.id];
      if ((f.gat || []).length) { for (const o of os) o.ganhos = { ...(o.ganhos || {}), gat: [...((o.ganhos && o.ganhos.gat) || []), ...f.gat] }; e.vCamada = (e.vCamada || 0) + 1; }   // sai na limpeza (514.2) ou ao mudar de zona
      const regra = (f.est || []).filter((s: Estatica) => EST_REGRA.includes(s.modo));   // "não pode ser bloqueada até o fim do turno": e.efTemp com os objetos presos (611.2c)
      if (regra.length) (e.efTemp || (e.efTemp = [])).push({ ctrl: ctx.voce, est: regra.map((s: Estatica) => ({ modo: s.modo })), este: null, ids: os.map(o => ({ id: o.id, ts: o.ts })), fim: 'turno', ts: ++e.ts });
      const est = (f.est || []).filter((s: Estatica) => s.modo === 'deveBloquear').map((s: Estatica) => ({ modo: s.modo, atk: s.atacante === 'doEvento' ? (at && at.zona === 'campo' ? { id: at.id, ts: at.ts } : { id: -1, ts: -1 }) : null, ...(s.voceEscolhe ? { escolhe: ctx.voce } : {}) }));
      if (f.p === undefined && f.r === undefined && !(f.kw || []).length && !est.length) return;
      (e.temp || (e.temp = [])).push({ ids: os.map(o => ({ id: o.id, ts: o.ts })), p, r, kw: (f.kw || []).map((k: PalavraChave) => k.de === 'escolhido' && ctx.escolha && ctx.escolha.cor ? { ...k, de: ctx.escolha.cor } : k.de === 'coresDoAnterior' ? { ...k, de: coresDoAnterior(e, ctx) } : k).filter((k: PalavraChave) => k.de !== ''), ...(est.length ? { est } : {}), ...(f.dura !== 'fimDoTurno' ? { sempre: true } : {}), ...(f.dura === 'proximoTurnoSeu' ? { ate: ctx.voce } : {}), ts: ++e.ts });   // sempre/enquantoNoCampo: preso ao objeto (ts); até o seu próximo turno: sai no desvirar (masmorras.ts)
    },
  },
  // CR 613.1b: ganhar o controle (camada 2, M.recalcCtrl). Sem dura = sempre (611.2a); enquantoNoCampo: sem a fonte, nada (611.2b).
  ganharControle: {
    campos: ['dura'],
    qtd: q => q === undefined,
    ok: f => (f.quem === 'oponente' ? !f.dura : [undefined, 'voce'].includes(f.quem)) && [undefined, 'sempre', 'fimDoTurno', 'enquantoNoCampo'].includes(f.dura)
      && !!f.em && (typeof f.em.alvo === 'number' || f.em === 'este' || (!!f.em.todos && M.filtroOk(f.em.todos))),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask?) {   // quem 'oponente': "an opponent gains control of this" (Wishclaw Talisman)
      const os = objsDe(e, f, ctx).filter(o => o.zona === 'campo'), F = e.objs[ctx.este];
      const fonte = F && F.zona === 'campo' && F.ctrl === ctx.voce ? { id: F.id, ts: F.ts, j: ctx.voce } : null;
      const j = !os.length || (f.dura === 'enquantoNoCampo' && !fonte) ? undefined : f.quem === 'oponente' ? M.escolherOponente(e, ctx, ask) : ctx.voce;
      if (j === undefined) return;
      for (const o of os) { if (o.ctrl0 === undefined) o.ctrl0 = o.ctrl; (e.ctrlEf || (e.ctrlEf = [])).push({ id: o.id, ts: o.ts, j, fim: f.dura === 'fimDoTurno' ? 'turno' : f.dura === 'enquantoNoCampo' ? fonte : 'nunca' }); }
      M.recalcCtrl(e);
    },
  },
  // "change the text of that creature by replacing all instances of one creature type with Vampire" (New Blood; CR 612.1, 612.2):
  // camada 3 (613.1c), preso ao objeto (o.texto, mesmo ts) e sem duração. Quem resolve escolhe o tipo trocado (as opções são
  // os tipos de criatura que aparecem no texto/linha de tipo dele); o M.dadoDe troca a palavra em tudo (sub, filtros, fichas)
  trocarTexto: {
    campos: ['novoTipo'],
    qtd: q => q === undefined,
    ok: f => typeof f.novoTipo === 'string' && !!f.em && typeof f.em.alvo === 'number' && (f.quem === undefined || f.quem === 'voce'),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      for (const o of objsDe(e, f, ctx).filter(x => x.zona === 'campo')) {
        const ops = M.tiposNoTexto(e, o).filter((t: string) => t !== f.novoTipo).map((v: string) => ({ a: 'tipo', v }));
        if (!ops.length) continue;                                     // nenhuma palavra de tipo de criatura: trocar não muda nada
        const r = ask!(ctx.voce, 'escolha', ops, { o: 'trocaTexto', id: o.id, para: f.novoTipo, fonte: (e.objs[ctx.este] || {}).n });
        (o.texto || (o.texto = [])).push({ ts: o.ts, de: r.v, para: f.novoTipo });
        M.log(e, e.jogs[ctx.voce].nome, 'troca o texto de', o.n + ':', r.v, '→', f.novoTipo);
      }
    },
  },
  // estáticas de regra que valem até o fim do turno ou até o próximo turno de quem fez (CR 611.2b): e.efTemp (estado.ts)
  efeitoTemporario: {
    campos: ['dura', 'est', 'subst', 'emblema', 'gat', 'proximaMagica'],
    qtd: q => q === undefined,
    ok: f => (f.quem === undefined || f.quem === 'voce') && (f.dura === 'fimDoTurno' || f.dura === 'proximoTurnoSeu' || f.dura === 'sempre')
      && (f.em === undefined || f.em === 'este' || f.em === 'anterior' || (f.em && typeof f.em.alvo === 'number')) && ((f.est || []).length + (f.subst || []).length + (f.gat || []).length) > 0
      && (f.est || []).every((s: Estatica) => tempEstOk(s, f)) && (f.subst || []).every((s: Subst) => f.proximaMagica ? s.ev === 'anulada' && M.substOk(s) && Object.keys(s.quem).length === 1 : tipoSubst(s) === 'dano' && M.substOk(s) && !(s.quem && s.quem.este))
      && (!f.proximaMagica || (f.em === undefined && !(f.gat || []).length && f.dura === 'fimDoTurno'
        && (!(f.est || []).length || (!(f.subst || []).length && f.est.every((s: Estatica) => s.modo === 'conjurarComLampejo')))))   // "the next spell of the chosen type … as though it had flash" (Progenitor's Icon)
      && (f.gat || []).every((g: Gatilho) => (f.em === undefined || (typeof f.em === 'object' && !!g.quem && g.quem.lembrada === true)) && M.gatOk(g) && !(g.quem && g.quem.este)),   // em alvo + quem lembrada: "sempre que uma delas…" (Tamiyo +1)
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const F = e.objs[ctx.este], este = F && F.zona === 'campo' && (!ctx.lki.este || F.ts === ctx.lki.este.ts) ? { id: F.id, ts: F.ts } : null;
      const ids = f.em === undefined ? null : objsDe(e, f, ctx).map(o => ({ id: o.id, ts: o.ts }));
      if (ids && !ids.length) return;                                // alvo ilegal: nada a afetar (608.2b)
      // gat: habilidade disparada do emblema (114.4) ou "neste turno, sempre que…" (603.7a, Forth Eorlingas): M.evento (gatilhos.ts) a dispara sem objeto
      const D = F || e.objs[ctx.item], n = f.emblema ? 'Emblema (' + (D ? D.n : '?') + ')' : D ? D.n : '?';
      const subst = (f.subst || []).map((x: Subst) => x.jog === 'doEvento' ? { ...x, _j: ctx.ev && ctx.ev.jog } : x).filter((x: Subst) => !(x.jog === 'doEvento' && x._j === undefined));
      for (const s of (f.est || []).filter((x: Estatica) => x.modo === 'ptDefinido')) {   // 611.2c: o conjunto fica preso na resolução
        const os = M.objetosQue(e, { zona: 'campo', ...s.afeta }, ctx).filter(o => o.zona === 'campo');
        if (os.length) (e.temp || (e.temp = [])).push({ ids: os.map(o => ({ id: o.id, ts: o.ts })), p: 0, r: 0, kw: [], base: [s.pBase, s.rBase], ts: ++e.ts });
      }
      if (!(f.est || []).some((x: Estatica) => x.modo !== 'ptDefinido') && !subst.length && !(f.gat || []).length) return;
      (e.efTemp || (e.efTemp = [])).push({ ctrl: ctx.voce, est: (f.est || []).filter((x: Estatica) => x.modo !== 'ptDefinido'), subst, gat: f.gat || [], n, este, ids, ...(f.proximaMagica ? { proxMag: true, mag: null } : {}), fim: f.dura === 'fimDoTurno' ? 'turno' : f.dura === 'sempre' ? 'nunca' : ctx.voce, ts: ++e.ts });   // 'sempre': resto da partida / emblema (114)
    },
  },
  // CR 613.1d/613.4b: vira um P/R com tipos (camada 4 e 7b), "além dos outros tipos". Preso ao objeto (o.anim, mesmo ts);
  // fimDoTurno sai na limpeza (514.2). Os números são lidos na resolução (611.2c). Lido no M.dadoDe (estado.ts).
  animar: {
    campos: ['p', 'r', 'tipos', 'sub', 'kw', 'cores', 'dura', 'todosTipos', 'tiraKw', 'habil', 'soSub', 'super'],   // super: "becomes a legendary …" (Cacophony Unleashed)
    qtd: q => q === undefined,
    // habil: só gatilhos, só até o fim do turno (Den of the Bugbear: "e ganha 'sempre que ataca, …'"): vão para o.ganhos.gat, que a limpeza zera (514.2)
    ok: f => f.em !== undefined && (f.soSub === undefined || (f.soSub === true && (f.sub || []).length > 0)) && (f.habil === undefined || (f.dura === 'fimDoTurno' && !!f.habil && Object.keys(f.habil).every(k => k === 'gat') && Array.isArray(f.habil.gat) && f.habil.gat.every((g: Gatilho) => M.gatOk(g)))) && (f.dura === 'fimDoTurno' || f.dura === 'sempre' || (f.dura === 'enquantoNoCampo' && !f.habil)) && (f.p === undefined) === (f.r === undefined)
      && [f.p, f.r].every(q => q === undefined || (qtdOk(q) && !dadoOk(q))) && M.kwListaOk(f.kw) && M.kwListaOk(f.tiraKw) && (f.todosTipos === undefined || f.todosTipos === true)
      && (f.p !== undefined || (f.tipos || []).length > 0 || (f.sub || []).length > 0 || (f.kw || []).length > 0 || (f.tiraKw || []).length > 0),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const os = objsDe(e, f, ctx).filter(o => o.zona === 'campo'); if (!os.length) return;
      const F0 = e.objs[ctx.este] && e.objs[ctx.este].zona === 'campo' ? e.objs[ctx.este] : null;
      if (f.dura === 'enquantoNoCampo' && !F0) return;                  // a fonte já saiu: a duração acabou antes de começar (611.2b)
      const n = (q: Quantidade) => typeof q === 'number' ? q : qtdDe(e, q, ctx);
      const pt = f.p !== undefined ? [n(f.p), n(f.r)] : undefined;
      for (const o of os) {
        // todosTipos (Mirror Entity, 205.3m): "ganha todos os tipos de criatura" = metamorfo dado (lido em tiposCriatura)
        const kw = f.todosTipos ? [...(f.kw || []), { k: 'metamorfo' }] : f.kw;
        (o.anim || (o.anim = [])).push({ ts: o.ts, tipos: f.tipos, sub: f.sub, soSub: !!f.soSub, ...(f.super ? { super: f.super } : {}), pt, kw, cores: f.cores, ...(f.tiraKw ? { tiraKw: f.tiraKw.map((x: PalavraChave) => x.k) } : {}), fim: f.dura === 'fimDoTurno' ? 'turno' : null, tE: ++e.ts, ...(f.dura === 'enquantoNoCampo' && F0 ? { src: { id: F0.id, ts: F0.ts, ctrl: ctx.voce } } : {}) });   // src: "for as long as you control [fonte]" (Welcome to . . . I)
        if (f.habil) o.ganhos = { ...(o.ganhos || {}), gat: [...((o.ganhos && o.ganhos.gat) || []), ...f.habil.gat] };   // 613.1f
        M.log(e, o.n, 'vira', [pt ? pt.join('/') : '', ...(f.sub || []), ...(f.tipos || [])].filter(Boolean).join(' '));
      }
      e.vCamada = (e.vCamada || 0) + 1;
    },
  },
  // miríade (CR 702.116a): para cada oponente que não é o defensor, pode criar uma ficha cópia desta, virada e atacando
  // esse jogador ou um planeswalker que ele controla (escolherAtacado com soDe: também batalha que ele protege); as fichas
  // são exiladas no fim do combate (gatilho atrasado). Pergunta tudo antes de mexer (o processo roda de novo a cada pergunta).
  miriade: {
    ok: () => false,                                                // só o gatilho da palavra-chave (gatilhos.ts)
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const o = e.objs[ctx.este], C = e.turno.combate; if (!o || o.zona !== 'campo' || !C) return;
      const a = C.atk.find((x: Atacante) => x.id === o.id), def = a ? a.def : undefined;
      const quem = M.vivos(e).filter(j => j !== ctx.voce && j !== def)
        .filter(j => ask!(ctx.voce, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'miriade', jog: j }).a === 'sim');
      if (!quem.length) return;
      const onde = quem.map(j => M.escolherAtacado(e, ctx.voce, ask || ((_j, _t, ops) => ops[0]), j) || { jog: j });   // 702.116a: "that player or a planeswalker they control"
      const tok = copiaDe(e, { copiaDe: 'este' }, ctx); if (!tok) return;
      const criadas: any[] = [];
      quem.forEach((_j, i) => { for (const t of M.criarFichas(e, ctx.voce, tok, 1, { virada: true })) { M.porAtacando(e, t, onde[i]); criadas.push({ id: t.id, ts: t.ts }); } });
      H.gatilhoAtrasado.fx(e, { quando: { ev: 'fase', passo: 'fimCombate', deQuem: 'voce', nesteTurno: true, fx: [{ op: 'exilar', em: 'criadas' }] } }, { ...ctx, criadas });
    },
  },
  // soulbond (CR 702.95a): "you may pair this creature with another unpaired creature" — ao resolver, esta (a fonte) e a
  // outra têm de estar no campo, ser criaturas suas e sem par (702.95b: senão nada); em 'doEvento' = a que entrou, senão escolhe.
  parear: {
    ok: f => f.em === undefined || f.em === 'doEvento',
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const F = e.objs[ctx.este], j = ctx.voce;
      const livre = (o: Obj) => !!o && o.zona === 'campo' && o.ctrl === j && M.temTipo(e, o, 'Creature') && !M.parDe(e, o);
      if (!livre(F) || (ctx.lki && ctx.lki.este && F.ts !== ctx.lki.este.ts)) return;
      const cand = f.em === 'doEvento' ? objsDe(e, f, ctx).filter(o => o.id !== F.id && livre(o))
        : e.campo.map(id => e.objs[id]).filter(o => o.id !== F.id && livre(o));
      if (!cand.length) return;
      const r = ask!(j, 'parear', [...cand.map(o => ({ a: 'parear', id: o.id })), { a: 'nenhum' }], { id: F.id });
      if (r.a !== 'parear') return; M.parear(e, F, e.objs[r.id]);
    },
  },
  // "you may have this become a copy of [fonte] (until end of turn), except its name is … (and it has this ability)"
  // CR 707.2/707.9b: o objeto passa a ter os valores copiáveis da fonte (camada 1, o.clone); dura fimDoTurno volta ao
  // que era (o.clone0) na limpeza (turno.ts). Só 'em: este' no campo, a fonte no campo (Sunfrill Imitator, Sarkhan).
  copiarPermanente: {
    campos: ['fonte', 'mantemNome', 'mantemGat', 'super', 'dura'],
    ok: f => f.em === 'este' && f.fonte !== undefined && emOk(f.fonte) && (f.dura === undefined || f.dura === 'fimDoTurno')
      && (f.super === undefined || (Array.isArray(f.super) && f.super.every(x => typeof x === 'string'))),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const O = e.objs[ctx.este];
      if (!O || O.zona !== 'campo' || (ctx.lki && ctx.lki.este && O.ts !== ctx.lki.este.ts)) return;
      const S = objsDe(e, { em: f.fonte }, ctx).find(x => x.zona === 'campo' && x.id !== O.id);
      if (!S) return;
      const { faces, forma, ...base } = M.dadoBase(e, S), meu = O.ficha || M.carta(O.n);
      const clone = { ...base, n: f.mantemNome ? O.n : base.n || S.n,
        ...(f.super ? { super: [...new Set([...(base.super || []), ...f.super])] } : {}),
        ...(f.mantemGat ? { gat: [...(base.gat || []), ...(meu.gat || [])] } : {}) };
      if (f.dura === 'fimDoTurno') { if (O.cloneFim !== 'turno') O.clone0 = O.clone || null; O.cloneFim = 'turno'; } else { O.clone0 = null; O.cloneFim = null; }
      O.clone = clone; e.vCamada = (e.vCamada || 0) + 1;
      M.log(e, e.jogs[O.ctrl].nome, O.n, 'vira cópia de', S.n, f.dura === 'fimDoTurno' ? '(até o fim do turno)' : '');
    },
  },
  ficha: {                                                          // CR 111
    campos: ['token', 'virada', 'atacando', 'porJogadorAtacado', 'bloqueando'],
    ok: f => (!f.token || !Array.isArray(f.token.pt) || f.token.pt.every((x: Quantidade) => typeof x === 'number' || qtdOk(x))) && ((f.porJogadorAtacado === undefined || (f.porJogadorAtacado === true && f.atacando === true)) && (f.atacando === undefined || (f.atacando === true && f.virada === true)) && !f.token || f.token.copiaDe === undefined || f.token.copiaDe === 'doEvento' || f.token.copiaDe === 'este' || f.token.copiaDe === 'sacrificada' || f.token.copiaDe === 'equipada' || (f.token.copiaDe === 'cadaAtual' && dentroObj > 0) || (typeof f.token.copiaDe === 'object' && (typeof f.token.copiaDe.alvo === 'number' || (!!f.token.copiaDe.um && Object.keys(f.token.copiaDe).length === 1 && M.filtroOk(f.token.copiaDe.um)))))
      && (!f.token || !f.token.gat || f.token.gat.every((g: Gatilho) => M.gatOk(g))),   // a habilidade desencadeada da ficha também tem que ser lida (Munitions, Elemental do Wildfire Awakener)
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const q = qtdDe(e, f.qtd, ctx), hosp = M.hospedeFicha(e, f, ctx); if (hosp === false) return;   // token.anexadaA: fx/anexada.ts
      let tok = f.token && f.token.copiaDe !== undefined ? copiaDe(e, f.token, ctx) : f.token;
      if (!tok) return;
      if (Array.isArray(tok.pt) && tok.pt.some((x: Quantidade) => typeof x !== 'number')) tok = { ...tok, pt: tok.pt.map((x: Quantidade) => typeof x === 'number' ? x : Math.max(0, qtdDe(e, x, ctx))) };   // "X/X", "P/R igual a…": vale ao criar (Skullspore Nexus, Assemble the Entmoot)
      // "para cada jogador que você está atacando, crie … virada e atacando aquele jogador" (Soaring Lightbringer, 506.2)
      if (f.porJogadorAtacado) {
        const C: Combate | null = e.turno.combate; if (!C) return;
        const defs = [...new Set(C.atk.filter(r => r.alvo && r.alvo.jog !== undefined && e.objs[r.id] && e.objs[r.id].ctrl === ctx.voce).map(r => r.alvo.jog))];
        for (const d of defs) for (const j of jogsDe(e, f, ctx)) for (const o of M.criarFichas(e, j, tok, q, { virada: true })) { ctx.criadas.push({ id: o.id, ts: o.ts }); M.porAtacando(e, o, { jog: d }); }
        return;
      }
      for (const j of jogsDe(e, f, ctx)) for (const o of M.criarFichas(e, j, tok, q, { virada: !!f.virada })) {
        ctx.criadas.push({ id: o.id, ts: o.ts }); if (hosp) M.prenderFicha(e, o, hosp);
        // CR 508.4: "virada e atacando" — fora do combate só entra virada; no "para cada oponente", ataca aquele jogador
        if (f.atacando && e.turno.combate) { const t = M.escolherAtacado(e, o.ctrl, ask || ((_j, _t, ops) => ops[0]), ctx.cadaAtual); if (t) M.porAtacando(e, o, t); }
        // "that's blocking that creature" (Brimaz, 506.3/509.1h): entra bloqueando o atacante do evento 'bloqueia' (não foi declarada: não dispara "bloqueia")
        if (f.bloqueando && e.turno.combate && ctx.ev && ctx.ev.atk !== undefined) { const r = e.turno.combate.atk.find((x: Atacante) => x.id === ctx.ev.atk && e.objs[x.id] && e.objs[x.id].ts === x.ts && e.objs[x.id].zona === 'campo'); if (r) { r.bloq.push({ id: o.id, ts: o.ts }); r.bloqueado = true; } }
      }
    },
  },
  // CR 701.47: amassar [tipo] N. Sem Armada (criatura Army) sua, cria uma ficha 0/0 preta [tipo] Army; depois escolhe
  // uma Armada sua (a maior), põe N marcadores +1/+1 e, se não for do [tipo], ela passa a ser também (701.47a).
  // O tipo a mais é um efeito de camada 4 preso ao objeto (o.anim, sem duração): vale para ficha ou não, e a cópia não o leva.
  amassar: {
    campos: ['sub'],
    ok: f => (f.quem === undefined || f.quem === 'voce') && Array.isArray(f.sub) && f.sub.length <= 1 && f.sub.every(x => typeof x === 'string') && f.em === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const q = qtdDe(e, f.qtd, ctx), j = ctx.voce, sub = (f.sub || [])[0];
      const armadas = () => e.campo.map(id => e.objs[id]).filter(o => o.ctrl === j && M.temTipo(e, o, 'Creature') && (t => t === 'todos' || t.includes('Army'))(M.tiposCriatura(e, o)));
      if (!armadas().length) M.criarFichas(e, j, { tipos: ['Creature'], sub: sub ? [sub, 'Army'] : ['Army'], cores: 'B', pt: [0, 0] }, 1);
      const a = armadas().sort((x, y) => M.poder(e, y) + M.resistencia(e, y) - M.poder(e, x) - M.resistencia(e, x))[0];
      if (!a) return;                                               // a ficha pode ter sido trocada (substituição) ou morrido antes: nada a escolher
      if (q > 0) M.porMarcadores(e, a, '+1/+1', q);
      if (sub && (t => t !== 'todos' && !t.includes(sub))(M.tiposCriatura(e, a))) { (a.anim || (a.anim = [])).push({ ts: a.ts, sub: [sub], fim: null, tE: ++e.ts }); e.vCamada = (e.vCamada || 0) + 1; }   // efeito na camada 4, não valor copiável
      M.log(e, 'amassar', sub || '', q, '→', a.n);
    },
  },
  // fundir (CR 701.42, 712.4): se você é dono e controla as duas, exila esta e a parceira (f) e põe no campo a carta
  // fundida (faces[0] desta). A parceira fica no exílio ligada a ela (o.fundidaCom); quando a fundida sai do campo, as
  // duas vão juntas (712.4c). Valor de mana da fundida = soma das frentes das duas (712.8g, M.dadoBase).
  fundir: {
    campos: ['f', 'virada', 'atacando'],
    ok: f => !!f.f && M.filtroOk(f.f) && f.em === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const F = e.objs[ctx.este], j = ctx.voce;
      if (!F || F.zona !== 'campo' || F.ctrl !== j || F.dono !== j || M.formaDe(e, F) !== 'fundir' || F.ficha) return;
      const P = M.objetosQue(e, f.f, ctx).find(o => o.id !== F.id && o.ctrl === j && o.dono === j && !o.ficha); if (!P) return;
      M.mover(e, F.id, 'exilio'); M.mover(e, P.id, 'exilio');
      const o = M.mover(e, F.id, 'campo', { face: 0, virada: !!f.virada });
      o.fundidaCom = { id: P.id, ts: P.ts };
      M.log(e, F.n, 'e', P.n, 'se fundem em', M.dadoDe(e, o).n);
      if (f.atacando && e.turno.combate) { const t = M.escolherAtacado(e, j, ask || ((_j, _t, ops) => ops[0])); if (t) M.porAtacando(e, o, t); }   // 508.4
    },
  },
  // popular (CR 701.36a): escolha uma ficha de criatura que você controla e crie uma ficha que é cópia dela (sem ficha: nada, 701.36b)
  popular: {
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      for (const j of jogsDe(e, f, ctx)) {
        const cand = M.objetosQue(e, { tipo: ['Creature'], ficha: true, ctrl: 'voce', zona: 'campo' }, { ...ctx, voce: j }).map(o => o.id);
        if (!cand.length) continue;
        const [id] = escolherN(ask, j, 'escolherCarta', cand, 1, { ctx: { op: 'popular' } });
        const tok = copiaDe(e, { copiaDe: 'este' }, { ...ctx, este: id }); if (!tok) continue;
        ctx.criadas = M.criarFichas(e, j, tok, 1).map((o: Obj) => ({ id: o.id, ts: o.ts }));
      }
    },
  },
  // naoDesvira: não desvira no próximo desvirar do controlador (Junk Winder); soNaoDesvira: só isso, sem virar (Fifty Feet of Rope)
  // qtd {ate: N|'qualquer'} ("tap X untapped Myr you control", Myr Battlesphere): quem resolve escolhe quantas, entre as
  // desviradas do em; resultado = quantas virou (o "se fizer" lê ctx.pagou do talvez)
  virar: {
    // qtd {ate: N | 'qualquer'}: "tap X untapped Myr you control" (Myr Battlesphere): escolhe quais entre as desviradas
    // que batem; ctx.resultado = quantas virou (o "+X/+0" e o "X de dano" do efeito seguinte)
    campos: ['naoDesvira', 'soNaoDesvira'],
    qtd: q => q === undefined || (ateOk(q) && q.ate !== 'X'),
    ok: f => (!f.soNaoDesvira || f.naoDesvira === true) && (f.qtd === undefined || !f.naoDesvira),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      if (f.qtd !== undefined) { const os = escolherAte(e, f, ctx, ask, 'virar', o => !o.virada); for (const o of os) M.virarObj(e, o); ctx.resultado = os.length; return; }
      for (const o of objsDe(e, f, ctx)) { if (!f.soNaoDesvira) M.virarObj(e, o); if (f.naoDesvira) o.naoDesv = o.ts; }
    },
  },
  // CR 701.27: vira para a outra face. Não é objeto novo (701.27c): ts, marcadores, dano e virada ficam.
  // Só carta de dupla face (701.27d), nunca para uma face de instantânea/feitiço (701.27e), e a habilidade da própria
  // permanente só transforma se ela não transformou desde que a habilidade foi para a pilha (701.27g).
  transformar: {
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      for (const o of objsDe(e, f, ctx)) {
        const c = o.ficha ? null : M.carta(o.n);
        if (!c || c.forma !== 'duplaFace' || !c.faces) continue;
        const nova = o.face == null ? 0 : null, dn = M.dadoFace(c, nova);
        if ((dn.tipos || []).some((t: string) => t === 'Instant' || t === 'Sorcery')) continue;
        const L = ctx.lki && ctx.lki.este;
        if (f.em === 'este' && L && L.id === o.id && (L.transf || 0) !== (o.transf || 0)) continue;
        o.face = nova; o.transf = (o.transf || 0) + 1; e.vCamada = (e.vCamada || 0) + 1;
        M.log(e, o.n, 'transforma em', dn.n);
        M.evento(e, { ev: 'transforma', id: o.id });
      }
    },
  },
  desvirar: {
    qtd: q => q === undefined || ateOk(q),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      let os = objsDe(e, f, ctx);
      if (f.qtd !== undefined) {
        const cand = os.filter(o => o.virada).sort((a, b) => (a.ctrl === ctx.voce ? 0 : 1) - (b.ctrl === ctx.voce ? 0 : 1)).map(o => o.id);
        const ids = escolherN(ask || ((_j, _t, ops) => ops[0]), ctx.voce, 'desvirar', cand, Math.min(qtdDe(e, f.qtd, ctx), cand.length), { podeMenos: true, ctx: { op: 'desvirar' } });
        os = ids.map(id => e.objs[id]);
      }
      for (const o of os) M.desvirarObj(e, o);
      if (f.qtd !== undefined) ctx.resultado = os.length;           // quantas desvirou (o "se fizer")
    },
  },
  soltar: { fx(e, f, ctx) { for (const o of objsDe(e, f, ctx)) if (o.anexo) { o.anexo = null; e.vCamada = (e.vCamada || 0) + 1; M.log(e, o.n, 'solta (volta a ser criatura)'); } } },   // reconfigurar (702.151a)
  // CR 701.3d: desanexar ("unattach") — o Equipamento/Aura fica no campo, solto de quem o levava (301.5c: Equipamento
  // solto continua no campo). em: os anexos a soltar; ou f (o que solta, padrão Equipamento) + presaA (filtro de quem
  // o leva), e quem faz escolhe um ao resolver, sem alvo (Akiri, Fearless Voyager). Depois: em 'anterior' = as
  // permanentes de que soltou ("tap that creature"); com talvez, se.pagou = soltou algum ("if you do").
  desanexar: {
    campos: ['f', 'presaA'],
    ok: f => f.em !== undefined ? f.f === undefined && f.presaA === undefined
      : !!f.presaA && typeof f.presaA === 'object' && M.filtroOk(f.presaA) && (f.qtd === undefined || f.qtd === 1),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const preso = (o: Obj) => o.zona === 'campo' && !!M.anexadoA(e, o);
      let os = f.em !== undefined ? objsDe(e, f, ctx).filter(preso)
        : M.objetosQue(e, { ...(f.f || { sub: ['Equipment'] }), zona: 'campo' }, ctx).filter(o => preso(o) && M.bate(e, M.anexadoA(e, o), { ...f.presaA, zona: 'campo' }, ctx));
      if (f.em === undefined && os.length > 1) { const id = ask!(ctx.voce, 'um', os.map(o => ({ a: 'um', id: o.id })), { op: 'desanexar' }).id; os = os.filter(o => o.id === id); }
      else if (f.em === undefined) os = os.slice(0, 1);
      const de: any[] = [];
      for (const o of os) { const t = M.anexadoA(e, o); o.anexo = null; de.push(t.id); e.vCamada = (e.vCamada || 0) + 1; M.log(e, o.n, 'desanexado de', t.n); }
      ctx.movidos = movidos(e, [...new Set(de)]);
      if (!de.length && f.talvez) ctx.pagou = false;
    },
  },
  anexar: {
    campos: ['a', 'reconf', 'virarAura'],
    ok: f => f.em !== undefined && emOk(f.a) && f.a !== undefined && (f.virarAura === undefined || (f.virarAura === true && f.em === 'este')) && (f.a === 'este' || f.a === 'criadas' || f.a === 'doEvento' || f.a === 'anterior' || typeof f.a.alvo === 'number'),   // criadas: arma viva (702.92a); doEvento: a criatura que entrou/voltou (Hero's Blade, Nim Deathmantle)
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const t = objsDe(e, { em: f.a }, ctx).find(o => o.zona === 'campo'); if (!t) return;
      for (const o of objsDe(e, f, ctx)) {
        if (o.zona !== 'campo' || o.id === t.id) continue;
        const d = M.dadoDe(e, o), sub = d.sub || [];
        if (sub.includes('Equipment')) { if (!M.temTipo(e, t, 'Creature') || (M.temTipo(e, o, 'Creature') && !f.reconf)) continue; }   // reconfigurar: anexa mesmo sendo criatura (702.151a)
        else if (sub.includes('Aura')) { const k = (d.kw || []).find((x: PalavraChave) => x.k === 'encantar'); if (!k || !k.f || !M.bate(e, t, { ...k.f, zona: 'campo' }, ctx)) continue; }
        else if (!M.viraAuraOk(e, f, o, t)) continue;   // virarAura: Necromancy (estado/auras.ts)
        if (o.anexo && o.anexo.id === t.id && o.anexo.ts === t.ts) continue;
        o.anexo = { id: t.id, ts: t.ts }; e.vCamada = (e.vCamada || 0) + 1;
        M.log(e, o.n, 'anexado a', t.n);
      }
    },
  },
  fabricar: {                                                       // CR 702.123a: N marcadores +1/+1 nela, ou N Servos 1/1
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const q = qtdDe(e, f.qtd, ctx), o = e.objs[ctx.este];
      const nela = o && o.zona === 'campo' && (!ctx.lki.este || o.ts === ctx.lki.este.ts);   // saiu: só as fichas
      const r = nela ? ask!(ctx.voce, 'fabricar', [{ a: 'marcadores', q }, { a: 'fichas', q }], {}) : { a: 'fichas' };
      if (r.a === 'marcadores') { M.porMarcadores(e, o, '+1/+1', q); return; }
      M.criarFichas(e, ctx.voce, SERVO, q);
    },
  },
} satisfies Record<string, Manipulador>);
