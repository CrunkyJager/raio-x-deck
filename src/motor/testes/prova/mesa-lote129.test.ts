// src/motor/testes/prova/mesa-lote129.test.ts — T69 lote 129: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Lunar Convocation a Skarrg, the Rage Pits).
// O esperado vem do texto Oracle, não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, resolvePilha, passarAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const proxTurno = (e: any) => andaAte(e, 'manutencao');
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const virar = (e: any, nome: string, k = 0) => { M.avancar(e); ativa(e, nome, k); };
const naoPaga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;   // "you may pay X life": recusar o pagamento
const pagaSim = (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1;
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest', WA = 'Wastes', MT = 'Mountain', PL = 'Plains', IS = 'Island', SW = 'Swamp';
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const opcoes = (e: any) => (e.perg?.ops || []).map((o: any) => e.objs[o.o ?? o.id]?.n);
const escolhe = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));


// ───────── Turbulent Wilderness: terreno Floresta Ilha; ({T}: {G} ou {U}); entra virado a menos que os oponentes controlem oito ou mais terrenos.
const TW = 'Turbulent Wilderness';
prova('Turbulent Wilderness', 'terreno Floresta Ilha que entra virado quando os oponentes controlam menos de oito terrenos (sem terrenos, sete)', () => {
  const e = cena({ mao: [[0, TW], A] }); jogaTerreno(e, TW); const o = objN(e, 0, TW); ok(o.virada, 'entrou virado com zero terrenos do oponente');
  ok(M.temTipo(e, o, 'Land') && M.dadoDe(e, o).sub.includes('Forest') && M.dadoDe(e, o).sub.includes('Island'), 'Floresta Ilha');
  const f = cena({ campo: terrenos(7, 1, WA), mao: [[0, TW], A] }); jogaTerreno(f, TW); ok(objN(f, 0, TW).virada, 'sete terrenos do oponente ainda entra virado');
  const g = cena({ campo: [...terrenos(8, 0, WA)], mao: [[0, TW], A] }); jogaTerreno(g, TW); ok(objN(g, 0, TW).virada, 'oito terrenos MEUS não contam: só os dos oponentes');
});
prova('Turbulent Wilderness', 'com oito ou mais terrenos dos oponentes entra desvirado (e nove também)', () => {
  const e = cena({ campo: terrenos(8, 1, WA), mao: [[0, TW], A] }); jogaTerreno(e, TW); ok(!objN(e, 0, TW).virada, 'oito: desvirado');
  const f = cena({ campo: terrenos(9, 1, WA), mao: [[0, TW], A] }); jogaTerreno(f, TW); ok(!objN(f, 0, TW).virada, 'nove: desvirado');
  const g = cena({ jogs: 3, campo: [...terrenos(4, 1, WA), ...terrenos(4, 2, WA)], mao: [[0, TW], A] }); jogaTerreno(g, TW); ok(!objN(g, 0, TW).virada, 'quatro + quatro de dois oponentes somam oito');
  const h = cena({ campo: [...terrenos(7, 1, WA), [1, 'Ornithopter'], [1, GB]], mao: [[0, TW], A] }); jogaTerreno(h, TW); ok(objN(h, 0, TW).virada, 'só terrenos contam: criaturas e artefatos não');
});
prova('Turbulent Wilderness', '{T}: {G} ou {U} (paga Giant Growth {G} e Ponder {U}; não paga {R} nem {W}); virado não produz', () => {
  const e = cena({ campo: [[0, TW, { obj: { virada: false } }], [0, GB]], mao: [[0, 'Giant Growth'], A] }); ok(podeConjurar(e, 'Giant Growth'), 'G');
  const f = cena({ campo: [[0, TW], [0, GB]], mao: [[0, 'Ponder'], A] }); ok(podeConjurar(f, 'Ponder'), 'U');
  const g = cena({ campo: [[0, TW], [0, GB]], mao: [[0, 'Lightning Bolt'], [0, 'Swords to Plowshares'], A] }); ok(!podeConjurar(g, 'Lightning Bolt'), 'não paga {R}'); ok(!podeConjurar(g, 'Swords to Plowshares'), 'não paga {W}');
  const h = cena({ campo: [[0, TW, { virada: true }]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(h, 'Ponder'), 'virado não paga');
  const i = cena({ campo: [[0, TW], [0, FO]], mao: [[0, 'Ponder'], A] }); ok(podeConjurar(i, 'Ponder'), 'com Floresta ao lado ainda paga o {U} pela Wilderness');
});
prova('Turbulent Wilderness', 'por ser Floresta e Ilha, "Nature\'s Lore" (busca carta Floresta) e o grimório encontram o terreno, e ele entra em jogo como Floresta', () => {
  const e = cena({ campo: [[0, FO], [0, FO]], mao: [[0, 'Nature\'s Lore'], A] }); noGrim(e, TW); noGrim(e, 'Mountain');
  joga(e, 'Nature\'s Lore', (p: any) => p.tipo === 'buscar' || p.tipo === 'escolher' ? escolhe(e, TW)(p) : -1);
  ok(noCampo(e, 0).includes(TW), 'Nature\'s Lore achou a Floresta Ilha'); ok(!noCampo(e, 0).includes('Mountain'));
});


// ───────── Promising Vein: terreno Caverna; {T}: {C}; {1}, {T}, sacrifique: busque um terreno básico, ponha-o virado no campo, embaralhe.
const PV = 'Promising Vein';
prova('Promising Vein', 'terreno Caverna que entra desvirado e vira {C} (paga o genérico do Grizzly Bears com a Floresta; não paga {G})', () => {
  const e = cena({ mao: [[0, PV], A] }); jogaTerreno(e, PV); const o = objN(e, 0, PV); ok(!o.virada, 'entra desvirado'); ok(M.dadoDe(e, o).sub.includes('Cave') && M.temTipo(e, o, 'Land'), 'Caverna');
  const f = cena({ campo: [[0, PV], [0, FO]], mao: [[0, GB], A] }); joga(f, GB); ok(objN(f, 0, GB), '{1} da Vein + {G}');
  const g = cena({ campo: [[0, PV]], mao: [[0, 'Giant Growth'], A] }); ok(!podeConjurar(g, 'Giant Growth'), 'só {C}: não paga {G}');
});
prova('Promising Vein', '{1},{T}, sacrificar: busca um BÁSICO (não o dual), entra VIRADO, embaralha; paga o {1} com outro terreno', () => {
  const e = cena({ campo: [[0, PV], [0, WA]], mao: [A] }); noGrim(e, 'Watery Grave'); noGrim(e, FO); noGrim(e, IS); noGrim(e, 'Breeding Pool');
  virar(e, PV, 0); let vistas: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo !== 'acao') { vistas = p.ops.map((o: any) => e.objs[o.o ?? o.id]?.n); return escolhe(e, IS)(p); } return -1; });
  ok(!vistas.includes('Watery Grave') && !vistas.includes('Breeding Pool'), 'não oferece terreno não básico: ' + vistas); ok(vistas.includes(FO) && vistas.includes(IS), 'oferece os básicos: ' + vistas);
  ok(!noCampo(e, 0).includes(PV) && cemit(e).includes(PV), 'a Vein foi sacrificada'); const i = objN(e, 0, IS); ok(i && i.virada, 'o básico entrou virado'); ok(!noCampo(e, 0).includes(FO), 'só um terreno veio');
  ok(objN(e, 0, WA).virada, 'o {1} foi pago com a Wastes');
});
prova('Promising Vein', 'sem outra fonte de mana para o {1} a habilidade não é oferecida (a Vein não paga o próprio custo, que a vira); com o grimório sem básico não traz nada', () => {
  const e = cena({ campo: [[0, PV]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PV), 'sozinha não ativa');
  const f = cena({ campo: [[0, PV], [0, WA]], mao: [A] }); for (const id of [...f.jogs[0].zonas.grimorio]) M.mover(f, id, 'exilio'); noGrim(f, 'Watery Grave'); const g0 = grim(f);
  virar(f, PV, 0); resolveTudo(f); ok(cemit(f).includes(PV), 'sacrificou mesmo sem achar'); igual(noCampo(f, 0).filter((n: string) => n !== WA), [], 'nenhum terreno novo'); igual(grim(f), g0, 'o Watery Grave segue no grimório');
});


// ───────── Desert of the True: terreno Deserto; entra virado; {T}: {W}; ciclar {1}{W}.
const DT = 'Desert of the True';
prova('Desert of the True', 'Deserto que entra virado e vira {W} depois (paga Swords to Plowshares; não paga {R})', () => {
  const e = cena({ mao: [[0, DT], A] }); jogaTerreno(e, DT); const o = objN(e, 0, DT); ok(o.virada, 'entra virado'); ok(M.dadoDe(e, o).sub.includes('Desert') && M.temTipo(e, o, 'Land'), 'Deserto');
  const f = cena({ campo: [[0, DT], [1, GB]], mao: [[0, 'Swords to Plowshares'], [0, 'Lightning Bolt'], A] }); ok(podeConjurar(f, 'Swords to Plowshares'), 'W'); ok(!podeConjurar(f, 'Lightning Bolt'), 'não é {R}');
  const g = cena({ campo: [[0, DT, { virada: true }]], mao: [[0, 'Swords to Plowshares'], A] }); ok(!podeConjurar(g, 'Swords to Plowshares'), 'virado não paga');
});
prova('Desert of the True', 'ciclar {1}{W}: descarta da mão e compra uma carta; sem {W} não cicla; no campo não tem ciclar', () => {
  const e = cena({ campo: [[0, PL], [0, WA]], mao: [[0, DT]] }); ciclar(e, DT); igual(cemit(e), [DT], 'foi para o cemitério'); igual(mao(e), 1, 'comprou uma'); igual(grim(e), 29);
  const f = cena({ campo: [[0, WA], [0, WA]], mao: [[0, DT]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DT), 'sem {W} não cicla');
  const g = cena({ campo: [[0, DT, { virada: false }], [0, PL], [0, WA]], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === DT && g.objs[o.id].zona === 'mao'), 'no campo não cicla');
});


// ───────── Dalkovan Encampment: terreno; entra virado a menos que eu controle um Pântano ou uma Montanha; {T}: {W}; {2}{W},{T}: sempre que atacar neste turno, crie duas fichas Guerreiro 1/1 vermelhas viradas e atacando; sacrifique-as no próximo final de turno.
const DE = 'Dalkovan Encampment';
prova('Dalkovan Encampment', 'entra virado sem Pântano/Montanha; desvirado com Pântano, com Montanha e com terreno dual Ilha Pântano (é Pântano); Planície e Floresta não bastam', () => {
  const e = cena({ mao: [[0, DE], A] }); jogaTerreno(e, DE); ok(objN(e, 0, DE).virada, 'sem nada: virado');
  const f = cena({ campo: [[0, PL], [0, FO]], mao: [[0, DE], A] }); jogaTerreno(f, DE); ok(objN(f, 0, DE).virada, 'Planície e Floresta: virado');
  for (const t of [SW, MT, 'Watery Grave', 'Blood Crypt']) { const g = cena({ campo: [[0, t]], mao: [[0, DE], A] }); jogaTerreno(g, DE, (p: any) => p.tipo === 'aMenosQue' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar' || o.a === 'nao') : -1); ok(!objN(g, 0, DE).virada, 'com ' + t + ' desvirado'); }
  const h = cena({ campo: [[1, SW], [1, MT]], mao: [[0, DE], A] }); jogaTerreno(h, DE); ok(objN(h, 0, DE).virada, 'Pântano do oponente não conta');
});
prova('Dalkovan Encampment', '{T}: {W} (paga Swords to Plowshares; não paga {R}); virado não produz', () => {
  const e = cena({ campo: [[0, DE, { obj: { virada: false } }], [1, GB]], mao: [[0, 'Swords to Plowshares'], [0, 'Lightning Bolt'], A] }); ok(podeConjurar(e, 'Swords to Plowshares')); ok(!podeConjurar(e, 'Lightning Bolt'));
  const f = cena({ campo: [[0, DE, { virada: true }]], mao: [[0, 'Swords to Plowshares'], A] }); ok(!podeConjurar(f, 'Swords to Plowshares'), 'virado não paga');
});
prova('Dalkovan Encampment', '{2}{W},{T}: atacando neste turno nascem duas fichas Guerreiro 1/1 vermelhas viradas e atacando, que somam 2 de dano ao oponente além do atacante', () => {
  const e = cena({ campo: [[0, DE], [0, PL], [0, WA], [0, WA], [0, GB]] }); e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; M.avancar(e); const o0 = objN(e, 0, GB); o0.doente = false;
  ativa(e, DE, 0); resolveTudo(e); igual(fichas(e).length, 0, 'nada antes de atacar'); ok(objN(e, 0, DE).virada, 'o terreno virou');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  const w = fichas(e); igual(w.length, 2, 'duas fichas'); for (const f of w) { igual(pt(e, f), [1, 1]); ok(M.dadoDe(e, f).sub.includes('Warrior') && M.dadoDe(e, f).cores.includes('R'), 'Guerreiro vermelho'); ok(f.virada, 'virada'); }
  andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 40 - 4, 'Urso 2 + dois Guerreiros 1 + 1');
  ok(fichas(e).length === 2, 'ainda vivas na principal 2'); passarAte(e, 'final'); resolvePilha(e); andaAte(e, 'limpeza'); igual(fichas(e).length, 0, 'sacrificadas no final do turno');
});
prova('Dalkovan Encampment', 'ativar sem declarar nenhum atacante não cria fichas; sem {2}{W} sobrando a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, DE], [0, PL], [0, WA], [0, WA], [0, GB]], mao: [A] }); virar(e, DE, 0); resolveTudo(e); igual(fichas(e).length, 0);
  ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(fichas(e).length, 0, 'sem atacar, sem fichas'); igual(vida(e, 1), 40);
  const f = cena({ campo: [[0, DE], [0, WA], [0, WA]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DE), 'sem {W} extra além do próprio terreno não ativa');
});


// ───────── Flagstones of Trokair: terreno lendário; {T}: {W}; quando for posto num cemitério vindo do campo, você pode buscar uma Planície e pô-la virada no campo; embaralhe.
const FT = 'Flagstones of Trokair';
prova('Flagstones of Trokair', 'terreno lendário que vira {W}; entra desvirado (paga Swords to Plowshares; não paga {R})', () => {
  const e = cena({ mao: [[0, FT], A] }); jogaTerreno(e, FT); const o = objN(e, 0, FT); ok(!o.virada, 'desvirado'); ok(M.dadoDe(e, o).super.includes('Legendary') && M.temTipo(e, o, 'Land'), 'terreno lendário');
  const f = cena({ campo: [[0, FT], [1, GB]], mao: [[0, 'Swords to Plowshares'], [0, 'Lightning Bolt'], A] }); ok(podeConjurar(f, 'Swords to Plowshares')); ok(!podeConjurar(f, 'Lightning Bolt'));
});
prova('Flagstones of Trokair', 'ao ir do campo para o cemitério (Armageddon) busca uma Planície, que entra VIRADA; recusando, nada vem; o grimório é embaralhado', () => {
  const f = cena({ campo: [[0, FT], ...terrenos(5, 0, WA)], mao: [[0, 'Armageddon'], A] }); noGrim(f, PL); noGrim(f, MT);
  joga(f, 'Armageddon', ou(sim, escolhe(f, PL))); ok(cemit(f).includes(FT), 'Flagstones morreu'); const p = objN(f, 0, PL); ok(p && p.virada, 'Planície entrou virada'); igual(noCampo(f, 0), [PL], 'só a Planície resta no campo (Armageddon destruiu o resto)');
  const g = cena({ campo: [[0, FT], ...terrenos(5, 0, WA)], mao: [[0, 'Armageddon'], A] }); noGrim(g, PL); joga(g, 'Armageddon', ou(nao)); igual(noCampo(g, 0), [], 'recusei: nada volta'); ok(!naZona(g, 0, 'exilio').includes(PL));
});
prova('Flagstones of Trokair', 'regra da lenda: a segunda Flagstones vai para o cemitério e dispara a busca; destruída pelo Wasteland do oponente também', () => {
  const e = cena({ campo: [[0, FT]], mao: [[0, FT], A] }); noGrim(e, PL); jogaTerreno(e, FT, ou(escolhe(e, FT), sim, escolhe(e, PL)));
  igual(todos(e, 0, FT).length, 1, 'só uma Flagstones'); ok(cemit(e).includes(FT), 'a outra morreu pela regra da lenda'); ok(objN(e, 0, PL), 'a Planície veio do gatilho'); 
  const f = cena({ campo: [[0, FT], [1, 'Wasteland']], mao: [A] }); noGrim(f, PL); f.turno.ativo = 1; f.turno.passo = 'principal1'; f.turno.n = 3; f.perg = null; M.avancar(f); ativa(f, 'Wasteland', 0); resolveTudo(f, ou(alvoN(f, FT, 0), sim, escolhe(f, PL))); ok(cemit(f).includes(FT), 'destruída'); ok(objN(f, 0, PL), 'a Planície veio mesmo com o dono do terreno sem a prioridade');
});


// ───────── Rocky Tar Pit: terreno; entra virado; {T}, sacrifique: busque um Pântano ou Montanha, ponha-o no campo, embaralhe.
const RT = 'Rocky Tar Pit';
prova('Rocky Tar Pit', 'entra virado; {T}, sacrificar: busca Pântano ou Montanha (inclusive dual com o tipo) e põe DESVIRADO; Floresta e Planície não são oferecidas', () => {
  const e = cena({ mao: [[0, RT], A] }); jogaTerreno(e, RT); ok(objN(e, 0, RT).virada, 'entra virado');
  const f = cena({ campo: [[0, RT, { obj: { virada: false } }]], mao: [A] }); noGrim(f, FO); noGrim(f, PL); noGrim(f, SW); noGrim(f, MT); noGrim(f, 'Watery Grave'); noGrim(f, 'Blood Crypt'); let vistas: string[] = [];
  virar(f, RT, 0); resolveTudo(f, (p: any) => { if (p.tipo !== 'acao') { vistas = p.ops.map((o: any) => f.objs[o.o ?? o.id]?.n); return escolhe(f, MT)(p); } return -1; });
  ok(!vistas.includes(FO) && !vistas.includes(PL), 'sem Floresta/Planície: ' + vistas); ok(vistas.includes(SW) && vistas.includes(MT) && vistas.includes('Watery Grave') && vistas.includes('Blood Crypt'), 'com os que têm o tipo: ' + vistas);
  ok(!noCampo(f, 0).includes(RT) && cemit(f).includes(RT), 'sacrificado'); const m = objN(f, 0, MT); ok(m && !m.virada, 'a Montanha entra desvirada');
});
prova('Rocky Tar Pit', 'não tem mana: virar-se e sacrificar é o único uso (não paga nada); com grimório sem Pântano/Montanha o terreno é sacrificado e nada entra', () => {
  const e = cena({ campo: [[0, RT, { obj: { virada: false } }]], mao: [[0, GB], A] }); ok(!podeConjurar(e, GB), 'não produz mana');
  const f = cena({ campo: [[0, RT, { obj: { virada: false } }]], mao: [A] }); virar(f, RT, 0); resolveTudo(f); ok(cemit(f).includes(RT)); igual(noCampo(f, 0), [], 'nada entrou');
  const g = cena({ campo: [[0, RT, { virada: true }]], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === RT), 'virado não ativa');
});
prova('Rocky Tar Pit', 'o terreno buscado vai ao campo mesmo que seja dual com "paga 2 de vida": Blood Crypt pago entra desvirado e custa 2 de vida; sem pagar entra virado', () => {
  const e = cena({ campo: [[0, RT, { obj: { virada: false } }]], mao: [A] }); noGrim(e, 'Blood Crypt'); virar(e, RT, 0); resolveTudo(e, ou(escolhe(e, 'Blood Crypt'), pagaSim)); const b = objN(e, 0, 'Blood Crypt'); ok(b && !b.virada, 'desvirado'); igual(vida(e, 0), 38, 'paguei 2');
  const f = cena({ campo: [[0, RT, { obj: { virada: false } }]], mao: [A] }); noGrim(f, 'Blood Crypt'); virar(f, RT, 0); resolveTudo(f, ou(escolhe(f, 'Blood Crypt'), (p: any) => p.tipo === 'aMenosQue' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar' || o.a === 'nao') : -1)); const c = objN(f, 0, 'Blood Crypt'); ok(c && c.virada, 'virado'); igual(vida(f, 0), 40);
});


// ───────── Skarrg, the Rage Pits: terreno; {T}: {C}; {R}{G},{T}: criatura alvo ganha +1/+1 e atropelar até o fim do turno.
const SK = 'Skarrg, the Rage Pits';
prova('Skarrg, the Rage Pits', '{T}: {C} (paga o genérico do Grizzly Bears com a Floresta; não paga {G} nem {R})', () => {
  const e = cena({ campo: [[0, SK], [0, FO]], mao: [[0, GB], A] }); ok(!objN(e, 0, SK).virada, 'entra desvirado'); joga(e, GB); ok(objN(e, 0, GB), 'urso entrou'); ok(objN(e, 0, SK).virada, 'Skarrg virou para {C}');
  const f = cena({ campo: [[0, SK]], mao: [[0, 'Giant Growth'], [0, 'Lightning Bolt'], A] }); ok(!podeConjurar(f, 'Giant Growth'), 'sem {G}'); ok(!podeConjurar(f, 'Lightning Bolt'), 'sem {R}');
});
prova('Skarrg, the Rage Pits', '{R}{G},{T}: criatura alvo ganha +1/+1 e atropelar até o fim do turno (Urso 2/2 → 3/3 com trample; some no turno seguinte)', () => {
  const e = cena({ campo: [[0, SK], [0, MT], [0, FO], [0, GB]], mao: [A] }); virar(e, SK, 0); resolveTudo(e, alvoN(e, GB)); const u = objN(e, 0, GB);
  igual(pt(e, u), [3, 3]); ok(kw(e, u, 'atropelar'), 'atropelar'); ok(objN(e, 0, SK).virada && objN(e, 0, MT).virada && objN(e, 0, FO).virada, 'Skarrg + Montanha + Floresta viraram');
  proxTurno(e);
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'o bônus acabou'); ok(!kw(e, objN(e, 0, GB), 'atropelar'), 'sem atropelar');
});
prova('Skarrg, the Rage Pits', 'pode mirar criatura do oponente; com trample o Urso atacando um Hill Giant 3/3 atropela; sem {R}{G} (só um deles) a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, SK], [0, MT], [0, FO], [1, GB]], mao: [A] }); virar(e, SK, 0); resolveTudo(e, alvoN(e, GB, 1)); igual(pt(e, objN(e, 1, GB)), [3, 3]);
  const f = cena({ campo: [[0, SK], [0, MT], [0, MT], [0, GB]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SK), 'sem {G} não ativa');
  const g = cena({ campo: [[0, SK], [0, MT], [0, FO]], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === SK), 'sem criatura alvo não ativa');
  const h = cena({ campo: [[0, SK], [0, MT], [0, FO], [0, GB], [1, 'Wall of Omens']], mao: [A] }); virar(h, SK, 0); resolveTudo(h, alvoN(h, GB)); ataca(h, [GB], bloqueia); igual(h.objs[objN(h, 1, 'Wall of Omens').id].dano, 3, 'o Muro recebeu 3'); igual(vida(h, 1), 40, 'o Muro 0/4 absorve os 3: nada passa');
  const i = cena({ campo: [[0, SK], [0, MT], [0, FO], [0, GB], [1, 'Wall of Omens']], mao: [A] }); virar(i, SK, 0); resolveTudo(i, alvoN(i, GB)); objN(i, 1, 'Wall of Omens').dano = 2; ataca(i, [GB], bloqueia); igual(vida(i, 1), 39, 'Muro com 2 de dano (resta 2): 3 de dano atropela 1 (atropelar usa o dano letal restante)');
});


// ───────── Mycosynth Golem: {11} criatura artefato Golem 4/5; afinidade com artefatos; mágicas de criatura artefato que EU conjuro têm afinidade com artefatos.
const MG = 'Mycosynth Golem', GG = 'Geode Golem';
prova('Mycosynth Golem', '{11} Golem artefato 4/5; custa {1} a menos por artefato que controlo (com 6 Ornithopters + 5 Wastes cabe; com 5 + 5 não; com onze terrenos cabe sem artefato)', () => {
  const e = cena({ campo: [...terrenos(11, 0, WA)], mao: [[0, MG], A] }); ok(podeConjurar(e, MG), '11 terrenos'); joga(e, MG); const o = objN(e, 0, MG); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Golem')); igual(pt(e, o), [4, 5]);
  const f = cena({ campo: [...Array(6).fill([0, 'Ornithopter']), ...terrenos(5, 0, WA)], mao: [[0, MG]] }); ok(podeConjurar(f, MG), '11 − 6 = 5 terrenos');
  const g = cena({ campo: [...Array(5).fill([0, 'Ornithopter']), ...terrenos(5, 0, WA)], mao: [[0, MG]] }); ok(!podeConjurar(g, MG), '11 − 5 = 6 > 5 terrenos');
  const h = cena({ campo: [...Array(5).fill([1, 'Ornithopter']), ...terrenos(5, 0, WA)], mao: [[0, MG]] }); ok(!podeConjurar(h, MG), 'artefatos do oponente não contam');
});
prova('Mycosynth Golem', 'em campo dá afinidade às criaturas artefato que conjuro: Geode Golem {5} com Mycosynth + Sol Ring (2 artefatos) custa {3} e cabe com Sol Ring + 1 terreno; sem o Golem não cabe', () => {
  const e = cena({ campo: [[0, MG], [0, 'Sol Ring'], [0, WA]], mao: [[0, GG], A] }); ok(podeConjurar(e, GG), 'cabe');
  const f = cena({ campo: [[0, 'Sol Ring'], [0, WA]], mao: [[0, GG], A] }); ok(!podeConjurar(f, GG), 'sem o Mycosynth: {5} não cabe com 3 de mana');
  const g = cena({ campo: [[0, MG], [0, 'Sol Ring']], mao: [[0, GG], A] }); ok(!podeConjurar(g, GG), 'só {C}{C} não paga {3}');
  joga(e, GG); ok(objN(e, 0, GG), 'conjurado de verdade');
});
prova('Mycosynth Golem', 'só criaturas artefato ganham a afinidade: Mind Stone {2} (artefato não criatura) segue custando {2}; e o Golem do OPONENTE não dá afinidade a mim', () => {
  const e = cena({ campo: [[0, MG], [0, 'Sol Ring']], mao: [[0, 'Sculpting Steel'], A] }); ok(!podeConjurar(e, 'Sculpting Steel'), 'Sculpting Steel {3} (artefato) não é reduzida: Sol Ring dá só 2');
  const f = cena({ campo: [[1, MG], [0, 'Sol Ring'], [0, WA]], mao: [[0, GG], A] }); ok(!podeConjurar(f, GG), 'o Golem dele não me ajuda');
});


// ───────── Geode Golem: {5} criatura artefato Golem 5/3 com atropelar; sempre que causar dano de combate a um jogador, você pode conjurar seu comandante da zona de comando sem pagar o custo de mana (custos adicionais, como a taxa do comandante, ainda se pagam).
const CMD = 'Hill Giant';
prova('Geode Golem', '{5} Golem artefato 5/3 com atropelar', () => {
  const e = cena({ campo: [...terrenos(5, 0, WA)], mao: [[0, GG], A] }); joga(e, GG); const o = objN(e, 0, GG); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Golem')); igual(pt(e, o), [5, 3]); ok(kw(e, o, 'atropelar'));
  const f = cena({ campo: [...terrenos(4, 0, WA)], mao: [[0, GG], A] }); ok(!podeConjurar(f, GG), 'quatro manas não bastam');
});
const conjDe = (e: any, n: string, zona: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); resolveTudo(e, f); };
const temOpcaoDe = (e: any, n: string, zona: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); };
prova('Geode Golem', 'dano de combate ao jogador: posso conjurar o comandante do comando sem pagar o custo de mana ({3}{R} do Hill Giant, sem nenhum terreno)', () => {
  const e = cena({ cmd: [CMD], campo: [[0, GG]], mao: [A] }); ok(!temOpcaoDe(e, CMD, 'comando'), 'antes do dano não posso (sem mana)'); ataca(e, [GG]); igual(vida(e, 1), 35, 'o Golem causou 5');
  conjDe(e, CMD, 'comando'); ok(noCampo(e, 0).includes(CMD), 'o comandante entrou sem mana'); igual(e.jogs[0].zonas.comando.length, 0, 'saiu da zona de comando');
});
prova('Geode Golem', 'a permissão vale só no turno do dano: recusando agora, o comandante fica no comando; no turno seguinte sem mana não dá para conjurar', () => {
  const e = cena({ cmd: [CMD], campo: [[0, GG]], mao: [A] }); ataca(e, [GG]); ok(temOpcaoDe(e, CMD, 'comando'), 'a permissão existe até o fim do turno'); ok(!noCampo(e, 0).includes(CMD), 'não é obrigatório: continua no comando');
  proxTurno(e); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ok(!temOpcaoDe(e, CMD, 'comando'), 'no meu próximo turno a permissão acabou');
});
prova('Geode Golem', 'taxa do comandante ainda se paga: já conjurado uma vez, o grátis custa {2} (sem mana não há opção; com {2} entra e o gasto é só a taxa)', () => {
  const monta = (n: number) => { const e = cena({ cmd: [CMD], campo: [[0, GG], ...terrenos(n, 0, WA)], mao: [A] }); const c = Object.values(e.objs).find((x: any) => x.n === CMD && x.dono === 0) as any; e.jogs[0].imposto[c.id] = 1; return e; };
  const e = monta(0); ataca(e, [GG]); ok(!temOpcaoDe(e, CMD, 'comando'), 'sem {2} não conjura');
  const f = monta(2); ataca(f, [GG]); conjDe(f, CMD, 'comando'); ok(noCampo(f, 0).includes(CMD), 'entrou pagando só a taxa'); ok(todos(f, 0, WA).every((o: any) => o.virada), 'as duas Wastes viraram para a taxa de {2}'); igual(vida(f, 1), 35);
  const g = monta(1); ataca(g, [GG]); ok(!temOpcaoDe(g, CMD, 'comando'), 'com {1} não cobre a taxa de {2}');
});
prova('Geode Golem', 'bloqueado por dois Muros 0/4 (o atropelar não passa dano ao jogador) não dá a conjuração; o comandante do oponente não é o meu', () => {
  const e = cena({ cmd: [CMD], campo: [[0, GG], [1, 'Wall of Omens'], [1, 'Wall of Omens']], mao: [A] }); ataca(e, [GG], bloqueia); ok(!temOpcaoDe(e, CMD, 'comando'), 'sem dano ao jogador, sem conjuração'); igual(vida(e, 1), 40);
  const f = cena({ jogs: 2, cmd: [undefined, CMD], campo: [[0, GG]], mao: [A] }); ataca(f, [GG]); ok(!temOpcaoDe(f, CMD, 'comando'), 'comandante do oponente não'); ok(!noCampo(f).includes(CMD));
});


// ───────── Canoptek Spyder: {5} criatura artefato Aranha 4/4 com voar; sempre que outra criatura artefato (não ficha) ou Veículo que eu controlo entra, compre uma carta.
const CS = 'Canoptek Spyder';
prova('Canoptek Spyder', '{5} Aranha artefato 4/4 com voar', () => {
  const e = cena({ campo: [...terrenos(5, 0, WA)], mao: [[0, CS], A] }); joga(e, CS); const o = objN(e, 0, CS); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Spider')); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar'));
});
prova('Canoptek Spyder', 'compro uma carta quando outra criatura artefato entra (Ornithopter) e quando um Veículo entra (Smuggler\'s Copter); a própria Aranha entrando não compra', () => {
  const e = cena({ campo: [[0, CS]], mao: [[0, 'Ornithopter'], [0, 'Smuggler\'s Copter'], A] }); const m = mao(e); joga(e, 'Ornithopter'); igual(mao(e), m - 1 + 1, 'Ornithopter saiu e comprei 1');
  const f = cena({ campo: [[0, CS], ...terrenos(2, 0, WA)], mao: [[0, 'Smuggler\'s Copter'], A] }); const n = mao(f); joga(f, 'Smuggler\'s Copter'); igual(mao(f), n - 1 + 1, 'Veículo: comprei 1');
  const g = cena({ campo: [...terrenos(5, 0, WA)], mao: [[0, CS], A] }); const k = mao(g); joga(g, CS); igual(mao(g), k - 1, 'a Aranha entrando sozinha não compra');
});
prova('Canoptek Spyder', 'não compro por artefato que não é criatura (Sol Ring), por criatura que não é artefato (Grizzly Bears), por ficha de criatura artefato, nem pelo permanente do oponente', () => {
  const e = cena({ campo: [[0, CS], [0, WA]], mao: [[0, 'Sol Ring'], [0, GB], A] }); const m = mao(e); joga(e, 'Sol Ring'); igual(mao(e), m - 1, 'Sol Ring: não compra');
  const f = cena({ campo: [[0, CS], [0, FO], [0, FO]], mao: [[0, GB], A] }); const n = mao(f); joga(f, GB); igual(mao(f), n - 1, 'Urso: não compra');
  const g = cena({ campo: [[0, CS]], mao: [A] }); const k = mao(g); M.criarFicha(g, 0, { pt: [1, 1], cores: 'C', tipos: ['Artifact', 'Creature'], sub: ['Thopter'] } as any); resolveTudo(g); igual(mao(g), k, 'ficha artefato: não compra');
  const h = cena({ campo: [[0, CS]], mao: [A] }); const j = mao(h); h.por(1, 'Ornithopter', { zona: 'campo' }); igual(mao(h), j, 'a do oponente: não compra');
});
prova('Canoptek Spyder', 'duas Aranhas: cada uma compra pela outra (outra criatura artefato, não ficha) — a segunda entrando faz a primeira comprar, mas só a primeira (a própria não conta)', () => {
  const e = cena({ campo: [[0, CS], ...terrenos(5, 0, WA)], mao: [[0, CS], A] }); const m = mao(e); joga(e, CS); igual(mao(e), m - 1 + 1, 'a primeira Aranha comprou 1 pela segunda');
});


