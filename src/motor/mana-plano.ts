// src/motor/mana-plano.ts — o plano automático de mana (quais fontes virar para pagar um custo) e o pagar com ele.
// Saiu de mana.ts em 10/12/2026 (fontes-filtro e dor; ver MAPA.md). Fontes, pacotes e reserva continuam em mana.ts.
import { M, type Ativada, type Custo, type Efeito, type Estado, type Mana, type Obj, type PassoMana, type PlanoMana } from './nucleo';
import { TIPOS, soma, simbolos, temSo } from './mana';

// efeito a mais numa habilidade de mana que o solver aceita (CR 605.3b: tudo na mesma habilidade, sem pilha): a "dor" dos
// terrenos (Karplusan Forest, Talisman, Ancient Tomb: "deals 1 damage to you"). Acontece no ativarMana, depois da mana.
const EXTRA = new WeakMap<object, boolean>(), EXTRA_OK = new Set(['op', 'quem', 'qtd', 'se']);
M.ehExtraMana = (f: Efeito) => {
  if (!f || f.op !== 'dano') return false;
  let r = EXTRA.get(f);
  if (r === undefined) EXTRA.set(f, r = f.quem === 'voce' && Number.isInteger(f.qtd) && Object.keys(f).every(k => EXTRA_OK.has(k)) && M.fxSuportado([f]));
  return r;
};
const temDor = (a: Ativada | undefined) => !!a && (a.fx || []).some((f: Efeito) => f.op === 'dano');
// marca (com a mana p que saiu): pago pelo plano, a mana com aoGastar também fica marcada (Opal Palace, ativarMana)
M.extraMana = (e: Estado, a: Ativada, j: number, id: number, marca?: Record<string, number>) => {
  for (const f of a.fx || []) if (M.ehExtraMana(f)) M.executar(e, f, { voce: j, este: id, alvos: [], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'nao' }));
  const o = e.objs[id];
  if (marca) for (const f of a.fx || []) if (f.op === 'mana' && f.aoGastar)
    (e.jogs[j].marcada ||= []).push({ m: { ...marca }, g: f.aoGastar, fonte: id, fts: o.ts, ctrl: j, n: o.n });
};

// fontes-filtro (CR 605.3a, 106.4): habilidade de mana que custa mana ({1},{T}: {R}{G} do Signet; {G},{T}: X da Selvala;
// {2},{T} do Cabal Coffers; 1 por 1 troca a cor: White Lotus Hideout). Só entram no plano: a mana do custo vem de fontes viradas antes (o plano as põe no fim e
// paga o custo com pagarDaReserva, a mesma conta do ativarMana). custo = a mana do custo; liq = o que soma de fato.
// manaMax (pilha/custos.ts): o líquido dos filtros, uma vez por permanente que não é fonte de virar (limite de cima)
M.liqFiltros = (e: Estado, j: number, para: Obj | null, excluir: number[] | null, fs: { id: number }[]) => {
  const vira = new Set(fs.map(f => f.id)); let t = 0;
  for (const f of M.filtrosDeMana(e, j, para, excluir)) if (!vira.has(f.id)) { t += Math.max(0, f.liq); vira.add(f.id); }
  return t;
};
// vida no custo (Spire of Industry, Ramunap Ruins: "{T}, Pay 1 life") entra pelo mesmo caminho, no fim do plano
const custoFiltro = (c: Custo) => !!c && ((!!c.mana && !c.mana.x) || Number.isInteger(c.vida))
  && Object.keys(c).every(k => ['mana', 'virar', 'vida'].includes(k));
M.filtrosDeMana = (e: Estado, j: number, para: Obj | null = null, excluir: number[] | null = null) => {
  const r: any[] = [];
  for (const id of e.campo) {
    const o = e.objs[id];
    if (o.ctrl !== j || (excluir && excluir.includes(id)) || M.ativBloqueada(e, o, true)) continue;
    M.atvDe(e, o).forEach((a, k) => {
      if (!a.deMana || !custoFiltro(a.custo) || temSo(a) || !M.atvSeOk(e, a, o) || !M.podeCustoAtv(e, o, { ...a.custo, mana: undefined })) return;
      const p = M.pacotesDe(e, o, a, { para });
      const sm = a.custo.mana && simbolos(a.custo.mana, 0), n = sm ? sm.g + sm.cor.length + sm.hib.length + sm.dois.length + sm.fir.length : 0;
      if (p && p.length && p.some((x: Mana) => soma(x) >= n && soma(x) > 0))
        r.push({ id, k, pacotes: p, sac: 0, custo: a.custo.mana, liq: Math.max(...p.map(soma)) - n });
    });
  }
  return r;
};

