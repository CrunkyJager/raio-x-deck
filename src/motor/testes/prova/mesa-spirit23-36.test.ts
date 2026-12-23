// src/motor/testes/prova/mesa-spirit23-36.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Nautiloid Ship … Heat Shimmer).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, alvoObj, podeConjurar } from './ajuda';
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt', IS = 'Island';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0, n?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && (!n || o.n === n || (M.dadoDe(e, o).sub || []).includes(n)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const paga = (s: boolean) => (p: any) => p.tipo.startsWith('aMenosQue') || p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => s ? (o.a === 'sim' || o.v === true) : (o.a === 'nao' || o.v === false)) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
/** o oponente conjura `nome` no turno dele e eu fico com a prioridade com a mágica na pilha */
const eleConjura = (e: any, nome: string, terreno: string, n: number, alvo: (p: any) => number = () => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 6; g++) M.responder(e, Math.max(0, alvo(e.perg)));
  ok(e.perg && e.perg.j === 0 && e.pilha.length >= 1, 'prioridade minha com a mágica dele na pilha');
};
const alvoPilha = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;

// ── Spell Swindle ──
const SS = 'Spell Swindle';
prova(SS, 'Counter target spell; create X Treasures, X = mana value dela (Gigante dele, vm 4: anulado e quatro Tesouros meus)', () => {
  const e = cena({ campo: terrenos(5, 0, IS) }); e.por(0, SS, { zona: 'mao' }); eleConjura(e, HG, 'Mountain', 4);
  conj(e, SS); resolveTudo(e, alvoPilha(e, HG));
  ok(naZona(e, 1, 'cemiterio').includes(HG), 'anulado'); ok(!noCampo(e, 1).includes(HG)); igual(fichas(e, 0, 'Treasure').length, 4, 'quatro Tesouros'); igual(fichas(e, 1).length, 0, 'nada para ele');
});
prova(SS, 'controle: Bolt (vm 1) dá um Tesouro só', () => {
  const e = cena({ campo: terrenos(5, 0, IS) }); e.por(0, SS, { zona: 'mao' }); eleConjura(e, LB, 'Mountain', 1, alvoJ(0));
  conj(e, SS); resolveTudo(e, alvoPilha(e, LB)); igual(vida(e, 0), 40, 'sem dano'); igual(fichas(e, 0, 'Treasure').length, 1);
});