// ───────── Mask of Griselbrand: {1}{B}{B} equipamento artefato lendário; a criatura equipada tem voar e vínculo com a vida; quando morrer, posso pagar X vidas (X = seu poder) e comprar X cartas; equipar {3}.
const MK = 'Mask of Griselbrand';
const equipa = (e: any, alvo: string) => { M.avancar(e); ativa(e, MK); resolveTudo(e, alvoN(e, alvo)); };
prova('Mask of Griselbrand', '{1}{B}{B} equipamento lendário; equipar {3}: dá voar e vínculo com a vida; sem {3} não equipa; sem o Equipamento a criatura não tem', () => {
  const e = cena({ campo: [[0, SW], [0, SW], [0, SW]], mao: [[0, MK], A] }); joga(e, MK); const k = objN(e, 0, MK); ok(M.temTipo(e, k, 'Artifact') && M.dadoDe(e, k).sub.includes('Equipment') && M.dadoDe(e, k).super.includes('Legendary'));
  const f = cena({ campo: [[0, MK], [0, GB], ...terrenos(3, 0, WA)], mao: [A] }); ok(!kw(f, objN(f, 0, GB), 'voar') && !kw(f, objN(f, 0, GB), 'vinculoVida'));
  equipa(f, GB); const u = objN(f, 0, GB); ok(kw(f, u, 'voar'), 'voar'); ok(kw(f, u, 'vinculoVida'), 'vínculo'); igual(pt(f, u), [2, 2], 'sem bônus de P/T'); ok(objN(f, 0, MK).anexo?.id === u.id, 'anexado');
  const g = cena({ campo: [[0, MK], [0, GB], ...terrenos(2, 0, WA)], mao: [A] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === MK), 'com {2} não equipa');
});
prova('Mask of Griselbrand', 'a criatura equipada ataca com vínculo com a vida: ganho vida igual ao dano (Hill Giant 3)', () => {
  const e = cena({ campo: [[0, MK], [0, HG], ...terrenos(3, 0, WA)], mao: [A] }); equipa(e, HG); resolveTudo(e); ataca(e, [HG]); igual(vida(e, 0), 43, 'ganhei 3'); igual(vida(e, 1), 37);
});
const bolt = (e: any, alvo: string, j = 0) => { e.por(0, 'Lightning Bolt', { zona: 'mao' }); e.por(0, MT); joga(e, 'Lightning Bolt', ou(alvoN(e, alvo, j), pagaSim)); };
prova('Mask of Griselbrand', 'quando a equipada morre, pago X vidas (X = poder) e compro X cartas: Hill Giant (3) → 37 de vida e +3 cartas; recusando, nada', () => {
  const mk = () => { const e = cena({ campo: [[0, MK], [0, HG], ...terrenos(3, 0, WA)], mao: [A] }); equipa(e, HG); resolveTudo(e); return e; };
  const e = mk(); e.por(0, 'Lightning Bolt', { zona: 'mao' }); e.por(0, MT); const m = mao(e) - 1; joga(e, 'Lightning Bolt', ou(alvoN(e, HG, 0), pagaSim, sim)); ok(cemit(e).includes(HG), 'o Gigante morreu'); igual(vida(e, 0), 37, 'paguei 3'); igual(mao(e), m + 3, 'comprei 3');
  const f = mk(); f.por(0, 'Lightning Bolt', { zona: 'mao' }); f.por(0, MT); const n = mao(f) - 1; joga(f, 'Lightning Bolt', ou(alvoN(f, HG, 0), nao, naoPaga)); ok(cemit(f).includes(HG)); igual(vida(f, 0), 40, 'recusei'); igual(mao(f), n);
  ok(noCampo(f, 0).includes(MK), 'o Equipamento fica em campo');
});
prova('Mask of Griselbrand', 'com 2 de vida e criatura de poder 3 não posso pagar X (só se paga a vida que se tem, 119.4): vida e mão ficam iguais', () => {
  const e = cena({ campo: [[0, MK], [0, HG], ...terrenos(3, 0, WA)], mao: [A] }); equipa(e, HG); resolveTudo(e); e.jogs[0].vida = 2; e.por(0, 'Lightning Bolt', { zona: 'mao' }); e.por(0, MT); const m = mao(e) - 1; joga(e, 'Lightning Bolt', ou(alvoN(e, HG, 0), pagaSim, sim)); ok(cemit(e).includes(HG)); igual(vida(e, 0), 2, 'não pode pagar 3 com 2'); igual(mao(e), m);
});
prova('Mask of Griselbrand', 'sem estar equipada, a morte da criatura não dispara nada (vida e mão iguais)', () => {
  const f = cena({ campo: [[0, MK], [0, HG]], mao: [A] }); f.por(0, 'Lightning Bolt', { zona: 'mao' }); f.por(0, MT); const n = mao(f) - 1; joga(f, 'Lightning Bolt', ou(alvoN(f, HG, 0), pagaSim, sim)); ok(cemit(f).includes(HG)); igual(vida(f, 0), 40); igual(mao(f), n, 'sem equipar nada acontece');
});
prova('Mask of Griselbrand', 'X é o poder da criatura ao morrer, com bônus: Urso 2/2 com Giant Growth (5/5) morre no Wrath of God e vale 5', () => {
  const e = cena({ campo: [[0, MK], [0, GB], [0, FO], ...terrenos(6, 0, WA)], mao: [[0, 'Giant Growth'], [0, 'Wrath of God'], A] }); joga(e, 'Giant Growth', alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [5, 5]); equipa(e, GB); resolveTudo(e); e.por(0, PL); e.por(0, PL);
  const m = mao(e) - 1; joga(e, 'Wrath of God', ou(pagaSim, sim)); ok(cemit(e).includes(GB), 'o Urso morreu'); igual(vida(e, 0), 35, 'paguei 5'); igual(mao(e), m + 5, 'comprei 5');
});


