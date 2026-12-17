// src/motor/turno.ts (T43: migrado de motor2/turno.js) — começo do jogo e mulligan (CR 103), turno: fases e etapas (CR 500–514), jogar terreno (CR 305),
// ações baseadas em estado (CR 704 + Commander 903.9a/903.10a), jogador que sai (CR 800.4) e o ponto único de pergunta.
// O núcleo nunca decide: toda escolha vira e.perg = {j, tipo, ops, ctx}; M.responder(e, k) continua de onde parou.
import { M, type Estado, type Agente, type Estatica, type PalavraChave, type Pergunta, type Ref } from './nucleo';
type Aberto = { [campo: string]: any };   // turno: anim, temp, permJogar e ctrlEf ainda sem tipo próprio

// CR 500.1: inicial (desvirar, manutenção, compra), principal, combate (CR 506.1), principal, final (CR 512–514)
const PASSOS = ['desvirar', 'manutencao', 'compra', 'principal1', 'inicioCombate', 'atacantes', 'bloqueadores',
  'dano', 'fimCombate', 'principal2', 'final', 'limpeza'];
M.PASSOS = PASSOS;
const PRINCIPAL = new Set(['principal1', 'principal2']);
const COMBATE = new Set(['inicioCombate', 'atacantes', 'bloqueadores', 'dano', 'fimCombate']);
const faseDe = (p?: string) => p === undefined ? 'fim' : COMBATE.has(p) ? 'combate' : PRINCIPAL.has(p) ? p : ['desvirar', 'manutencao', 'compra'].includes(p) ? 'inicial' : 'final';   // CR 500.1
// "depois desta fase há uma fase de combate adicional [seguida de uma principal]" (500.8: a criada por último vem primeiro)
M.faseExtra = (e: Estado, fase: string, chave: unknown) => {
  const T = e.turno, l = T.extras = T.extras || [];
  const k = T.extraUlt && T.extraUlt.chave === chave ? T.extraUlt.pos + 1 : 0;   // outro efeito: vai na frente; o mesmo: logo depois da anterior
  l.splice(k, 0, fase); T.extraUlt = { chave, pos: k };
};

// ---------- laço ----------
// parar(e) opcional: para antes de cada volta do laço quando der verdadeiro (testes, "jogar até a etapa X")
// T49 p4: depois de um passar puro (117.3d: só a prioridade anda) o estado é o mesmo da última checagem, que não achou
// nada: as ABE e os gatilhos dariam o mesmo; conta a verificação (e.nAcao) e segue. soPassou vem do M.responder.
M.avancar = (e, parar, soPassou = false) => {
  if (!soPassou) M.loteMesmo(e, false);
  while (!e.perg && !e.fim) {
    if (parar && parar(e)) break;
    const T = e.turno;
    if (T.passo === 'mulligan') { M.loteMesmo(e, false); passoMulligan(e); soPassou = false; continue; }
    if (!T.feito) { M.loteMesmo(e, false); soPassou = false; T.feito = true; T.prio = null; acaoDoTurno(e); if (e.perg || e.fim) break; }
    if (soPassou && !(e.pend && e.pend.length)) { e.nAcao = (e.nAcao || 0) + 1; e.lote = []; }
    else {
      M.loteMesmo(e, false);
      M.abe(e); if (e.perg || e.fim) break;                            // CR 117.5: ações de estado antes da prioridade
      if (M.porGatilhos(e)) { if (e.perg || e.fim) break; continue; }  // CR 603.3b: gatilhos na pilha, depois as ABE de novo
      M.loteSegue(e);                                                  // daqui até a próxima mudança as leituras do lote valem (estado.ts); ABE sem mudança: as dela também
    }
    soPassou = false;
    if ((M.temPrioridadeNoPasso(T.passo) || (T.passo === 'limpeza' && e.pilha.length)) && !(T.prio && T.prio.acabou)) {
      const r = M.passoPrioridade(e);
      if (r !== 'passou' && r !== 'perg') M.loteMesmo(e, false);
      if (r === 'fim') T.prio.acabou = true; if (r === 'passou') soPassou = true;
      if (r !== 'fim') continue;
    }
    proximoPasso(e);
  }
  return e;
};
M.responder = (e, k, parar) => {
  const p = e.perg; if (!p) throw new Error('não há pergunta');
  if (!(k >= 0 && k < p.ops.length)) throw new Error(`resposta fora das opções (${p.tipo}): ${k}`);
  e.perg = null;
  const passou = p.tipo === 'acao' && p.ops[k].a === 'passar' && !p.proc;
  if (!passou) M.loteMesmo(e, false);
  if (p.proc) M.continuarProc(e, k);
  else RESP[p.tipo as keyof typeof RESP](e, p, p.ops[k]);
  return M.avancar(e, parar, passou);
};

