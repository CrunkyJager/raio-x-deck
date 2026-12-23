// src/motor/fx/reserva.ts — op dobrarReserva: "Double the amount of each type of unspent mana you have" (Doubling Cube; CR 106.4):
// para cada tipo (W U B R G C), quem tem N na reserva ganha mais N do mesmo tipo. A mana restrita (106.6) dobra com a mesma restrição.
// Lê a reserva no momento em que resolve (o motor põe a habilidade na pilha; a reserva só esvazia no fim do passo, 106.4).
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H, jogsDe } from '../efeitos';

const TIPOS = ['W', 'U', 'B', 'R', 'G', 'C'] as const;
Object.assign(H, {
  dobrarReserva: {
    campos: [], qtd: (q: unknown) => q === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      for (const j of jogsDe(e, f, ctx)) {
        const J = e.jogs[j], R: any = J.reserva;
        for (const c of TIPOS) R[c] = (R[c] || 0) * 2;
        for (const x of J.restrita || []) for (const c of TIPOS) (x.m as any)[c] = ((x.m as any)[c] || 0) * 2;
        M.log(e, J.nome, 'dobra a mana da reserva');
      }
    },
  },
} satisfies Record<string, Manipulador>);
