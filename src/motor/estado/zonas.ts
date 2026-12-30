// src/motor/estado/zonas.ts — parte de estado.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type CfgJogo, type Ctx, type Dado, type Deck, type EfTemp, type Estado } from '../nucleo';
import type { Ativada, Estatica, Obj, PalavraChave, Ref, Zona } from '../nucleo';
import { CORES, ZONAS_JOG } from './base'; import { indice } from './dados';
import { substCemiterio, cmdVaiAoComando } from './substzona';

M.embaralhar = <T>(e: Estado, arr: T[]) => {
  for (let i = arr.length - 1; i > 0; i--) { const k = Math.floor(M.aleat(e) * (i + 1)); [arr[i], arr[k]] = [arr[k], arr[i]]; }
  return arr;
};

// ---- clonar (base da IA e da análise: continuar de onde parou) ----
M.clonar = typeof structuredClone === 'function' ? (e: Estado) => structuredClone(e) : (e: Estado) => JSON.parse(JSON.stringify(e));

M.log = (e, ...p) => { if (e.cfg.log) e.log.push(`T${e.turno.n} ${e.turno.passo}: ` + p.join(' ')); };

// ---- novo jogo (CR 103; Commander CR 903) ---- decks: [{nome, comandante:[nomes], cartas:[nomes]}]
M.novoJogo = (decks: Deck[], cfg: CfgJogo = {}) => {
  const e: any = {
    v: 1, ts: 0, prox: 1, rng: (cfg.semente ?? 1) >>> 0,
    cfg: { log: !!cfg.log, maxTurnos: cfg.maxTurnos || 400 },
    turno: { n: 0, ativo: 0, passo: 'mulligan', feito: false, primeiro: 0 },
    jogs: [] as any[], objs: {} as any, campo: [] as any[], pilha: [] as any[], perg: null, fim: null, log: [] as any[], mull: null, entrouCemiterioOuExilio: [] as any[], pend: [] as any[], lote: [] as any[],
  };
  decks.forEach((d, i) => {
    const j = {
      i, nome: d.nome || 'J' + (i + 1), vida: 40, vidaInicial: 40, veneno: 0,  // CR 103.4c
      danoCmd: {} as any, reserva: zeroMana(), terrenos: 0, comprouVazio: false, saiu: false,
      ci: '', cmd: [] as any[], imposto: {} as any, zonas: {} as any, mulls: 0,
    };
    ZONAS_JOG.forEach(z => { j.zonas[z] = []; }); j.zonas.foraDoJogo = (d.foraDoJogo || []).map(n => novoObj(e, n, i, 'foraDoJogo').id);   // 400.11
    e.jogs.push(j);
    for (const n of d.comandante || []) {
      const o = novoObj(e, n, i, 'comando'); o.cmd = true;             // CR 903.6: começa na zona de comando
      j.cmd.push(o.id); j.imposto[o.id] = 0; j.zonas.comando.push(o.id);   // porta-ok: montagem do jogo (903.6)
      j.ci = uneCores(j.ci, M.carta(n).ci || '');                       // CR 903.4: identidade de cor
    }
    for (const n of d.cartas) { const o = novoObj(e, n, i, 'grimorio'); j.zonas.grimorio.push(o.id); }   // porta-ok: montagem do jogo (103.3)
    M.embaralhar(e, j.zonas.grimorio);                                  // CR 103.3
  });
  e.turno.primeiro = e.turno.ativo = Math.floor(M.aleat(e) * decks.length);   // CR 103.1
  return e;
};

const zeroMana = () => ({ W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 }); M.zeroMana = zeroMana;
const uneCores = (a: string, b: string) => CORES.filter(c => a.includes(c) || b.includes(c)).join('');

function novoObj(e: Estado, n: string, dono: number, zona: Zona) {
  n = M.nomeBase(n);
  const o = { id: e.prox++, n, dono, ctrl: dono, zona, ts: ++e.ts, virada: false, dano: 0, marc: {} as any, doente: true, cmd: false };
  e.objs[o.id] = o;
  return o;
}

M.listaDe = (e: Estado, o: Obj) => o.zona === 'campo' ? e.campo : o.zona === 'pilha' ? e.pilha : o.zona === 'faseado' ? (e.faseados || (e.faseados = [])) : o.zona === 'fora' ? [] : e.jogs[o.dono].zonas[o.zona];   // 'fora': deixou de existir (cópia preparada)

