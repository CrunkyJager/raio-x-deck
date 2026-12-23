// src/motor/testes/prova/mesa-spirit23-8.test.ts — SPIRITSEER nuvem 23/12: cartas novas (EDHREC, mais jogadas sem arquivo).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, ativa, mais1 } from './ajuda';
const GB = 'Grizzly Bears', OR = 'Ornithopter', LB = 'Lightning Bolt';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' || p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim') : -1;
const usa = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pode = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
/** ataca com `n` e o oponente bloqueia com tudo o que o motor oferecer */
const atacaBloqueiaTudo = (e: any, n: string) => {
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
};

// ── Mist-Cloaked Herald ──
const MH = 'Mist-Cloaked Herald';
prova(MH, 'This creature can\'t be blocked: o Urso não pode bloqueá-lo; dano de 1 passa', () => {
  const e = cena({ campo: [[0, MH], [1, GB]] }); ok(!M.bloqueiaEste(e, objN(e, 1, GB), objN(e, 0, MH)), 'não bloqueável');
  const v = vida(e, 1); atacaBloqueiaTudo(e, MH); igual(vida(e, 1), v - 1, 'passou 1');
});
prova(MH, 'controle: Grizzly Bears (sem a habilidade) pode ser bloqueado pelo Urso', () => {
  const e = cena({ campo: [[0, GB], [1, GB]] }); ok(M.bloqueiaEste(e, objN(e, 1, GB), objN(e, 0, GB)));
});

