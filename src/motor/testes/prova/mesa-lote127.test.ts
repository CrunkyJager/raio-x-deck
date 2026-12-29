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
const xMax = (p: any) => p.tipo === 'x' ? 0 : -1;   // X vem em ordem decrescente: 0 = o maior que cabe
const RAT = 'Rancor';
const ficha = (e: any, j: number, sub: string[], velha = false) => { const f = M.criarFicha(e, j, { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub } as any); if (velha) f.tEntrou = e.turno.n - 2; return f; };
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const reserva = (e: any, j = 0) => JSON.stringify(e.jogs[j].reserva);
const virar = (e: any, nome: string, k = 0) => { M.avancar(e); ativa(e, nome, k); };


// ───────── Oakhollow Village: terreno; {T}: {C}; {T}: {G} só para conjurar criatura; {G},{T}: +1/+1 em cada Rã, Coelho, Guaxinim ou Esquilo meu que entrou neste turno.
const OV = 'Oakhollow Village', UT = 'Ulvenwald Tracker';
prova('Oakhollow Village', 'entra desvirado; {T}: {C} paga genérico (Grizzly Bears {1}{G} com Floresta + Oakhollow); {C} não paga {W}', () => {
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
prova('Stonespeaker Crystal', 'artefato {4}; {T}: adiciona {C}{C} (dois incolores: com Montanha + Wastes paga o Hill Giant; {C}{C} sozinho não paga {U} nem {W})', () => {
  const e = cena({ campo: [...terrenos(4, 0, WA)], mao: [[0, SC], A] }); joga(e, SC); const c = objN(e, 0, SC); ok(c && M.temTipo(e, c, 'Artifact'), 'artefato'); 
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
prova('Treasure Map', 'a vidência é Scry 1: a carta do topo pode ir ao FUNDO do grimório (pergunta "videncia": topo/fundo)', () => {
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


// ───────── Mindsplice Apparatus: {3}{U} artefato com lampejo; no início da sua manutenção ponha um marcador de óleo; as instantâneas e feitiços que você conjura custam {1} a menos por marcador de óleo.
const MA = 'Mindsplice Apparatus';
const oleo = (e: any) => marc(objN(e, 0, MA), 'oil');
prova('Mindsplice Apparatus', 'artefato {3}{U} com lampejo (conjuro no turno do oponente); entra sem marcador', () => {
  const e = cena({ campo: [...terrenos(3, 0, WA), [0, 'Island']], mao: [[0, MA], A] }); ok(M.temKw(e, e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === MA)], 'lampejo'), 'lampejo');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); ok(podeConjurar(e, MA), 'posso conjurar no turno dele'); conj(e, MA); resolveTudo(e); const o = objN(e, 0, MA); ok(o && M.temTipo(e, o, 'Artifact')); igual(oleo(e), 0, 'sem marcador');
  const f = cena({ campo: [...terrenos(3, 0, WA)], mao: [[0, MA], A] }); ok(!podeConjurar(f, MA), 'sem {U} não');
});
prova('Mindsplice Apparatus', 'um marcador de óleo em CADA manutenção MINHA (não na do oponente)', () => {
  const e = cena({ campo: [[0, MA]], mao: [A] }); igual(oleo(e), 0); segue(e); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'compra'); igual(oleo(e), 0, 'a manutenção dele não conta');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'minha manutenção'); andaAte(e, 'compra'); igual(oleo(e), 1, 'um marcador'); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); andaAte(e, 'compra'); igual(oleo(e), 2, 'e outro no turno seguinte');
});
prova('Mindsplice Apparatus', 'instantânea/feitiço custa {1} a menos por marcador: Time Stretch {8}{U}{U} com 3 marcadores custa 7; só o genérico diminui ({R} do Mortars fica)', () => {
  const mk = (n: number, q: number, carta: string, terr: any[]) => { const e = cena({ campo: [[0, MA], ...terr, [1, HG]], mao: [[0, carta], A] }); objN(e, 0, MA).marc = { oil: n } as any; return podeConjurar(e, carta); };
  ok(mk(3, 7, TS, [...terrenos(5, 0, WA), ...terrenos(2, 0, 'Island')]), '7 manas com 3 marcadores'); ok(!mk(3, 6, TS, [...terrenos(4, 0, WA), ...terrenos(2, 0, 'Island')]), '6 manas não'); ok(!mk(0, 7, TS, [...terrenos(5, 0, WA), ...terrenos(2, 0, 'Island')]), 'sem marcador 7 não');
  ok(mk(1, 1, MM, [[0, 'Mountain']]), 'Mortars {1}{R} com 1 marcador: só {R}'); ok(!mk(1, 1, MM, [[0, WA]]), 'o {R} não é reduzido'); ok(mk(5, 1, MM, [[0, 'Mountain']]), 'marcadores demais não passam de zero'); ok(!mk(0, 1, MM, [[0, 'Mountain']]), 'sem marcador precisa de 2');
});
prova('Mindsplice Apparatus', 'a redução vale na hora de pagar: Mortars com 1 marcador e uma Montanha mata o Gigante; sobrecarga {3}{R}{R}{R} com 3 marcadores custa {R}{R}{R}; criatura não é reduzida', () => {
  const e = cena({ campo: [[0, MA], [0, 'Mountain'], [1, HG]], mao: [[0, MM], A] }); objN(e, 0, MA).marc = { oil: 1 } as any; joga(e, MM, alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG), 'Gigante morreu pagando só {R}');
  const f = cena({ campo: [[0, MA], ...terrenos(3, 0, 'Mountain'), [1, HG], [1, GB]], mao: [[0, MM], A] }); objN(f, 0, MA).marc = { oil: 3 } as any; joga(f, MM, sobre); igual(noCampo(f, 1).filter((n: string) => n !== 'Wastes'), [], 'sobrecarga com {R}{R}{R}');
  const g = cena({ campo: [[0, MA], ...terrenos(3, 0, 'Mountain')], mao: [[0, HG], A] }); objN(g, 0, MA).marc = { oil: 3 } as any; ok(!podeConjurar(g, HG), 'Hill Giant {3}{R} continua custando 4');
});


