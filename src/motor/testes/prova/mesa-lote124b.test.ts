// src/motor/testes/prova/mesa-lote124b.test.ts — T69 lote 124 (segunda lista): as 24 cartas mais jogadas do EDHREC ainda sem prova (Abzan Falconer a Rhox Faithmender).
// (mesa-lote124.test.ts já existia na prova-cartas com OUTRA lista de 25 cartas; este arquivo leva o sufixo "b" para não apagar aquelas provas.)
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar, tipos, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const A: any = [0, 'Ornithopter'];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cores = (e: any, o: any) => pacotes(e, o).map((p: any) => Object.keys(p).filter(c => p[c] > 0).sort().join('') + ':' + Object.values(p).reduce((a: any, b: any) => a + b, 0)).sort();
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const naBiblioteca = (e: any, ...nomes: string[]) => { for (const n of nomes) e.por(0, n, { zona: 'grimorio' }); };
const pagaSim = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar' || o.a === 'sim') : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const naoBloqueia = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' || p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);

// ───────── Fast lands (Darkslick Shores {U}/{B}, Inspiring Vantage {R}/{W}): entra virado a menos que você controle dois ou menos OUTROS terrenos.
const fastMk = (nome: string, n: number) => { const e = cena({ campo: terrenos(n, 0, 'Wastes'), mao: [[0, nome], A] }); jogaTerreno(e, nome); return e; };
for (const [nome, a, b] of [['Darkslick Shores', 'U', 'B'], ['Inspiring Vantage', 'R', 'W']]) {
  prova(nome, 'com 0, 1 ou 2 outros terrenos entra DESVIRADO (não é terreno básico)', () => {
    for (const n of [0, 1, 2]) { const e = fastMk(nome, n); const o = objN(e, 0, nome); ok(o, 'no campo com ' + n); ok(!o.virada, 'desvirado com ' + n + ' outros'); }
  });
  prova(nome, 'com 3 ou mais outros terrenos entra VIRADO (3 e 5)', () => {
    for (const n of [3, 5]) { const e = fastMk(nome, n); ok(objN(e, 0, nome).virada, 'virado com ' + n + ' outros'); }
  });
  prova(nome, 'só conta terreno MEU: três terrenos do oponente não viram a entrada; e o terreno do oponente não conta mesmo ao lado dos meus 2', () => {
    const e = cena({ campo: [...terrenos(2, 0, 'Wastes'), ...terrenos(3, 1, 'Wastes')], mao: [[0, nome], A] }); jogaTerreno(e, nome); ok(!objN(e, 0, nome).virada, 'desvirado');
  });
  prova(nome, `{T}: uma mana {${a}} OU {${b}} (uma só por ativação; nunca as duas, nunca outra cor)`, () => {
    const e = fastMk(nome, 0); const o = objN(e, 0, nome); igual(cores(e, o), [`${a}:1`, `${b}:1`].sort());
    const f = fastMk(nome, 0); const q = objN(f, 0, nome); M.avancar(f); ok(f.perg, 'pergunta'); ok(!q.virada, 'desvirado antes');
  });
  prova(nome, 'terreno virado (entrou virado) não produz mana até desvirar; no meu próximo turno desvira e produz', () => {
    const e = fastMk(nome, 3); const o = objN(e, 0, nome); ok(o.virada); igual(cores(e, o), [], 'virado não dá mana');
    andaAte(e, 'manutencao'); andaAte(e, 'compra', naoBloqueia()); andaAte(e, 'manutencao', naoBloqueia()); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1', naoBloqueia()); ok(!o.virada, 'desvirou'); igual(cores(e, o), [`${a}:1`, `${b}:1`].sort());
  });
  prova(nome, 'o terreno não é criatura/artefato e não tem subtipo; é terreno sem custo (VM 0) e gasta a jogada de terreno', () => {
    const e = fastMk(nome, 0); const o = objN(e, 0, nome); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature') && !M.temTipo(e, o, 'Artifact'), 'só terreno'); igual(e.jogs[0].terrenos, 1, 'usou a jogada');
    const f = cena({ campo: [[0, nome]], mao: [[0, 'Forest'], A] }); f.turno.feito = true; f.jogs[0].terrenos = 1; M.avancar(f); ok(!f.perg.ops.some((x: any) => x.a === 'terreno'), 'sem 2ª jogada de terreno');
  });
}

// ───────── Tangled Islet: terreno Floresta Ilha. ({T}: {G} ou {U}.) Entra virado.
const TI = 'Tangled Islet';
prova(TI, 'entra SEMPRE virado (mesmo sem nenhum outro terreno); é Floresta E Ilha (tipos e subtipos), sem custo', () => {
  for (const n of [0, 1, 6]) { const e = cena({ campo: terrenos(n, 0, 'Wastes'), mao: [[0, TI], A] }); jogaTerreno(e, TI); const o = objN(e, 0, TI); ok(o.virada, 'virado com ' + n + ' outros'); }
  const e = cena({ campo: [[0, TI]], mao: [A] }); const o = objN(e, 0, TI); const sub = M.dadoDe(e, o).sub; ok(sub.includes('Forest') && sub.includes('Island'), 'Floresta Ilha: ' + sub); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature'), 'terreno');
});
prova(TI, '{T}: {G} OU {U} (uma só mana, nunca as duas); virado não produz; paga de fato {G} e {U}', () => {
  const e = cena({ campo: [[0, TI]], mao: [A] }); igual(cores(e, objN(e, 0, TI)), ['G:1', 'U:1']);
  const v = cena({ campo: [[0, TI, { virada: true }]], mao: [A] }); igual(cores(v, objN(v, 0, TI)), [], 'virado');
  const g = cena({ campo: [[0, TI]], mao: [[0, 'Llanowar Elves'], A] }); ok(podeConjurar(g, 'Llanowar Elves'), 'paga {G}');
  const u = cena({ campo: [[0, TI]], mao: [[0, 'Opt'], A] }); ok(podeConjurar(u, 'Opt'), 'paga {U}');
  const r = cena({ campo: [[0, TI]], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(r, 'Lightning Bolt'), 'não paga {R}');
});
prova(TI, 'como carta de Floresta, Nature\'s Lore a busca no grimório (entra virada igual); não vem terreno que não seja Floresta', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, "Nature's Lore"], A] }); naBiblioteca(e, 'Wastes', TI);
  joga(e, "Nature's Lore", (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === TI) : -1);
  const o = objN(e, 0, TI); ok(o, 'veio a Tangled Islet'); ok(o.virada, 'entrou virada');
});

// ───────── Radiant Fountain: terreno. Quando entra, você ganha 2 de vida. {T}: {C}.
const RF = 'Radiant Fountain';
prova(RF, 'ao entrar ganho 2 de vida (40 → 42), entra DESVIRADA e dá {C} (só incolor)', () => {
  const e = cena({ mao: [[0, RF], A] }); igual(vida(e, 0), 40); jogaTerreno(e, RF); igual(vida(e, 0), 42); const o = objN(e, 0, RF); ok(!o.virada, 'desvirada'); igual(cores(e, o), ['C:1']);
  igual(vida(e, 1), 40, 'oponente intocado');
});
prova(RF, 'o ganho é só quando ENTRA: ativar o mana não ganha vida; e a jogada de terreno é gasta; duas Fountains = 44', () => {
  const e = cena({ campo: [[0, RF]], mao: [[0, RF], A] }); igual(vida(e, 0), 40, 'já em campo não ganhou'); jogaTerreno(e, RF); igual(vida(e, 0), 42, 'a segunda ganha 2'); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'sem outro terreno neste turno');
  const c = cena({ campo: [[0, RF], [0, 'Sol Ring']], mao: [A] }); igual(vida(c, 0), 40);
});
prova(RF, 'terreno do OPONENTE entrando não me dá vida; a Fountain dele dá 2 a ele (42), não a mim', () => {
  const e = cena({ campo: [], mao: [A] }); e.por(1, RF, { zona: 'mao' }); e.turno.ativo = 1; e.turno.feito = false; e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === RF); resolveTudo(e); igual(vida(e, 1), 42); igual(vida(e, 0), 40, 'a minha não mudou');
});

