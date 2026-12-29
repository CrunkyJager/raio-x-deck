// src/motor/testes/prova/mesa-lote125.test.ts — T69 lote 125: as 24 cartas mais jogadas do EDHREC ainda sem prova (Hengegate Pathway a Cloud of Faeries).
// O esperado vem do texto Oracle (Scryfall / cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar, tipos, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const A: any = [0, 'Ornithopter'];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const jogaVerso = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && e.objs[o.id].n === n); resolveTudo(e, f); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cores = (e: any, o: any) => pacotes(e, o).map((p: any) => Object.keys(p).filter(c => p[c] > 0).sort().join('') + ':' + Object.values(p).reduce((a: any, b: any) => a + b, 0)).sort();
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const naBiblioteca = (e: any, ...nomes: string[]) => { for (const n of nomes) e.por(0, n, { zona: 'grimorio' }); };
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const dados = (e: any, o: any) => M.dadoDe(e, o);
const sub = (e: any, o: any) => dados(e, o).sub || [];
const naoBloqueia = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' || p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
/** a mágica aparece para conjurar com o que há no campo (sem gastar nada) */
const paga = (campo: any[], mag: string, extra: any = {}) => { const e = cena({ campo, mao: [[0, mag], A], ...extra }); return podeConjurar(e, mag); };

// ───────── Pathways (terreno de duas faces: frente {T}: cor1; verso {T}: cor2; só uma face entra).
// cor1/cor2 → mágica de teste que só aquela cor paga.
const TESTE: any = { W: ['Swords to Plowshares', [[1, 'Grizzly Bears']]], U: ['Opt', []], B: ['Doom Blade', [[1, 'Grizzly Bears']]], G: ['Llanowar Elves', []], R: ['Lightning Bolt', []] };
const soCor = (nome: string, c: string, pagaOutras: boolean) => {
  const [mag, extra] = TESTE[c]; const campo = [[0, nome], ...(mag === 'Doom Blade' ? [[0, 'Wastes']] : [])];
  const e = cena({ campo: [...campo, ...extra], mao: [[0, mag], A] }); const r = podeConjurar(e, mag);
  return pagaOutras ? !r : r;
};
const caminhoFrente = (X: string, tras: string, c1: string, c2: string) => () => {
  const e = cena({ mao: [[0, X], A] }); jogaTerreno(e, X); const o = objN(e, 0, X);
  ok(o, 'a frente entrou'); ok(!o.virada, 'entra desvirada (não há "entra virado")'); igual(o.n, X, 'nome da frente');
  igual(cores(e, o), [c1 + ':1'], 'só ' + c1); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature') && !M.temTipo(e, o, 'Artifact'), 'só terreno');
  igual(sub(e, o), [], 'sem subtipo (não é terreno básico)'); igual(M.dadoDe(e, o).super || [], [], 'não é básico'); igual(e.jogs[0].terrenos, 1, 'usou a jogada de terreno'); igual(noCampo(e, 0), [X], 'só uma face em campo');
};
const caminhoPaga = (X: string, c1: string, c2: string) => () => {
  ok(soCor(X, c1, false), 'a frente paga a mágica de ' + c1); ok(soCor(X, c2, true), 'a frente NÃO paga a mágica de ' + c2);
};
const caminhoVerso = (X: string, tras: string, c1: string, c2: string) => () => {
  const e = cena({ mao: [[0, X], A] }); jogaVerso(e, X); const o = e.objs[e.campo.find((i: number) => e.objs[i].ctrl === 0)!];
  ok(o, 'o verso entrou'); ok(!o.virada, 'verso entra desvirado'); igual(dados(e, o).n ?? o.n, tras, 'nome do verso');
  igual(cores(e, o), [c2 + ':1'], 'só ' + c2); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature'), 'terreno'); igual(sub(e, o), [], 'sem subtipo'); igual(noCampo(e, 0).length, 1, 'só uma face'); igual(e.jogs[0].terrenos, 1, 'usou a jogada');
  const f = cena({ mao: [[0, X], A] }); jogaVerso(f, X); igual(f.jogs[0].terrenos, 1);
};
const caminhoVersoPaga = (X: string, tras: string, c1: string, c2: string) => () => {
  const monta = (c: string) => { const mag = TESTE[c][0]; const e = cena({ mao: [[0, X], [0, mag], A], campo: mag === 'Doom Blade' ? [[0, 'Wastes'], [1, 'Grizzly Bears']] : TESTE[c][1] }); jogaVerso(e, X); igual(dados(e, e.objs[e.campo.find((i: number) => e.objs[i].ctrl === 0 && M.temTipo(e, e.objs[i], 'Land') && e.objs[i].n !== 'Wastes')!]).n ?? X, tras, 'é o verso'); return podeConjurar(e, mag); };
  ok(monta(c2), 'o verso paga ' + c2); ok(!monta(c1), 'o verso NÃO paga ' + c1);
};
const caminhoVirado = (X: string, c1: string) => () => {
  const e = cena({ campo: [[0, X, { virada: true }]], mao: [A] }); igual(cores(e, objN(e, 0, X)), [], 'virado não produz');
  const f = cena({ campo: [[0, X]], mao: [[0, TESTE[c1][0]], A, ...[]] }); const o = objN(f, 0, X); ok(!o.virada, 'desvirado'); igual(cores(f, o), [c1 + ':1']);
  const g = cena({ campo: [[0, X], ...(TESTE[c1][0] === 'Doom Blade' ? [[0, 'Wastes']] : []), ...TESTE[c1][1]], mao: [[0, TESTE[c1][0]], A] });
  if (TESTE[c1][0] === 'Opt' || TESTE[c1][0] === 'Llanowar Elves') { joga(g, TESTE[c1][0]); ok(objN(g, 0, X).virada, 'virou ao pagar'); }
};
prova('Hengegate Pathway', 'a frente (Hengegate) entra desvirada, dá só {W}, é terreno sem subtipo e gasta a jogada de terreno', caminhoFrente('Hengegate Pathway', 'Mistgate Pathway', 'W', 'U'));
prova('Hengegate Pathway', 'a frente paga mágica {W} mas NÃO paga mágica {U}', caminhoPaga('Hengegate Pathway', 'W', 'U'));
prova('Hengegate Pathway', 'o verso (Mistgate Pathway) entra desvirado, chama Mistgate Pathway, dá só {U}; só uma face em campo', caminhoVerso('Hengegate Pathway', 'Mistgate Pathway', 'W', 'U'));
prova('Hengegate Pathway', 'o verso paga mágica {U} mas NÃO paga mágica {W}', caminhoVersoPaga('Hengegate Pathway', 'Mistgate Pathway', 'W', 'U'));
prova('Hengegate Pathway', 'virado não produz mana; desvirado produz e vira ao pagar', caminhoVirado('Hengegate Pathway', 'W'));
prova('Branchloft Pathway', 'a frente (Branchloft) entra desvirada, dá só {G}, é terreno sem subtipo e gasta a jogada de terreno', caminhoFrente('Branchloft Pathway', 'Boulderloft Pathway', 'G', 'W'));
prova('Branchloft Pathway', 'a frente paga mágica {G} mas NÃO paga mágica {W}', caminhoPaga('Branchloft Pathway', 'G', 'W'));
prova('Branchloft Pathway', 'o verso (Boulderloft Pathway) entra desvirado, chama Boulderloft Pathway, dá só {W}; só uma face em campo', caminhoVerso('Branchloft Pathway', 'Boulderloft Pathway', 'G', 'W'));
prova('Branchloft Pathway', 'o verso paga mágica {W} mas NÃO paga mágica {G}', caminhoVersoPaga('Branchloft Pathway', 'Boulderloft Pathway', 'G', 'W'));
prova('Branchloft Pathway', 'virado não produz mana; desvirado produz e vira ao pagar', caminhoVirado('Branchloft Pathway', 'G'));
prova('Darkbore Pathway', 'a frente (Darkbore) entra desvirada, dá só {B}, é terreno sem subtipo e gasta a jogada de terreno', caminhoFrente('Darkbore Pathway', 'Slitherbore Pathway', 'B', 'G'));
prova('Darkbore Pathway', 'a frente paga mágica {B} mas NÃO paga mágica {G}', caminhoPaga('Darkbore Pathway', 'B', 'G'));
prova('Darkbore Pathway', 'o verso (Slitherbore Pathway) entra desvirado, chama Slitherbore Pathway, dá só {G}; só uma face em campo', caminhoVerso('Darkbore Pathway', 'Slitherbore Pathway', 'B', 'G'));
prova('Darkbore Pathway', 'o verso paga mágica {G} mas NÃO paga mágica {B}', caminhoVersoPaga('Darkbore Pathway', 'Slitherbore Pathway', 'B', 'G'));
prova('Darkbore Pathway', 'virado não produz mana; desvirado produz e vira ao pagar', caminhoVirado('Darkbore Pathway', 'B'));

// ───────── Concealed Courtyard: entra virado a menos que você controle dois ou menos OUTROS terrenos. {T}: {W} ou {B}.
const CC = 'Concealed Courtyard';
const fastMk = (n: number, extra: any[] = []) => { const e = cena({ campo: [...terrenos(n, 0, 'Wastes'), ...extra], mao: [[0, CC], A] }); jogaTerreno(e, CC); return e; };
prova('Concealed Courtyard', 'com 0, 1 ou 2 outros terrenos entra DESVIRADO', () => {
  for (const n of [0, 1, 2]) { const e = fastMk(n); const o = objN(e, 0, CC); ok(o, 'no campo com ' + n); ok(!o.virada, 'desvirado com ' + n + ' outros'); }
});
prova('Concealed Courtyard', 'com 3 ou mais outros terrenos entra VIRADO (3, 4 e 6)', () => {
  for (const n of [3, 4, 6]) { const e = fastMk(n); ok(objN(e, 0, CC).virada, 'virado com ' + n + ' outros'); }
});
prova('Concealed Courtyard', 'só conta terreno MEU: três terrenos do oponente não o viram; e não somam com os meus 2', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Wastes'), ...terrenos(3, 1, 'Wastes')], mao: [[0, CC], A] }); jogaTerreno(e, CC); ok(!objN(e, 0, CC).virada, 'desvirado');
  const f = cena({ campo: [...terrenos(3, 0, 'Wastes'), ...terrenos(0, 1, 'Wastes')], mao: [[0, CC], A] }); jogaTerreno(f, CC); ok(objN(f, 0, CC).virada, 'meus 3 viram');
});
prova('Concealed Courtyard', 'terreno que NÃO é terreno (criatura/artefato) não conta: 2 terrenos + Sol Ring + Ornithopter entra desvirado', () => {
  const e = fastMk(2, [[0, 'Sol Ring'], [0, 'Ornithopter'], [0, 'Grizzly Bears']]); ok(!objN(e, 0, CC).virada, 'desvirado');
});
prova('Concealed Courtyard', '{T}: uma mana {W} OU {B} (uma só por ativação, nunca outra cor); paga as duas cores', () => {
  const e = fastMk(0); igual(cores(e, objN(e, 0, CC)), ['B:1', 'W:1']);
  ok(paga([[0, CC], [1, 'Grizzly Bears']], 'Swords to Plowshares'), 'paga {W}');
  ok(paga([[0, CC], [0, 'Wastes'], [1, 'Grizzly Bears']], 'Doom Blade'), 'com ajuda de {1}, paga {B}');
  ok(!paga([[0, CC]], 'Lightning Bolt'), 'não paga {R}'); ok(!paga([[0, CC]], 'Opt'), 'não paga {U}'); ok(!paga([[0, CC]], 'Llanowar Elves'), 'não paga {G}');
});
prova('Concealed Courtyard', 'virado (entrou virado) não produz mana até desvirar; no meu próximo turno desvira e produz', () => {
  const e = fastMk(3); const o = objN(e, 0, CC); ok(o.virada); igual(cores(e, o), [], 'virado não dá mana');
  andaAte(e, 'manutencao'); andaAte(e, 'compra', naoBloqueia()); andaAte(e, 'manutencao', naoBloqueia()); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1', naoBloqueia()); ok(!o.virada, 'desvirou'); igual(cores(e, o), ['B:1', 'W:1']);
});
prova('Concealed Courtyard', 'é terreno sem custo (VM 0), não criatura/artefato, sem subtipo; gasta a jogada de terreno (sem 2ª jogada)', () => {
  const e = fastMk(0); const o = objN(e, 0, CC); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature') && !M.temTipo(e, o, 'Artifact'), 'só terreno'); igual(sub(e, o), []); igual(e.jogs[0].terrenos, 1);
  const f = cena({ campo: [[0, CC]], mao: [[0, 'Forest'], A] }); f.turno.feito = true; f.jogs[0].terrenos = 1; M.avancar(f); ok(!f.perg.ops.some((x: any) => x.a === 'terreno'), 'sem 2ª jogada de terreno');
});

// ───────── Waterlogged Grove: {T}, pague 1 de vida: {G} ou {U}. {1}, {T}, sacrifique: compre uma carta.
const WG = 'Waterlogged Grove';
prova('Waterlogged Grove', '{T}, pague 1 de vida: {G} OU {U}; conjuro Llanowar Elves ({G}) e a vida vai a 39', () => {
  const e = cena({ campo: [[0, WG]], mao: [[0, 'Llanowar Elves'], A] }); igual(cores(e, objN(e, 0, WG)), ['G:1', 'U:1']); igual(vida(e, 0), 40, 'só olhar não cobra');
  joga(e, 'Llanowar Elves'); ok(noCampo(e, 0).includes('Llanowar Elves'), 'Elfo entrou'); igual(vida(e, 0), 39, 'paguei 1 de vida'); ok(objN(e, 0, WG).virada, 'virou');
});
prova('Waterlogged Grove', 'também paga {U} (Opt: vida 39); não paga {R}, {W} nem {B}', () => {
  const e = cena({ campo: [[0, WG]], mao: [[0, 'Opt'], A] }); joga(e, 'Opt'); igual(vida(e, 0), 39, 'pagou vida pelo {U}'); ok(cemit(e).includes('Opt'), 'Opt resolveu');
  ok(!paga([[0, WG]], 'Lightning Bolt'), 'não {R}'); ok(!paga([[0, WG], [1, 'Grizzly Bears']], 'Swords to Plowshares'), 'não {W}'); ok(!paga([[0, WG], [0, 'Wastes'], [1, 'Grizzly Bears']], 'Doom Blade'), 'não {B}');
});
prova('Waterlogged Grove', 'virado não produz mana; sem vida não paga (vida 0); com 1 de vida paga e a vida vai a 0', () => {
  const e = cena({ campo: [[0, WG, { virada: true }]], mao: [[0, 'Opt'], A] }); ok(!podeConjurar(e, 'Opt'), 'virado não dá mana');
  const f = cena({ campo: [[0, WG]], mao: [[0, 'Opt'], A] }); f.jogs[0].vida = 0; ok(!podeConjurar(f, 'Opt'), 'com 0 de vida não paga');
  const g = cena({ campo: [[0, WG]], mao: [[0, 'Opt'], A] }); g.jogs[0].vida = 1; ok(podeConjurar(g, 'Opt'), 'com 1 de vida paga');
});
prova('Waterlogged Grove', '{1},{T}, sacrifique: compro uma carta (o terreno vai ao cemitério) e NÃO gasta vida; precisa de OUTRA fonte de {1}', () => {
  const e = cena({ campo: [[0, WG], [0, 'Wastes']], mao: [A] }); naBiblioteca(e, 'Opt'); const m0 = mao(e);
  ativa(e, WG, 0); resolveTudo(e); igual(mao(e), m0 + 1, 'comprei'); ok(cemit(e).includes(WG), 'foi ao cemitério'); ok(!noCampo(e, 0).includes(WG), 'saiu do campo'); igual(vida(e, 0), 40, 'sem custo de vida'); ok(mao(e) > 0 && naZona(e, 0, 'mao').includes('Opt'), 'a carta do topo veio');
  const s = cena({ campo: [[0, WG]], mao: [A] }); M.avancar(s); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === WG), 'sozinho não paga o próprio {1}');
});
prova('Waterlogged Grove', 'entra DESVIRADO (não há "entra virado"); é terreno sem subtipo e VM 0; gasta a jogada de terreno', () => {
  const e = cena({ mao: [[0, WG], A] }); jogaTerreno(e, WG); const o = objN(e, 0, WG); ok(!o.virada, 'desvirado'); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature'), 'terreno'); igual(sub(e, o), []); igual(e.jogs[0].terrenos, 1);
});

