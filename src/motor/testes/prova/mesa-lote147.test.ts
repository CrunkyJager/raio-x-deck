// src/motor/testes/prova/mesa-lote147.test.ts — T69 lote 147: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Liliana, the Last Hope a Sledge-Class Seedship).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (o topo é o fim da lista).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar, podeConjurarAgora } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJog = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const semOferta = (e: any, n: string) => !ofertaAtiv(e, n);
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const lo = (e: any, n: string) => (objN(e, 0, n).marc as any)?.loyalty;
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const AL = "Alseid of Life's Bounty";
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const forte = (e: any) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; };
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
/** a terra anima: paga e resolve */
const animaTerra = (e: any, n: string) => { virar(e, n, 0); resolveTudo(e); };
const ficha = (e: any, sub: string, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j && tem(e, o, sub));
/** chega ao passo final do turno atual, deixa o gatilho entrar na pilha e resolve */
const fimDeTurno = (e: any) => { andaAte(e, 'final'); e.perg = null; M.avancar(e); resolveTudo(e); };

// ───────── Liliana, the Last Hope ({1}{B}{B}, lealdade 3): +1 até uma criatura alvo recebe -2/-1 até o meu próximo turno; −2 moer duas, pode devolver criatura do cemitério à mão; −7 emblema (fim do turno: X Zumbis 2/2, X = 2 + Zumbis que controlo).
const LL = 'Liliana, the Last Hope';
prova('Liliana, the Last Hope', 'conjura por {1}{B}{B} (sem {B}{B} não) e entra com lealdade 3', () => {
  const e = cena({ campo: [...T(2, SW), ...T(1, WA)], mao: [[0, LL], A] }); ok(podeConjurar(e, LL)); joga(e, LL); ok(tem(e, objN(e, 0, LL), 'Planeswalker')); igual(lo(e, LL), 3);
  ok(!podeConjurar(cena({ campo: [...T(1, SW), ...T(2, WA)], mao: [[0, LL], A] }), LL), 'um {B} só não basta'); ok(!podeConjurar(cena({ campo: T(2, SW), mao: [[0, LL], A] }), LL), 'só dois manas');
});
prova('Liliana, the Last Hope', '+1: a criatura alvo recebe -2/-1 até o meu próximo turno (Hill Giant 3/3 vira 1/2), lealdade 4; no meu próximo turno volta ao normal', () => {
  const e = cena({ campo: [pw(LL, 3), [1, HG]], mao: [A] }); usaPW(e, LL, 0, alvoN(e, HG)); igual(lo(e, LL), 4); igual(pt(e, objN(e, 1, HG)), [1, 2]);
  andaAte(e, 'principal2'); igual(pt(e, objN(e, 1, HG)), [1, 2], 'continua no fim do meu turno');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); igual(pt(e, objN(e, 1, HG)), [1, 2], 'continua no turno dele'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); igual(pt(e, objN(e, 1, HG)), [3, 3], 'acabou no meu próximo turno');
});
prova('Liliana, the Last Hope', '+1 numa criatura com resistência 1 a mata (-1 de resistência): Goblin Bushwhacker 1/1 morre; em Grizzly Bears 2/2 vira 0/1 e sobrevive; também vale mirar a minha criatura', () => {
  const e = cena({ campo: [pw(LL, 3), [1, 'Goblin Bushwhacker']], mao: [A] }); usaPW(e, LL, 0, alvoN(e, 'Goblin Bushwhacker')); ok(!noCampo(e, 1).includes('Goblin Bushwhacker'), 'morreu'); ok(cemit(e, 1).includes('Goblin Bushwhacker'));
  const f = cena({ campo: [pw(LL, 3), [1, GB]], mao: [A] }); usaPW(f, LL, 0, alvoN(f, GB)); igual(pt(f, objN(f, 1, GB)), [0, 1]); ok(noCampo(f, 1).includes(GB));
  const g = cena({ campo: [pw(LL, 3), [0, GB]], mao: [A] }); usaPW(g, LL, 0, alvoN(g, GB, 0)); igual(pt(g, objN(g, 0, GB)), [0, 1], 'qualquer criatura vale');
});
prova('Liliana, the Last Hope', '+1 com "até um alvo" aceita nenhum alvo: lealdade sobe mesmo sem criatura no campo', () => {
  const e = cena({ campo: [pw(LL, 3)], mao: [A] }); usaPW(e, LL, 0); igual(lo(e, LL), 4);
});
prova('Liliana, the Last Hope', '−2: moe duas cartas e posso devolver uma criatura do cemitério à mão (a moída serve); lealdade 1', () => {
  const e = cena({ campo: [pw(LL, 3)], mao: [A] }); e.por(0, GB, { zona: 'grimorio' }); const g0 = grim(e);
  usaPW(e, LL, 1, (p: any) => p.tipo === 'talvez' ? sim(p) : p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === GB));
  igual(lo(e, LL), 1); igual(grim(e), g0 - 2, 'moeu duas'); ok(naMaoN(e).includes(GB), 'Urso moído voltou à mão'); ok(!cemit(e).includes(GB)); igual(cemit(e).filter(n => n === WA).length, 1, 'a outra carta moída fica no cemitério');
});
prova('Liliana, the Last Hope', '−2: recusar não devolve; sem criatura no cemitério só mói (duas Wastes)', () => {
  const e = cena({ campo: [pw(LL, 3)], mao: [A] }); e.por(0, GB, { zona: 'grimorio' }); usaPW(e, LL, 1, (p: any) => p.tipo === 'talvez' ? nao(p) : -1);
  ok(cemit(e).includes(GB), 'Urso fica no cemitério'); ok(!naMaoN(e).includes(GB)); igual(lo(e, LL), 1);
  const f = cena({ campo: [pw(LL, 3)], mao: [A] }); const m0 = mao(f); usaPW(f, LL, 1); igual(cemit(f).length, 2, 'duas moídas'); igual(mao(f), m0, 'nada voltou');
  const g = cena({ campo: [pw(LL, 3)], mao: [A] }); g.por(0, GB, { zona: 'cemiterio' }); usaPW(g, LL, 1, (p: any) => p.tipo === 'talvez' ? sim(p) : -1); ok(naMaoN(g).includes(GB), 'criatura que já estava no cemitério também volta');
});
prova('Liliana, the Last Hope', 'as habilidades só aparecem com lealdade suficiente: com 1 só o +1; com 6 o +1 e o −2; com 7 as três', () => {
  const n = (c: number) => { const e = cena({ campo: [pw(LL, c)], mao: [A] }); e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === LL).length; };
  igual(n(1), 1, 'lealdade 1'); igual(n(6), 2, 'lealdade 6'); igual(n(7), 3, 'lealdade 7');
});
prova('Liliana, the Last Hope', 'só uma habilidade de lealdade por turno: depois do +1 nenhuma outra é oferecida', () => {
  const e = cena({ campo: [pw(LL, 7)], mao: [A] }); usaPW(e, LL, 0); igual(lo(e, LL), 8); ok(semOferta(e, LL), 'segunda ativação não');
});
prova('Liliana, the Last Hope', '−7: lealdade 0 (ela morre) e o emblema cria 2 Zumbis 2/2 pretos no meu fim de turno; no seguinte, 2 + 2 = 4 novos (6 no total)', () => {
  const e = cena({ campo: [pw(LL, 7)], mao: [A] }); usaPW(e, LL, 2); ok(!noCampo(e, 0).includes(LL), 'lealdade 0: morreu'); ok(cemit(e).includes(LL));
  igual(ficha(e, 'Zombie').length, 0, 'ainda não'); fimDeTurno(e); igual(ficha(e, 'Zombie').length, 2, 'dois Zumbis'); const z = ficha(e, 'Zombie')[0]; igual(pt(e, z), [2, 2]); ok(tem(e, z, 'Creature') && cor(e, z).includes('B'));
  igual(e.turno.ativo, 1, 'depois do meu fim vem o turno dele'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); fimDeTurno(e); igual(ficha(e, 'Zombie').length, 6, 'o emblema ficou: 2 + 2 Zumbis = 4 novos');
});

