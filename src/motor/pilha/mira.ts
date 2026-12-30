// src/motor/pilha/mira.ts — reduções ao mirar (Hojo, Strong Back), a 1ª ativada do turno (Tezzeret), mana gasta por tipo (adamante).
import { M, type AlvoEscolhido as Esc, type Ativada, type Estado, type Estatica, type Filtro, type Obj } from '../nucleo';
// "the first activated ability you activate during your turn that targets [f] costs {N} less" (Professor Hojo, 601.2f via 602.2b):
// reduzCusto deHabil aoMirar; primeiraNoSeuTurno = só a 1ª habilidade do turno que mira um afetado (J.habMiraT guarda o turno)
M.estReduzMiraOk = (s: Estatica) => !!s && s.modo === 'reduzCusto' && s.aoMirar === true && s.deHabil === true && Number.isInteger(s.qtd) && s.qtd > 0
  && Object.keys(s).every(k => ['modo', 'afeta', 'aoMirar', 'deHabil', 'qtd', 'primeiraNoSeuTurno', 'soEquipar'].includes(k))
  && (s.soEquipar === undefined || s.soEquipar === true) && !!s.afeta && typeof s.afeta === 'object' && M.filtroOk(s.afeta);
export const reducaoAlvo = (e: Estado, j: number, alvos: Esc[][], hab?: Ativada) => {   // hab: a ativada (soEquipar: só as de equipar, 702.6a, Strong Back)
  const os = (alvos || []).flat().filter((a: Esc) => a && a.o !== undefined).map((a: Esc) => e.objs[a.o!]).filter(Boolean), J = e.jogs[j];
  let g = 0, primeira = false;
  if (!os.length) return { g: 0, marca: false };
  // custo que depende do alvo (601.2c antes de 601.2f): equipar {X} a menos, X = poder da alvo (Belt of Giant Strength); na lista, a de maior
  if (hab && hab._menosPoder) g += Math.max(0, ...os.map(o => M.poder(e, o)));
  if (hab && hab._menosCores) g += Math.max(0, ...os.map(o => M.coresEntre(e, [o]).length));   // {1} a menos por cor da alvo (Dragonfire Blade)
  for (const id of M.indiceCampo(e).est) {
    const F = e.objs[id]; if (!F || F.ctrl !== j) continue;
    for (const s of M.dadoDe(e, F).est || []) {
      if (!M.estReduzMiraOk(s) || (s.soEquipar && !(hab && hab._equipar)) || !os.some(o => M.bate(e, o, s.afeta, { voce: F.ctrl, este: F.id }))) continue;
      if (s.primeiraNoSeuTurno) { primeira = true; if (e.turno.ativo !== j || J.habMiraT === e.turno.n) continue; }
      g += s.qtd;
    }
  }
  return { g, marca: primeira && e.turno.ativo === j };
};
M.reducaoAlvo = reducaoAlvo;
// T23: há alguma fonte de j que reduz ao mirar (Hojo, Strong Back)? Sem ela o podeAtivar nem lista os alvos possíveis
export const temReducaoMira = (e: Estado, j: number, hab?: Ativada): boolean => {
  if (hab && (hab._menosPoder || hab._menosCores)) return true;
  const ler = () => M.indiceCampo(e).est.some((id: number) => {
    const F = e.objs[id]; return !!F && F.ctrl === j && (M.dadoDe(e, F).est || []).some(M.estReduzMiraOk);
  });
  return M.memo ? (M.memo['rm' + j] ??= ler()) : ler();
};
// "the first activated ability of an artifact you activate each turn" (Tezzeret, Betrayer of Flesh; reduzCusto deHabil primeiraNoTurno):
// J.atvH = as fontes (cópia rasa) das habilidades que j ativou no turno, as de mana também (605); anotada no ativar e no ativarMana
M.anotarAtivada = (e: Estado, j: number, o: Obj) => {
  const J = e.jogs[j] as any; J.atvH = { t: e.turno.n, l: [...(J.atvH && J.atvH.t === e.turno.n ? J.atvH.l : []), { ...o }] };
};
M.jaAtivou = (e: Estado, j: number, f: Filtro, ctx: any) => {
  const H = (e.jogs[j] as any).atvH; return !!H && H.t === e.turno.n && H.l.some((x: Obj) => M.bate(e, x, f, ctx));
};
// convergir (207.2c) e adamante ("if at least three colorless mana was spent to cast this spell"): o que se gastou de cada tipo ao conjurar
M.gastoPorTipo = (R0: any, resto: any) => ({ coresPagas: [...'WUBRG'].filter(k => R0[k] > resto[k]).length,
  manaPorTipo: Object.fromEntries([...'WUBRGC'].map(k => [k, R0[k] - resto[k]])) });
// contagem de este: sem cores = coresPagas (quantas cores); com cores = a mana gasta desses tipos (WUBRG e C), da mágica na pilha ou do LKI
M.gastoDeEste = (ob: Obj | undefined, L: any, cores?: string) => {
  const viva = ob && (ob.zona === 'pilha' || ob.zona === 'campo');   // campo: a permanente que veio da mágica (estado/zonas.ts)
  if (!cores) return (viva && ob.coresPagas) || L?.este?.coresPagas || 0;
  const P = (viva && ob.manaPorTipo) || L?.este?.manaPorTipo || {};
  return [...cores].reduce((t, k) => t + (P[k] || 0), 0);
};
