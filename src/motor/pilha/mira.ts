// src/motor/pilha/mira.ts — reduções de custo ao mirar (Professor Hojo, Strong Back); saiu de pagar.ts na T23 (ver MAPA.md).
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
export const temReducaoMira = (e: Estado, j: number): boolean => {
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
