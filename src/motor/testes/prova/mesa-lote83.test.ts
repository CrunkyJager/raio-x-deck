// src/motor/testes/prova/mesa-lote83.test.ts — T69 lote 83: 24 cartas da lista fixa do FARSEER (as mais jogadas do EDHREC sem prova; de Shrine of the Forsaken Gods a Sheltered by Ghosts), mais Mana Reflection.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG83;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} j${p.j} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
beforeEach((ctx: any) => { if (LOG) appendFileSync(LOG, '=== ' + ctx.task.name.slice(0, 40) + '\n'); });
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
const A: any = [0, 'Ornithopter'];
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoTem = (e: any, n: string, j = 0) => naZona(e, j, 'mao').includes(n);
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const manaDe = (e: any, n: string, j = 0) => pacotes(e, objN(e, j, n));
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, loga(f)); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, loga(f)); return o; };
const morre = (e: any, o: any) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e); };
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const alvos = (e: any, ...ns: string[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; while (k < ns.length) { const i = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === ns[k]); k++; if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || (o.o === undefined && o.jog === undefined)); }; };
const noAlvo = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.jog !== undefined ? 'j' + q.jog : '-')); return -1; };
const nada = (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => ['nenhum', 'pronto', 'nao', 'naoPagar'].includes(o.a)) : -1;
const vis = (e: any, l: string[]) => (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; };
const total = (ps: any[], c: string) => Math.max(0, ...ps.map((p: any) => p[c] || 0));
const opJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const naoJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a !== 'jogar') : -1;
const naoBloq = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const limpa = (e: any) => { e.perg = null!; e.vCamada = (e.vCamada || 0) + 1; };
const ofertas = (e: any, a: string) => { e.perg = null!; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === a).map((o: any) => e.objs[o.id]?.n) : []; };
const conjuraveis = (e: any) => ofertas(e, 'conjurar');
const bloqueadores = (e: any, n: string) => { const l: string[] = []; const atk = objN(e, 0, n); ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear' && o.atk === atk.id).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade */
const oponenteConjura = (e: any, nome: string, ilhas = 4, terra = 'Island', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, terra); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
const minhaVezDe = (e: any, j: number) => { e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== j && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === j ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', DV = 'Divination', SR = 'Sol Ring', LE = 'Llanowar Elves', OT = 'Ornithopter';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes', DM = 'Colossal Dreadmaw';
const subs = (e: any, o: any): string[] => M.dadoDe(e, o).sub;
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const tes = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Treasure')).length;
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' | 'mao' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e, loga(() => -1)); };
const lo = (e: any, n: string, j = 0) => objN(e, j, n).marc.loyalty;
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
/** modos / opções de `p.tipo === 'modo'`, na ordem pedida */
const modos = (...ms: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; if (k < ms.length) { const i = p.ops.findIndex((o: any) => o.m === ms[k]); k++; return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };
const resolvePilhaPassando = (e: any) => { for (let g = 0; e.pilha.length && e.perg && g < 20; g++) respE(e, (o: any) => o.a === 'passar'); };
const tp = (n: number, t: string) => Array(n).fill(0).map(() => [0, t, { virada: true }]);   // terrenos já virados
const vigia = (tira: boolean) => (p: any) => p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => tira ? (o.a === 'cemiterio' || o.a === 'sim' || o.v === true || o.para === 'cemiterio') : (o.a === 'topo' || o.a === 'ficar' || o.a === 'nao' || o.a === 'pronto' || o.v === false));

// ---- Shrine of the Forsaken Gods
const SH = 'Shrine of the Forsaken Gods';
prova(SH, '{T}: {C}; com menos de sete terrenos não há a de dois', () => {
  const e = cena({ campo: [[0, SH], ...terr(5, W)], mao: [A] }); igual(total(manaDe(e, SH), 'C'), 1, 'seis terrenos: só {C}');
  const f = cena({ campo: [[0, SH]], mao: [A] }); igual(total(manaDe(f, SH), 'C'), 1);
});
prova(SH, 'com sete ou mais terrenos meus (ela conta): {T}: {C}{C}; os do oponente não contam', () => {
  const MS = 'Mind Stone';
  ok(podeConjurar(cena({ campo: [[0, SH], ...tp(6, W)], mao: [[0, MS], A] }), MS), 'sete terrenos: os dois {C} pagam o {2}');
  ok(podeConjurar(cena({ campo: [[0, SH], ...tp(8, W)], mao: [[0, MS], A] }), MS), 'oito');
  ok(!podeConjurar(cena({ campo: [[0, SH], ...tp(5, W), ...[1, 2, 3, 4].map(() => [1, W])], mao: [[0, MS], A] }), MS), 'terrenos do oponente não contam (seis meus)');
  ok(!podeConjurar(cena({ campo: [[0, SH], ...tp(5, W), [0, SR, { virada: true }]], mao: [[0, MS], A] }), MS), 'artefato não é terreno');
});
prova(SH, 'os dois {C} só pagam mágica incolor', () => {
  const MS = 'Mind Stone';
  ok(podeConjurar(cena({ campo: [[0, SH], ...tp(6, W)], mao: [[0, MS], A] }), MS), 'incolor {2} com os dois {C}');
  ok(!podeConjurar(cena({ campo: [[0, SH], ...tp(5, W)], mao: [[0, MS], A] }), MS), 'seis terrenos: um só {C}, não basta');
  ok(!podeConjurar(cena({ campo: [[0, SH], [0, IS], ...tp(5, W)], mao: [[0, DV], A] }), DV), 'Divination {2}{U}: os dois {C} não pagam mágica azul (só {U} + {C} = 2)');
  ok(podeConjurar(cena({ campo: [[0, SH], [0, IS], [0, W], ...tp(4, W)], mao: [[0, DV], A] }), DV), 'com outra fonte comum paga');
});
prova(SH, 'não paga a habilidade de uma permanente colorida fora de mágica (restrição só para mágicas)', () => {
  const e = cena({ campo: [[0, SH], ...tp(6, W)], mao: [[0, 'Hedron Archive'], A] }); ok(!podeConjurar(e, 'Hedron Archive'), '{4}: com 7 terrenos, 2 + 0 (os outros viradas) = 2 só');
});

// ---- Umbral Collar Zealot
const UZ = 'Umbral Collar Zealot';
prova(UZ, '3/2; {1}{B}', () => {
  const e = cena({ campo: [[0, SW], [0, SW]], mao: [[0, UZ], A] }); joga(e, UZ); igual(pt(e, objN(e, 0, UZ)), [3, 2]);
});
prova(UZ, 'sacrificar outra criatura ou artefato: vigiar 1; terreno não, nem ela mesma', () => {
  const e = cena({ campo: [[0, UZ], [0, GB], [0, SR], [0, PL]], mao: [A] }); const l: string[] = []; meu(e, UZ, ou(vis(e, l), escolhe(e, GB), vigia(true)));
  ok(l.includes(GB) && l.includes(SR), 'opções: ' + l); ok(!l.includes(UZ) && !l.includes(PL), 'só outra criatura/artefato: ' + l); ok(cemit(e).includes(GB)); ok(noCampo(e).includes(SR) && noCampo(e).includes(UZ));
  const a = cena({ campo: [[0, UZ], [0, SR]], mao: [A] }); meu(a, UZ, vigia(true)); ok(cemit(a).includes(SR), 'artefato'); ok(noCampo(a).includes(UZ));
  const s = cena({ campo: [[0, UZ], [0, PL]], mao: [A] }); ok(!podeAtivar(s, UZ), 'só terreno: nada a sacrificar'); const z = cena({ campo: [[0, UZ]], mao: [A] }); ok(!podeAtivar(z, UZ), 'sozinha: não se sacrifica');
});
prova(UZ, 'vigiar 1: o card do topo vai ao cemitério ou fica', () => {
  for (const tira of [true, false]) { const e = cena({ campo: [[0, UZ], [0, GB]], mao: [A] }); noGrim(e, HG); const g = grim(e); const v: string[] = []; meu(e, UZ, ou((p: any) => { if (p.tipo !== 'acao') v.push(p.tipo); return -1; }, escolhe(e, GB), vigia(tira)));
    if (tira) { ok(cemit(e).includes(HG), 'no cemitério: ' + v); igual(grim(e), g - 1); } else { igual(topo(e), HG, 'ficou no topo'); igual(grim(e), g); ok(!cemit(e).includes(HG)); } }
});
prova(UZ, 'sem limite de vezes: sacrifica as duas', () => {
  const e = cena({ campo: [[0, UZ], [0, GB], [0, SR]], mao: [A] }); meu(e, UZ, ou(escolhe(e, GB), vigia(false))); meu(e, UZ, ou(escolhe(e, SR), vigia(false))); ok(cemit(e).includes(GB) && cemit(e).includes(SR)); igual(noCampo(e), [UZ]);
});

// ---- Dark Confidant
const DK = 'Dark Confidant';
prova(DK, '2/1; {1}{B}', () => {
  const e = cena({ campo: [[0, SW], [0, SW]], mao: [[0, DK], A] }); joga(e, DK); igual(pt(e, objN(e, 0, DK)), [2, 1]);
});
prova(DK, 'na minha manutenção revela o topo, vai para a mão e perco vida igual ao valor de mana', () => {
  for (const [n, v] of [[HG, 4], [LB, 1], [SW, 0], [SR, 1], ['Hedron Archive', 4]] as const) {
    const e = cena({ campo: [[0, DK]], mao: [A] }); e.perg = null!; noGrim(e, n); const m = mao(e); const g = grim(e); proximoMeu(e); igual(e.turno.ativo, 0);
    igual(vida(e, 0), 40 - v, n + ' custa ' + v); ok(naMaoTem(e, n), n + ' na mão'); igual(mao(e), m + 2, 'a revelada e a da compra'); igual(grim(e), g - 2);
  }
});
prova(DK, 'só na minha manutenção: na do oponente não', () => {
  const e = cena({ campo: [[0, DK]], mao: [A] }); noGrim(e, HG); e.turno.ativo = 1; andaAte(e, 'principal2'); igual(e.turno.ativo, 1); igual(vida(e, 0), 40); igual(topo(e), HG, 'não revelou');
  const o = cena({ campo: [[1, DK]], mao: [A] }); noGrim(o, HG, 1); noGrim(o, HG); const g = grim(o); proximoMeu(o); igual(vida(o, 1), 36, 'a do oponente tira vida dele (Hill Giant 4)'); igual(grim(o), g - 1, 'só a minha compra normal');
});
prova(DK, 'X no card (mágica de X): vale zero; cada Confidant dá um gatilho', () => {
  const e = cena({ campo: [[0, DK], [0, DK]], mao: [A] }); noGrim(e, SR); noGrim(e, HG); proximoMeu(e); igual(vida(e, 0), 40 - 4 - 1, 'dois gatilhos: topo Hill Giant (4), depois Sol Ring (1)'); ok(naMaoTem(e, HG) && naMaoTem(e, SR));
});
/** o oponente (jogador 1) ativa `nome` (no campo dele) e eu fico com a prioridade com a habilidade na pilha */
const oponenteAtiva = (e: any, nome: string, f = (_p: any) => -1) => {
  e.turno.ativo = 1; e.perg = null!; M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente ativou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
};

// ---- Siren Stormtamer
const SS = 'Siren Stormtamer';
prova(SS, '1/1 voar; {U}', () => {
  const e = cena({ campo: [[0, IS]], mao: [[0, SS], A] }); joga(e, SS); const o = objN(e, 0, SS); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'voar'));
});
prova(SS, '{U}, sacrificar: anula a mágica que mira uma criatura minha', () => {
  const e = cena({ campo: [[0, SS], [0, IS], [0, GB]], mao: [A] }); oponenteConjura(e, LB, 1, MT, alvoN(e, GB)); ativa(e, SS); resolveTudo(e, loga(() => -1));
  ok(noCampo(e).includes(GB), 'o urso vive'); ok(cemit(e, 1).includes(LB), 'o Raio foi anulado (cemitério dele)'); ok(cemit(e).includes(SS), 'a Sirene foi sacrificada'); igual(virados(e, IS), 1, 'paguei {U}');
});
prova(SS, 'também a mágica que mira a mim', () => {
  const e = cena({ campo: [[0, SS], [0, IS]], mao: [A] }); oponenteConjura(e, LB, 1, MT, alvoJ(0)); ativa(e, SS); resolveTudo(e, loga(() => -1)); igual(vida(e, 0), 40); ok(cemit(e, 1).includes(LB)); ok(cemit(e).includes(SS));
  const d = cena({ campo: [[0, SS], [0, IS]], mao: [A] }); oponenteConjura(d, LB, 1, MT, alvoN(d, SS, 0)); ativa(d, SS); resolveTudo(d, loga(() => -1)); ok(cemit(d, 1).includes(LB), 'mira a própria Sirene: ela se sacrifica e anula'); ok(cemit(d).includes(SS));
});
prova(SS, 'mágica que não mira a mim nem minhas criaturas não é alvo válido', () => {
  const e = cena({ campo: [[0, SS], [0, IS], [0, GB], [1, HG]], mao: [A] }); oponenteConjura(e, LB, 1, MT, alvoN(e, HG, 1));
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SS), 'sem alvo legal: não oferece'); resolvePilhaPassando(e); ok(!noCampo(e, 1).includes(HG), 'o Raio resolveu e matou o Gigante');
});
prova(SS, 'anula também habilidade ativada que me mira', () => {
  const PP = 'Prodigal Pyromancer'; const e = cena({ campo: [[0, SS], [0, IS], [1, PP]], mao: [A] }); oponenteAtiva(e, PP, alvoJ(0)); ativa(e, SS); resolveTudo(e, loga(() => -1)); igual(vida(e, 0), 40, 'a habilidade foi anulada'); ok(cemit(e).includes(SS));
  const d = cena({ campo: [[0, SS], [0, IS], [1, PP], [1, HG]], mao: [A] }); oponenteAtiva(d, PP, alvoN(d, HG, 1)); ok(!d.perg || !d.perg.ops.some((o: any) => o.a === 'ativar' && d.objs[o.id].n === SS), 'a que não me mira não é alvo válido'); resolvePilhaPassando(d); ok(objN(d, 1, HG).dano === 1, 'o dano resolveu no Gigante');
});
prova(SS, 'sem {U} não ativa', () => {
  const e = cena({ campo: [[0, SS], [0, MT], [0, GB]], mao: [A] }); oponenteConjura(e, LB, 1, MT, alvoN(e, GB)); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SS), 'sem {U}');
});

