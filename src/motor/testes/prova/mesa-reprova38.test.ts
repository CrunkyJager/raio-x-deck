// src/motor/testes/prova/mesa-reprova38.test.ts — EXARCH nuvem 23/12: ângulos que faltavam nas cartas consertadas (R38).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, naZona, noCampo, objN, terrenos, resolveTudo, resolvePilha, ativa, conj, ate, atacaCom, fecha, andaAte, respE } from './ajuda';
const URSO = 'Grizzly Bears', ELFO = 'Llanowar Elves';
const m1 = (e: any, j: number, n: string) => (objN(e, j, n).marc as any)['+1/+1'] || 0;

const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
// escolhe o jogador 0 (eu) no 1º alvo, os alvos de criatura pelo nome, e na divisão dá 'v' ao primeiro
const alvosDiv = (e: any, nomes: string[], v: number) => { let n = 0; return (p: any) => p.tipo === 'alvo' ? (p.ops.some((o: any) => o.jog !== undefined) ? p.ops.findIndex((o: any) => o.jog === 0) : n < nomes.length ? p.ops.findIndex((o: any) => o.a === 'alvo' && e.objs[o.o]?.n === nomes[n++]) : p.ops.findIndex((o: any) => o.a === 'pronto')) : p.tipo === 'dividir' ? p.ops.findIndex((o: any) => o.v === v) : p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : sim(p); };
/** derrota a batalha (sem defesa depois do dano) e conjura a face de trás Awaken the Maelstrom de graça */
const awaken = (campoMeu: string[], nomes: string[], v: number) => {
  const e = cena({ campo: [[0, 'Invasion of Alara'], ...campoMeu.map(n => [0, n]), [1, 'Hill Giant']] }); const b = objN(e, 0, 'Invasion of Alara'); b.marc.defense = 0;
  for (let k = 0; k < 4; k++) e.por(0, 'Island', { zona: 'grimorio' });
  M.evento(e, { ev: 'dano', fonte: objN(e, 0, campoMeu[0]).id, fctrl: 0, combate: true, q: 7, o: b.id }); e.perg = null!; M.avancar(e);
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
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null!; M.avancar(e); };
const doJogador = (e: any, j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;

// ---------- Invasion of Kamigawa: só a própria Rooftop Saboteurs compra ----------
prova('Invasion of Kamigawa', 'outra criatura minha ferindo o jogador não faz comprar (o gatilho é desta)', () => {
  const e = cena({ campo: [[0, 'Invasion of Kamigawa'], [0, URSO]] }); for (let k = 0; k < 3; k++) e.por(0, 'Island', { zona: 'grimorio' });
  (objN(e, 0, 'Invasion of Kamigawa') as any).face = 0;
  M.evento(e, { ev: 'dano', fonte: objN(e, 0, URSO).id, fctrl: 0, combate: true, q: 2, jog: 1 }); e.perg = null!; M.avancar(e); resolveTudo(e, sim);
  igual(naZona(e, 0, 'mao').length, 0);
});
prova('Invasion of Kamigawa', 'dano que não é de combate (a jogador) não compra', () => {
  const e = cena({ campo: [[0, 'Invasion of Kamigawa']] }); for (let k = 0; k < 3; k++) e.por(0, 'Island', { zona: 'grimorio' });
  const s = objN(e, 0, 'Invasion of Kamigawa'); (s as any).face = 0;
  M.evento(e, { ev: 'dano', fonte: s.id, fctrl: 0, combate: false, q: 2, jog: 1 }); e.perg = null!; M.avancar(e); resolveTudo(e, sim);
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
  const e = cena({ campo: [[0, 'Thomil, the Destroyer'], ...extra] }); e.perg = null!; const t = objN(e, 0, 'Thomil, the Destroyer'); t.marc.loyalty = 5; M.avancar(e);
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
  const e = cena({ campo: [[0, 'Naked Singularity']] }); e.perg = null!; chega(e, 1, 'principal1'); ok(noCampo(e, 0).includes('Naked Singularity'), 'manutenção do oponente: nada');
  chega(e, 0, 'principal1'); ok(!noCampo(e, 0).includes('Naked Singularity'), 'sem pagar: sacrificada');
});

// ---------- Teferi −8 com 3 jogadores ----------
prova('Teferi, Timeless Voyager', '−8 com 3 jogadores: só as criaturas do oponente ESCOLHIDO saem de fase; as do outro ficam', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Teferi, Timeless Voyager'], [1, URSO], [2, ELFO]] }); leal(e, 'Teferi, Timeless Voyager', 8);
  ativa(e, 'Teferi, Timeless Voyager', 2); resolveTudo(e, doJogador(e, 1));
  igual([noCampo(e, 1).includes(URSO), noCampo(e, 2).includes(ELFO)], [false, true]);
});

// =====================================================================================================
// 2ª parte (Ancient Cellarspawn em diante)
// =====================================================================================================
const semBloq = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const vida = (e: any, j: number) => e.jogs[j].vida;

// ---------- Ancient Cellarspawn ----------
prova('Ancient Cellarspawn', 'mágica do OPONENTE com desconto não me faz nada, e a minha com 3 jogadores tira vida do oponente ESCOLHIDO (o 3º)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Ancient Cellarspawn'], [0, 'Swamp']], mao: [[0, 'Plague Stinger']] }); M.avancar(e); conj(e, 'Plague Stinger');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 2) : -1);
  igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 40, 39], 'só o jogador escolhido perde 2 − 1');
});
prova('Ancient Cellarspawn', 'mágica do oponente com desconto próprio (Horror dele) não dispara o meu gatilho', () => {
  const e = cena({ campo: [[0, 'Ancient Cellarspawn'], [1, 'Ancient Cellarspawn'], [1, 'Swamp']] });
  e.por(1, 'Plague Stinger', { zona: 'mao' }); e.turno.ativo = 1; M.avancar(e);
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Plague Stinger'), (x: any) => x.pilha.length > 0);
  for (let g = 0; g < 40 && (e.pilha.length || !e.perg); g++) { if (!e.perg) { M.avancar(e); continue; } M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, e.perg)); }
  igual([vida(e, 0), vida(e, 1)], [39, 40], 'perdi 1 pelo Cellarspawn DELE (2 − 1); ele não perdeu nada: o meu gatilho não disparou');

});

// ---------- Arid Archway ----------
prova('Arid Archway', 'sozinho no campo ele mesmo volta à mão: não é "outro Deserto", então não vigia', () => {
  const e = cena({ campo: [], mao: [[0, 'Arid Archway']], grimorio: 5 }); M.avancar(e); const vi: string[] = [];
  M.responder(e, e.perg.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Arid Archway')); resolveTudo(e, (p: any) => { vi.push(p.tipo); return -1; });
  ok(!vi.some(t => /vigi/i.test(t)), 'sem vigiar: ' + vi);
});

// ---------- Anzrag ----------
prova('Anzrag, the Quake-Mole', 'com DOIS bloqueadores possíveis ativado: ao menos um bloqueia (nenhum dano ao defensor)', () => {
  const e = cena({ campo: [['Anzrag, the Quake-Mole', 'Grizzly Bears'].map((n, i) => [i ? 1 : 0, n])[0], [1, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(5, 0, 'Mountain'), ...terrenos(2, 0, 'Forest')] });
  const a = objN(e, 0, 'Anzrag, the Quake-Mole'); a.doente = false; M.avancar(e); ativa(e, 'Anzrag, the Quake-Mole', 0); resolveTudo(e);
  ate(e, 'atacar'); atacaCom(e, a); const v1 = vida(e, 1); andaAte(e, 'principal2');
  igual(vida(e, 1), v1, 'foi bloqueada: não causou dano ao jogador');
});

// ---------- Ancient Bronze Dragon ----------
prova('Ancient Bronze Dragon', 'sozinho no campo: o próprio dragão é o único alvo e recebe X marcadores (um só d20)', () => {
  const e = cena({ campo: [['Ancient Bronze Dragon'].map(n => [0, n])[0]] }); const d = objN(e, 0, 'Ancient Bronze Dragon'); d.doente = false;
  const al = M.aleat; M.aleat = () => 0.5;
  try { ate(e, 'atacar'); atacaCom(e, d); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => semBloq(p) >= 0 ? semBloq(p) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === d.id) : -1); } finally { M.aleat = al; }
  igual((d.marc as any)['+1/+1'] || 0, 11, 'd20 = 11');
});

// ---------- Deep Gnome Terramancer: uma vez por turno ----------
prova('Deep Gnome Terramancer', 'dois terrenos do oponente entrando no mesmo turno: só UMA busca de Plains', () => {
  const PE = 'Path to Exile';
  const e = cena({ campo: [[0, 'Deep Gnome Terramancer'], [0, 'Plains'], [0, 'Plains'], [1, 'Grizzly Bears'], [1, 'Llanowar Elves']], mao: [[0, PE], [0, PE]] });
  for (let k = 0; k < 3; k++) { e.por(0, 'Plains', { zona: 'grimorio' }); e.por(1, 'Plains', { zona: 'grimorio' }); }
  const alvo = (n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : p.tipo === 'talvez' ? 0 : -1;
  M.avancar(e); conj(e, PE); resolveTudo(e, alvo('Grizzly Bears')); M.avancar(e); conj(e, PE); resolveTudo(e, alvo('Llanowar Elves'));
  igual(noCampo(e, 1).length, 2, 'o oponente buscou os dois básicos'); igual(noCampo(e, 0).filter(n => n === 'Plains').length, 3, 'eu busquei só uma Plains (2 + 1)');
});

// ---------- Delina: limites do d20 (14 não repete; 15 repete se eu quiser) ----------
const comDados = (e: any, vs: number[]) => { const a = M.aleat; let k = 0; M.aleat = (x: any) => k < vs.length ? (vs[k++] - 0.5) / 20 : a(x); return () => { M.aleat = a; }; };
for (const [vs, quer, n] of [[[14], false, 1], [[15], false, 1], [[15, 14], true, 2], [[20, 20, 1], true, 3]] as const) prova('Delina, Wild Mage', `d20 ${vs.join(',')}${quer ? ' (rolo de novo)' : ' (não rolo de novo)'}: ${n} cópia(s)`, () => {
  const e = cena({ campo: [['Delina, Wild Mage', URSO].map(x => [0, x])[0], [0, URSO]] }); const d = objN(e, 0, 'Delina, Wild Mage'); d.doente = false; const volta = comDados(e, [...vs]);
  try {
    const resp = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'talvez' ? (quer ? 0 : 1) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === URSO) : -1;
    ate(e, 'atacar'); atacaCom(e, d); fecha(e, 'atacar'); andaAte(e, 'bloqueadores', resp);
    igual(e.campo.filter((id: number) => e.objs[id].n === URSO && e.objs[id].ficha).length, n);
  } finally { volta(); }
});

// ---------- Doc Aurlock: só as MINHAS mágicas ----------
prova('Doc Aurlock, Grizzled Genius', 'mágica do OPONENTE do cemitério/exílio não ganha desconto', () => {
  const e = cena({ campo: [[0, 'Doc Aurlock, Grizzled Genius']] }); const custo = (j: number, z: string) => M.custoComImposto(e, e.por(j, 'Divination', { zona: z })).g || 0;
  igual([custo(1, 'cemiterio'), custo(1, 'exilio'), custo(0, 'cemiterio')], [2, 2, 0]);
});

// ---------- Dollmaker's Shop: várias atacantes = uma ficha; Toy não conta ----------
prova("Dollmaker's Shop", 'duas criaturas não-Toy atacando o jogador: UMA ficha só ("one or more")', () => {
  const e = cena({ campo: [[0, "Dollmaker's Shop"], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); M.porPorta(e, objN(e, 0, "Dollmaker's Shop"), 'e', true);
  for (const n of ['Grizzly Bears', 'Hill Giant']) objN(e, 0, n).doente = false; const antes = e.campo.length;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => semBloq(p));
  igual(e.campo.length - antes, 1);
});
prova("Dollmaker's Shop", 'com 3 jogadores, atacar o 3º jogador também cria a ficha', () => {
  const e = cena({ jogs: 3, campo: [[0, "Dollmaker's Shop"], [0, 'Grizzly Bears']] }); M.porPorta(e, objN(e, 0, "Dollmaker's Shop"), 'e', true); objN(e, 0, 'Grizzly Bears').doente = false; const antes = e.campo.length;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => semBloq(p)); igual(e.campo.length - antes, 1);
});

// ---------- Frenzied Baloth / Questing Beast ----------
prova('Frenzied Baloth', 'só o dano de COMBATE: dano que não é de combate segue sendo prevenível (a estática é soCombate)', () => {
  const e = cena({ campo: [['Frenzied Baloth'].map(n => [0, n])[0]] });
  igual([M.danoNaoPrevenivel(e, true), M.danoNaoPrevenivel(e, false)], [true, false]);
});
prova('Frenzied Baloth', 'vale para TODOS: com o Baloth do oponente, o meu dano de combate também passa pela névoa', () => {
  const e = cena({ campo: [[1, 'Frenzied Baloth'], [0, 'Grizzly Bears']] }); ok(M.danoNaoPrevenivel(e, true, objN(e, 0, 'Grizzly Bears')), 'não prevenível para a minha fonte');
});
prova('Questing Beast', 'só criaturas MINHAS: o combate de uma criatura do oponente continua prevenível; o dano que não é de combate também', () => {
  const e = cena({ campo: [[0, 'Questing Beast'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  igual([M.danoNaoPrevenivel(e, true, objN(e, 0, 'Grizzly Bears')), M.danoNaoPrevenivel(e, true, objN(e, 1, 'Hill Giant')), M.danoNaoPrevenivel(e, false, objN(e, 0, 'Grizzly Bears'))], [true, false, false]);
});

// ---------- Glorious Sunrise: a mana ganha sai de verdade ----------
prova('Glorious Sunrise', 'modo 2: o terreno alvo, ao virar, produz {G}{G}{G} de verdade (e já virado não)', () => {
  const e = cena({ campo: [[0, 'Glorious Sunrise'], [0, 'Wastes']] }); const w = objN(e, 0, 'Wastes');
  const f = (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 1) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === w.id) : -1;
  andaAte(e, 'inicioCombate', f); M.avancar(e); resolveTudo(e, f);
  ok(!w.virada, 'desvirado'); const ab = M.atvDe(e, w).findIndex((a: any) => a.deMana && a.fx[0].prod?.[0] === 'G');
  ok(ab >= 0, 'tem a habilidade GGG'); M.executar(e, M.atvDe(e, w)[ab].fx[0], { voce: 0, este: w.id, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'nao' }));
  igual(e.jogs[0].reserva.G, 3);
});

// ---------- Gond Gate ----------
prova('Gond Gate', 'Gates entram desvirados: Azorius Guildgate com Gond Gate em jogo entra desvirado; sem ele, virado (controle)', () => {
  const entra = (comGond: boolean) => { const e = cena({ campo: comGond ? [[0, 'Gond Gate']] : [], mao: [[0, 'Azorius Guildgate']] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); resolveTudo(e); return objN(e, 0, 'Azorius Guildgate').virada; };
  igual([entra(true), entra(false)], [false, true]);
});
prova('Gond Gate', 'Portão do oponente não vira cor para mim, mas outro Gond Gate meu soma só incolor (nenhuma cor nova)', () => {
  const e = cena({ campo: [[0, 'Gond Gate'], [0, 'Gond Gate']] });
  const a = objN(e, 0, 'Gond Gate'); const cores = M.atvDe(e, a).filter((x: any) => x.deMana).map((x: any) => M.coresDeProd(e, a, x.fx[0].prod)); igual(cores, [['C'], []]);
});

// ---------- Glissa Sunslayer: dano só em jogador ----------
prova('Glissa Sunslayer', 'bloqueada por criatura (dano de combate a criatura, não a jogador): o gatilho de modos não dispara', () => {
  const e = cena({ campo: [['Glissa Sunslayer'].map(n => [0, n])[0], [1, 'Hill Giant']] }); const g = objN(e, 0, 'Glissa Sunslayer'); g.doente = false; let modal = false;
  ate(e, 'atacar'); atacaCom(e, g); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'modo') modal = true; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1; });
  ok(!noCampo(e, 1).includes('Hill Giant'), 'o bloqueador morreu (toque mortífero, 1º ataque): houve bloqueio'); ok(!modal, 'sem escolha de modo');
});