// ───────── Parhelion II: {6}{W}{W} veículo lendário 5/5 com voar, iniciativa... (voar, golpe inicial, vigilância); ao atacar, crie dois Anjos 4/4 brancos com voar e vigilância atacando; tripular 4.
const PA = 'Parhelion II';
const tripula = (e: any, ...ns: string[]) => { ativa(e, PA); resolveTudo(e, (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id]?.n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }); };
prova('Parhelion II', '{6}{W}{W} Veículo lendário 5/5: parado não é criatura; com voar, iniciativa de primeiro golpe e vigilância', () => {
  const e = cena({ campo: [...terrenos(6, 0, WA), [0, PL], [0, PL]], mao: [[0, PA], A] }); joga(e, PA); const o = objN(e, 0, PA); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Vehicle') && M.dadoDe(e, o).super.includes('Legendary')); ok(!M.temTipo(e, o, 'Creature'), 'parado não é criatura');
  const f = cena({ campo: [[0, PA], [0, 'Hill Giant'], [0, GB]], mao: [A] }); M.avancar(f); tripula(f, HG, GB); const p = objN(f, 0, PA); ok(M.temTipo(f, p, 'Creature'), 'virou criatura'); igual(pt(f, p), [5, 5]); ok(kw(f, p, 'voar') && kw(f, p, 'primeiroAtaque') && kw(f, p, 'vigilancia'), 'voar, golpe primeiro, vigilância');
});
prova('Parhelion II', 'tripular 4: Hill Giant sozinho (poder 3) não basta; Hill Giant + Urso (5) bastam; dois Ursos (4) bastam exatamente', () => {
  const e = cena({ campo: [[0, PA], [0, HG]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === PA), 'poder 3 não oferece tripular');
  const f = cena({ campo: [[0, PA], [0, GB], [0, GB]], mao: [A] }); M.avancar(f); tripula(f, GB, GB); ok(M.temTipo(f, objN(f, 0, PA), 'Creature'), 'dois Ursos = 4'); ok(todos(f, 0, GB).every((o: any) => o.virada), 'os dois viraram');
});
prova('Parhelion II', 'ao atacar crio dois Anjos 4/4 brancos com voar e vigilância JÁ atacando: 5 + 4 + 4 = 13 ao oponente; vigilância mantém todos desvirados', () => {
  const e = cena({ campo: [[0, PA], [0, GB], [0, GB]], mao: [A] }); M.avancar(e); tripula(e, GB, GB); ate(e, 'atacar'); atacaCom(e, objN(e, 0, PA)); fecha(e, 'atacar');
  const an = fichas(e).filter((o: any) => M.dadoDe(e, o).sub.includes('Angel')); igual(an.length, 2, 'dois Anjos'); for (const a of an) { igual(pt(e, a), [4, 4]); ok(kw(e, a, 'voar') && kw(e, a, 'vigilancia'), 'voar e vigilância'); ok(M.dadoDe(e, a).cores.includes('W') && !a.virada, 'branco, desvirado'); }
  andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 40 - 13, 'Parhelion 5 + dois Anjos 4'); ok(!objN(e, 0, PA).virada, 'vigilância: não virou ao atacar');
});
prova('Parhelion II', 'sem atacar (só tripulado) não nascem Anjos; Anjos criados atacando não disparam o gatilho de novo (são fichas, não o Veículo)', () => {
  const e = cena({ campo: [[0, PA], [0, GB], [0, GB]], mao: [A] }); M.avancar(e); tripula(e, GB, GB); ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(fichas(e).length, 0, 'sem atacar, sem Anjos'); 
  const f = cena({ campo: [[0, PA], [0, GB], [0, GB]], mao: [A] }); M.avancar(f); tripula(f, GB, GB); ataca(f, [PA]); igual(fichas(f).length, 2, 'só dois, não quatro');
});