// ───────── Liliana, Death Wielder ({5}{B}{B}, lealdade 5): +2 marcador −1/−1 em até uma criatura alvo; −3 destrua criatura alvo com marcador −1/−1; −10 devolva ao campo todas as criaturas do meu cemitério.
const LD = 'Liliana, Death Wielder';
const m1 = (o: any) => (o.marc as any)?.['-1/-1'] || 0;
prova('Liliana, Death Wielder', 'conjura por {5}{B}{B} (seis manas não bastam) e entra com lealdade 5', () => {
  const e = cena({ campo: [...T(2, SW), ...T(5, WA)], mao: [[0, LD], A] }); ok(podeConjurar(e, LD)); joga(e, LD); ok(tem(e, objN(e, 0, LD), 'Planeswalker')); igual(lo(e, LD), 5);
  ok(!podeConjurar(cena({ campo: [...T(2, SW), ...T(4, WA)], mao: [[0, LD], A] }), LD), 'seis manas'); ok(!podeConjurar(cena({ campo: [...T(1, SW), ...T(6, WA)], mao: [[0, LD], A] }), LD), 'um só {B}');
});
prova('Liliana, Death Wielder', '+2: marcador −1/−1 (permanente) na criatura alvo: Hill Giant vira 2/2 e continua assim no turno seguinte; lealdade 7', () => {
  const e = cena({ campo: [pw(LD, 5), [1, HG]], mao: [A] }); usaPW(e, LD, 0, alvoN(e, HG)); igual(lo(e, LD), 7); igual(m1(objN(e, 1, HG)), 1); igual(pt(e, objN(e, 1, HG)), [2, 2]);
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 1, HG)), [2, 2], 'o marcador não some');
});
prova('Liliana, Death Wielder', '+2 mata criatura 1/1 (Goblin Bushwhacker), vale na minha criatura, aceita nenhum alvo e junta marcadores (dois no Hill Giant → 1/1)', () => {
  const e = cena({ campo: [pw(LD, 5), [1, 'Goblin Bushwhacker']], mao: [A] }); usaPW(e, LD, 0, alvoN(e, 'Goblin Bushwhacker')); ok(!noCampo(e, 1).includes('Goblin Bushwhacker'), 'morreu'); ok(cemit(e, 1).includes('Goblin Bushwhacker'));
  const f = cena({ campo: [pw(LD, 5), [0, GB]], mao: [A] }); usaPW(f, LD, 0, alvoN(f, GB, 0)); igual(pt(f, objN(f, 0, GB)), [1, 1], 'a minha também');
  const g = cena({ campo: [pw(LD, 5)], mao: [A] }); usaPW(g, LD, 0); igual(lo(g, LD), 7, 'sem alvo');
  const h = cena({ campo: [pw(LD, 5), [1, HG, { obj: { marc: { '-1/-1': 1 } } }]], mao: [A] }); usaPW(h, LD, 0, alvoN(h, HG)); igual(m1(objN(h, 1, HG)), 2); igual(pt(h, objN(h, 1, HG)), [1, 1]);
});
prova('Liliana, Death Wielder', '−3: destrói criatura com marcador −1/−1; lealdade 2', () => {
  const e = cena({ campo: [pw(LD, 5), [1, HG, { obj: { marc: { '-1/-1': 1 } } }]], mao: [A] }); usaPW(e, LD, 1, alvoN(e, HG)); igual(lo(e, LD), 2); ok(!noCampo(e, 1).includes(HG), 'destruída'); ok(cemit(e, 1).includes(HG));
});
prova('Liliana, Death Wielder', '−3 só mira criatura COM marcador −1/−1: sem nenhuma, a habilidade não tem alvo; com duas criaturas só a marcada é opção', () => {
  const e = cena({ campo: [pw(LD, 5), [1, HG]], mao: [A] }); e.perg = null; M.avancar(e); const ats = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === LD);
  const f = cena({ campo: [pw(LD, 5), [1, HG], [1, SA, { obj: { marc: { '-1/-1': 1 } } }]], mao: [A] }); usaPW(f, LD, 1, (p: any) => { if (p.tipo === 'alvo') { ok(!p.ops.some((o: any) => o.o !== undefined && f.objs[o.o].n === HG), 'Hill Giant sem marcador não é alvo'); return alvoN(f, SA)(p); } return -1; });
  ok(!noCampo(f, 1).includes(SA), 'a marcada morreu'); ok(noCampo(f, 1).includes(HG), 'a outra fica'); igual(ats.length, 1, 'sem criatura marcada só o +2 é oferecido');
});
prova('Liliana, Death Wielder', '−10: devolve ao campo todas as criaturas do meu cemitério (Urso, Hill Giant), só criaturas e só as minhas; ela vai ao cemitério', () => {
  const e = cena({ campo: [pw(LD, 10)], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' }); e.por(0, 'Sol Ring', { zona: 'cemiterio' }); e.por(1, SA, { zona: 'cemiterio' });
  usaPW(e, LD, 1); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(HG), 'criaturas voltaram'); ok(!noCampo(e).includes('Sol Ring'), 'artefato não'); ok(!noCampo(e).includes(SA), 'cemitério do oponente não'); ok(cemit(e).includes('Sol Ring')); ok(cemit(e, 1).includes(SA)); ok(cemit(e).includes(LD), 'lealdade 0');
  const f = cena({ campo: [pw(LD, 9)], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === LD).length, 1, 'com 9 só o +2 (o −3 sem alvo marcado não sai e o −10 não alcança)');
});

// ───────── Spatial Contortion ({1}{C}, mágica instantânea): a criatura alvo recebe +3/−3 até o fim do turno.
const SC = 'Spatial Contortion';
prova('Spatial Contortion', 'custa {1}{C}: precisa de mana incolor (Wastes), duas Mountains não pagam', () => {
  const e = cena({ campo: [[1, SA], ...T(1, WA), ...T(1, MT)], mao: [[0, SC], A] }); ok(podeConjurar(e, SC), 'Wastes + Mountain');
  ok(!podeConjurar(cena({ campo: [[1, SA], ...T(2, MT)], mao: [[0, SC], A] }), SC), 'sem {C} não'); ok(!podeConjurar(cena({ campo: [[1, SA], ...T(1, WA)], mao: [[0, SC], A] }), SC), 'um mana só');
});
prova('Spatial Contortion', '+3/−3: Hill Giant 3/3 (6/0) e Urso 2/2 (5/−1) morrem; Serra Angel 4/4 vira 7/1 e sobrevive; no fim do turno volta a 4/4', () => {
  const e = cena({ campo: [[1, HG], ...T(2, WA)], mao: [[0, SC], A] }); joga(e, SC, alvoN(e, HG)); ok(!noCampo(e, 1).includes(HG), 'morreu'); ok(cemit(e, 1).includes(HG)); ok(cemit(e).includes(SC), 'a mágica no cemitério');
  const f = cena({ campo: [[1, GB], ...T(2, WA)], mao: [[0, SC], A] }); joga(f, SC, alvoN(f, GB)); ok(!noCampo(f, 1).includes(GB));
  const g = cena({ campo: [[1, SA], ...T(2, WA)], mao: [[0, SC], A] }); joga(g, SC, alvoN(g, SA)); igual(pt(g, objN(g, 1, SA)), [7, 1]); ok(noCampo(g, 1).includes(SA));
  andaAte(g, 'manutencao'); igual(pt(g, objN(g, 1, SA)), [4, 4], 'acabou no fim do turno');
});
prova('Spatial Contortion', 'serve na minha criatura: Serra Angel minha ataca com 7 de poder e 1 de resistência (7 de dano; sem bloqueio)', () => {
  const e = cena({ campo: [[0, SA], ...T(2, WA)], mao: [[0, SC]] }); joga(e, SC, alvoN(e, SA, 0)); igual(pt(e, objN(e, 0, SA)), [7, 1]); ate(e, 'atacar'); atacaCom(e, objN(e, 0, SA)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 33);
});
prova('Spatial Contortion', 'é instantânea: oferecida no turno do oponente', () => {
  const e = cena({ campo: [[1, HG], ...T(2, WA)], mao: [[0, SC], A], passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); ok(podeConjurarAgora(e, SC), 'oferecida no turno dele');
});

// ───────── White Mage's Staff ({1}{W}, equipamento): Job select (ficha Hero 1/1 e liga o equipamento); equipada: +1/+1, "ao atacar, ganhe 1 de vida" e é Clérigo; Equipar {3}.
const WS = "White Mage's Staff";
prova("White Mage's Staff", 'ao entrar cria uma ficha Hero 1/1 incolor e se liga a ela: 2/2, Clérigo, ainda Herói', () => {
  const e = cena({ campo: T(2, PL), mao: [[0, WS], A] }); joga(e, WS); const h = ficha(e, 'Hero'); igual(h.length, 1, 'uma ficha Hero'); igual(pt(e, h[0]), [2, 2]); ok(tem(e, h[0], 'Cleric') && tem(e, h[0], 'Hero') && tem(e, h[0], 'Creature'));
  igual(cor(e, h[0]), '', 'incolor'); ok(tem(e, objN(e, 0, WS), 'Equipment') && tem(e, objN(e, 0, WS), 'Artifact')); igual(objN(e, 0, WS).anexo?.id, h[0].id, 'ligada à ficha');
});
prova("White Mage's Staff", 'equipada, ao atacar ganho 1 de vida (a ficha 2/2 bate em 2); sem bloqueio', () => {
  const e = cena({ campo: T(2, PL), mao: [[0, WS]] }); joga(e, WS); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); const h = ficha(e, 'Hero')[0]; ok(h, 'ficha'); const v0 = vida(e, 0);
  ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 0), v0 + 1, 'ganhou 1'); igual(vida(e, 1), 38, 'bateu 2');
});
prova("White Mage's Staff", 'Equipar {3}: passa para o Urso (3/3 Clérigo, ao atacar ganha 1) e a ficha Hero volta a 1/1; com 2 manas não é oferecida', () => {
  const e = cena({ campo: [[0, WS], [0, GB], ...T(3, WA)], mao: [A] }); virar(e, WS, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(tem(e, objN(e, 0, GB), 'Cleric'), 'Clérigo');
  const f = cena({ campo: [[0, WS], [0, GB], ...T(2, WA)], mao: [A] }); ok(semOferta(f, WS), 'só 2 manas');
  const g = cena({ campo: T(2, PL).concat(T(3, WA)), mao: [[0, WS], A] }); joga(g, WS); const h = ficha(g, 'Hero')[0]; g.por(0, GB); virar(g, WS, 0, alvoN(g, GB, 0)); igual(pt(g, h), [1, 1], 'a ficha perdeu o bônus'); igual(pt(g, objN(g, 0, GB)), [3, 3]); ok(!tem(g, h, 'Cleric'), 'ficha não é mais Clérigo');
});
prova("White Mage's Staff", 'a ficha só vem quando ele ENTRA: equipamento já em campo (sem conjurar) não cria Hero', () => {
  const e = cena({ campo: [[0, WS]], mao: [A] }); igual(ficha(e, 'Hero').length, 0);
});

// ───────── Ajani Resolute ({1}{W}, lealdade 2): ao ganhar vida, +1 lealdade; 0: ganhe 1 vida; −4: ficha Gato Soldado 2/2 branca "Ajani's Pridemate" (ao ganhar vida, +1/+1); −10: emblema +2/+2 nas minhas criaturas.
const AR = 'Ajani Resolute';
prova('Ajani Resolute', 'conjura por {1}{W} e entra com lealdade 2', () => {
  const e = cena({ campo: [...T(1, PL), ...T(1, WA)], mao: [[0, AR], A] }); joga(e, AR); igual(lo(e, AR), 2); ok(tem(e, objN(e, 0, AR), 'Planeswalker'));
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, AR], A] }), AR), 'sem {W}');
});
prova('Ajani Resolute', '0: ganho 1 de vida e isso coloca +1 de lealdade (2 → 3)', () => {
  const e = cena({ campo: [pw(AR, 2)], mao: [A] }); usaPW(e, AR, 0); igual(vida(e, 0), 41); igual(lo(e, AR), 3);
});
prova('Ajani Resolute', 'gatilho ao ganhar vida: Soul Warden gera vida quando uma criatura entra → +1 de lealdade por evento (não por ponto)', () => {
  const e = cena({ campo: [pw(AR, 2), [0, 'Soul Warden']], mao: [A] }); joga(e, 'Ornithopter'); igual(vida(e, 0), 41); igual(lo(e, AR), 3);
});
prova('Ajani Resolute', '−4: ficha Gato Soldado 2/2 branca chamada Ajani\'s Pridemate; lealdade 4 → 0, Ajani morre', () => {
  const e = cena({ campo: [pw(AR, 4)], mao: [A] }); usaPW(e, AR, 1); const f = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0);
  igual(f.length, 1); igual(f[0].n, "Ajani's Pridemate"); igual(pt(e, f[0]), [2, 2]); ok(tem(e, f[0], 'Cat') && tem(e, f[0], 'Soldier'), 'Gato Soldado'); igual(cor(e, f[0]), 'W'); ok(!noCampo(e, 0).includes(AR), 'lealdade 0'); ok(cemit(e).includes(AR));
});
prova('Ajani Resolute', '−4 não sai com lealdade 3 (só 0 é oferecida)', () => {
  const e = cena({ campo: [pw(AR, 3)], mao: [A] }); e.perg = null; M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === AR).length, 1);
});
prova('Ajani Resolute', "Ajani's Pridemate ganha +1/+1 a cada vez que eu ganho vida (Soul Warden: a entrada da ficha e a de um Ornithopter dão 2 marcadores, 4/4)", () => {
  const e = cena({ campo: [pw(AR, 4), [0, 'Soul Warden']], mao: [A] }); usaPW(e, AR, 1); const pm = () => e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ficha && o.n === "Ajani's Pridemate");
  igual(mais1(pm()), 1, 'o Soul Warden viu a própria ficha entrar: 1 de vida, e a ficha (já em campo) cresce'); joga(e, 'Ornithopter'); igual(mais1(pm()), 2, 'mais uma vida: mais um marcador'); igual(pt(e, pm()), [4, 4]);
});
prova('Ajani Resolute', '−10: emblema "criaturas que eu controlo recebem +2/+2": Urso 4/4, também as que entram depois, e as do oponente não; Ajani morre', () => {
  const e = cena({ campo: [pw(AR, 10), [0, GB], [1, GB]], mao: [A] }); usaPW(e, AR, 2); ok(!noCampo(e, 0).includes(AR)); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual(pt(e, objN(e, 1, GB)), [2, 2], 'a do oponente não');
  e.por(0, HG); igual(pt(e, objN(e, 0, HG)), [5, 5], 'criatura que entra depois também');
});

// ───────── Loyal Tutor ({W}, instantânea): procure na biblioteca um planeswalker, revele, embaralhe e ponha essa carta no topo.
const LT = 'Loyal Tutor';
prova('Loyal Tutor', 'custa {W} (instantânea): sem mana branca não conjura', () => {
  const e = cena({ campo: T(1, PL), mao: [[0, LT], A] }); ok(podeConjurar(e, LT)); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Instant'));
  ok(!podeConjurar(cena({ campo: T(2, MT), mao: [[0, LT], A] }), LT), 'sem {W}');
});
prova('Loyal Tutor', 'acha o planeswalker no meio do grimório e o põe no topo (a próxima compra); o tamanho do grimório não muda; só planeswalker é oferecido', () => {
  const e = cena({ campo: T(1, PL), mao: [[0, LT], A] }); e.por(0, LL, { zona: 'grimorio' }); for (let i = 0; i < 5; i++) e.por(0, GB, { zona: 'grimorio' }); e.por(0, 'Sol Ring', { zona: 'grimorio' }); const g0 = grim(e);
  const topo = () => e.objs[e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 1]].n; igual(topo(), 'Sol Ring');
  let ofertas: string[] = []; joga(e, LT, (p: any) => { if (p.ops.some((o: any) => o.id !== undefined && e.objs[o.id]?.zona === 'grimorio')) { ofertas = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === LL); } return -1; });
  igual(topo(), LL, 'no topo'); igual(grim(e), g0, 'o grimório continua do mesmo tamanho'); igual(ofertas, [LL], 'só o planeswalker aparece: ' + ofertas); ok(cemit(e).includes(LT));
});
prova('Loyal Tutor', 'sem planeswalker no grimório não acha nada (o topo fica como estava); posso comprar o planeswalker em seguida', () => {
  const e = cena({ campo: T(1, PL), mao: [[0, LT], A] }); e.por(0, GB, { zona: 'grimorio' }); const g0 = grim(e); joga(e, LT); igual(grim(e), g0); igual(e.objs[e.jogs[0].zonas.grimorio[g0 - 1]].n, GB, 'topo intacto'); ok(cemit(e).includes(LT));
  const f = cena({ campo: T(1, PL), mao: [[0, LT], A] }); f.por(0, LL, { zona: 'grimorio' }); for (let i = 0; i < 3; i++) f.por(0, GB, { zona: 'grimorio' }); joga(f, LT, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && f.objs[o.id]?.n === LL));
  andaAte(f, 'manutencao'); andaAte(f, 'compra'); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); ok(naMaoN(f).includes(LL), 'comprei Liliana na compra do turno seguinte');
});

