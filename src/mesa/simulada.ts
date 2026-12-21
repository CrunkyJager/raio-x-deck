// src/mesa/simulada.ts — T49 passo 4: a Mesa SIMULADA (centenas de partidas) no motor novo.
// Porte de motor/mesa.js (torneio, resumoArena, testaTrocas, variantes, estudo) e dos ajudantes de motor/engine.js
// (rngDe, emb, dif, troca, CONC, encaixa). Mesmos resultados de formato. A partida vem de uma função de arena
// passada por parâmetro; por padrão é a rodarArena em modo leve (sem fotos nem lances).
// 'quem' matou vem da rodarArena leve (controlador do topo da pilha, senão o jogador da vez).
import { rodarArena } from './arena';

export type Arena = (Ds: any[], seed: number, cfg: any) => any;
type Prog = ((fase: string, p: number) => void) | null | undefined;
const ARENA_LEVE: Arena = (Ds, seed, cfg) => rodarArena(Ds, seed, { ...cfg, leve: true });

// ---------- ajudantes (motor/engine.js) ----------
export function rngDe(a: number) {
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function emb<T>(v: T[], R: () => number) { for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = v[i]; v[i] = v[j]; v[j] = t; } }
/** diferença pareada (mesmas sementes): média e erro padrão, em pontos de % */
export function dif(a: ArrayLike<number>, b: ArrayLike<number>) {
  const n = a.length; let s = 0, s2 = 0;
  for (let i = 0; i < n; i++) { const d = b[i] - a[i]; s += d; s2 += d * d; }
  const m = s / n, v = Math.max(0, s2 / n - m * m);
  return { d: 100 * m, se: 100 * Math.sqrt(v / n) };
}
export const troca = (base: number[], de: number, para: number) => { const b = base.slice(), k = b.indexOf(de); if (k >= 0) b[k] = para; return b; };

/* conceito do deck: temas (t) definem a ideia; funções (f) só valem quando não há tema */
type Conc = [string, 't' | 'f', RegExp, (m: any) => boolean];
const CONC: Conc[] = [
  ['Artefatos', 't', /artefato|artifact/i, m => /Artifact/.test(m.tl || '')],
  ['Criaturas artefato', 't', /criaturas? artefato|artifact creature/i, m => /Artifact/.test(m.tl || '') && /Creature/.test(m.tl || '')],
  ['Criaturas', 't', /\bcriaturas?\b(?! artefato)|aggro|tribal/i, m => !!m.cri],
  ['Fichas', 't', /fichas?\b|tokens?\b/i, m => /token/i.test(m.txt || '')],
  ['Equipamentos', 't', /equipamento|equip/i, m => /Equipment/.test(m.tl || '')],
  ['Encantamentos', 't', /encantamento|enchant/i, m => /Enchantment/.test(m.tl || '')],
  ['Voar', 't', /\bvoa|voadora|flying/i, m => /Flying/.test(m.txt || '')],
  ['Cemitério', 't', /cemit[eé]rio|graveyard|reanima/i, m => /graveyard/i.test(m.txt || '')],
  ['Marcadores +1/+1', 't', /marcador|\+1\/\+1/i, m => /\+1\/\+1 counter/i.test(m.txt || '')],
  ['Ganho de vida', 't', /ganh\w* (de )?vida|lifegain/i, m => /gain.{0,14}life/i.test(m.txt || '')],
  ['Landfall', 't', /landfall|terrenos? extras?/i, m => /landfall|whenever a land/i.test(m.txt || '')],
  ['Mágicas', 't', /instant[aâ]ne|feiti[cç]o|spellslinger/i, m => /Instant|Sorcery/.test(m.tl || '')],
  ['Ramp', 'f', /\bramp|acelera/i, m => !!(m.mana || m.ramp)],
  ['Compra', 'f', /compra|card draw/i, m => !!(m.dr || m.cada || m.gat)],
  ['Remoção', 'f', /remo[cç][aã]o|remov/i, m => !!(m.rem || m.remEtb || m.wip)],
  ['Contra-mágica', 'f', /contra-?m[aá]gica|counterspell/i, m => !!(m.pr && m.pr.ctr)],
  ['Proteção', 'f', /prote[cç]|hexproof|indestrut/i, m => /hexproof|indestructible|protection|shroud/i.test(m.txt || '')],
];
function encaixa(m: any, tags: string[]) {
  if (!tags || !tags.length || m.land) return 1;
  const T = CONC.filter(c => tags.includes(c[0])), tm = T.filter(c => c[1] === 't');
  return (tm.length ? tm : T).some(c => c[3](m)) ? 1 : 0;
}

