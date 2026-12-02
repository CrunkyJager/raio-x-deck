// src/motor/efeitos.ts (T43: migrado de motor2/efeitos.js) — efeitos do formato RX que o núcleo já executa na resolução (CR 608.2c–h) e o teste de suporte.
// O que não está aqui (ou tem campo que o handler não conhece) faz a carta/habilidade NÃO ser oferecida: melhor
// não jogar do que jogar errado em silêncio. Regra de cada handler: perguntar tudo antes de mexer no estado.
import { M, type Ctx, type Dado, type Efeito, type Estado, type Obj, type Perguntar, type Quantidade, type Subst } from './nucleo';

const BASE = new Set(['op', 'em', 'quem', 'qtd', 'se', 'talvez', 'aMenosQue', 'pagando', 'xAte']);
const QUEM_OK = new Set(['encantado', 'cadaOutroOponente', 'voce', 'cadaOponente', 'cadaJogador', 'alvoJogador', 'controlador', 'dono', 'doEvento', 'atacado', 'cadaAtual', 'atacadosPorEste', 'oponente', 'umJogador', 'feridosPorEsteNome']);
// oponente/umJogador: "an opponent" / "choose a player" sem alvo — quem controla escolhe ao resolver (askAtual)
let askAtual: any = null;
// cadaAtual (o jogador da vez) só vale dentro de um repetirCada: fora dele seria um jogador que não existe
export let dentroCada = 0, dentroObj = 0;
export const comCada = fn => { dentroCada++; try { return fn(); } finally { dentroCada--; } };
// dentro de um repetirCada com filtro de objetos (Kalonian Hydra): em/copiaDe 'cadaAtual' = o objeto da vez
export const comObj = fn => { dentroObj++; try { return fn(); } finally { dentroObj--; } };
// contagens: formato único em contagem.ts (M.contaOk / M.contar); nome velho entra traduzido por M.qn
const vidaEv = ev => ev.ev === 'ganhaVida' || ev.ev === 'perdeVida';
const COND_OK = new Set(['eventoMais', 'contra', 'existe', 'controla', 'turno', 'vidaMin', 'vidaMax', 'vidaOponenteMax', 'conta', 'conjuradaCom', 'palavra', 'pagou', 'objBate', 'esteEm', 'temIniciativa', 'monarca', 'haMonarca', 'completouMasmorra', 'maisTerrenosOponente', 'modoEscolhido', 'primeiroCombate', 'fasePrincipal', 'emCombate', 'conjuradaNaPrincipal', 'portadorDoAnel']);

// ---------- suporte (estático, olhando só o dado) ----------
// quem: {alvo: N} = o jogador escolhido no alvo N ("target player discards", Kolaghan's Command)
const quemAlvo = q => !!q && typeof q === 'object' && typeof q.alvo === 'number' && Object.keys(q).length === 1;
// {dado:N}: rola um dado de N lados (CR 706) com o RNG da partida; {ate:N|'X'|'qualquer'} ("up to") só onde o handler aceita
export const dadoOk = q => !!q && typeof q === 'object' && Number.isInteger(q.dado) && q.dado >= 2 && Object.keys(q).length === 1;
export const ateOk = q => !!q && typeof q === 'object' && Object.keys(q).length === 1 && (Number.isInteger(q.ate) || q.ate === 'X' || q.ate === 'qualquer');
// {ate: conta}: "up to that many / up to X onde X é uma contagem" (Scapeshift, Kyoshi Island Plaza) — só onde o handler aceita
export const ateContaOk = q => !!q && typeof q === 'object' && Object.keys(q).length === 1 && !!q.ate && typeof q.ate === 'object' && qtdOk(q.ate);
const ehConj = c => !!c.de && typeof c.de === 'object' && 'f' in c.de;
export const qtdOk = (q0: Quantidade) => { const q = M.qn(q0); return q === undefined || typeof q === 'number' || q === 'X' || dadoOk(q)
  || (!!q && typeof q === 'object' && M.contaOk(q.conta, 'efeito') && Object.keys(q).every(k => ['conta', 'mult', 'soma', 'divCima', 'metade'].includes(k))
    && (q.metade === undefined || (q.metade === true && !(ehConj(q.conta) && q.conta.junta))) && (q.divCima === undefined || (Number.isInteger(q.divCima) && q.divCima > 1))
    && !(q.conta.de === 'cada' && q.conta.o === 'vida' && !(dentroCada > 0)) && !(q.conta.de === 'cada' && q.conta.o === 'marcadores' && !(dentroObj > 0))); };
export const emOk = v => v === undefined || v === 'este' || v === 'descartadaCusto' || (v === 'cadaAtual' && dentroObj > 0) || v === 'equipada' || v === 'doEvento' || v === 'danificado' || v === 'criadas' || v === 'anterior' || (v && typeof v === 'object' && (typeof v.alvo === 'number' || (v.todos && M.filtroOk(v.todos)) || (v.um && M.filtroOk(v.um))));
const seOk = se => !se || (se.nao !== undefined ? !!se.nao && typeof se.nao === 'object' && seOk(se.nao) && seOk((({ nao, ...r }) => r)(se)) : Object.keys(se).every(k => COND_OK.has(k)) && (se.portadorDoAnel === undefined || se.portadorDoAnel === true || se.portadorDoAnel === 'este')
  && M.condValorOk(se) && (!se.objBate || (Object.keys(se.objBate).every(k => ['em', 'f', 'nao'].includes(k)) && se.objBate.em !== undefined && emOk(se.objBate.em) && M.filtroOk(se.objBate.f || {}))) && (!se.existe || M.filtroOk(se.existe.f)) && (!se.controla || M.filtroOk(se.controla.f)) && (!se.conta || (qtdOk(se.conta.q) && ['min', 'max', 'igual'].every(k => se.conta[k] === undefined || typeof se.conta[k] === 'number' || qtdOk(se.conta[k]))))
  && (!se.esteEm || (Array.isArray(se.esteEm) && se.esteEm.length > 0 && se.esteEm.every(z => ['campo', 'cemiterio', 'exilio', 'mao', 'comando', 'grimorio'].includes(z)))));
M.seOk = seOk;
// modos que a carta oferece ao entrar = os valores de se.modoEscolhido nas habilidades dela, na ordem em que aparecem
M.modosDe = (d: Dado) => { const l: string[] = []; const ver = x => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) { x.forEach(ver); return; } for (const [k, v] of Object.entries<any>(x)) { if (k === 'modoEscolhido' && typeof v === 'string' && !l.includes(v)) l.push(v); else ver(v); } }; ver([d.gat, d.est, d.atv]); return l; };
// aMenosQue (CR 118.12): "X unless [quem] pays [custo]". Custo: mana fixa, {x:1} com qtd (Esper Sentinel), vida, sacrificar {f, qtd}
const amqOk = a => !!a && typeof a === 'object' && Object.keys(a).every(k => ['quem', 'custo', 'qtd'].includes(k))
  && (QUEM_OK.has(a.quem) || quemAlvo(a.quem)) && (a.quem !== 'cadaAtual' || dentroCada > 0) && !!a.custo && typeof a.custo === 'object'
  // mana + vida juntos ("pay {1} and 3 life", Ripples of Undeath); fora isso, um custo só
  && (Object.keys(a.custo).length === 1 || (Object.keys(a.custo).length === 2 && !!a.custo.mana && Number.isInteger(a.custo.vida)))
  && (a.custo.mana ? Object.keys(a.custo.mana).every(k => k === 'g' || k === 'x' || /^[WUBRGC]$/.test(k) || k === 'p') && (!a.custo.mana.x || (a.qtd !== undefined && qtdOk(a.qtd)))
    : a.custo.vida ? Number.isInteger(a.custo.vida)
    : a.custo.descartar ? Number.isInteger(a.custo.descartar) && a.custo.descartar > 0   // "you may discard a card. When you do…" (Awaken the Honored Dead)
    : a.custo.virarOutros ? typeof a.custo.virarOutros === 'object' && M.filtroOk(a.custo.virarOutros.f || {}) && Object.keys(a.custo.virarOutros).every(k => k === 'f' || k === 'qtd') && Number.isInteger(a.custo.virarOutros.qtd) && a.custo.virarOutros.qtd > 0   // "you may tap five untapped artifacts… If you do" (Thousand Moons Smithy)
    : a.custo.sacrificar === 'este' ? true                                         // "unless you sacrifice this" (Withercrown dá à encantada)
    : a.custo.sacrificar ? typeof a.custo.sacrificar === 'object' && M.filtroOk(a.custo.sacrificar.f || {}) && Object.keys(a.custo.sacrificar).every(k => k === 'f' || k === 'qtd') && (a.custo.sacrificar.qtd === undefined || Number.isInteger(a.custo.sacrificar.qtd))
    : a.custo.exilarDe ? M.custoSuportado({ exilarDe: a.custo.exilarDe })            // "você pode exilar um card de criatura do seu cemitério" (Masked Vandal)
    : false)
  && (a.qtd === undefined || !!a.custo.mana);
// T50: o fx é dado fixo da carta; fora de 'cada'/objeto (que mudam a resposta) a resposta fica guardada por fx e topo
const FX_SUP = new WeakMap<object, { t?: boolean; n?: boolean }>();
M.fxSuportado = (fx, op: any = {}) => {
  if (!fx || typeof fx !== 'object' || dentroCada || dentroObj) return fxSup0(fx, op);
  const topo = op.topo ?? true, k = topo ? 't' : 'n';
  let c = FX_SUP.get(fx); if (!c) FX_SUP.set(fx, c = {});
  return c[k] ??= fxSup0(fx, { topo });
};
const fxSup0 = (fx, { topo = true }: any = {}) => (fx || []).every(f => {
  if (f.op === 'modal') return topo && fx.length === 1 && f.modos.some(m => M.fxSuportado(m, { topo: false }));
  const h = H[f.op];
  if (!h) return false;
  for (const k in f) if (!BASE.has(k) && !(h.campos || []).includes(k)) return false;
  if (f.quem !== undefined && !QUEM_OK.has(f.quem) && !quemAlvo(f.quem)) return false;
  if (f.quem === 'cadaAtual' && !dentroCada) return false;
  if (!(f.op === 'jogar' && f.em === 'cifrada' && f.cifra) && !emOk(f.em) || !seOk(f.se)) return false;   // 'cifrada': só o jogar do cifrar (702.99a, pilha.ts)
  if (!(h.qtd ? h.qtd(f.qtd) : qtdOk(f.qtd))) return false;
  if (f.f && !M.filtroOk(f.f)) return false;
  if (f.aMenosQue !== undefined && !amqOk(f.aMenosQue)) return false;
  if (f.pagando !== undefined && f.xAte !== undefined) { if (!(f.pagando.mana && f.pagando.mana.x === 1 && Object.keys(f.pagando).length === 1 && qtdOk(f.xAte))) return false; }   // pagar {X} escolhido até xAte
  else if (f.pagando !== undefined && !amqOk({ quem: 'voce', custo: f.pagando })) return false;   // "você pode pagar…; se pagar"
  return h.ok ? h.ok(f) : true;
});

