// src/motor/testes/prova/sisay.test.ts — T69: cartas do deck planejamento/decks/sisay-lendas.txt (prioridade do Felipe, 11/12).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, podeConjurar, ate, atacaCom, fecha, andaAte } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sub = (e: any, o: any, t: string) => (M.dadoDe(e, o).sub || []).includes(t);
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const total = (p: any) => Object.values(p).reduce((a: number, v: any) => a + (v || 0), 0);
const maxPac = (e: any, o: any) => Math.max(0, ...pacotes(e, o).map(total));
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const naoPagar = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome); if (!e.perg) M.avancar(e);
};
const responde = (e: any, n: string, f = (_p: any) => -1) => { for (let g = 0; e.perg && e.perg.j !== 0 && g < 10; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };

// ---------- terrenos duplos (originais) ----------
for (const [t, a, b, s1, s2] of [['Badlands', 'B', 'R', 'Swamp', 'Mountain'], ['Bayou', 'B', 'G', 'Swamp', 'Forest'], ['Plateau', 'R', 'W', 'Mountain', 'Plains'],
  ['Savannah', 'G', 'W', 'Forest', 'Plains'], ['Scrubland', 'W', 'B', 'Plains', 'Swamp'], ['Taiga', 'R', 'G', 'Mountain', 'Forest'], ['Tropical Island', 'G', 'U', 'Forest', 'Island'],
  ['Tundra', 'W', 'U', 'Plains', 'Island'], ['Underground Sea', 'U', 'B', 'Island', 'Swamp'], ['Volcanic Island', 'U', 'R', 'Island', 'Mountain']] as const)
  prova(t, s1 + ' ' + s2 + ': {T}: {' + a + '} ou {' + b + '}; entra desvirado', () => {
    const e = cena({ mao: [[0, t]] }); const o = jogaTerreno(e, t); ok(!o.virada, 'desvirado'); ok(tem(pacotes(e, o), a, b), a + ' e ' + b); ok(sub(e, o, s1) && sub(e, o, s2), 'subtipos');
  });

// ---------- outros terrenos ----------
prova('Ancient Tomb', '{T}: {C}{C} e 2 de dano em você (paga Mind Stone)', () => {
  const e = cena({ campo: [[0, 'Ancient Tomb']], mao: [[0, 'Mind Stone']] }); joga(e, 'Mind Stone'); ok(noCampo(e, 0).includes('Mind Stone'), 'conjurou'); igual(e.jogs[0].vida, 38);
});
prova('Mana Confluence', '{T}, 1 de vida: qualquer cor (paga Llanowar Elves)', () => {
  const e = cena({ campo: [[0, 'Mana Confluence']], mao: [[0, 'Llanowar Elves']] }); ok(tem(pacotes(e, objN(e, 0, 'Mana Confluence')), 'W', 'U', 'B', 'R', 'G'), '5 cores');
  joga(e, 'Llanowar Elves'); ok(noCampo(e, 0).includes('Llanowar Elves'), 'conjurou'); igual(e.jogs[0].vida, 39);
});
prova("Gaea's Cradle", '{T}: {G} por criatura sua (3 criaturas → 3)', () => {
  const e = cena({ campo: [[0, "Gaea's Cradle"], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Llanowar Elves', { doente: true }]] }); igual(maxPac(e, objN(e, 0, "Gaea's Cradle")), 3);
  const s = cena({ campo: [[0, "Gaea's Cradle"]] }); igual(maxPac(s, objN(s, 0, "Gaea's Cradle")), 0, 'sem criaturas nada');
});
prova('Gemstone Caverns', '{T}: {C} sem marcador de sorte', () => {
  const e = cena({ campo: [[0, 'Gemstone Caverns']] }); const ps = pacotes(e, objN(e, 0, 'Gemstone Caverns')); ok(tem(ps, 'C'), 'C'); ok(!ps.some((p: any) => p.G || p.W), 'sem cor');
});
prova('Starting Town', 'entra desvirado no 2º turno; {T}: {C}; {T}, 1 de vida: qualquer cor', () => {
  const e = cena({ mao: [[0, 'Starting Town']] }); const o = jogaTerreno(e, 'Starting Town'); ok(!o.virada, 'turno 2: desvirado'); ok(tem(pacotes(e, o), 'C', 'W', 'U', 'B', 'R', 'G'), 'C e as 5 cores');
});

// ---------- mana ----------
for (const [c, cs] of [['Noble Hierarch', ['G', 'W', 'U']], ['Ignoble Hierarch', ['B', 'R', 'G']]] as const)
  prova(c, '{T}: {' + cs.join('}, {') + '}; exaltado (ataca sozinha: +1/+1)', () => {
    const e = cena({ campo: [[0, c], [0, 'Grizzly Bears']] }); ok(tem(pacotes(e, objN(e, 0, c)), ...cs), cs.join(''));
    ataca(e, 'Grizzly Bears'); igual(e.jogs[1].vida, 37, '2 + 1 do exaltado');
  });
prova('Bloom Tender', '{T}: uma mana de cada cor entre suas permanentes (G + R do Goblin King → 2)', () => {
  const e = cena({ campo: [[0, 'Bloom Tender'], [0, 'Goblin King']] }); const ps = pacotes(e, objN(e, 0, 'Bloom Tender'));
  ok(ps.some((p: any) => p.G >= 1 && p.R >= 1 && total(p) === 2), 'G+R: ' + JSON.stringify(ps));
});
prova('Faeburrow Elder', 'vigilância; +1/+1 por cor entre suas permanentes; {T}: uma de cada cor', () => {
  const e = cena({ campo: [[0, 'Faeburrow Elder'], [0, 'Goblin King']] }); const f = objN(e, 0, 'Faeburrow Elder'); ok(M.temKw(e, f, 'vigilancia'), 'vigilância');
  igual(pt(e, f), [3, 3], 'G, W, R: 0/0 + 3'); ok(pacotes(e, f).some((p: any) => p.G >= 1 && p.W >= 1 && p.R >= 1), 'GWR');
});
prova('Mana Vault', '{T}: {C}{C}{C}; não desvira na sua etapa de desvirar', () => {
  const e = cena({ campo: [[0, 'Mana Vault']] }); igual(maxPac(e, objN(e, 0, 'Mana Vault')), 3);
  const s = cena({ campo: [[0, 'Mana Vault', { virada: true }], [0, 'Sol Ring', { virada: true }]] }); s.turno.ativo = 1; s.turno.passo = 'final';
  andaAte(s, 'principal1', (p: any) => p.tipo === 'talvez' ? 1 : -1); igual(s.turno.ativo, 0); ok(objN(s, 0, 'Mana Vault').virada, 'Mana Vault segue virado'); ok(!objN(s, 0, 'Sol Ring').virada, 'Sol Ring desvirou');
});
prova('Chromatic Orrery', '{T}: {C}{C}{C}{C}{C}', () => {
  const e = cena({ campo: [[0, 'Chromatic Orrery']] }); igual(maxPac(e, objN(e, 0, 'Chromatic Orrery')), 5);
});
prova('Relic of Legends', '{T}: qualquer cor; virar criatura lendária sua: qualquer cor', () => {
  const e = cena({ campo: [[0, 'Relic of Legends']] }); ok(tem(pacotes(e, objN(e, 0, 'Relic of Legends')), 'W', 'U', 'B', 'R', 'G'), '5 cores');
});
prova('Delighted Halfling', '{T}: {C}; {T}: qualquer cor só para mágica lendária', () => {
  const e = cena({ campo: [[0, 'Delighted Halfling']], mao: [[0, 'Llanowar Elves']] }); ok(tem(pacotes(e, objN(e, 0, 'Delighted Halfling')), 'C'), 'C');
  ok(!podeConjurar(e, 'Llanowar Elves'), 'Elves não é lendário: o {G} não serve');
});
prova('Mox Diamond', 'descarta um terreno para entrar; {T}: qualquer cor', () => {
  const e = cena({ mao: [[0, 'Mox Diamond'], [0, 'Forest']] }); joga(e, 'Mox Diamond', ou(sim, pega(e, 'Forest')));
  ok(noCampo(e, 0).includes('Mox Diamond'), 'no campo'); ok(naZona(e, 0, 'cemiterio').includes('Forest'), 'Forest descartada');
  ok(tem(pacotes(e, objN(e, 0, 'Mox Diamond')), 'W', 'U', 'B', 'R', 'G'), '5 cores');
  const s = cena({ mao: [[0, 'Mox Diamond']] }); joga(s, 'Mox Diamond'); ok(naZona(s, 0, 'cemiterio').includes('Mox Diamond'), 'sem terreno: cemitério');
});
prova('Chrome Mox', 'imprime carta não-artefato não-terreno da mão; {T}: mana das cores dela', () => {
  const e = cena({ mao: [[0, 'Chrome Mox'], [0, 'Shock']] }); joga(e, 'Chrome Mox', ou(sim, pega(e, 'Shock')));
  ok(naZona(e, 0, 'exilio').includes('Shock'), 'Shock exilado'); const ps = pacotes(e, objN(e, 0, 'Chrome Mox')); ok(tem(ps, 'R'), 'R'); ok(!ps.some((p: any) => p.G || p.U), 'só vermelho');
});
prova('Kinnan, Bonder Prodigy', 'virar permanente não-terreno para mana: +1 do mesmo tipo (Sol Ring dá 3)', () => {
  const e = cena({ campo: [[0, 'Kinnan, Bonder Prodigy'], [0, 'Sol Ring']], mao: [[0, 'Chromatic Orrery']] }); igual(maxPac(e, objN(e, 0, 'Sol Ring')), 3);
});

// ---------- mágicas ----------
prova('Dismember', '{B/P}{B/P} pagos com 4 de vida: criatura alvo −5/−5', () => {
  const e = cena({ campo: [[0, 'Wastes'], [1, 'Hill Giant']], mao: [[0, 'Dismember']] }); joga(e, 'Dismember', pega(e, 'Hill Giant'));
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'morreu'); igual(e.jogs[0].vida, 36);
});
prova('Abrupt Decay', 'destrói permanente não-terreno com VM 3 ou menos', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], [1, 'Sol Ring'], [1, 'Meteor Golem']], mao: [[0, 'Abrupt Decay']] }); joga(e, 'Abrupt Decay', pega(e, 'Sol Ring'));
  ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'destruído');
});
prova("Eladamri's Call", 'busca criatura no grimório e põe na mão', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Plains']], mao: [[0, "Eladamri's Call"]] }); e.por(0, 'Hill Giant', { zona: 'grimorio' });
  joga(e, "Eladamri's Call", (p: any) => p.tipo === 'escolherCarta' ? Math.max(0, pega(e, 'Hill Giant')(p)) : -1); ok(naZona(e, 0, 'mao').includes('Hill Giant'), 'na mão');
});
prova('Swan Song', 'anula instantânea/feitiço/encantamento; o dono ganha Pássaro 2/2 voador', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, 'Swan Song']] }); oponenteConjura(e, 'Brainstorm'); responde(e, 'Swan Song');
  ok(naZona(e, 1, 'cemiterio').includes('Brainstorm'), 'anulada'); const f = fichas(e, 1); igual(f.length, 1); igual(pt(e, f[0]), [2, 2]); ok(M.temKw(e, f[0], 'voar'), 'voa');
});
prova('Mental Misstep', 'anula mágica de VM 1 (paga {U/P} com 2 de vida)', () => {
  const e = cena({ mao: [[0, 'Mental Misstep']] }); oponenteConjura(e, 'Brainstorm'); responde(e, 'Mental Misstep');
  ok(naZona(e, 1, 'cemiterio').includes('Brainstorm'), 'anulada'); igual(e.jogs[0].vida, 38);
});