// ---------- sagas (CR 714) ----------
// capítulo final = kw capitulo n; marcadores de história (lore) em marc.lore. Pôr marcador dispara 'capitulo' {de, para}:
// o capítulo N desencadeia quando a contagem passa de < N para ≥ N (714.2b). Entrar (714.3a), a 1ª principal do
// controlador (714.3b, turno.ts) e marcador/proliferar com 'lore' passam por aqui. Sacrifício nas ABE (714.4).
M.capitulos = (d: Dado) => { const k = (d.kw || []).find((x: PalavraChave) => x.k === 'capitulo'); return k ? k.n || 0 : 0; };
M.porHistoria = (e: Estado, o: Obj, n: number) => {
  const de = o.marc.lore || 0; o.marc.lore = de + n;   // porta-ok: porHistoria: lore pela porta/ação de turno 714.3b
  M.evento(e, { ev: 'capitulo', id: o.id, ts: o.ts, de, para: de + n });
};

// ---------- fases (CR 702.26) ----------
// Faseada = como se não existisse (702.26b), mas é o mesmo objeto (702.26d: sem mudar de zona, sem evento, ts igual).
// Fica na lista e.faseados com zona 'faseado'; o que está preso a ela fase junto (702.26g, indireto). Volta no
// desvirar de quem a controlava (702.26c, 502.1), antes de desvirar; quem estava em combate já saiu (emCombate olha a zona).
M.fasearFora = (e: Estado, id: number, quando?: number, trava?: any) => {   // trava: fx/fasear.ts
  const o = e.objs[id]; if (!o || o.zona !== 'campo') return;
  const k = e.campo.lastIndexOf(id); if (k < 0) return;
  const presos = e.campo.filter(x => { const a = e.objs[x].anexo; return x !== id && a && a.id === id && a.ts === o.ts; });
  e.campo.splice(k, 1); M.campoSai(e, id);
  o.zona = 'faseado'; o.faseVolta = quando === undefined ? o.ctrl : quando; o.faseTrava = trava || null; (e.faseados || (e.faseados = [])).push(id);
  for (const x of presos) M.fasearFora(e, x, o.faseVolta, trava);
};
M.fasearDentro = (e: Estado, j: number) => {
  for (const id of (e.faseados || []).filter((x: number) => e.objs[x].faseVolta === j && M.faseLivre(e, e.objs[x]))) {
    const o = e.objs[id];
    e.faseados.splice(e.faseados.indexOf(id), 1);
    o.zona = 'campo'; o.faseVolta = null; o.faseTrava = null; e.campo.push(id); M.campoEntra(e, id);
    M.log(e, o.n, 'volta (fase)');
  }
};

// ---------- efeitos temporários de regra (op efeitoTemporario, CR 611.2b) ----------
// e.efTemp = [{ctrl, est, este:{id,ts}|null, ids:[{id,ts}]|null, fim:'turno'|j, ts}]: estáticas que valem até o fim
// do turno (limpeza, 514.2) ou até o próximo turno de j ("until your next turn": acaba quando ele começa).
// afeta: 'voce' (o jogador ctrl), 'este' (a fonte presa por id+ts), filtro (lido na hora: regra, não característica,
// então o conjunto não fica preso, 611.2c) ou nada (os objetos do em, presos na resolução).
M.tempDe = (e, modo) => { const r: any[] = []; for (const t of M.efTempVivos(e)) for (const s of t.est) if (s.modo === modo) r.push({ s, t }); return r; };
M.tempAfeta = (e: Estado, o: Obj, s: Estatica, t: EfTemp) => {
  if (s.afeta === 'este') return !!t.este && o.id === t.este.id && o.ts === t.este.ts;
  if (s.afeta === undefined) return M.tempTem(t, o);
  if (s.afeta && typeof s.afeta === 'object') { try { return M.bate(e, o, s.afeta, { voce: t.ctrl, este: t.este ? t.este.id : undefined }); } catch (_) { return false; } }
  return false;
};
const protTudo = (s: Estatica) => s.de === 'tudo' || s.de === 'everything'
  || (s.kw || []).some((k: PalavraChave) => k.k === 'protecao' && (k.de === 'tudo' || k.de === 'everything'));
