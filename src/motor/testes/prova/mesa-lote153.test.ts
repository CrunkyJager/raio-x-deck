// src/motor/testes/prova/mesa-lote153.test.ts — T69 lote 153: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Prodigal Pyromancer a Saltcrusted Steppe).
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
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaAgora = (e: any, n: string, j = 0) => M.opcoesPrioridade(e, j).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n);
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const semOferta = (e: any, n: string) => !ofertaAtiv(e, n);
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', SR = 'Sol Ring', BO = 'Lightning Bolt', EM = 'Elvish Mystic';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const xEsc = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n || o.x === n || o.n === n) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const noCem = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const escolhe = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === n);
const busca1 = (p: any) => p.tipo === 'buscar' ? (p.ops.length > 1 ? 1 : 0) : -1;
const mana = (e: any, j = 0) => JSON.stringify(e.jogs[j].reserva ?? e.jogs[j].mana ?? null);
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const lo = (e: any, n: string, j = 0) => (objN(e, j, n).marc as any)?.loyalty;
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const forte = (e: any) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; };
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const terrenoFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); return e.objs[e.campo[e.campo.length - 1]]; };
const tripula = (e: any, nome: string, ...quem: string[]) => { e.perg = null; M.avancar(e); ativa(e, nome, 0); resolveTudo(e, (p: any) => p.tipo === 'tripular' || p.tipo === 'custo' ? p.ops.findIndex((o: any) => quem.includes(e.objs[o.id]?.n)) : -1); };
const cav = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar') : -1;
const nenhum = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const ativas = (e: any, n: string) => M.opcoesPrioridade(e, 0).filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length;
const noFinal = (e: any) => { andaAte(e, 'final'); if (!e.perg) M.avancar(e); resolveTudo(e); };
const VN = 'Vampire Nighthawk';
const IH = 'Mother of Runes', DR = 'Dark Ritual';
const AO = 'Ajani, Outland Chaperone';
const sobraPassar = (e: any) => { for (let g = 0; e.perg && g < 30 && e.pilha.length; g++) respE(e, (o: any) => o.a === 'passar'); };
const vivo = (e: any, n: string, j = 0) => noCampo(e, j).includes(n);
const marcas = (e: any, n: string, t: string, j = 0) => ((objN(e, j, n).marc as any)?.[t]) || 0;

// ───────── Prodigal Pyromancer: {2}{R} Humano Mago 1/1; {T}: 1 de dano a qualquer alvo.
const PP = 'Prodigal Pyromancer';
prova('Prodigal Pyromancer', '{2}{R} criatura Humano Mago 1/1 (sem {R} não conjura)', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, PP], A] }); ok(podeConjurar(e, PP), 'conjura'); joga(e, PP); const o = objN(e, 0, PP);
  ok(tem(e, o, 'Creature') && tem(e, o, 'Human') && tem(e, o, 'Wizard'), 'tipos'); igual(pt(e, o), [1, 1]);
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, PP], A] }), PP), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(1, WA)], mao: [[0, PP], A] }), PP), 'com 2 terrenos não');
});
prova('Prodigal Pyromancer', '{T}: 1 de dano a qualquer alvo — jogador (oponente 40 → 39 e eu mesmo), criatura (Urso 2/2 fica com 1 de dano), planeswalker (lealdade −1)', () => {
  const e = cena({ campo: [[0, PP]], mao: [A] }); virar(e, PP, 0, alvoJ(1)); igual(vida(e, 1), 39, 'oponente −1'); ok(virado(e, PP), 'virou');
  const f = cena({ campo: [[0, PP]], mao: [A] }); virar(f, PP, 0, alvoJ(0)); igual(vida(f, 0), 39, 'eu −1');
  const g = cena({ campo: [[0, PP], [1, GB]], mao: [A] }); virar(g, PP, 0, alvoN(g, GB, 1)); igual(objN(g, 1, GB).dano, 1, 'Urso levou 1'); ok(vivo(g, GB, 1), 'Urso vive (2/2)');
  const h = cena({ campo: [[0, PP], [1, 'Elvish Mystic']], mao: [A] }); virar(h, PP, 0, alvoN(h, 'Elvish Mystic', 1)); ok(cemit(h, 1).includes('Elvish Mystic'), '1/1 morre');
  const k = cena({ campo: [[0, PP], [1, AO, { obj: { marc: { loyalty: 3 } } }]], mao: [A] }); virar(k, PP, 0, alvoN(k, AO, 1)); igual(lo(k, AO, 1), 2, 'planeswalker −1 de lealdade');
});
prova('Prodigal Pyromancer', 'tem que virar: com a criatura virada ou enjoada (recém-chegada) não há ativação; só uma vez por turno', () => {
  ok(semOferta(cena({ campo: [[0, PP, { virada: true }]], mao: [A] }), PP), 'virada: não');
  ok(semOferta(cena({ campo: [[0, PP, { obj: { doente: true } }]], mao: [A] }), PP), 'enjoada: o {T} não pode');
  const e = cena({ campo: [[0, PP]], mao: [A] }); virar(e, PP, 0, alvoJ(1)); ok(semOferta(e, PP), 'não há segunda ativação no turno'); igual(vida(e, 1), 39);
});
prova('Prodigal Pyromancer', 'depois de desvirar no turno seguinte pode atirar de novo (dois turnos: 40 → 38)', () => {
  const e = cena({ campo: [[0, PP]], mao: [A] }); virar(e, PP, 0, alvoJ(1)); igual(vida(e, 1), 39); objN(e, 0, PP).virada = false; virar(e, PP, 0, alvoJ(1)); igual(vida(e, 1), 38);
});

// ───────── Starlit Sanctum: terreno; {T}: {C}; {W},{T}, sacrifique um Clérigo: ganhe vida = resistência dele; {B},{T}, sacrifique um Clérigo: jogador alvo perde vida = poder dele.
const SS = 'Starlit Sanctum', CLE = 'Mother of Runes';
prova('Starlit Sanctum', '{T}: {C} (paga só genérico: Ornithopter-like {1} sim, {W} não); virado não produz', () => {
  ok(tem(cena({ campo: [[0, SS]], mao: [A] }), objN(cena({ campo: [[0, SS]], mao: [A] }), 0, SS), 'Land'), 'terreno');
  ok(podeConjurar(cena({ campo: [[0, SS], [0, FO]], mao: [[0, GB], A] }), GB), 'C + G paga o Urso'); ok(!podeConjurar(cena({ campo: [[0, SS]], mao: [[0, IH], A] }), IH), 'não dá {W}'); ok(!podeConjurar(cena({ campo: [[0, SS]], mao: [[0, DR], A] }), DR), 'não dá {B}');
  ok(!podeConjurar(cena({ campo: [[0, SS, { virada: true }], [0, FO]], mao: [[0, GB], A] }), GB), 'virado não paga');
});
prova('Starlit Sanctum', '{W},{T}, sacrifica um Clérigo: ganha vida igual à RESISTÊNCIA dele (Leonin Abunas 2/5 → +5, não +2); o Clérigo vai ao cemitério e o terreno vira', () => {
  const LA = 'Leonin Abunas'; const e = cena({ campo: [[0, SS], [0, PL], [0, LA]], mao: [A] }); const v = vida(e, 0);
  virar(e, SS, 0); igual(vida(e, 0), v + 5, 'vida = resistência 5'); ok(!vivo(e, LA), 'sacrificado'); ok(cemit(e).includes(LA)); ok(objN(e, 0, SS).virada, 'terreno virou'); igual(vida(e, 1), 40, 'oponente intacto');
  const f = cena({ campo: [[0, SS], [0, PL], [0, 'Mother of Runes']], mao: [A] }); virar(f, SS, 0); igual(vida(f, 0), 41, 'Mother 1/1 → +1');
});
prova('Starlit Sanctum', '{B},{T}, sacrifica um Clérigo: o jogador alvo perde vida igual ao PODER (Leonin Abunas 2/5 → 2, não 5); serve em mim e no oponente', () => {
  const LA = 'Leonin Abunas'; const e = cena({ campo: [[0, SS], [0, SW], [0, LA]], mao: [A] }); virar(e, SS, 0, alvoJ(1)); igual(vida(e, 1), 38, 'oponente perde 2'); igual(vida(e, 0), 40, 'eu intacto'); ok(!vivo(e, LA), 'sacrificado'); ok(cemit(e).includes(LA));
  const f = cena({ campo: [[0, SS], [0, SW], [0, 'Marauding Blight-Priest']], mao: [A] }); virar(f, SS, 0, alvoJ(0)); igual(vida(f, 0), 37, 'em mim: poder 3');
});
prova('Starlit Sanctum', 'as habilidades de sacrifício exigem Clérigo (Urso não serve) e a cor certa: {W} sem Plains e {B} sem Swamp não são oferecidas; terreno virado também não', () => {
  const LA = 'Leonin Abunas'; igual(ativas(cena({ campo: [[0, SS], [0, PL], [0, GB]], mao: [A] }), SS), 0, 'sem Clérigo nenhuma');
  igual(ativas(cena({ campo: [[0, SS], [0, LA]], mao: [A] }), SS), 0, 'sem {W}/{B}'); igual(ativas(cena({ campo: [[0, SS], [0, FO], [0, LA]], mao: [A] }), SS), 0, 'Forest não paga');
  igual(ativas(cena({ campo: [[0, SS], [0, PL], [0, LA]], mao: [A] }), SS), 1, 'só a de {W}');
  igual(ativas(cena({ campo: [[0, SS], [0, PL], [0, SW], [0, LA]], mao: [A] }), SS), 2, 'as duas');
  igual(ativas(cena({ campo: [[0, SS, { virada: true }], [0, PL], [0, LA]], mao: [A] }), SS), 0, 'virado');
});

