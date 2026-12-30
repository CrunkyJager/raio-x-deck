// src/motor/testes/prova/mesa-lote140.test.ts — T69 lote 140: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Fecundity a Jace, the Perfected Mind).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const pronto = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const modo = (k: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === k) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const semAtaque = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaConj = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const nAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length : 0; };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', SR = 'Sol Ring', LB = 'Lightning Bolt', LE = 'Llanowar Elves';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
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
const oponenteAtiva = (e: any, nome: string, f = (_p: any) => -1) => {
  e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'o oponente ativou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
};
const resolvePilhaPassando = (e: any) => { for (let g = 0; e.pilha.length && e.perg && g < 20; g++) respE(e, (o: any) => o.a === 'passar'); };
/** começa o turno do oponente e devolve a prioridade a mim (principal1 dele) */
const turnoDele = (cfg: any) => { const e = cena({ ...cfg, passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); e.perg = null; M.avancar(e); for (let g = 0; g < 10 && e.perg && e.perg.j !== 0; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); ok(e.perg && e.perg.j === 0, 'prioridade minha'); return e; };
const lo = (e: any, n: string) => (objN(e, 0, n).marc as any)?.loyalty;
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const BO = 'Lightning Bolt', BP = 'Birds of Paradise', DV = 'Divination';
const semAlvo = (_p: any) => -1;
/** a terra anima: {custo} e resolve */
const animaTerra = (e: any, n: string) => { virar(e, n, 0); resolveTudo(e); };
const semOferta = (e: any, n: string) => { e.perg = null; M.avancar(e); return !(e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n)); };

// ───────── Elfsworn Giant: {3}{G}{G} 5/3 Gigante; alcance; Landfall — ao entrar terreno seu, cria ficha 1/1 verde Elfo Guerreiro.
const faseada = (e: any, n: string, j = 0) => Object.values(e.objs).some((x: any) => x.n === n && x.dono === j && x.zona === 'faseado');
const leal = (o: any) => (o.marc as any)?.loyalty ?? o.leal ?? 0;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const pagaSim = (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1;
const topoNo = (e: any, ...nomes: string[]) => { for (const n of nomes) e.por(0, n, { zona: 'grimorio' }); };   // o último fica no topo
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const esperaMeuTurno = (e: any) => { const n0 = e.turno.n; for (let g = 0; g < 8 && !(e.turno.ativo === 0 && e.turno.n > n0); g++) { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); } };
const habilK = (e: any, nome: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); const { passo, n } = e.turno; const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && (o.k ?? 0) === k && e.objs[o.id].n === nome); ok(i >= 0, 'habilidade ' + k + ' de ' + nome + ' não oferecida: ' + JSON.stringify(e.perg.ops).slice(0, 300)); M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== n); resolveTudo(e, f); };

// ───────── Fecundity: {2}{G} encantamento; sempre que uma criatura morre, o controlador dela pode comprar uma carta.
const FE = 'Fecundity';
prova('Fecundity', 'encantamento {2}{G}: com dois terrenos não conjura, com três sim', () => {
  const e = cena({ campo: [...T(1, FO), ...T(1, WA)], mao: [[0, FE], A] }); ok(!podeConjurar(e, FE), 'dois terrenos'); const f = cena({ campo: [...T(1, FO), ...T(2, WA)], mao: [[0, FE], A] }); ok(podeConjurar(f, FE), 'três'); joga(f, FE); const o = objN(f, 0, FE); ok(tem(f, o, 'Enchantment') && !tem(f, o, 'Creature'));
});
prova('Fecundity', 'minha criatura morre: eu (controlador) posso comprar uma carta; recusando não compro', () => {
  const e = cena({ campo: [[0, FE], [0, GB], ...T(1, MT)], mao: [[0, LB], A] }); const m0 = mao(e); joga(e, LB, ou(alvoN(e, GB, 0), sim)); ok(cemit(e).includes(GB), 'Urso morreu'); igual(mao(e), m0 - 1 + 1, 'Bolt saiu e comprei uma');
  const f = cena({ campo: [[0, FE], [0, GB], ...T(1, MT)], mao: [[0, LB], A] }); const m1 = mao(f); joga(f, LB, ou(alvoN(f, GB, 0), nao)); ok(cemit(f).includes(GB)); igual(mao(f), m1 - 1, 'recusei: nada comprado');
});
prova('Fecundity', 'a criatura do oponente morre: é o CONTROLADOR dela (o oponente) quem pode comprar, não eu', () => {
  const e = cena({ campo: [[0, FE], [1, GB], ...T(1, MT)], mao: [[0, LB], A] }); const m0 = mao(e), o0 = mao(e, 1); joga(e, LB, ou(alvoN(e, GB, 1), sim)); ok(cemit(e, 1).includes(GB), 'morreu'); igual(mao(e), m0 - 1, 'eu não comprei'); igual(mao(e, 1), o0 + 1, 'o oponente comprou');
});
prova('Fecundity', 'só criatura: artefato destruído (Sol Ring) não compra; sem Fecundity em campo a criatura morta não compra', () => {
  const e = cena({ campo: [[0, FE], [0, 'Sol Ring'], ...T(2, FO)], mao: [[0, 'Naturalize'], A] }); const m0 = mao(e); joga(e, 'Naturalize', alvoN(e, 'Sol Ring', 0)); ok(cemit(e).includes('Sol Ring'), 'destruído'); igual(mao(e), m0 - 1, 'sem compra');
  const f = cena({ campo: [[0, GB], ...T(1, MT)], mao: [[0, LB], A] }); const m1 = mao(f); joga(f, LB, alvoN(f, GB, 0)); igual(mao(f), m1 - 1, 'sem Fecundity: sem compra');
});
prova('Fecundity', 'duas criaturas minhas morrendo juntas (Day of Judgment) dão duas chances de comprar', () => {
  const e = cena({ campo: [[0, FE], [0, GB], [0, GB], ...T(4, PL)], mao: [[0, 'Day of Judgment'], A] }); const m0 = mao(e); joga(e, 'Day of Judgment', sim); igual(cemit(e).filter((n: string) => n === GB).length, 2, 'as duas morreram'); igual(mao(e), m0 - 1 + 2, 'comprei duas');
});

// ───────── Haystack: {1}{W} artefato; {2}, {T}: a criatura alvo que você controla sai de fase (até o seu próximo turno).
const HY = 'Haystack';
prova('Haystack', 'artefato {1}{W}, não é criatura', () => {
  const e = cena({ campo: [...T(1, PL), ...T(1, WA)], mao: [[0, HY], A] }); ok(podeConjurar(e, HY)); joga(e, HY); const o = objN(e, 0, HY); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); ok(!podeConjurar(cena({ campo: [...T(1, WA)], mao: [[0, HY], A] }), HY), 'um terreno só não');
});
prova('Haystack', '{2},{T}: minha criatura sai de fase (não está no campo) e o Haystack vira; volta no meu próximo turno', () => {
  const e = cena({ campo: [[0, HY], [0, GB], ...T(2, WA)], mao: [A] }); virar(e, HY, 0, alvoN(e, GB, 0)); ok(faseada(e, GB, 0), 'Urso faseado'); ok(!noCampo(e, 0).includes(GB), 'fora do campo'); ok(virado(e, HY), 'Haystack virou');
  esperaMeuTurno(e); ok(noCampo(e, 0).includes(GB), 'voltou no meu próximo turno'); ok(!faseada(e, GB, 0));
});
prova('Haystack', 'só criatura MINHA é alvo (a do oponente não é oferecida); sem criatura minha, ou com só um mana, ou virado, não é oferecido', () => {
  const e = cena({ campo: [[0, HY], [0, GB], [1, HG], ...T(2, WA)], mao: [A] }); let ops: string[] = []; virar(e, HY, 0, (p: any) => { if (p.tipo === 'alvo') ops = p.ops.map((o: any) => e.objs[o.o]?.n); return alvoN(e, GB, 0)(p); }); ok(!ops.includes(HG), 'a do oponente não é alvo'); ok(faseada(e, GB, 0)); ok(noCampo(e, 1).includes(HG));
  ok(semOferta(cena({ campo: [[0, HY], ...T(2, WA)], mao: [A] }), HY), 'sem criatura minha'); ok(semOferta(cena({ campo: [[0, HY], [0, GB], ...T(1, WA)], mao: [A] }), HY), 'um mana só'); ok(semOferta(cena({ campo: [[0, HY, { virada: true }], [0, GB], ...T(2, WA)], mao: [A] }), HY), 'virado');
});
prova('Haystack', 'em resposta ao Lightning Bolt do oponente: a criatura sai de fase e o Bolt não faz nada (o Urso fica vivo)', () => {
  const e = cena({ campo: [[0, HY], [0, GB], ...T(2, WA)], mao: [A] }); oponenteConjura(e, BO, 1, 'Mountain', alvoN(e, GB, 0)); ativa(e, HY, 0); resolveTudo(e, alvoN(e, GB, 0)); resolvePilhaPassando(e); ok(!cemit(e).includes(GB), 'Urso não morreu'); ok(faseada(e, GB, 0), 'Urso faseado (a salvo)'); ok(cemit(e, 1).includes(BO), 'o Bolt foi ao cemitério dele sem efeito');
});
prova('Haystack', 'o Equipamento ligado à criatura sai de fase junto com ela (Bonesplitter some do campo) e volta com ela no meu próximo turno', () => {
  const e = cena({ campo: [[0, HY], [0, GB], [0, 'Bonesplitter'], ...T(4, WA)], mao: [A] }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Bonesplitter'); resolveTudo(e, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 2], 'equipado: +2/+0');
  virar(e, HY, 0, alvoN(e, GB, 0)); ok(faseada(e, GB, 0) && faseada(e, 'Bonesplitter', 0), 'os dois faseados'); ok(!noCampo(e, 0).includes('Bonesplitter'));
  esperaMeuTurno(e); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes('Bonesplitter'), 'voltaram juntos'); igual(pt(e, objN(e, 0, GB)), [4, 2], 'continua equipado');
});

// ───────── Lessons from Life: {2}{G}{U} mágica de feitiço; compre três cartas; pode pôr um terreno da mão no campo virado.
const LL = 'Lessons from Life';
prova('Lessons from Life', 'feitiço {2}{G}{U}: sem {U} não conjura, com G e U sim', () => {
  const e = cena({ campo: [...T(1, FO), ...T(3, WA)], mao: [[0, LL], A] }); ok(!podeConjurar(e, LL), 'falta U'); const f = cena({ campo: [...T(1, FO), ...T(1, IS), ...T(2, WA)], mao: [[0, LL], A] }); ok(podeConjurar(f, LL)); ok(M.temTipo(f, f.objs[f.jogs[0].zonas.mao.find((id: number) => f.objs[id].n === LL)!], 'Sorcery'));
});
prova('Lessons from Life', 'compra três cartas (recusando o terreno: a mão sobe 3 − 1 carta lançada; o grimório desce 3)', () => {
  const e = cena({ campo: [...T(1, FO), ...T(1, IS), ...T(2, WA)], mao: [[0, LL], A] }); const m0 = mao(e), g0 = grim(e); joga(e, LL, nao); igual(mao(e), m0 - 1 + 3, 'três compradas'); igual(grim(e), g0 - 3); igual(noCampo(e, 0).filter((n: string) => n === WA).length, 2, 'nenhum terreno novo');
});
prova('Lessons from Life', 'terreno da mão (sim): entra VIRADO e só um, mesmo com dois terrenos; recusando (não) nenhum entra', () => {
  const e = cena({ campo: [...T(1, FO), ...T(1, IS), ...T(2, WA)], mao: [[0, LL], [0, PL], [0, PL], A] }); joga(e, LL, sim); igual(noCampo(e, 0).filter((n: string) => n === PL).length, 1, 'um Plains entrou'); ok(virado(e, PL), 'virado'); igual(naZona(e, 0, 'mao').filter((n: string) => n === PL).length, 1, 'um ficou na mão');
  const f = cena({ campo: [...T(1, FO), ...T(1, IS), ...T(2, WA)], mao: [[0, LL], [0, PL], A] }); joga(f, LL, nao); igual(noCampo(f, 0).filter((n: string) => n === PL).length, 0, 'recusei'); ok(naZona(f, 0, 'mao').includes(PL));
});
prova('Lessons from Life', 'o terreno pode vir das cartas compradas (Floresta no topo do grimório vai à mesa) e não conta como jogada de terreno', () => {
  const e = cena({ campo: [...T(1, FO), ...T(1, IS), ...T(2, WA)], mao: [[0, LL], A] }); topoNo(e, FO); const j0 = e.jogs[0].terrenos; const f0 = noCampo(e, 0).filter((n: string) => n === FO).length; joga(e, LL, sim); igual(noCampo(e, 0).filter((n: string) => n === FO).length, f0 + 1, 'Floresta comprada entrou'); igual(e.jogs[0].terrenos, j0, 'não gastou a jogada de terreno do turno');
});

