// src/motor/estado/leituras.ts — leituras pequenas usadas pelos filtros (estado/filtros.ts) e alvos (pilha/alvos.ts),
// que estão no teto de tamanho (testes/tamanho.test.ts). O M.atacando fica em estado/filtros.ts.
import { M, type AlvoEscolhido, type Atacante, type Combate, type Ctx, type Dado, type Estado, type Estatica, type Obj, type Ref } from '../nucleo';
import { maxX } from '../pilha/custos';
import { afeta } from './base';
import { PERDE_OK } from './estaticas';

/** o objeto está bloqueando neste combate (509.1h; quem saiu do campo saiu do combate, 506.4) */
M.bloqueando = (e: Estado, o: Obj) => (o as any).bloqLKI ??   // bloqLKI: a foto de quem saiu (zonas.ts)
  (e.turno.combate?.atk || []).some((r: Atacante) => r.bloq.some((b: Ref) => b.id === o.id && b.ts === o.ts));
/** "attacking or blocking creature" (Eiganjo): filtro atacando 'ouBloqueando' */
// gatilho pendente de quem saiu do campo: o snap some; "if it was attacking" (Garna) vem do
// combLki (gatilhos.ts, 603.10a)
M.fotoCombate = (e: Estado, ev: any) => ev && !ev.snap && ev.combLki && e.objs[ev.id]
  ? [{ ...e.objs[ev.id], atkLKI: !!ev.combLki.atk, bloqLKI: !!ev.combLki.bloq }] : null;
M.atacaOuBloqueia = (e: Estado, o: Obj) => M.atacando(e, o) || M.bloqueando(e, o);
/** "spell or ability with a single target" (Redirect Lightning, Bolt Bend; 115.7): um alvo só (objeto ou jogador) */
/** "cards in your hand drawn this turn" (Sylvan Library): comprada neste turno e ainda o mesmo objeto (o.compT, gravado em M.comprar) */
M.compradaNoTurno = (e: Estado, o: Obj) => o.zona === 'mao' && !!o.compT && o.compT.t === e.turno.n && o.compT.ts === o.ts;
M.umAlvoSo = (o: Obj, e?: Estado, so?: true | 'permOuJog') => {   // permOuJog: "targets only a single permanent or player" (Chef's Kiss)
  const l = o.pil ? (o.pil.alvos || []).flat().filter((a: AlvoEscolhido) => !!a) : [];
  return l.length === 1 && (so !== 'permOuJog' || l[0].jog !== undefined || (!!e && !!e.objs[l[0].o!] && e.objs[l[0].o!].zona === 'campo'));
};
/** criatura 0/0 que cresce pelo X (Walking Ballista) e só dá para conjurar com X = 0: entra e morre (704.5f). O agente
 *  básico não conjura (com Walk-In Closet ela voltava do cemitério sem parar: fumaça lote 293) */
M.morreComX0 = (e: Estado, j: number, o: Obj, d: Dado) => !!(d.custo && d.custo.x) && !!d.pt && Number(d.pt[1]) === 0
  && maxX(e, j, M.custoComImposto(e, o, d.custo), null, o) < 1;
/** "the total mana value of other spells you've cast this turn" (Call Forth the Tempest): conta {de: 'turno', o: 'vmMagias'} */
M.vmMagiasT = (e: Estado, ctx: any) => { const H = e.jogs[ctx.voce].conjH;
  return H && H.t === e.turno.n ? H.l.filter((m: Obj) => m.id !== ctx.este).reduce((t: number, m: Obj) => t + (M.dadoDe(e, m).vm || 0), 0) : 0; };
/** sacrificar exceto {poderMax}: "chooses any number of creatures they control with total power 4 or less, then sacrifices
 *  all other" (Slaughter the Strong): escolhe uma por vez enquanto a soma cabe; sem exceto (qtd 'tudo'), nenhuma fica */