// ---------- torneio e resumo (motor/mesa.js) ----------
/** N partidas do deck 0 contra nOp sorteados do grupo de oponentes */
export function torneio(Dv: any, Ops: any[], N: number, seed: number, prog?: Prog, nOp?: number, arena: Arena = ARENA_LEVE) {
  nOp = nOp || 3;
  const R = rngDe(seed >>> 0), Q: any[] = [];
  for (let g = 0; g < N; g++) {
    const esc: number[] = []; const pool = Ops.map((_, j) => j); emb(pool, R); for (let j = 0; j < nOp; j++) esc.push(pool[j % pool.length]);
    const sem = (R() * 4294967296) >>> 0;
    let r: any;
    // 21/12 (banco de 30, Cloud): o erro do motor sai com a partida e a semente, para refazer a mesma partida fora do site
    try { r = arena([Dv, ...esc.map(j => Ops[j])], sem, { T: 20 }); }
    catch (x: any) { if (x && typeof x.message === 'string' && !x.raioxPergunta) x.message += ` [partida ${g + 1} de ${N}, semente ${sem}, oponentes ${esc.join(',')}]`; throw x; }
    r.ops = esc; Q.push(r);
    if (prog && g % 25 === 0) prog('Jogando partidas', g / N);
  }
  return Q;
}

export function hist(v: number[]) { const o: Record<number, number> = {}; for (const x of v) o[x] = (o[x] || 0) + 1; return o; }

export function resumoArena(Dv: any, Ops: any[], Q: any[]) {
  const n = Q.length, M = Dv.M;
  const win = Q.filter(r => r.venc === 0), cart: Record<number, { v: number; j: number; l: number; mao: number }> = {};
  const vs: any[] = Ops.map(() => ({ j: 0, v: 0, mat: 0 }));
  let sT = 0, sCmd = 0, nCmd = 0, t3 = 0, t5 = 0;
  const causas: Record<string, number> = {};
  for (const r of Q) {
    const me = r.P[0];
    r.ops.forEach((j: number, s: number) => { vs[j].j++; if (r.venc === 0) vs[j].v++; if (me.quem === s + 1) vs[j].mat++; if (r.venc === s + 1) vs[j].ganhouDeVc = (vs[j].ganhouDeVc || 0) + 1; });
    if (r.venc === 0) sT += r.turno;
    if (me.st.cmdT) { sCmd += me.st.cmdT; nCmd++; }
    t3 += me.st.terrT3; t5 += me.st.terrT5;
    const ca = String(me.causa || '');
    if (!me.vivo) { const c = /^combo/.test(ca) ? 'Combo de alguém' : /comandante/.test(ca) ? 'Dano de comandante' : ca === 'acabou o grimório' ? 'Grimório acabou' : 'Dano (combate e efeitos)'; causas[c] = (causas[c] || 0) + 1; }
    else if (r.venc !== 0) causas['Sobreviveu, mas outro venceu no tempo'] = (causas['Sobreviveu, mas outro venceu no tempo'] || 0) + 1;
    const viu = new Set<number>(me.st.viu);
    for (const i of viu) { const c = cart[i] || (cart[i] = { v: 0, j: 0, l: 0, mao: 0 }); c.j++; if (r.venc === 0) c.v++; if (me.st.lanc[i]) c.l++; if (me.st.mao.includes(i)) c.mao++; }
  }
  const wr = n ? win.length / n : 0;
  const cartas = Object.entries(cart).map(([k, c]) => {
    const i = +k, nv = n - c.j, vNao = win.length - c.v;
    return { i, nome: M[i].nome, viu: c.j, gih: c.j ? c.v / c.j : 0, nao: nv ? vNao / nv : 0, lanc: c.j ? c.l / c.j : 0, presa: c.j ? c.mao / c.j : 0, imp: (c.j ? c.v / c.j : 0) - (nv ? vNao / nv : wr) };
  });
  return {
    n, wr, tMed: win.length ? sT / win.length : 0, cmdT: nCmd ? sCmd / nCmd : 0, t3: n ? t3 / n : 0, t5: n ? t5 / n : 0,
    vs: vs.map((x, j) => ({ nome: Ops[j].nome, j: x.j, wr: x.j ? x.v / x.j : 0, mat: x.mat, ganhou: x.ganhouDeVc || 0 })),
    causas, cartas, porT: hist(win.map(r => r.turno)),
  };
}

