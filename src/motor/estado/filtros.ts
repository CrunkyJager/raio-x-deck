// src/motor/estado/filtros.ts — parte de estado.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Ctx, type Dado, type Estado, type Filtro, type Obj, type AlvoEscolhido, type Ref, type Atacante, type Combate, type PalavraChave,
  type Quantidade, type Cond, type ZonaJog, type TiposCriat, type Estatica, type EfTemp } from '../nucleo';
import { SUB_NAO_CRIAT_TODOS, TRAVA, ZONAS_JOG } from './base';
import { LOTE, PARCIAL, lendoCamada, perdendo } from './dados';
import { bateHabPt } from './filtros-hab';
import { bateNome, ehEscolhido, tipoCartaEmComum, tipoCartaEscolhido, tipoEmComum, tiposCriatura } from './tipos-comum';

const FILTRO_OK = new Set(['duplaFace', 'portador', 'transformada', 'alheia', 'comHabMana', 'comAtvVirar', 'comAtv', 'nomeDeExilada', 'convocou', 'comX', 'postaPorEste', 'entrouNoTurno', 'conjurada', 'atacouNoTurno', 'lutouNoTurno', 'tripulouEste', 'este', 'outro', 'ouEste', 'tipo', 'nao', 'sub', 'super', 'ctrl', 'dono', 'cor', 'zona', 'virada', 'comandante', 'ficha', 'vm', 'poder', 'atacando',
  'equipada', 'feridaPelaAnexadaNoTurno', 'anexadoA', 'presaA', 'comAnexo', 'combateCom', 'ehAlvo', 'encantada', 'comEquipamento', 'nome', 'ou', 'manaGasta', 'manaDe', 'tipoEmComum', 'corEmComum', 'tipoCartaEmComum', 'tipoTodos', 'historico', 'lembrada', 'kw', 'comMarcador', 'semMarcador', 'exiladaPorEste', 'miraUm', 'feridaPorEsteNoTurno', 'ctrlFeridoEmCombatePorEste', 'naoBloqueada', 'modificada', 'topo', 'nomeUnico', 'maiorPoder', 'poderAcimaBase', 'resistAcimaPoder', 'resist', 'tipoCartaEmComum', 'naoAlvo', 'nomeDoAlvo', 'naoNome', 'selada', 'soMiraEste', 'soMiraUma', 'semKw', 'pareadaComEste', 'doLote', 'foraDaCorEscolhida', 'nCores', 'compradaNoTurno', 'moidaNoTurno', 'maiorVm', 'vmPar', 'suspeita', 'incitada', 'selouEste', 'miradoPeloEvento', 'feriuVoceEmCombateNoTurno', 'feriuVoceNoTurno', 'escolhidoPorEste', 'exiladaNoTurno', 'aoCemiterioNoTurno', 'conjuradaComMana']);   // doLote: "for each of them" (Kambal), o lote do gatilho de grupo (603.2c)
M.filtroOk = f => Object.keys(f || {}).every(k => FILTRO_OK.has(k)) && (!f || (M.tipoFiltroOk(f.tipo) && M.tipoFiltroOk(f.tipoTodos))) && (!f || f.ou === undefined || (Array.isArray(f.ou) && f.ou.length > 1 && f.ou.every((g: Filtro) => !!g && typeof g === 'object' && M.filtroOk(g))));
const ehEquipada = (e: Estado, o: Obj, ctx: Ctx) => { const F = e.objs[ctx.este!], A = F && F.zona === 'campo' && F.anexo; return !!A && A.id === o.id && A.ts === o.ts; };   // "other commanders" do Equipamento (Dancer's Chakrams)
const COR_NOME: Record<string, string> = { White: 'W', Blue: 'U', Black: 'B', Red: 'R', Green: 'G' };
// 'Spell' ("spells cost {1} less", Helm of Awakening; "colorless spell", Mystic Forge): a mágica na pilha, ou a carta não terreno
// fora do campo sendo conjurada (o custo se calcula com ela ainda na mão; 601.2f). Não é tipo de carta: (d.tipos).includes nunca casava
const ehMagica = (o: Obj, d: Dado) => o.zona === 'pilha' || (o.zona !== 'campo' && !(d.tipos || []).includes('Land'));
// os alvos da mágica na pilha; a Aura mira o que vai encantar (303.4a: pil.encObj/encJog, fora de pil.alvos)
const alvosDa = (o: Obj): AlvoEscolhido[] => !(o.zona === 'pilha' && o.pil) ? [] : [...(o.pil.alvos || []).flat(), o.pil.encObj,
  o.pil.encJog !== undefined ? { jog: o.pil.encJog } : null].filter(Boolean) as AlvoEscolhido[];
