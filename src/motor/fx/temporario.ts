// src/motor/fx/temporario.ts — op efeitoTemporario (CR 611.2b, 114.4): estáticas, substituições e gatilhos com prazo
// ("neste turno", "até o seu próximo turno", emblema). Saiu de fx/permanentes.ts e efeitos.ts na T18 (02/12/2026).
// O efeito vai para e.efTemp; quem lê cada estática está anotado no tempEstOk.
import { M, type Ctx, type Efeito, type Estado, type Estatica, type Obj, type Subst, type Gatilho, type Perguntar, type EfTemp, type Ativada } from '../nucleo';
import { H, tipoSubst, objsDe, jogsDe } from '../efeitos';

const ehFiltro = (a: unknown): a is Record<string, unknown> => !!a && typeof a === 'object' && M.filtroOk(a);
const voceOuTodos = (s: Estatica) => s.afeta === 'voce' || s.afeta === 'cadaJogador';
const protOk = (s: Estatica) => s.de === 'tudo' || ((s.kw || []).length === 1
  && ((s.kw[0].k === 'protecao' && s.kw[0].de === 'tudo' && Object.keys(s.kw[0]).length === 2)
    || (s.kw[0].k === 'antimagia' && Object.keys(s.kw[0]).every(k => k === 'k'
      || (k === 'de' && typeof s.kw[0].de === 'string') || (k === 'f' && M.filtroOk(s.kw[0].f))))));   // f: só mágicas (Autumn's Veil)
// "não podem atacar você neste turno" (Champions of Minas Tirith): combate.ts alvosAtaque
const contraVoce = (s: Estatica) => s.afeta === undefined && !!s.contra && Object.keys(s.contra).length === 1 && s.contra.jog === 'voce';

