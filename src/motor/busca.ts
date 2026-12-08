// src/motor/busca.ts — o agente escolhe a carta na busca do grimório (701.19). Separado de agentes.ts (trava de tamanho).
import { M, type Estado, type Obj, type Pergunta } from './nucleo';
import { valorCarta } from './ia/valor';
// buscar no grimório (701.19): qual carta pegar. Antes era sempre a 1ª candidata, isto é, a ordem do grimório (ao acaso):
// Cultivate pegava um básico qualquer e Demonic Tutor uma carta qualquer. Terreno: o que dá mais cores da identidade que
// ainda faltam (campo + terrenos na mão); empate, a cor mais pedida pelos custos da mão e do comandante. Outra carta: o
// valor Raio-X que a IA já usa (ia/valor.ts), e o valor de mana no empate.
const coresQueDa = (e: Estado, o: Obj) => {
  const s = new Set<string>();
  for (const a of M.atvDe(e, o)) if (a.deMana) for (const f of a.fx || [])
    if (f.op === 'mana') for (const c of M.coresDeProd(e, o, f.prod) || []) if (c !== 'C') s.add(c);
  return s;
};
M.escolherBusca = (e: Estado, p: Pergunta) => {
  const J = e.jogs[p.j], o = (id: number) => e.objs[id], terra = (x: Obj) => M.temTipo(e, x, 'Land');
  let tem: Set<string> | null = null, pede: Record<string, number> = {};
  const preparar = () => {
    tem = new Set();
    for (const id of e.campo) { const x = o(id); if (x.ctrl === p.j) coresQueDa(e, x).forEach(c => tem!.add(c)); }
    for (const id of J.zonas.mao) { const x = o(id); if (terra(x)) coresQueDa(e, x).forEach(c => tem!.add(c)); }
    for (const id of [...J.zonas.mao, ...J.zonas.comando]) {
      const x = o(id); if (!x || terra(x)) continue;
      const peso = J.zonas.comando.includes(id) ? 2 : 1;
      for (const c of M.simbolos(M.dadoDe(e, x).custo || {}).cor) if (c !== 'C') pede[c] = (pede[c] || 0) + peso;
    }
  };
  const nota = (x: Obj) => {
    if (!terra(x)) return valorCarta(x.n) + 0.05 * (M.dadoDe(e, x).vm || 0);
    if (!tem) preparar();
    const ci = J.ci || '', da = [...coresQueDa(e, x)].filter(c => ci.includes(c));
    const total = Object.values(pede).reduce((t, n) => t + n, 0) || 1;
    return 2 * da.filter(c => !tem!.has(c)).length + da.reduce((t, c) => t + (pede[c] || 0), 0) / total + 0.01 * da.length;
  };
  let b = -1, bv = -Infinity;
  p.ops.forEach((op, k) => { if (op.a === 'nenhum' || !op.id) return; const v = nota(o(op.id)); if (v > bv) { bv = v; b = k; } });
  return b >= 0 ? b : 0;
};