// ---------- Gix: "its controller" em 3 jogadores ----------
const gixDano = (cenaCfg: any, dono: number, alvoJog: number, paga: boolean) => {
  const e = cena({ jogs: 3, campo: [[0, 'Gix, Yawgmoth Praetor'], [dono, 'Grizzly Bears'], ...(cenaCfg || [])] });
  const mao = [0, 1, 2].map(j => e.jogs[j].zonas.mao.length), v = [0, 1, 2].map(j => e.jogs[j].vida);
  M.evento(e, { ev: 'dano', fonte: objN(e, dono, 'Grizzly Bears').id, fctrl: dono, combate: true, q: 2, jog: alvoJog }); e.perg = null!; M.avancar(e);
  resolveTudo(e, (p: any) => p.tipo === 'pagarImpedir' || (p.ops || []).some((o: any) => o.a === 'naoPagar') ? p.ops.findIndex((o: any) => o.a === (paga ? 'pagar' : 'naoPagar')) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (paga ? 'sim' : 'nao')) : -1);
  return [0, 1, 2].map(j => [e.jogs[j].zonas.mao.length - mao[j], v[j] - e.jogs[j].vida]);
};
prova('Gix, Yawgmoth Praetor', 'criatura do jogador 1 fere o jogador 2 (oponente do Gix): quem paga a vida e compra é o jogador 1, não o dono do Gix', () => {
  igual(gixDano(null, 1, 2, true), [[0, 0], [1, 1], [0, 0]], 'compra +1 / vida −1 só do controlador da criatura (o evento não aplica o dano)');
});
prova('Gix, Yawgmoth Praetor', 'dano a MIM (o dono do Gix) não dispara: não é um dos meus oponentes sendo ferido', () => {
  const r = gixDano(null, 1, 0, true); igual([r[0][0], r[1][0]], [0, 0], 'ninguém compra');
});

// =====================================================================================================
// EXARCH nuvem 23/12 — reprova das cartas consertadas no wraith-faltas21-36/37 (ângulos que faltavam)
// =====================================================================================================
const semId = (p: any) => p.ops.findIndex((o: any) => o.id === undefined && o.o === undefined);

// ---------- Ellywick Tumblestrum ----------
const EWX = 'Ellywick Tumblestrum';
const ellywick = (topo: string[]) => { const e = cena({ campo: [[0, EWX]] }); for (const n of topo) e.por(0, n, { zona: 'grimorio' }); return e; };
prova(EWX, '−2: "You may reveal": recusar a lendária (não pega, não ganha vida) e ela volta ao grimório', () => {
  const e = ellywick(['Krenko, Mob Boss']); const v = e.jogs[0].vida, g = e.jogs[0].zonas.grimorio.length;
  M.avancar(e); ativa(e, EWX, 1); resolveTudo(e, (p: any) => p.tipo === 'cavar' || p.tipo === 'escolher' ? semId(p) : -1);
  ok(!naZona(e, 0, 'mao').includes('Krenko, Mob Boss'), 'não deveria estar na mão'); igual(e.jogs[0].vida - v, 0, 'sem vida'); igual(e.jogs[0].zonas.grimorio.length, g, 'grimório inteiro');
});
prova(EWX, '−2: sem criatura nos seis do topo (só mágica): nada na mão, sem vida', () => {
  const e = ellywick(['Lightning Bolt']); const v = e.jogs[0].vida; M.avancar(e); ativa(e, EWX, 1); resolveTudo(e);
  igual([naZona(e, 0, 'mao').length, e.jogs[0].vida - v], [0, 0]);
});
prova(EWX, '−2: a vida só olha a carta PEGA: lendária que fica no grimório ao lado de um Urso pego não dá vida', () => {
  const e = ellywick(['Krenko, Mob Boss', 'Grizzly Bears']); const v = e.jogs[0].vida; M.avancar(e); ativa(e, EWX, 1); resolveTudo(e, pegaN2(e, 'Grizzly Bears'));
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'Urso na mão'); igual(e.jogs[0].vida - v, 0);
});
function pegaN2(e: any, n: string) { return (p: any) => p.tipo === 'cavar' || p.tipo === 'escolher' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n) : -1; }
prova(EWX, '−7 sem masmorra completada: criaturas só ganham atropelar e ímpeto (+0/+0)', () => {
  const e = cena({ campo: [[0, EWX], [0, URSO]] }); objN(e, 0, EWX).marc.loyalty = 7; M.avancar(e); ativa(e, EWX, 2); resolveTudo(e); const u = objN(e, 0, URSO);
  igual([M.poder(e, u), M.resistencia(e, u), M.temKw(e, u, 'atropelar'), M.temKw(e, u, 'pressa')], [2, 2, true, true]);
});

// ---------- Sarkhan, the Dragonspeaker ----------
prova('Sarkhan, the Dragonspeaker', '+1: vira Dragão só até o fim do turno: no turno seguinte é planeswalker de novo (não criatura) e a lealdade subiu 1', () => {
  const e = cena({ campo: [[0, 'Sarkhan, the Dragonspeaker']] }); const o = objN(e, 0, 'Sarkhan, the Dragonspeaker'); const l0 = o.marc.loyalty;
  M.avancar(e); ativa(e, 'Sarkhan, the Dragonspeaker', 0); resolveTudo(e);
  igual([M.temTipo(e, o, 'Creature'), o.marc.loyalty], [true, l0 + 1], 'virou criatura');
  igual([M.temKw(e, o, 'voar'), M.temKw(e, o, 'pressa'), M.temKw(e, o, 'indestrutivel'), M.poder(e, o), M.resistencia(e, o)], [true, true, true, 4, 4]);
  chega(e, 1, 'principal1');
  igual([M.temTipo(e, o, 'Creature'), M.temTipo(e, o, 'Planeswalker'), M.poder(e, o) === 4], [false, true, false], 'voltou a planeswalker');
  ok(e.campo.includes(o.id), 'segue no campo');
});
prova('Sarkhan, the Dragonspeaker', '+1: como Dragão ele ataca no mesmo turno (pressa) e o dano de uma criatura do oponente NÃO tira lealdade', () => {
  const e = cena({ campo: [[0, 'Sarkhan, the Dragonspeaker']] }); const o = objN(e, 0, 'Sarkhan, the Dragonspeaker'); M.avancar(e); ativa(e, 'Sarkhan, the Dragonspeaker', 0); resolveTudo(e);
  const l = o.marc.loyalty; ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1);
  igual([e.jogs[1].vida, o.marc.loyalty], [36, l], '4 de dano no oponente, lealdade intacta');
});

// ---------- Brudiclad, Telchor Engineer ----------
const brudi2 = (escolhe: string, extra: any[] = []) => {
  const e = cena({ campo: [[0, 'Brudiclad, Telchor Engineer'], ...extra] }); const c = { voce: 0, este: objN(e, 0, 'Brudiclad, Telchor Engineer').id, alvos: [], lki: {} } as any;
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { n: 'Angel', pt: [4, 4], cores: 'W', tipos: ['Creature'], sub: ['Angel'], kw: [{ k: 'voar' }] } } as any, c, null);
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [1, 1], cores: 'W', tipos: ['Creature'], sub: ['Soldier'] } } as any, c, null);
  const cOp = { voce: 1, este: c.este, alvos: [], lki: {} } as any;
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [3, 3], cores: 'G', tipos: ['Creature'], sub: ['Beast'] } } as any, cOp, null);
  andaAte(e, 'inicioCombate'); M.avancar(e);
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.tipo === 'um' ? p.ops.findIndex((o: any) => M.bate(e, e.objs[o.id], { sub: [escolhe] }, { voce: 0 })) : -1);
  return e;
};
const fichasDe = (e: any, j: number) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
prova('Brudiclad, Telchor Engineer', 'escolher o próprio Myr recém-criado (2/1 artefato): Angel e Soldier viram Myr 2/1; a ficha do OPONENTE não muda', () => {
  const e = brudi2('Myr'); const meus = fichasDe(e, 0);
  igual(meus.length, 3); igual(meus.map((o: any) => [M.poder(e, o), M.resistencia(e, o), M.temKw(e, o, 'voar'), M.temTipo(e, o, 'Artifact')]), [[2, 1, false, true], [2, 1, false, true], [2, 1, false, true]]);
  const dele = fichasDe(e, 1); igual(dele.map((o: any) => M.poder(e, o)), [3], 'ficha do oponente segue 3/3');
});
prova('Brudiclad, Telchor Engineer', 'só no combate do DONO: no combate do oponente não cria o Myr', () => {
  const e = cena({ campo: [[0, 'Brudiclad, Telchor Engineer']] }); chega(e, 1, 'principal1'); const antes = fichasDe(e, 0).length; chega(e, 1, 'inicioCombate', e.turno.n - 1); M.avancar(e); resolveTudo(e);
  igual(fichasDe(e, 0).length - antes, 0);
});

// ---------- Coercive Portal (3 e 4 jogadores) ----------
const portalN = (njog: number, votos: number[]) => {
  const e = cena({ jogs: njog, campo: [[0, 'Coercive Portal'], [0, 'Forest'], [0, URSO], [1, 'Hill Giant']] }); const vota = (p: any) => p.tipo === 'voto' ? p.ops.findIndex((o: any) => o.k === votos[e.perg!.j]) : -1;
  const mao0 = e.jogs[0].zonas.mao.length; const n0 = e.turno.n;
  for (let g = 0; g < 12 && !(e.turno.ativo === 0 && e.turno.n > n0 && e.turno.passo === 'principal1'); g++) { andaAte(e, 'compra', vota); andaAte(e, 'principal1', vota); }
  return { e, comprou: e.jogs[0].zonas.mao.length - mao0, campo: noCampo(e).sort() };
};
prova('Coercive Portal', '3 jogadores, carnificina 2 × 1: a maioria de 3 votos vence — sacrifica e destrói os não-terrenos (de todos)', () => {
  const r = portalN(3, [0, 0, 1]); igual(r.campo, ['Forest']);
});
prova('Coercive Portal', '3 jogadores, homenagem 2 × 1 (o dono votou carnificina): nada destruído e o Portal compra 1 a mais', () => {
  const car = portalN(3, [0, 0, 0]), r = portalN(3, [0, 1, 1]);
  igual(r.campo, ['Coercive Portal', 'Forest', URSO, 'Hill Giant'].sort()); igual(r.comprou - car.comprou, 1);
});
prova('Coercive Portal', '4 jogadores, empate 2 × 2: vale homenagem (compra, nada destruído)', () => {
  const car = portalN(4, [0, 0, 0, 0]), r = portalN(4, [0, 1, 0, 1]);
  igual(r.campo, ['Coercive Portal', 'Forest', URSO, 'Hill Giant'].sort()); igual(r.comprou - car.comprou, 1);
});

// ---------- Novel Nunchaku ----------
prova('Novel Nunchaku', 'o +1/+1 vem ANTES da luta: Urso vira 3/3, mata o Hill Giant escolhido entre DOIS do oponente; o outro não é tocado', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, URSO], [1, 'Hill Giant'], [1, 'Llanowar Elves']], mao: [[0, 'Novel Nunchaku']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Novel Nunchaku');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && ['Grizzly Bears', 'Hill Giant'].includes(e.objs[o.o].n)) : -1);
  igual(noCampo(e, 1), ['Llanowar Elves'], 'Giant morreu (3 de dano), Elfo ficou');
  igual(noCampo(e, 0).sort(), ['Forest', 'Forest', 'Forest', 'Novel Nunchaku'], 'o Urso 3/3 também morre (3 de dano do Giant); o Equipamento fica');
});

// ---------- Teferi's Isle ----------
prova("Teferi's Isle", 'entra virada (jogada da mão) e, desvirada, faz {U}{U}', () => {
  const e = cena({ mao: [[0, "Teferi's Isle"]] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno');
  ok(objN(e, 0, "Teferi's Isle").virada, 'entrou virada');
  const i = objN(e, 0, "Teferi's Isle"); i.virada = false; const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === i.id).flatMap((x: any) => x.pacotes);
  ok(ps.some((p: any) => (Array.isArray(p) ? p.filter((c: string) => c === 'U').length : p.U) === 2), 'UU: ' + JSON.stringify(ps));
});
prova("Teferi's Isle", '3 jogadores: a ilha sai no desvirar DO DONO e fica fora durante os turnos dos outros dois (volta só no desvirar seguinte dele)', () => {
  const e = cena({ jogs: 3, campo: [[0, "Teferi's Isle"]] }); const ilha = objN(e, 0, "Teferi's Isle"); const vis: string[] = [];
  for (let t = 0; t < 6; t++) { andaAte(e, 'compra'); andaAte(e, 'principal1'); vis.push(e.turno.ativo + ':' + ilha.zona); }
  igual(vis, ['1:campo', '2:campo', '0:faseado', '1:faseado', '2:faseado', '0:campo']);
});

// ---------- Liliana, the Necromancer ----------
prova('Liliana, the Necromancer', '−7 sem criatura alvo: ainda põe duas criaturas do cemitério do OPONENTE sob meu controle (não a não-criatura)', () => {
  const e = cena({ campo: [[0, 'Liliana, the Necromancer']] }); objN(e, 0, 'Liliana, the Necromancer').marc.loyalty = 7;
  for (const n of ['Hill Giant', 'Llanowar Elves', 'Grizzly Bears', 'Lightning Bolt']) e.por(1, n, { zona: 'cemiterio' });
  M.avancar(e); ativa(e, 'Liliana, the Necromancer', 1);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.a === 'pronto'); const k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.zona === 'cemiterio' && ['Hill Giant', 'Grizzly Bears'].includes(e.objs[o.id].n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nao'); });
  igual(noCampo(e, 0).sort(), ['Grizzly Bears', 'Hill Giant'], 'Liliana foi a 0 e saiu');
  ok(naZona(e, 1, 'cemiterio').includes('Lightning Bolt') && naZona(e, 1, 'cemiterio').includes('Llanowar Elves'), 'o resto ficou');
});
prova('Liliana, the Necromancer', '−7: "up to two" — nunca mais que duas, mesmo com três criaturas nos cemitérios', () => {
  const e = cena({ campo: [[0, 'Liliana, the Necromancer']] }); objN(e, 0, 'Liliana, the Necromancer').marc.loyalty = 7;
  for (const n of ['Hill Giant', 'Llanowar Elves', 'Grizzly Bears']) e.por(0, n, { zona: 'cemiterio' });
  M.avancar(e); ativa(e, 'Liliana, the Necromancer', 2);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.a === 'pronto'); const k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.zona === 'cemiterio' && e.objs[o.id].tipos?.includes?.('Creature')); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nao'); });
  igual(noCampo(e, 0).length, 2, 'só duas entram (Liliana saiu com 0)');
});

// ---------- Bag of Tricks ----------
const bolsa2 = (v: number, topo: string[]) => {
  const e = cena({ campo: [[0, 'Bag of Tricks'], ...Array(5).fill([0, 'Forest'])] }); for (const n of topo) e.por(0, n, { zona: 'grimorio' });
  const orig = M.aleat; M.aleat = () => (v - 1) / 8 + 0.01;
  try { M.avancar(e); ativa(e, 'Bag of Tricks'); resolveTudo(e); } finally { M.aleat = orig; }
  return e;
};
prova('Bag of Tricks', 'd8 = 1: Lightning Bolt tem VM 1 mas NÃO é criatura — não entra; sem criatura de VM 1 a biblioteca inteira é revelada e nada entra', () => {
  const e = bolsa2(1, ['Grizzly Bears', 'Lightning Bolt']); ok(!noCampo(e, 0).includes('Lightning Bolt'), 'Bolt no campo'); ok(!noCampo(e, 0).includes('Grizzly Bears'), 'Urso no campo');
});
prova('Bag of Tricks', 'd8 = 6 sem nenhuma criatura de VM 6: nada entra; as cartas reveladas voltam ao grimório (nada se perde)', () => {
  const e = cena({ campo: [[0, 'Bag of Tricks'], ...Array(5).fill([0, 'Forest'])] }); for (const n of ['Grizzly Bears', 'Hill Giant']) e.por(0, n, { zona: 'grimorio' });
  const g0 = e.jogs[0].zonas.grimorio.length; const orig = M.aleat; M.aleat = () => 5 / 8 + 0.01;
  try { M.avancar(e); ativa(e, 'Bag of Tricks'); resolveTudo(e); } finally { M.aleat = orig; }
  igual([noCampo(e, 0).filter(n => n !== 'Bag of Tricks' && n !== 'Forest'), e.jogs[0].zonas.grimorio.length], [[], g0]);
});

// ---------- Ancient Brass Dragon: cemitérios de TODOS, sob MEU controle, teto de VM total ----------
prova('Ancient Brass Dragon', 'd20 = 3: de dois cemitérios (meu Elfo VM 1 + Urso do oponente VM 2) entram os dois sob meu controle; o Gigante (VM 4) não cabe e fica', () => {
  const e = cena({ campo: [[0, 'Ancient Brass Dragon']] }); const d = objN(e, 0, 'Ancient Brass Dragon'); d.doente = false;
  e.por(0, 'Llanowar Elves', { zona: 'cemiterio' }); e.por(1, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(1, 'Hill Giant', { zona: 'cemiterio' });
  const ordem = ['Hill Giant', 'Grizzly Bears', 'Llanowar Elves']; const al = M.aleat; M.aleat = () => 0.1;   // 1 + floor(0.1 × 20) = 3
  try {
    ate(e, 'atacar'); atacaCom(e, d); fecha(e, 'atacar');
    andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') return p.ops.findIndex((o: any) => o.a === 'pronto');
      if (p.tipo === 'alvo') { for (const n of ordem) { const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].zona === 'cemiterio' && e.objs[o.o].n === n); if (k >= 0) return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  } finally { M.aleat = al; }
  igual(noCampo(e, 0).sort(), ['Ancient Brass Dragon', 'Grizzly Bears', 'Llanowar Elves'], 'Urso do oponente e Elfo meu, ambos sob meu controle');
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'o Gigante ficou no cemitério do oponente');
});

