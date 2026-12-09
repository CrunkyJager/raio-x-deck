// src/motor/pilha.ts (T43: migrado de motor2/pilha.js) — prioridade (CR 117), pilha (CR 405), alvos (CR 115), conjurar (CR 601), ativar (CR 602),
// resolver (CR 608: alvo ilegal 608.2b, informação guardada 608.2h) e o "processo com perguntas" que eles usam.
import { M, type Alvo, type Ctx, type Efeito, type Estado, type Estatica, type AlvoEscolhido as Esc, type Obj,
  type Custo, type PalavraChave, type Responder, type Proc, type Ref, type Subst } from './nucleo';
import { alvosUsados } from './pilha/alvos';
import { altUsado, conjurarVirada, custoBase, jogsEncantaveis, modalTopo, opcOk, permDe, temAftermath } from './pilha/conjurar';
import { candSac, maxX, plano } from './pilha/custos';
import { GAT_DOBRA, GAT_REBOTE, custoModos, dividir, escolherAlvos, escolherModos, fxEfetivo, tetoXAlvos, xPorSac } from './pilha/escolher';
import { ALVO_CONC, OPCAO_OK, chuteDe, custoOpc, fisAlt, iminenteDe, opcoesConj } from './pilha/opcoes';
import { escolherAd, escolherCustoFisico, gastar, impostoAlvo, pagarAMao, pagarFisico, pagarMana, parado, reducaoAlvo, semMana } from './pilha/pagar';
import { fugaDe, porFlash, porFuga, terrasNaMao } from './pilha/permissoes';
import { pacotesEsc, restritaEsc } from './pilha/prioridade';

const PRINCIPAL = new Set(['principal1', 'principal2']), PAUSA = { pausa: true };

// ---------- processo com perguntas ----------
// Conjurar, ativar e resolver pedem várias escolhas seguidas. O processo roda de novo do início a cada resposta,
// com as respostas já dadas gravadas (P.resp). Regra de quem escreve um passo: PERGUNTAR TUDO ANTES DE MEXER NO
// ESTADO. Na resolução cada efeito é um passo (P.i): ao terminar um efeito as respostas zeram.
// Ganho: desistir no meio (custo que não fecha) não deixa nada pela metade — CR 727 (voltar atrás) de graça.
function rodarProc(e: Estado) {
  const P = e.proc, A = { ip: 0 }; const ask = (j: number, tipo: string, ops: any[], ctx: Ctx) => {
    if (A.ip < P.resp.length) return ops[P.resp[A.ip++]];
    if (!ops.length) throw new Error('pergunta sem opções: ' + tipo);
    if (ops.length === 1) { P.resp.push(0); A.ip++; return ops[0]; }     // uma opção só: não pergunta
    e.perg = { j, tipo, ops, ctx, proc: true }; throw PAUSA;
  };
  ask.etapa = () => { P.resp = []; A.ip = 0; };
  try { PROC[P.tp as keyof typeof PROC](e, P, ask); } catch (err) { if (err !== PAUSA) throw err; }
}
M.iniciarProc = (e: Estado, proc: Proc) => { e.proc = { ...proc, resp: [] as any[] }; rodarProc(e); };
M.continuarProc = (e: Estado, k: number) => { e.proc.resp.push(k); rodarProc(e); };
// ---------- leitura ----------
// T49 p4: sem a k no dado e sem fonte que a dê (M.kwCamadaPode), o kwDe não a teria: não monta as camadas
M.temKw = (e, o, k) => {
  if (!M.kwMarcPode(k) && !(M.dadoDe(e, o).kw || []).some((x: PalavraChave) => x.k === k) && !M.kwCamadaPode(e, k)) return false;
  return M.kwDe(e, o).some(x => x.k === k);   // com as palavras-chave dadas pelas camadas (estado.ts)
};
// "você pode conjurar X como se tivesse lampejo" (CR 702.8, 601.3e): estática de permanente (Liberator, Singer of Swift
// Rivers, Sigarda's Aid; Quick Sliver vale para todos) ou efeito temporário (Alchemist's Refuge, Progenitor's Icon)
const lampejoOk = (e: Estado, j: number, o: Obj, s: Estatica, ctx: Ctx) => s.modo === 'conjurarComLampejo' && (!s.f || M.bate(e, o, s.f, ctx));
M.lampejoDado = (e: Estado, j: number, o: Obj) => {
  if (M.memo) {                                                       // T50: na lista de opções, as fontes de lampejo de j uma vez só
    const mk = 'lj' + j; let L = M.memo[mk];
    if (!L) {
      L = M.memo[mk] = [];
      for (const id of e.campo) { const F = e.objs[id]; for (const s of M.dadoDe(e, F).est || []) if ((s.afeta === 'cadaJogador' || (s.afeta === 'voce' && F.ctrl === j)) && s.modo === 'conjurarComLampejo') L.push([s, { voce: j, este: F.id }]); }
      for (const t of e.efTemp || []) if (t.ctrl === j && !(t.proxMag && t.mag)) for (const s of t.est) if (s.modo === 'conjurarComLampejo') L.push([s, { voce: j, este: t.este ? t.este.id : -1 }]);
    }
    for (const [s, ctx] of L) if (lampejoOk(e, j, o, s, ctx)) return true;
    return false;
  }
  for (const id of e.campo) {
    const F = e.objs[id];
    for (const s of M.dadoDe(e, F).est || []) if ((s.afeta === 'cadaJogador' || (s.afeta === 'voce' && F.ctrl === j)) && lampejoOk(e, j, o, s, { voce: j, este: F.id })) return true;
  }
  for (const t of e.efTemp || []) if (t.ctrl === j && !(t.proxMag && t.mag)) for (const s of t.est) if (lampejoOk(e, j, o, s, { voce: j, este: t.este ? t.este.id : -1 })) return true;
  return false;
};
// velocidade (CR 307.1, 117.1a): mágica de feitiço só na principal do ativo com a pilha vazia
M.velFeitico = (e: Estado, j: number) => j === e.turno.ativo && PRINCIPAL.has(e.turno.passo) && !e.pilha.length;