// ───────── Doors of Durin: {3}{R}{G} artefato lendário; sempre que você ataca: vidência 2, pode revelar o topo; se for criatura, entra virada e atacando; até o seu próximo turno ganha atropelar (se controlo Anão) e antimagia (se controlo Elfo).
const DD = 'Doors of Durin', JE = 'Jori En, Ruin Diver', BD = 'Bloodfire Dwarf';
const vigiaTopo = (p: any) => p.tipo === 'videncia' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'topo')) : -1;
const ataquei = (e: any, quem: string[], f: (p: any) => number = semAlvo) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(f, vigiaTopo, semBloqueio())); };
prova('Doors of Durin', 'artefato lendário {3}{R}{G}: com quatro terrenos não conjura, com cinco (R e G) sim', () => {
  const e = cena({ campo: [[0, MT], [0, FO], ...T(2, WA)], mao: [[0, DD], A] }); ok(!podeConjurar(e, DD), 'quatro'); const f = cena({ campo: [[0, MT], [0, FO], ...T(3, WA)], mao: [[0, DD], A] }); ok(podeConjurar(f, DD)); joga(f, DD); const o = objN(f, 0, DD); ok(tem(f, o, 'Artifact') && !tem(f, o, 'Creature') && tem(f, o, 'Legendary'));
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT], ...T(3, WA)], mao: [[0, DD], A] }), DD), 'sem {G} não');
});
prova('Doors of Durin', 'ao atacar: criatura no topo do grimório entra VIRADA e ATACANDO (o oponente leva o dano dela também); a vidência de 2 é oferecida', () => {
  const e = cena({ campo: [[0, DD], [0, GB]], mao: [A] }); topoNo(e, HG); let vigias = 0; ataquei(e, [GB], (p: any) => { if (p.tipo === 'videncia') vigias++; return p.tipo === 'talvez' ? sim(p) : -1; });
  ok(vigias >= 1, 'vidência perguntada: ' + vigias); ok(noCampo(e, 0).includes(HG), 'Hill Giant entrou'); ok(virado(e, HG), 'entrou virado'); igual(vida(e, 1), 40 - 2 - 3, 'dano do Urso (2) + Gigante atacando (3)');
});
prova('Doors of Durin', 'carta que não é criatura no topo (Lightning Bolt) não entra e fica no topo; recusando a revelação a criatura também fica no grimório', () => {
  const e = cena({ campo: [[0, DD], [0, GB]], mao: [A] }); topoNo(e, BO); ataquei(e, [GB], (p: any) => p.tipo === 'talvez' ? sim(p) : -1); ok(!noCampo(e, 0).includes(BO) && !cemit(e).includes(BO), 'Bolt não foi a lugar nenhum'); igual(topo(e), BO, 'continua no topo'); igual(vida(e, 1), 38, 'só o Urso causou dano');
  const f = cena({ campo: [[0, DD], [0, GB]], mao: [A] }); topoNo(f, HG); ataquei(f, [GB], (p: any) => p.tipo === 'talvez' ? nao(p) : -1); ok(!noCampo(f, 0).includes(HG), 'recusei: o Gigante não entrou'); igual(topo(f), HG); igual(vida(f, 1), 38);
});
prova('Doors of Durin', 'sem atacar nada não dispara (nada entra, nenhuma vidência); é uma vez por ataque, não por atacante: dois atacantes só trazem uma criatura', () => {
  const e = cena({ campo: [[0, DD], [0, GB]], mao: [A] }); topoNo(e, HG); let vigias = 0; ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'videncia') vigias++; return -1; }); igual(vigias, 0, 'sem vidência'); ok(!noCampo(e, 0).includes(HG)); igual(topo(e), HG);
  const f = cena({ campo: [[0, DD], [0, GB], [0, LE]], mao: [A] }); topoNo(f, HG, SA); let v2 = 0; ataquei(f, [GB, LE], (p: any) => { if (p.tipo === 'videncia') v2++; return p.tipo === 'talvez' ? sim(p) : -1; }); ok(noCampo(f, 0).includes(SA) && !noCampo(f, 0).includes(HG), 'só a do topo entrou, uma vez'); ok(v2 <= 2, 'uma vidência de 2: ' + v2);
});
prova('Doors of Durin', 'sem Anão nem Elfo a criatura não ganha atropelar nem antimagia; com um Anão (Bloodfire Dwarf) ganha atropelar; com um Elfo (Llanowar Elves) ganha antimagia; com os dois, ambos', () => {
  const sem = cena({ campo: [[0, DD], [0, GB]], mao: [A] }); topoNo(sem, HG); ataquei(sem, [GB], (p: any) => p.tipo === 'talvez' ? sim(p) : -1); const h0 = objN(sem, 0, HG); ok(!kw(sem, h0, 'atropelar') && !kw(sem, h0, 'antimagia'), 'nenhum');
  const an = cena({ campo: [[0, DD], [0, GB], [0, BD]], mao: [A] }); topoNo(an, HG); ataquei(an, [GB], (p: any) => p.tipo === 'talvez' ? sim(p) : -1); ok(kw(an, objN(an, 0, HG), 'atropelar'), 'atropelar com Anão'); ok(!kw(an, objN(an, 0, HG), 'antimagia'), 'sem antimagia');
  const el = cena({ campo: [[0, DD], [0, GB], [0, LE]], mao: [A] }); topoNo(el, HG); ataquei(el, [GB], (p: any) => p.tipo === 'talvez' ? sim(p) : -1); ok(kw(el, objN(el, 0, HG), 'antimagia'), 'antimagia com Elfo'); ok(!kw(el, objN(el, 0, HG), 'atropelar'), 'sem atropelar');
  const dois = cena({ campo: [[0, DD], [0, GB], [0, LE], [0, BD]], mao: [A] }); topoNo(dois, HG); ataquei(dois, [GB], (p: any) => p.tipo === 'talvez' ? sim(p) : -1); ok(kw(dois, objN(dois, 0, HG), 'antimagia') && kw(dois, objN(dois, 0, HG), 'atropelar'), 'os dois');
});
prova('Doors of Durin', 'o efeito dura até o MEU próximo turno (antimagia ainda vale no turno do oponente e some quando o meu turno começa)', () => {
  const e = cena({ campo: [[0, DD], [0, GB], [0, LE]], mao: [A] }); topoNo(e, HG); ataquei(e, [GB], (p: any) => p.tipo === 'talvez' ? sim(p) : -1); const h = objN(e, 0, HG);
  andaAte(e, 'manutencao'); ok(e.turno.ativo === 1, 'turno dele'); ok(kw(e, h, 'antimagia'), 'ainda vale no turno do oponente'); esperaMeuTurno(e); ok(!kw(e, objN(e, 0, HG), 'antimagia'), 'acabou no meu turno');
});

// ───────── Xenagos, the Reveler: {2}{R}{G} planeswalker lendário, lealdade 3. +1: X manas em qualquer combinação de {R} e/ou {G} (X = criaturas minhas). 0: ficha Sátiro 2/2 vermelha e verde com pressa. −6: exila as sete do topo; posso pôr criaturas e/ou terrenos delas no campo.
const XE = 'Xenagos, the Reveler';
prova('Xenagos, the Reveler', 'planeswalker lendário Xenagos {2}{R}{G}, lealdade 3; sem {R} ou sem {G} não conjura', () => {
  const e = cena({ campo: [[0, MT], [0, FO], ...T(2, WA)], mao: [[0, XE], A] }); ok(podeConjurar(e, XE)); joga(e, XE); const o = objN(e, 0, XE); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Xenagos')); igual(leal(o), 3); igual(cor(e, o).replace(/,/g, '').split('').sort().join(''), 'GR');
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT], ...T(2, WA)], mao: [[0, XE], A] }), XE), 'sem {G}');
});
prova('Xenagos, the Reveler', '+1: adiciona X manas {R}/{G}, X = criaturas que controlo (3 criaturas = 3 manas; zero criaturas = nenhuma); lealdade sobe para 4', () => {
  const e = cena({ campo: [pw(XE, 3), [0, GB], [0, GB], [0, LE], [1, HG]], mao: [A] }); habilK(e, XE, 0); igual(leal(objN(e, 0, XE)), 4); const r = e.jogs[0].reserva; igual((r.R || 0) + (r.G || 0), 3, 'três manas R/G (a criatura do oponente não conta)'); igual(Object.keys(r).filter((k: string) => (r as any)[k] > 0 && k !== 'R' && k !== 'G').length, 0, 'só R e G');
  const f = cena({ campo: [pw(XE, 3)], mao: [A] }); habilK(f, XE, 0); igual(leal(objN(f, 0, XE)), 4); igual((f.jogs[0].reserva.R || 0) + (f.jogs[0].reserva.G || 0), 0, 'sem criatura: zero');
});
prova('Xenagos, the Reveler', '+1: a mana serve para pagar algo logo em seguida (Hill Giant {3}{R}: 3 manas do Xenagos + uma Montanha)', () => {
  const e = cena({ campo: [pw(XE, 3), [0, GB], [0, GB], [0, LE]], mao: [A, [0, HG]] }); habilK(e, XE, 0); ok(!podeConjurar(cena({ campo: [[0, GB], [0, GB], [0, LE], [0, MT]], mao: [A, [0, HG]] }), HG), 'controle: uma Montanha só não paga {3}{R}'); const g = cena({ campo: [pw(XE, 3), [0, GB], [0, GB], [0, LE], [0, MT]], mao: [A, [0, HG]] }); habilK(g, XE, 0); ok(podeConjurar(g, HG), '3 manas do Xenagos + Montanha = {3}{R}'); conj(g, HG); resolveTudo(g); ok(noCampo(g, 0).includes(HG));
});
prova('Xenagos, the Reveler', '0: cria uma ficha Sátiro 2/2 vermelha e verde com pressa; lealdade fica em 3', () => {
  const e = cena({ campo: [pw(XE, 3)], mao: [A] }); habilK(e, XE, 1); const f = fichas(e); igual(f.length, 1); ok(tem(e, f[0], 'Satyr') && tem(e, f[0], 'Creature')); igual(pt(e, f[0]), [2, 2]); ok(cor(e, f[0]).includes('R') && cor(e, f[0]).includes('G'), 'vermelha e verde'); ok(kw(e, f[0], 'pressa'), 'pressa'); igual(leal(objN(e, 0, XE)), 3);
  ok(!ofertaAtiv(e, XE), 'só uma habilidade de lealdade por turno: a segunda não é oferecida'); igual(fichas(e).length, 1);
});
prova('Xenagos, the Reveler', '−6: exila as sete do topo e põe TODAS as criaturas e terrenos delas no campo (feitiço fica exilado); só é oferecido com lealdade ≥ 6; Xenagos morre com 0', () => {
  const e = cena({ campo: [pw(XE, 6)], mao: [A] }); topoNo(e, 'Lightning Bolt', GB, FO, HG, 'Shock', MT, SA); const g0 = grim(e); habilK(e, XE, 2, (p: any) => p.tipo === 'talvez' || p.tipo === 'escolha' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'sim')) : -1);
  igual(grim(e), g0 - 7, 'sete saíram do grimório'); for (const n of [GB, HG, SA]) ok(noCampo(e, 0).includes(n), n + ' em campo'); igual(noCampo(e, 0).filter((n: string) => n === FO || n === MT).length, 2, 'os dois terrenos'); ok(exilio(e).includes(BO) && exilio(e).includes('Shock'), 'feitiços ficam exilados'); ok(cemit(e).includes(XE), 'lealdade 0: morreu');
  const f = cena({ campo: [pw(XE, 5)], mao: [A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === XE && o.k === 2), 'com 5 de lealdade o −6 não é oferecido');
});

// ───────── Robe of the Archmagi: {2}{U} equipamento; criatura equipada que causa dano de combate a um jogador: compro tantas cartas. Equipar {4}; Equipar Xamã, Bruxo ou Mago {1}.
const RO = 'Robe of the Archmagi';
prova('Robe of the Archmagi', 'equipamento {2}{U}: sem {U} não conjura', () => {
  const e = cena({ campo: [...T(1, IS), ...T(2, WA)], mao: [[0, RO], A] }); ok(podeConjurar(e, RO)); joga(e, RO); const o = objN(e, 0, RO); ok(tem(e, o, 'Artifact') && tem(e, o, 'Equipment') && !tem(e, o, 'Creature')); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, RO], A] }), RO));
});
prova('Robe of the Archmagi', 'equipar {4} em criatura qualquer: com 3 manas não, com 4 sim; fica ligado à criatura', () => {
  const e = cena({ campo: [[0, RO], [0, GB], ...T(3, WA)], mao: [A] }); ok(semOferta(e, RO), 'três manas não bastam para o Urso'); const f = cena({ campo: [[0, RO], [0, GB], ...T(4, WA)], mao: [A] }); virar(f, RO, 0, alvoN(f, GB, 0)); igual(objN(f, 0, RO).anexo?.id, objN(f, 0, GB).id, 'equipado no Urso');
});
prova('Robe of the Archmagi', 'equipar {1} só em Xamã/Bruxo/Mago: Jori En (Mago) equipa com 1 mana; o Urso não', () => {
  const e = cena({ campo: [[0, RO], [0, JE], ...T(1, WA)], mao: [A] }); ok(!semOferta(e, RO), 'Mago com 1 mana'); virar(e, RO, 0, alvoN(e, JE, 0)); const r = objN(e, 0, RO); igual(r.anexo?.id, objN(e, 0, JE).id, 'Jori En equipado');
  const f = cena({ campo: [[0, RO], [0, GB], ...T(1, WA)], mao: [A] }); ok(semOferta(f, RO), 'Urso com 1 mana: não');
});
prova('Robe of the Archmagi', 'criatura equipada que causa dano de combate ao jogador: compro tantas cartas quanto o dano (Urso 2 = 2; Jori En 2 = 2); sem equipar não compro', () => {
  const g = cena({ campo: [[0, RO], [0, GB], ...T(4, WA)], mao: [A] }); virar(g, RO, 0, alvoN(g, GB, 0)); const m0 = mao(g); ataca(g, [GB]); igual(vida(g, 1), 38); igual(mao(g), m0 + 2, 'comprei duas');
  const h = cena({ campo: [[0, RO], [0, GB], [0, LE]], mao: [A] }); const m1 = mao(h); ataca(h, [GB]); igual(mao(h), m1, 'sem equipar: nada');
});
prova('Robe of the Archmagi', 'bloqueada (dano na criatura) ou dano que não é a jogador não compra; criatura NÃO equipada que causa dano não compra; quantidade acompanha o poder (Hill Giant = 3)', () => {
  const e = cena({ campo: [[0, RO], [0, HG], ...T(4, WA)], mao: [A] }); virar(e, RO, 0, alvoN(e, HG, 0)); const m0 = mao(e); ataca(e, [HG]); igual(vida(e, 1), 37); igual(mao(e), m0 + 3, 'três cartas');
  const f = cena({ campo: [[0, RO], [0, GB], [1, HG], ...T(4, WA)], mao: [A] }); virar(f, RO, 0, alvoN(f, GB, 0)); const m1 = mao(f); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1); igual(mao(f), m1, 'foi bloqueada: não compro');
});

