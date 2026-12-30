// src/motor/testes/prova/mesa-lote150.test.ts — T69 lote 150: as 24 cartas mais jogadas do EDHREC ainda sem prova (de New Benalia a Koth of the Hammer).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (o topo é o fim da lista).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJog = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); return objN(e, 0, n); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const semOferta = (e: any, n: string) => !ofertaAtiv(e, n);
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const lo = (e: any, n: string) => (objN(e, 0, n).marc as any)?.loyalty;
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const ficha = (e: any, sub: string, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j && tem(e, o, sub));
const baixo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio[0]].n;
const cima = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio[e.jogs[j].zonas.grimorio.length - 1]].n;
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const temMana = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const topo = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });

// ───────── New Benalia (terreno): entra virado; ao entrar, vidência 1; {T}: {W}.
prova('New Benalia', 'entra virado e dá {W} depois de desvirar; não produz outra cor', () => {
  const e = cena({ mao: [[0, 'New Benalia'], A] }); const o = jogaTerreno(e, 'New Benalia'); ok(o.virada, 'entra virado'); ok(tem(e, o, 'Land'));
  const f = cena({ campo: [[0, 'New Benalia']], mao: [A] }); const p = pacotes(f, objN(f, 0, 'New Benalia')); ok(temMana(p, 'W'), 'W'); ok(!temMana(p, 'U') && !temMana(p, 'C'), 'só W');
});
const vid = (onde: 'topo' | 'fundo', reg?: any[]) => (p: any) => { if (p.tipo !== 'videncia') return -1; reg?.push(p); return Math.max(0, p.ops.findIndex((o: any) => o.a === onde)); };
/** joga o terreno da mão respondendo a vidência com f */
const jogaTerrenoCom = (e: any, n: string, f: (p: any) => number) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
prova('New Benalia', 'ao entrar, vidência 1: escolho topo → o Urso fica no topo; escolho fundo → vai para o fundo e outra carta vira o topo', () => {
  const reg: any[] = [];
  const e = cena({ mao: [[0, 'New Benalia'], A] }); topo(e, GB); const g0 = grim(e); jogaTerrenoCom(e, 'New Benalia', vid('topo', reg)); igual(reg.length, 1, 'vidência perguntada'); igual(cima(e), GB); igual(grim(e), g0);
  const f = cena({ mao: [[0, 'New Benalia'], A] }); topo(f, GB); jogaTerrenoCom(f, 'New Benalia', vid('fundo', reg)); igual(reg.length, 2); igual(baixo(f), GB, 'Urso no fundo'); ok(cima(f) !== GB, 'topo é outra carta'); igual(grim(f), g0);
});
prova('New Benalia', 'só entra virado: o gatilho de vidência não pergunta para terreno que já estava em campo', () => {
  const e = cena({ campo: [[0, 'New Benalia']], mao: [A] }); const reg: any[] = []; e.perg = null; M.avancar(e); resolveTudo(e, vid('topo', reg)); igual(reg.length, 0);
  ok(temMana(pacotes(e, objN(e, 0, 'New Benalia')), 'W'), 'desvirado dá {W}');
});
prova('New Benalia', 'virada ({T}: {W} gasto), não dá mais mana; entra virada e só fica disponível depois de desvirar', () => {
  const e = cena({ mao: [[0, 'New Benalia'], A] }); const o = jogaTerrenoCom(e, 'New Benalia', vid('topo')); ok(o.virada, 'entrou virado'); ok(!temMana(pacotes(e, o), 'W'), 'virado não produz');
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); ok(!objN(e, 0, 'New Benalia').virada, 'desvirou no meu turno'); ok(temMana(pacotes(e, objN(e, 0, 'New Benalia')), 'W'));
});

// ───────── Ipnu Rivulet (terreno Deserto): {T}: {C}; {T}, pague 1 de vida: {U}; {1}{U},{T}, sacrifique um Deserto: o jogador alvo mói quatro.
const IP = 'Ipnu Rivulet';
prova('Ipnu Rivulet', 'entra desvirado, é terreno Deserto; dá {C} sem custo ou {U} pagando 1 de vida', () => {
  const e = cena({ mao: [[0, IP], A] }); const o = jogaTerreno(e, IP); ok(!o.virada, 'entra desvirado'); ok(tem(e, o, 'Land') && tem(e, o, 'Desert'));
  ok(temMana(pacotes(e, o), 'C'), 'C'); ok(temMana(pacotes(e, o), 'U'), 'U');
});
prova('Ipnu Rivulet', 'o {U} custa 1 de vida: Opt ({U}) pago só com ele tira 1 de vida; com Island ao lado não tira', () => {
  const e = cena({ campo: [[0, IP]], mao: [[0, 'Opt'], A] }); ok(podeConjurar(e, 'Opt'), 'dá {U}'); const v0 = vida(e, 0); joga(e, 'Opt'); ok(cemit(e).includes('Opt')); igual(vida(e, 0), v0 - 1, 'pagou 1 de vida');
  const f = cena({ campo: [[0, IP], [0, IS]], mao: [[0, 'Opt'], A] }); joga(f, 'Opt'); ok(cemit(f).includes('Opt')); igual(vida(f, 0), 40, 'pagou com a Island, sem vida');
});
prova('Ipnu Rivulet', 'o {C} não custa vida: Sol Ring ({1}) pago com Ipnu Rivulet sozinho não tira vida', () => {
  const e = cena({ campo: [[0, IP]], mao: [[0, 'Sol Ring'], A] }); joga(e, 'Sol Ring'); ok(noCampo(e, 0).includes('Sol Ring')); igual(vida(e, 0), 40);
});
prova('Ipnu Rivulet', '{1}{U},{T}, sacrifique um Deserto: o jogador alvo mói 4 (oponente); ele mesmo é o Deserto sacrificado', () => {
  const e = cena({ campo: [[0, IP], [0, IS], [0, WA]], mao: [A] }); const g0 = grim(e, 1); virar(e, IP, 0, alvoJog(1)); igual(grim(e, 1), g0 - 4, 'moeu quatro'); igual(cemit(e, 1).length, 4);
  ok(cemit(e).includes(IP), 'o Deserto foi sacrificado'); ok(!noCampo(e, 0).includes(IP));
});
prova('Ipnu Rivulet', 'o alvo pode ser eu mesmo (jogador alvo qualquer); sem {U} no pagamento ({1}{U}) não é oferecida', () => {
  const e = cena({ campo: [[0, IP], [0, IS], [0, WA]], mao: [A] }); const g0 = grim(e, 0); virar(e, IP, 0, alvoJog(0)); igual(grim(e, 0), g0 - 4); igual(cemit(e, 0).length, 5, 'quatro + o Deserto');
  const f = cena({ campo: [[0, IP], [0, WA], [0, WA]], mao: [A] }); f.perg = null; M.avancar(f); const ativs = f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === IP).length; igual(ativs, 0, 'sem fonte de {U} além do próprio terreno virado: nenhuma habilidade de ativar (as de mana são do tipo mana)');
});
prova('Ipnu Rivulet', 'só sacrifica Deserto: com outro Deserto (Ipnu 2) em campo, o sacrifício é um deles', () => {
  const e = cena({ campo: [[0, IP], [0, IP], [0, IS], [0, WA]], mao: [A] }); virar(e, IP, 0, alvoJog(1)); igual(noCampo(e, 0).filter(n => n === IP).length, 1, 'sobrou um Deserto'); igual(cemit(e, 0).filter(n => n === IP).length, 1);
});

// ───────── Azorius Locket / Boros Locket ({3}, artefato): {T}: {W} ou {U} (ou {R} ou {W}); {4 híbridos},{T}, sacrifique: compre duas cartas.
const AL = 'Azorius Locket', BL = 'Boros Locket';
prova('Azorius Locket', 'custa {3} (dois manas não bastam), entra desvirado, é artefato incolor', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, AL], A] }); ok(podeConjurar(e, AL)); joga(e, AL); const o = objN(e, 0, AL); ok(tem(e, o, 'Artifact')); igual(cor(e, o), ''); ok(!o.virada);
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, AL], A] }), AL), 'dois manas');
});
prova('Azorius Locket', '{T}: {W} ou {U} (nunca incolor); virado não dá mana; paga Swords ({W}) e Opt ({U}) sem outro terreno', () => {
  const e = cena({ campo: [[0, AL]], mao: [A] }); const ps = pacotes(e, objN(e, 0, AL)); ok(temMana(ps, 'W') && temMana(ps, 'U'), 'W e U'); ok(!temMana(ps, 'C'), 'sem C');
  const f = cena({ campo: [[0, AL, { obj: { virada: true } }]], mao: [A] }); igual(pacotes(f, objN(f, 0, AL)).length, 0, 'virado');
  const g = cena({ campo: [[0, AL], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); joga(g, 'Swords to Plowshares', alvoN(g, GB)); ok(exilio(g, 1).includes(GB), '{W} pago pelo Locket'); ok(virado(g, AL));
  const h = cena({ campo: [[0, AL]], mao: [[0, 'Opt'], A] }); joga(h, 'Opt'); ok(cemit(h).includes('Opt'), '{U} pago pelo Locket');
});
prova('Azorius Locket', '{W/U}x4,{T}, sacrifique: compro 2; ele vai ao cemitério (precisa de 4 manas W/U além dele)', () => {
  const e = cena({ campo: [[0, AL], ...T(2, PL), ...T(2, IS)], mao: [A] }); const m0 = mao(e); virar(e, AL, 0); igual(mao(e), m0 + 2, 'comprei duas'); ok(cemit(e).includes(AL), 'sacrificado'); ok(!noCampo(e, 0).includes(AL));
});
prova('Azorius Locket', 'o custo híbrido não aceita mana incolor nem de outra cor: com Wastes e Mountain a compra não é oferecida; com 3 manas W/U também não', () => {
  const e = cena({ campo: [[0, AL], ...T(2, WA), ...T(2, MT)], mao: [A] }); e.perg = null; M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === AL).length, 0, 'sem W/U');
  const f = cena({ campo: [[0, AL], ...T(2, PL), ...T(1, IS)], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === AL).length, 0, 'três só');
  const g = cena({ campo: [[0, AL], ...T(4, PL)], mao: [A] }); const m0 = mao(g); virar(g, AL, 0); igual(mao(g), m0 + 2, 'quatro Plains servem (híbrido)');
});
prova('Boros Locket', 'custa {3}; {T}: {R} ou {W}; virado não dá mana', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, BL], A] }); ok(podeConjurar(e, BL)); joga(e, BL); const o = objN(e, 0, BL); ok(tem(e, o, 'Artifact')); igual(cor(e, o), ''); ok(!o.virada);
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, BL], A] }), BL), 'dois manas');
  const f = cena({ campo: [[0, BL]], mao: [A] }); const ps = pacotes(f, objN(f, 0, BL)); ok(temMana(ps, 'R') && temMana(ps, 'W'), 'R e W'); ok(!temMana(ps, 'C') && !temMana(ps, 'U'), 'só R/W');
  const g = cena({ campo: [[0, BL, { obj: { virada: true } }]], mao: [A] }); igual(pacotes(g, objN(g, 0, BL)).length, 0);
});
prova('Boros Locket', 'paga Lightning Bolt ({R}) e Swords to Plowshares ({W}) sozinho', () => {
  const e = cena({ campo: [[0, BL], [1, HG]], mao: [[0, 'Lightning Bolt'], A] }); joga(e, 'Lightning Bolt', alvoN(e, HG)); ok(cemit(e, 1).includes(HG), 'Bolt matou? 3 de dano no Hill Giant 3/3'); ok(virado(e, BL));
  const f = cena({ campo: [[0, BL], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); joga(f, 'Swords to Plowshares', alvoN(f, GB)); ok(exilio(f, 1).includes(GB));
});
prova('Boros Locket', '{R/W}x4,{T}, sacrifique: compro 2; híbrido aceita Mountain e Plains misturados; com Island/Wastes não é oferecida', () => {
  const e = cena({ campo: [[0, BL], ...T(2, MT), ...T(2, PL)], mao: [A] }); const m0 = mao(e); virar(e, BL, 0); igual(mao(e), m0 + 2); ok(cemit(e).includes(BL)); ok(!noCampo(e, 0).includes(BL));
  const f = cena({ campo: [[0, BL], ...T(2, IS), ...T(2, WA)], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === BL).length, 0);
  const g = cena({ campo: [[0, BL], ...T(3, MT)], mao: [A] }); g.perg = null; M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === BL).length, 0, 'três manas');
});

// ───────── The Surgical Bay (terreno Esfera): entra virado; {T}: {U}; {1}{U},{T}, sacrifique: compre uma carta.
const SB = 'The Surgical Bay';
prova('The Surgical Bay', 'entra virado, só dá {U} (nunca outra cor), virado não dá mana; desvira no meu turno', () => {
  const e = cena({ mao: [[0, SB], A] }); const o = jogaTerreno(e, SB); ok(o.virada, 'entra virado'); ok(tem(e, o, 'Land') && tem(e, o, 'Sphere')); ok(!temMana(pacotes(e, o), 'U'));
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); const p = pacotes(e, objN(e, 0, SB)); ok(temMana(p, 'U'), 'U'); ok(!temMana(p, 'C') && !temMana(p, 'W'), 'só U');
});
prova('The Surgical Bay', '{1}{U},{T}, sacrifique: compro 1 carta (precisa de {1}{U} de OUTROS terrenos); vai ao cemitério', () => {
  const e = cena({ campo: [[0, SB], [0, IS], [0, WA]], mao: [A] }); const m0 = mao(e); virar(e, SB, 0); igual(mao(e), m0 + 1, 'comprei uma'); ok(cemit(e).includes(SB), 'sacrificado'); ok(!noCampo(e, 0).includes(SB));
  const f = cena({ campo: [[0, SB], [0, WA], [0, WA]], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === SB).length, 0, 'sem {U} de outro terreno');
  const g = cena({ campo: [[0, SB], [0, IS]], mao: [A] }); g.perg = null; M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === SB).length, 0, 'um terreno só ({1}{U} são dois manas)');
});
prova('The Surgical Bay', 'não compra mais que uma: grimório diminui em 1 e o terreno virado não é oferecido de novo', () => {
  const e = cena({ campo: [[0, SB], [0, IS], [0, WA]], mao: [A] }); const g0 = grim(e); virar(e, SB, 0); igual(grim(e), g0 - 1); ok(semOferta(e, SB), 'sumiu do campo');
});

