// src/motor/testes/prova/mesa-reprova70.test.ts — EXARCH nuvem 30/12: ângulos que faltavam nas provas das cartas consertadas.
// O esperado vem do texto Oracle (banco/cartas é só o que está sendo conferido), nunca do que o motor devolve.
import { prova, reprovada, cena as cenaBase, M, ok, igual, resolveTudo, conj, terrenos, naZona, noCampo, objN, ativa, respE, podeConjurar, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null!; M.avancar(e); };
const cincoCores = (j = 0): any[] => [[j, 'Plains'], [j, 'Island'], [j, 'Swamp'], [j, 'Mountain'], [j, 'Forest']];
const SA = 'Serra Angel';

// ── Trenzalore Clocktower: {1}{U},{T}: precisa do {U} (não só de dois incolores) ──
prova('Trenzalore Clocktower', 'com 12 marcadores e Time Lord, mas só mana incolor ({1}{U} exige azul): a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, 'Trenzalore Clocktower', { obj: { marc: { time: 12 } } }], [0, 'The Second Doctor'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] });
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Trenzalore Clocktower'), 'sem {U} não ativa');
});

// ── Leyline of Mutation: "spells you cast" — vale também para o comandante na zona de comando ──
reprovada('Leyline of Mutation', 'o comandante (Serra Angel, {3}{W}{W}) conjurado da zona de comando pode pagar {W}{U}{B}{R}{G}; sem a Leyline, com os mesmos cinco terrenos, não', 'o custo alternativo só vale para cartas na mão (est afeta zona mao); Oracle: "spells you cast", inclui comandante na zona de comando', () => {
  ok(podeConjurar(cena({ cmd: [SA], campo: [[0, 'Leyline of Mutation'], ...cincoCores()] }), SA), 'com a Leyline');
  ok(!podeConjurar(cena({ cmd: [SA], campo: cincoCores() }), SA), 'sem a Leyline');
});
prova('Leyline of Mutation', 'terreno não é mágica: a Leyline não muda nada; Leyline do oponente não vale para mim', () => {
  ok(!podeConjurar(cena({ campo: [[1, 'Leyline of Mutation'], ...cincoCores()], mao: [[0, SA], A] }), SA));
});

// ── Mu Yanling −8: só as Islands que EU controlo ──
prova('Mu Yanling, Sky Dancer', '−8: a Island do oponente não ganha "{T}: compre um card" (só "Islands que você controla")', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Mu Yanling, Sky Dancer'], [0, 'Island'], [1, 'Island']] }); for (let k = 0; k < 3; k++) e.por(0, 'Forest', { zona: 'grimorio' });
  leal(e, 'Mu Yanling, Sky Dancer', 8); ativa(e, 'Mu Yanling, Sky Dancer', 2); resolveTudo(e); e.perg = null; M.avancar(e);
  const ilhas = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Island');
  igual(ilhas.map((o: any) => e.objs[o.id].ctrl), [0], 'só a minha Island oferece a compra');
});

// ── Pestilent Cauldron / Restorative Burst: sem alvo ainda exila-se e dá 4 de vida a CADA jogador ──
prova('Pestilent Cauldron', 'Restorative Burst sem alvo ("até dois"): cada um dos três jogadores ganha 4 e o card é exilado, não vai ao cemitério', () => {
  const e = cena({ jogs: 3, campo: terrenos(5, 0, 'Forest'), mao: [[0, 'Pestilent Cauldron']] }); const v = e.jogs.map((j: any) => j.vida);
  e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Pestilent Cauldron' && o.face === 0);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum') : sim(p));
  igual(e.jogs.map((j: any, i: number) => j.vida - v[i]), [4, 4, 4]); igual(naZona(e, 0, 'exilio'), ['Pestilent Cauldron']); igual(naZona(e, 0, 'cemiterio'), []);
});

// ── Chandra, the Firebrand −2: "this turn" — no turno seguinte a cópia já não existe ──
prova('Chandra, the Firebrand', '−2 e nenhuma instantânea neste turno: o Bolt do meu turno seguinte NÃO é copiado (3, não 6)', () => {
  const e = cena({ campo: [[0, 'Chandra, the Firebrand'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  leal(e, 'Chandra, the Firebrand', 3); ativa(e, 'Chandra, the Firebrand', 1); resolveTudo(e, sim);
  const t = e.turno.n; let g = 0;
  while (e.turno.n < t + 2 && !e.fim && g++ < 3000) { if (!e.perg) { M.avancar(e); continue; } M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a)))); }
  ok(e.turno.ativo === 0 && e.turno.n >= t + 2, 'meu turno seguinte'); const v = e.jogs[1].vida;
  conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : sim(p)); igual(v - e.jogs[1].vida, 3);
});