const KW_PILHA = ['cascata', 'tempestade', 'improvisar', 'convocar', 'ripple'];   // M.kwNaPilha: Yidris, Storm; M.kwDaProxima: Archway, Wand of the Worldsoul
// estática dada por efeitoTemporario que algum leitor conhece (estado.ts: M.tempNoObj, M.vidaFixa, M.protegeJog)
function tempEstOk(s: Estatica, f: Efeito) {
  const ks = Object.keys(s), so = (...a: string[]) => ks.every(k => ['modo', 'afeta', ...a].includes(k));
  const objOk = s.afeta === 'este' || (s.afeta === undefined && f.em !== undefined) || ehFiltro(s.afeta);
  switch (s.modo) {
    // naoPodeAtivar: M.ativBloqueada (Koma). naoPerdeJogo neste turno: Angel's Grace; cadaJogador: Everybody Lives! (M.naoPerde, M.vidaFixa)
    case 'vidaNaoMuda': case 'naoPerdeVida': return voceOuTodos(s) && so();
    // se: só no emblema (lido em estJog, estado/zonas.ts): "as long as you control a Gideon planeswalker" (Gideon of the Trials)
    case 'naoPerdeJogo': return voceOuTodos(s) && so('soVida', 'se') && (s.soVida === undefined || s.soVida === true)
      && (s.se === undefined || (f.emblema === true && M.seOk(s.se)));
    case 'protecaoJogador': return voceOuTodos(s) && so('kw', 'de') && protOk(s);
    case 'naoPodeSerBloqueada': case 'naoPodeBloquear': case 'deveAtacar': case 'incitado': case 'deveSerBloqueada':
    case 'naoPodeAtivar': case 'atacaComDefensor': case 'deveAtacarFonte': return objOk && so();   // deveAtacarFonte: combate.ts
    case 'lealdadeInstantanea': return s.afeta === 'voce' && so();   // emblema (Teferi, Temporal Archmage): M.lealInstantanea
    case 'comoSemAntimagia': return ehFiltro(s.afeta) && so('jogadores', 'soSuas') && [undefined, 'oponentes'].includes(s.jogadores)   // sem-antimagia.ts
      && [undefined, true].includes(s.soSuas);
    case 'manaFica': return s.afeta === 'voce' && so('cores') && !!s.cores && f.dura === 'fimDoTurno';   // M.manaQueFica (The Last Agni Kai)
    case 'desviraNoTurnoDeOutro': return f.emblema === true && ehFiltro(s.afeta) && so();               // emblema do Teferi −7: desvirar.ts
    case 'direcaoAtaque': return f.em === undefined && so();   // Teyo −2: escolhe esquerda/direita ao resolver (estado/lembrancas.ts)
    case 'terraExtra': return s.afeta === 'voce' && so('qtd') && Number.isInteger(s.qtd) && s.qtd > 0;   // lido em turno.ts
    case 'maoMax': return s.afeta === 'voce' && so('qtd') && (s.qtd === 'tudo' || Number.isInteger(s.qtd));
    case 'danoNaoPrevenivel': return (s.afeta === 'cadaJogador' || ehFiltro(s.afeta)) && so('combate')   // M.substDano
      && [undefined, true].includes(s.combate);
    // 7b com prazo (Sephiroth): e.temp.base; 'este' e só pBase/rBase, número ou contagem lida ao resolver (PuPu UFO, 608.2h)
    case 'ptDefinido': return f.em === undefined && (ehFiltro(s.afeta) || s.afeta === 'este') && so('pBase', 'rBase') && f.dura === 'fimDoTurno'
      && [s.pBase, s.rBase].every(n => n === undefined || Number.isInteger(n) || (!!n && typeof n === 'object' && !!(n as any).conta))
      && (s.pBase !== undefined || s.rBase !== undefined);
    // com filtro: "creatures can't attack this turn" (Orim's Chant com chute): combate.ts estEste
    // filtro + contra 'voce': "creatures that player controls can't attack you … until your next turn" (Orzhov Advokist; ctrl cadaAtual preso)
    case 'naoPodeAtacar': return (so('contra') && contraVoce(s)) || (ehFiltro(s.afeta) && (so() || (so('contra') && contraVoce({ ...s, afeta: undefined }))));
    case 'semRegraLenda': return f.em === undefined && ehFiltro(s.afeta) && so();                    // Hall of Echoes: turno.ts (704.5j)
    // "until your next turn, creatures can't attack you unless their controller pays {2}" (Summon: Yojimbo): custoCombate (combate.ts)
    case 'ataqueCusta': return f.em === undefined && ehFiltro(s.afeta) && so('contra', 'custo') && !!s.custo
      && !!s.contra && Object.keys(s.contra).length === 1 && s.contra.jog === 'voce';
    case 'naoGanhaVida': return (s.afeta === 'cadaOponente' || voceOuTodos(s)) && so();               // Roiling Vortex: M.semGanhoVida
    // Tarrian's Journal (limite 1), Walk-In Closet (exilaAoSair), emblema do Wrenn: pilha/permissoes.ts
    case 'podeJogar': return f.em === undefined && (s.de === 'cemiterio' || (s.de === 'grimorio' && s.afeta?.topo === true))
      && ehFiltro(s.afeta) && so('de', 'limite', 'exilaAoSair', 'soConjurar', 'aoJogar')
      // aoJogar: "if you do, it enters with…" (The Tomb of Aclazotz): pilha/ao-jogar.ts
      && (s.aoJogar === undefined || (Array.isArray(s.aoJogar) && s.aoJogar.length > 0 && M.fxSuportado(s.aoJogar as any)))
      && (s.limite === undefined || s.limite === 1) && (s.exilaAoSair === undefined || s.exilaAoSair === true);
    // retrace/fuga dados ao cemitério por emblema (Wrenn and Six) ou até o fim do turno (Grim Captain's Locker): M.fugaTemp
    case 'darRetrace': case 'darFuga': return f.em === undefined && ehFiltro(s.afeta) && so('exilar', 'custo', 'se')
      && (s.modo === 'darRetrace' ? s.exilar === undefined : Number.isInteger(s.exilar));
    // emblema da Tamiyo: lido no altDados (pilha.ts)
    // pagar vida pela VM no lugar da mana, neste turno (Gwenom, Remorseless; o Bolas's Citadel é a permanente): pilha/conjurar.ts
    case 'custoAlternativo': return f.em === undefined && ehFiltro(s.afeta) && !s.limite && M.estAltOk(s)
      && (s.gratis === true || (!!s.pagar && Object.keys(s.pagar).every(k => k === 'vida')));
    case 'podeOlhar': return f.em === undefined && ehFiltro(s.afeta) && s.afeta.topo === true && so();   // M.olhaTopo (pilha/permissoes.ts)
    case 'naoPodeConjurar': return s.afeta === 'voce' ? so('f') && (!s.f || M.filtroOk(s.f))   // M.naoConjura (f: Hope of Ghirapur)
      : (s.afeta === 'cadaOponente' || s.afeta === 'cadaJogador') && so('f') && (!s.f || M.filtroOk(s.f));
    // "spells that player casts cost {2} less until your next turn" (Will Kenrith −2): mana-reducao.ts
    // aumento de custo até o fim do turno / seu próximo turno (Elspeth Conquers Death II): pilha/aumento.ts
    case 'aumentaCusto': return f.em === undefined && ehFiltro(s.afeta) && M.estAumentaMagOk(s) && !s.foraDoTurno && !s.deZonas && s.afeta.ctrl !== 'encantado';
    case 'reduzCusto': return f.em === undefined && ehFiltro(s.afeta) && !s.deHabil && !s.se && !s.de && M.estReduzOk(s);
    case 'conjurarComLampejo': return s.afeta === 'voce' && so('f') && (!s.f || M.filtroOk(s.f));     // pilha.ts (M.lampejoDado)
    // emblema do Sorin: lido nas camadas; com habil: emblema da Liliana of the Dark Realms (M.temHabil olha o e.efTemp)
    case 'continuo': return f.em === undefined && ehFiltro(s.afeta)
      && (((s.afeta.zona === undefined || s.afeta.zona === 'campo') && M.estContOk(s))
        || (s.afeta.zona === 'cemiterio' && so('kw') && (s.kw || []).length === 1 && s.kw[0].k === 'flashback')   // Past in Flames: flashDe
        || (s.afeta.zona === 'pilha' && so('kw') && (s.kw || []).length > 0 && s.kw.every((x: { k: string }) => KW_PILHA.includes(x.k))));
  }
  return false;
}