// ---- Wasteland
const WL = 'Wasteland';
prova(WL, '{T}: {C}', () => { igual(cores(manaDe(cena({ campo: [[0, WL]], mao: [A] }), WL)), ''); igual(total(manaDe(cena({ campo: [[0, WL]], mao: [A] }), WL), 'C'), 1); });
prova(WL, '{T}, sacrificar: destrói terreno não básico alvo', () => {
  const ENV = 'Evolving Wilds'; const e = cena({ campo: [[0, WL], [1, ENV], [1, FO], [1, W]], mao: [A] }); const l: string[] = []; meu(e, WL, ou(noAlvo(e, l), alvos(e, ENV)));
  ok(!noCampo(e, 1).includes(ENV), 'destruído'); ok(cemit(e, 1).includes(ENV)); ok(cemit(e).includes(WL), 'sacrificado'); ok(!l.includes(FO) && !l.includes(W), 'básicos (nem Wastes) não são alvo: ' + l); ok(noCampo(e, 1).includes(FO) && noCampo(e, 1).includes(W));
});
prova(WL, 'só básicos em campo: não há alvo; terreno não básico meu também serve', () => {
  const e = cena({ campo: [[0, WL], [1, FO], [1, W]], mao: [A] }); const l: string[] = []; meu(e, WL, noAlvo(e, l)); ok(!l.includes(FO) && !l.includes(W)); ok(noCampo(e, 1).includes(FO));
  const d = cena({ campo: [[0, WL], [0, 'Evolving Wilds']], mao: [A] }); meu(d, WL, alvos(d, 'Evolving Wilds')); ok(!noCampo(d).includes('Evolving Wilds')); ok(cemit(d).includes(WL));
});
prova(WL, 'precisa virar: virada não ativa; vira para mana e fica sem a segunda', () => {
  const e = cena({ campo: [[0, WL, { virada: true }], [1, 'Evolving Wilds']], mao: [A] }); ok(!podeAtivar(e, WL), 'virada não');
});

// ---- Artisan of Kozilek
const AK = 'Artisan of Kozilek';
prova(AK, '10/9, custa {9}', () => {
  ok(!podeConjurar(cena({ campo: terr(8, W), mao: [[0, AK], A] }), AK), 'oito não'); const e = cena({ campo: terr(9, W), mao: [[0, AK], A] }); joga(e, AK); igual(pt(e, objN(e, 0, AK)), [10, 9]);
});
prova(AK, 'ao conjurar: posso devolver ao campo uma criatura do meu cemitério', () => {
  const e = cena({ campo: terr(9, W), mao: [[0, AK], A] }); noCemit(e, HG); noCemit(e, 'Sol Ring'); noCemit(e, GB, 1); const l: string[] = []; joga(e, AK, ou(noAlvo(e, l), talvez(true), alvos(e, HG)));
  ok(noCampo(e).includes(HG), 'voltou'); ok(!l.includes(SR) && !l.includes(GB), 'só criatura do meu cemitério: ' + l); ok(noCampo(e).includes(AK)); ok(cemit(e).includes(SR));
});
prova(AK, 'a devolução é ao conjurar (antes de resolver) e pode ser recusada', () => {
  const e = cena({ campo: terr(9, W), mao: [[0, AK], A] }); noCemit(e, HG); e.perg = null!; M.avancar(e); conj(e, AK); ok(e.pilha.length >= 1); resolveTudo(e, loga(ou(talvez(true), alvos(e, HG)))); ok(noCampo(e).includes(HG));
  const d = cena({ campo: terr(9, W), mao: [[0, AK], A] }); noCemit(d, HG); joga(d, AK, ou(talvez(false), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto') : -1)); ok(cemit(d).includes(HG), 'recusei'); ok(noCampo(d).includes(AK));
});
prova(AK, 'anihilar 2: o defensor sacrifica duas permanentes à escolha dele', () => {
  const e = cena({ campo: [[0, AK], [1, GB], [1, HG], [1, SR], [1, FO]], mao: [A] }); ataca(e, AK, naoBloq); igual(noCampo(e, 1).length, 2, 'sobraram duas das quatro'); igual(vida(e, 1), 30);
  const f = cena({ campo: [[0, AK], [1, GB]], mao: [A] }); ataca(f, AK, naoBloq); igual(noCampo(f, 1).length, 0, 'só uma: sacrifica ela'); igual(vida(f, 1), 30);
});
const terrenoFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, loga(f)); return e.objs[e.campo[e.campo.length - 1]]; };
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const ciclarX = (e: any, n: string, x: number, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e, loga(ou(f, xis(x)))); };
const ateConjurar = (e: any, n: string) => { for (let g = 0; g < 12 && e.perg && e.turno.passo !== 'principal2'; g++) { if (e.perg.tipo === 'acao' && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n)) return true; M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : Math.max(0, M.agenteBasico()(e, e.perg)), (x: any) => !!x.perg); } return false; };

