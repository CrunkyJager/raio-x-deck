// src/motor/testes/prova/mesa-reprova92.test.ts — EXARCH nuvem 30/12: ângulos extras das cartas consertadas no wraith-faltas21-15/18. Esperado: Oracle (Scryfall).
import { prova, cena, M, ok, igual, naZona, noCampo, objN, conj, resolveTudo, ativa, terrenos, andaAte } from './ajuda';
const URSO = 'Grizzly Bears', ELFO = 'Llanowar Elves';
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };
const m1 = (e: any, j: number, n: string) => (objN(e, j, n).marc as any)['+1/+1'] || 0;
const alvosDiv = (e: any, nomes: string[], v: number) => { let n = 0; return (p: any) => p.tipo === 'alvo' ? (n < nomes.length ? p.ops.findIndex((o: any) => o.a === 'alvo' && e.objs[o.o]?.n === nomes[n++]) : p.ops.findIndex((o: any) => o.a === 'pronto')) : p.tipo === 'dividir' ? p.ops.findIndex((o: any) => o.v === v) : sim(p); };

// Infinite Guideline Station: sozinha ela é a única multicolorida (1 Robô)
const IG = 'Infinite Guideline Station';
prova(IG, 'ao entrar sem outra multicolorida: só 1 Robô 2/2 (ela mesma conta), virado', () => {
  const e = cena({ campo: [...['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'].map(t => [0, t]), [0, URSO]], mao: [[0, IG]] });
  M.avancar(e); conj(e, IG); resolveTudo(e, sim);
  const r = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === 0);
  igual([r.length, r.every((o: any) => o.virada), M.poder(e, r[0])], [1, true, 2]);
});

// Garruk, Veiled Butcher −2 em 3 jogadores: cada jogador sacrifica; a Besta 4/4 com atropelar só se você sacrificou
const GV = 'Garruk, Veiled Butcher';
for (const minha of [true, false]) prova(GV, `−2 em 3 jogadores: os dois oponentes sacrificam; Besta 4/4 atropelar só se você sacrificou (${minha ? 'com' : 'sem'} criatura sua)`, () => {
  const e = cena({ jogs: 3, campo: [[0, GV], ...(minha ? [[0, URSO]] : []), [1, URSO], [2, URSO]] }); leal(e, GV, 5); ativa(e, GV, 1); resolveTudo(e, sim);
  igual([noCampo(e, 1).includes(URSO), noCampo(e, 2).includes(URSO), noCampo(e, 0).includes(URSO)], [false, false, false]);
  const bestas = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === 0);
  igual(bestas.length, minha ? 1 : 0);
  if (minha) igual([M.poder(e, bestas[0]), M.temKw(e, bestas[0], 'atropelar')], [4, true]);
});
prova(GV, '−2: o oponente sem criatura não sacrifica nada, e você, tendo sacrificado, ganha a Besta', () => {
  const e = cena({ campo: [[0, GV], [0, URSO]] }); leal(e, GV, 5); ativa(e, GV, 1); resolveTudo(e, sim);
  const f = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === 0);
  igual([noCampo(e, 0).includes(URSO), f.length, M.poder(e, f[0])], [false, 1, 4]);
});

// Invasion of Kamigawa: o dano de OUTRA fonte não compra
const IK = 'Invasion of Kamigawa';
prova(IK, 'Rooftop Saboteurs: dano de combate de outra criatura sua ao jogador não compra', () => {
  const e = cena({ campo: [[0, IK], [0, URSO]] }); for (let k = 0; k < 3; k++) e.por(0, 'Island', { zona: 'grimorio' });
  const s = objN(e, 0, IK); (s as any).face = 0; const u = objN(e, 0, URSO);
  M.evento(e, { ev: 'dano', fonte: u.id, fctrl: 0, combate: true, q: 2, jog: 1 }); (e as any).perg = null; M.avancar(e); resolveTudo(e, sim);
  igual(naZona(e, 0, 'mao').length, 0);
});

// Cloudspire Skycycle: só alvos seus
const CS = 'Cloudspire Skycycle';
prova(CS, 'ao entrar: criatura do oponente não é alvo (os dois contadores ficam na sua); sem outra criatura sua não quebra', () => {
  const e = cena({ campo: [[0, URSO], [1, ELFO], ...terrenos(2), ...terrenos(2, 0, 'Plains')], mao: [[0, CS]] });
  M.avancar(e); conj(e, CS); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'alvo' && e.objs[o.o]?.n === ELFO) : p.tipo === 'dividir' ? p.ops.findIndex((o: any) => o.v === 2) : sim(p));
  igual([m1(e, 0, URSO), m1(e, 1, ELFO), m1(e, 0, CS)], [2, 0, 0]);
  const f = cena({ campo: [...terrenos(2), ...terrenos(2, 0, 'Plains')], mao: [[0, CS]] }); M.avancar(f); conj(f, CS); resolveTudo(f, sim);
  ok(noCampo(f, 0).includes(CS) && m1(f, 0, CS) === 0, 'entrou sem contador em si mesmo');
});