// ───────── Merciless Eviction: {4}{W}{B} feitiço; escolha um: exile todos os artefatos / criaturas / encantamentos / planeswalkers.
const ME = 'Merciless Eviction';
const modo = (k: number) => (p: any) => p.tipo === 'modo' || p.tipo === 'opcao' ? Math.min(k, p.ops.length - 1) : -1;
const campoMisto = (extra: any[] = []) => cena({ campo: [...terrenos(4, 0, WA), [0, PL], [0, SW], [0, GB], [1, HG], [0, 'Sol Ring'], [1, 'Mind Stone'], [0, 'Soul Warden'], [1, 'Phyrexian Arena'], [0, 'Jace, the Mind Sculptor'], ...extra], mao: [[0, ME], A] });
prova('Merciless Eviction', 'modo 1: exila TODOS os artefatos (meus e do oponente); criaturas, encantamentos e planeswalkers ficam', () => {
  const e = campoMisto(); joga(e, ME, modo(0)); ok(!noCampo(e).includes('Sol Ring') && !noCampo(e).includes('Mind Stone'), 'artefatos fora'); ok(exilio(e, 0).includes('Sol Ring') && exilio(e, 1).includes('Mind Stone'), 'exilados, não destruídos');
  ok(noCampo(e).includes(GB) && noCampo(e).includes(HG) && noCampo(e).includes('Soul Warden') && noCampo(e).includes('Phyrexian Arena') && noCampo(e).includes('Jace, the Mind Sculptor'), 'o resto fica'); ok(cemit(e).includes(ME), 'o feitiço vai ao cemitério');
});
prova('Merciless Eviction', 'modo 2: exila todas as criaturas (as duas mesas); não toca nos terrenos nem nos outros tipos', () => {
  const e = campoMisto(); joga(e, ME, modo(1)); ok(!noCampo(e).includes(GB) && !noCampo(e).includes(HG) && !noCampo(e).includes('Soul Warden'), 'criaturas fora'); ok(exilio(e, 0).includes(GB) && exilio(e, 1).includes(HG), 'exiladas'); ok(noCampo(e).includes('Sol Ring') && noCampo(e).includes('Mind Stone') && noCampo(e).includes('Phyrexian Arena') && noCampo(e).includes('Jace, the Mind Sculptor') && noCampo(e).includes(PL), 'o resto fica');
});
prova('Merciless Eviction', 'modo 3: exila todos os encantamentos; modo 4: todos os planeswalkers; cada modo só mexe no seu tipo', () => {
  const e = campoMisto(); joga(e, ME, modo(2)); ok(!noCampo(e).includes('Phyrexian Arena') && exilio(e, 1).includes('Phyrexian Arena'), 'Arena exilada'); ok(noCampo(e).includes('Jace, the Mind Sculptor') && noCampo(e).includes(GB) && noCampo(e).includes('Sol Ring'), 'o resto fica');
  const f = campoMisto(); joga(f, ME, modo(3)); ok(!noCampo(f).includes('Jace, the Mind Sculptor') && exilio(f, 0).includes('Jace, the Mind Sculptor'), 'Jace exilado'); ok(noCampo(f).includes('Phyrexian Arena') && noCampo(f).includes(GB) && noCampo(f).includes('Sol Ring'), 'o resto fica');
});
prova('Merciless Eviction', 'custa {4}{W}{B}: sem {B} ou sem {W} não conjura; é feitiço (não instantâneo)', () => {
  ok(!podeConjurar(cena({ campo: [...terrenos(5, 0, WA), [0, PL]], mao: [[0, ME], A] }), ME), 'sem {B}'); ok(!podeConjurar(cena({ campo: [...terrenos(5, 0, WA), [0, SW]], mao: [[0, ME], A] }), ME), 'sem {W}'); ok(!podeConjurar(cena({ campo: [...terrenos(3, 0, WA), [0, PL], [0, SW]], mao: [[0, ME], A] }), ME), 'só cinco manas'); ok(podeConjurar(cena({ campo: [...terrenos(4, 0, WA), [0, PL], [0, SW]], mao: [[0, ME], A] }), ME), 'seis manas, com W e B');
});


// ───────── Mana Flare: {2}{R} encantamento; sempre que um jogador vira um terreno por mana, esse jogador adiciona mais uma mana do mesmo tipo que aquele terreno produziu.
const MF = 'Mana Flare';
prova('Mana Flare', '{2}{R} encantamento; terreno virado por mana rende o dobro: Montanha + Wastes (4 manas) pagam o Hill Giant {3}{R}; sem o Flare duas manas só', () => {
  const e = cena({ campo: [[0, MT], [0, WA]], mao: [[0, MF], A] }); ok(!podeConjurar(e, MF), 'só duas manas: não paga {2}{R}');
  const f = cena({ campo: [[0, MF], [0, MT], [0, WA]], mao: [[0, HG], A] }); ok(podeConjurar(f, HG), 'R R + C C = {3}{R}'); joga(f, HG); ok(objN(f, 0, HG), 'entrou de verdade');
  const g = cena({ campo: [[0, MT], [0, WA]], mao: [[0, HG], A] }); ok(!podeConjurar(g, HG), 'sem o Flare duas manas só');
  const h = cena({ campo: [[0, MT], [0, MT], [0, MT]], mao: [[0, MF], A] }); joga(h, MF); ok(objN(h, 0, MF) && M.temTipo(h, objN(h, 0, MF), 'Enchantment'));
});
prova('Mana Flare', 'a mana extra é do MESMO tipo: Floresta rende {G}{G} (paga Grizzly Bears {1}{G} sozinha), Montanha rende {R}{R}, mas não {G}; Wastes rende {C}{C}', () => {
  const e = cena({ campo: [[0, MF], [0, FO]], mao: [[0, GB], A] }); ok(podeConjurar(e, GB), 'G + G paga {1}{G}'); joga(e, GB); ok(objN(e, 0, GB), 'urso entrou só com a Floresta');
  const f = cena({ campo: [[0, MF], [0, MT]], mao: [[0, GB], A] }); ok(!podeConjurar(f, GB), 'R R não paga {G}');
  const g = cena({ campo: [[0, MF], [0, WA]], mao: [[0, 'Wall of Omens'], A] }); ok(!podeConjurar(g, 'Wall of Omens'), 'C C não paga {W}');
  const h = cena({ campo: [[0, MF], [0, PL]], mao: [[0, 'Wall of Omens'], A] }); ok(podeConjurar(h, 'Wall of Omens'), 'W W paga {1}{W}');
});
prova('Mana Flare', 'só terreno vira mana dobrada: Sol Ring (artefato) segue dando {C}{C} (Sculpting Steel {3} não cabe); criatura de mana (Llanowar Elves) também não dobra', () => {
  const e = cena({ campo: [[0, MF], [0, 'Sol Ring']], mao: [[0, 'Sculpting Steel'], A] }); ok(!podeConjurar(e, 'Sculpting Steel'), 'Sol Ring continua com 2');
  const f = cena({ campo: [[0, MF], [0, 'Llanowar Elves']], mao: [[0, GB], A] }); objN(f, 0, 'Llanowar Elves').doente = false; ok(!podeConjurar(f, GB), 'o Elfo dá um {G} só: {1}{G} não cabe');
});
prova('Mana Flare', 'vale para qualquer jogador: o oponente com Montanha + Wastes no turno dele também dobra (Hill Giant dele)', () => {
  const e = cena({ campo: [[0, MF], [1, MT], [1, WA]], mao: [A] }); e.por(1, HG, { zona: 'mao' }); e.turno.ativo = 1; e.turno.primeiro = 1; e.turno.passo = 'principal1'; e.turno.n = 3; e.perg = null; M.avancar(e);
  ok(e.perg && e.perg.j === 1, 'prioridade do oponente'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === HG), 'o oponente também dobra com o MEU Mana Flare');
});


// ───────── Bloomvine Regent: {3}{G}{G} Dragão 4/5 com voar; sempre que ele ou outro Dragão que eu controlo entra, ganho 3 de vida. Presságio Claim Territory {2}{G}: busque até duas Florestas básicas, uma vai ao campo virada e outra à mão; embaralhe; depois do presságio, o cartão volta ao grimório.
const BR = 'Bloomvine Regent', CT = 'Claim Territory';
const ACD = 'Ancient Copper Dragon';
prova('Bloomvine Regent', '{3}{G}{G} Dragão 4/5 com voar; entrando eu ganho 3 de vida', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...terrenos(3, 0, WA)], mao: [[0, BR], A] }); joga(e, BR); const o = objN(e, 0, BR); ok(M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Dragon')); igual(pt(e, o), [4, 5]); ok(kw(e, o, 'voar')); igual(vida(e, 0), 43, '+3');
  const f = cena({ campo: [[0, FO], ...terrenos(4, 0, WA)], mao: [[0, BR], A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === BR && o.face === undefined), 'sem {G}{G} o Regent não, só o presságio');
});
prova('Bloomvine Regent', 'outro Dragão meu entrando também dá 3 de vida; criatura que não é Dragão não dá; sem o Regent em campo o Dragão não rende vida', () => {
  const e = cena({ campo: [[0, BR], ...terrenos(6, 0, MT)], mao: [[0, ACD], A] }); joga(e, ACD); ok(objN(e, 0, ACD), 'Dragão entrou'); igual(vida(e, 0), 43, 'um Dragão meu: +3');
  const g = cena({ campo: [[0, BR], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(g, GB); igual(vida(g, 0), 40, 'Urso não é Dragão');
  const h = cena({ campo: [...terrenos(6, 0, MT)], mao: [[0, ACD], A] }); joga(h, ACD); igual(vida(h, 0), 40, 'sem o Regent em campo o Dragão não rende vida');
});
prova('Bloomvine Regent', 'Dragão do oponente entrando não me dá vida (só os que EU controlo)', () => {
  const e = cena({ campo: [[0, BR], ...terrenos(6, 1, MT)], mao: [A] }); e.por(1, ACD, { zona: 'mao' }); e.turno.ativo = 1; e.turno.primeiro = 1; e.turno.passo = 'principal1'; e.turno.n = 3; e.perg = null; M.avancar(e); conj(e, ACD); resolveTudo(e); ok(objN(e, 1, ACD), 'o Dragão dele entrou'); igual(vida(e, 0), 40, 'sem vida para mim'); igual(vida(e, 1), 40, 'nem para ele');
});
prova('Bloomvine Regent', 'presságio Claim Territory {2}{G}: busco até duas Florestas básicas (uma ao campo VIRADA, outra à mão), só básicas Floresta, embaralha e o Regent volta ao grimório', () => {
  const e = cena({ campo: [[0, FO], ...terrenos(2, 0, WA)], mao: [[0, BR], A] }); noGrim(e, FO); noGrim(e, FO); noGrim(e, IS); noGrim(e, 'Breeding Pool'); const g0 = grim(e); let vistas: string[] = [];
  e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === BR && o.face === 0);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'acao') { vistas = p.ops.map((o: any) => e.objs[o.o ?? o.id]?.n); } return -1; });
  ok(vistas.every((n: string) => n === FO || n === undefined), 'só Floresta básica: ' + vistas); igual(todos(e, 0, FO).length, 2, 'uma Floresta ao campo (além da minha)'); ok(todos(e, 0, FO).some((o: any) => o.virada), 'a nova entrou virada'); ok(naZona(e, 0, 'mao').includes(FO), 'uma Floresta na mão');
  ok(!naZona(e, 0, 'cemiterio').includes(BR), 'não vai ao cemitério'); ok(e.jogs[0].zonas.grimorio.some((id: number) => e.objs[id].n === BR), 'o Regent voltou ao grimório (embaralhado)'); igual(grim(e), g0 - 2 + 1, 'duas Florestas saíram e o Regent entrou');
});


