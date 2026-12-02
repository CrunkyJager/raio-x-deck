// src/motor/pilha/custosalt.ts — custos alternativos e a mais que dependem do turno (T19, 02/12/2026). Pendurados em M
// (conjurar.ts e pilha.ts estão no teto de tamanho). Ver MAPA.md.
import { M, type Estado, type Obj, type PalavraChave } from '../nucleo';
import { porFlash } from './permissoes';

const kwDe = (e: Estado, o: Obj, k: string) => (M.dadoDe(e, o).kw || []).find((x: PalavraChave) => x.k === k && x.custo);

// "Flashback—{1}{U}, Pay 3 life" (Deep Analysis, 702.34a): a vida do kw (pagar.vida) entra como custo a mais (601.2f, 119.4)
M.vidaFlash = (e: Estado, j: number, o: Obj, imp: any, gratis?: boolean) => {
  const k = !gratis && porFlash(e, j, o) ? kwDe(e, o, 'flashback') : null;
  const v = k && k.pagar && Number.isInteger(k.pagar.vida) ? k.pagar.vida : 0;
  return v ? { ...imp, vida: (imp.vida || 0) + v } : imp;
};

// freerunning (702.173a): custo alternativo se neste turno você causou dano de combate a um jogador com um Assassino ou
// com o seu comandante (danoCombT, combate.ts). kw corridaLivre {custo}.
M.corridaLivre = (e: Estado, j: number, o: Obj) => {
  const k = kwDe(e, o, 'corridaLivre'), D = e.jogs[j].danoCombT;
  return k && D && D.t === e.turno.n && (D.cmd || D.sub.includes('Assassin')) ? k.custo : null;
};

// as cartas reveladas para pagar o custo adicional (601.2b: Calamity of the Titans, Titan's Presence): soma do valor de mana
// ou do poder ({conta: {de: 'reveladas', o: 'vm' | 'poder', junta: 'soma'}}); revelar não muda a zona (701.20)
M.somaReveladas = (e: Estado, ctx: any, o: string) => (ctx.rev || []).reduce((t: number, id: number) => {
  const x = e.objs[id];
  return t + ((o === 'vm' ? M.dadoDe(e, x).vm : M.poder(e, x)) || 0);
}, 0);