// ── Troll of Khazad-dûm ──
const TK = 'Troll of Khazad-dûm';
prova(TK, 'can\'t be blocked except by three or more creatures: com dois Ursos não bloqueia, passam 6', () => {
  const e = cena({ campo: [[0, TK], [1, GB], [1, GB]] }); const v = vida(e, 1); atacaBloqueiaTudo(e, TK);
  igual(vida(e, 1), v - 6, 'dois não bastam'); ok(noCampo(e, 0).includes(TK));
});
prova(TK, 'com três Ursos o bloqueio vale: nenhum dano ao jogador', () => {
  const e = cena({ campo: [[0, TK], [1, GB], [1, GB], [1, GB]] }); const v = vida(e, 1); atacaBloqueiaTudo(e, TK);
  igual(vida(e, 1), v, 'bloqueado por três');
});
prova(TK, 'Swampcycling {1}: descarta, busca um Pântano e põe na mão', () => {
  const e = cena({ campo: [...terrenos(1, 0, 'Wastes')], mao: [[0, TK]] }); e.por(0, 'Swamp', { zona: 'grimorio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === TK && e.objs[o.id].zona === 'mao');
  resolveTudo(e, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Swamp') : -1);
  ok(naZona(e, 0, 'cemiterio').includes(TK), 'ciclou'); ok(naZona(e, 0, 'mao').includes('Swamp'), 'Pântano na mão');
});

// ── World Map ──
const WM = 'World Map';
const ativaK = (e: any, n: string, k: number) => { e.perg = null!; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); respE(e, (o: any) => o === ops[k]); };
prova(WM, '{1}, {T}, sacrifique: busca um terreno BÁSICO para a mão', () => {
  const e = cena({ campo: [[0, WM], ...terrenos(1, 0, 'Wastes')] }); e.por(0, 'Command Tower', { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' });
  const vistos: string[] = [];
  ativaK(e, WM, 0); resolveTudo(e, (p: any) => { const os = p.tipo === 'buscar' ? p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n) : []; if (os.length) vistos.push(...os); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Forest'); });
  ok(naZona(e, 0, 'mao').includes('Forest'), 'Floresta na mão'); ok(naZona(e, 0, 'cemiterio').includes(WM), 'sacrificado');
  ok(!vistos.includes('Command Tower'), 'não básico não é oferecido: ' + vistos.slice(0, 5));
});
prova(WM, '{3}, {T}, sacrifique: busca QUALQUER terreno (Command Tower) para a mão', () => {
  const e = cena({ campo: [[0, WM], ...terrenos(3, 0, 'Wastes')] }); e.por(0, 'Command Tower', { zona: 'grimorio' });
  ativaK(e, WM, 1); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Command Tower'));
  ok(naZona(e, 0, 'mao').includes('Command Tower'), 'Command Tower na mão'); ok(naZona(e, 0, 'cemiterio').includes(WM));
});

// ── Sundial of the Infinite ──
const SI = 'Sundial of the Infinite';
prova(SI, '{1}, {T}: termina o turno; a mágica na pilha é exilada (não resolve)', () => {
  const e = cena({ campo: [[0, SI], ...terrenos(2, 0, 'Wastes'), ...terrenos(1, 0, 'Mountain')], mao: [[0, LB]] });
  const n = e.turno.n; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB);
  if (e.perg?.tipo === 'alvo') M.responder(e, alvoJ(1)(e.perg));
  const v = vida(e, 1); ativa(e, SI); for (let g = 0; g < 40 && e.turno.n === n && e.perg; g++) M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : Math.max(0, M.agenteBasico()(e, e.perg)));
  ok(e.turno.n > n || e.turno.passo === 'limpeza', 'o turno terminou: ' + e.turno.passo); igual(vida(e, 1), v, 'o Raio não resolveu'); ok(naZona(e, 0, 'exilio').includes(LB), 'Raio exilado');
});
prova(SI, 'Activate only during your turn: no turno do oponente não é oferecida', () => {
  const e = cena({ campo: [[0, SI], ...terrenos(1, 0, 'Wastes'), [0, 'Mountain']], mao: [[0, LB]] }); andaAte(e, 'limpeza'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele');
  e.perg = null!; for (let g = 0; !(e.perg && e.perg.j === 0) && g < 12; g++) { if (!e.perg) M.avancar(e); else respE(e, (o: any) => o.a === 'passar'); }
  igual(e.turno.ativo, 1); ok(e.perg && e.perg.j === 0, 'tenho prioridade'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar'), 'o Raio é oferecido (controle)'); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SI), 'não ativa fora do meu turno');
});

// ── Ethersworn Canonist ──
const EC = 'Ethersworn Canonist';
prova(EC, 'depois de uma mágica não artefato, outra não artefato não é oferecida; artefato ainda é', () => {
  const e = cena({ campo: [[0, EC], ...terrenos(6, 0, 'Mountain')], mao: [[0, LB], [0, LB], [0, OR]] });
  ok(pode(e, LB), 'a primeira sim'); usa(e, LB, alvoJ(1)); ok(!pode(e, LB), 'a segunda não artefato não'); ok(pode(e, OR), 'artefato pode');
  usa(e, OR); ok(noCampo(e, 0).includes(OR));
});
prova(EC, 'artefato antes não conta: Ornithopter e depois o Raio', () => {
  const e = cena({ campo: [[0, EC], ...terrenos(6, 0, 'Mountain')], mao: [[0, LB], [0, OR]] });
  usa(e, OR); ok(pode(e, LB), 'artefato não gastou a vez');
});
prova(EC, 'vale para cada jogador e zera no turno seguinte', () => {
  const e = cena({ campo: [[0, EC], ...terrenos(2, 0, 'Mountain')], mao: [[0, LB], [0, LB]] }); usa(e, LB, alvoJ(1)); ok(!pode(e, LB));
  ok(M.naoConjura(e, 0, e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === LB)!]), 'eu travado');
  const b = e.por(1, LB, { zona: 'mao' }); ok(!M.naoConjura(e, 1, b), 'o oponente não conjurou nada: livre');
  e.turno.n += 1; ok(!M.naoConjura(e, 0, e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === LB)!]), 'novo turno: livre');
});

// ── Sire of Stagnation ──
const SS = 'Sire of Stagnation';
prova(SS, 'terreno do oponente entra: ele exila as duas do topo e eu compro duas', () => {
  const e = cena({ campo: [[0, SS]] }); const g1 = e.jogs[1].zonas.grimorio.length, m0 = mao(e, 0);
  e.por(1, 'Forest'); e.perg = null!; M.avancar(e); resolveTudo(e);
  igual(naZona(e, 1, 'exilio').length, 2, 'duas exiladas do grimório dele'); igual(e.jogs[1].zonas.grimorio.length, g1 - 2 + 0, 'grimório dele -2');
  igual(mao(e, 0), m0 + 2, 'compro 2');
});
prova(SS, 'controle: o meu terreno não dispara', () => {
  const e = cena({ campo: [[0, SS]] }); const m0 = mao(e, 0); e.por(0, 'Forest'); e.perg = null!; M.avancar(e); resolveTudo(e);
  igual(mao(e, 0), m0); igual(naZona(e, 1, 'exilio').length, 0);
});

// ── Ygra, Eater of All ──
const YG = 'Ygra, Eater of All';
prova(YG, 'Other creatures are Food artifacts: o Urso é Artefato Food; a Ygra não', () => {
  const e = cena({ campo: [[0, YG], [1, GB]] }); const u = objN(e, 1, GB);
  ok(M.temTipo(e, u, 'Artifact'), 'Urso artefato'); ok(M.bate(e, u, { sub: ['Food'] }, { voce: 0 }), 'Urso é Food'); ok(!M.bate(e, objN(e, 0, YG), { sub: ['Food'] }, { voce: 0 }), 'a Ygra não é Food');
  ok(!M.temTipo(e, objN(e, 0, YG), 'Artifact'), 'a Ygra não');
});
prova(YG, 'o Urso ganha "{2}, {T}, sacrifique: ganhe 3": o dono ganha 3 e a Ygra ganha dois +1/+1', () => {
  const e = cena({ campo: [[0, YG], [0, GB], ...terrenos(2, 0, 'Wastes')] }); const v = vida(e, 0);
  ativa(e, GB); resolveTudo(e);
  igual(vida(e, 0), v + 3, 'ganhei 3'); ok(naZona(e, 0, 'cemiterio').includes(GB), 'Urso sacrificado'); igual(mais1(objN(e, 0, YG)), 2, 'dois +1/+1');
});
prova(YG, 'criatura do oponente morre (é Food): dois +1/+1 na Ygra', () => {
  const e = cena({ campo: [[0, YG], [1, GB], ...terrenos(1, 0, 'Mountain')], mao: [[0, LB]] });
  usa(e, LB, alvoN(e, GB, 1)); ok(naZona(e, 1, 'cemiterio').includes(GB)); igual(mais1(objN(e, 0, YG)), 2);
});
prova(YG, 'Ward—Sacrifice a Food: o Raio do oponente sem Food para sacrificar é anulado', () => {
  const e = cena({ campo: [[0, YG]] }); for (let i = 0; i < 1; i++) e.por(1, 'Mountain'); const r = e.por(1, LB, { zona: 'mao' });
  e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && o.id === r.id); resolveTudo(e, alvoN(e, YG, 0));
  ok(noCampo(e, 0).includes(YG), 'a Ygra continua'); igual(objN(e, 0, YG).dano, 0, 'sem dano: o resguardo anulou'); ok(naZona(e, 1, 'cemiterio').includes(LB), 'Raio anulado');
});