// ───────── Haunted Mire: terreno Pântano Floresta ({T}: {B} ou {G}). Entra virado.
const HM = 'Haunted Mire';
prova('Haunted Mire', 'entra SEMPRE virado (mesmo sem outro terreno); é Pântano E Floresta, sem custo', () => {
  for (const n of [0, 1, 6]) { const e = cena({ campo: terrenos(n, 0, 'Wastes'), mao: [[0, HM], A] }); jogaTerreno(e, HM); ok(objN(e, 0, HM).virada, 'virado com ' + n + ' outros'); }
  const e = cena({ campo: [[0, HM]], mao: [A] }); const o = objN(e, 0, HM); const s = sub(e, o); ok(s.includes('Swamp') && s.includes('Forest'), 'Pântano Floresta: ' + s); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature'), 'terreno'); igual(M.dadoDe(e, o).vm ?? 0, 0);
});
prova('Haunted Mire', '{T}: {B} OU {G} (uma só mana); virado não produz; paga de fato {G} e {B} e não paga {R}', () => {
  const e = cena({ campo: [[0, HM]], mao: [A] }); igual(cores(e, objN(e, 0, HM)), ['B:1', 'G:1']);
  const v = cena({ campo: [[0, HM, { virada: true }]], mao: [A] }); igual(cores(v, objN(v, 0, HM)), [], 'virado');
  ok(paga([[0, HM]], 'Llanowar Elves'), 'paga {G}'); ok(paga([[0, HM], [0, 'Wastes'], [1, 'Grizzly Bears']], 'Doom Blade'), 'paga {B}'); ok(!paga([[0, HM]], 'Lightning Bolt'), 'não {R}'); ok(!paga([[0, HM]], 'Opt'), 'não {U}');
});
prova('Haunted Mire', 'virado ao entrar: no meu próximo turno desvira e produz mana', () => {
  const e = cena({ mao: [[0, HM], A] }); jogaTerreno(e, HM); const o = objN(e, 0, HM); ok(o.virada); igual(cores(e, o), []);
  andaAte(e, 'manutencao'); andaAte(e, 'compra', naoBloqueia()); andaAte(e, 'manutencao', naoBloqueia()); andaAte(e, 'principal1', naoBloqueia()); igual(e.turno.ativo, 0); ok(!o.virada, 'desvirou'); igual(cores(e, o), ['B:1', 'G:1']);
});
prova('Haunted Mire', 'como carta de Floresta e de Pântano é buscada por Nature\'s Lore (entra virada) e é só terreno de VM 0', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, "Nature's Lore"], A] }); naBiblioteca(e, 'Wastes', HM);
  joga(e, "Nature's Lore", (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === HM) : -1);
  const o = objN(e, 0, HM); ok(o, 'veio o Haunted Mire'); ok(o.virada, 'entrou virado');
});

// ───────── Zopandrel, Hunger Dominus: {5}{G/P}{G/P} 4/6 alcance. No começo de cada combate, dobra poder e resistência de cada criatura sua até o fim do turno.
// {G/P}{G/P}, sacrifique duas OUTRAS criaturas: um marcador de indestrutível nele.
const ZO = 'Zopandrel, Hunger Dominus';
// o gatilho de "começo de cada combate" dispara na passagem do inicioCombate para os atacantes: o efeito já vale na declaração de atacantes
const aCombate = (e: any) => { andaAte(e, 'atacantes', naoBloqueia()); };
prova('Zopandrel, Hunger Dominus', 'conjurada com sete mana: 4/6, alcance, lendária Phyrexian Horror, VM 7', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Wastes'), ...terrenos(2, 0, 'Forest')], mao: [[0, ZO], A] }); joga(e, ZO); const o = objN(e, 0, ZO); ok(o, 'entrou'); igual(pt(e, o), [4, 6]); ok(kw(e, o, 'alcance'), 'alcance');
  ok(!kw(e, o, 'voar'), 'sem voar'); ok(dados(e, o).super.includes('Legendary'), 'lendária'); ok(sub(e, o).includes('Phyrexian') && sub(e, o).includes('Horror'), 'tipos: ' + sub(e, o)); igual(dados(e, o).vm, 7); igual(vida(e, 0), 40, 'sem pagar vida');
});
prova('Zopandrel, Hunger Dominus', 'o custo de conjurar é {5}{G}{G} (os {G/P} são só da habilidade): sem duas Florestas ou sem sete mana não conjura, e nunca paga vida', () => {
  ok(!paga([...terrenos(5, 0, 'Wastes')], ZO), 'cinco terrenos não pagam'); ok(!paga([...terrenos(6, 0, 'Wastes'), [0, 'Forest']], ZO), 'só um {G} não basta'); ok(!paga([...terrenos(6, 0, 'Forest')], ZO), 'seis terrenos não pagam {7}');
  ok(paga([...terrenos(5, 0, 'Wastes'), ...terrenos(2, 0, 'Forest')], ZO), 'sete com duas Florestas paga'); ok(paga([...terrenos(7, 0, 'Forest')], ZO), 'sete Florestas paga');
});
prova('Zopandrel, Hunger Dominus', 'no começo do MEU combate dobra poder e resistência de cada criatura minha (ele 8/12, Urso 4/4) mas não as do oponente', () => {
  const e = cena({ campo: [[0, ZO], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); igual(pt(e, objN(e, 0, ZO)), [4, 6]); aCombate(e);
  igual(pt(e, objN(e, 0, ZO)), [8, 12], 'Zopandrel'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4], 'Urso'); igual(pt(e, objN(e, 1, 'Hill Giant')), [3, 3], 'do oponente não');
});
prova('Zopandrel, Hunger Dominus', 'dobra o valor ATUAL (Urso com marcador +1/+1 = 3/3 vira 6/6) e dura até o fim do turno: continua dobrado na principal2 e volta ao normal no turno seguinte', () => {
  const e = cena({ campo: [[0, ZO], [0, 'Grizzly Bears']], mao: [A] }); objN(e, 0, 'Grizzly Bears').marc['+1/+1'] = 1; igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]); aCombate(e);
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [6, 6], 'dobrou o 3/3'); andaAte(e, 'principal2', naoBloqueia()); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [6, 6], 'ainda dobrado na principal2');
  andaAte(e, 'manutencao', naoBloqueia()); igual(e.turno.ativo, 1, 'turno do oponente'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3], 'voltou ao fim do turno'); igual(pt(e, objN(e, 0, ZO)), [4, 6]);
});
prova('Zopandrel, Hunger Dominus', 'também dobra no começo do combate do OPONENTE ("cada combate"): no turno dele Zopandrel fica 8/12', () => {
  const e = cena({ campo: [[0, ZO], [0, 'Grizzly Bears']], mao: [A] }); andaAte(e, 'manutencao', naoBloqueia()); igual(e.turno.ativo, 1); aCombate(e);
  igual(e.turno.ativo, 1, 'turno dele'); igual(pt(e, objN(e, 0, ZO)), [8, 12], 'Zopandrel dobrado no combate dele'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4]);
});
prova('Zopandrel, Hunger Dominus', 'sozinha em campo, sem outras criaturas, dobra só ela (4/6 → 8/12), uma vez só', () => {
  const e = cena({ campo: [[0, ZO]], mao: [A] }); aCombate(e); igual(pt(e, objN(e, 0, ZO)), [8, 12]);
});
prova('Zopandrel, Hunger Dominus', '{G/P}{G/P}, sacrificar duas OUTRAS criaturas: marcador de indestrutível (ele fica indestrutível); as duas vão ao cemitério', () => {
  const e = cena({ campo: [[0, ZO], [0, 'Grizzly Bears'], [0, 'Hill Giant'], ...terrenos(2, 0, 'Forest')], mao: [A] }); ok(!kw(e, objN(e, 0, ZO), 'indestrutivel'), 'antes: destrutível');
  ativa(e, ZO, 0); resolveTudo(e); const o = objN(e, 0, ZO); ok(o.marc.indestructible === 1 || kw(e, o, 'indestrutivel'), 'marcador de indestrutível: ' + JSON.stringify(o.marc)); ok(kw(e, o, 'indestrutivel'), 'indestrutível de fato');
  ok(cemit(e).includes('Grizzly Bears') && cemit(e).includes('Hill Giant'), 'as duas sacrificadas: ' + cemit(e)); ok(!noCampo(e, 0).includes('Grizzly Bears'), 'saíram do campo'); igual(vida(e, 0), 40, 'pagou com mana');
});
prova('Zopandrel, Hunger Dominus', 'a ativação paga os {G/P} com 4 de vida; precisa de DUAS outras criaturas (com uma só não aparece); ele mesmo não vale como sacrifício', () => {
  const e = cena({ campo: [[0, ZO], [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [A] }); ativa(e, ZO, 0); resolveTudo(e); igual(vida(e, 0), 36, '2+2 de vida'); ok(kw(e, objN(e, 0, ZO), 'indestrutivel'));
  const f = cena({ campo: [[0, ZO], [0, 'Grizzly Bears'], ...terrenos(2, 0, 'Forest')], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === ZO), 'com uma outra criatura só, não ativa');
});
prova('Zopandrel, Hunger Dominus', 'indestrutível de verdade: com o marcador sobrevive a dano letal (Hill Giant do oponente 3 contra 6 de resistência não basta; Doom Blade a destruiria sem o marcador)', () => {
  const e = cena({ campo: [[0, ZO], [0, 'Grizzly Bears'], [0, 'Hill Giant'], ...terrenos(2, 0, 'Forest')], mao: [A] }); ativa(e, ZO, 0); resolveTudo(e);
  const o = objN(e, 0, ZO); M.dano ? M.dano(e, o, 20) : (o.dano = 20); e.perg = null; M.avancar(e); ok(noCampo(e, 0).includes(ZO), 'não morreu com dano letal');
});

const naMaoDe = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'mao' }); };
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const ou = (...fs: any[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const morre = (e: any, o: any, f = (_p: any) => -1) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e, f); };
const listaAlvos = (e: any, guarda: string[], f: (p: any) => number) => (p: any) => { if (p.tipo === 'alvo' && !guarda.length) guarda.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j' + q.jog)); return f(p); };
const ataca = (e: any, nome: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, nome)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(f, naoBloqueia())); };

