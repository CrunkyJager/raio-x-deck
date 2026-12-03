// src/motor/pilha/pagar.ts — parte de pilha.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type AlvoEscolhido as Esc, type Ativada, type Custo, type Estado, type Estatica, type Filtro, type Mana, type Obj,
  type PlanoPago, type Responder } from '../nucleo'; export { pagarAMao, semMana } from './pagar-mao';
import { type Id, candDesc, candDesv, candDev, candExi, candRev, candSac, candVir, custoFisicoOk, plano, sacE, vidaCusto } from './custos';
type EscFisica = ReturnType<typeof escolherCustoFisico>; type Esc0 = Pick<EscFisica, 'sac' | 'desc' | 'dev'> & Partial<EscFisica>;   // o custo pago
const opcoesAd = (c: Custo) => { const { ou, ...resto } = c; return ou ? ou.map((a: Custo) => ({ ...resto, ...a })) : [c]; };
// "pague X de vida" como custo adicional (Toxic Deluge, CR 601.2b/119.4): o X é anunciado na conjuração (vidaX)
const vidaX = (c: Custo) => !!c && c.vida === 'X' && !c.ou;
// vida do custo: número, ou contagem lida ao pagar ("pay life equal to the number of colors in your commanders' color identity", War Room)
M.custoAdSuportado = (c: Custo) => vidaX(c) ? M.custoSuportado({ ...c, vida: 1 }) : opcoesAd(c).some(M.custoSuportado);
export function altsAd(e: Estado, j: number, o: Obj, c: Custo) {
  if (vidaX(c)) return M.vidaFixa(e, j) ? [{ ...c, vida: 0 }] : [c];   // 119.8: vida fixa só paga X = 0
  return opcoesAd(c).filter((a: Custo) => M.custoSuportado(a) && custoFisicoOk(e, j, null, a, { daMao: o.id }));
}
export function escolherAd(e: Estado, j: number, o: Obj, c: Custo, ask: Responder, custo?: Custo, x = 0) {
  let alts = altsAd(e, j, o, c);
  if (custo && alts.length > 1) { const pag = alts.filter((a: Custo) => !a.mana || !!plano(e, j, M.somaCusto(custo, a.mana), x, null, o)); if (pag.length) alts = pag; }   // a do "ou pague {1}" que não fecha sai
  const r = alts.length <= 1 ? alts[0] || c : ask(j, 'custoOu', alts.map((v: Custo) => ({ a: 'custoOu', v })), { id: o.id }).v;
  return M.sacrificarXAd(e, j, o, r, ask);   // "you may sacrifice one or more creatures" (Plumb the Forbidden): sacrificarX.ts
}
// porPoder: o efeito conta o poder das viradas (estação): a de mais poder
export function escolherCustoFisico(e: Estado, j: number, c: Custo, fonte: Id, daMao: Id, ask: Responder, porPoder = false) {
  const r: Record<'sac' | 'desc' | 'dev' | 'vir' | 'desv' | 'rev' | 'exi', number[]> = { sac: [], desc: [], dev: [], vir: [], desv: [], rev: [], exi: [] };
  if (c.exilarDe) {
    for (let i = 0; i < (c.exilarDe.qtd || 1); i++) {
      const ops = candExi(e, j, c, daMao || fonte).filter(o => !r.exi.includes(o.id)).map(o => ({ a: 'exilar', id: o.id }));
      r.exi.push(ask(j, 'custo', ops, { o: 'exilar' }).id);
    }
  }
  if (c.revelar) {
    for (let i = 0; i < (c.revelar.qtd || 1); i++) {
      const ops = candRev(e, j, c, daMao).filter(o => !r.rev.includes(o.id)).map(o => ({ a: 'revelar', id: o.id }));
      r.rev.push(ask(j, 'custo', ops, { o: 'revelar' }).id);
    }
  }
  if (c.virarOutros && c.virarOutros.poder !== undefined) {        // "vire criaturas com poder total N ou mais" (tripular, 702.122a)
    let soma = 0;
    while (soma < c.virarOutros.poder) {
      const ops = candVir(e, j, c, fonte).filter(o => !r.vir.includes(o.id) && M.poder(e, o) > 0).map(o => ({ a: 'virar', id: o.id }));
      if (!ops.length) break;
      const id = ask(j, 'custo', ops, { o: 'virar', tripular: true }).id; r.vir.push(id); soma += M.poder(e, e.objs[id]);
    }
  } else if (c.virarOutros) {
    for (let i = 0; i < (c.virarOutros.qtd || 1); i++) {
      const ops = candVir(e, j, c, fonte).filter(o => !r.vir.includes(o.id)).map(o => ({ a: 'virar', id: o.id }));
      r.vir.push(ask(j, 'custo', ops, { o: 'virar', ...(porPoder ? { porPoder: true } : {}) }).id);
    }
  }
  if (c.desvirarOutros) for (let i = 0; i < (c.desvirarOutros.qtd || 1); i++) {
    const ops = candDesv(e, j, c, fonte).filter(o => !r.desv.includes(o.id)).map(o => ({ a: 'desvirar', id: o.id }));
    r.desv.push(ask(j, 'custo', ops, { o: 'desvirar' }).id);
  }
  if (c.sacrificar && c.sacrificar.e) {
    c.sacrificar.e.forEach((f: Filtro, k: number) => {   // um de cada filtro, sem travar os seguintes
      const ops = candSac(e, j, c, fonte, f).filter(o => !r.sac.includes(o.id) && sacE(e, j, { sacrificar: { e: c.sacrificar.e.slice(k + 1) } }, fonte, [...r.sac, o.id])).map(o => ({ a: 'sacrificar', id: o.id }));
      r.sac.push(ask(j, 'custo', ops, { o: 'sacrificar' }).id);
    });
  } else if (c.sacrificar && c.sacrificar !== 'este') {
    for (let i = 0; i < (c.sacrificar.qtd || 1); i++) {
      const ops = candSac(e, j, c, fonte).filter(o => !r.sac.includes(o.id)).map(o => ({ a: 'sacrificar', id: o.id }));
      r.sac.push(ask(j, 'custo', ops, { o: 'sacrificar' }).id);
    }
    const t = c.sacrificar.tambem;
    if (t) for (let i = 0; i < (t.qtd || 1); i++) {
      const ops = candSac(e, j, { sacrificar: t }, fonte).filter(o => !r.sac.includes(o.id)).map(o => ({ a: 'sacrificar', id: o.id }));
      r.sac.push(ask(j, 'custo', ops, { o: 'sacrificar' }).id);
    }
  }
  if (c.devolver && c.devolver !== 'este') {
    for (let i = 0; i < (c.devolver.qtd || 1); i++) {
      const ops = candDev(e, j, c, fonte).filter(o => !r.dev.includes(o.id) && !r.sac.includes(o.id)).map(o => ({ a: 'devolver', id: o.id }));
      r.dev.push(ask(j, 'custo', ops, { o: 'devolver' }).id);
    }
  }
  if (c.descartar) {
    for (let i = 0; i < c.descartar; i++) {
      const ops = candDesc(e, j, daMao, c.descartarF).filter(id => !r.desc.includes(id)).map(id => ({ a: 'descartar', id }));
      r.desc.push(ask(j, 'custo', ops, { o: 'descartar' }).id);
    }
  }
  return r;
}
export function pagarFisico(e: Estado, j: number, o: Obj, c: Custo, esc: Esc0) {
  const J = e.jogs[j]; if (c.virar) M.virarObj(e, o);
  if (c.exercer && o) o.naoDesv = o.ts;                             // exercer (CR 701.43a): não desvira no seu próximo passo de desvirar
  if (c.desvirar) M.desvirarObj(e, o);
  for (const id of esc.vir || []) M.virarObj(e, e.objs[id]);          // virarOutros
  for (const id of esc.desv || []) M.desvirarObj(e, e.objs[id]);     // desvirarOutros (Halo Fountain)
  for (const id of esc.exi || []) { const x = M.mover(e, id, 'exilio');   // exilarDe (CR 406)
    // a mágica lembra o que exilou no custo (607.2a: "return the exiled card", Champions of the Perfect); o M.mover passa para a permanente
    if (x && o && o.zona === 'pilha' && !o.hab) { x.exPor = { id: o.id, ts: o.ts }; (o.exCusto || (o.exCusto = [])).push({ id: x.id, ts: x.ts }); }
  }
  if ((esc.rev || []).length) M.log(e, J.nome, 'revela', esc.rev!.map(id => e.objs[id].n).join(', '));   // CR 701.20: só mostra
  if (c.vida) M.perderVida(e, j, vidaCusto(e, j, o, c), { pago: true });
  if (c.tirarMarcador) o.marc[c.tirarMarcador.tipo] -= (c.tirarMarcador.qtd || 1);   // porta-ok: custo: tirar marcador
  if (c.energia) M.marcadorJogador(e, j, 'energy', c.energia, true);   // 107.14 (122.1: tirar não é 'pôr')
  if (c.porMarcador) M.porMarcadores(e, o, c.porMarcador.tipo, c.porMarcador.qtd || 1);   // 122.6: com as substituições de marcador
  for (const id of esc.sac) M.mover(e, id, 'cemiterio', { sac: true });            // CR 701.21
  if (esc.desc.length) M.descartar(e, j, esc.desc);
  if (esc.desc.length) o.descCusto = esc.desc.map(id => ({ id, ts: e.objs[id].ts })); else delete o.descCusto;   // em 'descartadaCusto' (Grab the Prize)
  if (c.sacrificar === 'este' || (c.sacrificar && c.sacrificar.comEste && o.zona === 'campo')) M.mover(e, o.id, 'cemiterio', { sac: true });   // comEste: "sacrifice this and N …" (Glass-Cast Heart)
  if (c.exilarEste) M.mover(e, o.id, 'exilio');
  if (c.fundoEste) M.mover(e, o.id, 'grimorio', { topo: false });   // "put this on the bottom of its owner's library" como custo (Timestream Navigator)
  if (c.descartarEste) M.descartar(e, j, [o.id]);                  // CR 701.9 (Otawara, Trumpeting Carnosaur)
  for (const id of esc.dev || []) M.mover(e, id, 'mao');            // à mão do dono (Master Transmuter, Mina and Denn)
  if (c.devolver === 'este') M.mover(e, o.id, 'mao');              // Shigeki
}
export function pagarMana(e: Estado, j: number, pl: PlanoPago, custo: Custo, x: number, para?: Obj | null, mag = false) {
  if (pl.improv) { for (const id of pl.improv) M.virarObj(e, e.objs[id]); custo = pl.custo!; }   // improvisar (702.126a) e convocar (702.51a)
  if (para && M.temKw(e, para, 'convocar')) para.convocou = (pl.improv || []).map(id => ({ id, ts: e.objs[id].ts }));   // "each creature that convoked this spell" (Lethal Scheme, 702.51c)
  if (pl.delve) { for (const id of pl.delve) M.mover(e, id, 'exilio'); custo = pl.custo!; }       // delve (702.66a)
  for (const p of pl.passos) M.ativarMana(e, j, p.id, p.k, p.escolha, p.para); const C0 = { ...e.jogs[j].reserva };
  const R0 = M.reservaCom(e, j, para), pg = M.pagarDaReserva(R0, custo, { x, vidaDisp: pl.vida });   // mana restrita (106.6) que bate a mágica
  if (para && pg) { const soma = (r: Mana) => Object.values<number>(r || {}).reduce((a, b) => a + (+b || 0), 0); para.manaGasta = soma(R0) - soma(pg.resto); }   // "the amount of mana spent to cast that spell" (Liberator, 601.2h)
  M.acertarRestrita(e, j, para, pg.resto); M.perderVida(e, j, pg.vida, { pago: true });
  if (e.jogs[j].marcada) M.gastaMarcada(e, j, para && para.zona === 'pilha' && !para.hab ? para : null, C0, e.jogs[j].reserva);
  const sm = (custo.g || 0) + Math.max(0, (custo.x || 0) * x - (custo.redX || 0)) + (custo.p || []).length - Math.floor((pg.vida || 0) / 2);   // manas gastas (phyrexiano pago em vida não conta)
  return Math.max(0, sm);
}
// expend N: "as you spend your Nth total mana to cast spells during a turn" — um evento por limite cruzado
export function gastar(e: Estado, j: number, n: number) {
  if (!n) return;
  const J = e.jogs[j], antes = J.gastoT && J.gastoT.t === e.turno.n ? J.gastoT.n : 0;
  J.gastoT = { t: e.turno.n, n: antes + n };
  for (let k = antes + 1; k <= antes + n; k++) M.evento(e, { ev: 'gasta', j, n: k });
}

