// src/motor/pilha/permissoes.ts — parte de pilha.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Ctx, type Estado, type Estatica, type Obj, type PalavraChave, type Zona } from '../nucleo';

export function permissoes(e: Estado, j: number): { s: Estatica; ctx: Ctx }[] {
  const mk = M.memo && 'pj' + j; if (mk && M.memo[mk]) return M.memo[mk];
  const r: ReturnType<typeof permissoes> = [];
  const le = (S: Obj, zonaFonte: Zona) => {
    for (const s of M.dadoDe(e, S).est || []) {
      if (s.modo !== 'podeJogar' || (s.de !== 'cemiterio' && s.de !== 'grimorio' && s.de !== 'exilio') || !s.afeta || typeof s.afeta !== 'object' || !M.filtroOk(s.afeta)) continue;
      if (s.de === 'grimorio' && (zonaFonte !== 'campo' || !s.afeta.topo)) continue;
      if (s.de === 'exilio' && zonaFonte !== 'campo') continue;         // "cards exiled with Valgavoth": a fonte no campo   // do grimório: só a do topo, com a fonte no campo
      if (zonaFonte === 'cemiterio' && !s.afeta.este) continue;      // no cemitério só vale a permissão para si mesma
      if (s.limite && S.permUso && S.permUso.t === e.turno.n && S.permUso.ts === S.ts) continue;   // "once during each of your turns" (Kess): já usou
      r.push({ s, ctx: { voce: j, este: S.id } });
    }
  };
  for (const id of e.campo) if (e.objs[id].ctrl === j) le(e.objs[id], 'campo');
  for (const id of e.jogs[j].zonas.cemiterio) le(e.objs[id], 'cemiterio');
  r.push(...M.permTemp(e, j)); if (mk) M.memo[mk] = r;   // + as de efeito temporário / emblema (fx/temporario.ts)
  return r;
}
M.temPermissaoCemiterio = (e: Estado, j: number) => permissoes(e, j).some(p => p.s.de === 'cemiterio');
export const permTopo = (e: Estado, j: number) => permissoes(e, j).some(p => p.s.de === 'grimorio');
// "olhe a carta do topo do seu grimório a qualquer momento" (est podeOlhar, 401.5) com a fonte no campo
// "play with the top card of your library revealed" (est revelaTopo, 401.5; Conspicuous Snoop): todos veem o topo
M.topoRevelado = (e: Estado, j: number) => e.campo.some(id => {
  const S = e.objs[id]; return S.ctrl === j && (M.dadoDe(e, S).est || []).some((s: Estatica) => s.modo === 'revelaTopo'); });