// quem 'alvoJogador': o efeito é do jogador alvo (o 'voce' das estáticas dele = esse jogador; Orim's Chant)
// 'controladorDoAlvo': de quem controla o objeto alvo 0 (LKI se saiu da pilha; Render Silent: "its controller can't cast spells this turn")
const QUEM_JOG = ['alvoJogador', 'controladorDoAlvo'];
const quemOk = (f: Efeito) => f.quem === undefined || f.quem === 'voce' || (QUEM_JOG.includes(f.quem) && f.em === undefined
  && !(f.subst || []).length && (!(f.gat || []).length || (f.emblema === true && f.dura === 'sempre'))   // gat: só emblema (Ob Nixilis Reignited)
  && (f.est || []).every((s: Estatica) => s.afeta === 'voce' || (ehFiltro(s.afeta) && s.afeta.ctrl === 'voce')));   // filtro 'voce': Bigger on the Inside
// substituição: dano, ficha (Kaya, Geist Hunter −2; substsDe lê o e.efTemp), "a próxima mágica anulada" (proximaMagica)
// ou vaiCemiterio muda.para (Yawgmoth's Will: estado/substzona.ts lê o e.efTemp)
const QUEM_PROX = new Set(['zona', 'tipo', 'sub', 'nao', 'cor']);   // "the next instant or sorcery spell" (Overmaster): o filtro da próxima mágica
const substOkT = (f: Efeito, s: Subst) => f.proximaMagica
  ? s.ev === 'anulada' && M.substOk(s) && s.quem.zona === 'pilha' && Object.keys(s.quem).every(k => QUEM_PROX.has(k))
  : (tipoSubst(s) === 'dano' || tipoSubst(s) === 'ficha' || s.ev === 'anulada' || (s.ev === 'vaiCemiterio' && !!s.muda && !s.talvez)) && M.substOk(s)
    && (!(s.quem && s.quem.este) || (tipoSubst(s) === 'dano' && f.em === undefined && Object.keys(s.quem).length === 1));
