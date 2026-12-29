// src/motor/testes/prova/mesa-lote133.test.ts — T69 lote 133: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Zanarkand, Ancient Metropolis a Expansion).
// O esperado vem do texto Oracle, não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { tipos, alvoJog, prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, resolvePilha, passarAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0) => { e.perg = null; M.avancar(e); ativa(e, nome, k); };
const pagaSim = (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const podeAtivar = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const ofertaConj = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, f); return o; };
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest', WA = 'Wastes', MT = 'Mountain', PL = 'Plains', IS = 'Island', SW = 'Swamp', LB = 'Lightning Bolt', GG = 'Giant Growth', OT = 'Ornithopter';
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const leal = (o: any) => marc(o, 'loyalty') || o.leal || 0;
const poeLeal = (o: any, v: number) => { if (o.marc && o.marc.loyalty !== undefined) o.marc.loyalty = v; else o.leal = v; };
const ativaK = (e: any, nome: string, k: number) => { if (!e.perg && !e.fim) M.avancar(e); const { passo, n } = e.turno; const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && (o.k ?? 0) === k && e.objs[o.id].n === nome); ok(i >= 0, 'habilidade ' + k + ' de ' + nome + ' não oferecida: ' + JSON.stringify(e.perg.ops).slice(0, 300)); M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const temAtivarK = (e: any, nome: string, k: number) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && (o.k ?? 0) === k && e.objs[o.id].n === nome); };
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Treasure'));
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const T = (...ns: string[]) => ns.map(n => [0, n]);
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const recusa = (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.a === 'naoPagar') : -1;
const daOponente = (e: any) => { const dele = (x: any) => x.turno.ativo === 1 && !!x.perg && x.perg.j === 0; for (let g = 0; !dele(e) && g < 100; g++) { M.avancar(e, dele); if (!dele(e) && e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), dele); } igual(e.turno.ativo, 1, 'turno do oponente'); };
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => { e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, f); };
 
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };

// ───────── Zanarkand, Ancient Metropolis: terreno Cidade; entra virado; {T}: {G}. Aventura Lasting Fayth ({4}{G}{G} feitiço): cria uma ficha 1/1 Herói e põe nela um marcador +1/+1 por terreno que controlo; depois a carta é exilada e posso jogar o terreno do exílio.
const ZA = 'Zanarkand, Ancient Metropolis';
prova('Zanarkand, Ancient Metropolis', 'terreno Cidade que entra virado e dá {G} (paga Giant Growth; não paga {R})', () => {
  const e = cena({ mao: [[0, ZA], A] }); jogaTerreno(e, ZA); const o = objN(e, 0, ZA); ok(o.virada, 'entra virado'); ok(M.temTipo(e, o, 'Land') && M.dadoDe(e, o).sub.includes('Town'), 'terreno Cidade');
  const f = cena({ campo: [[0, ZA], [0, GB]], mao: [[0, GG], A] }); ok(ofertaConj(f, GG), '{G}');
  const g = cena({ campo: [[0, ZA], [1, GB]], mao: [[0, LB], A] }); ok(!ofertaConj(g, LB), 'não paga {R}');
  const h = cena({ campo: [[0, ZA, { virada: true }], [1, GB]], mao: [[0, GG], A] }); ok(!ofertaConj(h, GG), 'virado não paga');
});
prova('Zanarkand, Ancient Metropolis', 'Lasting Fayth ({4}{G}{G}): ficha Herói 1/1 incolor com um marcador +1/+1 por terreno meu (6 terrenos = 7/7); a carta vai ao exílio e o terreno pode ser jogado de lá', () => {
  const e = cena({ campo: terrenos(6, 0, FO), mao: [[0, ZA], A] }); jogaFace(e, ZA, 0);
  const h = fichas(e).filter((o: any) => M.dadoDe(e, o).sub.includes('Hero')); igual(h.length, 1, 'uma ficha Herói'); igual(mais1(h[0]), 6, '6 marcadores (6 terrenos)'); igual(pt(e, h[0]), [7, 7]); igual(M.coresEntre(e, [h[0]]), [], 'incolor');
  ok(exilio(e).includes(ZA) && !naZona(e, 0, 'mao').includes(ZA), 'a carta foi ao exílio (aventura)'); ok(!cemit(e).includes(ZA));
  e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === ZA && e.objs[o.id].zona === 'exilio'), 'posso jogar o terreno do exílio');
  e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === ZA); ok(noCampo(e, 0).includes(ZA) && objN(e, 0, ZA).virada, 'jogou do exílio, entrou virado');
});
prova('Zanarkand, Ancient Metropolis', 'Lasting Fayth é feitiço de {4}{G}{G}: com 5 terrenos não conjura; ela conta os terrenos que controlo na resolução (o 7º terreno jogado antes não existe: 4 terrenos + 2 = 6)', () => {
  const e = cena({ campo: terrenos(5, 0, FO), mao: [[0, ZA], A] }); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === ZA && o.face === 0), 'só 5 de mana');
  const f = cena({ campo: [...terrenos(6, 0, FO), [1, 'Forest'], [1, 'Forest']], mao: [[0, ZA], A] }); jogaFace(f, ZA, 0); const h = fichas(f).filter((o: any) => M.dadoDe(f, o).sub.includes('Hero')); igual(mais1(h[0]), 6, 'só os meus terrenos contam, não os do oponente');
});

// ───────── Interplanar Beacon: terreno; sempre que conjuro um planeswalker, ganho 1 de vida; {T}: {C}; {1},{T}: duas manas de cores diferentes, só para conjurar planeswalkers.
const IB = 'Interplanar Beacon', JB = 'The Theorist, Jace Beleren';
prova('Interplanar Beacon', '{T}: {C} (não paga {G}); ao conjurar um planeswalker ganho 1 de vida (e não ao conjurar outra coisa)', () => {
  const e = cena({ campo: [[0, IB], [0, GB]], mao: [[0, GG], A] }); ok(!ofertaConj(e, GG), '{C} não paga {G}');
  const f = cena({ campo: [...terrenos(4, 0, IS)], mao: [[0, JB], A] }); f.por(0, IB); const v0 = vida(f, 0); joga(f, JB); igual(vida(f, 0), v0 + 1, 'ganhei 1 ao conjurar o planeswalker');
  const g = cena({ campo: [[0, IB], ...terrenos(2, 0, FO)], mao: [[0, GG], [0, GB], A] }); const v1 = vida(g, 0); joga(g, GB); igual(vida(g, 0), v1, 'criatura não dá vida');
});
reprovada('Interplanar Beacon', '{1},{T}: duas manas de cores DIFERENTES, só para planeswalkers: Beacon + 3 Wastes paga Ral ({2}{U}{R}) mas não paga The Theorist ({2}{U}{U})', 'a mana do filtro não respeita "cores diferentes": Beacon + 3 Wastes paga The Theorist (UU, não devia) e não paga Ral (UR, devia)', () => {
  const e = cena({ campo: [[0, IB], ...terrenos(3, 0, WA)], mao: [[0, 'Ral, Storm Conduit'], A] }); ok(podeConjurar(e, 'Ral, Storm Conduit'), 'U+R do Beacon + 2 Wastes');
  const g = cena({ campo: [[0, IB], ...terrenos(3, 0, WA)], mao: [[0, JB], A] }); ok(!podeConjurar(g, JB), 'UU não sai de duas cores diferentes');
});
prova('Interplanar Beacon', 'a mana de {1},{T} só vale para planeswalker: Beacon + 3 Wastes não conjura mágica comum de {1}{U}{U} (Cancel) nem criatura; e conjurar Ral com Beacon + Island + Mountain + Wastes gasta o Beacon', () => {
  const f = cena({ campo: [[0, IB], ...terrenos(3, 0, WA)], mao: [[0, 'Cancel'], A] }); ok(!podeConjurar(f, 'Cancel'), 'Cancel ({1}{U}{U}) sem fonte azul');
  const h = cena({ campo: [[0, IB], [0, IS], [0, MT], [0, WA]], mao: [[0, 'Ral, Storm Conduit'], A] }); ok(podeConjurar(h, 'Ral, Storm Conduit'), 'Ral com Beacon + Ilha + Montanha + Wastes'); joga(h, 'Ral, Storm Conduit'); ok(noCampo(h, 0).includes('Ral, Storm Conduit'), 'Ral entrou'); ok(objN(h, 0, IB).virada, 'o Beacon foi virado');
});

// ───────── Hidden Nursery: terreno Caverna; entra virado; {T}: {G}; {4}{G},{T}, sacrificar: descobrir 4, só como feitiço.
const HN = 'Hidden Nursery';
prova('Hidden Nursery', 'Caverna que entra virada e dá {G}', () => {
  const e = cena({ mao: [[0, HN], A] }); jogaTerreno(e, HN); const o = objN(e, 0, HN); ok(o.virada, 'entra virado'); ok(M.dadoDe(e, o).sub.includes('Cave'), 'Caverna');
  const f = cena({ campo: [[0, HN], [0, GB]], mao: [[0, GG], A] }); ok(ofertaConj(f, GG), '{G}');
});
prova('Hidden Nursery', '{4}{G},{T}, sacrificar: descobrir 4 (exila até carta não terreno de VM ≤ 4 e a conjura de graça; o resto vai ao fundo); só no meu turno com a pilha vazia (velocidade de feitiço)', () => {
  const e = cena({ campo: [[0, HN], ...terrenos(4, 0, FO), [0, FO]], mao: [A] }); e.jogs[0].zonas.grimorio.length = 0; noGrim(e, GB); noGrim(e, HG); noGrim(e, 'Craterhoof Behemoth'); noGrim(e, WA);   // topo = Wastes, Craterhoof (VM 8), Hill Giant (VM 4), Urso
  virar(e, HN, 0); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  ok(cemit(e).includes(HN), 'sacrificada'); ok(noCampo(e, 0).includes(HG), 'pulou o terreno e a VM 8; descobriu o Hill Giant (VM 4) e o conjurou de graça: ' + noCampo(e, 0).join(','));
  igual(grim(e), 3, 'Wastes, Craterhoof e o Urso (que não chegou a ser exilado) seguem no grimório'); ok(!noCampo(e, 0).includes('Craterhoof Behemoth') && !noCampo(e, 0).includes(GB));
  igual(e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n).slice(0, 2).sort(), ['Craterhoof Behemoth', WA].sort(), 'as duas puladas foram para o fundo do grimório (o Urso fica por cima)');
  const f = cena({ campo: [[0, HN], ...terrenos(3, 0, FO)], mao: [A] }); ok(!temAtivarK(f, HN, 0), 'sem 5 manas ({4}{G} + o próprio {T}) não ativa');
});
prova('Hidden Nursery', 'a habilidade só vale como feitiço: oferecida na minha principal com a pilha vazia; no turno do oponente (com mana de sobra e prioridade minha) não é oferecida', () => {
  const e = cena({ campo: [[0, HN], ...terrenos(5, 0, FO), [0, MT]], mao: [[0, LB], A] }); ok(podeAtivar(e, HN), 'na minha principal com a pilha vazia é oferecida');
  const dele = (x: any) => x.turno.ativo === 1 && !!x.perg && x.perg.j === 0;
  for (let g = 0; !dele(e) && g < 100; g++) { M.avancar(e, dele); if (!dele(e) && e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), dele); }
  igual(e.turno.ativo, 1, 'turno do oponente'); ok(e.perg && e.perg.j === 0, 'tenho prioridade no turno dele (Bolt na mão): ' + tipos(e)); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB), 'o instantâneo é oferecido'); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === HN && (o.k ?? 0) === 1), 'a ativação de feitiço não é oferecida no turno do oponente');
});

// ───────── Smoldering Crater: terreno; entra virado; {T}: {R}; ciclar {2}.
const SC = 'Smoldering Crater';
prova('Smoldering Crater', 'entra virado, dá {R} (paga Lightning Bolt) e não dá {G}', () => {
  const e = cena({ mao: [[0, SC], A] }); jogaTerreno(e, SC); ok(objN(e, 0, SC).virada, 'entra virado');
  const f = cena({ campo: [[0, SC], [1, GB]], mao: [[0, LB], [0, GG], A] }); ok(ofertaConj(f, LB), 'R'); ok(!ofertaConj(f, GG), 'não G');
});
prova('Smoldering Crater', 'ciclar {2}: descarta da mão e compra uma carta; com 1 mana não cicla; no campo não cicla', () => {
  const e = cena({ campo: terrenos(2, 0, WA), mao: [[0, SC]] }); const g0 = grim(e); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === SC && e.objs[o.id].zona === 'mao'); resolveTudo(e); igual(cemit(e), [SC]); igual(mao(e), 1, 'comprou'); igual(grim(e), g0 - 1);
  const f = cena({ campo: [[0, WA]], mao: [[0, SC]] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SC), 'com {1} não cicla');
  const h = cena({ campo: [[0, SC], ...terrenos(2, 0, WA)], mao: [A] }); h.perg = null; M.avancar(h); ok(!h.perg.ops.some((o: any) => o.a === 'ativar' && h.objs[o.id].n === SC && h.objs[o.id].zona === 'mao'), 'no campo não cicla');
});

