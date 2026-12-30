// src/motor/mana-plano.ts — o plano automático de mana (quais fontes virar para pagar um custo) e o pagar com ele.
// Saiu de mana.ts em 10/12/2026 (fontes-filtro e dor; ver MAPA.md). Fontes, pacotes e reserva continuam em mana.ts.
import { M, type Ativada, type Custo, type Efeito, type Estado, type Mana, type Obj, type ManaRestrita, type PassoMana, type PlanoMana } from './nucleo';
import { TIPOS, soma, simbolos, temSo } from './mana';

// efeito a mais numa habilidade de mana que o solver aceita (CR 605.3b: tudo na mesma habilidade, sem pilha): a "dor" dos
// terrenos (Karplusan Forest, Talisman, Ancient Tomb: "deals 1 damage to you") e o "you gain 2 life" (The Great Henge). No ativarMana, depois da mana.
const EXTRA = new WeakMap<object, boolean>(), EXTRA_OK = new Set(['op', 'quem', 'qtd', 'se']);
// ganhar vida de outro jogador junto da mana (605.3: resolve na hora; Grove of the Burnwillows "Each opponent gains 1 life")
const QUEM_VIDA = new Set(['cadaOponente', 'cadaJogador']);
M.ehExtraMana = (f: Efeito) => {
  if (M.ehExtraDaFonte(f)) return M.fxSuportado([f]);   // marcador na fonte, sacrificá-la (mana-custo.ts)
  // rolar dado junto da mana (605.3: resolve na hora; Vexing Puzzlebox "{T}: Add one mana of any color. Roll a d20."): o evento rolaDado dispara os gatilhos
  if (f && f.op === 'rolarDado') return Object.keys(f).every(k => k === 'op' || k === 'lados') && M.fxSuportado([f]);
  if (!f || !['dano', 'ganharVida', 'efeitoTemporario', 'gatilhoAtrasado'].includes(f.op)) return false;
  let r = EXTRA.get(f);
  // gatilho atrasado deste turno (603.7c, dispara uma vez: Ether "when you cast your next instant or sorcery spell this turn, copy it")
  const atrasadoOk = () => !!f.quando && f.quando.nesteTurno === true && Object.keys(f).every(k => k === 'op' || k === 'quando') && M.fxSuportado([f]);
  if (f.op === 'gatilhoAtrasado') { if (r === undefined) EXTRA.set(f, r = atrasadoOk()); return r; }
  // efeitoTemporario só de gatilhos até o fim do turno (Magus Lucea Kane: "{T}: {C}{C}. When you next cast a spell with {X}… this turn, copy it")
  const chaves = f.op === 'efeitoTemporario' ? ['op', 'quem', 'dura', 'gat'] : null;
  const ok = chaves ? f.dura === 'fimDoTurno' && Array.isArray(f.gat) && Object.keys(f).every(k => chaves.includes(k))
    : Number.isInteger(f.qtd) && Object.keys(f).every(k => EXTRA_OK.has(k));
  if (r === undefined) EXTRA.set(f, r = (f.quem === 'voce' || (f.op === 'ganharVida' && QUEM_VIDA.has(f.quem))) && ok && M.fxSuportado([f]));
  return r;
};
const temDor = (a: Ativada | undefined) => !!a && (a.fx || []).some((f: Efeito) => f.op === 'dano');
// marca (com a mana p que saiu): pago pelo plano, a mana com aoGastar também fica marcada (Opal Palace, ativarMana)
M.extraMana = (e: Estado, a: Ativada, j: number, id: number, marca?: Record<string, number>, para?: Obj | null) => {
  for (const f of a.fx || []) if (M.ehExtraMana(f)) M.executar(e, f, { voce: j, este: id, alvos: [], ilegal: {}, lki: { alvos: [] } }, () => ({ a: 'nao' }));
  const o = e.objs[id];
  if (marca) for (const f of a.fx || []) if (f.op === 'mana' && f.aoGastar)
    (e.jogs[j].marcada ||= []).push({ m: { ...marca }, g: f.aoGastar, fonte: id, fts: o.ts, ctrl: j, n: o.n });
  // "that spell can't be countered" (Cavern of Souls, Delighted Halfling): a mana restrita só entra no pacote quando a
  // mágica bate em so (pacotesDe); paga por ela, a mágica fica marcada (lida no naoAnulavel do pilha.ts)
  if (para && para.pil && !para.hab) for (const f of a.fx || []) {
    // naoAnulavelSe: mana livre que, gasta numa mágica que bate no filtro, a torna inanulável ("If that mana is spent on an
    // instant or sorcery spell, that spell can't be countered", Boseiju, Who Shelters All)
    const fs = f.op !== 'mana' ? null : f.naoAnulavelSe ? f.naoAnulavelSe : f.naoAnulavel && f.so && M.filtroSo(o, f.so);
    if (fs && M.bate(e, para, fs, { voce: o.ctrl })) para.pil.semAnular = o.n;
  }
};