// ───────── Mirror Room // Fractured Realm: sala {2}{U} (ao destrancar: ficha cópia de criatura minha, também Reflection) // {5}{U}{U} (habilidade desencadeada de permanente minha dispara uma vez a mais).
const MR = 'Mirror Room', SA = 'Serra Angel', EV = 'Elvish Visionary';
const sala = (e: any) => e.objs[e.campo.find((i: number) => e.objs[i].n === MR)];
const conjSala = (e: any, face: 'esq' | 0, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MR && o.face === face); resolveTudo(e, f); };
const destranca = (e: any, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'destrancar' && e.objs[o.id].n === MR); resolveTudo(e, f); };
const copias = (e: any) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0);
prova('Mirror Room', 'Mirror Room {2}{U}: ao destrancar crio uma ficha cópia da criatura alvo minha (Serra Angel), também Reflection e voando; a original fica', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, SA]], mao: [[0, MR], A] }); conjSala(e, 'esq'); igual([sala(e).portas.e, sala(e).portas.d], [true, false], 'só a esquerda destrancada');
  const c = copias(e); igual(c.length, 1, 'uma ficha'); const d = M.dadoDe(e, c[0]); igual(c[0].n, SA); ok(d.sub.includes('Reflection') && d.sub.includes('Angel'), 'Angel Reflection: ' + d.sub); ok(M.temKw(e, c[0], 'voar')); igual(pt(e, c[0]), [4, 4]); ok(noCampo(e, 0).filter((n: string) => n === SA).length === 2, 'original e cópia');
});
prova('Mirror Room', 'alvo só criatura MINHA: com criaturas dos dois lados a pergunta só oferece as minhas; sem criatura minha a sala entra e nada é criado', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, SA], [0, GB], [1, HG]], mao: [[0, MR], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MR && o.face === 'esq'); ok(e.perg.tipo === 'alvo', 'pede alvo'); igual(e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(), [GB, SA], 'só as minhas');
  const f = cena({ campo: [...terrenos(3, 0, 'Island'), [1, HG]], mao: [[0, MR], A] }); conjSala(f, 'esq'); ok(noCampo(f, 0).includes(MR), 'a sala entrou'); igual(copias(f).length, 0, 'nada criado');
});
prova('Mirror Room', 'a cópia de Elvish Visionary é Reflection Elfo 1/1 e, ao entrar, o gatilho dela compra uma carta (+1 −1 da sala)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, EV]], mao: [[0, MR], A] }); const m = mao(e); conjSala(e, 'esq'); const c = copias(e); igual(c.length, 1); igual(c[0].n, EV); ok(M.dadoDe(e, c[0]).sub.includes('Reflection') && M.dadoDe(e, c[0]).sub.includes('Elf'));
  igual(pt(e, c[0]), [1, 1]); igual(mao(e), m - 1 + 1, 'a ficha entra e o gatilho "ao entrar" da Visionary dispara (cópia entrando compra 1): +1 −1 da sala');
});
prova('Mirror Room', 'Fractured Realm {5}{U}{U}: só a porta direita; a "ao destrancar" da esquerda NÃO dispara (nenhuma cópia) e a sala dobra gatilhos meus (Visionary compra 2)', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Island'), [0, GB], ...terrenos(2, 0, FO)], mao: [[0, MR], [0, EV], A] }); conjSala(e, 0); igual([sala(e).portas.e, sala(e).portas.d], [false, true], 'só a direita'); igual(copias(e).length, 0, 'sem cópia');
  const m = mao(e); joga(e, EV); igual(mao(e), m - 1 + 2, 'saiu a Visionary e comprei duas');
  const c = cena({ campo: [...terrenos(2, 0, FO)], mao: [[0, EV], A] }); const c0 = mao(c); joga(c, EV); igual(mao(c), c0, 'controle: sem a sala compra uma');
});
prova('Mirror Room', 'destrancar a esquerda depois (sorcery, {2}{U}) com Fractured Realm já aberta: o "ao destrancar" é gatilho de permanente minha e dispara DUAS vezes (duas cópias)', () => {
  const e = cena({ campo: [...terrenos(10, 0, 'Island'), [0, SA]], mao: [[0, MR], A] }); conjSala(e, 0); igual(copias(e).length, 0); destranca(e, alvoN(e, SA, 0)); igual([sala(e).portas.e, sala(e).portas.d], [true, true], 'as duas abertas'); igual(copias(e).length, 2, 'duas fichas: o gatilho disparou a mais');
});
prova('Mirror Room', 'destrancar a direita depois paga {5}{U}{U} e não cria cópia; a sala já com a esquerda aberta só tem uma ficha', () => {
  const e = cena({ campo: [...terrenos(10, 0, 'Island'), [0, SA]], mao: [[0, MR], A] }); conjSala(e, 'esq'); igual(copias(e).length, 1); destranca(e); igual([sala(e).portas.e, sala(e).portas.d], [true, true]); igual(copias(e).length, 1, 'continua uma só');
});