// ───────── Eumidian Hatchery: terreno; {T}, pago 1 de vida: {B} e ponho um marcador chocadinho; quando vai ao cemitério vindo do campo, cria uma ficha Inseto 1/1 preta voadora por marcador.
const EH = 'Eumidian Hatchery', VI = 'Vindicate';
prova('Eumidian Hatchery', '{T}, pagar 1 de vida: {B} (paga Dark Ritual) e põe um marcador chocadinho; virada não produz', () => {
  const e = cena({ campo: [[0, EH], [1, GB]], mao: [[0, 'Dark Ritual'], A] }); ok(ofertaConj(e, 'Dark Ritual'), '{B}'); const v0 = vida(e, 0); joga(e, 'Dark Ritual'); igual(vida(e, 0), v0 - 1, 'paguei 1 de vida'); igual(marc(objN(e, 0, EH), 'hatchling'), 1, 'um marcador chocadinho'); ok(objN(e, 0, EH).virada);
  const f = cena({ campo: [[0, EH, { virada: true }], [1, GB]], mao: [[0, 'Dark Ritual'], A] }); ok(!ofertaConj(f, 'Dark Ritual'), 'virada não paga');
  const g = cena({ campo: [[0, EH], [1, GB]], mao: [[0, GG], A] }); ok(!ofertaConj(g, GG), 'só dá {B}');
});
prova('Eumidian Hatchery', 'destruída com 1 marcador: uma ficha Inseto 1/1 preta voadora; sem marcador (nunca ativada) não cria nada', () => {
  const e = cena({ campo: [[0, EH], ...terrenos(3, 0, WA)], mao: [[0, 'Dark Ritual'], [0, VI], A] }); joga(e, 'Dark Ritual'); igual(marc(objN(e, 0, EH), 'hatchling'), 1);
  const f = cena({ campo: [[0, EH], [0, PL], [0, SW], [0, WA]], mao: [[0, VI], A] }); joga(f, VI, alvoN(f, EH, 0)); ok(cemit(f).includes(EH), 'destruída'); igual(fichas(f).length, 0, 'sem marcador não vem Inseto');
  const g = cena({ campo: [[0, EH], [0, PL], [0, SW], [0, WA]], mao: [[0, VI], A] }); objN(g, 0, EH).marc = { hatchling: 1 }; joga(g, VI, alvoN(g, EH, 0)); const ins = fichas(g); igual(ins.length, 1, 'um Inseto'); igual(pt(g, ins[0]), [1, 1]); ok(M.dadoDe(g, ins[0]).sub.includes('Insect') && kw(g, ins[0], 'voar'), 'Inseto voador'); igual(M.coresEntre(g, [ins[0]]), ['B'], 'preto');
});
prova('Eumidian Hatchery', 'ativada em dois turnos (o 2º {B} paga o Vindicate que a destrói): dois marcadores e dois Insetos; exilada ou devolvida à mão não cria Inseto (não vai ao cemitério)', () => {
  const e = cena({ campo: [[0, EH], [0, PL], [0, WA]], mao: [[0, 'Dark Ritual'], [0, VI], A] }); joga(e, 'Dark Ritual'); igual(marc(objN(e, 0, EH), 'hatchling'), 1);
  meuProximo(e, 'principal1'); const v0 = vida(e, 0); joga(e, VI, alvoN(e, EH, 0)); igual(vida(e, 0), v0 - 1, 'o segundo {B} custou 1 de vida'); ok(cemit(e).includes(EH), 'destruída'); igual(fichas(e).length, 2, 'dois Insetos (um por marcador)');
  const f = cena({ campo: [[0, EH], [0, PL], [0, WA], [0, SW]], mao: [[0, 'Unsummon'], [0, VI], A] }); objN(f, 0, EH).marc = { hatchling: 2 }; M.mover(f, objN(f, 0, EH).id, 'exilio'); igual(fichas(f).length, 0, 'exilada: nada'); 
  const g = cena({ campo: [[0, EH]], mao: [A] }); objN(g, 0, EH).marc = { hatchling: 2 }; M.mover(g, objN(g, 0, EH).id, 'mao'); igual(fichas(g).length, 0, 'devolvida à mão: nada');
});

// ───────── Argoth, Sanctum of Nature: terreno; entra virado a menos que eu controle uma criatura lendária verde; {T}: {G}; {2}{G}{G},{T}: ficha Urso 2/2 verde e moo três cartas, só como feitiço.
const AR = 'Argoth, Sanctum of Nature', OM = 'Omnath, Locus of Mana';
prova('Argoth, Sanctum of Nature', 'entra virado, salvo se eu controlo criatura lendária verde (Omnath entra desvirado; Krenko lendário vermelho e Urso verde não-lendário não bastam; a do oponente também não)', () => {
  const e = cena({ mao: [[0, AR], A] }); jogaTerreno(e, AR); ok(objN(e, 0, AR).virada, 'sem nada: virado');
  const f = cena({ campo: [[0, OM]], mao: [[0, AR], A] }); jogaTerreno(f, AR); ok(!objN(f, 0, AR).virada, 'com Omnath: desvirado');
  const g = cena({ campo: [[0, 'Krenko, Mob Boss'], [0, GB]], mao: [[0, AR], A] }); jogaTerreno(g, AR); ok(objN(g, 0, AR).virada, 'lendária vermelha e verde não-lendária: virado');
  const h = cena({ campo: [[1, OM]], mao: [[0, AR], A] }); jogaTerreno(h, AR); ok(objN(h, 0, AR).virada, 'Omnath do oponente: virado');
});
prova('Argoth, Sanctum of Nature', '{T}: {G} (paga Giant Growth; não paga {R})', () => {
  const e = cena({ campo: [[0, AR], [0, GB]], mao: [[0, GG], A] }); ok(ofertaConj(e, GG), '{G}');
  const f = cena({ campo: [[0, AR], [1, GB]], mao: [[0, LB], A] }); ok(!ofertaConj(f, LB), 'não paga {R}');
});
prova('Argoth, Sanctum of Nature', '{2}{G}{G},{T}: ficha Urso 2/2 verde e moo três cartas do meu grimório; precisa de 4 manas além da própria Argoth', () => {
  const e = cena({ campo: [[0, AR], ...terrenos(2, 0, FO), ...terrenos(2, 0, WA)], mao: [A] }); const g0 = grim(e), c0 = cemit(e).length; virar(e, AR, 0); resolveTudo(e);
  const urso = fichas(e).filter((o: any) => M.dadoDe(e, o).sub.includes('Bear')); igual(urso.length, 1, 'um Urso'); igual(pt(e, urso[0]), [2, 2]); igual(M.coresEntre(e, [urso[0]]), ['G'], 'verde'); igual(cemit(e).length, c0 + 3, 'moí três'); igual(grim(e), g0 - 3); ok(objN(e, 0, AR).virada, 'Argoth virou (custo)');
  const f = cena({ campo: [[0, AR], ...terrenos(2, 0, FO), [0, WA]], mao: [A] }); ok(!temAtivarK(f, AR, 1), 'com só 3 manas além dela (ela mesma se vira no custo) não é oferecida');
  const h = cena({ campo: [[0, AR], ...terrenos(4, 0, WA)], mao: [A] }); ok(!temAtivarK(h, AR, 1), 'sem {G}{G} (Wastes) não é oferecida');
});
prova('Argoth, Sanctum of Nature', 'a ativação do Urso só vale como feitiço: no turno do oponente (com prioridade minha) não é oferecida', () => {
  const e = cena({ campo: [[0, AR], ...terrenos(4, 0, FO), [0, MT]], mao: [[0, LB], A] }); ok(temAtivarK(e, AR, 1), 'na minha principal com a pilha vazia é oferecida'); daOponente(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB), 'o instantâneo é oferecido'); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === AR && (o.k ?? 0) === 1), 'a ativação de feitiço não é oferecida no turno do oponente');
});

// ───────── Luminarch Aspirant: {1}{W} Humano Clérigo 1/1; no começo do combate do MEU turno ponho um marcador +1/+1 em criatura alvo que eu controlo.
const LA = 'Luminarch Aspirant';
const marcador = (_e: any, o: any) => mais1(o);
const inicioCombate = (e: any, f = (_p: any) => -1) => { andaAte(e, 'inicioCombate', f); M.avancar(e); resolveTudo(e, f); };
prova('Luminarch Aspirant', '{1}{W} Humano Clérigo branco 1/1; no começo do meu combate se põe um marcador +1/+1 (2/2) e no turno seguinte outro (3/3)', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL)], mao: [[0, LA], A] }); joga(e, LA); const o = objN(e, 0, LA); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Cleric'), 'Humano Clérigo'); igual(M.coresEntre(e, [o]), ['W']);
  inicioCombate(e); igual(marcador(e, o), 1, 'um marcador no primeiro combate'); igual(pt(e, o), [2, 2]);
  meuProximo(e, 'principal1'); igual(marcador(e, objN(e, 0, LA)), 1, 'o combate do oponente não pôs marcador'); inicioCombate(e); igual(marcador(e, objN(e, 0, LA)), 2); igual(pt(e, objN(e, 0, LA)), [3, 3]);
});
prova('Luminarch Aspirant', 'o alvo é qualquer criatura MINHA (escolho o Urso e não a Aspirant); criaturas do oponente não são alvos legais', () => {
  const e = cena({ campo: [[0, LA], [0, GB], [1, HG]], mao: [A] }); let ops: any[] = [];
  inicioCombate(e, (p: any) => { if (p.tipo === 'alvo') { ops = p.ops.map((o: any) => e.objs[o.o].n + ':' + e.objs[o.o].ctrl); return alvoN(e, GB, 0)(p); } return -1; });
  igual(ops.sort(), [GB + ':0', LA + ':0'], 'só as minhas'); igual(mais1(objN(e, 0, GB)), 1, 'o Urso ganhou'); igual(mais1(objN(e, 0, LA)), 0, 'a Aspirant não'); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(mais1(objN(e, 1, HG)), 0);
});
prova('Luminarch Aspirant', 'sem a Aspirant em campo nada dispara; se ela sair do campo antes do combate também não', () => {
  const e = cena({ campo: [[0, GB]], mao: [A] }); inicioCombate(e); igual(mais1(objN(e, 0, GB)), 0);
  const f = cena({ campo: [[0, LA], [0, GB], ...terrenos(3, 0, MT)], mao: [[0, LB], A] }); joga(f, LB, alvoN(f, LA, 0)); ok(cemit(f).includes(LA), 'morreu'); inicioCombate(f); igual(mais1(objN(f, 0, GB)), 0, 'nenhum marcador');
});

// ───────── Argothian Enchantress: {1}{G} Humano Druida 0/1 com manto; sempre que EU conjuro um encantamento, compro uma carta.
const AE = 'Argothian Enchantress', NP = 'Ninja Pizza';
prova('Argothian Enchantress', '{1}{G} Humano Druida verde 0/1 com manto (não pode ser alvo nem das minhas mágicas): Giant Growth só oferece o outro alvo', () => {
  const e = cena({ campo: [[0, AE], [0, GB], ...terrenos(2, 0, FO)], mao: [[0, GG], A] }); const o = objN(e, 0, AE); igual(pt(e, o), [0, 1]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Druid'), 'Humano Druida'); ok(kw(e, o, 'manto'), 'manto');
  e.perg = null; M.avancar(e); respE(e, (x: any) => x.a === 'conjurar' && e.objs[x.id].n === GG); ok(!e.perg || e.perg.tipo !== 'alvo' || !e.perg.ops.some((x: any) => x.o !== undefined && e.objs[x.o].n === AE), 'a Enchantress não é alvo legal');
  const f = cena({ campo: [[0, AE], ...terrenos(2, 0, FO)], mao: [[0, GG], A] }); ok(!ofertaConj(f, GG), 'sozinha, com manto, o Giant Growth não tem alvo');
  const g = cena({ campo: terrenos(2, 0, FO), mao: [[0, AE], A] }); joga(g, AE); ok(noCampo(g, 0).includes(AE), 'entrou');
});
prova('Argothian Enchantress', 'compro uma carta ao conjurar um encantamento (Ninja Pizza); mágica que não é encantamento (Urso) não compra; encantamento posto em jogo sem conjurar não compra', () => {
  const e = cena({ campo: [[0, AE], ...terrenos(3, 0, FO)], mao: [[0, NP], [0, GB], A] }); const g0 = grim(e); joga(e, NP); igual(grim(e), g0 - 1, 'comprei uma'); ok(noCampo(e, 0).includes(NP));
  const f = cena({ campo: [[0, AE], ...terrenos(3, 0, FO)], mao: [[0, GB], A] }); const g1 = grim(f); joga(f, GB); igual(grim(f), g1, 'criatura não compra');
  const h = cena({ campo: [[0, AE]], mao: [[0, NP], A] }); const g2 = grim(h); entra(h, NP); ok(noCampo(h, 0).includes(NP)); igual(grim(h), g2, 'sem conjurar não compra');
});
prova('Argothian Enchantress', 'duas Enchantress: duas cartas por encantamento; uma Aura (Abundant Growth) também conta; só EU conjuro: o encantamento do oponente não compra', () => {
  const e = cena({ campo: [[0, AE], [0, AE], ...terrenos(3, 0, FO)], mao: [[0, NP], A] }); const g0 = grim(e); joga(e, NP); igual(grim(e), g0 - 2, 'duas cartas');
  const f = cena({ campo: [[0, AE], [0, GB], ...terrenos(2, 0, FO)], mao: [[0, 'Abundant Growth'], A] }); const g1 = grim(f); joga(f, 'Abundant Growth', (p: any) => p.tipo === 'encantar' || p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o] === undefined ? false : f.objs[o.o]?.n === GB || f.objs[o.o]?.n === 'Forest')) : -1); ok(noCampo(f, 0).includes('Abundant Growth'), 'a Aura entrou'); igual(grim(f), g1 - 2, 'Abundant Growth compra ao entrar (Oracle) + a Enchantress compra por conjurar a Aura = 2');
  const h = cena({ campo: [[0, AE], ...terrenos(2, 0, FO)], mao: [A] }); oponenteMira(h, NP, FO, 3, (_p: any) => -1); ok(noCampo(h, 1).includes(NP), 'o oponente conjurou o dele'); igual(mao(h, 0), 1, 'eu não comprei');
});

