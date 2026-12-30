// src/motor/testes/prova/mesa-lote160.test.ts — T69 lote 160: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Elspeth, Undaunted Hero a D-7 Battle Cruiser).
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
const bloqueiaCom = (e: any, ...nomes: string[]) => (p: any) => { if (p.tipo !== 'bloquear') return -1; const i = p.ops.findIndex((o: any) => o.a === 'bloquear' && nomes.includes(e.objs[o.id].n) && !(p.ja || []).includes(o.id)); const feito = nomes.every(n => (e.blocosFeitos || []).includes(n)); return i >= 0 && !feito ? (e.blocosFeitos = [...(e.blocosFeitos || []), e.objs[p.ops[i].id].n], i) : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const manaTerreno = (e: any, n: string, k = 0) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === n && o.k === k); };
const reserva = (e: any) => ['W', 'U', 'B', 'R', 'G', 'C'].reduce((s, c) => s + (e.jogs[0].reserva[c] || 0), 0);
const armaz = (o: any) => marc(o, 'storage');
const PW = 'Plains';

// ───────── Elspeth, Undaunted Hero {2}{W}{W}{W}: lealdade 5; +2: contador +1/+1 em até duas criaturas; −2: Sunlit Hoplite; −8: voar e +X/+X (devoção a branco)
const EL = 'Elspeth, Undaunted Hero';
prova('Elspeth, Undaunted Hero', '{2}{W}{W}{W} Planeswalker lendária Elspeth, entra com lealdade 5; sem {W}{W}{W} não conjura', () => {
  const e = cena({ campo: [...T(3, PL), ...T(2, WA)], mao: [[0, EL], A] }); ok(podeConjurar(e, EL)); joga(e, EL); const o = objN(e, 0, EL); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Elspeth'), 'Planeswalker Elspeth'); igual(lo(e, EL), 5); igual(cor(e, o), 'W');
  ok(!podeConjurar(cena({ campo: [...T(2, PL), ...T(3, WA)], mao: [[0, EL], A] }), EL), 'só dois {W}'); ok(!podeConjurar(cena({ campo: [...T(3, PL), ...T(1, WA)], mao: [[0, EL], A] }), EL), 'só quatro manas');
});
prova('Elspeth, Undaunted Hero', '+2: contador +1/+1 em cada uma de até duas criaturas alvo (Urso e Gigante: 3/3 e 4/4); lealdade 5 → 7', () => {
  const e = cena({ campo: [pw(EL, 5), [0, GB], [0, HG]], mao: [A] }); let k = 0; usa(e, EL, 0, (p: any) => { if (p.tipo !== 'alvo') return -1; const n = [GB, HG][k++]; return n ? alvoN(e, n, 0)(p) : p.ops.findIndex((o: any) => o.a === 'pronto'); });
  igual(lo(e, EL), 7); igual(marc(objN(e, 0, GB), '+1/+1'), 1); igual(marc(objN(e, 0, HG), '+1/+1'), 1); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]);
});
prova('Elspeth, Undaunted Hero', '+2 com uma só criatura alvo, ou nenhuma ("até duas"): o contador vai só nela; sem alvo a lealdade sobe do mesmo jeito; criatura do oponente também pode receber', () => {
  const e = cena({ campo: [pw(EL, 5), [0, GB], [0, HG]], mao: [A] }); usa(e, EL, 0, ou(alvoN(e, GB, 0), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1)); igual(marc(objN(e, 0, GB), '+1/+1'), 1); igual(marc(objN(e, 0, HG), '+1/+1'), 0, 'só o Urso'); igual(lo(e, EL), 7);
  const f = cena({ campo: [pw(EL, 5)], mao: [A] }); usa(f, EL, 0); igual(lo(f, EL), 7, 'sem criaturas: sobe do mesmo jeito');
  const g = cena({ campo: [pw(EL, 5), [1, HG]], mao: [A] }); usa(g, EL, 0, alvoN(g, HG, 1)); igual(marc(objN(g, 1, HG), '+1/+1'), 1, 'a criatura do oponente é alvo legal');
});
prova('Elspeth, Undaunted Hero', 'não põe o mesmo alvo duas vezes: com uma só criatura em jogo o segundo alvo não oferece a mesma (um contador só)', () => {
  const e = cena({ campo: [pw(EL, 5), [0, GB]], mao: [A] }); let vezes = 0; usa(e, EL, 0, (p: any) => { if (p.tipo !== 'alvo') return -1; vezes++; return vezes === 1 ? alvoN(e, GB, 0)(p) : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) >= 0 && vezes > 3 ? -1 : p.ops.findIndex((o: any) => o.a === 'pronto'); });
  igual(marc(objN(e, 0, GB), '+1/+1'), 1, 'um contador só');
});
prova('Elspeth, Undaunted Hero', '−2 sem Sunlit Hoplite no grimório nem no cemitério: nada entra; lealdade 5 → 3; −8 não é oferecido com 5', () => {
  const e = cena({ campo: [pw(EL, 5)], mao: [A] }); usa(e, EL, 1); igual(lo(e, EL), 3); ok(!vivo(e, 'Sunlit Hoplite'), 'nada entrou'); igual(noCampo(e, 0).length, 1);
  const f = cena({ campo: [pw(EL, 5)], mao: [A] }); f.perg = null; M.avancar(f); igual(ativas(f, EL), 2, 'só +2 e −2 com lealdade 5');
});
prova('Elspeth, Undaunted Hero', '−8 com lealdade 9: Elspeth sobrevive (1), X = devoção a branco (Elspeth {W}{W}{W} + Serra Angel {W}{W} = 5): Urso 7/7 voando, Serra 9/9; a do oponente não', () => {
  const e = cena({ campo: [pw(EL, 9), [0, GB], [0, SA], [1, HG]], mao: [A] }); usa(e, EL, 2); const u = objN(e, 0, GB); igual(pt(e, u), [7, 7]); ok(kw(e, u, 'voar'), 'voar'); igual(pt(e, objN(e, 0, SA)), [9, 9]); igual(lo(e, EL), 1); igual(pt(e, objN(e, 1, HG)), [3, 3], 'o do oponente não'); ok(!kw(e, objN(e, 1, HG), 'voar'));
});
prova('Elspeth, Undaunted Hero', '−8 com lealdade 8: Elspeth vai ao cemitério (estado-base) ANTES de a habilidade resolver, então não conta na devoção: só a Serra ({W}{W}) = X 2 (Urso 4/4 voando); sozinha, X = 0', () => {
  const e = cena({ campo: [pw(EL, 8), [0, GB], [0, SA], [1, HG]], mao: [A] }); usa(e, EL, 2); const u = objN(e, 0, GB); igual(pt(e, u), [4, 4]); ok(kw(e, u, 'voar'), 'voar'); igual(pt(e, objN(e, 0, SA)), [6, 6]); ok(!vivo(e, EL), 'lealdade 0: vai ao cemitério'); ok(cemit(e).includes(EL));
  const f = cena({ campo: [pw(EL, 8), [0, GB]], mao: [A] }); usa(f, EL, 2); igual(pt(f, objN(f, 0, GB)), [2, 2], 'sem devoção: +0/+0'); ok(kw(f, objN(f, 0, GB), 'voar'), 'voar mesmo assim');
});
prova('Elspeth, Undaunted Hero', '−8 acaba no fim do turno (Urso volta a 2/2 sem voar) e não é oferecido com lealdade 7', () => {
  const e = cena({ campo: [pw(EL, 9), [0, GB]], mao: [A] }); usa(e, EL, 2); igual(pt(e, objN(e, 0, GB)), [5, 5], 'Elspeth sozinha: X 3'); proximoTurno(e); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'voar'));
  const f = cena({ campo: [pw(EL, 7)], mao: [A] }); f.perg = null; M.avancar(f); igual(ativas(f, EL), 2, 'com 7 só +2 e −2'); const g = cena({ campo: [pw(EL, 8)], mao: [A] }); g.perg = null; M.avancar(g); igual(ativas(g, EL), 3, 'com 8 o −8 é oferecido');
});

// ───────── Jiang Yanggu {4}{G}: lealdade 4; +1: criatura alvo +2/+2; −1: Mowu 3/3 lendário (se não controlo Mowu); −5: trample e +X/+X (X = terrenos)
const JY = 'Jiang Yanggu', MW = 'Mowu';
prova('Jiang Yanggu', '{4}{G} Planeswalker lendário Yanggu, entra com lealdade 4; sem {G} não conjura', () => {
  const e = cena({ campo: [[0, FO], ...T(4, WA)], mao: [[0, JY], A] }); ok(podeConjurar(e, JY)); joga(e, JY); const o = objN(e, 0, JY); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Yanggu'), 'Planeswalker Yanggu'); igual(lo(e, JY), 4); igual(cor(e, o), 'G');
  ok(!podeConjurar(cena({ campo: T(5, WA), mao: [[0, JY], A] }), JY), 'sem {G}');
});
prova('Jiang Yanggu', '+1: criatura alvo ganha +2/+2 até o fim do turno (Urso 4/4; Gigante do oponente também pode); lealdade 4 → 5; o bônus acaba no fim do turno', () => {
  const e = cena({ campo: [pw(JY, 4), [0, GB]], mao: [A] }); usa(e, JY, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual(lo(e, JY), 5); proximoTurno(e); igual(pt(e, objN(e, 0, GB)), [2, 2], 'voltou');
  const f = cena({ campo: [pw(JY, 4), [1, HG]], mao: [A] }); usa(f, JY, 0, alvoN(f, HG, 1)); igual(pt(f, objN(f, 1, HG)), [5, 5], 'qualquer criatura');
});
prova('Jiang Yanggu', '−1: crio Mowu, Cão lendário verde 3/3 (ficha); lealdade 4 → 3', () => {
  const e = cena({ campo: [pw(JY, 4), [0, GB]], mao: [A] }); usa(e, JY, 1); const m = fichas(e); igual(m.length, 1); const t = m[0]; igual(t.n, MW); ok(tem(e, t, 'Creature') && tem(e, t, 'Legendary') && tem(e, t, 'Dog'), 'Cão lendário'); igual(pt(e, t), [3, 3]); igual(cor(e, t), 'G'); igual(lo(e, JY), 3);
});
prova('Jiang Yanggu', '−1 com Mowu já em jogo: não cria outro (só um Mowu), mas a lealdade desce mesmo assim; se o Mowu morrer, o −1 seguinte cria de novo', () => {
  const e = cena({ campo: [pw(JY, 4), [0, GB]], mao: [A] }); const mowus = () => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === MW && o.ctrl === 0).length;
  usa(e, JY, 1); igual(mowus(), 1); igual(lo(e, JY), 3); proximoTurno(e); usa(e, JY, 1); igual(mowus(), 1, 'continua um só'); igual(lo(e, JY), 2, 'a lealdade desce mesmo assim');
  M.mover(e, e.campo.find((i: number) => e.objs[i].n === MW)!, 'cemiterio'); igual(mowus(), 0, 'Mowu morreu'); proximoTurno(e); usa(e, JY, 1); igual(mowus(), 1, 'cria de novo'); igual(lo(e, JY), 1);
});
prova('Jiang Yanggu', '−5: criatura alvo ganha atropelar e +X/+X, X = terrenos que controlo (4 terrenos: Urso 6/6 com atropelar); lealdade 5 → 0 e ela vai ao cemitério', () => {
  const e = cena({ campo: [pw(JY, 5), [0, GB], ...T(4, WA)], mao: [A] }); usa(e, JY, 2, alvoN(e, GB, 0)); const u = objN(e, 0, GB); igual(pt(e, u), [6, 6]); ok(kw(e, u, 'atropelar'), 'atropelar'); ok(!vivo(e, JY), 'lealdade 0'); ok(cemit(e).includes(JY));
  const f = cena({ campo: [pw(JY, 5), [0, GB], ...T(2, WA), [1, WA]], mao: [A] }); usa(f, JY, 2, alvoN(f, GB, 0)); igual(pt(f, objN(f, 0, GB)), [4, 4], 'só conta os MEUS terrenos');
});
prova('Jiang Yanggu', '−5 na criatura do oponente: X ainda conta os MEUS terrenos; −5 não é oferecido com lealdade 4; só uma habilidade por turno', () => {
  const e = cena({ campo: [pw(JY, 5), [1, HG], ...T(3, WA)], mao: [A] }); usa(e, JY, 2, alvoN(e, HG, 1)); igual(pt(e, objN(e, 1, HG)), [6, 6]); ok(kw(e, objN(e, 1, HG), 'atropelar'));
  const f = cena({ campo: [pw(JY, 4), [0, GB]], mao: [A] }); f.perg = null; M.avancar(f); igual(ativas(f, JY), 2, 'com 4: +1 e −1'); usa(f, JY, 0, alvoN(f, GB, 0)); f.perg = null; M.avancar(f); igual(ativas(f, JY), 0, 'uma por turno');
});