// ───────── Memorial to Genius (terreno): entra virado; {T}: {U}; {4}{U},{T}, sacrifique: compre duas.
const MG = 'Memorial to Genius';
prova('Memorial to Genius', 'entra virado, dá {U} só; desvirado dá {U}', () => {
  const e = cena({ mao: [[0, MG], A] }); const o = jogaTerreno(e, MG); ok(o.virada); ok(tem(e, o, 'Land')); ok(!temMana(pacotes(e, o), 'U'));
  const f = cena({ campo: [[0, MG]], mao: [A] }); const p = pacotes(f, objN(f, 0, MG)); ok(temMana(p, 'U') && !temMana(p, 'C'));
});
prova('Memorial to Genius', '{4}{U},{T}, sacrifique: compro 2 (cinco manas de outros terrenos, um {U}); cinco manas sem {U} ou só quatro não bastam', () => {
  const e = cena({ campo: [[0, MG], [0, IS], ...T(4, WA)], mao: [A] }); const m0 = mao(e); virar(e, MG, 0); igual(mao(e), m0 + 2); ok(cemit(e).includes(MG)); ok(!noCampo(e, 0).includes(MG));
  const f = cena({ campo: [[0, MG], ...T(5, WA)], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === MG).length, 0, 'sem {U}');
  const g = cena({ campo: [[0, MG], [0, IS], ...T(3, WA)], mao: [A] }); g.perg = null; M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === MG).length, 0, 'só quatro manas');
});

// ───────── Goblin Burrows (terreno): {T}: {C}; {1}{R},{T}: o Duende alvo recebe +2/+0 até o fim do turno.
const GBU = 'Goblin Burrows';
prova('Goblin Burrows', 'dá {C} (só incolor), entra desvirado', () => {
  const e = cena({ mao: [[0, GBU], A] }); const o = jogaTerreno(e, GBU); ok(!o.virada, 'desvirado'); const p = pacotes(e, o); ok(temMana(p, 'C')); ok(!temMana(p, 'R'), 'não dá {R}');
});
prova('Goblin Burrows', '{1}{R},{T}: Goblin Chieftain 2/2 vira 4/2 até o fim do turno e volta a 2/2 depois', () => {
  const e = cena({ campo: [[0, GBU], [0, MT], [0, WA], [0, 'Goblin Chieftain']], mao: [A] }); virar(e, GBU, 0, alvoN(e, 'Goblin Chieftain')); igual(pt(e, objN(e, 0, 'Goblin Chieftain')), [4, 2]); ok(virado(e, GBU));
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, 'Goblin Chieftain')), [2, 2], 'o bônus acabou no fim do turno');
});
prova('Goblin Burrows', 'só mira Duende: com Grizzly Bears e um Duende, só o Duende é alvo; vale também no Duende do oponente; sem Duende não é oferecida', () => {
  const e = cena({ campo: [[0, GBU], [0, MT], [0, WA], [0, GB], [0, 'Goblin Chieftain']], mao: [A] });
  virar(e, GBU, 0, (p: any) => { if (p.tipo === 'alvo') { ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === GB), 'Urso não é alvo'); return alvoN(e, 'Goblin Chieftain')(p); } return -1; });
  igual(pt(e, objN(e, 0, 'Goblin Chieftain')), [4, 2]); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  const f = cena({ campo: [[0, GBU], [0, MT], [0, WA], [1, 'Goblin Chieftain']], mao: [A] }); virar(f, GBU, 0, alvoN(f, 'Goblin Chieftain', 1)); igual(pt(f, objN(f, 1, 'Goblin Chieftain')), [4, 2], 'do oponente também');
  const g = cena({ campo: [[0, GBU], [0, MT], [0, WA], [0, GB]], mao: [A] }); g.perg = null; M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === GBU).length, 0, 'sem Duende');
});
prova('Goblin Burrows', 'precisa de {R} + {1} de outros terrenos (com Wastes não é oferecida); a habilidade vira o terreno: uma vez por turno', () => {
  const e = cena({ campo: [[0, GBU], ...T(2, WA), [0, 'Goblin Chieftain']], mao: [A] }); e.perg = null; M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === GBU).length, 0, 'sem {R}');
  const f = cena({ campo: [[0, GBU], ...T(4, MT), [0, 'Goblin Chieftain']], mao: [A] }); virar(f, GBU, 0, alvoN(f, 'Goblin Chieftain')); igual(pt(f, objN(f, 0, 'Goblin Chieftain')), [4, 2]); ok(semOferta(f, GBU), 'virada: não repete');
});

// ───────── Garruk, Caller of Beasts ({4}{G}{G}, lealdade 4): +1 revele as cinco do topo, criaturas à mão, o resto no fundo em qualquer ordem; −3 posso pôr uma criatura VERDE da mão no campo; −7 emblema (ao conjurar criatura: posso buscar uma criatura e pôr no campo, embaralhar).
const GC = 'Garruk, Caller of Beasts';
prova('Garruk, Caller of Beasts', 'conjura por {4}{G}{G} (cinco manas não bastam; sem dois {G} não) e entra com lealdade 4', () => {
  const e = cena({ campo: [...T(2, FO), ...T(4, WA)], mao: [[0, GC], A] }); ok(podeConjurar(e, GC)); joga(e, GC); ok(tem(e, objN(e, 0, GC), 'Planeswalker') && tem(e, objN(e, 0, GC), 'Legendary')); igual(lo(e, GC), 4);
  ok(!podeConjurar(cena({ campo: [...T(2, FO), ...T(3, WA)], mao: [[0, GC], A] }), GC), 'cinco manas'); ok(!podeConjurar(cena({ campo: [...T(1, FO), ...T(5, WA)], mao: [[0, GC], A] }), GC), 'um só {G}');
});
prova('Garruk, Caller of Beasts', '+1: revela as cinco do topo; as criaturas (Urso, Hill Giant, Serra Angel) vão à mão e as outras duas ficam no fundo; lealdade 5', () => {
  const e = cena({ campo: [pw(GC, 4)], mao: [A] }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, SA, { zona: 'grimorio' }); e.por(0, HG, { zona: 'grimorio' }); const g0 = grim(e); const m0 = mao(e);
  usaPW(e, GC, 0); igual(lo(e, GC), 5); const mn = naMaoN(e); ok(mn.includes(GB) && mn.includes(HG) && mn.includes(SA), 'três criaturas na mão: ' + mn); igual(mao(e), m0 + 3); igual(grim(e), g0 - 3, 'três saíram do grimório');
  igual(baixo(e), WA); igual(cima(e), WA, 'o resto (Wastes) está no fundo; o novo topo é a sexta carta, também Wastes');
});
prova('Garruk, Caller of Beasts', '+1: só olha cinco — a criatura na sexta posição fica no grimório; sem criatura nenhuma, a mão não muda', () => {
  const e = cena({ campo: [pw(GC, 4)], mao: [A] }); e.por(0, GB, { zona: 'grimorio' }); for (let i = 0; i < 5; i++) e.por(0, WA, { zona: 'grimorio' }); const m0 = mao(e); usaPW(e, GC, 0); igual(mao(e), m0, 'o Urso está na sexta: não veio'); igual(lo(e, GC), 5);
  const f = cena({ campo: [pw(GC, 4)], mao: [A] }); const m1 = mao(f); usaPW(f, GC, 0); igual(mao(f), m1, 'só Wastes: nada à mão');
});
prova('Garruk, Caller of Beasts', '+1: carta não criatura entre as cinco (Sol Ring) não vai à mão; vai ao fundo', () => {
  const e = cena({ campo: [pw(GC, 4)], mao: [A] }); e.por(0, 'Sol Ring', { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' }); usaPW(e, GC, 0); ok(naMaoN(e).includes(GB)); ok(!naMaoN(e).includes('Sol Ring'), 'Sol Ring fica'); ok(e.jogs[0].zonas.grimorio.slice(0, 4).some((id: number) => e.objs[id].n === 'Sol Ring'), 'Sol Ring está entre as quatro do fundo');
});
prova('Garruk, Caller of Beasts', '−3: posso pôr uma criatura VERDE da mão no campo (Urso sim); Hill Giant e Serra Angel não são oferecidos; lealdade 1', () => {
  const e = cena({ campo: [pw(GC, 4)], mao: [[0, GB], [0, HG], [0, SA], A] }); const reg: string[] = [];
  usaPW(e, GC, 1, (p: any) => { if (p.ops.some((o: any) => o.id !== undefined && e.objs[o.id]?.n === GB)) { for (const o of p.ops) if (o.id !== undefined) reg.push(e.objs[o.id].n); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === GB); } return p.tipo === 'talvez' ? sim(p) : -1; });
  igual(lo(e, GC), 1); ok(noCampo(e, 0).includes(GB), 'Urso no campo'); ok(!reg.includes(HG) && !reg.includes(SA), 'só verdes oferecidas: ' + reg); ok(naMaoN(e).includes(HG) && naMaoN(e).includes(SA), 'as outras ficam na mão');
});
prova('Garruk, Caller of Beasts', '−3: "pode" — recusar mantém a criatura na mão; sem criatura verde na mão nada acontece (a lealdade cai mesmo assim)', () => {
  const e = cena({ campo: [pw(GC, 4)], mao: [[0, GB], A] }); usaPW(e, GC, 1, (p: any) => p.tipo === 'talvez' ? nao(p) : p.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'nao' || o.a === 'pronto')); igual(lo(e, GC), 1); ok(naMaoN(e).includes(GB) && !noCampo(e, 0).includes(GB), 'Urso fica na mão');
  const f = cena({ campo: [pw(GC, 4)], mao: [[0, HG], A] }); usaPW(f, GC, 1); igual(lo(f, GC), 1); ok(!noCampo(f, 0).includes(HG), 'Hill Giant (vermelho) não entra'); ok(naMaoN(f).includes(HG));
});
prova('Garruk, Caller of Beasts', 'habilidades só com lealdade: com 2 só o +1; com 3 o +1 e o −3; com 7 as três', () => {
  const n = (c: number) => { const e = cena({ campo: [pw(GC, c)], mao: [A] }); e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === GC).length; };
  igual(n(2), 1); igual(n(3), 2); igual(n(7), 3);
});
prova('Garruk, Caller of Beasts', '−7: lealdade 0 (ele morre) e o emblema: ao conjurar criatura, busco uma criatura no grimório e ponho no campo (Hill Giant), e embaralho; sem conjurar não busca', () => {
  const e = cena({ campo: [pw(GC, 7), ...T(2, FO)], mao: [[0, GB], A] }); usaPW(e, GC, 2); ok(!noCampo(e, 0).includes(GC), 'lealdade 0'); ok(cemit(e).includes(GC));
  e.por(0, HG, { zona: 'grimorio' }); ok(!noCampo(e, 0).includes(HG)); joga(e, GB, (p: any) => p.tipo === 'talvez' ? sim(p) : p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === HG));
  ok(noCampo(e, 0).includes(GB), 'o Urso resolveu'); ok(noCampo(e, 0).includes(HG), 'Hill Giant buscado entrou no campo'); ok(!e.jogs[0].zonas.grimorio.some((id: number) => e.objs[id].n === HG), 'saiu do grimório');
});
prova('Garruk, Caller of Beasts', 'emblema é "pode": recuso e nada é buscado; mágica que não é criatura (Opt) não dispara', () => {
  const e = cena({ campo: [pw(GC, 7), ...T(2, FO)], mao: [[0, GB], A] }); usaPW(e, GC, 2); e.por(0, HG, { zona: 'grimorio' }); joga(e, GB, (p: any) => p.tipo === 'talvez' ? nao(p) : -1); ok(noCampo(e, 0).includes(GB)); ok(!noCampo(e, 0).includes(HG), 'recusei'); ok(e.jogs[0].zonas.grimorio.some((id: number) => e.objs[id].n === HG));
  const f = cena({ campo: [pw(GC, 7), ...T(1, IS)], mao: [[0, 'Opt'], A] }); usaPW(f, GC, 2); f.por(0, HG, { zona: 'grimorio' }); let pergs = 0; joga(f, 'Opt', (p: any) => { if (p.tipo === 'talvez') pergs++; return -1; }); igual(pergs, 0, 'Opt não pergunta'); ok(!noCampo(f, 0).includes(HG));
});
prova('Garruk, Caller of Beasts', 'o emblema fica depois de Garruk morrer e vale a cada criatura conjurada (duas criaturas, duas buscas)', () => {
  const e = cena({ campo: [pw(GC, 7), ...T(4, FO)], mao: [[0, GB], [0, GB], A] }); usaPW(e, GC, 2); e.por(0, HG, { zona: 'grimorio' }); e.por(0, SA, { zona: 'grimorio' });
  const pega = (n: string) => (p: any) => p.tipo === 'talvez' ? sim(p) : p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === n);
  joga(e, GB, pega(HG)); ok(noCampo(e, 0).includes(HG)); joga(e, GB, pega(SA)); ok(noCampo(e, 0).includes(SA), 'segunda busca'); igual(noCampo(e, 0).filter(n => n === GB).length, 2);
});

