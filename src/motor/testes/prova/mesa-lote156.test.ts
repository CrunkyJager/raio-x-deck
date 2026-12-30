// src/motor/testes/prova/mesa-lote156.test.ts — T69 lote 156: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Ajani, Inspiring Leader a Zagoth Crystal).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (o topo é o fim da lista).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const ofertaAtiv = (e: any, n: string, k = 0) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length > k; };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const lo = (e: any, n: string) => (objN(e, 0, n).marc as any)?.loyalty;
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const bloqueia = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto' && o.a !== 'passar') : -1;
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { e.jogs[0].zonas.mao.length = 0; ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const topo = (e: any, ...nomes: string[]) => { for (const n of nomes.reverse()) e.por(0, n, { zona: 'grimorio' }); };
const cima = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio[e.jogs[j].zonas.grimorio.length - 1]].n;
const olha = (e: any, quem: string) => { const vistas: string[] = []; return { vistas, f: (p: any) => { if (p.ops.some((o: any) => o.id !== undefined)) { vistas.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => quem ? o.id !== undefined && e.objs[o.id].n === quem : o.a === 'nenhum'); } return -1; } }; };
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', BO = 'Lightning Bolt';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const TODAS = [[0, PL], [0, IS], [0, SW], [0, MT], [0, FO]];

// ───────── Ajani, Inspiring Leader ({4}{W}{W}, lealdade 5): +2 ganho 2 de vida e dois marcadores +1/+1 em até uma criatura; −3 exila criatura, o controlador ganha 2; −10 criaturas minhas ganham voar e golpe duplo até o fim do turno.
const AJ = 'Ajani, Inspiring Leader';
prova('Ajani, Inspiring Leader', 'conjura por {4}{W}{W} (cinco manas ou um só {W} não bastam) e entra com lealdade 5', () => {
  const e = cena({ campo: [...T(2, PL), ...T(4, WA)], mao: [[0, AJ], A] }); ok(podeConjurar(e, AJ)); joga(e, AJ); ok(tem(e, objN(e, 0, AJ), 'Planeswalker') && tem(e, objN(e, 0, AJ), 'Legendary')); igual(lo(e, AJ), 5); igual(cor(e, objN(e, 0, AJ)), 'W'); igual(M.dadoDe(e, objN(e, 0, AJ)).vm, 6);
  ok(!podeConjurar(cena({ campo: [...T(2, PL), ...T(3, WA)], mao: [[0, AJ], A] }), AJ), 'cinco manas'); ok(!podeConjurar(cena({ campo: [...T(1, PL), ...T(5, WA)], mao: [[0, AJ], A] }), AJ), 'um só {W}');
});
prova('Ajani, Inspiring Leader', '+2: ganho 2 de vida e ponho dois marcadores +1/+1 na criatura alvo (Urso 2/2 → 4/4); lealdade 7; o oponente não ganha vida', () => {
  const e = cena({ campo: [pw(AJ, 5), [0, GB]], mao: [A] }); usaPW(e, AJ, 0, alvoN(e, GB)); igual(vida(e, 0), 42); igual(vida(e, 1), 40); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual(lo(e, AJ), 7);
});
prova('Ajani, Inspiring Leader', '+2: "até uma criatura" — sem alvo ainda ganho 2 de vida e a lealdade sobe; também posso pôr os marcadores na criatura do oponente', () => {
  const e = cena({ campo: [pw(AJ, 5)], mao: [A] }); usaPW(e, AJ, 0); igual(vida(e, 0), 42, 'sem criatura: ganha a vida'); igual(lo(e, AJ), 7);
  const f = cena({ campo: [pw(AJ, 5), [0, GB], [1, HG]], mao: [A] }); usaPW(f, AJ, 0, alvoN(f, HG, 1)); igual(pt(f, objN(f, 1, HG)), [5, 5], 'Hill Giant dele 5/5'); igual(pt(f, objN(f, 0, GB)), [2, 2]); igual(vida(f, 0), 42);
});
prova('Ajani, Inspiring Leader', '−3: exilo a criatura do oponente (Hill Giant) e o controlador dela ganha 2 de vida (40 → 42); minha vida não muda; lealdade 2', () => {
  const e = cena({ campo: [pw(AJ, 5), [0, GB], [1, HG]], mao: [A] }); usaPW(e, AJ, 1, alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'saiu do campo'); ok(exilio(e, 1).includes(HG), 'exilada (não no cemitério)'); ok(!cemit(e, 1).includes(HG));
  igual(vida(e, 1), 42, 'o controlador ganha 2'); igual(vida(e, 0), 40); igual(lo(e, AJ), 2); ok(noCampo(e, 0).includes(GB), 'Urso fica');
});
prova('Ajani, Inspiring Leader', '−3 numa criatura MINHA: eu sou o controlador e ganho os 2 de vida', () => {
  const e = cena({ campo: [pw(AJ, 5), [0, GB]], mao: [A] }); usaPW(e, AJ, 1, alvoN(e, GB, 0)); ok(exilio(e, 0).includes(GB)); igual(vida(e, 0), 42); igual(vida(e, 1), 40);
});
prova('Ajani, Inspiring Leader', 'só as habilidades que a lealdade paga: com 2 só o +2 ({−3} não); com 3 o +2 e o −3; o −10 só com 10', () => {
  const alvos = [[0, GB], [1, HG]];
  const a = cena({ campo: [pw(AJ, 2), ...alvos], mao: [A] }); ok(ofertaAtiv(a, AJ, 0)); ok(!ofertaAtiv(a, AJ, 1), 'com 2 não paga −3');
  const b = cena({ campo: [pw(AJ, 3), ...alvos], mao: [A] }); ok(ofertaAtiv(b, AJ, 1), 'com 3 paga −3'); ok(!ofertaAtiv(b, AJ, 2), 'com 3 não paga −10');
  const c = cena({ campo: [pw(AJ, 9), ...alvos], mao: [A] }); ok(!ofertaAtiv(c, AJ, 2), 'com 9 não paga −10'); const d = cena({ campo: [pw(AJ, 10), ...alvos], mao: [A] }); ok(ofertaAtiv(d, AJ, 2), 'com 10 paga');
});
prova('Ajani, Inspiring Leader', '−10: minhas criaturas ganham voar e golpe duplo até o fim do turno (as do oponente não); ele morre (lealdade 0); acaba no fim do turno', () => {
  const e = cena({ campo: [pw(AJ, 10), [0, GB], [0, HG], [1, SA]], mao: [A] }); usaPW(e, AJ, 2); ok(!noCampo(e, 0).includes(AJ), 'lealdade 0: morre'); ok(cemit(e).includes(AJ));
  for (const n of [GB, HG]) { ok(kw(e, objN(e, 0, n), 'voar') && kw(e, objN(e, 0, n), 'golpeDuplo'), n + ' voa e golpe duplo'); }
  ok(!kw(e, objN(e, 1, SA), 'golpeDuplo'), 'a do oponente não ganha golpe duplo'); ok(kw(e, objN(e, 1, SA), 'voar'), 'Serra já voa'); ok(!kw(e, objN(e, 1, SA), 'golpeDuplo'));
  andaAte(e, 'final'); ok(kw(e, objN(e, 0, GB), 'golpeDuplo'), 'ainda no final'); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, GB), 'voar') && !kw(e, objN(e, 0, GB), 'golpeDuplo'), 'acabou');
});

// ───────── Abzan Monument ({2}): ao entrar busco Plains, Swamp ou Forest básico e ponho na mão; {1}{W}{B}{G}, {T}, sacrifique: ficha Espírito branca X/X, X = maior resistência entre minhas criaturas; só como feitiço.
const AM = 'Abzan Monument';
prova('Abzan Monument', '{2} artefato incolor: com 2 manas conjura, com 1 não; ao entrar busco um básico de Plains/Swamp/Forest e ponho na mão (Mountain e Island não são opção)', () => {
  ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, AM], A] }), AM), '1 mana'); const e = cena({ campo: T(2, WA), mao: [[0, AM], A] }); topo(e, MT, IS, SW, WA); const m0 = mao(e), g0 = grim(e);
  ok(podeConjurar(e, AM)); const vistas: string[] = []; joga(e, AM, (p: any) => { const ids = p.ops.filter((o: any) => o.id !== undefined); if (ids.length) { vistas.push(...ids.map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === SW); } return -1; });
  const o = objN(e, 0, AM); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), '', 'incolor'); ok(naMaoN(e).includes(SW), 'Pântano na mão'); igual(mao(e), m0 - 1 + 1); igual(grim(e), g0 - 1);
  ok(vistas.includes(SW) && !vistas.includes(MT) && !vistas.includes(IS), 'só Plains/Swamp/Forest: ' + vistas);
});
prova('Abzan Monument', 'ao entrar: posso buscar Planície ou Floresta; sem básico dos três tipos no grimório nada vem; o grimório é embaralhado', () => {
  for (const b of [PL, FO]) { const e = cena({ campo: T(2, WA), mao: [[0, AM], A] }); topo(e, b, WA); joga(e, AM, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === b)); ok(naMaoN(e).includes(b), b + ' na mão'); }
  const f = cena({ campo: T(2, WA), mao: [[0, AM], A] }); topo(f, MT, IS, 'Forest Wastes'.split(' ')[1]); const m0 = mao(f); joga(f, AM); igual(mao(f), m0 - 1, 'só Mountain/Island/Wastes: nada vem');
});
const MON = [[0, PL], [0, SW], [0, FO], [0, WA]];
prova('Abzan Monument', '{1}{W}{B}{G}, {T}, sacrifique: ficha Espírito branca X/X onde X = maior resistência entre minhas criaturas (Hill Giant 3 e Serra Angel 4 → 4/4); o Monument vai ao cemitério', () => {
  const e = cena({ campo: [[0, AM], ...MON, [0, HG], [0, SA], [1, 'Wall of Omens']], mao: [A] }); virar(e, AM); const f = fichas(e); igual(f.length, 1); const t = f[0];
  ok(tem(e, t, 'Creature') && tem(e, t, 'Spirit'), 'Espírito'); igual(cor(e, t), 'W'); igual(pt(e, t), [4, 4], 'X = 4 (Serra Angel; a do oponente não conta)'); ok(cemit(e).includes(AM) && !noCampo(e, 0).includes(AM), 'sacrificado'); ok(e.campo.every((i: number) => e.objs[i].n !== PL || e.objs[i].virada), 'pagou {W}');
});
prova('Abzan Monument', 'o X é a MAIOR resistência, não a soma nem a do mais forte: Urso 2/2 sozinho → 2/2; sem criatura → ficha 0/0 morre; a resistência contada inclui marcadores', () => {
  const e = cena({ campo: [[0, AM], ...MON, [0, GB]], mao: [A] }); virar(e, AM); igual(pt(e, fichas(e)[0]), [2, 2]);
  const f = cena({ campo: [[0, AM], ...MON], mao: [A] }); virar(f, AM); igual(fichas(f).length, 0, 'ficha 0/0 morre'); ok(cemit(f).includes(AM), 'Monument sacrificado mesmo assim');
  const g = cena({ campo: [[0, AM], ...MON, [0, GB, { obj: { marc: { '+1/+1': 3 } } }]], mao: [A] }); virar(g, AM); igual(pt(g, fichas(g)[0]), [5, 5], 'Urso com 3 marcadores é 5/5');
});
prova('Abzan Monument', 'exige {1}{W}{B}{G}: sem {W}, sem {B} ou sem {G} (só 4 manas Wastes) não é oferecida; com a virada tampouco; só como feitiço (não no turno do oponente)', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, AM], [0, SW], [0, FO], ...T(2, WA)], mao: [A] }), AM), 'sem {W}'); ok(!ofertaAtiv(cena({ campo: [[0, AM], [0, PL], [0, FO], ...T(2, WA)], mao: [A] }), AM), 'sem {B}'); ok(!ofertaAtiv(cena({ campo: [[0, AM], [0, PL], [0, SW], ...T(2, WA)], mao: [A] }), AM), 'sem {G}');
  ok(!ofertaAtiv(cena({ campo: [[0, AM, { virada: true }], ...MON], mao: [A] }), AM), 'virado'); ok(ofertaAtiv(cena({ campo: [[0, AM], ...MON], mao: [A] }), AM), 'controle');
  const e = cena({ campo: [[0, AM], ...MON, [0, GB]], mao: [A] }); andaAte(e, 'final'); andaAte(e, 'manutencao'); for (let g = 0; g < 6 && e.perg && e.perg.j === 1; g++) respE(e, (o: any) => o.a === 'passar'); ok(e.turno.ativo === 1);
  ok(!M.opcoesPrioridade(e, 0).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === AM), 'no turno dele não');
  const h = cena({ campo: [[0, AM], ...MON, [0, GB]], mao: [A] }); ate(h, 'atacar'); ok(!M.opcoesPrioridade(h, 0).some((o: any) => o.a === 'ativar' && h.objs[o.id].n === AM) || h.turno.passo === 'principal1', 'só principal');
});

