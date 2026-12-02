/* Montar guiado, passo 2: a ideia (temas, bracket e orçamento). */
import { base, raioX, type Dic } from './base';
import { perfil } from './perfil';

// ---------- passo 2: a ideia ----------
export const CONC = () => raioX.CONCEITOS || [];
export function triboDeck() { const d = base.deck(); for (const n of d.cmds) { const t = perfil(n).tribo; if (t) return t; } return ''; }
export function temasIdeia() {
  const d = base.deck(), t = d.ideia.texto || '';
  if (!d.ideia.man) { d.ideia.man = {}; for (const n of d.cmds) for (const k of perfil(n).temas) d.ideia.man[k] = true; if (triboDeck()) d.ideia.man.tribe = true; }
  const on = new Set(CONC().filter(x => x.rx.test(t)).map(x => x.k));
  const tb = triboDeck(); if (tb && new RegExp('\\b' + tb.toLowerCase().slice(0, 5), 'i').test(t)) on.add('tribe');
  for (const [k, v] of Object.entries(d.ideia.man)) v ? on.add(k) : on.delete(k);
  if (!tb) on.delete('tribe');
  return on;
}
// a ideia também vale para a aba Trocas (mesma chave que a análise usa)
export function salvaConceito() {
  const d = base.deck(); if (!d.cmds.length) return;
  const on = temasIdeia(); const man: Dic<boolean> = {}; for (const x of CONC()) man[x.k] = on.has(x.k);
  try {
    const k = 'raiox:conceito:' + d.cmds.join('+');
    const old = JSON.parse(localStorage.getItem(k) || '{}');
    localStorage.setItem(k, JSON.stringify(Object.assign(old, { text: d.ideia.texto || '', man, mode: old.mode || 'seguir', br: d.alvo.br || '', teto: d.alvo.teto || '', tetoCarta: d.alvo.tetoCarta || '' })));
  } catch (e) {}
}
export const BR_TX: Dic<string> = { '': 'Sem limite: a ferramenta só sugere, não barra nada.', 2: 'Bracket 2 (casual): sem game changers, sem destruir terrenos em massa, sem turnos extras em sequência, poucos tutores.', 3: 'Bracket 3 (otimizado): até 3 game changers, sem destruir terrenos em massa, sem turnos extras em sequência.', 4: 'Bracket 4 (alto poder): vale tudo que não é banido.' };

// ações do passo 2 (sem redesenhar: a tela só acende os temas)
export const acoesPasso2 = {
  ideiaTexto(v: string) { base.deck().ideia.texto = v; base.toque(); const on = temasIdeia(); salvaConceito(); return on; },
  chip(k: string, agora: boolean) { base.deck().ideia.man![k] = agora; base.toque(); salvaConceito(); },
  br(v: string) { base.deck().alvo.br = v; base.toque(); salvaConceito(); return BR_TX[v || '']; },
  teto(k: 'teto' | 'tetoCarta', v: string) { base.deck().alvo[k] = v.trim(); base.toque(); salvaConceito(); },
  par() { const d = base.deck(); d.passo = 4; base.Q().cmd = true; base.Q().txt = ''; base.toque(); base.desenha(); },
  troca() { const d = base.deck(); if (Object.keys(d.cartas).length && !base.confirmar('Trocar de comandante? As cartas que não couberem nas cores novas vão ficar marcadas.')) return; d.cmds = []; d.passo = 1; d.ideia = { texto: '', man: null }; base.toque(); base.desenha(); },
};
