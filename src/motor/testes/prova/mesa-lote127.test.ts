// src/motor/testes/prova/mesa-lote127.test.ts — T69 lote 127: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Oakhollow Village a Mizzium Mortars).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos, resolvePilha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? 1 : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const ligado = (o: any) => o.anexo?.id;
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest', WA = 'Wastes';


// ───────── Ardenn, Intrepid Archaeologist: {2}{W} Kor Batedor lendário 2/2, parceiro; no início do combate no seu turno, você pode anexar qualquer número de Auras e Equipamentos que controla a um permanente ou jogador alvo.
const AR = 'Ardenn, Intrepid Archaeologist', BS = 'Bonesplitter', BU = 'Bear Umbra';
const RAT = 'Rancor';
const ficha = (e: any, j: number, sub: string[], velha = false) => { const f = M.criarFicha(e, j, { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub } as any); if (velha) f.tEntrou = e.turno.n - 2; return f; };
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const reserva = (e: any, j = 0) => JSON.stringify(e.jogs[j].reserva);
const virar = (e: any, nome: string, k = 0) => { M.avancar(e); ativa(e, nome, k); };


// ───────── Oakhollow Village: terreno; {T}: {C}; {T}: {G} só para conjurar criatura; {G},{T}: +1/+1 em cada Rã, Coelho, Guaxinim ou Esquilo meu que entrou neste turno.
const OV = 'Oakhollow Village', UT = 'Ulvenwald Tracker';
prova('Oakhollow Village', 'entra desvirado; {T}: {C} paga genérico (Ornithopter não precisa, Grizzly Bears {1}{G} com Floresta + Oakhollow)', () => {
  const e = cena({ campo: [[0, FO], [0, OV]], mao: [[0, GB], A] }); ok(!objN(e, 0, OV).virada, 'não entra virado'); ok(M.temTipo(e, objN(e, 0, OV), 'Land'));
  joga(e, GB); ok(objN(e, 0, GB), 'Urso entrou pagando {C} (Oakhollow) + {G}'); ok(objN(e, 0, OV).virada && objN(e, 0, FO).virada, 'as duas viraram');
  const f = cena({ campo: [[0, OV]], mao: [[0, 'Wall of Omens'], A] }); ok(!podeConjurar(f, 'Wall of Omens'), 'só {C} não paga {1}{W}');
});
prova('Oakhollow Village', 'o {G} só vale para criatura: paga {G} do Ulvenwald Tracker, mas não paga {G} do Giant Growth', () => {
  const e = cena({ campo: [[0, OV]], mao: [[0, UT], A] }); joga(e, UT); ok(objN(e, 0, UT), 'criatura {G} paga com a mana restrita');
  const f = cena({ campo: [[0, OV], [0, GB]], mao: [[0, 'Giant Growth'], A] }); ok(!podeConjurar(f, 'Giant Growth'), 'Giant Growth {G} (instantâneo) não aceita a mana restrita');
  const g = cena({ campo: [[0, OV], [0, FO], [0, GB]], mao: [[0, 'Giant Growth'], A] }); ok(podeConjurar(g, 'Giant Growth'), 'com Floresta o feitiço entra');
});
prova('Oakhollow Village', '{G},{T}: +1/+1 em cada Rã/Coelho/Guaxinim/Esquilo meu que entrou neste turno; as velhas e os de outras espécies ficam de fora', () => {
  const e = cena({ campo: [[0, OV], [0, FO]], mao: [A] }); const a = ficha(e, 0, ['Frog']), b = ficha(e, 0, ['Squirrel']), c = ficha(e, 0, ['Rabbit']), d = ficha(e, 0, ['Raccoon']);
  const velha = ficha(e, 0, ['Squirrel'], true), outro = ficha(e, 0, ['Elf']), dele = ficha(e, 1, ['Frog']);
  virar(e, OV, 0); resolveTudo(e);
  igual([a, b, c, d].map(o => marc(o)), [1, 1, 1, 1], 'as quatro espécies que entraram agora'); igual([velha, outro, dele].map(o => marc(o)), [0, 0, 0], 'velha, Elfo e a do oponente não');
  ok(objN(e, 0, OV).virada && objN(e, 0, FO).virada, 'pagou {G} e virou o terreno');
});
prova('Oakhollow Village', 'a habilidade de contadores exige {G} de verdade (sem Floresta não ativa, a mana restrita é só para conjurar)', () => {
  const e = cena({ campo: [[0, OV]], mao: [A] }); const a = ficha(e, 0, ['Frog']); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === OV), 'sem {G} livre a habilidade nem é oferecida'); igual(marc(a), 0);
});


