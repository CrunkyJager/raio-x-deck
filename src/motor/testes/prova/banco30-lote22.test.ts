// src/motor/testes/prova/banco30-lote22.test.ts — T69 lote 22: banco de 30 por frequência (Izzet magias: Preordain, Ponder, Snap,
// Pongify, Strike It Rich, Archmage, Storm-Kiln, Stormcatch, Coruscation, Prodigy; terrenos UR/WB; Mox Amber; vida após a morte;
// Ophidian Eye, Sigil of Sleep). O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, podeConjurar, ate, atacaCom, fecha, andaAte } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const aura = (e: any, a: string, c: string) => { M.avancar(e); conj(e, a); resolveTudo(e, pega(e, c)); ok(noCampo(e, 0).includes(a), a + ' no campo'); };

const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const bolt = (e: any, alvo: string, f = (_p: any) => -1) => joga(e, 'Lightning Bolt', ou(f, pega(e, alvo)));


// ---------- pescaria e mágicas ----------
for (const c of ['Preordain', 'Ponder'])
  prova(c, '{U}: mexe no topo e compra 1', () => {
    const e = cena({ campo: [[0, 'Island']], mao: [[0, c]] }); const m0 = mao(e); const g0 = e.jogs[0].zonas.grimorio.length;
    joga(e, c); igual(mao(e), m0, 'saiu 1, comprou 1'); igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'grimório −1'); ok(naZona(e, 0, 'cemiterio').includes(c), 'no cemitério');
  });
prova('Snap', 'devolve criatura alvo à mão do dono; desvira até dois terrenos', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [1, 'Hill Giant']], mao: [[0, 'Snap']] });
  joga(e, 'Snap', pega(e, 'Hill Giant')); ok(naZona(e, 1, 'mao').includes('Hill Giant'), 'na mão do dono');
  igual(e.campo.filter((id: number) => e.objs[id].n === 'Island' && e.objs[id].virada).length, 0, 'Islands desviradas');
});
prova('Pongify', 'destrói criatura alvo; o controlador ganha Macaco 3/3 verde', () => {
  const e = cena({ campo: [[0, 'Island'], [1, 'Hill Giant']], mao: [[0, 'Pongify']] }); joga(e, 'Pongify', pega(e, 'Hill Giant'));
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'destruída'); const f = fichas(e, 1); igual(f.length, 1); igual(pt(e, f[0]), [3, 3]); igual(fichas(e, 0).length, 0);
});
prova('Strike It Rich', 'cria Tesouro; flashback {2}{R} do cemitério cria outro e vai ao exílio', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Strike It Rich']] }); joga(e, 'Strike It Rich'); igual(fichas(e).length, 1);
  ok(podeConjurar(e, 'Strike It Rich'), 'flashback oferecido'); joga(e, 'Strike It Rich'); igual(fichas(e).length, 2); ok(naZona(e, 0, 'exilio').includes('Strike It Rich'), 'exilada');
});