// ---------- trocas e listas inteiras (mesmas sementes) ----------
/** troca pareada: mesmas sementes, 1 carta trocada; devolve também a taxa antes/depois e o resultado de cada carta */
// soTodas (banco de 30, raiox:soTodas): só base × todas as trocas, sem o torneio de cada troca sozinha (mesmas sementes:
// o 'todas' sai igual; ~7× mais rápido). As trocas saem sem d/se.
export function testaTrocas(Dv: any, Ops: any[], pares: { sai: number; entra: number }[], N: number, seed: number, prog?: Prog, nOp?: number, arena: Arena = ARENA_LEVE, soTodas = false) {
  const passos = (soTodas ? 0 : pares.length) + (pares.length > 1 || soTodas ? 1 : 0) + 1; let feito = 0; const pg = () => { if (prog) prog('Testando trocas', ++feito / passos); };
  const vit = (Q: any[]) => Q.map(r => r.venc === 0 ? 1 : 0), taxa = (a: number[]) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
  const quandoViu = (Q: any[], i: number) => { let j = 0, v = 0; for (const r of Q) if (r.P[0].st.viu.includes(i)) { j++; if (r.venc === 0) v++; } return { j, wr: j ? v / j : null }; };
  const Qb = torneio(Dv, Ops, N, seed, null, nOp, arena), base = vit(Qb); pg();
  const out: any[] = [];
  pares.forEach(pr => {
    if (soTodas) { if (Dv.base.includes(pr.sai)) out.push({ ...pr, d: null, se: null, ok: null, wr: null }); return; }
    const b = Dv.base.slice(), j = b.indexOf(pr.sai); if (j < 0) { pg(); return; } b[j] = pr.entra;
    const Q2 = torneio({ ...Dv, base: b }, Ops, N, seed, null, nOp, arena), q = vit(Q2); const d = dif(base, q);
    out.push({ ...pr, d: d.d, se: d.se, ok: d.d > 1.5 * d.se, wr: taxa(q), cSai: quandoViu(Qb, pr.sai), cEntra: quandoViu(Q2, pr.entra) }); pg();
  });
  let todas: any = null;
  if (out.length === 1 && !soTodas) todas = { wr: out[0].wr, d: out[0].d, se: out[0].se };
  else if (out.length >= 1) {
    const b = Dv.base.slice(); for (const pr of out) { const j = b.indexOf(pr.sai); if (j >= 0) b[j] = pr.entra; }
    const q = vit(torneio({ ...Dv, base: b }, Ops, N, seed, null, nOp, arena)); const d = dif(base, q); todas = { wr: taxa(q), d: d.d, se: d.se }; pg();
  }
  return { base: taxa(base), pares: out, todas };
}

/** listas inteiras contra a atual, mesmas sementes (ex.: quantidade de terrenos pela fórmula pura e pela ajustada) */
export function variantes(Dv: any, Ops: any[], bases: number[][], N: number, seed: number, prog?: Prog, nOp?: number, arena: Arena = ARENA_LEVE) {
  let f = 0; const pg = () => { if (prog) prog('Comparando listas', ++f / (bases.length + 1)); };
  const res = (D: any, Q: any[]) => { const R = resumoArena(D, Ops, Q); return { wr: R.wr, t3: R.t3, t5: R.t5, cmdT: R.cmdT, tMed: R.tMed }; };
  const Q0 = torneio(Dv, Ops, N, seed, null, nOp, arena), v0 = Q0.map(r => r.venc === 0 ? 1 : 0), r0 = res(Dv, Q0); pg();
  const out = bases.map(b => { const D2 = { ...Dv, base: b }, Q = torneio(D2, Ops, N, seed, null, nOp, arena), v = Q.map(r => r.venc === 0 ? 1 : 0), d = dif(v0, v); pg(); return { ...res(D2, Q), d: d.d, se: d.se }; });
  return { base: r0, out };
}