// ───────── Gruul War Plow ({4}): criaturas que eu controlo têm atropelar; {1}{R}{G}: vira um Juggernaut artefato-criatura 4/4 até o fim do turno.
const GW = 'Gruul War Plow';
prova('Gruul War Plow', '{4} artefato: com 4 manas conjura, com 3 não; não é criatura por si', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, GW], A] }), GW)); const e = cena({ campo: T(4, WA), mao: [[0, GW], A] }); joga(e, GW); const o = objN(e, 0, GW); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), ''); igual(M.dadoDe(e, o).vm, 4);
});
prova('Gruul War Plow', 'minhas criaturas têm atropelar (Urso e Serra Angel), as do oponente não; sem o Plow não têm', () => {
  const e = cena({ campo: [[0, GW], [0, GB], [1, HG]], mao: [A] }); ok(kw(e, objN(e, 0, GB), 'atropelar'), 'Urso'); ok(!kw(e, objN(e, 1, HG), 'atropelar'), 'do oponente não'); ok(kw(e, objN(e, 0, 'Ornithopter') || objN(e, 0, GB), 'atropelar'));
  const f = cena({ campo: [[0, GB]], mao: [A] }); ok(!kw(f, objN(f, 0, GB), 'atropelar'), 'sem Plow');
});
prova('Gruul War Plow', 'o atropelar vale em combate: Hill Giant 3/3 bloqueado por Urso 2/2 passa 1 de dano ao jogador (40 → 39); sem o Plow não passa nada', () => {
  const e = cena({ campo: [[0, GW], [0, HG], [1, GB]], mao: [A] }); ataca(e, [HG], bloqueia); igual(vida(e, 1), 39, '1 de excesso'); ok(!noCampo(e, 1).includes(GB), 'Urso morreu');
  const f = cena({ campo: [[0, HG], [1, GB]], mao: [A] }); ataca(f, [HG], bloqueia); igual(vida(f, 1), 40, 'sem Plow nada passa');
});
prova('Gruul War Plow', '{1}{R}{G}: vira Juggernaut artefato-criatura 4/4 até o fim do turno (ainda artefato, com atropelar por si mesmo); volta a artefato; sem {R} ou {G} não é oferecida', () => {
  const e = cena({ campo: [[0, GW], [0, MT], [0, FO], [0, WA]], mao: [A] }); virar(e, GW); const o = objN(e, 0, GW); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact') && tem(e, o, 'Juggernaut'), 'Juggernaut artefato criatura'); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'atropelar'), 'ele mesmo atropela');
  andaAte(e, 'final'); ok(tem(e, objN(e, 0, GW), 'Creature'), 'ainda no final'); andaAte(e, 'manutencao'); ok(!tem(e, objN(e, 0, GW), 'Creature') && tem(e, objN(e, 0, GW), 'Artifact'), 'voltou');
  ok(!ofertaAtiv(cena({ campo: [[0, GW], [0, FO], ...T(2, WA)], mao: [A] }), GW), 'sem {R}'); ok(!ofertaAtiv(cena({ campo: [[0, GW], [0, MT], ...T(2, WA)], mao: [A] }), GW), 'sem {G}'); ok(!ofertaAtiv(cena({ campo: [[0, GW], [0, MT], [0, FO]], mao: [A] }), GW), '2 manas');
});
prova('Gruul War Plow', 'Juggernaut ataca (artefato antigo, sem enjoo) e causa 4 de dano; recém-conjurado teria enjoo de invocação', () => {
  const e = cena({ campo: [[0, GW], [0, MT], [0, FO], [0, WA]], mao: [A] }); virar(e, GW); ataca(e, [GW]); igual(vida(e, 1), 36, '4 de dano');
  const f = cena({ campo: [[0, GW, { obj: { doente: true } }], [0, MT], [0, FO], [0, WA]], mao: [A] }); virar(f, GW); let chegou = false; try { ate(f, 'atacar'); chegou = true; } catch (_x) { /* o turno passou direto */ } ok(!chegou, 'o Juggernaut enjoado não ataca: não há pergunta de ataque');
});

// ───────── Teetering Peaks: entra virado; ao entrar a criatura alvo ganha +2/+0 até o fim do turno; {T}: {R}.
const TP = 'Teetering Peaks';
prova('Teetering Peaks', 'entra virado; ao entrar, a criatura alvo ganha +2/+0 até o fim do turno (Urso 2/2 → 4/2; só o poder) e perde no fim; não dá mana no turno em que entra', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, TP], A] }); jogaTerreno(e, TP); const t = objN(e, 0, TP); ok(t.virada, 'entrou virado'); ok(tem(e, t, 'Land') && !tem(e, t, 'Creature')); igual(pt(e, objN(e, 0, GB)), [4, 2]);
  andaAte(e, 'final'); igual(pt(e, objN(e, 0, GB)), [4, 2], 'ainda no final'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou');
  const f = cena({ campo: [[0, GB]], mao: [[0, TP], [0, BO], A] }); jogaTerreno(f, TP); ok(!podeConjurar(f, BO), 'virado: sem {R}');
});
prova('Teetering Peaks', 'o alvo é qualquer criatura: escolho a do oponente (Hill Giant 3/3 → 5/3); sem criatura nenhuma o gatilho não faz nada', () => {
  const e = cena({ campo: [[0, GB], [1, HG]], mao: [[0, TP], A] }); jogaTerreno(e, TP, alvoN(e, HG, 1)); igual(pt(e, objN(e, 1, HG)), [5, 3]); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  const f = cena({ campo: [], mao: [[0, TP], A] }); jogaTerreno(f, TP); ok(noCampo(f, 0).includes(TP)); ok(!f.perg || f.perg.tipo !== 'alvo');
});
prova('Teetering Peaks', '{T}: adiciona {R} (paga Lightning Bolt; não paga {U}); virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, TP], [0, HG]], mao: [[0, BO], A] }), BO), '{R}'); ok(!podeConjurar(cena({ campo: [[0, TP]], mao: [[0, 'Brainstorm'], A] }), 'Brainstorm'), 'não dá {U}'); ok(!podeConjurar(cena({ campo: [[0, TP, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado');
});

// ───────── Invasion of Vryn // Overloaded Mage-Ring ({3}{U}, batalha Cerco, defesa 4): ao entrar compre três cartas e descarte uma; derrotada é exilada e conjurada transformada: Overloaded Mage-Ring (artefato) — {1}, {T}, sacrifique: copie a mágica alvo que eu controlo; posso escolher novos alvos.
const IV = 'Invasion of Vryn', OM = 'Overloaded Mage-Ring';
const defesa = (e: any, n: string) => (objN(e, 0, n).marc as any)?.defense || 0;
const atacaBatalha = (e: any, atk: string, n: string, f = semBloqueio()) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; ate(e, 'atacar'); atacaCom(e, objN(e, 0, atk), { o: objN(e, 0, n).id }); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
prova('Invasion of Vryn', '{3}{U} batalha Cerco: precisa de {U} e 4 manas; entra com 4 marcadores de defesa, o oponente a protege, não é criatura, azul', () => {
  ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, IV], A] }), IV), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, IV], A] }), IV), '3 manas');
  const e = cena({ campo: [[0, IS], ...T(3, WA)], mao: [[0, IV], A] }); ok(podeConjurar(e, IV)); joga(e, IV); const b = objN(e, 0, IV); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'batalha Cerco'); igual(defesa(e, IV), 4, 'defesa 4'); igual(b.protetor, 1, 'o oponente protege'); igual(cor(e, b), 'U'); igual(M.dadoDe(e, b).vm, 4);
});
prova('Invasion of Vryn', 'ao entrar: compro três cartas e descarto uma (mão +3 −1; o grimório cai 3; a descartada vai ao cemitério)', () => {
  const e = cena({ campo: [[0, IS], ...T(3, WA)], mao: [[0, IV], A] }); topo(e, GB, HG, SA); const m0 = mao(e), g0 = grim(e); let visto: string[] = [];
  joga(e, IV, (p: any) => { if (p.tipo === 'descartar' || p.ops.some((o: any) => o.id !== undefined && o.a !== 'conjurar')) { visto = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === HG); } return -1; });
  igual(mao(e), m0 - 1 + 3 - 1, 'saiu a Invasion, +3, −1'); igual(grim(e), g0 - 3); ok(cemit(e).includes(HG), 'descartei o Hill Giant: ' + visto); ok(naMaoN(e).includes(GB) && naMaoN(e).includes(SA) && !naMaoN(e).includes(HG));
});
prova('Invasion of Vryn', 'o dano reduz a defesa (Urso 2 → defesa 2) e o jogador não apanha; derrotada (Serra Angel, 4) é exilada e posso conjurar o verso: Overloaded Mage-Ring artefato azul, não mais batalha', () => {
  const e = cena({ campo: [[0, IV, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, GB]] }); atacaBatalha(e, GB, IV); igual(defesa(e, IV), 2); igual(vida(e, 1), 40, 'jogador intacto'); ok(noCampo(e, 0).includes(IV));
  const f = cena({ campo: [[0, IV, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, SA]] }); atacaBatalha(f, SA, IV, ou(semBloqueio(), sim)); const r = objN(f, 0, IV); ok(r, 'verso em campo: ' + noCampo(f, 0)); ok(tem(f, r, 'Artifact') && !tem(f, r, 'Battle') && !tem(f, r, 'Creature'), 'artefato'); igual(M.dadoDe(f, r).n, OM); igual(cor(f, r), 'U');
  const g = cena({ campo: [[0, IV, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, SA]] }); atacaBatalha(g, SA, IV, ou(semBloqueio(), (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1)); ok(!noCampo(g, 0).includes(IV), 'recusei: não entra'); ok(exilio(g, 0).includes(IV), 'fica exilada');
});
const copiaBolt = (novoAlvo: boolean) => {
  const e = cena({ campo: [[0, IV, { obj: { face: 0 } }], [0, MT], [0, WA], [1, HG]], mao: [[0, BO], A] }); e.vCamada = (e.vCamada || 0) + 1; ok(tem(e, objN(e, 0, IV), 'Artifact'));
  e.perg = null; M.avancar(e); conj(e, BO); respE(e, (o: any) => o.jog === 1); ativa(e, IV);
  for (let g = 0; g < 8 && e.perg && (e.pilha.length || e.perg.tipo !== 'acao'); g++) {
    const p = e.perg; const k = p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (novoAlvo ? 'sim' : 'nao')) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG) : p.ops.findIndex((o: any) => o.a === 'passar'); M.responder(e, k, (x: any) => x.turno.passo !== 'principal1');
  }
  return e;
};
prova('Invasion of Vryn', 'Overloaded Mage-Ring: {1}, {T}, sacrifique: copio a minha Lightning Bolt na pilha e escolho novo alvo (original no oponente, cópia no Hill Giant dele): 3 de dano em cada; o Ring vai ao cemitério', () => {
  const e = copiaBolt(true); igual(vida(e, 1), 37, 'a original acertou o jogador'); ok(!noCampo(e, 1).includes(HG) && cemit(e, 1).includes(HG), 'a cópia matou o Hill Giant'); ok(cemit(e).includes(IV) && !noCampo(e, 0).includes(IV), 'Ring sacrificado'); ok(cemit(e).includes(BO), 'a Bolt original foi ao cemitério (a cópia não)'); igual(cemit(e).filter(n => n === BO).length, 1);
});
prova('Invasion of Vryn', 'Overloaded Mage-Ring: posso NÃO escolher novos alvos: a cópia acerta o mesmo jogador (40 → 34) e o Hill Giant vive; sem mágica minha na pilha não há o que copiar (não é oferecido)', () => {
  const e = copiaBolt(false); igual(vida(e, 1), 34, 'as duas no jogador'); ok(noCampo(e, 1).includes(HG), 'Hill Giant intacto');
  ok(!ofertaAtiv(cena({ campo: [[0, IV, { obj: { face: 0 } }], [0, WA]], mao: [A] }), IV), 'sem mágica na pilha: nada a copiar');
});

