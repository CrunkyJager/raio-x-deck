// src/motor/fx/extra.ts — regras das cartas do motor-faltas (lotes 21+) que não cabem nos arquivos no teto de tamanho
// (testes/tamanho.test.ts). Cada função fica pendurada em M e o arquivo de origem só chama numa linha.
import { M, type AlvoEscolhido, type Ctx, type Efeito, type Estado, type Obj, type PalavraChave, type Pergunta, type Perguntar, type Ref } from '../nucleo';
import { H, jogsDe, objsDe, qtdDe, pagouParaImpedir, escolherN } from '../efeitos';
import { topoDe } from '../estado/topo';

// ---- começo do jogo (103.6a): Leylines e Gemstone Caverns (turno.ts) ----
const kwComeco = (e: Estado, id: number) => (M.dadoDe(e, e.objs[id]).kw || []).find((k: PalavraChave) => k.k === 'comecaNoCampo');
/** a próxima pergunta do começo: exilar da mão (a Caverns posta) ou começar com a carta no campo; null = acabou */
M.perguntaInicial = (e: Estado, m: any, n: number): Pergunta | null => {
  if (m.exilarMao) {                                                // "If you do, exile a card from your hand"
    const { j, q } = m.exilarMao, mao = e.jogs[j].zonas.mao; m.exilarMao = q > 1 && mao.length > 1 ? { j, q: q - 1 } : null;
    if (mao.length) return { j, tipo: 'exilarMao', ops: mao.map(id => ({ a: 'exilar', id })), ctx: { faltam: q } };
  }
  m.leyVistas = m.leyVistas || [];
  for (let i = 0; i < n; i++) {                                     // na ordem do turno; naoPrimeiro: "you're not the starting player"
    const j = (e.turno.primeiro + i) % n;
    const pode = (x: number) => { const k = kwComeco(e, x); return !!k && !m.leyVistas.includes(x) && !(k.naoPrimeiro && j === e.turno.primeiro); };
    const id = e.jogs[j].zonas.mao.find(pode);
    if (id !== undefined) { m.leyVistas.push(id); return { j, tipo: 'comecaNoCampo', ops: [{ a: 'sim', id }, { a: 'nao', id }], ctx: { de: id } }; }
  }
  return null;
};
M.respComeco = (e: Estado, p: Pergunta, op: any) => {
  if (op.a !== 'sim') return;
  const k = kwComeco(e, op.id) || ({} as PalavraChave);
  M.mover(e, op.id, 'campo'); M.log(e, e.jogs[p.j].nome, 'começa o jogo com', e.objs[op.id].n, 'no campo');
  for (const [t, q] of Object.entries(k.comMarc || {})) M.porMarcadores(e, e.objs[op.id], t, q as number);   // "with a luck counter on it"
  if (k.exilar) e.mull.exilarMao = { j: p.j, q: k.exilar };
};

// ---- combate: sombra (702.28b) — só bloqueia e só é bloqueada por criaturas com sombra (combate.ts) ----
M.sombraImpede = (e: Estado, at: Obj, b: Obj) => M.temKw(e, at, 'sombra') !== M.temKw(e, b, 'sombra');

// ---- ficha cópia de um alvo que já saiu (efeitos.ts copiaDe) ----
const lkiDoAlvo = (de: any, ctx: Ctx) =>
  de && typeof de === 'object' && Number.isInteger(de.alvo) && ctx.lki && ctx.lki.alvos ? (ctx.lki.alvos[de.alvo] || [])[0] || null : null;
/** "destroy target creature… creates two tokens that are copies of that creature" (Saw in Half): como estava (LKI, 707.2) */
M.srcDoLki = (e: Estado, de: any, ctx: Ctx) => { const l = lkiDoAlvo(de, ctx); return l && e.objs[l.id] ? { ...e.objs[l.id], n: l.n, face: l.face } : null; };
/** ptMetade: "half that creature's power … toughness" = o P/R dela como estava na resolução, não o impresso (Saw in Half) */
M.ptMetadeLki = (r: any, de: any, ctx: Ctx) => {
  const l = lkiDoAlvo(de, ctx);
  if (l && Number.isFinite(l.poder) && Array.isArray(r.pt)) r.pt = [Math.ceil(l.poder / 2), Math.ceil(l.resist / 2)];
  return r;
};

// ---- pilha ----
/** "change the target of target spell with a single target to this creature" (Hydroelectric Specimen, 115.7a): só se esta
 *  criatura é alvo legal para aquela mágica; senão o alvo fica. Devolve true (o trocarAlvos segue para o próximo objeto). */
