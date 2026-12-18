// src/motor/combate.ts (T43: migrado de motor2/combate.js) — fase de combate (CR 506–511): declarar atacantes (508) e bloqueadores (509), dano de combate
// (510) com primeiro ataque/golpe duplo em duas etapas (510.4), atropelar (702.19), toque mortífero (702.2), vínculo
// (702.15), voar/alcance (702.9/702.17), ameaça (702.110), vigilância (702.20), defensor (702.3), pressa (702.10),
// proteção de cor no bloqueio e no dano (702.16b/e) e dano de comandante (903.10a).
// As declarações são processos com perguntas (e.proc, pilha.js): nada muda no estado até o "pronto". Estado: e.turno.combate (Combate, tipos.ts).
import { M, type Ctx, type Estado, type Filtro, type Obj, type Perguntar, type Dado, type Estatica } from './nucleo';
import type { Atacado, Atacante, Combate, CustoMana, Golpe, Ref } from './nucleo';

const kw = (e: Estado, o: Obj, k: string) => M.temKw(e, o, k);
// estática "este" com condição: condição que o núcleo não lê → restrição vale (não ataca/bloqueia),
// liberação não vale (pode ser bloqueada). Nunca dá vantagem sem ler a regra.
function estEste(e: Estado, o: Obj, modo: string, seNaoLe: boolean) {
  for (const s of M.dadoDe(e, o).est || []) {
    if (s.modo !== modo || s.afeta !== 'este' || s.por || s.contra) continue;   // 'por': só contra alguns atacantes; contra: alvosDe
    if (!s.se) return true;
    try { if (M.condicao(e, s.se, { voce: o.ctrl, este: o.id })) return true; } catch (_) { if (seNaoLe) return true; }
  }
  for (const [F, s] of M.estDaEquipada(e, o, modo)) {                                       // dada por Equipamento/Aura presa a ela
    if (!s.se) return true;
    try { if (M.condicao(e, s.se, { voce: F.ctrl, este: F.id })) return true; } catch (_) { if (seNaoLe) return true; }
  }
  if (modo === 'naoPodeAtacar') return M.tempDe(e, modo).some(({ s, t }) => !s.contra && M.tempAfeta(e, o, s, t));   // com contra: só não ataca aquele jogador (alvosDe)
  return M.tempNoObj(e, o, modo);                                                           // efeitoTemporario (Taunt from the Rampart, Bident)
}
// continua em combate? (CR 506.4: sai do campo ou muda de controle → sai do combate)
const emCombate = (e: Estado, r: Ref, ctrl?: number) => { const o = e.objs[r.id]; return o?.zona === 'campo' && o.ts === r.ts && (ctrl ?? o.ctrl) === o.ctrl; };
M.emCombate = emCombate;

// proteção (CR 702.16): cor da fonte bate com "de"? 'tudo'/'everything' pega qualquer fonte; o resto (texto que o
// conversor não separou) ainda não é lido — fica anotado em NOTAS.md.
function protegeDe(e: Estado, alvo: Obj, fonteDado: Dado) {
  const cores = fonteDado.cores || '';
  for (const x of M.kwDe(e, alvo)) {
    if (x.k !== 'protecao') continue;
    if (x.de === 'tudo' || x.de === 'everything') return true; if (x.de === 'multicolorida' && M.nCores(fonteDado) > 1) return true;   // Stonecoil
    if ((x.de === 'cadaCor' || x.de === 'each color') && cores) return true; if (x.de === 'foraDaIdentidade' && M.foraDaId(e, alvo, cores)) return true;
    if (x.de && M.protKwBate(x.de, fonteDado)) return true;
  }
  return false;
}
M.protegeDe = protegeDe;
// M.protKwBate (o "de" bate com a fonte?) fica em estado/leituras.ts