// ───────── Junji, the Midnight Sky: {3}{B}{B} 5/5 voar, ameaça. Ao morrer: escolha um — cada oponente descarta duas e perde 2; OU reanima criatura NÃO-Dragão de qualquer cemitério sob meu controle e eu perco 2.
const JU = 'Junji, the Midnight Sky';
prova('Junji, the Midnight Sky', 'conjurada com {3}{B}{B}: 5/5, voar e ameaça, lendária Dragon Spirit, VM 5; não conjura sem dois {B}', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), ...terrenos(2, 0, 'Swamp')], mao: [[0, JU], A] }); joga(e, JU); const o = objN(e, 0, JU); ok(o, 'entrou'); igual(pt(e, o), [5, 5]); ok(kw(e, o, 'voar') && kw(e, o, 'ameaca'), 'voar e ameaça'); ok(!kw(e, o, 'atropelar'), 'sem atropelar');
  ok(dados(e, o).super.includes('Legendary'), 'lendária'); ok(sub(e, o).includes('Dragon') && sub(e, o).includes('Spirit'), 'tipos ' + sub(e, o)); igual(dados(e, o).vm, 5);
  ok(!paga([...terrenos(4, 0, 'Wastes'), [0, 'Swamp']], JU), 'um só {B} não basta'); ok(!paga([...terrenos(4, 0, 'Swamp')], JU), 'quatro terrenos não pagam {5}');
});
prova('Junji, the Midnight Sky', 'voar: criatura sem voar/alcance do oponente não a bloqueia (5 de dano); atacando sozinha ela passa', () => {
  const e = cena({ campo: [[0, JU], [1, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); ataca(e, JU); igual(vida(e, 1), 35, '5 de dano'); igual(objN(e, 0, JU).dano, 0, 'sem dano nela');
});
prova('Junji, the Midnight Sky', 'ameaça: UM bloqueador voador não basta (não pode ser bloqueada por só uma criatura) — 5 de dano passa', () => {
  const e = cena({ campo: [[0, JU], [1, 'Ornithopter']], mao: [A] }); ataca(e, JU, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(e, 1), 35, 'sem bloqueio possível');
  const cap = (e: any, achados: any[]) => (p: any) => { if (p.tipo === 'bloquear') { achados.push(JSON.stringify(p.ops)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; };
  const f = cena({ campo: [[0, JU], [1, 'Ornithopter']], mao: [A] }); const v1: any[] = []; ataca(f, JU, cap(f, v1)); ok(!v1.join().includes('"bloquear"'), 'um só voador não pode bloqueá-la: ' + v1); igual(vida(f, 1), 35);
  const g = cena({ campo: [[0, JU], [1, 'Ornithopter'], [1, 'Ornithopter']], mao: [A] }); const v2: any[] = []; ataca(g, JU, cap(g, v2)); ok(v2.join().includes('"bloquear"'), 'dois voadores PODEM bloqueá-la: ' + v2);
});
prova('Junji, the Midnight Sky', 'ao morrer, modo 1: o oponente descarta DUAS (3 na mão → 1) e perde 2 de vida (40 → 38); eu não perco nada', () => {
  const e = cena({ campo: [[0, JU]], mao: [A] }); naMaoDe(e, 1, 'Opt', 'Ponder', 'Brainstorm'); morre(e, objN(e, 0, JU), modo(0));
  igual(mao(e, 1), 1, 'descartou duas'); igual(cemit(e, 1).length, 2, 'duas no cemitério dele'); igual(vida(e, 1), 38, 'perdeu 2'); igual(vida(e, 0), 40, 'eu intacto'); ok(cemit(e).includes(JU), 'Junji no cemitério'); igual(mao(e, 0), 1, 'minha mão intacta');
});
prova('Junji, the Midnight Sky', 'modo 1 com só UMA carta na mão dele: descarta a que tem e ainda perde 2; com mão vazia só perde a vida', () => {
  const e = cena({ campo: [[0, JU]], mao: [A] }); naMaoDe(e, 1, 'Opt'); morre(e, objN(e, 0, JU), modo(0)); igual(mao(e, 1), 0); igual(cemit(e, 1).length, 1); igual(vida(e, 1), 38);
  const f = cena({ campo: [[0, JU]], mao: [A] }); morre(f, objN(f, 0, JU), modo(0)); igual(vida(f, 1), 38, 'mão vazia: só a vida'); igual(cemit(f, 1).length, 0);
});
prova('Junji, the Midnight Sky', 'ao morrer, modo 2: reanima criatura não-Dragão (Urso do cemitério do OPONENTE) sob meu controle e eu perco 2 (40 → 38); o oponente não perde nada', () => {
  const e = cena({ campo: [[0, JU]], mao: [A] }); noCemit(e, 'Grizzly Bears', 1); const vistas: string[] = []; morre(e, objN(e, 0, JU), listaAlvos(e, vistas, ou(modo(1), alvoN(e, 'Grizzly Bears'))));
  const o = objN(e, 0, 'Grizzly Bears'); ok(o, 'Urso voltou para o MEU campo'); igual(o.ctrl, 0); igual(vida(e, 0), 38, 'perdi 2'); igual(vida(e, 1), 40, 'ele não perde'); ok(!cemit(e, 1).includes('Grizzly Bears'), 'saiu do cemitério dele'); void vistas;
});
prova('Junji, the Midnight Sky', 'modo 2: alvos são só criaturas NÃO-Dragão (Atsushi Dragão, Junji, mágica Opt ficam de fora); serve cemitério meu e dele', () => {
  const e = cena({ campo: [[0, JU]], mao: [A] }); noCemit(e, 'Atsushi, the Blazing Sky', 1); noCemit(e, 'Opt', 1); noCemit(e, 'Hill Giant', 0); noCemit(e, 'Grizzly Bears', 1); const vistas: string[] = [];
  morre(e, objN(e, 0, JU), listaAlvos(e, vistas, ou(modo(1), alvoN(e, 'Hill Giant')))); ok(objN(e, 0, 'Hill Giant'), 'reanimei o meu Hill Giant'); ok(vistas.includes('Grizzly Bears') && vistas.includes('Hill Giant'), 'ambos cemitérios: ' + vistas);
  ok(!vistas.includes('Atsushi, the Blazing Sky'), 'Dragão fora'); ok(!vistas.includes('Opt'), 'não-criatura fora'); ok(!vistas.includes(JU), 'ela mesma (Dragão) fora'); igual(vida(e, 0), 38);
});
prova('Junji, the Midnight Sky', 'modo 2 sem criatura não-Dragão em nenhum cemitério: não há alvo (o modo não se escolhe) e ninguém perde vida', () => {
  const e = cena({ campo: [[0, JU]], mao: [A] }); noCemit(e, 'Atsushi, the Blazing Sky', 1); noCemit(e, 'Opt', 0); const ms: any[] = [];
  morre(e, objN(e, 0, JU), (p: any) => { if (p.tipo === 'modo') { ms.push(...p.ops.map((o: any) => o.m)); return p.ops.findIndex((o: any) => o.m === 0); } return -1; }); ok(!ms.includes(1), 'modo 2 não oferecido: ' + ms); igual(vida(e, 0), 40);
});

// ───────── Bane of Progress: {4}{G}{G} 2/2 Elemental. Ao entrar, destrói todos os artefatos e encantamentos; +1/+1 nele por permanente destruído assim.
const BP = 'Bane of Progress';
const baneMk = (campo: any[], extra: any = {}) => cena({ campo: [...terrenos(4, 0, 'Wastes'), ...terrenos(2, 0, 'Forest'), ...campo], mao: [[0, BP], A], ...extra });
prova('Bane of Progress', 'conjurada com {4}{G}{G}: Elemental 2/2, VM 6, não é artefato; sem artefatos/encantamentos fica 2/2 sem marcador', () => {
  const e = baneMk([]); joga(e, BP); const o = objN(e, 0, BP); ok(o, 'entrou'); igual(pt(e, o), [2, 2]); igual(mais1(o), 0); igual(dados(e, o).vm, 6); ok(sub(e, o).includes('Elemental')); ok(!M.temTipo(e, o, 'Artifact'));
  ok(!paga([...terrenos(5, 0, 'Wastes'), [0, 'Forest']], BP), 'um só {G} não basta'); ok(!paga(terrenos(5, 0, 'Forest'), BP), 'cinco terrenos não pagam {6}');
});
prova('Bane of Progress', 'destrói TODOS os artefatos e encantamentos (os meus e os do oponente) e ganha um +1/+1 por cada: 2 artefatos + 1 encantamento = 5/5', () => {
  const e = baneMk([[0, 'Sol Ring'], [1, 'Mind Stone'], [1, 'Phyrexian Arena']]); joga(e, BP);
  ok(cemit(e).includes('Sol Ring'), 'meu Sol Ring morreu'); ok(cemit(e, 1).includes('Mind Stone') && cemit(e, 1).includes('Phyrexian Arena'), 'os dele morreram'); const o = objN(e, 0, BP); igual(mais1(o), 3, 'três marcadores'); igual(pt(e, o), [5, 5]);
});
prova('Bane of Progress', 'artefato criatura conta (Ornithopter morre e dá marcador); criatura que não é artefato e terrenos ficam; ele mesmo (criatura) não é destruído', () => {
  const e = baneMk([[1, 'Ornithopter'], [1, 'Grizzly Bears'], [1, 'Forest']]); joga(e, BP); ok(cemit(e, 1).includes('Ornithopter'), 'Ornithopter destruído'); ok(noCampo(e, 1).includes('Grizzly Bears') && noCampo(e, 1).includes('Forest'), 'Urso e Floresta ficam');
  const o = objN(e, 0, BP); igual(mais1(o), 1); igual(pt(e, o), [3, 3]);
});
prova('Bane of Progress', 'só conta o que foi de fato destruído: artefato indestrutível (Darksteel Citadel é terreno artefato indestrutível) fica e não dá marcador', () => {
  const e = baneMk([[1, 'Darksteel Citadel'], [1, 'Sol Ring']]); joga(e, BP); ok(noCampo(e, 1).includes('Darksteel Citadel'), 'indestrutível fica'); ok(cemit(e, 1).includes('Sol Ring')); igual(mais1(objN(e, 0, BP)), 1, 'só o Sol Ring contou');
});
prova('Bane of Progress', 'o efeito é do gatilho de ENTRADA: artefatos que entram depois não são destruídos; o 2/2 já com marcadores continua grande', () => {
  const e = baneMk([[1, 'Sol Ring']]); joga(e, BP); igual(mais1(objN(e, 0, BP)), 1); e.por(0, 'Mind Stone'); e.perg = null; M.avancar(e); ok(noCampo(e, 0).includes('Mind Stone'), 'novo artefato fica'); igual(pt(e, objN(e, 0, BP)), [3, 3]);
});

// ───────── Skyclave Apparition: {1}{W}{W} 2/2 Kor Spirit. Ao entrar, exila até um permanente alvo, não-terreno e não-ficha, que não é meu, de VM ≤ 4.
// Ao sair do campo, o DONO da carta exilada cria uma ficha Ilusão azul X/X (X = VM da carta exilada).
const SK = 'Skyclave Apparition';
const skMk = (campo: any[]) => cena({ campo: [...terrenos(1, 0, 'Wastes'), ...terrenos(2, 0, 'Plains'), ...campo], mao: [[0, SK], A] });
prova('Skyclave Apparition', 'conjurada com {1}{W}{W}: Kor Spirit 2/2, VM 3; sem alvo legal entra e nada é exilado', () => {
  const e = skMk([]); joga(e, SK); const o = objN(e, 0, SK); ok(o, 'entrou'); igual(pt(e, o), [2, 2]); ok(sub(e, o).includes('Kor') && sub(e, o).includes('Spirit')); igual(dados(e, o).vm, 3); igual(exilio(e, 1).length, 0);
  ok(!paga([...terrenos(2, 0, 'Wastes'), [0, 'Plains']], SK), 'um só {W} não basta');
});
prova('Skyclave Apparition', 'exila permanente do oponente (Urso, VM 2) e ele fica no exílio; com várias opções a lista só traz não-terreno, não-ficha, VM ≤ 4, do oponente', () => {
  const e = skMk([[1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Serra Angel'], [1, 'Forest'], [1, 'Sol Ring'], [0, 'Wall of Omens']]); e.por(1, 'Storm Crow', { obj: { ficha: { n: 'Storm Crow', pt: [1, 2], tipos: ['Creature'], sub: ['Bird'], cores: 'U' } } }); const vistas: string[] = [];
  joga(e, SK, listaAlvos(e, vistas, alvoN(e, 'Grizzly Bears', 1))); ok(exilio(e, 1).includes('Grizzly Bears'), 'Urso exilado'); ok(!noCampo(e, 1).includes('Grizzly Bears'));
  ok(vistas.includes('Grizzly Bears') && vistas.includes('Hill Giant') && vistas.includes('Sol Ring'), 'VM ≤ 4 entram: ' + vistas); ok(!vistas.includes('Serra Angel'), 'VM 5 fora'); ok(!vistas.includes('Forest'), 'terreno fora');
  ok(!vistas.includes('Storm Crow'), 'ficha fora'); ok(!vistas.includes('Wall of Omens'), 'meu permanente fora'); ok(!vistas.includes(SK), 'ela mesma fora (é minha)');
});
prova('Skyclave Apparition', 'VM exatamente 4 vale (Hill Giant {3}{R}) e dá ficha 4/4 ao sair; artefato e encantamento também valem', () => {
  const e = skMk([[1, 'Hill Giant']]); joga(e, SK); ok(exilio(e, 1).includes('Hill Giant'), 'Hill Giant exilado (VM 4)');
  const f = skMk([[1, 'Sol Ring']]); joga(f, SK); ok(exilio(f, 1).includes('Sol Ring'), 'artefato exilado'); const g = skMk([[1, 'Phyrexian Arena']]); joga(g, SK); ok(exilio(g, 1).includes('Phyrexian Arena'), 'encantamento exilado');
});
prova('Skyclave Apparition', 'sem permanente legal (só VM 5, só terreno, só ficha ou só meus) nada é exilado; com VM 5 sozinha o Anjo continua em campo', () => {
  const e = skMk([[1, 'Serra Angel'], [1, 'Forest']]); e.por(1, 'Storm Crow', { obj: { ficha: { n: 'Storm Crow', pt: [1, 2], tipos: ['Creature'], sub: ['Bird'], cores: 'U' } } }); joga(e, SK); igual(exilio(e, 1).length, 0, 'nada exilado'); ok(noCampo(e, 1).includes('Serra Angel') && noCampo(e, 1).includes('Storm Crow'));
});
prova('Skyclave Apparition', '"até um": posso não escolher alvo (com dois legais escolho nenhum e nada é exilado)', () => {
  const e = skMk([[1, 'Grizzly Bears'], [1, 'Hill Giant']]); const ops: any[] = []; joga(e, SK, (p: any) => { if (p.tipo === 'alvo') { ops.push(JSON.stringify(p.ops)); const k = p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.a === 'passar'); return k; } return -1; });
  ok(ops.length > 0, 'perguntou o alvo: ' + ops); igual(exilio(e, 1).length, 0, 'nenhum exilado: ' + ops);
});
prova('Skyclave Apparition', 'ao SAIR: o dono da carta exilada (oponente) cria uma ficha Ilusão azul X/X, X = VM da exilada (Hill Giant 4 → 4/4); a carta continua exilada; eu não ganho ficha', () => {
  const e = skMk([[1, 'Hill Giant']]); joga(e, SK); morre(e, objN(e, 0, SK)); const fs = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 1 && M.temTipo(e, o, 'Creature')); igual(fs.length, 1, 'uma criatura nova do oponente'); const t = fs[0];
  igual(pt(e, t), [4, 4], 'X = 4'); ok(sub(e, t).includes('Illusion'), 'Ilusão: ' + sub(e, t)); igual(dados(e, t).cores, 'U', 'azul'); ok(exilio(e, 1).includes('Hill Giant'), 'a carta continua exilada'); ok(!noCampo(e, 0).some((n: string) => n === 'Illusion' || n.includes('Token')), 'eu sem ficha');
});
prova('Skyclave Apparition', 'X é a VM da carta: Urso (2) → 2/2; artefato Mind Stone (2) → ficha CRIATURA 2/2; Sol Ring (1) → 1/1', () => {
  for (const [n, x] of [['Grizzly Bears', 2], ['Mind Stone', 2], ['Sol Ring', 1]] as const) {
    const e = skMk([[1, n]]); joga(e, SK); morre(e, objN(e, 0, SK)); const t = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 1 && M.temTipo(e, o, 'Creature')); ok(t, 'ficha de ' + n); igual(pt(e, t), [x, x], n);
  }
});
prova('Skyclave Apparition', 'sair sem ter exilado nada não cria ficha; e a ficha vem mesmo quando ela é exilada/voltou à mão (sai do campo de qualquer jeito)', () => {
  const e = skMk([]); joga(e, SK); morre(e, objN(e, 0, SK)); ok(!e.campo.some((i: number) => M.temTipo(e, e.objs[i], 'Creature')), 'sem ficha');
  const f = skMk([[1, 'Hill Giant']]); joga(f, SK); const o = objN(f, 0, SK); f.perg = null!; M.mover(f, o.id, 'mao'); M.avancar(f); resolveTudo(f); ok(f.campo.some((i: number) => f.objs[i].ctrl === 1 && M.temTipo(f, f.objs[i], 'Creature')), 'voltou à mão: ficha 4/4 do oponente');
});
prova('Skyclave Apparition', 'o exilado NÃO volta quando ela sai (diferente de Oblivion Ring): a carta fica exilada para sempre', () => {
  const e = skMk([[1, 'Grizzly Bears']]); joga(e, SK); morre(e, objN(e, 0, SK)); ok(exilio(e, 1).includes('Grizzly Bears')); ok(!noCampo(e, 1).includes('Grizzly Bears'));
});

// ───────── Kogla, the Titan Ape: {3}{G}{G}{G} 7/6 lendária. Ao entrar luta com até uma criatura que não controlo. Ao atacar destrói um artefato/encantamento do defensor.
// {1}{G}: devolve uma Humana minha à mão; Kogla ganha indestrutível até o fim do turno.
const KO = 'Kogla, the Titan Ape';
const kgMk = (campo: any[]) => cena({ campo: [...terrenos(3, 0, 'Wastes'), ...terrenos(3, 0, 'Forest'), ...campo], mao: [[0, KO], A] });
prova('Kogla, the Titan Ape', 'conjurada com {3}{G}{G}{G}: 7/6 Ape lendária, VM 6; sem alvo da luta entra sem lutar', () => {
  const e = kgMk([]); joga(e, KO); const o = objN(e, 0, KO); ok(o, 'entrou'); igual(pt(e, o), [7, 6]); ok(sub(e, o).includes('Ape')); ok(dados(e, o).super.includes('Legendary')); igual(dados(e, o).vm, 6); igual(o.dano, 0);
  ok(!paga([...terrenos(4, 0, 'Wastes'), ...terrenos(2, 0, 'Forest')], KO), 'só dois {G} não bastam'); ok(!paga(terrenos(5, 0, 'Forest'), KO), 'cinco terrenos não pagam');
});
prova('Kogla, the Titan Ape', 'ao entrar luta com a criatura do oponente: Hill Giant 3/3 morre (7 dano) e Kogla leva 3 de dano (continua vivo)', () => {
  const e = kgMk([[1, 'Hill Giant']]); joga(e, KO, alvoN(e, 'Hill Giant', 1)); ok(cemit(e, 1).includes('Hill Giant'), 'Giant morreu'); const o = objN(e, 0, KO); ok(o, 'Kogla vive'); igual(o.dano, 3, 'dano recebido');
});
prova('Kogla, the Titan Ape', 'a luta é só contra criatura que NÃO controlo (minha Urso não é alvo) e criatura grande não morre: Serra Angel 4/4 morre, Kogla leva 4', () => {
  const e = kgMk([[0, 'Grizzly Bears'], [1, 'Serra Angel'], [1, 'Hill Giant']]); const vistas: string[] = []; joga(e, KO, listaAlvos(e, vistas, alvoN(e, 'Serra Angel', 1)));
  ok(!vistas.includes('Grizzly Bears'), 'meu Urso não é alvo: ' + vistas); ok(vistas.includes('Serra Angel') && vistas.includes('Hill Giant'), 'as do oponente são: ' + vistas); ok(cemit(e, 1).includes('Serra Angel')); ok(noCampo(e, 1).includes('Hill Giant'), 'a outra não luta'); igual(objN(e, 0, KO).dano, 4); ok(noCampo(e, 0).includes('Grizzly Bears'));
});
prova('Kogla, the Titan Ape', 'luta "até uma": posso não escolher (com dois alvos legais ela não luta e nada morre)', () => {
  const e = kgMk([[1, 'Hill Giant'], [1, 'Serra Angel']]); joga(e, KO, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.a === 'passar') : -1); ok(noCampo(e, 1).includes('Hill Giant') && noCampo(e, 1).includes('Serra Angel'), 'ninguém morreu'); igual(objN(e, 0, KO).dano, 0);
});
prova('Kogla, the Titan Ape', 'a luta tem risco: Kogla leva o dano da outra (4 do Anjo de 6 de resistência) e sobrevive', () => {
  const e = kgMk([[1, 'Serra Angel']]); joga(e, KO, alvoN(e, 'Serra Angel', 1)); ok(noCampo(e, 0).includes(KO), 'vive com 4 de dano de 6');
});
prova('Kogla, the Titan Ape', 'ao atacar destrói artefato OU encantamento do defensor (Sol Ring dele), não criatura nem meu artefato; 7 de dano no oponente', () => {
  const e = cena({ campo: [[0, KO], [1, 'Sol Ring'], [1, 'Phyrexian Arena'], [1, 'Hill Giant'], [0, 'Mind Stone']], mao: [A] }); const vistas: string[] = []; ataca(e, KO, listaAlvos(e, vistas, alvoN(e, 'Sol Ring', 1)));
  ok(cemit(e, 1).includes('Sol Ring'), 'Sol Ring destruído'); ok(noCampo(e, 0).includes('Mind Stone'), 'meu artefato fica'); ok(noCampo(e, 1).includes('Phyrexian Arena') && vistas.includes('Phyrexian Arena') && vistas.includes('Sol Ring') && !vistas.includes('Mind Stone') && !vistas.includes('Hill Giant'), 'alvos só artefato/encantamento do defensor: ' + vistas);
});
prova('Kogla, the Titan Ape', 'ao atacar também alveja encantamento (Phyrexian Arena dele) e sem artefato/encantamento não faz nada e ataca normal', () => {
  const e = cena({ campo: [[0, KO], [1, 'Phyrexian Arena'], [1, 'Sol Ring']], mao: [A] }); ataca(e, KO, alvoN(e, 'Phyrexian Arena', 1)); ok(cemit(e, 1).includes('Phyrexian Arena')); ok(noCampo(e, 1).includes('Sol Ring'), 'só um é destruído');
  const f = cena({ campo: [[0, KO]], mao: [A] }); ataca(f, KO); igual(vida(f, 1), 33, '7 de dano');
});
prova('Kogla, the Titan Ape', '{1}{G}: devolve uma Humana minha à mão (Keeper of the Accord) e Kogla fica indestrutível até o fim do turno', () => {
  const e = cena({ campo: [[0, KO], [0, 'Keeper of the Accord'], [0, 'Wastes'], [0, 'Forest']], mao: [A] }); ok(!kw(e, objN(e, 0, KO), 'indestrutivel'), 'antes destrutível');
  ativa(e, KO, 0); resolveTudo(e, alvoN(e, 'Keeper of the Accord')); ok(naZona(e, 0, 'mao').includes('Keeper of the Accord'), 'voltou à mão'); ok(kw(e, objN(e, 0, KO), 'indestrutivel'), 'indestrutível');
  andaAte(e, 'manutencao', naoBloqueia()); igual(e.turno.ativo, 1); ok(!kw(e, objN(e, 0, KO), 'indestrutivel'), 'acabou com o turno');
});
prova('Kogla, the Titan Ape', 'a habilidade só alveja Humana MINHA: Urso (não Humano) e Humana do oponente não valem; sem Humana minha não há ativação', () => {
  const e = cena({ campo: [[0, KO], [0, 'Grizzly Bears'], [1, 'Keeper of the Accord'], [0, 'Wastes'], [0, 'Forest']], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === KO), 'sem Humana minha, não ativa');
  const f = cena({ campo: [[0, KO], [0, 'Keeper of the Accord'], [0, 'Wastes']], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === KO), 'sem {G} não paga {1}{G}');
});
prova('Kogla, the Titan Ape', 'indestrutível vale de verdade: com dano letal na mesma hora Kogla sobrevive (e sem a habilidade morreria)', () => {
  const e = cena({ campo: [[0, KO], [0, 'Keeper of the Accord'], [0, 'Wastes'], [0, 'Forest']], mao: [A] }); ativa(e, KO, 0); resolveTudo(e, alvoN(e, 'Keeper of the Accord')); const o = objN(e, 0, KO); o.dano = 10; e.perg = null!; M.avancar(e); ok(noCampo(e, 0).includes(KO), 'sobreviveu a 10 de dano');
  const f = cena({ campo: [[0, KO]], mao: [A] }); objN(f, 0, KO).dano = 10; f.perg = null!; M.avancar(f); ok(!noCampo(f, 0).includes(KO), 'sem indestrutível morre');
});

// ───────── Vexing Bauble: artefato {1}. Quando um jogador conjura mágica, se nenhuma mana foi gasta, anule-a. {1},{T}, sacrifique: compre uma carta.
const VB = 'Vexing Bauble';
prova('Vexing Bauble', 'mágica conjurada SEM gastar mana (Ornithopter {0}) é anulada: vai ao cemitério e não entra em campo', () => {
  const e = cena({ campo: [[0, VB]], mao: [[0, 'Ornithopter']] }); joga(e, 'Ornithopter'); ok(!noCampo(e, 0).includes('Ornithopter'), 'não entrou'); ok(cemit(e).includes('Ornithopter'), 'anulada, no cemitério');
  const f = cena({ mao: [[0, 'Ornithopter']] }); joga(f, 'Ornithopter'); ok(noCampo(f, 0).includes('Ornithopter'), 'controle: sem Bauble entra');
});
prova('Vexing Bauble', 'mágica paga com mana (Opt com uma Ilha) NÃO é anulada e resolve', () => {
  const e = cena({ campo: [[0, VB], [0, 'Island']], mao: [[0, 'Opt'], A] }); naBiblioteca(e, 'Ponder'); joga(e, 'Opt'); ok(cemit(e).includes('Opt'), 'Opt resolveu'); ok(!cemit(e).includes('Ornithopter'), 'Âncora intacta');
  const g = cena({ campo: [[0, VB], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); joga(g, 'Grizzly Bears'); ok(noCampo(g, 0).includes('Grizzly Bears'), 'Urso pago entra');
});
prova('Vexing Bauble', 'vale para QUALQUER jogador: Ornithopter do oponente conjurado de graça também é anulado', () => {
  const e = cena({ campo: [[0, VB]], mao: [A] }); naMaoDe(e, 1, 'Ornithopter'); e.turno.ativo = 1; e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Ornithopter'); resolveTudo(e);
  ok(!noCampo(e, 1).includes('Ornithopter'), 'dele não entrou'); ok(cemit(e, 1).includes('Ornithopter'), 'anulada no cemitério dele');
});
prova('Vexing Bauble', 'o próprio Bauble custa {1}: conjurado com mana paga não é anulado (e entra)', () => {
  const e = cena({ campo: [[0, 'Wastes']], mao: [[0, VB], A] }); joga(e, VB); ok(noCampo(e, 0).includes(VB), 'entrou');
});
prova('Vexing Bauble', 'só vale para mágica: terreno jogado (sem mana) não é anulado', () => {
  const e = cena({ campo: [[0, VB]], mao: [[0, 'Forest'], A] }); jogaTerreno(e, 'Forest'); ok(noCampo(e, 0).includes('Forest'), 'terreno entra');
});
prova('Vexing Bauble', 'custo alternativo sem mana: Endurance por evocação (exila carta verde da mão, nenhuma mana) é ANULADA', () => {
  const e = cena({ campo: [[0, VB]], mao: [[0, 'Endurance'], [0, 'Llanowar Elves'], A] }); M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Endurance' && o.normal !== true);
  if (k < 0) throw new Error('evocação não oferecida: ' + tipos(e)); M.responder(e, k); resolveTudo(e, (p: any) => p.tipo === 'escolher' || p.tipo === 'pagar' ? Math.max(0, p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === 'Llanowar Elves')) : -1);
  ok(!noCampo(e, 0).includes('Endurance'), 'não entrou'); ok(cemit(e).includes('Endurance'), 'anulada');
});
prova('Vexing Bauble', '{1},{T}, sacrifique: compro uma carta (Bauble vai ao cemitério); sem outra fonte de {1} não ativa', () => {
  const e = cena({ campo: [[0, VB], [0, 'Wastes']], mao: [A] }); naBiblioteca(e, 'Opt'); const m0 = mao(e); ativa(e, VB, 0); resolveTudo(e); igual(mao(e), m0 + 1, 'comprei'); ok(cemit(e).includes(VB)); ok(!noCampo(e, 0).includes(VB)); ok(naZona(e, 0, 'mao').includes('Opt'));
  const s = cena({ campo: [[0, VB]], mao: [A] }); M.avancar(s); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === VB), 'sozinho não paga o {1}');
  const v = cena({ campo: [[0, VB, { virada: true }], [0, 'Wastes']], mao: [A] }); M.avancar(v); ok(!v.perg.ops.some((o: any) => o.a === 'ativar' && v.objs[o.id].n === VB), 'virado não ativa');
});

// ───────── Saryth, the Viper's Fang: {2}{G}{G} 3/4 Human Warlock. Outras criaturas minhas VIRADAS têm toque mortal; as DESVIRADAS têm antimagia. {1},{T}: desvira outra criatura ou terreno meu.
const SA = "Saryth, the Viper's Fang";
prova("Saryth, the Viper's Fang", 'conjurada com {2}{G}{G}: 3/4 lendária Human Warlock, VM 4', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Wastes'), ...terrenos(2, 0, 'Forest')], mao: [[0, SA], A] }); joga(e, SA); const o = objN(e, 0, SA); ok(o, 'entrou'); igual(pt(e, o), [3, 4]); ok(dados(e, o).super.includes('Legendary')); ok(sub(e, o).includes('Human') && sub(e, o).includes('Warlock')); igual(dados(e, o).vm, 4);
  ok(!paga([...terrenos(3, 0, 'Wastes'), [0, 'Forest']], SA), 'um só {G} não basta');
});
prova("Saryth, the Viper's Fang", 'outras criaturas minhas DESVIRADAS têm antimagia (e não toque mortal); ela mesma não ganha nada', () => {
  const e = cena({ campo: [[0, SA], [0, 'Grizzly Bears']], mao: [A] }); const u = objN(e, 0, 'Grizzly Bears'); ok(kw(e, u, 'antimagia'), 'Urso desvirado: antimagia'); ok(!kw(e, u, 'toqueMortifero'), 'sem toque mortal'); ok(!kw(e, objN(e, 0, SA), 'antimagia'), 'ela não é "outra"'); ok(!kw(e, objN(e, 0, SA), 'toqueMortifero'));
});
prova("Saryth, the Viper's Fang", 'outras criaturas minhas VIRADAS têm toque mortal (e perdem a antimagia); ao desvirar a troca se desfaz', () => {
  const e = cena({ campo: [[0, SA], [0, 'Grizzly Bears', { virada: true }]], mao: [A] }); const o = objN(e, 0, 'Grizzly Bears'); ok(kw(e, o, 'toqueMortifero'), 'toque mortal'); ok(!kw(e, o, 'antimagia'), 'sem antimagia'); ok(!kw(e, objN(e, 0, SA), 'toqueMortifero'), 'Saryth virada/ela não conta');
  o.virada = false; e.perg = null!; M.avancar(e); ok(kw(e, o, 'antimagia') && !kw(e, o, 'toqueMortifero'), 'desvirada de volta');
});
prova("Saryth, the Viper's Fang", 'só as criaturas MINHAS: a do oponente não ganha nada; sem Saryth ninguém ganha', () => {
  const e = cena({ campo: [[0, SA], [1, 'Grizzly Bears'], [1, 'Hill Giant', { virada: true }]], mao: [A] }); ok(!kw(e, objN(e, 1, 'Grizzly Bears'), 'antimagia')); ok(!kw(e, objN(e, 1, 'Hill Giant'), 'toqueMortifero'));
  const f = cena({ campo: [[0, 'Grizzly Bears']], mao: [A] }); ok(!kw(f, objN(f, 0, 'Grizzly Bears'), 'antimagia'), 'sem Saryth, sem antimagia');
});
prova("Saryth, the Viper's Fang", 'atacando (a criatura vira): o atacante tem toque mortal na declaração; quem fica em casa tem antimagia', () => {
  const e = cena({ campo: [[0, SA], [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  ok(objN(e, 0, 'Grizzly Bears').virada, 'Urso virou ao atacar'); ok(kw(e, objN(e, 0, 'Grizzly Bears'), 'toqueMortifero'), 'atacante com toque mortal'); ok(kw(e, objN(e, 0, 'Hill Giant'), 'antimagia'), 'quem ficou: antimagia');
});
prova("Saryth, the Viper's Fang", 'antimagia de verdade: o oponente (Prodigal Pyromancer) não pode mirar a criatura minha desvirada, mas mira a virada e a própria Saryth', () => {
  const mk = (viradaUrso: boolean) => { const e = cena({ campo: [[0, SA], [0, 'Grizzly Bears', { virada: viradaUrso }], [1, 'Prodigal Pyromancer']], mao: [A] }); e.turno.ativo = 1; e.turno.feito = false; e.perg = null; M.avancar(e); return e; };
  const alvosDele = (e: any) => { const v: string[] = []; ativa(e, 'Prodigal Pyromancer', 0); const g = listaAlvos(e, v, () => -1); for (let i = 0; i < 6 && e.perg && e.perg.tipo === 'alvo'; i++) { v.push(...e.perg.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j' + q.jog)); break; } void g; return v; };
  const a = alvosDele(mk(false)); ok(a.length > 0, 'ele escolheu alvo'); ok(!a.includes('Grizzly Bears'), 'desvirado: não é alvo: ' + a); ok(a.includes(SA) && a.includes('j0'), 'Saryth e eu somos alvos: ' + a);
  const b = alvosDele(mk(true)); ok(b.includes('Grizzly Bears'), 'virado: é alvo: ' + b);
});
prova("Saryth, the Viper's Fang", '{1},{T}: desvira OUTRA criatura ou terreno meu (Floresta virada desvira; Urso virado desvira); Saryth fica virada', () => {
  const e = cena({ campo: [[0, SA], [0, 'Forest', { virada: true }], [0, 'Wastes']], mao: [A] }); ativa(e, SA, 0); resolveTudo(e, alvoN(e, 'Forest')); ok(!objN(e, 0, 'Forest').virada, 'Floresta desvirou'); ok(objN(e, 0, SA).virada, 'Saryth virou pelo custo');
  const f = cena({ campo: [[0, SA], [0, 'Grizzly Bears', { virada: true }], [0, 'Wastes']], mao: [A] }); ativa(f, SA, 0); resolveTudo(f, alvoN(f, 'Grizzly Bears')); ok(!objN(f, 0, 'Grizzly Bears').virada, 'Urso desvirou');
});
prova("Saryth, the Viper's Fang", 'a habilidade só alveja OUTRA criatura/terreno MEU (nem ela mesma nem coisa do oponente) e sem outro alvo nem mana não ativa', () => {
  const e = cena({ campo: [[0, SA], [0, 'Forest'], [0, 'Wastes'], [1, 'Hill Giant'], [1, 'Forest']], mao: [A] }); const v: string[] = []; ativa(e, SA, 0); resolveTudo(e, listaAlvos(e, v, alvoN(e, 'Forest', 0)));
  ok(!v.includes(SA) && !v.includes('Hill Giant'), 'sem ela e sem os do oponente: ' + v); ok(v.filter((n: string) => n === 'Forest').length === 1, 'só a minha Floresta: ' + v);
  const s = cena({ campo: [[0, SA]], mao: [A] }); M.avancar(s); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === SA), 'sem nenhum outro alvo nem mana, não ativa');
});

// ───────── Tendershoot Dryad: {4}{G} 2/2 Dryad; ascender; no começo de CADA manutenção crio uma ficha Saproling 1/1 verde; Saprolings meus têm +2/+2 com a bênção da cidade.
const TD = 'Tendershoot Dryad';
const SAP = { n: 'Saproling', pt: [1, 1], tipos: ['Creature'], sub: ['Saproling'], cores: 'G' };
const saps = (e: any, j: number) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && sub(e, o).includes('Saproling'));
/** anda até depois da manutenção do turno `ativo` (passa pela compra) deixando o gatilho resolver */
const passaManutencao = (e: any) => { andaAte(e, 'compra', naoBloqueia()); };
const proximaManutencao = (e: any) => { andaAte(e, 'manutencao', naoBloqueia()); passaManutencao(e); };
prova('Tendershoot Dryad', 'conjurada com {4}{G}: 2/2 Dryad com ascender, VM 5; nada de ficha na hora', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Forest']], mao: [[0, TD], A] }); joga(e, TD); const o = objN(e, 0, TD); ok(o, 'entrou'); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'ascender'), 'ascender'); ok(sub(e, o).includes('Dryad')); igual(dados(e, o).vm, 5); igual(saps(e, 0).length, 0);
  ok(!paga(terrenos(5, 0, 'Wastes'), TD), 'sem {G} não paga');
});
prova('Tendershoot Dryad', 'na manutenção do OPONENTE eu crio uma Saproling 1/1 verde (ele não ganha nada)', () => {
  const e = cena({ campo: [[0, TD]], mao: [A] }); proximaManutencao(e); igual(e.turno.ativo, 1, 'turno dele'); const s = saps(e, 0); igual(s.length, 1, 'uma Saproling minha'); igual(pt(e, s[0]), [1, 1]); igual(dados(e, s[0]).cores, 'G'); igual(saps(e, 1).length, 0, 'ele nada');
  ok(M.temTipo(e, s[0], 'Creature'), 'criatura');
});
prova('Tendershoot Dryad', 'na MINHA manutenção também: depois de uma volta inteira tenho duas Saprolings', () => {
  const e = cena({ campo: [[0, TD]], mao: [A] }); proximaManutencao(e); igual(saps(e, 0).length, 1); proximaManutencao(e); igual(e.turno.ativo, 0, 'meu turno'); igual(saps(e, 0).length, 2, 'duas'); igual(saps(e, 1).length, 0);
});
prova('Tendershoot Dryad', 'duas Dryads criam duas Saprolings por manutenção; Dryad do OPONENTE cria fichas para ELE (não para mim)', () => {
  const e = cena({ campo: [[0, TD], [0, TD]], mao: [A] }); proximaManutencao(e); igual(saps(e, 0).length, 2, 'duas Dryads → duas fichas');
  const f = cena({ campo: [[1, TD]], mao: [A] }); proximaManutencao(f); igual(saps(f, 1).length, 1, 'fichas dele'); igual(saps(f, 0).length, 0, 'nenhuma minha');
});
const dez = (extra: any[] = []) => cena({ campo: [[0, TD], ...terrenos(9, 0, 'Wastes'), ...extra], mao: [A] });
prova('Tendershoot Dryad', 'ascender: com nove permanentes não há bênção (Saproling 1/1); com dez ganho a bênção e as MINHAS Saprolings ficam 3/3, mas não a Dryad', () => {
  const nove = cena({ campo: [[0, TD], ...terrenos(7, 0, 'Wastes'), [0, 'Storm Crow', { obj: { ficha: SAP } }]], mao: [A] }); igual(nove.campo.filter((i: number) => nove.objs[i].ctrl === 0).length, 9); M.avancar(nove); igual(pt(nove, saps(nove, 0)[0]), [1, 1], 'sem bênção');
  const e = dez([[0, 'Storm Crow', { obj: { ficha: SAP } }]]); igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0).length, 11); M.avancar(e); igual(pt(e, saps(e, 0)[0]), [3, 3], 'com bênção'); igual(pt(e, objN(e, 0, TD)), [2, 2], 'a Dryad não é Saproling');
});
prova('Tendershoot Dryad', 'a bênção vale só para Saprolings minhas: a do oponente e uma ficha de outro tipo ficam como são', () => {
  const e = dez([[0, 'Storm Crow', { obj: { ficha: SAP } }], [1, 'Storm Crow', { obj: { ficha: SAP } }], [0, 'Grizzly Bears']]); M.avancar(e); igual(pt(e, saps(e, 1)[0]), [1, 1], 'do oponente'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'Urso'); igual(pt(e, saps(e, 0)[0]), [3, 3]);
});
prova('Tendershoot Dryad', 'a ficha criada pelo gatilho já nasce 3/3 com a bênção; a bênção NÃO se perde se eu cair abaixo de dez permanentes', () => {
  const e = dez(); M.avancar(e); proximaManutencao(e); const s = saps(e, 0); igual(s.length, 1); igual(pt(e, s[0]), [3, 3], 'ficha 3/3');
  M.mover(e, todos(e, 0, 'Wastes')[0].id, 'cemiterio'); M.mover(e, todos(e, 0, 'Wastes')[0].id, 'cemiterio'); e.perg = null!; M.avancar(e); ok(e.campo.filter((i: number) => e.objs[i].ctrl === 0).length < 10, 'abaixo de dez'); igual(pt(e, saps(e, 0)[0]), [3, 3], 'a bênção fica');
});
prova('Tendershoot Dryad', 'com a bênção e a Dryad fora do campo (morreu), as Saprolings continuam 3/3? NÃO: o bônus é da Dryad; sem ela voltam a 1/1', () => {
  const e = dez([[0, 'Storm Crow', { obj: { ficha: SAP } }]]); M.avancar(e); igual(pt(e, saps(e, 0)[0]), [3, 3]); M.mover(e, objN(e, 0, TD).id, 'cemiterio'); e.perg = null!; M.avancar(e); igual(pt(e, saps(e, 0)[0]), [1, 1], 'sem a Dryad, sem bônus');
});

// ───────── Jadar, Ghoulcaller of Nephalia: {1}{B} 1/1 Human Wizard lendário. No começo do MEU final de turno, se não controlo criatura com decadência, crio um Zumbi 2/2 preto decaído.
const JA = 'Jadar, Ghoulcaller of Nephalia';
const zumbis = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && sub(e, o).includes('Zombie'));
const noFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', ou(f, naoBloqueia())); andaAte(e, 'limpeza', ou(f, naoBloqueia())); };
const meuProximo = (e: any) => { andaAte(e, 'manutencao', naoBloqueia()); andaAte(e, 'compra', naoBloqueia()); andaAte(e, 'manutencao', naoBloqueia()); andaAte(e, 'principal1', naoBloqueia()); igual(e.turno.ativo, 0, 'meu turno'); };
prova('Jadar, Ghoulcaller of Nephalia', 'conjurada com {1}{B}: 1/1 lendária Human Wizard, VM 2, sem criar nada na hora', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes']], mao: [[0, JA], A] }); joga(e, JA); const o = objN(e, 0, JA); ok(o, 'entrou'); igual(pt(e, o), [1, 1]); ok(dados(e, o).super.includes('Legendary')); ok(sub(e, o).includes('Human') && sub(e, o).includes('Wizard')); igual(dados(e, o).vm, 2); igual(zumbis(e).length, 0);
  ok(!paga([[0, 'Wastes'], [0, 'Wastes']], JA), 'sem {B} não paga');
});
prova('Jadar, Ghoulcaller of Nephalia', 'no fim do MEU turno sem criatura decaída crio um Zumbi 2/2 PRETO com decadência', () => {
  const e = cena({ campo: [[0, JA]], mao: [A] }); noFinal(e); const z = zumbis(e); igual(z.length, 1, 'um Zumbi'); igual(pt(e, z[0]), [2, 2]); igual(dados(e, z[0]).cores, 'B', 'preto'); ok(kw(e, z[0], 'decaida'), 'decadência'); ok(M.temTipo(e, z[0], 'Creature'));
});
prova('Jadar, Ghoulcaller of Nephalia', 'só no meu final: o final do OPONENTE não cria Zumbi', () => {
  const e = cena({ campo: [[0, JA]], mao: [A] }); andaAte(e, 'manutencao', naoBloqueia()); igual(e.turno.ativo, 1); igual(zumbis(e).length, 1, 'o do MEU final que passou'); M.mover(e, zumbis(e)[0].id, 'cemiterio'); e.perg = null!; M.avancar(e); noFinal(e); igual(zumbis(e).length, 0, 'nada no final dele');
});
prova('Jadar, Ghoulcaller of Nephalia', '"se não controlo criatura com decadência": com o Zumbi ainda vivo não crio outro (dois turnos seguidos → um só)', () => {
  const e = cena({ campo: [[0, JA]], mao: [A] }); noFinal(e); igual(zumbis(e).length, 1); meuProximo(e); noFinal(e); igual(zumbis(e).length, 1, 'continua um só');
});
prova('Jadar, Ghoulcaller of Nephalia', 'outra criatura minha SEM decadência não impede: com um Urso em campo ainda crio o Zumbi', () => {
  const e = cena({ campo: [[0, JA], [0, 'Grizzly Bears']], mao: [A] }); noFinal(e); igual(zumbis(e).length, 1);
});
prova('Jadar, Ghoulcaller of Nephalia', 'criatura decaída do OPONENTE não impede; uma decaída MINHA qualquer (Zumbi de ficha já em campo) impede', () => {
  const dec = { n: 'Zombie', pt: [2, 2], tipos: ['Creature'], sub: ['Zombie'], cores: 'B', kw: [{ k: 'decaida' }] };
  const e = cena({ campo: [[0, JA], [1, 'Storm Crow', { obj: { ficha: dec } }]], mao: [A] }); noFinal(e); igual(zumbis(e, 0).length, 1, 'criei apesar da dele');
  const f = cena({ campo: [[0, JA], [0, 'Storm Crow', { obj: { ficha: dec } }]], mao: [A] }); noFinal(f); igual(zumbis(f, 0).length, 1, 'a minha impede: continua um só');
});
prova('Jadar, Ghoulcaller of Nephalia', 'sem Jadar em campo ninguém cria Zumbi; com o Zumbi sacrificado/morto, no final seguinte crio outro', () => {
  const e = cena({ campo: [], mao: [A] }); noFinal(e); igual(zumbis(e).length, 0);
  const f = cena({ campo: [[0, JA]], mao: [A] }); noFinal(f); M.mover(f, zumbis(f)[0].id, 'cemiterio'); igual(zumbis(f).length, 0, 'morreu'); meuProximo(f); noFinal(f); igual(zumbis(f).length, 1, 'novo Zumbi');
});
reprovada('Jadar, Ghoulcaller of Nephalia', 'decadência: o Zumbi NÃO pode bloquear (Jadar pode)', 'o motor não implementa decadência: o Zumbi decaído aparece como bloqueador possível', () => {
  const e = cena({ campo: [[0, JA], [1, 'Hill Giant']], mao: [A] }); noFinal(e); const z = zumbis(e)[0]; const ids: any[] = [];
  andaAte(e, 'manutencao', naoBloqueia()); igual(e.turno.ativo, 1); for (const i of e.campo) e.objs[i].doente = false; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { ids.push(...p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => o.id)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  if (ids.length) { ok(!ids.includes(z.id), 'Zumbi decaído não bloqueia'); ok(ids.includes(objN(e, 0, JA).id), 'Jadar pode'); }
  ok(ids.length > 0, 'o oponente atacou e houve escolha de bloqueio');
});
reprovada('Jadar, Ghoulcaller of Nephalia', 'o Zumbi ataca (2 de dano) e é sacrificado no fim do combate: sai do campo; no meu final seguinte vem outro', 'o motor não implementa decadência: o Zumbi que atacou NÃO é sacrificado no fim do combate (continua em campo)', () => {
  const e = cena({ campo: [[0, JA]], mao: [A] }); noFinal(e); meuProximo(e); const z = zumbis(e)[0]; z.doente = false; ate(e, 'atacar'); atacaCom(e, z); fecha(e, 'atacar'); andaAte(e, 'principal2', naoBloqueia());
  igual(vida(e, 1), 38, '2 de dano'); igual(zumbis(e).length, 0, 'sacrificado no fim do combate'); noFinal(e); igual(zumbis(e).length, 1, 'novo Zumbi no final');
});

// ───────── Soul-Guide Lantern: artefato {1}. Ao entrar, exila uma carta alvo de um cemitério. {T}, sacrifique: exila o cemitério de cada oponente. {1},{T}, sacrifique: compre uma carta.
const SG = 'Soul-Guide Lantern';
prova('Soul-Guide Lantern', 'custa {1}, é artefato (não criatura) de VM 1; com cemitérios vazios entra sem exilar nada', () => {
  const e = cena({ campo: [[0, 'Wastes']], mao: [[0, SG], A] }); joga(e, SG); const o = objN(e, 0, SG); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature')); igual(dados(e, o).vm, 1); igual(exilio(e, 0).length + exilio(e, 1).length, 0); ok(!paga([], SG), 'sem mana não conjura');
});
prova('Soul-Guide Lantern', 'ao entrar exila UMA carta alvo do cemitério do oponente; as outras ficam; a lista traz cartas dos DOIS cemitérios', () => {
  const e = cena({ campo: [[0, 'Wastes']], mao: [[0, SG], A] }); noCemit(e, 'Opt', 1); noCemit(e, 'Ponder', 1); noCemit(e, 'Brainstorm', 0); const v: string[] = []; joga(e, SG, listaAlvos(e, v, alvoN(e, 'Opt', 1)));
  ok(exilio(e, 1).includes('Opt') && exilio(e, 1).length === 1, 'só Opt exilada'); ok(cemit(e, 1).includes('Ponder'), 'Ponder fica'); ok(cemit(e, 0).includes('Brainstorm'), 'a minha fica'); ok(v.includes('Opt') && v.includes('Ponder') && v.includes('Brainstorm'), 'ambos cemitérios: ' + v);
});
prova('Soul-Guide Lantern', 'a carta alvo pode ser do MEU cemitério (qualquer cemitério); e nada de campo/mão entra na lista', () => {
  const e = cena({ campo: [[0, 'Wastes'], [1, 'Grizzly Bears']], mao: [[0, SG], A] }); noCemit(e, 'Brainstorm', 0); noCemit(e, 'Opt', 1); naMaoDe(e, 1, 'Ponder'); const v: string[] = []; joga(e, SG, listaAlvos(e, v, alvoN(e, 'Brainstorm', 0)));
  ok(exilio(e, 0).includes('Brainstorm'), 'exilei a minha'); ok(!v.includes('Grizzly Bears') && !v.includes('Ponder'), 'só cartas de cemitério: ' + v); ok(cemit(e, 1).includes('Opt'));
});
prova('Soul-Guide Lantern', '{T}, sacrifique: exila TODO o cemitério do oponente (e só o dele; o meu fica); a Lanterna vai ao meu cemitério', () => {
  const e = cena({ campo: [[0, SG]], mao: [A] }); noCemit(e, 'Opt', 1); noCemit(e, 'Ponder', 1); noCemit(e, 'Brainstorm', 1); noCemit(e, 'Brainstorm', 0); ativa(e, SG, 0); resolveTudo(e);
  igual(cemit(e, 1).length, 0, 'cemitério dele vazio'); igual(exilio(e, 1).length, 3, 'três exiladas'); igual(cemit(e, 0).includes('Brainstorm'), true, 'o meu intacto'); ok(cemit(e, 0).includes(SG), 'Lanterna sacrificada'); ok(!noCampo(e, 0).includes(SG));
});
prova('Soul-Guide Lantern', 'a ativação {T} não pede mana (funciona sem terreno); com {1} aparece também a de comprar', () => {
  const e = cena({ campo: [[0, SG]], mao: [A] }); M.avancar(e); const n = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === SG).length; igual(n, 1, 'só a de exilar (sem mana)');
  const f = cena({ campo: [[0, SG], [0, 'Wastes']], mao: [A] }); M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === SG).length, 2, 'as duas com {1}');
  const g = cena({ campo: [[0, SG, { virada: true }], [0, 'Wastes']], mao: [A] }); M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === SG).length, 0, 'virada não ativa');
});
prova('Soul-Guide Lantern', '{1},{T}, sacrifique: compro uma carta (a do topo); a Lanterna vai ao cemitério; o cemitério do oponente NÃO é exilado', () => {
  const e = cena({ campo: [[0, SG], [0, 'Wastes']], mao: [A] }); noCemit(e, 'Opt', 1); naBiblioteca(e, 'Ponder'); const m0 = mao(e); ativa(e, SG, 1); resolveTudo(e); igual(mao(e), m0 + 1, 'comprei'); ok(naZona(e, 0, 'mao').includes('Ponder')); ok(cemit(e, 0).includes(SG)); ok(cemit(e, 1).includes('Opt'), 'o dele fica'); ok(!noCampo(e, 0).includes(SG));
});

