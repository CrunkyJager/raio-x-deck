// src/motor/estado/compras.ts — comprar (CR 121), substituições de compra (614.1a), dragar (702.52) e milagre (702.94).
// Saiu de estado/jogo.ts em 01/12/2026 (ver MAPA.md).
import { M, type Estado, type Obj, type PalavraChave, type Perguntar, type Subst } from '../nucleo';
import { indice } from './dados';

const GAT_MILAGRE = { ev: 'compra', fx: [{ op: 'milagre' }] };
M.milagreDe = (e: Estado, o: Obj) => { const k = (M.dadoDe(e, o).kw || []).find((x: PalavraChave) => x.k === 'milagre' && x.custo);
  return k ? k.custo : null; };

// comprar (CR 121; grimório vazio → perde nas ABE, 704.5b). Quantas compras de fato (614.1a/614.5: "draw two instead", Bard)
// vale uma vez por compra; naoPrimeira: fora a 1ª da sua etapa de compra (504.1). As compras a mais não são substituídas de novo.
// Não mexe no estado (o processo com perguntas roda de novo): prim diz se a 1ª da etapa foi usada agora.
const contarCompras = (e: Estado, j: number, qtd: number) => {
  const J = e.jogs[j];
  let brutas = 0, usou = false;
  for (let i = 0; i < qtd; i++) {
    const prim = !usou && e.turno.passo === 'compra' && e.turno.ativo === j && J.primPasso !== e.turno.n;
    if (prim) usou = true;
    let mult = 1;
    if (e.turno.passo !== 'mulligan') for (const id of indice(e).sb) {
      const F = e.objs[id];
      for (const sb of M.dadoDe(e, F).subst || []) {
        if (sb.ev !== 'compra' || !sb.muda || !Number.isInteger(sb.muda.mult)) continue;
        if (sb.jog === 'voce' ? j !== F.ctrl : sb.jog === 'oponente' ? j === F.ctrl : sb.jog !== undefined && sb.jog !== 'qualquer') continue;
        if (sb.naoPrimeira && prim) continue;
        mult *= sb.muda.mult;
      }
    }
    brutas += mult;
  }
  return { brutas, usou };
};

// "if you would draw a card [while your library is empty], you win the game instead" (Laboratory Maniac, 614.1a): a 1ª
// substituição com emVez que vale (jog e condição vistos por quem a controla) troca esta compra pelos efeitos dela
// naoPrimeira: fora a 1ª da etapa de compra dele (Notion Thief); a mesma substituição não vale de novo na compra que ela criou (614.5)
const EM_CURSO = new Set<number>(), PRIMEIRA = (_j: number, _t: string, ops: any[]) => ops[0];   // sem ask (etapa de compra): a 1ª opção
const compraEmVez = (e: Estado, j: number, prim: boolean, ask?: any) => indice(e).sb.some(id => {
  if (EM_CURSO.has(id)) return false;
  const F = e.objs[id], c = { voce: F.ctrl, este: F.id, alvos: [], ilegal: {}, lki: {} };
  const deQuem = (x: Subst) => x.jog === 'voce' ? j === F.ctrl : x.jog === 'oponente' ? j !== F.ctrl : true;
  const s = (M.dadoDe(e, F).subst || []).find((x: Subst) => x.ev === 'compra' && x.emVez && deQuem(x) && !(x.naoPrimeira && prim) && M.condicao(e, x.se, c));
  if (!s) return false;
  EM_CURSO.add(id); try { for (const f of s.emVez) M.executar(e, f, c, ask || PRIMEIRA); } finally { EM_CURSO.delete(id); }
  return true;
});
// dragar (CR 702.52a): "se você fosse comprar uma carta, pode moer N cartas e devolver esta carta do cemitério à mão";
// 702.52b: não dá com menos de N cartas no grimório. Cada compra (já multiplicada) é uma pergunta 'dragar'
// ([comprar, dragar X…]). M.planoDragar pergunta TODAS antes de mexer no estado (regra do processo, pilha.ts): simula o
// grimório e o cemitério (a carta com dragar moída agora pode dragar na compra seguinte). Sem ask (mulligan, presente,
// masmorra): compra normal. Na execução a escolha é conferida de novo (moeu menos/outra zona: compra).
const ehDragar = (x: PalavraChave) => x.k === 'dragar' && Number.isInteger(x.n) && x.n > 0;
// dragar dado a cartas do cemitério por permanente (est continuo afeta {zona:'cemiterio'}; The Necrobloom: "Land cards in
// your graveyard have dredge 2"): as camadas não olham o cemitério, então lê aqui
const dragarDado = (e: Estado, o: Obj) => {
  for (const id of e.campo) { const p = e.objs[id];
    for (const s of M.dadoDe(e, p).est || []) if (s.modo === 'continuo' && s.afeta && typeof s.afeta === 'object' && s.afeta.zona === 'cemiterio') {
      const k = (s.kw || []).find(ehDragar); if (k && M.bate(e, o, s.afeta, { voce: p.ctrl, este: p.id })) return k.n; } }
  return 0; };