// joga até o fim com agentes {j: (e, perg) => índice}
M.rodar = (e: Estado, agentes: Record<number, Agente>, { maxPerguntas = 200000 }: any = {}) => {
  M.avancar(e);
  let n = 0;
  while (e.perg && !e.fim) {
    if (++n > maxPerguntas) throw new Error('partida não termina (perguntas demais)');
    const ag = agentes[e.perg.j] || agentes[0];
    M.responder(e, ag(e, e.perg));
  }
  return e;
};

// ---------- mulligan (CR 103.5, London; 103.5c: em multijogador o 1º é grátis) ----------
function passoMulligan(e: Estado) {
  const vivos = e.jogs.map(j => j.i), n = e.jogs.length;
  if (!e.mull) {
    for (const j of vivos) M.comprar(e, j, 7);
    const ordem: any[] = []; for (let i = 0; i < n; i++) ordem.push((e.turno.primeiro + i) % n);
    e.mull = { decidindo: ordem, i: 0, querem: [] as any[], fundo: null };
  }
  const m = e.mull;
  if (m.fundo === null && m.i < m.decidindo.length) {
    const j = m.decidindo[m.i];
    if (e.jogs[j].mulls >= 7) { m.i++; return; }                    // mão vazia: não há o que tentar
    e.perg = { j, tipo: 'mulligan', ops: [{ a: 'manter' }, { a: 'mulligan' }] };
    return;
  }
  if (m.fundo === null && m.querem.length) {                        // todos declararam: quem pediu troca a mão
    for (const j of m.querem) {
      const J = e.jogs[j];
      for (const id of J.zonas.mao.slice()) M.mover(e, id, 'grimorio');
      M.embaralhar(e, J.zonas.grimorio); M.comprar(e, j, 7); J.mulls++;
    }
    m.decidindo = m.querem; m.querem = []; m.i = 0;
    return;
  }
  if (m.fundo === null) m.fundo = e.jogs.map(J => Math.max(0, J.mulls - (n > 2 ? 1 : 0)));
  const j = m.fundo.findIndex((x: number) => x > 0);
  if (j >= 0) {
    e.perg = { j, tipo: 'fundo', ops: e.jogs[j].zonas.mao.map(id => ({ a: 'fundo', id })) };
    return;
  }
  // CR 103.6a (Leylines): "se esta carta estiver na sua mão inicial, você pode começar o jogo com ela no campo" —
  // na ordem do turno, depois dos mulligans; cada jogador decide carta a carta (pergunta 'comecaNoCampo', o agente diz sim).
  // (Gemstone Caverns: só quem não é o primeiro, com marcador, e exila da mão — fx/extra.ts)
  if ((e.perg = M.perguntaInicial(e, m, n))) return;
  e.mull = null;
  Object.assign(e.turno, { n: 1, passo: 'desvirar', feito: false, passar: false }); e.jogs[e.turno.ativo].turnos = 1;   // 1º turno dele (Starting Town)
}

