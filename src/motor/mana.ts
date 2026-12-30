// src/motor/mana.ts (T43: migrado de motor2/mana.js) — reserva de mana (CR 106), habilidades de mana (CR 605), pagar custos (CR 601.2g–h, 107.4),
// imposto do comandante (CR 903.8) e o plano automático de quais fontes virar.
import { M, type Ativada, type Ctx, type Custo, type Estado, type Estatica, type Obj, type Perguntar, type Efeito, type Filtro, type Gatilho, type Mana,
  type FonteMana, type ManaRestrita, type ManaMarcada, type Reducoes, type PassoMana, type PlanoMana } from './nucleo';
import { pagarSimbolos } from './pagar-simbolos';
const CORES: string[] = M.CORES;
export const TIPOS = ['W', 'U', 'B', 'R', 'G', 'C'];
M.ehReflexo = (prod: any) => prod === 'refletida' || prod === 'deSeusTerrenos'   // lê o que outras fontes produziriam (106.7)
  || (!!prod && typeof prod === 'object' && !!prod.poderiaProduzir);

// ---- o que uma habilidade de mana produz: lista de "pacotes" (cada pacote = uma escolha completa) ----
// prod: lista = escolher 1 (Temple: B ou G) · 'qualquer' · 'comandante' (identidade, CR 903.4f: sem cor → nada)
// 'refletida' (Exotic Orchard: o que terrenos de oponentes poderiam produzir) · 'escolhida' (cor escolhida ao entrar: T19)
M.coresDeProd = (e: Estado, o: Obj, prod: Efeito['prod']) => {
  const esc = o.escolha && o.escolha.cor;                         // cor escolhida ao entrar (Thriving, Coldsteel Heart)
  if (Array.isArray(prod)) return [...new Set(prod.flatMap(c => c === 'escolhida' ? (esc ? [esc] : []) : c === 'qualquer' ? CORES : [c]))];   // ['qualquer']
  if (prod === 'escolhida') return esc ? [esc] : [];
  if (prod === 'anotada') return o.anotada && o.anotada.ts === o.ts ? [o.anotada.t] : [];   // o último tipo anotado (fx/anotar-mana.ts, Jeweled Amulet)
  if (prod === 'qualquer') return CORES;
  if (prod && typeof prod === 'object' && prod.coresEntre) {      // "one mana of any color among legendary creatures and planeswalkers you control" (Mox Amber)
    const s = new Set<string>();
    for (const x of M.objetosQue(e, { zona: 'campo', ...prod.coresEntre }, { voce: o.ctrl, este: o.id })) for (const c of M.dadoDe(e, x).cores || '') s.add(c);
    return CORES.filter(c => s.has(c));
  }
  if (prod === 'comandante') return CORES.filter(c => e.jogs[o.ctrl].ci.includes(c));
  // {cadaCor: filtro}: "for each color among permanents you control, add one mana of that color" (Faeburrow Elder, Bloom
  // Tender): as cores do conjunto. pacotesDe dá TODAS juntas (um pacote só), não uma à escolha
  if (prod && typeof prod === 'object' && prod.cadaCor) {
    const s = new Set(M.objetosQue(e, prod.cadaCor, { voce: o.ctrl, este: o.id }).flatMap(x => (M.dadoDe(e, x).cores || '').split('')));
    return CORES.filter(c => s.has(c));
  }
  // "any color/type that a [filtro] could produce" (106.7): {poderiaProduzir, soCores} = o que as de mana do filtro produziriam (Gond Gate);
  // atalhos: refletida (Exotic Orchard: terrenos dos oponentes, só cores), deSeusTerrenos (Incubation Druid: "any TYPE", incolor conta)
  const pp = prod === 'refletida' ? { poderiaProduzir: { tipo: ['Land'], ctrl: 'oponente' }, soCores: true } : prod === 'deSeusTerrenos'
    ? { poderiaProduzir: { tipo: ['Land'], ctrl: 'voce' } } : prod && typeof prod === 'object' && (prod as any).poderiaProduzir ? prod as any : null;
  if (pp) {
    const s = new Set<any>();
    for (const t of M.objetosQue(e, { zona: 'campo', ...pp.poderiaProduzir }, { voce: o.ctrl, este: o.id })) for (const a of M.atvDe(e, t)) if (a.deMana)
      for (const f of a.fx || []) if (f.op === 'mana' && !M.ehReflexo(f.prod)) (M.coresDeProd(e, t, f.prod) || []).forEach((c: string) => s.add(c));
    return TIPOS.filter(c => s.has(c) && (!pp.soCores || c !== 'C'));
  }
  return null;
};