M.bate = (e, o, f, ctx: any = {}) => {
  for (const k in f) if (!FILTRO_OK.has(k)) throw new Error('filtro sem suporte no motor2: ' + k);
  if (f.ouEste && o.id === ctx.este) return true; if (f.atacando === true && atkCedo(f) && !M.atacando(e, o)) return false;   // T50; ouEste: Ainok
  const d = M.dadoDe(e, o), voce = ctx.voce;
  if (f.este && o.id !== ctx.este) return false; if (f.foraDaCorEscolhida && !M.foraDaCor(e, o, ctx)) return false;   // leituras.ts
  if (f.nome !== undefined && !bateNome(e, o, d.n, f.nome, ctx)) return false;   // virada para baixo não tem nome (708.2a)   // nome exato (Ancestral Anger, Wedding Ring)
  const nn = f.naoNome === undefined ? null : ([] as string[]).concat(f.naoNome);   // lista: uso interno (fx/maldicao.ts)
  if (nn && (nn.includes(o.n) || nn.includes(d.n))) return false;   // "not named Tiamat"
  if (f.miraUm) {   // "a spell that targets one or more creatures or Vehicles you control" (Arcee): ao menos um alvo bate no filtro
    if (!alvosDa(o).some(a => { const x = a.o !== undefined && e.objs[a.o]; return !!x && x.ts === a.ts && M.bate(e, x, f.miraUm, ctx); })) return false; }
  if (f.soMiraEste) { const F = e.objs[ctx.este], l = alvosDa(o);   // "a spell that targets only Zada"
    if (!F || !l.length || !l.every(a => a.o === F.id && a.ts === F.ts)) return false; }
  if (f.soMiraUma) { const l = alvosDa(o), A = l.length && e.objs[l[0].o!];   // "a spell that targets only a single creature you control" (Frontline Heroism)
    if (!A || !l.every(a => a.o === A.id && a.ts === A.ts) || !M.bate(e, A, { zona: 'campo', ...f.soMiraUma }, ctx)) return false; }
  if (f.outro === 'doEvento' ? !!ctx.ev && o.id === ctx.ev.id : f.outro === 'sacrificada' ? (ctx.sac || []).some((l: any) => l.id === o.id)
    : f.outro === 'equipada' ? ehEquipada(e, o, ctx) : f.outro && o.id === ctx.este) return false;   // doEvento: Shared Animosity; sacrificada: Rise of the Witch-king
  if ([f.naoAlvo, f.ehAlvo].some((n, i) => n !== undefined && ((ctx.alvos || [])[n] || []).some((x: AlvoEscolhido) => x && x.o === o.id && x.ts === o.ts) === (i === 0))) return false;   // naoAlvo (Chandra's Ignition) / ehAlvo (Trial)
  if (f.nomeDoAlvo !== undefined) { const a = ((ctx.alvos || [])[f.nomeDoAlvo] || [])[0], A = a && a.o !== undefined && e.objs[a.o];   // Maelstrom Pulse
    if (!A || M.viradaBaixo(A) || M.viradaBaixo(o) || M.dadoDe(e, o).n !== M.dadoDe(e, A).n) return false; }   // virada para baixo não tem nome (708.2a)
  if (f.ou && !f.ou.some((g: Filtro) => M.bate(e, o, g, ctx))) return false;   // "a Human or artifact card" (Boromir): bate em ao menos um
  if ((f.lembrada || f.doLote) && !((f.doLote ? ctx.ev && ctx.ev.lote : ctx.movidos) || []).some((m: Ref) => m.id === o.id && m.ts === o.ts)) return false;
  if (f.pareadaComEste) { const F = e.objs[ctx.este], q = F && M.parDe(e, F); if (!q || (o.id !== F.id && o.id !== q.id)) return false; }   // "each of those creatures" (soulbond, 702.95): esta e a do par, se pareadas
  if (f.convocou && !(((ctx && e.objs[ctx.este]) || {}).convocou || []).some((m: Ref) => m.id === o.id && m.ts === o.ts)) return false;   // convocou a mágica que resolve (702.51c)
  // "a creature dealt damage by this creature this turn" (Markov Enforcer): o.feridaPor guarda {id, ts, t} da fonte; no 'morre' vale o lki (snap)
  if (f.feridaPorEsteNoTurno && !(o.feridaPor || []).some((x: Ref & { t: number }) => x.id === ctx.este && x.t === e.turno.n && (!e.objs[ctx.este] || x.ts === e.objs[ctx.este].ts || e.objs[ctx.este].zona !== 'campo'))) return false; if (f.feridaPelaAnexadaNoTurno) { const A = (e.objs[ctx.este] || {}).anexo; if (!A || !(o.feridaPor || []).some((x: Ref & { t: number }) => x.id === A.id && x.ts === A.ts && x.t === e.turno.n)) return false; }   // e "by equipped creature" (Unscythe): a anexada
  // "exiled with this" (406.6, 607.2a): o exílio guarda quem exilou (o.exPor {id, ts}); vale para este objeto (mesmo ts, ou o lki se já saiu)
  if (f.exiladaPorEste && !(o.zona === 'exilio' && o.exPor && o.exPor.id === ctx.este && o.exPor.ts === ((ctx.lki && ctx.lki.este && ctx.lki.este.ts) ?? (e.objs[ctx.este] || {}).ts))) return false;   // o que o efeito anterior moveu (cavar, mover, exilar)
  if (f.zona && f.zona !== 'qualquer' && (Array.isArray(f.zona) ? !f.zona.includes(o.zona) : o.zona !== f.zona)) return false;
  if (f.tipo && !f.tipo.some((t: string) => t === 'Card' || (t === 'Permanent' ? M.ehPermanente(e, o) : t === 'Spell' ? ehMagica(o, d) : t === 'Token' ? !!o.ficha : (d.tipos || []).includes(t === 'escolhido' ? tipoCartaEscolhido(e, ctx) : t)))) return false;   // escolhido: o tipo de carta escolhido pela fonte ao entrar (Cloud Key)
  if (f.tipoCartaEmComum !== undefined && f.tipoCartaEmComum !== 'sacrificada' && !tipoCartaEmComum(e, o, f.tipoCartaEmComum, ctx)) return false;
  if (f.nao && f.nao.some((t: string) => (COR_NOME[t] ? (d.cores || '').includes(COR_NOME[t]) : t === 'Colorless' ? !(d.cores || '') : false) || (d.tipos || []).includes(t) || (d.sub || []).includes(t) || (d.super || []).includes(t) || (t === 'Token' && o.ficha) || (t === 'escolhido' && ehEscolhido(e, o, ctx)))) return false;
  if (f.sub && !f.sub.some((s: string) => s === 'escolhido' ? ehEscolhido(e, o, ctx) : (d.sub || []).includes(s) || (!SUB_NAO_CRIAT_TODOS.has(s) && tiposCriatura(e, o) === 'todos'))) return false;   // metamorfo/todosTipos: é de todo tipo de criatura (702.73a, 205.3m)   // tipo escolhido pela fonte ao entrar (Morophon, Herald's Horn)
  if (f.super && !f.super.every((s: string) => (d.super || []).includes(s))) return false;
  if (f.tipoTodos && !f.tipoTodos.every((t: string) => (d.tipos || []).includes(t))) return false;            // criatura artefato (Mycosynth Golem)
  if (f.historico !== undefined && ((d.tipos || []).includes('Artifact') || (d.super || []).includes('Legendary') || (d.sub || []).includes('Saga')) !== !!f.historico) return false;   // CR 700.6; false: "that's not historic" (Desynchronization)
  if (f.ctrl && !quemBate(e, o.ctrl, f.ctrl, voce, ctx)) return false; if (f.dono && !quemBate(e, o.dono, f.dono, voce, ctx)) return false; if (f.alheia !== undefined && (o.dono !== o.ctrl) !== f.alheia) return false; if (f.portador !== undefined && M.ehPortador(e, o) !== f.portador) return false;   // o Portador do Anel (701.54)   // "spell they don't own" (Gonti): quem conjura/controla não é o dono
  // 'C'/'Colorless' = incolor (CR 105.2c: sem cor nenhuma; Mystic Forge, Ugin): includes('C') nunca casava
  if (f.cor && !(Array.isArray(f.cor) ? f.cor : [f.cor]).some(c => c === 'C' || c === 'Colorless' ? !(d.cores || '') : (d.cores || '').includes(c === 'escolhida' ? M.corEscolhida(e, ctx) : COR_NOME[c] || c))) return false;
  if (f.kw && !f.kw.every((k: string) => M.temKw(e, o, k))) return false;
  if (f.semKw && f.semKw.some((k: string) => M.temKw(e, o, k))) return false;   // "if it didn't have decayed" (Wilhelt)
  if (f.semMarcador && (f.semMarcador === true ? Object.values<any>(o.marc || {}).some(n => n > 0) : (o.marc || {})[f.semMarcador] > 0)) return false;   // true: sem marcador nenhum (Damning Verdict); tipo: "without a +1/+1 counter on it" (Wave Goodbye)
  if (f.comMarcador && !(f.comMarcador === true ? Object.values<any>(o.marc || {}).some(n => n > 0) : (o.marc || {})[f.comMarcador] > 0)) return false;   // true: "with counters on them" (Mutational Advantage)   // "com um marcador hit" (Ravenloft Adventurer)   // "com infectar" (Corpse Cur): palavras-chave dela, com as camadas
  if ((f.virada !== undefined && !!o.virada !== !!f.virada) || M.filtroExtra(e, o, f, ctx)) return false;   // fx/extra.ts
  if (f.entrouNoTurno !== undefined && (o.zona === 'campo' && o.tEntrou === e.turno.n) !== !!f.entrouNoTurno) return false;   // "que entrou neste turno" (Ocelot Pride)
  if (f.duplaFace !== undefined   // 712.1: transformável ou modal; ficha não (Invasion of Pyrulea)
    && (c => !!c && ['duplaFace', 'modal'].includes(c.forma))(o.ficha ? null : M.carta(o.n)) !== !!f.duplaFace) return false;
  if (f.comandante !== undefined && !!o.cmd !== !!f.comandante) return false;
  if (f.ficha !== undefined && !!o.ficha !== !!f.ficha) return false; if (f.nCores !== undefined && !compara(M.nCores(d), f.nCores)) return false;
  if (f.vm && !compara(d.vm || 0, limites(e, f.vm, typeof f.vm === 'object' ? { ...ctx, cand: o.ctrl } : ctx))) return false;   // cand: Drown in the Loch
  if (f.poder && !compara(M.poder(e, o), limites(e, f.poder, ctx))) return false;
  if (f.conjuradaComMana !== undefined && (!!o.conjurada && (o.manaGasta || 0) > 0) !== f.conjuradaComMana) return false; if (f.manaGasta && !compara(o.zona === 'pilha' ? o.manaGasta || 0 : 0, limites(e, f.manaGasta, ctx))) return false; if (f.manaDe && !M.bateManaDe(o, f.manaDe)) return false;   // mana gasta para conjurar (a mágica na pilha; fora dela, 0); conjuradaComMana: a permanente que entrou conjurada com mana (Satoru)
  if (f.resist && !compara(M.resistencia(e, o), limites(e, f.resist, ctx))) return false;
  if (f.postaPorEste !== undefined && ((!!e.postoAgora && e.postoAgora.fonte === ctx.este && e.postoAgora.id === o.id) || (!!o.postoPor && o.postoPor.fonte === ctx.este && o.postoPor.ts === o.ts)) !== !!f.postaPorEste) return false;   // Kodama of the East Tree
  if (f.comX !== undefined && ((d.custo && d.custo.x) > 0) !== !!f.comX) return false;   // "with {X} in its mana cost" (202.1, Frontline Medic)
  if (f.atacando === 'voce' || f.atacando === 'oponente' || f.atacando === 'maisVida' || f.atacando === 'encantado') { const C = e.turno.combate, r = C && (C.atk || []).find((r: Atacante) => r.id === o.id && r.ts === o.ts); if (!r || r.alvo.jog === undefined || (f.atacando === 'voce' ? r.alvo.jog !== voce : f.atacando === 'encantado' ? r.alvo.jog !== M.encantadoDe(e, ctx) : r.alvo.jog === voce) || (f.atacando === 'maisVida' && e.jogs[r.alvo.jog].vida < Math.max(...M.vivos(e).map(j => e.jogs[j].vida)))) return false; }   // voce: "creature attacking you" (o jogador, não planeswalker: Lulu) · "attacking one of your opponents" (o jogador; Frontier Warmonger)   // maisVida: "attacking the player with the most life or tied" (dethrone, 702.105a)
  else if (f.atacando === 'ouBloqueando' ? !M.atacaOuBloqueia(e, o) : f.atacando !== undefined && M.atacando(e, o) !== !!f.atacando) return false;
  if (f.conjurada !== undefined && (o.zona === 'pilha' ? !!o.pil : !!o.conjurada) !== !!f.conjurada) return false;
  if (typeof f.conjurada === 'string' && (o.zona === 'pilha' ? o.pil && o.pil.de : o.conjDe) !== f.conjurada) return false;   // "if you cast it from your hand" (Cyclone Summoner): a zona de onde foi conjurada   // "if you cast it" (601.2): a mágica na pilha ou a permanente que veio dela
  if (f.atacouNoTurno !== undefined && (e.turno.ataques || []).some((r: Ref) => r.id === o.id && r.ts === o.ts) !== !!f.atacouNoTurno) return false; if (f.tripulouEste !== undefined && M.tripulou(e, o, ctx.este) !== !!f.tripulouEste) return false;   // "attacked this turn" (508.1); tripulou/selou a fonte
  if (f.lutouNoTurno !== undefined && (e.turno.lutas || []).some((r: Ref) => r.id === o.id && r.ts === o.ts) !== !!f.lutouNoTurno) return false; if (f.naoBloqueada !== undefined && M.naoBloqueada(e, o) !== !!f.naoBloqueada) return false;   // 509.1h: depois de declarar bloqueadores (ninjutsu)   // CR 506.4: atacando até o fim do combate   // lutou: "fought this turn" (701.14, fx/lutar.ts)
  // anexos: equipada = o objeto a que a fonte (ctx.este) está presa; anexadoA 'este' = preso à fonte;
  // encantada / comEquipamento = com pelo menos uma Aura / um Equipamento preso a ele
  if (f.equipada !== undefined) { const F = e.objs[ctx.este], A = F && F.anexo; if ((!!A && A.id === o.id && A.ts === o.ts) !== !!f.equipada) return false; }
  if (f.anexadoA === 'este') { const F = e.objs[ctx.este], L = ctx.lki && ctx.lki.este;
    if (F && F.zona !== 'campo' && L && L.id === F.id && L.anexos) { if (o.zona !== 'campo' || !L.anexos.some((x: Ref) => x.id === o.id && x.ts === o.ts)) return false; }   // "an Equipment that WAS attached to" (Zack Fair): o LKI da fonte que saiu
    else if (!F || !o.anexo || o.anexo.id !== F.id || o.anexo.ts !== F.ts) return false; }
  if (f.combateCom) {   // bloqueando ou bloqueada por uma criatura que bate em f (Sting: "as long as it's blocking or blocked by a Goblin or Orc"; 509.1h/506.4: quem saiu do campo saiu do combate)
    const C = e.turno.combate; if (!C) return false; const L = f.combateCom.este && ctx.lki && ctx.lki.este;   // L: foto da fonte (Tinder Wall, 608.2h)
    const par: any[] = []; for (const r of C.atk) { if (r.id === o.id && r.ts === o.ts) par.push(...r.bloq); else if (r.bloq.some((b: Ref) => b.id === o.id && b.ts === o.ts)) par.push(r); }
    if (!par.some(x => { const y = e.objs[x.id]; return (!!L && L.id === x.id && L.ts === x.ts) || (!!y && y.ts === x.ts && y.zona === 'campo' && M.bate(e, y, { ...f.combateCom, zona: 'campo' }, ctx)); })) return false;
  }
  if (f.comAnexo === 'equipada') { const h = M.anexadoA(e, e.objs[ctx.este]); if (!h || !h.anexo || h.anexo.id !== o.id || h.anexo.ts !== o.ts || h.zona !== 'campo') return false; }   // a que a encantada está presa (Rune of Might: "it has 'Equipped creature gets +1/+1'" = a criatura que o Equipamento encantado equipa)
  if ((f.anexadoA === 'encantado' || f.anexadoA === 'voce') && (o.zona !== 'campo' || o.encJog === undefined || o.encJog !== (f.anexadoA === 'voce' ? ctx.voce : M.encantadoDe(e, ctx)))) return false;   // "Curses attached to that player"; voce: "attached to you"
  if (f.anexadoA === 'equipada') { const h = M.anexadoA(e, e.objs[ctx.este]); if (!h || !o.anexo || o.anexo.id !== h.id || o.anexo.ts !== h.ts || o.zona !== 'campo') return false; }   // preso ao mesmo que a fonte ("for each Aura and Equipment attached to it": Thran Power Suit, Strong Back; a fonte conta)
  if (f.presaA) { const h = M.anexadoA(e, o); if (!h || !M.bate(e, h, f.presaA, ctx)) return false; }   // "Aura you control that's attached to a creature" (Sage's Reverie)
  if (f.selada !== undefined && M.selada(e, o) !== !!f.selada) return false;   // 702.171b
  if (f.encantada !== undefined && M.anexosDe(e, o).some((x: Obj) => x.id !== ctx.este && M.temTipo(e, x, 'Enchantment') && (M.dadoDe(e, x).sub || []).includes('Aura') && (f.encantada !== 'voce' || x.ctrl === ctx.voce)) !== !!f.encantada) return false;
  if (f.topo !== undefined) { const g = e.jogs[o.dono].zonas.grimorio; if ((o.zona === 'grimorio' && g[g.length - 1] === o.id) !== !!f.topo) return false; }   // a carta do topo do grimório (o fim da lista)
  // CR 700.9: modificada = com marcador, equipada, ou encantada por Aura que o controlador dela controla
  // maiorPoder: true = estritamente maior que cada outra criatura do campo (Selvala); 'empate' = maior ou empatada no campo todo (Fenrir);
  // 'doCtrl' = maior ou empatada entre as do MESMO controlador ("greatest power among creatures that player controls": Crackling Doom)
  if (f.maiorPoder && !(M.temTipo(e, o, 'Creature') && e.campo.every(id => { const x = e.objs[id]; if (id === o.id || !M.temTipo(e, x, 'Creature') || (f.maiorPoder === 'doCtrl' && x.ctrl !== o.ctrl)) return true; return f.maiorPoder === true ? M.poder(e, x) < M.poder(e, o) : M.poder(e, x) <= M.poder(e, o); }))) return false;
  if (!bateHabPt(e, o, f, d, ctx)) return false;   // poder/resistência e habilidades ativadas: estado/filtros-hab.ts
  if (f.nomeUnico && !M.nomeUnicoOk(e, o, f.nomeUnico, ctx)) return false;   // estado/filtros-hab.ts (Yenna, Guardian Project, Light-Paws)
  if (f.modificada !== undefined && (Object.values(o.marc || {}).some((n: any) => n > 0) || M.anexosDe(e, o).some((x: Obj) => (M.dadoDe(e, x).sub || []).includes('Equipment')
    || (M.temTipo(e, x, 'Enchantment') && (M.dadoDe(e, x).sub || []).includes('Aura') && x.ctrl === o.ctrl))) !== !!f.modificada) return false;
  if (f.comEquipamento !== undefined && M.anexosDe(e, o).some((x: Obj) => (M.dadoDe(e, x).sub || []).includes('Equipment')) !== !!f.comEquipamento) return false;   if (f.corEmComum && !M.objetosQue(e, f.corEmComum, ctx).some((x: Obj) => x.id !== o.id && [...(M.dadoDe(e, x).cores || '')].some(c => (d.cores || '').includes(c)))) return false;   // "shares a color with" (Ringsight)
  if (f.tipoEmComum !== undefined && !tipoEmComum(e, o, f.tipoEmComum, ctx)) return false;
  if (f.tipoCartaEmComum === 'sacrificada') {   // "a permanent that shares a card type with it" (Braids): a 1ª sacrificada pelo efeito (o card no cemitério)
    const S = ctx.sacFx && e.objs[ctx.sacFx.id], ts = S ? (M.dadoBase(e, S).tipos || []).filter((t: string) => t !== 'Kindred' && t !== 'Tribal') : [];
    if (!ts.some((t: string) => M.temTipo(e, o, t))) return false;
  }
  return true;
};
// T50: o conjunto id:ts dos atacantes fica guardado por lista (C.atk só cresce por push ou vira lista nova no filter):
// com milhares de Goblins atacando, cada pergunta varria a lista inteira (Shared Animosity contava O(n²) por gatilho)
const ATK_SET = new WeakMap<any[], { n: number; s: Set<string> }>();
M.atacando = (e: Estado, o: Obj) => {
  if ((o as any).atkLKI !== undefined) return (o as any).atkLKI;   // a foto de quem saiu do campo (estado/zonas.ts, 603.10a)
  const C = e.turno.combate; if (!C) return false;
  const l = C.atk || []; if (!l.length) return false;
  let c = ATK_SET.get(l); if (!c || c.n !== l.length) ATK_SET.set(l, c = { n: l.length, s: new Set(l.map((r: Atacante) => r.id + ':' + r.ts)) });
  return c.s.has(o.id + ':' + o.ts);
};
// filtro com atacando: true cujas outras chaves (antes dela no M.bate) não leem nada que possa falhar: quem não ataca sai já
const ATK_CEDO = new WeakMap<object, boolean>();
const atkCedo = (f: Filtro) => { let r = ATK_CEDO.get(f); if (r === undefined) ATK_CEDO.set(f, r = f.atacando === true && Object.keys(f).every(k => ['atacando', 'tipo', 'sub', 'outro', 'ctrl', 'dono', 'zona', 'este', 'tipoEmComum', 'ficha', 'virada', 'nao', 'super', 'cor', 'comandante'].includes(k))
  && !(f.tipo && f.tipo.includes('escolhido')) && !(f.sub && f.sub.includes('escolhido')) && !(f.nao && f.nao.includes('escolhido'))); return r; };
