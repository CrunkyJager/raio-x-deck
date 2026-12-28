// src/motor/estado/auras.ts — Aura que mira objeto e o anexar da T17 (02/12/2026).
// Conjurar: a Aura mira o que vai encantar (303.4a, 601.2c), no campo ou na zona que o encantar diz (Animate Dead:
// carta de criatura num cemitério); ao resolver entra presa a ele (608.3a) ou, com o alvo ilegal, não resolve (608.3b).
// Anexar: 'anterior' (a criatura que o efeito acabou de pôr) e virarAura (Necromancy). Destruir guarda as destruídas
// como estavam, para o "se uma criatura sua foi destruída assim" (608.2h, Demonic Junker).
import { M, type Alvo, type Ctx, type Dado, type Efeito, type Estado, type Estatica, type Obj, type PalavraChave } from '../nucleo';

// o alvo da Aura que encanta objeto (null: encanta jogador, ou não tem encantar)
const alvoAura = (d: Dado): Alvo | null => {
  const k = (d.kw || []).find((x: PalavraChave) => x.k === 'encantar');
  return k && k.f ? { f: { zona: 'campo', ...k.f } } : null;
};
M.alvoAura = alvoAura;
// 303.4d/704.5m: Aura presa a objeto que o encantar não aceita mais (só a que encanta no campo; virarAura e concedida ficam
// de fora: o encantar delas é outro). "with another Aura attached" (Daybreak Coronet): a Aura saiu → ela cai
M.auraIlegal = (e: Estado, o: Obj, t: Obj) => {
  if (o.virouAura || o.concedida || t.zona !== 'campo') return false;
  const k = (M.dadoDe(e, o).kw || []).find((x: PalavraChave) => x.k === 'encantar');
  if (!k || !k.f || (k.f.zona && k.f.zona !== 'campo')) return false;
  return !M.bate(e, t, { ...k.f, zona: 'campo' }, { voce: o.ctrl, este: o.id, alvos: [], ilegal: {} } as unknown as Ctx);
};

// sem nada que possa mirar, não conjura
M.auraSemAlvo = (e: Estado, j: number, o: Obj, d: Dado) => {
  const A = alvoAura(d);
  return !A || !M.alvosPossiveis(e, A, { voce: j, este: o.id, alvos: [], ilegal: {} } as Ctx).length;
};

// "Aura spells you cast that target enchanted creature cost {3} less" (Strong Back): o custo com o desconto do melhor alvo
// possível, para saber se dá para conjurar (o desconto de verdade vem do alvo escolhido, pilha.ts)
M.descontoAura = (e: Estado, j: number, o: Obj, d: Dado, c: any) => {
  const A = c.g && M.ehPermanente(e, o) ? alvoAura(d) : null; if (!A) return c;
  const ps = M.alvosPossiveis(e, A, { voce: j, este: o.id, alvos: [], ilegal: {} } as Ctx);
  const r = Math.max(0, ...ps.map((x: any) => M.reducaoMag(e, j, x, o)));
  return r ? { ...c, g: Math.max(0, c.g - r) } : c;
};
// reduzCusto aoMirar SEM deHabil: de = o filtro da mágica conjurada (Strong Back: {sub: ['Aura']}); a de habilidade é a do
// Professor Hojo (pilha/pagar.ts, M.estReduzMiraOk)
M.estReduzMagOk = (s: Estatica) => !!s && s.modo === 'reduzCusto' && s.aoMirar === true && !s.deHabil && Number.isInteger(s.qtd) && s.qtd > 0
  && !!s.de && typeof s.de === 'object' && M.filtroOk(s.de) && !!s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta)
  && Object.keys(s).every(k => ['modo', 'afeta', 'aoMirar', 'de', 'qtd'].includes(k));