// ───────── Case of the Shattered Pact: {2} Encantamento Caso; ao entrar busque um terreno básico (revele, mão, embaralhe). Para resolver: cinco cores entre minhas permanentes (na etapa final). Resolvido: no início do combate no meu turno, criatura alvo minha ganha voar, golpe duplo e vigilância até o fim do turno.
const CP = 'Case of the Shattered Pact', CINCO = ['Serra Angel', 'Merfolk Looter', 'Vampire Nighthawk', 'Hill Giant', 'Llanowar Elves'];
const caso = (e: any) => objN(e, 0, CP);
const buscaN = (e: any, n: string) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar' && e.objs[o.id].n === n) : -1;
const oferecidas = (e: any, vis: string[]) => (p: any) => { if (p.tipo === 'buscar') for (const o of p.ops) if (o.a === 'buscar') vis.push(e.objs[o.id].n); return -1; };
const inicioCombate = (e: any, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo !== 'atacar' && g < 60; g++) { const p = e.perg; if (p.tipo === 'acao') { M.responder(e, p.ops.findIndex((o: any) => o.a === 'passar')); continue; } const k = f(p); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p)); } };
prova('Case of the Shattered Pact', '{2} Encantamento — Caso (não é criatura); sem os dois genéricos não conjura', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, CP], A] }); ok(podeConjurar(e, CP)); joga(e, CP); ok(tem(e, caso(e), 'Enchantment') && tem(e, caso(e), 'Case') && !tem(e, caso(e), 'Creature'), 'Encantamento Caso');
  ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, CP], A] }), CP), 'um terreno não');
});
prova('Case of the Shattered Pact', 'ao entrar: busca um terreno BÁSICO e põe na mão, embaralha (grimório −1, mão +1); terreno não básico (Starlit Sanctum) não é oferecido; Forest escolhido vai à mão', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, CP], A] }); e.por(0, FO, { zona: 'grimorio' }); e.por(0, SS, { zona: 'grimorio' }); const g0 = grim(e), h0 = mao(e); const vis: string[] = [];
  e.perg = null; M.avancar(e); conj(e, CP); resolveTudo(e, (p: any) => { oferecidas(e, vis)(p); return buscaN(e, FO)(p); }); ok(naMaoN(e).includes(FO), 'Forest na mão'); igual(grim(e), g0 - 1, 'grimório −1'); igual(mao(e), h0 - 1 + 1, 'Caso saiu, Forest entrou');
  ok(vis.includes(FO) && !vis.includes(SS), 'só básicos oferecidos: ' + vis.filter((n, i) => vis.indexOf(n) === i)); ok(vivo(e, CP), 'o Caso ficou no campo');
});
prova('Case of the Shattered Pact', 'para resolver: cinco cores entre minhas permanentes na minha etapa final — com cinco resolve, com quatro não', () => {
  for (const n of [5, 4]) { const e = cena({ campo: [[0, CP], ...CINCO.slice(0, n).map(c => [0, c])], mao: [A] }); const o = caso(e); andaAte(e, 'final', sim); M.avancar(e); resolveTudo(e, sim); igual(o.solved === o.ts, n === 5, n + ' cores'); }
});
prova('Case of the Shattered Pact', 'o Caso conta só as cores das minhas permanentes: cinco cores só do OPONENTE não resolvem; o próprio Caso (incolor) não ajuda', () => {
  const e = cena({ campo: [[0, CP], [0, CINCO[0]], [0, CINCO[1]], [0, CINCO[2]], [0, CINCO[3]], [1, CINCO[4]]], mao: [A] }); const o = caso(e); andaAte(e, 'final', sim); M.avancar(e); resolveTudo(e, sim); ok(o.solved !== o.ts, 'quarta cor, a quinta é do oponente: não resolve');
});
prova('Case of the Shattered Pact', 'resolvido: no início do combate no meu turno a criatura alvo ganha voar, golpe duplo e vigilância até o fim do turno (Hill Giant 3/3 bate 6 no ar, sem virar)', () => {
  const e = cena({ campo: [[0, CP], [0, HG]], mao: [A] }); caso(e).solved = caso(e).ts; forte(e);
  inicioCombate(e, alvoN(e, HG, 0)); const g = objN(e, 0, HG); ok(kw(e, g, 'voar') && kw(e, g, 'golpeDuplo') && kw(e, g, 'vigilancia'), 'voar, golpe duplo e vigilância');
  atacaCom(e, g); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 34, '3 × 2'); ok(!objN(e, 0, HG).virada, 'vigilância: não virou');
});
prova('Case of the Shattered Pact', 'não resolvido, o início do combate não dá nada; resolvido, só vale no MEU turno e só uma criatura minha (a do oponente não é alvo)', () => {
  const e = cena({ campo: [[0, CP], [0, HG]], mao: [A] }); forte(e); inicioCombate(e); ok(!kw(e, objN(e, 0, HG), 'voar') && !kw(e, objN(e, 0, HG), 'golpeDuplo'), 'sem resolver: nada');
  const f = cena({ campo: [[0, CP], [0, HG], [1, GB]], mao: [A] }); caso(f).solved = caso(f).ts; forte(f); let alvos: string[] = [];
  inicioCombate(f, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n); return alvoN(f, HG, 0)(p); }); ok(alvos.every(n => n === HG), 'só a minha é alvo'); ok(kw(f, objN(f, 0, HG), 'voar'), 'a minha ganhou'); ok(!kw(f, objN(f, 1, GB), 'voar'), 'a do oponente não ganhou');
});

// ───────── Jace, Ingenious Mind-Mage: {4}{U}{U} PW lendário, lealdade 5; +1: compre uma carta; +1: desvire todas as minhas criaturas; −9: ganhe o controle de até três criaturas alvo (sem prazo).
const JM = 'Jace, Ingenious Mind-Mage';
prova('Jace, Ingenious Mind-Mage', '{4}{U}{U} Jace lendário, lealdade 5; sem {U}{U} (só um {U}) ou com cinco terrenos não conjura', () => {
  const e = cena({ campo: [[0, IS], [0, IS], ...T(4, WA)], mao: [[0, JM], A] }); ok(podeConjurar(e, JM)); joga(e, JM); ok(tem(e, objN(e, 0, JM), 'Planeswalker') && tem(e, objN(e, 0, JM), 'Jace') && tem(e, objN(e, 0, JM), 'Legendary')); igual(lo(e, JM), 5, 'lealdade 5');
  ok(!podeConjurar(cena({ campo: [[0, IS], ...T(5, WA)], mao: [[0, JM], A] }), JM), 'um só {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, IS], ...T(3, WA)], mao: [[0, JM], A] }), JM), 'cinco terrenos');
});
prova('Jace, Ingenious Mind-Mage', '+1: compre uma carta (lealdade 6, mão +1, grimório −1); só um uso por turno', () => {
  const e = cena({ campo: [pw(JM, 5)], mao: [A] }); const m0 = mao(e), g0 = grim(e); usaPW(e, JM, 0); igual(lo(e, JM), 6); igual(mao(e), m0 + 1, 'comprou 1'); igual(grim(e), g0 - 1); ok(semOferta(e, JM), 'não há segunda ativação de PW no turno');
});
prova('Jace, Ingenious Mind-Mage', '+1: desvire todas as criaturas que eu controlo (as do oponente e os não-criatura continuam virados)', () => {
  const e = cena({ campo: [pw(JM, 5), [0, GB, { virada: true }], [0, HG, { virada: true }], [1, SA, { virada: true }], [0, SR, { virada: true }]], mao: [A] }); usaPW(e, JM, 1); igual(lo(e, JM), 6);
  ok(!virado(e, GB) && !virado(e, HG), 'minhas criaturas desviraram'); ok(virado(e, SA, 1), 'a do oponente continua virada'); ok(virado(e, SR), 'Sol Ring (não é criatura) continua virado');
});
prova('Jace, Ingenious Mind-Mage', '−9 só com lealdade 9: com 5 só os dois +1 são oferecidos; com 9 ganho o controle de até três criaturas alvo para sempre e Jace vai ao cemitério', () => {
  igual(ativas(cena({ campo: [pw(JM, 5), [1, SA]], mao: [A] }), JM), 2, 'só os +1 com lealdade 5'); igual(ativas(cena({ campo: [pw(JM, 8), [1, SA]], mao: [A] }), JM), 2, 'com 8 ainda não');
  const e = cena({ campo: [pw(JM, 9), [1, SA], [1, HG], [1, GB], [1, VN]], mao: [A] }); let k = 0; usaPW(e, JM, 2, (p: any) => { if (p.tipo !== 'alvo') return -1; const i = p.ops.findIndex((o: any) => o.o !== undefined && [SA, HG, GB].includes(e.objs[o.o].n) && e.objs[o.o].ctrl === 1); if (i >= 0 && k++ < 9) return i; return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.a === 'passar'); });
  ok(!vivo(e, JM), 'Jace foi ao cemitério (lealdade 0)'); ok(cemit(e).includes(JM));
  const meus = noCampo(e, 0), dele = noCampo(e, 1); ok(meus.includes(SA) && meus.includes(HG) && meus.includes(GB), 'três roubadas: ' + meus); ok(dele.includes(VN) && dele.length === 1, 'a quarta ficou com ele');
  e.turno.ativo = 0; andaAte(e, 'manutencao'); ok(noCampo(e, 0).includes(SA), 'o controle não acaba no fim do turno');
});
prova('Jace, Ingenious Mind-Mage', '−9 "até três": escolhendo só uma das duas criaturas do oponente, só ela muda de dono', () => {
  const e = cena({ campo: [pw(JM, 9), [1, SA], [1, HG]], mao: [A] }); let k = 0; usaPW(e, JM, 2, (p: any) => { if (p.tipo !== 'alvo') return -1; if (k++ === 0) return alvoN(e, SA, 1)(p); return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.a === 'passar'); });
  ok(vivo(e, SA, 0), 'Serra Angel agora é minha'); ok(vivo(e, HG, 1), 'Hill Giant segue com ele'); ok(!vivo(e, JM), 'Jace morreu pelo −9');
});

// ───────── Centaur Garden: terreno; {T}: {G} e 1 de dano em você; Limiar — {G},{T}, sacrifique: criatura alvo +3/+3 até o fim do turno; só com sete ou mais cartas no meu cemitério.
const CG = 'Centaur Garden';
const enche7 = (e: any, n: number) => { for (let i = 0; i < n; i++) e.por(0, WA, { zona: 'cemiterio' }); };
prova('Centaur Garden', '{T}: {G} e 1 de dano em mim: paga Grizzly Bears ({1}{G}) com Wastes e custa 1 de vida (40 → 39); não produz {R}; virado não produz', () => {
  const e = cena({ campo: [[0, CG], [0, WA]], mao: [[0, GB], A] }); ok(tem(e, objN(e, 0, CG), 'Land'), 'terreno'); ok(podeConjurar(e, GB), 'paga {G}'); joga(e, GB); ok(vivo(e, GB), 'Urso entrou'); igual(vida(e, 0), 39, '1 de dano em mim'); ok(objN(e, 0, CG).virada, 'virou');
  ok(!podeConjurar(cena({ campo: [[0, CG]], mao: [[0, BO], A] }), BO), 'não dá {R}'); ok(!podeConjurar(cena({ campo: [[0, CG, { virada: true }], [0, WA]], mao: [[0, GB], A] }), GB), 'virado');
});
prova('Centaur Garden', 'Limiar: com 7 cartas no cemitério, {G},{T}, sacrifica: criatura alvo +3/+3 até o fim do turno (Urso 2/2 → 5/5); o terreno vai ao cemitério; o bônus acaba no fim do turno', () => {
  const e = cena({ campo: [[0, CG], [0, FO], [0, GB]], mao: [A] }); enche7(e, 7); const c0 = cemit(e).length; virar(e, CG, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [5, 5], '+3/+3'); ok(!vivo(e, CG), 'sacrificado'); ok(cemit(e).includes(CG)); igual(cemit(e).length, c0 + 1);
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou');
});
prova('Centaur Garden', 'Limiar: serve em criatura do oponente também; com 6 cartas no cemitério a habilidade não é oferecida; sem {G} extra (Wastes) também não; o Garden não paga o próprio {G} (ele se sacrifica: precisa de outro terreno)', () => {
  const e = cena({ campo: [[0, CG], [0, FO], [1, HG]], mao: [A] }); enche7(e, 7); virar(e, CG, 0, alvoN(e, HG, 1)); igual(pt(e, objN(e, 1, HG)), [6, 6], 'Hill Giant 3/3 → 6/6');
  const f = cena({ campo: [[0, CG], [0, FO], [0, GB]], mao: [A] }); enche7(f, 6); igual(ativas(f, CG), 0, 'seis cartas: não');
  const g = cena({ campo: [[0, CG], [0, WA], [0, GB]], mao: [A] }); enche7(g, 7); igual(ativas(g, CG), 0, 'Wastes não paga {G}');
  const h = cena({ campo: [[0, CG], [0, GB]], mao: [A] }); enche7(h, 7); igual(ativas(h, CG), 0, 'sozinho: o {G} não vem do próprio Garden (ele precisa virar para o custo)');
});