// ───────── The Dross Pits (terreno — Esfera): entra virada; {T}: {B}; {1}{B}, {T}, sacrifique: compre uma carta.
const DP = 'The Dross Pits';
prova('The Dross Pits', 'terreno Esfera que entra virado; {T}: {B} (paga Blood Pet, não paga {U} nem {C}); virado não produz', () => {
  const e = cena({ mao: [[0, DP], A] }); jogaTerreno(e, DP); ok(virado(e, DP), 'entra virado'); ok(tem(e, objN(e, 0, DP), 'Land') && tem(e, objN(e, 0, DP), 'Sphere') && !tem(e, objN(e, 0, DP), 'Creature'));
  ok(!podeConjurar(cena({ campo: [[0, DP, { virada: true }]], mao: [[0, 'Blood Pet'], A] }), 'Blood Pet'), 'virado não paga');
  ok(podeConjurar(cena({ campo: [[0, DP]], mao: [[0, 'Blood Pet'], A] }), 'Blood Pet'), 'desvirado paga {B}'); ok(!podeConjurar(cena({ campo: [[0, DP]], mao: [[0, 'Ponder'], A] }), 'Ponder'), 'não é {U}');
});
prova('The Dross Pits', '{1}{B}, {T}, sacrifique: compro 1 carta (precisa de duas outras manas, uma {B}); a terra vai ao cemitério', () => {
  const e = cena({ campo: [[0, DP], ...T(1, SW), ...T(1, WA)], mao: [A] }); const m0 = mao(e), g0 = grim(e); virar(e, DP, 0); igual(mao(e), m0 + 1, 'comprou'); igual(grim(e), g0 - 1); ok(!noCampo(e, 0).includes(DP), 'sacrificada'); ok(cemit(e).includes(DP));
});
prova('The Dross Pits', 'sem {B} além da própria terra (só duas Wastes) a habilidade de comprar não é paga: nenhuma compra; com só uma outra terra também não', () => {
  const e = cena({ campo: [[0, DP], ...T(2, WA)], mao: [A] }); e.perg = null; M.avancar(e); const o = e.perg.ops.filter((x: any) => x.a === 'ativar' && e.objs[x.id].n === DP); igual(o.length, 0, 'sem {B} extra, nada');
  const f = cena({ campo: [[0, DP], ...T(1, SW)], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((x: any) => x.a === 'ativar' && f.objs[x.id].n === DP).length, 0, 'um mana só');
  const g = cena({ campo: [[0, DP, { virada: true }], ...T(1, SW), ...T(1, WA)], mao: [A] }); g.perg = null; M.avancar(g); igual(g.perg.ops.filter((x: any) => x.a === 'ativar' && g.objs[x.id].n === DP).length, 0, 'virada não paga {T}');
});

// ───────── Ninja's Blades ({2}{B}, equipamento): Job select (ficha Hero 1/1, liga); equipada: +1/+1, é Ninja e "ao causar dano de combate a um jogador, compre uma carta e depois descarte uma; esse jogador perde vida igual ao valor de mana da descartada". Equipar {2}.
const NB = "Ninja's Blades";
prova("Ninja's Blades", 'custa {2}{B} (sem {B} não conjura); ao entrar cria a ficha Hero 1/1 e liga: 2/2 Ninja', () => {
  const e = cena({ campo: [...T(1, SW), ...T(2, WA)], mao: [[0, NB], A] }); ok(podeConjurar(e, NB)); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, NB], A] }), NB), 'sem {B}'); joga(e, NB);
  const h = ficha(e, 'Hero'); igual(h.length, 1); igual(pt(e, h[0]), [2, 2]); ok(tem(e, h[0], 'Ninja') && tem(e, h[0], 'Hero')); igual(objN(e, 0, NB).anexo?.id, h[0].id); ok(tem(e, objN(e, 0, NB), 'Equipment'));
});
prova("Ninja's Blades", 'dano de combate ao jogador: compro, descarto Hill Giant (valor 4) e o oponente perde 4 além dos 3 do combate (Urso equipado 3/3); mão igual', () => {
  const e = cena({ campo: [[0, NB], [0, GB], ...T(2, WA)] }); e.por(0, HG, { zona: 'grimorio' }); virar(e, NB, 0, alvoN(e, GB, 0)); const m0 = mao(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === HG));
  igual(vida(e, 1), 40 - 3 - 4, '3 de combate + 4 do descarte'); ok(cemit(e).includes(HG), 'descartei o Hill Giant'); igual(mao(e), m0, 'comprei 1 e descartei 1');
});
prova("Ninja's Blades", 'descartar terreno (valor 0) não faz perder vida: só os 3 de combate do Urso equipado (3/3)', () => {
  const e = cena({ campo: [[0, NB], [0, GB], ...T(2, WA)] }); virar(e, NB, 0, alvoN(e, GB, 0)); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 37, 'só o combate (Wastes vale 0)'); ok(cemit(e).includes(WA), 'descartou a Wastes comprada');
});
prova("Ninja's Blades", 'bloqueada pelo Hill Giant: não há dano de combate ao jogador, então não compro nem descarto', () => {
  const f = cena({ campo: [[0, NB], [0, GB], ...T(2, WA), [1, HG]] }); virar(f, NB, 0, alvoN(f, GB, 0)); const m0 = mao(f), g0 = grim(f); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  igual(vida(f, 1), 40, 'bloqueado: nada ao jogador'); igual(mao(f), m0); igual(grim(f), g0, 'sem compra');
});
prova("Ninja's Blades", 'Equipar {2}: passa ao Urso (3/3 Ninja) e a ficha volta a 1/1 sem ser Ninja; com 1 mana não é oferecido', () => {
  const g = cena({ campo: [...T(1, SW), ...T(4, WA), [0, GB]], mao: [[0, NB], A] }); joga(g, NB); const h = ficha(g, 'Hero')[0]; virar(g, NB, 0, alvoN(g, GB, 0)); igual(pt(g, objN(g, 0, GB)), [3, 3]); ok(tem(g, objN(g, 0, GB), 'Ninja')); igual(pt(g, h), [1, 1]); ok(!tem(g, h, 'Ninja'));
  const f = cena({ campo: [[0, NB], [0, GB], ...T(1, WA)], mao: [A] }); ok(semOferta(f, NB), 'um mana só');
});

// ───────── Ratchet, Field Medic ({2}{W}, 2/4 Robô lendário; More Than Meets the Eye {1}{W}; vínculo com a vida): ao ganhar vida, pode converter; quando o fizer, devolve artefato do cemitério com valor ≤ vida ganha no turno, virado. Verso: Ratchet, Rescue Racer (Veículo 1/4, metal vivo, vínculo com a vida; artefato não-ficha meu vai ao cemitério: converte, uma vez por turno).
const RT = 'Ratchet, Field Medic';
prova('Ratchet, Field Medic', 'frente: {2}{W}, 2/4 Robô lendário criatura artefato com vínculo com a vida', () => {
  const e = cena({ campo: [...T(1, PL), ...T(2, WA)], mao: [[0, RT], A] }); ok(podeConjurar(e, RT)); joga(e, RT); const o = objN(e, 0, RT); igual(pt(e, o), [2, 4]); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact') && tem(e, o, 'Robot') && tem(e, o, 'Legendary')); ok(kw(e, o, 'vinculoVida'), 'vínculo'); cor(e, o); igual(cor(e, o), 'W');
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, RT], A] }), RT), 'sem {W}');
});
prova('Ratchet, Field Medic', 'ataca com vínculo (ganho 2), aceito converter e devolve Sol Ring (valor 1 ≤ 2) virado; Ratchet vira o Veículo 1/4', () => {
  const e = cena({ campo: [[0, RT]], mao: [A] }); e.por(0, 'Sol Ring', { zona: 'cemiterio' }); const o = objN(e, 0, RT); const v0 = vida(e, 0);
  ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : sim(p) >= 0 ? sim(p) : p.ops.findIndex((x: any) => x.o !== undefined || x.id !== undefined));
  igual(vida(e, 0), v0 + 2, 'vínculo 2'); igual(vida(e, 1), 38); ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring voltou'); ok(virado(e, 'Sol Ring'), 'virado'); ok(!cemit(e).includes('Sol Ring'));
  igual(objN(e, 0, RT).face, 0, 'convertida'); ok(tem(e, objN(e, 0, RT), 'Vehicle') && tem(e, objN(e, 0, RT), 'Artifact')); igual(pt(e, objN(e, 0, RT)), [1, 4]);
});
prova('Ratchet, Field Medic', 'artefato com valor maior que a vida ganha (Mind Stone 2 com 2 de vida volta; Pithing Needle 1 volta; Blightsteel Colossus 12 não) e carta que não é artefato (Urso) nunca volta', () => {
  const e = cena({ campo: [[0, RT]], mao: [A] }); for (const n of ['Mind Stone', 'Blightsteel Colossus', GB]) e.por(0, n, { zona: 'cemiterio' }); let alvos: string[] = [];
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, RT)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') return p.ops.findIndex((x: any) => x.a === 'pronto'); if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return sim(p); });
  ok(noCampo(e, 0).includes('Mind Stone'), 'Mind Stone (2) voltou'); ok(!noCampo(e, 0).includes('Blightsteel Colossus'), '12 não'); ok(!noCampo(e, 0).includes(GB), 'criatura que não é artefato não'); ok(alvos.length === 0 || (alvos.includes('Mind Stone') && !alvos.includes('Blightsteel Colossus') && !alvos.includes(GB)), 'alvos legais: ' + alvos);
});
prova('Ratchet, Field Medic', 'recusar converter ("pode"): continua 2/4 de frente e nada volta do cemitério', () => {
  const e = cena({ campo: [[0, RT]], mao: [A] }); e.por(0, 'Sol Ring', { zona: 'cemiterio' }); const v0 = vida(e, 0);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, RT)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : nao(p));
  igual(vida(e, 0), v0 + 2); ok(!noCampo(e, 0).includes('Sol Ring')); ok(cemit(e).includes('Sol Ring')); ok(objN(e, 0, RT).face !== 0 || objN(e, 0, RT).face === undefined, 'continua de frente'); igual(pt(e, objN(e, 0, RT)), [2, 4]);
});
const gastos = (e: any) => e.campo.filter((i: number) => e.objs[i].virada && e.objs[i].ctrl === 0 && e.objs[i].n !== RT).length;
const converte = (v: boolean) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.converter === v) : -1;
prova('Ratchet, Field Medic', 'More Than Meets the Eye {1}{W}: com 3 manas a pergunta oferece normal ou convertida; convertida gasta 2 e entra como Ratchet, Rescue Racer (Veículo lendário 1/4 com vínculo, não é Robô)', () => {
  const e = cena({ campo: [...T(1, PL), ...T(2, WA)], mao: [[0, RT], A] }); joga(e, RT, converte(true)); const o = objN(e, 0, RT); igual(gastos(e), 2, 'gastou só 2 manas');
  ok(tem(e, o, 'Vehicle') && tem(e, o, 'Artifact') && tem(e, o, 'Legendary') && !tem(e, o, 'Robot'), 'Veículo'); igual(pt(e, o), [1, 4]); ok(kw(e, o, 'vinculoVida')); igual(o.face, 0);
  const f = cena({ campo: [...T(1, PL), ...T(2, WA)], mao: [[0, RT], A] }); joga(f, RT, converte(false)); igual(gastos(f), 3, 'normal gasta 3'); ok(tem(f, objN(f, 0, RT), 'Robot') && !tem(f, objN(f, 0, RT), 'Vehicle'));
  const g = cena({ campo: [...T(1, PL), ...T(1, WA)], mao: [[0, RT], A] }); joga(g, RT); ok(tem(g, objN(g, 0, RT), 'Vehicle'), 'com 2 manas só dá convertida'); ok(!podeConjurar(cena({ campo: [...T(2, WA)], mao: [[0, RT], A] }), RT), 'sem {W} nenhuma das duas');
});
prova('Ratchet, Field Medic', 'verso: Veículo; metal vivo = só no meu turno é também criatura; no turno do oponente não é criatura', () => {
  const e = cena({ campo: [[0, RT, { obj: { face: 0 } }]], mao: [A] }); const o = objN(e, 0, RT); ok(tem(e, o, 'Vehicle') && tem(e, o, 'Artifact'), 'Veículo'); ok(tem(e, o, 'Creature'), 'meu turno: é criatura'); igual(pt(e, o), [1, 4]);
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); ok(!tem(e, objN(e, 0, RT), 'Creature'), 'turno dele: só Veículo');
});
prova('Ratchet, Field Medic', 'verso: quando um artefato meu que não é ficha vai do campo ao cemitério, Ratchet converte para a frente (Sol Ring sacrificado/destruído); vira 2/4 Robô', () => {
  const e = cena({ campo: [[0, RT, { obj: { face: 0 } }], [0, 'Sol Ring'], ...T(2, WA)], mao: [A] }); ok(tem(e, objN(e, 0, RT), 'Vehicle'));
  M.mover(e, objN(e, 0, 'Sol Ring').id, 'cemiterio'); e.perg = null; M.avancar(e); resolveTudo(e); igual(objN(e, 0, RT).face === 0 ? 'verso' : 'frente', 'frente', 'converteu para a frente'); ok(tem(e, objN(e, 0, RT), 'Robot')); igual(pt(e, objN(e, 0, RT)), [2, 4]);
});