// filtro da mana restrita → filtro RX que o núcleo entende (null = restrição que ainda não sabe: a fonte não é usada)
// 'escolhido' = o tipo escolhido ao entrar (Cavern of Souls, Unclaimed Territory); 'Legendary' veio como sub
M.filtroSo = (o: Obj, so: Filtro) => {
  const k = Object.keys(so);
  if (!k.length || k.some(x => !['tipo', 'sub', 'super', 'ouHabilidade', 'habilidade', 'qualquerHabilidade', 'cor', 'nCores'].includes(x) && !(x === 'zona' && so.zona === 'pilha'))) return null;   // zona pilha: "só para conjurar"
  const f: any = {}; if (so.cor) f.cor = so.cor === 'escolhida' ? o.escolha?.cor || '-' : so.cor; if (so.nCores !== undefined) f.nCores = so.nCores;
  if (so.tipo) { if (so.tipo.includes('Card')) return null; f.tipo = so.tipo; } if (so.super) f.super = so.super;   // super: Plaza of Heroes
  if (so.sub) {
    if (so.sub.some((x: string) => x === 'Kicked' || x === 'Colorless')) return null;
    if (so.sub.includes('Legendary')) f.super = ['Legendary'];
    const sub = so.sub.filter((x: string) => x !== 'Legendary').map((x: string) => x === 'escolhido' ? o.escolha && o.escolha.tipo : x);
    if (sub.some((x: string | undefined) => !x)) return null;
    if (sub.length) f.sub = sub;
  }
  return f;
};
// CR 605.1b: "sempre que [terreno] for virado para mana, adicione…" (Wild Growth, Fertile Ground, Regal Behemoth,
// Mirari's Wake) é habilidade de mana desencadeada: resolve na hora, sem pilha (605.4a). O motor soma a mana dela aos
// pacotes da habilidade que vira o terreno (o solver já conta com ela). Quem recebe: 'controlador' = quem controla o
// terreno; sem quem = quem controla a fonte do gatilho. Só entra no pacote quando quem recebe é quem virou; senão vai
// direto à reserva do outro no ativarMana.
M.gatManaOk = g => !!g && g.ev === 'viraParaMana' && Object.keys(g).every(k => ['ev', 'quem', 'se', 'fx'].includes(k)) && (!g.quem || M.filtroOk(g.quem))
  && (!g.se || (Object.keys(g.se).every(k => ['monarca', 'controla', 'existe'].includes(k)) && M.condValorOk(g.se))) && (g.fx || []).length > 0
  && g.fx.every((f: Efeito) => f.op === 'mana' && Object.keys(f).every(k => ['op', 'prod', 'qtd', 'quem', 'seProd'].includes(k)) && [undefined, 'voce', 'controlador'].includes(f.quem)
    && (f.qtd === undefined || (Number.isInteger(f.qtd) && f.qtd > 0)) && (['qualquer', 'doTerreno', 'escolhida'].includes(f.prod) || (Array.isArray(f.prod) && f.prod.every((c: string) => TIPOS.includes(c)))));