// ---- plano: quais fontes ativar para pagar um custo (a IA e a conjuração da T15 usam) ----
// Busca em profundidade: fontes menos flexíveis primeiro (Floresta antes de Command Tower), poda por quantidade.
// A dor (Karplusan Forest) fica depois das sem dor; os filtros (Signet) por último, pagos com o que já entrou.
// Retorna {passos:[{id,k,escolha}], resto, vida} ou null.
M.planoMana = (e: Estado, j: number, custo: Custo, { x = 0, vidaDisp = 0, limite = 4000, excluir = null, para = null }: any = {}) => {
  const R = M.reservaCom(e, j, para);                               // + a restrita que esta mágica pode gastar
  const direto = M.pagarDaReserva(R, custo, { x, vidaDisp });
  if (direto) return { passos: [] as PassoMana[], ...direto };
  const s = simbolos(custo, x);
  // unidades de mana que faltam no mínimo (phyrexiano pode sair em vida; 2/cor conta 1 se vier na cor)
  const precisa = Math.max(0, s.g + s.cor.length + s.hib.length + s.dois.length + s.fir.length - Math.floor(vidaDisp / 2));
  const dor = (f: any) => temDor(M.atvDe(e, e.objs[f.id])[f.k]) ? 1 : 0;
  const fontes: any[] = M.fontesDeMana(e, j, { soVirar: true, para }).filter(f => !excluir || !excluir.includes(f.id))
    .map(f => ({ ...f, max: Math.max(...f.pacotes.map(soma)), flex: f.pacotes.length, dor: dor(f) }))
    .sort((a, b) => a.sac - b.sac || a.dor - b.dor || a.flex - b.flex || b.max - a.max);   // a que se sacrifica por último
  for (const f of M.filtrosDeMana(e, j, para, excluir)) fontes.push({ ...f, max: f.liq, flex: f.pacotes.length });
  const sufixo: any[] = []; let acc = 0;
  for (let i = fontes.length - 1; i >= 0; i--) { acc += Math.max(0, fontes[i].max); sufixo[i] = acc; }
  let nos = 0;
  const passos: PassoMana[] = [], usados = new Set<any>();
  let r = { ...R };
  // aplica um passo à reserva: o filtro paga o custo antes (null = não dá)
  const aplica = (rr: Mana, f: any, pac: Mana): Mana | null => {
    let n = rr;
    if (f.custo) { const pg = M.pagarDaReserva(rr, f.custo); if (!pg) return null; n = pg.resto; }
    n = { ...n }; for (const c of TIPOS) n[c] += pac[c];
    return n;
  };
  const fonteDe = (p: PassoMana) => fontes.find(x => x.id === p.id && x.k === p.k)!;
  // a busca prova "virar a fonte" antes de "pular": achado o plano, tira a fonte que não faz falta (reporte
  // C5apEoo2Iic0mEQ4ZXLV: {B} com Plague Myr e Pântano virava os dois, e o {C} do Myr sobrava na reserva)
  const simula = (ps: PassoMana[]) => {
    let rr: Mana | null = { ...R };
    for (const p of ps) { rr = aplica(rr!, fonteDe(p), fonteDe(p).pacotes[p.escolha]); if (!rr) return null; }
    return rr;
  };
  const enxugar = (p: any): PlanoMana => {
    const ps = passos.slice();
    for (let i = ps.length - 1; i >= 0; i--) {
      const sem = ps.slice(0, i).concat(ps.slice(i + 1)), rr = simula(sem);
      const pg = rr && M.pagarDaReserva(rr, custo, { x, vidaDisp });
      if (pg) { ps.splice(i, 1); p = pg; }
    }
    return { passos: ps, ...p };
  };
  const dfs = (i: number, tem: number): PlanoMana | null => {
    if (++nos > limite) return null;
    if (tem >= precisa) { const p = M.pagarDaReserva(r, custo, { x, vidaDisp }); if (p) return enxugar(p); }
    if (i >= fontes.length || tem + sufixo[i] < precisa) return null;
    const f = fontes[i];
    if (usados.has(f.id)) return dfs(i + 1, tem);                 // mesma permanente com 2 habilidades de {T}: vira uma vez só
    usados.add(f.id);
    for (let k = 0; k < f.pacotes.length; k++) {
      const p = f.pacotes[k], antes = r, n = aplica(r, f, p);
      if (!n) continue;
      r = n;
      passos.push({ id: f.id, k: f.k, escolha: k, para });
      const v = dfs(i + 1, soma(r)); if (v) return v;
      passos.pop(); r = antes;
    }
    usados.delete(f.id);
    return dfs(i + 1, tem);
  };
  return dfs(0, soma(R));
};

// executa o plano e paga (a conjuração em si é T15; aqui deixa o custo pago e a reserva com o resto)
M.pagarComPlano = (e: Estado, j: number, custo: Custo, opc: any = {}) => {
  const pl = M.planoMana(e, j, custo, opc);
  if (!pl) return false;
  for (const p of pl.passos) M.ativarMana(e, j, p.id, p.k, p.escolha, p.para);
  const C0 = { ...e.jogs[j].reserva }, pg = M.pagarDaReserva(e.jogs[j].reserva, custo, opc);
  e.jogs[j].reserva = pg.resto; if (e.jogs[j].marcada) M.gastaMarcada(e, j, null, C0, pg.resto); M.perderVida(e, j, pg.vida, { pago: true });
  return true;
};