// ---------- alvos (CR 115) ----------
// escolha de alvo: {o: id, ts} (objeto) ou {jog: j}. O ts prende o objeto: mudou de zona → objeto novo (CR 400.7)
M.alvoSuportado = (a: Alvo) => {
  const f = a.f;
  if (a.min !== undefined && !Number.isInteger(a.min) && a.min !== 'X') return false;   // 'X': "return X target cards" (exatamente X, Shigeki; 601.2c)
  if (a.dividir && a.dividir !== 'igual' && a.dividir !== true) return false;   // 'igual' = Fireball; true = à escolha ao pôr na pilha (601.2d)
  if (a.max !== undefined && a.max !== 'qualquer' && typeof a.max !== 'number' && !(a.max && typeof a.max === 'object' && a.max.conta && M.contaOk(M.qn(a.max).conta))) return false;   // "up to X targets", X contado (The Wise Mothman)
  if (a.opcao !== undefined && !OPCAO_OK.has(a.opcao)) return false;
  if (a.diferenteDe !== undefined && !Number.isInteger(a.diferenteDe)) return false;
  if (a.exceto !== undefined && a.exceto !== 'equipada') return false;   // "any other target" de uma Aura/Equipamento: não a criatura presa (Pain for All)
  if (a.vmTotal !== undefined && typeof a.vmTotal !== 'number' && a.vmTotal !== 'X') return false;   // vmTotal: número ou X
  if (a.ctrlDiferentes !== undefined && a.ctrlDiferentes !== true) return false;   // "with different controllers" (Blade Beam)
  if (a.ou !== undefined && !(a.ou && typeof a.ou === 'object' && M.filtroOk(a.ou))) return false;
  if (typeof f === 'string') return ['qualquerAlvo', 'jogador', 'oponente', 'magica', 'magicaOuHab', 'habilidade'].includes(f);
  return M.filtroOk(f);
};
// chute (CR 702.33) e oferta de presente (702.174; só o presente 'carta'): escolhas anunciadas com os modos (601.2b).
// alvo.opcao: o alvo só existe com (ou sem) a opção (Tear Asunder, Wear Down, Long River's Pull).
// "activated or triggered ability you control from an enchantment source" (Weaver of Harmony): quem controla a
// habilidade e o que é a fonte (113.7: a fonte é o objeto que a gerou; saiu do campo/zona, vale o último estado conhecido)
const quantosTirar = (e: Estado, j: number, o: Obj, tm: Custo['tirarMarcador'], ask: Responder): number => !tm || !tm.umOuMais ? 0   // qtd 0: "any number"
  : ask(j, 'x', Array.from({ length: Math.max(0, (o.marc[tm.tipo] || 0) - (tm.qtd ?? 1) + 1) }, (_, v) => ({ a: 'x', v: (tm.qtd ?? 1) + v })).reverse(), { id: o.id }).v;
