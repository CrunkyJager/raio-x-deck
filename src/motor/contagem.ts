// src/motor/contagem.ts — UMA forma de contar (Felipe 27/11: "reestruturar as contagens numa só").
// Antes: um nome por combinação (poderDoAlvo, vmDoEvento, maiorDescarte, somaPoder…), cada carta nova criava outro.
// Agora a quantidade é  {conta: {de, o, junta?, marc?, cores?}, mult?, soma?, divCima?, metade?}:
//   de    = DE QUEM/ONDE se conta: 'este' | {alvo:N} | 'evento' | 'sacrificadas' | 'exiladasCusto' | 'lembradas' | 'cada' | {f: filtro} | 'atacado'
//           | 'voce' | 'oponentes' | 'jogadores' | 'turno' | 'combate' | 'X' | 'resultado' | 'moedas' | 'se' | 'escolhido'
//   o     = O QUE se lê: 'quantos' | 'poder' | 'resist' | 'vm' | 'cores' | 'marcadores' (marc = tipo) | 'vida' | 'mao'
//           | 'grimorio' | 'devocao' (cores) | 'magias' | 'descartes' | 'ataques' | 'atacantes' | 'atacantesEmVoce' | 'dano'
//           | 'tipos' (junta 'diferentes': delirium) | 'resolucoesDestaHab' (de 'turno': Omnath) | 'poderAcimaDeste' (de {alvo:N}) …
//   junta = como junta vários: 'soma' | 'maior' (resist: Abzan Monument) | 'diferentes' | 'maiorPorDono' (sem junta = quantos / o valor do único)
// Nomes velhos: traduzQtd() (contagens-converte.mjs; cartas-rx.js saiu na T45); banco próprio só no novo (esquema).
import { M, type AlvoEscolhido, type Atacante, type Contagem, type Ctx, type Estado, type Evento, type Obj, type Quantidade, type Ref } from './nucleo';
import { traduzQtd, nova, NOMES_VELHOS, PROPS_VELHOS } from './contagem-antiga';
export { traduzQtd } from './contagem-antiga';
// o motor recebe a mesma qtd milhares de vezes: traduz uma vez só por objeto
const CACHE = new WeakMap(); const DO_JOG = ['vida', 'mao', 'grimorio', 'cemiterio'];   // de 'cada': o que se lê do jogador da vez
M.qn = (q: Quantidade) => {
  if (!q || typeof q !== 'object' || !('conta' in q || 'ate' in q) || nova(q.conta)) return q;
  let v = CACHE.get(q); if (v === undefined) { try { v = traduzQtd(q); } catch (_) { v = q; } CACHE.set(q, v); }
  return v;
};
M.traduzQtd = traduzQtd; M.NOMES_VELHOS = NOMES_VELHOS; M.PROPS_VELHOS = PROPS_VELHOS;
// ---------- o que o motor sabe contar, por lugar ----------
// 'est' = habilidade estática/CDA/mana (sem evento nem alvo); 'cond' = condição e as leituras de M.qtd; 'efeito' = tudo
const temF = (c: Contagem) => !!c.de && typeof c.de === 'object' && 'f' in c.de && Object.keys(c.de).length === 1;
const temAlvo = (c: Contagem) => !!c.de && typeof c.de === 'object' && Number.isInteger(c.de.alvo) && Object.keys(c.de).length === 1;
const chaves = (c: Contagem, ks: string[]) => Object.keys(c).every(k => ['de', 'o', ...ks].includes(k));
const DO_CONJ: Record<string, (string | undefined)[]> = { quantos: [undefined, 'maiorPorDono', 'controladores'], poder: ['soma', 'maior', 'ultimo'], resist: ['soma', 'maior', 'ultimo'], vm: ['soma', 'maior', 'repetidas'], cores: ['diferentes'], tipos: ['diferentes'], nome: ['diferentes', 'maior'], marcadores: ['soma'] };
function base(c: Contagem) {   // o que existe hoje no motor, sem olhar o lugar
  const o = c.o, j = c.junta;
  if (temF(c)) return M.filtroOk(c.de.f) && !!DO_CONJ[o] && DO_CONJ[o].includes(j) && (j === 'repetidas' ? chaves(c, ['junta', 'ate']) && (c.ate === undefined || Number.isInteger(c.ate)) : o === 'marcadores' ? chaves(c, ['junta', 'marc']) && (c.marc === undefined || (typeof c.marc === 'string' && !!c.marc)) : chaves(c, ['junta']));
  if (temAlvo(c)) return o === 'marcadores' ? chaves(c, ['marc']) && typeof c.marc === 'string' && !!c.marc   // do jogador alvo (veneno: Vraska −9)
    : ['poder', 'resist', 'vm', 'cores', 'grimorio', 'mao', 'cemiterio', 'vida', 'vidaPerdida', 'manaGasta', 'poderAcimaDeste'].includes(o) && chaves(c, []);
  switch (c.de) {
    case 'este': return o === 'marcadores' ? chaves(c, ['marc']) && (c.marc === undefined || typeof c.marc === 'string') : o === 'manaGasta' && c.cores !== undefined ? chaves(c, ['cores']) && /^[WUBRGC]+$/.test(c.cores) : ['poder', 'resist', 'kicker', 'manaGasta', 'coresPagas', 'maiorPoderConj', 'tiposMarcador'].includes(o) && chaves(c, []);   // tiposMarcador: 'each kind of counter on it' (122.1); kicker: quantas vezes pagou o chute (multikicker, 702.33c)
    case 'voce': return o === 'devocao' || o === 'reserva' ? chaves(c, ['cores']) && (o === 'reserva' ? /^[WUBRGC]+$/ : /^[WUBRG]+$/).test(c.cores || '')
      : o === 'marcadores' ? chaves(c, ['marc']) && typeof c.marc === 'string' && !!c.marc : ['mao', 'grimorio', 'vida', 'vidaInicial', 'tentacoes', 'cores', 'turnos', 'comandanteConjurado', 'masmorrasCompletas'].includes(o) && chaves(c, []);   // turnos: quantos turnos seus já começaram, o atual incluído (Starting Town)   // cores: da identidade dos seus comandantes (903.4; War Room)
    case 'turno': if (o === 'entraram' || o === 'sacrificadas') return chaves(c, ['f']) && (c.f === undefined || M.filtroOk(c.f));   // os que entraram no campo neste turno (filtro f)
      if (o === 'excesso') return chaves(c, ['quem']) && (c.quem === undefined || c.quem === 'oponentes');   // objetos (criatura/planeswalker) que levaram dano excedente (120.10)
      return ['vidaPerdida', 'compras'].includes(o) ? chaves(c, ['quem', 'junta']) && (c.quem === undefined || c.quem === 'cadaAtual' || (c.quem === 'doEvento' && o === 'vidaPerdida') ? j === undefined : (c.quem === 'oponentes' || c.quem === 'jogadores') && (j === 'soma' || j === 'maior' || j === 'quantos'))
      : o === 'magias' && (c.quem || c.f) ? chaves(c, ['quem', 'f', 'junta']) && M.magiasDeOk(c)   // leituras.ts
      : o === 'cartasAoCemiterio' ? chaves(c, ['quem']) && (c.quem === undefined || c.quem === 'encantado' || c.quem === 'cadaAtual')   // de qualquer zona (Fraying Sanity)
      : ['magias', 'vmMagias', 'morreram', 'descartes', 'ataques', 'vidaGanha', 'resolucoesDestaHab', 'oponentesAtacados', 'oponentesAtacadosNoTurno', 'oponentesDanoCombate', 'aoCemiterio', 'energiaPaga', 'terrenosJogados', 'danoForaCombateOponentes', 'doCampoAoCemiterio'].includes(o) && chaves(c, []);   // aoCemiterio: cartas suas que foram da mão/grimório ao cemitério (Welcome the Dead)
    case 'combate': return ['atacantes', 'atacantesEmVoce'].includes(o) && chaves(c, []);
    case 'atacado': return o === 'marcadores' ? chaves(c, ['marc']) && typeof c.marc === 'string' && !!c.marc : o === 'vida' && chaves(c, []);   // o jogador defensor (Nightkin Ambusher: rad; Preacher: vida)
    case 'oponentes': if (o === 'vida') return j === 'maior' && chaves(c, ['junta']);   // "no opponent has more life" (Guild Artisan)
      return o === 'quantos' || o === 'maoVazia' ? chaves(c, []) : o === 'cemiterio' && chaves(c, ['min']) && Number.isInteger(c.min);   // Blackbloom; maoVazia
    case 'jogadores': return o === 'quantos' ? chaves(c, []) : o === 'marcadores' ? chaves(c, ['marc', 'junta']) && typeof c.marc === 'string' && !!c.marc && c.junta === 'soma' : o === 'cemiterio' ? chaves(c, ['min']) && Number.isInteger(c.min)   // "each graveyard with seven or more cards" (Master of Lake-town)
      : ((o === 'vida' && j === 'maior') || ((o === 'grimorio' || o === 'mao') && j === 'menor')) && chaves(c, ['junta']);   // Preacher; Shelldock; Aclazotz
    case 'X': case 'resultado': case 'moedas': case 'dado': case 'dadoOutro': case 'equipada':   // equipada: a presa à fonte (ultima-info.ts)
      return chaves(c, []) && (c.de === 'equipada' ? o === 'poder' || o === 'resist' : o === undefined);
    case 'custo': return o === 'marcadores' && chaves(c, []);   // os marcadores tirados no custo ("that much damage", Arcee)
    case 'lembradas': return M.lembradasOk(o, j, c) && chaves(c, ['junta', 'f']);   // fx/extra.ts
    case 'evento': if (o === 'alvos') return chaves(c, ['f']) && !!c.f && M.filtroOk(c.f);   // "that many": quantos alvos da mágica do evento batem no filtro (Arcee)
      return o === 'poder' && j === 'soma' ? chaves(c, ['junta']) : o === 'marcadores' ? chaves(c, ['marc']) && (c.marc === undefined || (typeof c.marc === 'string' && !!c.marc))
      : ['quantos', 'vida', 'dano', 'poder', 'resist', 'vm', 'cores', 'mao', 'jogadores', 'manaGasta', 'valorX', 'vezesDoComando', 'dado', 'coresPagas'].includes(o) && chaves(c, []);   // coresPagas: as cores gastas na mágica do evento (sunburst dado pela Lux Artillery, 702.44)   // dado: o número que saiu no rolaDado (Vexing Puzzlebox)   // poder+soma: o lote do "uma ou mais morrem" (Skullspore Nexus)
    case 'tipoMaisComum': case 'escolhido': return chaves(c, []) && (o === undefined || (c.de === 'escolhido' && o === 'maior'));
    case 'sacrificadas': case 'desanexadas': case 'exiladasCusto': return M.sacContaOk(c, chaves);   // fx/extra.ts
    case 'viradas': case 'reveladas': return (o === 'poder' || (c.de === 'reveladas' && o === 'vm')) && j === 'soma' && chaves(c, ['junta']);
    case 'cada': return o === 'marcadores' ? chaves(c, ['marc']) && typeof c.marc === 'string' : o === 'anexos' || o === 'mesmoNome' ? chaves(c, ['f']) && (!c.f || M.filtroOk(c.f)) : ['vida', 'mao', 'grimorio', 'cemiterio', 'poder', 'poderBase', 'resist', 'ataques', 'tipoEmComum'].includes(o) && chaves(c, []);   // ataques: quantas vezes o objeto da vez atacou neste turno (Moraug)   // poder/resist: o objeto da vez (Unnatural Growth)
  } return false;
}
// estática: só o que não depende de evento/alvo/efeito anterior (é o CONTA_EST + PROP_EST de antes)
function estOk(c: Contagem) {
  if (temF(c)) return true;
  if (c.de === 'voce') return ['mao', 'grimorio', 'vida', 'vidaInicial', 'devocao', 'reserva', 'tentacoes', 'marcadores', 'cores', 'turnos', 'comandanteConjurado', 'masmorrasCompletas'].includes(c.o);   // marcadores: os do jogador (rad, energia…)
  if (c.de === 'turno') return ['magias', 'morreram', 'compras', 'vidaGanha', 'vidaPerdida', 'excesso', 'aoCemiterio', 'cartasAoCemiterio', 'energiaPaga', 'terrenosJogados', 'oponentesDanoCombate', 'oponentesAtacadosNoTurno', 'danoForaCombateOponentes', 'doCampoAoCemiterio'].includes(c.o);   // vidaPerdida (30/11): faltava, a condição "lost life this turn" lia null e nunca valia (Knight of the Ebon Legion, Bloodchief/Luminarch Ascension)
  if (c.de === 'este') return c.o === 'marcadores' || c.o === 'manaGasta' || c.o === 'tiposMarcador';   // manaGasta: a gasta para conjurar este (Mockingbird)
  if (c.de === 'cada') return c.o === 'ataques' || c.o === 'tipoEmComum' || c.o === 'anexos' || c.o === 'mesmoNome' || c.o === 'marcadores';   // anexos: presos ao afetado (Bruenor)   // tipoEmComum: Coat of Arms   // na estática, 'cada' = o objeto afetado (camadas põem ctx.cadaObj)
  return c.de === 'oponentes' || c.de === 'jogadores' || c.de === 'tipoMaisComum';   // tipoMaisComum: só o campo de agora (mana da White Lotus Tile)
}
/** a conta (já nova) é jogável neste lugar? */
M.contaOk = (c: Contagem, onde: 'efeito' | 'est' | 'cond' = 'efeito') => {
  if (!nova(c) || !base(c)) return false;
  if (onde === 'efeito') return true; if (estOk(c)) return true;
  return onde === 'cond' && (c.de === 'atacado' || ['sacrificadas', 'exiladasCusto', 'X', 'escolhido'].includes(c.de) || c.de === 'custo' || c.de === 'resultado' || c.de === 'moedas' || c.de === 'dado' || c.de === 'dadoOutro' || c.de === 'reveladas' || temAlvo(c) || (c.de === 'este' && (c.o === 'poder' || c.o === 'resist' || c.o === 'kicker')) || (c.de === 'lembradas' && (c.junta === undefined || c.junta === 'repetidas')) || (c.de === 'evento' && (c.o === 'quantos' || c.o === 'dado' || c.o === 'dano' || c.o === 'mao' || (c.o === 'marcadores' && !!c.marc) || c.o === 'vm' || c.o === 'manaGasta' || c.o === 'poder')) || c.de === 'combate' || c.de === 'cada' || (c.de === 'turno' && (c.o === 'ataques' || c.o === 'sacrificadas' || c.o === 'resolucoesDestaHab' || c.o === 'entraram' || c.o === 'vidaGanha')));
};
M.contaEstOk = (c: Contagem) => M.contaOk(c, 'est');

