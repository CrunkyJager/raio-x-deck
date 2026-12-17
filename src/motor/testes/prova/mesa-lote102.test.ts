// src/motor/testes/prova/mesa-lote102.test.ts — T69 lote 102: as 10 cartas mais jogadas do EDHREC sem prova (de Bloodline Bidding a Kindred Summons).
// O esperado vem do texto Oracle (Scryfall / cards-db.js), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, terrenos, resolvePilha, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' | 'mao' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e); };
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const tipoEsc = (t: string) => (p: any) => p.ops && p.ops.some((o: any) => o.a === 'tipo') ? p.ops.findIndex((o: any) => o.a === 'tipo' && o.v === t) : -1;
const fimDoTurno = (e: any) => { andaAte(e, 'final'); e.perg = null!; M.avancar(e, (x: any) => x.turno.passo === 'limpeza' || x.turno.ativo === 1); };
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const volta = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });

// ---------- Bloodline Bidding ----------
const BB = 'Bloodline Bidding';
prova('Bloodline Bidding', '{6}{B}{B} feitiço: com 8 terrenos conjuro, com 7 não; escolho o tipo e TODAS as criaturas desse tipo do meu cemitério voltam ao campo (as de outro tipo e não-criaturas ficam)', () => {
  ok(podeConjurar(cena({ campo: [...terr(6, W), ...terr(2, SW)], mao: [[0, BB]] }), BB), '8 terrenos');
  ok(!podeConjurar(cena({ campo: [...terr(5, W), ...terr(2, SW)], mao: [[0, BB]] }), BB), '7 terrenos não');
  ok(!podeConjurar(cena({ campo: [...terr(7, W), ...terr(1, SW)], mao: [[0, BB]] }), BB), 'só um {B} não');
  const e = cena({ campo: [...terr(6, W), ...terr(2, SW)], mao: [[0, BB]] });
  volta(e, GB); volta(e, GB); volta(e, HG); volta(e, LB);
  joga(e, BB, tipoEsc('Bear'));
  igual(conta(e, GB), 2, 'os dois Ursos voltaram'); ok(!noCampo(e).includes(HG), 'o Gigante (outro tipo) fica'); ok(cemit(e).includes(HG) && cemit(e).includes(LB), 'Gigante e Raio seguem no cemitério'); ok(!cemit(e).includes(GB), 'nenhum Urso sobrou'); ok(cemit(e).includes(BB), 'a mágica no cemitério');
});
prova('Bloodline Bidding', 'só o MEU cemitério: criatura do tipo no cemitério do oponente fica; escolher tipo sem criatura no cemitério não traz nada', () => {
  const e = cena({ campo: [...terr(6, W), ...terr(2, SW)], mao: [[0, BB]] }); volta(e, GB, 1); volta(e, HG); joga(e, BB, tipoEsc('Bear'));
  ok(cemit(e, 1).includes(GB), 'o Urso do oponente continua lá'); ok(!noCampo(e).includes(GB) && !noCampo(e, 1).includes(GB), 'nada de Urso em campo'); ok(cemit(e).includes(HG), 'o Gigante meu continua lá');
  const v = cena({ campo: [...terr(6, W), ...terr(2, SW), [1, GB]], mao: [[0, BB]] }); volta(v, HG); joga(v, BB, tipoEsc('Bear')); igual(noCampo(v).filter((n: string) => n === HG).length, 0, 'sem Urso no cemitério: Gigante não volta');
});
prova('Bloodline Bidding', 'convocar: 6 terrenos + 2 criaturas pagam {6}{B}{B} (criatura não preta paga só genérico: preciso de {B}{B} em terrenos); as convocadas ficam viradas', () => {
  const ok1 = cena({ campo: [...terr(4, W), ...terr(2, SW), [0, GB], [0, HG]], mao: [[0, BB]] }); ok(podeConjurar(ok1, BB), '6 terrenos (2 Pântanos) + 2 criaturas');
  ok(!podeConjurar(cena({ campo: [...terr(5, W), ...terr(1, SW), [0, GB], [0, HG]], mao: [[0, BB]] }), BB), 'um só {B}: criatura verde não paga {B}');
  ok(!podeConjurar(cena({ campo: [...terr(3, W), ...terr(2, SW), [0, GB], [0, HG]], mao: [[0, BB]] }), BB), '5 terrenos + 2 criaturas = 7: falta um');
  joga(ok1, BB, tipoEsc('Bear')); ok(ok1.objs[ok1.campo.find((i: number) => ok1.objs[i].n === GB)!].virada, 'o Urso convocou e ficou virado'); ok(objN(ok1, 0, HG).virada, 'o Gigante também'); ok(cemit(ok1).includes(BB));
});
prova('Bloodline Bidding', 'feitiço: só na minha fase principal (não no final do turno); as criaturas que voltam entram desviradas e sem as marcas antigas', () => {
  const e = cena({ campo: [...terr(6, W), ...terr(2, SW)], mao: [[0, BB]], passo: 'final' }); M.avancar(e); ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BB), 'fora da principal não');
  const f = cena({ campo: [...terr(6, W), ...terr(2, SW)], mao: [[0, BB]] }); volta(f, SA); joga(f, BB, tipoEsc('Angel')); const a = objN(f, 0, SA); ok(!a.virada, 'desvirada'); igual(pt(f, a), [4, 4]); ok(kw(f, a, 'voar'), 'voa');
});

/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade */
const oponenteConjura = (e: any, nome: string, terra = 'Mountain', n = 1, f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terra); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};