const PROC = {
  conjurar(e: Estado, P: Proc, ask: Responder) {
    if (P.baixo) return conjurarVirada(e, P);
    const j = P.j, o = e.objs[P.id], ctx = { voce: j, este: o.id };
    o.face = P.face ?? null;                                                          // 709.3, 712.8b, 716.3: a face vem antes
    const d = M.dadoDe(e, o);
    const custoB = M.custoComImposto(e, o, custoBase(e, j, o, P));
    const modos = modalTopo(d) ? escolherModos(e, j, d, d.fx[0], ask, o.id, c => !!plano(e, j, M.somaCusto(custoB, c), 0, null, o)) : null;          // CR 601.2b
    const fx = fxEfetivo(d, d.fx || [], modos);
    const custo0 = modos ? M.somaCusto(custoB, custoModos(d.fx[0], modos)) : custoB, usados = alvosUsados(fx), alt = altUsado(e, j, o, P);   // 601.2f: custo dos modos
    const viaveis = parado(() => opcoesConj(e, j, d, P.gratis || P.loucura || P.milagre ? undefined : o).filter(op => opcOk(e, j, d, usados, custo0, op, o) && !(op.chute && chuteDe(d).xMin && !(P.gratis || (M.permJogar(e, j, o) || {}).gratis) && maxX(e, j, custoOpc(d, custo0, op, e, o), null, o) < chuteDe(d).xMin)));
    let opc: any = viaveis.length > 1 ? ask(j, 'opcao', viaveis.map((v: any) => ({ a: 'opcao', v })), { id: o.id }).v : viaveis[0] || {};   // 601.2b
    if (opc.presente) opc = { ...opc, jog: ask(j, 'presente', M.vivos(e).filter(x => x !== j).map(x => ({ a: 'jogador', jog: x })), { id: o.id }).jog };   // 702.174a: um oponente
    if (alt && opc.alt === undefined && !opc.altSac && !opc.sobrecarga) opc = { ...opc, altPago: true };            // pagou o custo alternativo ("if the {1}{B} cost was paid", Baleful Mastery)
    let custo = custoOpc(d, custo0, opc, e, o);
    let x = 0;
    if (custo.x && !(P.gratis || (M.permJogar(e, j, o) || {}).gratis)) {             // CR 601.2b: anuncia o X (grátis: X = 0, 107.3b)
      const mx = tetoXAlvos(e, d, { voce: j, este: o.id }, maxX(e, j, custo, null, o)), mn = opc.chute ? chuteDe(d).xMin || 0 : 0;   // "Kicker {X}. X can't be 0" (Thieving Skydiver)
      if (mx < mn) { e.proc = null; o.face = null; M.desisteAtivar(e, j, o, 'c' + (P.face ?? '')); return; }   // X mínimo do chute não cabe
      x = ask(j, 'x', Array.from({ length: mx - mn + 1 }, (_, v) => ({ a: 'x', v: v + mn })).reverse(), { id: o.id }).v;
    }
    const comAlvos = (n: number) => d.impostoPorAlvo && n > 1 ? M.somaCusto(custo, d.impostoPorAlvo, n - 1) : custo;   // Fireball: {1} por alvo a mais (601.2f)
    const foraCampo = (ls: any[]) => ls.filter(a => a.o !== undefined && e.objs[a.o] && e.objs[a.o].zona !== 'campo').map(a => a.o);   // o delve não exila os alvos
    const cabe = d.impostoPorAlvo || (custo.g && M.temKw(e, o, 'delve'))
      ? (n: number, ls: any[] = []) => !!plano(e, j, comAlvos(n), x, foraCampo(ls), o) : undefined;
    const alvos = escolherAlvos(e, j, M.unirD(d, opc), M.unirFx(fx, opc), { ...ctx, x }, ask, cabe, opc);          // CR 601.2c
    custo = comAlvos(alvos.reduce((s, l) => s + (l ? l.length : 0), 0));
    const encJ = M.ehPermanente(e, o) && M.encantarJog(d) ? ask(j, 'jogador', jogsEncantaveis(e, j, d).map(jj => ({ a: 'jogador', jog: jj })), { id: o.id, encantar: true }).jog : undefined;   // 303.4a/601.2c: a Aura mira o jogador que vai encantar
    const conc = opc.concessao ? (r => ({ o: r.o, ts: r.ts }))(ask(j, 'concessao', M.alvosPossiveis(e, ALVO_CONC, ctx).map((x: Esc) => ({ a: 'alvo', ...x })), { id: o.id })) : null;   // 702.103b: a criatura que vai encantar
    const encO = !conc && encJ === undefined ? M.mirarAura(e, j, o, d, ask, ctx) : null;   // 303.4a/601.2c: o objeto que a Aura vai encantar
    const imp = M.vidaFlash(e, j, o, impostoAlvo(e, j, alvos, false), P.gratis);      // 601.2f: Kopala, Terror of the Peaks; vida do flashback
    if (imp.g) custo = M.somaCusto(custo, { g: imp.g });
    if (encO && custo.g) custo = { ...custo, g: Math.max(0, custo.g - M.reducaoMag(e, j, encO, o)) };   // Strong Back (estado/auras.ts)
    if (imp.vida && e.jogs[j].vida < imp.vida) { e.proc = null; o.face = null; M.desisteAtivar(e, j, o, 'c' + (P.face ?? '')); return; }   // 119.4: sem vida para o custo a mais
    let cad = M.custoAdDe(e, j, o, d) ? escolherAd(e, j, o, M.custoAdDe(e, j, o, d), ask, custo, x) : null;             // CR 601.2b: anuncia qual custo do "ou"
    if (cad && cad.vida === 'X') {                                                    // 601.2b/119.4: X de vida até a vida que tem
      x = ask(j, 'x', Array.from({ length: Math.max(0, e.jogs[j].vida) + 1 }, (_, v) => ({ a: 'x', v })).reverse(), { id: o.id, vida: true }).v;
      cad = { ...cad, vida: x };
    }
    const fis = cad ? escolherCustoFisico(e, j, cad, null, o.id, ask) : { sac: [] as any[], desc: [] as any[], dev: [] as any[], rev: [] as any[] };
    if (cad && cad.mana) custo = M.somaCusto(custo, cad.mana);
    const fisA = opc.alt !== undefined ? escolherCustoFisico(e, j, fisAlt(d, opc), null, o.id, ask) : null;   // alternativo físico (601.2f)                      // "ou pague {1}" (Thunderherd Migration): soma ao total (601.2f)
    const pjP = M.permJogar(e, j, o), pjU = !(porFlash(e, j, o) && !P.gratis) && !pjP ? permDe(e, j, o) : undefined;   // conjurada pela permissão de uma permanente (Kess, Kotis)
    const fuga = !porFlash(e, j, o) && !P.gratis && porFuga(e, j, o) ? fugaDe(e, j, o) : null;   // 702.138: as N outras do cemitério (601.2f)
    const exN = fuga ? fuga.exilar : pjU && pjU.s.exilar || 0;   // fuga (702.138) ou "by exiling three other cards from your graveyard in addition" (Kotis, 601.2f)
    const exFuga = exN ? M.escolherN(ask, j, 'custo', e.jogs[j].zonas.cemiterio.filter(id => id !== o.id), exN, { ctx: { o: 'exilar' } }) : [];
    const descRetr = fuga && fuga.descTerreno ? ask(j, 'custo', terrasNaMao(e, j).map(id => ({ a: 'descartar', id })), { o: 'descartar' }).id : null;   // 702.81a
    const alvoIds = foraCampo(alvos.flat().filter(Boolean));   // permanente alvo pode virar para mana (601.2g: Command Tower alvo de Tamiyo's Safekeeping)
    const excl = [...fis.sac, ...(fisA ? [...fisA.sac, ...fisA.vir] : []), ...exFuga, ...alvoIds], pl = pagarAMao(e, j, parado(() => plano(e, j, custo, x, excl, o)), custo, x, excl, o, ask);   // CR 601.2g
    e.proc = null;
    if (!pl) { M.desisteAtivar(e, j, o, 'c' + (P.face ?? '')); o.face = null; return; }   // CR 727: volta atrás (custo não fecha)
    const doComando = o.zona === 'comando', de = o.zona, flash = porFlash(e, j, o) && !P.gratis;
    const sacLki = (fis.sac || []).map(id => M.lkiDe(e, e.objs[id]));                 // "o poder da sacrificada" (custo adicional): LKI
    if (o.copiaPrep) { const cr = e.objs[o.copiaPrep.id]; if (cr) cr.preparada = false; }   // conjurar a cópia desprepara
    M.mover(e, o.id, 'pilha'); o.ctrl = j; o.face = P.face ?? null; if (flash) o.flash = true; if (pjU) { const F = e.objs[pjU.ctx.este], T = (pjU.ctx as any).temp; if (pjU.s.limite && T) T.pjUso = e.turno.n; else if (pjU.s.limite && F) F.pjUso = { t: e.turno.n, ts: F.ts }; if (pjU.s.exilaAoSair) o.exPerm = true; } if (pjP && pjP.exilaAoSair) o.exPerm = true; if (de === 'cemiterio' && P.face === 0 && temAftermath(M.carta(o.n))) o.exPerm = true; o.conjDe = de; o.conjPrinc = e.turno.ativo === j && ['principal1', 'principal2'].includes(e.turno.passo);   // CR 601.2a (o mover zera a face); conjDe: de que zona foi conjurada · porta-ok: conjurar põe na pilha sob quem conjura (601.2a)
    o.pil = { x, alvos, modos, ctrl: j, opc, de, ...(conc ? { conc } : {}), ...(encO ? { encObj: encO } : {}), ...(encJ !== undefined ? { encJog: encJ } : {}), ...(sacLki.length ? { sac: sacLki } : {}), ...(fis.rev && fis.rev.length ? { rev: fis.rev } : {}), ...(fuga ? { fuga: fuga.comMarc || true } : {}), ...(P.suspensa ? { susp: true } : {}) };
    { const J = e.jogs[j]; J.conjT = { t: e.turno.n, n: (J.conjT && J.conjT.t === e.turno.n ? J.conjT.n : 0) + 1 }; M.contaNome(J, o.n);
      J.conjH = { t: e.turno.n, l: [...(J.conjH && J.conjH.t === e.turno.n ? J.conjH.l : []), { ...o }] }; }   // as mágicas do turno (cópia rasa na pilha): "a primeira mágica não-criatura" (Esper Sentinel)   // conta magiasNoTurno (Aetherflux, Dreamtide Whale)
    const antes = e.conjTodas && e.conjTodas.t === e.turno.n ? e.conjTodas.n : 0; e.conjTodas = { t: e.turno.n, n: antes + 1 };   // de todos os jogadores (tempestade, 702.40a)
    if (opc.replicar) e.pend.push({ fonte: o.id, ts: o.ts, ctrl: j, k: 'replicar', g: { ev: 'conjura', fx: [{ op: 'copiarMagica', em: 'este', novoAlvo: true, qtd: opc.replicar }] }, n: o.n, face: o.face ?? null, ficha: null, lki: M.lkiDe(e, o), ev: { ev: 'conjura', id: o.id, j } });   // CR 702.56a: "when you cast this spell, copy it for each time you paid its replicate cost"
    if (antes > 0 && M.kwNaPilha(e, o, 'tempestade') > 0) e.pend.push({ fonte: o.id, ts: o.ts, ctrl: j, k: 'tempestade', g: { ev: 'conjura', fx: [{ op: 'copiarMagica', em: 'este', novoAlvo: true, qtd: antes }] }, n: o.n, face: o.face ?? null, ficha: null, lki: M.lkiDe(e, o), ev: { ev: 'conjura', id: o.id, j } });   // CR 702.40a: copia uma vez por mágica conjurada antes neste turno
    for (let c = M.cascatas(e, o); c > 0; c--) e.pend.push({ fonte: o.id, ts: o.ts, ctrl: j, k: 'cascata', g: { ev: 'conjura', fx: [{ op: 'descobrir', qtd: Math.max(-1, (M.dadoDe(e, o).vm || 0) - 1), cascata: true }] }, n: o.n, face: o.face ?? null, ficha: null, lki: M.lkiDe(e, o), ev: { ev: 'conjura', id: o.id, j } });   // CR 702.85a/c: cada instância dispara
    const firVida = Math.floor((pl.vida || 0) / 2);                                  // firexiana que o plano paga com vida não é mana gasta (601.2h, 107.4f)
    o.manaGasta = Math.max(0, M.manaDoCusto(pl.improv || pl.delve ? pl.custo : custo, x) - firVida);   // o gatilho "if the amount of mana spent…" (603.4) é visto já no evento; o pagarMana grava o exato
    M.evento(e, { ev: 'conjura', id: o.id, j, de, fontes: (pl.passos || []).map((p: { id: number }) => p.id) });   // 601.2i: "quando conjura"
    M.eventosAlvo(e, conc || encO ? [...alvos, [(conc || encO)!]] : alvos, o.id);
    gastar(e, j, pagarMana(e, j, pl, custo, x, o));                                   // CR 601.2h (expend: Wandertale Mentor)
    if (o.pil) o.pil.manaGasta = M.vmDe(pl.custo || custo) + (custo && custo.x ? Math.max(0, custo.x * x - (custo.redX || 0)) : 0);   // "the amount of mana spent to cast that spell" (Mana Sculpt; 601.2h)
    o.manaGasta ??= Math.max(0, M.vmDe(custo) + Math.max(0, x * (custo.x || 0) - (custo.redX || 0)) - firVida);   // "if no mana was spent to cast it" (Boromir, Warden; 601.2h)
    if (imp.vida) M.perderVida(e, j, imp.vida, { pago: true });
    if (alt && alt.F) { if (alt.vida) M.perderVida(e, j, alt.vida, { pago: true }); if (alt.s.limite) alt.F.altUso = { t: e.turno.n, ts: alt.F.ts }; }   // 119.4: vida paga; "uma vez por turno"
    if (cad) pagarFisico(e, j, o, cad, fis);
    if (fisA) pagarFisico(e, j, o, fisAlt(d, opc), fisA);
    for (const id of exFuga) M.mover(e, id, 'exilio');
    if (descRetr != null) M.descartar(e, j, [descRetr]);
    if (doComando) e.jogs[j].imposto[o.id] = (e.jogs[j].imposto[o.id] || 0) + 1;      // CR 903.8
    e.turno.magias = (e.turno.magias || 0) + 1;
    M.log(e, e.jogs[j].nome, 'conjura', o.copiaPrep ? M.dadoDe(e, o).n + ' (cópia preparada de ' + o.n + ')' : o.n, x ? `(X=${x})` : '', opc.chute ? (typeof opc.chute === 'number' ? `(chute ${opc.chute}x)` : '(com chute)') : '', opc.prole ? '(com prole)' : '', opc.recompra ? '(com recompra)' : '', opc.iminente ? '(iminente)' : '', conc ? '(concessão em ' + e.objs[conc.o].n + ')' : '', opc.investida ? '(investida)' : '', opc.converter ? '(convertida)' : '', opc.prototipo ? '(protótipo)' : '', opc.replicar ? `(replicar ×${opc.replicar})` : '', opc.unir ? '(emenda ' + opc.unir.join(', ') + ')' : '', opc.sobrecarga ? '(sobrecarga)' : '', opc.alt !== undefined ? '(custo alternativo)' : '', fuga ? '(fuga: exila ' + exFuga.length + ' do cemitério)' : '', opc.presente ? `(presente para ${e.jogs[opc.jog].nome})` : '', descAlvos(e, alvos));
    if (!P.loucura && !P.milagre && !P.agora) M.agiu(e, j);                                                     // CR 601.2i → 117.3c (loucura: no meio da resolução)
  },

  ativar(e: Estado, P: Proc, ask: Responder) {
    const j = P.j, o = e.objs[P.id], a = M.atvDe(e, o)[P.k], c = a.custo, ctx = { voce: j, este: o.id };
    const ex = c.virar || c.sacrificar === 'este' || (c.sacrificar && c.sacrificar.comEste) || c.devolver === 'este' ? [o.id] : [];
    let mana = M.custoAtv(e, o, a);   // CR 602.2b → 601.2f (reduzCusto deHabil). Desistiu (não pagou): não é oferecida de novo nesta etapa
    if (a._equipar && e.turno.ativo === j) e.jogs[j].equipT = e.turno.n;                // o 1º equipar do seu turno já foi (Forge Anew)
    let x = M.xLealdade(e, j, o, a, ask);   // −X (606.4): fx/extra.ts
    if (mana && mana.x) {
      const mx = tetoXAlvos(e, a, ctx, maxX(e, j, mana, ex));
      x = ask(j, 'x', Array.from({ length: mx + 1 }, (_, v) => ({ a: 'x', v })).reverse(), { id: o.id }).v;
    } else if (c.sacrificar && c.sacrificar.qtd === 'X') {                             // "Sacrifice X artifacts" (Ruthless Technomancer): anuncia o X (601.2b via 602.2b)
      const mn = c.sacrificar.xMin || 0, mx = xPorSac(e, a, ctx, candSac(e, j, c, o.id).length);
      if (mx < mn) { e.proc = null; M.desisteAtivar(e, j, o, P.k); return; }
      x = ask(j, 'x', Array.from({ length: mx - mn + 1 }, (_, v) => ({ a: 'x', v: v + mn })).reverse(), { id: o.id }).v;
    }
    const tir = quantosTirar(e, j, o, c.tirarMarcador, ask);   // "remove one or more +1/+1 counters" (Arcee, 602.2b/601.2f): quantos é escolha de quem ativa
    const alvos = escolherAlvos(e, j, a, a.fx, { ...ctx, x, tirados: tir }, ask);     // CR 602.2b → 601.2c
    const imp = impostoAlvo(e, j, alvos, true);                                      // 601.2f via 602.2b: Kopala (habilidade)
    if (imp.g) mana = M.somaCusto(mana || {}, { g: imp.g });
    if (imp.vida && e.jogs[j].vida < imp.vida) { e.proc = null; M.desisteAtivar(e, j, o, P.k); return; }
    const red = reducaoAlvo(e, j, alvos, a); if (red.g && mana && mana.g) mana = { ...mana, g: Math.max(0, mana.g - red.g) };   // Professor Hojo
    const fis = escolherCustoFisico(e, j, c.sacrificar && c.sacrificar.qtd === 'X' ? { ...c, sacrificar: { ...c.sacrificar, qtd: x } } : c, o.id, c.descartarEste ? o.id : null, ask, (a.fx || []).some((f: Efeito) => f && f.qtd && f.qtd.conta && f.qtd.conta.de === 'viradas' && f.qtd.conta.o === 'poder'));
    const exA = [...ex, ...fis.sac, ...fis.dev, ...fis.vir], pl = mana ? pagarAMao(e, j, plano(e, j, mana, x, exA), mana, x, exA, null, ask) : semMana();
    e.proc = null;
    if (!pl) { M.desisteAtivar(e, j, o, P.k); return; }
    if (red.marca) e.jogs[j].habMiraT = e.turno.n;                                    // a 1ª do turno que mira (Hojo) já foi
    // a habilidade vai para a pilha independente da fonte (CR 113.7a): leva o texto e o que sabia da fonte
    const id = e.prox++;
    const h = { id, n: o.n, dono: j, ctrl: j, zona: 'pilha' as const, ts: ++e.ts, virada: false, dano: 0, marc: {} as any, doente: false, cmd: false,
      hab: { fonte: o.id, fonteTs: o.ts, k: P.k, fx: a.fx, alvos: a.alvos || [], ficha: o.ficha || null },
      pil: { x, alvos, ctrl: j, lki: { este: lkiDe(e, o) }, ...(tir ? { tirados: tir } : {}), ...(fis.sac.length ? { sac: fis.sac.map(id => lkiDe(e, e.objs[id])) } : {}), ...((fis.vir || []).length ? { vir: fis.vir.map(id => lkiDe(e, e.objs[id])) } : {}) } };   // "a sacrificada" / "a virada" (custo, LKI 608.2h)
    e.objs[id] = h; e.pilha.push(id);
    M.eventosAlvo(e, alvos, id);
    if (mana) pagarMana(e, j, pl, mana, x);
    if (imp.vida) M.perderVida(e, j, imp.vida, { pago: true });
    const ninja = a._ninjutsu && fis.dev.length ? (e.turno.combate.atk.find((x: Ref) => x.id === fis.dev[0] && x.ts === e.objs[fis.dev[0]].ts) || {}).alvo : null;   // o defensor do que voltou (702.49c)
    pagarFisico(e, j, o, tir ? { ...c, tirarMarcador: { ...c.tirarMarcador, qtd: tir } } : c, fis);
    if (ninja) (h.pil as any).ninja = ninja;
    if (a._ciclar) M.evento(e, { ev: 'cicla', id: o.id, j });       // CR 702.29: "quando você ciclar" (Magmakin Artillerist)
    if (a.lealdade !== undefined) { o.marc.loyalty = (o.marc.loyalty || 0) + M.custoLeal(a, x); o.lealTurno = e.turno.n; }   // CR 606.4 · porta-ok: custo de lealdade (606.4; Doubling Season não dobra custo)
    if (a.limite === 'umaPorTurno') (o.usos = o.usos || {})[P.k] = e.turno.n;
    if (a.limite === 'vangloriar') { const u = (o.vang = o.vang || {})[P.k]; o.vang[P.k] = { t: e.turno.n, n: u && u.t === e.turno.n ? u.n + 1 : 1 }; }
    M.log(e, e.jogs[j].nome, 'ativa', o.n, descAlvos(e, alvos)); const kA = j + ':' + o.n, A = e.turno.atvs ||= {}; A[kA] = (A[kA] || 0) + 1;
    M.evento(e, { ev: 'ativa', id: o.id, j, comX: !!(mana && mana.x) || a.lealdade === '-X' });   // 602.2 (não de mana: manaEsc) · comX: Lucea Kane
    M.agiu(e, j);
  },

  manaEsc(e: Estado, P: Proc, ask: Responder) {   // CR 605.3a: paga o custo (com escolha) e a mana vai direto à reserva
    const j = P.j, o = e.objs[P.id], a = M.atvDe(e, o)[P.k], c = a.custo;
    if (!M.podeManaEsc(e, j, o, P.k)) throw new Error('mana ilegal: ' + o.n);
    const tir = quantosTirar(e, j, o, c.tirarMarcador, ask);        // "remove any number of charge counters" (Mana Battery)
    const pac = pacotesEsc(e, o, a, tir)[P.escolha || 0];            // antes de pagar: o custo pode mudar o que ela produz
    const fis = escolherCustoFisico(e, j, c, o.id, null, ask);
    e.proc = null;
    const J = e.jogs[j], sac = fis.sac.map(id => e.objs[id].n);
    if (c.mana) J.reserva = M.pagarDaReserva(J.reserva, c.mana).resto;
    pagarFisico(e, j, o, tir ? { ...c, tirarMarcador: { ...c.tirarMarcador, qtd: tir } } : c, fis);
    if (a.limite === 'umaPorTurno') (o.usos = o.usos || {})[P.k] = e.turno.n;
    const res = restritaEsc(e, o, a);                                // CR 106.6: a parte restrita fica marcada
    for (const cor in pac) J.reserva[cor] += pac[cor] - (res ? res.m[cor] : 0);
    if (res) (J.restrita || (J.restrita = [])).push(res);
    M.log(e, J.nome, 'mana de', o.n, M.fmtMana(pac), res ? '(só para ' + M.fmtFiltroSo(res.f) + ')' : '', sac.length ? '(sacrifica ' + sac.join(', ') + ')' : c.tirarMarcador ? `(tira ${tir || (c.tirarMarcador.qtd ?? 1)} ${c.tirarMarcador.tipo})` : c.exilarEste ? '(exila da mão)' : '');
    M.agiu(e, j);
  },

  // CR 608.2: resolve o objeto do topo
  resolver(e: Estado, P: Proc, ask: Responder) {
    const o = e.objs[P.id], pil = o.pil, j = pil.ctrl;
    const d = o.hab ? { fx: o.hab.fx, alvos: o.hab.alvos } : M.unirD(M.dadoDe(e, o), pil.opc), op = !o.hab && pil.opc;   // emendar (unir.ts)
    const fx0 = M.unirFx(fxEfetivo(d, d.fx || [], pil.modos), op), fx = op && op.sobrecarga ? M.fxSobrecarga(d, fx0) || fx0 : fx0;   // 702.96b
    if (!P.checou) {
      P.checou = true;
      if (!M.gatilhoAindaVale(e, o)) { e.proc = null; M.log(e, o.n, 'não resolve: condição do gatilho falhou (603.4)'); tirarDaPilha(e, o); return; }
      // CR 608.2b: alvos que ficaram ilegais; se TODOS ficaram, não resolve
      const ctx0 = { voce: j, este: o.hab ? o.hab.fonte : o.id, x: pil.x, ev: pil.ev || null };   // ev: alvo que lê o evento ("creature they control": Persistent Constrictor)
      P.ilegal = {};
      let tem = 0, legais = 0;
      (pil.alvos || []).forEach((lista: Esc[], i: number) => (lista || []).forEach((esc: Esc, k: number) => {
        tem++;
        if (M.alvoLegal(e, d.alvos[i], esc, ctx0)) legais++; else P.ilegal[i + ':' + k] = true;
      }));
      // CR 608.2h: o que se sabe dos alvos agora (o efeito pode tirá-los do campo no meio)
      pil.lki = pil.lki || {}; pil.lki.alvos = pil.mem?.lkiAlvos;   // o atrasado herda o LKI de quem o criou (Mana Drain)
      pil.lki.alvos ||= (pil.alvos || []).map((l: Esc[]) => (l || []).map((esc: Esc) => esc.o !== undefined && e.objs[esc.o] ? lkiDe(e, e.objs[esc.o]) : null));
      if (tem && !legais) { e.proc = null; M.log(e, o.n, 'não resolve: alvos ilegais'); tirarDaPilha(e, o); return; }
      P.i = 0;
      if (pil.opc && pil.opc.presente && !e.jogs[pil.opc.jog].saiu) { M.darPresente(e, pil.opc.jog, d); M.log(e, e.jogs[pil.opc.jog].nome, 'recebe o presente'); }   // 702.174b: antes dos efeitos
    }
    // o ctx fica no processo: o que um efeito deixa (pagou, resultado, lembrados, criadas) vale no seguinte mesmo depois de uma pergunta
    if (!P.ctx && o.hab) {                                          // quantas vezes esta habilidade (da mesma fonte) resolveu neste turno, contando esta
      const T = e.turno, ch = o.hab.fonte + ':' + o.hab.fonteTs + ':' + (o.hab.gat !== undefined ? 'g' + o.hab.gat : 'a' + o.hab.k);
      T.resHab = T.resHab || {}; P.resHab = T.resHab[ch] = (T.resHab[ch] || 0) + 1;
    }
    const ctx = P.ctx = P.ctx || { resHab: P.resHab, voce: j, este: o.hab ? o.hab.fonte : o.id, x: pil.x, tirados: pil.tirados || 0, alvos: pil.alvos || [], defAlvos: d.alvos || [], ilegal: P.ilegal, lki: pil.lki, item: o.id, ev: pil.ev || null, opc: pil.opc || null, sac: pil.sac || null, vir: pil.vir || null, rev: pil.rev || null, ...(pil.mem || {}) };
    if (o.hab && o.hab.talvez && !P.talvez) {                      // CR 603.5: "you may" do gatilho inteiro, escolhido ao resolver
      if (ask(j, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'gatilho', id: o.hab.fonte, n: o.n }).a === 'nao') { e.proc = null; M.log(e, o.n, 'gatilho: escolheu não fazer'); tirarDaPilha(e, o); return; }
      P.talvez = true; ask.etapa();
    }
    while (P.i < fx.length) {
      M.executar(e, fx[P.i], ctx, ask);
      P.i++; ask.etapa();
      if (e.fim) { e.proc = null; return; }
    }
    tirarDaPilha(e, o, true, ask);
    e.proc = null;
  },
};
M.PROC = PROC;