// CR 601.2f: "custa {N} (ou N de vida) a mais" para o oponente que mira (Kopala, Warden of Waves; Terror of the Peaks).
// Cada estática soma uma vez por mágica/habilidade, mesmo mirando várias que ela cobre. deHabil: só habilidade ativada.
M.estAumentaOk = (s: Estatica) => !!s && s.modo === 'aumentaCusto' && s.aoMirar === true && s.quem === 'oponente' && Object.keys(s).every(k => ['modo', 'afeta', 'aoMirar', 'quem', 'qtd', 'deHabil', 'pagar'].includes(k))
  && (s.afeta === 'este' || (!!s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta)))
  && (s.pagar === undefined ? Number.isInteger(s.qtd) && s.qtd > 0 : s.qtd === undefined && Object.keys(s.pagar).length === 1 && Number.isInteger(s.pagar.vida));
export const impostoAlvo = (e: Estado, j: number, alvos: Esc[][], deHabil: boolean) => {
  const r = { g: 0, vida: 0 }, os = (alvos || []).flat().filter((a: Esc) => a && a.o !== undefined).map((a: Esc) => e.objs[a.o!]).filter(Boolean);
  if (!os.length) return r;
  for (const id of M.indiceCampo(e).est) {
    const F = e.objs[id]; if (!F || F.ctrl === j) continue;
    for (const s of M.dadoDe(e, F).est || []) {
      if (s.modo !== 'aumentaCusto' || !M.estAumentaOk(s) || !!s.deHabil !== !!deHabil) continue;
      if (!os.some(o => s.afeta === 'este' ? o.id === F.id : M.bate(e, o, s.afeta, { voce: F.ctrl, este: F.id }))) continue;
      r.g += s.qtd || 0; r.vida += (s.pagar && s.pagar.vida) || 0;   // porta-ok: soma local do custo
    }
  }
  return r;
};
M.impostoAlvo = impostoAlvo;
// "the first activated ability you activate during your turn that targets [f] costs {N} less" (Professor Hojo, 601.2f via 602.2b):
// reduzCusto deHabil aoMirar; primeiraNoSeuTurno = só a 1ª habilidade do turno que mira um afetado (J.habMiraT guarda o turno)
M.estReduzMiraOk = (s: Estatica) => !!s && s.modo === 'reduzCusto' && s.aoMirar === true && s.deHabil === true && Number.isInteger(s.qtd) && s.qtd > 0
  && Object.keys(s).every(k => ['modo', 'afeta', 'aoMirar', 'deHabil', 'qtd', 'primeiraNoSeuTurno', 'soEquipar'].includes(k)) && (s.soEquipar === undefined || s.soEquipar === true) && !!s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta);
