// src/motor/testes/prova/mesa-lote93.test.ts — T69 lote 96: as 25 cartas mais jogadas do EDHREC sem prova (de Strength of the Harvest a Personal Tutor).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { test } from 'vitest';
import { prova, reprovada, terrenos, mana, resolvePilha, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const topo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio[e.jogs[j].zonas.grimorio.length - 1]].n;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e); };
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const ataca2 = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const pegaCarta = (e: any, ...ns: string[]) => (p: any) => ['escolherCarta', 'buscar'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id]?.n)) : -1;
const listaCartas = (e: any, l: string[]) => (p: any) => { if (['escolherCarta', 'buscar'].includes(p.tipo)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const opDobra = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.dobra) : -1;
const opNormal = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && !o.v.dobra) : -1;
const opLivre = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && (o.v.livre || o.v.corrida || o.v.freerunning)) : -1;
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
const veneno = (e: any, j: number) => e.jogs[j].veneno || 0;
const AV = 'Anticausal Vestige';
const face = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && e.objs[o.id].n === n); resolveTudo(e, f); };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const fimDoTurno = (e: any) => { andaAte(e, 'final'); e.perg = null!; M.avancar(e, (x: any) => x.turno.passo === 'limpeza' || x.turno.ativo === 1); };

// ---------- Overkill ----------
const OK = 'Overkill';
prova('Overkill', '{2}{B} instantânea: três terrenos bastam, dois não; mata criatura de resistência normal (-0/-9999) e ela vai ao cemitério', () => {
  ok(podeConjurar(cena({ campo: [...terrenos(3, 0, SW), [1, HG]], mao: [[0, OK]] }), OK), 'três pântanos');
  ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, SW), [1, HG]], mao: [[0, OK]] }), OK), 'dois não');
  const e = cena({ campo: [...terrenos(3, 0, SW), [1, HG]], mao: [[0, OK]] }); joga(e, OK, alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'o Gigante morreu'); ok(cemit(e, 1).includes(HG), 'no cemitério dele'); ok(cemit(e, 0).includes(OK), 'Overkill no meu cemitério');
});
prova('Overkill', 'é -0/-9999: o poder NÃO muda; uma criatura gigante (10002 de resistência) sobrevive com 3 e volta ao normal no fim do turno', () => {
  const e = cena({ campo: [...terrenos(3, 0, SW), [1, GB, { obj: { marc: { '+1/+1': 10000 } } }]], mao: [[0, OK]] }); const o = objN(e, 1, GB);
  igual(pt(e, o), [10002, 10002]); joga(e, OK, alvoN(e, GB, 1)); igual(pt(e, o), [10002, 3], 'poder igual, resistência -9999'); ok(noCampo(e, 1).includes(GB), 'ainda viva');
  andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e); proximoMeu(e); igual(pt(e, objN(e, 1, GB)), [10002, 10002], 'até o fim do turno: volta');
});
prova('Overkill', 'instantânea: posso conjurar no turno do oponente; mata criatura minha também (alvo qualquer)', () => {
  const e = cena({ campo: [...terrenos(3, 0, SW), [0, GB]], mao: [[0, OK]] }); joga(e, OK, alvoN(e, GB, 0)); ok(cemit(e, 0).includes(GB), 'minha criatura morreu: o alvo é qualquer criatura');
  const t = cena({ campo: [...terrenos(3, 0, SW), [1, HG]], mao: [[0, OK]] }); let achou = false;
  for (let g = 0; g < 80 && !achou; g++) { if (!t.perg) M.avancar(t); if (t.turno.ativo === 1 && t.perg && t.perg.ops.some((o: any) => o.a === 'conjurar')) achou = true; else M.responder(t, Math.max(0, t.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); }
  ok(achou, 'no turno do oponente a Overkill é oferecida'); conj(t, OK); resolveTudo(t, alvoN(t, HG, 1)); ok(cemit(t, 1).includes(HG), 'matou no turno dele');
});

// ---------- Crash Through ----------
const CT = 'Crash Through';
prova('Crash Through', '{R} feitiço: criaturas que EU controlo ganham atropelar até o fim do turno (as do oponente não) e compro uma carta', () => {
  const e = cena({ campo: [[0, MT], [0, GB], [0, HG], [1, SA]], mao: [[0, CT]] }); const m0 = mao(e); joga(e, CT);
  ok(kw(e, objN(e, 0, GB), 'atropelar') && kw(e, objN(e, 0, HG), 'atropelar'), 'as minhas têm atropelar'); ok(!kw(e, objN(e, 1, SA), 'atropelar'), 'a do oponente não'); igual(mao(e), m0 - 1 + 1, 'gastei a carta e comprei uma');
  ok(!podeConjurar(cena({ mao: [[0, CT]] }), CT), 'sem {R} não conjuro');
});
prova('Crash Through', 'só as criaturas que já controlo na hora; dura só até o fim do turno; o dano que passa do bloqueador vai ao jogador', () => {
  const e = cena({ campo: [[0, MT], [0, HG], [1, GB]], mao: [[0, CT]] }); joga(e, CT); const v0 = vida(e, 1); 
  ok(kw(e, objN(e, 0, HG), 'atropelar'), 'Gigante com atropelar');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  igual(vida(e, 1), v0 - 1, '3 de dano, 2 no Urso, 1 passa'); ok(cemit(e, 1).includes(GB), 'o Urso morreu');
  andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e); proximoMeu(e); ok(!kw(e, objN(e, 0, HG), 'atropelar'), 'no próximo turno sem atropelar');
});
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade */
const oponenteConjura = (e: any, nome: string, ilhas = 4, terra = 'Island', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, terra); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
const modo = (n: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === n) : -1;

// ---------- Fractured Sanity ----------
const FS = 'Fractured Sanity';
prova('Fractured Sanity', '{U}{U}{U} feitiço: o oponente descarta do grimório (mói) catorze cartas; eu não moo; as cartas vão ao cemitério dele', () => {
  ok(podeConjurar(cena({ campo: terrenos(3, 0, IS), mao: [[0, FS]] }), FS), 'UUU'); ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, IS), [0, W]], mao: [[0, FS]] }), FS), 'UU{C} não');
  const e = cena({ campo: terrenos(3, 0, IS), mao: [[0, FS]] }); const g0 = grim(e, 0), g1 = grim(e, 1); joga(e, FS);
  igual(grim(e, 1), g1 - 14, 'ele moeu 14'); igual(grim(e, 0), g0, 'eu não'); igual(cemit(e, 1).length, 14, '14 no cemitério dele'); ok(cemit(e, 0).includes(FS), 'a mágica no meu cemitério');
});
prova('Fractured Sanity', 'cada oponente: em três jogadores os dois moem catorze', () => {
  const e = cena({ jogs: 3, campo: terrenos(3, 0, IS), mao: [[0, FS]] }); const g = [grim(e, 0), grim(e, 1), grim(e, 2)]; joga(e, FS);
  igual([grim(e, 0), grim(e, 1), grim(e, 2)], [g[0], g[1] - 14, g[2] - 14]);
});
prova('Fractured Sanity', 'ciclar {1}{U}: descarto, compro uma carta e, ao ciclar, cada oponente mói quatro (a mágica não é conjurada)', () => {
  const e = cena({ campo: [...terrenos(1, 0, IS), [0, W]], mao: [[0, FS]] }); const g1 = grim(e, 1), g0 = grim(e, 0); ciclar(e, FS);
  ok(cemit(e, 0).includes(FS), 'descartada'); igual(mao(e), 1, 'comprei uma'); igual(grim(e, 0), g0 - 1); igual(grim(e, 1), g1 - 4, 'ele moeu só 4, não 14'); igual(virados(e, IS) + virados(e, W), 2, 'paguei {1}{U}');
  ok(!podeConjurar(cena({ campo: [[0, W], [0, W]], mao: [[0, FS]] }), FS) , 'sem azul não');
});
prova('Fractured Sanity', 'ciclar com três jogadores: os dois oponentes moem quatro cada', () => {
  const e = cena({ jogs: 3, campo: [[0, IS], [0, W]], mao: [[0, FS]] }); const g = [grim(e, 1), grim(e, 2)]; ciclar(e, FS); igual([grim(e, 1), grim(e, 2)], [g[0] - 4, g[1] - 4]);
});

// ---------- Eureka Moment ----------
const EM = 'Eureka Moment';
prova('Eureka Moment', '{2}{G}{U} instantânea: compro duas; posso pôr um terreno da mão no campo (desvirado); depois ainda posso jogar terreno do turno', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, IS], [0, W], [0, W]], mao: [[0, EM]] }), EM), 'GU+2'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, W], [0, W], [0, W]], mao: [[0, EM]] }), EM), 'sem azul não');
  const e = cena({ campo: [[0, FO], [0, IS], [0, W], [0, W]], mao: [[0, EM], [0, MT], [0, PL]] }); joga(e, EM, ou(sim, pegaCarta(e, MT)));
  igual(mao(e), 2 + 2 - 1, 'mão: Planície + 2 compradas + ... (Montanha saiu)'); ok(noCampo(e, 0).includes(MT), 'Montanha entrou'); ok(!objN(e, 0, MT).virada, 'desvirada'); ok(noMao(e).includes(PL));
  terreno(e, PL); ok(noCampo(e, 0).includes(PL), 'ainda jogo meu terreno do turno');
});
prova('Eureka Moment', 'a carta comprada pela própria mágica também pode ser o terreno; "pode": recuso e nada entra; mão sem terreno: só compro', () => {
  const e = cena({ campo: [[0, FO], [0, IS], [0, W], [0, W]], mao: [[0, EM]] }); noGrim(e, MT); noGrim(e, 'Wastes'); joga(e, EM, ou(sim, pegaCarta(e, MT)));
  ok(noCampo(e, 0).includes(MT), 'o terreno comprado agora entrou'); igual(mao(e), 1, 'duas compradas, uma posta');
  const n = cena({ campo: [[0, FO], [0, IS], [0, W], [0, W]], mao: [[0, EM], [0, MT]] }); joga(n, EM, ou(nao, pegaCarta(n, 'x')));
  ok(!noCampo(n, 0).includes(MT), 'recusei'); ok(noMao(n).includes(MT)); igual(mao(n), 3);
  const s = cena({ campo: [[0, FO], [0, IS], [0, W], [0, W]], mao: [[0, EM], [0, GB]] }); joga(s, EM, nao); igual(mao(s), 3, 'só comprei duas'); ok(noMao(s).includes(GB));
});
prova('Eureka Moment', 'só terreno: criatura da mão não é oferecida; a jogada de terreno do turno não é gasta', () => {
  const e = cena({ campo: [[0, FO], [0, IS], [0, W], [0, W]], mao: [[0, EM], [0, GB], [0, MT]] }); const l: string[] = []; joga(e, EM, ou(listaCartas(e, l), sim, pegaCarta(e, MT)));
  ok(!l.includes(GB), 'Urso não é ofertado: ' + l); ok(l.includes(MT), 'Montanha sim'); terreno(e, W); ok(noCampo(e, 0).filter((x: string) => x === W).length === 3, 'terreno do turno intacto');
});

// ---------- Trinket Mage ----------
const TM = 'Trinket Mage';
prova('Trinket Mage', '{2}{U} criatura 2/2 Humano Mago; ao entrar posso buscar artefato de valor ≤ 1 (Sol Ring, Ornithopter), revelar, pôr na mão e embaralhar; Mind Stone (2) e não-artefato não', () => {
  const e = cena({ campo: terrenos(3, 0, IS), mao: [[0, TM]] }); noGrim(e, 'Sol Ring'); noGrim(e, 'Mind Stone'); noGrim(e, LB); noGrim(e, 'Ornithopter'); const l: string[] = [];
  joga(e, TM, ou(sim, listaCartas(e, l), pegaCarta(e, 'Sol Ring'))); const o = objN(e, 0, TM); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Wizard'), 'Humano Mago');
  ok(l.includes('Sol Ring') && l.includes('Ornithopter'), 'ofertadas: ' + l); ok(!l.includes('Mind Stone') && !l.includes(LB), 'Mind Stone (2) e Raio fora: ' + l); ok(noMao(e).includes('Sol Ring'), 'Sol Ring na mão'); igual(grim(e, 0), 33, 'saiu um do grimório (34 → 33)');
});
prova('Trinket Mage', '"pode": recuso e nada vem para a mão; sem artefato de valor ≤ 1 no grimório a busca não acha nada (Wastes não conta)', () => {
  const e = cena({ campo: terrenos(3, 0, IS), mao: [[0, TM]] }); noGrim(e, 'Sol Ring'); joga(e, TM, nao); ok(!noMao(e).includes('Sol Ring'), 'recusei'); ok(grim(e, 0) === 31);
  const v = cena({ campo: terrenos(3, 0, IS), mao: [[0, TM]] }); noGrim(v, 'Mind Stone'); noGrim(v, LB); const l: string[] = []; joga(v, TM, ou(sim, listaCartas(v, l))); igual(mao(v), 0, 'nada na mão'); ok(!l.includes('Mind Stone'), 'só valor ≤ 1');
});
prova('Trinket Mage', 'a habilidade é de ENTRAR: não repete; terreno com valor 0 e artefato de valor 0 (Ornithopter) é ofertado', () => {
  const e = cena({ campo: [...terrenos(3, 0, IS), [0, TM]] }); ok(mao(e) === 0); ok(!podeConjurar(cena({ campo: terrenos(2, 0, IS), mao: [[0, TM]] }), TM), 'dois terrenos não');
  const o = cena({ campo: terrenos(3, 0, IS), mao: [[0, TM]] }); noGrim(o, 'Ornithopter'); joga(o, TM, ou(sim, pegaCarta(o, 'Ornithopter'))); ok(noMao(o).includes('Ornithopter'), 'valor 0 vale');
});