// encantado: o jogador que a Aura ctx.este encanta ("under enchanted player's control", Trespasser's Curse, 303.4a)
const quemBate = (e: Estado, j: number, q: string, voce: number, ctx: Ctx = {}) => typeof q === 'string' && q.startsWith('jog') ? j === +q.slice(3) : /^alvo\d$/.test(q) ? M.jogsAlvo(e, +q.slice(4), ctx).includes(j) : q === 'qualquer' ? true : q === 'voce' ? j === voce : q === 'encantado' ? j === M.encantadoDe(e, ctx) : q === 'oponente' ? j !== voce : q === 'cadaAtual' ? j === ctx.cadaAtual : q === 'atacado' ? !!ctx.ev && ctx.ev.def !== undefined && j === ctx.ev.def : q === 'doEvento' ? !!ctx.ev && j === (ctx.ev.ev === 'dano' ? ctx.ev.jog : ctx.ev.j ?? ctx.ev.jog ?? ctx.ev.ativo)
  : q === 'doCandidato' ? j === ctx.cand : q === 'feridosCombatePorEste' ? M.feridosCombatePor(e, e.objs[ctx.este!]).includes(j) : q === 'alvo' ? (ctx.alvos || []).some((l: any[], i: number) => (l || []).some((a, k) => a && !(ctx.ilegal || {})[i + ':' + k] && (a.jog === j || M.ctlDoAlvoJog(e, ctx, i, a) === j))) : true;   // alvo: "that player controls" (Chandra Nalaar, Call the Coppercoats)   // doEvento: o jogador do evento (Hellkite Tyrant: quem levou o dano; fase: o da vez, Persistent Constrictor)   // cadaAtual: o jogador da vez no repetirCada   // doCandidato: o controlador de quem o filtro de fora está olhando ("in its controller's graveyard", Drown in the Loch)
