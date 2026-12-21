// src/motor/contagem-vm.ts — conta 'vm' com junta 'repetidas' (usada por M.contar em contagem.ts).
import { M, type Ctx, type Estado } from './nucleo';

// junta 'repetidas' (vm): "for each of those cards that has the same mana value as another card revealed this way" (Vault 21).
// Com ate N ("reveal up to five"): revelar não custa nada, então o motor escolhe as N que dão mais repetidas (de cada vm, 0 ou 2+).
M.vmRepetidas = (vms: number[], ate: number) => {
  const grupos = Object.values(vms.reduce((g: Record<number, number>, v) => ({ ...g, [v]: (g[v] || 0) + 1 }), {})).filter(n => n > 1);
  let melhor = [0];                                // melhor[k] = mais repetidas usando k cartas
  for (const n of grupos) {
    const prox = [...melhor];
    melhor.forEach((v, k) => { for (let q = 2; q <= n && k + q <= ate; q++) if ((prox[k + q] ?? -1) < v + q) prox[k + q] = v + q; });
    melhor = prox;
  }
  return Math.max(0, ...melhor.filter(v => v !== undefined));
};
// 608.2h: alvo que segue no campo vale o P/R de agora (Archdruid's Charm: marcador e depois o dano)
const coresDe = (s?: string) => new Set((s || '').replace(/[^WUBRG]/g, '')).size;
M.alvoAgora = (e: Estado, ctx: Ctx, i: number, o: string, marc?: string) => {
  const al = ctx.alvos?.[i]?.[0], ob = al && al.o !== undefined ? e.objs[al.o] : null;
  if (o === 'cores') return !ob || ob.ts !== al!.ts ? 0 : coresDe(M.dadoDe(e, ob).cores);   // "the number of colors it is" (Jared Carthalion)
  if (!ob || ob.zona !== 'campo' || ob.ts !== al.ts) return undefined;
  // 608.2h: ainda no campo = os marcadores de agora ("then double the counters on it": Fangs of Kalonia)
  if (o === 'marcadores' && marc) return (ob.marc as any)?.[marc] || 0;
  return o === 'poder' ? M.poder(e, ob) : o === 'resist' ? M.resistencia(e, ob) : undefined;
};