// substituições (CR 614) que o motor aplica de verdade; o resto é recusado (a cobertura conta como trava). Lidas em:
// entra (decidirEntrada/aplicarEntrada), ganhaVida (estado.ts), ficha (criarFichas), marcador (porMarcadores),
// dano (substDano), anulada (pilha.ts), morre/vaiCemiterio (estado.ts, M.destinoSaida).
const SUBST: Record<string, (s) => boolean> = {
  entra: s => (!!s.muda && Object.keys(s.muda).length === 1 && s.muda.virada === true && !!s.quem && s.quem.este)
    // "as criaturas dos oponentes entram viradas" (Authority of the Consuls) / "seus terrenos entram desvirados" (Spelunking)
    || (!!s.muda && Object.keys(s.muda).length === 1 && typeof s.muda.virada === 'boolean' && !!s.quem && typeof s.quem === 'object' && !s.quem.este && Object.keys(s).every(k => ['ev', 'quem', 'muda', 'se'].includes(k)))
    || (!!s.emVez && s.emVez.every(f => f.op === 'escolher' && (f.o === 'cor' || f.o === 'tipoCriatura' || f.o === 'modo' || (f.o === 'tipo' && (f.tipos === undefined || (Array.isArray(f.tipos) && f.tipos.length > 0 && f.tipos.every(t => TIPOS_DE_CARTA.includes(t))))))))
    // "você pode fazer esta entrar como cópia de [f] no campo (exceto que é [tipos] além dos outros)" (CR 707.5, 614.1c)
    || (!!s.emVez && s.emVez.length === 1 && s.emVez[0].op === 'copiarPermanente' && !!s.quem && s.quem.este && M.filtroOk(s.emVez[0].f || {})
      && Object.keys(s.emVez[0]).every(k => ['op', 'f', 'tipos'].includes(k)) && (s.emVez[0].tipos === undefined || Array.isArray(s.emVez[0].tipos)))
    || sacEntraOk(s),
  ganhaVida: s => !!s.muda && Object.keys(s.muda).every(k => k === 'soma' || k === 'mult'),
  perdeVida: s => !!s.muda && Object.keys(s.muda).every(k => k === 'soma' || k === 'mult') && Object.keys(s).every(k => ['ev', 'jog', 'muda', 'se'].includes(k)),   // estado.ts M.perderVida (Bloodletter)
  explorar: s => !!s.muda && Object.keys(s.muda).length === 1 && Number.isInteger(s.muda.mult) && s.muda.mult > 1 && Object.keys(s).every(k => ['ev', 'quem', 'muda'].includes(k)),   // efeitos.ts explorar
  moer: s => !!s.muda && Object.keys(s.muda).length === 1 && Number.isInteger(s.muda.soma) && Object.keys(s).every(k => ['ev', 'jog', 'muda'].includes(k)) && [undefined, 'voce', 'oponente', 'qualquer'].includes(s.jog),   // efeitos.ts moer (The Water Crystal)
  compra: s => !!s.muda !== !!s.emVez && Object.keys(s).every(k => ['ev', 'jog', 'muda', 'naoPrimeira', 'emVez', 'se'].includes(k)) && (s.muda ? Object.keys(s.muda).length === 1 && Number.isInteger(s.muda.mult) && !s.se : Array.isArray(s.emVez) && s.emVez.length > 0 && !s.naoPrimeira && M.fxSuportado(s.emVez)),   // estado/compras.ts (Bard: mult; Laboratory Maniac: emVez)
  // "entra com N marcadores" (614.1c): a própria (quem.este) ou outras que entram (quem filtro); N = número, X pago, conta
  entraMarc: s => !!s.muda && Object.keys(s.muda).length === 1 && !!s.muda.marcadores && typeof s.muda.marcadores === 'object'
    && Object.values<any>(s.muda.marcadores).every((q: any) => qtdOk(q === 'X' ? q : M.qn(q) && typeof q === 'object' && M.qn(q).conta && M.qn(q).conta.de === 'X' ? 'X' : q)),
  ficha: s => !!s.muda && Object.keys(s.muda).length === 1 && (Number.isInteger(s.muda.mult) || (!!s.muda.maisFicha && typeof s.muda.maisFicha === 'object')
    || (Array.isArray(s.muda.trocaPor) && s.muda.trocaPor.length > 0 && s.muda.trocaPor.every(t => !!t && typeof t === 'object')))
    && (s.talvez === undefined || (s.talvez === true && !!s.muda.trocaPor)),
  marcador: s => !!s.muda && Object.keys(s.muda).length === 1 && (Number.isInteger(s.muda.mult) || Number.isInteger(s.muda.soma) || s.muda.impedir === true)
    && Object.keys(s).every(k => ['ev', 'quem', 'marc', 'muda', 'se', 'jog'].includes(k)) && (s.jog === undefined || ((s.jog === 'voce' || s.jog === 'oponente') && !s.quem)),   // jog: no jogador (Winding Constrictor)
  // morre / vaiCemiterio (CR 614.1a, lido no M.mover): muda.para (Liesa), "exile com marcador" (Ravenloft), "embaralhe no grimório" (Blightsteel)
  morre: s => saidaOk(s),
  vaiCemiterio: s => saidaOk(s),
  anulada: s => !!s.muda && Object.keys(s.muda).length === 1 && s.muda.impedir === true && Object.keys(s).every(k => ['ev', 'quem', 'muda', 'se'].includes(k))
    && !!s.quem && s.quem.zona === 'pilha',   // "não pode ser anulada" (M.anular, pilha.ts)
  dano: s => !!s.muda && ((Object.keys(s.muda).length === 1 && (Number.isInteger(s.muda.mult) || s.muda.metade === true || s.muda.prevenir === true || Number.isInteger(s.muda.teto) || (s.muda.vidaMin === 1 && s.jog === 'voce' && s.quem === undefined)))
    || (Object.keys(s.muda).length === 2 && s.muda.prevenir === true && !!s.muda.fichaPorDano && typeof s.muda.fichaPorDano === 'object'))
    && Object.keys(s).every(k => ['ev', 'quem', 'jog', 'por', 'combate', 'muda', 'se', 'depois'].includes(k)) && (!s.por || M.filtroOk(s.por)) && (!s.jog || s.jog === 'voce' || s.jog === 'oponente' || s.jog === 'doEvento')
    && (s.depois === undefined || (s.muda.prevenir === true && Array.isArray(s.depois) && s.depois.every(f => f.op === 'marcador') && M.fxSuportado(s.depois))),
};
// "As this enters, you may sacrifice any number of Foods. It enters with three +1/+1 counters for each" (Feasting
// Hobbit, 614.1c): emVez [sacrificar {f, qtd ate qualquer}, marcador {em este, qtd {conta resultado, mult}}]
// tipos de carta (CR 205.2a; Kindred = o antigo Tribal) — as opções de "choose a card type"
const TIPOS_DE_CARTA = ['Artifact', 'Battle', 'Creature', 'Enchantment', 'Instant', 'Kindred', 'Land', 'Planeswalker', 'Sorcery'];
M.TIPOS_DE_CARTA = TIPOS_DE_CARTA;
function sacEntraOk(s: Subst) {
  if (!s.emVez || s.emVez.length !== 2 || !s.quem || !s.quem.este) return false;
  const [a, b] = s.emVez;
  return a.op === 'sacrificar' && (a.quem === undefined || a.quem === 'voce') && !!a.f && M.filtroOk(a.f) && !!a.qtd && a.qtd.ate === 'qualquer' && Object.keys(a).every(k => ['op', 'quem', 'f', 'qtd'].includes(k))
    && b.op === 'marcador' && b.em === 'este' && typeof b.tipoMarc === 'string' && !!b.qtd && (q => !!q && !!q.conta && q.conta.de === 'resultado' && Object.keys(q.conta).length === 1 && Object.keys(q).every(k => k === 'conta' || k === 'mult'))(M.qn(b.qtd)) && Object.keys(b).every(k => ['op', 'em', 'tipoMarc', 'qtd'].includes(k));
}
function saidaOk(s: Subst) {
  if (!Object.keys(s).every(k => ['ev', 'quem', 'muda', 'emVez', 'se', 'talvez'].includes(k)) || !!s.muda === !!s.emVez) return false;
  if (s.talvez !== undefined && (s.talvez !== true || s.ev !== 'vaiCemiterio' || !s.quem || s.quem.zona !== 'mao')) return false;   // só "descartada por efeito" (Leng)
  if (s.muda) return Object.keys(s.muda).length === 1 && ['exilio', 'grimorio', 'mao'].includes(s.muda.para);
  const [a, b, ...r] = s.emVez; if (r.length || !a) return false;
  if (a.op === 'exilar' && a.em === 'doEvento' && Object.keys(a).every(k => ['op', 'em', 'comEste'].includes(k)) && (a.comEste === undefined || a.comEste === true)) return !b || (b.op === 'marcador' && b.em === 'doEvento' && typeof b.tipoMarc === 'string' && Number.isInteger(b.qtd) && Object.keys(b).length === 4);
  if (a.op === 'mover' && a.em === 'este' && a.para === 'grimorio' && Object.keys(a).length === 3) return !!b && b.op === 'embaralhar' && b.quem === 'dono' && Object.keys(b).length === 2 && !!s.quem && s.quem.este;
  return false;
}
export const tipoSubst = (s: Subst) => s.ev === 'entra' && s.muda && s.muda.marcadores ? 'entraMarc' : s.ev;
M.substOk = (s: Subst) => !!s && !!SUBST[tipoSubst(s)] && SUBST[tipoSubst(s)](s) && (!s.se || seOk(s.se)) && (!s.quem || typeof s.quem !== 'object' || M.filtroOk(s.quem));
M.SUBST = SUBST;
// as substituições de um tipo que estão no campo, com a permanente que as tem (F)
export function substsDe(e: Estado, tipo: string) {
  const r: any[] = [];
  for (const id of M.indiceCampo(e).sb) { const F = e.objs[id]; if (!F) continue; for (const s of M.dadoDe(e, F).subst || []) if (tipoSubst(s) === tipo && M.substOk(s)) r.push({ F, s }); }   // índice: só quem tem substituição
  // efeitoTemporario com substituição (Spore Frog, Riot Control, Selfless Squire): vale mesmo que a fonte já tenha saído
  // (611.2b); o "você" é quem resolveu o efeito
  for (const t of e.efTemp || []) if (!t.proxMag) for (const s of t.subst || []) if (tipoSubst(s) === tipo) r.push({ F: { id: t.este ? t.este.id : -1, ctrl: t.ctrl }, s });
  return r;
}
export const substSe = (e, F, s) => { if (!s.se) return true; try { return M.condicao(e, s.se, { voce: F.ctrl, este: F.id }); } catch (_) { return false; } };
export const substQuem = (e: Estado, F, s, o) => !s.quem || (s.quem.este ? !!o && o.id === F.id : !!o && M.bate(e, o, s.quem, { voce: F.ctrl, este: F.id }));
// pôr marcadores num objeto (CR 122.6) com as substituições 'marcador' (614.1, 616.1: o controlador escolhe a ordem —
// aqui a melhor para ele: impedir, depois somas, depois multiplicações). Devolve quantos pôs.
M.porMarcadores = (e, o, t, q) => {
  if (!(q > 0)) return 0;
  let soma = 0, mult = 1;
  for (const { F, s } of substsDe(e, 'marcador')) {
    if ((s.marc && s.marc !== t) || s.jog) continue;
    if (!substQuem(e, F, s, o) || !substSe(e, F, s)) continue;
    if (s.muda.impedir) return 0;
    if (s.muda.soma) soma += s.muda.soma; if (s.muda.mult) mult *= s.muda.mult;
  }
  q = (q + soma) * mult;
  if (t === 'lore') M.porHistoria(e, o, q); else o.marc[t] = (o.marc[t] || 0) + q;   // porta-ok: a porta dos marcadores
  if (M.evento) M.evento(e, { ev: 'marcadorPosto', id: o.id, ts: o.ts, t, n: q, j: e.agente ?? o.ctrl });   // "sempre que um ou mais marcadores forem postos" (122.6; um evento por objeto); j = quem pôs (quem resolve o efeito; no custo/entrada, o controlador)
  return q;
};
// marcador num jogador (122.1): as substituições 'marcador' com jog ("if you would get one or more counters", Winding Constrictor)
M.qtdMarcadorJogador = (e: Estado, j: number, t, q) => {
  let soma = 0, mult = 1;
  for (const { F, s } of substsDe(e, 'marcador')) {
    if (!s.jog || (s.marc && s.marc !== t) || (s.jog === 'voce') !== (F.ctrl === j) || !substSe(e, F, s)) continue;
    if (s.muda.impedir) return 0;
    if (s.muda.soma) soma += s.muda.soma; if (s.muda.mult) mult *= s.muda.mult;
  }
  return (q + soma) * mult;
};
// "entra com marcadores" (614.1c, 614.12): os da própria carta e os dados por outras permanentes (Arwen, Bramblewood)
function entraComMarcadores(e: Estado, o: Obj, x) {
  const d = M.dadoDe(e, o), lista: any[] = (d.subst || []).filter(s => tipoSubst(s) === 'entraMarc' && s.quem && s.quem.este && M.substOk(s)).map(s => ({ F: o, s }));
  for (const r of substsDe(e, 'entraMarc')) if (r.F.id !== o.id && !(r.s.quem && r.s.quem.este)) lista.push(r);
  for (const { F, s } of lista) {
    if (!substQuem(e, F, s, o) || !substSe(e, F, s)) continue;
    for (const t in s.muda.marcadores) {
      let v = s.muda.marcadores[t];
      const cx = { voce: F.ctrl, este: F.id, x: F.id === o.id ? x || 0 : 0, lki: {}, alvos: [], ilegal: {} };
      if (v && typeof v === 'object' && M.qn(v).conta && M.qn(v).conta.de === 'X') v = (cx.x) * (v.mult || 1) + (v.soma || 0);
      const q = qtdDe(e, v, cx);
      if (q > 0) M.porMarcadores(e, o, t, q);
    }
  }
}
// criar fichas (CR 111) com as substituições 'ficha' (Parallel Lives, Doubling Season, Queen Allenal, Bilbo, Academy
// Manufactor, Jinnie Fay). Primeiro as trocas ("instead create", 614.1a: cada molde que bate vira os de trocaPor; cada fonte
// vale uma vez por ficha, 614.5), depois "mais uma" e multiplicar (a ordem boa para o controlador, 616.1). O filtro de
// cada substituição olha uma amostra do molde (sem entrar no campo).
const amostraFicha = (j: number, tok0) => { const tok = M.fichaDe(tok0), n = tok.n || ((tok.sub || []).join(' ') + ' Token').trim(); return { id: -1, n, dono: j, ctrl: j, zona: 'pilha', ts: 0, dano: 0, marc: {}, ficha: { ...tok, n } } as Partial<Obj> as Obj; };
// "you may instead" (Jinnie Fay, 614.1a): quem cria escolhe (pergunta talvez, op trocaFicha, uma por fonte que bate; a 1ª
// aceita vale). Sem pergunta (fora de um efeito) e no agente: troca só ficha de criatura por uma criatura maior (P+R, depois
// nº de palavras-chave) — Tesouro/Pista/Comida ficam.
const valorFicha = t => { const x = M.fichaDe(t) || {}; return (x.tipos || []).includes('Creature') && x.pt ? (+x.pt[0] || 0) + (+x.pt[1] || 0) + (x.kw || []).length / 10 : -1; };
M.valeTrocarFicha = (t, por) => { const v = valorFicha(t); return v >= 0 && Math.min(...por.map(valorFicha)) > v; };
M.criarFichas = (e, j, tok, q, opc: any = {}) => {
  const out: any[] = [];
  if (!(q > 0)) return out;
  const lista = substsDe(e, 'ficha').filter(({ F, s }) => substSe(e, F, s));
  const bateM = ({ F, s }, t) => { try { return substQuem(e, F, s, amostraFicha(j, t)); } catch (_) { return false; } };
  let moldes = [tok];
  const fontes = [...new Set(lista.filter(r => r.s.muda.trocaPor).map(r => r.F.id))];
  for (const fid of fontes) {
    const grupo = lista.filter(r => r.F.id === fid && r.s.muda.trocaPor);
    moldes = moldes.flatMap(t => {
      const ok = grupo.filter(r => bateM(r, t));
      const obrig = ok.find(r => !r.s.talvez);
      if (obrig) return obrig.s.muda.trocaPor;
      if (askAtual) { for (const r of ok) if (askAtual(j, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'trocaFicha', id: r.F.id, de: t, por: r.s.muda.trocaPor }).a === 'sim') return r.s.muda.trocaPor; return [t]; }
      let melhor: any = null, v = valorFicha(t);
      for (const r of ok) { const w = Math.min(...r.s.muda.trocaPor.map(valorFicha)); if (v >= 0 && w > v) { v = w; melhor = r; } }
      return melhor ? melhor.s.muda.trocaPor : [t];
    });
  }
  const multDe = t => lista.reduce((m, r) => r.s.muda.mult && bateM(r, t) ? m * r.s.muda.mult : m, 1);
  for (const t of moldes) { const m = multDe(t); for (let i = 0; i < q * m; i++) out.push(criarFicha(e, j, t, opc)); }
  // "those tokens plus an additional" (Queen Allenal, Bilbo): uma a mais por evento, multiplicada pelo dobro do primeiro molde
  const extras = lista.filter(r => r.s.muda.maisFicha && moldes.some(t => bateM(r, t))).map(r => r.s.muda.maisFicha);
  for (const x of extras) for (let i = 0; i < multDe(moldes[0]); i++) out.push(criarFicha(e, j, x, {}));
  return out;
};
// dano (CR 615, 614.1a): dobrar (mult), metade arredondada para cima, prevenir, "todo menos N" (teto). jog = o jogador
// que recebe (relativo a quem tem a substituição); quem = a permanente que recebe; por = a fonte. Prevenir antes de dobrar.
M.danoNaoPrevenivel = (e: Estado) => !!(e.efTemp && e.efTemp.length) && e.efTemp.some(t => t.est.some(s => s.modo === 'danoNaoPrevenivel'));
M.substDano = (e, q, { fonte, combate = false, jog, o }: any) => {
  if (!(q > 0)) return 0;
  const lista = substsDe(e, 'dano').filter(({ F, s }) => {
    if (s.combate !== undefined && !!s.combate !== !!combate) return false;
    if (s._j !== undefined) {                                          // "esse jogador ou permanente que ele controla" (Lightning, Army of One)
      if (jog !== undefined ? jog !== s._j : !(o && o.ctrl === s._j)) return false;
    } else if (s.jog === 'doEvento') return false;                     // sem o jogador do evento fixado: não vale
    else if (s.jog !== undefined || s.quem !== undefined) {
      const okJ = s.jog !== undefined && jog !== undefined && (s.jog === 'voce' ? jog === F.ctrl : jog !== F.ctrl);
      const okO = s.quem !== undefined && o !== undefined && substQuem(e, F, s, o);
      if (!okJ && !okO) return false;
    }
    if (s.por && !(fonte && M.bate(e, fonte, s.por, { voce: F.ctrl, este: F.id }))) return false;
    return substSe(e, F, s);
  });
  if (lista.some(r => r.s.muda.prevenir) && !M.danoNaoPrevenivel(e)) {   // Bonecrusher Giant: prevenir não vale (615.12)
    if (jog !== undefined && M.evento) M.evento(e, { ev: 'danoPrevenido', jog, q, combate });   // "whenever damage that would be dealt to you is prevented" (Selfless Squire)
    const r = lista.find(r => r.s.muda.prevenir && r.s.muda.fichaPorDano);   // "for each 1 damage prevented this way, create…" (Inkshield): um escudo só leva o crédito
    if (r) M.criarFichas(e, r.F.ctrl, r.s.muda.fichaPorDano, q);
    // "prevent that damage, remove that many +1/+1 counters…, then give each player a rad counter for each removed" (Bloatfly
    // Swarm, 615.5): depois = efeitos da própria substituição; resultado = o dano prevenido (e depois, quantos tirou)
    for (const { F, s } of lista) if (s.muda.prevenir && s.depois) { const ctx: any = { voce: F.ctrl, este: F.id, resultado: q, alvos: [], ilegal: {}, lki: {} }; for (const f of s.depois) M.executar(e, f, ctx, (_j, _t, ops) => ops[0]); }
    return 0;
  }
  for (const r of lista) if (r.s.muda.teto !== undefined) q = Math.min(q, r.s.muda.teto);
  for (const r of lista) if (r.s.muda.mult) q *= r.s.muda.mult;
  for (const r of lista) if (r.s.muda.metade) q = Math.ceil(q / 2);
  if (jog !== undefined && lista.some(r => r.s.muda.vidaMin === 1)) q = Math.max(0, Math.min(q, e.jogs[jog].vida - 1));   // "damage that would reduce your life total to less than 1 reduces it to 1 instead" (Serra the Benevolent, Worship)
  return q;
};