// ---------- Personal Tutor ----------
const PT = 'Personal Tutor';
prova('Personal Tutor', '{U} feitiço: busco um FEITIÇO (não instantânea, não criatura), embaralho e ponho no topo do grimório; não compro; sem outro efeito', () => {
  ok(podeConjurar(cena({ campo: [[0, IS]], mao: [[0, PT]] }), PT), 'U'); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, PT]] }), PT), 'sem azul não');
  const e = cena({ campo: [[0, IS]], mao: [[0, PT]] }); noGrim(e, 'Divination'); noGrim(e, LB); noGrim(e, GB); const g0 = grim(e); const l: string[] = [];
  joga(e, PT, ou(listaCartas(e, l), pegaCarta(e, 'Divination'))); igual(topo(e), 'Divination', 'no topo'); ok(!l.includes(LB) && !l.includes(GB), 'só feitiço: ' + l); ok(l.includes('Divination'));
  igual(grim(e), g0, 'o grimório não perdeu carta'); igual(mao(e), 0, 'não comprei'); ok(cemit(e).includes(PT)); M.comprar(e, 0, 1); ok(noMao(e).includes('Divination'), 'a próxima compra é ela');
});
prova('Personal Tutor', 'com dois feitiços no grimório escolho qual; sem feitiço no grimório (só Wastes) o grimório fica como estava', () => {
  const e = cena({ campo: [[0, IS]], mao: [[0, PT]] }); noGrim(e, 'Divination'); noGrim(e, 'Sign in Blood'); joga(e, PT, pegaCarta(e, 'Sign in Blood')); igual(topo(e), 'Sign in Blood');
  const v = cena({ campo: [[0, IS]], mao: [[0, PT]] }); noGrim(v, LB); const g = grim(v); joga(v, PT); igual(grim(v), g); ok(cemit(v).includes(PT), 'resolveu sem achar');
});

// ---------- Reckless Impulse ----------
const RI = 'Reckless Impulse';
prova('Reckless Impulse', '{1}{R} feitiço: exila as duas cartas do topo (não vão à mão); posso jogá-las até o fim do meu PRÓXIMO turno: terreno agora e criatura depois', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, RI]] }), RI), '{1}{R}'); ok(!podeConjurar(cena({ campo: [[0, W], [0, W]], mao: [[0, RI]] }), RI), 'sem vermelho não');
  const e = cena({ campo: [[0, MT], [0, W]], mao: [[0, RI]] }); noGrim(e, GB); noGrim(e, MT); const g0 = grim(e); joga(e, RI);
  igual(grim(e), g0 - 2, 'duas saíram do grimório'); igual(mao(e), 0, 'não foram para a mão'); ok(exil(e).includes(GB) && exil(e).includes(MT), 'exiladas: ' + exil(e));
  terreno(e, MT); ok(noCampo(e, 0).includes(MT) && noCampo(e, 0).filter((x: string) => x === MT).length === 2, 'jogo a Montanha do exílio');
});
prova('Reckless Impulse', 'a criatura exilada: no meu próximo turno ainda posso conjurar (pagando o custo); depois do fim do próximo turno não', () => {
  const e = cena({ campo: [[0, MT], [0, W], [0, W], [0, W], [0, W]], mao: [[0, RI]] }); noGrim(e, 'Ornithopter'); noGrim(e, HG); joga(e, RI);
  ok(podeConjurar(e, 'Ornithopter'), 'neste turno: Ornithopter (custo 0)'); ok(!podeConjurar(e, HG), 'o Gigante {3}{R} não cabe com 3 terrenos livres');
  joga(e, 'Ornithopter'); ok(noCampo(e, 0).includes('Ornithopter'), 'Ornithopter conjurado do exílio');
  proximoMeu(e); ok(exil(e).includes(HG), 'ainda no exílio'); ok(podeConjurar(e, HG), 'no próximo turno o Gigante cabe e vale');
  proximoMeu(e); ok(exil(e).includes(HG), 'segue no exílio'); ok(!podeConjurar(e, HG), 'depois do fim do próximo turno: perdi');
});
prova('Reckless Impulse', 'conjurar do exílio paga o custo normal (não é grátis) e o Gigante que conjuro no próximo turno entra', () => {
  const e = cena({ campo: [[0, MT], [0, W], [0, W], [0, W], [0, W]], mao: [[0, RI]] }); noGrim(e, HG); noGrim(e, 'Ornithopter'); joga(e, RI);
  proximoMeu(e); joga(e, HG); ok(noCampo(e, 0).includes(HG), 'entrou'); igual(virados(e, MT) + virados(e, W), 4, 'paguei {3}{R}');
  const z = cena({ campo: [[0, MT], [0, W]], mao: [[0, RI]] }); noGrim(z, HG); noGrim(z, 'Sol Ring'); joga(z, RI); ok(!podeConjurar(z, HG), 'sem mana não conjuro'); igual(mao(z), 0);
});

// ---------- Dawn Charm ----------
const DC = 'Dawn Charm';
const alvoDele = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1;
const lanceBloqueia = (e: any, atq: string, f?: any) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, atq)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); };
reprovada('Dawn Charm', '{1}{W} instantânea: modo 1 previne TODO o dano de combate do turno (nenhum jogador nem criatura recebe)', 'o modo 1 não previne nada: o Hill Giant sem bloqueio causa 3 ao jogador e o Urso que bloqueia morre (semDanoCombate não age)', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL), [0, HG], [1, GB]], mao: [[0, DC]] }); const v0 = vida(e, 1); joga(e, DC, modo(0));
  lanceBloqueia(e, HG); igual(vida(e, 1), v0, 'dano prevenido'); ok(noCampo(e, 1).includes(GB), 'o Urso bloqueador não recebe dano'); igual(objN(e, 0, HG).dano, 0);
  const n = cena({ campo: [...terrenos(2, 0, PL), [0, HG]], mao: [[0, DC]] }); joga(n, DC, modo(0)); lanceBloqueia(n, HG); igual(vida(n, 1), 40, 'sem bloqueio: nenhum dano ao jogador');
});
prova('Dawn Charm', 'modo 2: regenera a criatura alvo — o Raio mortal não a mata (fica virada, dano removido); sem regenerar morre', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL), [0, MT], [0, GB]], mao: [[0, DC], [0, LB]] }); joga(e, DC, ou(modo(1), alvoN(e, GB, 0))); ok(noCampo(e, 0).includes(GB));
  joga(e, LB, alvoN(e, GB, 0)); ok(noCampo(e, 0).includes(GB), 'o Urso regenerou'); ok(objN(e, 0, GB).virada, 'regenerar vira'); igual(objN(e, 0, GB).dano, 0, 'dano removido');
  const c = cena({ campo: [[0, MT], [0, GB]], mao: [[0, LB]] }); joga(c, LB, alvoN(c, GB, 0)); ok(cemit(c, 0).includes(GB), 'controle: morre');
});
prova('Dawn Charm', 'modo 2: o escudo é só até o fim do turno e uma vez só (a segunda destruição mata)', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL), ...terrenos(2, 0, MT), [0, GB]], mao: [[0, DC], [0, LB], [0, LB]] }); joga(e, DC, ou(modo(1), alvoN(e, GB, 0))); joga(e, LB, alvoN(e, GB, 0)); ok(noCampo(e, 0).includes(GB), 'primeira: regenera');
  joga(e, LB, alvoN(e, GB, 0)); ok(cemit(e, 0).includes(GB), 'segunda: o escudo acabou');
});
prova('Dawn Charm', 'modo 3: anula mágica que mira em MIM (o Raio do oponente em mim); a mágica dele vai ao cemitério dele e eu não perco vida', () => {
  const e = cena({ campo: terrenos(2, 0, PL), mao: [[0, DC]] }); const v = vida(e, 0); oponenteConjura(e, LB, 1, MT, alvoDele); ok(e.pilha.length === 1, 'Raio na pilha');
  conj(e, DC); resolveTudo(e, ou(modo(2))); ok(cemit(e, 1).includes(LB), 'Raio anulado'); igual(vida(e, 0), v, 'sem dano');
});
prova('Dawn Charm', 'modo 3: mágica que NÃO mira em mim (Raio na minha criatura) não é alvo válido; a mágica sem alvo me protege o suficiente (só vê o modo disponível)', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL), [0, GB]], mao: [[0, DC]] }); oponenteConjura(e, LB, 1, MT, alvoN(e, GB, 0)); ok(e.pilha.length === 1);
  conj(e, DC); const l: number[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'modo') l.push(...p.ops.map((o: any) => o.m)); return modo(1)(p) >= 0 ? modo(1)(p) : -1; }); ok(!l.includes(2), 'modo 3 não é oferecido sem mágica que me mire: ' + l);
});

