// src/motor/testes/prova/banco30-ff.test.ts — T69 lote 11: banco de 30, deck de equipamentos (Cloud) — criaturas e
// equipamentos de Final Fantasy. O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE, podeConjurar, conj, mais1 } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio(f));
};
const W = (n: number) => terrenos(n, 0, 'Wastes');
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
// equipar é a última habilidade ativada oferecida do equipamento
const equipa = (e: any, eq: string, alvo: string) => { M.avancar(e); ok(e.perg, 'sem pergunta'); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === eq).length - 1; ativa(e, eq, Math.max(0, k)); resolveTudo(e, alvoN(e, alvo)); };
const fonte = (e: any, o: any) => { o.virada = false; const fs = M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id); return { id: o.id, pacotes: fs.flatMap((x: any) => x.pacotes) as any[] }; };
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const bloqueaveis = (e: any, ids: number[]) => { const vistos: any[] = []; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') vistos.push(...p.ops.filter((o: any) => ids.includes(o.atk))); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); return vistos; };

// ---------- equipamentos ----------
prova('Buster Sword', 'equipada +3/+2; dano de combate ao jogador: compra 1 e pode conjurar de graça mágica com VM ≤ dano', () => {
  const e = cena({ campo: [[0, 'Buster Sword'], ...W(2), [0, 'Grizzly Bears']], mao: [[0, 'Hill Giant']] });
  equipa(e, 'Buster Sword', 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [5, 4]);
  ataca(e, ['Grizzly Bears'], ou(sim, (p: any) => p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id]?.n === 'Hill Giant') || (o.o !== undefined && e.objs[o.o]?.n === 'Hill Giant'))));
  igual(e.jogs[1].vida, 35); ok(noCampo(e, 0).includes('Hill Giant'), 'Hill Giant (VM 4 ≤ 5) de graça'); igual(mao(e), 1, 'comprou 1 (fica o comprado)');
});
prova('Conformer Shuriken', 'equipada ataca: vira criatura alvo do defensor; se ela tem mais poder, marcadores = diferença', () => {
  const e = cena({ campo: [[0, 'Conformer Shuriken'], ...W(2), [0, 'Grizzly Bears'], [1, 'Hill Giant']] });
  equipa(e, 'Conformer Shuriken', 'Grizzly Bears'); ataca(e, ['Grizzly Bears'], alvoN(e, 'Hill Giant', 1));
  ok(objN(e, 1, 'Hill Giant').virada, 'virou o Hill Giant'); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, '3 − 2 = 1 marcador'); igual(e.jogs[1].vida, 37);
});
prova('Excalibur, Sword of Eden', 'custa {X} a menos (X = VM das suas históricas); +10/+0 e vigilância; equipar lendária {2}', () => {
  // históricas: Sram (VM 2) + Shadowspear (VM 1) = 3 → custa 9
  const e = cena({ campo: [[0, 'Sram, Senior Edificer'], [0, 'Shadowspear'], ...W(9)], mao: [[0, 'Excalibur, Sword of Eden']] }); ok(podeConjurar(e, 'Excalibur, Sword of Eden'), '9 Wastes pagam');
  const f = cena({ campo: [[0, 'Sram, Senior Edificer'], [0, 'Shadowspear'], ...W(8)], mao: [[0, 'Excalibur, Sword of Eden']] }); ok(!podeConjurar(f, 'Excalibur, Sword of Eden'), '8 não pagam');
  const g = cena({ campo: [[0, 'Excalibur, Sword of Eden'], ...W(2), [0, 'Sram, Senior Edificer']] }); equipa(g, 'Excalibur, Sword of Eden', 'Sram, Senior Edificer');
  const s = objN(g, 0, 'Sram, Senior Edificer'); igual(M.poder(g, s), 12); ok(M.temKw(g, s, 'vigilancia'), 'vigilância');
});
prova('Excalibur, Sword of Eden', 'equipar só em lendária', () => {
  const e = cena({ campo: [[0, 'Excalibur, Sword of Eden'], ...W(2), [0, 'Grizzly Bears']] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Excalibur, Sword of Eden'), 'sem lendária, equipar não é oferecido');
});
prova('Summoning Materia', 'equipada +2/+2, vigilância e "{T}: {G}"', () => {
  const e = cena({ campo: [[0, 'Summoning Materia'], ...W(2), [0, 'Grizzly Bears']] }); equipa(e, 'Summoning Materia', 'Grizzly Bears');
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [4, 4]); ok(M.temKw(e, b, 'vigilancia'), 'vigilância'); ok(fonte(e, b).pacotes.some((p: any) => p.G === 1), 'dá {G}');
});
prova('Summoning Materia', 'presa a uma criatura: conjura criatura do topo do grimório', () => {
  const e = cena({ campo: [[0, 'Summoning Materia'], ...W(4), [0, 'Grizzly Bears']] });
  e.por(0, 'Llanowar Elves', { zona: 'grimorio' });   // topo = fim do array; antes de equipar (a pergunta aberta já traz as jogadas)
  ok(!podeConjurar(e, 'Llanowar Elves'), 'solta: não conjura do topo'); equipa(e, 'Summoning Materia', 'Grizzly Bears');
  ok(podeConjurar(e, 'Llanowar Elves'), 'Llanowar Elves do topo ({G} do urso)');
});
reprovada("Trailblazer's Boots", 'equipada tem travessia de terreno não básico', 'defensor com Command Tower: o Hill Giant ainda aparece para bloquear o urso equipado (est naoPodeSerBloqueada com ctrl "atacado")', () => {
  const e = cena({ campo: [[0, "Trailblazer's Boots"], ...W(2), [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Command Tower']] });
  equipa(e, "Trailblazer's Boots", 'Grizzly Bears'); const b = objN(e, 0, 'Grizzly Bears');
  ate(e, 'atacar'); atacaCom(e, b); fecha(e, 'atacar'); igual(bloqueaveis(e, [b.id]), [], 'defensor com terreno não básico: não bloqueia'); igual(e.jogs[1].vida, 38);
});
prova('Wrecking Ball Arm', 'equipada tem P/R base 7/7; equipar {7}', () => {
  const e = cena({ campo: [[0, 'Wrecking Ball Arm'], ...W(7), [0, 'Grizzly Bears']] }); equipa(e, 'Wrecking Ball Arm', 'Grizzly Bears');
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [7, 7]);
});
prova('Wrecking Ball Arm', 'não pode ser bloqueada por criatura com poder 2 ou menos', () => {
  const e = cena({ campo: [[0, 'Wrecking Ball Arm'], ...W(3), [0, 'Sram, Senior Edificer'], [1, 'Grizzly Bears'], [1, 'Hill Giant']] });
  equipa(e, 'Wrecking Ball Arm', 'Sram, Senior Edificer');   // equipar lendária {3}
  const s = objN(e, 0, 'Sram, Senior Edificer'); igual(pt(e, s), [7, 7]);
  ate(e, 'atacar'); atacaCom(e, s); fecha(e, 'atacar'); const v = bloqueaveis(e, [s.id]).map((o: any) => e.objs[o.id]?.n);
  ok(!v.includes('Grizzly Bears'), 'o urso (2) não bloqueia'); ok(v.includes('Hill Giant'), 'o Hill Giant (3) bloqueia');
});

// ---------- criaturas ----------
prova('Cloud, Ex-SOLDIER', 'pressa; ao entrar, prende até um Equipamento seu nele', () => {
  const e = cena({ campo: [[0, 'Shadowspear'], [0, 'Mountain'], [0, 'Forest'], [0, 'Plains'], ...W(2)], mao: [[0, 'Cloud, Ex-SOLDIER']] });
  joga(e, 'Cloud, Ex-SOLDIER', alvoN(e, 'Shadowspear')); const c = objN(e, 0, 'Cloud, Ex-SOLDIER');
  ok(M.temKw(e, c, 'pressa'), 'pressa'); ok(M.temKw(e, c, 'atropelar') && M.temKw(e, c, 'vinculoVida'), 'Shadowspear presa');
});
prova('Cloud, Ex-SOLDIER', 'ao atacar: compra 1 por atacante equipado; com poder 7+, duas fichas de Tesouro', () => {
  const e = cena({ campo: [[0, 'Cloud, Ex-SOLDIER'], [0, 'Colossus Hammer'], ...W(8)] }); equipa(e, 'Colossus Hammer', 'Cloud, Ex-SOLDIER');
  const m0 = mao(e); ataca(e, ['Cloud, Ex-SOLDIER']); igual(mao(e) - m0, 1, '1 atacante equipado');
  igual(fichas(e).filter((o: any) => o.n === 'Treasure').length, 2, 'dois Tesouros');
});
prova('Barret, Avalanche Leader', 'Equipamento seu entra: ficha Rebelde 2/2 vermelha', () => {
  const e = cena({ campo: [[0, 'Barret, Avalanche Leader'], ...W(2)], mao: [[0, 'Shadowspear']] }); joga(e, 'Shadowspear');
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [2, 2]); ok((M.dadoDe(e, f[0]).sub || []).includes('Rebel'), 'Rebelde'); ok((M.dadoDe(e, f[0]).cores || '').includes('R'), 'vermelha');
});
prova('Barret, Avalanche Leader', 'alcance; início do combate: prende um Equipamento seu num Rebelde seu', () => {
  const e = cena({ campo: [[0, 'Barret, Avalanche Leader'], ...W(2)], mao: [[0, 'Shadowspear']] }); ok(M.temKw(e, objN(e, 0, 'Barret, Avalanche Leader'), 'alcance'), 'alcance');
  joga(e, 'Shadowspear'); const r = fichas(e)[0];
  andaAte(e, 'atacantes', ou(alvoN(e, 'Shadowspear'), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === r.id) : -1));
  igual(pt(e, r), [3, 3], 'Shadowspear no Rebelde');
});
prova('Bugenhagen, Wise Elder', 'alcance; {T}: uma mana de qualquer cor', () => {
  const e = cena({ campo: [[0, 'Bugenhagen, Wise Elder']] }); const b = objN(e, 0, 'Bugenhagen, Wise Elder');
  ok(M.temKw(e, b, 'alcance'), 'alcance'); igual(fonte(e, b).pacotes.length, 5);
});
prova('Bugenhagen, Wise Elder', 'manutenção: com criatura de poder 7+, compra 1', () => {
  const e = cena({ campo: [[0, 'Bugenhagen, Wise Elder'], [0, 'Ghalta, Primal Hunger']], mao: [[0, 'Forest']] });
  andaAte(e, 'compra'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1);
  const m0 = mao(e); andaAte(e, 'manutencao'); andaAte(e, 'compra'); igual(e.turno.ativo, 0); igual(mao(e) - m0, 1, 'compra da manutenção (a da etapa vem depois)');
});
prova('Cid, Freeflier Pilot', 'Equipamento custa {1} a menos; voa no seu turno', () => {
  const e = cena({ campo: [[0, 'Cid, Freeflier Pilot']], mao: [[0, 'Shadowspear']] }); ok(podeConjurar(e, 'Shadowspear'), 'Shadowspear ({1}) de graça');
  ok(M.temKw(e, objN(e, 0, 'Cid, Freeflier Pilot'), 'voar'), 'voa no meu turno');
});
prova('Cid, Freeflier Pilot', '{2}, {T}: devolve Equipamento do cemitério à mão', () => {
  const e = cena({ campo: [[0, 'Cid, Freeflier Pilot'], ...W(2)] }); e.por(0, 'Colossus Hammer', { zona: 'cemiterio' });
  M.avancar(e); ativa(e, 'Cid, Freeflier Pilot'); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Colossus Hammer'));
  igual(naZona(e, 0, 'mao'), ['Colossus Hammer']);
});
prova('Cloud, Midgar Mercenary', 'ao entrar, busca Equipamento e põe na mão', () => {
  const e = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, 'Cloud, Midgar Mercenary']] }); e.por(0, 'Colossus Hammer', { zona: 'grimorio' });
  joga(e, 'Cloud, Midgar Mercenary', ou(sim, (p: any) => p.ops.findIndex((o: any) => (o.o !== undefined && e.objs[o.o].n === 'Colossus Hammer') || (o.id !== undefined && e.objs[o.id]?.n === 'Colossus Hammer'))));
  igual(naZona(e, 0, 'mao'), ['Colossus Hammer']);
});
prova('Cloud, Midgar Mercenary', 'equipado: gatilho dele ou do Equipamento preso dispara mais uma vez', () => {
  const e = cena({ campo: [[0, 'Cloud, Midgar Mercenary'], [0, 'Sword of the Animist'], ...W(2)] }); equipa(e, 'Sword of the Animist', 'Cloud, Midgar Mercenary');
  ataca(e, ['Cloud, Midgar Mercenary'], sim);
  igual(e.campo.filter((id: number) => e.objs[id].ctrl === 0 && e.objs[id].n === 'Wastes').length, 4, 'dois básicos (Animist dispara 2 vezes)');
});
prova('Codsworth, Handy Helper', '{T}: {W}{W} só para Aura/Equipamento', () => {
  const e = cena({ campo: [[0, 'Codsworth, Handy Helper']], mao: [[0, 'Shadowspear'], [0, 'Puresteel Paladin']] });
  ok(podeConjurar(e, 'Shadowspear'), 'Equipamento sim'); ok(!podeConjurar(e, 'Puresteel Paladin'), 'criatura {W}{W} não');
});
prova('Codsworth, Handy Helper', '{T}: prende Aura ou Equipamento seu em criatura sua (velocidade de feitiço)', () => {
  const e = cena({ campo: [[0, 'Codsworth, Handy Helper'], [0, 'Shadowspear'], [0, 'Grizzly Bears']] }); M.avancar(e);
  const ks = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Codsworth, Handy Helper'); ok(ks.length >= 1, 'oferecida');
  ativa(e, 'Codsworth, Handy Helper', ks.length - 1); resolveTudo(e, ou(alvoN(e, 'Shadowspear'), alvoN(e, 'Grizzly Bears')));
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]);
});
prova('Codsworth, Handy Helper', 'seus comandantes têm resguardo {2}', () => {
  const e = cena({ cmd: ['Sram, Senior Edificer'], campo: [[0, 'Codsworth, Handy Helper']] }); const i = e.por(0, 'Sram, Senior Edificer'); i.cmd = true;
  const b = e.por(0, 'Grizzly Bears'); ok(M.temKw(e, i, 'resguardo'), 'comandante com resguardo'); ok(!M.temKw(e, b, 'resguardo'), 'outra não');
});
prova('Kutzil, Malamet Exemplar', 'criatura sua com poder acima do base causa dano de combate ao jogador: compra 1', () => {
  const e = cena({ campo: [[0, 'Kutzil, Malamet Exemplar'], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }]] });
  const m0 = mao(e); ataca(e, ['Grizzly Bears']); igual(e.jogs[1].vida, 37); igual(mao(e) - m0, 1);
  const f = cena({ campo: [[0, 'Kutzil, Malamet Exemplar'], [0, 'Grizzly Bears']] }); const n0 = mao(f); ataca(f, ['Grizzly Bears']); igual(mao(f) - n0, 0, 'sem bônus não compra');
});
prova('Kutzil, Malamet Exemplar', 'oponentes não conjuram mágicas no seu turno', () => {
  const e = cena({ campo: [[0, 'Kutzil, Malamet Exemplar'], [1, 'Mountain'], [0, 'Grizzly Bears']], mao: [[1, 'Lightning Bolt']] });
  let ofereceu = false;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id]?.n === 'Lightning Bolt')) ofereceu = true; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  ok(!ofereceu, 'o Bolt do oponente não foi oferecido'); ok(naZona(e, 1, 'mao').includes('Lightning Bolt'), 'Bolt na mão');
});
prova('Lightning, Army of One', 'iniciativa, atropelar, vínculo; dano de combate ao jogador: até seu próximo turno o dano nele dobra', () => {
  const e = cena({ campo: [[0, 'Lightning, Army of One'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); const l = objN(e, 0, 'Lightning, Army of One');
  ok(M.temKw(e, l, 'primeiroAtaque') && M.temKw(e, l, 'atropelar') && M.temKw(e, l, 'vinculoVida'), 'kw');
  ataca(e, ['Lightning, Army of One']); igual([e.jogs[1].vida, e.jogs[0].vida], [37, 43]);
  conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(e.jogs[1].vida, 31, 'Bolt dobrado: 6');
});
prova('Professional Face-Breaker', 'ameaça; criaturas suas causam dano de combate a jogador: ficha de Tesouro', () => {
  const e = cena({ campo: [[0, 'Professional Face-Breaker'], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, 'Professional Face-Breaker'), 'ameaca'), 'ameaça');
  ataca(e, ['Grizzly Bears', 'Professional Face-Breaker']); igual(e.jogs[1].vida, 36); igual(fichas(e).filter((o: any) => o.n === 'Treasure').length, 1, 'um Tesouro só');
});
prova('Professional Face-Breaker', 'sacrifica Tesouro: exila o topo e pode jogá-lo neste turno', () => {
  const e = cena({ campo: [[0, 'Professional Face-Breaker'], [0, 'Grizzly Bears']] }); ataca(e, ['Grizzly Bears']);   // o Tesouro vem do dano de combate
  e.por(0, 'Forest', { zona: 'grimorio' });
  M.avancar(e); ativa(e, 'Professional Face-Breaker'); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => (o.o !== undefined || o.id !== undefined) && e.objs[o.o ?? o.id]?.n === 'Treasure'));
  ok(naZona(e, 0, 'exilio').includes('Forest'), 'Forest exilada'); ok(!noCampo(e, 0).includes('Treasure'), 'Tesouro sacrificado');
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Forest'); ok(noCampo(e, 0).includes('Forest'), 'jogou a Forest do exílio');
});
prova('Professor Hojo', '1ª habilidade ativada do turno mirando criatura sua custa {2} a menos; criatura sua vira alvo: compra 1', () => {
  const e = cena({ campo: [[0, 'Professor Hojo'], [0, 'Shadowspear'], [0, 'Grizzly Bears']] });
  const m0 = mao(e); equipa(e, 'Shadowspear', 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3], 'equipar {2} de graça'); igual(mao(e) - m0, 1, 'comprou 1');
});
prova('Sephiroth, Fallen Hero', 'ao atacar: marcador de célula em criatura alvo; suas criaturas modificadas têm P/R base 7/5', () => {
  const e = cena({ campo: [[0, 'Sephiroth, Fallen Hero'], [0, 'Grizzly Bears']] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Sephiroth, Fallen Hero')); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio(ou(sim, alvoN(e, 'Grizzly Bears', 0))));
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [7, 5], 'urso com célula: 7/5');
});
prova('Tifa, Martial Artist', 'criatura sua com poder 7+ causa dano de combate: desvira tudo e há um combate extra', () => {
  const e = cena({ campo: [[0, 'Tifa, Martial Artist'], [0, 'Colossus Hammer'], ...W(8), [0, 'Grizzly Bears']] }); equipa(e, 'Colossus Hammer', 'Grizzly Bears');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  for (let g = 0; e.perg && e.perg.tipo !== 'atacar' && g < 200; g++) { const p = e.perg; M.responder(e, p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); }
  igual(e.jogs[1].vida, 28, '1º combate: 12'); ok(e.perg && e.perg.tipo === 'atacar', 'pergunta de ataque do combate extra');
  igual(e.turno.combates, 2, 'combate extra'); ok(!objN(e, 0, 'Grizzly Bears').virada, 'desvirou');
});
prova('Tifa, Martial Artist', 'combate corpo a corpo: +1/+1 por oponente atacado', () => {
  const e = cena({ campo: [[0, 'Tifa, Martial Artist']] }); const t = objN(e, 0, 'Tifa, Martial Artist'); const [p0] = pt(e, t);
  ate(e, 'atacar'); atacaCom(e, t); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(e.jogs[1].vida, 40 - p0 - 1);
});
prova('Vincent, Vengeful Atoner', 'ameaça; criaturas suas causam dano de combate a jogador: +1/+1 no Vincent', () => {
  const e = cena({ campo: [[0, 'Vincent, Vengeful Atoner', { doente: true }], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, 'Vincent, Vengeful Atoner'), 'ameaca'), 'ameaça');
  ataca(e, ['Grizzly Bears']); igual(mais1(objN(e, 0, 'Vincent, Vengeful Atoner')), 1);
});
prova('Vincent, Vengeful Atoner', 'Caos: com poder 7+, o dano de combate num oponente vai a cada outro oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Vincent, Vengeful Atoner'], [0, 'Colossus Hammer'], ...W(8)] }); equipa(e, 'Colossus Hammer', 'Vincent, Vengeful Atoner');
  ataca(e, ['Vincent, Vengeful Atoner']); igual([e.jogs[1].vida, e.jogs[2].vida], [27, 27]);
});
prova('Yuffie, Materia Hunter', 'ao entrar: ganha o controle de artefato não criatura alvo e pode prender Equipamento nela', () => {
  const e = cena({ campo: [[0, 'Mountain'], ...W(2), [1, 'Shadowspear']], mao: [[0, 'Yuffie, Materia Hunter']] });
  joga(e, 'Yuffie, Materia Hunter', ou(alvoN(e, 'Shadowspear', 1), sim, alvoN(e, 'Shadowspear', 0)));
  igual(objN(e, 0, 'Shadowspear')?.n, 'Shadowspear', 'Shadowspear comigo'); ok(M.temKw(e, objN(e, 0, 'Yuffie, Materia Hunter'), 'atropelar'), 'presa na Yuffie');
});
prova('Zack Fair', 'entra com um marcador +1/+1', () => {
  const e = cena({ campo: [[0, 'Plains']], mao: [[0, 'Zack Fair']] }); joga(e, 'Zack Fair'); igual(mais1(objN(e, 0, 'Zack Fair')), 1);
});
prova('Zack Fair', '{1}, sacrifica: criatura alvo indestrutível, recebe os marcadores e o Equipamento dele', () => {
  const e = cena({ campo: [[0, 'Zack Fair', { obj: { marc: { '+1/+1': 1 } } }], [0, 'Shadowspear'], ...W(3), [0, 'Grizzly Bears']] }); equipa(e, 'Shadowspear', 'Zack Fair');
  M.avancar(e); ativa(e, 'Zack Fair'); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  ok(!noCampo(e, 0).includes('Zack Fair'), 'sacrificado'); const b = objN(e, 0, 'Grizzly Bears');
  ok(M.temKw(e, b, 'indestrutivel'), 'indestrutível'); igual(mais1(b), 1, 'marcador'); igual(pt(e, b), [4, 4], '2 + 1 + Shadowspear');
});