// cor escolhida na hora de ativar ("{2}, {T}: Choose a color. Add an amount of mana of that color equal to your devotion to
// that color", Nykthos; Three Tree City): fx = [escolher cor, mana prod 'escolhida']. Não há pergunta: cada cor é um pacote
// (quem paga escolhe o pacote, como na Command Tower); a quantidade é contada para cada cor (devoção: cores 'escolhida').
M.corNaHora = (a: Ativada, f: Efeito) => {
  const f0 = (a.fx || [])[0];
  return !!f0 && f0.op === 'escolher' && f0.o === 'cor' && (f === f0 || (f.op === 'mana' && f.prod === 'escolhida'));
};
const QTD_COR = new WeakMap<object, Record<string, any>>();
M.pacCorNaHora = (e: Estado, o: Obj, f: Efeito, pac: Mana[]): Mana[] | null => {
  let qs = QTD_COR.get(f);
  if (!qs) {
    qs = {}; const c0 = f.qtd && typeof f.qtd === 'object' && f.qtd.conta;
    for (const c of 'WUBRG') qs[c] = c0 && c0.cores === 'escolhida' ? { ...f.qtd, conta: { ...c0, cores: c } } : f.qtd ?? 1;
    QTD_COR.set(f, qs);
  }
  const novo: Mana[] = [];
  for (const c of 'WUBRG') {
    const q = M.qtd(e, qs[c], { voce: o.ctrl, este: o.id }); if (q === null) return null;
    if (q > 0) for (const p of pac) novo.push({ ...p, [c]: p[c] + q });
  }
  return novo.length ? novo : pac;
};

// habilidade de mana modal (CR 605.1a, 700.2: escolher o modo é parte de ativar, sem pilha): "{T}: Choose a color. Add an
// amount of mana of that color equal to your devotion to that color" escrita como modal de um modo por cor (Nyx Lotus), ou
// "choose one — {C}{C}; or one mana of any color". Cada modo só com mana vira os seus pacotes
// (o extra do ativarMana só lê o fx de fora); a lista é a união (quem paga escolhe o pacote, como na Command Tower). Modo com outro efeito: fora do plano.
M.modalDeMana = (f: Efeito) => !!f && f.op === 'modal' && Array.isArray(f.modos) && f.modos.length > 0
  && (!f.escolhe || ((f.escolhe.min ?? 1) === 1 && (f.escolhe.max ?? 1) === 1)) && !f.modos.some((m: any) => !Array.isArray(m) || !m.length)
  && f.modos.every((m: Efeito[]) => m.every(x => x.op === 'mana'));
M.pacModalMana = (e: Estado, o: Obj, f: Efeito, pac: Mana[], ctx: any): Mana[] | null => {
  const r: Mana[] = [];
  for (const m of f.modos) {
    const p = M.pacotesDe(e, o, { fx: m } as Ativada, ctx); if (!p) continue;   // sem custo: o ×N e os gatilhos de virar ficam no pacotesDe de fora
    for (const a of pac) for (const b of p) if (soma(b) > 0) r.push(Object.fromEntries(TIPOS.map(c => [c, a[c] + b[c]])) as Mana);
  }
  return r.length ? r : pac;
};