// ---------- magias de feitiço: Archmage, Storm-Kiln, Stormcatch, Coruscation, Prodigy ----------
prova('Archmage Emeritus', 'conjurar instantânea/feitiço: compra 1 (Opt: +1 a mais); criatura não', () => {
  const e = cena({ campo: [[0, 'Archmage Emeritus'], [0, 'Island'], [0, 'Forest']], mao: [[0, 'Opt'], [0, 'Llanowar Elves']] }); const m0 = mao(e);
  joga(e, 'Opt'); igual(mao(e), m0 + 1, 'Opt: −1 +1 +1'); joga(e, 'Llanowar Elves'); igual(mao(e), m0, 'Elves não compra');
});
prova('Storm-Kiln Artist', '+1/+0 por artefato; conjurar instantânea/feitiço: Tesouro', () => {
  const e = cena({ campo: [[0, 'Storm-Kiln Artist'], [0, 'Island'], [0, 'Sol Ring']], mao: [[0, 'Opt']] }); const s = objN(e, 0, 'Storm-Kiln Artist');
  igual(pt(e, s), [3, 2], '2/2 + Sol Ring'); joga(e, 'Opt'); igual(fichas(e).length, 1, 'Tesouro'); igual(pt(e, s), [4, 2], '+ Tesouro');
});
prova('Stormcatch Mentor', 'instantânea/feitiço custa {1} a menos (Frantic Search com 2 terrenos); ímpeto; prowess', () => {
  const e = cena({ campo: [[0, 'Stormcatch Mentor'], [0, 'Island'], [0, 'Island']], mao: [[0, 'Frantic Search']] }); const s = objN(e, 0, 'Stormcatch Mentor');
  ok(M.temKw(e, s, 'impeto') || M.temKw(e, s, 'pressa'), 'ímpeto'); ok(podeConjurar(e, 'Frantic Search'), '{2}{U} com 2 terrenos'); joga(e, 'Frantic Search'); igual(pt(e, s), [2, 2], 'prowess +1/+1');
  const n = cena({ campo: [[0, 'Island'], [0, 'Island']], mao: [[0, 'Frantic Search']] }); ok(!podeConjurar(n, 'Frantic Search'), 'sem ele não');
});
prova('Coruscation Mage', 'conjurar mágica não-criatura: 1 de dano em cada oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Coruscation Mage'], [0, 'Island']], mao: [[0, 'Opt']] }); joga(e, 'Opt'); igual([e.jogs[1].vida, e.jogs[2].vida, e.jogs[0].vida], [39, 39, 40]);
});
prova('Harmonic Prodigy', 'prowess; gatilho de outro Mago seu dispara mais uma vez (Coruscation Mage: 2 de dano)', () => {
  const e = cena({ campo: [[0, 'Harmonic Prodigy'], [0, 'Coruscation Mage'], [0, 'Island']], mao: [[0, 'Opt']] }); joga(e, 'Opt');
  igual(e.jogs[1].vida, 38, 'dobrou'); igual(pt(e, objN(e, 0, 'Harmonic Prodigy')), [2, 4], 'prowess: 1/3 → 2/4');
});

// ---------- terrenos ----------
prova('Riverpyre Verge', '{T}: {R}; {U} só com Island ou Mountain', () => {
  const e = cena({ campo: [[0, 'Riverpyre Verge']] }); const ps = pacotes(e, objN(e, 0, 'Riverpyre Verge')); ok(tem(ps, 'R'), 'R'); ok(!ps.some((p: any) => p.U), 'sem Island: sem U');
  const s = cena({ campo: [[0, 'Riverpyre Verge'], [0, 'Mountain']] }); ok(tem(pacotes(s, objN(s, 0, 'Riverpyre Verge')), 'U', 'R'), 'com Mountain: U');
});
prova('Training Center', 'entra desvirado com 2+ oponentes, virado com 1; {T}: {U} ou {R}', () => {
  const e = cena({ jogs: 3, mao: [[0, 'Training Center']] }); const o = jogaTerreno(e, 'Training Center'); ok(!o.virada, '2 oponentes: desvirado'); ok(tem(pacotes(e, o), 'U', 'R'), 'U e R');
  const s = cena({ jogs: 2, mao: [[0, 'Training Center']] }); ok(jogaTerreno(s, 'Training Center').virada, '1 oponente: virado');
});
prova('Thundering Falls', 'é Island: liga o {U} da Riverpyre Verge', () => {
  const e = cena({ campo: [[0, 'Riverpyre Verge'], [0, 'Thundering Falls']] }); ok(tem(pacotes(e, objN(e, 0, 'Riverpyre Verge')), 'U'), 'Verge dá U');
});
prova('Thundering Falls', 'Island Mountain; entra virado; vigiar 1', () => {
  const e = cena({ mao: [[0, 'Thundering Falls']] }); const perg: string[] = []; const o = jogaTerreno(e, 'Thundering Falls', (p: any) => { perg.push(p.tipo); return -1; });
  ok(o.virada, 'virado'); const sub = M.dadoDe(e, o).sub || []; ok(sub.includes('Island') && sub.includes('Mountain'), 'Island e Mountain'); ok(perg.length > 0, 'vigiar não perguntou'); o.virada = false; ok(tem(pacotes(e, o), 'U', 'R'), 'U e R');
});
for (const [t, b1, b2] of [['Frostboil Snarl', 'Island', 'Mountain'], ['Shineshadow Snarl', 'Plains', 'Swamp']] as const)
  prova(t, 'revelando ' + b1 + '/' + b2 + ' da mão entra desvirado; sem eles, virado', () => {
    const e = cena({ mao: [[0, t], [0, b2]] }); ok(!jogaTerreno(e, t, sim).virada, 'revelou: desvirado');
    const s = cena({ mao: [[0, t], [0, 'Forest']] }); ok(jogaTerreno(s, t, sim).virada, 'sem básico certo: virado');
  });