M.dragarDe = (e, o) => { const k = (M.dadoDe(e, o).kw || []).find(ehDragar);
  return k ? k.n : o.zona === 'cemiterio' ? dragarDado(e, o) : 0; };
M.temDragar = (e: Estado, j: number) => e.jogs[j].zonas.cemiterio.some(id => M.dragarDe(e, e.objs[id]) > 0);
M.planoDragar = (e: Estado, j: number, brutas: number, ask: Perguntar) => {
  if (!ask || !brutas || e.turno.passo === 'mulligan' || !M.temDragar(e, j)) return null;
  const J = e.jogs[j], g = J.zonas.grimorio, cem = J.zonas.cemiterio.filter(id => M.dragarDe(e, e.objs[id]) > 0), esc: any[] = [];
  let topo = g.length;                                              // g[topo-1] = a carta de cima que sobra na simulação
  for (let i = 0; i < brutas; i++) {
    const ops: any[] = [{ a: 'comprar' }];
    for (const id of cem) { const n = M.dragarDe(e, e.objs[id]); if (n <= topo) ops.push({ a: 'dragar', id, n }); }
    const r = ops.length > 1 ? ask(j, 'dragar', ops, { i }) : ops[0];
    if (r.a !== 'dragar') { esc.push(null); if (topo > 0) topo--; continue; }
    esc.push(r.id); cem.splice(cem.indexOf(r.id), 1);
    for (let k = 0; k < r.n; k++) { const id = g[topo - 1 - k]; if (M.dragarDe(e, e.objs[id]) > 0) cem.push(id); }
    topo -= r.n;
  }
  return esc;
};
M.planoCompra = (e: Estado, j: number, qtd: number, ask: Perguntar) => M.planoDragar(e, j, contarCompras(e, j, qtd).brutas, ask);

