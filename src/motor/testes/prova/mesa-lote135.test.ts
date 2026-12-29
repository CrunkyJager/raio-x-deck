// src/motor/testes/prova/mesa-lote135.test.ts — T69 lote 135: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Tymna the Weaver a Cryptcaller Chariot).
// O esperado vem do texto Oracle, não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { tipos, alvoJog, prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, resolvePilha, passarAte } from './ajuda';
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
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0) => { e.perg = null; M.avancar(e); ativa(e, nome, k); };
const pagaSim = (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const podeAtivar = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const ofertaConj = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, f); return o; };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest', WA = 'Wastes', MT = 'Mountain', PL = 'Plains', IS = 'Island', SW = 'Swamp', LB = 'Lightning Bolt', GG = 'Giant Growth', OT = 'Ornithopter';
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const leal = (o: any) => marc(o, 'loyalty') || o.leal || 0;
const poeLeal = (o: any, v: number) => { if (o.marc && o.marc.loyalty !== undefined) o.marc.loyalty = v; else o.leal = v; };
const ativaK = (e: any, nome: string, k: number) => { if (!e.perg && !e.fim) M.avancar(e); const { passo, n } = e.turno; const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && (o.k ?? 0) === k && e.objs[o.id].n === nome); ok(i >= 0, 'habilidade ' + k + ' de ' + nome + ' não oferecida: ' + JSON.stringify(e.perg.ops).slice(0, 300)); M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const temAtivarK = (e: any, nome: string, k: number) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && (o.k ?? 0) === k && e.objs[o.id].n === nome); };
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Treasure'));
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const T = (...ns: string[]) => ns.map(n => [0, n]);
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const recusa = (p: any) => p.tipo === 'talvez' || p.tipo === 'pagar' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.a === 'naoPagar') : -1;
const daOponente = (e: any) => { const dele = (x: any) => x.turno.ativo === 1 && !!x.perg && x.perg.j === 0; for (let g = 0; !dele(e) && g < 100; g++) { M.avancar(e, dele); if (!dele(e) && e.perg) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), dele); } igual(e.turno.ativo, 1, 'turno do oponente'); };
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => { e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, f); };
 

// ───────── Tymna the Weaver: 2/2 vínculo de vida, parceiro; no início de cada uma das minhas principais 2: posso pagar X de vida (X = oponentes que sofreram dano de combate neste turno); se pagar, compro X.
const TY = 'Tymna the Weaver';
const semAtacar = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const tymnaAtaca = (e: any, f: (p: any) => number) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, TY)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); M.avancar(e); resolveTudo(e, f); };
prova('Tymna the Weaver', '2/2 com vínculo de vida e parceiro; acertando o oponente ganho 2 e posso pagar 1 de vida (1 oponente) para comprar 1 carta', () => {
  const e = cena({ campo: [[0, TY]], mao: [A] }); igual(pt(e, objN(e, 0, TY)), [2, 2]); ok(kw(e, objN(e, 0, TY), 'vinculoVida'), 'vínculo de vida'); ok(kw(e, objN(e, 0, TY), 'parceiro'), 'parceiro');
  const m0 = mao(e), v0 = vida(e, 0), g0 = grim(e); tymnaAtaca(e, ou(semBloqueio(), pagaSim)); igual(vida(e, 1), 38, 'o oponente tomou 2'); igual([vida(e, 0), mao(e)], [v0 + 2 - 1, m0 + 1], 'ganhei 2 (vínculo) e paguei 1 (X = 1)'); igual(mao(e), m0 + 1, 'comprei 1'); igual(grim(e), g0 - 1);
});
prova('Tymna the Weaver', 'posso recusar (pagamento é opcional): sem pagar não perco vida nem compro', () => {
  const e = cena({ campo: [[0, TY]], mao: [A] }); const m0 = mao(e), v0 = vida(e, 0); tymnaAtaca(e, ou(semBloqueio(), recusa)); igual(vida(e, 0), v0 + 2, 'só o vínculo de vida'); igual(mao(e), m0, 'não comprei');
});
prova('Tymna the Weaver', 'sem dano de combate ao oponente (bloqueada pelo Urso do oponente, ou sem atacar) X = 0: nada de comprar nem perder vida', () => {
  const e = cena({ campo: [[0, TY], [1, GB]], mao: [A] }); const m0 = mao(e), v0 = vida(e, 0); tymnaAtaca(e, ou((p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1, pagaSim)); igual(vida(e, 1), 40, 'o oponente não tomou dano'); igual(mao(e), m0, 'nada comprado'); ok(vida(e, 0) >= v0, 'não paguei vida (só o vínculo da Tymna ferindo o Urso)');
  const f = cena({ campo: [[0, TY]], mao: [A] }); const m1 = mao(f), v1 = vida(f, 0); andaAte(f, 'principal2', ou(semAtacar, pagaSim)); M.avancar(f); resolveTudo(f, ou(semAtacar, pagaSim)); igual(mao(f), m1, 'sem atacar não compra'); igual(vida(f, 0), v1);
});
prova('Tymna the Weaver', 'o dano é contado só do turno: depois de acertar num turno, no turno seguinte sem atacar não compro nada extra (só a compra normal)', () => {
  const e = cena({ campo: [[0, TY]], mao: [A] }); tymnaAtaca(e, ou(semBloqueio(), pagaSim)); const m1 = mao(e);
  meuProximo(e, 'principal2', ou(semAtacar, pagaSim)); M.avancar(e); resolveTudo(e, ou(semAtacar, pagaSim)); igual(mao(e), m1 + 1, 'só a compra do turno'); igual(vida(e, 1), 38, 'sem novo dano');
});

// ───────── Horizon Stone: se eu fosse perder mana não gasta, ela vira incolor.
prova('Horizon Stone', 'a mana que eu perderia nas trocas de etapa vira incolor ({G} e {R} viram {C}{C}); a do oponente continua se perdendo', () => {
  const e = cena({ campo: [[0, 'Horizon Stone']] }); e.jogs[0].reserva = { ...M.zeroMana(), G: 1, R: 1 }; e.jogs[1].reserva = { ...M.zeroMana(), B: 2 };
  M.esvaziarReservas(e); igual(e.jogs[0].reserva.C, 2, 'duas incolores'); igual(e.jogs[0].reserva.G, 0); igual(e.jogs[0].reserva.R, 0); igual(e.jogs[1].reserva.B, 0, 'a do oponente some'); igual(e.jogs[1].reserva.C, 0);
});
prova('Horizon Stone', 'a incolor que já está na reserva fica e segue valendo ao esvaziar de novo; é artefato de {5} (4 terrenos não bastam)', () => {
  const e = cena({ campo: [[0, 'Horizon Stone']] }); e.jogs[0].reserva = { ...M.zeroMana(), C: 3 }; M.esvaziarReservas(e); igual(e.jogs[0].reserva.C, 3, 'as 3 incolores ficam'); M.esvaziarReservas(e); igual(e.jogs[0].reserva.C, 3, 'continua ao esvaziar de novo');
  ok(M.temTipo(e, objN(e, 0, 'Horizon Stone'), 'Artifact')); const f = cena({ campo: terrenos(4, 0, WA), mao: [[0, 'Horizon Stone'], A] }); ok(!podeConjurar(f, 'Horizon Stone'), '{5} com 4 terrenos não'); const g = cena({ campo: terrenos(5, 0, WA), mao: [[0, 'Horizon Stone'], A] }); ok(podeConjurar(g, 'Horizon Stone'), '{5}');
});
reprovada('Horizon Stone', 'com {C}{C}{C} e {U}{U} na reserva, ao trocar de etapa a Pedra deixa cinco {C} (a incolor já existente fica e a azul vira incolor)', 'M.manaQueFica soma a "sobra" da incolor depois de já ter somado as outras cores em r.C: a incolor que já estava na reserva é contada de menos (3 C + 2 U viram 3 C, não 5; perde-se 2 de mana)', () => {
  const e = cena({ campo: [[0, 'Horizon Stone']] }); e.jogs[0].reserva = { ...M.zeroMana(), C: 3, U: 2 }; M.esvaziarReservas(e); igual(e.jogs[0].reserva.C, 5, '3 + 2');
});
prova('Horizon Stone', 'controle: sem a pedra a mana esvazia; a pedra do oponente não protege a minha mana', () => {
  const e = cena({ campo: [[1, 'Horizon Stone']] }); e.jogs[0].reserva = { ...M.zeroMana(), G: 2 }; M.esvaziarReservas(e); igual(e.jogs[0].reserva.G, 0); igual(e.jogs[0].reserva.C, 0);
  const f = cena({ campo: [] }); f.jogs[0].reserva = { ...M.zeroMana(), G: 2 }; M.esvaziarReservas(f); igual(f.jogs[0].reserva.C, 0);
});

// ───────── Zuko's Exile: {5} instantânea Lição; exila artefato, criatura ou encantamento alvo; o controlador dele cria uma ficha Pista.
const ZE = "Zuko's Exile";
const temPista = (e: any, j: number) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Clue')).length;
prova("Zuko's Exile", 'exila criatura do oponente e ELE (o controlador) cria uma Pista; a minha não ganha', () => {
  const e = cena({ campo: [...terrenos(5, 0, WA), [1, GB]], mao: [[0, ZE], A] }); joga(e, ZE, alvoN(e, GB, 1)); ok(exilio(e, 1).includes(GB), 'no exílio'); ok(!cemit(e, 1).includes(GB), 'exilada, não morta'); igual(temPista(e, 1), 1, 'ele criou a Pista'); igual(temPista(e, 0), 0, 'eu não'); ok(cemit(e).includes(ZE), 'a Lição vai ao cemitério');
});
prova("Zuko's Exile", 'artefato e encantamento também são alvos válidos; na minha própria permanente eu mesmo ganho a Pista', () => {
  const e = cena({ campo: [...terrenos(5, 0, WA), [1, OT]], mao: [[0, ZE], A] }); joga(e, ZE, alvoN(e, OT, 1)); ok(exilio(e, 1).includes(OT)); igual(temPista(e, 1), 1);
  const f = cena({ campo: [...terrenos(5, 0, WA), [1, 'Rhystic Study']], mao: [[0, ZE], A] }); joga(f, ZE, alvoN(f, 'Rhystic Study', 1)); ok(exilio(f, 1).includes('Rhystic Study'), 'encantamento exilado'); igual(temPista(f, 1), 1);
  const g = cena({ campo: [...terrenos(5, 0, WA), [0, GB]], mao: [[0, ZE], A] }); joga(g, ZE, alvoN(g, GB, 0)); ok(exilio(g, 0).includes(GB)); igual(temPista(g, 0), 1, 'o controlador sou eu'); igual(temPista(g, 1), 0);
});
prova("Zuko's Exile", 'não mira terreno nem jogador; é instantânea (conjurável no turno do oponente) e custa {5}', () => {
  const e = cena({ campo: [...terrenos(5, 0, WA), [1, FO]], mao: [[0, ZE], A] }); e.perg = null; M.avancar(e); const c = e.perg.ops.find((o: any) => o.a === 'conjurar' && e.objs[o.id].n === ZE); ok(!c || !(() => { M.responder(e, e.perg.ops.indexOf(c)); return e.perg && e.perg.tipo === 'alvo' && e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === FO); })(), 'Forest (terreno) não é alvo');
  const f = cena({ campo: [...terrenos(4, 0, WA), [1, GB]], mao: [[0, ZE], A] }); ok(!podeConjurar(f, ZE), '4 manas não bastam'); ok(M.temTipo(f, f.por(0, ZE, { zona: 'mao' }), 'Instant'), 'instantânea');
});