M.trocarParaEste = (e: Estado, o: Obj, ctx: Ctx) => {
  const F = e.objs[ctx.este]; if (!F || F.zona !== 'campo') return true;
  const d = o.hab ? { alvos: o.hab.alvos } : M.unirD(M.dadoDe(e, o), o.pil.opc), al = o.pil.alvos || [], novo = { o: F.id, ts: F.ts };
  // "change A target … to this creature" (Spellskite): o primeiro alvo que pode virar esta criatura (aproximação: quem troca não escolhe qual)
  for (let i = 0; i < al.length; i++) for (let k = 0; k < (al[i] || []).length; k++) {
    if (!al[i][k] || !(d.alvos || [])[i] || al[i].some((x: AlvoEscolhido) => x && x.o === F.id)) continue;
    if (!M.alvoLegal(e, d.alvos[i], novo, { voce: o.pil.ctrl, este: o.id, x: o.pil.x })) continue;
    al[i][k] = novo; M.eventosAlvo(e, al, o.id); M.log(e, o.n, 'passa a mirar', F.n); return true;
  }
  return true;
};
/** jogar com um: "choose an exiled card … You may play it this turn" (Dauthi Voidwalker): uma só, escolhida agora */
M.soUm = (cs: Obj[], f: Efeito, ask: any, j: number) => {
  if (!f.um || cs.length <= 1) return cs;
  const r = ask(j, 'um', cs.map(o => ({ a: 'um', id: o.id })), { op: 'jogar' });
  return cs.filter(o => o.id === r.id);
};

/** agente básico, pergunta 'um': "a creature you control" sem alvo = a de mais poder; jogar de graça (Dauthi) = a mais cara */
M.valorUm = (e: Estado, p: Pergunta, o: Obj) => p.ctx && p.ctx.op === 'jogar' ? M.dadoDe(e, o).vm || 0 : M.poder(e, o);

// ---- mover com cadaPaga (estado/leituras.ts escolherMover) ----
/** "choose two cards … For each of those cards, pay 4 life or put the card on top" (Sylvan Library): escolhe as N; cada uma
 *  fica onde está se quem move pagar o custo (pergunta 'aMenosQuePagar' op 'pagando', uma por carta) */
M.cadaPaga = (e: Estado, ask: any, j: number, cand: number[], nq: number, f: any, ctx: Ctx) => {
  // a escolha fica no ctx e abre etapa: pagar abre outra e o efeito roda de novo sem as respostas (amenosque.ts); sem isso as duas eram escolhidas de novo
  const k = JSON.stringify([f, j]), guard = ((ctx as any).escPaga ||= {});
  if (!guard[k]) { guard[k] = M.escolherMover(e, ask, j, cand, nq, { ...f, cadaPaga: undefined }); ask?.etapa?.(); }
  const ids: number[] = guard[k];
  const aMenosQue = { quem: f.quem || 'voce', custo: f.cadaPaga };
  return ids.filter(id => !pagouParaImpedir(e, { op: 'pagando', quem: f.quem, aMenosQue, carta: id } as any, ctx, ask));
};

/** contagem lembradas com f: "if you discarded a nonland card" (conspirar, Ledger Shredder): das lembradas, as que batem */
M.lembradasQue = (e: Estado, ctx: Ctx, f: any) =>
  (ctx.lembrados || []).filter((id: number) => e.objs[id] && M.bate(e, e.objs[id], { ...f, zona: e.objs[id].zona }, ctx)).length;
/** junta controladores: quantos jogadores distintos controlavam as do efeito anterior ("for each player who controlled a permanent
 *  destroyed this way", Shai-Hulud): das movidas, o controlador de quando estavam no campo (LKI, m.antes); sem movidas, das lembradas */
M.controladoresLembrados = (e: Estado, ctx: Ctx) => new Set((ctx.movidos ? ctx.movidos.map((m: any) => (m.antes || e.objs[m.id] || {}).ctrl)
  : (ctx.lembrados || []).map((id: number) => e.objs[id] && e.objs[id].ctrl)).filter((x: any) => x !== undefined)).size;
M.lembradasOk = (o: string, j: string, c: any) =>
  (o === 'quantos' && (!j || j === 'maiorPorDono' || j === 'controladores') || (o === 'vm' && (!j || j === 'soma'))
  || (o === 'tipos' && j === 'diferentes' && !c.f) || (o === 'cores' && j === 'repetidas')) && (!c.f || M.filtroOk(c.f));   // tipos: Kefka
/** cores repetidas: das lembradas (que batem em f), quantas têm uma cor em comum com outra ("if two nonland cards that share a color
 *  were milled this way", Sphinx's Tutelage: as movidas do moer); incolor não compartilha cor (105.2c) */
M.juntaLembradas = (e: Estado, ctx: Ctx, c: any) => c.o === 'tipos'
  ? new Set((ctx.lembrados || []).flatMap((id: number) => M.dadoDe(e, e.objs[id]).tipos || [])).size : M.coresRepetidasLembradas(e, ctx, c.f);
M.coresRepetidasLembradas = (e: Estado, ctx: Ctx, f?: any) => {
  const ls: number[] = ctx.lembrados || (ctx.movidos || []).map((m: any) => m.id);
  const cs = ls.filter((id: number) => e.objs[id] && (!f || M.bate(e, e.objs[id], { ...f, zona: e.objs[id].zona }, ctx)))
    .map((id: number) => (M.dadoDe(e, e.objs[id]).cores || '').replace(/[^WUBRG]/g, ''));
  return cs.filter((c: string, i: number) => !!c && cs.some((d: string, k: number) => k !== i && [...c].some(x => d.includes(x)))).length;
};