// ───────── Unholy Annex // Ritual Chamber: sala {2}{B} (no seu final: compre uma; com Demônio cada oponente perde 2 e você ganha 2; senão você perde 2) // {3}{B}{B} (ao destrancar: Demônio 6/6 preto com voar).
const UA = 'Unholy Annex';
const noFinal = (e: any) => { andaAte(e, 'final'); andaAte(e, 'limpeza'); };
const conjAnnex = (e: any, face: 'esq' | 0) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === UA && o.face === face); resolveTudo(e); };
const salaA = (e: any) => e.objs[e.campo.find((i: number) => e.objs[i].n === UA)];
prova('Unholy Annex', 'metade {2}{B}: entra só com a esquerda aberta; no MEU final compro uma e, sem Demônio, perco 2 (o oponente nada)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Swamp'), mao: [[0, UA], A] }); conjAnnex(e, 'esq'); ok(M.temTipo(e, salaA(e), 'Enchantment') && M.dadoDe(e, salaA(e)).sub.includes('Room')); igual([salaA(e).portas.e, salaA(e).portas.d], [true, false]);
  const m = mao(e); noFinal(e); igual(mao(e), m + 1, 'comprei'); igual([vida(e, 0), vida(e, 1)], [38, 40], 'perdi 2');
});
prova('Unholy Annex', 'com um Demônio meu: cada oponente perde 2 e eu ganho 2, e não perco; Demônio do oponente não vale', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), [0, 'Archfiend of Ifnir', { obj: { doente: true } }]], mao: [[0, UA], A] }); conjAnnex(e, 'esq'); noFinal(e); igual([vida(e, 0), vida(e, 1)], [42, 38]);
  const f = cena({ campo: [...terrenos(3, 0, 'Swamp'), [1, 'Archfiend of Ifnir']], mao: [[0, UA], A] }); conjAnnex(f, 'esq'); noFinal(f); igual([vida(f, 0), vida(f, 1)], [38, 40], 'Demônio dele não conta');
});
prova('Unholy Annex', 'só no MEU final: no final do turno do oponente não compro nem perco vida', () => {
  const e = cena({ campo: terrenos(3, 0, 'Swamp'), mao: [[0, UA], A] }); conjAnnex(e, 'esq'); noFinal(e); const m = mao(e), v = vida(e, 0); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'final'); andaAte(e, 'limpeza'); igual(mao(e), m, 'sem compra'); igual(vida(e, 0), v, 'sem perda');
});
prova('Unholy Annex', 'Ritual Chamber {3}{B}{B}: ao destrancar cria um Demônio 6/6 preto com voar; com só a direita aberta a metade do final NÃO age (sala da esquerda trancada)', () => {
  const e = cena({ campo: terrenos(5, 0, 'Swamp'), mao: [[0, UA], A] }); conjAnnex(e, 0); igual([salaA(e).portas.e, salaA(e).portas.d], [false, true]); const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(pt(e, f[0]), [6, 6]); ok(M.temKw(e, f[0], 'voar'), 'voar'); ok(M.dadoDe(e, f[0]).sub.includes('Demon')); igual(M.dadoDe(e, f[0]).cores, 'B');
  const m = mao(e); noFinal(e); igual(mao(e), m, 'esquerda trancada: sem compra'); igual([vida(e, 0), vida(e, 1)], [40, 40], 'sem dreno');
});
prova('Unholy Annex', 'destrancar a outra metade depois ({3}{B}{B} como feitiço): cria o Demônio e o final passa a drenar (compro, oponente −2, eu +2)', () => {
  const e = cena({ campo: terrenos(8, 0, 'Swamp'), mao: [[0, UA], A] }); conjAnnex(e, 'esq'); igual(fichas(e).length, 0); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'destrancar' && e.objs[o.id].n === UA); resolveTudo(e);
  igual([salaA(e).portas.e, salaA(e).portas.d], [true, true]); igual(fichas(e).length, 1, 'Demônio criado'); const m = mao(e); noFinal(e); igual(mao(e), m + 1); igual([vida(e, 0), vida(e, 1)], [42, 38]);
});


// ───────── Doppelgang: {X}{X}{X}{G}{U} feitiço; para cada um de X permanentes alvo, crie X fichas que são cópias desse permanente.
const DG = 'Doppelgang';
prova('Doppelgang', 'X=1 (5 manas {G}{U}+3): uma cópia do permanente alvo; o original fica', () => {
  const e = cena({ campo: [...terrenos(3, 0, WA), [0, FO], [0, 'Island'], [0, HG]], mao: [[0, DG], A] }); joga(e, DG, ou(xMax, alvoN(e, HG, 0))); ok(cemit(e).includes(DG)); igual(todos(e, 0, HG).length, 2, 'original + cópia'); igual(fichas(e).filter((o: any) => o.n === HG).length, 1);
});
reprovada('Doppelgang', 'X=2 (8 manas): dois alvos (um meu, um do oponente) e DUAS cópias de cada, todas sob o MEU controle', 'o banco só copia o 1º alvo (fx ficha com em alvo 0): com X=2 o 2º permanente alvo não ganha cópia nenhuma (só 2 fichas do Urso, 0 do Gigante)', () => {
  const e = cena({ campo: [...terrenos(6, 0, WA), [0, FO], [0, 'Island'], [0, GB], [1, HG]], mao: [[0, DG], A] }); const ordem = [GB, HG];
  joga(e, DG, (p: any) => { if (p.tipo === 'x') return 0; if (p.tipo === 'alvo') { const n = ordem.shift(); return n ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1; } return -1; });
  const f = fichas(e); igual(f.filter((o: any) => o.n === GB).length, 2, 'duas cópias do Urso'); igual(f.filter((o: any) => o.n === HG).length, 2, 'duas cópias do Gigante'); ok(f.every((o: any) => o.ctrl === 0), 'minhas'); igual(todos(e, 1, HG).length, 1, 'o Gigante dele segue um só');
});
prova('Doppelgang', 'X=0 custa só {G}{U}: nenhum alvo e nenhuma cópia; cópia de terreno também vale (Floresta)', () => {
  const e = cena({ campo: [[0, FO], [0, 'Island'], [0, GB]], mao: [[0, DG], A] }); joga(e, DG, (p: any) => p.tipo === 'x' ? p.ops.length - 1 : -1); igual(fichas(e).length, 0, 'X=0: sem fichas'); ok(cemit(e).includes(DG));
  const f = cena({ campo: [...terrenos(3, 0, WA), [0, FO], [0, 'Island']], mao: [[0, DG], A] }); joga(f, DG, ou(xMax, alvoN(f, FO, 0))); igual(fichas(f).filter((o: any) => o.n === FO).length, 1, 'ficha de Floresta'); ok(M.temTipo(f, fichas(f)[0], 'Land'), 'é terreno');
});
prova('Doppelgang', 'sem {G} ou sem {U} não conjura', () => {
  const a = cena({ campo: [...terrenos(3, 0, WA), [0, FO], [0, FO], [0, HG]], mao: [[0, DG], A] }); ok(!podeConjurar(a, DG), 'sem azul'); const b = cena({ campo: [...terrenos(3, 0, WA), [0, 'Island'], [0, 'Island'], [0, HG]], mao: [[0, DG], A] }); ok(!podeConjurar(b, DG), 'sem verde');
});


