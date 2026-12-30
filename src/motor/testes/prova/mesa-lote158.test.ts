// src/motor/testes/prova/mesa-lote158.test.ts — T69 lote 158: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Strider Harness a U.S.S. Enterprise-E, Sovereign).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
// O grimório da cena é só Wastes (o topo é o fim da lista). "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, podeConjurarAgora, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const marc = (o: any, k: string) => (o.marc as any)?.[k] || 0;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaFace = (e: any, n: string, face: number | string | undefined, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const forte = (e: any) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; };
const ataca = (e: any, quem: string[], f?: (p: any) => number, alvo: any = { jog: 1 }) => { forte(e); ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n), alvo); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const usa = (e: any, n: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const semOferta = (e: any, n: string) => !ofertaAtiv(e, n);
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', SR = 'Sol Ring', BO = 'Lightning Bolt', EM = 'Elvish Mystic', MS = 'Mind Stone';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const noCem = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const lo = (e: any, n: string, j = 0) => (objN(e, j, n).marc as any)?.loyalty;
const vivo = (e: any, n: string, j = 0) => noCampo(e, j).includes(n);
const ativas = (e: any, n: string) => M.opcoesPrioridade(e, 0).filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length;
const equipa = (e: any, eq: string, alvo: string, k = 0) => usa(e, eq, k, alvoN(e, alvo, 0));
/** vai até o próximo turno do jogador 0 (o do oponente passa sem jogar) */
const proximoTurno = (e: any) => { andaAte(e, 'final'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'final'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'voltou ao meu turno'); };

// ───────── Strider Harness {3} (Equipamento): +1/+1 e pressa; Equipar {1}
const SH = 'Strider Harness';
prova('Strider Harness', '{3} artefato Equipamento (não criatura, incolor); sem três manas não conjura; entra desequipado', () => {
  const e = cena({ campo: [...T(3, WA), [0, GB]], mao: [[0, SH], A] }); ok(podeConjurar(e, SH)); joga(e, SH); const o = objN(e, 0, SH); ok(tem(e, o, 'Artifact') && tem(e, o, 'Equipment') && !tem(e, o, 'Creature'), 'Equipamento'); igual(cor(e, o), '', 'incolor');
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'o Urso não ganha nada ao entrar'); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, SH], A] }), SH), 'dois manas não');
});
prova('Strider Harness', 'Equipar {1}: a criatura equipada vira +1/+1 (Urso 3/3) e ganha pressa; sem a mana ({1}) não oferece o equipar', () => {
  const e = cena({ campo: [[0, SH], [0, WA], [0, GB]], mao: [A] }); ok(!kw(e, objN(e, 0, GB), 'pressa')); equipa(e, SH, GB); const g = objN(e, 0, GB); igual(pt(e, g), [3, 3]); ok(kw(e, g, 'pressa'), 'pressa'); ok(virado(e, WA), 'pagou {1}');
  igual(g.id, objN(e, 0, GB).id); ok(semOferta(cena({ campo: [[0, SH], [0, GB]], mao: [A] }), SH), 'sem mana não equipa');
});
prova('Strider Harness', 'a pressa vale: criatura que acabou de entrar (enjoada) ataca equipada (40 → 37) e sem o Equipamento não pode atacar', () => {
  const e = cena({ campo: [[0, SH], [0, WA], [0, GB, { obj: { doente: true } }]], mao: [A] }); equipa(e, SH, GB); ataca(e, [GB]); igual(vida(e, 1), 37, '3 de dano');
  const f = cena({ campo: [[0, GB, { obj: { doente: true } }]], mao: [A] }); ate(f, 'atacar'); ok(f.turno.n > 2, 'sem o Equipamento o Urso enjoado não ataca: o turno nem chega ao combate');
});
prova('Strider Harness', 'só como feitiço: não equipa no turno do oponente; e muda de criatura (a antiga volta a 2/2 sem pressa, a nova vira 3/3 com pressa)', () => {
  const g = cena({ campo: [[0, SH], [0, WA], [0, GB]], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === SH), 'turno do oponente');
  const e = cena({ campo: [[0, SH], [0, WA], [0, WA], [0, GB], [0, HG]], mao: [A] }); equipa(e, SH, GB); equipa(e, SH, HG); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'pressa'), 'o Urso perdeu a pressa'); igual(pt(e, objN(e, 0, HG)), [4, 4]); ok(kw(e, objN(e, 0, HG), 'pressa'));
});
prova('Strider Harness', 'só equipa criatura MINHA: o alvo do equipar não inclui a criatura do oponente; criatura equipada morrendo deixa o Equipamento no campo', () => {
  const e = cena({ campo: [[0, SH], [0, WA], [0, GB], [0, EM], [1, HG]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, SH, 0); ok(e.perg.tipo === 'alvo', 'pergunta de alvo'); ok(!e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === HG), 'o Gigante do oponente não é alvo'); ok(e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === GB) && e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === EM));
  const g = cena({ campo: [[0, SH], [0, WA], [1, HG]], mao: [A] }); ok(semOferta(g, SH), 'só criatura do oponente: não equipa nada');
  const f = cena({ campo: [[0, SH], [0, WA], [0, GB]], mao: [A] }); equipa(f, SH, GB); M.mover(f, objN(f, 0, GB).id, 'cemiterio'); ok(vivo(f, SH), 'o Equipamento fica'); ok(cemit(f).includes(GB));
});

// ───────── Tibalt, the Fiend-Blooded {R}{R}: lealdade 2; +1: compro e descarto ao acaso; −4: dano = cartas na mão do jogador; −6: controle de todas as criaturas
const TB = 'Tibalt, the Fiend-Blooded';
prova('Tibalt, the Fiend-Blooded', '{R}{R} Planeswalker lendário Tibalt, entra com lealdade 2; sem {R}{R} não conjura', () => {
  const e = cena({ campo: T(2, MT), mao: [[0, TB], A] }); ok(podeConjurar(e, TB)); joga(e, TB); const o = objN(e, 0, TB); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Tibalt'), 'Planeswalker Tibalt'); igual(lo(e, TB), 2); igual(cor(e, o), 'R');
  ok(!podeConjurar(cena({ campo: [[0, MT], ...T(1, WA)], mao: [[0, TB], A] }), TB), 'só um {R}');
});
prova('Tibalt, the Fiend-Blooded', '+1: compro uma carta e DEPOIS descarto uma ao acaso — mão vazia: compro a carta e ela mesma é descartada; lealdade 3', () => {
  const e = cena({ campo: [pw(TB, 2)] }); e.jogs[0].zonas.mao.length = 0; const g0 = grim(e); usa(e, TB, 0); igual(lo(e, TB), 3); igual(grim(e), g0 - 1, 'comprou'); igual(mao(e), 0, 'a única carta foi descartada (o descarte vem depois da compra)'); igual(cemit(e).length, 1); igual(cemit(e)[0], WA);
});
prova('Tibalt, the Fiend-Blooded', '+1 com cartas na mão: a mão fica igual e um descarte aleatório vai ao cemitério (não escolho); não repete no mesmo turno', () => {
  const e = cena({ campo: [pw(TB, 2)], mao: [[0, GB], [0, HG], A] }); const m0 = mao(e); usa(e, TB, 0); igual(mao(e), m0, 'comprei 1 e descartei 1'); igual(cemit(e).length, 1); ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TB), 'só uma habilidade de Planeswalker por turno');
});
prova('Tibalt, the Fiend-Blooded', '−4: dano ao jogador igual ao número de cartas na mão DELE (3 cartas → 40 → 37), lealdade 5 → 1; contra mão vazia, 0 de dano', () => {
  const e = cena({ campo: [pw(TB, 5)], mao: [A] }); for (let i = 0; i < 3; i++) e.por(1, WA, { zona: 'mao' }); const m1 = mao(e, 1); usa(e, TB, 1, alvoJ(1)); igual(vida(e, 1), 40 - m1); igual(lo(e, TB), 1);
  const f = cena({ campo: [pw(TB, 4)], mao: [A] }); f.jogs[1].zonas.mao.length = 0; usa(f, TB, 1, alvoJ(1)); igual(vida(f, 1), 40, 'mão vazia: nada'); ok(!vivo(f, TB) , 'lealdade 0: Tibalt vai ao cemitério'); ok(cemit(f).includes(TB));
});
prova('Tibalt, the Fiend-Blooded', '−4 em mim mesmo: o alvo é "jogador" (pode ser eu): dano igual às MINHAS cartas na mão; com lealdade 3 o −4 não é oferecido', () => {
  const e = cena({ campo: [pw(TB, 5)], mao: [[0, GB], [0, HG], A] }); usa(e, TB, 1, alvoJ(0)); igual(vida(e, 0), 37, 'três cartas na minha mão');
  const f = cena({ campo: [pw(TB, 3)], mao: [A] }); f.perg = null; M.avancar(f); igual(ativas(f, TB), 1, 'só o +1: o −4 exige 4 de lealdade e o −6 exige 6'); 
});
prova('Tibalt, the Fiend-Blooded', '−6: ganho o controle de TODAS as criaturas (as do oponente também), desvira e dá pressa até o fim do turno; depois do turno voltam', () => {
  const e = cena({ campo: [pw(TB, 6), [0, GB, { virada: true }], [1, HG, { virada: true }], [1, SA]], mao: [A] }); usa(e, TB, 2); for (const [n, j] of [[GB, 0], [HG, 0], [SA, 0]] as [string, number][]) ok(vivo(e, n, j), n + ' é meu agora');
  for (const n of [GB, HG, SA]) { const o = objN(e, 0, n); ok(!o.virada, n + ' desvirada'); ok(kw(e, o, 'pressa'), n + ' com pressa'); } ok(!vivo(e, TB), 'lealdade 6 − 6 = 0'); 
  const e2 = cena({ campo: [pw(TB, 6), [1, HG, { doente: true }]], mao: [A] }); usa(e2, TB, 2); ataca(e2, [HG]); igual(vida(e2, 1), 37, 'a criatura do oponente ataca o próprio dono');
  const e3 = cena({ campo: [pw(TB, 6), [1, HG]], mao: [A] }); usa(e3, TB, 2); proximoTurno(e3); ok(vivo(e3, HG, 1), 'o Gigante voltou ao oponente'); 
});