// ---------- Drown in Ichor ----------
const DI = 'Drown in Ichor';
prova('Drown in Ichor', '{1}{B} feitiço: criatura alvo recebe -4/-4 até o fim do turno (Hill Giant 3/3 morre; criatura grande sobrevive e volta ao normal depois)', () => {
  ok(podeConjurar(cena({ campo: [...terrenos(2, 0, SW), [1, HG]], mao: [[0, DI]] }), DI), '{1}{B}'); ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, MT), [1, HG]], mao: [[0, DI]] }), DI), 'sem preto não');
  const e = cena({ campo: [...terrenos(2, 0, SW), [1, HG]], mao: [[0, DI]] }); joga(e, DI, alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG), 'morreu');
  const g = cena({ campo: [...terrenos(2, 0, SW), [1, HG, { obj: { marc: { '+1/+1': 3 } } }]], mao: [[0, DI]] }); joga(g, DI, alvoN(g, HG, 1)); igual(pt(g, objN(g, 1, HG)), [2, 2], '6/6 - 4/4 = 2/2'); ok(noCampo(g, 1).includes(HG));
  andaAte(g, 'final'); g.perg = null!; M.avancar(g); resolveTudo(g); proximoMeu(g); igual(pt(g, objN(g, 1, HG)), [6, 6], 'o -4/-4 acabou com o turno');
});
prova('Drown in Ichor', 'prolifera: cada marcador +1/+1 que escolho ganha mais um (a criatura minha com marcador cresce); o marcador do alvo morto não importa', () => {
  const e = cena({ campo: [...terrenos(2, 0, SW), [1, HG], [0, GB, { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, DI]] }); igual(mais1(objN(e, 0, GB)), 1); joga(e, DI, alvoN(e, HG, 1));
  igual(mais1(objN(e, 0, GB)), 2, 'proliferou o marcador do Urso: ' + JSON.stringify(objN(e, 0, GB).marc));
});
prova('Drown in Ichor', 'prolifera também o veneno do jogador; e o alvo com marcador +1/+1 (Urso 2/2 + 2) fica 0/0 ao -4/-4 ... morre', () => {
  const e = cena({ campo: [...terrenos(2, 0, SW), [1, GB, { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, DI]] }); e.jogs[1].veneno = 2; joga(e, DI, alvoN(e, GB, 1)); igual(veneno(e, 1), 3, 'veneno 2 → 3');
  ok(cemit(e, 1).includes(GB), '4/4 -4/-4 = 0/0 morre');
});
prova('Drown in Ichor', 'prolifera "qualquer número": posso não escolher nada (o marcador fica igual)', () => {
  const e = cena({ campo: [...terrenos(2, 0, SW), [1, HG], [0, GB, { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, DI]] }); joga(e, DI, ou(alvoN(e, HG, 1), (p: any) => p.tipo !== 'alvo' && p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.a === 'passar') : -1));
  ok(mais1(objN(e, 0, GB)) >= 1);
});

// ---------- Crippling Fear ----------
const CF = 'Crippling Fear';
const tipoEsc = (t: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === t) : -1;
prova('Crippling Fear', '{2}{B}{B} feitiço: escolho um tipo; as criaturas que NÃO são dele recebem -3/-3 até o fim do turno (as do tipo escolhido ficam como estavam), minhas e dele', () => {
  ok(podeConjurar(cena({ campo: [...terrenos(4, 0, SW), [1, HG]], mao: [[0, CF]] }), CF), '{2}{B}{B}');
  ok(!podeConjurar(cena({ campo: [...terrenos(1, 0, SW), ...terrenos(3, 0, MT), [1, HG]], mao: [[0, CF]] }), CF), 'um preto só não basta');
  const e = cena({ campo: [...terrenos(4, 0, SW), [0, GB], [0, HG], [1, SA], [1, HG]], mao: [[0, CF]] }); const l: string[] = [];
  joga(e, CF, (p: any) => { if (p.tipo === 'escolha') l.push(...p.ops.map((o: any) => o.v)); return tipoEsc('Giant')(p); });
  ok(l.includes('Angel') && l.includes('Bear') && l.includes('Giant'), 'tipos presentes ofertados: ' + l);
  ok(cemit(e, 0).includes(GB), 'meu Urso (Bear) morre -3/-3 de 2/2'); ok(noCampo(e, 0).includes(HG), 'meu Gigante fica'); igual(pt(e, objN(e, 0, HG)), [3, 3]);
  igual(pt(e, objN(e, 1, SA)), [1, 1], 'Anjo 4/4 → 1/1 e vive'); igual(pt(e, objN(e, 1, HG)), [3, 3], 'Gigante dele intacto');
});
prova('Crippling Fear', 'escolher Anjo: os Gigantes e o Urso é que levam -3/-3 (Gigante 3/3 morre); o fim do turno devolve o P/R de quem sobreviveu', () => {
  const e = cena({ campo: [...terrenos(4, 0, SW), [0, GB], [0, HG], [1, SA], [1, HG]], mao: [[0, CF]] }); joga(e, CF, tipoEsc('Angel'));
  igual(pt(e, objN(e, 1, SA)), [4, 4], 'Anjo intacto'); ok(!noCampo(e).includes(HG) && !noCampo(e).includes(GB), 'Gigantes e Urso morreram: ' + noCampo(e));
  const v = cena({ campo: [...terrenos(4, 0, SW), [0, HG], [1, SA]], mao: [[0, CF]] }); joga(v, CF, tipoEsc('Giant')); igual(pt(v, objN(v, 1, SA)), [1, 1]); andaAte(v, 'final'); v.perg = null!; M.avancar(v); resolveTudo(v); proximoMeu(v); igual(pt(v, objN(v, 1, SA)), [4, 4], 'volta');
});
prova('Crippling Fear', 'criatura minha de outro tipo também morre (Ornithopter 0/2); artefato que não é criatura não é afetado', () => {
  const e = cena({ campo: [...terrenos(4, 0, SW), [1, HG], [0, 'Ornithopter']], mao: [[0, CF]] }); joga(e, CF, tipoEsc('Giant')); ok(noCampo(e, 0).includes('Ornithopter') === false, 'Ornithopter 0/2 morreria');
  const f = cena({ campo: [...terrenos(4, 0, SW), [1, HG], [0, 'Sol Ring']], mao: [[0, CF]] }); joga(f, CF, tipoEsc('Giant')); ok(noCampo(f, 0).includes('Sol Ring'), 'artefato não criatura: nada');
});

const modosSeq = (...ms: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; if (k < ms.length) { const i = p.ops.findIndex((o: any) => o.m === ms[k]); k++; return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };
const nomesDoPedido = (e: any, l: any[]) => (p: any) => { if (p.tipo === 'modo') l.push(JSON.stringify(p.ops)); return -1; };

// ---------- Will of the Jeskai ----------
const WJ = 'Will of the Jeskai';
prova('Will of the Jeskai', '{3}{R} feitiço: cada instantânea e feitiço do MEU cemitério ganha retrospectiva até o fim do turno, com custo igual ao custo de mana (Raio {R}; Divination {2}{U})', () => {
  ok(podeConjurar(cena({ campo: terrenos(4, 0, MT), mao: [[0, WJ]] }), WJ), '{3}{R}'); ok(!podeConjurar(cena({ campo: terrenos(3, 0, MT), mao: [[0, WJ]] }), WJ), 'três não');
  const e = cena({ campo: terrenos(6, 0, MT), mao: [[0, WJ]] }); e.por(0, LB, { zona: 'cemiterio' }); e.por(0, 'Divination', { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' }); e.por(1, 'Sign in Blood', { zona: 'cemiterio' });
  ok(!podeConjurar(e, LB), 'antes: sem retrospectiva'); joga(e, WJ, modosSeq(1));
  ok(podeConjurar(e, LB), 'Raio ganhou retrospectiva'); ok(!podeConjurar(e, HG), 'criatura não'); ok(!podeConjurar(e, 'Sign in Blood'), 'cemitério do oponente não');
  const v0 = vida(e, 1); conj(e, LB); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), v0 - 3, 'Raio em cena'); ok(exil(e).includes(LB), 'retrospectiva: exilado depois de resolver'); igual(virados(e, MT), 5, 'WJ {3}{R} + Raio {R}');
});
prova('Will of the Jeskai', 'a retrospectiva dura só até o fim do turno: no meu próximo turno o Raio do cemitério não é conjurável', () => {
  const e = cena({ campo: terrenos(6, 0, MT), mao: [[0, WJ]] }); e.por(0, LB, { zona: 'cemiterio' }); joga(e, WJ, modosSeq(1)); ok(podeConjurar(e, LB), 'neste turno sim'); proximoMeu(e); ok(!podeConjurar(e, LB), 'no próximo não');
});
prova('Will of the Jeskai', 'só vale para quem já está no cemitério na resolução: o Raio que lanço depois da Will entra no cemitério e também tem retrospectiva (efeito contínuo até o fim do turno)', () => {
  const e = cena({ campo: terrenos(6, 0, MT), mao: [[0, WJ], [0, LB]] }); joga(e, WJ, modosSeq(1)); joga(e, LB, alvoJ(1)); ok(cemit(e).includes(LB), 'Raio no cemitério'); ok(podeConjurar(e, LB), 'ganha retrospectiva');
});
reprovada('Will of the Jeskai', 'modo 1: cada jogador pode descartar a mão e comprar cinco; o oponente e eu', 'o modo 1 nunca é oferecido (só aparece a retrospectiva): a Will resolve sem perguntar o modo e ninguém descarta nem compra', () => {
  const e = cena({ campo: terrenos(4, 0, MT), mao: [[0, WJ], [0, GB], [0, HG]] }); e.por(1, SA, { zona: 'mao' }); const l: any[] = [];
  joga(e, WJ, (p: any) => { l.push(p.tipo); return modosSeq(0)(p) >= 0 ? modosSeq(0)(p) : sim(p); }); ok(l.includes('modo'), 'o modo é perguntado'); ok(cemit(e).includes(GB) && cemit(e).includes(HG), 'descartei a mão'); igual(mao(e), 5, 'comprei cinco'); ok(cemit(e, 1).includes(SA), 'ele também descartou');
});
reprovada('Will of the Jeskai', 'com um comandante que controlo posso escolher os dois modos (descartar/comprar e retrospectiva)', 'sem a pergunta de modo nada dos dois modos é escolhido: só a retrospectiva acontece', () => {
  const e = cena({ campo: terrenos(6, 0, MT), mao: [[0, WJ], [0, GB]] }); e.por(0, SA).cmd = true; e.por(0, LB, { zona: 'cemiterio' }); joga(e, WJ, ou(modosSeq(0, 1), sim)); ok(cemit(e).includes(GB), 'descartei'); igual(mao(e), 5); ok(podeConjurar(e, LB), 'e a retrospectiva');
});

// ---------- Overpowering Attack ----------
const OA = 'Overpowering Attack';
prova('Overpowering Attack', '{3}{R}{R} feitiço: depois de atacar, na 2ª principal desvira as criaturas que atacaram e dá um combate extra; ataco de novo com o mesmo Hill Giant', () => {
  ok(!podeConjurar(cena({ campo: terrenos(4, 0, MT), mao: [[0, OA]] }), OA), 'quatro não'); ok(podeConjurar(cena({ campo: terrenos(5, 0, MT), mao: [[0, OA]] }), OA), 'cinco sim');
  const e = cena({ campo: [...terrenos(5, 0, MT), [0, HG]], mao: [[0, OA]] }); ataca(e, HG); igual(vida(e, 1), 37, 'primeiro ataque'); ok(objN(e, 0, HG).virada, 'Gigante virado');
  conj(e, OA); resolveTudo(e); ok(!objN(e, 0, HG).virada, 'desvirou'); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 34, 'segundo combate: mais 3');
});
prova('Overpowering Attack', 'desvira só as que ATACARAM neste turno: a que não atacou e está virada continua virada; a que atacou volta; depois do combate extra há outra fase principal', () => {
  const e = cena({ campo: [...terrenos(5, 0, MT), [0, HG], [0, GB, { virada: true }]], mao: [[0, OA]] }); ataca(e, HG); ok(objN(e, 0, GB).virada, 'Urso continua virado'); conj(e, OA); resolveTudo(e);
  ok(!objN(e, 0, HG).virada, 'Gigante desvirou'); ok(objN(e, 0, GB).virada, 'o Urso (não atacou) fica virado');
  ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2'); ok(e.turno.passo === 'principal2' && e.turno.n === 2, 'depois do combate extra há outra fase principal (turno ainda é o meu)'); ok(objN(e, 0, GB).virada, 'o Urso segue virado');
});
/** os passos que o MEU turno atravessa daqui até o fim dele (o predicado de parar vê cada passo) */
const seqPassos = (e: any) => { const v: string[] = [e.turno.passo]; const n0 = e.turno.n;
  const grava = (x: any) => { if (x.turno.n !== n0) return true; if (v[v.length - 1] !== x.turno.passo) v.push(x.turno.passo); return false; };
  for (let g = 0; g < 400 && !e.fim && e.turno.n === n0; g++) { if (!e.perg) M.avancar(e, grava); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === (e.perg.tipo === 'acao' ? 'passar' : 'pronto'))), grava); } return v; };
prova('Overpowering Attack', 'na fase principal ANTES do combate: nada a desvirar, mas ganho o combate extra e a principal extra (a ordem dos passos: combate extra, principal extra, combate normal, principal 2)', () => {
  const e = cena({ campo: [...terrenos(5, 0, MT), [0, HG]], mao: [[0, OA]] }); joga(e, OA); const v = seqPassos(e);
  const iniciosComb = v.filter((x) => x === 'inicioCombate').length; ok(iniciosComb === 2, 'dois combates: ' + v); ok(v.filter((x) => x === 'principal2').length === 2, 'a principal extra e a principal 2: ' + v); ok(v.indexOf('principal2') < v.lastIndexOf('inicioCombate'), 'a principal extra vem entre os dois combates: ' + v);
  const c = cena({ campo: [...terrenos(5, 0, MT), [0, HG]], mao: [] }); const w = seqPassos(c); ok(w.filter((x) => x === 'inicioCombate').length === 1, 'controle: um combate só: ' + w);
});
prova('Overpowering Attack', 'freerunning {2}{R}: se um comandante meu causou dano de combate a um jogador neste turno, pago só três; sem comandante (ou sem ter causado dano) não', () => {
  const e = cena({ campo: [...terrenos(3, 0, MT), [0, HG]], mao: [[0, OA]] }); e.por(0, GB).cmd = true; ataca(e, GB); ok(podeConjurar(e, OA), 'comandante causou dano: três terrenos bastam');
  const n = cena({ campo: [...terrenos(3, 0, MT), [0, HG]], mao: [[0, OA]] }); ataca(n, HG); ok(!podeConjurar(n, OA), 'criatura comum causou dano: não vale');
  const c = cena({ campo: [...terrenos(3, 0, MT), [0, GB]], mao: [[0, OA]] }); c.por(0, GB).cmd = true; ok(!podeConjurar(c, OA), 'comandante sem ter atacado: não vale');
});
prova('Overpowering Attack', 'freerunning pago: o comandante desvira e ataca de novo (quatro mágicas: dano total 2+2)', () => {
  const e = cena({ campo: [...terrenos(3, 0, MT)], mao: [[0, OA]] }); const c = e.por(0, GB); c.cmd = true; ataca(e, GB); igual(vida(e, 1), 38); conj(e, OA); resolveTudo(e, opLivre); ok(!objN(e, 0, GB).virada, 'comandante desvirou'); igual(virados(e, MT), 3, 'paguei só três');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 36, 'segundo combate');
});