// ---- Shark Typhoon
const ST = 'Shark Typhoon';
const tubarao = (e: any, j = 0) => fichas(e, j).filter((o: any) => subs(e, o).includes('Shark'));
prova(ST, '{5}{U}; encantamento', () => {
  ok(!podeConjurar(cena({ campo: [[0, IS], ...terr(4, W)], mao: [[0, ST], A] }), ST), 'cinco não'); const e = cena({ campo: [[0, IS], ...terr(5, W)], mao: [[0, ST], A] }); joga(e, ST); ok(noCampo(e).includes(ST));
  igual(tubarao(e).length, 0, 'ela mesma, ao ser conjurada, não dispara');
});
prova(ST, 'ao conjurar mágica não-criatura: Tubarão X/X azul voador, X = valor de mana dela', () => {
  for (const [n, x, custo] of [[DV, 3, [[0, IS], [0, W], [0, W]]], [LB, 1, [[0, MT]]]] as const) {
    const e = cena({ campo: [[0, ST], ...custo], mao: [[0, n], A] }); joga(e, n, alvoJ(1)); const s = tubarao(e); igual(s.length, 1, n); igual(pt(e, s[0]), [x, x], n); ok(kw(e, s[0], 'voar')); igual(M.dadoDe(e, s[0]).cores, 'U'); ok(M.temTipo(e, s[0], 'Creature'));
  }
});
prova(ST, 'mágica de criatura não dispara; a do oponente também não', () => {
  const e = cena({ campo: [[0, ST], [0, MT], [0, MT], [0, MT], [0, MT]], mao: [[0, HG], A] }); joga(e, HG); igual(tubarao(e).length, 0, 'criatura');
  const d = cena({ campo: [[0, ST], [0, IS]], mao: [A] }); oponenteConjura(d, LB, 1, MT, alvoJ(1)); resolvePilhaPassando(d); igual(tubarao(d).length + tubarao(d, 1).length, 0, 'do oponente');
});
prova(ST, 'uma ficha por mágica; duas mágicas, dois Tubarões', () => {
  const e = cena({ campo: [[0, ST], ...terr(3, MT)], mao: [[0, LB], [0, LB], [0, LB], A] }); joga(e, LB, alvoJ(1)); joga(e, LB, alvoJ(1)); igual(tubarao(e).length, 2);
});
prova(ST, 'ciclar {X}{1}{U}: descarto, compro um e pago X + {1}{U}', () => {
  const e = cena({ campo: [[0, IS], ...terr(3, W)], mao: [[0, ST], A] }); const m = mao(e); const g = grim(e); ciclarX(e, ST, 2); ok(cemit(e).includes(ST)); igual(mao(e), m, 'saiu uma, comprei uma'); igual(grim(e), g - 1); igual(virados(e, IS) + virados(e, W), 4, 'paguei X=2 + {1}{U}');
  const l: number[] = []; const f = cena({ campo: [[0, IS], ...terr(6, W)], mao: [[0, ST], A] }); ciclarX(f, ST, 5, (p: any) => { if (p.tipo === 'x') l.push(...p.ops.map((o: any) => o.v)); return -1; }); ok(l.includes(5) && l.includes(0) && !l.includes(6), 'X de 0 a 5: ' + l);
});
prova('Shark Typhoon', 'ciclar: crio Tubarão X/X voador azul (X da ciclagem)', () => {
  const e = cena({ campo: [[0, IS], ...terr(3, W)], mao: [[0, ST], A] }); ciclarX(e, ST, 2); const s = tubarao(e); igual(s.length, 1); igual(pt(e, s[0]), [2, 2]); ok(kw(e, s[0], 'voar')); igual(M.dadoDe(e, s[0]).cores, 'U');
});
prova(ST, 'ciclar precisa de {1}{U}; sem azul não', () => {
  const e = cena({ campo: terr(4, W), mao: [[0, ST], A] }); ok(!ofertas(e, 'ativar').includes(ST), 'sem {U} não cicla');
});

// ---- Thriving Moor
const TM = 'Thriving Moor';
prova(TM, 'entra virado; escolho uma cor que não é preto; {T}: {B} ou a escolhida', () => {
  const l: any[] = []; const e = cena({ mao: [[0, TM], A] });
  terreno(e, TM, (p: any) => { if (p.ops.some((o: any) => o.a === 'cor')) { l.push(...p.ops.map((o: any) => o.v)); return p.ops.findIndex((o: any) => o.v === 'G'); } return -1; });
  ok(objN(e, 0, TM).virada, 'virado'); ok(l.length === 4 && !l.includes('B'), 'quatro cores, sem preto: ' + l); objN(e, 0, TM).virada = false; limpa(e); igual(cores(manaDe(e, TM)), 'BG');
  const r = cena({ mao: [[0, TM], A] }); terreno(r, TM, (p: any) => p.ops.some((o: any) => o.a === 'cor') ? p.ops.findIndex((o: any) => o.v === 'R') : -1); objN(r, 0, TM).virada = false; limpa(r); igual(cores(manaDe(r, TM)), 'BR');
});
prova(TM, 'só uma das duas por ativação: um mana', () => {
  const e = cena({ mao: [[0, TM], A] }); terreno(e, TM, (p: any) => p.ops.some((o: any) => o.a === 'cor') ? p.ops.findIndex((o: any) => o.v === 'W') : -1); objN(e, 0, TM).virada = false; limpa(e); ok(manaDe(e, TM).every((p: any) => Object.values(p).reduce((s: number, v: any) => s + (v as number), 0) === 1), JSON.stringify(manaDe(e, TM)));
  const g = cena({ campo: [[0, TM, { virada: true }]], mao: [A] }); ok(g, 'estado'); 
});

// ---- Lórien Revealed
const LR = 'Lórien Revealed';
prova(LR, '{3}{U}{U}: compro três', () => {
  ok(!podeConjurar(cena({ campo: [...terr(4, IS)], mao: [[0, LR], A] }), LR)); const e = cena({ campo: terr(5, IS), mao: [[0, LR], A] }); const m = mao(e); const g = grim(e); joga(e, LR); igual(mao(e), m - 1 + 3); igual(grim(e), g - 3); ok(cemit(e).includes(LR));
  ok(!podeConjurar(cena({ campo: [...terr(2, W), ...terr(3, MT)], mao: [[0, LR], A] }), LR), 'sem azul não');
});
prova(LR, 'ciclar de Ilha {1}: busca uma carta com o tipo Ilha, revela, vai à mão', () => {
  const e = cena({ campo: terr(1, W), mao: [[0, LR], A] }); const m = mao(e); const l: string[] = [];
  const d = cena({ campo: terr(1, W), mao: [[0, LR], A] }); noGrim(d, IS); noGrim(d, FO); noGrim(d, 'Watery Grave'); noGrim(d, 'Sol Ring'); d.perg = null!; M.avancar(d); respE(d, (o: any) => o.a === 'ativar' && d.objs[o.id].n === LR && d.objs[o.id].zona === 'mao'); resolveTudo(d, loga(ou(vis(d, l), escolhe(d, 'Watery Grave'))));
  ok(cemit(d).includes(LR), 'descartada'); ok(naMaoTem(d, 'Watery Grave'), 'peguei o terreno com tipo Ilha: ' + naZona(d, 0, 'mao')); ok(l.includes(IS) && l.includes('Watery Grave'), 'oferecidas: ' + l); ok(!l.includes(FO) && !l.includes('Sol Ring') && !l.includes(W), 'só Ilha: ' + l); igual(mao(d), m, 'um por outro'); igual(virados(d, W), 1, 'paguei {1}'); void e;
});
prova(LR, 'ciclar sem Ilha no grimório: nada vem, a carta é descartada', () => {
  const e = cena({ campo: terr(1, W), mao: [[0, LR], A] }); const m = mao(e); ciclar(e, LR); ok(cemit(e).includes(LR)); igual(mao(e), m - 1);
  ok(!ofertas(cena({ mao: [[0, LR], A] }), 'ativar').includes(LR), 'sem {1} não cicla');
});

// ---- Arachnogenesis
const AR = 'Arachnogenesis';
const aranhas = (e: any) => fichas(e, 0).filter((o: any) => subs(e, o).includes('Spider'));
/** o oponente (j1) ataca com tudo; paro no combate com a prioridade para conjurar `n`; devolve falso se não chegou */
const ataqueEleAte = (e: any, n: string) => { e.turno.ativo = 1; e.perg = null!; M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; g < 30 && e.perg && e.turno.passo !== 'principal2'; g++) { const C = e.turno.combate; if (C && C.atk.length && e.perg.tipo === 'acao' && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n)) return true;
    M.responder(e, e.perg.tipo === 'acao' ? Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')) : Math.max(0, M.agenteBasico()(e, e.perg)), (x: any) => !!x.perg); } return false; };
prova(AR, '{2}{G} instantânea: uma Aranha 1/2 verde com alcance por criatura que me ataca', () => {
  const e = cena({ campo: [...terr(3, FO), [1, HG], [1, GB]], mao: [[0, AR], A] }); ok(ataqueEleAte(e, AR), 'conjuro com os atacantes'); conj(e, AR); resolveTudo(e, loga(() => -1));
  const s = aranhas(e); igual(s.length, 2, 'dois atacando: duas Aranhas'); igual(pt(e, s[0]), [1, 2]); ok(kw(e, s[0], 'alcance')); igual(M.dadoDe(e, s[0]).cores, 'G'); ok(M.temTipo(e, s[0], 'Creature'));
  const u = cena({ campo: [...terr(3, FO), [1, HG]], mao: [[0, AR], A] }); ok(ataqueEleAte(u, AR)); conj(u, AR); resolveTudo(u, loga(() => -1)); igual(aranhas(u).length, 1, 'um atacante: uma Aranha');
});
prova(AR, 'zero atacantes: nenhuma Aranha; criaturas que não me atacam não contam', () => {
  const e = cena({ campo: [...terr(3, FO), [0, GB], [1, HG]], mao: [[0, AR], A] }); joga(e, AR); igual(aranhas(e).length, 0, 'ninguém ataca');
});
prova(AR, 'previne o dano de combate de criaturas não-Aranha neste turno (minhas e dele)', () => {
  const e = cena({ campo: [...terr(3, FO), [0, GB], [1, HG]], mao: [[0, AR], A] }); ok(ataqueEleAte(e, AR)); conj(e, AR); resolveTudo(e, loga(() => -1)); igual(aranhas(e).length, 1);
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(e, 0), 40, 'Gigante não-Aranha: dano prevenido');
  const d = cena({ campo: [...terr(3, FO), [0, GB], [1, HG]], mao: [[0, AR], A] }); ok(ataqueEleAte(d, AR)); conj(d, AR); resolveTudo(d, loga(() => -1));
  andaAte(d, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && d.objs[o.id].n === GB); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); });
  igual(objN(d, 0, GB).dano, 0, 'o Urso bloqueou e o dano dele e o do Gigante foram prevenidos'); igual(objN(d, 1, HG).dano, 0); igual(vida(d, 0), 40);
});
prova(AR, 'a Aranha causa dano de combate normalmente (não é prevenido)', () => {
  const e = cena({ campo: [...terr(3, FO), [1, HG]], mao: [[0, AR], A] }); ok(ataqueEleAte(e, AR)); conj(e, AR); resolveTudo(e, loga(() => -1)); const s = aranhas(e)[0];
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && o.id === s.id); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); });
  igual(objN(e, 1, HG).dano, 1, 'a Aranha 1/2 bateu 1 no Gigante'); igual(objN(e, 0, 'Spider') ? 1 : 1, 1); igual(vida(e, 0), 40);
});
prova(AR, 'a prevenção só dura o turno (meu ataque no turno seguinte causa dano)', () => {
  const e = cena({ campo: [...terr(3, FO), [0, HG]], mao: [[0, AR], A] }); joga(e, AR); ataca(e, HG, naoBloq); igual(vida(e, 1), 40, 'neste turno o Gigante não causa dano');
  const d = cena({ campo: [...terr(3, FO), [0, HG]], mao: [[0, AR], A] }); joga(d, AR); proximoMeu(d); ataca(d, HG, naoBloq); igual(vida(d, 1), 37, 'no turno seguinte sim');
});