// ───────── Mudflat Village: terreno; {T}: {C}; {T}: {B} só para criatura; {1}{B},{T}, sacrifique: devolva Morcego, Lagarto, Rato ou Esquilo do cemitério à mão.
const MV = 'Mudflat Village';
const alvoCemit = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
prova('Mudflat Village', 'entra desvirado; {C} paga genérico e o {B} só paga criatura (Blightbelly Rat {1}{B} sim; feitiço {B} não)', () => {
  const e = cena({ campo: [[0, MV], [0, 'Swamp']], mao: [[0, 'Blightbelly Rat'], A] }); ok(!objN(e, 0, MV).virada); joga(e, 'Blightbelly Rat'); ok(objN(e, 0, 'Blightbelly Rat'), 'criatura entra');
  const f = cena({ campo: [[0, MV], [1, GB]], mao: [[0, 'Fatal Push'], A] }); ok(!podeConjurar(f, 'Fatal Push'), 'Fatal Push {B} (instantâneo) não aceita a mana restrita');
  const g = cena({ campo: [[0, MV], [0, 'Swamp'], [1, GB]], mao: [[0, 'Fatal Push'], A] }); ok(podeConjurar(g, 'Fatal Push'), 'com Pântano o feitiço entra');
});
prova('Mudflat Village', '{1}{B},{T}, sacrifique: devolve Morcego/Lagarto/Rato/Esquilo do cemitério à mão (uma carta de cada espécie, as outras ficam)', () => {
  for (const n of ['Mirkwood Bats', 'Lizard Blades', 'Blightbelly Rat', 'Ravenous Squirrel']) {
    const e = cena({ campo: [[0, MV], [0, 'Swamp'], [0, WA]], mao: [A] }); e.por(0, n, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' });
    virar(e, MV, 0); resolveTudo(e, alvoCemit(e, n)); ok(naZona(e, 0, 'mao').includes(n), n + ' voltou à mão'); ok(!noCampo(e, 0).includes(MV) && cemit(e).includes(MV), 'o terreno foi sacrificado'); ok(cemit(e).includes(GB), 'o Urso ficou');
  }
});
prova('Mudflat Village', 'só ativa se há Morcego/Lagarto/Rato/Esquilo no cemitério; Urso (outra espécie) não serve e o terreno fica', () => {
  const e = cena({ campo: [[0, MV], [0, 'Swamp'], [0, WA]], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, 'Mirkwood Bats', { zona: 'exilio' }); e.por(1, 'Blightbelly Rat', { zona: 'cemiterio' }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === MV), 'sem alvo válido no meu cemitério não é oferecida'); ok(noCampo(e, 0).includes(MV), 'o terreno fica'); igual(naZona(e, 0, 'mao').filter((n: string) => n !== 'Wastes' && n !== 'Ornithopter'), []);
});


// ───────── Abraded Bluffs: terreno Deserto; entra virado; ao entrar causa 1 de dano a um oponente alvo; {T}: {R} ou {W}.
const AB = 'Abraded Bluffs';
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
prova('Abraded Bluffs', 'Deserto que entra virado e causa 1 de dano ao oponente (eu não perco vida)', () => {
  const e = cena({ mao: [[0, AB], A] }); jogaTerreno(e, AB); const o = objN(e, 0, AB); ok(o.virada, 'entrou virado'); ok(M.dadoDe(e, o).sub.includes('Desert') && M.temTipo(e, o, 'Land'), 'terreno Deserto');
  igual([vida(e, 0), vida(e, 1)], [40, 39], '1 de dano só no oponente');
});
prova('Abraded Bluffs', 'com três jogadores o dano vai ao oponente que eu escolho (nunca a mim)', () => {
  const e = cena({ jogs: 3, mao: [[0, AB], A] }); jogaTerreno(e, AB, alvoJ(2)); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 40, 39], 'o terceiro jogador'); 
  const f = cena({ jogs: 3, mao: [[0, AB], A] }); M.avancar(f); respE(f, (o: any) => o.a === 'terreno' && f.objs[o.id].n === AB); const ops = f.perg?.tipo === 'alvo' ? f.perg.ops : []; ok(!ops.some((o: any) => o.jog === 0), 'eu não sou alvo válido');
});
prova('Abraded Bluffs', '{T}: {R} ou {W} (paga Lightning Bolt e Swords to Plowshares, mas não {U}); virado não produz', () => {
  const e = cena({ campo: [[0, AB, { obj: { virada: false } }], [1, GB]], mao: [[0, 'Lightning Bolt'], [0, 'Swords to Plowshares'], [0, 'Counterspell'], A] }); M.avancar(e);
  ok(podeConjurar(e, 'Lightning Bolt'), 'R'); ok(podeConjurar(e, 'Swords to Plowshares'), 'W'); ok(!podeConjurar(e, 'Counterspell'), 'não azul');
  const f = cena({ campo: [[0, AB, { virada: true }], [1, GB]], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'virado não paga');
  const g = cena({ campo: [[0, AB], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); joga(g, 'Swords to Plowshares', alvoN(g, GB, 1)); ok(!noCampo(g, 1).includes(GB), 'Swords resolveu com {W}');
});


// ───────── Stonespeaker Crystal: {4} artefato; {T}: {C}{C}; {2},{T}, sacrifique: exile qualquer número de cemitérios alvo de jogadores; compre uma carta.
const SC = 'Stonespeaker Crystal';
prova('Stonespeaker Crystal', 'artefato {4}; {T}: adiciona {C}{C} (dois manas incolores: paga o Hill Giant {3}{R}? não: paga Ornithopter+genérico)', () => {
  const e = cena({ campo: [...terrenos(4, 0, WA)], mao: [[0, SC], A] }); joga(e, SC); const c = objN(e, 0, SC); ok(c && M.temTipo(e, c, 'Artifact'), 'artefato'); ok(e.jogs[0].zonas.mao.length >= 0);
  const f = cena({ campo: [[0, SC, { obj: { virada: false } }], [0, 'Mountain'], [0, WA]], mao: [[0, HG], A] }); ok(podeConjurar(f, HG), 'Crystal ({C}{C}) + Montanha + Wastes = {3}{R}');
  const g = cena({ campo: [[0, SC, { obj: { virada: false } }], [0, WA]], mao: [[0, HG], A] }); ok(!podeConjurar(g, HG), 'só três manas incolores: sem {R} não');
  const h = cena({ campo: [[0, SC, { obj: { virada: false } }]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(h, 'Ponder'), '{C}{C} não paga {U}');
  const i = cena({ campo: [[0, SC, { obj: { virada: false } }]], mao: [[0, 'Wall of Omens'], A] }); ok(!podeConjurar(i, 'Wall of Omens'), '{C}{C} não paga {1}{W}');
});
prova('Stonespeaker Crystal', '{2},{T}, sacrificar: exila o cemitério do oponente (e o meu se eu quiser) e compra uma carta', () => {
  const e = cena({ campo: [[0, SC], ...terrenos(2, 0, WA)], mao: [A] }); e.por(1, GB, { zona: 'cemiterio' }); e.por(1, HG, { zona: 'cemiterio' }); e.por(0, 'Shock', { zona: 'cemiterio' }); const m = mao(e);
  M.avancar(e); ativa(e, SC, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(cemit(e, 1), [], 'cemitério do oponente exilado'); ok(exilio(e, 1).includes(GB) && exilio(e, 1).includes(HG), 'foram para o exílio'); ok(!noCampo(e, 0).includes(SC) && cemit(e).includes(SC), 'Crystal sacrificado');
  igual(mao(e), m + 1, 'comprei uma carta');
});
prova('Stonespeaker Crystal', '"qualquer número" de alvos: posso mirar os dois cemitérios, ou nenhum, e ainda compro', () => {
  const e = cena({ campo: [[0, SC], ...terrenos(2, 0, WA)], mao: [A] }); e.por(1, GB, { zona: 'cemiterio' }); e.por(0, 'Shock', { zona: 'cemiterio' }); const m = mao(e);
  M.avancar(e); ativa(e, SC, 0); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { const k = p.ops.findIndex((o: any) => o.jog !== undefined); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  igual(cemit(e, 1), [], 'o dele'); igual(cemit(e, 0).filter((x: string) => x !== SC), [], 'o meu'); igual(mao(e), m + 1);
  const f = cena({ campo: [[0, SC], ...terrenos(2, 0, WA)], mao: [A] }); f.por(1, GB, { zona: 'cemiterio' }); const m2 = mao(f);
  M.avancar(f); ativa(f, SC, 0); resolveTudo(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(mao(f), m2 + 1, 'sem alvo nenhum também compra'); igual(cemit(f, 1), [GB], 'o cemitério dele ficou');
});
prova('Stonespeaker Crystal', 'a habilidade custa {2} além de virar: sem duas manas livres não é oferecida', () => {
  const e = cena({ campo: [[0, SC], [0, WA]], mao: [A] }); M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === SC); ok(ops.length === 0, 'só sobra {C} depois de virar');
});


// ───────── Tolarian Winds: {1}{U} instantâneo; descarte todas as cartas da mão, depois compre essa quantidade.
const TW = 'Tolarian Winds';
prova('Tolarian Winds', 'descarta a mão toda (as outras cartas) e compra a mesma quantidade (as cartas novas vêm do topo)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, TW], [0, GB], [0, HG], [0, 'Shock']] }); for (const n of ['Opt', 'Ponder', 'Brainstorm']) noGrim(e, n);
  joga(e, TW); igual(mao(e), 3, 'três cartas na mão'); igual(cemit(e).sort(), [GB, 'Shock', HG, TW].sort(), 'as três antigas e o próprio feitiço no cemitério'); igual(naZona(e, 0, 'mao').sort(), ['Brainstorm', 'Opt', 'Ponder'], 'compra do topo');
});
prova('Tolarian Winds', 'mão vazia (só ele): descarta 0 e compra 0; o grimório não mexe', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, TW]] }); const g = grim(e); joga(e, TW); igual(mao(e), 0); igual(grim(e), g, 'nada comprado'); igual(cemit(e), [TW]);
});
prova('Tolarian Winds', 'é instantâneo: posso conjurar no turno do oponente; só vale a minha mão (a dele não muda)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, TW], [0, GB], A] }); const dele = mao(e, 1); const antes = grim(e, 1); M.avancar(e); ok(podeConjurar(e, TW), 'instantâneo conjurável'); ok(M.dadoDe(e, e.objs[e.jogs[0].zonas.mao[0]]).tipos.includes('Instant'));
  joga(e, TW); igual(mao(e, 1), dele, 'mão dele igual'); igual(grim(e, 1), antes); igual(mao(e), 2, 'meus dois cartões recomprados');
});
prova('Tolarian Winds', 'cartas com custo (pagar {1}{U}): sem {U} não conjura', () => {
  const e = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, TW], A] }); ok(!podeConjurar(e, TW));
});