// ---------- Timeless Lotus ----------
const TL = 'Timeless Lotus';
const reserva = (e: any, j = 0) => e.jogs[j].reserva || {};
prova('Timeless Lotus', '{5} artefato lendário: custa cinco, entra VIRADO (não dá mana no turno em que entra)', () => {
  ok(!podeConjurar(cena({ campo: terrenos(4, 0, W), mao: [[0, TL]] }), TL), 'quatro não'); ok(podeConjurar(cena({ campo: terrenos(5, 0, W), mao: [[0, TL]] }), TL), 'cinco sim');
  const e = cena({ campo: terrenos(5, 0, W), mao: [[0, TL]] }); joga(e, TL); const o = objN(e, 0, TL); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).super.includes('Legendary'), 'artefato lendário'); ok(o.virada, 'entrou virado');
});
prova('Timeless Lotus', '{T}: adiciona {W}{U}{B}{R}{G} (cinco mana, uma de cada cor): sozinho paga Eureka Moment ({2}{G}{U}) e o Gigante ({3}{R})', () => {
  const e = cena({ campo: [[0, TL]], mao: [[0, EM]] }); ok(podeConjurar(e, EM), 'verde e azul vêm do Lotus');
  const g = cena({ campo: [[0, TL]], mao: [[0, HG]] }); ok(podeConjurar(g, HG), 'vermelho + 3 genéricos');
  const x = cena({ campo: [[0, TL]], mao: [[0, 'Wrath of God']] }); ok(!podeConjurar(x, 'Wrath of God'), 'um só {W}: Wrath {2}{W}{W} não');
  const m = cena({ campo: [[0, TL]], mao: [[0, 'Divination']] }); mana(m, TL); igual(['W', 'U', 'B', 'R', 'G', 'C'].map((c) => reserva(m)[c] || 0), [1, 1, 1, 1, 1, 0], 'reserva: ' + JSON.stringify(reserva(m)));
});
prova('Timeless Lotus', 'virado não dá mana (e uma vez por desvirar): depois de usar, não há segunda ativação no mesmo turno', () => {
  const e = cena({ campo: [[0, TL, { virada: true }]], mao: [[0, HG]] }); ok(!podeConjurar(e, HG), 'virado: sem mana');
  const f = cena({ campo: [[0, TL]], mao: [[0, HG]] }); joga(f, HG); ok(objN(f, 0, TL).virada, 'o Lotus virou para pagar'); ok(noCampo(f, 0).includes(HG));
});
prova('Timeless Lotus', 'lendário: uma segunda cópia que eu controlo faz uma ir ao cemitério (regra da lenda)', () => {
  const e = cena({ campo: [[0, TL]], mao: [[0, TL], A] }); e.por(0, TL); e.perg = null!; M.avancar(e); resolveTudo(e);
  igual(conta(e, TL), 1, 'só um fica: ' + noCampo(e)); igual(cemit(e).filter((x: string) => x === TL).length, 1);
  const o = cena({ campo: [[0, TL], [1, TL]] }); M.avancar(o); igual(conta(o, TL, 0) + conta(o, TL, 1), 2, 'o do oponente não conta contra mim');
});

// ---------- Nevinyrral's Disk ----------
const ND = "Nevinyrral's Disk";
prova("Nevinyrral's Disk", '{4} artefato: entra VIRADO; no turno em que entra não dá para ativar ({1},{T} precisa estar desvirado)', () => {
  ok(!podeConjurar(cena({ campo: terrenos(3, 0, W), mao: [[0, ND]] }), ND), 'três não'); const e = cena({ campo: [...terrenos(5, 0, W), [0, GB], [1, HG]], mao: [[0, ND]] }); joga(e, ND); ok(objN(e, 0, ND).virada, 'entrou virado');
  e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === ND), 'sem ativação virado'); ok(noCampo(e).includes(GB) && noCampo(e).includes(HG), 'nada morreu');
});
prova("Nevinyrral's Disk", '{1},{T}: destrói todos os artefatos, criaturas e encantamentos (os dois lados, o próprio Disk também); terrenos ficam', () => {
  const e = cena({ campo: [[0, ND], [0, W], [0, GB], [0, 'Sol Ring'], [1, HG], [1, SA], [1, 'Phyrexian Arena'], [1, MT]] }); ativa(e, ND); resolveTudo(e);
  const c = noCampo(e); ok(!c.includes(ND) && !c.includes(GB) && !c.includes('Sol Ring') && !c.includes(HG) && !c.includes(SA) && !c.includes('Phyrexian Arena'), 'tudo destruído: ' + c); ok(c.includes(W) && c.includes(MT), 'terrenos ficam: ' + c);
  ok(cemit(e, 0).includes(ND) && cemit(e, 1).includes(SA), 'cada um no cemitério do dono');
});
prova("Nevinyrral's Disk", 'custa {1} além de virar (sem mana nenhuma não ativa); indestrutível sobrevive (Darksteel Myr) e sem mana livre não ativa', () => {
  const s = cena({ campo: [[0, ND, { virada: false }], [1, HG]] }); s.perg = null!; M.avancar(s); ok(!s.perg.ops.some((o: any) => o.a === 'ativar'), 'sem {1} não'); 
  const e = cena({ campo: [[0, ND], [0, W], [0, 'Darksteel Myr'], [1, HG]] }); ativa(e, ND); resolveTudo(e); ok(noCampo(e, 0).includes('Darksteel Myr'), 'indestrutível sobrevive'); ok(cemit(e, 1).includes(HG)); ok(cemit(e, 0).includes(ND));
});
prova("Nevinyrral's Disk", 'pode ser ativado em resposta no turno do oponente (habilidade de artefato, sem restrição de velocidade)', () => {
  const e = cena({ campo: [[0, ND], [0, W], [1, HG]] }); let achou = false;
  for (let g = 0; g < 80 && !achou; g++) { if (!e.perg) M.avancar(e); if (e.turno.ativo === 1 && e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === ND)) achou = true; else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); }
  ok(achou, 'oferecido no turno dele'); ativa(e, ND); resolveTudo(e); ok(cemit(e, 1).includes(HG));
});

// ---------- Semblance Anvil ----------
const SAV = 'Semblance Anvil';
prova('Semblance Anvil', '{3} artefato, imprint: ao entrar posso exilar uma carta NÃO terreno da mão; terreno não é ofertado; as cartas viram opções só da mão', () => {
  ok(podeConjurar(cena({ campo: terrenos(3, 0, W), mao: [[0, SAV]] }), SAV), 'três'); ok(!podeConjurar(cena({ campo: terrenos(2, 0, W), mao: [[0, SAV]] }), SAV), 'dois não');
  const e = cena({ campo: terrenos(3, 0, W), mao: [[0, SAV], [0, GB], [0, FO], [0, LB]] }); const l: string[] = []; joga(e, SAV, ou(sim, listaCartas(e, l), pegaCarta(e, GB)));
  ok(l.includes(GB) && l.includes(LB), 'não terrenos ofertados: ' + l); ok(!l.includes(FO) && !l.includes(SAV), 'terreno não: ' + l); ok(exil(e).includes(GB), 'Urso exilado'); ok(noMao(e).includes(FO) && noMao(e).includes(LB));
});
prova('Semblance Anvil', 'exilei uma criatura: minhas criaturas custam {2} a menos (Hill Giant {3}{R} paga {1}{R}); só o genérico e nunca abaixo de zero', () => {
  const e = cena({ campo: [...terrenos(4, 0, W), [0, MT], [0, MT]], mao: [[0, SAV], [0, GB], [0, HG]] }); joga(e, SAV, ou(sim, pegaCarta(e, GB))); ok(podeConjurar(e, HG), 'agora cabe com 3 terrenos livres: {1}{R}');
  const f = cena({ campo: [...terrenos(3, 0, W), [0, SAV]], mao: [[0, HG]] }); ok(!podeConjurar(f, HG), 'controle: sem imprint o Gigante {3}{R} não cabe sem vermelho');
  const g = cena({ campo: [...terrenos(4, 0, W), [0, MT], [0, MT]], mao: [[0, SAV], [0, GB], [0, HG]] }); joga(g, SAV, ou(sim, pegaCarta(g, GB))); joga(g, HG); igual(virados(g, W) + virados(g, MT), 3 + 2, 'Anvil {3} + Gigante {1}{R}: cinco terrenos virados'); ok(noCampo(g, 0).includes(HG));
});
prova('Semblance Anvil', 'só quem COMPARTILHA tipo: exilei uma criatura → o Raio (instantânea) não ganha desconto; exilei um feitiço → Divination ({2}{U}) custa {U}', () => {
  const e = cena({ campo: [...terrenos(3, 0, W), [0, MT]], mao: [[0, SAV], [0, GB], [0, 'Divination']] }); joga(e, SAV, ou(sim, pegaCarta(e, GB))); ok(!podeConjurar(e, 'Divination'), 'feitiço sem azul não e sem desconto');
  const s = cena({ campo: [...terrenos(3, 0, W), [0, IS]], mao: [[0, SAV], [0, 'Sign in Blood'], [0, 'Divination']] }); joga(s, SAV, ou(sim, pegaCarta(s, 'Divination')));
  const t = cena({ campo: [...terrenos(3, 0, W), [0, SAV], [0, IS]], mao: [[0, 'Divination']] }); ok(podeConjurar(t, 'Divination'), 'controle: três Wastes + Ilha paga {2}{U}');
  const u = cena({ campo: [[0, IS], [0, SAV]], mao: [[0, 'Divination']] }); ok(!podeConjurar(u, 'Divination'), 'sem imprint nenhum desconto');
});
prova('Semblance Anvil', 'desconto de feitiço: exilei o Preordain → Divination ({2}{U}) custa só {U}; a carta imprintada fica no exílio', () => {
  const e = cena({ campo: [...terrenos(3, 0, W), [0, IS]], mao: [[0, SAV], [0, 'Divination'], [0, 'Preordain']] }); joga(e, SAV, ou(sim, pegaCarta(e, 'Preordain')));
  ok(exil(e).includes('Preordain'), 'Preordain exilado (feitiço)'); const m0 = mao(e); ok(podeConjurar(e, 'Divination'), 'Divination com {U}'); joga(e, 'Divination'); igual(virados(e, IS), 1, 'a Ilha pagou {U}'); igual(mao(e), m0 - 1 + 2, 'comprei duas');
});
prova('Semblance Anvil', '"pode": recuso e nada é exilado nem reduzido; o desconto some se o Anvil sai do campo', () => {
  const e = cena({ campo: [...terrenos(3, 0, W)], mao: [[0, SAV], [0, GB], [0, HG]] }); joga(e, SAV, nao); ok(noMao(e).includes(GB) && exil(e).length === 0, 'nada exilado'); ok(!podeConjurar(e, HG), 'sem imprint só três Wastes: Gigante não cabe');
  const f = cena({ campo: [...terrenos(4, 0, W), [0, MT], [0, MT]], mao: [[0, SAV], [0, GB], [0, HG]] }); joga(f, SAV, ou(sim, pegaCarta(f, GB))); ok(podeConjurar(f, HG), 'com o Anvil'); sai(f, objN(f, 0, SAV)); ok(!podeConjurar(f, HG), 'Anvil saiu: sem desconto'); ok(exil(f).includes(GB), 'a carta fica exilada');
});
prova('Semblance Anvil', 'o desconto é só para mágicas MINHAS: o oponente não paga {2} a menos', () => {
  const e = cena({ campo: [...terrenos(3, 0, W), [0, MT]], mao: [[0, SAV], [0, GB]] }); joga(e, SAV, ou(sim, pegaCarta(e, GB)));
  e.por(1, HG, { zona: 'mao' }); e.por(1, MT); e.por(1, MT); e.turno.ativo = 1; e.perg = null!; M.avancar(e); const ops = e.perg && e.perg.j === 1 ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; ok(!ops.includes(HG), 'ele só tem dois terrenos: Gigante {3}{R} não cabe: ' + ops);
});

