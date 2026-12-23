// src/motor/pilha/blitz.ts — blitz (CR 702.152): custo alternativo. Paga por ele, a permanente tem ímpeto e "quando for
// do campo para o cemitério, compre um card", e é sacrificada no começo da próxima etapa final.
// Vem da carta (kw blitz {custo}) ou de permanente sua: est darBlitz {afeta} dá blitz às mágicas que batem, pelo custo de
// mana delas; com menosPorComando, os custos de blitz que você paga custam {1} a menos por vez que você conjurou seu
// comandante da zona de comando (Henzie "Toolbox" Torre).
import { M, type Custo, type Dado, type Estado, type Estatica, type Obj, type OpcConj, type PalavraChave } from '../nucleo';

const blitzDaCarta = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'blitz' && k.custo);
const fontes = (e: Estado, j: number) => e.campo.map(id => e.objs[id]).filter(F => F.ctrl === j)
  .flatMap(F => (M.dadoDe(e, F).est as Estatica[] || []).filter(s => s.modo === 'darBlitz').map(s => [F, s] as const));
// o custo de blitz desta mágica (sem imposto nem redução), ou null se ela não tem blitz
M.blitzDe = (e: Estado, j: number, o: Obj, d: Dado): Custo | null => {
  const k = blitzDaCarta(d); if (k) return k.custo;
  if (!d.custo) return null;
  const da = ([F, s]: readonly [Obj, Estatica]) => !!s.afeta && typeof s.afeta === 'object'
    && M.bate(e, o, { ...s.afeta, zona: o.zona }, { voce: j, este: F.id });
  return fontes(e, j).some(da) ? d.custo : null;
};
// a opção de conjurar por blitz vem depois da normal (o agente básico pega a primeira que fecha); alternativo não soma com outro (118.9a)
M.opcBlitz = (e: Estado, j: number, d: Dado, o: Obj | undefined, l: OpcConj[]) => !o || !M.blitzDe(e, j, o, d) ? l
  : [...l, ...l.filter(x => !x.sobrecarga && x.alt === undefined && !x.iminente && !x.investida && !x.dobra).map(x => ({ ...x, blitz: true }))];
M.custoBlitz = (d: Dado, e?: Estado, o?: Obj): Custo => {
  const base = (blitzDaCarta(d) || {}).custo || d.custo; if (!e || !o) return base;
  const c = M.custoComImposto(e, o, base), J = e.jogs[o.ctrl];
  const menos = !fontes(e, o.ctrl).some(([, s]) => s.menosPorComando === true) ? 0
    : (J.cmd || []).reduce((t: number, id: number) => t + (J.imposto[id] || 0), 0);
  return menos ? { ...c, g: Math.max(0, (c.g || 0) - menos) } : c;
};
const COMPRA_AO_MORRER = { ev: 'morre', quem: { este: true }, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] };
// resolveu e entrou no campo com o blitz pago (702.152a)
// semCompra: só pressa e "no começo da etapa final, sacrifique" (cópia de mágica de permanente do Nalfeshnee: copiarMagica pressaSac)
M.entrouBlitz = (e: Estado, ent: Obj, semCompra = false) => {
  (ent.anim || (ent.anim = [])).push({ ts: ent.ts, kw: [{ k: 'pressa' }], fim: null });
  if (!semCompra) ent.ganhos = { ...(ent.ganhos || {}), gatS: [...((ent.ganhos && ent.ganhos.gatS) || []), COMPRA_AO_MORRER] };
  e.vCamada = (e.vCamada || 0) + 1;
  M.executar(e, { op: 'gatilhoAtrasado', quando: { ev: 'fase', passo: 'final', deQuem: 'cadaJogador', fx: [{ op: 'sacrificar', em: 'este' }] } },
    { voce: ent.ctrl, este: ent.id, alvos: [], ilegal: {}, lki: { este: M.lkiDe(e, ent) } }, null);
};