// ---------- leitura no meio da resolução ----------
export const objsDeQualquer = (e: Estado, f: Efeito, ctx: Ctx) => objsDe(e, f, ctx);
export const movidos = (e: Estado, ids: number[]) => ids.map(id => ({ id, ts: e.objs[id].ts }));

const c0ts = (ctx: Ctx, id: number) => (ctx.criadas.find(c => c.id === id) || {}).ts;
// objetos que o efeito afeta (alvo ilegal fica de fora, CR 608.2b)
export function objsDe(e: Estado, f: Efeito, ctx: Ctx) {
  const v = f.em;
  if (v === undefined) return [];
  if (v === 'descartadaCusto') { const S = e.objs[ctx.este]; return ((S && S.descCusto) || []).map(c => e.objs[c.id]).filter((o, k) => o && o.ts === S.descCusto[k].ts); }   // a carta descartada para pagar o custo desta ("if the discarded card wasn't a land")
  if (v && typeof v === 'object' && v.um) {   // "a creature you control" sem alvo: quem faz (quem, padrão você) escolhe uma ao resolver
    const ids = M.objetosQue(e, v.um.zona ? v.um : { ...v.um, zona: 'campo' }, ctx).map(o => o.id), j = f.quem === 'cadaAtual' ? ctx.cadaAtual : ctx.voce;
    if (ids.length <= 1 || !askAtual) return ids.slice(0, 1).map(id => e.objs[id]);
    return [e.objs[askAtual(j, 'um', ids.map(id => ({ a: 'um', id })), { op: f.op }).id]];
  }
  if (v === 'cadaAtual') { const c = ctx.cadaObj, o = c && e.objs[c.id]; return o && o.ts === c.ts && o.zona === 'campo' ? [o] : []; }   // repetirCada de objetos
  if (v === 'este') {
    const o = e.objs[ctx.este];
    if (o && o.zona === 'pilha' && !o.hab && ctx.item === o.id && (f.op === 'exilar' || f.op === 'mover')) return [o];   // "Exile Mizzix's Mastery" / Teferi's Protection: a mágica que resolve (608.2n)
    return o && o.zona === 'campo' && (!ctx.lki.este || o.ts === ctx.lki.este.ts) ? [o] : [];
  }
  if (typeof v.alvo === 'number') {
    return (ctx.alvos[v.alvo] || []).map((a, k) => ctx.ilegal[v.alvo + ':' + k] || a.o === undefined ? null : e.objs[a.o])
      .filter(o => o && (ctx.alvos[v.alvo].find(a => a.o === o.id) || {}).ts === o.ts);
  }
  if (v === 'anterior') return (ctx.movidos || []).map(m => e.objs[m.id]).filter(o => o && (ctx.movidos.find(m => m.id === o.id) || {}).ts === o.ts);   // o que o efeito anterior moveu
  if (v === 'criadas') return (ctx.criadas || []).map(c => e.objs[c.id]).filter(o => o && o.zona === 'campo' && o.ts === c0ts(ctx, o.id));   // as fichas que este efeito criou
  if (v === 'equipada') {                                            // o objeto a que a fonte está presa (CR 301.5a, 303.4a)
    const F = e.objs[ctx.este], t = F && F.zona === 'campo' && (!ctx.lki.este || F.ts === ctx.lki.este.ts) ? M.anexadoA(e, F) : null;
    return t ? [t] : [];
  }
  if (v.todos) return M.objetosQue(e, v.todos.zona ? v.todos : { ...v.todos, zona: 'campo' }, ctx);
  if (v === 'danificado') {                                          // no gatilho de dano: a permanente que LEVOU o dano (Ghyrson Starn: "that permanent or player")
    const ev = ctx.ev, o = ev && ev.ev === 'dano' && ev.o !== undefined ? e.objs[ev.o] : null;
    return o && o.zona === 'campo' ? [o] : [];
  }
  if (v === 'doEvento') {                                            // o objeto do evento do gatilho (no dano, a fonte)
    const ev = ctx.ev, o = ev ? e.objs[ev.ev === 'dano' ? ev.fonte : ev.id] : null;
    if (!o || (ev.ts !== undefined && o.ts !== ev.ts)) return [];   // mudou de zona depois do evento: outro objeto (400.7)
    return o.zona === (f.de || 'campo') ? [o] : [];
  }
  throw new Error('em sem suporte: ' + JSON.stringify(v));
}
// jogadores-alvo legais de um efeito com em:{alvo}
export function jogsAlvo(e: Estado, i, ctx: Ctx) { return (ctx.alvos[i] || []).filter((a, k) => a.jog !== undefined && !ctx.ilegal[i + ':' + k] && !e.jogs[a.jog].saiu).map(a => a.jog); }
// LKI dos objetos afetados (para "controlador/dono" depois que o objeto saiu do campo)
function lkisDe(e: Estado, f: Efeito, ctx: Ctx): any[] {
  const v = f.em;
  if (v && typeof v.alvo === 'number') return (ctx.lki.alvos[v.alvo] || []).filter((l, k) => l && !ctx.ilegal[v.alvo + ':' + k]);
  if (v === 'este' && ctx.lki.este) return [ctx.lki.este];
  return objsDe(e, f, ctx).map(o => M.lkiDe(e, o));
}
export function jogsDe(e: Estado, f: Efeito, ctx: Ctx) {
  const vivos = M.vivos(e);
  if (f.em && typeof f.em.alvo === 'number' && !f.quem) { const js = jogsAlvo(e, f.em.alvo, ctx); if (js.length) return js; }
  if (quemAlvo(f.quem)) return jogsAlvo(e, f.quem.alvo, ctx);
  switch (f.quem) {
    case undefined: case 'voce': return vivos.includes(ctx.voce) ? [ctx.voce] : [];
    case 'cadaOponente': return vivos.filter(j => j !== ctx.voce);
    case 'cadaOutroOponente': { const d = ctx.ev && ctx.ev.jog; return vivos.filter(j => j !== ctx.voce && j !== d); }   // "each other opponent": menos o que levou o dano (Kediss)
    case 'atacadosPorEste': { const F = e.objs[ctx.este]; return F ? vivos.filter(j => (e.turno.ataques || []).some(r => r.id === F.id && r.ts === F.ts && r.jog === j)) : []; }   // "each player this creature attacked this turn" (Angel of Destiny; o jogador, não o planeswalker dele)
    case 'atacado': return ctx.ev && ctx.ev.def !== undefined && vivos.includes(ctx.ev.def) ? [ctx.ev.def] : [];   // o jogador defensor do ataque (Kozilek, Ulamog: 508.5)
    case 'cadaJogador': return vivos;
    case 'encantado': { const jj = M.encantadoDe(e, ctx); return jj === undefined ? [] : [jj]; }   // o jogador que esta Aura encanta (303.4a)
    case 'feridosPorEsteNome': { const F = e.objs[ctx.este] || ctx.lki.este; return F ? vivos.filter(j => j !== ctx.voce && !!(e.jogs[j].feridoPorNome || {})[F.n]) : []; }   // "each opponent dealt combat damage this game by a creature named [este]" (Gollum)
    case 'oponente': case 'umJogador': {   // "an opponent draws" (Baleful Mastery), "choose a player" (Gluntch): sem alvo, escolhe ao resolver
      const ops = f.quem === 'oponente' ? vivos.filter(j => j !== ctx.voce) : vivos;
      if (ops.length <= 1 || !askAtual) return ops.slice(0, 1);
      const r = askAtual(ctx.voce, 'jogador', ops.map(j => ({ a: 'jogador', jog: j })), { op: f.op });
      M.log(e, e.jogs[ctx.voce].nome, 'escolhe', e.jogs[r.jog].nome); return [r.jog];
    }
    case 'alvoJogador': { for (let i = 0; i < ctx.alvos.length; i++) { const js = jogsAlvo(e, i, ctx); if (js.length) return js; } return []; }
    case 'controlador': return [...new Set(lkisDe(e, f, ctx).map(l => l.ctrl))].filter(j => vivos.includes(j));
    case 'dono': return [...new Set(lkisDe(e, f, ctx).map(l => l.dono))].filter(j => vivos.includes(j));
    case 'cadaAtual': return ctx.cadaAtual !== undefined && vivos.includes(ctx.cadaAtual) ? [ctx.cadaAtual] : [];
    case 'doEvento': { const jj = ctx.ev ? (ctx.ev.ev === 'dano' ? ctx.ev.jog : ctx.ev.j ?? ctx.ev.ativo) : undefined; return jj !== undefined && vivos.includes(jj) ? [jj] : []; }   // quem descartou (Megrim); no dano, o jogador que recebeu (Blightbelly Rat)
  }
  throw new Error('quem sem suporte: ' + f.quem);
}
export function qtdDe(e: Estado, q0: Quantidade, ctx: Ctx) {
  if (q0 === undefined) return 1;
  const q = M.qn(q0);
  if (dadoOk(q)) { const v = 1 + Math.floor(M.aleat(e) * q.dado); M.log(e, 'd' + q.dado, 'deu', v); return v; }   // CR 706
  if (ateContaOk(q)) return qtdDe(e, q.ate, ctx);
  if (ateOk(q)) return q.ate === 'qualquer' ? Infinity : q.ate === 'X' ? ctx.x || 0 : q.ate;   // o máximo; quem escolhe para antes
  if (q && typeof q === 'object' && q.conta && typeof q.conta === 'object' && 'de' in q.conta) return Math.max(0, M.qtdConta(e, q, ctx));
  const v = M.qtd(e, q, ctx);
  if (v === null) throw new Error('qtd sem suporte: ' + JSON.stringify(q));
  return Math.max(0, v);
}
M.qtdDe = qtdDe;
M.jogsAlvo = jogsAlvo;
M.objsDe = (e: Estado, f: Efeito, ctx: Ctx) => objsDe(e, f, { lki: {}, alvos: [], ilegal: {}, ...ctx });
export const fonteDado = (e: Estado, ctx: Ctx) => {
  const it = e.objs[ctx.item];
  if (it && !it.hab) return M.dadoDe(e, it);
  if (it && it.hab && it.hab.ficha) return it.hab.ficha;
  return ctx.lki.este ? M.dadoFace(M.carta(ctx.lki.este.n), ctx.lki.este.face) : {};
};

