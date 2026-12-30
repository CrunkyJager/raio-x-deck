// src/motor/pilha/conjurar.ts — parte de pilha.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Ativada, type Ctx, type Custo, type Dado, type Efeito, type Estado, type Estatica, type Obj, type PalavraChave, type Proc } from '../nucleo';
import { alvosUsados } from './alvos';
import { custoFisicoOk, manaMax, plano, vidaPhy } from './custos'; import { aguaMax } from './dobrar-agua';
import { minAlvo } from './escolher';
import { ALVO_CONC, alvoAtivo, custoOpc, estAltManaOk, fisAlt, opcoesConj } from './opcoes';
import { altsAd, gastar, pagarMana } from './pagar';
import { flashDe, fugaDe, perturbarDe, permissoes, porFlash, porFuga, porPerturbar } from './permissoes';
const kwsDe = (e: Estado, o: Obj): PalavraChave[] => M.dadoDe(e, o).kw || [];   // as palavras-chave impressas do dado atual
type Teste = (e: Estado, j: number, o: Obj, face?: number) => boolean;

// o alternativo dado pelas permanentes de j que vale para o (com o F e a estática, para marcar o limite)
const altVida = (e: Estado, o: Obj, s: any) =>
  !s.pagar || s.pagar.vida === undefined ? 0 : Number.isInteger(s.pagar.vida) ? s.pagar.vida : M.dadoDe(e, o).vm || 0;