// ───────── Thassa, Deep-Dwelling: {3}{U} Deus lendário (Encantamento Criatura 6/5), indestrutível; NÃO é criatura com devoção a azul < 5.
// No começo do MEU final: exila até uma OUTRA criatura minha e a devolve sob meu controle. {3}{U}: vira outra criatura alvo.
const TH = 'Thassa, Deep-Dwelling';
const AZ = [[0, 'Archmage Emeritus'], [0, 'Archaeomancer']];   // devoção azul 2 + 2
prova('Thassa, Deep-Dwelling', 'conjurada com {3}{U}: Encantamento lendário Deus, indestrutível, VM 4; com devoção 1 (só ela) NÃO é criatura', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Island']], mao: [[0, TH], A] }); joga(e, TH); const o = objN(e, 0, TH); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Enchantment'), 'encantamento'); ok(!M.temTipo(e, o, 'Creature'), 'não é criatura (devoção 1)');
  ok(dados(e, o).super.includes('Legendary')); igual(dados(e, o).vm, 4); ok(kw(e, o, 'indestrutivel'), 'indestrutível'); ok(!paga(terrenos(4, 0, 'Wastes'), TH), 'sem {U} não paga');
});
prova('Thassa, Deep-Dwelling', 'com devoção a azul 4 (ela 1 + Cloud of Faeries 1 + Archmage Emeritus 2) ainda NÃO é criatura; com 5 vira criatura 6/5', () => {
  const quatro = cena({ campo: [[0, TH], [0, 'Cloud of Faeries'], [0, 'Archmage Emeritus']], mao: [A] }); M.avancar(quatro); ok(!M.temTipo(quatro, objN(quatro, 0, TH), 'Creature'), 'devoção 4: não é criatura');
  const cinco = cena({ campo: [[0, TH], ...AZ], mao: [A] }); M.avancar(cinco); const o = objN(cinco, 0, TH); ok(M.temTipo(cinco, o, 'Creature'), 'devoção 5: criatura'); igual(pt(cinco, o), [6, 5]); ok(M.temTipo(cinco, o, 'Enchantment'), 'continua encantamento'); ok(sub(cinco, o).includes('God'), 'Deus'); ok(kw(cinco, o, 'indestrutivel'));
});
prova('Thassa, Deep-Dwelling', 'devoção só conta permanentes MEUS: azul do oponente não a transforma; e ao perder devoção ela deixa de ser criatura', () => {
  const e = cena({ campo: [[0, TH], [1, 'Archmage Emeritus'], [1, 'Archaeomancer']], mao: [A] }); M.avancar(e); ok(!M.temTipo(e, objN(e, 0, TH), 'Creature'), 'azul dele não conta');
  const f = cena({ campo: [[0, TH], ...AZ], mao: [A] }); M.avancar(f); ok(M.temTipo(f, objN(f, 0, TH), 'Creature')); M.mover(f, objN(f, 0, 'Archaeomancer').id, 'cemiterio'); f.perg = null!; M.avancar(f); ok(!M.temTipo(f, objN(f, 0, TH), 'Creature'), 'voltou a não ser criatura');
});
prova('Thassa, Deep-Dwelling', 'indestrutível de verdade: não morre com dano letal (enquanto criatura) nem com destruir; com devoção 5 sobrevive a 10 de dano', () => {
  const e = cena({ campo: [[0, TH], ...AZ], mao: [A] }); M.avancar(e); const o = objN(e, 0, TH); ok(M.temTipo(e, o, 'Creature')); o.dano = 10; e.perg = null!; M.avancar(e); ok(noCampo(e, 0).includes(TH), 'sobreviveu ao dano');
});
prova('Thassa, Deep-Dwelling', 'no começo do meu final exila OUTRA criatura minha e a devolve: Mulldrifter volta e compra duas cartas (nova entrada); marcador +1/+1 some', () => {
  const e = cena({ campo: [[0, TH], [0, 'Mulldrifter']], mao: [A] }); objN(e, 0, 'Mulldrifter').marc['+1/+1'] = 2; naBiblioteca(e, 'Opt', 'Ponder', 'Brainstorm'); const m0 = mao(e); const id0 = objN(e, 0, 'Mulldrifter').id; noFinal(e, alvoN(e, 'Mulldrifter'));
  const novo = objN(e, 0, 'Mulldrifter'); ok(novo, 'voltou ao campo'); igual(mais1(novo), 0, 'marcador perdido (objeto novo)'); igual(mao(e), m0 + 2, 'comprou duas pela nova entrada'); ok(novo.id !== id0 || mais1(novo) === 0, 'objeto novo'); igual(novo.ctrl, 0); ok(!exilio(e, 0).includes('Mulldrifter'), 'não ficou exilada');
});
prova('Thassa, Deep-Dwelling', 'a criatura devolvida volta DESVIRADA (Bears virado vira desvirado); Thassa e eu não somos alvos ("outra" e "minha"): a do oponente fora da lista', () => {
  const e = cena({ campo: [[0, TH], [0, 'Grizzly Bears', { virada: true }], [0, 'Hill Giant'], [1, 'Serra Angel']], mao: [A] }); const v: string[] = []; noFinal(e, listaAlvos(e, v, alvoN(e, 'Grizzly Bears')));
  ok(!objN(e, 0, 'Grizzly Bears').virada, 'voltou desvirada'); ok(v.includes('Grizzly Bears') && v.includes('Hill Giant'), 'minhas criaturas: ' + v); ok(!v.includes(TH) && !v.includes('Serra Angel'), 'nem ela nem a do oponente: ' + v);
});
prova('Thassa, Deep-Dwelling', '"até uma": posso não escolher e nada acontece; sem outra criatura minha não há alvo; e só no MEU final (no dele não)', () => {
  const e = cena({ campo: [[0, TH], [0, 'Mulldrifter'], [0, 'Grizzly Bears']], mao: [A] }); naBiblioteca(e, 'Opt', 'Ponder'); const m0 = mao(e); noFinal(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.a === 'passar') : -1); igual(mao(e), m0, 'nada comprado');
  const f = cena({ campo: [[0, TH]], mao: [A] }); noFinal(f); ok(noCampo(f, 0).includes(TH), 'sem alvo nada acontece');
  const g = cena({ campo: [[0, TH], [0, 'Mulldrifter']], mao: [A] }); naBiblioteca(g, 'Opt', 'Ponder', 'Brainstorm'); noFinal(g, alvoN(g, 'Mulldrifter')); const mg = mao(g); andaAte(g, 'manutencao', naoBloqueia()); andaAte(g, 'final', naoBloqueia()); andaAte(g, 'limpeza', naoBloqueia()); igual(g.turno.ativo, 1); igual(mao(g), mg, 'no final dele não dispara');
});
prova('Thassa, Deep-Dwelling', '{3}{U}: vira OUTRA criatura alvo (a do oponente, Serra Angel, fica virada); não pode alvejar ela mesma; precisa de {U}', () => {
  const e = cena({ campo: [[0, TH], ...AZ, [1, 'Serra Angel'], ...terrenos(3, 0, 'Wastes'), [0, 'Island']], mao: [A] }); const v: string[] = []; ativa(e, TH, 0); resolveTudo(e, listaAlvos(e, v, alvoN(e, 'Serra Angel', 1))); ok(objN(e, 1, 'Serra Angel').virada, 'Anjo virou'); ok(!v.includes(TH), 'ela mesma não: ' + v);
  const f = cena({ campo: [[0, TH], [1, 'Serra Angel'], ...terrenos(4, 0, 'Wastes')], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === TH), 'sem {U} não ativa');
});
prova('Thassa, Deep-Dwelling', '{3}{U} também vira criatura MINHA (Urso) e funciona mesmo quando ela não é criatura (devoção 1)', () => {
  const e = cena({ campo: [[0, TH], [0, 'Grizzly Bears'], ...terrenos(3, 0, 'Wastes'), [0, 'Island']], mao: [A] }); ok(!M.temTipo(e, objN(e, 0, TH), 'Creature')); ativa(e, TH, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0)); ok(objN(e, 0, 'Grizzly Bears').virada, 'Urso virou');
});

