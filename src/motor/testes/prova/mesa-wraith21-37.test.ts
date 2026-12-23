// src/motor/testes/prova/mesa-wraith21-37.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, ate, atacaCom, fecha, andaAte, respE, resolveTudo, naZona } from './ajuda';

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

// ── família filtro "transformed permanent" (712.8d: transformar com o verso para cima; modal e ficha não) ──
const IP = 'Invasion of Pyrulea', BK = 'Bloodline Keeper';
const slab = (comSlab: boolean) => {
  const e = cena({ campo: [] });
  const vira = (o: any) => { M.executar(e, { op: 'transformar', em: 'este' }, { voce: o.ctrl, este: o.id, alvos: [], lki: {} } as any, null); return o; };
  if (comSlab) vira(e.por(0, IP));
  const k = vira(e.por(0, BK)), k2 = e.por(0, BK), urso = e.por(0, 'Grizzly Bears'), op = vira(e.por(1, BK));
  const bala = e.por(0, 'Bala Ged Recovery', { zona: 'mao' }); M.mover(e, bala.id, 'campo', { face: 0 } as any); if (bala.face == null) bala.face = 0;
  const tem = (o: any) => M.temKw(e, o, 'atropelar') && M.temKw(e, o, 'resguardo');
  return { e, tem, k, k2, bala, urso, op };
};
prova(IP, 'Gargantuan Slabhorn: o Bloodline Keeper transformado (Lord of Lineage) ganha atropelar e resguardo; o não transformado, o modal (Bala Ged Sanctuary), o Urso e o do oponente não', () => {
  const { e, tem, k, k2, bala, urso, op } = slab(true);
  igual([tem(k), tem(k2), tem(bala), tem(urso), tem(op)], [true, false, false, false, false]);
  const s = objN(e, 0, 'Gargantuan Slabhorn') || e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === IP);
  ok(M.temKw(e, s, 'atropelar'), 'o próprio Slabhorn tem atropelar (dele)');
});
prova('regra: controle sem Slabhorn', 'o Lord of Lineage sozinho não tem atropelar', () => {
  const { tem, k } = slab(false); ok(!tem(k));
});
prova('regra: filtro transformada (712.8d)', 'bate só no verso de carta de transformar', () => {
  const { e, k, k2, bala } = slab(false);
  igual([k, k2, bala].map(o => M.bate(e, o, { transformada: true }, { voce: 0 })), [true, false, false]);
});

// ── família palavra-chave faseamento (702.26a: sai/volta de fase no começo do desvirar de quem controla) ──
const TI = "Teferi's Isle";
const proximoTurno = (e: any) => { andaAte(e, 'compra'); andaAte(e, 'principal1'); };
prova(TI, 'faseamento: some no seu desvirar, fica fora no turno do oponente e volta no seu desvirar seguinte (turnos alternados)', () => {
  const e = cena({ campo: [[0, TI], [0, 'Grizzly Bears']] }); const ilha = objN(e, 0, TI); const vis: string[] = [];
  for (let t = 0; t < 4; t++) { proximoTurno(e); vis.push(e.turno.ativo + ':' + ilha.zona); }
  igual(vis, ['1:campo', '0:faseado', '1:faseado', '0:campo']);
  ok(e.campo.some((id: number) => e.objs[id].n === 'Grizzly Bears'), 'o Urso (sem faseamento) nunca saiu');
});
prova(TI, 'faseada não dá mana: no turno em que está fora, não é fonte de {U}{U}', () => {
  const e = cena({ campo: [[0, TI]] }); proximoTurno(e); proximoTurno(e);
  ok(!M.fontesDeMana(e, 0).some((x: any) => e.objs[x.id]?.n === TI), 'não é fonte');
});
prova('regra: controle faseamento de outro jogador (702.26a)', 'a do oponente fase no desvirar DELE, não no seu', () => {
  const e = cena({ campo: [[1, TI]] }); const ilha = objN(e, 1, TI); proximoTurno(e); igual([e.turno.ativo, ilha.zona], [1, 'faseado']);
});

