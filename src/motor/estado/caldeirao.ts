// src/motor/estado/caldeirao.ts — Agatha's Soul Cauldron: habilidades e mana dadas a criaturas por uma estática com filtro.
import { M, type Estado, type Estatica, type Obj } from '../nucleo';
// "Creatures you control with +1/+1 counters on them have all activated abilities of all creature cards exiled with
// Agatha's Soul Cauldron" (613.1f): est ganhaAtivadas com afeta filtro; afeta e f lidos com a fonte (voce/este = ela).
// atvCarta vem do habilidades.ts (as impressas da carta, sem as ganhas: 613.8 sem laço)
M.ativadasDadas = (e: Estado, o: Obj, atvCarta: (d: any) => any[]): any[] => {
  let r: any[] = [];
  for (const id of M.indiceCampo(e).est) {
    const F = e.objs[id]; if (!F) continue;
    for (const s of M.dadoDe(e, F).est || []) {
      if (s.modo !== 'ganhaAtivadas' || !s.afeta || typeof s.afeta !== 'object' || !s.f) continue;
      const ctx = { voce: F.ctrl, este: F.id };
      if (!M.bate(e, o, { ...s.afeta, zona: 'campo' }, ctx)) continue;
      for (const x of M.objetosQue(e, { zona: 'campo', ...s.f }, ctx)) if (x.id !== o.id) r = r.concat(M.ganhaAjuste(s, atvCarta(M.dadoDe(e, x))));
    }
  }
  return r;
};
// ganhaUmaPorTurno: "You may activate each of those abilities only once each turn" (The Enigma Jewel, Locus of Enlightenment):
// soLealdade: só as de lealdade (Nicol Bolas, Dragon-God). Cada ganha vira limite umaPorTurno (cópia guardada por habilidade: o k fica estável entre leituras)
const UMA_TURNO = new WeakMap<any, any>();
M.ganhaAjuste = (s: Estatica, l0: any[]): any[] => {
  const l = s.soLealdade ? l0.filter(a => a.lealdade !== undefined) : l0; return !s.ganhaUmaPorTurno ? l : l.map(a => {
  if (a.limite === 'umaPorTurno') return a;   // as de mana também ("each of those abilities"; mana.ts lê o limite)
  let c = UMA_TURNO.get(a); if (!c) UMA_TURNO.set(a, (c = { ...a, limite: 'umaPorTurno' })); return c;
}); };
// "You may spend mana as though it were mana of any color to activate abilities of creatures you control" (609.4b):
// est manaComoQualquerCor com afeta filtro = de quem é a habilidade ativada (lido com a fonte); M.custoAtv (mana.ts)
const ehQualquerCor = (e: Estado, F: Obj, o: Obj) => (M.dadoDe(e, F).est || []).some((s: Estatica) => s.modo === 'manaComoQualquerCor'
  && !!s.afeta && typeof s.afeta === 'object' && M.bate(e, o, { ...s.afeta, zona: 'campo' }, { voce: F.ctrl, este: F.id }));
M.qualquerCorPorFonte = (e: Estado, o: Obj): boolean => M.indiceCampo(e).est.some((id: number) => {
  const F = e.objs[id]; return !!F && F.ctrl === o.ctrl && ehQualquerCor(e, F, o);
});
