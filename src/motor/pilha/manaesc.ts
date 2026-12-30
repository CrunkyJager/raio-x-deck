// src/motor/pilha/manaesc.ts — mana com escolha no custo (CR 605.3, 106.6): altares, Gilded Goose, mana restrita.
// Saiu de pilha/prioridade.ts em 01/12/2026 (ver MAPA.md).
import { M, type Ativada, type Efeito, type Estado, type Filtro, type Mana, type Obj } from '../nucleo';
import { custoFisicoOk } from './custos';
// ---------- mana com escolha no custo (CR 605.3: não usa a pilha) ----------
// Altares, Krark-Clan, Gilded Goose (sacrificar outra), Steam-Kin/Ramos (tirar marcador), Simian Spirit Guide (exilar
// da mão). Fica fora do solver automático (sacrificaria sem querer): é uma ação de prioridade que pergunta o custo.
// mana restrita (so: Master of Dark Rites): a parte restrita vai para J.restrita (CR 106.6) e só a mágica que bate a gasta.
const MANA_ESC = new WeakMap<object, boolean>();   // T50: a é dado fixo: a resposta fica guardada
M.manaEscSuportada = (a: Ativada) => {
  if (!a || typeof a !== 'object') return manaEscSup0(a);
  let r = MANA_ESC.get(a);
  if (r === undefined) MANA_ESC.set(a, r = manaEscSup0(a));
  return r;
};
// restrita (so): vai para J.restrita (106.6)
// depois da mana, só "sacrifique-a" (Peat Bog: "If there are no depletion counters on this land, sacrifice it"; 605.3b: na mesma habilidade)
export const ehExtraEsc = (f: Efeito) => f.op === 'sacrificar' && f.em === 'este';
// a da mão (Simian Spirit Guide: exilar da mão) fica aqui: o plano só olha o campo
// descartar N (fixo) é escolha de quem paga (Skirge Familiar: "Discard a card: Add {B}"): aqui, nunca no plano automático
// "{T}: A player of your choice adds {C}" (Victory Chimes, quem 'umJogador'): pelo plano a mana vai para quem ativa (escolha legal);
// aqui sai a opção de dá-la a outro jogador (op.jog, 106.4: vai à reserva dele)
export const paraEscolhido = (a: Ativada) => (a.fx || []).some((f: Efeito) => f.op === 'mana' && f.quem === 'umJogador');
const manaEscSup0 = (a: Ativada) => !!(a && a.deMana && a.custo
  && (!M.custoManaOk(a.custo) || a.zona === 'mao' || paraEscolhido(a)) && M.custoSuportado(a.custo)
  && (a.custo.descartar === undefined || Number.isInteger(a.custo.descartar))
  && !a.custo.devolver && !a.custo.descartarMao && (a.fx || []).some((f: Efeito) => f.op === 'mana')
  && (a.fx || []).every((f: Efeito) => f.op === 'mana' ? !f.so || M.filtroSo({}, f.so) : ehExtraEsc(f) && M.fxSuportado([f])));
M.podeManaEsc = (e: Estado, j: number, o: Obj, k: number) => {
  const a = M.atvDe(e, o)[k];
  if (!M.manaEscSuportada(a) || o.ctrl !== j || o.zona !== (a.zona || 'campo')) return false;
  if (!M.atvSeOk(e, a, o)) return false;
  if (a.limite === 'umaPorTurno' && (o.usos || {})[k] === e.turno.n) return false;
  if (a.custo.mana && !M.pagarDaReserva(e.jogs[j].reserva, a.custo.mana)) return false;   // a mana do custo sai da reserva
  return custoFisicoOk(e, j, o, a.custo);
};
const soMana = (a: Ativada) => a.fx && a.fx.some(ehExtraEsc) ? { ...a, fx: a.fx.filter((f: Efeito) => f.op === 'mana') } : a;
// pago: {sac, exi} = LKI do que o custo sacrificou/exilou ("X is 1 plus the exiled creature's mana value", Food Chain, 608.2h);
// antes de pagar (lista de opções) conta como uma de VM/poder 0: as cores são as mesmas, o total sai depois de pagar (pilha.ts manaEsc)
const DO_PAGO = { vm: 0, poder: 0, resist: 0 };
const pagoMin = (a: Ativada) => ({ sac: a.custo.sacrificar ? [DO_PAGO] : [], exi: a.custo.exilarDe ? [DO_PAGO] : [] });
export const pacotesEsc = (e: Estado, o: Obj, a: Ativada, tirados = 0, pago?: { sac: any[]; exi: any[] }): Mana[] =>   // tirados: Mana Battery
  (M.pacotesDe(e, o, soMana(a), { comSo: true, tirados, ...(pago || pagoMin(a)) }) || []).filter((p: Mana) => M.somaMana(p) > 0);