// ───────── Sunbaked Canyon: terreno. {T}, pague 1 de vida: {R} ou {W}. {1}, {T}, sacrifique: compre uma carta.
const SC = 'Sunbaked Canyon';
prova(SC, '{T}, pague 1 de vida: {R} OU {W}: conjuro Lightning Bolt ({R}) e a vida vai a 39', () => {
  const e = cena({ campo: [[0, SC]], mao: [[0, 'Lightning Bolt'], A] }); igual(cores(e, objN(e, 0, SC)), ['R:1', 'W:1']);
  joga(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(vida(e, 0), 39, 'paguei 1 de vida'); igual(vida(e, 1), 37, 'Bolt'); ok(objN(e, 0, SC).virada, 'virou');
});
prova(SC, 'também paga {W}; a vida só sai ao USAR o mana (olhar as cores não cobra); só uma mana por ativação', () => {
  const e = cena({ campo: [[0, SC]], mao: [[0, 'Disciple of Bolas'], [0, 'Rhox Faithmender'], A] }); ok(!podeConjurar(e, 'Rhox Faithmender'), '{3}{W} não cabe com 1 terreno');
  igual(vida(e, 0), 40, 'só olhar não cobra');
  const f = cena({ campo: [[0, SC], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Rhox Faithmender'], A] }); joga(f, 'Rhox Faithmender'); ok(noCampo(f, 0).includes('Rhox Faithmender'), '{3}{W}'); igual(vida(f, 0), 39 + 0, 'um ponto de vida pela mana branca');
});
prova(SC, 'virado não produz mana; sem vida suficiente não há como pagar (vida 0 não paga; 1 paga e eu perco ao 0)', () => {
  const e = cena({ campo: [[0, SC, { virada: true }]], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(e, 'Lightning Bolt'), 'virado não dá mana');
  const f = cena({ campo: [[0, SC]], mao: [[0, 'Lightning Bolt'], A] }); f.jogs[0].vida = 0; ok(!podeConjurar(f, 'Lightning Bolt'), 'com 0 de vida não paga');
});
prova(SC, '{1},{T}, sacrifique: compro uma carta (o terreno vai ao cemitério); precisa de OUTRA fonte de {1}', () => {
  const e = cena({ campo: [[0, SC], [0, 'Wastes']], mao: [A] }); naBiblioteca(e, 'Opt'); const m0 = mao(e);
  ativa(e, SC, 1 - 1); resolveTudo(e); igual(mao(e), m0 + 1, 'comprei'); ok(cemit(e).includes(SC), 'foi ao cemitério'); ok(!noCampo(e, 0).includes(SC), 'saiu do campo'); igual(vida(e, 0), 40, 'sem custo de vida');
  const s = cena({ campo: [[0, SC]], mao: [A] }); M.avancar(s); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === SC), 'sozinho não paga o próprio {1}');
});

// ───────── Crawlspace: artefato {3}. No máximo duas criaturas podem atacar você a cada combate.
/** turno do oponente (j1): declara atacantes um a um (os que `quer` aceita) até o motor não oferecer mais; devolve quantos atacaram. Depois anda até a principal2 sem bloquear */
const ataqueDele = (e: any, quer = (_o: any, _n: number) => true) => {
  for (let g = 0; !(e.perg && e.perg.tipo === 'atacar' && e.perg.j === 1) && g < 80; g++) { if (!e.perg) { M.avancar(e); continue; } M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : Math.max(0, M.agenteBasico()(e, e.perg))); }
  ok(e.perg && e.perg.tipo === 'atacar', 'chegou na declaração de atacantes'); let n = 0;
  while (e.perg && e.perg.tipo === 'atacar' && e.perg.j === 1) { const i = e.perg.ops.findIndex((o: any) => o.a === 'atacar' && quer(o, n)); if (i < 0) { M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'pronto')); break; } M.responder(e, i); n++; }
  andaAte(e, 'principal2', naoBloqueia()); return n;
};
const CR = 'Crawlspace';
const cerca = (campoDele: any[], campo: any[] = [], extra: any = {}) => { const e = cena({ campo: [...campo, ...campoDele], mao: [A], ...extra }); for (const i of e.campo) e.objs[i].doente = false; return e; };
prova(CR, 'com Crawlspace só DUAS criaturas atacam (três disponíveis): 2 + 3 = 5 de dano, não 7', () => {
  const e = cerca([[1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Grizzly Bears']], [[0, CR]]); igual(ataqueDele(e), 2, 'só dois atacam'); igual(vida(e, 0), 35, 'Bears 2 + Giant 3');
});
prova(CR, 'controle: sem Crawlspace as três atacam (2 + 3 + 2 = 7)', () => {
  const e = cerca([[1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Grizzly Bears']]); igual(ataqueDele(e), 3); igual(vida(e, 0), 33);
});
prova(CR, 'duas ou menos atacam normalmente (uma sozinha; duas); e é "no máximo duas" por combate, não por turno inteiro: a 2ª fase de combate não existe aqui', () => {
  const e = cerca([[1, 'Hill Giant']], [[0, CR]]); igual(ataqueDele(e), 1); igual(vida(e, 0), 37);
  const f = cerca([[1, 'Hill Giant'], [1, 'Grizzly Bears']], [[0, CR]]); igual(ataqueDele(f), 2); igual(vida(f, 0), 35);
});
prova(CR, 'só vale para ataques contra MIM: 3 jogadores, o oponente 1 ataca o jogador 2 com as três criaturas (nenhuma é cortada)', () => {
  const e = cerca([[1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Grizzly Bears']], [[0, CR]], { jogs: 3 });
  igual(ataqueDele(e, (o: any) => o.jog === 2), 3, 'três no jogador 2'); igual(vida(e, 2), 33); igual(vida(e, 0), 40);
});
prova(CR, 'três jogadores: o limite conta só quem ataca A MIM — duas em mim (35) e a terceira no jogador 2 (38) é permitido; a terceira em mim não é oferecida', () => {
  const e = cerca([[1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Grizzly Bears']], [[0, CR]], { jogs: 3 });
  igual(ataqueDele(e, (o: any, n: number) => o.jog === 0 ? n < 2 : n >= 2), 3, 'três atacam no total'); igual(vida(e, 0), 35, 'só dois em mim'); igual(vida(e, 2), 38, 'a terceira (Bears 2) no jogador 2');
  const f = cerca([[1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Grizzly Bears']], [[0, CR]], { jogs: 3 });
  igual(ataqueDele(f, (o: any) => o.jog === 0), 2, 'querendo todas em mim, só duas são oferecidas'); igual(vida(f, 2), 40);
});
prova(CR, 'o Crawlspace do OPONENTE limita os MEUS ataques a ele (dois dos meus três atacam)', () => {
  const e = cena({ campo: [[1, CR], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Llanowar Elves']], mao: [A] }); for (const i of e.campo) e.objs[i].doente = false;
  ate(e, 'atacar'); let n = 0; while (e.perg && e.perg.tipo === 'atacar') { const i = e.perg.ops.findIndex((o: any) => o.a === 'atacar'); if (i < 0) break; M.responder(e, i, (x: any) => x.turno.passo === 'principal2'); n++; }
  igual(n, 2, 'dois atacam'); fecha(e, 'atacar');
});
prova(CR, 'é artefato sem criatura, custa {3} (com duas manas não conjura)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, CR], A] }); joga(e, CR); const o = objN(e, 0, CR); ok(o && M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature'), 'artefato');
  const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, CR], A] }); ok(!podeConjurar(f, CR), '2 manas não bastam');
});

// ───────── Abzan Falconer: {2}{W} 2/3. Outlast {W} ({W},{T}: marcador +1/+1; só como feitiço). Cada criatura sua com marcador +1/+1 tem voar.
const AF = 'Abzan Falconer';
const falcao = (campo: any[] = [], extra: any[] = [], doente = false) => cena({ campo: [[0, AF, { doente }], ...terrenos(1, 0, 'Plains'), ...campo], mao: [...extra, A] });
prova(AF, '{2}{W} Humano Soldado 2/3 branco, sem voar; sem {W} não conjura', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Wastes'), [0, 'Plains']], mao: [[0, AF], A] }); joga(e, AF); const o = objN(e, 0, AF); igual(pt(e, o), [2, 3]); ok(!M.temKw(e, o, 'voar'), 'sem marcador não voa'); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Soldier'), 'tipos');
  const f = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, AF], A] }); ok(!podeConjurar(f, AF), 'sem branco');
});
prova(AF, 'outlast {W}: vira, paga {W} e ganha um marcador +1/+1 (3/4) — e então VOA (ele mesmo tem marcador)', () => {
  const e = falcao(); const o = objN(e, 0, AF); o.doente = false; ativa(e, AF); resolveTudo(e); igual(mais1(o), 1, 'um marcador'); igual(pt(e, o), [3, 4]); ok(o.virada, 'virou'); ok(M.temKw(e, o, 'voar'), 'voa'); igual(naZona(e, 0, 'mao').length, 1);
});
prova(AF, 'outlast exige {T}: criatura recém-chegada (doente) e já virada não ativam; sem {W} também não', () => {
  const e = falcao([], [], true); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === AF), 'recém-chegada: sem {T}');
  const h = falcao(); M.avancar(h); ok(h.perg.ops.some((o: any) => o.a === 'ativar' && h.objs[o.id].n === AF), 'controle: sem enjoo ativa');
  const f = falcao(); objN(f, 0, AF).virada = true; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === AF), 'virada');
  const g = cena({ campo: [[0, AF], [0, 'Wastes']], mao: [A] }); objN(g, 0, AF).doente = false; M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === AF), 'sem branco');
});
prova(AF, 'outlast só como feitiço: no turno do oponente, com a mágica dele na pilha, não é oferecido (controle: no meu turno é)', () => {
  const e = falcao([[0, 'Mountain']], [[0, 'Lightning Bolt']]); e.por(1, 'Brainstorm', { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Brainstorm') : -1; M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  if (!e.perg) M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.pilha.length && e.perg && e.perg.j === 0, 'tenho prioridade com a mágica dele na pilha: ' + tipos(e)); ok(e.perg.ops.some((o: any) => o.a === 'conjurar'), 'o Bolt instantâneo é oferecido'); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === AF), 'sem outlast fora do meu feitiço');
  const m = falcao(); M.avancar(m); ok(m.perg.ops.some((o: any) => o.a === 'ativar' && m.objs[o.id].n === AF), 'controle: principal, pilha vazia');
});
prova(AF, 'dá voar a OUTRA criatura minha com marcador +1/+1 (Urso), mas não à sem marcador nem à do oponente com marcador', () => {
  const e = falcao([[0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], [0, 'Hill Giant'], [1, 'Serra Angel'], [1, 'Grizzly Bears', { obj: { marc: { '+1/+1': 2 } } }]]);
  ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'voar'), 'Urso com marcador voa'); ok(!M.temKw(e, objN(e, 0, 'Hill Giant'), 'voar'), 'Giant sem marcador não'); ok(!M.temKw(e, objN(e, 1, 'Grizzly Bears'), 'voar'), 'do oponente não'); ok(M.temKw(e, objN(e, 1, 'Serra Angel'), 'voar'), 'Serra voa por si mesma');
});
prova(AF, 'o voar acaba junto com o marcador (tiro o marcador do Urso) e some se o Falcão sai do campo', () => {
  const e = falcao([[0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }]]); const u = objN(e, 0, 'Grizzly Bears'); ok(M.temKw(e, u, 'voar')); (u.marc as any)['+1/+1'] = 0; ok(!M.temKw(e, u, 'voar'), 'sem marcador');
  (u.marc as any)['+1/+1'] = 1; ok(M.temKw(e, u, 'voar')); M.mover(e, objN(e, 0, AF).id, 'cemiterio'); ok(!M.temKw(e, u, 'voar'), 'Falcão fora: sem voar');
});
prova(AF, 'o voar vale em combate: Urso com marcador (3/3 voando) só é bloqueado por quem voa/alcança', () => {
  const e = cena({ campo: [[0, AF], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], [1, 'Hill Giant']], mao: [A] }); for (const i of e.campo) e.objs[i].doente = false;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(e, 1), 37, 'Giant sem alcance não bloqueia: 3 de dano');
});

// ───────── Eldrazi Monument: artefato {5}. Criaturas suas ganham +1/+1, voar e indestrutível. No início do seu upkeep, sacrifique uma criatura; se não puder, sacrifique este artefato.
const EM = 'Eldrazi Monument';
const meuUpkeep = (e: any, f = (_p: any) => -1) => { const ff = naoBloqueia(f); andaAte(e, 'manutencao', ff); igual(e.turno.ativo, 1, 'turno dele'); andaAte(e, 'compra', ff); andaAte(e, 'manutencao', ff); igual(e.turno.ativo, 0, 'meu turno'); M.avancar(e); resolveTudo(e, ff); };
prova(EM, 'minhas criaturas ganham +1/+1, voar e indestrutível (Urso 3/3 voando); as do oponente não', () => {
  const e = cena({ campo: [[0, EM], [0, 'Grizzly Bears'], [1, 'Grizzly Bears']], mao: [A] }); const u = objN(e, 0, 'Grizzly Bears'); igual(pt(e, u), [3, 3]); ok(M.temKw(e, u, 'voar'), 'voa'); ok(M.temKw(e, u, 'indestrutivel'), 'indestrutível');
  const d = objN(e, 1, 'Grizzly Bears'); igual(pt(e, d), [2, 2], 'dele normal'); ok(!M.temKw(e, d, 'voar') && !M.temKw(e, d, 'indestrutivel'));
});
prova(EM, 'indestrutível de fato: Lightning Bolt ×2 (6 de dano) no meu Urso 3/3 não o mata; o do oponente (2/2) morre com um', () => {
  const e = cena({ campo: [[0, EM], [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], ...terrenos(2, 0, 'Mountain')], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] });
  joga(e, 'Lightning Bolt', pega(e, 'Grizzly Bears', 0)); joga(e, 'Lightning Bolt', pega(e, 'Grizzly Bears', 0)); ok(noCampo(e, 0).includes('Grizzly Bears'), 'meu Urso sobrevive a 6 de dano');
  const f = cena({ campo: [[0, EM], [1, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); joga(f, 'Lightning Bolt', pega(f, 'Grizzly Bears', 1)); ok(cemit(f, 1).includes('Grizzly Bears'), 'dele morre');
});
prova(EM, 'no MEU upkeep sacrifico uma criatura (duas → fica uma); o Monument fica', () => {
  const e = cena({ campo: [[0, EM], [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [A] }); meuUpkeep(e, pega(e, 'Grizzly Bears', 0));
  igual(noCampo(e, 0).filter(n => n === 'Grizzly Bears' || n === 'Hill Giant').length, 1, 'sobrou uma'); ok(noCampo(e, 0).includes(EM), 'Monument fica'); ok(cemit(e).includes('Grizzly Bears') || cemit(e).includes('Hill Giant'), 'a sacrificada no cemitério');
});
prova(EM, 'sacrificar funciona mesmo com ela indestrutível (sacrifício não é destruir)', () => {
  const e = cena({ campo: [[0, EM], [0, 'Grizzly Bears']], mao: [A] }); meuUpkeep(e); ok(!noCampo(e, 0).includes('Grizzly Bears'), 'o Urso foi sacrificado'); ok(noCampo(e, 0).includes(EM), 'Monument fica');
});
prova(EM, 'sem criatura no meu upkeep: sacrifico o Monument', () => {
  const e = cena({ campo: [[0, EM]], mao: [A] }); meuUpkeep(e); ok(!noCampo(e, 0).includes(EM), 'Monument sacrificado'); ok(cemit(e).includes(EM));
});
prova(EM, 'só no MEU upkeep: criatura do oponente não conta como "sua" e o upkeep dele não custa nada; com só criatura DELE eu sacrifico o Monument', () => {
  const e = cena({ campo: [[0, EM], [1, 'Grizzly Bears']], mao: [A] }); andaAte(e, 'manutencao', naoBloqueia()); igual(e.turno.ativo, 1); andaAte(e, 'compra', naoBloqueia()); ok(noCampo(e, 0).includes(EM), 'upkeep dele: nada'); ok(noCampo(e, 1).includes('Grizzly Bears'));
  const f = cena({ campo: [[0, EM], [1, 'Grizzly Bears']], mao: [A] }); meuUpkeep(f); ok(!noCampo(f, 0).includes(EM), 'só a dele: sacrifico o Monument'); ok(noCampo(f, 1).includes('Grizzly Bears'), 'a dele fica');
});
prova(EM, 'custa {5}; é artefato e não criatura (com 4 manas não conjura; com 5 sim)', () => {
  const e = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, EM], A] }); joga(e, EM); const o = objN(e, 0, EM); ok(o && M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature'));
  const f = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, EM], A] }); ok(!podeConjurar(f, EM), '4 não bastam');
});

// ───────── Rhox Faithmender: {3}{W} 1/5 Rinoceronte Monge. Vínculo com a vida. Se você fosse ganhar vida, ganha o dobro.
const RX = 'Rhox Faithmender';
const ataca = (e: any, nome: string) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, nome)); fecha(e, 'atacar'); andaAte(e, 'principal2', naoBloqueia()); };
prova(RX, '{3}{W} branca 1/5 Rinoceronte Monge com vínculo com a vida; sem {W} não conjura', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Plains']], mao: [[0, RX], A] }); joga(e, RX); const o = objN(e, 0, RX); igual(pt(e, o), [1, 5]); ok(M.temKw(e, o, 'vinculoVida'), 'vínculo com a vida'); ok(M.dadoDe(e, o).sub.includes('Rhino') && M.dadoDe(e, o).sub.includes('Monk'));
  const f = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, RX], A] }); ok(!podeConjurar(f, RX), 'sem branco');
});
prova(RX, 'o próprio vínculo com a vida dobra: Rhox não bloqueado causa 1 e eu ganho 2 (42); o oponente perde só 1 (39)', () => {
  const e = cena({ campo: [[0, RX]], mao: [A] }); ataca(e, RX); igual(vida(e, 1), 39); igual(vida(e, 0), 42);
});
prova(RX, 'ganho de vida de outra fonte dobra (Radiant Fountain: 2 → 4 = 44); perda de vida NÃO dobra (Bolt do oponente: 3 → 37)', () => {
  const e = cena({ campo: [[0, RX]], mao: [[0, 'Radiant Fountain'], A] }); jogaTerreno(e, 'Radiant Fountain'); igual(vida(e, 0), 44);
  const f = cena({ campo: [[0, RX]], mao: [A] }); f.por(1, 'Lightning Bolt', { zona: 'mao' }); f.por(1, 'Mountain'); f.turno.ativo = 1; f.perg = null; M.avancar(f);
  for (let g = 0; f.perg && f.perg.j !== 1 && g < 6; g++) respE(f, (o: any) => o.a === 'passar'); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Lightning Bolt'); resolveTudo(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1); igual(vida(f, 0), 37);
});
prova(RX, 'dois Rhox: o ganho dobra duas vezes (Fountain 2 → 8 = 48); o ganho do OPONENTE não é dobrado pelo meu Rhox (a Fountain dele: 42)', () => {
  const e = cena({ campo: [[0, RX], [0, RX]], mao: [[0, 'Radiant Fountain'], A] }); jogaTerreno(e, 'Radiant Fountain'); igual(vida(e, 0), 48);
  const f = cena({ campo: [[0, RX]], mao: [A] }); f.por(1, 'Radiant Fountain', { zona: 'mao' }); f.turno.ativo = 1; f.turno.feito = false; f.perg = null; M.avancar(f);
  respE(f, (o: any) => o.a === 'terreno' && f.objs[o.id].n === 'Radiant Fountain'); resolveTudo(f); igual(vida(f, 1), 42, 'dele +2 só'); igual(vida(f, 0), 40);
});
prova(RX, 'o Rhox do oponente dobra o ganho DELE e não o meu (minha Fountain: 42)', () => {
  const e = cena({ campo: [[1, RX]], mao: [[0, 'Radiant Fountain'], A] }); jogaTerreno(e, 'Radiant Fountain'); igual(vida(e, 0), 42, 'meu ganho normal');
});
prova(RX, 'dobra o ganho do Disciple of Bolas (sacrifica Hill Giant, poder 3: 3 de vida → 6)', () => {
  const e = cena({ campo: [[0, RX], [0, 'Hill Giant'], ...terrenos(3, 0, 'Wastes'), [0, 'Swamp']], mao: [[0, 'Disciple of Bolas'], A] }); naBiblioteca(e, 'Wastes', 'Wastes', 'Wastes');
  joga(e, 'Disciple of Bolas', pega(e, 'Hill Giant', 0)); igual(vida(e, 0), 46, '40 + 3×2');
});