// ---------- atacantes (CR 508.1) ----------
// "[criaturas que batem] não podem atacar", de outra permanente (est naoPodeAtacar com afeta filtro; seJog: o controlador
// da atacante fez algo no turno — Angelic Arbiter: quem conjurou mágica neste turno não ataca)
// T50: só quem tem estática (M.indiceCampo(e).est, na ordem do campo) — com milhares de fichas era O(n) por atacante
const proibidaDeAtacar = (e: Estado, o: Obj) => M.indiceCampo(e).est.some((id: number) => {
  const F = e.objs[id];
  return (M.dadoDe(e, F).est || []).some((s: Estatica) => s.modo === 'naoPodeAtacar' && s.afeta && typeof s.afeta === 'object'
    && !s.contra && (!s.seJog || M.jogFez(e, o.ctrl, s.seJog)) && bateF(e, o, s.afeta, { voce: F.ctrl, este: F.id }));
});
const bateF = (e: Estado, o: Obj, f: Filtro, ctx: Ctx) => { try { return M.bate(e, o, { ...f, zona: 'campo' }, ctx); } catch (_) { return false; } };
M.podeAtacarObj = (e: Estado, o: Obj, a: number) => podeAtacar(e, o, a);
function podeAtacar(e: Estado, o: Obj, a: number) {
  if (o.ctrl !== a || !M.temTipo(e, o, 'Creature') || o.virada) return false;           // 508.1a
  if (o.doente && !kw(e, o, 'pressa')) return false;                                       // 302.6
  if (kw(e, o, 'defensor') || estEste(e, o, 'naoPodeAtacar', true)) return false;          // 702.3b, 508.1c
  if (proibidaDeAtacar(e, o)) return false;
  return true;
}
// quem pode ser atacado: oponentes vivos e seus planeswalkers (506.2, 508.1b). Batalha precisa do protetor
// (CR 310.8), que só existe quando a batalha entra pelo motor (T18): por ora não é atacada.
// Custo de atacar (Ghostly Prison) é pago no fim da declaração (cobrarCombate, abaixo).
function alvosAtaque(e: Estado, a: number) {
  const r: any[] = [], semAtaque = new Set(M.tempDe(e, 'naoPodeAtacar').filter(({ s, t }) => s.contra && s.contra.jog === 'voce' && !t.ids).map(({ t }) => t.ctrl));   // "não podem atacar você" (efeito temporário)
  for (const j of M.vivos(e)) {
    if (j === a) continue;
    if (!semAtaque.has(j)) r.push({ jog: j });
    for (const id of e.campo) { const o = e.objs[id]; if (o.ctrl === j && M.temTipo(e, o, 'Planeswalker')) r.push({ o: id }); }
  }
  return (M.soVizinho(e, a, r) as any[]).concat(M.batalhasAtacaveis(e, a).map((id: number) => ({ o: id })));   // batalhas (310.5, cerco.ts); Pramikon
}
// voto (Promise of Loyalty): de quem esta não pode atacar enquanto tiver o marcador
const votoDe = (o: Obj) => o && o.voto && (o.marc[o.voto.marc] || 0) > 0 ? o.voto.js : [];
M.alvosAtaque = (e: Estado, a: number) => alvosAtaque(e, a);
const defDe = (e: Estado, alvo: Atacado) => alvo.jog !== undefined ? alvo.jog : e.objs[alvo.o].protetor ?? e.objs[alvo.o].ctrl;   // batalha: o protetor
// CR 508.4: permanente que entra atacando. Quem a controla escolhe um jogador ou planeswalker que ela poderia atacar
// (508.4a); primeiro o mais atacado agora (o agente básico pega o primeiro). Não foi declarada: não dispara "ataca".
// soDe: só aquele jogador ou um planeswalker/batalha dele ("attacking that player", Adeline e Ainok no repetirCada)
M.escolherAtacado = (e: Estado, j: number, ask: Perguntar, soDe = undefined) => {
  const C = e.turno.combate, alvos = alvosAtaque(e, j).filter(t => soDe === undefined || defDe(e, t) === soDe);
  if (!C || !alvos.length) return null;
  const n = (t: Atacado) => C.atk.filter((r: Atacante) => t.jog !== undefined ? r.alvo.jog === t.jog : r.alvo.o === t.o).length;
  alvos.sort((a, b) => n(b) - n(a));
  const op = ask!(j, 'atacado', alvos.map(t => ({ a: 'atacado', ...t })), {});
  const ok = alvos.find(t => op && (t.jog !== undefined ? op.jog === t.jog : op.o === t.o)) || alvos[0];   // resposta fora da lista: o primeiro
  return ok.jog !== undefined ? { jog: ok.jog } : { o: ok.o };
};
M.porAtacando = (e: Estado, o: Obj, alvo: Atacado) => {
  const C = e.turno.combate; if (!C || !o || o.zona !== 'campo' || !M.temTipo(e, o, 'Creature')) return;   // 506.3: só criatura ataca
  if (alvo.o !== undefined && (!e.objs[alvo.o] || e.objs[alvo.o].zona !== 'campo')) return;
  C.atk.push({ id: o.id, ts: o.ts, alvo, def: defDe(e, alvo), bloq: [] as any[], bloqueado: false });
  e.turno.ataques = (e.turno.ataques || []).concat([{ id: o.id, ts: o.ts, j: o.ctrl, def: defDe(e, alvo), entrou: true }]);
  M.log(e, o.n, 'entra atacando', alvo.jog !== undefined ? e.jogs[alvo.jog].nome : e.objs[alvo.o].n);
};