// ---------- contar ----------
const TIPOS_CARTA = new Set(['Artifact', 'Battle', 'Creature', 'Enchantment', 'Instant', 'Kindred', 'Tribal', 'Land', 'Planeswalker', 'Sorcery']);
const coresN = (s?: string) => new Set((s || '').replace(/[^WUBRG]/g, '')).size;
const vidaEv = (ev: Evento) => ev.ev === 'ganhaVida' || ev.ev === 'perdeVida';
/** valor cru da conta (sem mult/soma). ctx.lki presente = dentro de um efeito (alvos e 'este' pelo LKI, CR 608.2h) */
M.contar = (e, c, ctx: any = {}) => {
  const o = c.o, L = ctx.lki; if (temF(c)) {
    const os = M.objetosQue(e, c.de.f, ctx); if (c.junta === 'ultimo') return M.contarUltimo(e, o, os);   // Duplicant: estado/pt-base.ts
    if (o === 'quantos') return c.junta ? Math.max(0, ...e.jogs.map((_, j) => os.filter(x => x.ctrl === j).length)) : os.length;   // maiorPorDono
    if (o === 'tipos') return new Set(os.flatMap(x => (M.dadoDe(e, x).tipos || []).filter((t: string) => TIPOS_CARTA.has(t)))).size;   // delirium (CR 700.x: tipos de card)
    if (o === 'nome') return c.junta === 'maior' ? M.maiorMesmoNome(e, os) : new Set(os.map(x => M.dadoDe(e, x).n || x.n)).size;
    if (o === 'resist') return os.reduce((m, x) => c.junta === 'maior' ? Math.max(m, M.resistencia(e, x)) : m + Math.max(0, M.resistencia(e, x)), 0);
    if (o === 'cores') return new Set(os.flatMap(x => (M.dadoDe(e, x).cores || '').replace(/[^WUBRG]/g, '').split('')).filter(Boolean)).size;
    if (o === 'marcadores') return os.reduce((s, x) => s + M.marcadoresDe(x, c.marc), 0); if (o === 'vm') return c.junta === 'repetidas' ? M.vmRepetidas(os.map(x => M.dadoDe(e, x).vm || 0), c.ate ?? Infinity) : c.junta === 'soma' ? os.reduce((s, x) => s + (M.dadoDe(e, x).vm || 0), 0) : os.reduce((m, x) => Math.max(m, M.dadoDe(e, x).vm || 0), 0);
    return c.junta === 'soma' ? os.reduce((s, x) => s + Math.max(0, M.poder(e, x)), 0) : os.reduce((m, x) => Math.max(m, M.poder(e, x)), 0);
  }
  if (temAlvo(c)) {
    const i = c.de.alvo, T = o === 'vidaPerdida' && e.jogs[M.jogsAlvo(e, i, ctx)[0]]?.perdT; if (o === 'vidaPerdida') return T?.t === e.turno.n ? T.n : 0;
    if (o === 'vida' || o === 'grimorio' || o === 'mao' || o === 'cemiterio' || (o === 'marcadores' && c.marc && ctx.alvos && M.jogsAlvo(e, i, ctx).length)) { const jj = M.jogsAlvo(e, i, ctx)[0], P = jj === undefined ? null : e.jogs[jj]; return !P ? 0 : o === 'vida' ? P.vida : o === 'marcadores' ? (c.marc === 'poison' ? P.veneno || 0 : (P.marc || {})[c.marc] || 0) : P.zonas[o as 'mao' | 'grimorio' | 'cemiterio'].length; }   // cemiterio; marcadores do jogador alvo (Vraska −9: veneno)
    const a = L && L.alvos && L.alvos[i] && L.alvos[i][0];
    if (o === 'poderAcimaDeste') {                  // "If that creature has greater power than this creature, … equal to the difference" (Conformer Shuriken); 0 se não for maior
      const ob = e.objs[ctx.este], este = ob && ob.zona === 'campo' ? M.lkiDe(e, ob) : L && L.este;
      return a && este ? Math.max(0, a.poder - este.poder) : 0;
    }
    return a ? M.alvoAgora(e, ctx, i, o, c.marc) ?? a[o] ?? 0 : 0;   // manaGasta: a mana gasta para conjurar a mágica alvo (LKI na pilha, Mana Sculpt)
  }
  const J = e.jogs[ctx.voce];
  switch (c.de) {
    case 'este': {
      const ob = e.objs[ctx.este];
      const este = !L ? ob : ob && ob.zona === 'campo' ? M.lkiDe(e, ob) : L.este;
      if (o === 'kicker') {                       // vezes que o chute foi pago: na pilha o.pil.opc / ctx.opc; no campo o conjCom guardado ao entrar
        const q = ctx.opc && ctx.opc.chute !== undefined ? ctx.opc.chute : ob && ob.zona === 'pilha' && ob.pil && ob.pil.opc ? ob.pil.opc.chute : ob && ob.conjCom ? ob.conjCom.kicker : 0;
        return q === true ? 1 : typeof q === 'number' ? q : 0;
      } if (o === 'maiorPoderConj') return (e.objs[ctx.item]?.pil as any)?.maiorPoder || 0;   // "as you cast this spell" (Lifestream's Blessing)
      if (o === 'coresPagas' || c.cores) return M.gastoDeEste(ob, L, c.cores); if (!este) return 0;   // convergir, adamante (mira.ts)
      if (o === 'tiposMarcador') return Object.values<any>(este.marc || {}).filter(n => n > 0).length;   // tipos distintos (Blitzball Stadium)
      if (o === 'marcadores') return M.marcadoresDe(este, c.marc);
      if (!L && (o === 'poder' || o === 'resist')) return o === 'poder' ? M.poder(e, ob) : M.resistencia(e, ob);   // fora da resolução (condição do gatilho): o de agora
      return este[o];
    }
    case 'voce': if (o === 'mao') return J.zonas.mao.length;
      if (o === 'grimorio') return J.zonas.grimorio.length;
      if (o === 'vida') return J.vida; if (o === 'comandanteConjurado') return Object.values<number>(J.imposto || {}).reduce((t, n) => t + n, 0);   // 903.8
      if (o === 'vidaInicial') return J.vidaInicial ?? 40;   // 103.4: a vida com que começou (Angel of Destiny)
      if (o === 'devocao' || o === 'reserva') return o === 'reserva' ? M.naReserva(J, c.cores) : M.devocao(e, ctx.voce, c.cores);   // Omnath
      if (o === 'tentacoes' || o === 'turnos') return o === 'turnos' ? J.turnos || 0 : (J.anel && J.anel.n) || 0;
      if (o === 'masmorrasCompletas') return new Set(J.completas || []).size;   // "differently named dungeon you've completed" (309.7, Ellywick)
      if (o === 'cores') return coresN(J.ci);   // "the number of colors in your commanders' color identity" (903.4)   // "the Ring has tempted you N or more times this game" (701.54d)
      return c.marc === 'poison' ? J.veneno || 0 : (J.marc || {})[c.marc] || 0;   // "for each experience counter you have" (122.1)
    case 'turno':
      if (o === 'magias') return !c.quem && !c.f ? M.magiasT(e, ctx) : (c.quem ? M.vivos(e).filter(x => c.quem === 'jogadores' || x !== ctx.voce) : [ctx.voce])
        .reduce((t, x) => { const H = e.jogs[x].conjH, n = H && H.t === e.turno.n ? H.l.filter((m: Obj) => !c.f || M.bate(e, m, c.f, ctx)).length : 0;
          return c.junta === 'maior' ? Math.max(t, n) : t + n; }, 0);   // maior: o oponente que mais conjurou (Mindbreak Trap)
      if (o === 'entraram') { const R = e.turno.entraram; if (!R || R.t !== e.turno.n) return 0; const { zona, ...f } = c.f || {}; return R.l.filter((x: Obj) => M.bate(e, x, f, ctx)).length; }   // como era ao entrar (Éowyn, Shieldmaiden)
      if (o === 'energiaPaga') { const D = J.enT; return D && D.t === e.turno.n ? D.n : 0; }   // paga ou perdida (masmorras.ts marcadorJogador)
      if (o === 'descartes' || o === 'terrenosJogados') { const D = o === 'descartes' ? J.descT : (J as any).terrJT; return D && D.t === e.turno.n ? D.n : 0; }
      if (o === 'cartasAoCemiterio') { const jj = c.quem === 'encantado' ? M.encantadoDe(e, ctx) : c.quem === 'cadaAtual' ? ctx.cadaAtual ?? ctx.voce : ctx.voce; const D = jj === undefined ? null : e.jogs[jj].cemTodasT; return D && D.t === e.turno.n ? D.n : 0; }   // estado.ts M.mover
      if (o === 'aoCemiterio' || o === 'doCampoAoCemiterio') { const D = o === 'aoCemiterio' ? J.cemT : e.turno.campoCem; return D?.t === e.turno.n ? D.n : 0; }
      if (o === 'vidaGanha') { const D = J.vgT; return D && D.t === e.turno.n ? D.n : 0; } if (o === 'morreram') return M.mortesT(e);   // fx/extra.ts
      if (o === 'resolucoesDestaHab') return ctx.resHab || 0; if (o === 'vmMagias') return M.vmMagiasT(e, ctx);   // leituras.ts
      if (o === 'excesso') {   // "if a creature or planeswalker an opponent controlled was dealt excess damage this turn" (Rith)
        const de = (jj: number) => { const T = e.jogs[jj].excT; return T && T.t === e.turno.n ? T.n : 0; };
        return c.quem === 'oponentes' ? e.jogs.map((_, jj) => jj).filter(jj => jj !== ctx.voce).reduce((t, jj) => t + de(jj), 0) : de(ctx.voce);
      }
      if (o === 'vidaPerdida' || o === 'compras') {   // de você, do jogador da vez (cadaAtual, no repetirCada) ou dos oponentes (soma/maior)
        const de = (jj: number) => { const T = o === 'vidaPerdida' ? e.jogs[jj].perdT : e.jogs[jj].compT; return T && T.t === e.turno.n ? T.n : 0; };
        // jogadores: você e os oponentes ("if a player lost 4 or more life this turn", Knight of the Ebon Legion)
        if (c.quem === 'oponentes' || c.quem === 'jogadores') { const v = M.vivos(e).filter(x => c.quem === 'jogadores' || x !== ctx.voce).map(de); return c.junta === 'quantos' ? v.filter(n => n > 0).length : c.junta === 'soma' ? v.reduce((a, b) => a + b, 0) : Math.max(0, ...v); }   // quantos: Reaper's Scythe
        const jj = M.jogDaConta(c, ctx); return jj === undefined ? 0 : de(jj);   // qtd-diferenca.ts
      }
      if (o === 'sacrificadas') { const S = J.sacT; return S && S.t === e.turno.n ? S.l.filter((x: Obj) => !c.f || M.bate(e, x, { ...c.f, zona: 'campo' }, ctx)).length : 0; }   // as que você sacrificou neste turno (LKI; Elanor Gardner)
      if (o === 'vidaGanha') { const D = J.vgT; return D && D.t === e.turno.n ? D.n : 0; }     // "life you gained this turn" (Gwaihir, Gollum)
      // corpo-a-corpo (702.121a): os oponentes que você atacou com criatura neste combate (jogador, não planeswalker), na resolução
      if (o === 'danoForaCombateOponentes') return M.vivos(e).reduce((s: number, j: number) => s + (j !== ctx.voce && e.jogs[j].danoT?.t === e.turno.n ? e.jogs[j].danoT.nc || 0 : 0), 0);   if (o === 'oponentesDanoCombate') return M.vivos(e).filter(j => j !== ctx.voce && e.jogs[j].danoT?.t === e.turno.n && e.jogs[j].danoT.comb).length;   if (o === 'oponentesAtacados') return new Set(((e.turno.combate || {}).atk || []).filter((r: Atacante) => r.alvo && r.alvo.jog !== undefined && r.alvo.jog !== ctx.voce && e.objs[r.id] && e.objs[r.id].ctrl === ctx.voce).map((r: Atacante) => r.alvo.jog)).size;   // "the second time this ability has resolved this turn" (contando esta)
      return M.contaAtaque(e, o === 'oponentesAtacadosNoTurno' ? o : 'ataquesNoTurno', ctx.voce);   // NoTurno: Battlefront (filtros.ts)
    case 'combate': return M.contaAtaque(e, o, ctx.voce);   // oponentesAtacados: corpo-a-corpo (702.121a)
    case 'atacado': {                                                       // o jogador defensor: do evento (ataca) ou de quem bloqueia (combate.ts)
      const dj = ctx.ev ? ctx.ev.def ?? (ctx.ev.ev === 'dano' ? ctx.ev.jog : undefined) : undefined;   // no dano a jogador: quem levou (Vexing Radgull: "that player")
      const D = dj !== undefined ? e.jogs[dj] : null; if (!D) return 0;
      if (o === 'vida') return D.vida;
      return c.marc === 'poison' ? D.veneno || 0 : (D.marc || {})[c.marc] || 0;
    }
    case 'oponentes': if (o === 'vida') return Math.max(-Infinity, ...M.vivos(e).filter(j => j !== ctx.voce).map(j => e.jogs[j].vida));
      return M.vivos(e).filter(j => j !== ctx.voce && (o === 'maoVazia' ? !e.jogs[j].zonas.mao.length
        : o !== 'cemiterio' || e.jogs[j].zonas.cemiterio.length >= c.min)).length;
    case 'jogadores': if (o === 'marcadores') return M.vivos(e).reduce((t, jj) => { const J = e.jogs[jj]; return t + (c.marc === 'poison' ? J.veneno || 0 : (J.marc || {})[c.marc] || 0); }, 0);   // "the total number of rad counters among players" (Vault 12)
      return o === 'grimorio' || o === 'mao' ? Math.min(...M.vivos(e).map(j => e.jogs[j].zonas[o as 'mao'].length)) : o === 'vida' ? Math.max(...M.vivos(e).map(j => e.jogs[j].vida)) : o === 'cemiterio' ? M.vivos(e).filter(j => e.jogs[j].zonas.cemiterio.length >= c.min).length : M.vivos(e).length;
    case 'X': return ctx.x || 0; case 'reveladas': return M.somaReveladas(e, ctx, o);   // custo "revele" (custosalt.ts)
    case 'custo': return ctx.tirados || 0; case 'resultado': case 'moedas': case 'dado': case 'dadoOutro': return ctx[c.de] || 0; case 'escolhido': return M.escolhidoN(ctx, o, e);
    case 'lembradas': {
      if (c.junta === 'controladores') return M.controladoresLembrados(e, ctx);   // as do efeito anterior (Caustic Bronco); jogadores distintos: Shai-Hulud
      if (o === 'tipos' || o === 'cores') return M.juntaLembradas(e, ctx, c);   // tipos diferentes: Kefka; cores repetidas: Sphinx's Tutelage (fx/extra.ts)
      if (o === 'vm') return (ctx.lembrados || (ctx.movidos || []).map((m: Ref) => m.id))
        .reduce((t: number, id: number) => t + ((e.objs[id] && M.dadoDe(e, e.objs[id]).vm) || 0), 0);
      if (c.junta !== 'maiorPorDono') return c.f ? M.lembradasQue(e, ctx, c.f) : (ctx.lembrados || []).length;   // f: Ledger Shredder (fx/extra.ts)
      // "the greatest number of cards a player discarded this way" (Windfall): das lembradas, por dono
      const n: Record<number, number> = {}; for (const id of ctx.lembrados || []) { const ob = e.objs[id]; if (ob) n[ob.dono] = (n[ob.dono] || 0) + 1; }
      return Math.max(0, ...Object.values<number>(n));
    }
    case 'evento': {
      const ev = ctx.ev; if (!ev) return 0;
      if (o === 'quantos') return vidaEv(ev) ? ev.q || 0 : ev.lote ? ev.lote.reduce((t: number, l: any) => t + (l.n ?? 1), 0) : ev.n ?? 1;   // grupo: 603.2c
      if (o === 'vida') return vidaEv(ev) ? ev.q || 0 : 0;                    // "that much life" (Sanguine Bond)
      if (o === 'jogadores') return ev.jogs ? ev.jogs.length : ev.jog !== undefined ? 1 : 0;   // danoUmaVez: os jogadores feridos na etapa (Hordewing Skaab)
      if (o === 'dano') return ev.ev === 'dano' || ev.ev === 'danoPrevenido' ? ev.q || 0 : 0;   // danoPrevenido: "that many" (Selfless Squire)
      if (o === 'alvos') { const S = e.objs[ev.id], l = S && S.pil ? (S.pil.alvos || []).flat().filter((a: AlvoEscolhido) => a && a.o !== undefined) : [];
        return new Set(l.filter((a: AlvoEscolhido) => { const x = e.objs[a.o!]; return x && x.ts === a.ts && M.bate(e, x, c.f, ctx); }).map((a: AlvoEscolhido) => a.o)).size; }              // "that much damage"
      const jj = ev.ev === 'dano' ? ev.jog : ev.j ?? ev.ativo, JJ = jj !== undefined ? e.jogs[jj] : undefined;   // o jogador do evento
      if (o === 'marcadores' && c.marc && ev.ev !== 'dano' && (ev.marcLki || e.objs[ev.id])) return ((ev.marcLki || e.objs[ev.id].marc || {}) as any)[c.marc] || 0;   if (o === 'marcadores' && c.marc) return !JJ ? 0 : c.marc === 'poison' ? JJ.veneno || 0 : (JJ.marc || {})[c.marc] || 0;   if (o === 'marcadores') return ev.ev === 'zona' && ev.marcLki ? Object.values<any>(ev.marcLki).reduce((s, n) => s + n, 0) : ev.ev === 'marcadorPosto' || ev.ev === 'marcadorTirado' ? ev.n || 0 : 0;   // zona: todos os que tinha (LKI, Yuna)   // o objeto do evento (LKI se saiu: Nine-Lives Familiar); senão o jogador: "if they don't have any rad counters" (Vexing Radgull, 122.1)
      if (o === 'vezesDoComando') { const S = e.objs[ev.id]; return S ? e.jogs[S.dono].imposto[S.id] || 0 : 0; }   if (o === 'valorX') return ev.ev === 'conjura' ? (ev.x ?? e.objs[ev.id]?.pil?.x) || 0 : 0;   if (o === 'dado') return ev.ev === 'rolaDado' ? ev.v || 0 : 0;   if (o === 'coresPagas') return ev.ev === 'conjura' ? (e.objs[ev.id] || {}).coresPagas || 0 : 0;   if (o === 'manaGasta') return ev.ev === 'conjura' ? (e.objs[ev.id] || {}).manaGasta || 0 : ev.ev === 'ativa' ? ev.manaGasta || 0 : 0;   // vezesDoComando: Opal Palace (903.8)   // "the amount of mana spent to cast that spell" (Liberator): o pagarMana grava na mágica (paga depois do evento, 601.2h)   // "that many" (Shalai and Hallar)
      if (o === 'poder' && c.junta === 'soma') return (ev.loteP || []).reduce((s: number, n: number) => s + Math.max(0, n), 0);   // "the total power of those creatures" (LKI, 603.10a)
      if (o === 'mao') return JJ ? JJ.zonas.mao.length : 0;   // "if that player has four or more cards in hand" (Fevered Visions)
      const ob = e.objs[ev.ev === 'dano' && ev.id === undefined ? ev.fonte : ev.id];   // dano a jogador: "that creature" é a fonte (Ikra Shidiqi)
      if ((o === 'poder' || o === 'resist') && ev.ptLki && !(ob && ob.zona === 'campo')) return ev.ptLki[o === 'poder' ? 0 : 1];   // P/R ao sair (603.10a)
      if (o === 'poder') return !ob ? 0 : ob.zona === 'campo' || !ev.snap ? M.poder(e, ob) : M.poder(e, ev.snap);   // "that creature's power" (Terror of the Peaks); saiu: a de quando estava no campo (608.2h)
      if (o === 'resist') return ob && ob.zona === 'campo' ? M.resistencia(e, ob) : ev.snap ? M.resistencia(e, ev.snap) : 0;   // Verdant Sun's Avatar
      if (!ob) return 0;
      return o === 'vm' ? M.dadoDe(e, ob).vm || 0 : coresN(M.dadoDe(e, ob).cores);   // "that spell's mana value / colors" (Ramos, 105.2)
    }
    case 'equipada': return M.contarPresa(e, o, ctx);   // "its power" da equipada/encantada, mesmo morta (608.2h)
    case 'tipoMaisComum': {   // "the greatest number of creatures you control that have a creature type in common" (Basalt Ravager)
      const cs = e.campo.map(id => e.objs[id]).filter(x => x.ctrl === ctx.voce && M.temTipo(e, x, 'Creature')).map(x => M.tiposCriatura(e, x));
      const todos = cs.filter(t => t === 'todos').length, n: Record<string, number> = {};
      for (const t of cs) if (t !== 'todos') for (const s of new Set<string>(t)) n[s] = (n[s] || 0) + 1;
      return Math.max(0, ...Object.values(n)) + todos;   // metamorfo é de todos os tipos (702.73a)
    }
    case 'viradas': return (ctx.vir || []).reduce((s: number, l: Ref & { poder: number }) => { const x = e.objs[l.id]; return s + Math.max(0, x && x.zona === 'campo' && x.ts === l.ts ? M.poder(e, x) : l.poder); }, 0);   // ainda no campo: o poder de agora; senão LKI (608.2h)
    case 'sacrificadas': case 'desanexadas': case 'exiladasCusto': return M.sacDoCtx(e, ctx, c.de).filter((l: any) => !c.f || M.bate(e, l, c.f, ctx))
      .reduce((s: number, l: any) => s + (o === 'quantos' ? 1 : o === 'vm' ? l.vm || 0 : Math.max(0, l[o])), 0);   // LKI, 608.2h
    case 'cada': if (DO_JOG.includes(o) || (o === 'marcadores' && !ctx.cadaObj)) { const P = e.jogs[ctx.cadaAtual]; if (!P) return 0;
        return o === 'vida' ? P.vida : o === 'marcadores' ? (c.marc === 'poison' ? P.veneno || 0 : (P.marc || {})[c.marc] || 0) : P.zonas[o as 'mao'].length; }
      { const cc = ctx.cadaObj, ob = cc && e.objs[cc.id]; if (!ob || ob.ts !== cc.ts) return 0;
        if (o === 'anexos') return M.anexosDe(e, ob).filter((x: any) => !c.f || M.bate(e, x, c.f, ctx)).length;   // "for each Equipment attached to it" (Bruenor), 301.5
        if (o === 'tipoEmComum') return M.comTipoEmComum(e, ob); if (o === 'mesmoNome') return M.comMesmoNome(e, ob, c.f, ctx);   // Coat of Arms; Mirror Box
        if (o === 'ataques') return (e.turno.ataques || []).filter((r: Ref & { entrou?: boolean }) => r.id === ob.id && r.ts === ob.ts && !r.entrou).length;   // "each time it has attacked this turn" (508.1; entrar atacando não é atacar, 508.4)
        return o === 'poderBase' ? (M.dadoDe(e, ob).pt || [0])[0] || 0 : o === 'poder' ? M.poder(e, ob) : o === 'resist' ? M.resistencia(e, ob) : ob.marc[c.marc] || 0; }   // o objeto da vez; poder pode ser negativo (dobrar, 701.10e); poderBase = o P do dado, como o filtro poderAcimaBase (Okinec Ahau)
  }
  throw new Error('conta sem suporte: ' + JSON.stringify(c));
};
/** qtd nova inteira: conta + divCima/metade + mult/soma (sem o piso 0: quem chama decide) */
M.qtdConta = (e: Estado, q: Quantidade, ctx: Ctx) => {
  let v = M.contar(e, q.conta, ctx);
  if (q.divCima) v = Math.ceil(v / q.divCima);
  if (q.metade) v = Math.floor(v / 2); if (q.potDe) v = q.potDe ** Math.max(0, v);   // "half…" (Endless Ranks); 2ˣ (Mathemagics)
  return v * (q.mult || 1) + M.somaQtd(e, q, ctx);   // soma (contada: Wyll) e menos (qtd-diferenca.ts)
};