M.ficamPorPoder = (e: Estado, j: number, cand: number[], ex: any, ask: any) => {
  const fica = new Set<number>(); let soma = 0;
  while (ex) {
    const v = cand.filter(id => !fica.has(id) && soma + M.poder(e, e.objs[id]) <= ex.poderMax); if (!v.length) break;
    const r = ask(j, 'manter', [...v.map(id => ({ a: 'manter', id })), { a: 'pronto' }], { op: 'sacrificar' });
    if (!r || r.a !== 'manter') break; fica.add(r.id); soma += M.poder(e, e.objs[r.id]);
  }
  return { fica: [...fica], sai: cand.filter(id => !fica.has(id)) };
};
/** filtro foraDaCorEscolhida: nem incolor nem SÓ da cor que o controlador escolheu (escolher cor quem cadaAtual → escolha.corDe;
 *  Selective Obliteration: "exile each permanent unless it's colorless or it's only the color its controller chose") */
M.foraDaCor = (e: Estado, o: Obj, ctx: any) => { const c = (M.dadoDe(e, o).cores || '').replace(/[^WUBRG]/g, ''), x = ctx.escolha?.corDe?.[o.ctrl];
  return !!c && !(new Set(c).size === 1 && c[0] === x); };
/** filtro nCores: quantas cores o objeto tem (1 = monocolorido: Emergent Ultimatum; 105.2) */
M.nCores = (d: any) => new Set((d.cores || '').replace(/[^WUBRG]/g, '')).size;
/** filtro cor 'escolhida': a cor que a fonte escolheu ao entrar (Heraldic Banner: "creatures you control of the chosen color") */
M.corEscolhida = (e: Estado, ctx: any) => (e.objs[ctx.este]?.escolha?.cor as string) || '\u0000';
/** proteção de 'foraDaIdentidade': "protection from each color that's not in your commander's color identity" (Commander's Plate) */
M.foraDaId = (e: Estado, alvo: Obj, cores: string) => {
  const ci = e.jogs[alvo.ctrl].ci || ''; return [...cores.replace(/[^WUBRG]/g, '')].some(c => !ci.includes(c)); };
/** conta {de: 'turno', o: 'magias'} com quem/f/junta: quem oponentes|jogadores, f filtro, junta 'maior' = de UM jogador (Mindbreak Trap) */
M.magiasDeOk = (c: any) => [undefined, 'oponentes', 'jogadores'].includes(c.quem) && (!c.f || M.filtroOk(c.f))
  && (!c.junta || (c.junta === 'maior' && !!c.quem));
/** conta {f} o 'nome' junta 'maior': o maior grupo com o mesmo nome ("eight or more artifacts with the same name", Mechanized Production) */
M.maiorMesmoNome = (e: Estado, os: Obj[]) => { const n: Record<string, number> = {};
  for (const x of os) { const k = M.dadoDe(e, x).n || x.n; n[k] = (n[k] || 0) + 1; } return Math.max(0, ...Object.values(n)); };
/** a palavra-chave é antimagia que vale contra a fonte F: sem 'de', contra qualquer uma; com 'de' (cores, como a proteção),
 *  só contra fonte daquelas cores ("hexproof from blue and from black", Veil of Summer; 702.11d) */
// f (filtro contra o OBJETO fonte, como na proteção): "hexproof from monocolored" (Dragonfire Blade: nCores 1) e "from activated
// and triggered abilities" (Volatile Stormdrake: a fonte fora da pilha — mágica é a carta na pilha, habilidade é a permanente)
M.antimagiaVale = (e: Estado, k: any, F?: Obj) => k.k === 'antimagia' && (!k.de || (!!F && M.protKwBate(k.de, M.dadoDe(e, F))))
  && (!k.f || (!!F && M.bateSeguro(e, fonteNaPilha(e, F), k.f, { voce: F.ctrl, este: F.id })));
// 601.2a: a mágica vai à pilha ANTES dos alvos (601.2c); o motor só a move no fim, então quem está sendo conjurado conta como na pilha
const fonteNaPilha = (e: Estado, F: Obj): Obj =>
  e.proc && e.proc.tp === 'conjurar' && e.proc.id === F.id && F.zona !== 'pilha' ? { ...F, zona: 'pilha' } as Obj : F;
