// src/motor/fx/extra.ts — regras das cartas do motor-faltas (lotes 21+) que não cabem nos arquivos no teto de tamanho
// (testes/tamanho.test.ts). Cada função fica pendurada em M e o arquivo de origem só chama numa linha.
import { M, type Ctx, type Efeito, type Estado, type Obj, type PalavraChave, type Pergunta } from '../nucleo';
import type { AlvoEscolhido } from '../nucleo';
import { pagouParaImpedir } from '../efeitos';

// ---- começo do jogo (103.6a): Leylines e Gemstone Caverns (turno.ts) ----
const kwComeco = (e: Estado, id: number) => (M.dadoDe(e, e.objs[id]).kw || []).find((k: PalavraChave) => k.k === 'comecaNoCampo');
/** a próxima pergunta do começo: exilar da mão (a Caverns posta) ou começar com a carta no campo; null = acabou */
M.perguntaInicial = (e: Estado, m: any, n: number): Pergunta | null => {
  if (m.exilarMao) {                                                // "If you do, exile a card from your hand"
    const { j, q } = m.exilarMao, mao = e.jogs[j].zonas.mao;
    m.exilarMao = q > 1 && mao.length > 1 ? { j, q: q - 1 } : null;
    if (mao.length) return { j, tipo: 'exilarMao', ops: mao.map(id => ({ a: 'exilar', id })), ctx: { faltam: q } };
  }
  m.leyVistas = m.leyVistas || [];
  for (let i = 0; i < n; i++) {                                     // na ordem do turno; naoPrimeiro: "you're not the starting player"
    const j = (e.turno.primeiro + i) % n;
    const pode = (x: number) => { const k = kwComeco(e, x); return !!k && !m.leyVistas.includes(x) && !(k.naoPrimeiro && j === e.turno.primeiro); };
    const id = e.jogs[j].zonas.mao.find(pode);
    if (id !== undefined) { m.leyVistas.push(id); return { j, tipo: 'comecaNoCampo', ops: [{ a: 'sim', id }, { a: 'nao', id }], ctx: { de: id } }; }
  }
  return null;
};
M.respComeco = (e: Estado, p: Pergunta, op: any) => {
  if (op.a !== 'sim') return;
  const k = kwComeco(e, op.id) || ({} as PalavraChave);
  M.mover(e, op.id, 'campo'); M.log(e, e.jogs[p.j].nome, 'começa o jogo com', e.objs[op.id].n, 'no campo');
  for (const [t, q] of Object.entries(k.comMarc || {})) M.porMarcadores(e, e.objs[op.id], t, q as number);   // "with a luck counter on it"
  if (k.exilar) e.mull.exilarMao = { j: p.j, q: k.exilar };
};

// ---- combate: sombra (702.28b) — só bloqueia e só é bloqueada por criaturas com sombra (combate.ts) ----
M.sombraImpede = (e: Estado, at: Obj, b: Obj) => M.temKw(e, at, 'sombra') !== M.temKw(e, b, 'sombra');

// ---- ficha cópia de um alvo que já saiu (efeitos.ts copiaDe) ----
const lkiDoAlvo = (de: any, ctx: Ctx) =>
  de && typeof de === 'object' && Number.isInteger(de.alvo) && ctx.lki && ctx.lki.alvos ? (ctx.lki.alvos[de.alvo] || [])[0] || null : null;
/** "destroy target creature… creates two tokens that are copies of that creature" (Saw in Half): como estava (LKI, 707.2) */
M.srcDoLki = (e: Estado, de: any, ctx: Ctx) => { const l = lkiDoAlvo(de, ctx); return l && e.objs[l.id] ? { ...e.objs[l.id], n: l.n, face: l.face } : null; };
/** ptMetade: "half that creature's power … toughness" = o P/R dela como estava na resolução, não o impresso (Saw in Half) */
M.ptMetadeLki = (r: any, de: any, ctx: Ctx) => {
  const l = lkiDoAlvo(de, ctx);
  if (l && Number.isFinite(l.poder) && Array.isArray(r.pt)) r.pt = [Math.ceil(l.poder / 2), Math.ceil(l.resist / 2)];
  return r;
};

// ---- pilha ----
/** "change the target of target spell with a single target to this creature" (Hydroelectric Specimen, 115.7a): só se esta
 *  criatura é alvo legal para aquela mágica; senão o alvo fica. Devolve true (o trocarAlvos segue para o próximo objeto). */
M.trocarParaEste = (e: Estado, o: Obj, ctx: Ctx) => {
  const F = e.objs[ctx.este]; if (!F || F.zona !== 'campo') return true;
  const d = o.hab ? { alvos: o.hab.alvos } : M.unirD(M.dadoDe(e, o), o.pil.opc), al = o.pil.alvos || [];
  const i = al.findIndex((l: AlvoEscolhido[]) => (l || []).some(Boolean)); if (i < 0 || !(d.alvos || [])[i]) return true;
  const k = al[i].findIndex(Boolean), novo = { o: F.id, ts: F.ts };
  if (al[i][k].o === F.id || !M.alvoLegal(e, d.alvos[i], novo, { voce: o.pil.ctrl, este: o.id, x: o.pil.x })) return true;
  al[i][k] = novo; M.eventosAlvo(e, al, o.id); M.log(e, o.n, 'passa a mirar', F.n);
  return true;
};
/** jogar com um: "choose an exiled card … You may play it this turn" (Dauthi Voidwalker): uma só, escolhida agora */
M.soUm = (cs: Obj[], f: Efeito, ask: any, j: number) => {
  if (!f.um || cs.length <= 1) return cs;
  const r = ask(j, 'um', cs.map(o => ({ a: 'um', id: o.id })), { op: 'jogar' });
  return cs.filter(o => o.id === r.id);
};

/** agente básico, pergunta 'um': "a creature you control" sem alvo = a de mais poder; jogar de graça (Dauthi) = a mais cara */
M.valorUm = (e: Estado, p: Pergunta, o: Obj) => p.ctx && p.ctx.op === 'jogar' ? M.dadoDe(e, o).vm || 0 : M.poder(e, o);

// ---- mover com cadaPaga (estado/leituras.ts escolherMover) ----
/** "choose two cards … For each of those cards, pay 4 life or put the card on top" (Sylvan Library): escolhe as N; cada uma
 *  fica onde está se quem move pagar o custo (pergunta 'aMenosQuePagar' op 'pagando', uma por carta) */
M.cadaPaga = (e: Estado, ask: any, j: number, cand: number[], nq: number, f: any, ctx: Ctx) => {
  const ids: number[] = M.escolherMover(e, ask, j, cand, nq, { ...f, cadaPaga: undefined });
  const aMenosQue = { quem: f.quem || 'voce', custo: f.cadaPaga };
  return ids.filter(id => !pagouParaImpedir(e, { op: 'pagando', quem: f.quem, aMenosQue, carta: id } as any, ctx, ask));
};