// ───────── Maturation Chamber {1}{W}: artefato mágica minha → marcador de carga; {4},{T}: uma ficha Borg 1/1 por marcador (só como feitiço)
const MC = 'Maturation Chamber';
const borgs = (e: any) => fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Borg'));
prova('Maturation Chamber', '{1}{W} artefato; sem {W} não conjura; entra sem marcadores', () => {
  const e = cena({ campo: [[0, PL], ...T(1, WA)], mao: [[0, MC], A] }); ok(podeConjurar(e, MC)); joga(e, MC); const o = objN(e, 0, MC); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature'), 'artefato'); igual(marc(o, 'charge'), 0, 'a própria Câmara não conta');
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, MC], A] }), MC), 'sem {W}');
});
prova('Maturation Chamber', 'cada mágica de ARTEFATO que eu conjuro põe um marcador de carga (Sol Ring, Mind Stone: 2); mágica de criatura não põe; Ornithopter (artefato criatura) põe', () => {
  const e = cena({ campo: [[0, MC], ...T(4, WA)], mao: [[0, SR], [0, MS], [0, GB], A] }); joga(e, SR); igual(marc(objN(e, 0, MC), 'charge'), 1); joga(e, MS); igual(marc(objN(e, 0, MC), 'charge'), 2);
  const f = cena({ campo: [[0, MC], [0, FO], ...T(2, WA)], mao: [[0, GB], A] }); joga(f, GB); igual(marc(objN(f, 0, MC), 'charge'), 0, 'Urso não é artefato');
  const g = cena({ campo: [[0, MC]], mao: [A] }); joga(g, 'Ornithopter'); igual(marc(objN(g, 0, MC), 'charge'), 1, 'artefato criatura conta');
});
prova('Maturation Chamber', 'só "conjurar" conta: pôr o artefato na mesa sem conjurar (e.por) não põe marcador; a ativação de habilidade (equipar) também não', () => {
  const e = cena({ campo: [[0, MC], [0, SH], [0, WA], [0, GB]], mao: [A] }); equipa(e, SH, GB); igual(marc(objN(e, 0, MC), 'charge'), 0, 'habilidade não é mágica'); e.por(0, MS); igual(marc(objN(e, 0, MC), 'charge'), 0, 'não foi conjurado');
});
prova('Maturation Chamber', '{4},{T}: uma ficha Borg 1/1 incolor artefato criatura por marcador (3 marcadores → 3 Borgs); a Câmara vira e perde nada; custa 4', () => {
  const e = cena({ campo: [[0, MC, { obj: { marc: { charge: 3 } } }], ...T(4, WA)], mao: [A] }); usa(e, MC, 0); const b = borgs(e); igual(b.length, 3, 'três Borgs'); ok(tem(e, b[0], 'Artifact') && tem(e, b[0], 'Creature') && tem(e, b[0], 'Borg'), 'Artefato Criatura Borg'); igual(pt(e, b[0]), [1, 1]); igual(cor(e, b[0]), '', 'incolor');
  ok(virado(e, MC), 'virou'); igual(marc(objN(e, 0, MC), 'charge'), 3, 'os marcadores ficam');
  ok(semOferta(cena({ campo: [[0, MC, { obj: { marc: { charge: 3 } } }], ...T(3, WA)], mao: [A] }), MC), 'três manas não bastam');
});
prova('Maturation Chamber', 'sem marcadores a habilidade resolve e não cria nada; só como feitiço (turno do oponente não)', () => {
  const e = cena({ campo: [[0, MC], ...T(4, WA)], mao: [A] }); usa(e, MC, 0); igual(borgs(e).length, 0, 'zero marcadores: zero Borgs');
  const g = cena({ campo: [[0, MC, { obj: { marc: { charge: 2 } } }], ...T(4, WA)], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === MC), 'turno do oponente');
});

// ───────── Anthropological Mission {2}{U}: mágica NÃO criatura → marcador de busca, compro e descarto, a menos que tenha 3+ marcadores
const AM = 'Anthropological Mission';
prova('Anthropological Mission', '{2}{U} encantamento; sem {U} não conjura', () => {
  const e = cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, AM], A] }); ok(podeConjurar(e, AM)); joga(e, AM); ok(tem(e, objN(e, 0, AM), 'Enchantment')); igual(marc(objN(e, 0, AM), 'quest'), 0); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, AM], A] }), AM), 'sem {U}');
});
prova('Anthropological Mission', 'mágica não criatura (Sol Ring): marcador, compro e DESCARTO uma (com menos de 3); a mão fecha igual e o cemitério ganha uma carta', () => {
  const e = cena({ campo: [[0, AM], [0, WA]], mao: [[0, SR], A] }); const g0 = grim(e); joga(e, SR); igual(marc(objN(e, 0, AM), 'quest'), 1); igual(grim(e), g0 - 1, 'comprou'); igual(mao(e), 1, 'mão: 2 − Sol Ring + 1 comprada − 1 descartada'); igual(cemit(e).length, 1, 'descartou uma');
});
prova('Anthropological Mission', 'o marcador novo conta: com 2 antes, a terceira mágica põe o 3º e NÃO descarta (mão +1 de compra); com 3+ também não descarta', () => {
  const e = cena({ campo: [[0, AM, { obj: { marc: { quest: 2 } } }], [0, WA]], mao: [[0, SR], A] }); joga(e, SR); igual(marc(objN(e, 0, AM), 'quest'), 3); igual(mao(e), 2, 'comprou e não descartou'); igual(cemit(e).length, 0);
  const f = cena({ campo: [[0, AM, { obj: { marc: { quest: 5 } } }], [0, WA]], mao: [[0, SR], A] }); joga(f, SR); igual(marc(objN(f, 0, AM), 'quest'), 6); igual(mao(f), 2); igual(cemit(f).length, 0);
});
prova('Anthropological Mission', 'mágica de criatura não dispara (sem marcador, sem compra); Instantânea (Lightning Bolt) conta', () => {
  const e = cena({ campo: [[0, AM], [0, FO], [0, WA]], mao: [[0, GB], A] }); const g0 = grim(e); joga(e, GB); igual(marc(objN(e, 0, AM), 'quest'), 0); igual(grim(e), g0);
  const f = cena({ campo: [[0, AM], [0, MT]], mao: [[0, BO], A] }); const g1 = grim(f); joga(f, BO, alvoJ(1)); igual(marc(objN(f, 0, AM), 'quest'), 1); igual(grim(f), g1 - 1); igual(vida(f, 1), 37);
});

// ───────── Monk of the Open Hand {W} 1/1: a SEGUNDA mágica de cada turno põe um marcador +1/+1
const MO = 'Monk of the Open Hand';
prova('Monk of the Open Hand', '{W} criatura Elfo Monge 1/1; sem {W} não conjura', () => {
  const e = cena({ campo: [[0, PL]], mao: [[0, MO], A] }); ok(podeConjurar(e, MO)); joga(e, MO); const o = objN(e, 0, MO); ok(tem(e, o, 'Creature') && tem(e, o, 'Elf') && tem(e, o, 'Monk'), 'Elfo Monge'); igual(pt(e, o), [1, 1]); ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, MO], A] }), MO), 'sem {W}');
});
prova('Monk of the Open Hand', 'a primeira mágica do turno não dispara; a SEGUNDA põe um marcador +1/+1 (2/2); a terceira não põe mais', () => {
  const e = cena({ campo: [[0, MO], ...T(6, WA)], mao: [[0, SR], [0, MS], [0, 'Ornithopter'], A] }); igual(M.poder(e, objN(e, 0, MO)), 1);
  joga(e, SR); igual(marc(objN(e, 0, MO), '+1/+1'), 0, 'primeira: nada'); joga(e, MS); igual(marc(objN(e, 0, MO), '+1/+1'), 1, 'segunda: marcador'); igual(pt(e, objN(e, 0, MO)), [2, 2]);
  joga(e, 'Ornithopter'); igual(marc(objN(e, 0, MO), '+1/+1'), 1, 'terceira: nada'); igual(pt(e, objN(e, 0, MO)), [2, 2]);
});
prova('Monk of the Open Hand', 'conjurar a própria Monge conta como a primeira do turno: ela entra depois (não vê a 1ª) mas vê a 2ª; a mágica de qualquer tipo conta (Sol Ring e depois Urso)', () => {
  const e = cena({ campo: [[0, PL], [0, FO], ...T(2, WA)], mao: [[0, MO], [0, SR], [0, GB], A] }); joga(e, MO); igual(marc(objN(e, 0, MO), '+1/+1'), 0, 'ela mesma não dispara (não estava no campo)'); joga(e, SR); igual(marc(objN(e, 0, MO), '+1/+1'), 1, 'a segunda mágica do turno');
});
prova('Monk of the Open Hand', 'habilidades e terrenos não são mágicas: equipar (habilidade) e terreno jogado não contam; a conta zera no turno seguinte (a 1ª mágica do outro turno não dispara)', () => {
  const e = cena({ campo: [[0, MO], [0, SH], [0, GB], ...T(4, WA)], mao: [[0, MS], [0, 'Ornithopter'], [0, 'Wastes'], A] }); equipa(e, SH, GB); jogaTerreno(e, WA); joga(e, MS); igual(marc(objN(e, 0, MO), '+1/+1'), 0, 'só uma mágica até aqui');
  proximoTurno(e); e.por(0, 'Ornithopter', { zona: 'mao' }); joga(e, 'Ornithopter'); igual(marc(objN(e, 0, MO), '+1/+1'), 0, 'no turno novo a primeira de novo não dispara');
});

// ───────── U.S.S. Enterprise-A, Free Spirit {3}{W}{W}: Nave lendária; resguardo {2}; ao entrar três Oficiais 1/1 vermelhos; Estação; 6+: 5/5 voar, vínculo com a vida
const EA = 'U.S.S. Enterprise-A, Free Spirit';
const carga = (o: any) => marc(o, 'charge');
const estaciona = (e: any, nave: string, quem: string) => { e.perg = null; M.avancar(e); ativa(e, nave, 0); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o]?.n === quem && e.objs[o.id ?? o.o].ctrl === 0)); };
const oficiais = (e: any, j = 0) => fichas(e, j).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Officer'));
prova('U.S.S. Enterprise-A, Free Spirit', '{3}{W}{W} artefato Nave lendário (não criatura sem cargas), resguardo {2}; sem {W}{W} (só um {W}) não conjura', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...T(3, WA)], mao: [[0, EA], A] }); ok(podeConjurar(e, EA)); joga(e, EA); const o = objN(e, 0, EA); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature'), 'Nave lendária'); igual(cor(e, o), 'W'); ok(kw(e, o, 'resguardo'), 'resguardo');
  ok(!podeConjurar(cena({ campo: [[0, PL], ...T(4, WA)], mao: [[0, EA], A] }), EA), 'só um {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], ...T(2, WA)], mao: [[0, EA], A] }), EA), 'só quatro manas');
});
prova('U.S.S. Enterprise-A, Free Spirit', 'ao entrar cria TRÊS fichas Oficial 1/1 vermelhas criatura (só eu as recebo)', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...T(3, WA)], mao: [[0, EA], A] }); joga(e, EA); const f = oficiais(e); igual(f.length, 3, 'três Oficiais'); for (const o of f) { ok(tem(e, o, 'Creature')); igual(pt(e, o), [1, 1]); igual(cor(e, o), 'R', 'vermelhas'); } igual(oficiais(e, 1).length, 0, 'o oponente não ganha');
});
prova('U.S.S. Enterprise-A, Free Spirit', 'Estação: vira outra criatura e põe cargas = poder (Oficial 1 → 1; Serra 4 → 5); só como feitiço; ela mesma não paga; com 5 ainda não é criatura', () => {
  const e = cena({ campo: [[0, EA], [0, GB], [0, SA]], mao: [A] }); estaciona(e, EA, GB); igual(carga(objN(e, 0, EA)), 2); ok(virado(e, GB)); estaciona(e, EA, SA); igual(carga(objN(e, 0, EA)), 6);
  ok(tem(e, objN(e, 0, EA), 'Creature'), 'com 6 é criatura'); const f = cena({ campo: [[0, EA], [0, SA], [0, 'Elvish Mystic']], mao: [A] }); estaciona(f, EA, SA); igual(carga(objN(f, 0, EA)), 4); estaciona(f, EA, 'Elvish Mystic'); igual(carga(objN(f, 0, EA)), 5); ok(!tem(f, objN(f, 0, EA), 'Creature'), '5 não basta');
  ok(semOferta(cena({ campo: [[0, EA]], mao: [A] }), EA), 'sem outra criatura não estaciona');
});
prova('U.S.S. Enterprise-A, Free Spirit', '6+ cargas: criatura artefato 5/5 com voar e vínculo com a vida; com 5 cargas não é nada disso', () => {
  const e = cena({ campo: [[0, EA, { obj: { marc: { charge: 6 } } }]], mao: [A] }); const o = objN(e, 0, EA); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [5, 5]); ok(kw(e, o, 'voar') && kw(e, o, 'vinculoVida'), 'voar e vínculo');
  const f = cena({ campo: [[0, EA, { obj: { marc: { charge: 5 } } }]], mao: [A] }); ok(!tem(f, objN(f, 0, EA), 'Creature') && !kw(f, objN(f, 0, EA), 'voar') && !kw(f, objN(f, 0, EA), 'vinculoVida'), 'cinco não basta');
});
prova('U.S.S. Enterprise-A, Free Spirit', 'ataca no ar com vínculo: 40 → 35 no oponente e eu ganho 5 (40 → 45); o Gigante sem voar não bloqueia', () => {
  const e = cena({ campo: [[0, EA, { obj: { marc: { charge: 6 } } }], [1, HG]], mao: [A] }); ataca(e, [EA], bloqueia); igual(vida(e, 1), 35); igual(vida(e, 0), 45, 'vínculo com a vida');
});