// ───────── Basri, Devoted Paladin {4}{W}{W}: lealdade 4; +1: contador em até uma criatura + vigilância; −1: criatura que ataca neste turno ganha contador; −6: +2/+2 e voar
const BD = 'Basri, Devoted Paladin';
prova('Basri, Devoted Paladin', '{4}{W}{W} Planeswalker lendário Basri, entra com lealdade 4; sem {W}{W} não conjura', () => {
  const e = cena({ campo: [...T(2, PL), ...T(4, WA)], mao: [[0, BD], A] }); ok(podeConjurar(e, BD)); joga(e, BD); const o = objN(e, 0, BD); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Basri'), 'Planeswalker Basri'); igual(lo(e, BD), 4); igual(cor(e, o), 'W');
  ok(!podeConjurar(cena({ campo: [[0, PL], ...T(5, WA)], mao: [[0, BD], A] }), BD), 'só um {W}');
});
prova('Basri, Devoted Paladin', '+1: contador +1/+1 na criatura alvo e vigilância até o fim do turno (Urso 3/3 com vigilância; some depois, o contador fica); lealdade 5', () => {
  const e = cena({ campo: [pw(BD, 4), [0, GB]], mao: [A] }); usa(e, BD, 0, alvoN(e, GB, 0)); const u = objN(e, 0, GB); igual(marc(u, '+1/+1'), 1); igual(pt(e, u), [3, 3]); ok(kw(e, u, 'vigilancia'), 'vigilância'); igual(lo(e, BD), 5);
  proximoTurno(e); igual(pt(e, objN(e, 0, GB)), [3, 3], 'o contador é permanente'); ok(!kw(e, objN(e, 0, GB), 'vigilancia'), 'a vigilância acabou');
});
prova('Basri, Devoted Paladin', '+1 com "até uma" criatura: sem alvo funciona (só a lealdade sobe); vigilância de fato: o atacante com Basri +1 não vira', () => {
  const e = cena({ campo: [pw(BD, 4)], mao: [A] }); usa(e, BD, 0); igual(lo(e, BD), 5);
  const f = cena({ campo: [pw(BD, 4), [0, GB]], mao: [A] }); usa(f, BD, 0, alvoN(f, GB, 0)); ataca(f, [GB]); igual(vida(f, 1), 37, '3 de dano'); ok(!virado(f, GB), 'vigilância: não virou');
});
prova('Basri, Devoted Paladin', '−1: neste turno, toda criatura que ataca ganha um contador +1/+1 (Urso e Gigante atacando: 3/3 e 4/4, dano 7); lealdade 4 → 3', () => {
  const e = cena({ campo: [pw(BD, 4), [0, GB], [0, HG]], mao: [A] }); usa(e, BD, 1); igual(lo(e, BD), 3); igual(marc(objN(e, 0, GB), '+1/+1'), 0, 'ainda não atacou'); ataca(e, [GB, HG]); igual(marc(objN(e, 0, GB), '+1/+1'), 1); igual(marc(objN(e, 0, HG), '+1/+1'), 1); igual(vida(e, 1), 40 - 7, '3 + 4');
  const f = cena({ campo: [pw(BD, 4), [0, GB], [0, HG]], mao: [A] }); usa(f, BD, 1); ataca(f, [GB]); igual(marc(objN(f, 0, GB), '+1/+1'), 1); igual(marc(objN(f, 0, HG), '+1/+1'), 0, 'quem não ataca não ganha');
});
prova('Basri, Devoted Paladin', 'sem usar o −1, atacar não dá contador a ninguém; o −1 usado no turno vale para o ataque do mesmo turno', () => {
  const f = cena({ campo: [pw(BD, 4), [0, GB]], mao: [A] }); ataca(f, [GB]); igual(marc(objN(f, 0, GB), '+1/+1'), 0, 'sem usar');
});
// (WRAITHSEER nuvem 30/12) o efeito do −1 já expirava na limpeza (turno.ts: efTemp com fim 'turno'); o caso antigo contava o
// contador do PRÓPRIO turno do −1: o proximoTurno deixa o agente básico atacar com o Urso. Agora o turno do −1 passa sem ataque.
prova('Basri, Devoted Paladin', '−1 vale SÓ "this turn": no turno seguinte (depois do −1) o atacante não ganha contador', () => {
  const semAtaque = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
  const e = cena({ campo: [pw(BD, 4), [0, GB]], mao: [A] }); usa(e, BD, 1); for (const p of ['final', 'manutencao', 'principal1', 'final', 'manutencao', 'principal1']) andaAte(e, p, semAtaque);
  igual(e.turno.ativo, 0, 'voltou ao meu turno'); igual(marc(objN(e, 0, GB), '+1/+1'), 0, 'não atacou no turno do −1'); ataca(e, [GB]); igual(marc(objN(e, 0, GB), '+1/+1'), 0, 'turno seguinte');
});
prova('Basri, Devoted Paladin', '−6: minhas criaturas ganham +2/+2 e voar até o fim do turno (Urso 4/4 voando; a do oponente não); lealdade 6 → 0 e Basri vai ao cemitério; não é oferecido com 5', () => {
  const e = cena({ campo: [pw(BD, 6), [0, GB], [0, HG], [1, SA]], mao: [A] }); usa(e, BD, 2); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual(pt(e, objN(e, 0, HG)), [5, 5]); ok(kw(e, objN(e, 0, GB), 'voar') && kw(e, objN(e, 0, HG), 'voar')); igual(pt(e, objN(e, 1, SA)), [4, 4], 'a do oponente não'); ok(!vivo(e, BD)); ok(cemit(e).includes(BD));
  const f = cena({ campo: [pw(BD, 5)], mao: [A] }); f.perg = null; M.avancar(f); igual(ativas(f, BD), 2, 'com 5: +1 e −1');
  const g = cena({ campo: [pw(BD, 6), [0, GB]], mao: [A] }); usa(g, BD, 2); proximoTurno(g); igual(pt(g, objN(g, 0, GB)), [2, 2], 'acabou no fim do turno');
});