const compara = (v: number, c: number | { min?: number; max?: number; igual?: number; nao?: number }) => typeof c === 'number' ? v === c
  : (c.min === undefined || v >= c.min) && (c.max === undefined || v <= c.max) && (c.igual === undefined || v === c.igual) && (c.nao === undefined || v !== c.nao);   // nao: "isn't exactly two colors" (Invasion of Ravnica)
M.compara = compara;
// limite que é contagem: {conta:{de:'este', o:'poder'}} = o poder atual da fonte ("power less than this creature's power",
// Feasting Hobbit: {max: poder do este, soma -1}); outra contagem vai por M.qtd; não sabe → NaN (o filtro não bate)
const limite = (e: Estado, q: Quantidade, ctx: Ctx) => {
  if (typeof q === 'number' || q === undefined) return q;
  const c = M.qn(q).conta, F = ctx && e.objs[ctx.este];
  if (c && c.de === 'este' && (c.o === 'poder' || c.o === 'resist') && Object.keys(c).length === 2)
    return F ? (c.o === 'poder' ? M.poder(e, F) : M.resistencia(e, F)) * (q.mult ?? 1) + (q.soma || 0) : NaN;
  const v = ctx && ctx.lki && M.qtdDe ? M.qtdDe(e, q, ctx) : M.qtd(e, q, ctx); return v === null || v === undefined ? NaN : v;   // dentro de um efeito (lki): qualquer contagem (Kodama: VM do evento)
};
const limites = (e: Estado, c: Quantidade, ctx: Ctx) => typeof c === 'number' || (![c.min, c.max, c.igual].some(v => (v && typeof v === 'object') || v === 'X')) ? c   // 'X': o X anunciado (Ruthless Technomancer)
  : { min: limite(e, c.min, ctx), max: limite(e, c.max, ctx), igual: limite(e, c.igual, ctx) };