// ───────── Impostor Syndrome: {4}{U}{U} encantamento; sempre que uma criatura NÃO-ficha sua causar dano de combate a um jogador, crie uma ficha que é cópia dela, exceto que não é lendária.
const IS = 'Impostor Syndrome', GI = 'Gimli of the Glittering Caves';
const copiasDe = (e: any, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0 && o.n === n);
const MOTIVO_IS = 'o gatilho não dispara: a criatura não-ficha minha causa dano de combate ao jogador (oponente perde a vida) e nenhuma ficha cópia é criada (banco: dano/combate/aJogador com quem {Creature, ficha:false, ctrl:voce} e copiaDe doEvento)';
prova('Impostor Syndrome', 'encantamento {4}{U}{U}: conjura com 6 manas e dois azuis; com um {U} só não', () => {
  const a = cena({ campo: [...terrenos(4, 0, WA), ...terrenos(2, 0, 'Island')], mao: [[0, IS], A] }); joga(a, IS); ok(noCampo(a, 0).includes(IS)); ok(M.temTipo(a, objN(a, 0, IS), 'Enchantment'));
  const b = cena({ campo: [...terrenos(5, 0, WA), ...terrenos(1, 0, 'Island')], mao: [[0, IS], A] }); ok(!podeConjurar(b, IS), 'com um {U} só não');
});
reprovada('Impostor Syndrome', 'Urso (não-ficha) causa dano de combate ao jogador: cria uma ficha cópia dele (2/2), sob meu controle; o oponente perde 2', MOTIVO_IS, () => {
  const e = cena({ campo: [[0, IS], [0, GB, { obj: { doente: false } }]], mao: [A] }); segue(e); ataca(e, [GB]); igual(vida(e, 1), 38); igual(copiasDe(e, GB).length, 1, 'uma ficha'); igual(pt(e, copiasDe(e, GB)[0]), [2, 2]); igual(todos(e, 0, GB).length, 2);
});
reprovada('Impostor Syndrome', 'ficha (criatura-ficha minha) NÃO dispara; bloqueada (dano só na criatura) também não; duas atacantes não-ficha geram uma cópia cada', MOTIVO_IS, () => {
  const e = cena({ campo: [[0, IS], [0, GB, { obj: { doente: false } }], [0, HG, { obj: { doente: false } }]], mao: [A] }); const f = ficha(e, 0, ['Elf'], true); f.doente = false; segue(e); ataca(e, [GB, HG, f.n]);
  igual(copiasDe(e, GB).length, 1); igual(copiasDe(e, HG).length, 1); igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && M.dadoDe(e, o).sub?.includes('Elf')).length, 1, 'a ficha atacante não gerou cópia');
});
reprovada('Impostor Syndrome', 'a cópia de criatura lendária NÃO é lendária (Gimli, golpe duplo = dois danos = duas cópias, as três coexistem)', MOTIVO_IS, () => {
  const e = cena({ campo: [[0, IS], [0, GI, { obj: { doente: false } }]], mao: [A] }); segue(e); ataca(e, [GI]); const c = copiasDe(e, GI); igual(c.length, 2, 'golpe duplo = duas fichas'); ok(c.every((o: any) => !M.dadoDe(e, o).super?.includes('Legendary')), 'não lendárias'); ok(M.dadoDe(e, objN(e, 0, GI)).super.includes('Legendary')); igual(todos(e, 0, GI).length, 3);
});


