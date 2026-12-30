// src/motor/gatilhos.ts (T43: migrado de motor2/gatilhos.js) — habilidades desencadeadas (CR 603): eventos do núcleo, disparo na hora do evento (603.2),
// olhar para trás de quem sai do campo (603.10a), intervenção (603.4), pilha em APNAP ao dar prioridade (603.3b), alvo ao pôr; sem alvo legal sai (603.3d).
// Gatilho com campo/efeito/filtro que o núcleo não lê NÃO dispara (nada joga errado em silêncio).
import { M, type Ctx, type Dado, type Estado, type Filtro, type Obj, type Perguntar, type Gatilho, type Evento, type Cond, type PalavraChave, type Estatica,
  type Efeito, type Pendente, type Atacante, type Ref, type ZonaJog, type FonteGat } from './nucleo';
import './gatilhos-kw';

const EV_OK = new Set(['estado', 'mentora', 'rolaDado', 'ganhaMoeda', 'perdeMoeda', 'videncia', 'videnciaFundo', 'vigia', 'videnciaOuVigia', 'viraParaMana', 'tripulada', 'desanexa', 'danoPrevenido', 'gasta', 'destranca', 'destrancaTotal', 'viradaParaCima', 'transforma', 'entra', 'morre', 'sai', 'vaiCemiterio', 'ataca', 'atacantesDeclarados', 'atacaJogador', 'reflexo', 'bloqueia', 'naoBloqueada', 'dano',
  'conjura', 'fase', 'compra', 'crime', 'ganhaVida', 'perdeVida', 'perdeJogo', 'alvoDe', 'descarta', 'capitulo', 'nivel', 'sala', 'completaMasmorra', 'tomaIniciativa', 'danoUmaVez', 'cicla', 'desvira', 'jogaTerreno', 'prolifera', 'marcadorPosto', 'marcadorTirado', 'sacrificado', 'saiCemiterio', 'moe', 'fichaCriada', 'vira', 'explora', 'ficaMonstruosa', 'portador', 'ativa', 'disparaAtacando', 'procura', 'bloqueada', 'anula', 'vaiExilio']);