const altDados = (e: Estado, j: number, o: Obj, semVida = false) => {
  const r: any[] = [];
  for (const id of e.campo) {
    const F = e.objs[id]; if (F.ctrl !== j || F.id === o.id) continue;
    for (const s of M.dadoDe(e, F).est || []) {
      if (s.modo !== 'custoAlternativo' || s.afeta === 'este' || !M.estAltOk(s)) continue;
      const cx = { voce: j, este: F.id }; try { if (!M.bate(e, o, s.afeta, cx) || (s.se && !M.condicao(e, s.se, cx))) continue; } catch (_) { continue; }
      if (s.limite && F.altUso && F.altUso.t === e.turno.n && F.altUso.ts === F.ts) continue;
      const vida = altVida(e, o, s); if (vida && (semVida || e.jogs[j].vida < vida)) continue;   // 119.4: só paga quem tem essa vida
      r.push({ custo: s.gratis ? {} : s.pagar.mana || {}, vida, F, s });
    }
  }
  // emblema / efeito temporário seu (114.4): "You may cast spells from your hand without paying their mana costs" (Tamiyo −7)
  for (const t of (e.efTemp || []).filter(x => x.ctrl === j)) {
    for (const s of t.est || []) {
      if (s.modo !== 'custoAlternativo' || !(s.gratis || s.pagar) || s.limite || !M.estAltOk(s) || typeof s.afeta !== 'object') continue;
      try { if (!M.bate(e, o, s.afeta, { voce: j, este: -1 }) || (s.se && !M.condicao(e, s.se, { voce: j, este: -1 }))) continue; } catch (_) { continue; }
      const vida = s.gratis ? 0 : altVida(e, o, s); if (vida && (semVida || e.jogs[j].vida < vida)) continue;   // Gwenom: vida pela VM
      r.push({ custo: {}, vida, F: null, s });
    } }
  return r;
};
// "Dinosaur spells you cast have prowl {2}{R}" (Hunting Velociraptor): est darRondar {afeta: filtro da mágica, custo} de permanente sua
const rondarDado = (e: Estado, j: number, o: Obj) => {
  for (const id of e.campo) { const F = e.objs[id]; if (F.ctrl !== j) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'darRondar' && s.custo && s.afeta && typeof s.afeta === 'object' && M.bate(e, o, { ...s.afeta, zona: o.zona }, { voce: j, este: F.id })) return { k: 'rondar', custo: s.custo }; }
  return null;
};
const altDe = (e: Estado, j: number, o: Obj, semVida = false, normal = false, caro = false) => altInfo(e, j, o, semVida, normal, caro)?.custo;
const altInfo = (e: Estado, j: number, o: Obj, semVida = false, normal = false, caro = false) => {
  if (normal || caro) return normal ? undefined : M.altCaroDe(altDados(e, j, o, semVida));   // 118.9: escolheu o normal / o de permanente (alt-caro.ts)
  let melhor: any = null, info: any = null;
  for (const s of M.dadoDe(e, o).est || []) {
    if (s.afeta !== 'este' || !estAltManaOk(s) || !(s.gratis || s.pagar.mana)) continue;
    if (s.se) { let ok = false; try { ok = M.condicao(e, s.se, { voce: j, este: o.id }); } catch (_) { ok = false; } if (!ok) continue; }
    const c = s.gratis ? {} : s.pagar.mana;
    if (!melhor || M.vmDe(c) < M.vmDe(melhor)) melhor = c;
  }
  for (const a of altDados(e, j, o, semVida)) if (!melhor || M.vmDe(a.custo) < M.vmDe(melhor) || (M.vmDe(a.custo) === M.vmDe(melhor) && info && a.vida < info.vida)) { melhor = a.custo; info = a; }
  // rondar (702.76a): alternativo se neste turno uma fonte com um tipo desta causou dano de combate a jogador; ou dado (est darRondar: Velociraptor)
  // T23: só procura o rondar (a da carta ou a dada) quando houve dano de combate de um tipo desta neste turno
  const D = e.jogs[j].danoCombT, ro = D && D.t === e.turno.n && (M.dadoDe(e, o).sub || []).some((s: string) => D.sub.includes(s)) ? kwsDe(e, o).find(x => x.k === 'rondar' && x.custo) || (() => {
    for (const id of e.campo) { const F = e.objs[id]; if (F.ctrl !== j) continue; for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'darRondar' && s.custo && M.bate(e, o, { ...(s.afeta || {}), zona: o.zona }, { voce: j, este: F.id })) return { k: 'rondar', custo: s.custo }; }
    return null;
  })() : null;
  if (ro && (!melhor || M.vmDe(ro.custo) < M.vmDe(melhor))) { melhor = ro.custo; info = null; }
  { const fr = M.corridaLivre(e, j, o); if (fr && (!melhor || M.vmDe(fr) < M.vmDe(melhor))) { melhor = fr; info = null; } }   // freerunning (702.173a)
  if (!melhor) return undefined;
  if (info && info.custo !== melhor) info = null;
  return M.vmDe(melhor) < M.vmDe(M.dadoDe(e, o).custo || {}) ? { custo: melhor, ...(info ? { F: info.F, s: info.s, vida: info.vida } : {}) } : undefined;
};
M.altDe = (e: Estado, j: number, o: Obj) => altDe(e, j, o);
// o custo alternativo que o custoBase usa (o mesmo encadeamento): para pagar a vida e marcar o limite na conjuração
export const altUsado = (e: Estado, j: number, o: Obj, opts: any) => !opts.gratis && permVida(e, j, o) ? (p => ({ custo: {}, vida: M.dadoDe(e, o).vm || 0, F: e.objs[p.ctx.este], s: p.s }))(permVida(e, j, o)!) : opts.loucura || opts.milagre || (porFlash(e, j, o) && !opts.gratis) || (porFuga(e, j, o) && !opts.gratis) || (porPrevisao(e, j, o) && !opts.gratis) || porTrama(e, j, o) || opts.gratis || (M.permJogar(e, j, o) || {}).custo || (M.permJogar(e, j, o) || permDe(e, j, o)?.s || {}).gratis ? undefined : altInfo(e, j, o, !!opts.semVida, !!opts.normal, !!opts.altCaro);
// "you may spend mana as though it were mana of any color to cast that spell" (Grenzo, Havoc Raiser; 609.4b): a permissão
// do op jogar com qualquerCor faz cada símbolo colorido/híbrido virar genérico ({C} e phyrexiano ficam)
export const custoBase = (e: Estado, j: number, o: Obj, opts: any): Custo => { const c = custoBase0(e, j, o, opts), m = (M.permJogar(e, j, o) || {}).custoMais;
  return m ? M.somaCusto(c || M.dadoDe(e, o).custo || {}, m) : c; };   // aumento (601.2f, Invasion of Gobakhan): por cima do que pagaria
const custoBase0 = (e: Estado, j: number, o: Obj, opts: any) => { const c0 = custoBase1(e, j, o, opts), p = M.permJogar(e, j, o);
  if (opts.custo && !opts.gratis) return opts.custo;   // jogar agora com custoJogar (Blue Mage's Cane: a cópia por {3}, 118.9)
  if (p && p.custo && !opts.gratis) return p.custo;
  if (!opts.qualquerCor && !(p ? p.qualquerCor : permDe(e, j, o)?.s.qualquerCor)) return c0;   // Tinybones
  const c = c0 || M.dadoDe(e, o).custo; if (!c || !c.p || !c.p.length) return c0;   // sem alternativo: o custo de mana da carta
  const fica = c.p.filter((x: string) => !/^[WUBRG](\/[WUBRG])?$/.test(x)); return { ...c, g: (c.g || 0) + c.p.length - fica.length, p: fica }; };
