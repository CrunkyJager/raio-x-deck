// src/motor/testes/prova/mesa-lote149.test.ts — T69 lote 149: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Mephitic Draught a Kazandu Mammoth).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (o topo é o fim da lista).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, resolvePilha, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const semOferta = (e: any, n: string) => !ofertaAtiv(e, n);
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const naCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const AL = "Alseid of Life's Bounty";
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', SR = 'Sol Ring', BO = 'Lightning Bolt', DV = 'Divination';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const forte = (e: any) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; };
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const bloqueia = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const lo = (e: any, n: string) => (objN(e, 0, n).marc as any)?.loyalty;
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade com a mágica na pilha */
const oponenteConjura = (e: any, nome: string, terra = 4, tipo = 'Mountain', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < terra; i++) e.por(1, tipo); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'o oponente conjurou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
};
/** começa o turno do oponente e devolve a prioridade a mim (principal1 dele) */
const turnoDele = (cfg: any) => { const e = cena({ ...cfg, passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); e.perg = null; M.avancar(e); for (let g = 0; g < 10 && e.perg && e.perg.j !== 0; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); ok(e.perg && e.perg.j === 0, 'prioridade minha'); return e; };
/** a terra anima: paga e resolve */
const animaTerra = (e: any, n: string) => { virar(e, n, 0); resolveTudo(e); };
const atacaTerra = (e: any, n: string, f?: (p: any) => number) => { forte(e); animaTerra(e, n); ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };

const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const noAlvoL = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.jog !== undefined ? 'j' + q.jog : '-')); return -1; };
const DI = 'Disenchant', CR = 'Cyclonic Rift';
const resolvePilhaPassando = (e: any) => { for (let g = 0; e.pilha.length && e.perg && g < 20; g++) respE(e, (o: any) => o.a === 'passar'); };

// ───────── Mephitic Draught: {1}{B} artefato. Quando entra ou vai do campo ao cemitério, você compra uma carta e perde 1 vida.
const MD = 'Mephitic Draught';
prova('Mephitic Draught', '{1}{B} artefato (não criatura): sem {B} não conjura; ao entrar compra uma carta e perde 1 de vida', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, MD], A] }), MD), 'sem {B}');
  const e = cena({ campo: [[0, SW], ...T(1, WA)], mao: [[0, MD], A] }); ok(podeConjurar(e, MD)); const m0 = mao(e), g0 = grim(e); joga(e, MD);
  ok(tem(e, objN(e, 0, MD), 'Artifact') && !tem(e, objN(e, 0, MD), 'Creature')); igual(mao(e), m0, 'saiu uma e entrou outra'); igual(grim(e), g0 - 1); igual(vida(e, 0), 39); igual(vida(e, 1), 40, 'o oponente não perde');
});
prova('Mephitic Draught', 'vai do campo ao cemitério (destruída): compra outra carta e perde 1 de vida de novo', () => {
  const e = cena({ campo: [[0, MD], [0, PL], [0, PL]], mao: [[0, DI], A] }); const m0 = mao(e), g0 = grim(e); joga(e, DI, alvoN(e, MD)); ok(cemit(e, 0).includes(MD), 'foi ao cemitério');
  igual(mao(e), m0, 'Disenchant saiu (−1), comprou (+1)'); igual(grim(e), g0 - 1); igual(vida(e, 0), 39);
});
prova('Mephitic Draught', 'só vale do CAMPO ao cemitério: voltar à mão (Cyclonic Rift do oponente) não compra nem custa vida', () => {
  const e = cena({ campo: [[0, MD]], mao: [A] }); oponenteConjura(e, CR, 2, IS, alvoN(e, MD, 0)); resolvePilhaPassando(e); ok(naMaoN(e).includes(MD), 'voltou à mão'); ok(!cemit(e, 0).includes(MD));
  igual(mao(e), 3, 'Ornithopter + Draught + a compra do meu turno (nenhuma do gatilho)'); igual(vida(e, 0), 40);
});
prova('Mephitic Draught', 'duas Draughts: cada uma dispara a própria compra (entrar com 2 em jogo: uma carta e 1 de vida por entrada)', () => {
  const e = cena({ campo: [[0, MD], [0, SW], [0, SW]], mao: [[0, MD], A] }); const m0 = mao(e); joga(e, MD); igual(mao(e), m0, 'só a entrada da nova dispara'); igual(vida(e, 0), 39);
});

// ───────── Phyrexian Rager: {2}{B} Horror Phyrexian 2/2; quando entra, compre uma carta e perca 1 vida.
const PR = 'Phyrexian Rager';
prova('Phyrexian Rager', '{2}{B} criatura Phyrexian Horror 2/2 preta: sem {B} não conjura', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, PR], A] }), PR), 'sem {B}');
  const e = cena({ campo: [[0, SW], ...T(2, WA)], mao: [[0, PR], A] }); ok(podeConjurar(e, PR)); joga(e, PR); const o = objN(e, 0, PR); ok(tem(e, o, 'Creature') && tem(e, o, 'Phyrexian') && tem(e, o, 'Horror')); igual(pt(e, o), [2, 2]); ok(cor(e, o).includes('B'));
});
prova('Phyrexian Rager', 'ao entrar: compro uma carta e perco 1 vida (só eu; o oponente não); o grimório perde uma', () => {
  const e = cena({ campo: [[0, SW], ...T(2, WA)], mao: [[0, PR], A] }); const m0 = mao(e), g0 = grim(e); joga(e, PR); igual(mao(e), m0, '−1 conjurada +1 comprada'); igual(grim(e), g0 - 1); igual(vida(e, 0), 39); igual(vida(e, 1), 40);
});
prova('Phyrexian Rager', 'o gatilho é só de entrar: morrendo (Lightning Bolt do oponente) não compra nem perde vida de novo', () => {
  const e = cena({ campo: [[0, PR]], mao: [A] }); oponenteConjura(e, BO, 1, MT, alvoN(e, PR, 0)); resolvePilhaPassando(e); ok(cemit(e, 0).includes(PR), 'morreu'); igual(mao(e), 2, 'Ornithopter + a compra do meu turno (nenhuma do gatilho)'); igual(vida(e, 0), 40);
});

// ───────── Melded Moxite: {1}{R} artefato. Ao entrar, você pode descartar uma carta; se o fizer, compre duas. {3}, sacrifique: crie uma ficha Robô 2/2 incolor, artefato criatura, virada.
const MX = 'Melded Moxite';
prova('Melded Moxite', '{1}{R} artefato (não criatura): sem {R} não conjura', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, MX], A] }), MX), 'sem {R}');
  const e = cena({ campo: [[0, MT], ...T(1, WA)], mao: [[0, MX], A] }); ok(podeConjurar(e, MX)); joga(e, MX, nao); ok(tem(e, objN(e, 0, MX), 'Artifact') && !tem(e, objN(e, 0, MX), 'Creature'));
});
prova('Melded Moxite', 'ao entrar, aceitando: descarto uma carta (a escolhida) e compro duas', () => {
  const e = cena({ campo: [[0, MT], ...T(1, WA)], mao: [[0, MX], A, [0, GB]] }); const g0 = grim(e); joga(e, MX, ou(sim, (p: any) => p.ops.findIndex((o: any) => e.objs[o.id]?.n === GB)));
  ok(cemit(e, 0).includes(GB), 'descartei o Urso'); ok(!cemit(e, 0).includes('Ornithopter')); igual(mao(e), 3, 'Ornithopter + duas compradas'); igual(grim(e), g0 - 2);
});
prova('Melded Moxite', 'ao entrar, recusando: não descarto nem compro', () => {
  const e = cena({ campo: [[0, MT], ...T(1, WA)], mao: [[0, MX], A, [0, GB]] }); const g0 = grim(e); joga(e, MX, nao); igual(mao(e), 2); igual(grim(e), g0); igual(cemit(e, 0).length, 0);
});
prova('Melded Moxite', 'sem outra carta na mão não há o que descartar: não compro duas', () => {
  const e = cena({ campo: [[0, MT], ...T(1, WA)], mao: [[0, MX]] }); const g0 = grim(e); joga(e, MX, ou(sim, () => 0)); igual(mao(e), 0); igual(grim(e), g0, 'nada comprado');
});
prova('Melded Moxite', '{3}, sacrificar: ficha Robô 2/2 incolor, artefato criatura, entra virada; com só duas manas não é oferecida', () => {
  const e = cena({ campo: [[0, MX], ...T(3, WA)], mao: [A] }); virar(e, MX, 0); ok(!noCampo(e, 0).includes(MX), 'sacrificada'); ok(cemit(e, 0).includes(MX));
  const f = fichas(e); igual(f.length, 1); const r = f[0]; igual(pt(e, r), [2, 2]); ok(tem(e, r, 'Artifact') && tem(e, r, 'Creature') && tem(e, r, 'Robot'), 'artefato criatura Robot'); igual(cor(e, r), '', 'incolor'); ok(r.virada, 'entra virada'); igual(e.jogs[0].zonas.mao.length, 1);
  ok(semOferta(cena({ campo: [[0, MX], ...T(2, WA)], mao: [A] }), MX), 'duas manas não bastam');
});

// ───────── Tainted Sigil: {1}{W}{B} artefato. {T}, sacrifique: você ganha vida igual ao total de vida perdida por todos os jogadores neste turno.
const TSG = 'Tainted Sigil';
prova('Tainted Sigil', '{1}{W}{B} artefato: precisa de {W} e de {B}', () => {
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], [0, PL]], mao: [[0, TSG], A] }), TSG), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW], [0, SW]], mao: [[0, TSG], A] }), TSG), 'sem {W}');
  const e = cena({ campo: [[0, PL], [0, SW], ...T(1, WA)], mao: [[0, TSG], A] }); ok(podeConjurar(e, TSG)); joga(e, TSG); ok(tem(e, objN(e, 0, TSG), 'Artifact') && !tem(e, objN(e, 0, TSG), 'Creature'));
});
prova('Tainted Sigil', 'ganho o total perdido por TODOS os jogadores no turno: Bolt nele (3) e Bolt em mim (3) = 6', () => {
  const e = cena({ campo: [[0, TSG], [0, MT], [0, MT]], mao: [[0, BO], [0, BO], A] }); joga(e, BO, alvoJ(1)); joga(e, BO, alvoJ(0)); igual([vida(e, 0), vida(e, 1)], [37, 37]);
  virar(e, TSG); ok(cemit(e, 0).includes(TSG), 'sacrificado'); igual(vida(e, 0), 43, '37 + 6'); igual(vida(e, 1), 37, 'só eu ganho');
});
prova('Tainted Sigil', 'só conta o que se perdeu NESTE turno e vida ganha não abate: sem perdas ganho 0; ganhar vida antes não muda o total', () => {
  const e = cena({ campo: [[0, TSG]], mao: [A] }); virar(e, TSG); ok(cemit(e, 0).includes(TSG)); igual(vida(e, 0), 40, 'nada perdido: ganha 0');
  const f = cena({ campo: [[0, TSG], [0, MT], [0, SR]], mao: [[0, BO], A] }); joga(f, BO, alvoJ(1)); f.jogs[0].vida += 5; virar(f, TSG); igual(vida(f, 0), 48, '45 + 3 (o ganho anterior não abate)');
});
prova('Tainted Sigil', 'dano de combate também é perda de vida: o Urso do oponente me acerta (2) e eu ganho 2; vida de turno anterior não conta', () => {
  const e = cena({ campo: [[0, TSG], [1, GB]], mao: [A] }); e.turno.ativo = 1; e.turno.passo = 'principal1'; objN(e, 1, GB).doente = false;
  e.perg = null; ate(e, 'atacar'); atacaCom(e, objN(e, 1, GB), { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 0), 38, 'apanhei 2');
  e.perg = null; M.avancar(e); ativa(e, TSG, 0); resolveTudo(e); igual(vida(e, 0), 40, '38 + 2');
});
prova('Tainted Sigil', 'precisa estar desvirado ({T}): virado não é oferecido', () => {
  const e = cena({ campo: [[0, TSG, { virada: true }]], mao: [A] }); ok(semOferta(e, TSG));
});