// ── família "cada outra vira cópia da escolhida" (copiarPermanente em {todos} + fonte {um} escolhida ao resolver, 707.2) ──
const BT = 'Brudiclad, Telchor Engineer';
const brudi = (quer: boolean) => {
  const e = cena({ campo: [[0, BT], [1, 'Grizzly Bears']] }); const c = { voce: 0, este: objN(e, 0, BT).id, alvos: [], lki: {} } as any;
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { n: 'Angel', pt: [4, 4], cores: 'W', tipos: ['Creature'], sub: ['Angel'], kw: [{ k: 'voar' }] } } as any, c, null);
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [1, 1], cores: 'W', tipos: ['Creature'], sub: ['Soldier'] } } as any, c, null);
  andaAte(e, 'inicioCombate'); M.avancar(e);
  resolveTudo(e, (p: any) => {
    if (p.tipo === 'talvez') return p.ops.findIndex((o: any) => o.a === (quer ? 'sim' : 'nao'));
    if (p.tipo === 'um') return p.ops.findIndex((o: any) => M.bate(e, e.objs[o.id], { sub: ['Angel'] }, { voce: 0 }));
    return -1; });
  return { e, fichas: e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === 0) };
};
prova(BT, 'início do combate: cria o Myr 2/1 e, escolhendo a Angel 4/4, o Soldier e o Myr viram cópias dela (4/4 voar; pressa pelo Brudiclad)', () => {
  const { e, fichas } = brudi(true);
  igual(fichas.length, 3, 'Angel, Soldier, Myr');
  igual(fichas.map((o: any) => [M.poder(e, o), M.temKw(e, o, 'voar'), M.temKw(e, o, 'pressa')]), [[4, true, true], [4, true, true], [4, true, true]]);
  igual(M.poder(e, objN(e, 0, BT)), 4); ok(!M.bate(e, objN(e, 0, BT), { sub: ['Angel'] }, { voce: 0 }), 'o Brudiclad (não ficha) não vira cópia');
  igual(M.poder(e, objN(e, 1, 'Grizzly Bears')), 2, 'a criatura do oponente fica');
});
prova('regra: "you may choose" recusado', 'sem escolher, cada ficha fica como era (Soldier 1/1, Myr 2/1)', () => {
  const { e, fichas } = brudi(false); igual(fichas.map((o: any) => M.poder(e, o)).sort(), [1, 2, 4]);
});

// ── família "Will of the council" (votar maioria: só a mais votada acontece, uma vez; empate → a opção indicada) ──
const CP = 'Coercive Portal';
const portal = (v0: number, v1: number) => {
  const e = cena({ campo: [[0, CP], [0, 'Forest'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  proximoTurno(e); const mao0 = e.jogs[0].zonas.mao.length;
  andaAte(e, 'compra', (p: any) => p.tipo === 'voto' ? p.ops.findIndex((o: any) => o.k === (e.perg!.j === 0 ? v0 : v1)) : -1);
  return { e, comprou: e.jogs[0].zonas.mao.length - mao0, campo: e.campo.map((id: number) => e.objs[id].n).sort() };
};
prova(CP, 'manutenção: carnificina 2 × 0 → sacrifica o Portal e destrói toda permanente não terreno (o Forest fica); não compra', () => {
  const r = portal(0, 0); igual(r.campo, ['Forest']); ok(naZona(r.e, 0, 'cemiterio').includes(CP), 'o Portal no cemitério');
});
prova(CP, 'empate 1 × 1 e homenagem 2 × 0 → compra uma a mais que a carnificina; nada é destruído', () => {
  const c = portal(0, 0), t = portal(0, 1), h = portal(1, 1);
  igual([t.comprou - c.comprou, h.comprou - c.comprou], [1, 1]);
  igual(t.campo, [CP, 'Forest', 'Grizzly Bears', 'Hill Giant'].sort());
});
prova('regra: votar sem maioria ("council\'s dilemma")', 'controle: cada voto acontece; com maioria, só uma vez', () => {
  const vota = (maioria?: number) => { const e = cena(); const m = e.jogs[0].zonas.mao.length;
    M.executar(e, { op: 'votar', votos: ['a', 'b'], ...(maioria === undefined ? {} : { vence: 'mais', empate: maioria }), modos: [[{ op: 'comprar', quem: 'voce', qtd: 1 }], [{ op: 'ganharVida', quem: 'voce', qtd: 1 }]] } as any,
      { voce: 0, alvos: [], lki: {} } as any, ((_j: number, _t: string, ops: any[]) => ops[0]) as any);
    return e.jogs[0].zonas.mao.length - m; };
  igual([vota(), vota(1)], [2, 1]);
});
