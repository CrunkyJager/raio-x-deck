// src/motor/testes/prova/mesa-lote100.test.ts — T69 lote 100: 10 cartas da lista fixa (as mais jogadas do EDHREC sem prova).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, passarAte, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const naMaoDe = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'mao' }); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const podeAtivar = (e: any, n: string, k?: number) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (k === undefined || o.k === k)); };
const pacotes = (e: any, o: any, j = 0) => M.fontesDeMana(e, j).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const cores = (ps: any[]) => 'WUBRGC'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel', LE = 'Llanowar Elves', SR = 'Sol Ring';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, f); return o; };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const TB = ['escolherCarta', 'buscar', 'cavar'];
const pega = (e: any, ...ns: string[]) => { const resto = [...ns]; return (p: any) => { if (!TB.includes(p.tipo)) return -1; const i = p.ops.findIndex((o: any) => o.id !== undefined && resto.includes(e.objs[o.id]?.n)); if (i >= 0) { resto.splice(resto.indexOf(e.objs[p.ops[i].id].n), 1); return i; } return -1; }; };
const lista = (e: any, l: string[]) => (p: any) => { if (TB.includes(p.tipo)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const bloqueadores = (e: any, atk: any) => { const l: string[] = []; ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear' && o.atk === atk.id).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
const cheio = (e: any, n: string) => respE(e, (o: any) => o.a === 'conjurar' && !!o.normal && e.objs[o.id].n === n);   // com custo alternativo pagável, o 'conjurar' comum é o alternativo
const proxTurnoMeu = (e: any, f = (_p: any) => -1) => { const n = e.turno.n; for (let g = 0; g < 8 && !e.fim && !(e.turno.ativo === 0 && e.turno.n > n && e.turno.passo === 'principal1'); g++) { if (e.turno.passo === 'manutencao' && e.turno.ativo === 0 && e.turno.n > n) andaAte(e, 'principal1', f); else andaAte(e, e.turno.passo === 'manutencao' ? 'principal1' : 'manutencao', f); } };
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
void [pt, mao, grim, vida, exil, noMao, kw, noCemit, naMaoDe, podeAtivar, pacotes, cores, HG, GB, LB, SA, LE, SR, SW, IS, FO, PL, MT, W, entra, jogaTerreno, alvoN, ou, talvez, pega, lista, virados, andaAte, podeConjurar, mais1, noCampo, noGrim, meu, reprovada, A, terr];

// ---------- Simic Guildgate ----------
const SG = 'Simic Guildgate';
prova('Simic Guildgate', 'terreno Gate que entra VIRADO e depois vira para {G} ou {U} (nenhuma outra cor)', () => {
  const e = cena({ mao: [[0, SG], A] }); const g = jogaTerreno(e, SG);
  ok(g.virada, 'entrou virado'); ok(M.temTipo(e, g, 'Land'), 'terreno'); ok(M.dadoDe(e, g).sub.includes('Gate'), 'Gate'); ok(!M.temTipo(e, g, 'Creature'));
  g.virada = false; const ps = pacotes(e, g); igual(cores(ps), 'UG'); ok(ps.every((x: any) => (x.G || 0) + (x.U || 0) === 1), 'uma mana só por vez: ' + JSON.stringify(ps));
});
prova('Simic Guildgate', 'paga mana de verdade: desvirado conjura Grizzly Bears ({1}{G}) com uma Wastes e Opt ({U}) — virado não paga', () => {
  ok(podeConjurar(cena({ campo: [[0, SG], [0, W]], mao: [[0, GB], A] }), GB), 'G do Gate + Wastes'); ok(podeConjurar(cena({ campo: [[0, SG], [0, W]], mao: [[0, 'Opt'], A] }), 'Opt'), 'U do Gate');
  ok(!podeConjurar(cena({ campo: [[0, SG, { virada: true }], [0, W]], mao: [[0, GB], A] }), GB), 'virado não paga');
  const e = cena({ campo: [[0, SG], [0, W]], mao: [[0, GB], A] }); joga(e, GB); ok(noCampo(e, 0).includes(GB), 'Urso em campo'); ok(objN(e, 0, SG).virada, 'o Gate virou para pagar');
});
prova('Simic Guildgate', 'a mana do Gate não vira {W}/{R}/{B}: sem G nem U ele não paga {R}', () => {
  ok(!podeConjurar(cena({ campo: [[0, SG]], mao: [[0, LB], A] }), LB), 'Bolt precisa de {R}'); ok(!podeConjurar(cena({ campo: [[0, SG], [0, SG], [1, SA]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), 'Swords precisa de {W}');
});

// ---------- Silent Clearing ----------
const SCL = 'Silent Clearing';
prova('Silent Clearing', 'terreno que entra DESVIRADO (o Oracle não diz "entra virado") e dá {W} ou {B}', () => {
  const e = cena({ mao: [[0, SCL], A] }); const g = jogaTerreno(e, SCL); ok(!g.virada, 'desvirado'); ok(M.temTipo(e, g, 'Land'));
  const ps = pacotes(e, g); igual(cores(ps), 'WB', 'só W ou B');
});
prova('Silent Clearing', '{T}, pague 1 de vida: {W} ou {B} — paga a mana e custa 1 de vida ({B} conjura Dark Ritual, {W} conjura Swords to Plowshares)', () => {
  const e = cena({ campo: [[0, SCL]], mao: [[0, 'Dark Ritual'], A] }); const v = vida(e, 0); ok(podeConjurar(e, 'Dark Ritual'), '{B} do terreno'); joga(e, 'Dark Ritual'); igual(vida(e, 0), v - 1, 'pagou 1 de vida'); ok(objN(e, 0, SCL).virada, 'virou');
  ok(podeConjurar(cena({ campo: [[0, SCL], [1, SA]], mao: [[0, 'Swords to Plowshares'], A] }), 'Swords to Plowshares'), '{W} do terreno');
  ok(!podeConjurar(cena({ campo: [[0, SCL]], mao: [[0, LB], A] }), LB), 'nada de {R}');
});
prova('Silent Clearing', 'cada {T} custa exatamente 1 de vida: com 5 de vida, uma mana deixa 4', () => {
  const e = cena({ campo: [[0, SCL]], mao: [[0, 'Dark Ritual'], A] }); e.jogs[0].vida = 5; joga(e, 'Dark Ritual'); igual(vida(e, 0), 4);
});
prova('Silent Clearing', '{1}, {T}, sacrifique este terreno: compre uma carta — precisa de {1} de OUTRA fonte, e o terreno vai ao cemitério', () => {
  const e = cena({ campo: [[0, SCL], [0, W]], mao: [A] }); const m = mao(e); const v = vida(e, 0); ok(podeAtivar(e, SCL), 'oferecido'); meu(e, SCL); igual(mao(e), m + 1, 'comprou 1'); ok(cemit(e).includes(SCL), 'sacrificado'); ok(!noCampo(e, 0).includes(SCL)); igual(vida(e, 0), v, 'sem custo de vida'); ok(objN(e, 0, W).virada, 'a Wastes pagou o {1}');
  ok(!podeAtivar(cena({ campo: [[0, SCL]], mao: [A] }), SCL), 'sem {1} extra não ativa');
});
prova('Silent Clearing', 'virado não ativa nenhuma das duas habilidades (o {T} está nos custos)', () => {
  const e = cena({ campo: [[0, SCL, { virada: true }], [0, W]], mao: [A] }); ok(!podeAtivar(e, SCL), 'sem o compra'); ok(!podeConjurar(cena({ campo: [[0, SCL, { virada: true }]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'sem mana');
});

// ---------- Desynchronization ----------
const DS = 'Desynchronization';
const dessinc = (campo: any[], extra: any = {}) => cena({ campo: [...terr(5, IS), ...campo], mao: [[0, DS], A], ...extra });
prova('Desynchronization', '{3}{U}{U} instantânea: custo e cor (precisa de UU)', () => {
  ok(podeConjurar(dessinc([]), DS), 'cinco com UU'); ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, IS]], mao: [[0, DS], A] }), DS), 'quatro não'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, IS]], mao: [[0, DS], A] }), DS), 'um azul só não');
  const e = dessinc([]); const o = e.objs[e.jogs[0].zonas.mao[0]]; ok(M.temTipo(e, o, 'Instant'), 'instantânea');
});
prova('Desynchronization', 'devolve à mão do DONO toda permanente não-terreno e não histórica: Llanowar Elves, Rhystic Study e Serra Angel (dele) voltam; terrenos ficam', () => {
  const e = dessinc([[0, LE], [1, 'Rhystic Study'], [1, SA], [1, FO]]); joga(e, DS);
  ok(!noCampo(e).includes(LE) && noMao(e, 0).includes(LE), 'Elves na minha mão'); ok(!noCampo(e).includes('Rhystic Study') && noMao(e, 1).includes('Rhystic Study'), 'Rhystic na mão dele'); ok(!noCampo(e).includes(SA) && noMao(e, 1).includes(SA), 'Serra Angel na mão dele');
  ok(noCampo(e, 1).includes(FO) && noCampo(e, 0).filter((n: string) => n === IS).length === 5, 'terrenos ficam');
});
reprovada('Desynchronization', 'artefatos são históricos e FICAM no campo (Sol Ring, Ornithopter)', 'o filtro "historico: false" é ignorado em filtros.ts (só testa "historico" verdadeiro, CR 700.6): Sol Ring e Ornithopter voltam à mão junto com o resto', () => {
  const e = dessinc([[0, SR], [0, 'Ornithopter']]); joga(e, DS); ok(noCampo(e, 0).includes(SR) && noCampo(e, 0).includes('Ornithopter'), 'artefatos ficam'); ok(!noMao(e, 0).includes(SR));
});
reprovada('Desynchronization', 'lendárias são históricas e FICAM (Ashling, Flame Dancer do oponente)', 'o filtro "historico: false" é ignorado em filtros.ts: a criatura lendária volta à mão do dono', () => {
  const e = dessinc([[1, 'Ashling, Flame Dancer']]); joga(e, DS); ok(noCampo(e, 1).includes('Ashling, Flame Dancer'), 'lendária fica'); ok(!noMao(e, 1).includes('Ashling, Flame Dancer'));
});
reprovada('Desynchronization', 'Sagas são históricas e FICAM (The Eldest Reborn)', 'o filtro "historico: false" é ignorado em filtros.ts: a Saga volta à mão do dono', () => {
  const e = dessinc([[1, 'The Eldest Reborn']]); joga(e, DS); ok(noCampo(e, 1).includes('The Eldest Reborn'), 'Saga fica');
});
prova('Desynchronization', 'ficha não histórica que volta à mão deixa de existir (não vai para a mão): Goblin Instigator volta e a ficha Goblin some', () => {
  const e = dessinc([]); entra(e, 'Goblin Instigator'); ok(e.campo.some((i: number) => e.objs[i].ficha), 'controle: há uma ficha'); e.perg = null!; joga(e, DS); ok(!e.campo.some((i: number) => e.objs[i].ficha), 'ficha saiu do campo'); ok(noMao(e, 0).includes('Goblin Instigator'), 'a carta volta'); igual(noMao(e, 0).filter((n: string) => n.includes('Goblin')).length, 1, 'só a carta, não a ficha');
});
prova('Desynchronization', 'permanente de OUTRO jogador volta para a mão do DONO (não de quem controla) — Hill Giant do oponente controlado por mim', () => {
  const e = dessinc([[0, HG, { obj: { dono: 1, ctrl: 0 } }]]); joga(e, DS); ok(noMao(e, 1).includes(HG), 'na mão do dono'); ok(!noMao(e, 0).includes(HG));
});
prova('Desynchronization', 'a própria mágica vai ao cemitério e não volta; marcadores e dano saem com a criatura', () => {
  const e = dessinc([[0, HG, { obj: { marc: { '+1/+1': 2 } } }]]); joga(e, DS); ok(cemit(e).includes(DS), 'Desynchronization no cemitério'); ok(noMao(e, 0).includes(HG)); ok(!noCampo(e).includes(HG));
  entra(e, HG); igual(pt(e, objN(e, 0, HG)), [3, 3], 'volta sem marcadores');
});