// ---------- custo para atacar/bloquear (CR 508.1d, 508.1g–h; 509.1d, 509.1f–g) ----------
// est ataqueCusta (contra: o jogador e/ou os planeswalkers dele) / bloqueioCusta, de qualquer permanente: o controlador
// da criatura paga custo (× qtd, se houver: Sphere of Safety) por cada uma que bate em afeta. Condição que o núcleo
// não lê → o custo vale (restrição nunca some sem ler a regra).
function custoCombate(e: Estado, modo: string, o: Obj, alvo?: Atacado) {
  const r = { g: 0, p: [] as string[] };
  for (const id of M.indiceCampo(e).est) {
    const F = e.objs[id]; if (!F || F.zona !== 'campo') continue;
    for (const s of M.dadoDe(e, F).est || []) {
      if (s.modo !== modo || !s.custo) continue;
      const ctx = { voce: F.ctrl, este: F.id };
      if (s.se) { let v = true; try { v = M.condicao(e, s.se, ctx); } catch (_) { v = true; } if (!v) continue; }
      if (s.afeta && typeof s.afeta === 'object' && !bateF(e, o, s.afeta, ctx)) continue;
      if (modo === 'ataqueCusta') {
        const c = s.contra || { jog: 'voce' }, atacado = alvo!;   // ataqueCusta sempre vem com o alvo
        const ok = atacado.jog !== undefined ? c.jog === 'voce' && atacado.jog === F.ctrl
          : !!c.f && !!e.objs[atacado.o] && bateF(e, e.objs[atacado.o], c.f, ctx);
        if (!ok) continue;
      }
      let n = 1; if (s.qtd !== undefined) { try { n = M.qtd(e, s.qtd, ctx) ?? 1; } catch (_) { n = 1; } }
      if (!(n > 0)) continue;
      r.g += (s.custo.g || 0) * n;
      for (let k = 0; k < n; k++) r.p.push(...(s.custo.p || []));
    }
  }
  return r;
}
M.custoCombate = custoCombate;
const somaCusto = (cs: CustoMana[]) => ({ g: cs.reduce((s, c) => s + c.g, 0), p: cs.flatMap(c => c.p) });
// fim da declaração: soma as taxadas; se não fecha, tira a de custo maior até fechar e pergunta pagar ou não (sem pagar, saem:
// 508.1d/509.1d). Devolve as que saem e o pagamento, só na declaração final (508.1h: o ataque refaz sem as de fora, a mana fica).
function cobrarCombate(e: Estado, j: number, tx: { k: string; c: CustoMana }[], ask: Perguntar, tipo: string) {   // tx: chave + custo de cada taxada
  const fica = tx.filter(x => x.c.g || x.c.p.length).sort((a, b) => (a.c.g + a.c.p.length) - (b.c.g + b.c.p.length));
  const sai: any[] = [];
  while (fica.length && !M.planoPagar(e, j, somaCusto(fica.map(x => x.c)))) sai.push(fica.pop()!.k);
  const nada = () => {}; if (!fica.length) return { sai, paga: nada };
  const total = somaCusto(fica.map(x => x.c));
  const op = ask!(j, 'custoCombate', [{ a: 'pagar' }, { a: 'naoPagar' }], { tipo, custo: total, n: fica.length, ids: fica.map(x => x.k) });
  if (op.a === 'pagar') return { sai, paga: () => { M.pagarComVida(e, j, total); M.log(e, e.jogs[j].nome, 'paga', '{' + total.g + '}' + total.p.map(c => '{' + c + '}').join(''), 'para', tipo === 'atacar' ? 'atacar' : 'bloquear'); } };
  return { sai: sai.concat(fica.map(x => x.k)), paga: nada };
}
M.PROC.atacar = (e, P, ask) => {
  const a = P.j, alvos = alvosAtaque(e, a);
  const aptos = alvos.length ? M.lote(() => e.campo.filter(id => podeAtacar(e, e.objs[id], a))) : [];
  // fora: [id, alvo] taxados que quem ataca não quis pagar (508.1h); na declaração refeita, aquele alvo sai para ela
  const fora = (id: number, t: Atacado) => (P.fora || []).some(([i, x]: [number, Atacado]) => i === id && x.jog === t.jog && x.o === t.o);
  // declarações ficam no próprio processo (P.decl) e cada resposta fecha uma etapa: com centenas de fichas, refazer
  // tudo a cada resposta ficaria cúbico. Nada muda no estado até o "pronto".
  const decl = P.decl = P.decl || {};                                                     // id → alvo
  const alvosDe = (id: number) => {   // incitada (701.38b): ataca quem não a incitou, se puder (sobra o incitador sem outro alvo)
    const inc = M.tempDe(e, 'incitado').filter(({ s, t }) => M.tempAfeta(e, e.objs[id], s, t)).map(({ t }) => t.ctrl)
      .concat(M.estDaEquipada(e, e.objs[id], 'incitado').map(([F]: [Obj, unknown]) => F.ctrl));   // Aura que incita (Shiny Impetus)
    const nao = M.tempDe(e, 'naoPodeAtacar').filter(({ s, t }) => s.contra && t.ids && M.tempAfeta(e, e.objs[id], s, t)).map(({ t }) => t.ctrl).concat(M.naoAtacaEst(e, id));   // "they can't attack you or planeswalkers you control" (Illusionist's Gambit; Eriette: fx/ataque.ts)
    let ls = alvos;
    if (nao.length) ls = alvos.filter(t => !nao.includes(defDe(e, t)));
    else { const v = votoDe(e.objs[id]); if (v.length) ls = alvos.filter(t => !v.includes(defDe(e, t)));   // voto (Promise of Loyalty): não ataca aquele jogador nem os planeswalkers dele
      else if (inc.length) { const fora = alvos.filter(t => !inc.includes(defDe(e, t))); ls = fora.length ? fora : alvos; } }
    if (P.fora) ls = ls.filter(t => !fora(id, t)); ls = M.semReataque(e, id, ls);   // Port Razer: não volta a atacar quem já atacou
    const bj = bisDe(id); if (bj !== undefined && ls.some(t => t.jog === bj)) return ls.filter(t => t.jog === bj);   // bis (702.141a): aquele oponente, se puder
    return ls;
  };
  // bis (702.141a): "that token attacks that opponent this turn if able" — o requisito é aquele jogador; sem poder, nenhum
  const bisDe = (id: number) => { const o = e.objs[id]; return o && o.bisJog >= 0 && o.bisT === e.turno.n && !e.jogs[o.bisJog].saiu ? o.bisJog : undefined; };
  // "no more than one creature can attack you each combat" (Mirri, 506.6). lim por etapa; sem limite, nem conta (mil fichas)
  let lim: number[] = []; const tot = M.maxAtkTotal(e), limAtk = (t: Atacado) => M.limAtk(e, t, lim, tot);
  const cabeAtk = (t: Atacado) => M.cabeAtk(decl, t, limAtk(t), tot);   // + Silent Arbiter: no máximo tot no combate todo (fx/extra.ts)
  // "só pode atacar sozinha" (506.5, 508.1c): declarada uma dessas, nenhuma outra; com outra declarada, ela não entra
  const sozinha = (id: number) => estEste(e, e.objs[id], 'atacaSozinha', true);
  for (;;) { lim = []; const pagaAtk = M.pagaAtaque(e, a, decl);
    const ja = Object.keys(decl), soloJa = ja.some(id => sozinha(+id));
    const livres = soloJa ? [] : aptos.filter(id => !decl[id]);
    // 508.1d: "ataca se puder" sem alvo que caiba não é requisito; "todos" só onde alguma livre vai (vazio girava: Giada)
    const alvosLivre = new Map(livres.map(id => [id, alvosDe(id)])), vai = (id: number, f = cabeAtk) => alvosLivre.get(id)!.some(t => f(t) && pagaAtk(id, t));
    const devem = livres.filter(id => (estEste(e, e.objs[id], 'deveAtacar', false) && vai(id)) || (bisDe(id) !== undefined && vai(id, t => t.jog === bisDe(id) && cabeAtk(t))));
    const ops = devem.length ? [] : [{ a: 'pronto' }], juntas = livres.filter(id => !sozinha(id));   // alvosDe filtra `alvos`: mesmo objeto
    if (juntas.length > 1) for (const t of alvos) if (limAtk(t) === Infinity && juntas.some(id => vai(id, x => x === t))) ops.push({ a: 'todos', ...t });
    for (const id of livres) {
      if (sozinha(id) && (ja.length || devem.some(x => x !== id))) continue;               // 508.1d: não troca requisito por restrição
      for (const t of alvosLivre.get(id)!) if (cabeAtk(t) && pagaAtk(id, t)) ops.push({ a: 'atacar', id, ...t });
    }
    if (!ops.length) break; const op = ask(a, 'atacar', ops, { declarados: Object.keys(decl).length });
    if (op.a === 'pronto') break;
    const t = op.jog !== undefined ? { jog: op.jog } : { o: op.o };
    if (op.a === 'todos') { const vao = juntas.filter(id => alvosDe(id).some(x => x.jog === t.jog && x.o === t.o));
      for (const id of vao) if (pagaAtk(id, t, true)) decl[id] = t; } else decl[op.id] = t;
    ask.etapa();
  }
  const { sai, paga } = cobrarCombate(e, a, Object.keys(decl).map(k => ({ k, c: custoCombate(e, 'ataqueCusta', e.objs[+k], decl[k]) })), ask, 'atacar');
  // 508.1/508.1h: sem pagar, a declaração não vale; refaz do zero sem as taxadas que ficaram de fora (podem mudar os
  // alvos das outras, "ataca sozinha", limites por jogador). As de fora não são mais requisito (508.1d).
  if (sai.length) {
    P.fora = [...(P.fora || []), ...sai.map(k => [+k, decl[k]])];
    if (aptos.some(id => alvosDe(id).length)) { P.decl = {}; ask.etapa(); return M.PROC.atacar(e, P, ask); }
    for (const k of sai) delete decl[k];
  }
  paga(); e.proc = null;                                                                   // 508.1h: paga a declaração final
  const C = e.turno.combate = { atk: [] as any[], etapa: 0, duas: false, deu1: {} as any };
  for (const k of aptos) {
    const alvo = decl[k]; if (!alvo) continue;
    const id = k, o = e.objs[id];
    if (!kw(e, o, 'vigilancia')) M.virarObj(e, o);                                          // 508.1f
    C.atk.push({ id, ts: o.ts, alvo, def: defDe(e, alvo), bloq: [] as any[], bloqueado: false });
  }
  // quem atacou quem neste turno (contas ataquesNoTurno/atacantesEmVoce; o combate some no fim do combate)
  e.turno.ataques = (e.turno.ataques || []).concat(C.atk.map(r => ({ id: r.id, ts: r.ts, j: a, def: r.def, jog: r.alvo.jog, foto: M.fotoAtk(e, r.id) })));
  for (const r of C.atk) M.evento(e, { ev: 'ataca', id: r.id, def: r.def, j: a });          // 508.3a
  if (C.atk.length) M.evento(e, { ev: 'atacantesDeclarados', j: a, n: C.atk.length });
  for (const d of new Set([...C.atk.filter(r => r.alvo.jog !== undefined).map(r => r.alvo.jog), ...C.atk.map(r => defDe(e, r.alvo))])) M.evento(e, { ev: 'atacaJogador', j: a, jog: d, ...(C.atk.some(r => r.alvo.jog === d) ? {} : { soPw: true }) });   // "whenever a player attacks one of your opponents" (Breena): um por jogador atacado; soPw: só um planeswalker dele foi atacado ("attacks you and/or planeswalkers you control", Cunning Rhetoric: defensor 'voceOuPw')
  if (C.atk.length) M.log(e, e.jogs[a].nome, 'ataca com', C.atk.map(r => e.objs[r.id].n + '→' + (r.alvo.jog !== undefined ? e.jogs[r.alvo.jog].nome : e.objs[r.alvo.o].n)).join(', '));
};

