// src/motor/pilha/copia.ts — cifrar (CR 702.99) e cópia de mágica (CR 707.10), tirados do pilha.ts (teto de tamanho, 10/12).
import { M, type Alvo, type Estado, type AlvoEscolhido as Esc, type Obj, type Responder } from '../nucleo';
import { escolherAlvos, fxEfetivo } from './escolher';
import { SUBST } from '../efeitos';
// CR 702.99 cifrar: ao resolver, quem controla pode exilar a carta "codificada" numa criatura sua; essa criatura passa a
// ter "sempre que causar dano de combate a um jogador, quem a controla pode conjurar uma cópia da carta codificada sem
// pagar o custo de mana" (702.99a). A ligação vale enquanto a carta ficar no exílio e a criatura no campo (702.99c):
// o gatilho fica em o.ganhos.gatS (o mover zera) e o jogar confere o ts da carta. A cópia não é codificada (é cópia, 707.10a).
export function escolheCifra(e: Estado, o: Obj, ctrl: number, ask: Responder) {
  if (ctrl === undefined || ctrl === null || !ask) return null;
  const cs = e.campo.map(id => e.objs[id]).filter(x => x.ctrl === ctrl && M.temTipo(e, x, 'Creature'));
  if (!cs.length) return null;
  const r = ask(ctrl, 'cifrar', [...cs.map(x => ({ a: 'cifrar', id: x.id })), { a: 'nenhum' }], { id: o.id, n: o.n });
  return r && r.a === 'cifrar' ? e.objs[r.id] : null;
}
export function cifrar(e: Estado, o: Obj, C: Obj) {
  M.mover(e, o.id, 'exilio');
  const x = e.objs[o.id];
  const g = { ev: 'dano', combate: true, aJogador: true, quem: { este: true }, fx: [{
    op: 'jogar', em: 'cifrada', cifra: { id: x.id, ts: x.ts }, copia: true, gratis: true, talvez: true, qtd: 1 }] };
  C.ganhos = { ...(C.ganhos || {}), gatS: [...((C.ganhos && C.ganhos.gatS) || []), g] };
  e.vCamada = (e.vCamada || 0) + 1;
  M.log(e, o.n, 'codificada em', C.n);
  return true;
}