// anulada: Veil of Summer; quem este: a própria fonte, presa ao objeto (Gideon: "prevent all damage that would be dealt to him this turn")
// "the next spell of the chosen type … as though it had flash" (Progenitor's Icon)
// herdaAlvos (603.7c): o gatilho temporário usa os alvos de quem o criou; sem ele, {alvo:N} só com o alvo N declarado no gatilho
M.alvosGatOk = (g: Gatilho) => g.herdaAlvos === true ? !(g.alvos || []).length
  : g.herdaAlvos === undefined && M.alvosUsados(g.fx).every((i: number) => (g.alvos || [])[i]);
const proxOk = (f: Efeito) => !f.proximaMagica || (f.em === undefined && !(f.gat || []).length && f.dura === 'fimDoTurno'
  && (!(f.est || []).length || (!(f.subst || []).length && f.est.every((s: Estatica) => s.modo === 'conjurarComLampejo'
    || (s.modo === 'continuo' && ehFiltro(s.afeta) && s.afeta.zona === 'pilha')))));   // "the next instant or sorcery … has storm" (Storm, Force of Nature)
// em alvo + quem lembrada: "sempre que uma delas…" (Tamiyo +1)
const gatOkT = (f: Efeito, g: Gatilho) => (f.em === undefined || (typeof f.em === 'object' && !!g.quem && g.quem.lembrada === true))
  && M.gatOk(g.proxima ? semProxima(g) : g) && !(g.quem && g.quem.este) && (g.proxima === undefined || g.proxima === true);
const semProxima = ({ proxima: _p, ...g }: Gatilho) => g as Gatilho;   // "when you next …": só no efeito temporário (gatilhos.ts tira depois da 1ª)

// 611.2c: dentro do repetirCada, o "that player" do filtro (ctrl 'cadaAtual') fica preso no jogador da vez ('jogN', como o por do fx/permanentes.ts)
const cadaPreso = (x: Estatica, ctx: Ctx) => ehFiltro(x.afeta) && x.afeta.ctrl === 'cadaAtual' && ctx.cadaAtual !== undefined
  ? { ...x, afeta: { ...x.afeta, ctrl: 'jog' + ctx.cadaAtual } } : x;
const foraDoCampo = (z: any) => ['cemiterio', 'exilio', 'mao', 'grimorio'].includes(z);

// "jogar do cemitério" dado por efeito temporário ou emblema (611.2, 114.4): Tarrian's Journal ("once this turn": t.pjUso,
// marcado ao conjurar em pilha.ts), Walk-In Closet, Wrenn and Realmbreaker; do topo do grimório (The Belligerent). Lido em pilha/permissoes.ts.
M.permTemp = (e: Estado, j: number) => (e.efTemp || []).filter(t => t.ctrl === j).flatMap(t => t.est
  .filter((s: Estatica) => s.modo === 'podeJogar' && (s.de === 'cemiterio' || s.de === 'grimorio') && !(s.limite && t.pjUso === e.turno.n))
  .map((s: Estatica) => ({ s, ctx: { voce: j, este: -1, temp: t } as Ctx })));

M.fugaTemp = (e: Estado, j: number) => (e.efTemp || []).filter(t => t.ctrl === j).map(t => ({ est: t.est || [], ctx: { voce: j, este: -1, temp: t } as Ctx }));