// fonte do dano que não é esta carta (CR 120.3, 609.7): {alvo:N} = o objeto alvo (Chandra's Ignition); 'doEvento' = o
// objeto do evento do gatilho (a que entrou/atacou: Warstorm Surge, Ingris; no ev dano, a que recebeu). No campo, com
// as camadas (palavra-chave dada vale); fora dele, a última informação (LKI do alvo, ou a carta). null = não há fonte.
export function fonteOutra(e: Estado, fo, ctx: Ctx) {
  let o: any = null, l: any = null;
  if (fo === 'doEvento') { const ev = ctx.ev; o = ev ? e.objs[ev.ev === 'dano' ? (ev.o ?? ev.fonte) : ev.id] : null; }   // dano em jogador: a fonte (Kediss)
  else if (fo === 'equipada') { const F = e.objs[ctx.este], A = F && F.zona === 'campo' && F.anexo, X = A && e.objs[A.id]; o = X && X.ts === A.ts ? X : null; }   // "enchanted creature deals damage" (Pain for All): a que a fonte está presa; a Aura fora do campo: sem fonte (PARCIAL, 608.2h pediria o LKI)
  else {
    const a = (ctx.alvos[fo.alvo] || [])[0];
    if (!a || a.o === undefined || ctx.ilegal[fo.alvo + ':0']) return null;
    o = e.objs[a.o]; l = ctx.lki.alvos && (ctx.lki.alvos[fo.alvo] || [])[0];
    if (o && l && o.ts !== l.ts) o = null;                           // mudou de zona: virou outro objeto (400.7)
  }
  if (o && o.zona === 'campo') return { kw: M.kwDe(e, o), ctrl: o.ctrl, o };
  if (o) return { kw: M.dadoDe(e, o).kw || [], ctrl: o.ctrl };
  if (l) return { kw: M.dadoFace(M.carta(l.n), l.face).kw || [], ctrl: l.ctrl };
  return null;
}