// CR 707.10: copiar uma mágica na pilha. A cópia leva as escolhas da original (modo, X, alvos, chute, custos pagos:
// 707.10), é controlada por quem copiou e NÃO é conjurada (707.10c: sem evento 'conjura', não dispara Zada/Archmage
// de novo). novoAlvo: "you may choose new targets for the copy" — mesmo número de alvos (707.10c). Fora da pilha a
// cópia deixa de existir (704.5e, no M.mover); cópia de mágica de permanente vira ficha ao resolver (608.3f).
// Duas partes por causa do processo com perguntas: M.alvosDaCopia pergunta (antes de mexer), M.criarCopia mexe.
M.alvosDaCopia = (e: Estado, o: Obj, j: number, novoAlvo: boolean, ask: Responder, obrigatorio = false) => {
  const alvos: Esc[][] = (o.pil.alvos || []).map((l: Esc[]) => (l || []).map((a: Esc) => ({ ...a })));
  const aura = !o.hab && (!!o.pil.encObj || o.pil.encJog !== undefined);   // 303.4f/707.10c: a Aura mira o que encanta (fora de pil.alvos)
  if (!novoAlvo || (!alvos.some(l => l.length) && !aura)) return { alvos, novos: false };
  if (!obrigatorio && ask(j, 'talvez', [{ a: 'sim' }, { a: 'nao' }], { op: 'novoAlvo', id: o.id, n: o.n }).a === 'nao') return { alvos, novos: false };
  const d = o.hab ? { fx: o.hab.fx, alvos: o.hab.alvos } : M.unirD(M.dadoDe(e, o), o.pil.opc);
  const fx = M.unirFx(fxEfetivo(d, d.fx || [], o.pil.modos), !o.hab && o.pil.opc);   // habilidade: os alvos dela
  const dFixo = { ...d, alvos: (d.alvos || []).map((a: Alvo, i: number) => a && {
    ...a, min: alvos[i] ? alvos[i].length : 0, max: alvos[i] ? alvos[i].length : 0, dividir: false }) };
  // obrigatorio (115.7a): o alvo atual sai das opções; sem outro alvo legal, fica o mesmo
  const atuais = alvos.flat(), atual = (p: any) => atuais.some(a => a && (a.o !== undefined ? p.o === a.o : p.jog === a.jog));
  const semAtual: Responder = Object.assign((q: number, tipo: string, ops: any[], c?: any) => {
    const l = tipo === 'alvo' ? ops.filter((p: any) => !atual(p)) : ops; return ask(q, tipo, l.length ? l : ops, c);
  }, { etapa: () => ask.etapa() });
  const outro = obrigatorio ? semAtual : ask;
  const cx = { voce: j, este: o.id, x: o.pil.x }, esc = alvos.some(l => l.length) ? escolherAlvos(e, j, dFixo, fx, cx, outro, undefined, o.pil.opc) : [];
  const mira = aura ? novaMiraAura(e, o, j, ask, obrigatorio) : {};
  return { alvos: alvos.map((l: Esc[], i: number) => esc[i] && esc[i].length === l.length ? esc[i] : l), novos: true, ...mira };
};
// cópia de mágica de Aura com novos alvos (Changing Loyalty com réplica; 707.10c, 303.4f): o que ela encanta é escolhido de
// novo entre os legais (o mesmo vale); obrigatorio tira o atual se houver outro. Sem candidato fica o da original.
const novaMiraAura = (e: Estado, o: Obj, j: number, ask: Responder, obrigatorio: boolean): { encObj?: Esc; encJog?: number } => {
  const d = M.dadoDe(e, o), eo = o.pil.encObj, ej = o.pil.encJog;
  if (eo) {
    const A = M.alvoAura(d), cx = { voce: j, este: o.id, alvos: [], ilegal: {} };
    const ops = A ? M.alvosPossiveis(e, A, cx).map((x: any) => ({ a: 'alvo', ...x })) : [];
    const outros = ops.filter((p: any) => p.o !== eo.o), l = obrigatorio && outros.length ? outros : ops; if (!l.length) return {};
    const r = ask(j, 'encantar', l, { id: o.id, aura: true }); return r && r.o !== undefined ? { encObj: { o: r.o, ts: r.ts } } : {};
  }
  const vivos = M.vivos(e), quem = M.encantarJog(d) === 'oponente' ? vivos.filter((x: number) => x !== j) : vivos;
  const ops = quem.map((x: number) => ({ a: 'jogador', jog: x }));
  if (!ops.length) return {};
  const r = ask(j, 'jogador', ops, { id: o.id, encantar: true });
  return r && r.jog !== undefined && r.jog !== ej ? { encJog: r.jog } : {};
};
// "this spell can't be copied" (Display of Power): subst {ev:'copiada', quem:{este, zona:'pilha'}, muda:{impedir}}, como a 'anulada'.
SUBST.copiada = s => SUBST.anulada(s) && !!s.quem!.este;
type PlanoCopia = { alvos: Esc[][]; novos: boolean; pressaSac?: boolean; naoLendaria?: boolean; encObj?: Esc; encJog?: number };
M.criarCopia = (e: Estado, o: Obj, j: number, { alvos, novos, pressaSac, naoLendaria, encObj, encJog }: PlanoCopia) => {
  if (!o.hab && (M.dadoDe(e, o).subst || []).some((sb: any) => sb.ev === 'copiada' && sb.quem && sb.quem.este && M.substOk(sb))) {
    M.log(e, o.n, 'não pode ser copiada'); return null;                // "this spell can't be copied" (Display of Power)
  }
  if (o.hab && o.hab.naoCopia) { M.log(e, o.n, 'esta habilidade não pode ser copiada'); return null; }   // Gogo: atv naoCopiavel
  const id = e.prox++;
  e.objs[id] = { id, n: o.n, dono: j, ctrl: j, zona: 'pilha', ts: ++e.ts, virada: false, dano: 0, marc: {} as any,
    doente: false, cmd: false, face: o.face ?? null, copia: true,
    ...(o.ficha ? { ficha: o.ficha } : {}), ...(o.copiaPrep ? { copiaPrep: o.copiaPrep } : {}),
    ...(naoLendaria && !o.hab ? { clone: M.comExceto(M.dadoBase(e, o), { naoLendaria: true }) } : {}),   // "isn't legendary" (707.10c; ficha 608.3f)
    ...(o.hab ? { hab: { ...o.hab } } : {}),   // CR 707.10: cópia de habilidade ativada/desencadeada (a fonte é a mesma, 707.10a)
    pil: { ...o.pil, ctrl: j, alvos, opc: o.pil.opc || pressaSac ? { ...o.pil.opc, ...(pressaSac ? { pressaSac } : {}) } : o.pil.opc,
      lki: o.hab ? o.pil.lki : undefined, ...(encObj ? { encObj } : {}), ...(encJog !== undefined ? { encJog } : {}) } };
  e.pilha.push(id);
  if (novos) M.eventosAlvo(e, encObj ? [...alvos, [encObj]] : alvos, id);                           // "becomes the target" vale para a cópia (ward)
  M.log(e, e.jogs[j].nome, 'copia', o.n, M.descAlvos(e, alvos));
  if (M.evento && !o.hab) M.evento(e, { ev: 'copia', id, j });     // CR 707.10: copiar não é conjurar; só "cast or copy" (magecraft) dispara
  return e.objs[id];
};
// "reselect the targets at random for the spell and the copy. The new targets can't be you or a permanent you control"
// (Chef's Kiss): cada alvo escolhido vira um sorteado entre os legais para a mágica (pode ser o mesmo), fora o jogador j e os
// permanentes dele. Sem candidato, aquele alvo fica como estava.
M.sortearAlvos = (e: Estado, o: Obj, j: number) => {
  const d = M.unirD(M.dadoDe(e, o), o.pil.opc), al: Esc[][] = o.pil.alvos || [], cx = { voce: o.pil.ctrl, este: o.id, x: o.pil.x };
  const cand: Esc[] = [...e.jogs.map((_, k) => ({ jog: k })).filter(c => c.jog !== j && !e.jogs[c.jog].saiu),
    ...e.campo.map(id => e.objs[id]).filter(x => x.ctrl !== j).map(x => ({ o: x.id, ts: x.ts }))];
  al.forEach((l, i) => (l || []).forEach((_, k) => {
    const outro = (c: Esc) => !l.some((y, n) => n !== k && y && y.o === c.o && y.jog === c.jog);   // o mesmo alvo duas vezes no grupo, não
    const ok = (d.alvos || [])[i] ? cand.filter(c => outro(c) && M.alvoLegal(e, d.alvos[i], c, cx)) : [];
    if (ok.length) l[k] = ok[Math.floor(M.aleat(e) * ok.length)];
  }));
  M.eventosAlvo(e, al, o.id); M.log(e, o.n, 'alvos sorteados:', M.descAlvos(e, al));
};