// ---------- gatilhos ----------
prova('Rhystic Study', 'oponente conjura e não paga {1}: você compra', () => {
  const e = cena({ campo: [[0, 'Rhystic Study']] }); const m0 = mao(e); oponenteConjura(e, 'Opt', 1); resolveTudo(e, ou(naoPagar, sim)); igual(mao(e), m0 + 1);
});
prova('Mystic Remora', 'oponente conjura mágica não-criatura e não paga {4}: você compra', () => {
  const e = cena({ campo: [[0, 'Mystic Remora']] }); const m0 = mao(e); oponenteConjura(e, 'Opt', 1); resolveTudo(e, ou(naoPagar, sim)); igual(mao(e), m0 + 1);
});
prova('Orcish Bowmasters', 'entra: 1 de dano a qualquer alvo e acumula Orcs 1 (Exército 0/0 com +1/+1)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Orcish Bowmasters']] }); joga(e, 'Orcish Bowmasters', alvoJ(1)); igual(e.jogs[1].vida, 39);
  const f = fichas(e); igual(f.length, 1, 'Exército'); igual(pt(e, f[0]), [1, 1]);
});
prova('Tataru Taru', 'entra: você compra 1 e o oponente alvo pode comprar 1', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains']], mao: [[0, 'Tataru Taru']] }); const m0 = mao(e); const o0 = mao(e, 1);
  joga(e, 'Tataru Taru', ou(alvoJ(1), sim)); igual(mao(e), m0 - 1 + 1, 'comprou'); igual(mao(e, 1), o0 + 1, 'oponente comprou');
});
prova('Ioreth of the Healing House', '{T}: desvira outra permanente alvo', () => {
  const e = cena({ campo: [[0, 'Ioreth of the Healing House'], [0, 'Sol Ring', { virada: true }]] }); M.avancar(e); ativa(e, 'Ioreth of the Healing House'); resolveTudo(e, pega(e, 'Sol Ring'));
  ok(!objN(e, 0, 'Sol Ring').virada, 'desvirou');
});
prova('Silence', 'oponentes não conjuram mágicas neste turno (controle: sem Silence o Shock é oferecido)', () => {
  const viuShock = (silencio: boolean) => {
    const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [1, 'Mountain']], mao: [[0, silencio ? 'Silence' : 'Opt'], [1, 'Shock']] }); if (silencio) joga(e, 'Silence'); else M.avancar(e);
    let viu = false; for (let g = 0; e.perg && g < 40 && e.turno.ativo === 0; g++) { if (e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar')) viu = true; M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); }
    return viu;
  };
  ok(viuShock(false), 'controle: sem Silence o oponente pode'); ok(!viuShock(true), 'com Silence não');
});
prova('Sisay, Weatherlight Captain', '+1/+1 por cor entre suas outras permanentes lendárias (Kinnan G+U → 4/4)', () => {
  const e = cena({ campo: [[0, 'Sisay, Weatherlight Captain'], [0, 'Kinnan, Bonder Prodigy'], [0, 'Goblin King']] }); igual(pt(e, objN(e, 0, 'Sisay, Weatherlight Captain')), [4, 4]);
});
prova('Sisay, Weatherlight Captain', '{W}{U}{B}{R}{G}: busca permanente lendária de VM menor que o poder (4, com Kinnan) e põe no campo', () => {
  const e = cena({ campo: [[0, 'Sisay, Weatherlight Captain'], [0, 'Kinnan, Bonder Prodigy'], [0, 'Plains'], [0, 'Island'], [0, 'Swamp'], [0, 'Mountain'], [0, 'Forest']] });
  e.por(0, 'Tataru Taru', { zona: 'grimorio' }); e.por(0, 'Oath of Teferi', { zona: 'grimorio' });
  M.avancar(e); ativa(e, 'Sisay, Weatherlight Captain'); const viu: string[] = [];
  resolveTudo(e, ou((p: any) => { if (p.tipo === 'escolherCarta') { viu.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return Math.max(0, pega(e, 'Tataru Taru')(p)); } return -1; }, alvoJ(1), sim));
  ok(noCampo(e, 0).includes('Tataru Taru'), 'Tataru (VM 2 < 4) no campo'); ok(!viu.includes('Oath of Teferi'), 'Oath (VM 5) não oferecido');
});

