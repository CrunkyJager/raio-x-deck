// src/motor/fx/amenosque.ts — "a menos que [quem] pague" (CR 118.12) e "você pode pagar; se pagar" (pagando).
// Saiu de efeitos.ts (teto de tamanho). efeitos.ts reexporta pagouParaImpedir e desviradas.
import { M, type Ctx, type Efeito, type Estado, type Filtro, type Perguntar, type ZonaJog } from '../nucleo';
import { H, jogsDe, qtdDe, escolherN, qtdOk } from '../efeitos';

/** custo do aMenosQue fora de mana/vida: dano N ("unless [quem] has this deal N damage to them": Dwarven Scorcher);
 *  energia N ("unless you pay {E}{E}": Rush of Inspiration) ou contada ("{E} equal to its mana value": Volatile Stormdrake) */
export const custoAmqOk = (c: any) => c.dano ? Number.isInteger(c.dano) && c.dano > 0
  : (Number.isInteger(c.energia) && c.energia > 0) || (!!c.energia && typeof c.energia === 'object' && qtdOk(c.energia));

/** as desviradas de quem paga que batem no filtro (virarOutros: Thousand Moons Smithy) */
export const desviradas = (e: Estado, v: { f?: Filtro }, j: number, ctx: Ctx) =>
  M.objetosQue(e, { ...(v.f || {}), ctrl: 'voce', zona: 'campo' }, { voce: j, este: ctx.este }).filter(o => !o.virada);

/** cada um de quem, na ordem do turno, pode pagar; o 1º que paga impede. X: conta qtd (Esper Sentinel).
 *  custo dano N: "unless that creature's controller has this deal N damage to them" (Dwarven Scorcher): sempre pode;
 *  o dano é desta fonte (proteção, prevenção e vínculo valem: é o op dano de verdade). */