// ───────── Dragon Mage: {5}{R}{R} Dragão Mago 5/5 com voar; sempre que causar dano de combate a um jogador, cada jogador descarta a mão e compra sete cartas.
const DM = 'Dragon Mage';
prova('Dragon Mage', 'Dragão Mago 5/5 voador de {5}{R}{R}; sem {R}{R} não conjura', () => {
  const e = cena({ campo: [...terrenos(5, 0, WA), ...terrenos(2, 0, 'Mountain')], mao: [[0, DM], A] }); joga(e, DM); const o = objN(e, 0, DM); igual(pt(e, o), [5, 5]); ok(kw(e, o, 'voar'), 'voar'); ok(M.dadoDe(e, o).sub.includes('Dragon') && M.dadoDe(e, o).sub.includes('Wizard'));
  const f = cena({ campo: [...terrenos(6, 0, WA), ...terrenos(1, 0, 'Mountain')], mao: [[0, DM], A] }); ok(!podeConjurar(f, DM), 'um {R} só não');
});
prova('Dragon Mage', 'dano de combate ao jogador: cada jogador descarta a mão toda e compra sete (eu e o oponente, que tinha 2 cartas)', () => {
  const e = cena({ campo: [[0, DM, { obj: { doente: false } }]], mao: [[0, GB], [0, HG], A] }); e.por(1, 'Shock', { zona: 'mao' }); e.por(1, 'Opt', { zona: 'mao' }); segue(e); ataca(e, [DM]); igual(vida(e, 1), 35, '5 de dano');
  igual(mao(e, 0), 7, 'comprei sete'); igual(mao(e, 1), 7, 'ele comprou sete'); ok(cemit(e).includes(GB) && cemit(e).includes(HG) && cemit(e).includes('Ornithopter'), 'minha mão antiga no cemitério'); ok(cemit(e, 1).includes('Shock') && cemit(e, 1).includes('Opt'), 'a dele também'); ok(!naZona(e, 0, 'mao').includes(GB));
});
prova('Dragon Mage', 'mão vazia também compra sete; bloqueada por criatura (sem dano ao jogador) não dispara', () => {
  const e = cena({ campo: [[0, DM, { obj: { doente: false } }]], mao: [] }); segue(e); ataca(e, [DM]); igual(mao(e, 0), 7); igual(mao(e, 1), 7);
  const f = cena({ campo: [[0, DM, { obj: { doente: false } }], [1, 'Serra Angel']], mao: [[0, GB], A] }); segue(f); ate(f, 'atacar'); atacaCom(f, objN(f, 0, DM)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  igual(mao(f, 0), 2, 'minha mão intacta'); igual(mao(f, 1), 0, 'a dele também'); igual(vida(f, 1), 40);
});


// ───────── Lifeblood Hydra: {X}{G}{G}{G} Hidra 0/0 com atropelar; entra com X marcadores +1/+1; quando morrer, ganhe vida e compre cartas iguais ao seu poder.
prova('Lifeblood Hydra', 'X=2 (5 manas): entra com dois marcadores = 2/2 com atropelar; Hydra de X maior é maior (X=3 → 3/3)', () => {
  const e = cena({ campo: [...terrenos(2, 0, WA), ...terrenos(3, 0, FO)], mao: [[0, LH], A] }); joga(e, LH, xMax); const o = objN(e, 0, LH); igual(mais1(o), 2, 'dois marcadores'); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'atropelar'), 'atropelar'); ok(M.dadoDe(e, o).sub.includes('Hydra'));
  const f = cena({ campo: [...terrenos(3, 0, WA), ...terrenos(3, 0, FO)], mao: [[0, LH], A] }); joga(f, LH, xMax); igual(pt(f, objN(f, 0, LH)), [3, 3]); const g = cena({ campo: [...terrenos(2, 0, FO)], mao: [[0, LH], A] }); ok(!podeConjurar(g, LH), 'sem {G}{G}{G} não');
});
const xN = (n: number) => (p: any) => p.tipo === 'x' ? Math.max(0, p.ops.length - 1 - n) : -1;   // X vem em ordem decrescente: o último é 0
const mata = (e: any, alvo: string) => { joga(e, 'Doom Blade', alvoN(e, alvo, 0)); resolveTudo(e); };
prova('Lifeblood Hydra', 'ao morrer: ganho vida e compro cartas iguais ao poder (X=3 → 3/3: +3 vida, +3 cartas)', () => {
  const e = cena({ campo: [...terrenos(3, 0, WA), ...terrenos(3, 0, FO), [0, 'Swamp'], [0, 'Swamp']], mao: [[0, LH], [0, 'Doom Blade'], A] }); joga(e, LH, xN(3)); igual(pt(e, objN(e, 0, LH)), [3, 3]); const m = mao(e), v = vida(e, 0);
  mata(e, LH); ok(cemit(e).includes(LH), 'morreu'); igual(vida(e, 0), v + 3, '+3 de vida'); igual(mao(e), m - 1 + 3, 'saiu o Doom Blade e comprei 3');
});
prova('Lifeblood Hydra', 'o poder é o que ela tem ao morrer: marcadores a mais contam (X=1 + 2 marcadores = 3 → +3 vida, +3 cartas)', () => {
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Forest']], mao: [[0, LH], [0, 'Doom Blade'], [0, 'Giant Growth'], A] }); joga(e, LH, xN(1)); igual(pt(e, objN(e, 0, LH)), [1, 1]);
  objN(e, 0, LH).marc = { '+1/+1': 3 } as any; igual(pt(e, objN(e, 0, LH)), [3, 3]); const m = mao(e), v = vida(e, 0); mata(e, LH); igual(vida(e, 0), v + 3, 'poder 3'); igual(mao(e), m - 1 + 3);
});
prova('Lifeblood Hydra', 'sem marcadores (X=0) é 0/0 e morre na hora: ganho 0 e compro 0; exilada pelo Swords não "morre": nenhuma carta e nenhuma vida da Hydra', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, LH], A] }); const m = mao(e), v = vida(e, 0); joga(e, LH, xN(0)); M.abe(e); resolveTudo(e); ok(cemit(e).includes(LH), 'morreu'); igual(vida(e, 0), v); igual(mao(e), m - 1, 'só saiu a Hydra (nada comprado)');
  const f = cena({ campo: [...terrenos(3, 0, FO), [0, WA], [0, WA], [0, WA], [0, 'Plains']], mao: [[0, LH], [0, 'Swords to Plowshares'], A] }); joga(f, LH, xN(2)); const m2 = mao(f), v2 = vida(f, 0); joga(f, 'Swords to Plowshares', alvoN(f, LH, 0)); resolveTudo(f); ok(exilio(f).includes(LH), 'exilada'); igual(mao(f), m2 - 1, 'nada comprado'); igual(vida(f, 0), v2 + 2, 'só os 2 de vida do Swords (poder 2)');
});


// ───────── Ulvenwald Tracker: {G} Humano Xamã 1/1; {1}{G},{T}: a criatura alvo que você controla luta contra outra criatura alvo.
prova('Ulvenwald Tracker', 'Humano Xamã 1/1 de {G}; recém-entrada (enjoada) não ativa o {T}', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, UT], A] }); joga(e, UT); const o = objN(e, 0, UT); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Shaman'));
  M.avancar(e); ok(!e.perg.ops.some((o2: any) => o2.a === 'ativar' && e.objs[o2.id].n === UT), 'com enjoo de invocação não oferece o {T}');
});
/** ativo o Tracker: 1º alvo = minha criatura que luta; 2º alvo = a outra */
const luta = (e: any, quem: string, contra: string, ctrlContra = 1) => { let k = 0; ativa(e, UT, 0); resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; k++; return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (k === 1 ? quem : contra) && (k === 1 ? e.objs[o.o].ctrl === 0 : e.objs[o.o].ctrl === ctrlContra)); }); };
prova('Ulvenwald Tracker', 'minha criatura luta contra a do oponente: Gigante 3/3 mata o Urso 2/2 e sobrevive com 2 de dano; custa {1}{G}', () => {
  const e = cena({ campo: [[0, UT, { obj: { doente: false } }], [0, HG], [1, GB], ...terrenos(2, 0, FO)], mao: [A] }); luta(e, HG, GB); ok(!noCampo(e, 1).includes(GB), 'o Urso morreu'); ok(noCampo(e, 0).includes(HG)); igual(objN(e, 0, HG).dano, 2, 'o Gigante levou 2'); ok(objN(e, 0, UT).virada, 'o Tracker virou'); igual(e.campo.filter((i: number) => e.objs[i].n === FO && !e.objs[i].virada).length, 0, 'gastou {1}{G}');
  const f = cena({ campo: [[0, UT, { obj: { doente: false } }], [0, HG], [1, GB], [0, FO]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === UT), 'com uma mana só não');
});
prova('Ulvenwald Tracker', 'luta é dano mútuo e só com os dois no campo: Urso 2/2 contra Gigante 3/3 do oponente morre e causa 2 nele; o Tracker pode ser o lutador (1/1)', () => {
  const e = cena({ campo: [[0, UT, { obj: { doente: false } }], [0, GB], [1, HG], ...terrenos(2, 0, FO)], mao: [A] }); luta(e, GB, HG); ok(!noCampo(e, 0).includes(GB), 'meu Urso morreu'); ok(noCampo(e, 1).includes(HG)); igual(objN(e, 1, HG).dano, 2, 'o Gigante levou 2');
  const f = cena({ campo: [[0, UT, { obj: { doente: false } }], [1, GB], ...terrenos(2, 0, FO)], mao: [A] }); luta(f, UT, GB); ok(!noCampo(f, 0).includes(UT), 'o Tracker 1/1 morreu'); igual(objN(f, 1, GB).dano, 1, 'causou 1');
});
prova('Ulvenwald Tracker', '"outra criatura": pode lutar contra criatura MINHA também, mas nunca contra si mesma (a 2ª pergunta não oferece a escolhida)', () => {
  const e = cena({ campo: [[0, UT, { obj: { doente: false } }], [0, HG], [0, GB], ...terrenos(2, 0, FO)], mao: [A] }); ativa(e, UT, 0); let primeiro = ''; let segundo: string[] = []; let k = 0;
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; k++; if (k === 1) { primeiro = HG; return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG); } segundo = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB); });
  ok(!segundo.includes(HG), 'o Gigante não aparece de novo: ' + segundo); ok(!noCampo(e, 0).includes(GB), 'meu Urso morreu lutando'); igual(objN(e, 0, HG).dano, 2);
});


