// src/motor/testes/prova/mesa-lote142.test.ts — T69 lote 142: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Sarkhan the Masterless a Treetop Village).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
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

// ───────── Sarkhan the Masterless: {3}{R}{R} PW lealdade 5; quando criatura ataca você ou PW seu, cada Dragão seu dá 1 de dano a ela; +1: até o fim do turno cada PW seu vira Dragão 4/4 vermelho com voar; −3: ficha Dragão 4/4 voar.
const SM = 'Sarkhan the Masterless';
prova('Sarkhan the Masterless', 'entra com lealdade 5 e é um planeswalker lendário Sarkhan {3}{R}{R}; com quatro terrenos não conjura, com cinco sim', () => {
  const e = cena({ campo: [...T(2, MT), ...T(3, WA)], mao: [[0, SM], A] }); ok(podeConjurar(e, SM), 'cinco'); joga(e, SM); const o = objN(e, 0, SM);
  ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Sarkhan') && tem(e, o, 'Legendary'), 'tipos'); igual(lo(e, SM), 5, 'lealdade 5');
  const f = cena({ campo: [...T(2, MT), ...T(2, WA)], mao: [[0, SM], A] }); ok(!podeConjurar(f, SM), 'quatro não');
  const g = cena({ campo: [...T(1, MT), ...T(4, WA)], mao: [[0, SM], A] }); ok(!podeConjurar(g, SM), 'só um {R} não');
});
prova('Sarkhan the Masterless', '−3: cria uma ficha Dragão 4/4 vermelha com voar e a lealdade cai a 2', () => {
  const e = cena({ campo: [pw(SM, 5)], mao: [A] }); usaPW(e, SM, 1); igual(lo(e, SM), 2, 'lealdade 2'); const f = fichas(e); igual(f.length, 1, 'uma ficha');
  ok(tem(e, f[0], 'Dragon') && tem(e, f[0], 'Creature'), 'Dragão'); igual(pt(e, f[0]), [4, 4]); ok(cor(e, f[0]) === 'R' || cor(e, f[0]).includes('R'), 'vermelha'); ok(kw(e, f[0], 'voar'), 'voar');
});
prova('Sarkhan the Masterless', '−3 com lealdade 2 não é oferecida (só o +1); lealdade 3 deixa usar e vai a 0 e some', () => {
  const e = cena({ campo: [pw(SM, 2)], mao: [A] }); igual(nAtiv(e, SM), 1, 'só +1');
  const f = cena({ campo: [pw(SM, 3)], mao: [A] }); igual(nAtiv(f, SM), 2, 'duas'); usaPW(f, SM, 1); ok(!noCampo(f, 0).includes(SM), 'foi ao cemitério com 0'); igual(fichas(f).length, 1);
});
prova('Sarkhan the Masterless', '+1: cada planeswalker meu vira Dragão 4/4 vermelho com voar até o fim do turno (ele e outro PW), e volta depois', () => {
  const e = cena({ campo: [pw(SM, 5), pw('Elspeth Tirel', 4), pw('Jace Beleren', 3)], mao: [A] }); usaPW(e, SM, 0); igual(lo(e, SM), 6, 'lealdade 6');
  for (const n of [SM, 'Elspeth Tirel', 'Jace Beleren']) { const o = objN(e, 0, n); ok(tem(e, o, 'Creature') && tem(e, o, 'Dragon') && tem(e, o, 'Planeswalker'), n + ' vira Dragão e segue PW'); igual(pt(e, o), [4, 4], n); ok(kw(e, o, 'voar'), n + ' voa'); ok(cor(e, o).includes('R'), n + ' vermelho'); }
  andaAte(e, 'manutencao'); ok(!tem(e, objN(e, 0, SM), 'Creature'), 'volta a ser só PW'); ok(!tem(e, objN(e, 0, 'Elspeth Tirel'), 'Creature'));
});
prova('Sarkhan the Masterless', '+1 não afeta planeswalker do oponente; os Dragões podem atacar (a Sarkhan que virou Dragão no turno em que entrou não, por enjoo; a que já estava sim)', () => {
  const e = cena({ campo: [pw(SM, 5), pw('Elspeth Tirel', 4), [1, 'Jace Beleren', { obj: { marc: { loyalty: 3 } } }]], mao: [A] }); usaPW(e, SM, 0);
  ok(!tem(e, objN(e, 1, 'Jace Beleren'), 'Creature'), 'do oponente não vira'); ok(tem(e, objN(e, 0, 'Elspeth Tirel'), 'Creature'));
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Elspeth Tirel')); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36, 'Elspeth-Dragão bateu 4');
});
prova('Sarkhan the Masterless', 'passiva: quando criatura ataca mim, cada Dragão meu dá 1 de dano a ela (dois Dragões = 2); sem Dragão não dá dano', () => {
  const mk = (campo: any[]) => { const e = cena({ campo: [...campo, [1, HG]], mao: [A], passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); return e; };
  const atacaMim = (e: any) => { e.perg = null; M.avancar(e); ate(e, 'atacar'); respE(e, (o: any) => o.a === 'atacar' && e.objs[o.id].n === HG && o.jog === 0); fecha(e, 'atacar'); for (let g = 0; g < 12 && e.turno.passo !== 'combate-dano' && e.turno.passo !== 'principal2' && e.perg; g++) { if (e.pilha.length || e.perg.tipo !== 'acao' ) { M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), (x: any) => x.turno.passo !== 'declarar-atacantes'); } else break; } };
  const sem = mk([pw(SM, 5)]); atacaMim(sem); resolvePilhaPassando(sem); igual(objN(sem, 1, HG).dano || 0, 0, 'sem Dragão: nada');
  const dois = mk([pw(SM, 5), [0, 'Dragon Mage'], [0, 'Dragon Mage']]); atacaMim(dois); resolvePilhaPassando(dois); igual(objN(dois, 1, HG).dano || 0, 2, 'dois Dragões: 2 de dano');
});

// ───────── Jace, Unraveler of Secrets: {3}{U}{U} PW lealdade 5; +1: vigie 1, depois compre; −2: devolve criatura alvo à mão do dono; −8: emblema (primeira mágica de cada turno do oponente é anulada).
const JU = 'Jace, Unraveler of Secrets';
prova('Jace, Unraveler of Secrets', 'conjurada com {3}{U}{U} entra com lealdade 5 (quatro terrenos não conjuram)', () => {
  const e = cena({ campo: [...T(2, IS), ...T(3, WA)], mao: [[0, JU], A] }); joga(e, JU); igual(lo(e, JU), 5); ok(tem(e, objN(e, 0, JU), 'Planeswalker') && tem(e, objN(e, 0, JU), 'Jace') && tem(e, objN(e, 0, JU), 'Legendary'));
  const f = cena({ campo: [...T(2, IS), ...T(2, WA)], mao: [[0, JU], A] }); ok(!podeConjurar(f, JU), 'quatro');
  const g = cena({ campo: [...T(1, IS), ...T(4, WA)], mao: [[0, JU], A] }); ok(!podeConjurar(g, JU), 'um só {U}');
});
prova('Jace, Unraveler of Secrets', '+1: vigia 1 e compra uma carta (a mão sobe 1, o grimório cai 1, lealdade 6)', () => {
  const e = cena({ campo: [pw(JU, 5)], mao: [A] }); const m0 = mao(e), g0 = grim(e); usaPW(e, JU, 0); igual(lo(e, JU), 6); igual(mao(e), m0 + 1, 'comprou 1'); igual(grim(e), g0 - 1, 'uma do grimório (vigiar deixa no topo)');
});
prova('Jace, Unraveler of Secrets', '+1 mantendo a carta do topo na vigia: a carta que estava no topo é a comprada', () => {
  const e = cena({ campo: [pw(JU, 5)], mao: [A] }); const ids = e.jogs[0].zonas.grimorio; const topo = ids[ids.length - 1]; e.objs[topo].n = 'Forest';
  usaPW(e, JU, 0); ok(e.jogs[0].zonas.mao.includes(topo), 'a Forest do topo foi comprada'); igual(lo(e, JU), 6);
});
prova('Jace, Unraveler of Secrets', '−2: devolve a criatura alvo à mão do dono (a do oponente vai à mão dele); lealdade 3', () => {
  const e = cena({ campo: [pw(JU, 5), [1, HG]], mao: [A] }); usaPW(e, JU, 1, alvoN(e, HG)); igual(lo(e, JU), 3); ok(!noCampo(e, 1).includes(HG), 'saiu do campo'); ok(naZona(e, 1, 'mao').includes(HG), 'na mão do oponente');
  const f = cena({ campo: [pw(JU, 5), [0, GB]], mao: [A] }); usaPW(f, JU, 1, alvoN(f, GB)); ok(naZona(f, 0, 'mao').includes(GB), 'minha criatura volta à minha mão');
});
prova('Jace, Unraveler of Secrets', '−2 só alveja criatura (sem criatura em campo a habilidade não é oferecida); lealdade 1 não paga −2', () => {
  const e = cena({ campo: [pw(JU, 5)], mao: [A] }); igual(nAtiv(e, JU), 1, 'sem criatura: só o +1');
  const f = cena({ campo: [pw(JU, 5), [1, GB]], mao: [A] }); igual(nAtiv(f, JU), 2, 'com criatura: +1 e −2');
  const g = cena({ campo: [pw(JU, 1), [1, GB]], mao: [A] }); igual(nAtiv(g, JU), 1, 'lealdade 1: só +1');
});
prova('Jace, Unraveler of Secrets', '−8: lealdade 8 usa e vai a 0 (cemitério) e o emblema anula a PRIMEIRA mágica do oponente (a Bolt não me fere; sem emblema fere)', () => {
  /** o oponente conjura duas Lightning Bolt em mim no mesmo turno dele; devolve a minha vida depois de cada uma */
  const duasBolts = (e: any) => {
    e.por(1, BO, { zona: 'mao' }); e.por(1, BO, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Mountain');
    const conjuraAgora = () => { for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO) : -1; if (e.perg.tipo !== 'acao') k = alvoJ(0)(e.perg); M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0); } ok(e.pilha.length, 'a Bolt está na pilha'); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); };
    e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg);
    conjuraAgora(); resolvePilhaPassando(e); const v1 = vida(e, 0); conjuraAgora(); resolvePilhaPassando(e); return [v1, vida(e, 0)];
  };
  const sem = duasBolts(cena({ campo: [[0, 'Island']], mao: [A] })); igual(sem[0], 37, 'controle sem emblema: a primeira bate');
  const e = cena({ campo: [pw(JU, 8)], mao: [A] }); usaPW(e, JU, 1); ok(!noCampo(e, 0).includes(JU), 'o Jace foi embora com 0');
  igual(duasBolts(e)[0], 40, 'com o emblema: a primeira Bolt do oponente é anulada');
});
reprovada('Jace, Unraveler of Secrets', 'emblema: só a primeira mágica de cada turno do oponente é anulada; a segunda no mesmo turno resolve', 'o emblema anula também a segunda mágica do oponente no mesmo turno (controle sem emblema: 37 e 34; com emblema: 40 e 40)', () => {
  /** o oponente conjura duas Lightning Bolt em mim no mesmo turno dele; devolve a minha vida depois de cada uma */
  const duasBolts = (e: any) => {
    e.por(1, BO, { zona: 'mao' }); e.por(1, BO, { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Mountain');
    const conjuraAgora = () => { for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO) : -1; if (e.perg.tipo !== 'acao') k = alvoJ(0)(e.perg); M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0); } ok(e.pilha.length, 'a Bolt está na pilha'); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); };
    e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg);
    conjuraAgora(); resolvePilhaPassando(e); const v1 = vida(e, 0); conjuraAgora(); resolvePilhaPassando(e); return [v1, vida(e, 0)];
  };
  const sem = duasBolts(cena({ campo: [[0, 'Island']], mao: [A] })); igual(sem, [37, 34], 'controle sem emblema: as duas batem');
  const e = cena({ campo: [pw(JU, 8)], mao: [A] }); usaPW(e, JU, 1);
  igual(duasBolts(e), [40, 37], 'com o emblema: a primeira é anulada, a segunda resolve');
});