function estJog(e: Estado, j: number, ok: (s: Estatica) => boolean) {
  for (const t of e.efTemp || []) if (t.est.some((s: Estatica) => M.estTempDoJog(e, t, s, j) && ok(s))) return true;   // fx/temporario.ts
  for (const id of indice(e).est) {
    const o = e.objs[id]; if (o.ctrl !== j) continue;
    for (const s of M.dadoDe(e, o).est || []) if (s.afeta === 'voce' && ok(s) && (!s.se || M.condicao(e, s.se, { voce: o.ctrl, este: o.id }))) return true;
  }
  for (const id of indice(e).ge) { const o = e.objs[id]; if (o.ctrl === j && o.ganhos && o.ganhos.est && o.ganhos.est.some((s: Estatica) => s.afeta === 'voce' && ok(s))) return true; }   // ganhas por efeito (modificar dura sempre); índice ge: varrer mil fichas por golpe de combate pesava
  return false;
}
// virar (CR 701.26a): dispara 'vira' ("whenever … becomes tapped": Dionus, Deeproot Pilgrimage). Entrar virado não é virar.
M.virarObj = (e: Estado, o: Obj) => { if (!o || o.virada) return; o.virada = true; if (M.evento) M.evento(e, { ev: 'vira', id: o.id, ts: o.ts, j: o.ctrl }); };
// desvirar um permanente (CR 701.26b): dispara 'desvira' ("whenever this becomes untapped", Key to the City)
M.desvirarObj = (e: Estado, o: Obj) => { if (!o || !o.virada) return; if (((o.marc || {}).stun || 0) > 0) { o.marc.stun--; return; } o.virada = false; if (M.evento) M.evento(e, { ev: 'desvira', id: o.id, ts: o.ts, j: o.ctrl }); };   // j: "that permanent's controller" (Mesmeric Orb); stun: 122.1d
// "sua vida não pode mudar" (Teferi's Protection, Flare of Fortitude, Platinum Emperion): sem ganho, perda nem pagar vida (119.8)
// CR 302.6: a criatura com enjoo não usa {T}/{Q} nas habilidades dela, a não ser com pressa (702.10) ou "you may activate
// abilities of creatures you control as though those creatures had haste" (Thousand-Year Elixir: est 'ativaComoPressa',
// afeta = filtro). Só a ativação: atacar continua pedindo pressa.
M.enjooAtv = (e: Estado, o: Obj) => {
  if (!o.doente || !M.temTipo(e, o, 'Creature') || M.temKw(e, o, 'pressa')) return false;
  for (const id of indice(e).est) { const F = e.objs[id]; for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'ativaComoPressa' && s.afeta && typeof s.afeta === 'object' && (!s.se || M.condicao(e, s.se, { voce: F.ctrl, este: F.id })) && M.bate(e, o, { zona: 'campo', ...s.afeta }, { voce: F.ctrl, este: F.id })) return false; }
  return true;
};
M.vidaFixa = (e: Estado, j: number, ganho = false) => estJog(e, j, s => s.modo === 'vidaNaoMuda' || (!ganho && s.modo === 'naoPerdeVida'));   // ganho: deixa
// "you can't lose the game and your opponents can't win the game" (Darksteel/Platinum Angel, CR 104.3 / 104.2)
M.naoPerde = (e: Estado, j: number, porVida = false) => estJog(e, j, s => s.modo === 'naoPerdeJogo' && (!s.soVida || porVida));   // soVida: só 704.5a
M.naoVence = (e: Estado, j: number) => e.jogs.some(J => J.i !== j && !J.saiu && M.naoPerde(e, J.i));
// "você tem proteção contra tudo" (702.16j, 702.16b): não é alvo, dano a você é prevenido. Só 'tudo' por ora.
M.protegeJog = (e: Estado, j: number, fonte?: Obj) => estJog(e, j, s => s.modo === 'protecaoJogador' && protTudo(s)) || (!!fonte && protJogDe(e, j, fonte));
// "you have protection from the chosen card type" (Serra's Emissary, 702.16j): da fonte (objeto) com esse tipo/cor
function protJogDe(e: Estado, j: number, fonte: Obj) {
  const ks = (F: Obj, s: Estatica) => s.modo === 'protecaoJogador' && s.afeta === 'voce' && !s.se ? (s.kw || []).filter((k: PalavraChave) => k.k === 'protecao' && k.de !== 'tudo').map((k: PalavraChave) => k.de === 'escolhido' ? (F.escolha && (F.escolha.tipoCarta || F.escolha.cor)) : k.de) : [];
  for (const id of indice(e).est) { const F = e.objs[id]; if (F.ctrl !== j) continue; for (const s of M.dadoDe(e, F).est || []) for (const de of ks(F, s)) if (de && M.protKwBate(de, M.dadoDe(e, fonte))) return true; }
  return false;
}
// "você tem antimagia" (702.11c: oponente não mira você; Dawn's Truce) e "você não pode conjurar neste turno" (Conduit of Worlds, 101.2)
// seJog (Angelic Arbiter): a condição é do jogador afetado — 'atacouNoTurno' (atacou com criatura, 508.1) ou 'conjurouNoTurno'
M.jogFez = (e: Estado, j: number, k: string) =>
  k === 'atacouNoTurno' ? (e.turno.ataques || []).some((r: Ref & { j: number; entrou?: boolean }) => r.j === j && !r.entrou)
  : k === 'conjurouNoTurno' ? !!(e.jogs[j].conjT && e.jogs[j].conjT.t === e.turno.n && e.jogs[j].conjT.n > 0) : false;
