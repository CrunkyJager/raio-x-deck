// src/motor/testes/prova/mesa-wraith21-27.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, noCampo, ativa, resolveTudo, objN, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pr = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];

// ── família "+N para cada outra com o mesmo nome que ela" (conta {de:'cada', o:'mesmoNome', f}) ──
const MB = 'Mirror Box', URSO = 'Grizzly Bears';
prova(MB, 'cada criatura sua que não é ficha ganha +1/+1 por cada OUTRA criatura sua com o mesmo nome (a do oponente e a ficha não ganham)', () => {
  const e = cena({ campo: [[0, MB], [0, URSO], [0, URSO], [0, URSO], [1, URSO], [0, 'Llanowar Elves']] }); e.perg = null;
  const meus = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === URSO && o.ctrl === 0);
  meus[2].ficha = { n: URSO, tipos: ['Creature'], sub: ['Bear'], pt: [2, 2] };
  igual([pr(e, meus[0]), pr(e, meus[1]), pr(e, meus[2])], [[4, 4], [4, 4], [2, 2]], 'duas outras contam (a ficha conta, mas não ganha)');
  igual(pr(e, objN(e, 1, URSO)), [2, 2], 'a do oponente não'); igual(pr(e, objN(e, 0, 'Llanowar Elves')), [1, 1], 'nome único: +0');
});
prova('regra: "mesmo nome" conta só as outras e só as do filtro', 'a do oponente não conta para as suas; virada para baixo não tem nome (708.2)', () => {
  const e = cena({ campo: [[0, MB], [0, URSO], [1, URSO], [1, URSO]] }); e.perg = null;
  ok(M.contaOk({ de: 'cada', o: 'mesmoNome', f: { tipo: ['Creature'], ctrl: 'voce' } }, 'est'), 'aceita na estática');
  igual(pr(e, objN(e, 0, URSO)), [2, 2], 'as do oponente não contam');
});