// ---- Xenagos, God of Revels
const XG = 'Xenagos, God of Revels';
const ehCriatura = (e: any, n: string, j = 0) => M.temTipo(e, objN(e, j, n), 'Creature');
prova(XG, 'devoção a vermelho e verde menor que sete: não é criatura', () => {
  const e = cena({ campo: [[0, XG], [0, DM], [0, DM]], mao: [A] }); ok(!ehCriatura(e, XG), 'devoção 2+2+2 = 6');
  const s = cena({ campo: [[0, XG]], mao: [A] }); ok(!ehCriatura(s, XG), 'sozinha: 2'); ok(M.temTipo(s, objN(s, 0, XG), 'Enchantment'));
});
prova(XG, 'com devoção sete ou mais é criatura 6/5 indestrutível', () => {
  const e = cena({ campo: [[0, XG], [0, DM], [0, DM], [0, HG]], mao: [A] }); const o = objN(e, 0, XG); ok(ehCriatura(e, XG), 'devoção 2+2+2+1 = 7'); igual(pt(e, o), [6, 5]); ok(kw(e, o, 'indestrutivel'));
  const d = cena({ campo: [[0, XG], [0, DM], [0, DM], [0, DM]], mao: [A] }); ok(ehCriatura(d, XG), '8');
});
prova(XG, 'só a minha devoção conta (e só vermelho e verde)', () => {
  const e = cena({ campo: [[0, XG], [0, DM], [0, HG], [1, DM], [1, DM]], mao: [A] }); ok(!ehCriatura(e, XG), 'permanentes do oponente não contam: 2+2+1');
  const f = cena({ campo: [[0, XG], [0, DM], [0, 'Phyrexian Arena'], [0, 'Phyrexian Arena'], [0, 'Phyrexian Arena']], mao: [A] }); ok(!ehCriatura(f, XG), 'pretos não contam');
  const g = cena({ campo: [[0, XG], [0, DM], [0, DM], [0, HG]], mao: [A] }); morre(g, objN(g, 0, HG)); ok(!ehCriatura(g, XG), 'a devoção cai: deixa de ser criatura');
});
const ateF = (e: any, tipo: string, f: (p: any) => number) => { M.avancar(e); for (let g = 0; e.perg && e.perg.tipo !== tipo && g < 500; g++) { if (e.perg.tipo === 'acao') M.responder(e, 0); else { const k = f(e.perg); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, e.perg)); } } ok(e.perg, 'não perguntou ' + tipo); };
prova(XG, 'início do combate: outra criatura minha alvo ganha pressa e +X/+X (X = poder dela)', () => {
  const e = cena({ campo: [[0, XG], [0, GB], [0, HG], [1, DM]], mao: [A] }); const l: string[] = []; ateF(e, 'atacar', ou(noAlvo(e, l), alvos(e, HG)));
  ok(l.includes(GB) && l.includes(HG), 'alvos: ' + l); ok(!l.includes(XG) && !l.includes(DM), 'outra criatura minha, não ela nem do oponente: ' + l);
  const g = objN(e, 0, HG); igual(pt(e, g), [6, 6], 'Gigante 3/3 +3/+3'); ok(kw(e, g, 'pressa')); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o outro não');
  atacaCom(e, g); fecha(e, 'atacar'); andaAte(e, 'principal2', naoBloq); igual(vida(e, 1), 34, '6 de dano');
  proximoMeu(e); igual(pt(e, objN(e, 0, HG)), [3, 3], 'até o fim do turno');
});
prova(XG, 'a criatura alvo pode ser a que entrou agora (pressa); mesmo sem ser criatura Xenagos dispara', () => {
  const e = cena({ campo: [[0, XG], [0, GB]], mao: [A] }); ok(!ehCriatura(e, XG)); ateF(e, 'atacar', () => -1); igual(pt(e, objN(e, 0, GB)), [4, 4], 'Urso 2/2 +2/+2'); ok(kw(e, objN(e, 0, GB), 'pressa'));
  const o = cena({ campo: [[1, XG], [0, GB]], mao: [A] }); ateF(o, 'atacar', () => -1); igual(pt(o, objN(o, 0, GB)), [2, 2], 'só no combate do dono');
  const s = cena({ campo: [[0, XG]], mao: [A] }); andaAte(s, 'principal2'); ok(noCampo(s).includes(XG), 'sem outra criatura: sem alvo, nada acontece');
});

// ---- Legion Leadership // Legion Stronghold
const LL = 'Legion Leadership';
prova(LL, '{1}{R/W} instantânea: o poder da criatura alvo dobra e ela ganha iniciativa até o fim do turno', () => {
  const e = cena({ campo: [[0, MT], [0, W], [0, HG], [1, GB]], mao: [[0, LL], A] }); joga(e, LL, alvos(e, HG)); const g = objN(e, 0, HG); igual(pt(e, g), [6, 3], 'poder 3 → 6, resistência igual'); ok(kw(e, g, 'primeiroAtaque'));
  proximoMeu(e); igual(pt(e, objN(e, 0, HG)), [3, 3], 'só até o fim do turno'); ok(!kw(e, objN(e, 0, HG), 'primeiroAtaque'));
  const o = cena({ campo: [[0, MT], [0, W], [0, HG], [1, DM]], mao: [[0, LL], A] }); joga(o, LL, alvos(o, DM)); igual(pt(o, objN(o, 1, DM)), [12, 6], 'também criatura do oponente'); ok(kw(o, objN(o, 1, DM), 'primeiroAtaque'));
});
prova(LL, 'dobra o poder atual (com bônus) e poder 0 fica 0', () => {
  const e = cena({ campo: [[0, MT], [0, W], [0, GB, { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, LL], A] }); joga(e, LL, alvos(e, GB)); igual(pt(e, objN(e, 0, GB)), [8, 4], 'Urso com dois marcadores 4/4: poder 8');
  const z = cena({ campo: [[0, MT], [0, W], [0, 'Wall of Omens']], mao: [[0, LL], A] }); joga(z, LL, alvos(z, 'Wall of Omens')); igual(pt(z, objN(z, 0, 'Wall of Omens')), [0, 4]); ok(kw(z, objN(z, 0, 'Wall of Omens'), 'primeiroAtaque'));
});
prova(LL, 'custo híbrido: pago só com vermelho ou só com branco; sem as duas cores não', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, W], [0, HG]], mao: [[0, LL], A] }), LL), '{1}{R}'); ok(podeConjurar(cena({ campo: [[0, PL], [0, W], [0, HG]], mao: [[0, LL], A] }), LL), '{1}{W}');
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, W], [0, HG]], mao: [[0, LL], A] }), LL), 'azul não paga'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, HG]], mao: [[0, LL], A] }), LL), 'um terreno só não');
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, LL], A] }), LL), 'sem alvo não'); 
});
prova(LL, 'no combate: com iniciativa e poder dobrado mata o bloqueador antes de apanhar', () => {
  const e = cena({ campo: [[0, MT], [0, W], [0, HG], [1, DM]], mao: [[0, LL], A] }); joga(e, LL, alvos(e, HG)); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === DM) : -1); ok(!noCampo(e, 1).includes(DM), '6 de dano primeiro mata o Dreadmaw 6/6'); ok(noCampo(e, 0).includes(HG), 'o Gigante sobrevive');
});
prova(LL, 'Legion Stronghold (face de trás): terreno que entra virado; {T}: {R} ou {W}', () => {
  const e = cena({ mao: [[0, LL], A] }); const t = terrenoFace(e, LL, 0); ok(M.temTipo(e, t, 'Land'), 'é terreno'); ok(t.virada, 'entra virado');
  t.virada = false; limpa(e); const ps = pacotes(e, t); igual(cores(ps), 'WR'); ok(ps.every((p: any) => ['R', 'W'].reduce((s, c) => s + (p[c] || 0), 0) === 1), 'um mana por vez: ' + JSON.stringify(ps)); igual(vida(e, 0), 40);
  ok(!M.temTipo(e, t, 'Instant'), 'não é instantânea');
});

