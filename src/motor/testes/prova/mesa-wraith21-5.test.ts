// src/motor/testes/prova/mesa-wraith21-5.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, ativa, resolveTudo, objN, respE, terrenos, podeConjurar, andaAte, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };
const idx = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id].n === n) || (o.o !== undefined && e.objs[o.o].n === n));
const doCemit = (e: any, n: string) => { const o = e.jogs[0].zonas.cemiterio.map((id: number) => e.objs[id]).find((x: any) => x.n === n); M.avancar(e); return !!e.perg && e.perg.ops.some((p: any) => p.a === 'conjurar' && p.id === o.id); };

// ── família retrace/fuga dados por emblema ou efeito temporário (darRetrace/darFuga no e.efTemp) ──
const W6 = 'Wrenn and Six', LB = 'Lightning Bolt', URSO = 'Grizzly Bears';
prova(W6, '−7: emblema dá retrace às instantâneas e feitiços do seu cemitério (custo + descartar um terreno); criatura não', () => {
  const e = cena({ campo: [[0, W6], ...terrenos(1)], mao: [[0, 'Forest']] }); e.por(0, LB, { zona: 'cemiterio' }); e.por(0, URSO, { zona: 'cemiterio' });
  ok(!doCemit(e, LB), 'antes do emblema não'); leal(e, W6, 7); ativa(e, W6, 2); resolveTudo(e);
  igual([doCemit(e, LB), doCemit(e, URSO)], [true, false], 'Bolt sim, Urso não');
  const b = e.jogs[0].zonas.cemiterio.find((id: number) => e.objs[id].n === LB); respE(e, (o: any) => o.a === 'conjurar' && o.id === b);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual([e.jogs[1].vida, naZona(e, 0, 'mao'), naZona(e, 0, 'cemiterio').includes('Forest')], [37, [], true], 'descartou o Forest; o emblema fica');
  e.turno.n += 2; e.por(0, 'Forest', { zona: 'mao' }); e.por(0, 'Mountain'); e.perg = null; ok(doCemit(e, LB), 'emblema dura o jogo');
});
prova(W6, 'regra: retrace exige um terreno na mão para descartar (702.81a)', () => {
  const e = cena({ campo: [[0, W6], ...terrenos(1)] }); e.por(0, LB, { zona: 'cemiterio' }); leal(e, W6, 7); ativa(e, W6, 2); resolveTudo(e);
  ok(!doCemit(e, LB), 'sem terreno na mão não conjura');
});
prova("The Grim Captain's Locker", '{T}: até o fim do turno criatura do cemitério ganha fuga {3}{B} + exilar outras quatro', () => {
  const e = cena({ campo: [[0, "The Grim Captain's Locker"], ...terrenos(4, 0, 'Swamp')] }); e.por(0, 'Hill Giant', { zona: 'cemiterio' });
  for (let i = 0; i < 4; i++) e.por(0, 'Forest', { zona: 'cemiterio' }); ok(!doCemit(e, 'Hill Giant'), 'antes não');
  ativa(e, "The Grim Captain's Locker", 1); resolveTudo(e); ok(doCemit(e, 'Hill Giant'), 'ganhou fuga');
  const g = e.jogs[0].zonas.cemiterio.find((id: number) => e.objs[id].n === 'Hill Giant'); respE(e, (o: any) => o.a === 'conjurar' && o.id === g); resolveTudo(e);
  igual([noCampo(e, 0).includes('Hill Giant'), naZona(e, 0, 'exilio').length], [true, 4]);
});

// ── família "quem escolhe depende da mana gasta" (dois efeitos com se manaGasta de este por cor; decide 'voce') ──
const MS = 'Mythos of Snapdax';
for (const [terras, eu] of [[['Plains', 'Plains', 'Swamp', 'Mountain'], true], [['Plains', 'Plains', 'Swamp', 'Swamp'], false], [['Plains', 'Plains', 'Plains', 'Plains'], false]] as const)
  prova(MS, `cada jogador fica com um de cada tipo e sacrifica o resto; ${terras.join('+')}: ${eu ? 'EU escolho' : 'cada um escolhe'} as do oponente`, () => {
    const e = cena({ campo: [...terras.map(t => [0, t]), [1, URSO], [1, 'Hill Giant'], [1, 'Sol Ring'], [0, 'Llanowar Elves']], mao: [[0, MS]] });
    M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MS); const quem: number[] = [];
    resolveTudo(e, (p: any) => { if (e.perg?.tipo === 'manter' && e.objs[p.ops[0]?.id ?? p.ops[0]?.o]?.ctrl === 1) quem.push(e.perg.j); return -1; });
    igual([noCampo(e, 1).filter(n => n !== 'Sol Ring').length, noCampo(e, 1).includes('Sol Ring'), noCampo(e, 0).includes('Llanowar Elves')], [1, true, true], 'oponente: 1 criatura + o artefato');
    igual([...new Set(quem)], [eu ? 0 : 1], 'quem escolheu as do oponente');
  });

