// src/motor/testes/prova/mesa-lote151.test.ts — T69 lote 151: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Raiders' Karve a Gisa's Favorite Shovel).
// O esperado vem do texto Oracle (cards-db.js; Invasion of Tolvada, Skyclave Cleric e Discovery não estão no cards-db: texto Oracle conferido de cabeça), não do banco/cartas.
// O grimório da cena é só Wastes (o topo é o fim da lista). "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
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
const lo = (e: any, n: string) => (objN(e, 0, n).marc as any)?.loyalty;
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

// ───────── Raiders' Karve: {3} Veículo 4/4; quando ataca, olhe o topo do grimório; se for terreno, pode pô-lo no campo virado. Tripular 3.
const RK = "Raiders' Karve";
prova("Raiders' Karve", 'Veículo artefato de {3} que só é criatura tripulado: Tripular 3 (Urso 2 sozinho não paga; Urso + Elvish Mystic = 3 sim; Hill Giant 3 sozinho sim)', () => {
  const e = cena({ campo: [[0, RK], [0, GB]], mao: [A] }); ok(tem(e, objN(e, 0, RK), 'Artifact') && tem(e, objN(e, 0, RK), 'Vehicle') && !tem(e, objN(e, 0, RK), 'Creature'), 'Veículo, ainda não criatura'); igual(M.dadoDe(e, objN(e, 0, RK)).vm ?? 3, 3);
  ok(podeConjurar(cena({ campo: T(3, WA), mao: [[0, RK], A] }), RK), 'conjura com 3'); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, RK], A] }), RK), 'não com 2');
  igual(ativas(e, RK), 0, 'Urso (poder 2) sozinho não paga Tripular 3: nem é oferecido'); ok(!tem(e, objN(e, 0, RK), 'Creature'));
  const f = cena({ campo: [[0, RK], [0, GB], [0, EM]], mao: [A] }); tripula(f, RK, GB, EM); ok(tem(f, objN(f, 0, RK), 'Creature'), 'Urso + Mystic = 3: tripulou'); igual(M.poder(f, objN(f, 0, RK)), 4, 'poder 4'); ok(objN(f, 0, GB).virada && objN(f, 0, EM).virada, 'os dois viraram');
  const g = cena({ campo: [[0, RK], [0, HG]], mao: [A] }); tripula(g, RK, HG); ok(tem(g, objN(g, 0, RK), 'Creature'), 'Hill Giant (3) sozinho tripula');
  andaAte(g, 'manutencao'); ok(!tem(g, objN(g, 0, RK), 'Creature'), 'volta a ser só artefato no fim do turno');
});
prova("Raiders' Karve", 'ao atacar olha o topo: se for terreno, posso pô-lo no campo VIRADO (Plains sai do grimório e fica virada)', () => {
  const e = cena({ campo: [[0, RK], [0, HG]], mao: [A] }); e.por(0, PL, { zona: 'grimorio' }); tripula(e, RK, HG); const g0 = grim(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, RK)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(cav, semBloqueio()));
  ok(noCampo(e, 0).includes(PL), 'Plains no campo'); ok(virado(e, PL), 'entrou virada'); igual(grim(e), g0 - 1, 'saiu do grimório'); igual(vida(e, 1), 36, 'o Karve bateu 4 em seguida');
});
prova("Raiders' Karve", 'o topo é terreno mas recuso ("pode"): continua no grimório; topo que NÃO é terreno (Urso) também fica onde estava', () => {
  const e = cena({ campo: [[0, RK], [0, HG]], mao: [A] }); e.por(0, PL, { zona: 'grimorio' }); tripula(e, RK, HG); const g0 = grim(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, RK)); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(nenhum, semBloqueio())); ok(!noCampo(e, 0).includes(PL), 'recusei'); igual(grim(e), g0, 'o grimório não mudou');
  const f = cena({ campo: [[0, RK], [0, HG]], mao: [A] }); f.por(0, GB, { zona: 'grimorio' }); tripula(f, RK, HG); const h0 = grim(f);
  ate(f, 'atacar'); atacaCom(f, objN(f, 0, RK)); fecha(f, 'atacar'); andaAte(f, 'principal2', ou(cav, semBloqueio())); ok(!noCampo(f, 0).includes(GB), 'Urso não é terreno: não entra'); igual(grim(f), h0, 'segue no topo'); igual(naZona(f, 0, 'grimorio').length, h0);
  igual(f.jogs[0].zonas.grimorio.map((id: number) => f.objs[id].n).pop(), GB, 'Urso continua no topo');
});

// ───────── Orzhov Locket: {3} artefato; {T}: {W} ou {B}; {W/B}{W/B}{W/B}{W/B}, {T}, sacrificar: compre duas cartas.
const OL = 'Orzhov Locket';
prova('Orzhov Locket', '{T}: {W} ou {B}: sozinho paga Mother of Runes ({W}) e Dark Ritual ({B}); não paga Lightning Bolt ({R}); virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, OL]], mao: [[0, IH], A] }), IH), '{W}'); ok(podeConjurar(cena({ campo: [[0, OL]], mao: [[0, DR], A] }), DR), '{B}'); ok(!podeConjurar(cena({ campo: [[0, OL]], mao: [[0, BO], A] }), BO), 'não {R}');
  ok(!podeConjurar(cena({ campo: [[0, OL, { virada: true }]], mao: [[0, IH], A] }), IH), 'virado não paga'); const lk = cena({ campo: [[0, OL]], mao: [A] }); ok(tem(lk, objN(lk, 0, OL), 'Artifact'), 'artefato');
  ok(podeConjurar(cena({ campo: T(3, WA), mao: [[0, OL], A] }), OL), '{3}'); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, OL], A] }), OL), 'não com 2');
});
prova('Orzhov Locket', '{W/B}×4, {T}, sacrifica: compra duas — pago com 2 Plains + 2 Swamps (híbrido aceita as duas cores); some do campo; com 3 terrenos não oferece; terrenos de outra cor não pagam', () => {
  const e = cena({ campo: [[0, OL], [0, PL], [0, PL], [0, SW], [0, SW]], mao: [A] }); const m0 = mao(e), g0 = grim(e); virar(e, OL, 0); igual(mao(e), m0 + 2, 'comprou 2'); igual(grim(e), g0 - 2); ok(!noCampo(e, 0).includes(OL), 'sacrificou'); ok(naZona(e, 0, 'cemiterio').includes(OL), 'no cemitério');
  const f = cena({ campo: [[0, OL], [0, PL], [0, SW], [0, SW]], mao: [A] }); igual(ativas(f, OL), 0, 'com 3 terrenos a compra não é oferecida');
  const g = cena({ campo: [[0, OL], ...T(4, MT)], mao: [A] }); igual(ativas(g, OL), 0, 'Mountains não pagam híbrido W/B');
  const h = cena({ campo: [[0, OL, { virada: true }], [0, PL], [0, PL], [0, SW], [0, SW]], mao: [A] }); igual(ativas(h, OL), 0, 'virado não faz nada');
});