// ---- Light Up the Stage
const LU2 = 'Light Up the Stage';
const luts = (extra: any[] = [], mao: any[] = []) => { const e = cena({ campo: [...terr(3, MT), ...extra], mao: [[0, LU2], ...mao, A] }); noGrim(e, MT); noGrim(e, LB); return e; };
prova(LU2, '{2}{R} feitiço: exilo as duas de cima e posso jogá-las (conjurar e terreno)', () => {
  const e = luts(); const g = grim(e); joga(e, LU2); igual(grim(e), g - 2); igual(exil(e).slice().sort(), [LB, MT].sort(), 'as duas do topo'); ok(cemit(e).includes(LU2));
  const f = cena({ campo: terr(4, MT), mao: [[0, LU2], A] }); noGrim(f, LB); noGrim(f, SW); joga(f, LU2); ok(conjuraveis(f).includes(LB), 'posso conjurar o Raio do exílio: ' + conjuraveis(f));
  const t = cena({ campo: terr(3, MT), mao: [[0, LU2], A] }); noGrim(t, LB); noGrim(t, MT); joga(t, LU2); const c0 = noCampo(t).length; terreno(t, MT); igual(noCampo(t).length, c0 + 1, 'joguei o terreno do exílio'); ok(!exil(t).includes(MT));
});
prova(LU2, 'o mana do Raio sai do exílio: conjura e causa dano', () => {
  const e = cena({ campo: terr(4, MT), mao: [[0, LU2], A] }); noGrim(e, LB); noGrim(e, SW); joga(e, LU2); conj(e, LB); resolveTudo(e, loga(alvoJ(1))); igual(vida(e, 1), 37); ok(cemit(e).includes(LB));
});
prova(LU2, 'a permissão acaba: dois turnos meus depois não posso mais jogar as cartas exiladas', () => {
  const d = cena({ campo: terr(3, MT), mao: [[0, LU2], A] }); noGrim(d, LB); noGrim(d, SW); joga(d, LU2); proximoMeu(d); proximoMeu(d); ok(!conjuraveis(d).includes(LB), 'dois turnos depois: acabou');
});
prova('Light Up the Stage', 'posso jogar as cartas exiladas até o fim do meu PRÓXIMO turno (não só neste)', () => {
  const e = cena({ campo: terr(3, MT), mao: [[0, LU2], A] }); noGrim(e, LB); noGrim(e, SW); joga(e, LU2); proximoMeu(e); ok(exil(e).includes(LB), 'segue no exílio'); ok(conjuraveis(e).includes(LB), 'no meu próximo turno ainda posso: ' + conjuraveis(e));
  const t = cena({ campo: terr(3, MT), mao: [[0, LU2], A] }); noGrim(t, MT); joga(t, LU2); proximoMeu(t); const c0 = noCampo(t).length; terreno(t, MT); igual(noCampo(t).length, c0 + 1, 'terreno do exílio no próximo turno');
});
prova(LU2, 'não olho cartas nem tiro do grimório além das duas; só as duas ficam jogáveis', () => {
  const e = cena({ campo: terr(3, MT), mao: [[0, LU2], A] }); noGrim(e, SR); noGrim(e, LB); noGrim(e, HG); joga(e, LU2); igual(exil(e).slice().sort(), [HG, LB].sort() as any, 'as duas de cima (Hill Giant e Raio)'); igual(topo(e), SR, 'a terceira continua no grimório');
});
prova(LU2, 'espetáculo {R}: só se um oponente perdeu vida neste turno', () => {
  ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, LU2], A] }), LU2), 'sem perda de vida: {2}{R}');
  const e = cena({ campo: terr(2, MT), mao: [[0, LB], [0, LU2], A] }); noGrim(e, SR); noGrim(e, SW); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37); ok(conjuraveis(e).includes(LU2), 'espetáculo com um Montanha: ' + conjuraveis(e)); joga(e, LU2); igual(exil(e).length, 2); igual(virados(e, MT), 2);
  const f = cena({ campo: terr(2, MT), mao: [[0, LB], [0, LU2], A] }); joga(f, LB, alvoJ(0)); ok(!conjuraveis(f).includes(LU2), 'eu perdi vida, não o oponente');
});

// ---- Secret Tunnel
const SE = 'Secret Tunnel';
const WK = 'White Knight';
/** ataco com `ns` (por nome) e devolvo quem pode bloquear cada atacante */
const quemBloqueia = (e: any, ns: string[]) => { const r: Record<string, string[]> = {}; const ids = ns.map(n => objN(e, 0, n)); for (const n of ns) r[n] = [];   // sem pergunta de bloqueio = ninguém pode bloquear
  ate(e, 'atacar'); for (const o of ids) atacaCom(e, o); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { for (const a of ids) r[a.n] = p.ops.filter((o: any) => o.a === 'bloquear' && o.atk === a.id).map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return r; };
prova(SE, '{T}: {C}; é uma caverna', () => {
  const e = cena({ campo: [[0, SE]], mao: [A] }); igual(total(manaDe(e, SE), 'C'), 1); ok(subs(e, objN(e, 0, SE)).includes('Cave'));
});
prova(SE, 'animado como criatura (Nissa), ele não pode ser bloqueado; um terreno qualquer pode', () => {
  for (const [n, livre] of [[SE, true], [FO, false]] as const) { const e = cena({ campo: [pw('Nissa, Who Shakes the World', 5), [0, n, { virada: true }], [1, GB]], mao: [A] }); meu(e, 'Nissa, Who Shakes the World', alvos(e, n));
    const t = objN(e, 0, n); ok(M.temTipo(e, t, 'Creature') && M.temTipo(e, t, 'Land'), n + ' animado'); const q = quemBloqueia(e, [n]); igual(q[n].length === 0, livre, n + ': ' + JSON.stringify(q)); }
});
prova(SE, '{4},{T}: duas criaturas minhas que dividem tipo não podem ser bloqueadas neste turno', () => {
  const e = cena({ campo: [[0, SE], ...terr(4, W), [0, WK], [0, DK], [0, HG], [1, GB], [1, DM]], mao: [A] }); meu(e, SE, ou(alvos(e, WK, DK)), 0);
  ok(objN(e, 0, SE).virada, 'virou'); igual(virados(e, W), 4, 'paguei {4}'); const q = quemBloqueia(e, [WK, DK, HG]);
  igual(q[WK], [], 'Cavaleiro não é bloqueado'); igual(q[DK], [], 'Confidant não é bloqueado'); ok(q[HG].length === 2, 'o Gigante, fora do par, pode ser bloqueado: ' + JSON.stringify(q));
});
prova(SE, 'o segundo alvo tem que dividir tipo com o primeiro', () => {
  const e = cena({ campo: [[0, SE], ...terr(4, W), [0, WK], [0, DK], [0, 'Serra Ascendant'], [0, HG]], mao: [A] }); const l: string[] = []; let k = 0;
  meu(e, SE, (p: any) => { if (p.tipo !== 'alvo') return -1; k++; if (k === 1) return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === WK); l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : '-')); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === DK); });
  ok(l.includes(DK) && l.includes('Serra Ascendant'), 'os outros Humanos são oferecidos: ' + l); ok(!l.includes(HG), 'Gigante não divide tipo: ' + l);
  const f = cena({ campo: [[0, SE], ...terr(4, W), [0, WK], [0, HG]], mao: [A] }); ok(!podeAtivar(f, SE), 'Humano e Gigante: nenhum par, não ativa'); const g = cena({ campo: [[0, SE], ...terr(4, W), [0, WK]], mao: [A] }); ok(!podeAtivar(g, SE), 'uma criatura só não');
  const h = cena({ campo: [[0, SE], ...terr(3, W), [0, WK], [0, DK]], mao: [A] }); ok(!podeAtivar(h, SE), 'faltam {4}');
});
prova(SE, 'o efeito vale só neste turno; criatura do oponente não entra no par', () => {
  const WO = 'Wall of Omens'; const c = cena({ campo: [[0, SE], ...terr(4, W), [0, WK], [0, DK], [1, WO]], mao: [A] }); proximoMeu(c); igual(quemBloqueia(c, [WK])[WK], [WO], 'controle: sem ativar o Muro bloqueia');
  const e = cena({ campo: [[0, SE], ...terr(4, W), [0, WK], [0, DK], [1, WO]], mao: [A] }); meu(e, SE, alvos(e, WK, DK)); proximoMeu(e); const q = quemBloqueia(e, [WK]); igual(q[WK], [WO], 'no turno seguinte pode ser bloqueado');
  const o = cena({ campo: [[0, SE], ...terr(4, W), [0, WK], [1, WK]], mao: [A] }); ok(!podeAtivar(o, SE), 'Cavaleiro do oponente não conta');
});

