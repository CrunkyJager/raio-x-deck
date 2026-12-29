// src/motor/ia/dragar.ts — a IA na pergunta 'dragar' (702.52a) e nas trocas de compra com opções (Abundance). Saiu de agentes.ts (teto, 29/12).
import { M, type Dado, type Efeito, type Estado, type Pergunta, type Alvo, type Gatilho } from '../nucleo';

// dragar (702.52a): troca a compra quando a carta de volta vale mais que uma compra às cegas e o grimório aguenta
// (sobram 10+ depois de moer). Vale mais: ela devolve terrenos do cemitério e há 2+ lá (Life from the Loam); você tem
// gatilho de moer/cemitério no campo; ou é mágica cara (vm 3+). Senão compra.
M.escolheDragar = (e: Estado, p: Pergunta) => {
  const J = e.jogs[p.j], o = (id: number) => e.objs[id];
  const terrasCem = J.zonas.cemiterio.filter(id => M.temTipo(e, o(id), 'Land')).length;
  const plano = e.campo.some(id => o(id).ctrl === p.j && (M.dadoDe(e, o(id)).gat || []).some((g: Gatilho) => g.ev === 'moe' || g.ev === 'moeGrupo'));
  const devolveTerra = (d: Dado) => (d.fx || []).some((f: Efeito) => f.op === 'mover' && f.para === 'mao' && f.de === 'cemiterio')
    && (d.alvos || []).some((a: Alvo) => a.f && a.f.zona === 'cemiterio' && (a.f.tipo || []).includes('Land'));
  let b = 0, bv = 0;
  const terraMao = J.zonas.mao.filter(id => M.temTipo(e, o(id), 'Land')).length;
  const terraCampo = e.campo.filter(id => o(id).ctrl === p.j && M.temTipo(e, o(id), 'Land')).length;
  p.ops.forEach((op, k) => {
    if (op.a === 'emVez') {                                         // Abundance: terreno com 0 na mão e < 7 no campo; senão não-terreno
      const f = ((M.dadoDe(e, o(op.id)).subst || []).find((x: any) => x.opcoes)?.opcoes[op.k] || [])[0] || {}, alvo = (f.ateAchar && f.ateAchar.f) || {};
      const terra = (alvo.tipo || []).includes('Land'), v = terra ? (!terraMao && terraCampo < 7 ? 2.5 : 0) : (terraMao || terraCampo >= 7 ? 1 : 0);
      if (v > bv) { bv = v; b = k; } return;
    }
    if (op.a !== 'dragar' || J.zonas.grimorio.length - op.n < 10) return;
    const d = M.dadoDe(e, o(op.id));
    const v = (devolveTerra(d) && terrasCem >= 2 ? 3 : 0) + (plano ? 2 : 0) + ((d.vm || 0) >= 3 ? 1.5 : 0);
    if (v > bv) { bv = v; b = k; }
  });
  return b;
};