// ── família "fica tramada" por efeito (tramar: true no exilar/mover; porTrama sem exigir a palavra-chave) e conjurarSo.se ──
const JR = 'Jace Reawakened';
const comJace = (turnos: number) => { const e = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, JR]] }); e.jogs[0].turnos = turnos; return podeConjurar(e, JR); };
prova(JR, 'não pode ser conjurado nos seus três primeiros turnos do jogo (no 4º pode)', () => { igual([comJace(1), comJace(3), comJace(4)], [false, false, true]); });
prova(JR, '+1: exila da mão até um não-terreno de VM ≤ 3 e ele fica tramado: num turno seguinte conjura de graça, só como feitiço', () => {
  const e = cena({ campo: [[0, JR]], mao: [[0, URSO], [0, 'Hill Giant'], [0, 'Forest']] }); leal(e, JR, 3); const ops: string[] = [];
  ativa(e, JR, 1); resolveTudo(e, (p: any) => { const n = p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n); if (n.includes(URSO)) { ops.push(...n.filter(Boolean)); return n.indexOf(URSO); } return -1; });
  igual([naZona(e, 0, 'exilio'), ops.includes('Hill Giant'), ops.includes('Forest')], [[URSO], false, false], 'VM ≤ 3 e não-terreno');
  ok(!podeConjurar(e, URSO), 'no mesmo turno não');
  e.turno.n += 2; e.perg = null; ok(podeConjurar(e, URSO), 'num turno seguinte, sem mana nenhuma');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === URSO); resolveTudo(e); ok(noCampo(e, 0).includes(URSO), 'de graça');
});
prova(JR, 'regra: carta tramada por efeito só como feitiço; terreno tramado não se conjura (702.170d)', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [] }); const b = e.por(0, LB, { zona: 'exilio' }), t = e.por(0, 'Forest', { zona: 'exilio' });
  M.ficaTramada(e, [b.id, t.id]); e.turno.n += 2; e.perg = null; ok(podeConjurar(e, LB), 'na principal sim');
  ok(!(e.perg?.ops || []).some((o: any) => o.id === t.id), 'Forest não');
  andaAte(e, 'final'); igual([e.turno.passo, M.podeConjurar(e, 0, b), M.podeConjurar(e, 0, t)], ['final', false, false], 'fora da principal não');
});

// ── família "tirar todos os marcadores" (tipoMarc 'todos' com tirar) e "sem dano de combate desde o seu último turno" (se semDanoCombate) ──
const IF = 'Invasion of Fiora', MAR = { obj: { face: 1 } };
prova(IF, 'Marchesa: ao atacar tira todos os marcadores de até um permanente alvo (de todos os tipos)', () => {
  const e = cena({ campo: [[0, IF, MAR], [1, 'Hill Giant']] }); const g = objN(e, 1, 'Hill Giant'); g.marc['+1/+1'] = 2; g.marc.stun = 1;
  igual(M.dadoDe(e, objN(e, 0, IF)).n, 'Marchesa, Resolute Monarch');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, IF)); fecha(e, 'atacar'); resolveTudo(e, idx(e, 'Hill Giant'));
  igual([g.marc['+1/+1'] || 0, g.marc.stun || 0], [0, 0]);
});
for (const [levou, compra] of [[false, true], [true, false]] as const)
  prova(IF, `Marchesa: na sua manutenção, ${levou ? 'tendo' : 'sem ter'} levado dano de combate desde o seu último turno: ${compra ? 'compra 1 e perde 1' : 'nada'}`, () => {
    const e = cena({ campo: [[0, IF, MAR], [1, URSO]] }); const v = e.jogs[0].vida, vez = (j: number) => { for (let k = 0; k < 4 && e.turno.ativo !== j; k++) andaAte(e, 'manutencao'); };
    vez(1); ate(e, 'atacar'); igual(e.turno.ativo, 1); if (levou) atacaCom(e, objN(e, 1, URSO), { jog: 0 }); fecha(e, 'atacar'); resolveTudo(e); igual(e.jogs[0].vida, levou ? v - 2 : v, 'o Urso bateu?');
    const m = naZona(e, 0, 'mao').length; vez(0); andaAte(e, 'principal1'); igual(e.turno.ativo, 0);
    igual([naZona(e, 0, 'mao').length - m, e.jogs[0].vida], compra ? [2, v - 1] : [1, v - 2]);   // + a do passo de compra
  });