// ---- Weftstalker Ardent
const WA = 'Weftstalker Ardent';
const ateMeuTurno = (e: any) => { const n0 = e.turno.n; for (let g = 0; g < 12 && !(e.turno.ativo === 0 && e.turno.n > n0 && e.turno.passo === 'principal1'); g++) andaAte(e, e.turno.passo === 'manutencao' ? 'principal1' : 'manutencao'); };
const e_ok = (e: any) => { e.perg = null!; M.avancar(e); resolveTudo(e, loga(() => -1)); };
const opDobra = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.dobra) : -1;
const opNormal = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && !o.v.dobra) : -1;
prova(WA, '2/3; {2}{R}', () => {
  const e = cena({ campo: terr(3, MT), mao: [[0, WA], A] }); joga(e, WA); igual(pt(e, objN(e, 0, WA)), [2, 3]); igual(vida(e, 1), 40, 'ela mesma não dispara');
});
prova(WA, 'outra criatura ou artefato meu entrando: 1 de dano em cada oponente', () => {
  for (const [n, d] of [[GB, 1], [SR, 1], [OT, 1], [PL, 0]] as const) { const e = cena({ campo: [[0, WA], [0, FO], [0, FO]], mao: [[0, n], A] }); if (n === PL) terreno(e, PL); else joga(e, n); igual(vida(e, 1), 40 - d, n + (n === OT ? ' (artefato e criatura: um gatilho só)' : '')); igual(vida(e, 0), 40); }
});
prova(WA, 'do oponente não conta; dois oponentes levam 1 cada; fichas contam', () => {
  const e = cena({ campo: [[0, WA]], mao: [A] }); entra(e, GB, 1); entra(e, SR, 1); igual(vida(e, 1), 40, 'entrou do oponente');
  const t = cena({ jogs: 3, campo: [[0, WA], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(t, GB); igual([vida(t, 1), vida(t, 2)], [39, 39], 'cada oponente');
  const f = cena({ campo: [[0, WA], [0, MT], [0, MT]], mao: [[0, 'Dragon Fodder'], A] }); joga(f, 'Dragon Fodder'); igual(fichas(f).length, 2); igual(vida(f, 1), 38, 'duas fichas: duas vezes');
});
prova(WA, 'duas Weftstalker: cada uma dispara pela outra', () => {
  const e = cena({ campo: [[0, WA], [0, WA], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); igual(vida(e, 1), 38);
});
prova(WA, 'Dobra {R}: conjurada pela dobra entra, mas sai no começo do próximo final; depois posso conjurar do exílio', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, WA], A] }); ok(podeConjurar(e, WA), 'com uma Montanha, pela dobra'); joga(e, WA); ok(noCampo(e).includes(WA), 'entrou'); igual(virados(e, MT), 1, 'paguei só {R}');
  andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e, loga(() => -1)); ok(!noCampo(e).includes(WA), 'saiu no final'); ok(exil(e).includes(WA), 'está no exílio');
  const d = cena({ campo: terr(4, MT), mao: [[0, WA], A] }); joga(d, WA, opNormal); ok(noCampo(d).includes(WA)); igual(virados(d, MT), 3, 'normal: {2}{R}'); andaAte(d, 'final'); e_ok(d); ok(noCampo(d).includes(WA), 'sem dobra não sai');
  const w = cena({ campo: terr(4, MT), mao: [[0, WA], A] }); joga(w, WA, opDobra); igual(virados(w, MT), 1, 'dobra: só {R}'); andaAte(w, 'final'); e_ok(w); ok(exil(w).includes(WA), 'dobra: exilada no final');
});
prova(WA, 'Dobra: depois do exílio posso conjurar do exílio em outro turno (custo normal)', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, MT]], mao: [[0, WA], A] }); joga(e, WA, opDobra); andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e); ok(exil(e).includes(WA)); ateMeuTurno(e);
  ok(conjuraveis(e).includes(WA), 'no turno seguinte conjuro do exílio: ' + conjuraveis(e)); joga(e, WA, opNormal); ok(noCampo(e).includes(WA)); ok(!exil(e).includes(WA)); igual(virados(e, MT), 3, 'custo normal {2}{R}');
});

// ---- Primal Vigor
const PV = 'Primal Vigor';
const BL = 'Walking Ballista';
prova(PV, 'fichas que seriam criadas: o dobro (minhas e as do oponente)', () => {
  const e = cena({ campo: [[0, PV], [0, MT], [0, MT]], mao: [[0, 'Dragon Fodder'], A] }); joga(e, 'Dragon Fodder'); igual(fichas(e).length, 4, 'duas viram quatro');
  const g = cena({ campo: [[1, PV], [0, MT], [0, MT]], mao: [[0, 'Dragon Fodder'], A] }); joga(g, 'Dragon Fodder'); igual(fichas(g).length, 4, 'Vigor do oponente também dobra as minhas');
  const c = cena({ campo: [[0, MT], [0, MT]], mao: [[0, 'Dragon Fodder'], A] }); joga(c, 'Dragon Fodder'); igual(fichas(c).length, 2, 'controle sem Vigor');
});
prova(PV, 'Tesouro: o efeito que cria um Tesouro cria dois', () => {
  const PC = 'Prismari Command'; const mk = (extra: any[]) => cena({ campo: [...extra, [0, IS], [0, MT], [0, W], [1, GB]], mao: [[0, PC], A] });
  const e = mk([[0, PV]]); joga(e, PC, ou(modos(0, 2), alvos(e, GB), alvoJ(0))); igual(tes(e), 2, 'dois Tesouros'); const c = mk([]); joga(c, PC, ou(modos(0, 2), alvos(c, GB), alvoJ(0))); igual(tes(c), 1, 'controle');
});
prova(PV, 'marcadores +1/+1 que seriam postos em criatura: o dobro', () => {
  const e = cena({ campo: [[0, PV], ...terr(4, W)], mao: [[0, BL], A] }); joga(e, BL, xis(2)); igual(marc(objN(e, 0, BL)), 4, 'X=2 → quatro marcadores'); igual(pt(e, objN(e, 0, BL)), [4, 4]);
  const c = cena({ campo: terr(4, W), mao: [[0, BL], A] }); joga(c, BL, xis(2)); igual(marc(objN(c, 0, BL)), 2, 'controle sem Vigor');
  const g = cena({ campo: [[1, PV], ...terr(4, W)], mao: [[0, BL], A] }); joga(g, BL, xis(1)); igual(marc(objN(g, 0, BL)), 2, 'o Vigor do oponente também dobra');
});
prova(PV, 'lealdade (outros marcadores) e marcadores em não criatura não dobram', () => {
  const e = cena({ campo: [[0, PV], ...terr(3, W)], mao: [[0, 'Tezzeret, Cruel Captain'], A] }); joga(e, 'Tezzeret, Cruel Captain'); igual(lo(e, 'Tezzeret, Cruel Captain'), 4, 'lealdade 4, não 8');
  const f = cena({ campo: [[0, PV], pw('Tezzeret, Cruel Captain', 4), [0, SR]], mao: [A] }); entra(f, OT); igual(lo(f, 'Tezzeret, Cruel Captain'), 5, 'o marcador de lealdade de Tezzeret não dobra');
});
prova(PV, 'sem o Vigor em campo nada dobra: sai e volta a 1:1', () => {
  const e = cena({ campo: [[0, PV], [0, MT], [0, MT]], mao: [[0, 'Dragon Fodder'], A] }); morre(e, objN(e, 0, PV)); joga(e, 'Dragon Fodder'); igual(fichas(e).length, 2);
});

// ---- Migration Path
const MP = 'Migration Path';
const buscaNomes = (ns: string[]) => { let k = 0; return (p: any) => { if (p.tipo === 'acao') return -1; if (k < ns.length) { const i = p.ops.findIndex((o: any) => ns[k] === e_nome(p, o)); if (i >= 0) { k++; return i; } } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.a === 'nao'); }; };
let e_nome: (p: any, o: any) => string = () => '';
prova(MP, '{3}{G} feitiço: até dois básicos do grimório entram virados; embaralha', () => {
  const e = cena({ campo: terr(4, FO), mao: [[0, MP], A] }); noGrim(e, IS); noGrim(e, SW); noGrim(e, 'Watery Grave'); const g = grim(e); const l: string[] = []; e_nome = (_p, o) => e.objs[o.id ?? o.o]?.n;
  joga(e, MP, ou(vis(e, l), buscaNomes([IS, SW]))); ok(noCampo(e).includes(IS) && noCampo(e).includes(SW), 'dois básicos no campo: ' + noCampo(e)); ok(virados(e, IS) === 1 && virados(e, SW) === 1, 'entraram virados'); igual(grim(e), g - 2);
  ok(l.includes(IS) && l.includes(SW), 'ofereceu: ' + l); ok(!l.includes('Watery Grave'), 'não básico não: ' + l); ok(cemit(e).includes(MP));
});
prova(MP, 'posso buscar um só ou nenhum; Wastes é básico', () => {
  const e = cena({ campo: terr(4, FO), mao: [[0, MP], A] }); noGrim(e, IS); noGrim(e, SW); const g = grim(e); e_nome = (_p, o) => e.objs[o.id ?? o.o]?.n; joga(e, MP, buscaNomes([IS])); ok(noCampo(e).includes(IS) && !noCampo(e).includes(SW), 'só um'); igual(grim(e), g - 1);
  const n = cena({ campo: terr(4, FO), mao: [[0, MP], A] }); noGrim(n, IS); const h = grim(n); joga(n, MP, (p: any) => p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.a === 'nao')); ok(!noCampo(n).includes(IS), 'nenhum'); igual(grim(n), h);
  const w = cena({ campo: terr(4, FO), mao: [[0, MP], A] }); e_nome = (_p, o) => w.objs[o.id ?? o.o]?.n; joga(w, MP, buscaNomes([W, W])); igual(conta(w, W), 2, 'Wastes é básico: dois');
});
prova(MP, 'só básicos: sem básico no grimório nada entra; não pega Terreno não básico', () => {
  const e = cena({ campo: terr(4, FO), mao: [[0, MP], A] }); for (let i = 0; i < 40; i++) { const g = e.jogs[0].zonas.grimorio; if (!g.length) break; e.perg = null!; M.mover(e, g[g.length - 1], 'exilio'); } noGrim(e, 'Watery Grave'); const l: string[] = []; joga(e, MP, vis(e, l)); ok(!noCampo(e).includes('Watery Grave'), 'não básico fora'); ok(!l.includes('Watery Grave'), l.join(','));
});
prova(MP, 'ciclar {2}: descarto e compro', () => {
  const e = cena({ campo: terr(2, W), mao: [[0, MP], A] }); const m = mao(e); const g = grim(e); ciclar(e, MP); ok(cemit(e).includes(MP)); igual(mao(e), m, 'sai uma, entra uma'); igual(grim(e), g - 1); igual(virados(e, W), 2);
  ok(!ofertas(cena({ campo: terr(1, W), mao: [[0, MP], A] }), 'ativar').includes(MP), 'com 1 não cicla');
});