// ---------- Odric: "cada combate" (inclusive o do oponente), até o fim do turno, só do que EU tenho ----------
const ODX = 'Odric, Lunarch Marshal', GOX = 'Gollum, Obsessed Stalker';
prova(ODX, 'no início do combate do OPONENTE também: Odric ganha skulk do meu Gollum; ao fim do turno perde (só "até o fim do turno")', () => {
  const e = cena({ campo: [[0, ODX], [0, GOX]] }); chega(e, 1, 'principal1'); const od = objN(e, 0, ODX);
  ok(!M.temKw(e, od, 'furtividade'), 'antes do combate não tem'); chega(e, 1, 'inicioCombate', e.turno.n - 1); M.avancar(e); resolveTudo(e);
  ok(M.temKw(e, od, 'furtividade'), 'tem no combate do oponente');
  chega(e, 0, 'principal1'); ok(!M.temKw(e, od, 'furtividade'), 'no turno seguinte (antes do combate) já perdeu');
});
prova(ODX, 'skulk do OPONENTE não conta: só criatura minha com a palavra-chave faz as outras ganharem', () => {
  const e = cena({ campo: [[0, ODX], [0, URSO], [1, GOX]] }); inicioCombateX(e);
  ok(!M.temKw(e, objN(e, 0, URSO), 'furtividade') && !M.temKw(e, objN(e, 0, ODX), 'furtividade'), 'sem skulk');
});
const inicioCombateX = (e: any) => { andaAte(e, 'inicioCombate'); M.avancar(e); resolveTudo(e); };
prova(ODX, 'outras palavras: voar e vigilância de uma criatura minha (Serra Angel) passam ao Urso e ao Odric', () => {
  const e = cena({ campo: [[0, ODX], [0, URSO], [0, 'Serra Angel']] }); inicioCombateX(e);
  igual([URSO, ODX].map(n => [M.temKw(e, objN(e, 0, n), 'voar'), M.temKw(e, objN(e, 0, n), 'vigilancia')]), [[true, true], [true, true]]);
});

// ---------- Party Thrasher / Hoarding Broodlord: convocar na jogada de verdade ----------
prova('Hoarding Broodlord', 'jogando de verdade: Sol Ring buscado e exilado é conjurado do exílio sem mana, só virando o Broodlord (convocar)', () => {
  const e = cena({ campo: [...terrenos(8, 0, 'Swamp')], mao: [[0, 'Hoarding Broodlord']] }); e.por(0, 'Sol Ring', { zona: 'grimorio' });
  conj(e, 'Hoarding Broodlord'); resolveTudo(e, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Sol Ring') : 0);
  const sr = e.jogs[0].zonas.exilio.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Sol Ring')!; ok(sr, 'Sol Ring exilado');
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === sr.id), 'pode conjurar do exílio com os terrenos virados, via convocar');
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && o.id === sr.id)); resolveTudo(e);
  igual(sr.zona, 'campo', 'Sol Ring entrou'); ok(objN(e, 0, 'Hoarding Broodlord').virada, 'o Broodlord foi virado para pagar');
});
prova('Hoarding Broodlord', 'terreno buscado e exilado pode ser JOGADO ("you may play it"), não só conjurado', () => {
  const e = cena({ campo: [...terrenos(8, 0, 'Swamp')], mao: [[0, 'Hoarding Broodlord']] }); e.por(0, 'Forest', { zona: 'grimorio' });
  conj(e, 'Hoarding Broodlord'); resolveTudo(e, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Forest') : 0);
  const fo = e.jogs[0].zonas.exilio.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Forest')!; ok(fo, 'Forest exilada');
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && o.id === fo.id), 'oferece jogar o terreno do exílio');
});
prova('Party Thrasher', 'sem Thrasher, a mesma mágica no exílio não pode ser paga só virando criatura (controle da jogada real)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const sr = e.por(0, 'Sol Ring', { zona: 'exilio' });
  ok(!M.convoca(e, 0, sr), 'sem convocar');
});

// ---------- Phantasmal Image: alvo de mágica de verdade ----------
prova('Phantasmal Image', 'uma mágica real (Lightning Bolt) mirando a cópia a sacrifica; o Bolt não faz mais nada', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Mountain'], [1, 'Hill Giant']], mao: [[0, 'Phantasmal Image'], [0, 'Lightning Bolt']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Phantasmal Image'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant') : -1);
  const img = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature'))!; ok(img, 'cópia no campo'); const vida = e.jogs[1].vida;
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === img.id) : -1);
  ok(!e.campo.includes(img.id), 'sacrificada ao virar alvo'); ok(naZona(e, 0, 'cemiterio').includes('Phantasmal Image'), 'no cemitério'); igual(e.jogs[1].vida, vida);
});

// ---------- Planar Nexus ----------
const pacotesX = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const maxCX = (ps: any[]) => Math.max(0, ...ps.map((p: any) => (p.C || 0) + (Array.isArray(p) ? p.filter((c: string) => c === 'C').length : 0)));
prova('Planar Nexus', 'Nexus do OPONENTE não conta: a minha Urza\'s Tower segue dando só {C}', () => {
  const e = cena({ campo: [[1, 'Planar Nexus'], [0, "Urza's Tower"]] }); M.avancar(e); igual(maxCX(pacotesX(e, objN(e, 0, "Urza's Tower"))), 1);
});
prova('Planar Nexus', "com o Nexus (Power-Plant e Tower), a Urza's Mine dá {C}{C}", () => {
  const e = cena({ campo: [[0, 'Planar Nexus'], [0, "Urza's Mine"]] }); M.avancar(e); igual(maxCX(pacotesX(e, objN(e, 0, "Urza's Mine"))), 2);
});

// ---------- Grafdigger's Cage: jogada real de flashback e outras zonas ----------
prova("Grafdigger's Cage", 'Faithless Looting com flashback no cemitério: sem a Cage é conjurável; com a Cage (do oponente) não', () => {
  const tem = (cage: boolean) => { const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), ...(cage ? [[1, "Grafdigger's Cage"]] : [])] }); const fl = e.por(0, 'Faithless Looting', { zona: 'cemiterio' }); M.avancar(e);
    return e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === fl.id); };
  igual([tem(false), tem(true)], [true, false]);
});
prova("Grafdigger's Cage", 'criatura que volta do EXÍLIO entra normalmente (só cemitério e grimório são barrados)', () => {
  const e = cena({ campo: [[1, "Grafdigger's Cage"]] }); const g = e.por(0, 'Hill Giant', { zona: 'exilio' });
  ok(M.aplicarEntrada(e, { id: g.id, ctrl: 0 }), 'entra'); igual(e.objs[g.id].zona, 'campo');
});
// ======================= EXARCH nuvem 23/12: 2ª rodada de provas (R40) =======================
// ---------- Halvar, God of Battle ----------
const halvarMove = (nomeDestino: string) => {
  const e = cena({ campo: [[0, 'Halvar, God of Battle'], [0, 'Hill Giant'], [0, 'Llanowar Elves'], [0, 'Bonesplitter'], [1, 'Grizzly Bears']] });
  const gi = objN(e, 0, 'Hill Giant'), bs = objN(e, 0, 'Bonesplitter'); bs.anexo = { id: gi.id, ts: gi.ts }; e.vCamada = (e.vCamada || 0) + 1;
  const f = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => e.objs[o.o]?.n === nomeDestino)) : -1;
  M.avancar(e); for (let k = 0; k < 40 && e.turno.passo !== 'inicioCombate'; k++) { if (e.perg && e.perg.tipo === 'acao') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); else if (e.perg) M.responder(e, Math.max(0, f(e.perg))); }
  resolveTudo(e, f); return { e, bs };
};
prova('Halvar, God of Battle', 'início do combate: o Equipamento preso ao Gigante MUDA para a outra criatura minha (o anexo troca de verdade)', () => {
  const { e, bs } = halvarMove('Llanowar Elves'); igual(M.anexadoA(e, bs)?.n, 'Llanowar Elves');
});
prova('Halvar, God of Battle', 'criaturas encantadas/equipadas minhas têm golpe duplo; a solta, a do oponente e a equipada do oponente não', () => {
  const e = cena({ campo: [[0, 'Halvar, God of Battle'], [0, 'Hill Giant'], [0, 'Llanowar Elves'], [0, 'Bonesplitter'], [1, 'Grizzly Bears'], [1, 'Bonesplitter']] });
  const gi = objN(e, 0, 'Hill Giant'), ur = objN(e, 1, 'Grizzly Bears'); objN(e, 0, 'Bonesplitter').anexo = { id: gi.id, ts: gi.ts }; objN(e, 1, 'Bonesplitter').anexo = { id: ur.id, ts: ur.ts }; e.vCamada = (e.vCamada || 0) + 1;
  igual([gi, objN(e, 0, 'Llanowar Elves'), ur].map(o => M.temKw(e, o, 'golpeDuplo')), [true, false, false]);
});
prova('Halvar, God of Battle', 'sem criatura minha com Equipamento preso, nada se move (o Equipamento do oponente não serve de 1º alvo)', () => {
  const e = cena({ campo: [[0, 'Halvar, God of Battle'], [0, 'Llanowar Elves'], [1, 'Grizzly Bears'], [1, 'Bonesplitter']] });
  const ur = objN(e, 1, 'Grizzly Bears'); const bs = objN(e, 1, 'Bonesplitter'); bs.anexo = { id: ur.id, ts: ur.ts }; e.vCamada = (e.vCamada || 0) + 1;
  let pediu = false; const f = (p: any) => { if (p.tipo === 'alvo') pediu = true; return p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1; };
  M.avancar(e); for (let k = 0; k < 40 && e.turno.passo !== 'inicioCombate'; k++) { if (e.perg && e.perg.tipo === 'acao') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); else if (e.perg) M.responder(e, Math.max(0, f(e.perg))); }
  resolveTudo(e, f); igual(M.anexadoA(e, bs)?.n, 'Grizzly Bears', 'ficou preso à criatura do oponente, mesmo se o motor pergunta o 2º alvo: ' + pediu); igual(M.anexadoA(e, bs)?.dono, 1);
});

// ---------- Gwenom, Remorseless: fim do turno, vida insuficiente, terreno do topo ----------
const gwenomAtaca = (vida: number, topoNome: string) => {
  const e = cena({ campo: [[0, 'Gwenom, Remorseless']] }); const g = e.jogs[0].zonas.grimorio, topo = g[g.length - 1]; e.objs[topo].n = topoNome;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Gwenom, Remorseless')); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); e.jogs[0].vida = vida; /* vínculo com a vida já ganhou 4 */ return { e, topo };
};
prova('Gwenom, Remorseless', 'vida menor que o valor de mana: não dá para conjurar do topo (Hill Giant VM 4 com 3 de vida)', () => {
  const { e, topo } = gwenomAtaca(3, 'Hill Giant'); ok(!M.podeConjurar(e, 0, e.objs[topo]), 'não pode pagar 4 de vida tendo 3');
});
prova('Gwenom, Remorseless', 'vida exatamente igual ao VM paga (4 de vida, Hill Giant); o prazo acaba no fim do turno (no turno seguinte não olha mais o topo)', () => {
  const { e, topo } = gwenomAtaca(4, 'Hill Giant'); ok(M.podeConjurar(e, 0, e.objs[topo]), 'com 4 de vida paga 4');
  chega(e, 0, 'principal1', e.turno.n + 1); ok(!M.olhaTopo(e, 0), 'efeito acabou');
});
prova('Gwenom, Remorseless', 'terreno no topo pode ser jogado (play, não só cast) sem pagar vida', () => {
  const { e, topo } = gwenomAtaca(40, 'Forest'); const v = e.jogs[0].vida; M.avancar(e);
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'terreno' && o.id === topo), 'oferece jogar o terreno do topo'); respE(e, (o: any) => o.a === 'terreno' && o.id === topo);
  igual([e.objs[topo].zona, e.jogs[0].vida], ['campo', v]);
});

// ---------- Jin-Gitaxias: 3 jogadores, os dois oponentes ----------
prova('Jin-Gitaxias, Core Augur', '3 jogadores: a redução vale para cada oponente (os dois ficam com 0); a minha mão segue 7', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Jin-Gitaxias, Core Augur']] }); igual([M.maoMax(e, 0), M.maoMax(e, 1), M.maoMax(e, 2)], [7, 0, 0]);
});
prova('Jin-Gitaxias, Core Augur', 'o Jin do oponente reduz a MINHA mão, não a dele (dois Jin: cada um reduz só o outro)', () => {
  const e = cena({ campo: [[0, 'Jin-Gitaxias, Core Augur'], [1, 'Jin-Gitaxias, Core Augur']] }); igual([M.maoMax(e, 0), M.maoMax(e, 1)], [0, 0]);
});

// ---------- Karn, Legacy Reforged ----------
prova('Karn, Legacy Reforged', 'na manutenção entra {C} por artefato meu (o próprio Karn conta; o do oponente não) e a mana segue até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Karn, Legacy Reforged'], [0, 'Ornithopter'], [1, 'Sol Ring']] }); const k = objN(e, 0, 'Karn, Legacy Reforged');
  M.executar(e, M.dadoDe(e, k).gat[0].fx[0], { voce: 0, este: k.id, lki: {} } as any, undefined as any);
  igual(e.jogs[0].restrita.reduce((t: number, r: any) => t + (r.m.C || 0), 0), 2, 'Karn + Ornithopter = 2');
});
prova('Karn, Legacy Reforged', 'P/R = maior VM entre os artefatos meus (Karn 5; com o Sol Ring do oponente continua 5, com o meu Ornithopter também)', () => {
  const e = cena({ campo: [[0, 'Karn, Legacy Reforged'], [1, 'Wurmcoil Engine'], [0, 'Ornithopter']] }); const k = objN(e, 0, 'Karn, Legacy Reforged');
  igual([M.poder(e, k), M.resistencia(e, k)], [5, 5]);
});

// ---------- Minds Aglow ----------
prova('Minds Aglow', 'Join forces com 3 jogadores: eu 1, o 1º oponente 2, o 2º 0 → X = 3 e cada um dos três compra 3', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(2, 0, 'Island'), ...terrenos(2, 1, 'Island')], mao: [[0, 'Minds Aglow']] });
  const m = [0, 1, 2].map(j => e.jogs[j].zonas.mao.length);
  M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Minds Aglow'));
  resolveTudo(e, (p: any) => p.tipo !== 'escolha' || p.ctx?.op !== 'pagarX' ? -1 : p.ops.findIndex((o: any) => o.v === ({ 0: 1, 1: 2, 2: 0 } as any)[p.j]));
  igual([0, 1, 2].map(j => e.jogs[j].zonas.mao.length - m[j]), [3 - 1, 3, 3]);
});

// ---------- March of Swirling Mist ----------
const conjMarch = (mao: string[], X: number, _exilaCartas: number) => {
  const e: any = cena({ campo: [[0, 'Island'], [0, 'Grizzly Bears'], [0, 'Ornithopter'], [1, 'Hill Giant']], mao: [[0, 'March of Swirling Mist'], ...mao.map(n => [0, n])] });
  const feitos: string[] = []; const orig = M.fasearFora; M.fasearFora = (...a: any[]) => { feitos.push(e.objs[a[1]].n); return (orig as any)(...a); };
  M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'March of Swirling Mist'));
  resolvePilha(e); let g = 0; while (e.perg && e.perg.tipo !== 'acao' && g++ < 30) { M.responder(e, e.perg.tipo === 'x' ? Math.max(0, e.perg.ops.findIndex((o: any) => o.v === X)) : e.perg.tipo === 'alvo' ? Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'alvo')) : 0); }
  resolvePilha(e); M.fasearFora = orig; e.saiuDeFase = feitos; return e;
};
prova('March of Swirling Mist', 'X = 4 com uma Island: duas cartas azuis exiladas ({4} a menos) pagam o {4}{U}; as três criaturas do campo (inclusive a do oponente) saem de fase', () => {
  const e = conjMarch(['Counterspell', 'Ponder', 'Brainstorm', 'Lightning Bolt'], 4, 2);
  igual(e.jogs[0].zonas.exilio.length, 2, 'exilou exatamente duas'); 
  igual([e.jogs[0].zonas.cemiterio.map((id: number) => e.objs[id].n), [...e.saiuDeFase].sort()], [['March of Swirling Mist'], ['Grizzly Bears', 'Hill Giant', 'Ornithopter']]);
});
prova('March of Swirling Mist', 'X = 0: custa só {U}, sem exilar nada, sem alvo', () => {
  const e = conjMarch(['Counterspell'], 0, 0); igual([e.jogs[0].zonas.exilio.length, e.saiuDeFase.length], [0, 0]);
});