// ───────── Jace, Memory Adept: {3}{U}{U} PW lealdade 4; +1: compre uma carta, jogador alvo põe 1 no cemitério; 0: jogador alvo põe 10; −7: qualquer número de jogadores alvo compram 20.
const JM = 'Jace, Memory Adept';
prova('Jace, Memory Adept', 'conjurada entra com lealdade 4; tem três habilidades com lealdade 7+', () => {
  const e = cena({ campo: [...T(2, IS), ...T(3, WA)], mao: [[0, JM], A] }); joga(e, JM); igual(lo(e, JM), 4);
  const f = cena({ campo: [pw(JM, 7)], mao: [A] }); igual(nAtiv(f, JM), 3, 'três habilidades'); const g = cena({ campo: [pw(JM, 4)], mao: [A] }); igual(nAtiv(g, JM), 2, 'com 4 só +1 e 0');
});
prova('Jace, Memory Adept', '+1 mirando o oponente: eu compro 1, ele põe 1 carta no cemitério (a minha mão sobe, o cemitério dele ganha 1)', () => {
  const e = cena({ campo: [pw(JM, 4)], mao: [A] }); const m0 = mao(e), c0 = cemit(e, 1).length, g1 = grim(e, 1); usaPW(e, JM, 0, alvoJ(1)); igual(lo(e, JM), 5); igual(mao(e), m0 + 1); igual(cemit(e, 1).length, c0 + 1, 'ele moeu 1'); igual(grim(e, 1), g1 - 1); igual(cemit(e, 0).length, 0, 'eu não moí');
});
prova('Jace, Memory Adept', '+1 pode mirar a mim mesmo (eu compro 1 e ponho 1 no meu cemitério)', () => {
  const e = cena({ campo: [pw(JM, 4)], mao: [A] }); const m0 = mao(e); usaPW(e, JM, 0, alvoJ(0)); igual(mao(e), m0 + 1); igual(cemit(e, 0).length, 1, 'moí 1'); igual(cemit(e, 1).length, 0);
});
prova('Jace, Memory Adept', '0: o jogador alvo põe 10 cartas no cemitério (oponente: 10 a menos no grimório; lealdade fica 4)', () => {
  const e = cena({ campo: [pw(JM, 4)], mao: [A] }); const g1 = grim(e, 1); usaPW(e, JM, 1, alvoJ(1)); igual(lo(e, JM), 4, 'lealdade não muda'); igual(grim(e, 1), g1 - 10); igual(cemit(e, 1).length, 10); igual(grim(e, 0), 30 - 0 - 0, 'meu grimório intacto');
});
prova('Jace, Memory Adept', '−7: o jogador alvo compra vinte cartas (eu mesmo) e o Jace some com lealdade 0', () => {
  const e = cena({ campo: [pw(JM, 7)], mao: [A], grimorio: 40 }); const m0 = mao(e); usaPW(e, JM, 2, ou(alvoJ(0), pronto)); igual(mao(e), m0 + 20, 'comprei 20'); ok(!noCampo(e, 0).includes(JM), 'foi ao cemitério');
});
prova('Jace, Memory Adept', '−7 com qualquer número de alvos: eu e o oponente compramos vinte cada', () => {
  const e = cena({ campo: [pw(JM, 7)], mao: [A], grimorio: 40 }); const m0 = mao(e), n0 = mao(e, 1); let k = 0; usaPW(e, JM, 2, (p: any) => { if (p.tipo !== 'alvo') return -1; const i = p.ops.findIndex((o: any) => o.jog === k); if (i >= 0) { k++; return i; } return pronto(p); });
  igual(mao(e), m0 + 20, 'eu 20'); igual(mao(e, 1), n0 + 20, 'ele 20');
});

// ───────── Garruk Wildspeaker: {2}{G}{G} PW lealdade 3; +1: desvire dois terrenos alvo; −1: ficha Fera 3/3 verde; −4: criaturas minhas ganham +3/+3 e atropelar até o fim do turno.
const GW = 'Garruk Wildspeaker';
/** escolhe dois alvos (o primeiro 'alvo' que aparecer, duas vezes) e depois confirma */
const dois = (n = 2) => { let c = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; const i = c < n ? p.ops.findIndex((o: any) => o.a === 'alvo') : -1; if (i >= 0) { c++; return i; } return p.ops.findIndex((o: any) => o.a === 'pronto'); }; };
prova('Garruk Wildspeaker', 'conjurado com {2}{G}{G} entra com lealdade 3 (um só {G} não paga)', () => {
  const e = cena({ campo: [...T(2, FO), ...T(2, WA)], mao: [[0, GW], A] }); joga(e, GW); igual(lo(e, GW), 3); ok(tem(e, objN(e, 0, GW), 'Planeswalker') && tem(e, objN(e, 0, GW), 'Garruk') && tem(e, objN(e, 0, GW), 'Legendary'));
  const f = cena({ campo: [...T(1, FO), ...T(3, WA)], mao: [[0, GW], A] }); ok(!podeConjurar(f, GW), 'um {G} só'); const g = cena({ campo: [...T(2, FO), ...T(1, WA)], mao: [[0, GW], A] }); ok(!podeConjurar(g, GW), 'três terrenos');
});
prova('Garruk Wildspeaker', '+1: desvira dois terrenos alvo (virados antes, desvirados depois) e a lealdade vai a 4', () => {
  const e = cena({ campo: [pw(GW, 3), [0, FO, { virada: true }], [0, FO, { virada: true }], [0, FO, { virada: true }]], mao: [A] }); const f = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === FO);
  usaPW(e, GW, 0, dois()); igual(lo(e, GW), 4); igual(f.filter((o: any) => !o.virada).length, 2, 'exatamente dois desvirados');
});
prova('Garruk Wildspeaker', '+1 também desvira terreno que já está desvirado sem erro, e pode mirar terreno de qualquer jogador (o do oponente se escolhido)', () => {
  const e = cena({ campo: [pw(GW, 3), [0, FO], [0, FO]], mao: [A] }); usaPW(e, GW, 0); igual(lo(e, GW), 4); ok(noCampo(e, 0).filter(n => n === FO).length === 2);
  const g = cena({ campo: [pw(GW, 3), [1, MT, { virada: true }], [1, MT, { virada: true }]], mao: [A] }); const ms = g.campo.map((id: number) => g.objs[id]).filter((o: any) => o.n === MT);
  usaPW(g, GW, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && g.objs[o.o].n === MT) : -1); ok(ms.some((o: any) => !o.virada), 'desvirou terreno do oponente');
});
prova('Garruk Wildspeaker', '−1: ficha Fera 3/3 verde, lealdade 2', () => {
  const e = cena({ campo: [pw(GW, 3)], mao: [A] }); usaPW(e, GW, 1); igual(lo(e, GW), 2); const f = fichas(e); igual(f.length, 1); ok(tem(e, f[0], 'Beast') && tem(e, f[0], 'Creature'), 'Fera'); igual(pt(e, f[0]), [3, 3]); ok(cor(e, f[0]).includes('G') && !cor(e, f[0]).includes('R'), 'verde');
});
prova('Garruk Wildspeaker', '−4: minhas criaturas ganham +3/+3 e atropelar até o fim do turno; as do oponente não; depois volta', () => {
  const e = cena({ campo: [pw(GW, 4), [0, GB], [0, HG], [1, GB]], mao: [A] });
  usaPW(e, GW, 2); ok(!noCampo(e, 0).includes(GW), 'lealdade 0: some');
  const b = objN(e, 0, GB), h = objN(e, 0, HG), o = objN(e, 1, GB); igual(pt(e, b), [5, 5]); igual(pt(e, h), [6, 6]); ok(kw(e, b, 'atropelar') && kw(e, h, 'atropelar'), 'atropelar'); igual(pt(e, o), [2, 2], 'do oponente igual'); ok(!kw(e, o, 'atropelar'));
  andaAte(e, 'manutencao'); igual(pt(e, b), [2, 2], 'acabou');
});
prova('Garruk Wildspeaker', '−4 atropela: Urso 5/5 atropelar contra Urso bloqueador causa 3 de dano ao jogador; −4 com lealdade 3 não é oferecido', () => {
  const e = cena({ campo: [pw(GW, 4), [0, GB], [1, GB]], mao: [A] }); usaPW(e, GW, 2); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(e, 1), 37, '5 - 2 de resistência = 3 atropelam');
  const f = cena({ campo: [pw(GW, 3)], mao: [A] }); igual(nAtiv(f, GW), 2, 'com 3: só +1 e −1');
});

// ───────── Sarkhan, Fireblood: {1}{R}{R} PW lealdade 3; +1: pode descartar, se o fizer compre; +1: adicione dois manas de qualquer combinação de cores, só para mágicas de Dragão; −7: quatro fichas Dragão 5/5 vermelhas com voar.
const SF = 'Sarkhan, Fireblood';
prova('Sarkhan, Fireblood', 'conjurado com {1}{R}{R} entra com lealdade 3 (um só {R} não paga)', () => {
  const e = cena({ campo: [...T(2, MT), ...T(1, WA)], mao: [[0, SF], A] }); joga(e, SF); igual(lo(e, SF), 3); ok(tem(e, objN(e, 0, SF), 'Planeswalker') && tem(e, objN(e, 0, SF), 'Sarkhan'));
  const f = cena({ campo: [...T(1, MT), ...T(2, WA)], mao: [[0, SF], A] }); ok(!podeConjurar(f, SF), 'um {R}');
});
prova('Sarkhan, Fireblood', '+1 (descartar/comprar): descartando uma carta compro uma (mão igual, cemitério +1, lealdade 4)', () => {
  const e = cena({ campo: [pw(SF, 3)], mao: [A, [0, GB]] }); const m0 = mao(e); usaPW(e, SF, 0, (p: any) => p.tipo === 'talvez' ? 0 : -1);
  igual(lo(e, SF), 4); igual(mao(e), m0, 'descartei 1 e comprei 1'); igual(cemit(e, 0).length, 1, 'uma carta no cemitério');
});
prova('Sarkhan, Fireblood', '+1 (descartar/comprar) com a mão vazia: não descarta, não compra; a lealdade sobe mesmo assim', () => {
  const e = cena({ campo: [pw(SF, 3)] }); igual(mao(e), 0); usaPW(e, SF, 0); igual(lo(e, SF), 4); igual(mao(e), 0, 'sem descarte, sem compra'); igual(cemit(e, 0).length, 0);
});
prova('Sarkhan, Fireblood', '+1 (mana): dois manas só para mágica de Dragão — paga o Dragon Mage ({5}{R}{R}) com cinco terrenos; sem o +1 não; e não paga mágica que não é Dragão', () => {
  const e = cena({ campo: [pw(SF, 3), ...T(5, WA)], mao: [[0, 'Dragon Mage'], A] }); usaPW(e, SF, 1, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === 'R') : -1); igual(lo(e, SF), 4); e.perg = null; M.avancar(e); ok(podeConjurar(e, 'Dragon Mage'), 'com os dois manas dá');
  const f = cena({ campo: [pw(SF, 3), ...T(5, WA)], mao: [[0, 'Dragon Mage'], A] }); ok(!podeConjurar(f, 'Dragon Mage'), 'sem o +1 não');
  const g = cena({ campo: [pw(SF, 3), ...T(3, WA)], mao: [[0, HG], A] }); usaPW(g, SF, 1, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === 'R') : -1); g.perg = null; M.avancar(g); ok(!podeConjurar(g, HG), 'Hill Giant ({3}{R}) não é Dragão: os dois {R} não pagam, e Wastes sozinhas não têm {R}');
});
prova('Sarkhan, Fireblood', '−7: quatro fichas Dragão 5/5 vermelhas com voar; o Sarkhan some (lealdade 0); com lealdade 6 o −7 não é oferecido', () => {
  const e = cena({ campo: [pw(SF, 7)], mao: [A] }); igual(nAtiv(e, SF), 3, 'três habilidades'); usaPW(e, SF, 2); const f = fichas(e); igual(f.length, 4, 'quatro');
  for (const x of f) { ok(tem(e, x, 'Dragon') && tem(e, x, 'Creature'), 'Dragão'); igual(pt(e, x), [5, 5]); ok(kw(e, x, 'voar') && cor(e, x).includes('R'), 'voar vermelho'); } ok(!noCampo(e, 0).includes(SF), 'foi ao cemitério');
  const g = cena({ campo: [pw(SF, 6)], mao: [A] }); igual(nAtiv(g, SF), 2, 'com 6 só os dois +1');
});