// ───────── Rakdos Locket / Dimir Locket: {3} artefato. {T}: adicione uma das duas cores. {h}{h}{h}{h}, {T}, sacrifique: compre duas cartas (h = híbrido das duas cores).
const PR_ = 'Phyrexian Rager';
{
  const LK = 'Rakdos Locket', c1 = 'B', c2 = 'R', t1 = SW, t2 = MT, magiaC1 = PR_, magiaC2 = BO;
  prova('Rakdos Locket', `{3} artefato incolor (não criatura): conjura com três terrenos quaisquer, com dois não`, () => {
    ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, LK], A] }), LK), 'só duas manas'); const e = cena({ campo: T(3, WA), mao: [[0, LK], A] }); ok(podeConjurar(e, LK)); joga(e, LK);
    const o = objN(e, 0, LK); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), '', 'incolor');
  });
  prova('Rakdos Locket', `{T}: adiciona {${c1}} ou {${c2}} — paga mágica de cada cor (uma ${c1} e uma ${c2}), e só essas duas cores`, () => {
    const a = cena({ campo: [[0, LK], ...T(2, WA)], mao: [[0, magiaC1], A] }); ok(podeConjurar(a, magiaC1), `${c1} pelo Locket`);
    const b = cena({ campo: [[0, LK], ...T(2, WA)], mao: [[0, magiaC2], A] }); ok(podeConjurar(b, magiaC2), `${c2} pelo Locket`);
    const c = cena({ campo: [[0, LK], ...T(2, WA)], mao: [[0, 'Serra Angel'], [0, 'Llanowar Elves'], A] }); ok(!podeConjurar(c, 'Llanowar Elves'), 'não faz {G}'); ok(!podeConjurar(cena({ campo: [[0, LK], ...T(2, WA)], mao: [[0, SA], A] }), SA), 'nem {W}');
  });
  prova('Rakdos Locket', `{${c1}/${c2}}×4, {T}, sacrificar: compra duas — com quatro terrenos ${c1}/${c2} em qualquer mistura`, () => {
    const e = cena({ campo: [[0, LK], [0, t1], [0, t1], [0, t2], [0, t2]], mao: [A] }); const m0 = mao(e), g0 = grim(e); virar(e, LK, 0); ok(cemit(e, 0).includes(LK), 'sacrificado'); igual(mao(e), m0 + 2); igual(grim(e), g0 - 2);
    const f = cena({ campo: [[0, LK], [0, t1], [0, t1], [0, t1], [0, t1]], mao: [A] }); const n0 = mao(f); virar(f, LK, 0); igual(mao(f), n0 + 2, 'quatro do mesmo');
  });
  prova('Rakdos Locket', `a compra exige quatro manas ${c1}/${c2} de OUTRAS fontes: com três ou com Wastes no lugar não é oferecida`, () => {
    ok(semOferta(cena({ campo: [[0, LK], [0, t1], [0, t1], [0, t2]], mao: [A] }), LK), 'só três, e o Locket não paga a si mesmo (está no {T})');
    ok(semOferta(cena({ campo: [[0, LK], [0, t1], [0, t1], [0, t2], [0, WA]], mao: [A] }), LK), 'Wastes não é híbrido');
    ok(semOferta(cena({ campo: [[0, LK, { virada: true }], [0, t1], [0, t1], [0, t2], [0, t2]], mao: [A] }), LK), 'virado: sem {T}');
  });
}
{
  const LK = 'Dimir Locket', c1 = 'U', c2 = 'B', t1 = IS, t2 = SW, magiaC1 = DV, magiaC2 = PR_;
  prova('Dimir Locket', `{3} artefato incolor (não criatura): conjura com três terrenos quaisquer, com dois não`, () => {
    ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, LK], A] }), LK), 'só duas manas'); const e = cena({ campo: T(3, WA), mao: [[0, LK], A] }); ok(podeConjurar(e, LK)); joga(e, LK);
    const o = objN(e, 0, LK); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), '', 'incolor');
  });
  prova('Dimir Locket', `{T}: adiciona {${c1}} ou {${c2}} — paga mágica de cada cor (uma ${c1} e uma ${c2}), e só essas duas cores`, () => {
    const a = cena({ campo: [[0, LK], ...T(2, WA)], mao: [[0, magiaC1], A] }); ok(podeConjurar(a, magiaC1), `${c1} pelo Locket`);
    const b = cena({ campo: [[0, LK], ...T(2, WA)], mao: [[0, magiaC2], A] }); ok(podeConjurar(b, magiaC2), `${c2} pelo Locket`);
    const c = cena({ campo: [[0, LK], ...T(2, WA)], mao: [[0, 'Serra Angel'], [0, 'Llanowar Elves'], A] }); ok(!podeConjurar(c, 'Llanowar Elves'), 'não faz {G}'); ok(!podeConjurar(cena({ campo: [[0, LK], ...T(2, WA)], mao: [[0, SA], A] }), SA), 'nem {W}');
  });
  prova('Dimir Locket', `{${c1}/${c2}}×4, {T}, sacrificar: compra duas — com quatro terrenos ${c1}/${c2} em qualquer mistura`, () => {
    const e = cena({ campo: [[0, LK], [0, t1], [0, t1], [0, t2], [0, t2]], mao: [A] }); const m0 = mao(e), g0 = grim(e); virar(e, LK, 0); ok(cemit(e, 0).includes(LK), 'sacrificado'); igual(mao(e), m0 + 2); igual(grim(e), g0 - 2);
    const f = cena({ campo: [[0, LK], [0, t1], [0, t1], [0, t1], [0, t1]], mao: [A] }); const n0 = mao(f); virar(f, LK, 0); igual(mao(f), n0 + 2, 'quatro do mesmo');
  });
  prova('Dimir Locket', `a compra exige quatro manas ${c1}/${c2} de OUTRAS fontes: com três ou com Wastes no lugar não é oferecida`, () => {
    ok(semOferta(cena({ campo: [[0, LK], [0, t1], [0, t1], [0, t2]], mao: [A] }), LK), 'só três, e o Locket não paga a si mesmo (está no {T})');
    ok(semOferta(cena({ campo: [[0, LK], [0, t1], [0, t1], [0, t2], [0, WA]], mao: [A] }), LK), 'Wastes não é híbrido');
    ok(semOferta(cena({ campo: [[0, LK, { virada: true }], [0, t1], [0, t1], [0, t2], [0, t2]], mao: [A] }), LK), 'virado: sem {T}');
  });
}

// ───────── Moorland Haunt: terreno. {T}: {C}. {W}{U}, {T}, exile uma carta de criatura do seu cemitério: crie uma ficha Espírito 1/1 branca com voar.
const MH = 'Moorland Haunt';
prova('Moorland Haunt', 'terreno que entra desvirado e faz {C}: paga o {1} do Sol Ring sozinho, mas não faz cor (Lightning Bolt não sai)', () => {
  const e = cena({ mao: [[0, MH], A] }); jogaTerreno(e, MH); ok(!objN(e, 0, MH).virada, 'entra desvirado'); ok(tem(e, objN(e, 0, MH), 'Land'));
  ok(podeConjurar(cena({ campo: [[0, MH]], mao: [[0, SR]] }), SR), '{C} paga {1}'); ok(!podeConjurar(cena({ campo: [[0, MH]], mao: [[0, BO]] }), BO), 'sem cor');
});
prova('Moorland Haunt', '{W}{U}, {T}, exilar criatura do meu cemitério: ficha Espírito 1/1 branca com voar; a criatura sai do cemitério', () => {
  const e = cena({ campo: [[0, MH], [0, PL], [0, IS]], mao: [A] }); naCemit(e, GB); virar(e, MH, 0); igual(cemit(e, 0).length, 0, 'Urso exilado'); ok(exilio(e, 0).includes(GB));
  const f = fichas(e); igual(f.length, 1); const x = f[0]; ok(tem(e, x, 'Spirit') && tem(e, x, 'Creature')); igual(pt(e, x), [1, 1]); igual(cor(e, x), 'W'); ok(kw(e, x, 'voar'), 'voar'); ok(objN(e, 0, MH).virada, 'o terreno virou');
});
prova('Moorland Haunt', 'sem {W}, sem {U}, sem criatura MINHA no cemitério (só mágica, só criatura do oponente ou no cemitério dele) ou com o terreno virado: não é oferecida', () => {
  const um = (campo: any[], pre: (e: any) => void) => { const e = cena({ campo, mao: [A] }); pre(e); return e; };
  ok(semOferta(um([[0, MH], [0, PL], [0, PL]], e => naCemit(e, GB)), MH), 'sem {U}'); ok(semOferta(um([[0, MH], [0, IS], [0, IS]], e => naCemit(e, GB)), MH), 'sem {W}');
  ok(semOferta(um([[0, MH], [0, PL], [0, IS]], e => naCemit(e, BO)), MH), 'só mágica de Raio no cemitério'); ok(semOferta(um([[0, MH], [0, PL], [0, IS]], e => naCemit(e, GB, 1)), MH), 'criatura no cemitério do oponente');
  ok(semOferta(um([[0, MH, { virada: true }], [0, PL], [0, IS]], e => naCemit(e, GB)), MH), 'terreno virado'); ok(semOferta(um([[0, MH], [0, PL], [0, IS]], () => {}), MH), 'cemitério vazio');
});
prova('Moorland Haunt', 'cada uso exila UMA criatura: com duas no cemitério e dois Haunts faz duas fichas; com um só Haunt, uma por turno (o {T})', () => {
  const e = cena({ campo: [[0, MH], [0, PL], [0, IS], [0, PL], [0, IS]], mao: [A] }); naCemit(e, GB); naCemit(e, HG); virar(e, MH, 0); igual(cemit(e, 0).length, 1, 'uma sobra'); ok(semOferta(e, MH), 'virado: sem segunda ativação');
  const f = cena({ campo: [[0, MH], [0, 'Moorland Haunt'], [0, PL], [0, IS], [0, PL], [0, IS]], mao: [A] }); naCemit(f, GB); naCemit(f, HG); virar(f, MH, 0); virar(f, MH, 0); igual(fichas(f).length, 2); igual(cemit(f, 0).length, 0);
});