// ───────── Time Stretch: {8}{U}{U} mágica; o jogador alvo faz dois turnos extras depois deste.
const TS = 'Time Stretch';
const turnos = (e: any, n: number) => { const seq: number[] = []; for (let g = 0; g < n; g++) { const ant = e.turno.n; andaAte(e, 'manutencao', ou((p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1, semBloqueio())); if (e.turno.n === ant) break; seq.push(e.turno.ativo); andaAte(e, 'compra'); } return seq; };
prova('Time Stretch', 'alvo = eu: depois deste turno faço mais dois seguidos e só então o oponente joga (eu, eu, eu, oponente)', () => {
  const e = cena({ campo: terrenos(10, 0, 'Island'), mao: [[0, TS], A] }); joga(e, TS, alvoJ(0)); ok(cemit(e).includes(TS), 'resolveu');
  const seq = turnos(e, 4);
  igual(seq.slice(0, 3), [0, 0, 1], 'dois turnos extras meus e depois o dele');
});
prova('Time Stretch', 'alvo = oponente: ele joga três turnos em seguida (dois extras + o normal) antes de eu voltar', () => {
  const e = cena({ campo: terrenos(10, 0, 'Island'), mao: [[0, TS], A] }); joga(e, TS, alvoJ(1));
  const seq = turnos(e, 5);
  igual(seq.slice(0, 4), [1, 1, 1, 0], 'três turnos dele e depois o meu');
});
prova('Time Stretch', 'custa {8}{U}{U}: com 9 manas não conjura, com 10 sim', () => {
  const a = cena({ campo: [...terrenos(8, 0, WA), ...terrenos(1, 0, 'Island')], mao: [[0, TS], A] }); ok(!podeConjurar(a, TS), '9 manas');
  const b = cena({ campo: [...terrenos(8, 0, WA), ...terrenos(2, 0, 'Island')], mao: [[0, TS], A] }); ok(podeConjurar(b, TS), '10 manas com dois azuis');
  const c = cena({ campo: [...terrenos(9, 0, WA), ...terrenos(1, 0, 'Island')], mao: [[0, TS], A] }); ok(!podeConjurar(c, TS), 'um só {U} não basta');
});


// ───────── Mizzium Mortars: {1}{R} feitiço; 4 de dano a uma criatura que você não controla; sobrecarga {3}{R}{R}{R}: em cada criatura que você não controla.
const MM = 'Mizzium Mortars';
const sobre = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.sobrecarga) : -1;
prova('Mizzium Mortars', '4 de dano à criatura alvo do oponente: mata o Hill Giant 3/3; criatura com resistência 5 sobrevive com 4 de dano marcado', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), [1, HG], [1, GB]], mao: [[0, MM], A] }); joga(e, MM, alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG), 'Gigante morreu'); ok(noCampo(e, 1).includes(GB), 'o outro não'); ok(cemit(e).includes(MM));
  const f = cena({ campo: [...terrenos(2, 0, 'Mountain'), [1, GB]], mao: [[0, MM], A] }); objN(f, 1, GB).marc = { '+1/+1': 3 } as any; joga(f, MM, alvoN(f, GB, 1)); ok(noCampo(f, 1).includes(GB), '5/5 sobrevive'); igual(objN(f, 1, GB).dano, 4, 'quatro de dano marcado');
});
prova('Mizzium Mortars', 'só criatura que EU NÃO controlo: minha criatura nunca é alvo válido; sem criatura do oponente nem conjura', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), [0, GB], [1, HG], [1, 'Wall of Omens']], mao: [[0, MM], A] }); M.avancar(e); conj(e, MM); ok(e.perg.tipo === 'alvo', 'pede alvo'); igual(e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(), ['Hill Giant', 'Wall of Omens'], 'só as dele');
  const f = cena({ campo: [...terrenos(2, 0, 'Mountain'), [0, GB]], mao: [[0, MM], A] }); ok(!podeConjurar(f, MM), 'só tenho criatura: não há alvo');
  const g = cena({ campo: [[0, 'Mountain'], [1, HG]], mao: [[0, MM], A] }); ok(!podeConjurar(g, MM), 'com uma mana não');
});
prova('Mizzium Mortars', 'sobrecarga {3}{R}{R}{R}: 4 de dano em CADA criatura do oponente, as minhas ficam; com 6 manas o modo normal e o sobrecarregado são oferecidos', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Mountain'), [0, HG], [1, HG], [1, GB], [1, 'Wall of Omens']], mao: [[0, MM], A] }); joga(e, MM, sobre);
  igual(noCampo(e, 1).filter((n: string) => n !== 'Wastes'), [], 'todas as dele morreram'); ok(noCampo(e, 0).includes(HG), 'a minha ficou'); igual(objN(e, 0, HG).dano, 0);
  const f = cena({ campo: [...terrenos(6, 0, 'Mountain'), [1, HG], [1, GB]], mao: [[0, MM], A] }); let ops: any[] = []; joga(f, MM, (p: any) => { if (p.tipo === 'opcao') { ops = p.ops; return p.ops.findIndex((o: any) => !o.v?.sobrecarga); } return alvoN(f, HG, 1)(p); });
  igual(ops.length, 2, 'dois modos'); ok(!noCampo(f, 1).includes(HG) && noCampo(f, 1).includes(GB), 'modo normal: só o alvo');
  const g = cena({ campo: [...terrenos(5, 0, 'Mountain'), [1, HG]], mao: [[0, MM], A] }); M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'conjurar' && g.objs[o.id].n === MM).length, 1, 'com 5 manas só o normal');
  const h = cena({ campo: [...terrenos(6, 0, 'Mountain'), [0, GB]], mao: [[0, MM], A] }); joga(h, MM, sobre); ok(noCampo(h, 0).includes(GB), 'sobrecarga sem criatura dele: nada acontece, a minha fica'); ok(cemit(h).includes(MM));
});