// ───────── Getaway Barrel {3}{R}: ao ir do campo ao cemitério, revela as 13 cartas do topo, põe uma criatura ao acaso no campo, o resto embaixo
const GW = 'Getaway Barrel';
const NA = 'Naturalize';
const destroiBarril = (e: any) => { e.perg = null; M.avancar(e); conj(e, NA); resolveTudo(e, alvoN(e, GW, 0)); };
prova('Getaway Barrel', '{3}{R} artefato; sem {R} não conjura', () => {
  const e = cena({ campo: [[0, MT], ...T(3, WA)], mao: [[0, GW], A] }); ok(podeConjurar(e, GW)); joga(e, GW); ok(tem(e, objN(e, 0, GW), 'Artifact') && !tem(e, objN(e, 0, GW), 'Creature')); ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, GW], A] }), GW), 'sem {R}');
});
prova('Getaway Barrel', 'destruído: uma criatura entre as 13 do topo entra no campo (Urso na 5ª carta); as outras 12 vão para o fundo; a 14ª passa a ser o topo; o Barril vai ao cemitério', () => {
  const e = cena({ campo: [[0, GW], [0, FO], [0, WA]], mao: [[0, NA], A] }); noGrim(e, SA); for (let i = 0; i < 4; i++) noGrim(e, WA); noGrim(e, GB); noGrim(e, SR); for (let i = 0; i < 7; i++) noGrim(e, WA); const g0 = grim(e);
  const sr = e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 2]; destroiBarril(e);
  ok(cemit(e).includes(GW), 'Barril no cemitério'); ok(vivo(e, GB), 'o Urso entrou no campo'); igual(grim(e), g0 - 1, 'só o Urso saiu do grimório'); const topo = e.jogs[0].zonas.grimorio[grim(e) - 1]; igual(e.objs[topo].n, SA, 'a 14ª carta é o novo topo'); ok(e.jogs[0].zonas.grimorio.indexOf(sr) < 13, 'o Sol Ring foi para o fundo');
});
prova('Getaway Barrel', 'a criatura a 14ª posição NÃO conta (só 13 reveladas): nada entra e o grimório fica com o mesmo tamanho', () => {
  const e = cena({ campo: [[0, GW], [0, FO], [0, WA]], mao: [[0, NA], A] }); noGrim(e, GB); for (let i = 0; i < 13; i++) noGrim(e, WA); const g0 = grim(e); destroiBarril(e); ok(!vivo(e, GB), 'o Urso na 14ª não entra'); igual(grim(e), g0, 'tudo voltou ao grimório'); igual(noCampo(e, 0).filter((n: string) => n !== WA && n !== FO).length, 0, 'nada novo no campo');
});
prova('Getaway Barrel', 'só CRIATURA serve (artefato/mágica no topo não entra); com duas criaturas nas 13 entra exatamente UMA ao acaso e a outra vai ao fundo', () => {
  const e = cena({ campo: [[0, GW], [0, FO], [0, WA]], mao: [[0, NA], A] }); noGrim(e, SR); noGrim(e, BO); const g0 = grim(e); destroiBarril(e); ok(!vivo(e, SR) && !vivo(e, BO), 'sem criatura: nada entra'); igual(grim(e), g0);
  const f = cena({ campo: [[0, GW], [0, FO], [0, WA]], mao: [[0, NA], A] }); noGrim(f, GB); noGrim(f, HG); const h0 = grim(f); destroiBarril(f); const n = [GB, HG].filter(c => vivo(f, c)); igual(n.length, 1, 'exatamente uma criatura'); igual(grim(f), h0 - 1, 'a outra voltou ao grimório');
});
prova('Getaway Barrel', 'a criatura que entra pelo Barril entra de verdade (gatilho de entrada dispara: Wall of Omens me faz comprar); exilado (não vai ao cemitério) não dispara', () => {
  const e = cena({ campo: [[0, GW], [0, FO], [0, WA]], mao: [[0, NA], A] }); noGrim(e, 'Wall of Omens'); destroiBarril(e); const m0 = mao(e); ok(vivo(e, 'Wall of Omens'), 'entrou'); igual(m0, 2, 'Naturalize saiu, sobrou a âncora, e o Muro me fez comprar uma');
  const f = cena({ campo: [[0, GW]], mao: [A] }); noGrim(f, GB); const g0 = grim(f); M.mover(f, objN(f, 0, GW).id, 'exilio'); resolveTudo(f); igual(grim(f), g0, 'exílio não é cemitério: nada acontece'); ok(!vivo(f, GB));
});

// ───────── Depose // Deploy: Depose {1}{W/U} instantânea: vira a criatura alvo e compro; Deploy {2}{W}{U} instantânea: dois Thopters 1/1 voadores, depois 1 de vida por criatura minha
const DP = 'Depose';
prova('Depose', 'Depose: {1}{W/U} instantânea; paga com {W} ou com {U} (híbrido); com dois Wastes não conjura; precisa de criatura alvo', () => {
  const e = cena({ campo: [[0, PL], [0, WA], [1, HG]], mao: [[0, DP], A] }); ok(podeConjurar(e, DP)); ok(tem(e, e.objs[e.jogs[0].zonas.mao[0]], 'Instant'), 'instantânea');
  ok(podeConjurar(cena({ campo: [[0, IS], [0, WA], [1, HG]], mao: [[0, DP], A] }), DP), 'com {U}'); ok(!podeConjurar(cena({ campo: [...T(2, WA), [1, HG]], mao: [[0, DP], A] }), DP), 'sem W nem U');
  const f = cena({ campo: [[0, PL], [0, WA]], mao: [[0, DP], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === DP && o.face === 'esq'), 'sem criatura alvo não conjura Depose');
});
prova('Depose', 'Depose: vira a criatura alvo (a do oponente, e também poderia ser a minha) e compro uma carta; a criatura virada não bloqueia', () => {
  const e = cena({ campo: [[0, PL], [0, WA], [1, HG]], mao: [[0, DP], A] }); const g0 = grim(e), m0 = mao(e); jogaFace(e, DP, 'esq', alvoN(e, HG, 1)); ok(virado(e, HG, 1), 'virou'); igual(grim(e), g0 - 1, 'comprei'); igual(mao(e), m0, '−Depose +1'); ok(cemit(e).includes(DP));
  const f = cena({ campo: [[0, PL], [0, WA], [0, GB], [1, HG]], mao: [[0, DP], A] }); joga(f, DP, alvoN(f, GB, 0)); ok(virado(f, GB, 0), 'pode ser a minha');
  const g = cena({ campo: [[0, PL], [0, WA], [0, GB], [1, HG]], mao: [[0, DP], A] }); joga(g, DP, alvoN(g, HG, 1)); ataca(g, [GB], bloqueia); igual(vida(g, 1), 38, 'o Gigante virado não bloqueou');
});
prova('Depose', 'Depose é instantânea: posso conjurá-la no turno do oponente (tem as opções de conjurar quando ele começa o turno)', () => {
  const g = cena({ campo: [[0, PL], [0, WA], [1, HG]], mao: [[0, DP], A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === DP && o.face === 'esq'), 'Depose no turno dele');
});
prova('Depose', 'Deploy: {2}{W}{U} cria DOIS Thopters 1/1 incolores artefato criatura voadores e ganho 1 de vida por criatura minha (Urso + 2 Thopters = 3); sem {U} não conjura', () => {
  const e = cena({ campo: [[0, PL], [0, IS], ...T(2, WA), [0, GB]], mao: [[0, DP], A] }); const v = vida(e, 0); jogaFace(e, DP, 0); const t = fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Thopter')); igual(t.length, 2, 'dois Thopters'); for (const o of t) { ok(tem(e, o, 'Artifact') && tem(e, o, 'Creature'), 'artefato criatura'); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'voar')); igual(cor(e, o), '', 'incolor'); }
  igual(vida(e, 0), v + 3, '1 por criatura: Urso + 2 Thopters (depois de criar)');
  const f = cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, DP], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && o.face === 0), 'sem {U} não conjura Deploy'); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && o.id && f.objs[o.id].n === DP && o.face === 0));
});
prova('Depose', 'Deploy sem outras criaturas: ganho 2 (só os Thopters); criaturas do oponente não contam', () => {
  const e = cena({ campo: [[0, PL], [0, IS], ...T(2, WA), [1, HG], [1, SA]], mao: [[0, DP], A] }); const v = vida(e, 0); jogaFace(e, DP, 0); igual(vida(e, 0), v + 2); igual(vida(e, 1), 40);
});