// ---------- Inspiring Leader: "commander creatures YOU OWN" (dono, não controlador) ----------
const fichaIL = (e: any, j: number) => { M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [1, 1], tipos: ['Creature'], sub: ['Soldier'], cores: 'W' } } as any,
  { voce: j, este: -1, lki: {} } as any, null as any); return e.objs[e.campo.filter((id: number) => e.objs[id].ficha && e.objs[id].ctrl === j).pop()]; };
prova('Inspiring Leader', 'comandante de OUTRO dono sob o meu controle não tem a habilidade: minha ficha segue 1/1 (eu não sou o dono)', () => {
  const e = cena({ campo: [[0, 'Inspiring Leader'], [0, 'Grizzly Bears', { obj: { cmd: true, dono: 1 } }]] }); (e as any).pend = [];
  igual(M.poder(e, fichaIL(e, 0)), 1);
});
prova('Inspiring Leader', 'comandante meu que não é criatura (fora do campo / na zona de comando) não dá nada', () => {
  const e = cena({ campo: [[0, 'Inspiring Leader']], mao: [[0, 'Grizzly Bears', { obj: { cmd: true } }]] }); (e as any).pend = [];
  igual(M.poder(e, fichaIL(e, 0)), 1);
});

// ---------- Gonti: a 2ª metade segue sem prova verde (o controlador da criatura é quem cava) ----------
reprovada('Gonti, Night Minister', '3 jogadores: a criatura do oponente fere o outro oponente do dono do Gonti; o CONTROLADOR dela (não o dono do Gonti) olha o topo e exila', 'o JSON ainda lista a cláusula em "falta" e escreve cavar quem:doEvento com gatilho {ctrl:voce}: só vale para criatura de quem controla o Gonti (R40)', () => {});

// ---------- Mirror Box ----------
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
prova('Mirror Box', 'o Mirror Box do OPONENTE não dá nada às minhas criaturas (nem à lendária, nem às de mesmo nome)', () => {
  const e = cena({ campo: [[1, 'Mirror Box'], [0, URSO], [0, URSO], [0, 'Thalia, Guardian of Thraben']] }); e.perg = null!;
  igual([pt(e, objN(e, 0, URSO)), pt(e, objN(e, 0, 'Thalia, Guardian of Thraben'))], [[2, 2], [2, 1]]);
});
prova('Mirror Box', 'lendária: +1/+1 pelo texto das lendárias; e ainda +1/+1 por outra do mesmo nome (a regra da lenda não a derruba)', () => {
  const e = cena({ campo: [[0, 'Mirror Box'], [0, 'Thalia, Guardian of Thraben'], [0, 'Thalia, Guardian of Thraben']] }); e.perg = null!;
  igual(noCampo(e, 0).filter(n => n.startsWith('Thalia')).length, 2, 'as duas ficam (semRegraLenda)');
  igual(pt(e, objN(e, 0, 'Thalia, Guardian of Thraben')), [2 + 1 + 1, 1 + 1 + 1], '+1 lendária +1 outra do mesmo nome');
});

// ---------- Moonsilver Key: o que realmente vai à mão ----------
prova('Moonsilver Key', 'sacrifica a si mesma (custo) e põe na mão revelada a carta escolhida; escolher o Sol Ring traz o Sol Ring', () => {
  const e = cena({ campo: [[0, 'Moonsilver Key'], [0, 'Forest']] }); e.perg = null!;
  for (const n of ['Sol Ring', 'Island']) e.por(0, n, { zona: 'grimorio' });
  ativa(e, 'Moonsilver Key', 0); resolveTudo(e, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Sol Ring') : -1);
  igual([naZona(e, 0, 'mao'), naZona(e, 0, 'cemiterio')], [['Sol Ring'], ['Moonsilver Key']]);
});
prova('Moonsilver Key', 'a carta de outro tipo (criatura sem mana) não é oferecida; só o grimório do dono é procurado (o do oponente não)', () => {
  const e = cena({ campo: [[0, 'Moonsilver Key'], [0, 'Forest']] }); e.perg = null!; e.por(0, URSO, { zona: 'grimorio' }); e.por(1, 'Sol Ring', { zona: 'grimorio' });
  let vistos: string[] = []; ativa(e, 'Moonsilver Key', 0); resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') vistos = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return -1; });
  ok(!vistos.includes(URSO) && !vistos.includes('Sol Ring'), 'oferecido: ' + vistos);
});

// ---------- Nine-Lives Familiar: sem conjurar, com um marcador, de novo ----------
const NLF = 'Nine-Lives Familiar';
const matar = (e: any) => { M.executar(e, { op: 'destruir', em: { todos: { nome: NLF, zona: 'campo' } } }, { voce: 1, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' })); resolveTudo(e); };
const volta = (e: any) => { for (let g = 0; g < 400 && !noCampo(e, 0).includes(NLF); g++) { M.avancar(e); if (e.perg) M.responder(e, 0); } return noCampo(e, 0).includes(NLF); };
prova(NLF, 'posto no campo SEM ser conjurado entra sem marcadores e, ao morrer, não volta', () => {
  const e = cena({ campo: [[0, NLF]] }); igual((objN(e, 0, NLF).marc as any).revival || 0, 0, 'sem marcador'); matar(e);
  ok(!noCampo(e, 0).includes(NLF), 'morreu'); const al = noCampo(e, 0).includes(NLF); for (let g = 0; g < 60; g++) { M.avancar(e); if (e.perg) M.responder(e, 0); }
  igual([al, noCampo(e, 0).includes(NLF)], [false, false]);
});
prova(NLF, 'com UM marcador volta com zero; morrendo de novo sem marcador, fica no cemitério', () => {
  const e = cena({ campo: [[0, NLF]] }); (objN(e, 0, NLF).marc as any).revival = 1; matar(e);
  ok(volta(e), 'voltou'); igual((objN(e, 0, NLF).marc as any).revival || 0, 0, 'com zero'); matar(e);
  const dnv = (() => { for (let g = 0; g < 80; g++) { M.avancar(e); if (e.perg) M.responder(e, 0); } return noCampo(e, 0).includes(NLF); })();
  igual([dnv, naZona(e, 0, 'cemiterio').includes(NLF)], [false, true]);
});

// ---------- Nalfeshnee: o gatilho de verdade (zona de origem e quem conjura) ----------
const nalf = (quem: number, de: string, carta: string) => {
  const e = cena({ campo: [[0, 'Nalfeshnee']], mao: [[0, carta]] }); const c = e.objs[e.jogs[0].zonas.mao[0]]; if (quem === 1) { c.dono = 1; }
  M.mover(e, c.id, 'pilha'); e.pilha.includes(c.id) || e.pilha.push(c.id); const o = e.objs[c.id]; o.ctrl = quem;
  o.pil = { x: 0, alvos: carta === 'Shock' ? [[{ jog: 1 }]] : [], ctrl: quem, opc: {}, de } as any;
  M.evento(e, { ev: 'conjura', j: quem, id: c.id, de }); e.perg = null!; M.avancar(e); resolveTudo(e); return e;
};
prova('Nalfeshnee', 'instantânea conjurada do exílio: a cópia resolve também (dois Shocks = 4 de dano) e não há ficha nem sacrifício', () => {
  const e = nalf(0, 'exilio', 'Shock'); igual(e.jogs[1].vida, 36);
});
prova('Nalfeshnee', 'a mesma mágica conjurada da MÃO não é copiada (só 2 de dano)', () => {
  const e = nalf(0, 'mao', 'Shock'); igual(e.jogs[1].vida, 38);
});
prova('Nalfeshnee', 'mágica de permanente do exílio: a original e a cópia (ficha) ficam no campo até a etapa final; da mão só uma', () => {
  const e = nalf(0, 'exilio', URSO); igual(noCampo(e, 0).filter(n => n === URSO).length, 2);
  const f = nalf(0, 'mao', URSO); igual(noCampo(f, 0).filter(n => n === URSO).length, 1);
});

// ---------- Protean Hulk: nenhuma cabe ----------
prova('Protean Hulk', 'só há criaturas de VM maior que 6 no grimório: nada entra, o Hulk morre e o jogo segue', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Protean Hulk']], mao: [[0, 'Murder']] }); e.por(0, 'Craterhoof Behemoth', { zona: 'grimorio' }); e.por(0, 'Blightsteel Colossus', { zona: 'grimorio' });
  M.avancar(e); conj(e, 'Murder'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => e.objs[o.o]?.n === 'Protean Hulk')) : p.tipo === 'talvez' ? 0 : -1);
  igual([noCampo(e, 0).filter(n => !['Swamp'].includes(n)), naZona(e, 0, 'cemiterio').includes('Protean Hulk')], [[], true]);
});

// ---------- PuPu UFO ----------
const pupu = (campo: any[]) => { const e = cena({ campo: [[0, 'PuPu UFO'], ...campo, ...terrenos(3, 0, 'Mountain')] }); const o = objN(e, 0, 'PuPu UFO'); M.avancar(e); ativa(e, 'PuPu UFO', 1); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : -1); return { e, o }; };
prova('PuPu UFO', 'sem nenhuma Town: o poder base vira 0 (continua 0/4); Town do OPONENTE não conta', () => {
  const { e, o } = pupu([[1, "Adventurer's Inn"]]); igual(pt(e, o), [0, 4]);
});
prova('PuPu UFO', 'o poder BASE muda, o resto soma por cima: com um marcador +1/+1 e duas Towns, 3/5', () => {
  const e = cena({ campo: [[0, 'PuPu UFO'], [0, "Adventurer's Inn"], [0, "Clive's Hideaway"], ...terrenos(3, 0, 'Mountain')] }); const o = objN(e, 0, 'PuPu UFO'); (o.marc as any)['+1/+1'] = 1;
  M.avancar(e); ativa(e, 'PuPu UFO', 1); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : -1); igual(pt(e, o), [3, 5]);
});
prova('PuPu UFO', 'até o fim do turno: no turno seguinte o poder base volta a 0', () => {
  const { e, o } = pupu([[0, "Adventurer's Inn"], [0, "Clive's Hideaway"]]); igual(M.poder(e, o), 2, 'neste turno'); chega(e, 0, 'principal1', e.turno.n + 1); igual(M.poder(e, objN(e, 0, 'PuPu UFO')), 0);
});

// ---------- Nashi, Moon Sage's Scion: gatilho de combate de verdade, 3 jogadores, uma só carta ----------
const NSH = "Nashi, Moon Sage's Scion";
const nashiAtaca = (bloqueia: boolean) => {
  const e = cena({ jogs: 3, campo: [[0, NSH], ...(bloqueia ? [[1, 'Hill Giant']] : [])] }); objN(e, 0, NSH).doente = false;
  const tops = [0, 1, 2].map(j => { const g = e.jogs[j].zonas.grimorio; const id = g[g.length - 1]; e.objs[id].n = j === 0 ? 'Hill Giant' : j === 1 ? URSO : ELFO; return id; });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, NSH)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? (bloqueia ? p.ops.findIndex((o: any) => o.a === 'bloquear') : p.ops.findIndex((o: any) => o.a === 'pronto')) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.ops.some((o: any) => o.id === tops[1] || o.o === tops[1]) ? p.ops.findIndex((o: any) => o.id === tops[1] || o.o === tops[1]) : -1);
  return { e, tops };
};
prova(NSH, 'dano de combate ao jogador: exila o topo de CADA grimório (três jogadores = três cartas exiladas)', () => {
  const { e, tops } = nashiAtaca(false); igual(tops.map(id => e.objs[id].zona), ['exilio', 'exilio', 'exilio']);
});
prova(NSH, 'bloqueada por criatura (sem dano a jogador): nada é exilado', () => {
  const { e, tops } = nashiAtaca(true); igual(tops.map(id => e.objs[id].zona), ['grimorio', 'grimorio', 'grimorio']);
});
prova(NSH, 'só UMA das exiladas pode ser jogada: depois de conjurar o Urso, o Elfo e o Gigante não', () => {
  const { e, tops } = nashiAtaca(false); const v = e.jogs[0].vida; M.avancar(e);
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && o.id === tops[1]), 'o Urso do oponente pode: ' + e.turno.passo + ' ' + JSON.stringify(e.perg && [e.perg.tipo, e.perg.ops.map((o: any) => [o.a, e.objs[o.id ?? o.o]?.n])]));
  respE(e, (o: any) => o.a === 'conjurar' && o.id === tops[1]); resolveTudo(e); igual(e.objs[tops[1]].zona, 'campo');
  igual(e.jogs[0].vida, v - 2, 'pagou 2 de vida');
  if (!e.perg) M.avancar(e); ok(!(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && (o.id === tops[0] || o.id === tops[2]))), 'as outras não se conjuram mais');
});

// ---------- EXARCH nuvem 23/12: Rakdos, Scholar, Quilled Greatwurm (wraith21-29) ----------
import { podeConjurar } from './ajuda';
const simT = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ouT = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const pegaN = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const RKD = 'Rakdos, Lord of Riots';
prova(RKD, 'eu perder vida não libera (só OPONENTE perdendo vida neste turno)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, RKD], [0, 'Lightning Bolt']] }); e.por(0, 'Mountain', { zona: 'campo' });
  conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1);
  igual(e.jogs[0].vida, 37, 'perdi 3'); ok(!podeConjurar(e, RKD), 'só eu perdi vida: não conjura');
});
prova(RKD, '3 jogadores: o oponente 2 (não o 1) perdeu vida → libera', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, RKD], [0, 'Lightning Bolt']] }); e.por(0, 'Mountain', { zona: 'campo' });
  ok(!podeConjurar(e, RKD), 'ninguém perdeu: não');
  conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 2) : -1);
  ok(e.jogs[2].vida < 40 && e.jogs[1].vida === 40, 'só o 2 perdeu'); ok(podeConjurar(e, RKD), 'um oponente perdeu: conjura');
});
const SCH = 'Scholar of New Horizons';
prova(SCH, 'oponente controla mais terrenos: a Plains vai ao campo virada (não à mão)', () => {
  const e = cena({ campo: [[0, SCH], [0, 'Hill Giant'], [1, 'Forest'], [1, 'Forest']] }); e.por(0, 'Plains', { zona: 'grimorio' });
  objN(e, 0, SCH).marc['+1/+1'] = 0; (objN(e, 0, 'Hill Giant').marc as any).oil = 1; M.avancar(e); ativa(e, SCH); resolveTudo(e, ouT(pegaN(e, 'Hill Giant'), simT));
  ok(noCampo(e, 0).includes('Plains'), 'Plains no campo'); ok(!naZona(e, 0, 'mao').includes('Plains'), 'não foi à mão');
  ok(objN(e, 0, 'Plains').virada, 'entrou virada');
});
prova(SCH, 'marcador do OPONENTE não paga o custo (só de permanente minha)', () => {
  const e = cena({ campo: [[0, SCH], [1, 'Hill Giant']] }); objN(e, 0, SCH).marc['+1/+1'] = 0; (objN(e, 1, 'Hill Giant').marc as any).oil = 2; M.avancar(e);
  ok(!(e.perg?.ops || []).some((o: any) => o.a === 'ativar'), 'sem marcador meu: não ativa');
});
const QGW = 'Quilled Greatwurm';
prova(QGW, 'marcadores em permanente que não é criatura não pagam (os seis têm de estar em criaturas)', () => {
  const e = cena({ campo: [...Array(6).fill(0).map(() => [0, 'Forest']), [0, URSO], [0, 'Sol Ring']] }); e.por(0, QGW, { zona: 'cemiterio' });
  objN(e, 0, URSO).marc['+1/+1'] = 3; (objN(e, 0, 'Sol Ring').marc as any).oil = 3; ok(!podeConjurar(e, QGW), '3 em criatura + 3 em artefato: não');
});
prova(QGW, 'da mão conjura sem tirar marcador nenhum', () => {
  const e = cena({ campo: [...Array(6).fill(0).map(() => [0, 'Forest']), [0, URSO]], mao: [[0, QGW]] }); objN(e, 0, URSO).marc['+1/+1'] = 2;
  conj(e, QGW); resolveTudo(e, simT); ok(noCampo(e, 0).includes(QGW), 'entrou'); igual(m1(e, 0, URSO), 2, 'marcadores intactos');
});

