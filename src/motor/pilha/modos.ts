// src/motor/pilha/modos.ts — mágica/habilidade modal (CR 700.2, 601.2b): que modos dá para escolher, o custo deles (Spree,
// Tiered, Escalate) e a escolha. Saiu de pilha/escolher.ts em 16/12/2026 (WRAITHSEER nuvem: teto de tamanho).
import { M, type Ctx, type Custo, type Dado, type Efeito, type Estado, type Responder } from '../nucleo';
import { alvosUsados } from './alvos'; import { chuteDe } from './opcoes'; import { minAlvo } from './escolher';
// modo dá para escolher: efeitos que o núcleo sabe e alvos com opção legal (CR 601.2c)
function modoViavel(e: Estado, j: number, d: Dado, fx: Efeito[], cx?: Ctx) {   // cx: ctx do gatilho (Grenzo)
  if (!M.fxSuportado(fx, { topo: false })) return false;
  // 601.2b-c: modos antes do X; o alvo vale se algum X serve (Kozilek's Command)
  const cxa = { ...(cx || {}), voce: j, ...(d.custo && d.custo.x ? { x: 1e6 } : {}) };
  const temAlvo = (a: any) => a && M.alvoSuportado(a) && (minAlvo(a) === 0 || M.temAlvos(e, a, cxa, a.min ?? 1));
  return alvosUsados(fx).every(i => temAlvo((d.alvos || [])[i]));
}
M.modosViaveis = (e: Estado, j: number, d: Dado) => d.fx[0].modos.filter((m: Efeito[]) => modoViavel(e, j, d, m)).length;
// "the same mode more than once" com alvo: o banco escreve o modo de novo, cada cópia com o seu alvo (Fiery Confluence: destruir
// artefato ×3; Eldrazi Confluence). Cópia = os mesmos efeitos com um alvo de mesma definição; cop[k] = a 1ª cópia do grupo
const semModo = (a: any) => { if (!a) return a; const { modo: _m, ...r } = a; return r; };
const copias = (d: Dado, f: Efeito): number[] => {
  const alvo = (v: number) => JSON.stringify(semModo((d.alvos || [])[v]));
  const ass = f.modos.map((fx: Efeito[]) => JSON.stringify(fx, (k, v) => k === 'alvo' && Number.isInteger(v) ? alvo(v) : v));
  return ass.map((x: string) => ass.indexOf(x));
};
// dá para escolher o mínimo de modos (601.2b)? "You may choose the same mode more than once" (Fiery/Eldrazi Confluence;
// escolhe.repete = os modos que podem vir de novo): um modo repetível viável sozinho fecha o mínimo. Modo com alvo que
// repete é escrito de novo, com alvo próprio (cada cópia mira o seu), como no {P} (Season of the Burrow)
M.modosBastam = (e: Estado, j: number, d: Dado) => {
  const es = d.fx[0].escolhe || {}, rep = new Set<number>(es.repete || []), vi = d.fx[0].modos.map((m: Efeito[]) => modoViavel(e, j, d, m));
  return vi.some((v: boolean, k: number) => v && rep.has(k)) || vi.filter(Boolean).length >= (es.min ?? 1);
};
// custo a mais pelos modos escolhidos (601.2f): custoModos = um custo por modo (Tiered, Spree); escalar = por modo além do
// primeiro (Escalate, 702.120a)
export const custoModos = (f: Efeito, modos: number[]) => {
  const es = (f && f.escolhe) || {}; let c: any = {};
  if (es.custoModos) for (const m of modos) c = M.somaCusto(c, es.custoModos[m] || {});
  if (es.escalar && modos.length > 1) c = M.somaCusto(c, es.escalar, modos.length - 1);
  return c;
};
M.custoModos = custoModos;
// 601.2b/601.2f: mágica modal com custo por modo (Spree, Tiered, Escalate) só é conjurável se o MÍNIMO de modos viáveis
// couber no custo: cs (custos da mágica) × as combinações de min modos viáveis, cada uma com o custo somado dos modos
const combinar = (xs: number[], k: number): number[][] => k <= 0 ? [[]] : xs.flatMap((x, i) => combinar(xs.slice(i + 1), k - 1).map(r => [x, ...r]));
M.custosConj = (e: Estado, j: number, d: Dado, custo0: Custo, alts: Custo[] | null): Custo[] => {
  const cs = alts ? [...new Set(alts.map((a: Custo) => a.mana ? M.somaCusto(custo0, a.mana) : custo0))] : [custo0];   // "ou pague {1}": a mana entra no total
  const f = d.fx && d.fx.length === 1 && d.fx[0].op === 'modal' ? d.fx[0] : null, es = (f && f.escolhe) || {};
  if (!f || !(es.custoModos || es.escalar) || es.pontos) return cs;
  const vi = f.modos.map((_: Efeito[], k: number) => k).filter((k: number) => modoViavel(e, j, d, f.modos[k]));
  const ks = combinar(vi, Math.min(es.min ?? 1, vi.length));
  return cs.flatMap(c => ks.map(k => M.somaCusto(c, custoModos(f, k))));
};
// escolheu menos modos que o mínimo (nenhum coube): a mágica não pode ser conjurada (601.2b; o conjurar desiste)
M.modosCurtos = (d: Dado, modos: number[] | null) => !!modos && modos.length < Math.min((d.fx[0].escolhe || {}).min ?? 1, d.fx[0].modos.length);
// cabe(extra): o custo da mágica + extra ainda fecha (modo com custo que não dá para pagar não é oferecido)
type Cabe = (c: any, fora?: number[]) => boolean;   // dá para pagar (fora: as que viram para o escalate)
export function escolherModos(e: Estado, j: number, d: Dado, f: Efeito, ask: Responder, de?: number, cabe?: Cabe, cx?: Ctx) {
  const es = f.escolhe || { min: 1, max: 1 }, n = f.modos.length;
  let max = es.maxComChute ?? es.max ?? 1;   // maxComChute: escolher além de max obriga o chute (Inscription of Abundance)
  if (es.maxSe && M.condicao(e, es.maxSe.se, { voce: j })) max = es.maxSe.max;
  const modos: any[] = [];
  // "escolha um que não foi escolhido neste turno" (Monument to Endurance): memória por objeto (id+ts, 400.7) e turno
  // naoRepete: "choose one that hasn't been chosen" sem prazo (Silent Hallcreeper): a mesma memória, pela vida do objeto (sai e volta = outro)
  const F = (es.naoRepeteNoTurno || es.naoRepete) && de !== undefined ? e.objs[de] : null, chave = F ? de + ':' + F.ts : null;
  const MT = !chave ? null : es.naoRepete ? (e.modosVida ||= { usados: {} })
    : (e.modosTurno && e.modosTurno.t === e.turno.n ? e.modosTurno : (e.modosTurno = { t: e.turno.n, usados: {} }));
  // o processo roda de novo a cada resposta (pilha.ts rodarProc): a escolha gravada por esta mesma etapa não conta como usada
  // (Breeches: o modo com alvo sumia da lista no replay da pergunta de alvo e a resposta gravada caía noutro modo)
  const tok = e.proc ? e.proc.u + ':' + (e.proc.et || 0) : null, mt = MT && MT.tok && MT.tok[chave as string];
  const base0 = MT ? MT.usados[chave as string] || [] : [];
  const jaUsados = mt && tok && mt.t === tok ? base0.slice(0, base0.length - mt.n) : base0;
  if (es.pontos) {                                                  // CR 700.2h: "choose up to N {P} worth of modes" (Season of the Burrow): cada
    const P = es.pontos, rep = new Set(es.repete || []);            // modo custa P[m] patinhas; repete: os modos que podem vir mais de uma vez (700.2d).
    let resto = es.maxPontos ?? 0;                                  // Modo com alvo que repete é escrito de novo, com alvo próprio (cada vez mira o seu)
    for (;;) {
      const ops: any[] = [];
      if (modos.length >= (es.min ?? 1) && (!es.exatoPontos || resto === 0)) ops.push({ a: 'pronto' });   // exatoPontos: "total exactly 4" (Pick Your Poison)
      for (let m = 0; m < n; m++)
        if ((P[m] ?? 1) <= resto && (rep.has(m) || !modos.includes(m)) && modoViavel(e, j, d, f.modos[m], cx)) ops.push({ a: 'modo', m });
      if (!ops.length || (ops.length === 1 && ops[0].a === 'pronto')) break;
      const r = ask(j, 'modo', ops, { de, modos: f.modos, pontos: P, resto });
      if (r.a === 'pronto') break;
      modos.push(r.m); resto -= P[r.m] ?? 1;
    }
    return modos.sort((a, b) => a - b);                             // na ordem impressa (700.2: repetido fica junto)
  }
  const rep = new Set<number>(es.repete || []);   // 700.2d: "you may choose the same mode more than once"
  const cop: number[] = es.repete ? copias(d, f) : f.modos.map((_: Efeito[], k: number) => k);
  while (modos.length < (rep.size ? max : Math.min(max, n))) {
    const ops: any[] = [];
    if (modos.length >= (es.min ?? 1)) ops.push({ a: 'pronto' });
    const temCusto = !!(es.custoModos || es.escalar || es.escalarVirar || es.maxComChute);
    const ch = (k: number) => es.maxComChute && k > (es.max ?? 1) ? chuteDe(d).custo : {};
    const vir = es.escalarVirar && modos.length ? M.escalaVira(e, j, modos.length) : [];   // quem viraria com mais um modo; null = faltam criaturas
    const cabeCom = (m: number) => !temCusto || !cabe || (!!vir && cabe(M.somaCusto(custoModos(f, [...modos, m]), ch(modos.length + 1)), vir));
    const livre = (k: number) => (rep.has(k) || !modos.includes(k)) && !jaUsados.includes(k) && modoViavel(e, j, d, f.modos[k], cx) && cabeCom(k);
    const vai: Record<number, number> = {};   // modo oferecido → a cópia que entra (cópias: um modo só na pergunta)
    for (let m = 0; m < n; m++) {   // CR 700.2d
      if (cop[m] !== m) continue;
      const k = livre(m) ? m : cop.findIndex((c, i) => c === m && i !== m && livre(i));
      if (k >= 0) { vai[m] = k; ops.push({ a: 'modo', m }); }
    }
    if (!ops.length || (ops.length === 1 && ops[0].a === 'pronto')) break;
    const r = ask(j, 'modo', ops, { de, modos: f.modos }); if (r.a === 'pronto') break;
    modos.push(vai[r.m] ?? r.m);
  }
  if (MT) { MT.usados[chave as string] = jaUsados.concat(modos); if (tok) (MT.tok ||= {})[chave as string] = { t: tok, n: modos.length }; }
  return modos.sort((a, b) => a - b);
}
M.escolherModos = (e: Estado, j: number, d: Dado, f: Efeito, ask: Responder, de?: number, cx?: Ctx) => escolherModos(e, j, d, f, ask, de, undefined, cx);