// ───────── Saprazzan Cove: terreno que entra virado; {T}: marcador de armazenamento; {T}, remover quantos quiser: {U} por marcador
const SCV = 'Saprazzan Cove';
const reservaU = (e: any) => e.jogs[0].reserva.U || 0;
const armaz = (e: any) => marc(objN(e, 0, SCV), 'storage');
const tiraMarcadores = (e: any, quantos: number) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === SCV && o.k === 1 && o.escolha === quantos - 1); };
prova('Saprazzan Cove', 'entra virado (jogar o terreno): não dá mana no turno em que entra; é terreno', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, SCV], A] }); jogaTerreno(e, SCV); const o = objN(e, 0, SCV); ok(tem(e, o, 'Land')); ok(o.virada, 'virado'); igual(armaz(e), 0); ok(semOferta(e, SCV), 'virado: nem a habilidade do marcador');
});
prova('Saprazzan Cove', '{T}: põe um marcador de armazenamento (acumula: 1 → 2 em dois turnos); vira e só desvira no turno seguinte', () => {
  const e = cena({ campo: [[0, SCV]], mao: [A] }); usa(e, SCV, 0); igual(armaz(e), 1); ok(virado(e, SCV)); ok(semOferta(e, SCV), 'virado não repete');
  proximoTurno(e); ok(!virado(e, SCV), 'desvirou'); usa(e, SCV, 0); igual(armaz(e), 2, 'acumulou');
});
prova('Saprazzan Cove', '{T}, remover QUALQUER número de marcadores: {U} por marcador removido (3 marcadores: tirar 2 dá UU e fica 1; tirar 3 dá UUU e fica 0)', () => {
  const e = cena({ campo: [[0, SCV, { obj: { marc: { storage: 3 } } }]], mao: [A] }); tiraMarcadores(e, 2); igual(reservaU(e), 2, 'UU'); igual(armaz(e), 1); ok(virado(e, SCV), 'vira');
  const f = cena({ campo: [[0, SCV, { obj: { marc: { storage: 3 } } }]], mao: [A] }); tiraMarcadores(f, 3); igual(reservaU(f), 3, 'UUU'); igual(armaz(f), 0);
  const g = cena({ campo: [[0, SCV, { obj: { marc: { storage: 3 } } }]], mao: [A] }); tiraMarcadores(g, 1); igual(reservaU(g), 1); igual(armaz(g), 2);
});
prova('Saprazzan Cove', 'a mana é só {U} (nunca outra cor) e serve para pagar: três marcadores pagam Divination ({2}{U}) sozinhos; zero marcadores não oferecem a segunda habilidade', () => {
  const e = cena({ campo: [[0, SCV, { obj: { marc: { storage: 3 } } }]], mao: [[0, 'Divination'], A] }); tiraMarcadores(e, 3); const r = e.jogs[0].reserva; igual(Object.keys(r).filter((k: string) => (r as any)[k] > 0), ['U'], 'só U');
  const f = cena({ campo: [[0, SCV]], mao: [A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'mana' && f.objs[o.id].n === SCV && o.k === 1), 'sem marcador não oferece');
});

// ───────── U.S.S. Discovery, at Black Alert {3}{G}{G}: ao entrar ou atacar, descobrir 5; Estação; 6+: 5/5 voar
const UD = 'U.S.S. Discovery, at Black Alert';
const IT = 'Inferno Titan';
const topo = (e: any, ...nomes: string[]) => { const g = e.jogs[0].zonas.grimorio; const ids: number[] = []; nomes.forEach((n, i) => { const id = g[g.length - 1 - i]; e.objs[id].n = n; ids.push(id); }); return ids; };
const cast = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const naMaoDescoberta = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'mao') : -1;
prova('U.S.S. Discovery, at Black Alert', '{3}{G}{G} artefato Nave lendário (não criatura); sem {G}{G} não conjura', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, UD], A] }); ok(podeConjurar(e, UD)); joga(e, UD, ou(cast, sim, nao)); const o = objN(e, 0, UD); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature'), 'Nave lendária'); igual(cor(e, o), 'G');
  ok(!podeConjurar(cena({ campo: [[0, FO], ...T(4, WA)], mao: [[0, UD], A] }), UD), 'só um {G}');
});
prova('U.S.S. Discovery, at Black Alert', 'ao entrar: descobrir 5 — conjurar de graça a primeira carta não terreno de valor ≤ 5 (Hill Giant, valor 3); o terreno acima dela é exilado e vai ao fundo', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, UD], A] }); const [fo, hg] = topo(e, 'Forest', HG); const g0 = grim(e); joga(e, UD, cast); igual(e.objs[hg].zona, 'campo', 'o Gigante entrou de graça'); igual(e.objs[fo].zona, 'grimorio', 'a Floresta voltou para baixo'); ok(e.jogs[0].zonas.grimorio.indexOf(fo) < 3, 'no fundo'); igual(grim(e), g0 - 1, 'só o Gigante saiu do grimório; a Floresta voltou');
});
prova('U.S.S. Discovery, at Black Alert', 'descobrir: escolher a mão leva o Gigante à mão em vez de conjurar; valor 5 exato (Serra Angel) é aceito', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, UD], A] }); const [hg] = topo(e, HG); joga(e, UD, naMaoDescoberta); igual(e.objs[hg].zona, 'mao', 'na mão');
  const f = cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, UD], A] }); const [sa] = topo(f, SA); joga(f, UD, cast); igual(f.objs[sa].zona, 'campo', 'valor 5 serve');
});
prova('U.S.S. Discovery, at Black Alert', 'descobrir 5 pula carta de valor 6 (Inferno Titan vai ao fundo) e acha a de valor ≤ 5 logo abaixo (Urso)', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, UD], A] }); const [ti, gb] = topo(e, IT, GB); joga(e, UD, cast); igual(e.objs[gb].zona, 'campo', 'o Urso entrou'); igual(e.objs[ti].zona, 'grimorio', 'o Titã voltou ao grimório (fundo)'); ok(e.jogs[0].zonas.grimorio.indexOf(ti) < 3, 'no fundo');
});
prova('U.S.S. Discovery, at Black Alert', 'Estação: Serra Angel (4) + Urso (2) = 6 cargas → vira criatura artefato 5/5 com voar; com 5 não; só como feitiço', () => {
  const e = cena({ campo: [[0, UD], [0, GB], [0, SA]], mao: [A] }); estaciona(e, UD, GB); igual(carga(objN(e, 0, UD)), 2); ok(!tem(e, objN(e, 0, UD), 'Creature')); estaciona(e, UD, SA); igual(carga(objN(e, 0, UD)), 6); const o = objN(e, 0, UD); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [5, 5]); ok(kw(e, o, 'voar'));
  const f = cena({ campo: [[0, UD, { obj: { marc: { charge: 5 } } }]], mao: [A] }); ok(!tem(f, objN(f, 0, UD), 'Creature') && !kw(f, objN(f, 0, UD), 'voar'), 'cinco não basta'); ok(semOferta(cena({ campo: [[0, UD]], mao: [A] }), UD), 'sem criatura não estaciona');
});
prova('U.S.S. Discovery, at Black Alert', 'ao ATACAR (com 6+ cargas, criatura voadora 5/5): descobrir 5 outra vez (Hill Giant entra de graça) e o dano de 5 passa no ar (40 → 35)', () => {
  const e = cena({ campo: [[0, UD, { obj: { marc: { charge: 6 } } }], [1, HG]], mao: [A] }); const [hg] = topo(e, SA); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, UD)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(cast, bloqueia)); igual(e.objs[hg].zona, 'campo', 'descobriu ao atacar'); igual(vida(e, 1), 35);
});

// ───────── Orzhova, the Church of Deals: terreno; {T}: {C}; {3}{W}{B},{T}: o jogador alvo perde 1 e eu ganho 1
const OZ = 'Orzhova, the Church of Deals';
const manaTerreno = (e: any, n: string, k = 0) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === n && o.k === k); };
prova('Orzhova, the Church of Deals', 'terreno que entra desvirado: {T}: {C} (incolor, nunca W/B)', () => {
  const e = cena({ campo: [[0, OZ]], mao: [A] }); ok(tem(e, objN(e, 0, OZ), 'Land')); manaTerreno(e, OZ); igual(e.jogs[0].reserva.C, 1, 'uma {C}'); igual((e.jogs[0].reserva.W || 0) + (e.jogs[0].reserva.B || 0), 0); ok(virado(e, OZ));
  const f = cena({ campo: [], mao: [[0, OZ], A] }); jogaTerreno(f, OZ); ok(!objN(f, 0, OZ).virada, 'entra desvirado');
});
prova('Orzhova, the Church of Deals', '{3}{W}{B},{T}: o jogador alvo (oponente) perde 1 e eu ganho 1 (40 → 39 e 40 → 41); precisa de OUTROS cinco terrenos (ela vira como custo)', () => {
  const e = cena({ campo: [[0, OZ], [0, PL], [0, SW], ...T(3, WA)], mao: [A] }); usa(e, OZ, 0, alvoJ(1)); igual(vida(e, 1), 39); igual(vida(e, 0), 41); ok(virado(e, OZ));
  ok(semOferta(cena({ campo: [[0, OZ], [0, PL], [0, SW], ...T(2, WA)], mao: [A] }), OZ), 'com 4 outros terrenos a própria Orzhova não paga o custo: virar é custo');
  ok(semOferta(cena({ campo: [[0, OZ], [0, PL], ...T(4, WA)], mao: [A] }), OZ), 'sem {B}'); ok(semOferta(cena({ campo: [[0, OZ], [0, SW], ...T(4, WA)], mao: [A] }), OZ), 'sem {W}');
});
prova('Orzhova, the Church of Deals', 'o alvo pode ser eu mesmo (perco 1 e ganho 1: fico em 40); instantânea (habilidade): vale no turno do oponente', () => {
  const e = cena({ campo: [[0, OZ], [0, PL], [0, SW], ...T(3, WA)], mao: [A] }); usa(e, OZ, 0, alvoJ(0)); igual(vida(e, 0), 40, 'perde 1 e ganha 1');
  const g = cena({ campo: [[0, OZ], [0, PL], [0, SW], ...T(3, WA)], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === OZ), 'posso no turno dele');
});

// ───────── Meltstrider's Gear {G}: ao entrar anexa a uma criatura minha; +2/+1 e alcance; Equipar {5}
const MG = "Meltstrider's Gear";
prova("Meltstrider's Gear", '{G} artefato Equipamento; sem {G} não conjura', () => {
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, MG], A] }); ok(podeConjurar(e, MG)); joga(e, MG); const o = objN(e, 0, MG); ok(tem(e, o, 'Artifact') && tem(e, o, 'Equipment') && !tem(e, o, 'Creature')); ok(!podeConjurar(cena({ campo: [...T(1, WA), [0, GB]], mao: [[0, MG], A] }), MG), 'sem {G}');
});
prova("Meltstrider's Gear", 'ao entrar se anexa a uma criatura MINHA (alvo): Urso 2/2 → 4/3 com alcance; o Gigante do oponente não é alvo', () => {
  const e = cena({ campo: [[0, FO], [0, GB], [0, EM], [1, HG]], mao: [[0, MG], A] }); ok(!kw(e, objN(e, 0, GB), 'alcance')); e.perg = null; M.avancar(e); conj(e, MG); ok(e.perg.tipo === 'alvo', 'pede alvo'); ok(!e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === HG), 'sem a criatura do oponente'); resolveTudo(e, alvoN(e, GB, 0));
  const g = objN(e, 0, GB); igual(pt(e, g), [4, 3]); ok(kw(e, g, 'alcance'), 'alcance'); igual(pt(e, objN(e, 0, EM)), [1, 1], 'o outro não ganha nada');
});
prova("Meltstrider's Gear", 'sem criatura minha (só a do oponente) entra sem anexar a ninguém e o Gigante do oponente nada ganha', () => {
  const e = cena({ campo: [[0, FO], [1, HG]], mao: [[0, MG], A] }); joga(e, MG); ok(vivo(e, MG)); igual(pt(e, objN(e, 1, HG)), [3, 3]); ok(!kw(e, objN(e, 1, HG), 'alcance'));
});
prova("Meltstrider's Gear", 'Equipar {5}: troca de criatura (a antiga volta a 2/2 sem alcance; o Gigante vira 5/4 com alcance); com 4 manas não equipa', () => {
  const e = cena({ campo: [[0, MG], ...T(5, WA), [0, GB], [0, HG]], mao: [A] }); equipa(e, MG, GB); igual(pt(e, objN(e, 0, GB)), [4, 3]); e.jogs[0].zonas.mao.length = 0; for (const id of e.campo) { const o = e.objs[id]; if (o.n === WA) o.virada = false; } equipa(e, MG, HG);
  igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'alcance')); igual(pt(e, objN(e, 0, HG)), [5, 4]); ok(kw(e, objN(e, 0, HG), 'alcance'));
  ok(semOferta(cena({ campo: [[0, MG], ...T(4, WA), [0, GB]], mao: [A] }), MG), 'quatro manas não bastam');
});

