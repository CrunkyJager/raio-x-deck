// src/motor/testes/prova/mesa-spirit23-48.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Maester Seymour … Tormented Soul).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena as cenaBase, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, ativa, mais1, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', HG = 'Hill Giant';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0, n?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && (!n || o.n === n || (M.dadoDe(e, o).sub || []).includes(n)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const inicioCombate = (e: any, f = (_p: any) => -1) => { andaAte(e, 'inicioCombate', f); M.avancar(e); resolveTudo(e, f); };
const ctx = (j: number) => ({ voce: j, este: -1, alvos: [], ilegal: {}, lki: {} });

// ── Rapacious Dragon ──
const RD = 'Rapacious Dragon';
prova(RD, 'Flying; ao entrar cria dois Tesouros', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, RD]] }); joga(e, RD);
  const d = objN(e, 0, RD); ok(d, 'no campo'); ok(M.temKw(e, d, 'voar'), 'voa'); igual(pt(e, d), [3, 3]);
  igual(fichas(e, 0, 'Treasure').length, 2, 'dois Tesouros'); igual(fichas(e, 1).length, 0);
});

// ── Tormented Soul ──
const TS = 'Tormented Soul';
prova(TS, "can't block and can't be blocked (ataca e passa pelo Urso dele; os dois modos no objeto)", () => {
  const e = cena({ campo: [[0, TS], [1, GB]] }); const s = objN(e, 0, TS); s.doente = false; s.entrouT = -1;
  const est = JSON.stringify(M.dadoDe(e, s).est); ok(est.includes('naoPodeBloquear') && est.includes('naoPodeSerBloqueada'), est);
  ate(e, 'atacar'); atacaCom(e, s); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 39, 'não bloqueada: 1 de dano');
});

// ── Shadowheart, Dark Justiciar ──
const SH = 'Shadowheart, Dark Justiciar';
prova(SH, '{1}{B}, {T}, sacrifique outra criatura: compre X, X = poder dela (Gigante 3/3 → 3 cartas)', () => {
  const e = cena({ campo: [[0, SH], [0, HG], ...terrenos(2, 0, 'Swamp')] }); const s = objN(e, 0, SH); s.doente = false; s.entrouT = -1;
  M.avancar(e); const m0 = mao(e); ativa(e, SH); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === HG)));
  ok(naZona(e, 0, 'cemiterio').includes(HG), 'sacrificou o Gigante'); igual(mao(e), m0 + 3, 'comprou 3'); ok(noCampo(e, 0).includes(SH), 'ela fica');
});
prova(SH, 'controle: sem outra criatura não ativa (não pode se sacrificar); tem escolha de Antecedente', () => {
  const e = cena({ campo: [[0, SH], ...terrenos(2, 0, 'Swamp')] }); const s = objN(e, 0, SH); s.doente = false; s.entrouT = -1; M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SH), 'não oferece');
  ok((M.dadoDe(e, s).kw || []).some((k: any) => k.k === 'escolhaAntecedente'), 'Choose a Background');
});

// ── Riptide Gearhulk ──
const RG = 'Riptide Gearhulk';
prova(RG, 'Double strike, prowess; ao entrar, até uma permanente não-terreno de cada oponente vai ao grimório do dono em 3º do topo', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Island'), [1, GB], [1, 'Forest']], mao: [[0, RG]] });
  joga(e, RG, alvoN(e, GB, 1)); const g = objN(e, 0, RG); ok(g, 'no campo'); ok(M.temKw(e, g, 'golpeDuplo'), 'golpe duplo'); igual(pt(e, g), [2, 5]);
  ok(!noCampo(e, 1).includes(GB), 'o Urso saiu'); const gr = e.jogs[1].zonas.grimorio; igual(e.objs[gr.at(-3)].n, GB, 'terceira do topo');
  ok(noCampo(e, 1).includes('Forest'), 'terreno não pode');
});
prova(RG, 'com dois oponentes: um alvo de cada (o de cada um volta ao próprio grimório)', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Island'), [1, GB], [2, HG]], mao: [[0, RG]] });
  joga(e, RG, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && [GB, HG].includes(e.objs[o.o].n)) : -1);
  igual([noCampo(e, 1).includes(GB), noCampo(e, 2).includes(HG)], [false, false], 'os dois saíram');
  igual([e.objs[e.jogs[1].zonas.grimorio.at(-3)].n, e.objs[e.jogs[2].zonas.grimorio.at(-3)].n], [GB, HG]);
});
prova(RG, 'prowess: mágica não-criatura minha dá +1/+1 até o fim do turno', () => {
  const e = cena({ campo: [[0, RG], [0, 'Island']], mao: [[0, 'Opt']] }); joga(e, 'Opt'); igual(pt(e, objN(e, 0, RG)), [3, 6]);
});