// ───────── Serra Angel ({3}{W}{W}, 4/4 Anjo): voar, vigilância.
const ataca = (e: any, quem: string[], f = semBloqueio()) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
prova('Serra Angel', 'conjura por {3}{W}{W} (quatro manas ou um só {W} não bastam); 4/4 Anjo branca com voar e vigilância', () => {
  const e = cena({ campo: [...T(2, PL), ...T(3, WA)], mao: [[0, SA], A] }); ok(podeConjurar(e, SA)); joga(e, SA); const o = objN(e, 0, SA); igual(pt(e, o), [4, 4]); ok(tem(e, o, 'Angel') && tem(e, o, 'Creature')); igual(cor(e, o), 'W'); ok(kw(e, o, 'voar') && kw(e, o, 'vigilancia'));
  ok(!podeConjurar(cena({ campo: [...T(2, PL), ...T(2, WA)], mao: [[0, SA], A] }), SA), 'quatro manas'); ok(!podeConjurar(cena({ campo: [...T(1, PL), ...T(4, WA)], mao: [[0, SA], A] }), SA), 'um só {W}');
});
prova('Serra Angel', 'vigilância: ataca sem virar e causa 4 de dano (40 → 36); criatura sem vigilância (Urso) vira ao atacar', () => {
  const e = cena({ campo: [[0, SA], [0, GB]], mao: [A] }); e.jogs[0].zonas.mao.length = 0; ataca(e, [SA]); igual(vida(e, 1), 36); ok(!virado(e, SA), 'continua desvirada');
  const f = cena({ campo: [[0, SA], [0, GB]], mao: [A] }); ataca(f, [GB]); ok(virado(f, GB), 'Urso virou'); igual(vida(f, 1), 38);
});
prova('Serra Angel', 'voar: Hill Giant (sem voar nem alcance) não pode bloqueá-la; Serra Angel do oponente pode e as duas trocam dano (4/4 contra 4/4 morrem)', () => {
  const e = cena({ campo: [[0, SA], [1, HG]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, SA)); fecha(e, 'atacar');
  let ofereceu = false; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { ofereceu = p.ops.some((o: any) => o.a !== 'pronto'); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); ok(!ofereceu, 'Hill Giant não pode bloquear'); igual(vida(e, 1), 36);
  const f = cena({ campo: [[0, SA], [1, SA]], mao: [A] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, SA)); fecha(f, 'atacar');
  andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto' && o.a !== 'passar') : -1); igual(vida(f, 1), 40, 'bloqueada: sem dano ao jogador'); ok(cemit(f, 0).includes(SA) && cemit(f, 1).includes(SA), 'as duas morreram');
});
prova('Serra Angel', 'bloqueia criatura voadora e terrestre (voar não impede bloquear no chão): Hill Giant atacante bloqueado pela Serra Angel morre (4 de dano) e a Serra sobrevive (3 de dano)', () => {
  const e = cena({ campo: [[1, HG], [0, SA]], mao: [A], passo: 'principal1' }); e.perg = null; andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal1');
  ate(e, 'atacar'); respE(e, (o: any) => o.a === 'atacar' && e.objs[o.id].n === HG && o.jog === 0); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto' && o.a !== 'passar') : -1); ok(cemit(e, 1).includes(HG), 'Gigante morreu'); ok(noCampo(e, 0).includes(SA), 'Serra sobreviveu'); igual(vida(e, 0), 40);
});

// ───────── Eivor, Battle-Ready ({3}{R}{W}, 5/5 lendária): vigilância, ímpeto; quando ataca, causa dano igual ao número de Equipamentos que controlo a cada oponente.
const EV = 'Eivor, Battle-Ready'; const BS = 'Bonesplitter';
prova('Eivor, Battle-Ready', 'conjura por {3}{R}{W} (precisa de R e W); 5/5 lendária Humano Assassino Guerreiro com vigilância e ímpeto', () => {
  const e = cena({ campo: [[0, MT], [0, PL], ...T(3, WA)], mao: [[0, EV], A] }); ok(podeConjurar(e, EV)); joga(e, EV); const o = objN(e, 0, EV); igual(pt(e, o), [5, 5]); ok(tem(e, o, 'Legendary') && tem(e, o, 'Human') && tem(e, o, 'Assassin') && tem(e, o, 'Warrior')); ok(kw(e, o, 'vigilancia') && kw(e, o, 'pressa'));
  igual(cor(e, o).split('').sort().join(''), 'RW');
  ok(!podeConjurar(cena({ campo: [[0, MT], ...T(4, WA)], mao: [[0, EV], A] }), EV), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], ...T(4, WA)], mao: [[0, EV], A] }), EV), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, PL], ...T(2, WA)], mao: [[0, EV], A] }), EV), 'quatro manas');
});
prova('Eivor, Battle-Ready', 'ímpeto: ataca no turno em que entra; sem Equipamento o gatilho causa 0 de dano extra (só os 5 do combate); vigilância: não vira', () => {
  const e = cena({ campo: [[0, MT], [0, PL], ...T(3, WA)], mao: [[0, EV]] }); joga(e, EV); ataca(e, [EV]); igual(vida(e, 1), 35, 'só o combate'); ok(!virado(e, EV));
});
prova('Eivor, Battle-Ready', 'ao atacar: dano ao oponente igual aos Equipamentos que EU controlo (dois Bonesplitter = 2, mais 5 do combate; Eivor não precisa estar equipada); artefato que não é Equipamento (Sol Ring) não conta', () => {
  const e = cena({ campo: [[0, EV], [0, BS], [0, BS], [0, 'Sol Ring']], mao: [A] }); ataca(e, [EV]); igual(vida(e, 1), 40 - 2 - 5);
  const f = cena({ campo: [[0, EV], [1, BS]], mao: [A] }); ataca(f, [EV]); igual(vida(f, 1), 35, 'o Equipamento do oponente não conta');
});
prova('Eivor, Battle-Ready', 'o dano é do gatilho (antes do combate): com um bloqueador não há dano de combate ao jogador mas o gatilho já dá 1 por Equipamento', () => {
  const e = cena({ campo: [[0, EV], [0, BS], [1, GB]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, EV)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto' && o.a !== 'passar') : -1);
  igual(vida(e, 1), 39, 'só o gatilho (1 Equipamento); o Urso bloqueou'); ok(cemit(e, 1).includes(GB));
});
prova('Eivor, Battle-Ready', 'só quando ELA ataca: outra criatura atacando sozinha não dispara', () => {
  const e = cena({ campo: [[0, EV], [0, GB], [0, BS]], mao: [A] }); ataca(e, [GB]); igual(vida(e, 1), 38, 'só o Urso (2), sem gatilho');
});
prova('Eivor, Battle-Ready', 'em três jogadores o dano vai a CADA oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, EV], [0, BS]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, EV)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(vida(e, 2), 39, 'o jogador 2 levou 1 do gatilho (não foi atacado)'); igual(vida(e, 1), 40 - 1 - 5, 'o atacado: gatilho + combate');
});

// ───────── Gimli's Axe ({2}{R}, Equipamento): a criatura equipada recebe +3/+0; se for lendária, tem ameaça (menace); Equipar {2}.
const AX = "Gimli's Axe"; const TH = 'Thalia, Guardian of Thraben';
const bloqueia = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto' && o.a !== 'passar') : -1;
prova("Gimli's Axe", 'conjura por {2}{R} (dois manas ou sem {R} não); é artefato Equipamento vermelho', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, AX], A] }); ok(podeConjurar(e, AX)); joga(e, AX); const o = objN(e, 0, AX); ok(tem(e, o, 'Artifact') && tem(e, o, 'Equipment')); igual(cor(e, o), 'R');
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA]], mao: [[0, AX], A] }), AX), 'dois manas'); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, AX], A] }), AX), 'sem {R}');
});
prova("Gimli's Axe", 'Equipar {2}: Urso fica 5/2 sem ameaça (não é lendária); ligado ao Urso; sem dois manas não é oferecido', () => {
  const e = cena({ campo: [[0, AX], [0, GB], ...T(2, WA)], mao: [A] }); virar(e, AX, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [5, 2]); igual(objN(e, 0, AX).anexo?.id, objN(e, 0, GB).id); ok(!kw(e, objN(e, 0, GB), 'ameaca'), 'sem ameaça');
  const f = cena({ campo: [[0, AX], [0, GB], ...T(1, WA)], mao: [A] }); ok(semOferta(f, AX), 'um mana só');
});
prova("Gimli's Axe", 'criatura LENDÁRIA equipada (Thalia 2/1) vira 5/1 com ameaça; sem o Equipamento perde a ameaça', () => {
  const e = cena({ campo: [[0, AX], [0, TH], [0, GB], ...T(4, WA)], mao: [A] }); ok(!kw(e, objN(e, 0, TH), 'ameaca')); virar(e, AX, 0, alvoN(e, TH, 0)); igual(pt(e, objN(e, 0, TH)), [5, 1]); ok(kw(e, objN(e, 0, TH), 'ameaca'), 'menace');
  virar(e, AX, 0, alvoN(e, GB, 0)); ok(!kw(e, objN(e, 0, TH), 'ameaca'), 'Thalia perdeu a ameaça'); igual(pt(e, objN(e, 0, TH)), [2, 1]); igual(pt(e, objN(e, 0, GB)), [5, 2]); ok(!kw(e, objN(e, 0, GB), 'ameaca'));
});
prova("Gimli's Axe", 'ameaça em combate: Thalia equipada não é bloqueada por UM Hill Giant (5 de dano no jogador), mas é bloqueada por dois; o Urso equipado é bloqueado por um só', () => {
  const e = cena({ campo: [[0, AX], [0, TH], [1, HG], ...T(2, WA)], mao: [A] }); virar(e, AX, 0, alvoN(e, TH, 0)); e.jogs[0].zonas.mao.length = 0; ataca(e, [TH], bloqueia); igual(vida(e, 1), 35, 'sem bloqueio possível'); ok(noCampo(e, 1).includes(HG));
  const f = cena({ campo: [[0, AX], [0, TH], [1, HG], [1, HG], ...T(2, WA)], mao: [A] }); virar(f, AX, 0, alvoN(f, TH, 0)); f.jogs[0].zonas.mao.length = 0; ate(f, 'atacar'); atacaCom(f, objN(f, 0, TH)); fecha(f, 'atacar');
  andaAte(f, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const ops = p.ops.map((o: any, i: number) => [o, i]).filter(([o]: any) => o.a !== 'pronto' && o.a !== 'passar'); return ops.length ? ops[0][1] : -1; }); igual(vida(f, 1), 40, 'com dois bloqueadores ela pode ser bloqueada'); ok(cemit(f, 0).includes(TH), 'Thalia 5/1 morre para o Gigante que sobrou'); igual(cemit(f, 1).filter(n => n === HG).length, 1, 'o primeiro Gigante morreu no dano com iniciativa (first strike)');
  const g = cena({ campo: [[0, AX], [0, GB], [1, HG], ...T(2, WA)], mao: [A] }); virar(g, AX, 0, alvoN(g, GB, 0)); g.jogs[0].zonas.mao.length = 0; ataca(g, [GB], bloqueia); igual(vida(g, 1), 40, 'o Hill Giant bloqueou o Urso'); ok(cemit(g, 1).includes(HG), '5 de dano mata o Gigante'); ok(cemit(g, 0).includes(GB), 'o Urso (resistência 2) morre');
});
prova("Gimli's Axe", 'Equipar só em criatura MINHA e só na principal (feitiço): sem alvo próprio não oferece; no turno do oponente não oferece', () => {
  const e = cena({ campo: [[0, AX], [1, GB], ...T(2, WA)], mao: [A] }); ok(semOferta(e, AX), 'só criatura do oponente');
  const f = cena({ campo: [[0, AX], [0, GB], ...T(2, WA)], mao: [A], passo: 'final' }); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); igual(f.turno.ativo, 1); ok(!M.opcoesPrioridade(f, 0).some((o: any) => o.a === 'ativar' && f.objs[o.id].n === AX), 'no turno dele');
});
prova("Gimli's Axe", 'o Equipamento fica no campo quando a criatura morre e pode ser reequipado (Urso morto → Thalia 5/1)', () => {
  const e = cena({ campo: [[0, AX], [0, GB], [0, TH], ...T(3, MT), ...T(3, WA)], mao: [[0, 'Lightning Bolt'], A] }); virar(e, AX, 0, alvoN(e, GB, 0)); joga(e, 'Lightning Bolt', alvoN(e, GB, 0)); ok(cemit(e).includes(GB), 'Urso morreu');
  ok(noCampo(e, 0).includes(AX), 'Machado ficou'); ok(!objN(e, 0, AX).anexo, 'desligado'); virar(e, AX, 0, alvoN(e, TH, 0)); igual(pt(e, objN(e, 0, TH)), [5, 1]); ok(kw(e, objN(e, 0, TH), 'ameaca'));
});

// ───────── Null Rod ({2}, artefato): habilidades ativadas de artefatos não podem ser ativadas (inclusive as de mana, as de equipar e as dos artefatos do oponente).
const NR = 'Null Rod';
const fonte = (e: any, o: any, j = 0) => M.fontesDeMana(e, j).filter((x: any) => x.id === o.id).length;
const nAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length; };
prova('Null Rod', 'conjura por {2} (um mana não basta) e entra como artefato incolor', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, NR], A] }); ok(podeConjurar(e, NR)); joga(e, NR); ok(tem(e, objN(e, 0, NR), 'Artifact')); igual(cor(e, objN(e, 0, NR)), '');
  ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, NR], A] }), NR), 'um mana');
});
prova('Null Rod', 'habilidade de mana de artefato fica bloqueada: Sol Ring não dá mana com Null Rod, dá sem ele; Forest (não artefato) continua dando', () => {
  const s = cena({ campo: [[0, 'Sol Ring'], [0, FO]], mao: [A] }); ok(fonte(s, objN(s, 0, 'Sol Ring')) > 0, 'sem Null Rod o Sol Ring dá mana');
  const e = cena({ campo: [[0, NR], [0, 'Sol Ring'], [0, FO]], mao: [A] }); igual(fonte(e, objN(e, 0, 'Sol Ring')), 0, 'com Null Rod não'); ok(fonte(e, objN(e, 0, FO)) > 0, 'Forest dá');
  const f = cena({ campo: [[0, NR], [0, 'Sol Ring']], mao: [[0, "Wayfarer's Bauble"], A] }); ok(!podeConjurar(f, "Wayfarer's Bauble"), 'sem outra fonte: não conjura ({1})');
  const g = cena({ campo: [[0, 'Sol Ring']], mao: [[0, "Wayfarer's Bauble"], A] }); ok(podeConjurar(g, "Wayfarer's Bauble"), 'sem Null Rod conjura com o Sol Ring');
});
prova('Null Rod', 'artefato-terreno (Vault of Whispers) e criatura-artefato (Gold Myr) não dão mana; criatura que não é artefato (Llanowar Elves) dá', () => {
  const e = cena({ campo: [[0, NR], [0, 'Vault of Whispers'], [0, 'Gold Myr'], [0, 'Llanowar Elves']], mao: [A] });
  igual(fonte(e, objN(e, 0, 'Vault of Whispers')), 0, 'Vault'); igual(fonte(e, objN(e, 0, 'Gold Myr')), 0, 'Gold Myr'); ok(tem(e, objN(e, 0, 'Gold Myr'), 'Artifact')); ok(fonte(e, objN(e, 0, 'Llanowar Elves')) > 0, 'Elves');
  const f = cena({ campo: [[0, 'Vault of Whispers'], [0, 'Gold Myr']], mao: [A] }); ok(fonte(f, objN(f, 0, 'Vault of Whispers')) > 0 && fonte(f, objN(f, 0, 'Gold Myr')) > 0, 'sem Null Rod dão');
});
prova('Null Rod', 'equipar é habilidade do artefato: Bonesplitter com Null Rod não oferece Equipar; sem ele oferece', () => {
  const e = cena({ campo: [[0, NR], [0, BS], [0, GB], ...T(1, WA)], mao: [A] }); igual(nAtiv(e, BS), 0, 'bloqueado');
  const f = cena({ campo: [[0, BS], [0, GB], ...T(1, WA)], mao: [A] }); igual(nAtiv(f, BS), 1, 'sem Null Rod oferece');
});
prova('Null Rod', 'habilidades com sacrifício de artefato também: Azorius Locket não compra com Null Rod', () => {
  const e = cena({ campo: [[0, NR], [0, AL], ...T(2, PL), ...T(2, IS)], mao: [A] }); igual(nAtiv(e, AL), 0);
  const f = cena({ campo: [[0, AL], ...T(2, PL), ...T(2, IS)], mao: [A] }); igual(nAtiv(f, AL), 1);
});
prova('Null Rod', 'vale para os artefatos do OPONENTE e para os meus: Sol Ring do oponente sem mana; e não afeta habilidade de planeswalker nem terreno comum', () => {
  const e = cena({ campo: [[0, NR], [1, 'Sol Ring']], mao: [A] }); igual(fonte(e, objN(e, 1, 'Sol Ring'), 1), 0, 'Sol Ring dele');
  const f = cena({ campo: [[1, 'Sol Ring']], mao: [A] }); ok(fonte(f, objN(f, 1, 'Sol Ring'), 1) > 0, 'sem Null Rod dá');
  const g = cena({ campo: [[0, NR], pw('Liliana, the Last Hope', 3), [0, SW]], mao: [A] }); ok(nAtiv(g, 'Liliana, the Last Hope') >= 1, 'Planeswalker (não artefato) ativa'); ok(fonte(g, objN(g, 0, SW)) > 0, 'Swamp dá');
});
prova('Null Rod', 'sai do campo (Naturalize) → os artefatos voltam a ativar na hora', () => {
  const e = cena({ campo: [[0, NR], [0, 'Sol Ring'], [0, FO], [0, FO]], mao: [[0, 'Naturalize'], A] }); igual(fonte(e, objN(e, 0, 'Sol Ring')), 0); joga(e, 'Naturalize', alvoN(e, NR, 0)); ok(!noCampo(e, 0).includes(NR), 'Null Rod destruído'); ok(fonte(e, objN(e, 0, 'Sol Ring')) > 0, 'Sol Ring volta a dar mana');
});
prova('Null Rod', 'só impede ATIVAR: conjurar um artefato é permitido (Mind Stone entra com Null Rod em campo), mas o mana dele fica bloqueado', () => {
  const e = cena({ campo: [[0, NR], ...T(3, WA)], mao: [[0, 'Mind Stone'], A] }); ok(podeConjurar(e, 'Mind Stone')); joga(e, 'Mind Stone'); ok(noCampo(e, 0).includes('Mind Stone'), 'conjurar artefato não é ativar'); igual(fonte(e, objN(e, 0, 'Mind Stone')), 0, 'mas o mana dele está bloqueado');
});