// ---------- Shriekmaw ----------
const SK = 'Shriekmaw', CH = 'Ravenous Chupacabra';
const shriek = (campo: any[], n = 5, extra: any = {}) => cena({ campo: [...terr(n, SW), ...campo], mao: [[0, SK], A], ...extra });
const cheioSK = (e: any, f = (_p: any) => -1) => { M.avancar(e); cheio(e, SK); resolveTudo(e, f); };
prova('Shriekmaw', '{4}{B} criatura Elemental 3/2 com medo: custo e cor (precisa de {B})', () => {
  ok(podeConjurar(shriek([]), SK), 'cinco Pântanos'); ok(!podeConjurar(cena({ campo: terr(5, W), mao: [[0, SK], A] }), SK), 'sem preto não'); { const q = cena({ campo: terr(4, SW), mao: [[0, SK], A] }); M.avancar(q); ok(!q.perg.ops.some((o: any) => o.a === 'conjurar' && !!o.normal && q.objs[o.id].n === SK), 'com quatro só a evocação, o custo cheio não'); }
  const e = shriek([[1, SA]]); cheioSK(e); const o = objN(e, 0, SK); ok(M.temTipo(e, o, 'Creature')); ok(M.dadoDe(e, o).sub.includes('Elemental'), 'Elemental'); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'medo'), 'medo'); igual(M.dadoDe(e, o).cores, 'B', 'preta');
});
prova('Shriekmaw', 'conjurada normal: ao entrar destrói criatura alvo não-artefato e não-preta (Serra Angel do oponente) e a Shriekmaw FICA no campo', () => {
  const e = shriek([[1, SA]]); cheioSK(e, alvoN(e, SA)); ok(cemit(e, 1).includes(SA), 'Serra Angel destruída'); ok(!noCampo(e, 1).includes(SA)); ok(noCampo(e, 0).includes(SK), 'Shriekmaw fica'); ok(!cemit(e).includes(SK));
});
prova('Shriekmaw', 'os alvos válidos: Llanowar Elves, Serra Angel e uma criatura MINHA não-preta (Hill Giant) sim; artefato (Ornithopter), preta (Chupacabra) e a própria Shriekmaw não', () => {
  const l: string[] = []; const e = shriek([[1, LE], [1, SA], [0, HG], [1, 'Ornithopter'], [1, CH], [1, 'Sol Ring']]); cheioSK(e, ou((p: any) => { if (p.tipo === 'alvo') p.ops.forEach((q: any) => l.push(e.objs[q.o]?.n)); return -1; }));
  for (const n of [LE, SA, HG]) ok(l.includes(n), n + ' é alvo válido'); for (const n of ['Ornithopter', CH, SK, 'Sol Ring']) ok(!l.includes(n), n + ' não é alvo');
});
prova('Shriekmaw', 'pode destruir uma criatura MINHA (alvo qualquer): Hill Giant meu vai ao meu cemitério', () => {
  const e = shriek([[0, HG]]); cheioSK(e, alvoN(e, HG)); ok(cemit(e, 0).includes(HG), 'meu Gigante morreu'); ok(noCampo(e, 0).includes(SK));
});
prova('Shriekmaw', 'sem alvo válido (só preta e artefato) conjurada normal: entra e nada acontece; ninguém morre', () => {
  const e = shriek([[1, CH], [1, 'Ornithopter']]); cheioSK(e); ok(noCampo(e, 0).includes(SK)); ok(noCampo(e, 1).includes(CH) && noCampo(e, 1).includes('Ornithopter'), 'ninguém morreu'); igual(cemit(e, 1).length, 0);
});
prova('Shriekmaw', 'evocar {1}{B}: com só dois Pântanos conjura; ao entrar destrói o alvo E é sacrificada (vai ao cemitério do dono)', () => {
  const e = shriek([[1, SA]], 2); joga(e, SK, alvoN(e, SA)); ok(cemit(e, 1).includes(SA), 'Serra Angel destruída'); ok(cemit(e, 0).includes(SK), 'Shriekmaw sacrificada'); ok(!noCampo(e, 0).includes(SK), 'não ficou');
  ok(!podeConjurar(cena({ campo: terr(1, SW), mao: [[0, SK], A] }), SK), 'com um Pântano só não');
});
prova('Shriekmaw', 'evocar sem alvo válido: ainda é sacrificada ao entrar; com dinheiro de sobra (cinco Pântanos) o jogador escolhe: alternativo sacrifica, normal fica', () => {
  const e = shriek([[1, CH]], 2); joga(e, SK); ok(cemit(e, 0).includes(SK), 'sacrificada sem alvo'); ok(noCampo(e, 1).includes(CH), 'preta intacta');
  const f = shriek([[1, SA]], 5); M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && !o.normal && f.objs[o.id].n === SK); resolveTudo(f, alvoN(f, SA)); ok(cemit(f, 0).includes(SK), 'escolhendo o alternativo com 5 Pântanos também sacrifica'); ok(cemit(f, 1).includes(SA));
});
prova('Shriekmaw', 'evocada paga só {1}{B} (2 manas): sobram os outros terrenos desvirados', () => {
  const e = shriek([[1, SA]], 4); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && !o.normal && e.objs[o.id].n === SK); resolveTudo(e, alvoN(e, SA)); igual(e.campo.filter((i: number) => e.objs[i].n === SW && e.objs[i].virada).length, 2, 'dois Pântanos virados e dois livres');
});
prova('Shriekmaw', 'medo: só artefato ou preta bloqueia — Serra Angel e Hill Giant não; Ornithopter (artefato) e Chupacabra (preta) sim', () => {
  const e = shriek([], 5); const a = cena({ campo: [[0, SK], [1, SA], [1, HG]], mao: [A] }); objN(a, 0, SK).doente = false; igual(bloqueadores(a, objN(a, 0, SK)), []);
  const b = cena({ campo: [[0, SK], [1, 'Ornithopter'], [1, CH], [1, SA]], mao: [A] }); objN(b, 0, SK).doente = false; const l = bloqueadores(b, objN(b, 0, SK)); ok(l.includes('Ornithopter') && l.includes(CH), 'artefato e preta bloqueiam'); ok(!l.includes(SA), 'Serra não'); void e;
});