// ───────── Royal Talon Fighter Jet: {X}{W}{W} Veículo artefato 1/1 voar; entra com X marcadores +1/+1; quando entra ou ataca, crie fichas Soldado 1/1 brancas = marcadores +1/+1 nele. Tripular 2.
const RJ = 'Royal Talon Fighter Jet';
const soldados = (e: any, j = 0) => fichas(e, j).filter((o: any) => tem(e, o, 'Soldier'));
prova('Royal Talon Fighter Jet', 'X=2 ({2}{W}{W} = 4 terrenos): entra com 2 marcadores +1/+1 (3/3 voando, Veículo), e cria 2 Soldados 1/1 brancos ao entrar', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...T(2, WA)], mao: [[0, RJ], A] }); ok(podeConjurar(e, RJ)); e.perg = null; M.avancar(e); conj(e, RJ); resolveTudo(e, xEsc(2)); const j = objN(e, 0, RJ);
  ok(tem(e, j, 'Artifact') && tem(e, j, 'Vehicle') && !tem(e, j, 'Creature'), 'Veículo'); igual(marcas(e, RJ, '+1/+1'), 2, 'dois marcadores'); igual(pt(e, j), [3, 3]); ok(kw(e, j, 'voar'), 'voa'); const s = soldados(e); igual(s.length, 2, 'dois Soldados');
  for (const x of s) { igual(pt(e, x), [1, 1]); ok(cor(e, x) === 'W', 'branco'); }
});
prova('Royal Talon Fighter Jet', 'X=0 ({W}{W}): sem marcadores (1/1) e nenhum Soldado; sem {W}{W} (um só Plains) não conjura', () => {
  const e = cena({ campo: [[0, PL], [0, PL]], mao: [[0, RJ], A] }); e.perg = null; M.avancar(e); conj(e, RJ); resolveTudo(e, xEsc(0)); ok(vivo(e, RJ)); igual(marcas(e, RJ, '+1/+1'), 0); igual(pt(e, objN(e, 0, RJ)), [1, 1]); igual(soldados(e).length, 0, 'nenhum Soldado');
  ok(!podeConjurar(cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, RJ], A] }), RJ), 'um só {W}');
});
prova('Royal Talon Fighter Jet', 'X=3 maior: 3 marcadores → 4/4 e 3 Soldados (X vale pelos terrenos: {3}{W}{W} = 5)', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...T(3, WA)], mao: [[0, RJ], A] }); e.perg = null; M.avancar(e); conj(e, RJ); resolveTudo(e, xEsc(3)); igual(marcas(e, RJ, '+1/+1'), 3); igual(pt(e, objN(e, 0, RJ)), [4, 4]); igual(soldados(e).length, 3);
});
prova('Royal Talon Fighter Jet', 'Tripular 2: Urso (2) tripula sozinho; um Soldado 1/1 sozinho não; dois Soldados juntos sim; vira criatura 1/1+marcadores com voar até o fim do turno', () => {
  const e = cena({ campo: [[0, RJ, { obj: { marc: { '+1/+1': 2 } } }], [0, GB]], mao: [A] }); ok(!tem(e, objN(e, 0, RJ), 'Creature')); tripula(e, RJ, GB); ok(tem(e, objN(e, 0, RJ), 'Creature'), 'tripulado'); igual(pt(e, objN(e, 0, RJ)), [3, 3]);
  const f = cena({ campo: [[0, RJ, { obj: { marc: { '+1/+1': 2 } } }], [0, 'Wastes']], mao: [A] }); f.perg = null; M.avancar(f); igual(ativas(f, RJ), 0, 'sem criatura nenhuma: nem é oferecido');
  const g = cena({ campo: [[0, RJ], [0, EM]], mao: [A] }); igual(ativas(g, RJ), 0, 'Elvish Mystic (poder 1) sozinho não paga tripular 2');
  const h = cena({ campo: [[0, RJ], [0, EM], [0, 'Llanowar Elves']], mao: [A] }); tripula(h, RJ, EM, 'Llanowar Elves'); ok(tem(h, objN(h, 0, RJ), 'Creature'), 'dois de poder 1 tripulam');
});
prova('Royal Talon Fighter Jet', 'quando ataca: cria Soldados = marcadores +1/+1 (2 marcadores → 2 fichas) e bate 3 no ar', () => {
  const e = cena({ campo: [[0, RJ, { obj: { marc: { '+1/+1': 2 } } }], [0, GB]], mao: [A] }); tripula(e, RJ, GB); forte(e); igual(soldados(e).length, 0, 'ainda sem Soldados');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, RJ)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(soldados(e).length, 2, 'dois Soldados ao atacar'); igual(vida(e, 1), 37, '3 de dano');
});

// ───────── Davriel, Rogue Shadowmage: {2}{B} PW lendário, lealdade 3; no início da manutenção de cada oponente, se ele tem uma ou nenhuma carta na mão, 2 de dano nele; −1: jogador alvo descarta uma carta.
const DV = 'Davriel, Rogue Shadowmage';
const manutOp = (e: any) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); };
prova('Davriel, Rogue Shadowmage', '{2}{B} Davriel lendário com lealdade 3 (sem {B} não conjura)', () => {
  const e = cena({ campo: [[0, SW], ...T(2, WA)], mao: [[0, DV], A] }); ok(podeConjurar(e, DV)); joga(e, DV); const o = objN(e, 0, DV); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Davriel') && tem(e, o, 'Legendary')); igual(lo(e, DV), 3, 'lealdade 3');
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, DV], A] }), DV), 'sem {B}');
});
prova('Davriel, Rogue Shadowmage', '−1: o jogador alvo descarta uma carta (oponente com Urso e Hill Giant na mão fica com uma; eu mesmo também posso ser o alvo); lealdade 2', () => {
  const e = cena({ campo: [pw(DV, 3)], mao: [A] }); e.jogs[1].zonas.mao.length = 0; const m = e.por(1, GB, { zona: 'mao' }); e.por(1, HG, { zona: 'mao' }); void m; const h0 = e.jogs[1].zonas.mao.length;
  usaPW(e, DV, 0, alvoJ(1)); igual(lo(e, DV), 2, 'lealdade 2'); igual(e.jogs[1].zonas.mao.length, h0 - 1, 'ele descartou uma'); igual(e.jogs[1].zonas.cemiterio.length, 1, 'no cemitério dele');
  const f = cena({ campo: [pw(DV, 3)], mao: [[0, GB], A] }); const m0 = mao(f); usaPW(f, DV, 0, alvoJ(0)); igual(mao(f), m0 - 1, 'eu descartei'); igual(cemit(f).length, 1);
});
prova('Davriel, Rogue Shadowmage', '−1 com a mão vazia do alvo: nada a descartar, sem erro', () => {
  const e = cena({ campo: [pw(DV, 3)], mao: [A] }); e.jogs[1].zonas.mao.length = 0; usaPW(e, DV, 0, alvoJ(1)); igual(lo(e, DV), 2); igual(e.jogs[1].zonas.cemiterio.length, 0);
});
prova('Davriel, Rogue Shadowmage', 'manutenção do OPONENTE com 0 ou 1 carta na mão: 2 de dano nele (40 → 38); com 2 ou mais cartas: nada', () => {
  const e = cena({ campo: [[0, DV, { obj: { marc: { loyalty: 3 } } }]], mao: [A] }); e.jogs[1].zonas.mao.length = 0; manutOp(e); igual(vida(e, 1), 38, 'zero cartas: 2 de dano');
  const f = cena({ campo: [[0, DV, { obj: { marc: { loyalty: 3 } } }]], mao: [A] }); f.jogs[1].zonas.mao.length = 0; f.por(1, GB, { zona: 'mao' }); manutOp(f); igual(vida(f, 1), 38, 'uma carta: 2 de dano');
  const g = cena({ campo: [[0, DV, { obj: { marc: { loyalty: 3 } } }]], mao: [A] }); g.jogs[1].zonas.mao.length = 0; g.por(1, GB, { zona: 'mao' }); g.por(1, HG, { zona: 'mao' }); manutOp(g); igual(vida(g, 1), 40, 'duas cartas: nada');
});
prova('Davriel, Rogue Shadowmage', 'a manutenção que conta é a do oponente: na minha manutenção não levo dano nem com a mão vazia, e sem Davriel o oponente não toma nada', () => {
  const e = cena({ campo: [[0, DV, { obj: { marc: { loyalty: 3 } } }]], mao: [A] }); e.jogs[1].zonas.mao.length = 0; e.jogs[0].zonas.mao.length = 0; andaAte(e, 'manutencao'); andaAte(e, 'compra'); igual(vida(e, 1), 38, 'a dele: 2'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'minha manutenção'); andaAte(e, 'compra'); igual(vida(e, 0), 40, 'eu não levo');
  const f = cena({ campo: [], mao: [A] }); f.jogs[1].zonas.mao.length = 0; manutOp(f); igual(vida(f, 1), 40, 'sem Davriel nada');
});

// ───────── Hard-Won Jitte: {1}{R} Equipamento; a criatura equipada tem golpe duplo; Equipar {2}.
const HJ = 'Hard-Won Jitte';
prova('Hard-Won Jitte', '{1}{R} Equipamento artefato (sem {R} não conjura)', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, HJ], A] }); ok(podeConjurar(e, HJ)); joga(e, HJ); ok(tem(e, objN(e, 0, HJ), 'Equipment') && tem(e, objN(e, 0, HJ), 'Artifact')); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, HJ], A] }), HJ), 'sem {R}');
});
prova('Hard-Won Jitte', 'Equipar {2}: a equipada ganha golpe duplo (a outra não); atacando sem bloqueio o Hill Giant 3/3 causa 6; sem equipar causa 3', () => {
  const e = cena({ campo: [[0, HJ], [0, HG], [0, GB], ...T(2, WA)], mao: [A] }); virar(e, HJ, 0, alvoN(e, HG, 0)); igual(objN(e, 0, HJ).anexo?.id, objN(e, 0, HG).id, 'anexada'); ok(kw(e, objN(e, 0, HG), 'golpeDuplo'), 'golpe duplo'); ok(!kw(e, objN(e, 0, GB), 'golpeDuplo'));
  forte(e); ataca(e, [HG]); igual(vida(e, 1), 34, '3 × 2 = 6');
  const f = cena({ campo: [[0, HJ], [0, HG]], mao: [A] }); forte(f); ataca(f, [HG]); igual(vida(f, 1), 37, 'sem equipar: 3');
});
prova('Hard-Won Jitte', 'Equipar custa {2}: com um só terreno não é oferecido; só criatura minha é alvo (a do oponente não); trocar de criatura tira o golpe duplo da antiga', () => {
  igual(ativas(cena({ campo: [[0, HJ], [0, HG], ...T(1, WA)], mao: [A] }), HJ), 0, 'um terreno não equipa');
  const f = cena({ campo: [[0, HJ], [0, GB], [0, SA], [1, HG], ...T(2, WA)], mao: [A] }); f.perg = null; M.avancar(f); ativa(f, HJ, 0); igual(f.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n).sort(), [GB, SA], 'só as minhas');
  const e = cena({ campo: [[0, HJ], [0, GB], [0, HG], ...T(4, WA)], mao: [A] }); virar(e, HJ, 0, alvoN(e, GB, 0)); virar(e, HJ, 0, alvoN(e, HG, 0)); ok(!kw(e, objN(e, 0, GB), 'golpeDuplo'), 'Urso perdeu'); ok(kw(e, objN(e, 0, HG), 'golpeDuplo'), 'Giant ganhou');
});
prova('Hard-Won Jitte', 'golpe duplo em combate: Hill Giant 3/3 equipado atacando, bloqueado por Urso 2/2: o Urso morre no primeiro golpe e o Giant não leva dano; sem o Jitte o Giant leva 2', () => {
  const bloqueia = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1;
  for (const eq of [true, false]) {
    const e = cena({ campo: [[0, HJ], [0, HG], [1, GB], ...T(2, WA)], mao: [A] }); if (eq) virar(e, HJ, 0, alvoN(e, HG, 0)); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => bloqueia(p) >= 0 ? bloqueia(p) : semBloqueio()(p));
    ok(cemit(e, 1).includes(GB), 'Urso morreu'); igual(objN(e, 0, HG).dano || 0, eq ? 0 : 2, eq ? 'primeiro golpe mata antes: sem dano' : 'sem golpe duplo o Giant leva 2'); igual(vida(e, 1), 40, 'bloqueado: nada passa');
  }
});