// [fonte, fx, quem recebe] dos gatilhos de mana que olham para o terreno o
const gatsMana = M.gatsMana = (e: Estado, o: Obj) => {
  const mk = M.memo && 'vpm'; let fontes: any[] = mk && M.memo[mk];
  if (!fontes) {
    fontes = [];
    // T49 p4: sem habilidade dada só quem está no índice de gatilhos tem gatilho (como no M.evento); a varredura só lê: um lote
    const I = M.temHabil(e) ? null : new Set(M.indiceCampo(e).gat), l: any[] = fontes;
    M.loteSo(() => { for (const id of e.campo) { if (I && !I.has(id)) continue; const F = e.objs[id]; for (const g of M.gatDe(e, F)) if (g.ev === 'viraParaMana' && M.gatManaOk(g)) l.push([F, g]); } });
    if (mk) M.memo[mk] = fontes;
  }
  const r: any[] = [], temp = (e.efTemp || []).flatMap(t => (t.gat || []).filter(M.gatManaOk).map((g: Gatilho) => [{ id: t.este?.id ?? -1, ctrl: t.ctrl }, g]));
  for (const [F, g] of temp.length ? fontes.concat(temp) : fontes) {   // temp: "até o fim do turno", sem objeto (High Tide, 603.7a)
    const ctx = { voce: F.ctrl, este: F.id };
    if (g.quem && !M.bate(e, o, { zona: 'campo', ...g.quem }, ctx)) continue;
    if (g.se && !M.condicao(e, g.se, ctx)) continue;
    for (const f of g.fx) r.push([F, f, f.quem === 'controlador' ? o.ctrl : F.ctrl]);
  }
  return r;
};
M.pacotesDe = (e: Estado, o: Obj, atv: Ativada, ctx: any = {}) => {
  let pac = [M.zeroMana()];
  for (const f of atv.fx || []) {
    if (M.modalDeMana(f)) { pac = M.pacModalMana(e, o, f, pac, ctx); continue; }   // modal só de mana (Nyx Lotus): mana-plano.ts
    if (f.op !== 'mana') { if (M.ehExtraMana(f) || M.corNaHora(atv, f)) continue; return null; }   // efeito extra: só a dor (dano em você) é lida aqui
    if (f.so) {                                    // mana restrita (CR 106.6): só no plano de quem paga 'para', e se bater
      const fs = M.filtroSo(o, f.so);              // comSo: a ativação com escolha guarda a restrita à parte
      if (!fs) return null;
      if (!ctx.comSo && (!ctx.para || !M.restritaPaga(e, { f: fs, ...M.flagsSo(f.so) }, ctx.para, o.ctrl))) continue;
    }
    if (f.se && !M.condicao(e, f.se, { voce: o.ctrl, este: o.id })) continue;
    if (f.prod === 'cadaCorSuas') {                // "para cada cor entre as permanentes que você controla, adicione uma daquela cor" (Faeburrow Elder): um pacote só
      const cs = M.coresEntre(e, e.campo.map(id => e.objs[id]).filter(x => x.ctrl === o.ctrl));
      pac = pac.map(p => { const n = { ...p }; for (const c of cs) n[c] += 1; return n; }); continue;
    }
    if (M.corNaHora(atv, f)) { const n = M.pacCorNaHora(e, o, f, pac); if (!n) return null; pac = n; continue; }   // Nykthos (mana-plano.ts)
    const cs = M.coresDeProd(e, o, f.prod), q = M.qtd(e, f.qtd, { voce: o.ctrl, este: o.id, ...M.ctxPago(ctx) });   // tirados: Mana Battery
    if (!cs || q === null) return null;
    if (!cs.length || q <= 0) continue;
    if (f.prod && f.prod.cadaCor) { pac = pac.map(p => { const n = { ...p }; for (const c of cs) n[c] += q; return n; }); continue; }
    if (f.combinar && cs.length > 1 && q > 1) { pac = pac.flatMap(p => M.pacCombinar(cs, q, p, f.combinar === 'diferentes')); continue; }   // mana-plano.ts
    const novo: any[] = [];
    for (const p of pac) for (const c of cs) {
      const n = { ...p }; n[c] += q; if (f.semGenerico) n['n' + c] = (n['n' + c] || 0) + q; novo.push(n);   // nW…: semGenerico (pagar-simbolos.ts)
    }
    pac = novo;
  }
  if (atv.custo && atv.custo.virar) pac = M.multiplicarMana(e, o.ctrl, pac, o);   // "tap a permanent for mana": ×N (mana-plano.ts)
  if (atv.custo && atv.custo.virar) {   // "add one mana of any type that land produced" (Mirari's Wake, 106.7): dos tipos do pacote do próprio terreno
    const G = gatsMana(e, o).filter(([, f, quem]) => quem === o.ctrl && f.prod === 'doTerreno');
    for (const [, f] of G) { const novo: any[] = []; for (const p of pac) for (const c of TIPOS) if (p[c] > 0) { const n = { ...p }; n[c] += f.qtd ?? 1; novo.push(n); } pac = novo; }
  }
  if (atv.custo && atv.custo.virar) for (const [F, f, quem] of gatsMana(e, o)) {   // 605.1b: só "virado para mana"
    if (quem !== o.ctrl || f.prod === 'doTerreno') continue;
    const cs = M.coresDeProd(e, F, f.prod), q = f.qtd ?? 1, novo: any[] = [];   // escolhida: a cor que a fonte escolheu ao entrar (Utopia Sprawl)
    for (const p of pac) for (const c of cs) { const n = { ...p }; if (!f.seProd || p[c] > 0) n[c] += q; novo.push(n); }   // seProd (Caged Sun)
    if (cs.length) pac = novo;                    // sem cor (não escolheu): o gatilho não soma nada
  }
  return pac;
};

// ---- custo de ativação simples (o que a T14 sabe pagar): virar, mana, sacrificar este, vida, virar outros ----
// virarOutros na mana (Baylen: "vire duas fichas desviradas"): sem pergunta (605.3, mana não usa a pilha); só conta quem
// não tem habilidade de mana própria (senão o solver usaria a mesma ficha duas vezes) e vira primeiro o que não ataca.
// descartarMao: fora do soVirar (LED); exilarEste/tirarMarcador: da própria fonte (mana-custo.ts)
const CUSTO_OK = new Set(['virar', 'mana', 'sacrificar', 'vida', 'virarOutros', 'moer', 'descartarMao', 'exilarEste', 'tirarMarcador']);
M.custoManaOk = (c: Custo) => Object.keys(c || {}).every(k => CUSTO_OK.has(k)) && (!c.sacrificar || M.sacManaOk(c.sacrificar))
  && (!c.virarOutros || (M.custoSuportado({ virarOutros: c.virarOutros }) && (c.virarOutros.qtd !== 'X' || !c.tirarMarcador)))
  && M.custoDaFonteOk(c);   // X: Hazel (mana-custo.ts)
const virMana = M.virMana = (e: Estado, o: Obj, c: Custo) => M.candVir(e, o.ctrl, c, o.id).filter((x: Obj) => !M.atvDe(e, x).some(a => a.deMana))
  .sort((a: Obj, b: Obj) => M.pesoVir(e, a) - M.pesoVir(e, b));