// ───────── Fountain of Cho W: terreno que entra virado; {T}: marcador de armazenamento; {T}, remova qualquer número de marcadores: {W} por marcador removido
const arm1 = 'Fountain of Cho';
prova('Fountain of Cho', 'terreno (sem custo, incolor) que entra VIRADO: jogado da mão fica virado, sem marcadores e sem dar mana neste turno', () => {
  const e = cena({ campo: [], mao: [[0, arm1], A] }); jogaTerreno(e, arm1); const o = objN(e, 0, arm1); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(o.virada, 'entrou virado'); igual(cor(e, o), '', 'incolor'); igual(armaz(o), 0, 'sem marcadores');
  ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === o.id), 'virado: não dá mana');
});
prova('Fountain of Cho', '{T}: põe um marcador de armazenamento (vira o terreno, sem produzir mana); virado, a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, arm1]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, arm1, 0); resolveTudo(e); igual(armaz(objN(e, 0, arm1)), 1); ok(virado(e, arm1), 'virou'); igual(reserva(e), 0, 'sem mana');
  ok(semOferta(cena({ campo: [[0, arm1, { virada: true }]], mao: [A] }), arm1), 'virado não ativa');
});
prova('Fountain of Cho', 'os marcadores se acumulam turno a turno (1 → 2) sem gastar mana', () => {
  const e = cena({ campo: [[0, arm1]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, arm1, 0); resolveTudo(e); for (const id of e.campo) e.objs[id].virada = false; e.perg = null; M.avancar(e); ativa(e, arm1, 0); resolveTudo(e); igual(armaz(objN(e, 0, arm1)), 2);
});
prova('Fountain of Cho', '{T}, remova marcadores: {W} por marcador — com 3 marcadores a maior oferta é WWW, só da cor W (nunca R)', () => {
  const e = cena({ campo: [[0, arm1, { obj: { marc: { storage: 3 } } }]], mao: [A] }); const pk = M.fontesDeMana(e, 0).filter((x: any) => x.id === objN(e, 0, arm1).id).flatMap((x: any) => x.pacotes);
  ok(pk.length > 0, 'oferece mana'); const total = (b: any) => Object.values(b.m || b).reduce((t: number, v: any) => t + (typeof v === 'number' ? v : 0), 0); const maior = pk.reduce((a: any, b: any) => (total(b) > total(a) ? b : a), pk[0]);
  ok(total(maior) === 3 && JSON.stringify(maior).includes('W'), 'três de W: ' + JSON.stringify(maior)); ok(pk.every((b: any) => total(b) === b['W']), 'só da cor própria, nunca R');
});
prova('Fountain of Cho', 'gasto na prática: os marcadores pagam a mágica de cor W (Serra Angel) e zeram; sem marcador não há mana colorida', () => {
  const e = cena({ campo: [[0, arm1, { obj: { marc: { storage: 2 } } }], ...T(3, WA)], mao: [[0, 'Serra Angel'], A] }); ok(podeConjurar(e, 'Serra Angel'), 'paga com os marcadores'); joga(e, 'Serra Angel'); ok(noCampo(e, 0).includes('Serra Angel') || cemit(e).includes('Serra Angel'), 'conjurou'); igual(armaz(objN(e, 0, arm1)), 0, 'marcadores gastos');
  ok(!podeConjurar(cena({ campo: [[0, arm1], ...T(3, WA)], mao: [[0, 'Serra Angel'], A] }), 'Serra Angel'), 'sem marcadores não paga W');
});

// ───────── Mercadian Bazaar R: terreno que entra virado; {T}: marcador de armazenamento; {T}, remova qualquer número de marcadores: {R} por marcador removido
const arm2 = 'Mercadian Bazaar';
prova('Mercadian Bazaar', 'terreno (sem custo, incolor) que entra VIRADO: jogado da mão fica virado, sem marcadores e sem dar mana neste turno', () => {
  const e = cena({ campo: [], mao: [[0, arm2], A] }); jogaTerreno(e, arm2); const o = objN(e, 0, arm2); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(o.virada, 'entrou virado'); igual(cor(e, o), '', 'incolor'); igual(armaz(o), 0, 'sem marcadores');
  ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === o.id), 'virado: não dá mana');
});
prova('Mercadian Bazaar', '{T}: põe um marcador de armazenamento (vira o terreno, sem produzir mana); virado, a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, arm2]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, arm2, 0); resolveTudo(e); igual(armaz(objN(e, 0, arm2)), 1); ok(virado(e, arm2), 'virou'); igual(reserva(e), 0, 'sem mana');
  ok(semOferta(cena({ campo: [[0, arm2, { virada: true }]], mao: [A] }), arm2), 'virado não ativa');
});
prova('Mercadian Bazaar', 'os marcadores se acumulam turno a turno (1 → 2) sem gastar mana', () => {
  const e = cena({ campo: [[0, arm2]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, arm2, 0); resolveTudo(e); for (const id of e.campo) e.objs[id].virada = false; e.perg = null; M.avancar(e); ativa(e, arm2, 0); resolveTudo(e); igual(armaz(objN(e, 0, arm2)), 2);
});
prova('Mercadian Bazaar', '{T}, remova marcadores: {R} por marcador — com 3 marcadores a maior oferta é RRR, só da cor R (nunca W)', () => {
  const e = cena({ campo: [[0, arm2, { obj: { marc: { storage: 3 } } }]], mao: [A] }); const pk = M.fontesDeMana(e, 0).filter((x: any) => x.id === objN(e, 0, arm2).id).flatMap((x: any) => x.pacotes);
  ok(pk.length > 0, 'oferece mana'); const total = (b: any) => Object.values(b.m || b).reduce((t: number, v: any) => t + (typeof v === 'number' ? v : 0), 0); const maior = pk.reduce((a: any, b: any) => (total(b) > total(a) ? b : a), pk[0]);
  ok(total(maior) === 3 && JSON.stringify(maior).includes('R'), 'três de R: ' + JSON.stringify(maior)); ok(pk.every((b: any) => total(b) === b['R']), 'só da cor própria, nunca W');
});
prova('Mercadian Bazaar', 'gasto na prática: os marcadores pagam a mágica de cor R (Lightning Bolt) e zeram; sem marcador não há mana colorida', () => {
  const e = cena({ campo: [[0, arm2, { obj: { marc: { storage: 1 } } }], ...T(0, WA)], mao: [[0, 'Lightning Bolt'], A] }); ok(podeConjurar(e, 'Lightning Bolt'), 'paga com os marcadores'); joga(e, 'Lightning Bolt'); ok(noCampo(e, 0).includes('Lightning Bolt') || cemit(e).includes('Lightning Bolt'), 'conjurou'); igual(armaz(objN(e, 0, arm2)), 0, 'marcadores gastos');
  ok(!podeConjurar(cena({ campo: [[0, arm2], ...T(0, WA)], mao: [[0, 'Lightning Bolt'], A] }), 'Lightning Bolt'), 'sem marcadores não paga R');
});

// ───────── Keldon Necropolis: terreno lendário; {T}: {C}; {4}{R}, {T}, sacrifique uma criatura: 2 de dano a qualquer alvo
const KN = 'Keldon Necropolis';
prova('Keldon Necropolis', 'terreno lendário, entra desvirado (sem restrição) e {T} dá {C} (só incolor: paga {1}, não paga {R})', () => {
  const e = cena({ campo: [], mao: [[0, KN], A] }); jogaTerreno(e, KN); const o = objN(e, 0, KN); ok(tem(e, o, 'Land') && tem(e, o, 'Legendary'), 'terreno lendário'); ok(!o.virada, 'entra desvirado'); igual(cor(e, o), '');
  manaTerreno(e, KN); igual(e.jogs[0].reserva.C, 1, '{C}'); igual(reserva(e), 1, 'só {C}'); ok(virado(e, KN));
  ok(podeConjurar(cena({ campo: [[0, KN]], mao: [[0, 'Bonesplitter'], A] }), 'Bonesplitter'), 'paga {1}'); ok(!podeConjurar(cena({ campo: [[0, KN]], mao: [[0, BO], A] }), BO), 'não paga {R}');
});
prova('Keldon Necropolis', '{4}{R}, {T}, sacrifique uma criatura: 2 de dano ao oponente (40 → 38); o Urso vai ao meu cemitério; o Necropolis vira (não paga a própria mana)', () => {
  const e = cena({ campo: [[0, KN], [0, MT], ...T(4, WA), [0, GB]], mao: [A] }); usa(e, KN, 0, alvoJ(1)); igual(vida(e, 1), 38); ok(!vivo(e, GB), 'Urso sacrificado'); ok(cemit(e).includes(GB)); ok(virado(e, KN), 'Necropolis virou'); ok(vivo(e, KN), 'o terreno segue');
});
prova('Keldon Necropolis', 'qualquer alvo: criatura do oponente (Gigante 3/3 sofre 2, vivo) e a Serra 4/4 sobrevive; mata o Urso 2/2 do oponente; também em mim mesmo (40 → 38)', () => {
  const e = cena({ campo: [[0, KN], [0, MT], ...T(4, WA), [0, EM], [1, GB], [1, HG]], mao: [A] }); usa(e, KN, 0, alvoN(e, GB, 1)); ok(!vivo(e, GB, 1), 'Urso do oponente morreu'); ok(!vivo(e, EM, 0), 'sacrifiquei o Mystic');
  const f = cena({ campo: [[0, KN], [0, MT], ...T(4, WA), [0, GB], [1, HG]], mao: [A] }); usa(f, KN, 0, alvoN(f, HG, 1)); ok(vivo(f, HG, 1)); igual(objN(f, 1, HG).dano, 2, '2 de dano marcados');
  const g = cena({ campo: [[0, KN], [0, MT], ...T(4, WA), [0, GB]], mao: [A] }); usa(g, KN, 0, alvoJ(0)); igual(vida(g, 0), 38, 'em mim');
});
prova('Keldon Necropolis', 'sem criatura para sacrificar, sem {R} ou com só 3 manas além do R: a habilidade não é oferecida; virado também não', () => {
  const sem = (campo: any[]) => { const e = cena({ campo, mao: [A] }); e.perg = null; M.avancar(e); return ativas(e, KN); };
  igual(sem([[0, KN], [0, MT], ...T(4, WA)]), 0, 'sem criatura'); igual(sem([[0, KN], ...T(5, WA), [0, GB]]), 0, 'sem {R}'); igual(sem([[0, KN], [0, MT], ...T(3, WA), [0, GB]]), 0, 'só quatro manas'); igual(sem([[0, KN, { virada: true }], [0, MT], ...T(4, WA), [0, GB]]), 0, 'virado');
  igual(sem([[0, KN], [0, MT], ...T(4, WA), [0, GB]]), 1, 'completo: oferece'); 
});
prova('Keldon Necropolis', 'lendário: um segundo Necropolis na mesa → regra da lenda deixa só um', () => {
  const e = cena({ campo: [[0, KN]], mao: [[0, KN], A] }); jogaTerreno(e, KN); igual(noCampo(e, 0).filter((n: string) => n === KN).length, 1, 'só um'); igual(cemit(e).filter((n: string) => n === KN).length, 1, 'o outro foi ao cemitério');
});

// ───────── Rustic Clachan: ao entrar revele um Kithkin da mão, senão entra virado; {T}: {W}; Reforçar 1—{1}{W}, descarte: contador +1/+1 na criatura alvo
const RC = 'Rustic Clachan', AK = 'Amrou Kithkin';
const revela = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'revelar') : -1;
const recusa = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
prova('Rustic Clachan', 'sem Kithkin na mão entra VIRADO (e não pergunta nada); {T}: {W} quando desvirado', () => {
  const e = cena({ campo: [], mao: [[0, RC], [0, GB], A] }); jogaTerreno(e, RC); ok(virado(e, RC), 'entrou virado'); ok(tem(e, objN(e, 0, RC), 'Land'));
  const f = cena({ campo: [[0, RC]], mao: [A] }); manaTerreno(f, RC); igual(f.jogs[0].reserva.W, 1, '{W}'); igual(reserva(f), 1, 'só {W}');
});
prova('Rustic Clachan', 'revelando um Kithkin da mão (Amrou Kithkin) entra DESVIRADO e o Kithkin continua na mão; recusando revelar, entra virado', () => {
  const e = cena({ campo: [], mao: [[0, RC], [0, AK], A] }); jogaTerreno(e, RC, revela); ok(!virado(e, RC), 'desvirado'); ok(naMaoN(e).includes(AK), 'o Kithkin segue na mão (só revelado)'); ok(naMaoN(e).includes('Ornithopter'));
  const f = cena({ campo: [], mao: [[0, RC], [0, AK], A] }); jogaTerreno(f, RC, recusa); ok(virado(f, RC), 'sem revelar: virado'); ok(naMaoN(f).includes(AK));
  const g = cena({ campo: [], mao: [[0, RC], [0, SA], A] }); let perguntou = false; jogaTerreno(g, RC, (p: any) => { if (p.tipo === 'aMenosQue') perguntou = true; return -1; }); ok(!perguntou, 'sem Kithkin na mão não pergunta'); ok(virado(g, RC));
});
prova('Rustic Clachan', 'Reforçar 1—{1}{W}, descartar da mão: contador +1/+1 na criatura alvo (Urso 3/3); a Clachan vai ao cemitério; sem {W} não oferece; funciona também no turno do oponente (instantâneo)', () => {
  const e = cena({ campo: [[0, GB], [0, PL], [0, WA]], mao: [[0, RC], A] }); usa(e, RC, 0, alvoN(e, GB, 0)); igual(marc(objN(e, 0, GB), '+1/+1'), 1); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(cemit(e).includes(RC), 'descartada'); ok(!naMaoN(e).includes(RC));
  ok(semOferta(cena({ campo: [[0, GB], [0, WA], [0, WA]], mao: [[0, RC], A] }), RC), 'sem {W}'); ok(semOferta(cena({ campo: [[0, GB], [0, PL]], mao: [[0, RC], A] }), RC), 'só uma mana');
  const g = cena({ campo: [[0, GB], [0, PL], [0, WA]], mao: [[0, RC], A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === RC), 'no turno do oponente');
});
prova('Rustic Clachan', 'a habilidade de reforçar só vale na mão: em jogo a Clachan não oferece o reforço (só {T}: {W})', () => {
  const e = cena({ campo: [[0, RC], [0, GB], [0, PL], [0, WA]], mao: [A] }); e.perg = null; M.avancar(e); igual(ativas(e, RC), 0, 'o reforço não está no campo');
});

// ───────── Abandoned Outpost {W} / Bog Wreckage {B}: entra virado; {T}: mana da cor; {T}, sacrifique: uma mana de qualquer cor
const AO = 'Abandoned Outpost';
prova('Abandoned Outpost', 'entra VIRADO; {T}: adiciona {W} (só {W}); a mana não vem no turno em que entra', () => {
  const e = cena({ campo: [], mao: [[0, AO], A] }); jogaTerreno(e, AO); ok(virado(e, AO), 'virado'); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === objN(e, 0, AO).id), 'sem mana');
  const f = cena({ campo: [[0, AO]], mao: [A] }); manaTerreno(f, AO, 0); igual(f.jogs[0].reserva.W, 1); igual(reserva(f), 1); ok(vivo(f, AO), 'o terreno fica');
});
prova('Abandoned Outpost', '{T}, sacrifique: uma mana de qualquer cor (paga {R} do Bolt e {B}); o terreno vai ao cemitério; desvirado ou já virado... precisa estar desvirado para pagar {T}', () => {
  const e = cena({ campo: [[0, AO]], mao: [[0, BO], A] }); ok(podeConjurar(e, BO), 'o sacrifício dá {R}'); const f = cena({ campo: [[0, AO]], mao: [[0, 'Dark Ritual'], A] }); ok(podeConjurar(f, 'Dark Ritual'), 'ou {B}');
  const g = cena({ campo: [[0, AO]], mao: [A] }); manaTerreno(g, AO, 1); igual(reserva(g), 1, 'uma mana'); ok(!vivo(g, AO), 'sacrificado'); ok(cemit(g).includes(AO));
  ok(!podeConjurar(cena({ campo: [[0, AO, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado não paga: {T} é custo');
});
prova('Abandoned Outpost', 'um Outpost só rende uma mana (Wrath of God de quatro manas não); mas paga {1} (Sol Ring) e {W} (Swords); dois Outposts sacrificados pagam {U}{B} (Baleful Strix)', () => {
  ok(!podeConjurar(cena({ campo: [[0, AO]], mao: [[0, 'Wrath of God'], A] }), 'Wrath of God'), 'um Outpost só paga uma mana'); ok(podeConjurar(cena({ campo: [[0, AO]], mao: [[0, 'Sol Ring'], A] }), 'Sol Ring'), 'Sol Ring {1}: uma mana basta'); ok(podeConjurar(cena({ campo: [[0, AO], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), 'um Outpost paga {W}'); ok(podeConjurar(cena({ campo: [[0, AO], [0, AO]], mao: [[0, 'Baleful Strix'], A] }), 'Baleful Strix'), 'dois Outposts sacrificados dão {U}{B}');
});
const BW = 'Bog Wreckage';
prova('Bog Wreckage', 'entra VIRADO; {T}: adiciona {B} (só {B})', () => {
  const e = cena({ campo: [], mao: [[0, BW], A] }); jogaTerreno(e, BW); ok(virado(e, BW), 'virado'); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === objN(e, 0, BW).id), 'sem mana');
  const f = cena({ campo: [[0, BW]], mao: [A] }); manaTerreno(f, BW, 0); igual(f.jogs[0].reserva.B, 1); igual(reserva(f), 1);
});
prova('Bog Wreckage', '{T}, sacrifique: uma mana de qualquer cor ({R} do Bolt, {W}); o terreno vai ao cemitério; virado não paga', () => {
  ok(podeConjurar(cena({ campo: [[0, BW]], mao: [[0, BO], A] }), BO), '{R}'); ok(podeConjurar(cena({ campo: [[0, BW], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), '{W}');
  const g = cena({ campo: [[0, BW]], mao: [A] }); manaTerreno(g, BW, 1); igual(reserva(g), 1); ok(!vivo(g, BW)); ok(cemit(g).includes(BW)); ok(!podeConjurar(cena({ campo: [[0, BW, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado não paga');
});

// ───────── Hellion Crucible: {T}: {C}; {1}{R}, {T}: marcador de pressão; {1}{R}, {T}, remova dois marcadores e sacrifique: Hellion 4/4 vermelho com pressa
const HC = 'Hellion Crucible';
const pressao = (o: any) => marc(o, 'pressure');
prova('Hellion Crucible', 'terreno, {T}: {C} (só incolor: paga {1}, não {R}); entra desvirado', () => {
  const e = cena({ campo: [], mao: [[0, HC], A] }); jogaTerreno(e, HC); ok(!virado(e, HC)); ok(tem(e, objN(e, 0, HC), 'Land'));
  const f = cena({ campo: [[0, HC]], mao: [A] }); manaTerreno(f, HC); igual(f.jogs[0].reserva.C, 1); igual(reserva(f), 1);
});
prova('Hellion Crucible', '{1}{R}, {T}: põe um marcador de pressão (paga Montanha + Wastes; o Crucible vira); sem {R} ou sem a outra mana não oferece', () => {
  const e = cena({ campo: [[0, HC], [0, MT], [0, WA]], mao: [A] }); usa(e, HC, 0); igual(pressao(objN(e, 0, HC)), 1); ok(virado(e, HC)); ok(virado(e, MT) && virado(e, WA), 'pagou {1}{R}');
  const sem = (campo: any[]) => { const f = cena({ campo, mao: [A] }); f.perg = null; M.avancar(f); return ativas(f, HC); };
  igual(sem([[0, HC], [0, MT]]), 0, 'só uma mana'); igual(sem([[0, HC], [0, WA], [0, WA]]), 0, 'sem {R}'); igual(sem([[0, HC, { virada: true }], [0, MT], [0, WA]]), 0, 'virado');
});
prova('Hellion Crucible', 'com dois marcadores: {1}{R}, {T}, remova dois e sacrifique: um Hellion vermelho 4/4 com pressa (ficha); o Crucible vai ao cemitério e o Hellion ataca na hora (40 → 36)', () => {
  const e = cena({ campo: [[0, HC, { obj: { marc: { pressure: 2 } } }], [0, MT], [0, WA]], mao: [A] }); usa(e, HC, 1); const h = fichas(e); igual(h.length, 1); ok(tem(e, h[0], 'Hellion') && tem(e, h[0], 'Creature'), 'Hellion criatura'); igual(pt(e, h[0]), [4, 4]); igual(cor(e, h[0]), 'R'); ok(kw(e, h[0], 'pressa'), 'pressa'); ok(!vivo(e, HC), 'sacrificado'); ok(cemit(e).includes(HC));
  const f = cena({ campo: [[0, HC, { obj: { marc: { pressure: 2 } } }], [0, MT], [0, WA]], mao: [A] }); usa(f, HC, 1); ataca(f, [fichas(f)[0].n]); igual(vida(f, 1), 36, 'o Hellion enjoado ataca com pressa');
});
prova('Hellion Crucible', 'com um marcador só (ou nenhum) a terceira habilidade não é oferecida; com três marcadores gasta dois (o resto some junto com o terreno)', () => {
  const sem = (n: number) => { const f = cena({ campo: [[0, HC, { obj: { marc: { pressure: n } } }], [0, MT], [0, WA]], mao: [A] }); f.perg = null; M.avancar(f); return ativas(f, HC); };
  igual(sem(1), 1, 'só pôr marcador'); igual(sem(0), 1); igual(sem(2), 2, 'com dois: também a de sacrificar');
  const e = cena({ campo: [[0, HC, { obj: { marc: { pressure: 3 } } }], [0, MT], [0, WA]], mao: [A] }); usa(e, HC, 1); igual(fichas(e).length, 1, 'um Hellion só');
});

// ───────── Subspace Anomaly: {T}: {C}; {4}{W}, {T}, sacrifique: duas fichas Oficial 1/1 vermelhas e um terreno-ficha New Planet virado ({T}: mana de qualquer cor)
const SS_ = 'Subspace Anomaly';
prova('Subspace Anomaly', 'terreno que dá {C} ({T}); entra desvirado; não paga {W}', () => {
  const e = cena({ campo: [], mao: [[0, SS_], A] }); jogaTerreno(e, SS_); ok(!virado(e, SS_)); manaTerreno(e, SS_); igual(e.jogs[0].reserva.C, 1); igual(reserva(e), 1);
  ok(!podeConjurar(cena({ campo: [[0, SS_], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), 'só {C}: não paga {W}');
});
prova('Subspace Anomaly', '{4}{W}, {T}, sacrifique: duas fichas Oficial 1/1 vermelhas (criaturas) e um terreno-ficha "New Planet" que entra virado; a Anomaly vai ao cemitério', () => {
  const e = cena({ campo: [[0, SS_], [0, PL], ...T(4, WA)], mao: [A] }); usa(e, SS_, 0); const of = fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Officer')); igual(of.length, 2, 'dois Oficiais'); igual(pt(e, of[0]), [1, 1]); igual(cor(e, of[0]), 'R'); ok(tem(e, of[0], 'Creature'));
  const np = fichas(e).filter((o: any) => o.n === 'New Planet'); igual(np.length, 1, 'New Planet'); ok(tem(e, np[0], 'Land') && tem(e, np[0], 'Planet'), 'terreno Planet'); ok(np[0].virada, 'entra virado'); ok(!vivo(e, SS_), 'sacrificada'); ok(cemit(e).includes(SS_));
});
prova('Subspace Anomaly', 'o New Planet desvirado dá uma mana de QUALQUER cor (paga {R} do Bolt); virado (no turno em que entra) não dá', () => {
  const e = cena({ campo: [[0, SS_], [0, PL], ...T(4, WA)], mao: [[0, BO], A] }); usa(e, SS_, 0); const np = fichas(e).find((o: any) => o.n === 'New Planet'); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === np.id), 'virado: sem mana');
  np.virada = false; ok(M.fontesDeMana(e, 0).some((x: any) => x.id === np.id), 'desvirado dá mana'); for (const id of e.campo) if (e.objs[id].ctrl === 0 && e.objs[id].n !== 'New Planet') e.objs[id].virada = true; e.perg = null; ok(podeConjurar(e, BO), 'o Planet paga {R}');
});
prova('Subspace Anomaly', 'sem {W}, com só quatro manas, ou virada, a habilidade de sacrificar não é oferecida', () => {
  const sem = (campo: any[]) => { const f = cena({ campo, mao: [A] }); f.perg = null; M.avancar(f); return ativas(f, SS_); };
  igual(sem([[0, SS_], ...T(5, WA)]), 0, 'sem {W}'); igual(sem([[0, SS_], [0, PL], ...T(3, WA)]), 0, 'quatro manas'); igual(sem([[0, SS_, { virada: true }], [0, PL], ...T(4, WA)]), 0, 'virada'); igual(sem([[0, SS_], [0, PL], ...T(4, WA)]), 1, 'completo (a de {C} é mana, não conta)');
});

// ───────── Storm Crow {1}{U}: criatura Pássaro 1/2 com voar
const SC = 'Storm Crow';
prova('Storm Crow', '{1}{U} criatura Pássaro 1/2 azul com voar; sem {U} não conjura', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, SC], A] }); ok(podeConjurar(e, SC)); joga(e, SC); const o = objN(e, 0, SC); ok(tem(e, o, 'Creature') && tem(e, o, 'Bird'), 'Pássaro'); igual(pt(e, o), [1, 2]); ok(kw(e, o, 'voar'), 'voar'); igual(cor(e, o), 'U');
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, SC], A] }), SC), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS]], mao: [[0, SC], A] }), SC), 'uma mana só');
});
prova('Storm Crow', 'voar: o Gigante do oponente não bloqueia (40 → 39); a Serra Angel (voar) bloqueia e mata o Corvo', () => {
  const e = cena({ campo: [[0, SC], [1, HG]], mao: [A] }); ataca(e, [SC], bloqueia); igual(vida(e, 1), 39, 'sem bloqueio possível'); ok(vivo(e, SC));
  const f = cena({ campo: [[0, SC], [1, SA]], mao: [A] }); ataca(f, [SC], bloqueia); igual(vida(f, 1), 40, 'a Serra bloqueou'); ok(!vivo(f, SC), 'o Corvo 1/2 morreu para 4 de dano');
});
prova('Storm Crow', 'toughness 2: sobrevive a 1 de dano (Bonesplitter não) e morre para o Lightning Bolt; enjoado não ataca no turno em que entra', () => {
  const e = cena({ campo: [[0, SC], [0, MT], [1, GB]], mao: [[0, BO], A] }); joga(e, BO, alvoN(e, SC, 0)); ok(!vivo(e, SC), 'Bolt matou');
  const f = cena({ campo: [[0, SC, { obj: { doente: true } }]], mao: [A] }); ate(f, 'atacar'); ok(f.turno.n > 2, 'enjoado: o turno nem chega ao combate');
});

// ───────── Wall of Stone {1}{R}{R}: Muralha 0/8 com defensor
const WS = 'Wall of Stone';
prova('Wall of Stone', '{1}{R}{R} criatura Muralha 0/8 vermelha com defensor; sem {R}{R} não conjura', () => {
  const e = cena({ campo: [...T(2, MT), [0, WA]], mao: [[0, WS], A] }); ok(podeConjurar(e, WS)); joga(e, WS); const o = objN(e, 0, WS); ok(tem(e, o, 'Creature') && tem(e, o, 'Wall'), 'Muralha'); igual(pt(e, o), [0, 8]); ok(kw(e, o, 'defensor'), 'defensor'); igual(cor(e, o), 'R');
  ok(!podeConjurar(cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, WS], A] }), WS), 'só um {R}'); ok(!podeConjurar(cena({ campo: T(2, MT), mao: [[0, WS], A] }), WS), 'só duas manas');
});
prova('Wall of Stone', 'defensor: não pode atacar (mesmo sem enjoo); como atacante nem é oferecida', () => {
  const e = cena({ campo: [[0, WS], [0, GB]], mao: [A] }); forte(e); ate(e, 'atacar'); ok(!e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === WS), 'Muralha não é atacante possível'); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === GB), 'o Urso é');
});
prova('Wall of Stone', 'bloqueia sem morrer: o Urso (2 de dano) não a mata e ela não causa dano de volta (poder 0); o Gigante 3 e a Serra 4 atacando em bloqueios separados também não a matam', () => {
  const f = cena({ campo: [[0, GB], [1, WS]], mao: [A] }); ataca(f, [GB], bloqueia); igual(vida(f, 1), 40, 'a Muralha bloqueou'); ok(vivo(f, GB, 0), 'o Urso não sofre dano (poder 0)'); igual(objN(f, 1, WS).dano || 0, 2, '2 de dano marcado'); ok(vivo(f, WS, 1), 'Muralha viva');
  const g = cena({ campo: [[0, HG], [0, SA], [1, WS]], mao: [A] }); ataca(g, [HG, SA], bloqueia); ok(vivo(g, WS, 1), '3 ou 4 de dano (não os 7 juntos) não matam');
});
prova('Wall of Stone', 'resistência 8: com 7 de dano marcado o Lightning Bolt (3) a mata; com 4 marcados + 3 = 7 ela vive', () => {
  const e = cena({ campo: [[1, WS, { obj: { dano: 7 } }], [0, MT], [0, MT]], mao: [[0, BO], A] }); joga(e, BO, alvoN(e, WS, 1)); ok(!vivo(e, WS, 1), '7 + 3 ≥ 8: morreu'); 
  const f = cena({ campo: [[1, WS, { obj: { dano: 4 } }], [0, MT]], mao: [[0, BO], A] }); joga(f, BO, alvoN(f, WS, 1)); ok(vivo(f, WS, 1), '4 + 3 = 7 < 8: vive');
});

