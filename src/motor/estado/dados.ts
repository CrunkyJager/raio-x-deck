// src/motor/estado/dados.ts — parte de estado.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Ctx, type Dado, type Estado, type Estatica, type Obj, type PalavraChave, type Quantidade, type Ref } from '../nucleo';
import { ANEL_LEND, CORES, NADA, TRAVA, afeta, animFonteOk, comEscolhido, comKw, comNivel, comProto, comTexto, comoAura, corEst, corM, kwEscolhido, misto, semCriatura, semHab, tipoEquip, tipoEste, tipoFiltro } from './base';
import { ptBase, ptFiltroOk } from './pt-base'; import { comComandantes } from './do-comandante'; import { comSubDe } from './sub-de';
import { PERDE_OK, comPtTs, corDe, perdaTemp, semCor, semPt, somaTemp } from './estaticas';

export let PARCIAL: { o: any; d: any } | null = null;
M.dadoDe = (e, o) => {
  if (PARCIAL && PARCIAL.o === o) return PARCIAL.d;
  if (o.zona !== 'campo') { const d = M.vmComX(o, M.foraDoCampo(e, o, M.dadoBase(e, o))); return o.zona === 'pilha' && o.pil && o.pil.conc ? comoAura(d) : d; }
  // T49 p4: dentro do M.lote (estado parado) a leitura de topo (sem camada em montagem) é guardada por objeto
  if (LOTE_D && !TRAVA.lendoTipo && !perdendo && !TRAVA.KW_PARC) {
    // dentro das camadas (lendoCamada) a leitura é outra (as camadas aninhadas dão NADA): cache à parte, também só no lote
    const C = lendoCamada ? LOTE_DC! : LOTE_D;
    let d = C.get(o);
    if (d === undefined) C.set(o, d = dadoCampo(e, o));
    return d;
  }
  return dadoCampo(e, o);
};
function dadoCampo(e: Estado, o: Obj) {
  let d = M.dadoBase(e, o);
  if (o.proto) d = comProto(d);   // 702.103b: mágica concedida é de Aura
  if (o.nivel > 1 && d.niveis) d = comNivel(d, o.nivel);
  if (o.texto) for (const t of o.texto) if (t.ts === o.ts) d = t.caixa ? M.comCaixa(d, t.caixa) : comTexto(d, t.de, t.para);   // camada 3 (613.1c)
  // camadas 4 e 7b sem filtro em ordem de timestamp (613.7): o animar (tE, preso ao objeto), as estáticas do próprio
  // objeto (o.ts) e as de quem está preso a ele (F.ts). A cor do animar vai na camada 5, junto das estáticas de cor.
  const A = o.anim, L: [number, any][] = [], cs = (x: any, c: Ctx) => { try { return M.condicao(e, x.se, c); } catch (_) { return false; } };
  if (A && A.length) for (const a of A) if (a.ts === o.ts && !a.semHab && (!a.src || animFonteOk(e, a.src))) L.push([a.tE || o.ts, semCor(a)]);
  const st = TRAVA.lendoTipo ? [] : tipoEste(d), lendo = !TRAVA.lendoTipo;
  if (lendo) TRAVA.lendoTipo++;
  try {
    for (let s of st) { if (s.subDe) s = comSubDe(e, s, { voce: o.ctrl, este: o.id }); if ((s.sub || []).includes('escolhido')) { const t = o.escolha && o.escolha.tipo; if (!t) continue; s = comEscolhido(s, t); } if (!s.se || cs(s, { voce: o.ctrl, este: o.id })) L.push([o.ts, s]); }
    if (lendo) for (const id of indice(e).tp) {
      const F = e.objs[id]; if (F && presoA(e, F, o)) for (const s of tipoEquip(M.dadoDe(e, F))) if (!s.se || cs(s, { voce: F.ctrl, este: F.id })) L.push([F.ts, s]);
    }
  } finally { if (lendo) TRAVA.lendoTipo--; }
  let ptTs = 0;
  for (const [t, m] of L.sort((x, y) => x[0] - y[0])) { d = misto(d, m); if (m.pt) ptTs = t; }
  if (!lendo && A) for (const a of A) if (a.ts === o.ts && corDe(a) && !a.semHab) d = misto(d, corDe(a));   // lendo o índice: sem a camada 5 das estáticas
  if (!TRAVA.lendoTipo) {
    TRAVA.lendoTipo++;
    try {
      const I = indice(e);
      // camada 4 com filtro, dependência CR 613.8a: o filtro lê o objeto JÁ com os tipos dados antes (PARCIAL); o que
      // passa a bater depois que outro efeito mudou o tipo vale depois dele (Ashaya faz o Urso terreno → a Dryad o faz
      // de todo tipo básico). Repete até nada mais entrar; entre os independentes, a ordem de timestamp (613.7).
      // Não tira o que já valeu (efeito que deixaria de bater depois de outro: não há no banco).
      const tfs: [any, any, any][] = [];
      for (const id of I.tf) { const F = e.objs[id], t = F?.escolha?.tipo; if (F) for (const s of tipoFiltro(M.dadoDe(e, F))) {   // Arcane Adaptation
        const x = !(s.sub || []).includes('escolhido') ? s : t && comEscolhido(s, t); if (x) tfs.push([F, x, { voce: F.ctrl, este: F.id }]); } }
      tfs.sort((x, y) => x[0].ts - y[0].ts);
      if (tfs.length) {
        const usado = new Array(tfs.length).fill(false), ant = PARCIAL;
        try {
          for (let mudou = true; mudou;) {
            mudou = false;
            for (let i = 0; i < tfs.length; i++) {
              if (usado[i]) continue;
              const [, s, cx] = tfs[i];
              PARCIAL = { o, d };
              let ok = false; try { ok = M.bate(e, o, s.afeta, cx) && (!s.se || M.condicao(e, s.se, cx)); } catch (_) { ok = false; }
              if (ok) { d = misto(d, s.pt && tfs[i][0].ts < ptTs ? semPt(s) : s); if (s.pt && tfs[i][0].ts >= ptTs) ptTs = tfs[i][0].ts; usado[i] = true; mudou = true; }
            }
          }
        } finally { PARCIAL = ant; }
      }
      // camada 5 em ordem de timestamp (613.7): estáticas de cor (F.ts) e a cor do animar (tE)
      const C5: [number, any][] = []; if (A) for (const a of A) if (a.ts === o.ts && corDe(a) && !a.semHab) C5.push([a.tE || o.ts, corDe(a)]);
      for (const id of I.cor) {
        const F = e.objs[id]; if (!F || F.zona !== 'campo') continue;
        const ctx = { voce: F.ctrl, este: F.id };
        for (const s of corEst(M.dadoDe(e, F))) {
          const ant = PARCIAL; PARCIAL = { o, d };                // o filtro da camada 5 vê os tipos da camada 4 (613.8)
          let vale = false; try { vale = afeta(e, F, s, o, ctx); } finally { PARCIAL = ant; }
          if (vale && (!s.se || cs(s, ctx))) C5.push([F.ts, corM(s)]);
        }
      }
      for (const [, m] of C5.sort((x, y) => x[0] - y[0])) d = misto(d, m);
      // perder todas as habilidades (camada 6, CR 613.1f): depois dos tipos e cores (as camadas 4/5 das próprias
      // estáticas já valeram, 613.6); o que foi dado depois (timestamp maior, 613.7) volta
      const P = perdeTs(e, o, I);
      if (P) { d = semHab(d); if (A) for (const a of A) if (a.ts === o.ts && !a.semHab && (a.kw?.length || a.atv || a.atvAnim) && (a.tE || 0) >= P && (!a.src || animFonteOk(e, a.src))) d = M.comAtvFicha(comKw(d, a.kw || []), a); }
    } finally { TRAVA.lendoTipo--; }
  }
  if (o.anexo && (d.kw || []).some((x: PalavraChave) => x.k === 'reconfigurar')) d = semCriatura(d);   // 702.151b: anexada, não é criatura
  if (o.concedida && o.anexo) d = comoAura(d); else if (o.virouAura && o.anexo) d = M.comoAuraVirada(d);   // 702.103b; Necromancy
  if (e.jogs[o.ctrl] && e.jogs[o.ctrl].anel && M.ehPortador(e, o)) d = misto(d, ANEL_LEND);   // 701.54c: o Portador do Anel é lendário
  return ptTs ? comPtTs(d, ptTs) : d;   // 7b: quem fixou o P/R base e quando (M.poder compara com o das camadas)
}
// ---- perder todas as habilidades (CR 613.1f, camada 6) ----
// Fontes: o.anim {semHab, tE, src} (efeito de resolução preso ao objeto: Tishana's Tidebinder "enquanto esta criatura
// estiver no campo") e a estática 'continuo' {tiraTudo} (Poppet Factory: "fichas de criatura suas perdem todas as
// habilidades"; timestamp = o da fonte, 613.7a). Devolve o timestamp mais novo que vale (0 = não perde). Quem decide
// se a estática afeta lê o objeto sem a perda (613.8 simplificado). Estática de fonte que também perdeu tudo não vale.
export let perdendo = 0;
const temPerde = (d: Dado) => (d.est || []).some(PERDE_OK);
function perdeTs(e: Estado, o: Obj, I: { ph: number[] }): number {
  let P = e.efTemp ? M.perdaTempTs(e, o) : 0;   // "lose all abilities until end of turn" (Final Showdown): leituras.ts
  const A = o.anim;
  if (A) for (const a of A) if (a.semHab && a.ts === o.ts && (!a.src || animFonteOk(e, a.src)) && (a.tE || 0) > P) P = a.tE || 1;
  if (!I.ph.length || perdendo) return P;
  perdendo++;
  try {
    for (const id of I.ph) {
      const F = e.objs[id]; if (!F || F.zona !== 'campo' || F.ts <= P) continue;
      const ctx = { voce: F.ctrl, este: F.id };
      for (const s of M.dadoBase(e, F).est || []) {
        if (!PERDE_OK(s) || !afeta(e, F, s, o, ctx)) continue;
        let ok = true; if (s.se) { try { ok = M.condicao(e, s.se, ctx); } catch (_) { ok = false; } }
        if (ok && !(F.id !== o.id && perdeTs(e, F, I))) { P = F.ts; break; }
      }
    }
  } finally { perdendo--; }
  return P;
}
M.perdeTs = (e: Estado, o: Obj) => o.zona === 'campo' ? perdeTs(e, o, indice(e)) : 0;
// rápido: sem nenhuma fonte de perda no campo nem o.anim, nem olha
export const perdeu = (e: Estado, o: Obj) => o.zona === 'campo' && (!!o.anim || indice(e).ph.length > 0 || perdaTemp(e)) && perdeTs(e, o, indice(e)) > 0;
M.perdeuTudo = perdeu;
export const presoA = (e: Estado, x: Obj, o: Obj) => { const a = x.anexo; return !!a && a.id === o.id && a.ts === o.ts && x.zona === 'campo'; };
export let lendoCamada = 0;
// Índice do campo (por partida): quem tem gatilho (dadoDe.gat) e quem tem estática (dadoDe.est), na ordem do campo.
// O mover e o criarFicha avisam quem entra e sai (M.campoEntra/M.campoSai); e.vCamada (transformar, trocar de
// controle, anexar) ou o tamanho do campo fora do esperado refazem tudo. Antes a chave era e.ts: cada ficha nova
// refazia a varredura, e com milhares de Goblins do Krenko cada evento era O(campo) — O(n²) na partida.
type Idx = { v: number; n: number; pos: Map<number, number>; seq: number; gat: number[]; est: number[]; sb: number[]; tp: number[]; tf: number[]; cor: number[]; ph: number[]; ge: number[]; l: [any, any][] | null; hab: boolean; cmd?: boolean };   // cmd: há estática doComandante (lida em camadas0)
const IDX = new WeakMap<any, Idx>();
export function indice(e: Estado): Idx {
  let I = IDX.get(e);
  if (I && I.v === (e.vCamada || 0) && I.n === e.campo.length) return I;
  I = { v: e.vCamada || 0, n: e.campo.length, pos: new Map(), seq: e.campo.length, gat: [], est: [], sb: [], tp: [], tf: [], cor: [], ph: [], ge: [], l: null, hab: false };
  TRAVA.lendoTipo++;   // o dadoDe daqui não lê o tipo dado pela equipada (é o próprio índice que ele usa)
  e.campo.forEach((id, k) => I!.pos.set(id, k));   // posição no campo (só cresce no fim): ordena a varredura de gatilhos
  try { for (const id of e.campo) { const o = e.objs[id], d = M.dadoDe(e, o); if (d.gat || (o.ganhos && (o.ganhos.gat || o.ganhos.gatS)) || M.ehPortador(e, o)) I.gat.push(id); if (d.est) I.est.push(id); if (d.subst) I.sb.push(id); if (tipoEquip(d).length) I.tp.push(id); if (tipoFiltro(d).length) I.tf.push(id); if (corEst(d).length) I.cor.push(id); if (temPerde(d)) I.ph.push(id); if (o.ganhos && o.ganhos.est) I.ge.push(id); } }
  finally { TRAVA.lendoTipo--; }
  IDX.set(e, I);
  return I;
}
M.indiceCampo = indice;
/** chamados depois de o id entrar em / sair de e.campo (o objeto já com a face nova) */
// quem entrou no campo neste turno, como era ao entrar (\"if another Human entered the battlefield under your control this turn\":
// Éowyn, Shieldmaiden — vale mesmo se já saiu). Zera na virada do turno (turno.ts).
M.registraEntrada = (e: Estado, o: Obj) => { const T = e.turno; if (!T.entraram || T.entraram.t !== T.n) T.entraram = { t: T.n, l: [] }; T.entraram.l.push({ ...o, marc: { ...o.marc } }); };
M.campoEntra = (e: Estado, id: number) => {
  const I = IDX.get(e); if (!I) return;
  if (I.v !== (e.vCamada || 0) || I.n + 1 !== e.campo.length) { IDX.delete(e); return; }
  let d; TRAVA.lendoTipo++; try { d = M.dadoDe(e, e.objs[id]); } finally { TRAVA.lendoTipo--; }
  if (tipoEquip(d).length || tipoFiltro(d).length || corEst(d).length || temPerde(d)) { IDX.delete(e); return; }   // raro (Equipamento que dá tipo): refaz tudo, a equipada pode mudar de tipo
  const o = e.objs[id]; if ((o.ganhos && (o.ganhos.gat || o.ganhos.gatS || o.ganhos.est)) || M.ehPortador(e, o)) { IDX.delete(e); return; }   // entrou com gatilho ganho (gatPilha): refaz, como a montagem
  I.n++; I.pos.set(id, I.seq++);
  if (d.gat) I.gat.push(id);
  if (d.est) { I.est.push(id); I.l = null; }
  if (d.subst) I.sb.push(id);
};
M.campoSai = (e: Estado, id: number) => {
  const I = IDX.get(e); if (!I) return;
  if (I.v !== (e.vCamada || 0) || I.n - 1 !== e.campo.length) { IDX.delete(e); return; }
  I.n--; I.pos.delete(id);
  let k = I.gat.indexOf(id); if (k >= 0) I.gat.splice(k, 1);
  k = I.est.indexOf(id); if (k >= 0) { I.est.splice(k, 1); I.l = null; }
  k = I.sb.indexOf(id); if (k >= 0) I.sb.splice(k, 1);
  k = I.tp.indexOf(id); if (k >= 0) I.tp.splice(k, 1);
  k = I.tf.indexOf(id); if (k >= 0) I.tf.splice(k, 1);
  k = I.ph.indexOf(id); if (k >= 0) I.ph.splice(k, 1);
  k = I.ge.indexOf(id); if (k >= 0) I.ge.splice(k, 1);
};
// ganho de vida (CR 119.3) com as substituições 'ganhaVida' do campo (CR 614.1a): Angel of Vitality/Bilbo (soma),
// The Wind Crystal (mult). Cada uma vale uma vez por evento (616.5); a ordem é de quem ganha (616.1): somas antes
// dos dobros, que é a que dá mais. jog: de quem é o ganho, visto do controlador da fonte. Devolve o que ganhou.
// "your opponents can't gain life" (est naoGanhaVida afeta cadaOponente: Archfiend of Despair; afeta voce: o próprio; encantado: "Enchanted player can't gain life")
M.semGanhoVida = (e: Estado, j: number) => (e.efTemp || []).some(t => t.est.some((s: Estatica) => s.modo === 'naoGanhaVida' && (s.afeta === 'cadaOponente' ? t.ctrl !== j : s.afeta === 'voce' ? t.ctrl === j : s.afeta === 'cadaJogador'))) || indice(e).est.some(id => { const F = e.objs[id]; return (M.dadoDe(e, F).est || []).some((s: Estatica) => s.modo === 'naoGanhaVida' && (s.afeta === 'cadaOponente' ? F.ctrl !== j : s.afeta === 'voce' ? F.ctrl === j : s.afeta === 'encantado' ? F.encJog === j : s.afeta === 'cadaJogador')); });   // encantado: a Aura de jogador (Grievous Wound, 303.4a)
M.ganharVida = (e, j, q) => {
  if (!(q > 0) || e.jogs[j].saiu || M.vidaFixa(e, j, true) || M.semGanhoVida(e, j)) return 0;
  let soma = 0, mult = 1;
  for (const id of indice(e).sb) {
    const F = e.objs[id];
    for (const sb of M.dadoDe(e, F).subst || []) {
      if (sb.ev !== 'ganhaVida' || !sb.muda) continue;
      if (sb.jog === 'voce' ? j !== F.ctrl : sb.jog === 'oponente' ? j === F.ctrl : sb.jog !== undefined && sb.jog !== 'qualquer') continue;
      if (sb.se) { let ok = false; try { ok = M.condicao(e, sb.se, { voce: F.ctrl, este: F.id }); } catch (_) { ok = false; } if (!ok) continue; }
      if (sb.muda.soma) soma += sb.muda.soma;
      if (sb.muda.mult) mult *= sb.muda.mult;
    }
  }
  q = (q + soma) * mult;
  e.jogs[j].vida += q;   // porta-ok: a porta de ganhar vida
  { const J = e.jogs[j]; if (q > 0) J.vgT = { t: e.turno.n, n: (J.vgT && J.vgT.t === e.turno.n ? J.vgT.n : 0) + q }; }   // "life you gained this turn"
  M.evento(e, { ev: 'ganhaVida', j, q });
  return q;
};
// perda de vida (CR 119.3): dano em jogador (120.3a), perder vida (119.7) e pagar vida (119.4: quem paga perde) passam
// por aqui e soltam o evento 'perdeVida' (Mindcrank, Exquisite Blood, Vilis). Quem chama já olhou a vida fixa (119.8).
// subst 'perdeVida' (CR 614.1a): "if an opponent would lose life during your turn, they lose twice that much life instead"
// (Bloodletter of Aclazotz). Vale para toda perda, inclusive a que vem de dano (120.3a); pagar vida (opc.pago) não muda:
// o custo é o número pago (119.4, conferido antes de pagar).
M.perderVida = (e, j, q, opc: any = {}) => {
  if (!(q > 0)) return 0;
  if (!opc.pago) {
    let soma = 0, mult = 1;
    for (const id of indice(e).sb) {
      const F = e.objs[id];
      for (const sb of M.dadoDe(e, F).subst || []) {
        if (sb.ev !== 'perdeVida' || !sb.muda) continue;
        if (sb.jog === 'voce' ? j !== F.ctrl : sb.jog === 'oponente' ? j === F.ctrl : sb.jog !== undefined && sb.jog !== 'qualquer') continue;
        if (sb.se) { let ok = false; try { ok = M.condicao(e, sb.se, { voce: F.ctrl, este: F.id }); } catch (_) { ok = false; } if (!ok) continue; }
        if (sb.muda.soma) soma += sb.muda.soma;
        if (sb.muda.mult) mult *= sb.muda.mult;
      }
    }
    q = (q + soma) * mult; if (!(q > 0)) return 0;
  }
  const J = e.jogs[j]; J.vida -= q;   // porta-ok: a porta de perder vida
  J.perdT = { t: e.turno.n, n: (J.perdT && J.perdT.t === e.turno.n ? J.perdT.n : 0) + q };   // "the life that player lost this turn"
  M.evento(e, { ev: 'perdeVida', j, q });
  M.subirVelocidade(e, j);
  return q;
};
// velocidade (CR 702.179d): o jogador com velocidade tem "sempre que um ou mais oponentes perdem vida durante o seu turno,
// se sua velocidade for menor que 4, ela sobe 1; só dispara uma vez por turno". É gatilho de verdade, sem fonte (fonte -1,
// como o de emblema): vai à pilha e dá para responder; a condição "menor que 4" é vista ao disparar e de novo ao resolver
// (603.4, op 'velocidade'). P.velT = turno em que já disparou. A velocidade não some quando a permanente sai (é do jogador
// até o fim do jogo, 702.179); "Max speed" = velocidade 4 (702.179e, 702.178a: 'maxspeed').
const GAT_VEL = { ev: 'perdeVida', fx: [{ op: 'velocidade' }] };
M.subirVelocidade = (e: Estado, j: number) => {
  const a = e.turno && e.turno.ativo, P = e.jogs[a];
  if (a === undefined || a === j || !P || !P.vel || P.vel >= 4 || P.velT === e.turno.n) return;
  P.velT = e.turno.n;
  (e.pend || (e.pend = [])).push({ fonte: -1, ts: 0, ctrl: a, k: 'velocidade', g: GAT_VEL, n: 'Velocidade', face: null, ficha: null, lki: null, ev: { ev: 'perdeVida', j } });
};
// Start your engines! (702.179a): quem controla uma permanente com ela e não tem velocidade passa a ter 1 (é ABE, 704)
M.ligarMotores = (e: Estado) => {
  for (const J of e.jogs) if (!J.saiu && !J.vel && M.lote(() => e.campo.some(id => e.objs[id].ctrl === J.i && M.temKw(e, e.objs[id], 'ligarMotores')))) { J.vel = 1; M.loteMesmo(e, false); M.log(e, J.nome, 'velocidade', 1); }
};
// quem no campo tem estática 'continuo' lida (sem isso, cada leitura de P/R ou palavra-chave varria o campo inteiro)
export function fontesCont(e: Estado): Idx & { l: [any, any][] } {
  const I = indice(e);
  if (I.l) return I as Idx & { l: [any, any][] };
  const l: [any, any][] = [];
  TRAVA.lendoTipo++;   // as estáticas de quem perdeu tudo ficam na lista (a perda é conferida a cada leitura, camadas)
  try { for (const id of I.est) for (const s of M.dadoDe(e, e.objs[id]).est || []) if (s.modo === 'continuo' && M.estContOk(s) && !M.estTipoFiltroOk(s) || ptFiltroOk(s)) l.push([id, s]); } finally { TRAVA.lendoTipo--; }   // tipo com filtro: no dadoDe
  I.l = l; I.hab = l.some(([, s]) => s.habil); I.cmd = l.some(([, s]) => s.doComandante);
  return I as Idx & { l: [any, any][] };
}
// Estática que vale de fora do campo (se.esteEm: Anger, Wonder, Filth, Brawn no cemitério — CR 113.6, 604.1):
// o dado de uma carta não muda na partida, então a lista de quem TEM essa estática é feita uma vez por partida e só
// cresce pelos ids novos (e.prox); a cada leitura vale só quem está agora numa das zonas pedidas. Quem está no campo
// já entra pelo fontesCont (e a condição esteEm o recusa lá).
type Fora = { k: number; l: [number, any][] };
const FORA = new WeakMap<any, Fora>();
export function fontesFora(e: Estado): [any, any][] {
  let F = FORA.get(e); if (!F) FORA.set(e, F = { k: 0, l: [] });
  for (; F.k < e.prox; F.k++) {
    const o = e.objs[F.k]; if (!o || o.hab) continue;
    for (const s of M.dadoDe(e, o).est || []) if (s.modo === 'continuo' && s.se && Array.isArray(s.se.esteEm) && s.se.esteEm.some((z: string) => z !== 'campo') && M.estContOk(s)) F.l.push([F.k, s]);
  }
  if (!F.l.length) return F.l;
  return F.l.filter(([id, s]) => { const o = e.objs[id]; return o && o.zona !== 'campo' && s.se.esteEm.includes(o.zona); });
}
M.fontesFora = fontesFora;
// a estática s da fonte F afeta o? 'equipada' = o objeto a que F está anexada (Equipamento ou Aura, CR 301.5a/303.4a)
// o efeito temporário t (e.temp, e.efTemp) vale para o? t.ids não muda depois de criado: o conjunto fica guardado.
// Antes era t.ids.some a cada leitura: 74 efeitos de +1/+0 num turno, 319 Goblins cada, e cada P/R lido varria 23 mil
// ids (fuzz semente 1039, 34 s).
const IDS_T = new WeakMap<any, Set<string>>();
M.tempTem = (t: { ids?: Ref[] }, o: Obj) => {
  if (!t.ids) return false;
  let S = IDS_T.get(t.ids); if (!S) IDS_T.set(t.ids, S = new Set(t.ids.map(x => x.id + ':' + x.ts)));
  return S.has(o.id + ':' + o.ts);
};
// Leitura em lote (M.lote): enquanto o estado não muda (ABE olhando o campo, opções de prioridade/ataque/bloqueio,
// agente decidindo), a contagem de uma estática ('conta', ex. Coat of Arms) é a mesma para todo objeto afetado: ela
// só depende da fonte (ctx = controlador e a própria fonte, lida sem camadas). Sem isso, mil fichas de Goblin com o
// Coat of Arms custavam mil contagens de mil a cada leitura do campo — O(n²) por passo (fuzz semente 1022, Krenko +
// Staff of Domination). Fora do lote nada é guardado.
// T49 p4: no lote também ficam o dadoDe (campo) e as camadas de cada objeto lido no topo (LOTE_D, LOTE_C).
export let LOTE: Map<any, Map<string, number>> | null = null;
let LOTE_D: Map<any, any> | null = null, LOTE_C: Map<any, any> | null = null, LOTE_DC: Map<any, any> | null = null;
// T50: LOTE_CK = as camadas só de palavras-chave/gatilhos/ativadas (soKw: kwDe, gatDe) de quem ainda não tem as completas
// no LOTE_C. Antes não ficavam guardadas: no bloqueio, cada par bloqueador × atacante remontava as do atacante (Krenko)
let LOTE_CK: Map<any, any> | null = null;
// LOTE_M: leituras avulsas de um lote só (M.loteMemo), nunca guardadas no SALVO
let LOTE_M: Map<string, any> | null = null;
// SALVO: as do último lote; o laço (turno.ts) diz quando o estado é o mesmo (só passes desde então) e o próximo lote as reusa
let SALVO: any = null, SALVO_OK: any = null;
const chaveLote = (e: Estado) => ({ e, t: e.turno.n, p: e.turno.passo, n: e.campo.length, pl: e.pilha.length });
M.loteMesmo = (e: Estado, ok: boolean) => { SALVO = null; SALVO_OK = ok ? chaveLote(e) : null; };
// a ABE abriu um lote (loteMesmo true) e nada mudou desde então: segue com ele (a prioridade reusa as leituras da ABE)
M.loteSegue = (e: Estado) => { if (!SALVO_OK || SALVO_OK.e !== e) M.loteMesmo(e, true); };
const salvoVale = () => { if (!SALVO || !SALVO_OK || SALVO.e !== SALVO_OK.e) return false; const k = chaveLote(SALVO_OK.e); return k.t === SALVO_OK.t && k.p === SALVO_OK.p && k.n === SALVO_OK.n && k.pl === SALVO_OK.pl; };
M.lote = fn => {
  if (LOTE) return fn();
  if (salvoVale()) { LOTE = SALVO.L; LOTE_D = SALVO.D; LOTE_C = SALVO.C; LOTE_DC = SALVO.DC; LOTE_CK = SALVO.CK; }
  else { LOTE = new Map(); LOTE_D = new Map(); LOTE_C = new Map(); LOTE_DC = new Map(); LOTE_CK = new Map(); }
  const ok = SALVO_OK; LOTE_M = new Map();
  try { return fn(); } finally { SALVO = ok && SALVO_OK === ok ? { e: ok.e, L: LOTE, D: LOTE_D, C: LOTE_C, DC: LOTE_DC, CK: LOTE_CK } : null; LOTE = null; LOTE_D = null; LOTE_C = null; LOTE_DC = null; LOTE_CK = null; LOTE_M = null; }   // mudou no meio (loteMesmo): não guarda
};
// lote de uma leitura só (varredura de gatilhos de um evento): maps novos, não mexe no SALVO entre passes
M.loteSo = <T>(fn: () => T): T => {
  if (LOTE) return fn();
  LOTE = new Map(); LOTE_D = new Map(); LOTE_C = new Map(); LOTE_DC = new Map(); LOTE_CK = new Map(); LOTE_M = new Map();
  try { return fn(); } finally { LOTE = null; LOTE_D = null; LOTE_C = null; LOTE_DC = null; LOTE_CK = null; LOTE_M = null; }
};
// leitura guardada pelo lote aberto (o estado não muda dentro dele); fora de lote, só calcula
M.loteMemo = <T>(chave: string, fn: () => T): T => {
  if (!LOTE_M) return fn();
  if (LOTE_M.has(chave)) return LOTE_M.get(chave);
  const v = fn(); LOTE_M.set(chave, v); return v;
};
// conta de 'cada' (o objeto afetado: Moraug) muda por objeto: a chave do lote leva o afetado
const porObj = (q: Quantidade) => { const c = q && typeof q === 'object' && M.qn(q).conta; return !!c && c.de === 'cada'; };
function qtdCamada(e: Estado, s: Estatica, q: Quantidade, F: Obj, ctx: Ctx, o: Obj) {
  if (porObj(q)) ctx = { ...ctx, cadaObj: { id: o.id, ts: o.ts } };
  if (!LOTE || typeof q === 'number') return M.qtdEst(e, q, ctx);
  let m = LOTE.get(q); if (!m) LOTE.set(q, m = new Map());
  const k = F.id + ':' + F.ts + ':' + F.ctrl + (ctx.cadaObj ? ':' + o.id + ':' + o.ts : '');
  let v = m.get(k); if (v === undefined) m.set(k, v = M.qtdEst(e, q, ctx));
  return v;
}
// lote: objetos que acabaram de sair do campo (LKI, CR 603.10a) — continuam valendo como fonte para quem olha para trás
export function camadas(e: Estado, o: Obj, lote?: any[], soKw = false) {
  if (lendoCamada || o.zona !== 'campo') return NADA;
  if (LOTE_C && !(lote && lote.length) && !TRAVA.lendoTipo && !perdendo && !TRAVA.KW_PARC && !PARCIAL) {
    let c = LOTE_C.get(o);
    if (c === undefined && !soKw) LOTE_C.set(o, c = camadas0(e, o));
    if (c !== undefined) return c;
    c = LOTE_CK!.get(o);
    if (c === undefined) { const ant = SO_KW; SO_KW = true; try { c = camadas0(e, o); } finally { SO_KW = ant; } LOTE_CK!.set(o, c); }
    return c;
  }
  if (!soKw) return camadas0(e, o, lote);
  const ant = SO_KW; SO_KW = true;
  try { return camadas0(e, o, lote); } finally { SO_KW = ant; }
}
// fora do lote, quem só quer as palavras-chave ou os gatilhos (M.kwDe, M.gatDe) não soma P/R: a conta da estática (Coat of Arms: "para cada outra
// criatura que divide um tipo") lê o campo inteiro e, a cada kwDe de combate/gatilho, deixava a partida O(n²) no Krenko.
// O resultado vale só para kw/kts/tira/gat/atv (p e r ficam 0) e não vai para o LOTE_C (no lote, usa o guardado se houver).
let SO_KW = false;
function camadas0(e: Estado, o: Obj, lote?: any[]) {
  const FC = fontesCont(e), temp = e.temp || [];
  let fontes: [any, any][] = FC.l;
  if (FC.cmd) fontes = comComandantes(e, fontes);   // estática dada ao comandante (estado/do-comandante.ts)
  const fora = fontesFora(e);
  if (fora.length) fontes = fontes.concat(fora);
  if (e.efTemp && e.efTemp.length) for (const t of e.efTemp) for (const s of t.est) if (s.modo === 'continuo') {   // emblema / "neste turno" (114.4, 611.2): a fonte é o efeito
    if (fontes === FC.l) fontes = fontes.slice();
    fontes.push([t._F || (t._F = { id: -1, ctrl: t.ctrl, ts: t.ts, n: t.n }), s]);
  }
  if (lote && lote.length) { fontes = fontes.slice(); for (const S of lote) for (const s of M.dadoDe(e, S).est || []) if (s.modo === 'continuo' && M.estContOk(s)) fontes.push([S, s]); }
  if (!fontes.length && !temp.length) return NADA;
  lendoCamada++;
  try {
    let p = 0, r = 0, base: number[] | undefined, baseTs = 0; const kw: any[] = [], kts: number[] = [], gat: any[] = [], atv: any[] = [], tira: string[] = [], tiraTs: number[] = [];
    const P = FC.ph.length || o.anim || perdaTemp(e) ? perdeTs(e, o, FC) : 0;   // perdeu tudo (613.1f): o dado antes disso não vale (613.7)
    // 613.8a na camada 6: estática cujo filtro lê palavra-chave (Sephara: "with flying") vale depois das outras e vê as
    // palavras-chave já dadas (TRAVA.KW_PARC no M.kwDe), até nada mais entrar
    const depois: [any, any][] = [];
    const umaFonte = (x: number | Obj, s: Estatica) => {
      const F = typeof x === 'object' ? x : e.objs[x];
      const ctx = { voce: F.ctrl, este: F.id };
      if (!afeta(e, F, s, o, ctx) || (s._presos && !M.tempTem({ ids: s._presos }, o))) return false;   // _presos: 611.2c (fx/temporario.ts)
      if (s.se) { let ok = false; try { ok = M.condicao(e, s.se, ctx); } catch (_) { ok = false; } if (!ok) return false; }
      if (s.modo === 'ptDefinido') { if ((F.ts || 0) >= baseTs) { base = ptBase(e, s, ctx); baseTs = F.ts || 0; } return true; }
      if (s.p !== undefined && !SO_KW) p += qtdCamada(e, s, s.p, F, ctx, o);
      if (s.r !== undefined && !SO_KW) r += qtdCamada(e, s, s.r, F, ctx, o);
      if (P && (F.ts || 0) < P) return true;
      for (const x of s.kw || []) { if (x.de === 'exiladas') { for (const y of M.kwDasExiladas(e, F, x.k)) { kw.push(y); kts.push(F.ts || 0); } continue; } if (x.de !== 'escolhido') { kw.push(x); kts.push(F.ts || 0); continue; } const v = F.escolha && (F.escolha.tipoCarta || F.escolha.cor); if (v) { kw.push(kwEscolhido(x, v)); kts.push(F.ts || 0); } }
      for (const x of s.tiraKw || []) { tira.push(M.kwTira(x)); tiraTs.push(M.tsDaPerda(s, F)); }
      if (s.habil) { for (const g of s.habil.gat || []) gat.push(g); for (const a of s.habil.atv || []) atv.push(a); }
      return true;
    };
    for (const [x, s] of fontes) {
      const F = typeof x === 'object' ? x : e.objs[x];
      if (s.tiraTudo && !s.habil && !(s.kw || []).length && s.p === undefined && s.r === undefined) continue;   // só a perda: no perdeTs
      if (s.afeta && typeof s.afeta === 'object' && s.afeta.kw) { if (!(typeof x !== 'object' && F.zona === 'campo' && (FC.ph.length || F.anim || perdaTemp(e)) && perdeTs(e, F, FC))) depois.push([x, s]); continue; }
      if (typeof x !== 'object' && F.zona === 'campo' && (FC.ph.length || F.anim || perdaTemp(e)) && perdeTs(e, F, FC)) continue;   // a fonte sem estáticas
      const ctx = { voce: F.ctrl, este: F.id };
      if (!afeta(e, F, s, o, ctx) || (s._presos && !M.tempTem({ ids: s._presos }, o))) continue;
      if (s.se) { let ok = false; try { ok = M.condicao(e, s.se, ctx); } catch (_) { ok = false; } if (!ok) continue; }
      if (s.modo === 'ptDefinido') { if ((F.ts || 0) >= baseTs) { base = ptBase(e, s, ctx); baseTs = F.ts || 0; } continue; }   // 7b: o mais novo vale (613.7)
      if (s.p !== undefined && !SO_KW) p += qtdCamada(e, s, s.p, F, ctx, o);
      if (s.r !== undefined && !SO_KW) r += qtdCamada(e, s, s.r, F, ctx, o);
      if (P && (F.ts || 0) < P) continue;   // camada 6 mais velha que a perda
      for (const x of s.kw || []) { if (x.de === 'exiladas') { for (const y of M.kwDasExiladas(e, F, x.k)) { kw.push(y); kts.push(F.ts || 0); } continue; } if (x.de !== 'escolhido') { kw.push(x); kts.push(F.ts || 0); continue; } const v = F.escolha && (F.escolha.tipoCarta || F.escolha.cor); if (v) { kw.push(kwEscolhido(x, v)); kts.push(F.ts || 0); } }   // "protection from the chosen card type/color" (Serra's Emissary): o que a fonte escolheu ao entrar
      for (const x of s.tiraKw || []) { tira.push(M.kwTira(x)); tiraTs.push(M.tsDaPerda(s, F)); }
      if (s.habil) { for (const g of s.habil.gat || []) gat.push(g); for (const a of s.habil.atv || []) atv.push(a); }
    }
    const T = temp.length ? somaTemp(temp).get(o.id + ':' + o.ts) : undefined;
    if (T) { p += T.p; r += T.r; T.kw.forEach((x, k) => { if (!P || T.kts[k] >= P) { kw.push(x); kts.push(T.kts[k] || 0); } }); }
    if (depois.length) {
      const usado = depois.map(() => false), ant = TRAVA.KW_PARC;
      try {
        for (let mudou = true; mudou;) {
          mudou = false;
          for (let i = 0; i < depois.length; i++) {
            if (usado[i]) continue;
            TRAVA.KW_PARC = { o, kw: (M.dadoDe(e, o).kw || []).concat(kw) };
            if (umaFonte(depois[i][0], depois[i][1])) { usado[i] = true; mudou = true; }
          }
        }
      } finally { TRAVA.KW_PARC = ant; }
    }
    if (T && T.base && (T.baseTs || 0) >= baseTs) { base = T.base; baseTs = T.baseTs || 0; }   // de resolução (Sephiroth): o mais novo vale
    return { p, r, kw, kts, gat, atv, ...(tira.length ? { tira, tiraTs } : {}), ...(base ? { base, baseTs } : {}) };
  } finally { lendoCamada--; }
}
M.camadas = camadas;
const magiasT = (e: Estado, ctx: Ctx) => { const j = ctx.ev && ctx.ev.ev === 'conjura' ? ctx.ev.j : ctx.voce, C = e.jogs[j] && e.jogs[j].conjT; return C && C.t === e.turno.n ? C.n : 0; };   // de quem conjurou (gatilho de conjura) ou de você
M.magiasT = magiasT;
// cores entre os objetos (CR 105.2: incolor não é cor)
M.coresEntre = (e: Estado, os: Obj[]) => CORES.filter(c => os.some(o => (M.dadoDe(e, o).cores || '').includes(c)));
M.qtdEst = (e: Estado, q0: Quantidade, ctx: Ctx) => {
  const q = M.qn(q0);
  if (typeof q === 'number') return q;
  return M.contaOk(q.conta, 'efeito') ? M.qtdConta(e, q, ctx) : (q.soma || 0);
};