prova('Fetid Heath', '{T}: {C}; {W/B}, {T}: {W}{W}, {W}{B} ou {B}{B} (Plains paga o filtro → {B}{B} paga Orzhov Enforcer {1}{B})', () => {
  const e = cena({ campo: [[0, 'Fetid Heath'], [0, 'Plains']], mao: [[0, 'Orzhov Enforcer']] }); ok(podeConjurar(e, 'Orzhov Enforcer'), 'Plains + Heath → {B}{B}');
  const w = cena({ campo: [[0, 'Wastes'], [0, 'Plains']], mao: [[0, 'Orzhov Enforcer']] }); ok(!podeConjurar(w, 'Orzhov Enforcer'), 'controle: Wastes + Plains não');
  const s = cena({ campo: [[0, 'Fetid Heath']] }); ok(tem(pacotes(s, objN(s, 0, 'Fetid Heath')), 'C'), 'sozinho dá C');
});
prova('Mox Amber', '{T}: mana de uma cor entre suas criaturas/planeswalkers lendários; sem lendário, nada', () => {
  const e = cena({ campo: [[0, 'Mox Amber'], [0, 'Krenko, Mob Boss']] }); const ps = pacotes(e, objN(e, 0, 'Mox Amber')); ok(tem(ps, 'R'), 'R do Krenko'); ok(!ps.some((p: any) => p.G || p.U), 'só vermelho');
  const s = cena({ campo: [[0, 'Mox Amber'], [0, 'Grizzly Bears']] }); ok(!pacotes(s, objN(s, 0, 'Mox Amber')).some((p: any) => Object.values(p).some((v: any) => v > 0)), 'sem lendário, nada');
});

// ---------- vida após a morte ----------
for (const [c, n] of [['Orzhov Enforcer', 1], ['Ministrant of Obligation', 2]] as const)
  prova(c, 'vida após a morte ' + n + ': morre e cria ' + n + ' Espírito(s) 1/1 voador(es)', () => {
    const e = cena({ campo: [[0, c], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); if (c === 'Orzhov Enforcer') ok(M.temKw(e, objN(e, 0, c), 'toqueMortifero'), 'toque mortífero');
    bolt(e, c); const f = fichas(e); igual(f.length, n); ok(f.every((o: any) => M.temKw(e, o, 'voar') && pt(e, o).join() === '1,1'), '1/1 voadores');
  });

// ---------- Auras de dano ----------
prova('Ophidian Eye', 'lampejo; encantada causa dano a oponente: pode comprar 1', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(3, 0, 'Island')], mao: [[0, 'Ophidian Eye']] }); aura(e, 'Ophidian Eye', 'Grizzly Bears'); const m0 = mao(e);
  ataca(e, 'Grizzly Bears', sim); igual(e.jogs[1].vida, 38); igual(mao(e), m0 + 1);
});
prova('Sigil of Sleep', 'encantada causa dano a jogador: devolve criatura alvo desse jogador à mão', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Island'], [1, 'Hill Giant']], mao: [[0, 'Sigil of Sleep']] }); aura(e, 'Sigil of Sleep', 'Grizzly Bears');
  e.objs[objN(e, 1, 'Hill Giant').id].virada = true; ataca(e, 'Grizzly Bears', pega(e, 'Hill Giant', 1)); igual(e.jogs[1].vida, 38); ok(naZona(e, 1, 'mao').includes('Hill Giant'), 'Hill Giant na mão');
});