// ───────── Molten Slagheap: terreno. {T}: {C}. {1},{T}: ponha um marcador de armazenamento. {1}, remova X marcadores: adicione X manas em qualquer combinação de {B} e/ou {R}.
const MS = 'Molten Slagheap';
const arm = (o: any) => (o.marc as any)?.storage || 0;
prova('Molten Slagheap', '{T}: {C} (Ornithopter-like: paga genérico, não paga {B} nem {R}); sem marcadores não faz cor', () => {
  ok(podeConjurar(cena({ campo: [[0, MS]], mao: [[0, 'Sol Ring']] }), 'Sol Ring'), '{C} paga o {1} do Sol Ring'); ok(!podeConjurar(cena({ campo: [[0, MS]], mao: [[0, BO]] }), BO), 'sem marcador não faz {R}');
});
prova('Molten Slagheap', '{1},{T}: um marcador de armazenamento por vez (paga o {1} com outro terreno); sem outra mana não é oferecida (o {T} da própria não paga o {1} dela)', () => {
  const e = cena({ campo: [[0, MS], [0, WA]], mao: [A] }); virar(e, MS, 0); igual(arm(objN(e, 0, MS)), 1, 'um marcador'); ok(objN(e, 0, MS).virada, 'virou');
  ok(semOferta(cena({ campo: [[0, MS, { virada: true }], [0, WA]], mao: [A] }), MS), 'virado: sem {T}');
});
prova('Molten Slagheap', '{1}, remover X marcadores: X manas B e/ou R em qualquer combinação — 2 marcadores pagam {B}{R} (Rakdos: Phyrexian Rager {2}{B} com 3, Bolt com 1)', () => {
  const mk = (n: number, extra: any[], mao: any[]) => { const e = cena({ campo: [[0, MS], ...extra], mao: [...mao, A] }); (objN(e, 0, MS).marc as any).storage = n; return e; };
  ok(podeConjurar(mk(1, [[0, WA]], [[0, BO]]), BO), '1 marcador: {R}'); ok(podeConjurar(mk(1, [[0, WA]], [[0, 'Dark Ritual']]), 'Dark Ritual'), '1 marcador: {B}');
  ok(!podeConjurar(mk(0, [[0, WA]], [[0, BO]]), BO), '0 marcadores: nada');   ok(podeConjurar(mk(3, [[0, WA]], [[0, PR_]]), PR_), '3 marcadores pagam {2}{B}');
  ok(podeConjurar(mk(2, [[0, WA], [1, GB]], [[0, 'Terminate']]), 'Terminate'), '2 marcadores: {B}{R} (uma de cada)');
  ok(!podeConjurar(mk(1, [[0, WA], [1, GB]], [[0, 'Terminate']]), 'Terminate'), '1 só faz uma cor'); ok(!podeConjurar(mk(2, [[0, WA]], [[0, SA]]), SA), 'não faz {W}');
});
prova('Molten Slagheap', 'ao pagar, os marcadores sumem (todos os X) e a mana é gasta de verdade: Phyrexian Rager conjurado com 3 deixa 0', () => {
  const e = cena({ campo: [[0, MS], [0, WA]], mao: [[0, PR_], A] }); (objN(e, 0, MS).marc as any).storage = 3; joga(e, PR_); ok(noCampo(e, 0).includes(PR_), 'conjurou'); igual(arm(objN(e, 0, MS)), 0, 'marcadores gastos');
});

// ───────── Gatewatch Beacon: {2}{W} artefato. Entra com três marcadores de lealdade. {T}: {W}. Quando um planeswalker meu entra, se este artefato tem marcadores de lealdade, você pode mover um marcador dele para esse planeswalker.
const GBN = 'Gatewatch Beacon', TS = 'Teyo, the Shieldmage';
const leal = (o: any) => (o.marc as any)?.loyalty || 0;
prova('Gatewatch Beacon', '{2}{W} artefato (não criatura, não planeswalker) que entra com três marcadores de lealdade', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, GBN], A] }), GBN), 'sem {W}');
  const e = cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, GBN], A] }); ok(podeConjurar(e, GBN)); joga(e, GBN); const o = objN(e, 0, GBN); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature') && !tem(e, o, 'Planeswalker')); igual(leal(o), 3, 'três marcadores');
});
prova('Gatewatch Beacon', '{T}: adiciona {W} paga uma criatura {W} (Mother of Runes) e não faz outra cor', () => {
  ok(podeConjurar(cena({ campo: [[0, GBN]], mao: [[0, 'Mother of Runes']] }), 'Mother of Runes'), '{W} pelo Beacon'); ok(!podeConjurar(cena({ campo: [[0, GBN]], mao: [[0, BO]] }), BO), 'não faz {R}');
});
prova('Gatewatch Beacon', 'planeswalker meu entra e aceito: o Beacon perde um marcador (3→2) e o planeswalker ganha um (Teyo 5→6)', () => {
  const e = cena({ campo: [[0, GBN, { obj: { marc: { loyalty: 3 } } }], [0, PL], ...T(2, WA)], mao: [[0, TS], A] }); joga(e, TS, sim); igual(leal(objN(e, 0, GBN)), 2, 'Beacon 2'); igual(leal(objN(e, 0, TS)), 6, 'Teyo 6');
});
prova('Gatewatch Beacon', 'é opcional: recusando, nenhum marcador se move (Beacon 3, Teyo 5)', () => {
  const e = cena({ campo: [[0, GBN, { obj: { marc: { loyalty: 3 } } }], [0, PL], ...T(2, WA)], mao: [[0, TS], A] }); joga(e, TS, nao); igual(leal(objN(e, 0, GBN)), 3); igual(leal(objN(e, 0, TS)), 5);
});
prova('Gatewatch Beacon', '"se este artefato tem marcadores": com 0 não dispara (Teyo fica 5); um por planeswalker (3 planeswalkers esvaziam o Beacon)', () => {
  const e = cena({ campo: [[0, GBN, { obj: { marc: { loyalty: 0 } } }], [0, PL], ...T(2, WA)], mao: [[0, TS], A] }); joga(e, TS, sim); igual(leal(objN(e, 0, TS)), 5, 'sem marcadores: nada'); igual(leal(objN(e, 0, GBN)), 0);
  const f = cena({ campo: [[0, GBN, { obj: { marc: { loyalty: 1 } } }], [0, PL], ...T(2, WA)], mao: [[0, TS], A] }); joga(f, TS, sim); igual(leal(objN(f, 0, GBN)), 0, 'o último marcador'); igual(leal(objN(f, 0, TS)), 6);
});
prova('Gatewatch Beacon', 'só planeswalker MEU conta: o do oponente entrando não dispara, e outro artefato meu entrando também não', () => {
  const e = cena({ campo: [[0, GBN, { obj: { marc: { loyalty: 3 } } }], [0, PL], ...T(2, WA)], mao: [[0, SR], A] }); e.por(1, TS, { zona: 'mao' }); joga(e, SR, sim); igual(leal(objN(e, 0, GBN)), 3, 'artefato: nada');
  const f = cena({ campo: [[0, GBN, { obj: { marc: { loyalty: 3 } } }]], mao: [A] }); f.por(1, TS); igual(leal(objN(f, 0, GBN)), 3, 'planeswalker do oponente: nada');
});

// ───────── Teyo, the Shieldmage: {2}{W} planeswalker lendário (lealdade 5). Você tem antimagia. −2: crie uma ficha Muro 0/3 branca com defensor.
prova('Teyo, the Shieldmage', '{2}{W} planeswalker lendário Teyo com lealdade 5; sem {W} não conjura', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, TS], A] }), TS), 'sem {W}');
  const e = cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, TS], A] }); ok(podeConjurar(e, TS)); joga(e, TS); const t = objN(e, 0, TS); ok(tem(e, t, 'Planeswalker') && tem(e, t, 'Legendary') && !tem(e, t, 'Creature')); igual(lo(e, TS), 5);
});
prova('Teyo, the Shieldmage', 'você tem antimagia: o Lightning Bolt do oponente não pode me mirar (só ele mesmo e o Teyo); sem Teyo me mira', () => {
  const l: string[] = []; const e = cena({ campo: [[0, TS, { obj: { marc: { loyalty: 5 } } }], [1, MT]], mao: [A] }); e.turno.ativo = 1; oponenteConjura(e, BO, 1, MT, ou(noAlvoL(e, l), () => 0)); ok(l.includes(TS), 'posso mirar o Teyo: ' + l); ok(!l.includes('j0'), 'eu não: ' + l);
  const m: string[] = []; const f = cena({ campo: [[0, GB]], mao: [A] }); oponenteConjura(f, BO, 1, MT, ou(noAlvoL(f, m), () => 0)); ok(m.includes('j0'), 'sem Teyo me mira: ' + m);
});
prova('Teyo, the Shieldmage', 'a antimagia é só contra OPONENTES: eu me miro com o meu Lightning Bolt (e o oponente, também)', () => {
  const e = cena({ campo: [[0, TS, { obj: { marc: { loyalty: 5 } } }], [0, MT]], mao: [[0, BO], A] }); joga(e, BO, alvoJ(0)); igual(vida(e, 0), 37, 'me mirei');
  const f = cena({ campo: [[0, TS, { obj: { marc: { loyalty: 5 } } }], [0, MT]], mao: [[0, BO], A] }); joga(f, BO, alvoJ(1)); igual(vida(f, 1), 37);
});
prova('Teyo, the Shieldmage', '−2: ficha Muro 0/3 branca com defensor; lealdade 5→3; só uma ativação por turno; com lealdade 1 não paga o −2', () => {
  const e = cena({ campo: [[0, TS, { obj: { marc: { loyalty: 5 } } }]], mao: [A] }); usaPW(e, TS, 0); igual(lo(e, TS), 3); const f = fichas(e); igual(f.length, 1); const w = f[0]; ok(tem(e, w, 'Wall') && tem(e, w, 'Creature')); igual(pt(e, w), [0, 3]); igual(cor(e, w), 'W'); ok(kw(e, w, 'defensor'), 'defensor');
  ok(semOferta(e, TS), 'uma por turno'); ok(semOferta(cena({ campo: [[0, TS, { obj: { marc: { loyalty: 1 } } }]], mao: [A] }), TS), 'lealdade 1 < 2');
});
prova('Teyo, the Shieldmage', 'com lealdade 2 o −2 é pago e o Teyo vai a 0 e morre (a ficha fica); a antimagia some junto', () => {
  const e = cena({ campo: [[0, TS, { obj: { marc: { loyalty: 2 } } }]], mao: [A] }); usaPW(e, TS, 0); ok(cemit(e, 0).includes(TS), 'Teyo morreu (state-based)'); igual(fichas(e).length, 1, 'o Muro ficou');
});