// CR 608.3 (permanente entra no campo), 608.2n (instantânea/feitiço vai ao cemitério do dono), 113.7 (habilidade some)
function tirarDaPilha(e: Estado, o: Obj, resolveu?: boolean, ask?: Responder) {
  if (!o.hab && o.zona !== 'pilha') { o.pil = null; return; }        // 608.2n: a própria mágica já se moveu (se exila ao resolver)
  if (o.copia && !o.hab && !(resolveu && M.ehPermanente(e, o))) {   // 707.10a/704.5e: a cópia some (a de habilidade segue o caminho da habilidade, 113.7)
    const k = e.pilha.indexOf(o.id); if (k >= 0) e.pilha.splice(k, 1); o.pil = null; o.zona = 'fora'; return;
  }
  if (o.copia && !o.hab) { o.ficha = { ...M.dadoBase(e, o), n: o.n }; delete o.copia; }   // 608.3f: a cópia de permanente entra como ficha
  if (o.flash && !o.hab) { delete o.flash; o.pil = null; M.mover(e, o.id, 'exilio'); M.log(e, o.n, 'vai para o exílio (recapitular)'); return; }   // 702.34a (resolvida ou anulada)
  if (o.exPerm && !o.hab && !(resolveu && M.ehPermanente(e, o))) { delete o.exPerm; o.pil = null; M.mover(e, o.id, 'exilio'); M.log(e, o.n, 'vai para o exílio (conjurada assim)'); return; }   // "If a spell cast this way would be put into your graveyard, exile it instead" (Kess)
  if (o.hab) { const k = e.pilha.indexOf(o.id); if (k >= 0) e.pilha.splice(k, 1); delete e.objs[o.id]; return; }
  if (resolveu && M.ehPermanente(e, o)) {
    const plano = M.decidirEntrada(e, o.id, o.pil.ctrl, o.pil.opc && o.pil.opc.converter ? { face: 0 } : {}, ask);   // pergunta antes de mexer; convertida entra transformada (702.162b)
    const conj = o.pil.opc, x = o.pil.x || 0, fuga = o.pil.fuga, deZ = o.pil.de, c0 = o.pil.conc, susp = o.pil.susp;
    const baixo = o.faceBaixo ? o.viradaComo || 'metamorfose' : null;   // 708.4: a mágica virada entra virada
    const conc = c0 && M.alvoLegal(e, ALVO_CONC, c0, { voce: o.pil.ctrl, este: o.id }) ? c0 : null;   // 702.103e: alvo ilegal → resolve como criatura
    if (c0 && !conc) M.log(e, o.n, 'alvo da concessão ilegal: entra como criatura (702.103e)');
    const encJ = o.pil.encJog;
    if (encJ !== undefined && !M.vivos(e).includes(encJ)) { o.pil = null; M.mover(e, o.id, 'cemiterio'); M.log(e, o.n, 'alvo ilegal: não resolve (608.2b)'); return; }   // o jogador saiu do jogo
    const anexo = M.auraAoResolver(e, o); if (anexo === false) return;   // Aura: entra presa ao alvo (608.3a) ou não resolve (608.3b)
    o.pil = null;
    const ent = M.aplicarEntrada(e, { ...plano, conj, x, conjDe: deZ || 'mao', conjurada: true, conc, anexo, baixo });   // conjurada já na entrada: o "if you cast it" do gatilho de entrar é lido aí (603.4)
    if (ent && encJ !== undefined) { ent.encJog = encJ; M.log(e, ent.n, 'encanta', e.jogs[encJ].nome); }   // 303.4a
    if (ent) { ent.conjurada = true; ent.conjDe = deZ || 'mao'; ent.xConj = x; }   // xConj: o X da mágica para o gatilho de entrada (CR 107.3m);     // conjDe: de que zona ("if you cast it from your hand", Cyclone Summoner); filtro conjurada: The One Ring, Tiamat, Zacama ("when you cast it" / "if you cast it")
    if (conj && conj.iminente && ent) { const k = iminenteDe(M.dadoBase(e, ent)); if (k) M.porMarcadores(e, ent, 'time', k.n); }   // 702.176a: entra com N marcadores de tempo
    if (conj && conj.investida && ent) {   // 702.109a: pressa enquanto estiver no campo; no começo do próximo passo final volta à mão do dono
      (ent.anim || (ent.anim = [])).push({ ts: ent.ts, kw: [{ k: 'pressa' }], fim: null }); e.vCamada = (e.vCamada || 0) + 1;
      M.executar(e, { op: 'gatilhoAtrasado', quando: { ev: 'fase', passo: 'final', deQuem: 'cadaJogador', fx: [{ op: 'mover', em: 'este', para: 'mao' }] } }, { voce: ent.ctrl, este: ent.id, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, ent) } }, null);
    }
    if (ent && conj && conj.dobra) (e.atras || (e.atras = [])).push({ g: GAT_DOBRA, ctrl: ent.ctrl, fonte: ent.id, n: ent.n, t: e.turno.n, lki: null, mem: { movidos: [{ id: ent.id, ts: ent.ts }] } });   // 702.185a     // conjDe: de que zona ("if you cast it from your hand", Cyclone Summoner); filtro conjurada: The One Ring, Tiamat, Zacama ("when you cast it" / "if you cast it")
    if (susp && ent && M.temTipo(e, ent, 'Creature')) { (ent.anim || (ent.anim = [])).push({ ts: ent.ts, kw: [{ k: 'pressa' }], fim: null, tE: ++e.ts, src: { id: ent.id, ts: ent.ts, ctrl: ent.ctrl } }); e.vCamada = (e.vCamada || 0) + 1; }   // 702.62a: conjurada pelo suspender, ímpeto enquanto quem conjurou a controlar (src com ctrl)
    if (fuga && typeof fuga === 'object') for (const m in fuga) M.porMarcadores(e, ent, m, fuga[m]);   // 702.138c: "foge com"                    // x: "entra com X marcadores" (614.1c)                       // "se foi chutada" depois de entrar (Goblin Bushwhacker)
    return;
  }
  const ctrl = o.pil && o.pil.ctrl, deZona = o.pil && o.pil.de, recompra = !!(o.pil && o.pil.opc && o.pil.opc.recompra);
  const cifra = resolveu && M.temKw(e, o, 'cifrar') ? escolheCifra(e, o, ctrl, ask!) : null;   // pergunta antes de mexer
  o.pil = null;
  if (resolveu && deZona === 'mao' && M.temKw(e, o, 'rebote')) {                 // 702.88a rebote: exila ao resolver; na sua próxima manutenção, pode conjurá-la de graça
    M.mover(e, o.id, 'exilio'); M.log(e, o.n, 'vai para o exílio (rebote)');
    (e.atras || (e.atras = [])).push({ g: GAT_REBOTE, ctrl, fonte: o.id, n: o.n, t: e.turno.n, lki: null, mem: { movidos: [{ id: o.id, ts: e.objs[o.id].ts }] } });
    return;
  }
  if (cifra) { cifrar(e, o, cifra); return; } if (M.voltaRecompra(e, o, resolveu && recompra)) return;   // 702.99a; recompra 702.27a (fx/extra.ts)
  if (resolveu && o.face === 0 && M.formaDe(e, o) === 'aventura') {               // 716.3d: a Aventura vai para o exílio
    M.mover(e, o.id, 'exilio'); o.aventura = ctrl;                                // e quem conjurou pode conjurar a criatura de lá
    return;
  }
  M.mover(e, o.id, 'cemiterio');
}
M.tirarDaPilha = tirarDaPilha;
// CR 702.99 cifrar: ao resolver, quem controla pode exilar a carta "codificada" numa criatura sua; essa criatura passa a
// ter "sempre que causar dano de combate a um jogador, quem a controla pode conjurar uma cópia da carta codificada sem
// pagar o custo de mana" (702.99a). A ligação vale enquanto a carta ficar no exílio e a criatura no campo (702.99c):
// o gatilho fica em o.ganhos.gatS (o mover zera) e o jogar confere o ts da carta. A cópia não é codificada (é cópia, 707.10a).
function escolheCifra(e: Estado, o: Obj, ctrl: number, ask: Responder) {
  if (ctrl === undefined || ctrl === null || !ask) return null;
  const cs = e.campo.map(id => e.objs[id]).filter(x => x.ctrl === ctrl && M.temTipo(e, x, 'Creature'));
  if (!cs.length) return null;
  const r = ask(ctrl, 'cifrar', [...cs.map(x => ({ a: 'cifrar', id: x.id })), { a: 'nenhum' }], { id: o.id, n: o.n });
  return r && r.a === 'cifrar' ? e.objs[r.id] : null;
}
function cifrar(e: Estado, o: Obj, C: Obj) {
  M.mover(e, o.id, 'exilio');
  const x = e.objs[o.id];
  const g = { ev: 'dano', combate: true, aJogador: true, quem: { este: true }, fx: [{ op: 'jogar', em: 'cifrada', cifra: { id: x.id, ts: x.ts }, copia: true, gratis: true, talvez: true, qtd: 1 }] };
  C.ganhos = { ...(C.ganhos || {}), gatS: [...((C.ganhos && C.ganhos.gatS) || []), g] };
  e.vCamada = (e.vCamada || 0) + 1;
  M.log(e, o.n, 'codificada em', C.n);
  return true;
}