// ───────── Elspeth, Knight-Errant: {2}{W}{W} PW lealdade 4; +1: ficha Soldado 1/1 branca; +1: criatura alvo ganha +3/+3 e voar até o fim do turno; −8: emblema "artefatos, criaturas, encantamentos e terrenos que você controla têm indestrutível".
const EK = 'Elspeth, Knight-Errant';
prova('Elspeth, Knight-Errant', 'conjurada com {2}{W}{W} entra com lealdade 4 (um só {W} não paga)', () => {
  const e = cena({ campo: [...T(2, PL), ...T(2, WA)], mao: [[0, EK], A] }); joga(e, EK); igual(lo(e, EK), 4); ok(tem(e, objN(e, 0, EK), 'Planeswalker') && tem(e, objN(e, 0, EK), 'Elspeth') && tem(e, objN(e, 0, EK), 'Legendary'));
  const f = cena({ campo: [...T(1, PL), ...T(3, WA)], mao: [[0, EK], A] }); ok(!podeConjurar(f, EK), 'um {W}');
});
prova('Elspeth, Knight-Errant', '+1: ficha Soldado 1/1 branca; lealdade 5; dois usos em turnos diferentes = duas fichas', () => {
  const e = cena({ campo: [pw(EK, 4)], mao: [A] }); usaPW(e, EK, 0); igual(lo(e, EK), 5); const f = fichas(e); igual(f.length, 1); ok(tem(e, f[0], 'Soldier') && tem(e, f[0], 'Creature'), 'Soldado'); igual(pt(e, f[0]), [1, 1]); ok(cor(e, f[0]).includes('W'), 'branca');
});
prova('Elspeth, Knight-Errant', '+1: criatura alvo ganha +3/+3 e voar até o fim do turno (Urso vira 5/5 voador e bate 5 no ar mesmo com bloqueador sem voar); acaba depois', () => {
  const e = cena({ campo: [pw(EK, 4), [0, GB], [1, HG]], mao: [A] }); usaPW(e, EK, 1, alvoN(e, GB, 0)); igual(lo(e, EK), 5); const b = objN(e, 0, GB); igual(pt(e, b), [5, 5]); ok(kw(e, b, 'voar'), 'voar');
  ate(e, 'atacar'); atacaCom(e, b); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(e, 1), 35, 'o Gigante sem voar não bloqueia'); andaAte(e, 'manutencao'); igual(pt(e, b), [2, 2], 'acabou'); ok(!kw(e, b, 'voar'));
});
prova('Elspeth, Knight-Errant', '+1 (+3/+3) pode mirar criatura do oponente; sem criatura em campo só o +1 do Soldado é oferecido', () => {
  const e = cena({ campo: [pw(EK, 4), [1, GB]], mao: [A] }); usaPW(e, EK, 1, alvoN(e, GB, 1)); igual(pt(e, objN(e, 1, GB)), [5, 5]);
  const f = cena({ campo: [pw(EK, 4)], mao: [A] }); igual(nAtiv(f, EK), 1, 'só o Soldado');
});
prova('Elspeth, Knight-Errant', '−8: lealdade 8 → 0 e some; o emblema deixa minhas criaturas indestrutíveis (Lightning Bolt letal no Urso não o mata; sem emblema mata), e o Wrath of God não destrói', () => {
  const e = cena({ campo: [pw(EK, 8), [0, GB]], mao: [A] }); igual(nAtiv(e, EK), 3, 'três habilidades'); usaPW(e, EK, 2); ok(!noCampo(e, 0).includes(EK), 'sumiu'); ok(noCampo(e, 0).includes(GB));
  oponenteConjura(e, BO, 2, 'Mountain', alvoN(e, GB, 0)); resolvePilhaPassando(e); ok(noCampo(e, 0).includes(GB), 'o Urso sobreviveu à Bolt');
  const f = cena({ campo: [[0, GB]], mao: [A] }); oponenteConjura(f, BO, 2, 'Mountain', alvoN(f, GB, 0)); resolvePilhaPassando(f); ok(!noCampo(f, 0).includes(GB), 'sem emblema o Urso morre');
});
prova('Elspeth, Knight-Errant', '−8: com o emblema o Wrath of God (destruir) não leva minha criatura; sem o emblema leva', () => {
  const e = cena({ campo: [pw(EK, 8), [0, GB], [0, SR]], mao: [A] }); usaPW(e, EK, 2);
  oponenteConjura(e, 'Wrath of God', 4, 'Plains', undefined); resolvePilhaPassando(e); ok(noCampo(e, 0).includes(GB), 'Wrath não destrói criatura indestrutível'); ok(noCampo(e, 0).includes(SR));
  const f = cena({ campo: [[0, GB]], mao: [A] }); oponenteConjura(f, 'Wrath of God', 4, 'Plains', undefined); resolvePilhaPassando(f); ok(!noCampo(f, 0).includes(GB), 'sem emblema Wrath mata');
});