// ---------- Scavenging Ooze ----------
const OZ = 'Scavenging Ooze';
const alvoCemit = (e: any, n: string, j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].dono === j) : -1;
const ooze = (campo: any[] = [[0, FO]], extra: any = {}) => cena({ campo: [[0, OZ], ...campo], mao: [A], ...extra });
prova('Scavenging Ooze', '{1}{G} criatura Ooze 2/2: custo e cor (precisa de {G})', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, W]], mao: [[0, OZ], A] }), OZ), 'Floresta + Wastes'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, OZ], A] }), OZ), 'sem verde não'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, OZ], A] }), OZ), 'uma mana só não');
  const e = cena({ campo: [[0, FO], [0, W]], mao: [[0, OZ], A] }); joga(e, OZ); const o = objN(e, 0, OZ); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Ooze'), 'Ooze'); ok(M.temTipo(e, o, 'Creature'));
});
prova('Scavenging Ooze', '{G}: exila carta de criatura do cemitério do OPONENTE: ela vai ao exílio, a Ooze ganha um marcador +1/+1 (3/3) e eu ganho 1 de vida', () => {
  const e = ooze(); noCemit(e, SA, 1); const v = vida(e, 0); meu(e, OZ, alvoCemit(e, SA, 1)); ok(exil(e, 1).includes(SA), 'exilada'); ok(!cemit(e, 1).includes(SA)); const o = objN(e, 0, OZ); igual(mais1(o), 1, 'um marcador'); igual(pt(e, o), [3, 3]); igual(vida(e, 0), v + 1, '+1 de vida'); ok(objN(e, 0, FO).virada, 'pagou {G}');
});
prova('Scavenging Ooze', 'carta de criatura do MEU cemitério também serve (qualquer cemitério): Hill Giant meu exilado, +1/+1 e +1 de vida', () => {
  const e = ooze(); noCemit(e, HG, 0); const v = vida(e, 0); meu(e, OZ, alvoCemit(e, HG, 0)); ok(exil(e, 0).includes(HG)); igual(mais1(objN(e, 0, OZ)), 1); igual(vida(e, 0), v + 1);
});
prova('Scavenging Ooze', 'carta que NÃO é criatura (Lightning Bolt, Forest) só é exilada: sem marcador, sem vida', () => {
  const e = ooze(); noCemit(e, LB, 1); const v = vida(e, 0); meu(e, OZ, alvoCemit(e, LB, 1)); ok(exil(e, 1).includes(LB), 'Bolt exilado'); igual(mais1(objN(e, 0, OZ)), 0, 'sem marcador'); igual(vida(e, 0), v, 'sem vida'); igual(pt(e, objN(e, 0, OZ)), [2, 2]);
  const f = ooze(); noCemit(f, 'Forest', 1); meu(f, OZ, alvoCemit(f, 'Forest', 1)); ok(exil(f, 1).includes('Forest')); igual(mais1(objN(f, 0, OZ)), 0); igual(vida(f, 0), 40);
});
prova('Scavenging Ooze', 'criatura-artefato (Ornithopter) no cemitério É carta de criatura: dá o marcador e a vida', () => {
  const e = ooze(); noCemit(e, 'Ornithopter', 1); meu(e, OZ, alvoCemit(e, 'Ornithopter', 1)); igual(mais1(objN(e, 0, OZ)), 1); igual(vida(e, 0), 41);
});
prova('Scavenging Ooze', 'cresce a cada ativação: três criaturas exiladas (três {G}) → 5/5 e +3 de vida; cada ativação custa {G}', () => {
  const e = ooze(terr(3, FO)); for (const n of [SA, HG, GB]) noCemit(e, n, 1); for (const n of [SA, HG, GB]) { meu(e, OZ, alvoCemit(e, n, 1)); }
  const o = objN(e, 0, OZ); igual(mais1(o), 3); igual(pt(e, o), [5, 5]); igual(vida(e, 0), 43); igual(exil(e, 1).length, 3); igual(cemit(e, 1).length, 0);
});
prova('Scavenging Ooze', 'sem Floresta não há ativação (precisa de {G}); sem nenhuma carta em cemitério não há alvo', () => {
  const e = ooze([[0, W]]); noCemit(e, SA, 1); ok(!podeAtivar(e, OZ), 'sem verde não'); const f = ooze(); ok(!podeAtivar(f, OZ), 'sem carta alguma não ativa');
});
prova('Scavenging Ooze', 'sem {T} no custo: ativa mesmo com enjoo de invocação (só {G})', () => {
  const e = ooze(); noCemit(e, SA, 1); objN(e, 0, OZ).doente = true; ok(podeAtivar(e, OZ), 'sem {T} no custo: enjoada ainda ativa');
});