prova(IF, 'regra: dano de combate em turno anterior ao seu último turno não conta ("since your last turn")', () => {
  const e = cena({ campo: [[0, IF, MAR]] }); e.jogs[0].danoCombateEm = 3; e.jogs[0].turnoAnt = 5;
  ok(M.condicao(e, { semDanoCombate: true }, { voce: 0, este: -1 }), 'turno 3 < último turno 5'); e.jogs[0].danoCombateEm = 6;
  ok(!M.condicao(e, { semDanoCombate: true }, { voce: 0, este: -1 }), 'turno 6: depois do último');
});

// ── família "jogar do topo do grimório até o fim do turno" (podeJogar de 'grimorio' com topo em efeitoTemporario) ──
const TB = 'The Belligerent';
prova(TB, 'ao atacar: Tesouro e, até o fim do turno, joga terreno e conjura mágica do topo do grimório; no turno seguinte não', () => {
  const e = cena({ campo: [[0, TB], [0, 'Hill Giant'], ...terrenos(2, 0, 'Forest')] }); e.por(0, URSO, { zona: 'grimorio' });
  const topo = () => e.objs[e.jogs[0].zonas.grimorio.at(-1)].n; igual(topo(), URSO); ok(!podeConjurar(e, URSO), 'antes não');
  ativa(e, TB, 0); resolveTudo(e, idx(e, 'Hill Giant'));
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, TB)); fecha(e, 'atacar'); resolveTudo(e);
  igual(noCampo(e, 0).filter(n => n === 'Treasure').length, 1, 'Tesouro'); andaAte(e, 'principal2'); igual(e.turno.ativo, 0);
  ok(podeConjurar(e, URSO), 'do topo'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === URSO); resolveTudo(e); ok(noCampo(e, 0).includes(URSO));
  e.por(0, 'Mountain', { zona: 'grimorio' }); e.perg = null; M.avancar(e); ok(e.perg!.ops.some((o: any) => o.a === 'terreno' || (o.id !== undefined && e.objs[o.id].n === 'Mountain')), 'terreno do topo');
  e.por(0, LB, { zona: 'grimorio' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); e.perg = null; ok(!podeConjurar(e, LB), 'acabou no fim do turno');
});

// ── família "pilhas do topo: a outra no fundo do grimório" (pilhasTopo resto grimorio + fundo) ──
const JAT = 'Jace, Architect of Thought';
prova(JAT, '−2: revela 3 do topo, um OPONENTE separa em duas pilhas; uma vai para a mão e a outra para o fundo do grimório', () => {
  const e = cena({ campo: [[0, JAT]] }); for (const n of [URSO, 'Hill Giant', LB]) e.por(0, n, { zona: 'grimorio' });
  const g = e.jogs[0].zonas.grimorio.length, m = naZona(e, 0, 'mao').length, quem: number[] = [];
  leal(e, JAT, 4); ativa(e, JAT, 1); resolveTudo(e, (p: any) => { if (e.perg?.tipo === 'pilha') quem.push(e.perg.j); return -1; });
  const G = e.jogs[0].zonas.grimorio, naMao = naZona(e, 0, 'mao').length - m, fundo: string[] = G.slice(0, 3 - naMao).map((id: number) => e.objs[id].n);
  igual([G.length + naMao, naZona(e, 0, 'cemiterio').length], [g, 0], 'nada no cemitério');
  igual([quem[0], quem.at(-1)], [1, 0], 'o oponente separa, eu escolho a pilha');
  ok(fundo.every((n: string) => [URSO, 'Hill Giant', LB].includes(n)) && !G.slice(-3).some((id: number) => [URSO, 'Hill Giant', LB].includes(e.objs[id].n) && !fundo.includes(e.objs[id].n)), 'a outra pilha no fundo: ' + fundo);
});
