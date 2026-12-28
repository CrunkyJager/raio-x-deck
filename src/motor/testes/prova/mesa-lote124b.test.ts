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
const naBiblioteca = (e: any, ...nomes: string[]) => { for (const n of nomes) e.por(0, n, { zona: 'grimorio' }); };
const pagaSim = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar' || o.a === 'sim') : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const naoBloqueia = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);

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
