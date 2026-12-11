// src/motor/testes/prova/banco30-fichas2.test.ts — T69 lote 13: banco de 30 por frequência (dobradores de ficha, Comida,
// coelhos, presente, convocar). O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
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
const nomes = (e: any) => fichas(e).map((o: any) => o.n).sort();
const goblins = (e: any) => fichas(e).filter((o: any) => M.temTipo(e, o, 'Creature')).length;
const fodder = (campo: any[], extra: any = {}) => { const e = cena({ campo: [...campo, ...terrenos(2, 0, 'Mountain')], mao: [[0, 'Dragon Fodder']], ...extra }); joga(e, 'Dragon Fodder'); return e; };
const turnoDele = (e: any) => { const dele = (x: any) => x.turno.ativo === 1 && x.turno.passo !== 'desvirar';
  for (let g = 0; !dele(e) && g < 100; g++) { M.avancar(e, dele); if (!dele(e) && e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), dele); } igual(e.turno.ativo, 1, 'turno do oponente'); };

// ---------- dobradores ----------
prova('Exalted Sunborn', 'voar, vínculo com a vida; fichas criadas para você: o dobro', () => {
  const e = fodder([[0, 'Exalted Sunborn']]); igual(goblins(e), 4, 'Dragon Fodder: 2 → 4');
  const s = objN(e, 0, 'Exalted Sunborn'); ok(M.temKw(e, s, 'voar') && M.temKw(e, s, 'vinculoVida'), 'voar e vínculo');
});
prova('Mondrak, Glory Dominus', 'fichas criadas para você: o dobro', () => { igual(goblins(fodder([[0, 'Mondrak, Glory Dominus']])), 4); });
prova('Parallel Lives', 'efeito que cria fichas para você cria o dobro', () => { igual(goblins(fodder([[0, 'Parallel Lives']])), 4); });
prova('Parallel Lives', 'não dobra as fichas do oponente', () => {
  const e = cena({ campo: [[1, 'Parallel Lives'], ...terrenos(2, 0, 'Mountain')], mao: [[0, 'Dragon Fodder']] }); joga(e, 'Dragon Fodder'); igual(goblins(e), 2);
});
prova('Ojer Taq, Deepest Foundation', 'vigilância; fichas de CRIATURA criadas para você: o triplo', () => {
  const e = fodder([[0, 'Ojer Taq, Deepest Foundation']]); igual(goblins(e), 6, '2 → 6'); ok(M.temKw(e, objN(e, 0, 'Ojer Taq, Deepest Foundation'), 'vigilancia'), 'vigilância');
  const f = cena({ campo: [[0, 'Ojer Taq, Deepest Foundation'], [0, 'Forest']], mao: [[0, 'Gilded Goose']] }); joga(f, 'Gilded Goose'); igual(nomes(f), ['Food'], 'Comida não é criatura: 1 só');
});
prova('Ojer Taq, Deepest Foundation', 'morre: volta virado e transformado (Temple of Civilization, terreno)', () => {
  const e = cena({ campo: [[0, 'Ojer Taq, Deepest Foundation'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder']] });
  joga(e, 'Murder', alvoN(e, 'Ojer Taq, Deepest Foundation')); const o: any = e.campo.map((id: number) => e.objs[id]).find((x: any) => x.n.startsWith('Ojer Taq'));
  ok(o, 'voltou ao campo'); ok(o.virada, 'virado'); ok(M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Creature'), 'terreno, não criatura');
});
prova('Peregrin Took', 'fichas criadas para você: mais uma Comida; sacrificar três Comidas: compra 1', () => {
  const e = fodder([[0, 'Peregrin Took']]); igual([goblins(e), nomes(e).filter((n: string) => n === 'Food').length], [2, 1], '2 Goblins + 1 Comida');
  const f = cena({ campo: [[0, 'Peregrin Took'], [0, 'Gilded Goose'], ...terrenos(3, 0, 'Forest')], mao: [[0, 'Gilded Goose']] });
  joga(f, 'Gilded Goose'); igual(nomes(f), ['Food', 'Food'], 'Goose: Comida + a extra');
  M.avancar(f); ativa(f, 'Gilded Goose', 0); resolveTudo(f); igual(nomes(f).length, 4, 'a Goose do campo: mais Comida + extra');
  const m0 = mao(f); M.avancar(f); ativa(f, 'Peregrin Took', 0); resolveTudo(f); igual(mao(f) - m0, 1, 'comprou'); igual(nomes(f).length, 1, 'três Comidas a menos');
});

// ---------- fichas ----------
prova('Farmer Cotton', 'ao entrar: X Halflings 1/1 brancos e X Comidas', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Farmer Cotton']] }); joga(e, 'Farmer Cotton', xMax);
  const h = fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Halfling')); igual(h.length, 2); igual(pt(e, h[0]), [1, 1]); igual(M.dadoDe(e, h[0]).cores, 'W');
  igual(fichas(e).filter((o: any) => o.n === 'Food').length, 2);
});
prova('Finneas, Ace Archer', 'alcance, vigilância; ataca: +1/+1 em cada outra criatura sua ficha ou Coelho; poder total 10+: compra', () => {
  const e = cena({ campo: [[0, 'Finneas, Ace Archer'], [0, 'Burrowguard Mentor'], [0, 'Hill Giant']] }); const t = ficha(e, 0);
  const f = objN(e, 0, 'Finneas, Ace Archer'); ok(M.temKw(e, f, 'alcance') && M.temKw(e, f, 'vigilancia'), 'alcance e vigilância');
  const m0 = mao(e); ataca(e, ['Finneas, Ace Archer']);
  igual([mais1(t), mais1(objN(e, 0, 'Burrowguard Mentor')), mais1(objN(e, 0, 'Hill Giant')), mais1(f)], [1, 1, 0, 0], 'ficha e Coelho sim; Hill Giant e o próprio não');
  igual(mao(e) - m0, 1, 'Finneas 2 + ficha 3 + Mentor 5 + Giant 3 = 13: compra');
});
prova('Gilded Goose', 'voar; ao entrar uma Comida; {1}{G},{T}: Comida; {T}, sacrificar Comida: mana de qualquer cor', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, 'Gilded Goose']] }); joga(e, 'Gilded Goose'); igual(nomes(e), ['Food']); ok(M.temKw(e, objN(e, 0, 'Gilded Goose'), 'voar'), 'voar');
  const f = cena({ campo: [[0, 'Gilded Goose'], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Llanowar Elves'], [0, 'Plains']] });   // Plains na mão: segura a principal (jogada) sem dar {G}
  M.avancar(f); ativa(f, 'Gilded Goose', 0); resolveTudo(f); igual(nomes(f), ['Food'], 'criou Comida');
  objN(f, 0, 'Gilded Goose').virada = false; igual(f.turno.passo, 'principal1');   // a pergunta aberta é de antes de desvirar: lista de novo
  // a habilidade vem como 'manaEsc' (antes) ou 'mana' com escolha de cor (conserto-lacunas-1 @ bfcbf542: entra no plano automático); gera a mana antes
  const ehGoose = (o: any) => (o.a === 'manaEsc' || o.a === 'mana') && f.objs[o.id]?.n === 'Gilded Goose';
  const ops = M.opcoesPrioridade(f, 0); const k = ops.findIndex((o: any) => ehGoose(o) && JSON.stringify(o).includes('"G"'));
  ok(ops.filter(ehGoose).length === 5, 'cinco cores');
  f.perg = { tipo: 'acao', j: 0, ops } as any; M.responder(f, k >= 0 ? k : ops.findIndex(ehGoose));
  igual(nomes(f), [], 'sacrificou a Comida'); ok(Object.entries(f.jogs[0].reserva).some(([c, v]) => c !== 'C' && v === 1), 'uma mana colorida');
  if (f.jogs[0].reserva.G === 1) ok(podeConjurar(f, 'Llanowar Elves'), 'com o {G} na reserva conjura o Elves');
  const h = cena({ campo: [[0, 'Gilded Goose']] }); ok(!pacotes(h, objN(h, 0, 'Gilded Goose')).length, 'sem Comida não dá mana');
});
prova('Jacked Rabbit', 'voraz: entra com X marcadores; ataca: Coelhos 1/1 = seu poder', () => {
  const e = cena({ campo: [[0, 'Plains'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Jacked Rabbit']] }); joga(e, 'Jacked Rabbit', xMax);
  const r = objN(e, 0, 'Jacked Rabbit'); igual(mais1(r), 2, 'X = 2');
  const f = cena({ campo: [[0, 'Jacked Rabbit', { obj: { marc: { '+1/+1': 2 } } }]] }); const rf = objN(f, 0, 'Jacked Rabbit'); const p = M.poder(f, rf);
  ataca(f, ['Jacked Rabbit']); const c = fichas(f); igual(c.length, p, 'tantos Coelhos quanto o poder (' + p + ')'); igual(pt(f, c[0]), [1, 1]);
});
prova('Jetmir, Nexus of Revels', '3+ criaturas: +1/+0 e vigilância; 6+: mais +1/+0 e atropelar', () => {
  const e = cena({ campo: [[0, 'Jetmir, Nexus of Revels'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']] }); const b = objN(e, 0, 'Grizzly Bears');
  igual(pt(e, b), [3, 2]); ok(M.temKw(e, b, 'vigilancia') && !M.temKw(e, b, 'atropelar'), 'vigilância só');
  for (let i = 0; i < 3; i++) e.por(0, 'Grizzly Bears'); igual(pt(e, b), [4, 2]); ok(M.temKw(e, b, 'atropelar'), 'atropelar com 6');
  const f = cena({ campo: [[0, 'Jetmir, Nexus of Revels'], [0, 'Grizzly Bears']] }); igual(pt(f, objN(f, 0, 'Grizzly Bears')), [2, 2], '2 criaturas: nada');
});
prova('Rosie Cotton of South Lane', 'ao entrar uma Comida; você cria ficha: +1/+1 em outra criatura sua alvo', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, 'Grizzly Bears']], mao: [[0, 'Rosie Cotton of South Lane']] });
  joga(e, 'Rosie Cotton of South Lane', alvoN(e, 'Grizzly Bears')); igual(nomes(e), ['Food']); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, 'o urso ganhou');
  igual(mais1(objN(e, 0, 'Rosie Cotton of South Lane')), 0, 'ela não');
});
prova('Scute Swarm', 'terreno seu entra: Inseto 1/1; com 6+ terrenos, uma cópia do Scute Swarm', () => {
  const e = cena({ campo: [[0, 'Scute Swarm']], mao: [[0, 'Forest']] }); jogaTerreno(e, 'Forest'); const i = fichas(e); igual(i.length, 1); igual(pt(e, i[0]), [1, 1]); ok((M.dadoDe(e, i[0]).sub || []).includes('Insect'), 'Inseto');
  const f = cena({ campo: [[0, 'Scute Swarm'], ...terrenos(5, 0, 'Forest')], mao: [[0, 'Forest']] }); jogaTerreno(f, 'Forest'); igual(nomes(f), ['Scute Swarm'], '6 terrenos: cópia');
});
prova('Seedborn Muse', 'desvira suas permanentes no passo de desvirar de cada outro jogador', () => {
  const e = cena({ campo: [[0, 'Seedborn Muse'], [0, 'Forest', { virada: true }], [0, 'Grizzly Bears', { virada: true }], [1, 'Hill Giant', { virada: true }]] });
  turnoDele(e); ok(!objN(e, 0, 'Forest').virada && !objN(e, 0, 'Grizzly Bears').virada, 'terreno e criatura desviraram');
});
prova('Tireless Provisioner', 'terreno seu entra: uma Comida ou um Tesouro', () => {
  const e = cena({ campo: [[0, 'Tireless Provisioner']], mao: [[0, 'Forest']] }); jogaTerreno(e, 'Forest'); igual(fichas(e).length, 1); ok(['Food', 'Treasure'].includes(fichas(e)[0].n), 'Comida ou Tesouro');
});
prova('Warren Warleader', 'você ataca, modo 1: Coelho 1/1 virado e atacando', () => {
  const e = cena({ campo: [[0, 'Warren Warleader'], [0, 'Grizzly Bears']] });
  ataca(e, ['Grizzly Bears'], (p: any) => p.tipo === 'modo' ? Math.max(0, p.ops.findIndex((o: any) => o.m === 0)) : -1);
  igual(fichas(e).length, 1, 'Coelho'); igual(e.jogs[1].vida, 37, 'urso 2 + Coelho 1');
});
prova('Warren Warleader', 'você ataca, modo 2: atacantes +1/+1', () => {
  const e = cena({ campo: [[0, 'Warren Warleader'], [0, 'Grizzly Bears']] });
  ataca(e, ['Grizzly Bears'], (p: any) => p.tipo === 'modo' ? Math.max(0, p.ops.findIndex((o: any) => o.m === 1)) : -1);
  igual(fichas(e).length, 0); igual(e.jogs[1].vida, 37, 'urso 3');
});
prova('Wildfire Awakener', 'ao entrar: X Elementais 1/1 vermelhos', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Wildfire Awakener']] }); joga(e, 'Wildfire Awakener', xMax);   // {X}{1}{R}{W} com 5: X = 2
  const f = fichas(e); igual(f.length, 2); igual(pt(e, f[0]), [1, 1]); igual(M.dadoDe(e, f[0]).cores, 'R');
});
prova("Caretaker's Talent", 'fichas suas entram: compra 1, uma vez por turno', () => {
  const e = cena({ campo: [[0, "Caretaker's Talent"], ...terrenos(4, 0, 'Mountain')], mao: [[0, 'Dragon Fodder'], [0, 'Dragon Fodder']] });
  const m0 = mao(e); joga(e, 'Dragon Fodder'); igual(mao(e) - m0, 0, '-1 Fodder +1 compra'); joga(e, 'Dragon Fodder'); igual(mao(e) - m0, -1, 'a 2ª vez no turno não compra');
});
prova("Warleader's Call", 'suas criaturas +1/+1; criatura sua entra: 1 de dano a cada oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, "Warleader's Call"], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); joga(e, 'Grizzly Bears');
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]); igual([e.jogs[1].vida, e.jogs[2].vida, e.jogs[0].vida], [39, 39, 40]);
});
const truce = (presente: boolean) => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), [0, 'Grizzly Bears']], mao: [[0, "Dawn's Truce"]] }); const m1 = e.jogs[1].zonas.mao.length;
  joga(e, "Dawn's Truce", (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!(o.v && o.v.presente) === presente) : -1); return { e, b: objN(e, 0, 'Grizzly Bears'), m1 };
};
prova("Dawn's Truce", 'você e suas permanentes ganham resguardo; com presente: oponente compra e indestrutível', () => {
  const { e, b, m1 } = truce(true); ok(M.temKw(e, b, 'antimagia'), 'antimagia'); ok(M.temKw(e, b, 'indestrutivel'), 'indestrutível (presente)'); igual(e.jogs[1].zonas.mao.length - m1, 1, 'oponente comprou');
  const s = truce(false); ok(M.temKw(s.e, s.b, 'antimagia') && !M.temKw(s.e, s.b, 'indestrutivel'), 'sem presente: só antimagia (hexproof)'); igual(s.e.jogs[1].zonas.mao.length - s.m1, 0);
});
prova('March of the Multitudes', 'convocar; X Soldados 1/1 brancos com vínculo com a vida', () => {
  const e = cena({ campo: [[0, 'Forest'], ...terrenos(2, 0, 'Plains'), [0, 'Wastes'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']], mao: [[0, 'March of the Multitudes']] });
  joga(e, 'March of the Multitudes', xMax); const f = fichas(e); igual(f.length, 2, '4 terrenos + 2 ursos convocados: X = 2'); ok(M.temKw(e, f[0], 'vinculoVida'), 'vínculo'); igual(pt(e, f[0]), [1, 1]);
});