// ---- compra: est maxCompras {afeta 'cadaOponente', qtd} — "Each opponent can't draw more than one card each turn" (Narset, Parter of Veils) ----
M.compraBarrada = (e: Estado, j: number) => {
  const J = e.jogs[j], n = J.compT && J.compT.t === e.turno.n ? J.compT.n : 0;
  if (!n || e.turno.passo === 'mulligan') return false;
  return M.indiceCampo(e).est.some((id: number) => { const F = e.objs[id];
    return F && F.ctrl !== j && (M.dadoDe(e, F).est || []).some((s: any) => s.modo === 'maxCompras' && s.afeta === 'cadaOponente' && n >= (s.qtd || 1)); });
};

// ---- mágicas conjuradas na partida, por nome (pilha.ts, ao conjurar) ----
M.contaNome = (J: any, n: string) => { (J.nomesConj ||= {})[n] = (J.nomesConj[n] || 0) + 1; };
/** palavra 'segundaDoNome': esta mágica foi conjurada da mão e você já conjurou outra com o mesmo nome nesta partida (Approach of the Second Sun) */
M.PALAVRA.segundaDoNome = (e: Estado, ctx: Ctx) => {
  const o = e.objs[ctx.este], J = e.jogs[ctx.voce];
  return !!o && o.zona === 'pilha' && !!o.pil && o.pil.de === 'mao' && !o.copia && ((J.nomesConj || {})[o.n] || 0) >= 2;
};

// ---- dano a cada jogador no turno (J.danoT): "if an opponent was dealt 7 or more damage this turn" (Spinerock Knoll) ----
const evento0 = M.evento;
M.evento = (e: Estado, ev: any, ...r: any[]) => {
  if (ev && ev.ev === 'dano' && ev.jog !== undefined && ev.q > 0) {
    const J = e.jogs[ev.jog], T = J.danoT, n = T && T.t === e.turno.n ? T : { q: 0, nc: 0, comb: false };   // comb: Tymna; nc: fora de combate (Chandra)
    J.danoT = { t: e.turno.n, q: n.q + ev.q, comb: !!n.comb || !!ev.combate, nc: (n.nc || 0) + (ev.combate ? 0 : ev.q) };
  }
  return evento0(e, ev, ...r);
};
const danoNoTurno = (e: Estado, j: number) => { const T = e.jogs[j].danoT; return T && T.t === e.turno.n ? T.q : 0; };
M.PALAVRA.oponenteFerido7 = (e: Estado, ctx: Ctx) => M.vivos(e).some((j: number) => j !== ctx.voce && danoNoTurno(e, j) >= 7);

// ---- filtros sem lugar no filtros.ts (teto): um gancho só ----
/** true = o objeto NÃO bate. compradaNoTurno (Sylvan Library); maiorVm: "with the greatest mana value among creatures and
 *  planeswalkers they control" (Soul Shatter) = o de maior VM entre os do mesmo controlador que batem no resto do filtro */
const moida = (e: Estado, o: Obj) => o.zona === 'cemiterio' && !!o.moiT && o.moiT.t === e.turno.n && o.moiT.ts === o.ts;   // N'ghathrod
// ---- selar (702.171a): selada até o fim do turno; por = as viradas no custo, para "a creature that saddled it" (The Gitrog) ----
M.selar = (e: Estado, o: Obj, ctx: Ctx) => {
  const ant = M.selada(e, o) ? o.selada.por || [] : [], vir = (ctx.vir || []).map((l: Ref) => ({ id: l.id, ts: l.ts }));
  o.selada = { ts: o.ts, t: e.turno.n, por: [...ant, ...vir] }; M.log(e, o.n, 'fica selada');
};
const selou = (e: Estado, F: Obj | undefined, o: Obj) => !!F && M.selada(e, F) && (F.selada.por || []).some((r: Ref) => r.id === o.id && r.ts === o.ts);
// alvo da mágica/habilidade do evento (conjura/ativa), o mesmo objeto (400.7)
const miradoPeloEvento = (e: Estado, o: Obj, ctx: any) => { const S = ctx.ev && e.objs[ctx.ev.id];
  return !!S && !!S.pil && (S.pil.alvos || []).flat().some((a: any) => a && a.o === o.id && a.ts === o.ts); };
