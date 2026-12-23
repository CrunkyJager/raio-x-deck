// src/motor/estado/tipos-comum.ts — tipos de criatura, "tipo em comum" e "tipo escolhido", tirados do filtros.ts (teto de tamanho, 10/12).
import { M, type AlvoEscolhido, type Ctx, type Dado, type Estado, type Estatica, type Filtro, type Obj, type PalavraChave, type TiposCriat } from '../nucleo';
import { TRAVA } from './base';
import { LOTE, PARCIAL, lendoCamada, perdendo } from './dados';
// tipos de criatura (CR 205.3m: subtipos de criatura e de Kindred); metamorfo (702.73a) = todos → 'todos'
export const tiposCriatura = (e: Estado, o: Obj) => tiposDado(M.dadoDe(e, o));
const tiposDado = (d: Dado): TiposCriat => {
  if ((d.kw || []).some((x: PalavraChave) => x.k === 'metamorfo')) return 'todos';
  return (d.tipos || []).some((t: string) => t === 'Creature' || t === 'Kindred' || t === 'Tribal') ? d.sub || [] : [];
};
M.tiposCriatura = tiposCriatura;
const comumCom = (a: TiposCriat, b: TiposCriat) => a === 'todos' ? (b === 'todos' || b.length > 0) : b === 'todos' ? a.length > 0 : a.some(t => b.includes(t));
// alvos "that share a creature type" (Secret Tunnel): x divide tipo com cada um da lista; com a lista vazia, com algum de ops
M.dividemTipo = (e: Estado, x: AlvoEscolhido, lista: AlvoEscolhido[], ops: AlvoEscolhido[]) => {
  const tc = (y: AlvoEscolhido) => tiposCriatura(e, e.objs[y.o!]);
  const par = (y: AlvoEscolhido) => y.o !== undefined && y.o !== x.o && comumCom(tc(x), tc(y));
  return x.o !== undefined && (lista.length ? lista.every(par) : ops.some(par));
};
// conta {de:'cada', o:'tipoEmComum'}: as OUTRAS criaturas no campo (de qualquer jogador) que dividem ao menos um tipo de
// criatura com o objeto da vez (Coat of Arms; metamorfo divide todos, 702.73a). No lote a contagem é por assinatura de
// tipos (mil fichas de Goblin = uma contagem só), descontando a própria depois.
const TEC = {}, TEC_L = {};
const ehCriatura = (e: Estado, x: Obj) => (M.dadoDe(e, x).tipos || []).includes('Creature');
M.comTipoEmComum = (e: Estado, ob: Obj) => {
  const t = tiposCriatura(e, ob); if (t !== 'todos' && !t.length) return 0;
  let conta = () => e.campo.reduce((n, id) => { const x = e.objs[id]; return n + (ehCriatura(e, x) && comumCom(t, tiposCriatura(e, x)) ? 1 : 0); }, 0);
  let n;
  if (LOTE) {
    // no lote, na leitura de sempre (das camadas, sem tipo/kw em montagem), o tipo de cada objeto do campo é guardado:
    // cada assinatura nova (Goblin, Goblin Warrior, Human…) conta sem reler o dadoDe de mil fichas
    if (lendoCamada && !TRAVA.lendoTipo && !PARCIAL && !TRAVA.KW_PARC && !perdendo) {
      let tl: any = LOTE.get(TEC_L);
      if (!tl) {   // um dadoDe por objeto (= ehCriatura + tiposCriatura)
        tl = [];
        for (const id of e.campo) { const d = M.dadoDe(e, e.objs[id]); if ((d.tipos || []).includes('Creature')) tl.push(tiposDado(d)); }
        LOTE.set(TEC_L, tl);
      }
      conta = () => tl.reduce((n: number, tx: TiposCriat) => n + (comumCom(t, tx) ? 1 : 0), 0);
    }
    let m = LOTE.get(TEC); if (!m) LOTE.set(TEC, m = new Map()); const k = t === 'todos' ? '*' : [...t].sort().join(',');
    n = m.get(k); if (n === undefined) m.set(k, n = conta()); }
  else n = conta();
  return n - (ob.zona === 'campo' && ehCriatura(e, ob) ? 1 : 0);
};
// conta {de:'cada', o:'mesmoNome', f?}: as OUTRAS permanentes no campo com o mesmo nome do objeto da vez que batem em f
// ("for each other creature you control with the same name as that creature": Mirror Box); virada para baixo não tem nome (708.2)
M.comMesmoNome = (e: Estado, ob: Obj, f: Filtro | undefined, ctx: Ctx) => M.viradaBaixo(ob) ? 0
  : e.campo.filter(id => { const x = e.objs[id]; return id !== ob.id && x.n === ob.n && !M.viradaBaixo(x) && (!f || M.bate(e, x, f, ctx)); }).length;