// ---------- ações do turno (não usam a pilha) ----------
function acaoDoTurno(e: Estado) {
  const T = e.turno, a = T.ativo, J = e.jogs[a];
  if (J.saiu) return;                                               // CR 800.4j: turno segue sem jogador ativo
  switch (T.passo) {
    case 'atacantes': case 'bloqueadores': case 'dano': M.acaoCombate(e); break;   // combate.js (CR 508–510)
    case 'desvirar':                                                // CR 502.1 (fases antes), 502.2–502.3
      J.terrenos = 0;
      if (e.faseados && e.faseados.length) M.fasearDentro(e, a);
      M.desvirarPermanentes(e, a);                                  // 502.3 (desvirar.ts: naoDesv, naoDesvira, maxDesvirar)
      // "desvire [filtro] que você controla durante a etapa de desvirar de cada outro jogador" (Unwinding Clock, Seedborn Muse)
      for (const id of M.indiceCampo(e).est) {
        const F = e.objs[id]; if (F.ctrl === a) continue;
        for (const s of M.dadoDe(e, F).est || []) {
          if (s.modo === 'desviraNoTurnoDeOutro' && s.afeta === 'este') { M.desvirarObj(e, F); continue; }   // Bender's Waterskin: só a própria
          if (s.modo !== 'desviraNoTurnoDeOutro' || !s.afeta || typeof s.afeta !== 'object' || !M.filtroOk(s.afeta)) continue;
          for (const o of M.objetosQue(e, { ...s.afeta, ctrl: 'voce', zona: 'campo' }, { voce: F.ctrl, este: F.id })) M.desvirarObj(e, o);
        }
      }
      break;
    case 'principal1':                                              // CR 714.3b: marcador de história nas sagas de quem joga
      for (const id of e.campo.slice()) { const o = e.objs[id]; if (o.ctrl === a && M.capitulos(M.dadoDe(e, o))) M.porHistoria(e, o, 1); }
      break;
    case 'compra':                                                  // CR 504.1; 103.8a só em 2 jogadores
      if (!(T.n === 1 && e.jogs.length === 2) && !M.estSeu(e, a, 'pularCompra')) {   // pularCompra: "Skip your draw step" (Necropotence)
        if (M.temDragar(e, a)) M.iniciarProc(e, { tp: 'compra', j: a, qtd: 1 });   // dragar (702.52a): pergunta antes de comprar
        else M.comprar(e, a, 1);
      }
      break;
    case 'limpeza': {                                               // CR 514.1 descarte até o máximo
      const sobra = J.zonas.mao.length - maoMax(e, a);
      if (sobra > 0) { e.perg = { j: a, tipo: 'descartar', ops: J.zonas.mao.map(id => ({ a: 'descartar', id })), ctx: { faltam: sobra } }; return; }
      limpar(e);
      break;
    }
  }
}
function limpar(e: Estado) {                                                // CR 514.2: dano sai, "até o fim do turno" acaba
  for (const id of e.campo) { const o = e.objs[id]; o.dano = 0; o.mortal = false; o.regen = null; if (o.ganhos && o.ganhos.gat) { o.ganhos = { ...o.ganhos, gat: undefined }; e.vCamada = (e.vCamada || 0) + 1; } if (o.cloneFim === 'turno') { o.clone = o.clone0 || null; o.clone0 = null; o.cloneFim = null; e.vCamada = (e.vCamada || 0) + 1; } if (o.ganhos && o.ganhos.atvT) o.ganhos = { ...o.ganhos, atvT: undefined }; if (o.anim && o.anim.some((a: Aberto) => a.fim === 'turno')) { o.anim = o.anim.filter((a: Aberto) => a.fim !== 'turno'); e.vCamada = (e.vCamada || 0) + 1; } }   // porta-ok: limpeza (514.2)
  // 'modificar' até o fim do turno (efeitos.ts) sai; o de dura 'sempre' (Witch's Mark: +1/+1 sem prazo, 611.2a) fica
  // enquanto o objeto (mesmo ts) estiver no campo. Array novo: o índice do somaTemp refaz.
  e.temp = (e.temp || []).filter((t: Aberto) => t.sempre && t.ids.some((x: Ref) => e.objs[x.id] && e.objs[x.id].ts === x.ts && e.objs[x.id].zona === 'campo'));
  if (e.permJogar && e.permJogar.length) e.permJogar = e.permJogar.filter((p: Aberto) => p.fim !== 'turno' && !M.acabouFimProx(e, p.fim) && e.objs[p.id] && e.objs[p.id].ts === p.ts);
  if (e.efTemp && e.efTemp.length) e.efTemp = e.efTemp.filter(t => t.fim !== 'turno' && !M.acabouFimProx(e, t.fim));   // até o fim do (próximo) turno
  if (e.ctrlEf && e.ctrlEf.some((c: Aberto) => c.fim === 'turno')) { e.ctrlEf = e.ctrlEf.filter((c: Aberto) => c.fim !== 'turno'); M.recalcCtrl(e); }   // controle até o fim do turno volta (Zealous Conscripts)
}
// tamanho máximo de mão (CR 402.2: 7) — Reliquary Tower e cia. (est maoMax) lidos aqui até as camadas da T18
function maoMax(e: Estado, j: number) {
  let m = 7;
  for (const id of e.campo) {
    const o = e.objs[id]; if (o.ctrl !== j) continue;
    for (const s of M.dadoDe(e, o).est || []) if (s.modo === 'maoMax' && s.afeta === 'voce') m = s.qtd === 'tudo' ? Infinity : Math.max(m, s.qtd);
  }
  for (const t of e.efTemp || []) if (t.ctrl === j) for (const s of t.est) if (s.modo === 'maoMax') m = s.qtd === 'tudo' ? Infinity : Math.max(m, s.qtd);   // Ancient Silver Dragon, emblema da Wrenn
  return m;
}
M.maoMax = maoMax;

