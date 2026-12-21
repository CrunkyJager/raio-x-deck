// src/motor/testes/prova/mesa-wraith21-19.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, noCampo, resolveTudo, objN, podeConjurar, respE } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const roda = (e: any, fxs: any[], este: number) => { for (const fx of fxs) M.executar(e, fx, { voce: 0, este, alvos: [], ilegal: {}, lki: { alvos: [] } } as any, (_j: any, _t: any, ops: any[]) => ops[0]); e.perg = null; };

// ── família "sacrifique X. Se não puder, <efeito>" (idioma: o efeito com se existe max 0 vem ANTES do sacrifício, como o Eldrazi Monument) ──
const TH = 'Thomil, the Destroyer';
const lordDe = (e: any) => { const t = objN(e, 0, TH); t.marc.loyalty = 5; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === t.id && o.k === 2); resolveTudo(e); return objN(e, 0, 'Lord of the Pit'); };
prova(TH, '−5: ficha Lord of the Pit 7/7; na manutenção sem outra criatura causa 7 a você; com outra criatura sacrifica e não causa', () => {
  const e = cena({ campo: [[0, TH]] }); e.perg = null; const lord = lordDe(e);
  ok(lord && lord.ficha, 'ficha criada'); igual([M.poder(e, lord), M.resistencia(e, lord)], [7, 7]);
  const fxs = M.dadoDe(e, lord).gat[0].fx; const v0 = e.jogs[0].vida;
  roda(e, fxs, lord.id); igual(e.jogs[0].vida, v0 - 7, 'sem outra criatura: 7 de dano');
  ok(noCampo(e, 0).includes('Lord of the Pit'), 'o Lord não se sacrifica');
  const e2 = cena({ campo: [[0, TH], [0, 'Grizzly Bears']] }); e2.perg = null; const l2 = lordDe(e2); const v2 = e2.jogs[0].vida;
  roda(e2, M.dadoDe(e2, l2).gat[0].fx, l2.id);
  igual([e2.jogs[0].vida, noCampo(e2, 0).includes('Grizzly Bears'), noCampo(e2, 0).includes('Lord of the Pit')], [v2, false, true], 'sacrificou o Urso');
});
prova(TH, 'pode ser seu comandante: conjurado da zona de comando com {3}{B}{B}; controle: com 4 terrenos não', () => {
  ok(podeConjurar(cena({ cmd: [TH], campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']] }), TH), 'da zona de comando');
  ok(!podeConjurar(cena({ cmd: [TH], campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']] }), TH), 'falta mana');
});
prova('regra: "sacrifique; se não puder" (701.21a)', 'a checagem vem antes do sacrifício: com a única outra criatura, sacrifica e não leva o efeito', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves']] }); e.perg = null; const u = objN(e, 0, 'Grizzly Bears'); const v0 = e.jogs[0].vida;
  const f = { tipo: ['Creature'], ctrl: 'voce', zona: 'campo', outro: true };
  roda(e, [{ op: 'dano', quem: 'voce', qtd: 3, se: { existe: { f, max: 0 } } }, { op: 'sacrificar', quem: 'voce', f, qtd: 1 }], u.id);
  igual([e.jogs[0].vida, noCampo(e, 0)], [v0, ['Grizzly Bears']], 'Elfo sacrificado, sem dano');
});