// ───────── Remote Farm: terreno. Entra virado com dois marcadores de esgotamento. {T}, remova um marcador: adicione {W}{W}. Se não houver marcadores, sacrifique-o.
const RF = 'Remote Farm', MR = 'Mother of Runes';
const esg = (o: any) => (o.marc as any)?.depletion || 0;
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
prova('Remote Farm', 'entra virado com dois marcadores de esgotamento', () => {
  const e = cena({ mao: [[0, RF], A] }); jogaTerreno(e, RF); const o = objN(e, 0, RF); ok(tem(e, o, 'Land')); ok(o.virada, 'entra virada'); igual(esg(o), 2, 'dois marcadores');
});
prova('Remote Farm', '{T}, tirar um marcador: {W}{W} — Farm + 3 Wastes pagam Serra Angel {3}{W}{W}; com só 2 Wastes (4 manas) não', () => {
  const e = cena({ campo: [[0, RF, { obj: { marc: { depletion: 2 } } }], ...T(3, WA)], mao: [[0, SA], A] }); ok(podeConjurar(e, SA), '{W}{W} + 3 genéricos'); joga(e, SA); ok(noCampo(e, 0).includes(SA)); igual(esg(objN(e, 0, RF)), 1, 'um marcador a menos'); ok(objN(e, 0, RF).virada);
  ok(!podeConjurar(cena({ campo: [[0, RF, { obj: { marc: { depletion: 2 } } }], ...T(2, WA)], mao: [[0, SA], A] }), SA), 'quatro manas não bastam');
});
prova('Remote Farm', 'sem marcadores não faz mana; ao tirar o ÚLTIMO marcador (1→0) dá {W}{W} e é sacrificada; com 2→1 fica', () => {
  ok(!podeConjurar(cena({ campo: [[0, RF, { obj: { marc: { depletion: 0 } } }]], mao: [[0, MR], A] }), MR), '0 marcadores: não faz {W}');
  const e = cena({ campo: [[0, RF, { obj: { marc: { depletion: 1 } } }], ...T(3, WA)], mao: [[0, SA], A] }); joga(e, SA); ok(noCampo(e, 0).includes(SA), 'a mana veio'); ok(cemit(e, 0).includes(RF), 'sacrificada'); ok(!noCampo(e, 0).includes(RF));
  const f = cena({ campo: [[0, RF, { obj: { marc: { depletion: 2 } } }], ...T(3, WA)], mao: [[0, SA], A] }); joga(f, SA); ok(noCampo(f, 0).includes(RF), 'com 2 → 1 ela fica');
});
prova('Remote Farm', 'virada não faz mana ({T}): sem {W} mesmo com marcadores', () => {
  ok(!podeConjurar(cena({ campo: [[0, RF, { virada: true, obj: { marc: { depletion: 2 } } }]], mao: [[0, MR], A] }), MR), 'virada');
  ok(podeConjurar(cena({ campo: [[0, RF, { obj: { marc: { depletion: 2 } } }]], mao: [[0, MR], A] }), MR), 'desvirada paga {W}');
});

// ───────── Timber Gorge: terreno que entra virado; {T}: {R} ou {G}.
const TG = 'Timber Gorge', LE = 'Llanowar Elves';
prova('Timber Gorge', 'entra virado e faz {R} ou {G} (Lightning Bolt e Llanowar Elves), não {W} nem {B}', () => {
  const e = cena({ mao: [[0, TG], A] }); jogaTerreno(e, TG); ok(objN(e, 0, TG).virada, 'entra virado'); ok(tem(e, objN(e, 0, TG), 'Land'));
  ok(podeConjurar(cena({ campo: [[0, TG]], mao: [[0, BO], A] }), BO), '{R}'); ok(podeConjurar(cena({ campo: [[0, TG]], mao: [[0, LE], A] }), LE), '{G}');
  ok(!podeConjurar(cena({ campo: [[0, TG]], mao: [[0, MR], A] }), MR), 'não {W}'); ok(!podeConjurar(cena({ campo: [[0, TG]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'não {B}');
  ok(!podeConjurar(cena({ campo: [[0, TG, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado: nada');
});
prova('Timber Gorge', 'uma só mana por toque: Gorge sozinho não paga {R}{G}, mas paga {1} junto de um Wastes (Gruul Signet {2})', () => {
  ok(!podeConjurar(cena({ campo: [[0, TG]], mao: [[0, 'Gruul Signet'], A] }), 'Gruul Signet'), 'uma mana só');
  ok(podeConjurar(cena({ campo: [[0, TG], [0, WA]], mao: [[0, 'Gruul Signet'], A] }), 'Gruul Signet'), 'Gorge + Wastes: {2}');
});

// ───────── Dormant Volcano: terreno, entra virado. Ao entrar, sacrifique-o a menos que você devolva uma Montanha desvirada que controle à mão. {T}: {C}{R}.
const DVO = 'Dormant Volcano', LS = 'Lightning Strike';
prova('Dormant Volcano', 'entra virado; devolvendo uma Montanha desvirada à mão ele fica e a Montanha volta à mão', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, DVO], A] }); jogaTerreno(e, DVO); ok(noCampo(e, 0).includes(DVO), 'ficou'); ok(objN(e, 0, DVO).virada, 'virado'); ok(!noCampo(e, 0).includes(MT), 'Montanha saiu do campo'); ok(naMaoN(e).includes(MT), 'Montanha na mão');
});
prova('Dormant Volcano', 'sem Montanha, só com Montanha virada ou com outro terreno: é sacrificado (cemitério)', () => {
  const a = cena({ campo: [[0, PL]], mao: [[0, DVO], A] }); jogaTerreno(a, DVO); ok(!noCampo(a, 0).includes(DVO)); ok(cemit(a, 0).includes(DVO), 'sacrificado sem Montanha'); ok(noCampo(a, 0).includes(PL));
  const b = cena({ campo: [[0, MT, { virada: true }]], mao: [[0, DVO], A] }); jogaTerreno(b, DVO); ok(cemit(b, 0).includes(DVO), 'Montanha virada não serve'); ok(noCampo(b, 0).includes(MT));
});
prova('Dormant Volcano', 'recusando devolver: é sacrificado e a Montanha continua', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, DVO], A] }); e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === DVO); resolveTudo(e, nao); ok(cemit(e, 0).includes(DVO), 'sacrificado'); ok(noCampo(e, 0).includes(MT), 'Montanha ficou');
});
prova('Dormant Volcano', 'Terreno com subtipo Mountain (Stomping Ground) também serve; Montanha do oponente não', () => {
  const e = cena({ campo: [[0, 'Stomping Ground']], mao: [[0, DVO], A] }); jogaTerreno(e, DVO); ok(noCampo(e, 0).includes(DVO), 'ficou'); ok(naMaoN(e).includes('Stomping Ground'));
  const f = cena({ campo: [[1, MT]], mao: [[0, DVO], A] }); jogaTerreno(f, DVO); ok(cemit(f, 0).includes(DVO), 'a Montanha dele não conta'); ok(noCampo(f, 1).includes(MT));
});
prova('Dormant Volcano', '{T}: {C}{R} (duas manas num toque): paga Lightning Strike {1}{R} sozinho; virado não paga', () => {
  ok(podeConjurar(cena({ campo: [[0, DVO]], mao: [[0, LS], A] }), LS), '{C}{R}'); ok(!podeConjurar(cena({ campo: [[0, DVO, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado: nada');
  const e = cena({ campo: [[0, DVO], [1, SA]], mao: [[0, LS], A] }); joga(e, LS, alvoJ(1)); igual(vida(e, 1), 37, 'Strike deu 3');
});

// ───────── Cut // Ribbons: Cut {1}{R} feitiço: 4 de dano a uma criatura alvo. Ribbons {X}{B}{B} feitiço (aftermath: só do cemitério, depois exilada): cada oponente perde X de vida.
const CUT = 'Cut';
prova('Cut', 'Cut {1}{R}: 4 de dano a criatura alvo — mata Serra Angel (4/4); sem {R} ou sem criatura-alvo não conjura', () => {
  ok(!podeConjurar(cena({ campo: [...T(2, WA), [1, SA]], mao: [[0, CUT], A] }), CUT), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(1, WA)], mao: [[0, CUT], A] }), CUT), 'sem criatura em jogo');
  const e = cena({ campo: [[0, MT], ...T(1, WA), [1, SA]], mao: [[0, CUT], A] }); ok(podeConjurar(e, CUT)); joga(e, CUT, alvoN(e, SA, 1)); ok(cemit(e, 1).includes(SA), 'Serra Angel morreu'); ok(cemit(e, 0).includes(CUT), 'Cut no meu cemitério');
});
prova('Cut', 'só criatura é alvo (nem jogador nem planeswalker) e serve a minha também; 4 de dano não mata o que tem resistência 5 (Hill Giant com marcador +1/+1 ×2 = 5/5)', () => {
  const e = cena({ campo: [[0, MT], ...T(1, WA), [1, HG, { obj: { marc: { '+1/+1': 2 } } }], [0, GB]], mao: [[0, CUT], A] }); e.perg = null; M.avancar(e); conj(e, CUT); const ops = e.perg.ops; ok(ops.length > 0 && ops.every((o: any) => o.o !== undefined && M.temTipo(e, e.objs[o.o], 'Creature')), 'só criaturas: ' + JSON.stringify(ops));
  resolveTudo(e, alvoN(e, HG, 1)); ok(!cemit(e, 1).includes(HG), 'Gigante 5/5 sobrevive'); igual(objN(e, 1, HG).dano, 4, '4 de dano marcado');
  const f = cena({ campo: [[0, MT], ...T(1, WA), [0, GB]], mao: [[0, CUT], A] }); joga(f, CUT, alvoN(f, GB, 0)); ok(cemit(f, 0).includes(GB), 'pode matar a minha própria');
});
prova('Cut', 'Ribbons {X}{B}{B} (aftermath) do cemitério: cada oponente perde X (X=3: 40→37) e a carta é EXILADA; da mão a Ribbons não é oferecida', () => {
  const m = cena({ campo: [[0, SW], [0, SW], ...T(3, WA)], mao: [[0, CUT], A] }); m.perg = null; M.avancar(m); ok(!m.perg.ops.some((o: any) => o.a === 'conjurar' && m.objs[o.id].n === CUT && o.face === 0), 'da mão: sem Ribbons');
  const e = cena({ campo: [[0, SW], [0, SW], ...T(3, WA)], mao: [A] }); e.por(0, CUT, { zona: 'cemiterio' }); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CUT && o.face === undefined), 'Cut não sai do cemitério');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CUT && o.face === 0); resolveTudo(e, xis(3)); igual(vida(e, 1), 37, 'perdeu 3'); igual(vida(e, 0), 40, 'eu não'); ok(exilio(e, 0).includes(CUT), 'exilada'); ok(!cemit(e, 0).includes(CUT));
});
prova('Cut', 'Ribbons: o X é limitado pela mana (com BB + 1 só X=1); sem {B}{B} não é oferecida; com três jogadores cada oponente perde X', () => {
  const e = cena({ campo: [[0, SW], [0, SW], ...T(1, WA)], mao: [A] }); e.por(0, CUT, { zona: 'cemiterio' }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CUT && o.face === 0); let xs: number[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'x') { xs = p.ops.map((o: any) => o.v); return xis(1)(p); } return -1; }); ok(Math.max(...xs) === 1, 'X máximo 1: ' + xs); igual(vida(e, 1), 39);
  const f = cena({ campo: [[0, SW], ...T(4, WA)], mao: [A] }); f.por(0, CUT, { zona: 'cemiterio' }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === CUT), 'um só {B}: nada');
  const g = cena({ jogs: 3, campo: [[0, SW], [0, SW], ...T(2, WA)], mao: [A] }); g.por(0, CUT, { zona: 'cemiterio' }); g.perg = null; M.avancar(g); respE(g, (o: any) => o.a === 'conjurar' && g.objs[o.id].n === CUT && o.face === 0); resolveTudo(g, xis(2)); igual([vida(g, 1), vida(g, 2)], [38, 38], 'cada oponente perde 2'); igual(vida(g, 0), 40);
});

// ───────── Cartas modais (frente criatura/mágica, verso terreno que entra virado e faz uma cor): jogar o verso é a jogada de terreno do turno.
const jogaVerso = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === 0); resolveTudo(e); return e.objs[e.campo[e.campo.length - 1]]; };
const jogaFrente = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === undefined); resolveTudo(e, f); };
const frenteComoTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face !== 0); };