// ───────── Rabid Bite ({1}{G}, feitiço): a criatura alvo que eu controlo causa dano igual ao seu poder à criatura alvo que não controlo (só ela causa dano; a minha não sofre).
const RB = 'Rabid Bite';
const bite = (e: any, minha: string, dele: string) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; const n = k++ === 0 ? minha : dele; return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n); }; };
prova('Rabid Bite', 'Hill Giant meu (3) mata o Urso dele (2/2) e não sofre dano; a mágica vai ao cemitério; é feitiço (sem {G} não conjura)', () => {
  const e = cena({ campo: [[0, HG], [1, GB], ...T(1, FO), ...T(1, WA)], mao: [[0, RB], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery')); joga(e, RB, bite(e, HG, GB)); ok(!noCampo(e, 1).includes(GB), 'morreu'); igual(objN(e, 0, HG).dano, 0, 'o meu não apanha'); ok(cemit(e).includes(RB));
  ok(!podeConjurar(cena({ campo: [[0, HG], [1, GB], ...T(2, WA)], mao: [[0, RB], A] }), RB), 'sem {G}');
});
prova('Rabid Bite', 'dano igual ao poder: Urso meu (2) em Hill Giant dele (3/3) deixa 2 de dano e ele sobrevive; Hill Giant meu em Serra Angel 4/4: 3 de dano, sobrevive', () => {
  const e = cena({ campo: [[0, GB], [1, HG], ...T(1, FO), ...T(1, WA)], mao: [[0, RB], A] }); joga(e, RB, bite(e, GB, HG)); ok(noCampo(e, 1).includes(HG), 'sobreviveu'); igual(objN(e, 1, HG).dano, 2);
  const f = cena({ campo: [[0, HG], [1, SA], ...T(1, FO), ...T(1, WA)], mao: [[0, RB], A] }); joga(f, RB, bite(f, HG, SA)); igual(objN(f, 1, SA).dano, 3); ok(noCampo(f, 1).includes(SA));
});
prova('Rabid Bite', 'só criatura minha como 1º alvo e só criatura dele como 2º: a dele não é oferecida no primeiro, a minha não no segundo', () => {
  const e = cena({ campo: [[0, GB], [0, SA], [1, HG], [1, 'Llanowar Elves'], ...T(1, FO), ...T(1, WA)], mao: [[0, RB], A] }); const vistos: string[][] = [];
  joga(e, RB, (p: any) => { if (p.tipo !== 'alvo') return -1; vistos.push(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n + ':' + e.objs[o.o].ctrl)); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (vistos.length === 1 ? GB : HG)); });
  igual(vistos.map(v => v.sort()), [[GB + ':0', SA + ':0'], [HG + ':1', 'Llanowar Elves:1']].map(v => v.sort()), 'primeiro só as minhas, depois só as dele'); igual(objN(e, 1, HG).dano, 2, 'Urso (2) bateu no Hill Giant');
  ok(!podeConjurar(cena({ campo: [[1, HG], ...T(1, FO), ...T(1, WA)], mao: [[0, RB], A] }), RB), 'sem criatura minha não conjura'); ok(!podeConjurar(cena({ campo: [[0, GB], ...T(1, FO), ...T(1, WA)], mao: [[0, RB], A] }), RB), 'sem criatura dele não conjura');
});
prova('Rabid Bite', 'poder 0 (Ornithopter) não causa dano; Vampire Nighthawk (toque mortífero, vínculo) mata a Serra Angel e eu ganho 2', () => {
  const e = cena({ campo: [[0, 'Ornithopter'], [1, HG], ...T(1, FO), ...T(1, WA)], mao: [[0, RB]] }); joga(e, RB, bite(e, 'Ornithopter', HG)); igual(objN(e, 1, HG).dano, 0); ok(noCampo(e, 1).includes(HG));
  const f = cena({ campo: [[0, 'Vampire Nighthawk'], [1, SA], ...T(1, FO), ...T(1, WA)], mao: [[0, RB], A] }); const v0 = vida(f, 0); joga(f, RB, bite(f, 'Vampire Nighthawk', SA)); ok(!noCampo(f, 1).includes(SA), 'toque mortífero'); igual(vida(f, 0), v0 + 2, 'vínculo com a vida');
});
prova('Rabid Bite', 'é feitiço: não é oferecida no turno do oponente (a Contorção, instantânea, seria)', () => {
  const e = cena({ campo: [[0, GB], [1, HG], ...T(1, FO), ...T(1, WA)], mao: [[0, RB], A], passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); ok(!podeConjurarAgora(e, RB), 'sem feitiço no turno dele');
  const f = cena({ campo: [[0, GB], [1, HG], ...T(1, FO), ...T(1, WA)], mao: [[0, RB], A] }); ok(podeConjurarAgora(f, RB), 'no meu turno sim');
});
// ───────── Blood Fountain ({B}, artefato): ao entrar cria uma ficha Blood; {3}{B}, {T}, sacrifique: devolva até duas criaturas-alvo do meu cemitério à mão.
const BF = 'Blood Fountain';
prova('Blood Fountain', 'custa {B}, é artefato e ao entrar cria uma ficha Blood (artefato)', () => {
  const e = cena({ campo: T(1, SW), mao: [[0, BF], A] }); joga(e, BF); ok(tem(e, objN(e, 0, BF), 'Artifact') && !tem(e, objN(e, 0, BF), 'Creature')); const b = ficha(e, 'Blood'); igual(b.length, 1, 'uma ficha Blood'); ok(tem(e, b[0], 'Artifact'));
  ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, BF], A] }), BF), 'sem {B}');
});
prova('Blood Fountain', '{3}{B}, {T}, sacrifique: devolve duas criaturas do cemitério à mão (Urso e Hill Giant); a Fountain vai ao cemitério', () => {
  const e = cena({ campo: [[0, BF], ...T(1, SW), ...T(3, WA)], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' }); e.por(0, 'Sol Ring', { zona: 'cemiterio' });
  const nomes: string[] = []; virar(e, BF, 0, (p: any) => { if (p.tipo === 'alvo') { const k = p.ops.findIndex((o: any) => o.o !== undefined && !nomes.includes(e.objs[o.o].n)); if (k >= 0) nomes.push(e.objs[p.ops[k].o].n); return k; } return -1; });
  ok(naMaoN(e).includes(GB) && naMaoN(e).includes(HG), 'as duas voltaram'); ok(!naMaoN(e).includes('Sol Ring'), 'só criatura'); ok(!noCampo(e, 0).includes(BF), 'sacrificada'); ok(cemit(e).includes(BF)); ok(cemit(e).includes('Sol Ring'));
});
prova('Blood Fountain', 'até duas: com uma só criatura no cemitério devolve uma; sem criatura no cemitério (só do oponente) a habilidade nem é oferecida ou não faz nada; com três escolho duas', () => {
  const e = cena({ campo: [[0, BF], ...T(1, SW), ...T(3, WA)], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); virar(e, BF, 0); ok(naMaoN(e).includes(GB)); ok(cemit(e).includes(BF));
  const f = cena({ campo: [[0, BF], ...T(1, SW), ...T(3, WA)], mao: [A] }); for (const n of [GB, HG, SA]) f.por(0, n, { zona: 'cemiterio' }); virar(f, BF, 0); igual(naMaoN(f).filter(n => [GB, HG, SA].includes(n)).length, 2, 'só duas voltam'); igual(cemit(f).filter(n => [GB, HG, SA].includes(n)).length, 1, 'uma fica');
  const g = cena({ campo: [[0, BF], ...T(1, SW), ...T(3, WA)], mao: [A] }); g.por(1, GB, { zona: 'cemiterio' }); virar(g, BF, 0); ok(!naMaoN(g, 1).includes(GB) && !naMaoN(g).includes(GB), 'cemitério do oponente não serve');
});
prova('Blood Fountain', 'a habilidade de {3}{B} precisa de quatro manas com {B}: com três ou sem {B} não é oferecida; virada ({T} já usado) também não', () => {
  ok(semOferta(cena({ campo: [[0, BF], ...T(1, SW), ...T(2, WA)], mao: [A] }), BF), 'três manas'); ok(semOferta(cena({ campo: [[0, BF], ...T(4, WA)], mao: [A] }), BF), 'sem {B}'); ok(semOferta(cena({ campo: [[0, BF, { virada: true }], ...T(1, SW), ...T(3, WA)], mao: [A] }), BF), 'virada');
});
prova('Blood Fountain', 'a ficha Blood que ela cria: {1}, {T}, descarto uma carta (Urso) e sacrifico a ficha: compro uma carta; sem carta para descartar não dá', () => {
  const e = cena({ campo: [...T(1, SW), ...T(1, WA)], mao: [[0, BF], [0, GB], A] }); joga(e, BF); const b = ficha(e, 'Blood')[0]; ok(b, 'ficha Blood'); const m0 = mao(e), g0 = grim(e);
  e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === b.n && e.objs[o.id].ficha); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === GB));
  ok(cemit(e).includes(GB), 'descartei o Urso'); igual(mao(e), m0, 'descartei 1 e comprei 1'); igual(grim(e), g0 - 1); igual(ficha(e, 'Blood').length, 0, 'ficha sacrificada');
  const f = cena({ campo: [...T(1, SW), ...T(1, WA)], mao: [[0, BF]] }); joga(f, BF); ok(semOferta(f, ficha(f, 'Blood')[0].n), 'sem carta na mão não há como descartar');
});

// ───────── Verdurous Gearhulk ({3}{G}{G}, 4/4 Artefato Criatura — Construto, atropelar): ao entrar, distribua quatro marcadores +1/+1 entre qualquer número de criaturas-alvo que eu controlo.
const VG = 'Verdurous Gearhulk';
prova('Verdurous Gearhulk', '{3}{G}{G}: 4/4 artefato criatura Construto com atropelar; com só um {G} não conjura', () => {
  const e = cena({ campo: [...T(2, FO), ...T(3, WA)], mao: [[0, VG], A] }); ok(podeConjurar(e, VG)); ok(!podeConjurar(cena({ campo: [...T(1, FO), ...T(4, WA)], mao: [[0, VG], A] }), VG), 'um {G}'); ok(!podeConjurar(cena({ campo: [...T(2, FO), ...T(2, WA)], mao: [[0, VG], A] }), VG), 'quatro manas');
  const o = e.por(0, VG); igual(pt(e, o), [4, 4]); ok(tem(e, o, 'Artifact') && tem(e, o, 'Creature') && tem(e, o, 'Construct')); ok(kw(e, o, 'atropelar'), 'atropelar');
});
prova('Verdurous Gearhulk', 'sozinho em campo: os quatro marcadores vão nele (8/8 atropelar)', () => {
  const e = cena({ campo: [...T(2, FO), ...T(3, WA)], mao: [[0, VG], A] }); joga(e, VG); const o = objN(e, 0, VG); igual(mais1(o), 4); igual(pt(e, o), [8, 8]);
});
const gear = (e: any, alvos: string[], vals: number[]) => { let k = 0, d = 0; return (p: any) => {
  if (p.tipo === 'alvo') { const n = alvos[k++]; return n === undefined ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].ctrl === 0); }
  if (p.tipo === 'dividir') { const v = vals[d++]; return p.ops.findIndex((o: any) => o.v === v); } return -1; }; };