// modificar 'enquantoNoCampo' (Urza's Saga): só 'este' ganhando habilidade ativada que o motor ativa
export const habilDeOk = (f: Efeito) => f.dura === 'fimDoTurno' && f.em === 'este' && !!f.habilDe && typeof f.habilDe === 'object' && Number.isInteger(f.habilDe.alvo) && Object.keys(f.habilDe).length === 1
  && ['p', 'r', 'kw', 'est', 'habil', 'gat', 'sub', 'cores', 'trocaCor'].every(k => f[k] === undefined);
export const ganhoOk = (f: Efeito) => f.em === 'este' && f.p === undefined && f.r === undefined && !(f.kw || []).length && !(f.est || []).length
  && !!f.habil && Object.keys(f.habil).length === 1 && Array.isArray(f.habil.atv) && f.habil.atv.length > 0 && f.habil.atv.every(a => !!a && M.custoSuportado(a.custo || {}) && M.fxSuportado(a.fx, { topo: false }));
export const gatSempre = (f: Efeito) => f.dura === 'sempre' && !!f.habil && Array.isArray(f.habil.gat);
// tipo/cor "além dos outros" e/ou disparada ganha para sempre; P/R e kw juntos só se a parte de P/R/kw sozinha passa
// trocaCor: "vira [cor]" (105.3: perde as outras), também até o fim do turno (Crimson Wisps); sem ele, cores é "além das outras"
export const modTipoOk = (f: Efeito) => (f.dura === 'sempre' || (f.trocaCor === true && f.dura === 'fimDoTurno' && f.sub === undefined)) && (f.trocaCor === undefined || (f.trocaCor === true && f.cores !== undefined)) && f.em !== undefined && f.gat === undefined && !(f.est || []).length
  && (f.sub === undefined || (Array.isArray(f.sub) && f.sub.length > 0 && f.sub.every(x => typeof x === 'string' && x !== 'escolhido')))
  && (f.cores === undefined || (typeof f.cores === 'string' && /^[WUBRG]+$/.test(f.cores)))
  && (f.habil === undefined || (gatSempre(f) && Object.keys(f.habil).length === 1 && f.habil.gat.length > 0 && f.habil.gat.every(g => M.gatOk(g))))
  && [f.p, f.r].every(q => q === undefined || (qtdOk(q) && !dadoOk(q))) && M.kwListaOk(f.kw);