// ───────── Looming Spires: terreno; entra virado; ao entrar, criatura alvo ganha +1/+1 e iniciativa de ataque (primeiro ataque) até o fim do turno; {T}: {R}.
const LS = 'Looming Spires';
const entraTerr = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
prova('Looming Spires', 'jogado da mão: entra virado e dá +1/+1 e ataque primeiro à criatura alvo até o fim do turno (Urso 2/2 → 3/3); no fim do turno o efeito acaba', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, LS], A] }); entraTerr(e, LS, alvoN(e, GB)); ok(objN(e, 0, LS).virada, 'entrou virado'); igual(pt(e, objN(e, 0, GB)), [3, 3], '+1/+1'); ok(kw(e, objN(e, 0, GB), 'primeiroAtaque'), 'primeiro ataque');
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou'); ok(!kw(e, objN(e, 0, GB), 'primeiroAtaque'));
});
prova('Looming Spires', 'o alvo pode ser criatura do oponente também; terreno virado ao entrar não produz {R} no mesmo turno, mas desvirado ({T}: {R}) paga Lightning Bolt', () => {
  const e = cena({ campo: [[1, HG]], mao: [[0, LS], A] }); entraTerr(e, LS, alvoN(e, HG, 1)); igual(pt(e, objN(e, 1, HG)), [4, 4], 'Hill Giant do oponente 4/4');
  const f = cena({ campo: [[0, LS, { virada: true }]], mao: [[0, BO], A] }); ok(!podeConjurar(f, BO), 'virado não paga'); const g = cena({ campo: [[0, LS]], mao: [[0, BO], A] }); ok(podeConjurar(g, BO), 'desvirado paga {R}'); ok(tem(g, objN(g, 0, LS), 'Land'));
  ok(!podeConjurar(cena({ campo: [[0, LS]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'só {R}');
});
prova('Looming Spires', 'sem criatura nenhuma no campo o gatilho não tem alvo: o terreno entra virado e nada acontece', () => {
  const e = cena({ campo: [], mao: [[0, LS], A] }); entraTerr(e, LS); ok(vivo(e, LS) && objN(e, 0, LS).virada, 'entrou virado, sem erro');
});

// ───────── Sandstone Bridge: terreno; entra virado; ao entrar, criatura alvo ganha +1/+1 e vigilância até o fim do turno; {T}: {W}.
const SB = 'Sandstone Bridge';
prova('Sandstone Bridge', 'entra virado e dá +1/+1 e vigilância à criatura alvo (Urso 3/3 com vigilância: ataca e não vira); acaba no fim do turno', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, SB], A] }); entraTerr(e, SB, alvoN(e, GB)); ok(objN(e, 0, SB).virada, 'entrou virado'); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(kw(e, objN(e, 0, GB), 'vigilancia'));
  forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 37, 'bateu 3'); ok(!objN(e, 0, GB).virada, 'vigilância: não virou');
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou'); ok(!kw(e, objN(e, 0, GB), 'vigilancia'));
});
prova('Sandstone Bridge', '{T}: {W}: paga Mother of Runes ({W}); não paga {R}; virado não produz; alvo pode ser do oponente', () => {
  ok(podeConjurar(cena({ campo: [[0, SB]], mao: [[0, IH], A] }), IH), '{W}'); ok(!podeConjurar(cena({ campo: [[0, SB]], mao: [[0, BO], A] }), BO), 'não {R}'); ok(!podeConjurar(cena({ campo: [[0, SB, { virada: true }]], mao: [[0, IH], A] }), IH), 'virado');
  const e = cena({ campo: [[1, SA]], mao: [[0, SB], A] }); entraTerr(e, SB, alvoN(e, SA, 1)); ok(kw(e, objN(e, 1, SA), 'vigilancia')); igual(pt(e, objN(e, 1, SA)), [5, 5]);
});

// ───────── Ghitu Encampment: terreno; entra virado; {T}: {R}; {1}{R}: vira uma criatura Guerreiro vermelha 2/1 com ataque primeiro até o fim do turno (continua sendo terreno).
const GE = 'Ghitu Encampment';
prova('Ghitu Encampment', 'entra virado; {T}: {R} (paga Lightning Bolt; não paga {W}); virado não produz', () => {
  const e = cena({ campo: [], mao: [[0, GE], A] }); entraTerr(e, GE); ok(objN(e, 0, GE).virada, 'entrou virado');
  ok(podeConjurar(cena({ campo: [[0, GE]], mao: [[0, BO], A] }), BO), '{R}'); ok(!podeConjurar(cena({ campo: [[0, GE]], mao: [[0, IH], A] }), IH), 'não {W}'); ok(!podeConjurar(cena({ campo: [[0, GE, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado');
});
prova('Ghitu Encampment', '{1}{R}: vira criatura Guerreiro vermelha 2/1 com ataque primeiro, ainda terreno, até o fim do turno', () => {
  const e = cena({ campo: [[0, GE], [0, MT], [0, WA]], mao: [A] }); ok(!tem(e, objN(e, 0, GE), 'Creature')); virar(e, GE, 0); const o = objN(e, 0, GE);
  ok(tem(e, o, 'Creature') && tem(e, o, 'Warrior') && tem(e, o, 'Land'), 'Guerreiro e ainda terreno'); igual(pt(e, o), [2, 1]); ok(cor(e, o).includes('R'), 'vermelha'); ok(kw(e, o, 'primeiroAtaque'), 'primeiro ataque');
  andaAte(e, 'manutencao'); ok(!tem(e, objN(e, 0, GE), 'Creature'), 'volta a ser só terreno'); ok(tem(e, objN(e, 0, GE), 'Land'));
});
prova('Ghitu Encampment', 'animado ataca (já estava no campo desde antes) e causa 2; o próprio Encampment paga {R} para animar a si mesmo; virado e sem outro {R} não anima; virado com outro Mountain anima', () => {
  const e = cena({ campo: [[0, GE], [0, MT], [0, WA]], mao: [A] }); virar(e, GE, 0); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GE)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 38, '2 de dano');
  igual(ativas(cena({ campo: [[0, GE], ...T(2, WA)], mao: [A] }), GE), 1, 'o próprio Encampment vira para {R} e anima a si mesmo (legal)'); igual(ativas(cena({ campo: [[0, GE, { virada: true }], ...T(2, WA)], mao: [A] }), GE), 0, 'virado e sem outra fonte de {R}: não');
  const f = cena({ campo: [[0, GE, { virada: true }], [0, MT], [0, WA]], mao: [A] }); virar(f, GE, 0); ok(tem(f, objN(f, 0, GE), 'Creature'), 'virado também anima (o custo não vira o terreno)'); ok(objN(f, 0, GE).virada, 'segue virado');
});

// ───────── Instrument of the Bards: {G} artefato lendário; na minha manutenção posso pôr um marcador de harmonia; {3}{G},{T}: busque uma criatura com VM = marcadores de harmonia, revele, mão; se for lendária, crie um Tesouro; embaralhe.
const IB = 'Instrument of the Bards', RH = 'Rhys the Redeemed';
const harm = (n: number) => [0, IB, { obj: { marc: { harmony: n } } }];
const paga = (nn: number): any[] => [[0, FO], ...T(nn, WA)];
const buscaIB = (e: any, n: string, vis: string[] = []) => (p: any) => { if (p.tipo !== 'buscar') return -1; for (const o of p.ops) if (o.a === 'buscar') vis.push(e.objs[o.id].n); return buscaN(e, n)(p); };
const tesouros = (e: any) => fichas(e).filter((o: any) => o.n === 'Treasure').length;
prova('Instrument of the Bards', '{G} artefato lendário (não criatura); sem {G} não conjura', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, IB], A] }); ok(podeConjurar(e, IB)); joga(e, IB); ok(tem(e, objN(e, 0, IB), 'Artifact') && tem(e, objN(e, 0, IB), 'Legendary') && !tem(e, objN(e, 0, IB), 'Creature')); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, IB], A] }), IB), 'sem {G}');
});
prova('Instrument of the Bards', 'na minha manutenção posso pôr um marcador de harmonia (aceitando: 0 → 1 → 2 em dois turnos meus); recusando fica igual', () => {
  const e = cena({ campo: [[0, IB]], mao: [A] }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'a manutenção dele não conta'); andaAte(e, 'compra'); igual(marcas(e, IB, 'harmony'), 0, 'na dele: nada');
  andaAte(e, 'manutencao', sim); andaAte(e, 'compra', sim); igual(e.turno.ativo, 0); igual(marcas(e, IB, 'harmony'), 1, 'aceitei: 1');
  const f = cena({ campo: [[0, IB]], mao: [A] }); andaAte(f, 'manutencao'); andaAte(f, 'compra'); andaAte(f, 'manutencao', nao); andaAte(f, 'compra', nao); igual(f.turno.ativo, 0); igual(marcas(f, IB, 'harmony'), 0, 'recusei: continua 0');
});
prova('Instrument of the Bards', '{3}{G},{T} com 2 marcadores: oferece só criaturas de VM 2 (Grizzly Bears sim; Rhys VM 1 e Hill Giant VM 3 não), põe na mão, embaralha; criatura não lendária: nenhum Tesouro; o Instrumento vira', () => {
  const e = cena({ campo: [harm(2), ...paga(3)], mao: [A] }); e.por(0, RH, { zona: 'grimorio' }); e.por(0, HG, { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' }); const g0 = grim(e), m0 = mao(e); const vis: string[] = [];
  virar(e, IB, 0, buscaIB(e, GB, vis)); ok(naMaoN(e).includes(GB), 'Urso na mão'); igual(mao(e), m0 + 1); igual(grim(e), g0 - 1); ok(vis.includes(GB) && !vis.includes(RH) && !vis.includes(HG), 'só VM 2: ' + [...new Set(vis)]); igual(tesouros(e), 0, 'não lendária: sem Tesouro'); ok(objN(e, 0, IB).virada, 'virou');
});
prova('Instrument of the Bards', 'com 1 marcador e criatura LENDÁRIA (Rhys, VM 1): vai à mão e cria um Tesouro; Urso (VM 2) não é oferecido', () => {
  const e = cena({ campo: [harm(1), ...paga(3)], mao: [A] }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, RH, { zona: 'grimorio' }); const vis: string[] = [];
  virar(e, IB, 0, buscaIB(e, RH, vis)); ok(naMaoN(e).includes(RH), 'Rhys na mão'); igual(tesouros(e), 1, 'um Tesouro'); ok(!vis.includes(GB), 'Urso fora');
});
prova('Instrument of the Bards', 'é preciso {3}{G} e virar: com 3 terrenos não é oferecido; sem {G} não; virado não; só criatura é buscada (um Sol Ring de VM 1 no grimório não vem)', () => {
  igual(ativas(cena({ campo: [harm(1), [0, FO], ...T(2, WA)], mao: [A] }), IB), 0, 'só 3 manas'); igual(ativas(cena({ campo: [harm(1), ...T(4, WA)], mao: [A] }), IB), 0, 'sem {G}');
  igual(ativas(cena({ campo: [[0, IB, { virada: true, obj: { marc: { harmony: 1 } } }], ...paga(3)], mao: [A] }), IB), 0, 'virado');
  const e = cena({ campo: [harm(1), ...paga(3)], mao: [A] }); e.por(0, SR, { zona: 'grimorio' }); const vis: string[] = []; virar(e, IB, 0, buscaIB(e, SR, vis)); ok(!naMaoN(e).includes(SR), 'Sol Ring não é criatura'); ok(!vis.includes(SR), 'nem oferecido');
});

// ───────── Veloheart Bike: {2}{G} Veículo; ao entrar, ganhe 2 de vida; {T}: um mana de qualquer cor; Tripular 2.
const VB = 'Veloheart Bike';
prova('Veloheart Bike', '{2}{G} Veículo artefato (não criatura); ao entrar ganho 2 de vida (40 → 42); sem {G} não conjura', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, VB], A] }); ok(podeConjurar(e, VB)); joga(e, VB); const o = objN(e, 0, VB); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle') && !tem(e, o, 'Creature'), 'Veículo'); igual(vida(e, 0), 42, '+2 de vida');
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, VB], A] }), VB), 'sem {G}'); igual(vida(e, 1), 40);
});
prova('Veloheart Bike', '{T}: um mana de qualquer cor: sozinha paga Lightning Bolt ({R}), Dark Ritual ({B}) e Mother of Runes ({W}); virada não paga', () => {
  ok(podeConjurar(cena({ campo: [[0, VB]], mao: [[0, BO], A] }), BO), '{R}'); ok(podeConjurar(cena({ campo: [[0, VB]], mao: [[0, DR], A] }), DR), '{B}'); ok(podeConjurar(cena({ campo: [[0, VB]], mao: [[0, IH], A] }), IH), '{W}'); ok(!podeConjurar(cena({ campo: [[0, VB, { virada: true }]], mao: [[0, BO], A] }), BO), 'virada');
});
prova('Veloheart Bike', 'Tripular 2: Urso (poder 2) tripula; Elvish Mystic (1) sozinho não; vira criatura até o fim do turno e volta a Veículo depois', () => {
  const e = cena({ campo: [[0, VB], [0, GB]], mao: [A] }); ok(!tem(e, objN(e, 0, VB), 'Creature')); tripula(e, VB, GB); ok(tem(e, objN(e, 0, VB), 'Creature'), 'tripulada'); ok(objN(e, 0, GB).virada, 'Urso virou'); andaAte(e, 'manutencao'); ok(!tem(e, objN(e, 0, VB), 'Creature'), 'voltou a Veículo');
  igual(ativas(cena({ campo: [[0, VB], [0, EM]], mao: [A] }), VB), 0, 'Mystic (poder 1) sozinho não tripula: nenhuma ativação');
});