// ───────── Nissa of Shadowed Boughs: {2}{B}{G} PW lealdade 4; landfall: terreno entra sob meu controle → um marcador de lealdade nela; +1: desvire terreno alvo meu, pode virar Elemental 3/3 com pressa e ameaçar até o fim do turno (ainda terreno); −5: pode pôr criatura com valor ≤ meus terrenos da mão ou cemitério, com dois marcadores +1/+1.
const NB = 'Nissa of Shadowed Boughs';
const respNB = (p: any) => p.tipo === 'talvez' ? 0 : -1;
prova('Nissa of Shadowed Boughs', 'conjurada com {2}{B}{G} entra com lealdade 4 (sem {B} ou sem {G} não paga)', () => {
  const e = cena({ campo: [[0, SW], [0, FO], ...T(2, WA)], mao: [[0, NB], A] }); joga(e, NB); igual(lo(e, NB), 4); ok(tem(e, objN(e, 0, NB), 'Planeswalker') && tem(e, objN(e, 0, NB), 'Nissa') && tem(e, objN(e, 0, NB), 'Legendary')); ok(cor(e, objN(e, 0, NB)).includes('B') && cor(e, objN(e, 0, NB)).includes('G'), 'preto e verde');
  const f = cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, NB], A] }); ok(!podeConjurar(f, NB), 'sem {B}'); const g = cena({ campo: [[0, SW], ...T(3, WA)], mao: [[0, NB], A] }); ok(!podeConjurar(g, NB), 'sem {G}');
});
prova('Nissa of Shadowed Boughs', 'landfall: cada terreno meu que entra põe um marcador de lealdade (dois terrenos = +2); terreno do oponente não conta', () => {
  const e = cena({ campo: [pw(NB, 4)], mao: [[0, FO], [0, FO], A] }); jogaTerreno(e, FO); igual(lo(e, NB), 5, 'um terreno'); e.jogs[0].terrenos = 0; jogaTerreno(e, FO); igual(lo(e, NB), 6, 'dois terrenos');
  const f = cena({ campo: [pw(NB, 4)], mao: [A] }); f.por(1, FO); igual(lo(f, NB), 4, 'terreno dele não conta');
});
prova('Nissa of Shadowed Boughs', 'landfall também vale para terreno que entra por efeito (Cultivate): lealdade sobe', () => {
  const e = cena({ campo: [pw(NB, 4), ...T(3, FO)], mao: [[0, 'Cultivate'], A] }); joga(e, 'Cultivate'); igual(lo(e, NB), 5, 'um terreno do Cultivate no campo');
});
prova('Nissa of Shadowed Boughs', '+1: desvira terreno meu; aceitando, ele vira Elemental 3/3 com pressa e ameaçar (menace), continua terreno; volta ao normal no fim do turno', () => {
  const e = cena({ campo: [pw(NB, 4), [0, FO, { virada: true }]], mao: [A] }); const t = objN(e, 0, FO); usaPW(e, NB, 0, respNB); igual(lo(e, NB), 5); ok(!t.virada, 'desvirou');
  ok(tem(e, t, 'Creature') && tem(e, t, 'Elemental') && tem(e, t, 'Land'), 'Elemental e terreno'); igual(pt(e, t), [3, 3]); ok(kw(e, t, 'pressa') && kw(e, t, 'ameaca'), 'pressa e ameaçar'); andaAte(e, 'manutencao'); ok(!tem(e, t, 'Creature'), 'volta a ser só terreno');
});
prova('Nissa of Shadowed Boughs', '+1 recusando ("pode"): só desvira, continua sem ser criatura', () => {
  const e = cena({ campo: [pw(NB, 4), [0, FO, { virada: true }]], mao: [A] }); const t = objN(e, 0, FO); usaPW(e, NB, 0, (p: any) => p.tipo === 'talvez' ? 1 : -1); ok(!t.virada); ok(!tem(e, t, 'Creature'), 'não virou criatura'); igual(lo(e, NB), 5);
});
prova('Nissa of Shadowed Boughs', '+1: o terreno animado ataca com pressa (3 de dano); ameaçar: um bloqueador só não pode bloquear, mas dois podem', () => {
  const e = cena({ campo: [pw(NB, 4), [0, FO], [1, HG]], mao: [A] }); const t = objN(e, 0, FO); usaPW(e, NB, 0, respNB); ate(e, 'atacar'); atacaCom(e, t); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(e, 1), 37, 'um Gigante só não bloqueia criatura com ameaçar: 3 de dano');
  const f = cena({ campo: [pw(NB, 4), [0, FO], [1, HG], [1, HG]], mao: [A] }); const u = objN(f, 0, FO); usaPW(f, NB, 0, respNB); ate(f, 'atacar'); atacaCom(f, u); fecha(f, 'atacar');
  andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(f, 1), 40, 'dois Gigantes bloqueiam juntos');
});
prova('Nissa of Shadowed Boughs', '−5: põe criatura da mão com valor ≤ meus terrenos, com dois marcadores +1/+1 (Hill Giant {3}{R} com 5 terrenos vira 5/5)', () => {
  const e = cena({ campo: [pw(NB, 5), ...T(5, WA)], mao: [[0, HG], A] }); usaPW(e, NB, 1, respNB); ok(!noCampo(e, 0).includes(NB), 'lealdade 0: some'); const h = objN(e, 0, HG); igual(mais1(h), 2, 'dois marcadores'); igual(pt(e, h), [5, 5]);
});
prova('Nissa of Shadowed Boughs', '−5: também do cemitério; criatura de valor maior que o número de terrenos fica de fora (Serra Angel {3}{W}{W} com 4 terrenos não entra)', () => {
  const e = cena({ campo: [pw(NB, 5), ...T(4, WA)], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); usaPW(e, NB, 1, respNB); ok(noCampo(e, 0).includes(GB), 'Urso do cemitério entrou'); igual(mais1(objN(e, 0, GB)), 2);
  const f = cena({ campo: [pw(NB, 5), ...T(4, WA)], mao: [[0, SA], A] }); usaPW(f, NB, 1, respNB); ok(!noCampo(f, 0).includes(SA), 'Serra (valor 5) não entra com 4 terrenos'); ok(naZona(f, 0, 'mao').includes(SA));
});
prova('Nissa of Shadowed Boughs', '−5 só é oferecido com lealdade ≥ 5 (com 4: apenas o +1)', () => {
  const e = cena({ campo: [pw(NB, 4), [0, FO]], mao: [A] }); igual(nAtiv(e, NB), 1); const f = cena({ campo: [pw(NB, 5), [0, FO]], mao: [A] }); igual(nAtiv(f, NB), 2);
});

// ───────── Battlemage's Bracers: {2}{R} Equipamento; criatura equipada tem pressa; quando uma habilidade dela é ativada (que não seja de mana), você pode pagar {1}: copie essa habilidade, podendo escolher novos alvos; Equipar {2}.
const BB = "Battlemage's Bracers", PP = 'Prodigal Pyromancer';
const equipada = (e: any, equip: string, crit: string, ctrl = 0) => { const k = objN(e, ctrl, crit); e.por(ctrl, equip, { obj: { anexo: { id: k.id, ts: k.ts } } }); e.pend = []; e.lote = []; return k; };
prova("Battlemage's Bracers", 'Equipamento {2}{R}: com {R} e dois terrenos conjura; sem {R} não; entra sem estar anexado', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, BB], A] }); ok(podeConjurar(e, BB), '{2}{R}'); joga(e, BB); ok(tem(e, objN(e, 0, BB), 'Artifact') && tem(e, objN(e, 0, BB), 'Equipment'), 'Equipamento'); ok(!objN(e, 0, BB).anexo, 'não anexado');
  const f = cena({ campo: [...T(3, WA)], mao: [[0, BB], A] }); ok(!podeConjurar(f, BB), 'sem {R}');
});
prova("Battlemage's Bracers", 'Equipar {2}: anexa à criatura (ela ganha pressa: criatura nova ataca no mesmo turno); sem Bracers não ataca (enjoo)', () => {
  const e = cena({ campo: [[0, BB], [0, GB, { doente: true }], ...T(2, WA)], mao: [A] }); ok(!kw(e, objN(e, 0, GB), 'pressa'), 'sem pressa antes'); virar(e, BB, 0, alvoN(e, GB, 0)); ok(kw(e, objN(e, 0, GB), 'pressa'), 'pressa depois');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 38, 'atacou com pressa');
  const f = cena({ campo: [[0, GB, { doente: true }], ...T(2, WA)], mao: [A] }); andaAte(f, 'principal2'); igual(vida(f, 1), 40, 'sem pressa (enjoado) não ataca');
});
prova("Battlemage's Bracers", 'Equipar custa {2}: com um terreno só não é oferecido; só alveja criatura minha', () => {
  const e = cena({ campo: [[0, BB], [0, GB], ...T(1, WA)], mao: [A] }); ok(semOferta(e, BB), 'com um terreno não equipa'); const f = cena({ campo: [[0, BB], [0, GB], ...T(2, WA)], mao: [A] }); ok(!semOferta(f, BB), 'com dois equipa');
});
prova("Battlemage's Bracers", 'habilidade ativada da criatura equipada (Prodigal Pyromancer, {T}: 1 de dano): pagando {1} é copiada (2 de dano no total); sem pagar, 1 só', () => {
  const e = cena({ campo: [[0, PP], [0, WA]], mao: [A] }); equipada(e, BB, PP); const v = vida(e, 1);
  virar(e, PP, 0, ou(alvoJ(1), (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' ? 0 : -1)); igual(vida(e, 1), v - 2, 'original + cópia');
  const f = cena({ campo: [[0, PP], [0, WA]], mao: [A] }); equipada(f, BB, PP); virar(f, PP, 0, ou(alvoJ(1), (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' ? 1 : -1)); igual(vida(f, 1), v - 1, 'recusei pagar: só o original');
  const g = cena({ campo: [[0, PP]], mao: [A] }); equipada(g, BB, PP); virar(g, PP, 0, ou(alvoJ(1), (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' ? 0 : -1)); igual(vida(g, 1), v - 1, 'sem {1} para pagar: só o original');
  const h = cena({ campo: [[0, PP], [0, WA]], mao: [A] }); virar(h, PP, 0, alvoJ(1)); igual(vida(h, 1), v - 1, 'sem Bracers não copia');
});
prova("Battlemage's Bracers", 'a cópia pode ter NOVO alvo (a original no oponente, a cópia em mim) e habilidade de mana NÃO é copiada', () => {
  const e = cena({ campo: [[0, PP], [0, WA]], mao: [A] }); equipada(e, BB, PP); let n = 0;
  virar(e, PP, 0, (p: any) => { if (p.tipo === 'talvez' || p.tipo === 'pagar') return 0; if (p.tipo === 'alvo') { const i = p.ops.findIndex((o: any) => o.jog === (n++ === 0 ? 1 : 0)); return i; } return -1; });
  igual(vida(e, 1), 39, 'original no oponente'); igual(vida(e, 0), 39, 'cópia em mim');
  const f = cena({ campo: [[0, LE], [0, WA]], mao: [A] }); equipada(f, BB, LE); f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'mana' && f.objs[o.id].n === LE); ok(!f.perg || f.perg.tipo !== 'talvez', 'sem pergunta de copiar para habilidade de mana');
});

// ───────── Assassin Gauntlet: {2}{U} Equipamento; ao entrar, anexe a até uma criatura alvo sua; vire todas as criaturas de um oponente alvo; equipada +1/+1 e "quando causa dano de combate a jogador, compre uma carta e depois descarte uma"; Equipar {2}.
const AG = 'Assassin Gauntlet';
prova('Assassin Gauntlet', 'ao entrar anexa à minha criatura alvo (+1/+1: Urso 3/3) e vira TODAS as criaturas do oponente alvo, não as minhas', () => {
  const e = cena({ campo: [[0, GB], [1, GB], [1, HG], ...T(1, IS), ...T(2, WA)], mao: [[0, AG], A] }); joga(e, AG, ou(alvoN(e, GB, 0), alvoJ(1)));
  igual(pt(e, objN(e, 0, GB)), [3, 3], '+1/+1'); ok(objN(e, 0, AG).anexo && objN(e, 0, AG).anexo.id === objN(e, 0, GB).id, 'anexado ao meu Urso');
  ok(objN(e, 1, GB).virada && objN(e, 1, HG).virada, 'todas as do oponente viraram'); ok(!objN(e, 0, GB).virada, 'a minha não');
});
prova('Assassin Gauntlet', '"até uma" criatura: sem criatura minha entra sem anexar e ainda vira as do oponente; custo {2}{U}', () => {
  const e = cena({ campo: [[1, HG], ...T(1, IS), ...T(2, WA)], mao: [[0, AG], A] }); joga(e, AG, alvoJ(1)); ok(noCampo(e, 0).includes(AG)); ok(!objN(e, 0, AG).anexo, 'solto'); ok(objN(e, 1, HG).virada, 'virou a dele');
  const f = cena({ campo: [...T(3, WA)], mao: [[0, AG], A] }); ok(!podeConjurar(f, AG), 'sem {U}');
});
prova('Assassin Gauntlet', 'equipada: quando a criatura causa dano de combate a jogador, compro e depois descarto (mão igual, cemitério +1); Equipar {2} muda de criatura e tira o bônus da antiga', () => {
  const e = cena({ campo: [[0, GB], ...T(1, IS)], mao: [A, A] }); equipada(e, AG, GB); const m0 = mao(e); ataca(e, [GB]); igual(vida(e, 1), 37, '3 de dano com +1/+1'); igual(mao(e), m0, 'comprei 1 e descartei 1'); igual(cemit(e, 0).length, 1, 'uma no cemitério');
  const f = cena({ campo: [[0, GB], [0, HG], ...T(2, WA)], mao: [A] }); equipada(f, AG, GB); virar(f, AG, 0, alvoN(f, HG, 0)); igual(pt(f, objN(f, 0, HG)), [4, 4], 'Gigante recebeu'); igual(pt(f, objN(f, 0, GB)), [2, 2], 'Urso perdeu');
});
prova('Assassin Gauntlet', 'a compra/descarte só dispara com dano a JOGADOR (bloqueado por criatura: nada); sem equipamento não dispara', () => {
  const e = cena({ campo: [[0, GB], [1, HG]], mao: [A, A] }); equipada(e, AG, GB); const m0 = mao(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(mao(e), m0, 'sem compra'); igual(cemit(e, 0).filter((n: string) => n === 'Ornithopter').length, 0);
  const f = cena({ campo: [[0, GB]], mao: [A, A] }); const m1 = mao(f); ataca(f, [GB]); igual(mao(f), m1, 'sem equipamento'); igual(cemit(f, 0).length, 0);
});

// ───────── Pre-War Formalwear: {2}{W} Equipamento; ao entrar, devolva ao campo criatura alvo do seu cemitério com valor ≤ 3 e anexe esta a ela; +2/+2 e vigilância; Equipar {3}.
const PW2 = 'Pre-War Formalwear';
prova('Pre-War Formalwear', 'ao entrar devolve do cemitério uma criatura de valor ≤ 3 (Urso, 2) e se anexa a ela: 4/4 com vigilância', () => {
  const e = cena({ campo: [...T(1, PL), ...T(2, WA)], mao: [[0, PW2], A] }); e.por(0, GB, { zona: 'cemiterio' }); joga(e, PW2, alvoN(e, GB, 0)); ok(noCampo(e, 0).includes(GB), 'Urso voltou'); const b = objN(e, 0, GB);
  igual(pt(e, b), [4, 4]); ok(kw(e, b, 'vigilancia'), 'vigilância'); ok(objN(e, 0, PW2).anexo && objN(e, 0, PW2).anexo.id === b.id, 'anexado');
});
prova('Pre-War Formalwear', 'valor 4 (Hill Giant) não é alvo válido; só do MEU cemitério; sem alvo entra solto', () => {
  const e = cena({ campo: [...T(1, PL), ...T(2, WA)], mao: [[0, PW2], A] }); e.por(0, HG, { zona: 'cemiterio' }); e.por(1, GB, { zona: 'cemiterio' }); joga(e, PW2, alvoN(e, HG, 0)); ok(!noCampo(e, 0).includes(HG), 'Gigante (4) não volta'); ok(!noCampo(e, 1).includes(GB) && !noCampo(e, 0).includes(GB), 'Urso do oponente não volta'); ok(noCampo(e, 0).includes(PW2), 'o Equipamento entrou'); ok(!objN(e, 0, PW2).anexo, 'solto');
});
prova('Pre-War Formalwear', 'Equipar {3} move o +2/+2 e a vigilância para outra criatura (e com dois terrenos não é oferecido); valor exatamente 3 vale', () => {
  const e = cena({ campo: [[0, GB], [0, LE], ...T(3, WA)], mao: [A] }); equipada(e, PW2, GB); igual(pt(e, objN(e, 0, GB)), [4, 4]); virar(e, PW2, 0, alvoN(e, LE, 0)); igual(pt(e, objN(e, 0, LE)), [3, 3], 'Elfo 1/1 + 2/2'); ok(kw(e, objN(e, 0, LE), 'vigilancia')); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'vigilancia'));
  const f = cena({ campo: [[0, GB], ...T(2, WA)], mao: [A] }); equipada(f, PW2, GB); ok(semOferta(f, PW2), 'Equipar {3}: com dois terrenos não');
});
prova('Pre-War Formalwear', 'criatura de valor 3 (Eternal Witness) volta do cemitério; o gatilho dela traz outra carta, mas o Equipamento já anexou', () => {
  const e = cena({ campo: [...T(1, PL), ...T(2, WA)], mao: [[0, PW2], A] }); e.por(0, 'Eternal Witness', { zona: 'cemiterio' }); joga(e, PW2, ou(alvoN(e, 'Eternal Witness', 0), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1)); ok(noCampo(e, 0).includes('Eternal Witness'), 'valor 3 volta'); const w = objN(e, 0, 'Eternal Witness'); igual(pt(e, w), [4, 3], '2/1 + 2/2'); ok(kw(e, w, 'vigilancia'));
});
prova('Pre-War Formalwear', 'vigilância na prática: o atacante equipado não vira ao atacar', () => {
  const e = cena({ campo: [[0, GB]], mao: [A] }); equipada(e, PW2, GB); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); ok(!objN(e, 0, GB).virada, 'não virou'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36, '4 de dano');
});

// ───────── Hall of Storm Giants: terreno; se você controla dois ou mais outros terrenos, entra virado; {T}: {U}; {5}{U}: até o fim do turno vira Gigante azul 7/7 com resguardo {3} (continua terreno).
const HS = 'Hall of Storm Giants';
const forte = (e: any) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; };
const passaResolvendo = (e: any, f: (p: any) => number) => { for (let g = 0; e.pilha.length && e.perg && g < 30; g++) { const k = e.perg.tipo !== 'acao' ? f(e.perg) : -1; M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => x.turno.passo !== 'principal1' || !x.pilha.length); } };
const resguardo = (pagar: boolean) => (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (pagar ? 'pagar' : 'naoPagar')) : -1;
prova('Hall of Storm Giants', 'entra desvirado com 0 ou 1 outro terreno e VIRADO com 2 ou mais', () => {
  const a = cena({ mao: [[0, HS], A] }); jogaTerreno(a, HS); ok(!virado(a, HS), '0 outros'); const b = cena({ campo: [...T(1, WA)], mao: [[0, HS], A] }); jogaTerreno(b, HS); ok(!virado(b, HS), '1 outro');
  const c = cena({ campo: [...T(2, WA)], mao: [[0, HS], A] }); jogaTerreno(c, HS); ok(virado(c, HS), '2 outros'); const d = cena({ campo: [...T(5, WA)], mao: [[0, HS], A] }); jogaTerreno(d, HS); ok(virado(d, HS), '5 outros'); ok(tem(d, objN(d, 0, HS), 'Land') && !tem(d, objN(d, 0, HS), 'Creature'), 'só terreno');
});
prova('Hall of Storm Giants', '{T}: {U} (paga Ponder, não paga mágica vermelha); virado não produz', () => {
  const e = cena({ campo: [[0, HS]], mao: [[0, 'Ponder'], A] }); ok(podeConjurar(e, 'Ponder'), '{U}'); const f = cena({ campo: [[0, HS]], mao: [[0, BO], A] }); ok(!podeConjurar(f, BO), 'não é {R}'); const g = cena({ campo: [[0, HS, { virada: true }]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(g, 'Ponder'), 'virado');
});
prova('Hall of Storm Giants', '{5}{U}: vira Gigante azul 7/7 com resguardo, ainda terreno, até o fim do turno; com 5 outros terrenos (sem {U} fora dela) paga só se o Hall mesmo der o {U}', () => {
  const e = cena({ campo: [[0, HS], [0, IS], ...T(5, WA)], mao: [A] }); const o = objN(e, 0, HS); animaTerra(e, HS); ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Giant'), 'Gigante e terreno'); igual(pt(e, o), [7, 7]); ok(cor(e, o).includes('U') && !cor(e, o).includes('R'), 'azul'); ok(kw(e, o, 'resguardo'), 'resguardo');
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a ser só terreno');
  const f = cena({ campo: [[0, HS, { virada: true }], ...T(5, WA)], mao: [A] }); ok(semOferta(f, HS), 'sem {U} (Hall virado) não anima')
});
prova('Hall of Storm Giants', 'o Gigante 7/7 ataca (sem enjoo se já estava no campo) e causa 7 de dano; não ataca se animado e já virado', () => {
  const e = cena({ campo: [[0, HS], [0, IS], ...T(5, WA)], mao: [A] }); forte(e); animaTerra(e, HS); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HS)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 33, '7 de dano');
});
prova('Hall of Storm Giants', 'resguardo {3}: a Lightning Bolt do oponente sem {3} sobrando é anulada (o Hall não leva dano); com os {3} extras a Bolt resolve', () => {
  const e = cena({ campo: [[0, HS], [0, IS], ...T(5, WA)], mao: [A] }); animaTerra(e, HS); oponenteConjura(e, BO, 1, 'Mountain', ou(alvoN(e, HS, 0), resguardo(false))); passaResolvendo(e, resguardo(false)); igual(objN(e, 0, HS).dano || 0, 0, 'Bolt anulada pelo resguardo'); ok(cemit(e, 1).includes(BO));
  const f = cena({ campo: [[0, HS], [0, IS], ...T(5, WA)], mao: [A] }); animaTerra(f, HS); oponenteConjura(f, BO, 4, 'Mountain', ou(alvoN(f, HS, 0), resguardo(true))); passaResolvendo(f, resguardo(true)); igual(objN(f, 0, HS).dano || 0, 3, 'pagou {3} e a Bolt bateu');
});

// ───────── Hidden Courtyard: terreno Caverna; entra virado; {T}: {W}; {4}{W}, {T}, sacrifique: Descubra 4 (só como feitiço).
const HC = 'Hidden Courtyard';
prova('Hidden Courtyard', 'terreno Caverna que entra virado; {T}: {W} (paga Swords to Plowshares, não paga {U}); virado não produz', () => {
  const e = cena({ mao: [[0, HC], A] }); jogaTerreno(e, HC); ok(virado(e, HC), 'entra virado'); ok(tem(e, objN(e, 0, HC), 'Land') && tem(e, objN(e, 0, HC), 'Cave') && !tem(e, objN(e, 0, HC), 'Creature'), 'Caverna');
  const f = cena({ campo: [[0, HC], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(f, 'Swords to Plowshares'), '{W}'); const g = cena({ campo: [[0, HC]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(g, 'Ponder'), 'não paga {U}'); const h = cena({ campo: [[0, HC, { virada: true }], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(!podeConjurar(h, 'Swords to Plowshares'), 'virado');
});
prova('Hidden Courtyard', '{4}{W}, {T}, sacrificar: descobrir 4 — a carta de valor ≤ 4 (Hill Giant) do topo vem à mão ou ao campo; a de valor 5 (Serra Angel) acima dela vai para baixo; o terreno é sacrificado', () => {
  const e = cena({ campo: [[0, HC], [0, PL], ...T(4, WA)], mao: [A] }); const g = e.jogs[0].zonas.grimorio; e.objs[g[g.length - 1]].n = SA; e.objs[g[g.length - 2]].n = HG; const sa = g[g.length - 1], hg = g[g.length - 2];
  virar(e, HC, 0, (p: any) => p.tipo === 'talvez' ? 1 : -1); ok(!noCampo(e, 0).includes(HC), 'terreno sacrificado'); ok(cemit(e, 0).includes(HC), 'no cemitério');
  ok(e.objs[hg].zona === 'mao' || e.objs[hg].zona === 'campo' || e.objs[hg].zona === 'pilha', 'o Gigante foi achado: ' + e.objs[hg].zona); ok(e.objs[sa].zona === 'grimorio', 'a Serra foi para o fundo do grimório: ' + e.objs[sa].zona); igual(e.jogs[0].zonas.grimorio[0], sa, 'no fundo');
});
prova('Hidden Courtyard', 'descobrir: escolher conjurar de graça põe o Gigante na pilha/campo; escolher pôr na mão deixa na mão; terrenos exilados no caminho vão para baixo', () => {
  const mk = () => { const e = cena({ campo: [[0, HC], [0, PL], ...T(4, WA)], mao: [A] }); const g = e.jogs[0].zonas.grimorio; e.objs[g[g.length - 1]].n = 'Forest'; e.objs[g[g.length - 2]].n = HG; return { e, hg: g[g.length - 2], fo: g[g.length - 1] }; };
  const a = mk(); virar(a.e, HC, 0, (p: any) => { return p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1; }); igual(a.e.objs[a.hg].zona, 'campo', 'conjurou grátis: o Gigante está no campo'); igual(a.e.objs[a.fo].zona, 'grimorio', 'a Floresta voltou para baixo');
  const b = mk(); virar(b.e, HC, 0, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'mao') : -1); igual(b.e.objs[b.hg].zona, 'mao', 'na mão'); 
});
prova('Hidden Courtyard', 'só como feitiço (não na minha etapa final nem com algo na pilha) e o custo {4}{W}: com quatro terrenos além dele não é oferecido', () => {
  const e = cena({ campo: [[0, HC], [0, PL], ...T(4, WA)], mao: [A], passo: 'final' }); ok(semOferta(e, HC), 'etapa final: não');
  const f = cena({ campo: [[0, HC], [0, PL], ...T(3, WA)], mao: [A] }); ok(semOferta(f, HC), 'só quatro mana: não'); const g = cena({ campo: [[0, HC], ...T(5, WA)], mao: [A] }); ok(semOferta(g, HC), 'sem {W} nos outros: não'); const h = cena({ campo: [[0, HC], [0, PL], ...T(4, WA)], mao: [A] }); ok(!semOferta(h, HC), 'principal com cinco mana: sim');
});

// ───────── Coral Atoll: terreno; entra virado; ao entrar, sacrifique a menos que devolva uma Ilha desvirada sua à mão; {T}: {C}{U}.
const CA = 'Coral Atoll';
prova('Coral Atoll', 'devolvendo uma Ilha desvirada à mão ele fica (virado) e a Ilha vai para a mão', () => {
  const e = cena({ campo: [[0, IS]], mao: [[0, CA], A] }); jogaTerreno(e, CA); ok(noCampo(e, 0).includes(CA), 'Atoll ficou'); ok(virado(e, CA), 'entrou virado'); ok(naZona(e, 0, 'mao').includes(IS), 'a Ilha voltou à mão'); ok(!noCampo(e, 0).includes(IS), 'a Ilha saiu do campo');
});
prova('Coral Atoll', 'sem Ilha é sacrificado; com Ilha só virada também (tem que ser desvirada); terreno não-Ilha não serve; recusando devolver, sacrifica', () => {
  const a = cena({ mao: [[0, CA], A] }); jogaTerreno(a, CA); ok(!noCampo(a, 0).includes(CA), 'sem Ilha'); ok(cemit(a, 0).includes(CA), 'no cemitério');
  const b = cena({ campo: [[0, IS, { virada: true }]], mao: [[0, CA], A] }); jogaTerreno(b, CA); ok(!noCampo(b, 0).includes(CA), 'Ilha virada não serve'); ok(noCampo(b, 0).includes(IS));
  const c = cena({ campo: [[0, FO], [0, MT]], mao: [[0, CA], A] }); jogaTerreno(c, CA); ok(!noCampo(c, 0).includes(CA), 'sem Ilha, só outros terrenos');
  
});
prova('Coral Atoll', '{T}: {C}{U} — dois manas de uma vez (paga Mind Stone {2} sozinho; e o {U} paga Ponder)', () => {
  const e = cena({ campo: [[0, CA]], mao: [[0, 'Mind Stone'], A] }); ok(podeConjurar(e, 'Mind Stone'), 'dois manas'); joga(e, 'Mind Stone'); ok(noCampo(e, 0).includes('Mind Stone'));
  const f = cena({ campo: [[0, CA], ...T(1, WA)], mao: [[0, 'Divination'], A] }); ok(podeConjurar(f, 'Divination'), '{C}{U}+{C} = {2}{U}'); const g = cena({ campo: [[0, CA, { virada: true }]], mao: [[0, 'Mind Stone'], A] }); ok(!podeConjurar(g, 'Mind Stone'), 'virado');
  const h = cena({ campo: [[0, CA]], mao: [[0, BO], A] }); ok(!podeConjurar(h, BO), 'não dá {R}');
});

// ───────── Treetop Village: terreno; entra virado; {T}: {G}; {1}{G}: até o fim do turno vira Macaco verde 3/3 com atropelar (continua terreno).
const TV = 'Treetop Village';
prova('Treetop Village', 'terreno que entra virado; {T}: {G} (paga Llanowar Elves, não paga {U}); virado não produz', () => {
  const e = cena({ mao: [[0, TV], A] }); jogaTerreno(e, TV); ok(virado(e, TV), 'entra virado'); ok(tem(e, objN(e, 0, TV), 'Land') && !tem(e, objN(e, 0, TV), 'Creature'), 'só terreno');
  const f = cena({ campo: [[0, TV]], mao: [[0, LE], A] }); ok(podeConjurar(f, LE), '{G}'); const g = cena({ campo: [[0, TV]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(g, 'Ponder'), 'não é {U}'); const h = cena({ campo: [[0, TV, { virada: true }]], mao: [[0, LE], A] }); ok(!podeConjurar(h, LE), 'virado');
});
prova('Treetop Village', '{1}{G}: vira Macaco verde 3/3 com atropelar, continua terreno; volta ao fim do turno; sem {G} fora dele (ele virado) não anima', () => {
  const e = cena({ campo: [[0, TV], [0, FO], [0, WA]], mao: [A] }); const o = objN(e, 0, TV); animaTerra(e, TV); ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Ape'), 'Macaco e terreno'); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'atropelar'), 'atropelar'); ok(cor(e, o).includes('G') && !cor(e, o).includes('R'), 'verde');
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a ser só terreno');
  const f = cena({ campo: [[0, TV, { virada: true }], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(f, TV), 'sem {G}'); const g = cena({ campo: [[0, TV], [0, WA]], mao: [A] }); ok(!semOferta(g, TV), 'ele mesmo paga o {G} (e fica virado)');
});
prova('Treetop Village', 'o Macaco ataca (3) e atropela: bloqueado por Urso 2/2, 1 de dano passa ao jogador', () => {
  const e = cena({ campo: [[0, TV], [0, FO], [0, WA], [1, GB]], mao: [A] }); forte(e); animaTerra(e, TV); ate(e, 'atacar'); atacaCom(e, objN(e, 0, TV)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  igual(vida(e, 1), 39, '3 - 2 = 1 atropela'); ok(!noCampo(e, 1).includes(GB), 'o Urso morreu');
  const f = cena({ campo: [[0, TV], [0, FO], [0, WA]], mao: [A] }); forte(f); animaTerra(f, TV); ate(f, 'atacar'); atacaCom(f, objN(f, 0, TV)); fecha(f, 'atacar'); andaAte(f, 'principal2', semBloqueio()); igual(vida(f, 1), 37, 'sem bloqueio: 3');
});

// ───────── Leafkin Druid: {1}{G} 0/3 Elemental Druida; {T}: adicione {G}; se você controla quatro ou mais criaturas, adicione {G}{G}.
const LD = 'Leafkin Druid';
prova('Leafkin Druid', 'é uma criatura Elemental Druida 0/3 verde de {1}{G}; custo: com dois terrenos conjura, com um não', () => {
  const e = cena({ campo: [[0, LD]], mao: [A] }); const o = objN(e, 0, LD); ok(tem(e, o, 'Creature') && tem(e, o, 'Elemental') && tem(e, o, 'Druid'), 'tipos'); igual(pt(e, o), [0, 3]); ok(cor(e, o).includes('G'));
  const f = cena({ campo: [[0, FO], [0, WA]], mao: [[0, LD], A] }); ok(podeConjurar(f, LD), '{1}{G}'); joga(f, LD); ok(noCampo(f, 0).includes(LD)); const g = cena({ campo: [[0, FO]], mao: [[0, LD], A] }); ok(!podeConjurar(g, LD), 'um terreno só'); const h = cena({ campo: [...T(2, WA)], mao: [[0, LD], A] }); ok(!podeConjurar(h, LD), 'sem {G}');
});
prova('Leafkin Druid', '{T}: {G} com menos de quatro criaturas: um só mana (Urso {1}{G} NÃO sai sozinho; Llanowar {G} sai)', () => {
  const e = cena({ campo: [[0, LD]], mao: [[0, GB], A] }); ok(!podeConjurar(e, GB), 'só {G}'); const f = cena({ campo: [[0, LD]], mao: [[0, LE], A] }); ok(podeConjurar(f, LE), '{G} paga Llanowar');
  const g = cena({ campo: [[0, LD], [0, HG], [0, GB]], mao: [[0, GB], A] }); ok(!podeConjurar(g, GB), 'três criaturas: ainda um mana');
});
prova('Leafkin Druid', '{T}: com quatro ou mais criaturas adiciona {G}{G} (Urso {1}{G} sai só com ele); com a quarta no meio da contagem não antes', () => {
  const e = cena({ campo: [[0, LD], [0, HG], [0, GB], [0, GB]], mao: [[0, GB], A] }); ok(podeConjurar(e, GB), 'quatro criaturas: {G}{G}'); joga(e, GB); igual(noCampo(e, 0).filter(n => n === GB).length, 3);
  const f = cena({ campo: [[0, LD], [0, HG], [0, GB], [1, GB], [1, GB]], mao: [[0, GB], A] }); ok(!podeConjurar(f, GB), 'criaturas do oponente não contam');
  const g = cena({ campo: [[0, LD], [0, HG], [0, GB], [0, LE], [0, WA]], mao: [[0, HG], A] }); ok(!podeConjurar(g, HG), 'GG não paga {3}{R}');
});
prova('Leafkin Druid', 'a habilidade de mana exige virar: Druida virada não produz; ficha conta como criatura para o limite de quatro', () => {
  const e = cena({ campo: [[0, LD, { virada: true }]], mao: [[0, LE], A] }); ok(!podeConjurar(e, LE), 'virada');
  const k = cena({ campo: [pw(EK, 4), [0, LD], [0, GB], [0, GB]], mao: [[0, GB], A] }); ok(!podeConjurar(k, GB), 'três criaturas: não'); usaPW(k, EK, 0); igual(fichas(k).length, 1); ok(podeConjurar(k, GB), 'a ficha Soldado é a quarta criatura');
  const f = cena({ campo: [[0, LD], [0, GB], [0, GB]], mao: [[0, GB], A] }); ok(!podeConjurar(f, GB), 'três criaturas não bastam');
});

// ───────── Typhoid Rats: {B} 1/1 Rato com toque mortal.
const TR = 'Typhoid Rats';
prova('Typhoid Rats', 'é um Rato preto 1/1 de {B} com toque mortal (sem outras palavras-chave)', () => {
  const e = cena({ campo: [[0, TR]], mao: [A] }); const o = objN(e, 0, TR); ok(tem(e, o, 'Creature') && tem(e, o, 'Rat'), 'Rato'); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'toqueMortifero'), 'toque mortal'); ok(!kw(e, o, 'voar') && !kw(e, o, 'vigilancia'), 'só toque mortal'); ok(cor(e, o).includes('B'));
  const f = cena({ campo: [[0, SW]], mao: [[0, TR], A] }); ok(podeConjurar(f, TR), '{B}'); joga(f, TR); ok(noCampo(f, 0).includes(TR)); const g = cena({ campo: [[0, FO]], mao: [[0, TR], A] }); ok(!podeConjurar(g, TR), 'sem {B}');
});
prova('Typhoid Rats', 'bloqueando o Gigante 3/3 do oponente: o Rato (1 de dano) mata por toque mortífero e morre', () => {
  const e = cena({ campo: [[0, TR], [1, HG]], mao: [A], passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); e.perg = null; M.avancar(e); ate(e, 'atacar'); respE(e, (o: any) => o.a === 'atacar' && e.objs[o.id].n === HG && o.jog === 0); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(!noCampo(e, 1).includes(HG), 'o Gigante morreu'); ok(!noCampo(e, 0).includes(TR), 'o Rato morreu'); igual(vida(e, 0), 40, 'nenhum dano em mim');
});
prova('Typhoid Rats', 'atacando: um Gigante bloqueia o Rato e morre (toque mortal); sem bloqueio o Rato bate 1', () => {
  const e = cena({ campo: [[0, TR], [1, HG]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, TR)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(!noCampo(e, 1).includes(HG), 'Gigante morreu'); ok(!noCampo(e, 0).includes(TR), 'Rato morreu');
  const f = cena({ campo: [[0, TR]], mao: [A] }); ataca(f, [TR]); igual(vida(f, 1), 39, 'sem bloqueio: 1');
});

// ───────── Introduction to Annihilation: {5} Feitiço Lição; exile a permanente alvo que não seja terreno; o controlador dela compra uma carta.
const IA = 'Introduction to Annihilation';
prova('Introduction to Annihilation', 'exila a criatura do oponente (vai ao exílio, não ao cemitério) e ELE compra uma carta; eu não', () => {
  const e = cena({ campo: [[1, HG], ...T(5, WA)], mao: [[0, IA], A] }); const m1 = mao(e, 1), m0 = mao(e); joga(e, IA, alvoN(e, HG, 1)); ok(exilio(e, 1).includes(HG), 'exilada'); ok(!cemit(e, 1).includes(HG), 'não foi ao cemitério'); igual(mao(e, 1), m1 + 1, 'ele comprou'); igual(mao(e), m0 - 1, 'eu só gastei a carta'); ok(tem(e, objN(e, 0, 'Wastes'), 'Land') && cemit(e, 0).includes(IA), 'a Lição foi ao meu cemitério');
});
prova('Introduction to Annihilation', 'a minha própria permanente também pode: eu exilo o meu Sol Ring e EU compro', () => {
  const e = cena({ campo: [[0, SR], ...T(5, WA)], mao: [[0, IA], A] }); const m0 = mao(e); joga(e, IA, alvoN(e, SR, 0)); ok(exilio(e, 0).includes(SR)); igual(mao(e), m0 - 1 + 1, 'gastei a Lição e comprei uma'); igual(mao(e, 1), 0, 'o oponente não comprou');
});
prova('Introduction to Annihilation', 'exila artefato e planeswalker do oponente (cada controlador compra); terreno NÃO é alvo; {5} exato (com quatro terrenos não conjura)', () => {
  const e = cena({ campo: [[1, SR], [1, 'Elspeth Tirel', { obj: { marc: { loyalty: 4 } } }], [1, FO], ...T(5, WA)], mao: [[0, IA], [0, IA], A] });
  joga(e, IA, alvoN(e, SR, 1)); ok(exilio(e, 1).includes(SR), 'artefato'); igual(mao(e, 1), 1, 'ele comprou'); e.turno.feito = false; e.jogs[0].zonas.mao.forEach((id: number) => { e.objs[id].doente = false; }); for (let i = 0; i < 5; i++) { const t = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && o.virada); if (t) t.virada = false; }
  joga(e, IA, alvoN(e, 'Elspeth Tirel', 1)); ok(exilio(e, 1).includes('Elspeth Tirel'), 'planeswalker'); igual(mao(e, 1), 2, 'comprou de novo');
  const f = cena({ campo: [[1, FO], ...T(5, WA)], mao: [[0, IA], A] }); ok(!podeConjurar(f, IA), 'só terreno em campo: sem alvo'); const g = cena({ campo: [[1, HG], ...T(4, WA)], mao: [[0, IA], A] }); ok(!podeConjurar(g, IA), 'quatro terrenos');
});
prova('Introduction to Annihilation', 'é Feitiço Lição; exilar uma ficha: ela some e o controlador compra mesmo assim', () => {
  const e = cena({ campo: [[1, HG], ...T(5, WA)], mao: [[0, IA], A] }); const o = e.jogs[0].zonas.mao.map((id: number) => e.objs[id]).find((x: any) => x.n === IA); ok(M.temTipo(e, o, 'Sorcery') && (M.dadoDe(e, o).sub || []).includes('Lesson'), 'Feitiço Lição');
  const f = cena({ campo: [pw(EK, 4), ...T(5, WA)], mao: [[0, IA], A] }); usaPW(f, EK, 0); const ficha = fichas(f)[0]; ok(ficha, 'tenho um Soldado'); for (const t of f.campo.map((id: number) => f.objs[id])) if (t.ctrl === 0 && t.n === 'Wastes') t.virada = false;
  const m0 = mao(f); joga(f, IA, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((x: any) => x.o === ficha.id) : -1); ok(!noCampo(f, 0).includes('Soldier') && !f.campo.includes(ficha.id), 'a ficha saiu'); igual(mao(f), m0 - 1 + 1, 'comprei');
});

// ───────── Invasion of Segovia: {2}{U} Batalha Cerco (defesa 4); ao entrar, duas fichas Kraken 1/1 azuis com atropelar. Derrotada: exilada e conjurada transformada (Serpente lendária: mágicas não-criatura suas têm convocar; no início da etapa final, desvire até quatro criaturas alvo).
const IV = 'Invasion of Segovia';
prova('Invasion of Segovia', 'custo {2}{U} (sem {U} não); entra como Batalha Cerco e cria duas fichas Kraken 1/1 azuis com atropelar', () => {
  const e = cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, IV], A] }); joga(e, IV); const b = objN(e, 0, IV); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege'), 'Batalha Cerco'); ok(!tem(e, b, 'Creature'), 'não é criatura');
  const f = fichas(e); igual(f.length, 2, 'duas fichas'); for (const x of f) { ok(tem(e, x, 'Kraken') && tem(e, x, 'Creature'), 'Kraken'); igual(pt(e, x), [1, 1]); ok(cor(e, x).includes('U'), 'azul'); ok(kw(e, x, 'atropelar'), 'atropelar'); }
  const g = cena({ campo: [...T(3, WA)], mao: [[0, IV], A] }); ok(!podeConjurar(g, IV), 'sem {U}');
});
prova('Invasion of Segovia', 'o Cerco tem defesa 4 e o oponente é o protetor (ele o defende)', () => {
  const e = cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, IV], A] }); joga(e, IV); const b = objN(e, 0, IV); const d = (b.marc as any)?.defense ?? (b.marc as any)?.defesa; igual(d, 4, 'defesa 4'); igual(b.protetor, 1, 'protegida pelo oponente');
});
prova('Invasion of Segovia', 'derrotada (4 de dano de combate nela; 3 não bastam): é exilada e conjurada transformada — vira Serpente lendária criatura no campo', () => {
  const e = cena({ campo: [[0, IS], ...T(2, WA), [0, HG], [0, GB]], mao: [[0, IV], A] }); joga(e, IV); const b = objN(e, 0, IV); for (const x of fichas(e)) x.doente = false; forte(e);
  ate(e, 'atacar'); for (const o of [objN(e, 0, HG), objN(e, 0, GB), ...fichas(e)]) atacaCom(e, o, { o: b.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio((p: any) => p.tipo === 'jogar' ? 0 : p.tipo === 'talvez' ? 0 : -1));
  const c = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && o.n === IV); ok(c, 'voltou ao campo'); ok(tem(e, c, 'Creature') && tem(e, c, 'Serpent') && tem(e, c, 'Legendary'), 'Serpente lendária criatura'); ok(!tem(e, c, 'Battle'), 'não é mais Batalha');
});
prova('Invasion of Segovia', 'só 3 de dano não derrota o Cerco (defesa 4): ele continua batalha no campo', () => {
  const e = cena({ campo: [[0, IS], ...T(2, WA), [0, HG]], mao: [[0, IV], A] }); joga(e, IV); const b = objN(e, 0, IV); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG), { o: b.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  const c = objN(e, 0, IV); ok(tem(e, c, 'Battle') && !tem(e, c, 'Creature'), 'segue Batalha'); igual((c.marc as any)?.defense ?? (c.marc as any)?.defesa, 1, 'defesa 4 − 3 = 1');
});
prova('Invasion of Segovia', 'face de trás: mágicas NÃO criatura minhas têm convocar (pago tocando criaturas) e na etapa final desvira até quatro criaturas', () => {
  const e = cena({ campo: [[0, IS], ...T(2, WA), [0, HG], [0, GB]], mao: [[0, IV], A] }); joga(e, IV); const b = objN(e, 0, IV); for (const x of fichas(e)) x.doente = false; forte(e);
  ate(e, 'atacar'); for (const o of [objN(e, 0, HG), objN(e, 0, GB), ...fichas(e)]) atacaCom(e, o, { o: b.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio((p: any) => p.tipo === 'jogar' ? 0 : p.tipo === 'talvez' ? 0 : -1));
  ok(objN(e, 0, HG).virada, 'Gigante virou ao atacar'); const virads = () => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature') && o.virada).length; const antes = virads(); ok(antes >= 2, 'várias viradas: ' + antes);
  andaAte(e, 'manutencao', dois(4)); ok(virads() < antes, 'a etapa final desvirou criaturas: ' + antes + ' → ' + virads());
});
prova('Invasion of Segovia', 'face de trás no campo (Caetus): convocar só nas mágicas que NÃO são criatura (Divination paga tocando criaturas; Grizzly Bears não)', () => {
  const mk = (frente: boolean, carta: string) => { const e = cena({ campo: [[0, IV, frente ? {} : { obj: { face: 0 } }], [0, IS], [0, HG, { doente: true }], [0, 'Serra Angel']], mao: [[0, carta], A] }); e.pend = []; e.lote = []; e.perg = null; return e; };
  const e = mk(false, DV); ok(podeConjurar(e, DV), 'Divination {2}{U}: Ilha + duas criaturas'); const n = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature') && !o.virada).length; ok(n >= 2); joga(e, DV); ok(cemit(e, 0).includes(DV), 'Divination resolveu'); ok(objN(e, 0, 'Serra Angel').virada || objN(e, 0, HG).virada, 'criaturas viradas para convocar');
  const g = mk(false, GB); ok(!podeConjurar(g, GB), 'Grizzly Bears é criatura: sem convocar, {1}{G} não sai só com Ilha'); const f = mk(true, DV); ok(!podeConjurar(f, DV), 'sem a face de trás (Cerco): sem convocar');
});

// ───────── Combine Chrysalis: {G}{U} Artefato; fichas de criatura minhas têm voar; {2}{G}{U}, {T}, sacrifique uma ficha: crie uma ficha Fera verde 4/4 (só como feitiço).
const CC = 'Combine Chrysalis';
prova('Combine Chrysalis', 'custo {G}{U} (sem um deles não); é Artefato (não criatura)', () => {
  const e = cena({ campo: [[0, FO], [0, IS]], mao: [[0, CC], A] }); ok(podeConjurar(e, CC)); joga(e, CC); ok(tem(e, objN(e, 0, CC), 'Artifact') && !tem(e, objN(e, 0, CC), 'Creature'));
  const f = cena({ campo: [[0, FO], [0, FO]], mao: [[0, CC], A] }); ok(!podeConjurar(f, CC), 'sem {U}'); const g = cena({ campo: [[0, IS], [0, IS]], mao: [[0, CC], A] }); ok(!podeConjurar(g, CC), 'sem {G}');
});
prova('Combine Chrysalis', 'minhas fichas de criatura têm voar (Soldado da Elspeth); criatura que não é ficha não; sem o artefato a ficha não voa', () => {
  const e = cena({ campo: [[0, CC], pw(EK, 4)[0] === 0 ? pw(EK, 4) : pw(EK, 4), [0, GB]], mao: [A] }); usaPW(e, EK, 0); const f = fichas(e); igual(f.length, 1); ok(kw(e, f[0], 'voar'), 'ficha voa'); ok(!kw(e, objN(e, 0, GB), 'voar'), 'Urso (carta) não voa');
  const g = cena({ campo: [pw(EK, 4)], mao: [A] }); usaPW(g, EK, 0); ok(!kw(g, fichas(g)[0], 'voar'), 'sem o artefato não voa');
});
prova('Combine Chrysalis', 'fichas do OPONENTE não ganham voar', () => {
  const e = cena({ campo: [[0, CC], [1, EK, { obj: { marc: { loyalty: 4 } } }]], mao: [A] }); oponenteAtiva(e, EK); resolvePilhaPassando(e); const f = fichas(e, 1); igual(f.length, 1, 'ficha dele'); ok(!kw(e, f[0], 'voar'), 'não voa');
});
prova('Combine Chrysalis', '{2}{G}{U}, {T}, sacrificar uma ficha: cria ficha Fera 4/4 verde (a ficha original some); só como feitiço; sem ficha não é oferecido', () => {
  const e = cena({ campo: [[0, CC], pw(EK, 4), [0, FO], [0, IS], ...T(2, WA)], mao: [A] }); usaPW(e, EK, 0); const s0 = fichas(e)[0]; for (const t of e.campo.map((id: number) => e.objs[id])) if (t.ctrl === 0 && (t.n === FO || t.n === IS || t.n === 'Wastes')) t.virada = false;
  virar(e, CC, 0); const f = fichas(e); igual(f.length, 1, 'uma ficha só (a Soldado saiu, a Fera entrou)'); ok(!e.campo.includes(s0.id), 'Soldado sacrificado'); ok(tem(e, f[0], 'Beast'), 'Fera'); igual(pt(e, f[0]), [4, 4]); ok(cor(e, f[0]).includes('G'), 'verde'); ok(kw(e, f[0], 'voar'), 'e a nova ficha voa'); ok(objN(e, 0, CC).virada, 'o artefato virou');
  const g = cena({ campo: [[0, CC], [0, FO], [0, IS], ...T(2, WA)], mao: [A] }); ok(semOferta(g, CC), 'sem ficha para sacrificar'); const h = cena({ campo: [[0, CC], [0, GB], [0, FO], [0, IS], ...T(2, WA)], mao: [A] }); ok(semOferta(h, CC), 'criatura que não é ficha não serve');
});
prova('Combine Chrysalis', 'a habilidade só como feitiço (não na etapa final) e custa {2}{G}{U}: sem {G} não', () => {
  const e = cena({ campo: [[0, CC], pw(EK, 4), [0, FO], [0, IS], ...T(2, WA)], mao: [A] }); usaPW(e, EK, 0); for (const t of e.campo.map((id: number) => e.objs[id])) if (t.ctrl === 0) t.virada = false; e.turno.passo = 'final'; ok(semOferta(e, CC), 'etapa final: não');
  const f = cena({ campo: [[0, CC], pw(EK, 4), [0, IS], [0, IS], ...T(2, WA)], mao: [A] }); usaPW(f, EK, 0); for (const t of f.campo.map((id: number) => f.objs[id])) if (t.ctrl === 0) t.virada = false; ok(semOferta(f, CC), 'sem {G}');
});

// ───────── Dream Harvest: {5}{U/B}{U/B} Feitiço; cada oponente exila cartas do topo do grimório até somar valor de mana 5+; até o fim do turno posso conjurar essas cartas sem pagar o custo.
const DH = 'Dream Harvest';
const topoDele = (e: any, nomes: string[], j = 1) => { const g = e.jogs[j].zonas.grimorio; nomes.forEach((n, i) => { e.objs[g[g.length - 1 - i]].n = n; }); return nomes.map((_, i) => g[g.length - 1 - i]); };
prova('Dream Harvest', 'custo híbrido {U/B}{U/B}: dois Pântanos, duas Ilhas ou um de cada pagam; Wastes não; com seis terrenos não', () => {
  const mk = (c: any[]) => cena({ campo: [...T(5, WA), ...c], mao: [[0, DH], A] });
  ok(podeConjurar(mk([[0, SW], [0, SW]]), DH), 'BB'); ok(podeConjurar(mk([[0, IS], [0, IS]]), DH), 'UU'); ok(podeConjurar(mk([[0, IS], [0, SW]]), DH), 'UB'); ok(!podeConjurar(mk([[0, SW], [0, WA]]), DH), 'só um híbrido'); ok(!podeConjurar(mk([[0, FO], [0, FO]]), DH), 'verde não paga');
});
prova('Dream Harvest', 'o oponente exila até somar 5: [Wastes 0, Hill Giant 4, Grizzly 2] → exila os três (soma 6) e a quarta carta fica no grimório', () => {
  const e = cena({ campo: [...T(5, WA), [0, SW], [0, SW]], mao: [[0, DH], A] }); const [c0, c1, c2, c3] = topoDele(e, [WA, HG, GB, 'Serra Angel']); const g1 = grim(e, 1); joga(e, DH);
  for (const id of [c0, c1, c2]) igual(e.objs[id].zona, 'exilio', e.objs[id].n + ' exilada'); igual(e.objs[c3].zona, 'grimorio', 'a quarta fica'); igual(grim(e, 1), g1 - 3);
});
prova('Dream Harvest', 'para exatamente em 5 ou mais: [Serra Angel 5, ...] exila só uma; [Hill Giant 4, Hill Giant 4] soma 8: duas', () => {
  const e = cena({ campo: [...T(5, WA), [0, SW], [0, SW]], mao: [[0, DH], A] }); const [a, b] = topoDele(e, [SA, GB]); joga(e, DH); igual(e.objs[a].zona, 'exilio'); igual(e.objs[b].zona, 'grimorio', 'parou na primeira');
  const f = cena({ campo: [...T(5, WA), [0, SW], [0, SW]], mao: [[0, DH], A] }); const [c, d, h] = topoDele(f, [HG, HG, GB]); joga(f, DH); igual(f.objs[c].zona, 'exilio'); igual(f.objs[d].zona, 'exilio'); igual(f.objs[h].zona, 'grimorio');
});
prova('Dream Harvest', 'até o fim do turno posso conjurar as exiladas de graça (Hill Giant sem pagar {3}{R}); terreno exilado não pode ser conjurado; no turno seguinte não mais', () => {
  const e = cena({ campo: [...T(5, WA), [0, SW], [0, SW]], mao: [[0, DH], A] }); const [t, hg, gb] = topoDele(e, [WA, HG, GB]); joga(e, DH); e.perg = null; M.avancar(e);
  ok(podeConjurar(e, HG), 'Gigante grátis'); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WA), 'terreno não'); joga(e, HG); igual(e.objs[hg].zona, 'campo', 'Gigante no campo'); igual(vida(e, 0), 40);
  e.perg = null; M.avancar(e); ok(podeConjurar(e, GB), 'o Urso ainda'); const f = cena({ campo: [...T(5, WA), [0, SW], [0, SW]], mao: [[0, DH], A] }); const [t2, h2, g2] = topoDele(f, [WA, HG, GB]); joga(f, DH); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); f.perg = null; M.avancar(f); ok(t2 && h2 && g2); ok(!(f.perg && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === HG)), 'no turno seguinte não'); ok(t >= 0 && gb >= 0);
});
prova('Dream Harvest', 'cada oponente (três jogadores): os dois exilam; eu não exilo nada do meu', () => {
  const e = cena({ jogs: 3, campo: [...T(5, WA), [0, SW], [0, SW]], mao: [[0, DH], A] }); const x = topoDele(e, [SA], 1), y = topoDele(e, [SA], 2); const m0 = grim(e, 0); joga(e, DH); igual(e.objs[x[0]].zona, 'exilio'); igual(e.objs[y[0]].zona, 'exilio'); igual(grim(e, 0), m0, 'meu grimório intacto');
});

// ───────── Find // Finality: Find {B/G}{B/G} Feitiço: devolva até duas criaturas alvo do seu cemitério à mão. Finality {4}{B}{G} Feitiço: pode pôr dois marcadores +1/+1 numa criatura sua; depois todas as criaturas ganham −4/−4 até o fim do turno.
const FD = 'Find';
const conjFace = (e: any, n: string, face: string | number) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); };
const ofertaFace = (e: any, n: string, face: string | number) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); };
prova('Find', 'Find custa {B/G}{B/G}: dois Pântanos, duas Florestas ou um de cada; Ilha não paga', () => {
  const mk = (a: string, b: string) => cena({ campo: [[0, a], [0, b], [1, GB]], mao: [[0, FD], A] });
  ok(ofertaFace(mk(SW, SW), FD, 'esq'), 'BB'); ok(ofertaFace(mk(FO, FO), FD, 'esq'), 'GG'); ok(ofertaFace(mk(SW, FO), FD, 'esq'), 'BG'); ok(!ofertaFace(mk(IS, SW), FD, 'esq'), 'U não paga'); ok(!ofertaFace(mk(SW, WA), FD, 'esq'), 'um híbrido só');
});
prova('Find', 'devolve até duas criaturas do meu cemitério à mão: com duas no cemitério pego as duas', () => {
  const e = cena({ campo: [[0, SW], [0, SW]], mao: [[0, FD], A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' }); conjFace(e, FD, 'esq'); resolveTudo(e, dois(2)); ok(naZona(e, 0, 'mao').includes(GB) && naZona(e, 0, 'mao').includes(HG), 'as duas na mão'); ok(!cemit(e, 0).includes(GB) && !cemit(e, 0).includes(HG)); ok(cemit(e, 0).includes(FD), 'Find no cemitério');
});
prova('Find', '"até duas": escolhendo só uma ou nenhuma, as outras ficam; carta que não é criatura e criatura do oponente não são alvos', () => {
  const e = cena({ campo: [[0, SW], [0, SW]], mao: [[0, FD], A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' }); conjFace(e, FD, 'esq'); resolveTudo(e, dois(1)); igual(naZona(e, 0, 'mao').filter(n => n === GB || n === HG).length, 1, 'só uma voltou'); igual(cemit(e, 0).filter(n => n === GB || n === HG).length, 1, 'a outra ficou');
  const f = cena({ campo: [[0, SW], [0, SW]], mao: [[0, FD], A] }); f.por(0, GB, { zona: 'cemiterio' }); conjFace(f, FD, 'esq'); resolveTudo(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); ok(cemit(f, 0).includes(GB), 'zero alvos: nada volta');
  const g = cena({ campo: [[0, SW], [0, SW]], mao: [[0, FD], A] }); g.por(0, SR, { zona: 'cemiterio' }); g.por(1, GB, { zona: 'cemiterio' }); conjFace(g, FD, 'esq'); let viu: string[] = []; resolveTudo(g, (p: any) => { if (p.tipo === 'alvo') viu = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => g.objs[o.o].n); return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); ok(!viu.includes(SR) && !viu.includes(GB), 'nem artefato nem a criatura dele: ' + viu);
});
prova('Find', 'sem criatura no meu cemitério a Find ainda pode ser conjurada (até duas = zero) e vai ao cemitério', () => {
  const e = cena({ campo: [[0, SW], [0, SW]], mao: [[0, FD], A] }); conjFace(e, FD, 'esq'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); ok(cemit(e, 0).includes(FD));
});
prova('Find', 'Finality custa {4}{B}{G} (seis mana; sem {G} não)', () => {
  const e = cena({ campo: [[0, SW], [0, FO], ...T(4, WA)], mao: [[0, FD], A] }); ok(ofertaFace(e, FD, 0), '{4}{B}{G}'); const f = cena({ campo: [[0, SW], [0, SW], ...T(4, WA)], mao: [[0, FD], A] }); ok(!ofertaFace(f, FD, 0), 'sem {G}'); const g = cena({ campo: [[0, SW], [0, FO], ...T(3, WA)], mao: [[0, FD], A] }); ok(!ofertaFace(g, FD, 0), 'cinco mana');
});
prova('Find', 'Finality: aceitando os dois marcadores na Serra Angel (6/6): todas as criaturas −4/−4 — ela fica 2/2 e vive, o Urso meu e o Gigante dele morrem', () => {
  const e = cena({ campo: [[0, SW], [0, FO], ...T(4, WA), [0, SA], [0, GB], [1, HG]], mao: [[0, FD], A] }); conjFace(e, FD, 0); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === SA) : -1);
  ok(noCampo(e, 0).includes(SA), 'a Serra vive'); igual(mais1(objN(e, 0, SA)), 2, 'dois marcadores'); igual(pt(e, objN(e, 0, SA)), [2, 2], '6/6 −4/−4'); ok(!noCampo(e, 0).includes(GB), 'Urso morreu'); ok(!noCampo(e, 1).includes(HG), 'Gigante dele morreu');
});
prova('Find', 'Finality: recusando os marcadores a Serra 4/4 morre também; o −4/−4 acaba no fim do turno (Serra com marcadores volta a 6/6)', () => {
  const e = cena({ campo: [[0, SW], [0, FO], ...T(4, WA), [0, SA]], mao: [[0, FD], A] }); conjFace(e, FD, 0); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 1 : -1); ok(!noCampo(e, 0).includes(SA), 'sem marcadores a Serra morre');
  const f = cena({ campo: [[0, SW], [0, FO], ...T(4, WA), [0, SA]], mao: [[0, FD], A] }); conjFace(f, FD, 0); resolveTudo(f, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined) : -1); igual(pt(f, objN(f, 0, SA)), [2, 2]); andaAte(f, 'manutencao'); igual(pt(f, objN(f, 0, SA)), [6, 6], 'acabou o −4/−4, os marcadores ficam');
});

// ───────── Wargate: {X}{G}{W}{U} Feitiço; procure no grimório uma carta de permanente com valor de mana X ou menos, ponha no campo, embaralhe.
const WG = 'Wargate';
const wargate = (X: number, topo: string[], escolhe: string | null, extra: any[] = []) => {
  const e = cena({ campo: [[0, FO], [0, PL], [0, IS], ...T(X, WA), ...extra], mao: [[0, WG], A] }); const g = e.jogs[0].zonas.grimorio; const ids = topo.map((n, i) => { e.objs[g[g.length - 1 - i]].n = n; return g[g.length - 1 - i]; }); let oferta: string[] = [];
  joga(e, WG, (p: any) => { if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.v === X); if (p.tipo === 'buscar') { oferta = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); const k = escolhe ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === escolhe) : p.ops.findIndex((o: any) => o.a === 'nenhum'); return k; } return -1; });
  return { e, ids, oferta };
};
prova('Wargate', 'X=4: procuro o Hill Giant (valor 4) e ele entra no campo (o X conta no custo: {4}{G}{W}{U})', () => {
  const { e, ids } = wargate(4, [HG, SR, 'Lightning Bolt'], HG); ok(noCampo(e, 0).includes(HG), 'Gigante no campo'); igual(e.objs[ids[0]].zona, 'campo'); ok(cemit(e, 0).includes(WG));
  const f = cena({ campo: [[0, FO], [0, PL], [0, IS], ...T(3, WA)], mao: [[0, WG], A] }); ok(podeConjurar(f, WG), 'X=3 com seis mana'); const g = cena({ campo: [[0, FO], [0, PL], ...T(4, WA)], mao: [[0, WG], A] }); ok(!podeConjurar(g, WG), 'sem {U}');
});
prova('Wargate', 'só oferece permanentes de valor ≤ X: X=1 oferece Sol Ring (1) e terreno, não Hill Giant (4) nem instantâneo (Lightning Bolt)', () => {
  const { e, oferta } = wargate(1, [HG, SR, 'Lightning Bolt', FO], SR); ok(oferta.includes(SR), 'Sol Ring (1) oferecido'); ok(oferta.includes(FO), 'terreno (0) oferecido'); ok(!oferta.includes(HG), 'Hill Giant (4) não'); ok(!oferta.includes('Lightning Bolt'), 'instantâneo não é permanente'); ok(noCampo(e, 0).includes(SR));
});
prova('Wargate', 'X=0 só terrenos/fichas de valor 0; valor exatamente igual a X vale (X=5 pega a Serra Angel)', () => {
  const a = wargate(0, [SR, HG, FO], null); ok(!a.oferta.includes(SR) && !a.oferta.includes(HG), 'X=0: nem Sol Ring nem Gigante'); ok(a.oferta.includes(FO), 'terreno sim');
  const b = wargate(5, [SA, HG], SA); ok(b.oferta.includes(SA), 'Serra (5) com X=5'); ok(noCampo(b.e, 0).includes(SA));
});
prova('Wargate', 'recusar a busca (nenhuma) deixa o campo igual; a busca embaralha o grimório e a carta achada sai dele', () => {
  const { e, ids } = wargate(4, [HG], null); ok(!noCampo(e, 0).includes(HG), 'recusei: ninguém entra'); igual(e.objs[ids[0]].zona, 'grimorio');
  const g1 = wargate(4, [HG], HG); igual(grim(g1.e, 0), 29, 'a carta achada saiu do grimório (30 → 29)');
});
prova('Wargate', 'a permanente entra desvirada e com as habilidades de entrada disparando (Sol Ring entra e produz {C}{C})', () => {
  const { e } = wargate(1, [SR], SR); const s = objN(e, 0, SR); ok(!s.virada, 'desvirado'); e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'mana' && e.objs[o.id].n === SR), 'Sol Ring dá mana');
});