// ───────── Bant Charm: {G}{W}{U} instantâneo; escolha um: destrua artefato alvo / ponha criatura alvo no fundo do grimório do dono / anule mágica instantânea alvo.
const BC = 'Bant Charm';
const trio = [[0, FO], [0, PL], [0, IS]];
const jogaTerrenoF = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const naoPaga = (p: any) => p.tipo === 'aMenosQue' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const sacrifica = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'sacrificar') : -1;
const fundoGrim = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[0]].n; };
prova('Bant Charm', 'instantâneo {G}{W}{U}: precisa dos três; sem {U} não conjura', () => {
  const e = cena({ campo: [...trio, [0, GB]], mao: [[0, BC], A] }); ok(podeConjurar(e, BC), 'com G W U'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, PL], [0, PL], [0, GB]], mao: [[0, BC], A] }), BC), 'sem U'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, IS], [0, IS], [0, GB]], mao: [[0, BC], A] }), BC), 'sem W'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, IS], [0, IS], [0, GB]], mao: [[0, BC], A] }), BC), 'sem G');
  ok(!podeConjurar(cena({ campo: [...trio], mao: [[0, BC], A] }), BC), 'sem nenhum alvo legal (nem artefato, nem criatura, nem instantâneo) não conjura');
});
prova('Bant Charm', 'modo 1: destrói artefato alvo (Sol Ring do oponente; também o meu); criatura sem ser artefato e terreno não são alvos', () => {
  const e = cena({ campo: [...trio, [1, SR], [1, GB], [1, MT]], mao: [[0, BC], A] }); let alvos: string[] = []; joga(e, BC, ou(modo(0), (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.map((o: any) => e.objs[o.o]?.n); return alvoN(e, SR, 1)(p); })); ok(cemit(e, 1).includes(SR), 'Sol Ring destruído'); ok(noCampo(e, 1).includes(GB) && noCampo(e, 1).includes(MT)); ok(!alvos.includes(GB) && !alvos.includes(MT), 'só artefatos: ' + alvos);
  const f = cena({ campo: [...trio, [1, 'Ornithopter']], mao: [[0, BC], A] }); joga(f, BC, ou(modo(0), alvoN(f, 'Ornithopter', 1))); ok(cemit(f, 1).includes('Ornithopter'), 'artefato-criatura também');
});
prova('Bant Charm', 'modo 2: criatura alvo vai para o FUNDO do grimório do DONO (a do oponente no dele; a minha no meu), não ao cemitério', () => {
  const e = cena({ campo: [...trio, [1, HG]], mao: [[0, BC], A] }); const g1 = grim(e, 1); joga(e, BC, ou(modo(1), alvoN(e, HG, 1))); ok(!noCampo(e, 1).includes(HG), 'saiu do campo'); ok(!cemit(e, 1).includes(HG), 'não morreu'); igual(grim(e, 1), g1 + 1, 'grimório dele +1'); igual(fundoGrim(e, 1), HG, 'no fundo');
  const f = cena({ campo: [...trio, [0, GB]], mao: [[0, BC], A] }); const g0 = grim(f); joga(f, BC, ou(modo(1), alvoN(f, GB, 0))); igual(grim(f), g0 + 1); igual(fundoGrim(f), GB, 'a minha também vai ao fundo do meu');
});
prova('Bant Charm', 'modo 3: anula mágica INSTANTÂNEA alvo (Lightning Bolt do oponente é anulado e o alvo não perde vida); feitiço (Divination) não é alvo legal', () => {
  const e = cena({ campo: [...trio, [0, GB]], mao: [[0, BC], A] }); oponenteConjura(e, BO, 1, 'Mountain', alvoN(e, GB, 0)); conj(e, BC); resolveTudo(e, ou(modo(2), alvoN(e, BO)));  resolvePilhaPassando(e); ok(noCampo(e, 0).includes(GB), 'Urso vivo: o Bolt foi anulado'); ok(cemit(e, 1).includes(BO), 'Bolt no cemitério dele');
  const f = cena({ campo: [...trio, [0, GB]], mao: [[0, BC], A] }); oponenteConjura(f, DV, 3, 'Island'); let modos: number[] = []; conj(f, BC); resolveTudo(f, (p: any) => { if (p.tipo === 'modo') { modos = p.ops.map((o: any) => o.m); return p.ops.findIndex((o: any) => o.m === 0); } return -1; }); ok(!modos.includes(2), 'sem instantâneo na pilha o modo 3 não é oferecido: ' + modos);
});
prova('Bant Charm', 'só um modo por mágica: modo 2 não destrói o artefato do mesmo alvo ao mesmo tempo', () => {
  const e = cena({ campo: [...trio, [1, SR], [1, GB]], mao: [[0, BC], A] }); joga(e, BC, ou(modo(1), alvoN(e, GB, 1))); ok(noCampo(e, 1).includes(SR), 'Sol Ring intacto'); ok(!noCampo(e, 1).includes(GB));
});

// ───────── Ancient Animus: {1}{G} instantâneo; marcador +1/+1 na criatura sua alvo se for lendária; depois ela luta com criatura alvo de um oponente.
const AN = 'Ancient Animus';
const animus = (e: any, minha: string, dele: string) => joga(e, AN, ou(alvoN(e, minha, 0), alvoN(e, dele, 1)));
prova('Ancient Animus', 'instantâneo {1}{G}: com só um terreno não, com dois sim', () => {
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, GB], [1, HG]], mao: [[0, AN], A] }), AN), 'um terreno'); ok(podeConjurar(cena({ campo: [[0, FO], [0, WA], [0, GB], [1, HG]], mao: [[0, AN], A] }), AN)); ok(!podeConjurar(cena({ campo: [[0, FO], [0, WA], [1, HG]], mao: [[0, AN], A] }), AN), 'sem criatura minha não há alvo');
});
prova('Ancient Animus', 'criatura LENDÁRIA minha: ganha +1/+1 antes de lutar (Jori En 2/3 → 3/4 mata o Hill Giant 3/3 e sobrevive com 3 de dano)', () => {
  const e = cena({ campo: [[0, FO], [0, WA], [0, JE], [1, HG]], mao: [[0, AN], A] }); animus(e, JE, HG); igual(mais1(objN(e, 0, JE)), 1, 'marcador'); igual(pt(e, objN(e, 0, JE)), [3, 4]); ok(cemit(e, 1).includes(HG), 'o Gigante morreu'); ok(noCampo(e, 0).includes(JE), 'Jori En sobreviveu'); igual(objN(e, 0, JE).dano, 3, '3 de dano marcado');
});
prova('Ancient Animus', 'criatura NÃO lendária minha: sem marcador; luta mesmo assim (Urso 2/2 contra Hill Giant 3/3: o Urso morre, o Gigante fica com 2 de dano)', () => {
  const e = cena({ campo: [[0, FO], [0, WA], [0, GB], [1, HG]], mao: [[0, AN], A] }); animus(e, GB, HG); ok(cemit(e).includes(GB), 'Urso morreu'); ok(noCampo(e, 1).includes(HG)); igual(objN(e, 1, HG).dano, 2, '2 de dano'); 
  const f = cena({ campo: [[0, FO], [0, WA], [0, HG], [1, GB]], mao: [[0, AN], A] }); animus(f, HG, GB); igual(mais1(objN(f, 0, HG)), 0, 'sem marcador'); ok(cemit(f, 1).includes(GB), 'Urso do oponente morreu'); igual(objN(f, 0, HG).dano, 2);
});
prova('Ancient Animus', 'alvos: o 1º só criatura MINHA, o 2º só criatura do OPONENTE; as duas lutam, o dano é por poder', () => {
  const e = cena({ campo: [[0, FO], [0, WA], [0, GB], [0, JE], [1, HG], [1, GB]], mao: [[0, AN], A] }); let primeiro: string[] = [], segundo: string[] = []; let n = 0;
  joga(e, AN, (p: any) => { if (p.tipo !== 'alvo') return -1; n++; const nomes = p.ops.map((o: any) => e.objs[o.o]?.n + e.objs[o.o]?.ctrl); if (n === 1) { primeiro = nomes; return alvoN(e, GB, 0)(p); } segundo = nomes; return alvoN(e, HG, 1)(p); });
  ok(primeiro.every((x: string) => x.endsWith('0')), 'primeiro só meu: ' + primeiro); ok(segundo.every((x: string) => x.endsWith('1')), 'segundo só dele: ' + segundo);
});
prova('Ancient Animus', 'se a criatura do oponente sai antes de resolver (Swords to Plowshares em resposta), a luta não acontece', () => {
  const e = cena({ campo: [[0, FO], [0, WA], [0, WA], [0, PL], [0, JE], [1, HG]], mao: [[0, AN], [0, 'Swords to Plowshares'], A] }); conj(e, AN);
  for (let g = 0; g < 6 && e.perg && e.perg.tipo !== 'acao'; g++) M.responder(e, Math.max(0, ou(alvoN(e, JE, 0), alvoN(e, HG, 1))(e.perg)));
  ok(e.pilha.length === 1, 'Animus na pilha'); conj(e, 'Swords to Plowshares');
  for (let g = 0; g < 6 && e.perg && e.perg.tipo !== 'acao'; g++) M.responder(e, Math.max(0, alvoN(e, HG, 1)(e.perg)));
  resolvePilhaPassando(e); ok(!noCampo(e, 1).includes(HG), 'Gigante exilado'); igual(objN(e, 0, JE).dano || 0, 0, 'Jori En sem dano: não houve luta'); igual(mais1(objN(e, 0, JE)), 1, 'o marcador ainda entra (um alvo segue legal: a mágica faz o que pode); só a luta não ocorre');
});

