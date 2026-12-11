// src/motor/testes/prova/banco30-fichas.test.ts — T69 lote 12: banco de 30 por frequência (fichas, coelhos, classe,
// tutores de equipamento, terrenos novos). O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE, podeConjurar, conj, mais1, passarAte } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const ficha = (e: any, j: number, n = 'Grizzly Bears', o: any = {}) => { const x = e.por(j, n, o); x.ficha = { n, tipos: ['Creature'], pt: [2, 2] }; return x; };
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cincoCores = (ps: any[]) => [...'WUBRG'].every(c => ps.some((p: any) => p[c] === 1));

// ---------- tutores ----------
prova("Steelshaper's Gift", 'busca um Equipamento e põe na mão', () => {
  const e = cena({ campo: [[0, 'Plains']], mao: [[0, "Steelshaper's Gift"]] }); for (const n of ['Rancor', 'Shadowspear', 'Grizzly Bears']) e.por(0, n, { zona: 'grimorio' });
  joga(e, "Steelshaper's Gift", pega(e, 'Shadowspear')); ok(naZona(e, 0, 'mao').includes('Shadowspear'), 'Shadowspear na mão');
});
prova('Open the Armory', 'busca uma Aura ou um Equipamento e põe na mão', () => {
  const e = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, 'Open the Armory']] }); for (const n of ['Shadowspear', 'Rancor', 'Grizzly Bears']) e.por(0, n, { zona: 'grimorio' });
  let viu: string[] = [];
  joga(e, 'Open the Armory', (p: any) => { const k = pega(e, 'Rancor')(p); if (k >= 0) viu = p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean); return k; });
  ok(naZona(e, 0, 'mao').includes('Rancor'), 'Aura (Rancor) na mão'); ok(!viu.includes('Grizzly Bears'), 'criatura não é opção');
});
prova('Fighter Class', 'ao entrar busca um Equipamento; nível 2: equipar custa {2} a menos', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Plains']], mao: [[0, 'Fighter Class']] }); e.por(0, 'Shadowspear', { zona: 'grimorio' });
  joga(e, 'Fighter Class', pega(e, 'Shadowspear')); ok(naZona(e, 0, 'mao').includes('Shadowspear'), 'Equipamento na mão');
  const f = cena({ campo: [[0, 'Fighter Class'], [0, 'Mountain'], [0, 'Plains'], [0, 'Wastes'], [0, 'Shadowspear'], [0, 'Grizzly Bears']] });
  M.avancar(f); ativa(f, 'Fighter Class', 0); resolveTudo(f);
  ok(f.campo.filter((id: number) => f.objs[id].n !== 'Fighter Class' && M.temTipo(f, f.objs[id], 'Land')).every((id: number) => f.objs[id].virada), 'nível 2 pago com as 3 terras');
  M.avancar(f); const k = f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === 'Shadowspear').length; ok(k > 0, 'equipar {2} vira {0}: oferecido sem mana');
  ativa(f, 'Shadowspear', k - 1); resolveTudo(f, alvoN(f, 'Grizzly Bears')); igual(pt(f, objN(f, 0, 'Grizzly Bears')), [3, 3]);
});

// ---------- mágicas ----------
prova("Cloud's Limit Break", 'Cross-Slash ({0} a mais): destrói criatura virada alvo', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), [1, 'Hill Giant', { virada: true }], [1, 'Grizzly Bears']], mao: [[0, "Cloud's Limit Break"]] });
  joga(e, "Cloud's Limit Break", ou((p: any) => p.tipo === 'modo' ? Math.max(0, p.ops.findIndex((o: any) => o.m === 0)) : -1, alvoN(e, 'Hill Giant')));
  igual(noCampo(e, 1), ['Grizzly Bears'], 'só o Hill Giant virado');
});
prova("Cloud's Limit Break", 'Omnislash ({3}{W} a mais): destrói todas as criaturas viradas', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Plains'), [0, 'Grizzly Bears', { virada: true }], [1, 'Hill Giant', { virada: true }], [1, 'Grizzly Bears']], mao: [[0, "Cloud's Limit Break"]] });
  joga(e, "Cloud's Limit Break", (p: any) => p.tipo === 'modo' ? Math.max(0, p.ops.findIndex((o: any) => o.m === 2)) : -1);
  igual(noCampo(e, 1), ['Grizzly Bears'], 'o desvirado fica'); ok(!noCampo(e, 0).includes('Grizzly Bears'), 'o meu virado também morre');
});
prova('Ultimate Magic: Holy', 'suas permanentes ganham indestrutível até o fim do turno', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Ultimate Magic: Holy']] });
  joga(e, 'Ultimate Magic: Holy'); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'indestrutivel'), 'urso indestrutível'); ok(M.temKw(e, objN(e, 0, 'Plains'), 'indestrutivel'), 'terreno também');
  ok(!M.temKw(e, objN(e, 1, 'Hill Giant'), 'indestrutivel'), 'do oponente não');
});
prova('Clever Concealment', 'convocar; qualquer número de permanentes não-terreno suas saem de fase', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Shadowspear']], mao: [[0, 'Clever Concealment']] });
  ok(podeConjurar(e, 'Clever Concealment'), '2 Plains + convocar 2 criaturas pagam {2}{W}{W}');
  conj(e, 'Clever Concealment'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Shadowspear') : -1);
  igual((Object.values(e.objs) as any[]).find((o: any) => o.n === 'Shadowspear').zona, 'faseado', 'Shadowspear saiu de fase'); ok(!noCampo(e, 0).includes('Shadowspear'), 'fora do campo');
});