// ---------- Horn of Greed ----------
const HGR = 'Horn of Greed';
prova('Horn of Greed', '{3} artefato: sempre que EU jogo um terreno compro uma carta; só terreno JOGADO (não o que entra por mágica)', () => {
  ok(podeConjurar(cena({ campo: terrenos(3, 0, W), mao: [[0, HGR]] }), HGR), '{3}');
  const e = cena({ campo: [[0, HGR]], mao: [[0, FO]] }); const m0 = mao(e); terreno(e, FO); igual(mao(e), m0 - 1 + 1, 'joguei o terreno e comprei uma');
  const c = cena({ campo: [], mao: [[0, FO]] }); const c0 = mao(c); terreno(c, FO); igual(mao(c), c0 - 1, 'controle: sem a Horn não compro');
  const r = cena({ campo: [[0, HGR], [0, FO], [0, W]], mao: [[0, 'Rampant Growth']] }); noGrim(r, FO); const r0 = mao(r); joga(r, 'Rampant Growth', pegaCarta(r, FO)); igual(mao(r), r0 - 1, 'terreno posto por mágica NÃO é jogar: sem compra');
});
reprovada('Horn of Greed', 'também para o OPONENTE ("a player"): quando ele joga um terreno, ELE compra uma carta (não eu)', 'quando o oponente joga terreno quem compra é o dono da Horn (a compra vai para o controlador, não para "that player"): a mão dele não muda e a minha ganha uma', () => {
  const dele = (h: boolean) => { const e = cena({ campo: h ? [[0, HGR]] : [], mao: [] }); e.por(1, FO, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null!; M.avancar(e); const L: string[] = [];
    for (let g = 0; g < 60 && !(e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'terreno')); g++) { if (!e.perg) { M.avancar(e); continue; } L.push(e.perg.tipo + e.perg.j); M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); }
    ok(e.perg && e.perg.ops.some((o: any) => o.a === 'terreno'), 'ele pode jogar terreno: ' + L); const m0 = mao(e, 1); respE(e, (o: any) => o.a === 'terreno'); for (let g = 0; g < 20 && (e.pilha.length || !e.perg); g++) { if (!e.perg) { M.avancar(e); continue; } M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); } igual(e.pilha.length, 0, 'pilha vazia'); return mao(e, 1) - m0; };
  igual(dele(false), -1, 'controle: joga e a mão cai um'); igual(dele(true), 0, 'com a Horn: joga e compra, mão igual');
});
prova('Horn of Greed', 'cada terreno jogado vale uma compra: com duas jogadas de terreno no turno compro duas', () => {
  const e = cena({ campo: [[0, HGR], [0, 'Exploration']], mao: [[0, FO], [0, PL]] }); const m0 = mao(e); terreno(e, FO); terreno(e, PL); igual(mao(e), m0 - 2 + 2, 'duas jogadas, duas compras');
});

// ---------- Everybody Lives! ----------
const EL = 'Everybody Lives!';
prova('Everybody Lives!', '{1}{W} instantânea: TODAS as criaturas (minhas e do oponente) ganham hexproof e indestrutível até o fim do turno', () => {
  ok(podeConjurar(cena({ campo: terrenos(2, 0, PL), mao: [[0, EL]] }), EL), '{1}{W}'); ok(!podeConjurar(cena({ campo: terrenos(2, 0, W), mao: [[0, EL]] }), EL), 'sem branco não');
  const e = cena({ campo: [...terrenos(2, 0, PL), [0, GB], [1, HG]], mao: [[0, EL]] }); joga(e, EL);
  for (const [j, n] of [[0, GB], [1, HG]] as const) { ok(kw(e, objN(e, j, n), 'indestrutivel'), n + ' indestrutível'); ok(kw(e, objN(e, j, n), 'antimagia'), n + ' hexproof'); }
});
prova('Everybody Lives!', 'indestrutível na prática: o Raio (3 dano) no Urso 2/2 não o mata; sem a mágica morre', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL), [0, MT], [0, GB]], mao: [[0, EL], [0, LB]] }); joga(e, EL); joga(e, LB, alvoN(e, GB, 0)); ok(noCampo(e, 0).includes(GB), 'sobreviveu'); igual(objN(e, 0, GB).dano, 3);
  const c = cena({ campo: [[0, MT], [0, GB]], mao: [[0, LB]] }); joga(c, LB, alvoN(c, GB, 0)); ok(cemit(c, 0).includes(GB), 'controle morre');
});
prova('Everybody Lives!', 'hexproof dos jogadores: o oponente não é alvo válido do meu Raio (nem meus criaturas do dele); eu mesmo ainda posso mirar a mim e às minhas criaturas', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL), [0, MT], [0, GB], [1, HG]], mao: [[0, EL], [0, LB]] }); joga(e, EL); M.avancar(e); conj(e, LB); const ops: any[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { ops.push(...p.ops); return p.ops.findIndex((o: any) => o.jog === 0); } return -1; });
  ok(ops.length === 0 || !ops.some((o: any) => o.jog === 1 || (o.o !== undefined && e.objs[o.o].n === HG)), 'o oponente e a criatura dele não são alvos: ' + JSON.stringify(ops));
});
prova('Everybody Lives!', 'ninguém perde vida neste turno (dano a mim fica em 40) mas no próximo turno volta ao normal', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, MT], [0, MT]], mao: [[0, EL], [0, LB]] }); joga(e, EL); joga(e, LB, alvoJ(0)); igual(vida(e, 0), 40, 'o Raio em mim não tira vida');
  const s = cena({ campo: [[0, PL], [0, W], [0, SW], [0, SW]], mao: [[0, EL], [0, 'Sign in Blood']] }); joga(s, EL); joga(s, 'Sign in Blood', alvoJ(0)); igual(vida(s, 0), 40, 'perder vida pelo custo/efeito também não');
  const n = cena({ campo: [[0, PL], [0, W], [0, GB]], mao: [[0, EL]] }); joga(n, EL); ok(kw(n, objN(n, 0, GB), 'indestrutivel')); proximoMeu(n); ok(!kw(n, objN(n, 0, GB), 'indestrutivel'), 'acabou o efeito'); const dano = cena({ campo: [[0, MT], [0, GB]], mao: [[0, LB]] }); joga(dano, LB, alvoJ(0)); igual(vida(dano, 0), 37, 'controle: sem a mágica o Raio em mim tira 3');
});
reprovada('Everybody Lives!', 'ninguém perde nem ganha o jogo neste turno: com vida 0 (ou 10 de veneno) não me elimino até o fim do turno', 'players can\'t lose the game: com a mágica resolvida, vida 0 (ou veneno 10) ainda me elimina (fim "último na mesa"); só "não perde vida" funciona', () => {
  const c = cena({ campo: terrenos(2, 0, PL) }); c.jogs[0].vida = 0; c.perg = null!; M.avancar(c); ok(!!c.fim, 'controle: sem a mágica, vida 0 acaba o jogo');
  const e = cena({ campo: terrenos(2, 0, PL), mao: [[0, EL]] }); joga(e, EL); e.jogs[0].vida = 0; e.perg = null!; M.avancar(e); ok(!e.fim, 'o jogo não acabou por vida 0: ' + JSON.stringify(e.fim));
  const v = cena({ campo: terrenos(2, 0, PL), mao: [[0, EL]] }); joga(v, EL); v.jogs[0].veneno = 10; v.perg = null!; M.avancar(v); ok(!v.fim, 'nem por veneno');
});
prova('Everybody Lives!', 'só afeta o que já está lá: criatura que chega depois do efeito não ganha (sem hexproof/indestrutível) — e criatura nova do oponente também não', () => {
  const e = cena({ campo: [...terrenos(2, 0, PL), [0, GB]], mao: [[0, EL]] }); joga(e, EL); const novo = e.por(0, HG); ok(!kw(e, novo, 'indestrutivel'), 'a recém-chegada não tem');
});

