// src/motor/fx/jogo.ts — biblioteca de efeitos: dano, vida, mana, combate, turnos extras e mecânicas de jogo (CR 120, 119, 106, 500, 506).
// Cada chave é um `op` do formato RX; M.executar (efeitos.ts) chama H[op].fx. Ver src/motor/MAPA.md.
import { M, type Atacante, type Ctx, type Efeito, type Estado, type Manipulador, type Obj, type PalavraChave, type Ref } from '../nucleo';
import { H, emOk, dentroObj, movidos, objsDe, jogsAlvo, jogsDe, qtdDe, qtdOk, fonteDado, fonteOutra, pagouParaImpedir, escolherN, danoEm } from '../efeitos';

Object.assign(H, {
  dano: {
    campos: ['fonte', 'excedente'],
    ok: f => (f.excedente === undefined || f.excedente === 'controlador' || f.excedente === 'resultado') && f.fonte === undefined || f.fonte === 'doEvento' || f.fonte === 'equipada' || (f.fonte === 'cadaAtual' && dentroObj > 0) || (!!f.fonte && typeof f.fonte === 'object' && Number.isInteger(f.fonte.alvo) && Object.keys(f.fonte).length === 1),
    fx(e: Estado, f: Efeito, ctx: Ctx) {                                                 // CR 120
      let q = qtdDe(e, f.qtd, ctx); if (q <= 0) return;
      // dividir 'igual' (Fireball): cada alvo leva o piso de X ÷ alvos escolhidos ao conjurar (CR 601.2d); o que
      // ficou ilegal não devolve a parte aos outros (CR 608.2b)
      const ia = f.em && typeof f.em.alvo === 'number' ? f.em.alvo : -1, def = ia >= 0 && (ctx.defAlvos || [])[ia];
      if (def && def.dividir === 'igual') q = Math.floor(q / Math.max(1, (ctx.alvos[ia] || []).length));
      if (q <= 0) return; const it = e.objs[ctx.item];
      const fonte = f.fonte === undefined ? { kw: fonteDado(e, ctx).kw, ctrl: ctx.voce, o: it && !it.hab ? it : e.objs[ctx.este] } : fonteOutra(e, f.fonte, ctx);
      if (!fonte) return;
      let total = 0, excT = 0; const evs: any[] = [];
      const parte = (o: Obj | null, jg?: number) => { const v = M.parteDividida(ctx, f, o, jg); return v === null ? q : v; };   // dividir à escolha (601.2d)
      // 702.16e: dano de fonte com a qualidade da proteção é prevenido
      const prot = (o: Obj) => !!fonte.o && M.protegeDe(e, o, M.dadoDe(e, fonte.o), fonte.o) && !M.danoNaoPrevenivel(e, false, fonte.o);
      for (const o of objsDe(e, f, ctx)) { if (prot(o)) continue; const v = M.substDano(e, M.parteExc(e, f, o, parte(o), fonte), { fonte: fonte.o, o }); if (v > 0) { const exc = danoEm(e, o, v, fonte); total += v; excT += exc; evs.push({ o: o.id, q: v, exc: exc > 0 }); } }   // 615, 614.1a
      const js = f.em && typeof f.em.alvo === 'number' ? jogsAlvo(e, f.em.alvo, ctx) : [];
      const jq = f.quem ? jogsDe(e, f, ctx) : [];
      for (const j of [...new Set([...js, ...jq])]) { const v = M.substDano(e, js.includes(j) ? parte(null, j) : q, { fonte: fonte.o, jog: j }); if (v <= 0 || M.protegeJog(e, j, fonte.o)) continue; M.danoJogador(e, j, v, fonte.kw, false, fonte.o?.ctrl); total += v; evs.push({ jog: j, q: v }); }   // CR 120.3a (infectar: veneno, 702.90b); 702.16j; 119.7
      if (total && (fonte.kw || []).some((k: PalavraChave) => k.k === 'vinculoVida')) M.ganharVida(e, fonte.ctrl, total);   // CR 702.15b: quem controla a fonte
      ctx.resultado = f.excedente === 'resultado' ? excT : total; if (M.evento) for (const x of evs) M.evento(e, { ev: 'dano', fonte: fonte.o ? fonte.o.id : -1, fctrl: fonte.ctrl, combate: false, ...x });   // 120.3: dano fora do combate também é evento (enrage, Sanguine Bond é perda de vida); resultado: "the damage dealt this way" (Creeping Bloodsucker)
    },
  },
  // incitar (CR 701.38a): até o próximo turno de quem incitou, a criatura ataca em cada combate se puder e ataca um
  // jogador que não seja quem a incitou, se puder (701.38b; combate.ts PROC.atacar). Vários incitadores somam (701.38c).
  incitar: {
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const os = objsDe(e, f, ctx).filter(o => o.zona === 'campo' && M.temTipo(e, o, 'Creature')); if (!os.length) return;
      (e.efTemp || (e.efTemp = [])).push({ ctrl: ctx.voce, est: [{ modo: 'deveAtacar' }, { modo: 'incitado' }], este: null, ids: os.map(o => ({ id: o.id, ts: o.ts })), fim: ctx.voce, ts: ++e.ts });
      M.log(e, e.jogs[ctx.voce].nome, 'incita', os.map(o => o.n).join(', '));
    },
  },
  // velocidade (702.179d): o gatilho de velocidade resolve; "se for menor que 4" de novo ao resolver (603.4)
  velocidade: {
    ok: () => false,                                                // só o gatilho que o motor cria (M.subirVelocidade)
    fx(e: Estado, f: Efeito, ctx: Ctx) { const P = e.jogs[ctx.voce]; if (!P || !P.vel || P.vel >= 4) return; P.vel++; M.log(e, P.nome, 'velocidade', P.vel); },
  },
  // resguardo (702.21a): o gatilho anula a mágica/habilidade que mirou, a menos que quem a controla pague
  resguardo: {
    campos: ['custo'],
    ok: () => false,                                                // só o gatilho que o motor cria (gatilhos.ts)
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const P = ctx.ev && e.objs[ctx.ev.por]; if (!P || P.zona !== 'pilha') return;
      if (pagouParaImpedir(e, { op: 'resguardo', aMenosQue: { quem: 'doEvento', custo: f.custo } }, ctx, ask)) return;
      M.log(e, P.n, 'anulada pelo resguardo'); M.anular(e, P.id);
    },
  },
  // mana na resolução (CR 106.3: Neheb, Birgi). prod em lista = uma cor à escolha (combinar: cada mana a sua, Radha); ficaNoTurno: até o fim do turno
  mana: {
    campos: ['prod', 'combinar', 'ficaNoTurno', 'ficaNoCombate', 'so', 'aoGastar', 'semGenerico'],
    ok: f => f.prod !== undefined && !M.ehReflexo(f.prod) && (f.so === undefined || !!M.filtroSo({}, f.so)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      if (f.quem && f.quem !== 'voce' && f.quem !== 'controlador') {   // 106.4 "that/target player adds" (Tangleroot); 'controlador' já vem em ctx.voce
        for (const j of jogsDe(e, f, ctx)) H.mana.fx(e, { ...f, quem: undefined }, { ...ctx, voce: j }, ask); return; }
      const q = qtdDe(e, f.qtd, ctx); if (q <= 0) return; const F = e.objs[ctx.este] || { ctrl: ctx.voce, escolha: null };
      const cs: string[] = M.coresDeProd(e, { ...F, ctrl: ctx.voce }, f.prod); if (!cs || !cs.length) return;
      const escolher = (op: string[]) => ask!(ctx.voce, 'escolha', op.map(v => ({ a: 'cor', v })), { o: 'cor' }).v;   // diferentes: mana-plano.ts
      const vs = f.combinar && cs.length > 1 ? M.coresCombinar(cs, q, f.combinar === 'diferentes', escolher) : 0;
      const J = e.jogs[ctx.voce]; if (vs) { for (const v of vs) H.mana.fx(e, { ...f, combinar: false, prod: [v], qtd: 1 }, ctx, ask); return; }
      if (f.prod.cadaCor) { for (const c of cs) J.reserva[c] += q; M.log(e, J.nome, 'recebe', cs.map(c => c.repeat(q)).join('')); return; }   // uma de cada cor
      const c = cs.length === 1 ? cs[0] : ask!(ctx.voce, 'escolha', cs.map((v: string) => ({ a: 'cor', v })), { o: 'cor' }).v;
      // restrita (CR 106.6, Klauth: "spend this mana only to cast spells"): vai para J.restrita; com ficaNoTurno fica até o fim do turno
      if (f.so) { const m = M.zeroMana(); m[c] = q; (J.restrita || (J.restrita = [])).push({ m, f: M.filtroSo(F, f.so), ...M.flagsSo(f.so), ...(f.ficaNoTurno ? { fica: e.turno.n } : {}) }); M.log(e, J.nome, 'recebe', c.repeat(q), '(só para ' + (M.fmtFiltroSo(M.filtroSo(F, f.so)) || 'mágicas') + ')'); return; }
      J.reserva[c] += q; if (f.semGenerico) J.reserva['n' + c] = (J.reserva['n' + c] || 0) + q;   // só paga símbolo colorido (pagar-simbolos.ts)
      // "if any of that mana is spent on a creature spell, it gains haste" (Arena of Glory) / "when that mana is spent to cast…,
      // scry 1" (Path of Ancestry): a mana fica marcada na reserva comum (J.marcada) e o pagarMana (pilha.ts) vê onde foi gasta
      if (f.aoGastar) { const m = M.zeroMana(); m[c] = q; (J.marcada || (J.marcada = [])).push({ m, g: f.aoGastar, fonte: F.id ?? -1, fts: F.ts ?? 0, ctrl: ctx.voce, n: F.n || '?' }); }
      if (f.ficaNoTurno) { if (!J.fica || J.fica.t !== e.turno.n) J.fica = { t: e.turno.n, m: M.zeroMana() }; J.fica.m[c] += q; }
      else if (f.ficaNoCombate) { if (!J.ficaC || J.ficaC.t !== e.turno.n) J.ficaC = { t: e.turno.n, m: M.zeroMana() }; J.ficaC.m[c] += q; }   // firebending: "until end of combat"
      M.log(e, J.nome, 'recebe', c.repeat(q));
    },
  },
  ganharVida: { fx(e, f, ctx) { const q = qtdDe(e, f.qtd, ctx); for (const j of jogsDe(e, f, ctx)) M.ganharVida(e, j, q); } },   // CR 119.3
  ganharJogo: { fx(e, f, ctx) {                                     // CR 104.2b: o efeito diz que ele vence; no multijogador os outros perdem juntos (104.3h)
    if (e.fim) return;
    const j = jogsDe(e, f, ctx).find(x => !e.jogs[x].saiu);
    if (j === undefined || M.naoVence(e, j)) return;   // um oponente com "your opponents can't win" (104.2)
    M.log(e, e.jogs[j].nome, 'vence o jogo por efeito');
    e.fim = { vencedor: j, motivo: 'efeito: vence o jogo', turno: e.turno.n };
  } },
  perderJogo: { fx(e, f, ctx) { for (const j of jogsDe(e, f, ctx)) if (!e.jogs[j].saiu && !M.naoPerde(e, j)) M.sair(e, j, 'efeito: perde o jogo'); } },   // CR 104.3e/800.4a
  // CR 119.5: "X's life total becomes N" = ganha ou perde a diferença (vida fixa, 119.8: não muda)
  vidaVira: { fx(e, f, ctx) {
    const q = qtdDe(e, f.qtd, ctx), js = jogsDe(e, f, ctx); ctx.resultado = js.length ? e.jogs[js[0]].vida : 0;   // vida de antes (701.12c)
    for (const j of js) { const d = q - e.jogs[j].vida; if (d > 0) M.ganharVida(e, j, d); else if (d < 0 && !M.vidaFixa(e, j)) M.perderVida(e, j, -d); M.log(e, e.jogs[j].nome, 'fica com', e.jogs[j].vida, 'de vida'); }
  } },
  perderVida: { fx(e, f, ctx) { ctx.resultado = M.perderVidaFx(e, jogsDe(e, f, ctx), qtdDe(e, f.qtd, ctx)); } },   // 119.7
  // o Anel te tenta (CR 701.54a): o emblema ganha a próxima habilidade (até 4) e você escolhe uma criatura sua como
  // Portador (pode ser a mesma; sem criatura, só o emblema). O Portador é lendário etc. (estado.ts M.ehPortador/gatAnel)
  // selar (702.171a): esta Montaria fica selada até o fim do turno (lida no filtro 'selada')
  // 702.122c: "a Vehicle becomes crewed" quando a tripular resolve (só a do próprio tripular: op interna, não vem do banco)
  tripulada: {
    ok: f => Object.keys(f).length === 1,
    fx(e: Estado, f, ctx: Ctx) { const o = e.objs[ctx.este]; if (!o || o.zona !== 'campo') return; M.evento(e, { ev: 'tripulada', id: o.id, ts: o.ts }); },
  },
  selar: {
    ok: f => f.em === undefined && f.quem === undefined,
    fx(e, f, ctx) { const o = e.objs[ctx.este]; if (!o || o.zona !== 'campo') return; M.selar(e, o, ctx); },   // fx/extra.ts
  },
  // CR 719.3: "To solve — [condição]" = no começo do seu passo final, se a condição vale, este Caso fica resolvido
  resolverCaso: {
    ok: f => f.em === undefined && f.quem === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) { const o = e.objs[ctx.este]; if (!o || o.zona !== 'campo' || o.solved === o.ts) return; o.solved = o.ts; e.vCamada = (e.vCamada || 0) + 1; M.log(e, o.n, 'resolvido'); },
  },
  tentarAnel: {
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const portador = (j: number, c: number[]) => c.length ? escolherN(ask, j, 'escolherCarta', c, 1, { ctx: { op: 'portador' } })[0] : undefined;
      const criaturas = (j: number) => M.objetosQue(e, { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' }, { ...ctx, voce: j }).map(o => o.id);
      const esc = jogsDe(e, f, ctx).map(j => { const c = criaturas(j); return { j, cand: c, id: portador(j, c) }; });
      for (const { j, cand, id } of esc) {   // Portadores perguntados ANTES de subir o nível (pilha.ts refaz o passo)
        const J = e.jogs[j], A = J.anel = { n: ((J.anel && J.anel.n) || 0) + 1, p: id !== undefined ? { id, ts: e.objs[id].ts } : J.anel?.p || null };
        e.vCamada = (e.vCamada || 0) + 1; M.log(e, J.nome, 'é tentado pelo Anel (' + A.n + ')', A.p ? '→ ' + e.objs[A.p.id].n : '');
        if (A.p && M.evento && cand.length) M.evento(e, { ev: 'portador', j, id: A.p.id });   // 701.54a (Call of the Ring)
      }
    },
  },
  // qtd {ate: N} ("desvire até três terrenos", Frantic Search): quem resolve escolhe até N dos que batem (só os virados importam)
  // CR 506.4: tira do combate (Reconnaissance): deixa de ser atacante/bloqueadora; quem ela bloqueava continua bloqueado (509.1h)
  tirarDoCombate: {
    ok: f => f.em !== undefined && f.quem === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const C = e.turno.combate; if (!C) return;
      const os = objsDe(e, f, ctx).filter(o => C.atk.some((r: Atacante) => r.id === o.id) || C.atk.some((r: Atacante) => r.bloq.some(b => b.id === o.id)));
      ctx.movidos = movidos(e, os.map(o => o.id));                  // em 'anterior': as que saíram do combate ("and untap them", Illusionist's Gambit)
      for (const o of os) {
        C.atk = C.atk.filter((r: Atacante) => r.id !== o.id);
        for (const r of C.atk) r.bloq = r.bloq.filter((b: Ref) => b.id !== o.id);
        M.log(e, o.n, 'sai do combate');
      }
    },
  },
  // "this creature assigns no combat damage this combat" (Master of Cruelties): combate.ts pula o atacante no dano (C.semDano)
  semDanoCombate: {   // recebido: também o dano a ela (Maze of Ith); "em todos" não: é o Fog (efeitoTemporario)
    campos: ['recebido'], ok: f => f.quem === undefined && !(f.em as any)?.todos && (f.recebido === undefined || f.recebido === true),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const C = e.turno.combate; if (!C) return;
      for (const o of objsDe(e, f, ctx)) { C.semDano = C.semDano || {}; C.semDano[o.id] = o.ts; if (f.recebido) (C.semDanoRec ??= {})[o.id] = o.ts; }
    },
  },
  // CR 701.3: prende o Equipamento/Aura (em) ao objeto a. Equipamento só em criatura e nunca em si mesmo (301.5c);
  // Aura só no que o encantar permite (303.4a); preso ao mesmo objeto = nada acontece (701.3b).
  // ninjutsu (702.49c): a carta, se ainda estiver na mão, entra virada e atacando quem o devolvido atacava (sem declarar: não dispara "ataca")
  ninjutsu: {
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const o = e.objs[ctx.este], it = e.objs[ctx.item], alvo = it && it.pil && it.pil.ninja;
      if (!o || !['mao', 'comando'].includes(o.zona) || !alvo) return;   // comando: ninjutsu de comandante (702.49d)
      const p = M.decidirEntrada(e, o.id, ctx.voce, { virada: true }, ask);
      M.aplicarEntrada(e, { ...p, atacando: alvo });   // já atacando no evento de entrar: "enters from your hand, if it's attacking" (Thousand-Faced Shadow)
    },
  },
  turnoExtra: {                                                     // CR 500.7: "take an extra turn after this one" (Timestream Navigator, Time Sieve)
    qtd: q => q === undefined || qtdOk(q),
    fx(e: Estado, f: Efeito, ctx: Ctx) { const q = f.qtd === undefined ? 1 : qtdDe(e, f.qtd, ctx); for (const j of jogsDe(e, f, ctx)) for (let i = 0; i < q; i++) { (e.turnosExtra || (e.turnosExtra = [])).push(j); M.log(e, e.jogs[j].nome, 'terá um turno extra'); } },
  },
  faseExtra: {                                                      // CR 500.8: "after this phase, there is an additional combat phase [followed by an additional main phase]"
    campos: ['fase', 'depoisDe', 'soAtacam'],   // depoisDe 'principal2': "after the second main phase this turn" (World at War; turno.ts)
    qtd: q => q === undefined,
    ok: f => ['combate', 'principal', 'inicial', 'manutencao', 'final'].includes(f.fase) && [undefined, 'principal2'].includes(f.depoisDe) && M.soAtacamOk(f),
    fx(e: Estado, f: Efeito, ctx: Ctx) { if (f.fase === 'manutencao' || f.fase === 'final') return M.etapaExtra(e, f.fase);   // etapa, não fase: etapa-extra.ts
      if (f.depoisDe) return void (e.turno.depoisP2 ||= []).push(f.fase);   // a fila só entra ao sair da 2ª principal (turno.ts)
      ctx._faseX = ctx._faseX || ++e.ts;                             // o mesmo efeito põe as fases em ordem (combate, depois principal)
      M.faseExtra(e, f.soAtacam ? { fase: f.fase, so: f.soAtacam, voce: ctx.voce } : f.fase, ctx._faseX); M.log(e, 'fase extra depois desta:', f.fase);
    },
  },
  // "each opponent can't block with more than one creature this combat" (Mirri, Weatherlight Duelist; 509.1c): no combate atual
  limitarBloqueio: { fx(e, f, ctx) {
    const C = e.turno.combate; if (!C) return;
    const q = qtdDe(e, f.qtd, ctx); C.limBloq = C.limBloq || {};
    for (const j of jogsDe(e, f, ctx)) C.limBloq[j] = Math.min(C.limBloq[j] ?? Infinity, q);
  } },
} satisfies Record<string, Manipulador>);