export function pagouParaImpedir(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) {
  const a = f.aMenosQue, c = typeof a.custo.vida === 'object' ? { ...a.custo, vida: qtdDe(e, a.custo.vida, ctx) }
    : typeof a.custo.energia === 'object' ? { ...a.custo, energia: Math.max(0, qtdDe(e, a.custo.energia, ctx)) }   // {E} contada (Volatile Stormdrake)
    : a.custo;   // X de vida (Tymna)
  for (const j of jogsDe(e, { ...f, quem: a.quem }, ctx)) {
    const J = e.jogs[j], ops: any[] = [{ a: 'naoPagar' }], chave = JSON.stringify([f, j, ctx.rep ? [ctx.rep.k, ctx.rep.i] : 0]);
    if (ctx.pagosImp && ctx.pagosImp.includes(chave)) return true;   // já pagou nesta resolução (o processo rodou de novo depois de uma pergunta)
    let mana: any = null, x = 0;
    const vidaOk = (v: number) => J.vida >= v && !M.vidaFixa(e, j);   // CR 119.4, 119.8
    if (c.mana) {
      mana = { ...c.mana }; if (mana.x) x = qtdDe(e, a.qtd, ctx);
      if (M.planoPagar(e, j, mana, { x }) && (!c.vida || vidaOk(c.vida))) ops.push({ a: 'pagar' });
    }
    else if (c.vida) { if (vidaOk(c.vida)) ops.push({ a: 'pagar' }); }
    else if (c.dano) ops.push({ a: 'pagar' });
    else if (c.energia !== undefined) { if (((J.marc || {}).energy || 0) >= c.energia) ops.push({ a: 'pagar' }); }   // 107.14: {E} seu
    else if (c.fx) ops.push({ a: 'pagar' });   // custo que é um efeito (jogar moedas: Karplusan Minotaur): sempre dá para fazer
    else if (c.sacrificar === 'este') { const o = e.objs[ctx.este]; if (o && o.zona === 'campo' && o.ctrl === j) ops.push({ a: 'pagar' }); }
    else if (c.virarOutros) { if (desviradas(e, c.virarOutros, j, ctx).length >= c.virarOutros.qtd) ops.push({ a: 'pagar' }); }
    else if (c.descartar) { if (J.zonas.mao.length >= c.descartar) ops.push({ a: 'pagar' }); }
    else if (c.sacrificar) {
      const fs = { ...(c.sacrificar.f || {}), ctrl: 'voce', zona: 'campo' };
      if (M.temPeloMenos(e, fs, { voce: j, este: ctx.este }, c.sacrificar.qtd || 1)) ops.push({ a: 'pagar' });
    }
    const candEx = () => !c.exilarDe ? [] : M.objetosQue(e, { ...(c.exilarDe.f || {}), zona: c.exilarDe.zona }, { voce: j })
      .filter(o => J.zonas[c.exilarDe.zona as ZonaJog].includes(o.id) && o.id !== ctx.este);
    if (c.exilarDe && candEx().length >= (c.exilarDe.qtd || 1)) ops.push({ a: 'pagar' });
    const fo = e.objs[ctx.item] || e.objs[ctx.este];
    const r = ask!(j, 'aMenosQuePagar', ops, { op: f.op, fonte: fo ? fo.n : '?', de: ctx.voce, custo: c, x });
    if (!r || r.a !== 'pagar') continue;
    if (mana) { M.pagarComVida(e, j, mana, { x }); if (c.vida) M.perderVida(e, j, c.vida, { pago: true }); }
    else if (c.vida) M.perderVida(e, j, c.vida, { pago: true });                                                      // CR 119.4
    else if (c.energia !== undefined) M.marcadorJogador(e, j, 'energy', c.energia, true);
    else if (c.dano) H.dano.fx(e, { op: 'dano', quem: 'cadaAtual', qtd: c.dano }, { ...ctx, cadaAtual: j }, ask);   // CR 120.3a
    else if (c.fx) for (const x of c.fx) H[x.op].fx(e, x, ctx, ask);
    else if (c.sacrificar === 'este') M.mover(e, ctx.este, 'cemiterio', { sac: true });
    else if (c.virarOutros) {                                                                        // CR 701.26a: vira as escolhidas (dispara 'vira')
      const ids = escolherN(ask, j, 'virar', desviradas(e, c.virarOutros, j, ctx).map(o => o.id), c.virarOutros.qtd, { ctx: { op: 'virar' } });
      for (const id of ids) M.virarObj(e, e.objs[id]);
    }
    else if (c.descartar) {                                                                           // CR 701.9: quem descarta escolhe
      const ids = escolherN(ask, j, 'descartar', J.zonas.mao.slice(), c.descartar, { ctx: { op: 'descartar' } });
      M.descartar(e, j, ids, { ask, efeito: true });
    }
    else if (c.exilarDe) {
      const ex: any[] = [];
      for (let i = 0; i < (c.exilarDe.qtd || 1); i++) {
        ex.push(ask!(j, 'custo', candEx().filter(o => !ex.includes(o.id)).map(o => ({ a: 'exilar', id: o.id })), { o: 'exilar' }).id);
      }
      for (const id of ex) M.mover(e, id, 'exilio');
    } else {
      const sac: any[] = [];
      for (let i = 0; i < (c.sacrificar.qtd || 1); i++) {
        const cand = M.objetosQue(e, { ...(c.sacrificar.f || {}), ctrl: 'voce', zona: 'campo' }, { voce: j, este: ctx.este }).filter(o => !sac.includes(o.id));
        sac.push(ask!(j, 'custo', cand.map(o => ({ a: 'sacrificar', id: o.id })), { o: 'sacrificar' }).id);
      }
      for (const id of sac) M.mover(e, id, 'cemiterio', { sac: true });
    }
    M.log(e, J.nome, 'paga para impedir', fo ? fo.n : ''); (ctx.pagosImp ||= []).push(chave); (ask as any)?.etapa?.();   // pagou: etapa nova
    return true;
  }
  return false;
}

/** "you may pay {X}, where X ≤ N. If you do, … X" (Well of Lost Dreams; energia 'X': Aether Refinery; "pay any amount of
 *  mana": Karn, Living Legacy −1). Escolhe o X, paga e deixa ctx.x/ctx.pagou; devolve false se não pagou nada.
 *  O processo refaz o passo a cada resposta (pilha.ts rodarProc): o X pago fica em ctx.xPagos e o passo abre etapa nova,
 *  senão a repetição via o estado já pago (sem mana para X) e o X virava 0 depois de qualquer pergunta seguinte (cavar). */