// "protection from each of that creature's colors" (Éowyn, Fearless Knight): as cores do que o efeito anterior moveu, na resolução
export const coresDoAnterior = (e: Estado, ctx: Ctx) => [...new Set((ctx.movidos || []).flatMap(m => e.objs[m.id] ? [...(M.dadoDe(e, e.objs[m.id]).cores || '')] : []))].join('');
// "ganha 'você não pode perder o jogo e seus oponentes não podem vencer'" para sempre (lido por M.naoPerde em estado.ts)
export const naoPerdeGanho = (f: Efeito) => f.dura === 'sempre' && Array.isArray(f.est) && f.est.length === 1 && f.est[0].modo === 'naoPerdeJogo' && f.est[0].afeta === 'voce' && Object.keys(f.est[0]).length === 2;
// estáticas de regra que o modificar entrega ao e.efTemp (lidas por M.tempNoObj em combate.ts)
export const EST_REGRA = ['naoPodeSerBloqueada', 'naoPodeBloquear', 'deveAtacar'];
// estática dada por efeitoTemporario que algum leitor conhece (estado.ts: M.tempNoObj, M.vidaFixa, M.protegeJog)
export function tempEstOk(s: Subst, f: Efeito) {
  const ks = Object.keys(s), so = (...a) => ks.every(k => ['modo', 'afeta', ...a].includes(k));
  const objOk = s.afeta === 'este' || (s.afeta === undefined && f.em !== undefined) || (!!s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta));
  switch (s.modo) {
    case 'vidaNaoMuda': return s.afeta === 'voce' && so();
    case 'protecaoJogador': return s.afeta === 'voce' && so('kw', 'de') && (s.de === 'tudo' || (s.kw || []).length === 1 && ((s.kw[0].k === 'protecao' && s.kw[0].de === 'tudo' && Object.keys(s.kw[0]).length === 2) || (s.kw[0].k === 'antimagia' && Object.keys(s.kw[0]).length === 1)));
    case 'naoPodeSerBloqueada': case 'naoPodeBloquear': case 'deveAtacar': return objOk && so();
    case 'terraExtra': return s.afeta === 'voce' && so('qtd') && Number.isInteger(s.qtd) && s.qtd > 0;               // lido em turno.ts
    case 'maoMax': return s.afeta === 'voce' && so('qtd') && (s.qtd === 'tudo' || Number.isInteger(s.qtd));
    case 'danoNaoPrevenivel': return s.afeta === 'cadaJogador' && so();                                             // efeitos.ts M.substDano
    case 'ptDefinido': return f.em === undefined && !!s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta) && so('pBase', 'rBase')   // 7b (Sephiroth): e.temp.base
      && Number.isInteger(s.pBase) && Number.isInteger(s.rBase) && f.dura === 'fimDoTurno';
    case 'naoPodeAtacar': return s.afeta === undefined && so('contra') && !!s.contra && Object.keys(s.contra).length === 1 && s.contra.jog === 'voce';   // "não podem atacar você neste turno" (Champions of Minas Tirith): combate.ts alvosAtaque
    case 'custoAlternativo': return f.em === undefined && !!s.afeta && typeof s.afeta === 'object' && s.gratis === true && !s.limite && M.estAltOk(s);   // emblema da Tamiyo: lido no altDados (pilha.ts)
    case 'naoPodeConjurar': return (s.afeta === 'voce' || s.afeta === 'cadaOponente') && so();                         // M.naoConjura (Silence: cadaOponente)
    case 'conjurarComLampejo': return s.afeta === 'voce' && so('f') && (!s.f || M.filtroOk(s.f));                   // lido em pilha.ts (M.lampejoDado)
    case 'continuo': return f.em === undefined && !!s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta)        // emblema do Sorin: lido nas camadas (estado.ts)
      && (((s.afeta.zona === undefined || s.afeta.zona === 'campo') && M.estContOk(s) && !s.habil)
        || (s.afeta.zona === 'cemiterio' && so('kw') && (s.kw || []).length === 1 && s.kw[0].k === 'flashback'));   // Past in Flames: lido no flashDe (pilha.ts)
  }
  return false;
}
// "a menos que [quem] pague": cada jogador de quem (em geral um só), na ordem do turno, escolhe pagar ou não; o primeiro
// que paga impede o efeito. Mana paga na hora (pode ativar habilidade de mana, 608.2g); X da conta qtd (Esper Sentinel).
export const desviradas = (e: Estado, v, j: number, ctx: Ctx) => M.objetosQue(e, { ...(v.f || {}), ctrl: 'voce', zona: 'campo' }, { voce: j, este: ctx.este }).filter(o => !o.virada);
export function pagouParaImpedir(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) {
  const a = f.aMenosQue, c = a.custo;
  for (const j of jogsDe(e, { ...f, quem: a.quem }, ctx)) {
    const J = e.jogs[j], ops: any[] = [{ a: 'naoPagar' }];
    let mana: any = null, x = 0;
    if (c.mana) { mana = { ...c.mana }; if (mana.x) { x = qtdDe(e, a.qtd, ctx); } if (M.planoMana(e, j, mana, { x }) && (!c.vida || (J.vida >= c.vida && !M.vidaFixa(e, j)))) ops.push({ a: 'pagar' }); }
    else if (c.vida) { if (J.vida >= c.vida && !M.vidaFixa(e, j)) ops.push({ a: 'pagar' }); }   // CR 119.4, 119.8
    else if (c.sacrificar === 'este') { const o = e.objs[ctx.este]; if (o && o.zona === 'campo' && o.ctrl === j) ops.push({ a: 'pagar' }); }
    else if (c.virarOutros) { if (desviradas(e, c.virarOutros, j, ctx).length >= c.virarOutros.qtd) ops.push({ a: 'pagar' }); }
    else if (c.descartar) { if (J.zonas.mao.length >= c.descartar) ops.push({ a: 'pagar' }); }
    else if (c.sacrificar) { if (M.temPeloMenos(e, { ...(c.sacrificar.f || {}), ctrl: 'voce', zona: 'campo' }, { voce: j, este: ctx.este }, c.sacrificar.qtd || 1)) ops.push({ a: 'pagar' }); }
    const candEx = () => c.exilarDe ? M.objetosQue(e, { ...(c.exilarDe.f || {}), zona: c.exilarDe.zona }, { voce: j }).filter(o => J.zonas[c.exilarDe.zona].includes(o.id) && o.id !== ctx.este) : [];
    if (c.exilarDe && candEx().length >= (c.exilarDe.qtd || 1)) ops.push({ a: 'pagar' });
    const fo = e.objs[ctx.item] || e.objs[ctx.este];
    const r = ask!(j, 'aMenosQuePagar', ops, { op: f.op, fonte: fo ? fo.n : '?', de: ctx.voce, custo: c, x });
    if (r.a !== 'pagar') continue;
    if (mana) { M.pagarComPlano(e, j, mana, { x }); if (c.vida) M.perderVida(e, j, c.vida, { pago: true }); }
    else if (c.vida) M.perderVida(e, j, c.vida, { pago: true });                                                      // CR 119.4
    else if (c.sacrificar === 'este') M.mover(e, ctx.este, 'cemiterio', { sac: true });
    else if (c.virarOutros) {                                                                        // CR 701.26a: vira as escolhidas (dispara 'vira')
      const ids = escolherN(ask, j, 'virar', desviradas(e, c.virarOutros, j, ctx).map(o => o.id), c.virarOutros.qtd, { ctx: { op: 'virar' } });
      for (const id of ids) M.virarObj(e, e.objs[id]);
    }
    else if (c.descartar) {                                                                           // CR 701.9: quem descarta escolhe
      const ids = escolherN(ask, j, 'descartar', J.zonas.mao.slice(), c.descartar, { ctx: { op: 'descartar' } });
      M.descartar(e, j, ids, { ask, efeito: true });
    }
    else if (c.exilarDe) {
      const ex: any[] = [];
      for (let i = 0; i < (c.exilarDe.qtd || 1); i++) ex.push(ask!(j, 'custo', candEx().filter(o => !ex.includes(o.id)).map(o => ({ a: 'exilar', id: o.id })), { o: 'exilar' }).id);
      for (const id of ex) M.mover(e, id, 'exilio');
    } else {
      const sac: any[] = [];
      for (let i = 0; i < (c.sacrificar.qtd || 1); i++) {
        const cand = M.objetosQue(e, { ...(c.sacrificar.f || {}), ctrl: 'voce', zona: 'campo' }, { voce: j, este: ctx.este }).filter(o => !sac.includes(o.id));
        sac.push(ask!(j, 'custo', cand.map(o => ({ a: 'sacrificar', id: o.id })), { o: 'sacrificar' }).id);
      }
      for (const id of sac) M.mover(e, id, 'cemiterio', { sac: true });
    }
    M.log(e, J.nome, 'paga para impedir', fo ? fo.n : '');
    return true;
  }
  return false;
}

// ---------- executar um efeito ----------
// e.nAcao: número da ação (eventos ao mesmo tempo, 603.2c/603.3: "uma ou mais" dispara uma vez por ação). Cada efeito de
// topo é uma ação nova; os de dentro (cada, se) são parte dela. Só cresce: o processo que refaz o passo a cada resposta
// só pula números, nunca junta duas ações.
let profExec = 0;
M.executar = (e, f, ctx, ask) => {
  if (!profExec) e.nAcao = (e.nAcao || 0) + 1;
  profExec++;
  try { executar0(e, f, ctx, ask); } finally { profExec--; }
};
const executar0 = (e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) => {
  if (ctx.rep && ctx.rep.f === f) { H.repetirCada.fx(e, f, ctx, ask); return; }   // repetirCada no meio (voltou de uma pergunta): condição já lida
  if (f.se && !M.condicao(e, f.se, ctx)) return;                     // CR 608.2c: condição lida na hora
  // "pode" ANTES de qualquer pagamento: o processo repete o passo a cada resposta, e uma pergunta depois de pagar via
  // o estado já pago (a opção 'pagar' sumia na repetição e a resposta gravada apontava para nada — Leaf-Crowned
  // Visionary). Com 'pagando', o próprio pagar é o "pode": não pergunta duas vezes.
  const h0 = H[f.op];
  if (f.talvez && !f.pagando && !(h0 && h0.talvezDentro) && ask!(f.quem === 'cadaAtual' ? ctx.cadaAtual : ctx.voce, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: f.op }).a === 'nao') { ctx.pagou = false; return; }   // "pode"
  if (f.aMenosQue && pagouParaImpedir(e, f, ctx, ask)) { ctx.pagou = false; return; }   // CR 118.12: alguém pagou, o efeito não acontece
  if (f.pagando && f.xAte !== undefined) {                           // "you may pay {X}, where X ≤ N. If you do, … X" (Well of Lost Dreams): escolhe o X
    const cap = Math.max(0, qtdDe(e, f.xAte, ctx)), mana = f.pagando.mana; let max = 0;
    for (let k = cap; k > 0; k--) if (M.planoMana(e, ctx.voce, mana, { x: k })) { max = k; break; }
    const ops = Array.from({ length: max + 1 }, (_, i) => ({ a: 'escolha', v: max - i }));   // do maior ao 0 (o agente básico pega o primeiro)
    const X = max ? ask!(ctx.voce, 'escolha', ops, { op: 'pagarX', id: ctx.este }).v : 0;
    if (!X) { ctx.pagou = false; return; }
    M.pagarComPlano(e, ctx.voce, mana, { x: X }); ctx.x = X; ctx.pagou = true;
  } else if (f.pagando) {                                            // "você pode pagar X. Se pagar, …" (pergunta e paga antes do efeito)
    const pagou = pagouParaImpedir(e, { op: 'pagando', aMenosQue: { quem: 'voce', custo: f.pagando } }, ctx, ask);
    ctx.pagou = pagou; if (!pagou) return;
  }
  const h = H[f.op];
  if (!h) throw new Error('efeito sem suporte no motor2: ' + f.op + ' (' + ((e.objs[ctx.item] || {}).n || '?') + ')');
  if (f.talvez) ctx.pagou = true;                                    // "se fizer" (se.pagou) do efeito seguinte
  const ag = e.agente; e.agente = ctx.voce;                          // quem faz o efeito (o "you put counters" de All Will Be One)
  const a0 = askAtual; askAtual = ask;
  const ff = e.fxFonte; e.fxFonte = ctx.este;                        // de quem é o efeito que move ("put onto the battlefield with this ability", Kodama)
  try { h.fx(e, f, ctx, ask); } finally { e.agente = ag; askAtual = a0; e.fxFonte = ff; }
};