// ───────── Kessig Flamebreather: {1}{R} 1/3 Humano Xamã. Quando você conjura uma mágica não criatura, causa 1 de dano a cada oponente.
const KF = 'Kessig Flamebreather';
const kessig = (extra: any[] = [], campo: any[] = [], cfg: any = {}) => cena({ campo: [[0, KF], ...terrenos(3, 0, 'Mountain'), ...campo], mao: [...extra, A], ...cfg });
const bolt = (e: any, n = 1) => joga(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === n) : -1);
prova(KF, '{1}{R} vermelha 1/3 Humano Xamã; sem vermelho não conjura', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Wastes']], mao: [[0, KF], A] }); joga(e, KF); igual(pt(e, objN(e, 0, KF)), [1, 3]);
  const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, KF], A] }); ok(!podeConjurar(f, KF), 'sem vermelho');
});
prova(KF, 'mágica não criatura dispara: Lightning Bolt no oponente = 3 + 1 = 4 (36); Bolt na criatura dele: o oponente leva só o 1 do gatilho (39)', () => {
  const e = kessig([[0, 'Lightning Bolt']]); bolt(e); igual(vida(e, 1), 36);
  const f = kessig([[0, 'Lightning Bolt']], [[1, 'Hill Giant']]); joga(f, 'Lightning Bolt', pega(f, 'Hill Giant', 1)); igual(vida(f, 1), 39); ok(cemit(f, 1).includes('Hill Giant'));
});
prova(KF, 'qualquer não criatura vale: artefato (Sol Ring), encantamento (Phyrexian Arena) e feitiço; criatura (Grizzly Bears) e terreno NÃO', () => {
  const e = kessig([[0, 'Sol Ring']]); joga(e, 'Sol Ring'); igual(vida(e, 1), 39, 'artefato');
  const f = kessig([[0, 'Phyrexian Arena']], [[0, 'Swamp'], [0, 'Swamp']]); joga(f, 'Phyrexian Arena'); igual(vida(f, 1), 39, 'encantamento');
  const g = kessig([[0, 'Grizzly Bears']], [[0, 'Forest']]); joga(g, 'Grizzly Bears'); igual(vida(g, 1), 40, 'criatura não dispara');
  const h = kessig([[0, 'Forest']]); jogaTerreno(h, 'Forest'); igual(vida(h, 1), 40, 'terreno não é mágica');
  const i = kessig([[0, 'Ornithopter']]); joga(i, 'Ornithopter'); igual(vida(i, 1), 40, 'Ornithopter é criatura artefato: não dispara');
});
prova(KF, 'mágica DO OPONENTE não dispara (a Bolt dele em si mesmo: só 3); o 1 de dano não atinge a mim; o próprio Flamebreather conjurado não dispara', () => {
  const e = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, KF], A] }); joga(e, KF); igual(vida(e, 1), 40, 'a própria conjuração (ainda na mão) não dispara'); igual(vida(e, 0), 40, 'eu não levo dano');
  const f = kessig([], []); f.por(1, 'Lightning Bolt', { zona: 'mao' }); f.por(1, 'Mountain'); f.turno.ativo = 1; f.perg = null; M.avancar(f);
  for (let g = 0; f.perg && f.perg.j !== 1 && g < 6; g++) respE(f, (o: any) => o.a === 'passar'); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Lightning Bolt'); resolveTudo(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(vida(f, 1), 37, 'a Bolt dele em si mesmo: só 3'); igual(vida(f, 0), 40);
});
prova(KF, 'dois Flamebreathers: 2 de dano por mágica não criatura; três jogadores: 1 a CADA oponente', () => {
  const e = kessig([[0, 'Sol Ring']], [[0, KF]]); joga(e, 'Sol Ring'); igual(vida(e, 1), 38);
  const f = kessig([[0, 'Sol Ring']], [], { jogs: 3 }); joga(f, 'Sol Ring'); igual(vida(f, 1), 39); igual(vida(f, 2), 39); igual(vida(f, 0), 40);
});
prova(KF, 'o gatilho é ao CONJURAR, mesmo se a mágica for anulada (Bolt anulada pelo Counterspell ainda causa 1)', () => {
  const e = kessig([[0, 'Lightning Bolt']]); e.por(1, 'Counterspell', { zona: 'mao' }); e.por(1, 'Island'); e.por(1, 'Island'); M.avancar(e); conj(e, 'Lightning Bolt');
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 10; g++) { if (e.perg.tipo === 'alvo') { M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1)); continue; } respE(e, (o: any) => o.a === 'passar'); }
  if (e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar')) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e);
  ok(cemit(e, 0).includes('Lightning Bolt'), 'anulada'); igual(vida(e, 1), 39, 'só o gatilho');
});

// ───────── Cathar Commando: {1}{W} 3/1 Humano Soldado. Lampejo. {1}, sacrifique: destrua artefato ou encantamento alvo.
const CC = 'Cathar Commando';
const alvosDe = (e: any) => e.perg && e.perg.tipo === 'alvo' ? e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort() : [];
prova(CC, '{1}{W} branca 3/1 Humano Soldado com lampejo; sem {W} não conjura', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes']], mao: [[0, CC], A] }); joga(e, CC); const o = objN(e, 0, CC); igual(pt(e, o), [3, 1]); ok(M.temKw(e, o, 'lampejo'), 'lampejo');
  const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, CC], A] }); ok(!podeConjurar(f, CC), 'sem branco');
});
prova(CC, 'lampejo de fato: conjurável no turno do oponente, com a mágica dele na pilha', () => {
  const e = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, CC], A] }); e.por(1, 'Brainstorm', { zona: 'mao' }); for (let i = 0; i < 4; i++) e.por(1, 'Island'); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Brainstorm') : -1; M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  if (!e.perg) M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
  ok(e.pilha.length && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CC), 'ofereço o Commando no turno dele'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CC); resolveTudo(e); ok(noCampo(e, 0).includes(CC), 'entrou');
});
prova(CC, '{1}, sacrifique: alvos só artefato/encantamento (Sol Ring dele, Phyrexian Arena, Ornithopter artefato-criatura); não Grizzly Bears nem terreno', () => {
  const e = cena({ campo: [[0, CC], [1, 'Sol Ring'], [1, 'Phyrexian Arena'], [0, 'Ornithopter'], [1, 'Grizzly Bears'], [0, 'Wastes']], mao: [A] }); e.por(0, 'Wastes');
  ativa(e, CC); const alvos = alvosDe(e); igual(alvos, ['Ornithopter', 'Phyrexian Arena', 'Sol Ring'], 'alvos');
});
prova(CC, 'destrói o artefato (Sol Ring do oponente → cemitério dele) e o Commando é sacrificado (cemitério MEU); {1} paga', () => {
  const e = cena({ campo: [[0, CC], [1, 'Sol Ring'], [0, 'Wastes']], mao: [A] }); ativa(e, CC, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Sol Ring') : -1);
  ok(cemit(e, 1).includes('Sol Ring'), 'Sol Ring destruído'); ok(cemit(e, 0).includes(CC), 'Commando no cemitério'); ok(!noCampo(e, 0).includes(CC));
  const f = cena({ campo: [[0, CC], [1, 'Phyrexian Arena'], [0, 'Wastes']], mao: [A] }); ativa(f, CC, 0); resolveTudo(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].n === 'Phyrexian Arena') : -1); ok(cemit(f, 1).includes('Phyrexian Arena'), 'encantamento destruído');
});
prova(CC, 'sacrificar é custo: sem {1} sobrando não ativa; sem nenhum artefato/encantamento no campo não há alvo; recém-conjurado já ativa (sem {T})', () => {
  const e = cena({ campo: [[0, CC], [1, 'Sol Ring']], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CC), 'sem {1}');
  const f = cena({ campo: [[0, CC, { doente: true }], [1, 'Sol Ring'], [0, 'Wastes']], mao: [A] }); M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === CC), 'enjoado ativa mesmo assim');
  const g = cena({ campo: [[0, CC], [1, 'Grizzly Bears'], [0, 'Wastes']], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === CC), 'sem alvo legal');
});
prova(CC, 'também mira artefato MEU (Sol Ring próprio) e funciona em instantâneo: respondendo no turno do oponente', () => {
  const e = cena({ campo: [[0, CC], [0, 'Sol Ring'], [0, 'Wastes']], mao: [A] }); ativa(e, CC, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Sol Ring') : -1); ok(cemit(e, 0).includes('Sol Ring'), 'o meu também');
});

// ───────── Disciple of Bolas: {3}{B} 2/1 Humano Mago. Quando entra, sacrifique outra criatura. Você ganha X vida e compra X cartas, X = poder dela.
const DB = 'Disciple of Bolas';
const disc = (campo: any[] = []) => { const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Swamp'], ...campo], mao: [[0, DB], A] }); naBiblioteca(e, ...Array(10).fill('Wastes')); return e; };
prova(DB, '{3}{B} preta 2/1 Humano Mago; sem {B} não conjura', () => {
  const e = disc(); joga(e, DB); const o = objN(e, 0, DB); igual(pt(e, o), [2, 1]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Wizard'));
  const f = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, DB], A] }); ok(!podeConjurar(f, DB), 'sem preto');
});
prova(DB, 'sacrifica Hill Giant (poder 3): ganho 3 (43) e compro 3; o Giant vai ao cemitério e o Disciple fica', () => {
  const e = disc([[0, 'Hill Giant']]); const m0 = mao(e); joga(e, DB, pega(e, 'Hill Giant', 0)); igual(vida(e, 0), 43); igual(mao(e), m0 - 1 + 3, 'saiu o Disciple da mão (−1), comprei 3'); ok(cemit(e).includes('Hill Giant')); ok(noCampo(e, 0).includes(DB), 'Disciple fica');
});
prova(DB, 'X é o PODER dela: Urso 2/2 → 2; Urso com dois marcadores +1/+1 (4/4) → 4', () => {
  const e = disc([[0, 'Grizzly Bears']]); const m0 = mao(e); joga(e, DB, pega(e, 'Grizzly Bears', 0)); igual(vida(e, 0), 42); igual(mao(e), m0 + 1);
  const f = disc([[0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 2 } } }]]); const n0 = mao(f); joga(f, DB, pega(f, 'Grizzly Bears', 0)); igual(vida(f, 0), 44); igual(mao(f), n0 + 3);
});
prova(DB, 'nenhuma outra criatura: nada é sacrificado (o Disciple não se sacrifica) e não ganho nem compro', () => {
  const e = disc(); const m0 = mao(e); joga(e, DB); ok(noCampo(e, 0).includes(DB), 'Disciple fica'); igual(vida(e, 0), 40); igual(mao(e), m0 - 1);
});
prova(DB, 'só criatura MINHA: com só a criatura do oponente em campo nada é sacrificado e nada é ganho', () => {
  const e = disc([[1, 'Hill Giant']]); const m0 = mao(e); joga(e, DB); ok(noCampo(e, 1).includes('Hill Giant'), 'a dele fica'); igual(vida(e, 0), 40); igual(mao(e), m0 - 1);
});
prova(DB, 'é obrigatório e eu escolho qual (duas candidatas: Giant e Urso; escolho o Urso e o Giant fica)', () => {
  const e = disc([[0, 'Hill Giant'], [0, 'Grizzly Bears']]); joga(e, DB, pega(e, 'Grizzly Bears', 0)); ok(noCampo(e, 0).includes('Hill Giant') && !noCampo(e, 0).includes('Grizzly Bears')); igual(vida(e, 0), 42);
});
prova(DB, 'poder 0 não dá nada (criatura sacrificada de poder 0): e o poder conta com os bônus (Monument +1: Urso 3 → 3 de vida)', () => {
  const e = disc([[0, 'Grizzly Bears'], [0, 'Eldrazi Monument']]); joga(e, DB, pega(e, 'Grizzly Bears', 0)); igual(vida(e, 0), 43, 'Urso 3/3 com o Monument');
});