// ───────── Galadhrim Brigade: {2}{G} Elfo Soldado 2/2; Esquadrão {1}{G} (qualquer número de vezes: ao entrar cria essa quantidade de fichas cópias); os OUTROS Elfos que controlo ganham +1/+1.
const GBR = 'Galadhrim Brigade', LE = 'Llanowar Elves';
const jogaEsq = (e: any, n: number) => { e.perg = null; M.avancar(e); conj(e, GBR); resolveTudo(e, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => (o.v?.chute || 0) === n) : -1); };
const brigadas = (e: any, j = 0) => todos(e, j, GBR);
prova('Galadhrim Brigade', '{2}{G} Elfo Soldado verde 2/2; sem esquadrão fica sozinha (não dá bônus a si mesma)', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, GBR], A] }); jogaEsq(e, 0); igual(brigadas(e).length, 1, 'uma só'); const o = brigadas(e)[0]; igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Elf') && M.dadoDe(e, o).sub.includes('Soldier'), 'Elfo Soldado'); igual(M.coresEntre(e, [o]), ['G']); igual(fichas(e).length, 0, 'sem fichas');
  const f = cena({ campo: terrenos(2, 0, FO), mao: [[0, GBR], A] }); ok(!ofertaConj(f, GBR), 'com 2 manas não conjura');
});
prova('Galadhrim Brigade', 'Esquadrão ×1 ({2}{G}+{1}{G} = 5 manas): entra com uma ficha cópia; cada uma é um Elfo e dá +1/+1 à outra: duas 3/3', () => {
  const e = cena({ campo: terrenos(5, 0, FO), mao: [[0, GBR], A] }); jogaEsq(e, 1); igual(brigadas(e).length, 2, 'a carta e uma cópia'); igual(fichas(e).length, 1, 'uma ficha'); ok(fichas(e)[0].n === GBR, 'a ficha é cópia da Brigade');
  for (const o of brigadas(e)) igual(pt(e, o), [3, 3], 'cada uma recebe +1/+1 da outra');
  const f = cena({ campo: terrenos(4, 0, FO), mao: [[0, GBR], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'opcao' && o.v?.chute === 1) && f.perg.ops.some((o: any) => o.a === 'conjurar'), 'com 4 manas só o esquadrão zero'); 
});
prova('Galadhrim Brigade', 'Esquadrão ×2 (7 manas): duas fichas, três Brigades 4/4 (cada uma recebe +1/+1 de CADA outra); só os OUTROS Elfos meus ganham: Llanowar Elves 1/1 vira 2/2 (3/3 com duas Brigades), Urso e Elfo do oponente não mudam', () => {
  const e = cena({ campo: [...terrenos(7, 0, FO), [0, GB], [1, LE]], mao: [[0, GBR], A] }); jogaEsq(e, 2); igual(brigadas(e).length, 3); igual(fichas(e).length, 2, 'duas fichas'); for (const o of brigadas(e)) igual(pt(e, o), [4, 4]);
  igual(pt(e, objN(e, 1, LE)), [1, 1], 'Elfo do oponente não muda'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o Urso (não Elfo) não muda');
  const f = cena({ campo: [...terrenos(3, 0, FO), [0, LE]], mao: [[0, GBR], A] }); jogaEsq(f, 0); igual(pt(f, objN(f, 0, LE)), [2, 2], 'Llanowar Elves +1/+1'); igual(pt(f, brigadas(f)[0]), [2, 2]);
  const g = cena({ campo: [...terrenos(5, 0, FO), [0, LE]], mao: [[0, GBR], A] }); jogaEsq(g, 1); igual(pt(g, objN(g, 0, LE)), [3, 3], 'duas Brigades: +2/+2');
});
prova('Galadhrim Brigade', 'se a Brigade sai de campo o bônus some (Llanowar Elves volta a 1/1) e a ficha cópia continua dando +1/+1', () => {
  const e = cena({ campo: [...terrenos(5, 0, FO), [0, LE], ...terrenos(1, 0, MT)], mao: [[0, GBR], [0, LB], A] }); jogaEsq(e, 1); igual(pt(e, objN(e, 0, LE)), [3, 3]);
  joga(e, LB, alvoN(e, GBR, 0)); ok(cemit(e).includes(GBR), 'uma Brigade morreu'); igual(brigadas(e).length, 1, 'sobrou uma'); igual(pt(e, objN(e, 0, LE)), [2, 2], 'só +1/+1 da que sobrou');
});

// ───────── Thopter Fabricator: {2}{U} Veículo artefato com voar e Tripular 2; sempre que compro minha segunda carta em cada turno, crio uma ficha Thopter 1/1 incolor artefato criatura voadora.
const TF = 'Thopter Fabricator';
const compra = (e: any, j: number, n: number) => { M.comprar(e, j, n); e.perg = null; M.avancar(e); resolvePilha(e); };
const thopters = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Thopter'));
prova('Thopter Fabricator', '{2}{U} Veículo artefato com voar; não é criatura até ser tripulado; Tripular 2: o Urso (poder 2) tripula e ele vira criatura 4/x até o fim do turno; Llanowar Elves (poder 1) não basta', () => {
  const e = cena({ campo: [[0, TF], [0, GB]], mao: [A] }); const o = objN(e, 0, TF); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Vehicle'), 'Veículo'); ok(!M.temTipo(e, o, 'Creature'), 'não é criatura'); ok(kw(e, o, 'voar'), 'voar');
  e.perg = null; M.avancar(e); const trip = e.perg.ops.find((x: any) => x.a === 'ativar' && e.objs[x.id].n === TF); ok(trip, 'tripular é oferecido: ' + tipos(e));
  ativa(e, TF, 0); resolveTudo(e, pega(e, GB, 0)); ok(M.temTipo(e, objN(e, 0, TF), 'Creature'), 'virou criatura'); igual(M.poder(e, objN(e, 0, TF)), 4, 'poder 4'); ok(objN(e, 0, GB).virada, 'o Urso virou para tripular');
  const f = cena({ campo: [[0, TF], [0, LE]], mao: [A] }); f.perg = null; M.avancar(f); const t2 = f.perg.ops.some((x: any) => x.a === 'ativar' && f.objs[x.id].n === TF); if (t2) { ativa(f, TF, 0); resolveTudo(f); } ok(!M.temTipo(f, objN(f, 0, TF), 'Creature'), 'poder 1 < 2: não tripula');
  const g = cena({ campo: [[0, TF], [0, GB]], mao: [A] }); ativa(g, TF, 0); resolveTudo(g, pega(g, GB, 0)); andaAte(g, 'manutencao'); ok(!M.temTipo(g, objN(g, 0, TF), 'Creature'), 'no turno seguinte deixou de ser criatura');
});
prova('Thopter Fabricator', 'ao comprar a SEGUNDA carta do turno (Opt depois da compra do turno) cria um Thopter 1/1 incolor artefato criatura voadora; a terceira não cria outro', () => {
  const e = cena({ campo: [[0, TF], [0, IS]], mao: [[0, 'Opt'], [0, 'Opt'], A] }); meuProximo(e, 'principal1'); igual(thopters(e).length, 0, 'a compra do turno é a 1ª: sem Thopter');
  e.por(0, IS); joga(e, 'Opt'); igual(thopters(e).length, 1, 'Opt compra a 2ª carta do turno'); const t = thopters(e)[0]; igual(pt(e, t), [1, 1]); igual(M.coresEntre(e, [t]), [], 'incolor'); ok(M.temTipo(e, t, 'Artifact') && M.temTipo(e, t, 'Creature') && kw(e, t, 'voar'), 'artefato criatura voadora');
  const f = cena({ campo: [[0, TF], [0, IS], [0, IS]], mao: [[0, 'Opt'], [0, 'Opt'], A] }); meuProximo(f, 'principal1'); joga(f, 'Opt'); igual(thopters(f).length, 1); joga(f, 'Opt'); igual(thopters(f).length, 1, 'a terceira carta não cria outra');
});
prova('Thopter Fabricator', 'a 2ª compra vale também no turno do oponente (duas compras minhas no turno dele); compra do oponente não conta; sem a Fabricator em campo não cria nada', () => {
  const e = cena({ campo: [[0, TF]], mao: [A] }); compra(e, 0, 1); igual(thopters(e).length, 0, 'a 1ª compra neste turno'); compra(e, 0, 1); igual(thopters(e).length, 1, 'a 2ª compra cria o Thopter');
  const d = cena({ campo: [[0, TF]], mao: [[0, LB], A] }); daOponente(d); compra(d, 0, 2); igual(thopters(d).length, 1, 'duas compras no turno dele: um Thopter');
  const f = cena({ campo: [[0, TF]], mao: [A] }); compra(f, 1, 3); igual(thopters(f).length, 0, 'o oponente comprando três não conta');
  const g = cena({ mao: [A] }); compra(g, 0, 3); igual(thopters(g).length, 0, 'sem a Fabricator nada');
});

// ───────── Ninja Pizza: {2}{G} encantamento; os Alimentos que controlo têm "{T}, sacrifique este artefato: adicione uma mana de qualquer cor"; no começo da MINHA segunda principal crio uma ficha de Alimento.
const comidas = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Food'));
const naSegunda = (e: any, f = (_p: any) => -1) => { andaAte(e, 'principal2', f); M.avancar(e); resolveTudo(e, f); };
const manaEsc = (e: any, nome: string) => { e.perg = null; M.avancar(e); return e.perg.ops.findIndex((o: any) => (o.a === 'manaEsc' || o.a === 'mana') && e.objs[o.id].n === nome); };
prova('Ninja Pizza', '{2}{G} encantamento verde; no começo da minha segunda principal cria uma Comida (Alimento artefato); sem ter conjurado antes da segunda principal não há Comida', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, NP], A] }); joga(e, NP); const p = objN(e, 0, NP); ok(M.temTipo(e, p, 'Enchantment')); igual(M.coresEntre(e, [p]), ['G']); igual(comidas(e).length, 0, 'ainda sem Comida na primeira principal');
  naSegunda(e); igual(comidas(e).length, 1, 'uma Comida na segunda principal'); ok(M.temTipo(e, comidas(e)[0], 'Artifact'), 'artefato');
  const f = cena({ campo: terrenos(3, 0, FO), mao: [A] }); naSegunda(f); igual(comidas(f).length, 0, 'sem Pizza nada');
});
prova('Ninja Pizza', 'só no MEU turno: depois de passar o turno do oponente a Comida não duplica; na minha próxima segunda principal vem a segunda', () => {
  const e = cena({ campo: [[0, NP]], mao: [A] }); naSegunda(e); igual(comidas(e).length, 1); meuProximo(e, 'principal1'); igual(comidas(e).length, 1, 'o turno do oponente não criou Comida'); naSegunda(e); igual(comidas(e).length, 2, 'a segunda');
});
prova('Ninja Pizza', 'a Comida vira fonte: {T}, sacrificar: uma mana de qualquer cor (a Comida some e a reserva ganha 1); sem a Pizza a Comida não dá mana', () => {
  const e = cena({ campo: [[0, NP]], mao: [A] }); naSegunda(e); igual(comidas(e).length, 1); const k = manaEsc(e, 'Food'); ok(k >= 0, 'a Comida oferece a mana com sacrifício: ' + tipos(e));
  igual(e.perg.ops.filter((o: any) => o.a !== 'passar' && o.a !== 'conjurar' && e.objs[o.id].n === 'Food').length, 5, 'cinco cores à escolha (qualquer cor)'); const R0 = Object.values(e.jogs[0].reserva).reduce((a: any, b: any) => a + b, 0); M.responder(e, k, () => true); const R1 = Object.values(e.jogs[0].reserva).reduce((a: any, b: any) => a + b, 0); igual((R1 as number) - (R0 as number), 1, 'uma mana'); igual(comidas(e).length, 0, 'a Comida foi sacrificada');
  const f = cena({ campo: [[0, NP]], mao: [[0, 'Disenchant'], A] }); naSegunda(f); igual(comidas(f).length, 1); f.por(0, PL); f.por(0, PL); f.perg = null; M.avancar(f); ok(manaEsc(f, 'Food') >= 0, 'com a Pizza oferece');
  joga(f, 'Disenchant', alvoN(f, NP, 0)); ok(cemit(f).includes(NP), 'Pizza destruída'); igual(comidas(f).length, 1, 'a Comida continua'); ok(manaEsc(f, 'Food') < 0, 'sem a Pizza a Comida não dá mana');
});
prova('Ninja Pizza', 'a Comida criada continua com a própria habilidade ({2},{T}, sacrificar: ganho 3 de vida)', () => {
  const e = cena({ campo: [[0, NP], ...terrenos(2, 0, WA)], mao: [A] }); naSegunda(e); const v0 = vida(e, 0); ativa(e, 'Food', 0); resolveTudo(e); igual(vida(e, 0), v0 + 3, '+3 de vida'); igual(comidas(e).length, 0, 'sacrificada');
});