const custoBase1 = (e: Estado, j: number, o: Obj, opts: any) => !opts.gratis && permVida(e, j, o) ? {} : !opts.gratis && porPerturbar(e, j, o, o.face) ? perturbarDe(M.carta(o.n))!.custo : opts.loucura ? custoLoucura(e, o) : opts.milagre ? M.milagreDe(e, o) : porFlash(e, j, o) && !opts.gratis ? flashDe(e, o) : porFuga(e, j, o) && !opts.gratis ? (fugaDe(e, j, o) as any).mana : porPrevisao(e, j, o) && !opts.gratis ? M.previsaoDe(e, o) : porTrama(e, j, o) ? {} : opts.gratis || (M.permJogar(e, j, o) || permDe(e, j, o)?.s || {}).gratis ? {} : altDe(e, j, o, !!opts.semVida, !!opts.normal, !!opts.altCaro);
// a permissão (est podeJogar) que deixa jogar o daqui; limite 1 = "once during each of your turns" (Kess): a fonte guarda o turno do uso
export const permDe = (e: Estado, j: number, o: Obj, terreno = false) => o.zona === 'cemiterio' || (o.zona === 'grimorio' && o.dono === j) || (o.zona === 'exilio' && !o.ficha) ? permissoes(e, j).find(({ s, ctx }: { s: Estatica; ctx: Ctx }) => {   // do exílio e do cemitério: de qualquer dono, o filtro afeta.dono decide (Valgavoth; "from any graveyard", Urabrask)
  if (s.de !== o.zona || (terreno && s.soConjurar)) return false;   // soConjurar: "you may cast" não joga terreno (305.9)
  if (s.limite) { const F = e.objs[ctx.este]; if (F && F.pjUso && F.pjUso.t === e.turno.n && F.pjUso.ts === F.ts) return false; }
  if (Number.isInteger(s.exilar) && e.jogs[j].zonas.cemiterio.filter(id => id !== o.id).length < s.exilar) return false;   // o custo a mais de exilar N outras
  try { return M.bate(e, o, s.afeta, ctx) && M.condicao(e, s.se, ctx); } catch (_) { return false; }
}) : undefined;
M.podeJogarDe = (e: Estado, j: number, o: Obj, terreno = false) => (p => !!p && !(terreno && p.soConjurar))(M.permJogar(e, j, o)) || !!permDe(e, j, o, terreno);
// "If you cast a spell this way, pay life equal to its mana value rather than pay its mana cost" (Valgavoth; 118.9, 119.4):
// a permissão do exílio com pagarVida troca o custo de mana por vida = valor de mana (só quando não há outra permissão por cima)
export const permVida = (e: Estado, j: number, o: Obj) => { const q = M.permJogar(e, j, o);   // q: permissão do op jogar com pagarVida (Nashi)
  if (q || o.zona !== 'exilio') return q?.pagarVida ? { s: q, ctx: { este: o.id } } : null; const p = permDe(e, j, o); return p && p.s.pagarVida ? p : null; };
// ---------- o que pode ser conjurado ----------
// Faces que dá para anunciar (a escolha vem antes de ir para a pilha: 709.3, 712.8b, 716.3, 702.102a):
// modal, as duas; aventura, a criatura ou a Aventura (do exílio da aventura, só a criatura: 716.3d);
// split, uma metade ou as duas fundidas (fusão só da mão, 702.102a); dupla face que transforma, só a frente (712.8).
const temFusao = (c: Dado | null) => (c!.kw || []).some((k: PalavraChave) => k.k === 'fusao');
// aftermath (702.127): a metade de baixo (faces[0] com kw aftermath) só se conjura do cemitério e depois vai para o exílio
export const temAftermath = (c: Dado | null) => !!c && c.forma === 'split' && !!c.faces && (c.faces[0].kw || []).some((k: PalavraChave) => k.k === 'aftermath');
export const porAftermath: Teste = (e, j, o, face) => face === 0 && o.zona === 'cemiterio' && o.dono === j && !o.ficha && temAftermath(M.carta(o.n));
M.facesParaConjurar = (e: Estado, j: number, o: Obj) => {
  if (o.copiaPrep) return [0];                                      // a cópia preparada é só a mágica
  const c = o.ficha ? null : M.carta(o.n);
  switch (c && c.faces && c.forma) {
    case 'modal': case 'presagio': return [undefined, 0];   // presságio (Omen): a criatura ou a mágica, como a modal
    case 'aventura': return o.zona === 'exilio' ? [undefined] : [undefined, 0];
    case 'split': return temAftermath(c) ? (o.zona === 'cemiterio' ? ['esq', 0] : ['esq']) : o.zona === 'mao' && temFusao(c) ? ['esq', 0, 'fundida'] : ['esq', 0];
    default: return c && c.forma === 'duplaFace' && o.zona === 'cemiterio' && perturbarDe(c) ? [0] : [undefined];   // perturbar: transformada (702.146a)
  }
};
// carta exilada pela própria aventura: o dono pode conjurá-la enquanto ela ficar lá (716.3d)
// a face mágica resolvida: a Aventura vai ao exílio e quem conjurou pode conjurar a criatura de lá (716.3d);
// o presságio (Omen) é embaralhado no grimório do dono ("Then shuffle this card into its owner's library"); anulada, cemitério
M.destinoDaFace = (e: Estado, o: Obj, ctrl: number) => { const f = M.formaDe(e, o);
  if (f === 'aventura') { M.mover(e, o.id, 'exilio'); o.aventura = ctrl; return true; }
  if (f === 'presagio') { M.mover(e, o.id, 'grimorio'); M.embaralhar(e, M.listaDe(e, o)); M.log(e, o.n, 'é embaralhada no grimório (presságio)'); return true; }
  return false; };