// "até o seu próximo turno" acaba no começo do turno de j (611.2b): o e.efTemp e o o.anim do animar (Nissa, Karn)
// "during target player's next turn" (dura proximoTurnoDele; Gideon Jura, Rowan Kenrith +2): o efeito fica guardado no jogador
// (J.efAdiado) e só entra no e.efTemp no começo do próximo turno dele, com fim 'turno' (acaba na limpeza desse turno, 514.2).
// Quem lê o e.efTemp não muda: antes de começar, o efeito simplesmente não está lá.
M.fimProxTurno = (e: Estado, j: number) => {
  if (e.efTemp && e.efTemp.length) e.efTemp = e.efTemp.filter(t => t.fim !== j);
  const J = e.jogs[j] as any;
  if (J && J.efAdiado && J.efAdiado.length) { (e.efTemp || (e.efTemp = [])).push(...J.efAdiado); J.efAdiado = []; }
  for (const id of e.campo) {
    const o = e.objs[id]; if (!o.anim || !o.anim.some((a: any) => a.fim === j)) continue;
    o.anim = o.anim.filter((a: any) => a.fim !== j); e.vCamada = (e.vCamada || 0) + 1;
  }
};
// "until the end of your next turn" (611.2b; Light Up the Stage, Single Combat): fim {fimDe: j, n: o turno em que começou};
// acaba na limpeza (514.2) de um turno de j depois daquele. fimDe(e, j) monta; acabouFimProx(e, fim) diz se acaba agora.
M.fimDe = (e: Estado, j: number) => ({ fimDe: j, n: e.turno.n });
// o fim da permissão de jogar (op jogar com dura; lido no turno.ts): "until your next end step" (Inti) = {final: j}
M.fimPermissao = (e: Estado, dura: string, j: number) => dura === 'fimDoTurno' ? 'turno' : dura === 'proximoTurnoSeu' ? j
  : dura === 'proximoFinalSeu' ? { final: j } : dura === 'fimProximoTurnoSeu' ? M.fimDe(e, j) : null;
M.acabouFimProx = (e: Estado, fim: any) => !!fim && typeof fim === 'object' && fim.fimDe === e.turno.ativo && e.turno.n > fim.n;
// enq: "for as long as you control [fonte]" (There and Back Again, modificar enquantoNoCampo): acaba quando a fonte sai
const enqVale = (e: Estado, t: any) => !t.enq || (!!e.objs[t.enq.id] && e.objs[t.enq.id].ts === t.enq.ts && e.objs[t.enq.id].zona === 'campo');
// estática de jogador do efTemp vale para j (estJog, estado/zonas.ts); o se do emblema é lido para quem o controla
// ("as long as you control a Gideon planeswalker", Gideon of the Trials)
M.estTempDoJog = (e: Estado, t: EfTemp, s: Estatica, j: number) => (s.afeta === 'voce' ? t.ctrl === j : s.afeta === 'cadaJogador')
  && (!s.se || M.condicao(e, s.se, { voce: t.ctrl, este: -1 }));
// a fonte (planeswalker) que o atacante tem de atacar se puder ("each creature that player controls attacks Gideon if able"):
// est deveAtacarFonte, lida em combate.ts; a fonte tem de seguir no campo (o mesmo objeto)
M.atkFonte = (e: Estado, o: Obj) => {
  const r = M.tempDe(e, 'deveAtacarFonte').find(({ s, t }: any) => {
    const F = t.este && e.objs[t.este.id]; return !!F && F.ts === t.este.ts && F.zona === 'campo' && M.tempAfeta(e, o, s, t);
  });
  return r ? r.t.este.id : undefined;
};
// emblema com habilidade ativada (114.4, 113.6: a habilidade de um emblema funciona na zona de comando): vira um objeto
// na zona de comando em e.emblemas, fora das zonas do jogador (não é carta, nem comandante: nada o mira, conta ou move).
// A prioridade (pilha/prioridade.ts) oferece as atv dele ao dono; ele é a fonte (o dano do Karn é do emblema).
const atvEmbOk = (a: Ativada) => !!a && typeof a === 'object' && !!a.custo && Array.isArray(a.fx) && a.fx.length > 0 && a.lealdade === undefined
  && (a.zona === undefined || a.zona === 'comando');
function criarEmblema(e: Estado, j: number, n: string, atv: Ativada[]) {
  const id = e.prox++, o = { id, n, dono: j, ctrl: j, zona: 'comando' as const, ts: ++e.ts, dano: 0, marc: {} as any, cmd: false, emb: true,
    ficha: { n, tipos: [], cores: '', vm: 0, atv: atv.map(a => ({ ...a, zona: 'comando' as const })) } } as Partial<Obj> as Obj;
  e.objs[id] = o; (e.emblemas || (e.emblemas = [])).push(id);
  return o;
}
M.efTempVivos = (e: Estado) => { const l = e.efTemp || []; return l.some(t => t.enq) ? l.filter(t => enqVale(e, t)) : l; };