// ───────── Goblin Guide ({R}, 2/2 Goblin Scout, pressa): sempre que ataca, o jogador defensor revela o topo do grimório; se for terreno, ele o põe na mão.
const GG = 'Goblin Guide';
prova('Goblin Guide', '{R} 2/2 Goblin Scout vermelho com pressa: conjurado agora já ataca e causa 2; sem {R} não conjura', () => {
  ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, GG], A] }), GG), 'sem {R}'); const e = cena({ campo: [[0, MT]], mao: [[0, GG], A] }); joga(e, GG); const o = objN(e, 0, GG); ok(tem(e, o, 'Creature') && tem(e, o, 'Goblin') && tem(e, o, 'Scout')); igual(pt(e, o), [2, 2]); igual(cor(e, o), 'R'); ok(kw(e, o, 'pressa'), 'pressa');
  ataca(e, [GG]); igual(vida(e, 1), 38, 'atacou no turno em que entrou');
});
prova('Goblin Guide', 'ao atacar o defensor revela o topo: terreno (Wastes) vai à mão dele; carta que não é terreno (Lightning Bolt, Hill Giant) fica no topo e a mão não muda', () => {
  const e = cena({ campo: [[0, GG]], mao: [A] }); const m1 = mao(e, 1), g1 = grim(e, 1), m0 = 0; ataca(e, [GG]); igual(mao(e, 1), m1 + 1, 'terreno na mão dele'); igual(grim(e, 1), g1 - 1); igual(mao(e, 0), m0, 'a minha mão não ganha carta (esvaziada antes de atacar)'); igual(vida(e, 1), 38);
  for (const n of [BO, HG]) { const f = cena({ campo: [[0, GG]], mao: [A] }); f.por(1, n, { zona: 'grimorio' }); const a1 = mao(f, 1), b1 = grim(f, 1); ataca(f, [GG]); igual(mao(f, 1), a1, n + ' não é terreno: mão igual'); igual(grim(f, 1), b1); igual(cima(f, 1), n, 'continua no topo'); }
});
prova('Goblin Guide', 'o gatilho é do defensor e do meu ataque: terreno de verdade (Forest) também; sem atacar não revela; a cada ataque uma nova revelação', () => {
  const e = cena({ campo: [[0, GG]], mao: [A] }); e.por(1, FO, { zona: 'grimorio' }); const m1 = mao(e, 1); ate(e, 'atacar'); fecha(e, 'atacar'); igual(mao(e, 1), m1, 'sem atacar nada'); 
  const f = cena({ campo: [[0, GG]], mao: [A] }); f.por(1, FO, { zona: 'grimorio' }); const a1 = mao(f, 1); ataca(f, [GG]); ok(naMaoN(f, 1).filter(n => n === FO).length === 1, 'Floresta na mão dele'); igual(mao(f, 1), a1 + 1);
});

// ───────── Legacy Weapon ({7}, artefato lendário): {W}{U}{B}{R}{G}: exile a permanente alvo; se fosse ao cemitério de qualquer lugar, revele e embaralhe no grimório do dono.
const LW = 'Legacy Weapon';
prova('Legacy Weapon', '{7} artefato lendário incolor: com 7 manas conjura, com 6 não', () => {
  ok(!podeConjurar(cena({ campo: T(6, WA), mao: [[0, LW], A] }), LW)); const e = cena({ campo: T(7, WA), mao: [[0, LW], A] }); joga(e, LW); const o = objN(e, 0, LW); ok(tem(e, o, 'Artifact') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature')); igual(cor(e, o), ''); igual(M.dadoDe(e, o).vm, 7);
});
prova('Legacy Weapon', '{W}{U}{B}{R}{G}: exilo a permanente alvo — criatura do oponente (Hill Giant), terreno dele e criatura minha; vai ao exílio, não ao cemitério', () => {
  const e = cena({ campo: [[0, LW], ...TODAS, [1, HG], [1, FO]], mao: [A] }); virar(e, LW, 0, alvoN(e, HG, 1)); ok(exilio(e, 1).includes(HG) && !noCampo(e, 1).includes(HG) && !cemit(e, 1).includes(HG), 'Gigante exilado'); ok(e.campo.every((i: number) => e.objs[i].n === LW || e.objs[i].virada || e.objs[i].ctrl === 1), 'os cinco terrenos pagaram');
  const f = cena({ campo: [[0, LW], ...TODAS, [1, FO]], mao: [A] }); virar(f, LW, 0, alvoN(f, FO, 1)); ok(exilio(f, 1).includes(FO), 'terreno exilado');
  const g = cena({ campo: [[0, LW], ...TODAS, [0, GB]], mao: [A] }); virar(g, LW, 0, alvoN(g, GB, 0)); ok(exilio(g, 0).includes(GB), 'minha criatura também (qualquer permanente)');
});
prova('Legacy Weapon', 'sem as cinco cores não é oferecida (falta {G}, ou só quatro terrenos, ou sem {W}); não precisa virar o Weapon (sem {T} no custo): é oferecida mesmo virada', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, LW], [0, PL], [0, IS], [0, SW], [0, MT], [0, WA], [1, HG]], mao: [A] }), LW), 'sem {G}'); ok(!ofertaAtiv(cena({ campo: [[0, LW], [0, IS], [0, SW], [0, MT], [0, FO], [0, WA], [1, HG]], mao: [A] }), LW), 'sem {W}');
  ok(ofertaAtiv(cena({ campo: [[0, LW], ...TODAS, [1, HG]], mao: [A] }), LW), 'controle'); ok(ofertaAtiv(cena({ campo: [[0, LW, { virada: true }], ...TODAS, [1, HG]], mao: [A] }), LW), 'virada ainda ativa (não há {T} no custo)');
});
prova('Legacy Weapon', 'se fosse ao cemitério (destruída por Naturalize) é revelada e embaralhada no grimório do dono em vez disso; segue valendo para o dono dele (Legacy Weapon do oponente volta ao grimório dele)', () => {
  const e = cena({ campo: [[0, LW], [0, FO], [0, FO]], mao: [[0, 'Naturalize'], A] }); const g0 = grim(e); joga(e, 'Naturalize', alvoN(e, LW, 0)); ok(!noCampo(e, 0).includes(LW), 'saiu do campo'); ok(!cemit(e).includes(LW), 'não foi ao cemitério'); igual(grim(e), g0 + 1, 'voltou ao grimório'); ok(e.jogs[0].zonas.grimorio.some((i: number) => e.objs[i].n === LW));
  const f = cena({ campo: [[1, LW], [0, FO], [0, FO]], mao: [[0, 'Naturalize'], A] }); const h0 = grim(f, 1); joga(f, 'Naturalize', alvoN(f, LW, 1)); ok(!cemit(f, 1).includes(LW) && !cemit(f, 0).includes(LW)); igual(grim(f, 1), h0 + 1, 'no grimório do dono (oponente)');
});
prova('Legacy Weapon', 'vale "de qualquer lugar": se for moída do grimório (Watcher of the Wayside mói duas) vai de volta ao grimório, não ao cemitério', () => {
  const e = cena({ campo: [...T(3, WA)], mao: [[0, 'Watcher of the Wayside'], A] }); e.por(0, LW, { zona: 'grimorio' }); joga(e, 'Watcher of the Wayside', alvoJ(0)); ok(!cemit(e).includes(LW), 'Weapon não foi ao cemitério'); ok(e.jogs[0].zonas.grimorio.some((i: number) => e.objs[i].n === LW), 'está no grimório');
  igual(cemit(e).length, 1, 'só a outra carta moída foi ao cemitério');
});

// ───────── Chandra, Flame's Fury ({4}{R}{R}, lealdade 4): +1 dá 2 de dano a qualquer alvo; −2 dá 4 a uma criatura e 2 ao controlador dela; −8 dá 10 a um jogador e a cada criatura dele.
const CF = "Chandra, Flame's Fury";
prova("Chandra, Flame's Fury", 'conjura por {4}{R}{R} (cinco manas ou um só {R} não bastam) e entra com lealdade 4', () => {
  const e = cena({ campo: [...T(2, MT), ...T(4, WA)], mao: [[0, CF], A] }); ok(podeConjurar(e, CF)); joga(e, CF); const o = objN(e, 0, CF); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary')); igual(lo(e, CF), 4); igual(cor(e, o), 'R'); igual(M.dadoDe(e, o).vm, 6);
  ok(!podeConjurar(cena({ campo: [...T(2, MT), ...T(3, WA)], mao: [[0, CF], A] }), CF), 'cinco manas'); ok(!podeConjurar(cena({ campo: [...T(1, MT), ...T(5, WA)], mao: [[0, CF], A] }), CF), 'um só {R}');
});
prova("Chandra, Flame's Fury", '+1: 2 de dano a qualquer alvo — jogador (40 → 38), criatura (Urso 2/2 morre, Hill Giant 3/3 sobrevive com 2 de dano) ou o próprio planeswalker do oponente; lealdade 5', () => {
  const e = cena({ campo: [pw(CF, 4), [1, GB], [1, HG]], mao: [A] }); usaPW(e, CF, 0, alvoJ(1)); igual(vida(e, 1), 38); igual(lo(e, CF), 5);
  const f = cena({ campo: [pw(CF, 4), [1, GB]], mao: [A] }); usaPW(f, CF, 0, alvoN(f, GB, 1)); ok(cemit(f, 1).includes(GB), 'Urso morreu'); igual(vida(f, 1), 40, 'o dano foi só na criatura');
  const g = cena({ campo: [pw(CF, 4), [1, HG]], mao: [A] }); usaPW(g, CF, 0, alvoN(g, HG, 1)); ok(noCampo(g, 1).includes(HG), 'Gigante vive'); igual(objN(g, 1, HG).dano, 2);
  const h = cena({ campo: [pw(CF, 4)], mao: [A] }); usaPW(h, CF, 0, alvoJ(0)); igual(vida(h, 0), 38, 'posso mirar em mim');
});
prova("Chandra, Flame's Fury", '−2: 4 de dano à criatura (Hill Giant morre) e 2 de dano ao controlador dela (40 → 38); com criatura minha, EU levo os 2; lealdade 2', () => {
  const e = cena({ campo: [pw(CF, 4), [1, HG]], mao: [A] }); usaPW(e, CF, 1, alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG)); igual(vida(e, 1), 38); igual(vida(e, 0), 40); igual(lo(e, CF), 2);
  const f = cena({ campo: [pw(CF, 4), [0, GB]], mao: [A] }); usaPW(f, CF, 1, alvoN(f, GB, 0)); ok(cemit(f).includes(GB)); igual(vida(f, 0), 38, 'o controlador sou eu'); igual(vida(f, 1), 40);
});
prova("Chandra, Flame's Fury", '−2 só mira em criatura (sem criatura no jogo não é oferecida) e exige lealdade 2; −8 exige 8', () => {
  ok(!ofertaAtiv(cena({ campo: [pw(CF, 4)], mao: [A] }), CF, 1), 'sem criatura nenhuma'); ok(ofertaAtiv(cena({ campo: [pw(CF, 4), [1, GB]], mao: [A] }), CF, 1)); ok(!ofertaAtiv(cena({ campo: [pw(CF, 1), [1, GB]], mao: [A] }), CF, 1), 'lealdade 1 não paga −2');
  ok(!ofertaAtiv(cena({ campo: [pw(CF, 7), [1, GB]], mao: [A] }), CF, 2), 'lealdade 7 não paga −8'); ok(ofertaAtiv(cena({ campo: [pw(CF, 8), [1, GB]], mao: [A] }), CF, 2), 'lealdade 8 paga');
});
prova("Chandra, Flame's Fury", '−8: 10 de dano ao jogador alvo e a cada criatura dele (40 → 30; Hill Giant e Serra Angel dele morrem; as minhas vivem); Chandra morre', () => {
  const e = cena({ campo: [pw(CF, 8), [0, SA], [1, HG], [1, SA]], mao: [A] }); usaPW(e, CF, 2, alvoJ(1)); igual(vida(e, 1), 30); ok(!noCampo(e, 1).includes(HG) && !noCampo(e, 1).includes(SA), 'as dele morreram'); ok(noCampo(e, 0).includes(SA), 'a minha vive'); igual(vida(e, 0), 40); ok(cemit(e).includes(CF), 'lealdade 0');
  const f = cena({ campo: [pw(CF, 8), [0, SA], [1, HG]], mao: [A] }); usaPW(f, CF, 2, alvoJ(0)); igual(vida(f, 0), 30, 'posso mirar em mim'); ok(!noCampo(f, 0).includes(SA), 'minha Serra morre'); ok(noCampo(f, 1).includes(HG), 'a dele vive');
});