// ───────── Arlinn, Voice of the Pack: {4}{G}{G} PW lendário, lealdade 7; cada criatura minha Lobo ou Lobisomem entra com um marcador +1/+1 adicional; −2: ficha Lobo 2/2 verde.
const AR = 'Arlinn, Voice of the Pack', AN = 'Anara, Wolvid Familiar';
prova('Arlinn, Voice of the Pack', '{4}{G}{G} Arlinn lendária, lealdade 7; sem {G}{G} (só um Forest) não conjura', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(4, WA)], mao: [[0, AR], A] }); ok(podeConjurar(e, AR)); joga(e, AR); const o = objN(e, 0, AR); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Arlinn') && tem(e, o, 'Legendary')); igual(lo(e, AR), 7, 'lealdade 7');
  ok(!podeConjurar(cena({ campo: [[0, FO], ...T(5, WA)], mao: [[0, AR], A] }), AR), 'um só {G}');
});
prova('Arlinn, Voice of the Pack', '−2: ficha Lobo verde — entra COM o marcador adicional (2/2 + 1 = 3/3, um marcador +1/+1); lealdade 5', () => {
  const e = cena({ campo: [pw(AR, 7)], mao: [A] }); usaPW(e, AR, 0); igual(lo(e, AR), 5); const k = fichas(e); igual(k.length, 1, 'uma ficha'); ok(tem(e, k[0], 'Wolf') && tem(e, k[0], 'Creature')); ok(cor(e, k[0]) === 'G', 'verde'); igual(mais1(k[0]), 1, 'um marcador'); igual(pt(e, k[0]), [3, 3]);
});
prova('Arlinn, Voice of the Pack', 'Lobo conjurado da mão (Anara 4/4) entra com o marcador (5/5); criatura que não é Lobo (Urso) não ganha; sem Arlinn Anara fica 4/4', () => {
  const e = cena({ campo: [pw(AR, 7), ...paga(3)], mao: [[0, AN], [0, GB], A] }); joga(e, AN); igual(mais1(objN(e, 0, AN)), 1, 'Anara com marcador'); igual(pt(e, objN(e, 0, AN)), [5, 5]);
  const f = cena({ campo: [pw(AR, 7), ...paga(3)], mao: [[0, GB], A] }); joga(f, GB); igual(mais1(objN(f, 0, GB)), 0, 'Urso sem marcador'); igual(pt(f, objN(f, 0, GB)), [2, 2]);
  const g = cena({ campo: paga(3), mao: [[0, AN], A] }); joga(g, AN); igual(mais1(objN(g, 0, AN)), 0, 'sem Arlinn: sem marcador'); igual(pt(g, objN(g, 0, AN)), [4, 4]);
});
prova('Arlinn, Voice of the Pack', 'com lealdade 2 o −2 é possível: Arlinn vai a 0 e ao cemitério mas a ficha Lobo fica; com lealdade 1 o −2 não é oferecido', () => {
  const e = cena({ campo: [pw(AR, 2)], mao: [A] }); usaPW(e, AR, 0); ok(!vivo(e, AR), 'lealdade 0: Arlinn morreu'); ok(cemit(e).includes(AR)); igual(fichas(e).length, 1, 'mas a ficha Lobo ficou'); igual(ativas(cena({ campo: [pw(AR, 1)], mao: [A] }), AR), 0, 'com 1 de lealdade o −2 não é oferecido');
});

// ───────── Obelisk of Grixis: {3} artefato; {T}: {U}, {B} ou {R}.
const OG = 'Obelisk of Grixis';
prova('Obelisk of Grixis', '{3} artefato (não conjura com 2 terrenos); {T}: um mana de U, B ou R — paga Opt ({U}), Dark Ritual ({B}) e Lightning Bolt ({R}); não paga {W} nem {G}; virado não produz', () => {
  ok(podeConjurar(cena({ campo: T(3, WA), mao: [[0, OG], A] }), OG)); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, OG], A] }), OG), 'com 2 não'); const e = cena({ campo: [[0, OG]], mao: [A] }); ok(tem(e, objN(e, 0, OG), 'Artifact') && !tem(e, objN(e, 0, OG), 'Creature'));
  ok(podeConjurar(cena({ campo: [[0, OG]], mao: [[0, 'Opt'], A] }), 'Opt'), '{U}'); ok(podeConjurar(cena({ campo: [[0, OG]], mao: [[0, DR], A] }), DR), '{B}'); ok(podeConjurar(cena({ campo: [[0, OG]], mao: [[0, BO], A] }), BO), '{R}');
  ok(!podeConjurar(cena({ campo: [[0, OG]], mao: [[0, IH], A] }), IH), 'não {W}'); ok(!podeConjurar(cena({ campo: [[0, OG]], mao: [[0, EM], A] }), EM), 'não {G}'); ok(!podeConjurar(cena({ campo: [[0, OG, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado');
});
prova('Obelisk of Grixis', 'produz UM mana por virada: um só Obelisk não paga Merfolk Looter ({1}{U}); Obelisk + Forest paga (o genérico sai do Forest e o {U} do Obelisk); dois Obelisks pagam; o Obelisk fica virado', () => {
  const ML = 'Merfolk Looter'; ok(!podeConjurar(cena({ campo: [[0, OG]], mao: [[0, ML], A] }), ML), 'um mana só'); ok(podeConjurar(cena({ campo: [[0, OG], [0, FO]], mao: [[0, ML], A] }), ML), 'Obelisk + Forest'); ok(podeConjurar(cena({ campo: [[0, OG], [0, OG]], mao: [[0, ML], A] }), ML), 'dois Obelisks');
  const e = cena({ campo: [[0, OG], [0, FO]], mao: [[0, ML], A] }); joga(e, ML); ok(vivo(e, ML), 'Looter entrou'); ok(objN(e, 0, OG).virada, 'Obelisk virou para pagar o {U}');
});

// ───────── Azorius Keyrune: {3} artefato; {T}: {W} ou {U}; {W}{U}: vira criatura artefato Pássaro branca e azul 2/2 com voar até o fim do turno.
const AK = 'Azorius Keyrune';
prova('Azorius Keyrune', '{3} artefato; {T}: {W} ou {U}: paga Mother of Runes ({W}) e Opt ({U}); não paga {R}; virado não produz', () => {
  ok(podeConjurar(cena({ campo: T(3, WA), mao: [[0, AK], A] }), AK)); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, AK], A] }), AK)); ok(podeConjurar(cena({ campo: [[0, AK]], mao: [[0, IH], A] }), IH), '{W}'); ok(podeConjurar(cena({ campo: [[0, AK]], mao: [[0, 'Opt'], A] }), 'Opt'), '{U}');
  ok(!podeConjurar(cena({ campo: [[0, AK]], mao: [[0, BO], A] }), BO), 'não {R}'); ok(!podeConjurar(cena({ campo: [[0, AK, { virada: true }]], mao: [[0, IH], A] }), IH), 'virado');
});
prova('Azorius Keyrune', '{W}{U}: vira Pássaro artefato criatura 2/2 branca e azul com voar até o fim do turno; depois volta a ser só artefato', () => {
  const e = cena({ campo: [[0, AK], [0, PL], [0, IS]], mao: [A] }); ok(!tem(e, objN(e, 0, AK), 'Creature')); virar(e, AK, 0); const o = objN(e, 0, AK);
  ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact') && tem(e, o, 'Bird'), 'Pássaro artefato criatura'); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'voar'), 'voa'); igual(cor(e, o).split('').sort().join(''), 'UW', 'branca e azul');
  andaAte(e, 'manutencao'); ok(!tem(e, objN(e, 0, AK), 'Creature'), 'voltou');
});
prova('Azorius Keyrune', 'animar custa {W}{U} (o Keyrune pode virar-se para pagar uma das cores); o Keyrune animado ataca voando e causa 2 (já estava no campo)', () => {
  igual(ativas(cena({ campo: [[0, AK], [0, PL], [0, PL]], mao: [A] }), AK), 1, 'o próprio Keyrune vira para o {U} e anima a si mesmo (legal)'); igual(ativas(cena({ campo: [[0, AK, { virada: true }], [0, PL], [0, PL]], mao: [A] }), AK), 0, 'virado e sem {U} de outra fonte: não'); igual(ativas(cena({ campo: [[0, AK, { virada: true }], [0, IS], [0, IS]], mao: [A] }), AK), 0, 'virado e sem {W}: não'); igual(ativas(cena({ campo: [[0, AK, { virada: true }], [0, PL], [0, IS]], mao: [A] }), AK), 1, 'virado, com Plains + Island: anima');
  const e = cena({ campo: [[0, AK], [0, PL], [0, IS]], mao: [A] }); virar(e, AK, 0); forte(e); ataca(e, [AK]); igual(vida(e, 1), 38, '2 de dano');
});

