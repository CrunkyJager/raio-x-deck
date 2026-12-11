// src/motor/testes/prova/banco30-lote15.test.ts — T69 lote 15: banco de 30 por frequência (deck de Fallout: radiação,
// marcadores, moer; terrenos de duas cores). O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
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
const xMax = (p: any) => p.tipo === 'x' ? 0 : -1;   // X vem em ordem decrescente: 0 = o maior que cabe
const criaturasFicha = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.temTipo(e, o, 'Creature'));
const comSub = (e: any, s: string, j = 0) => fichas(e, j).filter((o: any) => (M.dadoDe(e, o).sub || []).includes(s));
const grim = (e: any, j: number) => e.jogs[j].zonas.grimorio.length;
const turnoDele = (e: any) => { const dele = (x: any) => x.turno.ativo === 1 && x.turno.passo === 'principal1';   // a principal dele: gatilhos da manutenção já resolvidos
  for (let g = 0; !dele(e) && g < 100; g++) { M.avancar(e, dele); if (!dele(e) && e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), dele); } igual(e.turno.ativo, 1, 'turno do oponente'); };

const rad = (e: any, j: number) => (e.jogs[j].marc || {}).rad || 0;
const desvirado = (e: any, n: string) => { const o = objN(e, 0, n); o.virada = false; return o; };
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const topoDele = (e: any, ns: string[]) => { for (const n of ns) e.por(1, n, { zona: 'grimorio' }); };
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const bloqueaveis = (e: any, ids: number[]) => { const vistos: any[] = []; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') vistos.push(...p.ops.filter((o: any) => ids.includes(o.atk))); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); return vistos; };
const elspeth0 = (campo: any[]) => { const e = cena({ campo: [[0, 'Elspeth, Storm Slayer'], ...campo] }); const m0 = mao(e); M.avancar(e); ativa(e, 'Elspeth, Storm Slayer', 1); resolveTudo(e, sim); return { e, m0 }; };
const crabLand = (campo: any[], nomesTopo = ['Grizzly Bears', 'Hill Giant', 'Lightning Bolt'], f = (_p: any) => -1) => {
  const e = cena({ campo: [[0, 'Ruin Crab'], ...campo], mao: [[0, 'Forest']] }); topoDele(e, nomesTopo); const g1 = grim(e, 1);
  M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Forest'); resolveTudo(e, f); return { e, g1 };
};

// ---------- terrenos ----------
prova('Opulent Palace', 'entra virado; {T}: {B}, {G} ou {U}', () => {
  const e = cena({ mao: [[0, 'Opulent Palace']] }); jogaTerreno(e, 'Opulent Palace'); ok(objN(e, 0, 'Opulent Palace').virada, 'virado');
  ok(tem(pacotes(e, desvirado(e, 'Opulent Palace')), 'B', 'G', 'U'), 'B, G, U');
});
prova('Temple of Malady', 'entra virado, vidência 1; {T}: {B} ou {G}', () => {
  const e = cena({ mao: [[0, 'Temple of Malady']] }); jogaTerreno(e, 'Temple of Malady'); ok(objN(e, 0, 'Temple of Malady').virada, 'virado'); ok(tem(pacotes(e, desvirado(e, 'Temple of Malady')), 'B', 'G'), 'B, G');
});
prova('Temple of Mystery', 'entra virado, vidência 1; {T}: {G} ou {U}', () => {
  const e = cena({ mao: [[0, 'Temple of Mystery']] }); jogaTerreno(e, 'Temple of Mystery'); ok(objN(e, 0, 'Temple of Mystery').virada, 'virado'); ok(tem(pacotes(e, desvirado(e, 'Temple of Mystery')), 'G', 'U'), 'G, U');
});
prova('Swamp', '{T}: {B}', () => { const e = cena({ campo: [[0, 'Swamp']] }); ok(tem(pacotes(e, objN(e, 0, 'Swamp')), 'B'), '{B}'); });
prova('Tainted Isle', '{T}: {C}; {U} ou {B} só se você controla um Pântano', () => {
  const e = cena({ campo: [[0, 'Tainted Isle']] }); const ps = pacotes(e, objN(e, 0, 'Tainted Isle')); ok(tem(ps, 'C') && !tem(ps, 'U') && !tem(ps, 'B'), 'sem Pântano: só {C}');
  const f = cena({ campo: [[0, 'Tainted Isle'], [0, 'Swamp']] }); ok(tem(pacotes(f, objN(f, 0, 'Tainted Isle')), 'C', 'U', 'B'), 'com Pântano: U e B');
});
prova('Tainted Wood', '{T}: {C}; {B} ou {G} só se você controla um Pântano', () => {
  const e = cena({ campo: [[0, 'Tainted Wood']] }); const ps = pacotes(e, objN(e, 0, 'Tainted Wood')); ok(tem(ps, 'C') && !tem(ps, 'G'), 'sem Pântano: só {C}');
  const f = cena({ campo: [[0, 'Tainted Wood'], [0, 'Swamp']] }); ok(tem(pacotes(f, objN(f, 0, 'Tainted Wood')), 'C', 'B', 'G'), 'com Pântano: B e G');
});
prova('Overflowing Basin', '{1}, {T}: {G}{U}', () => {
  const e = cena({ campo: [[0, 'Overflowing Basin'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Fathom Mage']] }); ok(podeConjurar(e, 'Fathom Mage'), '{2}{G}{U}: Basin + 3 Wastes');
  const f = cena({ campo: [[0, 'Overflowing Basin'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Fathom Mage']] }); ok(!podeConjurar(f, 'Fathom Mage'), 'com 2 Wastes não (3 manas)');
});
prova('Viridescent Bog', '{1}, {T}: {B}{G}', () => {
  const e = cena({ campo: [[0, 'Viridescent Bog'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Corpsejack Menace']] }); ok(podeConjurar(e, 'Corpsejack Menace'), '{2}{B}{G}: Bog + 3 Wastes');
  const f = cena({ campo: [[0, 'Viridescent Bog'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Corpsejack Menace']] }); ok(!podeConjurar(f, 'Corpsejack Menace'), 'com 2 Wastes não');
});
prova('Mariposa Military Base', 'pode entrar virado: se entrar, você ganha dois marcadores de radiação', () => {
  const e = cena({ mao: [[0, 'Mariposa Military Base']] }); M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Mariposa Military Base'); resolveTudo(e, sim);
  ok(objN(e, 0, 'Mariposa Military Base').virada, 'virado'); igual(rad(e, 0), 2);
});

// ---------- marcadores ----------
prova('Corpsejack Menace', 'marcadores +1/+1 em criatura sua: o dobro', () => {
  const { e } = elspeth0([[0, 'Corpsejack Menace'], [0, 'Grizzly Bears'], [1, 'Hill Giant']]); igual(mais1(objN(e, 0, 'Grizzly Bears')), 2); igual(mais1(objN(e, 1, 'Hill Giant')), 0);
});
prova('Danny Pink', 'suas criaturas: 1ª vez no turno que recebem marcador, compra 1', () => {
  const { e, m0 } = elspeth0([[0, 'Danny Pink'], [0, 'Grizzly Bears']]); igual(mao(e) - m0, 2, 'Danny e o urso compram');
});
prova('Fathom Mage', 'recebe marcador +1/+1: pode comprar', () => { const { e, m0 } = elspeth0([[0, 'Fathom Mage']]); igual(mao(e) - m0, 1); });
prova('Agent Frank Horrigan', 'atropelar; ao entrar prolifera duas vezes', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], ...terrenos(5, 0, 'Wastes'), [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, 'Agent Frank Horrigan']] });
  joga(e, 'Agent Frank Horrigan', (p: any) => p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === 'Grizzly Bears'));
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 3, '1 + 2 proliferações'); ok(M.temKw(e, objN(e, 0, 'Agent Frank Horrigan'), 'atropelar'), 'atropelar');
});
prova('Alpha Deathclaw', 'ameaça, atropelar; ao entrar destrói permanente alvo', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], ...terrenos(4, 0, 'Wastes'), [1, 'Mind Stone']], mao: [[0, 'Alpha Deathclaw']] });
  joga(e, 'Alpha Deathclaw', alvoN(e, 'Mind Stone')); igual(noCampo(e, 1), [], 'Mind Stone destruído'); const d = objN(e, 0, 'Alpha Deathclaw'); ok(M.temKw(e, d, 'ameaca') && M.temKw(e, d, 'atropelar'), 'ameaça e atropelar');
});
prova('Bloatfly Swarm', 'entra com cinco +1/+1; dano nela é prevenido, tira os marcadores e dá radiação a cada jogador', () => {
  const e = cena({ campo: [[0, 'Swamp'], ...terrenos(3, 0, 'Wastes'), [0, 'Mountain']], mao: [[0, 'Bloatfly Swarm'], [0, 'Lightning Bolt']] });
  joga(e, 'Bloatfly Swarm'); const b = objN(e, 0, 'Bloatfly Swarm'); igual(mais1(b), 5); ok(M.temKw(e, b, 'voar'), 'voar');
  joga(e, 'Lightning Bolt', alvoN(e, 'Bloatfly Swarm')); igual(mais1(b), 2, 'tirou 3'); ok(noCampo(e, 0).includes('Bloatfly Swarm'), 'viva'); igual([rad(e, 0), rad(e, 1)], [3, 3]);
});
prova('Rampaging Yao Guai', 'entra com X +1/+1; destrói artefatos/encantamentos com valor de mana somado até X', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest'), ...terrenos(2, 0, 'Wastes'), [1, 'Mind Stone'], [1, 'Parallel Lives']], mao: [[0, 'Rampaging Yao Guai']] });
  joga(e, 'Rampaging Yao Guai', ou((p: any) => p.tipo === 'x' ? 0 : -1, alvoN(e, 'Mind Stone'), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1));
  igual(mais1(objN(e, 0, 'Rampaging Yao Guai')), 2); igual(noCampo(e, 1), ['Parallel Lives'], 'Mind Stone (2) sim; Parallel Lives (4) não cabe');
});
prova('Marcus, Mutant Mayor', 'criatura sua causa dano de combate a jogador: compra se tem +1/+1; senão ganha um', () => {
  const e = cena({ campo: [[0, 'Marcus, Mutant Mayor'], [0, 'Grizzly Bears'], [0, 'Hill Giant', { obj: { marc: { '+1/+1': 1 } } }]] }); const m0 = mao(e);
  ataca(e, ['Grizzly Bears', 'Hill Giant']); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, 'o urso ganhou'); igual(mao(e) - m0, 1, 'o Hill Giant (com marcador) comprou');
});
prova('Strong, the Brutish Thespian', 'enfurecer: recebe dano → três radiações em você e três +1/+1 nele', () => {
  const e = cena({ campo: [[0, 'Strong, the Brutish Thespian'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] });
  joga(e, 'Lightning Bolt', alvoN(e, 'Strong, the Brutish Thespian')); igual(mais1(objN(e, 0, 'Strong, the Brutish Thespian')), 3); igual(rad(e, 0), 3);
});

// ---------- radiação e moer ----------
prova('Ruin Crab', 'terreno seu entra: cada oponente mói três', () => { const { e, g1 } = crabLand([]); igual(g1 - grim(e, 1), 3); });
prova('Glowing One', 'toque mortífero; jogador mói não-terreno: você ganha 1 (por carta)', () => {
  const { e } = crabLand([[0, 'Glowing One']], ['Grizzly Bears', 'Forest', 'Lightning Bolt']); igual(e.jogs[0].vida, 42, '2 não-terrenos'); ok(M.temKw(e, objN(e, 0, 'Glowing One'), 'toqueMortifero'), 'toque mortífero');
});
prova('Glowing One', 'dano de combate a jogador: ele ganha quatro radiações', () => { const e = cena({ campo: [[0, 'Glowing One']] }); ataca(e, ['Glowing One']); igual(rad(e, 1), 4); });
prova('Infesting Radroach', 'voar, não bloqueia; dano de combate: tantas radiações; volta do cemitério quando o oponente mói não-terreno', () => {
  const e = cena({ campo: [[0, 'Infesting Radroach']] }); ataca(e, ['Infesting Radroach']); igual([e.jogs[1].vida, rad(e, 1)], [38, 2]);
  const h = cena({ campo: [[0, 'Ruin Crab']], mao: [[0, 'Forest']] }); h.por(0, 'Infesting Radroach', { zona: 'cemiterio' }); topoDele(h, ['Grizzly Bears', 'Forest', 'Forest']);
  M.avancar(h); respE(h, (o: any) => o.a === 'terreno' && h.objs[o.id].n === 'Forest'); resolveTudo(h, sim); ok(naZona(h, 0, 'mao').includes('Infesting Radroach'), 'voltou para a mão');
});
prova('Mirelurk Queen', 'vigilância; ao entrar, jogador alvo ganha duas radiações', () => {
  const e = cena({ campo: [[0, 'Island'], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Mirelurk Queen']] }); joga(e, 'Mirelurk Queen', alvoJ(1)); igual(rad(e, 1), 2); ok(M.temKw(e, objN(e, 0, 'Mirelurk Queen'), 'vigilancia'), 'vigilância');
});
prova('Mirelurk Queen', 'não-terrenos moídos: compra 1 e +1/+1 nela, uma vez por turno', () => {
  const { e } = crabLand([[0, 'Mirelurk Queen']]); igual(mais1(objN(e, 0, 'Mirelurk Queen')), 1); igual(mao(e), 1, 'comprou (o Forest saiu da mão)');
});
prova('Screeching Scorchbeast', 'voar, ameaça; não-terrenos moídos: pode criar tantos Zumbis Mutantes 2/2 pretos', () => {
  const { e } = crabLand([[0, 'Screeching Scorchbeast']], ['Grizzly Bears', 'Forest', 'Lightning Bolt'], sim); const z = fichas(e); igual(z.length, 2, '2 não-terrenos'); igual(pt(e, z[0]), [2, 2]);
  const s = objN(e, 0, 'Screeching Scorchbeast'); ok(M.temKw(e, s, 'voar') && M.temKw(e, s, 'ameaca'), 'voar e ameaça');
});
prova('Screeching Scorchbeast', 'ataca: cada jogador ganha duas radiações', () => { const e = cena({ campo: [[0, 'Screeching Scorchbeast']] }); ataca(e, ['Screeching Scorchbeast']); igual([rad(e, 0), rad(e, 1)], [2, 2]); });
prova('Nightkin Ambusher', 'ao entrar, jogador alvo ganha quatro radiações', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Swamp'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Nightkin Ambusher']] }); joga(e, 'Nightkin Ambusher', alvoJ(1)); igual(rad(e, 1), 4);
});
prova('Nightkin Ambusher', 'não pode ser bloqueada se o defensor tem radiação', () => {
  const e = cena({ campo: [[0, 'Nightkin Ambusher'], [1, 'Hill Giant']] }); e.jogs[1].marc = { ...(e.jogs[1].marc || {}), rad: 1 }; const a = objN(e, 0, 'Nightkin Ambusher');
  ate(e, 'atacar'); atacaCom(e, a); fecha(e, 'atacar'); igual(bloqueaveis(e, [a.id]), [], 'com radiação: não bloqueia');
  const f = cena({ campo: [[0, 'Nightkin Ambusher'], [1, 'Hill Giant']] }); const b = objN(f, 0, 'Nightkin Ambusher');
  ate(f, 'atacar'); atacaCom(f, b); fecha(f, 'atacar'); ok(bloqueaveis(f, [b.id]).length > 0, 'sem radiação: pode bloquear');
});
prova('The Wise Mothman', 'voar; ao entrar, cada jogador ganha uma radiação', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], [0, 'Island'], [0, 'Wastes']], mao: [[0, 'The Wise Mothman']] }); joga(e, 'The Wise Mothman'); igual([rad(e, 0), rad(e, 1)], [1, 1]);
});
prova('Muldrotha, the Gravetide', 'no seu turno: joga terreno e conjura permanente de cada tipo do seu cemitério', () => {
  const e = cena({ campo: [[0, 'Muldrotha, the Gravetide'], ...terrenos(2, 0, 'Forest')] }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(0, 'Swamp', { zona: 'cemiterio' }); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
  ok(podeConjurar(e, 'Grizzly Bears'), 'criatura do cemitério'); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Swamp'), 'terreno do cemitério');
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'), 'instantânea não');
  conj(e, 'Grizzly Bears'); resolveTudo(e); e.por(0, 'Hill Giant', { zona: 'cemiterio' }); ok(!M.opcoesPrioridade(e, 0).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Hill Giant'), 'só uma criatura por turno');
});