// ───────── The Arkenstone // Seek the Heart: {5} artefato lendário: minhas criaturas +1/+1; no começo do MEU final compro uma carta. Aventura Seek the Heart {2}{W} feitiço: busco uma criatura lendária, revelo, ponho na mão, embaralho; depois posso conjurar o artefato do exílio.
const AK = 'The Arkenstone';
prova('The Arkenstone', 'artefato lendário {5}: com quatro terrenos não conjura, com cinco sim; não é criatura', () => {
  ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, AK], A] }), AK), 'quatro'); const e = cena({ campo: T(5, WA), mao: [[0, AK], A] }); ok(podeConjurar(e, AK)); jogaFace(e, AK, undefined); const o = objN(e, 0, AK); ok(tem(e, o, 'Artifact') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature'), 'artefato lendário');
});
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
prova('The Arkenstone', 'minhas criaturas ganham +1/+1 (Urso 3/3, Hill Giant 4/4); as do oponente não; some se o Arkenstone sai', () => {
  const e = cena({ campo: [[0, AK], [0, GB], [0, HG], [1, GB]], mao: [A] }); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]); igual(pt(e, objN(e, 1, GB)), [2, 2], 'do oponente não muda');
  const f = cena({ campo: [[0, AK], [0, GB], ...T(1, FO), ...T(1, WA)], mao: [[0, 'Naturalize'], A] }); joga(f, 'Naturalize', alvoN(f, AK, 0)); ok(cemit(f).includes(AK), 'destruído'); igual(pt(f, objN(f, 0, GB)), [2, 2], 'bônus acabou');
});
prova('The Arkenstone', 'no começo do MEU passo final compro uma carta (e só nele: o final do oponente não); sem o artefato não compro', () => {
  const e = cena({ campo: [[0, AK]], mao: [A] }); const b = cena({ campo: [], mao: [A] }); const m0 = mao(e), b0 = mao(b); andaAte(e, 'manutencao'); andaAte(b, 'manutencao'); igual(mao(e) - m0, mao(b) - b0 + 1, 'uma carta a mais no meu final');
  const e2 = cena({ campo: [[0, AK]], mao: [A] }); const b2 = cena({ campo: [], mao: [A] }); for (const x of [e2, b2]) { andaAte(x, 'manutencao'); andaAte(x, 'principal1'); andaAte(x, 'manutencao'); } igual(mao(e2) - mao(b2), 1, 'passado também o final do oponente: continua só +1 (do meu)');
});
prova('The Arkenstone', 'Seek the Heart {2}{W} (feitiço, aventura): busca criatura LENDÁRIA do grimório, revela e põe na mão; carta fica exilada e depois posso conjurar o artefato dali', () => {
  const e = cena({ campo: [...T(1, PL), ...T(2, WA)], mao: [[0, AK], A] }); noGrim(e, JE); noGrim(e, GB); jogaFace(e, AK, 0, ou(sim, (p: any) => p.tipo === 'buscar' || p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === JE) : -1));
  ok(naZona(e, 0, 'mao').includes(JE), 'Jori En (lendária) veio à mão'); ok(!naZona(e, 0, 'mao').includes(GB), 'Urso (não lendária) não'); ok(exilio(e).includes(AK), 'o Arkenstone ficou exilado (aventura)'); ok(!noCampo(e, 0).includes(AK));
  const f = cena({ campo: [...T(1, PL), ...T(8, WA)], mao: [[0, AK], A] }); noGrim(f, JE); jogaFace(f, AK, 0, ou(sim)); ok(exilio(f).includes(AK)); f.perg = null; M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === AK), 'posso conjurar o artefato do exílio'); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === AK); resolveTudo(f); ok(noCampo(f, 0).includes(AK), 'em campo');
});
prova('The Arkenstone', 'Seek the Heart: sem {W} não conjura a aventura; só criatura lendária serve (lendário que não é criatura, como Sol Ring/Doors of Durin, não)', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, AK], A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === AK && o.face === 0), 'sem {W}');
  const f = cena({ campo: [...T(1, PL), ...T(2, WA)], mao: [[0, AK], A] }); noGrim(f, DD); noGrim(f, SA); let ofertados: string[] = []; jogaFace(f, AK, 0, (p: any) => { if (p.ops.some((o: any) => o.o !== undefined && f.objs[o.o])) ofertados = p.ops.map((o: any) => f.objs[o.o]?.n); return -1; }); ok(!naZona(f, 0, 'mao').includes(DD) && !naZona(f, 0, 'mao').includes(SA), 'nem artefato lendário nem criatura comum entram na mão: ' + ofertados);
});

// ───────── Aerial Surveyor: {2}{W} Veículo artefato 3/4; voar; quando ataca, se o jogador defensor controla mais terrenos que eu, busco Planície básica, ponho virada, embaralho. Tripular 2.
const AS = 'Aerial Surveyor';
const tripulaAS = (e: any, ...quem: string[]) => { e.perg = null; M.avancar(e); ativa(e, AS, 0); resolveTudo(e, (p: any) => p.tipo === 'tripular' || p.tipo === 'custo' ? p.ops.findIndex((o: any) => quem.includes(e.objs[o.id]?.n)) : -1); };
prova('Aerial Surveyor', 'Veículo artefato 3/4 {2}{W} com voar; só é criatura tripulado', () => {
  const e = cena({ campo: [[0, AS]], mao: [A] }); const o = objN(e, 0, AS); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle') && !tem(e, o, 'Creature')); ok(kw(e, o, 'voar')); igual(pt(e, o), [3, 4]); ok(podeConjurar(cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, AS], A] }), AS)); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, AS], A] }), AS), 'sem {W}');
});
prova('Aerial Surveyor', 'Tripular 2: Urso (poder 2) tripula; Llanowar Elves (1) sozinho não; Elves + Elves sim', () => {
  const e = cena({ campo: [[0, AS], [0, GB]], mao: [A] }); tripulaAS(e, GB); ok(tem(e, objN(e, 0, AS), 'Creature'), 'virou criatura'); ok(objN(e, 0, GB).virada, 'Urso virou');
  const f = cena({ campo: [[0, AS], [0, LE]], mao: [A] }); ok(!ofertaAtiv(f, AS), 'poder 1 não basta'); const g = cena({ campo: [[0, AS], [0, LE], [0, 'Birds of Paradise']], mao: [A] }); ok(!ofertaAtiv(g, AS), '1 + 0: Birds of Paradise tem poder 0, não basta'); const h = cena({ campo: [[0, AS], [0, LE], [0, LE]], mao: [A] }); ok(ofertaAtiv(h, AS), '1 + 1 = 2');
});
prova('Aerial Surveyor', 'ao atacar com o oponente controlando MAIS terrenos: busco Planície básica que entra VIRADA no campo; embaralha', () => {
  const e = cena({ campo: [[0, AS], [0, GB], [0, PL], [1, MT], [1, MT], [1, MT]], mao: [A] }); noGrim(e, PL); tripulaAS(e, GB); const g0 = grim(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, AS)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(sim, semBloqueio()));
  igual(noCampo(e, 0).filter((n: string) => n === PL).length, 2, 'uma Planície nova'); const novas = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === PL && o.ctrl === 0); ok(novas.some((o: any) => o.virada), 'entrou virada'); igual(grim(e), g0 - 1, 'saiu do grimório'); igual(vida(e, 1), 37, '3 de dano voando');
});
prova('Aerial Surveyor', 'com terrenos IGUAIS ou o oponente com MENOS, a Planície não é buscada', () => {
  const e = cena({ campo: [[0, AS], [0, GB], [0, PL], [1, MT]], mao: [A] }); noGrim(e, PL); tripulaAS(e, GB); ate(e, 'atacar'); atacaCom(e, objN(e, 0, AS)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(sim, semBloqueio())); igual(noCampo(e, 0).filter((n: string) => n === PL).length, 1, 'iguais (1 a 1): nada');
  const f = cena({ campo: [[0, AS], [0, GB], [0, PL], [0, PL], [1, MT]], mao: [A] }); noGrim(f, PL); tripulaAS(f, GB); ate(f, 'atacar'); atacaCom(f, objN(f, 0, AS)); fecha(f, 'atacar'); andaAte(f, 'principal2', ou(sim, semBloqueio())); igual(noCampo(f, 0).filter((n: string) => n === PL).length, 2, 'ele com menos: nada');
});
prova('Aerial Surveyor', 'só busca Planície BÁSICA (Island no grimório não serve) e a condição é "mais terrenos", não "mais criaturas": criaturas dele não contam', () => {
  const e = cena({ campo: [[0, AS], [0, GB], [0, PL], [1, MT], [1, HG], [1, HG]], mao: [A] }); noGrim(e, IS); tripulaAS(e, GB); ate(e, 'atacar'); atacaCom(e, objN(e, 0, AS)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(sim, semBloqueio())); igual(noCampo(e, 0).filter((n: string) => n === PL).length, 1, 'ele tem 1 terreno, eu 1: sem busca');
  const f = cena({ campo: [[0, AS], [0, GB], [1, MT], [1, MT]], mao: [A] }); noGrim(f, IS); tripulaAS(f, GB); ate(f, 'atacar'); atacaCom(f, objN(f, 0, AS)); fecha(f, 'atacar'); andaAte(f, 'principal2', ou(sim, semBloqueio())); ok(!noCampo(f, 0).includes(IS), 'Island não é Plains'); ok(!noCampo(f, 0).includes(PL), 'nenhuma Planície no grimório (Wastes só)');
});

// ───────── Restless Prairie: terreno; entra virado; {T}: {G} ou {W}; {2}{G}{W}: vira Lhama 3/3 verde e branca até o fim do turno (continua terreno); ao atacar, as outras criaturas minhas ganham +1/+1 até o fim do turno.
const RP = 'Restless Prairie';
prova('Restless Prairie', 'terreno que entra virado; {T}: {G} ou {W} (paga Llanowar Elves e Serra Angel/Plains); não paga {R}; virado não produz', () => {
  const e = cena({ mao: [[0, RP], A] }); jogaTerreno(e, RP); ok(virado(e, RP), 'entra virado'); ok(tem(e, objN(e, 0, RP), 'Land') && !tem(e, objN(e, 0, RP), 'Creature'));
  const g = cena({ campo: [[0, RP]], mao: [[0, LE], A] }); ok(podeConjurar(g, LE), 'G');
  const h = cena({ campo: [[0, RP]], mao: [[0, BO], A] }); ok(!podeConjurar(h, BO), 'não é {R}'); const i = cena({ campo: [[0, RP, { virada: true }]], mao: [[0, LE], A] }); ok(!podeConjurar(i, LE), 'virado não paga');
});
prova('Restless Prairie', '{T}: {W} também: paga mágica branca ({W}: Swords to Plowshares) com ela sozinha', () => {
  const e = cena({ campo: [[0, RP], [1, HG]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(e, 'Swords to Plowshares'), 'W'); joga(e, 'Swords to Plowshares', alvoN(e, HG, 1)); ok(exilio(e, 1).includes(HG));
});
prova('Restless Prairie', '{2}{G}{W}: vira Lhama 3/3 verde e branca, ainda terreno, até o fim do turno; sem {G} ou sem {W} fora dela não é oferecida (ela mesma paga uma cor)', () => {
  const e = cena({ campo: [[0, RP], [0, FO], [0, PL], [0, WA]], mao: [A] }); const o = objN(e, 0, RP); animaTerra(e, RP); ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Llama'), 'Lhama e terreno'); igual(pt(e, o), [3, 3]); ok(cor(e, o).includes('G') && cor(e, o).includes('W'), 'verde e branca: ' + cor(e, o));
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a ser só terreno'); 
  const f = cena({ campo: [[0, RP, { virada: true }], [0, FO], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(f, RP), 'sem {W}'); const g = cena({ campo: [[0, RP, { virada: true }], [0, PL], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(g, RP), 'sem {G}'); ok(semOferta(cena({ campo: [[0, RP], [0, FO], [0, PL]], mao: [A] }), RP), 'só 3 manas (ela inclusa não chega)');
});
prova('Restless Prairie', 'ao atacar (animada): as OUTRAS criaturas minhas ganham +1/+1 até o fim do turno; ela mesma continua 3/3; criatura do oponente não', () => {
  const e = cena({ campo: [[0, RP], [0, FO], [0, PL], [0, WA], [0, WA], [0, GB], [1, HG]], mao: [A] }); animaTerra(e, RP); ate(e, 'atacar'); atacaCom(e, objN(e, 0, RP)); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  igual(pt(e, objN(e, 0, GB)), [3, 3], 'Urso +1/+1'); igual(pt(e, objN(e, 0, RP)), [3, 3], 'ela mesma não'); igual(pt(e, objN(e, 1, HG)), [3, 3], 'dele não');
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno');
});
prova('Restless Prairie', 'dano: atacando com Lhama 3/3 e Urso 3/3 (com o bônus) sem bloqueio: 6 de dano', () => {
  const e = cena({ campo: [[0, RP], [0, FO], [0, PL], [0, WA], [0, WA], [0, GB]], mao: [A] }); animaTerra(e, RP); ataca(e, [RP, GB]); igual(vida(e, 1), 34, '3 + 3');
});

// ───────── Lake of the Dead: terreno; se fosse entrar, sacrifique um Pântano em vez disso; se o fizer, entra; se não, vai ao cemitério. {T}: {B}. {T}, sacrifique um Pântano: {B}{B}{B}{B}.
const LK = 'Lake of the Dead';
prova('Lake of the Dead', 'jogada com um Pântano: sacrifico o Pântano e ele entra; sem Pântano ele vai ao cemitério (nada entra)', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, LK], A] }); jogaTerrenoF(e, LK, sacrifica); ok(noCampo(e, 0).includes(LK), 'Lake entrou'); ok(!noCampo(e, 0).includes(SW) && cemit(e).includes(SW), 'Pântano sacrificado');
  const f = cena({ campo: [[0, FO]], mao: [[0, LK], A] }); jogaTerrenoF(f, LK, sacrifica); ok(!noCampo(f, 0).includes(LK), 'sem Pântano: não entra'); ok(cemit(f).includes(LK), 'foi ao cemitério'); ok(noCampo(f, 0).includes(FO), 'Floresta intacta');
});
prova('Lake of the Dead', 'com Pântano mas recusando sacrificar (aMenosQue: não pago): vai ao cemitério e o Pântano fica', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, LK], A] }); jogaTerrenoF(e, LK, naoPaga); ok(!noCampo(e, 0).includes(LK) && cemit(e).includes(LK), 'no cemitério'); ok(noCampo(e, 0).includes(SW), 'Pântano ficou');
});
prova('Lake of the Dead', 'só um PÂNTANO serve de sacrifício: Swamp básico e Underground Sea (tipo Swamp); Floresta e Wastes não', () => {
  const e = cena({ campo: [[0, 'Underground Sea']], mao: [[0, LK], A] }); jogaTerrenoF(e, LK, sacrifica); ok(noCampo(e, 0).includes(LK), 'terreno com tipo Pântano serve'); ok(cemit(e).includes('Underground Sea'));
  const f = cena({ campo: [[0, FO], [0, WA]], mao: [[0, LK], A] }); jogaTerrenoF(f, LK, sacrifica); ok(cemit(f).includes(LK), 'Floresta/Wastes não servem');
});
prova('Lake of the Dead', '{T}: {B} (paga Duress {B}); virado não produz; não paga {R}', () => {
  const e = cena({ campo: [[0, LK]], mao: [[0, 'Duress'], A] }); ok(podeConjurar(e, 'Duress'), 'B'); const g = cena({ campo: [[0, LK, { virada: true }]], mao: [[0, 'Duress'], A] }); ok(!podeConjurar(g, 'Duress')); const h = cena({ campo: [[0, LK]], mao: [[0, BO], A] }); ok(!podeConjurar(h, BO), 'não é {R}');
});
prova('Lake of the Dead', '{T}, sacrifique um Pântano: {B}{B}{B}{B}: quatro manas pretas de uma vez; o Pântano vai ao cemitério e o Lake fica virado', () => {
  const e = cena({ campo: [[0, LK], [0, SW]], mao: [A] }); M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === LK); ok(k >= 0, 'manaEsc oferecido: ' + tipos(e));
  M.responder(e, k, () => true); for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 5; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.o !== undefined || e.objs[o.id]?.n === SW)), () => true);
  igual(e.jogs[0].reserva.B, 4, 'quatro B'); ok(cemit(e).includes(SW), 'Pântano sacrificado'); ok(virado(e, LK), 'Lake virado');
  const f = cena({ campo: [[0, LK], [0, FO]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'manaEsc' && f.objs[o.id].n === LK), 'sem Pântano a habilidade de 4 não é oferecida');
});