// opc.plano (M.planoCompra) ou opc.ask (pergunta aqui; opc.antes() roda depois das perguntas, antes de mexer: e.proc = null)
M.comprar = (e, j, qtd = 1, opc: any = {}) => {
  const J = e.jogs[j];
  const { brutas, usou } = contarCompras(e, j, qtd);
  const plano = opc.plano !== undefined ? opc.plano : M.planoDragar(e, j, brutas, opc.ask);
  if (opc.antes) opc.antes();
  if (usou) J.primPasso = e.turno.n;
  const feitas: number[] = [];   // as cartas compradas (comprar com revelar: Pact Weapon)
  for (let i = 0; i < brutas; i++) {
    const g = J.zonas.grimorio, dr = plano && plano[i] !== null && plano[i] !== undefined ? e.objs[plano[i]] : null;
    if (dr && dr.zona === 'cemiterio' && dr.dono === j && M.dragarDe(e, dr) > 0 && g.length >= M.dragarDe(e, dr)) {   // 702.52a/b
      const n = M.dragarDe(e, dr);
      M.log(e, J.nome, 'draga', dr.n, '(moe ' + n + ')');
      M.EFEITOS.moer.fx(e, { op: 'moer', quem: 'voce', qtd: n }, { voce: j, este: dr.id });
      if (dr.zona === 'cemiterio') M.mover(e, dr.id, 'mao');       // não é compra: não dispara 'compra' (702.52a)
      continue;
    }
    if (M.compraBarrada(e, j)) continue;                            // "can't draw more than one card each turn" (Narset, fx/extra.ts)
    if (e.turno.passo !== 'mulligan' && compraEmVez(e, j, usou && i === 0, opc.ask)) continue;
    if (!g.length) { J.comprouVazio = true; continue; }
    const id = g[g.length - 1];
    M.mover(e, id, 'mao'); feitas.push(id); e.objs[id].compT = { t: e.turno.n, ts: e.objs[id].ts };   // comprada neste turno (Sylvan Library)
    J.compT = { t: e.turno.n, n: (J.compT && J.compT.t === e.turno.n ? J.compT.n : 0) + 1 };
    // milagre (702.94a): a primeira compra do turno com milagre é revelada e o gatilho vai para a pilha; revelar é opcional,
    // mas não revelar só equivale a recusar a conjuração no gatilho (o "may cast" da resolução)
    if (J.compT.n === 1 && e.pend && e.turno.passo !== 'mulligan' && M.milagreDe(e, e.objs[id])) {
      const o = e.objs[id];
      e.pend.push({ fonte: id, ts: o.ts, ctrl: j, k: 'milagre', g: GAT_MILAGRE, n: o.n, face: null, ficha: null, lki: M.lkiDe(e, o), ev: { ev: 'compra', j } });
      M.log(e, J.nome, 'revela', o.n, '(milagre)');
    }
    // a 1ª compra na própria etapa de compra (Xyris: "except the first one they draw in each of their draw steps", 504.1)
    const etapa = e.turno.passo === 'compra' && e.turno.ativo === j;
    if (etapa) J.compEt = { t: e.turno.n, n: (J.compEt && J.compEt.t === e.turno.n ? J.compEt.n : 0) + 1 };
    if (M.evento) M.evento(e, { ev: 'compra', j, nT: J.compT.n, ...(etapa && J.compEt.n === 1 ? { primeiraEtapa: true } : {}) });
  }
  if (opc.revelar && feitas.length) M.log(e, J.nome, 'revela', feitas.map(id => e.objs[id].n).join(', '));   // comprar com revelar (Pact Weapon)
  return feitas;
};
/** quantas cartas j mói no lugar de q (614.1a): somas antes, depois multiplicações (The Water Crystal, Bruvac) */
M.moerTotal = (e: Estado, j: number, q: number): number => {
  if (!(q > 0)) return q;
  let soma = 0, mult = 1;
  for (const id of indice(e).sb) { const F = e.objs[id];
    for (const s of M.dadoDe(e, F).subst || []) {
      if (s.ev !== 'moer' || !M.substOk(s) || (s.jog === 'voce' ? j !== F.ctrl : s.jog === 'oponente' && j === F.ctrl)) continue;
      soma += s.muda.soma || 0; mult *= s.muda.mult || 1; } }
  return (q + soma) * mult;
};
/** "if an opponent would search a library, that player searches the top four cards of that library instead" (Aven Mindcensor, est
 *  oponentesBuscamTopo {qtd}): das cartas achadas, só as que estão entre as do topo do grimório de dono, para quem procura (j) */
M.soNoTopo = (e: Estado, j: number, dono: number, os: Obj[]): Obj[] => {
  let n = Infinity;
  for (const id of indice(e).est) { const F = e.objs[id]; if (F.ctrl === j) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'oponentesBuscamTopo') n = Math.min(n, s.qtd as number); }
  if (n === Infinity) return os;
  const topo = new Set(e.jogs[dono].zonas.grimorio.slice(-n)); return os.filter(o => topo.has(o.id));
};