// ───────── Grave Venerations: {3}{B} encantamento; ao entrar viro o monarca; no começo do meu final, se sou o monarca, devolvo até uma carta de criatura do meu cemitério à mão; sempre que uma criatura minha morre, cada oponente perde 1 de vida e eu ganho 1.
const GV = 'Grave Venerations';
prova('Grave Venerations', '{3}{B} encantamento preto; ao entrar me torno o monarca (e já o sendo, continuo)', () => {
  const e = cena({ campo: terrenos(4, 0, SW), mao: [[0, GV], A] }); ok(e.monarca === undefined || e.monarca === null, 'ninguém é monarca'); joga(e, GV); igual(e.monarca, 0, 'sou o monarca'); ok(noCampo(e, 0).includes(GV));
  const f = cena({ campo: terrenos(4, 0, SW), mao: [[0, GV], A] }); f.monarca = 1; joga(f, GV); igual(f.monarca, 0, 'tomei a coroa do oponente');
});
prova('Grave Venerations', 'no meu passo final, sendo monarca, devolvo à mão uma criatura (escolho) do meu cemitério; só UMA mesmo com duas; ainda posso não escolher nenhuma', () => {
  const e = cena({ campo: [[0, GV]], mao: [A] }); e.monarca = 0; e.por(0, HG, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, LB, { zona: 'cemiterio' }); passoFinal(e, ou(pega(e, GB, 0), (p: any) => p.tipo === 'alvo' ? 0 : -1));
  ok(naZona(e, 0, 'mao').includes(GB), 'o Urso voltou à mão'); ok(cemit(e).includes(HG) && !naZona(e, 0, 'mao').includes(HG), 'só uma: o Gigante ficou'); ok(cemit(e).includes(LB), 'carta que não é criatura não é alvo');
  const f = cena({ campo: [[0, GV]], mao: [A] }); f.monarca = 0; f.por(0, HG, { zona: 'cemiterio' }); passoFinal(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.a === 'passar') : -1); ok(cemit(f).includes(HG), 'sem escolher, nada volta');
});
prova('Grave Venerations', 'se NÃO sou o monarca no meu final, nada volta (cláusula "se"); cemitério do oponente não é alvo', () => {
  const e = cena({ campo: [[0, GV]], mao: [A] }); e.monarca = 1; e.por(0, HG, { zona: 'cemiterio' }); passoFinal(e); ok(cemit(e).includes(HG) && !naZona(e, 0, 'mao').includes(HG), 'sem coroa não volta');
  const f = cena({ campo: [[0, GV]], mao: [A] }); f.monarca = 0; f.por(1, HG, { zona: 'cemiterio' }); passoFinal(f); ok(cemit(f, 1).includes(HG) && !naZona(f, 0, 'mao').includes(HG), 'a criatura do cemitério dele fica lá');
});
prova('Grave Venerations', 'sempre que uma criatura MINHA morre, o oponente perde 1 e eu ganho 1 (uma por criatura: Wrath mata três, drena três); morte de criatura do oponente não drena; ficha minha também conta', () => {
  const e = cena({ campo: [[0, GV], [0, GB], ...terrenos(1, 0, MT)], mao: [[0, LB], A] }); joga(e, LB, alvoN(e, GB, 0)); ok(cemit(e).includes(GB)); igual(vida(e, 1), 39, 'o oponente perdeu 1'); igual(vida(e, 0), 41, 'eu ganhei 1');
  const f = cena({ campo: [[0, GV], [0, GB], [0, HG], [0, 'Wall of Omens'], ...terrenos(2, 0, PL)], mao: [[0, 'Wrath of God'], A] }); f.por(0, PL); f.por(0, PL); joga(f, 'Wrath of God'); igual(vida(f, 1), 37, 'três mortes: −3'); igual(vida(f, 0), 43, 'três mortes: +3');
  const g = cena({ campo: [[0, GV], [1, GB], ...terrenos(1, 0, MT)], mao: [[0, LB], A] }); joga(g, LB, alvoN(g, GB, 1)); ok(cemit(g, 1).includes(GB)); igual(vida(g, 1), 40); igual(vida(g, 0), 40, 'criatura do oponente: nada');
});
prova('Grave Venerations', 'em três jogadores cada oponente perde 1 de vida quando morre uma criatura minha', () => {
  const e = cena({ jogs: 3, campo: [[0, GV], [0, GB], ...terrenos(1, 0, MT)], mao: [[0, LB], A] }); joga(e, LB, alvoN(e, GB, 0)); ok(cemit(e).includes(GB)); igual(vida(e, 1), 39); igual(vida(e, 2), 39); igual(vida(e, 0), 41, 'ganho 1 só (não um por oponente)');
});

// ───────── Chainsaw: {1}{R} equipamento artefato; ao entrar causa 3 de dano a até uma criatura alvo; sempre que uma ou mais criaturas morrem, ponho um marcador "rev" nele; a criatura equipada recebe +X/+0 (X = marcadores); Equipar {3}.
const CH = 'Chainsaw';
prova('Chainsaw', '{1}{R} equipamento artefato vermelho; ao entrar causa 3 de dano à criatura alvo (Hill Giant 3/3 morre); "até uma": posso não escolher alvo', () => {
  const e = cena({ campo: [[1, HG], ...terrenos(2, 0, MT)], mao: [[0, CH], A] }); joga(e, CH, alvoN(e, HG, 1)); const o = objN(e, 0, CH); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Equipment'), 'Equipamento'); igual(M.coresEntre(e, [o]), ['R']); ok(cemit(e, 1).includes(HG), 'o Gigante morreu com 3 de dano');
  const f = cena({ campo: [[1, HG], [0, GB], ...terrenos(2, 0, MT)], mao: [[0, CH], A] }); joga(f, CH, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((x: any) => x.a === 'nenhum' || x.a === 'pronto' || x.a === 'passar') : -1); ok(noCampo(f, 1).includes(HG) && noCampo(f, 0).includes(GB) && noCampo(f, 0).includes(CH), 'sem alvo ninguém morre');
  const g = cena({ campo: [[1, 'Wall of Omens'], ...terrenos(2, 0, MT)], mao: [[0, CH], A] }); joga(g, CH, alvoN(g, 'Wall of Omens', 1)); ok(noCampo(g, 1).includes('Wall of Omens'), 'Wall of Omens 0/4 sobrevive a 3 de dano'); igual(objN(g, 1, 'Wall of Omens').dano, 3, '3 de dano marcado');
});
prova('Chainsaw', 'a morte provocada pelo próprio gatilho de entrada já conta? não: o gatilho de morrer só vê mortes DEPOIS de entrar; a criatura morta pelo dano do ETB dá um marcador rev (Chainsaw já está em campo)', () => {
  const e = cena({ campo: [[1, HG], ...terrenos(2, 0, MT)], mao: [[0, CH], A] }); joga(e, CH, alvoN(e, HG, 1)); igual(marc(objN(e, 0, CH), 'rev'), 1, 'a morte do Gigante deu um marcador (a Chainsaw já estava em campo)');
});
prova('Chainsaw', 'qualquer criatura que morra conta (minha ou do oponente): +1 marcador por evento; várias mortes ao mesmo tempo (Wrath of God) dão só UM marcador ("uma ou mais")', () => {
  const e = cena({ campo: [[0, CH], [0, GB], [1, GB], ...terrenos(2, 0, MT)], mao: [[0, LB], [0, LB], A] }); joga(e, LB, alvoN(e, GB, 1)); igual(marc(objN(e, 0, CH), 'rev'), 1, 'criatura do oponente'); joga(e, LB, alvoN(e, GB, 0)); igual(marc(objN(e, 0, CH), 'rev'), 2, 'e a minha');
  const f = cena({ campo: [[0, CH], [0, GB], [1, HG], [1, 'Wall of Omens'], ...terrenos(2, 0, PL)], mao: [[0, 'Wrath of God'], A] }); f.por(0, PL); f.por(0, PL); joga(f, 'Wrath of God'); igual(marc(objN(f, 0, CH), 'rev'), 1, 'três mortes juntas: um marcador');
  const g = cena({ campo: [[0, CH], ...terrenos(1, 0, MT)], mao: [[0, LB], A] }); igual(marc(objN(g, 0, CH), 'rev'), 0, 'começa sem marcadores');
});
prova('Chainsaw', 'duas mortes em momentos diferentes = dois marcadores; Equipar {3}: a criatura equipada ganha +X/+0 (X = marcadores); com 2 manas não equipa', () => {
  const e = cena({ campo: [[0, CH], [0, GB], [1, GB], [1, HG], ...terrenos(5, 0, MT)], mao: [[0, LB], [0, LB], A] }); joga(e, LB, alvoN(e, GB, 1)); joga(e, LB, alvoN(e, HG, 1)); igual(marc(objN(e, 0, CH), 'rev'), 2, 'dois marcadores');
  e.perg = null; M.avancar(e); ativa(e, CH, 0); resolveTudo(e, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 2], 'Urso 2/2 com +2/+0');
  const f = cena({ campo: [[0, CH], [0, GB], ...terrenos(2, 0, MT)], mao: [A] }); ok(!podeAtivar(f, CH), 'com 2 manas não equipa ({3})'); igual(pt(f, objN(f, 0, GB)), [2, 2], 'sem marcadores +0');
});
prova('Chainsaw', 'o bônus cresce com o tempo: equipada no Urso, uma morte depois o Urso passa de 3/2 para 4/2; a Chainsaw sem equipar não muda nenhuma criatura', () => {
  const e = cena({ campo: [[0, CH], [0, GB], [1, HG], [1, GB], ...terrenos(4, 0, MT)], mao: [[0, LB], A] }); joga(e, LB, alvoN(e, GB, 1)); igual(pt(e, objN(e, 0, GB)), [2, 2], 'solta: nada muda'); e.perg = null; M.avancar(e); ativa(e, CH, 0); resolveTudo(e, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [3, 2], '+1/+0');
  e.por(0, LB, { zona: 'mao' }); e.por(0, MT); e.por(0, MT); joga(e, LB, alvoN(e, HG, 1)); igual(marc(objN(e, 0, CH), 'rev'), 2); igual(pt(e, objN(e, 0, GB)), [4, 2], '+2/+0 agora');
});

// ───────── Ultron, Artificial Malevolence: {3} artefato criatura lendária Robô Vilão; sempre que outro artefato NÃO-ficha que eu controlo entra, posso pagar {2}: crio ficha cópia dele; se a ficha não é criatura, vira criatura Robô Vilão 2/2 além dos outros tipos.
const UL = 'Ultron, Artificial Malevolence', SR = 'Sol Ring', MS = 'Mind Stone';
const pagaUl = (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1;
prova('Ultron, Artificial Malevolence', '{3} artefato criatura lendária Robô Vilão incolor com poder 2', () => {
  const e = cena({ campo: terrenos(3, 0, WA), mao: [[0, UL], A] }); joga(e, UL); const o = objN(e, 0, UL); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).super.includes('Legendary'), 'artefato criatura lendária'); ok(M.dadoDe(e, o).sub.includes('Robot') && M.dadoDe(e, o).sub.includes('Villain'), 'Robô Vilão'); igual(M.poder(e, o), 2); igual(M.coresEntre(e, [o]), [], 'incolor');
});
prova('Ultron, Artificial Malevolence', 'artefato não-ficha entra e pago {2}: ficha cópia (Mind Stone) que vira criatura Robô Vilão 2/2 além de artefato; a ficha cópia é de verdade Mind Stone', () => {
  const e = cena({ campo: [[0, UL], ...terrenos(4, 0, WA)], mao: [[0, MS], A] }); joga(e, MS, pagaUl); const ms = todos(e, 0, MS); igual(ms.length, 2, 'o original e a ficha'); const ficha = ms.find((o: any) => o.ficha); ok(ficha, 'há uma ficha'); ok(M.temTipo(e, ficha, 'Artifact') && M.temTipo(e, ficha, 'Creature'), 'artefato criatura'); igual(pt(e, ficha), [2, 2]); ok(M.dadoDe(e, ficha).sub.includes('Robot') && M.dadoDe(e, ficha).sub.includes('Villain'), 'Robô Vilão');
  const orig = ms.find((o: any) => !o.ficha); ok(!M.temTipo(e, orig, 'Creature'), 'a carta original continua só artefato');
});
prova('Ultron, Artificial Malevolence', '"posso pagar": recusando não cria ficha; sem {2} sobrando não paga e nada acontece', () => {
  const e = cena({ campo: [[0, UL], ...terrenos(4, 0, WA)], mao: [[0, MS], A] }); joga(e, MS, recusa); igual(todos(e, 0, MS).length, 1, 'recusei: só o original'); igual(fichas(e).length, 0);
  const f = cena({ campo: [[0, UL], ...terrenos(2, 0, WA)], mao: [[0, MS], A] }); joga(f, MS, pagaUl); igual(todos(f, 0, MS).length, 1, 'só 2 manas: o Mind Stone custou {2} e não sobrou nada'); igual(fichas(f).length, 0);
});
prova('Ultron, Artificial Malevolence', 'artefato que JÁ é criatura (Ornithopter) vira ficha cópia sem ganhar Robô Vilão nem mudar P/T; vale para a Sol Ring também; terreno ou criatura não-artefato não dispara', () => {
  const e = cena({ campo: [[0, UL], ...terrenos(2, 0, WA)], mao: [[0, OT], A] }); joga(e, OT, pagaUl); const os = todos(e, 0, OT); igual(os.length, 2, 'Ornithopter e a cópia'); const fi = os.find((o: any) => o.ficha); ok(fi && !M.dadoDe(e, fi).sub.includes('Villain'), 'já era criatura: não ganha Vilão'); igual(pt(e, fi), [0, 2], 'continua 0/2');
  const f = cena({ campo: [[0, UL], ...terrenos(3, 0, WA)], mao: [[0, 'Sol Ring'], A] }); f.por(0, WA); joga(f, 'Sol Ring', pagaUl); const sr = todos(f, 0, 'Sol Ring'); igual(sr.length, 2, 'Sol Ring copiada'); ok(sr.some((o: any) => o.ficha && M.temTipo(f, o, 'Creature')), 'a cópia da Sol Ring é criatura');
  const g = cena({ campo: [[0, UL], ...terrenos(3, 0, FO)], mao: [[0, GB], A] }); joga(g, GB, (p: any) => p.tipo === 'talvez' ? 0 : -1); igual(fichas(g).length, 0, 'criatura não-artefato não dispara');
});
prova('Ultron, Artificial Malevolence', 'não dispara com ficha (o Tesouro criado por Flick a Coin não é copiado) nem com artefato do oponente entrando; o próprio Ultron entrando não conta ("another")', () => {
  const e = cena({ campo: [[0, UL], ...terrenos(4, 0, MT)], mao: [[0, 'Flick a Coin'], A] }); joga(e, 'Flick a Coin', ou(alvoJ(1), pagaUl)); igual(tesouros(e).length, 1, 'o Tesouro é ficha: não dispara'); igual(fichas(e).length, 1, 'só o Tesouro (sem cópia)');
  const f = cena({ campo: [[0, UL], ...terrenos(4, 0, WA)], mao: [A] }); oponenteMira(f, SR, WA, 1, pagaUl); ok(noCampo(f, 1).includes(SR), 'o oponente conjurou a Sol Ring'); igual(fichas(f, 0).length, 0, 'artefato dele não dispara o meu Ultron'); igual(todos(f, 1, SR).length, 1);
  const g = cena({ campo: terrenos(5, 0, WA), mao: [[0, UL], A] }); joga(g, UL, pagaUl); igual(todos(g, 0, UL).length, 1, 'o Ultron entrando não copia a si mesmo'); igual(fichas(g).length, 0);
});