const CAMPOS_OK = new Set(['sozinha', 'herdaAlvos', 'cadaBloqueada', 'naoJogado', 'deLealdade', 'defensor', 'naoPorEste', 'ouConjurada', 'comManaDe', 'ev', 'juntaJogadores', 'porVoce', 'fx', 'quem', 'alvos', 'se', 'zonaAtiva', 'jog', 'passo', 'deQuem', 'aJogador', 'jogAlvo', 'combate', 'por', 'grupo', 'n', 'talvez', 'limite', 'aOponente', 'de', 'naoDe', 'aJogadorOuPw', 'aJogadorOuBatalha', 'paraZona', 'marc', 'recebe', 'ouCopia', 'primeiraNoTurno', 'naoPrimeira', 'nCompra', 'naoMorre', 'revelaTerreno', 'porAtivada', 'comX', 'porFonte', 'porOponente', 'resolveSemAlvo', 'excesso', 'kwAtv']);
const SAIDA = new Set(['morre', 'sai', 'vaiCemiterio', 'sacrificado', 'desanexa']);   // sacrificado/desanexa saem do campo: olha para trás (603.10a)
// CR 104.4b/732: laço obrigatório = empate. Muitos disparos não bastam (Krenko com 700 goblins + Purphoros é finito):
// passado LACO, cada disparo da mesma habilidade grava a assinatura do estado; laço = a mesma assinatura de novo.
// Laço que cresce (ficha criando ficha) nunca repete o estado: TETO disparos no turno encerram também.
const LACO = 500, TETO = 2000;     // 20000 era alto: ficha criando ficha deixa cada volta mais lenta (fuzz 1000 levava horas)
// o estado sem ids/ts (que só crescem): vidas, marcadores, mana, tamanho das zonas, o campo por nome, pilha e pendentes
const assinatura = (e: Estado): string => {
  const nm = (id: number) => { const o = e.objs[id]; return o ? o.n + (o.face ? '/' + o.face : '') : '?'; };
  const mc = (m?: Record<string, number>) => m ? Object.keys(m).filter(k => m[k]).sort().map(k => k + m[k]).join(',') : '';
  const jogs = e.jogs.map(j => [j.saiu ? 'x' : '', j.vida, j.veneno, mc(j.marc), mc(j.reserva), ...Object.keys(j.zonas).sort().map(z => j.zonas[z as ZonaJog].length)].join(':'));
  const campo = e.campo.map(id => { const o = e.objs[id]; return [nm(id), o.ctrl, o.virada ? 1 : 0, mc(o.marc), o.anexo ? nm(o.anexo.id) : ''].join(':'); }).sort();
  const pend = e.pend.map(p => p.n + '#' + p.k); let h1 = 0x811c9dc5, h2 = 0;   // FNV-1a + djb2: 64 bits, chave curta
  for (const t of [jogs.join('|'), campo.join('|'), e.pilha.map(nm).join('|'), pend.join('|'), e.turno.passo]) for (let i = 0; i < t.length; i++) {
    const c = t.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = (Math.imul(h2, 33) + c) | 0;
  }
  return (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
};
M.assinaturaLaco = assinatura;
const memoOk = new WeakMap();
M.gatOk = g => {
  if (memoOk.has(g)) return memoOk.get(g);
  if (g.ev === 'viraParaMana' && M.gatManaOk(g)) { memoOk.set(g, true); return true; }   // de mana: mana.ts (605.1b); com alvo: pilha (605.5a)
  let ok = EV_OK.has(g.ev) && (g.ev === 'capitulo' || g.ev === 'nivel' || g.ev === 'gasta' || g.ev === 'rolaDado' ? Number.isInteger(g.n) && g.n > 0 : g.n === undefined) && Object.keys(g).every(k => CAMPOS_OK.has(k)) && (!g.grupo || g.ev === 'descarta' || g.ev === 'dano' || g.ev === 'moe' || g.ev === 'entra' || g.ev === 'ataca' || g.ev === 'naoBloqueada' || g.ev === 'fichaCriada' || g.ev === 'vira' || g.ev === 'marcadorPosto' || g.ev === 'saiCemiterio' || g.ev === 'vaiExilio' || SAIDA.has(g.ev)) && (!g.marc || g.ev === 'marcadorPosto' || g.ev === 'marcadorTirado') && ((!g.de && !g.naoDe) || g.ev === 'vaiCemiterio' || g.ev === 'entra' || g.ev === 'conjura' || g.ev === 'jogaTerreno') && (!g.ouCopia || (g.ouCopia === true && g.ev === 'conjura' && !g.de && !g.naoDe && !g.comManaDe)) && (!g.aOponente || g.ev === 'dano' || g.ev === 'danoUmaVez' || g.ev === 'atacaJogador') && (!g.defensor || (g.ev === 'atacaJogador' && ['voce', 'voceOuPw', 'encantado', 'encantadoOuPw'].includes(g.defensor)) || (g.ev === 'naoBloqueada' && g.defensor === 'voce') || (g.ev === 'ataca' && (g.defensor === 'voceOuPw' || g.defensor === 'encantado'))) && (!g.sozinha || (g.sozinha === true && g.ev === 'ataca')) && (!g.naoMorre || g.ev === 'sai') && (!g.naoJogado || g.ev === 'entra') && (!g.paraZona || (g.ev === 'sai' && Array.isArray(g.paraZona))) && (!g.aJogador || (g.aJogador === true && (g.ev === 'dano' || g.ev === 'danoUmaVez' || g.ev === 'naoBloqueada' || g.ev === 'atacantesDeclarados')) || (g.aJogador === 'encantado' && g.ev === 'dano')) && (!g.aJogadorOuPw || g.ev === 'dano' || g.ev === 'danoUmaVez') && (!g.aJogadorOuBatalha || g.ev === 'dano') && (!g.excesso || (g.excesso === true && g.ev === 'dano')) && (!g.juntaJogadores || (g.juntaJogadores === true && g.ev === 'danoUmaVez')) && (!g.porVoce || (g.porVoce === true && g.ev === 'vira')) && (!g.limite || g.limite === 'umaPorTurno' || (g.limite === 'seFez' && !!g.talvez)) && (!g.primeiraNoTurno || (g.primeiraNoTurno === true && g.ev === 'conjura')) && (!g.porAtivada || (g.porAtivada === true && g.ev === 'alvoDe')) && (!g.porOponente || (g.porOponente === true && g.ev === 'descarta' && !g.grupo)) && (g.comX === undefined || (g.comX === true && g.ev === 'ativa')) && (!g.deLealdade || (g.deLealdade === true && g.ev === 'ativa')) && (!g.naoPrimeira || (g.naoPrimeira === true && (g.ev === 'compra' || g.ev === 'conjura'))) && (g.nCompra === undefined || (Number.isInteger(g.nCompra) && g.nCompra > 0 && g.ev === 'compra')) && (!g.naoPorEste || (g.naoPorEste === true && g.ev === 'entra')) && (!g.ouConjurada || (g.ouConjurada === true && g.ev === 'entra' && !!g.de)) && M.fxSuportado(g.fx)   // modal: o modo é escolhido ao pôr na pilha (603.3c, PROC.gatilhos)
    && (g.alvos || []).every(M.alvoSuportado) && M.alvosGatOk(g)   // {alvo:N} sem o alvo N declarado: não joga (fx/temporario.ts)
    && (!g.quem || M.filtroOk(g.quem)) && (!g.por || M.filtroOk(g.por)) && (!g.recebe || (g.ev === 'dano' && M.filtroOk(g.recebe)));
  if (ok && g.se) ok = Object.keys(g.se).every(k => ['existe', 'semDanoCombate', 'eventoMais', 'contra', 'controla', 'turno', 'vidaMin', 'vidaMax', 'conta', 'conjuradaCom', 'palavra', 'objBate', 'temIniciativa', 'monarca', 'haMonarca', 'completouMasmorra', 'desceu', 'maisTerrenosOponente', 'modoEscolhido', 'primeiroCombate', 'primeiraManutencao', 'primeiroFinal', 'fasePrincipal', 'nao', 'emCombate', 'atacadoPor', 'danoCombateCom'].includes(k)) && M.condValorOk(g.se) && (!g.se.objBate || M.seOk(g.se)) && (!g.se.atacadoPor || M.filtroOk(g.se.atacadoPor)) && (!g.se.nao || M.seOk(g.se.nao));   // nao: "if it isn't that player's turn" (Tataru Taru)
  memoOk.set(g, ok); return ok;
};
// 'encantado': o jogador que esta Aura encanta ("enchanted player's upkeep", "whenever enchanted player casts": maldições, 303.4a)
const relJog = (r: string, j: number, ctrl: number, e?: Estado, ctx?: Ctx) => r === 'encantado' ? !!e && !!ctx && j === M.encantadoDe(e, ctx) : r === 'ctrlAnexada' ? !!e && !!ctx && j === M.ctrlDoAnexo(e, ctx) : r === 'escolhido' ? !!e && M.jogsEscolhidos(e, ctx).includes(j) : r === 'voce' ? j === ctrl : r === 'oponente' || r === 'oponenteEscolhido' ? j !== ctrl : true;
const bate = (e: Estado, o: Obj, f: Filtro, ctx: Ctx) => { try { return M.bate(e, o, f, ctx); } catch (_) { return false; } };
const cond = (e: Estado, se: Cond, ctx: Ctx) => { if (!se) return true; try { return M.condicao(e, se, ctx); } catch (_) { return false; } };

// o gatilho g da fonte F bate no evento ev?
function bateEv(e: Estado, g: Gatilho, ev: Evento, F: FonteGat): boolean {
  const ctx = { voce: F.ctrl, este: F.id, movidos: F.movidos }, rj = (r: string, j: number) => relJog(r, j, F.ctrl, e, ctx), q = (o?: Obj) => !g.quem || (!!o && bate(e, o, g.quem, ctx));   // movidos: os afetados do efeito temporário (filtro lembrada: Tamiyo +1)
  switch (g.ev) {
    case 'entra': return ev.ev === 'zona' && ev.para === 'campo' && (!g.de || ev.de === g.de || (g.ouConjurada && ev.de === 'pilha' && !!e.objs[ev.id] && e.objs[ev.id].conjDe === g.de)) && (!g.naoDe || ev.de !== g.naoDe) && (!g.naoPorEste || ev.porFx !== F.id) && (!g.naoJogado || e.terrenoJogado !== ev.id) && q(e.objs[ev.id]);   // naoPorEste: "if it wasn't put onto the battlefield with this ability" (Kodama of the East Tree); ouConjurada: "entered from a graveyard or was cast from a graveyard" (Kotis)   // de: "enters from a graveyard" (River Kelpie, Kotis)
    case 'viradaParaCima': case 'transforma': return ev.ev === g.ev && !!e.objs[ev.id] && e.objs[ev.id].ts === ev.ts && (g.quem ? q(e.objs[ev.id]) : ev.id === F.id);   // 708.8: "when this is turned face up" (quem: de outra); transforma: "when this transforms into [face]", o gatilho é o da face nova (712.6d)
    case 'destranca': {                                                                // 709.5h: "when you unlock this door": a porta destrancada
      if (ev.ev !== 'destranca' || ev.id !== F.id || ev.ts !== F.ts || F.ficha) return false;
      return (M.dadoFace(M.carta(F.n), ev.porta === 'e' ? 'esq' : 0).gat || []).includes(g);
    }
    case 'destrancaTotal': return M.destrancouTotal(e, ev, F.ctrl) && q(e.objs[ev.id]);   // "whenever you fully unlock a Room" (gatilhos-kw.ts)
    case 'ficaMonstruosa': return ev.ev === 'ficaMonstruosa' && !!e.objs[ev.id] && e.objs[ev.id].ts === ev.ts && q(e.objs[ev.id]);   // 701.37b
    case 'vira': return ev.ev === 'vira' && !!e.objs[ev.id] && e.objs[ev.id].ts === ev.ts && q(e.objs[ev.id]) && (!g.porVoce || e.viraPor === F.ctrl);
    case 'viraParaMana': return ev.ev === 'vira' && e.viraMana === ev.id && !M.gatManaOk(g) && e.objs[ev.id]?.ts === ev.ts && q(e.objs[ev.id]);   // 605.5a
    case 'fichaCriada': return ev.ev === 'fichaCriada' && rj(g.jog || 'qualquer', ev.j) && !!e.objs[ev.id] && e.objs[ev.id].ts === ev.ts && q(e.objs[ev.id]);   // 111.2: quem cria = ev.j
    case 'morre': return ev.ev === 'zona' && ev.de === 'campo' && ev.para === 'cemiterio' && M.temTipo(e, ev.snap, 'Creature') && q(ev.snap);   // 700.4
    case 'sai': return ev.ev === 'zona' && ev.de === 'campo' && q(ev.snap) && (!g.paraZona || g.paraZona.includes(ev.para)) && !(g.naoMorre && ev.para === 'cemiterio' && M.temTipo(e, ev.snap, 'Creature'));   // "sai sem morrer" (700.4)
    case 'vaiExilio': return ev.ev === 'zona' && ev.para === 'exilio' && ['grimorio', 'cemiterio'].includes(ev.de) && rj(g.jog || 'voce', e.objs[ev.id].dono); case 'saiCemiterio': return ev.ev === 'zona' && ev.de === 'cemiterio' && q(ev.snapCem || e.objs[ev.id]);   // "one or more cards leave your graveyard" (Syr Konrad, Teval)
    case 'sacrificado': return ev.ev === 'zona' && ev.de === 'campo' && !!ev.sac && q(ev.snap);   // 701.21: quem sacrifica é o controlador (snap.ctrl)
    case 'vaiCemiterio': return ev.ev === 'zona' && ev.para === 'cemiterio' && (!g.de || ev.de === g.de) && (!g.naoDe || ev.de !== g.naoDe) && q(ev.snap || e.objs[ev.id]);
    case 'ataca': if (g.sozinha && e.turno.combate?.atk.length !== 1) return false;   // voceOuPw (Revenge of Ravens); encantado: Curse of Predation; 506.5
      return ev.ev === 'ataca' && q(e.objs[ev.id]) && (!g.defensor || ev.def === (g.defensor === 'encantado' ? M.encantadoDe(e, ctx) : F.ctrl));
    case 'disparaAtacando': return ev.ev === 'disparaAtacando' && !!e.objs[ev.id] && e.objs[ev.id].ts === ev.ts && q(e.objs[ev.id]);   // "a creature you control attacking causes a triggered ability of that creature to trigger" (Firebender Ascension)
    case 'explora': return ev.ev === 'explora' && (g.revelaTerreno === undefined || ev.terreno === g.revelaTerreno) && q(e.objs[ev.id]);   // CR 701.44c: "whenever a creature you control explores" (revelaTerreno: "explores a land / nonland card", Nicanzil)
    case 'atacantesDeclarados': return ev.ev === 'atacantesDeclarados' && (!g.jog || rj(g.jog, ev.j)) && (!g.quem && !g.aJogador || ((e.turno.combate || {}).atk || []).filter((r: Atacante) => !g.aJogador || r.alvo?.jog !== undefined).some((r: Atacante) => !!e.objs[r.id] && (!g.quem || q(e.objs[r.id]))));   // aJogador: "attack a player" (Dollmaker's Shop; 506.2)   // "with one or more equipped creatures" (Akiri)
    case 'atacaJogador': return ev.ev === 'atacaJogador' && !g.quem && rj(g.jog || 'qualquer', ev.j) && (!g.aOponente || ev.jog !== F.ctrl) && (!ev.soPw || g.defensor === 'voceOuPw' || g.defensor === 'encantadoOuPw') && (!g.defensor || ev.jog === (g.defensor.startsWith('encantado') ? M.encantadoDe(e, { este: F.id, voce: F.ctrl }) : F.ctrl));   // ev.j atacou ev.jog
    case 'bloqueia': case 'bloqueada': return ev.ev === g.ev && (!ev.mais || !!g.cadaBloqueada) && q(e.objs[ev.id]);   // bloqueada: "becomes blocked" (509.3c)
    case 'naoBloqueada': return ev.ev === 'naoBloqueada' && (!g.aJogador || ev.jog !== undefined) && (g.defensor !== 'voce' || ev.jog === F.ctrl) && q(e.objs[ev.id]);   // 509.3g; aJogador: "attacks a player and isn't blocked"; defensor voce: "attack you"
    case 'dano': return ev.ev === 'dano' && (g.combate === undefined || !!ev.combate === g.combate) && (!g.excesso || !!ev.exc) && (!g.recebe || (ev.o !== undefined && !!e.objs[ev.o] && bate(e, e.objs[ev.o], g.recebe, ctx))) && (!g.aJogador || (ev.jog !== undefined && (g.aJogador !== 'encantado' || ev.jog === M.encantadoDe(e, { este: F.id, voce: F.ctrl })))) && (!g.aJogadorOuPw || ev.jog !== undefined || (ev.o !== undefined && !!e.objs[ev.o] && M.temTipo(e, e.objs[ev.o], 'Planeswalker'))) && (!g.aJogadorOuBatalha || ev.jog !== undefined || (ev.o !== undefined && !!e.objs[ev.o] && M.temTipo(e, e.objs[ev.o], 'Battle'))) && (!g.aOponente || (ev.jog !== undefined && ev.jog !== F.ctrl)) && (!g.jog || (ev.jog !== undefined && rj(g.jog, ev.jog))) && (g._jog === undefined || ev.jog === g._jog) && q(ev.snap || e.objs[ev.fonte]);   // _jog: o jogAlvo fixado no efeito temporário (Great Train Heist); jog: quem levou o dano (No Mercy: 'voce'; 120.3)
    // "uma ou mais … causam dano de combate a um jogador" (Prosperous Thief): o mesmo teste do dano, uma vez só por lote (abaixo)
    // recebe: quem levou o dano é um objeto que bate (enrage: {este: true}; Wrathful Raptors: Dinossauro seu)
    case 'danoUmaVez': return bateEv(e, { ...g, ev: 'dano' }, ev, F);
    case 'conjura': return (ev.ev === 'conjura' || (g.ouCopia && ev.ev === 'copia')) && rj(g.jog || 'qualquer', ev.j) && (!g.de || ev.de === g.de) && (!g.naoDe || ev.de !== g.naoDe) && (!g.comManaDe || (ev.fontes || []).includes(F.id)) && q(e.objs[ev.id]);   // comManaDe 'este': a mana desta pagou (Tecutlan; só a do plano de pagamento, não a que já estava na reserva)   // de/naoDe: de onde foi conjurada
    case 'cicla': return ev.ev === 'cicla' && rj(g.jog || 'voce', ev.j) && q(e.objs[ev.id]);          // 702.29
    case 'mentora': return M.bateMentora(ev, q, e); case 'desanexa': return M.bateDesanexa(ev, q, e); case 'tripulada': return ev.ev === 'tripulada' && !!e.objs[ev.id] && e.objs[ev.id].ts === ev.ts && q(e.objs[ev.id]);   // 702.122c: "whenever this Vehicle becomes crewed" (Mobilizer Mech); desanexa: "whenever this Equipment becomes unattached" (estado/desanexa.ts)
    case 'desvira': return ev.ev === 'desvira' && q(e.objs[ev.id]);                                                 // 701.26b
    case 'jogaTerreno': return ev.ev === 'jogaTerreno' && rj(g.jog || 'voce', ev.j) && (!g.de || ev.de === g.de) && (!g.naoDe || ev.de !== g.naoDe) && q(e.objs[ev.id]);
    case 'marcadorPosto': return ev.ev === 'marcadorPosto' && (!g.marc || g.marc === ev.t) && (!g.jog || rj(g.jog, ev.j))   // jog: quem pôs ("whenever you put", All Will Be One)
      && (ev.jog !== undefined ? !g.quem : !!e.objs[ev.id] && e.objs[ev.id].ts === ev.ts && q(e.objs[ev.id]));   // 122.6: o evento já é o lote (grupo); em jogador (122.1) só sem 'quem' ("on a permanent or player")
    case 'marcadorTirado': return ev.ev === 'marcadorTirado' && (!g.marc || g.marc === ev.t) && !!e.objs[ev.id] && e.objs[ev.id].ts === ev.ts && q(e.objs[ev.id]);   // 122.8: um evento por objeto (Chandra, Fire Artisan: quem {este})
    case 'prolifera': return ev.ev === 'prolifera' && rj(g.jog || 'voce', ev.j);
    case 'danoPrevenido': return ev.ev === 'danoPrevenido' && rj(g.jog || 'qualquer', ev.jog);   // 615: o dano a um jogador foi prevenido (ev.q = quanto)
    case 'rolaDado': return ev.ev === 'rolaDado' && ev.v >= g.n && rj(g.jog || 'voce', ev.j);   // "whenever you roll a N or higher" (Mr. House; 706)
    case 'ganhaMoeda': return ev.ev === 'ganhaMoeda' && rj(g.jog || 'voce', ev.j);   // "whenever a player wins a coin flip" (Okaun; 705)
    case 'perdeMoeda': return ev.ev === 'perdeMoeda' && rj(g.jog || 'voce', ev.j);   // "whenever you lose a coin flip" (Karplusan Minotaur)
    case 'gasta': return ev.ev === 'gasta' && ev.n === g.n && rj(g.jog || 'qualquer', ev.j);   // expend N (gastar): a N-ésima mana gasta em mágicas no turno
    case 'capitulo': return ev.ev === 'capitulo' && ev.id === F.id && ev.ts === F.ts && ev.de < g.n && ev.para >= g.n;   // CR 714.2b
    // masmorras.ts: entrar numa sala (309.4c), completar (309.7), tomar a iniciativa (727.2); jog: de quem (padrão: você)
    case 'sala': case 'completaMasmorra': case 'tomaIniciativa': case 'procura': case 'anula': return ev.ev === g.ev && rj(g.jog || 'voce', ev.j);
    case 'ativa':   // 602.2 (não de mana); snap: LKI da fonte sacrificada (Harsh Mentor); {X}; deLealdade (Rowan's Talent); kwAtv: ninjutsu… (Satoru)
      return ev.ev === 'ativa' && rj(g.jog || 'voce', ev.j) && q(ev.snap || e.objs[ev.id]) && (!g.comX || !!ev.comX) && (!g.deLealdade || !!ev.leal)
        && (!g.kwAtv || ev.kwAtv === g.kwAtv);
    case 'portador': return ev.ev === 'portador' && rj(g.jog || 'voce', ev.j) && q(e.objs[ev.id]);   // 701.54a: "whenever you choose a creature as your Ring-bearer" (mesmo a de antes)
    case 'nivel': return ev.ev === 'nivel' && ev.id === F.id && ev.ts === F.ts && ev.n === g.n;   // CR 716.2b: "quando esta Classe vira nível N"
    case 'fase': return ev.ev === 'fase' && (ev.passo === g.passo || ((g.passo === 'proximaPrincipal' || g.passo === 'cadaPrincipal') && /^principal/.test(ev.passo))) && rj(g.deQuem || 'voce', ev.ativo);
    case 'compra': return ev.ev === 'compra' && (!g.quem || rj(g.quem.ctrl || 'qualquer', ev.j)) && (!g.jog || rj(g.jog, ev.j));
    case 'descarta': return g.grupo                    // CR 701.9: uma vez por carta, ou uma vez pelo lote ("one or more")
      ? ev.ev === 'descartaGrupo' && rj(g.jog || 'qualquer', ev.j) && (!g.quem || ev.ids.some((id: number) => bate(e, e.objs[id], g.quem, ctx)))
      : ev.ev === 'descarta' && rj(g.jog || 'qualquer', ev.j) && q(e.objs[ev.id]) && (!g.porOponente || ev.porJog >= 0 && ev.porJog !== F.ctrl);
    case 'moe': return g.grupo                         // CR 701.13: "whenever a player mills a nonland card" (uma por carta) ou "one or more" (o lote)
      ? ev.ev === 'moeGrupo' && ev.ids.some((id: number) => rj(g.jog || 'qualquer', e.objs[id].dono) && q(e.objs[id]))
      : ev.ev === 'moe' && rj(g.jog || 'qualquer', ev.j) && q(e.objs[ev.id]);
    // 119.9/119.10; perdeJogo: 800.4a (Curse of Vengeance); crime: 700.13 (Magda); vidência/vigiar: 701.22b/701.25c (Planetarium)
    case 'ganhaVida': case 'perdeVida': case 'perdeJogo': case 'crime': case 'videncia': case 'videnciaFundo': case 'vigia': case 'videnciaOuVigia':
      return (ev.ev === g.ev || (g.ev === 'videnciaOuVigia' && (ev.ev === 'videncia' || ev.ev === 'vigia'))) && rj(g.jog || 'voce', ev.j);
    case 'alvoDe': {                                   // CR 115.1, 603.2: "becomes the target of" (ao conjurar/ativar/pôr na pilha)
      if (ev.ev !== 'alvoDe' || !q(e.objs[ev.id])) return false;
      if (g.porAtivada) { const H = e.objs[ev.por]; if (!H || !H.hab || H.hab.k === undefined || H.hab.gat !== undefined) return false; }   // habilidade ativada (602), não gatilho nem mágica
      if (!g.por) return true; const P = e.objs[ev.por];                        // habilidade na pilha não tem tipo (CR 113.1): filtro de tipo não pega
      return !!P && !(P.hab && g.por.tipo) && bate(e, P, g.por, ctx);
    }
  }
  return false;
}
// "é posto num cemitério de qualquer lugar" (Kozilek, Blightsteel, Ulamog): vindo da mão ou do grimório a carta já
// está no cemitério e o gatilho é dela lá; vindo do campo vale o olhar para trás (603.10a) e o cemitério não conta de novo
const deQualquerLugar = (g: Gatilho) => g.ev === 'vaiCemiterio' && !!g.quem && g.quem.este === true && !g.de && !g.zonaAtiva;
const zonas = (g: Gatilho): string[] => g.zonaAtiva || (deQualquerLugar(g) ? ['campo', 'cemiterio'] : ['campo']);

// ---------- gatilho atrasado (CR 603.7) ----------
// e.atras = [{g, ctrl, fonte, n, t (turno em que nasceu), lki, mem, ts}]. g é um gatilho comum com nesteTurno/proximoTurno (M.atrasadoOk: atrasados.ts).
function atrasados(e: Estado, ev: Evento, desde = 0) {   // desde: só os criados depois (Ether: o atrasado nasce da mana paga na própria conjuração, 601.2g-i)
  if (!e.atras || !e.atras.length) return;
  for (const A of e.atras) {
    if (A.feito || (desde && !(A.ts > desde)) || (A.g.proximoTurno && e.turno.n <= A.t)) continue;
    if (A.g.nesteTurno && e.turno.n !== A.t) { A.feito = true; continue; }
    const F = { id: A.fonte, ctrl: A.ctrl, ts: A.lki ? A.lki.ts : -1, movidos: A.mem && A.mem.lembradas };   // quem {lembrada}: "that token" (Ugin +1)
    if (['oponenteEscolhido', 'donoDoAlvo'].includes(A.g.deQuem!) && (ev.ev !== 'fase' || ev.ativo !== A.mem?.jog)) continue;   // o jogador preso ao criar
    if (!bateEv(e, A.g, ev, F) || !cond(e, A.g.se, { voce: A.ctrl, este: A.fonte })) continue;
    if (!A.sempre) A.feito = true;                                                        // 603.7c: uma vez só (o do paradigma, 702.192a, se repete)
    e.pend.push({ fonte: A.fonte, ts: F.ts, ctrl: A.ctrl, k: 'atrasado', g: A.g, n: A.n, face: null, ficha: null, lki: A.lki, mem: A.mem, ev: { ...ev, snap: undefined, ...(A.mem && A.mem.ev) } });
  }
  e.atras = e.atras.filter(A => !A.feito);
}
const juntarDano = (e: Estado, g: Gatilho, ev: Evento, mesmo: (p: any) => boolean) => {   // danoUmaVez (510.2): 1 por ferido; juntaJogadores: 1 só
  const p0 = e.pend.find(p => mesmo(p) && (g.juntaJogadores || p.ev.jog === ev.jog)); if (!p0) return false; if (!g.juntaJogadores) p0.ev.q = (p0.ev.q || 0) + (ev.q || 0);
  else if (ev.jog !== undefined) p0.ev.jogs = [...new Set([...(p0.ev.jogs || (p0.ev.jog !== undefined ? [p0.ev.jog] : [])), ev.jog])]; return true; };
// gatilho de emblema (114.4) e de efeito temporário (603.7a): em e.efTemp, sem objeto; dispara toda vez enquanto durar (não é atrasado). Emblema: fonte -1.
function temporarios(e: Estado, ev: Evento, desde = 0) {   // desde: só os criados depois (mana paga na própria conjuração, Magus Lucea Kane)
  for (const t of e.efTemp || []) {
    if (!t.gat || !t.gat.length || t.ts <= desde) continue;
    const S = !t.emb && t.este && e.objs[t.este.id], id = S && S.ts === t.este!.ts ? S.id : -1;   // 603.7d: a fonte é quem criou o efeito
    const F = { id, ctrl: t.ctrl, ts: t.ts, movidos: t.ids || undefined };
    for (const g of t.gat) {
      if (M.tempGasto(e, t, g) || !bateEv(e, g, ev, F) || !M.contaNoTurnoOk(e, g, ev, F) || !cond(e, g.se, { voce: t.ctrl, este: id, ev })) continue; M.tempUsar(e, t, g);   // gat-temp-uso.ts
      if (g.ev === 'danoUmaVez' && juntarDano(e, g, ev, p => p.g === g && p.ts === t.ts)) continue;   // Jace, Cunning Castaway +1
      for (let v = 1 + (t.emb ? M.gatExtrasEmblema(e, t.ctrl, g, ev) : 0); v > 0; v--) e.pend.push({ fonte: id, ts: t.ts, ctrl: t.ctrl, k: 'atrasado', g, n: t.n, face: null, ficha: null, lki: null, ev: { ...ev, snap: undefined }, mem: g._mem });
    }
  }
} M.temporariosNovos = (e: Estado, ev: Evento, desde: number) => { temporarios(e, ev, desde); atrasados(e, ev, desde); };

// ---------- dobraGatilho (CR 603.2d): "dispara uma vez a mais" ----------
// est {modo:'dobraGatilho', afeta: filtro da FONTE, evs?: só esses eventos, causa?: objeto que causa}. Cada uma soma 1 (duas Harmonic Prodigy = 3).
// naoDispara, mesmos campos (Elesh Norn do lado do oponente, Torpor Orb): uma que vale e o gatilho não dispara (-1).
const causasDe = (e: Estado, ev: Evento): Obj[] => {
  if (ev.ev === 'atacantesDeclarados') return ((e.turno.combate || {}).atk || []).map((r: Atacante) => e.objs[r.id]).filter(Boolean);
  const o = ev.snap || e.objs[ev.id];
  return o ? [o] : [];
};
const evsBatem = (e: Estado, evs: string[], g: Gatilho, ev: Evento) => evs.includes(g.ev) || (ev.ev === 'zona' && ev.de === 'campo' && SAIDA.has(g.ev) && g.ev !== 'desanexa' && (evs.includes('sai') || (evs.includes('morre') && g.ev !== 'sacrificado' && ev.para === 'cemiterio' && !!ev.snap && M.temTipo(e, ev.snap, 'Creature'))));   // evs pela CAUSA (700.4): 'sai' = todo gatilho de saída do campo; 'morre' = criatura do campo ao cemitério
function extras(e: Estado, F: Obj, g: Gatilho, ev: Evento) {
  let n = 0;
  for (const id of M.indiceCampo(e).est) {                                               // só quem tem estática
    const S = e.objs[id];
    for (const s of M.dadoDe(e, S).est || []) {
      if ((s.modo !== 'dobraGatilho' && s.modo !== 'naoDispara') || !s.afeta || typeof s.afeta !== 'object') continue;
      if (s.evs && !evsBatem(e, s.evs, g, ev)) continue;
      const ctx = { voce: S.ctrl, este: S.id }, naPilha = F.zona === 'pilha'; if (naPilha && !s.magicas) continue;   // mágica: Echoes of Eternity
      const Fz = F.zona === 'campo' || naPilha ? F : { ...F, zona: 'campo' as const };   // olhou para trás (603.10a): era permanente
      if (!M.filtroOk(s.afeta) || !bate(e, Fz, naPilha ? { ...s.afeta, zona: 'pilha' } : s.afeta, ctx)) continue;
      if (s.causa && (!M.filtroOk(s.causa) || !causasDe(e, ev).some(c => bate(e, c, s.causa, ctx)))) continue;
      if (s.modo === 'naoDispara') return -1;
      n++;
    }
  }
  return n;
} M.gatExtras = extras; M.gatEvsBatem = evsBatem; M.gatCausas = causasDe;
// fabricar N (CR 702.123a): gatilho de entrar implícito da palavra-chave
const GAT_PERSISTIR = { ev: 'morre', fx: [{ op: 'persistir' }] };
const GAT_IMORTAL = { ev: 'morre', fx: [{ op: 'persistir', marc: '+1/+1' }] };   // imortal (undying, 702.93a): o mesmo retorno, com +1/+1
const GAT_DESAPARECER = { ev: 'fase', passo: 'manutencao', fx: [{ op: 'desaparecer' }] };   // 702.63a
const ATACA = { ev: 'ataca', quem: { este: true } }, FIM_COMB = { ev: 'fase', passo: 'fimCombate', deQuem: 'voce', nesteTurno: true };
const GAT_ATACA: Record<string, Gatilho> = { miriade: { ...ATACA, fx: [{ op: 'miriade' }] },   // decaída (702.147a): sacrifica no fim do combate
  decaida: { ...ATACA, fx: [{ op: 'gatilhoAtrasado', quando: { ...FIM_COMB, fx: [{ op: 'sacrificar', em: 'este' }] } }] } } as any;
const GAT_MORRE = { ev: 'morre' } as Gatilho;   // só para o extras() ler o evento do pós-vida
const ESPIRITO = { pt: [1, 1], cores: 'WB', tipos: ['Creature'], sub: ['Spirit'], kw: [{ k: 'voar' }] };
// esconderijo N (CR 702.75a): idem, um gatilho por instância (702.75b não junta)
const KW_ENTRA = new WeakMap<object, any[]>();
const kwEntraDe = (d: Dado) => {
  let l = KW_ENTRA.get(d);
  if (!l) KW_ENTRA.set(d, (l = (d.kw || []).flatMap((x: PalavraChave) => M.kwEntraGats(x))));   // fabricar, esconderijo, parceiro com (gatilhos-kw.ts)
  return l as any[];
};
// eco (CR 702.30a): "no começo da sua manutenção, se veio para o seu controle desde a sua última manutenção, sacrifique
// a menos que pague o eco". o.eco marca a entrada no campo; a 1ª manutenção de quem controla dispara e apaga a marca.
// Troca de controle remarca (M.recalcCtrl, estado.ts): o novo controlador paga na manutenção dele.
const ECO = new WeakMap<object, any>();
const ecoDe = (kw: PalavraChave) => { let g = ECO.get(kw); if (!g) ECO.set(kw, (g = { ev: 'fase', passo: 'manutencao', fx: [{ op: 'sacrificar', em: 'este', aMenosQue: { quem: 'voce', custo: { mana: kw.custo } } }] })); return g; };
// p.face: a face que estava para cima quando disparou (dupla face transformada tem outros gatilhos, 712.6d)
M.gatilhoDe = (p: Pendente) => p.g || (p.ficha || M.dadoFace(M.carta(p.n), p.face)).gat[p.k];

// ---------- evento: dispara na hora (603.2) ----------
// quem tem gatilho que vale no cemitério: candidatos guardados por id (todo objeto nasce com e.prox++ e o dado de
// fora do campo é sempre a frente, que não muda); a cada evento só os novos ids são olhados. Varrer os cemitérios a
// cada evento era O(n²) numa limpeza de milhares de fichas (elas ficam no cemitério até as ABE).
const CEM = new WeakMap<any, { p: number; ids: number[] }>();
const temGatCem = (d: Dado) => !!d.gat && d.gat.some((g: Gatilho) => zonas(g).includes('cemiterio'));
function noCemiterio(e: Estado) {
  let C = CEM.get(e);
  if (!C) { C = { p: 0, ids: [] }; CEM.set(e, C); }
  if (C.p !== e.prox) {
    const ini = C.p > e.prox ? 0 : C.p; if (!ini) C.ids = [];
    for (let id = ini; id < e.prox; id++) { const o = e.objs[id]; if (o && !o.hab && temGatCem(o.ficha || M.carta(o.n))) C.ids.push(id); }
    C.p = e.prox;
  }
  const r: any[] = [];
  for (let j = 0; j < e.jogs.length; j++) {                                            // na ordem de antes: jogador, posição
    const cem = e.jogs[j].zonas.cemiterio;
    const l = C.ids.map(id => e.objs[id]).filter(o => o && o.zona === 'cemiterio' && o.dono === j && temGatCem(M.dadoDe(e, o)));
    if (l.length > 1) l.sort((a, b) => cem.indexOf(a.id) - cem.indexOf(b.id));
    r.push(...l);
  }
  return r;
}
// lote (quem saiu desde o último pôr gatilhos): quem tem gatilho, quem dá habilidade (= M.loteHabil) e o conjunto,
// mantidos a cada saída — varrer o lote inteiro a cada morte era O(n²) numa limpeza de milhares de fichas
const LOTE = new WeakMap<any[], { n: number; gat: any[]; gs: Set<any>; hab: any[]; set: Set<any> }>();
const daHabil = (e: Estado, S: Obj) => (M.dadoDe(e, S).est || []).some((s: Estatica) => s.modo === 'continuo' && s.habil);
function loteInfo(e: Estado, lote: Obj[]) {
  let I = LOTE.get(lote);
  if (!I || I.n > lote.length) { I = { n: 0, gat: [], gs: new Set(), hab: [], set: new Set() }; LOTE.set(lote, I); }
  for (; I.n < lote.length; I.n++) {
    const S = lote[I.n]; I.set.add(S);
    if (M.dadoDe(e, S).gat || (S.ganhos && (S.ganhos.gat || S.ganhos.gatS)) || M.ehPortador(e, S)) { I.gat.push(S); I.gs.add(S); }
    if (daHabil(e, S)) I.hab.push(S);
  }
  return I;
}
// a partida tem soulbond/evoluir em algum dado (carta, face, ficha)? Sem isso nenhuma criatura do campo os tem nem pode
// ganhar (quem dá a palavra-chave também a escreve no dado), e o laço da criatura que entra não lê o campo: milhares de
// Goblins do Krenko entrando = O(n²). Confere cada objeto novo uma vez (e.prox só cresce), como o fontesFora.
const SB_EVO = new WeakMap<any, { k: number; tem: boolean }>(), SB_DADO = new WeakMap<object, boolean>();
const dadoTemSbEvo = (d: Dado | null) => { if (!d || typeof d !== 'object') return false; let r = SB_DADO.get(d); if (r === undefined) SB_DADO.set(d, (r = /"(soulbond|evoluir)"/.test(JSON.stringify(d)))); return r; };
function temSbEvo(e: Estado) {
  let C = SB_EVO.get(e); if (!C) SB_EVO.set(e, (C = { k: 0, tem: false }));
  for (; !C.tem && C.k < e.prox; C.k++) {
    const o = e.objs[C.k]; if (!o) continue;
    let d: Dado | null = null; if (!o.ficha && !o.clone && o.n) try { d = M.carta(o.n); } catch (_) { d = null; }   // ficha/cópia: o dado é o.ficha/o.clone (não está no banco)
    if (dadoTemSbEvo(d) || dadoTemSbEvo(o.ficha) || dadoTemSbEvo(o.clone)) C.tem = true;
  }
  return C.tem;
}
M.evento = (e, ev) => { if (ev.ev === 'conjura' && ev.x === undefined && e.objs[ev.id]?.pil) ev.x = e.objs[ev.id].pil.x;   // X no evento (603.4)
  // "the next spell you cast this turn …" (Mistrise Village, CR 611.2): o efeito se prende à mágica quando ela é conjurada (601.2i)
  if (ev.ev === 'conjura' && e.efTemp) for (const t of e.efTemp) if (t.proxMag && !t.mag && t.ctrl === ev.j && e.objs[ev.id]
    && M.proximaBate(e, t, e.objs[ev.id])) t.mag = { id: ev.id, ts: e.objs[ev.id].ts };   // lampejo: a próxima DO TIPO (Progenitor's Icon); depois não vale mais
  if (!e.pend || (e.turno.passo === 'mulligan')) return;
  const saida = ev.ev === 'zona' && ev.de === 'campo';
  if (saida) (e.lote = e.lote || []).push(ev.snap);
  const fontes: any[] = [], atacando: any[] = [];
  const hab = M.temHabil(e);                                                            // caminho comum: sem habilidade dada
  const C: Ref[] | null = hab ? M.gatAlvos(e, ev.ev) : null;                                  // habilidade dada que é gatilho só chega a estes (null: a qualquer um)
  const L = saida ? loteInfo(e, e.lote) : null, lhab = L && L.hab.length ? L.hab : undefined;
  // juntar as fontes e a varredura só leem o campo (pend/lim/disp não mudam camadas): um lote só para as duas (mil
  // fichas = uma contagem do Coat of Arms; com habilidade dada o gatDe de cada objeto do campo também cai no lote)
  if (M.loteSo(() => {
  if (hab && !C) { for (const id of e.campo) { const o = e.objs[id]; if (M.gatDe(e, o).length) fontes.push(o); } }
  else if (hab) {                                                                       // índice + os poucos a que a habilidade dada chega, na ordem do campo
    const I = M.indiceCampo(e), ids = new Set(I.gat);
    for (const c of C!) { const o = e.objs[c.id]; if (o && o.zona === 'campo' && o.ts === c.ts) ids.add(c.id); }
    const l = ids.size > I.gat.length ? [...ids].sort((a, b) => I.pos.get(a) - I.pos.get(b)) : I.gat;
    for (const id of l) { const o = e.objs[id]; if (M.gatDe(e, o).length) fontes.push(o); }
  }
  else for (const id of M.indiceCampo(e).gat) fontes.push(e.objs[id]);                  // índice: só quem tem gatilho
  if (L) {                                                                              // 603.10a: olha para trás (habilidade dada também)
    if (hab && C && !lhab) { for (const s of e.lote) if ((L.gs.has(s) || C.some(c => c.id === s.id && c.ts === s.ts)) && M.gatDe(e, s).length) fontes.push(s); }
    else if (hab || lhab) { for (const s of e.lote) if (M.gatDe(e, s, lhab).length) fontes.push(s); }
    else for (const s of L.gat) fontes.push(s);
  }
  if (ev.ev === 'conjura' && e.objs[ev.id]) fontes.push(e.objs[ev.id]);                 // "quando você conjura este"
  for (const o of noCemiterio(e)) fontes.push(o);                                       // gatilhos que valem no cemitério
  for (const J of e.jogs) for (const id of J.zonas.comando)   // eminência
    if ((M.dadoDe(e, e.objs[id]).gat || []).some((g: Gatilho) => zonas(g).includes('comando'))) fontes.push(e.objs[id]);
  for (const F of fontes) {
    const lki = !!L && L.set.has(F), gs = M.gatDe(e, F, lki ? lhab : undefined);
    // pendente: índice se o gatilho é o impresso; dado mudado (Classe, animar, clone 707.2) leva o texto. Lido só ao disparar (T23)
    let levaTexto: ((k: number) => boolean) | null = null;
    const leva = (k: number) => (levaTexto = levaTexto || (() => { const dg = M.dadoDe(e, F).gat || [];   // sem gat impresso (Cleric Class: só nos níveis)
      const mud = !!F.clone || dg !== ((F.ficha || M.dadoFace(M.carta(F.n), F.face ?? null)).gat || []); return (i: number) => i >= dg.length || mud; })())(k);
    for (let k = 0; k < gs.length; k++) {
      const g = gs[k];
      if (!M.gatOk(g)) continue;
      const onde = lki ? 'campo' : F.zona;
      if (lki && !SAIDA.has(g.ev)) continue;
      if (!zonas(g).includes(onde) && !(onde === 'pilha' && g.ev === 'conjura' && g.quem && g.quem.este)) continue;
      if (onde === 'cemiterio' && deQualquerLugar(g) && (ev.de === 'campo' || ev.id !== F.id)) continue;
      if (onde === 'pilha' && !(g.quem && g.quem.este)) continue;
      if (!bateEv(e, g, ev, F)) continue;
      if (!cond(e, g.se, { voce: F.ctrl, este: F.id, ev })) continue;                      // 603.4 (com o evento: objBate doEvento lê quem morreu)
      // "uma ou mais entram" (grupo): uma vez pelo que entra junto (603.2c), na mesma ação (e.nAcao): duas entradas na
      // mesma resolução, em frases diferentes, disparam duas vezes.
      if (g.grupo && (g.ev === 'entra' || g.ev === 'dano' || g.ev === 'ataca' || g.ev === 'naoBloqueada' || g.ev === 'fichaCriada' || g.ev === 'vira' || g.ev === 'saiCemiterio' || g.ev === 'vaiExilio' || SAIDA.has(g.ev))) {   // "uma ou mais vão ao cemitério" (Ratchet)
        const P = e.pend.find(p => p.fonte === F.id && p.ts === F.ts && p.k === k && p.acao === e.nAcao);
        if (P) { if (P.ev.loteP && ev.snap) P.ev.loteP.push(M.poder(e, ev.snap)); if (P.ev.lote && e.objs[ev.id]) P.ev.lote.push({ id: ev.id, ts: e.objs[ev.id].ts, n: ev.n }); continue; }   // "the total power of those creatures" (Skullspore Nexus): o lote soma no pendente
      }
      if (g.recebe && !g.porFonte && ev.combate && e.pend.some(p => p.fonte === F.id && p.ts === F.ts && p.k === k && p.ev.combate && p.ev.o === ev.o)) continue;   // várias fontes ao mesmo tempo: o enrage dispara uma vez (510.2)
      if (g.ev === 'danoUmaVez' && juntarDano(e, g, ev, p => p.fonte === F.id && p.ts === F.ts && p.k === k)) continue;
      if (!M.contaNoTurnoOk(e, g, ev, F)) continue;   // "first spell / second card each turn" (gat-temp-uso.ts; vale também no emblema)
      if (g.limite) { const T = e.turno, ch = F.id + ':' + F.ts + ':' + k; T.lim = T.lim || {}; if (T.lim[ch]) continue; if (g.limite !== 'seFez') T.lim[ch] = true; }   // "só uma vez a cada turno"; seFez (Carpet of Flowers): "if you haven't ... this turn" só marca quando o talvez diz sim (pilha.ts)

      // CR 104.4b: laço que ninguém pode parar = empate (ver LACO/TETO); a partida acaba em vez de travar.
      { const T = e.turno, ch = F.id + ':' + k; T.disp = T.disp || {}; const n = T.disp[ch] = (T.disp[ch] || 0) + 1;
        if (n > LACO) {
          T.sigs = T.sigs || {}; const S = T.sigs[ch] = T.sigs[ch] || {}, a = assinatura(e);
          const fim = S[a] ? 'laço obrigatório (104.4b): ' : n > TETO ? 'laço sem fim (104.4b, ' + TETO + ' disparos): ' : '';
          if (fim) { e.fim = e.fim || { vencedor: null, motivo: fim + F.n }; M.log(e, 'laço obrigatório:', F.n); return true; }
          S[a] = 1;
        } }
      const vezes = 1 + extras(e, F, g, ev);
      const dada = leva(k) ? { g } : {};   // habilidade dada (camadas): leva o texto
      const tag = g.ev === 'ataca' && ev.id === F.id && F.zona === 'campo' && M.temTipo(e, F, 'Creature') ? (e.tagG = (e.tagG || 0) + 1) : undefined;   // o atacar desta criatura dispara uma habilidade dela
      if (tag !== undefined) atacando.push({ F, tag });
      for (let v = 0; v < vezes; v++) e.pend.push({ ...(tag !== undefined ? { tag } : {}), fonte: F.id, ts: F.ts, ctrl: F.ctrl, k, acao: e.nAcao, ...dada, n: F.n, face: F.face ?? null, ficha: F.ficha || null, lki: M.lkiDe(e, F), ev: { ...ev, snap: undefined, ...(SAIDA.has(g.ev) && ev.snap && M.temTipo(e, ev.snap, 'Creature') ? { ptLki: [M.poder(e, ev.snap), M.resistencia(e, ev.snap)] } : {}), ...(SAIDA.has(g.ev) && ev.snap && ((ev.snap as any).atkLKI || (ev.snap as any).bloqLKI) ? { combLki: { atk: !!(ev.snap as any).atkLKI, bloq: !!(ev.snap as any).bloqLKI } } : {}), ...(g.grupo && SAIDA.has(g.ev) && ev.snap ? { loteP: [M.poder(e, ev.snap)] } : {}), ...(g.grupo && (!SAIDA.has(g.ev) || g.ev === 'vaiCemiterio') && e.objs[ev.id] ? { lote: [{ id: ev.id, ts: e.objs[ev.id].ts, n: ev.n }] } : {}), ...(ev.ev === 'moeGrupo' ? { n: ev.ids.filter((id: number) => relJog(g.jog || 'qualquer', e.objs[id].dono, F.ctrl, e, { voce: F.ctrl, este: F.id }) && (!g.quem || bate(e, e.objs[id], g.quem, { voce: F.ctrl, este: F.id }))).length } : {}) } });   // "that many": só as do lote que batem
    }
  } return false; })) return;
  for (const { F, tag } of atacando) M.evento(e, { ev: 'disparaAtacando', id: F.id, ts: F.ts, j: F.ctrl, tag });   // Firebender Ascension: "that ability" = o pendente com esta tag
  atrasados(e, ev);
  temporarios(e, ev);
  if (ev.ev === 'fase' && ev.passo === 'manutencao') M.suspensoEvento(e, ev.ativo);       // suspender (702.62a): as cartas suspensas do ativo
  M.masmorrasEvento(e, ev);                                                             // iniciativa, morbid, "até o seu próximo turno" (masmorras.ts)
  M.kwGatEvento(e, ev);   // resguardo, proeza, exaltado (gatilhos-kw.ts)
  if (ev.ev === 'fase' && ev.passo === 'manutencao') {
    for (const id of e.campo) {   // desaparecer (702.63a): "if there's a time counter on it" (603.4)
      const F = e.objs[id]; if (!F || F.ctrl !== ev.ativo || !(F.marc.time > 0)) continue;
      for (const x of M.kwDe(e, F)) if (x.k === 'desaparecer') e.pend.push({ fonte: F.id, ts: F.ts, ctrl: F.ctrl, k: 'desaparecer', g: GAT_DESAPARECER, n: F.n, ficha: F.ficha || null, lki: M.lkiDe(e, F), ev: { ...ev } });
    }
    for (const id of e.campo) {
      const F = e.objs[id]; if (!F || F.ctrl !== ev.ativo) continue;
      if (!F.eco) continue;
      delete F.eco;
      for (const x of M.kwDe(e, F)) if (x.k === 'eco' && x.custo) { const g = ecoDe(x); e.pend.push({ fonte: F.id, ts: F.ts, ctrl: F.ctrl, k: 'eco', g, n: F.n, ficha: F.ficha || null, lki: M.lkiDe(e, F), ev: { ...ev } }); }
    }
  }
  if (ev.ev === 'ataca' && e.objs[ev.id]) {   // miríade (702.116a): um gatilho por instância
    const F = e.objs[ev.id];
    for (const x of M.kwDe(e, F)) { const g = GAT_ATACA[x.k] || M.kwAtacaGat(x); if (g) e.pend.push({ fonte: F.id, ts: F.ts, ctrl: F.ctrl, k: x.k, g,
      n: F.n, face: F.face ?? null, ficha: F.ficha || null, lki: M.lkiDe(e, F), ev: { ...ev } }); }   // aniquilador: gatilhos-kw.ts
  }
  // pós-vida N (CR 702.135a): "quando vai do campo para o cemitério, crie N Espíritos 1/1 brancos e pretos voadores";
  // a palavra-chave é lida como estava no campo (603.10a: snap); quem controla o gatilho = quem a controlava
  if (ev.ev === 'zona' && ev.de === 'campo' && ev.para === 'cemiterio' && ev.snap) {
    const S = ev.snap;
    // persistir (702.79a): "quando morre, se não tinha marcador -1/-1, volta ao campo do dono com um -1/-1" (603.4: olha o snap)
    if (M.temTipo(e, S, 'Creature') && !(S.marc && S.marc['-1/-1'] > 0) && e.objs[S.id]) for (const x of M.kwDe(e, S)) if (x.k === 'persistir')
      e.pend.push({ fonte: S.id, ts: S.ts, ctrl: S.ctrl, k: 'persistir', g: GAT_PERSISTIR, n: S.n, face: S.face ?? null, ficha: S.ficha || null, lki: M.lkiDe(e, S), ev: { ...ev, snap: undefined, tsCem: e.objs[S.id].ts } });
    // imortal (702.93a): "quando morre, se não tinha marcador +1/+1, volta ao campo do dono com um +1/+1"
    if (M.temTipo(e, S, 'Creature') && !(S.marc && S.marc['+1/+1'] > 0) && e.objs[S.id]) for (const x of M.kwDe(e, S)) if (x.k === 'imortal')
      e.pend.push({ fonte: S.id, ts: S.ts, ctrl: S.ctrl, k: 'imortal', g: GAT_IMORTAL, n: S.n, face: S.face ?? null, ficha: S.ficha || null, lki: M.lkiDe(e, S), ev: { ...ev, snap: undefined, tsCem: e.objs[S.id].ts } });
    // é gatilho de morte (603.6c): dobraGatilho com evs ['morre'] (Teysa Karlov) dispara uma vez a mais
    for (const x of M.kwDe(e, S)) if (x.k === 'posVida' && Number.isInteger(x.n) && x.n > 0) for (let v = 1 + extras(e, S, GAT_MORRE, ev); v > 0; v--)
      e.pend.push({ fonte: S.id, ts: S.ts, ctrl: S.ctrl, k: 'posVida', g: { ev: 'vaiCemiterio', fx: [{ op: 'ficha', quem: 'voce', qtd: x.n, token: ESPIRITO }] }, n: S.n, face: S.face ?? null, ficha: S.ficha || null, lki: M.lkiDe(e, S), ev: { ...ev, snap: undefined } });
  }
  if (ev.ev === 'zona' && ev.para === 'campo' && e.objs[ev.id]) {                      // fabricar, esconderijo
    const F = e.objs[ev.id];
    if ((M.dadoDe(e, F).kw || []).some((x: PalavraChave) => x.k === 'eco')) F.eco = true;
    for (const g of kwEntraDe(M.dadoDe(e, F))) {
      const vezes = 1 + extras(e, F, g, ev);
      for (let v = 0; v < vezes; v++) e.pend.push({ fonte: F.id, ts: F.ts, ctrl: F.ctrl, k: g._k, g, n: F.n, ficha: F.ficha || null, lki: M.lkiDe(e, F), ev: { ...ev, snap: undefined } });
    }
    // evoluir (CR 702.100a): "sempre que uma criatura entra sob seu controle, se ela tem poder ou resistência maior que
    // esta, +1/+1 nesta". A condição (603.4) é vista ao disparar e de novo ao resolver (M.gatilhoAindaVale; 702.100b:
    // se a que entrou já saiu, vale o último P/R conhecido, guardado aqui em ev.evo).
    // soulbond (CR 702.95a), a outra metade: outra criatura entra sob o seu controle → cada soulbond seu sem par pode parear com ela
    const fSb = M.temTipo(e, F, 'Creature') && !M.parDe(e, F);
    // sem soulbond/evoluir no dado e sem fonte que os dê (M.kwCamadaPode), o kwDe não os teria: não monta as camadas
    if (M.temTipo(e, F, 'Creature') && temSbEvo(e)) M.loteSo(() => { const pode = M.kwCamadaPode(e, 'soulbond') || M.kwCamadaPode(e, 'evoluir'); for (const id of e.campo) {   // só lê (pend): um lote
      const X = e.objs[id]; if (!X || X.id === F.id || X.ctrl !== F.ctrl || !M.temTipo(e, X, 'Creature')) continue;
      if (!pode && !(M.dadoDe(e, X).kw || []).some((x: PalavraChave) => x.k === 'soulbond' || x.k === 'evoluir')) continue;
      const kws = M.kwDe(e, X);
      if (fSb && !M.parDe(e, X) && kws.some(x => x.k === 'soulbond')) e.pend.push({ fonte: X.id, ts: X.ts, ctrl: X.ctrl, k: 'soulbond', g: SOULBOND_OUTRA, n: X.n, ficha: X.ficha || null, lki: M.lkiDe(e, X), ev: { ...ev, snap: undefined } });
      const n = kws.filter(x => x.k === 'evoluir').length; if (!n) continue;
      if (!(M.poder(e, F) > M.poder(e, X) || M.resistencia(e, F) > M.resistencia(e, X))) continue;
      for (let v = 0; v < n * (1 + extras(e, X, EVOLUIR, ev)); v++) e.pend.push({ fonte: X.id, ts: X.ts, ctrl: X.ctrl, k: 'evoluir', g: EVOLUIR, n: X.n, ficha: X.ficha || null, lki: M.lkiDe(e, X), ev: { ...ev, snap: undefined, evo: { ts: F.ts, p: M.poder(e, F), r: M.resistencia(e, F) } } });
    } });
    // soulbond (CR 702.95a): "você pode parear esta com outra criatura sua não pareada quando uma das duas entra": a que
    // entra com soulbond, sem par → escolhe ao resolver (a outra metade está no laço do evoluir, acima)
    if (M.temTipo(e, F, 'Creature') && M.kwDe(e, F).some(x => x.k === 'soulbond') && !M.parDe(e, F))
      e.pend.push({ fonte: F.id, ts: F.ts, ctrl: F.ctrl, k: 'soulbond', g: SOULBOND_ESTE, n: F.n, ficha: F.ficha || null, lki: M.lkiDe(e, F), ev: { ...ev, snap: undefined } });
    // prole (CR 702.175a): pago o custo, "quando entra, cria uma ficha cópia dela, só que 1/1"; a ficha não tem o pago (não repete)
    if (F.conjCom && F.conjCom.prole && (M.dadoDe(e, F).kw || []).some((x: PalavraChave) => x.k === 'prole')) {
      const vezes = 1 + extras(e, F, PROLE, ev);
      for (let v = 0; v < vezes; v++) e.pend.push({ fonte: F.id, ts: F.ts, ctrl: F.ctrl, k: 'prole', g: PROLE, n: F.n, ficha: F.ficha || null, lki: M.lkiDe(e, F), ev: { ...ev, snap: undefined } });
    }
  }
  // aflição N (CR 702.130a): "sempre que esta criatura fica bloqueada, o jogador defensor perde N de vida"; uma por instância (702.130b)
  if (ev.ev === 'bloqueada' && e.objs[ev.id]) {
    const F = e.objs[ev.id];
    for (const k of M.kwDe(e, F).filter(x => x.k === 'aflicao' && Number.isInteger(x.n) && x.n > 0)) {
      const g = { ev: 'bloqueada', fx: [{ op: 'perderVida', quem: 'doEvento', qtd: k.n }] };
      for (let v = 0; v < 1 + extras(e, F, g, ev); v++) e.pend.push({ fonte: F.id, ts: F.ts, ctrl: F.ctrl, k: 'aflicao', g, n: F.n, ficha: F.ficha || null, lki: M.lkiDe(e, F), ev: { ...ev, snap: undefined } });
    }
  }
  // mentor (CR 702.134a): "quando ataca, põe um +1/+1 em uma criatura atacante alvo com poder menor"; uma por instância (702.134b).
  // "Poder menor" é relativo ao poder do mentor (conta de 'este'): o alvo é escolhido com o poder de agora e rechecado ao
  // resolver com o de então (608.2b; se o mentor cresceu ou o alvo encolheu ao contrário, o alvo fica ilegal).
  if (ev.ev === 'ataca' && e.objs[ev.id]) {
    const F = e.objs[ev.id], n = M.kwDe(e, F).filter(x => x.k === 'mentor').length;
    if (n) {
      const g = { ev: 'ataca', alvos: [{ f: { tipo: ['Creature'], atacando: true, poder: { max: { conta: { de: 'este', o: 'poder' }, soma: -1 } }, zona: 'campo' } }], fx: [{ op: 'marcador', em: { alvo: 0 }, tipoMarc: '+1/+1', qtd: 1 }, { op: 'mentorou', em: { alvo: 0 } }] };   // fx/mentor.ts
      const vezes = n * (1 + extras(e, F, g, ev));
      for (let v = 0; v < vezes; v++) e.pend.push({ fonte: F.id, ts: F.ts, ctrl: F.ctrl, k: 'mentor', g, n: F.n, ficha: F.ficha || null, lki: M.lkiDe(e, F), ev: { ...ev, snap: undefined } });
    }
    // mobilizar N ou X (qtd, Infantry Shield; CR 702.181a): "quando ataca, crie N fichas 1/1 vermelhas de Guerreiro viradas e atacando; sacrifique-as
    // no começo da próxima etapa final" (o gatilho atrasado leva as criadas)
    for (const k of M.kwDe(e, F).filter(x => x.k === 'mobilizar' && (x.qtd || (Number.isInteger(x.n) && x.n > 0)))) {
      const g = { ev: 'ataca', fx: [{ op: 'ficha', quem: 'voce', qtd: k.qtd || k.n, token: { pt: [1, 1], cores: 'R', tipos: ['Creature'], sub: ['Warrior'] }, virada: true, atacando: true },
        { op: 'gatilhoAtrasado', quando: { ev: 'fase', passo: 'final', deQuem: 'cadaJogador', fx: [{ op: 'sacrificar', em: 'criadas' }] } }] };
      for (let v = 0; v < 1 + extras(e, F, g, ev); v++) e.pend.push({ fonte: F.id, ts: F.ts, ctrl: F.ctrl, k: 'mobilizar', g, n: F.n, ficha: F.ficha || null, lki: M.lkiDe(e, F), ev: { ...ev, snap: undefined } });
    }
    // corpo a corpo (CR 702.121a): "quando ataca, +1/+1 até o fim do turno por oponente que você atacou com criatura neste
    // combate" — o número de jogadores atacados (planeswalker não conta) é conhecido na declaração (508.1)
    const nm = M.kwDe(e, F).filter(x => x.k === 'corpo-a-corpo').length, C = e.turno.combate;
    if (nm && C) {
      const ops = new Set(C.atk.filter((r: Atacante) => e.objs[r.id] && e.objs[r.id].ctrl === F.ctrl && r.alvo && r.alvo.jog !== undefined && r.alvo.jog !== F.ctrl).map((r: Atacante) => r.alvo.jog)).size;
      const g = { ev: 'ataca', fx: [{ op: 'modificar', em: 'este', p: ops, r: ops, dura: 'fimDoTurno' }] };
      const vezes = nm * (1 + extras(e, F, g, ev));
      if (ops) for (let v = 0; v < vezes; v++) e.pend.push({ fonte: F.id, ts: F.ts, ctrl: F.ctrl, k: 'corpo-a-corpo', g, n: F.n, ficha: F.ficha || null, lki: M.lkiDe(e, F), ev: { ...ev, snap: undefined } });
    }
    const nd = M.kwDe(e, F).filter(x => x.k === 'destronar').length;   // destronar (CR 702.105a): ataca o jogador com mais vida (ou empatado) → +1/+1
    if (nd && bate(e, F, MAIS_VIDA, { voce: F.ctrl, este: F.id })) {
      for (let v = 0; v < nd * (1 + extras(e, F, DESTRONAR, ev)); v++) {
        e.pend.push({ fonte: F.id, ts: F.ts, ctrl: F.ctrl, k: 'destronar', g: DESTRONAR, n: F.n, ficha: F.ficha || null,
          lki: M.lkiDe(e, F), ev: { ...ev, snap: undefined } });
      }
    }
  }
};
const MAIS_VIDA = { atacando: 'maisVida' }, DESTRONAR = { ev: 'ataca', fx: [{ op: 'marcador', em: 'este', tipoMarc: '+1/+1', qtd: 1 }] };
const EVOLUIR = { ev: 'entra', fx: [{ op: 'marcador', em: 'este', tipoMarc: '+1/+1', qtd: 1 }] };
const SOULBOND_ESTE = { ev: 'entra', fx: [{ op: 'parear' }] }, SOULBOND_OUTRA = { ev: 'entra', fx: [{ op: 'parear', em: 'doEvento' }] };   // 702.95a
const PROLE = { ev: 'entra', quem: { este: true }, fx: [{ op: 'ficha', quem: 'voce', qtd: 1, token: { copiaDe: 'este', pt: [1, 1] } }] };

// Ordem que não muda nada (Edigar 26/11, Ivora + Bag of Holding no mesmo descarte): pela regra a ordem é do jogador
// (603.3b), mas se cada gatilho só soma algo que nenhum outro lê, qualquer ordem dá o mesmo jogo e a Mesa não pergunta.
// Conservador: só gatilhos sem alvo, sem condição (603.4), sem "pode" e não modais, com efeitos da lista abaixo; o
// "mover a carta do evento" (Bag) entra se a carta não é fonte de outro gatilho do lote. Qualquer outro (ex.: Kozilek,
// que embaralha o cemitério) faz perguntar.
const ADITIVO = (fx: Efeito) => (fx.op === 'modificar' && fx.em === 'este' && Number.isInteger(fx.p) && Number.isInteger(fx.r) && Object.keys(fx).every(k => ['op', 'em', 'p', 'r', 'dura'].includes(k))) || (fx.op === 'marcador' && fx.em === 'este' && !fx.x) || (fx.op === 'ficha' && fx.quem === 'voce') || (fx.op === 'ganharVida' && fx.quem === 'voce' && Number.isInteger(fx.qtd));
const MOVE_EV = (fx: Efeito) => fx.op === 'mover' && fx.em === 'doEvento' && (fx.de === 'cemiterio' || fx.de === 'mao') && fx.para === 'exilio';
function ordemIndiferente(e: Estado, ps: Pendente[]) {
  const fontes = new Set(ps.map(p => p.fonte));
  return ps.every(p => {
    const g = M.gatilhoDe(p);
    if (!g || !Array.isArray(g.fx) || !g.fx.length || (g.alvos && g.alvos.length) || g.se || g.talvez) return false;
    return g.fx.every((fx: Efeito) => ADITIVO(fx) || (MOVE_EV(fx) && p.ev && !fontes.has(p.ev.id)));
  });
}
// ---------- pôr na pilha (603.3b): ativo primeiro, cada um na ordem que escolher ----------
M.PROC.gatilhos = (e, P, ask) => {
  const ordem: any[] = []; const n = e.jogs.length;
  for (let i = 0; i < n; i++) ordem.push((e.turno.ativo + i) % n);
  for (const j of ordem) {
    for (;;) {
      const meus = e.pend.map((p, i) => i).filter(i => e.pend[i].ctrl === j);
      if (!meus.length) break;
      if (e.jogs[j].saiu) { e.pend = e.pend.filter(p => p.ctrl !== j); break; }
      // ordem (603.3b): pergunta só quando há gatilhos diferentes (mesma fonte e mesmo texto = tanto faz)
      const tipos = new Map(); for (const i of meus) { const p = e.pend[i], c = p.n + '|' + p.k; if (!tipos.has(c)) tipos.set(c, i); }
      let ops = [...tipos.values()].map(i => ({ a: 'gatilho', i, id: e.pend[i].fonte, k: e.pend[i].k }));
      if (ops.length > 1 && ordemIndiferente(e, ops.map(o => e.pend[o.i]))) ops = ops.slice(0, 1);   // ordem não muda o resultado: não pergunta
      const op = ask(j, 'ordemGatilho', ops);
      const p = e.pend[op.i], g = M.gatilhoDe(p);
      const F0 = e.objs[p.fonte], xg = g.ev === 'entra' && F0 && F0.ts === p.ts ? F0.xConj || 0 : p.ev?.xPago || p.mem?.x || 0;   // 107.3m: o X da mágica; xPago: do custo que disparou (ciclar {X})
      const ctx = { voce: j, este: p.fonte, ev: p.ev, x: xg, dado: p.mem?.dado };   // ev: Mothman; x: 107.3m; dado: d20 do reflexo (Brass Dragon)
      const dg = { alvos: g.alvos || [], fx: g.fx };
      const modal = g.fx.length === 1 && g.fx[0].op === 'modal';
      const modos = modal ? M.escolherModos(e, j, dg, g.fx[0], ask, p.fonte, ctx) : null;              // 603.3c
      if (modal && !modos.length) { e.pend.splice(op.i, 1); M.log(e, p.n, 'gatilho modal sem modo possível: sai (603.3c)'); ask.etapa(); continue; }
      const fxE = M.fxEfetivo(dg, g.fx, modos);
      const herda = p.k === 'atrasado' && !!p.mem && !!p.mem.alvos;     // atrasado com alvo herdado: já escolhido por quem o criou
      const alvos = herda ? [] : M.escolherAlvos(e, j, dg, fxE, ctx, ask);
      e.pend.splice(op.i, 1);
      const falta = !herda && M.alvosUsados(fxE).some((i: number) => (alvos[i] || []).length < ((g.alvos[i].min ?? 1)));
      if (falta) { M.log(e, p.n, 'gatilho sem alvo legal: sai (603.3d)'); ask.etapa(); continue; }
      const id = e.prox++;
      e.objs[id] = { id, n: p.n, dono: j, ctrl: j, zona: 'pilha', ts: ++e.ts, virada: false, dano: 0, marc: {} as any, doente: false, cmd: false,
        hab: { ...(p.tag !== undefined ? { tag: p.tag } : {}), fonte: p.fonte, fonteTs: p.ts, gat: p.k, fx: g.fx, alvos: g.alvos || [], ficha: p.ficha, se: g.se || null, talvez: !!g.talvez, ...(g.limite === 'seFez' ? { seFez: true } : {}), ...(g.resolveSemAlvo ? { resolveSemAlvo: true } : {}) },
        pil: { x: xg, alvos, modos, ctrl: j, lki: { este: p.lki, ...(p.mem && p.mem.lkiAlvos ? { alvos: p.mem.lkiAlvos } : {}) }, ev: p.ev, mem: p.mem || null } };
      e.pilha.push(id);
      M.eventosAlvo(e, alvos, id, true);
      M.log(e, e.jogs[j].nome, 'gatilho de', p.n, '(' + g.ev + ')');
      ask.etapa();
    }
  }
  e.proc = null;
  const T = e.turno; if (T.prio) { T.prio.j = T.ativo; T.prio.n = 0; T.prio.acabou = false; }   // 117.3b
};
// chamado no laço antes da prioridade; no desvirar espera (502.4: ninguém recebe prioridade)
M.porGatilhos = (e: Estado) => {
  e.lote = [];
  if (!e.pend || !e.pend.length || e.turno.passo === 'desvirar' || e.turno.passo === 'mulligan') return false;
  M.iniciarProc(e, { tp: 'gatilhos' });
  return true;
};
// 603.4: condição de intervenção checada de novo ao resolver
// evoluir (702.100b): compara de novo o P/R da que entrou (ou o último conhecido, se saiu) com o desta agora
const evoluirVale = (e: Estado, o: Obj) => {
  const v = o.pil && o.pil.ev && o.pil.ev.evo, X = e.objs[o.hab.fonte]; if (!v || !X || X.zona !== 'campo' || X.ts !== o.hab.fonteTs) return true;   // saiu: o efeito não acha "este" (608.2b)
  const F = e.objs[o.pil.ev.id], noCampo = F && F.zona === 'campo' && F.ts === v.ts;
  if (noCampo) { v.p = M.poder(e, F); v.r = M.resistencia(e, F); }
  return v.p > M.poder(e, X) || v.r > M.resistencia(e, X);
};
M.gatilhoAindaVale = (e: Estado, o: Obj) => (!o.hab || o.hab.gat !== 'evoluir' || evoluirVale(e, o)) && (!o.hab || !o.hab.se || cond(e, o.hab.se, { voce: o.ctrl, este: o.hab.fonte, ev: (o.pil && o.pil.ev) || undefined, ...(o.pil && o.pil.ev ? { ev: o.pil.ev } : {}) }));   // com o evento: o defensor do 'ataca' (Preacher)   // com o evento: "if the amount of mana spent…" (Liberator) relê o evento