M.podeCustoAtv = (e: Estado, o: Obj, c: Custo) => {
  if (!M.custoManaOk(c)) return false;
  if (c.virar && (o.virada || M.enjooAtv(e, o))) return false;   // CR 302.6, 702.10
  if (c.vida && (typeof c.vida !== 'number' || e.jogs[o.ctrl].vida < c.vida || M.vidaFixa(e, o.ctrl))) return false; // CR 119.4, 119.8
  if (c.mana && !M.pagarDaReserva(e.jogs[o.ctrl].reserva, c.mana)) return false;
  if (c.virarOutros && virMana(e, o, c).length < M.qtdVirMin(c)) return false;   // 302.6 não vale: não é o {T} delas
  if (c.moer && e.jogs[o.ctrl].zonas.grimorio.length < c.moer) return false;   // "Mill a card" como custo (Millikin): sem carta, não paga
  if (c.sacrificar && c.sacrificar !== 'este' && !M.candSacMana(e, o, c).length) return false;   // Goose sem Comida (mana-sac.ts)
  return M.podeCustoDaFonte(e, o, c);
};
const pagarCustoAtv = (e: Estado, o: Obj, c: Custo, tir: number, vx?: number) => {
  const nv = c.virarOutros && (vx ?? M.qtdVirMin(c)), vs = c.virarOutros ? virMana(e, o, c).slice(0, nv) : [];   // vx: o X (Hazel)
  if (c.virarOutros && vs.length < nv) throw new Error('mana ilegal: ' + o.n); for (const x of vs) M.viraPara(e, x, o);
  if (c.virar) { e.viraMana = o.id; M.virarObj(e, o); e.viraMana = null; }   // o evento vira vê que é para mana (Forbidden Orchard)
  if (c.mana) e.jogs[o.ctrl].reserva = M.pagarDaReserva(e.jogs[o.ctrl].reserva, c.mana).resto;
  if (c.vida) M.perderVida(e, o.ctrl, c.vida, { pago: true });
  if (c.descartarMao) M.descartar(e, o.ctrl, [...e.jogs[o.ctrl].zonas.mao]);
  if (c.sacrificar) M.mover(e, c.sacrificar === 'este' ? o.id : M.candSacMana(e, o, c)[0].id, 'cemiterio', { sac: true });   // Food da Goose: mana-sac.ts
  if (c.moer) M.executar(e, { op: 'moer', quem: 'voce', qtd: c.moer }, { voce: o.ctrl, este: o.id });
  M.pagarCustoDaFonte(e, o, c, tir);   // tirar marcador, exilar a fonte (por último: 'sacrificar este' e exilar são o fim dela)
};
// fontes de mana [{id, k, pacotes}]; parte restrita (f.so)? só ela muda com o 'para' (pacotesDe). Fontes com escolha: manaesc.ts
export const temSo = (a: Ativada) => (a.fx || []).some((f: Efeito) => f.op === 'mana' && f.so);
M.fontesDeMana = (e, j, { soVirar = false, para = null }: any = {}) => {
  const mk = M.memo && 'f' + j + (soVirar ? 'v' : '') + (para ? 'p' + para.id + (para.hab ? 'h' : '') : '');
  if (mk && M.memo[mk]) return M.memo[mk];
  if (mk) {                                                          // T50: no memo, a varredura do campo é uma só para todas as mágicas
    // T23: e uma só também para 'só virar' e sem 'para' (antes eram três varreduras por lista de opções)
    let B = M.memo['F' + j];
    if (!B) { B = M.memo['F' + j] = []; varreFontes(e, j, false, null, B, true); }
    if (soVirar) B = M.memo['F' + j + 'v'] ??= B.filter((x: any) => M.custoSoVirar((x.a || M.atvDe(e, e.objs[x.id])[x.k]).custo));
    const r: any[] = [];
    for (const x of B) {
      if (!x.dep) { r.push(x); continue; }
      const p = M.pacotesFonte(e, x.o, x.a, { para }).pac;
      if (p && p.length && p.some((y: Mana) => soma(y) > 0)) r.push({ id: x.id, k: x.k, pacotes: p, sac: x.sac });
    }
    return M.memo[mk] = r;
  }
  const r: any[] = [];
  varreFontes(e, j, soVirar, para, r, false);
  return r;
};
// molde: as de parte restrita ficam marcadas (dep) para o pacote ser lido com cada 'para'
function varreFontes(e: Estado, j: number, soVirar: boolean, para: Obj | null, r: FonteMana[], molde: boolean, usados = new Set<number>()) {
  for (const id of e.campo) {
    const o = e.objs[id]; if (o.ctrl !== j || M.ativBloqueada(e, o, true)) continue;   // Linvala: nem as de mana (605.1a)
    M.atvDe(e, o).forEach((a, k) => {
      if (!a.deMana || !a.custo || a.zona || !M.podeCustoAtv(e, o, a.custo) || !M.atvSeOk(e, a, o)) return;   // zona: da mão (Spirit Guide)
      if (a.limite === 'umaPorTurno' && (o.usos || {})[k] === e.turno.n) return;   // "activate only once each turn" (Three Tree Mascot)
      if ((soVirar && !M.custoSoVirar(a.custo)) || !M.reservaSac(e, o, a.custo, usados)) return;   // mana-sac.ts
      if (molde && temSo(a)) { r.push({ dep: true, id, k, o, a, sac: M.pesoCustoMana(a.custo) }); return; }
      const p = M.pacotesFonte(e, o, a, { para }).pac;   // com tirarMarcador: um pacote por quantos tira (mana-custo.ts)
      if (!p || !p.length || !p.some((x: Mana) => soma(x) > 0)) return;
      r.push({ id, k, pacotes: p, sac: M.pesoCustoMana(a.custo) });
      // 605.3a/602.1: sem {T} da própria fonte, "vire um artefato desvirado seu: Add {U}" (Urza, Relic of Legends, Baylen) vale
      // uma vez por candidata livre: uma entrada a mais (uso próprio no plano) enquanto reservaSac achar outra (teto 8)
      if (a.custo.virarOutros && !a.custo.virar && !a.limite) {
        for (let n = 1; n < 8 && M.reservaSac(e, o, a.custo, usados); n++) r.push({ id, k, pacotes: p, sac: M.pesoCustoMana(a.custo), uso: id + ':' + k + ':' + n });
      }
    });
  }
}

