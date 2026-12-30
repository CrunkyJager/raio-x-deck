// src/motor/fx/amassar.ts — "pôr marcadores numa permanente sua de um tipo, criando a ficha antes se não houver":
// amassar [tipo] N (CR 701.47, Armada) e fortalecer [tipo] N (ficha planeswalker com marcadores de lealdade, Jace).
// Saíram de fx/permanentes.ts (WRAITHSEER 21/12, teto de linhas).
import { M, type Ctx, type Efeito, type Estado, type Manipulador } from '../nucleo';
import { H, qtdDe } from '../efeitos';

// o molde da ficha que a ação "empower [tipo]" cria (texto de lembrete do Oracle, igual em todas as cartas que fortalecem)
const MOLDE_FORTALECER: Record<string, { cores: string; atv: any[] }> = {
  Jace: { cores: 'U', atv: [
    { custo: {}, lealdade: -1, fx: [{ op: 'vigiar', quem: 'voce', qtd: 1 }] },
    { custo: {}, lealdade: -3, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] },
  ] },
};
const fichaFortalecer = (sub: string) => { const m = MOLDE_FORTALECER[sub], atv = m ? { atv: structuredClone(m.atv) } : {};
  return { n: sub, tipos: ['Planeswalker'], super: ['Legendary'], sub: [sub], cores: m ? m.cores : '', ...atv }; };

Object.assign(H, {
  // CR 701.47: amassar [tipo] N. Sem Armada (criatura Army) sua, cria uma ficha 0/0 preta [tipo] Army; depois escolhe
  // uma Armada sua (a maior), põe N marcadores +1/+1 e, se não for do [tipo], ela passa a ser também (701.47a).
  // O tipo a mais é um efeito de camada 4 preso ao objeto (o.anim, sem duração): vale para ficha ou não, e a cópia não o leva.
  amassar: {
    campos: ['sub'],
    ok: f => (f.quem === undefined || f.quem === 'voce') && Array.isArray(f.sub) && f.sub.length <= 1
      && f.sub.every(x => typeof x === 'string') && f.em === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const q = qtdDe(e, f.qtd, ctx), j = ctx.voce, sub = (f.sub || [])[0];
      const armadas = () => e.campo.map(id => e.objs[id]).filter(o => o.ctrl === j && M.temTipo(e, o, 'Creature')
        && (t => t === 'todos' || t.includes('Army'))(M.tiposCriatura(e, o)));
      if (!armadas().length) M.criarFichas(e, j, { tipos: ['Creature'], sub: sub ? [sub, 'Army'] : ['Army'], cores: 'B', pt: [0, 0] }, 1);
      const a = armadas().sort((x, y) => M.poder(e, y) + M.resistencia(e, y) - M.poder(e, x) - M.resistencia(e, x))[0];
      if (!a) return;                                               // a ficha pode ter sido trocada (substituição) ou morrido antes: nada a escolher
      if (q > 0) M.porMarcadores(e, a, '+1/+1', q);
      if (sub && (t => t !== 'todos' && !t.includes(sub))(M.tiposCriatura(e, a))) {   // efeito na camada 4, não valor copiável
        (a.anim || (a.anim = [])).push({ ts: a.ts, sub: [sub], fim: null, tE: ++e.ts }); e.vCamada = (e.vCamada || 0) + 1; }
      M.log(e, 'amassar', sub || '', q, '→', a.n);
    },
  },
  // "fortalecer [tipo] N" (Jace: Way of the Pyromancer, Theorist's Sanctum, Jace, Reality Sculptor): põe N marcadores de
  // lealdade numa ficha planeswalker [tipo] sua; sem nenhuma, cria antes a ficha planeswalker [tipo] da ação (fichaFortalecer:
  // a Jace é azul com "[−1]: Surveil 1" e "[−3]: Draw a card."; tipo sem molde: incolor e sem habilidades) com lealdade 0
  // (os marcadores entram antes das ações de estado, 704.5i não a mata). Mesma forma do amassar (701.47).
  fortalecer: {
    campos: ['sub'],
    ok: f => (f.quem === undefined || f.quem === 'voce') && Array.isArray(f.sub) && f.sub.length === 1 && typeof f.sub[0] === 'string' && f.em === undefined,
    fx(e: Estado, f: Efeito, ctx: Ctx) {
      const q = qtdDe(e, f.qtd, ctx), j = ctx.voce, sub = (f.sub as string[])[0];
      const minhas = () => e.campo.map(id => e.objs[id]).filter(o => o.ctrl === j && o.ficha && M.temTipo(e, o, 'Planeswalker')
        && (M.dadoDe(e, o).sub || []).includes(sub));
      if (!minhas().length) M.criarFichas(e, j, fichaFortalecer(sub), 1);
      const a = minhas().sort((x, y) => (y.marc.loyalty || 0) - (x.marc.loyalty || 0))[0];
      if (!a) return;
      if (q > 0) M.porMarcadores(e, a, 'loyalty', q);
      M.log(e, 'fortalecer', sub, q, '→', a.n);
    },
  },
} satisfies Record<string, Manipulador>);