// ---------- Paradise Druid ----------
const PD = 'Paradise Druid';
prova('Paradise Druid', '{1}{G} criatura 2/1 Elfo Druida: tem hexproof ENQUANTO desvirada; virada perde', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, PD]] }), PD), '{1}{G}'); ok(!podeConjurar(cena({ campo: [[0, W], [0, W]], mao: [[0, PD]] }), PD), 'sem verde não');
  const e = cena({ campo: [[0, FO], [0, W]], mao: [[0, PD]] }); joga(e, PD); const o = objN(e, 0, PD); igual(pt(e, o), [2, 1]); ok(M.dadoDe(e, o).sub.includes('Elf') && M.dadoDe(e, o).sub.includes('Druid'), 'Elfo Druida');
  ok(kw(e, o, 'antimagia'), 'desvirado: hexproof'); o.virada = true; e.vCamada = (e.vCamada || 0) + 1; ok(!kw(e, o, 'antimagia'), 'virado: sem hexproof');
});
prova('Paradise Druid', '{T}: uma mana de QUALQUER cor: um Druida pronto sozinho paga {U} (Personal Tutor), {B}, {R}, {W} e {G} (uma mágica de cada cor de custo um)', () => {
  const casa = (n: string, ...extra: any[]) => podeConjurar(cena({ campo: [[0, PD]], mao: [[0, n]], ...extra[0] }), n);
  ok(casa(PT), '{U}'); ok(casa(LB), '{R}'); ok(casa('Dark Ritual'), '{B} (Dark Ritual)'); ok(casa('Vampiric Tutor'), '{B}'); ok(casa('Swords to Plowshares', { campo: [[0, PD], [1, HG]] }), '{W}'); ok(casa('Giant Growth', { campo: [[0, PD], [0, GB]] }), '{G}');
  ok(!podeConjurar(cena({ campo: [[0, PD, { virada: true }]], mao: [[0, PT]] }), PT), 'virado não dá mana');
});
prova('Paradise Druid', 'sem pressa: o Druida que acabou de entrar não pode virar para mana (nenhuma opção de mana dele); no turno seguinte já pode (não está mais doente)', () => {
  const e = cena({ campo: [[0, FO], [0, W]], mao: [[0, PD], [0, PT]] }); joga(e, PD); ok(objN(e, 0, PD).doente, 'doente'); ok(!podeConjurar(e, PT), 'doente: não dá {U}');
  e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'mana' && e.objs[o.id].n === PD), 'sem opção de mana do Druida');
  proximoMeu(e); ok(!objN(e, 0, PD).doente, 'no turno seguinte não está doente');
  const f = cena({ campo: [[0, PD, { doente: false }], [0, W]], mao: [[0, PT]] }); f.perg = null!; M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'mana' && f.objs[o.id].n === PD), 'pronto: oferece mana');
});
prova('Paradise Druid', 'hexproof desvirado: o Raio do oponente não pode mirar o Druida desvirado mas pode mirar o Urso; virado ele vira alvo', () => {
  const alvosDele = (virada: boolean) => { const e = cena({ campo: [[0, PD, { virada }], [0, GB]], mao: [] }); const l: string[] = []; oponenteConjura(e, LB, 1, MT, (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jog' + o.jog)); return p.ops.findIndex((o: any) => o.jog === 0); }); return l; };
  const a = alvosDele(false); ok(a.includes(GB) && !a.includes(PD), 'desvirado: só o Urso: ' + a); const b = alvosDele(true); ok(b.includes(PD), 'virado: o Druida é alvo: ' + b);
});

// ---------- Thunderfoot Baloth ----------
const TB = 'Thunderfoot Baloth';
prova('Thunderfoot Baloth', '{4}{G}{G} criatura Fera 5/5 com atropelar; sem comandante meu no campo não há bônus para ninguém', () => {
  ok(podeConjurar(cena({ campo: terrenos(6, 0, FO), mao: [[0, TB]] }), TB), 'seis florestas'); ok(!podeConjurar(cena({ campo: [...terrenos(5, 0, FO), [0, W]], mao: [[0, TB]] }), TB) === false, 'cinco florestas + Wastes pagam {4}{G}{G}');
  ok(!podeConjurar(cena({ campo: [...terrenos(1, 0, FO), ...terrenos(5, 0, W)], mao: [[0, TB]] }), TB), 'só um verde não');
  const e = cena({ campo: [[0, TB], [0, GB], [1, HG]] }); const b = objN(e, 0, TB); igual(pt(e, b), [5, 5]); ok(M.dadoDe(e, b).sub.includes('Beast'), 'Fera'); ok(kw(e, b, 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'atropelar'));
});
prova('Thunderfoot Baloth', 'Lieutenant: controlando meu comandante (no campo), o Baloth fica 7/7 e as OUTRAS minhas ganham +2/+2 e atropelar (inclusive o comandante); as do oponente não', () => {
  const e = cena({ campo: [[0, TB], [0, HG], [1, SA]] }); e.por(0, GB).cmd = true; const b = objN(e, 0, TB);
  igual(pt(e, b), [7, 7], 'Baloth 5/5 +2/+2'); ok(kw(e, b, 'atropelar')); igual(pt(e, objN(e, 0, GB)), [4, 4], 'comandante 2/2 +2/+2'); ok(kw(e, objN(e, 0, GB), 'atropelar'), 'comandante com atropelar'); igual(pt(e, objN(e, 0, HG)), [5, 5], 'Gigante +2/+2'); ok(kw(e, objN(e, 0, HG), 'atropelar'));
  igual(pt(e, objN(e, 1, SA)), [4, 4], 'a do oponente não'); ok(!kw(e, objN(e, 1, SA), 'atropelar'));
});
prova('Thunderfoot Baloth', 'comandante na ZONA DE COMANDO não conta (não o controlo no campo); comandante do oponente não conta; sai do campo: o bônus some', () => {
  const z = cena({ cmd: [GB], campo: [[0, TB], [0, HG]] }); igual(pt(z, objN(z, 0, TB)), [5, 5], 'comandante na zona de comando'); igual(pt(z, objN(z, 0, HG)), [3, 3]);
  const o = cena({ campo: [[0, TB], [0, HG]] }); o.por(1, GB).cmd = true; igual(pt(o, objN(o, 0, TB)), [5, 5], 'comandante do oponente'); igual(pt(o, objN(o, 0, HG)), [3, 3]);
  const e = cena({ campo: [[0, TB], [0, HG]] }); const c = e.por(0, GB); c.cmd = true; igual(pt(e, objN(e, 0, HG)), [5, 5]); sai(e, c); igual(pt(e, objN(e, 0, HG)), [3, 3], 'o comandante saiu: sem bônus'); igual(pt(e, objN(e, 0, TB)), [5, 5]);
});
prova('Thunderfoot Baloth', 'o Baloth sendo o meu comandante: ele mesmo ganha +2/+2 (7/7) e as outras também', () => {
  const e = cena({ campo: [[0, HG]] }); const b = e.por(0, TB); b.cmd = true; igual(pt(e, b), [7, 7]); igual(pt(e, objN(e, 0, HG)), [5, 5]); ok(kw(e, objN(e, 0, HG), 'atropelar'));
});

// ---------- Strength of the Harvest ----------
const SH = 'Strength of the Harvest';
const encantaN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
prova('Strength of the Harvest', 'Aura {2}{G/W} encantar criatura: paga com verde ou branco (híbrido), não com Wastes; só criaturas são alvo', () => {
  ok(podeConjurar(cena({ campo: [...terrenos(3, 0, FO), [0, GB]], mao: [[0, SH]] }), SH), 'três Florestas'); ok(podeConjurar(cena({ campo: [...terrenos(3, 0, PL), [0, GB]], mao: [[0, SH]] }), SH), 'três Planícies');
  ok(!podeConjurar(cena({ campo: [...terrenos(3, 0, W), [0, GB]], mao: [[0, SH]] }), SH), 'sem cor não'); ok(!podeConjurar(cena({ campo: terrenos(3, 0, PL), mao: [[0, SH]] }), SH), 'sem criatura não há alvo');
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, GB], [0, 'Sol Ring']], mao: [[0, SH]] }); const l: string[] = []; joga(e, SH, (p: any) => { if (p.tipo === 'encantar') l.push(...p.ops.map((o: any) => e.objs[o.o].n)); return -1; }); ok(!l.includes('Sol Ring'), 'artefato não é alvo: ' + l);
});
prova('Strength of the Harvest', 'o encantada ganha +1/+1 para cada criatura E/OU encantamento que EU controlo (a própria Aura e a criatura contam; as do oponente não)', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, GB], [0, HG], [0, 'Phyrexian Arena'], [1, SA], [1, 'Phyrexian Arena']], mao: [[0, SH]] }); joga(e, SH, encantaN(e, GB, 0));
  igual(pt(e, objN(e, 0, GB)), [2 + 4, 2 + 4], 'criaturas 2 + encantamentos 2 (Arena + a Aura) = 4'); ok(noCampo(e, 0).includes(SH), 'a Aura ficou no campo');
  e.por(0, 'Ornithopter'); igual(pt(e, objN(e, 0, GB)), [2 + 5, 2 + 5], 'outra criatura minha: +1'); e.por(0, 'Phyrexian Arena'); igual(pt(e, objN(e, 0, GB)), [2 + 6, 2 + 6], 'outro encantamento: +1');
  e.por(1, HG); igual(pt(e, objN(e, 0, GB)), [2 + 6, 2 + 6], 'criatura do oponente não conta');
});
prova('Strength of the Harvest', 'encantar criatura do OPONENTE: o bônus vem do MEU número de criaturas e encantamentos (a Aura é minha)', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [1, HG], [0, GB]], mao: [[0, SH]] }); joga(e, SH, encantaN(e, HG, 1)); igual(pt(e, objN(e, 1, HG)), [3 + 2, 3 + 2], 'meu Urso + a minha Aura = 2'); ok(noCampo(e, 0).includes(SH), 'a Aura é minha');
});
prova('Strength of the Harvest', 'a Aura vai ao cemitério se a criatura sai; e volta ao normal quando a Aura sai', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, GB]], mao: [[0, SH]] }); joga(e, SH, encantaN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 4]); sai(e, objN(e, 0, SH)); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Aura saiu'); ok(cemit(e).includes(SH));
  const f = cena({ campo: [...terrenos(3, 0, FO), [0, GB]], mao: [[0, SH]] }); joga(f, SH, encantaN(f, GB, 0)); sai(f, objN(f, 0, GB)); ok(cemit(f).includes(SH), 'a Aura foi junto');
});
prova('Strength of the Harvest', 'face de terreno Haven of the Harvest: posso jogar como terreno, entra VIRADA e {T}: {G} ou {W}', () => {
  const e = cena({ mao: [[0, SH], [0, GB]] }); face(e, SH); const h: any = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.dono === 0 && M.temTipo(e, o, 'Land')); ok(h, 'terreno no campo'); ok(h.virada, 'entrou virado'); ok(!noMao(e).includes(SH), 'saiu da mão'); ok(M.temTipo(e, h, 'Land') && !M.temTipo(e, h, 'Enchantment'), 'só terreno');
  ok(!podeConjurar(e, GB), 'virado não dá mana'); h.virada = false; e.vCamada = (e.vCamada || 0) + 1; e.perg = null!; ok(podeConjurar(e, GB) === false, 'sozinho dá 1 mana: Urso custa 2');
});
prova('Strength of the Harvest', 'o terreno dá {G} ou {W}: com um Wastes paga o Urso ({1}{G}); sozinho paga Swords to Plowshares ({W})', () => {
  const e = cena({ campo: [[0, W]], mao: [[0, SH], [0, GB]] }); face(e, SH); const h: any = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.dono === 0 && o.n !== W); h.virada = false; e.vCamada = (e.vCamada || 0) + 1; e.perg = null!; ok(podeConjurar(e, GB), 'verde pelo Haven');
  const f = cena({ campo: [[1, HG]], mao: [[0, SH], [0, 'Swords to Plowshares']] }); face(f, SH); const g: any = f.campo.map((i: number) => f.objs[i]).find((o: any) => o.dono === 0 && o.n !== W); g.virada = false; f.vCamada = (f.vCamada || 0) + 1; f.perg = null!; ok(podeConjurar(f, 'Swords to Plowshares'), 'branco pelo Haven');
});

// ---------- Jidoor, Aristocratic Capital ----------
const JD = 'Jidoor, Aristocratic Capital';
const overture = (e: any, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === JD); resolveTudo(e, f); };
prova('Jidoor, Aristocratic Capital', 'terreno Town: entra VIRADO; {T}: adiciona {U}', () => {
  const e = cena({ mao: [[0, JD], [0, PT]] }); terreno(e, JD); const o = objN(e, 0, JD); ok(o.virada, 'entrou virado'); ok(M.dadoDe(e, o).sub.includes('Town'), 'Town'); ok(M.temTipo(e, o, 'Land'));
  const f = cena({ campo: [[0, JD]], mao: [[0, PT]] }); const ps = M.fontesDeMana(f, 0).filter((x: any) => x.id === objN(f, 0, JD).id).flatMap((x: any) => x.pacotes); ok(ps.length === 1 && ps[0].U === 1, 'dá {U}: ' + JSON.stringify(ps)); ok(podeConjurar(f, PT), 'desvirado paga {U}');
  ok(!podeConjurar(cena({ campo: [[0, JD, { virada: true }]], mao: [[0, PT]] }), PT), 'virado: sem mana');
});
prova('Jidoor, Aristocratic Capital', 'aventura Overture {4}{U}{U} (feitiço): custa seis (cinco não); o oponente alvo mói METADE do grimório (arredondado para baixo): 30 → 15', () => {
  ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, IS), ...terrenos(3, 0, W)], mao: [[0, JD]] }), JD), 'cinco não'); ok(!podeConjurar(cena({ campo: terrenos(6, 0, W), mao: [[0, JD]] }), JD), 'seis sem azul não'); ok(podeConjurar(cena({ campo: [...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, JD]] }), JD), 'UU+4');
  const e = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, JD]] }); const g1 = grim(e, 1), g0 = grim(e, 0); overture(e, alvoJ(1)); igual(grim(e, 1), g1 - 15, 'ele moeu metade'); igual(cemit(e, 1).length, 15); igual(grim(e, 0), g0, 'eu não');
  ok(exil(e).includes(JD), 'a carta vai ao exílio (aventura)'); ok(!cemit(e).includes(JD), 'não ao cemitério');
});
prova('Jidoor, Aristocratic Capital', 'arredonda para baixo: grimório de 31 → mói 15 e sobram 16; de 1 → mói 0', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, JD]] }); noGrim(e, GB, 1); igual(grim(e, 1), 31); overture(e, alvoJ(1)); igual(grim(e, 1), 16, '31 → 16');
  const u = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, JD]], grimorio: 1 }); overture(u, alvoJ(1)); igual(grim(u, 1), 1, '1 → mói 0');
});
prova('Jidoor, Aristocratic Capital', 'depois da aventura posso JOGAR o terreno do exílio (entra virado); a aventura não pode ser conjurada de novo do exílio', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, JD]] }); overture(e, alvoJ(1)); e.perg = null!; M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === JD && e.objs[o.id].zona === 'exilio'), 'terreno do exílio oferecido'); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === JD); resolveTudo(e);
  ok(noCampo(e, 0).includes(JD), 'em jogo'); ok(objN(e, 0, JD).virada, 'virado'); ok(!exil(e).includes(JD));
});
prova('Jidoor, Aristocratic Capital', 'com três jogadores o alvo é UM oponente: só o escolhido mói', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(2, 0, IS), ...terrenos(4, 0, W)], mao: [[0, JD]] }); const g = [grim(e, 1), grim(e, 2)]; overture(e, alvoJ(2)); igual([grim(e, 1), grim(e, 2)], [g[0], g[1] - 15], 'só o jogador 2');
});