// ───────── Meteoric Mace ({4}{R}{R}, Equipamento): +4/+0 e atropelar; Equipar {4}; cascata.
const MM = 'Meteoric Mace';
const grimTopo = (e: any, ...ns: string[]) => { for (const n of ns) e.por(0, n, { zona: 'grimorio' }); };
prova('Meteoric Mace', 'custa {4}{R}{R} (cinco manas ou um só {R} não bastam); é artefato Equipamento vermelho', () => {
  const e = cena({ campo: [...T(2, MT), ...T(4, WA)], mao: [[0, MM], A] }); ok(podeConjurar(e, MM));
  ok(!podeConjurar(cena({ campo: [...T(2, MT), ...T(3, WA)], mao: [[0, MM], A] }), MM), 'cinco manas'); ok(!podeConjurar(cena({ campo: [...T(1, MT), ...T(5, WA)], mao: [[0, MM], A] }), MM), 'um só {R}');
  const f = cena({ campo: [...T(2, MT), ...T(4, WA)], mao: [[0, MM], A] }); joga(f, MM); ok(tem(f, objN(f, 0, MM), 'Equipment') && tem(f, objN(f, 0, MM), 'Artifact')); igual(cor(f, objN(f, 0, MM)), 'R');
});
const jogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const fundoCasc = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'fundo') : -1;
const cascata = (e: any, resp: (p: any) => number = jogar) => joga(e, MM, resp);
const bordas = () => ({ campo: [...T(2, MT), ...T(4, WA)], mao: [[0, MM], A] });
prova('Meteoric Mace', 'cascata: exilia até um não-terreno de valor MENOR que 6 (Urso, VM 2) e o conjuro de graça; o terreno que veio antes (Forest) vai para o fundo', () => {
  const e = cena(bordas()); grimTopo(e, GB, FO); const g0 = grim(e); cascata(e); ok(noCampo(e, 0).includes(GB), 'Urso entrou de graça'); ok(noCampo(e, 0).includes(MM)); igual(grim(e), g0 - 1, 'só o Urso saiu: o Forest voltou ao grimório'); igual(baixo(e), FO, 'Forest no fundo');
});
prova('Meteoric Mace', 'cascata pula não-terreno de valor igual ou maior (Wurmcoil VM 6 e Craterhoof VM 8) e acerta o seguinte (Hill Giant, VM 4); os pulados vão ao fundo', () => {
  const e = cena(bordas()); grimTopo(e, HG, 'Wurmcoil Engine', 'Craterhoof Behemoth'); cascata(e); ok(noCampo(e, 0).includes(HG), 'Hill Giant entrou'); ok(!noCampo(e, 0).includes('Wurmcoil Engine') && !noCampo(e, 0).includes('Craterhoof Behemoth')); igual(vida(e, 0), 40);
  const fundo = e.jogs[0].zonas.grimorio.slice(0, 2).map((id: number) => e.objs[id].n).sort(); igual(fundo, ['Craterhoof Behemoth', 'Wurmcoil Engine'], 'no fundo');
});
prova('Meteoric Mace', 'cascata é "pode": recusar não conjura, e a carta exilada vai para o fundo (Urso fica no grimório); o Equipamento entra do mesmo jeito', () => {
  const e = cena(bordas()); grimTopo(e, GB); cascata(e, fundoCasc); ok(!noCampo(e, 0).includes(GB), 'Urso não entrou'); ok(noCampo(e, 0).includes(MM)); igual(baixo(e), GB, 'Urso no fundo'); ok(!naMaoN(e).includes(GB));
});
prova('Meteoric Mace', 'cascata só dispara ao CONJURAR: o Equipamento posto em campo sem conjurar não faz cascata', () => {
  const e = cena({ campo: [[0, MM]], mao: [A] }); grimTopo(e, GB); e.perg = null; M.avancar(e); resolveTudo(e, jogar); ok(!noCampo(e, 0).includes(GB));
});
prova('Meteoric Mace', 'a cascata também conjura mágica instantânea/feitiço e dá efeito: Lightning Bolt (VM 1) no topo pode mirar o oponente (40 → 37)', () => {
  const e = cena(bordas()); grimTopo(e, 'Lightning Bolt'); cascata(e, (p: any) => p.tipo === 'jogar' ? jogar(p) : p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === 1)) : -1); igual(vida(e, 1), 37, 'Bolt gratuito no oponente'); ok(cemit(e).includes('Lightning Bolt'));
});
prova('Meteoric Mace', 'Equipar {4}: Urso 2/2 vira 6/2 com atropelar; quatro manas bastam, três não; ligado ao Urso', () => {
  const e = cena({ campo: [[0, MM], [0, GB], ...T(4, WA)], mao: [A] }); virar(e, MM, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [6, 2]); ok(kw(e, objN(e, 0, GB), 'atropelar')); igual(objN(e, 0, MM).anexo?.id, objN(e, 0, GB).id);
  const f = cena({ campo: [[0, MM], [0, GB], ...T(3, WA)], mao: [A] }); ok(semOferta(f, MM), 'três manas'); ok(!kw(f, objN(f, 0, GB), 'atropelar'), 'sem equipar não tem atropelar');
});
prova('Meteoric Mace', 'atropelar em combate: o Urso 6/2 bloqueado por Hill Giant (3 de resistência) passa 3 de dano ao jogador (40 → 37) e mata o Gigante', () => {
  const e = cena({ campo: [[0, MM], [0, GB], [1, HG], ...T(4, WA)], mao: [A] }); virar(e, MM, 0, alvoN(e, GB, 0)); e.jogs[0].zonas.mao.length = 0; ataca(e, [GB], bloqueia); igual(vida(e, 1), 37, 'excesso de 3'); ok(cemit(e, 1).includes(HG)); ok(cemit(e, 0).includes(GB), 'o Urso morre (3 de dano em resistência 2)');
});
prova('Meteoric Mace', 'reequipar passa o bônus: o primeiro Urso volta a 2/2 sem atropelar e a outra criatura (Hill Giant) vira 7/3 com atropelar', () => {
  const e = cena({ campo: [[0, MM], [0, GB], [0, HG], ...T(8, WA)], mao: [A] }); virar(e, MM, 0, alvoN(e, GB, 0)); virar(e, MM, 0, alvoN(e, HG, 0)); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'atropelar')); igual(pt(e, objN(e, 0, HG)), [7, 3]); ok(kw(e, objN(e, 0, HG), 'atropelar'));
});

// ───────── Experimental Synthesizer ({R}, artefato): ao entrar ou sair do campo, exilie o topo; até o fim do turno posso jogá-lo; {2}{R}, sacrifique: ficha Samurai 2/2 branca com vigilância (só como feitiço).
const ES = 'Experimental Synthesizer';
const pode = (e: any, n: string) => M.opcoesPrioridade(e, 0).some((o: any) => (o.a === 'conjurar' || o.a === 'terreno') && e.objs[o.id].n === n);
const nenhum = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
prova('Experimental Synthesizer', 'custa {R}; ao entrar exilia o topo do grimório (Urso), é oferecido jogá-lo (de graça não: paga {1}{G}) e entra no campo', () => {
  const e = cena({ campo: [[0, MT], [0, FO], [0, FO]], mao: [[0, ES], A] }); grimTopo(e, GB); const g0 = grim(e); const reg: any[] = [];
  joga(e, ES, (p: any) => { if (p.tipo === 'jogar') reg.push(p.ops.map((o: any) => o.a)); return jogar(p); }); ok(tem(e, objN(e, 0, ES), 'Artifact')); igual(cor(e, objN(e, 0, ES)), 'R'); igual(grim(e), g0 - 1, 'um do topo saiu');
  igual(reg.length, 1, 'perguntou se quero jogar'); ok(noCampo(e, 0).includes(GB), 'Urso conjurado do exílio'); ok(!exilio(e).includes(GB)); ok(!naMaoN(e).includes(GB));
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, ES], A] }), ES), 'sem {R}');
});
prova('Experimental Synthesizer', 'recusar ("nenhum") deixa o Urso exilado e fora do campo', () => {
  const e = cena({ campo: [[0, MT], [0, FO], [0, FO]], mao: [[0, ES], A] }); grimTopo(e, GB); joga(e, ES, nenhum); ok(exilio(e).includes(GB), 'continua no exílio'); ok(!noCampo(e, 0).includes(GB));
});
reprovada('Experimental Synthesizer', 'se a carta exilada for terreno (Forest), posso jogá-la como minha jogada de terreno do turno', 'a carta exilada que é terreno não aparece como jogada: ao resolver o gatilho nenhuma pergunta é feita e depois só há "passar" e a Ornithopter entre as opções (nenhum "terreno")', () => {
  const f = cena({ campo: [[0, MT]], mao: [[0, ES], A] }); grimTopo(f, FO); joga(f, ES, jogar); ok(pode(f, FO) || noCampo(f, 0).includes(FO), 'Forest deveria ser jogável do exílio'); if (!noCampo(f, 0).includes(FO)) jogaTerreno(f, FO); ok(noCampo(f, 0).includes(FO));
});
reprovada('Experimental Synthesizer', 'a permissão dura até o fim do turno: sem pagar na hora (Urso custa {1}{G}, só sobra 1 mana), depois de jogar um Forest da mão o Urso exilado ainda pode ser conjurado', 'o motor só oferece jogar a carta exilada no instante em que a habilidade resolve (pergunta jogar/nenhum); se não dá para pagar ali ou se recuso, a permissão some e o Urso não aparece mais entre as jogadas do turno', () => {
  const e = cena({ campo: [[0, MT], [0, FO]], mao: [[0, ES], [0, FO], A] }); grimTopo(e, GB); joga(e, ES, nenhum); ok(exilio(e).includes(GB));
  jogaTerreno(e, FO); ok(pode(e, GB), 'Urso exilado deveria poder ser conjurado até o fim do turno'); joga(e, GB); ok(noCampo(e, 0).includes(GB));
});
prova('Experimental Synthesizer', 'ao SAIR do campo exilia outro topo: destruído por Naturalize, exilia o seguinte (Hill Giant) e posso conjurá-lo no mesmo turno', () => {
  const e = cena({ campo: [[0, ES], [0, FO], [0, FO], [0, FO], [0, MT]], mao: [[0, 'Naturalize'], A] }); grimTopo(e, HG); const g0 = grim(e); joga(e, 'Naturalize', alvoN(e, ES, 0)); ok(!noCampo(e, 0).includes(ES), 'saiu'); ok(cemit(e).includes(ES)); igual(grim(e), g0 - 1); ok(exilio(e).includes(HG), 'Hill Giant exilado ao sair');
});
prova('Experimental Synthesizer', '{2}{R}, sacrifique: ficha Samurai 2/2 branca com vigilância; e o sacrifício conta como sair do campo (exilia outro topo)', () => {
  const e = cena({ campo: [[0, ES], [0, MT], ...T(2, WA)], mao: [A] }); grimTopo(e, GB); virar(e, ES, 0); const s = ficha(e, 'Samurai'); igual(s.length, 1, 'um Samurai'); igual(pt(e, s[0]), [2, 2]); igual(cor(e, s[0]), 'W'); ok(kw(e, s[0], 'vigilancia'));
  ok(tem(e, s[0], 'Creature')); ok(cemit(e).includes(ES), 'sacrificado'); ok(exilio(e).includes(GB), 'saiu do campo: exilou o topo');
});
prova('Experimental Synthesizer', 'o Samurai só sai como feitiço: no turno do oponente a ativação não é oferecida; sem {2}{R} também não', () => {
  const e = cena({ campo: [[0, ES], [0, MT], ...T(2, WA)], mao: [A], passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); ok(!M.opcoesPrioridade(e, 0).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === ES), 'turno dele');
  const f = cena({ campo: [[0, ES], ...T(3, WA)], mao: [A] }); ok(semOferta(f, ES), 'sem {R}');
  const g = cena({ campo: [[0, ES], [0, MT], [0, WA]], mao: [A] }); ok(semOferta(g, ES), 'dois manas só');
});