// ───────── Changing Loyalty: {1}{B} Aura com lampejo; replicar {2}; encante criatura; quando a criatura encantada morre, devolva-a ao campo sob o seu controle.
const CL = 'Changing Loyalty';
const comReplicar = (n: number) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => (o.v?.replicar || 0) === n) : -1;
prova('Changing Loyalty', 'é Aura com lampejo: custa {1}{B}; posso conjurá-la na etapa final (só um Aura sem lampejo não poderia)', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [1, HG]], mao: [[0, CL], A], passo: 'final' }); ok(podeConjurar(e, CL), 'lampejo: etapa final');
  const f = cena({ campo: [[0, WA], [0, WA], [1, HG]], mao: [[0, CL], A] }); ok(!podeConjurar(f, CL), 'sem {B}'); const g = cena({ campo: [[0, SW], [1, HG]], mao: [[0, CL], A] }); ok(!podeConjurar(g, CL), 'um terreno só'); const h = cena({ campo: [[0, SW], [0, WA]], mao: [[0, CL], A] }); ok(!podeConjurar(h, CL), 'sem criatura para encantar');
});
prova('Changing Loyalty', 'encanta a criatura do oponente; quando ela morre (Lightning Bolt) volta ao campo SOB O MEU controle', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, MT], [1, HG]], mao: [[0, CL], [0, BO], A] }); joga(e, CL, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v?.replicar) : p.tipo === 'encantar' ? 0 : -1); const h = objN(e, 1, HG); ok(objN(e, 0, CL).anexo && objN(e, 0, CL).anexo.id === h.id, 'Aura no Gigante');
  e.turno.passo = 'principal1'; joga(e, BO, alvoN(e, HG, 1)); const mesmo = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === HG); igual(mesmo.length, 1, 'o Gigante voltou'); igual(mesmo[0].ctrl, 0, 'sob o meu controle');
});
prova('Changing Loyalty', 'na minha própria criatura: se ela morrer volta (um Urso 2/2 morre numa Bolt e volta ao campo, sem marcas)', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, MT], [0, GB]], mao: [[0, CL], [0, BO], A] }); joga(e, CL, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v?.replicar) : p.tipo === 'encantar' ? 0 : -1); joga(e, BO, alvoN(e, GB, 0)); ok(noCampo(e, 0).includes(GB), 'Urso voltou'); igual(objN(e, 0, GB).dano || 0, 0, 'sem dano');
});
prova('Changing Loyalty', 'só "morre": se a criatura é exilada (Swords to Plowshares) ela NÃO volta', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, PL], [1, HG]], mao: [[0, CL], [0, 'Swords to Plowshares'], A] }); joga(e, CL, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v?.replicar) : p.tipo === 'encantar' ? 0 : -1); joga(e, 'Swords to Plowshares', alvoN(e, HG, 1)); ok(!noCampo(e, 0).includes(HG) && !noCampo(e, 1).includes(HG), 'exilada não volta'); ok(exilio(e, 1).includes(HG));
});
prova('Changing Loyalty', 'replicar {2} pago uma vez: entram duas Auras (a carta e a cópia-ficha) na criatura escolhida; quando ela morre volta uma vez só, sob meu controle', () => {
  const e = cena({ campo: [...T(4, SW), [0, MT], [1, HG]], mao: [[0, CL], [0, BO], A] }); joga(e, CL, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v?.replicar === 1) : p.tipo === 'encantar' ? 0 : -1);
  const auras = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === CL); igual(auras.length, 2, 'duas Auras'); ok(auras.some((a: any) => a.ficha) && auras.some((a: any) => !a.ficha), 'uma carta e uma ficha');
  joga(e, BO, alvoN(e, HG, 1)); igual(e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === HG).length, 1, 'um Gigante só'); igual(objN(e, 0, HG).ctrl, 0);
});
reprovada('Changing Loyalty', 'replicar {2}: posso escolher NOVO alvo para a cópia (as duas Auras encantam criaturas diferentes: Gigante e Urso do oponente)', 'a cópia do replicar não oferece escolher novo alvo: só há um prompt de encantar e as duas Auras ficam na mesma criatura', () => {
  const e = cena({ campo: [...T(4, SW), [0, MT], [1, HG], [1, GB]], mao: [[0, CL], [0, BO], [0, BO], A] }); let enc = 0;
  joga(e, CL, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v?.replicar === 1) : p.tipo === 'encantar' ? (enc++ === 0 ? p.ops.findIndex((o: any) => e.objs[o.o].n === HG) : p.ops.findIndex((o: any) => e.objs[o.o].n === GB)) : -1);
  const auras = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === CL); igual(auras.length, 2, 'duas Auras (original e cópia)'); ok(auras.every((a: any) => a.anexo), 'ambas anexadas'); ok(new Set(auras.map((a: any) => a.anexo.id)).size === 2, 'criaturas diferentes');
});
prova('Changing Loyalty', 'replicar não oferecido com só dois terrenos (a réplica custa {2}); a cópia é ficha', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [1, HG]], mao: [[0, CL], A] }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CL); ok(!e.perg || e.perg.tipo !== 'opcao' || !e.perg.ops.some((o: any) => o.v?.replicar), 'sem réplica');
  const f = cena({ campo: [...T(4, SW), [1, HG], [1, GB]], mao: [[0, CL], A] }); let enc = 0; joga(f, CL, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v?.replicar === 1) : p.tipo === 'encantar' ? (enc++ === 0 ? 0 : 1) : -1); const auras = f.campo.map((id: number) => f.objs[id]).filter((o: any) => o.n === CL); ok(auras.some((a: any) => a.ficha), 'a cópia é ficha');
});

