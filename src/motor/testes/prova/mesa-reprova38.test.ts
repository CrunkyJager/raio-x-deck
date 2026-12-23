// src/motor/testes/prova/mesa-reprova38.test.ts — EXARCH nuvem 23/12: ângulos que faltavam nas cartas consertadas (R38).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, naZona, noCampo, objN, terrenos, resolveTudo, ativa, conj, ate, atacaCom, fecha, andaAte, respE } from './ajuda';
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