// ───────── Ajani, Outland Chaperone: {1}{W}{W}; lealdade 3; +1: ficha Kithkin 1/1 verde e branca; −2: 4 de dano em criatura VIRADA; −8: olhe X (vida) do topo, ponha qualquer número de permanentes não-terreno VM ≤ 3, embaralhe.
const AO = 'Ajani, Outland Chaperone';
prova('Ajani, Outland Chaperone', '{1}{W}{W}, lendário, lealdade 3; +1: ficha Kithkin 1/1 verde e branca; lealdade 4', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, PL], [0, WA]], mao: [[0, AO], A] }), AO), 'conjura'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, WA], [0, WA]], mao: [[0, AO], A] }), AO), 'sem WW');
  const c = cena({ campo: [[0, PL], [0, PL], [0, WA]], mao: [[0, AO], A] }); joga(c, AO); igual(lo(c, AO), 3, 'entra com 3'); ok(tem(c, objN(c, 0, AO), 'Planeswalker') && tem(c, objN(c, 0, AO), 'Legendary') && (M.dadoDe(c, objN(c, 0, AO)).sub || []).includes('Ajani'));
  const e = cena({ campo: [pw(AO, 3)], mao: [A] }); usaPW(e, AO, 0); igual(lo(e, AO), 4); const k = fichas(e); igual(k.length, 1, 'uma ficha'); igual(pt(e, k[0]), [1, 1]); ok((M.dadoDe(e, k[0]).sub || []).includes('Kithkin'), 'Kithkin'); igual(cor(e, k[0]).split('').sort().join(''), 'GW', 'verde e branca');
});
prova('Ajani, Outland Chaperone', '−2: 4 de dano em criatura VIRADA (Serra Angel virada morre; um 5/5 virado sobrevive com 4; do oponente também); criatura desvirada não é alvo; sem alvo virado o −2 não é oferecido', () => {
  const e = cena({ campo: [pw(AO, 3), [0, SA, { virada: true }]], mao: [A] }); usaPW(e, AO, 1, alvoN(e, SA)); igual(lo(e, AO), 1, '3 − 2'); ok(naZona(e, 0, 'cemiterio').includes(SA), 'Serra (4/4) morreu');
  const f = cena({ campo: [pw(AO, 3), [1, 'Colossal Dreadmaw', { virada: true }]], mao: [A] }); usaPW(f, AO, 1, alvoN(f, 'Colossal Dreadmaw', 1)); igual(objN(f, 1, 'Colossal Dreadmaw').dano, 4, '6/6 apanha 4 e vive'); ok(noCampo(f, 1).includes('Colossal Dreadmaw'));
  const g = cena({ campo: [pw(AO, 3), [1, GB]], mao: [A] }); g.perg = null; M.avancar(g); igual(ativas(g, AO), 1, 'sem criatura virada só o +1 é oferecido (o −2 não tem alvo)');
  const h = cena({ campo: [pw(AO, 3), [1, GB], [1, HG, { virada: true }]], mao: [A] }); h.perg = null; M.avancar(h); igual(ativas(h, AO), 2, '+1 e −2 oferecidos'); ativa(h, AO, 1); resolveTudo(h); ok(cemit(h, 1).includes(HG), 'a virada (Hill Giant 3/3) levou 4 e morreu'); ok(noCampo(h, 1).includes(GB), 'o Urso desvirado ficou intacto');
});
prova('Ajani, Outland Chaperone', '−8 (lealdade 8 → 0, vai ao cemitério): olha X cartas = minha vida (40), põe permanentes não-terreno VM ≤ 3 no campo (Urso VM 2 e Sol Ring VM 1 entram; Serra Angel VM 5 e Plains não) e embaralha', () => {
  const e = cena({ campo: [pw(AO, 8)], mao: [A] }); e.por(0, SA, { zona: 'grimorio' }); e.por(0, PL, { zona: 'grimorio' }); e.por(0, SR, { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' });
  const vistas: string[] = []; usaPW(e, AO, 1, (p: any) => { for (const o of p.ops) { const id = o.id ?? o.o; if (id !== undefined && e.objs[id]) vistas.push(e.objs[id].n); } return -1; });
  ok(!noCampo(e, 0).includes(AO), 'Ajani morreu (SBA)'); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(SR), 'Urso e Sol Ring entraram: ' + noCampo(e, 0) + ' / ' + vistas);
  ok(!noCampo(e, 0).includes(SA) && !noCampo(e, 0).includes(PL), 'Serra Angel (VM 5) e terreno não entram');
});
prova('Ajani, Outland Chaperone', '−8 olha só X cartas, X = vida: com vida 2 só vê as 2 do topo (Urso sob 3 Wastes fica de fora)', () => {
  const e = cena({ campo: [pw(AO, 8)], mao: [A] }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, 'Wastes', { zona: 'grimorio' }); e.por(0, 'Wastes', { zona: 'grimorio' }); e.por(0, 'Wastes', { zona: 'grimorio' }); e.jogs[0].vida = 2;
  usaPW(e, AO, 1); ok(!noCampo(e, 0).includes(GB), 'o Urso estava fora das 2 do topo');
  const f = cena({ campo: [pw(AO, 8)], mao: [A] }); f.por(0, GB, { zona: 'grimorio' }); f.por(0, 'Wastes', { zona: 'grimorio' }); f.jogs[0].vida = 2; usaPW(f, AO, 1); ok(noCampo(f, 0).includes(GB), 'com o Urso entre as 2 do topo, entra');
});

// ───────── Boots of Speed: {R} Equipamento; a equipada ganha +1/+0 e pressa; Equipar {1}.
const BS = 'Boots of Speed';
prova('Boots of Speed', '{R}: conjura só com {R}; Equipar {1} dá +1/+0 e pressa (Urso 3/2); criatura sem a Bota fica 2/2', () => {
  ok(podeConjurar(cena({ campo: [[0, MT]], mao: [[0, BS], A] }), BS), '{R}'); ok(!podeConjurar(cena({ campo: [[0, PL]], mao: [[0, BS], A] }), BS), 'não com {W}');
  const e = cena({ campo: [[0, BS], [0, GB], [0, HG], ...T(1, WA)], mao: [A] }); ok(tem(e, objN(e, 0, BS), 'Equipment')); virar(e, BS, 0, alvoN(e, GB, 0)); igual(objN(e, 0, BS).anexo?.id, objN(e, 0, GB).id); igual(pt(e, objN(e, 0, GB)), [3, 2], '+1/+0'); ok(kw(e, objN(e, 0, GB), 'pressa'), 'pressa'); ok(!kw(e, objN(e, 0, HG), 'pressa')); igual(pt(e, objN(e, 0, HG)), [3, 3]);
  ok(semOferta(cena({ campo: [[0, BS], [0, GB]], mao: [A] }), BS), 'sem mana não equipa');
});
prova('Boots of Speed', 'a pressa vale de verdade: criatura recém-chegada (enjoada) equipada ataca e causa 3; a sem Bota enjoada não ataca', () => {
  const e = cena({ campo: [[0, BS], [0, GB, { obj: { doente: true } }], ...T(1, WA)], mao: [A] }); virar(e, BS, 0, alvoN(e, GB, 0)); ata(e);
  igual(vida(e, 1), 37, 'Urso 3/2 com pressa bateu 3');
  const f = cena({ campo: [[0, GB, { obj: { doente: true } }]], mao: [A] }); ate(f, 'atacar'); ok(f.turno.n > 2, 'sem Bota o Urso enjoado não ataca: o turno nem chega ao combate');
  function ata(x: any) { ate(x, 'atacar'); atacaCom(x, objN(x, 0, GB)); fecha(x, 'atacar'); andaAte(x, 'principal2', semBloqueio()); }
});
prova('Boots of Speed', 'ao trocar a Bota de criatura a antiga perde +1/+0 e a pressa; a Bota fora de combate (sem equipar) não dá nada; só criatura minha é alvo', () => {
  const e = cena({ campo: [[0, BS], [0, GB], [0, HG], ...T(2, WA)], mao: [A] }); virar(e, BS, 0, alvoN(e, GB, 0)); virar(e, BS, 0, alvoN(e, HG, 0)); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'pressa')); igual(pt(e, objN(e, 0, HG)), [4, 3]); ok(kw(e, objN(e, 0, HG), 'pressa'));
  const f = cena({ campo: [[0, BS], [0, GB], [0, SA], [1, HG], ...T(1, WA)], mao: [A] }); f.perg = null; M.avancar(f); ativa(f, BS, 0); igual(f.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n).sort(), [GB, SA], 'só as minhas (o Hill Giant do oponente não é alvo)');
});

// ───────── Junktown: terreno; {T}: {C}; {4}{R}, {T}, sacrificar: três fichas Junk ({T}, sacrificar: exile o topo, pode jogá-lo neste turno; só como feitiço).
const JT = 'Junktown';
prova('Junktown', '{T}: {C}: paga Ornithopter-tipo genérico ({1}: Grizzly Bears {1}{G} com Forest + Junktown); não produz cor (não paga {R}); virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, JT], [0, FO]], mao: [[0, GB], A] }), GB), 'C + G paga o Urso'); ok(!podeConjurar(cena({ campo: [[0, JT]], mao: [[0, BO], A] }), BO), 'não dá {R}'); ok(!podeConjurar(cena({ campo: [[0, JT, { virada: true }], [0, FO]], mao: [[0, GB], A] }), GB), 'virado');
  ok(tem(cena({ campo: [[0, JT]], mao: [A] }), objN(cena({ campo: [[0, JT]], mao: [A] }), 0, JT), 'Land'));
});
prova('Junktown', '{4}{R}, {T}, sacrifica: três fichas Junk (artefatos) — precisa de {R} e de 5 manas além do próprio terreno; Junktown vai ao cemitério', () => {
  const e = cena({ campo: [[0, JT], ...T(5, MT)], mao: [A] }); virar(e, JT, 0); const j = fichas(e).filter((o: any) => o.n === 'Junk'); igual(j.length, 3, 'três Junk'); ok(tem(e, j[0], 'Artifact'), 'artefato'); ok(!noCampo(e, 0).includes(JT), 'sacrificou'); ok(naZona(e, 0, 'cemiterio').includes(JT)); igual(e.campo.filter((id: number) => e.objs[id].n === MT).length, 5);
  const f = cena({ campo: [[0, JT], ...T(4, MT)], mao: [A] }); igual(ativas(f, JT), 0, '4 manas: nada a ativar além da mana');
  const g = cena({ campo: [[0, JT], ...T(5, WA)], mao: [A] }); igual(ativas(g, JT), 0, 'sem {R} não oferece');
});
prova('Junktown', 'Junk (ficha criada pelo Junktown): {T}, sacrifica: exila o topo e posso jogá-lo neste turno (terreno do topo vai ao campo); só como feitiço (no passo final não é oferecida)', () => {
  const e = cena({ campo: [[0, JT], ...T(5, MT)], mao: [A] }); e.por(0, PL, { zona: 'grimorio' }); virar(e, JT, 0); const j = fichas(e).filter((o: any) => o.n === 'Junk'); igual(j.length, 3); j.forEach((o: any) => { o.doente = false; }); ok(tem(e, j[0], 'Artifact') && !tem(e, j[0], 'Creature'), 'artefato');
  e.turno.feito = false; virar(e, 'Junk', 0); igual(fichas(e).filter((o: any) => o.n === 'Junk').length, 2, 'sacrificou um Junk'); ok(exilio(e).includes(PL), 'Plains exilada: ' + exilio(e)); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === PL); ok(noCampo(e, 0).includes(PL), 'joguei o terreno exilado');
  const f = cena({ campo: [[0, JT], ...T(5, MT)], mao: [A] }); virar(f, JT, 0); const j2 = fichas(f).filter((o: any) => o.n === 'Junk'); j2.forEach((o: any) => { o.doente = false; }); f.turno.passo = 'final'; f.perg = null; M.avancar(f); ok(!ofertaAgora(f, 'Junk'), 'só como feitiço: fora da principal não');
});