// ───────── Arcanis the Omnipotent: {3}{U}{U}{U} Mago lendário 3/4; {T}: compre três cartas; {2}{U}{U}: devolva Arcanis à mão do dono.
const ARC = 'Arcanis the Omnipotent';
prova('Arcanis the Omnipotent', 'Mago lendário 3/4 de {3}{U}{U}{U} (três azuis); {T}: compro três cartas (enjoado não pode no turno que entrou)', () => {
  const a = cena({ campo: [...terrenos(3, 0, WA), ...terrenos(2, 0, 'Island')], mao: [[0, ARC], A] }); ok(!podeConjurar(a, ARC), 'só dois {U}');
  const e = cena({ campo: [...terrenos(3, 0, WA), ...terrenos(3, 0, 'Island')], mao: [[0, ARC], A] }); joga(e, ARC); const o = objN(e, 0, ARC); igual(pt(e, o), [3, 4]); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Wizard')); M.avancar(e); ok(!e.perg.ops.some((x: any) => x.a === 'ativar' && e.objs[x.id].n === ARC && x.k === 0), 'enjoado: sem {T}');
  const f = cena({ campo: [[0, ARC, { obj: { doente: false } }]], mao: [A] }); const m = mao(f), g = grim(f); ativa(f, ARC, 0); resolveTudo(f); igual(mao(f), m + 3, 'comprei três'); igual(grim(f), g - 3); ok(objN(f, 0, ARC).virada, 'virou'); M.avancar(f); ok(!f.perg.ops.some((x: any) => x.a === 'ativar' && f.objs[x.id].n === ARC && x.k === 0), 'só uma vez por turno');
});
prova('Arcanis the Omnipotent', '{2}{U}{U}: volta à mão do dono (posso comprar três e devolver no mesmo turno; depois reconjurar); sem {U}{U} não oferece', () => {
  const e = cena({ campo: [[0, ARC, { obj: { doente: false } }], ...terrenos(2, 0, WA), ...terrenos(2, 0, 'Island')], mao: [A] }); const m = mao(e); ativaK(e, ARC, 0); resolveTudo(e); igual(mao(e), m + 3); ativaK(e, ARC, 1); resolveTudo(e); ok(!noCampo(e, 0).includes(ARC), 'saiu do campo'); ok(naZona(e, 0, 'mao').includes(ARC), 'na mão'); igual(mao(e), m + 4);
  const f = cena({ campo: [[0, ARC, { obj: { doente: false } }], ...terrenos(4, 0, WA), [0, 'Island']], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((x: any) => x.a === 'ativar' && x.k === 1 && f.objs[x.id].n === ARC), 'um {U} só não paga {U}{U}');
});
prova('Arcanis the Omnipotent', 'devolvido e reconjurado, é uma permanente nova: enjoado de novo (sem {T} no turno em que entra)', () => {
  const e = cena({ campo: [[0, ARC, { obj: { doente: false } }], ...terrenos(4, 0, WA), ...terrenos(6, 0, 'Island')], mao: [A] }); ativaK(e, ARC, 1); resolveTudo(e); joga(e, ARC); const o = objN(e, 0, ARC); ok(o, 'reconjurada'); M.avancar(e); ok(!e.perg.ops.some((x: any) => x.a === 'ativar' && e.objs[x.id].n === ARC && x.k === 0), 'enjoo outra vez');
});


// ───────── Overlord of the Floodpits: {3}{U}{U} Encantamento Criatura 5/3 com voar; iminente 4—{1}{U}{U}; ao entrar ou atacar: compre duas, depois descarte uma.
const OF = 'Overlord of the Floodpits';
const tempo = (o: any) => (o.marc as any)?.time || 0;
const jogaOpc = (e: any, n: string, iminente: boolean, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.iminente === iminente) : -1, f)); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };
prova('Overlord of the Floodpits', 'custo cheio {3}{U}{U}: é criatura 5/3 voadora e encantamento Avatar Horror; ao entrar compro duas e descarto uma (+1 carta líquida)', () => {
  const e = cena({ campo: [...terrenos(3, 0, WA), ...terrenos(2, 0, 'Island')], mao: [[0, OF], A] }); const m = mao(e), g = grim(e); jogaOpc(e, OF, false); const o = objN(e, 0, OF); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Enchantment'), 'Encantamento Criatura'); igual(pt(e, o), [5, 3]); ok(kw(e, o, 'voar'), 'voar'); ok(M.dadoDe(e, o).sub.includes('Avatar') && M.dadoDe(e, o).sub.includes('Horror')); igual(tempo(o), 0);
  igual(mao(e), m - 1 + 2 - 1, 'saiu a carta, comprei 2, descartei 1'); igual(grim(e), g - 2); igual(cemit(e).length, 1, 'uma carta descartada');
});
prova('Overlord of the Floodpits', 'iminente 4 por {1}{U}{U}: entra com quatro marcadores de tempo e NÃO é criatura; ao entrar já compro duas e descarto uma', () => {
  const e = cena({ campo: [...terrenos(3, 0, WA), ...terrenos(2, 0, 'Island')], mao: [[0, OF], A] }); const m = mao(e); jogaOpc(e, OF, true); const o = objN(e, 0, OF); igual(tempo(o), 4, 'quatro marcadores'); ok(!M.temTipo(e, o, 'Creature'), 'não é criatura'); ok(M.temTipo(e, o, 'Enchantment'), 'segue encantamento');
  igual(e.campo.filter((i: number) => e.objs[i].ctrl === 0 && M.temTipo(e, e.objs[i], 'Land') && !e.objs[i].virada).length, 2, 'pagou só {1}{U}{U}'); igual(mao(e), m - 1 + 2 - 1, 'comprou 2 e descartou 1'); const f = cena({ campo: [...terrenos(3, 0, WA), ...terrenos(1, 0, 'Island')], mao: [[0, OF], A] }); M.avancar(f); igual(f.perg.ops.filter((x: any) => x.a === 'conjurar' && f.objs[x.id].n === OF).length, 0, 'com 1 {U} só não');
});
prova('Overlord of the Floodpits', 'no MEU final tira um marcador de tempo; NÃO tira no final do oponente; ao tirar o último vira criatura 5/3 voadora', () => {
  const e = cena({ campo: [...terrenos(3, 0, WA), ...terrenos(2, 0, 'Island')], mao: [[0, OF], A] }); jogaOpc(e, OF, true); const o = objN(e, 0, OF); passoFinal(e); igual(tempo(o), 3, 'minha etapa final: 3'); igual(e.turno.ativo, 1, 'passou para o oponente');
  passoFinal(e); igual(tempo(o), 3, 'a etapa final dele não tira'); igual(e.turno.ativo, 0, 'voltou a mim'); o.marc = { time: 1 } as any; passoFinal(e); igual(tempo(o), 0); ok(M.temTipo(e, o, 'Creature'), 'virou criatura'); igual(pt(e, o), [5, 3]); ok(kw(e, o, 'voar'));
});
prova('Overlord of the Floodpits', 'ao atacar (já criatura, custo cheio) compro duas e descarto uma de novo; 5 de dano voando', () => {
  const e = cena({ campo: [[0, OF, { obj: { doente: false } }]], mao: [A] }); const m = mao(e); segue(e); ataca(e, [OF]); igual(vida(e, 1), 35, '5 de dano'); igual(mao(e), m + 2 - 1, 'comprou 2 e descartou 1 ao atacar');
});
prova('Overlord of the Floodpits', 'iminente com marcadores de tempo NÃO é criatura: não pode ser declarada atacante (o turno passa sem oferecer o ataque)', () => {
  const f = cena({ campo: [...terrenos(3, 0, WA), ...terrenos(2, 0, 'Island')], mao: [[0, OF], A] }); jogaOpc(f, OF, true); const o = objN(f, 0, OF); o.doente = false; const n = f.turno.n; let viu = false;
  andaAte(f, 'final', (p: any) => { if (p.ops.some((y: any) => y.a === 'atacar' && y.id === o.id)) viu = true; return -1; });
  igual([f.turno.n, f.turno.passo], [n, 'final'], 'mesmo turno, etapa final'); igual(tempo(o), 4, 'ainda iminente'); ok(!viu, 'não é criatura: não ataca');
  const g = cena({ campo: [[0, OF, { obj: { doente: false } }]], mao: [A] }); let viuG = false; const og = objN(g, 0, OF), ng = g.turno.n;
  andaAte(g, 'final', (p: any) => { if (p.ops.some((y: any) => y.a === 'atacar' && y.id === og.id)) viuG = true; return -1; }); igual(g.turno.n, ng); ok(viuG, 'controle: já criatura (sem marcadores) é oferecida');
});


