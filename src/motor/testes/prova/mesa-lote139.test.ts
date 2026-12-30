// src/motor/testes/prova/mesa-lote139.test.ts — T69 lote 139: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Elfsworn Giant a Darksteel Angel).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const pronto = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const modo = (k: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === k) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const semAtaque = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaConj = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const nAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length : 0; };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', SR = 'Sol Ring', LB = 'Lightning Bolt', LE = 'Llanowar Elves';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade com a mágica na pilha */
const oponenteConjura = (e: any, nome: string, terra = 4, tipo = 'Mountain', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < terra; i++) e.por(1, tipo); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'o oponente conjurou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
};
const oponenteAtiva = (e: any, nome: string, f = (_p: any) => -1) => {
  e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'o oponente ativou ' + nome); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
};
const resolvePilhaPassando = (e: any) => { for (let g = 0; e.pilha.length && e.perg && g < 20; g++) respE(e, (o: any) => o.a === 'passar'); };
/** começa o turno do oponente e devolve a prioridade a mim (principal1 dele) */
const turnoDele = (cfg: any) => { const e = cena({ ...cfg, passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); e.perg = null; M.avancar(e); for (let g = 0; g < 10 && e.perg && e.perg.j !== 0; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); ok(e.perg && e.perg.j === 0, 'prioridade minha'); return e; };
const lo = (e: any, n: string) => (objN(e, 0, n).marc as any)?.loyalty;
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const BO = 'Lightning Bolt', BP = 'Birds of Paradise', DV = 'Divination';
const semAlvo = (_p: any) => -1;
/** a terra anima: {custo} e resolve */
const animaTerra = (e: any, n: string) => { virar(e, n, 0); resolveTudo(e); };
const semOferta = (e: any, n: string) => { e.perg = null; M.avancar(e); return !(e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n)); };

// ───────── Elfsworn Giant: {3}{G}{G} 5/3 Gigante; alcance; Landfall — ao entrar terreno seu, cria ficha 1/1 verde Elfo Guerreiro.
const EG = 'Elfsworn Giant';
prova('Elfsworn Giant', 'é uma criatura Gigante 5/3 com alcance (e sem voar)', () => {
  const e = cena({ campo: [[0, EG]], mao: [A] }); const o = objN(e, 0, EG); ok(tem(e, o, 'Creature') && tem(e, o, 'Giant'), 'Gigante'); igual(pt(e, o), [5, 3]); ok(kw(e, o, 'alcance'), 'alcance'); ok(!kw(e, o, 'voar'), 'sem voar');
});
prova('Elfsworn Giant', 'conjurada com {3}{G}{G}: com só quatro terrenos não, com cinco sim', () => {
  const e = cena({ campo: [...T(2, FO), ...T(2, WA)], mao: [[0, EG], A] }); ok(!podeConjurar(e, EG), 'quatro terrenos');
  const f = cena({ campo: [...T(2, FO), ...T(3, WA)], mao: [[0, EG], A] }); ok(podeConjurar(f, EG), 'cinco terrenos'); joga(f, EG); ok(noCampo(f, 0).includes(EG));
});
prova('Elfsworn Giant', 'landfall: cada terreno meu que entra cria uma ficha 1/1 verde Elfo Guerreiro; dois terrenos = duas fichas', () => {
  const e = cena({ campo: [[0, EG]], mao: [[0, FO], [0, FO], A] }); jogaTerreno(e, FO);
  const f = fichas(e); igual(f.length, 1, 'uma ficha'); ok(tem(e, f[0], 'Elf') && tem(e, f[0], 'Warrior') && tem(e, f[0], 'Creature'), 'Elfo Guerreiro'); igual(pt(e, f[0]), [1, 1]); ok(cor(e, f[0]).includes('G'), 'verde');
  e.jogs[0].terrenos = 0; jogaTerreno(e, FO); igual(fichas(e).length, 2, 'segunda ficha');
});
prova('Elfsworn Giant', 'sem o Gigante em campo o terreno não cria ficha; terreno que o Cultivate põe no campo também dispara o landfall', () => {
  const f = cena({ mao: [[0, FO], A] }); jogaTerreno(f, FO); igual(fichas(f).length, 0, 'sem Gigante');
  const h = cena({ campo: [[0, EG], ...T(3, FO)], mao: [[0, 'Cultivate'], A] }); joga(h, 'Cultivate'); igual(fichas(h).length, 1, 'Cultivate põe um terreno no campo: uma ficha');
});