// ───────── The Cauldron of Eternity ({10}{B}{B}, artefato lendário): custa {2} a menos por criatura no MEU cemitério; quando uma criatura minha morre, vai para o fundo do grimório do dono; {2}{B},{T}, pague 2 de vida: devolva ao campo uma criatura do meu cemitério (só como feitiço).
const CE = 'The Cauldron of Eternity';
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noCem = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
prova('The Cauldron of Eternity', 'sem criaturas no cemitério custa {10}{B}{B}: onze manas não bastam, doze (com {B}{B}) sim; é artefato lendário', () => {
  const e = cena({ campo: [...T(2, SW), ...T(10, WA)], mao: [[0, CE], A] }); ok(podeConjurar(e, CE)); joga(e, CE); ok(tem(e, objN(e, 0, CE), 'Artifact') && tem(e, objN(e, 0, CE), 'Legendary'));
  ok(!podeConjurar(cena({ campo: [...T(2, SW), ...T(9, WA)], mao: [[0, CE], A] }), CE), 'onze manas'); ok(!podeConjurar(cena({ campo: [...T(1, SW), ...T(11, WA)], mao: [[0, CE], A] }), CE), 'um só {B}');
});
prova('The Cauldron of Eternity', 'reduz {2} por criatura no meu cemitério: com 3 criaturas custa {4}{B}{B} (seis manas sim, cinco não); depois de quatro, {2}{B}{B}', () => {
  const com = (n: number, manas: number) => { const e = cena({ campo: [...T(2, SW), ...T(manas - 2, WA)], mao: [[0, CE], A] }); for (let i = 0; i < n; i++) noCem(e, GB); return e; };
  ok(podeConjurar(com(3, 6), CE), 'seis manas, 3 criaturas'); ok(!podeConjurar(com(3, 5), CE), 'cinco manas, 3 criaturas'); ok(podeConjurar(com(4, 4), CE), '4 criaturas: {2}{B}{B}'); ok(!podeConjurar(com(4, 3), CE), 'quatro criaturas, três manas');
  const e = com(3, 6); joga(e, CE); ok(noCampo(e, 0).includes(CE));
});
prova('The Cauldron of Eternity', 'a redução tem piso no genérico ({B}{B} sempre se paga): com 5 ou 8 criaturas custa {B}{B}; só dois manas pretos bastam, dois sem preto não', () => {
  const com = (n: number, campo: any[]) => { const e = cena({ campo, mao: [[0, CE], A] }); for (let i = 0; i < n; i++) noCem(e, GB); return e; };
  ok(podeConjurar(com(5, T(2, SW)), CE), '5 criaturas, dois Swamp'); ok(podeConjurar(com(8, T(2, SW)), CE), '8 criaturas'); ok(!podeConjurar(com(8, T(2, WA)), CE), 'sem preto'); ok(!podeConjurar(com(8, T(1, SW)), CE), 'um só {B}');
});
prova('The Cauldron of Eternity', 'só contam CRIATURAS do MEU cemitério: artefatos meus e criaturas do oponente não reduzem', () => {
  const e = cena({ campo: [...T(2, SW), ...T(4, WA)], mao: [[0, CE], A] }); noCem(e, 'Sol Ring'); noCem(e, 'Sol Ring'); noCem(e, GB, 1); noCem(e, GB, 1); noCem(e, GB, 1); ok(!podeConjurar(e, CE), 'seis manas sem redução real');
  const f = cena({ campo: [...T(2, SW), ...T(4, WA)], mao: [[0, CE], A] }); noCem(f, GB); noCem(f, GB); noCem(f, GB); noCem(f, 'Sol Ring'); ok(podeConjurar(f, CE), 'três criaturas minhas reduzem');
});
prova('The Cauldron of Eternity', 'quando uma criatura MINHA morre vai ao fundo do grimório do dono (Bolt no Urso): não fica no cemitério; criatura do oponente morre normalmente', () => {
  const e = cena({ campo: [[0, CE], [0, GB], [1, HG], [0, MT]], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); const g0 = grim(e); joga(e, 'Lightning Bolt', alvoN(e, GB, 0)); ok(!noCampo(e, 0).includes(GB), 'morreu'); ok(!cemit(e).includes(GB), 'não está no cemitério'); igual(baixo(e), GB, 'fundo do grimório'); igual(grim(e), g0 + 1);
  const f = cena({ campo: [[0, CE], [1, GB], [0, MT]], mao: [[0, 'Lightning Bolt'], A] }); joga(f, 'Lightning Bolt', alvoN(f, GB, 1)); ok(cemit(f, 1).includes(GB), 'a do oponente vai ao cemitério dele');
});
prova('The Cauldron of Eternity', 'sem o Caldeirão em campo a criatura morta vai ao cemitério normalmente (controle do teste)', () => {
  const e = cena({ campo: [[0, GB], [0, MT]], mao: [[0, 'Lightning Bolt'], A] }); joga(e, 'Lightning Bolt', alvoN(e, GB, 0)); ok(cemit(e).includes(GB));
});
prova('The Cauldron of Eternity', '{2}{B},{T}, pague 2 de vida: devolve ao campo a criatura alvo do meu cemitério (Hill Giant); vida 40 → 38; o Caldeirão vira', () => {
  const e = cena({ campo: [[0, CE], [0, SW], ...T(2, WA)], mao: [A] }); noCem(e, HG); virar(e, CE, 0, alvoN(e, HG)); ok(noCampo(e, 0).includes(HG), 'voltou'); ok(!cemit(e).includes(HG)); igual(vida(e, 0), 38); ok(virado(e, CE));
});
prova('The Cauldron of Eternity', 'só criatura do MEU cemitério: a do oponente não é alvo; sem criatura no cemitério (ou sem {B}, sem 3 manas) a habilidade não é oferecida; só como feitiço', () => {
  const e = cena({ campo: [[0, CE], [0, SW], ...T(2, WA)], mao: [A] }); noCem(e, HG, 1); ok(semOferta(e, CE), 'só há criatura no cemitério do oponente');
  const f = cena({ campo: [[0, CE], ...T(3, WA)], mao: [A] }); noCem(f, HG); ok(semOferta(f, CE), 'sem {B}');
  const g = cena({ campo: [[0, CE], [0, SW], [0, WA]], mao: [A] }); noCem(g, HG); ok(semOferta(g, CE), 'dois manas só');
  const h = cena({ campo: [[0, CE], [0, SW], ...T(2, WA)], mao: [A], passo: 'final' }); noCem(h, HG); andaAte(h, 'manutencao'); andaAte(h, 'principal1'); igual(h.turno.ativo, 1); ok(!M.opcoesPrioridade(h, 0).some((o: any) => o.a === 'ativar' && h.objs[o.id].n === CE), 'turno do oponente');
});
prova('The Cauldron of Eternity', 'a criatura devolvida que morrer depois vai ao fundo do grimório (o gatilho vale para ela também)', () => {
  const e = cena({ campo: [[0, CE], [0, SW], ...T(3, MT), ...T(2, WA)], mao: [[0, 'Lightning Bolt'], A] }); noCem(e, GB); virar(e, CE, 0, alvoN(e, GB)); ok(noCampo(e, 0).includes(GB)); joga(e, 'Lightning Bolt', alvoN(e, GB, 0)); ok(!cemit(e).includes(GB)); igual(baixo(e), GB);
});

// ───────── Warmaker Gunship ({2}{R}, artefato Nave): ao entrar causa dano igual ao número de artefatos que controlo à criatura alvo de um oponente; Estação; 6+: voar (e é criatura artefato).
const WG = 'Warmaker Gunship';
const carga = (o: any) => (o.marc as any)?.charge || 0;
const estacionar = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, WG, 0); resolveTudo(e, ou2(alvoN(e, n, 0), f)); };
const ou2 = (a: (p: any) => number, b: (p: any) => number) => (p: any) => { const k = a(p); return k >= 0 ? k : b(p); };
prova('Warmaker Gunship', 'conjura por {2}{R} (dois manas ou sem {R} não); é artefato Nave vermelha e sem cargas NÃO é criatura', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, WG], A] }); ok(podeConjurar(e, WG)); joga(e, WG); const o = objN(e, 0, WG); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft')); ok(!M.temTipo(e, o, 'Creature'), 'não é criatura'); igual(cor(e, o), 'R'); igual(carga(o), 0);
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA]], mao: [[0, WG], A] }), WG), 'dois manas'); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, WG], A] }), WG), 'sem {R}');
});
prova('Warmaker Gunship', 'ao entrar: dano = artefatos que EU controlo, ela inclusive; com Sol Ring e Mind Stone são 3 e matam o Hill Giant 3/3 do oponente', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA), [0, 'Sol Ring'], [0, 'Mind Stone'], [1, HG]], mao: [[0, WG], A] }); joga(e, WG, alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'Gigante morreu'); ok(cemit(e, 1).includes(HG));
});
prova('Warmaker Gunship', 'só ela e mais um artefato = 2 de dano: mata Urso 2/2 mas não Hill Giant; sozinha dá 1 (o Urso sobrevive)', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA), [0, 'Sol Ring'], [1, GB]], mao: [[0, WG], A] }); joga(e, WG, alvoN(e, GB, 1)); ok(cemit(e, 1).includes(GB), '2 de dano no Urso 2/2');
  const f = cena({ campo: [[0, MT], ...T(2, WA), [0, 'Sol Ring'], [1, HG]], mao: [[0, WG], A] }); joga(f, WG, alvoN(f, HG, 1)); ok(noCampo(f, 1).includes(HG), '2 de dano não mata o 3/3');
  const g = cena({ campo: [[0, MT], ...T(2, WA), [1, GB]], mao: [[0, WG], A] }); joga(g, WG, alvoN(g, GB, 1)); ok(noCampo(g, 1).includes(GB), '1 de dano (só ela) não mata o 2/2');
});
prova('Warmaker Gunship', 'artefatos do OPONENTE não contam e minha criatura não é alvo: só criatura de oponente; com Sol Ring dele + Hill Giant dele, dano continua 1', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA), [1, 'Sol Ring'], [1, GB], [0, HG]], mao: [[0, WG], A] }); joga(e, WG, (p: any) => { if (p.tipo === 'alvo') { ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === HG && e.objs[o.o].ctrl === 0), 'minha criatura não é alvo'); return alvoN(e, GB, 1)(p); } return -1; });
  ok(noCampo(e, 1).includes(GB), 'Urso sobrevive (1 de dano)');
});
prova('Warmaker Gunship', 'Estação: viro outra criatura minha (Hill Giant, poder 3) e ponho 3 cargas; só como feitiço; ela mesma não pode ser a criatura virada; criatura já virada não serve', () => {
  const e = cena({ campo: [[0, WG], [0, HG], [0, GB]], mao: [A] }); estacionar(e, HG); igual(carga(objN(e, 0, WG)), 3); ok(virado(e, HG), 'Hill Giant virou'); ok(!M.temTipo(e, objN(e, 0, WG), 'Creature'), 'três cargas: ainda não é criatura');
  estacionar(e, GB); igual(carga(objN(e, 0, WG)), 5, 'mais 2 do Urso'); ok(!M.temTipo(e, objN(e, 0, WG), 'Creature'), 'cinco cargas'); ok(!kw(e, objN(e, 0, WG), 'voar'));
  const f = cena({ campo: [[0, WG]], mao: [A] }); ok(semOferta(f, WG), 'sem outra criatura não estaciona');
  const g = cena({ campo: [[0, WG], [0, HG]], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === WG), 'turno do oponente');
});
prova('Warmaker Gunship', 'com 6+ cargas vira criatura artefato com voar (4 de poder): 3 + 4 estacionados = 7; antes de 6 não voa; ataca voando e causa 4 de dano; Hill Giant do oponente não bloqueia', () => {
  const e = cena({ campo: [[0, WG], [0, HG], [0, SA], [1, HG]], mao: [A] }); estacionar(e, HG); estacionar(e, SA); igual(carga(objN(e, 0, WG)), 7); const o = objN(e, 0, WG); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Artifact'), 'criatura artefato'); ok(kw(e, o, 'voar'), 'voar'); igual(M.poder(e, o), 4);
  const f = cena({ campo: [[0, WG, { obj: { marc: { charge: 6 } } }], [1, HG]], mao: [A] }); f.jogs[0].zonas.mao.length = 0; ok(M.temTipo(f, objN(f, 0, WG), 'Creature'), 'exatamente 6 já basta'); ataca(f, ['Warmaker Gunship'], bloqueia); igual(vida(f, 1), 36, 'voando: sem bloqueio');
  const g = cena({ campo: [[0, WG, { obj: { marc: { charge: 5 } } }]], mao: [A] }); ok(!M.temTipo(g, objN(g, 0, WG), 'Creature') && !kw(g, objN(g, 0, WG), 'voar'), 'cinco não basta');
});

