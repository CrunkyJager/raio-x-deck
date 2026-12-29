// src/motor/fx/videncia.ts — vidência (CR 701.22) e vigiar (701.25); saiu de fx/zonas.ts (teto do tamanho.test, 29/12).
// A vidência avisa "videncia" (701.22b: 0 não dispara) e, se pôs cartas no fundo, "videnciaFundo" com n = quantas (The Temporal
// Anchor: "whenever you put one or more cards on the bottom of your library while scrying, exile that many …").
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H, movidos, jogsDe, qtdDe } from '../efeitos';
import { topoDe } from '../estado/topo';
Object.assign(H, {
  videncia: {   // CR 701.22: olha N, põe qualquer número no fundo; decide 'voce': você olha e decide (Jace TMS +2)
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const q = qtdDe(e, f.qtd, ctx);
      const fundo: any[] = [], noFundo: [number, number][] = [];
      for (const j of jogsDe(e, f, ctx)) {
        const g = e.jogs[j].zonas.grimorio, topo = topoDe(g, q), dec = f.decide === 'voce' ? ctx.voce : j, n0 = fundo.length;
        fundo.push(...topo.filter(id => ask!(dec, 'videncia', [{ a: 'topo', id }, { a: 'fundo', id }], {}).a === 'fundo'));
        if (fundo.length > n0) noFundo.push([j, fundo.length - n0]);
        if (q > 0) M.evento(e, { ev: 'videncia', j }); }   // 701.22b: vidência 0 não dispara (o gatilho espera em pend)
      for (const id of fundo) M.mover(e, id, 'grimorio', { topo: false });
      for (const [j, n] of noFundo) M.evento(e, { ev: 'videnciaFundo', j, n });   // n: "that many"
    },
  },
  vigiar: {                                                         // CR 701.25: olha N, põe qualquer número no cemitério e o resto de volta no topo
    fx(e: Estado, f: Efeito, ctx: Ctx, ask) {
      const q = qtdDe(e, f.qtd, ctx);
      for (const j of jogsDe(e, f, ctx)) {
        const g = e.jogs[j].zonas.grimorio, topo = topoDe(g, q);
        const cem = topo.filter(id => ask!(j, 'vigiar', [{ a: 'topo', id }, { a: 'cemiterio', id }], {}).a === 'cemiterio');
        for (const id of cem) M.mover(e, id, 'cemiterio'); ctx.movidos = movidos(e, cem);   // lembrada: Chandra; o resto fica no topo, na mesma ordem
        M.log(e, e.jogs[j].nome, 'vigia', q, cem.length ? '(' + cem.length + ' ao cemitério)' : '');
        if (q > 0) M.evento(e, { ev: 'vigia', j }); }   // 701.25c: vigiar 0 não dispara
    },
  },
} satisfies Record<string, Manipulador>);