// objetos que batem num filtro (zona padrão: campo)
// os ids de uma zona (string) na ordem do objetosQue
M.idsDaZona = (e: Estado, z: string): number[] => z === 'campo' ? e.campo : z === 'pilha' ? e.pilha.filter(id => !e.objs[id].hab)   // filtro de objeto na pilha = mágica: habilidade não tem tipo (113.1) nem carta
  : e.jogs.flatMap(j => z === 'qualquer' ? ZONAS_JOG.flatMap(k => j.zonas[k as ZonaJog]) : j.zonas[z as ZonaJog]);
// zona dentro do ou ("a card from their hand or a permanent they control": Nicol Bolas, Dragon-God +1): procura em todas
const zonasDoOu = (f: Filtro) => { const zs = [...new Set((f.ou || []).map((b: Filtro) => b.zona).filter(Boolean))]; return zs.length ? zs : undefined; };
M.objetosQue = (e, f, ctx) => {
  const z = f.zona || zonasDoOu(f) || 'campo';
  if (Array.isArray(z)) return [...new Set(z.flatMap(k => M.objetosQue(e, { ...f, zona: k }, ctx)))];   // zona em lista: em alguma destas (Visions of Glory)
  const ids: number[] = M.idsDaZona(e, z);
  const ff = z === 'campo' && !f.zona ? { ...f, zona: 'campo' } : f;
  return ids.map(id => e.objs[id]).filter(o => M.bate(e, o, ff, ctx));
};