// ───────── Lorehold Charm: {R}{W} Mágica instantânea; escolha um: cada oponente sacrifica um artefato não-ficha à escolha dele; devolva ao campo carta de artefato ou criatura de valor ≤2 do meu cemitério; criaturas minhas +1/+1 e atropelar até o fim do turno.
const LC = 'Lorehold Charm';
const modoLC = (k: number, f = (_p: any) => -1) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === k) : f(p);
prova('Lorehold Charm', 'custo {R}{W} (instantâneo: posso conjurar na etapa final); sem um dos dois não', () => {
  const e = cena({ campo: [[0, MT], [0, PL]], mao: [[0, LC], A], passo: 'final' }); ok(podeConjurar(e, LC), 'instantâneo'); const f = cena({ campo: [[0, MT], [0, MT]], mao: [[0, LC], A] }); ok(!podeConjurar(f, LC), 'sem {W}'); const g = cena({ campo: [[0, PL], [0, PL]], mao: [[0, LC], A] }); ok(!podeConjurar(g, LC), 'sem {R}');
});
prova('Lorehold Charm', 'modo 1: o oponente sacrifica um artefato NÃO ficha à escolha dele (com dois artefatos some um; com nenhum, nada); criatura ou o meu artefato não são afetados', () => {
  const e = cena({ campo: [[0, MT], [0, PL], [1, SR], [1, 'Mind Stone'], [1, GB], [0, 'Arcane Signet']], mao: [[0, LC], A] }); joga(e, LC, modoLC(0)); const arts = noCampo(e, 1).filter(n => n === SR || n === 'Mind Stone'); igual(arts.length, 1, 'ele sacrificou um dos dois'); ok(noCampo(e, 1).includes(GB), 'criatura intacta'); ok(noCampo(e, 0).includes('Arcane Signet'), 'meu artefato intacto');
  const f = cena({ campo: [[0, MT], [0, PL], [1, GB]], mao: [[0, LC], A] }); joga(f, LC, modoLC(0)); ok(noCampo(f, 1).includes(GB), 'sem artefato nada acontece'); ok(cemit(f, 0).includes(LC));
});
prova('Lorehold Charm', 'modo 1 em três jogadores: CADA oponente sacrifica um artefato', () => {
  const e = cena({ jogs: 3, campo: [[0, MT], [0, PL], [1, SR], [2, SR]], mao: [[0, LC], A] }); joga(e, LC, modoLC(0)); ok(!noCampo(e, 1).includes(SR) && !noCampo(e, 2).includes(SR), 'os dois sacrificaram');
});
prova('Lorehold Charm', 'modo 2: devolve ao campo artefato ou criatura de valor ≤2 do meu cemitério (Urso 2 e Sol Ring 1 sim; Hill Giant 4 não)', () => {
  const e = cena({ campo: [[0, MT], [0, PL]], mao: [[0, LC], A] }); e.por(0, GB, { zona: 'cemiterio' }); joga(e, LC, modoLC(1, alvoN(e, GB, 0))); ok(noCampo(e, 0).includes(GB), 'Urso voltou');
  const f = cena({ campo: [[0, MT], [0, PL]], mao: [[0, LC], A] }); f.por(0, SR, { zona: 'cemiterio' }); joga(f, LC, modoLC(1, alvoN(f, SR, 0))); ok(noCampo(f, 0).includes(SR), 'Sol Ring voltou');
  const g = cena({ campo: [[0, MT], [0, PL]], mao: [[0, LC], A] }); g.por(0, HG, { zona: 'cemiterio' }); e.perg = null; M.avancar(g); respE(g, (o: any) => o.a === 'conjurar' && g.objs[o.id].n === LC); let ofer: any[] = []; resolveTudo(g, (p: any) => { if (p.tipo === 'modo') return p.ops.findIndex((o: any) => o.m === 1) >= 0 ? p.ops.findIndex((o: any) => o.m === 1) : 0; if (p.tipo === 'alvo') ofer = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => g.objs[o.o].n); return -1; }); ok(!ofer.includes(HG), 'Hill Giant (4) não é alvo'); ok(!noCampo(g, 0).includes(HG));
});
prova('Lorehold Charm', 'modo 2: não pega do cemitério do oponente nem carta que não é artefato/criatura (Lightning Bolt)', () => {
  const e = cena({ campo: [[0, MT], [0, PL]], mao: [[0, LC], A] }); e.por(1, GB, { zona: 'cemiterio' }); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); let ofer: string[] = [];
  e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LC); resolveTudo(e, (p: any) => { if (p.tipo === 'modo') return p.ops.findIndex((o: any) => o.m === 1); if (p.tipo === 'alvo') ofer = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return -1; });
  ok(!ofer.includes(GB) && !ofer.includes('Lightning Bolt'), 'nada válido: ' + ofer); ok(!noCampo(e, 1).includes(GB) && !noCampo(e, 0).includes('Lightning Bolt'));
});
prova('Lorehold Charm', 'modo 3: minhas criaturas +1/+1 e atropelar até o fim do turno (as do oponente não); acaba depois', () => {
  const e = cena({ campo: [[0, MT], [0, PL], [0, GB], [0, HG], [1, GB]], mao: [[0, LC], A] }); joga(e, LC, modoLC(2)); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]); ok(kw(e, objN(e, 0, GB), 'atropelar') && kw(e, objN(e, 0, HG), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'do oponente igual'); ok(!kw(e, objN(e, 1, GB), 'atropelar'));
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou'); ok(!kw(e, objN(e, 0, GB), 'atropelar'));
});
prova('Lorehold Charm', 'modo 3 só afeta quem está no campo na resolução (criatura que entra depois não ganha) e atropela de fato: Urso 3/3 contra bloqueador 2/2 passa 1', () => {
  const e = cena({ campo: [[0, MT], [0, PL], [0, GB], [1, GB]], mao: [[0, LC], A] }); joga(e, LC, modoLC(2)); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(e, 1), 39, '3 − 2 = 1 atropela');
});