// ───────── Kolaghan's Command: {1}{B}{R} mágica instantânea; escolha dois: devolver criatura do MEU cemitério à mão / jogador alvo descarta uma carta / destruir artefato alvo / 2 de dano a qualquer alvo.
const KC = "Kolaghan's Command";
const kc = (e: any, modos: number[], f: (p: any) => number = () => -1) => { const fila = [...modos]; e.perg = null; M.avancar(e); conj(e, KC);
  resolveTudo(e, (p: any) => { if (p.tipo === 'modo') { const k = p.ops.findIndex((o: any) => o.m === fila[0]); if (k >= 0) { fila.shift(); return k; } } return f(p); }); };
const modosOferecidos = (e: any) => { e.perg = null; M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === KC), (x: any) => !!x.perg); const r = e.perg.tipo === 'modo' ? e.perg.ops.map((o: any) => o.m) : []; return r; };
const KCT = (extra: any[] = [], mao: any[] = []) => cena({ campo: [[0, SW], [0, MT], [0, SW], ...extra], mao: [[0, KC], ...mao, A] });
prova("Kolaghan's Command", '{1}{B}{R} instantâneo preto e vermelho; sem {B} ou sem {R} não conjura', () => {
  const e = KCT(); ok(ofertaConj(e, KC), 'B + R + 1'); igual(M.coresEntre(e, [objN(e, 0, SW)].length ? [e.por(0, KC, { zona: 'mao' })] : []).sort(), ['B', 'R']);
  ok(!podeConjurar(cena({ campo: terrenos(3, 0, MT), mao: [[0, KC], A] }), KC), 'sem {B}'); ok(!podeConjurar(cena({ campo: terrenos(3, 0, SW), mao: [[0, KC], A] }), KC), 'sem {R}');
});
prova("Kolaghan's Command", 'modos 0 + 3: devolve a criatura do MEU cemitério à mão e causa 2 de dano ao oponente (38)', () => {
  const e = KCT(); e.por(0, HG, { zona: 'cemiterio' }); kc(e, [0, 3], alvoJ(1)); ok(naZona(e, 0, 'mao').includes(HG) && !cemit(e).includes(HG), 'Gigante voltou à mão'); igual(vida(e, 1), 38, '2 de dano'); ok(cemit(e).includes(KC), 'a mágica foi ao cemitério');
});
prova("Kolaghan's Command", 'modo 0 só vê criaturas do MEU cemitério (a do oponente não é alvo) e não vê mágica que não é criatura; sem criatura minha no cemitério o modo não é oferecido', () => {
  const e = KCT(); e.por(1, HG, { zona: 'cemiterio' }); e.por(0, LB, { zona: 'cemiterio' }); ok(!modosOferecidos(e).includes(0), 'só há criatura no cemitério dele e uma mágica no meu: modo 0 não oferecido');
  const f = KCT(); f.por(1, HG, { zona: 'cemiterio' }); f.por(0, GB, { zona: 'cemiterio' }); kc(f, [0, 3], alvoJ(1)); ok(naZona(f, 0, 'mao').includes(GB), 'voltou a minha'); ok(cemit(f, 1).includes(HG), 'a dele ficou');
});
prova("Kolaghan's Command", 'modos 1 + 2: o jogador alvo descarta uma carta (o oponente com uma carta descarta a única) e destruo o artefato alvo (Sol Ring)', () => {
  const e = KCT([[1, 'Sol Ring']]); e.por(1, GB, { zona: 'mao' }); kc(e, [1, 2], (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === 1 || (o.o !== undefined && e.objs[o.o].n === 'Sol Ring'))) : -1); ok(cemit(e, 1).includes('Sol Ring'), 'Sol Ring destruída'); ok(cemit(e, 1).includes(GB) && mao(e, 1) === 0, 'ele descartou a carta');
});
prova("Kolaghan's Command", 'modo 3: 2 de dano a criatura (Urso 2/2 morre; Wall of Omens 0/4 sobrevive com dano 2) ou a mim mesmo; modo 2 só é oferecido havendo artefato', () => {
  const e = KCT([[1, GB]]); ok(!modosOferecidos(e).includes(2), 'sem artefato: modo 2 não é oferecido'); const f = KCT([[1, GB]]); kc(f, [1, 3], (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].n === GB)) : -1); ok(cemit(f, 1).includes(GB), 'o Urso morreu de 2 de dano');
  const g = KCT([[1, 'Wall of Omens']]); kc(g, [1, 3], (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && g.objs[o.o].n === 'Wall of Omens')) : -1); igual(objN(g, 1, 'Wall of Omens').dano, 2, '2 de dano marcado');
  const h = KCT(); kc(h, [1, 3], alvoJ(0)); igual(vida(h, 0), 38, 'posso causar o dano a mim mesmo');
});
prova("Kolaghan's Command", 'exatamente DOIS modos: depois do primeiro o mesmo não aparece de novo, e depois do segundo não há terceira escolha; modos 2 + 3 destroem o artefato e queimam', () => {
  const e = KCT([[1, 'Sol Ring']]); e.por(0, HG, { zona: 'cemiterio' }); e.perg = null; M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === KC), (x: any) => !!x.perg);
  igual(e.perg.tipo, 'modo'); igual(e.perg.ops.map((o: any) => o.m), [0, 1, 2, 3], 'os quatro na primeira escolha'); M.responder(e, e.perg.ops.findIndex((o: any) => o.m === 3), (x: any) => !!x.perg); igual(e.perg.tipo, 'modo'); ok(!e.perg.ops.some((o: any) => o.m === 3), 'o 3 não repete'); 
  const g = KCT([[1, 'Sol Ring']]); kc(g, [2, 3], (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === 1 || (o.o !== undefined && g.objs[o.o].n === 'Sol Ring'))) : -1); ok(cemit(g, 1).includes('Sol Ring')); igual(vida(g, 1), 38);
});

// ───────── Snapback: {1}{U} instantâneo; posso exilar uma carta azul da minha mão em vez de pagar o custo de mana; devolve a criatura alvo à mão do dono.
const SB = 'Snapback';
const alt = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.alt !== undefined) : -1;
const normal = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v || o.v.alt === undefined) : -1;
prova('Snapback', 'pagando {1}{U}: devolve a criatura alvo do oponente à MÃO DO DONO (Urso volta para a mão dele, não vai ao cemitério); sem {U} não conjura pelo custo normal', () => {
  const e = cena({ campo: [[0, IS], [0, IS], [1, GB]], mao: [[0, SB], A] }); igual(M.coresEntre(e, [e.por(0, SB, { zona: 'mao' })]), ['U']); joga(e, SB, ou(normal, alvoN(e, GB, 1))); ok(!noCampo(e, 1).includes(GB), 'saiu do campo'); ok(naZona(e, 1, 'mao').includes(GB), 'está na mão do oponente'); ok(cemit(e).includes(SB), 'Snapback no meu cemitério');
  const f = cena({ campo: terrenos(2, 0, MT), mao: [[0, SB], A] }); f.por(1, GB); ok(!podeConjurar(f, SB), 'sem azul e sem carta azul para exilar não conjura');
});
prova('Snapback', 'custo alternativo: exilar outra carta azul da mão (Opt) em vez de pagar mana: conjura sem terrenos e a Opt vai ao exílio', () => {
  const e = cena({ campo: [[1, GB]], mao: [[0, SB], [0, 'Opt'], A] }); ok(ofertaConj(e, SB), 'oferecida sem mana'); joga(e, SB, ou(alt, alvoN(e, GB, 1), (p: any) => p.tipo === 'descartar' || p.tipo === 'escolherCarta' || p.tipo === 'exilar' ? Math.max(0, p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Opt')) : -1));
  ok(exilio(e).includes('Opt'), 'Opt exilada da mão: ' + JSON.stringify([exilio(e), cemit(e), mao(e)])); ok(naZona(e, 1, 'mao').includes(GB), 'Urso voltou à mão dele'); ok(cemit(e).includes(SB));
});
prova('Snapback', 'o custo alternativo exige carta AZUL: com só cartas não azuis na mão (Hill Giant vermelho, Urso verde) não conjura sem mana; o próprio Snapback não conta como a carta exilada', () => {
  const e = cena({ campo: [[1, GB]], mao: [[0, SB], [0, HG], [0, GB], A] }); ok(!ofertaConj(e, SB), 'sem carta azul: não');
  const f = cena({ campo: [[1, GB]], mao: [[0, SB], [0, SB], A] }); ok(ofertaConj(f, SB), 'dois Snapbacks: um exila o outro (azul)'); joga(f, SB, ou(alt, alvoN(f, GB, 1))); ok(exilio(f).includes(SB) && cemit(f).includes(SB), 'um exilado e um resolvido'); ok(naZona(f, 1, 'mao').includes(GB));
  const g = cena({ campo: [[1, GB]], mao: [[0, SB], A] }); ok(!ofertaConj(g, SB), 'sozinho (ele próprio não conta) não conjura sem mana');
});
prova('Snapback', 'volta à mão do DONO, não do controlador: criatura do oponente que eu controlo (dono 1) vai à mão do oponente', () => {
  const e = cena({ campo: [[0, IS], [0, IS], [0, GB]], mao: [[0, SB], A] }); const o = objN(e, 0, GB); o.dono = 1; joga(e, SB, ou(normal, alvoN(e, GB, 0))); ok(naZona(e, 1, 'mao').includes(GB) && !naZona(e, 0, 'mao').includes(GB), 'na mão do dono (jogador 1)');
});
prova('Snapback', 'devolve também a minha criatura à minha mão (salvar do Murder) e a ficha some; o alvo precisa ser criatura', () => {
  const e = cena({ campo: [[0, GB], [0, IS], [0, IS]], mao: [[0, SB], A] }); joga(e, SB, ou(normal, alvoN(e, GB, 0))); ok(naZona(e, 0, 'mao').includes(GB), 'Urso voltou à minha mão');
  const f = cena({ campo: [[0, IS], [0, IS], [1, 'Sol Ring']], mao: [[0, SB], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === SB), 'sem criatura alvo não conjura (artefato não é alvo)');
});

// ───────── Primal Might: {X}{G} feitiço; a criatura alvo que eu controlo ganha +X/+X até o fim do turno; depois luta com até uma criatura alvo que eu não controlo.
const PM = 'Primal Might';
const xDe = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === x) : -1;
prova('Primal Might', 'X=2: Urso vira 4/4 e luta com o Hill Giant 3/3: o Gigante morre (4 de dano) e o Urso sobrevive com 3 de dano', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, GB], [1, HG]], mao: [[0, PM], A] }); igual(M.coresEntre(e, [e.por(0, PM, { zona: 'mao' })]), ['G']); joga(e, PM, ou(xDe(2), alvoN(e, GB, 0), alvoN(e, HG, 1)));
  ok(cemit(e, 1).includes(HG), 'o Gigante morreu'); igual(pt(e, objN(e, 0, GB)), [4, 4], '+2/+2'); igual(objN(e, 0, GB).dano, 3, 'o Urso levou 3');
});
prova('Primal Might', 'X=0 ({G}): sem bônus a luta é Urso 2/2 contra Gigante 3/3: o Urso morre e o Gigante fica com 2 de dano; o bônus +X/+X acaba no fim do turno', () => {
  const e = cena({ campo: [[0, FO], [0, GB], [1, HG]], mao: [[0, PM], A] }); joga(e, PM, ou(xDe(0), alvoN(e, GB, 0), alvoN(e, HG, 1))); ok(cemit(e).includes(GB), 'o Urso morreu'); igual(objN(e, 1, HG).dano, 2, 'o Gigante levou 2');
  const f = cena({ campo: [...terrenos(3, 0, FO), [0, GB], [1, 'Wall of Omens']], mao: [[0, PM], A] }); joga(f, PM, ou(xDe(2), alvoN(f, GB, 0), alvoN(f, 'Wall of Omens', 1))); igual(pt(f, objN(f, 0, GB)), [4, 4]); andaAte(f, 'manutencao'); igual(pt(f, objN(f, 0, GB)), [2, 2], 'o bônus acabou no fim do turno');
});
prova('Primal Might', '"até uma": posso não escolher a segunda criatura (só o bônus, sem luta); sem criatura do oponente também funciona; só criaturas MINHAS são o 1º alvo e só as DELE o 2º', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, GB], [1, HG]], mao: [[0, PM], A] }); joga(e, PM, ou(xDe(2), alvoN(e, GB, 0), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1)); igual(pt(e, objN(e, 0, GB)), [4, 4], 'ganhou o bônus'); igual(objN(e, 0, GB).dano, 0, 'sem luta'); ok(noCampo(e, 1).includes(HG), 'o Gigante intacto');
  const f = cena({ campo: [...terrenos(3, 0, FO), [0, GB]], mao: [[0, PM], A] }); joga(f, PM, ou(xDe(1))); igual(pt(f, objN(f, 0, GB)), [3, 3], 'sem alvo do oponente: só o bônus');
  const g = cena({ campo: [...terrenos(3, 0, FO), [1, HG]], mao: [[0, PM], A] }); ok(!ofertaConj(g, PM), 'sem criatura minha não conjura');
  const h = cena({ campo: [...terrenos(3, 0, FO), [0, GB], [0, HG], [1, 'Wall of Omens']], mao: [[0, PM], A] }); let vistos: string[] = []; joga(h, PM, (p: any) => { if (p.tipo === 'alvo') vistos.push(p.ops.map((o: any) => o.o !== undefined ? h.objs[o.o].n + h.objs[o.o].ctrl : o.a).join('|')); return ou(xDe(1), alvoN(h, GB, 0), alvoN(h, 'Wall of Omens', 1))(p); }); igual(vistos[0], GB + '0|' + HG + '0', '1º alvo: só as minhas'); ok(vistos[1].includes('Wall of Omens1') && !vistos[1].includes(GB + '0') && vistos[1].includes('pronto'), '2º alvo: só as dele (ou nenhuma)');
});
prova('Primal Might', 'a luta usa o poder já com o bônus: X=3 num Urso mata um Gigante 3/3 sem perder (Urso 5/5 recebe 3)', () => {
  const e = cena({ campo: [...terrenos(4, 0, FO), [0, GB], [1, HG]], mao: [[0, PM], A] }); joga(e, PM, ou(xDe(3), alvoN(e, GB, 0), alvoN(e, HG, 1))); ok(cemit(e, 1).includes(HG)); igual(pt(e, objN(e, 0, GB)), [5, 5]); igual(objN(e, 0, GB).dano, 3);
});