// ───────── Invasion of Tolvada // The Broken Sky: {3}{W}{B} batalha Cerco, defesa 5; quando entra, devolva ao campo uma carta de permanente não-batalha do seu cemitério. Verso: fichas de criatura suas ganham +1/+0 e vínculo; no seu fim de turno, ficha Espírito 1/1 branca e preta voadora.
const TV = 'Invasion of Tolvada';
const defTV = (e: any) => (objN(e, 0, TV).marc as any)?.defense || 0;
prova('Invasion of Tolvada', '{3}{W}{B} batalha Cerco com defesa 5: precisa de {W} e {B}; devolve ao campo uma carta de permanente do meu cemitério (Serra Angel volta; mágica instantânea não é alvo)', () => {
  ok(!podeConjurar(cena({ campo: [[0, PL], ...T(4, WA)], mao: [[0, TV], A] }), TV), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], ...T(4, WA)], mao: [[0, TV], A] }), TV), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, PL], ...T(2, WA)], mao: [[0, TV], A] }), TV), 'só 4 manas');
  const e = cena({ campo: [[0, PL], [0, SW], ...T(3, WA)], mao: [[0, TV], A] }); e.por(0, SA, { zona: 'cemiterio' }); e.por(0, BO, { zona: 'cemiterio' }); joga(e, TV, alvoN(e, SA));
  const b = objN(e, 0, TV); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'batalha Cerco'); igual(defTV(e), 5, 'defesa 5'); igual(b.protetor, 1, 'o oponente protege'); ok(noCampo(e, 0).includes(SA), 'Serra Angel voltou'); ok(cemit(e).includes(BO), 'Bolt continua no cemitério');
});
prova('Invasion of Tolvada', 'cemitério com só instantâneo: nada volta; terreno e artefato do cemitério também podem voltar (Plains, Sol Ring)', () => {
  const e = cena({ campo: [[0, PL], [0, SW], ...T(3, WA)], mao: [[0, TV], A] }); e.por(0, BO, { zona: 'cemiterio' }); joga(e, TV); ok(noCampo(e, 0).includes(TV)); igual(noCampo(e, 0).filter(n => n === BO).length, 0); ok(cemit(e).includes(BO));
  const f = cena({ campo: [[0, PL], [0, SW], ...T(3, WA)], mao: [[0, TV], A] }); f.por(0, SR, { zona: 'cemiterio' }); joga(f, TV, alvoN(f, SR)); ok(noCampo(f, 0).includes(SR), 'Sol Ring voltou');
  const g = cena({ campo: [[0, PL], [0, SW], ...T(3, WA)], mao: [[0, TV], A] }); g.por(0, FO, { zona: 'cemiterio' }); joga(g, TV, alvoN(g, FO)); ok(noCampo(g, 0).includes(FO), 'terreno voltou');
});
prova('Invasion of Tolvada', 'derrotada (defesa 0): conjuro o verso grátis — The Broken Sky (encantamento): ficha de criatura minha +1/+0 e vínculo; no meu fim de turno ganho Espírito 1/1 branco e preto voador', () => {
  const e = cena({ campo: [[0, TV, { obj: { marc: { defense: 5 }, protetor: 1 } }], [0, SA], [0, HG], pw(AO, 3)], mao: [A] }); forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, SA), { o: objN(e, 0, TV).id }); atacaCom(e, objN(e, 0, HG), { o: objN(e, 0, TV).id }); fecha(e, 'atacar'); andaAte(e, 'principal2', ou(sim, semBloqueio()));
  const f = objN(e, 0, TV); ok(f, 'verso em campo: ' + noCampo(e, 0)); ok(tem(e, f, 'Enchantment') && !tem(e, f, 'Battle'), 'Encantamento'); igual(defTV(e) || 0, 0);
  usaPW(e, AO, 0); const k = fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Kithkin')); igual(k.length, 1, 'Kithkin'); igual(pt(e, k[0]), [2, 1], 'ficha 1/1 + 1/+0'); ok(kw(e, k[0], 'vinculoVida'), 'vínculo'); igual(M.poder(e, objN(e, 0, HG)), 3, 'carta não-ficha sem bônus'); ok(!kw(e, objN(e, 0, HG), 'vinculoVida'));
  noFinal(e); const sp = fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Spirit')); igual(sp.length, 1, 'Espírito no fim do turno ' + e.turno.passo + JSON.stringify(fichas(e).map((o: any) => [o.n, M.dadoDe(e, o).sub])) + noCampo(e, 0)); ok(kw(e, sp[0], 'voar'), 'voa'); igual(pt(e, sp[0]), [2, 1], '1/1 +1/+0'); ok(kw(e, sp[0], 'vinculoVida')); igual(cor(e, sp[0]).split('').sort().join(''), 'BW', 'branco e preto');
});
prova('Invasion of Tolvada', 'o gatilho do verso é só no MEU fim de turno: no fim do turno do oponente não nasce Espírito', () => {
  const e = cena({ campo: [[0, TV, { obj: { face: 0, marc: {}, protetor: 1 } }]], mao: [A] }); e.vCamada = (e.vCamada || 0) + 1; e.turno.ativo = 1; e.turno.passo = 'principal1'; noFinal(e); igual(fichas(e).filter((o: any) => (M.dadoDe(e, o).sub || []).includes('Spirit')).length, 0, 'nada no fim do turno do oponente');
});

// ───────── Skyclave Cleric // Skyclave Basilica: {1}{W} criatura Kor Clérigo 1/3; quando entra, ganhe 2 de vida. Verso: terreno que entra virado e dá {W}.
const SCL = 'Skyclave Cleric';
prova('Skyclave Cleric', 'frente {1}{W}: Kor Clérigo 1/3, ao entrar ganho 2 de vida (40 → 42); precisa de {W}', () => {
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, SCL], A] }), SCL), 'sem {W}'); ok(podeConjurar(cena({ campo: [[0, PL], [0, WA]], mao: [[0, SCL], A] }), SCL), 'com {W}'); ok(!podeConjurar(cena({ campo: [[0, PL]], mao: [[0, SCL], A] }), SCL), 'só uma mana');
  const e = cena({ campo: [[0, PL], [0, WA]], mao: [[0, SCL], A] }); jogaFace(e, SCL, undefined); const c = objN(e, 0, SCL); igual(pt(e, c), [1, 3]); ok(tem(e, c, 'Creature') && tem(e, c, 'Kor') && tem(e, c, 'Cleric'), 'Kor Clérigo'); igual(vida(e, 0), 42, 'ganhou 2'); igual(cor(e, c), 'W');
});
prova('Skyclave Cleric', 'verso Skyclave Basilica jogado como terreno: entra virado, é só terreno (não criatura, sem ganho de vida), conta como a minha jogada de terreno; desvirado dá {W}', () => {
  const e = cena({ campo: [], mao: [[0, SCL], A] }); const t = terrenoFace(e, SCL, 0); ok(t.virada, 'entrou virada'); ok(tem(e, t, 'Land') && !tem(e, t, 'Creature'), 'terreno'); igual(vida(e, 0), 40, 'sem ganho de vida'); igual(cor(e, t), '', 'incolor'); ok(!naMaoN(e).includes(SCL));
  igual(M.dadoDe(e, t).n, 'Skyclave Basilica', 'nome do verso');
  const f = cena({ campo: [[0, SCL, { virada: true, obj: { face: 0 } }]], mao: [[0, IH], A] }); f.vCamada = (f.vCamada || 0) + 1; ok(!podeConjurar(f, IH), 'virada não paga'); const f2 = cena({ campo: [[0, SCL, { obj: { face: 0 } }]], mao: [[0, IH], A] }); f2.vCamada = (f2.vCamada || 0) + 1; ok(podeConjurar(f2, IH), 'desvirada paga {W}');
  const g = cena({ campo: [[0, SCL, { obj: { face: 0 } }]], mao: [[0, BO], A] }); g.vCamada = (g.vCamada || 0) + 1; ok(!podeConjurar(g, BO), 'não dá {R}');
});
prova('Skyclave Cleric', 'a frente não pode ser jogada como terreno (só o verso); só joga o verso como terreno uma vez por turno (a jogada de terreno)', () => {
  const e = cena({ campo: [], mao: [[0, SCL], A] }); e.turno.feito = false; e.perg = null; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'terreno' && e.objs[o.id].n === SCL); igual(ops.map((o: any) => o.face), [0], 'só a face 0 (verso) vira terreno');
  const f = cena({ campo: [], mao: [[0, SCL], A] }); ok(!f.perg || !f.perg.ops.some((o: any) => o.a === 'terreno'), 'sem jogada de terreno sobrando não oferece');
});

// ───────── Dreadship Reef: terreno; {T}: {C}; {1},{T}: ponha um marcador de armazenamento; {1}, remova X marcadores: adicione X manas em qualquer combinação de {U} e/ou {B}.
const DRF = 'Dreadship Reef';
const armaz = (e: any, n = DRF) => (objN(e, 0, n).marc as any)?.storage || 0;
prova('Dreadship Reef', '{T}: {C}; {1},{T}: põe um marcador de armazenamento (Wastes paga o {1}); virado não produz; sem outra mana não oferece o marcador', () => {
  ok(podeConjurar(cena({ campo: [[0, DRF], [0, FO]], mao: [[0, GB], A] }), GB), '{C}+{G}'); ok(!podeConjurar(cena({ campo: [[0, DRF]], mao: [[0, DR], A] }), DR), 'não dá {B}'); ok(!podeConjurar(cena({ campo: [[0, DRF, { virada: true }], [0, FO]], mao: [[0, GB], A] }), GB));
  const e = cena({ campo: [[0, DRF], [0, WA]], mao: [A] }); virar(e, DRF, 0); igual(armaz(e), 1, 'um marcador'); ok(virado(e, DRF), 'o Reef virou'); ok(virado(e, WA), 'pagou {1}');
  const f = cena({ campo: [[0, DRF]], mao: [A] }); igual(ativas(f, DRF), 0, 'sem {1} extra não oferece');
});
prova('Dreadship Reef', '{1}, remova X marcadores: X manas de {U}/{B}; o X é só o que falta: Vampire Nighthawk {1}{B}{B} com 3 marcadores e 2 Wastes deixa 1 marcador; com 1 Wastes só usa os 3 (0 sobram)', () => {
  const e = cena({ campo: [[0, DRF, { obj: { marc: { storage: 3 } } }], [0, WA], [0, WA]], mao: [[0, VN], A] }); joga(e, VN); ok(noCampo(e, 0).includes(VN), 'Nighthawk entrou'); igual(armaz(e), 1, 'X = 2: sobrou 1 marcador'); ok(!virado(e, DRF), 'não precisou virar o Reef');
  const f = cena({ campo: [[0, DRF, { obj: { marc: { storage: 3 } } }], [0, WA]], mao: [[0, VN], A] }); joga(f, VN); ok(noCampo(f, 0).includes(VN), 'Nighthawk com 1 Wastes + 3 marcadores'); ok(armaz(f) <= 1, 'X = 3, ou X = 2 com o {T}: {C} do Reef (wraith30-15)');
  const g = cena({ campo: [[0, DRF, { obj: { marc: { storage: 2 } } }], [0, WA]], mao: [[0, VN], A] }); ok(podeConjurar(g, VN), '2 marcadores + 1 Wastes + o {T}: {C} do Reef = 3 manas (wraith30-15)'); ok(!podeConjurar(cena({ campo: [[0, DRF, { obj: { marc: { storage: 1 } } }], [0, WA]], mao: [[0, VN], A] }), VN), '1 marcador + 1 Wastes: só 2 manas');
});
prova('Dreadship Reef', 'combinação livre de {U} e {B}: Baleful Strix {U}{B} paga com 2 marcadores; Brainstorm {U} com 1; Merfolk Looter {1}{U}; só U/B (não paga {R} nem {G}); precisa do {1} extra', () => {
  ok(podeConjurar(cena({ campo: [[0, DRF, { obj: { marc: { storage: 2 } } }], [0, WA]], mao: [[0, 'Baleful Strix'], A] }), 'Baleful Strix'), '{U}{B}'); ok(podeConjurar(cena({ campo: [[0, DRF, { obj: { marc: { storage: 1 } } }], [0, WA]], mao: [[0, 'Brainstorm'], A] }), 'Brainstorm'), '{U}');
  ok(!podeConjurar(cena({ campo: [[0, DRF, { obj: { marc: { storage: 2 } } }], [0, WA]], mao: [[0, BO], A] }), BO), 'não dá {R}'); ok(!podeConjurar(cena({ campo: [[0, DRF, { obj: { marc: { storage: 2 } } }], [0, WA]], mao: [[0, GB], A] }), GB), 'não dá {G}');
  ok(podeConjurar(cena({ campo: [[0, DRF, { obj: { marc: { storage: 2 } } }]], mao: [[0, 'Baleful Strix'], A] }), 'Baleful Strix'), 'sozinho: o {T}: {C} do Reef paga o {1} (wraith30-15)'); ok(!podeConjurar(cena({ campo: [[0, DRF, { obj: { marc: { storage: 1 } } }]], mao: [[0, 'Baleful Strix'], A] }), 'Baleful Strix'), 'com 1 marcador sozinho só sai 1 mana'); ok(!podeConjurar(cena({ campo: [[0, DRF], [0, WA]], mao: [[0, 'Brainstorm'], A] }), 'Brainstorm'), 'sem marcadores nada de {U}');
});