// ---------- estudo de trocas (valor de cada carta, grade fracas × candidatas, confirmação por mesa) ----------
function jogos(D: any, Ops: any[], N: number, seed: number, nOp?: number, arena: Arena = ARENA_LEVE) {
  const Q = torneio(D, Ops, N, seed, null, nOp, arena);
  return { v: Q.map(r => r.venc === 0 ? 1 : 0), m: Q.map(r => r.P[0].vivo ? 0 : 1), Q };
}
export const med = (a: number[]) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;

export function estudo(Dv: any, Ops: any[], mesas: { nome: string; ids: number[] }[], N: number, seed: number, prog?: Prog, nOp?: number, cfg?: any, arena: Arena = ARENA_LEVE) {
  cfg = cfg || {};
  const M = Dv.M, ci = Dv.cmd ? Dv.cmd.i : -1, nF = cfg.nF || 8, nC = cfg.nC || 12;
  const tipos = [...new Set<number>(Dv.base)].filter(i => !M[i].land && i !== ci);
  const conc = cfg.conc || {}, tags: string[] = conc.tags || [], rg = tags.length ? (conc.rigor || 'prefere') : 'livre';
  const fit = (i: number) => encaixa(M[i], tags), prot = new Set<number>(conc.prot || []), ext: number[] = Dv.extras || [];
  let cand: number[] = (Dv.cand || []).filter((c: number) => !ext.includes(c));
  if (rg === 'so') cand = cand.filter(fit);
  if (rg !== 'livre') cand.sort((a, c) => fit(c) - fit(a));
  cand = [...ext, ...cand.slice(0, 60)];
  const passos = 1 + tipos.length + nF * nC + mesas.length * 5; let feito = 0;
  const pg = (f: string) => { feito++; if (prog) prog(f, feito / passos); };
  const sub = (ids: number[]) => ids.map(j => Ops[j]);
  const T0 = sub(mesas[0].ids);
  const b = jogos(Dv, T0, N, seed, nOp, arena); pg('Partidas base');
  /* uso de cada carta nas partidas base */
  const uso: Record<number, { viu: number; lanc: number; presa: number }> = {};
  for (const r of b.Q) { const me = r.P[0], mao = new Set(me.st.mao); for (const i of new Set<number>(me.st.viu)) { const u = uso[i] || (uso[i] = { viu: 0, lanc: 0, presa: 0 }); u.viu++; if (me.st.lanc[i]) u.lanc++; if (mao.has(i)) u.presa++; } }
  /* 1. valor: troca pela carta vazia */
  const valor: any[] = [];
  for (const i of tipos) {
    const q = jogos({ ...Dv, base: troca(Dv.base, i, Dv.vazio) }, T0, N, seed, nOp, arena); const d = dif(q.v, b.v);
    const u = uso[i] || { viu: 0, lanc: 0, presa: 0 };
    valor.push({ i, v: d.d, se: d.se, viu: u.viu / N, lanc: u.viu ? u.lanc / u.viu : 0, presa: u.viu ? u.presa / u.viu : 0 }); pg('Valor de cada carta');
  }
  valor.sort((a, c) => a.v - c.v);
  const pen = rg === 'so' ? 5 : rg === 'prefere' ? 2 : 0;
  const fracas = valor.filter(x => !prot.has(x.i)).map(x => ({ i: x.i, s: x.v + (fit(x.i) ? pen : 0) })).sort((a, c) => a.s - c.s).slice(0, nF).map(x => x.i);
  /* as 10 piores pelo valor puro também entram na grade (Top 10 mostra todas testadas) */
  for (const x of valor.filter(x => !prot.has(x.i)).slice(0, 10)) if (!fracas.includes(x.i)) fracas.push(x.i);
  /* candidatas: as da mesma família das fracas primeiro, depois as mais versáteis */
  const fam = (m: any) => m.mana || m.manaX || m.ramp ? 'mana' : m.dr || m.cada || m.gat ? 'compra' : m.rem || m.wip ? 'rem' : m.cri ? 'cri' : 'outro';
  const fs = new Set(fracas.map(i => fam(M[i]))); const cs: number[] = [];
  for (const c of ext) if (cs.length < nC) cs.push(c);
  for (const c of cand) if (!cs.includes(c) && fs.has(fam(M[c])) && cs.length < Math.ceil(nC * .6) + ext.length) cs.push(c);
  for (const c of cand) if (!cs.includes(c) && cs.length < nC) cs.push(c);
  /* 2. grade */
  const grade = fracas.map(s => cs.map(c => { const q = jogos({ ...Dv, base: troca(Dv.base, s, c) }, T0, N, seed, nOp, arena); const d = dif(b.v, q.v); pg('Grade de trocas'); return { d: d.d, se: d.se }; }));
  /* 3. escolha gulosa: até 3 trocas, sai e entra sem repetir, ganho acima do ruído */
  const lst: any[] = []; fracas.forEach((s, a) => cs.forEach((c, k) => lst.push({ sai: s, entra: c, ...grade[a][k] })));
  const bon = rg === 'prefere' ? 1.5 : 0; for (const t of lst) t.sc = t.d + bon * (fit(t.entra) - fit(t.sai)); lst.sort((x, y) => y.sc - x.sc);
  const esc: any[] = [], us = new Set<number>(), ue = new Set<number>();
  for (const t of lst) {
    if (esc.length >= 3) break; if (us.has(t.sai) || ue.has(t.entra)) continue; if (t.d <= t.se) continue;
    if (rg === 'so' && fit(t.sai) && !fit(t.entra) && !ext.includes(t.entra)) continue;
    esc.push(t); us.add(t.sai); ue.add(t.entra);
  }
  /* 4. confirmação nas mesas: cada troca sozinha e combinadas */
  const vars: { nome: string; trocas: number[] }[] = []; esc.forEach((_, k) => vars.push({ nome: 'Troca ' + (k + 1), trocas: [k] }));
  if (esc.length > 1) vars.push({ nome: '1 + 2', trocas: [0, 1] }); if (esc.length > 2) vars.push({ nome: '1 + 2 + 3', trocas: [0, 1, 2] });
  const conf = mesas.map((ms, mi) => {
    const T = sub(ms.ids); const bb = mi === 0 ? b : jogos(Dv, T, N, seed + mi, nOp, arena); pg('Confirmando nas mesas');
    const vs = vars.map(vr => {
      let base = Dv.base; for (const k of vr.trocas) base = troca(base, esc[k].sai, esc[k].entra);
      const q = jogos({ ...Dv, base }, T, N, seed + mi, nOp, arena); pg('Confirmando nas mesas'); const d = dif(bb.v, q.v), dm = dif(bb.m, q.m);
      return { nome: vr.nome, d: d.d, se: d.se, vence: med(q.v), morre: med(q.m), dm: dm.d };
    });
    for (let z = vs.length; z < 5; z++) pg('Confirmando nas mesas');
    return { nome: ms.nome, n: ms.ids.length, vence: med(bb.v), morre: med(bb.m), vs };
  });
  const fitM: Record<number, number> = {}; for (const x of valor) fitM[x.i] = fit(x.i); for (const c of cs) fitM[c] = fit(c);
  const nl = Dv.base.filter((i: number) => !M[i].land && i !== ci), dep = nl.map((i: number) => { const t = esc.find(e => e.sai === i); return t ? t.entra : i; });
  const ader = { antes: nl.filter(fit).length, depois: dep.filter(fit).length, n: nl.length };
  return { conc: { tags, rigor: rg, ideia: conc.ideia || '', prot: [...prot] }, fit: fitM, ader, N, nOp, valor, fracas, cs, grade, esc: esc.map(t => ({ sai: t.sai, entra: t.entra, d: t.d, se: t.se })), conf, uso };
}