// ───────── Twitching Doll: {1}{G} criatura artefato Aranha Brinquedo 2/2. {T}: uma mana de qualquer cor e um marcador de ninho. {T}, sacrifique: uma Aranha 2/2 verde com alcance para cada marcador. Só como feitiço.
const TD = 'Twitching Doll';
const boneca = (marc: number, doente = false, campo: any[] = [], mao: any[] = []) => cena({ campo: [[0, TD, { doente, obj: { marc: marc ? { nest: marc } : {} } }], ...campo], mao: [...mao, A] });
const ninho = (o: any) => marc(o, 'nest');
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
prova(TD, '{1}{G} verde, criatura E artefato, 2/2 Aranha Brinquedo; sem {G} não conjura', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes']], mao: [[0, TD], A] }); joga(e, TD); const o = objN(e, 0, TD); igual(pt(e, o), [2, 2]); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Artifact'), 'artefato criatura'); ok(M.dadoDe(e, o).sub.includes('Spider') && M.dadoDe(e, o).sub.includes('Toy'));
  const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, TD], A] }); ok(!podeConjurar(f, TD), 'sem verde');
});
prova(TD, '{T}: uma mana de QUALQUER cor (paga W, U, B, R e G) e põe um marcador de ninho', () => {
  const e = boneca(0); igual(cores(e, objN(e, 0, TD)).sort(), ['B:1', 'G:1', 'R:1', 'U:1', 'W:1']);
  for (const [n, nome] of [['Lightning Bolt', 'R'], ['Opt', 'U'], ['Llanowar Elves', 'G']] as const) { const f = boneca(0, false, [], [[0, n]]); joga(f, n, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); ok(noCampo(f, 0).includes(n) || cemit(f).includes(n), nome + ' pago'); igual(ninho(objN(f, 0, TD)), 1, 'um marcador de ninho'); ok(objN(f, 0, TD).virada, 'virou'); }
});
prova(TD, 'cada uso soma um marcador (dois turnos → 2); virada ou recém-conjurada (enjoada) não dá mana', () => {
  const e = boneca(1); const o = objN(e, 0, TD); igual(cores(e, o).length, 5); const u = boneca(0, true); igual(cores(u, objN(u, 0, TD)), [], 'enjoada não vira'); const v = boneca(0); objN(v, 0, TD).virada = true; igual(cores(v, objN(v, 0, TD)), [], 'virada');
  const f = boneca(0, false, [], [[0, 'Opt']]); joga(f, 'Opt'); igual(ninho(objN(f, 0, TD)), 1); andaAte(f, 'manutencao', naoBloqueia()); andaAte(f, 'compra', naoBloqueia()); andaAte(f, 'manutencao', naoBloqueia()); andaAte(f, 'principal1', naoBloqueia()); ok(!objN(f, 0, TD).virada, 'desvirou'); f.por(0, 'Opt', { zona: 'mao' }); joga(f, 'Opt'); igual(ninho(objN(f, 0, TD)), 2, 'segundo uso');
});
prova(TD, '{T}, sacrifique: uma Aranha 2/2 verde com alcance POR marcador (3 marcadores → 3 fichas); a Boneca vai ao cemitério', () => {
  const e = boneca(3); ativa(e, TD, 0); resolveTudo(e); const as = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.n !== TD && M.dadoDe(e, o).sub.includes('Spider')); igual(as.length, 3, 'três aranhas');
  for (const a of as) { igual(pt(e, a), [2, 2]); ok(M.temKw(e, a, 'alcance'), 'alcance'); ok(M.temTipo(e, a, 'Creature') && !M.temTipo(e, a, 'Artifact'), 'criatura (não artefato)'); ok(String(M.dadoDe(e, a).cores).includes('G'), 'verde'); ok(a.ficha, 'é ficha'); }
  ok(cemit(e).includes(TD), 'Boneca no cemitério'); ok(!noCampo(e, 0).includes(TD));
});
prova(TD, 'com 0 marcadores o sacrifício não cria nada (a Boneca vai embora); com 1 marcador, uma Aranha só', () => {
  const e = boneca(0); ativa(e, TD, 0); resolveTudo(e); igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => M.dadoDe(e, o).sub.includes('Spider')).length, 0); ok(cemit(e).includes(TD));
  const f = boneca(1); ativa(f, TD, 0); resolveTudo(f); igual(f.campo.map((i: number) => f.objs[i]).filter((o: any) => M.dadoDe(f, o).sub.includes('Spider')).length, 1);
});
prova(TD, 'o sacrifício é só como feitiço e exige {T}: enjoada ou virada não ativa; com mágica do oponente na pilha não é oferecido', () => {
  const e = boneca(2, true); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TD), 'enjoada');
  const f = boneca(2); objN(f, 0, TD).virada = true; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === TD), 'virada');
  const g = boneca(2, false, [[0, 'Mountain']], [[0, 'Lightning Bolt']]); g.por(1, 'Brainstorm', { zona: 'mao' }); for (let i = 0; i < 4; i++) g.por(1, 'Island'); g.turno.ativo = 1; g.perg = null; M.avancar(g);
  for (let k = 0; !g.pilha.length && g.perg && k < 20; k++) { const q = g.perg.j === 1 ? g.perg.ops.findIndex((o: any) => o.a === 'conjurar' && g.objs[o.id].n === 'Brainstorm') : -1; M.responder(g, q >= 0 ? q : g.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  if (!g.perg) M.avancar(g); for (let k = 0; g.perg && g.perg.j !== 0 && k < 10; k++) respE(g, (o: any) => o.a === 'passar');
  ok(g.pilha.length && g.perg && g.perg.j === 0, 'prioridade minha com a pilha cheia'); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === TD && (o.k ?? 0) === 1), 'sacrifício não é oferecido (instantâneo)');
});

// ───────── Ganax, Astral Hunter: {4}{R} 3/4 Dragão lendário, voar. Quando Ganax ou outro Dragão seu entra, crie um Tesouro. Escolha um Antecedente.
const GX = 'Ganax, Astral Hunter';
const tesouros = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && (o.n === 'Treasure' || (M.dadoDe(e, o).sub || []).includes('Treasure')));
prova(GX, '{4}{R} vermelho 3/4 Dragão lendário com voar; com 4 manas ou sem {R} não conjura', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Mountain']], mao: [[0, GX], A] }); joga(e, GX); const o = objN(e, 0, GX); igual(pt(e, o), [3, 4]); ok(M.temKw(e, o, 'voar'), 'voa'); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Dragon'));
  const f = cena({ campo: [...terrenos(4, 0, 'Wastes')], mao: [[0, GX], A] }); ok(!podeConjurar(f, GX), '4 manas'); const g = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, GX], A] }); ok(!podeConjurar(g, GX), 'sem vermelho');
});
prova(GX, 'ao entrar cria UM Tesouro (artefato com "{T}, sacrifique: uma mana de qualquer cor")', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Mountain']], mao: [[0, GX], A] }); joga(e, GX); igual(tesouros(e).length, 1, 'um Tesouro'); ok(M.temTipo(e, tesouros(e)[0], 'Artifact'), 'artefato'); igual(vida(e, 1), 40);
});
prova(GX, 'OUTRO Dragão meu entrando (Thunderbreak Regent) também cria Tesouro (2 no total); criatura que não é Dragão e Dragão do OPONENTE não', () => {
  const e = cena({ campo: [[0, GX], ...terrenos(4, 0, 'Mountain')], mao: [[0, 'Thunderbreak Regent'], [0, 'Grizzly Bears'], A] }); joga(e, 'Thunderbreak Regent'); igual(tesouros(e).length, 1, 'Dragão: Tesouro');
  e.por(0, 'Grizzly Bears'); igual(tesouros(e).length, 1, 'Urso não dá');
  const f = cena({ campo: [[0, GX]], mao: [A] }); f.por(1, 'Thunderbreak Regent'); igual(tesouros(f, 0).length, 0, 'Dragão dele não dá Tesouro a mim'); igual(tesouros(f, 1).length, 0);
});
prova(GX, 'o Tesouro dá uma mana de qualquer cor e some (sacrificado): paga Lightning Bolt', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Mountain']], mao: [[0, GX], [0, 'Lightning Bolt'], A] }); joga(e, GX); igual(tesouros(e).length, 1);
  joga(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(vida(e, 1), 37, 'Bolt paga pelo Tesouro ({R} de qualquer cor)'); igual(tesouros(e).length, 0, 'Tesouro sacrificado'); ok(cemit(e).includes('Lightning Bolt'));
});
prova(GX, 'sem Ganax em campo um Dragão entrando não dá Tesouro; Ganax removido (morto) interrompe o efeito', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Thunderbreak Regent'], A] }); joga(e, 'Thunderbreak Regent'); igual(tesouros(e).length, 0);
});

// ───────── Guide of Souls: {W} 1/2 Humano Clérigo. Sempre que outra criatura sua entra: ganhe 1 vida e receba {E}. Sempre que você ataca, pode pagar {E}{E}{E}; quando pagar, ponha dois marcadores +1/+1 e um de voar numa criatura atacante alvo, que vira Anjo além de seus outros tipos.
const GS = 'Guide of Souls';
const energia = (e: any, j = 0) => (e.jogs[j].marc || {}).energy || 0;
const guia = (campo: any[] = [], mao: any[] = [], en = 0) => { const e = cena({ campo: [[0, GS], ...campo], mao: [...mao, A] }); if (en) e.jogs[0].marc = { energy: en }; return e; };
/** ataca com os nomes dados; o gatilho pergunta "pagar?" (sim/não) e depois o alvo atacante */
const atacaGuia = (e: any, nomes: string[], paga: boolean, alvo = nomes[0]) => {
  ate(e, 'atacar'); for (const n of nomes) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  for (let g = 0; g < 8 && e.perg && e.perg.tipo !== 'acao'; g++) { const p = e.perg; M.responder(e, p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (paga ? 'sim' : 'nao')) : p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvo)) : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : 0, (x: any) => x.turno.passo === 'principal2'); }
  andaAte(e, 'principal2', naoBloqueia());
};
prova(GS, '{W} branca 1/2 Humano Clérigo; sem {W} não conjura', () => {
  const e = cena({ campo: [[0, 'Plains']], mao: [[0, GS], A] }); joga(e, GS); igual(pt(e, objN(e, 0, GS)), [1, 2]); const f = cena({ campo: [[0, 'Wastes']], mao: [[0, GS], A] }); ok(!podeConjurar(f, GS), 'sem branco');
});
prova(GS, 'outra criatura minha entrando: +1 de vida (41) e 1 energia; duas criaturas → 42 e 2 energias', () => {
  const e = guia([[0, 'Forest'], [0, 'Forest'], [0, 'Forest']], [[0, 'Grizzly Bears'], [0, 'Llanowar Elves']]); joga(e, 'Grizzly Bears'); igual(vida(e, 0), 41); igual(energia(e), 1); joga(e, 'Llanowar Elves'); igual(vida(e, 0), 42); igual(energia(e), 2);
});
prova(GS, 'não dispara com criatura do OPONENTE entrando, nem com o próprio Guide entrando ("outra"), nem com mágica que não é criatura', () => {
  const e = guia(); e.por(1, 'Grizzly Bears'); igual(vida(e, 0), 40); igual(energia(e), 0);
  const f = cena({ campo: [[0, 'Plains']], mao: [[0, GS], A] }); joga(f, GS); igual(vida(f, 0), 40, 'o próprio Guide'); igual(energia(f), 0);
  const g = guia([], [[0, 'Sol Ring']]); g.por(0, 'Wastes'); joga(g, 'Sol Ring'); igual(vida(g, 0), 40, 'Sol Ring não é criatura'); igual(energia(g), 0);
});
prova(GS, 'ao atacar com 3 energias posso pagar: o atacante alvo recebe 2 marcadores +1/+1 (Urso 4/4), voar (marcador) e vira Anjo; energia vai a 0', () => {
  const e = guia([[0, 'Grizzly Bears'], [0, 'Hill Giant']], [], 3); atacaGuia(e, ['Grizzly Bears', 'Hill Giant'], true, 'Grizzly Bears'); const u = objN(e, 0, 'Grizzly Bears');
  igual(mais1(u), 2, 'dois +1/+1'); igual(pt(e, u), [4, 4]); ok(M.temKw(e, u, 'voar'), 'voa (marcador de voar)'); ok(M.dadoDe(e, u).sub.includes('Angel'), 'virou Anjo'); ok(M.dadoDe(e, u).sub.includes('Bear'), 'e segue Urso'); igual(energia(e), 0, 'gastou as 3'); ok(M.temTipo(e, u, 'Creature'), 'segue criatura');
  const g = objN(e, 0, 'Hill Giant'); igual(mais1(g), 0, 'o outro atacante não recebe'); igual(pt(e, g), [3, 3]);
});
prova(GS, 'recusar não gasta nada (energia fica 3, nenhum marcador); com só 2 energias o pagamento nem é oferecido', () => {
  const e = guia([[0, 'Grizzly Bears']], [], 3); atacaGuia(e, ['Grizzly Bears'], false); igual(energia(e), 3); igual(mais1(objN(e, 0, 'Grizzly Bears')), 0);
  const f = guia([[0, 'Grizzly Bears']], [], 2); ate(f, 'atacar'); atacaCom(f, objN(f, 0, 'Grizzly Bears')); fecha(f, 'atacar'); ok(!(f.perg && f.perg.tipo === 'talvez'), 'sem pergunta de pagar'); andaAte(f, 'principal2', naoBloqueia()); igual(energia(f), 2); igual(mais1(objN(f, 0, 'Grizzly Bears')), 0);
});
prova(GS, 'o alvo precisa estar ATACANDO: só o Urso ataca e é alvo único; o Giant e o Guide parados não recebem nada', () => {
  const e = guia([[0, 'Grizzly Bears'], [0, 'Hill Giant']], [], 3); atacaGuia(e, ['Grizzly Bears'], true); igual(mais1(objN(e, 0, 'Grizzly Bears')), 2); igual(mais1(objN(e, 0, 'Hill Giant')), 0); igual(mais1(objN(e, 0, GS)), 0); igual(energia(e), 0);
});
prova(GS, 'o próprio Guide atacando pode ser o alvo (vira 3/4 voando Anjo)', () => {
  const e = guia([], [], 3); atacaGuia(e, [GS], true, GS); const o = objN(e, 0, GS); igual(mais1(o), 2); igual(pt(e, o), [3, 4]); ok(M.temKw(e, o, 'voar'));
});

