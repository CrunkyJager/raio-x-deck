// src/motor/estado/jogo.ts — parte de estado.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Ctx, type Dado, type Estado, type Estatica, type Obj } from '../nucleo';
import { afeta, estTipoFiltro } from './base';
import { camadas, indice, presoA } from './dados';

// descartar (CR 701.9): o único caminho do descarte (efeito, custo, limpeza). Cada carta dispara 'descarta' {id, j, ts}
// e o lote todo 'descartaGrupo' {j, n, ids} (gatilho com grupo: "uma ou mais cartas", Marauding Mako).
// Loucura (702.35a): a carta vai para o exílio em vez do cemitério e o gatilho da loucura vai para a pilha.
// O exílio é opcional ("you may"), mas o motor sempre o escolhe: recusar a conjuração no gatilho põe a carta no cemitério
// (702.35a), o mesmo fim de não exilar, só que depois do gatilho resolver.
M.descartar = (e: Estado, j: number, ids: number[], opc: any = {}) => {   // opc {ask, efeito}: descarte por efeito (substituição com talvez)
  const feitas: any[] = [];
  for (const id of ids) {
    const o = e.objs[id]; if (!o || o.zona !== 'mao') continue;
    const lk = M.loucuraDe(e, o);                                    // da carta ou dada (Falkenrath Gorger)
    if (lk) {
      M.mover(e, id, 'exilio'); o.loucura = true;
      if (e.pend && e.turno.passo !== 'mulligan') e.pend.push({ fonte: id, ts: o.ts, ctrl: o.dono, k: 'loucura', g: GAT_LOUCURA, n: o.n, face: null, ficha: null, lki: M.lkiDe(e, o), ev: { ev: 'descarta', id, j, ts: o.ts } });
    } else M.mover(e, id, 'cemiterio', { ask: opc.ask, efeito: opc.efeito });
    feitas.push(id);
    M.evento(e, { ev: 'descarta', id, j, ts: o.ts });
  }
  if (feitas.length) { const J = e.jogs[j]; J.descT = { t: e.turno.n, n: (J.descT && J.descT.t === e.turno.n ? J.descT.n : 0) + feitas.length }; }   // conta descartadasNoTurno
  if (feitas.length) M.evento(e, { ev: 'descartaGrupo', j, n: feitas.length, ids: feitas });
  if (feitas.length) M.log(e, e.jogs[j].nome, 'descarta', feitas.map(id => e.objs[id].n).join(', '));
  return feitas;
};
const GAT_LOUCURA = { ev: 'descarta', fx: [{ op: 'loucura' }] };
// preparar (Secrets of Strixhaven): ficar preparada cria no exílio uma cópia da mágica de preparo (faces[0]) que o controlador
// pode conjurar enquanto a criatura estiver no campo e preparada; conjurar a desprepara. Já preparada: nada (não dobra).
M.preparar = (e: Estado, o: Obj) => {
  const c = o.ficha ? null : M.carta(o.n);
  if (o.preparada || o.zona !== 'campo' || !c || c.forma !== 'preparar' || !c.faces) return;
  o.preparada = true;
  const id = e.prox++;
  e.objs[id] = { id, n: o.n, dono: o.ctrl, ctrl: o.ctrl, zona: 'exilio', ts: ++e.ts, virada: false, dano: 0, marc: {}, doente: false, cmd: false, face: null, copiaPrep: { id: o.id, ts: o.ts } };
  e.jogs[o.ctrl].zonas.exilio.push(id);   // porta-ok: objeto novo no exílio (preparar)
  M.log(e, o.n, 'fica preparada');
};
// soulbond (CR 702.95): o.par = {id, ts, ctrl} dos dois lados. Pareadas enquanto as duas estiverem no campo, forem
// criaturas e o mesmo jogador (o que pareou) controlar as duas (702.95c/e); o turno.ts desfaz o par que quebrou (de vez).
M.parDe = (e: Estado, o: Obj) => {
  const p = o && o.zona === 'campo' && o.par; if (!p) return null;
  const q = e.objs[p.id];
  if (!q || q.zona !== 'campo' || q.ts !== p.ts || !q.par || q.par.id !== o.id || q.par.ts !== o.ts) return null;
  if (o.ctrl !== p.ctrl || q.ctrl !== p.ctrl || !M.temTipo(e, o, 'Creature') || !M.temTipo(e, q, 'Creature')) return null;
  return q;
};
M.parear = (e: Estado, a, b) => { a.par = { id: b.id, ts: b.ts, ctrl: a.ctrl }; b.par = { id: a.id, ts: a.ts, ctrl: a.ctrl }; e.vCamada = (e.vCamada || 0) + 1; M.log(e, a.n, 'pareada com', b.n); };
M.prepValida = (e: Estado, c) => { const o = c && c.copiaPrep && e.objs[c.copiaPrep.id]; return !!o && o.zona === 'campo' && o.ts === c.copiaPrep.ts && !!o.preparada; };
const GAT_MILAGRE = { ev: 'compra', fx: [{ op: 'milagre' }] };
M.milagreDe = (e: Estado, o: Obj) => { const k = (M.dadoDe(e, o).kw || []).find(x => x.k === 'milagre' && x.custo); return k ? k.custo : null; };