const p0 = (p: Aberto, ativo: number) => p.fim === ativo ? ativo : undefined;
function proximoPasso(e: Estado) {
  const T = e.turno;
  M.esvaziarReservas(e);                                            // CR 106.4
  const pula = M.depoisDoPasso(e, T.passo);                         // 508.8 sem atacantes → fim do combate; 510.4 2ª etapa
  let i = pula ? PASSOS.indexOf(pula) : PASSOS.indexOf(T.passo) + 1;
  T.feito = false; T.prio = null;
  // fases extras (CR 500.8): a fase atual acabou → a próxima da fila; a fila vazia volta ao passo normal guardado
  if (faseDe(T.passo) !== faseDe(PASSOS[i]) && (T.extras && T.extras.length || T.volta)) {
    if (T.extras && T.extras.length) { if (!T.volta) T.volta = PASSOS[i] || 'fimTurno'; i = PASSOS.indexOf(T.extras.shift() === 'combate' ? 'inicioCombate' : 'principal2'); }
    else { i = T.volta === 'fimTurno' ? PASSOS.length : PASSOS.indexOf(T.volta); T.volta = null; }
  }
  if (i < PASSOS.length) {
    T.passo = PASSOS[i];
    if (T.passo === 'inicioCombate') T.combates = (T.combates || 0) + 1;   // "primeiro combate do turno" (Karlach, Genji Glove, Tifa)
    if (T.passo === 'final' && e.permJogar && e.permJogar.length) e.permJogar = e.permJogar.filter((p: Aberto) => !(p.fim && p.fim.final === T.ativo));   // "até o seu próximo passo final" (Inti): acaba quando ele começa
    M.evento(e, { ev: 'fase', passo: T.passo, ativo: T.ativo }); return;
  }
  // próximo turno: próximo jogador na ordem que ainda está no jogo (CR 800.4k)
  const n = e.jogs.length;
  let p = T.baseOrdem ?? T.ativo; T.baseOrdem = null;
  // turno extra (CR 500.7): o último criado vem primeiro; de quem saiu do jogo é pulado (800.4k); depois dele a ordem segue de onde estava (T.baseOrdem)
  while (e.turnosExtra && e.turnosExtra.length && (j => e.jogs[j].saiu || M.pulaTurnoExtra(e, j))(e.turnosExtra[e.turnosExtra.length - 1])) e.turnosExtra.pop();
  if (e.turnosExtra && e.turnosExtra.length) { T.baseOrdem = p; p = e.turnosExtra.pop(); }
  else do p = (p + 1) % n; while (e.jogs[p].saiu);
  T.ativo = p; T.n++; e.jogs[p].turnos = (e.jogs[p].turnos || 0) + 1; T.passo = 'desvirar'; T.radFeito = false; T.entraram = null; T.ataques = null; T.lim = null; T.disp = null; T.atvs = null; T.desist = null; T.sigs = null; T.extras = null; T.volta = null; T.combates = 0; T.extraUlt = null;
  if (e.permJogar && e.permJogar.length) e.permJogar = e.permJogar.filter((p: Aberto) => p.fim !== p0(p, T.ativo));   // "até o seu próximo turno"
  M.fimAtrasados(e);                                                // 603.7: "neste turno" que não disparou acaba
  M.fimProxTurno(e, p);   // "até o seu próximo turno" (611.2b): efeitos temporários e animar (fx/temporario.ts)
  M.evento(e, { ev: 'fase', passo: 'desvirar', ativo: p });
  if (T.n > e.cfg.maxTurnos) e.fim = { vencedor: null, motivo: 'limite de turnos' };
}