// ───────── Zellix, Sanity Flayer: {2}{U} Horror lendário 2/3; sempre que um jogador moer uma ou mais criaturas, crie uma ficha Horror preta 1/1; {1},{T}: o jogador alvo mói três; Escolha um Antecedente.
const ZX = 'Zellix, Sanity Flayer';
const horrores = (e: any) => fichas(e).filter((o: any) => M.dadoDe(e, o).sub?.includes('Horror'));
const zellix = (e: any, jog: number) => { ativa(e, ZX, 0); resolveTudo(e, ou(alvoJ(jog), (p: any) => -1)); };
prova('Zellix, Sanity Flayer', 'Horror lendário 2/3 de {2}{U} com "escolha um Antecedente"', () => {
  const e = cena({ campo: [...terrenos(2, 0, WA), [0, 'Island']], mao: [[0, ZX], A] }); joga(e, ZX); const o = objN(e, 0, ZX); igual(pt(e, o), [2, 3]); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Horror')); ok(kw(e, o, 'escolhaAntecedente'), 'Choose a Background');
  const f = cena({ campo: terrenos(3, 0, WA), mao: [[0, ZX], A] }); ok(!podeConjurar(f, ZX), 'sem {U} não');
});
prova('Zellix, Sanity Flayer', '{1},{T}: o oponente mói três; se alguma é criatura crio UMA ficha Horror preta 1/1 (um evento, não uma por carta)', () => {
  const e = cena({ campo: [[0, ZX, { obj: { doente: false } }], [0, WA]], mao: [A] }); for (const n of [GB, HG, GB]) e.por(1, n, { zona: 'grimorio' }); const g = grim(e, 1); zellix(e, 1);
  igual(grim(e, 1), g - 3, 'moeu três'); igual(cemit(e, 1).length, 3); igual(horrores(e).length, 1, 'uma ficha só (três criaturas, um evento)'); const h = horrores(e)[0]; igual(pt(e, h), [1, 1]); igual(M.dadoDe(e, h).cores, 'B'); ok(M.temTipo(e, h, 'Creature')); ok(objN(e, 0, ZX).virada, 'Zellix virou');
});
prova('Zellix, Sanity Flayer', 'sem criatura entre as moídas não cria ficha; uma criatura entre três já basta', () => {
  const e = cena({ campo: [[0, ZX, { obj: { doente: false } }], [0, WA]], mao: [A] }); for (const n of ['Shock', 'Opt', 'Brainstorm']) e.por(1, n, { zona: 'grimorio' }); zellix(e, 1); igual(cemit(e, 1).length, 3); igual(horrores(e).length, 0, 'só mágicas: nada');
  const f = cena({ campo: [[0, ZX, { obj: { doente: false } }], [0, WA]], mao: [A] }); for (const n of ['Shock', GB, 'Opt']) f.por(1, n, { zona: 'grimorio' }); zellix(f, 1); igual(horrores(f).length, 1, 'uma criatura entre três: uma ficha');
});
prova('Zellix, Sanity Flayer', '"sempre que UM JOGADOR": também quando EU me moo (alvo eu mesmo) e crio a ficha', () => {
  const e = cena({ campo: [[0, ZX, { obj: { doente: false } }], [0, WA]], mao: [A] }); for (const n of [HG, 'Shock', 'Opt']) e.por(0, n, { zona: 'grimorio' }); const g = grim(e, 0); zellix(e, 0); igual(grim(e, 0), g - 3); ok(cemit(e, 0).includes(HG), 'o Gigante moído'); igual(horrores(e).length, 1, 'ficha pela minha própria moagem');
});
prova('Zellix, Sanity Flayer', 'custa {1} além do {T}: sem mana ou enjoado não oferece', () => {
  const e = cena({ campo: [[0, ZX, { obj: { doente: false } }]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === ZX), 'sem {1} não');
  const f = cena({ campo: [[0, ZX, { doente: true }], [0, WA]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === ZX), 'enjoado não');
});


// ───────── Gimli of the Glittering Caves: {2}{R} Anão Guerreiro lendário 1/1 com golpe duplo; sempre que outra criatura lendária sua entrar, ponha um marcador +1/+1; ao causar dano de combate a um jogador, crie um Tesouro.
prova('Gimli of the Glittering Caves', 'Anão Guerreiro lendário 1/1 de {2}{R} com golpe duplo', () => {
  const e = cena({ campo: [...terrenos(2, 0, WA), [0, 'Mountain']], mao: [[0, GI], A] }); joga(e, GI); const o = objN(e, 0, GI); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'golpeDuplo'), 'golpe duplo'); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Dwarf') && M.dadoDe(e, o).sub.includes('Warrior')); igual(mais1(o), 0, 'ele mesmo não conta');
  const f = cena({ campo: terrenos(3, 0, WA), mao: [[0, GI], A] }); ok(!podeConjurar(f, GI), 'sem {R} não');
});
prova('Gimli of the Glittering Caves', 'outra criatura LENDÁRIA minha entra: +1 marcador (Zellix conjurada → 2/2; Arcanis em seguida → 3/3); criatura comum não conta', () => {
  const e = cena({ campo: [[0, GI], ...terrenos(6, 0, 'Island'), ...terrenos(6, 0, WA)], mao: [[0, ZX], [0, ARC], [0, GB], A] }); joga(e, ZX); igual(mais1(objN(e, 0, GI)), 1); igual(pt(e, objN(e, 0, GI)), [2, 2]); joga(e, ARC); igual(mais1(objN(e, 0, GI)), 2); igual(pt(e, objN(e, 0, GI)), [3, 3]);
  const f = cena({ campo: [[0, GI], [0, FO], [0, FO], [0, 'Island'], [0, WA]], mao: [[0, GB], A] }); joga(f, GB); igual(mais1(objN(f, 0, GI)), 0, 'Urso comum: nada');
});
prova('Gimli of the Glittering Caves', 'só lendária MINHA: o oponente conjura a Zellix dele no turno dele e eu não ganho marcador (controle: a minha dá +1)', () => {
  const g = cena({ campo: [[0, GI], [1, 'Island'], [1, 'Island'], [1, 'Island']], mao: [A] }); g.por(1, ZX, { zona: 'mao' }); Object.assign(g.turno, { ativo: 1, primeiro: 0 }); M.avancar(g); igual(g.perg.j, 1, 'a prioridade é dele'); conj(g, ZX); resolveTudo(g);
  ok(noCampo(g, 1).includes(ZX), 'Zellix dele entrou'); igual(mais1(objN(g, 0, GI)), 0, 'nada para mim');
});
prova('Gimli of the Glittering Caves', 'golpe duplo: causa dano ao jogador duas vezes (1+1) e cria DOIS Tesouros; bloqueado por criatura não cria nenhum', () => {
  const e = cena({ campo: [[0, GI, { obj: { doente: false } }]], mao: [A] }); segue(e); ataca(e, [GI]); igual(vida(e, 1), 38, 'dois golpes de 1'); const t = fichas(e).filter((o: any) => M.dadoDe(e, o).sub?.includes('Treasure')); igual(t.length, 2, 'dois Tesouros'); ok(t.every((o: any) => M.temTipo(e, o, 'Artifact')));
  const f = cena({ campo: [[0, GI, { obj: { doente: false } }], [1, 'Wall of Omens']], mao: [A] }); segue(f); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GI)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  igual(vida(f, 1), 40); igual(fichas(f).length, 0, 'sem Tesouro');
});
prova('Gimli of the Glittering Caves', 'cresce e depois bate mais forte: com 2 marcadores (3/3) o golpe duplo dá 6 e dois Tesouros', () => {
  const e = cena({ campo: [[0, GI, { obj: { doente: false } }]], mao: [A] }); objN(e, 0, GI).marc = { '+1/+1': 2 } as any; igual(pt(e, objN(e, 0, GI)), [3, 3]); segue(e); ataca(e, [GI]); igual(vida(e, 1), 34, '3 + 3'); igual(fichas(e).length, 2);
});