// ───────── Tundra Tank {2}{B} Veículo 4/4: Dobra de fogo 1; ao entrar, uma criatura minha ganha indestrutível até o fim do turno; Tripular 1
const TT = 'Tundra Tank';
const tripula = (e: any, nome: string, ...quem: string[]) => { e.perg = null; M.avancar(e); ativa(e, nome, 0); resolveTudo(e, (p: any) => p.tipo === 'tripular' || p.tipo === 'custo' ? p.ops.findIndex((o: any) => quem.includes(e.objs[o.id]?.n)) : -1); };
prova('Tundra Tank', '{2}{B} artefato Veículo (não é criatura sem tripular); sem {B} não conjura', () => {
  const e = cena({ campo: [[0, SW], ...T(2, WA), [0, GB]], mao: [[0, TT], A] }); ok(podeConjurar(e, TT)); joga(e, TT, alvoN(e, GB, 0)); const o = objN(e, 0, TT); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle') && !tem(e, o, 'Creature'), 'Veículo'); igual(cor(e, o), 'B'); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, TT], A] }), TT), 'sem {B}');
});
prova('Tundra Tank', 'ao entrar: a criatura MINHA alvo ganha indestrutível até o fim do turno (some no turno seguinte); a do oponente não é alvo', () => {
  const e = cena({ campo: [[0, SW], ...T(2, WA), [0, GB], [0, EM], [1, HG]], mao: [[0, TT], A] }); e.perg = null; M.avancar(e); conj(e, TT); ok(e.perg.tipo === 'alvo'); ok(!e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === HG), 'sem a do oponente'); resolveTudo(e, alvoN(e, GB, 0));
  ok(kw(e, objN(e, 0, GB), 'indestrutivel'), 'Urso indestrutível'); ok(!kw(e, objN(e, 0, EM), 'indestrutivel'), 'o outro não'); proximoTurno(e); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'), 'só até o fim do turno');
});
prova('Tundra Tank', 'sem criatura minha entra sem alvo e sem erro', () => {
  const e = cena({ campo: [[0, SW], ...T(2, WA)], mao: [[0, TT], A] }); joga(e, TT); ok(vivo(e, TT));
});
prova('Tundra Tank', 'Tripular 1: o Urso (poder 2) vira o Veículo criatura artefato 4/4 até o fim do turno; poder total 0 (criatura sem poder) não tripula; some no turno seguinte', () => {
  const e = cena({ campo: [[0, TT], [0, GB]], mao: [A] }); ok(!tem(e, objN(e, 0, TT), 'Creature')); tripula(e, TT, GB); const o = objN(e, 0, TT); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact') && tem(e, o, 'Vehicle'), 'criatura artefato'); igual(pt(e, o), [4, 4]); ok(virado(e, GB), 'o Urso virou'); proximoTurno(e); ok(!tem(e, objN(e, 0, TT), 'Creature'), 'só até o fim do turno');
  ok(semOferta(cena({ campo: [[0, TT]], mao: [A] }), TT), 'sem criaturas não tripula');
});
prova('Tundra Tank', 'Dobra de fogo 1: ao atacar tripulado, adiciona {R} que dura até o fim do combate (ainda está na reserva na hora do bloqueio) e some depois; causa 4 (40 → 36)', () => {
  const e = cena({ campo: [[0, TT], [0, GB], [1, HG]], mao: [A] }); tripula(e, TT, GB); let r = -1; ataca(e, [TT], (p: any) => { if (p.tipo === 'bloquear') r = e.jogs[0].reserva.R || 0; return semBloqueio()(p); }); igual(r, 1, 'um {R} durante o combate'); igual(vida(e, 1), 36); igual(e.jogs[0].reserva.R || 0, 0, 'o {R} acabou com o combate');
});

// ───────── Heart of Ramos {3}: {T}: {R}; Sacrifique este artefato: {R}
const HR = 'Heart of Ramos';
const manaEsc = (e: any, n: string) => manaTerreno(e, n, 1);
prova('Heart of Ramos', '{3} artefato; {T}: adiciona {R} (só {R})', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, HR], A] }); ok(podeConjurar(e, HR)); joga(e, HR); ok(tem(e, objN(e, 0, HR), 'Artifact')); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, HR], A] }), HR), 'dois manas não');
  const f = cena({ campo: [[0, HR]], mao: [A] }); manaTerreno(f, HR); igual(f.jogs[0].reserva.R, 1, '{R}'); igual(['W', 'U', 'B', 'G', 'C'].reduce((s, c) => s + (f.jogs[0].reserva[c] || 0), 0), 0, 'só vermelha'); ok(virado(f, HR));
});
prova('Heart of Ramos', 'Sacrifique: {R} também (mesmo desvirado), e o Coração vai ao cemitério', () => {
  const e = cena({ campo: [[0, HR]], mao: [A] }); manaEsc(e, HR); igual(e.jogs[0].reserva.R, 1, '{R}'); ok(!vivo(e, HR), 'sacrificado'); ok(cemit(e).includes(HR));
});
prova('Heart of Ramos', 'dá para virar E sacrificar no mesmo turno: duas {R} no total; virado ainda pode ser sacrificado', () => {
  const e = cena({ campo: [[0, HR]], mao: [A] }); manaTerreno(e, HR); igual(e.jogs[0].reserva.R, 1); manaEsc(e, HR); igual(e.jogs[0].reserva.R, 2, 'RR'); ok(!vivo(e, HR));
  const f = cena({ campo: [[0, HR, { virada: true }]], mao: [A] }); manaEsc(f, HR); igual(f.jogs[0].reserva.R, 1, 'virado: o sacrifício não precisa virar');
});

// ───────── Ogre's Cleaver {2} Equipamento: +5/+0; Equipar {5}
const OC = "Ogre's Cleaver";
prova("Ogre's Cleaver", '{2} artefato Equipamento; sem dois manas não conjura', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, OC], A] }); ok(podeConjurar(e, OC)); joga(e, OC); const o = objN(e, 0, OC); ok(tem(e, o, 'Artifact') && tem(e, o, 'Equipment') && !tem(e, o, 'Creature')); ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, OC], A] }), OC));
});
prova("Ogre's Cleaver", 'Equipar {5}: +5/+0 (Urso 2/2 → 7/2), a resistência não muda; com quatro manas não equipa', () => {
  const e = cena({ campo: [[0, OC], ...T(5, WA), [0, GB]], mao: [A] }); equipa(e, OC, GB); igual(pt(e, objN(e, 0, GB)), [7, 2]); ok(!kw(e, objN(e, 0, GB), 'pressa'));
  ok(semOferta(cena({ campo: [[0, OC], ...T(4, WA), [0, GB]], mao: [A] }), OC), 'quatro manas');
});
prova("Ogre's Cleaver", 'ataca com 7 de poder (40 → 33); bloqueado pela Serra Angel 4/4: a mata (7 ≥ 4) e o Urso 7/2 morre (4 de dano)', () => {
  const e = cena({ campo: [[0, OC], ...T(5, WA), [0, GB]], mao: [A] }); equipa(e, OC, GB); ataca(e, [GB]); igual(vida(e, 1), 33);
  const f = cena({ campo: [[0, OC], ...T(5, WA), [0, GB], [1, SA]], mao: [A] }); equipa(f, OC, GB); ataca(f, [GB], bloqueia); ok(!vivo(f, SA, 1), 'a Serra morreu'); ok(!vivo(f, GB, 0), 'o Urso morreu'); igual(vida(f, 1), 40); ok(vivo(f, OC), 'o Cutelo fica');
});

// ───────── White Knight {W}{W} 2/2: ataque primeiro; proteção contra preto
const WK = 'White Knight';
prova('White Knight', '{W}{W} criatura Humano Cavaleiro 2/2 com ataque primeiro e proteção contra preto; com só um {W} não conjura', () => {
  const e = cena({ campo: [[0, PL], [0, PL]], mao: [[0, WK], A] }); ok(podeConjurar(e, WK)); joga(e, WK); const o = objN(e, 0, WK); ok(tem(e, o, 'Creature') && tem(e, o, 'Human') && tem(e, o, 'Knight')); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'primeiroAtaque'), 'ataque primeiro');
  ok(!podeConjurar(cena({ campo: [[0, PL], ...T(1, WA)], mao: [[0, WK], A] }), WK), 'só um {W}');
});
prova('White Knight', 'ataque primeiro: bloqueado pelo Urso 2/2, o Cavaleiro o mata antes do dano e sai ileso', () => {
  const e = cena({ campo: [[0, WK], [1, GB]], mao: [A] }); ataca(e, [WK], bloqueia); ok(!vivo(e, GB, 1), 'Urso morreu'); ok(vivo(e, WK), 'Cavaleiro vivo'); igual(objN(e, 0, WK).dano, 0, 'sem dano'); igual(vida(e, 1), 40);
});
prova('White Knight', 'não pode ser bloqueado por criatura PRETA (Obliterator sozinho: passa 40 → 38); criatura não preta (Urso) bloqueia', () => {
  const e = cena({ campo: [[0, WK], [1, 'Typhoid Rats']], mao: [A] }); ataca(e, [WK], bloqueia); igual(vida(e, 1), 38, 'o Rato preto não bloqueia'); ok(vivo(e, 'Typhoid Rats', 1));
  const f = cena({ campo: [[0, WK], [1, GB]], mao: [A] }); ataca(f, [WK], bloqueia); igual(vida(f, 1), 40, 'o Urso verde bloqueou');
});
prova('White Knight', 'não pode ser alvo de mágica PRETA (Go for the Throat com Urso e Cavaleiro meus: mesmo mandando mirar o Cavaleiro, o alvo é o Urso, que morre); mágica de outra cor mira (Lightning Bolt)', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, WK], [0, GB]], mao: [[0, 'Go for the Throat'], A] }); joga(e, 'Go for the Throat', alvoN(e, WK, 0)); ok(vivo(e, WK), 'o Cavaleiro não foi alvo'); ok(!vivo(e, GB), 'o Urso foi o alvo'); ok(cemit(e).includes(GB));
  const f = cena({ campo: [[0, MT], [0, WK]], mao: [[0, BO], A] }); f.perg = null; M.avancar(f); conj(f, BO); ok(f.perg.ops.some((o: any) => o.o !== undefined && f.objs[o.o].n === WK), 'a vermelha mira o Cavaleiro');
});
prova('White Knight', 'não pode ser encantado por Aura PRETA (Withercrown: mandando encantar o Cavaleiro, entra no Urso — poder base 0 — e o Cavaleiro segue 2/2)', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [0, WK], [0, GB]], mao: [[0, 'Withercrown'], A] }); joga(e, 'Withercrown', alvoN(e, WK, 0)); igual(pt(e, objN(e, 0, WK)), [2, 2], 'Cavaleiro intacto'); igual(M.poder(e, objN(e, 0, GB)), 0, 'o Urso foi encantado');
});
prova('White Knight', 'dano de fonte PRETA é prevenido: Rato Tifoide 4/4 (contadores) com toque mortífero bloqueado pelo Cavaleiro não o mata (e o dano do Cavaleiro de ataque primeiro não mata o Rato)', () => {
  const e = cena({ campo: [[0, 'Typhoid Rats', { obj: { marc: { '+1/+1': 3 } } }], [1, WK]], mao: [A] }); ataca(e, [ 'Typhoid Rats' ], bloqueia); ok(vivo(e, WK, 1), 'o Cavaleiro sobreviveu ao toque mortífero preto'); igual(objN(e, 1, WK).dano, 0, 'dano prevenido'); ok(vivo(e, 'Typhoid Rats', 0), 'o Rato 4/4 aguenta 2 de ataque primeiro');
});

