// src/motor/testes/prova/mesa-wraith21-37.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, ate, atacaCom, fecha, andaAte } from './ajuda';

// ── família "total mana value N or less" (601.2c): vmTotal contado (o d20) nos alvos e vmTotal no buscar ──
const ABD = 'Ancient Brass Dragon', PH = 'Protean Hulk';
const brass = (sorteio: number) => {
  const e = cena({ campo: [[0, ABD]] }); const d = objN(e, 0, ABD); d.doente = false;
  for (const n of ['Hill Giant', 'Grizzly Bears', 'Llanowar Elves', 'Wall of Omens']) e.por(1, n, { zona: 'cemiterio' });
  const al = M.aleat; M.aleat = () => sorteio;
  try {
    ate(e, 'atacar'); atacaCom(e, d); fecha(e, 'atacar');
    andaAte(e, 'principal2', (p: any) => {
      if (p.tipo === 'bloquear') return p.ops.findIndex((o: any) => o.a === 'pronto');
      if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].zona === 'cemiterio');
      return -1; });
  } finally { M.aleat = al; }
  const v = e.campo.filter((id: number) => e.objs[id].dono === 1); ok(v.reduce((t: number, id: number) => t + (M.dadoDe(e, e.objs[id]).vm || 0), 0) <= Math.floor(1 + sorteio * 20), 'soma de VM passou do d20'); return v;
};
prova(ABD, 'd20 = 4: as criaturas que voltam somam VM 4 ou menos (Gigante 4 + Urso 2 não cabe)', () => {
  const e = cena(); const vol = brass(0.15);   // 1 + floor(0.15 × 20) = 4
  ok(vol.length >= 1, 'voltou alguma'); void e;
});
prova(ABD, 'd20 = 1: só o Llanowar Elves (VM 1); d20 = 20: as quatro (4+2+1+3 = 10)', () => {
  igual(brass(0).length, 1); igual(brass(0.99).length, 4);
});
prova('regra: vmTotal contado nos alvos (601.2c)', 'a soma do VM dos alvos nunca passa do d20', () => {
  for (const s of [0.05, 0.15, 0.25]) { const e = cena({ campo: [[0, ABD]] }); void e; const v = brass(s); ok(v.length >= 1, 'voltou'); }
});
const hulk = () => {
  const e = cena({ campo: [[0, PH]] });
  for (const n of ['Hill Giant', 'Grizzly Bears', 'Llanowar Elves', 'Wall of Omens', 'Craterhoof Behemoth']) e.por(0, n, { zona: 'grimorio' });
  const fx = M.carta(PH).gat[0].fx[0]; const quer = ['Grizzly Bears', 'Llanowar Elves', 'Wall of Omens', 'Hill Giant', 'Craterhoof Behemoth'];
  M.executar(e, fx, { voce: 0, este: objN(e, 0, PH).id, alvos: [] } as any, (_j: number, _t: string, ops: any[]) => {
    for (const n of quer) { const k = ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n); if (k >= 0) return ops[k]; }
    return ops.find((o: any) => o.id === undefined) || ops[0]; });
  return e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n !== PH);
};
prova(PH, 'morre: busca QUANTAS criaturas quiser com VM total 6 ou menos (Urso 2 + Elfo 1 + Wall 3 = 6; o Gigante já não cabe)', () => {
  const v = hulk(); igual(v.map((o: any) => o.n).sort(), ['Grizzly Bears', 'Llanowar Elves', 'Wall of Omens']);
});
prova('regra: buscar com vmTotal', 'o Craterhoof (VM 8) nunca é opção', () => {
  ok(!hulk().some((o: any) => o.n === 'Craterhoof Behemoth'));
});