// ── Ovika, Enigma Goliath ──
const OV = 'Ovika, Enigma Goliath';
prova(OV, 'Flying; Ward—{3}, Pay 3 life (as duas partes)', () => {
  const e = cena({ campo: [[0, OV]] }); const o = objN(e, 0, OV); ok(M.temKw(e, o, 'voar'), 'voa'); ok(M.temKw(e, o, 'resguardo'), 'resguardo'); igual(pt(e, o), [6, 6]);
  const k = (M.dadoDe(e, o).kw || []).find((x: any) => x.k === 'resguardo') as any; igual([k.custo, k.pagar], [{ g: 3 }, { vida: 3 }]);
});
prova(OV, 'resguardo: Murder do oponente sem {3} sobrando é anulada', () => {
  const e = cena({ campo: [[0, OV], ...terrenos(3, 1, 'Swamp')] }); e.por(1, 'Murder', { zona: 'mao' }); e.turno.ativo = 1; M.avancar(e);
  conj(e, 'Murder'); alvoObj(e, OV); resolveTudo(e, ou(alvoJ(1), paga(true)));
  ok(noCampo(e, 0).includes(OV), 'não pôde pagar: anulada'); ok(naZona(e, 1, 'cemiterio').includes('Murder'));
});
prova(OV, 'mágica não-criatura minha: X fichas Goblin Phyrexiano 1/1 vermelhas com ímpeto até o fim do turno (Mind Stone, vm 2: duas)', () => {
  const e = cena({ campo: [[0, OV], ...terrenos(2, 0, 'Mountain')], mao: [[0, 'Mind Stone']] }); joga(e, 'Mind Stone');
  const g = fichas(e, 0, 'Goblin'); igual(g.length, 2, 'duas'); ok(g.every((o: any) => pt(e, o)[0] === 1 && pt(e, o)[1] === 1), '1/1');
  ok(M.coresEntre(e, [g[0]]).includes('R'), 'vermelha'); ok((M.dadoDe(e, g[0]).sub || []).includes('Phyrexian'), 'Phyrexian'); ok(g.every((o: any) => M.temKw(e, o, 'pressa')), 'ímpeto');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(!M.temKw(e, fichas(e, 0, 'Goblin')[0], 'pressa'), 'até o fim do turno');
});
prova(OV, 'controle: mágica de criatura não dispara; mágica do oponente também não', () => {
  const e = cena({ campo: [[0, OV], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); joga(e, GB); igual(fichas(e, 0).length, 0, 'criatura');
  const f = cena({ campo: [[0, OV], [0, IS]], mao: [[0, 'Opt']] }); eleConjura(f, LB, 'Mountain', 1, alvoJ(0)); resolveTudo(f); igual(fichas(f, 0).length + fichas(f, 1).length, 0, 'do oponente');
});

// ── Grove of the Burnwillows ──
const GR = 'Grove of the Burnwillows';
const fonte = (e: any, n: string, k: number) => M.fontesDeMana(e, 0).find((x: any) => x.id === objN(e, 0, n).id && x.k === k);
prova(GR, '{T}: Add {C} (paga o Memnite; sozinha não paga o Llanowar pelo {C})', () => {
  const e = cena({ campo: [[0, GR]] }); const fc = fonte(e, GR, 0); ok(fc && fc.pacotes.some((p: any) => p.C === 1), '{C}');
  ok(podeConjurar(cena({ campo: [[0, GR]], mao: [[0, 'Memnite'], [0, 'Opt']] }), 'Memnite'), 'Memnite');
});
prova(GR, '{T}: Add {R} or {G} (paga o Llanowar Elves; azul não); a vida dos oponentes está em falta', () => {
  const e = cena({ campo: [[0, GR]] }); const fo = fonte(e, GR, 1); ok(fo, 'é fonte'); ok(fo.pacotes.some((p: any) => p.R === 1), '{R}'); ok(fo.pacotes.some((p: any) => p.G === 1), '{G}'); ok(!fo.pacotes.some((p: any) => p.U || p.W || p.B), 'só R ou G');
  ok(podeConjurar(cena({ campo: [[0, GR]], mao: [[0, 'Llanowar Elves']] }), 'Llanowar Elves'), 'verde');
  ok(!podeConjurar(cena({ campo: [[0, GR]], mao: [[0, 'Opt']] }), 'Opt'), 'controle: azul não');
});

// ── Chain of Smog ──
const CS = 'Chain of Smog';
prova(CS, 'Target player discards two cards (o oponente descarta 2)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, CS], [1, GB], [1, HG], [1, LB]] }); const m1 = mao(e, 1);
  joga(e, CS, ou(alvoJ(1), paga(false))); igual(mao(e, 1), m1 - 2, 'dois'); igual(naZona(e, 1, 'cemiterio').length, 2); ok(naZona(e, 0, 'cemiterio').includes(CS));
});
// ── Decisive Denial ──
const DD = 'Decisive Denial';
prova(DD, 'modo 1: minha criatura luta com uma que não controlo (Gigante 3/3 mata o Urso, leva 2)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, IS], [0, HG], [1, GB]], mao: [[0, DD]] });
  joga(e, DD, ou(modo(0), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (e.objs[o.o].ctrl === 0 ? HG : GB)) : -1));
  ok(!noCampo(e, 1).includes(GB), 'Urso morreu'); igual(objN(e, 0, HG).dano, 2, 'o Gigante levou 2');
});
prova(DD, 'modo 2: anula mágica não-criatura a menos que pague {3} (Bolt dele sem mana: anulado)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, IS]] }); e.por(0, DD, { zona: 'mao' }); eleConjura(e, LB, 'Mountain', 1, alvoJ(0));
  conj(e, DD); resolveTudo(e, ou(modo(1), alvoPilha(e, LB), paga(false))); igual(vida(e, 0), 40, 'sem dano'); ok(naZona(e, 1, 'cemiterio').includes(LB));
});
prova(DD, 'controle: mágica de criatura não é alvo do modo 2', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, IS], [0, IS]], mao: [[0, 'Opt']] }); e.por(0, DD, { zona: 'mao' }); eleConjura(e, HG, 'Mountain', 4);
  const a = M.carta(DD).alvos.find((x: any) => x.modo === 1); const ids = M.alvosPossiveis(e, a, { voce: 0, este: -1 }).map((x: any) => x.o);
  ok(!ids.some((i: number) => e.objs[i]?.n === HG), 'o Gigante na pilha não');
});

// ── Heat Shimmer ──
const HS = 'Heat Shimmer';
prova(HS, 'ficha cópia de criatura alvo (até a do oponente) com ímpeto; no início do final é exilada', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), [1, HG]], mao: [[0, HS]], passo: 'principal2' }); joga(e, HS, alvoN(e, HG, 1));
  const c = fichas(e, 0, HG); igual(c.length, 1, 'cópia minha'); igual(pt(e, c[0]), [3, 3]); ok(M.temKw(e, c[0], 'pressa'), 'ímpeto');
  andaAte(e, 'final'); andaAte(e, 'limpeza'); igual(fichas(e, 0).length, 0, 'exilada no final'); ok(noCampo(e, 1).includes(HG), 'o original fica');
});