// ───────── Tomb Fortress: terreno; entra virado; {T}: {B}; {2}{B}{B}{B},{T}, exile este terreno: tritura quatro, depois devolve uma criatura do meu cemitério ao campo. Só como feitiço.
const TF = 'Tomb Fortress';
const trituraTF = (e: any, f = (_p: any) => -1) => { virar(e, TF, 1, f); };
prova('Tomb Fortress', 'terreno que entra virado; {T}: {B} (paga Duress); virado não produz; não paga {G}', () => {
  const e = cena({ mao: [[0, TF], A] }); jogaTerreno(e, TF); ok(virado(e, TF), 'entra virado'); ok(tem(e, objN(e, 0, TF), 'Land') && !tem(e, objN(e, 0, TF), 'Creature'));
  ok(podeConjurar(cena({ campo: [[0, TF]], mao: [[0, 'Duress'], A] }), 'Duress'), 'B'); ok(!podeConjurar(cena({ campo: [[0, TF, { virada: true }]], mao: [[0, 'Duress'], A] }), 'Duress'), 'virado'); ok(!podeConjurar(cena({ campo: [[0, TF]], mao: [[0, LE], A] }), LE), 'não é {G}');
});
const cemTF = (e: any, ...ns: string[]) => { for (const n of ns) e.por(0, n, { zona: 'cemiterio' }); };
const escolheCem = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === n);
prova('Tomb Fortress', '{2}{B}{B}{B},{T}, exila o terreno: tritura quatro e devolve UMA criatura do cemitério (Serra Angel que já estava lá) ao campo; o Tomb Fortress fica exilado', () => {
  const e = cena({ campo: [[0, TF], ...T(3, SW), ...T(2, WA)], mao: [A] }); cemTF(e, SA, GB); const g0 = grim(e); virar(e, TF, 0, escolheCem(e, SA)); igual(grim(e), g0 - 4, 'quatro trituradas'); ok(noCampo(e, 0).includes(SA), 'Serra Angel voltou'); ok(!noCampo(e, 0).includes(GB), 'só UMA criatura volta'); ok(exilio(e).includes(TF), 'terreno exilado'); ok(!noCampo(e, 0).includes(TF));
  igual(cemit(e).filter((n: string) => n === WA).length, 4, 'as quatro Wastes trituradas estão no cemitério');
});
prova('Tomb Fortress', 'a criatura triturada na hora também pode voltar (só ela no cemitério); sem criatura no cemitério depois de moer, nada volta', () => {
  const e = cena({ campo: [[0, TF], ...T(3, SW), ...T(2, WA)], mao: [A] }); topoNo(e, HG); virar(e, TF, 0, escolheCem(e, HG)); ok(noCampo(e, 0).includes(HG), 'Hill Giant triturado voltou'); ok(!cemit(e).includes(HG));
  const f = cena({ campo: [[0, TF], ...T(3, SW), ...T(2, WA)], mao: [A] }); virar(f, TF, 0); igual(noCampo(f, 0).filter((n: string) => n !== TF && n !== SW && n !== WA).length, 0, 'nenhuma criatura voltou'); ok(exilio(f).includes(TF), 'mesmo assim o terreno foi exilado (custo)');
});
prova('Tomb Fortress', 'só criatura volta: feitiço/artefato no cemitério não; falta de mana ({B}{B}{B}) ou de terreno desvirado não oferece a habilidade', () => {
  const e = cena({ campo: [[0, TF], ...T(3, SW), ...T(2, WA)], mao: [A] }); cemTF(e, 'Sol Ring', 'Shock'); virar(e, TF, 0); ok(!noCampo(e, 0).includes('Sol Ring') && !noCampo(e, 0).includes('Shock'), 'nenhum voltou');
  ok(semOferta(cena({ campo: [[0, TF], ...T(2, SW), ...T(3, WA)], mao: [A] }), TF), 'só dois {B}'); ok(semOferta(cena({ campo: [[0, TF, { virada: true }], ...T(3, SW), ...T(2, WA)], mao: [A] }), TF), 'virado');
});
prova('Tomb Fortress', 'só como feitiço: no passo final (fora da principal) e com a pilha ocupada a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, TF], ...T(3, SW), ...T(2, WA)], mao: [A], passo: 'final' }); ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TF), 'no final não');
  const f = cena({ campo: [[0, TF], ...T(3, SW), ...T(2, WA), [1, GB]], mao: [A] }); oponenteConjura(f, BO, 1, 'Mountain', alvoJ(0)); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === TF), 'com a pilha ocupada não');
});

// ───────── Scour from Existence: {7} instantâneo; exila a permanente alvo.
const SC = 'Scour from Existence';
prova('Scour from Existence', 'instantâneo {7}: com seis terrenos não conjura, com sete sim; incolor', () => {
  ok(!podeConjurar(cena({ campo: [...T(6, WA), [1, HG]], mao: [[0, SC], A] }), SC), 'seis'); const e = cena({ campo: [...T(7, WA), [1, HG]], mao: [[0, SC], A] }); ok(podeConjurar(e, SC)); const c = e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === SC)!]; ok(M.temTipo(e, c, 'Instant')); igual(M.coresEntre(e, [c]), []);
});
prova('Scour from Existence', 'exila criatura do oponente (não vai ao cemitério) e minha própria permanente também pode ser alvo', () => {
  const e = cena({ campo: [...T(7, WA), [1, HG]], mao: [[0, SC], A] }); joga(e, SC, alvoN(e, HG, 1)); ok(exilio(e, 1).includes(HG), 'exilada'); ok(!cemit(e, 1).includes(HG) && !noCampo(e, 1).includes(HG)); ok(cemit(e).includes(SC), 'a mágica vai ao meu cemitério');
  const f = cena({ campo: [...T(7, WA), [0, GB]], mao: [[0, SC], A] }); joga(f, SC, alvoN(f, GB, 0)); ok(exilio(f).includes(GB), 'a minha também');
});
prova('Scour from Existence', 'qualquer permanente: artefato, encantamento, terreno e planeswalker (não só criatura)', () => {
  const e = cena({ campo: [...T(7, WA), [1, SR], [1, 'Phyrexian Arena'], [1, MT], [1, XE, { obj: { marc: { loyalty: 3 } } }]], mao: [[0, SC], A] });
  let ops: string[] = []; joga(e, SC, (p: any) => { if (p.tipo === 'alvo') ops = p.ops.map((o: any) => e.objs[o.o]?.n); return alvoN(e, XE, 1)(p); }); ok(exilio(e, 1).includes(XE), 'Planeswalker exilado'); for (const n of [SR, 'Phyrexian Arena', MT, XE]) ok(ops.includes(n), 'alvo possível: ' + n + ' em ' + ops);
  const f = cena({ campo: [...T(7, WA), [1, MT]], mao: [[0, SC], A] }); joga(f, SC, alvoN(f, MT, 1)); ok(exilio(f, 1).includes(MT), 'terreno exilado');
});
prova('Scour from Existence', 'não destrói: criatura indestrutível/regenerável também é exilada; e a carta no cemitério não é alvo', () => {
  const e = cena({ campo: [...T(7, WA), [1, 'Darksteel Colossus']], mao: [[0, SC], A] }); joga(e, SC, alvoN(e, 'Darksteel Colossus', 1)); ok(exilio(e, 1).includes('Darksteel Colossus'), 'indestrutível exilada');
  const f = cena({ campo: [...T(7, WA), [1, HG]], mao: [[0, SC], A] }); f.por(1, GB, { zona: 'cemiterio' }); let ops: string[] = []; joga(f, SC, (p: any) => { if (p.tipo === 'alvo') ops = p.ops.map((o: any) => f.objs[o.o]?.n); return alvoN(f, HG, 1)(p); }); ok(!ops.includes(GB), 'o Urso do cemitério não é alvo: ' + ops);
});
prova('Scour from Existence', 'instantâneo de verdade: em resposta ao Lightning Bolt dele eu exilo a criatura DELE (o Bolt continua e resolve no alvo)', () => {
  const e = cena({ campo: [...T(7, WA), [0, GB], [1, HG]], mao: [[0, SC], A] }); oponenteConjura(e, BO, 1, 'Mountain', alvoN(e, GB, 0)); conj(e, SC); resolveTudo(e, alvoN(e, HG, 1)); resolvePilhaPassando(e); ok(exilio(e, 1).includes(HG), 'exilei com o Bolt na pilha'); ok(cemit(e).includes(GB), 'o Bolt matou o Urso');
});