// entrar no campo (CR 110.2: sob o controle de quem conjurou/pôs; 614.1c "entra virado"; 614.12 escolha ao entrar)
// Em duas metades: decidirEntrada só pergunta (pode rodar de novo), aplicarEntrada mexe no estado.
M.entrarPermanente = (e: Estado, id: number, ctrl: number, opc, ask: Perguntar) => M.aplicarEntrada(e, M.decidirEntrada(e, id, ctrl, opc, ask));
// face: a face que vai entrar para cima quando não é a de agora (terreno modal, 712.9); sem ela, a do objeto
// entra virada/desvirada pelas substituições de outras permanentes: true, false (desvirada ganha: 616.1) ou null
function viradaPorOutras(e: Estado, ob) {
  const fora = substsDe(e, 'entra').filter(({ F, s: x }) => x.quem && !x.quem.este && x.muda && typeof x.muda.virada === 'boolean' && F.id !== ob.id && substQuem(e, F, x, ob) && substSe(e, F, x));
  return fora.some(r => r.s.muda.virada === false) ? false : fora.length ? true : null;
}
M.decidirEntrada = (e: Estado, id: number, ctrl: number, { virada = false, face = undefined }: any = {}, ask: Perguntar) => {
  const o = e.objs[id], d = face === undefined ? M.dadoDe(e, o) : M.dadoFace(M.carta(o.n), face), ctx = { voce: ctrl, este: id };
  let vir = virada, pagaVida = 0;
  // as de outras permanentes (614.12: vê como vai entrar, sob ctrl). Desvirada e virada juntas: quem controla a que entra
  // escolhe a ordem (616.1), aplica a desvirada por último → entra desvirada. A própria: a 1ª cuja condição vale (Starting Town).
  const vo = viradaPorOutras(e, { ...o, ctrl }), desv = vo === false;
  if (vo === true) vir = true;
  const s = desv ? null : (d.subst || []).find(x => x.ev === 'entra' && x.muda && x.muda.virada && x.quem && x.quem.este && M.condicao(e, x.se, ctx));
  if (desv) vir = false;
  if (s) {
    if (s.aMenosQue && ask) {
      const ops: any[] = [{ a: 'naoPagar' }], c = s.aMenosQue.custo;
      if (c.vida && e.jogs[ctrl].vida >= c.vida && !M.vidaFixa(e, ctrl)) ops.push({ a: 'pagar' });   // CR 119.4, 119.8
      if (c.revelar) for (const r of M.objetosQue(e, { ...c.revelar.f, dono: 'voce', zona: 'mao' }, ctx)) if (r.id !== id) ops.push({ a: 'revelar', rid: r.id });
      const r = ask(ctrl, 'aMenosQue', ops, { id, vida: c.vida || 0 });
      if (r.a === 'naoPagar') vir = true; else if (r.a === 'pagar') pagaVida = c.vida;
    } else if (s.talvez) { if (ask && ask(ctrl, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'entraVirada', id }).a === 'sim') vir = true; }   // "you may have this land enter tapped" (Mariposa Military Base)
    else vir = true;
  }
  let escolha: any = null, clone: any = null;
  const cp = ask && (d.subst || []).find(x => x.ev === 'entra' && x.emVez && x.emVez[0] && x.emVez[0].op === 'copiarPermanente');
  if (cp) {                                                          // clone (707.5): escolhe ao entrar; a cópia são os valores copiáveis (707.2)
    const fz = cp.emVez[0], cand = M.objetosQue(e, { ...(fz.f || {}), zona: 'campo' }, ctx).filter(x => x.id !== id);
    if (cand.length) {
      const r = ask(ctrl, 'escolherCarta', [...cand.map(x => ({ a: 'escolherCarta', id: x.id })), { a: 'nenhum' }], { id, op: 'copiarPermanente' });
      if (r.a !== 'nenhum' && e.objs[r.id]) {
        const S = e.objs[r.id], { faces, forma, ...base } = M.dadoBase(e, S);
        clone = { ...base, n: base.n || S.n, ...(fz.tipos ? { tipos: [...new Set([...(base.tipos || []), ...fz.tipos])] } : {}) };
      }
    }
  }
  if (ask) {
    for (const sb of d.subst || []) {
      if (sb.ev !== 'entra' || !sb.emVez || escolha) continue;
      for (const fz of sb.emVez) {
        if (fz.op !== 'escolher') continue;
        let ops;
        if (fz.o === 'cor') ops = (fz.cores || 'WUBRG').split('').map(c => ({ a: 'cor', v: c }));
        else if (fz.o === 'tipoCriatura') {      // opções = tipos das criaturas do próprio deck (lista finita e útil)
          const t = new Set<any>();
          for (const x of Object.values<any>(e.objs)) if (x.dono === o.dono && !x.hab && M.temTipo(e, x, 'Creature')) (M.dadoDe(e, x).sub || []).forEach(s2 => t.add(s2));
          ops = [...t].sort().map(v => ({ a: 'tipo', v }));
          if (!ops.length) continue;
        } else if (fz.o === 'tipoCarta') {        // "choose a card type" (Cloud Key: artifact, creature, enchantment, instant ou sorcery)
          ops = (fz.tipos || ['Artifact', 'Creature', 'Enchantment', 'Instant', 'Sorcery']).map(v => ({ a: 'tipoCarta', v }));
        } else if (fz.o === 'modo') {             // "As this enters, choose X or Y" (Mirrodin Besieged, Sieges): os modos são os nomes que as habilidades leem
          ops = M.modosDe(d).map(v => ({ a: 'modo', v }));
          if (!ops.length) continue;
        } else if (fz.o === 'tipo') ops = (fz.tipos || TIPOS_DE_CARTA).map(v => ({ a: 'tipoCarta', v }));   // "choose a card type" (205.2a); Cloud Key dá a lista
        else continue;
        const r = ask(ctrl, 'escolha', ops, { id, o: fz.o });
        escolha = fz.o === 'cor' ? { cor: r.v } : fz.o === 'modo' ? { modo: r.v } : fz.o === 'tipo' ? { tipoCarta: r.v } : { tipo: r.v };
        break;
      }
    }
  }
  let sacEntra: any = null;                                          // Feasting Hobbit: as Comidas escolhidas e os marcadores
  if (ask) for (const sb of d.subst || []) if (sb.ev === 'entra' && sacEntraOk(sb)) {
    const [a, b] = sb.emVez, cand = M.objetosQue(e, { ...a.f, ctrl: 'voce', zona: 'campo' }, { voce: ctrl, este: id }).filter(x => x.id !== id).map(x => x.id);
    const ids = cand.length ? escolherN(ask, ctrl, 'sacrificar', cand, cand.length, { podeMenos: true, ctx: { id, entra: true } }) : [];
    if (ids.length) sacEntra = { ids, t: b.tipoMarc, q: ids.length * (b.qtd.mult || 1) };
  }
  // tumulto (702.136a): entra com um marcador +1/+1 a mais OU ganha pressa. Vale a dela e a dada por permanente sua (Rhythm
  // of the Wild: "criaturas não-ficha que você controla têm tumulto"), olhando-a como vai estar no campo (614.12)
  const tumulto = ask && temTumulto(e, o, d, ctrl) ? ask(ctrl, 'tumulto', [{ a: 'marcador' }, { a: 'pressa' }], { id }).a : null;
  return { id, ctrl, vir, pagaVida, escolha, face, clone, tumulto, ...(sacEntra ? { sacEntra } : {}) };
};
function temTumulto(e: Estado, o: Obj, d: Dado, ctrl: number) {
  if (!(d.tipos || []).includes('Creature')) return false;
  if ((d.kw || []).some(x => x.k === 'tumulto')) return true;
  for (const id of e.campo) {
    const F = e.objs[id]; if (F.ctrl !== ctrl) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'continuo' && (s.kw || []).some(x => x.k === 'tumulto') && s.afeta && typeof s.afeta === 'object'
      && M.bate(e, { ...o, ctrl }, { ...s.afeta, zona: o.zona }, { voce: F.ctrl, este: F.id })) return true;
  }
  return false;
}
M.aplicarEntrada = (e: Estado, { id, ctrl, vir, pagaVida, escolha, face, conj = null, conjDe = null, anim = null, x = 0, marc = null, clone = null, sacEntra = null, tumulto = null, conjurada = false, conc = null, baixo = null }: any) => {
  if (pagaVida) M.perderVida(e, ctrl, pagaVida, { pago: true });
  if (sacEntra) for (const sid of sacEntra.ids) if (e.objs[sid] && e.objs[sid].zona === 'campo') M.mover(e, sid, 'cemiterio', { sac: true });   // 701.21, antes de entrar
  const o = M.mover(e, id, 'campo', { virada: vir, face, conj, conjDe, anim, clone, conjurada, conc, baixo });   // conjurada: marcada ANTES do evento (603.4: "if you cast it" é visto ao disparar)   // conc: entra já anexada como Aura (702.103b)
  o.ctrl = ctrl; o.escolha = escolha; e.vCamada = (e.vCamada || 0) + 1;   // camadas: refaz as fontes (estado.ts) · porta-ok: controle ao entrar (M.mover, 110.2)
  entraComMarcadores(e, o, x);                                       // 614.1c: já entra com eles (antes das ABE)
  if (marc) for (const t in marc) M.porMarcadores(e, o, t, marc[t]);   // "volta com um marcador -1/-1" (persistir)
  if (sacEntra && sacEntra.q > 0) M.porMarcadores(e, o, sacEntra.t, sacEntra.q);
  if (tumulto === 'marcador') M.porMarcadores(e, o, '+1/+1', 1);
  else if (tumulto === 'pressa') (o.anim || (o.anim = [])).push({ ts: o.ts, kw: [{ k: 'pressa' }], fim: null });   // 702.136a: pressa enquanto estiver no campo
  M.log(e, e.jogs[ctrl].nome, 'põe no campo', baixo ? 'uma criatura virada para baixo' : o.n, vir ? '(virado)' : '', conc && e.objs[conc.o] ? '(Aura em ' + e.objs[conc.o].n + ')' : '');
  return o;
};