// depois de pagar: o pacote de mesma(s) cor(es) que o escolhido, contado com o que foi pago (sem leitura do custo, é o mesmo)
const coresDe = (p: Mana) => Object.keys(p).filter(c => (p as any)[c] > 0).join('');
const lkis = (e: Estado, ids: number[] = []) => ids.map(id => M.lkiDe(e, e.objs[id]));
M.ctxPago = (c: any) => ({ x: c.x, tirados: c.tirados, sac: c.sac, exi: c.exi });   // o que a qtd da mana lê (Mana Battery; Food Chain)
M.pagoLki = (e: Estado, fis: any) => ({ sac: lkis(e, fis.sac), exi: lkis(e, fis.exi) });
M.pacotesDoPago = (e: Estado, o: Obj, a: Ativada, tir: number, pago: { sac: any[]; exi: any[] }, pac0: Mana): Mana => {
  if (!pago.sac.length && !pago.exi.length) return pac0;
  const ps = pacotesEsc(e, o, a, tir, pago), igual = (p: Mana) => M.fmtMana(p) === M.fmtMana(pac0);
  return ps.some(igual) ? pac0 : ps.find(p => coresDe(p) === coresDe(pac0)) || pac0;   // Orcish Lumberjack: não lê o custo, fica o escolhido
};
// h: também paga habilidade (ouHabilidade, Castle Garenbrig); soH: SÓ paga habilidade ativada (so.habilidade, The Enigma Jewel)
M.soPaga = (r: { h?: boolean; soH?: boolean }, hab: boolean) => hab ? !!r.h : !r.soH;   // a restrita paga esta mágica/habilidade?
// hq: paga habilidade de QUALQUER fonte; o filtro vale só para mágica ("can't be spent to cast nonartifact spells": Karn, Legacy Reforged)
M.flagsSo = (so: Filtro) => ({ ...(so.ouHabilidade || so.habilidade || so.qualquerHabilidade ? { h: true } : {}),
  ...(so.habilidade ? { soH: true } : {}), ...(so.qualquerHabilidade ? { hq: true } : {}) });
// a restrita r ({f, h, soH, hq}) paga 'para' (mágica, ou objeto com para.hab quando é habilidade)?
M.restritaPaga = (e: Estado, r: { f: Filtro; h?: boolean; soH?: boolean; hq?: boolean }, para: any, voce: number) =>
  M.soPaga(r, !!para.hab) && ((!!para.hab && !!r.hq) || M.bate(e, para, r.f, { voce }));
