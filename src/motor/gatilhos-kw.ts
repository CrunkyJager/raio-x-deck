// src/motor/gatilhos-kw.ts — gatilhos de palavra-chave tirados do gatilhos.ts (teto de tamanho, 10/12): resguardo (702.21),
// proeza (702.108), suspender (702.62) e o fim dos atrasados "neste turno" (603.7). O gatilhos.ts chama M.resguardoGat/M.proezaGat.
import { M, type Estado, type Evento, type Obj, type PalavraChave } from './nucleo';
// resguardo (CR 702.21): quando vira alvo de mágica/habilidade de um oponente, anula a menos que ele pague. Cada
// instância dispara à parte (702.21b); a dada pelas camadas também (kwDe). custo = mana; pagar = qualquer custo que o
// "a menos que pague" (fx/amenosque.ts) sabe pagar: vida, sacrificar, descartar (Maha), virar, exilar, dano. Antes só vida
// ou sacrificar: o resto devolvia nulo e o resguardo sumia calado (Maha, Its Feathers Night: "Ward—Discard a card").
const PAGAVEIS = new Set(['vida', 'sacrificar', 'descartar', 'virarOutros', 'exilarDe', 'dano']);
const custoResg = (k: PalavraChave, p = k.pagar) => k.custo ? { mana: k.custo }
  : p && Object.keys(p).length === 1 && PAGAVEIS.has(Object.keys(p)[0]) ? p : null;
M.resguardoGat = function resguardo(e: Estado, ev: Evento) {
  const o = e.objs[ev.id], P = e.objs[ev.por];
  if (!o || o.zona !== 'campo' || !P || P.zona !== 'pilha') return;
  const quem = P.pil ? P.pil.ctrl : P.ctrl;
  if (quem === o.ctrl || M.ignoraResguardo(e, o)) return;   // "Ward abilities of those creatures don't trigger" (sem-antimagia.ts)
  for (const k of M.kwDe(e, o)) {
    if (k.k !== 'resguardo') continue;
    const custo = custoResg(k); if (!custo) continue;
    e.pend.push({ fonte: o.id, ts: o.ts, ctrl: o.ctrl, k: 'resguardo', g: { ev: 'alvoDe', fx: [{ op: 'resguardo', custo }] },
      n: o.n, face: o.face ?? null, ficha: o.ficha || null, lki: M.lkiDe(e, o), ev: { ...ev, j: quem } });
  }
}
M.custoResg = custoResg;
// crime (CR 700.13): conjurar, ativar ou pôr na pilha um gatilho que mira oponente, coisa que um oponente controla ou carta
// no cemitério de um oponente. Um evento por mágica/habilidade, por mais alvos que tenha (Magda, the Hoardmaster).
M.crimeGat = function crime(e: Estado, alvos: { o?: number; jog?: number }[][], por: number) {
  const P = e.objs[por]; if (!P) return;
  const j = P.pil ? P.pil.ctrl : P.ctrl, op = (k: number) => k !== j && !e.jogs[k].saiu;
  const eh = (a: { o?: number; jog?: number }) => {
    if (a.jog !== undefined) return op(a.jog);
    const O = a.o !== undefined ? e.objs[a.o] : null;
    return !!O && op(O.zona === 'campo' || O.zona === 'pilha' ? O.ctrl : O.zona === 'cemiterio' ? O.dono : j);
  };
  if ((alvos || []).some(l => (l || []).some(eh))) M.evento(e, { ev: 'crime', j, por });
};
// proeza (CR 702.108a): "sempre que você conjura uma mágica que não é de criatura, esta recebe +1/+1 até o fim do
// turno". Cada instância dispara à parte (702.108b). Lida no dado da carta e nas palavras-chave dadas (kwDe), só de
// quem tem proeza no dado base ou no índice de quem recebe habilidade: varrer kwDe do campo a cada mágica custaria O(campo).
const PROEZA = { ev: 'conjura', fx: [{ op: 'modificar', em: 'este', p: 1, r: 1, dura: 'fimDoTurno' }] };
M.proezaGat = function proeza(e: Estado, ev: Evento) {
  const sp = e.objs[ev.id]; if (!sp || M.temTipo(e, sp, 'Creature')) return;
  const dada = M.temHabil(e) || M.kwCamadaPode(e, 'proeza');   // proeza dada por palavra-chave (Wizard's Staff) ou por habilidade
  for (const id of e.campo) {
    const o = e.objs[id]; if (o.ctrl !== ev.j) continue;
    const base = M.dadoBase(e, o).kw; if (!(base && base.some((k: PalavraChave) => k.k === 'proeza')) && !dada) continue;
    const n = M.kwDe(e, o).filter(k => k.k === 'proeza').length * (1 + M.gatExtras(e, o, PROEZA, ev));   // 603.2d: dobra como qualquer gatilho
    for (let i = 0; i < n; i++) e.pend.push({ fonte: o.id, ts: o.ts, ctrl: o.ctrl, k: 'proeza', g: PROEZA,
      n: o.n, face: o.face ?? null, ficha: o.ficha || null, lki: M.lkiDe(e, o), ev: { ...ev, snap: undefined } });
  }
}
// exaltado (CR 702.83a): "sempre que uma criatura que você controla ataca sozinha, ela recebe +1/+1 até o fim do turno".
// Cada instância entre os seus permanentes dispara à parte (702.83b); sozinha = a única declarada no combate (506.5).
const EXALTADO = { ev: 'atacantesDeclarados', fx: [{ op: 'modificar', em: 'doEvento', p: 1, r: 1, dura: 'fimDoTurno' }] };
M.exaltadoGat = function exaltado(e: Estado, ev: Evento) {
  const C = e.turno.combate, r = C && C.atk.length === 1 ? C.atk[0] : null; if (!r) return;
  for (const id of e.campo) {
    const o = e.objs[id]; if (o.ctrl !== ev.j) continue;
    const n = M.kwDe(e, o).filter(k => k.k === 'exaltado').length;
    for (let i = 0; i < n; i++) e.pend.push({ fonte: o.id, ts: o.ts, ctrl: o.ctrl, k: 'exaltado', g: EXALTADO,
      n: o.n, face: o.face ?? null, ficha: o.ficha || null, lki: M.lkiDe(e, o), ev: { ev: 'ataca', id: r.id, ts: r.ts, j: ev.j } });
  }
}
// suspender (702.62a): "no começo da sua manutenção, se esta carta está suspensa, tire um marcador de tempo dela" — gatilho
// de carta no exílio do dono; a condição é vista ao disparar e ao resolver (603.4). O segundo ("ao tirar o último") sai do op.
const G_SUSP_TIRA = { ev: 'fase', fx: [{ op: 'suspensoTira' }] };
M.suspensa = (e: Estado, o: Obj) => !!o && o.zona === 'exilio' && (o.marc.time || 0) > 0 && !!M.suspenderDe(e, o);   // 702.62b (sem flag)
M.suspensoEvento = (e: Estado, j: number) => {
  for (const id of e.jogs[j].zonas.exilio) {
    const o = e.objs[id]; if (!M.suspensa(e, o)) continue;
    e.pend.push({ fonte: o.id, ts: o.ts, ctrl: j, k: 'suspender', g: G_SUSP_TIRA,
      n: o.n, face: null, ficha: null, lki: M.lkiDe(e, o), ev: { ev: 'fase', passo: 'manutencao', j } });
  }
};
// palavra-chave que vira gatilho "quando este entra" (gatilhos.ts kwEntraDe), um por instância: fabricar (702.123a),
// esconderijo N (702.75a) e parceiro com (702.124j: "target player may search their library for a card named [name],
// reveal it, put it into their hand, then shuffle") — Okaun/Zndrsplt, Rowan/Will, Pippin/Merry, Alisaie/Alphinaud…
const ENTRA = { ev: 'entra', quem: { este: true } };
M.kwEntraGats = (x: PalavraChave): any[] => x.k === 'fabricar' ? [{ ...ENTRA, fx: [{ op: 'fabricar', qtd: x.n || 1 }], _k: 'fabricar' }]
  : x.k === 'esconderijo' && Number.isInteger(x.n) ? [{ ...ENTRA, fx: [{ op: 'esconder', qtd: x.n }], _k: 'esconderijo' }]
  : x.k === 'parceiroCom' && typeof x.de === 'string' ? [{ ...ENTRA, alvos: [{ f: 'jogador' }], _k: 'parceiroCom', fx: [
    { op: 'buscar', quem: 'alvoJogador', f: { nome: x.de }, qtd: { ate: 1 }, para: 'mao', revelar: true }, { op: 'embaralhar', quem: 'alvoJogador' }] }]
  : [];
