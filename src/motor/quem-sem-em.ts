// src/motor/quem-sem-em.ts — "its controller"/"its owner" (quem controlador/dono) quando o efeito não diz de que objeto (sem em).
import { M, type Ctx, type Efeito } from './nucleo';
// quem controlador/dono sem em: "its controller" é do objeto do evento no gatilho (Parasitic Impetus, Selvala) ou, sem
// evento, do 1º alvo (Introduction to Annihilation, Proteus Staff)
M.deQuemSemEm = (f: Efeito, ctx: Ctx) => f.quem !== 'controlador' && f.quem !== 'dono' ? undefined
  : ctx.ev && ctx.ev.id !== undefined && ctx.ev.ev !== 'dano' ? 'doEvento' : ctx.alvos && ctx.alvos.length ? { alvo: 0 } : undefined;