// CR 707.10: copiar uma mágica na pilha. A cópia leva as escolhas da original (modo, X, alvos, chute, custos pagos:
// 707.10), é controlada por quem copiou e NÃO é conjurada (707.10c: sem evento 'conjura', não dispara Zada/Archmage
// de novo). novoAlvo: "you may choose new targets for the copy" — mesmo número de alvos (707.10c). Fora da pilha a
// cópia deixa de existir (704.5e, no M.mover); cópia de mágica de permanente vira ficha ao resolver (608.3f).
// Duas partes por causa do processo com perguntas: M.alvosDaCopia pergunta (antes de mexer), M.criarCopia mexe.
M.alvosDaCopia = (e: Estado, o: Obj, j: number, novoAlvo: boolean, ask: Responder) => {
  const alvos: Esc[][] = (o.pil.alvos || []).map((l: Esc[]) => (l || []).map((a: Esc) => ({ ...a })));
  if (!novoAlvo || !alvos.some(l => l.length)) return { alvos, novos: false };
  if (ask(j, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'novoAlvo', id: o.id, n: o.n }).a === 'nao') return { alvos, novos: false };
  const d = o.hab ? { fx: o.hab.fx, alvos: o.hab.alvos } : M.unirD(M.dadoDe(e, o), o.pil.opc), fx = M.unirFx(fxEfetivo(d, d.fx || [], o.pil.modos), !o.hab && o.pil.opc);   // habilidade: os alvos dela
  const dFixo = { ...d, alvos: (d.alvos || []).map((a: Alvo, i: number) => a && { ...a, min: alvos[i] ? alvos[i].length : 0, max: alvos[i] ? alvos[i].length : 0, dividir: false }) };
  const esc = escolherAlvos(e, j, dFixo, fx, { voce: j, este: o.id, x: o.pil.x }, ask, undefined, o.pil.opc);
  return { alvos: alvos.map((l: Esc[], i: number) => esc[i] && esc[i].length === l.length ? esc[i] : l), novos: true };
};
M.criarCopia = (e: Estado, o: Obj, j: number, { alvos, novos }: { alvos: Esc[][]; novos: boolean }) => {
  const id = e.prox++;
  e.objs[id] = { id, n: o.n, dono: j, ctrl: j, zona: 'pilha', ts: ++e.ts, virada: false, dano: 0, marc: {} as any, doente: false, cmd: false, face: o.face ?? null, copia: true,
    ...(o.ficha ? { ficha: o.ficha } : {}), ...(o.copiaPrep ? { copiaPrep: o.copiaPrep } : {}),
    ...(o.hab ? { hab: { ...o.hab } } : {}),   // CR 707.10: cópia de habilidade ativada/desencadeada (a fonte é a mesma, 707.10a)
    pil: { ...o.pil, ctrl: j, alvos, opc: o.pil.opc ? { ...o.pil.opc } : o.pil.opc, lki: o.hab ? o.pil.lki : undefined } };
  e.pilha.push(id);
  if (novos) M.eventosAlvo(e, alvos, id);                           // "becomes the target" vale para a cópia (ward)
  M.log(e, e.jogs[j].nome, 'copia', o.n, descAlvos(e, alvos));
  if (M.evento && !o.hab) M.evento(e, { ev: 'copia', id, j });     // CR 707.10: copiar não é conjurar; só "cast or copy" (magecraft) dispara
  return e.objs[id];
};