// ---------- ações de quem tem prioridade: M.opcoesPrioridade (pilha.js) ----------
M.acoesPrincipais = (e: Estado, j: number) => M.opcoesPrioridade(e, j);
// terrenos por turno: 1 + estáticas terraExtra de quem controla, ou de todos com afeta 'cadaJogador' (Rites of Flourishing)
function terrenosPorTurno(e: Estado, j: number) {
  let n = 1; for (const id of e.campo) {
    const o = e.objs[id], vale = (s: any) => s.afeta === 'cadaJogador' || (s.afeta === 'voce' && o.ctrl === j);
    for (const s of M.dadoDe(e, o).est || [])
      if (s.modo === 'terraExtra' && vale(s) && typeof s.qtd === 'number' && M.estSeOk(e, s, { voce: o.ctrl, este: o.id })) n += s.qtd;
  }
  for (const t of e.efTemp || []) if (t.ctrl === j) for (const s of t.est) if (s.modo === 'terraExtra') n += s.qtd;   // Explore: "neste turno"
  return n;
}
M.terrenosPorTurno = terrenosPorTurno;

// jogar terreno (CR 305.1: ação especial, não usa a pilha). "Entra virado" (CR 614.1c) e escolha ao entrar em
// M.decidirEntrada (efeitos.js), que pergunta pelo processo.
// Carta modal (712.9): P.face = a face de terreno escolhida, que entra para cima; conta como a jogada de terreno.
M.PROC.terreno = (e, P, ask) => {
  const j = P.j, o = e.objs[P.id];
  const terra = P.face === undefined ? M.temTipo(e, o, 'Land') : M.faceTerreno(e, o);
  const pj = M.permJogar(e, j, o);
  if (!(o.zona === 'mao' || (o.zona === 'exilio' && o.aventura === j) || (pj && !pj.soConjurar) || (!pj && M.podeJogarDe(e, j, o, true))) || (o.dono !== j && !pj && !(o.zona === 'exilio' && M.podeJogarDe(e, j, o, true))) || !terra) throw new Error('terreno ilegal');   // exílio da aventura: terreno com aventura (Midgar, 715.4)
  const plano = M.decidirEntrada(e, P.id, j, P.face === undefined ? {} : { face: P.face }, ask);
  e.proc = null;
  e.jogs[j].terrenos++;
  const de = o.zona;
  M.aplicarEntrada(e, plano);
  M.evento(e, { ev: 'jogaTerreno', id: o.id, j, de });            // CR 305.1: "jogar um terreno" (de: de onde; Shadow of the Goblin)
  M.agiu(e, j);                                                     // CR 117.3c
};
// etapa de compra com carta de dragar no cemitério: a compra é processo (todas as perguntas antes de mexer)
M.PROC.compra = (e, P, ask) => M.comprar(e, P.j, P.qtd, { ask, antes: () => { e.proc = null; } });
const jogarTerreno = (e: Estado, j: number, id: number, face?: number) =>
  M.iniciarProc(e, face === undefined ? { tp: 'terreno', j, id } : { tp: 'terreno', j, id, face });
M.jogarTerreno = jogarTerreno;