// ---------- cartas que entraram no banco depois (lote 2 do Sisay) ----------
const ilhas = (n: number) => Array(n).fill(0).map(() => [0, 'Island'] as [number, string]);
const comCmd = (e: any) => { const g = e.por(0, 'Sisay, Weatherlight Captain'); g.cmd = true; g.doente = false; return g; };
prova('Force of Will', 'paga 1 de vida e exila carta azul da mão no lugar do custo: anula mágica', () => {
  const e = cena({ mao: [[0, 'Force of Will'], [0, 'Opt']] }); oponenteConjura(e, 'Brainstorm'); responde(e, 'Force of Will', ou(pega(e, 'Opt'), sim));
  ok(naZona(e, 1, 'cemiterio').includes('Brainstorm'), 'anulada'); igual(e.jogs[0].vida, 39); ok(naZona(e, 0, 'exilio').includes('Opt'), 'Opt exilado');
});
prova('Flusterstorm', 'anula instantânea/feitiço a menos que pague {1} (oponente sem mana sobrando)', () => {
  const e = cena({ campo: ilhas(1), mao: [[0, 'Flusterstorm']] }); oponenteConjura(e, 'Brainstorm', 1); responde(e, 'Flusterstorm', ou(naoPagar, sim));
  ok(naZona(e, 1, 'cemiterio').includes('Brainstorm'), 'anulada');
});
prova('Mindbreak Trap', 'exila mágica alvo (pagando {2}{U}{U})', () => {
  const e = cena({ campo: ilhas(4), mao: [[0, 'Mindbreak Trap']] }); oponenteConjura(e, 'Brainstorm'); responde(e, 'Mindbreak Trap', pega(e, 'Brainstorm'));
  ok(naZona(e, 1, 'exilio').includes('Brainstorm'), 'exilada');
});
prova('Fierce Guardianship', 'com comandante, grátis: anula mágica não-criatura', () => {
  const e = cena({ cmd: ['Sisay, Weatherlight Captain'], mao: [[0, 'Fierce Guardianship']] }); comCmd(e); oponenteConjura(e, 'Brainstorm'); responde(e, 'Fierce Guardianship');
  ok(naZona(e, 1, 'cemiterio').includes('Brainstorm'), 'anulada');
});
prova('Strix Serenade', 'anula mágica de artefato/criatura/planeswalker; o dono ganha Pássaro 2/2 voador', () => {
  const e = cena({ campo: ilhas(1), mao: [[0, 'Strix Serenade']] }); oponenteConjura(e, 'Sol Ring'); responde(e, 'Strix Serenade');
  ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'anulada'); const f = fichas(e, 1); igual(f.length, 1); igual(pt(e, f[0]), [2, 2]); ok(M.temKw(e, f[0], 'voar'), 'voa');
});
prova('Ertai Resurrected', 'lampejo; entra: destrói outra criatura alvo e o controlador dela compra 1', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Swamp'], [0, 'Swamp'], [1, 'Hill Giant']], mao: [[0, 'Ertai Resurrected']] }); const o0 = mao(e, 1);
  M.avancar(e); conj(e, 'Ertai Resurrected'); resolveTudo(e, ou((p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 1) : -1, pega(e, 'Hill Giant'), sim));
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'destruído'); igual(mao(e, 1), o0 + 1, 'oponente comprou');
});
reprovada('Oath of Teferi', 'entra: exila outra permanente sua e ela volta no próximo passo final', 'o gatilho atrasado guarda o alvo pelo ts de antes do exílio e não acha a carta exilada (Eerie Interlude igual): ela não volta', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Island'], [0, 'Island'], [0, 'Island'], [0, 'Sol Ring']], mao: [[0, 'Oath of Teferi']] });
  joga(e, 'Oath of Teferi', pega(e, 'Sol Ring')); ok(!noCampo(e, 0).includes('Sol Ring'), 'exilado'); andaAte(e, 'limpeza', sim); ok(noCampo(e, 0).includes('Sol Ring'), 'voltou no passo final');
});
prova('Aminatou, the Fateshifter', '+1: compra 1 e põe uma carta da mão no topo', () => {
  const e = cena({ campo: [[0, 'Aminatou, the Fateshifter']], mao: [[0, 'Forest']] }); const m0 = mao(e); const g0 = e.jogs[0].zonas.grimorio.length;
  M.avancar(e); ativa(e, 'Aminatou, the Fateshifter', 0); resolveTudo(e, pega(e, 'Forest')); igual([mao(e), e.jogs[0].zonas.grimorio.length], [m0, g0]); igual(e.objs[e.jogs[0].zonas.grimorio.at(-1)!].n, 'Forest', 'Forest no topo');
});
prova('Aminatou, the Fateshifter', '−1: exila outra permanente sua e devolve ao campo (Tataru entra de novo: compra)', () => {
  const e = cena({ campo: [[0, 'Aminatou, the Fateshifter'], [0, 'Tataru Taru']] }); const m0 = mao(e);
  M.avancar(e); ativa(e, 'Aminatou, the Fateshifter', 1); resolveTudo(e, ou(pega(e, 'Tataru Taru'), alvoJ(1), sim)); ok(noCampo(e, 0).includes('Tataru Taru'), 'voltou'); igual(mao(e), m0 + 1, 'ETB de novo');
});
reprovada('Nicol Bolas, Dragon-God', '+1: você compra 1; o oponente exila carta da mão ou permanente', 'o banco escreve descartar (vai ao cemitério), não exilar carta da mão ou permanente', () => {
  const e = cena({ campo: [[0, 'Nicol Bolas, Dragon-God']], mao: [[1, 'Forest']] }); const m0 = mao(e);
  M.avancar(e); ativa(e, 'Nicol Bolas, Dragon-God', 0); resolveTudo(e); igual(mao(e), m0 + 1); igual(mao(e, 1), 0, 'oponente exilou a Forest'); ok(naZona(e, 1, 'exilio').includes('Forest'), 'no exílio');
});
prova('Nicol Bolas, Dragon-God', '−3: destrói criatura ou planeswalker alvo', () => {
  const e = cena({ campo: [[0, 'Nicol Bolas, Dragon-God'], [1, 'Hill Giant']] }); M.avancar(e); ativa(e, 'Nicol Bolas, Dragon-God', 1); resolveTudo(e, pega(e, 'Hill Giant'));
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'destruído');
});
prova('Oko, Thief of Crowns', '+2: ficha de Comida', () => {
  const e = cena({ campo: [[0, 'Oko, Thief of Crowns']] }); M.avancar(e); ativa(e, 'Oko, Thief of Crowns', 0); resolveTudo(e); const f = fichas(e); igual(f.length, 1); ok(sub(e, f[0], 'Food'), 'Comida');
});
prova('Oko, Thief of Crowns', '+1: artefato/criatura alvo vira Alce verde 3/3 sem habilidades', () => {
  const e = cena({ campo: [[0, 'Oko, Thief of Crowns'], [1, 'Serra Angel']] }); M.avancar(e); ativa(e, 'Oko, Thief of Crowns', 1); resolveTudo(e, pega(e, 'Serra Angel'));
  const a = objN(e, 1, 'Serra Angel'); igual(pt(e, a), [3, 3]); ok(!M.temKw(e, a, 'voar'), 'perdeu voar'); ok(sub(e, a, 'Elk'), 'Alce');
});
prova('Wishclaw Talisman', '{1}, {T}, tira marcador: busca qualquer carta para a mão; o oponente ganha o controle', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Wishclaw Talisman']] }); e.por(0, 'Hill Giant', { zona: 'grimorio' });
  joga(e, 'Wishclaw Talisman'); igual((objN(e, 0, 'Wishclaw Talisman').marc as any)?.wish, 3, 'entra com 3 marcadores'); M.avancar(e); ativa(e, 'Wishclaw Talisman'); resolveTudo(e, (p: any) => p.tipo === 'escolherCarta' ? Math.max(0, pega(e, 'Hill Giant')(p)) : -1);
  ok(naZona(e, 0, 'mao').includes('Hill Giant'), 'na mão'); ok(noCampo(e, 1).includes('Wishclaw Talisman'), 'oponente controla');
});
prova('Boseiju, Who Endures', 'canalizar {1}{G}: destrói artefato do oponente; ele pode buscar terreno básico', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [1, 'Sol Ring']], mao: [[0, 'Boseiju, Who Endures']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Boseiju, Who Endures'); resolveTudo(e, pega(e, 'Sol Ring'));
  ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'destruído'); ok(naZona(e, 0, 'cemiterio').includes('Boseiju, Who Endures'), 'descartado');
});
prova('Otawara, Soaring City', 'canalizar {3}{U}: devolve criatura alvo à mão do dono', () => {
  const e = cena({ campo: [...ilhas(4), [1, 'Hill Giant']], mao: [[0, 'Otawara, Soaring City']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Otawara, Soaring City'); resolveTudo(e, pega(e, 'Hill Giant'));
  ok(naZona(e, 1, 'mao').includes('Hill Giant'), 'na mão'); ok(naZona(e, 0, 'cemiterio').includes('Otawara, Soaring City'), 'descartado');
});
prova('Touch the Spirit Realm', 'entra: exila criatura alvo até sair do campo', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [1, 'Hill Giant']], mao: [[0, 'Touch the Spirit Realm']] });
  joga(e, 'Touch the Spirit Realm', pega(e, 'Hill Giant')); ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'exilado');
});
prova('Dihada, Binder of Wills', '+2: criatura lendária alvo ganha vigilância, vínculo com a vida e indestrutível', () => {
  const e = cena({ campo: [[0, 'Dihada, Binder of Wills'], [0, 'Tataru Taru']] }); M.avancar(e); ativa(e, 'Dihada, Binder of Wills', 0); resolveTudo(e, pega(e, 'Tataru Taru'));
  const t = objN(e, 0, 'Tataru Taru'); ok(M.temKw(e, t, 'vigilancia') && M.temKw(e, t, 'vinculoVida') && M.temKw(e, t, 'indestrutivel'), 'três');
});
reprovada('Dihada, Binder of Wills', '−3: revela 4, lendárias na mão, resto no cemitério e um Tesouro por carta', 'o banco não cria os Tesouros (anotado em falta)', () => {
  const e = cena({ campo: [[0, 'Dihada, Binder of Wills']] }); for (const n of ['Forest', 'Tataru Taru', 'Forest', 'Forest']) e.por(0, n, { zona: 'grimorio' });
  M.avancar(e); ativa(e, 'Dihada, Binder of Wills', 1); resolveTudo(e, sim); ok(naZona(e, 0, 'mao').includes('Tataru Taru'), 'lendária na mão'); igual(fichas(e).length, 3, '3 Tesouros');
});
prova('Tyvar, Jubilant Brawler', 'criaturas suas ativam como se tivessem ímpeto (Elves recém-chegado dá mana); +1: desvira criatura', () => {
  const e = cena({ campo: [[0, 'Tyvar, Jubilant Brawler'], [0, 'Llanowar Elves', { doente: true }]] }); ok(tem(pacotes(e, objN(e, 0, 'Llanowar Elves')), 'G'), 'Elves dá G');
  const s = cena({ campo: [[0, 'Tyvar, Jubilant Brawler'], [0, 'Grizzly Bears', { virada: true }]] }); M.avancar(s); ativa(s, 'Tyvar, Jubilant Brawler', 0); resolveTudo(s, pega(s, 'Grizzly Bears'));
  ok(!objN(s, 0, 'Grizzly Bears').virada, 'desvirou');
});
prova('The One Ring', 'indestrutível; {T}: marcador de fardo e compra 1 por marcador', () => {
  const e = cena({ campo: [[0, 'The One Ring']] }); const r = objN(e, 0, 'The One Ring'); ok(M.temKw(e, r, 'indestrutivel'), 'indestrutível'); const m0 = mao(e);
  M.avancar(e); ativa(e, 'The One Ring'); resolveTudo(e); igual(mao(e), m0 + 1);
});
prova("Legolas's Quick Reflexes", 'desvira criatura alvo; ela ganha alcance e resistência a magia', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Grizzly Bears', { virada: true }]], mao: [[0, "Legolas's Quick Reflexes"]] }); M.avancar(e); conj(e, "Legolas's Quick Reflexes"); resolveTudo(e, pega(e, 'Grizzly Bears'));
  const b = objN(e, 0, 'Grizzly Bears'); ok(!b.virada, 'desvirou'); ok(M.temKw(e, b, 'alcance') && M.temKw(e, b, 'antimagia'), 'alcance e hexproof');
});
prova('Marvin, Murderous Mimic', 'tem as habilidades ativadas das suas criaturas (Llanowar Elves: {T}: {G})', () => {
  const e = cena({ campo: [[0, 'Marvin, Murderous Mimic'], [0, 'Llanowar Elves']] }); ok(tem(pacotes(e, objN(e, 0, 'Marvin, Murderous Mimic')), 'G'), 'Marvin dá G');
});
prova('Deflecting Swat', 'com comandante, grátis: muda o alvo (Unsummon do oponente no meu urso vai para o Hill Giant dele)', () => {
  const e = cena({ cmd: ['Sisay, Weatherlight Captain'], campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Island']], mao: [[0, 'Deflecting Swat'], [1, 'Unsummon']] }); comCmd(e);
  e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const p = e.perg; let k = -1;
    if (p.j === 1 && p.tipo === 'alvo') k = pega(e, 'Grizzly Bears', 0)(p);
    else if (p.j === 1) k = p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Unsummon');
    if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar');
    M.responder(e, k, (x: any) => x.pilha.length > 0);
  }
  if (e.perg && e.perg.tipo === 'alvo') M.responder(e, pega(e, 'Grizzly Bears', 0)(e.perg), (x: any) => x.pilha.length > 0);
  ok(e.pilha.length, 'Unsummon na pilha'); if (!e.perg) M.avancar(e);
  responde(e, 'Deflecting Swat', ou(pega(e, 'Unsummon'), pega(e, 'Hill Giant', 1), sim));
  ok(noCampo(e, 0).includes('Grizzly Bears'), 'urso ficou'); ok(naZona(e, 1, 'mao').includes('Hill Giant'), 'Hill Giant voltou à mão');
});

// ---------- fila-auto do pedido felipe-1112-sisay (b652f83f e 4bf7eef6) ----------
prova('Tarnished Citadel', '{T}: {C}; {T}: qualquer cor e 3 de dano em você (paga Llanowar Elves)', () => {
  const e = cena({ campo: [[0, 'Tarnished Citadel']], mao: [[0, 'Llanowar Elves']] }); ok(tem(pacotes(e, objN(e, 0, 'Tarnished Citadel')), 'C', 'W', 'U', 'B', 'R', 'G'), 'C e 5 cores');
  joga(e, 'Llanowar Elves'); ok(noCampo(e, 0).includes('Llanowar Elves'), 'conjurou'); igual(e.jogs[0].vida, 37);
});
reprovada('Fire Covenant', 'paga X de vida: X de dano dividido entre criaturas (X=3 no Hill Giant)', 'o motor pergunta o X (vida) depois dos alvos e divide antes de saber o X (601.2b vem antes de 601.2c/d); dividir() também só lê qtd número ou "X", e o banco escreve {conta:{de:"X"}} — paga a vida e não dá dano (pedido ao WRAITHSEER)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Mountain'], [0, 'Mountain'], [1, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, 'Fire Covenant']] });
  M.avancar(e); conj(e, 'Fire Covenant'); resolveTudo(e, (p: any) => { if (p.tipo === 'x' || p.tipo === 'numero') return p.ops.findIndex((o: any) => o.n === 3 || o.x === 3 || o.v === 3); return pega(e, 'Hill Giant')(p); });
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'Hill Giant morreu'); ok(noCampo(e, 1).includes('Grizzly Bears'), 'urso ficou'); igual(e.jogs[0].vida, 37, 'pagou 3 de vida');
});
prova('Derevi, Empyrial Tactician', 'voar; entra: vira ou desvira permanente alvo', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Plains'], [0, 'Island'], [1, 'Hill Giant']], mao: [[0, 'Derevi, Empyrial Tactician']] });
  M.avancar(e); conj(e, 'Derevi, Empyrial Tactician'); resolveTudo(e, ou(sim, pega(e, 'Hill Giant'), (p: any) => p.ops.findIndex((o: any) => o.a === 'modo' && o.m === 0)));
  ok(M.temKw(e, objN(e, 0, 'Derevi, Empyrial Tactician'), 'voar'), 'voa'); ok(objN(e, 1, 'Hill Giant').virada, 'Hill Giant virado');
});
prova('Saheeli Rai', '+1: vidência 1 e 1 de dano em cada oponente', () => {
  const e = cena({ campo: [[0, 'Saheeli Rai']] }); M.avancar(e); ativa(e, 'Saheeli Rai', 0); resolveTudo(e); igual(e.jogs[1].vida, 39);
});
prova('Saheeli Rai', '−2: ficha cópia de criatura sua, também artefato, com ímpeto', () => {
  const e = cena({ campo: [[0, 'Saheeli Rai'], [0, 'Grizzly Bears']] }); M.avancar(e); ativa(e, 'Saheeli Rai', 1); resolveTudo(e, pega(e, 'Grizzly Bears'));
  const f = fichas(e); igual(f.length, 1); igual(f[0].n, 'Grizzly Bears'); ok(M.dadoDe(e, f[0]).tipos.includes('Artifact'), 'artefato'); ok(M.temKw(e, f[0], 'pressa'), 'ímpeto');
});
const opPode = (e: any, n: string) => { e.turno.ativo = 1; M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 10; g++) respE(e, (o: any) => o.a === 'passar'); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
reprovada('Lavinia, Azorius Renegade', 'oponente não conjura não-criatura com VM maior que seus terrenos (Mind Stone com 1 terreno + Sol Ring)', 'o banco não tem a restrição (anotado em falta)', () => {
  const e = cena({ campo: [[0, 'Lavinia, Azorius Renegade'], [1, 'Island'], [1, 'Sol Ring']], mao: [[1, 'Mind Stone']] }); ok(!opPode(e, 'Mind Stone'), 'barrado');
});
reprovada('Lavinia, Azorius Renegade', 'oponente conjura mágica sem gastar mana: anulada (Ornithopter)', 'o gatilho dispara (log: "gatilho de Lavinia") mas o Ornithopter entra assim mesmo; Boromir, Warden of the Tower tem o mesmo gatilho (pedido ao WRAITHSEER)', () => {
  const e = cena({ campo: [[0, 'Lavinia, Azorius Renegade']] }); oponenteConjura(e, 'Ornithopter', 0); resolveTudo(e);
  ok(naZona(e, 1, 'cemiterio').includes('Ornithopter'), 'anulada'); ok(!noCampo(e, 1).includes('Ornithopter'), 'não entrou');
});
prova('Niambi, Esteemed Speaker', 'lampejo; entra: devolve outra criatura sua à mão e ganha vida igual ao VM dela', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Island'], [0, 'Grizzly Bears']], mao: [[0, 'Niambi, Esteemed Speaker']] }); ok((M.dadoDe(e, e.objs[e.jogs[0].zonas.mao[0]]).kw || []).some((k: any) => k.k === 'lampejo'), 'lampejo');
  joga(e, 'Niambi, Esteemed Speaker', ou(sim, pega(e, 'Grizzly Bears'))); ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'urso na mão'); igual(e.jogs[0].vida, 42);
});
prova('Cultist of the Absolute', 'seu comandante ganha +3/+3, voar, toque mortífero e resguardo; outra criatura não', () => {
  const e = cena({ campo: [[0, 'Cultist of the Absolute'], [0, 'Grizzly Bears']] }); const g = comCmd(e); const p0 = M.poder(e, g);
  for (const k of ['voar', 'toqueMortifero', 'resguardo']) ok(M.temKw(e, g, k), k); ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'voar'), 'urso não voa'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2]);
  const s = cena({ campo: [[0, 'Grizzly Bears']] }); const h = comCmd(s); igual(p0 - M.poder(s, h), 3 + 1, '+3 e +1 do Sisay pela cor preta do Cultist');
});
prova('Dynaheir, Invoker Adept', 'ímpeto; suas outras criaturas ativam como se tivessem ímpeto (Elves recém-chegado dá mana)', () => {
  const e = cena({ campo: [[0, 'Dynaheir, Invoker Adept'], [0, 'Llanowar Elves', { doente: true }]] }); ok(M.temKw(e, objN(e, 0, 'Dynaheir, Invoker Adept'), 'pressa'), 'ímpeto');
  ok(tem(pacotes(e, objN(e, 0, 'Llanowar Elves')), 'G'), 'Elves dá G');
});
prova('Ratadrabik of Urborg', 'vigilância, resguardo; lendária sua morre: ficha cópia não-lendária 2/2 Zumbi', () => {
  const e = cena({ campo: [[0, 'Ratadrabik of Urborg'], [0, 'Tataru Taru'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); const r = objN(e, 0, 'Ratadrabik of Urborg');
  ok(M.temKw(e, r, 'vigilancia') && M.temKw(e, r, 'resguardo'), 'vigilância e resguardo');
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(pega(e, 'Tataru Taru'), sim)); ok(naZona(e, 0, 'cemiterio').includes('Tataru Taru'), 'morreu');
  const f = fichas(e).filter((o: any) => o.n === 'Tataru Taru'); igual(f.length, 1); igual(pt(e, f[0]), [2, 2]); ok(sub(e, f[0], 'Zombie'), 'Zumbi'); ok(!(M.dadoDe(e, f[0]).super || []).includes('Legendary'), 'não lendária');
});
prova('Skrelv, Defector Mite', 'tóxico 1: dano em jogador dá veneno', () => {
  const e = cena({ campo: [[0, 'Skrelv, Defector Mite']] }); ataca(e, 'Skrelv, Defector Mite'); igual([e.jogs[1].vida, e.jogs[1].veneno], [39, 1]);
});
prova('Skrelv, Defector Mite', '{W/P}, {T}: outra criatura sua ganha tóxico 1 e resistência à cor escolhida', () => {
  const e = cena({ campo: [[0, 'Skrelv, Defector Mite'], [0, 'Grizzly Bears'], [0, 'Plains']] }); M.avancar(e); ativa(e, 'Skrelv, Defector Mite'); resolveTudo(e, ou(pega(e, 'Grizzly Bears'), (p: any) => p.tipo === 'alvo' ? -1 : 0));
  const b = objN(e, 0, 'Grizzly Bears'); ok(M.temKw(e, b, 'toxico'), 'tóxico'); ok(M.temKw(e, b, 'antimagia'), 'resistência à cor');
});
prova('Gold-Forged Thopteryx', 'voar, vínculo com a vida; suas permanentes lendárias têm resguardo {2}', () => {
  const e = cena({ campo: [[0, 'Gold-Forged Thopteryx'], [0, 'Tataru Taru'], [0, 'Grizzly Bears']] }); const t = objN(e, 0, 'Gold-Forged Thopteryx');
  ok(M.temKw(e, t, 'voar') && M.temKw(e, t, 'vinculoVida'), 'voar e vínculo'); ok(M.temKw(e, objN(e, 0, 'Tataru Taru'), 'resguardo'), 'lendária com resguardo'); ok(!M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'resguardo'), 'urso não');
});
prova("Agatha's Soul Cauldron", '{T}: exila carta de um cemitério', () => {
  const e = cena({ campo: [[0, "Agatha's Soul Cauldron"]] }); e.por(1, 'Llanowar Elves', { zona: 'cemiterio' }); M.avancar(e); ativa(e, "Agatha's Soul Cauldron"); resolveTudo(e, pega(e, 'Llanowar Elves'));
  ok(naZona(e, 1, 'exilio').includes('Llanowar Elves'), 'exilada');
});
reprovada("Agatha's Soul Cauldron", 'criatura sua com marcador +1/+1 tem as ativadas das exiladas (Elves exilada: urso dá {G})', 'o motor só faz ganhaAtivadas com afeta "este" (estado/habilidades.ts:199); aqui afeta um filtro (pedido ao WRAITHSEER)', () => {
  const e = cena({ campo: [[0, "Agatha's Soul Cauldron"], [0, 'Grizzly Bears', { marc: { '+1/+1': 1 } }]] }); e.por(1, 'Llanowar Elves', { zona: 'cemiterio' }); M.avancar(e); ativa(e, "Agatha's Soul Cauldron"); resolveTudo(e, pega(e, 'Llanowar Elves'));
  ok(tem(pacotes(e, objN(e, 0, 'Grizzly Bears')), 'G'), 'urso dá G');
});
reprovada("Agatha's Soul Cauldron", 'exilou criatura: marcador +1/+1 em criatura alvo sua', 'o banco não põe o marcador (anotado em falta)', () => {
  const e = cena({ campo: [[0, "Agatha's Soul Cauldron"], [0, 'Grizzly Bears']] }); e.por(1, 'Llanowar Elves', { zona: 'cemiterio' }); M.avancar(e); ativa(e, "Agatha's Soul Cauldron"); resolveTudo(e, ou(pega(e, 'Llanowar Elves'), pega(e, 'Grizzly Bears')));
  igual((objN(e, 0, 'Grizzly Bears').marc as any)?.['+1/+1'], 1);
});
prova("Interceptor, Shadow's Hound", 'ameaça; ataca com lendária: paga {2}{B} e volta do cemitério virado e atacando', () => {
  const e = cena({ campo: [[0, 'Kinnan, Bonder Prodigy'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']] }); e.por(0, "Interceptor, Shadow's Hound", { zona: 'cemiterio' });
  ataca(e, 'Kinnan, Bonder Prodigy', sim); ok(noCampo(e, 0).includes("Interceptor, Shadow's Hound"), 'voltou'); igual(e.jogs[1].vida, 34, '2 do Kinnan + 4 do Interceptor');
  ok(M.temKw(e, objN(e, 0, "Interceptor, Shadow's Hound"), 'ameaca'), 'ameaça');
});
prova("Clive's Hideaway", 'esconderijo 4: entra e exila uma das 4 do topo; {T}: {C}', () => {
  const e = cena({}); for (const n of ['Forest', 'Hill Giant', 'Forest', 'Forest']) e.por(0, n, { zona: 'grimorio' }); e.por(0, "Clive's Hideaway", { zona: 'mao' });
  const o = jogaTerreno(e, "Clive's Hideaway", ou(sim, pega(e, 'Hill Giant'))); ok(naZona(e, 0, 'exilio').includes('Hill Giant'), 'Hill Giant exilado'); ok(tem(pacotes(e, o), 'C'), 'C');
});
prova("Clive's Hideaway", '{2}, {T}: com 4 lendárias, joga a carta escondida de graça', () => {
  const e = cena({ campo: [[0, 'Tataru Taru'], [0, 'Kinnan, Bonder Prodigy'], [0, 'Ratadrabik of Urborg'], [0, 'Dynaheir, Invoker Adept'], [0, 'Wastes'], [0, 'Wastes']] });
  for (const n of ['Forest', 'Hill Giant', 'Forest', 'Forest']) e.por(0, n, { zona: 'grimorio' }); e.por(0, "Clive's Hideaway", { zona: 'mao' });
  jogaTerreno(e, "Clive's Hideaway", ou(sim, pega(e, 'Hill Giant'))); ativa(e, "Clive's Hideaway", 0); resolveTudo(e, ou(sim, pega(e, 'Hill Giant'))); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, ou(sim, pega(e, 'Hill Giant'))); }
  ok(noCampo(e, 0).includes('Hill Giant'), 'Hill Giant no campo');
});
prova("Louisoix's Sacrifice", 'pagando {2} a mais: anula mágica não-criatura', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Island']], mao: [[0, "Louisoix's Sacrifice"]] }); oponenteConjura(e, 'Brainstorm');
  responde(e, "Louisoix's Sacrifice", ou(pega(e, 'Brainstorm'), (p: any) => p.ops.findIndex((o: any) => /mana/.test(JSON.stringify(o)))));
  ok(naZona(e, 1, 'cemiterio').includes('Brainstorm'), 'anulada');
});
prova("Louisoix's Sacrifice", 'sacrificando lendária: anula mágica não-criatura', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Tataru Taru']], mao: [[0, "Louisoix's Sacrifice"]] }); oponenteConjura(e, 'Brainstorm');
  responde(e, "Louisoix's Sacrifice", ou(pega(e, 'Brainstorm'), pega(e, 'Tataru Taru'), (p: any) => p.ops.findIndex((o: any) => /sacrif/.test(JSON.stringify(o)))));
  ok(naZona(e, 1, 'cemiterio').includes('Brainstorm'), 'anulada'); ok(naZona(e, 0, 'cemiterio').includes('Tataru Taru'), 'Tataru sacrificada');
});
prova('Emiel the Blessed', 'outra criatura sua entra: paga {G/W} e ela ganha marcador +1/+1', () => {
  const e = cena({ campo: [[0, 'Emiel the Blessed'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); joga(e, 'Grizzly Bears', sim);
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]);
});
prova('Emiel the Blessed', '{3}: exila outra criatura sua e devolve (marcador some, entra de novo)', () => {
  const e = cena({ campo: [[0, 'Emiel the Blessed'], [0, 'Grizzly Bears', { marc: { '-1/-1': 1 } }], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']] }); M.avancar(e); ativa(e, 'Emiel the Blessed'); resolveTudo(e, pega(e, 'Grizzly Bears'));
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'voltou sem o −1/−1');
});