// ---------- Fomori Vault ----------
const FV = 'Fomori Vault';
const cofre = (artefatos: string[], mao: any[] = [[0, 'Dark Ritual']], extra: any = {}) => { const e = cena({ campo: [[0, FV], ...terr(3, W), ...artefatos.map(n => [0, n])], mao, ...extra }); for (const n of ['Forest', 'Plains', HG, GB, SA]) noGrim(e, n, 0); return e; };   // topo: Serra Angel, Grizzly Bears, Hill Giant, depois Plains e Forest (o último posto é o topo)
prova('Fomori Vault', 'terreno sem tipo de mana colorida: {T}: {C} (uma mana incolor)', () => {
  const e = cena({ campo: [[0, FV]], mao: [A] }); const o = objN(e, 0, FV); ok(M.temTipo(e, o, 'Land')); const ps = pacotes(e, o); igual(cores(ps), 'C'); ok(ps.every((x: any) => x.C === 1)); ok(!M.temTipo(e, o, 'Artifact'), 'não é artefato');
});
prova('Fomori Vault', '{3},{T}, descarte: olha as X do topo (X = meus artefatos): com 3 artefatos a oferta é exatamente as 3 do topo; 1 vai à mão, as outras 2 vão ao FUNDO', () => {
  const e = cofre([SR, 'Mind Stone', 'Ornithopter']); const m = mao(e); const g = grim(e); const l: string[] = []; meu(e, FV, ou(lista(e, l), pega(e, GB)));
  igual([...l].sort(), [GB, HG, SA].sort(), 'olhou só as três do topo'); ok(noMao(e).includes(GB), 'Urso na mão'); ok(!noMao(e).includes('Dark Ritual'), 'Dark Ritual descartado'); ok(cemit(e).includes('Dark Ritual'));
  igual(mao(e), m, 'descarta 1 e pega 1'); igual(grim(e), g - 1, 'o grimório perdeu a escolhida'); const gr = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); igual(gr.slice(0, 2).sort(), [HG, SA].sort(), 'as duas restantes no fundo'); igual(gr.slice(-2), ['Forest', 'Plains'], 'o topo agora é a 4ª carta (Plains), depois Forest');
  ok(objN(e, 0, FV).virada, 'virou');
});
prova('Fomori Vault', 'as cartas deixadas vão ao FUNDO e não ao topo: a próxima carta do topo é a 4ª original (Plains), não uma das olhadas', () => {
  const e = cofre([SR, 'Mind Stone', 'Ornithopter']); meu(e, FV, pega(e, SA)); igual(e.objs[e.jogs[0].zonas.grimorio.at(-1)!].n, 'Plains', 'novo topo'); const gr = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); igual(gr.slice(0, 2).sort(), [GB, HG].sort(), 'Urso e Gigante no fundo');
});
prova('Fomori Vault', 'X conta ARTEFATOS: com 1 artefato olho só 1 carta (Serra Angel, a do topo); com 2, as duas do topo', () => {
  const e = cofre([SR]); const l: string[] = []; meu(e, FV, ou(lista(e, l))); ok(l.length <= 1, 'sem escolha de verdade'); ok(noMao(e).includes(SA), 'pegou a única olhada (a do topo)'); igual(grim(e), 34); igual(e.objs[e.jogs[0].zonas.grimorio.at(-1)!].n, GB, 'a 2ª do topo não foi tocada');
  const f = cofre([SR, 'Ornithopter']); const l2: string[] = []; meu(f, FV, ou(lista(f, l2), pega(f, GB))); igual([...l2].sort(), [GB, SA].sort()); ok(noMao(f).includes(GB)); igual(f.objs[f.jogs[0].zonas.grimorio[0]].n, SA, 'Serra Angel foi ao fundo');
});
prova('Fomori Vault', 'só MEUS artefatos contam: com 1 artefato meu e 3 do oponente olho 1 carta; o Vault (terreno) não é artefato', () => {
  const e = cofre([SR]); for (const n of ['Mind Stone', 'Ornithopter', 'Wurmcoil Engine']) e.por(1, n, { zona: 'campo' }); const l: string[] = []; meu(e, FV, ou(lista(e, l))); ok(noMao(e).includes(SA), 'X = 1: pegou a do topo'); igual(e.objs[e.jogs[0].zonas.grimorio.at(-1)!].n, GB, 'a 2ª do topo não foi tocada: X não contou os do oponente'); void l;
});
reprovada('Fomori Vault', 'com X = 0 (nenhum artefato meu) olha as 0 cartas do topo: nada entra na mão (o descarte ainda é pago)', 'o "olha X" com X = 0 é lido como sem limite: o motor oferece o grimório INTEIRO e a carta escolhida vai à mão (mão 2, grimório −1)', () => {
  const e = cofre([], [[0, 'Dark Ritual'], A]); const m = mao(e); const g = grim(e); meu(e, FV); igual(mao(e), m - 1, 'só descartou'); igual(grim(e), g, 'grimório intacto'); ok(cemit(e).includes('Ornithopter') || cemit(e).includes('Dark Ritual'));
});
prova('Fomori Vault', 'precisa de carta para descartar e de {3} de OUTRAS fontes: sem mão ou com só duas Wastes não é oferecida', () => {
  ok(podeAtivar(cofre([SR]), FV), 'controle'); ok(!podeAtivar(cofre([SR], []), FV), 'mão vazia não'); ok(!podeAtivar(cena({ campo: [[0, FV], ...terr(2, W)], mao: [[0, 'Dark Ritual']] }), FV), 'só {2} não');
  const v = cofre([SR]); objN(v, 0, FV).virada = true; ok(!podeAtivar(v, FV), 'virado não');
});
prova('Fomori Vault', 'X maior que o grimório não quebra: grimório com 2 cartas e X = 3 olha as 2', () => {
  const e = cena({ campo: [[0, FV], ...terr(3, W), [0, SR], [0, 'Mind Stone'], [0, 'Ornithopter']], mao: [[0, 'Dark Ritual']], grimorio: 0 }); noGrim(e, GB); noGrim(e, SA); const l: string[] = []; meu(e, FV, ou(lista(e, l), pega(e, GB))); ok(noMao(e).includes(GB)); ok(e.jogs[0].zonas.grimorio.length === 1, 'sobrou a Serra Angel no fundo');
});

// ---------- Cultivator Colossus ----------
const CC = 'Cultivator Colossus';
const colosso = (terrenosMao: string[], topo: string[] = [GB, HG, SA], extra: any = {}) => { const e = cena({ campo: terr(7, FO), mao: [[0, CC], ...terrenosMao.map(n => [0, n]), A], ...extra }); for (const n of [...topo].reverse()) noGrim(e, n, 0); return e; };
const viradosTerr = (e: any, j = 0) => e.campo.filter((i: number) => e.objs[i].ctrl === j && M.temTipo(e, e.objs[i], 'Land') && e.objs[i].virada).length;
const nTerr = (e: any, j = 0) => e.campo.filter((i: number) => e.objs[i].ctrl === j && M.temTipo(e, e.objs[i], 'Land')).length;
/** responde o "pode pôr um terreno?" (op mover) com plano(n) e o "repetir?" só com sim se o terreno foi posto; sem terreno na mão diz não */
const colF = (e: any, plano: (n: number) => boolean = () => true) => { let ultimo = false; let n = 0; const sn = (p: any, v: boolean) => p.ops.findIndex((o: any) => (o.a === 'sim') === v); return (p: any) => { if (p.tipo !== 'talvez') return -1; if (p.ctx?.op === 'mover') { const temTerr = e.jogs[0].zonas.mao.some((i: number) => M.temTipo(e, e.objs[i], 'Land')); ultimo = plano(n++) && temTerr; return sn(p, ultimo); } if (p.ctx?.op === 'repetir') return sn(p, ultimo); return -1; }; };
prova('Cultivator Colossus', '{4}{G}{G}{G} criatura Plant Beast com atropelar: custo e cor (sete manas, GGG)', () => {
  ok(podeConjurar(colosso([]), CC), 'sete Florestas'); ok(!podeConjurar(cena({ campo: terr(6, FO), mao: [[0, CC], A] }), CC), 'seis não'); ok(!podeConjurar(cena({ campo: [...terr(2, FO), ...terr(5, W)], mao: [[0, CC], A] }), CC), 'só dois verdes não'); ok(podeConjurar(cena({ campo: [...terr(3, FO), ...terr(4, W)], mao: [[0, CC], A] }), CC), 'GGG + 4 incolores sim');
  const e = colosso([]); joga(e, CC, colF(e)); const o = objN(e, 0, CC); ok(M.temTipo(e, o, 'Creature')); ok(M.dadoDe(e, o).sub.includes('Plant') && M.dadoDe(e, o).sub.includes('Beast'), 'Plant Beast'); ok(kw(e, o, 'atropelar'), 'atropelar');
});
prova('Cultivator Colossus', 'P/R = número de terrenos que EU controlo: 7/7 com sete; terreno do oponente não conta', () => {
  const e = colosso([], [GB]); for (let i = 0; i < 4; i++) e.por(1, FO, { zona: 'campo' }); joga(e, CC, colF(e)); igual(pt(e, objN(e, 0, CC)), [7, 7], 'sete meus; os 4 dele não contam');
});
prova('Cultivator Colossus', 'ao entrar, posso pôr um terreno da mão VIRADO; se pus, compro e repito: com 2 terrenos e topo [Urso, Gigante, Serra] → põe os 2 (virados), compra 2, para sem terreno', () => {
  const e = colosso([FO, FO], [GB, HG, SA]); const g = grim(e); const antes = nTerr(e); joga(e, CC, colF(e)); igual(nTerr(e), antes + 2, 'dois terrenos postos'); igual(viradosTerr(e), 7 + 2, 'todos virados (sete pagaram, dois entraram virados)'); igual(grim(e), g - 2, 'comprou 2'); ok(noMao(e).includes(GB) && noMao(e).includes(HG), 'Urso e Gigante na mão'); ok(!noMao(e).includes(SA), 'a 3ª não foi comprada');
  igual(pt(e, objN(e, 0, CC)), [9, 9], '9/9 com 9 terrenos');
});
prova('Cultivator Colossus', 'a carta comprada que é TERRENO também pode ser posta: repete enquanto eu puser (1 terreno na mão, topo [Floresta, Urso, Gigante]) → põe 2 terrenos, compra 2', () => {
  const e = colosso([FO], [FO, GB, HG]); const antes = nTerr(e); joga(e, CC, colF(e)); igual(nTerr(e), antes + 2, 'o terreno da mão e o comprado'); ok(noMao(e).includes(GB), 'comprou o Urso depois do 2º terreno'); ok(!noMao(e).includes(HG), 'parou: Urso não é terreno'); igual(pt(e, objN(e, 0, CC)), [9, 9]);
});
prova('Cultivator Colossus', '"pode": recusar o primeiro terreno não compra nada e encerra (terreno fica na mão, 7/7)', () => {
  const e = colosso([FO], [GB]); const g = grim(e); const m = mao(e); joga(e, CC, colF(e, () => false)); igual(nTerr(e), 7); ok(noMao(e).includes(FO), 'terreno ficou na mão'); igual(grim(e), g, 'não comprou'); igual(mao(e), m - 1, 'só saiu o Colossus'); igual(pt(e, objN(e, 0, CC)), [7, 7]);
});
prova('Cultivator Colossus', 'posso parar no meio da repetição: com 2 terrenos na mão, aceito o 1º e recuso o 2º → 1 terreno posto, 1 carta comprada, 8/8', () => {
  const e = colosso([FO, FO], [GB, HG]); joga(e, CC, colF(e, (n: number) => n === 0)); igual(nTerr(e), 8); igual(noMao(e).filter((x: string) => x === FO).length, 1, 'um terreno sobrou na mão'); ok(noMao(e).includes(GB) && !noMao(e).includes(HG), 'comprou uma carta só'); igual(pt(e, objN(e, 0, CC)), [8, 8]);
});
prova('Cultivator Colossus', 'sem terreno na mão (só um artefato) nada é posto nem comprado — Sol Ring segue na mão', () => {
  const e = colosso([], [GB]); naMaoDe(e, 0, SR); const g = grim(e); joga(e, CC, colF(e)); igual(nTerr(e), 7); igual(grim(e), g, 'sem compra'); ok(noMao(e).includes(SR), 'Sol Ring segue na mão'); igual(pt(e, objN(e, 0, CC)), [7, 7]);
});
reprovada('Cultivator Colossus', 'sem terreno na mão o processo simplesmente acaba (o "repita" só vale se eu pus um terreno): com a mão sem terreno o agente básico resolve a entrada', 'com a mão sem terreno o motor pergunta "pode pôr?" e "repetir?" em laço sem fim (a pergunta de repetir é feita mesmo quando nenhum terreno foi posto): resolveTudo estoura as 200 respostas com o agente básico', () => {
  const e = colosso([], [GB]); joga(e, CC); igual(nTerr(e), 7);
});
prova('Cultivator Colossus', 'o terreno posto entra VIRADO (não paga mana nesse turno) e é um terreno de verdade', () => {
  const e = colosso([FO], [GB]); joga(e, CC, colF(e)); const novos = e.campo.filter((i: number) => e.objs[i].n === FO && e.objs[i].virada); igual(novos.length, 8, 'o oitavo Forest está virado, junto com os sete que pagaram');
});
prova('Cultivator Colossus', 'o tamanho acompanha a minha mesa: +1/+1 a cada terreno novo e −1/−1 quando um terreno some', () => {
  const e = colosso([], [GB]); joga(e, CC, colF(e)); igual(pt(e, objN(e, 0, CC)), [7, 7]); entra(e, FO); igual(pt(e, objN(e, 0, CC)), [8, 8], 'mais um terreno'); const t = e.campo.find((i: number) => e.objs[i].n === FO && e.objs[i].ctrl === 0)!; M.mover(e, t, 'cemiterio'); igual(pt(e, objN(e, 0, CC)), [7, 7], 'um terreno a menos');
});

