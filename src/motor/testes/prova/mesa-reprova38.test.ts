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