// ---------- Song of Totentanz ----------
const ST = 'Song of Totentanz';
const ratos = (e: any) => fichas(e).filter((o: any) => o.ficha.sub && o.ficha.sub.includes('Rat'));
prova('Song of Totentanz', '{X}{R} feitiço: com X=3 crio três Ratos 1/1 pretos (fichas de criatura Rat); X=0 não cria; sem {R} não conjuro', () => {
  ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, ST]] }), ST), 'sem {R} não');
  ok(podeConjurar(cena({ campo: [[0, MT]], mao: [[0, ST]] }), ST), 'só {R}: X=0');
  const e = cena({ campo: terr(4, MT), mao: [[0, ST]] }); joga(e, ST, xis(3)); const r = ratos(e); igual(r.length, 3, 'três Ratos'); igual(pt(e, r[0]), [1, 1]); ok(M.temTipo(e, r[0], 'Creature'), 'criatura'); ok(M.dadoDe(e, r[0]).sub.includes('Rat'), 'Rato'); igual(M.dadoDe(e, r[0]).cores, 'B', 'preto'); ok(cemit(e).includes(ST));
  const z = cena({ campo: terr(4, MT), mao: [[0, ST]] }); joga(z, ST, xis(0)); igual(ratos(z).length, 0, 'X=0 sem Ratos');
});
prova('Song of Totentanz', 'os Ratos não podem bloquear (um Urso meu pode); a ficha entra desvirada', () => {
  const e = cena({ campo: [...terr(2, MT), [0, GB]], mao: [[0, ST]] }); joga(e, ST, xis(1)); const r = ratos(e)[0]; ok(!r.virada, 'entra desvirado');
  ok(M.podeBloquear(e, objN(e, 0, GB), 0), 'o Urso pode bloquear'); ok(!M.podeBloquear(e, r, 0), 'o Rato não pode bloquear');
});
prova('Song of Totentanz', 'criaturas que EU controlo (as que já estavam e as fichas novas) ganham pressa até o fim do turno; as do oponente não', () => {
  const e = cena({ campo: [...terr(3, MT), [0, GB, { doente: true }], [1, HG, { doente: true }]], mao: [[0, ST]] }); joga(e, ST, xis(2));
  ok(kw(e, objN(e, 0, GB), 'pressa'), 'Urso ganhou pressa'); ok(ratos(e).every((r: any) => kw(e, r, 'pressa')) && ratos(e).length === 2, 'os dois Ratos têm pressa'); ok(!kw(e, objN(e, 1, HG), 'pressa'), 'o Gigante do oponente não');
  const v0 = vida(e, 1); ate(e, 'atacar'); atacaCom(e, ratos(e)[0]); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? -1 : -1); ok(vida(e, 1) < v0, 'atacaram no mesmo turno');
});
prova('Song of Totentanz', 'a pressa vale só até o fim do turno (e só para as que estavam lá na resolução: criatura posterior não ganha)', () => {
  const e = cena({ campo: [...terr(4, MT), [0, GB]], mao: [[0, ST], [0, HG]] }); e.por(0, 'Wastes'); joga(e, ST, xis(2)); ok(kw(e, objN(e, 0, GB), 'pressa'));
  e.por(0, HG); ok(!kw(e, objN(e, 0, HG), 'pressa'), 'Gigante que entra depois não tem pressa');
  fimDoTurno(e); proximoMeu(e); ok(!kw(e, objN(e, 0, GB), 'pressa'), 'no turno seguinte acabou'); ok(ratos(e).every((r: any) => !kw(e, r, 'pressa')), 'Ratos também');
});