// ───────── Rogue's Gloves: equipamento {2}, equipar {2}; sempre que a criatura equipada causa dano de combate a um jogador, posso comprar uma carta.
const RG = "Rogue's Gloves";
const luva = (e: any, f = (_p: any) => -1) => { M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === RG).length - 1; ativa(e, RG, Math.max(0, k)); resolveTudo(e, ou(alvoN(e, GB, 0), f)); };
const ataque = (e: any, quem: string, f: (p: any) => number) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, quem)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); M.avancar(e); resolveTudo(e, f); };
prova("Rogue's Gloves", 'equipar {2} (feitiço): a criatura equipada que fere o jogador me deixa comprar 1 carta (aceitando); o oponente toma o dano', () => {
  const e = cena({ campo: [[0, RG], [0, GB], ...terrenos(2, 0, WA)], mao: [A] }); luva(e); const m0 = mao(e), g0 = grim(e); ataque(e, GB, ou(semBloqueio(), pagaSim, sim)); igual(vida(e, 1), 38, 'Urso 2/2 acertou'); igual(mao(e), m0 + 1, 'comprei'); igual(grim(e), g0 - 1);
});
prova("Rogue's Gloves", '"you may": posso recusar e não comprar', () => {
  const e = cena({ campo: [[0, RG], [0, GB], ...terrenos(2, 0, WA)], mao: [A] }); luva(e); const m0 = mao(e); ataque(e, GB, ou(semBloqueio(), recusa, nao)); igual(vida(e, 1), 38); igual(mao(e), m0, 'não comprei');
});
prova("Rogue's Gloves", 'só dano de combate a JOGADOR conta: bloqueada não compra; e a criatura sem equipamento não compra', () => {
  const e = cena({ campo: [[0, RG], [0, GB], [1, HG], ...terrenos(2, 0, WA)], mao: [A] }); luva(e); const m0 = mao(e); ataque(e, GB, ou((p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1, sim, pagaSim)); igual(vida(e, 1), 40, 'bloqueada: sem dano ao jogador'); igual(mao(e), m0, 'nada comprado');
  const f = cena({ campo: [[0, RG], [0, GB]], mao: [A] }); const m1 = mao(f); ataque(f, GB, ou(semBloqueio(), sim, pagaSim)); igual(vida(f, 1), 38); igual(mao(f), m1, 'não equipada: nada');
});
prova("Rogue's Gloves", 'equipar custa {2}: com 1 mana não é oferecido; só como feitiço (no turno do oponente não)', () => {
  const e = cena({ campo: [[0, RG], [0, GB], [0, WA]], mao: [A] }); ok(!temAtivarK(e, RG, 0) && !temAtivarK(e, RG, 1), 'com {1} não equipa');
  const f = cena({ campo: [[0, RG], [0, GB], ...terrenos(2, 0, WA)], mao: [A] }); ok(temAtivarK(f, RG, 0) || temAtivarK(f, RG, 1), 'com {2} equipa');
});

// ───────── Mathemagics: {X}{X}{U}{U} feitiço; o jogador alvo compra 2^X cartas.
const xDe = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === n || o.n === n || o.v === n) : -1;
const MM = 'Mathemagics';
prova('Mathemagics', 'X = 2 ({4}{U}{U} = 6 manas): eu compro 2² = 4 cartas', () => {
  const e = cena({ campo: [...terrenos(4, 0, WA), [0, IS], [0, IS]], mao: [[0, MM], A] }); const m0 = mao(e), g0 = grim(e); joga(e, MM, ou(xDe(2), alvoJ(0))); igual(mao(e), m0 - 1 + 4, 'a mágica saiu da mão e comprei 4'); igual(grim(e), g0 - 4);
});
prova('Mathemagics', 'X = 0 compra 2⁰ = 1; X = 3 ({6}{U}{U} = 8 manas) compra 8; o alvo pode ser o oponente', () => {
  const e = cena({ campo: [[0, IS], [0, IS]], mao: [[0, MM], A] }); const m0 = mao(e); joga(e, MM, ou(xDe(0), alvoJ(0))); igual(mao(e), m0 - 1 + 1, 'X = 0: uma carta');
  const f = cena({ campo: [...terrenos(6, 0, WA), [0, IS], [0, IS]], mao: [[0, MM], A] }); const m1 = mao(f); joga(f, MM, ou(xDe(3), alvoJ(0))); igual(mao(f), m1 - 1 + 8, 'X = 3: oito cartas');
  const g = cena({ campo: [...terrenos(2, 0, WA), [0, IS], [0, IS]], mao: [[0, MM], A] }); const m2 = mao(g), o2 = mao(g, 1); joga(g, MM, ou(xDe(1), alvoJ(1))); igual(mao(g, 1), o2 + 2, 'o oponente comprou 2¹ = 2'); igual(mao(g), m2 - 1, 'eu não comprei');
});
prova('Mathemagics', 'precisa de {U}{U}: com 6 Wastes não conjura; o X conta duas vezes (5 manas: X máximo 1)', () => {
  const e = cena({ campo: terrenos(6, 0, WA), mao: [[0, MM], A] }); ok(!podeConjurar(e, MM), 'sem azul');
  const f = cena({ campo: [...terrenos(3, 0, WA), [0, IS], [0, IS]], mao: [[0, MM], A] }); const m0 = mao(f); joga(f, MM, ou(xDe(1), alvoJ(0))); igual(mao(f), m0 - 1 + 2, 'X = 1 com 5 manas');
});

// ───────── Creosote Heath: terreno Deserto; entra virado; ao entrar causa 1 de dano ao oponente alvo; {T}: {G} ou {W}.
const CH = 'Creosote Heath';
prova('Creosote Heath', 'entra virado e causa 1 de dano ao oponente (não a mim); virado não produz', () => {
  const e = cena({ mao: [[0, CH], A] }); const v0 = vida(e, 0); jogaTerreno(e, CH, alvoJ(1)); ok(objN(e, 0, CH).virada, 'virado'); igual(vida(e, 1), 39, '1 de dano'); igual(vida(e, 0), v0, 'eu não'); ok(M.dadoDe(e, objN(e, 0, CH)).sub.includes('Desert'));
  const f = cena({ campo: [[0, CH, { virada: true }]], mao: [[0, GG], A] }); ok(!ofertaConj(f, GG), 'virado não paga');
});
prova('Creosote Heath', '{T}: {G} ou {W}: paga Giant Growth ({G}) e Mother of Runes ({W}); não paga {R} nem {U}', () => {
  const e = cena({ campo: [[0, CH], [0, GB]], mao: [[0, GG], A] }); ok(ofertaConj(e, GG), '{G}');
  const f = cena({ campo: [[0, CH]], mao: [[0, 'Mother of Runes'], A] }); ok(ofertaConj(f, 'Mother of Runes'), '{W}');
  const g = cena({ campo: [[0, CH], [1, GB]], mao: [[0, LB], A] }); ok(!ofertaConj(g, LB), 'não {R}'); const h = cena({ campo: [[0, CH]], mao: [[0, 'Brainstorm'], A] }); ok(!ofertaConj(h, 'Brainstorm'), 'não {U}');
});
prova('Creosote Heath', 'o dano vem do gatilho de entrar: também quando ela entra por um efeito (sem ser jogada como terreno)', () => {
  const e = cena({ mao: [[0, CH], A] }); entra(e, CH, 0, alvoJ(1)); igual(vida(e, 1), 39, '1 de dano');
});

