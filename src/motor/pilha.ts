// src/motor/pilha.ts (T43: migrado de motor2/pilha.js) — prioridade (CR 117), pilha (CR 405), alvos (CR 115), conjurar (CR 601), ativar (CR 602),
// resolver (CR 608: alvo ilegal 608.2b, informação guardada 608.2h) e o "processo com perguntas" que eles usam.
import { M, type Alvo, type Ctx, type Efeito, type Estado, type Estatica, type AlvoEscolhido as Esc, type Obj,
  type Custo, type PalavraChave, type Responder, type Proc, type Ref, type Subst } from './nucleo';
import { alvosUsados } from './pilha/alvos';
import { cifrar, escolheCifra } from './pilha/copia';
import { altUsado, conjurarVirada, custoBase, jogsEncantaveis, modalTopo, opcOk, permDe, porPrevisao, temAftermath } from './pilha/conjurar';
import { maxX, plano } from './pilha/custos';
import { GAT_DOBRA, GAT_REBOTE, escolherAlvos, fxEfetivo, tetoXAlvos } from './pilha/escolher'; import { custoModos, escolherModos } from './pilha/modos';
import { dividir } from './pilha/dividir';
import { ALVO_CONC, OPCAO_OK, chuteDe, custoOpc, fisAlt, iminenteDe, opcoesConj } from './pilha/opcoes';
import { escolherAd, escolherCustoFisico, gastar, impostoAlvo, pagarAMao, pagarFisico, pagarMana, parado, reducaoAlvo, semMana } from './pilha/pagar';
import { fugaDe, porFlash, porFuga, terrasNaMao } from './pilha/permissoes';
import { ehExtraEsc, pacotesEsc, restritaEsc } from './pilha/prioridade';
import './pilha/espera'; import './pilha/pagar-vida';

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
  ask.etapa = () => { P.resp = []; A.ip = 0; P.et = (P.et || 0) + 1; };   // et: etapas (naoRepete no replay, modos.ts)
  try { PROC[P.tp as keyof typeof PROC](e, P, ask); } catch (err) { if (err !== PAUSA) throw err; }
}
M.iniciarProc = (e: Estado, proc: Proc) => { e.proc = { ...proc, resp: [] as any[], u: (e.procN = (e.procN || 0) + 1) }; rodarProc(e); };
M.continuarProc = (e: Estado, k: number) => { e.proc.resp.push(k); rodarProc(e); };
// ---------- leitura ----------
// T49 p4: sem a k no dado e sem fonte que a dê (M.kwCamadaPode), o kwDe não a teria: não monta as camadas
M.temKw = (e, o, k) => {   // 'caminhadaTerreno:Island': com parâmetro (grafia do kwTira; Stormtide)
  const dois = k.indexOf(':'); if (dois > 0) return M.temKw(e, o, k.slice(0, dois)) && M.kwDe(e, o).some(x => !!x.tipo && M.kwTirada(k, x));
  if (o.zona !== 'pilha' && !M.kwMarcPode(k) && !(M.dadoDe(e, o).kw || []).some((x: PalavraChave) => x.k === k) && !M.kwCamadaPode(e, k)) return false;
  return M.kwDe(e, o).some(x => x.k === k); };   // com as palavras-chave dadas pelas camadas (estado.ts)
// "você pode conjurar X como se tivesse lampejo" (CR 702.8, 601.3e): estática de permanente (Liberator, Singer of Swift
// Rivers, Sigarda's Aid; Quick Sliver vale para todos) ou efeito temporário (Alchemist's Refuge, Progenitor's Icon)
const lampejoOk = (e: Estado, o: Obj, s: Estatica, x: Ctx) => s.modo === 'conjurarComLampejo' && (!s.f || M.bate(e, o, s.f, x)) && M.estSeOk(e, s, x);
M.lampejoDado = (e: Estado, j: number, o: Obj) => {
  if (M.memo) {                                                       // T50: na lista de opções, as fontes de lampejo de j uma vez só
    const mk = 'lj' + j; let L = M.memo[mk];
    if (!L) {
      L = M.memo[mk] = [];
      for (const id of e.campo) { const F = e.objs[id]; for (const s of M.dadoDe(e, F).est || []) if ((s.afeta === 'cadaJogador' || (s.afeta === 'voce' && F.ctrl === j)) && s.modo === 'conjurarComLampejo') L.push([s, { voce: j, este: F.id }]); }
      for (const t of e.efTemp || []) if (t.ctrl === j && !(t.proxMag && t.mag)) for (const s of t.est) if (s.modo === 'conjurarComLampejo') L.push([s, { voce: j, este: t.este ? t.este.id : -1 }]);
    }
    for (const [s, ctx] of L) if (lampejoOk(e, o, s, ctx)) return true;
    return false;
  }
  for (const id of e.campo) {
    const F = e.objs[id];
    for (const s of M.dadoDe(e, F).est || []) if ((s.afeta === 'cadaJogador' || (s.afeta === 'voce' && F.ctrl === j)) && lampejoOk(e, o, s, { voce: j, este: F.id })) return true;
  }
  for (const t of e.efTemp || []) if (t.ctrl === j && !(t.proxMag && t.mag)) for (const s of t.est) if (lampejoOk(e, o, s, { voce: j, este: t.este ? t.este.id : -1 })) return true;
  return false;
};
// velocidade (CR 307.1, 117.1a): mágica de feitiço só na principal do ativo com a pilha vazia
M.velFeitico = (e: Estado, j: number) => j === e.turno.ativo && PRINCIPAL.has(e.turno.passo) && !e.pilha.length;