// ativar habilidade de mana (CR 605.3: não usa a pilha)
M.ativarMana = (e: Estado, j: number, id: number, k: number, escolha = 0, para: Obj | null = null) => {
  const o = e.objs[id], a = M.atvDe(e, o)[k];
  if (o.ctrl !== j || !a.deMana || !M.podeCustoAtv(e, o, a.custo)) throw new Error('mana ilegal: ' + o.n);
  const pf = M.pacotesFonte(e, o, a, { para }), p = pf.pac[escolha], org = M.tiposOrigem(e, o);
  M.anotarAtivada(e, j, o); pagarCustoAtv(e, o, a.custo, pf.tir[escolha], pf.vx && pf.vx[escolha]);
  M.anotaOrigem(e, j, org, p);
  if (a.limite === 'umaPorTurno') o.usos = { ...o.usos, [k]: e.turno.n };   // objeto novo: a simulação não suja o original
  const R = e.jogs[j].reserva; for (const c in p) R[c] = (R[c] || 0) + p[c];   // + nW… (semGenerico)
  M.log(e, e.jogs[j].nome, 'mana de', o.n, fmt(p));
  M.extraMana(e, a, j, id, p, para);   // a dor (605.3b); com aoGastar a mana fica marcada (Opal Palace)
  if (a.custo.virar) for (const [F, f, quem] of gatsMana(e, o)) if (quem !== j && !e.jogs[quem].saiu) {   // gatilho de mana de outro jogador (Fertile Ground do oponente no seu terreno)
    if (f.prod === 'doTerreno') continue;   // só para quem virou (Mirari's Wake é "you tap")
    const c = (M.coresDeProd(e, F, f.prod) || [])[0]; if (c) { e.jogs[quem].reserva[c] += f.qtd ?? 1; M.log(e, e.jogs[quem].nome, 'mana de', F.n, (f.qtd ?? 1) + c); }
  }
};

// CR 106.4: a reserva esvazia no fim de cada etapa e fase
// ficaNoTurno (efeito mana: Neheb, Birgi): dessa mana, o que ainda não foi gasto fica até o fim do turno
M.esvaziarReservas = (e: Estado) => {
  for (const J of e.jogs) {
    const F = J.fica && J.fica.t === e.turno.n && e.turno.passo !== 'limpeza' ? J.fica : null, r = M.zeroMana();
    // ficaNoCombate (firebending): até o fim do combate — fica ao fim das etapas de combate, menos a do fim do combate
    const C = J.ficaC && J.ficaC.t === e.turno.n && ['inicioCombate', 'atacantes', 'bloqueadores', 'dano'].includes(e.turno.passo) ? J.ficaC : null;
    if (F || C) for (const c of TIPOS) { const f = F ? F.m[c] : 0; r[c] = Math.min(J.reserva[c], f + (C ? C.m[c] : 0)); if (F) F.m[c] = Math.min(f, r[c]); if (C) C.m[c] = r[c] - (F ? F.m[c] : 0); }
    if (!C) J.ficaC = null;
    J.reserva = M.manaQueFica(e, J, r); J.marcada = null; J.restrita = (J.restrita || []).filter((x: ManaRestrita) => x.fica === e.turno.n && e.turno.passo !== 'limpeza');   // restrita com ficaNoTurno (Klauth)
    M.limitaOrigem(J);
  }
};