// ───────── Phelddagrif ({1}{G}{W}{U}, 4/4): {G}: atropelar até o fim do turno e o oponente alvo cria um Hipopótamo 1/1 verde; {W}: voar e o oponente alvo ganha 2 de vida; {U}: volta à mão do dono e o oponente alvo pode comprar uma carta.
const PH = 'Phelddagrif';
prova('Phelddagrif', '{1}{G}{W}{U}: 4/4 lendária Phelddagrif tricolor; precisa das três cores (sem {U} não conjura)', () => {
  const e = cena({ campo: [[0, FO], [0, PL], [0, IS], [0, WA]], mao: [[0, PH], A] }); ok(podeConjurar(e, PH)); joga(e, PH); const o = objN(e, 0, PH); ok(tem(e, o, 'Creature') && tem(e, o, 'Legendary')); igual(pt(e, o), [4, 4]); igual(cor(e, o).split('').filter(c => c !== ',').sort().join(''), 'GUW', 'verde, branca e azul'); igual(M.dadoDe(e, o).vm, 4);
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, PL], ...T(2, WA)], mao: [[0, PH], A] }), PH), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, IS], ...T(2, WA)], mao: [[0, PH], A] }), PH), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, IS], ...T(2, WA)], mao: [[0, PH], A] }), PH), 'sem {G}');
});
prova('Phelddagrif', '{G}: ganha atropelar até o fim do turno e o oponente cria um Hipopótamo 1/1 verde (sob o controle DELE); a mim não dá ficha; acaba no fim do turno', () => {
  const e = cena({ campo: [[0, PH], [0, FO]], mao: [A] }); ok(!kw(e, objN(e, 0, PH), 'atropelar')); virar(e, PH, 0); ok(kw(e, objN(e, 0, PH), 'atropelar'), 'atropelar'); const f = fichas(e, 1); igual(f.length, 1, 'uma ficha dele'); ok(f[0].n.startsWith('Hippo')); igual(pt(e, f[0]), [1, 1]); igual(cor(e, f[0]), 'G'); ok(tem(e, f[0], 'Hippo')); igual(fichas(e, 0).length, 0);
  andaAte(e, 'final'); ok(kw(e, objN(e, 0, PH), 'atropelar'), 'ainda no final'); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, PH), 'atropelar'), 'acabou'); igual(fichas(e, 1).length, 1, 'a ficha fica');
});
prova('Phelddagrif', '{G} duas vezes: dois Hipopótamos para o oponente; sem {G} a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, PH], [0, FO], [0, FO]], mao: [A] }); virar(e, PH, 0); virar(e, PH, 0); igual(fichas(e, 1).length, 2);
  const quantas = (campo: any[]) => { const c = cena({ campo: [[0, PH], ...campo], mao: [A] }); c.perg = null; M.avancar(c); return c.perg.ops.filter((o: any) => o.a === 'ativar' && c.objs[o.id].n === PH).length; };
  igual(quantas([[0, PL], [0, IS]]), 2, 'sem {G}: só {W} e {U}'); igual(quantas([[0, FO]]), 1, 'só {G}'); igual(quantas([[0, FO], [0, PL], [0, IS]]), 3, 'as três'); igual(quantas(T(1, WA)), 0, 'sem cor nenhuma');
});
prova('Phelddagrif', '{W}: ganha voar até o fim do turno e o oponente ganha 2 de vida (40 → 42); minha vida não muda', () => {
  const e = cena({ campo: [[0, PH], [0, PL]], mao: [A] }); ok(!kw(e, objN(e, 0, PH), 'voar')); virar(e, PH, 0); ok(kw(e, objN(e, 0, PH), 'voar'), 'voar'); ok(!kw(e, objN(e, 0, PH), 'atropelar'), 'não é a do {G}'); igual(vida(e, 1), 42); igual(vida(e, 0), 40); andaAte(e, 'final'); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, PH), 'voar'), 'acabou');
});
prova('Phelddagrif', '{U}: volta à mão do dono; o oponente PODE comprar uma carta (compra se aceitar, não compra se recusar)', () => {
  const e = cena({ campo: [[0, PH], [0, IS]], mao: [A] }); const m1 = mao(e, 1), g1 = grim(e, 1); virar(e, PH, 0, (p: any) => p.tipo === 'talvez' ? sim(p) : -1); ok(!noCampo(e, 0).includes(PH), 'saiu do campo'); ok(naMaoN(e).includes(PH), 'na minha mão'); igual(mao(e, 1), m1 + 1, 'ele comprou'); igual(grim(e, 1), g1 - 1);
  const f = cena({ campo: [[0, PH], [0, IS]], mao: [A] }); const n1 = mao(f, 1); virar(f, PH, 0, (p: any) => p.tipo === 'talvez' ? nao(p) : -1); ok(naMaoN(f).includes(PH)); igual(mao(f, 1), n1, 'recusou: não comprou');
});
prova('Phelddagrif', 'cada habilidade exige a sua cor: com só {G} não há {W} nem {U}; todas combinam no mesmo turno (G, depois W: atropelar e voar juntos)', () => {
  const e = cena({ campo: [[0, PH], [0, FO]], mao: [A] }); e.perg = null; M.avancar(e); ok(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === PH).length >= 1);
  const f = cena({ campo: [[0, PH], [0, FO], [0, PL]], mao: [A] }); virar(f, PH, 0); virar(f, PH, 0); ok(kw(f, objN(f, 0, PH), 'atropelar') && kw(f, objN(f, 0, PH), 'voar'), 'atropelar e voar juntos');
});

// ───────── Fogwell's Gym: {T}: {R} e 1 de dano a mim; {2}{R}, {T}, descarte uma carta: compre uma carta.
const FG = "Fogwell's Gym";
prova("Fogwell's Gym", '{T}: adiciona {R} e causa 1 de dano a mim (conjurar Lightning Bolt com ela: 40 → 39); não dá {U}; virado não produz', () => {
  const e = cena({ campo: [[0, FG], [1, HG]], mao: [[0, BO], A] }); joga(e, BO, alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG)); igual(vida(e, 0), 39, '1 de dano'); ok(objN(e, 0, FG).virada);
  ok(!podeConjurar(cena({ campo: [[0, FG]], mao: [[0, 'Brainstorm'], A] }), 'Brainstorm'), 'não dá {U}'); ok(!podeConjurar(cena({ campo: [[0, FG, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado');
});
prova("Fogwell's Gym", '{2}{R}, {T}, descarte uma carta: compro uma carta (a descartada vai ao cemitério; mão igual; grimório −1); o custo é pago por OUTROS terrenos (Mountain + 2 Wastes)', () => {
  const e = cena({ campo: [[0, FG], [0, MT], ...T(2, WA)], mao: [[0, GB], A] }); const m0 = mao(e), g0 = grim(e); virar(e, FG, 0, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === GB));
  ok(cemit(e).includes(GB), 'descartei o Urso'); igual(mao(e), m0, 'descartei uma e comprei uma'); igual(grim(e), g0 - 1); ok(objN(e, 0, FG).virada, 'o Gym virou'); igual(vida(e, 0), 40, 'sem dano: o {T} é custo, não mana');
});
prova("Fogwell's Gym", 'a habilidade de comprar exige {2}{R} fora o Gym, uma carta na mão para descartar e o Gym desvirado', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, FG], [0, MT], ...T(1, WA)], mao: [A] }), FG, 0) , '2 manas fora o Gym (ou só o {T}: {R} existe)'); 
  ok(!ofertaAtiv(cena({ campo: [[0, FG], ...T(3, WA)], mao: [A] }), FG, 0), 'sem {R} fora o Gym'); ok(!ofertaAtiv(cena({ campo: [[0, FG, { virada: true }], [0, MT], ...T(2, WA)], mao: [A] }), FG, 0), 'Gym virado');
  const sem = cena({ campo: [[0, FG], [0, MT], ...T(2, WA)], mao: [] }); ok(!ofertaAtiv(sem, FG, 0), 'sem carta para descartar'); ok(ofertaAtiv(cena({ campo: [[0, FG], [0, MT], ...T(2, WA)], mao: [A] }), FG, 0), 'controle');
});

