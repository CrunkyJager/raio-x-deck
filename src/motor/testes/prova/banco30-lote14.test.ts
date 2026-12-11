// src/motor/testes/prova/banco30-lote14.test.ts — T69 lote 14: banco de 30 por frequência (fichas em massa, moer,
// talismãs e terrenos). O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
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

// ---------- fichas ----------
prova('Artifact Mutation', 'destrói artefato alvo; X Saprolings 1/1 verdes (X = valor de mana dele)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Forest'], [1, 'Mind Stone']], mao: [[0, 'Artifact Mutation']] });
  joga(e, 'Artifact Mutation', alvoN(e, 'Mind Stone')); ok(naZona(e, 1, 'cemiterio').includes('Mind Stone'), 'destruído');
  const s = comSub(e, 'Saproling'); igual(s.length, 2, 'Mind Stone VM 2'); igual(pt(e, s[0]), [1, 1]); igual(M.dadoDe(e, s[0]).cores, 'G');
});
prova('Aura Mutation', 'destrói encantamento alvo; X Saprolings (X = valor de mana dele)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Plains'], [1, 'Parallel Lives']], mao: [[0, 'Aura Mutation']] });
  joga(e, 'Aura Mutation', alvoN(e, 'Parallel Lives')); ok(naZona(e, 1, 'cemiterio').includes('Parallel Lives'), 'destruído'); igual(comSub(e, 'Saproling').length, 4, 'VM 4');
});
prova('Grand Crescendo', 'X Cidadãos 1/1 verde e brancos; suas criaturas ganham indestrutível', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), ...terrenos(2, 0, 'Wastes'), [0, 'Grizzly Bears']], mao: [[0, 'Grand Crescendo']] });
  joga(e, 'Grand Crescendo', xMax); const c = comSub(e, 'Citizen'); igual(c.length, 2); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'indestrutivel') && M.temKw(e, c[0], 'indestrutivel'), 'indestrutível (as novas também)');
});
prova('Second Harvest', 'para cada ficha sua, cria uma cópia dela', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Second Harvest']] }); ficha(e, 0); ficha(e, 0, 'Hill Giant');
  joga(e, 'Second Harvest'); igual(fichas(e).map((o: any) => o.n).sort(), ['Grizzly Bears', 'Grizzly Bears', 'Hill Giant', 'Hill Giant']);
});
prova('Secure the Wastes', 'X Guerreiros 1/1 brancos', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Secure the Wastes']] }); joga(e, 'Secure the Wastes', xMax);
  const w = comSub(e, 'Warrior'); igual(w.length, 3); igual(M.dadoDe(e, w[0]).cores, 'W');
});
prova('Hop to It', 'três Coelhos 1/1 brancos', () => {
  const e = cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, 'Hop to It']] }); joga(e, 'Hop to It'); igual(comSub(e, 'Rabbit').length, 3);
});
prova('For the Common Good', 'X cópias de ficha alvo; fichas indestrutíveis; ganha 1 por ficha', () => {
  const e = cena({ campo: [[0, 'Forest'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'For the Common Good']] }); const t = ficha(e, 0);
  joga(e, 'For the Common Good', ou(xMax, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === t.id) : -1));
  igual(fichas(e).length, 2, 'X = 1 ({X}{X}{G} com 3)'); ok(fichas(e).every((o: any) => M.temKw(e, o, 'indestrutivel')), 'indestrutíveis'); igual(e.jogs[0].vida, 42);
});
prova('Hour of Reckoning', 'destrói todas as criaturas que não são fichas', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Plains'), [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Hour of Reckoning']] }); const t = ficha(e, 1);
  joga(e, 'Hour of Reckoning'); ok(!noCampo(e, 0).includes('Grizzly Bears') && !noCampo(e, 1).includes('Hill Giant'), 'cartas destruídas'); ok(e.campo.includes(t.id), 'a ficha fica');
});
prova('Tempt with Bunnies', 'você compra e cria Coelho; cada oponente que aceitar também, e você ganha mais um de cada', () => {
  const e = cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, 'Tempt with Bunnies']] }); const m0 = mao(e), m1 = mao(e, 1);
  joga(e, 'Tempt with Bunnies'); const aceitou = comSub(e, 'Rabbit', 1).length;
  igual(aceitou, mao(e, 1) - m1, 'quem aceita compra e cria'); igual(comSub(e, 'Rabbit').length, 1 + aceitou); igual(mao(e) - m0, -1 + 1 + aceitou);
});
prova('Elspeth, Storm Slayer', 'fichas: o dobro; +1: Soldado 1/1 (vira 2)', () => {
  const e = cena({ campo: [[0, 'Elspeth, Storm Slayer']] }); M.avancar(e); ativa(e, 'Elspeth, Storm Slayer', 0); resolveTudo(e); igual(comSub(e, 'Soldier').length, 2);
});
prova('Elspeth, Storm Slayer', '0: +1/+1 em cada criatura sua e voar', () => {
  const e = cena({ campo: [[0, 'Elspeth, Storm Slayer'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); M.avancar(e); ativa(e, 'Elspeth, Storm Slayer', 1); resolveTudo(e);
  const b = objN(e, 0, 'Grizzly Bears'); igual(mais1(b), 1); ok(M.temKw(e, b, 'voar'), 'voar'); igual(mais1(objN(e, 1, 'Hill Giant')), 0, 'do oponente não');
});
prova('Elspeth, Storm Slayer', '−3: destrói criatura do oponente com valor de mana 3 ou mais', () => {
  const e = cena({ campo: [[0, 'Elspeth, Storm Slayer', { obj: { marc: { loyalty: 5 } } }], [1, 'Hill Giant'], [1, 'Grizzly Bears']] });
  M.avancar(e); ativa(e, 'Elspeth, Storm Slayer', 2); let viu: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; viu = p.ops.map((o: any) => e.objs[o.o]?.n).filter(Boolean); return p.ops.findIndex((o: any) => e.objs[o.o]?.n === 'Hill Giant'); });
  igual(noCampo(e, 1), ['Grizzly Bears'], 'Hill Giant (VM 4) destruído'); ok(!viu.includes('Grizzly Bears'), 'VM 2 não é alvo');
});

// ---------- moer ----------
prova('Altar of the Brood', 'outra permanente sua entra: cada oponente mói 1', () => {
  const e = cena({ campo: [[0, 'Altar of the Brood'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); const g1 = grim(e, 1);
  joga(e, 'Grizzly Bears'); igual(g1 - grim(e, 1), 1); igual(naZona(e, 1, 'cemiterio').length, 1);
});
prova('Mesmeric Orb', 'permanente desvira: o controlador dela mói 1', () => {
  const e = cena({ campo: [[0, 'Mesmeric Orb'], [1, 'Forest', { virada: true }], [1, 'Hill Giant', { virada: true }]] }); const g1 = grim(e, 1);
  turnoDele(e); igual(g1 - grim(e, 1), 2 + 1, 'duas desviraram (2) + a compra do turno (1)');
});
prova('Mindcrank', 'oponente perde vida: mói essa quantidade', () => {
  const e = cena({ campo: [[0, 'Mindcrank'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); const g1 = grim(e, 1);
  joga(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(e.jogs[1].vida, 37); igual(g1 - grim(e, 1), 3);
});
prova('The Water Crystal', 'oponente mói: mói mais 4', () => {
  const e = cena({ campo: [[0, 'The Water Crystal'], [0, 'Altar of the Brood'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); const g1 = grim(e, 1);
  joga(e, 'Grizzly Bears'); igual(g1 - grim(e, 1), 5, '1 + 4');
});
prova('The Water Crystal', 'suas mágicas azuis custam {1} a menos', () => {
  const e = cena({ campo: [[0, 'The Water Crystal'], [0, 'Island'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Spark Double'], [0, 'Hill Giant']] });
  ok(podeConjurar(e, 'Spark Double'), '{3}{U} com 3'); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Hill Giant'), 'Hill Giant ({3}{R}) não');
});

// ---------- mana ----------
const talisma = (t: string, c1: string, c2: string) => () => {
  const e = cena({ campo: [[0, t]] }); const ps = pacotes(e, objN(e, 0, t));
  ok(['C', c1, c2].every(c => ps.some((p: any) => p[c] === 1)), 'C, ' + c1 + ', ' + c2 + ': ' + JSON.stringify(ps));
};
prova('Talisman of Curiosity', '{T}: {C}; {T}: {G} ou {U} com 1 de dano em você', talisma('Talisman of Curiosity', 'G', 'U'));
prova('Talisman of Resilience', '{T}: {C}; {T}: {B} ou {G} com 1 de dano em você', talisma('Talisman of Resilience', 'B', 'G'));
prova('Island', '{T}: {U}', () => { const e = cena({ campo: [[0, 'Island']] }); ok(pacotes(e, objN(e, 0, 'Island')).some((p: any) => p.U === 1), '{U}'); });
prova('Darkwater Catacombs', '{1}, {T}: {U}{B}', () => {
  const e = cena({ campo: [[0, 'Darkwater Catacombs'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Mnemonic Betrayal']] }); ok(podeConjurar(e, 'Mnemonic Betrayal'), '{1}{U}{B} com Catacombs + 2 Wastes');
  const f = cena({ campo: [[0, 'Darkwater Catacombs'], [0, 'Wastes']], mao: [[0, 'Mnemonic Betrayal']] }); ok(!podeConjurar(f, 'Mnemonic Betrayal'), 'só 2 manas no total: não');
});
prova('Mortuary Mire', 'entra virado; ao entrar pode pôr criatura do seu cemitério no topo do grimório', () => {
  const e = cena({ mao: [[0, 'Mortuary Mire']] }); e.por(0, 'Hill Giant', { zona: 'cemiterio' });
  jogaTerreno(e, 'Mortuary Mire'); ok(objN(e, 0, 'Mortuary Mire').virada, 'virado');
  M.avancar(e); resolveTudo(e, ou(sim, alvoN(e, 'Hill Giant')));
  const g = e.jogs[0].zonas.grimorio; igual(e.objs[g[g.length - 1]].n, 'Hill Giant', 'no topo');
});
prova('Nesting Grounds', '{1},{T}: move um marcador de permanente sua para outra', () => {
  const e = cena({ campo: [[0, 'Nesting Grounds'], [0, 'Wastes'], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], [0, 'Hill Giant']] });
  M.avancar(e); ativa(e, 'Nesting Grounds', 0); const vistas: any[] = [];   // 1º alvo: de onde sai (urso); 2º: para onde vai (Hill Giant)
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; if (!vistas.includes(p)) vistas.push(p); return p.ops.findIndex((o: any) => e.objs[o.o]?.n === (vistas.indexOf(p) === 0 ? 'Grizzly Bears' : 'Hill Giant')); });
  ok(objN(e, 0, 'Nesting Grounds').virada, 'ativou');
  igual([mais1(objN(e, 0, 'Grizzly Bears')), mais1(objN(e, 0, 'Hill Giant'))], [0, 1]);
});
