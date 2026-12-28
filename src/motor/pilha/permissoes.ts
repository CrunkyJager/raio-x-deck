// src/motor/pilha/permissoes.ts — parte de pilha.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Ctx, type Dado, type Estado, type Estatica, type Obj, type PalavraChave, type Zona } from '../nucleo';
import { flashDado } from './flash-dado';
import { fugaDe } from './fuga';
export { fugaDe };

export function permissoes(e: Estado, j: number): { s: Estatica; ctx: Ctx }[] {
  const mk = M.memo && 'pj' + j; if (mk && M.memo[mk]) return M.memo[mk];
  const r: ReturnType<typeof permissoes> = [];
  const le = (S: Obj, zonaFonte: Zona) => {
    for (const s of M.dadoDe(e, S).est || []) {
      if (s.modo !== 'podeJogar' || (s.de !== 'cemiterio' && s.de !== 'grimorio' && s.de !== 'exilio') || !s.afeta || typeof s.afeta !== 'object' || !M.filtroOk(s.afeta)) continue;
      if (s.de === 'grimorio' && (zonaFonte !== 'campo' || !s.afeta.topo)) continue;
      if ((s.de === 'exilio' && zonaFonte === 'cemiterio') || (zonaFonte === 'exilio' && !(s.de === 'exilio' && s.afeta.este))) continue;         // "cards exiled with Valgavoth": a fonte no campo   // do grimório: só a do topo, com a fonte no campo
      if (zonaFonte === 'cemiterio' && !s.afeta.este) continue;      // no cemitério só vale a permissão para si mesma
      if (s.limite && S.permUso && S.permUso.t === e.turno.n && S.permUso.ts === S.ts) continue;   // "once during each of your turns" (Kess): já usou
      r.push({ s, ctx: { voce: j, este: S.id } });
    }
  };
  for (const id of e.campo) if (e.objs[id].ctrl === j) le(e.objs[id], 'campo');
  for (const z of ['cemiterio', 'exilio'] as const) for (const id of e.jogs[j].zonas[z]) if (!e.objs[id].faceBaixo) le(e.objs[id], z);   // exilio: Squee
  r.push(...M.permTemp(e, j)); if (mk) M.memo[mk] = r;   // + as de efeito temporário / emblema (fx/temporario.ts)
  return r;
}
M.temPermissaoCemiterio = (e: Estado, j: number) => permissoes(e, j).some(p => p.s.de === 'cemiterio');
// "from any graveyard" (Urabrask, 601.3): permissão do cemitério cujo filtro não fica só no seu (sem dono 'voce' nem este)
M.permCemAlheio = (e: Estado, j: number) => permissoes(e, j).some(p => p.s.de === 'cemiterio' && !p.s.afeta.este && p.s.afeta.dono !== 'voce');
M.cemiteriosComPermissao = (e: Estado, j: number): number[] => !M.temPermissaoCemiterio(e, j) ? []
  : M.permCemAlheio(e, j) ? M.vivos(e).flatMap((x: number) => e.jogs[x].zonas.cemiterio) : e.jogs[j].zonas.cemiterio;
export const permTopo = (e: Estado, j: number) => permissoes(e, j).some(p => p.s.de === 'grimorio');
// 401.5, fonte no campo: est podeOlhar (só você olha o topo do seu grimório) e est revelaTopo (Conspicuous Snoop: todos veem)
M.topoRevelado = (e: Estado, j: number) => e.campo.some(id => {
  const S = e.objs[id]; return S.ctrl === j && (M.dadoDe(e, S).est || []).some((s: Estatica) => s.modo === 'revelaTopo'); });
