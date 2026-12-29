// src/motor/testes/prova/mesa-wraith29-7.test.ts — WRAITHSEER nuvem 29/12: cartas com "falta" consertadas pela causa.
import { test } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
// O esperado vem do texto Oracle. O grimório da cena é só Wastes. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena, M, ok, igual, resolveTudo, naZona, noCampo, terrenos, conj, ate, atacaCom, fecha, andaAte, objN, ativa } from './ajuda';
const A: any = [0, 'Ornithopter'];
const WA = 'Wastes';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const conjOps = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };

// ───────── família alternativo-opcional (118.9): o custo alternativo de mana mais barato (evocar, "you may pay … rather than")
// é OPCIONAL. A conjuração normal só era oferecida junto com a alternativa ("normal" dentro do mesmo if): sem como pagar a
// alternativa, a carta sumia mesmo com mana para o custo impresso. Cada jeito de pagar agora vale sozinho (pilha/prioridade.ts).
// Nulldrifter: "When you cast this spell, draw two cards. Flying. Annihilator 1. Evoke {2}{U}"; custo {7}.
const ND = 'Nulldrifter';
prova(ND, 'regra 118.9: com sete Wastes (sem {U}) conjura pelo custo normal {7}: compra 2 ao conjurar e fica no campo (não evocada)', () => {
  const e = cena({ campo: terrenos(7, 0, WA), mao: [[0, ND], A] }); const m = mao(e) - 1;
  ok(conjOps(e, ND).length > 0, 'Nulldrifter oferecido pelo custo normal'); conj(e, ND); resolveTudo(e);
  ok(noCampo(e, 0).includes(ND), 'fica no campo'); igual(mao(e), m + 2, 'comprou 2 ao conjurar');
});
prova(ND, 'controle: com três Islands evoca por {2}{U}: compra 2 e é sacrificada ao entrar', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, ND], A] }); const m = mao(e) - 1;
  conj(e, ND); resolveTudo(e); ok(naZona(e, 0, 'cemiterio').includes(ND), 'evocada: sacrificada'); igual(mao(e), m + 2);
});
test('regra 118.9: toda carta com alternativo de mana mais barato ("evocar") é oferecida pelo custo normal quando só o normal fecha', () => {
  const ruins: string[] = [];
  for (const a of readdirSync('banco/cartas/')) { const s = readFileSync('banco/cartas/' + a, 'utf8'); if (!s.includes('"modo":"custoAlternativo","afeta":"este","pagar":{"mana"')) continue;
    const d = JSON.parse(s); if (!(d.tipos || []).includes('Creature') || d.falta || (d.alvos || []).length) continue;   // criatura sem alvo: só o custo decide
    const g = (d.custo.g || 0) + (d.custo.p || []).length; if ((d.custo.p || []).some((x: string) => x.length > 1)) continue;
    const cor = (d.custo.p || [])[0]; const terr = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' } as any;
    // terrenos que pagam o normal mas não a alternativa: Wastes para o genérico, a cor do normal só se a alternativa pedir outra cor
    const alt = d.est.find((x: any) => x.modo === 'custoAlternativo').pagar.mana; if (cor && (alt.p || []).every((x: string) => x === cor)) continue;
    const campo = [...terrenos(g - (d.custo.p || []).length, 0, WA), ...(d.custo.p || []).map((x: string) => [0, terr[x]])];
    const e = cena({ campo, mao: [[0, d.n], A] }); if (!conjOps(e, d.n).length) ruins.push(d.n); }
  igual(ruins, [], 'sem oferta pelo custo normal');
});