// ---------- terrenos ----------
prova('Overgrown Farmland', 'entra virado salvo se você controla dois outros terrenos; {T}: {G} ou {W}', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, 'Overgrown Farmland']] }); jogaTerreno(e, 'Overgrown Farmland'); ok(objN(e, 0, 'Overgrown Farmland').virada, '1 outro: virado');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Plains']], mao: [[0, 'Overgrown Farmland']] }); jogaTerreno(f, 'Overgrown Farmland');
  const o = objN(f, 0, 'Overgrown Farmland'); ok(!o.virada, '2 outros: desvirado'); const ps = pacotes(f, o); ok(ps.some((p: any) => p.G === 1) && ps.some((p: any) => p.W === 1), '{G} ou {W}');
});
prova('Spectator Seating', 'entra virado salvo se você tem dois ou mais oponentes; {T}: {R} ou {W}', () => {
  const e = cena({ mao: [[0, 'Spectator Seating']] }); jogaTerreno(e, 'Spectator Seating'); ok(objN(e, 0, 'Spectator Seating').virada, '1 oponente: virado');
  const f = cena({ jogs: 3, mao: [[0, 'Spectator Seating']] }); jogaTerreno(f, 'Spectator Seating');
  const o = objN(f, 0, 'Spectator Seating'); ok(!o.virada, '2 oponentes: desvirado'); const ps = pacotes(f, o); ok(ps.some((p: any) => p.R === 1) && ps.some((p: any) => p.W === 1), '{R} ou {W}');
});