// ---------- bloqueadores (CR 509.1), um defensor de cada vez na ordem do turno ----------
function podeBloquear(e: Estado, b: Obj, d: number) {
  return b.ctrl === d && M.temTipo(e, b, 'Creature') && !b.virada && !estEste(e, b, 'naoPodeBloquear', true) && !M.bloqueioProibido(e, b);
}
function bloqueiaEste(e: Estado, b: Obj, at: Obj) {                                                          // 509.1b: restrições do atacante
  for (const s of M.dadoDe(e, at).est || []) {                                             // "não pode ser bloqueada (por X)"
    if (s.modo !== 'naoPodeSerBloqueada' || s.afeta !== 'este') continue;
    let vale = !s.se; if (s.se) try { vale = M.condicao(e, s.se, { voce: at.ctrl, este: at.id, ev: { def: b.ctrl } }); } catch (_) { vale = false; }   // ev.def: "as long as defending player…" (Nightkin)
    if (vale && (!s.por || (M.filtroOk(s.por) && M.bate(e, b, s.por, { voce: at.ctrl, este: at.id })))) return false;
  }
  for (const [F, s] of M.estDaEquipada(e, at, 'naoPodeSerBloqueada')) {                   // Equipamento/Aura (Brotherhood Regalia)
    const c = { voce: F.ctrl, este: F.id, ev: { def: b.ctrl } };   // ev.def: "defending player controls…" (Trailblazer's Boots)
    let vale = !s.se; if (s.se) try { vale = M.condicao(e, s.se, c); } catch (_) { vale = false; }
    if (vale && (!s.por || (M.filtroOk(s.por) && M.bate(e, b, s.por, c)))) return false;
  }
  for (const s of M.dadoDe(e, b).est || [])                                               // "can't block non-Spirit creatures" (ficha do Hei Bai)
    if (s.modo === 'naoPodeBloquear' && s.afeta === 'este' && s.por && !s.se && M.filtroOk(s.por) && M.bate(e, at, s.por, { voce: b.ctrl, este: b.id })) return false;
  if (M.tempNoObj(e, at, 'naoPodeSerBloqueada', b)) return false;                         // efeitoTemporario (Rogue's Passage; por: Skrelv)
  if (kw(e, at, 'voar') && !kw(e, b, 'voar') && !kw(e, b, 'alcance')) return false;      // 702.9b, 702.17b
  if ((M.ehPortador(e, at) && M.poder(e, b) > M.poder(e, at)) || M.sombraImpede(e, at, b)) return false;   // 701.54c Portador; 702.28b sombra
  if ((kw(e, at, 'intimidar') || kw(e, at, 'medo')) && !M.temTipo(e, b, 'Artifact')) {   // 702.13b: artefato ou divide cor; medo (702.36b): artefato ou preta
    const ca = M.dadoDe(e, at).cores || '', cb = M.dadoDe(e, b).cores || '';
    if ((kw(e, at, 'intimidar') && ![...ca].some(c => cb.includes(c))) || (kw(e, at, 'medo') && !cb.includes('B'))) return false;
  }
  // caminhada de terreno (702.14c): não pode ser bloqueada enquanto o defensor controla terreno daquele tipo
  for (const x of M.kwDe(e, at)) if (x.k === 'caminhadaTerreno' && typeof x.tipo === 'string'
    && M.loteMemo('cam' + b.ctrl + x.tipo, () => M.temPeloMenos(e, { tipo: ['Land'], sub: [x.tipo], ctrl: 'voce' }, { voce: b.ctrl }, 1))) return false;
  if (protegeDe(e, at, M.dadoDe(e, b))) return false;                                     // 702.16b
  return true;
}
M.podeBloquear = podeBloquear; M.bloqueiaEste = bloqueiaEste;
// est bloqueiaMais {afeta 'este' ou filtro, qtd}: "can block an additional creature each combat" (509.1b; Brave the Sands, Foriysian Totem); somam
M.bloqueiaMais = (e: Estado, b: Obj): number => {
  let n = 0;
  for (const id of e.campo) { const F = e.objs[id];
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'bloqueiaMais') {
      const c = { voce: F.ctrl, este: F.id };
      if (s.afeta === 'este' ? F.id !== b.id : !M.bate(e, b, s.afeta, c)) continue;
      if (s.se) try { if (!M.condicao(e, s.se, c)) continue; } catch (_) { continue; }
      n += s.qtd || 1;
    } }
  return n;
};
// est maxAtacantes {afeta 'voce', qtd, se}: no máximo qtd criaturas atacam o controlador por combate (Mirri: enquanto virada)
M.maxAtacantes = (e: Estado, j: number) => {
  let m = Infinity;
  for (const id of e.campo) { const F = e.objs[id]; if (F.ctrl !== j) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'maxAtacantes' && s.afeta === 'voce' && Number.isInteger(s.qtd)) {
      let ok = true; if (s.se) { try { ok = M.condicao(e, s.se, { voce: j, este: F.id }); } catch (_) { ok = false; } }
      if (ok) m = Math.min(m, s.qtd);
    } }
  return m;
};
// 509.1c: requisitos de bloqueio ("bloqueia neste turno se puder", "bloqueia aquela criatura se puder"). Fontes: est
// deveBloquear afeta 'este' da carta e as do modificar até o fim do turno (e.temp: atk = o atacante preso na resolução).
// Devolve null (sem requisito), 'qualquer' ou a lista de atacantes (índices em meus) que cumprem.
// Ameaça (702.110b + 509.1c, máximo de requisitos sem violar restrição): bloquear o atacante com ameaça sozinho é ilegal,
// mas se outra candidata pode bloqueá-lo junto (livre ou já nele), o requisito vale — a declaração tem que levar as duas.
// Sem cands/bl (chamada de fora) o atacante com ameaça não força. Simplificação: a ajudante pode ir para outro atacante
// (aí o requisito cai), em vez de escolher a declaração com mais requisitos cumpridos.
function ajudaAmeaca(e: Estado, b: Obj, i: number, C: Combate, cands: number[], bl: Record<string, number>) {
  const at = e.objs[C.atk[i].id], d = C.atk[i].def, lim = M.limBloqueio(e, C, d), min = M.minBloq(e, at);
  if (lim !== undefined && Object.keys(bl).filter(k => +k !== b.id && bl[k] !== i).length + min > lim) return false;
  return cands.filter(c => c !== b.id && (bl[c] === undefined || bl[c] === i) && bloqueiaEste(e, e.objs[c], at)).length >= min - 1;
}
function requisitoBloqueio(e: Estado, b: Obj, meus: number[], C: Combate, cands?: number[], bl?: Record<string, number>) {
  let geral = estEste(e, b, 'deveBloquear', false);
  const atks: any[] = [];
  for (const t of e.temp || []) {
    if (!t.est || !M.tempTem(t, b)) continue;
    for (const s of t.est) if (s.modo === 'deveBloquear') { if (s.atk) atks.push(s.atk); else geral = true; }
  }
  if (!geral && !atks.length) return null;
  const pode = (i: number) => { const at = e.objs[C.atk[i].id]; return bloqueiaEste(e, b, at) && (M.minBloq(e, at) < 2 || (!!cands && ajudaAmeaca(e, b, i, C, cands, bl!))); };
  const esp = meus.filter(i => atks.some(a => a.id === C.atk[i].id && a.ts === C.atk[i].ts) && pode(i));
  if (esp.length) return esp;                                      // aquele atacante, se der; senão o "se puder" geral
  if (geral && meus.some(pode)) return 'qualquer';
  return null;
}
M.requisitoBloqueio = requisitoBloqueio;
M.PROC.bloquear = (e, P, ask) => {
  const d = P.j, C: Combate = e.turno.combate;
  const meus = C.atk.map((r, i) => i).filter(i => C.atk[i].def === d && emCombate(e, C.atk[i]));
  const cands = M.lote(() => e.campo.filter(id => podeBloquear(e, e.objs[id], d)));
  const bl = P.bl = P.bl || {};                                                           // bloqueador → índice do atacante
  const mais: [number, number][] = P.mais = P.mais || [];                                 // bloqueios além do primeiro: [bloqueador, índice do atacante] (bloqueiaMais)
  const cabe = M.lote(() => new Map<number, number>(cands.map((id: number) => [id, M.bloqueiaMais(e, e.objs[id])])));
  const todosBl = (): [number, number][] => [...Object.keys(bl).map((k): [number, number] => [+k, bl[k]]), ...mais];
  const contaBl = () => { const n: any = {}; for (const [, i] of todosBl()) n[i] = (n[i] || 0) + 1; return n; };
  const tiraBl = (id: number, i?: number) => {                                            // i: só aquele bloqueio; sem i, a criatura deixa de bloquear
    if (i === undefined) { delete bl[id]; for (let x = mais.length; x--;) if (mais[x][0] === id) mais.splice(x, 1); return; }
    let x = mais.findIndex(m => m[0] === id && m[1] === i);
    if (x >= 0) { mais.splice(x, 1); return; }
    if (bl[id] !== i) return;
    x = mais.findIndex(m => m[0] === id);
    if (x >= 0) bl[id] = mais.splice(x, 1)[0][1]; else delete bl[id];                      // o segundo bloqueio vira o primeiro
  };
  // "and you choose how those creatures block" (Brutal Hordechief): quem controla o efeito declara os bloqueios de toda criatura
  // dos oponentes, mesmo as que entraram depois (rulings); com dois, vale o último a resolver (e.temp na ordem)
  let quem = d; const semComo = M.semComoBloquear(e, C, meus, cands);   // ameaça sem bloqueadoras que cheguem (fx/extra.ts)
  for (const t of e.temp || []) for (const s of t.est || []) if (s.modo === 'deveBloquear' && s.escolhe !== undefined && s.escolhe !== d && !e.jogs[s.escolhe].saiu) quem = s.escolhe;
  // 509.1b: "can't be blocked by more than one creature" (est bloqueadaPorUmSo, da própria ou da Aura/Equipamento: Alpha Authority)
  const umSo = (i: number) => estEste(e, e.objs[C.atk[i].id], 'bloqueadaPorUmSo', false);
  for (;;) {
    const conta = contaBl();
    // 702.110b: ameaça precisa de dois ou mais; fechar só quando nenhuma está com um só
    const presa = meus.filter(i => conta[i] >= 1 && conta[i] < M.minBloq(e, e.objs[C.atk[i].id]));
    const devem: any[] = [], ops: any[] = [];
    M.lote(() => { for (const id of cands) {
      if (bl[id] !== undefined) {                                                         // já bloqueia: só se pode bloquear mais uma
        if (!cabe.get(id)) continue;
        const dele = todosBl().filter(b => b[0] === id).map(b => b[1]);
        if (dele.length > cabe.get(id)!) continue;
        const rq = requisitoBloqueio(e, e.objs[id], meus, C, cands, bl);                  // preso a dois atacantes: cumpre os dois (509.1c)
        for (const i of meus) if (!dele.includes(i) && !semComo.has(i) && !(conta[i] >= 1 && umSo(i)) && bloqueiaEste(e, e.objs[id], e.objs[C.atk[i].id])) {
          ops.push({ a: 'bloquear', id, atk: C.atk[i].id });
          if (Array.isArray(rq) && rq.includes(i) && !devem.includes(id)) devem.push(id);
        }
        continue;
      }
      const rq = requisitoBloqueio(e, e.objs[id], meus, C, cands, bl);
      if (rq) devem.push(id);
      for (const i of meus) if (!semComo.has(i) && (!Array.isArray(rq) || rq.includes(i)) && !(conta[i] >= 1 && umSo(i)) && bloqueiaEste(e, e.objs[id], e.objs[C.atk[i].id])) ops.push({ a: 'bloquear', id, atk: C.atk[i].id });
    } });
    const lim = M.limBloqueio(e, C, d);                                                  // "can't block with more than one creature this combat" (Mirri, 509.1c)
    if (lim !== undefined && Object.keys(bl).length >= lim) { const so = ops.filter(o => bl[o.id] !== undefined); ops.length = 0; ops.push(...so); for (let x = devem.length; x--;) if (bl[devem[x]] === undefined) devem.splice(x, 1); }
    if (!presa.length && !devem.length) ops.unshift({ a: 'pronto' });
    // quem tem requisito para aquele atacante com ameaça não desfaz enquanto há ajudante (509.1c): falta outra se juntar
    if (presa.length) for (const k in bl) if (presa.includes(bl[k])) {
      const sem = { ...bl }; delete sem[k];
      const rq = requisitoBloqueio(e, e.objs[+k], meus, C, cands, sem);
      if (rq && (rq === 'qualquer' || rq.includes(bl[k])) && ajudaAmeaca(e, e.objs[+k], bl[k], C, cands, sem)) continue;
      ops.push({ a: 'desfazer', id: +k, atk: C.atk[bl[k]].id });
    }
    for (const [id, i] of mais) if (presa.includes(i)) ops.push({ a: 'desfazer', id, atk: C.atk[i].id });
    const op = ask(quem, 'bloquear', ops, { atacantes: meus.map(i => C.atk[i].id), bl: todosBl().map(([k, i]) => [k, C.atk[i].id]), devem, def: d });
    if (op.a === 'pronto') break;
    const i = meus.find(i => C.atk[i].id === op.atk)!;
    if (op.a === 'desfazer') tiraBl(op.id, i);
    else if (bl[op.id] !== undefined) mais.push([op.id, i]);
    else bl[op.id] = i;
    ask.etapa();
  }
  const cb = cobrarCombate(e, d, Object.keys(bl).map(k => ({ k, c: custoCombate(e, 'bloqueioCusta', e.objs[+k]) })), ask, 'bloquear');
  for (const k of cb.sai) tiraBl(+k); cb.paga();                                         // bloqueio não se refaz: paga já
  { const conta = contaBl();   // 702.110b: ameaça/Pathrazer com menos → saem
    for (const [k, i] of todosBl()) if (conta[i] < M.minBloq(e, e.objs[C.atk[i].id])) tiraBl(k, i); }
  e.proc = null;
  const pares = cands.filter(id => bl[id] !== undefined).flatMap(id => todosBl().filter(b => b[0] === id));
  pares.forEach(([id, i], k) => M.evento(e, { ev: 'bloqueia', id, atk: C.atk[i].id, ...(k && pares[k - 1][0] === id ? { mais: true } : {}) }));   // 509.3a: "blocks" dispara uma vez; "blocks a creature", por atacante (gat cadaBloqueada)
  for (const i of new Set<number>(pares.map(([, i]) => i as number))) if (!C.atk[i].bloqueado) M.evento(e, { ev: 'bloqueada', id: C.atk[i].id, j: C.atk[i].def });   // 509.3c: "becomes blocked", uma vez por atacante (aflição)
  const bloqs = new Set<number>(pares.map(([, i]) => i as number));
  for (const i of meus) if (!bloqs.has(i) && !C.atk[i].bloqueado && !C.atk[i].naoBloq) {   // 509.3g: "attacks and isn't blocked" (nenhum bloqueador declarado para ela)
    C.atk[i].naoBloq = true; M.evento(e, { ev: 'naoBloqueada', id: C.atk[i].id, j: C.atk[i].def, ...(C.atk[i].alvo.jog !== undefined ? { jog: C.atk[i].alvo.jog } : {}) });
  }
  for (const [id, i] of pares) { C.atk[i].bloq.push({ id, ts: e.objs[id].ts }); C.atk[i].bloqueado = true; }   // 509.1h
  C.bloqueou = C.bloqueou || {}; C.bloqueou[d] = true;
  if (pares.length) M.log(e, e.jogs[d].nome, 'bloqueia:', pares.map(([id, i]) => e.objs[id].n + '×' + e.objs[C.atk[i].id].n).join(', '));
};
// próximo defensor que ainda não declarou (ordem do turno a partir do ativo)
M.proximoDefensor = (e: Estado) => {
  const C = e.turno.combate, n = e.jogs.length;
  for (let k = 1; k < n; k++) {
    const d = (e.turno.ativo + k) % n;
    if (e.jogs[d].saiu || (C.bloqueou && C.bloqueou[d])) continue;
    if (C.atk.some((r: Atacante) => r.def === d && emCombate(e, r))) return d;
  }
  return -1;
};

