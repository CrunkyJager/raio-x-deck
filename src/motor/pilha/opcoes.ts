// src/motor/pilha/opcoes.ts — parte de pilha.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Alvo, type Ctx, type Custo, type Dado, type Estado, type Estatica, type Efeito, type Obj, type OpcConj, type PalavraChave } from '../nucleo';
import { altVidaOk } from './permissoes';

export const OPCAO_OK = new Set(['chute', 'semChute', 'presente', 'semPresente']);
export const chuteDe = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'chute' && k.custo);
const proleDe = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'prole' && k.custo);   // CR 702.175a: custo adicional opcional
export const iminenteDe = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'iminente' && k.custo && Number.isInteger(k.n) && k.n > 0);   // CR 702.176a: custo alternativo; entra com N marcadores de tempo
const investidaDe = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'investida' && k.custo);   // CR 702.109a: custo alternativo; ganha pressa e volta à mão no próximo passo final
const dobraDe = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'dobra' && k.custo);   // warp (702.185a): custo alternativo da mão; exila no próximo final, depois pode conjurar do exílio
const converterDe = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'converter' && k.custo && d.forma === 'duplaFace');   // CR 702.162a: More Than Meets the Eye (conjurar convertida por um custo alternativo)
// concessão (702.103): alternativo; conjurada é Aura com "encantar criatura" e entra presa à alvo (o.concedida); solta, é criatura (702.103f)
const concessaoDe = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'concessao' && k.custo);
export const ALVO_CONC = { f: { tipo: ['Creature'], zona: 'campo' } }; M.ALVO_CONC = ALVO_CONC;
const presenteDe = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'ofertaPresente' && ['carta', 'peixeVirado', 'turnoExtra', 'tesouro'].includes(k.tipo));
// presente (702.174b): quem foi prometido recebe antes dos efeitos — uma carta, um Peixe 1/1 azul virado, um Tesouro (Bilbo's Gambit) ou um turno extra depois deste (Perch Protection)
M.darPresente = (e: Estado, j: number, d: Dado, tipo = presenteDe(d)?.tipo) => tipo === 'turnoExtra' ? (e.turnosExtra ||= []).push(j) : tipo === 'tesouro' ? M.criarFichas(e, j, { nome: 'Treasure' }, 1) : tipo !== 'peixeVirado'
  ? M.comprar(e, j, 1) : M.criarFichas(e, j, { n: 'Fish', tipos: ['Creature'], sub: ['Fish'], pt: [1, 1], cores: 'U', vm: 0 }, 1, { virada: true });
export const alvoAtivo = (a: Alvo, opc: OpcConj) => opc && opc.sobrecarga ? false : !a || !a.opcao || !opc ? true : a.opcao === 'chute' ? !!opc.chute : a.opcao === 'semChute' ? !opc.chute
  : a.opcao === 'presente' ? !!opc.presente : !opc.presente; M.alvoAtivo = alvoAtivo;
// combinações de opção que a carta tem, com a opção primeiro (o agente básico pega a primeira que fecha)
// sobrecarga (CR 702.96): custo alternativo em que "alvo" vira "cada" (702.96b). Lido: um alvo só, com filtro de objeto;
// repetirCada sobre o que caberia no alvo (em {alvo:0} vira 'cadaAtual') até o último efeito que fala dele; o resto, 1 vez.
const sobrecargaDe = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'sobrecarga' && k.custo);
const trocaAlvo0 = (v: any): any => Array.isArray(v) ? v.map(trocaAlvo0) : v && typeof v === 'object'
  ? (Object.keys(v).length === 1 && v.alvo === 0 ? 'cadaAtual' : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, trocaAlvo0(x)]))) : v;