export const reducaoAlvo = (e: Estado, j: number, alvos: Esc[][], hab?: Ativada) => {   // hab: a ativada (soEquipar: só as de equipar, 702.6a, Strong Back)
  const os = (alvos || []).flat().filter((a: Esc) => a && a.o !== undefined).map((a: Esc) => e.objs[a.o!]).filter(Boolean), J = e.jogs[j];
  let g = 0, primeira = false;
  if (!os.length) return { g: 0, marca: false };
  for (const id of M.indiceCampo(e).est) {
    const F = e.objs[id]; if (!F || F.ctrl !== j) continue;
    for (const s of M.dadoDe(e, F).est || []) {
      if (!M.estReduzMiraOk(s) || (s.soEquipar && !(hab && hab._equipar)) || !os.some(o => M.bate(e, o, s.afeta, { voce: F.ctrl, este: F.id }))) continue;
      if (s.primeiraNoSeuTurno) { primeira = true; if (e.turno.ativo !== j || J.habMiraT === e.turno.n) continue; }
      g += s.qtd;
    }
  }
  return { g, marca: primeira && e.turno.ativo === j };
};

M.reducaoAlvo = reducaoAlvo;
// T49 p4: leitura com o estado parado (só olha: opções/plano de mana do conjurar) num lote próprio, com memo das fontes de mana
export const parado = <T>(fn: () => T): T => { if (M.memo) return M.loteSo(fn); M.memo = {}; try { return M.loteSo(fn); } finally { M.memo = null; } };