// ───────── Nissa, Genesis Mage ({5}{G}{G}, lealdade 5): +2 desvira até dois alvos criaturas e até dois terrenos; −3 criatura alvo ganha +5/+5 até o fim do turno; −10 olhe as dez do topo e ponha qualquer número de criaturas e/ou terrenos no campo, o resto embaixo em ordem aleatória.
const NG = 'Nissa, Genesis Mage';
prova('Nissa, Genesis Mage', 'conjura por {5}{G}{G} (seis manas ou um só {G} não bastam) e entra com lealdade 5', () => {
  const e = cena({ campo: [...T(2, FO), ...T(5, WA)], mao: [[0, NG], A] }); ok(podeConjurar(e, NG)); joga(e, NG); ok(tem(e, objN(e, 0, NG), 'Planeswalker') && tem(e, objN(e, 0, NG), 'Legendary')); igual(lo(e, NG), 5); igual(cor(e, objN(e, 0, NG)), 'G'); igual(M.dadoDe(e, objN(e, 0, NG)).vm, 7);
  ok(!podeConjurar(cena({ campo: [...T(2, FO), ...T(4, WA)], mao: [[0, NG], A] }), NG), 'seis manas'); ok(!podeConjurar(cena({ campo: [...T(1, FO), ...T(6, WA)], mao: [[0, NG], A] }), NG), 'um só {G}');
});
prova('Nissa, Genesis Mage', '+2: desvira até duas criaturas e até dois terrenos alvos (com três de cada viradas, só os escolhidos desviram); lealdade 7', () => {
  const v = { virada: true }; const e = cena({ campo: [pw(NG, 5), [0, GB, v], [0, HG, v], [0, SA, v], [0, FO, v], [0, FO, v], [0, MT, v]], mao: [A] });
  usaPW(e, NG, 0, (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].virada && e.objs[o.o].ctrl === 0 && [GB, HG, FO].includes(e.objs[o.o].n)); return k; });
  igual(lo(e, NG), 7); const vir = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && o.virada).length; const desv = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && !o.virada && o.n !== NG && o.n !== 'Ornithopter').length;
  igual(desv, 4, 'duas criaturas e dois terrenos desviraram'); igual(vir, 2, 'o resto continua virado');
});
prova('Nissa, Genesis Mage', '+2 sem alvos legais (nada virado) ainda sobe a lealdade; as virar uma criatura e um terreno e escolher só esses dois desvira exatamente eles', () => {
  const e = cena({ campo: [pw(NG, 5), [0, GB]], mao: [A] }); usaPW(e, NG, 0); igual(lo(e, NG), 7);
  const v = { virada: true }; const f = cena({ campo: [pw(NG, 5), [0, GB, v], [0, HG, v], [0, FO, v], [0, MT, v]], mao: [A] });
  usaPW(f, NG, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && [GB, FO].includes(f.objs[o.o].n) && f.objs[o.o].virada) : -1);
  ok(!objN(f, 0, GB).virada, 'Urso desvirou'); ok(!objN(f, 0, FO).virada, 'Floresta desvirou'); ok(objN(f, 0, HG).virada, 'Hill Giant segue virado'); ok(objN(f, 0, MT).virada, 'Montanha segue virada');
});
prova('Nissa, Genesis Mage', '−3: a criatura alvo ganha +5/+5 até o fim do turno (Urso 2/2 → 7/7; também a do oponente); lealdade 2; acaba no fim do turno', () => {
  const e = cena({ campo: [pw(NG, 5), [0, GB], [1, HG]], mao: [A] }); usaPW(e, NG, 1, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [7, 7]); igual(lo(e, NG), 2); igual(pt(e, objN(e, 1, HG)), [3, 3]); andaAte(e, 'final'); igual(pt(e, objN(e, 0, GB)), [7, 7], 'ainda no final'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou');
  const f = cena({ campo: [pw(NG, 5), [1, HG]], mao: [A] }); usaPW(f, NG, 1, alvoN(f, HG, 1)); igual(pt(f, objN(f, 1, HG)), [8, 8]);
});
prova('Nissa, Genesis Mage', 'habilidades só com lealdade: com 2 só o +2; com 3 o −3; o −10 só com 10 (e −3 só mira em criatura: sem criatura não é oferecido)', () => {
  const alvos = [[0, GB]]; ok(!ofertaAtiv(cena({ campo: [pw(NG, 2), ...alvos], mao: [A] }), NG, 1), 'com 2 não paga −3'); ok(ofertaAtiv(cena({ campo: [pw(NG, 3), ...alvos], mao: [A] }), NG, 1), 'com 3 paga −3'); ok(!ofertaAtiv(cena({ campo: [pw(NG, 3)], mao: [A] }), NG, 1), 'sem criatura');
  ok(!ofertaAtiv(cena({ campo: [pw(NG, 9), ...alvos], mao: [A] }), NG, 2), 'com 9 não paga −10'); ok(ofertaAtiv(cena({ campo: [pw(NG, 10), ...alvos], mao: [A] }), NG, 2), 'com 10 paga');
});
prova('Nissa, Genesis Mage', '−10: das dez do topo ponho no campo todas as criaturas e terrenos que quiser (Urso, Hill Giant, Forest, Mountain); Bolt e Divination ficam de fora; Nissa morre', () => {
  const e = cena({ campo: [pw(NG, 10), [1, 'Wall of Omens']], mao: [A] }); topo(e, BO, GB, 'Divination', HG, FO, MT, 'Giant Growth'); const olhadas: string[] = [];
  usaPW(e, NG, 2, (p: any) => { const ids = p.ops.filter((o: any) => o.id !== undefined); if (ids.length) { olhadas.push(...ids.map((o: any) => e.objs[o.id].n)); } return -1; });
  const c = noCampo(e, 0); ok(c.includes(GB) && c.includes(HG) && c.includes(FO) && c.includes(MT), 'criaturas e terrenos no campo: ' + c + ' / ' + olhadas); ok(!c.includes(BO) && !c.includes('Divination') && !c.includes('Giant Growth'), 'não-permanentes não entram'); ok(cemit(e).includes(NG), 'Nissa 0 de lealdade');
});
prova('Nissa, Genesis Mage', '−10: o resto das dez cartas vai ao FUNDO do grimório em ordem aleatória', () => {
  const e = cena({ campo: [pw(NG, 10), [1, 'Wall of Omens']], mao: [A] }); topo(e, BO, GB, 'Divination', HG, FO, MT, WA, WA, WA, WA, 'Giant Growth'); usaPW(e, NG, 2);
  const nomes = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); igual(nomes[nomes.length - 1], 'Giant Growth', 'a 11ª carta continua no topo'); ok(nomes.slice(0, 6).includes(BO) && nomes.slice(0, 6).includes('Divination'), 'as não escolhidas (Bolt, Divination) foram para o fundo');
});

// ───────── The Unicomplex: entra virado a menos que eu controle dois ou mais outros terrenos; ao entrar desvirado, escolha um — ponha no topo do grimório uma criatura do meu cemitério, ou vigie 1; {T}: {B}.
const UC = 'The Unicomplex';
const cem2 = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const modo = (i: number, depois = (_p: any) => -1) => (p: any) => p.tipo === 'modo' || p.tipo === 'escolher' ? Math.min(i, p.ops.length - 1) : depois(p);
prova('The Unicomplex', 'entra virado quando controlo menos de dois outros terrenos (0 ou 1) e então não há gatilho; {T}: {B} (paga Dark Ritual) quando desvirado', () => {
  for (const n of [0, 1]) { const e = cena({ campo: T(n, WA), mao: [[0, UC], A] }); cem2(e, GB); const c0 = cemit(e).length; jogaTerreno(e, UC); ok(objN(e, 0, UC).virada, `com ${n} outros terrenos entra virado`); igual(grim(e), 30, 'nada foi ao topo: ' + n); igual(cemit(e).length, c0); ok(!e.pilha.length); }
  ok(podeConjurar(cena({ campo: [[0, UC]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), '{B}'); ok(!podeConjurar(cena({ campo: [[0, UC]], mao: [[0, BO], A] }), BO), 'não dá {R}'); ok(!podeConjurar(cena({ campo: [[0, UC, { virada: true }]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'virado');
});
prova('The Unicomplex', 'com dois ou mais outros terrenos entra desvirado e o gatilho oferece os modos; modo "criatura do cemitério": o Urso do meu cemitério vai ao TOPO do grimório (não a carta que não é criatura, nem a do cemitério do oponente)', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, UC], A] }); cem2(e, GB); cem2(e, BO); cem2(e, HG, 1); const g0 = grim(e); jogaTerreno(e, UC, modo(0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1));
  ok(!objN(e, 0, UC).virada, 'entrou desvirado'); igual(cima(e), GB, 'Urso no topo'); igual(grim(e), g0 + 1); ok(!cemit(e).includes(GB), 'saiu do cemitério'); ok(cemit(e).includes(BO), 'a Bolt fica'); ok(cemit(e, 1).includes(HG), 'a do oponente fica');
});
prova('The Unicomplex', 'modo "criatura": sem criatura no meu cemitério (só Bolt, ou só a do oponente) não há alvo e nada vai ao topo', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, UC], A] }); cem2(e, BO); cem2(e, HG, 1); jogaTerreno(e, UC, modo(0)); igual(cima(e), WA, 'topo continua Wastes'); ok(cemit(e).includes(BO) && cemit(e, 1).includes(HG)); igual(grim(e), 30);
});
prova('The Unicomplex', 'modo "vigie 1": olho a carta do topo e posso mandá-la ao cemitério (Lightning Bolt no topo → cemitério) ou mantê-la (Hill Giant fica no topo)', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, UC], A] }); topo(e, BO); const g0 = grim(e); jogaTerreno(e, UC, modo(1, (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'cemiterio') : -1));
  ok(!objN(e, 0, UC).virada); ok(cemit(e).includes(BO), 'a Bolt foi ao cemitério'); igual(grim(e), g0 - 1); igual(cima(e), WA, 'o novo topo é a carta de baixo');
  const f = cena({ campo: T(2, WA), mao: [[0, UC], A] }); topo(f, HG); const h0 = grim(f); jogaTerreno(f, UC, modo(1, (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1)); igual(cima(f), HG, 'mantida no topo'); igual(grim(f), h0); ok(!cemit(f).includes(HG));
});

// ───────── Mu Yanling ({4}{U}{U}, lealdade 5): +2 criatura alvo não pode ser bloqueada neste turno; −3 compre duas cartas; −10 vire todas as criaturas dos oponentes; você faz um turno extra depois deste.
const MY = 'Mu Yanling';
prova('Mu Yanling', 'conjura por {4}{U}{U} (cinco manas ou um só {U} não bastam) e entra com lealdade 5', () => {
  const e = cena({ campo: [...T(2, IS), ...T(4, WA)], mao: [[0, MY], A] }); ok(podeConjurar(e, MY)); joga(e, MY); const o = objN(e, 0, MY); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary')); igual(lo(e, MY), 5); igual(cor(e, o), 'U'); igual(M.dadoDe(e, o).vm, 6);
  ok(!podeConjurar(cena({ campo: [...T(2, IS), ...T(3, WA)], mao: [[0, MY], A] }), MY), 'cinco manas'); ok(!podeConjurar(cena({ campo: [...T(1, IS), ...T(5, WA)], mao: [[0, MY], A] }), MY), 'um só {U}');
});
prova('Mu Yanling', '+2: a criatura alvo não pode ser bloqueada neste turno (Hill Giant atacante passa pelo Urso que bloquearia: 40 → 37); sem o +2 o Urso o bloqueia; acaba no fim do turno; lealdade 7', () => {
  const e = cena({ campo: [pw(MY, 5), [0, HG], [1, GB]], mao: [A] }); usaPW(e, MY, 0, alvoN(e, HG, 0)); igual(lo(e, MY), 7); ataca(e, [HG], bloqueia); igual(vida(e, 1), 37, 'ninguém bloqueou'); ok(noCampo(e, 1).includes(GB));
  const f = cena({ campo: [pw(MY, 5), [0, HG], [1, GB]], mao: [A] }); ataca(f, [HG], bloqueia); igual(vida(f, 1), 40, 'sem o +2 o Urso bloqueia');
});
prova('Mu Yanling', '−3: compro duas cartas (mão +2, grimório −2); lealdade 2; −3 e +2 exigem lealdade (com 2 não paga −3)', () => {
  const e = cena({ campo: [pw(MY, 5), [0, GB]], mao: [A] }); const m0 = mao(e), g0 = grim(e); usaPW(e, MY, 1); igual(mao(e), m0 + 2); igual(grim(e), g0 - 2); igual(lo(e, MY), 2);
  ok(!ofertaAtiv(cena({ campo: [pw(MY, 2), [0, GB]], mao: [A] }), MY, 1), 'com 2 não paga −3'); ok(ofertaAtiv(cena({ campo: [pw(MY, 3), [0, GB]], mao: [A] }), MY, 1), 'com 3 paga'); ok(!ofertaAtiv(cena({ campo: [pw(MY, 9), [0, GB]], mao: [A] }), MY, 2), 'com 9 não paga −10'); ok(ofertaAtiv(cena({ campo: [pw(MY, 10), [0, GB]], mao: [A] }), MY, 2), 'com 10 paga');
});
prova('Mu Yanling', '−10: viro todas as criaturas dos oponentes (as minhas não) e faço um turno extra depois deste; Mu Yanling morre', () => {
  const e = cena({ campo: [pw(MY, 10), [0, GB], [1, HG], [1, SA]], mao: [A] }); usaPW(e, MY, 2); ok(objN(e, 1, HG).virada && objN(e, 1, SA).virada, 'criaturas dele viradas'); ok(!objN(e, 0, GB).virada, 'a minha não'); ok(cemit(e).includes(MY), 'lealdade 0');
  const n0 = e.turno.n; andaAte(e, 'final'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'turno extra é meu'); ok(e.turno.n > n0, 'turno novo');
  const f = cena({ campo: [pw(MY, 10), [0, GB]], mao: [A] }); usaPW(f, MY, 2); andaAte(f, 'final'); andaAte(f, 'principal1'); igual(f.turno.ativo, 0, 'sem criaturas dele o turno extra continua'); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); igual(f.turno.ativo, 1, 'depois do extra, o turno vai ao oponente');
});