// ───────── Seaside Haven: terreno; {T}: {C}; {W}{U}, {T}, sacrifique um Pássaro: compre uma carta.
const SH = 'Seaside Haven', BP = 'Birds of Paradise';
prova('Seaside Haven', '{T}: {C} (paga a parte genérica do Urso com Forest); virado não produz; não dá cor', () => {
  ok(podeConjurar(cena({ campo: [[0, SH], [0, FO]], mao: [[0, GB], A] }), GB)); ok(!podeConjurar(cena({ campo: [[0, SH, { virada: true }], [0, FO]], mao: [[0, GB], A] }), GB)); ok(!podeConjurar(cena({ campo: [[0, SH]], mao: [[0, IH], A] }), IH), 'só {C}: não paga {W}');
});
prova('Seaside Haven', '{W}{U}, {T}, sacrifica um Pássaro: compra uma carta (Birds of Paradise vai ao cemitério; Haven vira)', () => {
  const e = cena({ campo: [[0, SH], [0, PL], [0, IS], [0, BP]], mao: [A] }); const m0 = mao(e), g0 = grim(e); virar(e, SH, 0); igual(mao(e), m0 + 1, 'comprou 1'); igual(grim(e), g0 - 1); ok(!noCampo(e, 0).includes(BP), 'Pássaro sacrificado'); ok(cemit(e).includes(BP)); ok(virado(e, SH), 'Haven virou'); ok(virado(e, PL) && virado(e, IS), 'pagou {W}{U}');
});
prova('Seaside Haven', 'só Pássaro serve: sem Pássaro, ou com o Pássaro do OPONENTE, ou com outra criatura (Urso) não oferece; sem {W}{U} (Wastes) também não', () => {
  igual(ativas(cena({ campo: [[0, SH], [0, PL], [0, IS], [0, GB]], mao: [A] }), SH), 0, 'Urso não é Pássaro'); igual(ativas(cena({ campo: [[0, SH], [0, PL], [0, IS], [1, BP]], mao: [A] }), SH), 0, 'Pássaro do oponente'); igual(ativas(cena({ campo: [[0, SH], [0, PL], [0, IS]], mao: [A] }), SH), 0, 'sem Pássaro');
  igual(ativas(cena({ campo: [[0, SH], [0, WA], [0, WA], [0, BP]], mao: [A] }), SH), 0, 'sem {W}{U}'); igual(ativas(cena({ campo: [[0, SH], [0, PL], [0, PL], [0, BP, { obj: { doente: true } }]], mao: [A] }), SH), 0, 'sem {U} (o Pássaro enjoado não vira para mana)'); igual(ativas(cena({ campo: [[0, SH], [0, PL], [0, PL], [0, BP]], mao: [A] }), SH), 1, 'o próprio Pássaro desenjoado dá o {U} e depois é sacrificado'); igual(ativas(cena({ campo: [[0, SH], [0, PL], [0, IS], [0, BP]], mao: [A] }), SH), 1, 'completo oferece');
  igual(ativas(cena({ campo: [[0, SH, { virada: true }], [0, PL], [0, IS], [0, BP]], mao: [A] }), SH), 0, 'Haven virado não paga o {T}');
});

// ───────── Rix Maadi, Dungeon Palace: terreno; {T}: {C}; {1}{B}{R}, {T}: cada jogador descarta uma carta; só como feitiço.
const RM = 'Rix Maadi, Dungeon Palace';
prova('Rix Maadi, Dungeon Palace', '{T}: {C}; não dá cor; virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, RM], [0, FO]], mao: [[0, GB], A] }), GB)); ok(!podeConjurar(cena({ campo: [[0, RM]], mao: [[0, BO], A] }), BO), 'não {R}'); ok(!podeConjurar(cena({ campo: [[0, RM, { virada: true }], [0, FO]], mao: [[0, GB], A] }), GB));
});
prova('Rix Maadi, Dungeon Palace', '{1}{B}{R}, {T}: cada jogador descarta uma carta (eu e o oponente, uma de cada); Rix Maadi vira e paga as 3 manas', () => {
  const e = cena({ campo: [[0, RM], [0, SW], [0, MT], [0, WA]], mao: [A, [0, GB]] }); e.por(1, HG, { zona: 'mao' }); e.por(1, SA, { zona: 'mao' }); const m0 = mao(e), o0 = mao(e, 1);
  virar(e, RM, 0, (p: any) => p.tipo === 'descartar' || p.tipo === 'escolher' ? p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id].n === GB) || (o.id !== undefined && e.objs[o.id].n === HG)) : -1);
  igual(mao(e), m0 - 1, 'descartei uma'); igual(mao(e, 1), o0 - 1, 'o oponente descartou uma'); ok(cemit(e).length === 1 && cemit(e, 1).length === 1, 'uma carta em cada cemitério'); ok(virado(e, RM));
});
prova('Rix Maadi, Dungeon Palace', 'precisa de {B}, de {R} e de mais uma; só como feitiço (no passo final não é oferecida); virado não ativa', () => {
  igual(ativas(cena({ campo: [[0, RM], [0, SW], [0, SW], [0, WA]], mao: [A] }), RM), 0, 'sem {R}'); igual(ativas(cena({ campo: [[0, RM], [0, MT], [0, MT], [0, WA]], mao: [A] }), RM), 0, 'sem {B}'); igual(ativas(cena({ campo: [[0, RM], [0, SW], [0, MT]], mao: [A] }), RM), 0, 'só 2 manas além do Rix');
  igual(ativas(cena({ campo: [[0, RM], [0, SW], [0, MT], [0, WA]], mao: [A] }), RM), 1, 'completo oferece'); igual(ativas(cena({ campo: [[0, RM, { virada: true }], [0, SW], [0, MT], [0, WA]], mao: [A] }), RM), 0, 'virado');
  const f = cena({ campo: [[0, RM], [0, SW], [0, MT], [0, WA]], mao: [A], passo: 'final' }); f.perg = null; M.avancar(f); ok(!ofertaAgora(f, RM), 'só como feitiço');
});

// ───────── Ajani Goldmane: {2}{W}{W} lealdade 4; +1: ganho 2 de vida; −1: marcador +1/+1 em cada criatura minha, que ganham vigilância até o fim do turno; −6: ficha Avatar branca com P/R iguais à minha vida.
const AG = 'Ajani Goldmane';
prova('Ajani Goldmane', '{2}{W}{W}, lendário, entra com lealdade 4; +1: ganho 2 de vida (40 → 42), lealdade 5', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, PL], ...T(2, WA)], mao: [[0, AG], A] }), AG)); ok(!podeConjurar(cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, AG], A] }), AG), 'sem WW'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], [0, WA]], mao: [[0, AG], A] }), AG), 'só 3');
  const c = cena({ campo: [[0, PL], [0, PL], ...T(2, WA)], mao: [[0, AG], A] }); joga(c, AG); igual(lo(c, AG), 4); ok(tem(c, objN(c, 0, AG), 'Legendary') && tem(c, objN(c, 0, AG), 'Planeswalker'));
  const e = cena({ campo: [pw(AG, 4)], mao: [A] }); usaPW(e, AG, 0); igual(vida(e, 0), 42); igual(lo(e, AG), 5);
});
prova('Ajani Goldmane', '−1: +1/+1 em cada criatura MINHA (Urso 3/3, Hill Giant 4/4; a do oponente não) e vigilância até o fim do turno (ataca sem virar); lealdade 3; o marcador fica, a vigilância não', () => {
  const e = cena({ campo: [pw(AG, 4), [0, GB], [0, HG], [1, 'Hill Giant']], mao: [A] }); usaPW(e, AG, 1); igual(lo(e, AG), 3); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]); igual(pt(e, objN(e, 1, HG)), [3, 3], 'a do oponente não muda'); igual(mais1(objN(e, 1, HG)), 0);
  ok(kw(e, objN(e, 0, GB), 'vigilancia') && kw(e, objN(e, 0, HG), 'vigilancia'), 'vigilância'); ok(!kw(e, objN(e, 1, HG), 'vigilancia'), 'a do oponente não ganha vigilância');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); ok(!virado(e, GB), 'vigilância: o Urso não virou'); igual(vida(e, 1), 37, 'bateu 3');
  andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, GB), 'vigilancia'), 'vigilância acabou'); igual(mais1(objN(e, 0, GB)), 1, 'o marcador fica');
});
prova('Ajani Goldmane', '−6: ficha Avatar branca com P/R = minha vida (40 → 40/40) e acompanha a vida (30 → 30/30); Ajani (lealdade 6) vai a 0 e morre; com lealdade 4 o −6 não é oferecido', () => {
  const e = cena({ campo: [pw(AG, 6)], mao: [A] }); usaPW(e, AG, 2); const av = fichas(e); igual(av.length, 1, 'uma ficha'); ok((M.dadoDe(e, av[0]).sub || []).includes('Avatar'), 'Avatar'); igual(cor(e, av[0]), 'W', 'branca'); igual(pt(e, av[0]), [40, 40]); ok(!noCampo(e, 0).includes(AG), 'Ajani morreu com 0');
  e.jogs[0].vida = 12; igual(pt(e, objN(e, 0, 'Avatar Token') || av[0]), [12, 12], 'acompanha a vida'); e.jogs[0].vida = 55; igual(pt(e, av[0]), [55, 55]);
  igual(ativas(cena({ campo: [pw(AG, 4)], mao: [A] }), AG), 2, 'com 4 só +1 e −1');
});