// mana restrita na reserva (CR 106.6): J.restrita = [{m, f}] (m = mana, f = filtro RX da mágica que pode pagar).
// Esvazia junto com a reserva. Só a mágica que bate o filtro (o 'para' do plano) enxerga essa mana; ela é gasta primeiro.
// mana marcada (op mana com aoGastar): parte da reserva comum, lembrada para saber se foi gasta numa mágica que bate o
// filtro. Quem paga escolhe que mana gasta (601.2h): na mágica que bate, a marcada primeiro; nas outras, por último.
// antes/depois = a reserva comum antes e depois do pagamento; para = a mágica ou a habilidade ativada na pilha (só aoGastar com hab).
M.gastaMarcada = (e: Estado, j: number, para: Obj | null, antes: Mana, depois: Mana) => {
  const J = e.jogs[j]; if (!J.marcada || !J.marcada.length) return;
  const disparou: any[] = [];
  for (const c of TIPOS) {
    let gasto = Math.max(0, (antes[c] || 0) - (depois[c] || 0));
    if (para) for (const r of J.marcada) {
      if (!gasto || !r.m[c]) continue;
      let ok = false;   // hab: também na habilidade ativada (sem filtro)
      try { ok = para.hab ? r.g.hab === true && !r.g.f : M.bate(e, para, { zona: 'pilha', ...(r.g.f || {}) }, { voce: r.ctrl, este: r.fonte }); }
      catch (_) { ok = false; }
      if (!ok) continue;
      const k = Math.min(r.m[c], gasto); r.m[c] -= k; gasto -= k; if (!disparou.includes(r)) disparou.push(r);
    }
    let sobra = depois[c] || 0;   // as outras ficam com o que restou na reserva (gastas por último)
    for (const r of J.marcada) { r.m[c] = Math.min(r.m[c], sobra); sobra -= r.m[c]; }
  }
  J.marcada = J.marcada.filter((r: ManaMarcada) => soma(r.m) > 0);
  for (const r of disparou) {
    const ev = { ev: 'conjura', id: para!.id, ts: para!.ts, j };
    if (r.g.semPilha) { for (const f of r.g.fx || []) M.executar(e, f, { voce: r.ctrl, este: r.fonte, alvos: [], ilegal: {}, lki: { alvos: [] }, ev }, () => ({ a: 'nao' })); }   // efeito ligado, não gatilho (Arena of Glory)
    else e.pend.push({ fonte: r.fonte, ts: r.fts, ctrl: r.ctrl, k: 'aoGastar', g: { ev: 'conjura', fx: r.g.fx || [], ...(r.g.alvos ? { alvos: r.g.alvos } : {}) }, n: r.n, face: null, ficha: null, lki: null, ev });   // gatilho (603.2: Path of Ancestry)
  }
};
M.restritaPara = (e, j, para) => para ? (e.jogs[j].restrita || []).filter((r: any) => M.restritaPaga(e, r, para, j)) : [];
M.reservaCom = (e: Estado, j: number, para: Obj | null) => {
  const R = { ...e.jogs[j].reserva };
  for (const r of M.restritaPara(e, j, para)) for (const c of TIPOS) R[c] += r.m[c];
  return R;
};

export const soma = (p: Mana) => TIPOS.reduce((s, c) => s + p[c], 0);
const fmt = (p: Mana) => TIPOS.filter(c => p[c]).map(c => c.repeat(p[c])).join('') || '—'; M.somaMana = soma; M.fmtMana = fmt;

// ---- custo de mana → símbolos (CR 107.4) ----
// retorna {cor:[...], hib:[[a,b]...], fir:[cor...], dois:[cor...], g:n}
export const simbolos = (custo: Custo, x = 0) => {
  const s = { cor: [] as any[], hib: [] as any[], fir: [] as any[], dois: [] as any[], g: (custo.g || 0) + Math.max(0, (custo.x || 0) * x - (custo.redX || 0)), neve: 0 };   // redX: redução que sobrou para o X (601.2f)
  for (const p of custo.p || []) {
    if (/^[WUBRGC]$/.test(p)) s.cor.push(p);
    else if (p === 'S') s.neve++;
    else if (/^[WUBRG]\/P$/.test(p)) s.fir.push(p[0]);                      // CR 107.4f: cor ou 2 vidas
    else if (/^2\/[WUBRG]$/.test(p)) s.dois.push(p[2]);                     // CR 107.4e: cor ou {2}
    else if (/^[WUBRGC]\/[WUBRG]$/.test(p)) s.hib.push([p[0], p[2]]);       // CR 107.4e híbrido
    else if (/^[WUBRG]\/[WUBRG]\/P$/.test(p)) s.hib.push([p[0], p[2], 'P']); // híbrido phyrexiano
    else if (p === '*') s.hib.push([...CORES]);                             // interno: mana de qualquer cor paga (609.4b; Drana and Linvala)
    else throw new Error('símbolo de mana desconhecido: ' + p);
  }
  return s;
};
M.simbolos = simbolos;
M.vmDe = custo => { const s = simbolos(custo); return s.g + s.cor.length + s.hib.length + s.fir.length + s.neve + 2 * s.dois.length; };
// a mana que pagar este custo gasta (com o X anunciado; o {2/W} conta 2 e o phyrexiano 1: antes de escolher vida)
M.manaDoCusto = (custo, x = 0) => { const s = simbolos(custo || {}, x); return s.g + s.cor.length + s.hib.length + s.fir.length + s.neve + 2 * s.dois.length; };

// Pagar da reserva: a conta pura está em pagar-simbolos.ts (a tela do pagamento à mão usa a mesma).
M.pagarDaReserva = (reserva: Mana, custo: Custo, { x = 0, vidaDisp = 0 }: any = {}) => pagarSimbolos(reserva, simbolos(custo, x), vidaDisp);