// ───────── Gruesome Slaughter ({6}, feitiço): até o fim do turno, criaturas incolores que eu controlo ganham "{T}: esta criatura causa dano igual ao seu poder à criatura alvo".
const GS = 'Gruesome Slaughter'; const WE = 'Wurmcoil Engine'; const GM = 'Gold Myr'; const MR = 'Myr Retriever';
const cabe = (e: any, n: string) => !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n);
const temAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return cabe(e, n); };
prova('Gruesome Slaughter', 'custa {6} genérico (cinco manas não bastam; qualquer cor paga) e vai ao cemitério', () => {
  const e = cena({ campo: [...T(3, MT), ...T(3, WA)], mao: [[0, GS], A] }); ok(podeConjurar(e, GS)); joga(e, GS); ok(cemit(e).includes(GS));
  ok(!podeConjurar(cena({ campo: T(5, WA), mao: [[0, GS], A] }), GS), 'cinco manas');
});
prova('Gruesome Slaughter', 'antes de resolver nenhuma criatura incolor tem a habilidade; depois: Wurmcoil Engine vira para causar 6 de dano à criatura alvo (Hill Giant do oponente morre)', () => {
  const e = cena({ campo: [[0, WE], [1, HG], ...T(6, WA)], mao: [[0, GS], A] }); ok(!temAtiv(e, WE), 'sem a mágica não'); joga(e, GS); ok(temAtiv(e, WE), 'com a mágica sim');
  virar(e, WE, 0, alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'Gigante morreu'); ok(cemit(e, 1).includes(HG)); ok(virado(e, WE), 'Wurmcoil virou'); ok(noCampo(e, 0).includes(WE));
});
prova('Gruesome Slaughter', 'o dano usa o poder da fonte: Myr Retriever (1/1 incolor) causa só 1 (o Urso 2/2 sobrevive; o Goblin Bushwhacker 1/1 morre)', () => {
  const e = cena({ campo: [[0, MR], [1, GB], ...T(6, WA)], mao: [[0, GS], A] }); joga(e, GS); virar(e, MR, 0, alvoN(e, GB, 1)); ok(noCampo(e, 1).includes(GB), 'Urso 2/2 sobrevive a 1 de dano'); ok(virado(e, MR));
  const f = cena({ campo: [[0, MR], [1, 'Goblin Bushwhacker'], ...T(6, WA)], mao: [[0, GS], A] }); joga(f, GS); virar(f, MR, 0, alvoN(f, 'Goblin Bushwhacker', 1)); ok(!noCampo(f, 1).includes('Goblin Bushwhacker'), '1 de dano mata o 1/1');
});
prova('Gruesome Slaughter', 'criatura que não é incolor (Grizzly Bears verde, Serra Angel branca) não ganha a habilidade; criatura incolor do OPONENTE também não', () => {
  const e = cena({ campo: [[0, GB], [0, SA], [1, WE], ...T(6, WA)], mao: [[0, GS], A] }); joga(e, GS); ok(!temAtiv(e, GB), 'Urso'); ok(!temAtiv(e, SA), 'Serra'); ok(!temAtiv(e, WE), 'Wurmcoil dele');
});
prova('Gruesome Slaughter', 'vale para todas as minhas criaturas incolores (Wurmcoil e Myr Retriever oferecem a habilidade); o alvo pode ser qualquer criatura, inclusive a minha', () => {
  const e = cena({ campo: [[0, WE], [0, MR], [0, GB], ...T(6, WA)], mao: [[0, GS], A] }); joga(e, GS); ok(temAtiv(e, WE)); ok(cabe(e, MR), 'as duas'); virar(e, WE, 0, alvoN(e, GB, 0)); ok(!noCampo(e, 0).includes(GB), 'matei o meu Urso'); ok(cemit(e).includes(GB));
});
prova('Gruesome Slaughter', 'a habilidade pede {T}: Wurmcoil já virada não pode usar; e dura só até o fim do turno (no meu próximo turno sumiu)', () => {
  const e = cena({ campo: [[0, WE, { obj: { virada: true } }], [1, HG], ...T(6, WA)], mao: [[0, GS], A] }); joga(e, GS); ok(!temAtiv(e, WE), 'virada não ativa');
  const f = cena({ campo: [[0, WE], [1, HG], ...T(6, WA)], mao: [[0, GS], A] }); joga(f, GS); ok(temAtiv(f, WE)); andaAte(f, 'manutencao'); andaAte(f, 'compra'); andaAte(f, 'manutencao'); igual(f.turno.ativo, 0, 'meu turno'); andaAte(f, 'principal1'); ok(!temAtiv(f, WE), 'acabou o efeito');
});
prova('Gruesome Slaughter', 'Wurmcoil tem toque mortífero e vínculo com a vida: o dano da habilidade mata até a Serra Angel 4/4 e me dá 6 de vida (40 → 46)', () => {
  const e = cena({ campo: [[0, WE], [1, SA], ...T(6, WA)], mao: [[0, GS], A] }); joga(e, GS); virar(e, WE, 0, alvoN(e, SA, 1)); ok(cemit(e, 1).includes(SA), 'Serra morreu'); igual(vida(e, 0), 46, 'vínculo com a vida');
});
reprovada('Gruesome Slaughter', 'Gold Myr (incolor, com habilidade própria de mana) também ganha "{T}: dano igual ao poder"', 'a criatura incolor que já tem habilidade de mana (Gold Myr) não recebe a habilidade dada: depois da mágica só aparece a opção de mana, nenhum "ativar"', () => {
  const e = cena({ campo: [[0, GM], [1, GB], ...T(6, WA)], mao: [[0, GS], A] }); joga(e, GS); ok(temAtiv(e, GM), 'Gold Myr deveria ter a habilidade'); virar(e, GM, 0, alvoN(e, GB, 1)); igual(vida(e, 1), 40);
});

// ───────── Junk Jet ({1}{R}, Equipamento): ao entrar cria uma ficha Junk; {3}, sacrifique outro artefato: dobre o poder da criatura equipada até o fim do turno; Equipar {1}.
const JJ = 'Junk Jet';
const junks = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j && o.n === 'Junk');
prova('Junk Jet', 'custa {1}{R} (um mana ou sem {R} não); ao entrar cria UMA ficha Junk (artefato), e ele é Equipamento vermelho', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, JJ], A] }); ok(podeConjurar(e, JJ)); joga(e, JJ); const o = objN(e, 0, JJ); ok(tem(e, o, 'Artifact') && tem(e, o, 'Equipment')); igual(cor(e, o), 'R');
  igual(junks(e).length, 1, 'uma ficha Junk'); ok(tem(e, junks(e)[0], 'Artifact'), 'ficha artefato'); igual(junks(e, 1).length, 0, 'o oponente não ganha');
  ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, JJ], A] }), JJ), 'um mana'); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, JJ], A] }), JJ), 'sem {R}');
});
prova('Junk Jet', 'Equipar {1}: liga ao Urso sem mudar força e resistência (o Equipamento não dá bônus próprio); sem mana não é oferecido', () => {
  const e = cena({ campo: [[0, JJ], [0, GB], ...T(1, WA)], mao: [A] }); virar(e, JJ, 0, alvoN(e, GB, 0)); igual(objN(e, 0, JJ).anexo?.id, objN(e, 0, GB).id); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  const f = cena({ campo: [[0, JJ], [0, GB]], mao: [A] }); ok(semOferta(f, JJ), 'sem mana');
});
/** as habilidades de Junk Jet oferecidas agora, pelo número k (0 = dobrar o poder, 1 = equipar) */
const ofertasJJ = (e: any) => { e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === JJ).map((o: any) => o.k); };
const equipaJJ = (e: any, alvo: string) => { const k = ofertasJJ(e).indexOf(1); ok(k >= 0, 'equipar oferecido'); virar(e, JJ, k, alvoN(e, alvo, 0)); };
const dobraJJ = (e: any, sacrifica: string) => { ok(ofertasJJ(e).includes(0), 'dobrar oferecido'); virar(e, JJ, 0, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === sacrifica)); };
prova('Junk Jet', '{3}, sacrifique outro artefato: dobra o poder da criatura equipada até o fim do turno (Urso 2/2 → 4/2) e volta ao normal no fim do turno', () => {
  const e = cena({ campo: [[0, JJ], [0, GB], [0, 'Sol Ring'], ...T(4, WA)], mao: [A] }); equipaJJ(e, GB); dobraJJ(e, 'Sol Ring');
  igual(pt(e, objN(e, 0, GB)), [4, 2], 'dobrou'); ok(cemit(e).includes('Sol Ring'), 'sacrificou o Sol Ring'); ok(noCampo(e, 0).includes(JJ), 'o Equipamento fica');
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno');
});
prova('Junk Jet', 'dobrar duas vezes no mesmo turno: Urso 2 → 4 → 8 de poder (dois artefatos sacrificados); Hill Giant 3 → 6', () => {
  const e = cena({ campo: [[0, JJ], [0, GB], [0, 'Sol Ring'], [0, 'Mind Stone'], ...T(7, WA)], mao: [A] }); equipaJJ(e, GB); dobraJJ(e, 'Sol Ring'); igual(M.poder(e, objN(e, 0, GB)), 4); dobraJJ(e, 'Mind Stone'); igual(M.poder(e, objN(e, 0, GB)), 8, 'dobrou de novo');
  const f = cena({ campo: [[0, JJ], [0, HG], [0, 'Sol Ring'], ...T(5, WA)], mao: [A] }); equipaJJ(f, HG); dobraJJ(f, 'Sol Ring'); igual(pt(f, objN(f, 0, HG)), [6, 3]);
});
prova('Junk Jet', 'só sacrifica OUTRO artefato: com o Junk Jet como único artefato a opção de dobrar não é oferecida (sobra só equipar); sem {3} também não', () => {
  const e = cena({ campo: [[0, JJ], [0, GB], ...T(4, WA)], mao: [A] }); igual(ofertasJJ(e), [1], 'só equipar');
  const f = cena({ campo: [[0, JJ], [0, GB], [0, 'Ornithopter'], ...T(2, WA)], mao: [A] }); ok(!ofertasJJ(f).includes(0), 'com 2 manas não paga {3}');
  const g = cena({ campo: [[0, JJ], [0, GB], [0, 'Ornithopter'], ...T(3, WA)], mao: [A] }); ok(ofertasJJ(g).includes(0), 'com 3 manas + outro artefato sim');
});
prova('Junk Jet', 'sem criatura equipada, dobrar não faz nada além de custar: o Urso solto continua 2/2; a ficha Junk criada ao entrar serve de artefato sacrificado', () => {
  const e = cena({ campo: [[0, MT], [0, GB], ...T(4, WA)], mao: [[0, JJ], A] }); joga(e, JJ); igual(junks(e).length, 1); ok(ofertasJJ(e).includes(0), 'dobrar oferecido (a Junk é o outro artefato)');
  virar(e, JJ, 0, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Junk')); igual(junks(e).length, 0, 'Junk sacrificada'); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(noCampo(e, 0).includes(JJ));
});
// a ficha Junk ({T}, sacrifique: exile o topo e posso jogar neste turno; só como feitiço) é a habilidade que o texto da carta descreve
reprovada('Junk Jet', 'a ficha Junk criada: {T}, sacrifique: exila o topo do grimório e posso jogar a carta neste turno (Urso do topo, pago com {1}{G})', 'a ficha Junk existe mas a habilidade dela não é oferecida (o motor só cria a ficha; efeitos.ts diz que o op da Junk não existe)', () => {
  const e = cena({ campo: [[0, MT], [0, FO], [0, FO], [0, FO]], mao: [[0, JJ], A] }); grimTopo(e, GB); joga(e, JJ); const j = junks(e)[0]; ok(j, 'ficha');
  e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Junk'), 'a ficha Junk oferece a habilidade'); ativa(e, 'Junk', 0); resolveTudo(e, jogar); ok(noCampo(e, 0).includes(GB), 'Urso jogado do topo'); ok(junks(e).length === 0, 'ficha sacrificada');
});

// ───────── Zof Consumption // Zof Bloodbog (cartão de duas faces): feitiço {4}{B}{B}: cada oponente perde 4 de vida e eu ganho 4; ou terreno que entra virado e dá {B}.
const ZC = 'Zof Consumption';
const terrenoFace = (e: any, n: string, face: number | undefined) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === face); resolveTudo(e); return e.objs[e.campo[e.campo.length - 1]]; };
prova('Zof Consumption', 'custa {4}{B}{B} (cinco manas ou um só {B} não bastam): o oponente perde 4 e eu ganho 4 (40/40 → 36 e 44); vai ao cemitério', () => {
  const e = cena({ campo: [...T(2, SW), ...T(4, WA)], mao: [[0, ZC], A] }); ok(podeConjurar(e, ZC)); joga(e, ZC); igual(vida(e, 1), 36); igual(vida(e, 0), 44); ok(cemit(e).includes(ZC));
  ok(!podeConjurar(cena({ campo: [...T(2, SW), ...T(3, WA)], mao: [[0, ZC], A] }), ZC), 'cinco manas'); ok(!podeConjurar(cena({ campo: [...T(1, SW), ...T(5, WA)], mao: [[0, ZC], A] }), ZC), 'um só {B}');
});
prova('Zof Consumption', 'com três jogadores: CADA oponente perde 4 (os dois) e eu ganho só 4 (uma vez)', () => {
  const e = cena({ jogs: 3, campo: [...T(2, SW), ...T(4, WA)], mao: [[0, ZC], A] }); joga(e, ZC); igual(vida(e, 1), 36); igual(vida(e, 2), 36); igual(vida(e, 0), 44, 'ganhei 4, não 8');
});
prova('Zof Consumption', 'é feitiço: só na minha principal com pilha vazia (não aparece no turno do oponente)', () => {
  const e = cena({ campo: [...T(2, SW), ...T(4, WA)], mao: [[0, ZC], A], passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); ok(!M.opcoesPrioridade(e, 0).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === ZC), 'no turno dele não');
});
prova('Zof Consumption', 'o outro lado, Zof Bloodbog: terreno que entra virado e dá {B} depois de desvirar; contra como jogada de terreno', () => {
  const e = cena({ mao: [[0, ZC], A] }); const o = terrenoFace(e, ZC, 0); ok(o.virada, 'entra virado'); ok(tem(e, o, 'Land'), 'é terreno'); ok(!tem(e, o, 'Sorcery')); ok(!temMana(pacotes(e, o), 'B'), 'virado não dá');
  ok(!naMaoN(e).includes(ZC), 'saiu da mão'); igual(vida(e, 1), 40, 'nenhum dreno: não foi conjurada');
  o.virada = false; const p = pacotes(e, o); ok(temMana(p, 'B'), '{B}'); ok(!temMana(p, 'C'), 'só B'); igual(noCampo(e, 0).length, 1);
});