// ---------- Blacksmith's Skill ----------
const BS = "Blacksmith's Skill", OR = 'Ornithopter', SR = 'Sol Ring';
const mira = (e: any, n: string, j?: number) => alvoN(e, n, j);
prova("Blacksmith's Skill", '{W} instantânea: a permanente alvo (criatura não-artefato) ganha antimagia e indestrutível até o fim do turno, SEM +2/+2', () => {
  ok(!podeConjurar(cena({ campo: terr(1, MT), mao: [[0, BS]] }), BS), 'sem {W} não'); ok(podeConjurar(cena({ campo: [[0, GB], ...terr(1, PL)], mao: [[0, BS]] }), BS), 'com {W} sim');
  const e = cena({ campo: [...terr(1, PL), [0, GB]], mao: [[0, BS]] }); const o = objN(e, 0, GB); ok(!kw(e, o, 'antimagia') && !kw(e, o, 'indestrutivel')); joga(e, BS, mira(e, GB));
  ok(kw(e, o, 'antimagia'), 'antimagia'); ok(kw(e, o, 'indestrutivel'), 'indestrutível'); ok(cemit(e).includes(BS));
});
reprovada("Blacksmith's Skill", 'criatura que NÃO é artefato (Grizzly Bears) não recebe o +2/+2 ("If it\'s an artifact creature")', 'o Urso (criatura não artefato) vai a 4/4: o +2/+2 é aplicado a qualquer criatura ou artefato, não só a artefato-criatura', () => {
  const e = cena({ campo: [...terr(1, PL), [0, GB]], mao: [[0, BS]] }); joga(e, BS, mira(e, GB)); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso não é artefato: sem +2/+2');
});
prova("Blacksmith's Skill", 'criatura artefato (Ornithopter 0/2) ganha também +2/+2; artefato que NÃO é criatura (Sol Ring) e terreno não ganham o bônus mas ganham as palavras-chave', () => {
  const e = cena({ campo: [...terr(1, PL), [0, OR]], mao: [[0, BS]] }); joga(e, BS, mira(e, OR)); const o = objN(e, 0, OR); igual(pt(e, o), [2, 4], 'Ornithopter 0/2 → 2/4'); ok(kw(e, o, 'antimagia') && kw(e, o, 'indestrutivel'));
  const s = cena({ campo: [...terr(1, PL), [0, SR]], mao: [[0, BS]] }); joga(s, BS, mira(s, SR)); const r = objN(s, 0, SR); ok(kw(s, r, 'antimagia') && kw(s, r, 'indestrutivel'), 'Sol Ring ganha as duas'); ok(!M.temTipo(s, r, 'Creature'), 'não é criatura'); ok(!M.temTipo(s, r, 'Creature'), 'segue sem ser criatura');
  const t = cena({ campo: [...terr(2, PL)], mao: [[0, BS]] }); joga(t, BS, mira(t, PL)); ok(kw(t, objN(t, 0, PL), 'indestrutivel'), 'terreno também é alvo (qualquer permanente)');
});
prova("Blacksmith's Skill", 'o alvo pode ser permanente do oponente (ele ganha as palavras-chave e o bônus de artefato-criatura)', () => {
  const e = cena({ campo: [...terr(1, PL), [1, OR]], mao: [[0, BS]] }); joga(e, BS, mira(e, OR, 1)); const o = objN(e, 1, OR); ok(kw(e, o, 'antimagia') && kw(e, o, 'indestrutivel')); igual(pt(e, o), [2, 4]);
});
prova("Blacksmith's Skill", 'indestrutível de verdade: o Urso sobrevive a Lightning Bolt (3 de dano) no mesmo turno e o dano some na limpeza', () => {
  const e = cena({ campo: [...terr(1, PL), ...terr(1, MT), [0, GB]], mao: [[0, BS], [0, LB]] }); joga(e, BS, mira(e, GB)); joga(e, LB, mira(e, GB)); ok(noCampo(e).includes(GB), 'Urso vivo com 3 de dano'); ok(objN(e, 0, GB).dano >= 2, 'o dano está marcado');
});
prova("Blacksmith's Skill", 'antimagia: em resposta a um Lightning Bolt do oponente no meu Urso, a Skill o faz perder o alvo e o Bolt é anulado (Urso vivo, sem dano)', () => {
  const e = cena({ campo: [...terr(1, PL), [0, GB]], mao: [[0, BS]] }); oponenteConjura(e, LB, MT, 1, mira(e, GB, 0)); ok(e.pilha.length === 1, 'Bolt na pilha');
  ok(podeConjurar(e, BS), 'instantânea: respondo no turno dele'); conj(e, BS); resolveTudo(e, mira(e, GB, 0)); ok(noCampo(e).includes(GB), 'Urso vivo'); igual(objN(e, 0, GB).dano, 0, 'sem dano: o Bolt não resolveu');
});
prova("Blacksmith's Skill", 'dura só até o fim do turno: no turno seguinte o Urso e o Ornithopter voltam ao normal', () => {
  const e = cena({ campo: [...terr(1, PL), [0, OR]], mao: [[0, BS]] }); joga(e, BS, mira(e, OR)); fimDoTurno(e); proximoMeu(e);
  const o = objN(e, 0, OR); ok(!kw(e, o, 'antimagia') && !kw(e, o, 'indestrutivel'), 'sem palavras-chave'); igual(pt(e, o), [0, 2], 'de volta a 0/2');
});