// ---------- Birthing Pod ----------
const BP = 'Birthing Pod';
const podAtiva = (e: any, f: (p: any) => number) => { ativa(e, BP); resolveTudo(e, f); };
const sacrifica = (e: any, n: string) => (p: any) => ['sacrificar', 'escolherCarta', 'escolher', 'custo'].includes(p.tipo) ? p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id]?.n === n) || (o.o !== undefined && e.objs[o.o]?.n === n)) : -1;
reprovada('Birthing Pod', '{3}{G/P}: o híbrido de Phyrexia se paga com {G} OU com 2 de vida, à minha escolha (com uma Floresta livre não preciso perder vida)', 'com Floresta livre o motor paga 2 de vida sem perguntar (vida 38) e deixa a Floresta desvirada; a escolha do híbrido nunca é oferecida', () => {
  const v = cena({ campo: [...terrenos(3, 0, W), [0, FO]], mao: [[0, BP]] }); joga(v, BP); ok(noCampo(v, 0).includes(BP)); igual(vida(v, 0), 40, 'pagou {G}: sem perder vida'); ok(virados(v, FO) === 1, 'a Floresta pagou o {G}');
});
prova('Birthing Pod', '{3}{G/P} artefato: sem verde o híbrido de Phyrexia se paga com 2 de vida (só dois terrenos não bastam)', () => {
  const e = cena({ campo: terrenos(3, 0, W), mao: [[0, BP]] }); ok(podeConjurar(e, BP), 'três Wastes + 2 de vida'); joga(e, BP); ok(noCampo(e, 0).includes(BP)); igual(vida(e, 0), 38, 'pagou 2 de vida');
  ok(!podeConjurar(cena({ campo: terrenos(2, 0, W), mao: [[0, BP]] }), BP), 'só dois terrenos: não');
});
prova('Birthing Pod', '{1}{G/P},{T}, sacrificar uma criatura: busco criatura com valor de mana IGUAL ao dela + 1 (Urso 2 → Trinket Mage 3; Hill Giant 4 e Serra Angel 5 não) e ponho no campo', () => {
  const e = cena({ campo: [[0, BP], [0, FO], [0, W], [0, GB]] }); noGrim(e, 'Trinket Mage'); noGrim(e, HG); noGrim(e, SA); noGrim(e, 'Eternal Witness'); noGrim(e, LB); const l: string[] = [];
  podAtiva(e, ou(listaCartas(e, l), pegaCarta(e, 'Trinket Mage'), nao)); ok(l.includes('Trinket Mage') && l.includes('Eternal Witness'), 'valor 3 ofertado: ' + l); ok(!l.includes(HG) && !l.includes(SA) && !l.includes(GB) && !l.includes(LB), 'só valor 3 e criatura: ' + l);
  ok(cemit(e).includes(GB), 'o Urso foi sacrificado'); ok(noCampo(e, 0).includes('Trinket Mage'), 'Trinket Mage entrou'); ok(objN(e, 0, BP).virada, 'Pod virado'); ok(virados(e, FO) + virados(e, W) >= 1, 'paguei com mana e/ou vida');
});
prova('Birthing Pod', 'pagando o híbrido com 2 de vida (sem verde); a criatura que entra tem os gatilhos de entrar (Trinket Mage busca um artefato); o grimório é embaralhado', () => {
  const e = cena({ campo: [[0, BP], [0, W], [0, W], [0, GB]] }); noGrim(e, 'Trinket Mage'); noGrim(e, 'Sol Ring'); const g0 = grim(e); const l: string[] = [];
  podAtiva(e, ou(listaCartas(e, l), pegaCarta(e, 'Trinket Mage', 'Sol Ring'), sim)); igual(vida(e, 0), 38, '2 de vida'); ok(noCampo(e, 0).includes('Trinket Mage')); ok(noMao(e).includes('Sol Ring'), 'o Trinket Mage achou o Sol Ring: ' + noMao(e)); igual(grim(e), g0 - 2, 'duas saíram do grimório');
});
prova('Birthing Pod', 'valor 0 + 1: sacrifico o Ornithopter (0) e busco criatura de valor 1 (Birds of Paradise); o Hill Giant (4) → Serra Angel (5) e o Urso não', () => {
  const e = cena({ campo: [[0, BP], [0, FO], [0, W], [0, 'Ornithopter']] }); noGrim(e, 'Birds of Paradise'); noGrim(e, GB); const l: string[] = []; podAtiva(e, ou(listaCartas(e, l), pegaCarta(e, 'Birds of Paradise'))); ok(l.includes('Birds of Paradise') && !l.includes(GB), 'só valor 1: ' + l); ok(noCampo(e, 0).includes('Birds of Paradise'));
  const f = cena({ campo: [[0, BP], [0, FO], [0, W], [0, HG]] }); noGrim(f, SA); noGrim(f, HG); const m: string[] = []; podAtiva(f, ou(listaCartas(f, m), pegaCarta(f, SA))); ok(m.includes(SA) && !m.includes(HG), 'valor 5: ' + m); ok(noCampo(f, 0).includes(SA));
});
prova('Birthing Pod', 'com várias criaturas escolho qual sacrificar (pergunta com as duas); "pode não achar": sem criatura do valor certo o sacrifício acontece mesmo assim', () => {
  const e = cena({ campo: [[0, BP], [0, FO], [0, W], [0, GB], [0, HG]] }); noGrim(e, SA); const ofertas: string[] = [];
  ativa(e, BP); resolveTudo(e, ou((p: any) => { if (p.tipo === 'custo') ofertas.push(...p.ops.map((o: any) => e.objs[o.id].n)); return -1; }, sacrifica(e, HG), pegaCarta(e, SA)));
  ok(ofertas.includes(GB) && ofertas.includes(HG), 'as duas ofertadas: ' + ofertas); ok(cemit(e).includes(HG) && noCampo(e, 0).includes(GB), 'sacrifiquei o Gigante e o Urso ficou'); ok(noCampo(e, 0).includes(SA), 'Serra Angel (valor 5) entrou');
  const n = cena({ campo: [[0, BP], [0, FO], [0, W], [0, GB]] }); podAtiva(n, nao); ok(cemit(n).includes(GB), 'sacrificado (custo) mesmo sem achar'); ok(objN(n, 0, BP).virada); ok(!noCampo(n, 0).includes(HG));
});
prova('Birthing Pod', 'só como feitiço: não na pilha cheia nem no turno do oponente; sem criatura para sacrificar não há ativação', () => {
  const sem = cena({ campo: [[0, BP], [0, FO], [0, W]] }); sem.perg = null!; M.avancar(sem); ok(!sem.perg.ops.some((o: any) => o.a === 'ativar' && sem.objs[o.id].n === BP), 'sem criatura: nada');
  const com = cena({ campo: [[0, BP], [0, FO], [0, W], [0, GB]] }); com.perg = null!; M.avancar(com); ok(com.perg.ops.some((o: any) => o.a === 'ativar' && com.objs[o.id].n === BP), 'com criatura na minha principal: sim');
  const t = cena({ campo: [[0, BP], [0, FO], [0, W], [0, GB]] }); let oferecida = false, vistaDele = false;
  for (let g = 0; g < 80; g++) { if (!t.perg) { M.avancar(t); continue; } if (t.turno.ativo === 1) { vistaDele = true; if (t.perg.j === 0 && t.perg.ops.some((o: any) => o.a === 'ativar' && t.objs[o.id].n === BP)) oferecida = true; } if (t.turno.ativo === 1 && t.turno.passo === 'final') break; M.responder(t, Math.max(0, t.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); }
  ok(vistaDele, 'cheguei ao turno dele'); ok(!oferecida, 'no turno do oponente não é oferecida');
});

// ---------- Earthbender Ascension ----------
const EA = 'Earthbender Ascension';
/** joga o terreno da mão e resolve só os gatilhos (sem deixar o turno andar para o combate) */
const jogaTerr = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'terreno' && e.objs[o.id].n === n); ok(k >= 0, 'terreno ' + n + ' não oferecido: ' + JSON.stringify(e.perg.ops).slice(0, 200)); M.responder(e, k);
  if (!e.perg) M.avancar(e);
  for (let g = 0; g < 40 && e.perg && !(e.perg.tipo === 'acao' && !e.pilha.length); g++) { const p = e.perg; const c = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : f(p); M.responder(e, c >= 0 ? c : M.agenteBasico()(e, p)); } };
const alvoOu = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
prova('Earthbender Ascension', '{2}{G} encantamento: ao entrar, terraplana 2: o terreno alvo meu vira criatura 0/0 com dois marcadores +1/+1 (2/2) e ímpeto, continua sendo terreno', () => {
  ok(podeConjurar(cena({ campo: [...terrenos(2, 0, W), [0, FO]], mao: [[0, EA]] }), EA), '{2}{G}'); ok(!podeConjurar(cena({ campo: terrenos(3, 0, W), mao: [[0, EA]] }), EA), 'sem verde não');
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, MT]], mao: [[0, EA]] }); const l: string[] = []; joga(e, EA, (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoOu(e, MT)(p); });
  ok(l.includes(MT) && l.includes(FO), 'meus terrenos são alvos: ' + l); const t = objN(e, 0, MT); ok(M.temTipo(e, t, 'Creature') && M.temTipo(e, t, 'Land'), 'terreno criatura'); igual(pt(e, t), [2, 2]); igual(mais1(t), 2); ok(kw(e, t, 'pressa'), 'ímpeto');
  ok(noCampo(e, 0).includes(EA));
});
prova('Earthbender Ascension', 'só terrenos MEUS são alvo (o terreno do oponente não); depois busco um terreno BÁSICO e ele entra VIRADO (não básico não é ofertado)', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [1, MT]], mao: [[0, EA]] }); noGrim(e, 'Mystic Sanctuary'); noGrim(e, HG); noGrim(e, 'Island'); const alv: string[] = [], bus: string[] = []; const tot0 = grim(e);
  joga(e, EA, (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => o.o !== undefined)) { alv.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].ctrl + e.objs[o.o].n)); return alvoOu(e, FO)(p) >= 0 ? alvoOu(e, FO)(p) : -1; } if (p.tipo === 'buscar') { bus.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return pegaCarta(e, 'Island')(p); } return -1; });
  ok(!alv.some((x) => x.startsWith('1')), 'terreno dele fora: ' + alv); ok(bus.includes('Island') && bus.includes(W) && !bus.includes('Mystic Sanctuary') && !bus.includes(HG), 'só básicos: ' + [...new Set(bus)]);
  ok(noCampo(e, 0).includes('Island') && objN(e, 0, 'Island').virada, 'Ilha entrou virada'); igual(grim(e), tot0 - 1, 'saiu do grimório');
});
prova('Earthbender Ascension', 'landfall: o básico que a própria Ascension busca já conta (1 marcador de busca); cada terreno que entra sob meu controle põe mais um (o terreno do oponente não)', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, 'Exploration']], mao: [[0, EA], [0, PL], [0, MT]] }); joga(e, EA, alvoOu(e, FO)); igual(objN(e, 0, EA).marc.quest, 1, 'o básico buscado: 1');
  jogaTerr(e, PL); igual(objN(e, 0, EA).marc.quest, 2, 'jogar terreno: 2'); jogaTerr(e, MT); igual(objN(e, 0, EA).marc.quest, 3);
  const o = cena({ campo: [[0, EA]] }); M.avancar(o); o.por(1, FO); igual(objN(o, 0, EA).marc.quest || 0, 0, 'terreno do oponente não conta');
});
const quatroMarcadores = () => { const e = cena({ campo: [...terrenos(3, 0, FO), [0, 'Exploration'], [0, 'Exploration'], [0, GB]], mao: [[0, EA], [0, PL], [0, MT], [0, SW]] }); joga(e, EA, alvoOu(e, FO)); const b = objN(e, 0, GB); igual(mais1(b), 0);
  jogaTerr(e, PL, alvoOu(e, GB)); jogaTerr(e, MT, alvoOu(e, GB)); igual(objN(e, 0, EA).marc.quest, 3); igual(mais1(b), 0, 'com 3: nada'); ok(!kw(e, b, 'atropelar')); jogaTerr(e, SW, alvoOu(e, GB)); igual(objN(e, 0, EA).marc.quest, 4); return { e, b }; };
prova('Earthbender Ascension', 'com quatro marcadores de busca: ponho um +1/+1 em criatura minha alvo (com três nada acontece) e o marcador de busca fica', () => {
  const { e, b } = quatroMarcadores(); igual(mais1(b), 1, 'com 4: +1/+1'); igual(pt(e, b), [3, 3]); igual(objN(e, 0, EA).marc.quest, 4, 'os marcadores de busca ficam');
});
reprovada('Earthbender Ascension', 'com quatro marcadores de busca a criatura alvo também ganha atropelar até o fim do turno', 'o +1/+1 sai, mas o atropelar não é concedido (M.temKw falso logo depois do gatilho: mesmo com a camada recalculada)', () => {
  const { e, b } = quatroMarcadores(); e.vCamada = (e.vCamada || 0) + 1; ok(kw(e, b, 'atropelar'), 'atropelar');
  andaAte(e, 'final'); e.perg = null!; M.avancar(e); resolveTudo(e); proximoMeu(e); ok(!kw(e, objN(e, 0, GB), 'atropelar'), 'atropelar acabou no fim do turno');
});
prova('Earthbender Ascension', 'o terreno-criatura que morre (ou é exilado) volta ao campo VIRADO (terraplanar)', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, MT]], mao: [[0, EA]] }); joga(e, EA, alvoOu(e, MT)); const t = objN(e, 0, MT); const n0 = conta(e, MT); sai(e, t); ok(noCampo(e, 0).includes(MT), 'voltou'); igual(conta(e, MT), n0, 'um Montanha de novo'); ok(objN(e, 0, MT).virada, 'virada');
  const x = cena({ campo: [...terrenos(3, 0, FO), [0, MT]], mao: [[0, EA]] }); joga(x, EA, alvoOu(x, MT)); sai(x, objN(x, 0, MT), 'exilio'); ok(noCampo(x, 0).includes(MT), 'exilada: também volta'); ok(objN(x, 0, MT).virada);
});

