// src/motor/fx/escolher-bloqueios.ts — op escolherBloqueios: "you choose which creatures block this combat and how those
// creatures block" (Odric, Master Tactician; 509.1 com outro jogador declarando). Vale só NESTE combate: fica em e.turno.combate
// (some no fim do combate, combate.ts) e o PROC.bloquear pergunta a quem resolveu em vez do defensor. Sem obrigar ninguém a bloquear
// (é o deveBloquear com voceEscolhe do Brutal Hordechief que obriga).
import { type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H } from '../efeitos';

Object.assign(H, {
  escolherBloqueios: {
    qtd: q => q === undefined,
    ok: f => (f.quem === undefined || f.quem === 'voce') && f.em === undefined,
    fx(e: Estado, _f: Efeito, ctx: Ctx) { const C = e.turno.combate; if (C) C.escolheBl = ctx.voce; },
  },
} satisfies Record<string, Manipulador>);