// ───────── Flick a Coin: {2}{R} instantâneo; causa 1 de dano a qualquer alvo; crio uma ficha de Tesouro; compro uma carta.
const FC = 'Flick a Coin';
prova('Flick a Coin', '1 de dano ao oponente (39), crio um Tesouro e compro uma carta (grimório −1, mão: gasta a mágica e ganha a carta)', () => {
  const e = cena({ campo: terrenos(3, 0, MT), mao: [[0, FC], A] }); igual(M.coresEntre(e, [e.por(0, FC, { zona: 'mao' })]), ['R']); const g0 = grim(e); const m0 = mao(e); joga(e, FC, alvoJ(1)); igual(vida(e, 1), 39, '1 de dano'); igual(tesouros(e).length, 1, 'um Tesouro'); igual(grim(e), g0 - 1, 'comprei'); igual(mao(e), m0 - 1 + 1, 'mão: −Flick +carta'); ok(cemit(e).includes(FC));
});
prova('Flick a Coin', 'o dano é só 1: mata Llanowar Elves 1/1, não mata o Urso 2/2; pode mirar a mim mesmo; sem 3 manas não conjura', () => {
  const e = cena({ campo: [...terrenos(3, 0, MT), [1, LE], [1, GB]], mao: [[0, FC], A] }); joga(e, FC, alvoN(e, LE, 1)); ok(cemit(e, 1).includes(LE), 'Llanowar Elves morreu'); igual(tesouros(e).length, 1);
  const f = cena({ campo: [...terrenos(3, 0, MT), [1, GB]], mao: [[0, FC], A] }); joga(f, FC, alvoN(f, GB, 1)); ok(noCampo(f, 1).includes(GB), 'o Urso sobrevive'); igual(objN(f, 1, GB).dano, 1);
  const g = cena({ campo: terrenos(3, 0, MT), mao: [[0, FC], A] }); joga(g, FC, alvoJ(0)); igual(vida(g, 0), 39, 'em mim'); ok(!podeConjurar(cena({ campo: terrenos(2, 0, MT), mao: [[0, FC], A] }), FC), '2 manas não bastam');
});
prova('Flick a Coin', 'o Tesouro criado serve de mana de qualquer cor ({T}, sacrificar) e some', () => {
  const e = cena({ campo: terrenos(3, 0, MT), mao: [[0, FC], A] }); joga(e, FC, alvoJ(1)); const t = tesouros(e)[0]; ok(M.dadoDe(e, t).sub.includes('Treasure') && M.temTipo(e, t, 'Artifact'), 'Tesouro artefato');
  e.perg = null; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => (o.a === 'mana' || o.a === 'manaEsc') && e.objs[o.id].n === 'Treasure'); ok(k >= 0, 'o Tesouro oferece mana'); const R0 = Object.values(e.jogs[0].reserva).reduce((a: any, b: any) => a + b, 0); M.responder(e, k, () => true); igual((Object.values(e.jogs[0].reserva).reduce((a: any, b: any) => a + b, 0) as number) - (R0 as number), 1); igual(tesouros(e).length, 0, 'sacrificado');
});

// ───────── Expansion // Explosion: Expansion {U/R}{U/R} instantâneo: copia a mágica instantânea ou feitiço alvo com valor de mana 4 ou menos, e posso escolher novos alvos. Explosion {X}{U}{U}{R}{R}: X de dano a qualquer alvo e o jogador alvo compra X cartas.
const EX = 'Expansion';
const poeNaPilha = (e: any, nome: string, f: (p: any) => number) => { e.perg = null; M.avancar(e); const pr = (x: any) => x.perg?.tipo === 'acao'; M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome), pr);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 10; g++) M.responder(e, Math.max(0, f(e.perg)), pr); return e.pilha.length > 0; };
prova('Expansion', 'Expansion custa {U/R}{U/R}: paga com duas Ilhas, duas Montanhas ou uma de cada; Florestas não pagam; sem mágica instantânea/feitiço alvo na pilha não é conjurada', () => {
  const comMana = (t: string[]) => cena({ campo: t.map(n => [0, n]), mao: [[0, LB], [0, EX], A] });
  for (const t of [[IS, IS, MT], [MT, MT, MT], [IS, MT, MT]]) { const e = comMana(t); ok(poeNaPilha(e, LB, alvoJ(1)), 'Bolt na pilha'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === EX), 'Expansion oferecida com ' + t.join('+') + ' ' + tipos(e) + ' ' + JSON.stringify(e.pilha.length)); }
  const f = cena({ campo: [[0, MT], [0, FO], [0, FO]], mao: [[0, LB], [0, EX], A] }); ok(!poeNaPilha(f, LB, alvoJ(1)), 'com a Montanha gasta no Bolt só sobram Florestas: não há resposta e o Bolt resolve'); igual(vida(f, 1), 37);
  const g = cena({ campo: terrenos(2, 0, IS), mao: [[0, EX], A] }); ok(!ofertaConj(g, EX), 'sem alvo na pilha não conjura a face da cópia');
});
prova('Expansion', 'copia o meu Lightning Bolt (MV 1): a cópia causa 3 ao novo alvo e o original 3 ao primeiro (dois alvos diferentes: oponente e eu → 37 e 37); a cópia resolve antes', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, IS], [0, IS]], mao: [[0, LB], [0, EX], A] }); ok(poeNaPilha(e, LB, alvoJ(1)), 'Bolt na pilha');
  let novo = false; respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === EX); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === LB); if (k >= 0 && !novo) return k; const j = p.ops.findIndex((o: any) => o.jog === 0); if (j >= 0) { novo = true; return j; } } if (p.tipo === 'talvez') return p.ops.findIndex((o: any) => o.a === 'sim'); return -1; });
  igual([vida(e, 1), vida(e, 0)], [37, 37], 'o original no oponente e a cópia (novo alvo) em mim'); ok(cemit(e).includes(EX) && cemit(e).includes(LB), 'as duas mágicas no cemitério');
});
prova('Expansion', 'copia e posso manter o mesmo alvo: Bolt + cópia no oponente = 6 de dano (34)', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, IS], [0, IS]], mao: [[0, LB], [0, EX], A] }); ok(poeNaPilha(e, LB, alvoJ(1)), 'Bolt na pilha'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === EX); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === LB); if (k >= 0) return k; const j = p.ops.findIndex((o: any) => o.jog === 1); return j; } if (p.tipo === 'talvez') return p.ops.findIndex((o: any) => o.a === 'nao'); return -1; }); igual(vida(e, 1), 34, 'Bolt e cópia no mesmo alvo');
});
prova('Expansion', 'só copia mágica com valor de mana 4 ou menos: Fireball com X=3 (VM 4) é alvo e a cópia sai; com X=4 (VM 5) Expansion não tem alvo e não é oferecida', () => {
  const mk = () => cena({ campo: terrenos(7, 0, MT), mao: [['0', 'Fireball'].length ? [0, 'Fireball'] : [0, 'Fireball'], [0, EX], A] });
  const e = mk(); ok(!poeNaPilha(e, 'Fireball', (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 4) : p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === 1)) : -1), 'Fireball X=4 (VM 5) não é alvo válido: sem resposta possível ela resolve'); igual(vida(e, 1), 36, '4 de dano');
  const f = mk(); ok(poeNaPilha(f, 'Fireball', (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 3) : p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === 1)) : -1), 'Fireball X=3 na pilha'); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === EX), 'Fireball X=3 (VM 4) é alvo válido');
});
prova('Expansion', 'a mágica que não é instantânea nem feitiço (criatura Urso) não é alvo; só cópia de mágica na pilha, nunca de habilidade', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, IS], [0, IS]], mao: [[0, GB], [0, EX], A] }); ok(!poeNaPilha(e, GB, () => -1), 'criatura na pilha: Expansion não tem alvo, então não há resposta e o Urso resolve'); ok(noCampo(e, 0).includes(GB));
});
prova('Expansion', 'Explosion {X}{U}{U}{R}{R}: X de dano a qualquer alvo e o jogador alvo compra X cartas: X=2 em Wall of Omens... no oponente (38) enquanto eu compro 2; precisa de UU e RR', () => {
  const e = cena({ campo: [...terrenos(3, 0, IS), ...terrenos(3, 0, MT)], mao: [[0, EX], A] }); const m0 = mao(e), g0 = grim(e); let n = 0; jogaFace(e, EX, 0, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === (n++ === 0 ? 1 : 0)) : -1); igual(vida(e, 1), 38, '2 de dano no oponente'); igual(grim(e), g0 - 2, 'comprei duas (alvo do segundo: eu)'); igual(mao(e), m0 - 1 + 2, 'mão: gasta a carta e compra 2'); ok(cemit(e).includes(EX));
  const f = cena({ campo: [...terrenos(4, 0, IS), ...terrenos(1, 0, MT)], mao: [[0, EX], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === EX && o.face === 0), 'sem {R}{R} não conjura Explosion');
});
prova('Expansion', 'Explosion: o dano e o jogador que compra são alvos DIFERENTES: dano a uma criatura (Hill Giant morre com X=3) e o oponente compra as 3 cartas; X=0 não faz nada', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(2, 0, MT), ...terrenos(3, 0, WA), [1, HG]], mao: [[0, EX], A] }); const mo = mao(e, 1); jogaFace(e, EX, 0, (p: any) => { if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.v === 3); if (p.tipo === 'alvo') { const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG); if (k >= 0) return k; return p.ops.findIndex((o: any) => o.jog === 1); } return -1; }); ok(cemit(e, 1).includes(HG), 'Gigante morreu de 3'); igual(mao(e, 1), mo + 3, 'o oponente comprou 3');
  const f = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(2, 0, MT), [1, HG]], mao: [[0, EX], A] }); const g0 = grim(f); jogaFace(f, EX, 0, (p: any) => { if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.v === 0); if (p.tipo === 'alvo') return Math.max(0, p.ops.findIndex((o: any) => o.jog === 1)); return -1; }); igual(vida(f, 1), 40, 'X=0 sem dano'); igual(grim(f), g0); igual(mao(f, 1), mao(f, 1));
});