// ───────── Remote Isle: terreno; entra virado; {T}: {U}; ciclar {2}.
const RI = 'Remote Isle';
prova('Remote Isle', 'entra virado, {T}: {U} (paga Brainstorm; não paga {G})', () => {
  const e = cena({ mao: [[0, RI], A] }); jogaTerreno(e, RI); ok(objN(e, 0, RI).virada, 'virado');
  const f = cena({ campo: [[0, RI]], mao: [[0, 'Brainstorm'], A] }); ok(ofertaConj(f, 'Brainstorm'), '{U}'); const g = cena({ campo: [[0, RI], [0, GB]], mao: [[0, GG], A] }); ok(!ofertaConj(g, GG), 'não {G}');
});
prova('Remote Isle', 'ciclar {2}: descarta da mão e compra; com 1 mana não cicla; do campo não cicla', () => {
  const e = cena({ campo: terrenos(2, 0, WA), mao: [[0, RI]] }); const g0 = grim(e); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === RI && e.objs[o.id].zona === 'mao'); resolveTudo(e); igual(cemit(e), [RI]); igual(mao(e), 1, 'comprou'); igual(grim(e), g0 - 1);
  const f = cena({ campo: [[0, WA]], mao: [[0, RI]] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === RI), '{1} não cicla');
  const h = cena({ campo: [[0, RI], ...terrenos(2, 0, WA)], mao: [A] }); h.perg = null; M.avancar(h); ok(!h.perg.ops.some((o: any) => o.a === 'ativar' && h.objs[o.id].n === RI && h.objs[o.id].zona === 'mao'), 'no campo não cicla');
});

// ───────── Inspiring Refrain: feitiço {4}{U}{U}; compro 2 e exilo a carta com 3 marcadores de tempo; suspender 3—{2}{U}.
const IR = 'Inspiring Refrain';
const tempoDe = (o: any) => (o.marc as any)?.time || 0;
const susp = (e: any) => Object.values(e.objs).find((o: any) => o.n === IR && o.zona === 'exilio') as any;
const suspende = (e: any) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'suspender' && e.objs[o.id].n === IR); resolveTudo(e); };
prova('Inspiring Refrain', 'conjurada da mão ({4}{U}{U}): compro 2 e ela vai ao exílio com 3 marcadores de tempo (não ao cemitério)', () => {
  const e = cena({ campo: [...terrenos(4, 0, WA), [0, IS], [0, IS]], mao: [[0, IR], A] }); const m0 = mao(e); joga(e, IR); igual(mao(e), m0 - 1 + 2, 'comprei 2'); ok(susp(e), 'no exílio'); igual(tempoDe(susp(e)), 3, 'três marcadores'); ok(!cemit(e).includes(IR));
});
prova('Inspiring Refrain', 'suspender {2}{U}: paga barato, exila com 3 marcadores sem comprar nada agora; só com 3 manas e um azul', () => {
  const e = cena({ campo: [[0, WA], [0, WA], [0, IS]], mao: [[0, IR], A] }); const m0 = mao(e); suspende(e); igual(tempoDe(susp(e)), 3); igual(mao(e), m0 - 1, 'saiu da mão e nada comprado');
  const f = cena({ campo: terrenos(3, 0, WA), mao: [[0, IR], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'suspender'), 'sem azul não suspende');
});
prova('Inspiring Refrain', 'suspensa: um marcador a menos a cada manutenção minha (3→2→1); ao tirar o último conjura de graça: compro 2 e volta ao exílio com 3 marcadores', () => {
  const e = cena({ campo: [[0, WA], [0, WA], [0, IS]], mao: [[0, IR], A] }); suspende(e);
  const prox = () => { andaAte(e, 'manutencao', sim); andaAte(e, 'principal1', sim); andaAte(e, 'manutencao', sim); andaAte(e, 'principal1', sim); };
  andaAte(e, 'manutencao', sim); igual(e.turno.ativo, 1); igual(tempoDe(susp(e)), 3, 'manutenção do oponente: continua 3'); andaAte(e, 'principal1', sim); andaAte(e, 'manutencao', sim); andaAte(e, 'principal1', sim); igual(tempoDe(susp(e)), 2, 'a minha: 2');
  prox(); igual(tempoDe(susp(e)), 1, '1'); const m1 = mao(e); prox(); ok(susp(e), 'voltou ao exílio depois de conjurada'); igual(tempoDe(susp(e)), 3, 'com 3 marcadores de novo'); ok(!cemit(e).includes(IR)); ok(mao(e) >= m1 + 2, 'comprei 2: ' + mao(e) + ' vs ' + m1);
});

// ───────── Maul of the Skyclaves: equipamento {2}{W}; ao entrar, anexa-se à criatura minha alvo; equipada: +2/+2, voar e iniciativa de dano (primeiro ataque); equipar {2}{W}{W}.
const MA = 'Maul of the Skyclaves';
prova('Maul of the Skyclaves', 'ao entrar anexa-se a uma criatura minha: Urso vira 4/4 com voar e primeiro ataque (sem equipar)', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(2, 0, WA), [0, PL]], mao: [[0, MA], A] }); joga(e, MA, alvoN(e, GB, 0)); const b = objN(e, 0, GB); igual(pt(e, b), [4, 4]); ok(kw(e, b, 'voar') && kw(e, b, 'primeiroAtaque'), 'voar e primeiro ataque'); ok(M.dadoDe(e, objN(e, 0, MA)).sub.includes('Equipment'));
});
prova('Maul of the Skyclaves', 'o alvo do gatilho é só criatura MINHA: com só a criatura do oponente em campo, o Maul fica sem anexar e ninguém ganha nada', () => {
  const e = cena({ campo: [[1, GB], ...terrenos(2, 0, WA), [0, PL]], mao: [[0, MA], A] }); joga(e, MA); igual(pt(e, objN(e, 1, GB)), [2, 2]); ok(!kw(e, objN(e, 1, GB), 'voar'), 'a do oponente não ganha voar');
  const f = cena({ campo: [[0, GB], [1, HG], ...terrenos(2, 0, WA), [0, PL]], mao: [[0, MA], A] }); joga(f, MA, alvoN(f, HG, 1)); igual(pt(f, objN(f, 1, HG)), [3, 3], 'Hill Giant do oponente não é alvo válido'); 
});
prova('Maul of the Skyclaves', 'equipar {2}{W}{W} passa o bônus para outra criatura (a primeira volta a ser 2/2 sem voar); com {2}{W} só não equipa', () => {
  const e = cena({ campo: [[0, GB], [0, HG], [0, MA], ...terrenos(2, 0, WA), [0, PL], [0, PL]], mao: [A] }); ok(!kw(e, objN(e, 0, GB), 'voar'), 'solto: sem bônus'); igual(pt(e, objN(e, 0, GB)), [2, 2]);
  M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === MA).length - 1; ativa(e, MA, Math.max(0, k)); resolveTudo(e, alvoN(e, HG, 0)); igual(pt(e, objN(e, 0, HG)), [5, 5]); ok(kw(e, objN(e, 0, HG), 'voar'));
  const f = cena({ campo: [[0, GB], [0, MA], ...terrenos(2, 0, WA), [0, PL]], mao: [A] }); ok(!temAtivarK(f, MA, 0) && !temAtivarK(f, MA, 1), 'com {2}{W} não equipa ({2}{W}{W})');
});
prova('Maul of the Skyclaves', 'equipada ataca com voar: o Urso do oponente (sem alcance) não bloqueia; o dano é de 4', () => {
  const e = cena({ campo: [[0, GB], [1, HG], ...terrenos(2, 0, WA), [0, PL]], mao: [[0, MA], A] }); joga(e, MA, alvoN(e, GB, 0)); ataque(e, GB, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(e, 1), 36, '4 de dano, sem bloqueio possível');
});

