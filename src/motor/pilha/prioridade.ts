// src/motor/pilha/prioridade.ts — parte de pilha.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Ativada, type Ctx, type Estado, type Filtro, type Mana, type Obj, type PalavraChave, type Ref } from '../nucleo';
import { alvosUsados, alvosUsadosDe } from './alvos';
import { daAventura, modalTopo, permDe, permVida, porAftermath, porPreparo, porPrevisao, porTrama } from './conjurar';
import { candSac, custoFisicoOk, plano } from './custos';
import { minAlvo } from './escolher';
import { reducaoAlvo, temReducaoMira } from './pagar';
import { flashDe, permTopo, permissoes, porFuga } from './permissoes';
export { ehExtraEsc, pacotesEsc, restritaEsc } from './manaesc';   // a mana com escolha saiu para manaesc.ts; pilha.ts importa daqui

M.podeVangloriar = (e: Estado, o: Obj, k: number) => {
  // entrou atacando não atacou (508.4)
  if (!(e.turno.ataques || []).some((r: Ref & { entrou?: boolean }) => r.id === o.id && r.ts === o.ts && !r.entrou)) return false;
  const u = (o.vang || {})[k], usou = u && u.t === e.turno.n ? u.n : 0;
  return usou < (e.turno.ativo === o.ctrl && M.estSeu(e, o.ctrl, 'vangloriarDuas') ? 2 : 1);
};
M.podeAtivar = (e, j, o, k) => {
  const d = M.dadoDe(e, o), a = M.atvDe(e, o)[k]; if (!a || a.deMana || o.ctrl !== j || o.zona !== (a.zona || 'campo')) return false;
  if (M.ativBloqueada(e, o, a)) return false;   // Linvala, Myrel (602.5); fora do campo só se o filtro disser a zona (Pithing Needle, Overwhelming Splendor)
  if (!M.atvSeOk(e, a, o) || (modalTopo(a as any) && !M.modosBastam(e, j, a as any))) return false;   // 602.5b; Breya
  if ((d.falta || []).some((s: string) => s.startsWith('Cost'))) return false;   // custo que o conversor não leu: não ativa errado
  if (!M.custoSuportado(a.custo) || !(a.fx && a.fx.length) || !M.fxSuportado(a.fx, { topo: modalTopo(a as any) })) return false;   // modal: 602.2b → 601.2b
  if (a.lealdade !== undefined) {   // CR 606.3: feitiço (ou instantânea: M.lealInstantanea, Teferi), uma por turno por permanente (Oath of Teferi: duas)
    if (!M.lealPode(e, o, j)) return false;   // estado/leituras.ts
    const cl = M.custoLeal(a, 0); if (cl < 0 && (o.marc.loyalty || 0) < -cl) return false;
  } else if (a.vel === 'feitico' && !M.velFeitico(e, j) && !(a._equipar && e.turno.ativo === j && M.estSeu(e, j, 'equiparComoInstantanea'))) return false;   // Forge Anew: no seu turno, equipar na velocidade de instantânea
  if (a.limite === 'umaSo' ? (o.usos || {})[k] !== undefined : a.limite === 'umaPorTurno' && (o.usos || {})[k] === e.turno.n) return false;   // umaSo: Exhaust
  if (a.limite === 'vangloriar' && !M.podeVangloriar(e, o, k)) return false;   // 702.142a
  if (a._nivel && (o.nivel || 1) !== a._nivel - 1) return false;      // CR 716.2a: só do nível N−1
  if (a._soltar && !o.anexo) return false;                            // reconfigurar: soltar só se anexada (702.151a)
  if (!custoFisicoOk(e, j, o, a.custo, { daMao: a.custo.descartarEste ? o.id : undefined })) return false;
  const xAlvo = M.listarXAlvo(e, j, o, a); if (xAlvo && !xAlvo.length) return false; const xMana = xAlvo && a.custo.mana && a.custo.mana.x ? xAlvo[0] : 0, ctx = { voce: j, este: o.id, ...M.descPorAlvo(a.custo), ...(a.custo.sacrificar && a.custo.sacrificar.qtd === 'X' ? { x: candSac(e, j, a.custo, o.id).length } : a.lealdade === '-X' ? { x: M.listarXLealdade(e, j, o, a)[0] } : xAlvo ? { x: xAlvo[0] } : {}) };   // "Sacrifice X": o maior X possível
  for (const i of alvosUsadosDe(a as any, modalTopo(a as any) ? [] : a.fx)) {   // alvoJogador também: sem jogador legal não ativa (602.2b)
    const al = (a.alvos || [])[i]; if (!al || !M.alvoSuportado(al)) return false;
    if (minAlvo(al) > 0 && !M.temAlvos(e, al, ctx, minAlvo(al))) return false;   // alvo que depende do {X}: o ctx já traz o 1º X viável (xAlvo.ts)
  }
  if (a.custo.mana) {
    const ex = a.custo.virar || a.custo.sacrificar === 'este' || (a.custo.sacrificar && a.custo.sacrificar.comEste) || a.custo.devolver === 'este' ? [o.id] : [];
    let mana = M.custoAtv(e, o, a);
    const red = mana && mana.g && temReducaoMira(e, j, a) ? reducaoAlvo(e, j, alvosUsados(a.fx).map(i => M.alvosPossiveis(e, a.alvos[i], ctx)), a).g : 0;   // Hojo: pode mirar uma que dá o desconto
    if (red) mana = { ...mana, g: Math.max(0, mana.g - red) };
    if (!plano(e, j, mana, xMana, ex, { ...o, hab: { fonte: o.id } } as any)) return false;   // a habilidade paga com mana restrita 'ouHabilidade'
  }
  return true;
};

