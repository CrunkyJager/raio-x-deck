// src/motor/fx/fim-turno.ts — terminar o turno (CR 723.1: Obeka, Brute Chronologist; Sundial of the Infinite, Time Stop).
// 723.1a: exila todas as mágicas e habilidades da pilha (a que está resolvendo sai sozinha depois); 723.1b: as criaturas
// saem do combate; 723.1c-d: o jogo pula direto para o passo de limpeza (descarte até o máximo, o dano sai, "neste turno" acaba).
// Os passos e fases que faltavam (inclusive o passo final e as fases extras) não acontecem.
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H } from '../efeitos';

Object.assign(H, {
  terminarTurno: {
    campos: [],
    qtd: (q: unknown) => q === undefined,
    ok: (f: Efeito) => f.em === undefined && f.quem === undefined,
    fx(e: Estado, _f: Efeito, ctx: Ctx) {
      for (const id of e.pilha.slice()) {
        if (id === ctx.item) continue; const o = e.objs[id]; if (!o) continue;
        if (o.hab || o.copia) { e.pilha.splice(e.pilha.indexOf(id), 1); if (o.hab) delete e.objs[id]; else { o.pil = null; o.zona = 'fora'; } continue; }
        o.pil = null; M.mover(e, id, 'exilio');
      }
      const T = e.turno; T.combate = null; T.extras = null; T.volta = null; T.soAtacam = null;
      T.passo = 'limpeza'; T.feito = false; T.prio = null;
      M.log(e, e.jogs[T.ativo].nome, 'termina o turno');
    },
  },
} satisfies Record<string, Manipulador>);