// ───────── Lunar Convocation: {W}{B} encantamento; no início do meu final de turno, se ganhei vida neste turno, cada oponente perde 1; se ganhei E perdi vida neste turno, crio um Morcego 1/1 preto com voar; {1}{B}, pague 2 de vida: compre uma carta.
const LC = 'Lunar Convocation', SWD = 'Soul Warden';
const aoFinal = (x: any) => x.turno.passo === 'final' || (!!x.perg && x.perg.tipo !== 'acao');
const chegaFinal = (e: any) => { for (let g = 0; e.turno.passo !== 'final' && !e.fim; g++) { if (g > 60) throw new Error('não chegou ao final'); if (!e.perg) { M.avancar(e, aoFinal); continue; } if (e.perg.tipo === 'acao') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), aoFinal); else M.responder(e, 0, aoFinal); } };
const final = (e: any, f = (_p: any) => -1) => { chegaFinal(e); if (!e.perg) M.avancar(e); resolveTudo(e, f); };
const morcegos = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Bat'));
const compra2 = (e: any) => { e.perg = null; M.avancar(e); ativa(e, LC, 0); resolveTudo(e); };   // paga {1}{B} e 2 de vida
prova('Lunar Convocation', '{W}{B} encantamento; sem ganhar vida no turno o final não faz nada (oponente com 40, nenhum Morcego)', () => {
  const e = cena({ campo: [[0, PL], [0, SW]], mao: [[0, LC], A] }); joga(e, LC); ok(objN(e, 0, LC) && M.temTipo(e, objN(e, 0, LC), 'Enchantment'));
  const f = cena({ campo: [[0, LC]], mao: [A] }); final(f); igual(vida(f, 1), 40); igual(morcegos(f).length, 0); igual(vida(f, 0), 40);
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL]], mao: [[0, LC], A] }), LC), 'sem {B} não');
});
prova('Lunar Convocation', 'ganhei vida neste turno (Soul Warden + criatura entrando): cada oponente perde 1 no meu final; sem perder vida não há Morcego', () => {
  const e = cena({ campo: [[0, LC], [0, SWD], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); igual(vida(e, 0), 41, 'ganhei 1'); final(e); igual(vida(e, 1), 39, 'o oponente perdeu 1'); igual(morcegos(e).length, 0, 'sem perda de vida minha, sem Morcego'); igual(vida(e, 0), 41);
  const f = cena({ jogs: 3, campo: [[0, LC], [0, SWD], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(f, GB); final(f); igual([vida(f, 1), vida(f, 2)], [39, 39], 'cada oponente (dois)');
});
prova('Lunar Convocation', 'ganhei E perdi vida neste turno: o oponente perde 1 e crio um Morcego 1/1 preto com voar (perder pagando os 2 da compra)', () => {
  const e = cena({ campo: [[0, LC], [0, SWD], [0, FO], [0, FO], [0, SW], [0, SW], [0, WA]], mao: [[0, GB], A] }); joga(e, GB); compra2(e); igual(vida(e, 0), 41 - 2, 'ganhei 1 e paguei 2'); final(e);
  const m = morcegos(e); igual(m.length, 1, 'um Morcego'); igual(pt(e, m[0]), [1, 1]); ok(M.dadoDe(e, m[0]).cores.includes('B') && kw(e, m[0], 'voar'), 'preto com voar'); igual(vida(e, 1), 39, 'dreno também');
});
prova('Lunar Convocation', 'só perder vida (sem ganhar) não dá nada: sem dreno, sem Morcego; ganhar um turno e perder em outro não soma', () => {
  const e = cena({ campo: [[0, LC], [0, SW], [0, WA]], mao: [A] }); compra2(e); igual(vida(e, 0), 38); final(e); igual(vida(e, 1), 40, 'sem ganho, sem dreno'); igual(morcegos(e).length, 0, 'sem Morcego');
  const f = cena({ campo: [[0, LC], [0, SWD], [0, FO], [0, FO], [0, SW], [0, WA]], mao: [[0, GB], A] }); joga(f, GB); final(f); igual(vida(f, 1), 39); proxTurno(f); andaAte(f, 'principal1'); proxTurno(f); andaAte(f, 'principal1'); compra2(f); final(f);
  igual(vida(f, 1), 39, 'no turno seguinte só perdi: nada'); igual(morcegos(f).length, 0, 'sem Morcego');
});
prova('Lunar Convocation', 'só no MEU final de turno: ganhar vida no turno do oponente e chegar ao final dele não dispara', () => {
  const e = cena({ campo: [[0, LC], [1, SWD], [1, FO], [1, FO]], mao: [A] }); e.por(1, GB, { zona: 'mao' }); e.turno.ativo = 1; e.turno.primeiro = 1; e.turno.passo = 'principal1'; e.turno.n = 3; e.perg = null; M.avancar(e); conj(e, GB); resolveTudo(e); igual(vida(e, 1), 41, 'ele ganhou 1');
  final(e); igual(vida(e, 0), 40, 'eu não perco vida'); igual(vida(e, 1), 41); igual(morcegos(e, 0).length + morcegos(e, 1).length, 0);
});
prova('Lunar Convocation', '{1}{B}, pague 2 de vida: compro uma carta; sem {B} ou com 1 de vida não dá', () => {
  const e = cena({ campo: [[0, LC], [0, SW], [0, WA]], mao: [A] }); const m = mao(e), g = grim(e); compra2(e); igual(mao(e), m + 1, 'comprei'); igual(grim(e), g - 1); igual(vida(e, 0), 38, 'paguei 2');
  const f = cena({ campo: [[0, LC], [0, WA], [0, WA]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === LC), 'sem {B}');
  const h = cena({ campo: [[0, LC], [0, SW], [0, WA]], mao: [A] }); h.jogs[0].vida = 1; M.avancar(h); ok(!h.perg.ops.some((o: any) => o.a === 'ativar' && h.objs[o.id].n === LC), 'com 1 de vida não posso pagar 2');
  const i = cena({ campo: [[0, LC], [0, SW], [0, SW], [0, SW], [0, SW]], mao: [A] }); compra2(i); compra2(i); igual(mao(i), 3, 'pode repetir: Ornithopter + duas compradas'); igual(vida(i, 0), 36);
});


// ───────── Kellan, the Fae-Blooded: {2}{R} Humano Fada lendário 2/2 com golpe duplo; as OUTRAS criaturas que controlo ganham +1/+0 por Aura e Equipamento anexados a Kellan. Aventura Birthright Boon {1}{W}: busque uma Aura ou Equipamento, revele-o, ponha na mão, embaralhe.
const KE = 'Kellan, the Fae-Blooded', BB = 'Birthright Boon', BSP = 'Bonesplitter';
prova('Kellan, the Fae-Blooded', '{2}{R} lendário Humano Fada 2/2 com golpe duplo; golpe duplo causa 4 de dano ao oponente atacando sozinho', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, MT]], mao: [[0, KE], A] }); joga(e, KE); const k = objN(e, 0, KE); ok(M.dadoDe(e, k).super.includes('Legendary') && M.dadoDe(e, k).sub.includes('Human') && M.dadoDe(e, k).sub.includes('Faerie')); igual(pt(e, k), [2, 2]); ok(kw(e, k, 'golpeDuplo'), 'golpe duplo');
  const f = cena({ campo: [[0, KE]], mao: [A] }); ataca(f, [KE]); igual(vida(f, 1), 36, 'dois golpes de 2');
});
prova('Kellan, the Fae-Blooded', 'cada Equipamento anexado a Kellan dá +1/+0 às OUTRAS minhas criaturas (Urso 2/2 → 3/2 → 4/2 com dois); a Kellan não; criatura do oponente não', () => {
  const e = cena({ campo: [[0, KE], [0, GB], [1, GB], [0, BSP], [0, 'Swiftfoot Boots'], ...terrenos(4, 0, WA)], mao: [A] }); M.avancar(e); const gb0 = objN(e, 0, GB); igual(pt(e, gb0), [2, 2], 'base');
  ativa(e, BSP); resolveTudo(e, alvoN(e, KE, 0)); igual(pt(e, gb0), [3, 2], 'um Equipamento em Kellan'); igual(pt(e, objN(e, 0, KE)), [4, 2], 'Kellan: 2 + 2 da Bonesplitter, sem o bônus da própria habilidade'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'o Urso do oponente não');
  e.perg = null; M.avancar(e); ativa(e, 'Swiftfoot Boots', 0); resolveTudo(e, alvoN(e, KE, 0)); igual(pt(e, gb0), [4, 2], 'dois Equipamentos em Kellan');
});
prova('Kellan, the Fae-Blooded', 'Equipamento anexado a OUTRA criatura não conta; Aura em Kellan conta (Rancor: +2/+0 em Kellan, +1/+0 nas outras)', () => {
  const e = cena({ campo: [[0, KE], [0, GB], [0, BSP], ...terrenos(2, 0, WA)], mao: [A] }); M.avancar(e); ativa(e, BSP); resolveTudo(e, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 2], 'o Urso equipado só tem os +2 da Bonesplitter'); igual(pt(e, objN(e, 0, KE)), [2, 2], 'Kellan sem Equipamento: nada');
  const f = cena({ campo: [[0, KE], [0, GB], [0, MT], [0, FO]], mao: [[0, 'Rancor'], A] }); joga(f, 'Rancor', alvoN(f, KE, 0)); igual(pt(f, objN(f, 0, KE)), [4, 2], 'Rancor +2/+0'); igual(pt(f, objN(f, 0, GB)), [3, 2], 'Aura em Kellan: +1/+0 nas outras');
});
prova('Kellan, the Fae-Blooded', 'Birthright Boon {1}{W} (aventura): busca Aura ou Equipamento (não criatura) e põe na mão; Kellan vai para o exílio e depois posso conjurá-lo', () => {
  const e = cena({ campo: [[0, PL], [0, WA], [0, MT], [0, MT], [0, MT]], mao: [[0, KE], A] }); noGrim(e, BSP); noGrim(e, 'Rancor'); noGrim(e, GB); let vistas: string[] = [];
  e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === KE && o.face === 0); resolveTudo(e, (p: any) => { if (p.tipo !== 'acao') { vistas = p.ops.map((o: any) => e.objs[o.o ?? o.id]?.n); return escolhe(e, BSP)(p); } return -1; });
  ok(!vistas.includes(GB), 'criatura não é oferecida: ' + vistas); ok(vistas.includes(BSP) && vistas.includes('Rancor'), 'Aura e Equipamento são: ' + vistas); ok(naZona(e, 0, 'mao').includes(BSP), 'Bonesplitter na mão'); ok(exilio(e).includes(KE), 'Kellan na aventura (exílio)');
  conjDe(e, KE, 'exilio'); ok(noCampo(e, 0).includes(KE), 'conjurei Kellan do exílio com {2}{R}');
});
prova('Kellan, the Fae-Blooded', 'Birthright Boon sem {W} não é oferecida; sem Aura/Equipamento no grimório nada vem à mão mas Kellan ainda vai ao exílio', () => {
  const e = cena({ campo: [[0, WA], [0, WA]], mao: [[0, KE], A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === KE && o.face === 0), 'sem {W}');
  const f = cena({ campo: [[0, PL], [0, WA]], mao: [[0, KE], A] }); noGrim(f, GB); f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === KE && o.face === 0); resolveTudo(f); ok(exilio(f).includes(KE), 'exílio'); ok(!naZona(f, 0, 'mao').includes(GB), 'o Urso não veio'); igual(mao(f), 1, 'só o Ornithopter na mão');
});


// ───────── Vincent Valentine: {2}{B}{B} Assassino lendário 2/2; sempre que uma criatura de um oponente morre, ponha marcadores +1/+1 em Vincent iguais ao poder dela; sempre que ataca, posso transformá-lo. Galian Beast 3/2 lendário com atropelar e vínculo com a vida: quando morre, volta ao campo virado.
const VV = 'Vincent Valentine', GBE = 'Galian Beast';
const transforma = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const mata = (e: any, alvo: string, j: number) => { e.por(0, 'Lightning Bolt', { zona: 'mao' }); e.por(0, MT); joga(e, 'Lightning Bolt', alvoN(e, alvo, j)); };
prova('Vincent Valentine', '{2}{B}{B} Assassino lendário 2/2', () => {
  const e = cena({ campo: [[0, SW], [0, SW], [0, WA], [0, WA]], mao: [[0, VV], A] }); joga(e, VV); const o = objN(e, 0, VV); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Assassin')); igual(pt(e, o), [2, 2]);
  ok(!podeConjurar(cena({ campo: [[0, SW], ...terrenos(3, 0, WA)], mao: [[0, VV], A] }), VV), 'sem {B}{B} não');
});
prova('Vincent Valentine', 'criatura do oponente morre: ganho marcadores +1/+1 iguais ao poder (Hill Giant 3 → 5/5); criatura MINHA morrendo não conta', () => {
  const e = cena({ campo: [[0, VV], [1, HG]], mao: [A] }); mata(e, HG, 1); ok(cemit(e, 1).includes(HG)); igual(mais1(objN(e, 0, VV)), 3, 'três marcadores'); igual(pt(e, objN(e, 0, VV)), [5, 5]);
  const f = cena({ campo: [[0, VV], [0, HG]], mao: [A] }); mata(f, HG, 0); ok(cemit(f, 0).includes(HG)); igual(mais1(objN(f, 0, VV)), 0, 'a minha não conta');
  const g = cena({ campo: [[0, VV], [1, GB], [1, GB]], mao: [A] }); mata(g, GB, 1); igual(mais1(objN(g, 0, VV)), 2, 'Urso 2'); 
});
prova('Vincent Valentine', 'usa o poder da criatura ao morrer (com bônus de Giant Growth: Urso 5/5 do oponente — o oponente a reforça — vale 5)', () => {
  const e = cena({ campo: [[0, VV], [1, GB], [1, FO]], mao: [A] }); e.por(1, 'Giant Growth', { zona: 'mao' }); mata(e, GB, 1); igual(mais1(objN(e, 0, VV)), 2, 'sem o bônus o poder é 2');
  const f = cena({ campo: [[0, VV], [1, 'Wall of Omens']], mao: [A] }); mata(f, 'Wall of Omens', 1); igual(mais1(objN(f, 0, VV)), 0, 'poder 0 → nenhum marcador'); 
});
const ataqueTalvez = (e: any, nome: string, resp: 'sim' | 'nao') => { ate(e, 'atacar'); const id = objN(e, 0, nome).id; const para = (x: any) => (!!x.perg && x.perg.tipo !== 'atacar') || x.turno.passo === 'principal2';
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'atacar' && o.id === id && o.jog === 1), para); if (e.perg?.tipo === 'atacar') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'pronto'), para);
  for (let g = 0; g < 40 && e.turno.passo !== 'principal2'; g++) { if (!e.perg) { M.avancar(e, para); continue; } const p = e.perg; const k = p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === resp) : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : 0; M.responder(e, k, para); } };
prova('Vincent Valentine', 'ao atacar posso transformá-lo em Galian Beast: 3/2 com atropelar e vínculo com a vida (causa 3 e ganho 3); recusando segue Vincent 2/2 (causa 2, nada ganho)', () => {
  const e = cena({ campo: [[0, VV]], mao: [A] }); ataqueTalvez(e, VV, 'sim'); const o = e.objs[objN(e, 0, VV).id]; igual(M.dadoDe(e, o).n, GBE, 'transformado'); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'atropelar') && kw(e, o, 'vinculoVida'), 'atropelar e vínculo'); igual(vida(e, 1), 37, 'causou 3 como Galian Beast'); igual(vida(e, 0), 43, 'vínculo: ganhei 3');
  const f = cena({ campo: [[0, VV]], mao: [A] }); ataqueTalvez(f, VV, 'nao'); const p = objN(f, 0, VV); igual(M.dadoDe(f, p).n, VV, 'segue Vincent'); igual(pt(f, p), [2, 2]); igual(vida(f, 1), 38, 'causou 2'); igual(vida(f, 0), 40);
});
prova('Vincent Valentine', 'os marcadores acumulados ficam ao transformar (3 do Hill Giant: Galian Beast 6/5); só ataca o próprio Vincent dispara a transformação (outro atacante não)', () => {
  const e = cena({ campo: [[0, VV], [1, HG]], mao: [A] }); mata(e, HG, 1); igual(mais1(objN(e, 0, VV)), 3); e.perg = null; ataqueTalvez(e, VV, 'sim'); const o = objN(e, 0, VV); igual(M.dadoDe(e, o).n, GBE); igual(pt(e, o), [6, 5], '3/2 + 3 marcadores'); 
  const f = cena({ campo: [[0, VV], [0, GB]], mao: [A] }); ataqueTalvez(f, GB, 'sim'); igual(M.dadoDe(f, objN(f, 0, VV)).n, VV, 'Vincent parado: sem pergunta, sem transformar');
});
prova('Vincent Valentine', 'Galian Beast morrendo (Lightning Bolt) volta ao campo VIRADO e como Vincent (frente), sem os marcadores antigos', () => {
  const e = cena({ campo: [[0, VV]], mao: [A] }); ataqueTalvez(e, VV, 'sim'); igual(M.dadoDe(e, objN(e, 0, VV)).n, GBE); e.perg = null; mata(e, VV, 0); const o: any = noCampo(e, 0).includes(VV) ? objN(e, 0, VV) : null; ok(o, 'voltou ao campo'); ok(o.virada, 'virado'); igual(M.dadoDe(e, o).n, VV, 'frente'); igual(pt(e, o), [2, 2]); ok(!cemit(e).includes(VV), 'não ficou no cemitério');
  const f = cena({ campo: [[0, VV]], mao: [A] }); mata(f, VV, 0); ok(cemit(f).includes(VV) && !noCampo(f, 0).includes(VV), 'Vincent (frente) morrendo fica no cemitério: só o Galian Beast volta');
});