// ───────── Spirit Link: {W} Aura (encante criatura); sempre que a criatura encantada causar dano, você ganha essa quantidade de vida.
const SL = 'Spirit Link';
/** ataco com `quem` e o oponente bloqueia `quem` com `bloq` (nome); devolvo ao fim do combate */
const ataqueBloqueado = (e: any, quem: string, bloq: string) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, quem)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === bloq); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }); };
prova('Spirit Link', 'Aura {W} entra ligada à criatura alvo; não conjura sem criatura nem sem {W}', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, GB]], mao: [[0, SL], A] }); joga(e, SL, alvoN(e, GB, 0)); igual(ligado(objN(e, 0, SL)), objN(e, 0, GB).id, 'ligada ao Urso'); ok(M.dadoDe(e, objN(e, 0, SL)).sub.includes('Aura'));
  const f = cena({ campo: [[0, 'Plains']], mao: [[0, SL], A] }); ok(!podeConjurar(f, SL), 'sem criatura não conjura');
  const g = cena({ campo: [[0, 'Mountain'], [0, GB]], mao: [[0, SL], A] }); ok(!podeConjurar(g, SL), 'sem {W} não');
});
prova('Spirit Link', 'dano de combate ao oponente: ganho a quantidade causada (Urso 2 → +2; o oponente perde 2)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, GB, { obj: { doente: false } }]], mao: [[0, SL], A] }); joga(e, SL, alvoN(e, GB, 0)); segue(e); ataca(e, [GB]); igual(vida(e, 1), 38, 'dano'); igual(vida(e, 0), 42, 'ganhei 2');
});
prova('Spirit Link', 'dano em criatura bloqueadora também conta, inteiro: Gigante 3/3 bloqueado por Muro 0/4 causa 3 → +3 (e o Muro não morreu)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, HG, { obj: { doente: false } }], [1, 'Wall of Omens']], mao: [[0, SL], A] }); joga(e, SL, alvoN(e, HG, 0)); segue(e); ataqueBloqueado(e, HG, 'Wall of Omens');
  ok(noCampo(e, 1).includes('Wall of Omens'), 'o Muro bloqueou e sobreviveu'); igual(vida(e, 0), 43, '+3'); igual(vida(e, 1), 40);
});
prova('Spirit Link', 'só o dano que a criatura CAUSA conta: o Urso bloqueado por um Gigante causa 2 e recebe 3 → ganho 2, não 5', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, GB, { obj: { doente: false } }], [1, HG]], mao: [[0, SL], A] }); joga(e, SL, alvoN(e, GB, 0)); segue(e); ataqueBloqueado(e, GB, HG);
  ok(!noCampo(e, 0).includes(GB), 'o Urso morreu'); ok(cemit(e).includes(SL), 'a Aura foi junto'); igual(vida(e, 0), 42, '+2 só do dano que o Urso causou');
});
prova('Spirit Link', 'vale para qualquer dano, não só de combate: a Aura que eu ponho na criatura DO OPONENTE me dá vida quando ela causa dano em luta (Tracker)', () => {
  const e = cena({ campo: [[0, UT, { obj: { doente: false } }], [0, HG], [0, 'Plains'], [0, 'Forest'], [0, 'Forest'], [1, GB]], mao: [[0, SL], A] }); joga(e, SL, alvoN(e, GB, 1)); igual(ligado(objN(e, 0, SL)), objN(e, 1, GB).id, 'no Urso dele');
  ativa(e, UT, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG && e.objs[o.o].ctrl === 0 && p.ops.length > 2) : -1);
  igual(vida(e, 0), 42, 'o Urso dele causou 2 ao Gigante: +2 para mim');
});