// "seus oponentes / cada jogador não podem conjurar [f]…": efeito temporário (Silence, Single Combat) ou permanente (Deafening Silence: limite)
const naoConjOp = (e: Estado, j: number, o?: Obj) => (e.efTemp || []).some(t => t.est.some((s: Estatica) => s.modo === 'naoPodeConjurar'
  && M.naoConjQuem(s, t.ctrl, j) && M.naoConjVale(e, j, s, o, { ctrl: t.ctrl } as Obj))) || indice(e).est.some(id => {
  const F = e.objs[id];
  return (M.dadoDe(e, F).est || []).some((s: Estatica) => s.modo === 'naoPodeConjurar' && M.naoConjQuem(s, F.ctrl, j, F.encJog)
    && M.naoConjVale(e, j, s, o, F) && (() => { try { return M.condicao(e, s.se, { voce: F.ctrl, este: F.id }); } catch (_) { return false; } })());
});   // o: a mágica que se quer conjurar (sem ela, o "não pode" com filtro não vale)
M.naoConjura = (e: Estado, j: number, o?: Obj) => estJog(e, j, s => s.modo === 'naoPodeConjurar' && !s.f) || naoConjOp(e, j, o) || M.lendaSemBase(e, j, o);
// "[objetos] não podem ter as habilidades ativadas ativadas" (Linvala, Keeper of Silence; Myrel no seu turno): CR 602.5,
// 101.2 (o "não pode" vence). Vale para as de mana também (605.1a são ativadas). afeta é filtro lido do lado da fonte.
// a: a habilidade, ou true = uma de mana (menosMana não trava: Pithing Needle; excetoManaLealdade: Overwhelming Splendor)
M.ativBloqueada = (e: Estado, o: Obj, a?: Ativada | boolean) => { if (o.zona === 'campo' && M.tempNoObj(e, o, 'naoPodeAtivar')) return true;   // Koma
  if (M.memo) {                                                       // T50: as fontes de "não pode ativar" uma vez por lista de opções
    const L = M.memo.nPA || (M.memo.nPA = indice(e).est.filter(id => (M.dadoDe(e, e.objs[id]).est || []).some((s: Estatica) => s.modo === 'naoPodeAtivar')));
    if (!L.length) return false;
    return ativBloq0(e, o, L, a);
  }
  return ativBloq0(e, o, indice(e).est, a);
};
const ativBloq0 = (e: Estado, o: Obj, ids: number[], a?: Ativada | boolean) => { const mana = a === true || (!!a && typeof a === 'object' && !!a.deMana);
  for (const id of ids) {
    const F = e.objs[id];
    for (const s of M.dadoDe(e, F).est || []) {
      if (s.modo !== 'naoPodeAtivar' || !s.afeta || typeof s.afeta !== 'object' || (mana && s.menosMana)) continue;
      if (s.excetoManaLealdade && (!a || mana || (typeof a === 'object' && a.lealdade !== undefined))) continue;
      const af = s.afeta.nome === 'escolhido' ? { ...s.afeta, nome: (F.escolha || {}).nome } : s.afeta; if (!af.nome && s.afeta.nome) continue;
      const c = { voce: F.ctrl, este: F.id };
      if (s.se) { let ok = false; try { ok = M.condicao(e, s.se, c); } catch (_) { ok = false; } if (!ok) continue; }
      if (M.bate(e, o, { zona: 'campo', ...af }, c)) return true;
    }
  }
  return false;
};
M.antimagiaJog = (e: Estado, j: number, F?: Obj) => estJog(e, j, s => s.modo === 'protecaoJogador' && (s.kw || []).some((k: any) => M.antimagiaVale(e, k, F)));

