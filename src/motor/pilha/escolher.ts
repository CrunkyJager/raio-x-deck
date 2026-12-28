// src/motor/pilha/escolher.ts — parte de pilha.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Alvo, type AlvoEscolhido, type Ctx, type Dado, type Efeito, type Estado, type Obj, type Perguntar, type Responder } from '../nucleo';
import { alvosUsados, alvosUsadosDe } from './alvos'; import { alvoAtivo, chuteDe } from './opcoes'; import { totalDividir, dividir } from './dividir';

// ---------- conjurar (CR 601.2) ----------
// Ordem da CR: anunciar, modos, X, alvos, custos. Aqui as escolhas vêm antes e a carta só vai à pilha quando tudo fecha.
// cabe(n, alvos): o custo fecha com n alvos (impostoPorAlvo, 601.2f) e estes fora do delve (Afterlife from the Loam).
// o alvo-jogador i é o primeiro de jogador e o efeito que o usa é bom para quem ganha (Éomer: "target player becomes the monarch")
// quanto dano o efeito põe no alvo i (op dano em {alvo:i}, quantidade lida agora: o X já foi escolhido) — o agente usa
// para ver se a criatura morre; sem dano conhecido, nada
const danoNoAlvo = (e: Estado, fx: Efeito[], i: number, ctx: Ctx) => {
  const f = (fx || []).find((f: Efeito) => f && f.op === 'dano' && f.em && f.em.alvo === i && !f.dividir); if (!f) return {};
  let n; try { n = M.qtd(e, f.qtd, ctx); } catch (_) { return {}; }
  return Number.isInteger(n) && n > 0 ? { dano: n } : {};
};
const paraSi = (fx: Efeito[], alvos: Alvo[], i: number) => (alvos || []).findIndex((a: Alvo) => a && (a.f === 'jogador' || a.f === 'qualquerAlvo')) === i && (fx || []).some((f: Efeito) => f && (f.op === 'virarMonarca' || f.op === 'turnoExtra') && f.quem === 'alvoJogador');   // turno extra (Time Warp): para si
// o efeito traz o alvo i de volta (cemitério/exílio → campo ou mão: Marshal's Anthem, reanimar, Raise Dead)? 'voce' = sob o
// controle de quem conjura (sobControle voce), 'dono' = volta para o dono (campo ou mão dele). O agente então mira a carta que volta
// para ele em vez da do oponente (agentes.ts, caso 'alvo').
const trazDeVolta = (fx: Efeito[], alvos: Alvo[], i: number) => {
  const a = (alvos || [])[i], z = a && a.f && typeof a.f === 'object' ? a.f.zona : null;
  if (z !== 'cemiterio' && z !== 'exilio') return null;
  let r: any = null;
  const anda = (v: any): void => { if (r || !v || typeof v !== 'object') return; if (Array.isArray(v)) return v.forEach(anda);
    if (v.op === 'mover' && v.em && v.em.alvo === i && (v.para === 'campo' || v.para === 'mao')) { r = v.para === 'campo' && v.sobControle === 'voce' ? 'voce' : 'dono'; return; }
    Object.values(v).forEach(anda); };
  anda(fx);
  return r;
};
// de que jogador é o alvo: o próprio jogador; permanente = quem controla; carta fora do campo = o dono (Afterlife from the Loam)
const jogDoAlvo = (e: Estado, x: AlvoEscolhido) => x.jog !== undefined ? x.jog : e.objs[x.o!].zona === 'campo' ? e.objs[x.o!].ctrl : e.objs[x.o!].dono;
// mínimo de alvos: 'X' = exatamente X (o X já foi escolhido, 601.2b antes de 601.2c); sem X (viabilidade), 0
export const minAlvo = (a: Alvo, ctx?: Ctx) => a.min === 'X' ? (ctx && ctx.x) || 0 : a.min === 'max' ? (typeof a.max === 'number' ? a.max : 1) : a.min ?? 1;
export const tetoXAlvos = M.tetoXAlvos = (e: Estado, d: Dado, ctx: Ctx, mx: number, usados?: number[]) =>   // X ≤ alvos de "exatamente X" (min 'X')
  (d.alvos || []).reduce((m: number, a: Alvo, i: number) => a && a.min === 'X' && (!usados || usados.includes(i))   // usados: dos modos escolhidos (601.2b)
    ? Math.min(m, M.alvosPossiveis(e, a, ctx).length) : m, M.tetoXCarta(e, d, ctx, mx));   // um modo não prende o outro (Heliod's Intervention)