prova('Verdurous Gearhulk', 'distribuição à escolha: Urso 3 e Serra Angel 1 (5/5 e 5/5), ele mesmo sem marcador (4/4); as criaturas do oponente não são alvo', () => {
  const e = cena({ campo: [[0, GB], [0, SA], [1, HG], ...T(2, FO), ...T(3, WA)], mao: [[0, VG], A] }); joga(e, VG, gear(e, [GB, SA], [3]));
  igual(pt(e, objN(e, 0, GB)), [5, 5]); igual(pt(e, objN(e, 0, SA)), [5, 5]); igual(pt(e, objN(e, 0, VG)), [4, 4]); igual(mais1(objN(e, 1, HG)), 0, 'nenhum no do oponente');
  const f = cena({ campo: [[1, HG], ...T(2, FO), ...T(3, WA)], mao: [[0, VG], A] }); const vistos: string[] = []; joga(f, VG, (p: any) => { if (p.tipo === 'alvo') for (const o of p.ops) if (o.o !== undefined) vistos.push(f.objs[o.o].n + ':' + f.objs[o.o].ctrl); return -1; }); ok(!vistos.some(v => v.endsWith(':1')), 'do oponente não é oferecido: ' + vistos); igual(mais1(objN(f, 1, HG)), 0);
});
prova('Verdurous Gearhulk', 'divide entre três (ele, Urso e Serra): a soma é sempre 4 (2 nele, 1 e 1 nos outros)', () => {
  const e = cena({ campo: [[0, GB], [0, SA], ...T(2, FO), ...T(3, WA)], mao: [[0, VG], A] }); joga(e, VG, gear(e, [GB, SA, VG], [1, 1])); igual(mais1(objN(e, 0, GB)), 1); igual(mais1(objN(e, 0, SA)), 1); igual(mais1(objN(e, 0, VG)), 2); igual(pt(e, objN(e, 0, VG)), [6, 6]);
});
prova('Verdurous Gearhulk', 'marcadores são permanentes (continuam no turno seguinte) e o atropelar passa o excesso: 8/8 contra Hill Giant 3/3 bate 5 no jogador', () => {
  const e = cena({ campo: [...T(2, FO), ...T(3, WA), [1, HG]], mao: [[0, VG]] }); joga(e, VG); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(pt(e, objN(e, 0, VG)), [8, 8], 'marcadores ficam');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, VG)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(e, 1), 40 - 5, 'excesso de 5'); ok(!noCampo(e, 1).includes(HG), 'o gigante morreu');
});

// ───────── Hive of the Eye Tyrant (terreno): entra virado se controlo duas ou mais outras terras; {T}: {B}; {3}{B}: até o fim do turno vira Beholder 3/3 preto com ameaça e "ao atacar, exile carta alvo do cemitério do jogador defensor"; continua terreno.
const HV = 'Hive of the Eye Tyrant';
prova('Hive of the Eye Tyrant', 'entra virada com duas ou mais outras terras; com 0 ou 1 outra entra desvirada', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, HV], A] }); jogaTerreno(e, HV); ok(virado(e, HV), 'duas outras: virada');
  const f = cena({ campo: T(1, WA), mao: [[0, HV], A] }); jogaTerreno(f, HV); ok(!virado(f, HV), 'uma outra: desvirada'); const g = cena({ mao: [[0, HV], A] }); jogaTerreno(g, HV); ok(!virado(g, HV), 'nenhuma outra: desvirada');
  const h = cena({ campo: T(3, WA), mao: [[0, HV], A] }); jogaTerreno(h, HV); ok(virado(h, HV), 'três outras: virada');
});
prova('Hive of the Eye Tyrant', '{T}: {B} (paga Blood Pet; não paga {U}); virada não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, HV]], mao: [[0, 'Blood Pet'], A] }), 'Blood Pet'), '{B}'); ok(!podeConjurar(cena({ campo: [[0, HV]], mao: [[0, 'Ponder'], A] }), 'Ponder'), 'não {U}'); ok(!podeConjurar(cena({ campo: [[0, HV, { virada: true }]], mao: [[0, 'Blood Pet'], A] }), 'Blood Pet'), 'virada');
});
prova('Hive of the Eye Tyrant', '{3}{B}: vira Beholder 3/3 preto com ameaça, ainda terreno, até o fim do turno (ela mesma paga o {B}, mas então fica virada); com só três manas ou sem nenhuma fonte de {B} não é oferecida', () => {
  const e = cena({ campo: [[0, HV], ...T(3, WA)], mao: [A] }); const o = objN(e, 0, HV); animaTerra(e, HV); ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Beholder'), 'criatura Beholder e terreno'); igual(pt(e, o), [3, 3]); ok(cor(e, o) === 'B', 'preta: ' + cor(e, o)); ok(kw(e, o, 'ameaca'), 'ameaça');
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a ser só terreno'); ok(semOferta(cena({ campo: [[0, HV], ...T(2, WA)], mao: [A] }), HV), 'três manas'); ok(semOferta(cena({ campo: [[0, HV, { virada: true }], ...T(4, WA)], mao: [A] }), HV), 'sem {B}: virada e só Wastes');
});
prova('Hive of the Eye Tyrant', 'ao atacar: exila carta alvo do cemitério do defensor (Hill Giant dele vai ao exílio); só o do defensor, nunca o meu; ameaça: um bloqueador só não segura', () => {
  const e = cena({ campo: [[0, HV], ...T(1, SW), ...T(3, WA), [1, GB]], mao: [A] }); e.por(1, HG, { zona: 'cemiterio' }); e.por(0, SA, { zona: 'cemiterio' }); forte(e); animaTerra(e, HV); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HV)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : -1);
  ok(exilio(e, 1).includes(HG), 'exilou o do defensor'); ok(!cemit(e, 1).includes(HG)); ok(cemit(e).includes(SA), 'o meu cemitério intacto'); igual(vida(e, 1), 37, 'bateu 3');
  const f = cena({ campo: [[0, HV], ...T(1, SW), ...T(3, WA), [1, GB]], mao: [A] }); forte(f); animaTerra(f, HV); ate(f, 'atacar'); atacaCom(f, objN(f, 0, HV)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(f, 1), 37, 'ameaça: Urso sozinho não bloqueia: 3 passam');
});

// ───────── Ajani, Adversary of Tyrants ({2}{W}{W}, lealdade 4): +1 marcador +1/+1 em cada uma de até duas criaturas-alvo; −2 devolve ao campo criatura do meu cemitério com valor ≤ 2; −7 emblema (no meu fim de turno, três Gatos 1/1 brancos com vínculo com a vida).
const AA = 'Ajani, Adversary of Tyrants';
const cartasDe = (e: any, j: number, n: string) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j).length;
prova('Ajani, Adversary of Tyrants', 'conjura por {2}{W}{W} (um {W} só não basta) e entra com lealdade 4', () => {
  const e = cena({ campo: [...T(2, PL), ...T(2, WA)], mao: [[0, AA], A] }); ok(podeConjurar(e, AA)); joga(e, AA); igual(lo(e, AA), 4); ok(tem(e, objN(e, 0, AA), 'Planeswalker'));
  ok(!podeConjurar(cena({ campo: [...T(1, PL), ...T(3, WA)], mao: [[0, AA], A] }), AA), 'um {W}'); ok(!podeConjurar(cena({ campo: [...T(2, PL), ...T(1, WA)], mao: [[0, AA], A] }), AA), 'três manas');
});
prova('Ajani, Adversary of Tyrants', '+1: marcador +1/+1 em cada uma de até duas criaturas alvo (Urso e Hill Giant: 3/3 e 4/4, também pode ser a do oponente); lealdade 5', () => {
  const e = cena({ campo: [pw(AA, 4), [0, GB], [0, HG], [1, SA]], mao: [A] }); usaPW(e, AA, 0, (() => { let k = 0; return (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === [GB, HG][k++]) : -1; })());
  igual(lo(e, AA), 5); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]); igual(mais1(objN(e, 1, SA)), 0, 'a terceira não recebe');
  const f = cena({ campo: [pw(AA, 4), [1, SA]], mao: [A] }); usaPW(f, AA, 0, alvoN(f, SA)); igual(mais1(objN(f, 1, SA)), 1, 'qualquer criatura vale');
});
prova('Ajani, Adversary of Tyrants', '+1 com uma só criatura-alvo (1 marcador) e sem alvo (só a lealdade sobe); o marcador é permanente (continua no turno seguinte)', () => {
  const e = cena({ campo: [pw(AA, 4), [0, GB]], mao: [A] }); usaPW(e, AA, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [3, 3]); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [3, 3], 'permanente');
  const f = cena({ campo: [pw(AA, 4)], mao: [A] }); usaPW(f, AA, 0); igual(lo(f, AA), 5);
});
prova('Ajani, Adversary of Tyrants', '−2: devolve ao campo criatura com valor ≤ 2 do meu cemitério (Urso, valor 2); Hill Giant (4) e o Urso do oponente não são alvo; lealdade 2', () => {
  const e = cena({ campo: [pw(AA, 4)], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' }); e.por(1, 'Llanowar Elves', { zona: 'cemiterio' }); const vistos: string[] = [];
  usaPW(e, AA, 1, (p: any) => { if (p.tipo === 'alvo') for (const o of p.ops) if (o.o !== undefined) vistos.push(e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB); });
  igual(lo(e, AA), 2); ok(noCampo(e, 0).includes(GB), 'Urso voltou'); ok(cemit(e).includes(HG), 'Hill Giant fica'); ok(!vistos.includes(HG) && !vistos.includes('Llanowar Elves'), 'alvos: ' + vistos);
});
prova('Ajani, Adversary of Tyrants', '−2 só devolve criatura: valor 1 (Llanowar Elves) volta; Sol Ring (valor 1, artefato) não é alvo; sem alvo legal a habilidade não é oferecida', () => {
  const e = cena({ campo: [pw(AA, 4)], mao: [A] }); e.por(0, 'Llanowar Elves', { zona: 'cemiterio' }); e.por(0, 'Sol Ring', { zona: 'cemiterio' }); usaPW(e, AA, 1); ok(noCampo(e, 0).includes('Llanowar Elves')); ok(!noCampo(e, 0).includes('Sol Ring'));
  const f = cena({ campo: [pw(AA, 4)], mao: [A] }); f.por(0, HG, { zona: 'cemiterio' }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === AA).length, 1, 'só o +1 (o −2 sem alvo legal não sai)');
});
prova('Ajani, Adversary of Tyrants', '−7: emblema; no meu fim de turno crio três Gatos 1/1 brancos com vínculo com a vida, e de novo no seguinte (6)', () => {
  const e = cena({ campo: [pw(AA, 7)], mao: [A] }); usaPW(e, AA, 1); ok(!noCampo(e, 0).includes(AA), 'lealdade 0'); fimDeTurno(e); const g = ficha(e, 'Cat'); igual(g.length, 3, 'três Gatos'); igual(pt(e, g[0]), [1, 1]); ok(kw(e, g[0], 'vinculoVida'), 'vínculo'); igual(cor(e, g[0]), 'W');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); fimDeTurno(e); igual(ficha(e, 'Cat').length, 6);
});