// ───────── Elephant Guide {2}{G}: Aura; criatura encantada +3/+3; quando a encantada morre, ficha Elefante 3/3 verde
const EG = 'Elephant Guide', DB = 'Doom Blade';
prova('Elephant Guide', '{2}{G} Aura encantar criatura: Urso fica 5/5 (e a Aura no campo); sem {G} não conjura; sem criatura não conjura', () => {
  const e = cena({ campo: [[0, GB], [0, FO], ...T(2, WA)], mao: [[0, EG], A] }); ok(podeConjurar(e, EG)); joga(e, EG, alvoN(e, GB, 0)); ok(tem(e, objN(e, 0, EG), 'Aura') && tem(e, objN(e, 0, EG), 'Enchantment'), 'Aura'); igual(pt(e, objN(e, 0, GB)), [5, 5]); igual(cor(e, objN(e, 0, EG)), 'G');
  ok(!podeConjurar(cena({ campo: [[0, GB], ...T(3, WA)], mao: [[0, EG], A] }), EG), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, EG], A] }), EG), 'sem criatura'); 
});
prova('Elephant Guide', 'pode encantar a criatura do oponente (Gigante 6/6; a minha não muda); se a criatura do oponente morrer, EU ganho o Elefante (a Aura é minha)', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA), [0, GB], [1, HG], [0, SW], [0, SW]], mao: [[0, EG], [0, DB], A] }); joga(e, EG, alvoN(e, HG, 1)); igual(pt(e, objN(e, 1, HG)), [6, 6]); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  const f = cena({ campo: [[0, FO], ...T(2, WA), [1, HG], [0, SW], [0, SW]], mao: [[0, EG], [0, DB], A] }); joga(f, EG, alvoN(f, HG, 1)); joga(f, DB, alvoN(f, HG, 1)); ok(!vivo(f, HG, 1), 'Gigante morreu'); igual(fichas(f, 0).length, 1, 'o Elefante é MEU'); igual(fichas(f, 1).length, 0, 'não do oponente');
});
prova('Elephant Guide', 'quando a encantada MORRE (Doom Blade no Urso 5/5): ficha Elefante 3/3 verde para mim; a Aura vai ao cemitério', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA), [0, GB], [0, SW], [0, SW]], mao: [[0, EG], [0, DB], A] }); joga(e, EG, alvoN(e, GB, 0)); joga(e, DB, alvoN(e, GB, 0)); ok(!vivo(e, GB, 0), 'Urso morreu'); ok(cemit(e).includes(GB) && cemit(e).includes(EG), 'Urso e Aura no cemitério');
  const f = fichas(e); igual(f.length, 1, 'um Elefante'); ok(tem(e, f[0], 'Elephant') && tem(e, f[0], 'Creature'), 'Elefante'); igual(pt(e, f[0]), [3, 3]); igual(cor(e, f[0]), 'G');
});
prova('Elephant Guide', 'dano de combate também é "morrer": Urso 5/5 bloqueado por Gigante + Serra (7 de dano) morre e vira Elefante; sem morrer (só devolvida à mão) não há Elefante', () => {
  const e = cena({ campo: [[0, GB, { obj: { marc: { '+1/+1': 0 } } }], [0, FO], ...T(2, WA), [1, HG], [1, SA]], mao: [[0, EG], A] }); joga(e, EG, alvoN(e, GB, 0)); ataca(e, [GB], bloqueiaCom(e, HG, SA)); ok(!vivo(e, GB, 0), 'o Urso morreu no combate'); igual(fichas(e).length, 1, 'Elefante');
  const f = cena({ campo: [[0, FO], ...T(2, WA), [0, GB], [0, IS], [0, IS]], mao: [[0, EG], [0, 'Unsummon'], A] }); joga(f, EG, alvoN(f, GB, 0)); joga(f, 'Unsummon', alvoN(f, GB, 0)); ok(!vivo(f, GB, 0)); igual(fichas(f).length, 0, 'devolver à mão não é morrer'); ok(cemit(f).includes(EG), 'a Aura cai');
});
prova('Elephant Guide', 'se a Aura sai antes (vai ao cemitério sem a criatura morrer) o Urso volta a 2/2 e NÃO nasce Elefante', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA), [0, GB]], mao: [[0, EG], A] }); joga(e, EG, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [5, 5]); M.mover(e, objN(e, 0, EG).id, 'cemiterio'); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(fichas(e).length, 0, 'nenhum Elefante'); ok(cemit(e).includes(EG)); ok(vivo(e, GB, 0));
});