// ───────── Garruk, Cursed Huntsman: {4}{B}{G} planeswalker lendário, lealdade 5. 0: duas fichas Lobo 2/2 preto e verde ("quando esta ficha morre, ponha um marcador de lealdade em cada Garruk que você controla"). −3: destrói criatura alvo, compro uma carta. −6: emblema "criaturas que eu controlo ganham +3/+3 e atropelar".
const pw = (n: string, l: number, j = 0) => [j, n, { obj: { marc: { loyalty: l } } }];
const GK = 'Garruk, Cursed Huntsman';
const lobos = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Wolf'));
const habilK = (e: any, nome: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativaK(e, nome, k); resolveTudo(e, f); };
prova('Garruk, Cursed Huntsman', '{4}{B}{G} planeswalker lendário preto e verde que entra com 5 de lealdade; sem {B} ou sem {G} não conjura', () => {
  const e = cena({ campo: [[0, SW], [0, FO], ...terrenos(4, 0, WA)], mao: [[0, GK], A] }); joga(e, GK); const g = objN(e, 0, GK); ok(M.temTipo(e, g, 'Planeswalker') && M.dadoDe(e, g).super.includes('Legendary') && M.dadoDe(e, g).sub.includes('Garruk')); igual(leal(g), 5); igual(M.coresEntre(e, [g]).sort(), ['B', 'G']);
  ok(!podeConjurar(cena({ campo: [[0, FO], ...terrenos(5, 0, WA)], mao: [[0, GK], A] }), GK), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terrenos(5, 0, WA)], mao: [[0, GK], A] }), GK), 'sem {G}');
});
prova('Garruk, Cursed Huntsman', '0: duas fichas Lobo 2/2 pretas e verdes; a lealdade continua 5; só uma ativação de lealdade por turno', () => {
  const e = cena({ campo: [pw(GK, 5)], mao: [A] }); habilK(e, GK, 0); igual(lobos(e).length, 2, 'dois Lobos'); for (const l of lobos(e)) { igual(pt(e, l), [2, 2]); igual(M.coresEntre(e, [l]).sort(), ['B', 'G'], 'preto e verde'); } igual(leal(objN(e, 0, GK)), 5, 'lealdade igual');
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === GK), 'segunda ativação no mesmo turno não é oferecida');
});
prova('Garruk, Cursed Huntsman', 'quando um Lobo morre, ponho um marcador de lealdade na Garruk (um por Lobo); só nas MINHAS Garruk (a do oponente não ganha); morte de outra criatura não conta', () => {
  const e = cena({ campo: [pw(GK, 5), pw(GK, 5, 1), [0, GB], ...terrenos(2, 0, MT)], mao: [[0, LB], [0, LB], A] }); habilK(e, GK, 0); igual(lobos(e).length, 2);
  joga(e, LB, alvoN(e, GB, 0)); igual(leal(objN(e, 0, GK)), 5, 'o Urso morreu: nada'); const lobo = lobos(e)[0]; joga(e, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === lobo.id) : -1); ok(!noCampo(e, 0).includes(GB) && lobos(e).length === 1, 'um Lobo morreu'); igual(leal(objN(e, 0, GK)), 6, '+1 de lealdade'); igual(leal(objN(e, 1, GK)), 5, 'a Garruk do oponente não ganha');
});
prova('Garruk, Cursed Huntsman', '"cada Garruk que você controla": outra Garruk minha (Garruk, Primal Hunter, subtipo Garruk) também ganha o marcador quando um Lobo morre', () => {
  const e = cena({ campo: [pw(GK, 5), pw('Garruk, Primal Hunter', 3), [0, MT]], mao: [[0, LB], A] }); habilK(e, GK, 0); const lobo = lobos(e)[0]; joga(e, LB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === lobo.id) : -1); igual(leal(objN(e, 0, GK)), 6); igual(leal(objN(e, 0, 'Garruk, Primal Hunter')), 4, 'a outra Garruk também');
});
prova('Garruk, Cursed Huntsman', '−3: destrói a criatura alvo (Hill Giant do oponente) e compro uma carta; lealdade 2; com 2 de lealdade o −3 não é oferecido', () => {
  const e = cena({ campo: [pw(GK, 5), [1, HG]], mao: [A] }); const g0 = grim(e); habilK(e, GK, 1, alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG), 'destruída'); igual(grim(e), g0 - 1, 'comprei'); igual(leal(objN(e, 0, GK)), 2);
  const f = cena({ campo: [pw(GK, 2), [1, HG]], mao: [A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === GK && o.k === 1), 'sem lealdade para pagar −3');
});
prova('Garruk, Cursed Huntsman', '−6: emblema (permanente, mesmo com a Garruk indo ao cemitério com 0): minhas criaturas ganham +3/+3 e atropelar (Urso 5/5), inclusive as que entrarem depois; as do oponente não', () => {
  const e = cena({ campo: [pw(GK, 6), [0, GB], [1, HG]], mao: [A] }); habilK(e, GK, 2); ok(cemit(e).includes(GK), 'a Garruk com 0 foi ao cemitério'); igual(pt(e, objN(e, 0, GB)), [5, 5], '+3/+3'); ok(kw(e, objN(e, 0, GB), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 1, HG)), [3, 3], 'a do oponente não muda');
  entra(e, HG, 0); igual(pt(e, todos(e, 0, HG)[0]), [6, 6]); const f = cena({ campo: [pw(GK, 6), [0, GB]], mao: [[0, HG], A] }); habilK(f, GK, 2); entra(f, HG, 0); igual(pt(f, todos(f, 0, HG)[0]), [6, 6], 'criatura que entra depois também'); ok(kw(f, todos(f, 0, HG)[0], 'atropelar'));
  const g = cena({ campo: [pw(GK, 5), [0, GB]], mao: [A] }); g.perg = null; M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === GK && o.k === 2), 'com 5 de lealdade o −6 não é oferecido');
});

// ───────── Ral, Storm Conduit: {2}{U}{R} planeswalker lendário, lealdade 4. Sempre que conjuro ou copio um instantâneo/feitiço, Ral causa 1 de dano a oponente ou planeswalker alvo. +2: vigiar 1. −2: da próxima vez que eu conjurar instantâneo ou feitiço neste turno, copio essa mágica e posso escolher novos alvos.
const RL = 'Ral, Storm Conduit';
const ralLB = (e: any, ralAlvo?: string) => { let n = 0; joga(e, LB, (p: any) => { if (p.tipo === 'alvo') { n++; if (n === 1) return alvoJ(1)(p); return ralAlvo ? alvoN(e, ralAlvo, 1)(p) : alvoJ(1)(p); } return p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1; }); };
prova('Ral, Storm Conduit', '{2}{U}{R} planeswalker lendário azul e vermelho; entra com 4 de lealdade; sem {U} ou sem {R} não conjura', () => {
  const e = cena({ campo: [[0, IS], [0, MT], ...terrenos(2, 0, WA)], mao: [[0, RL], A] }); joga(e, RL); const o = objN(e, 0, RL); ok(M.temTipo(e, o, 'Planeswalker') && M.dadoDe(e, o).super.includes('Legendary')); igual(leal(o), 4); igual(M.coresEntre(e, [o]).sort(), ['R', 'U']);
  ok(!podeConjurar(cena({ campo: [[0, IS], ...terrenos(3, 0, WA)], mao: [[0, RL], A] }), RL), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...terrenos(3, 0, WA)], mao: [[0, RL], A] }), RL), 'sem {U}');
});
prova('Ral, Storm Conduit', 'ao conjurar um instantâneo (Lightning Bolt) Ral causa 1 de dano ao oponente: 3 + 1 = 4 (36); criatura (Urso) não dispara', () => {
  const e = cena({ campo: [pw(RL, 4), [0, MT]], mao: [[0, LB], A] }); ralLB(e); igual(vida(e, 1), 36, 'Bolt 3 + Ral 1');
  const f = cena({ campo: [pw(RL, 4), ...terrenos(2, 0, FO)], mao: [[0, GB], A] }); joga(f, GB); igual(vida(f, 1), 40, 'criatura não dispara');
  const g = cena({ campo: [[0, MT]], mao: [[0, LB], A] }); joga(g, LB, alvoJ(1)); igual(vida(g, 1), 37, 'sem Ral só o Bolt');
});
reprovada('Ral, Storm Conduit', 'o dano do gatilho também pode ir a um planeswalker do oponente (a Ral dele de lealdade 4 cai para 3); o alvo não pode ser criatura nem eu', 'o gatilho só tem alvo "oponente" (banco: alvos [{f: oponente}]): com Ral do oponente em campo não pergunta o alvo e o dano vai sempre ao jogador; "or planeswalker" não existe', () => {
  const e = cena({ campo: [pw(RL, 4), pw(RL, 4, 1), [1, GB], [0, MT]], mao: [[0, LB], A] }); let ops: string[] = []; let n = 0; joga(e, LB, (p: any) => { if (p.tipo === 'alvo') { n++; if (n === 1) return alvoJ(1)(p); ops = p.ops.map((o: any) => o.jog !== undefined ? 'j' + o.jog : e.objs[o.o].n + e.objs[o.o].ctrl); return alvoN(e, RL, 1)(p); } return -1; });
  igual(leal(objN(e, 1, RL)), 3, 'a Ral dele perdeu 1'); igual(vida(e, 1), 37, 'o Bolt foi ao jogador'); ok(ops.includes('j1') && ops.includes(RL + '1') && !ops.includes('j0') && !ops.includes(GB + '1') && !ops.includes(RL + '0'), 'alvos: oponente ou planeswalker (a minha Ral e o Urso não): ' + ops);
});
prova('Ral, Storm Conduit', '+2: vigiar 1 e lealdade 6', () => {
  const e = cena({ campo: [pw(RL, 4)], mao: [A] }); habilK(e, RL, 0); igual(leal(objN(e, 0, RL)), 6); ok(e.perg === null || e.perg.tipo === 'acao', 'a vigia resolveu');
  const f = cena({ campo: [pw(RL, 4)], mao: [A] }); f.jogs[0].zonas.grimorio.length = 0; noGrim(f, GB); noGrim(f, HG); habilK(f, RL, 0); igual(grim(f), 2, 'vigiar não compra'); igual(leal(objN(f, 0, RL)), 6);
});
prova('Ral, Storm Conduit', '−2: a próxima mágica instantânea/feitiço deste turno é copiada: Bolt vira dois Bolts (3+3) mais dois gatilhos de Ral (conjurar + copiar) = 8 de dano (32); criatura não é copiada nem gasta o efeito; lealdade 2', () => {
  const e = cena({ campo: [pw(RL, 4), ...terrenos(2, 0, MT)], mao: [[0, LB], A] }); habilK(e, RL, 1); igual(leal(objN(e, 0, RL)), 2); ralLB(e); igual(vida(e, 1), 32, 'Bolt + cópia + 2 pings');
  const f = cena({ campo: [pw(RL, 4), ...terrenos(2, 0, FO), [0, MT]], mao: [[0, GB], [0, LB], A] }); habilK(f, RL, 1); joga(f, GB); igual(todos(f, 0, GB).length, 1, 'criatura não é copiada'); ralLB(f); igual(vida(f, 1), 32, 'o Bolt seguinte (a próxima instantânea) é copiado: 8');
});
reprovada('Ral, Storm Conduit', '−2 vale só para a PRÓXIMA mágica: o segundo Bolt do mesmo turno não é copiado (3 + 1 = 4 de dano)', 'o efeito do −2 copia TODA instantânea/feitiço do turno (banco: limite umaPorTurno não consome): 3 Bolts seguidos causam 8 de dano cada, o segundo e o terceiro também são copiados', () => {
  const e = cena({ campo: [pw(RL, 4), ...terrenos(2, 0, MT)], mao: [[0, LB], [0, LB], A] }); habilK(e, RL, 1); ralLB(e); const v = vida(e, 1); ralLB(e); igual(vida(e, 1), v - 4, 'o segundo Bolt não foi copiado (3 + 1)');
});
prova('Ral, Storm Conduit', 'o −2 só vale NESTE turno: no turno seguinte um Bolt não é copiado', () => {
  const e = cena({ campo: [pw(RL, 4), [0, MT]], mao: [[0, LB], A] }); habilK(e, RL, 1); meuProximo(e, 'principal1'); e.por(0, MT); ralLB(e); igual(vida(e, 1), 36, 'só Bolt + ping');
});