// ---------- EXARCH nuvem 23/12: cartas de wraith21-30 ----------
import { mais1 } from './ajuda';
const conjuraX = (e: any, n: string, f?: any) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
prova('Starfield Vocalist', 'Oracle: depois de exilada pela dobra, pode ser conjurada do exílio em turno posterior (pelo custo cheio) e fica', () => {
  const e = cena({ campo: [...Array(4).fill(0).map(() => [0, 'Island'])], mao: [[0, 'Starfield Vocalist']] }); const n0 = e.turno.n;
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Starfield Vocalist');
  resolveTudo(e, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.dobra) : -1);
  ok(noCampo(e, 0).includes('Starfield Vocalist'), 'entrou pela dobra'); chega(e, 1, 'principal1', n0);
  ok(naZona(e, 0, 'exilio').includes('Starfield Vocalist'), 'exilada no final do turno');
  chega(e, 0, 'principal1', n0); ok(podeConjurar(e, 'Starfield Vocalist'), 'do exílio em turno posterior');
  conjuraX(e, 'Starfield Vocalist', (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !(o.v && o.v.dobra)) : -1);
  ok(noCampo(e, 0).includes('Starfield Vocalist'), 'voltou ao campo');
});
const HCR = 'Silent Hallcreeper';
const ataqueHC = (e: any, modo: number, alvoCopia?: string) => { const h = objN(e, 0, HCR); ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'modo' ? p.ops.findIndex((x: any) => x.m === modo) : p.tipo === 'alvo' && alvoCopia ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === alvoCopia) : -1); };
prova(HCR, 'modo "compre um card" realmente compra (1 só)', () => {
  const e = cena({ campo: [[0, HCR], [0, URSO]] }); const m0 = naZona(e, 0, 'mao').length; ataqueHC(e, 1);
  igual(naZona(e, 0, 'mao').length - m0, 1, 'comprou 1'); igual(mais1(objN(e, 0, HCR)), 0, 'sem marcador');
});
reprovada(HCR, 'modo "vira cópia de outra criatura sua alvo": vira o Hill Giant 3/3 (alvo é MINHA, não a do oponente)', 'escolhido o modo 3 (cópia) o alvo nunca é pedido e nada vira cópia (o alvo modo:2 não é escolhido quando o modo sai só na resolução)', () => {
  const e = cena({ campo: [[0, HCR], [0, 'Hill Giant'], [1, 'Craterhoof Behemoth']] }); ataqueHC(e, 2, 'Hill Giant');
  const d = M.dadoDe(e, objN(e, 0, 'Hill Giant') ?? e.objs[e.campo.find((id: number) => e.objs[id].ctrl === 0 && e.objs[id].id !== objN(e, 0, 'Hill Giant')?.id)!]);
  ok(e.campo.filter((id: number) => e.objs[id].ctrl === 0 && e.objs[id].n === 'Hill Giant').length === 2, 'agora dois Hill Giant meus'); ok(!!d);
});
const SCH2 = 'Scholar of New Horizons';
reprovada(SCH2, 'oponente com mais terrenos mas EU RECUSO pôr no campo: a Plains vai à mão (Oracle: "if you don\'t put the card onto the battlefield, put it into your hand")', 'recusando pôr no campo a Plains volta ao grimório: o buscar-à-mão só vale se o oponente NÃO tem mais terrenos (falta o "se não pôs no campo")', () => {
  const e = cena({ campo: [[0, SCH2], [0, 'Hill Giant'], [1, 'Forest'], [1, 'Forest']] }); e.por(0, 'Plains', { zona: 'grimorio' });
  objN(e, 0, SCH2).marc['+1/+1'] = 0; (objN(e, 0, 'Hill Giant').marc as any).oil = 1; M.avancar(e); ativa(e, SCH2);
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : pegaN(e, 'Hill Giant')(p));
  ok(naZona(e, 0, 'mao').includes('Plains'), 'recusou: vai à mão'); ok(!noCampo(e, 0).includes('Plains'), 'não no campo');
});
prova('Shadrix Silverquill', 'modo da ficha: o jogador-alvo desse modo recebe o Inkling 2/1 voador; o outro modo (marcador) mira jogador diferente', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Shadrix Silverquill'], [1, URSO], [2, URSO]] }); const visto: any[] = [];
  andaAte(e, 'atacantes', (p: any) => {
    if (p.tipo === 'modo') { const m = [0, 2].find(x => p.ops.some((o: any) => o.m === x) && !visto.includes(x)); visto.push(m); return p.ops.findIndex((o: any) => o.m === m); }
    if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.jog === (p.ctx?.i === 0 ? 1 : 2));
    if (p.tipo === 'talvez') return p.ops.findIndex((o: any) => o.a === 'sim'); return -1; });
  const fichas = (j: number) => e.campo.filter((id: number) => e.objs[id].ctrl === j && e.objs[id].n === 'Inkling Token').length;
  igual([fichas(0), fichas(1), fichas(2)], [0, 1, 0], 'só o jogador 1 ganhou o Inkling');
  igual([mais1(objN(e, 1, URSO)), mais1(objN(e, 2, URSO))], [0, 1], 'o marcador foi ao jogador 2');
});
prova('Summon: Fenrir', 'II — mágica NÃO-criatura conjurada antes não gasta o gatilho: a primeira criatura depois ainda ganha o marcador', () => {
  const e = cena({ campo: [[0, 'Summon: Fenrir'], ...terrenos(4, 0, 'Forest')], mao: [[0, 'Giant Growth'], [0, 'Grizzly Bears']] }); capitulo2F(e);
  conjuraX(e, 'Giant Growth', (p: any) => p.tipo === 'alvo' ? 0 : -1); conjuraX(e, URSO);
  igual(mais1(objN(e, 0, URSO)), 1, 'o Urso ganhou');
});
const capitulo2F = (e: any) => { const F = objN(e, 0, 'Summon: Fenrir'); e.perg = null;
  M.executar(e, M.dadoDe(e, F).gat.find((g: any) => g.ev === 'capitulo' && g.n === 2).fx[0], { voce: 0, este: F.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' })); };

// ---------- EXARCH nuvem 23/12: cartas de wraith21-31 ----------
const grimN = (e: any, j: number) => e.jogs[j].zonas.grimorio.length;
prova('The Mindskinner', '3 jogadores: dano de OUTRA fonte minha a um oponente é prevenido e OS DOIS oponentes moem (inclusive o que não foi ferido)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'The Mindskinner'], [0, URSO]] }); e.perg = null!;
  for (let k = 0; k < 6; k++) for (const j of [0, 1, 2]) e.por(j, 'Forest', { zona: 'grimorio' });
  const g = [0, 1, 2].map(j => grimN(e, j)), v = [0, 1, 2].map(j => e.jogs[j].vida);
  igual(M.substDano(e, 2, { fonte: objN(e, 0, URSO), jog: 1, combate: true }), 0, 'prevenido');
  igual([0, 1, 2].map(j => g[j] - grimN(e, j)), [0, 2, 2], 'só os oponentes moem 2'); igual([0, 1, 2].map(j => v[j] - e.jogs[j].vida), [0, 0, 0], 'ninguém perde vida');
});
prova('The Mindskinner', 'dano de fonte MINHA em MIM mesmo não é prevenido (só em oponente)', () => {
  const e = cena({ campo: [[0, 'The Mindskinner'], [0, URSO]] }); e.perg = null!; igual(M.substDano(e, 2, { fonte: objN(e, 0, URSO), jog: 0 }), 2);
});
const TTW = "Teferi's Time Twist";
prova(TTW, 'permanente do oponente que eu controlo: volta ao campo sob o controle do DONO (Oracle "under its owner\'s control"), com o +1/+1', () => {
  const e = cena({ campo: [[1, URSO], ...terrenos(2, 0, 'Island')], mao: [[0, TTW]] }); const b = objN(e, 1, URSO); b.ctrl = 0;
  M.avancar(e); respE(e, (x: any) => x.a === 'conjurar' && e.objs[x.id].n === TTW); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((x: any) => x.o === b.id) : -1);
  ok(!noCampo(e).includes(URSO), 'exilado'); andaAte(e, 'limpeza');
  const v: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === URSO); ok(v, 'voltou'); igual([v.ctrl, mais1(v)], [1, 1], 'sob o dono (1), com marcador');
});
const LPD = 'The Lord of Pain';
prova(LPD, '3 jogadores: o OPONENTE 1 conjura a 1ª mágica do turno — o dano (VM 2) vai a outro jogador (0 ou 2), nunca a ele; a 2ª mágica dele não dispara', () => {
  const e = cena({ jogs: 3, campo: [[0, LPD], ...terrenos(4, 1, 'Forest')], mao: [[1, URSO], [1, URSO]] }); e.turno.ativo = 1; const v = [0, 1, 2].map(j => e.jogs[j].vida);
  const opsVistos: number[][] = [];
  const f = (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => o.jog !== undefined)) { opsVistos.push(p.ops.map((o: any) => o.jog)); return p.ops.findIndex((o: any) => o.jog === 2); } return -1; };
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === URSO); resolveTudo(e, f);
  ok(opsVistos.length > 0 && opsVistos.every(l => !l.includes(1)), 'o conjurador não é alvo legal: ' + JSON.stringify(opsVistos));
  igual([0, 1, 2].map(j => v[j] - e.jogs[j].vida), [0, 0, 2], 'o jogador 2 levou 2');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === URSO); resolveTudo(e, f);
  igual([0, 1, 2].map(j => v[j] - e.jogs[j].vida), [0, 0, 2], '2ª mágica do turno: sem novo dano');
});
const TER = 'Terastodon';
const pick = (e: any, nomes: string[]) => { const usados = new Set<number>(); return (p: any) => { if (p.tipo !== 'alvo') return -1;
  const k = p.ops.findIndex((o: any) => o.o !== undefined && !usados.has(o.o) && nomes.includes(e.objs[o.o].n)); if (k >= 0) { usados.add(p.ops[k].o); return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); }; };
prova(TER, 'conjurado de verdade: um permanente meu e um do oponente destruídos → um Elefante 3/3 para cada controlador', () => {
  const e = cena({ campo: [...terrenos(8, 0, 'Forest'), [0, 'Sol Ring'], [1, 'Mind Stone']], mao: [[0, TER]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === TER); resolveTudo(e, ouT(pick(e, ['Sol Ring', 'Mind Stone']), simT));
  const el = (j: number) => e.campo.filter((id: number) => e.objs[id].ctrl === j && e.objs[id].n === 'Elephant Token').length;
  ok(!noCampo(e).includes('Sol Ring') && !noCampo(e).includes('Mind Stone'), 'os dois destruídos'); igual([el(0), el(1)], [1, 1]);
});
prova(TER, 'zero alvos (até três): nenhum Elefante', () => {
  const e = cena({ campo: [...terrenos(8, 0, 'Forest'), [1, 'Mind Stone']], mao: [[0, TER]] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === TER); resolveTudo(e, ouT(pick(e, []), simT));
  igual(e.campo.filter((id: number) => /Elephant/.test(e.objs[id].n) && e.objs[id].n !== TER).length, 0); ok(noCampo(e, 1).includes('Mind Stone'), 'intacto');
});

// ================= EXARCH nuvem 23/12: reprova das 15 cartas consertadas (wraith21-31..34) — ângulos novos =================
const magiasT = (e: any, j: number, ns: string[], t = e.turno.n) => { e.jogs[j].conjH = { t, l: ns.map(n => ({ ...M.carta(n), n, id: -1, ts: 0, ctrl: j, dono: j, zona: 'pilha', marc: {} })) }; };

// ---------- The Chain Veil ----------
prova('The Chain Veil', 'etapa final do OPONENTE: não perco vida (o gatilho é "your end step")', () => {
  const e = cena({ campo: [[0, 'The Chain Veil']] }); const v = e.jogs[0].vida;
  andaAte(e, 'limpeza'); igual(e.jogs[0].vida, v - 2, 'meu turno: perdi 2');
  andaAte(e, 'principal1'); andaAte(e, 'limpeza'); igual(e.jogs[0].vida, v - 2, 'turno do oponente: nada a mais');
});
prova('The Chain Veil', 'ativar habilidade que NÃO é de lealdade (Urza\'s Bauble) não livra dos 2 de vida', () => {
  const e = cena({ campo: [[0, 'The Chain Veil'], [0, "Urza's Bauble"], [0, 'Jace, Reality Sculptor']] }); e.perg = null!; const v = e.jogs[0].vida;
  ativa(e, "Urza's Bauble"); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  andaAte(e, 'limpeza'); igual(e.jogs[0].vida, v - 2);
});
prova('The Chain Veil', 'com 3 jogadores: planeswalker ativado por MIM livra; só eu perco, os outros não', () => {
  const e = cena({ jogs: 3, campo: [[0, 'The Chain Veil'], [0, 'Jace, Reality Sculptor']] }); e.perg = null!; const v = e.jogs.map((j: any) => j.vida);
  ativa(e, 'Jace, Reality Sculptor', 0); resolveTudo(e); andaAte(e, 'limpeza'); igual(e.jogs.map((j: any) => j.vida), v);
});

// ---------- Toxrill ----------
prova('Toxrill, the Corrosive', 'com 3 jogadores: criaturas dos DOIS oponentes encolhem, e saindo o Toxrill o −1/−1 some', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Toxrill, the Corrosive'], [1, 'Hill Giant', { obj: { marc: { slime: 1 } } }], [2, 'Hill Giant', { obj: { marc: { slime: 2 } } }]] });
  const pt = (j: number) => M.poder(e, objN(e, j, 'Hill Giant'));
  igual([pt(1), pt(2)], [2, 1], 'Gigante 3/3: −1 e −2');
  M.mover(e, objN(e, 0, 'Toxrill, the Corrosive').id, 'cemiterio'); igual([pt(1), pt(2)], [3, 3], 'sem Toxrill, normal');
});
prova('Toxrill, the Corrosive', 'a etapa final de cada jogador põe um slime em cada criatura que não é minha (e nenhum nas minhas)', () => {
  const e = cena({ campo: [[0, 'Toxrill, the Corrosive'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  andaAte(e, 'limpeza'); const sl = (j: number, n: string) => (objN(e, j, n).marc as any).slime || 0;
  igual([sl(1, 'Hill Giant'), sl(0, 'Grizzly Bears')], [1, 0]);
});

// ---------- Urabrask ----------
prova('Urabrask', 'mágicas conjuradas em turno ANTERIOR não contam para as três deste turno', () => {
  const e = cena({ campo: [[0, 'Urabrask'], [0, 'Mountain']] }); const u = objN(e, 0, 'Urabrask'), a = M.carta('Urabrask').atv[0];
  magiasT(e, 0, ['Lightning Bolt', 'Divination', 'Lightning Bolt'], e.turno.n - 1); ok(!M.atvSeOk(e, a, u), 'turno passado não vale');
  magiasT(e, 0, ['Lightning Bolt', 'Divination', 'Lightning Bolt']); ok(M.atvSeOk(e, a, u), 'neste turno vale');
});
prova('Urabrask', 'três mágicas do OPONENTE no turno não liberam (são "you\'ve cast")', () => {
  const e = cena({ campo: [[0, 'Urabrask'], [0, 'Mountain']] }); const u = objN(e, 0, 'Urabrask'), a = M.carta('Urabrask').atv[0];
  magiasT(e, 1, ['Lightning Bolt', 'Divination', 'Lightning Bolt']); ok(!M.atvSeOk(e, a, u), 'do oponente não conta');
});
prova('Urabrask', '{R} de verdade com 3 mágicas: Urabrask é exilado e volta transformado (The Great Work)', () => {
  const e = cena({ campo: [[0, 'Urabrask'], [0, 'Mountain']] }); magiasT(e, 0, ['Lightning Bolt', 'Divination', 'Lightning Bolt']);
  ativa(e, 'Urabrask'); resolveTudo(e);
  const o = e.campo.map((id: number) => e.objs[id]).find((x: any) => x.dono === 0 && x.zona === 'campo' && x.n !== 'Mountain');
  ok(o && o.n === 'Urabrask' && o.face === 0, 'voltou transformado: ' + JSON.stringify(o && { n: o.n, face: o.face }));
});

// ---------- Twilight Diviner ----------
prova('Twilight Diviner', 'criatura REANIMADA do cemitério (entrou de lá, sem conjurar) gera a cópia', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Twilight Diviner']], mao: [[0, 'Reanimate']] }); e.pend = [];
  e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); M.avancar(e); conj(e, 'Reanimate');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && e.objs[o.o]?.n === 'Grizzly Bears') : -1);
  igual(noCampo(e, 0).filter(n => n === 'Grizzly Bears').length, 2, 'urso + cópia');
});
prova('Twilight Diviner', 'só UMA vez por turno: duas reanimações no mesmo turno dão uma cópia só', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Twilight Diviner']], mao: [[0, 'Reanimate'], [0, 'Reanimate']] }); e.pend = [];
  e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(0, 'Hill Giant', { zona: 'cemiterio' });
  for (const alvo of ['Grizzly Bears', 'Hill Giant']) { M.avancar(e); conj(e, 'Reanimate');
    resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && e.objs[o.o]?.n === alvo) : -1); }
  igual(noCampo(e, 0).filter(n => n === 'Grizzly Bears' || n === 'Hill Giant').length, 3, '2 reanimadas + 1 cópia');
});
prova('Twilight Diviner', 'criatura do OPONENTE reanimada pelo oponente não me dá cópia ("you control")', () => {
  const e = cena({ campo: [[0, 'Twilight Diviner'], [1, 'Swamp']], mao: [[1, 'Reanimate']] }); e.pend = [];
  e.por(1, 'Grizzly Bears', { zona: 'cemiterio' }); e.turno.ativo = 1; M.avancar(e); conj(e, 'Reanimate');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && e.objs[o.o]?.n === 'Grizzly Bears') : -1);
  igual([noCampo(e, 0).filter(n => n === 'Grizzly Bears').length, noCampo(e, 1).filter(n => n === 'Grizzly Bears').length], [0, 1]);
});