// ---------- Consuming Aberration ----------
const CA = 'Consuming Aberration';
const aberr = (campo: any[] = [], extra: any = {}) => { const e = cena({ campo: [[0, CA], ...terr(3, W), ...campo], mao: [[0, LB], [0, 'Ornithopter']], ...extra }); noCemit(e, 'Plains', 1); return e; };   // uma carta-base no cemitério do oponente 1 (senão a Aberration é 0/0 e morre)
const alvoJ0 = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const gOpp = (e: any, j = 1) => e.jogs[j].zonas.grimorio.length;
prova('Consuming Aberration', '{3}{U}{B} criatura Horror: custo e cores (precisa de U e B)', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), [0, IS], [0, SW]], mao: [[0, CA], A] }), CA), 'cinco com U e B'); ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, IS], [0, IS]], mao: [[0, CA], A] }), CA), 'sem preto não'); ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, SW], [0, SW]], mao: [[0, CA], A] }), CA), 'sem azul não'); ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, IS], [0, SW]], mao: [[0, CA], A] }), CA), 'quatro não');
  const e = cena({ campo: [...terr(3, W), [0, IS], [0, SW]], mao: [[0, CA], A] }); noCemit(e, 'Plains', 1); joga(e, CA); const o = objN(e, 0, CA); ok(M.temTipo(e, o, 'Creature')); ok(M.dadoDe(e, o).sub.includes('Horror')); igual(M.dadoDe(e, o).cores, 'UB');
});
prova('Consuming Aberration', 'P/R = cartas nos cemitérios dos OPONENTES: com 1 + 3 cartas deles é 4/4; as minhas não contam e cresce com o cemitério dele', () => {
  const e = aberr(); for (const n of [GB, HG, SA]) noCemit(e, n, 1); noCemit(e, LB, 0); noCemit(e, LB, 0); igual(pt(e, objN(e, 0, CA)), [4, 4], 'só as 4 do oponente');
  noCemit(e, 'Forest', 1); igual(pt(e, objN(e, 0, CA)), [5, 5], 'cresce com o cemitério dele');
});
prova('Consuming Aberration', 'com cemitério vazio dos dois lados a criatura é 0/0 e vai ao cemitério (regra de estado)', () => {
  const e = cena({ campo: [...terr(3, W), [0, IS], [0, SW]], mao: [[0, CA], A] }); joga(e, CA); ok(!noCampo(e, 0).includes(CA), 'morreu 0/0'); ok(cemit(e).includes(CA));
});
prova('Consuming Aberration', 'conto TODOS os oponentes: com 3 jogadores as cartas dos dois cemitérios somam (1+2 e 3 = 6/6)', () => {
  const e = aberr([], { jogs: 3 }); for (const n of [GB, HG]) noCemit(e, n, 1); for (const n of [SA, GB, HG]) noCemit(e, n, 2); igual(pt(e, objN(e, 0, CA)), [6, 6]);
});
prova('Consuming Aberration', 'quando EU conjuro uma mágica: o oponente revela até um terreno e põe TUDO no cemitério (Urso, Gigante e a Floresta) — 3 cartas, a Aberration vira 3/3 (+ a carta que já estava)', () => {
  const e = aberr(); noGrim(e, FO, 1); noGrim(e, HG, 1); noGrim(e, GB, 1); const g = gOpp(e); joga(e, 'Ornithopter'); igual(gOpp(e), g - 3, 'três cartas saíram'); for (const n of [GB, HG, FO]) ok(cemit(e, 1).includes(n), n + ' no cemitério dele'); igual(cemit(e, 1).length, 4); igual(pt(e, objN(e, 0, CA)), [4, 4], '1 + 3');
});
prova('Consuming Aberration', 'para no PRIMEIRO terreno: com topo Floresta (e Urso/Gigante abaixo) só a Floresta vai ao cemitério dele; o resto fica no grimório', () => {
  const e = aberr(); noGrim(e, GB, 1); noGrim(e, HG, 1); noGrim(e, FO, 1); const g = gOpp(e); joga(e, 'Ornithopter'); igual(gOpp(e), g - 1, 'só uma carta'); ok(cemit(e, 1).includes(FO)); ok(!cemit(e, 1).includes(HG) && !cemit(e, 1).includes(GB), 'Gigante e Urso não'); igual(e.objs[e.jogs[1].zonas.grimorio.at(-1)!].n, HG, 'o Gigante é o novo topo');
});
prova('Consuming Aberration', 'a minha própria mágica de qualquer tipo conta: Lightning Bolt (instantânea) também dispara; o topo é Wastes (terreno): 1 carta mói', () => {
  const e = aberr([[0, MT]]); const g = gOpp(e); joga(e, LB, alvoJ0(1)); igual(gOpp(e), g - 1, 'uma carta'); igual(cemit(e, 1).filter((n: string) => n === W).length, 1);
});
prova('Consuming Aberration', 'sem terreno no grimório: revela o grimório inteiro e põe tudo no cemitério', () => {
  const e = aberr([], { grimorio: 0 }); for (const n of [GB, HG, SA]) noGrim(e, n, 1); joga(e, 'Ornithopter'); igual(gOpp(e), 0, 'grimório vazio'); igual(cemit(e, 1).length, 4, 'a base + as 3');
});
prova('Consuming Aberration', 'cada oponente separadamente: com 3 jogadores os dois moem até terreno', () => {
  const e = aberr([], { jogs: 3 }); for (const j of [1, 2]) { noGrim(e, FO, j); noGrim(e, GB, j); } joga(e, 'Ornithopter'); igual(cemit(e, 1).length, 3, 'base + 2'); igual(cemit(e, 2).length, 2); igual(pt(e, objN(e, 0, CA)), [5, 5]); igual(cemit(e, 0).filter((n: string) => n !== LB && n !== 'Ornithopter').length, 0, 'eu não moí');
});
prova('Consuming Aberration', 'não dispara com mágica do OPONENTE (só "você conjura") nem com a própria Aberration entrando', () => {
  const e = aberr(); naMaoDe(e, 1, LB); e.por(1, MT, { zona: 'campo' }); noGrim(e, GB, 0); noGrim(e, GB, 1); const g0 = grim(e, 0); const g1 = gOpp(e);
  // turno do oponente: ele conjura Lightning Bolt em mim
  e.turno.ativo = 1; e.perg = null!; M.avancar(e); conj(e, LB); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1); igual(grim(e, 0), g0, 'o meu grimório não foi tocado'); igual(gOpp(e), g1, 'nem o dele'); igual(cemit(e, 1).filter((n: string) => n === GB).length, 0);
});