// ---------- respostas ----------
const RESP = {
  mulligan(e: Estado, p: Pergunta, op: any) { const m = e.mull; if (op.a === 'mulligan') m.querem.push(p.j); m.i++; },
  fundo(e: Estado, p: Pergunta, op: any) { M.mover(e, op.id, 'grimorio', { topo: false }); e.mull.fundo[p.j]--; },
  comecaNoCampo: (e: Estado, p: Pergunta, op: any) => M.respComeco(e, p, op),   // 103.6a (fx/extra.ts)
  exilarMao(e: Estado, p: Pergunta, op: any) { M.mover(e, op.id, 'exilio'); M.log(e, e.jogs[p.j].nome, 'exila', e.objs[op.id].n, 'da mão'); },
  acao(e: Estado, p: Pergunta, op: any) {
    if (op.a === 'passar') M.passar(e);
    else if (op.a === 'terreno') jogarTerreno(e, p.j, op.id, op.face);
    else if (op.a === 'mana') { M.ativarMana(e, p.j, op.id, op.k, op.escolha); M.agiu(e, p.j); }   // CR 605.3a
    else if (op.a === 'manaEsc') M.manaEsc(e, p.j, op.id, op.k, op.escolha);          // CR 605.3a com escolha no custo
    else if (op.a === 'conjurar') M.conjurar(e, p.j, op.id, op.face, op.baixo, op.semVida, op.normal);
    else if (op.a === 'ativar') M.ativar(e, p.j, op.id, op.k);
    else if (op.a === 'prever') M.prever(e, p.j, op.id);
    else if (op.a === 'tramar') M.tramar(e, p.j, op.id);
    else if (op.a === 'suspender') M.suspender(e, p.j, op.id);
    else if (op.a === 'virarParaCima') M.virarParaCima(e, p.j, op.id);   // 116.2b
    else if (op.a === 'destrancar') M.destrancar(e, p.j, op.id, op.porta);
  },
  descartar(e: Estado, p: Pergunta, op: any) {
    M.descartar(e, p.j, [op.id]);                                   // CR 514.1 (dispara 'descarta'; loucura vale)
    const f = p.ctx.faltam - 1;
    if (f > 0) e.perg = { j: p.j, tipo: 'descartar', ops: e.jogs[p.j].zonas.mao.map(id => ({ a: 'descartar', id })), ctx: { faltam: f } };
    else limpar(e);
  },
  lenda(e: Estado, p: Pergunta, op: any) { for (const id of p.ctx.ids) if (id !== op.id) M.mover(e, id, 'cemiterio'); },
  cmdZona(e: Estado, p: Pergunta, op: any) { if (op.a === 'comando') M.mover(e, p.ctx.id, 'comando'); },
};