/** quanto a mágica mag, mirando alvo, custa a menos (601.2f) */
M.reducaoMag = (e: Estado, j: number, alvo: any, mag: Obj) => {
  const T = alvo && alvo.o !== undefined ? e.objs[alvo.o] : null; let g = 0; if (!T) return 0;
  for (const id of M.indiceCampo(e).est) {
    const F = e.objs[id]; if (!F || F.ctrl !== j) continue;
    const ctx = { voce: F.ctrl, este: F.id };
    for (const s of M.dadoDe(e, F).est || [])
      if (M.estReduzMagOk(s) && M.bate(e, mag, { zona: mag.zona, ...s.de }, ctx) && M.bate(e, T, s.afeta, ctx)) g += s.qtd;
  }
  return g;
};

// "You may cast this spell as though it had flash if it targets a commander" (Timely Ward): kw lampejoSeMira {f}. Fora
// da hora de feitiço só conjura se houver alvo que bata em f, e aí só mira um deles (601.3e).
const kwMira = (d: Dado) => (d.kw || []).find((x: PalavraChave) => x.k === 'lampejoSeMira' && x.f);
M.lampejoMira = (e: Estado, j: number, o: Obj) => {
  const d = M.dadoDe(e, o), k = kwMira(d), A = k && alvoAura(d), ctx = { voce: j, este: o.id, alvos: [], ilegal: {} } as Ctx;
  return !!A && M.alvosPossiveis(e, A, ctx).some((x: any) => M.bate(e, e.objs[x.o], k.f, ctx));
};
// ao conjurar (601.2c): o objeto que a Aura vai encantar; null se não é Aura de objeto
M.mirarAura = (e: Estado, j: number, o: Obj, d: Dado, ask: any, ctx: Ctx) => {
  const A = M.ehPermanente(e, o) ? alvoAura(d) : null; if (!A) return null;
  let ops = M.alvosPossiveis(e, A, ctx).map((x: any) => ({ a: 'alvo', ...x }));
  const k = kwMira(d), feitico = j === e.turno.ativo && /^principal/.test(e.turno.passo) && e.pilha.every(id => id === o.id);
  const soMira = k && !feitico && !M.temKw(e, o, 'lampejo') && !M.lampejoDado(e, j, o);   // só com o lampejo da mira
  if (soMira) ops = ops.filter((x: any) => M.bate(e, e.objs[x.o], k.f, ctx));
  const r = ask(j, 'encantar', ops, { id: o.id, aura: true });
  return { o: r.o, ts: r.ts };
};

// ao resolver: o anexo com que ela entra (608.3a), null se não mirou objeto, false se o alvo ficou ilegal (608.3b:
// a mágica não resolve e vai ao cemitério)
M.auraAoResolver = (e: Estado, o: Obj) => {
  const eo = o.pil && o.pil.encObj; if (!eo) return null;
  const A = alvoAura(M.dadoDe(e, o));
  if (!A || !M.alvoLegal(e, A, eo, { voce: o.pil.ctrl, este: o.id } as Ctx)) {
    o.pil = null; M.mover(e, o.id, 'cemiterio'); M.log(e, o.n, 'alvo ilegal: não resolve (608.3b)');
    return false;
  }
  const t = e.objs[eo.o];
  return { o: eo.o, ts: t.ts, ...(t.zona !== 'campo' ? { zona: t.zona } : {}) };   // zona: presa a carta no cemitério
};

// a fonte saiu do campo: a que ela estava presa (603.10a; "When Animate Dead leaves the battlefield, that creature's
// controller sacrifices it")
M.presaAntes = (e: Estado, ctx: Ctx): Obj[] => {
  const A = ctx.lki && ctx.lki.este && ctx.lki.este.anexo, X = A && e.objs[A.id];
  if (X && X.ts === A.ts && X.zona === 'campo') return [X];
  const T = ctx.lki && ctx.lki.este && ctx.lki.este.trouxe, Y = T && e.objs[T.id];   // nunca presa (proteção): a que ela trouxe (Animate Dead, "that creature")
  return Y && Y.ts === T.ts && Y.zona === 'campo' ? [Y] : [];
};

// anexar com virarAura: o encantamento que não é Aura vira Aura presa à criatura (Necromancy)
M.viraAuraOk = (e: Estado, f: Efeito, o: Obj, t: Obj) => {
  if (!f.virarAura || !M.temTipo(e, o, 'Enchantment') || !M.temTipo(e, t, 'Creature')) return false;
  o.virouAura = true; return true;
};
const VIRA_AURA = new WeakMap<object, Dado>();
M.comoAuraVirada = (d: Dado) => {
  let r = VIRA_AURA.get(d);
  if (!r) VIRA_AURA.set(d, (r = { ...d, sub: [...(d.sub || []), 'Aura'] }));
  return r;
};