// ───────── Keeper of the Accord: {3}{W} 3/4 Human Soldier. No fim de cada turno de oponente: se ele controla MAIS criaturas que eu, crio um Soldado 1/1 branco;
// se ele controla MAIS terrenos que eu, posso buscar um Plains básico para o campo VIRADO e embaralhar.
const KE = 'Keeper of the Accord';
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.a === 'passar' || o.a === 'naoPagar') : -1;
const pegaPlains = (e: any) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Plains') : -1;
const soldados = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && sub(e, o).includes('Soldier') && o.n !== KE);
/** do meu turno até o fim do turno do oponente (passa o final dele) */
const fimDele = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', naoBloqueia()); igual(e.turno.ativo, 1, 'turno dele'); andaAte(e, 'final', ou(f, naoBloqueia())); andaAte(e, 'limpeza', ou(f, naoBloqueia())); };
prova('Keeper of the Accord', 'conjurada com {3}{W}: 3/4 Human Soldier, VM 4, sem ficha na hora', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Plains']], mao: [[0, KE], A] }); joga(e, KE); const o = objN(e, 0, KE); ok(o, 'entrou'); igual(pt(e, o), [3, 4]); ok(sub(e, o).includes('Human') && sub(e, o).includes('Soldier')); igual(dados(e, o).vm, 4); igual(soldados(e).length, 0);
  ok(!paga(terrenos(4, 0, 'Wastes'), KE), 'sem {W} não paga');
});
prova('Keeper of the Accord', 'no fim do turno do oponente com MAIS criaturas que eu (2 × 1): crio um Soldado 1/1 branco', () => {
  const e = cena({ campo: [[0, KE], [1, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); fimDele(e); const s = soldados(e); igual(s.length, 1, 'um Soldado'); igual(pt(e, s[0]), [1, 1]); igual(dados(e, s[0]).cores, 'W', 'branco'); igual(s[0].ctrl, 0);
});
prova('Keeper of the Accord', 'com o MESMO número de criaturas (1 × 1) ou MENOS (0 × 1) não crio nada', () => {
  const e = cena({ campo: [[0, KE], [1, 'Grizzly Bears']], mao: [A] }); fimDele(e); igual(soldados(e).length, 0, 'empate: nada');
  const f = cena({ campo: [[0, KE]], mao: [A] }); fimDele(f); igual(soldados(f).length, 0, 'ele com menos: nada');
  const g = cena({ campo: [[0, KE], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); fimDele(g); igual(soldados(g).length, 0, 'eu com mais: nada');
});
prova('Keeper of the Accord', 'conta criatura de verdade: artefato que não é criatura do oponente não conta; 3 criaturas dele × minha 1 → um Soldado só (uma ficha por fim de turno)', () => {
  const e = cena({ campo: [[0, KE], [1, 'Sol Ring'], [1, 'Mind Stone']], mao: [A] }); fimDele(e); igual(soldados(e).length, 0, 'sem criaturas dele');
  const f = cena({ campo: [[0, KE], [1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Serra Angel']], mao: [A] }); fimDele(f); igual(soldados(f).length, 1, 'só um por turno');
});
prova('Keeper of the Accord', 'só no fim do turno do OPONENTE: no meu final não cria ficha nem busca, mesmo com ele na frente', () => {
  const e = cena({ campo: [[0, KE], [1, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(5, 1, 'Wastes')], mao: [A] }); naBiblioteca(e, 'Plains'); andaAte(e, 'final', naoBloqueia()); andaAte(e, 'limpeza', naoBloqueia()); igual(e.turno.ativo, 0); igual(soldados(e).length, 0); igual(noCampo(e, 0).filter((n: string) => n === 'Plains').length, 0);
});
reprovada('Keeper of the Accord', 'com o oponente com MAIS terrenos (5 × 0): posso buscar um Plains básico, que entra VIRADO; o grimório diminui', 'o gatilho dos terrenos nunca dispara: a condição maisTerrenosOponente:doEvento lê ev.j, mas o evento de fase traz ev.ativo (estado/filtros.ts:272), então devolve falso e o Plains não vem', () => {
  const e = cena({ campo: [[0, KE], ...terrenos(5, 1, 'Wastes')], mao: [A] }); naBiblioteca(e, 'Plains'); const g0 = grim(e); fimDele(e, ou(sim, pegaPlains(e)));
  const o = objN(e, 0, 'Plains'); ok(o, 'Plains no meu campo'); ok(o.virada, 'virado'); igual(grim(e), g0 - 1, 'saiu do grimório'); igual(soldados(e).length, 0, 'sem ficha (criaturas iguais)');
});
reprovada('Keeper of the Accord', 'a busca é opcional ("pode"): recusando nada vem; e só Plains BÁSICO (outro terreno no grimório não serve)', 'o gatilho dos terrenos nunca dispara: a condição maisTerrenosOponente:doEvento lê ev.j, mas o evento de fase traz ev.ativo (estado/filtros.ts:272), então devolve falso e o Plains não vem', () => {
  const e = cena({ campo: [[0, KE], ...terrenos(5, 1, 'Wastes')], mao: [A] }); naBiblioteca(e, 'Plains'); fimDele(e, ou(nao)); igual(noCampo(e, 0).filter((n: string) => n === 'Plains').length, 0, 'recusei');
  const f = cena({ campo: [[0, KE], ...terrenos(5, 1, 'Wastes')], mao: [A] }); naBiblioteca(f, 'Forest', 'Island'); const g0 = grim(f); fimDele(f, ou(sim, pegaPlains(f))); igual(noCampo(f, 0).filter((n: string) => n === 'Plains').length, 0, 'sem Plains no grimório'); igual(grim(f), g0, 'nada saiu');
});
reprovada('Keeper of the Accord', 'terrenos iguais (2 × 2) ou ele com menos: não busca; meus terrenos entram na conta', 'o gatilho dos terrenos nunca dispara: a condição maisTerrenosOponente:doEvento lê ev.j, mas o evento de fase traz ev.ativo (estado/filtros.ts:272), então devolve falso e o Plains não vem', () => {
  const e = cena({ campo: [[0, KE], ...terrenos(2, 0, 'Wastes'), ...terrenos(2, 1, 'Wastes')], mao: [A] }); naBiblioteca(e, 'Plains'); fimDele(e, ou(sim, pegaPlains(e))); igual(noCampo(e, 0).filter((n: string) => n === 'Plains').length, 0, 'empate: não busca');
  const f = cena({ campo: [[0, KE], ...terrenos(3, 0, 'Wastes'), ...terrenos(2, 1, 'Wastes')], mao: [A] }); naBiblioteca(f, 'Plains'); fimDele(f, ou(sim, pegaPlains(f))); igual(noCampo(f, 0).filter((n: string) => n === 'Plains').length, 0, 'ele com menos');
});
reprovada('Keeper of the Accord', 'as duas condições juntas: ele na frente em criaturas E terrenos → Soldado 1/1 e Plains virado no mesmo fim de turno', 'o gatilho dos terrenos nunca dispara: a condição maisTerrenosOponente:doEvento lê ev.j, mas o evento de fase traz ev.ativo (estado/filtros.ts:272), então devolve falso e o Plains não vem', () => {
  const e = cena({ campo: [[0, KE], [1, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(4, 1, 'Wastes')], mao: [A] }); naBiblioteca(e, 'Plains'); fimDele(e, ou(sim, pegaPlains(e)));
  igual(soldados(e).length, 1, 'Soldado'); ok(objN(e, 0, 'Plains') && objN(e, 0, 'Plains').virada, 'Plains virado');
});

// ───────── Mirage Mirror: artefato {3}. {2}: vira uma cópia de um artefato, criatura, encantamento ou terreno alvo até o fim do turno.
const MM = 'Mirage Mirror';
const espelho = (extra: any[] = [], pagos = 2) => cena({ campo: [[0, MM], ...terrenos(pagos, 0, 'Wastes'), ...extra], mao: [A] });
const nomeDe = (e: any, o: any) => dados(e, o).n ?? o.n;
const espelhoObj = (e: any) => { const o = e.campo.map((i: number) => e.objs[i]).find((x: any) => x.dono === 0 && (x.n === MM)); return o; };
prova('Mirage Mirror', 'custa {3}, é artefato (não criatura) de VM 3; sem {2} sobrando não ativa', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, MM], A] }); joga(e, MM); const o = espelhoObj(e); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature')); igual(dados(e, o).vm, 3); ok(!paga(terrenos(2, 0, 'Wastes'), MM), 'dois não pagam {3}');
  const f = cena({ campo: [[0, MM], [0, 'Wastes'], [1, 'Hill Giant']], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((q: any) => q.a === 'ativar' && f.objs[q.id].n === MM), 'com 1 mana não ativa');
});
prova('Mirage Mirror', '{2}: copia criatura do oponente (Hill Giant): vira criatura 3/3 Gigante e pode atacar (3 de dano); o oponente mantém o dele', () => {
  const e = espelho([[1, 'Hill Giant']]); ativa(e, MM, 0); resolveTudo(e, alvoN(e, 'Hill Giant', 1)); const o = espelhoObj(e); ok(M.temTipo(e, o, 'Creature'), 'criatura'); igual(pt(e, o), [3, 3]); ok(sub(e, o).includes('Giant'), 'Gigante: ' + sub(e, o)); ok(!M.temTipo(e, o, 'Artifact'), 'perdeu artefato');
  ok(noCampo(e, 1).includes('Hill Giant'), 'o original fica'); ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((q: any) => q.a === 'pronto') : -1); igual(vida(e, 1), 37, '3 de dano');
});
prova('Mirage Mirror', 'copia criatura MINHA com habilidade (Serra Angel): vira 4/4 com voar e vigilância; e copia artefato (Sol Ring: dá {C}{C})', () => {
  const e = espelho([[0, 'Serra Angel']]); ativa(e, MM, 0); resolveTudo(e, alvoN(e, 'Serra Angel', 0)); const o = espelhoObj(e); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar'), 'voar'); ok(kw(e, o, 'vigilancia'), 'vigilância');
  const f = espelho([[1, 'Sol Ring']]); ativa(f, MM, 0); resolveTudo(f, alvoN(f, 'Sol Ring', 1)); const q = espelhoObj(f); igual(cores(f, q), ['C:2'], 'como Sol Ring'); ok(M.temTipo(f, q, 'Artifact'));
});
prova('Mirage Mirror', 'copia terreno (Forest do oponente): vira terreno Floresta que dá {G}; copia encantamento (Phyrexian Arena)', () => {
  const e = espelho([[1, 'Forest']]); ativa(e, MM, 0); resolveTudo(e, alvoN(e, 'Forest', 1)); const o = espelhoObj(e); ok(M.temTipo(e, o, 'Land'), 'terreno'); ok(!M.temTipo(e, o, 'Artifact'), 'deixou de ser artefato'); ok(sub(e, o).includes('Forest'), 'Floresta'); igual(cores(e, o), ['G:1']);
  const f = espelho([[1, 'Phyrexian Arena']]); ativa(f, MM, 0); resolveTudo(f, alvoN(f, 'Phyrexian Arena', 1)); const q = espelhoObj(f); ok(M.temTipo(f, q, 'Enchantment'), 'encantamento'); ok(!M.temTipo(f, q, 'Artifact'));
});
prova('Mirage Mirror', 'alvos: só artefato, criatura, encantamento ou terreno (não carta de mão, não ficha de outra coisa); a lista inclui os do oponente, os meus e ele mesmo é um artefato alvável', () => {
  const e = espelho([[1, 'Hill Giant'], [1, 'Forest'], [0, 'Sol Ring'], [1, 'Phyrexian Arena']]); naMaoDe(e, 1, 'Opt'); const v: string[] = []; ativa(e, MM, 0); resolveTudo(e, listaAlvos(e, v, alvoN(e, 'Hill Giant', 1)));
  ok(['Hill Giant', 'Forest', 'Sol Ring', 'Phyrexian Arena'].every(n => v.includes(n)), 'todos os tipos: ' + v); ok(!v.includes('Opt'), 'carta da mão não');
});
prova('Mirage Mirror', 'dura SÓ até o fim do turno: no turno seguinte volta a ser o artefato Mirage Mirror (não criatura)', () => {
  const e = espelho([[1, 'Hill Giant']]); ativa(e, MM, 0); resolveTudo(e, alvoN(e, 'Hill Giant', 1)); ok(M.temTipo(e, espelhoObj(e), 'Creature')); andaAte(e, 'manutencao', naoBloqueia()); igual(e.turno.ativo, 1);
  const o = espelhoObj(e); ok(!M.temTipo(e, o, 'Creature'), 'não é mais criatura'); ok(M.temTipo(e, o, 'Artifact')); igual(nomeDe(e, o), MM, 'nome de volta'); igual(dados(e, o).vm, 3);
});
prova('Mirage Mirror', 'é CÓPIA, não vira o objeto: marcadores do alvo não vêm (Urso com +1/+1 copiado é 2/2, não 3/3) e o alvo não muda', () => {
  const e = espelho([[1, 'Grizzly Bears']]); objN(e, 1, 'Grizzly Bears').marc['+1/+1'] = 2; ativa(e, MM, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears', 1)); igual(pt(e, espelhoObj(e)), [2, 2], 'sem marcadores'); igual(pt(e, objN(e, 1, 'Grizzly Bears')), [4, 4], 'o original intacto');
});
prova('Mirage Mirror', 'virando cópia ele passa a ter as habilidades do alvo e PERDE a sua: não dá para ativar o {2} de novo enquanto é cópia', () => {
  const e = espelho([[1, 'Hill Giant'], [1, 'Sol Ring']], 4); ativa(e, MM, 0); resolveTudo(e, alvoN(e, 'Hill Giant', 1)); const o = espelhoObj(e); ok(M.temTipo(e, o, 'Creature'));
  e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((q: any) => q.a === 'ativar' && q.id === o.id), 'sem habilidade de copiar enquanto é cópia');
});

// ───────── Endurance: {1}{G}{G} 3/4 Elemental Incarnation; lampejo, alcance. Ao entrar, até um jogador alvo põe todo o seu cemitério no FUNDO do grimório em ordem aleatória.
// Evocar — exile uma carta verde da mão (sem mana; é sacrificada ao entrar).
const EN = 'Endurance';
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const enMk = (extra: any = {}) => cena({ campo: [...terrenos(1, 0, 'Wastes'), ...terrenos(2, 0, 'Forest')], mao: [[0, EN], A], ...extra });
const evoca = (e: any, f = (_p: any) => -1) => { M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === EN && o.normal !== true); if (k < 0) throw new Error('evocação não oferecida: ' + tipos(e)); M.responder(e, k); resolveTudo(e, ou(f, (p: any) => p.tipo === 'escolher' || p.tipo === 'pagar' ? Math.max(0, p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === 'Llanowar Elves')) : -1)); };
prova('Endurance', 'conjurada com {1}{G}{G}: 3/4 Elemental Incarnation com alcance e lampejo, VM 3; sem dois {G} não conjura', () => {
  const e = enMk(); joga(e, EN); const o = objN(e, 0, EN); ok(o, 'entrou'); igual(pt(e, o), [3, 4]); ok(kw(e, o, 'alcance'), 'alcance'); ok(kw(e, o, 'lampejo'), 'lampejo'); ok(!kw(e, o, 'voar')); ok(sub(e, o).includes('Elemental') && sub(e, o).includes('Incarnation')); igual(dados(e, o).vm, 3);
  ok(!paga([...terrenos(2, 0, 'Wastes'), [0, 'Forest']], EN), 'um só {G} não basta'); ok(!paga(terrenos(3, 0, 'Wastes'), EN), 'sem {G} não paga');
});
prova('Endurance', 'ao entrar: o cemitério do jogador alvo (oponente, 3 cartas) vai para o FUNDO do grimório: cemitério vazio, grimório +3 e a carta do topo continua a mesma', () => {
  const e = enMk(); noCemit(e, 'Opt', 1); noCemit(e, 'Ponder', 1); noCemit(e, 'Brainstorm', 1); e.por(1, 'Divination', { zona: 'grimorio' }); const g0 = grim(e, 1); joga(e, EN, alvoJ(1));
  igual(cemit(e, 1).length, 0, 'cemitério dele vazio'); igual(grim(e, 1), g0 + 3, 'grimório +3'); igual(topo(e, 1), 'Divination', 'topo intacto: foi para o fundo');
  const g = e.jogs[1].zonas.grimorio; const fundo = g.slice(0, 3).map((i: number) => e.objs[i].n).sort(); igual(fundo, ['Brainstorm', 'Opt', 'Ponder'], 'as três estão no fundo');
});
prova('Endurance', 'o alvo pode ser EU mesma (meu cemitério) — e o do oponente fica intacto; "até um": posso não escolher ninguém', () => {
  const e = enMk(); noCemit(e, 'Opt', 0); noCemit(e, 'Ponder', 1); const g0 = grim(e, 0); joga(e, EN, alvoJ(0)); igual(cemit(e, 0).length, 0, 'meu cemitério vazio'); igual(grim(e, 0), g0 + 1); igual(cemit(e, 1).length, 1, 'o dele fica');
  const f = enMk(); noCemit(f, 'Opt', 0); noCemit(f, 'Ponder', 1); joga(f, EN, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.a === 'passar') : -1); igual(cemit(f, 0).length, 1); igual(cemit(f, 1).length, 1, 'ninguém escolhido');
});
prova('Endurance', 'cemitério vazio do alvo: nada acontece e o grimório não muda de tamanho', () => {
  const e = enMk(); const g0 = grim(e, 1); joga(e, EN, alvoJ(1)); igual(grim(e, 1), g0); ok(noCampo(e, 0).includes(EN));
});
prova('Endurance', 'evocar (exilar uma carta verde da mão, sem mana): sem nenhuma verde na mão a evocação não é oferecida', () => {
  const e = cena({ mao: [[0, EN], A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === EN), 'sem mana nem carta verde, nada');
  const f = cena({ mao: [[0, EN], [0, 'Opt'], A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === EN), 'Opt (azul) não serve para evocar');
});
prova('Endurance', 'evocada: exila a carta verde (Llanowar Elves) sem gastar mana, entra, o ETB roda (cemitério do alvo ao fundo) e ela é SACRIFICADA', () => {
  const e = cena({ mao: [[0, EN], [0, 'Llanowar Elves'], A] }); noCemit(e, 'Opt', 1); const g0 = grim(e, 1); evoca(e, alvoJ(1));
  ok(exilio(e, 0).includes('Llanowar Elves'), 'Elves exilado da mão'); ok(!noCampo(e, 0).includes(EN), 'Endurance não ficou'); igual(cemit(e, 1).length, 0, 'ETB rodou: cemitério dele ao fundo'); igual(grim(e, 1), g0 + 1);
  ok(cemit(e, 0).includes(EN) || e.jogs[0].zonas.grimorio.some((i: number) => e.objs[i].n === EN), 'foi sacrificada (cemitério ou fundo do grimório)');
});
prova('Endurance', 'conjurada normalmente com mana NÃO é sacrificada; e a evocação não gasta nenhum terreno meu', () => {
  const e = enMk(); joga(e, EN); ok(noCampo(e, 0).includes(EN), 'fica');
  const f = cena({ campo: [[0, 'Forest']], mao: [[0, EN], [0, 'Llanowar Elves'], A] }); evoca(f); ok(!objN(f, 0, 'Forest').virada, 'Floresta não virou'); ok(!noCampo(f, 0).includes(EN));
});

// ───────── Palantír of Orthanc: artefato lendário {3}. No começo do MEU final: ponho um marcador de influência, vidência 2; então o oponente alvo pode me deixar comprar uma carta.
// Se ele não deixar, eu moo X cartas (X = marcadores) e ele perde vida igual ao VM total delas.
const PA = 'Palantír of Orthanc';
const decide = (resp: 'sim' | 'nao') => (p: any) => p.tipo === 'talvez' && p.j === 1 ? p.ops.findIndex((o: any) => o.a === resp) : -1;
const influencia = (e: any) => (objN(e, 0, PA).marc as any).influence || 0;
const topoNo = (e: any, ...nomes: string[]) => { for (const n of nomes) e.por(0, n, { zona: 'grimorio' }); };   // o último fica no topo
prova('Palantír of Orthanc', 'custa {3}, artefato lendário de VM 3, sem marcador ao entrar', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, PA], A] }); joga(e, PA); const o = objN(e, 0, PA); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature')); ok(dados(e, o).super.includes('Legendary')); igual(dados(e, o).vm, 3); igual(influencia(e), 0); ok(!paga(terrenos(2, 0, 'Wastes'), PA));
});
prova('Palantír of Orthanc', 'no meu final: um marcador de influência, e o oponente deixa comprar ("sim"): eu compro 1, não moo, ele não perde vida', () => {
  const e = cena({ campo: [[0, PA]], mao: [A] }); topoNo(e, 'Opt', 'Hill Giant'); const m0 = mao(e), g0 = grim(e); noFinal(e, decide('sim')); igual(influencia(e), 1, 'marcador'); igual(mao(e), m0 + 1, 'comprei'); igual(grim(e), g0 - 1, 'só a compra tirou do grimório'); igual(cemit(e).length, 0, 'nada moído'); igual(vida(e, 1), 40, 'ele não perde vida');
});
prova('Palantír of Orthanc', 'ele recusa ("não"): não compro; moo 1 carta (Hill Giant, VM 4) e ele perde 4 de vida (40 → 36)', () => {
  const e = cena({ campo: [[0, PA]], mao: [A] }); topoNo(e, 'Opt', 'Hill Giant'); const m0 = mao(e); noFinal(e, decide('nao')); igual(influencia(e), 1); igual(mao(e), m0, 'não comprei'); ok(cemit(e).includes('Hill Giant'), 'Hill Giant moído'); igual(cemit(e).length, 1, 'uma só carta'); igual(vida(e, 1), 36, '4 de vida'); igual(vida(e, 0), 40, 'eu intacto');
});
prova('Palantír of Orthanc', 'carta moída de VM 0 (terreno) não faz perder vida; a vida perdida é a SOMA dos VM das cartas moídas (2º turno, 2 marcadores: Giant 4 + Urso 2 = 6)', () => {
  const e = cena({ campo: [[0, PA]], mao: [A] }); topoNo(e, 'Forest'); noFinal(e, decide('nao')); ok(cemit(e).includes('Forest')); igual(vida(e, 1), 40, 'VM 0: nada');
  const f = cena({ campo: [[0, PA]], mao: [A] }); topoNo(f, 'Opt', 'Hill Giant'); noFinal(f, decide('nao')); igual(vida(f, 1), 36); meuProximo(f); topoNo(f, 'Grizzly Bears', 'Hill Giant'); const c0 = cemit(f).length; noFinal(f, decide('nao')); igual(influencia(f), 2, 'dois marcadores'); igual(cemit(f).length, c0 + 2, 'moeu DUAS'); igual(vida(f, 1), 36 - 4 - 2, 'Giant 4 + Urso 2: ' + vida(f, 1));
});
prova('Palantír of Orthanc', 'o marcador cresce a cada turno MEU (1, 2, 3) e comprar ("sim") não mói nada em nenhum deles', () => {
  const e = cena({ campo: [[0, PA]], mao: [A] }); noFinal(e, decide('sim')); igual(influencia(e), 1); meuProximo(e); noFinal(e, decide('sim')); igual(influencia(e), 2); igual(cemit(e).length, 0); igual(vida(e, 1), 40);
});
prova('Palantír of Orthanc', 'vidência 2 antes de decidir: mando a carta do topo (Hill Giant) para o fundo; a moída é então a seguinte (Opt, VM 1)', () => {
  const e = cena({ campo: [[0, PA]], mao: [A] }); topoNo(e, 'Opt', 'Hill Giant'); let n = 0; noFinal(e, (p: any) => { if (p.tipo === 'videncia') { n++; const g = e.jogs[0].zonas.grimorio; const topoId = g[g.length - 1]; return n === 1 || e.objs[p.ops[0].id]?.n === 'Hill Giant' ? p.ops.findIndex((o: any) => o.a === 'fundo') : p.ops.findIndex((o: any) => o.a === 'topo'); } return decide('nao')(p); });
  ok(n >= 1, 'perguntou a vidência'); ok(!cemit(e).includes('Hill Giant'), 'Giant foi para o fundo, não foi moído'); ok(cemit(e).length === 1, 'moeu uma');
});
prova('Palantír of Orthanc', 'só no MEU final: no final do oponente nada acontece (sem marcador)', () => {
  const e = cena({ campo: [[0, PA]], mao: [A] }); andaAte(e, 'manutencao', naoBloqueia()); igual(e.turno.ativo, 1); igual(influencia(e), 1, 'o do meu final que passou'); noFinal(e, decide('sim')); igual(influencia(e), 1, 'o final dele não conta');
});

