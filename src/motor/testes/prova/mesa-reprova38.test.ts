// src/motor/testes/prova/mesa-reprova38.test.ts — EXARCH nuvem 23/12: ângulos que faltavam nas cartas consertadas (R38).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, naZona, noCampo, objN, terrenos, resolveTudo, ativa } from './ajuda';
const URSO = 'Grizzly Bears', ELFO = 'Llanowar Elves';
const m1 = (e: any, j: number, n: string) => (objN(e, j, n).marc as any)['+1/+1'] || 0;

const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
// escolhe o jogador 0 (eu) no 1º alvo, os alvos de criatura pelo nome, e na divisão dá 'v' ao primeiro
const alvosDiv = (e: any, nomes: string[], v: number) => { let n = 0; return (p: any) => p.tipo === 'alvo' ? (p.ops.some((o: any) => o.jog !== undefined) ? p.ops.findIndex((o: any) => o.jog === 0) : n < nomes.length ? p.ops.findIndex((o: any) => o.a === 'alvo' && e.objs[o.o]?.n === nomes[n++]) : p.ops.findIndex((o: any) => o.a === 'pronto')) : p.tipo === 'dividir' ? p.ops.findIndex((o: any) => o.v === v) : p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : sim(p); };
/** derrota a batalha (sem defesa depois do dano) e conjura a face de trás Awaken the Maelstrom de graça */
const awaken = (campoMeu: string[], nomes: string[], v: number) => {
  const e = cena({ campo: [[0, 'Invasion of Alara'], ...campoMeu.map(n => [0, n]), [1, 'Hill Giant']] }); const b = objN(e, 0, 'Invasion of Alara'); b.marc.defense = 0;
  for (let k = 0; k < 4; k++) e.por(0, 'Island', { zona: 'grimorio' });
  M.evento(e, { ev: 'dano', fonte: objN(e, 0, campoMeu[0]).id, fctrl: 0, combate: true, q: 7, o: b.id }); e.perg = null; M.avancar(e);
  resolveTudo(e, alvosDiv(e, nomes, v)); return e;
};
prova('Invasion of Alara', 'Awaken the Maelstrom (batalha derrotada): três +1/+1 divididos 2 e 1 entre duas criaturas minhas; compro 2 e destrói a do oponente', () => {
  const e = awaken([URSO, ELFO], [URSO, ELFO], 2);
  igual([m1(e, 0, URSO), m1(e, 0, ELFO)], [2, 1], '2 e 1');
  igual(naZona(e, 0, 'mao').length, 2, 'comprei 2'); ok(!noCampo(e, 1).includes('Hill Giant'), 'permanente do oponente destruída');
});
prova('Invasion of Alara', 'Awaken the Maelstrom: uma só criatura recebe os três (não um em cada, não só um)', () => {
  const e = awaken([URSO, ELFO], [URSO], 3); igual([m1(e, 0, URSO), m1(e, 0, ELFO)], [3, 0]);
});

// ---------- ajudas de turno ----------
/** anda (passando prioridade, agente básico nas perguntas) até o passo do jogador, em turno depois de `apos` */
const chega = (e: any, j: number, passo: string, apos = e.turno.n) => { const para = (x: any) => x.turno.n > apos && x.turno.ativo === j && x.turno.passo === passo;
  for (let g = 0; g < 600 && !para(e) && !e.fim; g++) { if (!e.perg) { M.avancar(e, para); continue; } const p = e.perg;
    M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p), para); } ok(para(e), 'não chegou em ' + passo); };
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };
const doJogador = (e: any, j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;

// ---------- Invasion of Kamigawa: só a própria Rooftop Saboteurs compra ----------
prova('Invasion of Kamigawa', 'outra criatura minha ferindo o jogador não faz comprar (o gatilho é desta)', () => {
  const e = cena({ campo: [[0, 'Invasion of Kamigawa'], [0, URSO]] }); for (let k = 0; k < 3; k++) e.por(0, 'Island', { zona: 'grimorio' });
  (objN(e, 0, 'Invasion of Kamigawa') as any).face = 0;
  M.evento(e, { ev: 'dano', fonte: objN(e, 0, URSO).id, fctrl: 0, combate: true, q: 2, jog: 1 }); e.perg = null; M.avancar(e); resolveTudo(e, sim);
  igual(naZona(e, 0, 'mao').length, 0);
});
prova('Invasion of Kamigawa', 'dano que não é de combate (a jogador) não compra', () => {
  const e = cena({ campo: [[0, 'Invasion of Kamigawa']] }); for (let k = 0; k < 3; k++) e.por(0, 'Island', { zona: 'grimorio' });
  const s = objN(e, 0, 'Invasion of Kamigawa'); (s as any).face = 0;
  M.evento(e, { ev: 'dano', fonte: s.id, fctrl: 0, combate: false, q: 2, jog: 1 }); e.perg = null; M.avancar(e); resolveTudo(e, sim);
  igual(naZona(e, 0, 'mao').length, 0);
});

// ---------- Ajani, Sleeper Agent −3: três alvos e um só ----------
prova('Ajani, Sleeper Agent', '−3 com TRÊS criaturas: um marcador em cada (1+1+1), todas com vigilância; a do oponente fica de fora', () => {
  const e = cena({ campo: [[0, 'Ajani, Sleeper Agent'], [0, URSO], [0, ELFO], [0, 'Hill Giant'], [1, 'Serra Angel']] }); leal(e, 'Ajani, Sleeper Agent', 4);
  ativa(e, 'Ajani, Sleeper Agent', 1);
  let n = 0; const nomes = [URSO, ELFO, 'Hill Giant']; const vez = (p: any) => { const nome = nomes[n++]; return p.ops.findIndex((o: any) => e.objs[o.o]?.n === nome); };
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? (n < 3 ? vez(p) : p.ops.findIndex((o: any) => o.a === 'pronto')) : p.tipo === 'dividir' ? p.ops.findIndex((o: any) => o.v === 1) : -1);
  igual([m1(e, 0, URSO), m1(e, 0, ELFO), m1(e, 0, 'Hill Giant'), m1(e, 1, 'Serra Angel')], [1, 1, 1, 0]);
  igual([URSO, ELFO, 'Hill Giant'].map(c => M.temKw(e, objN(e, 0, c), 'vigilancia')), [true, true, true]);
});
prova('Ajani, Sleeper Agent', '−3 com uma criatura só: ela recebe os três marcadores', () => {
  const e = cena({ campo: [[0, 'Ajani, Sleeper Agent'], [0, URSO], [0, ELFO]] }); leal(e, 'Ajani, Sleeper Agent', 4);
  ativa(e, 'Ajani, Sleeper Agent', 1); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && e.objs[o.o]?.n === ELFO) : -1);
  igual([m1(e, 0, URSO), m1(e, 0, ELFO)], [0, 3]);
});

