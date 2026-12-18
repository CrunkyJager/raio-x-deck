// src/motor/fx/dado.ts — rolar dado (CR 706) como ação com evento: "whenever you roll a 4 or higher" (Mr. House,
// President and CEO). O {dado:N} das quantidades (efeitos.ts) só sorteia um número; aqui cada dado rolado vira o evento
// rolaDado {j, v, lados}. maisPorTesouro: "plus an additional d6 for each mana from Treasures spent to activate this ability".
import { M, type Ctx, type Efeito, type Estado, type Manipulador, type Obj } from '../nucleo';
import { H, qtdDe } from '../efeitos';

// quantas manas de Tesouro o plano de pagamento usa (cada Tesouro sacrificado dá uma; 111.10a)
M.manaDeTesouro = (e: Estado, pl: any) => (pl && pl.passos || []).filter((p: any) => { const o: Obj = e.objs[p.id];
  return !!o && (M.dadoDe(e, o).sub || []).includes('Treasure'); }).length;

Object.assign(H, {
  rolarDado: {
    campos: ['lados', 'maisPorTesouro', 'moeda'],
    ok: (f: Efeito) => Number.isInteger(f.lados) && f.lados >= 2 && f.em === undefined && (f.quem === undefined || f.quem === 'voce')
      && (f.moeda === undefined || (f.moeda === true && f.lados === 2))
      && (f.maisPorTesouro === undefined || f.maisPorTesouro === true),
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const item = e.objs[ctx.item], n = (f.qtd === undefined ? 1 : qtdDe(e, f.qtd, ctx)) + (f.maisPorTesouro && item && item.pil ? item.pil.tesouros || 0 : 0);
      for (let i = 0; i < n && !e.fim; i++) {
        const v = 1 + Math.floor(M.aleat(e) * f.lados);
        // moeda (705.1): não é dado, não vira evento rolaDado; ctx.resultado 1 = ganhou, 0 = perdeu (Invert Polarity)
        if (f.moeda) { ctx.resultado = v - 1; M.log(e, e.jogs[ctx.voce].nome, v === 2 ? 'ganha no cara ou coroa' : 'perde no cara ou coroa'); continue; }
        M.log(e, e.jogs[ctx.voce].nome, 'rola d' + f.lados + ':', v);
        M.evento(e, { ev: 'rolaDado', j: ctx.voce, v, lados: f.lados });
      }
    },
  },
} satisfies Record<string, Manipulador>);