// ---- suspeitar (701.60): suspeita até sair do campo; tem ameaça e "não pode bloquear" (701.60c; Nelly Borca) ----
M.comSuspeita = (e: Estado, o: Obj, kw: PalavraChave[]) => o.zona === 'campo' && M.tempNoObj(e, o, 'suspeita') ? kw.concat([{ k: 'ameaca' }]) : kw;
Object.assign(H, {
  suspeitar: {
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const os = objsDe(e, f, ctx).filter(o => o.zona === 'campo' && M.temTipo(e, o, 'Creature')); if (!os.length) return;
      const ids = os.map(o => ({ id: o.id, ts: o.ts }));
      const est = [{ modo: 'naoPodeBloquear' }, { modo: 'suspeita' }];
      (e.efTemp || (e.efTemp = [])).push({ ctrl: ctx.voce, est, este: null, ids, fim: 'nunca', ts: ++e.ts });
      M.log(e, e.jogs[ctx.voce].nome, 'suspeita de', os.map(o => o.n).join(', '));
    },
  },
});
const escolhidoPor = (F: Obj | undefined, o: Obj) => !!F && !!F.escolha && !!F.escolha.obj && F.escolha.obj.id === o.id && F.escolha.obj.ts === o.ts;
M.filtroExtra = (e: Estado, o: Obj, f: any, ctx: any) => {
  // "transformed permanent" (712.8d): dupla face de transformar com o verso para cima; modal (712.8c) e ficha não (Gargantuan Slabhorn)
  if (f.transformada !== undefined && (o.face != null && !o.ficha && M.carta(o.n)?.forma === 'duplaFace') !== !!f.transformada) return true;
  if (f.compradaNoTurno !== undefined && M.compradaNoTurno(e, o) !== !!f.compradaNoTurno) return true;
  if (f.moidaNoTurno !== undefined && moida(e, o) !== !!f.moidaNoTurno) return true;   // "put there from their library this turn"
  if (f.aoCemiterioNoTurno !== undefined && (o.zona === 'cemiterio' && o.cemT === e.turno.n) !== !!f.aoCemiterioNoTurno) return true;   // lembrancas.ts
  if (f.exiladaNoTurno !== undefined && (o.zona === 'exilio' && o.exPor?.t === e.turno.n) !== !!f.exiladaNoTurno) return true;   // Maralen (exPor.t)
  if (f.vmPar !== undefined && ((M.dadoDe(e, o).vm || 0) % 2 === 0) !== !!f.vmPar) return true;   // Void Winnower (0 é par)
  if (f.suspeita !== undefined && M.tempNoObj(e, o, 'suspeita') !== !!f.suspeita) return true;   // 701.60 (Nelly Borca)
  if (f.incitada !== undefined && (M.tempNoObj(e, o, 'incitado') || M.estDaEquipada(e, o, 'incitado').length > 0) !== !!f.incitada) return true;   // 701.38
  if (f.selouEste && !selou(e, e.objs[ctx.este], o)) return true;   // "a creature that saddled it this turn" (702.171c)
  if (f.miradoPeloEvento && !miradoPeloEvento(e, o, ctx)) return true;   // "one of those permanents" (Orvar)
  if (f.escolhidoPorEste !== undefined && escolhidoPor(e.objs[ctx.este], o) !== !!f.escolhidoPorEste) return true;   // Zenos
  if (f.maiorVm) {
    const { maiorVm, ctrl, ...resto } = f, vm = (x: Obj) => M.dadoDe(e, x).vm || 0;
    if (e.campo.some(id => { const x = e.objs[id]; return x.ctrl === o.ctrl && vm(x) > vm(o) && M.bate(e, x, { ...resto, zona: 'campo' }, ctx); })) return true;
  }
  return false;
};
/** alvo magicaOuHab com mira {voce, f}: "spell or ability that targets you or a creature you control" (Siren Stormtamer) */
M.miraOk = (e: Estado, o: Obj, a: any, ctx: any) => {
  if (!a.mira) return true;
  const bate = (x: AlvoEscolhido) => a.mira.algum ? true : x.jog !== undefined ? !!a.mira.voce && x.jog === ctx.voce   // algum: Wyll's Reversal
    : !!a.mira.f && !!e.objs[x.o!] && M.bate(e, e.objs[x.o!], { ...a.mira.f, zona: 'campo' }, ctx);
  return !!o.pil && (o.pil.alvos || []).flat().some((x: AlvoEscolhido) => !!x && bate(x));
};

/** cond existe com porOponente: "if an opponent controls three or more creatures" (Defense of the Heart), "if an opponent controls
 *  no basic lands" (Hagra Mauling, max 0) = ALGUM oponente cumpre; a contagem de cada um à parte (o filtro vem com ctrl 'oponente') */
M.porOponente = (e: Estado, f: any, ctx: any): number[] => {
  const l = M.objetosQue(e, f, ctx); return M.vivos(e).filter((j: number) => j !== ctx.voce).map((j: number) => l.filter((o: Obj) => o.ctrl === j).length);
};

// ---- efeitos novos ----
/** agente básico, pergunta 'pilha': ao separar, põe na mais leve; escolher a sacrificada (Liliana of the Veil): a mais leve;
 *  pega (Fact or Fiction): a mais pesada */