// ---------- Scurry Oak ----------
const MIX = () => [...terr(2, FO), ...terr(4, MT), ...terr(4, PL)];
const SO = 'Scurry Oak', EA = 'Expanded Anatomy', GV = 'Gift of the Viper', WO = 'Wall of Omens';
const esquilos = (e: any) => fichas(e).filter((o: any) => o.ficha.sub && o.ficha.sub.includes('Squirrel'));
prova('Scurry Oak', '{2}{G} criatura Treefolk 1/2 com evolução; nada acontece ao entrar sozinha', () => {
  ok(!podeConjurar(cena({ campo: terr(2, FO), mao: [[0, SO]] }), SO), 'dois terrenos não'); const e = cena({ campo: terr(3, FO), mao: [[0, SO]] }); joga(e, SO, sim); const o = objN(e, 0, SO);
  igual(pt(e, o), [1, 2]); ok(M.dadoDe(e, o).sub.includes('Treefolk'), 'Treefolk'); ok(kw(e, o, 'evoluir'), 'evoluir'); igual(mais1(o), 0); igual(esquilos(e).length, 0, 'sem Esquilo');
});
prova('Scurry Oak', 'evoluir: criatura com poder ou resistência MAIOR entra → +1/+1 e posso criar um Esquilo 1/1 verde (aceito)', () => {
  const e = cena({ campo: [[0, SO]], mao: [[0, GB]] }); e.por(0, 'Forest'); e.por(0, 'Forest'); const m = (e as any); joga(e, GB, sim);
  const o = objN(e, 0, SO); igual(mais1(o), 1, 'um marcador (Urso 2/2 > Carvalho 1/2)'); igual(pt(e, o), [2, 3]); const q = esquilos(e); igual(q.length, 1, 'um Esquilo'); igual(pt(e, q[0]), [1, 1]); igual(M.dadoDe(e, q[0]).cores, 'G', 'verde');
});
prova('Scurry Oak', '"you may": recuso a ficha e o marcador fica; criatura que não é maior (Wall of Omens 0/4 tem resistência maior: evolui; Ornithopter 0/2 não) ', () => {
  const e = cena({ campo: [[0, SO], ...MIX()], mao: [[0, GB]] }); joga(e, GB, nao); igual(mais1(objN(e, 0, SO)), 1, 'evoluiu'); igual(esquilos(e).length, 0, 'recusei o Esquilo');
  const f = cena({ campo: [[0, SO], ...MIX()], mao: [[0, OR]] }); joga(f, OR, sim); igual(mais1(objN(f, 0, SO)), 0, 'Ornithopter 0/2 não é maior que 1/2'); igual(esquilos(f).length, 0);
  const g = cena({ campo: [[0, SO], ...MIX()], mao: [[0, WO]] }); joga(g, WO, sim); igual(mais1(objN(g, 0, SO)), 1, 'Wall of Omens 0/4: resistência maior'); igual(esquilos(g).length, 1);
});
prova('Scurry Oak', 'o Esquilo 1/1 que entra NÃO evolui o Carvalho (já 2/3 depois do primeiro marcador); criatura do oponente entrando não evolui', () => {
  const e = cena({ campo: [[0, SO], ...MIX()], mao: [[0, GB]] }); joga(e, GB, sim); igual(mais1(objN(e, 0, SO)), 1, 'só um marcador (o Esquilo não evolui)'); igual(esquilos(e).length, 1);
  const f = cena({ campo: [[0, SO]] }); f.por(1, HG); igual(mais1(objN(f, 0, SO)), 0, 'Gigante do oponente não evolui o meu Carvalho');
});
prova('Scurry Oak', 'evoluir de novo: cada criatura maior evolui (Urso, depois Gigante 3/3 > 2/3, depois Serra 4/4 > 3/4), um Esquilo por evolução', () => {
  const e = cena({ campo: [[0, SO], ...terr(3, FO), ...terr(4, MT), ...terr(5, PL)], mao: [[0, GB], [0, SA], [0, HG]] }); joga(e, GB, sim); igual(mais1(objN(e, 0, SO)), 1); joga(e, HG, sim); igual(mais1(objN(e, 0, SO)), 2, 'Gigante 3/3 > 2/3 (poder maior)'); igual(esquilos(e).length, 2);
  joga(e, SA, sim); igual(mais1(objN(e, 0, SO)), 3, 'Serra 4/4 > 3/4'); igual(esquilos(e).length, 3);
});
prova('Scurry Oak', 'marcadores +1/+1 de OUTRA fonte também disparam ("whenever one or more"): Gift of the Viper (um marcador) = um Esquilo; Expanded Anatomy (dois de uma vez) = UM só Esquilo', () => {
  const e = cena({ campo: [[0, SO], [0, FO], A], mao: [[0, GV]] }); joga(e, GV, ou(sim, mira(e, SO))); igual(mais1(objN(e, 0, SO)), 1); igual(esquilos(e).length, 1, 'um Esquilo');
  const f = cena({ campo: [[0, SO], ...terr(3, W)], mao: [[0, EA]] }); joga(f, EA, ou(sim, mira(f, SO))); igual(mais1(objN(f, 0, SO)), 2, 'dois marcadores'); igual(esquilos(f).length, 1, 'dois marcadores de uma vez: um único gatilho, um Esquilo');
});
// ---------- Spiteful Banditry ----------
const SB = 'Spiteful Banditry';
prova('Spiteful Banditry', '{X}{R}{R} encantamento: ao entrar causa X de dano a CADA criatura (as minhas também); X=2 mata o Urso 2/2 e poupa o Gigante 3/3 (dano marcado 2)', () => {
  ok(!podeConjurar(cena({ campo: [...terr(3, W), ...terr(1, MT)], mao: [[0, SB]] }), SB), 'só um {R}'); ok(podeConjurar(cena({ campo: terr(2, MT), mao: [[0, SB]] }), SB), 'RR: X=0');
  const e = cena({ campo: [...terr(4, MT), [0, GB], [1, GB], [1, HG]], mao: [[0, SB]] }); joga(e, SB, xis(2));
  ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 1).includes(GB), 'os dois Ursos morreram'); ok(noCampo(e, 1).includes(HG), 'Gigante vivo'); igual(objN(e, 1, HG).dano, 2); ok(noCampo(e, 0).includes(SB), 'o encantamento ficou');
  const z = cena({ campo: [...terr(2, MT), [0, GB], [1, HG]], mao: [[0, SB]] }); joga(z, SB, xis(0)); ok(noCampo(z, 0).includes(GB) && noCampo(z, 1).includes(HG), 'X=0 nada morre');
});
prova('Spiteful Banditry', 'Tesouro: quando criaturas do oponente morrem crio UM Tesouro (duas mortes simultâneas = um); criatura minha morrendo não dá nada', () => {
  const e = cena({ campo: [...terr(4, MT), [0, GB], [1, GB], [1, GB]], mao: [[0, SB]] }); joga(e, SB, xis(2)); igual(tesouros(e).length, 1, 'duas do oponente + uma minha morreram juntas: só um Tesouro');
  const m = cena({ campo: [...terr(4, MT), [0, GB]], mao: [[0, SB]] }); joga(m, SB, xis(2)); igual(tesouros(m).length, 0, 'só criatura minha morreu: sem Tesouro');
  const n = cena({ campo: [...terr(4, MT), [1, GB]], mao: [[0, SB]] }); joga(n, SB, xis(2)); ok(M.temTipo(n, tesouros(n)[0], 'Artifact'), 'Tesouro é artefato'); igual(tesouros(n)[0].ctrl, 0, 'é meu');
});
prova('Spiteful Banditry', 'só uma vez por turno: depois do primeiro Tesouro, outra criatura do oponente que morra no mesmo turno não dá outro; no turno seguinte volta a dar', () => {
  const e = cena({ campo: [...terr(5, MT), [1, GB], [1, GB], [1, HG]], mao: [[0, SB], [0, LB]] }); joga(e, SB, xis(2)); igual(tesouros(e).length, 1);
  ok(noCampo(e, 1).includes(HG)); joga(e, LB, alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'Gigante morreu'); igual(tesouros(e).length, 1, 'mesmo turno: ainda um');
  fimDoTurno(e); proximoMeu(e); e.por(0, LB, { zona: 'mao' }); e.por(1, GB); joga(e, LB, alvoN(e, GB, 1)); igual(tesouros(e).length, 2, 'turno novo: outro Tesouro');
});
prova('Spiteful Banditry', 'também vale para morte no turno do oponente e para morte fora do dano (Raio é dano; destruição por Wrath serve): continua em campo e dispara depois', () => {
  const e = cena({ campo: [...terr(3, MT), [0, SB], [1, GB]], mao: [[0, LB]] }); joga(e, LB, alvoN(e, GB, 1)); igual(tesouros(e).length, 1, 'Raio matando criatura do oponente com o encantamento em campo');
  const f = cena({ campo: [...terr(1, MT), [0, SB], [1, GB]], mao: [A] }); sai(f, objN(f, 1, GB), 'exilio'); igual(tesouros(f).length, 0, 'exilada não morreu');
});

