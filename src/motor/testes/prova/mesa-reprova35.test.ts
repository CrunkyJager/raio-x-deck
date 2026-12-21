// src/motor/testes/prova/mesa-reprova35.test.ts — EXARCH nuvem 21/12: ângulos que faltavam nas cartas consertadas (R35).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, mana, resolveTudo, naZona, noCampo, objN, terrenos, conj, andaAte, ate, atacaCom, fecha, respE } from './ajuda';

const A: any = [0, 'Ornithopter'];
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const tem = (e: any, n: string, k: string, j = 1) => M.kwDe(e, objN(e, j, n)).some((x: any) => x.k === k);
/** anda (passando prioridade, agente básico nas perguntas) até o passo do jogador; devolve o que `ler` viu ao chegar */
const chega = (e: any, j: number, passo: string, ler: (x: any) => any = () => true) => { let visto: any; const para = (x: any) => x.turno.ativo === j && x.turno.passo === passo && !!(visto = ler(x));
  for (let g = 0; g < 400 && !visto && !e.fim; g++) { if (!e.perg) { M.avancar(e, para); continue; } if (visto) break; const p = e.perg;
    M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p), para); } return visto; };
const escolheAlvo = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;

// ---------- Urborg / Hammerheim: "until end of turn" ----------
prova('Urborg', 'a perda do primeiro ataque acaba no fim do turno (volta no turno seguinte)', () => {
  const e = cena({ campo: [[0, 'Urborg'], [1, 'White Knight']] }); ativa(e, 'Urborg', 0);
  resolveTudo(e, ou((p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 0) : -1, escolheAlvo(e, 'White Knight')));
  ok(!tem(e, 'White Knight', 'primeiroAtaque'), 'perdeu agora');
  chega(e, 1, 'principal1'); ok(tem(e, 'White Knight', 'primeiroAtaque'), 'voltou no turno seguinte');
});
prova('Hammerheim', 'tira a caminhada só até o fim do turno e vale para criatura minha também (alvo qualquer)', () => {
  const e = cena({ campo: [[0, 'Hammerheim'], [1, 'Cold-Eyed Selkie']] }); ativa(e, 'Hammerheim', 0); resolveTudo(e, escolheAlvo(e, 'Cold-Eyed Selkie'));
  ok(!tem(e, 'Cold-Eyed Selkie', 'caminhadaTerreno'), 'perdeu');
  chega(e, 1, 'principal1'); ok(tem(e, 'Cold-Eyed Selkie', 'caminhadaTerreno'), 'voltou');
});

// ---------- Mu Yanling: "until your next turn" (inclui o turno do oponente; acaba quando o MEU turno começa) ----------
prova('Mu Yanling, Sky Dancer', '+2: o efeito segue no turno do oponente e acaba no começo do meu próximo turno', () => {
  const e = cena({ campo: [[0, 'Mu Yanling, Sky Dancer'], [1, 'Serra Angel']] }); ativa(e, 'Mu Yanling, Sky Dancer', 0); resolveTudo(e, escolheAlvo(e, 'Serra Angel'));
  chega(e, 1, 'principal1'); ok(!tem(e, 'Serra Angel', 'voar'), 'no turno do oponente segue sem voar'); igual(M.poder(e, objN(e, 1, 'Serra Angel')), 2);
  chega(e, 0, 'principal1'); ok(tem(e, 'Serra Angel', 'voar'), 'voltou a voar'); igual(M.poder(e, objN(e, 1, 'Serra Angel')), 4);
});
prova('Mu Yanling, Sky Dancer', '+2 com "até uma" criatura: pode ativar sem alvo (lealdade sobe)', () => {
  const e = cena({ campo: [[0, 'Mu Yanling, Sky Dancer']] }); ativa(e, 'Mu Yanling, Sky Dancer', 0); resolveTudo(e);
  igual(objN(e, 0, 'Mu Yanling, Sky Dancer').marc.loyalty, 4);
});

// ---------- Marina Vendrell's Grimoire: perde 3 de vida com 2 cartas ----------
prova("Marina Vendrell's Grimoire", 'perder 3 de vida com 2 cartas na mão: descarta as 2 e, sem cartas, perde o jogo', () => {
  const e = cena({ campo: [[0, "Marina Vendrell's Grimoire"]], mao: [[0, 'Grizzly Bears'], [0, 'Forest']] }); M.perderVida(e, 0, 3); e.perg = null!; M.avancar(e); resolveTudo(e);
  igual(naZona(e, 0, 'mao').length, 0, 'descartou as 2'); ok(e.fim && e.fim.vencedor === 1, 'perdi');
});
prova("Marina Vendrell's Grimoire", 'perder 1 de vida com 3 cartas: descarta só 1 e o jogo segue', () => {
  const e = cena({ campo: [[0, "Marina Vendrell's Grimoire"]], mao: [[0, 'Grizzly Bears'], [0, 'Forest'], A] }); M.perderVida(e, 0, 1); e.perg = null!; M.avancar(e); resolveTudo(e);
  igual(naZona(e, 0, 'cemiterio').length, 1); ok(!e.fim);
});
prova("Marina Vendrell's Grimoire", 'o oponente perder vida não me faz descartar', () => {
  const e = cena({ campo: [[0, "Marina Vendrell's Grimoire"]], mao: [[0, 'Grizzly Bears']] }); M.perderVida(e, 1, 3); e.perg = null!; M.avancar(e); resolveTudo(e);
  igual(naZona(e, 0, 'mao').length, 1);
});