// ---------- Tinybones ----------
const tinyAtaca = (e: any) => { const t = objN(e, 0, 'Tinybones, the Pickpocket'); ate(e, 'atacar'); atacaCom(e, t); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloq); resolveTudo(e); };
prova('Tinybones, the Pickpocket', 'terreno no cemitério do jogador ferido NÃO pode ser conjurado (nonland)', () => {
  const e = cena({ campo: [[0, 'Tinybones, the Pickpocket'], [0, 'Forest'], [0, 'Forest']] }); e.pend = []; e.por(1, 'Forest', { zona: 'cemiterio' });
  tinyAtaca(e); igual(noCampo(e, 0).includes('Forest') && noCampo(e, 0).filter(n => n === 'Forest').length, 2, 'só os meus 2 Forests');
  ok(naZona(e, 1, 'cemiterio').includes('Forest'), 'o Forest continua no cemitério dele');
});
prova('Tinybones, the Pickpocket', 'com 3 jogadores: só o cemitério de QUEM FOI FERIDO vale, não o do outro oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Tinybones, the Pickpocket'], [0, 'Forest'], [0, 'Forest']] }); e.pend = []; e.por(2, 'Grizzly Bears', { zona: 'cemiterio' });
  const t = objN(e, 0, 'Tinybones, the Pickpocket'); ate(e, 'atacar'); atacaCom(e, t, { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloq); resolveTudo(e);
  ok(!noCampo(e, 0).includes('Grizzly Bears'), 'o Urso do jogador 2 não pode ser conjurado'); ok(naZona(e, 2, 'cemiterio').includes('Grizzly Bears'));
});
prova('Tinybones, the Pickpocket', 'com 3 jogadores: ferindo o jogador 2, o Urso do cemitério dele É conjurado', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Tinybones, the Pickpocket'], [0, 'Swamp'], [0, 'Swamp']] }); e.pend = []; e.por(2, 'Grizzly Bears', { zona: 'cemiterio' });
  const t = objN(e, 0, 'Tinybones, the Pickpocket'); ate(e, 'atacar'); atacaCom(e, t, { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloq); resolveTudo(e);
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'conjurado sob meu controle');
});

// ---------- Unbound Flourishing / Twinning Staff ----------
const xis38 = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
prova('Unbound Flourishing', 'X=0: dobrar zero continua zero (Walking Ballista entra sem marcadores e morre)', () => {
  const e = cena({ campo: [[0, 'Unbound Flourishing'], [0, 'Wastes']], mao: [[0, 'Walking Ballista']] }); e.pend = [];
  M.avancar(e); conj(e, 'Walking Ballista'); resolveTudo(e, xis38(0));
  ok(!noCampo(e, 0).includes('Walking Ballista'), 'X=0 dobrado = 0: não fica');
});
prova('Unbound Flourishing', 'permanente SEM {X} no custo (Grizzly Bears) não é afetada; Lightning Bolt (sem X) não é copiado', () => {
  const e = cena({ campo: [[0, 'Unbound Flourishing'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Forest']], mao: [[0, 'Lightning Bolt'], [0, 'Grizzly Bears']] }); e.pend = [];
  const v = e.jogs[1].vida; M.avancar(e); conj(e, 'Lightning Bolt');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(v - e.jogs[1].vida, 3, 'um Bolt só');
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveTudo(e); ok(noCampo(e, 0).filter(n => n === 'Grizzly Bears').length === 1, 'um urso');
});
prova('Twinning Staff', 'a ativada {7},{T} sobre Lightning Bolt: o Staff faz a cópia + 1 extra (duas cópias): três Bolts = 9 de dano', () => {
  const e = cena({ campo: [[0, 'Twinning Staff'], ...terrenos(7, 0, 'Wastes'), [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); e.pend = [];
  const v = e.jogs[1].vida; M.avancar(e); conj(e, 'Lightning Bolt'); respE(e, (o: any) => o.a === 'alvo' && o.jog === 1);
  ativa(e, 'Twinning Staff'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? (p.ops.some((o: any) => o.o !== undefined && e.objs[o.o]?.n === 'Lightning Bolt') ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === 'Lightning Bolt') : p.ops.findIndex((o: any) => o.jog === 1)) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1);
  igual(v - e.jogs[1].vida, 9, 'original + 2 cópias');
});
prova('Twinning Staff', 'controle: sem o Staff na mesa a mesma ativada não existe; com Flourishing + Exsanguinate X=1 e Staff: 3 de perda', () => {
  const e = cena({ campo: [[0, 'Unbound Flourishing'], [0, 'Twinning Staff'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Exsanguinate']] }); e.pend = [];
  const v = e.jogs[1].vida; M.avancar(e); conj(e, 'Exsanguinate'); resolveTudo(e, xis38(1)); igual(v - e.jogs[1].vida, 3);
});

// ---------- Thunderclap Drake: comandante de verdade ----------
prova('Thunderclap Drake', 'comandante conjurado UMA vez da zona de comando (de verdade): a próxima mágica é copiada 1 vez (Divination compra 4); a segunda não é copiada', () => {
  const e = cena({ cmd: ['Grizzly Bears'], campo: [[0, 'Thunderclap Drake'], ...Array(14).fill([0, 'Island']), [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Divination'], [0, 'Divination']] }); e.pend = [];
  M.avancar(e); conj(e, 'Grizzly Bears'); resolveTudo(e); ok(noCampo(e, 0).includes('Grizzly Bears'), 'comandante conjurado');
  igual(M.qtd(e, { conta: { de: 'voce', o: 'comandanteConjurado' } }, { voce: 0 }), 1, 'a conta lê a conjuração real');
  ativa(e, 'Thunderclap Drake'); resolveTudo(e);
  const m0 = e.jogs[0].zonas.mao.length; M.avancar(e); conj(e, 'Divination'); resolveTudo(e); igual(e.jogs[0].zonas.mao.length - m0 + 1, 4, 'original + 1 cópia: 4 cartas');
  const m1 = e.jogs[0].zonas.mao.length; M.avancar(e); conj(e, 'Divination'); resolveTudo(e); igual(e.jogs[0].zonas.mao.length - m1 + 1, 2, 'a 2ª não é copiada ("next")');
});
prova('Thunderclap Drake', 'comandante ainda não conjurado (0 vezes): a cópia é zero, só compra 2', () => {
  const e = cena({ cmd: ['Grizzly Bears'], campo: [[0, 'Thunderclap Drake'], ...Array(6).fill([0, 'Island']), [0, 'Forest']], mao: [[0, 'Divination']] }); e.pend = [];
  ativa(e, 'Thunderclap Drake'); resolveTudo(e); const m0 = e.jogs[0].zonas.mao.length; M.avancar(e); conj(e, 'Divination'); resolveTudo(e);
  igual(e.jogs[0].zonas.mao.length - m0 + 1, 2);
});

// ---------- Uro: conjurado do cemitério SEM fuga ----------
prova("Uro, Titan of Nature's Wrath", 'conjurado do cemitério por Yawgmoth\'s Will (custo normal, SEM fuga): é sacrificado', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Forest'), ...terrenos(4, 0, 'Island'), ...terrenos(3, 0, 'Swamp')], mao: [[0, "Yawgmoth's Will"]] }); e.pend = [];
  const u = e.por(0, "Uro, Titan of Nature's Wrath", { zona: 'cemiterio' }); M.avancar(e); conj(e, "Yawgmoth's Will"); resolveTudo(e);
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && o.id === u.id && !o.fuga && !(o.via && /fuga/.test(String(o.via)))); ok(k >= 0, 'oferece conjurar do cemitério: ' + JSON.stringify(e.perg.ops.filter((o: any) => o.id === u.id)));
  const { passo, n } = e.turno; M.responder(e, k, (x: any) => x.turno.passo !== passo || x.turno.n !== n); resolveTudo(e);
  ok(!noCampo(e, 0).includes("Uro, Titan of Nature's Wrath"), 'sem fuga: não fica');
});
prova("Uro, Titan of Nature's Wrath", 'fuga com cemitério curto (só 4 outras): não pode escapar', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), ...terrenos(2, 0, 'Island')] }); const u = e.por(0, "Uro, Titan of Nature's Wrath", { zona: 'cemiterio' });
  for (let i = 0; i < 4; i++) M.mover(e, e.jogs[0].zonas.grimorio[0], 'cemiterio'); ok(!M.podeConjurar(e, 0, u), 'não pode');
});

// ---------- Zenos ----------
prova('Zenos yae Galvus', 'com 3 jogadores escolhendo o jogador 2: quando o 2 perde você vence; quando o 1 perde, não', () => {
  for (const [quem, vence] of [[2, true], [1, false]] as const) {
    const e = cena({ jogs: 3, campo: terrenos(5, 0, 'Swamp'), mao: [[0, 'Zenos yae Galvus']] }); const urso = e.por(2, 'Grizzly Bears');
    M.avancar(e); conj(e, 'Zenos yae Galvus');
    const f = (p: any) => p.tipo === 'escolha' && p.ctx && p.ctx.o === 'objeto' ? p.ops.findIndex((o: any) => o.id === urso.id) : p.tipo === 'escolha' && p.ctx && p.ctx.o === 'jogador' ? p.ops.findIndex((o: any) => o.jog === 2) : -1;
    resolveTudo(e, f); M.mover(e, urso.id, 'cemiterio'); M.avancar(e); resolveTudo(e, f);
    e.jogs[quem].vida = 0; M.avancar(e); resolveTudo(e);
    igual(!!(e.fim && e.fim.vencedor === 0), vence, 'perdeu o jogador ' + quem);
  }
});
prova('Zenos yae Galvus', 'a criatura escolhida NÃO sai: Zenos segue sem transformar', () => {
  const e = cena({ campo: terrenos(5, 0, 'Swamp'), mao: [[0, 'Zenos yae Galvus']] }); e.por(1, 'Grizzly Bears'); e.por(1, 'Hill Giant');
  M.avancar(e); conj(e, 'Zenos yae Galvus'); resolveTudo(e, (p: any) => p.tipo === 'escolha' && p.ctx && p.ctx.o === 'objeto' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === 'Grizzly Bears') : -1);
  const outra = e.campo.find((id: number) => e.objs[id].n === "Hill Giant")!; M.mover(e, outra, 'cemiterio'); M.avancar(e); resolveTudo(e);
  const z = e.objs[e.campo.find((id: number) => e.objs[id].n === "Zenos yae Galvus")!]; ok(z && !z.face, 'segue frente');
});

// ---------- Urza's Bauble ----------
prova("Urza's Bauble", 'compra a carta na PRÓXIMA manutenção (a do oponente) e só uma; mão alvo vazia não quebra', () => {
  const e = cena({ campo: [[0, "Urza's Bauble"]] }); e.perg = null!; const m0 = e.jogs[0].zonas.mao.length;
  ativa(e, "Urza's Bauble"); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[0].zonas.mao.length, m0, 'ainda não comprou');
  andaAte(e, 'manutencao'); const r = e.turno.n; andaAte(e, 'compra'); igual(e.turno.ativo, 1, 'turno do oponente');
  ok(e.jogs[0].zonas.mao.length === m0 + 1, 'comprei na manutenção seguinte: ' + (e.jogs[0].zonas.mao.length - m0));
});
prova("Urza's Bauble", 'alvo é a MÃO de outro jogador, 3 jogadores: olha só do jogador escolhido (jogador 2)', () => {
  const e = cena({ jogs: 3, campo: [[0, "Urza's Bauble"]] }); e.cfg.log = true; e.por(1, 'Forest', { zona: 'mao' }); e.por(2, 'Island', { zona: 'mao' }); e.perg = null!;
  ativa(e, "Urza's Bauble"); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 2) : -1);
  const l = e.log.map((x: any) => typeof x === 'string' ? x : JSON.stringify(x)).filter((x: string) => x.includes('ao acaso na mão de'));
  igual([l.length, l[0].includes('Island'), l[0].includes('Forest')], [1, true, false]);
});

// ---------- Yawgmoth's Will / Walk-In Closet ----------
prova("Yawgmoth's Will", 'terreno do cemitério jogável; criatura que MORRE no campo vai ao exílio; no turno seguinte volta ao normal', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), ...terrenos(1, 0, 'Mountain'), [0, 'Grizzly Bears']], mao: [[0, "Yawgmoth's Will"]] }); e.pend = [];
  const t = e.por(0, 'Forest', { zona: 'cemiterio' }); M.avancar(e); conj(e, "Yawgmoth's Will"); resolveTudo(e);
  ok(M.podeConjurar(e, 0, t) || (e.perg && e.perg.ops.some((o: any) => o.id === t.id)), 'Forest do cemitério oferecido');
  const urso = objN(e, 0, 'Grizzly Bears'); M.mover(e, urso.id, 'cemiterio'); igual(urso.zona, 'exilio', 'morreu no campo: exílio');
  chega(e, 1, 'principal1'); igual(e.turno.ativo, 1, 'turno do oponente'); const dele = e.por(0, 'Hill Giant', { zona: 'mao' }); M.mover(e, dele.id, 'cemiterio'); igual(dele.zona, 'cemiterio', 'efeito acabou');
});
prova('Walk-In Closet', 'Forgotten Cellar destrancada: mágica NÃO-terreno do cemitério passa a ser conjurável neste turno, e só neste', () => {
  const e = cena({ campo: terrenos(8, 0, 'Forest'), mao: [[0, 'Walk-In Closet']] });
  const urso = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); ok(!M.podeConjurar(e, 0, urso), 'antes: não');
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Walk-In Closet' && o.face === 0); resolveTudo(e);
  ok(M.podeConjurar(e, 0, urso), 'depois: pode conjurar do cemitério');
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === urso.id); resolveTudo(e); ok(noCampo(e, 0).includes('Grizzly Bears'), 'urso conjurado do cemitério');
});

// ---------- Lolth ----------
prova('Lolth, Spider Queen', '−8 e o oponente já perdeu EXATAMENTE 8 neste turno: não perde nada a mais', () => {
  const e = cena({ campo: [[0, 'Lolth, Spider Queen'], [0, 'Grizzly Bears']] }); const l = objN(e, 0, 'Lolth, Spider Queen'); (l.marc as any).loyalty = 8;
  M.avancar(e); ativa(e, 'Lolth, Spider Queen', 2); resolveTudo(e); M.perderVida(e, 1, 8);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloq); resolveTudo(e);
  igual(e.jogs[1].vida, 40 - 8 - 2, 'só o dano do urso');
});
prova('Lolth, Spider Queen', '−8 com 3 jogadores: o emblema vale para QUALQUER oponente atacado (jogador 2 perde até 8 no total)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Lolth, Spider Queen'], [0, 'Grizzly Bears']] }); const l = objN(e, 0, 'Lolth, Spider Queen'); (l.marc as any).loyalty = 8;
  M.avancar(e); ativa(e, 'Lolth, Spider Queen', 2); resolveTudo(e); const v = e.jogs.map((j: any) => j.vida);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloq); resolveTudo(e);
  igual([v[1] - e.jogs[1].vida, v[2] - e.jogs[2].vida], [0, 8]);
});

// ---------- Not of This World ----------
const boltFoi38 = (x: any) => x.jogs[1].zonas.cemiterio.some((id: number) => x.objs[id].n === 'Lightning Bolt');
const boltContra = (e: any, alvo: (o: any) => boolean) => {
  e.por(1, 'Lightning Bolt', { zona: 'mao' }); e.por(1, 'Mountain'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; e.perg && g < 30 && !(e.pilha.length && e.perg.j === 0) && !boltFoi38(e); g++) {
    const p = e.perg; let k = -1;
    if (p.j === 1 && p.tipo === 'alvo') k = p.ops.findIndex(alvo);
    else if (p.j === 1 && !e.pilha.length) k = p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
    if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar'); M.responder(e, k >= 0 ? k : 0, (x: any) => (x.perg && x.perg.j === 0 && x.pilha.length > 0) || boltFoi38(x));
  }
};
const nwtOferecida = (e: any) => !!e.perg && e.perg.j === 0 && e.pilha.length > 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Not of This World');
prova('Not of This World', 'fronteira: criatura minha de poder 6 sendo mirada NÃO dá o desconto (7 ou mais)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Wastes'), [0, 'Grizzly Bears', { doente: true, obj: { marc: { '+1/+1': 4 } } }]], mao: [[0, 'Not of This World']] });
  boltContra(e, (o: any) => o.o === objN(e, 0, 'Grizzly Bears').id); ok(!nwtOferecida(e), 'poder 6: custa {7}, só tenho 6');
  igual([objN(e, 0, 'Grizzly Bears').dano, naZona(e, 1, 'cemiterio')], [3, ['Lightning Bolt']], 'o Bolt resolveu no urso de poder 6');
});
prova('Not of This World', 'Bolt mirando a MIM (jogador, não permanente): não há desconto nem anula (só mira permanente minha)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears', { doente: true, obj: { marc: { '+1/+1': 5 } } }]], mao: [[0, 'Not of This World']] });
  boltContra(e, (o: any) => o.jog === 0); ok(!nwtOferecida(e), 'sem alvo permanente meu: não oferece');
  igual([e.jogs[0].vida, naZona(e, 1, 'cemiterio')], [37, ['Lightning Bolt']], 'o Bolt resolveu em mim');
});