export const daAventura = (e: Estado, j: number, o: Obj) => o.zona === 'exilio' && o.aventura === j;
// prever (702.143): no seu turno, pague {2} e exile da mão (ação especial, 116.2h); num turno seguinte, conjure do exílio pelo custo de prever
M.previsaoDe = (e: Estado, o: Obj) => { const k = kwsDe(e, o).find(x => x.k === 'prever' && x.custo); return k ? k.custo : null; };
export const porPrevisao: Teste = (e, j, o) => o.zona === 'exilio' && o.previsto != null && o.previsto < e.turno.n && o.dono === j && !!M.previsaoDe(e, o);
M.podePrever = (e: Estado, j: number, o: Obj) =>
  o.zona === 'mao' && o.dono === j && e.turno.ativo === j && !!M.previsaoDe(e, o) && !!plano(e, j, { g: 2 }, 0, null, o);
M.prever = (e: Estado, j: number, id: number) => {
  const o = e.objs[id], pl = M.podePrever(e, j, o) && plano(e, j, { g: 2 }, 0, null, o); if (!pl) return;
  pagarMana(e, j, pl, { g: 2 }, 0);
  M.mover(e, id, 'exilio'); o.previsto = e.turno.n; o.faceBaixo = true; o.olham = [j];   // 702.143a: virada para baixo; o dono pode olhar
  M.log(e, e.jogs[j].nome, 'prevê uma carta (exila virada)'); M.agiu(e, j);
};
// Aura mira ao conjurar o que vai encantar (303.4a): jogador (Curse) ou objeto (estado/auras.ts); sem alvo, não conjura
export const auraNaoConjura = (e: Estado, j: number, o: Obj, d: Dado) => ((d.sub || []).includes('Aura') || M.temKw(e, o, 'encantar'))
  && (M.encantarJog(d) ? !jogsEncantaveis(e, j, d).length : M.auraSemAlvo(e, j, o, d));
// tramar (plot, 702.170): ação especial (116.2k) na sua principal e pilha vazia: pague o custo e exile da mão face para cima;
// num turno seguinte, conjure de graça, só como feitiço (702.170d). "It becomes plotted" (efeito, sem a palavra-chave): M.ficaTramada (estado/lembrancas.ts)
export const porTrama: Teste = (e, j, o) => o.zona === 'exilio' && o.tramado != null && o.tramado < e.turno.n && o.dono === j && !M.temTipo(e, o, 'Land');
// suspender (702.62): ação especial (116.2f) quando você poderia começar a conjurar a carta da mão (velocidade dela, 702.62a):
// pague o custo de suspender e exile-a com N marcadores de tempo. Ela fica "suspensa" (702.62b) enquanto estiver no exílio
// com marcador de tempo; os dois gatilhos (tirar na manutenção, conjurar ao tirar o último) estão em M.suspensoEvento.
M.suspenderDe = (e: Estado, o: Obj) => kwsDe(e, o).find(x => x.k === 'suspender' && x.custo && Number.isInteger(x.n) && x.n > 0) || M.suspGanho(o);
M.podeSuspender = (e: Estado, j: number, o: Obj) => {
  const k = o.zona === 'mao' && o.dono === j && M.suspenderDe(e, o); if (!k || M.naoConjura(e, j, o)) return false;
  const inst = M.temTipo(e, o, 'Instant') || M.temKw(e, o, 'lampejo') || M.lampejoDado(e, j, o);
  return (inst || M.velFeitico(e, j)) && !!plano(e, j, k.custo, 0, null, o);
};
M.suspender = (e: Estado, j: number, id: number) => {
  const o = e.objs[id], k = M.podeSuspender(e, j, o) && M.suspenderDe(e, o), pl = k && plano(e, j, k.custo, 0, null, o); if (!pl) return;
  pagarMana(e, j, pl, k.custo, 0);
  M.mover(e, id, 'exilio'); o.marc.time = k.n; o.suspensa = true;   // porta-ok: suspender é ação especial, não efeito (702.62a)
  M.log(e, e.jogs[j].nome, 'suspende', o.n, `(${k.n} marcadores de tempo)`); M.agiu(e, j);
};
// destrancar (116.2m, 709.5e): ação especial de quem controla a Room, com prioridade, pilha vazia, na fase principal do
// próprio turno: paga o custo de mana da porta trancada e ela fica destrancada (gatilho "when you unlock this door", 709.5h)
M.custoPorta = (o: Obj, k: string, e?: Estado) => { const c = M.carta(o.n), b = (k === 'e' ? c.custo : c.faces[0].custo) || {};
  return e ? M.custoAcao(e, o.ctrl, o, 'destrancar', b) : b; };   // menos a redução (Inquisitive Glimmer)