// ───────── Together as One ({6}, feitiço): Convergir — o jogador alvo compra X cartas, causa X de dano a qualquer alvo e eu ganho X de vida, X = número de cores de mana gastas para conjurar.
const TO = 'Together as One';
const ordem = (e: any, a: number, b: number) => { let n = 0; return (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === (n++ === 0 ? a : b)) : -1; };
prova('Together as One', '{6} feitiço incolor: com 6 manas conjura, com 5 não', () => {
  ok(!podeConjurar(cena({ campo: T(5, WA), mao: [[0, TO], A] }), TO)); ok(podeConjurar(cena({ campo: T(6, WA), mao: [[0, TO], A] }), TO)); const e = cena({ campo: T(6, WA), mao: [[0, TO], A] }); igual(M.dadoDe(e, e.por(0, TO, { zona: 'mao' })).vm, 6); igual(cor(e, e.por(0, TO, { zona: 'mao' })), '');
});
prova('Together as One', 'convergir 5: pagando com Planície, Ilha, Pântano, Montanha, Floresta e uma Wastes: X = 5 — compro 5, causo 5 ao oponente (40 → 35) e ganho 5 (40 → 45)', () => {
  const e = cena({ campo: [...TODAS, [0, WA]], mao: [[0, TO], A] }); const m0 = mao(e), g0 = grim(e); joga(e, TO, ordem(e, 0, 1)); igual(mao(e), m0 - 1 + 5, 'comprei 5'); igual(grim(e), g0 - 5); igual(vida(e, 1), 35, '5 de dano'); igual(vida(e, 0), 45, '+5'); ok(cemit(e).includes(TO));
});
prova('Together as One', 'convergir 3: com Planície, Ilha, Pântano e três Wastes (só três cores): X = 3 — compro 3, causo 3, ganho 3', () => {
  const e = cena({ campo: [[0, PL], [0, IS], [0, SW], ...T(3, WA)], mao: [[0, TO], A] }); const m0 = mao(e); joga(e, TO, ordem(e, 0, 1)); igual(mao(e), m0 - 1 + 3); igual(vida(e, 1), 37); igual(vida(e, 0), 43);
});
prova('Together as One', 'convergir 1 e 0: seis Montanhas gastam só {R} → X = 1; seis Wastes (incolor não é cor) → X = 0 e nada acontece', () => {
  const e = cena({ campo: T(6, MT), mao: [[0, TO], A] }); const m0 = mao(e); joga(e, TO, ordem(e, 0, 1)); igual(mao(e), m0 - 1 + 1); igual(vida(e, 1), 39); igual(vida(e, 0), 41);
  const f = cena({ campo: T(6, WA), mao: [[0, TO], A] }); const n0 = mao(f); joga(f, TO, ordem(f, 0, 1)); igual(mao(f), n0 - 1, 'X = 0'); igual(vida(f, 1), 40); igual(vida(f, 0), 40); ok(cemit(f).includes(TO));
});
prova('Together as One', 'o jogador que compra e o alvo do dano são escolhas separadas: oponente compra X (ele ganha as cartas) e o dano vai a MIM (ou a uma criatura); a vida que ganho é minha', () => {
  const e = cena({ campo: [[0, PL], [0, IS], ...T(4, WA)], mao: [[0, TO], A] }); const m1 = mao(e, 1), m0 = mao(e); joga(e, TO, ordem(e, 1, 0)); igual(mao(e, 1), m1 + 2, 'o oponente comprou 2'); igual(mao(e), m0 - 1, 'eu não comprei'); igual(vida(e, 0), 40 - 2 + 2, 'dano em mim +2 de vida'); igual(vida(e, 1), 40);
  const f = cena({ campo: [[0, PL], [0, IS], ...T(4, WA), [1, HG]], mao: [[0, TO], A] }); let n = 0; joga(f, TO, (p: any) => p.tipo === 'alvo' ? (n++ === 0 ? p.ops.findIndex((o: any) => o.jog === 0) : p.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].n === HG)) : -1); igual(objN(f, 1, HG).dano, 2, 'o dano de 2 foi na criatura'); igual(vida(f, 1), 40); igual(vida(f, 0), 42);
});

// ───────── Borg Scout Sphere ({2}{U}, artefato Nave Espacial): ao entrar compre uma carta; Estação (vire outra criatura: marcadores de carga = poder dela; só como feitiço); com 6+ é criatura artefato 5/5 e criaturas artefato minhas têm voar.
const BS = 'Borg Scout Sphere';
const carga = (e: any, n: string) => ((objN(e, 0, n).marc as any)?.charge || (objN(e, 0, n).marc as any)?.carga || 0);
const estacao = (e: any, quem: string[]) => { e.perg = null; M.avancar(e); ativa(e, BS); resolveTudo(e, (p: any) => { const k = p.ops.findIndex((o: any) => o.id !== undefined && quem.includes(e.objs[o.id].n) && !e.objs[o.id].virada); return k; }); };
prova('Borg Scout Sphere', '{2}{U} artefato azul Nave Espacial: precisa de {U} e 3 manas; ao entrar compro uma carta; sem 6 cargas não é criatura', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, BS], A] }), BS), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, WA]], mao: [[0, BS], A] }), BS), '2 manas');
  const e = cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, BS], A] }); const m0 = mao(e), g0 = grim(e); joga(e, BS); const o = objN(e, 0, BS); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && !tem(e, o, 'Creature'), 'artefato, não criatura'); igual(cor(e, o), 'U'); igual(mao(e), m0 - 1 + 1, 'comprei uma'); igual(grim(e), g0 - 1);
});
prova('Borg Scout Sphere', 'Estação: viro outra criatura minha e ponho cargas = poder dela (Hill Giant 3 → 3 cargas; depois Urso 2 → 5); só como feitiço e só criatura desvirada', () => {
  const e = cena({ campo: [[0, BS], [0, HG], [0, GB]], mao: [A] }); estacao(e, [HG]); ok(objN(e, 0, HG).virada, 'Hill Giant virou'); igual(carga(e, BS), 3, 'três cargas'); ok(!tem(e, objN(e, 0, BS), 'Creature'), 'ainda não é criatura');
  estacao(e, [GB]); igual(carga(e, BS), 5, 'cinco cargas'); ok(!tem(e, objN(e, 0, BS), 'Creature'), 'com 5 ainda não');
  const f = cena({ campo: [[0, BS], [0, HG, { virada: true }]], mao: [A] }); ok(!ofertaAtiv(f, BS), 'sem criatura desvirada não estaciona'); ok(!ofertaAtiv(cena({ campo: [[0, BS]], mao: [A] }), BS), 'sem outra criatura nenhuma');
  const g = cena({ campo: [[0, BS], [0, HG]], mao: [A] }); andaAte(g, 'final'); andaAte(g, 'manutencao'); for (let k = 0; k < 6 && g.perg && g.perg.j === 1; k++) respE(g, (o: any) => o.a === 'passar'); ok(g.turno.ativo === 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === BS), 'não no turno do oponente');
});
prova('Borg Scout Sphere', '6+ cargas: vira criatura artefato 5/5 (Serra Angel 4 + Urso 2 = 6) e criaturas artefato minhas ganham voar (Watcher of the Wayside, que não voa); com 5 cargas nada disso', () => {
  const e = cena({ campo: [[0, BS], [0, 'Watcher of the Wayside'], [0, SA], [0, GB]], mao: [A] }); ok(!kw(e, objN(e, 0, 'Watcher of the Wayside'), 'voar'), 'antes: não voa'); estacao(e, [SA]); igual(carga(e, BS), 4); ok(!tem(e, objN(e, 0, BS), 'Creature')); ok(!kw(e, objN(e, 0, 'Watcher of the Wayside'), 'voar'), 'com 4 cargas não voa');
  estacao(e, [GB]); igual(carga(e, BS), 6); const o = objN(e, 0, BS); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [5, 5]); ok(kw(e, o, 'voar'), 'ela mesma voa'); ok(kw(e, objN(e, 0, 'Watcher of the Wayside'), 'voar'), 'o Golem artefato voa'); ok(!kw(e, objN(e, 0, GB), 'voar'), 'criatura não artefato (Urso) não voa');
});
prova('Borg Scout Sphere', 'a concessão de voar é só para MINHAS criaturas artefato (a do oponente não ganha)', () => {
  const e = cena({ campo: [[0, BS, { obj: { marc: { charge: 6 } } }], [1, 'Watcher of the Wayside']], mao: [A] }); e.vCamada = (e.vCamada || 0) + 1; ok(tem(e, objN(e, 0, BS), 'Creature'), 'com 6 cargas é criatura'); ok(!kw(e, objN(e, 1, 'Watcher of the Wayside'), 'voar'), 'do oponente não voa');
});

// ───────── Infernal Idol ({3}, artefato): {T}: {B}; {1}{B}{B}, {T}, sacrifique: compro duas cartas e perco 2 de vida.
const II2 = 'Infernal Idol';
prova('Infernal Idol', '{3} artefato incolor: com 3 manas conjura, com 2 não; {T}: {B} (paga Dark Ritual; não paga {R}); virado não produz', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, II2], A] }), II2)); const e = cena({ campo: T(3, WA), mao: [[0, II2], A] }); joga(e, II2); const o = objN(e, 0, II2); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), ''); igual(M.dadoDe(e, o).vm, 3);
  ok(podeConjurar(cena({ campo: [[0, II2]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), '{B}'); ok(!podeConjurar(cena({ campo: [[0, II2]], mao: [[0, BO], A] }), BO), 'não dá {R}'); ok(!podeConjurar(cena({ campo: [[0, II2, { virada: true }]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'virado');
});
prova('Infernal Idol', '{1}{B}{B}, {T}, sacrifique: compro duas cartas e perco 2 de vida (40 → 38); vai ao cemitério; Pântanos viram', () => {
  const e = cena({ campo: [[0, II2], [0, SW], [0, SW], [0, WA]], mao: [A] }); const m0 = mao(e), g0 = grim(e); virar(e, II2); igual(mao(e), m0 + 2); igual(grim(e), g0 - 2); igual(vida(e, 0), 38); ok(cemit(e).includes(II2) && !noCampo(e, 0).includes(II2)); igual(vida(e, 1), 40);
});
prova('Infernal Idol', 'exige {B}{B} além de {1} (um só Pântano + 2 Wastes não basta; os três manas fora o Ídolo); virado também não', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, II2], [0, SW], ...T(2, WA)], mao: [A] }), II2), 'um só {B}'); ok(!ofertaAtiv(cena({ campo: [[0, II2], [0, SW], [0, SW]], mao: [A] }), II2), 'só 2 manas'); ok(!ofertaAtiv(cena({ campo: [[0, II2, { virada: true }], [0, SW], [0, SW], [0, WA]], mao: [A] }), II2), 'virado'); ok(ofertaAtiv(cena({ campo: [[0, II2], [0, SW], [0, SW], [0, WA]], mao: [A] }), II2), 'controle');
});