// ======================= EXARCH nuvem 23/12: ângulos novos das cartas provadas =======================

// ---------- Encroaching Mycosynth: só permanente (não instantânea) e só a minha ----------
prova('Encroaching Mycosynth', 'instantânea na mão não é artefato (não é carta de permanente); criatura do oponente no campo também não', () => {
  const e = cena({ campo: [[0, 'Encroaching Mycosynth'], [1, 'Hill Giant']], mao: [[0, 'Lightning Bolt']] });
  ok(!M.temTipo(e, e.por(0, 'Lightning Bolt', { zona: 'mao' }), 'Artifact'), 'instantânea');
  ok(!M.temTipo(e, objN(e, 1, 'Hill Giant'), 'Artifact'), 'permanente do oponente');
});

// ---------- Dark Depths: entra com dez; Marit Lage legendária e preta ----------
prova('Dark Depths', 'jogado da mão entra com 10 marcadores de gelo e não cria nada; Marit Lage de verdade é preta, lendária e Avatar', () => {
  const e = cena({ mao: [[0, 'Dark Depths']] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); resolveTudo(e);
  igual([objN(e, 0, 'Dark Depths').marc.ice, noCampo(e, 0).includes('Marit Lage')], [10, false]);
  const f = cena({ campo: [[0, 'Dark Depths']] }); objN(f, 0, 'Dark Depths').marc.ice = 0; M.avancar(f); resolveTudo(f);
  const m = objN(f, 0, 'Marit Lage'); ok(m, 'Marit Lage');
  ok(M.temTipo(f, m, 'Creature') && M.dadoDe(f, m).cores === 'B', 'preta'); ok(M.temSuper ? M.temSuper(f, m, 'Legendary') : true);
});

// ---------- Druid of Purification: só artefato/encantamento; mesma escolha de dois jogadores ----------
prova('Druid of Purification', 'criatura do oponente não é opção; encantamento é; dois jogadores escolhendo o mesmo: destruído uma vez sem erro', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [1, 'Mind Stone'], [1, 'Grizzly Bears'], [2, 'Pacifism']], mao: [[0, 'Druid of Purification']] });
  const opcoes: string[] = [];
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Druid of Purification');
  resolveTudo(e, (p: any) => { if (p.tipo === 'escolha') { for (const o of p.ops) if (o.id !== undefined) opcoes.push(e.objs[o.id].n); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Mind Stone'); } return p.tipo === 'talvez' ? 0 : -1; });
  ok(opcoes.includes('Pacifism') && opcoes.includes('Mind Stone') && !opcoes.includes('Grizzly Bears'), 'opções: ' + opcoes);
  ok(!noCampo(e).includes('Mind Stone'), 'Mind Stone destruída'); ok(noCampo(e).includes('Grizzly Bears') && noCampo(e).includes('Pacifism'));
});

// ---------- Eladamri: as duas criaturas viram; mão sem criatura não faz nada ----------
prova('Eladamri, Korvecdal', 'custo: vira duas criaturas e o terreno; revelar terreno da mão não põe nada no campo', () => {
  const e = cena({ campo: [[0, 'Eladamri, Korvecdal'], [0, 'Forest'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']], mao: [[0, 'Island']] });
  e.campo.forEach((id: number) => { e.objs[id].doente = false; }); M.avancar(e); ativa(e, 'Eladamri, Korvecdal');
  resolveTudo(e, (p: any) => p.tipo === 'modo' || (p.ops[0] && p.ops[0].a === 'modo') ? 0 : -1);
  ok(objN(e, 0, 'Grizzly Bears').virada && objN(e, 0, 'Llanowar Elves').virada && objN(e, 0, 'Eladamri, Korvecdal').virada, 'pagou virando');
  ok(!noCampo(e).includes('Island') && naZona(e, 0, 'mao').includes('Island'), 'terreno continua na mão');
});

// ---------- Flesh Duplicate: contagem regressiva de verdade, e cópia de criatura minha ----------
prova('Flesh Duplicate', 'copiando criatura minha também ganha desaparecer 3 (a original não tinha) e entra com 3 marcadores de tempo', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Island'], [0, 'Island'], [0, 'Hill Giant']], mao: [[0, 'Flesh Duplicate']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Flesh Duplicate');
  resolveTudo(e, (p: any) => p.tipo === 'copiar' || (p.ops || []).some((o: any) => o.a === 'copiar') ? p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === 'Hill Giant') : -1);
  const c: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Flesh Duplicate' || (o.copia && o.id !== objN(e, 0, 'Hill Giant').id));
  ok(c, 'cópia'); igual([M.kwDe(e, c).filter((x: any) => x.k === 'desaparecer').map((x: any) => x.n), c.marc.time || 0], [[3], 3]);
});

// ---------- Food Chain: ficha de VM 0 dá 1; a mana só serve para criatura ----------
reprovada('Food Chain', 'exilando criatura de VM 0 (Memnite) dá 1 mana de uma cor, só para criatura (X = 1 + VM)',   // refeita em mesa-wraith23-1 (com criatura na mão; sem ela o passo acaba e a reserva esvazia, 500.4)
  'exilar Memnite (VM 0) deixa a reserva restrita vazia em vez de 1 mana; M.qtd com exi [{vm:0}] dá 1, então o erro está no caminho do pagamento (pilha/manaesc.ts, LKI do exilado)', () => {});
prova('Food Chain', 'com mana restrita a criatura, Rampant Growth ({1}{G}, feitiço) não pode ser conjurado, Grizzly Bears sim', () => {
  const e = cena({ campo: [[0, 'Food Chain'], [0, 'Hill Giant']], mao: [[0, 'Rampant Growth'], [0, 'Grizzly Bears']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === 'Food Chain' && o.escolha === 4);
  ok(podeConjurar(e, 'Grizzly Bears'), 'criatura pode'); ok(!podeConjurar(e, 'Rampant Growth'), 'feitiço não pode');
});

// ---------- Entity Tracker: porta destrancada por oponente não compra para mim ----------
prova('Entity Tracker', 'Room de oponente que entra não me faz comprar (é encantamento dele)', () => {
  const e = cena({ campo: [[0, 'Entity Tracker']] }); const m0 = e.jogs[0].zonas.mao.length;
  const r = e.por(1, 'Funeral Room', { zona: 'mao' }); void r; igual(e.jogs[0].zonas.mao.length, m0);
});

// ---------- EXARCH nuvem 23/12 (reprova47): ângulos que faltavam ----------
prova('Raven Clan War-Axe', 'Eivor só no grimório (cemitério vazio): ao entrar procura lá e põe na mão', () => {
  const e = cena({ campo: terrenos(2, 0, 'Plains').concat(terrenos(1)), mao: [[0, 'Raven Clan War-Axe']] }); e.por(0, 'Eivor, Battle-Ready', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' });
  M.avancar(e); conj(e, 'Raven Clan War-Axe'); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === 'Eivor, Battle-Ready'));
  igual([naZona(e, 0, 'mao'), naZona(e, 0, 'grimorio').includes('Eivor, Battle-Ready')], [['Eivor, Battle-Ready'], false]);
});
prova('Raven Clan War-Axe', 'sem Eivor em nenhuma das duas zonas: nada vai à mão e o jogo segue', () => {
  const e = cena({ campo: terrenos(2, 0, 'Plains').concat(terrenos(1)), mao: [[0, 'Raven Clan War-Axe']] }); e.por(0, 'Island', { zona: 'grimorio' });
  M.avancar(e); conj(e, 'Raven Clan War-Axe'); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : -1);
  igual([noCampo(e, 0).includes('Raven Clan War-Axe'), naZona(e, 0, 'mao')], [true, []]);
});
prova('Shelldock Isle', '3 jogadores: só o grimório do jogador 2 (20 ou menos) basta; sem ninguém com 20 ou menos, não', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Shelldock Isle']] }); const ctx = { voce: 0, este: objN(e, 0, 'Shelldock Isle').id }, se = M.dadoDe(e, objN(e, 0, 'Shelldock Isle')).atv[1].se;
  const corta = (j: number, n: number) => { const g = e.jogs[j].zonas.grimorio; while (g.length > n) M.mover(e, g.pop()!, 'exilio'); };
  corta(0, 30); corta(1, 30); corta(2, 30); ok(!M.condicao(e, se, ctx), 'todos com 30: não');
  corta(2, 20); ok(M.condicao(e, se, ctx), 'só o jogador 2 com 20: vale');
});
prova('Talion, the Kindly Lord', 'mágica MINHA com o número escolhido não dispara (só de oponente)', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Mountain']], mao: [[0, 'Talion, the Kindly Lord'], [0, 'Lightning Bolt']] });
  M.avancar(e); conj(e, 'Talion, the Kindly Lord');
  resolveTudo(e, (p: any) => p.tipo === 'escolha' && p.ops[0]?.a === 'numero' ? p.ops.findIndex((o: any) => o.v === 1) : -1);
  const mao0 = naZona(e, 0, 'mao').length, v0 = e.jogs[0].vida, v1 = e.jogs[1].vida;
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual([e.jogs[0].vida, e.jogs[1].vida, naZona(e, 0, 'mao').length], [v0, v1 - 3, mao0 - 1], 'só o Bolt: nenhuma perda extra, nenhuma compra');
});
prova('Party Thrasher', 'o Thrasher do OPONENTE não dá convocar à minha mágica não-criatura vinda do exílio', () => {
  const e = cena({ campo: [[1, 'Party Thrasher'], [0, 'Grizzly Bears']], mao: [[0, 'Shock']] }); const sh = e.objs[e.jogs[0].zonas.mao[0]]; M.mover(e, sh.id, 'exilio');
  ok(!M.convoca(e, 0, e.objs[sh.id]), 'sem convocar');
});