// ---------- prioridade (CR 117) ----------
M.temPrioridadeNoPasso = (passo: string) => passo !== 'desvirar' && passo !== 'limpeza';   // CR 502.4, 514.3
M.proxVivo = (e: Estado, j: number) => { const n = e.jogs.length; let p = j; do p = (p + 1) % n; while (e.jogs[p].saiu && p !== j); return p; };

// opções de quem tem prioridade. O núcleo só pergunta quando há algo além de passar e virar mana.
// segundo dividido (CR 702.61): uma mágica com ela na pilha (cópia também tem: 707.2)
M.segundoDividido = (e: Estado) => e.pilha.some(id => {
  const o = e.objs[id]; return !o.hab && (M.dadoDe(e, o).kw || []).some((x: PalavraChave) => x.k === 'segundoDividido'); });
// soAcao (T49 p4): quem só quer saber se há jogada além de passar/mana (o laço de prioridade) — sem jogada, volta sem
// as opções de mana (o laço passa sem olhá-las); com jogada, a lista vem inteira
M.opcoesPrioridade = (e, j, soAcao = false) => {
  M.memo = {};                                                        // nada muda enquanto lista: fontes de mana uma vez só
  try { return M.lote(() => opcoes(e, j, soAcao)); } finally { M.memo = null; }
};
function opcoes(e: Estado, j: number, soAcao = false) {
  const J = e.jogs[j], ops: any[] = [{ a: 'passar' }];
  if (M.segundoDividido(e)) {                                         // CR 702.61a: com ela na pilha, só habilidade de mana (e ação especial: prever, 702.61b)
    for (const id of J.zonas.mao) if (M.podePrever(e, j, e.objs[id])) ops.push({ a: 'prever', id });
    for (const f of M.fontesDeMana(e, j)) f.pacotes.forEach((p: Mana, k: number) => ops.push({ a: 'mana', id: f.id, k: f.k, escolha: k }));
    ops.push(...M.manaEscOps(e, j));
    return ops;
  }
  if (e.pilha.some(id => { const o = e.objs[id]; return o && !o.hab && M.temKw(e, o, 'segundoDividido'); })) {   // 702.61a: só mana (e passar) enquanto a mágica com segundo dividido está na pilha
    for (const f of M.fontesDeMana(e, j)) f.pacotes.forEach((p: Mana, k: number) => ops.push({ a: 'mana', id: f.id, k: f.k, escolha: k }));
    ops.push(...M.manaEscOps(e, j));
    return ops;
  }
  if (M.velFeitico(e, j) && J.terrenos < M.terrenosPorTurno(e, j))      // CR 305.2 (+ 305.2a)
    for (const id of J.zonas.mao) {
      if (M.temTipo(e, e.objs[id], 'Land')) ops.push({ a: 'terreno', id });
      if (M.faceTerreno(e, e.objs[id])) ops.push({ a: 'terreno', id, face: 0 });   // modal: joga a face de terreno (712.9)
    }
  const doCem: number[] = M.cemiteriosComPermissao(e, j);   // o seu; "from any graveyard": todos (pilha/permissoes.ts)
  const G = J.zonas.grimorio, doTopo = G.length && permTopo(e, j) && M.podeJogarDe(e, j, e.objs[G[G.length - 1]]) ? [G[G.length - 1]] : [];   // Courser, Oracle of Mul Daya
  for (const id of J.zonas.mao) if (M.podePrever(e, j, e.objs[id])) ops.push({ a: 'prever', id });   // 702.143a: no seu turno, com prioridade
  for (const id of J.zonas.mao) if (M.podeTramar(e, j, e.objs[id])) ops.push({ a: 'tramar', id });   // 702.170a: como feitiço
  for (const id of J.zonas.mao) if (M.podeSuspender(e, j, e.objs[id])) ops.push({ a: 'suspender', id });
  for (const id of e.campo) { const o = e.objs[id]; if (o.faceBaixo && M.podeVirarParaCima(e, j, o)) ops.push({ a: 'virarParaCima', id }); }   // 116.2b: a qualquer momento com prioridade
  for (const id of J.zonas.mao) { const k = M.podeConjurarVirada(e, j, e.objs[id]); if (k) ops.push({ a: 'conjurar', id, baixo: k }); }   // 702.37c / 702.168a: virada para baixo por {3}
  for (const id of e.campo) { const o = e.objs[id]; if (o.portas && o.ctrl === j) for (const k of ['e', 'd']) if (M.podeDestrancar(e, j, o, k)) ops.push({ a: 'destrancar', id, porta: k }); }   // 116.2m   // 702.62a: quando poderia conjurá-la
  const doExilio = J.zonas.exilio.filter(id => daAventura(e, j, e.objs[id]) || porPreparo(e, j, e.objs[id]) || porPrevisao(e, j, e.objs[id]) || porTrama(e, j, e.objs[id]));
  const doExPerm = permissoes(e, j).some(p => p.s.de === 'exilio') ? e.jogs.flatMap(J2 => J2.zonas.exilio).filter(id => !doExilio.includes(id) && !M.permJogar(e, j, e.objs[id]) && !!permDe(e, j, e.objs[id])) : [];   // Valgavoth: as exiladas por ele, de qualquer exílio
  if (M.velFeitico(e, j) && J.terrenos < M.terrenosPorTurno(e, j))
    for (const id of [...doCem, ...doTopo, ...doExPerm, ...doExilio, ...M.terrenosMayhem(e, j, doCem)]) if (M.temTipo(e, e.objs[id], 'Land') && (daAventura(e, j, e.objs[id]) || M.ehMayhemTerreno(e, j, e.objs[id]) || M.podeJogarDe(e, j, e.objs[id], true))) ops.push({ a: 'terreno', id });   // 715.4: terreno com aventura (Midgar) se joga do exílio
  const doFlash = doCem.length ? [] : J.zonas.cemiterio.filter(id => flashDe(e, e.objs[id]) || porFuga(e, j, e.objs[id]) || porAftermath(e, j, e.objs[id], 0) || M.porPerturbar(e, j, e.objs[id], 0));   // recapitular (702.34), fuga (702.138), aftermath (702.127)
  // permissões de efeito (op jogar): o que não está na mão/comando/cemitério já listados; terreno com permissão de jogar
  const ja = new Set([...J.zonas.mao, ...J.zonas.comando, ...doCem, ...doTopo, ...doExilio, ...doExPerm, ...doFlash]), doPerm: number[] = [];
  for (const p of e.permJogar || []) { const o = e.objs[p.id]; if (p.j === j && o && o.ts === p.ts && !ja.has(p.id) && o.zona !== 'campo' && o.zona !== 'pilha') { ja.add(p.id); doPerm.push(p.id); } }
  if (M.velFeitico(e, j) && J.terrenos < M.terrenosPorTurno(e, j))
    for (const id of doPerm) { const p = M.permJogar(e, j, e.objs[id]); if (p && !p.soConjurar && M.temTipo(e, e.objs[id], 'Land')) ops.push({ a: 'terreno', id }); }
  for (const id of [...J.zonas.mao, ...J.zonas.comando, ...doCem, ...doTopo, ...doExilio, ...doExPerm, ...doFlash, ...doPerm])
    for (const face of M.facesParaConjurar(e, j, e.objs[id]))
      if (!desistiu(e, id, 'c' + (face ?? ''))) {   // desistiu (custo não fechou): não volta nesta etapa. 118.9: o alternativo é opcional,
        const op: any = face === undefined ? { a: 'conjurar', id } : { a: 'conjurar', id, face };
        if (M.podeConjurar(e, j, e.objs[id], face)) ops.push(op);   // cada jeito de pagar vale sozinho (Nulldrifter: o {7} sem a evocação)
        if (M.vidaConj(e, j, e.objs[id], face) && !permVida(e, j, e.objs[id])) { if (M.podeConjurar(e, j, e.objs[id], face, { semVida: true })) ops.push({ ...op, semVida: true }); }
        else if (M.altManaConj(e, j, e.objs[id], face) && M.podeConjurar(e, j, e.objs[id], face, { normal: true })) ops.push({ ...op, normal: true }); if (M.altCaroConj(e, j, e.objs[id], face) && M.podeConjurar(e, j, e.objs[id], face, { altCaro: true })) ops.push({ ...op, altCaro: true });   // 118.9: alternativo de permanente (alt-caro.ts)
      }
  for (const id of [...e.campo, ...e.emblemas || []]) {   // + emblema com habilidade ativada (114.4: Karn −7), na zona de comando
    const o = e.objs[id]; if (o.ctrl !== j) continue;
    M.atvDe(e, o).forEach((a, k) => { if (!a.deMana && !desistiu(e, id, k) && M.podeAtivar(e, j, o, k)) ops.push({ a: 'ativar', id, k }); });
  }
  // habilidade ativada da mão (atv zona 'mao': canalizar, Trumpeting Carnosaur); do cemitério logo abaixo
  for (const id of [...J.zonas.mao, ...J.zonas.comando]) {   // da zona de comando: ninjutsu de comandante (702.49d)
    const o = e.objs[id], l = M.atvDe(e, o);
    // só a que tira a carta da mão no custo: sem isso (banco antes da correção 15) ativaria de graça sem parar ninjutsu: a carta sai da mão ao resolver (e o custo devolve um atacante)
    for (let k = 0; k < l.length; k++) if (l[k].zona === o.zona && !l[k].deMana && (l[k].custo.descartarEste || l[k].custo.exilarEste || l[k]._ninjutsu || M.poeDaMao(e, id, l[k])) && M.podeAtivar(e, j, o, k)) ops.push({ a: 'ativar', id, k });
  }
  // do cemitério (CR 602.2): a que exila a própria carta no custo (eternizar, Kheru Goldkeeper, bis 702.141a) ou, com custo de
  // mana (ou de sacrificar outras: Jarad; ou de energia: Salvation Colossus), a que tira a carta de lá ao resolver (desenterrar, Drownyard Temple) se não há outra dela na pilha — não repete sem parar
  for (const id of J.zonas.cemiterio) {
    const o = e.objs[id], l = M.atvDe(e, o);
    const naPilha = () => e.pilha.some(p => e.objs[p].hab && e.objs[p].hab.fonte === id);
    for (let k = 0; k < l.length; k++) if (l[k].zona === 'cemiterio' && !l[k].deMana && l[k].custo && (l[k].custo.exilarEste || ((l[k].custo.mana || l[k].custo.energia || (l[k].custo.sacrificar && l[k].custo.sacrificar !== 'este')) && !naPilha())) && M.podeAtivar(e, j, o, k)) ops.push({ a: 'ativar', id, k });
  }
  const esc = M.manaEscOps(e, j);
  if (soAcao && ops.length === 1 && !esc.length) return ops;          // só passar: as de mana não mudam a decisão (manaEsc conta como jogada)
  for (const f of M.fontesDeMana(e, j)) f.pacotes.forEach((p: Mana, k: number) => ops.push({ a: 'mana', id: f.id, k: f.k, escolha: k }));
  ops.push(...esc);
  return ops;
}