/** pode ser alvo de quem controla voce, vindo da fonte F (702.18 manto, 702.11 antimagia) */
M.alcancavel = (e: Estado, o: Obj, voce: number, F?: Obj) => !(M.temKw(e, o, 'manto')
  || (o.ctrl !== voce && M.kwDe(e, o).some((k: any) => M.antimagiaVale(e, k, F)) && !M.ignoraAntimagia(e, o, voce)));   // Nowhere to Run: sem-antimagia.ts
/** efeito temporário que impede anular a mágica o: o da próxima mágica (proximaMagica, t.mag) ou "spells you control can't be
 *  countered this turn" (subst anulada com quem = filtro da mágica, sem proximaMagica: Veil of Summer; 101.2) */
// efTemp sem substituição (dar flashback, incitar, regra de permanentes.ts) não tem subst: lê como lista vazia, como o substsDe (efeitos.ts)
M.efTempInanulavel = (e: Estado, t: any, o: Obj) => (t.subst || []).some((sb: any) => sb.ev === 'anulada' && M.anulaPorOk(e, sb, t.ctrl)
  && (t.mag ? t.mag.id === o.id && t.mag.ts === o.ts : !t.proxMag && M.bate(e, o, { ...sb.quem, zona: 'pilha' }, { voce: t.ctrl })));
/** subst anulada com por (quem anula): "can't be countered by blue or black spells" (Autumn's Veil). Quem anula é a fonte do efeito
 *  que está resolvendo (e.fxFonte, efeitos.ts): a mágica na pilha; habilidade (fonte no campo) ou regra (resguardo, sem fonte) não bate */
M.anulaPorOk = (e: Estado, sb: any, voce: number) => { if (!sb.por) return true;
  const A = e.fxFonte !== undefined ? e.objs[e.fxFonte] : null;
  return !!A && A.zona === 'pilha' && !A.hab && M.bate(e, A, { ...sb.por, zona: 'pilha' }, { voce }); };
/** "Each opponent can cast spells only any time they could cast a sorcery" (Teferi, Time Raveler): est soComoFeitico afeta cadaOponente */
M.soFeitico = (e: Estado, j: number) => M.indiceCampo(e).est.some((id: number) => { const F = e.objs[id];
  return F && F.ctrl !== j && (M.dadoDe(e, F).est || []).some((s: any) => s.modo === 'soComoFeitico' && s.afeta === 'cadaOponente'); });
/** "ponha N cartas …" do op mover sem em: quem move escolhe; até N (qtd {ate}); nomesDiferentes: Eerie Ultimatum */
// mover com em 'todos' + qtd {ate}: "put any number of creature cards milled this way into your hand" (Vivien on the Hunt): quem faz
// escolhe 0..N, uma a uma ('nenhum' para); ctx.pega: o agente leva as de maior VM. Sem qtd {ate}: todas.
M.escolherEntre = (e: Estado, ask: any, f: any, ctx: any, ids: number[]): number[] => {
  const ate = f.qtd && typeof f.qtd === 'object' && Object.keys(f.qtd).length === 1 && 'ate' in f.qtd;
  if (!ate || !f.em || typeof f.em !== 'object' || !('todos' in f.em) || ![undefined, 'voce'].includes(f.quem)) return ids;
  const q = f.qtd.ate, lim = q === 'qualquer' ? Infinity : q === 'X' ? ctx.x || 0 : typeof q === 'number' ? q : M.qtd(e, q, ctx) ?? 0;
  return M.escolherN(ask, ctx.voce, 'escolherCarta', ids, Math.min(lim, ids.length), { podeMenos: true, ctx: { op: 'mover', para: f.para, pega: true } });
};
M.escolherMover = (e: Estado, ask: any, j: number, cand: number[], nq: number, f: any, ctx?: any): number[] =>
  f.cadaPaga ? M.cadaPaga(e, ask, j, cand, nq, f, ctx) : f.vmTotal !== undefined ? M.porVmTotal(e, ask, j, cand, nq, f, ctx)
  : M.escolherN(ask, j, 'escolherCarta', cand, nq,
  { podeMenos: !!f.qtd && typeof f.qtd === 'object' && 'ate' in f.qtd, ctx: { op: 'mover', para: f.para, ...(f.decide ? { contra: true } : {}) },
    ...(f.nomesDiferentes ? { distinto: (id: number) => e.objs[id].n } : {}) });