// X do "Sacrifice X …" com alvo de poder até X: não passa do maior poder entre os alvos possíveis (não sacrifica à toa)
export const xPorSac = (e: Estado, d: Dado, ctx: Ctx, mx: number) => {
  const a = (d.alvos || [])[0], pm = a && a.f && a.f.poder && a.f.poder.max === 'X' ? a.f.poder : null;
  if (!pm) return mx;
  const os = M.alvosPossiveis(e, a, { ...ctx, x: mx }).filter((t: AlvoEscolhido) => t.o !== undefined).map((t: AlvoEscolhido) => M.poder(e, e.objs[t.o!]));
  return os.length ? Math.min(mx, Math.max(0, ...os)) : -1;
};
export function escolherAlvos(e: Estado, j: number, d: Dado, fx: Efeito[], ctx: Ctx, ask: Responder, cabe?: (n: number, alvos?: any[]) => boolean, opc?: any) {
  const esc: AlvoEscolhido[][] = [];
  let total = 0;
  for (const i of alvosUsadosDe(d, fx)) {
    if (!alvoAtivo(d.alvos[i], opc)) { esc[i] = []; continue; }     // alvo de outra opção (chute/presente)
    const a = d.alvos[i], max = a.max === 'qualquer' ? Infinity : a.max && typeof a.max === 'object' ? Math.max(0, M.qtdDe(e, a.max, opc ? { ...ctx, opc } : ctx)) : a.max ?? (a.min === 'X' ? minAlvo(a, ctx) : a.porJogador || a.porOponente ? Infinity : 1), min = a.min === 'max' ? max : minAlvo(a, ctx), lista: AlvoEscolhido[] = [];   // qtdDe: o X e os chutes já anunciados; min 'max' = exatamente esse (601.2c: Comet Storm)
    while (lista.length < (a.dividir === true ? Math.max(min, Math.min(max, totalDividir(e, fx, i, ctx))) : max)) {   // 601.2d: ao menos 1 para cada alvo
      let ops: AlvoEscolhido[] = M.alvosPossiveis(e, a, ctx).filter((x: AlvoEscolhido) => !lista.some(y => mesmo(x, y)) && ![a.diferenteDe ?? []].flat().some((n: number) => (esc[n] || []).some(y => mesmo(x, y)))
        && !(a.ctrlDiferentes && x.o !== undefined && lista.some(y => y.o !== undefined && e.objs[y.o] && e.objs[y.o].ctrl === e.objs[x.o!].ctrl))).map((x: AlvoEscolhido) => ({ a: 'alvo', ...x }));   // CR 115.3; diferenteDe: "another target" (Markov Retribution)
      if (a.porJogador || a.porOponente) ops = ops.filter(x => { const jx = jogDoAlvo(e, x); return (!a.porOponente || jx !== ctx.voce) && !lista.some(y => jogDoAlvo(e, y) === jx); }); if (a.mesmoJogador && lista.length) ops = ops.filter(x => jogDoAlvo(e, x) === jogDoAlvo(e, lista[0])); const dj = a.doJogadorDe !== undefined && (esc[a.doJogadorDe] || [])[0]; if (dj) ops = ops.filter(x => jogDoAlvo(e, x) === jogDoAlvo(e, dj));   // "for each player/opponent, up to one target … that player controls/owns" (até 1 de cada); mesmoJogador: "from a single graveyard" (Hearse)
      if (a.vmDiferentes) ops = ops.filter(x => x.o === undefined || !lista.some(y => y.o !== undefined && M.dadoDe(e, e.objs[y.o]).vm === M.dadoDe(e, e.objs[x.o!]).vm)); if (a.vmTotal !== undefined) { const lim = M.qtd(e, a.vmTotal, ctx) ?? 0, ja = lista.reduce((t, y) => t + (y.o !== undefined ? M.dadoDe(e, e.objs[y.o]).vm || 0 : 0), 0); ops = ops.filter(x => x.o === undefined || ja + (M.dadoDe(e, e.objs[x.o]).vm || 0) <= lim); } if (a.dividemTipo) ops = ops.filter(x => M.dividemTipo(e, x, lista, ops));   // "total mana value N or less" (601.2c); dividemTipo: Secret Tunnel
      if (lista.length >= min && cabe) ops = ops.filter(x => cabe(total + 1, [...esc.flat().filter(Boolean), ...lista, x]));   // não dá para pagar
      if (lista.length >= min) ops.unshift({ a: 'pronto' });
      if (!ops.length || (ops.length === 1 && ops[0].a === 'pronto' && max === Infinity)) break;
      const r = ask(a.escolheOponente ? (M.vivos(e) as number[]).find(x => x > j) ?? (M.vivos(e) as number[]).find(x => x !== j) ?? j : j, 'alvo', ops, { i, de: ctx.este, ...(paraSi(fx, d.alvos, i) ? { paraSi: true } : {}), ...danoNoAlvo(e, fx, i, ctx), ...(M.dobraAlvo(fx, i) ? { dobra: true } : {}), ...(trazDeVolta(fx, d.alvos, i) ? { traz: trazDeVolta(fx, d.alvos, i) } : {}) });   // escolheOponente: "of an opponent's choice" (Karplusan Minotaur), o próximo oponente vivo escolhe
      if (r.a === 'pronto') break;
      lista.push(r.jog !== undefined ? { jog: r.jog } : { o: r.o, ts: r.ts }); total++;
    }
    esc[i] = lista;
    if (a.dividir === true && lista.length) dividir(e, j, fx, i, lista, ctx, ask);
  }
  return esc;
}
M.escolherAlvos = escolherAlvos;
// "torna-se alvo" (CR 115.1, 603.2): um evento por objeto escolhido, quando a mágica/habilidade fica na pilha
M.eventosAlvo = (e: Estado, alvos: AlvoEscolhido[][], por: number, crime = false) => {   // crime: só ao conjurar/ativar/pôr gatilho (700.13)
  const vistos = new Set<any>();
  for (const l of alvos || []) for (const a of l || []) if (a.o !== undefined && !vistos.has(a.o)) { vistos.add(a.o); M.evento(e, { ev: 'alvoDe', id: a.o, por, j: e.objs[por]?.ctrl }); }
  if (crime) M.crimeGat(e, alvos, por); }; M.alvosUsados = (fx: Efeito[]) => alvosUsados(fx);