M.pilhaAgente = (p: Pergunta) => { const S = (p.ctx && p.ctx.somas) || [0, 0]; return p.ctx && p.ctx.pega ? (S[0] >= S[1] ? 0 : 1) : S[0] <= S[1] ? 0 : 1; };
Object.assign(H, {
  // "Reveal the top five cards of your library. An opponent separates those cards into two piles. Put one pile into your
  // hand and the other into your graveyard" (Fact or Fiction): o oponente escolhido separa carta a carta; você escolhe a pilha
  pilhasTopo: {
    campos: ['olha', 'para', 'resto', 'fundo'], qtd: (q: unknown) => q === undefined,   // resto grimorio + fundo: Jace, Architect of Thought
    ok: (f: Efeito) => Number.isInteger(f.olha) && f.para === 'mao' && !f.quem && f.em === undefined
      && (f.resto === 'cemiterio' || (f.resto === 'grimorio' && f.fundo === true)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: any) {
      const j = ctx.voce, cartas = topoDe(e.jogs[j].zonas.grimorio, f.olha); if (!cartas.length) return;
      const sep = jogsDe(e, { op: 'pilhasTopo', quem: 'oponente' }, ctx)[0] ?? j;
      const P: number[][] = [[], []], soma = [0, 0];
      for (const id of cartas) {
        const k = ask(sep, 'pilha', [0, 1].map(v => ({ a: 'pilha', v, id })), { id, somas: [...soma] }).v;
        P[k].push(id); soma[k] += M.dadoDe(e, e.objs[id]).vm || 0.5;
      }
      const k = ask(j, 'pilha', [0, 1].map(v => ({ a: 'pilha', v })), { somas: [...soma], pega: true }).v;
      M.log(e, e.jogs[j].nome, 'revela', cartas.map(id => e.objs[id].n).join(', '), '— fica com', P[k].map(id => e.objs[id].n).join(', ') || 'nada');
      for (const id of P[k]) M.mover(e, id, 'mao');
      for (const id of P[1 - k]) M.mover(e, id, f.resto, { topo: f.resto !== 'grimorio' });
    },
  },
  // "Repeat the following process X times. Each opponent loses 3 life unless that player sacrifices a nonland permanent of
  // their choice or discards a card" (Torment of Hailfire): vezes = quantas repetições; a cada uma, cada um escolhe (evitarPerda)
  // qtd contada uma vez ao resolver, do ponto de vista de quem controla
  // ("2 life for each instant and sorcery card in your graveyard", Fandaniel)
  perderAMenosQue: {
    campos: ['vezes', 'descartar', 'sacrificar'],
    ok: (f: Efeito) => f.qtd !== undefined && (f.descartar === undefined || f.descartar === true)
      && (f.sacrificar === undefined || M.filtroOk(f.sacrificar)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: any) {   // muda o estado entre as perguntas: o progresso fica no ctx e cada passo é uma etapa (pilha.ts rodarProc)
      const R = ctx.perdeAMQ || (ctx.perdeAMQ = { i: 0, k: 0, vezes: f.vezes === undefined ? 1 : qtdDe(e, f.vezes, ctx), js: jogsDe(e, f, ctx),
        q: Math.max(0, qtdDe(e, f.qtd, ctx)) }), q = R.q;
      for (; R.i < R.vezes; R.i++, R.k = 0) for (; R.k < R.js.length; R.k++) {
        const j = R.js[R.k], J = e.jogs[j]; if (J.saiu) continue;
        const ops: any[] = [{ a: 'perder', q }];
        if (f.descartar) for (const id of J.zonas.mao) ops.push({ a: 'descartar', id });
        const sac = f.sacrificar ? M.objetosQue(e, { ...f.sacrificar, ctrl: 'voce', zona: 'campo' }, { voce: j }) : [];
        for (const o of sac) ops.push({ a: 'sacrificar', id: o.id });
        const r = ops.length > 1 ? ask(j, 'evitarPerda', ops, { q, custo: 'escolha' }) : ops[0];
        if (r.a === 'descartar') M.descartar(e, j, [r.id]);
        else if (r.a === 'sacrificar') M.mover(e, r.id, 'cemiterio', { sac: true });
        else if (!M.vidaFixa(e, j)) M.perderVida(e, j, q);
        if (ask.etapa) ask.etapa();
      }
      ctx.perdeAMQ = null;
    },
  },
});