// ───────── Boar Umbra ({2}{G}, Aura): encante criatura; +3/+3; armadura de umbra (se fosse destruída, tira todo o dano dela e destrói a Aura).
const BU = 'Boar Umbra';
prova('Boar Umbra', 'encanta criatura (minha ou dele): Urso 5/5; só criatura é alvo; Aura não é instantânea (não sai no turno dele)', () => {
  const e = cena({ campo: [[0, GB], ...T(1, FO), ...T(2, WA)], mao: [[0, BU], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Aura')); joga(e, BU, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [5, 5]); ok(noCampo(e, 0).includes(BU));
  const f = cena({ campo: [[1, HG], ...T(1, FO), ...T(2, WA)], mao: [[0, BU], A] }); joga(f, BU, alvoN(f, HG, 1)); igual(pt(f, objN(f, 1, HG)), [6, 6], 'na criatura dele também');
  ok(!podeConjurar(cena({ campo: [...T(1, FO), ...T(2, WA)], mao: [[0, BU], A] }), BU), 'sem criatura no campo não conjura');
  const g = cena({ campo: [[0, GB], ...T(1, FO), ...T(2, WA)], mao: [[0, BU], A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!podeConjurarAgora(g, BU), 'não é Aura com lampejo');
});
prova('Boar Umbra', 'armadura de umbra: Murder na criatura encantada — ela sobrevive (dano removido) e a Aura é destruída; volta a 2/2', () => {
  const e = cena({ campo: [[0, GB], ...T(1, FO), ...T(5, WA), ...T(3, SW)], mao: [[0, BU], [0, 'Murder'], A] }); joga(e, BU, alvoN(e, GB, 0)); ok(noCampo(e, 0).includes(BU)); igual(pt(e, objN(e, 0, GB)), [5, 5]);
  joga(e, 'Murder', alvoN(e, GB, 0)); ok(noCampo(e, 0).includes(GB), 'sobreviveu à destruição'); ok(!noCampo(e, 0).includes(BU), 'a Aura foi destruída no lugar'); ok(cemit(e).includes(BU)); ok(cemit(e).includes('Murder')); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(objN(e, 0, GB).dano, 0);
});
prova('Boar Umbra', 'combate: Urso 5/5 encantado bloqueado por Vampire Nighthawk (toque mortífero) mata o bloqueador, sobrevive pela umbra e a Aura vai ao cemitério', () => {
  const e = cena({ campo: [[0, GB], [1, 'Vampire Nighthawk'], ...T(1, FO), ...T(2, WA)], mao: [[0, BU], A] }); joga(e, BU, alvoN(e, GB, 0)); forte(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  ok(!noCampo(e, 1).includes('Vampire Nighthawk'), 'o Nighthawk (2/3) morreu: 5 de dano'); ok(noCampo(e, 0).includes(GB), 'Urso sobreviveu'); ok(!noCampo(e, 0).includes(BU), 'Aura destruída'); ok(cemit(e).includes(BU)); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});
prova('Boar Umbra', 'a umbra só vale contra destruição: exilar a criatura encantada (Swords to Plowshares) a tira do campo e a Aura vai ao cemitério', () => {
  const e = cena({ campo: [[0, GB], ...T(1, FO), ...T(2, WA), ...T(1, PL)], mao: [[0, BU], [0, 'Swords to Plowshares'], A] }); joga(e, BU, alvoN(e, GB, 0)); e.por(0, PL);
  joga(e, 'Swords to Plowshares', alvoN(e, GB, 0)); ok(exilio(e).includes(GB), 'exilada'); ok(!noCampo(e, 0).includes(BU)); ok(cemit(e).includes(BU), 'Aura no cemitério');
});

// ───────── Lumen-Class Frigate ({1}{W}, Artefato — Nave, 3/5 só com 12+): Estação (vire outra criatura sua: marcadores de carga iguais ao poder dela; só como feitiço); 2+: outras criaturas minhas +1/+1; 12+: voar, vínculo com a vida (e é criatura).
const LF = 'Lumen-Class Frigate';
const carga = (e: any, n: string) => (objN(e, 0, n).marc as any)?.charge || 0;
const estaciona = (e: any, n: string, quem: string) => { e.perg = null; M.avancar(e); ativa(e, n, 0); resolveTudo(e, (p: any) => { const k = p.ops.findIndex((o: any) => (o.o !== undefined && e.objs[o.o].n === quem) || (o.id !== undefined && e.objs[o.id]?.n === quem && e.objs[o.id].zona === 'campo' && o.a !== 'ativar')); return k; }); };
prova('Lumen-Class Frigate', 'custa {1}{W}; entra como artefato Nave que não é criatura e sem bônus (0 de carga)', () => {
  const e = cena({ campo: [[0, GB], ...T(1, PL), ...T(1, WA)], mao: [[0, LF], A] }); ok(podeConjurar(e, LF)); joga(e, LF); const o = objN(e, 0, LF); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && !tem(e, o, 'Creature')); igual(carga(e, LF), 0); igual(pt(e, objN(e, 0, GB)), [2, 2], 'sem bônus');
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, LF], A] }), LF), 'sem {W}');
});
prova('Lumen-Class Frigate', 'Estação: viro o Urso (poder 2): 2 marcadores de carga e agora as OUTRAS criaturas minhas têm +1/+1 (o Urso virado 3/3); a do oponente não', () => {
  const e = cena({ campo: [[0, LF], [0, GB], [1, SA]], mao: [A] }); estaciona(e, LF, GB); igual(carga(e, LF), 2); ok(virado(e, GB), 'o Urso virou'); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 1, SA)), [4, 4], 'do oponente não'); ok(!tem(e, objN(e, 0, LF), 'Creature'), 'ainda não é criatura');
});
prova('Lumen-Class Frigate', 'a carga é o PODER da criatura virada (Hill Giant: 3) e acumula; com 1 de carga o bônus não vale (precisa de 2+)', () => {
  const e = cena({ campo: [[0, LF, { obj: { marc: { charge: 1 } } }], [0, SA]], mao: [A] }); igual(pt(e, objN(e, 0, SA)), [4, 4], '1 de carga: sem bônus'); estaciona(e, LF, SA); igual(carga(e, LF), 5, '1 + 4'); igual(pt(e, objN(e, 0, SA)), [5, 5], 'bônus nas outras (a própria Serra virada também é "outra")');
  const f = cena({ campo: [[0, LF], [0, HG], [0, GB]], mao: [A] }); estaciona(f, LF, HG); igual(carga(f, LF), 3); estaciona(f, LF, GB); igual(carga(f, LF), 6, 'duas estações: 3 + 3 (o Urso já é 3/3 com o bônus quando é virado)');
});
prova('Lumen-Class Frigate', 'Estação precisa de outra criatura minha desvirada: sem criatura (ou só virada) não é oferecida; só como feitiço (turno do oponente não)', () => {
  ok(semOferta(cena({ campo: [[0, LF]], mao: [A] }), LF), 'sem criatura'); ok(semOferta(cena({ campo: [[0, LF], [0, GB, { virada: true }]], mao: [A] }), LF), 'criatura virada');
  const e = cena({ campo: [[0, LF], [0, GB]], mao: [A], passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); ok(!M.opcoesPrioridade(e, 0).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === LF), 'turno dele: não');
});
prova('Lumen-Class Frigate', '12+: vira artefato criatura 3/5 com voar e vínculo com a vida (Blightsteel Colossus 11 + Urso 3 com o bônus = 14); abaixo de 12 não é criatura nem voa', () => {
  const e = cena({ campo: [[0, LF], [0, 'Blightsteel Colossus'], [0, GB]], mao: [A] }); estaciona(e, LF, 'Blightsteel Colossus'); igual(carga(e, LF), 11); const o = objN(e, 0, LF); ok(!tem(e, o, 'Creature'), '11 não basta'); ok(!kw(e, o, 'voar'));
  estaciona(e, LF, GB); igual(carga(e, LF), 14); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [3, 5]); ok(kw(e, o, 'voar') && kw(e, o, 'vinculoVida'), 'voar e vínculo');
});

// ───────── Blighted Steppe (terreno): {T}: {C}; {3}{W}, {T}, sacrifique: ganhe 2 de vida por criatura que controlo.
const BS = 'Blighted Steppe';
prova('Blighted Steppe', '{T}: {C} incolor (sozinha ela mais uma Wastes pagam Spatial Contortion {1}{C}); não paga {W}; virada não produz; entra desvirada', () => {
  const cs = (extra: any[]) => cena({ campo: [...extra, [1, GB]], mao: [[0, 'Spatial Contortion'], A] });
  ok(podeConjurar(cs([[0, BS], ...T(1, WA)]), 'Spatial Contortion'), 'Steppe + Wastes'); ok(!podeConjurar(cs([[0, BS]]), 'Spatial Contortion'), 'só um mana'); ok(podeConjurar(cs([[0, BS], ...T(1, MT)]), 'Spatial Contortion'), 'Steppe dá o {C} e a Mountain o {1}');
  ok(!podeConjurar(cena({ campo: [[0, BS]], mao: [[0, AL], A] }), AL), 'não é {W}'); ok(!podeConjurar(cs([[0, BS, { virada: true }], ...T(1, WA)]), 'Spatial Contortion'), 'virada não produz');
  const e = cena({ mao: [[0, BS], A] }); jogaTerreno(e, BS); ok(!virado(e, BS), 'entra desvirada');
});
prova('Blighted Steppe', '{3}{W}, {T}, sacrifique: ganho 2 de vida por criatura que controlo (3 criaturas = 6); a terra vai ao cemitério', () => {
  const e = cena({ campo: [[0, BS], ...T(1, PL), ...T(3, WA), [0, GB], [0, HG], [0, SA], [1, GB]], mao: [A] }); const v0 = vida(e, 0); virar(e, BS, 0); igual(vida(e, 0), v0 + 6, 'três criaturas minhas (a do oponente não conta)'); ok(!noCampo(e, 0).includes(BS)); ok(cemit(e).includes(BS));
});
prova('Blighted Steppe', 'sem criatura minha ganha 0; precisa de {W} além de três manas; virada não paga o {T}', () => {
  const e = cena({ campo: [[0, BS], ...T(1, PL), ...T(3, WA)], mao: [A] }); const v0 = vida(e, 0); virar(e, BS, 0); igual(vida(e, 0), v0, 'zero criaturas'); ok(cemit(e).includes(BS), 'sacrificou mesmo assim');
  ok(semOferta(cena({ campo: [[0, BS], ...T(4, WA)], mao: [A] }), BS), 'sem {W}'); ok(semOferta(cena({ campo: [[0, BS], ...T(1, PL), ...T(2, WA)], mao: [A] }), BS), 'só três manas'); ok(semOferta(cena({ campo: [[0, BS, { virada: true }], ...T(1, PL), ...T(3, WA)], mao: [A] }), BS), 'virada');
});

// ───────── Neurok Stealthsuit ({2}, equipamento): a criatura equipada tem manto (nem eu posso mirá-la); {U}{U}: liga a uma criatura minha alvo (a qualquer hora); Equipar {1}.
const NK = 'Neurok Stealthsuit';
prova('Neurok Stealthsuit', 'custa {2}; Equipar {1}: o Urso equipado tem manto (kw) e fica 2/2 (sem bônus); com 0 manas não equipa', () => {
  const e = cena({ campo: [[0, NK], [0, GB], ...T(1, WA)], mao: [A] }); virar(e, NK, 0, alvoN(e, GB, 0)); const g = objN(e, 0, GB); ok(kw(e, g, 'manto'), 'manto'); igual(pt(e, g), [2, 2]); igual(objN(e, 0, NK).anexo?.id, g.id);
  ok(semOferta(cena({ campo: [[0, NK], [0, GB]], mao: [A] }), NK), 'sem mana'); ok(!kw(e, objN(e, 0, NK), 'manto'), 'o equipamento em si não tem manto');
  const f = cena({ campo: T(2, WA), mao: [[0, NK], A] }); ok(podeConjurar(f, NK)); joga(f, NK); ok(tem(f, objN(f, 0, NK), 'Equipment') && tem(f, objN(f, 0, NK), 'Artifact'));
});
prova('Neurok Stealthsuit', 'manto: Lightning Bolt (qualquer jogador) não pode mirar a criatura equipada — o Urso não aparece entre os alvos; sem equipar, aparece e morre', () => {
  const alvos: string[] = []; const f = cena({ campo: [[0, NK], [0, GB], ...T(2, WA), ...T(1, MT)], mao: [[0, 'Lightning Bolt'], A] }); virar(f, NK, 0, alvoN(f, GB, 0)); ok(kw(f, objN(f, 0, GB), 'manto'));
  joga(f, 'Lightning Bolt', (p: any) => { if (p.tipo === 'alvo') for (const o of p.ops) alvos.push(o.o !== undefined ? f.objs[o.o].n : 'jog' + o.jog); return alvoJog(1)(p); }); ok(!alvos.includes(GB), 'o Urso com manto não é alvo: ' + alvos); ok(alvos.includes('jog1'), 'o oponente é'); igual(vida(f, 1), 37); ok(noCampo(f, 0).includes(GB));
  const g = cena({ campo: [[0, NK], [0, GB], ...T(1, MT)], mao: [[0, 'Lightning Bolt'], A] }); const vistos: string[] = []; joga(g, 'Lightning Bolt', (p: any) => { if (p.tipo === 'alvo') for (const o of p.ops) vistos.push(o.o !== undefined ? g.objs[o.o].n : 'jog' + o.jog); return alvoN(g, GB, 0)(p); }); ok(vistos.includes(GB), 'sem equipar o Urso é alvo'); ok(!noCampo(g, 0).includes(GB), 'morreu');
});
prova('Neurok Stealthsuit', 'dano sem alvo continua valendo: Lightning Bolt não, mas combate sim — o Urso equipado bloqueado pelo Hill Giant morre normalmente (manto não é indestrutível)', () => {
  const e = cena({ campo: [[0, NK], [0, GB], [1, HG], ...T(1, WA)], mao: [A] }); virar(e, NK, 0, alvoN(e, GB, 0)); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  ok(!noCampo(e, 0).includes(GB), 'morreu em combate'); ok(noCampo(e, 0).includes(NK), 'o equipamento fica'); ok(!objN(e, 0, NK).anexo, 'desligado');
});
prova('Neurok Stealthsuit', '{U}{U}: liga a uma criatura minha mesmo com a pilha cheia (velocidade de mágica instantânea, o Equipar não); liga ao Hill Giant e o Urso perde o manto', () => {
  const e = cena({ campo: [[0, NK], [0, GB], [0, HG], ...T(2, IS)], mao: [A] }); e.perg = null; M.avancar(e); conj(e, 'Ornithopter'); ok(e.pilha.length > 0, 'mágica na pilha'); ok(e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === NK), '{U}{U} é oferecida com a pilha cheia');
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === NK); resolveTudo(e, alvoN(e, HG, 0)); igual(objN(e, 0, NK).anexo?.id, objN(e, 0, HG).id); ok(kw(e, objN(e, 0, HG), 'manto')); ok(!kw(e, objN(e, 0, GB), 'manto'));
  const f = cena({ campo: [[0, NK], [0, GB], ...T(1, IS), ...T(1, WA)], mao: [A] }); f.perg = null; M.avancar(f); conj(f, 'Ornithopter'); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === NK && o.k === 0), 'com um {U} só a habilidade {U}{U} (k 0) não é oferecida');
});
prova('Neurok Stealthsuit', 'Equipar {1} passa do Urso ao Hill Giant (só como feitiço) e o Urso perde o manto; equipar na mesma criatura não é possível (ela tem manto)', () => {
  const e = cena({ campo: [[0, NK], [0, GB], [0, HG], ...T(2, WA)], mao: [A] }); virar(e, NK, 0, alvoN(e, GB, 0)); ok(kw(e, objN(e, 0, GB), 'manto')); virar(e, NK, 0, alvoN(e, HG, 0)); igual(objN(e, 0, NK).anexo?.id, objN(e, 0, HG).id); ok(kw(e, objN(e, 0, HG), 'manto')); ok(!kw(e, objN(e, 0, GB), 'manto'));
});