// ---------- Tergrid, God of Fright ----------
const TG = 'Tergrid, God of Fright', BR = 'Burglar Rat', SE = "Sheoldred's Edict", IB = 'Innocent Blood';
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const tergrid = (campo: any[] = [], maoMinha: any[] = [], maoDele: string[] = []) => { const e = cena({ campo: [[0, TG], ...terr(4, SW), ...campo], mao: [...maoMinha, A] }); naMaoDe(e, 1, ...maoDele); return e; };
const sim = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const escolheDele = (e: any, n: string) => (p: any) => p.j === 1 && (p.tipo === 'escolherCarta' || p.tipo === 'descartar' || p.tipo === 'sacrificar' || p.tipo === 'escolher') ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === n) : -1;
const temFace = (e: any, n: string, face: number | undefined) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); };
prova('Tergrid, God of Fright', '{3}{B}{B} criatura lendária God 4/5 com ameaça: custo, cor e tipos (a face frontal precisa de BB e de cinco manas)', () => {
  ok(temFace(cena({ campo: terr(5, SW), mao: [[0, TG], A] }), TG, undefined), 'cinco Pântanos'); ok(!temFace(cena({ campo: terr(4, SW), mao: [[0, TG], A] }), TG, undefined), 'quatro não'); ok(!temFace(cena({ campo: [...terr(4, W), [0, SW]], mao: [[0, TG], A] }), TG, undefined), 'um preto só não');
  const e = cena({ campo: terr(5, SW), mao: [[0, TG], A] }); jogaFace(e, TG, undefined); const o = objN(e, 0, TG); ok(M.temTipo(e, o, 'Creature')); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(M.dadoDe(e, o).sub.includes('God')); igual(pt(e, o), [4, 5]); ok(kw(e, o, 'ameaca'), 'ameaça'); igual(M.dadoDe(e, o).cores, 'B'); ok(!M.temTipo(e, o, 'Artifact'));
});
prova('Tergrid, God of Fright', 'ameaça: um bloqueador só não pode bloquear; dois podem', () => {
  const a = cena({ campo: [[0, TG], [1, SA]], mao: [A] }); objN(a, 0, TG).doente = false; igual(bloqueadores(a, objN(a, 0, TG)), [], 'um só não bloqueia sozinho');
  const b = cena({ campo: [[0, TG], [1, SA], [1, HG]], mao: [A] }); objN(b, 0, TG).doente = false; const l = bloqueadores(b, objN(b, 0, TG)); ok(l.includes(SA) && l.includes(HG), 'com dois, ambos podem bloquear em conjunto: ' + l);
});
prova('Tergrid, God of Fright', 'oponente descarta uma carta PERMANENTE (Hill Giant, de Burglar Rat): posso pôr o Hill Giant do cemitério dele no campo SOB MEU CONTROLE', () => {
  const e = tergrid([], [[0, BR]], [HG]); joga(e, BR, sim(true)); ok(noCampo(e, 0).includes(HG), 'Gigante no meu campo'); igual(objN(e, 0, HG).ctrl, 0, 'sob meu controle'); igual(objN(e, 0, HG).dono, 1, 'o dono segue sendo ele'); ok(!cemit(e, 1).includes(HG), 'saiu do cemitério');
});
prova('Tergrid, God of Fright', '"posso": recusar deixa a carta no cemitério dele', () => {
  const e = tergrid([], [[0, BR]], [HG]); joga(e, BR, sim(false)); ok(!noCampo(e, 0).includes(HG)); ok(cemit(e, 1).includes(HG), 'segue no cemitério dele');
});
prova('Tergrid, God of Fright', 'descartar um TERRENO também conta (terreno é carta de permanente): a Floresta dele entra no meu campo', () => {
  const e = tergrid([], [[0, BR]], [FO]); joga(e, BR, sim(true)); ok(noCampo(e, 0).includes(FO), 'Floresta minha agora'); igual(objN(e, 0, FO).ctrl, 0);
});
prova('Tergrid, God of Fright', 'descartar uma carta que NÃO é permanente (Lightning Bolt) não dispara: o Bolt fica no cemitério dele', () => {
  const e = tergrid([], [[0, BR]], [LB]); let perguntou = false; joga(e, BR, (p: any) => { if (p.tipo === 'talvez') perguntou = true; return -1; }); ok(!perguntou, 'nenhuma pergunta do Tergrid'); ok(cemit(e, 1).includes(LB)); ok(!noCampo(e, 0).includes(LB));
});
prova('Tergrid, God of Fright', 'oponente sacrifica permanente NÃO-ficha (Sheoldred\'s Edict, modo 1: criatura não-ficha): ela volta ao campo sob meu controle', () => {
  const e = tergrid([[1, SA]], [[0, SE]]); e.perg = null!; M.avancar(e); conj(e, SE); resolveTudo(e, ou((p: any) => p.tipo === 'modo' || p.tipo === 'opcao' ? 0 : -1, sim(true)));
  ok(noCampo(e, 0).includes(SA), 'Serra Angel dele agora é minha'); igual(objN(e, 0, SA).ctrl, 0); ok(!cemit(e, 1).includes(SA));
});
prova('Tergrid, God of Fright', 'sacrificar uma FICHA não dispara (Edict, modo de ficha): a ficha Goblin do oponente some e não pego nada', () => {
  const e = tergrid([], [[0, SE]]); entra(e, 'Goblin Instigator', 1); const g0 = e.campo.filter((i: number) => e.objs[i].ficha).length; igual(g0, 1, 'controle: uma ficha dele'); e.perg = null!; M.avancar(e); conj(e, SE); let perguntou = false; resolveTudo(e, (p: any) => { if (p.tipo === 'modo' || p.tipo === 'opcao') return p.ops.length > 1 ? 1 : 0; if (p.tipo === 'talvez') perguntou = true; return -1; });
  ok(!perguntou, 'sem pergunta do Tergrid'); igual(e.campo.filter((i: number) => e.objs[i].ficha).length, 0, 'ficha sacrificada'); ok(noCampo(e, 1).includes('Goblin Instigator'), 'a carta dele fica'); igual(noCampo(e, 0).filter((n: string) => n.includes('Goblin')).length, 0, 'nada veio para mim');
});
prova('Tergrid, God of Fright', 'só vale para OPONENTES: eu sacrificar ou descartar não dispara (Innocent Blood: eu sacrifico o Urso, ele o Gigante → só o dele volta)', () => {
  const e = tergrid([[0, GB], [1, HG]], [[0, IB]]); e.perg = null!; M.avancar(e); conj(e, IB); resolveTudo(e, ou(escolheDele(e, HG), (p: any) => p.j === 0 && p.tipo !== 'acao' && p.tipo !== 'talvez' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === GB) : -1, sim(true)));
  ok(cemit(e, 0).includes(GB), 'meu Urso foi ao meu cemitério e ficou lá'); ok(!noCampo(e, 0).filter((n: string) => n === GB).length, 'não voltou'); ok(noCampo(e, 0).includes(HG), 'o Gigante dele veio para mim');
});
prova('Tergrid, God of Fright', 'a carta volta do CEMITÉRIO do dono: o Gigante entra como permanente nova (não doente? entra com enjoo) e mantém tipos', () => {
  const e = tergrid([[1, HG]], [[0, SE]]); e.perg = null!; M.avancar(e); conj(e, SE); resolveTudo(e, ou((p: any) => p.tipo === 'modo' || p.tipo === 'opcao' ? 0 : -1, sim(true))); const o = objN(e, 0, HG); ok(M.temTipo(e, o, 'Creature')); ok(o.doente, 'enjoo de invocação sob novo controle');
});
const lanterna = (extra: any = {}) => { const e = cena({ campo: [...terr(4, SW), ...(extra.campo || [])], mao: [[0, TG], A] }); if (extra.maoDele) naMaoDe(e, 1, ...extra.maoDele); jogaFace(e, TG, 0); for (const i of e.campo) e.objs[i].doente = false; return e; };
const ativaL = (e: any, f: (p: any) => number, k = 0) => meu(e, TG, f, k);
const perde = (n: string) => (p: any) => p.tipo === 'evitarPerda' ? p.ops.findIndex((o: any) => o.a === n) : -1;
prova('Tergrid, God of Fright', "Tergrid's Lantern (face traseira {3}{B}, artefato lendário que não é criatura): quatro manas com B bastam; sem B não", () => {
  ok(temFace(cena({ campo: terr(4, SW), mao: [[0, TG], A] }), TG, 0), 'quatro Pântanos'); ok(!temFace(cena({ campo: terr(4, W), mao: [[0, TG], A] }), TG, 0), 'sem preto não'); ok(!temFace(cena({ campo: terr(3, SW), mao: [[0, TG], A] }), TG, 0), 'três não');
  const e = lanterna(); const o = objN(e, 0, TG); ok(M.temTipo(e, o, 'Artifact'), 'artefato'); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(!M.temTipo(e, o, 'Creature'), 'não é criatura');
});
prova('Tergrid, God of Fright', "Lantern {T}: o oponente sem nada para sacrificar nem descartar perde 3 de vida (40 → 37) e a Lantern vira", () => {
  const e = lanterna(); ativaL(e, alvoJ0(1)); igual(vida(e, 1), 37); ok(objN(e, 0, TG).virada, 'virou');
});
prova('Tergrid, God of Fright', "Lantern: o alvo escolhe — descartar uma carta evita a perda (vida 40) e a carta vai ao cemitério", () => {
  const e = lanterna({ maoDele: [GB] }); ativaL(e, ou(alvoJ0(1), perde('descartar'))); igual(vida(e, 1), 40); ok(cemit(e, 1).includes(GB), 'Urso descartado');
});
prova('Tergrid, God of Fright', "Lantern: o alvo pode sacrificar uma permanente NÃO-terreno (Hill Giant) e não perde vida; terrenos não são oferecidos", () => {
  const e = lanterna({ campo: [[1, HG], [1, FO]] }); const l: string[] = []; ativaL(e, ou(alvoJ0(1), (p: any) => { if (p.tipo === 'evitarPerda') l.push(...p.ops.filter((o: any) => o.a === 'sacrificar').map((o: any) => e.objs[o.id].n)); return -1; }, perde('sacrificar'))); igual(l, [HG], 'só o Gigante é oferecido'); igual(vida(e, 1), 40); ok(cemit(e, 1).includes(HG), 'sacrificado'); ok(noCampo(e, 1).includes(FO), 'a Floresta fica');
});
prova('Tergrid, God of Fright', "Lantern: pode escolher perder os 3 mesmo tendo carta (40 → 37) e a carta continua na mão", () => {
  const e = lanterna({ maoDele: [GB] }); ativaL(e, ou(alvoJ0(1), perde('perder'))); igual(vida(e, 1), 37); ok(noMao(e, 1).includes(GB));
});
prova('Tergrid, God of Fright', "Lantern: posso mirar a MIM mesmo (qualquer jogador alvo): escolhendo perder, perco 3", () => {
  const e = lanterna(); const v = vida(e, 0); ativaL(e, ou(alvoJ0(0), perde('perder'))); igual(vida(e, 0), v - 3, 'perdi 3');
});
prova('Tergrid, God of Fright', "Lantern {3}{B}: desvira a Lantern — com oito Pântanos uso o {T} duas vezes no turno (40 → 34) pagando {3}{B} no meio", () => {
  const e = lanterna({ campo: terr(4, SW) }); ativaL(e, alvoJ0(1)); igual(vida(e, 1), 37); ok(objN(e, 0, TG).virada); e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === TG && o.k === 1); resolveTudo(e); ok(!objN(e, 0, TG).virada, 'desvirou'); ativaL(e, alvoJ0(1)); igual(vida(e, 1), 34, 'segundo uso');
});