// ---- lote 26: −X de lealdade (Ugin, Tezzeret the Seeker), VM par (Void Winnower), cavar senão-mão (Planar Genesis), teto do X (Open the Way) ----
/** custo de lealdade (606.4): '-X' tira o X anunciado */
M.custoLeal = (a: any, x: number): number => a.lealdade === '-X' ? -x : a.lealdade;
/** −X: anuncia o X (601.2b via 602.2b), de 0 até a lealdade que tem (pilha.ts ativar) */
M.xLealdade = (e: Estado, j: number, o: Obj, a: any, ask: any): number => {   // −X: só os X com alvo legal e até os alvos que existem (Dyfed)
  if (a.lealdade !== '-X') return 0;
  const teto = M.tetoXAlvos(e, a, { voce: j, este: o.id }, o.marc.loyalty || 0);
  return ask(j, 'x', M.listarXLealdade(e, j, o, a).filter((v: number) => v <= teto).map((v: number) => ({ a: 'x', v })).reverse(), { id: o.id, leal: true }).v;
};
/** IA do −X: "exile/destroy each …" → o X que tira mais do oponente que dela; senão o maior X que deixa o planeswalker vivo */
M.xLealIA = (e: Estado, p: Pergunta): number => {
  const F = e.objs[p.ctx.id], a = (M.atvDe(e, F) || []).find((x: any) => x.lealdade === '-X'), f0 = a && (a.fx || [])[0];
  const vivo = Math.max(0, p.ops.findIndex((op: any) => op.v <= Math.max(0, (F.marc.loyalty || 0) - 1)));
  if (!f0 || !f0.em || !f0.em.todos || !['exilar', 'destruir'].includes(f0.op)) return vivo;
  const nota = (v: number) => M.objetosQue(e, f0.em.todos, { voce: p.j, este: F.id, x: v })
    .reduce((s: number, x: Obj) => s + (x.ctrl === p.j ? -1.5 : 1) * (1 + (M.dadoDe(e, x).vm || 0) / 4), 0);
  let melhor = -1, nm = 0;
  p.ops.forEach((op: any, k: number) => { const n = nota(op.v); if (n > 0 && n >= nm) { nm = n; melhor = k; } });   // empate: o menor X (guarda lealdade)
  return melhor >= 0 ? melhor : p.ops.findIndex((op: any) => op.v === 0);
};
/** "Your opponents can't block with creatures …" de uma permanente: est naoPodeBloquear com afeta filtro (combate.ts podeBloquear) */
M.bloqueioProibido = (e: Estado, b: Obj): boolean => e.campo.some(id => {
  const F = e.objs[id];
  return (M.dadoDe(e, F).est || []).some((s: any) => s.modo === 'naoPodeBloquear' && s.afeta && typeof s.afeta === 'object' && !s.afeta.este
    && !s.se && M.bate(e, b, { ...s.afeta, zona: 'campo' }, { voce: F.ctrl, este: F.id }));
});
/** cavar senao 'mao': não pegou nenhuma → uma das vistas vai para a mão (fx/zonas.ts cavar) */
M.cavarSenao = (e: Estado, f: Efeito, j: number, vistos: number[], plano: any[], ask: any) => {
  if (f.senao !== 'mao' || !vistos.length) return;
  for (const id of escolherN(ask, j, 'cavar', vistos, 1, { ctx: { para: 'mao' } })) plano.push({ id, j, para: 'mao', virada: false });
};
/** "seus oponentes não podem conjurar" de permanente: seJog (Angelic Arbiter) e o filtro f da mágica o (Void Winnower, Drannith) — estado/zonas.ts */
M.naoConjVale = (e: Estado, j: number, s: any, o: Obj | undefined, F: Obj): boolean =>
  (!s.seJog || M.jogFez(e, j, s.seJog)) && (!s.f || (!!o && M.bate(e, o, s.f, { voce: F.ctrl, cadaAtual: j, este: F.id })))   // cadaAtual: quem conjura
  && (!s.limite || conjFeitas(e, j, s.f, F.ctrl) >= s.limite);
/** de quem é o "não pode conjurar": cadaOponente/oponente = dos outros; cadaJogador = todos (Deafening Silence); encantado (Curse of Exhaustion) */
M.naoConjQuem = (s: any, dono: number, j: number, encJog?: number): boolean =>
  s.afeta === 'voce' ? dono === j   // efTemp de quem o recebeu (Hope of Ghirapur, Orim's Chant)
  : s.afeta === 'cadaOponente' || s.afeta === 'oponente' ? dono !== j : s.afeta === 'encantado' ? encJog === j : s.afeta === 'cadaJogador';
/** "can't cast more than N [f] each turn" (Deafening Silence): as mágicas [f] que j já conjurou neste turno (conjH, cópia na pilha) */
const conjFeitas = (e: Estado, j: number, f: any, voce: number) => {
  const H = e.jogs[j] && e.jogs[j].conjH; return H && H.t === e.turno.n ? H.l.filter((m: Obj) => !f || M.bate(e, m, f, { voce })).length : 0;
};
/** "X can't be greater than …" (xMax da carta): o teto do X ao conjurar (pilha/escolher.ts tetoXAlvos) */
M.tetoXCarta = (e: Estado, d: any, ctx: Ctx, mx: number): number => d.xMax === undefined ? mx : Math.min(mx, Math.max(0, qtdDe(e, d.xMax, ctx)));
M.CARTA_OK.add('xMax');   // a régua (cobertura.ts) sabe que o campo é lido