// ───────── Chandra, Awakened Inferno: {4}{R}{R} planeswalker lendário (lealdade 6); não pode ser anulada; +2: cada oponente recebe um emblema ("no início da sua manutenção, este emblema causa 1 de dano a você"); −3: 3 de dano a cada criatura que não é Elemental; −X: X de dano a criatura ou planeswalker alvo — se o permanente que sofreu o dano fosse morrer neste turno, exile-o.
const CA = 'Chandra, Awakened Inferno';
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const pw = (n: string, l: number, j = 0) => [j, n, { obj: { marc: { loyalty: l } } }];
const lealdade = (e: any, n = CA, j = 0) => objN(e, j, n).marc.loyalty;
const chandra = (extra: any[] = [], l = 6) => cena({ campo: [pw(CA, l), ...extra], mao: [A] });
const habil = (e: any, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, CA, k); resolveTudo(e, f); };
const elemental = (e: any, j = 0) => M.criarFicha(e, j, { pt: [2, 2], cores: 'R', tipos: ['Creature'], sub: ['Elemental'] } as any);
prova('Chandra, Awakened Inferno', '{4}{R}{R} planeswalker lendário (Chandra), lealdade inicial 6; sem {R}{R} não conjura', () => {
  const e = cena({ campo: [[0, MT], [0, MT], ...terrenos(4, 0, WA)], mao: [[0, CA], A] }); joga(e, CA); const o = objN(e, 0, CA); ok(M.temTipo(e, o, 'Planeswalker') && M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Chandra')); igual(o.marc.loyalty, 6, 'lealdade 6');
  ok(!podeConjurar(cena({ campo: [[0, MT], ...terrenos(5, 0, WA)], mao: [[0, CA], A] }), CA), 'só um {R}: não');
});
const eleAnula = (e: any, nome: string) => { e.por(1, 'Counterspell', { zona: 'mao' }); e.por(1, IS); e.por(1, IS); e.perg = null; M.avancar(e); conj(e, nome);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  const pode = !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell');
  if (pode) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e); return pode; };
prova('Chandra, Awakened Inferno', 'não pode ser anulada: o oponente com Counterspell e duas Ilhas anula o Hill Giant mas, mesmo lançando o Counterspell, a Chandra resolve', () => {
  const monta = () => cena({ campo: [...terrenos(2, 0, MT), ...terrenos(4, 0, WA)], mao: [A] });
  const c = monta(); c.por(0, HG, { zona: 'mao' }); ok(eleAnula(c, HG), 'o oponente pôde responder'); ok(!noCampo(c, 0).includes(HG) && cemit(c, 0).includes(HG), 'controle: o oponente anulou o Hill Giant'); ok(cemit(c, 1).includes('Counterspell'), 'gastou o Counterspell');
  const e = monta(); e.por(0, CA, { zona: 'mao' }); ok(eleAnula(e, CA), 'o oponente também lançou o Counterspell contra ela'); ok(noCampo(e, 0).includes(CA), 'Chandra resolveu mesmo assim'); ok(!cemit(e, 0).includes(CA)); ok(cemit(e, 1).includes('Counterspell'), 'o Counterspell foi gasto (sem efeito)'); igual(lealdade(e), 6);
});
prova('Chandra, Awakened Inferno', '+2: cada oponente recebe um emblema e a lealdade vai a 8; o emblema causa 1 de dano ao dono na manutenção dele, a cada turno; eu não recebo', () => {
  const e = chandra(); habil(e, 0); igual(lealdade(e), 8, '6 + 2'); igual(vida(e, 1), 40); proxTurno(e); if (!e.perg) M.avancar(e); resolveTudo(e); igual(vida(e, 1), 39, '1 de dano na manutenção dele'); igual(vida(e, 0), 40, 'eu não');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); proxTurno(e); if (!e.perg) M.avancar(e); resolveTudo(e); igual(vida(e, 1), 38, 'de novo no turno seguinte dele');
});
prova('Chandra, Awakened Inferno', '+2 com três jogadores: cada oponente recebe seu emblema; dois +2 em turnos diferentes dão 2 de dano por manutenção', () => {
  const e = cena({ jogs: 3, campo: [pw(CA, 6)], mao: [A] }); habil(e, 0); proxTurno(e); if (!e.perg) M.avancar(e); resolveTudo(e); igual(vida(e, 1), 39, 'oponente 1'); andaAte(e, 'principal1'); proxTurno(e); if (!e.perg) M.avancar(e); resolveTudo(e); igual(vida(e, 2), 39, 'oponente 2 também tem o emblema (1 por manutenção)'); igual(vida(e, 0), 40);
});
prova('Chandra, Awakened Inferno', '−3: 3 de dano a cada criatura que não é Elemental (minhas e dele: Urso e Hill Giant morrem); o Elemental e os planeswalkers sobrevivem; lealdade 3', () => {
  const e = chandra([[0, GB], [1, HG], [1, GB], [1, 'Jace, the Mind Sculptor']]); const el = elemental(e, 1); habil(e, 1); igual(lealdade(e), 3, '6 − 3');
  ok(!noCampo(e).includes(GB) && !noCampo(e).includes(HG), 'os não-Elementais morreram'); ok(cemit(e, 0).includes(GB) && cemit(e, 1).includes(HG), 'no cemitério (morreram, não foram exilados)'); ok(e.campo.includes(el.id), 'o Elemental vive'); igual(el.dano, 0, 'sem dano');
  ok(noCampo(e, 1).includes('Jace, the Mind Sculptor'), 'planeswalker não é criatura: ilesa');
});
prova('Chandra, Awakened Inferno', '−3: criatura com toughness 4+ sobrevive com 3 de dano (Wall of Omens 0/4); sem a lealdade 3 a habilidade não é oferecida', () => {
  const e = chandra([[1, 'Wall of Omens']]); habil(e, 1); ok(noCampo(e, 1).includes('Wall of Omens'), 'o Muro sobrevive'); igual(objN(e, 1, 'Wall of Omens').dano, 3);
  const f = chandra([], 2); f.perg = null; M.avancar(f); const hab = f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === CA); ok(hab.length === 2, 'com lealdade 2: +2 e −X (X ≤ 2) cabem, o −3 não: ' + hab.length);
});
prova('Chandra, Awakened Inferno', '−X: X de dano a criatura alvo; se morreria por isso é EXILADA em vez de ir ao cemitério (Hill Giant com X = 3); lealdade 6 − 3 = 3', () => {
  const e = chandra([[1, HG]]); habil(e, 2, ou(xis(3), alvoN(e, HG, 1))); igual(lealdade(e), 3); ok(!noCampo(e, 1).includes(HG), 'saiu do campo'); ok(exilio(e, 1).includes(HG), 'exilada'); ok(!cemit(e, 1).includes(HG), 'não foi ao cemitério');
});
prova('Chandra, Awakened Inferno', '−X com X menor que a resistência: o dano fica; se a criatura morrer depois NESTE turno (Shock), vai ao exílio e não ao cemitério; no turno seguinte volta a morrer normalmente', () => {
  const e = chandra([[1, HG], [0, MT]]); e.por(0, 'Shock', { zona: 'mao' }); habil(e, 2, ou(xis(2), alvoN(e, HG, 1))); igual(lealdade(e), 4); ok(noCampo(e, 1).includes(HG), 'sobrevive com 2 de dano'); igual(objN(e, 1, HG).dano, 2);
  joga(e, 'Shock', alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'morreu'); ok(exilio(e, 1).includes(HG), 'exilada pelo efeito da Chandra'); ok(!cemit(e, 1).includes(HG), 'não está no cemitério');
});
prova('Chandra, Awakened Inferno', '−X mira planeswalker (Jace do oponente, lealdade 3, X = 3: morre e é exilado); X pode ser a lealdade toda: Chandra vai a 0 e morre; não alveja jogador nem terreno', () => {
  const e = chandra([pw('Jace, the Mind Sculptor', 3, 1)]); habil(e, 2, ou(xis(3), alvoN(e, 'Jace, the Mind Sculptor', 1))); ok(!noCampo(e, 1).includes('Jace, the Mind Sculptor'), 'Jace morreu'); ok(exilio(e, 1).includes('Jace, the Mind Sculptor'), 'exilado'); ok(!cemit(e, 1).includes('Jace, the Mind Sculptor'));
  const f = chandra([[1, HG], [1, WA]]); f.perg = null; M.avancar(f); ativa(f, CA, 2); let alvos: string[] = []; resolveTudo(f, (p: any) => { if (p.tipo === 'x') return xis(1)(p); if (p.tipo === 'alvo') { alvos = p.ops.map((o: any) => o.jog !== undefined ? 'jog' + o.jog : f.objs[o.o].n); return alvoN(f, HG, 1)(p); } return -1; });
  ok(!alvos.some((n: string) => n.startsWith('jog')) && !alvos.includes(WA), 'só criatura/planeswalker: ' + alvos);
  const g = chandra([[1, 'Wall of Omens']], 6); g.perg = null; M.avancar(g); ativa(g, CA, 2); let xs: number[] = []; resolveTudo(g, (p: any) => { if (p.tipo === 'x') { xs = p.ops.map((o: any) => o.v); return xis(6)(p); } return alvoN(g, 'Wall of Omens', 1)(p); }); ok(xs.includes(6) && Math.max(...xs) === 6, 'X até 6: ' + xs); ok(!noCampo(g, 0).includes(CA), 'Chandra com 0 de lealdade morre'); ok(exilio(g, 1).includes('Wall of Omens'), 'o Muro (6 ≥ 4) exilado');
});
prova('Chandra, Awakened Inferno', 'só uma habilidade de lealdade por turno; no turno seguinte pode usar outra', () => {
  const e = chandra(); habil(e, 0); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CA), 'uma só por turno');
  proxTurno(e); andaAte(e, 'principal1'); proxTurno(e); andaAte(e, 'principal1'); e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CA), 'no meu turno seguinte volta a poder');
});


// ───────── Riverchurn Monument: {1}{U} artefato; {1},{T}: qualquer número de jogadores alvo moem duas cartas; Exaustão — {2}{U}{U},{T}: qualquer número de jogadores alvo moem tantas cartas quanto há no cemitério de cada um (uma vez só).
const RM = 'Riverchurn Monument';
const alvosJ = (...js: number[]) => { const feitos: number[] = []; return (p: any) => { if (p.tipo !== 'alvo') return -1; for (const j of js) if (!feitos.includes(j)) { const k = p.ops.findIndex((o: any) => o.jog === j); if (k >= 0) { feitos.push(j); return k; } } return p.ops.findIndex((o: any) => o.a === 'pronto'); }; };
const cheio = (e: any, j: number, n: number, nome = 'Hill Giant') => { for (let i = 0; i < n; i++) e.por(j, nome, { zona: 'cemiterio' }); };
const moer1 = (e: any, ...js: number[]) => { e.perg = null; M.avancar(e); ativa(e, RM, 0); resolveTudo(e, alvosJ(...js)); };
const moer2 = (e: any, ...js: number[]) => { e.perg = null; M.avancar(e); ativa(e, RM, 1); resolveTudo(e, alvosJ(...js)); };
prova('Riverchurn Monument', '{1}{U} artefato', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, RM], A] }); joga(e, RM); const o = objN(e, 0, RM); ok(o && M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature'));
  ok(!podeConjurar(cena({ campo: [[0, WA], [0, WA]], mao: [[0, RM], A] }), RM), 'sem {U} não');
});
prova('Riverchurn Monument', '{1},{T}: eu e o oponente moemos 2 cada (as cartas vão do grimório ao cemitério)', () => {
  const e = cena({ campo: [[0, RM], [0, WA]], mao: [A] }); moer1(e, 0, 1); igual([e.jogs[0].zonas.cemiterio.length, e.jogs[0].zonas.grimorio.length], [2, 28], 'eu moí 2'); igual([e.jogs[1].zonas.cemiterio.length, e.jogs[1].zonas.grimorio.length], [2, 28], 'ele moeu 2'); ok(objN(e, 0, RM).virada, 'virou'); ok(objN(e, 0, WA).virada, 'pagou {1}');
});
prova('Riverchurn Monument', 'qualquer número de alvos: só o oponente (2), só eu (2), ninguém (0), os três jogadores', () => {
  const e = cena({ campo: [[0, RM], [0, WA]], mao: [A] }); moer1(e, 1); igual([e.jogs[0].zonas.cemiterio.length, e.jogs[1].zonas.cemiterio.length], [0, 2], 'só ele');
  const f = cena({ campo: [[0, RM], [0, WA]], mao: [A] }); moer1(f, 0); igual([f.jogs[0].zonas.cemiterio.length, f.jogs[1].zonas.cemiterio.length], [2, 0], 'só eu');
  const g = cena({ campo: [[0, RM], [0, WA]], mao: [A] }); moer1(g); igual([g.jogs[0].zonas.cemiterio.length, g.jogs[1].zonas.cemiterio.length], [0, 0], 'zero alvos: ninguém mói');
  const h = cena({ jogs: 3, campo: [[0, RM], [0, WA]], mao: [A] }); moer1(h, 0, 1, 2); igual([0, 1, 2].map(j => h.jogs[j].zonas.cemiterio.length), [2, 2, 2], 'os três moem 2');
});
prova('Riverchurn Monument', 'precisa de {1} e de estar desvirado; virado ou sem mana a habilidade não é oferecida; mói só o que o grimório tem (1 carta → só 1)', () => {
  const e = cena({ campo: [[0, RM]], mao: [A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === RM), 'sem mana não');
  const f = cena({ campo: [[0, RM, { virada: true }], [0, WA]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === RM), 'virado não');
  const g = cena({ campo: [[0, RM], [0, WA]], mao: [A] }); for (const id of [...g.jogs[1].zonas.grimorio].slice(1)) M.mover(g, id, 'exilio'); igual(grim(g, 1), 1); moer1(g, 1); igual(g.jogs[1].zonas.cemiterio.length, 1, 'só havia uma'); igual(grim(g, 1), 0);
});
prova('Riverchurn Monument', 'Exaustão {2}{U}{U},{T}: cada alvo mói tantas cartas quanto tem no cemitério (eu 3 → 6; ele 2 → 4); só uma vez, nem em outro turno', () => {
  const e = cena({ campo: [[0, RM], [0, IS], [0, IS], [0, WA], [0, WA]], mao: [A] }); cheio(e, 0, 3); cheio(e, 1, 2); moer2(e, 0, 1); igual([e.jogs[0].zonas.cemiterio.length, e.jogs[0].zonas.grimorio.length], [6, 27], 'eu: 3 + 3'); igual([e.jogs[1].zonas.cemiterio.length, e.jogs[1].zonas.grimorio.length], [4, 28], 'ele: 2 + 2');
  proxTurno(e); andaAte(e, 'principal1'); proxTurno(e); andaAte(e, 'principal1'); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === RM && o.k === 1), 'exaustão só uma vez, mesmo em outro turno');
});
prova('Riverchurn Monument', 'Exaustão com cemitério vazio mói 0; exige {U}{U}; a habilidade comum ({1}) segue disponível depois da exaustão', () => {
  const e = cena({ campo: [[0, RM], [0, IS], [0, IS], [0, WA], [0, WA]], mao: [A] }); moer2(e, 0, 1); igual([e.jogs[0].zonas.cemiterio.length, e.jogs[1].zonas.cemiterio.length], [0, 0], 'cemitério vazio: nada');
  const f = cena({ campo: [[0, RM], [0, IS], [0, WA], [0, WA], [0, WA]], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === RM && o.k === 1), 'com um só {U} a exaustão não aparece');
  const g = cena({ campo: [[0, RM], [0, IS], [0, IS], [0, WA], [0, WA], [0, WA]], mao: [A] }); cheio(g, 1, 2); moer2(g, 1); igual(g.jogs[1].zonas.cemiterio.length, 4); proxTurno(g); andaAte(g, 'principal1'); proxTurno(g); andaAte(g, 'principal1'); moer1(g, 1); igual(g.jogs[1].zonas.cemiterio.length, 6, 'a habilidade comum ainda funciona: 4 + 2');
});