// ───────── Alive // Well: Alive {3}{G}: Centauro 3/3 verde; Well {W}: 2 de vida por criatura minha; Fuse
const AL = 'Alive';
const usaFace = (e: any, n: string, face: any, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const facesDe = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n).map((o: any) => o.face).sort((a: any, b: any) => String(a).localeCompare(String(b))); };
prova('Alive', 'metades pelo custo: só Florestas oferecem Alive ({3}{G}); só uma Planície oferece Well ({W}); cinco manas com G e W oferecem as duas e a fusão; nenhuma mana, nada; são feitiços', () => {
  igual(facesDe(cena({ campo: T(4, FO), mao: [[0, AL], A] }), AL), ['esq'], 'só Alive'); igual(facesDe(cena({ campo: [[0, PL]], mao: [[0, AL], A] }), AL), [0], 'só Well'); igual(facesDe(cena({ campo: [...T(4, FO), [0, PL]], mao: [[0, AL], A] }), AL), [0, 'esq', 'fundida'].sort((a: any, b: any) => String(a).localeCompare(String(b))), 'as duas e a fusão');
  ok(!podeConjurar(cena({ campo: T(3, FO), mao: [[0, AL], A] }), AL), 'três não'); const e = cena({ campo: T(4, FO), mao: [[0, AL], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === AL)], 'Sorcery'), 'feitiço');
});
prova('Alive', 'Alive: uma ficha Centauro 3/3 verde (criatura); o feitiço vai ao cemitério; Well não acontece (sem vida ganha)', () => {
  const e = cena({ campo: [...T(4, FO), [0, PL]], mao: [[0, AL], A] }); usaFace(e, AL, 'esq'); const f = fichas(e); igual(f.length, 1); ok(tem(e, f[0], 'Centaur') && tem(e, f[0], 'Creature'), 'Centauro'); igual(pt(e, f[0]), [3, 3]); igual(cor(e, f[0]), 'G'); igual(vida(e, 0), 40, 'sem vida'); ok(cemit(e).includes(AL));
});
prova('Alive', 'Well: ganho 2 de vida por criatura que EU controlo (duas criaturas minhas + uma do oponente: 40 → 44); sem criaturas, 0; nenhuma ficha', () => {
  const e = cena({ campo: [[0, PL], [0, GB], [0, HG], [1, SA]], mao: [[0, AL], A] }); usaFace(e, AL, 0); igual(vida(e, 0), 44); igual(fichas(e).length, 0, 'Well não cria ficha');
  const f = cena({ campo: [[0, PL], [1, SA]], mao: [[0, AL], A] }); usaFace(f, AL, 0); igual(vida(f, 0), 40, 'nenhuma criatura minha');
});
prova('Alive', 'Fuse (fundida): Alive primeiro, o Centauro conta para Well: duas criaturas minhas + Centauro = 3 → 40 → 46; custa {3}{G}{W}', () => {
  const e = cena({ campo: [...T(4, FO), [0, PL], [0, GB], [0, HG]], mao: [[0, AL], A] }); usaFace(e, AL, 'fundida'); igual(fichas(e).length, 1, 'Centauro'); igual(vida(e, 0), 46); ok(cemit(e).includes(AL), 'um feitiço só no cemitério');
  ok(!podeConjurar(cena({ campo: [[0, PL], ...T(3, FO)], mao: [[0, AL], A] }), AL) || !facesDe(cena({ campo: [[0, PL], ...T(3, FO)], mao: [[0, AL], A] }), AL).includes('fundida'), 'quatro manas não fundem');
});

// ───────── Breaking // Entering: Breaking {U}{B}: o jogador alvo mói oito; Entering {4}{B}{R}: criatura de qualquer cemitério vem para mim com pressa; Fuse
const BK = 'Breaking';
prova('Breaking', 'metades pelo custo: Ilha + Pântano oferecem só Breaking; as oito manas (4 + B R U B) oferecem as duas e a fusão; seis (4 + B R) só Entering; são feitiços', () => {
  igual(facesDe(cena({ campo: [[0, IS], [0, SW]], mao: [[0, BK], A] }), BK), ['esq'], 'só Breaking'); igual(facesDe(cena({ campo: [...T(4, WA), [0, SW], [0, MT]], mao: [[0, BK], A] }), BK), [0], 'só Entering');
  igual(facesDe(cena({ campo: [...T(4, WA), [0, SW], [0, SW], [0, MT], [0, IS]], mao: [[0, BK], A] }), BK), [0, 'esq', 'fundida'].sort((a: any, b: any) => String(a).localeCompare(String(b))), 'as três'); ok(!podeConjurar(cena({ campo: [[0, IS]], mao: [[0, BK], A] }), BK), 'sem {B}');
  const e = cena({ campo: [[0, IS], [0, SW]], mao: [[0, BK], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === BK)], 'Sorcery'), 'feitiço');
});
prova('Breaking', 'Breaking: o jogador alvo mói oito (o oponente: grimório −8 e cemitério +8); em mim mesmo também', () => {
  const e = cena({ campo: [[0, IS], [0, SW]], mao: [[0, BK], A] }); const g0 = grim(e, 1); usaFace(e, BK, 'esq', alvoJ(1)); igual(grim(e, 1), g0 - 8); igual(cemit(e, 1).length, 8); igual(cemit(e, 0).length, 1, 'só o feitiço no meu');
  const f = cena({ campo: [[0, IS], [0, SW]], mao: [[0, BK], A] }); const g1 = grim(f, 0); usaFace(f, BK, 'esq', alvoJ(0)); igual(grim(f, 0), g1 - 8); igual(cemit(f, 0).length, 9, 'oito moídas + o feitiço');
});
prova('Breaking', 'Entering: criatura do cemitério do OPONENTE entra sob meu controle com pressa (ataca na hora, 40 → 37); a do MEU cemitério também; sem criatura nenhuma nos cemitérios nada acontece', () => {
  const e = cena({ campo: [...T(4, WA), [0, SW], [0, MT]], mao: [[0, BK], A] }); noCem(e, HG, 1); usaFace(e, BK, 0); ok(vivo(e, HG, 0), 'Gigante é meu'); ok(kw(e, objN(e, 0, HG), 'pressa'), 'pressa'); ok(!cemit(e, 1).includes(HG), 'saiu do cemitério do oponente'); ataca(e, [HG]); igual(vida(e, 1), 37);
  const f = cena({ campo: [...T(4, WA), [0, SW], [0, MT]], mao: [[0, BK], A] }); noCem(f, GB, 0); usaFace(f, BK, 0); ok(vivo(f, GB, 0), 'a do meu cemitério também');
  const g = cena({ campo: [...T(4, WA), [0, SW], [0, MT]], mao: [[0, BK], A] }); usaFace(g, BK, 0); igual(noCampo(g, 0).length, 6, 'nada entrou (sem criatura no cemitério)');
});
prova('Breaking', 'Entering só pega CRIATURA: com só um Sol Ring no cemitério nada entra; e a criatura perde a pressa no turno seguinte (ainda sob meu controle)', () => {
  const e = cena({ campo: [...T(4, WA), [0, SW], [0, MT]], mao: [[0, BK], A] }); noCem(e, SR, 1); usaFace(e, BK, 0); ok(!vivo(e, SR, 0), 'Sol Ring não'); ok(cemit(e, 1).includes(SR));
  const f = cena({ campo: [...T(4, WA), [0, SW], [0, MT]], mao: [[0, BK], A] }); noCem(f, HG, 1); usaFace(f, BK, 0); proximoTurno(f); ok(vivo(f, HG, 0), 'segue minha'); ok(!kw(f, objN(f, 0, HG), 'pressa'), 'sem pressa agora');
});
prova('Breaking', 'Fuse: Breaking primeiro (oponente mói 8), depois Entering pega uma criatura moída (Urso no grimório do oponente → meu campo)', () => {
  const e = cena({ campo: [...T(4, WA), [0, SW], [0, SW], [0, MT], [0, IS]], mao: [[0, BK], A] }); e.jogs[1].zonas.grimorio.length = 0; for (let i = 0; i < 8; i++) e.por(1, GB, { zona: 'grimorio' }); usaFace(e, BK, 'fundida', alvoJ(1)); ok(vivo(e, GB, 0), 'um Urso moído entrou do meu lado'); igual(cemit(e, 1).length, 7, 'sete restam'); igual(objN(e, 0, GB).ctrl, 0);
});