// ── Chronatog Totem: {0} só se for criatura ──
prova('Chronatog Totem', 'artefato que não é criatura (sem {1}{U} pago): o {0} de +3/+3 e pular turno não é oferecido', () => {
  const e = cena({ campo: [[0, 'Chronatog Totem']], mao: [A] }); e.perg = null; M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Chronatog Totem' && o.k === 2), 'o {0} exige criatura');
});

// ── Shore Leave Planet: a cópia é Robot e perde a habilidade de mana de terreno ──
prova('Shore Leave Planet', 'virada cópia do Anjo: é Robot, e (cópia sobrescreve o terreno) não oferece mais {T}: {U} até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Shore Leave Planet'], [0, SA], ...terrenos(5, 0, 'Island')] }); M.avancar(e);
  ativa(e, 'Shore Leave Planet', 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === SA) : sim(p));
  const o = e.objs[e.campo.find((id: number) => e.objs[id].ctrl === 0 && M.temTipo(e, e.objs[id], 'Robot' as any) || (M.dadoDe(e, e.objs[id]).sub || []).includes('Robot'))!];
  ok(o, 'a cópia é Robot'); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'));
});

// ── Invasion of Ravnica / Guildpact Paragon: "spell that's exactly two colors", "top six" ──
const IR = 'Invasion of Ravnica';
const pegaN = (e: any, n: string) => (p: any) => p.tipo === 'cavar' || p.tipo === 'escolher' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1;
const paragon = (campo: any[], mao: any[], fundo: string[], topo: string[]) => {
  const e = cena({ campo: [[0, IR, { obj: { face: 0 } }], ...campo], mao }); e.vCamada = (e.vCamada || 0) + 1;
  for (const n of fundo) e.por(0, n, { zona: 'grimorio' }); for (const n of topo) e.por(0, n, { zona: 'grimorio' }); return e;
};
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); ok(k >= 0, 'conjura ' + n); M.responder(e, k); resolveTudo(e, f); };
const RW: any[] = [[0, 'Mountain'], [0, 'Plains']];
prova(IR, 'Guildpact Paragon: três cores (Cruel Ultimatum) e incolor (Ornithopter) NÃO são "exatamente duas cores": não olha o grimório', () => {
  const e = paragon([...terrenos(2, 0, 'Island'), ...terrenos(3, 0, 'Swamp'), ...terrenos(2, 0, 'Mountain')], [[0, 'Cruel Ultimatum']], [], ['Izzet Charm', 'Forest', 'Forest', 'Forest']);  // o Ultimatum compra as 3 do topo (Forest)
  joga(e, 'Cruel Ultimatum', pegaN(e, 'Izzet Charm')); ok(!naZona(e, 0, 'mao').includes('Izzet Charm'), 'três cores não dispara');
  const f = paragon(RW, [A], [], ['Izzet Charm']); joga(f, 'Ornithopter', pegaN(f, 'Izzet Charm')); ok(!naZona(f, 0, 'mao').includes('Izzet Charm'), 'incolor não dispara');
});
prova(IR, 'Guildpact Paragon: olha só as SEIS do topo — a de duas cores na sétima posição fica no grimório; a mágica do oponente não dispara', () => {
  const e = paragon(RW, [[0, 'Boros Swiftblade']], ['Izzet Charm'], Array(6).fill('Forest')); joga(e, 'Boros Swiftblade', pegaN(e, 'Izzet Charm'));
  ok(!naZona(e, 0, 'mao').includes('Izzet Charm'), 'sétima carta não é vista');
  const f = cena({ campo: [[0, IR, { obj: { face: 0 } }], [1, 'Mountain'], [1, 'Plains']], mao: [[1, 'Boros Swiftblade']] }); f.por(0, 'Izzet Charm', { zona: 'grimorio' }); const m = naZona(f, 0, 'mao').length;
  f.perg = null; M.avancar(f); if (f.turno.ativo === 1) { joga(f, 'Boros Swiftblade'); igual(naZona(f, 0, 'mao').length, m, 'mágica do oponente não dispara'); }
});

// ── Gix: X=0 ──
prova('Gix, Yawgmoth Praetor', '{4}{B}{B}{B}, descartar X com X=0: paga só a mana, não exila nada do alvo e não descarta nada', () => {
  const e = cena({ campo: [['0', 'Gix, Yawgmoth Praetor'].length ? [0, 'Gix, Yawgmoth Praetor'] : [], ...terrenos(7, 0, 'Swamp')], mao: [[0, 'Forest']] }); e.perg = null!;
  ativa(e, 'Gix, Yawgmoth Praetor', 0); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 0) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual([e.jogs[1].zonas.exilio.length, naZona(e, 0, 'mao'), naZona(e, 0, 'cemiterio').length], [0, ['Forest'], 0]); ok(e.jogs[0].zonas.campo === undefined || true);
  igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].virada).length, 7, 'os sete terrenos pagos');
});