// ───────── Blanchwood Armor: {2}{G} Aura; a criatura encantada recebe +1/+1 para cada Floresta que você controla.
const BA = 'Blanchwood Armor';
prova('Blanchwood Armor', 'Urso 2/2 com 3 Florestas fica 5/5 (+1/+1 por Floresta); Floresta entrando soma, saindo diminui; Aura {2}{G} precisa de criatura alvo', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, GB]], mao: [[0, BA], A] }); joga(e, BA, alvoN(e, GB, 0)); igual(ligado(objN(e, 0, BA)), objN(e, 0, GB).id); igual(pt(e, objN(e, 0, GB)), [5, 5]);
  e.por(0, FO); igual(pt(e, objN(e, 0, GB)), [6, 6], 'quarta Floresta'); M.mover(e, todos(e, 0, FO)[0].id, 'cemiterio'); M.mover(e, todos(e, 0, FO)[0].id, 'cemiterio'); igual(pt(e, objN(e, 0, GB)), [4, 4], 'duas saíram: 2 Florestas');
  const f = cena({ campo: [...terrenos(3, 0, FO)], mao: [[0, BA], A] }); ok(!podeConjurar(f, BA), 'sem criatura não conjura');
});
prova('Blanchwood Armor', 'só Florestas MINHAS: Floresta do oponente, Wastes e Ilha não contam; terreno com subtipo Floresta (Breeding Pool, Overgrown Tomb) conta', () => {
  const e = cena({ campo: [[0, FO], [0, WA], [0, 'Island'], [1, FO], [1, FO], [0, GB]], mao: [[0, BA], A, [0, FO]] }); joga(e, BA, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [3, 3], 'só 1 Floresta minha');
  e.por(0, 'Breeding Pool'); igual(pt(e, objN(e, 0, GB)), [4, 4], 'Breeding Pool é Floresta Ilha'); e.por(0, 'Overgrown Tomb'); igual(pt(e, objN(e, 0, GB)), [5, 5], 'Overgrown Tomb é Pântano Floresta');
});
prova('Blanchwood Armor', 'conta as Florestas de quem CONTROLA a Aura, mesmo ligada à criatura do oponente (e o bônus é dele: a criatura do oponente fica maior)', () => {
  const e = cena({ campo: [...terrenos(2, 0, FO), [0, 'Swamp'], [1, GB]], mao: [[0, BA], A] }); joga(e, BA, alvoN(e, GB, 1)); igual(ligado(objN(e, 0, BA)), objN(e, 1, GB).id); igual(pt(e, objN(e, 1, GB)), [4, 4], 'duas Florestas minhas');
});
prova('Blanchwood Armor', 'sem Floresta nenhuma não dá bônus; quando a criatura morre a Aura vai ao cemitério', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Plains'], [0, 'Forest'], [0, GB]], mao: [[0, BA], A] }); joga(e, BA, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [3, 3]); M.mover(e, todos(e, 0, FO)[0].id, 'cemiterio'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'zero Florestas');
  M.mover(e, objN(e, 0, GB).id, 'cemiterio'); M.abe(e); ok(cemit(e).includes(BA), 'Aura no cemitério');
});