// ---- lote 27: Silent Arbiter (506.6/509.1c), Ram Through (dano excedente, 120.10), Millikin (moer como custo de mana) ----
const totalArbitro = (e: Estado, modo: string) => {
  let m = Infinity;
  for (const id of e.campo) for (const s of M.dadoDe(e, e.objs[id]).est || [])
    if (s.modo === modo && s.afeta === 'cadaJogador' && Number.isInteger(s.qtd)) m = Math.min(m, s.qtd);
  return m;
};
/** "No more than one creature can attack each combat": teto de atacantes no combate todo (combate.ts) */
M.maxAtkTotal = (e: Estado): number => totalArbitro(e, 'maxAtacantes');
/** o teto de atacantes num alvo: o do jogador atacado (Mirri, cache em lim) e o do combate todo */
M.limAtk = (e: Estado, t: any, lim: number[], tot: number) => Math.min(tot, t.o !== undefined ? M.maxNeste(e, t.o) : lim[t.jog] ??= M.maxAtacantes(e, t.jog));
M.cabeAtk = (decl: Record<string, any>, t: any, lim: number, tot: number): boolean => Object.keys(decl).length < tot
  && (lim === Infinity || Object.values<any>(decl).filter(x => t.jog !== undefined ? x.jog === t.jog : x.o === t.o).length < lim);
/** "can't attack a player it has already attacked this turn" (Port Razer): tira dos alvos os jogadores que esta já atacou (combate.ts) */
M.semReataque = (e: Estado, id: number, ls: any[]): any[] => {
  const o = e.objs[id]; if (!(M.dadoDe(e, o).est || []).some((s: any) => s.modo === 'naoAtacaJaAtacado')) return ls;
  const ja = (e.turno.ataques || []).filter((r: any) => r.id === o.id && r.ts === o.ts).map((r: any) => r.jog);
  return ls.filter(t => t.jog === undefined || !ja.includes(t.jog));
};
/** "No more than one creature can block each combat": o teto do defensor d (C.limBloq, Mirri) e o do combate todo menos os já declarados */
M.limBloqueio = (e: Estado, C: any, d: number): number | undefined => {
  const l = (C.limBloq || {})[d], t = totalArbitro(e, 'maxBloqueadores'); if (t === Infinity) return l;
  const ja = (C.atk || []).reduce((s: number, r: any) => s + (r.bloq || []).length, 0);
  return Math.min(l ?? Infinity, Math.max(0, t - ja));
};
/** dano com excedente 'controlador' (Ram Through): com atropelar, o que passa do letal vai para o controlador da criatura (fx/jogo.ts dano) */
M.parteExc = (e: Estado, f: Efeito, o: Obj, v: number, fonte: any): number => {
  if (f.excedente !== 'controlador' || !M.temTipo(e, o, 'Creature') || !(fonte.kw || []).some((k: PalavraChave) => k.k === 'atropelar')) return v;
  const letal = (fonte.kw || []).some((k: PalavraChave) => k.k === 'toqueMortifero') ? (o.dano > 0 ? 0 : 1) : Math.max(0, M.resistencia(e, o) - o.dano);
  const exc = v - letal; if (exc <= 0) return v;
  const j = o.ctrl, w = M.substDano(e, exc, { fonte: fonte.o, jog: j });
  if (w > 0 && !M.protegeJog(e, j, fonte.o)) {
    M.danoJogador(e, j, w, fonte.kw, false, fonte.ctrl);
    if ((fonte.kw || []).some((k: PalavraChave) => k.k === 'vinculoVida')) M.ganharVida(e, fonte.ctrl, w);
    M.evento(e, { ev: 'dano', fonte: fonte.o ? fonte.o.id : -1, combate: false, jog: j, q: w });
  }
  return letal;
};

// ---- Omnath, Locus of Mana: a mana verde não esvazia (est manaFica, 106.4) e conta {de 'voce', o 'reserva', cores} ----
/** quanta mana das cores (sem gastar) o jogador tem na reserva */
M.naReserva = (J: any, cores: string): number => [...(cores || '')].reduce((s, k) => s + ((J.reserva || {})[k] || 0), 0);
/** esvaziarReservas (mana.ts): r é o que fica; as cores de est manaFica (afeta 'voce') de uma permanente do jogador não saem */
M.manaQueFica = (e: Estado, J: any, r: any) => {
  const j = e.jogs.indexOf(J); let inc = '';
  for (const id of e.campo) { const F = e.objs[id]; if (F.ctrl !== j) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'manaFica' && s.afeta === 'voce') {
      if (s.incolor) inc = 'C'; else if (s.viraCor && !inc) inc = s.viraCor;   // a primeira que vale (Ozai: vermelha)
      for (const k of s.cores || '') r[k] = J.reserva[k];
    } }
  for (const t of e.efTemp || []) if (t.ctrl === j) for (const s of t.est) if (s.modo === 'manaFica') for (const k of s.cores || '') r[k] = J.reserva[k];
  // Horizon Stone/Kruphix: a que sairia vira incolor; viraCor (Ozai): vira daquela cor (106.4)
  // a sobra de cada tipo sai do que ficava ANTES de somar (a incolor que já fica não desconta a das cores: 3C+2U → 5C)
  const fica = { ...r };
  if (inc) for (const k of Object.keys(J.reserva)) { const sobra = J.reserva[k] - (fica[k] || 0); if (sobra > 0) r[inc] = (r[inc] || 0) + sobra; }
  return r;
};
/** morbid e "the number of creatures that died this turn" (Spymaster's Vault): masmorras.ts chama a cada criatura que morre */
M.contaMorte = (e: Estado) => {
  (e as any).mortesT = { t: e.turno.n, n: M.mortesT(e) + 1 }; e.morreuT = e.turno.n;
};
M.mortesT = (e: Estado): number => { const T = (e as any).mortesT; return T && T.t === e.turno.n ? T.n : 0; };
/** contagem {de 'sacrificadas'}: poder/resist/vm (soma) ou quantos; f só com quantos ("if the sacrificed creature was legendary", Nasty End) */
M.sacContaOk = (c: any, chaves: (c: any, l: string[]) => boolean) => {
  const j = c.junta, o = c.o;
  if (c.f !== undefined) return o === 'quantos' && !j && M.filtroOk(c.f) && chaves(c, ['f']);
  return (['poder', 'resist', 'vm'].includes(o) && (!j || j === 'soma') || o === 'quantos' && !j) && chaves(c, ['junta']);
};