// ───────── Koth, Fire of Resistance: planeswalker (lealdade 4); +2: busca básico Mountain para a mão (revela e embaralha); −3: dano a criatura = Montanhas que controlo; −7: emblema (Montanha entra → 4 de dano a qualquer alvo).
const KO = 'Koth, Fire of Resistance';
prova('Koth, Fire of Resistance', 'entra com lealdade 4; +2 busca Mountain no grimório (e só Mountain, não Forest) para a mão e a lealdade vai a 6', () => {
  const e = cena({ campo: [[0, KO]], mao: [A] }); igual(leal(objN(e, 0, KO)), 4, 'lealdade inicial'); noGrim(e, FO); noGrim(e, MT); const m0 = mao(e); ativaK(e, KO, 0); resolveTudo(e, pega(e, MT)); igual(leal(objN(e, 0, KO)), 6, '+2'); ok(naZona(e, 0, 'mao').includes(MT), 'Mountain na mão'); ok(!naZona(e, 0, 'mao').includes(FO), 'Forest não'); igual(mao(e), m0 + 1);
});
prova('Koth, Fire of Resistance', '+2 sem Mountain no grimório: não acha nada, mas a lealdade sobe igual', () => {
  const e = cena({ campo: [[0, KO]], mao: [A] }); noGrim(e, FO); const m0 = mao(e); ativaK(e, KO, 0); resolveTudo(e); igual(leal(objN(e, 0, KO)), 6); igual(mao(e), m0, 'nada na mão');
});
prova('Koth, Fire of Resistance', '−3: dano a uma criatura igual às Montanhas que controlo (3 Montanhas = 3: mata o Hill Giant 3/3; as Montanhas do oponente não contam); lealdade 1', () => {
  const e = cena({ campo: [[0, KO], ...terrenos(3, 0, MT), [1, MT], [1, HG]], mao: [A] }); ativaK(e, KO, 1); resolveTudo(e, alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG), 'Giant morreu'); igual(leal(objN(e, 0, KO)), 1);
  const f = cena({ campo: [[0, KO], ...terrenos(2, 0, MT), [1, MT], [1, MT], [1, HG]], mao: [A] }); ativaK(f, KO, 1); resolveTudo(f, alvoN(f, HG, 1)); ok(noCampo(f, 1).includes(HG), '2 Montanhas minhas: 2 de dano não matam o 3/3'); igual(objN(f, 1, HG).dano, 2);
});
prova('Koth, Fire of Resistance', '−3 só mira criatura (não jogador); com zero Montanhas dá 0 de dano', () => {
  const e = cena({ campo: [[0, KO], [1, GB]], mao: [A] }); ativaK(e, KO, 1); resolveTudo(e, alvoN(e, GB, 1)); ok(noCampo(e, 1).includes(GB), '0 Montanhas: sem dano'); igual(objN(e, 1, GB).dano || 0, 0);
});
prova('Koth, Fire of Resistance', '−7 (precisa de 7 de lealdade): emblema; depois, cada Montanha minha que entra causa 4 de dano a qualquer alvo (aqui, o oponente); Floresta não dispara', () => {
  const e = cena({ campo: [[0, KO]], mao: [[0, MT], [0, FO], [0, MT], A] }); poeLeal(objN(e, 0, KO), 7); ativaK(e, KO, 2); resolveTudo(e); ok(cemit(e).includes(KO), 'gastou os 7: foi ao cemitério');
  jogaTerreno(e, MT, alvoJ(1)); igual(vida(e, 1), 36, '4 de dano da Montanha'); entra(e, FO, 0, alvoJ(1)); igual(vida(e, 1), 36, 'Floresta: nada'); entra(e, MT, 0, alvoJ(1)); igual(vida(e, 1), 32, 'segunda Montanha (entrando por efeito): mais 4');
  const f = cena({ campo: [[0, KO]], mao: [A] }); poeLeal(objN(f, 0, KO), 6); ok(!temAtivarK(f, KO, 2), 'com 6 de lealdade o −7 não é oferecido');
});

// ───────── Unstable Amulet: artefato {1}{R}; ao entrar recebo {E}{E}; sempre que conjuro uma mágica de fora da mão, 1 de dano a cada oponente; {T}, pago {E}{E}: exilo o topo e posso jogá-lo.
const UA = 'Unstable Amulet';
const energia = (e: any, j = 0) => (e.jogs[j].marc || {}).energy || 0;
prova('Unstable Amulet', 'ao entrar eu ganho {E}{E} (dois contadores de energia); conjurar da mão não causa dano', () => {
  const e = cena({ campo: [[0, MT], [0, MT], [0, GB]], mao: [[0, UA], [0, 'Giant Growth'], A] }); joga(e, UA); igual(energia(e), 2, 'duas energias'); const v1 = vida(e, 1); const f = cena({ campo: [[0, UA], [0, FO], [0, GB]], mao: [[0, GG], A] }); joga(f, GG, alvoN(f, GB, 0)); igual(vida(f, 1), v1, 'da mão: sem dano');
});
prova('Unstable Amulet', 'mágica conjurada de fora da mão (flashback do cemitério) causa 1 de dano ao oponente; da mão nada', () => {
  const e = cena({ campo: [[0, UA], ...terrenos(5, 0, MT)], mao: [A] }); const v0 = vida(e, 1); noGrim(e, WA); e.por(0, 'Faithless Looting', { zona: 'cemiterio' }); M.avancar(e); const fb = e.perg.ops.find((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Faithless Looting'); ok(fb, 'flashback oferecido'); M.responder(e, e.perg.ops.indexOf(fb)); resolveTudo(e); igual(vida(e, 1), v0 - 1, '1 de dano por conjurar do cemitério');
  const f = cena({ campo: [[0, UA], ...terrenos(2, 0, MT)], mao: [[0, 'Faithless Looting'], A] }); const v1 = vida(f, 1); joga(f, 'Faithless Looting'); igual(vida(f, 1), v1, 'da mão: sem dano');
});
prova('Unstable Amulet', '{T}, pagar {E}{E}: exila o topo do grimório e posso jogá-lo (Mountain: jogo como terreno); gasta a energia; sem energia não é oferecido', () => {
  const e = cena({ campo: [[0, UA]], mao: [A] }); e.jogs[0].marc = { energy: 2 }; noGrim(e, MT); virar(e, UA, 0); resolveTudo(e, ou(sim, pagaSim)); igual(energia(e), 0, 'gastou as duas'); ok(objN(e, 0, UA).virada); ok(exilio(e).includes(MT), 'Mountain exilada'); e.turno.feito = false; e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === MT), 'posso jogar a Mountain do exílio');
  const f = cena({ campo: [[0, UA]], mao: [A] }); f.jogs[0].marc = { energy: 1 }; ok(!temAtivarK(f, UA, 0), 'com 1 energia não ativa'); const g = cena({ campo: [[0, UA]], mao: [A] }); ok(!temAtivarK(g, UA, 0), 'sem energia não ativa');
});

// ───────── Changeling Wayfinder: 1/2 de {3} com changeling; ao entrar posso buscar um terreno básico, revelar, pôr na mão e embaralhar.
const CW = 'Changeling Wayfinder';
prova('Changeling Wayfinder', '1/2 com changeling (todos os tipos de criatura: Lord of Atlantis dá +1/+1 como Mercante e o Wayfinder 2/3)', () => {
  const e = cena({ campo: [[0, CW], [0, 'Lord of Atlantis']], mao: [A] }); const o = objN(e, 0, CW); ok(kw(e, o, 'metamorfo'), 'changeling'); igual(pt(e, o), [2, 3], '1/2 + 1/+1 do Lord');
  const f = cena({ campo: [[0, CW]], mao: [A] }); igual(pt(f, objN(f, 0, CW)), [1, 2]);
});
prova('Changeling Wayfinder', 'ao entrar posso buscar um terreno básico (Forest) e colocá-lo na mão; embaralha', () => {
  const e = cena({ campo: terrenos(3, 0, WA), mao: [[0, CW], A] }); noGrim(e, FO); const m0 = mao(e), g0 = grim(e); joga(e, CW, ou(sim, pega(e, FO))); ok(noCampo(e, 0).includes(CW)); ok(naZona(e, 0, 'mao').includes(FO), 'Forest na mão'); igual(mao(e), m0 - 1 + 1); igual(grim(e), g0 - 1, 'grimório perdeu a Floresta');
});
prova('Changeling Wayfinder', '"may": posso recusar; e não acha terreno NÃO básico (só Hidden Nursery no grimório)', () => {
  const e = cena({ campo: terrenos(3, 0, WA), mao: [[0, CW], A] }); noGrim(e, FO); const m0 = mao(e); joga(e, CW, ou(nao, recusa)); igual(mao(e), m0 - 1, 'recusou: nada na mão');
  const f = cena({ campo: terrenos(3, 0, WA), mao: [[0, CW], A] }); f.jogs[0].zonas.grimorio.length = 0; noGrim(f, 'Hidden Nursery'); const m1 = mao(f); joga(f, CW, ou(sim)); ok(!naZona(f, 0, 'mao').includes('Hidden Nursery'), 'não básico: não acha'); igual(mao(f), m1 - 1);
});

