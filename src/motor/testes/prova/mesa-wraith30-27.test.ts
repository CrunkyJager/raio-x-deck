// src/motor/testes/prova/mesa-wraith30-27.test.ts — WRAITHSEER 30/12: reprovadas do EXARCH, conserto pela causa.
// Esperado: Oracle (Scryfall), nunca o JSON do banco.
// Família 1 (mana restrita a habilidades no teto do X: "Spend this mana only to activate abilities"; o maior X da ativada era
//   calculado sem o 'para' = a habilidade, então a mana restrita não entrava; pilha/xAlvo.ts opsXAtivar): Boommobile, The Enigma Jewel.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, noCampo, terrenos, conj, objN, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const xs = (e: any) => e.perg && e.perg.tipo === 'x' ? e.perg.ops.map((o: any) => o.v) : null;

// ── regra genérica: a mana "only to activate abilities" conta para o X de QUALQUER habilidade ativada ({X} do Mirror Entity)
prova('The Enigma Jewel', '{T}: {C}{C} "Spend this mana only to activate abilities": sem terrenos, o {X} do Mirror Entity chega a X=2 (2/2)', () => {
  const e = cena({ campo: [[0, 'The Enigma Jewel'], [0, 'Mirror Entity']] }); e.perg = null;
  ativa(e, 'Mirror Entity', 0); const vs = xs(e);
  ok(vs && vs.includes(2) && !vs.includes(3), 'X de 0 a 2 (as duas manas restritas): ' + JSON.stringify(vs));
  resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2) : sim(p));
  igual(M.poder(e, objN(e, 0, 'Mirror Entity')), 2, 'Mirror Entity 2/2');
});

prova('Boommobile', 'só as 4 manas restritas do "enters": {X}{2}{R} pergunta X (0 ou 1) e com X=1 dá 1 de dano e põe o +1/+1', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Boommobile']] });
  conj(e, 'Boommobile');
  for (let g = 0; g < 40 && e.pilha.length; g++) { if (!e.perg) M.avancar(e, (x: any) => !x.pilha.length); if (!e.perg) break; M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.v === 'R')), (x: any) => !x.pilha.length); }
  ok(noCampo(e, 0).includes('Boommobile'), 'entrou'); const v = e.jogs[1].vida; M.avancar(e);
  ativa(e, 'Boommobile', 0); igual(xs(e), [1, 0], 'X até 1 (4 manas = {1}{2}{R})');
  resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : sim(p));
  igual(v - e.jogs[1].vida, 1, '1 de dano'); igual(objN(e, 0, 'Boommobile').marc['+1/+1'], 1, 'um +1/+1');
});