export function pagarXAte(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar) {
  const chave = JSON.stringify([f, ctx.rep ? [ctx.rep.k, ctx.rep.i] : 0]), memo = ((ctx as any).xPagos ||= {});
  if (memo[chave] !== undefined) { ctx.x = memo[chave]; ctx.pagou = memo[chave] > 0; return ctx.pagou; }
  // juntaForcas (Join forces, 701.?): cada jogador, começando por você e na ordem do turno, pode pagar qualquer X; o X do efeito é o total
  const nJ = e.jogs.length, depois = (j: number) => (j - ctx.voce + nJ) % nJ;
  const quem = f.juntaForcas ? M.vivos(e).sort((a: number, b: number) => depois(a) - depois(b)) : [ctx.voce];
  let total = 0;
  for (const j of quem) {   // cada pagamento fica no memo com etapa própria: a resposta do próximo refaz o passo sem pagar de novo
    const kj = chave + '#' + j;
    if (memo[kj] === undefined) { memo[kj] = pagarXDe(e, f, ctx, ask, j); if (memo[kj] && quem.length > 1) (ask as any)?.etapa?.(); }
    total += memo[kj];
  }
  if (!total) { ctx.pagou = false; return false; }
  ctx.x = total; ctx.pagou = true; memo[chave] = total; (ask as any)?.etapa?.();   // pagou: etapa nova
  return true;
}
function pagarXDe(e: Estado, f: Efeito, ctx: Ctx, ask: Perguntar, j: number) {
  const cap = Math.max(0, qtdDe(e, f.xAte, ctx)), mana = f.pagando.mana, cor = mana && mana.xCor;
  // xCor: "pay any amount of {R}" (Leyline Tyrant): o X é de símbolos dessa cor, não genérico
  const custoDe = (k: number): [any, any] => cor ? [{ p: Array(k).fill(cor) }, {}] : [mana, { x: k }];
  let max = mana ? 0 : Math.min(cap, (e.jogs[j].marc || {}).energy || 0);   // energia 'X': "pay one or more {E}"
  if (mana) for (let k = cap; k > 0; k--) if (M.planoMana(e, j, ...custoDe(k))) { max = k; break; }
  const ops = Array.from({ length: max + 1 }, (_, i) => ({ a: 'escolha', v: max - i }));   // do maior ao 0 (o agente básico pega o primeiro)
  const X = max ? ask!(j, 'escolha', ops, { op: 'pagarX', id: ctx.este }).v : 0;
  if (!X) return 0;
  if (mana) M.pagarComPlano(e, j, ...custoDe(X)); else M.marcadorJogador(e, j, 'energy', X, true);
  if (f.juntaForcas) M.log(e, e.jogs[j].nome, 'junta forças: paga', X);
  return X;
}
/** o "você pode pagar; se pagar" como aMenosQue: paga você; decide 'ativo' = o do turno (Dance of the Dead); quem controlador/dono
 *  sem decide = esse jogador paga ("its controller may pay 1 life. If they do, they draw a card", Gix, Yawgmoth Praetor) */
export const pagandoComo = (f: Efeito): Efeito => { const dele = !f.decide && ['controlador', 'dono'].includes(f.quem);
  const quem = dele ? f.quem : f.decide === 'ativo' ? 'atacante' : 'voce';
  return { op: 'pagando', em: dele ? f.em : undefined, aMenosQue: { quem, custo: f.pagando, ...xPagaQtd(f) } }; };
/** xPaga: o {X} do pagando é uma quantidade contada ("you may pay {X}, where X is the difference", Transmute Artifact); só com
 *  mana {x} e sem xAte — fora disso a chave estranha faz o amqOk recusar a carta */
export const xPagaQtd = (f: Efeito) => f.xPaga === undefined ? {}
  : f.pagando && f.pagando.mana && f.pagando.mana.x && f.xAte === undefined ? { qtd: f.xPaga } : { xPagaSemX: true };
