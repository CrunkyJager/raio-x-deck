// src/motor/pilha/alvos.ts — parte de pilha.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Alvo, type AlvoEscolhido, type Ctx, type Dado, type Efeito, type Estado, type Obj } from '../nucleo';
import { chaveDoPar } from './alvos-par';
import { habBate } from './alvo-hab';
const ehMagica = (o: Obj) => o.zona === 'pilha' && !o.hab;
const vivo = (e: Estado, j: number) => !e.jogs[j].saiu;
const TIPOS_ALVO_OBJ = ['Creature', 'Planeswalker', 'Battle'];
const alcancavel = (e: Estado, o: Obj, voce: number, F?: Obj) => M.alcancavel(e, o, voce, F);   // manto e antimagia (de cor): estado/leituras.ts
M.alvoLegal = (e: Estado, a: Alvo, esc: AlvoEscolhido, ctx: Ctx) => {
  const f = a.f, voce = ctx.voce;
  if (esc.jog !== undefined) {
    if (!vivo(e, esc.jog)) return false;
    if (M.protegeJog(e, esc.jog, e.objs[ctx.este])) return false;                    // 702.16b: proteção contra tudo, não é alvo
    if (esc.jog !== voce && M.antimagiaJog(e, esc.jog, e.objs[ctx.este])   // 702.11c: jogador com antimagia
      && !M.ignoraAntimagiaJog(e, esc.jog, voce)) return false;   // Detection Tower (sem-antimagia.ts)
    if (a.feridoPor === 'este' && !M.feridoPorEste(e, esc.jog, ctx)) return false;   // Hope of Ghirapur (estado/lembrancas.ts)
    if (M.jogExcluido(e, a, esc.jog, ctx)) return false; if (f === 'qualquerAlvo' || f === 'jogador' || a.jog === 'jogador') return true;
    if (f === 'oponente' || a.jog === 'oponente') return esc.jog !== voce;
    return false;
  }
  const o = e.objs[esc.o!];
  if (!o || o.ts !== esc.ts || (o.zona === 'pilha' && o.id === ctx.este)) return false;   // mudou de zona; 115.5: não mira a si mesma
  // seNao: sem a condição (o cleave, 702.148), o alvo também bate em f, ou não bate com naoBate (Wash Away: os [colchetes]; ctx.opc em pilha.ts)
  if (a.seNao && !M.condicao(e, a.seNao.se, ctx) && M.bate(e, o, a.seNao.f, ctx) === !!a.seNao.naoBate) return false;
  if (f === 'magica') return ehMagica(o) && (!a.umAlvo || M.umAlvoSo(o, e, a.umAlvo)) && M.miraOk(e, o, a, ctx);   // 115.7: umAlvo e mira também aqui
  if (a.seMagica && !o.hab && !M.bate(e, o, { ...a.seMagica, zona: 'pilha' }, ctx)) return false;   // Return the Favor
  if (f === 'habilidade') return o.zona === 'pilha' && !!o.hab && (!a.hab || habBate(e, o, a.hab, ctx));      // "target activated or triggered ability" (habilidade de mana não usa a pilha, 605.3b)
  if (f === 'magicaOuHab') return o.zona === 'pilha' && (!a.umAlvo || M.umAlvoSo(o, e, a.umAlvo)) && M.miraOk(e, o, a, ctx);   // umAlvo (Bolt Bend)
  if (a.exceto === 'este' && o.id === ctx.este) return false;   // "any other target" (Phyrexian Vindicator): não a própria fonte
  if (a.exceto === 'equipada') { const F = e.objs[ctx.este], h = F && M.anexadoA(e, F); if (h && h.id === o.id) return false; }   // "any other target" (Pain for All): a encantada não
  if (o.zona === 'campo' && !alcancavel(e, o, voce, e.objs[ctx.este])) return false;
  if (o.zona === 'campo' && e.objs[ctx.este] && M.protegeDe(e, o, M.dadoDe(e, e.objs[ctx.este]), e.objs[ctx.este])) return false;   // 702.16b: proteção, não é alvo do que tem a qualidade
  if (f === 'qualquerAlvo') return o.zona === 'campo' && TIPOS_ALVO_OBJ.some(t => M.temTipo(e, o, t));
  if (typeof f === 'string') return !o.hab && bateOu(e, o, a, ctx);   // "another target battle or opponent" (Invasion of Regatha): o ou vale com alvo-jogador
  if (o.hab && a.hab && o.zona === 'pilha') return habBate(e, o, a.hab, ctx);   // f filtro + hab: "…sorcery spell, or triggered ability" (Spider-Sense)
  if (o.hab || (a.umAlvo && !M.umAlvoSo(o, e, a.umAlvo))) return false;          // umAlvo: "spell with a single target" (Hydroelectric Specimen, 115.7)
  if (bateOu(e, o, a, ctx)) return true;   // "target spell or nonland permanent an opponent controls" (Sink into Stupor): o outro filtro
  const ff = f.zona ? f : { ...f, zona: 'campo' };
  if (a.ouZona && o.zona === a.ouZona) return M.bate(e, o, { ...f, zona: a.ouZona }, ctx);   // "from the battlefield and/or … from graveyards" (Angel of Serenity)
  return M.bate(e, o, ff, ctx) && M.miraOk(e, o, a, ctx);   // mira: "spell that targets you" (Dawn Charm)
};
const bateOu = (e: Estado, o: Obj, a: Alvo, ctx: Ctx) => !!a.ou && o.zona === (a.ou.zona || 'campo') && M.bate(e, o, { zona: 'campo', ...a.ou }, ctx);   // a.ou: o outro filtro
// só lê: em lote (cada alvoLegal olha palavra-chave/P-R, e com mil fichas a contagem das estáticas pesava)
M.alvosPossiveis = (e: Estado, a: Alvo, ctx: Ctx) => M.lote(() => alvosPoss(e, a, ctx));
function alvosPoss(e: Estado, a: Alvo, ctx: Ctx) {
  const r: any[] = [], f = a.f;
  const jog = f === 'qualquerAlvo' || f === 'jogador' || f === 'oponente' || a.jog;
  if (jog) for (const J of e.jogs) if (M.alvoLegal(e, a, { jog: J.i }, ctx)) r.push({ jog: J.i });
  let ids: number[];
  if (f === 'magica' || f === 'magicaOuHab' || f === 'habilidade') ids = e.pilha;
  else if (f === 'qualquerAlvo') ids = e.campo;
  else if (typeof f === 'string') ids = [];
  else ids = M.objetosQue(e, f.zona ? f : { ...f, zona: 'campo' }, ctx).map(o => o.id);
  if (a.ouZona && typeof f === 'object') ids = [...ids, ...M.objetosQue(e, { ...f, zona: a.ouZona }, ctx).map(o => o.id)];
  if (a.hab && typeof f === 'object') ids = [...new Set([...ids, ...e.pilha.filter(id => e.objs[id] && e.objs[id].hab)])];
  if (a.ou && typeof a.ou === 'object') ids = [...new Set([...ids, ...M.objetosQue(e, { zona: 'campo', ...a.ou }, ctx).map(o => o.id)])];
  for (const id of ids) { const esc = { o: id, ts: e.objs[id].ts }; if (M.alvoLegal(e, a, esc, ctx)) r.push(esc); }
  return r;
}
// há pelo menos n alvos possíveis? (T50: o mesmo que alvosPossiveis(...).length >= n, mas para no n-ésimo — a
// viabilidade de conjurar/ativar só quer saber se há alvo, e montar a lista inteira a cada prioridade pesava)
M.temAlvos = (e: Estado, a: Alvo, ctx: Ctx, n: number) => M.lote(() => {
  if (n <= 0) return true; const par = n >= 2 && chaveDoPar(e, a, ctx); if (par) return par(alvosPoss(e, a, ctx)) >= n;   // entre alvos (alvos-par.ts)
  if (a.dividemTipo) { const l = alvosPoss(e, a, ctx); return l.some((x: any) => M.dividemTipo(e, x, [], l)); }   // Secret Tunnel: há um par
  const f = a.f; let c = 0;
  if (a.ouZona || a.ou || a.hab || (typeof f === 'object' && Array.isArray(f.zona))) return alvosPoss(e, a, ctx).length >= n;
  if (f === 'qualquerAlvo' || f === 'jogador' || f === 'oponente' || a.jog) for (const J of e.jogs) if (M.alvoLegal(e, a, { jog: J.i }, ctx) && ++c >= n) return true;
  let ids, ff: any = null;
  if (f === 'magica' || f === 'magicaOuHab' || f === 'habilidade') ids = e.pilha;
  else if (f === 'qualquerAlvo') ids = e.campo;
  else if (typeof f === 'string') return false;
  else { ff = f.zona ? f : { ...f, zona: 'campo' }; ids = M.idsDaZona(e, ff.zona); }
  for (const id of ids) {
    const o = e.objs[id];
    if (ff && !M.bate(e, o, ff, ctx)) continue;
    if (M.alvoLegal(e, a, { o: id, ts: o.ts }, ctx) && ++c >= n) return true;
  }
  return false;
});
// índices de alvo que os efeitos usam (modal: só os modos escolhidos pedem alvo, CR 601.2c)
const ALVOS_US = new WeakMap<object, number[]>();   // T50: o fx é dado fixo da carta: a lista fica guardada
export const alvosUsados = (fx: Efeito[]): number[] => {
  if (!fx || typeof fx !== 'object') return alvosUsados0(fx);
  let r = ALVOS_US.get(fx); if (!r) ALVOS_US.set(fx, r = alvosUsados0(fx));
  return r;
};
const alvosUsados0 = (fx: Efeito[]) => {
  const s = new Set<any>();
  const anda = (v: any) => {
    if (!v || typeof v !== 'object') return; if (Array.isArray(v)) { v.forEach(anda); return; }
    for (const x of [v.alvo, v.jogAlvo, v.naoAlvo, v.ehAlvo]) if (typeof x === 'number') s.add(x);   // gatilho temporário (Great Train Heist); Avatar's Wrath
    if (typeof v.ev === 'string' && Array.isArray(v.alvos)) return;   // gatilho com alvos próprios (emblema do Tezzeret): escolhe ao disparar (603.3d)
    // reflexo (603.12), habil (Sorin −8) e atv do emblema (Karn −7): alvos próprios
    for (const k in v) if (k !== 'modos' && k !== 'habil' && !(k === 'quando' && v.op === 'reflexo') && !(k === 'atv' && v.op === 'efeitoTemporario')) {
      // a ficha também tem (as habilidades dela, 111.4), mas o resto do token conta: copiaDe {alvo} (Twinflame, 601.2f)
      if (k === 'token' && v.op === 'ficha' && v.token && typeof v.token === 'object') { for (const t in v.token) if (!['gat', 'atv', 'est'].includes(t)) anda(v.token[t]); }
      else anda(v[k]);
    }
  };
  anda(fx);
  return [...s].sort((a, b) => a - b);
};
// quem: 'alvoJogador' ("target player loses 1 life": Blood Artist, Sanguine Bond, Hedron Crab, Liliana) não diz o
// índice; usa o alvo de jogador declarado (f 'jogador'/'oponente'). Sem isso o alvo nunca era escolhido e o efeito sumia.
export const alvosUsadosDe = (d: Dado, fx: Efeito[]) => {
  const s = new Set<number>(alvosUsados(fx));
  if (/"alvoJogador"|"(ctrl|dono)":"alvo"/.test(JSON.stringify(fx || [])))   // "creatures target opponent controls" (Call the Coppercoats); dono: Bojuka Bog
    (d.alvos || []).forEach((a: Alvo, i: number) => { if (a && (a.f === 'jogador' || a.f === 'oponente')) s.add(i); });
  for (const m of JSON.stringify(fx || []).matchAll(/"(ctrl|dono)":"alvo(\d)"/g)) s.add(+m[2]);   // alvoN: o jogador do alvo N (Shadrix Silverquill)
  return [...s].sort((a, b) => a - b);
};
// ---------- custos (CR 118, 601.2f–h, 602.2b) ----------
// campos de topo da carta que o motor lê além dos de sempre (a cobertura pergunta aqui): impostoPorAlvo = CR 601.2f
M.CARTA_OK = new Set(['impostoPorAlvo', 'conjurarSo', 'exilaParaPagar', 'anexadaCopia']);   // exilar-paga.ts; copia-anexo.ts