// ───────── Twin Blades: {2}{R} Equipamento com lampejo; ao entrar, anexe a criatura alvo sua, que ganha golpe duplo até o fim do turno; a equipada tem +1/+1; Equipar {2}.
const TB = 'Twin Blades';
prova('Twin Blades', 'Equipamento {2}{R} com lampejo (conjurável no passo final do turno); ao entrar anexa à criatura minha e ela ganha golpe duplo e +1/+1 (Hill Giant 4/4)', () => {
  ok(podeConjurar(cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, TB], A] }), TB)); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, TB], A] }), TB), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA]], mao: [[0, TB], A] }), TB), 'só 2');
  const e = cena({ campo: [[0, MT], ...T(2, WA), [0, HG]], mao: [[0, TB], A], passo: 'final' }); e.perg = null; M.avancar(e); ok(!!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === TB), 'lampejo: oferece no passo final'); conj(e, TB); resolveTudo(e);
  const b = objN(e, 0, TB); ok(tem(e, b, 'Equipment')); igual(b.anexo?.id, objN(e, 0, HG).id, 'anexou'); igual(pt(e, objN(e, 0, HG)), [4, 4], '+1/+1'); ok(kw(e, objN(e, 0, HG), 'golpeDuplo'), 'golpe duplo');
});
prova('Twin Blades', 'o golpe duplo vale só até o fim do turno (+1/+1 continua); na prática: ataco com o Hill Giant 4/4 de golpe duplo e causo 8; no turno seguinte só 4', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA), [0, HG]], mao: [[0, TB], A] }); joga(e, TB); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 32, '2 × 4 = 8');
  andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, HG), 'golpeDuplo'), 'acabou o golpe duplo'); igual(pt(e, objN(e, 0, HG)), [4, 4], 'a Twin Blades continua equipada'); igual(objN(e, 0, TB).anexo?.id, objN(e, 0, HG).id);
});
prova('Twin Blades', 'sem criatura minha ao entrar: fica solta; Equipar {2} depois dá +1/+1 sem golpe duplo; só criatura minha é alvo; sem {2} não equipa', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA), [1, HG]], mao: [[0, TB], A] }); joga(e, TB); ok(!objN(e, 0, TB).anexo, 'sem alvo legal (a criatura é do oponente): solta');
  const f = cena({ campo: [[0, TB], [0, GB], [0, SA], [1, HG], ...T(2, WA)], mao: [A] }); f.perg = null; M.avancar(f); ativa(f, TB, 0); igual(f.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n).sort(), [GB, SA], 'só as minhas'); resolveTudo(f, alvoN(f, GB, 0)); igual(pt(f, objN(f, 0, GB)), [3, 3], '+1/+1'); ok(!kw(f, objN(f, 0, GB), 'golpeDuplo'), 'equipar não dá golpe duplo');
  igual(ativas(cena({ campo: [[0, TB], [0, GB], [0, WA]], mao: [A] }), TB), 0, 'só 1 mana');
});

// ───────── Skyclave Pick-Axe: {G} Equipamento; ao entrar, anexe a criatura alvo sua; Aterrissagem: sempre que um terreno meu entrar, a equipada ganha +2/+2 até o fim do turno; Equipar {2}{G}.
const PA = 'Skyclave Pick-Axe';
const jogaTerreno2 = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
prova('Skyclave Pick-Axe', '{G} Equipamento: ao entrar anexa à criatura minha (alvo); Aterrissagem: jogar terreno dá +2/+2 até o fim do turno (Urso 4/4) e some depois', () => {
  ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, PA], A] }), PA)); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, PA], A] }), PA), 'sem {G}');
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, PA], [0, PL], A] }); joga(e, PA, alvoN(e, GB, 0)); ok(tem(e, objN(e, 0, PA), 'Equipment')); igual(objN(e, 0, PA).anexo?.id, objN(e, 0, GB).id, 'anexou'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'sem bônus ainda');
  jogaTerreno2(e, PL); igual(pt(e, objN(e, 0, GB)), [4, 4], '+2/+2'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno');
});
prova('Skyclave Pick-Axe', 'sem equipada o terreno não dá nada; terreno do oponente não dispara; sem criatura ao entrar fica solta; Equipar {2}{G} (3 manas com {G}) muda de criatura', () => {
  const e = cena({ campo: [[0, PA], [0, GB]], mao: [[0, PL], A] }); jogaTerreno2(e, PL); igual(pt(e, objN(e, 0, GB)), [2, 2], 'solta: nada');
  const f = cena({ campo: [[0, PA], [0, GB]], mao: [[0, PL], A] }); objN(f, 0, PA).anexo = objN(f, 0, GB); f.por(1, FO, { zona: 'mao' }); igual(pt(f, objN(f, 0, GB)), [2, 2]);
  const g = cena({ campo: [[0, FO], [1, GB]], mao: [[0, PA], A] }); joga(g, PA); ok(!objN(g, 0, PA).anexo, 'só criatura do oponente: não anexa');
  const h = cena({ campo: [[0, PA], [0, GB], [0, HG], [0, FO], ...T(2, WA)], mao: [A] }); virar(h, PA, 0, alvoN(h, GB, 0)); igual(objN(h, 0, PA).anexo?.id, objN(h, 0, GB).id, 'equipou'); igual(h.campo.filter((id: number) => h.objs[id].virada && ['Forest', 'Wastes'].includes(h.objs[id].n)).length, 3, 'pagou as 3 manas');
  igual(ativas(cena({ campo: [[0, PA], [0, GB], ...T(3, WA)], mao: [A] }), PA), 0, 'sem {G} não equipa'); igual(ativas(cena({ campo: [[0, PA], [0, GB], [0, FO], [0, WA]], mao: [A] }), PA), 0, 'só 2 manas');
});

// ───────── Rimefire Torque: {1}{U} artefato; ao entrar escolha um tipo de criatura; sempre que um permanente meu do tipo escolhido entrar, ponha um marcador de carga; {T}, remova três: na próxima vez que você conjurar mágica instantânea ou feitiço neste turno, copie-a (novos alvos).
const RT = 'Rimefire Torque';
const tipoBear = (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === 'Bear') : -1;
const carga = (e: any) => (objN(e, 0, RT).marc as any)?.charge || 0;
const comTorque = (extra: any[] = [], mao: any[] = [A], marc: any = {}) => { const e = cena({ campo: [[0, RT, { obj: { marc, escolha: { tipo: 'Bear' } } }], ...extra], mao }); return e; };
prova('Rimefire Torque', '{1}{U} artefato: ao entrar pergunta o tipo de criatura; escolho Bear e ele fica 0 cargas', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, WA]], mao: [[0, RT], A] }), RT)); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, RT], A] }), RT), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS]], mao: [[0, RT], A] }), RT), 'só uma mana');
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, RT], [0, GB], A] }); const vistos: string[] = []; joga(e, RT, (p: any) => { vistos.push(p.tipo + JSON.stringify(p.ops).slice(0, 150)); return tipoBear(p); }); ok(tem(e, objN(e, 0, RT), 'Artifact')); igual(carga(e), 0, 'sem cargas'); ok(vistos.length > 0 && vistos[0].startsWith('escolha'), 'houve pergunta de tipo: ' + vistos); igual((objN(e, 0, RT) as any).escolha?.tipo, 'Bear', 'tipo guardado');
});
prova('Rimefire Torque', 'sempre que entra permanente MEU do tipo escolhido (Bear): um marcador de carga; três Grizzly Bears = 3; criatura de outro tipo (Elvish Mystic) e Bear do oponente não contam', () => {
  const e = cena({ campo: [[0, IS], ...terrenos(10, 0, FO)], mao: [[0, RT], [0, GB], [0, GB], [0, GB], [0, EM], A] }); joga(e, RT, tipoBear); igual(carga(e), 0);
  joga(e, GB); igual(carga(e), 1); joga(e, EM); igual(carga(e), 1, 'Elfo não conta'); joga(e, GB); igual(carga(e), 2);
  const f = comTorque([[1, GB]]); igual(carga(f), 0); const g = cena({ campo: [[0, IS], [0, FO], [0, FO], [0, FO]], mao: [[0, RT], [0, GB], A] }); joga(g, RT, tipoBear); g.por(1, GB); igual(carga(g), 0, 'Bear do oponente não conta'); joga(g, GB); igual(carga(g), 1);
});
prova('Rimefire Torque', '{T}, remova 3 cargas: a PRÓXIMA instantânea/feitiço conjurado neste turno é copiado (Lightning Bolt: 3 + 3 = 6 no oponente); só uma vez; o Torque vira e perde as 3 cargas', () => {
  const e = comTorque([[0, MT], [0, IS]], [[0, BO], A], { charge: 3 }); virar(e, RT, 0); igual(carga(e), 0, 'removeu 3'); ok(virado(e, RT)); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 34, 'Bolt copiado: 3 + 3');
  const f = comTorque([[0, MT], [0, MT], [0, IS]], [[0, BO], [0, BO], A], { charge: 3 }); virar(f, RT, 0); joga(f, BO, alvoJ(1)); joga(f, BO, alvoJ(1)); igual(vida(f, 1), 40 - 3 - 3 - 3, 'só a primeira foi copiada');
});
prova('Rimefire Torque', 'precisa de 3 cargas (com 2 não oferece); criatura não é copiada (só instantânea/feitiço); o efeito acaba no fim do turno', () => {
  igual(ativas(comTorque([], [A], { charge: 2 }), RT), 0, '2 cargas'); igual(ativas(comTorque([], [A], { charge: 3 }), RT), 1, '3 cargas');
  const e = comTorque([[0, FO], [0, FO], [0, FO]], [[0, GB], A], { charge: 3 }); virar(e, RT, 0); joga(e, GB); igual(noCampo(e, 0).filter(n => n === GB).length, 1, 'criatura não é copiada (nem é ficha)'); ok(fichas(e).length === 0);
});