// ---------- Pact Weapon: criatura sai do campo -> perco por vida 0 ----------
prova('Pact Weapon', 'a criatura presa morre: com vida ≤ 0 eu perco (a proteção era só enquanto equipada)', () => {
  const e = cena({ campo: [[0, 'Pact Weapon'], [0, 'Grizzly Bears']] }); const s = objN(e, 0, 'Pact Weapon'), u = objN(e, 0, 'Grizzly Bears');
  s.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1; e.jogs[0].vida = 0; M.avancar(e); ok(!e.fim, 'equipado: segue');
  M.mover(e, u.id, 'cemiterio'); e.perg = null!; M.avancar(e); resolveTudo(e); ok(e.fim, 'sem a criatura: perdi');
});

// ---------- Deluxe Dragster / Torrential Gearhulk ----------
const LB = 'Lightning Bolt';
const ehDe = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o]?.n === n);
prova('Torrential Gearhulk', 'só instantânea: com apenas um FEITIÇO no cemitério nada é conjurado e ele segue lá', () => {
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, 'Torrential Gearhulk']] }); e.por(0, 'Divination', { zona: 'cemiterio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Torrential Gearhulk'); resolveTudo(e);
  igual(naZona(e, 0, 'cemiterio'), ['Divination']); igual(naZona(e, 0, 'mao').length, 0);
});
prova('Deluxe Dragster', '3 jogadores: bate no jogador 2 e conjura o Bolt do cemitério DELE (o do jogador 1 fica; exílio é do dono)', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Deluxe Dragster'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); e.por(2, LB, { zona: 'cemiterio' }); e.por(1, 'Shock', { zona: 'cemiterio' });
  ativa(e, 'Deluxe Dragster'); resolveTudo(e, ehDe(e, 'Hill Giant'));
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Deluxe Dragster'), { jog: 2 }); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'alvo' && p.ops.some((o: any) => o.jog === 2) ? p.ops.findIndex((o: any) => o.jog === 2) : ehDe(e, LB)(p));
  igual([naZona(e, 2, 'exilio'), naZona(e, 1, 'cemiterio'), naZona(e, 1, 'exilio')], [[LB], ['Shock'], []]);
});

// ---------- Pumpkin Bombs: 3 jogadores, alvo é o 2 ----------
prova('Pumpkin Bombs', '3 jogadores: o oponente ALVO (jogador 2) leva o dano e fica com o artefato; o jogador 1 não', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Pumpkin Bombs']], mao: [[0, 'Island'], [0, 'Forest']] }); const v1 = e.jogs[1].vida, v2 = e.jogs[2].vida;
  ativa(e, 'Pumpkin Bombs'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 2) : -1);
  igual([e.jogs[1].vida, e.jogs[2].vida], [v1, v2 - 1]); ok(noCampo(e, 2).includes('Pumpkin Bombs') && !noCampo(e, 1).includes('Pumpkin Bombs'), 'jogador 2 controla');
});

// ---------- Summoner's Grimoire: só a criatura EQUIPADA dispara ----------
prova("Summoner's Grimoire", 'outra criatura (não equipada) atacando sozinha não põe nada da mão', () => {
  const e = cena({ campo: [[0, "Summoner's Grimoire"], [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [[0, 'Eidolon of Blossoms']] });
  const G = objN(e, 0, "Summoner's Grimoire"), u = objN(e, 0, 'Grizzly Bears'); G.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(semBloqueio, sim));
  igual(naZona(e, 0, 'mao'), ['Eidolon of Blossoms']);
});

// ---------- Omnath: terreno do OPONENTE não dá mana; reserva do oponente não conta ----------
prova('Omnath, Locus of the Void', 'terreno que entra sob controle do oponente não me dá {C}{C}; a mana do oponente esvazia e não infla o Omnath', () => {
  const e = cena({ campo: [[0, 'Omnath, Locus of the Void']] }); const O = objN(e, 0, 'Omnath, Locus of the Void');
  e.por(1, 'Forest', { zona: 'campo' }); e.perg = null!; M.avancar(e); igual(e.jogs[0].reserva.C || 0, 0, 'nada para mim');
  e.jogs[1].reserva.G = 3; e.vCamada = (e.vCamada || 0) + 1; igual(M.poder(e, O), 6, 'reserva do oponente não conta');
  M.esvaziarReservas(e); igual(e.jogs[1].reserva.G || 0, 0, 'a dele esvazia (o Omnath é só meu)'); igual(e.jogs[1].reserva.C || 0, 0);
});

// ---------- Vraska the Unseen: +1 reprovado (reaberta) ----------
reprovada('Vraska the Unseen', '+1: até o seu próximo turno, criatura que causar dano de combate a Vraska é destruída (3 jogadores, atacante do oponente)',
  'banco/cartas/vraska-the-unseen.json: o +1 tem fx [] (falta ainda anotada); o atacante sobrevive', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Vraska the Unseen'], [1, 'Grizzly Bears']] }); ativa(e, 'Vraska the Unseen', 0); resolveTudo(e);
  chega(e, 1, 'atacar'); ok(!noCampo(e, 1).includes('Grizzly Bears'), 'o Urso que bateu em Vraska morreu');
});