// há pelo menos n objetos no campo que batem? (para no n-ésimo: campo com mil fichas não custa mil)
M.temPeloMenos = (e: Estado, f: Filtro, ctx: Ctx, n: number) => {
  if (n <= 0) return true;   // "pelo menos 0" sempre (Plumb the Forbidden sem criaturas: sacrificar X com X = 0)
  let c = 0;
  for (const id of e.campo) if (M.bate(e, e.objs[id], f, ctx) && ++c >= n) return true;
  return false;
};

// contas de ataque: atacantes = as que estão atacando neste combate (Jazal, Firemane Commando); atacantesEmVoce = as
// que atacam você ou um planeswalker seu (no combate de agora; fora dele, as deste turno: Faramir); ataquesNoTurno = as
// que você pôs para atacar neste turno (Alesha, Windbrisk Heights). e.turno.ataques guarda o turno (combate.ts).

// ---- quantidade RX (número, X, {conta:filtro}) ----
M.qtd = (e, q0, ctx: any = {}) => {
  const q = M.qn(q0);
  if (typeof q === 'number') return q; if (q === 'X') return ctx.x || 0;
  if (!q || typeof q !== 'object' || !q.conta || typeof q.conta !== 'object' || !('de' in q.conta) || !M.contaOk(q.conta, 'cond')) return null;   // o núcleo ainda não sabe → quem chama não oferece
  if (q.conta.de === 'lembradas' || q.conta.de === 'evento') return M.qtdDe(e, q, { lki: {}, ...ctx });
  return M.qtdConta(e, q, ctx);
}