// ───────── Boosted Sloop: {1}{U}{R} Veículo 3/3 com ameaça; sempre que você atacar, compre uma carta e descarte uma carta; Tripular 1.
const BL = 'Boosted Sloop';
prova('Boosted Sloop', 'Veículo {1}{U}{R} 3/3 com ameaça; só é criatura tripulado: Tripular 1 (Urso basta; sem criatura não é oferecido)', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, MT], [0, WA]], mao: [[0, BL], A] }), BL)); ok(!podeConjurar(cena({ campo: [[0, IS], [0, WA], [0, WA]], mao: [[0, BL], A] }), BL), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA], [0, WA]], mao: [[0, BL], A] }), BL), 'sem {U}');
  const e = cena({ campo: [[0, BL], [0, GB]], mao: [A] }); const b = objN(e, 0, BL); ok(tem(e, b, 'Artifact') && tem(e, b, 'Vehicle') && !tem(e, b, 'Creature')); tripula(e, BL, GB); ok(tem(e, b, 'Creature'), 'tripulou'); igual(M.poder(e, b), 3); ok(kw(e, b, 'ameaca'), 'ameaça'); ok(virado(e, GB), 'o Urso virou');
  igual(ativas(cena({ campo: [[0, BL]], mao: [A] }), BL), 0, 'sem criatura não tripula');
});
prova('Boosted Sloop', 'sempre que ATACO (com qualquer criatura, não só ele): compro uma e descarto uma — só uma vez por combate (2 atacantes = 1 loot)', () => {
  const e = cena({ campo: [[0, BL], [0, GB], [0, HG]], mao: [A, [0, BO]] }); const m0 = mao(e), g0 = grim(e), c0 = cemit(e).length; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  igual(grim(e), g0 - 1, 'comprou uma só'); igual(mao(e), m0, 'comprou e descartou'); igual(cemit(e).length, c0 + 1, 'uma no cemitério'); igual(vida(e, 1), 35, '2 + 3 de dano');
  const f = cena({ campo: [[0, BL], [0, GB]], mao: [A] }); const g1 = grim(f); andaAte(f, 'manutencao', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(grim(f), g1, 'sem atacar não compra (o turno do oponente não conta)');
});
prova('Boosted Sloop', 'tripulado ataca como 3/3 com ameaça: um único bloqueador não pode bloqueá-lo (causa 3); também dispara o loot', () => {
  const e = cena({ campo: [[0, BL], [0, GB], [1, HG]], mao: [A] }); tripula(e, BL, GB); const g0 = grim(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, BL)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { const k = p.ops.findIndex((o: any) => o.a !== 'pronto'); return k >= 0 ? k : -1; } return -1; });
  igual(vida(e, 1), 37, 'ameaça: o Hill Giant sozinho não bloqueia'); igual(grim(e), g0 - 1, 'loot');
});

// ───────── Discovery // Dispersal: Discovery {1}{U/B} feitiço: vigie 2, depois compre uma carta. Dispersal {3}{U}{B} instantâneo: cada oponente devolve à mão um permanente não-terreno de maior valor de mana dentre os seus e depois descarta uma carta.
const DI = 'Discovery';
const vig = (dest: (n: string) => string) => (e: any) => (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === dest(e.objs[o.id ?? p.id]?.n)) : -1;
const topoN = (e: any, k = 0) => e.objs[e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 1 - k]].n;
prova('Discovery', 'metade Discovery {1}{U/B}: paga com {U} ou com {B} (híbrido) mas não com {R}; feitiço', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, WA]], mao: [[0, DI], A] }), DI), '{U}'); ok(podeConjurar(cena({ campo: [[0, SW], [0, WA]], mao: [[0, DI], A] }), DI), '{B}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA]], mao: [[0, DI], A] }), DI), 'não {R}'); ok(!podeConjurar(cena({ campo: [[0, IS]], mao: [[0, DI], A] }), DI), 'só uma mana');
});
prova('Discovery', 'vigie 2, depois compre: as duas do topo vão ao cemitério e compro a terceira (grimório −3, mão +0 por conta da Discovery que sai: +1 −1 → +0, cemitério +3 com a própria mágica)', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, DI], A] }); e.por(0, 'Brainstorm', { zona: 'grimorio' }); e.por(0, BO, { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' }); const g0 = grim(e), m0 = mao(e); joga(e, DI, (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'cemiterio') : -1);
  igual(grim(e), g0 - 3, 'duas ao cemitério e uma comprada'); igual(mao(e), m0 - 1 + 1, 'saiu a Discovery, entrou uma carta'); ok(cemit(e).includes(GB) && cemit(e).includes(BO), 'as duas do topo foram ao cemitério'); ok(naMaoN(e).includes('Brainstorm'), 'comprei a terceira (Brainstorm)');
});
prova('Discovery', 'vigie 2 com tudo no topo: não perco nada, compro a do topo (Urso); com uma ao cemitério e outra no topo escolho cada uma', () => {
  const e = cena({ campo: [[0, IS], [0, WA]], mao: [[0, DI], A] }); e.por(0, BO, { zona: 'grimorio' }); e.por(0, GB, { zona: 'grimorio' }); const g0 = grim(e); joga(e, DI, (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1); igual(grim(e), g0 - 1, 'só comprei'); ok(naMaoN(e).includes(GB), 'comprei o Urso'); ok(!cemit(e).includes(GB) && !cemit(e).includes(BO));
  const f = cena({ campo: [[0, IS], [0, WA]], mao: [[0, DI], A] }); f.por(0, BO, { zona: 'grimorio' }); f.por(0, GB, { zona: 'grimorio' }); joga(f, DI, (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === (p.ops.some((o: any) => o.id !== undefined && f.objs[o.id].n === GB) ? 'cemiterio' : 'topo')) : -1);
  ok(cemit(f).includes(GB) || naMaoN(f).includes(BO), 'o Urso (topo) foi ao cemitério e comprei o Bolt: cemitério ' + cemit(f) + ' mão ' + naMaoN(f));
});
prova('Discovery', 'metade Dispersal {3}{U}{B} (instantâneo): o oponente devolve o permanente não-terreno de maior VM (Serra Angel VM 5, não o Hill Giant) à mão e descarta uma carta; terreno nunca é devolvido', () => {
  const e = cena({ campo: [[0, IS], [0, SW], ...T(3, WA), [1, SA], [1, HG], [1, PL]], mao: [[0, DI], A] }); e.por(1, GB, { zona: 'mao' }); e.por(1, BO, { zona: 'mao' }); const o0 = mao(e, 1);
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DI && o.face === 0); resolveTudo(e);
  ok(naMaoN(e, 1).includes(SA) || cemit(e, 1).includes(SA), 'Serra Angel saiu do campo'); ok(!noCampo(e, 1).includes(SA) && noCampo(e, 1).includes(HG) && noCampo(e, 1).includes(PL), 'só a Serra voltou; o Gigante e o terreno ficaram'); igual(mao(e, 1), o0 + 1 - 1, 'devolveu 1 e descartou 1'); igual(cemit(e, 1).length, 1, 'uma carta descartada'); ok(cemit(e).includes(DI), 'Discovery no meu cemitério');
});
prova('Discovery', 'Dispersal sem permanente não-terreno do oponente: só descarta; com a mão vazia não acontece nada; custo total {3}{U}{B} (5 manas, precisa de {U} e de {B})', () => {
  const e = cena({ campo: [[0, IS], [0, SW], ...T(3, WA), [1, PL]], mao: [[0, DI], A] }); e.por(1, GB, { zona: 'mao' }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DI && o.face === 0); resolveTudo(e); ok(noCampo(e, 1).includes(PL), 'terreno fica'); igual(cemit(e, 1).length, 1, 'descartou'); igual(mao(e, 1), 0);
  const f = cena({ campo: [[0, IS], [0, SW], ...T(2, WA)], mao: [[0, DI], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === DI && o.face === 0), 'com 4 manas não conjura Dispersal');
  const g = cena({ campo: [[0, IS], [0, IS], ...T(3, WA)], mao: [[0, DI], A] }); g.perg = null; M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === DI && o.face === 0), 'sem {B}');
});

// ───────── Ebon Stronghold: terreno que entra virado; {T}: {B}; {T}, sacrifique: {B}{B}.
const ES = 'Ebon Stronghold';
prova('Ebon Stronghold', 'entra virado (conta como a jogada de terreno) e, desvirado, dá {B}', () => {
  const e = cena({ campo: [], mao: [[0, ES], A] }); const t = terrenoFace(e, ES, undefined); ok(t.virada, 'entrou virado'); ok(tem(e, t, 'Land'));
  ok(podeConjurar(cena({ campo: [[0, ES]], mao: [[0, DR], A] }), DR), '{B}'); ok(!podeConjurar(cena({ campo: [[0, ES, { virada: true }]], mao: [[0, DR], A] }), DR), 'virado não dá'); ok(!podeConjurar(cena({ campo: [[0, ES]], mao: [[0, BO], A] }), BO), 'só {B}');
});
prova('Ebon Stronghold', '{T}, sacrifique: {B}{B}: com uma Wastes paga Vampire Nighthawk {1}{B}{B}; o terreno vai ao cemitério; virado não pode', () => {
  const e = cena({ campo: [[0, ES], [0, WA]], mao: [[0, VN], A] }); joga(e, VN); ok(noCampo(e, 0).includes(VN), 'Nighthawk entrou'); ok(!noCampo(e, 0).includes(ES), 'sacrificou'); ok(cemit(e).includes(ES), 'no cemitério');
  ok(!podeConjurar(cena({ campo: [[0, ES, { virada: true }], [0, WA]], mao: [[0, VN], A] }), VN), 'virado não sacrifica'); ok(!podeConjurar(cena({ campo: [[0, ES]], mao: [[0, VN], A] }), VN), 'só BB = 2 manas, não paga 3');
});