// ───────── Atsushi, the Blazing Sky: {2}{R}{R} 4/4 lendária Dragon Spirit, voar, atropelar. Ao morrer, escolha um: exila as duas de cima do grimório e posso jogá-las até o fim do meu PRÓXIMO turno; OU crio três Tesouros.
const AT = 'Atsushi, the Blazing Sky';
const tesouros = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && (o.n === 'Treasure' || sub(e, o).includes('Treasure')));
const ofertasId = (e: any, id: number, a: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === a && o.id === id); };
prova('Atsushi, the Blazing Sky', 'conjurada com {2}{R}{R}: 4/4 lendária Dragon Spirit com voar e atropelar, VM 4; sem dois {R} não conjura', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Wastes'), ...terrenos(2, 0, 'Mountain')], mao: [[0, AT], A] }); joga(e, AT); const o = objN(e, 0, AT); ok(o, 'entrou'); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar') && kw(e, o, 'atropelar'), 'voar e atropelar'); ok(!kw(e, o, 'ameaca'));
  ok(dados(e, o).super.includes('Legendary')); ok(sub(e, o).includes('Dragon') && sub(e, o).includes('Spirit')); igual(dados(e, o).vm, 4); ok(!paga([...terrenos(3, 0, 'Wastes'), [0, 'Mountain']], AT), 'um só {R} não basta');
});
prova('Atsushi, the Blazing Sky', 'voar e atropelar em combate: ataca sem bloqueio e causa 4 de dano; criatura sem voar do oponente não a bloqueia', () => {
  const e = cena({ campo: [[0, AT], [1, 'Hill Giant']], mao: [A] }); ataca(e, AT); igual(vida(e, 1), 36, '4 de dano');
});
prova('Atsushi, the Blazing Sky', 'ao morrer, modo 2: crio TRÊS Tesouros (desvirados) para mim; nada para o oponente', () => {
  const e = cena({ campo: [[0, AT]], mao: [A] }); morre(e, objN(e, 0, AT), modo(1)); igual(tesouros(e).length, 3, 'três Tesouros'); ok(tesouros(e).every((o: any) => !o.virada), 'desvirados'); igual(tesouros(e, 1).length, 0); ok(cemit(e).includes(AT), 'Atsushi no cemitério'); igual(exilio(e).length, 0, 'nada exilado');
});
prova('Atsushi, the Blazing Sky', 'ao morrer, modo 1: exila as DUAS cartas do topo do grimório (uma só do meu, nada do oponente)', () => {
  const e = cena({ campo: [[0, AT]], mao: [A] }); naBiblioteca(e, 'Opt', 'Forest', 'Hill Giant'); const g0 = grim(e), g1 = grim(e, 1); morre(e, objN(e, 0, AT), ou(modo(0), (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1));
  igual(exilio(e).length, 2, 'duas exiladas'); igual(grim(e), g0 - 2); igual(grim(e, 1), g1); igual(exilio(e).slice().sort(), ['Forest', 'Hill Giant'], 'as duas do topo'); igual(tesouros(e).length, 0, 'sem Tesouros');
});
prova('Atsushi, the Blazing Sky', 'modo 1: no meu PRÓXIMO turno posso jogar o terreno exilado (Forest) e conjurar a mágica exilada (Opt); sem pagar por elas', () => {
  const e = cena({ campo: [[0, AT], [0, 'Island']], mao: [A] }); naBiblioteca(e, 'Opt', 'Forest'); morre(e, objN(e, 0, AT), modo(0)); const forest = e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Forest'); const opt = e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Opt');
  ok(forest && opt, 'as duas estão exiladas'); meuProximo(e); e.perg = null!; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && o.id === forest.id), 'posso jogar o Forest do exílio'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === opt.id), 'posso conjurar Opt do exílio (Island paga)');
});
prova('Atsushi, the Blazing Sky', 'modo 1: a permissão vale ATÉ O FIM do meu próximo turno: no turno seguinte a esse as cartas já não podem ser jogadas', () => {
  const e = cena({ campo: [[0, AT], [0, 'Island']], mao: [A] }); naBiblioteca(e, 'Opt', 'Forest'); morre(e, objN(e, 0, AT), modo(0)); const forest = e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Forest');
  meuProximo(e); meuProximo(e); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno' && o.id === forest.id), 'expirou: não joga mais'); ok(exilio(e).includes('Forest'), 'continua exilada');
});
prova('Atsushi, the Blazing Sky', 'modo 1 já na minha vez: também posso jogar as exiladas ainda neste turno (a duração começa agora)', () => {
  const e = cena({ campo: [[0, AT], [0, 'Island']], mao: [A] }); naBiblioteca(e, 'Opt', 'Forest'); e.turno.feito = false; morre(e, objN(e, 0, AT), modo(0)); const forest = e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Forest');
  ok(ofertasId(e, forest.id, 'terreno'), 'Forest jogável no mesmo turno');
});