// ---------- dano (CR 510) ----------
const temPrimeiro = (e: Estado, o: Obj) => kw(e, o, 'primeiroAtaque') || kw(e, o, 'golpeDuplo');
// quem causa dano nesta etapa (510.4): na 1ª só primeiro ataque/golpe duplo; na 2ª quem não causou na 1ª + golpe duplo
function causaAgora(e: Estado, o: Obj, C: Combate) {
  if (!C.duas) return true;
  if (C.etapa === 1) return temPrimeiro(e, o);
  return !C.deu1[o.id] || kw(e, o, 'golpeDuplo');
}
// início do passo de dano: decide se há duas etapas (510.4)
M.prepararDano = (e: Estado) => {
  const C = e.turno.combate;
  const todos: any[] = [];
  for (const r of C.atk) { if (emCombate(e, r)) todos.push(r.id); for (const b of r.bloq) if (emCombate(e, b)) todos.push(b.id); }
  C.duas = todos.some(id => temPrimeiro(e, e.objs[id]));
  C.etapa = C.duas ? 1 : 2;
};

// 510.1c–d: dano letal considerando o dano já marcado; toque mortífero → 1 basta (702.2c)
const letal = (e: Estado, b: Obj, fonte: Obj) => kw(e, fonte, 'toqueMortifero') ? 1 : Math.max(0, M.resistencia(e, b) - b.dano);