// ───────── Connive // Concoct (carta dividida): Connive {2}{U/B}{U/B}: ganhe o controle da criatura alvo com poder 2 ou menos (permanente); Concoct {3}{U}{B}: vigie 3, depois devolva ao campo uma criatura do meu cemitério.
const CN = 'Connive';
const formas = (e: any, n: string) => { e.perg = null; M.avancar(e); return (e.perg?.ops || []).filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n).map((o: any) => o.face); };
const usa = (e: any, n: string, face: any, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && (face === undefined || o.face === face)); resolveTudo(e, f); };
prova('Connive', 'metade Connive custa {2}{U/B}{U/B}: dois manas de Island ou Swamp (híbrido) + 2 quaisquer; sem U/B (só Wastes) não; é feitiço', () => {
  const e = cena({ campo: [...T(2, IS), ...T(2, WA), [1, GB]], mao: [[0, CN], A] }); ok(formas(e, CN).includes('esq'), 'oferece a metade esquerda');
  const f = cena({ campo: [...T(1, IS), ...T(1, SW), ...T(2, WA), [1, GB]], mao: [[0, CN], A] }); ok(formas(f, CN).includes('esq'), 'um U e um B também'); const g = cena({ campo: [...T(2, SW), ...T(2, WA), [1, GB]], mao: [[0, CN], A] }); ok(formas(g, CN).includes('esq'), 'dois B');
  ok(!formas(cena({ campo: [...T(4, WA), [1, GB]], mao: [[0, CN], A] }), CN).includes('esq'), 'sem U/B'); ok(!formas(cena({ campo: [...T(1, IS), ...T(2, WA), [1, GB]], mao: [[0, CN], A] }), CN).includes('esq'), 'um U/B só');
  ok(!formas(cena({ campo: [...T(2, IS), ...T(1, WA), [1, GB]], mao: [[0, CN], A] }), CN).includes('esq'), 'três manas');
});
prova('Connive', 'ganha o controle da criatura alvo com poder 2 ou menos (Grizzly Bears do oponente passa a ser minha) e a mágica vai ao cemitério', () => {
  const e = cena({ campo: [...T(2, IS), ...T(2, WA), [1, GB]], mao: [[0, CN], A] }); usa(e, CN, 'esq', alvoN(e, GB, 1)); ok(noCampo(e, 0).includes(GB), 'agora é meu'); ok(!noCampo(e, 1).includes(GB)); ok(cemit(e).includes(CN));
});
prova('Connive', 'o controle é permanente: continua meu no turno seguinte (sem "até o fim do turno")', () => {
  const e = cena({ campo: [...T(2, IS), ...T(2, WA), [1, GB]], mao: [[0, CN], A] }); usa(e, CN, 'esq', alvoN(e, GB, 1)); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); ok(noCampo(e, 0).includes(GB), 'ainda meu'); ok(!noCampo(e, 1).includes(GB));
});
prova('Connive', 'só mira poder 2 ou menos: Hill Giant (3) e Serra Angel (4) não são alvos; Urso (2) e Goblin 1/1 sim; com só Hill Giant na mesa o alvo não existe', () => {
  const e = cena({ campo: [...T(2, IS), ...T(2, WA), [1, HG], [1, SA], [1, GB], [1, 'Goblin Bushwhacker']], mao: [[0, CN], A] }); const vistos: string[] = [];
  usa(e, CN, 'esq', (p: any) => { if (p.tipo === 'alvo') { for (const o of p.ops) if (o.o !== undefined) vistos.push(e.objs[o.o].n); return alvoN(e, 'Goblin Bushwhacker', 1)(p); } return -1; });
  ok(vistos.includes(GB) && vistos.includes('Goblin Bushwhacker'), 'alvos válidos: ' + vistos); ok(!vistos.includes(HG) && !vistos.includes(SA), 'poder maior não: ' + vistos); ok(noCampo(e, 0).includes('Goblin Bushwhacker'));
  const f = cena({ campo: [...T(2, IS), ...T(2, WA), [1, HG]], mao: [[0, CN], A] }); f.perg = null; M.avancar(f); ok(!formas(f, CN).includes('esq'), 'sem alvo válido a metade não é conjurável (ou não tem alvo)');
});
prova('Connive', 'qualquer controlador vale: a minha própria Grizzly Bears 2/2 também é alvo válido (e continua minha)', () => {
  const e = cena({ campo: [...T(2, IS), ...T(2, WA), [0, GB]], mao: [[0, CN], A] }); usa(e, CN, 'esq', alvoN(e, GB, 0)); ok(noCampo(e, 0).includes(GB), 'continua minha'); ok(cemit(e).includes(CN));
});
prova('Connive', 'metade Concoct custa {3}{U}{B}: precisa de U e B (Island + Swamp + 3); só dois U não paga; vigia 3 e devolve a criatura do meu cemitério ao campo', () => {
  const e = cena({ campo: [...T(1, IS), ...T(1, SW), ...T(3, WA)], mao: [[0, CN], A] }); noCemit(e, HG); ok(formas(e, CN).includes(0), 'Concoct oferecida'); const vig: any[] = []; usa(e, CN, 0, (p: any) => { if (p.tipo === 'vigia' || p.tipo === 'vigiar') vig.push(p); return -1; });
  ok(noCampo(e, 0).includes(HG), 'Hill Giant voltou'); ok(!cemit(e).includes(HG)); ok(cemit(e).includes(CN), 'a mágica no cemitério');
  ok(!formas(cena({ campo: [...T(2, IS), ...T(3, WA)], mao: [[0, CN], A] }), CN).includes(0), 'sem {B}'); ok(!formas(cena({ campo: [...T(1, IS), ...T(1, SW), ...T(2, WA)], mao: [[0, CN], A] }), CN).includes(0), 'quatro manas');
});
prova('Connive', 'Concoct: a vigilância vem ANTES do retorno: a Serra Angel do topo vai ao cemitério pela vigilância e volta ao campo no mesmo feitiço; vigia olha exatamente 3', () => {
  const e = cena({ campo: [...T(1, IS), ...T(1, SW), ...T(3, WA)], mao: [[0, CN], A] }); topo(e, SA); const tipos: string[] = [];
  usa(e, CN, 0, (p: any) => { tipos.push(p.tipo + ':' + p.ops.map((o: any) => o.a).join('/')); if (p.tipo === 'vigiar') return p.ops.findIndex((o: any) => o.a === 'cemiterio'); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === SA); });
  ok(noCampo(e, 0).includes(SA), 'Serra voltou do cemitério: ' + tipos.join(' | ')); ok(!cemit(e).includes(SA)); igual(tipos.filter(t => t.startsWith('vigiar')).length, 3, 'três cartas vigiadas'); igual(cemit(e).filter(n => n === WA).length, 2, 'as duas Wastes vigiadas foram ao cemitério');
});
prova('Connive', 'Concoct sem criatura no cemitério (nem vigiada) só vigia: nada entra; criatura do cemitério do OPONENTE não serve', () => {
  const e = cena({ campo: [...T(1, IS), ...T(1, SW), ...T(3, WA)], mao: [[0, CN], A] }); noCemit(e, HG, 1); const c0 = noCampo(e, 0).length; usa(e, CN, 0); igual(noCampo(e, 0).length, c0, 'nada entrou'); ok(cemit(e, 1).includes(HG), 'a dele fica'); ok(!noCampo(e, 1).includes(HG));
});

// ───────── Ob Nixilis of the Black Oath ({3}{B}{B}, lealdade 3): +2 cada oponente perde 1 e eu ganho o que perderam; −2 ficha Demônio 5/5 preta com voar, perco 2; −8 emblema ({1}{B}, sacrifique uma criatura: ganho X de vida e compro X, X = poder dela); pode ser comandante.
const ON = 'Ob Nixilis of the Black Oath';
prova('Ob Nixilis of the Black Oath', 'conjura por {3}{B}{B} (quatro manas ou um só {B} não bastam), é Planeswalker lendário com lealdade 3', () => {
  const e = cena({ campo: [...T(2, SW), ...T(3, WA)], mao: [[0, ON], A] }); ok(podeConjurar(e, ON)); joga(e, ON); ok(tem(e, objN(e, 0, ON), 'Planeswalker') && tem(e, objN(e, 0, ON), 'Legendary')); igual(lo(e, ON), 3);
  ok(!podeConjurar(cena({ campo: [...T(2, SW), ...T(2, WA)], mao: [[0, ON], A] }), ON), 'quatro manas'); ok(!podeConjurar(cena({ campo: [...T(1, SW), ...T(4, WA)], mao: [[0, ON], A] }), ON), 'um só {B}');
});
prova('Ob Nixilis of the Black Oath', '+2: o oponente perde 1 e eu ganho 1 (40 → 39 e 41); lealdade 5', () => {
  const e = cena({ campo: [pw(ON, 3)], mao: [A] }); usaPW(e, ON, 0); igual(vida(e, 1), 39); igual(vida(e, 0), 41); igual(lo(e, ON), 5);
});
prova('Ob Nixilis of the Black Oath', '+2 com três jogadores: cada oponente perde 1 e eu ganho 2 (a soma do que perderam)', () => {
  const e = cena({ jogs: 3, campo: [pw(ON, 3)], mao: [A] }); usaPW(e, ON, 0); igual(vida(e, 1), 39); igual(vida(e, 2), 39); igual(vida(e, 0), 42, 'ganhei o total perdido');
});
prova('Ob Nixilis of the Black Oath', '−2: ficha Demônio 5/5 preta com voar; eu perco 2 de vida; lealdade 1', () => {
  const e = cena({ campo: [pw(ON, 3)], mao: [A] }); usaPW(e, ON, 1); const d = ficha(e, 'Demon'); igual(d.length, 1); igual(pt(e, d[0]), [5, 5]); igual(cor(e, d[0]), 'B'); ok(kw(e, d[0], 'voar')); ok(tem(e, d[0], 'Creature')); igual(vida(e, 0), 38); igual(lo(e, ON), 1);
});
prova('Ob Nixilis of the Black Oath', '−2 com lealdade 2 o mata (lealdade 0): ainda cria o Demônio; com lealdade 1 não é oferecido', () => {
  const e = cena({ campo: [pw(ON, 2)], mao: [A] }); usaPW(e, ON, 1); ok(!noCampo(e, 0).includes(ON), 'morreu'); igual(ficha(e, 'Demon').length, 1, 'o Demônio veio mesmo assim');
  const f = cena({ campo: [pw(ON, 1)], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === ON).length, 1, 'só o +2');
});
prova('Ob Nixilis of the Black Oath', 'o Demônio 5/5 voador ataca no turno seguinte: 5 de dano (40 → 35) e o Hill Giant do oponente não pode bloqueá-lo', () => {
  const e = cena({ campo: [pw(ON, 3), [1, HG]], mao: [A] }); usaPW(e, ON, 1); const nome = ficha(e, 'Demon')[0].n; e.jogs[0].zonas.mao.length = 0;
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); ate(e, 'atacar'); atacaCom(e, ficha(e, 'Demon')[0]); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 35); ok(nome.length > 0);
});
prova('Ob Nixilis of the Black Oath', '−8: lealdade 0 (ele morre) e o emblema permite {1}{B}, sacrificar uma criatura: ganho X de vida e compro X cartas (Hill Giant, poder 3: +3 vida e 3 cartas)', () => {
  const e = cena({ campo: [pw(ON, 8), [0, HG], ...T(1, SW), ...T(1, WA)], mao: [A] }); usaPW(e, ON, 2); ok(!noCampo(e, 0).includes(ON), 'morreu'); ok(cemit(e).includes(ON));
  const m0 = mao(e); const v0 = vida(e, 0); e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar'), 'o emblema oferece a habilidade'); respE(e, (o: any) => o.a === 'ativar'); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === HG));
  ok(!noCampo(e, 0).includes(HG), 'sacrificou'); igual(vida(e, 0), v0 + 3); igual(mao(e), m0 + 3);
});
prova('Ob Nixilis of the Black Oath', '−8 só com lealdade 8: com 7 as habilidades oferecidas são só +2 e −2', () => {
  const e = cena({ campo: [pw(ON, 7)], mao: [A] }); e.perg = null; M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === ON).length, 2);
});
prova('Ob Nixilis of the Black Oath', 'pode ser comandante: da zona de comando é conjurado por {3}{B}{B} (quatro manas não bastam)', () => {
  const e = cena({ cmd: [ON], campo: [...T(2, SW), ...T(3, WA)], mao: [A] }); e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === ON), 'oferecido da zona de comando');
  const f = cena({ cmd: [ON], campo: [...T(2, SW), ...T(2, WA)], mao: [A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === ON), 'quatro manas não');
});

// ───────── Hexgold Halberd ({1}{R}, Equipamento): Por Mirrodin! (ao entrar, ficha Rebelde 2/2 vermelha e liga a ela); durante o MEU turno a criatura equipada tem iniciativa (first strike) e atropelar; Equipar {2}{R}.
const HX = 'Hexgold Halberd';
const turnoDele = (e: any) => { andaAte(e, 'manutencao'); andaAte(e, 'compra'); igual(e.turno.ativo, 1, 'turno dele'); };
prova('Hexgold Halberd', 'custa {1}{R} (um mana ou sem {R} não); ao entrar cria uma ficha Rebelde 2/2 vermelha e se liga a ela', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, HX], A] }); ok(podeConjurar(e, HX)); joga(e, HX); const o = objN(e, 0, HX); ok(tem(e, o, 'Artifact') && tem(e, o, 'Equipment')); igual(cor(e, o), 'R');
  const r = ficha(e, 'Rebel'); igual(r.length, 1, 'uma ficha Rebelde'); ok(tem(e, r[0], 'Creature')); igual(cor(e, r[0]), 'R'); igual(o.anexo?.id, r[0].id, 'ligada à ficha');
  ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, HX], A] }), HX), 'um mana'); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, HX], A] }), HX), 'sem {R}');
});
prova('Hexgold Halberd', 'a ficha Rebelde equipada é 2/2 (a Alabarda não dá força) com iniciativa e atropelar no meu turno', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, HX], A] }); joga(e, HX); const r = ficha(e, 'Rebel')[0]; igual(pt(e, r), [2, 2]); ok(kw(e, r, 'primeiroAtaque'), 'iniciativa'); ok(kw(e, r, 'atropelar'), 'atropelar');
});
prova('Hexgold Halberd', 'só durante o MEU turno: no turno do oponente a equipada perde iniciativa e atropelar, e volta no meu seguinte', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, HX], A] }); joga(e, HX); const id = ficha(e, 'Rebel')[0].id; turnoDele(e); const r = e.objs[id]; ok(!kw(e, r, 'primeiroAtaque'), 'sem iniciativa no turno dele'); ok(!kw(e, r, 'atropelar'), 'sem atropelar no turno dele');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); ok(kw(e, e.objs[id], 'primeiroAtaque') && kw(e, e.objs[id], 'atropelar'), 'no meu turno de novo');
});
prova('Hexgold Halberd', 'a criatura NÃO equipada nunca tem as palavras-chave (Urso 2/2 comum); Equipar {2}{R}: Urso passa a ter e a ficha perde', () => {
  const e = cena({ campo: [[0, HX], [0, GB], ...T(1, MT), ...T(2, WA)], mao: [A] }); ok(!kw(e, objN(e, 0, GB), 'primeiroAtaque') && !kw(e, objN(e, 0, GB), 'atropelar'));
  virar(e, HX, 0, alvoN(e, GB, 0)); ok(kw(e, objN(e, 0, GB), 'primeiroAtaque') && kw(e, objN(e, 0, GB), 'atropelar')); igual(pt(e, objN(e, 0, GB)), [2, 2], 'sem bônus de força');
  const f = cena({ campo: [[0, HX], [0, GB], ...T(3, WA)], mao: [A] }); ok(semOferta(f, HX), 'sem {R} não equipa'); const g = cena({ campo: [[0, HX], [0, GB], ...T(1, MT), ...T(1, WA)], mao: [A] }); ok(semOferta(g, HX), 'dois manas não');
});
prova('Hexgold Halberd', 'reequipar tira da ficha Rebelde: ela volta a não ter iniciativa e atropelar', () => {
  const e = cena({ campo: [...T(3, MT), ...T(2, WA), [0, GB]], mao: [[0, HX], A] }); joga(e, HX); const id = ficha(e, 'Rebel')[0].id; virar(e, HX, 0, alvoN(e, GB, 0)); ok(!kw(e, e.objs[id], 'primeiroAtaque'), 'ficha perdeu'); ok(kw(e, objN(e, 0, GB), 'primeiroAtaque'), 'Urso ganhou');
});
prova('Hexgold Halberd', 'em combate no meu turno a equipada com iniciativa mata o bloqueador sem tomar dano: Urso equipado 2/2 contra Goblin Bushwhacker 1/1 bloqueando (a iniciativa o mata antes)', () => {
  const e = cena({ campo: [[0, HX], [0, GB], [1, 'Goblin Bushwhacker'], ...T(1, MT), ...T(2, WA)], mao: [A] }); virar(e, HX, 0, alvoN(e, GB, 0)); e.jogs[0].zonas.mao.length = 0; ataca(e, [GB], bloqueia); ok(cemit(e, 1).includes('Goblin Bushwhacker'), 'bloqueador morreu'); ok(noCampo(e, 0).includes(GB), 'Urso sobreviveu');
  const f = cena({ campo: [[0, HX], [0, GB], [1, HG], ...T(1, MT), ...T(2, WA)], mao: [A] }); virar(f, HX, 0, alvoN(f, GB, 0)); f.jogs[0].zonas.mao.length = 0; ataca(f, [GB], bloqueia); igual(vida(f, 1), 40 - 0, 'Hill Giant 3/3 bloqueia: atropelar com 2 de poder não passa'); ok(cemit(f, 0).includes(GB), 'o Urso morre');
});