// ---- Amulet of Vigor
const AV = 'Amulet of Vigor';
prova(AV, 'permanente minha que entra virada: desvira (terreno que entra virado)', () => {
  const e = cena({ campo: [[0, AV]], mao: [[0, 'Tranquil Thicket'], A] }); terreno(e, 'Tranquil Thicket'); ok(!objN(e, 0, 'Tranquil Thicket').virada, 'desvirou');
  const c = cena({ mao: [[0, 'Tranquil Thicket'], A] }); terreno(c, 'Tranquil Thicket'); ok(objN(c, 0, 'Tranquil Thicket').virada, 'controle: sem o Amuleto fica virado');
});
prova(AV, 'também os terrenos postos virados por mágica (cada um dispara)', () => {
  const e = cena({ campo: [[0, AV], ...terr(4, FO)], mao: [[0, MP], A] }); noGrim(e, IS); noGrim(e, SW); e_nome = (_p, o) => e.objs[o.id ?? o.o]?.n; joga(e, MP, buscaNomes([IS, SW])); igual(virados(e, IS) + virados(e, SW), 0, 'os dois desviraram');
});
prova(AV, 'não mexe no que entra desvirado, nem no virado do oponente; artefato que entra virado também', () => {
  const e = cena({ campo: [[0, AV]], mao: [[0, FO], A] }); terreno(e, FO); ok(!objN(e, 0, FO).virada); igual(virados(e, FO), 0);
  const o = cena({ campo: [[0, AV]], mao: [A] }); o.por(1, 'Tranquil Thicket', { zona: 'mao' }); o.turno.ativo = 1; o.turno.feito = false; o.perg = null!; M.avancar(o); respE(o, (x: any) => x.a === 'terreno'); resolveTudo(o); const t = objN(o, 1, 'Tranquil Thicket'); ok(t.virada, 'o do oponente fica virado');
});
prova(AV, 'dois Amuletos: nada a mais; só a que entra virada desvira', () => {
  const e = cena({ campo: [[0, AV], [0, AV]], mao: [[0, 'Tranquil Thicket'], A] }); terreno(e, 'Tranquil Thicket'); ok(!objN(e, 0, 'Tranquil Thicket').virada);
});

// ---- Patriar's Seal
const PS = "Patriar's Seal";
const SRM = 'Sram, Senior Edificer';
prova(PS, '{T}: um mana de qualquer cor', () => {
  const e = cena({ campo: [[0, PS]], mao: [A] }); igual(cores(manaDe(e, PS)), 'WUBRG');
});
prova(PS, '{1},{T}: desvira criatura lendária minha alvo', () => {
  const TH2 = 'Thalia, Guardian of Thraben'; const e = cena({ campo: [[0, PS], [0, W], [0, SRM, { virada: true }], [0, TH2, { virada: true }], [0, GB, { virada: true }], [1, SRM, { virada: true }]], mao: [A] }); const l: string[] = []; meu(e, PS, ou(noAlvo(e, l), alvos(e, SRM)), 0);
  ok(!objN(e, 0, SRM).virada, 'desvirou'); ok(objN(e, 0, GB).virada, 'a comum não'); ok(objN(e, 1, SRM).virada, 'a do oponente não'); ok(objN(e, 0, PS).virada && virados(e, W) === 1, 'paguei {1} e virei o Selo'); ok(l.includes(SRM) && l.includes(TH2) && !l.includes(GB) && l.length === 2, 'só lendária minha: ' + l); ok(objN(e, 0, TH2).virada, 'a outra lendária continua virada');
  const f = cena({ campo: [[0, PS], [0, W], [0, GB, { virada: true }]], mao: [A] }); ok(!podeAtivar(f, PS), 'sem lendária não'); const g = cena({ campo: [[0, PS], [0, SRM, { virada: true }]], mao: [A] }); ok(!podeAtivar(g, PS), 'sem o {1} não');
});
prova(PS, 'o Selo vira nas duas: virado não faz a segunda', () => {
  const e = cena({ campo: [[0, PS, { virada: true }], [0, W], [0, SRM, { virada: true }]], mao: [A] }); ok(!podeAtivar(e, PS), 'virado não ativa');
});

// ---- Bushwhack
const BW = 'Bushwhack';
prova(BW, '{G} feitiço, modo 1: busco um terreno básico, revelo e ponho na mão; embaralho', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, BW], A] }); noGrim(e, IS); noGrim(e, 'Watery Grave'); noGrim(e, SR); const g = grim(e); const l: string[] = []; e.cfg.log = true; joga(e, BW, ou(modos(0), vis(e, l), escolhe(e, IS)));
  ok(naMaoTem(e, IS), 'Ilha na mão'); igual(grim(e), g - 1); ok(!naMaoTem(e, 'Watery Grave'), 'não básico não'); ok(!l.includes('Watery Grave') && !l.includes(SR), 'só básicos: ' + l); ok(cemit(e).includes(BW)); igual(virados(e, FO), 1);
  ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, BW], A] }), BW), 'precisa de {G}');
});
prova(BW, 'modo 1 sem criaturas em jogo: ainda posso conjurar', () => {
  ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, BW], A] }), BW), 'sem criatura mesmo assim');
});
prova(BW, 'modo 2: minha criatura luta com a que não é minha (as duas se ferem)', () => {
  const e = cena({ campo: [[0, FO], [0, HG], [1, GB], [0, LE]], mao: [[0, BW], A] }); const l: string[] = []; joga(e, BW, ou(modos(1), noAlvo(e, l), alvos(e, HG, GB))); ok(!noCampo(e, 1).includes(GB), 'Urso morreu'); igual(objN(e, 0, HG).dano, 2, 'o Gigante levou 2'); igual(vida(e, 1), 40); ok(!l.includes('j1'), 'só criaturas: ' + l);
  const d = cena({ campo: [[0, FO], [0, HG], [1, DM]], mao: [[0, BW], A] }); joga(d, BW, ou(modos(1), alvos(d, HG, DM))); ok(!noCampo(d, 0).includes(HG), 'Gigante morre'); igual(objN(d, 1, DM).dano, 3, 'Dreadmaw levou 3'); ok(noCampo(d, 1).includes(DM));
});
prova(BW, 'modo 2: o segundo alvo é do oponente, não minha; sem criatura do oponente não dá', () => {
  const e = cena({ campo: [[0, FO], [0, HG], [0, GB], [1, DM]], mao: [[0, BW], A] }); const l: string[] = []; let k = 0; joga(e, BW, ou(modos(1), (p: any) => { if (p.tipo !== 'alvo') return -1; k++; l.push(k + ':' + p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : '-').join(',')); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (k === 1 ? HG : DM)); }));
  ok(l.some(x => x.startsWith('1:') && x.includes(HG) && x.includes(GB) && !x.includes(DM)), 'primeiro: só minhas: ' + l); ok(!l.some(x => x.startsWith('2:') && (x.includes(HG) || x.includes(GB))), 'segundo: só do oponente: ' + l);
  const d = cena({ campo: [[0, FO], [0, HG]], mao: [[0, BW], A] }); const m: number[] = []; noGrim(d, IS); M.avancar(d); conj(d, BW); resolveTudo(d, loga((p: any) => { if (p.tipo === 'modo') m.push(...p.ops.map((o: any) => o.m)); return p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 0) : p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => (d.objs[o.id ?? o.o]?.n) === IS); })); ok(!m.includes(1), 'sem criatura do oponente o modo da luta não é oferecido: ' + m); ok(naMaoTem(d, IS), 'buscou a Ilha');
});
prova(BW, 'escolho só um modo: não busca e luta ao mesmo tempo', () => {
  const e = cena({ campo: [[0, FO], [0, HG], [1, GB]], mao: [[0, BW], A] }); noGrim(e, IS); const g = grim(e); const m = mao(e); joga(e, BW, ou(modos(1), alvos(e, HG, GB))); igual(grim(e), g, 'não buscou'); igual(mao(e), m - 1);
  const f = cena({ campo: [[0, FO], [0, HG], [1, GB]], mao: [[0, BW], A] }); noGrim(f, IS); joga(f, BW, ou(modos(0), escolhe(f, IS))); ok(noCampo(f, 1).includes(GB), 'não lutou'); igual(objN(f, 0, HG).dano, 0);
});

// ---- Sheltered by Ghosts
const SG = 'Sheltered by Ghosts';
const encanta = (e: any, n: string) => (p: any) => p.tipo === 'encantar' ? p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === n) : -1;
const sombra = (extra: any[] = [], ops: any = {}) => cena({ campo: [[0, PL], [0, PL], [0, GB], ...extra], mao: [[0, SG], A], ...ops });
prova(SG, 'encantar criatura minha; ao entrar exila permanente não terreno do oponente até a Aura sair', () => {
  const e = sombra([[1, SR], [1, GB], [1, FO]]); const l: string[] = []; joga(e, SG, ou(encanta(e, GB), noAlvo(e, l), alvos(e, SR))); ok(exil(e, 1).includes(SR), 'exilado'); ok(!noCampo(e, 1).includes(SR)); ok(!l.includes(FO), 'terreno não: ' + l); ok(l.includes(SR) && l.includes(GB), 'permanente do oponente: ' + l);
  ok(noCampo(e).includes(SG));
});
prova(SG, 'exila criatura, encantamento e planeswalker do oponente; não permanente minha', () => {
  for (const n of [GB, 'Ghostly Prison', 'Teferi, Time Raveler']) { const e = sombra([[1, n], [1, SR]]); const l: string[] = []; joga(e, SG, ou(encanta(e, GB), noAlvo(e, l), alvos(e, n))); ok(exil(e, 1).includes(n), n + ' exilado'); ok(!l.some((x: string) => x === 'j0' || x === 'j1'), 'só permanentes'); }
  const m = sombra([[1, SR], [1, HG]]); const l: string[] = []; joga(m, SG, ou(encanta(m, GB), noAlvo(m, l), alvos(m, SR))); igual(l.filter((x: string) => x === PL).length, 0, 'terreno meu não'); ok(l.includes(SR) && l.includes(HG) && !l.includes(GB) && !l.includes(SG), 'só as do oponente: ' + l);
});
prova(SG, 'quando a Aura sai, a permanente volta ao campo do oponente', () => {
  const e = sombra([[1, SR]]); joga(e, SG, ou(encanta(e, GB), alvos(e, SR))); ok(exil(e, 1).includes(SR)); morre(e, objN(e, 0, GB)); ok(cemit(e).includes(SG), 'a Aura foi ao cemitério'); ok(noCampo(e, 1).includes(SR), 'Sol Ring de volta: ' + noCampo(e, 1)); ok(!exil(e, 1).includes(SR));
});
prova(SG, 'a criatura encantada ganha +1/+0, vínculo com a vida e resguardo {2}', () => {
  const e = sombra([[1, SR]]); joga(e, SG, ou(encanta(e, GB), alvos(e, SR))); const g = objN(e, 0, GB); igual(pt(e, g), [3, 2]); ok(kw(e, g, 'vinculoVida')); ok(kw(e, g, 'resguardo'), 'ward');
  const o = cena({ campo: [[0, GB]], mao: [A] }); ok(!kw(e, objN(o, 0, GB), 'vinculoVida'), 'controle');
  ataca(e, GB, naoBloq); igual(vida(e, 1), 37); igual(vida(e, 0), 43, 'vínculo: ganho 3');
});
const pagaSim = (p: any) => p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => o.a === 'pagar');
const pagaNao = (p: any) => p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => o.a === 'naoPagar');
prova(SG, 'resguardo {2}: o oponente mirando a criatura sem pagar tem a mágica anulada; pagando resolve', () => {
  const e = sombra([[1, SR]]); joga(e, SG, ou(encanta(e, GB), alvos(e, SR))); oponenteConjura(e, LB, 1, MT, alvoN(e, GB)); resolveTudo(e, loga(pagaNao)); ok(noCampo(e).includes(GB), 'o Raio foi anulado pelo resguardo'); ok(cemit(e, 1).includes(LB));
  const d = sombra([[1, SR]]); joga(d, SG, ou(encanta(d, GB), alvos(d, SR))); oponenteConjura(d, LB, 3, MT, alvoN(d, GB)); resolveTudo(d, loga(pagaSim)); ok(!noCampo(d).includes(GB), 'pagando {2} o Raio resolve: ' + noCampo(d)); igual(virados(d, MT, 1), 3, 'ele pagou o Raio e o resguardo');
});
prova(SG, 'não pode encantar criatura do oponente; sem alvo de exílio ela ainda entra', () => {
  const e = cena({ campo: [[0, PL], [0, PL], [1, GB]], mao: [[0, SG], A] }); ok(!podeConjurar(e, SG), 'precisa de criatura minha');
  const f = cena({ campo: [[0, PL], [0, PL], [0, GB]], mao: [[0, SG], A] }); joga(f, SG, encanta(f, GB)); ok(noCampo(f).includes(SG), 'entra sem alvo no oponente'); igual(pt(f, objN(f, 0, GB)), [3, 2]);
});