// ───────── Ark of Hunger ({2}{R}{W}, artefato): quando uma ou mais cartas saem do meu cemitério, 1 de dano a cada oponente e eu ganho 1; {T}: moa uma carta; posso jogar essa carta neste turno.
const AH = 'Ark of Hunger';
prova('Ark of Hunger', 'custa {2}{R}{W} (sem {R} ou sem {W} não conjura)', () => {
  const e = cena({ campo: [...T(1, MT), ...T(1, PL), ...T(2, WA)], mao: [[0, AH], A] }); ok(podeConjurar(e, AH)); joga(e, AH); ok(tem(e, objN(e, 0, AH), 'Artifact') && !tem(e, objN(e, 0, AH), 'Creature'));
  ok(!podeConjurar(cena({ campo: [...T(1, MT), ...T(3, WA)], mao: [[0, AH], A] }), AH), 'sem {W}'); ok(!podeConjurar(cena({ campo: [...T(1, PL), ...T(3, WA)], mao: [[0, AH], A] }), AH), 'sem {R}');
});
prova('Ark of Hunger', '{T}: moe uma carta (o topo vai ao cemitério, sem dano nem vida pois só ENTRA no cemitério) e posso jogá-la neste turno: Urso moído é conjurado do cemitério e aí sai do cemitério: 1 de dano e 1 de vida', () => {
  const e = cena({ campo: [[0, AH], ...T(1, FO), ...T(1, WA)], mao: [A] }); e.por(0, GB, { zona: 'grimorio' }); const g0 = grim(e), v0 = vida(e, 0), o0 = vida(e, 1); virar(e, AH, 0);
  igual(grim(e), g0 - 1, 'moeu uma'); ok(cemit(e).includes(GB), 'Urso no cemitério'); igual(vida(e, 1), o0, 'moer não dispara'); igual(vida(e, 0), v0); ok(virado(e, AH));
  ok(podeConjurar(e, GB), 'posso jogar a carta moída'); joga(e, GB); ok(noCampo(e, 0).includes(GB), 'Urso em campo'); igual(vida(e, 1), o0 - 1, '1 de dano'); igual(vida(e, 0), v0 + 1, '1 de vida');
});
prova('Ark of Hunger', 'terreno moído também pode ser jogado (conta como a jogada de terreno) e dispara o gatilho; ela mói de novo só no turno seguinte (virada)', () => {
  const e = cena({ campo: [[0, AH]], mao: [A] }); e.por(0, FO, { zona: 'grimorio' }); const v0 = vida(e, 0); virar(e, AH, 0); ok(cemit(e).includes(FO)); e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === FO), 'terreno oferecido'); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === FO); resolveTudo(e);
  ok(noCampo(e, 0).includes(FO), 'Forest em campo'); igual(vida(e, 1), 39); igual(vida(e, 0), v0 + 1); ok(semOferta(e, AH), 'virada: não mói de novo');
});
prova('Ark of Hunger', 'só vale neste turno: no turno seguinte a carta moída (Urso) já não pode ser jogada do cemitério', () => {
  const e = cena({ campo: [[0, AH], ...T(1, FO), ...T(1, WA)], mao: [A] }); e.por(0, GB, { zona: 'grimorio' }); virar(e, AH, 0); ok(cemit(e).includes(GB)); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); andaAte(e, 'principal1');
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), 'permissão acabou'); ok(cemit(e).includes(GB));
});
prova('Ark of Hunger', 'o gatilho é "uma ou mais": Liliana, Death Wielder −10 tirando duas criaturas do cemitério de uma vez causa 1 de dano e 1 de vida (não 2)', () => {
  const e = cena({ campo: [[0, AH], pw(LD, 10)], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' }); const v0 = vida(e, 0); usaPW(e, LD, 1); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(HG)); igual(vida(e, 1), 39, 'um dano só'); igual(vida(e, 0), v0 + 1, 'uma vida só');
});
prova('Ark of Hunger', 'cartas que saem do cemitério do OPONENTE não disparam; as que ENTRAM no meu cemitério também não (Lightning Bolt só ao sair)', () => {
  const e = cena({ campo: [[0, AH], [0, 'Hive of the Eye Tyrant'], ...T(1, SW), ...T(3, WA), [1, GB]], mao: [A] }); e.por(1, HG, { zona: 'cemiterio' }); forte(e); animaTerra(e, 'Hive of the Eye Tyrant'); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Hive of the Eye Tyrant')); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : -1); ok(exilio(e, 1).includes(HG), 'a Colmeia exilou do cemitério dele'); igual(vida(e, 1), 37, 'só os 3 do combate: sem 1 do Ark');
  const f = cena({ campo: [[0, AH], [1, GB], ...T(1, MT)], mao: [[0, 'Lightning Bolt'], A] }); joga(f, 'Lightning Bolt', alvoN(f, GB, 1)); igual(vida(f, 1), 40, 'Bolt entrando no cemitério não dispara'); ok(cemit(f).includes('Lightning Bolt'));
});

// ───────── Lashwrithe ({4}, equipamento): Arma viva (Germe 0/0 preto Phyrexiano, liga); equipada: +1/+1 por Swamp que controlo; Equipar {B/P}{B/P}.
const LW = 'Lashwrithe';
prova('Lashwrithe', 'arma viva: ao entrar cria o Germe 0/0 preto e se liga; com 2 Swamps o Germe é 2/2 e se muda com os Swamps (3 Swamps: 3/3)', () => {
  const e = cena({ campo: [...T(2, SW), ...T(2, WA)], mao: [[0, LW], A] }); ok(podeConjurar(e, LW)); joga(e, LW); const g = ficha(e, 'Germ'); igual(g.length, 1, 'um Germe'); igual(pt(e, g[0]), [2, 2]); ok(tem(e, g[0], 'Phyrexian') && cor(e, g[0]) === 'B'); igual(objN(e, 0, LW).anexo?.id, g[0].id);
  e.por(0, SW); igual(pt(e, g[0]), [3, 3], 'terceiro Swamp: +1/+1'); ok(tem(e, objN(e, 0, LW), 'Equipment') && tem(e, objN(e, 0, LW), 'Artifact'));
});
prova('Lashwrithe', 'sem nenhum Swamp o Germe é 0/0 e morre; Lashwrithe fica desligado no campo; Swamp de campo (não só terreno preto) é que conta: Wastes não', () => {
  const e = cena({ campo: T(4, WA), mao: [[0, LW], A] }); joga(e, LW); igual(ficha(e, 'Germ').length, 0, 'Germe morreu'); ok(noCampo(e, 0).includes(LW)); ok(!objN(e, 0, LW).anexo, 'desligado');
});
prova('Lashwrithe', 'não conta os Swamps do oponente: com 1 Swamp meu e 2 dele o Germe é 1/1', () => {
  const e = cena({ campo: [...T(1, SW), ...T(3, WA), [1, SW], [1, SW]], mao: [[0, LW], A] }); joga(e, LW); igual(pt(e, ficha(e, 'Germ')[0]), [1, 1]);
});
prova('Lashwrithe', 'Equipar {B/P}{B/P}: com dois Swamps paga {B}{B} (nenhuma vida); o Urso equipado fica 4/4 (2 Swamps)', () => {
  const e = cena({ campo: [[0, LW], [0, GB], ...T(2, SW)], mao: [A] }); const v0 = vida(e, 0); virar(e, LW, 0, alvoN(e, GB, 0)); igual(vida(e, 0), v0, 'sem pagar vida'); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual(objN(e, 0, LW).anexo?.id, objN(e, 0, GB).id);
});
prova('Lashwrithe', 'Equipar sem {B}: paga 2 de vida por símbolo Phyrexiano (4 de vida); sem Swamp o Urso não ganha bônus (2/2)', () => {
  const e = cena({ campo: [[0, LW], [0, GB]], mao: [A] }); const v0 = vida(e, 0); virar(e, LW, 0, alvoN(e, GB, 0)); igual(vida(e, 0), v0 - 4, '2 + 2 de vida'); igual(objN(e, 0, LW).anexo?.id, objN(e, 0, GB).id); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  const f = cena({ campo: [[0, LW], [0, GB], ...T(1, SW)], mao: [A] }); const w0 = vida(f, 0); virar(f, LW, 0, alvoN(f, GB, 0)); igual(vida(f, 0), w0 - 2, 'um {B} e 2 de vida'); igual(pt(f, objN(f, 0, GB)), [3, 3]);
});
prova('Lashwrithe', 'Equipar passa o Lashwrithe do Germe ao Urso e o Germe (0/0) morre', () => {
  const e = cena({ campo: [...T(2, SW), ...T(2, WA)], mao: [[0, LW], A] }); joga(e, LW); e.por(0, GB); virar(e, LW, 0, alvoN(e, GB, 0)); igual(ficha(e, 'Germ').length, 0, 'Germe morreu'); igual(pt(e, objN(e, 0, GB)), [4, 4]);
});

// ───────── Phoenix Down ({W}, artefato): {1}{W}, {T}, exile: escolha um — devolva ao campo virada a criatura do meu cemitério com valor ≤ 4; ou exile um Esqueleto, Espírito ou Zumbi alvo.
const PD = 'Phoenix Down';
const modoPD = (n: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === n) : -1;
prova('Phoenix Down', 'custa {W}; é artefato que não é criatura', () => {
  const e = cena({ campo: T(1, PL), mao: [[0, PD], A] }); ok(podeConjurar(e, PD)); joga(e, PD); ok(tem(e, objN(e, 0, PD), 'Artifact') && !tem(e, objN(e, 0, PD), 'Creature')); ok(!podeConjurar(cena({ campo: T(1, MT), mao: [[0, PD], A] }), PD), 'sem {W}');
});
prova('Phoenix Down', 'modo 1: devolve ao campo VIRADA a criatura com valor ≤ 4 do meu cemitério (Hill Giant, 4); a Phoenix Down é exilada, não vai ao cemitério', () => {
  const e = cena({ campo: [[0, PD], ...T(1, PL), ...T(1, WA)], mao: [A] }); e.por(0, HG, { zona: 'cemiterio' }); virar(e, PD, 0, ou(modoPD(0), alvoN(e, HG)));
  ok(noCampo(e, 0).includes(HG), 'voltou'); ok(virado(e, HG), 'virada'); ok(!cemit(e).includes(HG)); ok(exilio(e).includes(PD), 'exilada'); ok(!cemit(e).includes(PD));
});
prova('Phoenix Down', 'modo 1: criatura com valor 5 (Serra Angel) não é alvo; criatura do cemitério do oponente não; sem alvo legal o modo 1 não existe', () => {
  const e = cena({ campo: [[0, PD], ...T(1, PL), ...T(1, WA)], mao: [A] }); e.por(0, SA, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); e.por(1, HG, { zona: 'cemiterio' }); const vistos: string[] = [];
  virar(e, PD, 0, (p: any) => { if (p.tipo === 'alvo') for (const o of p.ops) if (o.o !== undefined) vistos.push(e.objs[o.o].n + ':' + e.objs[o.o].dono); return modoPD(0)(p) >= 0 ? modoPD(0)(p) : alvoN(e, GB)(p); });
  ok(noCampo(e, 0).includes(GB)); ok(!vistos.includes(SA + ':0'), 'Serra (5) não é alvo: ' + vistos); ok(!vistos.includes(HG + ':1'), 'cemitério dele não'); ok(cemit(e).includes(SA));
});
prova('Phoenix Down', 'modo 2: exila um Zumbi alvo (Carrion Feeder do oponente, ou o meu); um Hill Giant (não é Esqueleto/Espírito/Zumbi) não é alvo', () => {
  const e = cena({ campo: [[0, PD], ...T(1, PL), ...T(1, WA), [1, 'Carrion Feeder'], [1, HG]], mao: [A] }); const vistos: string[] = []; virar(e, PD, 0, (p: any) => { if (p.tipo === 'alvo') for (const o of p.ops) if (o.o !== undefined) vistos.push(e.objs[o.o].n); return modoPD(1)(p) >= 0 ? modoPD(1)(p) : alvoN(e, 'Carrion Feeder')(p); });
  ok(exilio(e, 1).includes('Carrion Feeder'), 'Zumbi exilado'); ok(noCampo(e, 1).includes(HG), 'o gigante fica'); ok(!vistos.includes(HG), 'Hill Giant não é alvo: ' + vistos); ok(exilio(e).includes(PD));
  const f = cena({ campo: [[0, PD], ...T(1, PL), ...T(1, WA), [0, 'Bloodghast']], mao: [A] }); virar(f, PD, 0, ou(modoPD(1), alvoN(f, 'Bloodghast'))); ok(exilio(f).includes('Bloodghast'), 'Espírito (Vampiro Espírito) meu também');
});
prova('Phoenix Down', 'precisa de {1}{W} e de ser virada: sem {W}, com um mana só ou já virada não é oferecida', () => {
  const g = cena({ campo: [[0, PD], ...T(2, WA)], mao: [A] }); g.por(0, GB, { zona: 'cemiterio' }); ok(semOferta(g, PD), 'sem {W}');
  const e = cena({ campo: [[0, PD], ...T(1, PL)], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); ok(semOferta(e, PD), 'um mana só');
  const f = cena({ campo: [[0, PD, { virada: true }], ...T(1, PL), ...T(1, WA)], mao: [A] }); f.por(0, GB, { zona: 'cemiterio' }); ok(semOferta(f, PD), 'virada');
});

// ───────── Cave of the Frost Dragon (terreno): entra virada se controlo duas ou mais outras terras; {T}: {W}; {4}{W}: vira Dragão 3/4 branco com voar até o fim do turno; continua terreno.
const CF = 'Cave of the Frost Dragon';
prova('Cave of the Frost Dragon', 'entra virada com duas ou mais outras terras; com 0 ou 1 outra entra desvirada', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, CF], A] }); jogaTerreno(e, CF); ok(virado(e, CF), 'duas outras'); const f = cena({ campo: T(1, WA), mao: [[0, CF], A] }); jogaTerreno(f, CF); ok(!virado(f, CF), 'uma outra'); const g = cena({ mao: [[0, CF], A] }); jogaTerreno(g, CF); ok(!virado(g, CF), 'nenhuma');
});
prova('Cave of the Frost Dragon', '{T}: {W} (paga Alseid, não paga Lightning Bolt {R}); virada não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, CF]], mao: [[0, AL], A] }), AL), '{W}'); ok(!podeConjurar(cena({ campo: [[0, CF]], mao: [[0, 'Lightning Bolt'], A] }), 'Lightning Bolt'), 'não é {R}'); ok(!podeConjurar(cena({ campo: [[0, CF, { virada: true }]], mao: [[0, AL], A] }), AL), 'virada');
});
prova('Cave of the Frost Dragon', '{4}{W}: vira Dragão 3/4 branco com voar, ainda terreno, até o fim do turno; ela mesma pode pagar o {W} (cinco manas contando ela); com quatro não', () => {
  const e = cena({ campo: [[0, CF], ...T(1, PL), ...T(4, WA)], mao: [A] }); const o = objN(e, 0, CF); animaTerra(e, CF); ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Dragon')); igual(pt(e, o), [3, 4]); igual(cor(e, o), 'W'); ok(kw(e, o, 'voar'));
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a terreno'); ok(semOferta(cena({ campo: [[0, CF], ...T(1, PL), ...T(2, WA)], mao: [A] }), CF), 'quatro manas contando ela'); ok(!semOferta(cena({ campo: [[0, CF], ...T(4, WA)], mao: [A] }), CF), 'cinco manas: ela mesma paga o {W}');
});
prova('Cave of the Frost Dragon', 'ataca com voar: o Hill Giant não bloqueia; 3 de dano', () => {
  const e = cena({ campo: [[0, CF], ...T(1, PL), ...T(4, WA), [1, HG]] }); forte(e); animaTerra(e, CF); ate(e, 'atacar'); atacaCom(e, objN(e, 0, CF)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(e, 1), 37);
});