// ───────── Altar of Shadows {7}: no início da minha 1ª principal, {B} por marcador de carga; {7}, {T}: destrua criatura alvo, depois ponha um marcador de carga
const AS = 'Altar of Shadows';
const carga = (o: any) => marc(o, 'charge');
const segueFase = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
/** vai ao início da MINHA primeira principal e deixa o gatilho resolver (a mana fica na reserva) */
const naMinhaPrincipal = (e: any) => { andaAte(e, 'manutencao'); andaAte(e, 'final'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); M.avancar(e, (x: any) => x.turno.passo === 'principal1'); segueFase(e); resolveTudo(e); };
prova('Altar of Shadows', '{7} artefato incolor (sem marcador ao entrar); sem 7 manas não conjura', () => {
  const e = cena({ campo: T(7, WA), mao: [[0, AS], A] }); ok(podeConjurar(e, AS)); joga(e, AS); const o = objN(e, 0, AS); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature'), 'artefato'); igual(cor(e, o), ''); igual(carga(o), 0); ok(!podeConjurar(cena({ campo: T(6, WA), mao: [[0, AS], A] }), AS), 'seis não');
});
prova('Altar of Shadows', '{7},{T}: destrói a criatura alvo (a Serra do oponente; a minha também pode) e DEPOIS põe um marcador de carga; o Altar vira', () => {
  const e = cena({ campo: [[0, AS], ...T(7, WA), [1, SA]], mao: [A] }); usa(e, AS, 0, alvoN(e, SA, 1)); ok(!vivo(e, SA, 1), 'destruída'); igual(carga(objN(e, 0, AS)), 1, 'um marcador'); ok(virado(e, AS), 'virou'); ok(cemit(e, 1).includes(SA));
  const f = cena({ campo: [[0, AS], ...T(7, WA), [0, GB]], mao: [A] }); usa(f, AS, 0, alvoN(f, GB, 0)); ok(!vivo(f, GB, 0), 'a minha também'); igual(carga(objN(f, 0, AS)), 1);
});
prova('Altar of Shadows', 'sem criatura alvo em jogo, com só seis manas além dele, ou virado a habilidade não é oferecida; completa, é', () => {
  const sem = (campo: any[]) => { const f = cena({ campo, mao: [A] }); f.perg = null; M.avancar(f); return ativas(f, AS); };
  igual(sem([[0, AS], ...T(7, WA)]), 0, 'sem alvo'); igual(sem([[0, AS], ...T(6, WA), [1, SA]]), 0, 'seis manas'); igual(sem([[0, AS, { virada: true }], ...T(7, WA), [1, SA]]), 0, 'virado'); igual(sem([[0, AS], ...T(7, WA), [1, SA]]), 1, 'completo');
});
prova('Altar of Shadows', 'no início da minha primeira principal: {B} por marcador (2 marcadores → 2 de {B} na reserva); sem marcador, nada; só {B}', () => {
  const e = cena({ campo: [[0, AS, { obj: { marc: { charge: 2 } } }]], mao: [A], passo: 'final' }); naMinhaPrincipal(e); igual(e.jogs[0].reserva.B || 0, 2, 'dois {B}'); igual(reserva(e), 2, 'só preta');
  const f = cena({ campo: [[0, AS]], mao: [A], passo: 'final' }); naMinhaPrincipal(f); igual(reserva(f), 0, 'sem marcador');
});
prova('Altar of Shadows', 'só na minha principal: no turno do oponente não adiciona nada; no meu, 3 marcadores → {B}{B}{B} (só preta)', () => {
  const e = cena({ campo: [[0, AS, { obj: { marc: { charge: 3 } } }]], mao: [A], passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); igual(reserva(e), 0, 'turno do oponente');
  const f = cena({ campo: [[0, AS, { obj: { marc: { charge: 3 } } }], [1, GB]], mao: [A], passo: 'final' }); naMinhaPrincipal(f); igual(f.jogs[0].reserva.B, 3, 'três {B}'); igual(reserva(f), 3);
});

// ───────── Amrou Kithkin {W}{W}: 1/1; não pode ser bloqueada por criaturas de poder 3 ou mais
const AMK = 'Amrou Kithkin';
prova('Amrou Kithkin', '{W}{W} criatura Kithkin branca 1/1; sem {W}{W} não conjura', () => {
  const e = cena({ campo: T(2, PL), mao: [[0, AMK], A] }); ok(podeConjurar(e, AMK)); joga(e, AMK); const o = objN(e, 0, AMK); ok(tem(e, o, 'Creature') && tem(e, o, 'Kithkin'), 'Kithkin'); igual(pt(e, o), [1, 1]); igual(cor(e, o), 'W');
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, WA]], mao: [[0, AMK], A] }), AMK), 'só um {W}');
});
prova('Amrou Kithkin', 'Gigante (poder 3) e Serra (poder 4) NÃO podem bloqueá-la: o bloqueio nem é oferecido e ela causa 1 de dano (40 → 39)', () => {
  const e = cena({ campo: [[0, AMK], [1, HG], [1, SA]], mao: [A] }); let ofereceu = false; ataca(e, [AMK], (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((o: any) => o.a === 'bloquear')) ofereceu = true; return bloqueia(p); }); ok(!ofereceu, 'bloqueio não oferecido'); igual(vida(e, 1), 39); ok(vivo(e, AMK, 0));
});
prova('Amrou Kithkin', 'poder 2 pode bloquear (o Urso 2/2 bloqueia e mata a Kithkin 1/1); poder 0 (Wall of Stone) também; com Urso e Gigante o Gigante não pôde e o Urso bloqueou', () => {
  const e = cena({ campo: [[0, AMK], [1, GB]], mao: [A] }); ataca(e, [AMK], bloqueia); igual(vida(e, 1), 40, 'o Urso bloqueou'); ok(!vivo(e, AMK, 0), 'a Kithkin morreu');
  const f = cena({ campo: [[0, AMK], [1, 'Wall of Stone']], mao: [A] }); ataca(f, [AMK], bloqueia); igual(vida(f, 1), 40, 'a Muralha (poder 0) bloqueia'); ok(vivo(f, AMK, 0), 'sobreviveu: a Muralha não causa dano');
  const g = cena({ campo: [[0, AMK], [1, GB], [1, HG]], mao: [A] }); ataca(g, [AMK], bloqueiaCom(g, HG, GB)); ok(!vivo(g, AMK, 0), 'o Urso bloqueou (o Gigante não pôde)'); igual(vida(g, 1), 40);
});
prova('Amrou Kithkin', 'a restrição olha o poder ATUAL: o Urso com um contador +1/+1 (poder 3) não pode bloqueá-la (40 → 39)', () => {
  const e = cena({ campo: [[0, AMK], [1, GB, { obj: { marc: { '+1/+1': 1 } } }]], mao: [A] }); igual(M.poder(e, objN(e, 1, GB)), 3); ataca(e, [AMK], bloqueia); igual(vida(e, 1), 39, 'Urso 3/3 (contador): poder 3 não bloqueia'); ok(vivo(e, AMK, 0));
});
prova('Amrou Kithkin', 'só ela tem a restrição: o Urso do meu lado (poder 2) é bloqueado normalmente pelo Gigante (o Gigante pode bloquear qualquer outra criatura)', () => {
  const e = cena({ campo: [[0, AMK], [0, GB], [1, HG]], mao: [A] }); ataca(e, [GB], bloqueia); igual(vida(e, 1), 40, 'o Gigante bloqueou o Urso'); ok(!vivo(e, GB, 0));
});

// ───────── Thunder Totem {3}: {T}: {W}; {1}{W}{W}: até o fim do turno vira um Espírito artefato criatura branco 2/2 com voar e iniciativa
const TT = 'Thunder Totem';
prova('Thunder Totem', '{3} artefato incolor; {T}: adiciona {W} (só {W}: paga a mágica de {W})', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, TT], A] }); ok(podeConjurar(e, TT)); joga(e, TT); const o = objN(e, 0, TT); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature'), 'artefato, não criatura'); igual(cor(e, o), ''); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, TT], A] }), TT), 'duas manas não');
  const f = cena({ campo: [[0, TT]], mao: [A] }); manaTerreno(f, TT); igual(f.jogs[0].reserva.W, 1); igual(reserva(f), 1); ok(virado(f, TT));
});
prova('Thunder Totem', '{1}{W}{W}: vira Espírito artefato criatura branco 2/2 com voar e iniciativa (first strike) até o fim do turno; o mesmo objeto; sem {W}{W} não oferece', () => {
  const e = cena({ campo: [[0, TT], [0, PL], [0, PL], [0, WA]], mao: [A] }); const id = objN(e, 0, TT).id; usa(e, TT, 0); const o = objN(e, 0, TT); igual(o.id, id, 'mesmo objeto'); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact') && tem(e, o, 'Spirit'), 'Espírito artefato criatura'); igual(pt(e, o), [2, 2]); igual(cor(e, o), 'W'); ok(kw(e, o, 'voar') && kw(e, o, 'primeiroAtaque'), 'voar e primeiro ataque');
  const sem = (campo: any[]) => { const f = cena({ campo, mao: [A] }); f.perg = null; M.avancar(f); return ativas(f, TT); };
  igual(sem([[0, TT], [0, WA], [0, WA]]), 0, 'só o {W} do próprio Totem'); igual(sem([[0, TT], [0, PL], [0, WA]]), 1, 'o Totem também vira para pagar {W}: Planície + Totem + Wastes'); igual(sem([[0, TT], [0, PL]]), 0, 'sem a terceira mana'); 
});
prova('Thunder Totem', 'ataca no ar: o Gigante não bloqueia (40 → 38); o Corvo do oponente (voar 1/2) bloqueia e morre sem causar dano (primeiro ataque 2 de dano)', () => {
  const e = cena({ campo: [[0, TT], [0, PL], [0, PL], [0, WA], [1, HG]], mao: [A] }); usa(e, TT, 0); ataca(e, [TT], bloqueia); igual(vida(e, 1), 38, 'sem bloqueio possível');
  const f = cena({ campo: [[0, TT], [0, PL], [0, PL], [0, WA], [1, SC]], mao: [A] }); usa(f, TT, 0); ataca(f, [TT], bloqueia); ok(!vivo(f, SC, 1), 'o Corvo morreu'); ok(vivo(f, TT, 0), 'o Totem não levou dano (primeiro ataque)'); igual(vida(f, 1), 40, 'bloqueado');
});
prova('Thunder Totem', 'a animação dura só até o fim do turno: depois volta a ser artefato incolor, não criatura, sem voar', () => {
  const e = cena({ campo: [[0, TT], [0, PL], [0, PL], [0, WA]], mao: [A] }); usa(e, TT, 0); ok(tem(e, objN(e, 0, TT), 'Creature')); proximoTurno(e); ok(!tem(e, objN(e, 0, TT), 'Creature'), 'voltou'); igual(cor(e, objN(e, 0, TT)), '', 'incolor de novo'); ok(!kw(e, objN(e, 0, TT), 'voar'));
});