M.olhaTopo = (e: Estado, j: number) => M.topoRevelado(e, j) || e.campo.some(id => { const S = e.objs[id]; return S.ctrl === j && (M.dadoDe(e, S).est || []).some((s: Estatica) => s.modo === 'podeOlhar' && s.afeta && s.afeta.topo && (() => { try { return M.condicao(e, s.se, { voce: j, este: id }); } catch (_) { return false; } })()); });
// permissão dada por efeito (op jogar com dura): o mesmo objeto (id e ts, CR 400.7) em qualquer zona fora do campo
M.permJogar = (e: Estado, j: number, o: Obj) => { const l = e.permJogar; if (!l || !l.length) return null; for (const p of l) if (p.j === j && p.id === o.id && p.ts === o.ts && o.zona !== 'campo' && o.zona !== 'pilha') return p; return null; };
// recapitular (CR 702.34): conjurar do cemitério pelo custo de recapitular; ao sair da pilha vai para o exílio (702.34a)
// flashback dado a cartas do cemitério por efeito "neste turno" (Past in Flames, 702.34a): custo = o custo de mana da carta
const flashDado = (e: Estado, o: Obj) => {
  for (const t of e.efTemp || []) for (const s of t.est) if (s.modo === 'darFlashback' && M.tempTem(t, o)) return M.dadoDe(e, o).custo || null;   // a carta alvo (Flashback, Snapcaster): presa por id+ts
  else if (s.modo === 'continuo' && s.afeta && s.afeta.zona === 'cemiterio') {
    const k = (s.kw || []).find((x: PalavraChave) => x.k === 'flashback');
    if (k && M.bate(e, o, s.afeta, { voce: t.ctrl, este: -1 })) return k.custo || M.dadoDe(e, o).custo || null;
  }
  return null;
};
// palavra-chave k numa mágica na pilha (as camadas não olham a pilha): as dela + est continuo afeta {zona:'pilha'} das
// permanentes do controlador (First Sliver: cascata; Prismari: tempestade) + os efeitos temporários iguais (Yidris)
M.kwNaPilha = (e: Estado, o: Obj, k: string) => { let n = (M.dadoDe(e, o).kw || []).filter((x: PalavraChave) => x.k === k).length;
  const da = (s: Estatica, ctrl: number, este: number) => s.modo === 'continuo' && s.afeta && typeof s.afeta === 'object' && s.afeta.zona === 'pilha'
    && ctrl === o.ctrl && M.bate(e, o, s.afeta, { voce: ctrl, este })
    && (!s.se || M.condicao(e, s.se, { voce: ctrl, este })) ? (s.kw || []).filter((x: PalavraChave) => x.k === k).length : 0;   // se: Maelstrom Nexus
  for (const id of e.campo) { const p = e.objs[id]; for (const s of M.dadoDe(e, p).est || []) n += da(s, p.ctrl, p.id); }
  for (const t of e.efTemp || []) if (!t.mag || (t.mag.id === o.id && t.mag.ts === o.ts)) for (const s of t.est) n += da(s, t.ctrl, -1); return n;
};
M.cascatas = (e: Estado, o: Obj) => M.kwNaPilha(e, o, 'cascata');   // 702.85
export const flashDe = (e: Estado, o: Obj) => { const k = (M.dadoDe(e, o).kw || []).find((x: PalavraChave) => (x.k === 'flashback' || (x.k === 'harmonizar' && o.zona !== 'mao')) && (x.custo || x.pagar)); return k ? k.custo || {} : o.zona === 'cemiterio' && e.efTemp && e.efTemp.length ? flashDado(e, o) : null; };
export const porFlash = (e: Estado, j: number, o: Obj) => o.zona === 'cemiterio' && o.dono === j && !!flashDe(e, o) && !M.podeJogarDe(e, j, o);
M.porFlash = porFlash;
// fuga (CR 702.138): conjurar do cemitério pagando o custo de fuga + exilar N OUTRAS cartas do seu cemitério. Da própria
// carta (kw fuga {custo, exilar, comMarc}: Ox of Agonas) ou dada por um permanente seu (est darFuga {afeta, exilar}: Underworld
// Breach, custo = o custo de mana dela). "Foge com N marcadores" (702.138c) só vale se fugiu.
export const fugaDe = (e: Estado, j: number, o: Obj) => {
  if (o.zona !== 'cemiterio' || o.dono !== j) return null;
  const k = (M.dadoDe(e, o).kw || []).find((x: PalavraChave) => x.k === 'fuga' && x.custo && Number.isInteger(x.exilar));
  if (k) return { mana: k.custo, exilar: k.exilar, comMarc: k.comMarc || null };
  const fs = M.memo ? (M.memo['fg' + j] ??= e.campo.filter(id => e.objs[id].ctrl === j && (M.dadoDe(e, e.objs[id]).est || []).some((s: Estatica) => s.modo === 'darRetrace' || s.modo === 'darFuga'))) : e.campo;   // T50: só quem dá fuga/retrace
  for (const id of fs) {
    const F = e.objs[id]; if (F.ctrl !== j) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'darRetrace' && s.afeta && M.dadoDe(e, o).custo && (!s.se || M.condicao(e, s.se, { voce: j, este: F.id })) && M.bate(e, o, { ...s.afeta, zona: 'cemiterio' }, { voce: j, este: F.id }) && (!s.se || (() => { try { return M.condicao(e, s.se, { voce: j, este: F.id }); } catch (_) { return false; } })())) return { mana: M.dadoDe(e, o).custo, exilar: 0, comMarc: null, descTerreno: true };   // 702.81a retrace: + descartar um terreno
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'darFuga' && Number.isInteger(s.exilar) && M.dadoDe(e, o).custo && M.bate(e, o, { ...s.afeta, zona: 'cemiterio' }, { voce: j, este: F.id })) return { mana: M.dadoDe(e, o).custo, exilar: s.exilar, comMarc: null };
  }
  return null;
};
export const porFuga = (e: Estado, j: number, o: Obj) => !porFlash(e, j, o) && !M.podeJogarDe(e, j, o) && (() => { const f = fugaDe(e, j, o); return !!f && e.jogs[j].zonas.cemiterio.length - 1 >= f.exilar && (!f.descTerreno || terrasNaMao(e, j).length > 0); })();
export const terrasNaMao = (e: Estado, j: number) => e.jogs[j].zonas.mao.filter(id => (M.dadoDe(e, e.objs[id]).tipos || []).includes('Land'));
M.porFuga = porFuga; M.fugaDe = fugaDe;
// custo alternativo da própria carta (CR 118.9): "você pode conjurar sem pagar o custo de mana se controla um
// comandante" (Deflecting Swat, Fierce Guardianship) ou outro custo de mana. Lido: afeta 'este' com gratis ou
// pagar.mana, e 'se'. Usa o alternativo mais barato; pagar o normal é escolha de quem conjura (118.9: a ação 'conjurar'
// com normal ignora todo alternativo de mana, rondar incluído; o agente básico pega o mais barato). Pagar vida,
// com parte física (Force of Will, Sephara, Flare of Fortitude): estAltFisOk, uma opção de conjurar {alt: i}.
// Dado por uma permanente sua a outras cartas (afeta filtro: Dracogenesis, Rooftop Storm, Bolas's Citadel, Demon of
// Fate's Design): grátis, {0}, mana, ou vida (pagar.vida: número ou {conta:{de:'evento', o:'vm'}} = o valor de mana da mágica;
// CR 119.4: só paga quem tem essa vida). limite 1 = uma vez por turno. Pagar vida ou não é decisão de quem conjura: a ação
// 'conjurar' com semVida conjura pelo custo normal (o agente básico só paga vida se sobrar mais de 10, agentes.ts).
export const altVidaOk = (v: unknown) => { if (Number.isInteger(v)) return true; const q = M.qn(v); return !!q && typeof q === 'object' && Object.keys(q).length === 1 && !!q.conta && q.conta.de === 'evento' && q.conta.o === 'vm' && Object.keys(q.conta).length === 2; };   // nome velho vmDoEvento entra por M.qn (contagem.ts)
// só mana/grátis desta carta, ou dado por permanente sua (afeta filtro; pode ser {0}, mana ou vida)