// ---------- alvos (CR 115) ----------
// escolha de alvo: {o: id, ts} (objeto) ou {jog: j}. O ts prende o objeto: mudou de zona → objeto novo (CR 400.7)
M.alvoSuportado = (a: Alvo) => {
  const f = a.f;
  if (a.min !== undefined && !Number.isInteger(a.min) && a.min !== 'X' && a.min !== 'max') return false;   // exatamente X ou o max (601.2c)
  if (a.dividir && a.dividir !== 'igual' && a.dividir !== true) return false;   // 'igual' = Fireball; true = à escolha ao pôr na pilha (601.2d)
  if (a.max !== undefined && a.max !== 'qualquer' && typeof a.max !== 'number' && !(a.max && typeof a.max === 'object' && a.max.conta && M.contaOk(M.qn(a.max).conta))) return false;   // "up to X targets", X contado (The Wise Mothman)
  if (a.opcao !== undefined && !OPCAO_OK.has(a.opcao)) return false;
  if (a.diferenteDe !== undefined && ![a.diferenteDe].flat().every(Number.isInteger)) return false;   // lista: Shadrix
  if ([a.doJogadorDe, a.juntoDe].some(n => n !== undefined && !(Number.isInteger(n) && n >= 0))) return false;   // Goblin Welder
  if (a.exceto !== undefined && a.exceto !== 'equipada' && a.exceto !== 'este' && !((a.exceto === 'encantado' || a.exceto === 'doEvento') && (a.f === 'jogador' || a.f === 'oponente'))) return false;   // doEvento: "another target player" (não o jogador do evento: The Lord of Pain)   // encantado: "target players other than that player" (Curse of Surveillance)   // "any other target" de uma Aura/Equipamento: não a criatura presa (Pain for All)
  const vmT = a.vmTotal; if (vmT !== undefined && typeof vmT !== 'number' && vmT !== 'X' && !M.contaOk(M.qn(vmT)?.conta)) return false;   // nº, X ou conta
  // Blade Beam; Unlicensed Hearse
  if ((a.ctrlDiferentes !== undefined && a.ctrlDiferentes !== true) || (a.mesmoJogador !== undefined && a.mesmoJogador !== true)) return false;
  if ((a.ou !== undefined && !(a.ou && typeof a.ou === 'object' && M.filtroOk(a.ou))) || (a.feridoPor !== undefined && a.feridoPor !== 'este')) return false;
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
    const modos = !modalTopo(d) ? null : (P.equipe = M.equipeAntes(e, j, d, o, ask)) ? M.todosModos(d) : escolherModos(e, j, d, d.fx[0], ask, o.id, (c, fora) => !!plano(e, j, M.somaCusto(custoB, c), 0, fora, o)); if (M.modosCurtos(d, modos)) { e.proc = null; o.face = null; M.desisteAtivar(e, j, o, 'c' + (P.face ?? '')); return; }   // CR 601.2b: nenhum modo coube
    const fx = fxEfetivo(d, d.fx || [], modos);
    const custo0 = modos ? M.somaCusto(custoB, custoModos(d.fx[0], modos)) : custoB, usados = alvosUsados(fx), alt = altUsado(e, j, o, P);   // 601.2f: custo dos modos
    const viaveis = parado(() => opcoesConj(e, j, d, P.gratis || P.loucura || P.milagre ? undefined : o).filter(op => opcOk(e, j, d, usados, custo0, op, o) && (op.chute || !modos || P.equipe || modos.length <= (d.fx[0].escolhe.max ?? 1)) && !(op.chute && chuteDe(d).xMin && !(P.gratis || (M.permJogar(e, j, o) || {}).gratis) && maxX(e, j, custoOpc(d, custo0, op, e, o), null, o) < chuteDe(d).xMin)));
    let opc: any = viaveis.length > 1 ? ask(j, 'opcao', viaveis.map((v: any) => ({ a: 'opcao', v })), { id: o.id }).v : viaveis[0] || {};   // 601.2b
    if (opc.presente) opc = { ...opc, jog: ask(j, 'presente', M.vivos(e).filter(x => x !== j).map(x => ({ a: 'jogador', jog: x })), { id: o.id }).jog };   // 702.174a: um oponente
    if (alt && opc.alt === undefined && !opc.altSac && !opc.sobrecarga) opc = { ...opc, altPago: true };            // pagou o custo alternativo ("if the {1}{B} cost was paid", Baleful Mastery)
    let custo = custoOpc(d, custo0, opc, e, o);
    let x = 0;
    if (custo.x && !(P.gratis || (M.permJogar(e, j, o) || {}).gratis)) {             // CR 601.2b: anuncia o X (grátis: X = 0, 107.3b)
      const mx = tetoXAlvos(e, d, { voce: j, este: o.id }, maxX(e, j, custo, null, o), usados), mn = opc.chute ? chuteDe(d).xMin || 0 : 0;   // "Kicker {X}. X can't be 0" (Thieving Skydiver)
      if (mx < mn) { e.proc = null; o.face = null; M.desisteAtivar(e, j, o, 'c' + (P.face ?? '')); return; }   // X mínimo do chute não cabe
      x = ask(j, 'x', Array.from({ length: mx - mn + 1 }, (_, v) => ({ a: 'x', v: v + mn })).reverse(), { id: o.id }).v;
    }
    const comAlvos = (n: number) => d.impostoPorAlvo && n > 1 ? M.somaCusto(custo, d.impostoPorAlvo, n - 1) : custo;   // Fireball: {1} por alvo a mais (601.2f)
    const foraCampo = (ls: any[]) => ls.filter(a => a.o !== undefined && e.objs[a.o] && e.objs[a.o].zona !== 'campo').map(a => a.o);   // o delve não exila os alvos
    const cabe = d.impostoPorAlvo || (custo.g && M.temKw(e, o, 'delve'))
      ? (n: number, ls: any[] = []) => !!plano(e, j, comAlvos(n), x, foraCampo(ls), o) : undefined;
    const adV = M.custoAdDe(e, j, o, d), vidaX = !!adV && !adV.ou && adV.vida === 'X', sacX = custo.x ? undefined : M.sacXAntesDosAlvos(e, j, o, d, adV, ask, usados);   // 601.2b: o X da vida e o do "sacrifique X" (pilha/sacrificarX.ts) vêm antes dos alvos (Fire Covenant, Immoral Bargain)
    if (vidaX) x = ask(j, 'x', Array.from({ length: Math.max(0, e.jogs[j].vida) + 1 }, (_, v) => ({ a: 'x', v })).reverse(), { id: o.id, vida: true }).v;
    x = sacX ?? x; const alvos = escolherAlvos(e, j, M.unirD(d, opc), M.unirFx(fx, opc), { ...ctx, x, opc }, ask, cabe, opc);          // CR 601.2c
    custo = M.descontoAlvo(e, j, o, d, comAlvos(alvos.reduce((s, l) => s + (l ? l.length : 0), 0)), alvos);   // pilha/desconto-alvo.ts
    const encJ = M.ehPermanente(e, o) && M.encantarJog(d) ? ask(j, 'jogador', jogsEncantaveis(e, j, d).map(jj => ({ a: 'jogador', jog: jj })), { id: o.id, encantar: true }).jog : undefined;   // 303.4a/601.2c: a Aura mira o jogador que vai encantar
    const conc = opc.concessao ? (r => ({ o: r.o, ts: r.ts }))(ask(j, 'concessao', M.alvosPossiveis(e, ALVO_CONC, ctx).map((x: Esc) => ({ a: 'alvo', ...x })), { id: o.id })) : null;   // 702.103b: a criatura que vai encantar
    const encO = !conc && encJ === undefined ? M.mirarAura(e, j, o, d, ask, ctx) : null;   // 303.4a/601.2c: o objeto que a Aura vai encantar
    const imp = M.vidaFlash(e, j, o, impostoAlvo(e, j, alvos, false), P.gratis);      // 601.2f: Kopala, Terror of the Peaks; vida do flashback
    if (imp.g) custo = M.somaCusto(custo, { g: imp.g });
    if (encO && custo.g) custo = { ...custo, g: Math.max(0, custo.g - M.reducaoMag(e, j, encO, o)) };   // Strong Back (estado/auras.ts)
    if (!M.vidaPagavel(e, j, imp.vida)) { e.proc = null; o.face = null; M.desisteAtivar(e, j, o, 'c' + (P.face ?? '')); return; }   // 119.4: sem vida para o custo a mais
    let cad = M.custoAdDe(e, j, o, d) ? escolherAd(e, j, o, M.custoAdDe(e, j, o, d), ask, custo, x, sacX) : null;   // CR 601.2b: anuncia qual custo do "ou"
    cad = M.cadEscala(M.cadEquipe(M.cadOpc(cad, opc, d), P, d), d, modos);   // barganha (702.166a), teamwork e escalate
    if (cad && cad.vida === 'X') {                                                    // 601.2b/119.4: X de vida até a vida que tem
      if (!vidaX) x = ask(j, 'x', Array.from({ length: Math.max(0, e.jogs[j].vida) + 1 }, (_, v) => ({ a: 'x', v })).reverse(), { id: o.id, vida: true }).v;
      cad = { ...cad, vida: x };
    }
    const fis = escolherCustoFisico(e, j, cad || {}, null, o.id, ask, false, M.escalaServe(e, j, d, modos, (ids: number[]) => !!plano(e, j, custo, x, ids, o)));
    if (cad && cad.mana) custo = M.somaCusto(custo, cad.mana);
    const fisA = opc.alt !== undefined ? escolherCustoFisico(e, j, fisAlt(d, opc), null, o.id, ask) : null;   // alternativo físico (601.2f)                      // "ou pague {1}" (Thunderherd Migration): soma ao total (601.2f)
    const pjP = M.permJogar(e, j, o), pjU = !(porFlash(e, j, o) && !P.gratis) && !pjP ? permDe(e, j, o) : undefined;   // conjurada pela permissão de uma permanente (Kess, Kotis)
    const fuga = !porFlash(e, j, o) && !P.gratis && porFuga(e, j, o) ? fugaDe(e, j, o) : null;   // 702.138: as N outras do cemitério (601.2f)
    const prev = !P.gratis && porPrevisao(e, j, o), exN = fuga ? fuga.exilar : pjU && pjU.s.exilar || 0;   // fuga (702.138) ou "by exiling three other cards from your graveyard in addition" (Kotis, 601.2f)
    const exFuga = exN ? M.escolherN(ask, j, 'custo', e.jogs[j].zonas.cemiterio.filter(id => id !== o.id), exN, { ctx: { o: 'exilar' } }) : [];
    const descRetr = fuga && fuga.descTerreno ? ask(j, 'custo', terrasNaMao(e, j).map(id => ({ a: 'descartar', id })), { o: 'descartar' }).id : null;   // 702.81a
    const alvoIds = foraCampo(alvos.flat().filter(Boolean));   // permanente alvo pode virar para mana (601.2g: Command Tower alvo de Tamiyo's Safekeeping)
    const excl = [...M.foraDaMana(e, j, fis.sac), ...fis.vir, ...(fisA ? [...fisA.sac, ...fisA.vir] : []), ...exFuga, ...alvoIds], pl = pagarAMao(e, j, parado(() => plano(e, j, custo, x, excl, o)), custo, x, excl, o, ask);   // CR 601.2g
    e.proc = null;
    if (!pl) { M.desisteAtivar(e, j, o, 'c' + (P.face ?? '')); o.face = null; return; }   // CR 727: volta atrás (custo não fecha)
    const doComando = o.zona === 'comando', de = o.zona, flash = porFlash(e, j, o) && !P.gratis;
    const sacLki = (fis.sac || []).map(id => M.lkiDe(e, e.objs[id]));                 // "o poder da sacrificada" (custo adicional): LKI
    if (o.copiaPrep) { const cr = e.objs[o.copiaPrep.id]; if (cr) cr.preparada = false; }   // conjurar a cópia desprepara
    M.mover(e, o.id, 'pilha'); o.ctrl = j; o.face = P.face ?? null; if (flash) o.flash = true; if (pjU) { const F = e.objs[pjU.ctx.este], T = (pjU.ctx as any).temp; if (pjU.s.limite && T) T.pjUso = e.turno.n; else if (pjU.s.limite && F) F.pjUso = { t: e.turno.n, ts: F.ts }; if (pjU.s.exilaAoSair) o.exPerm = true; } if (pjP && pjP.exilaAoSair) o.exPerm = true; if (de === 'cemiterio' && P.face === 0 && temAftermath(M.carta(o.n))) o.exPerm = true; o.conjDe = de; o.conjPrinc = e.turno.ativo === j && ['principal1', 'principal2'].includes(e.turno.passo);   // CR 601.2a (o mover zera a face); conjDe: de que zona foi conjurada · porta-ok: conjurar põe na pilha sob quem conjura (601.2a)
    o.conjForaFeit = !(e.turno.ativo === j && PRINCIPAL.has(e.turno.passo) && e.pilha.length === 1);   // 307.1: "any time a sorcery couldn't have been cast"
    o.pil = { x, alvos, modos, ctrl: j, opc: fuga || prev ? { ...opc, ...(fuga ? { fuga: true } : {}), ...(prev ? { prever: true } : {}) } : opc, de, ...(pjU && pjU.s.kwConj ? { kwTurno: pjU.s.kwConj } : {}), ...(conc ? { conc } : {}), ...(encO ? { encObj: encO } : {}), ...(encJ !== undefined ? { encJog: encJ } : {}), ...(sacLki.length ? { sac: sacLki } : {}), ...(fis.rev && fis.rev.length ? { rev: fis.rev } : {}), ...(fuga ? { fuga: fuga.comMarc || true } : {}), ...(P.suspensa ? { susp: true } : {}) }; (o.pil as any).manaDe = M.origemGasta(e, j, pl, custo, x, o); if (pjU) M.aplicarAoJogar(e, pjU, o);   // depois do o.pil: aoEntrar (marcEntra/subEntra) precisa dele (The Tomb of Aclazotz)   // antes do conjH e do evento
    if (doComando) e.jogs[j].imposto[o.id] = (e.jogs[j].imposto[o.id] || 0) + 1;      // CR 903.8 (antes de pagar: Opal Palace conta esta vez)
    { const J = e.jogs[j]; J.conjT = { t: e.turno.n, n: (J.conjT && J.conjT.t === e.turno.n ? J.conjT.n : 0) + 1 }; M.contaNome(J, o.n);
      J.conjH = { t: e.turno.n, l: [...(J.conjH && J.conjH.t === e.turno.n ? J.conjH.l : []), { ...o }] }; }   // as mágicas do turno (cópia rasa na pilha): "a primeira mágica não-criatura" (Esper Sentinel)   // conta magiasNoTurno (Aetherflux, Dreamtide Whale)
    const antes = e.conjTodas && e.conjTodas.t === e.turno.n ? e.conjTodas.n : 0; e.conjTodas = { t: e.turno.n, n: antes + 1 };   // de todos os jogadores (tempestade, 702.40a)
    const vezes = 1 + M.gatExtras(e, o, { ev: 'conjura' }, { ev: 'conjura', id: o.id, j }); if (opc.replicar) for (let v = 0; v < vezes; v++) e.pend.push({ fonte: o.id, ts: o.ts, ctrl: j, k: 'replicar', g: { ev: 'conjura', fx: [{ op: 'copiarMagica', em: 'este', novoAlvo: true, qtd: opc.replicar }] }, n: o.n, face: o.face ?? null, ficha: null, lki: M.lkiDe(e, o), ev: { ev: 'conjura', id: o.id, j } });   // CR 702.56a: "when you cast this spell, copy it for each time you paid its replicate cost"; vezes: 603.2d (Echoes of Eternity)
    if (antes > 0 && M.kwNaPilha(e, o, 'tempestade') > 0) for (let v = 0; v < vezes; v++) e.pend.push({ fonte: o.id, ts: o.ts, ctrl: j, k: 'tempestade', g: { ev: 'conjura', fx: [{ op: 'copiarMagica', em: 'este', novoAlvo: true, qtd: antes }] }, n: o.n, face: o.face ?? null, ficha: null, lki: M.lkiDe(e, o), ev: { ev: 'conjura', id: o.id, j } });   // CR 702.40a: copia uma vez por mágica conjurada antes neste turno
    M.gatCascRipple(e, o, j, vezes);   // cascata (702.85a/c) e ripple (702.60a/c): fx/ripple.ts
    const firVida = Math.floor((pl.vida || 0) / 2);                                  // firexiana que o plano paga com vida não é mana gasta (601.2h, 107.4f)
    o.firVida = firVida;   // completado (702.150a): quantos phyrexianos saíram em vida (estado/completado.ts)
    o.manaGasta = Math.max(0, M.manaDoCusto(pl.improv || pl.delve ? pl.custo : custo, x) - firVida);   // o gatilho "if the amount of mana spent…" (603.4) é visto já no evento; o pagarMana grava o exato
    const evC = { ev: 'conjura', id: o.id, j, de, fontes: (pl.passos || []).map((p: { id: number }) => p.id) }, ts0 = (M.evento(e, evC), e.ts);   // 601.2i
    M.eventosAlvo(e, conc || encO ? [...alvos, [(conc || encO)!]] : alvos, o.id, true);
    gastar(e, j, pagarMana(e, j, pl, custo, x, o)); M.temporariosNovos(e, evC, ts0);   // CR 601.2h (expend); gatilho criado pela mana paga agora (605.3)
    if (o.pil) o.pil.manaGasta = M.vmDe(pl.custo || custo) + ((c => c && c.x ? Math.max(0, c.x * x - (c.redX || 0)) : 0)(pl.custo || custo));   // "the amount of mana spent to cast that spell" (Mana Sculpt; 601.2h); pl.custo: o improvisar abate do X (redX)
    o.manaGasta ??= Math.max(0, M.vmDe(custo) + Math.max(0, x * (custo.x || 0) - (custo.redX || 0)) - firVida);   // "if no mana was spent to cast it" (Boromir, Warden; 601.2h)
    if (imp.vida) M.perderVida(e, j, imp.vida, { pago: true });
    if (alt && alt.vida) M.perderVida(e, j, alt.vida, { pago: true }); if (alt && alt.F && alt.s.limite) alt.F.altUso = { t: e.turno.n, ts: alt.F.ts };   // 119.4: vida paga; "uma vez por turno"
    if (cad) pagarFisico(e, j, o, cad, fis);
    if (fisA) pagarFisico(e, j, o, fisAlt(d, opc), fisA);
    for (const id of exFuga) M.mover(e, id, 'exilio');
    if (descRetr != null) M.descartar(e, j, [descRetr]);
    e.turno.magias = (e.turno.magias || 0) + 1; if (o.pil) (o.pil as any).maiorPoder = M.maiorPoderDe(e, j);   // fixado ao conjurar
    if (pjP && pjP.grupo) M.gastarGrupo(e, pjP, o);   // "a spell from among those" (Chandra, Hope's Beacon): fx/temporario.ts
    M.log(e, e.jogs[j].nome, 'conjura', o.copiaPrep ? M.dadoDe(e, o).n + ' (cópia preparada de ' + o.n + ')' : o.n, x ? `(X=${x})` : '', opc.chute ? (typeof opc.chute === 'number' ? `(chute ${opc.chute}x)` : '(com chute)') : '', opc.prole ? '(com prole)' : '', opc.recompra ? '(com recompra)' : '', opc.iminente ? '(iminente)' : '', conc ? '(concessão em ' + e.objs[conc.o].n + ')' : '', opc.investida ? '(investida)' : '', opc.blitz ? '(blitz)' : '', opc.converter ? '(convertida)' : '', opc.prototipo ? '(protótipo)' : '', opc.replicar ? `(replicar ×${opc.replicar})` : '', opc.unir ? '(emenda ' + opc.unir.join(', ') + ')' : '', opc.sobrecarga ? '(sobrecarga)' : '', opc.alt !== undefined ? '(custo alternativo)' : '', fuga ? (exFuga.length ? '(fuga: exila ' + exFuga.length + ' do cemitério)' : '(do cemitério)') : '', opc.presente ? `(presente para ${e.jogs[opc.jog].nome})` : '', descAlvos(e, alvos));
    if (!P.loucura && !P.milagre && !P.agora) M.agiu(e, j);                                                     // CR 601.2i → 117.3c (loucura: no meio da resolução)
  },

  ativar(e: Estado, P: Proc, ask: Responder) {
    const j = P.j, o = e.objs[P.id], a = M.atvDe(e, o)[P.k], c = a.custo, ctx = { voce: j, este: o.id, ...M.descPorAlvo(a.custo) };
    const ex = c.virar || c.sacrificar === 'este' || (c.sacrificar && c.sacrificar.comEste) || c.devolver === 'este' ? [o.id] : [];
    let mana = M.custoAtv(e, o, a);   // CR 602.2b → 601.2f (reduzCusto deHabil). Desistiu (não pagou): não é oferecida de novo nesta etapa
    if (a._equipar && e.turno.ativo === j) e.jogs[j].equipT = e.turno.n;                // o 1º equipar do seu turno já foi (Forge Anew)
    let x = M.xLealdade(e, j, o, a, ask);   // −X (606.4): fx/extra.ts
    const porMana = !!(mana && mana.x);   // {X} na mana (xMin: "X can't be 0", Lair of the Hydra) ou "Sacrifice X artifacts" (Ruthless Technomancer)
    const porEn = c.energia === 'X';   // "Pay X {E}" (Chthonian Nightmare)
    if (porMana || porEn || (c.sacrificar && c.sacrificar.qtd === 'X') || c.descartar === 'X' || M.virarXCusto(c)) {   // anuncia o X (601.2b via 602.2b): pilha/xAlvo.ts
      const ops = M.opsXAtivar(e, j, o, a, mana, ex, porMana, porEn); if (!ops.length) { e.proc = null; M.desisteAtivar(e, j, o, P.k); return; }
      x = ask(j, 'x', ops, { id: o.id }).v; }
    const tir = quantosTirar(e, j, o, c.tirarMarcador, ask);   // "remove one or more +1/+1 counters" (Arcee, 602.2b/601.2f): quantos é escolha de quem ativa
    const modos = modalTopo(a as any) ? escolherModos(e, j, a as any, a.fx[0], ask, o.id) : null;   // 602.2b → 601.2b (Breya)
    if (modos && !modos.length) { e.proc = null; M.desisteAtivar(e, j, o, P.k); return; }
    const desan = M.escolherDesan(e, j, c, o, ask);   // desanexar como custo: escolhido antes dos alvos (pilha/desanexar.ts)
    const tirM = M.escolherTirarMarcs(e, j, c, o, ask);   // "remove three counters from among …" (Tekuthal): pilha/tirar-marcadores.ts
    const alvos = escolherAlvos(e, j, a, fxEfetivo(a as any, a.fx, modos), { ...ctx, x, tirados: tir, desan }, ask);     // CR 602.2b → 601.2c
    const imp = impostoAlvo(e, j, alvos, true);                                      // 601.2f via 602.2b: Kopala (habilidade)
    if (imp.g) mana = M.somaCusto(mana || {}, { g: imp.g });
    if (!M.vidaPagavel(e, j, imp.vida)) { e.proc = null; M.desisteAtivar(e, j, o, P.k); return; }   // 119.4
    const red = reducaoAlvo(e, j, alvos, a); if (red.g && mana && mana.g) mana = { ...mana, g: Math.max(0, mana.g - red.g) };   // Professor Hojo
    const fis = escolherCustoFisico(e, j, M.custoComAlvo(e, M.custoComX(c, x), alvos), o.id, c.descartarEste ? o.id : null, ask, (a.fx || []).some((f: Efeito) => f && f.qtd && f.qtd.conta && f.qtd.conta.de === 'viradas' && f.qtd.conta.o === 'poder'));
    const exA = [...ex, ...M.foraDaMana(e, j, [...fis.sac, ...fis.dev]), ...fis.vir], pa = { ...o, hab: { fonte: o.id } } as any, pl = mana ? pagarAMao(e, j, plano(e, j, mana, x, exA, pa), mana, x, exA, pa, ask) : semMana();   // pa: a habilidade é o 'para' da mana (Castle Garenbrig)
    e.proc = null;
    if (!pl) { M.desisteAtivar(e, j, o, P.k); return; }
    if (red.marca) e.jogs[j].habMiraT = e.turno.n; M.anotarAtivada(e, j, o);   // a 1ª do turno que mira (Hojo) já foi; anotarAtivada: Tezzeret (mana.ts)
    // a habilidade vai para a pilha independente da fonte (CR 113.7a): leva o texto e o que sabia da fonte
    const id = e.prox++;
    const h = { id, n: o.n, dono: j, ctrl: j, zona: 'pilha' as const, ts: ++e.ts, virada: false, dano: 0, marc: {} as any, doente: false, cmd: false,
      hab: { fonte: o.id, fonteTs: o.ts, k: P.k, fx: a.fx, alvos: a.alvos || [], ficha: o.ficha || null, ...(a.naoCopiavel ? { naoCopia: true } : {}) },
      pil: { x, alvos, modos, ctrl: j, lki: { este: lkiDe(e, o) }, ...(tir ? { tirados: tir } : {}), ...(fis.sac.length ? { sac: fis.sac.map(id => lkiDe(e, e.objs[id])) } : {}), ...((fis.vir || []).length ? { vir: fis.vir.map(id => lkiDe(e, e.objs[id])) } : {}), ...(desan.length || fis.exi.length ? { mem: { ...(desan.length ? { desan } : {}), ...(fis.exi.length ? { exiCusto: fis.exi } : {}) } } : {}) } };   // exiCusto: as exiladas do custo (artesanato 702.167c: pilha/artesanato.ts)   // "a sacrificada" / "a virada" (custo, LKI 608.2h)
    e.objs[id] = h; e.pilha.push(id); M.eventosAlvo(e, alvos, id, true); M.anotarTripulou(e, o, c, fis.vir || []);   // crewed (702.122)
    if (mana) { (h.pil as any).tesouros = M.origemGasta(e, j, pl, mana, x, pa).Treasure || 0; pa.habItem = id; pagarMana(e, j, pl, mana, x, pa); (h.pil as any).manaPorTipo = pa.manaPorTipo; }   // Mr. House: fx/dado.ts
    if (imp.vida) M.perderVida(e, j, imp.vida, { pago: true });
    const ninja = a._ninjutsu && fis.dev.length ? (e.turno.combate.atk.find((x: Ref) => x.id === fis.dev[0] && x.ts === e.objs[fis.dev[0]].ts) || {}).alvo : null;   // o defensor do que voltou (702.49c)
    const snapA = { ...o, marc: { ...o.marc } }, tsA = o.ts;   // o custo pode sacrificar a fonte: o gatilho de ativar lê o LKI
    pagarFisico(e, j, o, tir ? { ...c, tirarMarcador: { ...c.tirarMarcador, qtd: tir } } : porEn ? { ...c, energia: x } : c, fis);
    M.pagarDesan(e, desan); M.pagarTirarMarcs(e, tirM); if (ninja) (h.pil as any).ninja = ninja;
    if (a._ciclar) M.evento(e, { ev: 'cicla', id: o.id, j, xPago: x });   // CR 702.29: "quando você ciclar"; xPago: o X do ciclar (Shark Typhoon)
    if (a.lealdade !== undefined) { const dl = M.custoLeal(a, x); o.marc.loyalty = (o.marc.loyalty || 0) + dl; if (dl < 0) M.tirouMarcadores(e, o, 'loyalty', -dl); o.lealN = o.lealTurno === e.turno.n ? (o.lealN || 1) + 1 : 1; o.lealTurno = e.turno.n; e.jogs[j].lealT = e.turno.n; }   // CR 606.4 · porta-ok: custo de lealdade (606.4; Doubling Season não dobra custo)
    if (a.limite === 'umaPorTurno' || a.limite === 'umaSo') (o.usos = o.usos || {})[P.k] = e.turno.n;
    if (a.limite === 'vangloriar') { const u = (o.vang = o.vang || {})[P.k]; o.vang[P.k] = { t: e.turno.n, n: u && u.t === e.turno.n ? u.n + 1 : 1 }; }
    M.log(e, e.jogs[j].nome, 'ativa', o.n, descAlvos(e, alvos)); const kA = j + ':' + o.n, A = e.turno.atvs ||= {}; A[kA] = (A[kA] || 0) + 1;
    M.evento(e, { ev: 'ativa', id: o.id, ...(o.ts !== tsA || o.zona !== 'campo' ? { snap: snapA } : {}), j, hab: id, manaGasta: mana ? Math.max(0, M.manaDoCusto(pl.improv ? pl.custo : mana, x) - Math.floor((pl.vida || 0) / 2)) : 0, comX: !!(mana && mana.x) || a.lealdade === '-X', leal: a.lealdade !== undefined, kwAtv: M.kwDaAtivada(a) });   // 602.2 · comX: Lucea Kane · hab: a habilidade na pilha; manaGasta: Dynaheir
    M.agiu(e, j);
  },

  manaEsc(e: Estado, P: Proc, ask: Responder) {   // CR 605.3a: paga o custo (com escolha) e a mana vai direto à reserva
    const j = P.j, o = e.objs[P.id], a = M.atvDe(e, o)[P.k], c = a.custo;
    if (!M.podeManaEsc(e, j, o, P.k)) throw new Error('mana ilegal: ' + o.n);
    const tir = quantosTirar(e, j, o, c.tirarMarcador, ask);        // "remove any number of charge counters" (Mana Battery)
    const pac0 = M.pacoteDoX(e, j, o, a, tir, P.escolha || 0, ask);   // antes de pagar: o custo pode mudar o que ela produz (manaesc.ts)
    const fis = escolherCustoFisico(e, j, c, o.id, null, ask); e.proc = null;
    const J = e.jogs[P.jog ?? j], sac = fis.sac.map(id => e.objs[id].n), org = M.tiposOrigem(e, o);   // jog: "a player of your choice adds" (Victory Chimes)
    if (c.mana) J.reserva = M.pagarDaReserva(J.reserva, c.mana).resto;
    const pago = M.pagoLki(e, fis), pac = M.pacotesDoPago(e, o, a, tir, pago, pac0);   // a qtd pode ler o que o custo paga (Food Chain)
    pagarFisico(e, j, o, tir ? { ...c, tirarMarcador: { ...c.tirarMarcador, qtd: tir } } : c, fis);
    if (a.limite === 'umaPorTurno' || a.limite === 'umaSo') (o.usos = o.usos || {})[P.k] = e.turno.n;
    const res = restritaEsc(e, o, a, pago, pac);                    // CR 106.6: a parte restrita fica marcada
    M.anotaOrigem(e, P.jog ?? j, org, pac); for (const cor in pac) J.reserva[cor] += pac[cor] - (res ? res.m[cor] : 0);
    if (res) (J.restrita || (J.restrita = [])).push(res); M.marcaAoGastar(e, j, o, a, pac);
    for (const f of a.fx || []) if (ehExtraEsc(f)) M.executar(e, f, { voce: j, este: o.id, alvos: [], ilegal: {}, lki: { alvos: [] } }, ask);   // Peat Bog: sem marcador, sacrifica
    M.log(e, J.nome, 'mana de', o.n, M.fmtMana(pac), res ? '(só para ' + M.fmtFiltroSo(res.f) + ')' : '', sac.length ? '(sacrifica ' + sac.join(', ') + ')' : c.tirarMarcador ? `(tira ${tir || (c.tirarMarcador.qtd ?? 1)} ${c.tirarMarcador.tipo})` : c.exilarEste ? '(exila da mão)' : '');
    M.agiu(e, j);
  },

  // CR 608.2: resolve o objeto do topo
  resolver(e: Estado, P: Proc, ask: Responder) {
    const o = e.objs[P.id], pil = P.pil = o.pil || P.pil, j = pil.ctrl;   // 608.2: saiu da pilha no meio (a cópia se exila) e termina
    const d = o.hab ? { fx: o.hab.fx, alvos: o.hab.alvos } : M.unirD(M.dadoDe(e, o), pil.opc), op = !o.hab && pil.opc;   // emendar (unir.ts)
    const fx0 = M.unirFx(fxEfetivo(d, d.fx || [], pil.modos), op), fx = op && op.sobrecarga ? M.fxSobrecarga(d, fx0) || fx0 : fx0;   // 702.96b
    if (!P.checou) {
      P.checou = true;
      if (!M.gatilhoAindaVale(e, o)) { e.proc = null; M.log(e, o.n, 'não resolve: condição do gatilho falhou (603.4)'); tirarDaPilha(e, o); return; }
      // CR 608.2b: alvos que ficaram ilegais; se TODOS ficaram, não resolve
      const ctx0 = { voce: j, este: o.hab ? o.hab.fonte : o.id, x: pil.x, ev: pil.ev || null, lki: pil.lki };   // ev: "creature they control" (Persistent Constrictor); lki: Tinder Wall
      P.ilegal = {};
      let tem = 0, legais = 0;
      (pil.alvos || []).forEach((lista: Esc[], i: number) => (lista || []).forEach((esc: Esc, k: number) => {
        tem++;
        if (M.alvoLegal(e, d.alvos[i], esc, ctx0)) legais++; else P.ilegal[i + ':' + k] = true;
      }));
      legais -= M.ilegaisEntreAlvos(e, d.alvos || [], pil.alvos || [], P.ilegal);   // doJogadorDe / juntoDe (Goblin Welder)
      // CR 608.2h: o que se sabe dos alvos agora (o efeito pode tirá-los do campo no meio)
      pil.lki = pil.lki || {}; pil.lki.alvos = pil.mem?.lkiAlvos;   // o atrasado herda o LKI de quem o criou (Mana Drain)
      pil.lki.alvos ||= (pil.alvos || []).map((l: Esc[]) => (l || []).map((esc: Esc) => esc.o !== undefined && e.objs[esc.o] ? lkiDe(e, e.objs[esc.o]) : null));
      if (tem && !legais && !o.hab?.resolveSemAlvo) { e.proc = null; M.log(e, o.n, 'não resolve: alvos ilegais'); tirarDaPilha(e, o); return; }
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
      P.talvez = true; ctx.talvezGat = true; if (o.hab.seFez && M.jaFezNoTurno(e, o.hab)) { e.proc = null; tirarDaPilha(e, o); return; }
      ask.etapa();   // "you may X. If you do, Y" (Sanctum of Calm Waters): o se.pagou lê o sim do gatilho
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
  if (o.flash && !o.hab) { delete o.flash; o.pil = null; M.mover(e, o.id, 'exilio'); M.log(e, o.n, 'vai para o exílio (recapitular/harmonizar)'); return; }   // 702.34a (resolvida ou anulada)
  if (!o.hab && M.desviarDaPilha(e, o, resolveu)) return;   // exílio (Kess, exPerm) ou grimório (Memory Lapse, anulaGrim): estado/substzona.ts
  if (o.hab) { const k = e.pilha.indexOf(o.id); if (k >= 0) e.pilha.splice(k, 1); delete e.objs[o.id]; return; }
  if (resolveu && M.ehPermanente(e, o)) {
    const plano = M.decidirEntrada(e, o.id, o.pil.ctrl, (o.pil.opc && o.pil.opc.converter) || (o.face === 0 && M.formaDe(e, o) === 'duplaFace') ? { face: 0 } : {}, ask);   // convertida (702.162b) ou perturbada (702.146b) entra transformada
    const conj = o.pil.opc, me = o.pil.marcEntra || null, x = o.pil.x || 0, fuga = o.pil.fuga, deZ = o.pil.de, c0 = o.pil.conc, susp = o.pil.susp;
    const baixo = o.faceBaixo ? o.viradaComo || 'metamorfose' : null;   // 708.4: a mágica virada entra virada
    const conc = c0 && M.alvoLegal(e, ALVO_CONC, c0, { voce: o.pil.ctrl, este: o.id }) ? c0 : null;   // 702.103e: alvo ilegal → resolve como criatura
    if (c0 && !conc) M.log(e, o.n, 'alvo da concessão ilegal: entra como criatura (702.103e)');
    const encJ = o.pil.encJog, kwE = o.pil.kwEntra, kwT = o.pil.kwTurno, subE = o.pil.subEntra;   // kwEntra: Hall of the Bandit Lord; kwTurno: kwConj
    if (encJ !== undefined && !M.vivos(e).includes(encJ)) { o.pil = null; M.mover(e, o.id, 'cemiterio'); M.log(e, o.n, 'alvo ilegal: não resolve (608.2b)'); return; }   // o jogador saiu do jogo
    const anexo = M.auraAoResolver(e, o); if (anexo === false) return;   // Aura: entra presa ao alvo (608.3a) ou não resolve (608.3b)
    o.pil = null;
    const ent = M.aplicarEntrada(e, { ...plano, ...(me ? { marc: Object.fromEntries([...new Set([...Object.keys(me), ...Object.keys(plano.marc || {})])].map(t => [t, (me[t] || 0) + ((plano.marc || {})[t] || 0)])) } : {}), conj, x, conjDe: deZ || 'mao', conjurada: true, conc, anexo, baixo });   // conjurada já na entrada: o "if you cast it" do gatilho de entrar é lido aí (603.4)
    if (ent && encJ !== undefined) { ent.encJog = encJ; M.log(e, ent.n, 'encanta', e.jogs[encJ].nome); }   // 303.4a
    if (ent && subE) { (ent.anim || (ent.anim = [])).push({ ts: ent.ts, sub: subE, fim: null, tE: ++e.ts }); e.vCamada = (e.vCamada || 0) + 1; } if (ent && kwE) { (ent.anim || (ent.anim = [])).push({ ts: ent.ts, kw: kwE, fim: null, tE: ++e.ts }); e.vCamada = (e.vCamada || 0) + 1; } if (ent && kwT) { (ent.anim || (ent.anim = [])).push({ ts: ent.ts, kw: kwT, fim: 'turno', tE: ++e.ts }); e.vCamada = (e.vCamada || 0) + 1; } if (ent) { ent.conjurada = true; ent.conjDe = deZ || 'mao'; ent.xConj = x; }   // xConj: o X da mágica para o gatilho de entrada (CR 107.3m);     // conjDe: de que zona ("if you cast it from your hand", Cyclone Summoner); filtro conjurada: The One Ring, Tiamat, Zacama ("when you cast it" / "if you cast it")
    if (conj && conj.iminente && ent) { const k = iminenteDe(M.dadoBase(e, ent)); if (k) M.porMarcadores(e, ent, 'time', k.n); }   // 702.176a: entra com N marcadores de tempo
    if (conj && (conj.blitz || conj.pressaSac) && ent) M.entrouBlitz(e, ent, !conj.blitz);   // 702.152a (pilha/blitz.ts); pressaSac: sem o compra (Nalfeshnee)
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
  const cifra = resolveu && M.temKw(e, o, 'cifrar') ? escolheCifra(e, o, ctrl, ask!) : null, rebote = resolveu && deZona === 'mao' && M.temKw(e, o, 'rebote');   // antes do pil sair (o dado pela pilha: kw-dadas.ts)
  o.pil = null;
  if (rebote) {                 // 702.88a rebote: exila ao resolver; na sua próxima manutenção, pode conjurá-la de graça
    M.mover(e, o.id, 'exilio'); M.log(e, o.n, 'vai para o exílio (rebote)');
    (e.atras || (e.atras = [])).push({ g: GAT_REBOTE, ctrl, fonte: o.id, n: o.n, t: e.turno.n, lki: null, mem: { movidos: [{ id: o.id, ts: e.objs[o.id].ts }] } });
    return;
  }
  if (M.exilaParadigma(e, o, ctrl, !!resolveu) || M.exilaAoResolver(e, o, ctrl, !!resolveu, ask)) return;   // 702.192a (fx/paradigma.ts); Forger's Foundry
  if (cifra) { cifrar(e, o, cifra); return; } if (M.voltaRecompra(e, o, resolveu && recompra)) return;   // 702.99a; recompra 702.27a (fx/extra.ts)
  if (resolveu && o.face === 0 && M.destinoDaFace(e, o, ctrl)) return;          // Aventura → exílio (716.3d); presságio → grimório (pilha/conjurar.ts)
  M.mover(e, o.id, 'cemiterio');
}
M.tirarDaPilha = tirarDaPilha;
M.resolverTopo = (e: Estado) => {
  const id = e.pilha[e.pilha.length - 1];
  M.iniciarProc(e, { tp: 'resolver', id });
};
M.conjurar = (e: Estado, j: number, id: number, face?: number, baixo?: boolean, semVida?: boolean, normal?: boolean, altCaro?: boolean) => M.iniciarProc(e, baixo ? { tp: 'conjurar', j, id, baixo } : { tp: 'conjurar', j, id, ...(face === undefined ? {} : { face }), ...(semVida ? { semVida: true } : {}), ...(normal ? { normal: true } : {}), ...(altCaro ? { altCaro: true } : {}) });
// face de terreno de uma carta modal cuja frente não é terreno (Bala Ged Recovery → Bala Ged Sanctuary); 712.9
M.faceTerreno = (e: Estado, o: Obj) => M.formaDe(e, o) === 'modal' && ((M.carta(o.n).faces[0] || {}).tipos || []).includes('Land');
M.ativar = (e: Estado, j: number, id: number, k: number) => M.iniciarProc(e, { tp: 'ativar', j, id, k });

// anular (CR 701.6): a mágica sai da pilha para o cemitério do dono; habilidade some
// CR 101.2 / 701.6: "não pode ser anulada" — a própria mágica (quem.este, Dovin's Veto) ou as que um permanente protege
// (Rhythm of the Wild, Root Sliver, Chimil). Só mágica (habilidade na pilha não é "spell"). O "não pode" vence o "anule".
function naoAnulavel(e: Estado, o: Obj) {
  if (o.hab) return null; if (o.pil && o.pil.semAnular) return { n: o.pil.semAnular, id: -1 };   // paga com a mana da Cavern of Souls (mana-plano.ts)
  const fontes = [o, ...M.indiceCampo(e).sb.map((i: number) => e.objs[i])];
  for (const F of fontes) for (const sb of M.dadoDe(e, F).subst || []) {
    if (sb.ev !== 'anulada' || !M.substOk(sb) || !M.anulaPorOk(e, sb, F.ctrl)) continue;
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
  const mag = !o.hab; o.pil = null; tirarDaPilha(e, o, false); if (mag && e.agente !== undefined) M.evento(e, { ev: 'anula', id, j: e.agente }); return true;
};

function lkiDe(e: Estado, o: Obj) {
  return { id: o.id, ts: o.ts, n: o.n, ctrl: o.ctrl, dono: o.dono, poder: M.poder(e, o), resist: M.resistencia(e, o), vm: M.dadoDe(e, o).vm || 0, marc: { ...o.marc }, transf: o.transf || 0, face: o.face ?? null, ...(o.zona === 'pilha' && o.pil && o.pil.manaGasta !== undefined ? { manaGasta: o.pil.manaGasta } : {}), ...(o.zona === 'pilha' && o.coresPagas ? { coresPagas: o.coresPagas, manaPorTipo: o.manaPorTipo } : {}),
    ...(o.zona === 'campo' ? { tipos: M.dadoDe(e, o).tipos || [], anexos: M.anexosDe(e, o).map((x: Obj) => ({ id: x.id, ts: x.ts })) } : {}), ...(o.zona === 'campo' && o.anexo ? { anexo: { ...o.anexo } } : {}), ...(o.encJog !== undefined ? { encJog: o.encJog } : {}), ...(o.trouxe ? { trouxe: o.trouxe } : {}), ...(o.ficha ? { ficha: o.ficha } : {}), ...(o.clone ? { clone: o.clone } : {}) };   // encJog: o jogador que a Aura encantava (303.4a)   // os presos a ela ("attached to [it]" depois que saiu)
}
M.lkiDe = lkiDe;
function descAlvos(e: Estado, alvos: Esc[][]) {
  const t = (alvos || []).flat().filter(Boolean).map((a: Esc) => a.jog !== undefined ? e.jogs[a.jog].nome : (e.objs[a.o!] || {}).n);
  return t.length ? '→ ' + t.join(', ') : '';
}
M.descAlvos = descAlvos;