// fontes-filtro (CR 605.3a, 106.4): habilidade de mana que custa mana ({1},{T}: {R}{G} do Signet; {G},{T}: X da Selvala;
// {2},{T} do Cabal Coffers; 1 por 1 troca a cor: White Lotus Hideout). Só entram no plano: a mana do custo vem de fontes viradas antes (o plano as põe no fim e
// paga o custo com pagarDaReserva, a mesma conta do ativarMana). custo = a mana do custo; liq = o que soma de fato.
// manaMax (pilha/custos.ts): o líquido dos filtros, uma vez por permanente que não é fonte de virar (limite de cima)
// CR 602.2b/605.3a: só o {T} gasta a permanente; a habilidade de mana sem {T} da mesma permanente (terra de depósito: "{1}, Remove
// X storage counters: Add X mana", Saltcrusted Steppe) ativa no mesmo pagamento, depois do {T}: {C} dela (que pode pagar o {1})
const usoFiltro = (f: any) => f.vira ? f.id : f.id + ':f' + f.k;
M.liqFiltros = (e: Estado, j: number, para: Obj | null, excluir: number[] | null, fs: { id: number }[]) => {
  const vira = new Set(fs.map(f => f.id)); let t = 0;
  for (const f of M.filtrosDeMana(e, j, para, excluir)) {
    const uso = usoFiltro(f); if (!vira.has(uso)) { t += Math.max(0, f.liq) * (f.rep || 1); vira.add(uso); }
  }
  return t;
};
// vida no custo (Spire of Industry, Ramunap Ruins: "{T}, Pay 1 life") entra pelo mesmo caminho, no fim do plano
// sacrificar esta (Chromatic Star: "{1}, {T}, Sacrifice this artifact: Add one mana of any color"): o fim da fonte, sem escolha
// custo da própria fonte junto com mana (terras de depósito: "{1}, Remove X storage counters: Add X mana in any combination",
// Calciform Pools): o tirar marcador/exilar entra como no mana-custo.ts; um pacote por quantos tira (pacotesFonte)
const custoFiltro = (c: Custo) => !!c && ((!!c.mana && !c.mana.x) || Number.isInteger(c.vida))
  && Object.keys(c).every(k => ['mana', 'virar', 'vida', 'tirarMarcador', 'exilarEste', 'virarOutros'].includes(k)
    || (k === 'sacrificar' && c.sacrificar === 'este'))   // virarOutros com vida: Hazel of the Rootbloom
  && M.custoDaFonteOk(c);
// CR 605.3a/602.1: habilidade de mana sem {T} nem outro custo que gaste a fonte (só vida: "Pay 3 life: Add {R}", Treasonous
// Ogre) pode ser ativada de novo enquanto houver como pagar: entra no plano até rep vezes (a vida dá floor(vida/N); teto 8)
const repete = (e: Estado, j: number, a: any) => a.limite || !a.custo.vida || Object.keys(a.custo).some(k => k !== 'vida') ? 1
  : Math.max(1, Math.min(8, Math.floor(e.jogs[j].vida / a.custo.vida)));