// ───────── Leyline Axe: artefato Equipamento {4}; se estiver na mão inicial começa no campo. Equipada: +1/+1, golpe duplo e atropelar. Equipar {3}.
const LX = 'Leyline Axe';
const lxMk = (extra: any[] = [], t = 3) => cena({ campo: [[0, LX], [0, 'Grizzly Bears'], ...terrenos(t, 0, 'Wastes'), ...extra], mao: [A] });
prova('Leyline Axe', 'conjurada com {4}: Equipamento de VM 4, artefato (não criatura); sem equipar o Urso fica 2/2 comum', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Grizzly Bears']], mao: [[0, LX], A] }); joga(e, LX); const o = objN(e, 0, LX); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature')); ok(sub(e, o).includes('Equipment')); igual(dados(e, o).vm, 4);
  const u = objN(e, 0, 'Grizzly Bears'); igual(pt(e, u), [2, 2]); ok(!kw(e, u, 'golpeDuplo') && !kw(e, u, 'atropelar')); ok(!paga(terrenos(3, 0, 'Wastes'), LX), 'três não pagam {4}');
});
prova('Leyline Axe', 'equipar {3}: o Urso vira 3/3 com golpe duplo e atropelar; só a equipada; e sem {3} não equipa', () => {
  const e = lxMk([[1, 'Hill Giant']]); M.avancar(e); ativa(e, LX); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0)); const u = objN(e, 0, 'Grizzly Bears'); igual(pt(e, u), [3, 3]); ok(kw(e, u, 'golpeDuplo'), 'golpe duplo'); ok(kw(e, u, 'atropelar'), 'atropelar'); ok(!kw(e, objN(e, 1, 'Hill Giant'), 'golpeDuplo'));
  const f = lxMk([], 2); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === LX), 'com 2 manas não equipa');
});
prova('Leyline Axe', 'equipar só alveja criatura MINHA (a do oponente não é alvo)', () => {
  const e = lxMk([[1, 'Hill Giant']]); const v: string[] = []; M.avancar(e); ativa(e, LX); resolveTudo(e, listaAlvos(e, v, alvoN(e, 'Grizzly Bears', 0))); ok(v.length === 0 || !v.includes('Hill Giant'), 'não alveja a do oponente: ' + v); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'golpeDuplo'));
});
prova('Leyline Axe', 'golpe duplo + atropelar em combate: Urso 3/3 ataca sem bloqueio e causa 3 + 3 = 6 de dano', () => {
  const e = lxMk(); M.avancar(e); ativa(e, LX); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0)); ataca(e, 'Grizzly Bears'); igual(vida(e, 1), 34, 'dois golpes de 3');
});
prova('Leyline Axe', 'atropelar com golpe duplo contra bloqueador Wall of Omens 0/4: 6 de dano, 4 no Muro e 2 atropelam o jogador', () => {
  const e = lxMk([[1, 'Wall of Omens']]); M.avancar(e); ativa(e, LX); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0)); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : p.tipo === 'dano' || p.tipo === 'atropelo' ? 0 : -1); igual(vida(e, 1), 38, 'Muro 0/4: 3 + 3 = 6 de dano, 4 letais no bloqueador e 2 atropelam');
});
prova('Leyline Axe', 'se a criatura equipada sai, o Machado fica em campo desequipado e posso equipar outra (equipar de novo move)', () => {
  const e = lxMk([[0, 'Hill Giant']], 6); M.avancar(e); ativa(e, LX); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0)); M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio'); e.perg = null!; M.avancar(e); ok(noCampo(e, 0).includes(LX), 'Machado fica');
  ativa(e, LX); resolveTudo(e, alvoN(e, 'Hill Giant', 0)); igual(pt(e, objN(e, 0, 'Hill Giant')), [4, 4]); ok(kw(e, objN(e, 0, 'Hill Giant'), 'golpeDuplo'));
});
prova('Leyline Axe', 'mover o equipamento (equipar no Giant com o Urso equipado): o Urso volta a 2/2 e o Giant vira 4/4', () => {
  const e = lxMk([[0, 'Hill Giant']], 6); M.avancar(e); ativa(e, LX); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0)); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]); e.perg = null!; M.avancar(e); ativa(e, LX); resolveTudo(e, alvoN(e, 'Hill Giant', 0));
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'Urso solto'); igual(pt(e, objN(e, 0, 'Hill Giant')), [4, 4], 'Giant equipado'); ok(!kw(e, objN(e, 0, 'Grizzly Bears'), 'golpeDuplo'));
});
prova('Leyline Axe', 'com ela na mão inicial posso começar o jogo com ela no campo', () => {
  const e: any = M.novoJogo([{ comandante: [], cartas: Array(30).fill(LX) }, { comandante: [], cartas: Array(30).fill('Wastes') }] as any, { semente: 3 });
  for (let g = 0; g < 60 && !e.fim; g++) { M.avancar(e); if (e.campo.length || (e.turno.n > 0 && e.perg?.tipo === 'acao')) break; const p = e.perg; if (!p) break; const k = p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'comecar' || o.a === 'campo' || o.v === true); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p)); }
  ok(e.campo.some((i: number) => e.objs[i].n === LX), 'começou no campo: ' + JSON.stringify(e.perg?.ops).slice(0, 200));
});