// "até N" dos objetos do em que passam no teste: quem resolve escolhe (sem ask, todos até N)
export function escolherAte(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar, tipo: string, ok) {
  const ids = objsDe(e, f, ctx).filter(o => o.zona === 'campo' && ok(o)).map(o => o.id), n = qtdDe(e, f.qtd, ctx);
  const esc = ask ? escolherN(ask, ctx.voce, tipo, ids, n, { podeMenos: true }) : ids.slice(0, n);
  return esc.map(id => e.objs[id]);
}
// escolher n objetos de uma lista, um por pergunta (pode parar antes se 'podeMenos')
M.escolherN = (...a) => (escolherN as any)(...a);
export const SUB_TERRENO = new Set(['Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Desert', 'Gate', 'Lair', 'Locus', 'Mine', 'Power-Plant', 'Tower', 'Urza\'s', 'Cave', 'Sphere', 'Town']);   // CR 205.3i
// "an Angel card, a Demon card, and/or a Dragon card" (Kaalia): cada carta pega ocupa uma vaga diferente (categorias(id) = as vagas que ela preenche)
const cabemVagas = (ids, cat, usadas: any[] = []) => !ids.length || cat(ids[0]).some(v => !usadas.includes(v) && cabemVagas(ids.slice(1), cat, [...usadas, v]));
export function escolherN(ask: Perguntar, j: number, tipo: string, ids: number[], n, { podeMenos = false, ctx = {}, distinto, vagas }: any = {}) {
  const r: any[] = [];
  while (r.length < n) {
    const ops: { a: string; id?: number }[] = ids.filter(id => !r.includes(id) && (!distinto || !r.some(x => distinto(x) === distinto(id))) && (!vagas || cabemVagas([...r, id], vagas))).map(id => ({ a: tipo, id }));   // distinto: "each have different names" (Tiamat)
    if (podeMenos) ops.unshift({ a: 'nenhum' });
    if (!ops.length) break;
    const x = ask!(j, tipo, ops, ctx);
    if (x.a === 'nenhum') break;
    r.push(x.id);
  }
  return r;
}
// Fichas predefinidas (CR 111.10): o banco escreve só {nome:'Treasure'}; o tipo e as habilidades vêm daqui,
// escritos a partir do texto Oracle da ficha. O que o token trouxer além do nome vale por cima.
// Powerstone: a restrição vira so {tipo:Artifact} (paga mágica de artefato; ainda não paga habilidade).
// Junk (exila o topo e pode jogar) usa op que o motor não tem: a ficha existe, a habilidade não é ativada.
const art = (sub, atv) => ({ tipos: ['Artifact'], sub: [sub], cores: '', vm: 0, atv });
const sacE = (c: any = {}) => ({ ...c, sacrificar: 'este' });
M.FICHAS = {
  Treasure: art('Treasure', [{ custo: sacE({ virar: true }), deMana: true, fx: [{ op: 'mana', prod: 'qualquer', qtd: 1 }] }]),
  Gold: art('Gold', [{ custo: sacE(), deMana: true, fx: [{ op: 'mana', prod: 'qualquer', qtd: 1 }] }]),
  Clue: art('Clue', [{ custo: sacE({ mana: { g: 2 } }), fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] }]),
  Food: art('Food', [{ custo: sacE({ mana: { g: 2 }, virar: true }), fx: [{ op: 'ganharVida', quem: 'voce', qtd: 3 }] }]),
  Blood: art('Blood', [{ custo: sacE({ mana: { g: 1 }, virar: true, descartar: 1 }), fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] }]),
  Powerstone: art('Powerstone', [{ custo: { virar: true }, deMana: true, fx: [{ op: 'mana', prod: ['C'], qtd: 1, so: { tipo: ['Artifact'] } }] }]),
  Map: art('Map', [{ custo: sacE({ mana: { g: 1 }, virar: true }), vel: 'feitico', alvos: [{ f: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } }], fx: [{ op: 'explorar', em: { alvo: 0 } }] }]),
  Junk: art('Junk', [{ custo: sacE({ virar: true }), vel: 'feitico', fx: [{ op: 'exilarTopoJogar', quem: 'voce', qtd: 1 }] }]),
  Lander: art('Lander', [{ custo: sacE({ mana: { g: 2 }, virar: true }), fx: [{ op: 'buscar', f: { tipo: ['Land'], super: ['Basic'] }, para: 'campo', virada: true }, { op: 'embaralhar', quem: 'voce' }] }]),
  Shard: { tipos: ['Enchantment'], sub: ['Shard'], cores: '', vm: 0, atv: [{ custo: sacE({ mana: { g: 2 } }), fx: [{ op: 'videncia', quem: 'voce', qtd: 1 }, { op: 'comprar', quem: 'voce', qtd: 1 }] }] },
};
M.fichaDe = tok => {
  if (!tok || !tok.nome) return tok;
  const { nome, ...resto } = tok, pre = M.FICHAS[nome];
  return pre ? { ...pre, ...resto, n: nome } : { ...resto, n: nome };
};
function criarFicha(e: Estado, j: number, tok0, { virada = false }: any = {}) {
  const id = e.prox++, tok = M.fichaDe(tok0);
  const n = tok.n || ((tok.sub || []).join(' ') + ' Token').trim();
  const o = { id, n, dono: j, ctrl: j, zona: 'campo' as const, ts: ++e.ts, tEntrou: e.turno.n, virada, dano: 0, marc: {} as any, doente: true, cmd: false, ficha: { ...tok, n } };
  { const vo = viradaPorOutras(e, o); if (vo !== null) o.virada = vo; }   // 614.12: Authority of the Consuls vale para ficha
  e.objs[id] = o; e.campo.push(id);
  M.campoEntra(e, id); M.registraEntrada(e, o);
  if (tok.leal) M.porMarcadores(e, o, 'lealdade', tok.leal);   // 306.5b pela porta (614.1c: Doubling Season)
  if (M.evento) { M.evento(e, { ev: 'zona', id, de: null, para: 'campo' }); M.evento(e, { ev: 'fichaCriada', id, j, ts: o.ts }); }   // CR 111.2: "whenever you create a token"
  return o;
}
M.criarFicha = criarFicha;
// ficha cópia (CR 707.2, 111.4): os valores copiáveis = o dado impresso (a face de cima), sem marcadores nem camadas;
// o que o token trouxer além do copiaDe vale por cima (707.9b). Fonte que saiu: o objeto guarda o nome e a face.
export function copiaDe(e: Estado, token, ctx: Ctx) {
  const { copiaDe: de, ...resto } = token;
  // sacrificada: a sacrificada no custo (Cleaver Skaab), como estava ao sair (LKI: a face; 707.2 valores copiáveis)
  const sac = de === 'sacrificada' && ctx.sac && ctx.sac[0] && e.objs[ctx.sac[0].id] ? { ...e.objs[ctx.sac[0].id], face: ctx.sac[0].face } : null;
  const src = de === 'sacrificada' ? sac : de === 'doEvento' ? ctx.ev && e.objs[ctx.ev.id] : de === 'este' ? e.objs[ctx.este] : objsDe(e, { em: de }, ctx)[0];
  if (!src || src.hab) return null;
  const { faces, forma, ...base } = M.dadoBase(e, src);
  const { maisSub, maisTipos, semCusto, ...over } = resto;          // "é Zombie além dos outros tipos", "não tem custo de mana" (707.9b, eternizar)
  const r: any = { ...base, ...over, n: base.n || src.n };
  if (maisSub) r.sub = [...new Set([...(base.sub || []), ...maisSub])];
  if (maisTipos) r.tipos = [...new Set([...(base.tipos || []), ...maisTipos])];   // "a 1/1 Soldier creature in addition to its other types" (Urza, Prince of Kroog)
  if (semCusto) { delete r.custo; r.vm = 0; }
  return r;
}
// est oponentesNaoProcuram (Ashiok, Dream Render): mágica/habilidade de um oponente de quem controla não faz o próprio controlador procurar
M.procuraBloqueada = (e: Estado, j: number) => e.campo.some(id => { const F = e.objs[id]; return F.ctrl !== j && (M.dadoDe(e, F).est || []).some(s => s.modo === 'oponentesNaoProcuram'); });
M.danoEm = (e: Estado, o: Obj, q, fd) => danoEm(e, o, q, fd);
export function danoEm(e: Estado, alvoObj, q, fonte) {
  // dano excedente (120.10): mais do que o letal (criatura: resistência − dano marcado, ou 1 com toque mortífero; planeswalker: a lealdade)
  { const cr = M.temTipo(e, alvoObj, 'Creature'), pw = M.temTipo(e, alvoObj, 'Planeswalker');
    const let0 = cr ? ((fonte.kw || []).some(k => k.k === 'toqueMortifero') ? (alvoObj.dano > 0 ? 0 : 1) : Math.max(0, M.resistencia(e, alvoObj) - alvoObj.dano)) : pw ? Math.max(0, alvoObj.marc.lealdade || 0) : Infinity;
    if ((cr || pw) && q > let0) { const J = e.jogs[alvoObj.ctrl]; J.excT = { t: e.turno.n, n: (J.excT && J.excT.t === e.turno.n ? J.excT.n : 0) + 1 }; } }
  if (M.temTipo(e, alvoObj, 'Planeswalker')) alvoObj.marc.lealdade = (alvoObj.marc.lealdade || 0) - q;   // CR 120.3c · porta-ok: dano tira lealdade (120.3c)
  if (M.temTipo(e, alvoObj, 'Creature')) { if (M.temInfectar(fonte.kw)) M.porMarcadores(e, alvoObj, '-1/-1', q); else alvoObj.dano += q; if ((fonte.kw || []).some(k => k.k === 'toqueMortifero')) alvoObj.mortal = true; }   // 120.3e (infectar: −1/−1 pelas substituições de marcador, 122.6/614.1: Darksteel Angel), 702.2b · porta-ok: a porta do dano em objeto
  if (M.temTipo(e, alvoObj, 'Battle')) alvoObj.marc.defesa = (alvoObj.marc.defesa || 0) - q;                // CR 120.3h · porta-ok: dano tira defesa (120.3h)
  if (fonte.o && q > 0) (alvoObj.feridaPor || (alvoObj.feridaPor = [])).push({ id: fonte.o.id, ts: fonte.o.ts, t: e.turno.n });   // "dealt damage by this creature this turn" (Markov Enforcer)
}

// ---------- os efeitos ----------
// emparelhamento máximo cor → objeto distinto (Kuhn): l[i] = ids que têm a cor i; devolve o id sugerido por cor
export const CORES_WUBRG = ['W', 'U', 'B', 'R', 'G'];
export function emparelhaCores(l: number[][]) {
  const dono = new Map<number, number>();
  const tenta = (i, visto) => { for (const id of l[i]) { if (visto.has(id)) continue; visto.add(id); const k = dono.get(id); if (k === undefined || tenta(k, visto)) { dono.set(id, i); return true; } } return false; };
  l.forEach((_, i) => tenta(i, new Set()));
  const r: (number | undefined)[] = l.map(() => undefined); for (const [id, i] of dono) r[i] = id; return r;
}
export const H: any = {};   // a tabela de efeitos é preenchida pelos arquivos de src/motor/fx/ (um por família)
M.EFEITOS = H;