// vmTotal: "up to two creature cards with total mana value 4 or less" (Lively Dirge): uma por vez, só as que ainda cabem
// buscar também (Protean Hulk); o teto pode ser contado
M.porVmTotal = (e: Estado, ask: any, j: number, cand: number[], nq: number, f: any, ctx?: any, tipo = 'escolherCarta') => {
  const r: number[] = []; let soma = 0;
  const lim = typeof f.vmTotal === 'number' ? f.vmTotal : M.qtd(e, f.vmTotal, ctx || {}) ?? 0; const vm = (id: number) => M.dadoDe(e, e.objs[id]).vm || 0;
  while (r.length < nq) {
    const v = cand.filter(id => !r.includes(id) && soma + vm(id) <= lim); if (!v.length) break;
    const [id] = M.escolherN(ask, j, tipo, v, 1, { podeMenos: true, ctx: { op: 'mover', para: f.para } }); if (id === undefined) break;
    r.push(id); soma += vm(id);
  }
  return r;
};
/** quantos objetos batem f, contando até o teto: no campo para nele (T23: mil Scute Swarm contando terrenos a cada gatilho) */
M.contaAte = (e: Estado, f: any, ctx: any, teto: number) => {
  if ((f.zona || 'campo') !== 'campo') return M.objetosQue(e, f, ctx).length;
  let c = 0; const ff = { ...f, zona: 'campo' };
  for (const id of e.campo) if (M.bate(e, e.objs[id], ff, ctx) && ++c >= teto) break;
  return c;
};
/** 205.4e: instantânea/feitiço lendário só com criatura ou planeswalker lendário seu no campo (comandante no comando não conta) */
const ehLenda = (e: Estado, o: Obj) => (M.dadoDe(e, o).super || []).includes('Legendary');
M.lendaSemBase = (e: Estado, j: number, o?: Obj) => !!o && ehLenda(e, o)
  && (M.temTipo(e, o, 'Sorcery') || M.temTipo(e, o, 'Instant'))
  && !e.campo.some(id => { const F = e.objs[id];
    return F.ctrl === j && ehLenda(e, F) && (M.temTipo(e, F, 'Creature') || M.temTipo(e, F, 'Planeswalker')); });
/** proteção (702.16a): o "de" bate com a fonte? cor (W/U/B/R/G; várias = "each of that creature's colors"), 'C' = incolor
 *  (105.2c: fonte sem cor; Giver of Runes), tipo de carta (Serra's Emissary) ou subtipo (Dog, Rat) */
M.protKwBate = (de: string, fd: Dado) => {
  if (de === 'C') return !(fd.cores || '').replace(/[^WUBRG]/g, '');
  if (/^[WUBRG]+$/.test(de)) return [...de].some(c => (fd.cores || '').includes(c));
  return (fd.tipos || []).includes(de) || (fd.sub || []).includes(de);
};
/** o "as long as …" de uma estática (s.se) lida fora das camadas (terrenos por turno, tetos): sem se vale; condição que não lê, não vale */
M.estSeOk = (e: Estado, s: Estatica, ctx: Ctx) => { if (!s.se) return true; try { return M.condicao(e, s.se, ctx); } catch (_) { return false; } };
// contas de ataque (de 'combate' e 'turno', contagem.ts); saiu de estado/filtros.ts (teto de tamanho)
M.contaAtaque = (e: Estado, conta: string, voce: number) => {
  // quem entrou atacando não "atacou" (508.4)
  const C: Combate | null = e.turno.combate, hist: Atacante[] = (e.turno.ataques || []).filter((r: Atacante) => !r.entrou);
  if (conta === 'atacantes') return C ? C.atk.filter(r => M.emCombate(e, r)).length : 0;
  if (conta === 'atacantesEmVoce') return (C ? C.atk : hist).filter(r => r.def === voce).length;
  // os oponentes que você atacou neste combate (jogador, não planeswalker): corpo-a-corpo (702.121a); NoTurno: o turno todo (Battlefront)
  if (conta === 'oponentesAtacados') return new Set((C ? C.atk : [])
    .filter(r => r.alvo && r.alvo.jog !== undefined && r.alvo.jog !== voce && e.objs[r.id] && e.objs[r.id].ctrl === voce).map(r => r.alvo.jog)).size;
  if (conta === 'oponentesAtacadosNoTurno') return new Set(hist.filter(r => r.j === voce && r.jog != null && r.jog !== voce).map(r => r.jog)).size;
  return hist.filter(r => r.j === voce).length;
};