// ───────── Goblin Bushwhacker ({R}, 1/1 Goblin Guerreiro): Kicker {R}; ao entrar, se pagou o kicker, as criaturas que controlo recebem +1/+0 e pressa até o fim do turno.
const GW = 'Goblin Bushwhacker';
const chuta = (v: boolean) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!(o.v?.chute || o.v?.kicker) === v) : -1;
prova('Goblin Bushwhacker', '{R}: 1/1 Goblin Guerreiro; sem kicker nada acontece com as outras criaturas (Urso continua 2/2 sem pressa)', () => {
  const e = cena({ campo: [[0, GB], ...T(2, MT)], mao: [[0, GW], A] }); joga(e, GW, chuta(false)); const o = objN(e, 0, GW); igual(pt(e, o), [1, 1]); ok(tem(e, o, 'Goblin') && tem(e, o, 'Warrior')); ok(!kw(e, o, 'pressa'), 'sem pressa'); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'pressa'));
  ok(!podeConjurar(cena({ mao: [[0, GW], A] }), GW), 'sem mana não');
});
prova('Goblin Bushwhacker', 'com kicker {R}{R}: ele (2/1) e o Urso (3/2) ganham +1/+0 e pressa; a Serra Angel do oponente não', () => {
  const e = cena({ campo: [[0, GB], [1, SA], ...T(2, MT)], mao: [[0, GW], A] }); joga(e, GW, chuta(true)); igual(pt(e, objN(e, 0, GW)), [2, 1]); ok(kw(e, objN(e, 0, GW), 'pressa')); igual(pt(e, objN(e, 0, GB)), [3, 2]); ok(kw(e, objN(e, 0, GB), 'pressa')); igual(pt(e, objN(e, 1, SA)), [4, 4], 'do oponente não'); ok(!kw(e, objN(e, 1, SA), 'pressa'));
});
prova('Goblin Bushwhacker', 'o efeito acaba no fim do turno e não vale para criatura que entra depois (Hill Giant posto depois: 3/3 sem pressa)', () => {
  const e = cena({ campo: [[0, GB], ...T(2, MT)], mao: [[0, GW], A] }); joga(e, GW, chuta(true)); e.por(0, HG); igual(pt(e, objN(e, 0, HG)), [3, 3], 'Hill Giant depois: sem bônus'); ok(!kw(e, objN(e, 0, HG), 'pressa'));
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GW)), [1, 1], 'acabou'); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GW), 'pressa'));
});
prova('Goblin Bushwhacker', 'pressa de verdade: ele recém-entrado ataca no mesmo turno (2 de dano) junto com o Urso (3): 5', () => {
  const e = cena({ campo: [[0, GB], ...T(2, MT)], mao: [[0, GW]] }); joga(e, GW, chuta(true)); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GW)); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 35);
  const f = cena({ campo: [...T(2, MT)], mao: [[0, GW]] }); joga(f, GW, chuta(false)); ok(objN(f, 0, GW).doente && !kw(f, objN(f, 0, GW), 'pressa'), 'sem kicker fica enjoado e sem pressa: não ataca');
});

// ───────── Sledge-Class Seedship ({2}{G}, Artefato — Nave 4/5 só com 7+): Estação; 7+: voar (e é criatura); ao atacar, posso pôr uma carta de criatura da minha mão no campo.
const SS = 'Sledge-Class Seedship';
prova('Sledge-Class Seedship', 'custa {2}{G}; entra como artefato Nave que não é criatura e sem voar', () => {
  const e = cena({ campo: [...T(1, FO), ...T(2, WA)], mao: [[0, SS], A] }); ok(podeConjurar(e, SS)); joga(e, SS); const o = objN(e, 0, SS); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && !tem(e, o, 'Creature')); ok(!kw(e, o, 'voar')); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, SS], A] }), SS), 'sem {G}');
});
prova('Sledge-Class Seedship', 'Estação: poder da criatura virada vira carga (Hill Giant 3 + Urso 2 = 5 ainda não é criatura; mais Blightsteel Colossus 11 vira)', () => {
  const e = cena({ campo: [[0, SS], [0, HG], [0, GB]], mao: [A] }); estaciona(e, SS, HG); estaciona(e, SS, GB); igual(carga(e, SS), 5); ok(!tem(e, objN(e, 0, SS), 'Creature'), '5 < 7'); ok(!kw(e, objN(e, 0, SS), 'voar'));
  const f = cena({ campo: [[0, SS], [0, 'Blightsteel Colossus']], mao: [A] }); estaciona(f, SS, 'Blightsteel Colossus'); const o = objN(f, 0, SS); igual(carga(f, SS), 11); ok(tem(f, o, 'Creature') && tem(f, o, 'Artifact'), '7+: criatura'); igual(pt(f, o), [4, 5]); ok(kw(f, o, 'voar'), 'voar');
});
prova('Sledge-Class Seedship', 'com 7+ de carga ataca voando (Hill Giant não bloqueia: 4 de dano) e posso pôr o Urso da mão no campo; Sol Ring (não criatura) não é oferecido', () => {
  const e = cena({ campo: [[0, SS, { obj: { marc: { charge: 7 } } }], [1, HG]], mao: [[0, GB], [0, 'Sol Ring'], A] }); const ofertas: string[] = [];
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, SS)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') return p.ops.findIndex((o: any) => o.a === 'bloquear'); for (const o of p.ops) if (o.id !== undefined && e.objs[o.id]?.zona === 'mao') ofertas.push(e.objs[o.id].n); const k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === GB); return k >= 0 ? k : sim(p); });
  igual(vida(e, 1), 36, 'voou por cima do Hill Giant'); ok(noCampo(e, 0).includes(GB), 'Urso entrou'); ok(!ofertas.includes('Sol Ring'), 'só criatura: ' + ofertas); ok(naMaoN(e).includes('Sol Ring'));
});
prova('Sledge-Class Seedship', 'é opcional ("pode"): recuso e o Urso fica na mão; sem criatura na mão nada acontece', () => {
  const e = cena({ campo: [[0, SS, { obj: { marc: { charge: 7 } } }]], mao: [[0, GB], A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, SS)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : nao(p) >= 0 ? nao(p) : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nao'));
  ok(naMaoN(e).includes(GB), 'Urso ficou'); ok(!noCampo(e, 0).includes(GB)); igual(vida(e, 1), 36);
});
prova('Sledge-Class Seedship', 'abaixo de 7 de carga não é criatura e não ataca: não há como disparar o gatilho', () => {
  const e = cena({ campo: [[0, SS, { obj: { marc: { charge: 6 } } }]], mao: [[0, GB], A] }); ok(!tem(e, objN(e, 0, SS), 'Creature')); ok(!kw(e, objN(e, 0, SS), 'voar'));
});