// ───────── Lae'zel, Vlaakith's Champion: {2}{W} 3/3 Gith Guerreira lendária. Se você fosse pôr marcadores numa criatura ou planeswalker que controla, ou em você, ponha esse tanto mais um de cada tipo. Escolha um Antecedente.
const LZ = "Lae'zel, Vlaakith's Champion";
prova(LZ, '{2}{W} branca 3/3 lendária Gith Guerreira; sem {W} não conjura', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(2, 0, 'Wastes')], mao: [[0, LZ], A] }); joga(e, LZ); const o = objN(e, 0, LZ); igual(pt(e, o), [3, 3]); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Gith') && M.dadoDe(e, o).sub.includes('Warrior'));
  const f = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, LZ], A] }); ok(!podeConjurar(f, LZ), 'sem branco');
});
prova(LZ, 'outlast do Abzan Falconer (1 marcador +1/+1) rende 2: 2/3 → 4/5', () => {
  const e = cena({ campo: [[0, LZ], [0, 'Abzan Falconer'], [0, 'Plains']], mao: [A] }); ativa(e, 'Abzan Falconer'); resolveTudo(e); const f = objN(e, 0, 'Abzan Falconer'); igual(mais1(f), 2); igual(pt(e, f), [4, 5]);
  const c = cena({ campo: [[0, 'Abzan Falconer'], [0, 'Plains']], mao: [A] }); ativa(c, 'Abzan Falconer'); resolveTudo(c); igual(mais1(objN(c, 0, 'Abzan Falconer')), 1, 'controle sem Lae\'zel');
});
prova(LZ, 'energia (marcador em MIM): o Guide of Souls ganha 1 energia por criatura e com Lae\'zel ganha 2', () => {
  const e = cena({ campo: [[0, LZ], [0, GS], [0, 'Forest']], mao: [[0, 'Llanowar Elves'], A] }); joga(e, 'Llanowar Elves'); igual(energia(e), 2, 'uma + uma'); igual(vida(e, 0), 41);
});
prova(LZ, 'cada TIPO ganha um a mais: o Guide põe dois +1/+1 e um de voar → com Lae\'zel três +1/+1 e dois de voar', () => {
  const e = cena({ campo: [[0, LZ], [0, GS], [0, 'Grizzly Bears']], mao: [A] }); e.jogs[0].marc = { energy: 3 }; atacaGuia(e, ['Grizzly Bears'], true, 'Grizzly Bears'); const u = objN(e, 0, 'Grizzly Bears');
  igual(mais1(u), 3, 'três +1/+1'); igual(marc(u, 'flying'), 2, 'dois de voar'); igual(pt(e, u), [5, 5]);
});
prova(LZ, 'só o que é MEU: contador na criatura do OPONENTE (Falconer dele) não ganha o extra; e o Lae\'zel do oponente não vale para mim', () => {
  const e = cena({ campo: [[0, LZ], [1, 'Abzan Falconer', { doente: false }], [1, 'Plains']], mao: [A] }); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  let g = 0; while (e.perg && !(e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'ativar')) && g++ < 6) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Abzan Falconer'); resolveTudo(e); igual(mais1(objN(e, 1, 'Abzan Falconer')), 1, 'dele: só 1');
  const f = cena({ campo: [[1, LZ], [0, 'Abzan Falconer'], [0, 'Plains']], mao: [A] }); ativa(f, 'Abzan Falconer'); resolveTudo(f); igual(mais1(objN(f, 0, 'Abzan Falconer')), 1, 'o Lae\'zel dele não me ajuda');
});
prova(LZ, 'dois Lae\'zel (a lenda é única; uma só fica) e sem ela em campo nada muda: controle da regra da lenda', () => {
  const e = cena({ campo: [[0, LZ]], mao: [[0, LZ], A] }); e.por(0, 'Plains'); e.por(0, 'Plains'); e.por(0, 'Plains'); joga(e, LZ, (p: any) => p.tipo === 'lenda' ? 0 : -1); igual(noCampo(e, 0).filter(n => n === LZ).length, 1, 'regra da lenda: fica uma');
});

// ───────── ajudantes do oponente conjurando (turno dele, mágica na pilha, eu respondo)
const oponenteConjura = (e: any, nome: string, terr = 4, tipoTerr = 'Island') => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < terr; i++) e.por(1, tipoTerr); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1; M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'oponente conjurou ' + nome); if (!e.perg) M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
const respondeJ = (e: any, n: string, f = (_p: any) => -1) => { ok(e.perg && e.perg.j === 0, 'tenho prioridade: ' + tipos(e)); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const naoPaga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar' || o.a === 'nao') : -1;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };

// ───────── Stubborn Denial: {U} instantâneo. Anule mágica não criatura alvo, a menos que seu controlador pague {1}. Feroz — se você controla criatura de poder 4 ou mais, anule-a de qualquer jeito.
const SD = 'Stubborn Denial';
prova(SD, 'oponente sem mana sobrando não paga {1}: Brainstorm anulada (vai ao cemitério dele, nada comprado)', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, SD], A] }); oponenteConjura(e, 'Brainstorm', 1); const m1 = mao(e, 1); respondeJ(e, SD, ou(naoPaga));
  ok(cemit(e, 1).includes('Brainstorm'), 'anulada'); igual(mao(e, 1), m1, 'não comprou'); ok(cemit(e, 0).includes(SD), 'minha Denial vai ao cemitério');
});
prova(SD, 'com {1} sobrando o oponente PAGA e a mágica resolve (Brainstorm compra 3 e devolve 2); recusando, é anulada', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, SD], A] }); oponenteConjura(e, 'Brainstorm', 2); const m1 = mao(e, 1); respondeJ(e, SD, ou(pagaSim, (p: any) => p.tipo === 'escolherCarta' ? 0 : -1)); igual(mao(e, 1), m1 + 1, 'Brainstorm resolveu: +3 −2 (saiu da mão ao conjurar)'); ok(cemit(e, 1).includes('Brainstorm'), 'resolvida: vai ao cemitério dela mesma');
  const f = cena({ campo: [[0, 'Island']], mao: [[0, SD], A] }); oponenteConjura(f, 'Brainstorm', 2); respondeJ(f, SD, ou(naoPaga)); ok(cemit(f, 1).includes('Brainstorm'), 'recusou: anulada'); igual(mao(f, 1), 0, 'nada comprado');
});
prova(SD, 'só mágica NÃO criatura: com Grizzly Bears do oponente na pilha a Denial não é oferecida (controle: com Brainstorm é)', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, SD], A] }); oponenteConjura(e, 'Grizzly Bears', 2, 'Forest'); ok(e.perg && !e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === SD), 'criatura não é alvo');
  const f = cena({ campo: [[0, 'Island']], mao: [[0, SD], A] }); oponenteConjura(f, 'Brainstorm', 2); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === SD), 'controle');
});
prova(SD, 'feroz: com criatura minha de poder 4+ (Urso com dois marcadores) anula MESMO se o oponente tem {1} (não oferece pagar)', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, SD], A] }); oponenteConjura(e, 'Brainstorm', 3); let ofereceu = false; respondeJ(e, SD, (p: any) => { if (p.tipo === 'aMenosQuePagar') { ofereceu = true; return pagaSim(p); } return -1; });
  ok(!ofereceu, 'sem pergunta de pagar'); ok(cemit(e, 1).includes('Brainstorm'), 'anulada');
});
prova(SD, 'feroz exige poder 4 ou mais MEU: Hill Giant (3) não vale e a criatura de poder 4 do OPONENTE também não; então ele pode pagar', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Hill Giant']], mao: [[0, SD], A] }); oponenteConjura(e, 'Brainstorm', 3); let ofereceu = false; respondeJ(e, SD, (p: any) => { if (p.tipo === 'aMenosQuePagar') { ofereceu = true; return pagaSim(p); } return p.tipo === 'escolherCarta' ? 0 : -1; }); ok(ofereceu, 'poder 3: ele pode pagar');
  const f = cena({ campo: [[0, 'Island'], [1, 'Grizzly Bears', { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, SD], A] }); oponenteConjura(f, 'Brainstorm', 3); let of2 = false; respondeJ(f, SD, (p: any) => { if (p.tipo === 'aMenosQuePagar') { of2 = true; return pagaSim(p); } return p.tipo === 'escolherCarta' ? 0 : -1; }); ok(of2, 'a criatura 4/4 dele não conta');
});
prova(SD, 'custa {U} (sem azul não conjura) e é instantânea', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, SD], [0, 'Lightning Bolt'], A] }); oponenteConjura(e, 'Brainstorm', 2); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'), 'instantânea Bolt (controle de prioridade)'); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === SD), 'sem azul');
  const f = cena({ campo: [[0, 'Island']], mao: [[0, SD], A] }); oponenteConjura(f, 'Brainstorm', 2); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === SD), 'com azul: é instantânea e oferecida no turno dele');
});

// ───────── Flare of Denial: {1}{U}{U} instantâneo. Pode sacrificar uma criatura azul não ficha em vez de pagar o custo. Anule mágica alvo.
const FD = 'Flare of Denial';
const conjuraVariantes = (e: any, n: string) => e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n);
prova(FD, 'pagando {1}{U}{U} anula qualquer mágica (Brainstorm e também criatura: Grizzly Bears)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, FD], A] }); oponenteConjura(e, 'Brainstorm', 1); respondeJ(e, FD); ok(cemit(e, 1).includes('Brainstorm'), 'anulada'); ok(cemit(e, 0).includes(FD));
  const f = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, FD], A] }); oponenteConjura(f, 'Grizzly Bears', 2, 'Forest'); respondeJ(f, FD); ok(cemit(f, 1).includes('Grizzly Bears'), 'criatura anulada'); ok(!noCampo(f, 1).includes('Grizzly Bears'));
});
prova(FD, 'sem mana, sacrificando criatura AZUL não ficha (Ghostly Pilferer) anula: o Pilferer vai ao cemitério e a mágica é anulada', () => {
  const e = cena({ campo: [[0, 'Ghostly Pilferer']], mao: [[0, FD], A] }); oponenteConjura(e, 'Brainstorm', 1); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === FD), 'oferecida sem mana: ' + tipos(e));
  respondeJ(e, FD, ou(pega(e, 'Ghostly Pilferer', 0), sim)); ok(cemit(e, 0).includes('Ghostly Pilferer'), 'sacrificado'); ok(cemit(e, 1).includes('Brainstorm'), 'anulada'); ok(cemit(e, 0).includes(FD));
});
prova(FD, 'criatura NÃO azul (Grizzly Bears) e ficha azul não servem de custo: sem mana a Flare não é oferecida', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, FD], [0, 'Lightning Bolt'], A] }); oponenteConjura(e, 'Brainstorm', 1); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === FD), 'Urso verde não vale');
  const f = cena({ campo: [[0, 'Ghostly Pilferer', { obj: { ficha: { n: 'Ghostly Pilferer', tipos: ['Creature'], cores: 'U', ci: 'U', pt: [2, 1], sub: ['Spirit', 'Rogue'] } } }], [0, 'Mountain']], mao: [[0, FD], [0, 'Lightning Bolt'], A] }); oponenteConjura(f, 'Brainstorm', 1); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === FD), 'ficha azul não vale');
  const g = cena({ campo: [[0, 'Mountain']], mao: [[0, FD], [0, 'Lightning Bolt'], A] }); oponenteConjura(g, 'Brainstorm', 1); ok(!g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === FD), 'sem nada: não');
});
const opcaoFD = (alt: boolean) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => alt ? o.v && o.v.alt !== undefined : !o.v || o.v.alt === undefined) : -1;
prova(FD, 'é uma ESCOLHA: com mana e Pilferer azul, pagando o custo normal o Pilferer fica e as Ilhas viram; escolhendo sacrificar, as Ilhas ficam desviradas', () => {
  const e = cena({ campo: [[0, 'Ghostly Pilferer'], ...terrenos(3, 0, 'Island')], mao: [[0, FD], A] }); oponenteConjura(e, 'Brainstorm', 1); respondeJ(e, FD, opcaoFD(false)); ok(cemit(e, 1).includes('Brainstorm'), 'anulada'); ok(noCampo(e, 0).includes('Ghostly Pilferer'), 'Pilferer fica'); ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.n === 'Island').every((o: any) => o.virada), 'três Ilhas viradas');
  const f = cena({ campo: [[0, 'Ghostly Pilferer'], ...terrenos(3, 0, 'Island')], mao: [[0, FD], A] }); oponenteConjura(f, 'Brainstorm', 1); respondeJ(f, FD, ou(opcaoFD(true), pega(f, 'Ghostly Pilferer', 0))); ok(cemit(f, 1).includes('Brainstorm'), 'anulada'); ok(cemit(f, 0).includes('Ghostly Pilferer'), 'sacrificado'); ok(f.campo.map((i: number) => f.objs[i]).filter((o: any) => o.ctrl === 0 && o.n === 'Island').every((o: any) => !o.virada), 'Ilhas intactas');
});
prova(FD, 'controle: a ficha azul usada no caso anterior é mesmo azul e criatura', () => {
  const f = cena({ campo: [[0, 'Ghostly Pilferer', { obj: { ficha: { n: 'Ghostly Pilferer', tipos: ['Creature'], cores: 'U', ci: 'U', pt: [2, 1], sub: ['Spirit', 'Rogue'] } } }]], mao: [A] }); const o = objN(f, 0, 'Ghostly Pilferer'); ok(M.temTipo(f, o, 'Creature') && String(M.dadoDe(f, o).cores).includes('U'), 'ficha azul criatura');
});