// ---------- Prahv: a prevenção vale só neste turno ----------
prova('Prahv, Spires of Order', 'a prevenção acaba no fim do turno: no turno seguinte a mesma fonte causa dano normal', () => {
  const e = cena({ campo: [['Prahv, Spires of Order'].map(n => [0, n])[0], ...terrenos(3, 0, 'Plains'), ...terrenos(3, 0, 'Island'), [1, 'Prodigal Pyromancer']] });
  const pp = objN(e, 1, 'Prodigal Pyromancer'); ativa(e, 'Prahv, Spires of Order', 0);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => e.objs[o.o]?.n === 'Prodigal Pyromancer') : -1);
  igual(M.substDano(e, 2, { fonte: pp, jog: 0 }), 0, 'neste turno: prevenido');
  chega(e, 1, 'principal1'); igual(M.substDano(e, 2, { fonte: pp, jog: 0 }), 2, 'no turno seguinte: passa');
});

// ---------- Sorin −8: o prazo é o fim do turno ----------
prova('Sorin, Vampire Lord', '−8: a habilidade dos Vampiros some depois do fim do turno', () => {
  const e = cena({ campo: [['Sorin, Vampire Lord'].map(n => [0, n])[0], [0, 'Vampire Nighthawk']] }); leal(e, 'Sorin, Vampire Lord', 8); ativa(e, 'Sorin, Vampire Lord', 2); resolveTudo(e);
  ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Vampire Nighthawk'), 'neste turno tem');
  chega(e, 0, 'principal1', e.turno.n + 1);
  ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Vampire Nighthawk'), 'dois turnos depois: sem a habilidade');
});

// ---------- Thomil: o gatilho real da manutenção ----------
const lordReal = (extra: any[]) => {
  const e = cena({ campo: [[0, 'Thomil, the Destroyer'], ...extra] }); e.perg = null; const t = objN(e, 0, 'Thomil, the Destroyer'); t.marc.loyalty = 5; M.avancar(e);
  const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && o.id === t.id && o.k === 2); M.responder(e, k); resolveTudo(e); return e;
};
prova('Thomil, the Destroyer', 'na MINHA manutenção de verdade: sozinho, o Lord causa 7 a mim e fica; com outra criatura, ela é sacrificada e a vida não muda', () => {
  const a = lordReal([]); const v0 = a.jogs[0].vida; chega(a, 0, 'principal1'); igual(a.jogs[0].vida, v0 - 7, 'sem outra criatura'); ok(noCampo(a, 0).includes('Lord of the Pit'));
  const b = lordReal([[0, URSO]]); const v1 = b.jogs[0].vida; chega(b, 0, 'principal1');
  igual([b.jogs[0].vida, noCampo(b, 0).includes(URSO), noCampo(b, 0).includes('Lord of the Pit')], [v1, false, true]);
});
prova('Thomil, the Destroyer', 'na manutenção do OPONENTE o Lord não faz nada (a vida só cai na minha)', () => {
  const a = lordReal([]); const v0 = a.jogs[0].vida; ok(a.turno.ativo === 1 && a.turno.n === 3, 'começou o turno dele'); chega(a, 1, 'principal1', 2);
  igual([a.turno.n, a.jogs[0].vida], [3, v0], 'passou a manutenção do oponente sem dano');
});

// ---------- Naked Singularity: manutenção de verdade ----------
prova('Naked Singularity', 'na manutenção sem mana ({3}) é sacrificada; só na MINHA manutenção', () => {
  const e = cena({ campo: [[0, 'Naked Singularity']] }); e.perg = null; chega(e, 1, 'principal1'); ok(noCampo(e, 0).includes('Naked Singularity'), 'manutenção do oponente: nada');
  chega(e, 0, 'principal1'); ok(!noCampo(e, 0).includes('Naked Singularity'), 'sem pagar: sacrificada');
});

// ---------- Teferi −8 com 3 jogadores ----------
prova('Teferi, Timeless Voyager', '−8 com 3 jogadores: só as criaturas do oponente ESCOLHIDO saem de fase; as do outro ficam', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Teferi, Timeless Voyager'], [1, URSO], [2, ELFO]] }); leal(e, 'Teferi, Timeless Voyager', 8);
  ativa(e, 'Teferi, Timeless Voyager', 2); resolveTudo(e, doJogador(e, 1));
  igual([noCampo(e, 1).includes(URSO), noCampo(e, 2).includes(ELFO)], [false, true]);
});