// Mover de zona. CR 400.7: vira objeto novo — o id fica (é a carta física, a designação de comandante vai junto,
// CR 903.3), mas timestamp novo e o estado do campo zera. Ficha fora do campo deixa de existir (CR 704.5d, nas ABE).
// CR 903.9b (comandante iria para mão/grimório → pode ir ao comando) e as substituições de cemitério: estado/substzona.ts.
// Face: entra no campo com a face que estava na pilha (712.10) ou a pedida (terreno modal, 712.9); de outra zona,
// com a frente (712.11). Em qualquer outra zona volta à frente (712.6a, 716.4) e perde a permissão da aventura.
M.mover = (e, id, zona, { topo = true, virada = false, face = undefined, conj = null, conjDe = null, anim = null, pos = null, ask = null, efeito = false, sac = false, clone = null, conjurada = false, conc = null, anexo = null, baixo = null, ctrl = undefined, atacando = null }: any = {}) => {   // baixo: entra virada para baixo (708.4, metamorfose 702.37c)   // sac: sacrifício (701.21), vai no evento
  M.loteMesmo(e, false);   // T49 p4: mexeu no estado, o lote guardado não vale (zera SALVO e SALVO_OK)
  const o = e.objs[id];
  if (o.copia && zona !== 'pilha') {                                // cópia de mágica fora da pilha deixa de existir (704.5e)
    const l = M.listaDe(e, o), k = l.lastIndexOf(id); if (k >= 0) l.splice(k, 1);
    o.zona = 'fora'; o.pil = null; return o;
  }
  if (o.copiaPrep && zona !== 'pilha' && zona !== 'exilio') {        // cópia da mágica preparada: fora da pilha e do exílio deixa de existir (707.10a)
    const l = M.listaDe(e, o), k = l.lastIndexOf(id); if (k >= 0) l.splice(k, 1);
    o.zona = 'fora'; return o;
  }
  if (o.zona === 'campo' && ((o.exilaAoSair && zona !== 'exilio' && zona !== 'campo') || (zona === 'cemiterio' && o.marc.finality > 0 && (M.temTipo(e, o, 'Creature') || M.temTipo(e, o, 'Planeswalker'))))) { zona = 'exilio'; M.log(e, o.n, 'vai para o exílio em vez de sair (desenterrar ou marcador de finalidade)'); }   // 702.84a: "se fosse sair do campo, exile-a"; 122.1h: com marcador de finalidade, "se morreria, exile-a"
  const sub = zona === 'cemiterio' ? substCemiterio(e, o, { ask, efeito }) : null;
  if (sub) { zona = sub.zona; M.log(e, o.n, 'vai para', zona, 'em vez do cemitério (' + sub.n + ')'); }
  if (o.cmd && (zona === 'mao' || zona === 'grimorio') && cmdVaiAoComando(e, o, zona, ask)) zona = 'comando';
  const zDe = o.zona, snap: import('../tipos').Obj | null = zDe === 'campo' ? { ...o, marc: { ...o.marc }, atkLKI: M.atacando(e, o), bloqLKI: M.bloqueando(e, o) } as any : null;   // LKI de quem sai (603.10a); atkLKI: "if it was attacking" (Garna)
  const snapCem = zDe === 'cemiterio' ? { ...o } : null; M.lembrarSaida(e, o, zDe, zona);   // saiuCemT / saiuCampoT (lembrancas.ts)
  if (sac && snap) { const J = e.jogs[snap.ctrl]; if (J) J.sacT = { t: e.turno.n, l: [...(J.sacT && J.sacT.t === e.turno.n ? J.sacT.l : []), snap] }; }   // "if you sacrificed a Food this turn" (Elanor Gardner): o LKI das sacrificadas no turno
  const de = M.listaDe(e, o), k = de.lastIndexOf(id);   // id único na lista; o fim (topo, ficha nova) é o mais comum
  if (k >= 0) de.splice(k, 1);
  if (zDe === 'campo' && k >= 0) M.campoSai(e, id);
  if (zona === 'cemiterio' && zDe !== 'cemiterio' && !o.ficha) { const J = e.jogs[o.dono]; J.cemTodasT = { t: e.turno.n, n: (J.cemTodasT && J.cemTodasT.t === e.turno.n ? J.cemTodasT.n : 0) + 1 }; } if (zona === 'cemiterio' && zDe === 'campo') { const T = e.turno; T.campoCem = { t: T.n, n: (T.campoCem && T.campoCem.t === T.n ? T.campoCem.n : 0) + 1 }; }   // "cards put into their graveyard from anywhere this turn" (Fraying Sanity): carta (ficha não é carta), de qualquer zona · T.campoCem: "a permanent was put into a graveyard from the battlefield this turn" (Ashen Reaper)
  if (zona === 'cemiterio' && (zDe === 'mao' || zDe === 'grimorio') && !o.ficha) { const J = e.jogs[o.dono]; J.cemT = { t: e.turno.n, n: (J.cemT && J.cemT.t === e.turno.n ? J.cemT.n : 0) + 1 }; }   // "cards put into your graveyard from your hand or library this turn" (Welcome the Dead)
  let faceNova = zona !== 'campo' ? null : face !== undefined ? face : zDe === 'pilha' ? o.face ?? null : null;
  // 709.5d: a Room entra com a porta conjurada destrancada; posta no campo sem ser conjurada, com as duas trancadas
  const portas = zona === 'campo' && !o.ficha && !clone && M.ehRoom(M.carta(o.n)) ? { e: zDe === 'pilha' && faceNova === 'esq', d: zDe === 'pilha' && faceNova === 0 } : null;
  if (portas) faceNova = M.facePortas(portas);
  const tsPilha = zDe === 'pilha' && zona === 'campo' ? o.ts : null;   // a mágica que ganhou palavra-chave até o fim do turno (ou até o seu próximo turno, Jade Orb; "it gains haste until end of turn": Tyvar Kell, Arena of Glory) a mantém na permanente que vira
  Object.assign(o, { clone: zona === 'campo' ? clone : null, clone0: null, cloneFim: null, zona, ts: ++e.ts, virada: zona === 'campo' && virada, dano: 0, marc: {} as any, doente: true, ctrl: zona === 'campo' && ctrl !== undefined ? ctrl : o.dono, ctrl0: undefined, escolha: null, mortal: false, conjurada: zona === 'campo' && (!!conjDe || !!conjurada), conjDe: zona === 'campo' ? conjDe : null, conjForaFeit: zona === 'campo' && zDe === 'pilha' && !!o.conjForaFeit, xConj: 0, voto: null, lealTurno: 0, usos: null, face: faceNova, aventura: null, encJog: undefined, anexo: zona === 'campo' && (conc || anexo) ? { id: (conc || anexo).o, ts: (conc || anexo).ts, ...(anexo && anexo.zona ? { zona: anexo.zona } : {}) } : null, concedida: zona === 'campo' && !!conc, virouAura: false, exPor: null, feridaPor: null, fundidaCom: null, preparada: false, previsto: null, tramado: null, suspensa: false, faceBaixo: zona === 'campo' && !!baixo, viradaComo: zona === 'campo' && baixo ? baixo : null, olham: null, portas, loucura: false, ganhos: zDe === 'pilha' && zona === 'campo' && o.gatPilha ? { gatS: o.gatPilha } : null, gatPilha: null, nivel: null, tEntrou: zona === 'campo' ? e.turno.n : null, protetor: undefined,
    conjCom: zona === 'campo' && conj && (conj.chute || conj.presente || conj.prole || conj.iminente || conj.barganha || conj.fuga || conj.altPago || conj.alt !== undefined) ? { kicker: typeof conj.chute === 'number' ? conj.chute : !!conj.chute, presente: !!conj.presente, prole: !!conj.prole, iminente: !!conj.iminente, barganha: !!conj.barganha, fuga: !!conj.fuga, alt: !!conj.altPago || conj.alt !== undefined } : null,
    proto: zona === 'campo' && !!conj && !!conj.prototipo, ...(zDe === 'pilha' ? {} : { coresPagas: undefined, manaPorTipo: undefined }) });   // 207.2c
  if (tsPilha !== null && o.exCusto) for (const c of o.exCusto) { const x = e.objs[c.id]; if (x && x.ts === c.ts && x.exPor && x.exPor.id === o.id && x.exPor.ts === tsPilha) x.exPor = { id: o.id, ts: o.ts }; }   // exilada no custo da mágica (607.2a)
  if (zDe === 'pilha' && o.exCusto) o.exCusto = null;
  if (tsPilha) for (const t of e.temp || []) for (const x of t.ids || []) if (x.id === o.id && x.ts === tsPilha && (!t.sempre || t.ate >= 0)) x.ts = o.ts;
  if (zona === 'campo' && anim) o.anim = anim.map((a: object) => ({ ...a, ts: o.ts, fim: null }));   // entra já mudada ("It's an enchantment. It's not a creature", Enduring Courage): antes dos gatilhos de entrar
  if (zona === 'campo') { const d = M.dadoDe(e, o); if (d.leal) M.porMarcadores(e, o, 'loyalty', M.lealEntra(e, o, d, zDe)); M.entraBatalha(e, o); }
  if (zona === 'campo') for (const x of M.dadoDe(e, o).kw || []) if (x.k === 'desaparecer' && Number.isInteger(x.n)) M.porMarcadores(e, o, 'time', x.n);   // 702.63a: entra com N marcadores de tempo   // CR 306.5b: entra com a lealdade impressa
  if (zona === 'campo' && M.ehClasse(M.dadoBase(e, o))) o.nivel = 1;                       // CR 716.2c: a Classe entra no nível 1
  const para = M.listaDe(e, o);
  if (zona === 'grimorio' && Number.isInteger(pos) && pos > 1) para.splice(Math.max(0, para.length - (pos - 1)), 0, id);   // "fourth from the top" (Lost to Legend): pos 4 = 3 cartas por cima
  else if (zona === 'grimorio' && !topo) para.unshift(id); else para.push(id);   // grimório: fim do array = topo
  if (sub && sub.exPor) o.exPor = sub.exPor;
  if (sub && sub.marc) for (const m in sub.marc) o.marc[m] = (o.marc[m] || 0) + sub.marc[m];   // "exile-a com um marcador hit" (fica no exílio) · porta-ok: carta no exílio com marcador (não é permanente)
  if (sub && sub.vida) M.ganharVida(e, sub.vida.j, sub.vida.q);   // "instead exile it and you gain 2 life" (The Darkness Crystal, 614.1a)
  if (sub && sub.embaralhar) M.embaralhar(e, para);
  if (zona === 'campo') { M.campoEntra(e, id); M.registraEntrada(e, o); if (atacando) M.porAtacando(e, o, atacando); }   // 508.4 antes do evento (603.4)
  if (zona === 'campo' && (M.dadoBase(e, o).kw || []).some((x: PalavraChave) => x.k === 'entraPreparada')) M.preparar(e, o);   // "enters prepared"
  if (zona === 'cemiterio' || zona === 'exilio') e.entrouCemiterioOuExilio.push(id);
  if (zDe === 'campo' && e.ctrlEf && e.ctrlEf.length) M.recalcCtrl(e);   // a fonte do "enquanto você controlar" saiu (Roil Elemental)
  if (M.evento && (zDe === 'campo' || zona === 'campo' || (zona === 'exilio' && zDe === 'grimorio') || zona === 'cemiterio' || zDe === 'cemiterio')) M.evento(e, { ev: 'zona', id, de: zDe, para: zona, snap, ...(snap ? { marcLki: snap.marc } : {}), ...(snap && snap.anexo ? { anexoDe: snap.anexo } : {}), ...(sac && zDe === 'campo' ? { sac: true } : {}), ...(snapCem ? { snapCem } : {}), ...(zona === 'campo' && e.fxFonte !== undefined ? { porFx: e.fxFonte } : {}) });   // snapCem: a carta como era no cemitério (saiCemiterio)   // gatilhos.js
  if (portas && M.evento) for (const k of ['e', 'd'] as const) if (portas[k]) M.evento(e, { ev: 'destranca', id, ts: o.ts, porta: k, j: o.ctrl });   // 709.5h: entrar destrancada também é destrancar
  if (zona === 'campo' && M.capitulos(M.dadoDe(e, o))) M.porHistoria(e, o, 1);   // CR 714.3a: a saga entra com 1 marcador de história
  if (zDe === 'campo' && e.volta && e.volta.length && snap) {        // CR 610.3: o exilado "até esta sair" volta agora (sob o dono, 610.3c)
    const vai = e.volta.filter(v => v.id === id && v.ts === snap.ts); e.volta = e.volta.filter(v => !vai.includes(v));
    for (const v of vai) for (const x of v.ids) { const X = e.objs[x.id]; if (X && X.zona === 'exilio' && X.ts === x.ts) M.aplicarEntrada(e, M.decidirEntrada(e, x.id, X.dono, {}, (_j: number, _t: string, ops: any[]) => ops[0])); }
  }
  if (o.ficha && zona !== 'campo') (e.fichasFora = e.fichasFora || []).push(id);   // CR 704.5d: some nas ABE        // CR 903.9a olha "desde a última checagem"
  if (zDe === 'campo' && snap && snap.fundidaCom) { const P = e.objs[snap.fundidaCom.id]; if (P && P.zona === 'exilio' && P.ts === snap.fundidaCom.ts && zona !== 'exilio') M.mover(e, P.id, zona); }   // 712.4c: a fundida sai, as duas cartas vão
  return o;
};