Object.assign(H, {
  // estáticas de regra que valem até o fim do turno ou até o próximo turno de quem fez (CR 611.2b): e.efTemp (estado.ts)
  efeitoTemporario: {
    campos: ['dura', 'est', 'subst', 'emblema', 'gat', 'proximaMagica', 'atv'],
    qtd: (q: unknown) => q === undefined,
    ok: (f: Efeito) => quemOk(f) && ['fimDoTurno', 'proximoTurnoSeu', 'fimProximoTurnoSeu', 'sempre', 'proximoTurnoDele'].includes(f.dura)
      && (f.dura !== 'proximoTurnoDele' || (f.quem === 'alvoJogador' && !f.emblema && !f.proximaMagica))
      && (f.em === undefined || f.em === 'este' || f.em === 'anterior' || (f.em && typeof f.em.alvo === 'number'))
      && ((f.est || []).length + (f.subst || []).length + (f.gat || []).length + (f.atv || []).length) > 0
      && (f.atv === undefined || (f.emblema === true && f.dura === 'sempre' && Array.isArray(f.atv) && f.atv.every(atvEmbOk)))   // Karn −7
      && (f.est || []).every((s: Estatica) => tempEstOk(s, f)) && (f.subst || []).every((s: Subst) => substOkT(f, s))
      && proxOk(f) && (f.gat || []).every((g: Gatilho) => gatOkT(f, g)),
    fx(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) {
      const ops = ['esquerda', 'direita'].map(v => ({ a: 'direcao', v }));   // "choose left or right" (Teyo −2): pergunta antes de mexer
      const temDir = (f.est || []).some((x: Estatica) => x.modo === 'direcaoAtaque');
      const dir = !temDir ? undefined : ask ? ask(ctx.voce, 'escolha', ops, { o: 'direcao' }).v : 'esquerda';
      const F = e.objs[ctx.este], este = F && F.zona === 'campo' && (!ctx.lki.este || F.ts === ctx.lki.este.ts) ? { id: F.id, ts: F.ts } : null;
      const ids = f.em === undefined ? null : objsDe(e, f, ctx).map(o => ({ id: o.id, ts: o.ts }));
      if (ids && !ids.length) return;                                // alvo ilegal: nada a afetar (608.2b)
      // gat: habilidade disparada do emblema (114.4) ou "neste turno, sempre que…" (603.7a, Forth Eorlingas): M.evento a dispara sem objeto
      const D = F || e.objs[ctx.item], n = f.emblema ? 'Emblema (' + (D ? D.n : '?') + ')' : D ? D.n : '?';
      const subst = (f.subst || []).map((x: Subst) => x.jog === 'doEvento' ? { ...x, _j: ctx.ev && ctx.ev.jog } : x)
        .filter((x: Subst) => !(x.jog === 'doEvento' && x._j === undefined));
      for (const s of (f.est || []).filter((x: Estatica) => x.modo === 'ptDefinido')) {   // 611.2c: o conjunto fica preso na resolução
        const os = s.afeta === 'este' ? [e.objs[ctx.este]].filter(o => o && o.zona === 'campo' && !(ctx.lki?.este && ctx.lki.este.ts !== o.ts))
          : M.objetosQue(e, { zona: 'campo', ...s.afeta }, ctx).filter(o => o.zona === 'campo');
        const base = [s.pBase, s.rBase].map(n => n === undefined || Number.isInteger(n) ? n : M.qtd(e, n, ctx));
        if (os.length) (e.temp || (e.temp = [])).push({ ids: os.map(o => ({ id: o.id, ts: o.ts })), p: 0, r: 0, kw: [], base, ts: ++e.ts });
      }
      const est = (f.est || []).filter((x: Estatica) => x.modo !== 'ptDefinido').map((x: Estatica) => x.modo === 'direcaoAtaque' ? { ...x, dir } : x)
        .map((x: Estatica) => !x.tiraTudo || f.emblema || !ehFiltro(x.afeta) ? x
        : { ...x, _presos: M.objetosQue(e, { zona: 'campo', ...x.afeta }, ctx).map(o => ({ id: o.id, ts: o.ts })) })   // 611.2c: as de agora
        .map((x: Estatica) => x.modo !== 'continuo' || x._presos || f.emblema || !ehFiltro(x.afeta) ? x
          // 611.2c: muda características, então vale só para quem já está lá na resolução — no campo ("Elementals you control get
          // +2/+0 until end of turn", Chandra, Novice Pyromancer: o que entra depois não ganha) e fora dele (Will of the Jeskai, Past in Flames)
          : { ...x, _presos: M.objetosQue(e, foraDoCampo(x.afeta.zona) ? x.afeta : { zona: 'campo', ...x.afeta }, ctx).map(o => ({ id: o.id, ts: o.ts })) });
      for (let i = 0; i < est.length; i++) est[i] = cadaPreso(M.fixarNome(e, est[i], ctx), ctx);   // nome 'escolhido' fica gravado (nomear.ts)
      if (!est.length && !subst.length && !(f.gat || []).length && !(f.atv || []).length) return;
      const ctrl = QUEM_JOG.includes(f.quem) ? jogsDe(e, f, ctx)[0] : ctx.voce; if (ctrl === undefined) return;   // alvo saiu/ilegal (608.2b)
      if ((f.atv || []).length) criarEmblema(e, ctrl, n, f.atv);
      if (!est.length && !subst.length && !(f.gat || []).length) return;
      const fim = f.dura === 'fimDoTurno' ? 'turno' : f.dura === 'sempre' ? 'nunca'   // 'sempre': resto da partida / emblema (114)
        : f.dura === 'fimProximoTurnoSeu' ? M.fimDe(e, ctx.voce) : ctx.voce;
      const prox = f.proximaMagica ? { proxMag: true, mag: null } : {};
      const herda = { _mem: { alvos: ctx.alvos, ilegal: ctx.ilegal, lkiAlvos: ctx.lki && ctx.lki.alvos } };   // herdaAlvos: os de quem criou (Jaya −2)
      const gat = (f.gat || []).map((g: Gatilho) => ({ ...g, ...(g.herdaAlvos ? herda : {}),
        ...(g.jogAlvo === undefined ? {} : { _jog: jogsDe(e, { quem: { alvo: g.jogAlvo } }, ctx)[0] ?? -1 }) }));
      const novo = { ctrl, est, subst, gat, n, ...(f.emblema ? { emb: true } : {}), este, ids, ...prox, fim, ts: ++e.ts };
      const J = e.jogs[ctrl] as any;   // proximoTurnoDele: espera no jogador; M.fimProxTurno liga
      if (f.dura === 'proximoTurnoDele') { (J.efAdiado || (J.efAdiado = [])).push({ ...novo, fim: 'turno' }); return; }
      (e.efTemp || (e.efTemp = [])).push(novo);
    },
  },
});