// ───────── Horn of Valhalla // Ysgard's Call: {1}{W} equipamento: a criatura equipada ganha +1/+1 para cada criatura que eu controlo. Equipar {3}. Aventura Ysgard's Call {X}{W}{W} feitiço: crie X fichas Soldado 1/1 brancas.
const HV = 'Horn of Valhalla';
const soldados = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Soldier'));
const xEsc = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n || o.x === n || o.n === n) : -1;
prova('Horn of Valhalla', 'equipamento {1}{W}: com um terreno não conjura; não é criatura', () => {
  ok(!podeConjurar(cena({ campo: [[0, PL]], mao: [[0, HV], A] }), HV), 'um terreno'); const e = cena({ campo: [[0, PL], [0, WA]], mao: [[0, HV], A] }); ok(podeConjurar(e, HV)); jogaFace(e, HV, undefined); const o = objN(e, 0, HV); ok(tem(e, o, 'Artifact') && tem(e, o, 'Equipment') && !tem(e, o, 'Creature'));
});
prova('Horn of Valhalla', 'equipar {3}: a equipada ganha +1/+1 por criatura que controlo (inclusive ela: Urso + Gigante = +2/+2 → 4/4); cresce com mais criaturas e encolhe quando uma morre', () => {
  const e = cena({ campo: [[0, HV], [0, GB], [0, HG], ...T(3, WA)], mao: [A] }); virar(e, HV, 0, alvoN(e, GB, 0)); igual(objN(e, 0, HV).anexo?.id, objN(e, 0, GB).id, 'equipado'); igual(pt(e, objN(e, 0, GB)), [4, 4], '2/2 + 2'); igual(pt(e, objN(e, 0, HG)), [3, 3], 'a outra não ganha');
  const f = cena({ campo: [[0, HV], [0, GB], [0, HG], [0, LE], ...T(3, WA)], mao: [A] }); virar(f, HV, 0, alvoN(f, GB, 0)); igual(pt(f, objN(f, 0, GB)), [5, 5], 'três criaturas: +3');
});
prova('Horn of Valhalla', 'equipar custa {3}: com dois manas não é oferecido; as criaturas do OPONENTE não contam', () => {
  ok(semOferta(cena({ campo: [[0, HV], [0, GB], ...T(2, WA)], mao: [A] }), HV), 'dois manas'); const e = cena({ campo: [[0, HV], [0, GB], [1, HG], [1, HG], ...T(3, WA)], mao: [A] }); virar(e, HV, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [3, 3], 'só a minha conta: +1');
});
prova('Horn of Valhalla', 'quando a criatura equipada morre/outra criatura minha morre o bônus diminui (Lightning Bolt no Elfo: de +3 para +2)', () => {
  const e = cena({ campo: [[0, HV], [0, GB], [0, HG], [0, LE], ...T(3, WA), [0, MT]], mao: [[0, BO], A] }); virar(e, HV, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [5, 5]); joga(e, BO, alvoN(e, LE, 0)); ok(cemit(e).includes(LE)); igual(pt(e, objN(e, 0, GB)), [4, 4], 'duas criaturas: +2');
});
prova('Horn of Valhalla', 'Ysgard\'s Call {X}{W}{W} (feitiço, aventura): X=3 cria três Soldados 1/1 brancos; X=0 nenhum; a carta fica exilada e dá para conjurar o Horn depois', () => {
  const e = cena({ campo: [...T(7, PL), ...T(2, WA)], mao: [[0, HV], A] }); jogaFace(e, HV, 0, xEsc(3)); igual(soldados(e).length, 3, 'três Soldados'); for (const s of soldados(e)) { igual(pt(e, s), [1, 1]); ok(cor(e, s).includes('W'), 'branco'); ok(tem(e, s, 'Creature')); } ok(exilio(e).includes(HV), 'exilado'); ok(!noCampo(e, 0).includes(HV));
  e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === HV), 'conjurável do exílio');
  const f = cena({ campo: [[0, PL], [0, PL], ...T(3, WA)], mao: [[0, HV], A] }); jogaFace(f, HV, 0, xEsc(0)); igual(soldados(f).length, 0, 'X=0'); ok(exilio(f).includes(HV));
});
prova('Horn of Valhalla', 'Ysgard\'s Call precisa de {W}{W}: com uma Planície só não é oferecida; X maior que o mana sobrando não existe', () => {
  const e = cena({ campo: [[0, PL], ...T(4, WA)], mao: [[0, HV], A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === HV && o.face === 0), 'sem WW');
  const f = cena({ campo: [[0, PL], [0, PL], ...T(2, WA)], mao: [[0, HV], A] }); let xs: number[] = []; jogaFace(f, HV, 0, (p: any) => { if (p.tipo === 'x') { xs = p.ops.map((o: any) => o.v ?? o.x ?? o.n); return xEsc(2)(p); } return -1; }); ok(Math.max(...xs) === 2, 'X máximo 2 com 4 manas: ' + xs); igual(soldados(f).length, 2);
});

// ───────── Hoard Hauler: {3}{R} Veículo artefato 5/5, atropelar; quando causa dano de combate a um jogador, cria um Tesouro por artefato que ele controla. Tripular 3.
const HH = 'Hoard Hauler';
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure' || (M.dadoDe(e, o).sub || []).includes('Treasure'));
const tripulaHH = (e: any, ...quem: string[]) => { e.perg = null; M.avancar(e); ativa(e, HH, 0); resolveTudo(e, (p: any) => p.tipo === 'tripular' || p.tipo === 'custo' ? p.ops.findIndex((o: any) => quem.includes(e.objs[o.id]?.n)) : -1); };
const ataqueHH = (e: any, f: (p: any) => number = semBloqueio()) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, HH)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
prova('Hoard Hauler', 'Veículo artefato 5/5 {3}{R} com atropelar; só é criatura tripulado; Tripular 3: Gigante (3) basta, Urso (2) não', () => {
  const e = cena({ campo: [[0, HH], [0, GB], [0, HG]], mao: [A] }); const o = objN(e, 0, HH); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle') && !tem(e, o, 'Creature')); ok(kw(e, o, 'atropelar')); igual(pt(e, o), [5, 5]);
  ok(!ofertaAtiv(cena({ campo: [[0, HH], [0, GB]], mao: [A] }), HH), 'poder 2 não'); tripulaHH(e, HG); ok(tem(e, objN(e, 0, HH), 'Creature')); ok(objN(e, 0, HG).virada);
  ok(podeConjurar(cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, HH], A] }), HH)); ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, HH], A] }), HH), 'sem {R}');
});
prova('Hoard Hauler', 'dano de combate ao jogador: um Tesouro para CADA artefato dele (Sol Ring + Ornithopter = 2)', () => {
  const e = cena({ campo: [[0, HH], [0, HG], [1, SR], [1, 'Ornithopter']], mao: [A] }); tripulaHH(e, HG); ataqueHH(e, ou(semBloqueio())); igual(vida(e, 1), 35, '5 de dano'); igual(tesouros(e).length, 2, 'dois Tesouros'); igual(tesouros(e, 1).length, 0, 'dele nenhum');
});
prova('Hoard Hauler', 'sem artefatos dele: zero Tesouros; o próprio Hoard Hauler (meu) e os Tesouros que eu crio não contam', () => {
  const e = cena({ campo: [[0, HH], [0, HG], [0, SR]], mao: [A] }); tripulaHH(e, HG); ataqueHH(e); igual(vida(e, 1), 35); igual(tesouros(e).length, 0, 'ele não controla artefato nenhum');
});
prova('Hoard Hauler', 'bloqueado pelo Hill Giant 3/3: atropela 2 ao jogador e o gatilho vale: um Tesouro por artefato dele (Sol Ring = 1); o bloqueador morre', () => {
  const e = cena({ campo: [[0, HH], [0, HG], [1, SR], [1, HG]], mao: [A] }); tripulaHH(e, HG); ataqueHH(e, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === HG) : -1);
  igual(vida(e, 1), 38, '5 − 3 letais = 2 passam'); ok(cemit(e, 1).includes(HG), 'bloqueador morreu'); igual(tesouros(e).length, 1, 'um Tesouro (Sol Ring dele)');
});

// ───────── Entropic Battlecruiser: {3}{B} Nave artefato; Estação. 1+: sempre que um oponente descarta, ele perde 3 de vida. 8+: voar, toque mortífero; ao atacar, cada oponente descarta uma carta; quem não puder perde 3 de vida. É criatura artefato 3/10 com 8+.
const EB = 'Entropic Battlecruiser', BR = 'Burglar Rat', trioSU = [[0, SW], [0, FO], [0, IS]];
const cargaEB = (n: number) => [0, EB, { obj: { marc: { charge: n } } }];
const estacionaEB = (e: any, quem: string) => { e.perg = null; M.avancar(e); ativa(e, EB, 0); resolveTudo(e, ou(alvoN(e, quem, 0), (p: any) => p.tipo === 'custo' || p.tipo === 'tripular' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === quem) : -1)); };
const carga = (e: any) => (objN(e, 0, EB).marc as any)?.charge || 0;
prova('Entropic Battlecruiser', 'Nave artefato {3}{B}: não é criatura sem carga; com quatro terrenos e {B} conjura', () => {
  const e = cena({ campo: [[0, SW], ...T(3, WA)], mao: [[0, EB], A] }); ok(podeConjurar(e, EB)); ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, EB], A] }), EB), 'sem {B}'); joga(e, EB); const o = objN(e, 0, EB); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && !tem(e, o, 'Creature')); igual(carga(e), 0);
});
prova('Entropic Battlecruiser', 'estação: viro outra criatura minha e ponho marcadores de carga iguais ao PODER dela (Gigante 3 → 3; Urso 2 → 5); a criatura vira', () => {
  const e = cena({ campo: [[0, EB], [0, HG], [0, GB]], mao: [A] }); estacionaEB(e, HG); igual(carga(e), 3, 'Gigante: 3'); ok(objN(e, 0, HG).virada, 'virou'); estacionaEB(e, GB); igual(carga(e), 5, '+2'); ok(!tem(e, objN(e, 0, EB), 'Creature'), '5 cargas: ainda não é criatura');
});
prova('Entropic Battlecruiser', 'estação só como feitiço: no turno do oponente / passo final não é oferecida; criatura virada não serve', () => {
  const e = cena({ campo: [[0, EB], [0, HG]], mao: [A], passo: 'final' }); ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === EB), 'no final não'); ok(semOferta(cena({ campo: [[0, EB], [0, HG, { virada: true }]], mao: [A] }), EB), 'só criatura virada');
});
prova('Entropic Battlecruiser', '1+: sempre que o oponente descarta ele perde 3 de vida (Burglar Rat faz descartar); com zero marcadores ele não perde', () => {
  const e = cena({ campo: [cargaEB(1), [0, SW], [0, SW]], mao: [[0, BR], A] }); e.por(1, GB, { zona: 'mao' }); joga(e, BR); igual(mao(e, 1), 0, 'descartou'); igual(vida(e, 1), 37, 'perdeu 3');
  const f = cena({ campo: [[0, EB], [0, SW], [0, SW]], mao: [[0, BR], A] }); f.por(1, GB, { zona: 'mao' }); joga(f, BR); igual(mao(f, 1), 0); igual(vida(f, 1), 40, 'sem carga: nada');
  const g = cena({ campo: [cargaEB(1), [0, SW], [0, SW]], mao: [[0, BR], A] }); joga(g, BR); igual(vida(g, 1), 40, 'sem carta para descartar não é descarte: nada');
});
prova('Entropic Battlecruiser', 'meu descarte não conta: só o do OPONENTE faz perder vida', () => {
  const e = cena({ campo: [cargaEB(1), ...trioSU], mao: [[0, 'Sultai Charm'], A, A] }); const m0 = mao(e); joga(e, 'Sultai Charm', modo(2)); igual(mao(e), m0 - 1 + 2 - 1, 'descartei uma'); igual(vida(e, 1), 40, 'o oponente não perde vida pelo MEU descarte'); igual(vida(e, 0), 40);
});
prova('Entropic Battlecruiser', '8+: vira criatura artefato 3/10 com voar e toque mortífero; com 7 cargas ainda não é criatura e não voa', () => {
  const e = cena({ campo: [cargaEB(8)], mao: [A] }); const o = objN(e, 0, EB); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact')); igual(pt(e, o), [3, 10]); ok(kw(e, o, 'voar') && kw(e, o, 'toqueMortifero'), 'voar e toque mortífero');
  const f = cena({ campo: [cargaEB(7)], mao: [A] }); const p = objN(f, 0, EB); ok(!tem(f, p, 'Creature') && !kw(f, p, 'voar') && !kw(f, p, 'toqueMortifero'), '7 cargas: nada');
});
prova('Entropic Battlecruiser', '8+: ao atacar o oponente com cartas na mão descarta uma (e perde 3 pelo 1+) — 3 de combate também: 40 − 3 − 3 = 34, mão dele um a menos', () => {
  const e = cena({ campo: [cargaEB(8)], mao: [A] }); e.por(1, GB, { zona: 'mao' }); e.por(1, HG, { zona: 'mao' }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, EB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(mao(e, 1), 1, 'descartou uma só'); igual(vida(e, 1), 34, '3 do descarte + 3 de combate');
});
prova('Entropic Battlecruiser', '8+: oponente SEM cartas na mão não pode descartar e perde 3 de vida (mais o combate: 34); sem 8 cargas não ataca', () => {
  const e = cena({ campo: [cargaEB(8)], mao: [A] }); igual(mao(e, 1), 0); ate(e, 'atacar'); atacaCom(e, objN(e, 0, EB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 34, '3 por não poder descartar + 3 de combate');
  const f = cena({ campo: [cargaEB(7)], mao: [A] }); f.por(1, GB, { zona: 'mao' }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'atacar' && f.objs[o.id].n === EB), 'com 7 cargas não é criatura: não ataca');
});

// ───────── Sultai Charm: {B}{G}{U} instantâneo; escolha um: destrua criatura monocolor alvo / destrua artefato ou encantamento alvo / compre duas, depois descarte uma.
const SU = 'Sultai Charm';
prova('Sultai Charm', 'instantâneo {B}{G}{U}: precisa dos três; sem alvo ainda conjura (o modo de comprar não tem alvo)', () => {
  ok(podeConjurar(cena({ campo: trioSU, mao: [[0, SU], A] }), SU), 'sem alvo: o modo 3'); for (const [nome, tr] of [['sem B', [[0, FO], [0, IS], [0, IS]]], ['sem G', [[0, SW], [0, IS], [0, IS]]], ['sem U', [[0, SW], [0, FO], [0, FO]]]] as any) ok(!podeConjurar(cena({ campo: tr, mao: [[0, SU], A] }), SU), nome);
});
prova('Sultai Charm', 'modo 1: destrói criatura MONOCOLOR (Hill Giant vermelha, Serra Angel branca); incolor (Ornithopter) e multicolor (Jori En azul-vermelha) não são alvos', () => {
  const e = cena({ campo: [...trioSU, [1, HG]], mao: [[0, SU], A] }); joga(e, SU, ou(modo(0), alvoN(e, HG, 1))); ok(cemit(e, 1).includes(HG), 'destruída');
  const f = cena({ campo: [...trioSU, [1, SA], [1, HG], [1, 'Ornithopter'], [1, JE]], mao: [[0, SU], A] }); let ops: string[] = []; joga(f, SU, ou(modo(0), (p: any) => { if (p.tipo === 'alvo') ops = p.ops.map((o: any) => f.objs[o.o]?.n); return alvoN(f, SA, 1)(p); })); ok(cemit(f, 1).includes(SA)); ok(ops.includes(SA) && !ops.includes('Ornithopter') && !ops.includes(JE), 'alvos: ' + ops);
});
prova('Sultai Charm', 'modo 1 sem criatura monocolor (só incolor/multicolor): o modo não é oferecido', () => {
  const e = cena({ campo: [...trioSU, [1, 'Ornithopter'], [1, JE]], mao: [[0, SU], A] }); let modos: number[] = []; joga(e, SU, (p: any) => { if (p.tipo === 'modo') { modos = p.ops.map((o: any) => o.m); return p.ops.findIndex((o: any) => o.m === 2); } return -1; }); ok(!modos.includes(0), 'modo 1 fora: ' + modos); ok(noCampo(e, 1).includes(JE) && noCampo(e, 1).includes('Ornithopter'));
});
prova('Sultai Charm', 'modo 2: destrói artefato OU encantamento alvo (Sol Ring; Phyrexian Arena); criatura não é alvo', () => {
  const e = cena({ campo: [...trioSU, [1, SR], [1, 'Phyrexian Arena'], [1, HG]], mao: [[0, SU], A] }); let ops: string[] = []; joga(e, SU, ou(modo(1), (p: any) => { if (p.tipo === 'alvo') ops = p.ops.map((o: any) => e.objs[o.o]?.n); return alvoN(e, SR, 1)(p); })); ok(cemit(e, 1).includes(SR)); ok(ops.includes(SR) && ops.includes('Phyrexian Arena') && !ops.includes(HG), 'alvos: ' + ops);
  const f = cena({ campo: [...trioSU, [1, 'Phyrexian Arena']], mao: [[0, SU], A] }); joga(f, SU, ou(modo(1), alvoN(f, 'Phyrexian Arena', 1))); ok(cemit(f, 1).includes('Phyrexian Arena'), 'encantamento');
});
prova('Sultai Charm', 'modo 3: compro duas e descarto uma: a mão sobe 1 líquido (menos a mágica), o grimório desce 2 e o cemitério ganha a mágica + a descartada', () => {
  const e = cena({ campo: trioSU, mao: [[0, SU], A, A] }); const m0 = mao(e), g0 = grim(e); joga(e, SU, modo(2)); igual(mao(e), m0 - 1 + 2 - 1, 'cast −1, compra +2, descarte −1'); igual(grim(e), g0 - 2); igual(cemit(e).length, 2, 'a mágica e a carta descartada');
});

// ───────── Nissa, Voice of Zendikar: {1}{G}{G} planeswalker lendária, lealdade 3. +1: ficha Planta 0/1 verde. −2: marcador +1/+1 em cada criatura minha. −7: ganho X de vida e compro X cartas (X = terrenos que controlo).
const NV = 'Nissa, Voice of Zendikar';
const plantas = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Plant'));
prova('Nissa, Voice of Zendikar', 'planeswalker lendária Nissa {1}{G}{G}, lealdade 3; com um {G} só não conjura', () => {
  const e = cena({ campo: [...T(2, FO), ...T(1, WA)], mao: [[0, NV], A] }); ok(podeConjurar(e, NV)); joga(e, NV); const o = objN(e, 0, NV); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Nissa')); igual(leal(o), 3); ok(!podeConjurar(cena({ campo: [...T(1, FO), ...T(2, WA)], mao: [[0, NV], A] }), NV), 'um {G} só');
});
prova('Nissa, Voice of Zendikar', '+1: ficha Planta 0/1 verde; lealdade 4; dois turnos = duas Plantas', () => {
  const e = cena({ campo: [pw(NV, 3)], mao: [A] }); habilK(e, NV, 0); const p = plantas(e); igual(p.length, 1); igual(pt(e, p[0]), [0, 1]); ok(cor(e, p[0]).includes('G') && tem(e, p[0], 'Creature'), 'verde'); igual(leal(objN(e, 0, NV)), 4);
});
prova('Nissa, Voice of Zendikar', '−2: um marcador +1/+1 em CADA criatura minha (inclusive a Planta e fichas); as do oponente não; lealdade 1', () => {
  const e = cena({ campo: [pw(NV, 3), [0, GB], [0, HG], [1, GB]], mao: [A] }); habilK(e, NV, 1); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]); igual(pt(e, objN(e, 1, GB)), [2, 2], 'do oponente não'); igual(leal(objN(e, 0, NV)), 1);
  const f = cena({ campo: [pw(NV, 3)], mao: [A] }); habilK(f, NV, 0); const f2 = f; f2.turno.feito = false; igual(plantas(f).length, 1);
});
prova('Nissa, Voice of Zendikar', '−2 não é oferecido com lealdade 1; −7 só com lealdade 7', () => {
  const e = cena({ campo: [pw(NV, 1), [0, GB]], mao: [A] }); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === NV && o.k === 1), '−2 com 1 não'); const f = cena({ campo: [pw(NV, 6)], mao: [A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === NV && o.k === 2), '−7 com 6 não');
});
prova('Nissa, Voice of Zendikar', '−7: ganho X de vida e compro X cartas, X = terrenos que controlo (5 terrenos: +5 de vida, +5 cartas); Nissa vai ao cemitério', () => {
  const e = cena({ campo: [pw(NV, 7), ...T(5, FO), [1, MT], [1, MT]], mao: [A] }); const m0 = mao(e), g0 = grim(e); habilK(e, NV, 2); igual(vida(e, 0), 45, 'ganhei 5'); igual(mao(e), m0 + 5, 'comprei 5'); igual(grim(e), g0 - 5); ok(cemit(e).includes(NV), 'lealdade 0: morreu'); igual(vida(e, 1), 40);
  const f = cena({ campo: [pw(NV, 7), ...T(2, FO)], mao: [A] }); habilK(f, NV, 2); igual(vida(f, 0), 42, '2 terrenos: +2');
});