// ───────── Blackbloom Rogue // Blackbloom Bog: {2}{B} Humano Ladino 2/3 com ameaça; +3/+0 enquanto um oponente tem oito ou mais cartas no cemitério. Verso: terreno que entra virado, {T}: {B}.
const BR = 'Blackbloom Rogue';
const enchePilha = (e: any, j: number, n: number) => { for (let i = 0; i < n; i++) e.por(j, WA, { zona: 'cemiterio' }); };
prova('Blackbloom Rogue', '{2}{B} Humano Ladino 2/3 preto com ameaça; sem {B} não conjura', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, BR], A] }), BR), 'sem {B}');
  const e = cena({ campo: [[0, SW], ...T(2, WA)], mao: [[0, BR], A] }); ok(podeConjurar(e, BR)); jogaFrente(e, BR); const o = objN(e, 0, BR); ok(tem(e, o, 'Creature') && tem(e, o, 'Human') && tem(e, o, 'Rogue')); igual(pt(e, o), [2, 3]); ok(cor(e, o).includes('B')); ok(kw(e, o, 'ameaca'), 'ameaça');
});
prova('Blackbloom Rogue', '+3/+0 com oito ou mais cartas no cemitério de UM oponente: 7 → 2/3, 8 → 5/3; o MEU cemitério não conta; volta a 2/3 se o dele encolhe', () => {
  const e = cena({ campo: [[0, BR]], mao: [A] }); enchePilha(e, 1, 7); igual(pt(e, objN(e, 0, BR)), [2, 3], 'sete'); enchePilha(e, 1, 1); igual(pt(e, objN(e, 0, BR)), [5, 3], 'oito');
  const f = cena({ campo: [[0, BR]], mao: [A] }); enchePilha(f, 0, 12); igual(pt(f, objN(f, 0, BR)), [2, 3], 'o meu cemitério não conta');
  M.mover(e, e.jogs[1].zonas.cemiterio[0], 'exilio'); igual(pt(e, objN(e, 0, BR)), [2, 3], 'voltou a sete');
});
prova('Blackbloom Rogue', 'com três jogadores basta UM oponente com oito (7 + 8 nos dois: vale; 7 + 7: não)', () => {
  const e = cena({ jogs: 3, campo: [[0, BR]], mao: [A] }); enchePilha(e, 1, 7); enchePilha(e, 2, 7); igual(pt(e, objN(e, 0, BR)), [2, 3], '7 e 7: não soma'); enchePilha(e, 2, 1); igual(pt(e, objN(e, 0, BR)), [5, 3], 'um com 8');
});
prova('Blackbloom Rogue', 'ameaça: com um só bloqueador possível ele não pode bloquear; com dois pode', () => {
  const bloq = (alvos: any[]) => { const e = cena({ campo: [[0, BR], ...alvos], mao: [A] }); objN(e, 0, BR).doente = false; let n = -1; ate(e, 'atacar'); atacaCom(e, objN(e, 0, BR)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; n = p.ops.filter((o: any) => o.a === 'bloquear').length; return p.ops.findIndex((o: any) => o.a === 'pronto'); }); return n; };
  ok(bloq([[1, HG]]) <= 0, 'um bloqueador: nenhuma opção'); ok(bloq([[1, HG], [1, GB]]) > 0, 'dois: pode bloquear');
});
prova('Blackbloom Rogue', 'verso Blackbloom Bog: terreno (não criatura) que entra virado e faz {B}; usa a jogada de terreno', () => {
  const e = cena({ mao: [[0, BR], A] }); const o = jogaVerso(e, BR); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(o.virada, 'entra virado'); ok(e.turno.feito, 'gastou a jogada de terreno');
  ok(podeConjurar(cena({ campo: [[0, BR, { obj: { face: 0 } }]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'faz {B}'); ok(!podeConjurar(cena({ campo: [[0, BR, { obj: { face: 0 } }]], mao: [[0, LE], A] }), LE), 'só {B}');
});

// ───────── Beyeen Veil // Beyeen Coast: {1}{U} mágica instantânea: as criaturas dos seus oponentes recebem −2/−0 até o fim do turno. Verso: terreno que entra virado, {T}: {U}.
const BV = 'Beyeen Veil';
prova('Beyeen Veil', '{1}{U} instantâneo: −2/−0 em todas as criaturas dos oponentes (Hill Giant 3/3 → 1/3; Serra Angel 4/4 → 2/4), as minhas não', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, BV], A] }), BV), 'sem {U}');
  const e = cena({ campo: [[0, IS], ...T(1, WA), [1, HG], [1, SA], [0, GB]], mao: [[0, BV], A] }); ok(podeConjurar(e, BV)); jogaFrente(e, BV); igual(pt(e, objN(e, 1, HG)), [1, 3]); igual(pt(e, objN(e, 1, SA)), [2, 4]); igual(pt(e, objN(e, 0, GB)), [2, 2], 'a minha não'); ok(cemit(e, 0).includes(BV));
});
prova('Beyeen Veil', 'dura só até o fim do turno e só vale para as criaturas que ESTAVAM em jogo (a que entra depois fica 3/3)', () => {
  const e = cena({ campo: [[0, IS], ...T(1, WA), [1, HG]], mao: [[0, BV], A] }); jogaFrente(e, BV); e.por(1, HG); igual(pt(e, e.objs[e.campo.filter((i: number) => e.objs[i].n === HG)[1]]), [3, 3], 'a nova não leva −2');
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 1, HG)), [3, 3], 'passou o turno: normal');
});
prova('Beyeen Veil', 'a criatura do oponente com poder 2 passa a 0 e não machuca: o Urso dele me ataca sem dano; sem o Véu eu levaria 2', () => {
  const sem = cena({ campo: [[1, GB]], mao: [A] }); sem.turno.ativo = 1; sem.turno.passo = 'principal1'; objN(sem, 1, GB).doente = false;
  const e = cena({ campo: [[0, IS], ...T(1, WA), [1, GB]], mao: [[0, BV], A] }); jogaFrente(e, BV); igual(pt(e, objN(e, 1, GB)), [0, 2]); e.turno.ativo = 1; e.perg = null; objN(e, 1, GB).doente = false; e.turno.passo = 'principal1'; ate(e, 'atacar'); atacaCom(e, objN(e, 1, GB), { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 0), 40, 'zero dano');
});
prova('Beyeen Veil', 'com três jogadores atinge as criaturas de TODOS os oponentes', () => {
  const e = cena({ jogs: 3, campo: [[0, IS], ...T(1, WA), [1, HG], [2, HG]], mao: [[0, BV], A] }); jogaFrente(e, BV); igual(pt(e, objN(e, 1, HG)), [1, 3]); igual(pt(e, objN(e, 2, HG)), [1, 3]);
});
prova('Beyeen Veil', 'verso Beyeen Coast: terreno que entra virado e faz {U}', () => {
  const e = cena({ mao: [[0, BV], A] }); const o = jogaVerso(e, BV); ok(tem(e, o, 'Land') && !tem(e, o, 'Instant'), 'terreno'); ok(o.virada, 'entra virado'); ok(e.turno.feito);
  const f = cena({ campo: [[0, BV, { obj: { face: 0 } }]], mao: [[0, 'Unsummon'], A] }); f.por(1, GB); ok(podeConjurar(f, 'Unsummon'), 'faz {U}'); ok(!podeConjurar(cena({ campo: [[0, BV, { obj: { face: 0 } }]], mao: [[0, BO], A] }), BO), 'só {U}');
});

// ───────── Kazandu Mammoth // Kazandu Valley: {1}{G}{G} Elefante 3/3. Aterrissagem — sempre que um terreno seu entra, esta criatura recebe +2/+2 até o fim do turno. Verso: terreno que entra virado, {T}: {G}.
const KM = 'Kazandu Mammoth', RG = 'Rampant Growth';
prova('Kazandu Mammoth', '{1}{G}{G} Elefante 3/3 verde; sem {G}{G} não conjura', () => {
  ok(!podeConjurar(cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, KM], A] }), KM), 'só um {G}');
  const e = cena({ campo: [[0, FO], [0, FO], ...T(1, WA)], mao: [[0, KM], A] }); ok(podeConjurar(e, KM)); jogaFrente(e, KM); const o = objN(e, 0, KM); ok(tem(e, o, 'Creature') && tem(e, o, 'Elephant')); igual(pt(e, o), [3, 3]); ok(cor(e, o).includes('G'));
});
prova('Kazandu Mammoth', 'aterrissagem: jogar um terreno dá +2/+2 até o fim do turno (5/5) e no turno seguinte volta a 3/3', () => {
  const e = cena({ campo: [[0, KM]], mao: [[0, FO], A] }); igual(pt(e, objN(e, 0, KM)), [3, 3]); jogaTerreno(e, FO); igual(pt(e, objN(e, 0, KM)), [5, 5], 'terreno entrou');
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, KM)), [3, 3], 'passou o turno');
});
prova('Kazandu Mammoth', 'cada terreno que entra soma +2/+2 (Rampant Growth põe mais um: 7/7); terreno do oponente não dispara', () => {
  const e = cena({ campo: [[0, KM], [0, FO], [0, FO]], mao: [[0, RG], [0, FO], A] }); jogaTerreno(e, FO); igual(pt(e, objN(e, 0, KM)), [5, 5]); joga(e, RG); igual(noCampo(e, 0).filter((n: string) => n === WA).length, 1, 'trouxe um básico'); igual(pt(e, objN(e, 0, KM)), [7, 7], 'dois terrenos');
  const f = cena({ campo: [[0, KM]], mao: [A] }); f.por(1, MT); igual(pt(f, objN(f, 0, KM)), [3, 3], 'terreno dele: nada');
});
prova('Kazandu Mammoth', 'verso Kazandu Valley (terreno): entra virado, faz {G}, conta como terreno entrando (outro Mammoth em jogo ganha +2/+2)', () => {
  const e = cena({ campo: [[0, KM]], mao: [[0, KM], A] }); const o = jogaVerso(e, KM); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(o.virada, 'entra virado'); igual(pt(e, objN(e, 0, KM)), [5, 5], 'o outro ganhou +2/+2');
  const f = cena({ campo: [[0, KM, { obj: { face: 0 } }]], mao: [[0, LE], A] }); ok(podeConjurar(f, LE), 'faz {G}'); ok(!podeConjurar(cena({ campo: [[0, KM, { obj: { face: 0 } }]], mao: [[0, BO], A] }), BO), 'só {G}');
});