// a parte restrita (so) de uma habilidade de mana com escolha: {m, f}; uma restrição só por habilidade (Master of Dark Rites)
// pac: o pacote escolhido; toda a mana da habilidade restrita (Food Chain: "any one color … only to cast creature spells") = ele inteiro
export const restritaEsc = (e: Estado, o: Obj, a: Ativada, pago: any = {}, pac?: Mana) => {
  const fs = (a.fx || []).filter((f: Efeito) => f.so); if (!fs.length) return null;
  const m = M.zeroMana();
  if (pac && (a.fx || []).every((f: Efeito) => f.op !== 'mana' || f.so)) return { m: { ...pac }, f: M.filtroSo(o, fs[0].so), ...M.flagsSo(fs[0].so) };
  for (const f of fs) {
    const cs = M.coresDeProd(e, o, f.prod) || []; if (cs.length === 1) m[cs[0]] += M.qtd(e, f.qtd, { voce: o.ctrl, este: o.id, ...pago }) || 0;
  }
  return { m, f: M.filtroSo(o, fs[0].so), ...M.flagsSo(fs[0].so) };
};
// "remove X storage counters: add X mana" (Sand Silos; Calciform Pools: em qualquer combinação de {W} e {U}): a lista mostra o
// pacote do mínimo que se tira (1); a quantidade é escolhida ao pagar (602.2b/605.3a) e, com combinar, a combinação das X sai
// depois disso (pergunta escolha), porque o índice da lista não vale para outro X
const tirMin = (a: Ativada) => a.custo && a.custo.tirarMarcador && a.custo.tirarMarcador.umOuMais ? a.custo.tirarMarcador.qtd ?? 1 : 0;
M.pacoteDoX = (e: Estado, j: number, o: Obj, a: Ativada, tir: number, escolha: number, ask: any): Mana => {
  const ps = pacotesEsc(e, o, a, tir), comb = (a.fx || []).some((f: Efeito) => f.op === 'mana' && f.combinar);
  if (!comb || tir === tirMin(a) || ps.length <= 1) return ps[escolha] || ps[0];
  const r = ask(j, 'escolha', ps.map((p: Mana) => ({ a: 'cor', v: M.fmtMana(p) })), { o: 'cor', id: o.id });
  return ps.find((p: Mana) => M.fmtMana(p) === r.v) || ps[0];
};
M.fmtFiltroSo = (f: Filtro) => [...(f.super || []), ...(f.sub || []), ...(f.tipo || [])].join('/');
M.manaEscOps = (e: Estado, j: number) => {
  const ops: any[] = [];
  const ve = (id: number) => {
    const o = e.objs[id];
    M.atvDe(e, o).forEach((a, k) => {
      if (!M.podeManaEsc(e, j, o, k)) return;
      const fora = (J: any, q: number) => J.saiu || (q === j && M.custoManaOk(a.custo));   // a de si mesmo já está no plano
      const jogs = !paraEscolhido(a) ? [undefined] : e.jogs.map((J, q) => fora(J, q) ? -1 : q).filter(q => q >= 0);
      const mais = (jog?: number) => jog !== undefined && jog !== j ? { jog } : {};
      for (const jog of jogs) pacotesEsc(e, o, a, tirMin(a)).forEach((_, i) => ops.push({ a: 'manaEsc', id, k, escolha: i, ...mais(jog) }));
    });
  };
  for (const id of e.campo) if (e.objs[id].ctrl === j) ve(id);
  for (const id of e.jogs[j].zonas.mao) ve(id);
  return ops;
};
M.manaEsc = (e: Estado, j: number, id: number, k: number, escolha = 0, jog?: number) =>
  M.iniciarProc(e, { tp: 'manaEsc', j, id, k, escolha, ...(jog !== undefined ? { jog } : {}) });
// a mana de uma habilidade com aoGastar fica marcada também quando sai pelo manaEsc (custo escolhido: "exile seven cards from your
// graveyard", Sunken Palace); o plano automático marca no M.extraMana (mana-plano.ts)
M.marcaAoGastar = (e: Estado, j: number, o: Obj, a: Ativada, pac: Record<string, number>) => {
  for (const f of a.fx || []) if (f.op === 'mana' && f.aoGastar)
    (e.jogs[j].marcada ||= []).push({ m: { ...pac }, g: f.aoGastar, fonte: o.id, fts: o.ts, ctrl: j, n: o.n });
};
// em que a mana marcada foi gasta: a mágica na pilha, ou a habilidade ativada já posta na pilha (habItem, pilha.ts), senão nada
M.paraMarcada = (e: Estado, para?: Obj | null) => para && para.zona === 'pilha' && !para.hab ? para
  : para && para.habItem !== undefined ? e.objs[para.habItem] : null;