// ───────── Hex Magic: {2}{R} feitiço Arcano; exila todas as cartas da minha mão, depois compro tantas; até o fim do meu próximo turno posso jogar as exiladas.
const HX = 'Hex Magic';
prova('Hex Magic', 'feitiço Arcano {2}{R}: com dois terrenos não conjura; exila TODA a minha mão e compro o mesmo tanto (3 cartas: 3 exiladas, 3 compradas)', () => {
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA]], mao: [[0, HX], A] }), HX), 'dois'); const e = cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, HX], [0, GB], [0, FO], [0, SA]] }); const g0 = grim(e); joga(e, HX); igual(exilio(e).filter((n: string) => n === GB || n === FO || n === SA).length, 3, 'as três exiladas'); igual(mao(e), 3, 'comprei três'); igual(grim(e), g0 - 3); ok(cemit(e).includes(HX), 'Hex no cemitério'); ok(!exilio(e).includes(HX));
});
prova('Hex Magic', 'mão vazia (só o Hex): exila zero e compra zero', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, HX]] }); const g0 = grim(e); joga(e, HX); igual(mao(e), 0); igual(grim(e), g0); igual(exilio(e).length, 0);
});
prova('Hex Magic', 'as cartas exiladas podem ser conjuradas e o terreno exilado jogado (neste turno)', () => {
  const e = cena({ campo: [...T(4, MT), ...T(3, WA)], mao: [[0, HX], [0, BO]] }); joga(e, HX); ok(exilio(e).includes(BO)); e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO), 'Bolt exilado é conjurável'); conj(e, BO); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 37, 'Bolt do exílio deu 3'); ok(cemit(e).includes(BO));
  const f = cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, HX], [0, FO]] }); joga(f, HX); f.turno.feito = false; f.jogs[0].terrenos = 0; f.perg = null; M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'terreno' && f.objs[o.id].n === FO), 'terreno exilado pode ser jogado'); respE(f, (o: any) => o.a === 'terreno' && f.objs[o.id].n === FO); ok(noCampo(f, 0).includes(FO));
});
prova('Hex Magic', 'vale até o fim do meu PRÓXIMO turno: ainda jogável no turno seguinte; no turno depois desse, não', () => {
  const e = cena({ campo: [[0, MT], ...T(3, FO), ...T(3, WA)], mao: [[0, HX], [0, GB]] }); joga(e, HX); esperaMeuTurno(e); e.perg = null; M.avancar(e); ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB && e.objs[o.id].zona === 'exilio'), 'no meu próximo turno ainda posso');
  esperaMeuTurno(e); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB && e.objs[o.id].zona === 'exilio'), 'dois turnos depois: acabou');
});