// ───────── Commit // Memory — Commit: {3}{U} instantâneo; ponha a mágica ou o permanente que não é terreno alvo na biblioteca do dono, na segunda posição a partir do topo. Memory (Aftermath, {4}{U}{U} feitiço, só do cemitério): cada jogador embaralha a mão e o cemitério na biblioteca e compra sete cartas.
const CM = 'Commit';
const topo2 = (e: any, j: number) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 2]].n; };
const topoN = (e: any, j: number) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
prova('Commit', '{3}{U} instantâneo: permanente não terreno alvo (Hill Giant do oponente) vai à biblioteca do dono, SEGUNDA a partir do topo', () => {
  const e = cena({ campo: [[0, IS], ...terrenos(3, 0, WA), [1, HG]], mao: [[0, CM], A] }); noGrim(e, 'Lightning Bolt', 1); noGrim(e, 'Shock', 1); const g0 = grim(e, 1);
  joga(e, CM, alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'saiu do campo'); igual(grim(e, 1), g0 + 1, 'está na biblioteca dele'); igual(topo2(e, 1), HG, 'segunda a partir do topo'); igual(topoN(e, 1), 'Shock', 'o topo continua igual'); ok(cemit(e, 0).includes(CM), 'Commit vai ao cemitério');
});
prova('Commit', 'meu permanente vira o alvo e volta à MINHA biblioteca; ficha deixa de existir; terreno não é alvo legal', () => {
  const e = cena({ campo: [[0, IS], ...terrenos(3, 0, WA), [0, GB], [0, FO], [1, HG]], mao: [[0, CM], A] }); e.perg = null; M.avancar(e); conj(e, CM); let alvos: string[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, GB, 0)(p); } return -1; });
  ok(alvos.includes(GB) && alvos.includes(HG) && !alvos.includes(FO) && !alvos.includes(WA) && !alvos.includes(IS), 'terreno não é alvo: ' + alvos); igual(topo2(e, 0), GB, 'meu Urso na minha biblioteca');
  const f = cena({ campo: [[0, IS], ...terrenos(3, 0, WA)], mao: [[0, CM], A] }); const t = M.criarFicha(f, 1, { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: ['Elf'] } as any); const g1 = grim(f, 1); joga(f, CM, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === t.id) : -1); ok(!f.campo.includes(t.id), 'a ficha saiu'); igual(grim(f, 1), g1, 'ficha não entra na biblioteca');
});
prova('Commit', 'alvo mágica na pilha: respondo à minha Giant Growth com Commit; ela vai à minha biblioteca, em segundo, sem resolver (o Urso segue 2/2)', () => {
  const e = cena({ campo: [[0, IS], ...terrenos(3, 0, WA), [0, FO], [0, GB]], mao: [[0, CM], [0, 'Giant Growth'], A] }); e.perg = null; M.avancar(e); conj(e, 'Giant Growth'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? alvoN(e, GB, 0)(p) : -1);
  igual(pt(e, objN(e, 0, GB)), [5, 5], 'controle: sem resposta resolve');
  const f = cena({ campo: [[0, IS], ...terrenos(3, 0, WA), [0, FO], [0, GB]], mao: [[0, CM], [0, 'Giant Growth'], A] }); f.perg = null; M.avancar(f); conj(f, 'Giant Growth'); if (f.perg.tipo === 'alvo') M.responder(f, alvoN(f, GB, 0)(f.perg));
  ok(f.pilha.length === 1 && f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === CM), 'Commit disponível com Giant Growth na pilha'); conj(f, CM); resolveTudo(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].n === 'Giant Growth') : -1);
  igual(pt(f, objN(f, 0, GB)), [2, 2], 'a Giant Growth não resolveu'); igual(topo2(f, 0), 'Giant Growth', 'Giant Growth em segundo na minha biblioteca'); ok(!cemit(f, 0).includes('Giant Growth'), 'não foi ao cemitério');
});
prova('Commit', 'com a biblioteca vazia o alvo vira a única carta (segunda posição = fundo); alvo que sai antes: Commit é anulado por falta de alvo', () => {
  const e = cena({ campo: [[0, IS], ...terrenos(3, 0, WA), [1, HG]], mao: [[0, CM], A] }); for (const id of [...e.jogs[1].zonas.grimorio]) M.mover(e, id, 'exilio'); joga(e, CM, alvoN(e, HG, 1)); igual(grim(e, 1), 1); igual(topoN(e, 1), HG, 'única carta');
  ok(!podeConjurar(cena({ campo: [[0, IS], ...terrenos(3, 0, WA)], mao: [[0, CM], A] }), CM), 'sem alvo (nem mágica nem permanente não terreno) não se conjura');
});
prova('Commit', 'Memory (aftermath) {4}{U}{U}: só do cemitério; da mão a metade Memory não é oferecida; cada jogador embaralha mão e cemitério na biblioteca e compra sete; Memory é exilada', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(4, 0, WA)], mao: [A] }); e.por(0, CM, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); e.por(1, HG, { zona: 'cemiterio' }); e.por(1, 'Shock', { zona: 'cemiterio' }); e.por(1, 'Shock', { zona: 'mao' });
  const t0 = grim(e, 0) + e.jogs[0].zonas.mao.length + e.jogs[0].zonas.cemiterio.length, t1 = grim(e, 1) + e.jogs[1].zonas.mao.length + e.jogs[1].zonas.cemiterio.length;
  e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CM && o.face === 0 && e.objs[o.id].zona === 'cemiterio'), 'Memory do cemitério'); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CM && o.face === undefined), 'Commit (a frente) não sai do cemitério');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CM && o.face === 0); resolveTudo(e); igual(mao(e, 0), 7, 'comprei 7'); igual(mao(e, 1), 7, 'ele comprou 7'); igual([e.jogs[0].zonas.cemiterio.length, e.jogs[1].zonas.cemiterio.length], [0, 0], 'cemitérios embaralhados'); ok(exilio(e, 0).includes(CM), 'Memory exilada (aftermath)');
  igual(grim(e, 0) + mao(e, 0) + exilio(e, 0).length, t0, 'nenhuma carta minha perdida (Commit está no exílio)'); igual(grim(e, 1) + mao(e, 1), t1, 'nenhuma dele perdida');
});
prova('Commit', 'Memory não sai da mão e não custa menos: Commit na mão só é conjurado como instantâneo {3}{U}; sem {4}{U}{U} (cinco manas) Memory não é oferecida', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(3, 0, WA)], mao: [A] }); e.por(0, CM, { zona: 'cemiterio' }); ok(!podeConjurar(e, CM), 'cinco manas não pagam Memory');
  const f = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(4, 0, WA)], mao: [[0, CM], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === CM && o.face === 0), 'da mão não há Memory');
});


// ───────── Worldwalker Helm: {2}{U} artefato; se eu fosse criar uma ou mais fichas de artefato, em vez disso crio essas fichas mais uma ficha Mapa adicional (Mapa: artefato com "{1},{T}, sacrifique: criatura alvo que controlo explora; só como feitiço"); {1}{U},{T}: crie uma ficha que é cópia de ficha de artefato alvo que controlo.
const WH = 'Worldwalker Helm', PI = 'Prosperous Innkeeper';
const fichasDe = (e: any, j = 0) => fichas(e, j).map((o: any) => M.dadoDe(e, o).n || (o.ficha && o.ficha.nome) || '?').sort();
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Treasure'));
const mapas = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Map'));
prova('Worldwalker Helm', '{2}{U} artefato; sem ele o Prosperous Innkeeper cria só um Tesouro (controle)', () => {
  const e = cena({ campo: [[0, IS], [0, WA], [0, WA]], mao: [[0, WH], A] }); joga(e, WH); const o = objN(e, 0, WH); ok(o && M.temTipo(e, o, 'Artifact'));
  const f = cena({ campo: [[0, FO], [0, WA]], mao: [[0, PI], A] }); joga(f, PI); igual(tesouros(f).length, 1, 'um Tesouro'); igual(mapas(f).length, 0, 'sem Mapa');
});
prova('Worldwalker Helm', 'com o Helm, a ficha de artefato (Tesouro do Innkeeper) vem com um Mapa adicional: um Tesouro e um Mapa', () => {
  const e = cena({ campo: [[0, WH], [0, FO], [0, WA]], mao: [[0, PI], A] }); joga(e, PI); igual(tesouros(e).length, 1, 'um Tesouro'); igual(mapas(e).length, 1, 'um Mapa a mais'); ok(M.temTipo(e, mapas(e)[0], 'Artifact'), 'Mapa é artefato'); igual(fichas(e).length, 2, 'só duas fichas');
});
prova('Worldwalker Helm', 'só vale para fichas de ARTEFATO que eu crio: ficha de Elemental da Young Pyromancer não ganha Mapa; fichas do oponente não ganham Mapa para mim', () => {
  const e = cena({ campo: [[0, WH], [0, MT], [0, MT], [0, 'Young Pyromancer']], mao: [[0, 'Shock'], A] }); joga(e, 'Shock', alvoJ(1)); igual(mapas(e).length, 0, 'ficha não artefato: sem Mapa'); ok(fichas(e).length >= 1, 'a ficha de Elemental veio');
  const f = cena({ campo: [[0, WH], [1, FO], [1, WA]], mao: [A] }); f.por(1, PI, { zona: 'mao' }); f.turno.ativo = 1; f.turno.primeiro = 1; f.turno.passo = 'principal1'; f.turno.n = 3; f.perg = null; M.avancar(f); conj(f, PI); resolveTudo(f); igual(tesouros(f, 1).length, 1, 'o Tesouro dele'); igual(mapas(f, 1).length + mapas(f, 0).length, 0, 'ele não ganha o Mapa do meu Helm');
});
prova('Worldwalker Helm', '{1}{U},{T}: copia uma ficha de artefato minha (Tesouro); a cópia também é ficha de artefato e por isso vem com outro Mapa; sem ficha alvo não ativa', () => {
  const e = cena({ campo: [[0, WH], [0, IS], [0, IS], [0, WA], [0, FO], [0, WA]], mao: [[0, PI], A] }); joga(e, PI); igual(tesouros(e).length, 1); igual(mapas(e).length, 1);
  e.perg = null; M.avancar(e); ativa(e, WH, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && M.dadoDe(e, e.objs[o.o]).sub.includes('Treasure')) : -1);
  igual(tesouros(e).length, 2, 'dois Tesouros: o original e a cópia'); igual(mapas(e).length, 2, 'a cópia trouxe outro Mapa'); ok(objN(e, 0, WH).virada, 'o Helm virou');
  const f = cena({ campo: [[0, WH], [0, IS], [0, WA], [0, 'Sol Ring']], mao: [A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === WH), 'Sol Ring não é ficha: sem alvo, não ativa');
});
prova('Worldwalker Helm', 'a cópia só mira ficha de artefato MINHA (não a do oponente) e custa {1}{U}: sem {U} não ativa', () => {
  const e = cena({ campo: [[0, WH], [0, WA], [0, WA]], mao: [A] }); M.criarFicha(e, 1, { nome: 'Map' } as any); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === WH), 'a ficha do oponente não é alvo; e sem {U}');
  const f = cena({ campo: [[0, WH], [0, WA], [0, WA]], mao: [A] }); M.criarFicha(f, 0, { nome: 'Map' } as any); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === WH), 'sem {U} (a ficha Mapa não faz mana): não');
  const g = cena({ campo: [[0, WH], [0, IS], [0, WA]], mao: [A] }); M.criarFicha(g, 0, { nome: 'Map' } as any); g.perg = null; M.avancar(g); ok(g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === WH), 'com {U}{1} e uma ficha de artefato minha: ativa');
});
prova('Worldwalker Helm', 'o Mapa: {1},{T}, sacrifique: minha criatura alvo explora (terreno no topo vai à mão; não terreno dá +1/+1 e posso mandar ao cemitério); só como feitiço', () => {
  const e = cena({ campo: [[0, WH], [0, FO], [0, WA], [0, WA], [0, GB]], mao: [[0, PI], A] }); joga(e, PI); const m0 = mapas(e)[0]; ok(m0); const mao0 = mao(e);
  e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id] === m0); resolveTudo(e, ou(alvoN(e, GB, 0), (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1)); ok(!e.campo.includes(m0.id), 'o Mapa foi sacrificado'); igual(mao(e), mao0 + 1, 'terreno (Wastes) no topo: foi à mão'); igual(mais1(objN(e, 0, GB)), 0, 'sem marcador');
  const f = cena({ campo: [[0, WH], [0, FO], [0, WA], [0, WA], [0, GB]], mao: [[0, PI], A] }); joga(f, PI); noGrim(f, 'Lightning Bolt'); const mp = mapas(f)[0]; f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'ativar' && f.objs[o.id] === mp); resolveTudo(f, ou(alvoN(f, GB, 0), (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1)); igual(mais1(objN(f, 0, GB)), 1, 'não terreno: +1/+1'); igual(topoN(f, 0), 'Lightning Bolt', 'recusei mandar ao cemitério: fica no topo');
});
prova('Worldwalker Helm', 'o Mapa só como feitiço: com uma mágica na pilha a habilidade do Mapa não é oferecida', () => {
  const e = cena({ campo: [[0, WH], [0, FO], [0, WA], [0, MT], [0, GB]], mao: [[0, PI], [0, 'Lightning Bolt'], A] }); joga(e, PI); e.por(0, MT); e.perg = null; M.avancar(e); const antes = e.perg.ops.some((o: any) => o.a === 'ativar' && M.dadoDe(e, e.objs[o.id]).sub?.includes('Map')); ok(antes, 'controle: com a pilha vazia está disponível');
  conj(e, 'Lightning Bolt'); if (e.perg.tipo === 'alvo') M.responder(e, alvoJ(1)(e.perg)); ok(e.pilha.length === 1, 'Bolt na pilha'); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && M.dadoDe(e, e.objs[o.id]).sub?.includes('Map')), 'com a pilha cheia o Mapa não ativa');
});