// ---------- Ashling, Flame Dancer ----------
const AS = 'Ashling, Flame Dancer', RV = 'Reverberate';
const ashling = (campo: any[] = [], mao: any[] = [], extra: any = {}) => cena({ campo: [[0, AS], ...terr(4, MT), ...campo], mao: [...mao, A], ...extra });
const descartaFodder = (e: any, ...ns: string[]) => (p: any) => p.j === 0 && p.tipo !== 'acao' && p.tipo !== 'alvo' ? p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id]?.n)) : -1;
const bolt = (e: any, alvo: number | string = 1, f = (_p: any) => -1) => { M.avancar(e); conj(e, LB); resolveTudo(e, ou((p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => typeof alvo === 'number' ? o.jog === alvo : o.o !== undefined && e.objs[o.o].n === alvo) : -1, f)); };
const mao3 = (): any[] => [[0, LB], [0, LB], [0, LB], [0, HG], [0, GB], [0, SA]];
prova('Ashling, Flame Dancer', '{2}{R}{R} criatura lendária Elemental Shaman 4/4: custo e cor (precisa de RR)', () => {
  ok(podeConjurar(cena({ campo: terr(4, MT), mao: [[0, AS], A] }), AS), 'quatro Montanhas'); ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, MT]], mao: [[0, AS], A] }), AS), 'um vermelho só não'); ok(!podeConjurar(cena({ campo: terr(3, MT), mao: [[0, AS], A] }), AS), 'três não');
  const e = cena({ campo: terr(4, MT), mao: [[0, AS], A] }); joga(e, AS); const o = objN(e, 0, AS); ok(M.temTipo(e, o, 'Creature')); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(M.dadoDe(e, o).sub.includes('Elemental') && M.dadoDe(e, o).sub.includes('Shaman')); igual(pt(e, o), [4, 4]); igual(M.dadoDe(e, o).cores, 'R');
});
prova('Ashling, Flame Dancer', 'mágica instantânea minha (Lightning Bolt): descarto uma carta e compro uma (mão: Hill Giant descartado, +1 carta; grimório −1); o Bolt ainda dá 3', () => {
  const e = ashling([], [[0, LB], [0, HG]]); const g = grim(e); const v = vida(e, 1); bolt(e, 1, descartaFodder(e, HG)); ok(cemit(e).includes(HG), 'Gigante descartado'); ok(cemit(e).includes(LB), 'Bolt no cemitério'); igual(grim(e), g - 1, 'comprou 1'); igual(vida(e, 1), v - 3);
  igual(mao(e), 1 + 1, 'Ornithopter (âncora) + a carta comprada (Wastes)');
});
prova('Ashling, Flame Dancer', 'feitiço (Sorcery) também dispara: Divination — descarto o Hill Giant e compro 1 (Ashling) + 2 (Divination)', () => {
  const e = ashling([...terr(3, IS)], [[0, 'Divination'], [0, HG]]); const g = grim(e); M.avancar(e); conj(e, 'Divination'); resolveTudo(e, descartaFodder(e, HG)); ok(cemit(e).includes(HG), 'descartou o Gigante'); igual(grim(e), g - 3, 'compra 1 da Ashling + 2 da Divination');
});
prova('Ashling, Flame Dancer', 'criatura/artefato conjurado NÃO dispara (só instantânea ou feitiço): conjurar Hill Giant não descarta nem compra', () => {
  const e = ashling([...terr(3, W)], [[0, HG], [0, GB]]); const g = grim(e); const c = cemit(e).length; joga(e, HG); igual(grim(e), g, 'não comprou'); igual(cemit(e).length, c, 'não descartou');
});
prova('Ashling, Flame Dancer', '1ª vez no turno: só descarta e compra (sem dano em ninguém)', () => {
  const e = ashling([[1, SA], [1, GB]], [[0, LB], [0, HG]]); bolt(e, 'Serra Angel', descartaFodder(e, HG)); igual(vida(e, 1), 40, 'oponente intacto'); igual(M.resistencia(e, objN(e, 1, GB)) - 0, 2); ok(noCampo(e, 1).includes(GB), 'Urso dele vivo'); igual(objN(e, 1, SA).dano, 3, 'só o Bolt na Serra');
});
prova('Ashling, Flame Dancer', '2ª vez no turno: 2 de dano em cada oponente E em cada criatura DELES (Urso dele morre, Serra Angel dele toma 2); as minhas ficam intactas', () => {
  const e = ashling([[1, SA], [1, GB], [0, HG]], mao3()); bolt(e, 1, descartaFodder(e, HG, GB, SA, W)); const v = vida(e, 1); igual(v, 37, '1ª: só o Bolt'); bolt(e, 1, descartaFodder(e, GB, SA, HG, W));
  igual(vida(e, 1), v - 3 - 2, 'Bolt (3) + 2 do Ashling'); ok(cemit(e, 1).includes(GB), 'Urso dele (2/2) morreu'); igual(objN(e, 1, SA).dano, 2, 'Serra Angel dele com 2 de dano'); igual(objN(e, 0, HG).dano, 0, 'minha criatura sem dano'); igual(objN(e, 0, AS).dano, 0, 'Ashling sem dano'); igual(vida(e, 0), 40, 'eu sem dano');
});
prova('Ashling, Flame Dancer', '3ª vez: descarta, compra e adiciona {R}{R}{R}{R} (e só nessa; a 2ª não adiciona mana), sem dano extra', () => {
  const e = ashling([[1, SA]], mao3()); bolt(e, 1, descartaFodder(e, HG, GB, SA, W)); bolt(e, 1, descartaFodder(e, HG, GB, SA, W)); const r2 = e.jogs[0].reserva.R || 0; const v = vida(e, 1); const dSA = objN(e, 1, SA).dano;
  bolt(e, 1, descartaFodder(e, HG, GB, SA, W)); igual(vida(e, 1), v - 3, 'na 3ª só o Bolt dá dano'); igual(objN(e, 1, SA).dano, dSA, 'sem 2 de dano outra vez'); igual((e.jogs[0].reserva.R || 0) - r2, 4, 'quatro {R} novos na reserva (3ª vez)');
});
prova('Ashling, Flame Dancer', 'a 4ª vez e as seguintes não repetem nenhum bônus (só descartar e comprar)', () => {
  const e = ashling([[1, SA]], [...mao3(), [0, LB]]); for (let i = 0; i < 3; i++) bolt(e, 1, descartaFodder(e, HG, GB, SA, W)); const v = vida(e, 1); const r = e.jogs[0].reserva.R || 0; const dSA = objN(e, 1, SA).dano; bolt(e, 1, descartaFodder(e, HG, GB, SA, W)); igual(vida(e, 1), v - 3, 'só o Bolt'); igual(e.jogs[0].reserva.R || 0, r - 1, 'só gastou o {R} do 4º Bolt: sem mana nova'); igual(objN(e, 1, SA).dano, dSA);
});
prova('Ashling, Flame Dancer', 'a contagem é POR TURNO: no turno seguinte uma única mágica volta a ser a "1ª vez" (sem 2 de dano)', () => {
  const e = ashling([[1, SA]], [...mao3()]); bolt(e, 1, descartaFodder(e, HG, GB, SA, W)); bolt(e, 1, descartaFodder(e, HG, GB, SA, W)); const dSA = objN(e, 1, SA).dano; igual(dSA, 2);
  proxTurnoMeu(e); objN(e, 1, SA).dano = 0; e.jogs[0].zonas.mao.length || naMaoDe(e, 0, LB); naMaoDe(e, 0, LB, HG); const v = vida(e, 1); bolt(e, 1, descartaFodder(e, HG)); igual(vida(e, 1), v - 3, 'no turno novo só o Bolt'); igual(objN(e, 1, SA).dano, 0, 'sem dano do Ashling');
});
prova('Ashling, Flame Dancer', 'com a mão vazia: "descarte uma carta, depois compre uma" — não descarta nada mas AINDA compra (não é "se você fizer")', () => {
  const e = cena({ campo: [[0, AS], ...terr(4, MT)], mao: [[0, LB]] }); const g = grim(e); bolt(e, 1); igual(grim(e), g - 1, 'comprou 1 mesmo sem carta para descartar'); igual(mao(e), 1);
});
prova('Ashling, Flame Dancer', 'mágica do OPONENTE não dispara o meu Ashling', () => {
  const e = ashling([[1, MT]], [[0, HG]]); naMaoDe(e, 1, LB); e.turno.ativo = 1; e.perg = null!; M.avancar(e); const g = grim(e); const m = mao(e); conj(e, LB); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1); igual(grim(e), g, 'não comprei'); igual(mao(e), m);
});
prova('Ashling, Flame Dancer', 'cópia também conta ("cast or copy"): Bolt + Reverberate em resposta = 3 resoluções (conjurar Bolt, conjurar Reverberate, a cópia): 2 de dano na 2ª e {R}{R}{R}{R} na 3ª', () => {
  const e = ashling([[1, SA]], [[0, LB], [0, RV], [0, HG], [0, GB], [0, SA]]); const f = descartaFodder(e, HG, GB, SA, W); M.avancar(e); conj(e, LB); resolveTudo; let g = 0;
  const resp = (p: any) => { if (p.tipo === 'talvez') return p.ops.findIndex((o: any) => o.a === 'nao'); const k = alvoJ0(1)(p); return k >= 0 ? k : f(p); };
  while (e.perg && e.perg.tipo !== 'acao' && g++ < 10) M.responder(e, Math.max(0, resp(e.perg)), () => e.perg?.tipo === 'acao');
  igual(e.pilha.length > 0, true, 'Bolt na pilha'); conj(e, RV); g = 0;
  while (e.perg && e.perg.tipo !== 'acao' && g++ < 10) { const p = e.perg; const k = p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === LB) : resp(p); M.responder(e, Math.max(0, k), () => e.perg?.tipo === 'acao'); }
  resolveTudo(e, resp);
  igual(vida(e, 1), 40 - 3 - 3 - 2, 'Bolt + cópia + 2 do Ashling (2ª vez)'); igual(objN(e, 1, SA).dano, 2, 'Serra Angel dele com os 2 do Ashling'); igual(e.jogs[0].reserva.R, 4, 'a 3ª vez (a cópia) deu {R}{R}{R}{R} (as outras {R} pagaram Bolt e Reverberate)');
});
prova('Ashling, Flame Dancer', 'a mana vermelha NÃO some entre etapas e fases: {R} tirada de uma Montanha na 1ª principal ainda está na reserva no passo final; sem Ashling some', () => {
  const com = ashling([], []); M.avancar(com); respE(com, (o: any) => o.a === 'mana' && com.objs[o.id].n === MT); igual(com.jogs[0].reserva.R, 1, 'tem {R}'); andaAte(com, 'final'); igual(com.jogs[0].reserva.R || 0, 1, 'com Ashling, a {R} segue na reserva');
  const sem = cena({ campo: terr(4, MT), mao: [A] }); M.avancar(sem); respE(sem, (o: any) => o.a === 'mana' && sem.objs[o.id].n === MT); igual(sem.jogs[0].reserva.R, 1); andaAte(sem, 'final'); igual(sem.jogs[0].reserva.R || 0, 0, 'sem Ashling a {R} esvaziou');
});
prova('Ashling, Flame Dancer', 'só a mana VERMELHA se mantém: {G} da Floresta e {C} da Wastes esvaziam entre as etapas mesmo com Ashling', () => {
  const e = ashling([[0, FO], [0, W]], []); M.avancar(e); respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === FO); respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === W); igual(e.jogs[0].reserva.G, 1); andaAte(e, 'final'); igual(e.jogs[0].reserva.G || 0, 0, 'G esvaziou'); igual(e.jogs[0].reserva.C || 0, 0, 'C esvaziou');
});