// os gatilhos de palavra-chave que o evento acorda (chamado uma vez por evento no gatilhos.ts)
M.kwGatEvento = (e: Estado, ev: Evento) => {
  if (ev.ev === 'alvoDe') M.resguardoGat(e, ev);
  if (ev.ev === 'conjura') M.proezaGat(e, ev);
  if (ev.ev === 'atacantesDeclarados' && ev.n === 1) M.exaltadoGat(e, ev);
};
M.fimAtrasados = (e: Estado) => { if (e.atras && e.atras.length) e.atras = e.atras.filter(A => !(A.g.nesteTurno && A.t !== e.turno.n)); };
// "fully unlock a Room" (709.5): destrancar a última porta trancada; o evento destranca do quem destrancou (j) deixou as duas abertas
M.destrancouTotal = (e: Estado, ev: any, j: number) => { const R = ev.ev === 'destranca' ? e.objs[ev.id] : null;
  return !!R && R.ts === ev.ts && !!R.portas && !!R.portas.e && !!R.portas.d && ev.j === j; };
// aniquilador N (CR 702.86a): "Whenever this creature attacks, defending player sacrifices N permanents"; uma instância,
// um gatilho (702.86b). Como palavra-chave, pode ser DADA por modificar kw até o fim do turno (Flayer of Loyalties).
const ANIQ = new Map<number, any>();
M.kwAtacaGat = (x: PalavraChave) => x.k !== 'aniquilador' || !Number.isInteger(x.n) || x.n! < 1 ? null : ANIQ.get(x.n!) || (ANIQ.set(x.n!,
  { ev: 'ataca', quem: { este: true }, fx: [{ op: 'sacrificar', quem: 'atacado', f: { tipo: ['Permanent'], zona: 'campo' }, qtd: x.n }] }), ANIQ.get(x.n!));