// ───────── Jin-Gitaxias // The Great Synthesis: {3}{U}{U} Phyrexiano Pretor lendário 5/5; resguardo {2}; sempre que conjuro mágica que não é criatura com valor de mana 3+, compro uma carta; {3}{U} (só como feitiço, com 7+ cartas na mão): exila e volta transformada — Saga: I compre cartas iguais ao tamanho da mão (e sem limite de mão); II devolva à mão todas as criaturas que não são Phyrexianas; III posso conjurar de graça qualquer número de mágicas da mão, exile a Saga e ela volta (frente).
const JG = 'Jin-Gitaxias', TGS = 'The Great Synthesis';
const sag = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === j && M.dadoDe(e, o).n === TGS);
prova('Jin-Gitaxias', '{3}{U}{U} Phyrexiano Pretor lendário 5/5; sem {U}{U} não conjura', () => {
  const e = cena({ campo: [[0, IS], [0, IS], ...terrenos(3, 0, WA)], mao: [[0, JG], A] }); joga(e, JG); const o = objN(e, 0, JG); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Phyrexian') && M.dadoDe(e, o).sub.includes('Praetor')); igual(pt(e, o), [5, 5]);
  ok(!podeConjurar(cena({ campo: [[0, IS], ...terrenos(4, 0, WA)], mao: [[0, JG], A] }), JG), 'sem o segundo {U}');
});
prova('Jin-Gitaxias', 'sempre que conjuro mágica que não é criatura de valor de mana 3 ou mais compro uma carta (Sculpting Steel {3}); valor 2 (Mind Stone), criatura 3+ (Hill Giant) e mágica do oponente não', () => {
  const e = cena({ campo: [[0, JG], ...terrenos(3, 0, WA)], mao: [[0, 'Sculpting Steel'], A] }); const m = mao(e); joga(e, 'Sculpting Steel'); igual(mao(e), m - 1 + 1, 'saiu Sculpting Steel e comprei 1');
  const f = cena({ campo: [[0, JG], ...terrenos(2, 0, WA)], mao: [[0, 'Mind Stone'], A] }); const n = mao(f); joga(f, 'Mind Stone'); igual(mao(f), n - 1, 'valor 2: não compra');
  const g = cena({ campo: [[0, JG], ...terrenos(4, 0, WA)], mao: [[0, HG], A] }); g.por(0, MT); const k = mao(g); joga(g, HG); igual(mao(g), k - 1, 'criatura: não compra');
  const h = cena({ campo: [[0, JG], [1, IS], [1, IS], [1, WA]], mao: [A] }); h.por(1, 'Sculpting Steel', { zona: 'mao' }); h.turno.ativo = 1; h.turno.primeiro = 1; h.turno.passo = 'principal1'; h.turno.n = 3; h.perg = null; M.avancar(h); const j0 = mao(h, 0); conj(h, 'Sculpting Steel'); resolveTudo(h); igual(mao(h, 0), j0, 'mágica do oponente não me faz comprar');
});
prova('Jin-Gitaxias', 'resguardo {2}: o oponente que mira Jin-Gitaxias com Lightning Bolt paga {2} ou a mágica é anulada', () => {
  const monta = () => { const e = cena({ campo: [[0, JG], ...terrenos(3, 1, MT), ...terrenos(2, 1, WA)], mao: [A] }); e.por(1, 'Lightning Bolt', { zona: 'mao' }); e.turno.ativo = 1; e.turno.primeiro = 1; e.turno.passo = 'principal1'; e.turno.n = 3; e.perg = null; M.avancar(e); return e; };
  const pagar = (v: boolean) => (p: any) => p.tipo === 'aMenosQuePagar' || p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => v ? (o.a === 'pagar' || o.a === 'sim') : (o.a === 'naoPagar' || o.a === 'nao')) : alvoN(null as any, '') (p);
  const e = monta(); conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === JG) : pagar(false)(p)); igual(objN(e, 0, JG).dano, 0, 'sem pagar o resguardo: anulada'); ok(cemit(e, 1).includes('Lightning Bolt'));
  const f = monta(); conj(f, 'Lightning Bolt'); resolveTudo(f, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].n === JG) : pagar(true)(p)); igual(objN(f, 0, JG).dano, 3, 'pagou {2}: o Bolt resolve e causa 3');
});
prova('Jin-Gitaxias', '{3}{U} com 7+ cartas na mão, só como feitiço: com 6 cartas, sem {3}{U}, ou no turno do oponente não é oferecida', () => {
  const com = (n: number, lands = 4) => { const e = cena({ campo: [[0, JG], [0, IS], ...terrenos(lands - 1, 0, WA)], mao: [A] }); for (let i = 1; i < n; i++) e.por(0, WA, { zona: 'mao' }); return e; };
  const e = com(7); M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === JG), 'com 7 cartas: oferecida');
  const f = com(6); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === JG), 'com 6 não');
  const g = com(7, 3); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === JG), 'sem {3}{U} não');
  const h = com(7); h.por(1, 'Ornithopter', { zona: 'mao' }); h.turno.ativo = 1; h.turno.primeiro = 1; h.turno.passo = 'principal1'; h.turno.n = 3; h.perg = null; M.avancar(h); ok(h.perg.j === 1 && !h.perg.ops.some((o: any) => o.a === 'ativar' && h.objs[o.id].n === JG), 'no turno dele não');
});
prova('Jin-Gitaxias', 'transformada vira a Saga The Great Synthesis; capítulo I compra cartas iguais ao tamanho da mão (7 → 14) e eu fico sem limite de mão (não descarto no fim do turno)', () => {
  const e = cena({ campo: [[0, JG], [0, IS], ...terrenos(3, 0, WA)], mao: [A] }); for (let i = 1; i < 7; i++) e.por(0, WA, { zona: 'mao' }); e.perg = null; M.avancar(e); ativa(e, JG, 0); resolveTudo(e);
  const s = sag(e); ok(s, 'virou a Saga'); ok(M.temTipo(e, s, 'Enchantment') && !M.temTipo(e, s, 'Creature') && M.dadoDe(e, s).sub.includes('Saga'), 'encantamento Saga'); igual(mao(e), 14, 'comprei 7 (tamanho da mão: 7)'); ok(s.marc.lore === 1 || s.marc.loyalty === undefined, 'um marcador de tradição');
  final(e); proxTurno(e); igual(mao(e), 14, 'no fim do turno não descartei até 7 (sem limite de mão)');
});
const meuProximoTurno = (e: any, f = (_p: any) => -1) => { const n0 = e.turno.n; const pronto = () => e.turno.ativo === 0 && e.turno.n > n0 && e.turno.passo === 'principal1' && e.perg?.tipo === 'acao' && !e.pilha.length;
  const para = (x: any) => x.turno.ativo === 0 && x.turno.n > n0 && x.turno.passo === 'principal1' && !x.pilha.length && !!x.perg && x.perg.tipo === 'acao';
  for (let g = 0; g < 200 && !pronto(); g++) { if (!e.perg) { M.avancar(e, para); continue; } const p = e.perg; let k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : f(p); if (k < 0) k = M.agenteBasico()(e, p); M.responder(e, k, para); } ok(pronto(), 'não chegou ao meu próximo turno'); };
const montaJin = (extra: any[] = [], hand: string[] = []) => { const e = cena({ campo: [[0, JG], [0, IS], ...terrenos(3, 0, WA), ...extra], mao: [A] }); for (let i = 1; i < 7; i++) e.por(0, WA, { zona: 'mao' }); for (const n of hand) e.por(0, n, { zona: 'mao' }); e.perg = null; M.avancar(e); ativa(e, JG, 0); resolveTudo(e); return e; };
prova('Jin-Gitaxias', 'capítulo II (no meu turno seguinte): devolve à mão todas as criaturas que NÃO são Phyrexianas — minhas e do oponente; Phyrexiana (ficha) fica; a Saga fica', () => {
  const e = cena({ campo: [[0, JG], [0, IS], ...terrenos(3, 0, WA), [0, GB], [1, HG]], mao: [A] }); for (let i = 1; i < 7; i++) e.por(0, WA, { zona: 'mao' }); const ph = M.criarFicha(e, 0, { pt: [1, 1], cores: 'B', tipos: ['Creature'], sub: ['Phyrexian'] } as any); e.perg = null; M.avancar(e); ativa(e, JG, 0); resolveTudo(e);
  ok(sag(e), 'Saga'); ok(noCampo(e, 0).includes(GB), 'ainda não (capítulo I só compra)'); meuProximoTurno(e);
  ok(!noCampo(e, 0).includes(GB) && naZona(e, 0, 'mao').includes(GB), 'meu Urso voltou à mão'); ok(!noCampo(e, 1).includes(HG) && naZona(e, 1, 'mao').includes(HG), 'o Hill Giant voltou à mão dele'); ok(e.campo.includes(ph.id), 'a Phyrexiana fica'); ok(sag(e), 'a Saga fica'); igual(sag(e).marc.lore, 2, 'dois marcadores de tradição');
});
prova('Jin-Gitaxias', 'capítulo III: posso conjurar de graça qualquer número de mágicas da mão (Hill Giant e Grizzly Bears sem mana); a Saga é exilada e Jin-Gitaxias volta (frente, 5/5)', () => {
  const e = montaJin([], [HG, GB]); const escolhe3 = (p: any) => p.tipo === 'jogar' ? (k => k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'nenhum'))(p.ops.findIndex((o: any) => o.id !== undefined && [HG, GB].includes(e.objs[o.id].n))) : -1;
  meuProximoTurno(e); ok(sag(e), 'Saga em campo no capítulo II'); meuProximoTurno(e, escolhe3);
  ok(noCampo(e, 0).includes(HG) && noCampo(e, 0).includes(GB), 'conjurei Hill Giant e Urso de graça'); ok(!sag(e), 'a Saga saiu'); const j = objN(e, 0, JG); ok(j, 'Jin-Gitaxias voltou'); igual(M.dadoDe(e, j).n, JG, 'de frente'); igual(pt(e, j), [5, 5]);
});
prova('Jin-Gitaxias', 'capítulo III com "nenhum": posso não conjurar nada; mesmo assim a Saga é exilada e Jin-Gitaxias volta', () => {
  const e = montaJin([], [HG]); meuProximoTurno(e); meuProximoTurno(e, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1); ok(!noCampo(e, 0).includes(HG) && naZona(e, 0, 'mao').includes(HG), 'o Gigante ficou na mão'); ok(!sag(e)); ok(objN(e, 0, JG), 'Jin voltou');
});


// ───────── Reshape the Earth: {6}{G}{G}{G} feitiço; busque até dez cartas de terreno, ponha-as no campo viradas e embaralhe.
const RE = 'Reshape the Earth';
const montaRE = (extra: (e: any) => void = () => {}) => { const e = cena({ campo: [...terrenos(3, 0, FO), ...terrenos(6, 0, WA)], mao: [[0, RE], A] }); extra(e); return e; };
const buscaN = (e: any, n: number, vistas?: string[]) => { let feitas = 0; return (p: any) => { if (p.tipo !== 'buscar') return -1; if (vistas) vistas.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); if (feitas >= n) return p.ops.findIndex((o: any) => o.a === 'nenhum'); feitas++; return p.ops.findIndex((o: any) => o.a === 'buscar'); }; };
prova('Reshape the Earth', '{6}{G}{G}{G} feitiço: sem três {G} (duas Florestas) não conjura; nove manas bastam', () => {
  ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, FO), ...terrenos(7, 0, WA)], mao: [[0, RE], A] }), RE), 'só {G}{G}'); ok(!podeConjurar(cena({ campo: [...terrenos(3, 0, FO), ...terrenos(5, 0, WA)], mao: [[0, RE], A] }), RE), 'só oito manas'); ok(podeConjurar(montaRE(), RE), 'três Florestas + seis Wastes');
});
prova('Reshape the Earth', 'busca até dez terrenos: com 30 Wastes no grimório entram exatamente dez, TODOS virados; não oferece mágica que não é terreno (Lightning Bolt); oferece terreno não básico (Breeding Pool)', () => {
  const e = montaRE((x: any) => { noGrim(x, 'Lightning Bolt'); noGrim(x, 'Breeding Pool'); }); const g0 = grim(e); const vistas: string[] = []; joga(e, RE, buscaN(e, 99, vistas));
  ok(vistas.includes('Breeding Pool') && !vistas.includes('Lightning Bolt'), 'só terrenos (inclusive o dual)');
  igual(e.campo.length, 9 + 10, 'dez terrenos novos'); igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.virada).length, 9 + 10, 'os nove (pagaram a mágica) e os dez novos estão virados'); igual(grim(e), g0 - 10, 'dez saíram do grimório'); ok(cemit(e).includes(RE));
});
prova('Reshape the Earth', '"até dez": posso escolher só três; ou nenhum (a mágica resolve e o grimório é embaralhado)', () => {
  const e = montaRE(); const g0 = grim(e); joga(e, RE, buscaN(e, 3)); igual(e.campo.length, 9 + 3, 'três novos'); igual(grim(e), g0 - 3);
  const f = montaRE(); const h0 = grim(f); joga(f, RE, buscaN(f, 0)); igual(f.campo.length, 9, 'nenhum novo'); igual(grim(f), h0); ok(cemit(f).includes(RE), 'a mágica foi ao cemitério');
});
prova('Reshape the Earth', 'com menos de dez terrenos no grimório traz só os que há (quatro), e os terrenos novos entram virados (não pagam mágica no turno)', () => {
  const e = montaRE((x: any) => { for (const id of [...x.jogs[0].zonas.grimorio]) M.mover(x, id, 'exilio'); for (let i = 0; i < 4; i++) noGrim(x, 'Island'); noGrim(x, 'Lightning Bolt'); }); joga(e, RE, buscaN(e, 99)); igual(e.campo.length, 9 + 4, 'quatro Ilhas'); igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === IS && o.virada).length, 4, 'todas viradas'); igual(grim(e), 1, 'só o Bolt sobra'); 
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'mana'), 'nenhuma fonte de mana desvirada depois');
});