// 613.4d (camada 7d): "switch this creature's power and toughness until end of turn" (Wandering Fumarole) = efeito temporário
// {trocaPR, ids} (op trocarPR, fx/animar.ts); trocar de novo destroca (ímpar = trocado). Sem e.efTemp não custa nada
M.trocaPR = (e: Estado, o: Obj) => {
  if (!e.efTemp || !e.efTemp.length) return false; let n = 0;
  for (const t of e.efTemp) if (t.trocaPR && t.ids.some((r: any) => r.id === o.id && r.ts === o.ts)) n++;
  return n % 2 === 1;
};
// 613.1f + 611.2c: "All creatures lose all abilities until end of turn" (Final Showdown) é um efeito temporário (e.efTemp) com a
// estática tiraTudo; vale para as que estavam no campo na resolução (_presos, gravado em fx/temporario.ts) — emblema não
// prende (114.4: é habilidade estática do emblema). Devolve o timestamp do efeito mais novo que tira as habilidades de o (0 = nenhum).
M.perdaTempTs = (e: Estado, o: Obj) => {
  let P = 0;
  for (const t of e.efTemp || []) {
    if (t.ts <= P) continue;
    const F = t._F || (t._F = { id: -1, ctrl: t.ctrl, ts: t.ts, n: t.n });
    if (t.est.some((s: Estatica) => PERDE_OK(s) && (s._presos ? M.tempTem({ ids: s._presos }, o) : afeta(e, F, s, o, { voce: t.ctrl, este: -1 })))) P = t.ts;
  }
  return P;
};
// 606.3 + "you may activate loyalty abilities of [this] on any player's turn any time you could cast an instant": est
// 'lealdadeInstantanea' afeta 'este' (Teferi, Master of Time; com se: The Wandering Emperor no turno em que entrou) ou, do
// jogador, afeta 'voce' num efeito/emblema (Teferi, Temporal Archmage −10). Segue uma por turno por permanente (lealTurno)
M.lealInstantanea = (e: Estado, o: Obj, j: number) => {
  const vale = (s: Estatica) => s.modo === 'lealdadeInstantanea' && s.afeta === 'este' && (!s.se || M.condicao(e, s.se, { voce: j, este: o.id }));
  if ((M.dadoDe(e, o).est || []).some(vale)) return true;
  return (e.efTemp || []).some((t: any) => t.ctrl === j && t.est.some((s: Estatica) => s.modo === 'lealdadeInstantanea' && s.afeta === 'voce'));
};
/** a velocidade (feitiço, ou instantânea pela est) e o limite de uma por turno por permanente (lealdadeDuas: Oath of Teferi) */
M.lealPode = (e: Estado, o: Obj, j: number) => (M.velFeitico(e, j) || M.lealInstantanea(e, o, j))
  && !(o.lealTurno === e.turno.n && (o.lealN || 1) >= (M.estSeu(e, j, 'lealdadeDuas') ? 2 : 1) + M.lealExtraN(e, o));   // + lealdadeExtra (The Chain Veil)
/** est foraDoCampo: "as long as Grist isn't on the battlefield, it's a 1/1 Insect creature in addition to its other types" (604.3):
 *  vale na mão, no grimório, na pilha, no cemitério, no exílio e no comando; guardado por dado */
const PROPRIO = new WeakMap<object, any>();
M.proprioFora = (d: any) => {
  const s = d?.est?.find((x: Estatica) => x.modo === 'foraDoCampo'); if (!s) return d;
  let r = PROPRIO.get(d);
  if (!r) PROPRIO.set(d, (r = { ...d, tipos: [...new Set([...d.tipos, ...(s.tipo || [])])], sub: [...new Set([...(d.sub || []), ...(s.sub || [])])],
    pt: [s.pBase, s.rBase] }));
  return r;
};