M.filtrosDeMana = (e: Estado, j: number, para: Obj | null = null, excluir: number[] | null = null) => {
  const r: any[] = [];
  for (const id of e.campo) {
    const o = e.objs[id];
    if (o.ctrl !== j || (excluir && excluir.includes(id)) || M.ativBloqueada(e, o, true)) continue;
    M.atvDe(e, o).forEach((a, k) => {
      if (!a.deMana || !custoFiltro(a.custo) || !M.atvSeOk(e, a, o)) return;   // restrita (Castle Garenbrig): o pacotesDe só a dá quando o 'para' bate no so
      if (a.limite === 'umaPorTurno' && (o.usos || {})[k] === e.turno.n) return;   // Three Tree Mascot
      if (!M.podeCustoAtv(e, o, { ...a.custo, mana: undefined })) return;
      const p = M.pacotesFonte(e, o, a, { para }).pac;   // com tirarMarcador: um pacote por quantos tira (o ativarMana lê o mesmo índice)
      const sm = a.custo.mana && simbolos(a.custo.mana, 0), n = sm ? sm.g + sm.cor.length + sm.hib.length + sm.dois.length + sm.fir.length : 0;
      if (p && p.length && p.some((x: Mana) => soma(x) > 0))   // pode dar menos do que custa: troca a cor (Cabal Stronghold com 2 Pântanos)
        r.push({ id, k, pacotes: p, sac: 0, custo: a.custo.mana, liq: Math.max(...p.map(soma)) - n, rep: repete(e, j, a), vira: !!a.custo.virar });
    });
  }
  return r;
};

// ---- plano: quais fontes ativar para pagar um custo (a IA e a conjuração da T15 usam) ----
// Busca em profundidade: fontes menos flexíveis primeiro (Floresta antes de Command Tower), poda por quantidade.
// A dor (Karplusan Forest) fica depois das sem dor; os filtros (Signet) por último, pagos com o que já entrou.
// Retorna {passos:[{id,k,escolha}], resto, vida} ou null.
// CR 602.2b/605.3a: no mesmo pagamento cada habilidade de mana de um objeto ativa à parte; o que se gasta é o objeto: o {T} (uma vez só)
// e ele sair do campo (sacrificar/exilar a si mesmo: depois disso nada mais dele). Eye of Ramos: {T}: {U} e depois "Sacrifice: {U}" = UU;
// Saltcrusted Steppe (filtro, usoFiltro): {T}: {C} e a remoção de marcadores. ve = o que precisa estar livre; poe = o que fica gasto.
const gastosFonte = (e: Estado, f: any): { ve: any[]; poe: any[] } => {
  if (f.uso !== undefined) return { ve: [f.uso], poe: [f.uso] };   // filtro e cópia que se repete: uso próprio
  const c: any = M.atvDe(e, e.objs[f.id])[f.k]?.custo || {}, sai = c.sacrificar === 'este' || c.exilarEste;
  const ve: any[] = [...(c.virar ? [f.id] : []), ...(sai ? [f.id + ':sai'] : [])];
  if (!ve.length) return { ve: [f.id + ':' + f.k], poe: [f.id + ':' + f.k] };
  return { ve, poe: sai ? [...ve, f.id] : ve };              // saiu: o {T} dele não vem depois
};
M.planoMana = (e: Estado, j: number, custo: Custo, { x = 0, vidaDisp = 0, limite = 4000, excluir = null, para = null }: any = {}) => {
  if (vidaDisp && M.preferirMana(e, para)) { const s = M.planoMana(e, j, custo, { x, limite, excluir, para }); if (s) return s; }   // completado
  const R = M.reservaCom(e, j, para);                               // + a restrita que esta mágica pode gastar
  const direto = M.pagarDaReserva(R, custo, { x, vidaDisp });
  if (direto) return { passos: [] as PassoMana[], ...direto };
  const s = simbolos(custo, x);
  // unidades de mana que faltam no mínimo (phyrexiano pode sair em vida; 2/cor conta 1 se vier na cor)
  const precisa = Math.max(0, s.g + s.cor.length + s.hib.length + s.dois.length + s.fir.length - Math.floor(vidaDisp / 2));
  const dor = (f: any) => temDor(M.atvDe(e, e.objs[f.id])[f.k]) ? 1 : 0;
  const res = new Set<number>(excluir || []);   // o que já paga outra coisa (improvisar, convocar) não é virado de novo por fonte tipo Urza
  const livre = (f: any) => !excluir || !excluir.length || (!excluir.includes(f.id) && M.reservaSac(e, e.objs[f.id], M.atvDe(e, e.objs[f.id])[f.k].custo, res));
  const propria = para?.hab?.fonte;   // a dona da habilidade vira por último: animada e virada, não ataca nem bloqueia (Foriysian Totem)
  const fontes: any[] = M.fontesDeMana(e, j, { soVirar: true, para }).filter(livre)
    .map(f => ({ ...f, max: Math.max(...f.pacotes.map(soma)), flex: f.pacotes.length, dor: dor(f), propria: f.id === propria ? 1 : 0,
      perde: perdeAoVirar(e, e.objs[f.id]) }))   // perde: terreno antes de criatura/fonte com outro {T}
    .sort((a, b) => a.sac - b.sac || a.propria - b.propria || a.dor - b.dor || a.perde - b.perde || a.flex - b.flex || b.max - a.max);   // sacrifica por último
  for (const f of M.filtrosDeMana(e, j, para, excluir)) {
    for (let k = 0; k < f.rep; k++) fontes.push({ ...f, max: f.liq, flex: f.pacotes.length, uso: k ? usoFiltro(f) + ':' + k : usoFiltro(f) });
  }
  const sufixo: any[] = []; let acc = 0;
  for (let i = fontes.length - 1; i >= 0; i--) { acc += Math.max(0, fontes[i].max); sufixo[i] = acc; }
  let nos = 0;
  const passos: PassoMana[] = [], usados = new Set<any>();
  let r = { ...R };
  // aplica um passo à reserva: o filtro paga o custo antes (null = não dá)
  const aplica = (rr: Mana, f: any, pac: Mana): Mana | null => {
    let n = rr;
    if (f.custo) { const pg = M.pagarDaReserva(rr, f.custo); if (!pg) return null; n = pg.resto; }
    n = { ...n }; for (const c in pac) n[c] = (n[c] || 0) + pac[c];   // nW…: a parte que não paga genérico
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
    const { ve, poe } = gastosFonte(e, f);                          // o que a ativação gasta do objeto (virar / ele sair)
    if (ve.some(g => usados.has(g))) return dfs(i + 1, tem);       // mesma permanente com 2 habilidades de {T}: vira uma vez só
    const novos = poe.filter(g => !usados.has(g)); for (const g of novos) usados.add(g);
    for (let k = 0; k < f.pacotes.length; k++) {
      const p = f.pacotes[k], antes = r, n = aplica(r, f, p);
      if (!n) continue;
      r = n;
      passos.push({ id: f.id, k: f.k, escolha: k, para });
      const v = dfs(i + 1, soma(r)); if (v) return v;
      passos.pop(); r = antes;
    }
    for (const g of novos) usados.delete(g);
    return dfs(i + 1, tem);
  };
  return dfs(0, soma(R));
};