M.podeDestrancar = (e: Estado, j: number, o: Obj, k: string) => !!o && o.zona === 'campo' && o.ctrl === j && !!o.portas && !o.portas[k] && M.velFeitico(e, j) && !!plano(e, j, M.custoPorta(o, k, e), 0, null, o);
M.destrancar = (e: Estado, j: number, id: number, k: string) => {
  const o = e.objs[id]; if (!M.podeDestrancar(e, j, o, k)) return;
  const custo = M.custoPorta(o, k, e), pl = plano(e, j, custo, 0, null, o); if (!pl) return;
  pagarMana(e, j, pl, custo, 0); M.porPorta(e, o, k, true);
  M.agiu(e, j);
};
// ---- virada para baixo no campo (CR 708) ----
// metamorfose (702.37) e disfarce (702.168): pode conjurar a carta da mão virada para baixo como criatura 2/2 sem nada
// (708.2a), pagando {3} em vez do custo de mana (702.37c, 702.168a; impostos e aumentos valem, 601.2f). Na pilha e no
// campo a carta é o dado de M.dadoVirada; quem controla pode olhar (708.5). Desvirar (116.2b, 702.37e) é ação especial
// a qualquer momento com prioridade: paga o custo de metamorfose/disfarce (ou, manifestada/oculta, o custo de mana da
// carta de criatura, 701.40b/701.58b) e ela fica para cima — mesmo objeto, sem entrar de novo (708.8); dispara
// "when this is turned face up" (ev viradaParaCima).
const kwVirada = (c: Dado) => (c.kw || []).find((k: PalavraChave) => (k.k === 'metamorfose' || k.k === 'disfarce') && k.custo);
M.podeConjurarVirada = (e: Estado, j: number, o: Obj) => {
  if (!o || o.zona !== 'mao' || o.dono !== j || o.ficha) return null;
  const c = M.carta(o.n), k = kwVirada(c); if (!k || c.faces) return null;
  if (M.naoConjura(e, j) || !M.velFeitico(e, j)) return null;
  return plano(e, j, M.custoComImposto(e, o, { g: 3 }), 0, null, o) ? k.k : null;
};
export function conjurarVirada(e: Estado, P: Proc) {
  const j = P.j, o = e.objs[P.id];
  const custo = M.custoComImposto(e, o, { g: 3 }), pl = plano(e, j, custo, 0, null, o);
  e.proc = null;
  if (!pl) { M.log(e, e.jogs[j].nome, 'desiste da criatura virada para baixo (custo não fecha)'); return; }
  const de = o.zona;
  M.mover(e, o.id, 'pilha'); o.ctrl = j; o.face = null; o.faceBaixo = true; o.viradaComo = P.baixo; o.olham = [j];   // 708.4a: virada desde que é posta na pilha · porta-ok: conjurar põe na pilha sob quem conjura (601.2a)
  o.conjDe = de; o.conjPrinc = e.turno.ativo === j && ['principal1', 'principal2'].includes(e.turno.passo);
  o.pil = { x: 0, alvos: [], modos: null, ctrl: j, opc: { baixo: P.baixo }, de }; (o.pil as any).manaDe = M.origemGasta(e, j, pl, custo, 0, o);
  { const J = e.jogs[j]; J.conjT = { t: e.turno.n, n: (J.conjT && J.conjT.t === e.turno.n ? J.conjT.n : 0) + 1 };
    J.conjH = { t: e.turno.n, l: [...(J.conjH && J.conjH.t === e.turno.n ? J.conjH.l : []), { ...o }] }; }
  const antes = e.conjTodas && e.conjTodas.t === e.turno.n ? e.conjTodas.n : 0; e.conjTodas = { t: e.turno.n, n: antes + 1 };
  o.manaGasta = M.manaDoCusto(custo, 0);
  M.evento(e, { ev: 'conjura', id: o.id, j, de, fontes: (pl.passos || []).map((p: { id: number }) => p.id) });   // 601.2i (é uma mágica de criatura 2/2)
  gastar(e, j, pagarMana(e, j, pl, custo, 0, o));
  if (o.pil) o.pil.manaGasta = M.vmDe(pl.custo || custo);
  o.manaGasta ??= M.vmDe(custo);
  e.turno.magias = (e.turno.magias || 0) + 1;
  M.log(e, e.jogs[j].nome, 'conjura uma criatura virada para baixo', '(' + (P.baixo === 'disfarce' ? 'disfarce' : 'metamorfose') + ')');
  M.agiu(e, j);
}
// o custo para desvirar: o da metamorfose/disfarce; manifestada/oculta (701.40b, 701.58b): também o custo de mana se é carta de criatura
M.custoParaCima = (e: Estado, o: Obj) => {
  if (!M.viradaBaixo(o) || o.zona !== 'campo' || o.ficha) return null;
  const c = M.carta(o.n), k = kwVirada(c);
  if (k) return k.custo;
  if ((o.viradaComo === 'manifestar' || o.viradaComo === 'ocultar') && (c.tipos || []).includes('Creature') && c.custo) return c.custo;
  return null;
};
M.podeVirarParaCima = (e: Estado, j: number, o: Obj) => { const c = M.custoParaCima(e, o); return !!c && o.ctrl === j && !!plano(e, j, c, 0, null, o); };
M.virarParaCima = (e: Estado, j: number, id: number) => {
  const o = e.objs[id]; if (!M.podeVirarParaCima(e, j, o)) return;
  const custo = M.custoParaCima(e, o), pl = plano(e, j, custo, 0, null, o); if (!pl) return;
  pagarMana(e, j, pl, custo, 0); M.porParaCima(e, o);
  M.agiu(e, j);
};
// fica para cima (708.8): mesmo objeto (o mesmo ts: efeitos e marcadores continuam), sem entrar de novo; dispara viradaParaCima
M.porParaCima = (e: Estado, o: Obj) => {
  if (!o || !o.faceBaixo) return;
  o.faceBaixo = false; o.viradaComo = null; o.olham = null;
  M.marcarAoDesvirar(e, o);   // "as this is turned face up" (708.8): estado/virada-cima.ts
  e.vCamada = (e.vCamada || 0) + 1; M.idxSujo && M.idxSujo(e);
  M.log(e, e.jogs[o.ctrl].nome, 'desvira', o.n, '(estava virada para baixo)');
  M.evento(e, { ev: 'viradaParaCima', id: o.id, ts: o.ts, j: o.ctrl });
};
// dá (ou tira, 709.5g) a designação de destrancada da porta k; destrancar dispara o gatilho da porta (709.5h)
M.porPorta = (e: Estado, o: Obj, k: string, aberta?: boolean) => {
  if (!o.portas || !!o.portas[k] === aberta) return;
  o.portas = { ...o.portas, [k]: aberta }; o.face = M.facePortas(o.portas);
  e.vCamada = (e.vCamada || 0) + 1; M.idxSujo && M.idxSujo(e);
  const c = M.carta(o.n);
  M.log(e, e.jogs[o.ctrl].nome, aberta ? 'destranca' : 'tranca', k === 'e' ? c.n : c.faces[0].n, '(' + o.n + ')');
  if (aberta) M.evento(e, { ev: 'destranca', id: o.id, ts: o.ts, porta: k, j: o.ctrl });
};
// cópia da mágica de preparo no exílio: só o controlador da criatura preparada (regras do preparar)
export const porPreparo = (e: Estado, j: number, o: Obj) => !!o.copiaPrep && o.zona === 'exilio' && M.prepValida(e, o) && e.objs[o.copiaPrep.id].ctrl === j;
// só a face que vai ficar para cima é avaliada (712.8c, 709.3a, 716.3a): avalia com o.face trocada e devolve
// opts.loucura: a carta exilada pela loucura, conjurada na resolução do gatilho (CR 702.35b), sem olhar a velocidade
// a vida que a conjuração paga no lugar da mana (118.9, 119.4): alternativo de vida dado por permanente (Bolas's Citadel) ou
// a permissão do exílio da Valgavoth; com semVida, o alternativo de vida fica de fora (paga o normal)
M.vidaConj = (e: Estado, j: number, o: Obj, face?: number, opts: any = {}) => {
  const antes = o.face; o.face = face ?? null;
  try { const a = altUsado(e, j, o, opts); return a && a.vida || 0; } finally { o.face = antes; }
};
// há um alternativo de mana mais barato que o normal (o que a opção 'normal' deixaria de usar)
M.altManaConj = (e: Estado, j: number, o: Obj, face?: number) => {
  const antes = o.face; o.face = face ?? null;
  try { const imp = M.dadoDe(e, o).custo || {}; return M.vmDe(custoBase(e, j, o, {}) || imp) < M.vmDe(custoBase(e, j, o, { normal: true }) || imp); } finally { o.face = antes; }   // sem alternativo: o impresso
};
M.podeConjurar = (e, j, o, face?, opts?) => {
  const antes = o.face; o.face = face ?? null;
  try { return podeConjurarFace(e, j, o, face, opts || {}); } finally { o.face = antes; }
};
// loucura (702.35): da carta ou dada por um permanente do dono (est darLoucura {afeta}: Falkenrath Gorger, custo = o custo de mana dela)
M.loucuraDe = (e: Estado, o: Obj) => {
  const k = kwsDe(e, o).find(x => x.k === 'loucura' && x.custo);
  if (k) return k.custo;
  if (o.zona === 'campo' || !M.dadoDe(e, o).custo) return null;
  for (const id of e.campo) {
    const F = e.objs[id]; if (F.ctrl !== o.dono) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'darLoucura' && M.bate(e, o, { ...(s.afeta || {}), zona: o.zona }, { voce: o.dono, este: F.id })) return M.dadoDe(e, o).custo;
  }
  return null;
};
const custoLoucura = (e: Estado, o: Obj) => M.loucuraDe(e, o);
function podeConjurarFace(e: Estado, j: number, o: Obj, face: number | undefined, opts: any = {}) {
  const louc = !!opts.loucura && o.zona === 'exilio' && o.loucura && !!custoLoucura(e, o);
  const milag = !!opts.milagre && o.zona === 'mao' && !!M.milagreDe(e, o);   // milagre (702.94a): na resolução do gatilho, sem olhar a velocidade
  const agora = !!opts.agora && o.zona !== 'campo' && o.zona !== 'pilha';   // op jogar sem dura: na resolução, de onde estiver
  const d = M.dadoDe(e, o);
  if (o.dono !== j && !agora && !M.permJogar(e, j, o) && !((o.zona === 'exilio' || o.zona === 'cemiterio') && permDe(e, j, o))) return false;
  if (!opts.gratis && !M.vidaPagavel(e, j, (permVida(e, j, o) ? d.vm || 0 : 0) + (M.vidaFlash(e, j, o, {}).vida || 0))) return false;   // 119.4
  if (M.temTipo(e, o, 'Land') || (!d.custo && !porPerturbar(e, j, o, face) && !opts.gratis && !(M.permJogar(e, j, o) || {}).custo)) return false;   // sem custo de mana: só "sem pagar" (suspender 702.62a, cascata)          // terreno não é conjurado (CR 305.9); sem custo = só alternativo (T19)
  if (porTrama(e, j, o) && !M.velFeitico(e, j) && !agora) return false;   // 702.170d: tramada, só como feitiço
  if (!louc && !milag && !agora && !M.velFeitico(e, j) && (!(M.temTipo(e, o, 'Instant') || M.temKw(e, o, 'lampejo') || M.lampejoDado(e, j, o) || M.lampejoMira(e, j, o)) || M.soFeitico(e, j))) return false;   // velocidade (antes das contas caras; T49 p4)
  if (M.naoConjura(e, j, o)) return false;
  if (d.conjurarSo && !M.conjurarSoOk(e, j, d.conjurarSo, o)) return false;   // "cast this spell only during …" (307.5, Illusionist's Gambit)
  if (face === 0 && !o.ficha && temAftermath(M.carta(o.n)) && o.zona !== 'cemiterio') return false;   // 702.127a
  if (!(louc || agora || porAftermath(e, j, o, face) || porPerturbar(e, j, o, face) || porFlash(e, j, o) || porFuga(e, j, o) || o.zona === 'mao' || (o.zona === 'comando' && o.cmd) || M.podeJogarDe(e, j, o) || (daAventura(e, j, o) && face == null) || porPreparo(e, j, o) || porTrama(e, j, o) || porPrevisao(e, j, o))) return false;   // mão, comando, permissão (podeJogar), aventura ou loucura
  if (auraNaoConjura(e, j, o, d)) return false;   // Aura mira ao conjurar: anexar = T18; encantar jogador (303.4a) já
  if (d.fx && !M.fxSuportado(d.fx)) return false;
  if (!M.ehPermanente(e, o) && !(d.fx && d.fx.length)) return false;   // mágica sem efeito lido: não conjura à toa
  if (modalTopo(d) && !M.modosBastam(e, j, d)) return false;   // 601.2b: o mínimo de modos (com repetição: pilha/modos.ts)
  const cAd = M.custoAdDe(e, j, o, d), alts = cAd ? altsAd(e, j, o, cAd) : null;
  if (alts && !alts.length) return false;   // custo adicional (com "ou": basta um pagável)
  const usados = alvosUsados(modalTopo(d) ? [] : d.fx || []);
  if (usados.some(i => !(d.alvos || [])[i] || !M.alvoSuportado(d.alvos[i]))) return false;
  const custo0 = M.descontoAlvo(e, j, o, d, M.descontoAura(e, j, o, d, M.custoComImposto(e, o, custoBase(e, j, o, opts))), null);   // Strong Back; seAlvo
  const cs: Custo[] = M.custosConj(e, j, d, custo0, alts);   // "ou pague {1}" e o custo dos modos mínimos (Spree: pilha/modos.ts)
  return cs.some(c0 => opcoesConj(e, j, d, opts.gratis || opts.loucura || opts.milagre ? undefined : o).some(opc => opcOk(e, j, d, usados, c0, opc, o)));
}
// a combinação de opções fecha? alvos ativos com escolha legal (CR 601.2c) e custo pagável
export function opcOk(e: Estado, j: number, d: Dado, usados: Iterable<number>, custo0: Custo, opc: any, o: Obj) {
  const ctx = { voce: j, este: o.id, opc };   // opc: a restrição de alvo que depende do custo escolhido (Wash Away: seNao conjuradaCom alternativo)
  for (const i of usados) {
    const a = d.alvos[i];
    if (!alvoAtivo(a, opc)) continue;
    if (minAlvo(a) > 0 && !M.temAlvos(e, a, ctx, minAlvo(a))) return false;
  }
  if (opc.alt !== undefined && !custoFisicoOk(e, j, null, fisAlt(d, opc), { daMao: o.id })) return false;
  if (opc.dobra && (o.zona !== 'mao' || altUsado(e, j, o, {}))) return false;   // 702.185a: só da mão, pelo custo de dobra
  if (opc.concessao && !M.temAlvos(e, ALVO_CONC, ctx, 1)) return false;   // 702.103b → 303.4a: Aura mira ao conjurar
  const custo = custoOpc(d, custo0, opc, e, o);
  if (M.vmDe(custo) > manaMax(e, j, null, o) + aguaMax(e, j, custo) + Math.floor(vidaPhy(e, j) / 2)) return false;
  return !!plano(e, j, custo, 0, null, o);
}
export const modalTopo = (d: Dado) => d.fx && d.fx.length === 1 && d.fx[0].op === 'modal';