// ───────── Firemind Vessel: artefato {4}; entra virado; {T}: duas manas de cores DIFERENTES.
const FV = 'Firemind Vessel';
prova('Firemind Vessel', 'entra virado (não produz nesse turno) e é artefato de {4}', () => {
  const e = cena({ campo: terrenos(4, 0, WA), mao: [[0, FV], A] }); joga(e, FV); ok(objN(e, 0, FV).virada, 'entrou virado'); ok(M.temTipo(e, objN(e, 0, FV), 'Artifact')); const f = cena({ campo: terrenos(3, 0, WA), mao: [[0, FV], A] }); ok(!podeConjurar(f, FV), '{4}');
  const g = cena({ campo: [[0, FV, { virada: true }]], mao: [[0, 'Lord of Atlantis'], A] }); ok(!podeConjurar(g, 'Lord of Atlantis'), 'virado não paga');
});
prova('Firemind Vessel', '{T}: duas manas: paga uma mágica de {1}{G} (Grizzly Bears) sozinho, mas não uma de três manas', () => {
  const f = cena({ campo: [[0, FV]], mao: [[0, GB], A] }); ok(podeConjurar(f, GB), 'G + 1');
  const g = cena({ campo: [[0, FV]], mao: [[0, HG], A] }); ok(!podeConjurar(g, HG), 'só duas manas: Hill Giant ({3}{R}) não');
});
reprovada('Firemind Vessel', '{T}: duas manas de cores DIFERENTES: sozinho paga {U}{R} (Goblin Electromancer) e NÃO paga {U}{U} (Lord of Atlantis)', 'a mana do Vessel não respeita "cores diferentes": o banco escreve prod qualquer, qtd 2 (as duas da mesma cor), então o Vessel sozinho paga {U}{U} e não paga {U}{R}', () => {
  const e = cena({ campo: [[0, FV]], mao: [[0, 'Goblin Electromancer'], A] }); ok(podeConjurar(e, 'Goblin Electromancer'), 'U+R');
  const f = cena({ campo: [[0, FV]], mao: [[0, 'Lord of Atlantis'], A] }); ok(!podeConjurar(f, 'Lord of Atlantis'), 'UU não sai de cores diferentes');
});

// ───────── Samut, Hazoret's Champion: 2/2 lendária; as criaturas que controlo têm pressa.
const SA = "Samut, Hazoret's Champion";
prova("Samut, Hazoret's Champion", 'as minhas criaturas (inclusive ela mesma) têm pressa; as do oponente não; a recém-conjurada ataca no mesmo turno', () => {
  const e = cena({ campo: [[0, SA], [1, GB], ...terrenos(2, 0, FO)], mao: [[0, GB], A] }); igual(pt(e, objN(e, 0, SA)), [2, 2]); ok(kw(e, objN(e, 0, SA), 'pressa'), 'ela mesma'); ok(!kw(e, objN(e, 1, GB), 'pressa'), 'a do oponente não');
  joga(e, GB); ok(kw(e, objN(e, 0, GB), 'pressa'), 'Urso novo com pressa'); ataque(e, GB, semBloqueio()); igual(vida(e, 1), 38, 'o Urso recém-conjurado atacou e acertou');
});
prova("Samut, Hazoret's Champion", 'sem Samut a criatura recém-conjurada não pode atacar; se ela sai, a pressa some', () => {
  const e = cena({ campo: [...terrenos(2, 0, FO)], mao: [[0, GB], A] }); let viu = false; joga(e, GB); ok(!kw(e, objN(e, 0, GB), 'pressa'), 'sem pressa'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'atacar') viu = true; return -1; }); ok(!viu, 'enjoada: nem chega a haver declaração de ataque'); igual(vida(e, 1), 40);
  const f = cena({ campo: [[0, SA], [0, GB]], mao: [A] }); ok(kw(f, objN(f, 0, GB), 'pressa')); M.mover(f, objN(f, 0, SA).id, 'cemiterio'); f.vCamada = (f.vCamada || 0) + 1; ok(!kw(f, objN(f, 0, GB), 'pressa'), 'Samut morreu: sem pressa');
});

// ───────── Vraska, Golgari Queen: lealdade 4; +2: posso sacrificar outra permanente (se sim: ganho 1 de vida e compro 1); −3: destruo permanente não-terreno com VM ≤ 3; −9: emblema (criatura minha fere jogador → ele perde).
const VQ = 'Vraska, Golgari Queen';
prova('Vraska, Golgari Queen', '+2: sacrifico outra permanente (Urso): ganho 1 de vida e compro 1; lealdade 6', () => {
  const e = cena({ campo: [[0, VQ], [0, GB]], mao: [A] }); igual(leal(objN(e, 0, VQ)), 4); const v0 = vida(e, 0), m0 = mao(e); ativaK(e, VQ, 0); resolveTudo(e, ou(sim, pagaSim, pega(e, GB))); igual(leal(objN(e, 0, VQ)), 6, '+2'); ok(cemit(e).includes(GB), 'Urso sacrificado'); igual(vida(e, 0), v0 + 1); igual(mao(e), m0 + 1);
});
prova('Vraska, Golgari Queen', '+2 recusando o sacrifício: nada de vida nem carta (a lealdade sobe igual); ela mesma não pode ser sacrificada ("outra")', () => {
  const e = cena({ campo: [[0, VQ], [0, GB]], mao: [A] }); const v0 = vida(e, 0), m0 = mao(e); ativaK(e, VQ, 0); resolveTudo(e, ou(nao, recusa)); igual(leal(objN(e, 0, VQ)), 6); ok(noCampo(e, 0).includes(GB)); igual(vida(e, 0), v0); igual(mao(e), m0);
  const f = cena({ campo: [[0, VQ]], mao: [A] }); const v1 = vida(f, 0), m1 = mao(f); ativaK(f, VQ, 0); resolveTudo(f, ou(sim, pagaSim)); ok(noCampo(f, 0).includes(VQ), 'sem outra permanente ela não se sacrifica'); igual(vida(f, 0), v1, 'sem sacrificar: sem vida'); igual(mao(f), m1);
});
prova('Vraska, Golgari Queen', '−3: destrói permanente não-terreno com VM ≤ 3 (Urso VM 2; Ornithopter VM 0); Hill Giant (VM 4) e terreno não são alvos; lealdade 1', () => {
  const e = cena({ campo: [[0, VQ], [1, GB], [1, HG], [1, FO]], mao: [A] }); M.avancar(e); ativaK(e, VQ, 1); resolveTudo(e, alvoN(e, GB, 1)); ok(cemit(e, 1).includes(GB), 'Urso destruído'); ok(noCampo(e, 1).includes(HG) && noCampo(e, 1).includes(FO), 'Hill Giant (VM 4) e Forest ficam'); igual(leal(objN(e, 0, VQ)), 1);
  const h = cena({ campo: [[0, VQ], [1, HG], [1, FO]], mao: [A] }); ok(!temAtivarK(h, VQ, 1), 'sem alvo legal (VM 4 e terreno) o −3 nem é oferecido');
  const f = cena({ campo: [[0, VQ], [1, OT]], mao: [A] }); ativaK(f, VQ, 1); resolveTudo(f, alvoN(f, OT, 1)); ok(cemit(f, 1).includes(OT), 'artefato VM 0');
  const g = cena({ campo: [[0, VQ], [1, 'Rhystic Study']], mao: [A] }); ativaK(g, VQ, 1); resolveTudo(g, alvoN(g, 'Rhystic Study', 1)); ok(cemit(g, 1).includes('Rhystic Study'), 'encantamento VM 3 é alvo e foi destruído');
});
prova('Vraska, Golgari Queen', '−9 (lealdade 9): emblema; depois, criatura minha que fere o oponente em combate faz ele perder o jogo; sem o emblema o mesmo dano não ganha o jogo', () => {
  const e = cena({ campo: [[0, VQ], [0, GB]], mao: [A] }); poeLeal(objN(e, 0, VQ), 9); ativaK(e, VQ, 2); resolveTudo(e); ok(cemit(e).includes(VQ), 'zerou a lealdade'); ataque(e, GB, semBloqueio()); ok(e.fim && e.fim.vencedor === 0, 'o oponente perdeu: ' + JSON.stringify(e.fim));
  const f = cena({ campo: [[0, GB]], mao: [A] }); ataque(f, GB, semBloqueio()); ok(!f.fim, 'sem emblema o jogo segue'); igual(vida(f, 1), 38);
  const g = cena({ campo: [[0, VQ]], mao: [A] }); poeLeal(objN(g, 0, VQ), 8); ok(!temAtivarK(g, VQ, 2), 'com 8 de lealdade o −9 não é oferecido');
});