M.PROC.dano = (e, P, ask) => {   // porta-ok: nome do PROC, não escreve dano
  const C: Combate = e.turno.combate, a = e.turno.ativo, golpes: Golpe[] = [];   // {fonte, alvo:{o}|{jog}, q}
  // divide q de 'fonte' entre as criaturas (510.1c/d): quem controla a fonte diz quem leva o letal primeiro (cada ordem dá uma divisão
  // legal); tudo: a última leva o resto. Devolve o que sobrou
  const divide = (j: number, fonte: Obj, vivos: Obj[], q: number, tudo: boolean) => {
    const ordem: Obj[] = [], resta = vivos.slice();
    while (resta.length > 1) {
      const op = ask(j, 'ordemDano', resta.map(b => ({ a: 'primeiro', id: b.id })), { atacante: fonte.id });
      ordem.push(resta.splice(resta.findIndex(b => b.id === op.id), 1)[0]);
    }
    ordem.push(resta[0]);
    ordem.forEach((b, k) => {
      if (q <= 0) return;
      const v = tudo && k === ordem.length - 1 ? q : Math.min(q, letal(e, b, fonte));
      if (v > 0) golpes.push({ fonte, alvo: { o: b.id }, q: v });
      q -= v;
    });
    return q;
  };
  // montar os golpes só lê o estado (510.1): um lote (mil Goblins atacando com o Coat of Arms = uma contagem, não mil)
  M.loteSo(() => {
  for (const r of C.atk) {
    if (!emCombate(e, r, a)) continue;
    const at = e.objs[r.id];
    if (!causaAgora(e, at, C) || (C.semDano && C.semDano[r.id] === r.ts)) continue;   // "assigns no combat damage this combat" (Master of Cruelties)
    let q = M.poderDeDano(e, at); if (q <= 0) continue;
    const alvoDef = r.alvo.jog !== undefined ? (e.jogs[r.alvo.jog].saiu ? null : { jog: r.alvo.jog })
      : (e.objs[r.alvo.o] && e.objs[r.alvo.o].zona === 'campo' ? { o: r.alvo.o } : null);
    if (!r.bloqueado || M.comoNaoBloqueada(e, at, a, ask, alvoDef)) { if (alvoDef) golpes.push({ fonte: at, alvo: alvoDef, q }); continue; }   // 510.1a
    const vivos = r.bloq.filter(b => emCombate(e, b)).map(b => e.objs[b.id]);
    const pisa = kw(e, at, 'atropelar');
    if (!vivos.length) { if (pisa && alvoDef) golpes.push({ fonte: at, alvo: alvoDef, q }); continue; }   // 509.1h, 702.19e
    q = divide(a, at, vivos, q, !(pisa && alvoDef));
    if (q > 0 && pisa && alvoDef) golpes.push({ fonte: at, alvo: alvoDef, q });            // 702.19c: o resto no jogador
  }
  const feitos = new Set<number>();                                                         // 510.1d: bloqueador no atacante; se bloqueia vários, divide o dano
  for (const r of C.atk) {
    if (!r.bloqueado || !emCombate(e, r, a)) continue;
    for (const b of r.bloq) {
      if (feitos.has(b.id) || !emCombate(e, b)) continue;
      feitos.add(b.id);
      const bo = e.objs[b.id];
      if (!causaAgora(e, bo, C)) continue;
      const q = M.poderDeDano(e, bo); if (q <= 0) continue;
      divide(bo.ctrl, bo, C.atk.filter(x => x.bloqueado && emCombate(e, x, a) && x.bloq.some(y => y.id === b.id && y.ts === b.ts)).map(x => e.objs[x.id]), q, true);
    }
  }
  });
  e.proc = null;
  aplicarGolpes(e, golpes);
  // 510.4: na 2ª etapa só causa quem não tinha primeiro ataque/golpe duplo quando a 1ª começou (+ golpe duplo)
  if (C.etapa === 1) for (const r of C.atk) for (const x of [r, ...r.bloq]) if (emCombate(e, x) && temPrimeiro(e, e.objs[x.id])) C.deu1[x.id] = true;
};