// tipoEmComum: 'este' (a fonte), 'doEvento' (o objeto do evento: ctx.ev), 'comandante' (os seus) ou um filtro (alguma que bate)
export function tipoEmComum(e: Estado, o: Obj, ref: string | Filtro, ctx: Ctx) {
  const t = tiposCriatura(e, o); if (t !== 'todos' && !t.length) return false;
  let outros: any[];
  if (ref === 'este') outros = [e.objs[ctx.este]];
  else if (ref === 'doEvento') outros = [ctx.ev && e.objs[ctx.ev.ev === 'dano' ? ctx.ev.fonte : ctx.ev.id]];
  else if (ref === 'comandante') outros = Object.values<any>(e.objs).filter(x => x.cmd && !x.hab && x.dono === ctx.voce);
  else if (ref && typeof ref === 'object' && M.filtroOk(ref)) outros = M.objetosQue(e, ref, ctx).filter(x => x.id !== o.id);
  else throw new Error('tipoEmComum sem suporte: ' + JSON.stringify(ref));
  return outros.some(x => x && comumCom(t, tiposCriatura(e, x)));
}
// tipo de card em comum (CR 205.2a: Artifact, Creature…; supertipo e subtipo não): 'este' ou um filtro (alguma que bate).
// Semblance Anvil: "Spells you cast that share a card type with the exiled card"
const TIPOS_DE_CARD = new Set(['Artifact', 'Battle', 'Creature', 'Enchantment', 'Instant', 'Kindred', 'Tribal', 'Land', 'Planeswalker', 'Sorcery']);
const soCard = (ts: string[]) => (ts || []).filter(t => TIPOS_DE_CARD.has(t));
const tiposCard = (e: Estado, x: Obj): string[] => soCard(M.dadoDe(e, x).tipos);
export function tipoCartaEmComum(e: Estado, o: Obj, ref: string | Filtro, ctx: Ctx) {
  const t = tiposCard(e, o); if (!t.length) return false;
  // {alvo:N}: os tipos que o alvo tinha (última informação, 608.2h; Wild Magic Surge: "shares a card type with that permanent")
  if (ref && typeof ref === 'object' && Number.isInteger((ref as any).alvo))
    return (ctx.lki?.alvos?.[(ref as any).alvo] || []).some((l: any) => l && soCard(l.tipos).some(k => t.includes(k)));
  // doEvento: o objeto do evento, nunca ele mesmo ("another permanent you control that shares a permanent type with it", Cloudstone Curio)
  const outros = ref === 'este' ? [e.objs[ctx.este]] : ref === 'doEvento' ? [ctx.ev && e.objs[ctx.ev.id]].filter(x => x && x.id !== o.id)
    : ref && typeof ref === 'object' && M.filtroOk(ref) ? M.objetosQue(e, ref, ctx).filter(x => x.id !== o.id) : null;
  if (!outros) throw new Error('tipoCartaEmComum sem suporte: ' + JSON.stringify(ref));
  return outros.some(x => x && tiposCard(e, x).some(k => t.includes(k)));
}
// o tipo de card escolhido ao entrar ("choose a card type", Cloud Key: o.escolha.tipoCarta) ou na resolução (ctx.escolha)
export const tipoCartaEscolhido = (e: Estado, ctx: Ctx) =>
  (ctx.escolha && ctx.escolha.tipoCarta) || ((e.objs[ctx.este] || {}).escolha || {}).tipoCarta || '\u0000';