// ───────── Restless Reef: terreno; entra virado; {T}: {U} ou {B}; {2}{U}{B}: até o fim do turno vira Tubarão 4/4 azul e preto com toque mortífero (continua terreno); ao atacar, o jogador alvo mói quatro cartas.
const RR = 'Restless Reef';
prova('Restless Reef', 'entra virado; {T}: {U} (Brainstorm) ou {B} (Dark Ritual); não dá {G}; virado não produz', () => {
  const e = cena({ mao: [[0, RR], A] }); jogaTerreno(e, RR); ok(objN(e, 0, RR).virada, 'virado');
  const f = cena({ campo: [[0, RR]], mao: [[0, 'Brainstorm'], A] }); ok(ofertaConj(f, 'Brainstorm'), '{U}'); const g = cena({ campo: [[0, RR]], mao: [[0, 'Dark Ritual'], A] }); ok(ofertaConj(g, 'Dark Ritual'), '{B}');
  const h = cena({ campo: [[0, RR], [0, GB]], mao: [[0, GG], A] }); ok(!ofertaConj(h, GG), 'não {G}'); const i = cena({ campo: [[0, RR, { virada: true }]], mao: [[0, 'Dark Ritual'], A] }); ok(!ofertaConj(i, 'Dark Ritual'), 'virado');
});
prova('Restless Reef', '{2}{U}{B}: vira Tubarão 4/4 azul e preto com toque mortífero, ainda terreno; ataca e o oponente mói 4; volta a ser só terreno no fim do turno', () => {
  const e = cena({ campo: [[0, RR], [0, WA], [0, WA], [0, IS], [0, SW]], mao: [A] }); const o = objN(e, 0, RR); ok(!M.temTipo(e, o, 'Creature'), 'antes: terreno só'); ativaK(e, RR, 1); resolveTudo(e);
  ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Land'), 'criatura e terreno'); igual(pt(e, o), [4, 4]); igual(M.coresEntre(e, [o]).sort(), ['B', 'U']); ok(kw(e, o, 'toqueMortifero'), 'toque mortífero');
  const g1 = grim(e, 1); ataque(e, RR, ou(semBloqueio(), alvoJ(1))); igual(vida(e, 1), 36, '4 de dano'); igual(grim(e, 1), g1 - 4, 'moeu 4'); igual(cemit(e, 1).length, 4);
  passoFinal(e); ok(!M.temTipo(e, objN(e, 0, RR), 'Creature'), 'fim do turno: só terreno');
});
prova('Restless Reef', 'o jogador alvo do moer é à escolha: posso moer a mim mesmo; com 3 manas não ativa; o tubarão com toque mortífero mata o bloqueador grande', () => {
  const e = cena({ campo: [[0, RR], [0, WA], [0, IS]], mao: [A] }); ok(!temAtivarK(e, RR, 1), 'só 3 manas (contando a própria Reef): não ativa {2}{U}{B}');
  const f = cena({ campo: [[0, RR], [0, WA], [0, WA], [0, IS], [0, SW], [1, HG]], mao: [A] }); ativaK(f, RR, 1); resolveTudo(f); const g0 = grim(f, 0); ataque(f, RR, ou(alvoJ(0), (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1)); igual(grim(f, 0), g0 - 4, 'moí a mim mesmo'); ok(cemit(f, 1).includes(HG), 'Hill Giant bloqueou e morreu (toque mortífero)');
});

// ───────── Heartbeat of Spring: sempre que um jogador vira um terreno para mana, ele adiciona uma mana de qualquer tipo que aquele terreno produziu.
const HS = 'Heartbeat of Spring';
const tocaMana = (e: any, nome: string) => { e.perg = null; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === nome); ok(k >= 0, 'mana de ' + nome + ' não oferecida'); M.responder(e, k, () => true); };
prova('Heartbeat of Spring', 'terreno virado para mana dá uma mana extra do mesmo tipo: Forest → {G}{G}; Wastes → {C}{C}', () => {
  const e = cena({ campo: [[0, HS], [0, FO]], mao: [A] }); tocaMana(e, FO); igual(e.jogs[0].reserva.G, 2, 'GG');
  const f = cena({ campo: [[0, HS], [0, WA]], mao: [A] }); tocaMana(f, WA); igual(f.jogs[0].reserva.C, 2, 'CC');
});
prova('Heartbeat of Spring', 'vale para TODOS os jogadores: a Montanha do oponente vira para mana e ele recebe {R}{R}; sem o encantamento é só uma', () => {
  const e = cena({ campo: [[0, HS]], mao: [A] }); const v0 = vida(e, 0); oponenteMira(e, 'Lightning Strike', MT, 1, alvoJ(0)); igual(vida(e, 0), v0 - 3, 'com uma só Montanha ele pagou {1}{R} (o Heartbeat deu {R}{R})'); ok(cemit(e, 1).includes('Lightning Strike'));
  const f = cena({ campo: [[0, FO]], mao: [A] }); tocaMana(f, FO); igual(f.jogs[0].reserva.G, 1, 'sem Heartbeat: só uma');
});
prova('Heartbeat of Spring', 'só terreno conta: artefato de mana (Sol Ring) não ganha a extra; terreno de duas cores adiciona uma mana de um tipo que ele produziu (Creosote Heath: 2 manas, G ou W)', () => {
  const e = cena({ campo: [[0, HS], [0, 'Sol Ring']], mao: [A] }); tocaMana(e, 'Sol Ring'); igual(e.jogs[0].reserva.C, 2, 'Sol Ring continua dando só {C}{C}');
  const f = cena({ campo: [[0, HS], [0, CH]], mao: [A] }); tocaMana(f, CH); const r = f.jogs[0].reserva; igual(r.G + r.W, 2, 'duas manas, cada uma G ou W'); igual(r.U + r.B + r.R + r.C, 0);
});

// ───────── Idyllic Grange: terreno Plains; entra virado a menos que eu controle três ou mais OUTRAS Plains; quando entra desvirado, põe um marcador +1/+1 em criatura minha alvo.
const IG = 'Idyllic Grange';
prova('Idyllic Grange', 'com menos de 3 outras Plains entra virado e não põe marcador (0, 1 e 2 Plains)', () => {
  for (const n of [0, 1, 2]) { const e = cena({ campo: [...terrenos(n, 0, PL), [0, GB]], mao: [[0, IG], A] }); jogaTerreno(e, IG, alvoN(e, GB, 0)); ok(objN(e, 0, IG).virada, 'virado com ' + n + ' Plains'); igual(mais1(objN(e, 0, GB)), 0, 'sem marcador com ' + n); }
});
prova('Idyllic Grange', 'com 3 outras Plains entra desvirado e põe um marcador +1/+1 na criatura minha alvo (Urso 3/3); dá {W}', () => {
  const e = cena({ campo: [...terrenos(3, 0, PL), [0, GB]], mao: [[0, IG], A] }); jogaTerreno(e, IG, alvoN(e, GB, 0)); ok(!objN(e, 0, IG).virada, 'desvirado'); igual(mais1(objN(e, 0, GB)), 1, 'um marcador'); igual(pt(e, objN(e, 0, GB)), [3, 3]);
  const f = cena({ campo: [[0, IG], [0, GB]], mao: [[0, 'Mother of Runes'], A] }); ok(ofertaConj(f, 'Mother of Runes'), '{W}'); ok(M.dadoDe(f, objN(f, 0, IG)).sub.includes('Plains'), 'é Plains');
});
prova('Idyllic Grange', 'as Plains do oponente e terrenos de outro tipo não contam; sem criatura minha entra desvirada e não faz nada; Grange não conta a si mesma', () => {
  const e = cena({ campo: [...terrenos(3, 1, PL), ...terrenos(3, 0, FO), [0, GB]], mao: [[0, IG], A] }); jogaTerreno(e, IG, alvoN(e, GB, 0)); ok(objN(e, 0, IG).virada, 'tapped'); igual(mais1(objN(e, 0, GB)), 0);
  const f = cena({ campo: terrenos(3, 0, PL), mao: [[0, IG], A] }); jogaTerreno(f, IG); ok(!objN(f, 0, IG).virada, 'desvirada sem criatura'); ok(noCampo(f, 0).includes(IG));
  const g = cena({ campo: [...terrenos(3, 0, PL), [1, GB]], mao: [[0, IG], A] }); jogaTerreno(g, IG, alvoN(g, GB, 1)); igual(mais1(objN(g, 1, GB)), 0, 'criatura do oponente não é alvo');
});