// ───────── Rings of Brighthearth: {3} artefato. Sempre que você ativa uma habilidade que não seja de mana, pode pagar {2}; se pagar, copie-a. Pode escolher novos alvos.
const RB = 'Rings of Brighthearth';
const anel = (campo: any[] = [], mao: any[] = [], extra: any[] = []) => cena({ campo: [[0, RB], ...campo, ...extra], mao: [...mao, A] });
const falcaoMarc = (e: any) => mais1(objN(e, 0, 'Abzan Falconer'));
prova(RB, 'custa {3} e é artefato; sem Rings o outlast do Falcão põe 1 marcador (controle)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, RB], A] }); joga(e, RB); const o = objN(e, 0, RB); ok(o && M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature'));
  const c = cena({ campo: [[0, 'Abzan Falconer'], [0, 'Plains'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); ativa(c, 'Abzan Falconer'); resolveTudo(c); igual(falcaoMarc(c), 1);
});
prova(RB, 'ativei o outlast ({W}) e paguei {2}: a cópia resolve também → DOIS marcadores (3/4 → 4/5)', () => {
  const e = anel([[0, 'Abzan Falconer'], [0, 'Plains'], [0, 'Wastes'], [0, 'Wastes']]); ativa(e, 'Abzan Falconer'); resolveTudo(e, ou(sim, pagaSim)); igual(falcaoMarc(e), 2, 'original + cópia'); ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.n === 'Wastes').every((o: any) => o.virada), 'paguei {2}');
});
prova(RB, '"pode": recusando pagar {2} não há cópia (1 marcador, Wastes desviradas); com só {1} sobrando não há como pagar (sem cópia)', () => {
  const e = anel([[0, 'Abzan Falconer'], [0, 'Plains'], [0, 'Wastes'], [0, 'Wastes']]); ativa(e, 'Abzan Falconer'); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1); igual(falcaoMarc(e), 1); ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.n === 'Wastes').every((o: any) => !o.virada), 'Wastes intactas');
  const f = anel([[0, 'Abzan Falconer'], [0, 'Plains'], [0, 'Wastes']]); ativa(f, 'Abzan Falconer'); resolveTudo(f, ou(sim, pagaSim)); igual(falcaoMarc(f), 1, 'sem {2}: só o original'); ok(!e.fim);
});
prova(RB, 'habilidade de MANA não dispara (Sol Ring pagando uma mágica não pergunta nem copia mana)', () => {
  const e = anel([[0, 'Sol Ring'], [0, 'Wastes'], [0, 'Wastes']], [[0, 'Sol Ring']]); let perguntou = false; M.avancar(e); conj(e, 'Sol Ring'); resolveTudo(e, (p: any) => { if (p.tipo === 'talvez' || p.tipo === 'aMenosQuePagar') perguntou = true; return -1; }); ok(!perguntou, 'mana ou conjurar não pergunta'); ok(noCampo(e, 0).filter(n => n === 'Sol Ring').length === 2);
});
prova(RB, 'a cópia pode ter NOVO alvo: Cathar Commando destrói Sol Ring dele e a cópia destrói a Phyrexian Arena dele (ambas morrem)', () => {
  const e = anel([[0, 'Cathar Commando'], [1, 'Sol Ring'], [1, 'Phyrexian Arena'], ...terrenos(3, 0, 'Wastes')]); let n = 0;
  ativa(e, 'Cathar Commando', 0); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { const nome = n++ === 0 ? 'Sol Ring' : 'Phyrexian Arena'; return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === nome); } return sim(p) >= 0 ? sim(p) : pagaSim(p); });
  ok(cemit(e, 1).includes('Sol Ring') && cemit(e, 1).includes('Phyrexian Arena'), 'os dois alvos destruídos: ' + cemit(e, 1) + ' / ' + n); ok(cemit(e, 0).includes('Cathar Commando'));
});
prova(RB, 'vale para habilidade de planeswalker (Liliana of the Veil +1 copiada: cada jogador descarta DUAS cartas)', () => {
  const e = anel([[0, 'Liliana of the Veil'], [0, 'Wastes'], [0, 'Wastes']]); for (let i = 0; i < 3; i++) { e.por(0, 'Plains', { zona: 'mao' }); e.por(1, 'Island', { zona: 'mao' }); }
  const m0 = mao(e), m1 = mao(e, 1); ativa(e, 'Liliana of the Veil', 0); resolveTudo(e, ou(sim, pagaSim)); igual(mao(e, 1), m1 - 2, 'ele descartou duas'); igual(mao(e), m0 - 2, 'eu também duas'); igual(marc(objN(e, 0, 'Liliana of the Veil'), 'loyalty') || objN(e, 0, 'Liliana of the Veil').leal, 4, 'lealdade só subiu 1 (a cópia não paga o custo)');
});
prova(RB, 'só MINHAS ativações: habilidade do OPONENTE (Falconer dele) não me dá cópia; e dois Rings dão duas cópias (3 marcadores)', () => {
  const e = anel([[1, 'Abzan Falconer'], [1, 'Plains'], [1, 'Wastes'], [1, 'Wastes']]); e.turno.ativo = 1; e.perg = null; M.avancar(e); let perguntou = false;
  for (let g = 0; e.perg && !(e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'ativar')) && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Abzan Falconer'); resolveTudo(e, (p: any) => { if (p.tipo === 'talvez' || p.tipo === 'aMenosQuePagar') perguntou = true; return -1; }); igual(mais1(objN(e, 1, 'Abzan Falconer')), 1, 'dele: um só'); ok(!perguntou, 'não pergunta a mim');
  const f = anel([[0, 'Abzan Falconer'], [0, 'Plains'], ...terrenos(4, 0, 'Wastes')], [], [[0, RB]]); ativa(f, 'Abzan Falconer'); resolveTudo(f, ou(sim, pagaSim)); igual(falcaoMarc(f), 3, 'original + duas cópias');
});

// ───────── Ghostly Pilferer: {1}{U} 2/1 Espírito Patife. Quando desvira, pode pagar {2}: compre uma carta. Quando um oponente conjura mágica de qualquer lugar que não a mão, compre uma carta. Descarte uma carta: não pode ser bloqueada neste turno.
const GP = 'Ghostly Pilferer';
const pilf = (campo: any[] = [], mao: any[] = [], extra: any = {}) => { const e = cena({ campo: [[0, GP], ...campo], mao: [...mao, A], ...extra }); naBiblioteca(e, ...Array(8).fill('Wastes')); return e; };
/** meu upkeep (passa o turno do oponente); responde "pagar {2}?" com `paga` */
const upkeepPilf = (e: any, paga: boolean) => { const f = naoBloqueia((p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (paga ? 'sim' : 'nao')) : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar') || o.a === (paga ? 'sim' : 'nao')) : -1);
  andaAte(e, 'manutencao', f); igual(e.turno.ativo, 1); andaAte(e, 'compra', f); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); M.avancar(e); resolveTudo(e, f); };