// ---------- criaturas e encantamentos ----------
prova('Aggravated Assault', '{3}{R}{R}: desvira suas criaturas e há um combate a mais (depois desta principal)', () => {
  const e = cena({ campo: [[0, 'Aggravated Assault'], ...terrenos(5, 0, 'Mountain'), [0, 'Grizzly Bears']] });
  ataca(e, ['Grizzly Bears']); igual(e.jogs[1].vida, 38); ok(objN(e, 0, 'Grizzly Bears').virada, 'virou ao atacar');
  M.avancar(e); ativa(e, 'Aggravated Assault', 0); resolveTudo(e); ok(!objN(e, 0, 'Grizzly Bears').virada, 'desvirou');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(e.jogs[1].vida, 36, 'atacou de novo no combate extra');
});
prova('Baylen, the Haymaker', 'virar 2 fichas: mana de qualquer cor; 3: compra; 4: três +1/+1 e atropelar', () => {
  const e = cena({ campo: [[0, 'Baylen, the Haymaker']] }); const b = objN(e, 0, 'Baylen, the Haymaker');
  ficha(e, 0); ok(!pacotes(e, b).length, '1 ficha: não'); ficha(e, 0); ok(cincoCores(pacotes(e, b)), '2 fichas: qualquer cor');
  const f = cena({ campo: [[0, 'Baylen, the Haymaker']] }); for (let i = 0; i < 4; i++) ficha(f, 0);
  const m0 = mao(f); M.avancar(f); ativa(f, 'Baylen, the Haymaker', 0);   // a de mana não é 'ativar': comprar = 0, marcadores = 1
  resolveTudo(f); igual(mao(f) - m0, 1, 'comprou'); igual(fichas(f).filter((o: any) => o.virada).length, 3, 'virou 3 fichas');
  const g = cena({ campo: [[0, 'Baylen, the Haymaker']] }); for (let i = 0; i < 4; i++) ficha(g, 0);
  M.avancar(g); ativa(g, 'Baylen, the Haymaker', 1); resolveTudo(g); const bg = objN(g, 0, 'Baylen, the Haymaker');
  igual(mais1(bg), 3); ok(M.temKw(g, bg, 'atropelar'), 'atropelar');
});
prova('Halo Fountain', '{W}, {T}, desvirar uma criatura virada sua: ficha Cidadão 1/1 verde e branca', () => {
  const e = cena({ campo: [[0, 'Halo Fountain'], [0, 'Plains'], [0, 'Grizzly Bears', { virada: true }]] });
  M.avancar(e); ativa(e, 'Halo Fountain', 0); resolveTudo(e);
  ok(!objN(e, 0, 'Grizzly Bears').virada, 'desvirou o urso'); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]);
  ok((M.dadoDe(e, f[0]).sub || []).includes('Citizen'), 'Cidadão'); igual([...(M.dadoDe(e, f[0]).cores || '')].sort().join(''), 'GW');
  const g = cena({ campo: [[0, 'Halo Fountain'], [0, 'Plains'], [0, 'Grizzly Bears']] }); M.avancar(g);
  ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === 'Halo Fountain'), 'sem criatura virada: não ativa');
});
prova('Academy Manufactor', 'ia criar Tesouro: cria um Indício, uma Comida e um Tesouro', () => {
  const e = cena({ campo: [[0, 'Academy Manufactor'], [0, 'Mountain']], mao: [[0, 'Strike It Rich']] });
  joga(e, 'Strike It Rich'); igual(fichas(e).map((o: any) => o.n).sort(), ['Clue', 'Food', 'Treasure']);
});
prova('Agate Instigator', 'outra criatura sua entra: 1 de dano a cada oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Agate Instigator'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] });
  joga(e, 'Grizzly Bears'); igual([e.jogs[1].vida, e.jogs[2].vida, e.jogs[0].vida], [39, 39, 40]);
});
prova('Agate Instigator', 'prole {1}{R}: entra uma cópia 1/1 (e a cópia entrando dispara a original)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Agate Instigator']] });
  joga(e, 'Agate Instigator', sim); const f = fichas(e); igual(f.length, 1, 'cópia ficha'); igual(pt(e, f[0]), [1, 1]);
  igual(e.jogs[1].vida, 39, 'a original viu a cópia entrar (a cópia não se vê)');
});
prova('Anim Pakal, Thousandth Moon', 'ataca com não-Gnomo: +1/+1 nele e X Gnomos 1/1 virados e atacando (X = marcadores)', () => {
  const e = cena({ campo: [[0, 'Anim Pakal, Thousandth Moon'], [0, 'Grizzly Bears']] });
  ataca(e, ['Grizzly Bears']); igual(mais1(objN(e, 0, 'Anim Pakal, Thousandth Moon')), 1);
  const g = fichas(e); igual(g.length, 1, 'um Gnomo'); ok(M.temTipo(e, g[0], 'Artifact'), 'artefato'); igual(e.jogs[1].vida, 37, 'urso 2 + Gnomo 1');
});
prova('Belladonna Took', 'ficha sua entra: 1ª vez ganha 1; 2ª compra; 3ª +1/+1 em cada criatura sua', () => {
  const e = cena({ campo: [[0, 'Belladonna Took'], ...terrenos(4, 0, 'Mountain')], mao: [[0, 'Dragon Fodder'], [0, 'Dragon Fodder']] });
  const m0 = mao(e); joga(e, 'Dragon Fodder'); igual(e.jogs[0].vida, 41, '1ª: +1'); igual(mao(e) - m0, -1 + 1, '2ª: comprou');
  joga(e, 'Dragon Fodder'); igual(mais1(objN(e, 0, 'Belladonna Took')), 1, '3ª: +1/+1 em cada');
  igual(fichas(e).filter((o: any) => mais1(o) === 1).length, 4, 'as 4 fichas (as 2 do 2º Dragon Fodder já estavam no campo)');
  igual(e.jogs[0].vida, 41, '4ª: nada');
});
prova('Burrowguard Mentor', 'atropelar; P/R = número de criaturas que você controla', () => {
  const e = cena({ campo: [[0, 'Burrowguard Mentor'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  const b = objN(e, 0, 'Burrowguard Mentor'); igual(pt(e, b), [3, 3]); ok(M.temKw(e, b, 'atropelar'), 'atropelar');
});
prova('Cadira, Caller of the Small', 'dano de combate a jogador: um Coelho 1/1 branco por ficha sua', () => {
  const e = cena({ campo: [[0, 'Cadira, Caller of the Small']] }); ficha(e, 0, 'Grizzly Bears', { virada: true }); ficha(e, 0, 'Grizzly Bears', { virada: true });
  ataca(e, ['Cadira, Caller of the Small']); const r = fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Rabbit'));
  igual(r.length, 2, 'dois Coelhos (2 fichas)'); igual(pt(e, r[0]), [1, 1]); igual(e.jogs[1].vida, 37);
});
prova('Drumbellower', 'voar; desvira suas criaturas no passo de desvirar de cada outro jogador', () => {
  const e = cena({ campo: [[0, 'Drumbellower'], [0, 'Grizzly Bears', { virada: true }]] }); ok(M.temKw(e, objN(e, 0, 'Drumbellower'), 'voar'), 'voar');
  const dele = (x: any) => x.turno.ativo === 1 && x.turno.passo !== 'desvirar';   // até o turno do oponente, depois do passo de desvirar dele
  for (let g = 0; !dele(e) && g < 100; g++) { M.avancar(e, dele); if (!dele(e) && e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), dele); }
  igual(e.turno.ativo, 1, 'turno do oponente ' + e.turno.passo); ok(!objN(e, 0, 'Grizzly Bears').virada, 'desvirou no turno dele');
});
prova('Enduring Vitality', 'suas criaturas têm "{T}: uma mana de qualquer cor"; morre: volta como encantamento não-criatura', () => {
  const e = cena({ campo: [[0, 'Enduring Vitality'], [0, 'Grizzly Bears'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder']] });
  ok(cincoCores(pacotes(e, objN(e, 0, 'Grizzly Bears'))), 'urso dá qualquer cor'); ok(M.temKw(e, objN(e, 0, 'Enduring Vitality'), 'vigilancia'), 'vigilância');
  joga(e, 'Murder', alvoN(e, 'Enduring Vitality')); const v = objN(e, 0, 'Enduring Vitality'); ok(v, 'voltou ao campo');
  ok(!M.temTipo(e, v, 'Creature') && M.temTipo(e, v, 'Enchantment'), 'só encantamento'); ok(cincoCores(pacotes(e, objN(e, 0, 'Grizzly Bears'))), 'o efeito continua');
});

// ---------- lacunas consertadas pelo WRAITHSEER (conserto-lacunas-1) ----------
prova('Brutal Hordechief', 'criatura sua ataca: o defensor perde 1 e você ganha 1', () => {
  const e = cena({ campo: [[0, 'Brutal Hordechief'], [0, 'Grizzly Bears']] });
  ataca(e, ['Grizzly Bears']); igual([e.jogs[1].vida, e.jogs[0].vida], [37, 41], '1 do gatilho + 2 do urso');
});
prova('Brutal Hordechief', '{3}{R/W}{R/W}: criaturas dos oponentes bloqueiam se puderem e VOCÊ escolhe como (até as que entram depois)', () => {
  const e = cena({ campo: [[0, 'Brutal Hordechief'], [0, 'Grizzly Bears'], ...terrenos(3, 0, 'Wastes'), ...terrenos(2, 0, 'Plains')] });
  M.avancar(e); ativa(e, 'Brutal Hordechief', 0); resolveTudo(e);
  const g = e.por(1, 'Hill Giant'); const b = objN(e, 0, 'Grizzly Bears'); const quem: number[] = []; let feito = false;
  ate(e, 'atacar'); atacaCom(e, b); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; quem.push(p.j); const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && o.id === g.id && o.atk === b.id); if (!feito && k >= 0) { feito = true; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  ok(quem.length > 0 && quem.every(j => j === 0), 'quem escolhe o bloqueio é o atacante: ' + JSON.stringify(quem));
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'o Hill Giant bloqueou o urso'); igual(e.jogs[1].vida, 39, 'só o gatilho');
});
prova("Huatli, the Sun's Heart", 'suas criaturas causam dano de combate igual à resistência', () => {
  const e = cena({ campo: [[0, "Huatli, the Sun's Heart"], [0, 'Giant Spider']] }); ataca(e, ['Giant Spider']); igual(e.jogs[1].vida, 36, 'Giant Spider 2/4: 4');
  const f = cena({ campo: [[0, "Huatli, the Sun's Heart"], [0, 'Bloodghast']] }); ataca(f, ['Bloodghast']); igual(f.jogs[1].vida, 39, 'Bloodghast 2/1: 1');
  const g = cena({ campo: [[1, "Huatli, the Sun's Heart"], [0, 'Giant Spider']] }); ataca(g, ['Giant Spider']); igual(g.jogs[1].vida, 38, 'a Huatli do oponente não muda a minha');
});
prova("Huatli, the Sun's Heart", '−3: ganha vida igual à maior resistência entre suas criaturas', () => {
  const e = cena({ campo: [[0, "Huatli, the Sun's Heart"], [0, 'Giant Spider'], [0, 'Grizzly Bears']] });
  M.avancar(e); ativa(e, "Huatli, the Sun's Heart", 0); resolveTudo(e); igual(e.jogs[0].vida, 44);
});
prova("Prodigy's Prototype", 'Veículos seus atacam: Piloto 1/1 incolor que tripula como se tivesse 2 de poder a mais', () => {
  const e = cena({ campo: [[0, "Prodigy's Prototype"], [0, 'Grizzly Bears']] }); const v = objN(e, 0, "Prodigy's Prototype");
  M.avancar(e); ativa(e, "Prodigy's Prototype"); resolveTudo(e, pega(e, 'Grizzly Bears')); ok(M.temTipo(e, v, 'Creature'), 'tripulado pelo urso (2)');
  ate(e, 'atacar'); atacaCom(e, v); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  const p = fichas(e).find((o: any) => (M.dadoDe(e, o).sub || []).includes('Pilot')); ok(p, 'Piloto criado'); igual(pt(e, p), [1, 1], 'poder continua 1'); ok(!M.dadoDe(e, p).cores, 'incolor');
  ok(objN(e, 0, 'Grizzly Bears').virada, 'o urso está virado: só o Piloto pode tripular');
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && o.id === v.id), 'Piloto (1 + 2) tripula 2 sozinho');
  ativa(e, "Prodigy's Prototype"); resolveTudo(e, (q: any) => q.ops.findIndex((o: any) => (o.o ?? o.id) === p.id)); ok(p.virada, 'o Piloto virou para tripular');
});
const piloto = (e: any) => fichas(e).find((o: any) => (M.dadoDe(e, o).sub || []).includes('Pilot'));
const fazPiloto = (e: any) => { M.avancar(e); ativa(e, 'Country Roads', 0); resolveTudo(e); const p = piloto(e); ok(p, 'Piloto criado'); return p; };
const soEle = (e: any, p: any) => (q: any) => { const k = q.ops.findIndex((o: any) => (o.o ?? o.id) === p.id); return k >= 0 ? k : q.ops.findIndex((o: any) => o.a === 'pronto'); };
prova('Country Roads', 'entra virado salvo se você controla Montaria ou Veículo; {T}: {W}', () => {
  const e = cena({ mao: [[0, 'Country Roads']] }); jogaTerreno(e, 'Country Roads'); ok(objN(e, 0, 'Country Roads').virada, 'sem Veículo: virado');
  const f = cena({ campo: [[0, 'Rolling Hamsphere']], mao: [[0, 'Country Roads']] }); jogaTerreno(f, 'Country Roads'); const o = objN(f, 0, 'Country Roads');
  ok(!o.virada, 'com Veículo: desvirado'); ok(pacotes(f, o).some((p: any) => p.W === 1), '{W}');
});
prova('Country Roads', '{1}{W},{T}, sacrifique: Piloto 1/1 que tripula 3 sozinho (Rolling Hamsphere)', () => {
  const e = cena({ campo: [[0, 'Country Roads'], [0, 'Plains'], [0, 'Wastes'], [0, 'Rolling Hamsphere']] }); const p = fazPiloto(e);
  ok(naZona(e, 0, 'cemiterio').includes('Country Roads'), 'sacrificou'); igual(pt(e, p), [1, 1], 'poder 1'); ok(!M.dadoDe(e, p).cores, 'incolor');
  M.avancar(e); ativa(e, 'Rolling Hamsphere'); resolveTudo(e, soEle(e, p)); ok(M.temTipo(e, objN(e, 0, 'Rolling Hamsphere'), 'Creature'), 'tripulado (3) só pelo Piloto'); ok(p.virada, 'Piloto virou');
});
prova('Country Roads', 'o Piloto sela 3 sozinho (Caustic Bronco selado: o oponente perde)', () => {
  const e = cena({ campo: [[0, 'Country Roads'], [0, 'Plains'], [0, 'Wastes'], [0, 'Caustic Bronco']] }); e.por(0, 'Hill Giant', { zona: 'grimorio' }); const p = fazPiloto(e);
  M.avancar(e); ativa(e, 'Caustic Bronco'); resolveTudo(e, soEle(e, p)); ok(p.virada, 'Piloto virou para selar');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Caustic Bronco')); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(e.jogs[0].vida, 40, 'selado: eu não perco'); igual(e.jogs[1].vida, 40 - 4 - 2, 'oponente perde 4 (Hill Giant) + 2 do Bronco');
});