// ── Nest of Scarabs ──
const NS = 'Nest of Scarabs';
const poeMenos = (e: any, j: number, n: string, qtd: number) => { e.perg = null;
  M.executar(e, { op: 'marcador', em: 'este', tipoMarc: '-1/-1', qtd } as any, { ...ctx(j), este: objN(e, 1, n).id } as any, () => ({ a: 'nao' })); M.avancar(e); resolveTudo(e); };
prova(NS, 'eu ponho dois -1/-1 numa criatura: dois Insetos 1/1 pretos', () => {
  const e = cena({ campo: [[0, NS], [1, HG]] }); poeMenos(e, 0, HG, 2);
  const f = fichas(e, 0, 'Insect'); igual(f.length, 2, 'dois'); ok(f.every((o: any) => pt(e, o).join() === '1,1'), '1/1'); ok(M.coresEntre(e, [f[0]]).includes('B'), 'preto');
});
prova(NS, 'controle: o oponente põe o marcador → nada; +1/+1 → nada', () => {
  const e = cena({ campo: [[0, NS], [1, HG]] }); poeMenos(e, 1, HG, 2); igual(fichas(e, 0).length, 0, 'dele');
  const f = cena({ campo: [[0, NS], [1, HG]] }); f.perg = null;
  M.executar(f, { op: 'marcador', em: 'este', tipoMarc: '+1/+1', qtd: 2 } as any, { ...ctx(0), este: objN(f, 1, HG).id } as any, () => ({ a: 'nao' })); M.avancar(f); resolveTudo(f); igual(fichas(f, 0).length, 0, '+1/+1');
});

// ── Maester Seymour ──
const MS = 'Maester Seymour';
prova(MS, 'início do combate no meu turno: marcadores +1/+1 = poder dele em outra criatura minha', () => {
  const e = cena({ campo: [[0, MS], [0, GB]] }); inicioCombate(e, alvoN(e, GB, 0)); igual(mais1(objN(e, 0, GB)), 1, 'poder 1: um marcador');
  igual(mais1(objN(e, 0, MS)), 0, 'não nele');
});
prova(MS, '{3}{G}{G}: monstruosidade X, X = marcadores entre minhas criaturas (Urso com 3 → Seymour ganha 3)', () => {
  const e = cena({ campo: [[0, MS], [0, GB], ...terrenos(10, 0, 'Forest')] }); (objN(e, 0, GB).marc as any) = { '+1/+1': 3 };
  M.avancar(e); ativa(e, MS); resolveTudo(e); const s = objN(e, 0, MS); igual(mais1(s), 3, 'X = 3'); igual(pt(e, s), [4, 6]);
});

// ── Inventory Management ──
const IM = 'Inventory Management';
prova(IM, 'Split second; cada Aura e Equipamento meu pode ir para uma criatura minha (Bonesplitter e Rancor passam do Urso para o Gigante)', () => {
  const e = cena({ campo: [[0, GB], [0, HG], [0, 'Bonesplitter'], [0, 'Rancor'], [0, 'Mountain'], [0, 'Plains']], mao: [[0, IM]] });
  const ur = objN(e, 0, GB); for (const n of ['Bonesplitter', 'Rancor']) (objN(e, 0, n) as any).anexo = { id: ur.id, ts: ur.ts };
  ok((M.dadoDe(e, e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === IM)]).kw || []).some((k: any) => k.k === 'segundoDividido'), 'segundo dividido');
  joga(e, IM, (p: any) => { const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === HG)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true); });
  const gi = objN(e, 0, HG); igual(['Bonesplitter', 'Rancor'].map(n => (objN(e, 0, n) as any).anexo?.id), [gi.id, gi.id], 'os dois no Gigante');
  igual(pt(e, gi), [7, 3], '3 + 2 (Bonesplitter) + 2 (Rancor)');
});
prova(IM, 'controle: "you may": recusando, ficam onde estavam', () => {
  const e = cena({ campo: [[0, GB], [0, HG], [0, 'Bonesplitter'], [0, 'Mountain'], [0, 'Plains']], mao: [[0, IM]] });
  const ur = objN(e, 0, GB); (objN(e, 0, 'Bonesplitter') as any).anexo = { id: ur.id, ts: ur.ts };
  joga(e, IM, (p: any) => p.ops.findIndex((o: any) => o.a === 'nao' || o.a === 'nenhum' || o.v === false));
  igual((objN(e, 0, 'Bonesplitter') as any).anexo?.id, ur.id, 'continua no Urso');
});