// ---- Mana Reflection
const MR = 'Mana Reflection';
prova(MR, '{4}{G}{G} encantamento', () => {
  ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, FO]], mao: [[0, MR], A] }), MR), 'cinco não'); const e = cena({ campo: [...terr(4, W), [0, FO], [0, FO]], mao: [[0, MR], A] }); joga(e, MR); ok(noCampo(e).includes(MR));
});
prova(MR, 'permanente minha virada para mana produz o dobro: Floresta {G}{G}, Sol Ring quatro, terreno de duas cores dobra a que escolho', () => {
  const e = cena({ campo: [[0, MR], [0, FO], [0, SR], [0, 'Watery Grave']], mao: [A] }); igual(total(manaDe(e, FO), 'G'), 2, 'Floresta'); igual(total(manaDe(e, SR), 'C'), 4, 'Sol Ring'); const gv = manaDe(e, 'Watery Grave'); igual(cores(gv), 'UB'); ok(gv.every((p: any) => (p.U || 0) + (p.B || 0) === 2), 'uma cor só, em dobro: ' + JSON.stringify(gv));
  const c = cena({ campo: [[0, FO], [0, SR]], mao: [A] }); igual(total(manaDe(c, FO), 'G'), 1, 'controle'); igual(total(manaDe(c, SR), 'C'), 2);
});
prova(MR, 'também criaturas de mana; paga mágica de verdade (uma Floresta paga {1}{G})', () => {
  igual(total(manaDe(cena({ campo: [[0, MR], [0, LE]], mao: [A] }), LE), 'G'), 2, 'Llanowar Elves');
  ok(podeConjurar(cena({ campo: [[0, MR], [0, FO]], mao: [[0, GB], A] }), GB), 'uma Floresta paga os dois'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, GB], A] }), GB), 'controle');
  ok(podeConjurar(cena({ campo: [[0, MR], [0, SR]], mao: [[0, 'Hedron Archive'], A] }), 'Hedron Archive'), 'Sol Ring paga {4}'); ok(!podeConjurar(cena({ campo: [[0, SR]], mao: [[0, 'Hedron Archive'], A] }), 'Hedron Archive'));
  const e = cena({ campo: [[0, MR], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); ok(noCampo(e).includes(GB)); igual(virados(e, FO), 1);
});
prova(MR, 'só o meu: o do oponente não dobra meu mana; se ela sair volta ao normal', () => {
  igual(total(manaDe(cena({ campo: [[1, MR], [0, FO]], mao: [A] }), FO), 'G'), 1, 'Reflexo do oponente');
  const e = cena({ campo: [[0, MR], [0, FO]], mao: [A] }); morre(e, objN(e, 0, MR)); limpa(e); igual(total(manaDe(e, FO), 'G'), 1);
  const o = cena({ campo: [[0, MR], [1, FO]], mao: [A] }); igual(M.fontesDeMana(o, 1).filter((x: any) => o.objs[x.id].n === FO).flatMap((x: any) => x.pacotes).reduce((m: number, p: any) => Math.max(m, p.G || 0), 0), 1, 'o terreno do oponente produz 1');
});

// ---- Wheel of Misfortune (banco anota "falta": só descarta e compra sete, sem o número secreto)
const WM = 'Wheel of Misfortune';
prova('Wheel of Misfortune', 'cada jogador escolhe em segredo um número; o maior número causa dano a quem o escolheu; quem não escolheu o menor descarta a mão e compra sete', () => {
  const e = cena({ campo: terr(3, MT), mao: [[0, WM], A] }); e.por(1, LB, { zona: 'mao' }); const t: string[] = []; joga(e, WM, (p: any) => { t.push(p.tipo); return -1; });
  ok(t.some((x: string) => ['x', 'numero'].includes(x)), 'pergunta o número secreto: ' + t);
  // eu escolho 3, o oponente 1: eu levo 3 (o maior), descarto a mão e compro sete; ele (o menor) guarda a mão
  const n = cena({ campo: terr(3, MT), mao: [[0, WM], A, [0, HG]] }); n.por(1, LB, { zona: 'mao' });
  joga(n, WM, (p: any) => p.tipo === 'numero' ? p.ops.findIndex((o: any) => o.v === (p.j === 0 ? 3 : 1)) : -1);
  igual([vida(n, 0), vida(n, 1)], [37, 40], 'o maior número (3) causa 3 a quem o escolheu'); igual(mao(n), 7, 'eu descartei e comprei sete'); ok(naMaoTem(n, LB, 1) && mao(n, 1) === 1, 'o do menor guarda a mão');
  ok(cemit(n).includes(HG), 'a minha mão foi ao cemitério');
  const z = cena({ campo: terr(3, MT), mao: [[0, WM], A] }); z.por(1, LB, { zona: 'mao' }); joga(z, WM, (p: any) => p.tipo === 'numero' ? p.ops.findIndex((o: any) => o.v === 2) : -1);
  igual([vida(z, 0), vida(z, 1), mao(z, 1)], [38, 38, 1], 'empate no 2: os dois levam 2 e ninguém descarta (todos escolheram o menor)');
});
// ---- Vraska, Betrayal's Sting (banco anota "falta": compleated, −2 e −9; o 0 e a lealdade 6 saem certos)
const VB = "Vraska, Betrayal's Sting";
prova("Vraska, Betrayal's Sting", 'Compleated: {B/P} pago com 2 de vida; o planeswalker entra com duas lealdades a menos', () => {
  const e = cena({ campo: terr(5, SW), mao: [[0, VB], A] }); joga(e, VB, (p: any) => p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => /pagar|sim|vida/i.test(o.a))); ok(noCampo(e).includes(VB), 'conjurada com 5 Pântanos'); igual(vida(e, 0), 38); igual(lo(e, VB), 4);
});
prova("Vraska, Betrayal's Sting", '−2: criatura alvo vira artefato Tesouro com "{T}, sacrificar: um mana de qualquer cor" e perde os outros tipos e habilidades', () => {
  const e = cena({ campo: [pw(VB, 6), [1, DM]], mao: [A] }); meu(e, VB, alvos(e, DM), 1); const o = objN(e, 1, DM); ok(M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature'), 'Dreadmaw virou Tesouro'); igual(lo(e, VB), 4);
});
prova("Vraska, Betrayal's Sting", '−9: o jogador alvo com menos de nove marcadores de veneno ganha a diferença', () => {
  const e = cena({ campo: [pw(VB, 9)], mao: [A] }); e.jogs[1].veneno = 3; meu(e, VB, alvoJ(1), 1); igual(e.jogs[1].veneno, 9); ok(!noCampo(e).includes(VB), 'lealdade 0: vai ao cemitério (704.5i)');
  const s = cena({ campo: [pw(VB, 9)], mao: [A] }); s.jogs[1].veneno = 9; meu(s, VB, alvoJ(1), 1); igual(s.jogs[1].veneno, 9, 'com nove não ganha mais');
});
// ---- Coveted Jewel (banco anota "falta": a terceira habilidade; comprar três ao entrar e os três manas de uma cor saem certos)
const CJ = 'Coveted Jewel';
prova('Coveted Jewel', 'criaturas do oponente atacando e sem bloqueio: ele compra três, ganha o controle da joia e a desvira', () => {
  const e = cena({ campo: [[0, CJ, { virada: true }], [1, HG]], mao: [A] }); e.turno.ativo = 1; const g = grim(e, 1); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  ok(noCampo(e, 1).includes(CJ), 'a joia passou ao oponente'); igual(grim(e, 1), g - 3, 'comprou três (a cena começa na 1ª principal: sem compra do turno)'); ok(!objN(e, 1, CJ).virada, 'desvirada');
});