// ── Toph, Hardheaded Teacher ──
const TO = 'Toph, Hardheaded Teacher';
prova(TO, 'ao entrar: descarto uma carta e o Raio volta do cemitério para a mão', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), ...terrenos(2, 0, 'Forest')], mao: [[0, TO], [0, OR]] }); e.por(0, LB, { zona: 'cemiterio' });
  usa(e, TO, ou(alvoN(e, LB, 0), sim, (p: any) => p.tipo === 'descartar' || p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === OR) : -1));
  ok(naZona(e, 0, 'mao').includes(LB), 'Raio de volta'); ok(naZona(e, 0, 'cemiterio').includes(OR), 'descartei o Ornithopter');
});
prova(TO, 'whenever you cast a spell, earthbend 1: o terreno alvo vira criatura 0/0 com pressa e um +1/+1', () => {
  const e = cena({ campo: [[0, TO], ...terrenos(1, 0, 'Mountain'), [0, 'Forest']], mao: [[0, LB]] });
  usa(e, LB, ou(alvoJ(1), alvoN(e, 'Forest', 0)));
  const f = objN(e, 0, 'Forest'); ok(M.temTipo(e, f, 'Creature'), 'Floresta é criatura'); igual(mais1(f), 1, 'um +1/+1');
});
prova(TO, 'a terra dobrada morre e volta ao campo virada', () => {
  const e = cena({ campo: [[0, TO], ...terrenos(2, 0, 'Mountain'), [0, 'Forest']], mao: [[0, LB], [0, LB]] });
  usa(e, LB, ou(alvoJ(1), alvoN(e, 'Forest', 0))); const f = objN(e, 0, 'Forest'); ok(M.temTipo(e, f, 'Creature'));
  usa(e, LB, ou(alvoN(e, 'Forest', 0), alvoN(e, 'Mountain', 0)));
  ok(noCampo(e, 0).includes('Forest'), 'voltou'); ok(objN(e, 0, 'Forest').virada, 'virada');
});