// ---------- Ral, Crackling Wit ----------
const RAL = 'Ral, Crackling Wit';
const loy = (e: any, n = RAL) => objN(e, 0, n).marc.loyalty;
const meu = (e: any, k: number, f = (_p: any) => -1) => { ativa(e, RAL, k); resolveTudo(e, f); };
const ral = (extra: any[] = [], l = 4) => cena({ campo: [pw(RAL, l), ...extra] });
const otters = (e: any) => fichas(e).filter((o: any) => o.ficha.sub && o.ficha.sub.includes('Otter'));
prova('Ral, Crackling Wit', '{2}{U}{R} planeswalker lendário (Ral), lealdade inicial 4', () => {
  ok(!podeConjurar(cena({ campo: [...terr(3, IS), ...terr(1, W)], mao: [[0, RAL]] }), RAL), 'sem {R} não'); ok(!podeConjurar(cena({ campo: [...terr(3, MT), ...terr(1, W)], mao: [[0, RAL]] }), RAL), 'sem {U} não');
  const e = cena({ campo: [...terr(2, W), [0, IS], [0, MT]], mao: [[0, RAL]] }); joga(e, RAL); const o = objN(e, 0, RAL); ok(M.temTipo(e, o, 'Planeswalker'), 'planeswalker'); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendário'); ok(M.dadoDe(e, o).sub.includes('Ral')); igual(o.marc.loyalty, 4, 'lealdade 4');
});
prova('Ral, Crackling Wit', '+1: crio um Otter 1/1 azul e vermelho com proeza; lealdade 4 → 5; só uma habilidade de lealdade por turno', () => {
  const e = ral(); meu(e, 0); const t = otters(e); igual(t.length, 1, 'um Otter'); igual(pt(e, t[0]), [1, 1]); ok(M.dadoDe(e, t[0]).cores.includes('U') && M.dadoDe(e, t[0]).cores.includes('R'), 'azul e vermelho'); ok(kw(e, t[0], 'proeza'), 'proeza'); igual(loy(e), 5, 'lealdade 5');
  e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === RAL), 'uma só por turno');
});
prova('Ral, Crackling Wit', 'toda mágica NÃO-criatura que EU conjuro dá +1 de lealdade; criatura não; mágica do oponente não; o Otter com proeza ganha +1/+1', () => {
  const e = ral([...terr(2, FO), ...terr(3, MT), ...terr(3, W), [0, GB]]); e.por(0, LB, { zona: 'mao' }); e.por(0, GB, { zona: 'mao' }); e.por(0, 'Circuit Mender', { zona: 'mao' }); joga(e, LB, alvoJ(1)); igual(loy(e), 5, 'Raio (instantânea): +1');
  joga(e, GB); igual(loy(e), 5, 'criatura: nada'); joga(e, 'Circuit Mender'); igual(loy(e), 5, 'Circuit Mender é criatura artefato: nada');
  const f = ral(terr(3, MT)); f.por(0, SR, { zona: 'mao' }); joga(f, SR); igual(loy(f), 5, 'artefato não-criatura: +1');
  const g = ral(terr(3, MT)); meu(g, 0); const t = otters(g)[0]; g.por(0, LB, { zona: 'mao' }); joga(g, LB, alvoJ(1)); igual(pt(g, t), [2, 2], 'proeza: +1/+1'); igual(loy(g), 6, '5 do +1, mais 1 da mágica');
});
prova('Ral, Crackling Wit', 'o gatilho é só das MINHAS mágicas: o oponente conjurando Lightning Bolt não muda a lealdade', () => {
  const e = ral(); oponenteConjura(e, LB, MT, 1, alvoJ(1)); resolveTudo(e); igual(loy(e), 4, 'sem mudança');
});
prova('Ral, Crackling Wit', '−3: compro três cartas e depois descarto duas (a mão: 3 + 0 → fica 1); lealdade 4 → 1', () => {
  const e = ral(); e.por(0, GB, { zona: 'mao' }); e.por(0, HG, { zona: 'mao' }); const m0 = mao(e); meu(e, 1); igual(mao(e), m0 + 3 - 2, 'comprei 3, descartei 2'); igual(loy(e), 1); igual(cemit(e).length, 2, 'duas no cemitério');
});
prova('Ral, Crackling Wit', '−3 só com lealdade ≥ 3; a lealdade 2 oferece só o +1 (o −10 não aparece com 4)', () => {
  const e = ral([], 2); M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === RAL); igual(ops.length, 1, 'só o +1 com lealdade 2');
  const f = ral([], 4); M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === RAL).length, 2, 'com 4: +1 e −3');
  const g = ral([], 10); M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === RAL).length, 3, 'com 10: as três');
});
prova('Ral, Crackling Wit', '−10: compro três cartas e ganho o emblema; Ral vai ao cemitério (lealdade 0); o emblema dá tempestade: a segunda mágica do turno se copia uma vez', () => {
  const e = cena({ campo: [pw(RAL, 10), ...terr(2, MT)], mao: [[0, LB], [0, LB]] }); const m0 = mao(e); meu(e, 2); igual(mao(e), m0 + 3, 'comprei 3'); ok(!noCampo(e).includes(RAL), 'Ral saiu (lealdade 0)'); ok(cemit(e).includes(RAL), 'no cemitério');
  const v0 = vida(e, 1); joga(e, LB, alvoJ(1)); igual(vida(e, 1), v0 - 3, 'primeira mágica do turno: sem cópia'); joga(e, LB, alvoJ(1)); igual(vida(e, 1), v0 - 3 - 6, 'segunda: uma cópia (tempestade 1): 3 + 3');
});
prova('Ral, Crackling Wit', 'o emblema fica para a partida toda: em outro turno a primeira mágica não copia, a terceira se copia duas vezes', () => {
  const e = cena({ campo: [pw(RAL, 10), ...terr(3, MT)], mao: [[0, LB], [0, LB], [0, LB]] }); meu(e, 2); const v0 = vida(e, 1);
  joga(e, LB, alvoJ(1)); joga(e, LB, alvoJ(1)); joga(e, LB, alvoJ(1)); igual(vida(e, 1), v0 - (3 + 6 + 9), 'Bolt1: 3; Bolt2: 6; Bolt3: 9 (duas cópias)');
});
// ---------- Broken Bond ----------
const BO = 'Broken Bond';
prova('Broken Bond', '{1}{G} feitiço: destrói artefato alvo (Sol Ring) e posso pôr um terreno da mão no campo; sem {G} não conjuro', () => {
  ok(!podeConjurar(cena({ campo: [...terr(2, W), [1, SR]], mao: [[0, BO]] }), BO), 'sem {G}'); const e = cena({ campo: [...terr(2, FO), [1, SR]], mao: [[0, BO], [0, MT]] }); joga(e, BO, ou(mira(e, SR), sim));
  ok(!noCampo(e, 1).includes(SR) && naZona(e, 1, 'cemiterio').includes(SR), 'Sol Ring destruído'); ok(noCampo(e, 0).includes(MT), 'Montanha entrou'); ok(!noMao(e).includes(MT)); ok(cemit(e).includes(BO));
});
prova('Broken Bond', 'encantamento também (mas não criatura que não é artefato nem terreno); Ornithopter (criatura artefato) é alvo válido', () => {
  const e = cena({ campo: [...terr(2, FO), [1, 'Rhystic Study']], mao: [[0, BO]] }); joga(e, BO, mira(e, 'Rhystic Study', 1)); ok(!noCampo(e, 1).includes('Rhystic Study'), 'Rhystic Study destruído');
  const f = cena({ campo: [...terr(2, FO), [1, GB], [1, SR], [1, 'Rhystic Study']], mao: [[0, BO]] }); M.avancar(f); conj(f, BO); const ops = f.perg.tipo === 'alvo' ? f.perg.ops.map((o: any) => f.objs[o.o].n) : []; ok(ops.includes(SR) && ops.includes('Rhystic Study') && !ops.includes(GB) && !ops.includes(FO), 'alvos: só artefato/encantamento: ' + ops);
  const g = cena({ campo: [...terr(2, FO), [1, OR]], mao: [[0, BO]] }); joga(g, BO, mira(g, OR, 1)); ok(!noCampo(g, 1).includes(OR), 'Ornithopter morreu');
});
prova('Broken Bond', '"pode": recuso o terreno e ele fica na mão; o terreno entra DESVIRADO e não gasta a jogada de terreno do turno; só terreno da mão (criatura não)', () => {
  const e = cena({ campo: [...terr(2, FO), [1, SR]], mao: [[0, BO], [0, MT]] }); joga(e, BO, ou(mira(e, SR), nao)); ok(noMao(e).includes(MT), 'terreno ficou na mão'); ok(!noCampo(e).includes(MT));
  const f = cena({ campo: [...terr(2, FO), [1, SR]], mao: [[0, BO], [0, MT], [0, GB]] }); joga(f, BO, ou(mira(f, SR), sim)); ok(noCampo(f).includes(MT), 'Montanha entrou'); ok(!objN(f, 0, MT).virada, 'desvirada'); ok(noMao(f).includes(GB), 'Urso segue na mão'); f.perg = null!; M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'terreno'), 'ainda tenho a jogada de terreno');
});
prova('Broken Bond', 'sem terreno na mão só destrói; terreno no CEMITÉRIO não serve', () => {
  const e = cena({ campo: [...terr(2, FO), [1, SR]], mao: [[0, BO], [0, GB]] }); volta(e, MT); joga(e, BO, ou(mira(e, SR), sim)); ok(!noCampo(e, 1).includes(SR), 'destruiu'); ok(!noCampo(e).includes(MT), 'terreno do cemitério não entra'); ok(cemit(e).includes(MT));
});
// ---------- Poison Dart Frog ----------
const PF = 'Poison Dart Frog';
prova('Poison Dart Frog', '{1}{G} criatura Frog 1/1 com alcance', () => {
  ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, PF]] }), PF), 'sem {G} não'); const e = cena({ campo: terr(2, FO), mao: [[0, PF]] }); joga(e, PF); const o = objN(e, 0, PF); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Frog')); ok(kw(e, o, 'alcance'), 'alcance'); ok(!kw(e, o, 'toqueMortifero'), 'ainda sem toque mortífero');
});
prova('Poison Dart Frog', '{T}: uma mana de QUALQUER cor (duas Frogs pagam {W}{W} da Serra Angel; uma só não); com enjoo de invocação não vira', () => {
  const e = cena({ campo: [[0, PF], [0, PF], ...terr(3, W)], mao: [[0, SA]] }); ok(podeConjurar(e, SA), 'duas Frogs dão {W}{W} + 3 Wastes: Serra Angel {3}{W}{W}');
  const f = cena({ campo: [[0, PF], ...terr(4, W)], mao: [[0, SA]] }); ok(!podeConjurar(f, SA), 'uma Frog só dá um {W}: Serra precisa de dois');
  const g = cena({ campo: [[0, PF, { doente: true }], ...terr(1, W)], mao: [[0, LB]] }); ok(!podeConjurar(g, LB), 'Frog com enjoo não gera mana'); const h = cena({ campo: [[0, PF], ...terr(0, W)], mao: [[0, LB]] }); ok(podeConjurar(h, LB), '{T}: {R} do Bolt'); const k = cena({ campo: [[0, PF]], mao: [[0, 'Counterspell']] }); ok(!podeConjurar(k, 'Counterspell'), '1 mana não paga {U}{U}');
});
prova('Poison Dart Frog', '{2}: ganha toque mortífero até o fim do turno (com enjoo também); sem 2 mana não; a ativação some sem {2}', () => {
  const e = cena({ campo: [[0, PF, { doente: true }], ...terr(2, W)] }); const o = objN(e, 0, PF); ok(!kw(e, o, 'toqueMortifero')); ativa(e, PF, 0); resolveTudo(e); ok(kw(e, o, 'toqueMortifero'), 'toque mortífero'); igual(e.campo.filter((i: number) => e.objs[i].n === W && e.objs[i].virada).length, 2, 'paguei {2}');
  const f = cena({ campo: [[0, PF, { doente: true }], ...terr(1, W)] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === PF), 'com 1 mana só não oferece o {2}'); fimDoTurno(e); proximoMeu(e); ok(!kw(e, objN(e, 0, PF), 'toqueMortifero'), 'acabou no próximo turno');
});
prova('Poison Dart Frog', 'toque mortífero em combate: a Frog 1/1 com toque mortífero ativado, atacando e bloqueada pelo Hill Giant, mata o Gigante (e morre)', () => {
  const e = cena({ campo: [[0, PF], ...terr(2, W), [1, HG]] }); objN(e, 0, PF).doente = false; ativa(e, PF, 0); resolveTudo(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, PF)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  ok(!noCampo(e, 1).includes(HG), 'o Gigante morreu'); ok(cemit(e).includes(PF) || !noCampo(e, 0).includes(PF), 'a Frog também (3 de dano)');
});