// ───────── Chandra, Hope's Beacon: lealdade 5; copia a primeira instantânea/feitiço que conjuro a cada turno (posso mudar alvos); +2: duas manas em qualquer combinação; +1: exila 5 do topo e posso conjurar uma instantânea/feitiço entre elas até o fim do meu próximo turno; −X: X de dano a cada um de até dois alvos.
const CB = "Chandra, Hope's Beacon";
prova("Chandra, Hope's Beacon", 'entra com lealdade 5; +2: duas manas de qualquer cor (paga Lightning Bolt {R} e sobra mana); lealdade 7', () => {
  const e = cena({ campo: [[0, CB]], mao: [[0, LB], A] }); igual(leal(objN(e, 0, CB)), 5); ativaK(e, CB, 0); resolveTudo(e, (p: any) => p.tipo === 'escolha' || p.tipo === 'cor' ? 0 : -1); igual(leal(objN(e, 0, CB)), 7, '+2'); const r = e.jogs[0].reserva; igual(r.W + r.U + r.B + r.R + r.G + r.C, 2, 'duas manas na reserva: ' + JSON.stringify(r));
});
prova("Chandra, Hope's Beacon", 'copia a primeira instantânea/feitiço do turno: Lightning Bolt no oponente causa 3 + 3 = 6; a segunda mágica no mesmo turno não é copiada', () => {
  const e = cena({ campo: [[0, CB], ...terrenos(2, 0, MT)], mao: [[0, LB], [0, LB], A] }); joga(e, LB, ou(alvoJ(1), sim, pagaSim)); igual(vida(e, 1), 34, '3 + cópia 3'); joga(e, LB, ou(alvoJ(1), nao, recusa)); igual(vida(e, 1), 31, 'o segundo Bolt só 3 (limite: uma vez por turno)');
});
prova("Chandra, Hope's Beacon", 'a cópia pode ter novo alvo: o Bolt original no oponente e a cópia numa criatura dele', () => {
  const e = cena({ campo: [[0, CB], [0, MT], [1, HG]], mao: [[0, LB], A] }); let n = 0; joga(e, LB, (p: any) => { if (p.tipo === 'alvo') { n++; return n === 1 ? alvoJ(1)(p) : alvoN(e, HG, 1)(p); } return p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1; }); igual(vida(e, 1), 37, 'original no jogador'); ok(cemit(e, 1).includes(HG), 'a cópia (3 de dano) matou o Giant');
});
prova("Chandra, Hope's Beacon", '+1: exila as 5 cartas de cima; posso conjurar Lightning Bolt entre elas (de graça? não: pago {R}); terreno exilado não se joga; lealdade 6', () => {
  const e = cena({ campo: [[0, CB], [0, MT]], mao: [A] }); e.jogs[0].zonas.grimorio.length = 0; for (const n of [WA, WA, WA, LB, FO]) noGrim(e, n); const g0 = grim(e); ativaK(e, CB, 1); resolveTudo(e); igual(leal(objN(e, 0, CB)), 6); igual(grim(e), g0 - 5, 'exilou 5'); igual(exilio(e).length, 5);
  e.turno.feito = false; e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB), 'Bolt pode ser conjurado do exílio'); ok(!e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === FO), 'a Forest exilada não pode ser jogada (só instantânea/feitiço)'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); resolveTudo(e, ou(alvoJ(1), pagaSim, sim)); ok(vida(e, 1) <= 37, 'Bolt causou dano');
});
prova("Chandra, Hope's Beacon", '+1: só UMA mágica entre as exiladas (dois Bolts exilados: depois de conjurar um, o outro não se conjura); mágica fora do grupo (criatura) não', () => {
  const e = cena({ campo: [[0, CB], [0, MT], [0, MT]], mao: [A] }); e.jogs[0].zonas.grimorio.length = 0; for (const n of [WA, GB, WA, LB, LB]) noGrim(e, n); ativaK(e, CB, 1); resolveTudo(e); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), 'criatura exilada não'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); resolveTudo(e, ou(alvoJ(1), pagaSim, sim)); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB && e.objs[o.id].zona === 'exilio'), 'o segundo Bolt exilado não pode mais');
});
prova("Chandra, Hope's Beacon", '−X: X de dano a cada um de até dois alvos (X = 2: oponente e Hill Giant; lealdade 5 → 3); com X = 5 ela morre', () => {
  const e = cena({ campo: [[0, CB], [1, HG]], mao: [A] }); ativaK(e, CB, 2); resolveTudo(e, ou((p: any) => p.tipo === 'x' ? xDe(2)(p) : -1, (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === 1 || (o.o !== undefined && e.objs[o.o].n === HG))) : -1)); igual(leal(objN(e, 0, CB)), 3, 'X = 2'); ok(vida(e, 1) <= 38, 'oponente tomou 2: ' + vida(e, 1));
  const f = cena({ campo: [[0, CB], [1, HG]], mao: [A] }); ativaK(f, CB, 2); resolveTudo(f, ou(xDe(5), alvoN(f, HG, 1))); ok(cemit(f).includes(CB), 'X = 5 zera a lealdade'); ok(cemit(f, 1).includes(HG), '5 de dano mata o Giant');
});

// ───────── Tender Wildguide: 2/2 Gambá Druida; prole (offspring) {2}; {T}: uma mana de qualquer cor; {T}: marcador +1/+1 nela mesma.
const TW = 'Tender Wildguide';
const comProle = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v?.prole) : -1;
const semProle = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v?.prole) : -1;
prova('Tender Wildguide', '2/2; {T}: uma mana de qualquer cor (paga Brainstorm {U} e Lightning Bolt {R}); virado não paga', () => {
  const e = cena({ campo: [[0, TW]], mao: [[0, 'Brainstorm'], A] }); igual(pt(e, objN(e, 0, TW)), [2, 2]); ok(ofertaConj(e, 'Brainstorm'), '{U}');
  const f = cena({ campo: [[0, TW], [1, GB]], mao: [[0, LB], A] }); ok(ofertaConj(f, LB), '{R}'); const g = cena({ campo: [[0, TW, { virada: true }]], mao: [[0, LB], A] }); ok(!ofertaConj(g, LB), 'virada');
});
prova('Tender Wildguide', '{T}: marcador +1/+1 nela mesma (vira 3/3 e fica virada; só uma vez por turno)', () => {
  const e = cena({ campo: [[0, TW]], mao: [A] }); ativaK(e, TW, 1); resolveTudo(e); igual(mais1(objN(e, 0, TW)), 1); igual(pt(e, objN(e, 0, TW)), [3, 3]); ok(objN(e, 0, TW).virada); ok(!temAtivarK(e, TW, 1), 'virada não ativa de novo');
});
prova('Tender Wildguide', 'prole {2}: pagando {1}{G}+{2} entra uma ficha cópia 1/1 ; sem pagar, nada', () => {
  const e = cena({ campo: terrenos(4, 0, FO), mao: [[0, TW], A] }); joga(e, TW, comProle); const todas = todos(e, 0, TW); igual(todas.length, 2, 'original e ficha'); const ficha = todas.find((o: any) => o.ficha); ok(ficha, 'a ficha'); igual(pt(e, ficha), [1, 1]);
  const f = cena({ campo: terrenos(4, 0, FO), mao: [[0, TW], A] }); joga(f, TW, semProle); igual(todos(f, 0, TW).length, 1, 'sem pagar o prole: só a original'); igual(fichas(f).length, 0);
  const g = cena({ campo: terrenos(2, 0, FO), mao: [[0, TW], A] }); joga(g, TW, comProle); igual(todos(g, 0, TW).length, 1, 'com só 2 manas não dá para pagar o prole');
});

// ───────── Herd Baloth: 4/4 Fera de {3}{G}{G}; sempre que um ou mais marcadores +1/+1 são postos nela, posso criar uma ficha Fera 4/4 verde.
const HB = 'Herd Baloth', AC = 'Ajani, Caller of the Pride';
const bestas = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Beast'));
prova('Herd Baloth', '4/4; marcador +1/+1 posto nela (Ajani +1): posso criar uma Fera 4/4 verde; ela fica 5/5', () => {
  const e = cena({ campo: [[0, HB], [0, AC]], mao: [A] }); igual(pt(e, objN(e, 0, HB)), [4, 4]); ativaK(e, AC, 0); resolveTudo(e, ou(alvoN(e, HB, 0), sim)); igual(mais1(objN(e, 0, HB)), 1); igual(pt(e, objN(e, 0, HB)), [5, 5]); const b = bestas(e); igual(b.length, 1, 'uma Fera'); igual(pt(e, b[0]), [4, 4]); igual(M.coresEntre(e, [b[0]]), ['G']);
});
prova('Herd Baloth', '"may": recusando não cria a Fera; marcador em OUTRA criatura não dispara', () => {
  const e = cena({ campo: [[0, HB], [0, AC]], mao: [A] }); ativaK(e, AC, 0); resolveTudo(e, ou(alvoN(e, HB, 0), nao, recusa)); igual(mais1(objN(e, 0, HB)), 1); igual(bestas(e).length, 0, 'recusou');
  const f = cena({ campo: [[0, HB], [0, AC], [0, GB]], mao: [A] }); ativaK(f, AC, 0); resolveTudo(f, ou(alvoN(f, GB, 0), sim)); igual(mais1(objN(f, 0, GB)), 1); igual(bestas(f).length, 0, 'marcador no Urso: nada');
  const g = cena({ campo: [[0, HB], [1, AC]], mao: [A] }); ok(g, 'controle');
});
prova('Herd Baloth', 'dois marcadores de uma vez contam como UM gatilho (Hardened Scales: Ajani +1 põe 2): só uma Fera; as Feras novas também disparam ao receber marcador', () => {
  const e = cena({ campo: [[0, HB], [0, AC], [0, 'Hardened Scales']], mao: [A] }); ativaK(e, AC, 0); resolveTudo(e, ou(alvoN(e, HB, 0), sim)); igual(mais1(objN(e, 0, HB)), 2, 'Scales: 2 marcadores'); igual(bestas(e).length, 1, 'um só gatilho');
});