// ───────── Expansion Algorithm: {X}{U}{U} feitiço; prolifere X vezes.
const EA = 'Expansion Algorithm';
const todosProlif = (p: any) => p.tipo === 'proliferar' ? (p.ops.some((o: any) => o.a === 'proliferar') ? p.ops.findIndex((o: any) => o.a === 'proliferar') : p.ops.findIndex((o: any) => o.a === 'pronto')) : -1;
const nadaProlif = (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
prova('Expansion Algorithm', 'feitiço {X}{U}{U}: X=0 com duas Ilhas; precisa de {U}{U}', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, IS]], mao: [[0, EA], A] }), EA), 'X=0'); ok(!podeConjurar(cena({ campo: [[0, IS], ...T(3, WA)], mao: [[0, EA], A] }), EA), 'um U só');
});
prova('Expansion Algorithm', 'X=2: proliferar duas vezes: o marcador +1/+1 do meu Urso sobe de 1 para 3', () => {
  const e = cena({ campo: [[0, IS], [0, IS], ...T(2, WA), [0, GB, { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, EA], A] }); joga(e, EA, ou(xEsc(2), todosProlif)); igual(mais1(objN(e, 0, GB)), 3, 'dois proliferares'); igual(pt(e, objN(e, 0, GB)), [5, 5]);
});
prova('Expansion Algorithm', 'X=1: só uma vez (1 → 2); X=0: nada muda; permanente sem marcador continua sem', () => {
  const e = cena({ campo: [[0, IS], [0, IS], ...T(1, WA), [0, GB, { obj: { marc: { '+1/+1': 1 } } }], [0, HG]], mao: [[0, EA], A] }); joga(e, EA, ou(xEsc(1), todosProlif)); igual(mais1(objN(e, 0, GB)), 2); igual(mais1(objN(e, 0, HG)), 0, 'sem marcador não ganha');
  const f = cena({ campo: [[0, IS], [0, IS], [0, GB, { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, EA], A] }); joga(f, EA, ou(xEsc(0), todosProlif)); igual(mais1(objN(f, 0, GB)), 1, 'X=0');
});
prova('Expansion Algorithm', 'proliferar lealdade: Nissa 3 com X=2 vai a 5; e atinge permanente do oponente também (posso escolher)', () => {
  const e = cena({ campo: [[0, IS], [0, IS], ...T(2, WA), pw(NV, 3)], mao: [[0, EA], A] }); joga(e, EA, ou(xEsc(2), todosProlif)); igual(leal(objN(e, 0, NV)), 5, 'lealdade 3 → 5');
  const f = cena({ campo: [[0, IS], [0, IS], ...T(1, WA), [1, GB, { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, EA], A] }); joga(f, EA, ou(xEsc(1), todosProlif)); igual(mais1(objN(f, 1, GB)), 2, 'o marcador do oponente também sobe (escolhi todos)');
});

// ───────── Elspeth Resplendent: {3}{W}{W} planeswalker lendária, lealdade 5. +1: até uma criatura alvo recebe um marcador +1/+1 e um marcador de voar, ataque-inicial, vínculo com a vida ou vigilância. −3: olho as sete do topo; posso pôr uma permanente de VM ≤ 3 no campo com marcador de escudo; o resto vai ao fundo em ordem aleatória. −7: cinco fichas Anjo 3/3 brancas voadoras.
const ER = 'Elspeth Resplendent';
const anjos = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Angel'));
const marcador = (o: any, t: string) => (o.marc as any)?.[t] || 0;
prova('Elspeth Resplendent', 'planeswalker lendária Elspeth {3}{W}{W}, lealdade 5; com quatro terrenos não conjura', () => {
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], ...T(2, WA)], mao: [[0, ER], A] }), ER), 'quatro'); const e = cena({ campo: [[0, PL], [0, PL], ...T(3, WA)], mao: [[0, ER], A] }); ok(podeConjurar(e, ER)); joga(e, ER); const o = objN(e, 0, ER); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Elspeth')); igual(leal(o), 5); ok(!podeConjurar(cena({ campo: [[0, PL], ...T(4, WA)], mao: [[0, ER], A] }), ER), 'um {W} só');
});
prova('Elspeth Resplendent', '+1: marcador +1/+1 e UM marcador à escolha: voar / ataque-inicial / vínculo com a vida / vigilância (cada um por vez); lealdade 6', () => {
  const casos: [number, string, string][] = [[0, 'voar', 'flying'], [1, 'primeiroAtaque', 'first strike'], [2, 'vinculoVida', 'lifelink'], [3, 'vigilancia', 'vigilance']];
  for (const [m, k, marc] of casos) {
    const e = cena({ campo: [pw(ER, 5), [0, GB]], mao: [A] }); habilK(e, ER, 0, ou(modo(m), alvoN(e, GB, 0))); const o = objN(e, 0, GB); igual(mais1(o), 1, 'marcador +1/+1 (' + k + ')'); igual(pt(e, o), [3, 3]); ok(kw(e, o, k) || marcador(o, marc) === 1, 'ganhou ' + k); igual(leal(objN(e, 0, ER)), 6);
    for (const [m2, k2, marc2] of casos) if (m2 !== m) ok(!kw(e, o, k2) && marcador(o, marc2) === 0, 'sem ' + k2);
  }
});
prova('Elspeth Resplendent', '+1 serve também para criatura do oponente (alvo qualquer criatura); com "até uma" posso não escolher alvo e a lealdade sobe mesmo assim', () => {
  const e = cena({ campo: [pw(ER, 5), [1, HG]], mao: [A] }); habilK(e, ER, 0, ou(modo(0), alvoN(e, HG, 1))); igual(mais1(objN(e, 1, HG)), 1, 'a dele também pode'); igual(leal(objN(e, 0, ER)), 6);
  const f = cena({ campo: [pw(ER, 5), [0, GB]], mao: [A] }); habilK(f, ER, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum') : -1); igual(mais1(objN(f, 0, GB)), 0, 'sem alvo'); igual(leal(objN(f, 0, ER)), 6, 'subiu mesmo assim');
});
prova('Elspeth Resplendent', '−3: das sete do topo, ponho uma permanente de VM ≤ 3 no campo com marcador de escudo (Urso VM 2); Serra Angel (5), Hill Giant (4) e Lightning Bolt não servem', () => {
  const e = cena({ campo: [pw(ER, 5)], mao: [A] }); topoNo(e, BO, SA, HG, GB, SR, FO, 'Shock'); const g0 = grim(e); let ofertadas: string[] = []; habilK(e, ER, 1, (p: any) => { if (p.ops.some((o: any) => o.o !== undefined && e.objs[o.o]) || p.ops.some((o: any) => o.id !== undefined && e.objs[o.id] && e.objs[o.id].zona === 'grimorio')) { ofertadas = p.ops.map((o: any) => e.objs[o.o ?? o.id]?.n); return p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === GB); } return -1; });
  ok(noCampo(e, 0).includes(GB), 'Urso entrou'); igual(marcador(objN(e, 0, GB), 'shield'), 1, 'com marcador de escudo'); igual(grim(e), g0 - 1, 'o resto voltou ao fundo: só um saiu'); igual(leal(objN(e, 0, ER)), 2); for (const n of [SA, HG, BO, 'Shock']) ok(!ofertadas.includes(n), n + ' não serve: ' + ofertadas); ok(ofertadas.includes(GB) && ofertadas.includes(SR) && ofertadas.includes(FO), 'Urso, Sol Ring e Floresta servem: ' + ofertadas);
});
prova('Elspeth Resplendent', '−3: recusando nada entra e as sete vão ao fundo (grimório do mesmo tamanho; o topo agora é outra carta)', () => {
  const e = cena({ campo: [pw(ER, 5)], mao: [A] }); topoNo(e, GB, SR); const g0 = grim(e); habilK(e, ER, 1, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : p.ops.some((o: any) => o.a === 'pronto' || o.a === 'nenhum') && p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum') : -1);
  igual(grim(e), g0, 'tamanho igual'); ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 0).includes(SR), 'nada entrou'); ok(topo(e) !== GB && topo(e) !== SR, 'foram ao fundo'); igual(leal(objN(e, 0, ER)), 2);
});
prova('Elspeth Resplendent', 'o marcador de escudo protege: a criatura que entrou com ele sobrevive ao Day of Judgment (o escudo é gasto e some); sem escudo ela morreria', () => {
  const e = cena({ campo: [pw(ER, 5), ...T(4, PL)], mao: [[0, 'Day of Judgment'], A] }); topoNo(e, GB); habilK(e, ER, 1, (p: any) => p.ops.some((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === GB) ? p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === GB) : -1);
  igual(marcador(objN(e, 0, GB), 'shield'), 1); joga(e, 'Day of Judgment'); ok(noCampo(e, 0).includes(GB), 'sobreviveu'); igual(marcador(objN(e, 0, GB), 'shield'), 0, 'escudo gasto');
  const f = cena({ campo: [[0, GB], ...T(4, PL)], mao: [[0, 'Day of Judgment'], A] }); joga(f, 'Day of Judgment'); ok(cemit(f).includes(GB), 'controle: sem escudo morre');
});
prova('Elspeth Resplendent', '−7: cinco fichas Anjo 3/3 brancas com voar; só com lealdade 7 (com 6 não é oferecido); Elspeth morre', () => {
  const e = cena({ campo: [pw(ER, 7)], mao: [A] }); habilK(e, ER, 2); const a = anjos(e); igual(a.length, 5); for (const x of a) { igual(pt(e, x), [3, 3]); ok(kw(e, x, 'voar')); ok(cor(e, x).includes('W')); ok(tem(e, x, 'Creature')); } ok(cemit(e).includes(ER), 'lealdade 0');
  const f = cena({ campo: [pw(ER, 6)], mao: [A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === ER && o.k === 2), 'com 6 não');
});

// ───────── Shefet Dunes: terreno Deserto; {T}: {C}; {T}, pague 1 de vida: {W}; {2}{W}{W}, {T}, sacrifique um Deserto: minhas criaturas ganham +1/+1 até o fim do turno (só como feitiço).
const SD = 'Shefet Dunes', LQ = 'Lazotep Quarry';
prova('Shefet Dunes', 'terreno Deserto sem ser criatura; {T}: {C} paga uma mágica incolor (Sol Ring) sem custo de vida; virado não produz', () => {
  const e = cena({ campo: [[0, SD]], mao: [[0, SR], A] }); const o = objN(e, 0, SD); ok(tem(e, o, 'Land') && tem(e, o, 'Desert') && !tem(e, o, 'Creature')); ok(podeConjurar(e, SR), '{C}'); joga(e, SR); ok(noCampo(e, 0).includes(SR)); igual(vida(e, 0), 40, 'sem custo de vida');
  ok(!podeConjurar(cena({ campo: [[0, SD, { virada: true }]], mao: [[0, SR], A] }), SR), 'virada não');
});
prova('Shefet Dunes', '{T}, pague 1 de vida: {W}: paga uma mágica branca ({W} Swords to Plowshares) e custa 1 de vida; não paga {U}', () => {
  const e = cena({ campo: [[0, SD], [1, HG]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(e, 'Swords to Plowshares'), 'W com vida'); joga(e, 'Swords to Plowshares', alvoN(e, HG, 1)); ok(exilio(e, 1).includes(HG)); igual(vida(e, 0), 39, 'paguei 1 de vida');
  ok(!podeConjurar(cena({ campo: [[0, SD]], mao: [[0, 'Opt'], A] }), 'Opt'), 'não é {U}');
});
prova('Shefet Dunes', '{2}{W}{W},{T}, sacrifique um Deserto: minhas criaturas +1/+1 até o fim do turno (as do oponente não); o Deserto vai ao cemitério', () => {
  const e = cena({ campo: [[0, SD], [0, PL], [0, PL], ...T(2, WA), [0, GB], [0, HG], [1, GB]], mao: [A] }); habilK(e, SD, 2); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]); igual(pt(e, objN(e, 1, GB)), [2, 2], 'do oponente não'); ok(cemit(e).includes(SD), 'Deserto sacrificado'); ok(!noCampo(e, 0).includes(SD));
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno');
});
prova('Shefet Dunes', 'o Deserto sacrificado pode ser OUTRO (Lazotep Quarry) e o Shefet Dunes fica; sem {W}{W} ou sem Deserto a habilidade não é oferecida; só como feitiço', () => {
  const e = cena({ campo: [[0, SD], [0, LQ], [0, PL], [0, PL], ...T(2, WA), [0, GB]], mao: [A] }); habilK(e, SD, 2, (p: any) => p.tipo === 'custo' || p.tipo === 'sacrificar' || p.tipo === 'escolha' ? p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === LQ) : -1); ok(cemit(e).includes(LQ) || cemit(e).includes(SD), 'um Deserto foi sacrificado'); igual(pt(e, objN(e, 0, GB)), [3, 3]);
  ok(semOferta(cena({ campo: [[0, SD], [0, PL], ...T(3, WA), [0, GB]], mao: [A] }), SD), 'só um {W} (fora o do próprio Dunes)'); const f = cena({ campo: [[0, SD], [0, PL], [0, PL], ...T(2, WA), [0, GB]], mao: [A], passo: 'final' }); ok(!f.perg || !f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SD), 'no final não');
});

// ───────── Jace, the Perfected Mind: {2}{U}{U/P} planeswalker lendário, lealdade 5, completado. +1: até o meu próximo turno, até uma criatura alvo recebe −3/−0. −2: jogador alvo tritura três; se algum cemitério tem 20 ou mais cartas compro três, senão uma. −X: jogador alvo tritura 3X.
const JP = 'Jace, the Perfected Mind';
prova('Jace, the Perfected Mind', 'planeswalker lendário Jace {2}{U}{U/P}: pagando {U} com mana entra com lealdade 5 sem perder vida', () => {
  const e = cena({ campo: [...T(2, IS), ...T(2, WA)], mao: [[0, JP], A] }); const v0 = vida(e, 0); joga(e, JP); const o = objN(e, 0, JP); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Jace')); igual(leal(o), 5); igual(vida(e, 0), v0, 'sem vida');
});
prova('Jace, the Perfected Mind', 'completado: sem {U} extra, pago o Phyrexian com 2 de vida e entra com 5 − 2 = 3 de lealdade; com {U}{U} de mana não perde vida', () => {
  const e = cena({ campo: [...T(1, IS), ...T(2, WA)], mao: [[0, JP], A] }); const v0 = vida(e, 0); ok(podeConjurar(e, JP), 'três manas + 2 de vida'); joga(e, JP, pagaSim); igual(vida(e, 0), v0 - 2, '2 de vida'); igual(leal(objN(e, 0, JP)), 3, 'duas fichas a menos');
  ok(!podeConjurar(cena({ campo: [...T(3, WA)], mao: [[0, JP], A] }), JP), 'precisa de {U}');
});
prova('Jace, the Perfected Mind', '+1: criatura alvo ganha −3/−0 até o meu próximo turno (Hill Giant 3/3 → 0/3; ainda vale no turno dele e some no meu); lealdade 6', () => {
  const e = cena({ campo: [pw(JP, 5), [1, HG]], mao: [A] }); habilK(e, JP, 0, alvoN(e, HG, 1)); igual(pt(e, objN(e, 1, HG)), [0, 3]); igual(leal(objN(e, 0, JP)), 6);
  andaAte(e, 'manutencao'); ok(e.turno.ativo === 1, 'turno dele'); igual(pt(e, objN(e, 1, HG)), [0, 3], 'continua no turno dele'); esperaMeuTurno(e); igual(pt(e, objN(e, 1, HG)), [3, 3], 'acabou no meu turno');
  const f = cena({ campo: [pw(JP, 5), [0, GB]], mao: [A] }); habilK(f, JP, 0, alvoN(f, GB, 0)); igual(pt(f, objN(f, 0, GB)), [-1, 2], 'pode ser a minha também: poder negativo');
});
prova('Jace, the Perfected Mind', '+1 com "até uma": sem alvo a lealdade sobe do mesmo jeito', () => {
  const e = cena({ campo: [pw(JP, 5), [1, HG]], mao: [A] }); habilK(e, JP, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum') : -1); igual(pt(e, objN(e, 1, HG)), [3, 3]); igual(leal(objN(e, 0, JP)), 6);
});
prova('Jace, the Perfected Mind', '−2: o alvo tritura três e eu compro UMA carta (nenhum cemitério com 20); posso mirar em mim ou no oponente; lealdade 3', () => {
  const e = cena({ campo: [pw(JP, 5)], mao: [A] }); const g1 = grim(e, 1), m0 = mao(e); habilK(e, JP, 1, alvoJ(1)); igual(grim(e, 1), g1 - 3, 'ele triturou 3'); igual(cemit(e, 1).length, 3); igual(mao(e), m0 + 1, 'comprei uma'); igual(leal(objN(e, 0, JP)), 3);
  const f = cena({ campo: [pw(JP, 5)], mao: [A] }); const g0 = grim(f); habilK(f, JP, 1, alvoJ(0)); igual(grim(f), g0 - 3 - 1, 'eu triturei 3 e comprei 1'); igual(cemit(f).length, 3);
});
prova('Jace, the Perfected Mind', '−2: se algum cemitério tem 20+ cartas depois de triturar eu compro TRÊS (o do oponente com 17 + 3 = 20; com 16 + 3 = 19 só uma)', () => {
  const e = cena({ campo: [pw(JP, 5)], mao: [A] }); for (let i = 0; i < 17; i++) e.por(1, WA, { zona: 'cemiterio' }); const m0 = mao(e); habilK(e, JP, 1, alvoJ(1)); igual(cemit(e, 1).length, 20); igual(mao(e), m0 + 3, 'três cartas');
  const f = cena({ campo: [pw(JP, 5)], mao: [A] }); for (let i = 0; i < 16; i++) f.por(1, WA, { zona: 'cemiterio' }); const m1 = mao(f); habilK(f, JP, 1, alvoJ(1)); igual(cemit(f, 1).length, 19); igual(mao(f), m1 + 1, 'só uma');
  const g = cena({ campo: [pw(JP, 5)], mao: [A] }); for (let i = 0; i < 20; i++) g.por(0, WA, { zona: 'cemiterio' }); const m2 = mao(g); habilK(g, JP, 1, alvoJ(1)); igual(mao(g), m2 + 3, 'o MEU cemitério com 20 também conta (qualquer cemitério)');
});
prova('Jace, the Perfected Mind', '−X: o alvo tritura 3X cartas (X=2: seis; X=1: três); lealdade cai X; com X = lealdade Jace morre', () => {
  const e = cena({ campo: [pw(JP, 5)], mao: [A] }); const g1 = grim(e, 1); habilK(e, JP, 2, ou(xEsc(2), alvoJ(1))); igual(grim(e, 1), g1 - 6, 'seis trituradas'); igual(leal(objN(e, 0, JP)), 3, '5 − 2');
  const f = cena({ campo: [pw(JP, 5)], mao: [A] }); const h1 = grim(f, 1); habilK(f, JP, 2, ou(xEsc(5), alvoJ(1))); igual(grim(f, 1), h1 - 15, 'quinze'); ok(cemit(f).includes(JP), 'lealdade 0: morreu');
});
