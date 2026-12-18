// src/motor/fx/proliferar.ts — proliferar (CR 701.34), saiu de fx/marcadores.ts (teto de tamanho).
// Família "efeito repetido com pergunta no meio" (WRAITHSEER nuvem 17/12): proliferar N vezes (Contagion Engine,
// Expansion Algorithm, Tekuthal) pergunta a cada rodada DEPOIS de a anterior mexer no estado; como o processo da pilha
// roda de novo do início a cada resposta (pilha.ts), a fila e a rodada atual ficam no ctx e cada rodada feita fecha uma etapa.
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H, jogsDe, qtdDe } from '../efeitos';

Object.assign(H, {
  proliferar: { campos: ['vezes'], fx(e: Estado, f: Efeito, ctx: Ctx, ask) {   // CR 701.34: +1 de cada tipo que já tem; vezes: Expansion Algorithm
      const vz = f.vezes === undefined ? 1 : Math.max(0, qtdDe(e, f.vezes, ctx) || 0);   // Tekuthal: cada vez vira duas
      // cada rodada mexe no estado e a seguinte pergunta de novo: o processo roda do início a cada resposta (pilha.ts),
      // então a fila e a rodada atual ficam no ctx e cada rodada feita fecha uma etapa (senão as já feitas se repetem)
      const fila = () => jogsDe(e, f, ctx).flatMap((jj: number) => Array(M.vezesProliferar(e, jj) * vz).fill(jj));
      const R = ctx.proliferando || (ctx.proliferando = { fila: fila(), i: 0 });
      for (; R.i < R.fila.length; R.i++, (ask as any)?.etapa?.()) {
        const j = R.fila[R.i];
        const temMarc = (o: Obj) => Object.values<any>(o.marc).some(n => n > 0);
        const cand: any[] = e.campo.filter(id => temMarc(e.objs[id])).map(id => ({ a: 'proliferar', id }));
        // jogador com qualquer marcador (veneno, rad, experiência: 701.34a)
        for (const J of e.jogs) if (!J.saiu && (J.veneno > 0 || Object.values<any>(J.marc || {}).some(n => n > 0))) cand.push({ a: 'proliferar', jog: J.i });
        const esc: any[] = [];
        while (cand.length) {
          const x = ask!(j, 'proliferar', [{ a: 'pronto' }, ...cand], {});
          if (x.a === 'pronto') break;
          esc.push(x); cand.splice(cand.indexOf(x), 1);
        }
        for (const x of esc) {
          if (x.jog !== undefined) {
            const ag = e.agente, J = e.jogs[x.jog]; e.agente = j;
            if (J.veneno > 0) M.marcadorJogador(e, x.jog, 'poison', 1, false);
            for (const t of Object.keys(J.marc || {})) if (J.marc[t] > 0) M.marcadorJogador(e, x.jog, t, 1, false);
            e.agente = ag; continue;
          }
          const o = e.objs[x.id];
          for (const t of Object.keys(o.marc)) if (o.marc[t] > 0) M.porMarcadores(e, o, t, 1);   // 701.34a: põe (as substituições valem, 614.1)
        }
        if (esc.length) M.log(e, e.jogs[j].nome, 'prolifera', esc.length);
        M.evento(e, { ev: 'prolifera', j });                          // "quando você proliferar" (mesmo sem escolher nada, 701.34a)
      }
      delete ctx.proliferando;
    },
  },
} satisfies Record<string, Manipulador>);