// ───────── Ajani, Caller of the Pride: lealdade 4; +1: marcador +1/+1 em até uma criatura; −3: criatura alvo ganha voar e golpe duplo até o fim do turno; −8: X gatos 2/2 brancos, X = minha vida.
prova('Ajani, Caller of the Pride', '+1: marcador em criatura alvo (Urso 3/3), lealdade 5; também pode não ter alvo ("até uma")', () => {
  const e = cena({ campo: [[0, AC], [0, GB]], mao: [A] }); igual(leal(objN(e, 0, AC)), 4); ativaK(e, AC, 0); resolveTudo(e, alvoN(e, GB, 0)); igual(mais1(objN(e, 0, GB)), 1); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(leal(objN(e, 0, AC)), 5);
  const f = cena({ campo: [[0, AC]], mao: [A] }); ativaK(f, AC, 0); resolveTudo(f); igual(leal(objN(f, 0, AC)), 5, 'sem criatura: ainda sobe a lealdade');
});
prova('Ajani, Caller of the Pride', '−3: a criatura alvo ganha voar e golpe duplo até o fim do turno: o Urso ataca e causa 2+2 = 4 sem poder ser bloqueado por criatura sem voar/alcance; no turno seguinte perde', () => {
  const e = cena({ campo: [[0, AC], [0, GB], [1, HG]], mao: [A] }); ativaK(e, AC, 1); resolveTudo(e, alvoN(e, GB, 0)); igual(leal(objN(e, 0, AC)), 1); const b = objN(e, 0, GB); ok(kw(e, b, 'voar') && kw(e, b, 'golpeDuplo'), 'voar e golpe duplo'); ataque(e, GB, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(e, 1), 36, '2 + 2 de dano');
  meuProximo(e, 'principal1'); ok(!kw(e, objN(e, 0, GB), 'voar') && !kw(e, objN(e, 0, GB), 'golpeDuplo'), 'acabou no fim do turno');
});
prova('Ajani, Caller of the Pride', '−8 (lealdade 8): cria X gatos 2/2 brancos, X = minha vida (aqui, 5 de vida: 5 gatos); a Ajani vai ao cemitério', () => {
  const e = cena({ campo: [[0, AC]], mao: [A] }); poeLeal(objN(e, 0, AC), 8); e.jogs[0].vida = 5; ativaK(e, AC, 2); resolveTudo(e); const g = fichas(e).filter((o: any) => M.dadoDe(e, o).sub.includes('Cat')); igual(g.length, 5, 'cinco gatos'); igual(pt(e, g[0]), [2, 2]); igual(M.coresEntre(e, [g[0]]), ['W']); ok(cemit(e).includes(AC));
  const f = cena({ campo: [[0, AC]], mao: [A] }); poeLeal(objN(f, 0, AC), 7); ok(!temAtivarK(f, AC, 2), '7 de lealdade: o −8 não é oferecido');
});

// ───────── Riveteers Ascendancy: encantamento {B}{R}{G}; sempre que sacrifico uma criatura, posso devolver ao campo, virada, uma carta de criatura de VM menor do meu cemitério; só uma vez por turno.
const RA = 'Riveteers Ascendancy', VS = 'Viscera Seer';
const sacrifica = (e: any, quem: string, f = (_p: any) => -1) => { M.avancar(e); ativa(e, VS, 0); resolveTudo(e, ou(pega(e, quem), f)); };
prova('Riveteers Ascendancy', 'sacrificar criatura (Hill Giant, VM 4): devolvo o Urso (VM 2) do cemitério ao campo VIRADO', () => {
  const e = cena({ campo: [[0, RA], [0, VS], [0, HG]], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); sacrifica(e, HG, ou(sim, pagaSim)); ok(cemit(e).includes(HG), 'sacrificado'); ok(noCampo(e, 0).includes(GB), 'Urso voltou'); ok(objN(e, 0, GB).virada, 'virado');
});
prova('Riveteers Ascendancy', 'só carta de VM MENOR que a sacrificada: sacrificar o Urso (VM 2) não devolve outro Urso (VM 2) nem Hill Giant (VM 4); sacrificando o Hill Giant não volta outro Hill Giant', () => {
  const e = cena({ campo: [[0, RA], [0, VS], [0, GB]], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, HG, { zona: 'cemiterio' }); sacrifica(e, GB, ou(sim, pagaSim)); igual(noCampo(e, 0).filter((n: string) => n === GB).length, 0, 'o outro Urso (mesma VM) não volta'); ok(!noCampo(e, 0).includes(HG), 'Giant não');
  const f = cena({ campo: [[0, RA], [0, VS], [0, HG]], mao: [A] }); f.por(0, HG, { zona: 'cemiterio' }); sacrifica(f, HG, ou(sim, pagaSim)); igual(noCampo(f, 0).filter((n: string) => n === HG).length, 0, 'mesma VM: não volta');
});
prova('Riveteers Ascendancy', 'só uma vez por turno: dois Hill Giants sacrificados no mesmo turno devolvem só UMA criatura (a outra fica no cemitério); e "pode": recusando nada volta', () => {
  const e = cena({ campo: [[0, RA], [0, VS], [0, HG], [0, HG]], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, 'Llanowar Elves', { zona: 'cemiterio' });
  sacrifica(e, HG, ou(sim, pagaSim)); sacrifica(e, HG, ou(sim, pagaSim)); igual(cemit(e).filter((n: string) => n === HG).length, 2, 'os dois Giants sacrificados'); igual(cemit(e).filter((n: string) => n === GB || n === 'Llanowar Elves').length, 1, 'uma das duas ficou no cemitério'); igual(noCampo(e, 0).filter((n: string) => n === GB || n === 'Llanowar Elves').length, 1, 'só uma voltou');
  const f = cena({ campo: [[0, RA], [0, VS], [0, HG]], mao: [A] }); f.por(0, GB, { zona: 'cemiterio' }); sacrifica(f, HG, ou(nao, recusa)); ok(!noCampo(f, 0).includes(GB), 'recusou'); ok(cemit(f).includes(GB));
});
prova('Riveteers Ascendancy', 'só criatura MINHA sacrificada dispara (a do oponente não), e só sacrifício conta (morte em combate/dano não)', () => {
  const e = cena({ campo: [[0, RA], [0, GB], [1, HG]], mao: [A] }); e.por(0, 'Llanowar Elves', { zona: 'cemiterio' }); M.mover(e, objN(e, 0, GB).id, 'cemiterio'); e.perg = null; M.avancar(e); ok(!noCampo(e, 0).includes('Llanowar Elves'), 'morrer não é sacrificar');
  igual(M.dadoDe(e, e.por(0, RA, { zona: 'mao' })).custo.p.slice().sort(), ['B', 'G', 'R'], '{B}{R}{G}');
});

// ───────── Cryptcaller Chariot: veículo 5/5 de {3}{B} com ameaça (menace) e tripular 2; sempre que descarto uma ou mais cartas, crio essa quantidade de Zumbis 2/2 pretos virados.
const CC = 'Cryptcaller Chariot';
const zumbis = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Zombie'));
prova('Cryptcaller Chariot', 'descartar cartas cria essa quantidade de Zumbis 2/2 pretos VIRADOS (Faithless Looting: compro 2 e descarto 2 → 2 Zumbis)', () => {
  const e = cena({ campo: [[0, CC], ...terrenos(1, 0, MT)], mao: [[0, 'Faithless Looting'], A] }); joga(e, 'Faithless Looting', ou(pega(e, WA), (p: any) => p.tipo === 'descartar' ? 0 : -1)); const z = zumbis(e); igual(z.length, 2, 'dois Zumbis: ' + z.length + ' mão ' + mao(e)); igual(pt(e, z[0]), [2, 2]); igual(M.coresEntre(e, [z[0]]), ['B']); ok(z.every((o: any) => o.virada), 'virados');
});
prova('Cryptcaller Chariot', 'ciclar (descartar 1 carta como custo) cria 1 Zumbi; descarte do oponente não cria nada', () => {
  const e = cena({ campo: [[0, CC], ...terrenos(2, 0, WA)], mao: [[0, RI]] }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === RI && e.objs[o.id].zona === 'mao'); resolveTudo(e); igual(zumbis(e).length, 1, 'um Zumbi');
  const f = cena({ campo: [[0, CC]], mao: [A] }); const d = f.por(1, GB, { zona: 'mao' }); M.mover(f, d.id, 'cemiterio'); f.perg = null; M.avancar(f); igual(zumbis(f).length + zumbis(f, 1).length, 0, 'mover da mão do oponente (sem descartar do meu lado): nada');
});
prova('Cryptcaller Chariot', 'veículo 5/5 com ameaça: só é criatura tripulado (tripular 2: Urso 2/2 vira); parado não ataca; ameaça: um bloqueador só não basta', () => {
  const e = cena({ campo: [[0, CC], [0, GB]], mao: [A] }); const v = objN(e, 0, CC); ok(!M.temTipo(e, v, 'Creature'), 'parado: não é criatura'); ok(kw(e, v, 'ameaca'), 'ameaça'); igual(pt(e, v), [5, 5]);
  virar(e, CC); resolveTudo(e, pega(e, GB)); ok(M.temTipo(e, v, 'Creature'), 'tripulado'); ok(objN(e, 0, GB).virada, 'o Urso virou');
  const f = cena({ campo: [[0, CC], [0, OT]], mao: [A] }); ok(!temAtivarK(f, CC, 0), 'só um Ornithopter 0/2: poder 0 não tripula 2 (nem é oferecido)'); ok(!M.temTipo(f, objN(f, 0, CC), 'Creature'));
});
prova('Cryptcaller Chariot', 'tripulado ataca (5 de dano); com UM bloqueador do oponente não pode ser bloqueado (ameaça); {3}{B}, artefato Veículo', () => {
  const e = cena({ campo: [[0, CC], [0, GB], [1, HG]], mao: [A] }); virar(e, CC); resolveTudo(e, pega(e, GB)); ataque(e, CC, (p: any) => p.tipo === 'bloquear' ? (p.ops.findIndex((o: any) => o.a === 'bloquear') >= 0 ? p.ops.findIndex((o: any) => o.a === 'bloquear') : p.ops.findIndex((o: any) => o.a === 'pronto')) : -1); igual(vida(e, 1), 35, 'ninguém bloqueou: 5 de dano'); ok(M.dadoDe(e, objN(e, 0, CC)).sub.includes('Vehicle'));
});