// nome 'escolhido': o nome de carta escolhido ao entrar ("choose a card name", Curse of Silence: o.escolha.nome)
export const nomeDoFiltro = (e: Estado, nome: string, ctx: Ctx) => nome !== 'escolhido' ? nome
  : (ctx.escolha && ctx.escolha.nome) || ((e.objs[ctx.este] || {}).escolha || {}).nome || '\u0000';   // ctx.escolha: op escolher nome (Demonic Consultation)
// nome 'exilada': o de uma carta exilada com esta ("the same name as the exiled card", 607.2a: Extraplanar Lens; virada para baixo não tem nome)
const nomesExilados = (e: Estado, ctx: Ctx): string[] => {
  const ts = ctx.lki?.este?.ts ?? e.objs[ctx.este]?.ts;
  return e.jogs.flatMap((J: any) => J.zonas.exilio).map((id: number) => e.objs[id])
    .filter((x: Obj) => x.exPor && x.exPor.id === ctx.este && x.exPor.ts === ts && !x.faceBaixo).map((x: Obj) => x.n);
};
/** o objeto (nome atual: nomeAgora) tem o nome do filtro? */
export const bateNome = (e: Estado, o: Obj, nomeAgora: string, nome: string, ctx: Ctx) => {
  const l = nome === 'exilada' ? nomesExilados(e, ctx) : [nomeDoFiltro(e, nome, ctx)];
  if (M.nomeTrocado(e, o, nomeAgora)) return l.includes(nomeAgora);   // "is named X" (Witness Protection, 201.2): só o nome novo
  return (!M.viradaBaixo(o) && l.includes(o.n)) || l.includes(nomeAgora);
};
// op escolher na resolução (ctx.escolha) antes da escolha ao entrar
const escolhidoDe = (e: Estado, ctx: Ctx) => {
  if (ctx.escolha && ctx.escolha.tipo) return ctx.escolha.tipo;
  const F = e.objs[ctx.este]; return F && F.escolha && F.escolha.tipo || '\u0000';
};
export const ehEscolhido = (e: Estado, o: Obj, ctx: Ctx) => {
  const t = tiposCriatura(e, o);
  // "a type chosen this way" (Patriarch's Bidding: cada jogador escolhe um)
  if (ctx.escolha && ctx.escolha.tipos) return t === 'todos' || ctx.escolha.tipos.some((v: string) => t.includes(v));
  const v = escolhidoDe(e, ctx); return v !== '\u0000' && (t === 'todos' || t.includes(v));
};   // changeling é de todos os tipos (702.73a)
// Maskwood Nexus ("creatures you control are every creature type", 205.3m): no banco, metamorfo dado por estática contínua
// com filtro. Vale já na camada 4 (tipoFiltro, estado/base.ts), senão o filtro de tipo de outra estática (Goblin King:
// "other Goblins") não o vê — as camadas aninhadas leem NADA. Devolve a parte de tipo (só o metamorfo) ou null.
const MORFO = new WeakMap<object, Estatica>();
M.morfoFiltro = (s: Estatica): Estatica | null => {
  if (!s || s.modo !== 'continuo' || !s.afeta || typeof s.afeta !== 'object' || s.afeta.kw) return null;
  if (!(s.kw || []).some((k: PalavraChave) => k.k === 'metamorfo')) return null;
  if (!M.filtroOk(s.afeta) || (s.se && !M.seOk(s.se))) return null;
  let r = MORFO.get(s); if (!r) MORFO.set(s, (r = { modo: 'continuo', afeta: s.afeta, kw: [{ k: 'metamorfo' }], ...(s.se ? { se: s.se } : {}) }));
  return r;
};