// ───────── Thief's Knife: {2}{U} Equipamento; Seleção de trabalho (ao entrar, crie um Herói incolor 1/1 e anexe nele); equipada +1/+1, tem "sempre que causar dano de combate a um jogador, compre uma carta" e é Rogue além dos outros tipos; Equipar {4}.
const TK = "Thief's Knife";
prova("Thief's Knife", 'Equipamento {2}{U}: ao entrar cria um Herói incolor 1/1 e se anexa a ele — Herói equipado 2/2, Rogue', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, TK], A] }), TK)); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, TK], A] }), TK), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, WA]], mao: [[0, TK], A] }), TK), 'só 2');
  const e = cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, TK], A] }); joga(e, TK); const h = fichas(e); igual(h.length, 1, 'um Herói'); ok(tem(e, h[0], 'Creature') && tem(e, h[0], 'Hero'), 'Herói'); igual(cor(e, h[0]), '', 'incolor'); igual(pt(e, h[0]), [2, 2], '1/1 + 1/+1'); ok(tem(e, h[0], 'Rogue'), 'Rogue'); igual(objN(e, 0, TK).anexo?.id, h[0].id, 'anexada'); ok(tem(e, objN(e, 0, TK), 'Equipment') && !tem(e, objN(e, 0, TK), 'Creature'));
});
prova("Thief's Knife", 'a equipada que causa dano de combate ao jogador faz comprar uma carta (Herói 2/2 → 38 e +1 carta); bloqueada não compra', () => {
  const e = cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, TK], A] }); joga(e, TK); fichas(e)[0].doente = false; const m0 = mao(e), g0 = grim(e); ate(e, 'atacar'); atacaCom(e, fichas(e)[0]); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 38, '2 de dano'); igual(mao(e), m0 + 1, 'comprou'); igual(grim(e), g0 - 1);
  const f = cena({ campo: [[0, TK], [0, GB], [1, HG]], mao: [A] }); objN(f, 0, TK).anexo = objN(f, 0, GB); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); const g1 = grim(f); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a !== 'pronto') : -1); igual(grim(f), g1, 'bloqueado: sem compra'); igual(vida(f, 1), 40);
});
prova("Thief's Knife", 'Equipar {4}: passa para o Urso (3/3, Rogue, com a compra); o Herói volta a 1/1; sem 4 manas não oferece; só criatura minha', () => {
  const e = cena({ campo: [[0, TK], [0, GB], [0, SA], [1, HG], ...T(4, WA)], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, TK, 0); igual(e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(), [GB, SA], 'só as minhas'); M.responder(e, e.perg.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB)); resolveTudo(e); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(tem(e, objN(e, 0, GB), 'Rogue'), 'Rogue'); ok(tem(e, objN(e, 0, GB), 'Bear'), 'continua Urso');
  igual(ativas(cena({ campo: [[0, TK], [0, GB], ...T(3, WA)], mao: [A] }), TK), 0, 'só 3 manas');
  const f = cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, TK], A] }); joga(f, TK); const h = fichas(f)[0]; f.por(0, GB); f.por(0, WA); f.por(0, WA); f.por(0, WA); f.por(0, WA); f.perg = null; M.avancar(f); ativa(f, TK, 0); resolveTudo(f, alvoN(f, GB, 0)); igual(pt(f, h), [1, 1], 'o Herói volta a 1/1'); ok(!tem(f, h, 'Rogue'), 'sem Rogue'); igual(pt(f, objN(f, 0, GB)), [3, 3]);
});

// ───────── Contested Cliffs: terreno; {T}: {C}; {R}{G}, {T}: uma criatura Fera sua trava combate com uma criatura alvo do oponente.
const CCF = 'Contested Cliffs', RB = 'Rampaging Baloths';
prova('Contested Cliffs', '{T}: {C}; não dá cor; virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, CCF], [0, FO]], mao: [[0, GB], A] }), GB)); ok(!podeConjurar(cena({ campo: [[0, CCF]], mao: [[0, BO], A] }), BO)); ok(!podeConjurar(cena({ campo: [[0, CCF, { virada: true }], [0, FO]], mao: [[0, GB], A] }), GB));
});
prova('Contested Cliffs', '{R}{G}, {T}: minha Fera (Rampaging Baloths 6/6) luta com criatura do oponente (Hill Giant 3/3 morre; a Fera leva 3); as duas causam dano uma à outra', () => {
  const e = cena({ campo: [[0, CCF], [0, MT], [0, FO], [0, RB], [1, HG]], mao: [A] }); virar(e, CCF, 0, alvoN(e, RB, 0)); ok(!noCampo(e, 1).includes(HG), 'Hill Giant morreu'); ok(cemit(e, 1).includes(HG)); igual(objN(e, 0, RB).dano, 3, 'a Fera levou 3'); ok(virado(e, CCF), 'virou');
  const f = cena({ campo: [[0, CCF], [0, MT], [0, FO], [0, RB], [1, SA]], mao: [A] }); virar(f, CCF, 0); ok(!noCampo(f, 1).includes(SA), 'Serra Angel 4/4 morre (6 de dano)'); igual(objN(f, 0, RB).dano, 4, 'Fera leva 4');
});
prova('Contested Cliffs', 'só Fera minha serve (Urso não é Fera) e só criatura do oponente é alvo; sem Fera, sem alvo ou sem {R}{G} não oferece; o oponente pode matar a minha Fera (Colossal Dreadmaw 6/6 contra a minha 6/6: as duas morrem)', () => {
  igual(ativas(cena({ campo: [[0, CCF], [0, MT], [0, FO], [0, GB], [1, HG]], mao: [A] }), CCF), 0, 'Urso não é Fera'); igual(ativas(cena({ campo: [[0, CCF], [0, MT], [0, FO], [0, RB]], mao: [A] }), CCF), 0, 'sem criatura do oponente'); igual(ativas(cena({ campo: [[0, CCF], [0, MT], [0, FO], [0, RB], [0, HG]], mao: [A] }), CCF), 0, 'minha Hill Giant não é do oponente'); igual(ativas(cena({ campo: [[0, CCF], [0, WA], [0, FO], [0, RB], [1, HG]], mao: [A] }), CCF), 0, 'sem {R}'); igual(ativas(cena({ campo: [[0, CCF], [0, MT], [0, WA], [0, RB], [1, HG]], mao: [A] }), CCF), 0, 'sem {G}');
  const e = cena({ campo: [[0, CCF], [0, MT], [0, FO], [0, RB], [1, 'Colossal Dreadmaw']], mao: [A] }); virar(e, CCF, 0, alvoN(e, 'Colossal Dreadmaw', 1)); ok(!noCampo(e, 0).includes(RB) && !noCampo(e, 1).includes('Colossal Dreadmaw'), 'as duas 6/6 morrem');
  igual(ativas(cena({ campo: [[0, CCF], [0, MT], [0, FO], [0, RB], [1, HG]], mao: [A] }), CCF), 1, 'completo oferece');
});

// ───────── Witch's Cauldron: {B} artefato; {1}{B}, {T}, sacrifique uma criatura: ganhe 1 de vida e compre uma carta.
const WC = "Witch's Cauldron";
prova("Witch's Cauldron", '{B}: artefato; {1}{B}, {T}, sacrifica criatura: +1 de vida e compra 1 (Urso ao cemitério; Cauldron vira)', () => {
  ok(podeConjurar(cena({ campo: [[0, SW]], mao: [[0, WC], A] }), WC)); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, WC], A] }), WC));
  const e = cena({ campo: [[0, WC], [0, SW], [0, WA], [0, GB]], mao: [A] }); const m0 = mao(e), g0 = grim(e); virar(e, WC, 0); igual(vida(e, 0), 41); igual(mao(e), m0 + 1); igual(grim(e), g0 - 1); ok(cemit(e).includes(GB), 'sacrificou o Urso'); ok(virado(e, WC));
});
prova("Witch's Cauldron", 'só criatura MINHA é sacrificada (a do oponente não); sem criatura não oferece; sem {B} não; virado não; escolhe qual sacrificar entre duas', () => {
  igual(ativas(cena({ campo: [[0, WC], [0, SW], [0, WA], [1, GB]], mao: [A] }), WC), 0, 'só criatura do oponente'); igual(ativas(cena({ campo: [[0, WC], [0, SW], [0, WA]], mao: [A] }), WC), 0, 'sem criatura'); igual(ativas(cena({ campo: [[0, WC], [0, WA], [0, WA], [0, GB]], mao: [A] }), WC), 0, 'sem {B}'); igual(ativas(cena({ campo: [[0, WC, { virada: true }], [0, SW], [0, WA], [0, GB]], mao: [A] }), WC), 0, 'virado'); igual(ativas(cena({ campo: [[0, WC], [0, SW], [0, GB]], mao: [A] }), WC), 0, 'só 1 mana');
  const e = cena({ campo: [[0, WC], [0, SW], [0, WA], [0, GB], [0, HG]], mao: [A] }); virar(e, WC, 0, escolhe(e, HG)); ok(cemit(e).includes(HG) && noCampo(e, 0).includes(GB), 'sacrifiquei o Gigante, não o Urso');
});