// imposto do comandante (CR 903.8): +{2} por vez que já foi conjurado da zona de comando
// custo + vezes × extra (só a parte de mana: genérico g e símbolos p)
M.somaCusto = (c: Custo, extra: Custo, vezes = 1) => {
  const r = { ...c };
  if (extra.g) r.g = (r.g || 0) + extra.g * vezes;
  if (extra.p && extra.p.length) r.p = [...(r.p || []), ...Array.from({ length: vezes }, () => extra.p).flat()];
  if (extra.agua) r.agua = (r.agua || 0) + extra.agua * vezes;       // dobrar água: só essa parte do genérico pode virar permanentes
  if (extra.x) r.x = (r.x || 0) + extra.x * vezes;                  // chute {X} (Thieving Skydiver): o X entra no custo e é anunciado
  return r;
};
// base: um custo alternativo no lugar do custo de mana (loucura, CR 702.35b); imposto e reduções valem igual (601.2f)
M.custoComImposto = (e, o, base?) => {
  const c = { ...(base || M.dadoDe(e, o).custo || {}) };
  M.custoMais(e, o, c);   // imposto do comandante (903.8) e "custa {N} a mais" (601.2f): pilha/aumento.ts
  return vidaPorCor(e, o.dono, reduz(c, reducoes(e, o.dono, o, false)), o);
};
const vidaPorCor = (e: Estado, j: number, c: Custo, o?: Obj) => M.vidaPorCor(e, j, c, o);   // mana-vida.ts
// custo de mana de uma habilidade ativada (só a parte de mana) com as reduções deHabil (Sanctum of Tranquil Light, Otawara)
// a.reduz: "This ability costs {1} less to activate for each …" (Voldaren Estate, Otawara) — redução da própria habilidade
M.custoAtv = (e, o, a) => !a.custo.mana ? a.custo.mana : equipGratis(e, o, a) ? {} : M.daCor(o, a, vidaPorCor(e, o.ctrl, comoQualquerCor(e, o, reduz({ ...a.custo.mana }, reducaoAtv(e, o, a, reducoes(e, o.ctrl, o, true, a))), a)));
const reducaoAtv = (e: Estado, o: Obj, a: Ativada, r: Reducoes) => {
  if (a.reduz !== undefined) r.g += Math.max(0, M.qtdEst(e, a.reduz, { voce: o.ctrl, este: o.id })); return r; };
// "you may spend blue mana as though it were mana of any color to pay the activation costs of this creature's abilities"
// (Quicksilver Elemental, CR 609.4b): cada símbolo de outra cor vira híbrido com a cor (R → R/U); incolor {C} e phyrexiano ficam
const comoQualquerCor = (e: Estado, o: Obj, c: Custo, a?: Ativada) => {
  if (a && c.p && c.p.length && (a._qualquerCor || M.qualquerCorPorFonte(e, o))) {   // qualquer mana paga a cor (Drana and Linvala): símbolo colorido/híbrido vira genérico; {C} e phyrexiano ficam
    const fica = c.p.filter((p: string) => !/^[WUBRG](\/[WUBRG])?$/.test(p));
    return { ...c, g: (c.g || 0) + c.p.length - fica.length, p: fica };
  }
  const s = (M.dadoDe(e, o).est || []).find((x: Estatica) => x.modo === 'manaComoQualquerCor' && x.afeta === 'este' && /^[WUBRG]$/.test(x.corMana || ''));
  if (!s || !c.p || !c.p.length) return c;
  return { ...c, p: c.p.map((p: string) => /^[WUBRG]$/.test(p) && p !== s.corMana ? p + '/' + s.corMana : p) };
};
// Forge Anew: "you may pay {0} rather than pay the equip cost of the first equip ability you activate each of your turns"
const equipGratis = (e: Estado, o: Obj, a: Ativada) => !!a._equipar && e.turno.ativo === o.ctrl && e.jogs[o.ctrl].equipT !== e.turno.n && M.estSeu(e, o.ctrl, 'primeiroEquiparGratis');
/** j controla uma permanente com a estática deste modo (sem filtro: Forge Anew) */
M.estSeu = (e, j, modo) => e.campo.some(id => { const F = e.objs[id]; return F.ctrl === j && M.dadoDe(e, F).est?.some((s: Estatica) => s.modo === modo); });

// ---- reduzCusto (CR 601.2f): depois dos aumentos (imposto), tira genérico; custo.p tira símbolos coloridos (Morophon).
// Fontes: as estáticas do campo (afeta filtro: a mágica que você conjura, ou o permanente dono da habilidade) e a da
// própria carta (afeta 'este', de 'mao' = só da mão: Ghalta, Otawara). O filtro com zona 'pilha' fala da mágica que
// está sendo conjurada (ainda na mão quando o custo é calculado). A redução de genérico que sobra abate do X (redX).
const RED_OK = new Set(['modo', 'afeta', 'de', 'qtd', 'custo', 'deHabil', 'se', 'minimo', 'soEquipar', 'seAlvo', 'acao', 'primeiraNoTurno', 'soHab','semMana', 'ouUm']);
M.estReduzOk = (s: Estatica) => !!s && s.modo === 'reduzCusto' && Object.keys(s).every(k => RED_OK.has(k) || k.startsWith('_'))
  && (!s.seAlvo || M.estReduzAlvoOk(s)) && (s.afeta === 'este' || (!!s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta)))
  && (s.de === undefined || ['mao', 'cemiterio', 'exilio'].includes(s.de))   // de: só conjurada de lá (Visions of Glory; Doc Aurlock)
  && (s.custo === undefined ? s.qtd !== undefined && M.qtdEstOk(s.qtd)
    : (s.qtd === undefined || M.qtdEstOk(s.qtd)) && Object.keys(s.custo).every(k => k === 'p') && Array.isArray(s.custo.p))
  && (s.ouUm === undefined || (s.ouUm === true && !!s.custo))   // custo com qtd: "{U} less for each …"; ouUm: "(or {1})" (Eluge)
  && (!s.se || M.seOk(s.se)) && (s.soEquipar === undefined || (s.soEquipar === true && s.deHabil === true)) && M.soHabOk(s)
  && (!s.acao || (['tramar', 'destrancar'].includes(s.acao) && !s.deHabil && !s.custo))   // acao: mana-reducao.ts (M.custoAcao)
  && (s.primeiraNoTurno === undefined || (s.primeiraNoTurno === true && s.deHabil === true && typeof s.afeta === 'object'));