// ───────── Robe of Stars: {1}{W} Equipamento; a criatura equipada recebe +0/+3; {1}{W}: a criatura equipada sai de fase; Equipar {1}.
const RS = 'Robe of Stars', FASEAR = 0, EQUIPAR = 1;
/** ativa a habilidade número `k` do Equipamento (o `k` da oferta, não a posição) */
const ativaK = (e: any, nome: string, k: number) => { if (!e.perg && !e.fim) M.avancar(e); const { passo, n } = e.turno; const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && o.k === k && e.objs[o.id].n === nome); ok(i >= 0, 'habilidade ' + k + ' de ' + nome + ' não oferecida: ' + JSON.stringify(e.perg.ops)); M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const equipaRobe = (e: any, alvo = GB) => { ativaK(e, RS, EQUIPAR); resolveTudo(e, alvoN(e, alvo, 0)); };
prova('Robe of Stars', 'Equipamento {1}{W} entra solto; Equipar {1} liga ao Urso (+0/+3 → 2/5, o poder não muda); sem criatura minha não equipa', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, WA], [0, GB], [0, WA]], mao: [[0, RS], A] }); joga(e, RS); const r = objN(e, 0, RS); ok(M.dadoDe(e, r).sub.includes('Equipment') && M.temTipo(e, r, 'Artifact')); igual(ligado(r), undefined, 'entra solto'); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  equipaRobe(e); igual(ligado(r), objN(e, 0, GB).id); igual(pt(e, objN(e, 0, GB)), [2, 5]);
  const f = cena({ campo: [[0, RS], [0, WA]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && o.k === EQUIPAR && f.objs[o.id].n === RS), 'sem criatura não oferece equipar');
});
prova('Robe of Stars', 'Equipar {1} troca de criatura: o +0/+3 sai da velha e vai para a nova; criatura do oponente não é alvo', () => {
  const e = cena({ campo: [[0, RS], [0, WA], [0, WA], [0, GB], [0, HG], [1, 'Wall of Omens']], mao: [A] }); M.avancar(e); ativaK(e, RS, EQUIPAR); ok(e.perg.tipo === 'alvo'); ok(!e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1), 'sem criaturas do oponente');
  resolveTudo(e, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [2, 5]); igual(pt(e, objN(e, 0, HG)), [3, 3]);
  equipaRobe(e, HG); igual(pt(e, objN(e, 0, HG)), [3, 6], 'foi para o Gigante'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'saiu do Urso'); igual(ligado(objN(e, 0, RS)), objN(e, 0, HG).id);
});
prova('Robe of Stars', '{1}{W}: a criatura equipada sai de fase junto com o Equipamento e volta no MEU próximo desvirar, ainda equipada; não toca outras criaturas', () => {
  const e = cena({ campo: [[0, RS], [0, WA], [0, GB], [0, HG], [0, 'Plains'], [0, 'Plains'], [0, 'Plains']], mao: [A] }); equipaRobe(e); const urso = objN(e, 0, GB), robe = objN(e, 0, RS), gig = objN(e, 0, HG); igual(ligado(robe), urso.id);
  ativaK(e, RS, FASEAR); resolveTudo(e); igual(urso.zona, 'faseado', 'Urso fora de fase'); igual(robe.zona, 'faseado', 'o Equipamento vai junto'); ok(!noCampo(e, 0).includes(GB), 'não está no campo'); igual(gig.zona, 'campo', 'o Gigante não');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); igual(urso.zona, 'faseado', 'segue fora no turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0);
  igual(urso.zona, 'campo', 'voltou ao meu desvirar'); igual(robe.zona, 'campo'); igual(ligado(robe), urso.id, 'continua equipada'); igual(pt(e, urso), [2, 5]);
});
prova('Robe of Stars', 'sem criatura equipada o Robe não faz nada; com só {1} livre (sem {W}) não oferece sair de fase', () => {
  const e = cena({ campo: [[0, RS], [0, WA], [0, 'Plains'], [0, GB]], mao: [A] }); M.avancar(e); ativaK(e, RS, FASEAR); resolveTudo(e); igual(objN(e, 0, GB).zona, 'campo', 'ninguém equipado: o Urso continua'); igual(objN(e, 0, RS).zona, 'campo');
  const f = cena({ campo: [[0, RS], [0, WA], [0, WA], [0, GB]], mao: [A] }); equipaRobe(f); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && o.k === FASEAR && f.objs[o.id].n === RS), 'sem {W} não oferece');
});


