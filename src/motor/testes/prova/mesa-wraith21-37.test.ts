// src/motor/testes/prova/mesa-wraith21-37.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, ate, atacaCom, fecha, andaAte, respE, resolveTudo } from './ajuda';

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

// ── família desencadeada reflexa "when you do" (603.12): o 2º alvo só é escolhido depois do 1º efeito ──
const NN = 'Novel Nunchaku';
const nunchaku = (oponente: string[]) => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Hill Giant'], ...oponente.map(n => [1, n])], mao: [[0, NN]] });
  const vistos: string[] = []; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === NN);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; vistos.push(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).join('+') + (objN(e, 0, NN)?.anexo ? ' (já preso)' : ' (solto)'));
    const k = p.ops.findIndex((o: any) => o.o !== undefined && (e.objs[o.o].ctrl === 0 ? e.objs[o.o].n === 'Hill Giant' : true)); return k; });
  return { e, vistos };
};
prova(NN, 'entra: anexa ao Hill Giant (3/3 → 4/4 com atropelar) e, quando o faz, ele luta com o Urso do oponente', () => {
  const { e, vistos } = nunchaku(['Grizzly Bears']); const g = objN(e, 0, 'Hill Giant'), n = objN(e, 0, NN);
  igual(n.anexo?.id, g.id, 'anexado'); igual([M.poder(e, g), M.temKw(e, g, 'atropelar')], [4, true]);
  ok(!e.campo.some((id: number) => e.objs[id].n === 'Grizzly Bears'), 'o Urso morreu na luta'); igual(g.dano, 2, 'o Gigante levou 2');
  igual(vistos.filter(v => v.includes('Grizzly Bears')), ['Grizzly Bears (já preso)'], 'o alvo da luta só é pedido depois de anexar: ' + vistos.join(' | '));
});
prova('regra: reflexa sem alvo (603.12, "up to one")', 'sem criatura do oponente: anexa e não há luta', () => {
  const { e } = nunchaku([]); igual(objN(e, 0, NN).anexo?.id, objN(e, 0, 'Hill Giant').id); igual(objN(e, 0, 'Hill Giant').dano, 0);
});