// destruir (701.8, 702.12b) guardando em ctx.movidos as destruídas e como estavam (antes)
// resultado = quantas foram destruídas ("gain 1 life for each creature destroyed this way", Fumigate); semFichas: só as não-ficha (Blood Money)
M.destruirGuardando = (e: Estado, os: Obj[], semRegenerar: boolean, ctx: Ctx, semFichas?: boolean) => {
  const feitos: any[] = [];
  for (const o of os) {
    if (M.temKw(e, o, 'indestrutivel') || M.salvaDestruir(e, o, semRegenerar) || M.escudo(e, o)) continue;
    const antes = { ...o, marc: { ...o.marc } };
    M.mover(e, o.id, 'cemiterio');
    if (o.zona !== 'campo') feitos.push({ id: o.id, ts: o.ts, antes });
  }
  ctx.movidos = feitos; ctx.resultado = feitos.filter(m => !(semFichas && m.antes.ficha)).length;
};
// repetirCada 'anterior' ("for each permanent put into a graveyard this way", Terastodon): cada um que o efeito anterior
// moveu, com o controlador de quando estava no campo (LKI; 'controladorDoAtual' dá a ficha a ele)
M.movidosDaVez = (e: Estado, ctx: Ctx) => (ctx.movidos || []).filter((m: any) => e.objs[m.id])
  .map((m: any) => { const o = e.objs[m.id], A = m.antes || o; return { id: o.id, ts: m.ts, ctrl: A.ctrl, dono: o.dono, zona: o.zona }; });
// objBate em 'anterior' depois de um destruir: as destruídas como estavam; null = o caminho normal
// 'sacrificada' ("if a commander was sacrificed this way", Tevesh Szat): a carta sacrificada por este efeito
M.antesDe = (ctx: Ctx, em: any, e?: Estado) => {
  if (em === 'sacrificada') return (ctx.sac || []).map((l: any) => e && e.objs[l.id]).filter(Boolean);
  const ms = em === 'anterior' ? ctx.movidos || [] : [];
  return ms.some((m: any) => m.antes) ? ms.map((m: any) => m.antes).filter(Boolean) : null;
};

// agente: do cemitério (Animate Dead) a carta mais cara; a que atrapalha (P/R negativo, "não pode…", perde
// habilidade) na maior do oponente; a que ajuda na minha maior
M.escolherAura = (e: Estado, p: any) => {
  const F = p.ctx && e.objs[p.ctx.id], est: Estatica[] = F ? M.dadoDe(e, F).est || [] : [];
  const ruim = est.some(s => s.afeta === 'equipada' && ((s.p || 0) + (s.r || 0) < 0 || /^(nao|perde)/.test(s.modo || '')));
  const nota = (x: Obj) => {
    const vm = M.dadoDe(e, x).vm || 0; if (x.zona !== 'campo') return vm;
    const tam = M.temTipo(e, x, 'Creature') ? M.poder(e, x) + M.resistencia(e, x) : vm;
    return ((x.ctrl === p.j) !== ruim ? 100 : -100) + tam;
  };
  let b = 0, bv = -Infinity;
  p.ops.forEach((op: any, i: number) => { const v = nota(e.objs[op.o]); if (v > bv) { bv = v; b = i; } });
  return b;
};

// deQuem 'ctrlAnexada': quem controla o objeto a que esta Aura/Equipamento está presa ("the upkeep of enchanted creature's
// controller", Dance of the Dead); solta ou o objeto já é outro (400.7): ninguém
M.ctrlDoAnexo = (e: Estado, ctx: Ctx) => { const F = e.objs[ctx.este], A = F && F.zona === 'campo' && F.anexo, X = A && e.objs[A.id];
  return X && X.ts === A.ts && X.zona === 'campo' ? X.ctrl : undefined; };