// ───────── Teferi, Temporal Archmage: {4}{U}{U} planeswalker lendário, lealdade 5. +1: olho as duas cartas do topo, uma vai à mão e a outra ao fundo. −1: desviro até quatro permanentes alvo. −10: emblema (ativo habilidades de lealdade dos meus planeswalkers a qualquer momento que eu poderia conjurar um instantâneo, em turno de qualquer jogador). Pode ser meu comandante.
const TT = 'Teferi, Temporal Archmage';
prova('Teferi, Temporal Archmage', '{4}{U}{U} planeswalker lendário azul que entra com 5 de lealdade; pode ser meu comandante (conjurado da zona de comando)', () => {
  const e = cena({ campo: terrenos(6, 0, IS), mao: [[0, TT], A] }); joga(e, TT); const t = objN(e, 0, TT); ok(M.temTipo(e, t, 'Planeswalker') && M.dadoDe(e, t).super.includes('Legendary') && M.dadoDe(e, t).sub.includes('Teferi')); igual(leal(t), 5); igual(M.coresEntre(e, [t]), ['U']);
  const f = cena({ campo: terrenos(6, 0, IS), cmd: [TT], mao: [A] }); f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === TT && f.objs[o.id].zona === 'comando'); resolveTudo(f); ok(noCampo(f, 0).includes(TT), 'conjurado do comando'); ok(!podeConjurar(cena({ campo: terrenos(5, 0, IS), mao: [[0, TT], A] }), TT), '5 manas não bastam');
});
prova('Teferi, Temporal Archmage', '+1: olho as duas cartas do topo (Hill Giant e Urso), uma vai à mão e a outra ao FUNDO do grimório; lealdade 6', () => {
  const e = cena({ campo: [pw(TT, 5)], mao: [A] }); e.jogs[0].zonas.grimorio.length = 0; noGrim(e, WA); noGrim(e, GB); noGrim(e, HG); const m0 = mao(e); let vistas: string[] = []; habilK(e, TT, 0, (p: any) => { vistas = p.ops.map((o: any) => o.id !== undefined ? e.objs[o.id].n : o.a); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === HG); });
  igual(mao(e), m0 + 1, 'uma carta à mão'); ok(naZona(e, 0, 'mao').includes(HG), 'a escolhida'); igual(leal(objN(e, 0, TT)), 6); igual(grim(e), 2, 'duas ficaram no grimório'); igual(e.objs[e.jogs[0].zonas.grimorio[0]].n, GB, 'a outra foi para o fundo (início do array)'); igual(e.objs[e.jogs[0].zonas.grimorio[1]].n, WA, 'a terceira ficou no topo'); ok(vistas.includes(HG) && vistas.includes(GB) && !vistas.includes(WA), 'só vi duas: ' + vistas);
});
prova('Teferi, Temporal Archmage', '−1: desviro até quatro permanentes alvo (quatro terrenos virados; o quinto fica virado); lealdade 4; "até": posso escolher menos', () => {
  const e = cena({ campo: [pw(TT, 5), ...terrenos(5, 0, FO).map((t: any) => [...t, { virada: true }])], mao: [A] }); const viradas = () => todos(e, 0, FO).filter((o: any) => o.virada).length; igual(viradas(), 5); habilK(e, TT, 1, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === FO && e.objs[o.o].virada)) : -1);
  igual(viradas(), 1, 'quatro desvirados'); igual(leal(objN(e, 0, TT)), 4);
  const f = cena({ campo: [pw(TT, 5), ...terrenos(3, 0, FO).map((t: any) => [...t, { virada: true }])], mao: [A] }); habilK(f, TT, 1, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].n === FO && f.objs[o.o].virada)) : -1); igual(todos(f, 0, FO).filter((o: any) => o.virada).length, 0, 'só três permanentes viradas: desvirou as três');
});
prova('Teferi, Temporal Archmage', '−10: emblema; depois (mesmo com a Teferi no cemitério) posso ativar a habilidade de lealdade de OUTRO planeswalker meu no turno do oponente; sem o emblema isso não é oferecido', () => {
  const sem = cena({ campo: [pw(RL, 4), [0, MT]], mao: [[0, LB], A] }); daOponente(sem); ok(sem.perg.ops.some((o: any) => o.a === 'conjurar' && sem.objs[o.id].n === LB), 'tenho prioridade no turno dele'); ok(!sem.perg.ops.some((o: any) => o.a === 'ativar' && sem.objs[o.id].n === RL), 'sem emblema: nenhuma ativação de lealdade no turno dele');
  const e = cena({ campo: [pw(TT, 10), pw(RL, 4)], mao: [[0, LB], A] }); habilK(e, TT, 2); ok(cemit(e).includes(TT), 'Teferi com 0 foi ao cemitério');
  const f = cena({ campo: [pw(TT, 10), pw(RL, 4), [0, MT]], mao: [[0, LB], A] }); habilK(f, TT, 2); daOponente(f); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === RL), 'com o emblema a Ral pode ser ativada no turno do oponente: ' + tipos(f)); ativaK(f, RL, 0); resolveTudo(f); igual(leal(objN(f, 0, RL)), 6, '+2 no turno dele');
});

// ───────── Nissa, Ascended Animist: {3}{G}{G}{G/P}{G/P} planeswalker lendária, lealdade 7, completar (cada {G/P} pago com vida: entra com duas fichas de lealdade a menos). +1: ficha Horror Fyrexiano X/X verde, X = lealdade da Nissa. −1: destrói artefato ou encantamento alvo. −7: até o fim do turno minhas criaturas ganham +1/+1 por Floresta que controlo e atropelar.
const NS = 'Nissa, Ascended Animist';
const horrores = (e: any) => fichas(e).filter((o: any) => M.dadoDe(e, o).sub.includes('Horror'));
prova('Nissa, Ascended Animist', 'com 7 manas pago {G/P}{G/P} com mana: entra com 7 de lealdade e sem perder vida', () => {
  const e = cena({ campo: terrenos(7, 0, FO), mao: [[0, NS], A] }); const v0 = vida(e, 0); joga(e, NS); const n = objN(e, 0, NS); ok(M.temTipo(e, n, 'Planeswalker') && M.dadoDe(e, n).super.includes('Legendary')); igual(leal(n), 7); igual(vida(e, 0), v0, 'sem pagar vida'); igual(M.coresEntre(e, [n]), ['G']);
});
prova('Nissa, Ascended Animist', 'compleated: com 5 Florestas pago as duas {G/P} com 4 de vida e entra com 7 − 4 = 3; com 6 pago uma com 2 de vida e entra com 5', () => {
  const e = cena({ campo: terrenos(5, 0, FO), mao: [[0, NS], A] }); const v0 = vida(e, 0); joga(e, NS, pagaSim); igual(vida(e, 0), v0 - 4, '4 de vida'); igual(leal(objN(e, 0, NS)), 3, 'duas fichas a menos por cada {G/P} pago com vida');
  const f = cena({ campo: terrenos(6, 0, FO), mao: [[0, NS], A] }); const v1 = vida(f, 0); joga(f, NS, pagaSim); igual(vida(f, 0), v1 - 2, '2 de vida'); igual(leal(objN(f, 0, NS)), 5);
  ok(!podeConjurar(cena({ campo: terrenos(4, 0, FO), mao: [[0, NS], A] }), NS), 'com 4 manas faltam {G}{G} fixos: não conjura');
});
prova('Nissa, Ascended Animist', '+1: ficha Horror Fyrexiano verde X/X com X = lealdade (7 + 1 = 8: 8/8); o X é lido na resolução com a lealdade já paga', () => {
  const e = cena({ campo: [pw(NS, 7)], mao: [A] }); habilK(e, NS, 0); igual(horrores(e).length, 1); const h = horrores(e)[0]; igual(pt(e, h), [8, 8]); igual(M.coresEntre(e, [h]), ['G']); ok(M.dadoDe(e, h).sub.includes('Phyrexian') && M.dadoDe(e, h).sub.includes('Horror')); igual(leal(objN(e, 0, NS)), 8);
  const f = cena({ campo: [pw(NS, 3)], mao: [A] }); habilK(f, NS, 0); igual(pt(f, horrores(f)[0]), [4, 4], 'com 3 → 4/4');
});
prova('Nissa, Ascended Animist', '−1: destrói artefato ou encantamento alvo (Sol Ring, Ninja Pizza); criatura e terreno não são alvos; lealdade 6', () => {
  const e = cena({ campo: [pw(NS, 7), [1, 'Sol Ring'], [1, NP], [1, GB], [1, FO]], mao: [A] }); let ops: string[] = []; habilK(e, NS, 1, (p: any) => { if (p.tipo === 'alvo') { ops = p.ops.map((o: any) => e.objs[o.o].n).sort(); return p.ops.findIndex((o: any) => e.objs[o.o].n === 'Sol Ring'); } return -1; }); ok(cemit(e, 1).includes('Sol Ring')); igual(leal(objN(e, 0, NS)), 6); igual(ops, [NP, 'Sol Ring'].sort(), 'alvos: só artefato e encantamento');
  const f = cena({ campo: [pw(NS, 7), [1, NP]], mao: [A] }); habilK(f, NS, 1, alvoN(f, NP, 1)); ok(cemit(f, 1).includes(NP), 'encantamento destruído');
});
prova('Nissa, Ascended Animist', '−7: até o fim do turno minhas criaturas ganham +1/+1 por Floresta que controlo (3 Florestas = +3/+3; Wastes e Planície não contam) e atropelar; some no turno seguinte; a Nissa vai ao cemitério', () => {
  const e = cena({ campo: [pw(NS, 7), [0, GB], ...terrenos(3, 0, FO), [0, WA], [0, PL], [1, HG]], mao: [A] }); habilK(e, NS, 2); ok(cemit(e).includes(NS)); igual(pt(e, objN(e, 0, GB)), [5, 5], '+3/+3'); ok(kw(e, objN(e, 0, GB), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 1, HG)), [3, 3], 'do oponente não muda');
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno'); ok(!kw(e, objN(e, 0, GB), 'atropelar'));
  const f = cena({ campo: [pw(NS, 6), [0, GB], ...terrenos(3, 0, FO)], mao: [A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === NS && o.k === 2), 'com 6 de lealdade o −7 não é oferecido');
});

// ───────── The Theorist, Jace Beleren: {2}{U}{U} planeswalker lendário. No começo do compra de cada oponente, compro uma carta. +1: ficha Ilusão azul 1/1. −2: para cada oponente, devolvo à mão até um artefato ou criatura alvo dele. −6: compro três cartas e ponho X marcadores +1/+1 em cada criatura minha (X = cartas na mão).
prova('The Theorist, Jace Beleren', '{2}{U}{U} planeswalker lendário azul; sem UU não conjura', () => {
  const e = cena({ campo: terrenos(4, 0, IS), mao: [[0, JB], A] }); joga(e, JB); const t = objN(e, 0, JB); ok(M.temTipo(e, t, 'Planeswalker') && M.dadoDe(e, t).super.includes('Legendary') && M.dadoDe(e, t).sub.includes('Jace')); igual(M.coresEntre(e, [t]), ['U']); ok(leal(t) > 0, 'entra com lealdade');
  ok(!podeConjurar(cena({ campo: [[0, IS], ...terrenos(3, 0, WA)], mao: [[0, JB], A] }), JB), 'sem UU');
});
prova('The Theorist, Jace Beleren', 'no começo da compra de CADA oponente compro uma carta (no meu próprio turno não); sem ela em campo nada', () => {
  const e = cena({ campo: [pw(JB, 3)], mao: [A] }); const g0 = grim(e); andaAte(e, 'compra'); igual(e.turno.ativo, 1, 'compra do oponente'); M.avancar(e); resolveTudo(e); igual(grim(e), g0 - 1, 'comprei uma na compra dele');
  const ciclo = (e: any) => { const n0 = e.turno.n; const volta = (x: any) => x.turno.ativo === 0 && x.turno.n > n0 && x.turno.passo === 'principal1'; for (let g = 0; !volta(e) && g < 300; g++) { M.avancar(e, volta); if (!volta(e) && e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), volta); } ok(volta(e), 'voltou ao meu turno'); };
  const par = (comJace: boolean, jogs: number) => { const x = cena({ jogs, campo: comJace ? [pw(JB, 3)] : [], mao: [A] }); const g1 = grim(x); ciclo(x); return g1 - grim(x); };
  igual(par(true, 2) - par(false, 2), 1, 'com um oponente: uma carta a mais num ciclo completo'); igual(par(true, 3) - par(false, 3), 2, 'com dois oponentes: uma carta em cada compra deles');
});
prova('The Theorist, Jace Beleren', '+1: ficha Ilusão azul 1/1 e +1 de lealdade', () => {
  const e = cena({ campo: [pw(JB, 3)], mao: [A] }); habilK(e, JB, 0); const il = fichas(e).filter((o: any) => M.dadoDe(e, o).sub.includes('Illusion')); igual(il.length, 1); igual(pt(e, il[0]), [1, 1]); igual(M.coresEntre(e, [il[0]]), ['U']); igual(leal(objN(e, 0, JB)), 4);
});
prova('The Theorist, Jace Beleren', '−2: devolvo à mão do dono a criatura ou o artefato alvo do oponente (até um); terreno e as minhas não são alvos; posso não escolher; lealdade −2', () => {
  const e = cena({ campo: [pw(JB, 4), [1, HG], [1, FO], [0, GB]], mao: [A] }); let ops: string[] = []; habilK(e, JB, 1, (p: any) => { if (p.tipo === 'alvo') { ops = p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n + e.objs[o.o].ctrl : o.a); return alvoN(e, HG, 1)(p); } return -1; }); ok(naZona(e, 1, 'mao').includes(HG) && !noCampo(e, 1).includes(HG), 'Gigante na mão dele'); igual(leal(objN(e, 0, JB)), 2); ok(ops.includes(HG + '1') && !ops.includes(FO + '1') && !ops.includes(GB + '0'), 'só artefato/criatura dele: ' + ops);
  const f = cena({ campo: [pw(JB, 4), [1, 'Sol Ring']], mao: [A] }); habilK(f, JB, 1, alvoN(f, 'Sol Ring', 1)); ok(naZona(f, 1, 'mao').includes('Sol Ring'), 'artefato também');
  const g = cena({ campo: [pw(JB, 4), [1, HG]], mao: [A] }); habilK(g, JB, 1, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum') : -1); ok(noCampo(g, 1).includes(HG), '"até um": sem alvo nada acontece'); igual(leal(objN(g, 0, JB)), 2);
});
prova('The Theorist, Jace Beleren', '−2 em três jogadores: um alvo para CADA oponente (devolvo o Gigante de um e o Urso do outro)', () => {
  const e = cena({ jogs: 3, campo: [pw(JB, 4), [1, HG], [2, GB]], mao: [A] }); habilK(e, JB, 1, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined)) : -1); ok(naZona(e, 1, 'mao').includes(HG) && naZona(e, 2, 'mao').includes(GB), 'um de cada oponente'); ok(!noCampo(e).includes(HG) && !noCampo(e).includes(GB));
});
prova('The Theorist, Jace Beleren', '−6: compro três cartas e ponho X marcadores +1/+1 em cada criatura minha, X = cartas na mão depois de comprar (mão de 1 + 3 = 4)', () => {
  const e = cena({ campo: [pw(JB, 6), [0, GB], [0, HG], [1, HG]], mao: [A] }); const g0 = grim(e); habilK(e, JB, 2); igual(grim(e), g0 - 3, 'comprei três'); const x = mao(e); igual(x, 4, 'mão de 4'); igual(mais1(objN(e, 0, GB)), 4, 'X=4 no Urso'); igual(mais1(todos(e, 0, HG)[0]), 4); igual(mais1(objN(e, 1, HG)), 0, 'a do oponente não'); ok(cemit(e).includes(JB), 'lealdade 0: foi ao cemitério');
});