function reducoes(e: Estado, j: number, o: Obj, deHabil: boolean, hab?: Ativada) {
  const r: Reducoes = { g: 0, p: [], lim: [] };   // lim: reduções de genérico com mínimo, cada uma com o seu
  const fontes = M.indiceCampo(e).est.map((id: number) => e.objs[id]);
  if (o.zona !== 'campo' && M.dadoDe(e, o).est) fontes.push(o);
  for (const J of e.jogs) for (const id of J.zonas.comando || []) {   // eminência (Ur-Dragon): "as long as … in the command zone or on the battlefield"
    const C = e.objs[id]; if (C && C.id !== o.id && (M.dadoDe(e, C).est || []).some((s: Estatica) => s.modo === 'reduzCusto' && s.se && (s.se.esteEm || []).includes('comando'))) fontes.push(C);
  }
  if (!deHabil) for (const k of M.dadoDe(e, o).kw || []) if (k.k === 'afinidade' && k.f)   // CR 702.41: {1} a menos por permanente seu que bate em f
    r.g += M.objetosQue(e, { ...k.f, ctrl: 'voce', zona: 'campo' }, { voce: j, este: o.id }).length;
  for (const F of fontes) for (const s of M.dadoDe(e, F).est || []) {
    if (s.modo !== 'reduzCusto' || s.seAlvo || s.acao || !!s.deHabil !== deHabil || !M.estReduzOk(s) || !M.ehHabDe(s, hab)) continue;
    const ctx = { voce: F.ctrl, este: F.id };
    if (s.afeta === 'este') { if (F.id !== o.id || (s.de && o.zona !== s.de)) continue; }
    else {
      if (F.zona !== 'campo' && !(s.se && (s.se.esteEm || []).includes(F.zona))) continue;   // a estática com filtro só vale do campo (ou de onde o esteEm diz)
      const { zona, ctrl, ...f } = s.afeta;
      if (ctrl && ctrl !== 'qualquer' && (ctrl === 'voce') !== (j === F.ctrl)) continue;
      if (deHabil ? zona && zona !== 'qualquer' && o.zona !== zona : (zona && zona !== 'pilha') || (s.de && o.zona !== s.de)) continue;   // de: conjurada de lá
      if (!M.bate(e, o, f, ctx) || (s.primeiraNoTurno && M.jaAtivou(e, j, f, ctx))) continue;
    }
    if (s.se) { let ok = false; try { ok = M.condicao(e, s.se, ctx); } catch (_) { ok = false; } if (!ok) continue; }
    if (s.custo) {   // com qtd: o símbolo uma vez por unidade; ouUm: o que não achar a cor tira {1} (Eluge: "{U} (or {1}) less … for each")
      const n = s.qtd === undefined ? 1 : Math.max(0, M.qtdEst(e, s.qtd, ctx));
      for (let i = 0; i < n; i++) (s.ouUm ? (r.pu || (r.pu = [])) : r.p).push(...s.custo.p);
    }
    else if (s.minimo) r.lim.push({ g: Math.max(0, M.qtdEst(e, s.qtd, ctx)), min: s.minimo });   // "can't reduce the mana in that cost to less than one mana" (Forensic Gadgeteer)
    else r.g += Math.max(0, M.qtdEst(e, s.qtd, ctx));
  }
  if (!deHabil) M.reducoesTemp(e, j, o, r);   // com prazo (efeitoTemporario): mana-reducao.ts
  return r;
}
function reduz(c: Custo, r: Reducoes) {
  // 601.2f: o X já entra no total antes das reduções — o que sobra da redução de genérico abate do X (c.redX, lido no
  // plano quando o X é escolhido). Com mínimo (Forensic Gadgeteer) não abate do X.
  // O mínimo é de cada efeito, não do total (601.2f: quem paga aplica as reduções na ordem que quiser): as com mínimo vêm
  // primeiro, com o custo ainda cheio (cada uma só baixa até o seu mínimo); as sem mínimo depois, até zero.
  for (const l of r.lim) if (l.g && c.g) c.g = Math.max(Math.min(c.g, l.min - (c.p || []).length), c.g - l.g);
  if (r.g && c.x && r.g > (c.g || 0)) c.redX = (c.redX || 0) + r.g - (c.g || 0);
  if (r.g && c.g) c.g = Math.max(0, c.g - r.g);
  if (r.p.length && c.p && c.p.length) { const p = c.p.slice(); for (const x of r.p) { const i = p.indexOf(x); if (i >= 0) p.splice(i, 1); } c.p = p; }
  for (const x of r.pu || []) { const i = (c.p || []).indexOf(x); if (i >= 0) { c.p = c.p.slice(); c.p.splice(i, 1); } else if (c.g) c.g--; }   // "{U} (or {1})"
  return c;
}