// ---------- o que pode ser ativado (CR 602.2; lealdade CR 606) ----------
// atv.se = "ative só se …" (602.5b; também na de mana: Mox Opal, Sarevok's Tome). Condição que o motor não lê: não ativa.
M.atvSeOk = (e: Estado, a: Ativada, o: Obj) => { if (!a.se) return true; if (!M.seOk(a.se)) return false; try { return M.condicao(e, a.se, { voce: o.ctrl, este: o.id }); } catch (_) { return false; } };
const saiDoCem = (a: Ativada) => (a.fx || []).some((f: Efeito) => f.op === 'mover' && f.em === 'este' && f.para && f.para !== 'cemiterio');
// vangloriar (Boast, 702.142a): "activate only if this creature attacked this turn and only once each turn"; Birgi (est
// vangloriarDuas do controlador): duas vezes em cada turno dele. Conta por habilidade (cada boast da criatura tem o seu)
// encantar jogador (303.4a): os jogadores que a Aura pode encantar, oponentes primeiro (a IA pega o 1º: Curse no oponente)
export const jogsEncantaveis = (e: Estado, j: number, d: Dado) => { const vivos = M.vivos(e), op = vivos.filter(x => x !== j); return M.encantarJog(d) === 'oponente' ? op : [...op, ...(vivos.includes(j) ? [j] : [])]; };