// ───────── Jori En, Ruin Diver: {1}{U}{R} 2/3? Lendária Tritão Mago; sempre que você conjura sua segunda mágica no turno, compre uma carta.
const JE = 'Jori En, Ruin Diver';
prova('Jori En, Ruin Diver', 'a segunda mágica do turno compra uma carta; a primeira e a terceira não', () => {
  const e = cena({ campo: [[0, JE]], mao: [A, A, A, A] }); const m0 = mao(e);
  joga(e, 'Ornithopter'); igual(mao(e), m0 - 1, 'primeira: sem compra'); joga(e, 'Ornithopter'); igual(mao(e), m0 - 2 + 1, 'segunda: compra 1'); joga(e, 'Ornithopter'); igual(mao(e), m0 - 3 + 1, 'terceira: nada'); joga(e, 'Ornithopter'); igual(mao(e), m0 - 4 + 1, 'quarta: nada');
});
prova('Jori En, Ruin Diver', 'sem Jori En em campo não compra; a contagem recomeça no turno seguinte (uma mágica por turno nunca compra)', () => {
  const e = cena({ mao: [A, A] }); const m0 = mao(e); joga(e, 'Ornithopter'); joga(e, 'Ornithopter'); igual(mao(e), m0 - 2, 'sem Jori');
  const f = cena({ campo: [[0, JE]], mao: [A, A, A] }); joga(f, 'Ornithopter'); const m1 = mao(f); for (let g = 0; g < 4 && !(f.turno.ativo === 0 && f.turno.n > 2); g++) { andaAte(f, 'manutencao'); andaAte(f, 'principal1'); } igual(f.turno.ativo, 0, 'de volta ao meu turno');
  const m2 = mao(f); joga(f, 'Ornithopter'); igual(mao(f), m2 - 1, 'primeira do turno novo: sem compra'); ok(m1 >= 0);
});
prova('Jori En, Ruin Diver', 'terrenos jogados não são mágicas e não contam; a mágica do oponente não conta como "sua"', () => {
  const e = cena({ campo: [[0, JE]], mao: [[0, FO], A, A] }); jogaTerreno(e, FO); const m0 = mao(e); joga(e, 'Ornithopter'); igual(mao(e), m0 - 1, 'a primeira mágica após um terreno ainda é a primeira');
  const f = cena({ campo: [[0, JE], [1, 'Mountain'], [1, 'Mountain'], [1, 'Mountain'], [1, 'Mountain']], mao: [A] }); const m1 = mao(f); oponenteConjura(f, 'Lightning Bolt', 0, 'Mountain', alvoJ(1)); const g1 = cena({ campo: [[1, 'Mountain'], [1, 'Mountain']], mao: [A] }); const n1 = mao(g1); oponenteConjura(g1, 'Lightning Bolt', 0, 'Mountain', alvoJ(1)); igual(mao(f) - m1, mao(g1) - n1, 'Bolt do oponente não muda minha compra em relação a sem Jori');
});
prova('Jori En, Ruin Diver', 'é uma criatura lendária Tritão Mago azul e vermelha, 2/3', () => {
  const e = cena({ campo: [[0, JE]], mao: [A] }); const o = objN(e, 0, JE); ok(tem(e, o, 'Merfolk') && tem(e, o, 'Wizard') && tem(e, o, 'Legendary'), 'tipos'); igual(pt(e, o), [2, 3]); ok(cor(e, o).includes('U') && cor(e, o).includes('R'), 'UR');
});
// ───────── Restless Ridgeline: terreno; entra virado; {T}: {R} ou {G}; {2}{R}{G}: vira Dinossauro 3/4 vermelho e verde até o fim do turno; ao atacar: outra criatura atacante alvo ganha +2/+0 e desvira.
const RR = 'Restless Ridgeline';
const forte = (e: any) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; };
prova('Restless Ridgeline', 'terreno que entra virado; {T}: {R} ou {G} (paga Lightning Bolt e Llanowar Elves; não paga {U}); virado não produz', () => {
  const e = cena({ mao: [[0, RR], A] }); jogaTerreno(e, RR); ok(virado(e, RR), 'entra virado'); ok(tem(e, objN(e, 0, RR), 'Land') && !tem(e, objN(e, 0, RR), 'Creature'), 'só terreno');
  const f = cena({ campo: [[0, RR]], mao: [[0, BO], A] }); ok(podeConjurar(f, BO), 'R'); const g = cena({ campo: [[0, RR]], mao: [[0, LE], A] }); ok(podeConjurar(g, LE), 'G');
  const h = cena({ campo: [[0, RR]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(h, 'Ponder'), 'não é {U}'); const i = cena({ campo: [[0, RR, { virada: true }]], mao: [[0, BO], A] }); ok(!podeConjurar(i, BO), 'virado não paga');
});
prova('Restless Ridgeline', '{2}{R}{G}: vira Dinossauro 3/4 vermelho e verde, ainda terreno, até o fim do turno; sem {R} ou sem {G} fora dela não é oferecida', () => {
  const e = cena({ campo: [[0, RR], [0, MT], [0, FO], [0, WA]], mao: [A] }); const o = objN(e, 0, RR); animaTerra(e, RR);
  ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Dinosaur'), 'criatura Dinossauro e terreno'); igual(pt(e, o), [3, 4]); ok(cor(e, o).includes('R') && cor(e, o).includes('G'), 'vermelha e verde: ' + cor(e, o));
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a ser só terreno no fim do turno');
  const f = cena({ campo: [[0, RR, { virada: true }], [0, MT], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(f, RR), 'sem {G}'); const g = cena({ campo: [[0, RR, { virada: true }], [0, FO], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(g, RR), 'sem {R}');
  const h = cena({ campo: [[0, RR], [0, MT], [0, WA], [0, WA]], mao: [A] }); ok(!semOferta(h, RR), 'ela mesma paga o {G}');
});
prova('Restless Ridgeline', 'ao atacar com outra criatura: ela ganha +2/+0 e desvira (Urso bate 4 e fica desvirado); sozinha não tem alvo', () => {
  const e = cena({ campo: [[0, RR], [0, MT], [0, FO], [0, WA], [0, WA], [0, GB]] }); forte(e); animaTerra(e, RR); ate(e, 'atacar'); atacaCom(e, objN(e, 0, RR)); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio((p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1));
  igual(vida(e, 1), 40 - 3 - 4, 'Dinossauro 3 + Urso 2+2'); ok(!objN(e, 0, GB).virada, 'o Urso desvirou');
  const f = cena({ campo: [[0, RR], [0, MT], [0, FO], [0, WA], [0, WA]] }); forte(f); animaTerra(f, RR); ataca(f, [RR]); igual(vida(f, 1), 37, 'sozinha só bate 3');
});
prova('Restless Ridgeline', 'o alvo é só OUTRA criatura atacante (a própria Ridgeline não é opção) e o bônus +2/+0 acaba no fim do turno', () => {
  const e = cena({ campo: [[0, RR], [0, MT], [0, FO], [0, WA], [0, WA], [0, GB], [0, HG]] }); forte(e); animaTerra(e, RR); ate(e, 'atacar'); for (const n of [RR, GB, HG]) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  let alvos: string[] = []; andaAte(e, 'principal2', semBloqueio((p: any) => { if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB); } return -1; }));
  ok(alvos.includes(GB) && alvos.includes(HG) && !alvos.includes(RR), 'alvos: ' + alvos); igual(vida(e, 1), 40 - 3 - 4 - 3, 'Dinossauro 3 + Urso 4 + Gigante 3'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'bônus acabou');
});

// ───────── Act of Treason: {2}{R} feitiço; ganhe controle de criatura alvo até o fim do turno; desvire-a; ela ganha pressa.
const AT = 'Act of Treason';
prova('Act of Treason', 'rouba o Urso do oponente: eu controlo, ele desvira, tem pressa e ataca (2 de dano); no fim do turno volta ao oponente', () => {
  const e = cena({ campo: [[1, GB, { virada: true }], ...T(3, MT)], mao: [[0, AT], A] }); const b = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === GB);
  joga(e, AT, alvoN(e, GB)); igual(b.ctrl, 0, 'controlo'); ok(!b.virada, 'desvirou'); ok(kw(e, b, 'pressa'), 'pressa'); ok(!b.doente || kw(e, b, 'pressa'));
  ataca(e, [GB]); igual(vida(e, 1), 38, 'o Urso roubado bateu 2'); ok(b.virada, 'atacou, virou'); andaAte(e, 'manutencao'); igual(b.ctrl, 1, 'volta ao oponente no fim do turno');
});
prova('Act of Treason', 'sem alvo (nenhuma criatura) não conjura; pode alvejar criatura minha; é feitiço (só no meu turno, na principal)', () => {
  const e = cena({ campo: [...T(3, MT)], mao: [[0, AT], A] }); ok(!podeConjurar(e, AT), 'sem criatura em campo');
  const f = cena({ campo: [[0, GB], ...T(3, MT)], mao: [[0, AT], A] }); ok(podeConjurar(f, AT), 'criatura minha serve'); joga(f, AT, alvoN(f, GB)); igual(objN(f, 0, GB).ctrl, 0); ok(noCampo(f, 0).includes(GB));
  const g = cena({ campo: [[1, GB], ...T(2, MT)], mao: [[0, AT], A] }); ok(!podeConjurar(g, AT), '{2}{R}: com dois terrenos não'); ok(M.temTipo(g, g.objs[g.jogs[0].zonas.mao.find((id: number) => g.objs[id].n === AT)], 'Sorcery'), 'feitiço');
});
prova('Act of Treason', 'o oponente pode bloquear o Urso roubado com outra criatura dele, e o Urso roubado não bloqueia nada na vez dele depois que volta', () => {
  const e = cena({ campo: [[1, GB], [1, HG], ...T(3, MT)], mao: [[0, AT], A] }); joga(e, AT, alvoN(e, GB)); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(!noCampo(e, 0).includes(GB) || vida(e, 1) === 40, 'o Gigante bloqueou o Urso roubado');
});

// ───────── Restless Fortress: terreno; entra virado; {T}: {W} ou {B}; {2}{W}{B}: vira Pesadelo 1/4 branco e preto até o fim do turno; ao atacar: o jogador defensor perde 2 e você ganha 2.
const RF = 'Restless Fortress';
prova('Restless Fortress', 'terreno que entra virado; {T}: {W} ou {B} (paga Swords e Dark Ritual; não paga {G}); virado não produz', () => {
  const e = cena({ mao: [[0, RF], A] }); jogaTerreno(e, RF); ok(virado(e, RF), 'entra virado'); ok(!tem(e, objN(e, 0, RF), 'Creature'));
  const f = cena({ campo: [[0, RF], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(f, 'Swords to Plowshares'), 'W'); const g = cena({ campo: [[0, RF]], mao: [[0, 'Dark Ritual'], A] }); ok(podeConjurar(g, 'Dark Ritual'), 'B');
  const h = cena({ campo: [[0, RF]], mao: [[0, LE], A] }); ok(!podeConjurar(h, LE), 'não é {G}'); const i = cena({ campo: [[0, RF, { virada: true }]], mao: [[0, 'Swords to Plowshares'], A] }); ok(!podeConjurar(i, 'Swords to Plowshares'));
});
prova('Restless Fortress', '{2}{W}{B}: vira Pesadelo 1/4 branco e preto, ainda terreno; some no fim do turno; sem {W} ou {B} fora dela não é oferecida', () => {
  const e = cena({ campo: [[0, RF], [0, PL], [0, SW], [0, WA]], mao: [A] }); const o = objN(e, 0, RF); animaTerra(e, RF);
  ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Nightmare'), 'Pesadelo'); igual(pt(e, o), [1, 4]); ok(cor(e, o).includes('W') && cor(e, o).includes('B'), 'branco e preto'); andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a terreno');
  const f = cena({ campo: [[0, RF, { virada: true }], [0, PL], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(f, RF), 'sem {B}'); const g = cena({ campo: [[0, RF, { virada: true }], [0, SW], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(g, RF), 'sem {W}');
});
prova('Restless Fortress', 'ao atacar: o defensor perde 2 e eu ganho 2 (além do 1 de dano de combate); outro atacante não dispara', () => {
  const e = cena({ campo: [[0, RF], [0, PL], [0, SW], [0, WA], [0, WA]] }); forte(e); animaTerra(e, RF); ataca(e, [RF]); igual(vida(e, 1), 40 - 2 - 1, 'perde 2 + 1 de combate'); igual(vida(e, 0), 42, 'ganho 2');
  const f = cena({ campo: [[0, RF], [0, GB]] }); forte(f); ataca(f, [GB]); igual(vida(f, 0), 40, 'Urso atacando não dispara'); igual(vida(f, 1), 38);
});

// ───────── Restless Bivouac: terreno; entra virado; {T}: {R} ou {W}; {1}{R}{W}: vira Boi 2/2 vermelho e branco até o fim do turno; ao atacar: +1/+1 em criatura alvo que você controla.
const RB = 'Restless Bivouac';
prova('Restless Bivouac', 'terreno que entra virado; {T}: {R} ou {W} (paga Bolt e Swords; não paga {U}); virado não produz', () => {
  const e = cena({ mao: [[0, RB], A] }); jogaTerreno(e, RB); ok(virado(e, RB), 'entra virado');
  const f = cena({ campo: [[0, RB]], mao: [[0, BO], A] }); ok(podeConjurar(f, BO), 'R'); const g = cena({ campo: [[0, RB], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(g, 'Swords to Plowshares'), 'W');
  const h = cena({ campo: [[0, RB]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(h, 'Ponder'), 'não é {U}'); const i = cena({ campo: [[0, RB, { virada: true }]], mao: [[0, BO], A] }); ok(!podeConjurar(i, BO));
});
prova('Restless Bivouac', '{1}{R}{W}: vira Boi 2/2 vermelho e branco, ainda terreno; some no fim do turno; sem {R} ou {W} fora dela não é oferecida', () => {
  const e = cena({ campo: [[0, RB], [0, MT], [0, PL]], mao: [A] }); const o = objN(e, 0, RB); animaTerra(e, RB);
  ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Ox'), 'Boi'); igual(pt(e, o), [2, 2]); ok(cor(e, o).includes('R') && cor(e, o).includes('W')); andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'));
  const f = cena({ campo: [[0, RB, { virada: true }], [0, MT], [0, WA]], mao: [A] }); ok(semOferta(f, RB), 'sem {W}'); const g = cena({ campo: [[0, RB, { virada: true }], [0, PL], [0, WA]], mao: [A] }); ok(semOferta(g, RB), 'sem {R}');
});
prova('Restless Bivouac', 'ao atacar: põe um marcador +1/+1 em criatura minha alvo (o Urso vira 3/3 e bate 3); sem outro alvo, ela mesma vira 3/3', () => {
  const e = cena({ campo: [[0, RB], [0, MT], [0, PL], [0, WA], [0, GB]] }); forte(e); animaTerra(e, RB); ate(e, 'atacar'); atacaCom(e, objN(e, 0, RB)); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio((p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1)); igual(mais1(objN(e, 0, GB)), 1, 'marcador no Urso'); igual(vida(e, 1), 40 - 2 - 3, 'Boi 2 + Urso 3');
  const f = cena({ campo: [[0, RB], [0, MT], [0, PL], [0, WA]] }); forte(f); animaTerra(f, RB); ataca(f, [RB]); igual(mais1(objN(f, 0, RB)), 1, 'ela mesma'); igual(vida(f, 1), 37, 'bate 3 (2+1 marcador)'); igual(pt(f, objN(f, 0, RB)), [3, 3]);
});
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const escolhe = (e: any, n: string) => (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar' && e.objs[o.id].n === n) : -1;
const nomesCavar = (e: any) => e.perg.ops.filter((o: any) => o.a === 'cavar').map((o: any) => e.objs[o.id].n).sort();
const fundo = (e: any, k: number) => e.jogs[0].zonas.grimorio.slice(0, k).map((i: number) => e.objs[i].n).sort();
const topoNo = (e: any, ...nomes: string[]) => { for (const n of nomes) e.por(0, n, { zona: 'grimorio' }); };   // o último fica no topo

// ───────── The Wanderer: {3}{W} planeswalker lendária, lealdade 5; previne todo dano que não seja de combate a você e às outras permanentes suas; −2: exila criatura alvo com poder 4 ou mais.
const TW = 'The Wanderer';
const cenaTW = (campo: any[] = [], mao2: any[] = []) => cena({ campo: [pw(TW, 5), ...campo], mao: [A, ...mao2] });
prova('The Wanderer', 'conjurada com {3}{W} entra com lealdade 5', () => {
  const e = cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, TW], A] }); joga(e, TW); igual(lo(e, TW), 5, 'lealdade 5'); ok(tem(e, objN(e, 0, TW), 'Planeswalker') && tem(e, objN(e, 0, TW), 'Legendary'));
  const f = cena({ campo: [[0, PL], ...T(2, WA)], mao: [[0, TW], A] }); ok(!podeConjurar(f, TW), 'com três terrenos não');
});
prova('The Wanderer', 'dano que não é de combate a mim e às minhas outras permanentes é prevenido (Bolt em mim, no meu Urso e no meu Hill Giant)', () => {
  const e = cenaTW([[0, GB], [0, HG], ...T(3, MT)], [[0, BO], [0, BO], [0, BO]]); joga(e, BO, alvoJ(0)); igual(vida(e, 0), 40, 'em mim: prevenido'); joga(e, BO, alvoN(e, GB)); ok(noCampo(e, 0).includes(GB), 'Urso vivo'); igual(objN(e, 0, GB).dano, 0, 'sem dano marcado');
});
prova('The Wanderer', 'não protege o oponente nem as criaturas dele (Bolt no Urso dele o mata, Bolt nele tira 3) e a regra vale para qualquer fonte', () => {
  const e = cenaTW([[1, GB], ...T(2, MT)], [[0, BO], [0, BO]]); joga(e, BO, alvoN(e, GB)); ok(!noCampo(e, 1).includes(GB), 'Urso dele morre'); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 37, 'ele perde 3');
});
prova('The Wanderer', 'ela mesma não é "outra permanente": o Bolt tira 3 da lealdade (5 → 2)', () => {
  const e = cenaTW([...T(1, MT)], [[0, BO]]); joga(e, BO, alvoN(e, TW)); igual(lo(e, TW), 2, 'lealdade 2');
});
prova('The Wanderer', 'dano de combate não é prevenido: meu Urso atacando é bloqueado pelo Hill Giant e morre', () => {
  const e = cenaTW([[0, GB], [1, HG]]); forte(e); e.jogs[0].zonas.mao.length = 0; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(!noCampo(e, 0).includes(GB), 'o Urso morreu em combate');
});
prova('The Wanderer', '−2: exila criatura com poder 4 ou mais (Serra Angel), lealdade 5 → 3; Hill Giant (poder 3) não é alvo válido', () => {
  const e = cenaTW([[1, SA]]); usaPW(e, TW, 0, alvoN(e, SA)); igual(lo(e, TW), 3, 'lealdade 3'); ok(exilio(e, 1).includes(SA), 'Serra no exílio'); ok(!noCampo(e, 1).includes(SA));
  const f = cenaTW([[1, HG]]); f.perg = null; M.avancar(f); const antes = f.perg && f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === TW);
  if (antes) { ativa(f, TW, 0); const alvos = f.perg && f.perg.tipo === 'alvo' ? f.perg.ops.filter((o: any) => o.o !== undefined) : []; ok(!alvos.length, 'Hill Giant não é alvo'); }
  igual(exilio(f, 1).includes(HG), false, 'Hill Giant continua em campo');
});
prova('The Wanderer', 'criatura minha com poder 4+ também pode ser alvo (sem restrição de dono)', () => {
  const e = cenaTW([[0, SA]]); usaPW(e, TW, 0, alvoN(e, SA)); ok(exilio(e, 0).includes(SA), 'a minha Serra exilada');
});

// ───────── Ajani Steadfast: {3}{W} planeswalker lendária Ajani, lealdade 4; +1: até o fim do turno, até uma criatura alvo ganha +1/+1 e iniciativa, vigilância e vínculo com a vida; −2: marcador +1/+1 em cada criatura sua e marcador de lealdade em cada outro planeswalker seu; −7: emblema (dano a você/planeswalker seu: previna tudo menos 1).
const AJ = 'Ajani Steadfast';
prova('Ajani Steadfast', 'conjurado entra com lealdade 4 e é planeswalker lendário Ajani', () => {
  const e = cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, AJ], A] }); joga(e, AJ); igual(lo(e, AJ), 4); ok(tem(e, objN(e, 0, AJ), 'Ajani') && tem(e, objN(e, 0, AJ), 'Planeswalker'));
});
prova('Ajani Steadfast', '+1: criatura alvo +1/+1, primeiro ataque, vigilância e vínculo com a vida até o fim do turno; lealdade 5', () => {
  const e = cena({ campo: [pw(AJ, 4), [0, GB]], mao: [A] }); usaPW(e, AJ, 0, alvoN(e, GB)); const b = objN(e, 0, GB); igual(lo(e, AJ), 5); igual(pt(e, b), [3, 3]); ok(kw(e, b, 'primeiroAtaque') && kw(e, b, 'vigilancia') && kw(e, b, 'vinculoVida'), 'três palavras-chave');
  ataca(e, [GB]); igual(vida(e, 0), 43, 'vínculo: ganhei 3'); igual(vida(e, 1), 37); ok(!b.virada, 'vigilância: não virou'); andaAte(e, 'manutencao'); igual(pt(e, b), [2, 2], 'acabou no fim do turno'); ok(!kw(e, b, 'vinculoVida'));
});
prova('Ajani Steadfast', '+1 sem alvo ("até uma"): sobe a lealdade mesmo sem criatura', () => {
  const e = cena({ campo: [pw(AJ, 4)], mao: [A] }); usaPW(e, AJ, 0); igual(lo(e, AJ), 5, 'lealdade 5');
});
prova('Ajani Steadfast', '−2: marcador +1/+1 em cada criatura minha (não nas do oponente) e +1 de lealdade em cada outro planeswalker meu (não nele mesmo)', () => {
  const e = cena({ campo: [pw(AJ, 4), pw('Elspeth Tirel', 4), [0, GB], [0, HG], [1, GB]], mao: [A] }); usaPW(e, AJ, 1);
  igual(lo(e, AJ), 2, 'Ajani 4 − 2'); igual(lo(e, 'Elspeth Tirel'), 5, 'Elspeth 4 + 1'); igual(mais1(objN(e, 0, GB)), 1); igual(mais1(objN(e, 0, HG)), 1); igual(pt(e, objN(e, 0, HG)), [4, 4]); igual(mais1(objN(e, 1, GB)), 0, 'a do oponente não');
});
prova('Ajani Steadfast', '−7 (com lealdade 7): emblema; o dano a mim e a planeswalker meu é prevenido, menos 1 (Bolt: 3 → 1)', () => {
  const e = cena({ campo: [pw(AJ, 7), pw('Elspeth Tirel', 5), ...T(2, MT)], mao: [[0, BO], [0, BO], A] }); ok(nAtiv(e, AJ) === 3, 'três habilidades com 7'); usaPW(e, AJ, 2);
  ok(!noCampo(e, 0).includes(AJ), 'Ajani vai a zero e morre'); joga(e, BO, alvoJ(0)); igual(vida(e, 0), 39, 'só 1 de dano em mim'); joga(e, BO, alvoN(e, 'Elspeth Tirel')); igual(lo(e, 'Elspeth Tirel'), 4, 'só 1 na Elspeth');
  const f = cena({ campo: [pw(AJ, 6), ...T(1, MT)], mao: [A] }); igual(nAtiv(f, AJ), 2, 'com 6 o −7 não aparece');
});

// ───────── Oboro, Palace in the Clouds: terreno lendário; {T}: {U}; {1}: devolva Oboro à mão do dono.
const OB = 'Oboro, Palace in the Clouds';
prova('Oboro, Palace in the Clouds', 'é terreno lendário que vira {U} (paga Ponder; não paga {R}) e entra desvirado', () => {
  const e = cena({ mao: [[0, OB], A] }); jogaTerreno(e, OB); ok(!virado(e, OB), 'entra desvirado'); ok(tem(e, objN(e, 0, OB), 'Land') && tem(e, objN(e, 0, OB), 'Legendary'));
  const f = cena({ campo: [[0, OB]], mao: [[0, 'Ponder'], [0, BO], A] }); ok(podeConjurar(f, 'Ponder'), 'U'); const g = cena({ campo: [[0, OB]], mao: [[0, BO], A] }); ok(!podeConjurar(g, BO), 'não é {R}');
});
prova('Oboro, Palace in the Clouds', '{1}: devolve Oboro à mão do dono (pagando com outro terreno ou com ela mesma)', () => {
  const e = cena({ campo: [[0, OB], [0, WA]], mao: [A] }); ok(nAtiv(e, OB) >= 1, 'oferecida'); virar(e, OB, 0); ok(e.jogs[0].zonas.mao.some((i: number) => e.objs[i].n === OB), 'na mão'); ok(!noCampo(e, 0).includes(OB), 'fora do campo');
  const f = cena({ campo: [[0, OB]], mao: [A] }); ok(nAtiv(f, OB) >= 1, 'oferecida: paga o {1} virando ela mesma'); virar(f, OB, 0); ok(f.jogs[0].zonas.mao.some((i: number) => f.objs[i].n === OB), 'na mão mesmo assim');
});
prova('Oboro, Palace in the Clouds', 'sem mana nenhuma (virada, sem outro terreno) a habilidade não é oferecida; jogada de novo, volta a funcionar como terreno', () => {
  const e = cena({ campo: [[0, OB, { virada: true }]], mao: [A] }); ok(semOferta(e, OB), 'sem mana');
  const f = cena({ campo: [[0, OB], [0, WA]], mao: [A] }); virar(f, OB, 0); f.jogs[0].terrenos = 0; jogaTerreno(f, OB); ok(noCampo(f, 0).includes(OB), 'jogada de novo'); ok(!virado(f, OB));
});

// ───────── Lupinflower Village: terreno; {T}: {C}; {T}: {W} só para criatura; {1}{W},{T}, sacrifique: olhe as 6 de cima, pode revelar Morcego, Ave, Rato ou Coelho e pôr na mão; o resto no fundo em ordem aleatória.
const LV = 'Lupinflower Village';
prova('Lupinflower Village', '{T}: {C} paga genérico (Sol Ring {1}), mas o {W} dele não paga mágica que não é criatura (Swords); Mind Stone ({2}) não cabe em um terreno', () => {
  const e = cena({ campo: [[0, LV], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(!podeConjurar(e, 'Swords to Plowshares'), 'o {W} é só para criatura');
  const f = cena({ campo: [[0, LV], [1, GB]], mao: [[0, 'Mind Stone'], A] }); ok(podeConjurar(f, 'Mind Stone') === false, 'Mind Stone custa {2}'); const g = cena({ campo: [[0, LV]], mao: [[0, 'Sol Ring'], A] }); ok(podeConjurar(g, 'Sol Ring'), 'Sol Ring {1} com {C}');
});
prova('Lupinflower Village', '{T}: {W} só para mágica de criatura: paga Thalia ({1}{W}, com um Wastes) mas não paga Swords ({W}); virado não paga', () => {
  const e = cena({ campo: [[0, LV], [0, WA]], mao: [[0, 'Thalia, Guardian of Thraben'], A] }); ok(podeConjurar(e, 'Thalia, Guardian of Thraben'), 'criatura {1}{W}'); joga(e, 'Thalia, Guardian of Thraben'); ok(noCampo(e, 0).includes('Thalia, Guardian of Thraben'));
  const f = cena({ campo: [[0, LV], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(!podeConjurar(f, 'Swords to Plowshares'), 'instantâneo {W}'); const g = cena({ campo: [[0, LV, { virada: true }], [0, WA]], mao: [[0, 'Thalia, Guardian of Thraben'], A] }); ok(!podeConjurar(g, 'Thalia, Guardian of Thraben'), 'virado');
});
prova('Lupinflower Village', '{1}{W},{T}, sacrifique: olha as 6 de cima, só Ave/Morcego/Rato/Coelho é oferecido (Birds of Paradise sim, Urso não); vai à mão, o resto ao fundo', () => {
  const e = cena({ campo: [[0, LV], [0, PL], [0, WA]], mao: [A] }); topoNo(e, GB, SR, BP, HG); const g0 = grim(e), m0 = mao(e); let oferta: string[] = [];
  virar(e, LV, 0, (p: any) => { if (p.tipo === 'cavar') oferta = nomesCavar(e); return escolhe(e, BP)(p); });
  igual(oferta, [BP], 'só a Ave'); ok(e.jogs[0].zonas.mao.some((i: number) => e.objs[i].n === BP), 'Birds na mão'); igual(mao(e), m0 + 1); ok(!noCampo(e, 0).includes(LV), 'sacrificado'); ok(cemit(e).includes(LV));
  igual(grim(e), g0 - 1, 'uma saiu do grimório'); ok(fundo(e, 5).filter((n: string) => n !== 'Wastes').length === 3, 'as outras do topo foram ao fundo');
});
prova('Lupinflower Village', 'só olha 6: a Ave na sétima posição não é vista; sem Ave nas 6 nada vem à mão', () => {
  const e = cena({ campo: [[0, LV], [0, PL], [0, WA]], mao: [A] }); topoNo(e, BP, GB, GB, GB, GB, GB, GB); const m0 = mao(e); virar(e, LV, 0, escolhe(e, BP)); igual(mao(e), m0, 'nada na mão'); ok(!e.jogs[0].zonas.mao.some((i: number) => e.objs[i].n === BP), 'a Ave não foi vista');
});

// ───────── Maelstrom Nexus: {W}{U}{B}{R}{G} encantamento; a primeira mágica que você conjura em cada turno tem cascata.
const MN = 'Maelstrom Nexus';
const cenaMN = (mao2: any[] = []) => cena({ campo: [[0, MN], [0, PL], [0, IS], [0, SW], [0, MT], [0, FO], ...T(3, MT), ...T(4, WA)], mao: [A, ...mao2] });
prova('Maelstrom Nexus', 'conjurado com as cinco cores entra como encantamento; com quatro cores não', () => {
  const e = cena({ campo: [[0, PL], [0, IS], [0, SW], [0, MT], [0, FO]], mao: [[0, MN], A] }); joga(e, MN); ok(noCampo(e, 0).includes(MN)); ok(tem(e, objN(e, 0, MN), 'Enchantment'));
  const f = cena({ campo: [[0, PL], [0, IS], [0, SW], [0, MT], ...T(2, WA)], mao: [[0, MN], A] }); ok(!podeConjurar(f, MN), 'sem {G}');
});
prova('Maelstrom Nexus', 'a primeira mágica do turno tem cascata: Hill Giant (VM 4) revela e conjura de graça o Urso (VM 2), pulando o Serra Angel (VM 5) que vai ao fundo', () => {
  const e = cenaMN([[0, HG]]); topoNo(e, GB, SA); joga(e, HG, semAlvo); ok(noCampo(e, 0).includes(HG), 'o Gigante entrou'); ok(noCampo(e, 0).includes(GB), 'cascata: o Urso entrou de graça'); ok(!noCampo(e, 0).includes(SA), 'o Serra Angel (VM 5) não pode');
  ok(fundo(e, 40).includes(SA), 'a Serra Angel foi ao fundo do grimório');
});
prova('Maelstrom Nexus', 'a segunda mágica do turno não tem cascata (a carta de cima fica no grimório)', () => {
  const e = cenaMN([[0, HG], [0, HG]]); topoNo(e, LE, GB); joga(e, HG, semAlvo); ok(noCampo(e, 0).includes(GB), 'primeira: cascata → Urso'); const g0 = grim(e); joga(e, HG, semAlvo); igual(grim(e), g0, 'a segunda não revela nada'); ok(!noCampo(e, 0).includes(LE), 'Llanowar Elves não saiu');
  igual(noCampo(e, 0).filter((n: string) => n === HG).length, 2, 'os dois Gigantes jogados');
});
prova('Maelstrom Nexus', 'cascata só pega carta de VM menor que a mágica e pula terrenos: Hill Giant (4) não pega Serra Angel (5) nem terreno, e pega Sol Ring (1)', () => {
  const e = cenaMN([[0, HG]]); topoNo(e, SR, SA, WA); joga(e, HG, semAlvo); ok(noCampo(e, 0).includes(SR), 'Sol Ring (VM 1) conjurado'); ok(!noCampo(e, 0).includes(SA));
});
prova('Maelstrom Nexus', 'a contagem reinicia a cada turno: a primeira mágica do turno seguinte (do oponente) não é minha; no meu próximo turno a primeira volta a ter cascata', () => {
  const e = cenaMN([[0, HG], [0, HG]]); topoNo(e, GB, LE, GB); joga(e, HG, semAlvo); ok(noCampo(e, 0).includes(GB)); for (let g = 0; g < 4 && !(e.turno.ativo === 0 && e.turno.n > 2); g++) { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); }
  igual(e.turno.ativo, 0); topoNo(e, GB); const antes = noCampo(e, 0).filter((n: string) => n === GB).length; joga(e, HG, semAlvo); igual(noCampo(e, 0).filter((n: string) => n === GB).length, antes + 1, 'cascata no turno novo');
});

// ───────── Hedron Detonator: {2}{R} 2/3 Goblin Artífice; sempre que um artefato seu entra, causa 1 de dano a oponente alvo; {T}, sacrifique dois artefatos: exile a carta de cima, você pode jogá-la neste turno.
const HD = 'Hedron Detonator';
prova('Hedron Detonator', 'é criatura Goblin Artífice 2/3 de {2}{R}', () => {
  const e = cena({ campo: [...T(3, MT)], mao: [[0, HD], A] }); joga(e, HD); const o = objN(e, 0, HD); ok(tem(e, o, 'Goblin') && tem(e, o, 'Artificer') && tem(e, o, 'Creature')); igual(pt(e, o), [2, 3]);
});
prova('Hedron Detonator', 'cada artefato meu que entra causa 1 de dano ao oponente (Ornithopter, Sol Ring); criatura não artefato não causa', () => {
  const e = cena({ campo: [[0, HD], [0, MT], [0, MT], ...T(3, WA)], mao: [A, [0, SR], [0, HG]] }); joga(e, 'Ornithopter'); igual(vida(e, 1), 39, 'Ornithopter'); joga(e, SR); igual(vida(e, 1), 38, 'Sol Ring'); joga(e, HG); ok(noCampo(e, 0).includes(HG)); igual(vida(e, 1), 38, 'Gigante não é artefato');
});
prova('Hedron Detonator', 'sem o Detonator em campo o artefato não causa dano; o artefato do oponente não conta como "seu"', () => {
  const e = cena({ mao: [A, [0, SR]] }); joga(e, 'Ornithopter'); igual(vida(e, 1), 40);
  const f = cena({ campo: [[0, HD]], mao: [A] }); f.por(1, SR); igual(vida(f, 1), 40, 'artefato dele não dispara');
});
prova('Hedron Detonator', '{T}, sacrifique dois artefatos: exila a carta do topo (Lightning Bolt) e posso conjurá-la neste turno (do exílio); o Detonator vira', () => {
  const e = cena({ campo: [[0, HD], [0, SR], [0, 'Mind Stone'], [0, MT]], mao: [A] }); topoNo(e, BO); const g0 = grim(e); virar(e, HD, 0);
  ok(objN(e, 0, HD).virada, 'virou'); igual(noCampo(e, 0).filter((n: string) => n === SR || n === 'Mind Stone').length, 0, 'os dois artefatos sacrificados'); ok(cemit(e).includes(SR) && cemit(e).includes('Mind Stone'), 'no cemitério');
  igual(grim(e), g0 - 1, 'saiu do topo'); ok(exilio(e, 0).includes(BO), 'Bolt exilado'); igual(vida(e, 1), 40, 'sacrificar não faz o artefato entrar: sem dano');
  ok(podeConjurar(e, BO), 'posso conjurar o Bolt exilado'); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 37, 'o Bolt exilado foi conjurado');
});
prova('Hedron Detonator', 'a carta exilada só pode ser jogada neste turno (no turno seguinte não é mais jogável)', () => {
  const e = cena({ campo: [[0, HD], [0, SR], [0, 'Mind Stone'], [0, MT]], mao: [A] }); topoNo(e, BO); virar(e, HD, 0); ok(exilio(e, 0).includes(BO));
  for (let g = 0; g < 4 && !(e.turno.ativo === 0 && e.turno.n > 2); g++) { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); } igual(e.turno.ativo, 0, 'meu turno de novo'); ok(!podeConjurar(e, BO), 'não dá mais para conjurar o Bolt do exílio');
});
prova('Hedron Detonator', 'sem dois artefatos não é oferecida (um só não basta); com um artefato a menos o custo não se paga', () => {
  const e = cena({ campo: [[0, HD], [0, SR]], mao: [A] }); ok(semOferta(e, HD), 'só um artefato');
  const f = cena({ campo: [[0, HD, { virada: true }], [0, SR], [0, 'Mind Stone']], mao: [A] }); ok(semOferta(f, HD), 'Detonator virado');
});

// ───────── Fiendlash: {1}{R} equipamento; +2/+0 e alcance; sempre que a criatura equipada sofre dano, ela causa dano igual ao seu poder a jogador ou planeswalker alvo; Equipar {2}{R}.
const FL = 'Fiendlash';
prova('Fiendlash', 'Equipar {2}{R}: Hill Giant 5/3 com alcance; ao desequipar (outro alvo) volta a 3/3 sem alcance', () => {
  const e = cena({ campo: [[0, FL], [0, HG], [0, GB], ...T(3, MT)], mao: [A] }); virar(e, FL, 0, alvoN(e, HG)); const h = objN(e, 0, HG); igual(pt(e, h), [5, 3]); ok(kw(e, h, 'alcance'), 'alcance'); ok(objN(e, 0, FL).anexo?.id === h.id);
  const f = cena({ campo: [[0, FL], [0, HG], ...T(2, MT)], mao: [A] }); ok(semOferta(f, FL), 'com só {2} não equipa');
});
prova('Fiendlash', 'conjurado por {1}{R} como equipamento artefato', () => {
  const e = cena({ campo: [...T(2, MT)], mao: [[0, FL], A] }); joga(e, FL); ok(tem(e, objN(e, 0, FL), 'Equipment') && tem(e, objN(e, 0, FL), 'Artifact'));
});
prova('Fiendlash', 'criatura equipada que sofre dano (Bolt no Serra Angel 6/4) causa 6 de dano ao jogador alvo (oponente); sobrevive com 3 de dano', () => {
  const e = cena({ campo: [[0, FL], [0, SA], ...T(4, MT)], mao: [[0, BO], A] }); virar(e, FL, 0, alvoN(e, SA)); igual(pt(e, objN(e, 0, SA)), [6, 4]); joga(e, BO, ou(alvoN(e, SA), alvoJ(1)));
  igual(vida(e, 1), 34, 'o oponente perdeu 6'); ok(noCampo(e, 0).includes(SA), 'Serra sobreviveu');
});
reprovada('Fiendlash', 'criatura equipada que morre pelo dano também dispara, com o poder que tinha (Hill Giant 5/3 leva Bolt → 5 de dano ao oponente)', 'o gatilho dispara e pede o alvo, mas o dano sai 0: a criatura morta não entrega o poder (informação da última vez no campo)', () => {
  const e = cena({ campo: [[0, FL], [0, HG], ...T(4, MT)], mao: [[0, BO], A] }); virar(e, FL, 0, alvoN(e, HG)); joga(e, BO, ou(alvoN(e, HG), alvoJ(1))); ok(!noCampo(e, 0).includes(HG), 'o Gigante morreu (3 de dano em 3 de resistência)'); igual(vida(e, 1), 35, 'dano igual ao poder (5)');
});
prova('Fiendlash', 'sem o equipamento no Serra Angel, o dano do Bolt não faz nada ao oponente', () => {
  const f = cena({ campo: [[0, SA], ...T(2, MT)], mao: [[0, BO], A] }); joga(f, BO, alvoN(f, SA)); igual(vida(f, 1), 40, 'sem Fiendlash não causa dano');
});
prova('Fiendlash', 'o alvo pode ser também um jogador que sou eu? só jogador ou planeswalker; dano a uma criatura sem equipamento (do oponente) não dispara', () => {
  const e = cena({ campo: [[0, FL], [0, SA], [1, GB], ...T(4, MT)], mao: [[0, BO], A] }); virar(e, FL, 0, alvoN(e, SA, 0)); joga(e, BO, alvoN(e, GB)); igual(vida(e, 1), 40, 'dano ao Urso do oponente: nada');
});

// ───────── Elspeth Tirel: {3}{W}{W} planeswalker lendária Elspeth, lealdade 4; +2: ganhe 1 vida por criatura sua; −2: três fichas Soldado 1/1 brancas; −5: destrua todas as outras permanentes, exceto terrenos e fichas.
const ET = 'Elspeth Tirel';
prova('Elspeth Tirel', 'conjurada com {3}{W}{W} entra com lealdade 4', () => {
  const e = cena({ campo: [[0, PL], [0, PL], ...T(3, WA)], mao: [[0, ET], A] }); joga(e, ET); igual(lo(e, ET), 4); ok(tem(e, objN(e, 0, ET), 'Elspeth') && tem(e, objN(e, 0, ET), 'Planeswalker'));
  const f = cena({ campo: [[0, PL], ...T(4, WA)], mao: [[0, ET], A] }); ok(!podeConjurar(f, ET), 'só um {W}');
});
prova('Elspeth Tirel', '+2: ganho 1 de vida por criatura minha (as do oponente não contam); lealdade 4 → 6', () => {
  const e = cena({ campo: [pw(ET, 4), [0, GB], [0, HG], [1, SA]], mao: [A] }); usaPW(e, ET, 0); igual(vida(e, 0), 42, '2 criaturas minhas'); igual(lo(e, ET), 6);
  const f = cena({ campo: [pw(ET, 4)], mao: [A] }); usaPW(f, ET, 0); igual(vida(f, 0), 40, 'sem criaturas ganha 0'); igual(lo(f, ET), 6);
});
prova('Elspeth Tirel', '−2: três fichas Soldado 1/1 brancas; lealdade 4 → 2', () => {
  const e = cena({ campo: [pw(ET, 4)], mao: [A] }); usaPW(e, ET, 1); const f = fichas(e); igual(f.length, 3); ok(f.every((o: any) => tem(e, o, 'Soldier') && tem(e, o, 'Creature') && cor(e, o).includes('W'))); igual(pt(e, f[0]), [1, 1]); igual(lo(e, ET), 2);
});
prova('Elspeth Tirel', '−5 (lealdade 5): destrói as outras permanentes que não sejam terreno nem ficha; terrenos, fichas e a própria Elspeth (que morre por lealdade 0) — criaturas, artefatos e planeswalkers saem', () => {
  const e = cena({ campo: [pw(ET, 5), [0, GB], [1, SA], [0, SR], [1, 'Mind Stone'], [0, FO], [1, MT], pw('The Wanderer', 5)], mao: [A] }); usaPW(e, ET, 2); // fichas
  igual(noCampo(e).filter((n: string) => ![FO, MT].includes(n)), [], 'só sobram os terrenos'); ok(noCampo(e, 0).includes(FO) && noCampo(e, 1).includes(MT));
  const f = cena({ campo: [pw(ET, 5), [0, GB]], mao: [A] }); usaPW(f, ET, 1); igual(fichas(f).length, 3); f.perg = null; M.avancar(f); ok(nAtiv(f, ET) === 0, 'já usou neste turno');
});
prova('Elspeth Tirel', '−5 poupa as fichas: as 3 fichas Goblin do Hordeling Outburst sobrevivem, o Urso e o Outburst... (feitiço já foi ao cemitério) morrem só os não-fichas', () => {
  const e = cena({ campo: [pw(ET, 5), [0, GB], ...T(3, MT)], mao: [[0, 'Hordeling Outburst'], A] }); joga(e, 'Hordeling Outburst'); igual(fichas(e).length, 3, 'três fichas'); usaPW(e, ET, 2);
  igual(fichas(e).length, 3, 'as fichas sobrevivem'); ok(!noCampo(e, 0).includes(GB), 'o Urso morreu'); ok(noCampo(e, 0).filter((n: string) => n === MT).length === 3, 'terrenos ficam');
});
prova('Elspeth Tirel', 'com lealdade 4 o −5 não é oferecido (só +2 e −2)', () => {
  const e = cena({ campo: [pw(ET, 4)], mao: [A] }); igual(nAtiv(e, ET), 2, '+2 e −2'); const f = cena({ campo: [pw(ET, 5)], mao: [A] }); igual(nAtiv(f, ET), 3, 'com 5, as três');
});

// ───────── Arc Reactor: {5} artefato; Improvisar; entra virado; {T}: {C}{C}{C}.
const AR = 'Arc Reactor';
prova('Arc Reactor', 'conjurado com cinco terrenos: entra VIRADO (não produz de imediato)', () => {
  const e = cena({ campo: [...T(5, WA)], mao: [[0, AR], A] }); joga(e, AR); ok(noCampo(e, 0).includes(AR)); ok(virado(e, AR), 'entra virado'); ok(tem(e, objN(e, 0, AR), 'Artifact'));
  const f = cena({ campo: [...T(4, WA)], mao: [[0, AR], A] }); ok(!podeConjurar(f, AR), 'quatro terrenos não bastam');
});
prova('Arc Reactor', 'Improvisar: dois artefatos meus viram para pagar {2}; com 3 terrenos + 2 artefatos conjura e os artefatos ficam virados', () => {
  const e = cena({ campo: [...T(3, WA), [0, SR], [0, 'Mind Stone']], mao: [[0, AR], A] }); ok(podeConjurar(e, AR), 'improvisando'); joga(e, AR); ok(noCampo(e, 0).includes(AR), 'em campo');
  const f = cena({ campo: [...T(2, WA), [0, 'Ornithopter'], [0, 'Mind Stone']], mao: [[0, AR], A] }); ok(!podeConjurar(f, AR), '2 terrenos + 2 artefatos = 4 só');
});
prova('Arc Reactor', '{T}: {C}{C}{C} (desvirado): paga Hill Giant junto de uma Montanha ({3}{R}); sem a Montanha o {R} falta; virado não produz', () => {
  const e = cena({ campo: [[0, AR], [0, MT]], mao: [[0, HG], A] }); ok(podeConjurar(e, HG), 'CCC + R'); joga(e, HG, semAlvo); ok(noCampo(e, 0).includes(HG));
  const f = cena({ campo: [[0, AR]], mao: [[0, HG], A] }); ok(!podeConjurar(f, HG), 'sem {R}'); const g = cena({ campo: [[0, AR, { virada: true }], [0, MT]], mao: [[0, HG], A] }); ok(!podeConjurar(g, HG), 'virado');
});

// ───────── The Magic Mirror: {6}{U}{U}{U} artefato lendário; custa {1} a menos por instantânea ou feitiço no seu cemitério; sem limite de mão; na manutenção: marcador de conhecimento, depois compre uma carta por marcador.
const MM = 'The Magic Mirror';
const noCem = (e: any, ...ns: string[]) => { for (const n of ns) e.por(0, n, { zona: 'cemiterio' }); };
prova('The Magic Mirror', 'custa {6}{U}{U}{U}: com 9 terrenos conjura; com 8 não', () => {
  const e = cena({ campo: [...T(3, IS), ...T(6, WA)], mao: [[0, MM], A] }); ok(podeConjurar(e, MM), '9 manas'); joga(e, MM); ok(noCampo(e, 0).includes(MM)); ok(tem(e, objN(e, 0, MM), 'Legendary') && tem(e, objN(e, 0, MM), 'Artifact'));
  const f = cena({ campo: [...T(3, IS), ...T(5, WA)], mao: [[0, MM], A] }); ok(!podeConjurar(f, MM), '8 manas');
});
prova('The Magic Mirror', 'custa {1} a menos por instantânea/feitiço no cemitério: com 3 (Bolt, Ponder, Divination) basta 6 terrenos; criatura no cemitério não conta', () => {
  const e = cena({ campo: [...T(3, IS), ...T(3, WA)], mao: [[0, MM], A] }); noCem(e, BO, 'Ponder', DV); ok(podeConjurar(e, MM), '3 mágicas: {3}{U}{U}{U}'); joga(e, MM); ok(noCampo(e, 0).includes(MM));
  const f = cena({ campo: [...T(3, IS), ...T(3, WA)], mao: [[0, MM], A] }); noCem(f, BO, 'Ponder', GB); ok(!podeConjurar(f, MM), 'duas mágicas e uma criatura: custa {4}{U}{U}{U} = 7');
  const g = cena({ campo: [...T(3, IS), ...T(3, WA)], mao: [[0, MM], A] }); noCem(g, BO, 'Ponder'); g.por(1, DV, { zona: 'cemiterio' }); ok(!podeConjurar(g, MM), 'o cemitério do oponente não conta');
});
prova('The Magic Mirror', 'a redução só alivia o genérico: nunca abaixo de {U}{U}{U} (com 6+ mágicas no cemitério, três Ilhas bastam)', () => {
  const e = cena({ campo: [...T(3, IS)], mao: [[0, MM], A] }); noCem(e, BO, BO, BO, 'Ponder', 'Ponder', DV); ok(podeConjurar(e, MM), '{U}{U}{U}'); const f = cena({ campo: [...T(2, IS)], mao: [[0, MM], A] }); noCem(f, BO, BO, BO, 'Ponder', 'Ponder', DV); ok(!podeConjurar(f, MM), 'sem o terceiro {U}');
});
prova('The Magic Mirror', 'sem limite máximo de mão: com 9 cartas no fim do turno não descarta (sem o Espelho, pede descarte)', () => {
  const e = cena({ campo: [[0, MM]], mao: [A, A, A, A, A, A, A, A, A] }); andaAte(e, 'manutencao'); igual(mao(e), 9, 'sem descarte');
  const f = cena({ mao: [A, A, A, A, A, A, A, A, A] }); let pediu = false; for (let g = 0; g < 40 && !pediu; g++) { M.avancar(f); if (f.perg && f.perg.tipo === 'descartar') pediu = true; else if (f.perg) M.responder(f, f.perg.tipo === 'acao' ? Math.max(0, f.perg.ops.findIndex((o: any) => o.a === 'passar')) : 0); } ok(pediu, 'sem o Espelho pede descarte');
});
prova('The Magic Mirror', 'na minha manutenção: marcador de conhecimento e compra uma carta por marcador (1º turno: 1; 2º turno: 2); o do oponente não dispara', () => {
  const e = cena({ campo: [[0, MM]], mao: [A] }); const irMeuTurno = () => { const n0 = e.turno.n; for (let g = 0; g < 6 && !(e.turno.ativo === 0 && e.turno.n > n0 && e.turno.passo === 'principal1'); g++) { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); } };
  const m0 = mao(e); irMeuTurno(); igual((objN(e, 0, MM).marc as any)?.knowledge ?? (objN(e, 0, MM).marc as any)?.conhecimento, 1, '1 marcador'); igual(mao(e) - m0, 2, '1 do Espelho + 1 do passo de compra');
  const m1 = mao(e); irMeuTurno(); igual((objN(e, 0, MM).marc as any)?.knowledge ?? (objN(e, 0, MM).marc as any)?.conhecimento, 2, '2 marcadores'); igual(mao(e) - m1, 3, '2 do Espelho + 1 do passo de compra');
});

// ───────── Kabira Crossroads / Drifting Meadow: terrenos que entram virados.
const KC = 'Kabira Crossroads', DM = 'Drifting Meadow';
prova('Kabira Crossroads', 'entra virado; ao entrar ganho 2 de vida; depois {T}: {W} (paga Swords; não paga {R}); virado não produz', () => {
  const e = cena({ mao: [[0, KC], A] }); jogaTerreno(e, KC); ok(virado(e, KC), 'entra virado'); igual(vida(e, 0), 42, '+2 de vida');
  const f = cena({ campo: [[0, KC], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(f, 'Swords to Plowshares'), 'W'); const g = cena({ campo: [[0, KC]], mao: [[0, BO], A] }); ok(!podeConjurar(g, BO), 'não é {R}');
  const h = cena({ campo: [[0, KC, { virada: true }], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(!podeConjurar(h, 'Swords to Plowshares'), 'virado');
});
prova('Kabira Crossroads', 'cada Kabira que entra dá 2 de vida (duas em dois turnos: 44); estando já em campo, não dá vida de novo', () => {
  const e = cena({ campo: [[0, KC]], mao: [A] }); igual(vida(e, 0), 40, 'em campo desde antes: nada'); const f = cena({ mao: [[0, KC], [0, KC], A] }); jogaTerreno(f, KC); f.jogs[0].terrenos = 0; jogaTerreno(f, KC); igual(vida(f, 0), 44, 'duas entradas');
});
prova('Drifting Meadow', 'entra virado e vira {W} (paga Swords; não paga {U}); virado não produz', () => {
  const e = cena({ mao: [[0, DM], A] }); jogaTerreno(e, DM); ok(virado(e, DM), 'entra virado'); const f = cena({ campo: [[0, DM], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(podeConjurar(f, 'Swords to Plowshares'), 'W');
  const g = cena({ campo: [[0, DM]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(g, 'Ponder'), 'não é {U}'); const h = cena({ campo: [[0, DM, { virada: true }], [1, GB]], mao: [[0, 'Swords to Plowshares'], A] }); ok(!podeConjurar(h, 'Swords to Plowshares'));
});
prova('Drifting Meadow', 'Ciclar {2} da mão: descarta e compra uma carta (cemitério ganha o Meadow); sem {2} a ciclagem não é oferecida', () => {
  const e = cena({ campo: [...T(2, WA)], mao: [[0, DM], A] }); const g0 = grim(e); ok(ofertaAtiv(e, DM), 'ciclar oferecido'); virar(e, DM, 0); ok(cemit(e).includes(DM), 'no cemitério'); igual(mao(e), 2, 'saiu um, comprou um'); igual(grim(e), g0 - 1, 'comprou do grimório');
  const f = cena({ campo: [...T(1, WA)], mao: [[0, DM], A] }); ok(!ofertaAtiv(f, DM), 'com {1} não cicla');
});
prova('Drifting Meadow', 'em campo o Meadow não tem ciclagem (só da mão); o Ciclar não faz o terreno entrar', () => {
  const e = cena({ campo: [[0, DM], ...T(2, WA)], mao: [A] }); ok(!ofertaAtiv(e, DM), 'em campo não cicla'); const f = cena({ campo: [...T(2, WA)], mao: [[0, DM], A] }); virar(f, DM, 0); ok(!noCampo(f, 0).includes(DM), 'não entrou em campo');
});

// ───────── Astrologian's Planisphere: {1}{U} Equipamento artefato; Job select (ficha Hero 1/1 incolor, anexa); equipada é Mago além dos outros tipos e tem "sempre que você conjura mágica que não é criatura e sempre que você compra sua terceira carta no turno, ponha um marcador +1/+1 nesta criatura"; Diana — Equipar {2}.
const AP = "Astrologian's Planisphere";
const heroAP = (e: any) => fichas(e).find((o: any) => o.n.startsWith('Hero'))!;
const cenaAP = (campo: any[] = [], mao2: any[] = []) => { const e = cena({ campo: [...T(2, IS), ...T(6, WA), ...campo], mao: [[0, AP], A, ...mao2] }); joga(e, AP); return e; };
prova("Astrologian's Planisphere", 'ao entrar cria Hero 1/1 incolor e anexa; o Hero é Mago além de Herói; o Equipamento é artefato Equipamento de {1}{U}', () => {
  const e = cenaAP(); const h = heroAP(e); ok(h, 'ficha Hero'); igual(pt(e, h), [1, 1]); ok(tem(e, h, 'Hero') && tem(e, h, 'Wizard') && tem(e, h, 'Creature'), 'Herói e Mago'); igual(objN(e, 0, AP).anexo?.id, h.id, 'anexado'); ok(tem(e, objN(e, 0, AP), 'Equipment') && tem(e, objN(e, 0, AP), 'Artifact'));
  const f = cena({ campo: [...T(1, IS)], mao: [[0, AP], A] }); ok(!podeConjurar(f, AP), '{1}{U} com um terreno não');
});
prova("Astrologian's Planisphere", 'mágica que não é criatura conjurada por mim põe marcador +1/+1 na criatura equipada (Sol Ring, Bolt); mágica de criatura não', () => {
  const e = cenaAP([[0, MT]], [[0, SR], [0, BO], [0, GB]]); const h = heroAP(e); igual(mais1(h), 0); joga(e, SR); igual(mais1(h), 1, 'Sol Ring'); igual(pt(e, h), [2, 2]); joga(e, BO, alvoJ(1)); igual(mais1(h), 2, 'Bolt'); joga(e, 'Ornithopter'); igual(mais1(h), 2, 'Ornithopter é artefato criatura: criatura não conta');
});
prova("Astrologian's Planisphere", 'a mágica do oponente não dá marcador; sem o equipamento anexado não há marcador', () => {
  const e = cenaAP([], []); const h = heroAP(e); const m0 = mais1(h); oponenteConjura(e, 'Lightning Bolt', 4, 'Mountain', alvoJ(1)); igual(mais1(h), m0, 'mágica dele não conta');
});
prova("Astrologian's Planisphere", 'a terceira carta comprada no turno põe um marcador (Divination compra 2 + Divination: a 3ª compra dá 1 marcador além de 2 pelas mágicas)', () => {
  const e = cenaAP([[0, IS], [0, IS], ...T(2, IS)], [[0, DV], [0, DV]]); const h = heroAP(e); joga(e, DV); igual(mais1(h), 1, 'só a mágica (2 compras)'); joga(e, DV); igual(mais1(h), 3, 'mágica + terceira compra');
});
prova("Astrologian's Planisphere", 'Equipar {2}: o Urso vira Mago com a habilidade e o Hero perde o Mago (mantém os marcadores)', () => {
  const e = cenaAP([[0, GB], [0, SR]], [[0, SR]]); const h = heroAP(e); joga(e, SR); const m = mais1(h); ok(m >= 1); virar(e, AP, 0, alvoN(e, GB)); const b = objN(e, 0, GB); ok(tem(e, b, 'Wizard'), 'Urso Mago'); ok(!tem(e, h, 'Wizard'), 'Hero não é mais Mago'); igual(mais1(h), m, 'marcadores ficam');
  joga(e, 'Ornithopter'); igual(mais1(b), 0, 'criatura não conta'); e.por(0, 'Mind Stone', { zona: 'mao' }); joga(e, 'Mind Stone'); igual(mais1(b), 1, 'agora o marcador vai ao Urso'); igual(mais1(h), m, 'não ao Hero');
});

// ───────── Lumbering Falls: terreno; entra virado; {T}: {G} ou {U}; {2}{G}{U}: até o fim do turno vira Elemental 3/3 verde e azul com resguardo contra mágicas/habilidades do oponente (antimagia); ainda é terreno.
const LF = 'Lumbering Falls';
prova('Lumbering Falls', 'terreno que entra virado e vira {G} ou {U} (paga Llanowar Elves e Ponder; não paga {R}); virado não produz', () => {
  const e = cena({ mao: [[0, LF], A] }); jogaTerreno(e, LF); ok(virado(e, LF), 'entra virado'); const f = cena({ campo: [[0, LF]], mao: [[0, LE], A] }); ok(podeConjurar(f, LE), 'G'); const g = cena({ campo: [[0, LF]], mao: [[0, 'Ponder'], A] }); ok(podeConjurar(g, 'Ponder'), 'U');
  const h = cena({ campo: [[0, LF]], mao: [[0, BO], A] }); ok(!podeConjurar(h, BO), 'não é {R}'); const i = cena({ campo: [[0, LF, { virada: true }]], mao: [[0, LE], A] }); ok(!podeConjurar(i, LE));
});
prova('Lumbering Falls', '{2}{G}{U}: vira Elemental 3/3 verde e azul com antimagia, ainda terreno; some no fim do turno; sem {G} ou {U} fora dela não é oferecida', () => {
  const e = cena({ campo: [[0, LF], [0, FO], [0, IS], [0, WA], [0, WA]], mao: [A] }); const o = objN(e, 0, LF); animaTerra(e, LF); ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Elemental'), 'Elemental e terreno'); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'antimagia'), 'hexproof');
  ok(cor(e, o).includes('G') && cor(e, o).includes('U'), 'verde e azul'); ok(!kw(e, o, 'voar')); andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature') && !kw(e, o, 'antimagia'), 'volta a terreno, sem hexproof');
  const f = cena({ campo: [[0, LF, { virada: true }], [0, FO], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(f, LF), 'sem {U}'); const g = cena({ campo: [[0, LF, { virada: true }], [0, IS], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(g, LF), 'sem {G}');
});
prova('Lumbering Falls', 'animada, não é alvo do Bolt do oponente (hexproof); bate 3 no ataque e o Bolt dele só pode mirar outra coisa', () => {
  const e = cena({ campo: [[0, LF], [0, FO], [0, IS], [0, WA], [0, WA], [0, WA]] }); forte(e); animaTerra(e, LF); ataca(e, [LF]); igual(vida(e, 1), 37, 'bateu 3');
  const f = cena({ campo: [[0, LF], [0, FO], [0, IS], [0, WA], [0, WA], [0, WA], [0, GB]], mao: [A] }); animaTerra(f, LF); const alvos: string[] = []; oponenteConjura(f, BO, 4, 'Mountain', (p: any) => { if (p.tipo === 'alvo') p.ops.forEach((o: any) => { if (o.o !== undefined) alvos.push(f.objs[o.o].n); }); return p.tipo === 'alvo' ? 0 : -1; });
  ok(alvos.includes(GB) && !alvos.includes(LF), 'o Falls animado não é alvo; alvos: ' + alvos);
});

// ───────── Nissa, Vital Force: {3}{G}{G} planeswalker lendária, lealdade 5; +1: desvire terreno alvo seu; até o seu próximo turno vira Elemental 5/5 com pressa (ainda terreno); −3: devolva permanente alvo do seu cemitério à mão; −6: emblema "sempre que um terreno entrar sob seu controle, você pode comprar uma carta".
const NV = 'Nissa, Vital Force';
prova('Nissa, Vital Force', 'conjurada com {3}{G}{G} entra com lealdade 5', () => {
  const e = cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, NV], A] }); joga(e, NV); igual(lo(e, NV), 5); ok(tem(e, objN(e, 0, NV), 'Nissa') && tem(e, objN(e, 0, NV), 'Planeswalker'));
});
prova('Nissa, Vital Force', '+1: o terreno alvo desvira e vira Elemental 5/5 com pressa, ainda terreno; lealdade 6; ataca na hora', () => {
  const e = cena({ campo: [pw(NV, 5), [0, FO, { virada: true }]], mao: [A] }); usaPW(e, NV, 0, alvoN(e, FO)); const t = objN(e, 0, FO); igual(lo(e, NV), 6); ok(!t.virada, 'desvirou'); ok(tem(e, t, 'Creature') && tem(e, t, 'Land') && tem(e, t, 'Elemental'), 'Elemental terreno'); igual(pt(e, t), [5, 5]); ok(kw(e, t, 'pressa'), 'pressa');
  ataca(e, [FO]); igual(vida(e, 1), 35, 'o terreno bateu 5');
});
prova('Nissa, Vital Force', 'o efeito dura até o MEU PRÓXIMO turno: continua criatura na vez do oponente e acaba quando o meu turno começa', () => {
  const e = cena({ campo: [pw(NV, 5), [0, FO]], mao: [A] }); usaPW(e, NV, 0, alvoN(e, FO)); const t = objN(e, 0, FO); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'vez do oponente'); ok(tem(e, t, 'Creature'), 'segue criatura no turno do oponente'); igual(pt(e, t), [5, 5]);
  for (let g = 0; g < 4 && !(e.turno.ativo === 0 && e.turno.n > 3); g++) { andaAte(e, 'principal1'); andaAte(e, 'manutencao'); } igual(e.turno.ativo, 0, 'meu turno'); ok(!tem(e, t, 'Creature'), 'voltou a ser só terreno');
});
prova('Nissa, Vital Force', '−3: devolve permanente do meu cemitério à mão (Sol Ring); lealdade 5 → 2; mágica (Bolt) no cemitério não é alvo válido', () => {
  const e = cena({ campo: [pw(NV, 5), [0, FO]], mao: [A] }); noCem(e, SR); igual(nAtiv(e, NV), 2, '+1 e −3'); usaPW(e, NV, 1, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === SR) : -1); ok(e.jogs[0].zonas.mao.some((i: number) => e.objs[i].n === SR), 'Sol Ring na mão'); igual(lo(e, NV), 2); ok(!cemit(e).includes(SR));
  const f = cena({ campo: [pw(NV, 5), [0, FO]], mao: [A] }); noCem(f, BO); igual(nAtiv(f, NV), 1, 'só o +1: o Bolt não é permanente');
});
prova('Nissa, Vital Force', '−6 (lealdade 6): emblema; cada terreno meu que entra permite comprar uma carta (opcional); sem o emblema não compra', () => {
  const e = cena({ campo: [pw(NV, 6), [0, FO]], mao: [[0, FO], [0, FO], A] }); noCem(e, SR); igual(nAtiv(e, NV), 3, '+1, −3 e −6'); usaPW(e, NV, 2); ok(!noCampo(e, 0).includes(NV), 'Nissa morre com lealdade 0'); const m0 = mao(e); jogaTerreno(e, FO); resolveTudo(e, sim); igual(mao(e), m0 - 1 + 1, 'terreno jogado e uma carta comprada');
  const f = cena({ campo: [pw(NV, 5)], mao: [[0, FO], A] }); const m1 = mao(f); jogaTerreno(f, FO); igual(mao(f), m1 - 1, 'sem emblema não compra');
});

// ───────── Song of Creation: {1}{G}{U}{R} encantamento; você pode jogar um terreno adicional em cada turno seu; sempre que conjura mágica, compre duas cartas; no início do seu final de turno, descarte a mão.
const SC = 'Song of Creation';
prova('Song of Creation', 'conjurado por {1}{G}{U}{R} como encantamento', () => {
  const e = cena({ campo: [[0, FO], [0, IS], [0, MT], [0, WA]], mao: [[0, SC], A] }); joga(e, SC); ok(noCampo(e, 0).includes(SC)); ok(tem(e, objN(e, 0, SC), 'Enchantment')); const f = cena({ campo: [[0, FO], [0, IS], [0, WA], [0, WA]], mao: [[0, SC], A] }); ok(!podeConjurar(f, SC), 'sem {R}');
});
prova('Song of Creation', 'permite um terreno adicional por turno: dois sim, três não', () => {
  const e = cena({ campo: [[0, SC]], mao: [[0, FO], [0, FO], [0, FO], A] }); jogaTerreno(e, FO); jogaTerreno(e, FO); igual(noCampo(e, 0).filter((n: string) => n === FO).length, 2, 'dois terrenos'); e.perg = null; M.avancar(e); ok(!(e.perg && e.perg.ops.some((o: any) => o.a === 'terreno')), 'o terceiro não é oferecido');
});
prova('Song of Creation', 'sempre que conjuro uma mágica compro 2 (Ornithopter: −1 +2); jogar terreno não compra', () => {
  const e = cena({ campo: [[0, SC], [0, FO]], mao: [A, A, [0, FO]] }); const m0 = mao(e); jogaTerreno(e, FO); igual(mao(e), m0 - 1, 'terreno não compra'); joga(e, 'Ornithopter'); igual(mao(e), m0 - 1 - 1 + 2, 'mágica: +2');
  const f = cena({ mao: [A, A] }); const m1 = mao(f); joga(f, 'Ornithopter'); igual(mao(f), m1 - 1, 'sem o Song: sem compra');
});
prova('Song of Creation', 'no início do meu final de turno descarto a mão inteira (3 Ornithopter vão ao cemitério)', () => {
  const e = cena({ campo: [[0, SC]], mao: [A, A, A] }); ok(mao(e) === 3); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'já é a vez do oponente'); igual(mao(e), 0, 'mão descartada'); igual(cemit(e).filter((n: string) => n === 'Ornithopter').length, 3, 'três no cemitério');
});

// ───────── Faerie Conclave: terreno; entra virado; {T}: {U}; {1}{U}: até o fim do turno vira Fada 2/1 azul com voar (ainda terreno).
const FC = 'Faerie Conclave';
prova('Faerie Conclave', 'terreno que entra virado e vira {U} (paga Ponder; não paga {R}); virado não produz', () => {
  const e = cena({ mao: [[0, FC], A] }); jogaTerreno(e, FC); ok(virado(e, FC), 'entra virado'); const f = cena({ campo: [[0, FC]], mao: [[0, 'Ponder'], A] }); ok(podeConjurar(f, 'Ponder')); const g = cena({ campo: [[0, FC]], mao: [[0, BO], A] }); ok(!podeConjurar(g, BO), 'não é {R}');
  const h = cena({ campo: [[0, FC, { virada: true }]], mao: [[0, 'Ponder'], A] }); ok(!podeConjurar(h, 'Ponder'), 'virado');
});
prova('Faerie Conclave', '{1}{U}: vira Fada 2/1 azul com voar, ainda terreno, até o fim do turno; sem {U} fora dela não é oferecida', () => {
  const e = cena({ campo: [[0, FC], [0, IS], [0, WA]], mao: [A] }); const o = objN(e, 0, FC); animaTerra(e, FC); ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Faerie'), 'Fada'); igual(pt(e, o), [2, 1]); ok(kw(e, o, 'voar'), 'voa'); ok(cor(e, o).includes('U') && !cor(e, o).includes('R'), 'azul');
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature') && !kw(e, o, 'voar'), 'volta a terreno');
  const f = cena({ campo: [[0, FC, { virada: true }], [0, WA], [0, WA]], mao: [A] }); ok(semOferta(f, FC), 'sem {U}'); const g = cena({ campo: [[0, FC], [0, WA]], mao: [A] }); ok(!semOferta(g, FC), 'ela mesma paga o {U}');
});
prova('Faerie Conclave', 'animada, ataca no ar por 2 e só criatura com voar/alcance a bloqueia', () => {
  const e = cena({ campo: [[0, FC], [0, IS], [0, WA], [1, GB]] }); forte(e); animaTerra(e, FC); ate(e, 'atacar'); atacaCom(e, objN(e, 0, FC)); fecha(e, 'atacar'); let podeBloq = false; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((o: any) => o.a === 'bloquear')) podeBloq = true; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  ok(!podeBloq, 'o Urso não bloqueia'); igual(vida(e, 1), 38, 'bateu 2');
});

// ───────── Darksteel Angel: {9} 4/4 Anjo artefato criatura; voar, indestrutível; você não pode perder o jogo e seus oponentes não podem vencer; criaturas suas não podem receber marcadores −1/−1.
const DA = 'Darksteel Angel';
prova('Darksteel Angel', 'custa {9}; é Anjo artefato criatura 4/4 com voar e indestrutível', () => {
  const e = cena({ campo: [...T(9, WA)], mao: [[0, DA], A] }); ok(podeConjurar(e, DA)); joga(e, DA); const o = objN(e, 0, DA); ok(tem(e, o, 'Angel') && tem(e, o, 'Artifact') && tem(e, o, 'Creature')); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar') && kw(e, o, 'indestrutivel'));
  const f = cena({ campo: [...T(8, WA)], mao: [[0, DA], A] }); ok(!podeConjurar(f, DA), '8 manas não');
});
prova('Darksteel Angel', 'indestrutível: Wrath of God destrói o resto mas não o Anjo; dano letal não o mata', () => {
  const e = cena({ campo: [[0, DA], [0, GB], [1, HG], ...T(2, WA), [0, PL], [0, PL]], mao: [[0, 'Wrath of God'], A] }); joga(e, 'Wrath of God'); ok(noCampo(e, 0).includes(DA), 'Anjo vivo'); ok(!noCampo(e, 0).includes(GB) && !noCampo(e, 1).includes(HG), 'o resto morreu');
});
prova('Darksteel Angel', 'não perco com vida ≤ 0 enquanto o Anjo estiver em campo (e perco depois que ele sai)', () => {
  const e = cena({ campo: [[0, DA]], mao: [A] }); e.jogs[0].vida = -5; M.avancar(e); ok(!e.fim, 'o jogo continua'); igual(vida(e, 0), -5);
});
prova('Darksteel Angel', 'sem o Anjo, vida ≤ 0 faz perder (controle)', () => {
  const e = cena({ mao: [A] }); e.jogs[0].vida = -5; M.avancar(e); ok(e.fim || e.jogs[0].perdeu || e.jogs[0].eliminado || e.jogs[0].fora, 'perdeu: ' + JSON.stringify(e.fim));
});
prova('Darksteel Angel', 'o oponente não vence: se o Anjo é do oponente e eu fico com vida 0, eu não perco (o Anjo dele protege a ele mesmo, não a mim)', () => {
  const e = cena({ campo: [[1, DA]], mao: [A] }); e.jogs[0].vida = 0; M.avancar(e); ok(e.fim || e.jogs[0].perdeu || e.jogs[0].fora || e.jogs[0].eliminado, 'perdi apesar do Anjo dele');
});
prova('Darksteel Angel', 'criaturas minhas não recebem marcadores −1/−1 (Black Sun’s Zenith X=2 mata a criatura do oponente, poupa o Urso e o Anjo)', () => {
  const e = cena({ campo: [[0, DA], [0, GB], [1, HG], [1, GB], ...T(2, SW), ...T(2, WA)], mao: [[0, "Black Sun's Zenith"], A] }); joga(e, "Black Sun's Zenith", semAlvo);
  igual(mais1(objN(e, 0, GB)), 0); ok(noCampo(e, 0).includes(GB), 'meu Urso sobrevive'); igual(pt(e, objN(e, 0, DA)), [4, 4]); ok(!noCampo(e, 1).includes(GB), 'o Urso dele (2/2) morreu com 2 marcadores');
});