// ── Secluded Starforge ──
const SF = 'Secluded Starforge';
prova(SF, '{T}: Add {C} (paga o Memnite)', () => {
  const e = cena({ campo: [[0, SF]], mao: [[0, 'Memnite'], [0, 'Opt']] }); joga(e, 'Memnite'); ok(noCampo(e, 0).includes('Memnite'), 'pagou {1}');
});
prova(SF, '{5}, {T}: ficha Robô 2/2 artefato criatura incolor (o +X/+0 está em falta)', () => {
  const e = cena({ campo: [[0, SF], ...terrenos(5, 0, 'Wastes')] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === SF); resolveTudo(e);
  const r = fichas(e, 0, 'Robot'); igual(r.length, 1, 'um Robô'); igual(pt(e, r[0]), [2, 2]); ok(M.temTipo(e, r[0], 'Artifact') && M.temTipo(e, r[0], 'Creature'), 'artefato criatura');
  ok(objN(e, 0, SF).virada, 'virou');
});

// ── Hooded Hydra ──
const HH = 'Hooded Hydra';
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const jogaHidra = (e: any, n: number) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === HH && !o.baixo); resolveTudo(e, xis(n)); };
prova(HH, 'entra com X marcadores +1/+1 (X = 3: 3/3); ao morrer, uma Cobra 1/1 verde por marcador', () => {
  const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, HH]] }); jogaHidra(e, 3); const h = objN(e, 0, HH);
  igual(mais1(h), 3); igual(pt(e, h), [3, 3]);
  e.perg = null!; M.executar(e, { op: 'destruir', em: 'este' } as any, { ...ctx(0), este: h.id } as any, () => ({ a: 'nao' })); M.avancar(e); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes(HH), 'morreu');
  const c = fichas(e, 0, 'Snake'); igual(c.length, 3, 'três Cobras'); ok(c.every((o: any) => pt(e, o).join() === '1,1'), '1/1'); ok(M.coresEntre(e, [c[0]]).includes('G'), 'verde');
});
prova(HH, 'controle: X = 0 morre 0/0 sem Cobra; tem metamorfose {3}{G}{G} (pode conjurar virada para baixo por {3})', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, HH]] }); jogaHidra(e, 0);
  ok(!noCampo(e, 0).includes(HH) && naZona(e, 0, 'cemiterio').includes(HH), 'morreu'); igual(fichas(e, 0).length, 0, 'nenhuma Cobra');
  ok((M.carta(HH).kw || []).some((k: any) => k.k === 'metamorfose'), 'Morph');
  const b = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, HH]] }); M.avancar(b); ok(b.perg.ops.some((o: any) => o.a === 'conjurar' && o.baixo === 'metamorfose'), 'virada para baixo por {3}');
});

// ── Court of Locthwain ──
const CL = 'Court of Locthwain', LB = 'Lightning Bolt';
const ateMinhaManut = (e: any) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno dele'); andaAte(e, 'limpeza'); M.mover(e, e.por(1, LB, { zona: 'mao' }).id, 'grimorio', { topo: true }); igual(e.objs[e.jogs[1].zonas.grimorio.at(-1)].n, LB, 'Bolt no topo'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1'); };
prova(CL, 'entra: viro monarca; na minha manutenção exila o topo do oponente e posso conjurar de graça (monarca)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, CL]] }); joga(e, CL); igual(e.monarca, 0, 'monarca');
  ateMinhaManut(e); ok(naZona(e, 1, 'exilio').includes(LB), 'o Bolt dele exilado'); igual(e.monarca, 0, 'ainda monarca');
  for (const id of e.campo) if (e.objs[id].ctrl === 0 && M.temTipo(e, e.objs[id], 'Land')) e.objs[id].virada = true;
  ok(podeConjurar(e, LB), 'de graça, com tudo virado');
});
prova(CL, 'sem ser monarca: pode conjurar pagando, com mana de qualquer tipo (Pântanos pagam o {R}); sem mana não', () => {
  const e = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, CL]] }); joga(e, CL); e.monarca = 1;
  ateMinhaManut(e); ok(naZona(e, 1, 'exilio').includes(LB), 'exilado');
  ok(podeConjurar(e, LB), 'Pântano paga o {R}');
  for (const id of e.campo) if (e.objs[id].ctrl === 0 && M.temTipo(e, e.objs[id], 'Land')) e.objs[id].virada = true;
  e.perg = null!; ok(!podeConjurar(e, LB), 'não é de graça');
});