// ---------- ações baseadas em estado (CR 704.3: todas de uma vez, repete até nada mudar) ----------
M.abe = e => {
  for (let volta = 0; volta < 100; volta++) {
    e.nAcao = (e.nAcao || 0) + 1;                                   // uma verificação = uma ação (704.3: tudo ao mesmo tempo)
    let mudou = false;
    // T49 p4: as leituras desta volta (criaturas, sagas, lendas, motores, bênção) dividem um lote enquanto nada muda;
    // a cada mudança (mudou, regenerar, par quebrado) o lote solta (sujo) e a leitura seguinte começa outro
    M.loteMesmo(e, true);
    const sujo = () => M.loteMesmo(e, false);
    // jogadores (CR 704.5a–c, 903.10a): perdem todos juntos
    const perdem: any[] = [];
    for (const J of e.jogs) {
      if (J.saiu) continue;
      if ((J.vida <= 0 || J.comprouVazio || J.veneno >= 10 || Object.values<any>(J.danoCmd).some(d => d >= 21)) && !M.naoPerde(e, J.i)) perdem.push(J.i);   // naoPerdeJogo: a condição fica, mas não perde (104.3)
      J.comprouVazio = false;
    }
    // permanentes (CR 704.5f, g, i) e fichas fora do campo (704.5d)
    const morrem: any[] = [], sagas: any[] = [], letal: any[] = [];
    M.lote(() => { for (const id of e.campo) {
      const o = e.objs[id];
      if (M.temTipo(e, o, 'Creature')) {
        const r = M.resistencia(e, o);
        if (r <= 0) morrem.push(id);                                   // CR 704.5f
        else if ((o.dano >= r || (o.mortal && o.dano > 0)) && !M.temKw(e, o, 'indestrutivel')) letal.push(id);   // 704.5g–h (destruída: o escudo de regeneração e a armadura de umbra valem, 701.15, 702.89)
      }
      if ((M.temTipo(e, o, 'Planeswalker') && (o.marc.loyalty || 0) <= 0) || M.batalhaSai(e, o)) morrem.push(id);   // 704.5i, 704.5v/w
    } });
    if (letal.length) sujo();
    for (const id of letal) if (M.salvaDestruir(e, e.objs[id])) mudou = true; else morrem.push(id);   // fora do lote: regenerar muda o estado
    // CR 704.5m/n: Aura presa a nada (ou a objeto ilegal) vai ao cemitério; Equipamento preso a nada ou a não-criatura
    // (ou que virou criatura, 301.5c) se solta e fica no campo
    for (const id of e.campo) {
      const o = e.objs[id];
      if (o.encJog !== undefined && !M.vivos(e).includes(o.encJog)) { morrem.push(id); continue; }   // 704.5m: Aura num jogador que saiu do jogo (800.4a)
      if (!o.anexo) continue;
      const t = M.anexadoA(e, o), aura = (M.dadoDe(e, o).sub || []).includes('Aura');
      if (o.concedida && (!t || !M.temTipo(e, t, 'Creature'))) {     // 702.103f: concedida solta (ou em ilegal) fica no campo e volta a ser criatura
        o.anexo = null; o.concedida = false; e.vCamada = (e.vCamada || 0) + 1; mudou = true; M.log(e, o.n, 'solta: volta a ser criatura (702.103f)'); continue;
      }
      if (aura ? !t || M.protegeDe(e, t, M.dadoDe(e, o)) : !t || !M.temTipo(e, t, 'Creature') || M.temTipo(e, o, 'Creature') || M.protegeDe(e, t, M.dadoDe(e, o))) {   // 702.16c-d: proteção solta a Aura/o Equipamento
        if (aura) morrem.push(id); else { o.anexo = null; e.vCamada = (e.vCamada || 0) + 1; mudou = true; }
      }
    }
    // CR 303.7a / 704.5y: mais de um Role do mesmo controlador no mesmo permanente → só o mais novo fica
    const roles = new Map<string, any>();
    for (const id of e.campo) {
      const o = e.objs[id]; if (!o.anexo || !(M.dadoDe(e, o).sub || []).includes('Role')) continue;
      const k = o.anexo.id + ':' + o.ctrl, v = roles.get(k);
      if (!v) { roles.set(k, o); continue; }
      if (v.ts < o.ts) { morrem.push(v.id); roles.set(k, o); } else morrem.push(id);
    }
    for (const id of e.campo) { const o = e.objs[id]; if (o.par && !M.parDe(e, o)) { delete o.par; e.vCamada = (e.vCamada || 0) + 1; sujo(); } }   // 702.95e: o par quebrou (não volta)
    // preparar: a cópia no exílio deixa de existir se a criatura saiu do campo ou não está mais preparada
    for (const J of e.jogs) for (const id of [...J.zonas.exilio]) { const c = e.objs[id]; if (c.copiaPrep && !M.prepValida(e, c)) { M.mover(e, id, 'cemiterio'); mudou = true; } }
    // CR 714.4: saga com história ≥ capítulo final e sem capítulo dela esperando ou na pilha é sacrificada
    if (mudou) sujo();
    M.lote(() => { for (const id of e.campo) {
      const o = e.objs[id], n = M.capitulos(M.dadoDe(e, o));
      if (!n || (o.marc.lore || 0) < n) continue;
      if ((e.pend || []).some(p => p.fonte === id && p.ts === o.ts) || e.pilha.some(h => { const x = e.objs[h].hab; return x && x.fonte === id && x.fonteTs === o.ts; })) continue;
      sagas.push(id);
    } });
    for (const id of [...new Set(morrem)]) { M.mover(e, id, 'cemiterio'); mudou = true; }
    for (const id of sagas) if (e.objs[id].zona === 'campo') { M.mover(e, id, 'cemiterio', { sac: true }); mudou = true; }   // 714.4: é sacrifício (701.21)
    for (const J of e.jogs) if (!J.saiu) { M.bencao(e, J.i); M.historia(e, J.i); }   // historia.ts: storied
    M.ligarMotores(e);                                                 // 702.179a: Start your engines!           // 702.131b: a bênção chega assim que há 10 permanentes (não é ABE, mas é o mesmo momento)
    if (M.abeMasmorras(e)) mudou = true;                             // 704.5t masmorra completada; 727.4 iniciativa de quem saiu
    // CR 704.5q: marcadores +1/+1 e −1/−1 se anulam
    for (const id of e.campo) { const m = e.objs[id].marc, a = Math.min(m['+1/+1'] || 0, m['-1/-1'] || 0); if (a) { m['+1/+1'] -= a; m['-1/-1'] -= a; mudou = true; } }
    while (e.fichasFora && e.fichasFora.length) {
      const o = e.objs[e.fichasFora.pop()];
      if (o && o.ficha && o.zona !== 'campo') { const l = M.listaDe(e, o), k = l.lastIndexOf(o.id); if (k >= 0) l.splice(k, 1); delete e.objs[o.id]; mudou = true; }
    }
    for (const j of perdem) { M.sair(e, j, 'perdeu'); mudou = true; }
    if (e.fim) return;
    if (M.regraMundo(e)) mudou = true;   // regra do Mundo (704.5k, estado/mundo.ts); abaixo a da lenda (704.5j): o controlador escolhe
    if (mudou) sujo();
    const lend: any = {};
    M.lote(() => { for (const id of e.campo) {
      const o = e.objs[id];
      const d = M.dadoDe(e, o), nm = o.clone ? d.n || o.n : o.n;      // o clone tem o nome copiado (707.2)
      if ((d.super || []).includes('Legendary')) (lend[o.ctrl + '|' + nm] = lend[o.ctrl + '|' + nm] || []).push(id);
    } });
    let dup = Object.values<any>(lend).find(l => l.length > 1);
    if (dup) {                                                        // "the legend rule doesn't apply to Slivers you control" (Sliver Gravemother): tira os isentos
      const isento = (id: number) => { const o = e.objs[id]; return M.indiceCampo(e).est.some((fid: number) => { const F = e.objs[fid];
        return F.ctrl === o.ctrl && (M.dadoDe(e, F).est || []).some((s: Estatica) => s.modo === 'semRegraLenda' && s.afeta && M.bate(e, o, { ...s.afeta, zona: 'campo' }, { voce: F.ctrl, este: F.id })); })
        || M.efTempVivos(e).some((t: any) => t.ctrl === o.ctrl && t.est.some((s: Estatica) => s.modo === 'semRegraLenda' && M.bate(e, o, { ...s.afeta, zona: 'campo' }, { voce: t.ctrl, este: -1 }))); };   // neste turno: Hall of Echoes
      dup = Object.values<any>(lend).map(l => l.filter((id: number) => !isento(id))).find(l => l.length > 1);
    }
    if (dup) { e.perg = { j: e.objs[dup[0]].ctrl, tipo: 'lenda', ops: dup.map((id: number) => ({ a: 'fica', id })), ctx: { ids: dup } }; return; }
    // comandante no cemitério/exílio desde a última checagem (CR 903.9a): o dono pode mandar ao comando
    while (e.entrouCemiterioOuExilio.length) {
      const id = e.entrouCemiterioOuExilio.shift(), o = e.objs[id];
      if (o && o.cmd && (o.zona === 'cemiterio' || o.zona === 'exilio') && !e.jogs[o.dono].saiu) {
        e.perg = { j: o.dono, tipo: 'cmdZona', ops: [{ a: 'comando' }, { a: 'ficar' }], ctx: { id } };
        return;
      }
    }
    if (!mudou) return;
  }
  throw new Error('ações de estado em laço');
};

// jogador sai do jogo (CR 800.4a): tudo que é dele sai; o que ele controla e não é dele vai ao exílio
M.sair = (e: Estado, j: number, motivo: string) => {
  const J = e.jogs[j];
  if (J.saiu) return; M.evento(e, { ev: 'perdeJogo', j });   // antes de sair: o encantado ainda está vivo (Curse of Vengeance)
  J.saiu = motivo || true; J.reserva = M.zeroMana();
  for (const id in e.objs) {
    const o = e.objs[id];
    if (o.dono === j) { const l = M.listaDe(e, o), k = l ? l.indexOf(o.id) : -1; if (k >= 0) l.splice(k, 1); delete e.objs[id]; }
    else if (o.ctrl === j && (o.zona === 'campo' || o.zona === 'faseado')) M.mover(e, o.id, 'exilio');
  }
  if (e.perg && e.perg.j === j) e.perg = null;
  M.log(e, J.nome, 'sai do jogo:', motivo);
  const v = M.vivos(e);
  if (v.length <= 1 && !(v.length && M.naoVence(e, v[0]))) e.fim = { vencedor: v.length ? v[0] : null, motivo: 'último na mesa', turno: e.turno.n };   // CR 104.2a
};