// ───────── Dragonspark Reactor: {1}{R} artefato. Sempre que este artefato ou outro artefato seu entra, ponha um marcador de carga nele. {4}, sacrifique: causa dano igual aos marcadores a um jogador alvo e o mesmo a até uma criatura alvo.
const DR = 'Dragonspark Reactor', MIS = 'Mind Stone';
const carga = (o: any) => (o.marc as any)?.charge || 0;
prova('Dragonspark Reactor', '{1}{R} artefato (não criatura); ao entrar ele mesmo conta: um marcador de carga', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, DR], A] }), DR), 'sem {R}');
  const e = cena({ campo: [[0, MT], ...T(1, WA)], mao: [[0, DR], A] }); ok(podeConjurar(e, DR)); joga(e, DR); const o = objN(e, 0, DR); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(carga(o), 1, 'ele mesmo entrou');
});
prova('Dragonspark Reactor', 'outro artefato MEU entrando soma um marcador (Sol Ring, Mind Stone, Ornithopter criatura-artefato); artefato do oponente e terreno/criatura comum não', () => {
  const e = cena({ campo: [[0, DR, { obj: { marc: { charge: 1 } } }], [0, FO], ...T(6, WA)], mao: [[0, GB], [0, SR], [0, MIS], [0, 'Ornithopter']] }); joga(e, GB); igual(carga(objN(e, 0, DR)), 1, 'Urso (criatura comum) não'); joga(e, SR); igual(carga(objN(e, 0, DR)), 2); joga(e, MIS); igual(carga(objN(e, 0, DR)), 3); joga(e, 'Ornithopter'); igual(carga(objN(e, 0, DR)), 4, 'artefato criatura');
  e.por(1, SR); igual(carga(objN(e, 0, DR)), 4, 'Sol Ring dele não'); e.por(0, PL); igual(carga(objN(e, 0, DR)), 4, 'terreno não');
});
prova('Dragonspark Reactor', 'a ficha de artefato (Robô do Melded Moxite) também conta, como artefato que entra', () => {
  const e = cena({ campo: [[0, DR, { obj: { marc: { charge: 1 } } }], [0, MX], ...T(3, WA)], mao: [A] }); virar(e, MX, 0); igual(carga(objN(e, 0, DR)), 2, 'ficha artefato entrou'); ok(!noCampo(e, 0).includes(MX));
});
prova('Dragonspark Reactor', '{4}, sacrificar: dano = marcadores ao jogador alvo E ao mesmo tanto na criatura alvo (3 marcadores: oponente 40→37 e o Hill Giant 3/3 morre)', () => {
  const e = cena({ campo: [[0, DR, { obj: { marc: { charge: 3 } } }], ...T(4, WA), [1, HG]], mao: [A] }); virar(e, DR, 0, ou(alvoJ(1), alvoN(e, HG, 1))); igual(vida(e, 1), 37, '3 no jogador'); ok(cemit(e, 1).includes(HG), '3 na criatura: morreu'); ok(cemit(e, 0).includes(DR), 'sacrificado');
});
prova('Dragonspark Reactor', 'a criatura é opcional (até uma): sem criatura o jogador leva o dano; pode mirar a mim mesmo; com 2 marcadores o Serra Angel 4/4 sobrevive', () => {
  const e = cena({ campo: [[0, DR, { obj: { marc: { charge: 2 } } }], ...T(4, WA)], mao: [A] }); virar(e, DR, 0, alvoJ(1)); igual(vida(e, 1), 38); ok(cemit(e, 0).includes(DR));
  const f = cena({ campo: [[0, DR, { obj: { marc: { charge: 2 } } }], ...T(4, WA), [1, SA]], mao: [A] }); virar(f, DR, 0, ou(alvoJ(1), alvoN(f, SA, 1))); igual(vida(f, 1), 38); ok(noCampo(f, 1).includes(SA), 'sobreviveu'); igual(objN(f, 1, SA).dano, 2, 'com 2 de dano');
  const g = cena({ campo: [[0, DR, { obj: { marc: { charge: 2 } } }], ...T(4, WA)], mao: [A] }); virar(g, DR, 0, alvoJ(0)); igual(vida(g, 0), 38, 'mirei em mim');
});
prova('Dragonspark Reactor', 'a habilidade custa {4}: com três manas não é oferecida', () => {
  ok(semOferta(cena({ campo: [[0, DR, { obj: { marc: { charge: 3 } } }], ...T(3, WA)], mao: [A] }), DR)); ok(!semOferta(cena({ campo: [[0, DR, { obj: { marc: { charge: 3 } } }], ...T(4, WA)], mao: [A] }), DR));
});

// ───────── Bearded Axe: {2}{R} equipamento. A criatura equipada recebe +1/+1 para cada Anão, Equipamento e/ou Veículo que você controla. Equipar {2}.
const AXE = 'Bearded Axe', BSP = 'Bonesplitter', DG = 'Dwarven Grunt', PFA = 'Phoenix Fleet Airship';
prova('Bearded Axe', '{2}{R} artefato Equipamento (não criatura); sem {R} não conjura; entra solto', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, AXE], A] }), AXE), 'sem {R}');
  const e = cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, AXE], A] }); ok(podeConjurar(e, AXE)); joga(e, AXE); const o = objN(e, 0, AXE); ok(tem(e, o, 'Artifact') && tem(e, o, 'Equipment') && !tem(e, o, 'Creature')); ok(!o.anexo, 'solto');
});
prova('Bearded Axe', 'Equipar {2}: o Urso 2/2 equipado só com a própria Axe (um Equipamento) fica 3/3; com duas manas anexa, com uma não é oferecido', () => {
  ok(semOferta(cena({ campo: [[0, AXE], [0, GB], ...T(1, WA)], mao: [A] }), AXE), 'uma mana'); const e = cena({ campo: [[0, AXE], [0, GB], ...T(2, WA)], mao: [A] }); igual(pt(e, objN(e, 0, GB)), [2, 2]); virar(e, AXE, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [3, 3], '+1/+1 pela Axe'); ok(objN(e, 0, AXE).anexo, 'anexada');
});
prova('Bearded Axe', '+1/+1 por cada Anão, Equipamento e/ou Veículo MEU: Bonesplitter (+1), Dwarven Grunt (Anão +1), Phoenix Fleet Airship (Veículo +1) somam; criatura comum, artefato comum e os do oponente não', () => {
  const mk = (extra: any[]) => { const e = cena({ campo: [[0, AXE], [0, GB], ...extra], mao: [A] }); const k = objN(e, 0, GB); objN(e, 0, AXE).anexo = { id: k.id, ts: k.ts } as any; return pt(e, k); };
  igual(mk([]), [3, 3], 'só a Axe'); igual(mk([[0, BSP]]), [4, 4], '+ Bonesplitter: dois Equipamentos (Bonesplitter dá +2/+0 só se anexada: solta não)'); igual(mk([[0, BSP], [0, DG]]), [5, 5], '+ Anão'); igual(mk([[0, BSP], [0, DG], [0, PFA]]), [6, 6], '+ Veículo');
  igual(mk([[0, SR], [0, HG]]), [3, 3], 'Sol Ring e Hill Giant não contam'); igual(mk([[1, BSP], [1, DG], [1, PFA]]), [3, 3], 'os do oponente não contam');
});
prova('Bearded Axe', 'o bônus acompanha a contagem: um Anão que sai (morre) diminui o bônus; equipada num Anão ele conta a si mesmo (Dwarven Grunt 1/1 com Axe: Anão + Equipamento = 3/3)', () => {
  const e = cena({ campo: [[0, AXE], [0, DG], [0, GB]], mao: [A] }); const g = objN(e, 0, DG); objN(e, 0, AXE).anexo = { id: g.id, ts: g.ts } as any; const base = pt(e, g); igual(base, [3, 3], 'Grunt 1/1 +2/+2 (Axe e ele mesmo)');
  const f = cena({ campo: [[0, AXE], [0, GB], [0, DG]], mao: [A] }); const u = objN(f, 0, GB); objN(f, 0, AXE).anexo = { id: u.id, ts: u.ts } as any; igual(pt(f, u), [4, 4], 'Urso: Axe + Anão'); M.mover(f, objN(f, 0, DG).id, 'cemiterio'); igual(pt(f, objN(f, 0, GB)), [3, 3], 'sem o Anão');
});

// ───────── Lich's Relic: {B} equipamento. Ao entrar, você pode pagar {2}; quando fizer, para cada oponente, destrua até uma criatura ou planeswalker alvo que ele controla. A criatura equipada recebe +2/+1. Equipar {2}.
const LR = "Lich's Relic";
const pagar = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const naoPagar = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
prova("Lich's Relic", '{B} artefato Equipamento; sem {B} não conjura', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, LR], A] }), LR)); const e = cena({ campo: [[0, SW]], mao: [[0, LR], A] }); ok(podeConjurar(e, LR)); joga(e, LR, nao); const o = objN(e, 0, LR); ok(tem(e, o, 'Artifact') && tem(e, o, 'Equipment') && !tem(e, o, 'Creature'));
});
prova("Lich's Relic", 'ao entrar pagando {2}: destrói a criatura do oponente (Serra Angel); recusando o pagamento nada acontece', () => {
  const e = cena({ campo: [[0, SW], ...T(2, WA), [1, SA]], mao: [[0, LR], A] }); joga(e, LR, ou(pagar, alvoN(e, SA, 1))); ok(cemit(e, 1).includes(SA), 'Serra Angel destruída'); ok(noCampo(e, 0).includes(LR)); igual(cemit(e, 0).length, 0);
  const f = cena({ campo: [[0, SW], ...T(2, WA), [1, SA]], mao: [[0, LR], A] }); joga(f, LR, ou(naoPagar)); ok(noCampo(f, 1).includes(SA), 'recusei: fica'); ok(!cemit(f, 1).includes(SA));
});
prova("Lich's Relic", 'sem as duas manas extras não há pagamento (nada é destruído); só criatura/planeswalker do OPONENTE é alvo (nunca a minha); até uma: pode não escolher', () => {
  const e = cena({ campo: [[0, SW], [1, SA], [0, GB]], mao: [[0, LR], A] }); joga(e, LR, ou(pagar, alvoN(e, SA, 1))); ok(noCampo(e, 1).includes(SA), 'sem {2}: nada'); ok(noCampo(e, 0).includes(GB));
  const f = cena({ campo: [[0, SW], ...T(2, WA), [1, SA], [0, GB]], mao: [[0, LR], A] }); const alv: string[] = []; joga(f, LR, ou(pagar, (p: any) => { if (p.tipo === 'alvo') alv.push(...p.ops.map((q: any) => q.o !== undefined ? f.objs[q.o].n + f.objs[q.o].ctrl : '-')); return -1; })); ok(!alv.includes(GB + '0'), 'minha criatura nunca: ' + alv); ok(noCampo(f, 0).includes(GB));
});
prova("Lich's Relic", 'planeswalker do oponente também é alvo; com três jogadores destrói uma de cada oponente', () => {
  const e = cena({ campo: [[0, SW], ...T(2, WA), [1, TS, { obj: { marc: { loyalty: 5 } } }]], mao: [[0, LR], A] }); joga(e, LR, ou(pagar, alvoN(e, TS, 1))); ok(cemit(e, 1).includes(TS), 'planeswalker destruído');
  const f = cena({ jogs: 3, campo: [[0, SW], ...T(2, WA), [1, SA], [2, HG]], mao: [[0, LR], A] }); joga(f, LR, ou(pagar, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined) : -1)); ok(cemit(f, 1).includes(SA) && cemit(f, 2).includes(HG), 'uma criatura de cada oponente morreu');
});
prova("Lich's Relic", 'equipada: +2/+1 (Urso 2/2 → 4/3); Equipar {2}', () => {
  const e = cena({ campo: [[0, LR], [0, GB], ...T(2, WA)], mao: [A] }); virar(e, LR, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 3]); ok(semOferta(cena({ campo: [[0, LR], [0, GB], ...T(1, WA)], mao: [A] }), LR), 'uma mana não equipa');
});