// ───────── Turntimber Grove: entra virado; ao entrar, a criatura alvo ganha +1/+1 até o fim do turno; {T}: {G}
const TG = 'Turntimber Grove';
prova('Turntimber Grove', 'terreno que entra virado; ao entrar, a criatura alvo (qualquer uma) ganha +1/+1 até o fim do turno (Urso 3/3; Gigante do oponente 4/4); some no turno seguinte', () => {
  const e = cena({ campo: [[0, GB], [1, HG]], mao: [[0, TG], A] }); jogaTerreno(e, TG, alvoN(e, GB, 0)); ok(tem(e, objN(e, 0, TG), 'Land')); ok(virado(e, TG), 'entra virado'); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 1, HG)), [3, 3]);
  const f = cena({ campo: [[0, GB], [1, HG]], mao: [[0, TG], A] }); jogaTerreno(f, TG, alvoN(f, HG, 1)); igual(pt(f, objN(f, 1, HG)), [4, 4], 'pode ser a do oponente'); igual(pt(f, objN(f, 0, GB)), [2, 2]);
  proximoTurno(e); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o bônus acabou');
});
prova('Turntimber Grove', 'sem criaturas entra sem alvo e sem erro; desvirada dá {G}', () => {
  const e = cena({ campo: [], mao: [[0, TG], A] }); jogaTerreno(e, TG); ok(vivo(e, TG)); const f = cena({ campo: [[0, TG]], mao: [A] }); manaTerreno(f, TG); igual(f.jogs[0].reserva.G, 1);
});

// ───────── Thrash // Threat: Thrash {R/G}{R/G} instantânea: a criatura minha alvo causa dano = seu poder a criatura ou Planeswalker que não controlo; Threat {2}{R}{G} feitiço: Fera 4/4 vermelha e verde com atropelar
const TH = 'Thrash';
const ts = (p: any) => p.tipo === 'alvo';
prova('Thrash', 'Thrash: híbrido {R/G}{R/G} (RR, GG ou RG pagam; dois Wastes não); precisa de criatura minha e de criatura/Planeswalker do oponente', () => {
  const mk = (terr: any[]) => cena({ campo: [...terr, [0, HG], [1, GB]], mao: [[0, TH], A] });
  ok(podeConjurar(mk([[0, MT], [0, MT]]), TH), 'RR'); ok(podeConjurar(mk([[0, FO], [0, FO]]), TH), 'GG'); ok(podeConjurar(mk([[0, MT], [0, FO]]), TH), 'RG'); ok(!podeConjurar(mk(T(2, WA)), TH), 'sem R nem G');
  const f = cena({ campo: [[0, MT], [0, MT], [1, GB]], mao: [[0, TH], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === TH && o.face === 'esq'), 'sem criatura minha não conjura'); const g = cena({ campo: [[0, MT], [0, MT], [0, HG]], mao: [[0, TH], A] }); g.perg = null; M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === TH && o.face === 'esq'), 'sem alvo do oponente não conjura');
});
prova('Thrash', 'o Gigante (poder 3) dá 3 de dano ao Urso do oponente (morre) e NÃO leva dano de volta; contra a Serra Angel (4 de resistência) só marca 3', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, HG], [1, GB]], mao: [[0, TH], A] }); jogaFace(e, TH, 'esq', ou(alvoN(e, HG, 0), alvoN(e, GB, 1))); ok(!vivo(e, GB, 1), 'o Urso morreu'); igual(objN(e, 0, HG).dano, 0, 'a mordida é de mão única'); ok(cemit(e, 1).includes(GB));
  const f = cena({ campo: [[0, MT], [0, MT], [0, HG], [1, SA]], mao: [[0, TH], A] }); jogaFace(f, TH, 'esq', ou(alvoN(f, HG, 0), alvoN(f, SA, 1))); ok(vivo(f, SA, 1)); igual(objN(f, 1, SA).dano, 3);
});
prova('Thrash', 'o dano é igual ao PODER de quem morde: Serra Angel (4) mata a Serra do oponente (4 de resistência); Urso com um contador +1/+1 (3/3) marca 3 na Serra do oponente', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, SA], [1, SA]], mao: [[0, TH], A] }); jogaFace(e, TH, 'esq', ou(alvoN(e, SA, 0), alvoN(e, SA, 1))); ok(!vivo(e, SA, 1), 'a Serra do oponente morreu'); ok(vivo(e, SA, 0), 'a minha fica');
  const f = cena({ campo: [[0, MT], [0, MT], [0, GB, { obj: { marc: { '+1/+1': 1 } } }], [1, SA]], mao: [[0, TH], A] }); jogaFace(f, TH, 'esq', ou(alvoN(f, GB, 0), alvoN(f, SA, 1))); igual(objN(f, 1, SA).dano, 3, 'Urso 3/3: 3 de dano'); ok(vivo(f, SA, 1));
});
prova('Thrash', 'também mira Planeswalker do oponente: o Gigante tira 3 de lealdade (5 → 2); o primeiro alvo só pode ser criatura minha e o segundo só do oponente', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, HG], [0, GB], [1, 'Jace, the Mind Sculptor', { obj: { marc: { loyalty: 5 } } }], [1, EM]], mao: [[0, TH], A] }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === TH && o.face === 'esq');
  ok(e.perg.tipo === 'alvo'); const n1 = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n + e.objs[o.o].ctrl); ok(n1.every((x: string) => x.endsWith('0')) && n1.length >= 2, 'o primeiro alvo é só meu: ' + n1.join()); respE(e, (o: any) => o.o !== undefined && e.objs[o.o].n === HG);
  ok(e.perg.tipo === 'alvo'); const n2 = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n + e.objs[o.o].ctrl); ok(n2.every((x: string) => x.endsWith('1')) && n2.length === 2, 'o segundo alvo é só do oponente (criatura ou Planeswalker): ' + n2.join()); respE(e, (o: any) => o.o !== undefined && e.objs[o.o].n === 'Jace, the Mind Sculptor'); resolveTudo(e); igual(lo(e, 'Jace, the Mind Sculptor', 1), 2);
});
prova('Thrash', 'Thrash é instantânea (vale no turno do oponente) e Threat é feitiço (não)', () => {
  const g = cena({ campo: [[0, MT], [0, FO], ...T(2, WA), [0, HG], [1, GB]], mao: [[0, TH], A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); const fs = M.opcoesPrioridade(g, 0).filter((o: any) => o.a === 'conjurar' && g.objs[o.id].n === TH).map((o: any) => o.face); ok(fs.includes('esq'), 'Thrash no turno dele'); ok(!fs.includes(0), 'Threat não');
});
prova('Thrash', 'Threat: {2}{R}{G} cria uma Fera 4/4 vermelha e verde com atropelar (ficha); sem {G} (ou sem {R}) não conjura', () => {
  const e = cena({ campo: [[0, MT], [0, FO], ...T(2, WA)], mao: [[0, TH], A] }); jogaFace(e, TH, 0); const f = fichas(e); igual(f.length, 1); ok(tem(e, f[0], 'Beast') && tem(e, f[0], 'Creature'), 'Fera'); igual(pt(e, f[0]), [4, 4]); ok(kw(e, f[0], 'atropelar'), 'atropelar'); ok(cor(e, f[0]).includes('R') && cor(e, f[0]).includes('G'), 'vermelha e verde');
  for (const terr of [[[0, MT], ...T(3, WA)], [[0, FO], ...T(3, WA)]]) { const g = cena({ campo: terr, mao: [[0, TH], A] }); g.perg = null; M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'conjurar' && o.face === 0), 'falta cor'); }
});

// ───────── Status // Statue: Status {B/G} instantânea: criatura alvo +1/+1 e toque mortífero até o fim do turno; Statue {2}{B}{G}: destrói artefato, criatura ou encantamento
const ST = 'Status';
prova('Status', 'Status: híbrido {B/G} (um Swamp ou um Forest pagam; Wastes não); a criatura alvo vira +1/+1 (Urso 3/3) com toque mortífero até o fim do turno', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, GB]], mao: [[0, ST], A] }), ST), 'com {B}'); ok(podeConjurar(cena({ campo: [[0, FO], [0, GB]], mao: [[0, ST], A] }), ST), 'com {G}'); ok(!podeConjurar(cena({ campo: [[0, WA], [0, GB]], mao: [[0, ST], A] }), ST), 'sem B nem G');
  const e = cena({ campo: [[0, SW], [0, GB]], mao: [[0, ST], A] }); jogaFace(e, ST, 'esq'); const g = objN(e, 0, GB); igual(pt(e, g), [3, 3]); ok(kw(e, g, 'toqueMortifero'), 'toque mortífero'); proximoTurno(e); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou'); ok(!kw(e, objN(e, 0, GB), 'toqueMortifero'));
});
prova('Status', 'o toque mortífero vale: o Urso 3/3 que ataca e é bloqueado pela Serra Angel 4/4 a mata (e morre com 4 de dano)', () => {
  const e = cena({ campo: [[0, SW], [0, GB], [1, SA]], mao: [[0, ST], A] }); jogaFace(e, ST, 'esq', alvoN(e, GB, 0)); ataca(e, [GB], bloqueia); ok(!vivo(e, SA, 1), 'a Serra morreu pelo toque mortífero'); ok(!vivo(e, GB, 0), 'o Urso 3/3 morreu com 4 de dano');
});
prova('Status', 'Status serve também em criatura do oponente e é instantânea (turno dele)', () => {
  const e = cena({ campo: [[0, SW], [1, HG]], mao: [[0, ST], A] }); jogaFace(e, ST, 'esq', alvoN(e, HG, 1)); igual(pt(e, objN(e, 1, HG)), [4, 4]); ok(kw(e, objN(e, 1, HG), 'toqueMortifero'));
  const g = cena({ campo: [[0, SW], [0, GB]], mao: [[0, ST], A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === ST), 'no turno dele');
});
prova('Status', 'Statue: {2}{B}{G} instantânea destrói criatura, artefato ou encantamento (mas não terreno); sem {B} ou sem {G} não conjura', () => {
  for (const alvo of [HG, SR, 'Dread Presence']) { const e = cena({ campo: [[0, SW], [0, FO], ...T(2, WA), [1, alvo]], mao: [[0, ST], A] }); jogaFace(e, ST, 0, alvoN(e, alvo, 1)); ok(!vivo(e, alvo, 1), alvo + ' destruído'); ok(cemit(e, 1).includes(alvo)); }
  const t = cena({ campo: [[0, SW], [0, FO], ...T(2, WA), [1, FO]], mao: [[0, ST], A]}); t.perg = null; M.avancar(t); ok(!t.perg.ops.some((o: any) => o.a === 'conjurar' && o.face === 0), 'nenhum alvo legal (só terreno)');
  for (const terr of [[[0, SW], ...T(3, WA)], [[0, FO], ...T(3, WA)]]) { const g = cena({ campo: [...terr, [1, HG]], mao: [[0, ST], A] }); g.perg = null; M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'conjurar' && o.face === 0), 'falta cor'); }
});