// Ajani: três alvos (1 em cada) e nenhum alvo
const AJ = 'Ajani, Sleeper Agent';
prova(AJ, '−3: três criaturas alvo recebem 1 cada (inclusive a do oponente), todas ganham vigilância', () => {
  const e = cena({ campo: [[0, AJ], [0, URSO], [0, ELFO], [1, 'Hill Giant']] }); leal(e, AJ, 4);
  ativa(e, AJ, 1); resolveTudo(e, alvosDiv(e, [URSO, ELFO, 'Hill Giant'], 1));
  igual([m1(e, 0, URSO), m1(e, 0, ELFO), m1(e, 1, 'Hill Giant')], [1, 1, 1]); ok(M.temKw(e, objN(e, 1, 'Hill Giant'), 'vigilancia'));
  igual(objN(e, 0, AJ).marc.loyalty, 1);
});
prova(AJ, '−3 com nenhum alvo ("até três"): paga a lealdade e não dá erro', () => {
  const e = cena({ campo: [[0, AJ], [0, URSO]] }); leal(e, AJ, 4);
  ativa(e, AJ, 1); resolveTudo(e, alvosDiv(e, [], 1));
  igual([m1(e, 0, URSO), objN(e, 0, AJ).marc.loyalty], [0, 1]);
});

// Prahv: 5 mana não basta; a prevenção vale só neste turno
const PR = 'Prahv, Spires of Order', PP = 'Prodigal Pyromancer';
prova(PR, 'sem os 6 de mana não ativa a prevenção (5 terrenos + o próprio Prahv)', () => {
  const e = cena({ campo: [[0, PR], ...terrenos(3, 0, 'Plains'), ...terrenos(2, 0, 'Island'), [1, PP]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PR && o.k === 1), 'a prevenção não deveria ser oferecida');
});
prova(PR, 'a prevenção acaba no fim do turno: no turno seguinte a fonte causa dano', () => {
  const e = cena({ campo: [[0, PR], ...terrenos(3, 0, 'Plains'), ...terrenos(3, 0, 'Island'), [1, PP]] });
  const pp = objN(e, 1, PP);
  ativa(e, PR, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => e.objs[o.o]?.n === PP) : -1);
  igual(M.substDano(e, 2, { fonte: pp, jog: 0 }), 0, 'prevenido neste turno');
  const n0 = e.turno.n; andaAte(e, 'final'); andaAte(e, 'principal1');
  while ((e.turno.n === n0 || e.turno.ativo !== 0) && !e.fim) { andaAte(e, 'final'); andaAte(e, 'principal1'); }
  ok(e.turno.n > n0, 'virou o turno'); igual(M.substDano(e, 2, { fonte: pp, jog: 0 }), 2, 'turno seguinte: passa');
});

// Sorin −8: acaba no fim do turno
const SV = 'Sorin, Vampire Lord', VN = 'Vampire Nighthawk';
prova(SV, '−8: no turno seguinte o Vampiro já não tem "{T}: ganhe o controle"', () => {
  const tem = (e: any) => e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === VN).length;
  const e = cena({ campo: [[0, SV], [0, VN], [1, URSO]] }); leal(e, SV, 8); ativa(e, SV, 2); resolveTudo(e);
  const antes = tem(e); ok(antes >= 1, 'com a habilidade neste turno');
  const n0 = e.turno.n; andaAte(e, 'final'); andaAte(e, 'principal1');
  while ((e.turno.n === n0 || e.turno.ativo !== 0) && !e.fim) { andaAte(e, 'final'); andaAte(e, 'principal1'); }
  ok(e.turno.n > n0, 'virou o turno'); if (!e.perg) M.avancar(e);
  igual(e.perg ? tem(e) : 0, 0, 'habilidade acabou');
});
prova(PR, '"uma fonte à sua escolha" não é alvo: criatura com resistência (Slippery Bogle) pode ser a fonte escolhida', () => {
  const e = cena({ campo: [[0, PR], ...terrenos(3, 0, 'Plains'), ...terrenos(3, 0, 'Island'), [1, 'Slippery Bogle']] });
  const sb = objN(e, 1, 'Slippery Bogle');
  ativa(e, PR, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => e.objs[o.o]?.n === 'Slippery Bogle') : -1);
  igual(M.substDano(e, 2, { fonte: sb, jog: 0 }), 0);
});
