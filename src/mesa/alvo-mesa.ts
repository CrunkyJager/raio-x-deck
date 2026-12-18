// Escolher o alvo clicando na mesa (plano mesa-amigos, item 6.3; Arena). A pergunta de alvo ('escolha' com opções
// que trazem `ao`, perguntas.ts) abria a grade por cima e escondia a mesa. Aqui: quais opções têm o alvo à vista na
// mesa (permanente na fileira, Aura/Equipamento preso, terreno, ou um jogador) e onde ele está. Sem DOM: a tela
// (AlvoNaMesa.svelte) acha o elemento pelo `onde`.

/** Onde o alvo de uma opção aparece na mesa. k = o lugar (jogador) em que ele está desenhado. */
export type OndeAlvo =
  | { tipo: 'jog'; k: number }                // barra do jogador
  | { tipo: 'perm'; k: number; o: number }    // carta na fileira (data-oid)
  | { tipo: 'preso'; k: number; o: number }   // Aura/Equipamento preso a outra carta (data-oid, por baixo dela)
  | { tipo: 'terra'; k: number; o: number; i: number };   // terreno: fica num grupo "Forest ×3" (sem data-oid); i = índice da carta no deck do dono

export interface AlvoMesa { v: any; onde: OndeAlvo }

/** As opções da pergunta cujo alvo está na mesa, na ordem da pergunta. Vazio = não é pergunta de alvo ou o alvo está fora (cemitério, pilha…). */
export function alvosNaMesa(q: any, Q: any): AlvoMesa[] {
  if (!q || q.tipo !== 'escolha' || !Array.isArray(q.ops) || !Q || !Array.isArray(Q.j)) return [];
  const onde = new Map<number, OndeAlvo>();
  Q.j.forEach((p: any, k: number) => {
    if (!p) return;
    for (const x of p.perm || []) {
      if (x.id !== undefined) onde.set(x.id, { tipo: 'perm', k, o: x.id });
      for (const y of x.an || []) if (y.id !== undefined && !onde.has(y.id)) onde.set(y.id, { tipo: 'preso', k, o: y.id });
    }
    for (const l of p.tl || []) if (l.id !== undefined) onde.set(l.id, { tipo: 'terra', k, o: l.id, i: l.i });
  });
  const vivo = (k: number) => !!Q.j[k] && Q.j[k].vivo !== false;
  const l: AlvoMesa[] = [];
  for (const op of q.ops) {
    const ao = op && op.ao; if (!ao) continue;
    if (ao.j !== undefined) { if (vivo(ao.j)) l.push({ v: op.v, onde: { tipo: 'jog', k: ao.j } }); continue; }
    const w = ao.o !== undefined ? onde.get(ao.o) : undefined;
    if (w) l.push({ v: op.v, onde: w });
  }
  return l;
}

/** Seletor CSS do alvo dentro da mesa (a terra precisa do nome do grupo: `nomeTerra`). */
export function seletorAlvo(w: OndeAlvo, nomeTerra?: string): string {
  if (w.tipo === 'jog') return `.ja-lug[data-j="${w.k}"] .ja-bar`;
  if (w.tipo === 'terra') return `.ja-lug[data-j="${w.k}"] .ja-tc[data-n="${(nomeTerra || 'Terreno').replace(/["\\]/g, '\\$&')}"]`;
  return `.ja-lug [data-oid="${w.o}"]`;
}