// ───────── Atmospheric Greenhouse: {4}{G} Nave artefato; ao entrar, marcador +1/+1 em cada criatura minha; Estação (vire outra criatura minha: marcadores de carga = poder; só como feitiço); 8+: criatura artefato 5/4 com voar e atropelar.
const AG = 'Atmospheric Greenhouse';
const carga = (n: number) => [0, AG, { obj: { marc: { charge: n } } }];
const estaciona = (e: any, quem: string) => { e.perg = null; M.avancar(e); ativa(e, AG, 0); resolveTudo(e, (p: any) => p.tipo === 'custo' || p.tipo === 'tripular' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === quem) : -1); };
prova('Atmospheric Greenhouse', '{4}{G} Nave artefato (não é criatura); ao entrar põe um marcador +1/+1 em CADA criatura minha (Urso 3/3, Hill Giant 4/4) e não nas do oponente', () => {
  const e = cena({ campo: [[0, FO], ...T(4, WA), [0, GB], [0, HG], [1, SA]], mao: [[0, AG], A] }); ok(podeConjurar(e, AG)); joga(e, AG); const o = objN(e, 0, AG); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && !tem(e, o, 'Creature'), 'Nave, não criatura');
  igual(mais1(objN(e, 0, GB)), 1); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]); igual(mais1(objN(e, 1, SA)), 0, 'Serra do oponente intacta'); igual(mais1(o), 0, 'a Nave não ganha');
  ok(!podeConjurar(cena({ campo: T(5, WA), mao: [[0, AG], A] }), AG), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, AG], A] }), AG), 'quatro terrenos');
});
prova('Atmospheric Greenhouse', 'sem criaturas minhas ao entrar nada acontece (sem erro)', () => {
  const e = cena({ campo: [[0, FO], ...T(4, WA)], mao: [[0, AG], A] }); joga(e, AG); ok(vivo(e, AG));
});
prova('Atmospheric Greenhouse', 'Estação: virar o Hill Giant (poder 3) põe 3 marcadores de carga; só como feitiço; o Giant fica virado; a Nave segue não criatura abaixo de 8', () => {
  const e = cena({ campo: [carga(2), [0, HG]], mao: [A] }); estaciona(e, HG); igual(marcas(e, AG, 'charge'), 5, '2 + 3'); ok(objN(e, 0, HG).virada, 'Giant virou'); ok(!tem(e, objN(e, 0, AG), 'Creature'), '5 cargas: não é criatura'); ok(!kw(e, objN(e, 0, AG), 'voar'));
  const f = cena({ campo: [carga(2), [0, HG]], mao: [A] }); f.turno.passo = 'final'; f.perg = null; ok(semOferta(f, AG), 'fora da principal: não'); const g = cena({ campo: [carga(2)], mao: [A] }); ok(semOferta(g, AG), 'sem outra criatura: não');
  const h = cena({ campo: [carga(2), [0, HG, { virada: true }]], mao: [A] }); ok(semOferta(h, AG), 'a criatura já virada não paga');
});
prova('Atmospheric Greenhouse', 'Estação 8+: com 5 cargas + Hill Giant (3) = 8 vira criatura artefato com voar e atropelar; com 7 não; ataca no ar causando seu poder', () => {
  const e = cena({ campo: [carga(5), [0, HG]], mao: [A] }); estaciona(e, HG); const o = objN(e, 0, AG); igual(marcas(e, AG, 'charge'), 8); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura artefato'); ok(kw(e, o, 'voar') && kw(e, o, 'atropelar'), 'voar e atropelar'); igual(pt(e, o), [5, 4]);
  const f = cena({ campo: [carga(4), [0, HG]], mao: [A] }); estaciona(f, HG); igual(marcas(f, AG, 'charge'), 7); ok(!tem(f, objN(f, 0, AG), 'Creature') && !kw(f, objN(f, 0, AG), 'voar'), '7: ainda não');
  const g = cena({ campo: [carga(8), [1, HG]], mao: [A] }); forte(g); ataca(g, [AG], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(g, 1), 35, '5 de dano voando');
});

// ───────── Piranha Marsh: terreno; entra virado; ao entrar, o jogador alvo perde 1 de vida; {T}: {B}.
const PM = 'Piranha Marsh';
prova('Piranha Marsh', 'entra virado; ao entrar o jogador alvo perde 1 de vida (oponente 40 → 39; ou eu mesmo 40 → 39)', () => {
  const e = cena({ campo: [], mao: [[0, PM], A] }); entraTerr(e, PM, alvoJ(1)); ok(objN(e, 0, PM).virada, 'entrou virado'); igual(vida(e, 1), 39, 'oponente −1'); igual(vida(e, 0), 40);
  const f = cena({ campo: [], mao: [[0, PM], A] }); entraTerr(f, PM, alvoJ(0)); igual(vida(f, 0), 39, 'eu −1'); igual(vida(f, 1), 40);
});
prova('Piranha Marsh', '{T}: {B}: paga Dark Ritual ({B}); não paga {R}; virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, PM]], mao: [[0, DR], A] }), DR), '{B}'); ok(!podeConjurar(cena({ campo: [[0, PM]], mao: [[0, BO], A] }), BO), 'não {R}'); ok(!podeConjurar(cena({ campo: [[0, PM, { virada: true }]], mao: [[0, DR], A] }), DR), 'virado'); ok(tem(cena({ campo: [[0, PM]], mao: [A] }), objN(cena({ campo: [[0, PM]], mao: [A] }), 0, PM), 'Land'));
});

// ───────── Chandra, Bold Pyromancer: {4}{R}{R} PW lendário, lealdade 5; +1: adicione {R}{R} e 2 de dano no jogador alvo; −3: 3 de dano em criatura ou planeswalker alvo; −7: 10 de dano no jogador alvo e em cada criatura e planeswalker que ele controla.
const CB = 'Chandra, Bold Pyromancer';
prova('Chandra, Bold Pyromancer', '{4}{R}{R} Chandra lendária com lealdade 5 (sem {R}{R} não conjura)', () => {
  const e = cena({ campo: [[0, MT], [0, MT], ...T(4, WA)], mao: [[0, CB], A] }); ok(podeConjurar(e, CB)); joga(e, CB); const o = objN(e, 0, CB); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Chandra') && tem(e, o, 'Legendary')); igual(lo(e, CB), 5); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(5, WA)], mao: [[0, CB], A] }), CB), 'um só {R}');
});
prova('Chandra, Bold Pyromancer', '+1: 2 de dano no jogador alvo (oponente 40 → 38; também posso mirar em mim) e lealdade 6; os {R}{R} pagam Lightning Bolt sem terreno nenhum', () => {
  const e = cena({ campo: [pw(CB, 5)], mao: [[0, BO], A] }); usaPW(e, CB, 0, alvoJ(1)); igual(lo(e, CB), 6); igual(vida(e, 1), 38, '2 de dano'); conj(e, BO); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 35, 'Bolt pago com o mana de Chandra'); ok(cemit(e).includes(BO));
  const f = cena({ campo: [pw(CB, 5)], mao: [A] }); usaPW(f, CB, 0, alvoJ(0)); igual(vida(f, 0), 38, 'em mim');
});
prova('Chandra, Bold Pyromancer', '+1: o mana {R}{R} é de DOIS: dois Bolts seguidos (RR) com o pool; um terceiro não', () => {
  const e = cena({ campo: [pw(CB, 5)], mao: [[0, BO], [0, BO], [0, BO], A] }); usaPW(e, CB, 0, alvoJ(1)); igual(vida(e, 1), 38); joga(e, BO, alvoJ(1)); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 32, 'dois Bolts pagos'); ok(!podeConjurarAgora(e, BO), 'sem terceiro {R}');
});
prova('Chandra, Bold Pyromancer', '−3: 3 de dano em criatura (Hill Giant 3/3 morre; Serra Angel 4/4 sobrevive com 3 de dano) ou em planeswalker (lealdade 3 → 0); lealdade 2', () => {
  const e = cena({ campo: [pw(CB, 5), [1, HG]], mao: [A] }); usaPW(e, CB, 1, alvoN(e, HG, 1)); igual(lo(e, CB), 2); ok(cemit(e, 1).includes(HG), 'Giant morreu');
  const f = cena({ campo: [pw(CB, 5), [1, SA]], mao: [A] }); usaPW(f, CB, 1, alvoN(f, SA, 1)); igual(objN(f, 1, SA).dano, 3, '3 de dano'); ok(vivo(f, SA, 1), 'Serra 4/4 sobrevive');
  const g = cena({ campo: [pw(CB, 5), [1, AO, { obj: { marc: { loyalty: 3 } } }]], mao: [A] }); usaPW(g, CB, 1, alvoN(g, AO, 1)); ok(!vivo(g, AO, 1), 'planeswalker alvo sem lealdade vai ao cemitério'); ok(cemit(g, 1).includes(AO));
  const h = cena({ campo: [pw(CB, 5), [0, GB]], mao: [A] }); h.perg = null; M.avancar(h); igual(ativas(h, CB), 2, 'com lealdade 5: +1 e −3 (o −7 não)');
});
prova('Chandra, Bold Pyromancer', '−7 (só com lealdade 7+): 10 de dano no jogador alvo e em cada criatura e planeswalker dele (as minhas ficam); Chandra vai ao cemitério; com 6 não é oferecido', () => {
  igual(ativas(cena({ campo: [pw(CB, 6), [1, HG]], mao: [A] }), CB), 2, 'com 6 só +1 e −3');
  const e = cena({ campo: [pw(CB, 7), [1, HG], [1, SA], [1, AO, { obj: { marc: { loyalty: 3 } } }], [0, GB]], mao: [A] }); usaPW(e, CB, 2, alvoJ(1)); igual(vida(e, 1), 30, '10 no jogador'); ok(cemit(e, 1).includes(HG) && cemit(e, 1).includes(SA), 'criaturas dele morreram'); ok(cemit(e, 1).includes(AO), 'e o planeswalker');
  ok(vivo(e, GB, 0), 'Urso meu intacto'); ok(!vivo(e, CB), 'Chandra morreu (lealdade 0)'); ok(cemit(e).includes(CB));
});

// ───────── Invasion of Mercadia // Kyren Flamewright: {1}{R} Batalha Cerco (defesa 4); ao entrar, posso descartar uma carta; se o fizer, compro duas. Derrotada: exilada e conjurada transformada (Kyren Flamewright 3/3 Goblin Spellshaper: {2}{R},{T}, descarte uma carta: duas fichas Elemental 1/1 azuis e vermelhas; minhas criaturas ganham +1/+0 e pressa até o fim do turno).
const IM = 'Invasion of Mercadia', KF = 'Kyren Flamewright';
const aceita = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const derrota = (e: any, b: any, ...quem: string[]) => { forte(e); ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n), { o: b.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio((p: any) => p.tipo === 'jogar' ? 0 : p.tipo === 'talvez' ? 0 : -1)); };
prova('Invasion of Mercadia', '{1}{R}: conjura só com {R}; entra como Batalha Cerco (não criatura) com defesa 4 protegida pelo oponente', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, IM], A] }); ok(podeConjurar(e, IM)); joga(e, IM, nao); const b = objN(e, 0, IM); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'Batalha Cerco'); igual((b.marc as any)?.defense ?? (b.marc as any)?.defesa, 4, 'defesa 4'); igual(b.protetor, 1, 'protegida pelo oponente');
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, IM], A] }), IM), 'sem {R}');
});
prova('Invasion of Mercadia', 'ao entrar, aceitando: descarto uma carta e compro duas (mão: Urso + âncora → descarta uma, compra 2 = 3 cartas); grimório −2', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, IM], [0, GB], A] }); const g0 = grim(e); joga(e, IM, aceita); igual(mao(e), 3, '2 − 1 + 2'); igual(grim(e), g0 - 2, 'comprou 2'); igual(cemit(e).length, 1, 'descartou uma');
});
prova('Invasion of Mercadia', 'ao entrar, recusando: não descarta nem compra (mão e grimório intactos)', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, IM], [0, GB], A] }); const g0 = grim(e); joga(e, IM, nao); igual(mao(e), 2); igual(grim(e), g0); igual(cemit(e).length, 0);
});
prova('Invasion of Mercadia', 'derrotada (5 de dano de combate bastam para defesa 4): é exilada e volta transformada como Kyren Flamewright 3/3 Goblin Spellshaper vermelha, criatura', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [0, HG], [0, GB]], mao: [[0, IM], A] }); joga(e, IM, nao); const b = objN(e, 0, IM); derrota(e, b, HG, GB);
  const c = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && (o.n === IM || o.n === KF)); ok(c, 'voltou ao campo'); ok(tem(e, c, 'Creature') && tem(e, c, 'Goblin') && tem(e, c, 'Spellshaper') && !tem(e, c, 'Battle'), 'Goblin Spellshaper criatura'); igual(pt(e, c), [3, 3]); ok(cor(e, c).includes('R'));
});
prova('Invasion of Mercadia', '3 de dano não derrotam a defesa 4: segue Batalha com defesa 1', () => {
  const e = cena({ campo: [[0, MT], [0, WA], [0, HG]], mao: [[0, IM], A] }); joga(e, IM, nao); const b = objN(e, 0, IM); derrota(e, b, HG); const c = objN(e, 0, IM); ok(tem(e, c, 'Battle') && !tem(e, c, 'Creature'), 'segue Batalha'); igual((c.marc as any)?.defense ?? (c.marc as any)?.defesa, 1, '4 − 3');
});
prova('Invasion of Mercadia', 'face de trás Kyren Flamewright: {2}{R},{T}, descartar uma carta: duas fichas Elemental 1/1 azuis e vermelhas; minhas criaturas ganham +1/+0 e pressa até o fim do turno', () => {
  const e = cena({ campo: [[0, IM, { obj: { face: 0 } }], [0, MT], [0, WA], [0, WA], [0, GB]], mao: [[0, HG], A] }); const h0 = mao(e); virar(e, IM, 0); ok(objN(e, 0, IM).virada, 'virou'); igual(mao(e), h0 - 1, 'descartou uma carta'); const k = fichas(e).filter((o: any) => tem(e, o, 'Elemental')); igual(k.length, 2, 'duas fichas');
  for (const x of k) { igual(pt(e, x), [2, 1], '1/1 +1/+0'); ok(cor(e, x).includes('U') && cor(e, x).includes('R'), 'azul e vermelha'); ok(kw(e, x, 'pressa'), 'pressa'); } igual(pt(e, objN(e, 0, GB)), [3, 2], 'Urso +1/+0'); ok(kw(e, objN(e, 0, GB), 'pressa'));
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno');
});
prova('Invasion of Mercadia', 'Kyren: sem carta na mão para descartar ou sem {2}{R} não é oferecido', () => {
  const e = cena({ campo: [[0, IM, { obj: { face: 0 } }], [0, MT], [0, WA], [0, WA]], mao: [] }); e.jogs[0].zonas.mao.length = 0; igual(ativas(e, IM) + ativas(e, KF), 0, 'sem carta para descartar');
  const f = cena({ campo: [[0, IM, { obj: { face: 0 } }], [0, WA], [0, WA], [0, WA]], mao: [A] }); igual(ativas(f, IM) + ativas(f, KF), 0, 'sem {R}');
});