// ───────── Hawkeye's Bow ({R}, Equipamento): +1/+0 e alcance; sempre que a criatura equipada ficar virada, causa 1 de dano a cada oponente; Equipar {1}.
const HB = "Hawkeye's Bow";
prova("Hawkeye's Bow", 'custa {R} (Wastes não paga); Equipar {1}: Urso 2/2 vira 3/2 com alcance; sem equipar nada', () => {
  const e = cena({ campo: [[0, MT]], mao: [[0, HB], A] }); ok(podeConjurar(e, HB)); joga(e, HB); ok(tem(e, objN(e, 0, HB), 'Equipment') && tem(e, objN(e, 0, HB), 'Artifact')); igual(cor(e, objN(e, 0, HB)), 'R'); ok(!podeConjurar(cena({ campo: [[0, WA]], mao: [[0, HB], A] }), HB), 'sem {R}');
  const f = cena({ campo: [[0, HB], [0, GB], [0, WA]], mao: [A] }); ok(!kw(f, objN(f, 0, GB), 'alcance')); virar(f, HB, 0, alvoN(f, GB, 0)); igual(pt(f, objN(f, 0, GB)), [3, 2]); ok(kw(f, objN(f, 0, GB), 'alcance')); igual(objN(f, 0, HB).anexo?.id, objN(f, 0, GB).id);
});
prova("Hawkeye's Bow", 'ao atacar a equipada vira → 1 de dano ao oponente, além do combate (Urso 3/2: 1 + 3 = 4; 40 → 36)', () => {
  const e = cena({ campo: [[0, HB], [0, GB], [0, WA]], mao: [A] }); virar(e, HB, 0, alvoN(e, GB, 0)); e.jogs[0].zonas.mao.length = 0; ataca(e, [GB]); igual(vida(e, 1), 36);
});
prova("Hawkeye's Bow", 'vigilância não vira o atacante → sem dano: Serra Angel equipada ataca 5 de poder (40 → 35)', () => {
  const e = cena({ campo: [[0, HB], [0, SA], [0, WA]], mao: [A] }); virar(e, HB, 0, alvoN(e, SA, 0)); e.jogs[0].zonas.mao.length = 0; ataca(e, [SA]); igual(vida(e, 1), 35, 'só o combate (5), sem gatilho');
});
prova("Hawkeye's Bow", 'qualquer jeito de virar dispara: Gold Myr equipado virado para mana causa 1 de dano; criatura que não é a equipada virando não dispara', () => {
  const e = cena({ campo: [[0, HB], [0, GM], [0, GB], [0, WA]], mao: [A] }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === WA); virar(e, HB, 0, alvoN(e, GM, 0)); igual(vida(e, 1), 40); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === GM); resolveTudo(e); igual(vida(e, 1), 39, 'virou para mana: 1 de dano');
  const f = cena({ campo: [[0, HB], [0, GM], [0, GB], [0, WA]], mao: [A] }); f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'mana' && f.objs[o.id].n === WA); virar(f, HB, 0, alvoN(f, GB, 0)); f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'mana' && f.objs[o.id].n === GM); resolveTudo(f); igual(vida(f, 1), 40, 'o Myr não estava equipado');
});
prova("Hawkeye's Bow", 'já virada (não "fica" virada outra vez): a equipada que entra virada ou continua virada não dispara; equipar numa criatura JÁ virada não causa dano', () => {
  const e = cena({ campo: [[0, HB], [0, GB, { obj: { virada: true } }], [0, WA]], mao: [A] }); virar(e, HB, 0, alvoN(e, GB, 0)); igual(vida(e, 1), 40, 'já estava virada: nada');
});
prova("Hawkeye's Bow", 'com três jogadores o dano vai a CADA oponente (1 em cada)', () => {
  const e = cena({ jogs: 3, campo: [[0, HB], [0, GB], [0, WA]], mao: [A] }); virar(e, HB, 0, alvoN(e, GB, 0)); e.jogs[0].zonas.mao.length = 0; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 2), 39, 'o jogador 2 levou 1 do gatilho'); igual(vida(e, 1), 36, 'o atacado: 1 + 3');
});
reprovada("Hawkeye's Bow", 'alcance: o Hill Giant 4/3 (3+1) equipado bloqueia a Serra Angel do oponente que ataca voando', 'o alcance dado pelo Equipamento aparece em temKw mas a regra de bloqueio não o usa: Hill Giant equipado não é oferecido como bloqueador da Serra Angel voadora (Giant Spider, com alcance impresso, é)', () => {
  const e = cena({ campo: [[0, HB], [0, HG], [1, SA], [0, WA]], mao: [A] }); virar(e, HB, 0, alvoN(e, HG, 0)); ok(kw(e, objN(e, 0, HG), 'alcance'));
  e.jogs[0].zonas.mao.length = 0; andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); ate(e, 'atacar'); respE(e, (o: any) => o.a === 'atacar' && e.objs[o.id].n === SA && o.jog === 0); fecha(e, 'atacar');
  let bloqueou = false; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { const k = p.ops.findIndex((o: any) => o.a !== 'pronto' && o.a !== 'passar'); bloqueou = k >= 0; return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); ok(bloqueou, 'o Gigante com alcance foi oferecido como bloqueador'); igual(vida(e, 0), 40, 'sem dano em mim');
});

// ───────── Koth of the Hammer ({2}{R}{R}, lealdade 3): +1 desvire a Montanha alvo, ela vira Elemental vermelho 4/4 criatura até o fim do turno (continua terreno); −2 adicione {R} por Montanha que controlo; −5 emblema: minhas Montanhas têm "{T}: 1 de dano a qualquer alvo".
const KH = 'Koth of the Hammer';
prova('Koth of the Hammer', 'conjura por {2}{R}{R} (três manas ou um só {R} não bastam) e entra com lealdade 3', () => {
  const e = cena({ campo: [...T(2, MT), ...T(2, WA)], mao: [[0, KH], A] }); ok(podeConjurar(e, KH)); joga(e, KH); ok(tem(e, objN(e, 0, KH), 'Planeswalker') && tem(e, objN(e, 0, KH), 'Legendary')); igual(lo(e, KH), 3);
  ok(!podeConjurar(cena({ campo: [...T(2, MT), ...T(1, WA)], mao: [[0, KH], A] }), KH), 'três manas'); ok(!podeConjurar(cena({ campo: [...T(1, MT), ...T(3, WA)], mao: [[0, KH], A] }), KH), 'um só {R}');
});
prova('Koth of the Hammer', '+1: desvira a Montanha alvo (estava virada) e ela vira Elemental vermelho 4/4 criatura, ainda terreno Montanha; lealdade 4', () => {
  const e = cena({ campo: [pw(KH, 3), [0, MT, { obj: { virada: true } }]], mao: [A] }); usaPW(e, KH, 0, alvoN(e, MT, 0)); const m = objN(e, 0, MT); igual(lo(e, KH), 4); ok(!m.virada, 'desvirou'); igual(pt(e, m), [4, 4]);
  ok(M.temTipo(e, m, 'Creature') && M.temTipo(e, m, 'Land'), 'criatura e terreno'); ok(tem(e, m, 'Elemental') && tem(e, m, 'Mountain')); igual(cor(e, m), 'R');
});
prova('Koth of the Hammer', 'só mira Montanha: Forest e Wastes não são alvos; a Montanha do oponente também é válida (vira Elemental 4/4)', () => {
  const e = cena({ campo: [pw(KH, 3), [0, MT], [0, MT], [0, FO], [0, WA]], mao: [A] }); const vistos: string[] = []; usaPW(e, KH, 0, (p: any) => { if (p.tipo === 'alvo') { for (const o of p.ops) if (o.o !== undefined) vistos.push(e.objs[o.o].n); return alvoN(e, MT, 0)(p); } return -1; });
  ok(vistos.includes(MT) && !vistos.includes(FO) && !vistos.includes(WA), 'só Montanha: ' + vistos); ok(M.temTipo(e, objN(e, 0, MT), 'Creature'));
  const f = cena({ campo: [pw(KH, 3), [1, MT]], mao: [A] }); usaPW(f, KH, 0, alvoN(f, MT, 1)); ok(M.temTipo(f, objN(f, 1, MT), 'Creature'), 'a Montanha do oponente também vira Elemental'); igual(pt(f, objN(f, 1, MT)), [4, 4]);
});
prova('Koth of the Hammer', 'a Montanha animada ataca com 4 de dano (40 → 36); depois do fim do turno volta a ser só terreno', () => {
  const e = cena({ campo: [pw(KH, 3), [0, MT]], mao: [A] }); usaPW(e, KH, 0, alvoN(e, MT, 0)); e.jogs[0].zonas.mao.length = 0; ataca(e, ['Mountain']); igual(vida(e, 1), 36); ok(virado(e, MT), 'virou ao atacar');
  andaAte(e, 'manutencao'); ok(!M.temTipo(e, objN(e, 0, MT), 'Creature'), 'não é mais criatura'); ok(M.temTipo(e, objN(e, 0, MT), 'Land')); igual(cor(e, objN(e, 0, MT)), '', 'sem cor de novo');
});
prova('Koth of the Hammer', '−2: adiciona {R} por Montanha que controlo (3 Montanhas viradas → {R}{R}{R}: pago três Lightning Bolt); lealdade 1', () => {
  const t = (n: number) => [...Array(n)].map(() => [0, MT, { obj: { virada: true } }]);
  const e = cena({ campo: [pw(KH, 3), ...t(3), [0, FO]], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); usaPW(e, KH, 1); igual(lo(e, KH), 1);
  joga(e, 'Lightning Bolt', alvoJog(1)); joga(e, 'Lightning Bolt', alvoJog(1)); igual(vida(e, 1), 34, 'duas Bolts de graça (R de Koth)');
  const f = cena({ campo: [pw(KH, 3), ...t(3), [0, FO]], mao: [[0, 'Lightning Bolt'], A] }); usaPW(f, KH, 1); joga(f, 'Lightning Bolt', alvoJog(1)); igual(vida(f, 1), 37);
});
prova('Koth of the Hammer', '−2 conta só MINHAS Montanhas e só Montanhas: com 2 Montanhas minhas, 1 Forest e 3 Montanhas do oponente dá {R}{R} (duas Bolt, a terceira não)', () => {
  const t = (n: number) => [...Array(n)].map(() => [0, MT, { obj: { virada: true } }]);
  const e = cena({ campo: [pw(KH, 3), ...t(2), [0, FO, { obj: { virada: true } }], [1, MT], [1, MT], [1, MT]], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); usaPW(e, KH, 1); joga(e, 'Lightning Bolt', alvoJog(1)); joga(e, 'Lightning Bolt', alvoJog(1)); igual(vida(e, 1), 34);
  ok(!podeConjurar(e, 'Lightning Bolt'), 'sem mais mana: só duas');
});
prova('Koth of the Hammer', '−5: lealdade 0 (Koth morre) e o emblema dá "{T}: 1 de dano a qualquer alvo" às minhas Montanhas: virar uma causa 1 no oponente; no Forest não', () => {
  const e = cena({ campo: [pw(KH, 5), [0, MT], [0, FO]], mao: [A] }); usaPW(e, KH, 2); ok(!noCampo(e, 0).includes(KH), 'morreu'); ok(cemit(e).includes(KH));
  virar(e, MT, 0, alvoJog(1)); igual(vida(e, 1), 39); ok(virado(e, MT)); ok(semOferta(e, FO), 'Forest não tem a habilidade');
});
prova('Koth of the Hammer', 'o emblema vale para toda Montanha minha, inclusive as que entrarem depois, e mira criatura também (Urso 2/2 com duas Montanhas: 2 de dano); Montanha do oponente não ganha', () => {
  const e = cena({ campo: [pw(KH, 5), [0, MT], [0, MT], [1, GB], [1, MT]], mao: [A] }); usaPW(e, KH, 2); virar(e, MT, 0, alvoN(e, GB, 1)); virar(e, MT, 0, alvoN(e, GB, 1)); ok(!noCampo(e, 1).includes(GB), 'Urso morreu com 2 de dano'); ok(!objN(e, 1, MT).virada, 'a Montanha dele intacta');
  const g = cena({ campo: [pw(KH, 5), [1, MT]], mao: [A] }); usaPW(g, KH, 2); g.perg = null; M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === MT && g.objs[o.id].ctrl === 1), 'a do oponente não tem');
});
prova('Koth of the Hammer', 'lealdade: com 1 só o +1; com 2 o +1 e o −2; com 5 as três; só uma por turno', () => {
  const n = (c: number) => { const e = cena({ campo: [pw(KH, c), [0, MT]], mao: [A] }); e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === KH).length; };
  igual(n(1), 1); igual(n(2), 2); igual(n(5), 3);
  const e = cena({ campo: [pw(KH, 5), [0, MT]], mao: [A] }); usaPW(e, KH, 0, alvoN(e, MT, 0)); ok(semOferta(e, KH), 'só uma por turno');
});