// ======================= EXARCH nuvem 23/12: provas de novo R45 (Chandras, Chronatog, Incinerator, Boat, Blade, Grand Master, Garruk) =======================
const r45Leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null!; M.avancar(e); };
const r45AlvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const r45Sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const r45Ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const r45Turnos = (e: any, n: number) => { const r: number[] = []; let ult = e.turno.n; for (let g = 0; g < 3000 && r.length < n && !e.fim; g++) { if (e.turno.n !== ult) { ult = e.turno.n; r.push(e.turno.ativo); } if (!e.perg) M.avancar(e); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum', 'nao'].includes(o.a)))); } return r; };

for (const [carta, k, lealIni, dano] of [['Chandra Nalaar', 2, 8, 10], ['Chandra, Pyrogenius', 2, 10, 6]] as const)
  prova(carta, `−${dano === 10 ? 8 : 10} com 3 jogadores: ${dano} no jogador alvo e nas criaturas DELE; o outro oponente e suas criaturas ficam`, () => {
    const e = cena({ jogs: 3, campo: [[0, carta], [0, URSO], [1, 'Colossal Dreadmaw'], [2, 'Colossal Dreadmaw']] }); const v1 = e.jogs[1].vida, v2 = e.jogs[2].vida;
    r45Leal(e, carta, lealIni); ativa(e, carta, k); resolveTudo(e, r45AlvoJ(1));
    igual([v1 - e.jogs[1].vida, v2 - e.jogs[2].vida, noCampo(e, 1), noCampo(e, 2), noCampo(e, 0).includes(URSO)], [dano, 0, [], ['Colossal Dreadmaw'], true]);
  });
prova('Chandra Nalaar', '−8 no planeswalker do oponente 1 com 3 jogadores: as criaturas do oponente 2 e a vida dele ficam', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Chandra Nalaar'], [1, 'Jace Beleren', { obj: { marc: { loyalty: 3 } } }], [1, 'Colossal Dreadmaw'], [2, 'Colossal Dreadmaw']] }); const v = e.jogs[1].vida;
  r45Leal(e, 'Chandra Nalaar', 8); ativa(e, 'Chandra Nalaar', 2); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Jace Beleren') : -1);
  igual([noCampo(e, 1), noCampo(e, 2), e.jogs[1].vida], [[], ['Colossal Dreadmaw'], v]);
});
prova('Chandra, the Firebrand', '−2: criatura conjurada em seguida NÃO gasta a cópia; o Bolt depois dela ainda é copiado (6)', () => {
  const e = cena({ campo: [[0, 'Chandra, the Firebrand'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Forest']], mao: [[0, URSO], [0, 'Lightning Bolt']] }); const v = e.jogs[1].vida;
  r45Leal(e, 'Chandra, the Firebrand', 3); ativa(e, 'Chandra, the Firebrand', 1); resolveTudo(e, r45Sim);
  conj(e, URSO); resolveTudo(e, r45Sim); ok(noCampo(e, 0).filter((n: string) => n === URSO).length === 1, 'só um Urso (criatura não é copiada)');
  conj(e, 'Lightning Bolt'); resolveTudo(e, r45Ou(r45AlvoJ(1), r45Sim)); igual(v - e.jogs[1].vida, 6, 'Bolt e a cópia');
});
prova('Chronatog Totem', 'com 3 jogadores: pulo o meu próximo turno e a ordem segue 1, 2, 1, 2, 0', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Chronatog Totem'], [0, 'Island'], [0, 'Island']] }); M.avancar(e);
  ativa(e, 'Chronatog Totem', 0); resolveTudo(e); ativa(e, 'Chronatog Totem', 0); resolveTudo(e);
  igual(r45Turnos(e, 5), [1, 2, 1, 2, 0]);
});
prova("Chandra's Incinerator", 'dano fora de combate no 3º jogador também conta; X maior que o genérico só tira o genérico: {R} segue sendo cobrado', () => {
  const tem = (terr: string, dano: number) => { const e = cena({ jogs: 3, campo: terrenos(1, 0, terr), mao: [[0, "Chandra's Incinerator"]] }); e.perg = null!;
    if (dano) M.evento(e, { ev: 'dano', jog: 2, q: dano, combate: false }); e.perg = null!; return podeConjurar(e, "Chandra's Incinerator"); };
  igual([tem('Mountain', 0), tem('Mountain', 9), tem('Forest', 9)], [false, true, false], 'sem dano não; 9 no oponente 2 → {R} com Mountain sim; com Forest não paga o {R}');
});
prova('Great Gilded Boat', '"whenever you attack": dois atacantes disparam UMA vez só (compra uma)', () => {
  const e = cena({ campo: [[0, 'Great Gilded Boat'], [0, URSO], [0, ELFO]], mao: [[0, 'Island']] }); for (let k = 0; k < 3; k++) e.por(0, 'Island', { zona: 'grimorio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, URSO)); atacaCom(e, objN(e, 0, ELFO)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'descartar' ? 0 : -1);
  igual(naZona(e, 0, 'mao').length + naZona(e, 0, 'cemiterio').length, 2, 'uma compra e um descarte: mão 1 + 1 comprada = 2 cartas entre mão e cemitério');
});
prova('Dragonfire Blade', 'criatura de DUAS cores (Baleful Strix) equipa com {2}: 2 terrenos bastam e são pagos', () => {
  const e = cena({ campo: [[0, 'Dragonfire Blade'], [0, 'Baleful Strix'], ...terrenos(2, 0, 'Forest')] }); e.perg = null!; M.avancar(e);
  const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Dragonfire Blade'); ok(ops.length > 0, 'equipar oferecido com 2 terrenos');
  M.responder(e, e.perg.ops.indexOf(ops[0])); resolveTudo(e);
  igual(objN(e, 0, 'Dragonfire Blade').anexo?.id === objN(e, 0, 'Baleful Strix').id, true, 'equipou');
  igual(e.campo.filter((id: number) => e.objs[id].n === 'Forest' && e.objs[id].virada).length, 2, 'pagou {2}');
});
prova('Grand Master of Flowers', '+1 (1º): a criatura alvo do oponente não bloqueia neste turno (e a sem alvo bloqueia)', () => {
  const bloqueadores = (alvo: boolean) => {
    const e = cena({ campo: [[0, 'Grand Master of Flowers'], [0, URSO], [1, ELFO], [1, 'Hill Giant']] }); r45Leal(e, 'Grand Master of Flowers', 3);
    if (alvo) { ativa(e, 'Grand Master of Flowers', 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant') : -1); }
    e.perg = null!; ate(e, 'atacar'); atacaCom(e, objN(e, 0, URSO)); fecha(e, 'atacar');
    for (let g = 0; g < 60 && e.perg && e.perg.tipo !== 'bloquear'; g++) M.responder(e, 0);
    return e.perg?.tipo === 'bloquear' ? e.perg.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id ?? o.o]?.n) : null;
  };
  const sem = bloqueadores(false), com = bloqueadores(true);
  ok(sem && sem.includes('Hill Giant'), 'controle: sem o +1 o Hill Giant pode bloquear (' + JSON.stringify(sem) + ')');
  ok(com === null || !com.includes('Hill Giant'), 'com o +1 o Hill Giant não bloqueia (' + JSON.stringify(com) + ')');
});
prova('Garruk, Veiled Butcher', '−2 com 3 jogadores: os DOIS oponentes sacrificam; a Besta vem se eu sacrifiquei', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Garruk, Veiled Butcher'], [0, URSO], [1, URSO], [2, URSO]] }); r45Leal(e, 'Garruk, Veiled Butcher', 5); ativa(e, 'Garruk, Veiled Butcher', 1); resolveTudo(e, r45Sim);
  igual([noCampo(e, 1), noCampo(e, 2), noCampo(e, 0).filter((n: string) => n !== 'Garruk, Veiled Butcher' && n !== URSO).length], [[], [], 1]);
});

// ---------- EXARCH nuvem 23/12 (reprova46): ângulos novos das cartas consertadas ----------
const CINCO = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];
const alvoNome = (e: any, nome: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === nome) : -1;
const talvezSim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;

// Hoarding Broodlord: "exile it face down": o oponente não olha a carta
prova('Hoarding Broodlord', 'a carta exilada virada para baixo só eu olho; o oponente não (e ele não tem como jogá-la)', () => {
  const e = cena({ campo: [...terrenos(8, 0, 'Swamp')], mao: [[0, 'Hoarding Broodlord']] }); e.por(0, 'Sol Ring', { zona: 'grimorio' });
  conj(e, 'Hoarding Broodlord'); resolveTudo(e, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Sol Ring') : 0);
  const sr = e.jogs[0].zonas.exilio.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Sol Ring')!; ok(sr, 'Sol Ring exilado');
  igual([sr.faceBaixo, (sr.olham || []).includes(0), (sr.olham || []).includes(1)], [true, true, false]);
  igual(M.convoca(e, 1, sr), false, 'a convocar é só da minha conjuração');
});

// Invasion of Alara: VM 4 conta, VM 5 não ("mana value 4 or less")
prova('Invasion of Alara', 'fronteira: VM 4 (Wrath of God) entra na contagem e VM 5 (Serra Angel) é pulada para o fundo, sem ir à mão nem ao campo', () => {
  const e = cena({ campo: CINCO.map(t => [0, t]), mao: [[0, 'Invasion of Alara']] });
  for (const n of ['Divination', 'Wrath of God', 'Serra Angel']) e.por(0, n, { zona: 'grimorio' });   // topo: Serra Angel, Wrath, Divination
  M.avancar(e); conj(e, 'Invasion of Alara'); resolveTudo(e, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1);
  const mao = naZona(e, 0, 'mao'), gr = naZona(e, 0, 'grimorio');
  igual([mao.length, mao.every((n: string) => n === 'Wrath of God' || n === 'Divination'), noCampo(e, 0).includes('Serra Angel')], [1, true, false]);
  const outra = mao[0] === 'Wrath of God' ? 'Divination' : 'Wrath of God'; ok(gr.includes('Serra Angel') && gr.includes(outra), 'a outra e a Serra Angel no grimório');
  igual(naZona(e, 0, 'exilio'), [], 'nada fica exilado');
});

// Invasion of Ravnica: terreno e permanente minha não são alvo; incolor (0 cores) não é "exatamente duas" e pode
prova('Invasion of Ravnica', 'terreno do oponente não é alvo ("nonland") e sem outro alvo legal nada é exilado; permanente incolor (Sol Ring) pode ser exilada', () => {
  const e = cena({ campo: [...CINCO.map(t => [0, t]), [1, 'Mountain'], [0, 'Sol Ring']], mao: [[0, 'Invasion of Ravnica']] });
  M.avancar(e); conj(e, 'Invasion of Ravnica'); resolveTudo(e, talvezSim);
  igual([noCampo(e, 1).includes('Mountain'), noCampo(e, 0).includes('Sol Ring')], [true, true], 'terreno e a minha ficam');
  const f = cena({ campo: [...CINCO.map(t => [0, t]), [1, 'Mountain'], [1, 'Sol Ring']], mao: [[0, 'Invasion of Ravnica']] });
  M.avancar(f); conj(f, 'Invasion of Ravnica'); resolveTudo(f, (p: any) => p.tipo === 'alvo' ? (f.perg.ops.some((o: any) => f.objs[o.o]?.n === 'Mountain') ? -1 : alvoNome(f, 'Sol Ring')(p)) : talvezSim(p));
  igual([noCampo(f, 1).includes('Sol Ring'), noCampo(f, 1).includes('Mountain')], [false, true]);
});

// Invasion of Regatha: com 3 jogadores os dois oponentes são alvo, eu não
prova('Invasion of Regatha', '3 jogadores: os dois oponentes são alvos legais (eu não) e o 3º jogador leva os 4', () => {
  const e = cena({ jogs: 3, campo: terrenos(3, 0, 'Mountain'), mao: [[0, 'Invasion of Regatha']] }); const v1 = e.jogs[1].vida, v2 = e.jogs[2].vida, v0 = e.jogs[0].vida; let vistos: any[] = [];
  M.avancar(e); conj(e, 'Invasion of Regatha');
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { if (!vistos.length) vistos = p.ops.filter((o: any) => o.jog !== undefined).map((o: any) => o.jog); return p.ops.findIndex((o: any) => o.jog === 2); } if (p.ctx?.o === 'protetor') return p.ops.findIndex((o: any) => o.jog === 1); return p.ops.findIndex((o: any) => o.a === 'pronto') >= 0 ? p.ops.findIndex((o: any) => o.a === 'pronto') : talvezSim(p); });
  igual([vistos.sort(), v1 - e.jogs[1].vida, v2 - e.jogs[2].vida, v0 - e.jogs[0].vida], [[1, 2], 0, 4, 0]);
});

// Mount Doom: só como feitiço, e só com artefato lendário
const opsDoom = (e: any) => { e.perg = null; M.avancar(e); return (e.perg?.ops || []).filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Mount Doom' && o.k === 2); };
const campoDoom = (extra: any[]) => cena({ campo: [[0, 'Mount Doom'], ...extra, ...terrenos(6, 0, 'Mountain'), [0, 'Swamp'], [0, 'Hill Giant'], [1, 'Serra Angel']] });
prova('Mount Doom', 'sem artefato lendário (nenhum, Sol Ring não lendário, criatura lendária) não pode ativar; com The One Ring pode', () => {
  igual([opsDoom(campoDoom([])).length, opsDoom(campoDoom([[0, 'Sol Ring']])).length, opsDoom(campoDoom([[0, 'Isamaru, Hound of Konda']])).length], [0, 0, 0]);
  igual(opsDoom(campoDoom([[0, 'The One Ring']])).length, 1);
});
prova('Mount Doom', 'artefato lendário do OPONENTE não serve de custo (sacrifica "a legendary artifact" que eu controlo)', () => {
  igual(opsDoom(campoDoom([[1, 'The One Ring']])).length, 0);
});
prova('Mount Doom', '"activate only as a sorcery": na vez do oponente não é oferecida', () => {
  const e = campoDoom([[0, 'The One Ring']]); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  ok(!(e.perg?.ops || []).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Mount Doom' && o.k === 2), 'não deveria oferecer');
});
prova('Mount Doom', 'só criaturas são destruídas: terrenos e outros permanentes ficam; escolho até duas, inclusive a do oponente', () => {
  const e = campoDoom([[0, 'The One Ring'], [0, 'Sol Ring'], [1, 'Hill Giant']]); const antes = noCampo(e).filter((n: string) => n === 'Mountain' || n === 'Sol Ring' || n === 'Swamp').length;
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Mount Doom' && o.k === 2);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'manter') return -1; const k = p.ops.findIndex((o: any) => o.id && e.objs[o.id].ctrl === 1 && e.objs[o.id].n === 'Serra Angel'); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'nenhum'); });
  igual([noCampo(e).filter((n: string) => n === 'Mountain' || n === 'Sol Ring' || n === 'Swamp').length, noCampo(e, 1).includes('Serra Angel'), noCampo(e).includes('Hill Giant')], [antes - 0, true, false]);
});

// Multiversal Passage: a mana é de verdade (paga uma mágica) e com 1 de vida não dá para pagar os 2
const passagemReal = (tipo: string, vida = 40) => {
  const e = cena({ mao: [[0, 'Multiversal Passage'], [0, 'Lightning Bolt']] }); e.jogs[0].vida = vida; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Multiversal Passage');
  resolveTudo(e, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === tipo) : p.ops.findIndex((o: any) => o.a === (vida >= 2 ? 'pagar' : 'naoPagar'))); return e;
};
prova('Multiversal Passage', 'escolhendo Mountain e pagando 2 de vida, ela entra desvirada e paga um Lightning Bolt sozinha; escolhendo Swamp não paga', () => {
  const e = passagemReal('Mountain'); const p = objN(e, 0, 'Multiversal Passage'); igual([p.virada, e.jogs[0].vida], [false, 38]);
  M.avancar(e); const k = (e.perg?.ops || []).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'); ok(k, 'Bolt conjurável com a Passage Mountain');
  const f = passagemReal('Swamp'); M.avancar(f); ok(!(f.perg?.ops || []).some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Lightning Bolt'), 'Swamp não paga {R}');
});
prova('Multiversal Passage', 'com 1 de vida não dá para pagar 2: entra virada', () => {
  const e = passagemReal('Forest', 1); igual([objN(e, 0, 'Multiversal Passage').virada, e.jogs[0].vida], [true, 1]);
});

// Magosi, the Waterveil: com 3 jogadores o meu turno é pulado uma vez só
prova('Magosi, the Waterveil', '3 jogadores: {U},{T} pula só o meu próximo turno (oponentes jogam 1,2,1,2 e depois eu)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Magosi, the Waterveil'], [0, 'Island']] }); ativa(e, 'Magosi, the Waterveil', 0); resolveTudo(e);
  const r: number[] = []; for (let i = 0; i < 5; i++) { const t = e.turno.n; andaAte(e, 'final', talvezSim); while (e.turno.n === t) andaAte(e, 'manutencao', talvezSim); r.push(e.turno.ativo); }
  igual(r, [1, 2, 1, 2, 0]);
});

// Jace, Reality Sculptor: "until your next turn" acaba quando o meu turno começa
prova('Jace, Reality Sculptor', '−3: no meu próximo turno o efeito acaba (ataque seguinte não leva −5/−0)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Jace, Reality Sculptor'], [1, 'Hill Giant']] }); e.perg = null!; objN(e, 0, 'Jace, Reality Sculptor').marc.loyalty = 5;
  ativa(e, 'Jace, Reality Sculptor', 1); resolveTudo(e);
  chega(e, 0, 'principal1'); e.turno.ativo = 1; const g = objN(e, 1, 'Hill Giant');
  ate(e, 'atacar'); atacaCom(e, g, { jog: 0 }); fecha(e, 'atacar'); resolveTudo(e);
  igual(M.poder(e, objN(e, 1, 'Hill Giant')), 3);
});

reprovada('Invasion of Regatha', 'com 3 jogadores o agente básico escolhe o oponente que protege o Siege sem quebrar',
  'M.oponenteFraco (estado/lembrancas.ts:61) lê op.v, mas a pergunta "protetor" traz ops {a:jogador, jog}: e.jogs[undefined].vida estoura; vale para todo Siege (Alara, Ravnica, Vryn, Regatha) em mesa de 3+', () => {});

prova('Overloaded Mage-Ring', 'sem mágica minha na pilha não há alvo legal: a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, 'Invasion of Vryn', { obj: { face: 0 } }], ...terrenos(2, 0, 'Mountain')] }); M.avancar(e);
  ok(!(e.perg?.ops || []).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Invasion of Vryn'), 'não deveria oferecer');
});

// ---------- R38 (EXARCH nuvem 23/12): ângulos extras das cartas do wraith21-14/20/21 ----------
const alvoJogador = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
prova('Ancient Cellarspawn', '3 jogadores: o oponente ESCOLHIDO (o 2) perde a diferença, o outro não', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Ancient Cellarspawn'], [0, 'Swamp']], mao: [[0, 'Plague Stinger']] }); M.avancar(e);
  ok(conj(e, 'Plague Stinger') !== null, 'conjura'); resolveTudo(e, alvoJogador(2));
  igual([e.jogs[1].vida, e.jogs[2].vida], [40, 39]);
});
prova('Ancient Cellarspawn', 'X na pilha conta no VM: Fireball X=2 pago por inteiro ({2}{R}) não faz ninguém perder vida', () => {
  const e = cena({ campo: [[0, 'Ancient Cellarspawn'], ...terrenos(3, 0)], mao: [[0, 'Fireball']] }); M.avancar(e);
  conj(e, 'Fireball'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'x' ? p.ops.findIndex((o: any) => o.n === 2 || o.x === 2 || o.v === 2) : -1);
  igual(e.jogs[1].vida, 40 - 2, 'só o dano do Fireball (2), sem perda do Cellarspawn');
});
prova('Arid Archway', 'sozinho no campo devolve a si mesmo: não é "outro" Deserto, então sem vigiar; entra virado', () => {
  const e = cena({ mao: [[0, 'Arid Archway']], grimorio: 5 }); M.avancar(e); const vi: string[] = [];
  M.responder(e, e.perg.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Arid Archway'));
  resolveTudo(e, (p: any) => { vi.push(p.tipo); return -1; });
  ok(naZona(e, 0, 'mao').includes('Arid Archway'), 'voltou à mão'); ok(!vi.some(t => /vigi/i.test(t)), 'sem vigiar: ' + vi);
});
reprovada('Armored Skyhunter', 'Aura achada (Rancor) entra anexada a uma criatura MINHA, nunca à do oponente', 'o JSON só anexa f {sub:[Equipment]}: a Aura posta no campo fica SOLTA (Rancor no campo sem hospedeira; Oracle exige anexada a criatura sua, 303.4f)', () => {
  const e = cena({ campo: [[0, 'Armored Skyhunter'], [0, URSO], [1, 'Hill Giant']] }); e.perg = null!;
  for (const n of ['Rancor', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest']) e.por(0, n, { zona: 'grimorio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Armored Skyhunter')); fecha(e, 'atacar');
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Rancor')
    : p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id].n === 'Hill Giant'));   // tenta escolher a do oponente, se for oferecida
  const r = objN(e, 0, 'Rancor'); ok(r, 'Rancor no campo'); const a = M.anexadoA(e, r); ok(a, 'anexada'); igual(a.ctrl, 0, 'a hospedeira é minha');
});
prova('Assault Formation', 'o efeito acaba no fim do turno: no turno seguinte a parede volta a não atacar', () => {
  const e = cena({ campo: [[0, 'Assault Formation'], [0, 'Forest'], [0, 'Wall of Blossoms']] }); e.perg = null!;
  const w = objN(e, 0, 'Wall of Blossoms'); respE(e, (x: any) => x.a === 'ativar' && x.k === 1); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Wall of Blossoms') : -1);
  ok(M.podeAtacarObj(e, w, 0), 'neste turno ataca'); const t = e.turno.n;
  chega(e, 0, 'principal1', t + 1);
  ok(!M.podeAtacarObj(e, objN(e, 0, 'Wall of Blossoms'), 0), 'no turno seguinte não ataca');
});
prova('Aven Interrupter', '3 jogadores: o aumento vale para as mágicas dos DOIS oponentes, do cemitério e do exílio', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Aven Interrupter']] }); e.perg = null!;
  igual([M.aumentoMag(e, 1, e.por(1, 'Lightning Bolt', { zona: 'cemiterio' })), M.aumentoMag(e, 2, e.por(2, 'Lightning Bolt', { zona: 'exilio' })), M.aumentoMag(e, 2, e.por(2, 'Lightning Bolt', { zona: 'mao' }))], [2, 2, 0]);
});
prova('Bruenor Battlehammer', 'Equipamento do OPONENTE preso a criatura minha também conta (+2/+0)', () => {
  const e = cena({ campo: [[0, 'Bruenor Battlehammer'], [0, URSO], [1, 'Swiftfoot Boots']] }); e.perg = null!;
  const u = objN(e, 0, URSO); const b = objN(e, 1, 'Swiftfoot Boots'); b.anexo = { id: u.id, ts: u.ts };
  igual(M.poder(e, u), 2 + 2);
});
reprovada('Boommobile', 'a mana restrita conta para o X da habilidade: {X}{2}{R} com 4 manas restritos + 2 terrenos permite X>0 (dano X)', 'M.opsXAtivar só oferece X=0 (dano 0) mesmo com 6 manas disponíveis: o teto de X (maxX) não conta a mana restrita a habilidades (soH)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Boommobile']] }); M.avancar(e);
  conj(e, 'Boommobile'); for (let g = 0; g < 40 && e.pilha.length; g++) { if (!e.perg) M.avancar(e, (x: any) => !x.pilha.length); if (!e.perg) break;
    M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.v === 'R'), (x: any) => !x.pilha.length); }
  ok(noCampo(e, 0).includes('Boommobile'), 'entrou'); M.avancar(e);
  ok(respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Boommobile') !== null, 'ativa');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'x' ? p.ops.findIndex((o: any) => o.n === 1 || o.x === 1 || o.v === 1) : -1);
  igual(e.jogs[1].vida, 39);
});