// 510.2: todo o dano da etapa ao mesmo tempo
function aplicarGolpes(e: Estado, golpes: Golpe[]) {
  const vida: any = {};
  for (let g of golpes) {
    g = { ...g, q: M.substDano(e, g.q, { fonte: g.fonte, combate: true, ...(g.alvo.jog !== undefined ? { jog: g.alvo.jog } : { o: e.objs[g.alvo.o] }) }) };   // 615, 614.1a
    if (!(g.q > 0)) continue;
    const fd = M.dadoDe(e, g.fonte);
    if (g.alvo.jog !== undefined) {
      if (M.protegeJog(e, g.alvo.jog, g.fonte)) continue;                                           // 702.16j: prevenido
      const J = e.jogs[g.alvo.jog];
      M.danoJogador(e, g.alvo.jog, g.q, M.kwDe(e, g.fonte), true, g.fonte.ctrl);                         // 120.3a (infectar: veneno, 702.90b; tóxico 702.164c)
      if (g.fonte.cmd) J.danoCmd[g.fonte.id] = (J.danoCmd[g.fonte.id] || 0) + g.q;          // 903.10a
      { const C = e.jogs[g.fonte.ctrl], s = M.dadoDe(e, g.fonte).sub || []; const D0 = C.danoCombT && C.danoCombT.t === e.turno.n ? C.danoCombT : null; C.danoCombT = { t: e.turno.n, sub: [...new Set([...(D0 ? D0.sub : []), ...s])], cmd: !!(D0 && D0.cmd) || !!g.fonte.cmd }; }   // rondar (702.76) e freerunning (702.173): tipos de quem causou dano de combate a um jogador, e se foi o comandante
    } else {
      const o = e.objs[g.alvo.o];
      if (protegeDe(e, o, fd)) continue;                                                   // 702.16e
      g.exc = M.danoEm(e, o, g.q, { ...fd, kw: M.kwDe(e, g.fonte), o: g.fonte });   // toque mortífero dado por camada conta; o evento logo abaixo (510.3a)
    }
    if (g.alvo.jog !== undefined && g.q > 0) { const J = e.jogs[g.alvo.jog]; (J.feridoPorNome || (J.feridoPorNome = {}))[g.fonte.n] = true; }   // "dealt combat damage this game by a creature named X" (Gollum)
    M.evento(e, { ev: 'dano', fonte: g.fonte.id, fctrl: g.fonte.ctrl, combate: true, q: g.q, jog: g.alvo.jog, o: g.alvo.o, exc: !!g.exc });
    if (kw(e, g.fonte, 'vinculoVida')) vida[g.fonte.ctrl] = (vida[g.fonte.ctrl] || 0) + g.q;   // 702.15b
  }
  for (const j in vida) M.ganharVida(e, +j, vida[j]);
  if (golpes.length) M.log(e, 'dano de combate:', golpes.map(g => g.fonte.n + '→' + (g.alvo.jog !== undefined ? e.jogs[g.alvo.jog].nome : e.objs[g.alvo.o].n) + ' ' + g.q).join(', '));
}
// ---------- ligação com o turno (turno.js chama) ----------
M.acaoCombate = (e: Estado) => {
  const T = e.turno, a = T.ativo;
  switch (T.passo) {
    case 'atacantes': M.iniciarProc(e, { tp: 'atacar', j: a }); return;                    // 508.1
    case 'bloqueadores': {                                                                 // 509.1
      const d = M.proximoDefensor(e);
      if (d >= 0) { M.iniciarProc(e, { tp: 'bloquear', j: d }); T.feito = false; }        // volta aqui até todos declararem
      return;
    }
    case 'dano':
      if (!T.combate.etapa) M.prepararDano(e);
      M.iniciarProc(e, { tp: 'dano', j: a });
      return;
  }
};
// depois do passo: há atacantes? (508.8) Segunda etapa de dano? (510.4) Fim do combate limpa (511.3)
M.depoisDoPasso = (e: Estado, passo: string) => {
  const C = e.turno.combate;
  if (passo === 'atacantes' && !(C && C.atk.length)) return 'fimCombate';
  if (passo === 'dano' && C && C.etapa === 1) { C.etapa = 2; return 'dano'; }
  if (passo === 'fimCombate') e.turno.combate = null;
  return null;
};
