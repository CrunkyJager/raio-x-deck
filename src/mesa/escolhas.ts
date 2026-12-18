// src/mesa/escolhas.ts — reporte ULPY (16/12, "não bloqueei com o comandante"): o reporte só levava o registro, e sem as
// suas escolhas não dava para refazer a partida. Agora cada resposta vira uma linha legível ("T7 Bloqueio → Bloquear Voja
// com Safana") e o reporte leva também o que refaz a partida igual: semente, oponentes, a sua lista e as respostas cruas.

/** a pergunta como a tela recebe (perguntas.ts) */
type Perg = { tipo: string; t?: number; ops?: { v: any; n: string; a?: string }[]; alvos?: { v: any; n: string }[]; mao?: { v: any; n: string }[]; x?: { n: string }; fontes?: { n: string; pacs: { v: string }[] }[]; pilha?: number; nm?: number };

const igual = (a: any, b: any) => a === b || JSON.stringify(a) === JSON.stringify(b);
const nomeDe = (l: { v: any; n: string }[] | undefined, v: any) => (l || []).find(o => igual(o.v, v))?.n;

/** o que a pessoa respondeu, em português (uma linha, com o turno) */
export function textoEscolha(q: Perg, v: any): string {
  const t = q.t != null ? `T${q.t} ` : '';
  const r = (s: string) => t + s;
  switch (q.tipo) {
    case 'mulligan': return r(v === 1 ? 'Mão inicial → mulligan' : 'Mão inicial → manter');
    case 'lanca':
      if (v && typeof v === 'object' && v.aj) return r('Ajuste manual → ' + (v.txt || v.aj.q));
      if (v === -1) return r(q.pilha ? 'Deixar resolver' : 'Passar');
      if (typeof v === 'string' && /^cmd\d*$/.test(v)) return r('Conjurar o comandante');
      { const op: any = (q.ops || []).find(o => igual(o.v, v));
        if (!op) return r('Lance ' + JSON.stringify(v));
        return r(op.a === 'mana' ? 'Mana: ' + op.n : /^(Ativar|Conjurar|Baixar|Desvirar|Destrancar|Suspender|Prever|Tramar)\b/.test(op.n) ? op.n : (op.a === 'terreno' ? 'Baixar ' : 'Conjurar ') + op.n); }
    case 'ataque': {
      const at = (v && v.at) || [];
      if (!at.length) return r('Ataque → não atacar');
      return r(`Ataque → ${at.map((id: any) => nomeDe(q.ops, id) || '?').join(', ')} em ${nomeDe(q.alvos, v.alvo) || '?'}`);
    }
    case 'pagar': {
      const custo = q.x ? ` ${q.x.n}` : '';
      if (v === 'auto') return r(`Pagar${custo} → automático`);
      if (v === 'cancelar') return r(`Pagar${custo} → cancelar`);
      const ks: string[] = (v && v.k) || [];
      const fontes = ks.map(k => (q.fontes || []).find(f => f.pacs.some(p => p.v === k))?.n || '?');
      return r(`Pagar${custo} → ${fontes.join(', ') || 'nada'}`);
    }
    case 'fundo': case 'descarte': return r(`${q.tipo === 'fundo' ? 'Fundo do grimório' : 'Descartar'} → ${nomeDe(q.mao, v) || nomeDe(q.ops, v) || '?'}`);
    default: {
      const tit = q.x && q.x.n ? q.x.n : q.tipo;
      if (v === -1) return r(`${tit} → nenhum`);
      return r(`${tit} → ${nomeDe(q.ops, v) || (typeof v === 'number' && q.ops && q.ops[v] ? q.ops[v].n : JSON.stringify(v))}`);
    }
  }
}

/** a lista do deck jogado (o modelo da Mesa: M = cartas, base = índices, cmd/cmd2 = comandantes) em "3 Forest" */
export function listaDoModelo(D: any): string[] {
  if (!D || !Array.isArray(D.M)) return [];
  const q = new Map<string, number>();
  for (const i of D.base || []) { const n = D.M[i]?.nome; if (n) q.set(n, (q.get(n) || 0) + 1); }
  const cmds = [D.cmd, D.cmd2].filter(Boolean).map((c: any) => `Comandante: ${D.M[c.i]?.nome}`);
  return [...cmds, ...[...q].map(([n, k]) => `${k} ${n}`)];
}

export const LIMITE_ESC = 3000;   // a lista crua das respostas: acima disso não vai (o registro todo tem 12000)

/** o bloco que vai no fim do registro do reporte: as últimas escolhas legíveis e o que refaz a partida */
export function blocoEscolhas(p: { txt: (string | undefined)[]; esc: any[]; seed?: number; ops?: string[]; vida?: number; deck?: string[] }): string[] {
  if (!p.esc.length && !p.deck?.length) return [];
  const leg = p.txt.map((s, i) => `${i + 1}. ${s || '(escolha do amigo ou de antes)'}`).slice(-25);
  const cru = JSON.stringify(p.esc);
  return [
    `— suas escolhas (${p.esc.length}${p.esc.length > 25 ? ', as últimas 25' : ''}) —`, ...leg,
    `— para refazer: semente ${p.seed ?? '?'} · vida ${p.vida ?? '?'} · oponentes ${(p.ops || []).join(' | ') || '?'} —`,
    cru.length <= LIMITE_ESC ? `esc=${cru}` : `esc= (longa demais: ${p.esc.length} respostas)`,
    ...(p.deck && p.deck.length ? [`deck=${p.deck.join('; ')}`] : []),
  ];
}