M.resolverTopo = (e: Estado) => {
  const id = e.pilha[e.pilha.length - 1];
  M.iniciarProc(e, { tp: 'resolver', id });
};
M.conjurar = (e: Estado, j: number, id: number, face?: number, baixo?: boolean, semVida?: boolean, normal?: boolean) => M.iniciarProc(e, baixo ? { tp: 'conjurar', j, id, baixo } : { tp: 'conjurar', j, id, ...(face === undefined ? {} : { face }), ...(semVida ? { semVida: true } : {}), ...(normal ? { normal: true } : {}) });
// face de terreno de uma carta modal cuja frente não é terreno (Bala Ged Recovery → Bala Ged Sanctuary); 712.9
M.faceTerreno = (e: Estado, o: Obj) => M.formaDe(e, o) === 'modal' && ((M.carta(o.n).faces[0] || {}).tipos || []).includes('Land');
M.ativar = (e: Estado, j: number, id: number, k: number) => M.iniciarProc(e, { tp: 'ativar', j, id, k });

// anular (CR 701.6): a mágica sai da pilha para o cemitério do dono; habilidade some
// CR 101.2 / 701.6: "não pode ser anulada" — a própria mágica (quem.este, Dovin's Veto) ou as que um permanente protege
// (Rhythm of the Wild, Root Sliver, Chimil). Só mágica (habilidade na pilha não é "spell"). O "não pode" vence o "anule".
function naoAnulavel(e: Estado, o: Obj) {
  if (o.hab) return null;
  const fontes = [o, ...M.indiceCampo(e).sb.map((i: number) => e.objs[i])];
  for (const F of fontes) for (const sb of M.dadoDe(e, F).subst || []) {
    if (sb.ev !== 'anulada' || !M.substOk(sb)) continue;
    if (sb.quem && sb.quem.este ? F.id !== o.id : F.zona !== 'campo' || (sb.quem && !M.bate(e, o, sb.quem, { voce: F.ctrl, este: F.id }))) continue;
    if (sb.se) { let ok = false; try { ok = M.condicao(e, sb.se, { voce: F.ctrl ?? F.dono, este: F.id }); } catch (_) { ok = false; } if (!ok) continue; }
    return F;
  }
  for (const t of e.efTemp || []) if (M.efTempInanulavel(e, t, o)) return { n: t.n, id: -1 };   // proximaMagica ou "can't be countered this turn" (leituras.ts)
  return null;
}
M.naoAnulavel = naoAnulavel;
M.anular = (e: Estado, id: number) => {
  const o = e.objs[id]; if (!o || o.zona !== 'pilha') return false;
  const F = naoAnulavel(e, o);
  if (F) { M.log(e, o.n, 'não pode ser anulada' + (F.id !== o.id ? ' (' + F.n + ')' : '')); return false; }
  o.pil = null; tirarDaPilha(e, o, false); return true;
};

