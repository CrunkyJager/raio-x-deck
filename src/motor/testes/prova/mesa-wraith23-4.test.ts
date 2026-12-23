// src/motor/testes/prova/mesa-wraith23-4.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, objN, opsDe, terrenos, respE, naZona } from './ajuda';

// ---------- família: ativação de lealdade a mais no turno (fx lealdadeExtra; o limite de 606.3 soma em M.lealPode) ----------
// "{4}, {T}: For each planeswalker you control, you may activate one of its loyalty abilities once this turn as though none of
// its loyalty abilities have been activated this turn."
const ajaniPode = (e: any) => opsDe(e, 'ativar').some((o: any) => e.objs[o.id].n === 'Ajani Goldmane');
const veu = (usaVeu: boolean) => {
  const e = cena({ campo: [[0, 'The Chain Veil'], [0, 'Ajani Goldmane'], ...terrenos(4, 0, 'Plains') as [number, string][]] });
  objN(e, 0, 'Ajani Goldmane').marc.loyalty = 4; M.avancar(e);
  ativa(e, 'Ajani Goldmane', 0); resolveTudo(e);
  if (usaVeu) { ativa(e, 'The Chain Veil', 0); resolveTudo(e); }
  if (!e.perg) M.avancar(e);
  return e;
};
prova('The Chain Veil', '{4},{T}: depois do +1 do Ajani, ele pode ativar lealdade de novo neste turno', () => {
  const e = veu(true); ok(ajaniPode(e), 'segunda ativação oferecida');
  ativa(e, 'Ajani Goldmane', 0); resolveTudo(e); igual(e.jogs[0].vida, 44, '40 + 2 + 2');
  if (!e.perg) M.avancar(e); ok(!ajaniPode(e), 'a terceira não');
});
prova('The Chain Veil', 'controle: sem ativar o Véu, uma só por turno', () => { ok(!ajaniPode(veu(false)), 'não oferece a segunda'); });
prova('regra 606.3', 'lealdadeExtra: +1 ativação só no turno em que resolveu', () => {
  const e = cena({ campo: [[0, 'Ajani Goldmane']] }); const a = objN(e, 0, 'Ajani Goldmane');
  a.lealTurno = e.turno.n; a.lealN = 1; ok(!M.lealPode(e, a, 0), 'já usou');
  (a as any).lealExtra = { t: e.turno.n, n: 1 }; ok(M.lealPode(e, a, 0), 'com a extra');
  (a as any).lealExtra = { t: e.turno.n - 1, n: 1 }; ok(!M.lealPode(e, a, 0), 'extra de outro turno não vale');
});

// ---------- família: redução no custo de ação especial (est reduzCusto com acao 'tramar' / 'destrancar', mana-reducao.ts) ----------
// Doc Aurlock: "Plotting cards from your hand costs {2} less." (Railway Brawler: Plot {3}{G})
const tramaCom = (doc: boolean, florestas: number) => {
  const e = cena({ campo: [...(doc ? [[0, 'Doc Aurlock, Grizzled Genius']] : []), ...terrenos(florestas, 0, 'Forest')] as [number, string][], mao: [[0, 'Railway Brawler']] });
  M.avancar(e); return { e, pode: opsDe(e, 'tramar').some((o: any) => e.objs[o.id].n === 'Railway Brawler') };
};
prova('Doc Aurlock, Grizzled Genius', 'tramar da mão custa {2} a menos: Railway Brawler (Plot {3}{G}) trama com 2 Florestas', () => {
  const { e, pode } = tramaCom(true, 2); ok(pode, 'oferece tramar');
  respE(e, (o: any) => o.a === 'tramar' && e.objs[o.id].n === 'Railway Brawler'); resolveTudo(e);
  ok(naZona(e, 0, 'exilio').includes('Railway Brawler'), 'tramada no exílio');
});
prova('Doc Aurlock, Grizzled Genius', 'controle: sem o Doc, 2 Florestas não pagam o Plot {3}{G}', () => { ok(!tramaCom(false, 2).pode, 'não trama'); });
prova('Doc Aurlock, Grizzled Genius', 'controle: a redução não vale para conjurar a mágica da mão (Railway Brawler {3}{G}{G} com 3 Florestas)', () => {
  const { e } = tramaCom(true, 3); ok(!opsDe(e, 'conjurar').some((o: any) => e.objs[o.id].n === 'Railway Brawler'), 'não conjura');
});
// Inquisitive Glimmer: "Enchantment spells you cast cost {1} less to cast. Unlock costs you pay cost {1} less."
// (Dollmaker's Shop {1}{W} // Porcelain Gallery {4}{W}{W})
const sala = (glimmer: boolean, n: number) => {
  const e = cena({ campo: [...(glimmer ? [[0, 'Inquisitive Glimmer']] : []), ...terrenos(n, 0, 'Plains')] as [number, string][], mao: [[0, "Dollmaker's Shop"]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === "Dollmaker's Shop" && o.face === 'esq'); resolveTudo(e);
  if (!e.perg) M.avancar(e); return opsDe(e, 'destrancar').length > 0;
};
prova('Inquisitive Glimmer', 'destrancar custa {1} a menos: com 6 Planícies, abre a Shop ({1}, com o desconto de encantamento) e destranca a Gallery ({5})', () => {
  ok(sala(true, 6), 'oferece destrancar');
});
prova('Inquisitive Glimmer', 'controle: sem a Glimmer, 6 Planícies não bastam ({2} + {6})', () => { ok(!sala(false, 6), 'não destranca'); });
prova('regra 116.2', 'reduzCusto com acao: só a ação especial; não entra nas reduções de mágica', () => {
  const s = { modo: 'reduzCusto', afeta: { ctrl: 'voce' }, qtd: 2, acao: 'tramar' } as any;
  ok(M.estReduzOk(s), 'aceita'); ok(!M.estReduzOk({ ...s, acao: 'conjurar' }), 'acao desconhecida não'); ok(!M.estReduzOk({ ...s, deHabil: true }), 'sem deHabil');
});