const mesmo = (x: AlvoEscolhido, y: AlvoEscolhido) => (x.jog !== undefined ? x.jog === y.jog : x.o === y.o);

// fx efetivo: modal no topo → só os modos escolhidos, em ordem (CR 700.2)
export const GAT_DOBRA = { ev: 'fase', passo: 'final', fx: [{ op: 'exilar', em: 'anterior' }, { op: 'jogar', em: 'anterior', dura: 'sempre' }] };   // warp: no próximo final, exila; depois pode conjurar do exílio
export const GAT_REBOTE = { ev: 'fase', passo: 'manutencao', deQuem: 'voce', proximoTurno: true, fx: [{ op: 'jogar', em: 'anterior', gratis: true, talvez: true }] };   // 702.88a
export const fxEfetivo = (d: Dado, fx: Efeito[], modos?: number[] | null) => modos && fx.length === 1 && fx[0].op === 'modal'
  ? modos.flatMap((m: number) => fx[0].modos[m]) : fx;
M.fxEfetivo = fxEfetivo;

// custo físico com escolha (sacrificar X, descartar)
// custo adicional com "ou" (Demand Answers): cada opção junta o resto do objeto; só as suportadas e pagáveis agora

// 608.2b entre alvos: doJogadorDe (o jogador do alvo N mudou → este fica ilegal) e juntoDe ("if both targets are still
// legal": um ilegal derruba o outro). Marca em ilegal e devolve quantos legais caíram agora (Goblin Welder)
M.ilegaisEntreAlvos = (e: Estado, defs: any[], alvos: AlvoEscolhido[][], ilegal: Record<string, boolean>) => {
  let caiu = 0; const marca = (i: number) => (alvos[i] || []).forEach((_x, k) => { if (!ilegal[i + ':' + k]) { ilegal[i + ':' + k] = true; caiu++; } });
  defs.forEach((a, i) => {
    if (!a || a.doJogadorDe === undefined) return; const r = (alvos[a.doJogadorDe] || [])[0];
    (alvos[i] || []).forEach((x, k) => { if (!ilegal[i + ':' + k] && (!r || ilegal[a.doJogadorDe + ':0'] || !vivo(e, r) || !vivo(e, x) || jogDoAlvo(e, x) !== jogDoAlvo(e, r))) { ilegal[i + ':' + k] = true; caiu++; } });
  });
  defs.forEach((a, i) => {
    if (!a || a.juntoDe === undefined) return; const n = a.juntoDe, ruim = (j: number) => (alvos[j] || []).some((_x, k) => ilegal[j + ':' + k]);
    if (ruim(i) || ruim(n)) { marca(i); marca(n); }
  });
  return caiu;
};
const vivo = (e: Estado, x: AlvoEscolhido) => x.jog !== undefined || (!!e.objs[x.o!] && e.objs[x.o!].ts === x.ts);