function lkiDe(e: Estado, o: Obj) {
  return { id: o.id, ts: o.ts, n: o.n, ctrl: o.ctrl, dono: o.dono, poder: M.poder(e, o), resist: M.resistencia(e, o), vm: M.dadoDe(e, o).vm || 0, marc: { ...o.marc }, transf: o.transf || 0, face: o.face ?? null, ...(o.zona === 'pilha' && o.pil && o.pil.manaGasta !== undefined ? { manaGasta: o.pil.manaGasta } : {}), ...(o.zona === 'pilha' && o.coresPagas ? { coresPagas: o.coresPagas } : {}),
    ...(o.zona === 'campo' ? { anexos: M.anexosDe(e, o).map((x: Obj) => ({ id: x.id, ts: x.ts })) } : {}), ...(o.zona === 'campo' && o.anexo ? { anexo: { ...o.anexo } } : {}), ...(o.encJog !== undefined ? { encJog: o.encJog } : {}), ...(o.ficha ? { ficha: o.ficha } : {}), ...(o.clone ? { clone: o.clone } : {}) };   // encJog: o jogador que a Aura encantava (303.4a)   // os presos a ela ("attached to [it]" depois que saiu)
}
M.lkiDe = lkiDe;
function descAlvos(e: Estado, alvos: Esc[][]) {
  const t = (alvos || []).flat().filter(Boolean).map((a: Esc) => a.jog !== undefined ? e.jogs[a.jog].nome : (e.objs[a.o!] || {}).n);
  return t.length ? '→ ' + t.join(', ') : '';
}