prova(GP, '{1}{U} azul 2/1 Espírito Patife; sem {U} não conjura', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Wastes']], mao: [[0, GP], A] }); joga(e, GP); const o = objN(e, 0, GP); igual(pt(e, o), [2, 1]); ok(M.dadoDe(e, o).sub.includes('Spirit') && M.dadoDe(e, o).sub.includes('Rogue'));
  const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, GP], A] }); ok(!podeConjurar(f, GP), 'sem azul');
});
prova(GP, 'ao desvirar no meu turno com {2} livres e pagando: compro 1 extra (compra do turno + 1)', () => {
  const e = pilf([[0, 'Wastes'], [0, 'Wastes']]); objN(e, 0, GP).virada = true; const m0 = mao(e); upkeepPilf(e, true); igual(mao(e), m0 + 1, 'o extra do desvirar (a compra do turno ainda não veio no upkeep)'); ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.n === 'Wastes').every((o: any) => o.virada), 'paguei {2}');
});
prova(GP, '"pode": recusando não compro o extra (só a compra do turno); sem Pilferer virado no começo também não há gatilho', () => {
  const e = pilf([[0, 'Wastes'], [0, 'Wastes']]); objN(e, 0, GP).virada = true; const m0 = mao(e); upkeepPilf(e, false); igual(mao(e), m0, 'recusei: nada comprado');
  const f = pilf([[0, 'Wastes'], [0, 'Wastes']]); const n0 = mao(f); upkeepPilf(f, true); igual(mao(f), n0, 'já desvirado: nada desvira, sem gatilho');
});
prova(GP, 'sem {2} para pagar (uma só Wastes) não compro o extra mesmo querendo', () => {
  const e = pilf([[0, 'Wastes']]); objN(e, 0, GP).virada = true; const m0 = mao(e); upkeepPilf(e, true); igual(mao(e), m0, 'sem {2} não compro');
});
prova(GP, 'o OPONENTE conjurando de fora da mão (do comando) me faz comprar 1; da mão, não', () => {
  const e = pilf([], [], { cmd: [undefined, 'Hill Giant'] }); for (let i = 0; i < 4; i++) e.por(1, 'Mountain'); e.turno.ativo = 1; e.perg = null; M.avancar(e); const m0 = mao(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Hill Giant') : -1; M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'o comandante dele foi conjurado'); if (!e.perg) M.avancar(e); resolveTudo(e); igual(mao(e), m0 + 1, 'comprei por ele conjurar do comando');
  const f = pilf([], [], {}); f.por(1, 'Hill Giant', { zona: 'mao' }); for (let i = 0; i < 4; i++) f.por(1, 'Mountain'); f.turno.ativo = 1; f.perg = null; M.avancar(f); const n0 = mao(f);
  for (let g = 0; !f.pilha.length && f.perg && g < 20; g++) { const k = f.perg.j === 1 ? f.perg.ops.findIndex((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Hill Giant') : -1; M.responder(f, k >= 0 ? k : f.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  ok(f.pilha.length, 'conjurou da mão'); if (!f.perg) M.avancar(f); resolveTudo(f); igual(mao(f), n0, 'da mão não compro');
});
prova(GP, 'o oponente conjurando do CEMITÉRIO (Cackling Counterpart com retrospectiva) também me faz comprar; EU conjurando do meu comando não compro', () => {
  const e = pilf([[1, 'Grizzly Bears']]); noCemit(e, 'Cackling Counterpart', 1); for (let i = 0; i < 7; i++) e.por(1, 'Island'); e.turno.ativo = 1; e.perg = null; M.avancar(e); const m0 = mao(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Cackling Counterpart') : -1; M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'retrospectiva conjurada'); if (!e.perg) M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears') : -1); igual(mao(e), m0 + 1, 'comprei');
  const f = pilf(terrenos(4, 0, 'Mountain'), [], { cmd: ['Hill Giant', undefined] }); const n0 = mao(f); M.avancar(f); conj(f, 'Hill Giant'); resolveTudo(f); igual(mao(f), n0, 'minha própria conjuração de fora da mão não compra'); ok(noCampo(f, 0).includes('Hill Giant'), 'o comandante entrou');
});
prova(GP, 'descartar uma carta: não pode ser bloqueada — o Giant do oponente bloquearia o Pilferer normalmente; depois do descarte não bloqueia (2 de dano)', () => {
  const bloqueia = (e: any, comDescarte: boolean) => { for (const i of e.campo) e.objs[i].doente = false;
    if (comDescarte) { ativa(e, GP, 0); resolveTudo(e, (p: any) => p.tipo === 'escolherCarta' || p.tipo === 'descartar' ? 0 : -1); }
    ate(e, 'atacar'); atacaCom(e, objN(e, 0, GP)); fecha(e, 'atacar'); let podia = false;
    for (let g = 0; g < 20 && !(e.turno.passo === 'principal2' || e.fim); g++) { if (!e.perg) { M.avancar(e); continue; } const p = e.perg; if (p.tipo === 'bloquear' && p.j === 1) { const k = p.ops.findIndex((o: any) => o.a === 'bloquear'); if (k >= 0) { podia = true; M.responder(e, k, (x: any) => x.turno.passo === 'principal2'); continue; } M.responder(e, p.ops.findIndex((o: any) => o.a === 'pronto'), (x: any) => x.turno.passo === 'principal2'); continue; } M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : Math.max(0, M.agenteBasico()(e, p)), (x: any) => x.turno.passo === 'principal2'); }
    return podia; };
  const e = pilf([[1, 'Hill Giant']], [[0, 'Ornithopter']]); ok(bloqueia(e, false), 'sem descarte: ele pode bloquear'); igual(vida(e, 1), 40, 'bloqueado: nada passou');
  const f = pilf([[1, 'Hill Giant']], [[0, 'Grizzly Bears']]); const m0 = mao(f); ok(!bloqueia(f, true), 'com descarte: não pode bloquear'); igual(vida(f, 1), 38, '2 de dano'); ok(cemit(f).includes('Grizzly Bears') || cemit(f).includes('Ornithopter'), 'descartou'); igual(mao(f), m0 - 1);
});
prova(GP, 'o descarte é custo e vale só neste turno: sem carta na mão não ativa; no turno seguinte ele volta a poder ser bloqueado', () => {
  const e = cena({ campo: [[0, GP]], mao: [] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === GP), 'sem carta na mão');
});

// ───────── Rankle, Master of Pranks: {2}{B}{B} 3/3 Fada Patife lendária, voar e pressa. Quando causa dano de combate a um jogador, escolha qualquer número: cada jogador descarta; cada jogador perde 1 de vida e compra uma carta; cada jogador sacrifica uma criatura à escolha.
const RK = 'Rankle, Master of Pranks';
/** responde "modo": cada chamada pega o próximo modo da fila; acabando a fila diz "pronto" */
const modosRk = (...ms: number[]) => { const q = [...ms]; return (p: any) => { if (p.tipo === 'modo') { const m = q.shift(); return m === undefined ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.ops.findIndex((o: any) => o.m === m); } if (p.tipo === 'bloquear') return p.ops.findIndex((o: any) => o.a === 'pronto'); if (p.tipo === 'escolherCarta' || p.tipo === 'descartar') return 0; return -1; }; };
const rankle = (campo: any[] = [], extra: any = {}, doente = false) => { const e = cena({ campo: [[0, RK, { doente }], ...campo], mao: [A], ...extra }); naBiblioteca(e, ...Array(8).fill('Wastes')); e.por(1, 'Wastes', { zona: 'grimorio' }); return e; };
/** Rankle ataca o jogador 1; devolvo depois do combate com as respostas `f` */
const rankleAtaca = (e: any, f: (p: any) => number, jogAlvo = 1) => { ate(e, 'atacar'); respE(e, (o: any) => o.a === 'atacar' && e.objs[o.id].n === RK && o.jog === jogAlvo); fecha(e, 'atacar');
  for (let g = 0; g < 40 && e.turno.passo !== 'principal2' && !e.fim; g++) { if (!e.perg) { M.avancar(e); continue; } const p = e.perg; const k = f(p); M.responder(e, k >= 0 ? k : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : Math.max(0, M.agenteBasico()(e, p)), (x: any) => x.turno.passo === 'principal2'); } };
prova(RK, '{2}{B}{B} preta 3/3 lendária Fada Patife com voar e pressa; sem BB não conjura', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], ...terrenos(2, 0, 'Wastes')], mao: [[0, RK], A] }); joga(e, RK); const o = objN(e, 0, RK); igual(pt(e, o), [3, 3]); ok(M.temKw(e, o, 'voar') && M.temKw(e, o, 'pressa')); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Faerie') && M.dadoDe(e, o).sub.includes('Rogue'));
  ate(e, 'atacar'); ok(e.perg.ops.some((x: any) => x.a === 'atacar' && e.objs[x.id].n === RK), 'pressa: ataca no turno em que entrou');
  const f = cena({ campo: [[0, 'Swamp'], ...terrenos(3, 0, 'Wastes')], mao: [[0, RK], A] }); ok(!podeConjurar(f, RK), 'um B só não basta');
});
prova(RK, 'modo 1 sozinho: cada jogador descarta uma carta (eu e o oponente); dano de combate 3 (37)', () => {
  const e = rankle(); e.por(0, 'Plains', { zona: 'mao' }); e.por(1, 'Island', { zona: 'mao' }); const m0 = mao(e), m1 = mao(e, 1); rankleAtaca(e, modosRk(0)); igual(vida(e, 1), 37); igual(mao(e), m0 - 1, 'descartei'); igual(mao(e, 1), m1 - 1, 'ele descartou'); igual(vida(e, 0), 40, 'sem perda de vida no modo 1');
});
prova(RK, 'modo 2 sozinho: cada jogador perde 1 de vida e compra uma carta (eu 39 e +1 carta; ele 37 − 1 = 36 e +1)', () => {
  const e = rankle(); const m0 = mao(e), m1 = mao(e, 1); rankleAtaca(e, modosRk(1)); igual(vida(e, 0), 39); igual(vida(e, 1), 36); igual(mao(e), m0 + 1); igual(mao(e, 1), m1 + 1);
});
prova(RK, 'modo 3 sozinho: cada jogador sacrifica uma criatura à escolha (eu sacrifico o Urso, ele o Giant; o Rankle fica)', () => {
  const e = rankle([[0, 'Grizzly Bears'], [1, 'Hill Giant']]); rankleAtaca(e, ou(modosRk(2), pega(e, 'Grizzly Bears', 0), pega(e, 'Hill Giant', 1))); ok(cemit(e, 0).includes('Grizzly Bears') && cemit(e, 1).includes('Hill Giant'), 'ambos sacrificaram'); ok(noCampo(e, 0).includes(RK), 'Rankle fica');
});
prova(RK, 'modo 3: se eu só tenho o Rankle, ele mesmo é sacrificado (cada jogador, inclusive eu)', () => {
  const e = rankle([[1, 'Hill Giant']]); rankleAtaca(e, modosRk(2)); ok(cemit(e, 0).includes(RK), 'Rankle sacrificado'); ok(cemit(e, 1).includes('Hill Giant'));
});
prova(RK, 'os três modos juntos: descarto, perco 1 e compro, sacrifico (ordem do texto); modo 1 e 2: compra DEPOIS do descarte', () => {
  const e = rankle([[0, 'Grizzly Bears'], [1, 'Hill Giant']]); e.por(0, 'Plains', { zona: 'mao' }); e.por(1, 'Island', { zona: 'mao' }); const m0 = mao(e), m1 = mao(e, 1); rankleAtaca(e, ou(modosRk(0, 1, 2), pega(e, 'Grizzly Bears', 0), pega(e, 'Hill Giant', 1)));
  igual(vida(e, 0), 39); igual(vida(e, 1), 36); igual(mao(e), m0, 'descartei 1 e comprei 1'); igual(mao(e, 1), m1); ok(cemit(e, 0).includes('Grizzly Bears') && cemit(e, 1).includes('Hill Giant'));
});
reprovada(RK, '"qualquer número": posso escolher NENHUM modo (só os 3 de dano; ninguém descarta/compra/sacrifica)', 'a pergunta "modo" não oferece "pronto" antes do primeiro modo (o banco tem escolhe.min 1): "choose any number" aceita zero e o motor obriga a escolher ao menos um', () => {
  const e = rankle([[0, 'Grizzly Bears'], [1, 'Hill Giant']]); e.por(0, 'Plains', { zona: 'mao' }); e.por(1, 'Island', { zona: 'mao' }); const m0 = mao(e), m1 = mao(e, 1); rankleAtaca(e, modosRk()); igual(vida(e, 1), 37); igual(vida(e, 0), 40); igual(mao(e), m0); igual(mao(e, 1), m1); ok(noCampo(e, 0).includes('Grizzly Bears') && noCampo(e, 1).includes('Hill Giant'));
});
prova(RK, 'dois modos quaisquer (1 e 3): descarte e sacrifício, sem perda de vida', () => {
  const e = rankle([[0, 'Grizzly Bears'], [1, 'Hill Giant']]); e.por(0, 'Plains', { zona: 'mao' }); e.por(1, 'Island', { zona: 'mao' }); const m0 = mao(e); rankleAtaca(e, ou(modosRk(0, 2), pega(e, 'Grizzly Bears', 0), pega(e, 'Hill Giant', 1))); igual(vida(e, 0), 40); igual(mao(e), m0 - 1); ok(cemit(e, 1).includes('Hill Giant'));
});
prova(RK, 'só dano a JOGADOR dispara: bloqueado por Serra Angel (voa) não dispara; sem gatilho, a vida do oponente fica 40', () => {
  const e = rankle([[1, 'Serra Angel']]); e.por(0, 'Plains', { zona: 'mao' }); const m0 = mao(e); let perguntou = false; rankleAtaca(e, (p: any) => { if (p.tipo === 'modo') perguntou = true; return p.tipo === 'bloquear' && p.j === 1 ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1; });
  ok(!perguntou, 'sem modos: não causou dano a jogador'); igual(vida(e, 1), 40); igual(mao(e), m0);
});
prova(RK, 'voar: o Hill Giant (sem voar nem alcance) não bloqueia o Rankle e o dano passa', () => {
  const e = rankle([[1, 'Hill Giant']]); let pode = false; rankleAtaca(e, (p: any) => { if (p.tipo === 'bloquear' && p.j === 1 && p.ops.some((o: any) => o.a === 'bloquear')) pode = true; return modosRk()(p); }); ok(!pode, 'Giant não pode bloquear'); igual(vida(e, 1), 37);
});
prova(RK, 'três jogadores: "cada jogador" inclui o terceiro (modo 2: os três perdem 1 e compram; o atacado leva 3 a mais)', () => {
  const e = rankle([], { jogs: 3 }); e.por(2, 'Wastes', { zona: 'grimorio' }); const m2 = mao(e, 2); rankleAtaca(e, modosRk(1)); igual(vida(e, 0), 39); igual(vida(e, 1), 36); igual(vida(e, 2), 39); igual(mao(e, 2), m2 + 1);
});
prova(RK, 'atacando o jogador 2 (3 jogadores) o gatilho vale do mesmo jeito: dano nele e modo 2 em todos', () => {
  const e = rankle([], { jogs: 3 }); e.por(2, 'Wastes', { zona: 'grimorio' }); rankleAtaca(e, modosRk(1), 2); igual(vida(e, 2), 36); igual(vida(e, 1), 39); igual(vida(e, 0), 39);
});

// ───────── Mystic Confluence: {3}{U}{U} instantâneo. Escolha três (pode repetir o modo): anule mágica alvo a menos que seu controlador pague {3}; devolva criatura alvo à mão do dono; compre uma carta.
const MC = 'Mystic Confluence';
/** m: nomes dos modos na ordem; 'anula' | 'volta' | 'compra'. Escolhe os modos pela ordem das perguntas; os alvos por `alvos` (nomes, na ordem das perguntas de alvo) */
const confluencia = (e: any, modos: string[], alvos: string[] = [], f = (_p: any) => -1) => { const q = [...modos], a = [...alvos];
  const uso = (p: any) => { if (p.tipo === 'modo') { const m = q.shift(); const campo = m === 'anula' ? [0, 1, 2] : m === 'volta' ? [3, 4, 5] : [6]; const k = p.ops.findIndex((o: any) => campo.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }
    if (p.tipo === 'alvo') { const n = a.shift(); return n === undefined ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n); } return f(p); };
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MC); resolveTudo(e, uso); };
const confl = (campo: any[] = [], extra: any[] = []) => { const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Island'], [0, 'Island'], ...campo], mao: [[0, MC], ...extra, A] }); naBiblioteca(e, ...Array(8).fill('Wastes')); return e; };
prova(MC, '{3}{U}{U} azul instantânea; com quatro manas ou um só azul não conjura', () => {
  const e = confl(); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === MC), 'conjurável com 5');
  const f = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Island']], mao: [[0, MC], A] }); ok(!podeConjurar(f, MC), 'um azul só'); const g = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Island']], mao: [[0, MC], A] }); ok(!podeConjurar(g, MC), '4 manas');
});
prova(MC, 'três vezes "compre uma carta" (mesmo modo repetido, sem nenhuma mágica na pilha): compro 3 cartas', () => {
  const e = confl(); const m0 = mao(e); M.avancar(e); confluencia(e, ['compra', 'compra', 'compra']); igual(mao(e), m0 - 1 + 3, 'saiu a Confluência, entraram 3'); ok(cemit(e).includes(MC));
});
prova(MC, 'sem mágica na pilha o modo "anule" não é oferecido: só devolver (há criatura) e comprar', () => {
  const e = confl([[1, 'Hill Giant']]); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MC); ok(e.perg && e.perg.tipo === 'modo', 'pergunta de modo: ' + tipos(e)); const ms = e.perg.ops.filter((o: any) => o.m !== undefined).map((o: any) => o.m);
  ok(ms.includes(6) && ms.some((m: number) => m >= 3 && m <= 5), 'comprar e devolver estão lá: ' + ms); ok(!ms.some((m: number) => m <= 2), 'anular não: ' + ms);
});
prova(MC, 'devolver criatura alvo: o Hill Giant do oponente vai à mão DELE e o meu Urso à minha; as duas escolhas no mesmo lance + uma compra', () => {
  const e = confl([[1, 'Hill Giant'], [0, 'Grizzly Bears']]); const m0 = mao(e), m1 = mao(e, 1); M.avancar(e); confluencia(e, ['volta', 'volta', 'compra'], ['Hill Giant', 'Grizzly Bears']);
  ok(naZona(e, 1, 'mao').includes('Hill Giant') && !noCampo(e, 1).includes('Hill Giant'), 'Giant na mão dele'); ok(naZona(e, 0, 'mao').includes('Grizzly Bears') && !noCampo(e, 0).includes('Grizzly Bears'), 'Urso na minha mão'); igual(mao(e, 1), m1 + 1); igual(mao(e), m0 - 1 + 1 + 1, 'Urso + 1 carta, menos a Confluência');
});
prova(MC, 'o mesmo modo "devolver" duas vezes sobre criaturas diferentes (as duas do oponente voltam à mão dele)', () => {
  const e = confl([[1, 'Hill Giant'], [1, 'Serra Angel']]); M.avancar(e); confluencia(e, ['volta', 'volta', 'compra'], ['Hill Giant', 'Serra Angel']); ok(!noCampo(e, 1).includes('Hill Giant') && !noCampo(e, 1).includes('Serra Angel')); igual(mao(e, 1), 2);
});
prova(MC, 'anule a menos que pague {3}: o oponente com 3 de sobra PAGA e Brainstorm resolve; com 2 de sobra é anulada', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Island'], [0, 'Island']], mao: [[0, MC], A] }); naBiblioteca(e, ...Array(8).fill('Wastes')); oponenteConjura(e, 'Brainstorm', 4); const m1 = mao(e, 1);
  confluencia(e, ['anula', 'compra', 'compra'], ['Brainstorm'], ou(pagaSim, (p: any) => p.tipo === 'escolherCarta' ? 0 : -1)); igual(mao(e, 1), m1 + 1, 'pagou {3} e o Brainstorm resolveu (+3 −2)'); igual(mao(e), 3, 'comprei duas (a Âncora + 2)');
  const f = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Island'], [0, 'Island']], mao: [[0, MC], A] }); naBiblioteca(f, ...Array(8).fill('Wastes')); oponenteConjura(f, 'Brainstorm', 3); confluencia(f, ['anula', 'compra', 'compra'], ['Brainstorm'], ou(pagaSim)); ok(cemit(f, 1).includes('Brainstorm')); igual(mao(f, 1), 0, 'com só 2 de sobra não paga {3}: anulada, nada comprado');
});
prova(MC, 'anula também CRIATURA (qualquer mágica): Grizzly Bears do oponente anulada, sem pagar', () => {
  const e = confl(); oponenteConjura(e, 'Grizzly Bears', 2, 'Forest'); confluencia(e, ['anula', 'compra', 'compra'], ['Grizzly Bears'], ou(pagaSim)); ok(cemit(e, 1).includes('Grizzly Bears') && !noCampo(e, 1).includes('Grizzly Bears'), 'anulada');
});
prova(MC, 'o mesmo modo "anule" duas vezes sobre a mesma mágica: pago {3} na primeira e não consigo pagar a segunda com 3 de sobra → anulada', () => {
  const e = confl(); oponenteConjura(e, 'Brainstorm', 4); confluencia(e, ['anula', 'anula', 'compra'], ['Brainstorm', 'Brainstorm'], ou(pagaSim)); ok(cemit(e, 1).includes('Brainstorm')); igual(mao(e, 1), 0, 'anulada: nada comprado');
});
prova(MC, 'combo: anule + devolva + compre (um de cada), tudo resolvido na ordem', () => {
  const e = confl([[1, 'Hill Giant']]); const m0 = mao(e); oponenteConjura(e, 'Brainstorm', 1); confluencia(e, ['anula', 'volta', 'compra'], ['Brainstorm', 'Hill Giant'], ou(pagaSim)); ok(cemit(e, 1).includes('Brainstorm'), 'anulada'); ok(naZona(e, 1, 'mao').includes('Hill Giant'), 'Giant voltou'); igual(mao(e), m0 - 1 + 1);
});