// ───────── Blighted Fen: terreno; {T}: {C}; {4}{B},{T}, sacrifique este terreno: o oponente alvo sacrifica uma criatura à escolha dele.
const BF = 'Blighted Fen';
prova('Blighted Fen', '{T}: {C}: paga Grizzly Bears com Forest + Fen; não produz {B} (não paga Dark Ritual); virado não produz', () => {
  ok(tem(cena({ campo: [[0, BF]], mao: [A] }), objN(cena({ campo: [[0, BF]], mao: [A] }), 0, BF), 'Land'), 'terreno'); ok(podeConjurar(cena({ campo: [[0, BF], [0, FO]], mao: [[0, GB], A] }), GB), 'C + G'); ok(!podeConjurar(cena({ campo: [[0, BF]], mao: [[0, DR], A] }), DR), 'não {B}'); ok(!podeConjurar(cena({ campo: [[0, BF, { virada: true }], [0, FO]], mao: [[0, GB], A] }), GB), 'virado');
});
prova('Blighted Fen', '{4}{B},{T}, sacrifica: o oponente sacrifica uma criatura (a escolha é dele: com Urso e Hill Giant sobra uma); minhas criaturas ficam; o Fen vai ao cemitério', () => {
  const e = cena({ campo: [[0, BF], [0, SW], ...T(4, WA), [1, GB], [1, HG], [0, SA]], mao: [A] }); virar(e, BF, 0, alvoJ(1)); ok(!vivo(e, BF), 'Fen sacrificado'); ok(cemit(e).includes(BF));
  igual(noCampo(e, 1).filter(n => n === GB || n === HG).length, 1, 'ele ficou com uma só'); igual(cemit(e, 1).length, 1, 'uma no cemitério dele'); ok(vivo(e, SA, 0), 'minha Serra fica');
});
prova('Blighted Fen', 'o oponente escolhe qual sacrificar: com uma criatura só, ela some; sem criatura nenhuma não acontece nada; e ele escolhe a que quiser (pergunta do oponente)', () => {
  const e = cena({ campo: [[0, BF], [0, SW], ...T(4, WA), [1, SA]], mao: [A] }); virar(e, BF, 0, alvoJ(1)); ok(!vivo(e, SA, 1), 'a única sumiu');
  const f = cena({ campo: [[0, BF], [0, SW], ...T(4, WA)], mao: [A] }); virar(f, BF, 0, alvoJ(1)); ok(!vivo(f, BF), 'pagou o custo'); igual(cemit(f, 1).length, 0);
  const g = cena({ campo: [[0, BF], [0, SW], ...T(4, WA), [1, GB], [1, HG]], mao: [A] }); const quem: number[] = []; virar(g, BF, 0, (p: any) => { if (p.tipo === 'alvo') return alvoJ(1)(p); quem.push(p.j); return p.ops.findIndex((o: any) => g.objs[o.id]?.n === HG); });
  igual(noCampo(g, 1).filter(n => n === GB || n === HG), [GB], 'ele escolheu sacrificar o Hill Giant'); ok(quem.length === 0 || quem.every(j => j === 1), 'quem escolhe é o oponente: ' + quem);
});
prova('Blighted Fen', 'custo {4}{B}: com só 4 outros terrenos (ou sem {B}) não é oferecido; o próprio Fen não paga porque vira como parte do custo; virado não', () => {
  igual(ativas(cena({ campo: [[0, BF], [0, SW], ...T(3, WA), [1, GB]], mao: [A] }), BF), 0, 'só quatro manas fora o Fen'); igual(ativas(cena({ campo: [[0, BF], ...T(5, WA), [1, GB]], mao: [A] }), BF), 0, 'sem {B}'); igual(ativas(cena({ campo: [[0, BF, { virada: true }], [0, SW], ...T(4, WA), [1, GB]], mao: [A] }), BF), 0, 'virado'); igual(ativas(cena({ campo: [[0, BF], [0, SW], ...T(4, WA), [1, GB]], mao: [A] }), BF), 1, 'com cinco: sim');
});

// ───────── Pictures of Spider-Man: {2}{G} artefato; ao entrar, olhe as cinco do topo, posso revelar até duas criaturas e pô-las na mão, o resto vai ao fundo em ordem aleatória; {1},{T}, sacrifique: crie um Tesouro.
const PS = 'Pictures of Spider-Man';
const topo5 = (e: any, nomes: string[]) => { for (const n of [...nomes].reverse()) e.por(0, n, { zona: 'grimorio' }); };
const pegaCav = (e: any, ...nomes: string[]) => { const fila = [...nomes]; return (p: any) => { if (p.tipo !== 'cavar') return -1; const n = fila.shift(); if (n === undefined) return p.ops.findIndex((o: any) => o.a === 'nenhum'); const i = p.ops.findIndex((o: any) => o.a === 'cavar' && e.objs[o.id].n === n); return i >= 0 ? i : p.ops.findIndex((o: any) => o.a === 'nenhum'); }; };
prova('Pictures of Spider-Man', '{2}{G} artefato (não criatura); sem {G} não conjura', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, PS], A] }); ok(podeConjurar(e, PS)); joga(e, PS, pegaCav(e)); ok(tem(e, objN(e, 0, PS), 'Artifact') && !tem(e, objN(e, 0, PS), 'Creature')); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, PS], A] }), PS), 'sem {G}');
});
prova('Pictures of Spider-Man', 'ao entrar: olha as 5 do topo; posso pegar até DUAS criaturas (Urso e Hill Giant; Elvish Mystic fica); as outras três vão ao fundo; grimório −2; só criaturas são oferecidas', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, PS], A] }); topo5(e, [WA, GB, WA, HG, EM]); const g0 = grim(e), m0 = mao(e); const ofertas: string[] = [];
  e.perg = null; M.avancar(e); conj(e, PS); const f = pegaCav(e, GB, HG); resolveTudo(e, (p: any) => { if (p.tipo === 'cavar') for (const o of p.ops) if (o.a === 'cavar') ofertas.push(e.objs[o.id].n); return f(p); });
  ok(naMaoN(e).includes(GB) && naMaoN(e).includes(HG), 'Urso e Giant na mão'); ok(!naMaoN(e).includes(EM), 'Mystic ficou'); igual(mao(e), m0 - 1 + 2, 'Pictures saiu, duas entraram'); igual(grim(e), g0 - 2, 'grimório −2'); ok(!ofertas.includes(WA), 'terrenos não são oferecidos');
});
reprovada('Pictures of Spider-Man', 'o resto das cinco vai ao FUNDO do grimório em ordem aleatória (o Elvish Mystic deixado fica entre as três primeiras posições, não no topo)', 'o resto fica no topo: o banco tem resto grimorio + aleatorio mas sem fundo: true, então as três cartas voltam em cima', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, PS], A] }); topo5(e, [WA, GB, WA, HG, EM]); joga(e, PS, pegaCav(e, GB, HG)); const grims = e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n); ok(grims.slice(0, 3).includes(EM), 'Mystic no fundo');
});
prova('Pictures of Spider-Man', 'posso pegar só uma, ou nenhuma (recusando): nada vai à mão e tudo volta ao fundo', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, PS], A] }); topo5(e, [GB, HG, EM, WA, WA]); const m0 = mao(e), g0 = grim(e); joga(e, PS, pegaCav(e, GB)); igual(mao(e), m0 - 1 + 1, 'uma só'); igual(grim(e), g0 - 1);
  const f = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, PS], A] }); topo5(f, [GB, HG, EM, WA, WA]); const g1 = grim(f); joga(f, PS, pegaCav(f)); igual(mao(f), 1, 'só a âncora'); igual(grim(f), g1, 'grimório intacto'); ok(!naMaoN(f).includes(GB));
});
prova('Pictures of Spider-Man', 'só olha cinco: criatura na sexta posição não é vista (as cinco do topo sem criatura: nada vem)', () => {
  const e = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, PS], A] }); topo5(e, [WA, WA, WA, WA, WA, GB]); void 0; const f = cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, PS], A] }); for (let i = 0; i < 5; i++) f.por(0, WA, { zona: 'grimorio' }); f.por(0, GB, { zona: 'grimorio' }); for (let i = 0; i < 5; i++) f.por(0, WA, { zona: 'grimorio' }); joga(f, PS, pegaCav(f, GB)); ok(!naMaoN(f).includes(GB), 'o Urso está além das cinco'); igual(mao(f), 1);
});
prova('Pictures of Spider-Man', '{1},{T}, sacrifica: cria um Tesouro (o artefato some, o Tesouro fica); precisa de {1}', () => {
  const e = cena({ campo: [[0, PS], [0, WA]], mao: [A] }); virar(e, PS, 0); ok(!vivo(e, PS), 'sacrificado'); ok(cemit(e).includes(PS)); igual(tesouros(e), 1, 'um Tesouro');
  igual(ativas(cena({ campo: [[0, PS]], mao: [A] }), PS), 0, 'sem {1} não'); igual(ativas(cena({ campo: [[0, PS, { virada: true }], [0, WA]], mao: [A] }), PS), 0, 'virado não');
});