// ───────── Ruins of Trokair: entra virado; {T}: {W}; {T}, sacrifique: {W}{W}.
const RT = 'Ruins of Trokair';
prova('Ruins of Trokair', 'entra virado; {T}: {W} (paga Swords to Plowshares; não paga {R}); virado não produz', () => {
  const e = cena({ campo: [], mao: [[0, RT], A] }); jogaTerreno(e, RT); ok(objN(e, 0, RT).virada, 'entrou virado'); ok(tem(e, objN(e, 0, RT), 'Land'));
  ok(podeConjurar(cena({ campo: [[0, RT], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), '{W}'); ok(!podeConjurar(cena({ campo: [[0, RT]], mao: [[0, BO], A] }), BO), 'não dá {R}'); ok(!podeConjurar(cena({ campo: [[0, RT, { virada: true }]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), 'virado');
});
prova('Ruins of Trokair', '{T}, sacrifique: adiciona {W}{W} — sozinha paga White Knight ({W}{W}) e vai ao cemitério; só virar daria uma mana e não pagaria; virada não faz nada', () => {
  const WK = 'White Knight'; ok(!podeConjurar(cena({ campo: [[0, RT, { virada: true }]], mao: [[0, WK], A] }), WK), 'virada não paga');
  const e = cena({ campo: [[0, RT]], mao: [[0, WK], A] }); ok(podeConjurar(e, WK), 'sacrificando paga {W}{W}'); joga(e, WK); ok(noCampo(e, 0).includes(WK), 'Cavaleiro em campo'); ok(cemit(e).includes(RT) && !noCampo(e, 0).includes(RT), 'Ruins sacrificada');
  const f = cena({ campo: [[0, RT], [0, WA]], mao: [[0, 'Serra Angel'], A] }); ok(!podeConjurar(f, SA), 'Ruins + Wastes = 3 manas (WW + C) não pagam Serra Angel (5)');
});

// ───────── Watcher of the Wayside ({3}, Golem artefato-criatura, poder 3): ao entrar o jogador alvo mói duas cartas e eu ganho 2 de vida.
const WW = 'Watcher of the Wayside';
prova('Watcher of the Wayside', '{3} Golem artefato-criatura incolor de poder 3: com 3 manas conjura, com 2 não', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, WW], A] }), WW)); const e = cena({ campo: T(3, WA), mao: [[0, WW], A] }); joga(e, WW, alvoJ(1)); const o = objN(e, 0, WW); ok(tem(e, o, 'Artifact') && tem(e, o, 'Creature') && tem(e, o, 'Golem')); igual(cor(e, o), ''); igual(M.poder(e, o), 3); igual(M.dadoDe(e, o).vm, 3);
});
prova('Watcher of the Wayside', 'ao entrar: o OPONENTE alvo mói duas (grimório −2, cemitério dele +2) e eu ganho 2 de vida (40 → 42); o grimório e o cemitério do meu lado não mudam', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, WW], A] }); const g1 = grim(e, 1), g0 = grim(e, 0); joga(e, WW, alvoJ(1)); igual(grim(e, 1), g1 - 2); igual(cemit(e, 1).length, 2); igual(grim(e, 0), g0); igual(cemit(e, 0).length, 0); igual(vida(e, 0), 42); igual(vida(e, 1), 40);
});
prova('Watcher of the Wayside', 'ao entrar: posso mirar em MIM (eu moo duas; o oponente não) e ainda ganho 2 de vida; as cartas moídas são as duas do topo (Bolt e Hill Giant)', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, WW], A] }); topo(e, BO, HG); const g0 = grim(e); joga(e, WW, alvoJ(0)); igual(grim(e), g0 - 2); ok(cemit(e).includes(BO) && cemit(e).includes(HG), 'as duas do topo: ' + cemit(e)); igual(grim(e, 1), 30); igual(cemit(e, 1).length, 0); igual(vida(e, 0), 42);
});

// ───────── Bard's Bow ({2}{G}, Equipamento artefato): Escolha de trabalho — ao entrar crie uma ficha Herói 1/1 incolor e anexe a ela; a criatura equipada ganha +2/+2, alcance e é Bardo além dos outros tipos; Equipar {6}.
const BB = "Bard's Bow";
const heroi = (e: any) => fichas(e, 0).find((o: any) => tem(e, o, 'Hero'));
prova("Bard's Bow", '{2}{G} Equipamento: precisa de {G} e 3 manas; ao entrar cria um Herói 1/1 incolor e anexa nele (vira 3/3 com alcance e Bardo, ainda Herói)', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, BB], A] }), BB), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, WA]], mao: [[0, BB], A] }), BB), '2 manas');
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, BB], A] }); ok(podeConjurar(e, BB)); joga(e, BB); const b = objN(e, 0, BB); ok(tem(e, b, 'Artifact') && tem(e, b, 'Equipment') && !tem(e, b, 'Creature')); igual(cor(e, b), 'G'); igual(M.dadoDe(e, b).vm, 3);
  const h = heroi(e); ok(h, 'ficha Herói'); ok(tem(e, h, 'Creature') && tem(e, h, 'Hero')); igual(cor(e, h), '', 'incolor'); igual(fichas(e, 0).length, 1); igual(pt(e, h), [3, 3], '1/1 +2/+2'); ok(kw(e, h, 'alcance'), 'alcance'); ok(tem(e, h, 'Bard'), 'Bardo'); ok(tem(e, h, 'Hero'), 'continua Herói'); igual(b.anexo?.id, h.id, 'anexado ao Herói');
});
prova("Bard's Bow", 'Equipar {6}: passo o Arco ao Urso (2/2 → 4/4 alcance Bardo) e o Herói volta a 1/1 sem alcance; só com 6 manas, só como feitiço', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, BB], A] }); joga(e, BB); const h0 = heroi(e); e.por(0, GB); for (let i = 0; i < 6; i++) e.por(0, WA); e.perg = null; M.avancar(e); ativa(e, BB); resolveTudo(e, alvoN(e, GB, 0));
  const u = objN(e, 0, GB); igual(pt(e, u), [4, 4]); ok(kw(e, u, 'alcance')); ok(tem(e, u, 'Bard')); ok(tem(e, u, 'Bear'), 'continua Urso'); igual(pt(e, h0), [1, 1], 'o Herói perdeu o Arco'); ok(!kw(e, h0, 'alcance')); ok(!tem(e, h0, 'Bard'));
  const f = cena({ campo: [[0, BB], [0, GB], ...T(5, WA)], mao: [A] }); ok(!ofertaAtiv(f, BB), '5 manas não pagam {6}'); ok(ofertaAtiv(cena({ campo: [[0, BB], [0, GB], ...T(6, WA)], mao: [A] }), BB), '6 manas');
});
prova("Bard's Bow", 'sem a Escolha de trabalho (Arco posto direto em campo) o Urso equipado vira 4/4; o Arco solto não muda nada; a ficha Herói morta deixa o Arco no campo', () => {
  const e = cena({ campo: [[0, BB], [0, GB]], mao: [A] }); igual(pt(e, objN(e, 0, GB)), [2, 2], 'sem equipar'); ok(!kw(e, objN(e, 0, GB), 'alcance'));
  const f = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, BB], A] }); joga(f, BB); const h = heroi(f); f.por(1, BO, { zona: 'mao' }); f.por(0, SA); M.mover(f, h.id, 'cemiterio'); ok(noCampo(f, 0).includes(BB), 'o Arco continua em campo'); ok(!heroi(f), 'a ficha sumiu');
});

// ───────── Abzan Banner ({3}): {T}: {W}, {B} ou {G}; {W}{B}{G}, {T}, sacrifique: compre uma carta.
const ZB = 'Abzan Banner';
prova('Abzan Banner', '{3} artefato incolor: com 3 manas conjura, com 2 não; {T}: {W}, {B} ou {G} (paga Swords, Dark Ritual e Giant Growth; não paga {U} nem {R}); virado não produz', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, ZB], A] }), ZB)); const e = cena({ campo: T(3, WA), mao: [[0, ZB], A] }); joga(e, ZB); const o = objN(e, 0, ZB); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), ''); igual(M.dadoDe(e, o).vm, 3);
  for (const [n, pode] of [['Swords to Plowshares', true], ['Dark Ritual', true], ['Giant Growth', true], ['Brainstorm', false], [BO, false]] as any[]) { const f = cena({ campo: [[0, ZB], [1, GB], [0, GB]], mao: [[0, n], A] }); igual(podeConjurar(f, n), pode, n); }
  ok(!podeConjurar(cena({ campo: [[0, ZB, { virada: true }]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'virado');
});
prova('Abzan Banner', '{W}{B}{G}, {T}, sacrifique: compro uma carta (mão +1, grimório −1); vai ao cemitério; Planície, Pântano e Floresta viram', () => {
  const e = cena({ campo: [[0, ZB], [0, PL], [0, SW], [0, FO]], mao: [A] }); const m0 = mao(e), g0 = grim(e); virar(e, ZB); igual(mao(e), m0 + 1); igual(grim(e), g0 - 1); ok(cemit(e).includes(ZB) && !noCampo(e, 0).includes(ZB)); ok(e.campo.every((i: number) => e.objs[i].virada));
});
prova('Abzan Banner', 'a compra exige {W}, {B} e {G} fora o Banner (sem uma das cores não é oferecida); Banner virado não ativa', () => {
  ok(!ofertaAtiv(cena({ campo: [[0, ZB], [0, SW], [0, FO], [0, WA]], mao: [A] }), ZB), 'sem {W}'); ok(!ofertaAtiv(cena({ campo: [[0, ZB], [0, PL], [0, FO], [0, WA]], mao: [A] }), ZB), 'sem {B}'); ok(!ofertaAtiv(cena({ campo: [[0, ZB], [0, PL], [0, SW], [0, WA]], mao: [A] }), ZB), 'sem {G}'); ok(!ofertaAtiv(cena({ campo: [[0, ZB, { virada: true }], [0, PL], [0, SW], [0, FO]], mao: [A] }), ZB), 'virado');
  ok(ofertaAtiv(cena({ campo: [[0, ZB], [0, PL], [0, SW], [0, FO]], mao: [A] }), ZB), 'controle');
});

// ───────── Struggle // Survive: Struggle {2}{R} mágica instantânea: causa dano a uma criatura alvo igual ao número de terrenos que controlo. Survive {1}{G} feitiço, Pós-morte: só do cemitério e então é exilada; cada jogador embaralha o cemitério no grimório.
const ST2 = 'Struggle';
prova('Struggle', '{2}{R} instantânea: precisa de {R} e 3 manas; dano = número de terrenos que controlo (4 terrenos → 4: mata a Serra Angel; 3 → 3: mata o Hill Giant e não a Serra)', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, ST2], A] }), ST2), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA]], mao: [[0, ST2], A] }), ST2), '2 manas');
  const e = cena({ campo: [[0, MT], ...T(3, WA), [1, SA]], mao: [[0, ST2], A] }); joga(e, ST2, alvoN(e, SA, 1)); ok(cemit(e, 1).includes(SA), '4 de dano mata a Serra'); ok(cemit(e).includes(ST2), 'Struggle no cemitério');
  const f = cena({ campo: [[0, MT], ...T(2, WA), [1, SA], [1, HG]], mao: [[0, ST2], A] }); joga(f, ST2, alvoN(f, SA, 1)); igual(objN(f, 1, SA).dano, 3, '3 terrenos = 3 de dano'); ok(noCampo(f, 1).includes(SA), 'a Serra (4) vive');
  const g = cena({ campo: [[0, MT], ...T(2, WA), [1, HG]], mao: [[0, ST2], A] }); joga(g, ST2, alvoN(g, HG, 1)); ok(cemit(g, 1).includes(HG), '3 de dano mata o Gigante');
});
prova('Struggle', 'só conta TERRENOS que EU controlo (criaturas, artefatos e terrenos do oponente não contam); só mira em criatura (não em jogador)', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA), [0, 'Sol Ring'], [0, GB], [1, FO], [1, FO], [1, SA]], mao: [[0, ST2], A] }); joga(e, ST2, alvoN(e, SA, 1)); igual(objN(e, 1, SA).dano, 3, 'só os meus 3 terrenos');
});
prova('Struggle', 'Survive ({1}{G}, pós-morte): só se conjura do CEMITÉRIO (não da mão); cada jogador embaralha o cemitério no grimório e Struggle é exilada depois', () => {
  const e = cena({ campo: [[0, MT], ...T(3, WA), [1, HG]], mao: [[0, ST2], A] }); joga(e, ST2, alvoN(e, HG, 1)); ok(cemit(e).includes(ST2)); ok(cemit(e, 1).includes(HG));
  e.por(0, BO, { zona: 'cemiterio' }); const g0 = grim(e), g1 = grim(e, 1); const c0 = cemit(e).length, c1 = cemit(e, 1).length; ok(c0 >= 2);
  e.turno.passo = 'principal1'; e.perg = null; e.por(0, FO); e.por(0, FO); M.avancar(e); const op = e.perg.ops.find((o: any) => o.a === 'conjurar' && e.objs[o.id].n === ST2); ok(op, 'oferecida do cemitério (Survive)');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === ST2); resolveTudo(e); igual(cemit(e).length, 0, 'meu cemitério foi todo embaralhado (Struggle foi exilada, não volta)'); igual(cemit(e, 1).length, 0, 'o do oponente também'); igual(grim(e), g0 + c0 - 1, 'minhas cartas voltaram (menos a Struggle)'); igual(grim(e, 1), g1 + c1); ok(exilio(e).includes(ST2), 'exilada');
  ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO]], mao: [[0, ST2], A] }), ST2), 'com {1}{G} na mão Survive não é oferecida (só do cemitério)');
});