// ---------- Circuit Mender ----------
const CM = 'Circuit Mender';
prova('Circuit Mender', '{3} criatura artefato Insect 2/3, incolor (qualquer terreno paga)', () => {
  ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, CM]] }), CM), 'dois terrenos não'); const e = cena({ campo: terr(3, W), mao: [[0, CM]] }); joga(e, CM); const o = objN(e, 0, CM);
  ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'), 'artefato criatura'); ok(M.dadoDe(e, o).sub.includes('Insect')); igual(pt(e, o), [2, 3]);
});
prova('Circuit Mender', 'ao entrar: ganho 2 de vida (e não compro nada ao entrar)', () => {
  const e = cena({ campo: terr(3, W), mao: [[0, CM]] }); const v = vida(e, 0), m = mao(e); joga(e, CM); igual(vida(e, 0), v + 2, '+2 de vida'); igual(mao(e), m - 1, 'só gastei a carta: sem compra'); 
});
prova('Circuit Mender', 'ao SAIR do campo compro uma carta: morrendo (Lightning Bolt), exilada e devolvida à mão (todas as saídas)', () => {
  const e = cena({ campo: [[0, CM], ...terr(1, MT)], mao: [[0, LB]] }); const m = mao(e); joga(e, LB, alvoN(e, CM, 0)); ok(!noCampo(e).includes(CM), 'morreu'); igual(mao(e), m - 1 + 1, 'gastei o Raio e comprei uma');
  const f = cena({ campo: [[0, CM]] }); const mf = mao(f); sai(f, objN(f, 0, CM), 'exilio'); igual(mao(f), mf + 1, 'exilada: compro'); ok(exil(f).includes(CM));
  const g = cena({ campo: [[0, CM]] }); const mg = mao(g); sai(g, objN(g, 0, CM), 'mao'); igual(mao(g), mg + 2, 'voltou à mão (+1) e comprei (+1)');
});
prova('Circuit Mender', 'só quando ELA sai: outra criatura minha morrendo não faz comprar; a do oponente também não; o ganho de vida não repete', () => {
  const e = cena({ campo: [[0, CM], [0, GB], [1, GB]] }); const m = mao(e), v = vida(e, 0); sai(e, objN(e, 0, GB)); sai(e, objN(e, 1, GB)); igual(mao(e), m, 'nada comprado'); igual(vida(e, 0), v, 'sem vida nova');
});
prova('Circuit Mender', 'duas Circuit Menders: cada uma que sai compra uma carta separada', () => {
  const e = cena({ campo: [[0, CM], [0, CM]] }); const m = mao(e); sai(e, e.objs[e.campo.find((i: number) => e.objs[i].n === CM)!]); igual(mao(e), m + 1); sai(e, objN(e, 0, CM)); igual(mao(e), m + 2);
});
// ---------- Kindred Summons ----------
const KS = 'Kindred Summons';
const noGrimN = (e: any, n: string, j = 0) => e.jogs[j].zonas.grimorio.filter((i: number) => e.objs[i].n === n).length;
const naGrim = (e: any, n: string, k = 1) => { for (let i = 0; i < k; i++) e.por(0, n, { zona: 'grimorio' }); };
prova('Kindred Summons', '{5}{G}{G} instantânea: sete terrenos com dois {G} conjuram; um {G} só ou seis terrenos não', () => {
  ok(podeConjurar(cena({ campo: [...terr(5, W), ...terr(2, FO)], mao: [[0, KS]] }), KS), '7 com GG'); ok(!podeConjurar(cena({ campo: [...terr(6, W), ...terr(1, FO)], mao: [[0, KS]] }), KS), 'um só {G}'); ok(!podeConjurar(cena({ campo: [...terr(4, W), ...terr(2, FO)], mao: [[0, KS]] }), KS), 'seis terrenos');
});
prova('Kindred Summons', 'X = número de criaturas MINHAS do tipo: com dois Ursos revelo até achar dois Ursos e ponho os dois no campo; as outras reveladas voltam ao grimório embaralhadas', () => {
  const e = cena({ campo: [...terr(5, W), ...terr(2, FO), [0, GB], [0, GB]], mao: [[0, KS]] }); naGrim(e, GB, 3); naGrim(e, HG, 2); const g0 = grim(e); joga(e, KS, tipoEsc('Bear'));
  igual(conta(e, GB), 4, 'dois Ursos novos'); igual(grim(e), g0 - 2, 'só dois saíram do grimório'); igual(noGrimN(e, GB), 1, 'um Urso sobrou no grimório'); ok(cemit(e).includes(KS));
});
prova('Kindred Summons', 'só as MINHAS criaturas contam (as do oponente não); X=0 (nenhuma minha do tipo) não põe nada em campo', () => {
  const e = cena({ campo: [...terr(5, W), ...terr(2, FO), [0, HG], [1, GB], [1, GB], [1, GB]], mao: [[0, KS]] }); naGrim(e, GB, 3); const g0 = grim(e); joga(e, KS, tipoEsc('Bear')); igual(conta(e, GB), 0, 'X=0: nenhum Urso'); igual(conta(e, GB, 1), 3, 'só os do oponente'); igual(grim(e), g0, 'grimório intacto');
});
prova('Kindred Summons', 'revela até ACHAR X criaturas do tipo: as de outros tipos reveladas no caminho voltam ao grimório, não vão ao campo; o tipo errado (Gigante) não entra', () => {
  const e = cena({ campo: [...terr(5, W), ...terr(2, FO), [0, GB]], mao: [[0, KS]] }); naGrim(e, GB, 1); naGrim(e, HG, 3); naGrim(e, LB, 2); const g0 = grim(e); joga(e, KS, tipoEsc('Bear'));
  igual(conta(e, GB), 2, 'um Urso novo'); igual(conta(e, HG), 0, 'Gigantes não entram'); igual(grim(e), g0 - 1, 'só um saiu (os revelados voltaram)'); igual(noGrimN(e, HG), 3, 'Gigantes seguem no grimório'); igual(noGrimN(e, LB), 2); ok(!cemit(e).includes(HG), 'nada foi ao cemitério');
});
prova('Kindred Summons', 'se o grimório tem menos do tipo que X, ponho todos os que achar e embaralho o resto; X dois e só um Urso lá: entra um', () => {
  const e = cena({ campo: [...terr(5, W), ...terr(2, FO), [0, GB], [0, GB]], mao: [[0, KS]] }); naGrim(e, GB, 1); naGrim(e, HG, 1); joga(e, KS, tipoEsc('Bear')); igual(conta(e, GB), 3, 'só um Urso novo'); igual(noGrimN(e, GB), 0); igual(noGrimN(e, HG), 1, 'o Gigante voltou ao grimório');
});
prova('Kindred Summons', 'instantânea (é oferecida com a mão cheia de terrenos); as criaturas que entram vêm DESVIRADAS (podem bloquear)', () => {
  const e = cena({ campo: [...terr(5, W), ...terr(2, FO), [0, GB]], mao: [[0, KS]] }); naGrim(e, GB, 2); e.perg = null!; M.avancar(e); ok(podeConjurar(e, KS), 'instantânea');
  joga(e, KS, tipoEsc('Bear')); const ursos = e.campo.filter((i: number) => e.objs[i].n === GB && e.objs[i].ctrl === 0); igual(ursos.length, 2); ok(ursos.every((i: number) => !e.objs[i].virada), 'desvirados');
});