// regenerar (CR 701.15): escudo "a próxima vez que seria destruída neste turno, em vez disso vire-a, tire todo o dano
// dela e tire-a do combate" (614.8). o.regen = {ts, t, n}: vale para este objeto (ts), neste turno (t), n escudos.
// Destruir (701.8) e dano letal/toque mortífero (704.5g–h) olham o escudo; resistência 0 (704.5f) e sacrificar não.
M.porRegen = (e, o) => { const R = o.regen && o.regen.ts === o.ts && o.regen.t === e.turno.n ? o.regen.n : 0; o.regen = { ts: o.ts, t: e.turno.n, n: R + 1 }; };
M.regenera = (e: Estado, o: Obj) => {
  if (!o.regen || o.regen.ts !== o.ts || o.regen.t !== e.turno.n || o.regen.n <= 0) return false;
  o.regen = { ...o.regen, n: o.regen.n - 1 };
  M.virarObj(e, o); o.dano = 0; o.mortal = false;   // porta-ok: sai do campo: novo objeto sem dano (400.7)
  const C = e.turno.combate;                                        // CR 506.4: o atacante que já foi bloqueado continua bloqueado
  if (C) { C.atk = C.atk.filter((a: Ref) => a.id !== o.id); for (const a of C.atk) if (a.bloq) a.bloq = a.bloq.filter((b: Ref) => b.id !== o.id); }
  M.log(e, o.n, 'regenera');
  return true;
};
// armadura de umbra (CR 702.89a, Bear/Lion/Snake Umbra): "se a permanente encantada fosse ser destruída, em vez disso
// tire todo o dano dela e destrua esta Aura". Vale também contra "não pode ser regenerada" (não é regeneração) e não
// vira nem tira do combate. Com regeneração e umbra juntas, o motor usa primeiro o escudo de regeneração (616.1: quem
// controla escolhe; assim a Aura fica). Aura indestrutível: a substituição vale e a Aura fica (702.89a só manda destruí-la).
M.umbra = (e: Estado, o: Obj) => {
  const A = M.anexosDe(e, o).find((x: Obj) => M.temKw(e, x, 'armaduraUmbra')); if (!A) return false;
  o.dano = 0; o.mortal = false;   // porta-ok: regenerar tira o dano (701.19c)
  M.log(e, o.n, 'armadura de umbra: ' + A.n + ' é destruída no lugar');
  if (!M.temKw(e, A, 'indestrutivel')) M.mover(e, A.id, 'cemiterio');
  return true;
};
// destruída (701.8) que não morre: escudo de regeneração (se pode) ou armadura de umbra
M.salvaDestruir = (e: Estado, o: Obj, semRegen = false) => (!semRegen && M.regenera(e, o)) || M.umbra(e, o);