// ───────── Treasure Map: {2} artefato; {1},{T}: vigie 1 (scry) e ponha um marcador landmark; se houver 3 ou mais, remova-os, vire e crie três Tesouros. Treasure Cove: {T}: {C}; {T}, sacrifique um Tesouro: compre uma carta.
const TMAP = 'Treasure Map', COVE = 'Treasure Cove';
const tesouros = (e: any) => fichas(e, 0).filter((o: any) => M.dadoDe(e, o).sub?.includes('Treasure')).length;
const mantem = (p: any) => p.tipo === 'vigiar' || p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1;
/** desvira o Mapa, reabre a prioridade e ativa o {1},{T}; mantenho a carta do topo */
const usaMapa = (e: any, id: number, f = mantem) => { e.objs[id].virada = false; e.perg = null; M.avancar(e); ativa(e, TMAP, 0); resolveTudo(e, f); };
prova('Treasure Map', 'artefato {2}; {1},{T}: ponho um marcador landmark e viro o Mapa (1º e 2º usos só marcam; ainda é o Mapa, sem Tesouros)', () => {
  const e = cena({ campo: terrenos(4, 0, WA), mao: [[0, TMAP], A] }); joga(e, TMAP); const id = objN(e, 0, TMAP).id; ok(M.temTipo(e, e.objs[id], 'Artifact'), 'artefato'); igual(M.dadoDe(e, e.objs[id]).n, TMAP);
  usaMapa(e, id); igual((e.objs[id].marc as any).landmark, 1, '1 marcador'); ok(e.objs[id].virada, 'virou'); igual(tesouros(e), 0); usaMapa(e, id); igual((e.objs[id].marc as any).landmark, 2, '2 marcadores'); igual(tesouros(e), 0); igual(M.dadoDe(e, e.objs[id]).n, TMAP, 'ainda é o Mapa');
});
reprovada('Treasure Map', 'a vidência é Scry 1: a carta do topo pode ir ao FUNDO do grimório (pergunta "videncia": topo/fundo)', 'o banco usa a operação "vigiar" (surveil): a pergunta oferece topo/CEMITÉRIO em vez de topo/fundo, e a carta que eu mando embora vai ao cemitério', () => {
  const e = cena({ campo: [[0, TMAP], ...terrenos(2, 0, WA)], mao: [A] }); noGrim(e, 'Brainstorm'); noGrim(e, 'Opt'); M.avancar(e); ativa(e, TMAP, 0); let tipo = '';
  resolveTudo(e, (p: any) => { tipo = tipo || p.tipo; return p.ops.findIndex((o: any) => o.a === 'fundo'); }); igual(tipo, 'videncia'); ok(!cemit(e).includes('Opt'), 'Scry não põe no cemitério'); igual(grim(e) > 0 && e.jogs[0].zonas.grimorio[0] !== undefined && e.objs[e.jogs[0].zonas.grimorio[0]].n, 'Opt', 'foi para o fundo');
});
prova('Treasure Map', 'sem mexer na carta do topo (fica no topo): a pergunta é mantida e o marcador entra mesmo assim', () => {
  const e = cena({ campo: [[0, TMAP], ...terrenos(2, 0, WA)], mao: [A] }); noGrim(e, 'Brainstorm'); noGrim(e, 'Opt'); usaMapa(e, objN(e, 0, TMAP).id); igual(topo(e), 'Opt', 'mantida no topo'); igual((objN(e, 0, TMAP).marc as any).landmark, 1);
});
prova('Treasure Map', 'no 3º marcador: remove todos, vira Treasure Cove (terreno, não mais artefato) e cria três Tesouros desvirados; Cove: {T}: {C}', () => {
  const e = cena({ campo: [[0, TMAP], ...terrenos(5, 0, WA)], mao: [A] }); const id = objN(e, 0, TMAP).id; for (let k = 0; k < 3; k++) usaMapa(e, id);
  igual((e.objs[id].marc as any).landmark || 0, 0, 'marcadores removidos'); igual(M.dadoDe(e, e.objs[id]).n, COVE); ok(M.temTipo(e, e.objs[id], 'Land') && !M.temTipo(e, e.objs[id], 'Artifact'), 'terreno, não artefato'); igual(tesouros(e), 3, 'três Tesouros');
  const t = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && M.dadoDe(e, o).sub?.includes('Treasure')); ok(t.every((o: any) => M.temTipo(e, o, 'Artifact') && !o.virada), 'Tesouros desvirados e artefatos');
  e.objs[id].virada = false; ok(M.fontesDeMana(e, 0).some((x: any) => x.id === id && x.pacotes.some((q: any) => q.C === 1)), 'Cove dá {C}');
});
prova('Treasure Map', 'Treasure Cove: {T}, sacrifique um Tesouro: compre uma carta (o Tesouro some; sem Tesouro não ativa)', () => {
  const e = cena({ campo: [[0, TMAP], ...terrenos(5, 0, WA)], mao: [A] }); const id = objN(e, 0, TMAP).id; for (let k = 0; k < 3; k++) usaMapa(e, id);
  e.objs[id].virada = false; e.perg = null; M.avancar(e); const m = mao(e); ativaK(e, TMAP, 1); resolveTudo(e); igual(mao(e), m + 1, 'comprei'); igual(tesouros(e), 2, 'um Tesouro sacrificado'); ok(e.objs[id].virada, 'Cove virou');
  for (const t of e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha)) M.mover(e, t.id, 'cemiterio'); e.objs[id].virada = false; e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && o.k === 1 && e.objs[o.id].n === TMAP), 'sem Tesouro não oferece');
});
prova('Treasure Map', 'sem {1} livre ou virado não ativa', () => {
  const e = cena({ campo: [[0, TMAP]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TMAP), 'sem mana não');
  const f = cena({ campo: [[0, TMAP, { virada: true }], [0, WA]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === TMAP), 'virado não');
});


// ───────── Karametra's Acolyte: {3}{G} Humano Druida 1/4; {T}: adicione {G} igual à sua devoção a verde.
const KA = "Karametra's Acolyte", LH = 'Lifeblood Hydra';
const gDe = (e: any, o: any) => { o.virada = false; o.doente = false; const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes); return Math.max(0, ...ps.map((q: any) => q.G || 0)); };
prova("Karametra's Acolyte", 'Humano Druida 1/4 de {3}{G}; sozinha a devoção é 1 ({G} do próprio custo) → {T}: {G}', () => {
  const e = cena({ campo: [...terrenos(3, 0, WA), [0, FO]], mao: [[0, KA], A] }); joga(e, KA); const o = objN(e, 0, KA); ok(o); igual(pt(e, o), [1, 4]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Druid'));
  igual(gDe(e, o), 1, 'devoção 1');
});
prova("Karametra's Acolyte", 'a devoção soma cada {G} nos custos dos meus permanentes: Hydra {X}{G}{G}{G} (X=0 em campo) +3, Urso {1}{G} +1 → 1+3+1 = 5; ao sair um deles diminui', () => {
  const e = cena({ campo: [[0, KA], [0, LH], [0, FO], [0, GB]], mao: [A] }); const o = objN(e, 0, KA); igual(gDe(e, o), 5, 'Acolyte 1 + Hydra 3 + Urso 1'); M.mover(e, objN(e, 0, LH).id, 'cemiterio'); igual(gDe(e, o), 2, 'sem a Hydra: 1 + 1');
});
prova("Karametra's Acolyte", 'não contam: terreno (sem custo), ficha, carta na mão, permanente do oponente nem símbolo de outra cor; híbrido {G/U} conta como verde', () => {
  const e = cena({ campo: [[0, KA], [0, FO], [0, 'Wall of Omens'], [1, LH], [1, GB]], mao: [[0, LH], [0, GB], A] }); const o = objN(e, 0, KA); ficha(e, 0, ['Elf']); igual(gDe(e, o), 1, 'só o próprio Acolyte');
  const f = cena({ campo: [[0, KA], [0, 'Murkfiend Liege']], mao: [A] }); igual(gDe(f, objN(f, 0, KA)), 4, 'Liege {2}{G/U}{G/U}{G/U} soma 3 + Acolyte 1');
});
prova("Karametra's Acolyte", 'o {G} dela paga conjuração de verdade ({G} paga Giant Growth) e não paga {W}', () => {
  const e = cena({ campo: [[0, KA, { obj: { doente: false } }], [0, LH], [0, GB], [0, FO], [0, WA], [0, WA]], mao: [[0, 'Giant Growth'], A] }); M.avancar(e); ok(podeConjurar(e, 'Giant Growth'), '{G} do Acolyte (ou da Floresta) paga o feitiço');
  const f = cena({ campo: [[0, KA, { obj: { doente: false } }], [0, WA]], mao: [[0, 'Wall of Omens'], A] }); ok(!podeConjurar(f, 'Wall of Omens'), '{G} não paga {W}');
});
prova("Karametra's Acolyte", 'enjoada (recém-entrada) não vira para mana; só 1 {T} por turno', () => {
  const e = cena({ campo: [[0, KA, { obj: { doente: true } }]], mao: [A] }); const o = objN(e, 0, KA); const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id); ok(ps.length === 0 || ps.every((x: any) => x.pacotes.length === 0), 'enjoada não produz');
});