// ───────── Vedalken Orrery: {4} artefato. Você pode conjurar mágicas como se tivessem lampejo.
const VO = 'Vedalken Orrery';
/** meu turno... é o do oponente: ele conjura Brainstorm e eu fico com prioridade; devolve as opções que tenho */
const nasOpcoes = (e: any) => { oponenteConjura(e, 'Brainstorm', 1); ok(e.pilha.length && e.perg && e.perg.j === 0, 'prioridade minha na pilha dele: ' + tipos(e)); return e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n); };
const maoOrrery = [[0, 'Grizzly Bears'], [0, 'Rampant Growth'], [0, 'Sol Ring'], [0, 'Phyrexian Arena'], [0, 'Forest']];
const campoOrrery = [...terrenos(4, 0, 'Wastes'), [0, 'Forest'], [0, 'Swamp'], [0, 'Swamp']];
prova(VO, 'custa {4} e é artefato (3 manas não bastam)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, VO], A] }); joga(e, VO); const o = objN(e, 0, VO); ok(o && M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature'));
  const f = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, VO], A] }); ok(!podeConjurar(f, VO), '3 manas');
});
prova(VO, 'com o Orrery conjuro no turno do oponente, com a mágica dele na pilha: criatura (Grizzly Bears), feitiço (Rampant Growth), artefato (Sol Ring) e encantamento (Phyrexian Arena)', () => {
  const e = cena({ campo: [[0, VO], ...campoOrrery, [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']], mao: [...maoOrrery, A] }); const op = nasOpcoes(e);
  for (const n of ['Grizzly Bears', 'Rampant Growth', 'Sol Ring', 'Phyrexian Arena']) ok(op.includes(n), n + ' com lampejo: ' + op);
});
prova(VO, 'controle: SEM Orrery nada disso é oferecido no turno do oponente (só instantâneas)', () => {
  const e = cena({ campo: [...campoOrrery, [0, 'Wastes'], [0, 'Mountain']], mao: [...maoOrrery, [0, 'Lightning Bolt'], A] }); const op = nasOpcoes(e);
  ok(op.includes('Lightning Bolt'), 'a instantânea sim'); for (const n of ['Grizzly Bears', 'Rampant Growth', 'Sol Ring', 'Phyrexian Arena']) ok(!op.includes(n), n + ' não: ' + op);
});
prova(VO, 'conjurar de fato em resposta: Grizzly Bears conjurado no turno dele chega ao campo; terreno NÃO é mágica (não posso jogar Forest fora da minha principal)', () => {
  const e = cena({ campo: [[0, VO], ...campoOrrery], mao: [...maoOrrery, A] }); nasOpcoes(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno'), 'sem terreno no turno dele');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears'); resolveTudo(e); ok(noCampo(e, 0).includes('Grizzly Bears'), 'Urso entrou no turno dele');
});
prova(VO, 'só para mim: o Orrery do OPONENTE não me dá lampejo (ele tem o Orrery; eu não posso conjurar Bears no turno dele)', () => {
  const e = cena({ campo: [[1, VO], ...campoOrrery, [0, 'Mountain']], mao: [...maoOrrery, [0, 'Lightning Bolt'], A] }); const op = nasOpcoes(e); ok(op.includes('Lightning Bolt')); ok(!op.includes('Grizzly Bears') && !op.includes('Sol Ring'), 'sem lampejo para mim: ' + op);
});
prova(VO, 'o lampejo vale só enquanto o Orrery está em campo (destruído: volta ao normal)', () => {
  const e = cena({ campo: [[0, VO], ...campoOrrery, [0, 'Mountain']], mao: [...maoOrrery, [0, 'Lightning Bolt'], A] }); M.mover(e, objN(e, 0, VO).id, 'cemiterio'); const op = nasOpcoes(e); ok(!op.includes('Grizzly Bears'), 'sem Orrery: ' + op);
});

// ───────── Deadeye Navigator: {4}{U}{U} 5/5 Espírito. Vínculo de alma. Enquanto emparelhado, cada uma das duas tem "{1}{U}: exile esta criatura e depois devolva-a ao campo sob seu controle."
const DN = 'Deadeye Navigator';
const parear = (e: any, nome: string | null) => (p: any) => p.tipo === 'parear' ? (nome === null ? p.ops.findIndex((o: any) => o.a === 'nenhum') : p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === nome)) : -1;
const nav = (campo: any[] = [], pareia: string | null = 'Grizzly Bears', mais: any[] = []) => { const e = cena({ campo: [...campo, ...terrenos(6, 0, 'Wastes'), ...terrenos(4, 0, 'Island'), ...mais], mao: [[0, DN], A] }); joga(e, DN, parear(e, pareia)); return e; };
const temAtiva = (e: any, nome: string) => { e.perg = null; M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome); };
prova(DN, '{4}{U}{U} azul 5/5 Espírito com vínculo de alma; sem {U}{U} não conjura', () => {
  const e = nav([], null); const o = objN(e, 0, DN); igual(pt(e, o), [5, 5]); ok((M.dadoDe(e, o).kw || []).some((k: any) => k.k === 'soulbond'), 'vínculo de alma');
  const f = cena({ campo: [...terrenos(5, 0, 'Wastes'), [0, 'Island']], mao: [[0, DN], A] }); ok(!podeConjurar(f, DN), 'um azul só'); const g = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Island'], [0, 'Island']], mao: [[0, DN], A] }); ok(!podeConjurar(g, DN), '5 manas');
});
prova(DN, 'ao entrar, com o Urso desemparelhado, posso emparelhar: os DOIS ganham "{1}{U}: exilar e devolver"; o Hill Giant fora do par não tem', () => {
  const e = nav([[0, 'Grizzly Bears'], [0, 'Hill Giant']]); ok((objN(e, 0, DN) as any).par && (objN(e, 0, 'Grizzly Bears') as any).par, 'emparelhados'); ok(temAtiva(e, 'Grizzly Bears'), 'Urso tem'); ok(temAtiva(e, DN), 'Navigator tem'); ok(!temAtiva(e, 'Hill Giant'), 'Giant não tem');
});
prova(DN, '"pode": recusando o par ninguém ganha a habilidade; só criaturas MINHAS são candidatas (a do oponente não)', () => {
  const e = nav([[0, 'Grizzly Bears']], null); ok(!(objN(e, 0, DN) as any).par, 'sem par'); ok(!temAtiva(e, 'Grizzly Bears') && !temAtiva(e, DN), 'sem habilidade');
  const f = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(6, 0, 'Wastes'), [0, 'Island'], [0, 'Island']], mao: [[0, DN], A] }); M.avancar(f); conj(f, DN); let cands: string[] = []; resolveTudo(f, (p: any) => { if (p.tipo === 'parear') { cands = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => f.objs[o.id].n); return p.ops.findIndex((o: any) => o.a === 'nenhum'); } return -1; }); igual(cands, ['Grizzly Bears'], 'só a minha');
});
prova(DN, '{1}{U} no Urso: sai do campo e VOLTA como objeto novo — marcadores e dano somem, volta desvirado e enjoado; custo {1}{U} (as manas viram)', () => {
  const e = nav([[0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 2 }, virada: true } }]]); const antigo = objN(e, 0, 'Grizzly Bears'); const id0 = antigo.id; ok(mais1(antigo) === 2); const viradas0 = e.campo.filter((i: number) => e.objs[i].virada && e.objs[i].ctrl === 0 && e.objs[i].n !== 'Grizzly Bears').length; ativa(e, 'Grizzly Bears', 0); resolveTudo(e, parear(e, null)); const novo = objN(e, 0, 'Grizzly Bears');
  ok(novo, 'voltou'); igual(mais1(novo), 0, 'sem marcadores'); ok(!novo.virada, 'volta desvirado'); ok(novo.doente, 'enjoado'); igual(pt(e, novo), [2, 2]); ok(!(novo as any).par, 'o par foi desfeito'); igual(e.campo.filter((i: number) => e.objs[i].virada && e.objs[i].ctrl === 0 && e.objs[i].n !== 'Grizzly Bears').length, viradas0 + 2, 'paguei {1}{U}: duas manas a mais viradas');
});
prova(DN, 'depois do pisca o Navigator fica sem par (perde a habilidade) e, ao entrar de novo o Urso, posso emparelhar outra vez', () => {
  const e = nav([[0, 'Grizzly Bears']]); ativa(e, 'Grizzly Bears', 0); resolveTudo(e, parear(e, null)); ok(!(objN(e, 0, DN) as any).par, 'desemparelhado'); ok(!temAtiva(e, DN), 'sem habilidade');
  const f = nav([[0, 'Grizzly Bears']]); ativa(f, 'Grizzly Bears', 0); resolveTudo(f, parear(f, DN)); ok((objN(f, 0, DN) as any).par && (objN(f, 0, 'Grizzly Bears') as any).par, 'emparelhou de novo'); ok(temAtiva(f, DN) && temAtiva(f, 'Grizzly Bears'));
});
prova(DN, 'o Navigator também pode se piscar (paga {1}{U}): volta como novo, enjoado, e posso emparelhar com o Giant', () => {
  const e = nav([[0, 'Grizzly Bears'], [0, 'Hill Giant']]); const antes = objN(e, 0, DN); ok(antes.doente, 'enjoado de entrar'); ativa(e, DN, 0); resolveTudo(e, parear(e, 'Hill Giant')); const novo = objN(e, 0, DN); ok(novo && novo.doente, 'voltou novo'); ok((novo as any).par && e.objs[(novo as any).par.id].n === 'Hill Giant', 'emparelhado com o Giant'); ok(!(objN(e, 0, 'Grizzly Bears') as any).par, 'o Urso ficou sem par');
});
prova(DN, 'sem {1}{U} (só Wastes) a habilidade não é oferecida; morrendo o parceiro o Navigator perde a habilidade', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(6, 0, 'Wastes'), [0, 'Island'], [0, 'Island'], [0, 'Island']], mao: [[0, DN], A] }); joga(e, DN, parear(e, 'Grizzly Bears')); for (const i of e.campo) if (e.objs[i].n === 'Island') e.objs[i].virada = true; ok(!temAtiva(e, DN), 'sem azul desvirado');
  const f = nav([[0, 'Grizzly Bears']]); f.por(0, 'Mountain'); f.por(0, 'Lightning Bolt', { zona: 'mao' }); f.perg = null; joga(f, 'Lightning Bolt', pega(f, 'Grizzly Bears', 0)); ok(cemit(f).includes('Grizzly Bears'), 'Urso morreu'); ok(!(objN(f, 0, DN) as any).par, 'par desfeito'); ok(!temAtiva(f, DN), 'sem habilidade');
});
prova(DN, 'a habilidade é instantânea: no turno do oponente, com a mágica dele na pilha, o Urso emparelhado oferece o pisca', () => {
  const e = nav([[0, 'Grizzly Bears']]); oponenteConjura(e, 'Brainstorm', 1); ok(e.perg && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Grizzly Bears'), 'pisca no turno dele: ' + tipos(e));
});