// conjurou por uma permissão de grupo: "a spell from among those" gasta o grupo todo (Chandra, Hope's Beacon); porTipo = "for each
// nonland card type, you may cast a spell of that type" (Aminatou's Augury): a de dois tipos gasta um deles só, então uma carta
// continua liberada enquanto der para repartir um tipo diferente para cada mágica (as já conjuradas e ela)
const TIPOS_MAGICA = ['Artifact', 'Battle', 'Creature', 'Enchantment', 'Instant', 'Kindred', 'Planeswalker', 'Sorcery'];
const reparte = (listas: string[][], usados: string[] = []): boolean => !listas.length
  || listas[0].some(t => !usados.includes(t) && reparte(listas.slice(1), [...usados, t]));
M.gastarGrupo = (e: Estado, pj: any, o: Obj) => {
  const tiposDe = (x: Obj) => TIPOS_MAGICA.filter(t => M.temTipo(e, x, t)), feitas = pj.porTipo && [...pj.porTipo, tiposDe(o)];
  e.permJogar = e.permJogar!.flatMap((p: any) => p.grupo !== pj.grupo ? [p]
    : feitas && p.id !== o.id && reparte([...feitas, tiposDe(e.objs[p.id])]) ? [{ ...p, porTipo: feitas }] : []);
};