// ───────── Invasion of Ulgrotha {4}{B} Batalha Cerco (defesa 5): ao entrar, 3 de dano a qualquer outro alvo e +3 de vida; derrotada: Grandmother Ravi Sengir 3/3 voar
const defesaDe = (e: any, n: string) => marc(objN(e, 0, n), 'defense');
const IU = 'Invasion of Ulgrotha', RS = 'Grandmother Ravi Sengir';
const atacaBatalha = (e: any, quem: string[], n: string) => { forte(e); ate(e, 'atacar'); for (const q of quem) atacaCom(e, objN(e, 0, q), { o: objN(e, 0, n).id }); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(semBloqueio(), sim)); };
prova('Invasion of Ulgrotha', '{4}{B} batalha Cerco (não criatura), defesa 5, o oponente a protege; sem {B} não conjura', () => {
  const e = cena({ campo: [[0, SW], ...T(4, WA)], mao: [[0, IU], A] }); ok(podeConjurar(e, IU)); joga(e, IU, alvoJ(1)); const b = objN(e, 0, IU); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'Batalha Cerco'); igual(defesaDe(e, IU), 5, 'defesa 5'); igual(b.protetor, 1, 'o oponente protege'); igual(cor(e, b), 'B');
  ok(!podeConjurar(cena({ campo: T(5, WA), mao: [[0, IU], A] }), IU), 'sem {B}');
});
prova('Invasion of Ulgrotha', 'ao entrar: 3 de dano a qualquer outro alvo — o oponente (40 → 37) — e eu ganho 3 (40 → 43)', () => {
  const e = cena({ campo: [[0, SW], ...T(4, WA)], mao: [[0, IU], A] }); joga(e, IU, alvoJ(1)); igual(vida(e, 1), 37); igual(vida(e, 0), 43);
});
prova('Invasion of Ulgrotha', 'o alvo pode ser criatura (o Gigante 3/3 do oponente morre; a Serra 4/4 sobrevive com 3 de dano) e eu ainda ganho 3; jogadores e criaturas são alvos legais', () => {
  const e = cena({ campo: [[0, SW], ...T(4, WA), [1, HG]], mao: [[0, IU], A] }); joga(e, IU, alvoN(e, HG, 1)); ok(!vivo(e, HG, 1), 'o Gigante morreu'); igual(vida(e, 0), 43); igual(vida(e, 1), 40);
  const f = cena({ campo: [[0, SW], ...T(4, WA), [1, SA]], mao: [[0, IU], A] }); joga(f, IU, alvoN(f, SA, 1)); ok(vivo(f, SA, 1)); igual(objN(f, 1, SA).dano, 3);
  const g = cena({ campo: [[0, SW], ...T(4, WA), [1, SA]], mao: [[0, IU], A] }); g.perg = null; M.avancar(g); conj(g, IU); ok(g.perg.tipo === 'alvo'); ok(g.perg.ops.some((o: any) => o.jog === 0) && g.perg.ops.some((o: any) => o.jog === 1), 'jogadores são alvos');
});
reprovada('Invasion of Ulgrotha', '"any OTHER target": a própria Batalha não pode ser o alvo dos 3 de dano', 'a lista de alvos do gatilho de entrada inclui a própria Invasion of Ulgrotha (alvo "qualquerAlvo" sem excluir a fonte)', () => {
  const g = cena({ campo: [[0, SW], ...T(4, WA), [1, SA]], mao: [[0, IU], A] }); g.perg = null; M.avancar(g); conj(g, IU); ok(g.perg.tipo === 'alvo'); ok(!g.perg.ops.some((o: any) => o.o !== undefined && g.objs[o.o].n === IU), 'a Batalha não é alvo dela mesma');
});
prova('Invasion of Ulgrotha', 'dano de combate na Batalha tira defesa (Gigante 3 → 5 − 3 = 2; segue Batalha) e o oponente não leva o dano', () => {
  const e = cena({ campo: [[0, IU, { obj: { marc: { defense: 5 }, protetor: 1 } }], [0, HG]], mao: [A] }); atacaBatalha(e, [HG], IU); igual(defesaDe(e, IU), 2); igual(vida(e, 1), 40); ok(tem(e, objN(e, 0, IU), 'Battle'));
});
prova('Invasion of Ulgrotha', 'derrotada (Gigante 3 + Urso 2 = 5): exilada e conjurada transformada — Grandmother Ravi Sengir, 3/3 lendária Humano Mago com voar; deixa de ser Batalha', () => {
  const e = cena({ campo: [[0, IU, { obj: { marc: { defense: 5 }, protetor: 1 } }], [0, HG], [0, GB]], mao: [A] }); atacaBatalha(e, [HG, GB], IU); const r = objN(e, 0, IU); ok(r, 'voltou ao campo'); ok(tem(e, r, 'Creature') && tem(e, r, 'Legendary') && tem(e, r, 'Human') && tem(e, r, 'Wizard') && !tem(e, r, 'Battle'), 'criatura lendária Humano Mago'); igual(pt(e, r), [3, 3]); ok(kw(e, r, 'voar'), 'voar');
});
prova('Invasion of Ulgrotha', 'Ravi Sengir: quando uma criatura de OPONENTE morre, ganha um contador +1/+1 e eu ganho 1 de vida; criatura MINHA morrendo não conta', () => {
  const mk = () => { const e = cena({ campo: [[0, IU, { obj: { face: 0 } }], [0, MT], [1, GB], [0, EM]], mao: [[0, BO], A] }); e.vCamada = (e.vCamada || 0) + 1; return e; };
  const e = mk(); ok(tem(e, objN(e, 0, IU), 'Creature')); const v = vida(e, 0); joga(e, BO, alvoN(e, GB, 1)); ok(!vivo(e, GB, 1)); igual(marc(objN(e, 0, IU), '+1/+1'), 1, 'um contador'); igual(pt(e, objN(e, 0, IU)), [4, 4]); igual(vida(e, 0), v + 1, '+1 de vida');
  const f = mk(); const w = vida(f, 0); joga(f, BO, alvoN(f, EM, 0)); ok(!vivo(f, EM, 0)); igual(marc(objN(f, 0, IU), '+1/+1'), 0, 'a minha não conta'); igual(vida(f, 0), w);
});

// ───────── Shuttlecraft Galileo {3}{W} Nave: Aterrissagem: ficha Oficial 1/1 vermelha; Estação; 6+: voar e, ao atacar, até sete atacantes ganham voar
const SG = 'Shuttlecraft Galileo';
prova('Shuttlecraft Galileo', '{3}{W} artefato Nave lendário (não criatura); sem {W} não conjura', () => {
  const e = cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, SG], A] }); ok(podeConjurar(e, SG)); joga(e, SG); const o = objN(e, 0, SG); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature')); ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, SG], A] }), SG));
});
prova('Shuttlecraft Galileo', 'Aterrissagem: cada terreno MEU que entra cria um Oficial 1/1 vermelho (dois terrenos, dois Oficiais); terreno do oponente não; nave não entra com Oficial', () => {
  const e = cena({ campo: [[0, SG]], mao: [[0, 'Wastes'], A] }); igual(oficiais(e).length, 0); jogaTerreno(e, WA); const f = oficiais(e); igual(f.length, 1, 'um Oficial'); ok(tem(e, f[0], 'Creature')); igual(pt(e, f[0]), [1, 1]); igual(cor(e, f[0]), 'R', 'vermelho');
  e.por(0, 'Wastes', { zona: 'mao' }); e.jogs[0].terrenos = 0; jogaTerreno(e, WA); igual(oficiais(e).length, 2, 'segundo terreno, segundo Oficial');
  const g = cena({ campo: [[0, SG]], mao: [A] }); g.por(1, 'Wastes'); resolveTudo(g); igual(oficiais(g).length, 0, 'terreno do oponente não conta'); igual(oficiais(g, 1).length, 0);
});
prova('Shuttlecraft Galileo', 'Estação: Serra Angel (4) + Urso (2) = 6 → criatura artefato 3/3 com voar; 5 cargas não', () => {
  const e = cena({ campo: [[0, SG], [0, SA], [0, GB]], mao: [A] }); estaciona(e, SG, GB); igual(carga(objN(e, 0, SG)), 2); estaciona(e, SG, SA); igual(carga(objN(e, 0, SG)), 6); const o = objN(e, 0, SG); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact')); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'voar'));
  const f = cena({ campo: [[0, SG, { obj: { marc: { charge: 5 } } }]], mao: [A] }); ok(!tem(f, objN(f, 0, SG), 'Creature') && !kw(f, objN(f, 0, SG), 'voar'));
});
prova('Shuttlecraft Galileo', 'ao atacar (6+ cargas): os atacantes alvo ganham voar até o fim do turno — o Urso que ataca junto passa pelo Gigante sem voar (40 − 3 − 2 = 35); o Elfo que ficou em casa não ganha', () => {
  const e = cena({ campo: [[0, SG, { obj: { marc: { charge: 6 } } }], [0, GB], [0, EM], [1, HG]], mao: [A] }); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, SG)); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  ok(kw(e, objN(e, 0, GB), 'voar'), 'o Urso ganhou voar'); ok(!kw(e, objN(e, 0, EM), 'voar'), 'o Elfo não atacou nem ganhou'); igual(vida(e, 1), 35, 'ninguém bloqueou: 3 + 2');
});