// ───────── Invasion of Ergamon // Truga Cliffcharger: {R}{G} Batalha Cerco (defesa 5); ao entrar, crie um Tesouro; depois posso descartar uma carta, se o fizer compro uma. Derrotada: exilada e conjurada transformada (Truga Cliffcharger 3/4 Rinoceronte, atropelar; ao entrar posso descartar uma carta; se o fizer busco um terreno ou batalha, revelo, mão, embaralho).
const IE = 'Invasion of Ergamon', TC = 'Truga Cliffcharger', IZN = 'Invasion of Zendikar';
const restoSim = (e: any) => (p: any) => p.tipo === 'jogar' ? 0 : p.tipo === 'talvez' ? aceita(p) : p.tipo === 'buscar' ? 1 : -1;
prova('Invasion of Ergamon', '{R}{G}: só com os dois (sem {G} não); entra como Batalha Cerco com defesa 5, protegida pelo oponente, e cria um Tesouro', () => {
  const e = cena({ campo: [[0, MT], [0, FO]], mao: [[0, IE], A] }); ok(podeConjurar(e, IE)); joga(e, IE, nao); const b = objN(e, 0, IE); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'Batalha Cerco'); igual((b.marc as any)?.defense ?? (b.marc as any)?.defesa, 5, 'defesa 5'); igual(b.protetor, 1); igual(tesouros(e), 1, 'um Tesouro');
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT]], mao: [[0, IE], A] }), IE), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO]], mao: [[0, IE], A] }), IE), 'sem {R}');
});
prova('Invasion of Ergamon', 'ao entrar, depois do Tesouro: aceitando descarto uma carta e compro uma (mão Urso + âncora: descarta uma, compra 1 → continua 2; cemitério 1); recusando: nada', () => {
  const e = cena({ campo: [[0, MT], [0, FO]], mao: [[0, IE], [0, GB], A] }); const g0 = grim(e); joga(e, IE, aceita); igual(mao(e), 2, '2 − 1 + 1'); igual(grim(e), g0 - 1, 'comprou 1'); igual(cemit(e).length, 1, 'descartou uma'); igual(tesouros(e), 1);
  const f = cena({ campo: [[0, MT], [0, FO]], mao: [[0, IE], [0, GB], A] }); const g1 = grim(f); joga(f, IE, nao); igual(mao(f), 2); igual(grim(f), g1); igual(cemit(f).length, 0); igual(tesouros(f), 1, 'o Tesouro vem mesmo recusando');
});
prova('Invasion of Ergamon', 'derrotada (5 de dano: Hill Giant 3 + Urso 2 = defesa 5): volta transformada como Truga Cliffcharger 3/4 Rinoceronte vermelho e verde com atropelar; 4 de dano não bastam', () => {
  const e = cena({ campo: [[0, MT], [0, FO], [0, HG], [0, GB]], mao: [[0, IE], A] }); joga(e, IE, nao); const b = objN(e, 0, IE); derrota(e, b, HG, GB);
  const c = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && (o.n === IE || o.n === TC)); ok(c, 'voltou'); ok(tem(e, c, 'Creature') && tem(e, c, 'Rhino') && !tem(e, c, 'Battle'), 'Rinoceronte criatura'); igual(pt(e, c), [3, 4]); ok(kw(e, c, 'atropelar'), 'atropelar'); ok(cor(e, c).includes('R') && cor(e, c).includes('G'), 'vermelho e verde');
  const f = cena({ campo: [[0, MT], [0, FO], [0, HG], [0, 'Elvish Mystic']], mao: [[0, IE], A] }); joga(f, IE, nao); const b2 = objN(f, 0, IE); derrota(f, b2, HG, 'Elvish Mystic'); ok(tem(f, objN(f, 0, IE), 'Battle'), '3 + 1 = 4: segue Batalha'); igual((objN(f, 0, IE).marc as any)?.defense ?? (objN(f, 0, IE).marc as any)?.defesa, 1, 'defesa 5 − 4');
});
const derrotaComMao = (e: any, b: any, resp: (p: any) => number, ...quem: string[]) => { forte(e); e.por(0, 'Plains', { zona: 'mao' }); ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n), { o: b.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio((p: any) => p.tipo === 'jogar' ? 0 : resp(p))); };
const montaErg = () => { const e = cena({ campo: [[0, MT], [0, FO], [0, HG], [0, GB]], mao: [[0, IE], A] }); joga(e, IE, nao); e.por(0, 'Plains', { zona: 'grimorio' }); e.por(0, IZN, { zona: 'grimorio' }); e.por(0, SA, { zona: 'grimorio' }); return e; };
prova('Invasion of Ergamon', 'face de trás ao entrar (derrotada): aceitando descarto uma carta (Plains da mão) e busco um terreno OU batalha (Plains e Invasion of Zendikar oferecidos; Serra Angel não), vai à mão; grimório −1', () => {
  const e = montaErg(); const b = objN(e, 0, IE); const vis: string[] = []; const g0 = grim(e);
  derrotaComMao(e, b, (p: any) => { if (p.tipo === 'buscar') { for (const o of p.ops) if (o.a === 'buscar') vis.push(e.objs[o.id].n); return buscaN(e, IZN)(p); } return p.tipo === 'talvez' ? aceita(p) : -1; }, HG, GB);
  ok(e.campo.map((id: number) => e.objs[id]).some((o: any) => o.ctrl === 0 && (o.n === IE || o.n === TC) && tem(e, o, 'Creature') && tem(e, o, 'Rhino')), 'Truga entrou como criatura'); ok(vis.includes(IZN) && vis.includes('Plains') && !vis.includes(SA), 'só terreno ou batalha: ' + [...new Set(vis)]); ok(naMaoN(e).includes(IZN), 'a batalha foi à mão'); igual(grim(e), g0 - 1, 'grimório −1'); igual(cemit(e).filter((n: string) => n === 'Plains').length, 1, 'descartei o Plains da mão');
});
prova('Invasion of Ergamon', 'face de trás ao entrar: recusando o descarte, nada é buscado (grimório intacto, mão intacta)', () => {
  const e = montaErg(); const b = objN(e, 0, IE); const g0 = grim(e); derrotaComMao(e, b, (p: any) => p.tipo === 'talvez' ? nao(p) : -1, HG, GB);
  ok(e.campo.map((id: number) => e.objs[id]).some((o: any) => o.ctrl === 0 && (o.n === IE || o.n === TC) && tem(e, o, 'Creature') && tem(e, o, 'Rhino')), 'Truga entrou como criatura'); igual(grim(e), g0, 'grimório intacto'); ok(!naMaoN(e).includes(IZN), 'nada buscado'); igual(cemit(e).filter((n: string) => n === 'Plains').length, 0, 'nada descartado');
});

// ───────── Saltcrusted Steppe: terreno; {T}: {C}; {1},{T}: ponha um marcador de armazenamento; {1}, remova X marcadores de armazenamento: adicione X mana em qualquer combinação de {G} e/ou {W}.
const SP = 'Saltcrusted Steppe';
const estoque = (n: number, ...mais: any[]) => cena({ campo: [[0, SP, { obj: { marc: { storage: n } } }], ...mais], mao: [A] });
prova('Saltcrusted Steppe', '{T}: {C}: paga Grizzly Bears com Forest + Steppe; não produz cor; virado não produz', () => {
  ok(tem(estoque(0), objN(estoque(0), 0, SP), 'Land'), 'terreno'); ok(podeConjurar(cena({ campo: [[0, SP], [0, FO]], mao: [[0, GB], A] }), GB), 'C + G'); ok(!podeConjurar(cena({ campo: [[0, SP]], mao: [[0, IH], A] }), IH), 'sem {W} sozinho (zero marcadores)'); ok(!podeConjurar(cena({ campo: [[0, SP, { virada: true }], [0, FO]], mao: [[0, GB], A] }), GB), 'virado');
});
prova('Saltcrusted Steppe', '{1},{T}: põe um marcador de armazenamento (Wastes paga o {1}); o Steppe vira; sem outro terreno para o {1} não é oferecido', () => {
  const e = estoque(0, [0, WA]); virar(e, SP, 0); igual(marcas(e, SP, 'storage'), 1, '0 → 1'); ok(objN(e, 0, SP).virada, 'virou'); igual(ativas(estoque(0), SP), 0, 'sem {1} de outra fonte (o Steppe vira como custo)');
  const f = estoque(2, [0, WA]); virar(f, SP, 0); igual(marcas(f, SP, 'storage'), 3, '2 → 3');
});
prova('Saltcrusted Steppe', '{1}, remova X marcadores: X mana de {G} e/ou {W} — com 3 marcadores e um Wastes: paga Mother of Runes ({W}) e Elvish Mystic ({G}); os marcadores são gastos', () => {
  ok(podeConjurar(cena({ campo: [[0, SP, { obj: { marc: { storage: 3 } } }], [0, WA]], mao: [[0, IH], A] }), IH), '{W}'); ok(podeConjurar(cena({ campo: [[0, SP, { obj: { marc: { storage: 3 } } }], [0, WA]], mao: [[0, EM], A] }), EM), '{G}');
  const e = cena({ campo: [[0, SP, { obj: { marc: { storage: 3 } } }], [0, WA]], mao: [[0, IH], A] }); joga(e, IH); ok(vivo(e, IH), 'Mother entrou'); igual(marcas(e, SP, 'storage'), 2, 'gastou 1 marcador');
});
prova('Saltcrusted Steppe', 'X mana em combinação: com 3 marcadores e um Wastes: Grizzly Bears ({1}{G}) paga; Lightning Bolt não ({R} não sai); sem marcadores não dá cor nenhuma', () => {
  ok(podeConjurar(cena({ campo: [[0, SP, { obj: { marc: { storage: 3 } } }], [0, WA]], mao: [[0, GB], A] }), GB), 'Urso: G + qualquer'); ok(!podeConjurar(cena({ campo: [[0, SP, { obj: { marc: { storage: 3 } } }], [0, WA]], mao: [[0, BO], A] }), BO), 'não {R}');
  ok(!podeConjurar(cena({ campo: [[0, SP], [0, WA]], mao: [[0, IH], A] }), IH), 'sem marcadores: sem {W}');
});
prova('Saltcrusted Steppe', 'X=4: quatro manas {W}/{G} + um Wastes: 4 marcadores e 2 Wastes (um paga o {1}) pagam Serra Angel ({3}{W}{W}) gastando os 4 marcadores; com 3 marcadores e os mesmos 2 Wastes não paga (só tem 4 manas)', () => {
  const mk = (n: number) => cena({ campo: [[0, SP, { obj: { marc: { storage: n } } }], [0, WA], [0, WA]], mao: [[0, SA], A] });
  const e = mk(4); ok(podeConjurar(e, SA), 'cinco manas com WW'); joga(e, SA); ok(vivo(e, SA), 'Serra entrou'); igual(marcas(e, SP, 'storage'), 0, 'gastou os 4 marcadores');
});
reprovada('Saltcrusted Steppe', 'o {T}: {C} do próprio terreno soma com a remoção de marcadores no mesmo pagamento: 2 marcadores + 3 Wastes dão {W}{W} + {C}{C}{C} (Wastes paga o {1}, outros dois Wastes e o Steppe viram {C}) = Serra Angel ({3}{W}{W})', 'o planejador de mana não usa o {T}: {C} do Steppe junto com a habilidade de remover marcadores: 2 marcadores + 3 Wastes (e 3 marcadores + 2 Wastes) não pagam Serra Angel, que precisa de 5 manas; com 4 marcadores + 2 Wastes paga; e 3 marcadores sem outro terreno não pagam nem Grizzly Bears ({1}{G}: o Steppe viraria {C} para o {1} da remoção)', () => {
  const mk = (n: number, w: number) => cena({ campo: [[0, SP, { obj: { marc: { storage: n } } }], ...T(w, WA)], mao: [[0, SA], A] }); ok(podeConjurar(mk(2, 3), SA), '2 marcadores + 3 Wastes'); ok(podeConjurar(mk(3, 2), SA), '3 marcadores + 2 Wastes');
  ok(podeConjurar(cena({ campo: [[0, SP, { obj: { marc: { storage: 3 } } }]], mao: [[0, GB], A] }), GB), 'sozinho: o Steppe vira {C} e paga o {1} da remoção');
});
