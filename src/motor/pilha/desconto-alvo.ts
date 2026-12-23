// src/motor/pilha/desconto-alvo.ts — "This spell costs {N} less to cast if it targets …" (601.2f, depois dos alvos de 601.2c).
// est reduzCusto afeta 'este' com seAlvo (um Alvo, o mesmo formato de alvos[]): o desconto vale se o alvo 0 escolhido
// também é legal para seAlvo (Not of This World: mágica ou habilidade que mira criatura sua de poder 7+). Para saber se
// dá para conjurar (antes dos alvos) vale o melhor alvo possível, como o desconto da Aura (estado/auras.ts, Strong Back).
// As reduções comuns (mana.ts, reducoes) pulam a estática com seAlvo.
import { M, type Alvo, type AlvoEscolhido, type Custo, type Ctx, type Dado, type Estado, type Estatica, type Obj } from '../nucleo';

const descontos = (d: Dado) => (d.est || []).filter((s: Estatica) => s.modo === 'reduzCusto' && s.afeta === 'este' && !!s.seAlvo && !s.deHabil);
M.estReduzAlvoOk = (s: Estatica) => s.afeta === 'este' && !s.deHabil && !s.de && !s.se && Number.isInteger(s.qtd) && s.qtd > 0
  && !!s.seAlvo && typeof s.seAlvo === 'object' && M.alvoSuportado(s.seAlvo as Alvo);
/** o custo c da mágica o com o desconto do alvo: alvos = os escolhidos; null = o melhor alvo possível */
M.descontoAlvo = (e: Estado, j: number, o: Obj, d: Dado, c: Custo, alvos: AlvoEscolhido[][] | null): Custo => {
  const ss = descontos(d); if (!c.g || !ss.length || !(d.alvos || []).length) return c;
  const ctx = { voce: j, este: o.id, alvos: [], ilegal: {} } as unknown as Ctx;
  const cand: AlvoEscolhido[] = alvos ? [((alvos[0] || [])[0])].filter(Boolean) : M.alvosPossiveis(e, d.alvos![0], ctx);
  const vale = (esc: AlvoEscolhido) => ss.filter((s: Estatica) => M.alvoLegal(e, s.seAlvo as Alvo, esc, ctx)).reduce((t: number, s: Estatica) => t + s.qtd, 0);
  const g = Math.max(0, ...cand.map(vale));
  return g ? { ...c, g: Math.max(0, c.g - g) } : c;
};