// comprar (CR 121; grimório vazio → perde nas ABE, CR 704.5b)
// Quantas compras de fato (CR 614.1a/614.5: "if you would draw a card, draw two instead", Bard, King of Dale) vale uma vez
// por compra; naoPrimeira: fora a 1ª da sua etapa de compra (504.1). As compras a mais não são substituídas de novo.
// Não mexe no estado (o processo com perguntas roda de novo): prim diz se a 1ª da etapa foi usada agora.
const contarCompras = (e: Estado, j: number, qtd) => {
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

// dragar (CR 702.52a): "se você fosse comprar uma carta, pode moer N cartas e devolver esta carta do cemitério à mão";
// 702.52b: não dá com menos de N cartas no grimório. Cada compra (já multiplicada) é uma pergunta 'dragar'
// ([comprar, dragar X…]). M.planoDragar pergunta TODAS antes de mexer no estado (regra do processo, pilha.ts): simula o
// grimório e o cemitério (a carta com dragar moída agora pode dragar na compra seguinte). Sem ask (mulligan, presente,
// masmorra): compra normal. Na execução a escolha é conferida de novo (moeu menos/outra zona: compra).
M.dragarDe = (e, o) => { const k = (M.dadoDe(e, o).kw || []).find(x => x.k === 'dragar' && Number.isInteger(x.n) && x.n > 0); return k ? k.n : 0; };
M.temDragar = (e: Estado, j: number) => e.jogs[j].zonas.cemiterio.some(id => M.dragarDe(e, e.objs[id]) > 0);
M.planoDragar = (e: Estado, j: number, brutas, ask) => {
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
M.planoCompra = (e: Estado, j: number, qtd, ask) => M.planoDragar(e, j, contarCompras(e, j, qtd).brutas, ask);

// opc.plano (M.planoCompra) ou opc.ask (pergunta aqui; opc.antes() roda depois das perguntas, antes de mexer: e.proc = null)
M.comprar = (e, j, qtd = 1, opc: any = {}) => {
  const J = e.jogs[j];
  const { brutas, usou } = contarCompras(e, j, qtd);
  const plano = opc.plano !== undefined ? opc.plano : M.planoDragar(e, j, brutas, opc.ask);
  if (opc.antes) opc.antes();
  if (usou) J.primPasso = e.turno.n;
  for (let i = 0; i < brutas; i++) {
    const g = J.zonas.grimorio, dr = plano && plano[i] !== null && plano[i] !== undefined ? e.objs[plano[i]] : null;
    if (dr && dr.zona === 'cemiterio' && dr.dono === j && M.dragarDe(e, dr) > 0 && g.length >= M.dragarDe(e, dr)) {   // 702.52a/b
      const n = M.dragarDe(e, dr);
      M.log(e, J.nome, 'draga', dr.n, '(moe ' + n + ')');
      M.EFEITOS.moer.fx(e, { op: 'moer', quem: 'voce', qtd: n }, { voce: j, este: dr.id });
      if (dr.zona === 'cemiterio') M.mover(e, dr.id, 'mao');       // não é compra: não dispara 'compra' (702.52a)
      continue;
    }
    if (!g.length) { J.comprouVazio = true; continue; }
    const id = g[g.length - 1];
    M.mover(e, id, 'mao');
    J.compT = { t: e.turno.n, n: (J.compT && J.compT.t === e.turno.n ? J.compT.n : 0) + 1 };
    // milagre (702.94a): a primeira compra do turno com milagre é revelada e o gatilho vai para a pilha; revelar é opcional,
    // mas não revelar só equivale a recusar a conjuração no gatilho (o "may cast" da resolução)
    if (J.compT.n === 1 && e.pend && e.turno.passo !== 'mulligan' && M.milagreDe(e, e.objs[id])) { const o = e.objs[id]; e.pend.push({ fonte: id, ts: o.ts, ctrl: j, k: 'milagre', g: GAT_MILAGRE, n: o.n, face: null, ficha: null, lki: M.lkiDe(e, o), ev: { ev: 'compra', j } }); M.log(e, J.nome, 'revela', o.n, '(milagre)'); }
    // a 1ª compra na própria etapa de compra (Xyris: "except the first one they draw in each of their draw steps", 504.1)
    const etapa = e.turno.passo === 'compra' && e.turno.ativo === j;
    if (etapa) J.compEt = { t: e.turno.n, n: (J.compEt && J.compEt.t === e.turno.n ? J.compEt.n : 0) + 1 };
    if (M.evento) M.evento(e, { ev: 'compra', j, ...(etapa && J.compEt.n === 1 ? { primeiraEtapa: true } : {}) });
  }
};
M.vivos = e => e.jogs.filter(j => !j.saiu).map(j => j.i);
// encantar jogador (303.4a, Curse): o jogador que a Aura ctx.este encanta (o.encJog; LKI se ela já saiu); undefined se nenhum
M.encantadoDe = (e: Estado, ctx: Ctx) => { const F = e.objs[ctx.este], L = ctx.lki && ctx.lki.este; const j = F && F.zona === 'campo' ? F.encJog : L ? L.encJog : undefined; return j !== undefined && M.vivos(e).includes(j) ? j : undefined; };
// a Aura encanta jogador? kw encantar {jog: 'jogador' | 'oponente'} ("Enchant player" / "Enchant opponent")
M.encantarJog = (d: Dado) => { const k = (d.kw || []).find(x => x.k === 'encantar'); return k && k.jog && !k.f ? k.jog : null; };

// ---------- controle (CR 613.1b, camada 2; 800.4) ----------
// e.ctrlEf: [{id, ts, j, fim}] na ordem em que foram criados (o mais novo vale, 613.7). fim: 'turno' (sai na limpeza),
// 'nunca' ou {id, ts, j} = "enquanto você controlar [a fonte]". o.ctrl0 = quem controlava antes do primeiro efeito
// (o mover zera). Mudou de controlador: enjoo (302.6) e sai do combate (506.4).
M.recalcCtrl = (e: Estado) => {
  for (let volta = 0; volta < 4 && e.ctrlEf; volta++) {
    const vivo = c => { const o = e.objs[c.id]; if (!o || o.ts !== c.ts || o.zona !== 'campo') return false;
      if (c.fim && typeof c.fim === 'object') { const F = e.objs[c.fim.id]; if (!F || F.ts !== c.fim.ts || F.zona !== 'campo' || F.ctrl !== c.fim.j) return false; }
      return true; };
    const antes = e.ctrlEf, ids = e.campo.filter(id => e.objs[id].ctrl0 !== undefined);   // quem já trocou de controlador (o efeito pode ter saído antes)
    e.ctrlEf = antes.filter(vivo);
    let mudou = false;
    for (const id of ids) {
      const o = e.objs[id]; if (!o || o.zona !== 'campo' || o.ctrl0 === undefined) continue;
      const ult = e.ctrlEf.filter(c => c.id === id && c.ts === o.ts).pop(), novo = ult ? ult.j : o.ctrl0;
      if (novo === o.ctrl || e.jogs[novo].saiu) continue;
      o.ctrl = novo; o.doente = true; mudou = true;   // porta-ok: camada 2 (613.1b)
      if ((M.dadoDe(e, o).kw || []).some(x => x.k === 'eco')) o.eco = true;   // 702.30a: "came under your control since your last upkeep" vale para troca de controle
      const C = e.turno.combate;
      if (C) { C.atk = C.atk.filter(a => a.id !== id); for (const a of C.atk) if (a.bloq) a.bloq = a.bloq.filter(b => b.id !== id); }
      M.log(e, e.jogs[novo].nome, 'ganha o controle de', o.n);
    }
    if (!mudou && e.ctrlEf.length === antes.length) break;
    e.vCamada = (e.vCamada || 0) + 1; if (M.memo) M.memo = {};
  }
};
// ---- leitura de cartas ----
M.temTipo = (e, o, t) => (M.dadoDe(e, o).tipos || []).includes(t);
M.ehPermanente = (e: Estado, o: Obj) => ['Creature', 'Artifact', 'Enchantment', 'Land', 'Planeswalker', 'Battle'].some(t => M.temTipo(e, o, t));
// est ptDefinido (CDA, CR 604.3 e camada 7a): P/R '*' definido por uma contagem; vale em todas as zonas (Beanstalk Giant,
// Adeline, Psychosis Crawler). Quem conta é o controlador (fora do campo, o dono).
const ptCda = (e: Estado, o: Obj, i) => {
  const s = (M.dadoDe(e, o).est || []).find(x => x.modo === 'ptDefinido' && x.afeta === 'este' && x[i ? 'rBase' : 'pBase'] !== undefined);
  if (!s) return null;
  const q = s[i ? 'rBase' : 'pBase'], voce = o.ctrl ?? o.dono;
  return M.qtd(e, q, { voce, este: o.id });
};
M.ptCda = ptCda;
// P/R (CR 613.4): 7a base ou CDA, 7c somas das camadas (estáticas 'continuo' e 'modificar' até o fim do turno), 7d marcadores.
// A CDA vale mesmo com P/R numérico no dado: a ficha do banco escreve pt [0,0] + est ptDefinido (Gnome Soldier, token.est).
// 7b: P/R base fixado até o fim do turno (efeitoTemporario ptDefinido, Sephiroth) vence a 7a (camadas().base).
M.resistencia = (e, o) => {
  const pt = M.dadoDe(e, o).pt; if (!pt) return 0;
  const C: any = camadas(e, o);
  const b = C.base ? C.base[1] : ptCda(e, o, 1) ?? (typeof pt[1] === 'number' ? pt[1] : 0);
  return b + C.r + (o.marc['+1/+1'] || 0) - (o.marc['-1/-1'] || 0);
};
M.poder = (e, o) => {
  const pt = M.dadoDe(e, o).pt; if (!pt) return 0;
  const C: any = camadas(e, o);
  const b = C.base ? C.base[0] : ptCda(e, o, 0) ?? (typeof pt[0] === 'number' ? pt[0] : 0);
  return b + C.p + (o.marc['+1/+1'] || 0) - (o.marc['-1/-1'] || 0);
};

// ---- anexar (CR 301.5 Equipamento, 303.4 Aura, 701.3): o.anexo = {id, ts} do objeto a que está preso ----
// Vale só enquanto aquele objeto (mesmo id e ts, CR 400.7) estiver no campo; o mover zera o anexo de quem muda de
// zona e as ABE (704.5m/n, turno.ts) soltam o que ficou preso a nada.
M.anexadoA = (e: Estado, o: Obj) => {
  const a = o && o.anexo; if (!a) return null;
  const t = e.objs[a.id];
  return t && t.ts === a.ts && t.zona === 'campo' ? t : null;
};
M.anexosDe = (e: Estado, o: Obj) => e.campo.map(id => e.objs[id]).filter(x => presoA(e, x, o));
// estáticas de regra de quem está preso a o ("equipped creature can't be blocked", Brotherhood Regalia; "enchanted
// creature can't block"): [fonte, est] com afeta 'equipada' e o modo pedido. Pelo índice das estáticas (I.est), não
// pelo campo inteiro: o combate pergunta isto por par bloqueador × atacante.
M.estDaEquipada = (e: Estado, o: Obj, modo) => {
  const r: [any, any][] = [];
  for (const id of indice(e).est) {
    const F = e.objs[id]; if (!F || !F.anexo || !presoA(e, F, o)) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === modo && s.afeta === 'equipada') r.push([F, s]);
  }
  return r;
};
// equipar N (CR 702.6a): "{N}: anexe a uma criatura alvo que você controla; só como feitiço". A palavra-chave vira
// uma habilidade ativada como as do banco (atv), depois das da carta: o índice k delas não muda.
const EQUIPAR = new WeakMap<object, any>();
export const equiparDe = kw => {
  let a = EQUIPAR.get(kw);
  if (!a) EQUIPAR.set(kw, (a = { custo: { mana: kw.custo || {} }, vel: 'feitico', _equipar: true,
    alvos: [{ f: { ...(kw.f || {}), tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } }], fx: [{ op: 'anexar', em: 'este', a: { alvo: 0 } }] }));
  return a;
};

// ---- camadas (CR 613), primeira volta: 6 (palavras-chave dadas) e 7c (somar P/R) ----
// Fontes: est {modo:'continuo'} dos permanentes no campo (CR 611.3: vale enquanto a fonte está lá, a condição 'se'
// conferida a cada leitura) e e.temp, os efeitos de resolução 'modificar' até o fim do turno (CR 611.2c: o conjunto
// afetado e os números ficam presos na resolução; saem na limpeza, CR 514.2). Tipo (camada 4), habilidade dada
// (habil), P/R fixado (7b) e perder habilidade ficam para a próxima volta: a estática com eles não é lida.
// Dependência (CR 613.8): tipo/cor (camadas 4/5) com PARCIAL no M.dadoDe; palavra-chave (camada 6) com TRAVA.KW_PARC no
// M.kwDe (filtro com kw vale depois e vê as dadas). P/R lido num filtro/contagem de estática usa só a carta: no banco
// nenhuma estática filtra por P/R (conferido 30/11), então não há dependência na 7c para tratar.
const CONT_OK = new Set(['modo', 'afeta', 'p', 'r', 'kw', 'se', 'habil', 'cores', 'tiraKw', 'tiraTudo']);   // tiraTudo: "perdem todas as habilidades" (Poppet Factory, 613.1f; lido no M.dadoDe)   // tiraKw: "e perde voar" (Colossus Hammer, 613.1f)
const TIPOS_CARTA = new Set(['Creature', 'Artifact', 'Enchantment', 'Land', 'Planeswalker', 'Battle']);
// tipo/sub dado a 'este' (camada 4): lido no M.dadoDe; com filtro (Ashaya, Dryad): M.estTipoFiltroOk, também no M.dadoDe
M.estTipoOk = (s: Estatica) => !!s && s.modo === 'continuo' && s.afeta === 'este' && (s.tipo || s.sub || s.tiraTipo) && Object.keys(s).every(k => ['modo', 'afeta', 'tipo', 'sub', 'tiraTipo', 'se'].includes(k))
  && (s.tiraTipo === undefined || (Array.isArray(s.tiraTipo) && s.tiraTipo.every(t => TIPOS_CARTA.has(t))))
  && (s.tipo || []).every(t => TIPOS_CARTA.has(t)) && (s.sub || []).every(x => typeof x === 'string') && (!s.se || M.seOk(s.se));
// contagens da estática (sem evento/alvo): M.contaOk(c, 'est') em contagem.ts — antes CONTA_EST + PROP_EST
const qtdEstOk = q0 => { const q = M.qn(q0); return q === undefined || typeof q === 'number'
  || (!!q && typeof q === 'object' && Object.keys(q).every(k => ['conta', 'mult', 'soma'].includes(k)) && M.contaOk(q.conta, 'est')); };
M.qtdEstOk = qtdEstOk;
M.kwListaOk = kw => (kw || []).every(x => x && typeof x.k === 'string');   // palavra-chave dada = mesmo formato da kw da carta
// habil (CR 613.1f): habilidades dadas, no formato da carta (gat/atv); quem lê cada uma decide se joga (gatOk, podeAtivar)
const habilOk = h => h === undefined || (!!h && typeof h === 'object' && Object.keys(h).length > 0
  && Object.keys(h).every(k => (k === 'gat' || k === 'atv') && Array.isArray(h[k])));
// tipo/sub dado à 'equipada' (Brotherhood Regalia: "equipped creature has ward {2} and is an Assassin"): a parte de
// tipo é lida no M.dadoDe (camada 4, pelo índice I.tp); a de kw/P/R/habil, nas camadas como as outras. Subtipo de
// terreno básico fica de fora (dá mana, CR 305.6/305.7: precisaria tirar as habilidades de mana de antes).
const TERRA_BASICA = new Set(['Plains', 'Island', 'Swamp', 'Mountain', 'Forest']);
M.estTipoEquipOk = (s: Estatica) => !!s && s.modo === 'continuo' && s.afeta === 'equipada' && !!(s.tipo || s.sub)
  && (s.tipo || []).every(t => TIPOS_CARTA.has(t)) && !(s.sub || []).some(x => x === 'escolhido' || TERRA_BASICA.has(x))
  && Object.keys(s).every(k => CONT_OK.has(k) || k === 'tipo' || k === 'sub' || k === 'trocaSub' || k.startsWith('_')) && (!s.se || M.seOk(s.se));
// tipo/sub/P-R base dados a quem bate um filtro (Bello, Bard of the Brambles): a parte de tipo e P/R no M.dadoDe
// (camadas 4 e 7b), a de kw/habil nas camadas. Subtipo de terreno básico fica de fora (como na equipada).
const estAnimFiltroOk = (s: Estatica) => s.modo === 'continuo' && estTipoFiltro(s) && M.filtroOk(s.afeta)
  && (s.tipo || []).every(t => TIPOS_CARTA.has(t)) && !(s.sub || []).some(x => x === 'escolhido' || TERRA_BASICA.has(x))
  && (s.pt === undefined || s.pt === 'vm' || (Array.isArray(s.pt) && s.pt.length === 2 && s.pt.every(n => Number.isInteger(n))))
  && Object.keys(s).every(k => CONT_OK.has(k) || k === 'tipo' || k === 'sub' || k === 'pt' || k.startsWith('_')) && (!s.se || M.seOk(s.se))
// tiraTudo junto de sub só de terreno básico: "Nonbasic lands are Mountains" (Blood Moon, 305.7), o subtipo de terreno é
// trocado e o texto sai (no misto); sem tipo de carta junto
const defineTerra = (s: Estatica) => s.tiraTudo === true && !s.tipo && Array.isArray(s.sub) && s.sub.length > 0 && s.sub.every(x => TERRA_BASICA.has(x));
M.estTipoFiltroOk = (s: Estatica) => !!s && s.modo === 'continuo' && !!s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta) && !!(s.tipo || s.sub)
  && Object.keys(s).every(k => ['modo', 'afeta', 'tipo', 'sub', 'se'].includes(k) || (k === 'tiraTudo' && defineTerra(s))) && (s.tipo || []).every(t => TIPOS_CARTA.has(t))
  && !(s.sub || []).includes('escolhido') && (!s.se || M.seOk(s.se));