// ---- "entra com um marcador para cada … que você já controla" (614.12; Giada, Font of Hope: "Angel you already control"):
// a conta olha o campo de antes de ela entrar; o motor conta com ela já no campo, então a que entra sai da conta ----
M.contaEntrando = (e: Estado, o: Obj, v: any, cx: Ctx): number => {
  const c = v && typeof v === 'object' && M.qn(v).conta, fc = c && c.o === 'quantos' && c.de && c.de.f;
  return fc && (fc.zona || 'campo') === 'campo' && o.zona === 'campo' && M.bate(e, o, { ...fc, zona: 'campo' }, cx) ? v.mult || 1 : 0;
};

// ---- perder vida (119.7): devolve a vida perdida de fato, o "life lost this way" (Gray Merchant, Kokusho, Exsanguinate) ----
M.perderVidaFx = (e: Estado, js: number[], q: number): number => js.reduce((s, j) => s + (M.vidaFixa(e, j) ? 0 : M.perderVida(e, j, q) || 0), 0);

// ---- tipo fora do campo (Arcane Adaptation, Maskwood Nexus): a estática contínua com afeta zona 'qualquer' (ou lista de zonas
// sem o campo) muda também a mágica na pilha e a carta fora do campo (sub, metamorfo, tipo a mais e cores; 611.3a): Encroaching
// Mycosynth (vira artefato), Mycosynth Lattice (incolor). Gancho em estado/dados.ts (M.dadoDe); lista por e.ts ----
let FORA: { e: Estado | null; ts: number; l: [Obj, any][] } = { e: null, ts: -1, l: [] }, dentroFora = false;
const MUDOU = new WeakMap<Obj, { k: string; d0: any; d: any }>();
const zonaFora = (z: any) => z === 'qualquer' || (Array.isArray(z) && z.length > 0 && !z.includes('campo'));
const ehFora = (s: any) => s.modo === 'continuo' && !s.se && s.afeta && typeof s.afeta === 'object' && zonaFora(s.afeta.zona)
  && (s.sub || s.kw || s.tipo || typeof s.cores === 'string');
M.foraDoCampo = (e: Estado, o: Obj, d: any) => {
  if (dentroFora || o.hab) return d; d = M.proprioFora(d);
  if (FORA.e !== e || FORA.ts !== e.ts) {
    const l: [Obj, any][] = [];
    for (const id of M.indiceCampo(e).est) { const F = e.objs[id]; for (const s of M.dadoDe(e, F).est || []) if (ehFora(s)) l.push([F, s]); }
    FORA = { e, ts: e.ts, l };
  }
  if (!FORA.l.length) return d;
  const k = e.ts + FORA.l.map(([F]) => '|' + (F.escolha && F.escolha.tipo)).join(''), c = MUDOU.get(o); if (c && c.k === k && c.d0 === d) return c.d;
  let r = d; dentroFora = true;
  try {
    for (const [F, s] of FORA.l) {
      if (!M.bate(e, o, s.afeta, { voce: F.ctrl, este: F.id })) continue;
      const sub = (s.sub || []).map((x: string) => x === 'escolhido' ? F.escolha && F.escolha.tipo : x).filter(Boolean);
      r = { ...r, ...(sub.length ? { sub: [...new Set([...(r.sub || []), ...sub])] } : {}), ...(s.kw ? { kw: [...(r.kw || []), ...s.kw] } : {}) };
      if (s.tipo) r = { ...r, tipos: [...new Set([...(r.tipos || []), ...s.tipo])] };   // "in addition to their other types" (205.1b)
      if (typeof s.cores === 'string') r = { ...r, cores: s.cores };                   // 105.2c: '' = incolor (Mycosynth Lattice)
    }
  } finally { dentroFora = false; }
  MUDOU.set(o, { k, d0: d, d: r }); return r;
};