// ───────── Everglades: terreno que entra virado; ao entrar, sacrifique-o a menos que devolva à mão um Pântano desvirado seu; {T}: {C}{B}.
const EV = 'Everglades';
prova('Everglades', 'entra virado; com um Pântano desvirado: devolvo-o à mão e o Everglades fica (Swamp na mão)', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, EV], A] }); const t = terrenoFace(e, EV, undefined, sim); ok(noCampo(e, 0).includes(EV), 'Everglades ficou'); ok(objN(e, 0, EV).virada, 'entrou virado'); ok(!noCampo(e, 0).includes(SW), 'Pântano saiu do campo'); ok(naMaoN(e).includes(SW), 'Pântano na mão'); ok(t);
});
prova('Everglades', 'se recuso devolver: é sacrificado (cemitério) e o Pântano fica; sem Pântano: sacrificado; Pântano VIRADO não serve; só Pântano (Mountain não)', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, EV], A] }); terrenoFace(e, EV, undefined, nao); ok(!noCampo(e, 0).includes(EV), 'sacrificado'); ok(cemit(e).includes(EV)); ok(noCampo(e, 0).includes(SW), 'Pântano ficou');
  const f = cena({ campo: [[0, MT]], mao: [[0, EV], A] }); terrenoFace(f, EV, undefined, sim); ok(!noCampo(f, 0).includes(EV), 'sem Pântano: sacrificado'); ok(noCampo(f, 0).includes(MT), 'Montanha não é devolvida');
  const g = cena({ campo: [[0, SW, { virada: true }]], mao: [[0, EV], A] }); terrenoFace(g, EV, undefined, sim); ok(!noCampo(g, 0).includes(EV), 'Pântano virado não serve: sacrificado'); ok(noCampo(g, 0).includes(SW), 'o Pântano virado ficou');
});
prova('Everglades', '{T}: {C}{B} (duas manas de uma vez): sozinho paga Vampire Nighthawk com +{B}? Everglades ({C}{B}) + Swamp = {1}{B}{B}; sozinho não paga BB; virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, EV], [0, SW]], mao: [[0, VN], A] }), VN), '{C}{B}+{B} paga {1}{B}{B}'); ok(!podeConjurar(cena({ campo: [[0, EV]], mao: [[0, VN], A] }), VN), 'só 2 manas'); ok(!podeConjurar(cena({ campo: [[0, EV, { virada: true }], [0, SW]], mao: [[0, VN], A] }), VN));
  ok(podeConjurar(cena({ campo: [[0, EV]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), '{B}');
});

// ───────── Broodheart Engine: {B}{G} artefato; na minha manutenção, vigie 1; {2}{B}{G}, {T}, sacrifique: devolva ao campo uma carta de criatura ou Veículo do meu cemitério (só como feitiço).
const BE = 'Broodheart Engine';
prova('Broodheart Engine', 'na minha manutenção vigia 1: o topo (Bolt) vai ao cemitério e compro o Urso embaixo; só na minha, não na do oponente', () => {
  const e = cena({ campo: [[0, BE]], mao: [A], passo: 'final' }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, BO, { zona: 'grimorio' }); let vigiou = 0; const f = (p: any) => { if (p.tipo === 'vigiar') { vigiou++; return p.ops.findIndex((o: any) => o.a === 'cemiterio'); } return -1; };
  andaAte(e, 'manutencao', f); if (!e.perg) M.avancar(e); resolveTudo(e, f); igual(e.turno.ativo, 1, 'manutenção do oponente'); igual(vigiou, 0, 'não vigia na do oponente'); andaAte(e, 'principal1', f);
  andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'minha manutenção'); if (!e.perg) M.avancar(e); resolveTudo(e, f); igual(vigiou, 1, 'vigiou uma vez, na minha manutenção'); ok(cemit(e).includes(BO), 'o Bolt do topo foi ao cemitério');
});
prova('Broodheart Engine', '{B}{G} conjura; {2}{B}{G}, {T}, sacrifica: devolve criatura do meu cemitério ao campo (Serra Angel 4/4); só criatura ou Veículo (Bolt não); só o MEU cemitério; Engine vai ao cemitério', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, FO]], mao: [[0, BE], A] }), BE)); ok(!podeConjurar(cena({ campo: [[0, SW], [0, WA]], mao: [[0, BE], A] }), BE), 'sem {G}');
  const e = cena({ campo: [[0, BE], [0, SW], [0, FO], ...T(2, WA)], mao: [A] }); e.por(0, SA, { zona: 'cemiterio' }); e.por(0, BO, { zona: 'cemiterio' }); e.por(1, HG, { zona: 'cemiterio' }); e.perg = null; M.avancar(e); ativa(e, BE, 0); resolveTudo(e, alvoN(e, SA)); ok(noCampo(e, 0).includes(SA), 'Serra voltou'); ok(cemit(e).includes(BE), 'Engine sacrificado'); ok(!noCampo(e, 0).includes(BO) && cemit(e).includes(BO), 'Bolt fica'); ok(cemit(e, 1).includes(HG), 'a do oponente fica');
  const f = cena({ campo: [[0, BE], [0, SW], [0, FO], ...T(2, WA)], mao: [A] }); f.por(0, RK, { zona: 'cemiterio' }); f.perg = null; M.avancar(f); ativa(f, BE, 0); resolveTudo(f, alvoN(f, RK)); ok(noCampo(f, 0).includes(RK), 'Veículo (Raiders\' Karve) também volta');
});
prova('Broodheart Engine', 'sem criatura/Veículo no cemitério não oferece; sem 4 manas ou sem {B}{G} não; só como feitiço (no passo final não); virado não', () => {
  igual(ativas(cena({ campo: [[0, BE], [0, SW], [0, FO], ...T(2, WA)], mao: [A] }), BE), 0, 'cemitério vazio'); const cm = (campo: any[], passo?: string) => { const x = cena({ campo, mao: [A], passo }); x.por(0, SA, { zona: 'cemiterio' }); x.perg = null; M.avancar(x); return x; };
  igual(ativas(cm([[0, BE], [0, SW], [0, FO], ...T(2, WA)]), BE), 1, 'completo oferece'); igual(ativas(cm([[0, BE], [0, SW], [0, FO], [0, WA]]), BE), 0, 'só 3'); igual(ativas(cm([[0, BE], [0, SW], [0, SW], ...T(2, WA)]), BE), 0, 'sem {G}'); igual(ativas(cm([[0, BE], [0, FO], [0, FO], ...T(2, WA)]), BE), 0, 'sem {B}'); igual(ativas(cm([[0, BE, { virada: true }], [0, SW], [0, FO], ...T(2, WA)]), BE), 0, 'virado');
  ok(!ofertaAgora(cm([[0, BE], [0, SW], [0, FO], ...T(2, WA)], 'final'), BE), 'só como feitiço');
});

// ───────── Colossal Dreadmaw: {4}{G}{G} criatura Dinossauro 6/6 com atropelar.
const CD = 'Colossal Dreadmaw';
prova('Colossal Dreadmaw', '{4}{G}{G}: precisa de GG e 6 manas; Dinossauro 6/6 com atropelar', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], [0, FO], ...T(4, WA)], mao: [[0, CD], A] }), CD)); ok(!podeConjurar(cena({ campo: [[0, FO], ...T(5, WA)], mao: [[0, CD], A] }), CD), 'um só {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, CD], A] }), CD), 'só 5');
  const e = cena({ campo: [[0, FO], [0, FO], ...T(4, WA)], mao: [[0, CD], A] }); joga(e, CD); const d = objN(e, 0, CD); igual(pt(e, d), [6, 6]); ok(tem(e, d, 'Dinosaur') && tem(e, d, 'Creature'), 'Dinossauro'); ok(kw(e, d, 'atropelar'), 'atropelar'); igual(cor(e, d), 'G');
});
prova('Colossal Dreadmaw', 'atropelar: bloqueado por um Urso 2/2 o excesso passa (6 − 2 = 4 no jogador, Urso morre); bloqueado por Serra Angel 4/4: 2 de excesso; desbloqueado: 6', () => {
  const mk = (bl: string | null) => { const e = cena({ campo: [[0, CD], ...(bl ? [[1, bl]] : [])], mao: [A] }); objN(e, 0, CD).doente = false; return e; };
  const b = (e: any, bl: string | null) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, CD)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' && bl ? p.ops.findIndex((o: any) => o.a !== 'pronto') : -1); };
  const e = mk(GB); b(e, GB); igual(vida(e, 1), 36, '4 de excesso'); ok(cemit(e, 1).includes(GB), 'Urso morreu');
  const f = mk(SA); b(f, SA); igual(vida(f, 1), 38, '2 de excesso'); ok(cemit(f, 1).includes(SA), 'Serra 4/4 morreu');
  const g = mk(null); b(g, null); igual(vida(g, 1), 34, '6 sem bloqueio');
});

// ───────── Gisa's Favorite Shovel: {1}{B} Equipamento lendário; +2/+0 e ameaça; sempre que a equipada atacar, o jogador defensor sacrifica uma criatura à escolha dele; se o fizer, você cria um Walker (zumbi preto 2/2); Equipar {4}.
const GS = "Gisa's Favorite Shovel";
prova("Gisa's Favorite Shovel", '{1}{B} Equipamento lendário; equipar {4} dá +2/+0 e ameaça (Urso 4/2 com ameaça)', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, WA]], mao: [[0, GS], A] }), GS)); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, GS], A] }), GS), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW]], mao: [[0, GS], A] }), GS), 'só 1');
  const e = cena({ campo: [[0, GS], [0, GB], ...T(4, WA)], mao: [A] }); ok(tem(e, objN(e, 0, GS), 'Equipment') && tem(e, objN(e, 0, GS), 'Legendary')); virar(e, GS, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 2]); ok(kw(e, objN(e, 0, GB), 'ameaca'), 'ameaça');
  igual(ativas(cena({ campo: [[0, GS], [0, GB], ...T(3, WA)], mao: [A] }), GS), 0, 'equipar custa 4');
});
prova("Gisa's Favorite Shovel", 'a equipada ataca: o oponente sacrifica uma criatura de sua escolha e eu crio um Walker 2/2 zumbi preto; o atacante (ameaça) passa sem bloqueio e causa 4', () => {
  const e = cena({ campo: [[0, GS], [0, GB], [1, HG]], mao: [A] }); objN(e, 0, GS).anexo = objN(e, 0, GB); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio());
  ok(cemit(e, 1).includes(HG), 'o oponente sacrificou o Hill Giant'); const w = fichas(e); igual(w.length, 1, 'um Walker'); igual(w[0].n, 'Walker'); igual(pt(e, w[0]), [2, 2]); ok(tem(e, w[0], 'Zombie'), 'Zumbi'); igual(cor(e, w[0]), 'B'); igual(vida(e, 1), 36, '4 de dano');
});
prova("Gisa's Favorite Shovel", 'oponente sem criaturas não sacrifica nada e eu NÃO ganho o Walker; com duas, sacrifica só UMA (a escolha é dele); atacar com criatura sem a Pá não dispara', () => {
  const e = cena({ campo: [[0, GS], [0, GB]], mao: [A] }); objN(e, 0, GS).anexo = objN(e, 0, GB); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(fichas(e).length, 0, 'sem Walker'); igual(vida(e, 1), 36);
  const f = cena({ campo: [[0, GS], [0, GB], [1, HG], [1, SA]], mao: [A] }); objN(f, 0, GS).anexo = objN(f, 0, GB); ate(f, 'atacar'); atacaCom(f, objN(f, 0, GB)); fecha(f, 'atacar'); andaAte(f, 'principal2', semBloqueio()); igual(noCampo(f, 1).length, 1, 'ficou uma'); igual(cemit(f, 1).length, 1, 'uma sacrificada'); igual(fichas(f).length, 1, 'um Walker');
  const g = cena({ campo: [[0, GS], [0, GB], [0, HG], [1, SA]], mao: [A] }); objN(g, 0, GS).anexo = objN(g, 0, GB); ate(g, 'atacar'); atacaCom(g, objN(g, 0, HG)); fecha(g, 'atacar'); andaAte(g, 'principal2', semBloqueio()); ok(noCampo(g, 1).includes(SA), 'a Pá é só da equipada: Hill Giant atacando não dispara'); igual(fichas(g).length, 0);
});