// ───────── Genesis Device {2}{G}: ao entrar, busca terreno básico (ou carta Planeta) e põe virado; {3}{G}{G},{T}, sacrifique: sacrifique terrenos e busque tantos terrenos
const GD = 'Genesis Device';
const busca = (n: string) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e0.objs[o.id ?? o.o]?.n === n) : -1;
let e0: any;
prova('Genesis Device', '{2}{G} artefato lendário; sem {G} não conjura', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, GD], A] }); ok(podeConjurar(e, GD)); joga(e, GD); const o = objN(e, 0, GD); ok(tem(e, o, 'Artifact') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature')); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, GD], A] }), GD));
});
prova('Genesis Device', 'ao entrar: busca um terreno BÁSICO (Forest) e o põe no campo VIRADO; terreno não básico (Command Tower) não aparece na busca; grimório −1', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, GD], A] }); e0 = e; noGrim(e, 'Command Tower'); noGrim(e, 'Forest'); const g0 = grim(e); e.perg = null; M.avancar(e); conj(e, GD); resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') { const nomes = p.ops.filter((o: any) => (o.id ?? o.o) !== undefined).map((o: any) => e.objs[o.id ?? o.o].n); ok(!nomes.includes('Command Tower'), 'Command Tower não é básico'); ok(nomes.includes('Forest')); } return busca('Forest')(p); });
  const flo = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === 'Forest'); igual(flo.length, 2, 'a Floresta nova entrou'); ok(flo.some((o: any) => o.virada), 'virada'); igual(grim(e), g0 - 1);
});
const GDativa = (e: any, quantos: number, busc: string[]) => {
  e0 = e; e.perg = null; M.avancar(e); ativa(e, GD, 0); let sac = 0, bu = 0;
  resolveTudo(e, (p: any) => {
    if (p.tipo === 'sacrificar') { if (sac < quantos) { sac++; return p.ops.findIndex((o: any) => o.a === 'sacrificar' && e.objs[o.id].n === WA); } return p.ops.findIndex((o: any) => o.a === 'nenhum'); }
    if (p.tipo === 'buscar') { const n = busc[bu++]; const k = p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o]?.n === n); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'nenhum'); }
    return -1;
  });
};
const terrNomes = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && tem(e, o, 'Land'));
prova('Genesis Device', '{3}{G}{G},{T}, sacrificar: sacrifico 2 terrenos (Wastes) e busco até 2 cartas de terreno QUAISQUER (Command Tower, não básico, e Forest) virados; o Dispositivo vai ao cemitério', () => {
  const e = cena({ campo: [[0, GD], [0, FO], [0, FO], ...T(3, WA)], mao: [A] }); noGrim(e, 'Command Tower'); noGrim(e, 'Forest'); const g0 = grim(e); GDativa(e, 2, ['Command Tower', 'Forest']);
  ok(!vivo(e, GD) && cemit(e).includes(GD), 'sacrificado'); const t = terrNomes(e); igual(t.length, 5, '5 − 2 + 2'); igual(t.filter((o: any) => o.n === WA).length, 1, 'dois Wastes sacrificados'); ok(t.some((o: any) => o.n === 'Command Tower' && o.virada), 'Command Tower virada'); igual(t.filter((o: any) => o.n === 'Forest').length, 3, 'a Floresta nova'); igual(t.filter((o: any) => o.virada).length >= 2, true); igual(cemit(e).filter((n: string) => n === WA).length, 2); igual(grim(e), g0 - 2, 'saíram 2 do grimório; os sacrificados vão ao cemitério');
});
prova('Genesis Device', 'sacrificar ZERO terrenos: busca nada (o Dispositivo ainda é sacrificado e paga o custo)', () => {
  const e = cena({ campo: [[0, GD], [0, FO], [0, FO], ...T(3, WA)], mao: [A] }); noGrim(e, 'Command Tower'); const g0 = grim(e); GDativa(e, 0, ['Command Tower']); ok(!vivo(e, GD)); igual(terrNomes(e).length, 5, 'mesmos terrenos'); igual(grim(e), g0, 'nada buscado');
});
prova('Genesis Device', 'só como feitiço e só com {3}{G}{G}: quatro outros terrenos não bastam; no turno do oponente não', () => {
  ok(semOferta(cena({ campo: [[0, GD], [0, FO], ...T(3, WA)], mao: [A] }), GD), 'só um {G}'); ok(semOferta(cena({ campo: [[0, GD], [0, FO], [0, FO], ...T(2, WA)], mao: [A] }), GD), 'quatro manas');
  const g = cena({ campo: [[0, GD], [0, FO], [0, FO], ...T(3, WA)], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === GD), 'turno do oponente');
});

// ───────── Jeskai Monument {2}: ao entrar busca Island, Mountain ou Plains básico → mão; {1}{U}{R}{W},{T}, sacrifique: dois Pássaros 1/1 brancos voadores (feitiço)
const JM = 'Jeskai Monument';
prova('Jeskai Monument', '{2} artefato; ao entrar busca um terreno básico Island, Mountain ou Plains e o põe na MÃO (Forest, Swamp e terreno não básico não são opções)', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, JM], A] }); e0 = e; for (const n of ['Forest', 'Swamp', 'Command Tower', 'Island', 'Mountain', 'Plains']) noGrim(e, n); const g0 = grim(e), m0 = mao(e); let vistos: string[] = [];
  e.perg = null; M.avancar(e); conj(e, JM); resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') { vistos = p.ops.filter((o: any) => (o.id ?? o.o) !== undefined).map((o: any) => e.objs[o.id ?? o.o].n); return busca('Mountain')(p); } return -1; });
  ok(vistos.includes('Island') && vistos.includes('Mountain') && vistos.includes('Plains'), 'as três: ' + vistos.join()); ok(!vistos.includes('Forest') && !vistos.includes('Swamp') && !vistos.includes('Command Tower') && !vistos.includes(WA), 'só Island/Mountain/Plains: ' + vistos.join());
  ok(naMaoN(e).includes('Mountain'), 'Montanha na mão'); igual(mao(e), m0 - 1 + 1, 'saiu o Monumento, entrou a Montanha'); igual(grim(e), g0 - 1); ok(vivo(e, JM)); ok(!vivo(e, 'Mountain'), 'não entra no campo');
});
prova('Jeskai Monument', 'sem Island/Mountain/Plains no grimório (só Wastes e Forest): não acha nada e a mão não muda', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, JM], A] }); noGrim(e, 'Forest'); const g0 = grim(e); joga(e, JM); igual(grim(e), g0); igual(mao(e), 1, 'só a âncora'); ok(!naMaoN(e).includes('Forest'));
});
prova('Jeskai Monument', '{1}{U}{R}{W},{T}, sacrificar: dois Pássaros 1/1 brancos com voar (ficha); o Monumento vai ao cemitério', () => {
  const e = cena({ campo: [[0, JM], [0, IS], [0, MT], [0, PL], ...T(1, WA)], mao: [A] }); usa(e, JM, 0); const b = fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Bird')); igual(b.length, 2, 'dois Pássaros'); for (const o of b) { ok(tem(e, o, 'Creature')); igual(pt(e, o), [1, 1]); igual(cor(e, o), 'W', 'brancos'); ok(kw(e, o, 'voar')); }
  ok(!vivo(e, JM) && cemit(e).includes(JM), 'sacrificado');
});
prova('Jeskai Monument', 'a habilidade exige {U}, {R} e {W} (e mais {1}): faltando uma cor ou o genérico não é oferecida; só como feitiço (turno do oponente não)', () => {
  for (const campo of [[[0, JM], [0, MT], [0, PL], ...T(2, WA)], [[0, JM], [0, IS], [0, PL], ...T(2, WA)], [[0, JM], [0, IS], [0, MT], ...T(2, WA)], [[0, JM], [0, IS], [0, MT], [0, PL]]]) ok(semOferta(cena({ campo, mao: [A] }), JM), 'falta algo');
  const g = cena({ campo: [[0, JM], [0, IS], [0, MT], [0, PL], ...T(1, WA)], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === JM), 'turno do oponente');
});

// ───────── U.S.S. Enterprise-E, Sovereign {3}{W}{W}: ao entrar destrói todas as criaturas viradas; Estação; 8+: 7/7 voar e vigilância
const EE = 'U.S.S. Enterprise-E, Sovereign';
prova('U.S.S. Enterprise-E, Sovereign', '{3}{W}{W} artefato Nave lendário (não criatura); sem {W}{W} não conjura', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...T(3, WA)], mao: [[0, EE], A] }); ok(podeConjurar(e, EE)); joga(e, EE); const o = objN(e, 0, EE); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature')); ok(!podeConjurar(cena({ campo: [[0, PL], ...T(4, WA)], mao: [[0, EE], A] }), EE), 'só um {W}');
});
prova('U.S.S. Enterprise-E, Sovereign', 'ao entrar destrói TODAS as criaturas viradas, minhas e do oponente (Urso e Gigante virados morrem); as desviradas (Serra, Elfo) ficam', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...T(3, WA), [0, GB, { virada: true }], [0, EM], [1, HG, { virada: true }], [1, SA]], mao: [[0, EE], A] }); joga(e, EE); ok(!vivo(e, GB, 0) && !vivo(e, HG, 1), 'viradas morreram'); ok(vivo(e, EM, 0) && vivo(e, SA, 1), 'desviradas ficam'); ok(cemit(e, 0).includes(GB) && cemit(e, 1).includes(HG)); ok(vivo(e, EE, 0), 'a Nave ficou');
});
prova('U.S.S. Enterprise-E, Sovereign', 'artefato virado que não é criatura (Sol Ring) e os terrenos virados ficam; artefato CRIATURA virado (Ornithopter) morre', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...T(3, WA), [0, SR, { virada: true }]], mao: [[0, EE], A] }); joga(e, EE); ok(vivo(e, SR, 0), 'artefato virado não é criatura'); igual(noCampo(e, 0).filter((n: string) => n === WA).length, 3, 'terrenos viram para pagar e ficam');
  const f = cena({ campo: [[0, PL], [0, PL], ...T(3, WA), [0, 'Ornithopter', { virada: true }]], mao: [[0, EE], A] }); joga(f, EE); ok(!vivo(f, 'Ornithopter', 0), 'artefato criatura virado morre');
});
prova('U.S.S. Enterprise-E, Sovereign', 'Estação: Serra Angel (4) + Gigante (3) = 7 não basta (precisa de 8); + Urso (2) = 9 → criatura artefato 7/7 com voar e vigilância; só como feitiço', () => {
  const e = cena({ campo: [[0, EE], [0, SA], [0, HG], [0, GB]], mao: [A] }); estaciona(e, EE, SA); estaciona(e, EE, HG); igual(carga(objN(e, 0, EE)), 7); ok(!tem(e, objN(e, 0, EE), 'Creature'), '7 não basta'); estaciona(e, EE, GB); igual(carga(objN(e, 0, EE)), 9);
  const o = objN(e, 0, EE); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact')); igual(pt(e, o), [7, 7]); ok(kw(e, o, 'voar') && kw(e, o, 'vigilancia'), 'voar e vigilância');
  const f = cena({ campo: [[0, EE, { obj: { marc: { charge: 7 } } }]], mao: [A] }); ok(!tem(f, objN(f, 0, EE), 'Creature') && !kw(f, objN(f, 0, EE), 'voar') && !kw(f, objN(f, 0, EE), 'vigilancia'));
});
prova('U.S.S. Enterprise-E, Sovereign', 'com 8+ cargas ataca no ar com vigilância: 40 → 33 e NÃO vira (pode atacar de novo / bloquear); o Gigante sem voar não bloqueia', () => {
  const e = cena({ campo: [[0, EE, { obj: { marc: { charge: 8 } } }], [1, HG]], mao: [A] }); ataca(e, [EE], bloqueia); igual(vida(e, 1), 33); ok(!virado(e, EE), 'vigilância: não virou');
});