M.fxSobrecarga = (d: Dado, fx: Efeito[]) => {
  const a = (d.alvos || [])[0], k = fx.length - [...fx].reverse().findIndex(f => /"alvo"|"anterior"/.test(JSON.stringify(f)));
  if (!sobrecargaDe(d) || (d.alvos || []).length !== 1 || !a || !a.f || typeof a.f !== 'object' || (a.max ?? 1) !== 1) return null;
  const nf = [{ op: 'repetirCada', cada: { ...a.f, zona: a.f.zona || 'campo' }, fx: trocaAlvo0(fx.slice(0, k)) }, ...fx.slice(k)];
  return JSON.stringify(nf).includes('"alvo"') || !M.fxSuportado(nf) ? null : nf;
};
export function opcoesConj(e: Estado, j: number, d: Dado, o?: Obj) {
  let l: any[] = [{}];
  if (chuteDe(d)) l = chuteDe(d).multi ? [...Array.from({ length: 5 }, (_, k) => ({ chute: 5 - k })), {}] : [{ chute: true }, {}];   // multikicker (702.33c): N vezes, o mais alto que fecha primeiro (até 5)
  if (d.fx && M.fxSobrecarga(d, d.fx)) l = [{ sobrecarga: true }, ...l];   // o agente básico pega a primeira que fecha
  if (presenteDe(d) && M.vivos(e).some(x => x !== j)) l = l.flatMap(o => [{ ...o, presente: true }, o]);
  if (o) { const alts = altFis(e, j, o, d); if (alts.length) l = [...l, ...alts.flatMap((i: number) => l.filter(x => !x.sobrecarga).map(x => ({ ...x, alt: i })))]; }   // 118.9: depois da normal
  if (proleDe(d)) l = l.flatMap(o => [{ ...o, prole: true }, o]); l = M.opcRecompra(d, l, e, j);   // recompra: fx/extra.ts
  l = M.opcBlitz(e, j, d, o, M.opcBarganha(e, j, d, o, l));   // 702.166a: pilha/barganha.ts
  if (converterDe(d)) l = l.flatMap(o => o.sobrecarga || o.alt !== undefined ? [o] : [o, { ...o, converter: true }]);   // 702.162a: o custo cheio primeiro
  if (iminenteDe(d)) l = l.flatMap(o => o.sobrecarga || o.alt !== undefined ? [o] : [o, { ...o, iminente: true }]);
  if (investidaDe(d)) l = l.flatMap(o => o.sobrecarga || o.alt !== undefined || o.iminente ? [o] : [o, { ...o, investida: true }]);   // a normal primeiro   // o custo cheio primeiro (o agente pega a primeira que fecha)
  if (dobraDe(d)) l = [...l, ...l.filter(o => !o.sobrecarga && o.alt === undefined && !o.iminente && !o.investida).map(o => ({ ...o, dobra: true }))];   // depois da normal: o agente básico prefere a normal
  if (M.prototipoDe(d)) l = [...l, ...l.filter(x => !x.sobrecarga && x.alt === undefined && !x.iminente && !x.investida && !x.dobra).map(x => ({ ...x, prototipo: true }))];
  const rep = o && replicarDe(e, j, o);   // 702.56a: custo adicional (601.2b), soma com qualquer outro; mais cópias primeiro (o agente pega a primeira que fecha)
  if (rep) l = l.flatMap(x => [...Array.from({ length: REPLICAR_MAX }, (_, i) => ({ ...x, replicar: REPLICAR_MAX - i, repC: rep })), x]);   // 702.160a: depois da normal
  if (concessaoDe(d)) l = l.flatMap(o => o.sobrecarga || o.alt !== undefined || o.iminente ? [o] : [o, { ...o, concessao: true }]);   // 702.103a: alternativo (118.9a: um só)
  return o ? M.uniOpc(e, j, d, o, l) as any[] : l;   // emendar (702.47, pilha/unir.ts)
}
const somaChute = (c: Custo, d: Dado, opc: OpcConj) => {
  for (let k = 0; k < (typeof opc.chute === 'number' ? opc.chute : 1); k++) c = M.somaCusto(c, chuteDe(d).custo); return c; };
