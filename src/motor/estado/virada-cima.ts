// src/motor/estado/virada-cima.ts — "As this creature is turned face up, put N counters on it" (708.8; Hooded Hydra):
// subst ev viradaParaCima (quem.este, muda.marcadores). Validada em efeitos.ts (SUBST); aplicada no M.porParaCima (pilha/conjurar.ts).
import { M, type Estado, type Obj } from '../nucleo';
import { qtdOk } from '../efeitos';

M.substViradaOk = (s: any) => !!s.quem?.este && !!s.muda?.marcadores && Object.keys(s).every(k => ['ev', 'quem', 'muda'].includes(k))
  && Object.keys(s.muda).length === 1 && Object.values<any>(s.muda.marcadores).every(q => qtdOk(q));
M.marcarAoDesvirar = (e: Estado, o: Obj) => {
  const ctx: any = { voce: o.ctrl, este: o.id, lki: {}, alvos: [], ilegal: {} };
  for (const sb of (M.dadoDe(e, o).subst || []).filter((x: any) => x.ev === 'viradaParaCima' && M.substOk(x)))
    for (const t in sb.muda.marcadores) M.porMarcadores(e, o, t, M.qtdDe(e, sb.muda.marcadores[t], ctx));
};
