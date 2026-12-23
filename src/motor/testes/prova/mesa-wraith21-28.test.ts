// src/motor/testes/prova/mesa-wraith21-28.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, andaAte, resolveTudo, respE, naZona } from './ajuda';
const inicioCombate = (e: any) => { andaAte(e, 'inicioCombate'); M.avancar(e); resolveTudo(e); };

// ── família furtividade (skulk, 702.118b: não pode ser bloqueada por criatura de poder maior) ──
const OL = 'Odric, Lunarch Marshal', GO = 'Gollum, Obsessed Stalker';
prova(GO, 'skulk: o Urso 2/2 não bloqueia o Gollum 1/1; um 1/1 bloqueia', () => {
  const e = cena({ campo: [[0, GO], [1, 'Grizzly Bears'], [1, 'Llanowar Elves']] });
  const g = objN(e, 0, GO);
  igual([M.bloqueiaEste(e, objN(e, 1, 'Grizzly Bears'), g), M.bloqueiaEste(e, objN(e, 1, 'Llanowar Elves'), g)], [false, true]);
});
prova(OL, 'início do combate: o Gollum tem skulk, então todas as suas criaturas ganham skulk; Odric 3/3 não é bloqueado pelo 4/4', () => {
  const e = cena({ campo: [[0, OL], [0, GO], [1, 'Grizzly Bears'], [1, 'Hill Giant']] });
  e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === 'Hill Giant').forEach((o: any) => { o.marc['+1/+1'] = 1; });
  inicioCombate(e); const o = objN(e, 0, OL);
  ok(M.temKw(e, o, 'furtividade'), 'Odric ganhou skulk');
  igual([M.bloqueiaEste(e, objN(e, 1, 'Hill Giant'), o), M.bloqueiaEste(e, objN(e, 1, 'Grizzly Bears'), o)], [false, true]);
});
prova(OL, 'controle: sem criatura com skulk, ninguém ganha skulk', () => {
  const e = cena({ campo: [[0, OL], [0, 'Grizzly Bears']] }); inicioCombate(e);
  ok(!M.temKw(e, objN(e, 0, OL), 'furtividade') && !M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'furtividade'));
});
prova('regra: furtividade (skulk, 702.118b)', 'poder igual bloqueia; poder maior não', () => {
  const e = cena({ campo: [[0, GO], [1, 'Grizzly Bears']] }); const g = objN(e, 0, GO); g.marc['+1/+1'] = 1;
  ok(M.bloqueiaEste(e, objN(e, 1, 'Grizzly Bears'), g), '2 contra 2');
});