export const custoOpc = (d: Dado, custo: Custo, opc: OpcConj, e?: Estado, o?: Obj) => { const c = opc.blitz ? M.custoBlitz(d, e, o) : opc.dobra ? (e ? M.custoComImposto(e, o!, dobraDe(d).custo) : dobraDe(d).custo) : opc.investida ? (e ? M.custoComImposto(e, o!, investidaDe(d).custo) : investidaDe(d).custo) : opc.converter ? (e ? M.custoComImposto(e, o!, converterDe(d).custo) : converterDe(d).custo) : opc.concessao ? (e ? M.custoComImposto(e, o!, concessaoDe(d).custo) : concessaoDe(d).custo) : opc.iminente ? (e ? M.custoComImposto(e, o!, iminenteDe(d).custo) : iminenteDe(d).custo) : opc.alt !== undefined ? (b => opc.chute ? somaChute(b, d, opc) : b)(e ? M.custoComImposto(e, o!, d.est[opc.alt].pagar.mana || {}) : d.est[opc.alt].pagar.mana || {}) : opc.prototipo ? (e ? M.custoComImposto(e, o!, M.prototipoDe(d).custo) : M.prototipoDe(d).custo) : opc.sobrecarga ? (e ? M.custoComImposto(e, o!, sobrecargaDe(d).custo) : sobrecargaDe(d).custo) : opc.chute ? somaChute(custo, d, opc) : custo; const c1 = opc.prole ? M.somaCusto(c, proleDe(d).custo) : c, c2 = M.custoRecompra(d, c1, opc); let r = c2; for (let i = 0; i < (opc.replicar || 0); i++) r = M.somaCusto(r, opc.repC); for (const u of opc.uniC || []) r = M.somaCusto(r, u); return r; };   // replicar: N vezes (702.56a)
// pode ser alvo de quem controla a mágica/habilidade? antimagia (CR 702.11b) e manto (CR 702.18a); proteção = T18
export const estAltManaOk = (s: Estatica) => !!s && s.modo === 'custoAlternativo' && (s.afeta === 'este' || (!!s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta)))
  && Object.keys(s).every(k => ['modo', 'afeta', 'gratis', 'pagar', 'se', ...(s.afeta === 'este' ? [] : ['limite'])].includes(k)) && (s.limite === undefined || s.limite === 1)
  && (s.gratis === true ? !s.pagar : !!s.pagar && (Object.keys(s.pagar).length === 0 ? s.afeta !== 'este'
    : Object.keys(s.pagar).length === 1 && (!!s.pagar.mana || (s.afeta !== 'este' && altVidaOk(s.pagar.vida))))) && (!s.se || M.seOk(s.se));
// alternativo com parte física (Force of Will: vida + exilar carta azul; Sephara: {W} + virar quatro com voar): opção de conjurar
// ({alt: i}, 601.2b) — paga a mana (com imposto, 601.2f) e o resto como custo físico. O agente pega a 1ª que fecha: a normal antes.
const estAltFisOk = (s: Estatica) => !!s && s.modo === 'custoAlternativo' && s.afeta === 'este'
  && Object.keys(s).every(k => ['modo', 'afeta', 'pagar', 'se'].includes(k))
  && !!s.pagar && Object.keys(s.pagar).some(k => k !== 'mana') && M.custoSuportado(s.pagar) && (!s.se || M.seOk(s.se));
M.estAltOk = (s: Estatica) => estAltManaOk(s) || estAltFisOk(s);
const altFis = (e: Estado, j: number, o: Obj, d: Dado) => (d.est as Estatica[] || []).map((s, i) => [s, i] as const).filter(([s]) => estAltFisOk(s))
  .filter(([s]) => { if (!s.se) return true; try { return M.condicao(e, s.se, { voce: j, este: o.id }); } catch (_) { return false; } }).map(([, i]) => i);
export const fisAlt = (d: Dado, opc: OpcConj) => { const { mana, ...r } = d.est[opc.alt].pagar; return r; };
// replicar (702.56a): custo adicional pago quantas vezes quiser; copia uma vez por pagamento. kw replicar {custo} da carta, ou est
// darReplicar {afeta} de permanente sua: custo = o de mana da mágica (Hatchery Sliver). Várias instâncias (702.56b): vale uma só.
const replicarDe = (e: Estado, j: number, o: Obj) => {
  const d = M.dadoDe(e, o), k = (d.kw || []).find((x: PalavraChave) => x.k === 'replicar' && x.custo); if (k) return k.custo;
  if (!d.custo) return null;
  for (const id of e.campo) { const F = e.objs[id]; if (F.ctrl !== j) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'darReplicar' && s.afeta && typeof s.afeta === 'object' && M.bate(e, o, { ...s.afeta, zona: o.zona }, { voce: j, este: F.id })) return d.custo; }
  return null;
};
M.replicarDe = replicarDe;
const REPLICAR_MAX = 4;   // o agente não vai além disso (a mana raramente dá)