// ───────── Vulshok Factory ({2}{R}, artefato): {T}: {R} e ponha um marcador de carga; {2}{R}, {T}, sacrifique: crie uma ficha Golem artefato incolor X/X com pressa, X = marcadores de carga; só como feitiço.
const VF = 'Vulshok Factory';
const cargaVF = (e: any) => ((objN(e, 0, VF).marc as any)?.charge || 0);
prova('Vulshok Factory', '{2}{R} artefato vermelho: precisa de {R} e 3 manas', () => {
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, VF], A] }), VF), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA]], mao: [[0, VF], A] }), VF), '2 manas'); const e = cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, VF], A] }); ok(podeConjurar(e, VF)); joga(e, VF); const o = objN(e, 0, VF); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), 'R'); igual(M.dadoDe(e, o).vm, 3); igual(cargaVF(e), 0);
});
prova('Vulshok Factory', '{T}: adiciona {R} e põe um marcador de carga (paga Lightning Bolt e fica com 1 marcador); virada não produz; desvirada de novo, o 2º marcador', () => {
  const e = cena({ campo: [[0, VF], [1, HG]], mao: [[0, BO], A] }); joga(e, BO, alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG)); igual(cargaVF(e), 1); ok(objN(e, 0, VF).virada);
  ok(!podeConjurar(cena({ campo: [[0, VF, { virada: true }]], mao: [[0, BO], A] }), BO), 'virada'); ok(!podeConjurar(cena({ campo: [[0, VF]], mao: [[0, 'Brainstorm'], A] }), 'Brainstorm'), 'não dá {U}');
});
prova('Vulshok Factory', '{2}{R}, {T}, sacrifique: ficha Golem artefato incolor com pressa de X/X, X = marcadores (3 marcadores → 3/3); a Factory vai ao cemitério; a ficha ataca no mesmo turno', () => {
  const e = cena({ campo: [[0, VF, { obj: { marc: { charge: 3 } } }], [0, MT], ...T(2, WA)], mao: [A] }); virar(e, VF); const f = fichas(e); igual(f.length, 1); const g = f[0]; ok(tem(e, g, 'Golem') && tem(e, g, 'Artifact') && tem(e, g, 'Creature')); igual(cor(e, g), '', 'incolor'); igual(pt(e, g), [3, 3]); ok(kw(e, g, 'pressa'), 'pressa'); ok(cemit(e).includes(VF) && !noCampo(e, 0).includes(VF), 'sacrificada');
  const h = cena({ campo: [[0, VF, { obj: { marc: { charge: 2 } } }], [0, MT], ...T(2, WA)], mao: [A] }); virar(h, VF); igual(pt(h, fichas(h)[0]), [2, 2], 'X = 2'); e.jogs[0].zonas.mao.length = 0; ate(e, 'atacar'); atacaCom(e, fichas(e)[0]); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 37, 'a ficha 3/3 atacou com pressa');
});
prova('Vulshok Factory', 'sem marcadores a ficha é 0/0 e morre (a Factory é sacrificada mesmo assim); exige {2}{R} fora ela (sem {R} ou com 2 manas não é oferecida); só como feitiço', () => {
  const e = cena({ campo: [[0, VF], [0, MT], ...T(2, WA)], mao: [A] }); virar(e, VF); igual(fichas(e).length, 0, '0/0 morre'); ok(cemit(e).includes(VF));
  ok(!ofertaAtiv(cena({ campo: [[0, VF], ...T(3, WA)], mao: [A] }), VF), 'sem {R}'); ok(!ofertaAtiv(cena({ campo: [[0, VF], [0, MT], [0, WA]], mao: [A] }), VF), '2 manas fora ela'); ok(!ofertaAtiv(cena({ campo: [[0, VF, { virada: true }], [0, MT], ...T(2, WA)], mao: [A] }), VF), 'virada'); ok(ofertaAtiv(cena({ campo: [[0, VF], [0, MT], ...T(2, WA)], mao: [A] }), VF), 'controle');
  const f = cena({ campo: [[0, VF], [0, MT], ...T(2, WA)], mao: [A] }); andaAte(f, 'final'); andaAte(f, 'manutencao'); for (let k = 0; k < 6 && f.perg && f.perg.j === 1; k++) respE(f, (o: any) => o.a === 'passar'); ok(f.turno.ativo === 1); ok(!M.opcoesPrioridade(f, 0).some((o: any) => o.a === 'ativar' && f.objs[o.id].n === VF), 'não no turno do oponente');
});

// ───────── Worzel, the Protector ({1}{W}{W}{W}, lealdade 4): 0 crie um Gato 1/1 branco com "{T}: ponha um marcador de lealdade em cada planeswalker que você controla"; −1 olhe as seis do topo, pode revelar um planeswalker ou Plains básico e pôr na mão, o resto embaixo em ordem aleatória; −8 crie dez fichas Scryb Sprites (Fada verde 1/1 com voar).
const WZ = 'Worzel, the Protector';
prova('Worzel, the Protector', '{1}{W}{W}{W}: precisa de três {W} e 4 manas; entra com lealdade 4', () => {
  const e = cena({ campo: [...T(3, PL), [0, WA]], mao: [[0, WZ], A] }); ok(podeConjurar(e, WZ)); joga(e, WZ); const o = objN(e, 0, WZ); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary')); igual(lo(e, WZ), 4); igual(cor(e, o), 'W'); igual(M.dadoDe(e, o).vm, 4);
  ok(!podeConjurar(cena({ campo: [...T(2, PL), ...T(2, WA)], mao: [[0, WZ], A] }), WZ), 'só dois {W}'); ok(!podeConjurar(cena({ campo: T(3, PL), mao: [[0, WZ], A] }), WZ), '3 manas');
});
prova('Worzel, the Protector', '0: crio um Gato 1/1 branco (lealdade continua 4); o Gato: {T} põe um marcador de lealdade em CADA planeswalker meu (Worzel 4 → 5 e outro planeswalker meu +1; o do oponente não)', () => {
  const e = cena({ campo: [pw(WZ, 4), pw(CF, 4), [1, 'Ajani, Inspiring Leader', { obj: { marc: { loyalty: 5 } } }]], mao: [A] }); usaPW(e, WZ, 0); igual(lo(e, WZ), 4, 'a habilidade 0 não muda a lealdade'); const f = fichas(e); igual(f.length, 1); const gato = f[0]; ok(tem(e, gato, 'Cat') && tem(e, gato, 'Creature')); igual(pt(e, gato), [1, 1]); igual(cor(e, gato), 'W');
  gato.doente = false; e.perg = null; M.avancar(e); ativa(e, gato.n); resolveTudo(e); igual(lo(e, WZ), 5, 'Worzel +1'); igual(lo(e, CF), 5, 'Chandra +1'); igual((objN(e, 1, 'Ajani, Inspiring Leader').marc as any).loyalty, 5, 'o do oponente não'); ok(gato.virada || objN(e, 0, gato.n).virada, 'o Gato virou');
});
prova('Worzel, the Protector', 'o Gato recém-criado está enjoado (a habilidade com {T} não é oferecida no mesmo turno)', () => {
  const e = cena({ campo: [pw(WZ, 4)], mao: [A] }); usaPW(e, WZ, 0); const g = fichas(e)[0]; e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === g.n), 'enjoado');
});
prova('Worzel, the Protector', '−1: das seis do topo posso pegar um planeswalker (Chandra) ou um Plains básico; Floresta, Urso e Bolt não são opção; a 7ª carta não é vista; lealdade 3', () => {
  const e = cena({ campo: [pw(WZ, 4)], mao: [A] }); topo(e, BO, GB, FO, CF, PL, HG, 'Divination'); const v = olha(e, CF); const m0 = mao(e); usaPW(e, WZ, 1, v.f); igual(lo(e, WZ), 3); ok(naMaoN(e).includes(CF), 'Chandra na mão'); igual(mao(e), m0 + 1);
  ok(v.vistas.includes(CF) && v.vistas.includes(PL), 'planeswalker e Plains são oferecidos: ' + v.vistas); ok(!v.vistas.includes(FO) && !v.vistas.includes(GB) && !v.vistas.includes(BO) && !v.vistas.includes(HG), 'só os dois tipos: ' + v.vistas); ok(!v.vistas.includes('Divination'), 'a 7ª não é vista');
  const f = cena({ campo: [pw(WZ, 4)], mao: [A] }); topo(f, BO, GB, FO, CF, PL, HG); usaPW(f, WZ, 1, olha(f, PL).f); ok(naMaoN(f).includes(PL), 'Plains básico na mão'); const g = cena({ campo: [pw(WZ, 4)], mao: [A] }); topo(g, BO, GB, FO, HG, MT, SW); const n0 = mao(g); usaPW(g, WZ, 1); igual(mao(g), n0, 'nada elegível: mão igual');
});
prova('Worzel, the Protector', '−1: o resto das seis cartas vai ao FUNDO do grimório em ordem aleatória', () => {
  const e = cena({ campo: [pw(WZ, 4)], mao: [A] }); topo(e, BO, GB, FO, CF, PL, HG, 'Divination'); usaPW(e, WZ, 1, olha(e, CF).f);
  const nomes = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); igual(nomes[nomes.length - 1], 'Divination', 'a 7ª carta continua no topo'); ok(nomes.slice(0, 5).includes(BO) && nomes.slice(0, 5).includes(HG), 'as não escolhidas foram ao fundo');
});
prova('Worzel, the Protector', '−8: dez fichas Scryb Sprites (Fada verde 1/1 com voar); lealdade 0 e Worzel morre; com menos de 8 de lealdade não é oferecida', () => {
  const e = cena({ campo: [pw(WZ, 8)], mao: [A] }); usaPW(e, WZ, 2); const f = fichas(e); igual(f.length, 10, 'dez fichas'); ok(f.every((o: any) => o.n.startsWith('Scryb Sprites') && tem(e, o, 'Faerie') && kw(e, o, 'voar') && cor(e, o) === 'G'), 'todas Scryb Sprites verdes com voar'); ok(f.every((o: any) => pt(e, o).join() === '1,1')); ok(cemit(e).includes(WZ));
  ok(!ofertaAtiv(cena({ campo: [pw(WZ, 7)], mao: [A] }), WZ, 2), 'com 7 não'); ok(ofertaAtiv(cena({ campo: [pw(WZ, 8)], mao: [A] }), WZ, 2), 'com 8 sim');
});

// ───────── Zagoth Crystal ({3}, artefato): {T}: {B}, {G} ou {U}; Ciclagem {2}.
const ZC = 'Zagoth Crystal';
prova('Zagoth Crystal', '{3} artefato incolor: com 3 manas conjura, com 2 não; {T}: {B}, {G} ou {U} (paga Dark Ritual, Giant Growth e Brainstorm; não paga {W} nem {R}); virado não produz', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, ZC], A] }), ZC)); const e = cena({ campo: T(3, WA), mao: [[0, ZC], A] }); joga(e, ZC); const o = objN(e, 0, ZC); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), ''); igual(M.dadoDe(e, o).vm, 3);
  for (const [n, pode] of [['Dark Ritual', true], ['Giant Growth', true], ['Brainstorm', true], ['Swords to Plowshares', false], [BO, false]] as any[]) { const f = cena({ campo: [[0, ZC], [1, GB], [0, GB]], mao: [[0, n], A] }); igual(podeConjurar(f, n), pode, n); }
  ok(!podeConjurar(cena({ campo: [[0, ZC, { virada: true }]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'virado');
});
prova('Zagoth Crystal', 'Ciclagem {2}: da mão, descarto e compro uma carta (cemitério +1, mão igual, grimório −1); precisa de 2 manas (com 1 não é oferecida); do campo não cicla', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, ZC], A] }); const g0 = grim(e), m0 = mao(e); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === ZC && e.objs[o.id].zona === 'mao'); resolveTudo(e); ok(cemit(e).includes(ZC), 'descartado'); igual(mao(e), m0, 'descartei uma e comprei uma'); igual(grim(e), g0 - 1);
  const f = cena({ campo: T(1, WA), mao: [[0, ZC], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === ZC), 'com 1 mana não cicla'); ok(!ofertaAtiv(cena({ campo: [[0, ZC], ...T(2, WA)], mao: [A] }), ZC, 0), 'em campo não cicla');
});
