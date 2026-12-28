// src/motor/mana-vida.ts — parte de mana.ts (28/12): símbolo colorido que pode sair em 2 de vida (107.4f), lido no custo final.
import { M, type Custo, type Estado, type Obj } from './nucleo';
// "For each {B} in a cost, you may pay 2 life rather than pay that mana" (K'rrik, est vidaPorCor {afeta:'voce', corMana}):
// em todo custo de mana de quem controla, o símbolo puro da cor vira phyrexiano (107.4f); híbrido e {2/B} ficam como estão.
// com f: só nas mágicas que batem e, com qtd, só N símbolos (Defiler of Vigor: "you may pay 2 life … cost {G} less", 601.2b/f)
M.vidaPorCor = (e: Estado, j: number, c: Custo, o?: Obj) => {
  if (!c || !c.p || !c.p.length) return c;
  const cores = new Set<string>(), n: Record<string, number> = {};
  for (const id of M.indiceCampo(e).est) { const F = e.objs[id]; if (F.ctrl !== j) continue;   // só quem tem estática
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'vidaPorCor' && s.afeta === 'voce' && /^[WUBRG]$/.test(s.corMana || '')) {
      const ctx = { voce: j, este: F.id };
      if (!s.f) cores.add(s.corMana); else if (o && M.bate(e, o, s.f, ctx)) n[s.corMana] = (n[s.corMana] || 0) + (M.qtdEst(e, s.qtd ?? 1, ctx) || 0);
    } }
  if (!cores.size && !Object.keys(n).length) return c;
  return { ...c, p: c.p.map((p: string) => cores.has(p) ? p + '/P' : n[p] > 0 ? (n[p]--, p + '/P') : p) };
};