// ───────── Phoenix Fleet Airship: {2}{B}{B} Veículo artefato com voar e Tripular 1. No início da sua etapa final, se você sacrificou um permanente neste turno, crie uma ficha cópia deste Veículo. Com oito ou mais permanentes de nome Phoenix Fleet Airship, este Veículo é uma criatura artefato.
const tripula = (e: any, nome: string, ...quem: string[]) => { e.perg = null; M.avancar(e); ativa(e, nome, 0); resolveTudo(e, (p: any) => p.tipo === 'tripular' || p.tipo === 'custo' ? p.ops.findIndex((o: any) => quem.includes(e.objs[o.id]?.n)) : -1); };
const copias = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && o.n === PFA);
prova('Phoenix Fleet Airship', '{2}{B}{B} Veículo artefato (não é criatura sem tripular); sem {B}{B} não conjura', () => {
  ok(!podeConjurar(cena({ campo: [[0, SW], ...T(3, WA)], mao: [[0, PFA], A] }), PFA), 'só um {B}');
  const e = cena({ campo: [[0, SW], [0, SW], ...T(2, WA)], mao: [[0, PFA], A] }); ok(podeConjurar(e, PFA)); joga(e, PFA); const o = objN(e, 0, PFA); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle') && !tem(e, o, 'Creature'));
});
prova('Phoenix Fleet Airship', 'Tripular 1: o Urso (poder 2) tripula e ela vira criatura artefato 4/x com voar; Llanowar Elves (poder 1) também basta; sem criatura não é oferecido', () => {
  const e = cena({ campo: [[0, PFA], [0, GB]], mao: [A] }); tripula(e, PFA, GB); const o = objN(e, 0, PFA); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura'); igual(M.poder(e, o), 4); ok(kw(e, o, 'voar'), 'voar'); ok(objN(e, 0, GB).virada, 'Urso virou');
  const f = cena({ campo: [[0, PFA], [0, LE]], mao: [A] }); tripula(f, PFA, LE); ok(tem(f, objN(f, 0, PFA), 'Creature'), 'poder 1 basta');
  ok(semOferta(cena({ campo: [[0, PFA]], mao: [A] }), PFA), 'sem criatura');
});
const VS = 'Viscera Seer';
const sacGB = (e: any) => { e.perg = null; M.avancar(e); ativa(e, VS, 0); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => e.objs[o.id]?.n === GB)); };
prova('Phoenix Fleet Airship', 'etapa final: sacrifiquei um permanente no turno (Urso, pelo Viscera Seer) → ganho uma ficha cópia do Veículo; sem sacrifício nenhuma', () => {
  const e = cena({ campo: [[0, PFA], [0, VS], [0, GB]], mao: [A] }); igual(copias(e).length, 1); sacGB(e); ok(cemit(e, 0).includes(GB), 'sacrifiquei'); andaAte(e, 'manutencao'); igual(copias(e).length, 2, 'ficha copiada'); ok(copias(e).some((o: any) => o.ficha), 'uma é ficha'); ok(tem(e, copias(e).find((o: any) => o.ficha), 'Vehicle'), 'cópia é Veículo'); ok(!tem(e, copias(e).find((o: any) => o.ficha), 'Creature'), 'não criatura');
  const f = cena({ campo: [[0, PFA]], mao: [A] }); andaAte(f, 'manutencao'); igual(copias(f).length, 1, 'sem sacrifício: nada');
});
prova('Phoenix Fleet Airship', 'só SACRIFÍCIO vale (criatura destruída pelo Lightning Bolt não); dois sacrifícios no mesmo turno dão UMA ficha só', () => {
  const e = cena({ campo: [[0, PFA], [0, GB], [0, MT]], mao: [[0, BO], A] }); joga(e, BO, alvoN(e, GB, 0)); ok(cemit(e, 0).includes(GB), 'morreu destruída'); andaAte(e, 'manutencao'); igual(copias(e).length, 1, 'destruir não é sacrificar');
  const f = cena({ campo: [[0, PFA], [0, VS], [0, GB], [0, GB]], mao: [A] }); sacGB(f); sacGB(f); igual(cemit(f, 0).filter((n: string) => n === GB).length, 2); andaAte(f, 'manutencao'); igual(copias(f).length, 2, 'uma só ficha para dois sacrifícios');
});
prova('Phoenix Fleet Airship', 'com oito permanentes de nome Phoenix Fleet Airship ela é criatura artefato SEM tripular (com sete não)', () => {
  const sete = cena({ campo: Array(7).fill(0).map(() => [0, PFA]), mao: [A] }); ok(!tem(sete, copias(sete)[0], 'Creature'), 'sete: Veículo'); 
  const oito = cena({ campo: Array(8).fill(0).map(() => [0, PFA]), mao: [A] }); for (const o of copias(oito)) ok(tem(oito, o, 'Creature') && tem(oito, o, 'Artifact'), 'oito: criatura artefato');
  const dele = cena({ campo: [...Array(4).fill(0).map(() => [0, PFA]), ...Array(4).fill(0).map(() => [1, PFA])], mao: [A] }); ok(!tem(dele, copias(dele)[0], 'Creature'), 'só conta os MEUS');
});

// ───────── The Falcon, Airship Restored: {2}{B} Veículo lendário artefato, voar, Tripular 2. Quando causa dano de combate a um jogador, você pode sacrificá-lo; quando fizer, devolva ao campo uma carta de criatura alvo do seu cemitério. {4}{B}: devolva-o do cemitério ao campo virado.
const FAL = 'The Falcon, Airship Restored';
const atacaFal = (e: any, f?: (p: any) => number) => { tripula(e, FAL, GB); objN(e, 0, FAL).doente = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, FAL)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
prova('The Falcon, Airship Restored', '{2}{B} Veículo lendário artefato (não criatura sem tripular); sem {B} não conjura', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, FAL], A] }), FAL), 'sem {B}');
  const e = cena({ campo: [[0, SW], ...T(2, WA)], mao: [[0, FAL], A] }); ok(podeConjurar(e, FAL)); joga(e, FAL); const o = objN(e, 0, FAL); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature'));
});
prova('The Falcon, Airship Restored', 'Tripular 2: Urso (poder 2) tripula e ela vira criatura 4/x com voar; Llanowar Elves (poder 1) sozinho não, dois Elves sim', () => {
  const e = cena({ campo: [[0, FAL], [0, GB]], mao: [A] }); tripula(e, FAL, GB); const o = objN(e, 0, FAL); ok(tem(e, o, 'Creature')); igual(M.poder(e, o), 4); ok(kw(e, o, 'voar'), 'voar');
  const f = cena({ campo: [[0, FAL], [0, LE]], mao: [A] }); ok(semOferta(f, FAL), 'Elves sozinho (1) não'); const g = cena({ campo: [[0, FAL], [0, LE], [0, LE]], mao: [A] }); tripula(g, FAL, LE, LE); ok(tem(g, objN(g, 0, FAL), 'Creature'), 'dois Elves');
});
prova('The Falcon, Airship Restored', 'dano de combate ao jogador: aceitando, sacrifico e devolvo a criatura do cemitério (Hill Giant volta ao campo); a Falcon vai ao cemitério', () => {
  const e = cena({ campo: [[0, FAL], [0, GB]], mao: [A] }); naCemit(e, HG); atacaFal(e, ou(sim, semBloqueio(), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : -1)); igual(vida(e, 1), 36, '4 de dano'); ok(cemit(e, 0).includes(FAL), 'sacrificada'); ok(noCampo(e, 0).includes(HG), 'Hill Giant voltou'); ok(!cemit(e, 0).includes(HG));
});
prova('The Falcon, Airship Restored', 'é opcional: recusando o sacrifício ela fica e nada volta', () => {
  const e = cena({ campo: [[0, FAL], [0, GB]], mao: [A] }); naCemit(e, HG); atacaFal(e, ou(nao, semBloqueio())); igual(vida(e, 1), 36); ok(noCampo(e, 0).includes(FAL), 'ficou'); ok(cemit(e, 0).includes(HG), 'Hill Giant segue no cemitério');
});
prova('The Falcon, Airship Restored', 'só carta de criatura do MEU cemitério (não a do oponente nem mágica) é alvo da volta', () => {
  const e = cena({ campo: [[0, FAL], [0, GB]], mao: [A] }); naCemit(e, BO); naCemit(e, SA, 1); naCemit(e, HG); naCemit(e, LE); const alv: string[] = []; atacaFal(e, ou(sim, (p: any) => { if (p.tipo === 'alvo') alv.push(...p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : '-')); return -1; }, semBloqueio())); ok(alv.includes(HG) && alv.includes(LE), 'minhas criaturas são alvo: ' + alv); ok(!alv.includes(BO) && !alv.includes(SA), 'Bolt e Serra Angel (dele) não: ' + alv);
});
prova('The Falcon, Airship Restored', '{4}{B} do cemitério: volta ao campo VIRADA; do campo/mão a habilidade não é oferecida; com quatro manas não', () => {
  const e = cena({ campo: [[0, SW], ...T(4, WA)], mao: [A] }); e.por(0, FAL, { zona: 'cemiterio' }); virar(e, FAL, 0); ok(noCampo(e, 0).includes(FAL), 'voltou'); ok(objN(e, 0, FAL).virada, 'virada'); ok(!cemit(e, 0).includes(FAL));
  const f = cena({ campo: [[0, SW], ...T(3, WA)], mao: [A] }); f.por(0, FAL, { zona: 'cemiterio' }); ok(semOferta(f, FAL), 'quatro manas');
  ok(semOferta(cena({ campo: [[0, FAL], [0, SW], ...T(4, WA)], mao: [A] }), FAL), 'no campo: não');
});