// executa o plano e paga (a conjuração em si é T15; aqui deixa o custo pago e a reserva com o resto)
// CR 119.4: pagar vida exige vida suficiente. Fonte que cobra vida (Spire of Industry) vem antes da que dá dano (Talisman):
// com 1 de vida, Talisman antes da Spire deixava a Spire ilegal (banco de 30, Breya: "mana ilegal: Spire of Industry")
// Só com a vida curta: com vida de sobra a ordem do plano vale, porque o filtro (Sungrass Prairie, {1},{T}: GW) gasta
// a mana de quem ativou antes; a Spire na frente deixava o {R} dela para o filtro comer (banco de 30, Cloud: Chaos Warp sem R)
// o que a fonte deixa de fazer se virar para mana: criatura que ataca/bloqueia (M.pesoVir) e cada outra habilidade
// com {T} (própria ou dada: Gold Myr com o "{T}: dano" do Gruesome Slaughter). Entre fontes iguais, vira primeiro o terreno
export function perdeAoVirar(e: Estado, o: Obj) {
  return M.pesoVir(e, o) + M.atvDe(e, o).filter((a: Ativada) => !a.deMana && a.custo && a.custo.virar).length;
}
M.ordemPassos = (e: Estado, passos: any[]) => {
  const vida = (p: any) => +(M.atvDe(e, e.objs[p.id])[p.k]?.custo?.vida || 0);
  const custa = passos.reduce((s, p) => s + vida(p), 0);
  if (!custa || !passos.length) return passos;
  const J = e.jogs[e.objs[passos[0].id].ctrl];
  if (J.vida > custa + passos.length) return passos;   // cada passo tira no máximo 1 a mais (Talisman, painland, City of Brass)
  return [...passos].sort((x, y) => +!vida(x) - +!vida(y));
};
M.pagarComPlano = (e: Estado, j: number, custo: Custo, opc: any = {}) => {
  const pl = M.planoMana(e, j, custo, opc);
  if (!pl) return false;
  for (const p of M.ordemPassos(e, pl.passos)) M.ativarMana(e, j, p.id, p.k, p.escolha, p.para);
  const C0 = { ...e.jogs[j].reserva }, pg = M.pagarDaReserva(e.jogs[j].reserva, custo, opc);
  e.jogs[j].reserva = pg.resto; if (e.jogs[j].marcada) M.gastaMarcada(e, j, null, C0, pg.resto); M.perderVida(e, j, pg.vida, { pago: true });
  return true;
};
// improvisar: M.improvisa em estado/lembrancas.ts (palavra-chave, permanente que dá — Inspiring Statuary — e 'the next spell' — Archway of Innovation)
// convocar na mágica o: a palavra-chave dela ou a dada por uma permanente sua ("Noncreature spells you cast have
// convoke", Caetus, Sea Tyrant of Segovia; 702.51): vale já ao pagar (601.2f), como o improvisar acima
M.convoca = (e: Estado, j: number, o: Obj) => M.temKw(e, o, 'convocar') || M.kwDaProxima(e, j, o, 'convocar') || e.campo.some(id => {
  const p = e.objs[id];
  return p.ctrl === j && (M.dadoDe(e, p).est || []).some((s: any) => s.modo === 'continuo' && s.afeta && s.afeta.zona === 'pilha'
    && (s.kw || []).some((x: { k: string }) => x.k === 'convocar') && deZonaOk(o, s.afeta.conjurada)
    && M.bate(e, o, { ...s.afeta, ctrl: undefined, zona: o.zona, conjurada: undefined }, { voce: j, este: id }));
});
// "Spells you cast from exile have convoke" (Hoarding Broodlord, Party Thrasher): afeta.conjurada = a zona de onde vem; ao pagar
// (601.2f) a carta pode ainda estar na zona de origem (podeConjurar) ou já na pilha (pil.de / conjDe)
const deZonaOk = (o: Obj, z: unknown) => typeof z !== 'string' || (o.zona === 'pilha' ? (o.pil && o.pil.de) || o.conjDe : o.zona) === z;
// "Spend only mana of the chosen color to activate this ability" (Throne of Eldraine): o genérico vira símbolos da cor
M.daCor = (o: Obj, a: Ativada, c: Custo) => a.soCorEscolhida && c.g ? { ...c, g: 0, p: [...(c.p || []), ...Array(c.g).fill(o.escolha?.cor || 'C')] } : c;
// "If you tap a permanent for mana, it produces three times as much of that mana instead" (Nyxbloom Ancient; Mana Reflection:
// twice): substituição (614.1a) da mana que a própria habilidade produz, est multiplicaMana {afeta 'voce', qtd, f?: só o virado que bate
// em f, Virtue of Strength: "a basic land"}. Duas ou mais
// se multiplicam (616.1: a ordem não muda o total). Os gatilhos de mana (605.1b, Mana Flare) somam depois, sem multiplicar.
M.multiplicarMana = (e: Estado, j: number, pac: Mana[], virado?: Obj) => {
  let vezes = 1;
  for (const id of M.indiceCampo(e).est) {
    const F = e.objs[id]; if (!F || F.zona !== 'campo' || F.ctrl !== j) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'multiplicaMana' && s.afeta === 'voce' && Number.isInteger(s.qtd) && s.qtd > 1
      && (!s.f || (!!virado && M.bate(e, virado, s.f, { voce: j, este: id })))) vezes *= s.qtd;
  }
  return vezes === 1 ? pac : pac.map(p => { const n = { ...p }; for (const c of TIPOS) n[c] *= vezes; return n; });
};
// "add X mana in any combination of colors / of {R} and/or {G}" (Cascading Cataracts, Selvala, Relic of Sauron; CR 106.1a):
// cada mana escolhe a sua cor. Os pacotes são as distribuições de q manas entre as cores cs (campo combinar da op mana), somadas a base;
// sem combinar as q saem todas numa cor só. Com q grande a lista explode: ficam as de até m cores distintas (m o maior
// que cabe em TETO_COMB), em ordem de menos cores para mais — custo com mais cores que isso não é o caso comum.
const TETO_COMB = 126;
const binom = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
// diferentes ("two mana of different colors", Interplanar Beacon, Firemind Vessel): as q cores distintas entre si, cada uma 1 (106.1a)
const escolhas = (cs: string[], q: number): string[][] => q <= 0 ? [[]] : cs.flatMap((c, i) => escolhas(cs.slice(i + 1), q - 1).map(r => [c, ...r]));
// na resolução: as q cores escolhidas uma a uma (diferentes: a já escolhida sai das opções; sem opção sobrando, para)
M.coresCombinar = (cs: string[], q: number, dif: boolean, escolher: (op: string[]) => string): string[] => {
  const vs: string[] = [];
  for (let i = 0; i < q; i++) { const op = dif ? cs.filter(c => !vs.includes(c)) : cs; if (!op.length) break; vs.push(op.length === 1 ? op[0] : escolher(op)); }
  return vs;
};
M.pacCombinar = (cs: string[], q: number, base: Mana = M.zeroMana(), diferentes = false): Mana[] => {
  if (diferentes) return escolhas(cs, q).map(r => { const n = { ...base }; for (const c of r) n[c] += 1; return n; });
  const k = cs.length, conta = (m: number) => { let t = 0; for (let i = 1; i <= Math.min(m, k, q); i++) t += binom(k, i) * binom(q - 1, i - 1); return t; };
  let m = Math.min(k, q); while (m > 1 && conta(m) > TETO_COMB) m--;
  const out: Mana[][] = Array.from({ length: m + 1 }, () => []);
  const vai = (i: number, resto: number, atual: Mana, usadas: number) => {
    if (usadas > m) return;
    if (i === k - 1) { const n = { ...atual }; if (resto > 0) { n[cs[i]] += resto; usadas++; } if (usadas <= m) out[usadas].push(n); return; }
    for (let v = resto; v >= 0; v--) { const n = { ...atual }; n[cs[i]] += v; vai(i + 1, resto - v, n, usadas + (v > 0 ? 1 : 0)); }
  };
  vai(0, q, { ...base }, 0);
  return out.flat();
};

// (saiu de mana.ts: teto de tamanho)
// depois de pagar com reservaCom: resto = o que sobrou de tudo; a restrita sai primeiro, o resto volta à reserva comum
M.acertarRestrita = (e: Estado, j: number, para: Obj | null, resto: Mana) => {
  const rs = M.restritaPara(e, j, para), J = e.jogs[j];
  if (!rs.length) { J.reserva = resto; return; }
  const R = { ...resto }, comum = J.reserva;
  for (const c of TIPOS) {
    let sobraRes = Math.max(0, R[c] - comum[c]);                      // o que sobrou além da comum é restrita
    for (const r of rs) { const k = Math.min(r.m[c], sobraRes); sobraRes -= k; r.m[c] = k; }
    R[c] = Math.min(R[c], comum[c]);
  }
  J.restrita = J.restrita.filter((r: ManaRestrita) => soma(r.m) > 0);
  J.reserva = R;
};