// ── Aerial Extortionist ──
const AX = 'Aerial Extortionist';
prova(AX, 'ao entrar: exila até uma permanente não terreno alvo; o dono pode conjurá-la do exílio', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [1, OR], [1, 'Forest']], mao: [[0, AX]] });
  const l: string[] = [];
  usa(e, AX, (p: any) => { if (p.tipo === 'alvo' && !l.length) l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : '-')); return alvoN(e, OR, 1)(p); });
  ok(naZona(e, 1, 'exilio').includes(OR), 'exilado'); ok(!l.includes('Forest'), 'terreno não é alvo: ' + l);
  for (let i = 0; i < 1; i++) e.por(1, 'Wastes');
  e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === OR), 'o dono pode conjurar do exílio');
  const m0 = mao(e, 0); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === OR); resolveTudo(e);
  ok(noCampo(e, 1).includes(OR), 'voltou ao campo dele'); igual(mao(e, 0), m0 + 1, 'conjurou de fora da mão: eu compro 1');
});
prova(AX, 'dano de combate a jogador: exila outra; voar', () => {
  const e = cena({ campo: [[0, AX], [1, OR], [1, GB]] }); ok(M.temKw(e, objN(e, 0, AX), 'voar'), 'voar');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, AX)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : alvoN(e, GB, 1)(p));
  ok(naZona(e, 1, 'exilio').includes(GB), 'Urso exilado pelo dano');
});
prova(AX, 'outro jogador conjura de fora da mão: eu compro; da mão: não', () => {
  const e = cena({ campo: [[0, AX]] }); e.por(1, 'Mountain'); e.por(1, 'Mountain'); const r = e.por(1, LB, { zona: 'mao' });
  const m0 = mao(e, 0); e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && o.id === r.id); resolveTudo(e, alvoJ(0)); igual(mao(e, 0), m0, 'da mão não compra');
});
prova(TO, 'If that spell is a Lesson: Seismic Sense (Lição) põe um +1/+1 a mais no terreno (dois); o Raio só um', () => {
  const e = cena({ campo: [[0, TO], [0, 'Forest'], [0, 'Mountain']], mao: [[0, 'Seismic Sense']] });
  usa(e, 'Seismic Sense', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Mountain') : -1);
  const m = objN(e, 0, 'Mountain'); ok(M.temTipo(e, m, 'Creature'), 'Montanha é criatura'); igual(mais1(m), 2, 'dois +1/+1 pela Lição');
});