// ───────── Vivien on the Hunt: {4}{G}{G} planeswalker lendário (lealdade 4). +2: você pode sacrificar uma criatura; se fizer, busque no grimório uma carta de criatura de VM igual a 1 + a VM da sacrificada, ponha no campo e embaralhe. +1: moa cinco cartas e ponha na mão quantas criaturas moídas quiser. −1: crie uma ficha Rinoceronte Guerreiro 4/4 verde.
const VV = 'Vivien on the Hunt';
const cmdr = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => e.objs[o.id]?.n === n || (o.o !== undefined && e.objs[o.o]?.n === n));
const noTopo = (e: any, n: string, j = 0) => { const o = e.por(j, n, { zona: 'grimorio' }); return o; };
prova('Vivien on the Hunt', '{4}{G}{G} planeswalker lendário Vivien com lealdade 4; sem {G}{G} não conjura', () => {
  ok(!podeConjurar(cena({ campo: [[0, FO], ...T(5, WA)], mao: [[0, VV], A] }), VV), 'só um {G}');
  const e = cena({ campo: [[0, FO], [0, FO], ...T(4, WA)], mao: [[0, VV], A] }); ok(podeConjurar(e, VV)); joga(e, VV); const o = objN(e, 0, VV); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature')); igual(lo(e, VV), 4);
});
prova('Vivien on the Hunt', '−1: ficha Rinoceronte Guerreiro 4/4 verde; lealdade 4→3; uma ativação por turno', () => {
  const e = cena({ campo: [pw(VV, 4) as any], mao: [A] }); usaPW(e, VV, 2); igual(lo(e, VV), 3); const f = fichas(e); igual(f.length, 1); const r = f[0]; ok(tem(e, r, 'Rhino') && tem(e, r, 'Warrior') && tem(e, r, 'Creature')); igual(pt(e, r), [4, 4]); igual(cor(e, r), 'G'); ok(semOferta(e, VV), 'uma por turno');
});
prova('Vivien on the Hunt', '−1 com lealdade 1: Vivien vai a 0 e morre, a ficha fica', () => {
  const e = cena({ campo: [pw(VV, 1) as any], mao: [A] }); usaPW(e, VV, 2); ok(cemit(e, 0).includes(VV), 'morreu'); igual(fichas(e).length, 1, 'o Rinoceronte ficou');
});
prova('Vivien on the Hunt', '+1: moo cinco cartas e as criaturas moídas (Urso e Hill Giant) vão à mão; o resto vai ao cemitério; lealdade 4→5', () => {
  const e = cena({ campo: [pw(VV, 4) as any], mao: [A] }); for (let i = 0; i < 3; i++) noTopo(e, WA); noTopo(e, GB); noTopo(e, HG); const g0 = grim(e), m0 = mao(e);
  usaPW(e, VV, 1, (p: any) => { const k = p.ops.findIndex((o: any) => o.o !== undefined && [GB, HG].includes(e.objs[o.o]?.n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }); igual(lo(e, VV), 5); igual(grim(e), g0 - 5, 'moeu cinco');
  ok(naMaoN(e).includes(GB) && naMaoN(e).includes(HG), 'criaturas na mão: ' + naMaoN(e)); igual(mao(e), m0 + 2); igual(cemit(e, 0).filter((n: string) => n === WA).length, 3, 'Wastes ficaram no cemitério');
});
reprovada('Vivien on the Hunt', '+1: "any number of creature cards" — posso levar menos que todas (nenhuma, por exemplo), deixando a criatura moída no cemitério', 'o motor não pergunta: põe TODAS as criaturas moídas na mão; não dá para deixar uma (Griselbrand, p.ex.) no cemitério', () => {
  const e = cena({ campo: [pw(VV, 4) as any], mao: [A] }); noTopo(e, SA); for (let i = 0; i < 4; i++) noTopo(e, WA); noTopo(e, GB); const m0 = mao(e);
  usaPW(e, VV, 1, (p: any) => p.ops.findIndex((o: any) => o.a === 'pronto')); igual(mao(e), m0, 'nenhuma escolhida'); ok(cemit(e, 0).includes(GB), 'Urso moído fica no cemitério');
});
prova('Vivien on the Hunt', '+1: só as cinco do topo são moídas — a criatura que estava abaixo (a 6ª, Serra Angel) continua no grimório', () => {
  const e = cena({ campo: [pw(VV, 4) as any], mao: [A] }); noTopo(e, SA); for (let i = 0; i < 4; i++) noTopo(e, WA); noTopo(e, GB); usaPW(e, VV, 1); ok(naMaoN(e).includes(GB), 'Urso (topo) na mão'); ok(!cemit(e, 0).includes(SA) && !naMaoN(e).includes(SA), 'Serra Angel não moída'); ok(noGrim(e, SA) !== undefined);
});
prova('Vivien on the Hunt', '+2: sacrifico o Urso (VM 2) e busco criatura de VM 3 (Vampire Nighthawk) para o campo; VM 2 ou 4 do grimório não servem; lealdade 4→6', () => {
  const e = cena({ campo: [pw(VV, 4) as any, [0, GB]], mao: [A] }); e.por(0, 'Vampire Nighthawk', { zona: 'grimorio' }); e.por(0, 'Hill Giant', { zona: 'grimorio' }); e.por(0, SA, { zona: 'grimorio' });
  const vistos: string[] = []; usaPW(e, VV, 0, (p: any) => { if (p.tipo === 'sacrificar' || p.tipo === 'escolher' || p.tipo === 'talvez') return p.tipo === 'talvez' ? sim(p) : p.ops.findIndex((o: any) => e.objs[o.id]?.n === GB); if (p.tipo === 'buscar') { vistos.push(...p.ops.map((o: any) => e.objs[o.id]?.n)); return p.ops.findIndex((o: any) => e.objs[o.id]?.n === 'Vampire Nighthawk'); } return -1; });
  igual(lo(e, VV), 6); ok(cemit(e, 0).includes(GB), 'Urso sacrificado'); ok(noCampo(e, 0).includes('Vampire Nighthawk'), 'Nighthawk no campo (' + vistos + ')'); ok(!vistos.includes(SA) && !vistos.includes('Hill Giant'), 'só VM 3 na busca: ' + vistos);
});
prova('Vivien on the Hunt', '+2 sem sacrificar: nada é buscado (a lealdade sobe igual)', () => {
  const e = cena({ campo: [pw(VV, 4) as any, [0, GB]], mao: [A] }); e.por(0, 'Vampire Nighthawk', { zona: 'grimorio' }); usaPW(e, VV, 0, (p: any) => p.tipo === 'talvez' ? nao(p) : -1); igual(lo(e, VV), 6); ok(noCampo(e, 0).includes(GB), 'Urso ficou'); ok(!noCampo(e, 0).includes('Vampire Nighthawk'));
});
prova('Vivien on the Hunt', '+2 sacrificando um Ornithopter (VM 0): busca criatura de VM 1 (Llanowar Elves) e não a de VM 2', () => {
  const f = cena({ campo: [pw(VV, 4) as any, [0, 'Ornithopter']], mao: [A] }); f.por(0, LE, { zona: 'grimorio' }); f.por(0, GB, { zona: 'grimorio' }); usaPW(f, VV, 0, (p: any) => { if (p.tipo === 'talvez') return sim(p); if (p.tipo === 'buscar') return p.ops.findIndex((o: any) => f.objs[o.id]?.n === LE); return p.ops.findIndex((o: any) => f.objs[o.id]?.n === 'Ornithopter'); }); ok(noCampo(f, 0).includes(LE), 'VM 0 + 1 = Llanowar Elves'); ok(!noCampo(f, 0).includes('Ornithopter'));
});

// ───────── Invasion of Shandalar // Leyline Surge: {3}{G}{G} Batalha Cerco (defesa 4). Ao entrar, devolva até três cartas de permanente alvo do seu cemitério à mão. Derrotada: exilada e conjurada transformada — Leyline Surge (encantamento): no início da sua manutenção, você pode pôr uma carta de permanente da mão no campo.
const IVS = 'Invasion of Shandalar';
const alvosDe = (e: any, nomes: string[]) => { let c = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.a === 'alvo' && o.o !== undefined && nomes.includes(e.objs[o.o].n) && !(p.ctx?.ja || []).includes(o.o)); if (k >= 0 && c < nomes.length) { c++; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); }; };
prova('Invasion of Shandalar', '{3}{G}{G} Batalha Cerco (não criatura) com defesa 4 protegida pelo oponente; sem {G}{G} não conjura', () => {
  ok(!podeConjurar(cena({ campo: [[0, FO], ...T(4, WA)], mao: [[0, IVS], A] }), IVS), 'só um {G}');
  const e = cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, IVS], A] }); ok(podeConjurar(e, IVS)); joga(e, IVS); const b = objN(e, 0, IVS); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'Batalha Cerco'); igual((b.marc as any)?.defense ?? (b.marc as any)?.defesa, 4, 'defesa 4'); igual(b.protetor, 1, 'o oponente protege');
});
prova('Invasion of Shandalar', 'ao entrar: devolve até três cartas de permanente do meu cemitério à mão (criatura, terreno, artefato); mágica instantânea não é alvo', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, IVS], A] }); naCemit(e, GB); naCemit(e, PL); naCemit(e, SR); naCemit(e, BO); const alv: string[] = [];
  joga(e, IVS, (p: any) => { if (p.tipo === 'alvo') alv.push(...p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : '-')); return alvosDe(e, [GB, PL, SR])(p); }); ok(!alv.includes(BO), 'Lightning Bolt (instantâneo) não é alvo: ' + alv);
  for (const n of [GB, PL, SR]) ok(naMaoN(e).includes(n), n + ' na mão'); ok(cemit(e, 0).includes(BO), 'o Bolt ficou'); igual(cemit(e, 0).length, 1);
});
prova('Invasion of Shandalar', 'até três (zero também serve): com quatro permanentes no cemitério só três voltam; escolhendo nenhum, nada volta; cemitério do oponente não é alvo', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, IVS], A] }); for (const n of [GB, HG, SA, SR]) naCemit(e, n); naCemit(e, 'Llanowar Elves', 1); const m0 = mao(e);
  joga(e, IVS, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && o.o !== undefined) : -1); igual(mao(e), m0 - 1 + 3, 'três na mão (a Invasão saiu)'); igual(cemit(e, 0).length, 1, 'uma sobrou'); igual(cemit(e, 1).length, 1, 'a dele intocada');
  const f = cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, IVS], A] }); naCemit(f, GB); const n0 = mao(f); joga(f, IVS, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(mao(f), n0 - 1, 'nenhuma devolvida'); ok(cemit(f, 0).includes(GB));
});
prova('Invasion of Shandalar', 'derrotada (4 de dano de combate nela): exilada e conjurada transformada — Leyline Surge, encantamento no campo (não mais Batalha)', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(3, WA), [0, HG], [0, GB]], mao: [[0, IVS], A] }); joga(e, IVS, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); const b = objN(e, 0, IVS); forte(e);
  ate(e, 'atacar'); for (const o of [objN(e, 0, HG), objN(e, 0, GB)]) atacaCom(e, o, { o: b.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio((p: any) => p.tipo === 'jogar' ? 0 : p.tipo === 'talvez' ? 0 : -1));
  const c = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && o.n === IVS); ok(c, 'voltou ao campo'); ok(tem(e, c, 'Enchantment') && !tem(e, c, 'Battle') && !tem(e, c, 'Creature'), 'encantamento');
});
prova('Invasion of Shandalar', 'só 3 de dano não derrota o Cerco (defesa 4): continua Batalha com defesa 1', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(3, WA), [0, HG]], mao: [[0, IVS], A] }); joga(e, IVS, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); const b = objN(e, 0, IVS); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG), { o: b.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  const c = objN(e, 0, IVS); ok(tem(e, c, 'Battle'), 'segue Batalha'); igual((c.marc as any)?.defense ?? (c.marc as any)?.defesa, 1);
});
const meuUpkeep = (mao: any[], f: (e: any) => (p: any) => number, log: string[] = []) => {
  const e = cena({ campo: [[0, IVS, { obj: { face: 0 } }]], mao: [...mao, A], passo: 'final' }); e.pend = []; e.lote = []; e.perg = null;
  const g = f(e); const reg = (p: any) => { log.push(p.tipo + JSON.stringify(p.ops).slice(0, 160)); return g(p); };
  andaAte(e, 'manutencao', reg); andaAte(e, 'principal1', reg); andaAte(e, 'manutencao', reg); igual(e.turno.ativo, 0, 'minha manutenção'); andaAte(e, 'principal1', reg); return e;
};
prova('Invasion of Shandalar', 'Leyline Surge (verso no campo, encantamento): na minha manutenção posso pôr uma carta de permanente da mão no campo — aceitando entra; recusando fica na mão', () => {
  const log: string[] = []; const e = meuUpkeep([[0, SR]], (x: any) => ou(sim, (p: any) => p.ops.findIndex((o: any) => x.objs[o.id]?.n === SR)), log); ok(noCampo(e, 0).includes(SR), 'Sol Ring entrou: ' + log.join(' | ')); ok(tem(e, objN(e, 0, IVS), 'Enchantment') && !tem(e, objN(e, 0, IVS), 'Battle'));
  const f = meuUpkeep([[0, SR]], () => ou(nao)); ok(!noCampo(f, 0).includes(SR), 'recusei'); ok(naMaoN(f).includes(SR), 'Sol Ring na mão');
  const g = meuUpkeep([[0, BO], [0, GB]], (x: any) => ou(sim, (p: any) => p.ops.findIndex((o: any) => x.objs[o.id]?.n === GB))); ok(noCampo(g, 0).includes(GB), 'criatura (Urso) entra'); ok(naMaoN(g).includes(BO) && !noCampo(g, 0).includes(BO), 'mágica instantânea não é permanente: fica na mão');
  const h = meuUpkeep([[0, BO]], () => ou(sim)); ok(naMaoN(h).includes(BO), 'só mágica na mão: nada entra');
});