// ───────── Warrant // Warden: Warrant {W/U}{W/U} instantâneo: criatura atacante ou bloqueadora alvo vai ao TOPO do grimório do dono; Warden {3}{W}{U} feitiço: Esfinge 4/4 branca e azul com voar e vigilância
const WR = 'Warrant';
const noPasso = (e: any, passo: string, f = (_p: any) => -1) => { for (let g = 0; g < 60 && !(e.turno.passo === passo && e.perg?.tipo === 'acao'); g++) { const p = e.perg; ok(p, 'sem pergunta'); const k = f(p); M.responder(e, k >= 0 ? k : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); } ok(e.turno.passo === passo, 'chegou em ' + passo); };
const topo = (e: any, j: number) => { const gr = e.jogs[j].zonas.grimorio; return e.objs[gr[gr.length - 1]]?.n; };
prova('Warrant', 'metades: duas Planícies pagam Warrant (híbrido {W/U}{W/U}, também com duas Ilhas) e só ele; cinco manas com W e U oferecem Warden; Warrant é instantâneo e Warden feitiço', () => {
  const e = cena({ campo: [[0, GB], ...T(2, PL)], mao: [[0, WR], A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); noPasso(e, 'atacantes', (p: any) => -1); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WR && o.face === 'esq'), 'Warrant oferecido com duas Planícies'); ok(tem(e, e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === WR)], 'Instant'), 'instantâneo');
  const f = cena({ campo: [[0, GB], ...T(2, IS)], mao: [[0, WR], A] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); noPasso(f, 'atacantes'); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === WR && o.face === 'esq'), 'com duas Ilhas também');
  igual(facesDe(cena({ campo: [...T(3, WA), [0, PL], [0, IS]], mao: [[0, WR], A] }), WR), [0], 'sem combate só Warden');
});
prova('Warrant', 'Warrant na minha atacante (Urso): vai ao topo do MEU grimório (dono); sai do combate e não causa dano', () => {
  const e = cena({ campo: [[0, GB], ...T(2, PL)], mao: [[0, WR], A] }); const g0 = grim(e, 0); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); noPasso(e, 'atacantes'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WR && o.face === 'esq'); resolveTudo(e, alvoN(e, GB, 0));
  ok(!vivo(e, GB, 0), 'saiu'); igual(grim(e, 0), g0 + 1, 'grimório +1'); igual(topo(e, 0), GB, 'no topo'); igual(vida(e, 1), 40, 'sem dano'); ok(cemit(e).includes(WR), 'Warrant no cemitério');
});
prova('Warrant', 'Warrant na criatura que BLOQUEIA (Gigante do oponente): vai ao topo do grimório do DONO (o oponente), não do meu; o atacante segue bloqueado (sem dano ao oponente)', () => {
  const e = cena({ campo: [[0, GB], [1, HG], ...T(2, PL)], mao: [[0, WR], A] }); const g1 = grim(e, 1); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); noPasso(e, 'bloqueadores', bloqueia);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WR && o.face === 'esq'); resolveTudo(e, alvoN(e, HG, 1)); ok(!vivo(e, HG, 1), 'o bloqueador saiu'); igual(grim(e, 1), g1 + 1); igual(topo(e, 1), HG, 'topo do grimório do oponente'); ok(vivo(e, GB, 0), 'o Urso não tomou dano do Gigante');
});
prova('Warrant', 'criatura que não ataca nem bloqueia NÃO é alvo: Warrant nem é oferecido sem combate (só Warden se der)', () => {
  const e = cena({ campo: [[0, GB], [1, HG], ...T(2, PL)], mao: [[0, WR], A] }); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WR), 'sem alvo legal');
});
prova('Warrant', 'Warden: Esfinge 4/4 branca e azul (ficha) com voar e vigilância; custa {3}{W}{U}; Warrant não acontece junto', () => {
  const e = cena({ campo: [...T(3, WA), [0, PL], [0, IS]], mao: [[0, WR], A] }); usaFace(e, WR, 0); const f = fichas(e); igual(f.length, 1); ok(tem(e, f[0], 'Sphinx') && tem(e, f[0], 'Creature'), 'Esfinge'); igual(pt(e, f[0]), [4, 4]); igual(cor(e, f[0]), 'WU'); ok(kw(e, f[0], 'voar') && kw(e, f[0], 'vigilancia'), 'voar e vigilância'); ok(cemit(e).includes(WR));
  ok(!facesDe(cena({ campo: [...T(3, WA), [0, PL]], mao: [[0, WR], A] }), WR).includes(0), 'sem {U} não');
});

// ───────── D-7 Battle Cruiser {1}{R}: Nave Espacial; Estação (virar outra criatura: marcadores = poder, só como feitiço); 3+: 2/1 Klingon pressa no início do combate, sacrificado no fim; 8+: criatura voar
const DC = 'D-7 Battle Cruiser';
const estaciona = (e: any, quem: string) => { e.perg = null; M.avancar(e); ativa(e, DC, 0); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o]?.n === quem && e.objs[o.id ?? o.o].ctrl === 0)); };
const klingons = (e: any) => fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Klingon'));
prova('D-7 Battle Cruiser', '{1}{R} artefato Nave Espacial vermelho (não criatura com poucos marcadores); sem {R} não conjura', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, DC], A] }); ok(podeConjurar(e, DC)); joga(e, DC); const o = objN(e, 0, DC); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && !tem(e, o, 'Creature'), 'Nave Espacial artefato'); igual(cor(e, o), 'R'); igual(carga(o), 0);
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, DC], A] }), DC), 'sem {R}');
});
prova('D-7 Battle Cruiser', 'Estação: vira outra criatura minha (mesmo enjoada) e põe marcadores = poder dela (Gigante 3 → 3; Urso 2 → 5); não vira se não há outra criatura', () => {
  const e = cena({ campo: [[0, DC], [0, HG, { obj: { doente: true } }], [0, GB]], mao: [A] }); estaciona(e, HG); igual(carga(objN(e, 0, DC)), 3); ok(virado(e, HG), 'o Gigante virou'); estaciona(e, GB); igual(carga(objN(e, 0, DC)), 5); ok(virado(e, GB));
  ok(semOferta(cena({ campo: [[0, DC]], mao: [A] }), DC), 'sem criatura não estaciona'); ok(semOferta(cena({ campo: [[0, DC], [1, HG]], mao: [A] }), DC), 'criatura do oponente não conta');
});
prova('D-7 Battle Cruiser', 'Estação só como feitiço: não oferece no turno do oponente; e criatura já virada não serve', () => {
  const g = cena({ campo: [[0, DC], [0, HG]], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === DC), 'turno do oponente');
  ok(semOferta(cena({ campo: [[0, DC], [0, HG, { virada: true }]], mao: [A] }), DC), 'Gigante virado');
});
prova('D-7 Battle Cruiser', '3+: no início do MEU combate cria um Klingon Guerreiro 2/1 vermelho com pressa (ataca na hora, 40 → 38) e sacrifica no início do próximo final; com 2 marcadores não cria', () => {
  const e = cena({ campo: [[0, DC, { obj: { marc: { charge: 3 } } }]], mao: [A] }); forte(e); ate(e, 'atacar'); const k = klingons(e); igual(k.length, 1, 'um Klingon'); ok(tem(e, k[0], 'Warrior') && tem(e, k[0], 'Creature'), 'Guerreiro'); igual(pt(e, k[0]), [2, 1]); igual(cor(e, k[0]), 'R'); ok(kw(e, k[0], 'pressa'), 'pressa');
  atacaCom(e, k[0]); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 38, 'atacou com pressa'); andaAte(e, 'final'); andaAte(e, 'manutencao'); igual(klingons(e).length, 0, 'sacrificado no final');
  const f = cena({ campo: [[0, DC, { obj: { marc: { charge: 2 } } }], [0, GB]], mao: [A] }); forte(f); ate(f, 'atacar'); igual(klingons(f).length, 0, 'com 2 não cria');
});
prova('D-7 Battle Cruiser', '3+ conta ≥ 3 (não só 3): com 7 marcadores ainda cria um só Klingon por combate; no combate do OPONENTE não cria', () => {
  const e = cena({ campo: [[0, DC, { obj: { marc: { charge: 7 } } }]], mao: [A] }); forte(e); ate(e, 'atacar'); igual(klingons(e).length, 1); ok(!tem(e, objN(e, 0, DC), 'Creature'), 'com 7 ainda não é criatura');
  const g = cena({ campo: [[0, DC, { obj: { marc: { charge: 7 } } }]], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); andaAte(g, 'inicioCombate'); igual(g.turno.ativo, 1); igual(klingons(g).length, 0, 'no combate do oponente nada');
});
prova('D-7 Battle Cruiser', '8+: vira criatura artefato com poder 3 e voar (não bloqueada por terrestres: 40 → 37); com 7 não é criatura nem tem voar', () => {
  const e = cena({ campo: [[0, DC, { obj: { marc: { charge: 8 } } }], [1, HG]], mao: [A] }); const o = objN(e, 0, DC); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft'), 'criatura artefato'); igual(M.poder(e, o), 3); ok(kw(e, o, 'voar'), 'voar');
  const f = cena({ campo: [[0, DC, { obj: { marc: { charge: 7 } } }]], mao: [A] }); ok(!tem(f, objN(f, 0, DC), 'Creature') && !kw(f, objN(f, 0, DC), 'voar'), 'sete não basta');
  const g = cena({ campo: [[0, DC, { obj: { marc: { charge: 8 } } }], [1, HG]], mao: [A] }); ataca(g, [DC], bloqueia); igual(vida(g, 1), 37, 'voando, o Gigante não bloqueia'); 
});

// ───────── Invasion of Xerex {2}{W}{U} Batalha Cerco (defesa 4): ao entrar, devolva até uma criatura alvo à mão; derrotada: Vertex Paladin (voar, P/T = minhas criaturas)
const IX = 'Invasion of Xerex', VP = 'Vertex Paladin';
const defesaDe = (e: any, n: string) => marc(objN(e, 0, n), 'defense');
const atacaBatalha = (e: any, quem: string[], n: string) => { forte(e); ate(e, 'atacar'); for (const q of quem) atacaCom(e, objN(e, 0, q), { o: objN(e, 0, n).id }); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(semBloqueio(), sim)); };
prova('Invasion of Xerex', '{2}{W}{U} Batalha Cerco (não criatura), branca e azul, defesa 4, o oponente a protege; sem {U} não conjura', () => {
  const e = cena({ campo: [[0, PL], [0, IS], ...T(2, WA)], mao: [[0, IX], A] }); ok(podeConjurar(e, IX)); joga(e, IX, alvoN(e, GB, 1)); const b = objN(e, 0, IX); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'Batalha Cerco'); igual(defesaDe(e, IX), 4, 'defesa 4'); igual(b.protetor, 1, 'o oponente protege'); igual(cor(e, b), 'WU');
  ok(!podeConjurar(cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, IX], A] }), IX), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], ...T(3, WA)], mao: [[0, IX], A] }), IX), 'sem {W}');
});
prova('Invasion of Xerex', 'ao entrar: devolve até uma criatura alvo à mão do DONO — a do oponente (Gigante volta à mão dele); a minha (Urso volta à minha); sem alvo ("até uma") também entra', () => {
  const mk = (extra: any[]) => cena({ campo: [[0, PL], [0, IS], ...T(2, WA), ...extra], mao: [[0, IX], A] });
  const e = mk([[1, HG]]); joga(e, IX, alvoN(e, HG, 1)); ok(!vivo(e, HG, 1), 'saiu do campo'); ok(naMaoN(e, 1).includes(HG), 'na mão do oponente');
  const f = mk([[0, GB]]); joga(f, IX, alvoN(f, GB, 0)); ok(!vivo(f, GB, 0)); ok(naMaoN(f).includes(GB), 'na minha mão');
  const g = mk([[1, HG]]); joga(g, IX, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); ok(vivo(g, HG, 1), 'ninguém devolvido'); ok(noCampo(g, 0).includes(IX), 'a Batalha entrou');
});
prova('Invasion of Xerex', 'a ficha devolvida deixa de existir (não vai à mão); ao entrar não acerta a própria Batalha (não é criatura)', () => {
  const e = cena({ campo: [[0, PL], [0, IS], ...T(2, WA)], mao: [[0, IX], A] }); M.criarFicha(e, 0, { nome: 'Soldier', pt: [1, 1], tipos: ['Creature'] } as any); igual(fichas(e).length, 1); joga(e, IX, alvoN(e, 'Soldier', 0)); igual(fichas(e).length, 0, 'a ficha saiu'); igual(naMaoN(e).filter((n: string) => n === 'Soldier').length, 0, 'ficha não vai à mão');
  const f = cena({ campo: [[0, PL], [0, IS], ...T(2, WA), [1, HG]], mao: [[0, IX], A] }); f.perg = null; M.avancar(f); conj(f, IX); ok(f.perg.tipo === 'alvo'); ok(!f.perg.ops.some((o: any) => o.o !== undefined && f.objs[o.o].n === IX), 'a Batalha não é alvo'); ok(f.perg.ops.some((o: any) => o.o !== undefined && f.objs[o.o].n === HG));
});
prova('Invasion of Xerex', 'dano de combate na Batalha tira defesa (Gigante 3 → 4 − 3 = 1; segue Batalha) e o oponente não leva o dano', () => {
  const e = cena({ campo: [[0, IX, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, HG]], mao: [A] }); atacaBatalha(e, [HG], IX); igual(defesaDe(e, IX), 1); igual(vida(e, 1), 40); ok(tem(e, objN(e, 0, IX), 'Battle'));
});
prova('Invasion of Xerex', 'derrotada (Gigante 3 + Urso 2 ≥ 4): exilada e conjurada transformada — Vertex Paladin, Anjo Cavaleiro com voar; P/T = criaturas que controlo (Gigante, Urso e o Paladino: 3/3); deixa de ser Batalha', () => {
  const e = cena({ campo: [[0, IX, { obj: { marc: { defense: 4 }, protetor: 1 } }], [0, HG], [0, GB]], mao: [A] }); atacaBatalha(e, [HG, GB], IX); const r = objN(e, 0, IX); ok(r, 'voltou ao campo'); ok(tem(e, r, 'Creature') && tem(e, r, 'Angel') && tem(e, r, 'Knight') && !tem(e, r, 'Battle'), 'criatura Anjo Cavaleiro'); ok(kw(e, r, 'voar'), 'voar'); igual(cor(e, r), 'WU'); igual(pt(e, r), [3, 3], 'três criaturas');
  const nova = cena({ campo: [[0, IX, { obj: { face: 0 } }], [0, GB], [0, HG], [0, SA], [1, GB]], mao: [A] }); nova.vCamada = (nova.vCamada || 0) + 1; igual(pt(nova, objN(nova, 0, IX)), [4, 4], 'as do oponente não contam: Paladino + 3 minhas = 4');
});
prova('Invasion of Xerex', 'Vertex Paladin: o P/T acompanha o número de criaturas que controlo (Paladino + Urso = 2/2; o Urso morre e vira 1/1)', () => {
  const e = cena({ campo: [[0, IX, { obj: { face: 0 } }], [0, GB], [0, MT], [0, MT]], mao: [[0, BO], [0, HG], A] }); e.vCamada = (e.vCamada || 0) + 1; igual(pt(e, objN(e, 0, IX)), [2, 2], 'Paladino + Urso'); const e2 = cena({ campo: [[0, IX, { obj: { face: 0 } }], [0, GB], [0, MT], [0, MT]], mao: [[0, BO], A] }); e2.vCamada = (e2.vCamada || 0) + 1; joga(e2, BO, alvoN(e2, GB, 0)); igual(pt(e2, objN(e2, 0, IX)), [1, 1], 'o Urso morreu');
});