const SEM_TIPO = new WeakMap<object, any>();
const semTipo = (s: Estatica) => { let r = SEM_TIPO.get(s); if (!r) { const { tipo, sub, trocaSub, ...x } = s; SEM_TIPO.set(s, (r = x)); } return r; };
const soTipo = s => { const r: any = { modo: s.modo, afeta: s.afeta }; for (const k of ['tipo', 'sub', 'se']) if (s[k] !== undefined) r[k] = s[k]; return r; };
M.estContOk = s => M.estTipoOk(s) || M.estTipoFiltroOk(s) || (!!s && estTipoFiltro(s) && estAnimFiltroOk(s))
  || (!!s && s.afeta === 'este' && !!(s.tipo || s.sub) && (s.p !== undefined || s.r !== undefined || (s.kw || []).length > 0 || s.habil !== undefined) && M.estTipoOk(soTipo(s)) && contOk(semTipo(s))) || (!!s && s.afeta === 'equipada' && !!(s.tipo || s.sub)
  ? M.estTipoEquipOk(s) && (!(s.p !== undefined || s.r !== undefined || (s.kw || []).length || s.habil) || contOk(semTipo(s)))
  : contOk(s));
const contOk = (s: Estatica) => !!s && s.modo === 'continuo' && Object.keys(s).every(k => CONT_OK.has(k) || k.startsWith('_'))
  && (s.afeta === 'este' || s.afeta === 'equipada' || (!!s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta)))
  && qtdEstOk(s.p) && qtdEstOk(s.r) && M.kwListaOk(s.kw) && M.kwListaOk(s.tiraKw) && habilOk(s.habil)
  && (s.p !== undefined || s.r !== undefined || (s.kw || []).length > 0 || (s.tiraKw || []).length > 0 || s.habil !== undefined || s.cores !== undefined || s.tiraTudo === true)
  && (s.tiraTudo === undefined || s.tiraTudo === true)
  && (s.cores === undefined || (typeof s.cores === 'string' && /^[WUBRG]*$/.test(s.cores)))
  && (!s.se || M.seOk(s.se));