// um passo do laço de prioridade; devolve true se perguntou ou mudou algo
M.passoPrioridade = (e: Estado) => {
  const T = e.turno;
  if (!T.prio) T.prio = { j: T.ativo, n: 0 };                          // CR 117.3a: o ativo recebe primeiro
  const P = T.prio, vivos = M.vivos(e).length;
  if (e.jogs[P.j].saiu) P.j = M.proxVivo(e, P.j);
  if (P.n >= vivos) {                                                 // CR 117.4: todos passaram em sequência
    if (e.pilha.length) { M.loteMesmo(e, false); M.resolverTopo(e); P.j = T.ativo; P.n = 0; if (e.jogs[P.j].saiu) P.j = M.proxVivo(e, P.j); return 'resolveu'; }
    return 'fim';                                                     // pilha vazia: acaba a etapa
  }
  const ops = M.opcoesPrioridade(e, P.j, true);
  if (M.temJogada(ops) || M.esperaHumano(e, P.j)) { e.perg = { j: P.j, tipo: 'acao', ops: M.opsEspera(e, P.j, ops) }; return 'perg'; }
  M.passar(e);
  return 'passou';
};
M.passar = (e: Estado) => { const P = e.turno.prio; P.n++; P.j = M.proxVivo(e, P.j); };
// desistiu de ativar (o custo não fechou depois de escolher os alvos: o desconto do Professor Hojo depende do alvo): a mesma
// habilidade não volta à lista nesta etapa, senão a IA escolhe de novo para sempre
const desistiu = (e: Estado, id: number, k: number | string) => !!e.turno.desist && e.turno.desist.includes(id + ':' + k + ':' + e.turno.passo);
M.desisteAtivar = (e: Estado, j: number, o: Obj, k: number | string) => { M.log(e, e.jogs[j].nome, typeof k === 'string' ? 'desiste de conjurar' : 'desiste de ativar', o.n); (e.turno.desist ||= []).push(o.id + ':' + k + ':' + e.turno.passo); };
M.agiu = (e: Estado, j: number) => { const P = e.turno.prio; if (P) { P.n = 0; P.j = j; } };   // CR 117.3c: quem age recebe de novo