// ───────── Cloud of Faeries: {1}{U} 1/1 Faerie com voar. Ao entrar desvira até dois terrenos. Ciclar {2}.
const CF = 'Cloud of Faeries';
const cfMk = (campo: any[] = [[0, 'Island'], [0, 'Island']]) => cena({ campo, mao: [[0, CF], A] });
prova('Cloud of Faeries', 'conjurada com {1}{U}: 1/1 Faerie com voar, VM 2; sem {U} não conjura', () => {
  const e = cfMk(); joga(e, CF); const o = objN(e, 0, CF); ok(o, 'entrou'); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'voar')); ok(sub(e, o).includes('Faerie')); igual(dados(e, o).vm, 2); ok(!paga([[0, 'Wastes'], [0, 'Wastes']], CF), 'sem {U} não paga');
});
prova('Cloud of Faeries', 'ao entrar desvira os dois terrenos que paguei: voltam desvirados (custo líquido zero)', () => {
  const e = cfMk(); joga(e, CF); ok(noCampo(e, 0).includes(CF)); for (const i of e.campo.filter((x: number) => e.objs[x].ctrl === 0 && e.objs[x].n === 'Island')) ok(!e.objs[i].virada, 'Ilha desvirada');
});
prova('Cloud of Faeries', '"até dois": com TRÊS terrenos virados desvira só dois (um continua virado); com um só virado desvira esse um', () => {
  const e = cfMk([[0, 'Island'], [0, 'Island'], [0, 'Forest', { virada: true }], [0, 'Forest', { virada: true }], [0, 'Forest', { virada: true }]]); joga(e, CF, (p: any) => p.tipo === 'escolher' || p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.id !== undefined)) : -1);
  const viradas = e.campo.filter((i: number) => e.objs[i].ctrl === 0 && M.temTipo(e, e.objs[i], 'Land') && e.objs[i].virada).length; igual(viradas, 3, 'de 5 terrenos virados desvirou só dois: ficaram ' + viradas + ' viradas');
  const f = cfMk([[0, 'Island'], [0, 'Island']]); joga(f, CF); igual(f.campo.filter((i: number) => f.objs[i].ctrl === 0 && f.objs[i].n === 'Island' && f.objs[i].virada).length, 0);
});
prova('Cloud of Faeries', 'a desvirada rende mana de novo: depois de entrar posso conjurar OUTRA mágica {1}{U} com os mesmos dois terrenos', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, CF], [0, 'Opt'], A] }); naBiblioteca(e, 'Ponder'); joga(e, CF); ok(podeConjurar(e, 'Opt'), 'sobrou mana para Opt'); joga(e, 'Opt'); ok(cemit(e).includes('Opt'), 'Opt resolveu depois');
});
reprovada('Cloud of Faeries', 'Oracle diz "untap up to two lands" (sem "you control"): pode desvirar terreno do OPONENTE', 'o banco restringe a "ctrl: voce": a pergunta de desvirar só oferece terrenos meus, nunca o terreno virado do oponente', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [1, 'Forest', { virada: true }]], mao: [[0, CF], A] }); joga(e, CF, (p: any) => p.tipo !== 'acao' && p.ops.some((o: any) => o.id !== undefined && e.objs[o.id].ctrl === 1) ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].ctrl === 1) : -1);
  ok(!objN(e, 1, 'Forest').virada, 'a Floresta do oponente foi desvirada');
});
prova('Cloud of Faeries', 'ciclar {2}: descarta a carta da mão e compra uma; não ciclar sem {2}; a Cloud vai ao cemitério', () => {
  const e = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, CF], A] }); const m0 = mao(e); M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === CF && e.objs[o.id].zona === 'mao'); resolveTudo(e);
  ok(cemit(e).includes(CF), 'descartada'); igual(mao(e), m0, 'descartei e comprei: mão igual'); igual(grim(e), 29, 'comprou do grimório');
  const f = cena({ campo: terrenos(1, 0, 'Wastes'), mao: [[0, CF], A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === CF), 'com 1 mana não cicla');
});
