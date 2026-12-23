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
  c = miraMag(e, j, o, d, c, alvos);
  const ss = descontos(d); if (!c.g || !ss.length || !(d.alvos || []).length) return c;
  const ctx = { voce: j, este: o.id, alvos: [], ilegal: {} } as unknown as Ctx;
  const cand: AlvoEscolhido[] = alvos ? [((alvos[0] || [])[0])].filter(Boolean) : M.alvosPossiveis(e, d.alvos![0], ctx);
  const vale = (esc: AlvoEscolhido) => ss.filter((s: Estatica) => M.alvoLegal(e, s.seAlvo as Alvo, esc, ctx)).reduce((t: number, s: Estatica) => t + s.qtd, 0);
  const g = Math.max(0, ...cand.map(vale));
  return g ? { ...c, g: Math.max(0, c.g - g) } : c;
};
// "Spells you cast that target a creature cost {2} less to cast" (Killian, Ink Duelist): a mesma estática do Strong Back
// (reduzCusto aoMirar, de = filtro da mágica, afeta = filtro do alvo; estado/auras.ts) vale para qualquer mágica com alvos[]:
// cada fonte conta uma vez se algum alvo escolhido bate (601.2f); antes dos alvos, o melhor alvo possível de cada lista.
// A Aura que mira o que vai encantar já tem o desconto pelo encantar (pilha.ts, encO): aqui ficam só os alvos[].
const miraMag = (e: Estado, j: number, o: Obj, d: Dado, c: Custo, alvos: AlvoEscolhido[][] | null): Custo => {
  if (!c.g || !(d.alvos || []).length || !temMiraMag(e, j)) return c;
  const ctx = { voce: j, este: o.id, alvos: [], ilegal: {} } as unknown as Ctx;
  let g = 0;
  if (alvos) { const os = alvos.flat().filter((a: AlvoEscolhido) => a && a.o !== undefined);
    for (const id of M.indiceCampo(e).est) { const F = e.objs[id]; if (!F || F.ctrl !== j) continue;
      for (const s of M.dadoDe(e, F).est || []) if (M.estReduzMagOk(s) && M.bate(e, o, { zona: o.zona, ...s.de }, { voce: F.ctrl, este: F.id })
        && os.some((a: AlvoEscolhido) => M.bate(e, e.objs[a.o!], s.afeta, { voce: F.ctrl, este: F.id }))) g += s.qtd; } }
  else for (const A of d.alvos || []) g = Math.max(g, ...M.alvosPossiveis(e, A, ctx).map((x: AlvoEscolhido) => M.reducaoMag(e, j, x, o)));
  return g ? { ...c, g: Math.max(0, c.g - g) } : c;
};
const temMiraMag = (e: Estado, j: number) => M.indiceCampo(e).est.some((id: number) => { const F = e.objs[id];
  return !!F && F.ctrl === j && (M.dadoDe(e, F).est || []).some((s: Estatica) => M.estReduzMagOk(s)); });