// devoção (CR 700.5): símbolos de mana das cores pedidas nos custos dos permanentes que j controla; símbolo híbrido
// conta uma vez se tiver qualquer uma delas (700.5a); genérico e {C} não contam
// no lote (estado parado) a devoção é uma conta só por jogador e cores: o custo de mana não depende das camadas de
// tipo em montagem (TRAVA.lendoTipo/PARCIAL só mudam tipos), então o valor é o mesmo de qualquer ponto da leitura (deuses de
// Theros: cada leitura do deus contava o campo inteiro)
const DEV = {};
M.devocao = (e: Estado, j: number, cores: string) => {
  if (LOTE) { let m = LOTE.get(DEV); if (!m) LOTE.set(DEV, m = new Map()); const k = j + ':' + cores; let v = m.get(k); if (v === undefined) m.set(k, v = devocao0(e, j, cores)); return v; }
  return devocao0(e, j, cores);
};
function devocao0(e: Estado, j: number, cores: string) {
  let n = 0; for (const id of e.campo) {
    const o = e.objs[id]; if (o.ctrl !== j) continue;
    const c = M.dadoDe(e, o).custo; if (!c || !c.p) continue;
    for (const s of c.p) if (typeof s === 'string' && [...cores].some(x => s.includes(x))) n++;
  }
  return n;
}
// ---- condição RX ('se') — só o que já existe; o resto falha alto para não jogar errado em silêncio ----
const COND_OK = new Set(['atacouCom', 'semDanoCombate', 'eventoMais', 'contra', 'existe', 'controla', 'turno', 'vidaMin', 'vidaMax', 'vidaOponenteMax', 'conta', 'conjuradaCom', 'palavra', 'pagou', 'objBate', 'esteEm', 'temIniciativa', 'monarca', 'haMonarca', 'completouMasmorra', 'desceu', 'maisTerrenosOponente', 'modoEscolhido', 'primeiroCombate', 'primeiraManutencao', 'primeiroFinal', 'fasePrincipal', 'emCombate', 'conjuradaNaPrincipal', 'conjuradaForaDeFeitico', 'portadorDoAnel', 'atacadoPor', 'danoCombateCom', 'votosTodos']);
// conjuradaCom 'kicker' e palavra 'promisedgift' (chute/presente pagos); palavras de habilidade lidas do estado (PALAVRA): metalcraft
// (3+ artefatos), coven (3+ poderes diferentes), blessing (702.131: 10+ permanentes uma vez = para sempre), morbid. Fora daqui, recusada.
// temIniciativa/completouMasmorra: valores conferidos em masmorras.ts (CR 727, 309.7)
// ascender (CR 702.131): com uma permanente com ascender (ou a mágica com ascender resolvendo, 702.131a) e 10+ permanentes,
// o jogador ganha a bênção da cidade e fica com ela para o resto da partida (702.131c). Checado nas ABE e ao ler a condição.
M.bencao = (e: Estado, j: number, este?: number) => {
  const J = e.jogs[j]; if (!J || J.bencao) return !!(J && J.bencao);
  const meus = e.campo.filter(id => e.objs[id].ctrl === j); if (meus.length < 10) return false; const x = este !== undefined && e.objs[este];
  if (M.lote(() => meus.some(id => M.temKw(e, e.objs[id], 'ascender')) || (x && x.zona === 'pilha' && x.ctrl === j && M.temKw(e, x, 'ascender')))) { J.bencao = true; M.loteMesmo(e, false); M.log(e, J.nome, 'ganha a bênção da cidade'); }
  return !!J.bencao;
};
const PALAVRA: Record<string, (e: Estado, ctx: Ctx) => boolean> = {
  metalcraft: (e, ctx) => M.objetosQue(e, { tipo: ['Artifact'], ctrl: 'voce', zona: 'campo' }, ctx).length >= 3,
  coven: (e, ctx) => new Set(M.objetosQue(e, { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' }, ctx).map(o => M.poder(e, o))).size >= 3,
  blessing: (e, ctx) => M.bencao(e, ctx.voce, ctx.este),
  morbid: e => M.morbido(e),
  maxspeed: (e, ctx) => (e.jogs[ctx.voce] && e.jogs[ctx.voce].vel || 0) >= 4,   // Max speed (702.178a)
  solved: (e, ctx) => { const o = e.objs[ctx.este]; return !!o && o.zona === 'campo' && o.solved === o.ts; },   // Caso resolvido (719.3b; mudou de zona: objeto novo)
}; M.PALAVRA = PALAVRA;   // fx/extra.ts acrescenta
M.condValorOk = (se: Cond) => M.danoCombateComOk(se.danoCombateCom) && (se.conjuradaCom === undefined || ['kicker', 'flashback', 'cemiterio', 'exilio', 'mao', 'alternativo', 'impending', 'barganha', 'fuga', 'prever'].includes(se.conjuradaCom)) && (se.palavra === undefined || se.palavra === 'promisedgift' || !!PALAVRA[se.palavra]) && M.condMasmorraOk(se);
M.condicao = (e, se, ctx) => {
  if (!se) return true;
  if (se.nao !== undefined) { const { nao, ...resto } = se; return !M.condicao(e, nao, ctx) && M.condicao(e, resto, ctx); }   // "unless …" (Wayward Swordtooth: sem a bênção da cidade)
  for (const k in se) if (!COND_OK.has(k)) throw new Error('condição sem suporte no motor2: ' + k);
  if (se.existe) {
    const f = { ...se.existe.f }; if (!f.ctrl && (f.zona || 'campo') === 'campo') f.ctrl = 'qualquer';   // porta-ok: filtro, não estado
    const c = se.existe, vale = (n: number) => c.min === undefined && c.max === undefined && c.igual === undefined ? n >= 1 : compara(n, c);
    const num = [c.min, c.max, c.igual].every(x => x === undefined || typeof x === 'number');   // conta só até onde muda a resposta (M.contaAte)
    const teto = Math.max(c.min ?? 1, (c.max ?? -1) + 1, (c.igual ?? -1) + 1);
    if (!(c.porOponente ? M.porOponente(e, f, ctx).some(vale) : vale(num ? M.contaAte(e, f, ctx, teto) : M.objetosQue(e, f, ctx).length))) return false;
  }
  if (se.votosTodos !== undefined && !(ctx.votacao && ctx.votacao.fila.every((v: any) => v.k === se.votosTodos))) return false;
  if (se.controla && M.contaAte(e, { ...se.controla.f, ctrl: 'voce' }, ctx, se.controla.min || 1) < (se.controla.min || 1)) return false;
  if (se.turno === 'doEvento') { if (!ctx.ev || ctx.ev.j === undefined || e.turno.ativo !== ctx.ev.j) return false; }   // "during their turn" (Wedding Ring): o turno de quem compra/ganha
  else if (se.turno && (se.turno === 'seu') !== (e.turno.ativo === ctx.voce)) return false;
  if (se.portadorDoAnel !== undefined) {   // 701.54: true = você tem um Portador do Anel; 'este' = esta é o seu Portador (Frodo)
    const A = e.jogs[ctx.voce] && e.jogs[ctx.voce].anel, E = e.objs[ctx.este];
    const tem = se.portadorDoAnel === 'este' ? !!E && M.ehPortador(e, E) && E.ctrl === ctx.voce : !!A && !!A.p && !!e.objs[A.p.id] && M.ehPortador(e, e.objs[A.p.id]);
    if (!tem) return false;
  }
  if ((se.atacadoPor || se.atacouCom) && !M.ataqueCondOk(e, se, ctx)) return false;   // Ramses, Neyali (estado/lembrancas.ts)
  if (se.primeiraManutencao !== undefined && M.ehPrimeiraManutencao(e) !== !!se.primeiraManutencao) return false; if (se.primeiroFinal !== undefined && M.ehPrimeiroFinal(e) !== !!se.primeiroFinal) return false; if (se.primeiroCombate !== undefined && ((e.turno.combates || 0) <= 1) !== !!se.primeiroCombate) return false;   // "if it's the first combat phase of the turn"
  if (se.emCombate !== undefined && ['inicioCombate', 'atacantes', 'bloqueadores', 'dano', 'fimCombate'].includes(e.turno.passo) !== !!se.emCombate) return false;   // "during combat" (Marisi, 506.1)
  if (se.fasePrincipal !== undefined && (['principal1', 'principal2'].includes(e.turno.passo) && e.turno.ativo === ctx.voce) !== !!se.fasePrincipal) return false;   // "if it's your main phase" (Moraug)
  if (se.conjuradaNaPrincipal !== undefined) { const E = e.objs[ctx.este]; if (!!(E && E.zona === 'pilha' && E.conjPrinc) !== !!se.conjuradaNaPrincipal) return false; }   // Addendum: esta mágica foi conjurada na sua fase principal
  if (se.conjuradaForaDeFeitico !== undefined && !!e.objs[ctx.este]?.conjForaFeit !== !!se.conjuradaForaDeFeitico) return false;   // Necromancy
  if (se.conjuradaCom !== undefined || se.palavra !== undefined) {   // a mágica resolvendo (ctx.opc) ou a permanente que ela virou
    if (!M.condValorOk(se)) throw new Error('condição sem suporte no motor2: ' + (se.conjuradaCom || se.palavra));
    const E = e.objs[ctx.este], cc = E && E.zona === 'campo' ? E.conjCom : null, op = ctx.opc || (E && E.zona === 'pilha' && E.pil ? E.pil.opc : undefined);   // na pilha: "when you cast this spell, if it was kicked"
    if (['kicker', 'barganha', 'fuga', 'prever'].includes(se.conjuradaCom) && !M.pagouOpcional(op, cc, se.conjuradaCom)) return false;   // 702.33d, 702.166b, 702.138c, prevista (702.143): pilha/barganha.ts
    if (se.conjuradaCom === 'alternativo' && !((op && (op.altPago || op.alt !== undefined)) || (cc && cc.alt))) return false;   // 118.9
    if (se.conjuradaCom === 'impending' && !((op && op.iminente) || (cc && cc.iminente))) return false;   // 702.176a: pago o custo iminente
    if (se.conjuradaCom === 'flashback' && !(E && E.zona === 'pilha' && E.flash)) return false;   // "if this spell was cast with flashback" (702.34a: o.flash na pilha)
    if (['cemiterio', 'exilio', 'mao'].includes(se.conjuradaCom) && !(E && E.zona === 'pilha' && E.conjDe === se.conjuradaCom)) return false;   // "cast from a graveyard / exile / your hand" (Holy, Transpose)
    if (se.palavra === 'promisedgift' && !((op && op.presente) || (cc && cc.presente))) return false;
    if (se.palavra && PALAVRA[se.palavra] && !PALAVRA[se.palavra](e, ctx)) return false;
  }
  if (se.semDanoCombate && (e.jogs[ctx.voce].danoCombateEm ?? 0) > (e.jogs[ctx.voce].turnoAnt ?? 0)) return false; if (se.danoCombateCom && !M.danoCombateCom(e, se.danoCombateCom, ctx)) return false; if ((se.temIniciativa !== undefined || se.monarca !== undefined || se.haMonarca !== undefined || se.completouMasmorra !== undefined || se.desceu !== undefined) && !M.condMasmorra(e, se, ctx)) return false;
  if (se.eventoMais !== undefined) {   // "if that player has more cards in hand / lands / life than each other player" (Battle Angels of Tyr): o jogador do evento
    const jj = ctx.ev ? (ctx.ev.jog !== undefined ? ctx.ev.jog : ctx.ev.j) : undefined; if (jj === undefined) return false;
    const v = (j: number) => se.eventoMais === 'mao' ? e.jogs[j].zonas.mao.length : se.eventoMais === 'vida' ? e.jogs[j].vida : e.campo.filter(id => e.objs[id].ctrl === j && M.temTipo(e, e.objs[id], 'Land')).length;
    if (se.contra === 'algumOponente' ? !M.vivos(e).some(j => j !== jj && j !== ctx.voce && v(jj) > v(j)) : !M.vivos(e).every(j => j === jj || v(jj) > v(j))) return false;
  }
  if (se.maisTerrenosOponente !== undefined) {   // Land Tax, Loyal Warhound ('algum'); Archaeomancer's Map ('doEvento': quem controla o terreno que entrou)
    const terr = (j: number) => e.campo.filter(id => { const o = e.objs[id]; return o.ctrl === j && M.temTipo(e, o, 'Land'); }).length, meus = terr(ctx.voce);
    if (se.maisTerrenosOponente === 'algum') { if (!M.vivos(e).some(j => j !== ctx.voce && terr(j) > meus)) return false; }
    else { const ev = ctx.ev, ob = ev && ev.id !== undefined ? e.objs[ev.id] : null, j = se.maisTerrenosOponente === 'atacado' ? ev?.def : ob ? ob.ctrl : ev ? (ev.j ?? ev.ativo) : undefined; if (j === undefined || j === ctx.voce || terr(j) <= meus) return false; }
  }
  if (se.modoEscolhido !== undefined) { const E = e.objs[ctx.este]; if (!E || !E.escolha || E.escolha.modo !== se.modoEscolhido) return false; }   // escolhido ao entrar (efeitos.ts decidirEntrada)
  if (se.pagou !== undefined && !!(ctx.pagou ?? ctx.talvezGat) !== !!se.pagou) return false;   // sem efeito anterior que pague: vale o sim do talvez do gatilho (pilha.ts)
  if (se.esteEm) { const E = e.objs[ctx.este]; if (!E || !se.esteEm.includes(E.zona)) return false; }   // "as long as this is in your graveyard" (Anger, Wonder)
  if (se.objBate) {                                                 // o objeto (este, doEvento, equipada, criadas, alvo) bate no filtro? nao: o contrário
    // doEvento que saiu do campo: como estava ao sair (LKI, 603.10a — "criatura sem voar morre" olha o marcador que ela tinha)
<<<<<<< HEAD
    // a própria equipada saiu do campo: como estava (The Masamune, 603.10a)
    const sn = ctx.ev && ctx.ev.de === 'campo' ? ctx.ev.snap : null, F0 = sn && se.objBate.em === 'equipada' ? e.objs[ctx.este] : null;
    const lki = se.objBate.em === 'doEvento' && sn ? [sn]
      : F0 && F0.anexo && F0.anexo.id === sn.id && F0.anexo.ts === sn.ts ? [sn] : M.antesDe(ctx, se.objBate.em, e);
=======
    const lki = se.objBate.em === 'doEvento' && ctx.ev && ctx.ev.snap && ctx.ev.de === 'campo' ? [ctx.ev.snap]
      : (se.objBate.em === 'doEvento' && M.fotoCombate(e, ctx.ev)) || M.antesDe(ctx, se.objBate.em, e);   // fotoCombate: leituras.ts
>>>>>>> origin/wraith30-34
    const naPilha = se.objBate.em === 'doEvento' && ctx.ev && (ctx.ev.ev === 'conjura' || ctx.ev.ev === 'copia');   // a mágica conjurada está na pilha (Boromir, Warden)
    const b = (lki || M.objsDe(e, { em: se.objBate.em, ...(naPilha ? { de: 'pilha' } : {}) }, ctx)).some((o: Obj) => M.bate(e, o, se.objBate.f || {}, ctx));
    if (b === !!se.objBate.nao) return false;
  }   // "se fizer" do efeito anterior (ctx da resolução)
  const vida = e.jogs[ctx.voce].vida;
  if (se.vidaMin !== undefined && vida < se.vidaMin) return false;
  if (se.vidaMax !== undefined && vida > se.vidaMax) return false;
  if (se.vidaOponenteMax !== undefined && !M.vivos(e).some(j => j !== ctx.voce && e.jogs[j].vida <= se.vidaOponenteMax)) return false;   // "um oponente com N ou menos de vida" (Bloodghast)
  if (se.conta) {   // min/max/igual podem ser outra contagem (Thassa's Oracle: devoção a azul ≥ cartas no grimório)
    const v = M.qtd(e, se.conta.q, ctx); if (v === null) return false;
    const c: any = {}; for (const k of ['min', 'max', 'igual']) if (se.conta[k] !== undefined) { const b = M.qtd(e, se.conta[k], ctx); if (b === null) return false; c[k] = b; }
    if (!compara(v, c)) return false;
  }
  return true;
};
// efeito temporário no objeto (estava em estado/zonas.ts). Com por ("can't be blocked by …", Skrelv): vale só contra quem bate no filtro
M.porTempOk = (e: Estado, s: Estatica, t: EfTemp, quem?: Obj) => !s.por || (!!quem && M.bate(e, quem, s.por, { voce: t.ctrl }));
M.tempNoObj = (e: Estado, o: Obj, modo: string, quem?: Obj) => !!e.efTemp?.length
  && M.tempDe(e, modo).some(({ s, t }) => M.porTempOk(e, s, t, quem) && M.tempAfeta(e, o, s, t));