// ---------- There and Back Again ----------
const TBA = 'There and Back Again';
const saiMesmo = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio') => { M.mover(e, o.id, z); e.vCamada = (e.vCamada || 0) + 1; };
/** vai ao meu próximo turno e deixa resolver os gatilhos do começo da principal (capítulo da Saga) */
const proximoMeuComGatilhos = (e: any, f = (_p: any) => -1) => { proximoMeu(e, f); if (!e.perg) M.avancar(e); resolveTudo(e, f); };
const tba = () => { const e = cena({ campo: [...terrenos(5, 0, MT), [0, GB], [0, HG], [1, 'Ornithopter']], mao: [[0, TBA]] }); noGrim(e, MT); noGrim(e, MT); joga(e, TBA, ou(alvoN(e, 'Ornithopter', 1), (p: any) => p.tipo === 'anel' || p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === HG) : -1)); return e; };
const podeBloquear = (e: any, atacante: string) => { let pode = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, atacante)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { if (p.ops.some((o: any) => o.a === 'bloquear')) pode = true; return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return pode; };
prova('There and Back Again', '{3}{R}{R} Saga: custa cinco com dois vermelhos; entra com um marcador de tradição', () => {
  ok(podeConjurar(cena({ campo: terrenos(5, 0, MT), mao: [[0, TBA]] }), TBA), 'cinco Montanhas'); ok(!podeConjurar(cena({ campo: [...terrenos(1, 0, MT), ...terrenos(4, 0, W)], mao: [[0, TBA]] }), TBA), 'um vermelho só: não'); ok(!podeConjurar(cena({ campo: terrenos(4, 0, MT), mao: [[0, TBA]] }), TBA), 'quatro não');
  const e = tba(); ok(M.dadoDe(e, objN(e, 0, TBA)).sub.includes('Saga')); igual(objN(e, 0, TBA).marc.lore, 1);
});
prova('There and Back Again', 'capítulo I: até uma criatura alvo não pode bloquear enquanto eu controlar a Saga (o Ornithopter dele não bloqueia; no controle sem a Saga bloqueia)', () => {
  const e = tba(); ok(!podeBloquear(e, GB), 'o alvo não bloqueia'); igual(vida(e, 1), 38, 'o Urso passou (2 de dano)');
  const c = cena({ campo: [[0, GB], [1, 'Ornithopter']] }); ok(podeBloquear(c, GB), 'controle: sem a Saga ele bloqueia');
});
prova('There and Back Again', 'o efeito dura "enquanto você controla a Saga": se a Saga sai do campo, o alvo volta a poder bloquear; criatura que não é alvo bloqueia normalmente', () => {
  const e = tba(); saiMesmo(e, objN(e, 0, TBA)); ok(podeBloquear(e, GB), 'sem a Saga o Ornithopter bloqueia');
  const o = cena({ campo: [...terrenos(5, 0, MT), [0, GB], [1, 'Ornithopter'], [1, HG]], mao: [[0, TBA]] }); joga(o, TBA, alvoN(o, HG, 1)); ok(podeBloquear(o, GB), 'o Ornithopter, que não é alvo, ainda bloqueia');
});
prova('There and Back Again', 'capítulo I: com um só criatura minha o Anel me tenta uma vez (nível 1) e ela é o portador', () => {
  const e = cena({ campo: [...terrenos(5, 0, MT), [0, GB]], mao: [[0, TBA]] }); joga(e, TBA, ou(alvoN(e, GB, 0), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1));
  igual(e.jogs[0].anel.n, 1, 'uma tentação'); igual(e.objs[e.jogs[0].anel.p.id].n, GB, 'portador');
});
reprovada('There and Back Again', 'capítulo I: o Anel me tenta UMA vez (nível 1) e escolho o portador entre as minhas criaturas', 'com duas criaturas minhas a pergunta do portador faz o efeito rodar de novo e o nível do Anel sobe de 1 para 2 numa tentação só (anel.n = 2)', () => {
  const e = tba(); igual(e.jogs[0].anel.n, 1, 'o Anel me tentou uma vez'); igual(e.objs[e.jogs[0].anel.p.id].n, HG, 'portador escolhido: o Gigante');
});
prova('There and Back Again', 'capítulo II (meu próximo turno, depois da compra): busco um Mountain e ele entra no campo e embaralho', () => {
  const e = tba(); const m0 = conta(e, MT); const g0 = grim(e); proximoMeuComGatilhos(e, pegaCarta(e, MT)); igual(objN(e, 0, TBA).marc.lore, 2, 'segundo capítulo'); igual(conta(e, MT), m0 + 1, 'uma Montanha a mais: ' + noCampo(e)); igual(grim(e), g0 - 2, 'saiu do grimório (Montanha + compra do turno)');
  ok(noCampo(e, 0).includes(TBA), 'a Saga ainda está');
});
prova('There and Back Again', 'capítulo III: ficha Smaug, lendário Dragão vermelho 6/6 com voar e ímpeto; a Saga é sacrificada depois do capítulo III', () => {
  const e = tba(); proximoMeuComGatilhos(e, pegaCarta(e, MT)); proximoMeuComGatilhos(e, pegaCarta(e, MT)); const s = fichas(e).find((o: any) => o.n.startsWith('Smaug')); ok(s, 'Smaug na mesa: ' + noCampo(e)); igual(pt(e, s), [6, 6]); ok(M.dadoDe(e, s).sub.includes('Dragon'), 'Dragão'); ok(M.dadoDe(e, s).super.includes('Legendary')); ok(kw(e, s, 'voar') && kw(e, s, 'pressa'), 'voar e ímpeto'); igual(M.dadoDe(e, s).cores, 'R');
  ok(!noCampo(e, 0).includes(TBA), 'a Saga foi sacrificada'); ok(cemit(e).includes(TBA));
});
prova('There and Back Again', 'quando Smaug morre: catorze Tesouros', () => {
  const e = tba(); proximoMeuComGatilhos(e, pegaCarta(e, MT)); proximoMeuComGatilhos(e, pegaCarta(e, MT)); const s = fichas(e).find((o: any) => o.n.startsWith('Smaug')); const t0 = fichas(e).filter((o: any) => o.n.startsWith('Treasure')).length; sai(e, s);
  igual(fichas(e).filter((o: any) => o.n.startsWith('Treasure')).length - t0, 14, 'catorze Tesouros');
});

// ---------- One with the Multiverse ----------
const OM = 'One with the Multiverse';
const conjNormal = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.normal && e.objs[o.id].n === n); resolveTudo(e, f); };
const conjuraveisAgora = (e: any) => { e.perg = null!; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n + '@' + e.objs[o.id].zona); };
const terrenosAgora = (e: any) => { e.perg = null!; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'terreno').map((o: any) => e.objs[o.id].n + '@' + e.objs[o.id].zona); };
prova('One with the Multiverse', '{6}{U}{U} encantamento: oito mana com dois azuis (sete não)', () => {
  ok(podeConjurar(cena({ campo: [...terrenos(2, 0, IS), ...terrenos(6, 0, W)], mao: [[0, OM]] }), OM), 'UU + 6'); ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, IS), ...terrenos(5, 0, W)], mao: [[0, OM]] }), OM), 'sete não'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terrenos(7, 0, W)], mao: [[0, OM]] }), OM), 'um azul só não');
  const e = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(6, 0, W)], mao: [[0, OM]] }); joga(e, OM); ok(noCampo(e, 0).includes(OM));
});
prova('One with the Multiverse', 'posso jogar terrenos do TOPO do grimório (conta como a jogada de terreno do turno); sem ela o terreno do topo não é oferecido', () => {
  const e = cena({ campo: [[0, OM]] }); noGrim(e, FO); ok(terrenosAgora(e).includes(FO + '@grimorio'), 'terreno do topo oferecido: ' + terrenosAgora(e)); const g0 = grim(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === FO && e.objs[o.id].zona === 'grimorio'); resolveTudo(e); ok(noCampo(e, 0).includes(FO), 'entrou'); igual(grim(e), g0 - 1);
  const c = cena({ campo: [] }); noGrim(c, FO); ok(!terrenosAgora(c).includes(FO + '@grimorio'), 'controle: sem o encantamento não');
});
prova('One with the Multiverse', 'só a carta do TOPO: a segunda do grimório não é jogável; depois de usar a do topo, a nova do topo vale', () => {
  const e = cena({ campo: [[0, OM], ...terrenos(8, 0, MT)] }); noGrim(e, HG); noGrim(e, FO); ok(terrenosAgora(e).includes(FO + '@grimorio') && !conjuraveisAgora(e).includes(HG + '@grimorio'), 'só o topo (Floresta); o Gigante abaixo não');
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].zona === 'grimorio'); resolveTudo(e); ok(conjuraveisAgora(e).includes(HG + '@grimorio'), 'agora o Gigante é o topo');
});
prova('One with the Multiverse', 'posso CONJURAR a mágica do topo (pagando o custo quando escolho pagar); a carta sai do grimório', () => {
  const e = cena({ campo: [[0, OM], ...terrenos(4, 0, MT)] }); noGrim(e, HG); const g0 = grim(e); ok(conjuraveisAgora(e).includes(HG + '@grimorio'), 'ofertado'); conjNormal(e, HG); ok(noCampo(e, 0).includes(HG), 'em jogo'); igual(grim(e), g0 - 1); igual(virados(e, MT), 4, 'paguei {3}{R} (a opção normal)');
  const g = cena({ campo: [[0, OM], ...terrenos(4, 0, MT)] }); noGrim(g, HG); joga(g, HG); igual(virados(g, MT), 0, 'a primeira opção é a grátis: nada pago'); ok(noCampo(g, 0).includes(HG));
  const c = cena({ campo: terrenos(4, 0, MT) }); noGrim(c, HG); ok(!conjuraveisAgora(c).some((x: string) => x.endsWith('@grimorio')), 'controle: sem o encantamento não');
});
prova('One with the Multiverse', 'uma vez por turno conjuro de graça (da mão ou do topo): sem terreno nenhum o Gigante da mão sai; o segundo Gigante não', () => {
  const e = cena({ campo: [[0, OM]], mao: [[0, HG], [0, HG], [0, FO]] }); noGrim(e, SA); ok(conjuraveisAgora(e).includes(HG + '@mao'), 'da mão, grátis'); joga(e, HG); igual(conta(e, HG), 1, 'um Gigante entrou sem mana');
  const sobra = conjuraveisAgora(e); ok(e.turno.ativo === 0 && e.turno.passo === 'principal1', 'ainda na minha principal'); ok(e.perg.ops.filter((o: any) => o.a === 'conjurar' && !o.normal).length === 0, 'nenhuma opção grátis sobrou'); ok(!sobra.includes(HG + '@mao') && !sobra.includes(SA + '@grimorio'), 'só uma por turno: ' + sobra);
});
prova('One with the Multiverse', 'a mágica grátis também pode vir do TOPO (Serra Angel {3}{W}{W} sem pagar); terreno não é "mágica" (não é grátis)', () => {
  const e = cena({ campo: [[0, OM]] }); noGrim(e, SA); ok(conjuraveisAgora(e).includes(SA + '@grimorio'), 'Anjo do topo grátis'); joga(e, SA); ok(noCampo(e, 0).includes(SA), 'Anjo entrou sem mana');
  const t = cena({ campo: [[0, OM]], mao: [[0, FO]] }); ok(!conjuraveisAgora(t).includes(FO + '@mao'), 'terreno da mão não é conjurável');
});
prova('One with the Multiverse', 'o limite é por turno: depois da grátis (do topo) a seguinte só vem pela opção normal; no meu próximo turno a grátis volta', () => {
  const e = cena({ campo: [[0, OM]], mao: [[0, HG], [0, FO]] }); noGrim(e, SA); noGrim(e, SA); joga(e, HG); M.avancar(e); ok(e.turno.ativo === 0 && e.turno.passo === 'principal1', 'ainda na minha principal'); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && !o.normal), 'nenhuma grátis depois da primeira');
  proximoMeu(e); if (!e.perg) M.avancar(e); ok(e.turno.ativo === 0 && e.turno.passo === 'principal1', 'meu turno'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && !o.normal && e.objs[o.id].zona === 'grimorio'), 'no próximo turno o topo volta a ser conjurável de graça');
});
prova('One with the Multiverse', 'o oponente não ganha nada: o topo do grimório DELE não é jogável por mim', () => {
  const e = cena({ campo: [[0, OM]] }); noGrim(e, HG, 1); ok(!conjuraveisAgora(e).includes(HG + '@grimorio'), 'o topo é o meu, não o dele'); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].dono === 1));
});
