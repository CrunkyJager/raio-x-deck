// src/motor/testes/prova/mesa-wraith30-26.test.ts — WRAITHSEER nuvem 30/12: reprovadas do EXARCH consertadas pela causa. Esperado: Oracle.
// Família adaptar (701.46): op adaptar N (só põe se não há +1/+1) e proximaAdaptacaoLivre (fx/adaptar.ts) — Biomancer's Familiar.
import { prova, cena, M, ok, igual, objN, resolveTudo, ativa, alvoObj, mais1, conj, andaAte, ate, atacaCom, fecha } from './ajuda';
const GB = 'Grizzly Bears';
const adapta = (e: any, o: any, q = 2) => M.executar(e, { op: 'adaptar', qtd: q } as any, { voce: o.ctrl, este: o.id, alvos: [], lki: {} } as any, null);

// ───────── Biomancer's Familiar: "{T}: The next time target creature adapts this turn, it adapts as though it had no +1/+1 counters on it."
const BF = "Biomancer's Familiar";
prova(BF, 'regra (701.46a): adaptar N põe N marcadores +1/+1 só se a criatura não tem nenhum; com marcador não faz nada', () => {
  const e = cena({ campo: [[0, GB]] }); const o = objN(e, 0, GB);
  adapta(e, o); igual(mais1(o), 2, 'sem marcador: adapta'); adapta(e, o); igual(mais1(o), 2, 'já tem: não adapta de novo');
});
prova(BF, 'Oracle: {T} na criatura alvo — a próxima adaptação deste turno ignora os marcadores (uma vez só)', () => {
  const e = cena({ campo: [[0, BF], [0, GB]] }); const o = objN(e, 0, GB); o.marc = { '+1/+1': 1 } as any; objN(e, 0, BF).doente = false;
  ativa(e, BF); alvoObj(e, GB); resolveTudo(e); ok(objN(e, 0, BF).virada, 'o Familiar virou');
  adapta(e, o, 3); igual(mais1(o), 4, 'adaptou como se não tivesse: 1 + 3'); adapta(e, o, 3); igual(mais1(o), 4, 'a segunda não ganha');
});
prova(BF, 'Oracle: "this turn" — no turno seguinte a marca não vale mais', () => {
  const e = cena({ campo: [[0, BF], [0, GB]] }); const o = objN(e, 0, GB); o.marc = { '+1/+1': 1 } as any; objN(e, 0, BF).doente = false;
  ativa(e, BF); alvoObj(e, GB); resolveTudo(e); e.turno.n += 1; adapta(e, o, 3); igual(mais1(o), 1, 'não adaptou');
});