// ---------- Lavaclaw Reaches / Wandering Fumarole: a animação e a ativada acabam no fim do turno ----------
const nAtv = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length; };
for (const [carta, terras] of [['Lavaclaw Reaches', [...terrenos(3, 0, 'Swamp'), ...terrenos(3)]], ['Wandering Fumarole', [...terrenos(2, 0, 'Island'), ...terrenos(2)]]] as const)
  prova(carta, 'no turno seguinte volta a ser só terreno: não é criatura e a ativada dada some', () => {
    const e = cena({ campo: [[0, carta], ...terras] }); const n0 = nAtv(e, carta); ativa(e, carta, n0 - 1); resolveTudo(e);
    ok(M.temTipo(e, objN(e, 0, carta), 'Creature'), 'animada'); ok(carta !== 'Lavaclaw Reaches' || nAtv(e, carta) === n0 + 1, 'ganhou a ativada'); ok(M.atvDe(e, objN(e, 0, carta)).length > 2, 'ativada dada');
    chega(e, 1, 'principal1'); ok(!M.temTipo(e, objN(e, 0, carta), 'Creature'), 'deixou de ser criatura');
    e.perg = null!; chega(e, 0, 'principal1'); igual(nAtv(e, carta), n0, 'sem a ativada dada');
  });
prova('Lavaclaw Reaches', 'X = 0: a ativada dada com X=0 não muda o poder (2/2)', () => {
  const e = cena({ campo: [['Lavaclaw Reaches' as any].length ? [0, 'Lavaclaw Reaches'] : [0, ''], ...terrenos(3, 0, 'Swamp'), ...terrenos(3)] });
  const n0 = nAtv(e, 'Lavaclaw Reaches'); ativa(e, 'Lavaclaw Reaches', n0 - 1); resolveTudo(e);
  ativa(e, 'Lavaclaw Reaches', n0); resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 0) : -1);
  igual(M.poder(e, objN(e, 0, 'Lavaclaw Reaches')), 2);
});

// ---------- Adaptive Training Post: menos de 3 marcadores não ativa ----------
prova('Adaptive Training Post', 'com 2 marcadores não dá para remover três: a habilidade não é oferecida', () => {
  const e = cena({ campo: [['Adaptive Training Post' as any].length ? [0, 'Adaptive Training Post'] : [0, '']] }); objN(e, 0, 'Adaptive Training Post').marc.charge = 2;
  e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Adaptive Training Post'), 'não oferece');
});

// ---------- Gideon, Ally of Zendikar: fim do turno ----------
prova('Gideon, Ally of Zendikar', '+1: no turno seguinte deixa de ser criatura (planeswalker de novo)', () => {
  const e = cena({ campo: [[0, 'Gideon, Ally of Zendikar']] }); ativa(e, 'Gideon, Ally of Zendikar', 0); resolveTudo(e);
  ok(M.temTipo(e, objN(e, 0, 'Gideon, Ally of Zendikar'), 'Creature'), 'criatura agora');
  chega(e, 1, 'principal1'); ok(!M.temTipo(e, objN(e, 0, 'Gideon, Ally of Zendikar'), 'Creature'), 'não é mais');
});

// ---------- Essence Anchor: só no MEU turno ----------
prova('Essence Anchor', 'no turno do oponente não ativa, mesmo com carta saída do meu cemitério', () => {
  const e = cena({ campo: [[0, 'Essence Anchor']] }); const b = e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); M.mover(e, b.id, 'exilio');
  e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  ok(!(e.perg?.ops || []).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Essence Anchor'), 'não oferece no turno dele');
});

// ---------- Plasma Caster: energia insuficiente ----------
prova('Plasma Caster', 'com só 1 {E} não dá para pagar {E}{E}: a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, 'Plasma Caster'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); const P = objN(e, 0, 'Plasma Caster'), u = objN(e, 0, 'Grizzly Bears'), g = objN(e, 1, 'Hill Giant');
  P.anexo = { id: u.id, ts: u.ts }; e.jogs[0].marc = { energy: 1 };
  e.turno.combate = { atk: [{ id: u.id, ts: u.ts, bloq: [{ id: g.id, ts: g.ts }], bloqueado: true, alvo: { jog: 1 } }] };
  e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Plasma Caster'), 'sem energia');
});