const olhaTopoTemp = (e: Estado, j: number) => (e.efTemp || []).some(t => t.ctrl === j && (t.est || []).some((s: Estatica) => s.modo === 'podeOlhar'));   // Gwenom
M.olhaTopo = (e: Estado, j: number) => M.topoRevelado(e, j) || olhaTopoTemp(e, j) || e.campo.some(id => { const S = e.objs[id]; return S.ctrl === j && (M.dadoDe(e, S).est || []).some((s: Estatica) => s.modo === 'podeOlhar' && s.afeta && s.afeta.topo && (() => { try { return M.condicao(e, s.se, { voce: j, este: id }); } catch (_) { return false; } })()); });
// permissão dada por efeito (op jogar com dura): o mesmo objeto (id e ts, CR 400.7) em qualquer zona fora do campo
M.permJogar = (e: Estado, j: number, o: Obj) => { const l = e.permJogar; if (!l || !l.length) return null; for (const p of l) if (p.j === j && p.id === o.id && p.ts === o.ts && o.zona !== 'campo' && o.zona !== 'pilha' && M.seJogarOk(e, p)) return p; return null; };
// recapitular (CR 702.34): conjurar do cemitério pelo custo de recapitular; ao sair da pilha vai para o exílio (702.34a)
// palavra-chave k numa mágica na pilha (as camadas não olham a pilha): as dela + est continuo afeta {zona:'pilha'} das
// permanentes do controlador (First Sliver: cascata; Prismari: tempestade) + os efeitos temporários iguais (Yidris)
M.kwNaPilha = (e: Estado, o: Obj, k: string) => { let n = (M.dadoDe(e, o).kw || []).filter((x: PalavraChave) => x.k === k).length;
  const da = (s: Estatica, ctrl: number, este: number) => s.modo === 'continuo' && s.afeta && typeof s.afeta === 'object' && s.afeta.zona === 'pilha'
    && ctrl === o.ctrl && M.bate(e, o, s.afeta, { voce: ctrl, este }) && (!s.primeiraNoTurno || M.primeiraQueBate(e, o, s.afeta, ctrl, este))
    && (!s.se || M.condicao(e, s.se, { voce: ctrl, este })) ? (s.kw || []).filter((x: PalavraChave) => x.k === k).length : 0;   // se: Maelstrom Nexus
  for (const id of e.campo) { const p = e.objs[id]; for (const s of M.dadoDe(e, p).est || []) n += da(s, p.ctrl, p.id); }
  for (const t of e.efTemp || []) if (!t.mag || (t.mag.id === o.id && t.mag.ts === o.ts)) for (const s of t.est) n += da(s, t.ctrl, -1); return n;
};
M.cascatas = (e: Estado, o: Obj) => M.kwNaPilha(e, o, 'cascata');   // 702.85
M.ripples = (e: Estado, o: Obj) => M.kwNaPilha(e, o, 'ripple');   // 702.60 (Thrumming Stone: 'Spells you cast have ripple 4')
export const flashDe = (e: Estado, o: Obj) => { const d = M.dadoDe(e, o), k = (d.kw || []).find((x: PalavraChave) => (x.k === 'flashback' || (x.k === 'harmonizar' && o.zona !== 'mao')) && (x.custo || x.pagar)); return k ? k.custo || {} : o.zona === 'cemiterio' && saltoDe(d) ? d.custo || {} : o.zona === 'cemiterio' ? flashDado(e, o) : null; };
// jump-start (702.133a): do cemitério pelo custo de mana da própria carta + descartar uma carta (custoAdDe, custosalt.ts); depois exila (o.flash)
export const saltoDe = (d: any) => (d.kw || []).some((x: PalavraChave) => x.k === 'saltoInicial'); M.saltoDe = saltoDe;
export const porFlash = (e: Estado, j: number, o: Obj) => o.zona === 'cemiterio' && o.dono === j && !!flashDe(e, o) && !M.podeJogarDe(e, j, o);
M.porFlash = porFlash;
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
// perturbar (disturb, 702.146a): conjurar do cemitério a carta de duas faces transformada (faces[0]) pelo custo de perturbar;
// resolvida, entra transformada (702.146b, pilha.ts). O "exile it instead" fica na face de trás (subst vaiCemiterio), pela carta.
export const perturbarDe = (c: Dado | null | undefined) =>
  c && c.forma === 'duplaFace' && c.faces ? (c.kw || []).find((k: PalavraChave) => k.k === 'perturbar' && k.custo) : undefined;
export const porPerturbar = (e: Estado, j: number, o: Obj, face?: unknown) =>
  face === 0 && o.zona === 'cemiterio' && o.dono === j && !o.ficha && !!perturbarDe(M.carta(o.n));
M.porPerturbar = porPerturbar;