// ───────── Kodama's Might {G} instantâneo Arcano: criatura alvo +2/+2 até o fim do turno; Emendar (splice) em Arcano {G}
const KM = "Kodama's Might", DR = 'Desperate Ritual';
const opcoesConj = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
prova("Kodama's Might", '{G} instantâneo Arcano verde: sem {G} não conjura; sem criatura em jogo não conjura', () => {
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, KM], A] }); ok(podeConjurar(e, KM)); const o = e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === KM)]; ok(tem(e, o, 'Instant') && tem(e, o, 'Arcane'), 'instantâneo Arcano'); igual(cor(e, o), 'G');
  ok(!podeConjurar(cena({ campo: [[0, WA], [0, GB]], mao: [[0, KM], A] }), KM), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, KM], A] }), KM), 'sem criatura alvo');
});
prova("Kodama's Might", 'a criatura alvo ganha +2/+2 (Urso 4/4; a do oponente também: Gigante 5/5); o feitiço vai ao cemitério; o bônus acaba no fim do turno', () => {
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, KM], A] }); joga(e, KM, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 4]); ok(cemit(e).includes(KM), 'no cemitério'); proximoTurno(e); igual(pt(e, objN(e, 0, GB)), [2, 2], 'voltou');
  const f = cena({ campo: [[0, FO], [0, GB], [1, HG]], mao: [[0, KM], A] }); joga(f, KM, alvoN(f, HG, 1)); igual(pt(f, objN(f, 1, HG)), [5, 5]); igual(pt(f, objN(f, 0, GB)), [2, 2], 'a minha não muda');
});
prova("Kodama's Might", 'instantâneo no combate: o Urso bloqueado pelo Gigante vira 4/4, mata o Gigante 3/3 e sobrevive (sem ele o Urso 2/2 morria)', () => {
  const e = cena({ campo: [[0, GB], [0, FO], [1, HG]], mao: [[0, KM], A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); noPasso(e, 'bloqueadores', bloqueia);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === KM); resolveTudo(e, alvoN(e, GB, 0)); andaAte(e, 'principal2'); ok(vivo(e, GB, 0), 'o Urso sobreviveu'); ok(!vivo(e, HG, 1), 'o Gigante morreu');
  const f = cena({ campo: [[0, GB], [1, HG]], mao: [A] }); ataca(f, [GB], bloqueia); ok(!vivo(f, GB, 0), 'controle: sem a mágica o Urso morre');
});
const emenda = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); ok(e.perg.tipo === 'opcao', 'pergunta de emendar: ' + e.perg.tipo); respE(e, (o: any) => (o.v?.unir || []).includes(KM)); resolveTudo(e, f); };
const perguntaEmendar = (e: any, n: string) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); return e.perg?.tipo === 'opcao'; };
prova("Kodama's Might", 'Emendar em Arcano {G}: conjurando Desperate Ritual ({1}{R}) com Kodama\'s Might emendado ({G}): alvo criatura +2/+2 e {R}{R}{R}; a Might continua na mão', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [0, FO], [0, GB]], mao: [[0, DR], [0, KM], A] }); emenda(e, DR, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 4], '+2/+2 do emendado'); igual(e.jogs[0].reserva.R, 3, 'RRR do Ritual'); ok(naMaoN(e).includes(KM), 'a Might segue na mão'); ok(cemit(e).includes(DR)); ok(!cemit(e).includes(KM), 'a emendada não vai ao cemitério');
  const f = cena({ campo: [[0, MT], [0, WA], [0, FO], [0, GB]], mao: [[0, DR], [0, KM], A] }); f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === DR); respE(f, (o: any) => o.a === 'opcao' && !(o.v?.unir || []).length); resolveTudo(f); igual(pt(f, objN(f, 0, GB)), [2, 2], 'recusando emendar: sem bônus'); igual(f.jogs[0].reserva.R, 3);
});
prova("Kodama's Might", 'Emendar só em Arcano e só pagando {G}: sem {G} sobrando, ou numa mágica que não é Arcana (Lightning Bolt), não pergunta nada', () => {
  ok(!perguntaEmendar(cena({ campo: [[0, MT], [0, WA], [0, GB]], mao: [[0, DR], [0, KM], A] }), DR), 'sem {G}'); ok(!perguntaEmendar(cena({ campo: [[0, MT], [0, FO], [0, GB]], mao: [[0, BO], [0, KM], A] }), BO), 'Bolt não é Arcano');
  ok(perguntaEmendar(cena({ campo: [[0, MT], [0, WA], [0, FO], [0, GB]], mao: [[0, DR], [0, KM], A] }), DR), 'controle: com {G} e Arcano pergunta');
});
prova("Kodama's Might", 'duas Might: a primeira conjurada com a segunda emendada dá +4/+4 no mesmo alvo (Urso 6/6) e a emendada continua na mão', () => {
  const e = cena({ campo: [[0, FO], [0, FO], [0, GB]], mao: [[0, KM], [0, KM], A] }); emenda(e, KM, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [6, 6]); igual(naMaoN(e).filter((n: string) => n === KM).length, 1, 'uma Might ainda na mão'); igual(cemit(e).filter((n: string) => n === KM).length, 1, 'uma no cemitério');
});

// ───────── Flower // Flourish: Flower {G/W} feitiço: busque Floresta ou Planície básica para a mão; Flourish {4}{G}{W} feitiço: minhas criaturas +2/+2 até o fim do turno
const FL = 'Flower';
const poeNoGrim = (e: any, ...ns: string[]) => { e.jogs[0].zonas.grimorio.length = 0; for (const n of ns) e.por(0, n, { zona: 'grimorio' }); };
prova('Flower', 'metades pelo custo: com UMA mana (Floresta ou Planície: híbrido {G/W}) só Flower; seis manas com G e W oferecem Flower e Flourish; Mountain/Wastes sozinhos nenhum; são feitiços', () => {
  igual(facesDe(cena({ campo: [[0, FO]], mao: [[0, FL], A] }), FL), ['esq'], 'Floresta'); igual(facesDe(cena({ campo: [[0, PL]], mao: [[0, FL], A] }), FL), ['esq'], 'Planície');
  igual(facesDe(cena({ campo: [[0, FO], [0, PL], ...T(4, WA)], mao: [[0, FL], A] }), FL), [0, 'esq'].sort((a: any, b: any) => String(a).localeCompare(String(b))), 'as duas'); igual(facesDe(cena({ campo: [[0, FO], ...T(5, WA)], mao: [[0, FL], A] }), FL), ['esq'], 'sem {W}: só Flower');
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA]], mao: [[0, FL], A] }), FL), 'nem {G} nem {W}'); const e = cena({ campo: [[0, FO]], mao: [[0, FL], A] }); ok(tem(e, e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === FL)], 'Sorcery'), 'feitiço'); igual(cor(e, e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === FL)]), 'WG');
});
prova('Flower', 'Flower: busca uma Floresta ou Planície básica no grimório e põe na MÃO (não no campo); Mountain e Wastes não servem', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, FL], A] }); poeNoGrim(e, MT, PL, WA); const m0 = mao(e); usaFace(e, FL, 'esq'); ok(naMaoN(e).includes(PL), 'Planície na mão'); igual(mao(e), m0, 'saiu Flower, entrou a básica'); ok(!noCampo(e, 0).includes(PL), 'não vai ao campo'); igual(grim(e), 2, 'dois restam'); ok(cemit(e).includes(FL));
  const f = cena({ campo: [[0, PL]], mao: [[0, FL], A] }); poeNoGrim(f, MT, WA); usaFace(f, FL, 'esq'); ok(!naMaoN(f).includes(MT) && !naMaoN(f).includes(WA), 'nada serve: nada na mão'); igual(grim(f), 2, 'o grimório não perde nada');
});
prova('Flower', 'só terreno BÁSICO: a Floresta básica sim; um terreno não básico com tipo Floresta (Llanowar Wastes não tem; Overgrown Tomb tem tipos mas não é básico) não entra; Planície também vale', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, FL], A] }); poeNoGrim(e, 'Overgrown Tomb', FO); usaFace(e, FL, 'esq'); ok(naMaoN(e).includes(FO), 'Floresta básica'); ok(!naMaoN(e).includes('Overgrown Tomb'), 'não básico não');
  const f = cena({ campo: [[0, FO]], mao: [[0, FL], A] }); poeNoGrim(f, 'Overgrown Tomb', MT); usaFace(f, FL, 'esq'); ok(!naMaoN(f).includes('Overgrown Tomb'), 'só não-básico: nada');
});
prova('Flower', 'Flower embaralha: com Planície em cima e Floresta embaixo a busca acha a que existe (1 só no grimório, pega mesmo no fundo); grimório vazio: nada acontece', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, FL], A] }); poeNoGrim(e, PL, WA, WA, WA); usaFace(e, FL, 'esq'); ok(naMaoN(e).includes(PL), 'pegou a do fundo');
  const f = cena({ campo: [[0, FO]], mao: [[0, FL], A] }); f.jogs[0].zonas.grimorio.length = 0; usaFace(f, FL, 'esq'); ok(cemit(f).includes(FL), 'resolveu sem erro'); igual(grim(f), 0);
});
prova('Flower', 'Flourish: minhas criaturas ganham +2/+2 até o fim do turno (Urso 4/4, Gigante 5/5), as do oponente não; custa {4}{G}{W}; acaba no fim do turno', () => {
  const e = cena({ campo: [[0, FO], [0, PL], ...T(4, WA), [0, GB], [0, HG], [1, SA]], mao: [[0, FL], A] }); usaFace(e, FL, 0); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual(pt(e, objN(e, 0, HG)), [5, 5]); igual(pt(e, objN(e, 1, SA)), [4, 4], 'a do oponente não'); ok(cemit(e).includes(FL));
  ok(!facesDe(cena({ campo: [[0, FO], [0, PL], ...T(3, WA), [0, GB]], mao: [[0, FL], A] }), FL).includes(0), 'cinco manas não bastam');
  const f = cena({ campo: [[0, FO], [0, PL], ...T(4, WA), [0, GB]], mao: [[0, FL], A] }); usaFace(f, FL, 0); proximoTurno(f); igual(pt(f, objN(f, 0, GB)), [2, 2], 'voltou');
});
prova('Flower', 'Flourish só afeta quem está em jogo na resolução (sem criatura nenhuma: nada acontece, sem erro) e não busca terreno', () => {
  const e = cena({ campo: [[0, FO], [0, PL], ...T(4, WA)], mao: [[0, FL], A] }); poeNoGrim(e, PL); usaFace(e, FL, 0); ok(!naMaoN(e).includes(PL), 'Flourish não busca'); igual(grim(e), 1); ok(cemit(e).includes(FL));
});
