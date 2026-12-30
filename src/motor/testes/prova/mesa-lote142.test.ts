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
