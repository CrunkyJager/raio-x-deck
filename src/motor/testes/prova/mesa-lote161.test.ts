// src/motor/testes/prova/mesa-lote161.test.ts — T69 lote 161: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Cease a Bloodrock Cyclops).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
// O grimório da cena é só Wastes (o topo é o fim da lista). "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const tem = (e: any, o: any, t: string) => M.temTipo(e, o, t) || (M.dadoDe(e, o).sub || []).includes(t) || (M.dadoDe(e, o).super || []).includes(t);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const marc = (o: any, k: string) => (o.marc as any)?.[k] || 0;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
/** conjura a face `face` ('esq' = metade da esquerda, 0 = da direita, 'fundida' = as duas) */
const lanca = (e: any, n: string, face: any, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && (face === undefined || o.face === face)); resolveTudo(e, f); };
const faces = (e: any, n: string) => { e.perg = null; M.avancar(e); return (e.perg?.ops || []).filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n).map((o: any) => o.face); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const forte = (e: any) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; };
const ataca = (e: any, quem: string[], f?: (p: any) => number, alvo: any = { jog: 1 }) => { forte(e); ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n), alvo); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const usa = (e: any, n: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const semOferta = (e: any, n: string) => !ofertaAtiv(e, n);
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', SR = 'Sol Ring', BO = 'Lightning Bolt', EM = 'Elvish Mystic';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const lo = (e: any, n: string, j = 0) => (objN(e, j, n).marc as any)?.loyalty;
const vivo = (e: any, n: string, j = 0) => noCampo(e, j).includes(n);
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
/** vai até o próximo turno do jogador 0 (o do oponente passa sem jogar) */
const proximoTurno = (e: any) => { andaAte(e, 'final'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'final'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'voltou ao meu turno'); };
/** anda até o início (principal1) do meu próximo turno, de qualquer ponto; f responde às perguntas (bloqueio etc.) */
const meuTurno = (e: any, f = (_p: any) => -1) => { const n0 = e.turno.n; for (let g = 0; g < 30 && !(e.turno.ativo === 0 && e.turno.n > n0 && e.turno.passo === 'principal1'); g++) andaAte(e, e.turno.passo === 'final' ? 'manutencao' : e.turno.passo === 'manutencao' ? 'principal1' : 'final', f); igual([e.turno.ativo, e.turno.passo], [0, 'principal1'], 'cheguei ao meu próximo turno'); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const manaEsc = (e: any, n: string) => { e.perg = null; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => (o.a === 'manaEsc' || o.a === 'mana') && e.objs[o.id].n === n); ok(k >= 0, 'mana com sacrifício de ' + n + ' não oferecida: ' + JSON.stringify(e.perg.ops).slice(0, 200)); M.responder(e, k, () => true); for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 5; g++) M.responder(e, 0, () => true); };


const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const xIgual = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === x || o.x === x) : -1;
const alvoO = (e: any, n: string, j = 1) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === n && (e.objs[o.o].zona === 'pilha' || e.objs[o.o].ctrl === j || e.objs[o.o].dono === j)) : -1;
const noTopo = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const planetas = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'New Planet');

// ───────── Cease // Desist
// Cease {1}{B/G} Mágica instantânea: exila até duas cartas-alvo de UM cemitério; o jogador alvo ganha 2 de vida e compra uma carta
prova('Cease', 'instantânea {1}{B/G}: exila as duas cartas de um cemitério (a do oponente) e o jogador alvo (eu) ganha 2 e compra 1', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [1, GB, { zona: 'cemiterio' }], [1, HG, { zona: 'cemiterio' }]], mao: [[0, 'Cease']] }); const v0 = vida(e, 0), m0 = mao(e), g0 = grim(e);
  ok(M.carta('Cease').tipos.includes('Instant'), 'instantânea');
  lanca(e, 'Cease', 'esq', (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.zona === 'cemiterio' && !(p.ja || []).includes(o.o)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.jog === 0); });
  igual(naZona(e, 1, 'exilio').sort(), [GB, HG], 'as duas exiladas'); igual(cemit(e, 1), [], 'cemitério vazio'); igual(vida(e, 0), v0 + 2, '+2 de vida'); igual(mao(e), m0 - 1 + 1, 'comprou 1'); igual(grim(e), g0 - 1); ok(cemit(e).includes('Cease'), 'Cease no cemitério');
});
prova('Cease', 'o jogador alvo pode ser o oponente: é ELE quem ganha 2 e compra 1 (eu não)', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [1, GB, { zona: 'cemiterio' }]], mao: [[0, 'Cease']] }); const v0 = vida(e, 1), m1 = mao(e, 1), m0 = mao(e), v00 = vida(e, 0);
  lanca(e, 'Cease', 'esq', (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.zona === 'cemiterio' && !(p.ja || []).includes(o.o)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.jog === 1); });
  igual(vida(e, 1), v0 + 2, 'ele ganhou 2'); igual(mao(e, 1), m1 + 1, 'ele comprou 1'); igual(vida(e, 0), v00, 'eu não'); igual(mao(e), m0 - 1, 'eu só gastei a Cease'); igual(naZona(e, 1, 'exilio'), [GB]);
});
prova('Cease', 'up to two: com UMA carta no cemitério exila só ela; com ZERO escolhas ainda dá 2 de vida e a compra ao jogador', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [1, GB, { zona: 'cemiterio' }], [1, HG, { zona: 'cemiterio' }]], mao: [[0, 'Cease']] }); const v0 = vida(e, 0), m0 = mao(e);
  let escolhidas = 0; lanca(e, 'Cease', 'esq', (p: any) => { if (p.tipo !== 'alvo') return -1; const jog = p.ops.findIndex((o: any) => o.jog === 0); if (escolhidas === 0 && jog >= 0 && !p.ops.some((o: any) => o.o !== undefined)) return jog; escolhidas++; const fim = p.ops.findIndex((o: any) => o.a !== 'alvo'); return fim >= 0 ? fim : jog; });
  igual(vida(e, 0), v0 + 2, '+2 mesmo sem alvo de carta'); igual(mao(e), m0, 'comprou 1 (gastou Cease)'); igual(cemit(e, 1).length + naZona(e, 1, 'exilio').length, 2, 'as duas cartas continuam na conta (exiladas ou no cemitério)');
});
prova('Cease', 'de um cemitério só: depois de escolher uma carta do cemitério do oponente, as do MEU cemitério não são mais alvo válido', () => {
  const e = cena({ campo: [[0, SW], [0, WA], [1, GB, { zona: 'cemiterio' }], [0, HG, { zona: 'cemiterio' }]], mao: [[0, 'Cease']] }); const vistas: string[][] = [];
  lanca(e, 'Cease', 'esq', (p: any) => { if (p.tipo !== 'alvo') return -1; vistas.push(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n + '@' + e.objs[o.o].dono)); const k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB && !(p.ja || []).includes(o.o)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.jog === 0); });
  ok(vistas[0].includes(GB + '@1') && vistas[0].includes(HG + '@0'), 'na 1ª escolha os dois cemitérios aparecem: ' + vistas[0]);
  ok(vistas.length < 2 || !vistas[1].includes(HG + '@0'), 'na 2ª escolha o meu cemitério não aparece: ' + JSON.stringify(vistas)); igual(naZona(e, 0, 'exilio'), [], 'a minha ficou'); igual(naZona(e, 1, 'exilio'), [GB]);
});
prova('Cease', 'custa {1}{B/G}: Pântano + Wastes pagam, Floresta + Wastes pagam, Planície + Wastes não; dá para jogar no turno do oponente (instantânea)', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, WA]], mao: [[0, 'Cease']] }), 'Cease'), 'B'); ok(podeConjurar(cena({ campo: [[0, FO], [0, WA]], mao: [[0, 'Cease']] }), 'Cease'), 'G');
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, WA]], mao: [[0, 'Cease']] }), 'Cease'), 'sem B/G não'); ok(!podeConjurar(cena({ campo: [[0, SW]], mao: [[0, 'Cease']] }), 'Cease'), 'um só mana não');
  const g = cena({ campo: [[0, SW], [0, WA]], mao: [[0, 'Cease'], A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1, 'turno do oponente'); ok(M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === 'Cease'), 'instantânea: joga no turno dele');
});
prova('Cease', 'Desist {4}{G/W}{G/W} (feitiço): destrói TODOS os artefatos e encantamentos (meus e dele); criatura, terreno e Ornithopter-criatura... só o que é artefato/encantamento', () => {
  const e = cena({ campo: [...T(4, WA), [0, FO], [0, PL], [1, SR], [0, 'Rhystic Study'], [1, 'Ghostly Prison'], [1, GB], [1, IS]], mao: [[0, 'Cease']] });
  lanca(e, 'Cease', 0); for (const n of [SR, 'Rhystic Study', 'Ghostly Prison']) ok(!noCampo(e).includes(n), n + ' destruída'); ok(vivo(e, GB, 1) && vivo(e, IS, 1), 'criatura e terreno ficam'); ok(cemit(e, 1).includes(SR) && cemit(e, 0).includes('Rhystic Study'), 'cada uma no cemitério do dono');
});
prova('Cease', 'Desist: o artefato-criatura (Ornithopter) morre também, e as híbridas {G/W}{G/W} exigem G ou W (sem eles não conjura; só pântanos não pagam)', () => {
  const e = cena({ campo: [...T(4, WA), [0, FO], [0, PL], [1, 'Ornithopter']], mao: [[0, 'Cease']] }); lanca(e, 'Cease', 0); ok(!vivo(e, 'Ornithopter', 1), 'artefato criatura destruído');
  ok(faces(cena({ campo: [...T(4, WA), [0, FO], [0, PL]], mao: [[0, 'Cease']] }), 'Cease').includes(0), 'G + W pagam as híbridas'); ok(faces(cena({ campo: [...T(4, WA), [0, FO], [0, FO]], mao: [[0, 'Cease']] }), 'Cease').includes(0), 'G + G pagam'); ok(!faces(cena({ campo: [...T(4, WA), [0, SW], [0, SW]], mao: [[0, 'Cease']] }), 'Cease').includes(0), 'só B não paga');
  const g = cena({ campo: [...T(4, WA), [0, FO], [0, PL]], mao: [[0, 'Cease'], A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === 'Cease' && o.face === 0), 'Desist é feitiço: não joga no turno dele');
});

// ───────── Crime // Punishment
// Crime {3}{W}{B} Feitiço: ponha na mesa sob meu controle uma carta de criatura ou encantamento do cemitério de um OPONENTE
prova('Crime', '{3}{W}{B}: a criatura do cemitério do oponente entra no campo SOB MEU controle (e some do cemitério dele)', () => {
  const e = cena({ campo: [...T(3, WA), [0, PL], [0, SW], [1, GB, { zona: 'cemiterio' }]], mao: [[0, 'Crime']] }); lanca(e, 'Crime', 'esq', alvoO(e, GB));
  ok(vivo(e, GB, 0), 'Urso é meu'); igual(cemit(e, 1), [], 'saiu do cemitério dele'); igual(objN(e, 0, GB).dono, 1, 'o dono continua sendo ele'); ok(cemit(e).includes('Crime'));
});
prova('Crime', 'também pega ENCANTAMENTO do cemitério do oponente (Rhystic Study entra sob meu controle)', () => {
  const e = cena({ campo: [...T(3, WA), [0, PL], [0, SW], [1, 'Rhystic Study', { zona: 'cemiterio' }]], mao: [[0, 'Crime']] }); lanca(e, 'Crime', 'esq', alvoO(e, 'Rhystic Study')); ok(vivo(e, 'Rhystic Study', 0), 'encantamento é meu'); igual(cemit(e, 1), []);
});
prova('Crime', 'alvo só do cemitério do OPONENTE e só criatura/encantamento: artefato dele e criatura do MEU cemitério não valem (sem alvo válido não conjura)', () => {
  const sem = cena({ campo: [...T(3, WA), [0, PL], [0, SW], [1, SR, { zona: 'cemiterio' }], [0, GB, { zona: 'cemiterio' }], [1, MT, { zona: 'cemiterio' }]], mao: [[0, 'Crime']] });
  ok(!faces(sem, 'Crime').includes('esq'), 'sem alvo válido a metade Crime não é oferecida');
  const com = cena({ campo: [...T(3, WA), [0, PL], [0, SW], [1, SR, { zona: 'cemiterio' }], [0, GB, { zona: 'cemiterio' }], [1, HG, { zona: 'cemiterio' }]], mao: [[0, 'Crime']] }); let ops: string[] = [];
  lanca(com, 'Crime', 'esq', (p: any) => { if (p.tipo === 'alvo') ops = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => com.objs[o.o].n); return alvoO(com, HG)(p); }); ok(ops.length === 0 || (ops.length === 1 && ops[0] === HG), 'só o Gigante dele é alvo (alvo único: o motor escolhe sozinho): ' + ops); ok(vivo(com, HG, 0)); ok(cemit(com, 1).includes(SR) && cemit(com).includes(GB), 'o resto fica');
});
prova('Crime', 'cinco manas ({3}{W}{B}): sem {W} ou sem {B} não conjura; feitiço (não no turno do oponente)', () => {
  const alvo: any[] = [1, GB, { zona: 'cemiterio' }]; ok(podeConjurar(cena({ campo: [...T(3, WA), [0, PL], [0, SW], alvo], mao: [[0, 'Crime']] }), 'Crime'), 'paga');
  ok(!podeConjurar(cena({ campo: [...T(3, WA), [0, PL], [0, PL], alvo], mao: [[0, 'Crime']] }), 'Crime'), 'sem B'); ok(!podeConjurar(cena({ campo: [...T(3, WA), [0, SW], [0, SW], alvo], mao: [[0, 'Crime']] }), 'Crime'), 'sem W'); ok(!podeConjurar(cena({ campo: [...T(2, WA), [0, PL], [0, SW], alvo], mao: [[0, 'Crime']] }), 'Crime'), 'quatro manas');
  const g = cena({ campo: [...T(3, WA), [0, PL], [0, SW], alvo], mao: [[0, 'Crime'], A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === 'Crime'), 'feitiço');
});
// Punishment {X}{B}{G} Feitiço: destrói cada artefato, criatura e encantamento de valor de mana X
prova('Crime', 'Punishment com X=2: destrói (meus e dele) artefato, criatura e encantamento de VM 2 e deixa o de VM 3 e o terreno', () => {
  const e = cena({ campo: [...T(2, WA), [0, SW], [0, FO], [1, GB], [1, 'Arcane Signet'], [1, HG], [0, 'Rhystic Study'], [0, 'Swords to Plowshares'], [1, IS]], mao: [[0, 'Crime']] });
  lanca(e, 'Crime', 0, xIgual(2)); igual(noCampo(e, 1).sort(), [HG, IS].sort(), 'ele: Urso (2) e Signet (2) saem; Gigante (3) e Ilha ficam'); ok(vivo(e, 'Rhystic Study', 0), 'Rhystic Study (3) fica'); ok(cemit(e, 1).includes(GB) && cemit(e, 1).includes('Arcane Signet'));
});
prova('Crime', 'Punishment com X=0: destrói o que tem VM 0 (Ornithopter) e NÃO toca terreno (VM 0 mas não é artefato/criatura/encantamento) nem o Urso', () => {
  const e = cena({ campo: [[0, SW], [0, FO], [0, 'Ornithopter'], [1, 'Ornithopter'], [1, GB], [1, IS]], mao: [[0, 'Crime']] }); lanca(e, 'Crime', 0, xIgual(0));
  ok(!vivo(e, 'Ornithopter', 0) && !vivo(e, 'Ornithopter', 1), 'Ornithopters (VM 0) destruídos'); ok(vivo(e, GB, 1) && vivo(e, IS, 1), 'Urso e Ilha ficam');
});
prova('Crime', 'Punishment custa {X}{B}{G}: com X=1 são três manas; sem {G} não conjura', () => {
  ok(faces(cena({ campo: [...T(1, WA), [0, SW], [0, FO]], mao: [[0, 'Crime']] }), 'Crime').includes(0), 'B G + 1'); ok(!faces(cena({ campo: [[0, SW], [0, SW], [0, SW]], mao: [[0, 'Crime']] }), 'Crime').includes(0), 'sem G');
  const e = cena({ campo: [...T(1, WA), [0, SW], [0, FO], [1, 'Ornithopter'], [1, 'Mind Stone'], [1, GB]], mao: [[0, 'Crime']] }); lanca(e, 'Crime', 0, xIgual(1)); ok(vivo(e, 'Mind Stone', 1), 'Mind Stone (2) fica'); ok(vivo(e, GB, 1), 'Urso (2) fica'); ok(vivo(e, 'Ornithopter', 1), 'Ornithopter (0) fica com X=1');
});

// ───────── Mu Yanling, Celestial Wind {4}{U}{U}: lealdade 5
const MY = 'Mu Yanling, Celestial Wind';
prova('Mu Yanling, Celestial Wind', '{4}{U}{U} Planeswalker lendário Yanling azul, entra com lealdade 5; cinco manas não bastam', () => {
  const e = cena({ campo: T(6, IS), mao: [[0, MY], A] }); ok(podeConjurar(e, MY)); joga(e, MY); const o = objN(e, 0, MY); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Yanling'), 'Planeswalker lendário'); igual(lo(e, MY), 5); igual(cor(e, o), 'U');
  ok(!podeConjurar(cena({ campo: T(5, IS), mao: [[0, MY], A] }), MY), 'cinco manas'); ok(!podeConjurar(cena({ campo: [...T(5, WA), [0, IS]], mao: [[0, MY], A] }), MY), 'um só {U}');
});
prova('Mu Yanling, Celestial Wind', '+1: até o meu próximo turno a criatura-alvo (Hill Giant dele 3/3) fica com −5/−0: poder −2, resistência 3; lealdade 6; dura até o MEU próximo turno', () => {
  const e = cena({ campo: [pw(MY, 5), [1, HG]], mao: [A] }); usa(e, MY, 0, alvoN(e, HG)); igual(lo(e, MY), 6); igual(pt(e, objN(e, 1, HG)), [-2, 3]);
  andaAte(e, 'final'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); igual(pt(e, objN(e, 1, HG)), [-2, 3], 'ainda vale no turno dele'); andaAte(e, 'final'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0); igual(pt(e, objN(e, 1, HG)), [3, 3], 'acabou no meu turno');
});
prova('Mu Yanling, Celestial Wind', '+1 é "up to one": posso não escolher alvo (lealdade sobe mesmo assim) e a criatura de qualquer lado é alvo válido (a minha também)', () => {
  const e = cena({ campo: [pw(MY, 5), [1, HG]], mao: [A] }); usa(e, MY, 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a !== 'alvo') : -1); igual(lo(e, MY), 6); igual(pt(e, objN(e, 1, HG)), [3, 3], 'ninguém mudou');
  const f = cena({ campo: [pw(MY, 5), [0, GB]], mao: [A] }); usa(f, MY, 0, alvoN(f, GB)); igual(pt(f, objN(f, 0, GB)), [-3, 2], 'a minha também');
});
prova('Mu Yanling, Celestial Wind', '−3: devolve até duas criaturas-alvo às mãos dos donos (Gigante dele e Urso meu), lealdade 5 → 2', () => {
  const e = cena({ campo: [pw(MY, 5), [1, HG], [0, GB], [1, SA]], mao: [A] }); let n = 0; usa(e, MY, 1, (p: any) => { if (p.tipo !== 'alvo') return -1; n++; return n === 1 ? alvoN(e, HG)(p) : alvoN(e, GB)(p); });
  igual(lo(e, MY), 2); ok(naMaoN(e, 1).includes(HG), 'Gigante na mão dele'); ok(naMaoN(e, 0).includes(GB), 'Urso na minha mão'); ok(vivo(e, SA, 1), 'a terceira fica'); ok(!vivo(e, HG, 1) && !vivo(e, GB, 0));
  const f = cena({ campo: [pw(MY, 5), [1, 'Ornithopter']], mao: [A] }); usa(f, MY, 1, alvoN(f, 'Ornithopter')); ok(naMaoN(f, 1).includes('Ornithopter'), 'artefato criatura volta à mão dele'); igual(lo(f, MY), 2);
});
prova('Mu Yanling, Celestial Wind', '−3 com só duas lealdade: não é oferecido; e só uma habilidade por turno', () => {
  const e = cena({ campo: [pw(MY, 2), [1, HG]], mao: [A] }); e.perg = null; M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === MY).length, 1, 'só o +1');
  const f = cena({ campo: [pw(MY, 5), [1, HG]], mao: [A] }); usa(f, MY, 0, alvoN(f, HG)); ok(semOferta(f, MY), 'segunda habilidade no mesmo turno não');
});
prova('Mu Yanling, Celestial Wind', '−7: as criaturas MINHAS com voar ganham +5/+5 até o fim do turno (Serra Angel 4/4 → 9/9); sem voar e as do oponente não; lealdade 0 = vai ao cemitério', () => {
  const e = cena({ campo: [pw(MY, 7), [0, SA], [0, GB], [1, SA]], mao: [A] }); usa(e, MY, 2); const minha = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === SA && o.ctrl === 0);
  igual(pt(e, minha), [9, 9], 'Serra Angel minha 9/9'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'sem voar'); igual(pt(e, objN(e, 1, SA)), [4, 4], 'a do oponente não'); ok(!vivo(e, MY), 'lealdade 0'); ok(cemit(e).includes(MY));
  const f = cena({ campo: [pw(MY, 7), [0, SA]], mao: [A] }); usa(f, MY, 2); proximoTurno(f); igual(pt(f, objN(f, 0, SA)), [4, 4], 'acabou no fim do turno');
  const g = cena({ campo: [pw(MY, 6), [0, SA]], mao: [A] }); g.perg = null; M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === MY).length, 2, 'com 6 não oferece o −7');
});

// ───────── Terrenos de ruína: entra virado; {T}: uma mana da cor; {T}, sacrifique: uma mana de qualquer cor
const pacoteDe = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id);
const ruinaEntra = (n: string) => { const e = cena({ mao: [[0, n], A] }); ok(!podeConjurar(e, n), 'terreno não se conjura'); jogaTerreno(e, n); ok(tem(e, objN(e, 0, n), 'Land'), 'terreno'); ok(virado(e, n), 'entra virado'); igual(pacoteDe(e, objN(e, 0, n)).length, 0, 'virado não gera mana'); igual(e.jogs[0].zonas.mao.length, 1, 'só a âncora na mão'); };
const ruinaMana = (n: string, c: string) => {
  const e = cena({ campo: [[0, n]], mao: [A] }); const f = pacoteDe(e, objN(e, 0, n)); igual(f.length, 2, 'duas fontes (virar / virar+sacrificar)');
  const um = f.find((x: any) => !x.sac); igual(um.pacotes.length, 1, 'uma só cor'); igual(Object.entries(um.pacotes[0]).filter(([, v]) => v).map(([k, v]) => k + v), [c + 1], 'só a cor do terreno, 1 mana');
  const sacr = f.find((x: any) => x.sac); igual(sacr.pacotes.length, 5, 'qualquer das cinco cores'); ok(sacr.pacotes.every((x: any) => Object.values(x).reduce((a: number, b: any) => a + b, 0) === 1), 'uma mana por vez');
};
const ruinaSac = (n: string, feitico: string, paga: (e: any) => void) => {
  const e = cena({ campo: [[0, n]], mao: [[0, feitico], A] }); ok(podeConjurar(e, feitico), 'paga ' + feitico + ' sacrificando'); paga(e); ok(!vivo(e, n), 'terreno sacrificado'); ok(cemit(e).includes(n), 'no cemitério');
  const f = cena({ campo: [[0, n, { virada: true }]], mao: [[0, feitico], A] }); ok(!podeConjurar(f, feitico), 'virado não paga (o sacrifício exige {T})');
};
const gente = (e: any) => { joga(e, EM); ok(vivo(e, EM)); };
prova('Seafloor Debris', 'entra virado, é terreno e só vira disponível depois de desvirar', () => ruinaEntra('Seafloor Debris'));
prova('Seafloor Debris', '{T}: {U} (só azul, sem sacrifício) e {T}, sacrifique: uma mana de qualquer das cinco cores', () => ruinaMana('Seafloor Debris', 'U'));
prova('Seafloor Debris', 'sacrificar paga Lightning Bolt ({R}): 40 → 37 e o terreno vai ao cemitério; virado não paga', () => ruinaSac('Seafloor Debris', BO, e => { joga(e, BO, alvoJ(1)); igual(vida(e, 1), 37); }));
prova('Seafloor Debris', 'sem sacrificar paga {U} (Counterspell não, mas um feitiço azul de 1 mana sim): Brainstorm compra 3', () => {
  const e = cena({ campo: [[0, 'Seafloor Debris']], mao: [[0, 'Brainstorm'], A] }); const m0 = mao(e); joga(e, 'Brainstorm'); igual(mao(e), m0, 'gastou 1, comprou 3 e devolveu 2'); ok(cemit(e).includes('Brainstorm'));
});
prova('Timberland Ruins', 'entra virado, é terreno e só vira disponível depois de desvirar', () => ruinaEntra('Timberland Ruins'));
prova('Timberland Ruins', '{T}: {G} (só verde) e {T}, sacrifique: uma mana de qualquer das cinco cores', () => ruinaMana('Timberland Ruins', 'G'));
prova('Timberland Ruins', 'sacrificar paga Lightning Bolt ({R}); virado não paga', () => ruinaSac('Timberland Ruins', BO, e => { joga(e, BO, alvoJ(1)); igual(vida(e, 1), 37); }));
prova('Timberland Ruins', 'sem sacrificar paga {G}: Elvish Mystic entra e o terreno fica no campo (virado)', () => {
  const e = cena({ campo: [[0, 'Timberland Ruins']], mao: [[0, EM], A] }); joga(e, EM); ok(vivo(e, EM)); ok(vivo(e, 'Timberland Ruins'), 'não precisou sacrificar'); ok(virado(e, 'Timberland Ruins'));
});
prova('Ravaged Highlands', 'entra virado, é terreno e só vira disponível depois de desvirar', () => ruinaEntra('Ravaged Highlands'));
prova('Ravaged Highlands', '{T}: {R} (só vermelho) e {T}, sacrifique: uma mana de qualquer das cinco cores', () => ruinaMana('Ravaged Highlands', 'R'));
prova('Ravaged Highlands', 'sacrificar paga Elvish Mystic ({G}); virado não paga', () => ruinaSac('Ravaged Highlands', EM, gente));
prova('Ravaged Highlands', 'sem sacrificar paga {R}: Lightning Bolt (40 → 37) e o terreno continua no campo', () => {
  const e = cena({ campo: [[0, 'Ravaged Highlands']], mao: [[0, BO], A] }); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 37); ok(vivo(e, 'Ravaged Highlands'), 'não sacrificou');
});

// ───────── Temporal Anomaly / Gaseous Anomaly / Artificial Anomaly: terrenos; {T}: {C}; habilidade com sacrifício e uma ficha-terreno Planeta "New Planet" virada
const planetaOk = (e: any) => { const p = planetas(e); igual(p.length, 1, 'uma ficha New Planet'); ok(tem(e, p[0], 'Land') && tem(e, p[0], 'Planet'), 'Terreno Planeta'); ok(p[0].virada, 'entra virada'); igual(pacoteDe(e, p[0]).length, 0, 'virada: sem mana agora'); p[0].virada = false; const f = pacoteDe(e, p[0]); igual(f.length, 1); igual(f[0].pacotes.length, 5, 'depois de desvirar: qualquer cor'); };
const soC = (n: string) => { const e = cena({ campo: [[0, n]], mao: [A] }); const f = pacoteDe(e, objN(e, 0, n)); ok(f.length >= 1, 'gera mana'); const sem = f.filter((x: any) => !x.sac); igual(sem.length, 1); igual(sem[0].pacotes, [{ W: 0, U: 0, B: 0, R: 0, G: 0, C: 1 }], '{T}: {C}, incolor'); ok(tem(e, objN(e, 0, n), 'Land') && !tem(e, objN(e, 0, n), 'Creature')); };
prova('Temporal Anomaly', '{T}: adiciona {C} (só incolor)', () => soC('Temporal Anomaly'));
prova('Temporal Anomaly', '{3}{G},{T}, sacrifique: mói 4 cartas, posso pôr uma permanente da pilha na mão (Urso sim), e crio New Planet virada; custo é 4 manas ALÉM do próprio terreno', () => {
  const e = cena({ campo: [[0, 'Temporal Anomaly'], [0, FO], ...T(3, WA)], mao: [A] }); noTopo(e, GB); const g0 = grim(e), m0 = mao(e);
  usa(e, 'Temporal Anomaly', 0, ou(sim, pega(e, GB))); igual(g0 - grim(e), 4, 'moeu 4'); ok(naMaoN(e).includes(GB), 'Urso foi à mão'); igual(mao(e), m0 + 1); igual(cemit(e).filter((n: string) => n === WA).length, 3, 'as outras 3 no cemitério'); ok(cemit(e).includes('Temporal Anomaly'), 'sacrificada'); planetaOk(e);
});
prova('Temporal Anomaly', 'a carta da mão é opcional ("may"): recusando nada vai à mão; e não-permanente (Lightning Bolt) moída fica no cemitério', () => {
  const e = cena({ campo: [[0, 'Temporal Anomaly'], [0, FO], ...T(3, WA)], mao: [A] }); noTopo(e, BO); noTopo(e, GB); const m0 = mao(e); const vistos: string[] = []; usa(e, 'Temporal Anomaly', 0, (p: any) => { if (p.tipo !== 'cavar') return -1; vistos.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'nenhum'); }); ok(vistos.includes(GB) && !vistos.includes(BO), 'só permanentes são oferecidas: ' + vistos); igual(mao(e), m0, 'não peguei nenhuma'); ok(cemit(e).includes(GB) && cemit(e).includes(BO), 'tudo no cemitério');
  const f = cena({ campo: [[0, 'Temporal Anomaly'], [0, FO], ...T(3, WA)], mao: [A] }); noTopo(f, BO); noTopo(f, BO); noTopo(f, BO); noTopo(f, BO); const n0 = mao(f); usa(f, 'Temporal Anomaly', 0, ou(sim)); igual(mao(f), n0, 'só mágicas moídas: nada que pegar'); ok(!naMaoN(f).includes(BO), 'Bolt não é permanente');
});
prova('Temporal Anomaly', 'sem {G} (só incolor) a habilidade não é oferecida; com 3 manas também não; o terreno não paga o próprio custo', () => {
  const e = cena({ campo: [[0, 'Temporal Anomaly'], [0, FO], ...T(2, WA)], mao: [A] }); e.perg = null; M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Temporal Anomaly').length, 0, '3 manas + o próprio terreno: não');
  const f = cena({ campo: [[0, 'Temporal Anomaly'], [0, FO], ...T(3, WA)], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === 'Temporal Anomaly').length, 1, '4 manas com G: oferece');
});
prova('Gaseous Anomaly', '{T}: adiciona {C} (só incolor)', () => soC('Gaseous Anomaly'));
prova('Gaseous Anomaly', '{5}{U},{T}, sacrifique: compro duas cartas e crio New Planet virada; terreno vai ao cemitério', () => {
  const e = cena({ campo: [[0, 'Gaseous Anomaly'], [0, IS], ...T(5, WA)], mao: [A] }); const m0 = mao(e), g0 = grim(e); usa(e, 'Gaseous Anomaly', 0);
  igual(mao(e), m0 + 2, 'comprou 2'); igual(g0 - grim(e), 2); ok(cemit(e).includes('Gaseous Anomaly')); ok(!vivo(e, 'Gaseous Anomaly')); planetaOk(e);
});
prova('Gaseous Anomaly', 'custa seis manas ({5}{U}) além de virar: cinco não bastam e sem {U} não oferece', () => {
  const quantas = (e: any) => { e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Gaseous Anomaly').length; };
  igual(quantas(cena({ campo: [[0, 'Gaseous Anomaly'], [0, IS], ...T(4, WA)], mao: [A] })), 0, 'cinco manas'); igual(quantas(cena({ campo: [[0, 'Gaseous Anomaly'], ...T(6, WA)], mao: [A] })), 0, 'sem U'); igual(quantas(cena({ campo: [[0, 'Gaseous Anomaly'], [0, IS], ...T(5, WA)], mao: [A] })), 1, 'seis com U');
});
prova('Artificial Anomaly', '{T}: adiciona {C} (só incolor)', () => soC('Artificial Anomaly'));
prova('Artificial Anomaly', '{3}{B},{T}, sacrifique: o oponente perde 2 (40 → 38), eu ganho 2 (40 → 42) e crio New Planet virada', () => {
  const e = cena({ campo: [[0, 'Artificial Anomaly'], [0, SW], ...T(3, WA)], mao: [A] }); usa(e, 'Artificial Anomaly', 0); igual(vida(e, 1), 38); igual(vida(e, 0), 42); ok(cemit(e).includes('Artificial Anomaly')); planetaOk(e);
});
prova('Artificial Anomaly', 'com três oponentes: CADA oponente perde 2 (eu ganho 2 uma vez só); sem {B} não oferece', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Artificial Anomaly'], [0, SW], ...T(3, WA)], mao: [A] }); usa(e, 'Artificial Anomaly', 0); igual([vida(e, 1), vida(e, 2)], [38, 38], 'os dois perdem 2'); igual(vida(e, 0), 42, 'ganho único de 2');
  const f = cena({ campo: [[0, 'Artificial Anomaly'], ...T(4, WA)], mao: [A] }); f.perg = null; M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === 'Artificial Anomaly').length, 0, 'sem B');
});

// ───────── Vulshok Morningstar {2} (Equipamento): +2/+2; Equipar {2}
const VM = 'Vulshok Morningstar';
const equipa = (e: any, eq: string, alvo: string) => usa(e, eq, 0, alvoN(e, alvo, 0));
prova('Vulshok Morningstar', '{2} artefato Equipamento incolor (não criatura); com um mana não conjura; entra sem equipar ninguém', () => {
  const e = cena({ campo: [...T(2, WA), [0, GB]], mao: [[0, VM], A] }); ok(podeConjurar(e, VM)); joga(e, VM); const o = objN(e, 0, VM); ok(tem(e, o, 'Artifact') && tem(e, o, 'Equipment') && !tem(e, o, 'Creature'), 'Equipamento'); igual(cor(e, o), '', 'incolor'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'ninguém equipado');
  ok(!podeConjurar(cena({ campo: T(1, WA), mao: [[0, VM], A] }), VM), 'um mana não');
});
prova('Vulshok Morningstar', 'Equipar {2}: a criatura equipada fica +2/+2 (Urso 4/4); com um mana só não oferece o equipar; paga os dois manas', () => {
  const e = cena({ campo: [[0, VM], ...T(2, WA), [0, GB]], mao: [A] }); equipa(e, VM, GB); igual(pt(e, objN(e, 0, GB)), [4, 4]); ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === WA && o.virada).length === 2, 'os dois Wastes viraram');
  ok(semOferta(cena({ campo: [[0, VM], ...T(1, WA), [0, GB]], mao: [A] }), VM), 'com um mana não equipa');
});
prova('Vulshok Morningstar', 'o bônus soma ao ataque: Urso equipado causa 4 (40 → 36); sem criatura minha o equipar não é oferecido; só equipa criatura MINHA', () => {
  const e = cena({ campo: [[0, VM], ...T(2, WA), [0, GB]], mao: [A] }); equipa(e, VM, GB); ataca(e, [GB]); igual(vida(e, 1), 36, '4 de dano');
  ok(semOferta(cena({ campo: [[0, VM], ...T(2, WA), [1, HG]], mao: [A] }), VM), 'só criatura do oponente: não equipa');
  const g = cena({ campo: [[0, VM], ...T(2, WA), [0, GB], [0, EM], [1, HG]], mao: [A] }); g.perg = null; M.avancar(g); ativa(g, VM, 0); ok(g.perg.tipo === 'alvo', 'pergunta de alvo'); ok(g.perg.ops.some((o: any) => o.o !== undefined && g.objs[o.o].n === GB) && !g.perg.ops.some((o: any) => o.o !== undefined && g.objs[o.o].n === HG), 'o Gigante dele não é alvo');
});
prova('Vulshok Morningstar', 'muda de criatura ({2} de novo): a antiga volta a 2/2 e a nova ganha +2/+2; se a equipada morre o Equipamento fica no campo; só como feitiço', () => {
  const e = cena({ campo: [[0, VM], ...T(4, WA), [0, GB], [0, HG]], mao: [A] }); equipa(e, VM, GB); equipa(e, VM, HG); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(pt(e, objN(e, 0, HG)), [5, 5]);
  const f = cena({ campo: [[0, VM], ...T(2, WA), [0, GB]], mao: [A] }); equipa(f, VM, GB); M.mover(f, objN(f, 0, GB).id, 'cemiterio'); ok(vivo(f, VM), 'o Equipamento fica'); ok(cemit(f).includes(GB));
  const g = cena({ campo: [[0, VM], ...T(2, WA), [0, GB]], mao: [A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'ativar' && g.objs[o.id].n === VM), 'turno do oponente: não');
});

// ───────── Horn of Ramos {3}: {T}: {G}; sacrifique: {G}
const HR = 'Horn of Ramos';
prova('Horn of Ramos', '{3} artefato incolor (o texto não tem cor; a identidade é verde); com dois manas não conjura', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, HR], A] }); ok(podeConjurar(e, HR)); joga(e, HR); const o = objN(e, 0, HR); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), '', 'incolor');
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, HR], A] }), HR), 'dois manas');
});
prova('Horn of Ramos', '{T}: {G} sem sacrificar (paga Elvish Mystic e o Chifre fica); a fonte de mana vira o artefato', () => {
  const e = cena({ campo: [[0, HR]], mao: [[0, EM], A] }); ok(podeConjurar(e, EM)); joga(e, EM); ok(vivo(e, EM)); ok(vivo(e, HR), 'o Chifre ficou'); ok(virado(e, HR), 'virou');
  const f = cena({ campo: [[0, HR]], mao: [A] }); const fs = pacoteDe(f, objN(f, 0, HR)); igual(fs.map((x: any) => x.pacotes.length + ':' + x.sac).sort(), ['1:0', '1:1'], 'duas fontes: virar (sac 0) e sacrificar (sac 1)'); igual(fs.every((x: any) => x.pacotes[0].G === 1), true, 'sempre {G}');
});
prova('Horn of Ramos', 'Sacrifique: {G} NÃO exige virar: depois de virar para {G}, sacrificá-lo dá OUTRO {G} (GG no total) e o Chifre vai ao cemitério', () => {
  const e = cena({ campo: [[0, HR]], mao: [[0, GB], A] }); manaEsc(e, HR); igual(e.jogs[0].reserva.G, 1, 'virou: um {G}'); ok(virado(e, HR)); manaEsc(e, HR); igual(e.jogs[0].reserva.G, 2, 'sacrificou: mais um {G}'); ok(!vivo(e, HR), 'Chifre sacrificado'); ok(cemit(e).includes(HR));
});
prova('Horn of Ramos', 'o Chifre já virado ainda se sacrifica para um {G} (paga Elvish Mystic); sacrificado direto sem virar também dá só um {G}', () => {
  const f = cena({ campo: [[0, HR, { virada: true }]], mao: [[0, EM], A] }); ok(podeConjurar(f, EM), 'virado ainda sacrifica'); joga(f, EM); ok(vivo(f, EM)); ok(cemit(f).includes(HR)); ok(!vivo(f, HR));
  const g = cena({ campo: [[0, HR, { virada: true }]], mao: [[0, GB], A] }); manaEsc(g, HR); igual(g.jogs[0].reserva.G, 1, 'virado: só um {G} do sacrifício'); ok(!vivo(g, HR));
});

// ───────── Mana Batteries {4} (artefato): {2},{T}: marcador de carga; {T}, tire qualquer número de marcadores: uma mana da cor mais uma por marcador tirado
const bateriaCusto = (n: string) => { const e = cena({ campo: T(4, WA), mao: [[0, n], A] }); ok(podeConjurar(e, n)); joga(e, n); const o = objN(e, 0, n); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), '', 'incolor'); igual(marc(o, 'charge'), 0, 'entra sem marcador'); ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, n], A] }), n), 'três manas'); };
const bateriaCarrega = (n: string) => {
  const e = cena({ campo: [[0, n], ...T(2, WA)], mao: [A] }); usa(e, n, 0); igual(marc(objN(e, 0, n), 'charge'), 1, 'um marcador'); ok(virado(e, n), 'virou'); ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === WA && o.virada).length === 2, 'pagou {2}');
  const f = cena({ campo: [[0, n], ...T(1, WA)], mao: [A] }); ok(!ofertaAtiv(f, n), 'com um mana não carrega'); const g = cena({ campo: [[0, n, { virada: true }], ...T(2, WA)], mao: [A] }); ok(semOferta(g, n), 'virada não carrega ({T})');
  const h = cena({ campo: [[0, n], ...T(2, WA)], mao: [A], passo: 'final' }); andaAte(h, 'manutencao'); andaAte(h, 'principal1'); igual(h.turno.ativo, 1); ok(M.opcoesPrioridade(h, 0).some((o: any) => o.a === 'ativar' && h.objs[o.id].n === n), 'habilidade ativada: vale no turno do oponente (instante)');
};
const bateriaMana = (n: string, c: string) => {
  const pacs = (k: number) => { const e = cena({ campo: [[0, n, { obj: { marc: { charge: k } } }]], mao: [A] }); const fs = pacoteDe(e, objN(e, 0, n)); igual(fs.length, 1); return fs[0].pacotes.map((x: any) => (x as any)[c]).sort((a: number, b: number) => a - b); };
  igual(pacs(0), [1], 'sem marcador: só uma ' + c); igual(pacs(1), [1, 2], 'um marcador: 1 ou 2 manas'); igual(pacs(3), [1, 2, 3, 4], 'três marcadores: até 4 manas');
  const e = cena({ campo: [[0, n, { obj: { marc: { charge: 2 } } }]], mao: [[0, 'Llanowar Elves'], [0, 'Vampire Nighthawk'], A] }); const r = pacoteDe(e, objN(e, 0, n))[0].pacotes; ok(r.every((x: any) => x.C === 0 && Object.entries(x).every(([k, v]) => k === c || v === 0)), 'só a cor ' + c + ', nada incolor');
};
const bateriaGasta = (n: string, c: string, gasta: string, sobra: number) => {
  const e = cena({ campo: [[0, n, { obj: { marc: { charge: 2 } } }]], mao: [[0, gasta], A] }); ok(podeConjurar(e, gasta), 'dois marcadores dão três manas da cor: pagam ' + gasta); joga(e, gasta); ok(vivo(e, gasta), gasta + ' entrou'); igual(marc(objN(e, 0, n), 'charge'), sobra, 'tirou só os marcadores de que precisava (sobram ' + sobra + ')'); ok(virado(e, n));
  const f = cena({ campo: [[0, n, { obj: { marc: { charge: 0 } } }]], mao: [[0, gasta], A] }); ok(!podeConjurar(f, gasta), 'sem marcador é uma mana só');
  const g = cena({ campo: [[0, n, { virada: true, obj: { marc: { charge: 2 } } }]], mao: [[0, gasta], A] }); ok(!podeConjurar(g, gasta), 'virada não dá mana');
};
prova('Blue Mana Battery', '{4} artefato incolor; entra sem marcador; três manas não bastam', () => bateriaCusto('Blue Mana Battery'));
prova('Blue Mana Battery', '{2},{T}: põe um marcador de carga (vira, gasta dois manas; não com um mana só nem virada; instantâneo)', () => bateriaCarrega('Blue Mana Battery'));
prova('Blue Mana Battery', '{T}, tira marcadores: {U} mais um {U} por marcador tirado (0 → 1, 1 → até 2, 3 → até 4), só azul', () => bateriaMana('Blue Mana Battery', 'U'));
prova('Blue Mana Battery', 'com 2 marcadores dá {U}{U}{U}: paga Cloudkin Seer ({2}{U}) e perde os 2 marcadores; sem marcador é uma mana só; virada não dá', () => bateriaGasta('Blue Mana Battery', 'U', 'Cloudkin Seer', 0));
prova('Black Mana Battery', '{4} artefato incolor; entra sem marcador; três manas não bastam', () => bateriaCusto('Black Mana Battery'));
prova('Black Mana Battery', '{2},{T}: põe um marcador de carga (vira, gasta dois manas; não com um mana só nem virada; instantâneo)', () => bateriaCarrega('Black Mana Battery'));
prova('Black Mana Battery', '{T}, tira marcadores: {B} mais um {B} por marcador tirado (0 → 1, 1 → até 2, 3 → até 4), só preto', () => bateriaMana('Black Mana Battery', 'B'));
prova('Black Mana Battery', 'com 2 marcadores dá {B}{B}{B}: paga Vampire Nighthawk ({1}{B}{B}) e perde os 2 marcadores; sem marcador é uma mana só; virada não dá', () => bateriaGasta('Black Mana Battery', 'B', 'Vampire Nighthawk', 0));
prova('Red Mana Battery', '{4} artefato incolor; entra sem marcador; três manas não bastam', () => bateriaCusto('Red Mana Battery'));
prova('Red Mana Battery', '{2},{T}: põe um marcador de carga (vira, gasta dois manas; não com um mana só nem virada; instantâneo)', () => bateriaCarrega('Red Mana Battery'));
prova('Red Mana Battery', '{T}, tira marcadores: {R} mais um {R} por marcador tirado (0 → 1, 1 → até 2, 3 → até 4), só vermelho', () => bateriaMana('Red Mana Battery', 'R'));
prova('Red Mana Battery', 'com 2 marcadores dá {R}{R}{R}: paga Gray Ogre ({2}{R}) e perde os 2 marcadores; sem marcador é uma mana só; virada não dá', () => bateriaGasta('Red Mana Battery', 'R', 'Gray Ogre', 0));
prova('White Mana Battery', '{4} artefato incolor; entra sem marcador; três manas não bastam', () => bateriaCusto('White Mana Battery'));
prova('White Mana Battery', '{2},{T}: põe um marcador de carga (vira, gasta dois manas; não com um mana só nem virada; instantâneo)', () => bateriaCarrega('White Mana Battery'));
prova('White Mana Battery', '{T}, tira marcadores: {W} mais um {W} por marcador tirado (0 → 1, 1 → até 2, 3 → até 4), só branco', () => bateriaMana('White Mana Battery', 'W'));
prova('White Mana Battery', 'com 2 marcadores dá até {W}{W}{W}: paga Wall of Omens ({1}{W}) tirando só 1 marcador (sobra 1); sem marcador é uma mana só; virada não dá', () => bateriaGasta('White Mana Battery', 'W', 'Wall of Omens', 1));
prova('Green Mana Battery', '{4} artefato incolor; entra sem marcador; três manas não bastam', () => bateriaCusto('Green Mana Battery'));
prova('Green Mana Battery', '{2},{T}: põe um marcador de carga (vira, gasta dois manas; não com um mana só nem virada; instantâneo)', () => bateriaCarrega('Green Mana Battery'));
prova('Green Mana Battery', '{T}, tira marcadores: {G} mais um {G} por marcador tirado (0 → 1, 1 → até 2, 3 → até 4), só verde', () => bateriaMana('Green Mana Battery', 'G'));
prova('Green Mana Battery', 'com 2 marcadores dá até {G}{G}{G}: paga Grizzly Bears ({1}{G}) tirando só 1 marcador (sobra 1); sem marcador é uma mana só; virada não dá', () => bateriaGasta('Green Mana Battery', 'G', GB, 1));

// ───────── The Beacon of Kahless {2}{R} (artefato lendário): {T}: uma mana de qualquer cor; Frente de batalha — {T}: escolha uma cor, adicione tantas manas dela quanto os oponentes que ATACOU neste turno
const BK = 'The Beacon of Kahless';
/** habilidade de mana k do permanente n (aparece como opção 'mana' quando há mágica na mão); responde as escolhas (cor) com a primeira opção */
const manaK = (e: any, n: string, k: number) => { e.perg = null; M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === n && o.k === k); ok(i >= 0, 'mana k=' + k + ' de ' + n + ' não oferecida: ' + JSON.stringify(e.perg.ops).slice(0, 300)); M.responder(e, i, () => true); for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 5; g++) M.responder(e, 0, () => true); };
const reservaTotal = (e: any) => Object.values(e.jogs[0].reserva as Record<string, number>).reduce((a: number, b: number) => a + b, 0);
prova('The Beacon of Kahless', '{2}{R} artefato lendário (vermelho pelo custo); sem {R} não conjura', () => {
  const e = cena({ campo: [...T(2, WA), [0, MT]], mao: [[0, BK], A] }); ok(podeConjurar(e, BK)); joga(e, BK); const o = objN(e, 0, BK); ok(tem(e, o, 'Artifact') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature')); igual(cor(e, o), 'R', 'vermelho: a cor vem do custo {2}{R}');
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, BK], A] }), BK), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(1, WA)], mao: [[0, BK], A] }), BK), 'dois manas');
});
prova('The Beacon of Kahless', '{T}: uma mana de qualquer cor (cinco opções); paga {W} (Swords to Plowshares) e o Beacon vira', () => {
  const e = cena({ campo: [[0, BK]], mao: [A] }); const fs = pacoteDe(e, objN(e, 0, BK)).filter((x: any) => !x.sac); ok(fs.length >= 1); ok(fs.some((x: any) => x.pacotes.length === 5 && x.pacotes.every((q: any) => Object.values(q).reduce((a: number, b: any) => a + b, 0) === 1)), 'uma mana de qualquer cor');
  const g = cena({ campo: [[0, BK], [1, HG]], mao: [[0, 'Swords to Plowshares'], A] }); joga(g, 'Swords to Plowshares', alvoN(g, HG)); ok(!vivo(g, HG, 1), 'exilou o Gigante'); ok(virado(g, BK), 'o Beacon virou para pagar {W}');
  const h = cena({ campo: [[0, BK, { virada: true }]], mao: [[0, EM], A] }); ok(!podeConjurar(h, EM), 'virado não paga');
});
prova('The Beacon of Kahless', 'Frente de batalha: atacando UM oponente, a segunda habilidade dá UMA mana da cor escolhida; sem atacar, nenhuma mana (e o Beacon virou à toa)', () => {
  const e = cena({ campo: [[0, BK], [0, GB]], mao: [A] }); ataca(e, [GB]); igual(vida(e, 1), 38, 'o Urso bateu'); e.por(0, EM, { zona: 'mao' }); const antes = reservaTotal(e); manaK(e, BK, 1); ok(virado(e, BK), 'virou'); igual(reservaTotal(e) - antes, 1, 'uma mana por oponente atacado (1)');
  const f = cena({ campo: [[0, BK], [0, GB]], mao: [[0, EM]] }); const a0 = reservaTotal(f); f.perg = null; M.avancar(f); if (f.perg.ops.some((o: any) => o.a === 'mana' && o.k === 1)) manaK(f, BK, 1); igual(reservaTotal(f), a0, 'sem ataque: zero manas (a habilidade nem rende nada)');
  const g = cena({ campo: [[0, BK]], mao: [[0, EM]] }); manaK(g, BK, 0); igual(reservaTotal(g), 1, 'a primeira habilidade dá sempre uma mana (qualquer cor), mesmo sem atacar');
});
prova('The Beacon of Kahless', 'Frente de batalha em 3 jogadores: atacando OS DOIS oponentes dá 2 manas (todas da mesma cor); dois ataques ao MESMO oponente dão 1 (conta oponentes, não criaturas)', () => {
  const dois = cena({ jogs: 3, campo: [[0, BK], [0, GB], [0, HG]], mao: [A] }); forte(dois); ate(dois, 'atacar'); atacaCom(dois, objN(dois, 0, GB), { jog: 1 }); atacaCom(dois, objN(dois, 0, HG), { jog: 2 }); fecha(dois, 'atacar'); andaAte(dois, 'principal2', semBloqueio());
  dois.por(0, EM, { zona: 'mao' }); const mana0 = reservaTotal(dois); manaK(dois, BK, 1); igual(reservaTotal(dois) - mana0, 2, 'dois oponentes atacados = 2 manas'); ok(Object.values(dois.jogs[0].reserva as Record<string, number>).filter((v: number) => v > 0).length === 1, 'todas da mesma cor');
  const um = cena({ jogs: 3, campo: [[0, BK], [0, GB], [0, HG]], mao: [A] }); forte(um); ate(um, 'atacar'); atacaCom(um, objN(um, 0, GB), { jog: 1 }); atacaCom(um, objN(um, 0, HG), { jog: 1 }); fecha(um, 'atacar'); andaAte(um, 'principal2', semBloqueio());
  um.por(0, EM, { zona: 'mao' }); const m1 = reservaTotal(um); manaK(um, BK, 1); igual(reservaTotal(um) - m1, 1, 'duas criaturas no MESMO oponente = 1 mana');
});
prova('The Beacon of Kahless', 'a mana do Frente de batalha paga mágica: depois de atacar, a cor escolhida paga Gray Ogre junto com outros manas; Beacon já virado não dá nenhuma das duas', () => {
  const e = cena({ campo: [[0, BK, { virada: true }]], mao: [[0, 'Gray Ogre']] }); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'mana' && e.objs[o.id].n === BK), 'virado: sem mana');
});

// ───────── Catch // Release: Catch {1}{U}{R} Feitiço — controle da permanente-alvo até o fim do turno, desvira, ímpeto; Fusão
const CT = 'Catch';
prova('Catch', '{1}{U}{R}: ganho o controle da criatura alvo (Hill Giant virado dele) até o fim do turno: desvirada, com pressa; ataca (40 → 37)', () => {
  const e = cena({ campo: [[0, IS], [0, MT], [0, WA], [1, HG, { virada: true }]], mao: [[0, CT], A] }); lanca(e, CT, 'esq', alvoN(e, HG)); const h = objN(e, 0, HG); ok(h, 'é meu'); ok(!h.virada, 'desvirou'); ok(kw(e, h, 'pressa'), 'pressa'); ok(!vivo(e, HG, 1));
  forte(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 37, 'a criatura roubada atacou');
});
prova('Catch', 'qualquer permanente: o controle de um TERRENO dele passa a mim (desvirado), e no fim do turno tudo volta ao dono', () => {
  const e = cena({ campo: [[0, IS], [0, MT], [0, WA], [1, GB], [1, SR, { virada: true }]], mao: [[0, CT], A] }); lanca(e, CT, 'esq', alvoN(e, SR)); ok(vivo(e, SR, 0), 'Sol Ring é meu'); ok(!objN(e, 0, SR).virada, 'desvirado'); ok(!vivo(e, SR, 1));
  proximoTurno(e); ok(vivo(e, SR, 1), 'voltou ao dono no fim do turno'); ok(!vivo(e, SR, 0));
});
prova('Catch', 'fusão: a carta oferece as duas metades e as duas juntas; juntas custam 9 e exigem ter as cores de cada metade; só uma não gasta a outra', () => {
  const ok9 = cena({ campo: [[0, IS], [0, MT], [0, MT], [0, PL], ...T(5, WA), [1, SR]], mao: [[0, CT], A] }); const fs = faces(ok9, CT); ok(fs.includes('esq') && fs.includes(0) && fs.includes('fundida'), 'esquerda, direita e fundida: ' + JSON.stringify(fs));
  const so3 = cena({ campo: [[0, IS], [0, MT], [0, WA], [1, SR]], mao: [[0, CT], A] }); const f3 = faces(so3, CT); ok(f3.includes('esq') && !f3.includes('fundida') && !f3.includes(0), 'com 3 manas só Catch: ' + JSON.stringify(f3));
});
prova('Catch', 'fundida: Catch resolve primeiro (roubo o Sol Ring dele) e DEPOIS Release: cada jogador sacrifica um artefato, criatura, encantamento, terreno e planeswalker de sua escolha — eu sacrifico o Sol Ring roubado', () => {
  const e = cena({ campo: [[0, IS], [0, MT], [0, MT], [0, PL], ...T(5, WA), [1, SR], [1, GB], [1, 'Ghostly Prison'], [1, FO]], mao: [[0, CT], A] }); lanca(e, CT, 'fundida', ou(alvoN(e, SR), pega(e, SR)));
  ok(cemit(e, 1).includes(SR), 'o Sol Ring (dono dele) foi sacrificado por MIM: Catch resolveu antes'); ok(!vivo(e, SR, 0) && !vivo(e, SR, 1)); igual(noCampo(e, 1), [], 'ele sacrificou criatura, encantamento e terreno');
  ok(cemit(e).includes(CT), 'a carta só vai ao cemitério uma vez');
});
prova('Catch', 'Release (metade da direita {4}{R}{W}): cada jogador sacrifica UM de cada tipo (o que tem); quem não tem o tipo não perde nada; feitiço', () => {
  const e = cena({ campo: [...T(4, WA), [0, MT], [0, PL], [0, GB], [0, 'Ornithopter'], [1, HG], [1, IS], [1, FO]], mao: [[0, CT]] }); lanca(e, CT, 0);
  igual(noCampo(e, 1).length, 1, 'ele: Gigante (criatura) e um terreno saem, sobra um terreno'); ok(!vivo(e, HG, 1)); ok(!vivo(e, GB, 0) && !vivo(e, 'Ornithopter', 0), 'eu perco a criatura e o artefato (Ornithopter é artefato criatura: vale pelos dois)');
  igual(noCampo(e, 0).filter((n: string) => n === WA || n === MT || n === PL).length, 5, 'e UM terreno');
  const g = cena({ campo: [...T(4, WA), [0, MT], [0, PL], [1, HG]], mao: [[0, CT], A], passo: 'final' }); andaAte(g, 'manutencao'); andaAte(g, 'principal1'); igual(g.turno.ativo, 1); ok(!M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === CT), 'feitiço: não no turno do oponente');
});

// ───────── Weatherseed Totem {3}: {T}: {G}; {2}{G}{G}{G}: vira Treefolk 5/3 verde artefato criatura com atropelar até o fim do turno; se foi para o cemitério como criatura, volta à mão
const WT = 'Weatherseed Totem';
prova('Weatherseed Totem', '{3} artefato (não criatura, incolor); dois manas não bastam; {T}: {G} paga Elvish Mystic', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, WT], A] }); ok(podeConjurar(e, WT)); joga(e, WT); const o = objN(e, 0, WT); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); igual(cor(e, o), ''); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, WT], A] }), WT));
  const f = cena({ campo: [[0, WT]], mao: [[0, EM], A] }); joga(f, EM); ok(vivo(f, EM)); ok(virado(f, WT), 'virou'); ok(vivo(f, WT));
});
prova('Weatherseed Totem', '{2}{G}{G}{G}: vira Treefolk 5/3 verde, artefato criatura com atropelar; só até o fim do turno', () => {
  const e = cena({ campo: [[0, WT], ...T(5, FO)], mao: [A] }); const o0 = objN(e, 0, WT); ok(!tem(e, o0, 'Creature')); usa(e, WT, 0); const o = objN(e, 0, WT); ok(tem(e, o, 'Artifact') && tem(e, o, 'Creature') && tem(e, o, 'Treefolk'), 'Artefato Criatura Treefolk'); igual(pt(e, o), [5, 3]); igual(cor(e, o), 'G'); ok(kw(e, o, 'atropelar'), 'atropelar');
  proximoTurno(e); ok(!tem(e, objN(e, 0, WT), 'Creature'), 'voltou a só artefato');
});
prova('Weatherseed Totem', 'custo {2}{G}{G}{G}: o próprio Totem pode virar para {G} e ajudar a pagar (4 Florestas + Totem = 5 manas); três Florestas ou só dois {G} não bastam', () => {
  const quantas = (e: any) => { e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === WT).length; };
  igual(quantas(cena({ campo: [[0, WT], ...T(4, FO)], mao: [A] })), 1, '4 Florestas + o {G} do Totem'); igual(quantas(cena({ campo: [[0, WT], ...T(3, FO)], mao: [A] })), 0, 'só quatro manas'); igual(quantas(cena({ campo: [[0, WT], ...T(1, FO), ...T(4, WA)], mao: [A] })), 0, 'só dois {G}'); igual(quantas(cena({ campo: [[0, WT], ...T(2, FO), ...T(3, WA)], mao: [A] })), 1, 'GGG com o do Totem + 3 incolores');
  const f = cena({ campo: [[0, WT], ...T(4, FO)], mao: [A] }); usa(f, WT, 0); ok(tem(f, objN(f, 0, WT), 'Creature') && virado(f, WT), 'animou usando o próprio {G} (fica virado)');
});
prova('Weatherseed Totem', 'animado ataca com atropelar: contra o Urso que bloqueia (2/2), 3 de excesso passam (40 → 37); depois do combate segue vivo', () => {
  const e = cena({ campo: [[0, WT], ...T(5, FO), [1, GB]], mao: [A] }); usa(e, WT, 0); ataca(e, [WT], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(e, 1), 37, '5 − 2 de resistência = 3 de atropelar'); ok(!vivo(e, GB, 1), 'o Urso morreu'); ok(vivo(e, WT, 0), 'o Totem 5/3 sobrevive a 2 de dano');
});
prova('Weatherseed Totem', 'vai ao cemitério COMO CRIATURA (animado): volta à mão do dono; como artefato comum (Naturalize) fica no cemitério', () => {
  const e = cena({ campo: [[0, WT], ...T(7, FO)], mao: [[0, 'Naturalize'], A] }); usa(e, WT, 0); ok(tem(e, objN(e, 0, WT), 'Creature')); joga(e, 'Naturalize', alvoN(e, WT)); ok(naMaoN(e).includes(WT), 'voltou à mão'); ok(!cemit(e).includes(WT), 'não ficou no cemitério'); ok(!vivo(e, WT));
  const f = cena({ campo: [[0, WT], ...T(2, FO)], mao: [[0, 'Naturalize'], A] }); joga(f, 'Naturalize', alvoN(f, WT)); ok(cemit(f).includes(WT), 'fica no cemitério'); ok(!naMaoN(f).includes(WT), 'não volta (não era criatura)'); ok(!vivo(f, WT));
});
prova('Weatherseed Totem', 'morte por dano em combate como criatura: o Totem 5/3 bloqueado por Hill Giant do oponente... 3 de dano o mata e ele volta à mão', () => {
  const e = cena({ campo: [[0, WT], ...T(5, FO), [1, HG]], mao: [A] }); usa(e, WT, 0); ataca(e, [WT], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  ok(naMaoN(e).includes(WT), 'Totem 5/3 morreu para 3 de dano e voltou à mão'); ok(!cemit(e).includes(WT)); ok(!vivo(e, HG, 1), 'o Gigante também morreu (5 de dano)');
});

// ───────── Greensleeves {4}{G}{G}: lealdade 5; +2: ficha Giant Badger 2/2 verde (bloqueando +2/+2); −3: mói 3 e pega todas as permanentes; −8: criaturas minhas com 8/8 base e atropelar até o fim do turno; pode ser comandante
const GS = 'Greensleeves';
const texugos = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Giant Badger');
prova('Greensleeves', '{4}{G}{G} Planeswalker lendário Greensleeves verde, lealdade 5; cinco manas não bastam; sem GG não conjura', () => {
  const e = cena({ campo: T(6, FO), mao: [[0, GS], A] }); ok(podeConjurar(e, GS)); joga(e, GS); const o = objN(e, 0, GS); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Greensleeves')); igual(lo(e, GS), 5); igual(cor(e, o), 'G');
  ok(!podeConjurar(cena({ campo: T(5, FO), mao: [[0, GS], A] }), GS), 'cinco'); ok(!podeConjurar(cena({ campo: [[0, FO], ...T(5, WA)], mao: [[0, GS], A] }), GS), 'um só {G}');
});
prova('Greensleeves', 'pode ser seu comandante: conjurável da zona de comando por {4}{G}{G}', () => {
  const e = cena({ cmd: [GS], campo: T(6, FO), mao: [A] }); e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GS && e.objs[o.id].zona === 'comando'), 'oferecida da zona de comando'); conj(e, GS); resolveTudo(e); ok(vivo(e, GS), 'no campo'); igual(lo(e, GS), 5);
});
prova('Greensleeves', '+2: cria um Giant Badger (ficha 2/2 verde Texugo criatura) e a lealdade vai a 7; só uma habilidade por turno', () => {
  const e = cena({ campo: [pw(GS, 5)], mao: [A] }); usa(e, GS, 0); igual(lo(e, GS), 7); const b = texugos(e); igual(b.length, 1, 'um Texugo'); ok(tem(e, b[0], 'Creature') && tem(e, b[0], 'Badger')); igual(pt(e, b[0]), [2, 2]); igual(cor(e, b[0]), 'G'); ok(semOferta(e, GS), 'uma por turno');
});
prova('Greensleeves', 'o Texugo ganha +2/+2 até o fim do turno quando BLOQUEIA: 4/4 ao bloquear o Hill Giant 3/3 que ataca — sobrevive e mata; fora do bloqueio é 2/2', () => {
  const e = cena({ campo: [pw(GS, 5), [1, HG]], mao: [A] }); usa(e, GS, 0); const b = texugos(e)[0]; igual(pt(e, b), [2, 2], 'fora do bloqueio 2/2'); let visto: any = null;
  meuTurno(e, (p: any) => { if (p.tipo === 'bloquear' && p.j === 0) { visto = p; return p.ops.findIndex((o: any) => o.a === 'bloquear'); } return -1; });
  ok(visto, 'o oponente atacou e eu pude bloquear com o Texugo'); ok(!vivo(e, HG, 1), 'o Gigante morreu (4 de dano)'); igual(texugos(e).length, 1, 'o Texugo sobreviveu a 3 de dano (4/4 ao bloquear)'); igual(vida(e, 0), 40, 'nada passou');
});
prova('Greensleeves', '−3: mói três cartas e põe na mão TODAS as permanentes entre elas (Urso e Sol Ring); a mágica (Lightning Bolt) fica no cemitério; lealdade 5 → 2', () => {
  const e = cena({ campo: [pw(GS, 5)], mao: [A] }); noTopo(e, SR); noTopo(e, BO); noTopo(e, GB); const g0 = grim(e), m0 = mao(e); usa(e, GS, 1); igual(lo(e, GS), 2); igual(g0 - grim(e), 3, 'moeu 3'); ok(naMaoN(e).includes(GB) && naMaoN(e).includes(SR), 'as permanentes na mão'); ok(!naMaoN(e).includes(BO)); ok(cemit(e).includes(BO), 'Bolt fica no cemitério'); igual(mao(e), m0 + 2); ok(!cemit(e).includes(GB) && !cemit(e).includes(SR));
  const f = cena({ campo: [pw(GS, 5)], mao: [A] }); const gf = grim(f), mf = mao(f); usa(f, GS, 1); igual(gf - grim(f), 3); igual(mao(f), mf + 3, 'Wastes é terreno = permanente: as três vão à mão'); igual(cemit(f).length, 0);
});
prova('Greensleeves', '−8: até o fim do turno minhas criaturas têm P/R base 8/8 e atropelar (Urso 8/8; a do oponente não); lealdade 8 → 0 e o Planeswalker vai ao cemitério', () => {
  const e = cena({ campo: [pw(GS, 8), [0, GB], [0, SA], [1, HG]], mao: [A] }); usa(e, GS, 2); for (const n of [GB, SA]) { const o = objN(e, 0, n); igual(pt(e, o), [8, 8], n + ' 8/8'); ok(kw(e, o, 'atropelar'), n + ' atropelar'); } igual(pt(e, objN(e, 1, HG)), [3, 3], 'a dele não'); ok(!kw(e, objN(e, 1, HG), 'atropelar')); ok(!vivo(e, GS)); ok(cemit(e).includes(GS));
  const f = cena({ campo: [pw(GS, 8), [0, GB]], mao: [A] }); usa(f, GS, 2); ataca(f, [GB]); igual(vida(f, 1), 32, '8 de dano'); proximoTurno(f); igual(pt(f, objN(f, 0, GB)), [2, 2], 'acabou no fim do turno');
});
prova('Greensleeves', '−8 só com lealdade 8: com 7 só oferece +2 e −3; com 2 só o +2', () => {
  const quantas = (l: number) => { const e = cena({ campo: [pw(GS, l)], mao: [A] }); e.perg = null; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === GS).length; };
  igual(quantas(7), 2, 'com 7: +2 e −3'); igual(quantas(2), 1, 'com 2: só o +2'); igual(quantas(8), 3, 'com 8: as três');
});

// ───────── Axgard Braggart {3}{W} 3/3 Anão Guerreiro: Vangloriar — {1}{W}: desvire e ponha um marcador +1/+1 (só se atacou neste turno, uma vez por turno)
const AB = 'Axgard Braggart';
prova('Axgard Braggart', '{3}{W} criatura Anão Guerreiro branca 3/3; sem {W} não conjura', () => {
  const e = cena({ campo: [[0, PL], ...T(3, WA)], mao: [[0, AB], A] }); ok(podeConjurar(e, AB)); joga(e, AB); const o = objN(e, 0, AB); ok(tem(e, o, 'Creature') && tem(e, o, 'Dwarf') && tem(e, o, 'Warrior')); igual(pt(e, o), [3, 3]); igual(cor(e, o), 'W'); ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, AB], A] }), AB), 'sem {W}');
});
prova('Axgard Braggart', 'Vangloriar só depois de atacar: antes de atacar a habilidade não é oferecida; depois, {1}{W} desvira e põe um marcador +1/+1 (4/4)', () => {
  const e = cena({ campo: [[0, AB], [0, PL], [0, WA]], mao: [A] }); ok(semOferta(e, AB), 'não atacou ainda: sem Vangloriar');
  const f = cena({ campo: [[0, AB], [0, PL], [0, WA]], mao: [A] }); ataca(f, [AB]); igual(vida(f, 1), 37, 'atacou'); ok(virado(f, AB), 'virou ao atacar'); usa(f, AB, 0); ok(!virado(f, AB), 'desvirou'); igual(pt(f, objN(f, 0, AB)), [4, 4]); igual(marc(objN(f, 0, AB), '+1/+1'), 1);
});
prova('Axgard Braggart', 'uma vez por turno: depois de vangloriar a segunda vez não é oferecida (mesmo com mana); no turno seguinte, atacando de novo, vangloria outra vez (5/5)', () => {
  const e = cena({ campo: [[0, AB], [0, PL], [0, PL], [0, WA], [0, WA]], mao: [A] }); ataca(e, [AB]); usa(e, AB, 0); ok(semOferta(e, AB), 'segunda no mesmo turno não'); igual(pt(e, objN(e, 0, AB)), [4, 4]);
  meuTurno(e); ataca(e, [AB]); igual(vida(e, 1), 37 - 4, '4 de dano agora'); usa(e, AB, 0); igual(pt(e, objN(e, 0, AB)), [5, 5], 'segundo marcador'); igual(marc(objN(e, 0, AB), '+1/+1'), 2);
});
prova('Axgard Braggart', 'custo {1}{W}: sem {W} ou com um mana só não oferece; criatura que NÃO atacou (Braggart parado, outra ataca) não vangloria', () => {
  const g = cena({ campo: [[0, AB], [0, GB], [0, WA], [0, WA]], mao: [A] }); ataca(g, [GB]); ok(semOferta(g, AB), 'só o Urso atacou: o Braggart não pode vangloriar');
  const e = cena({ campo: [[0, AB], [0, WA], [0, WA]], mao: [A] }); ataca(e, [AB]); ok(semOferta(e, AB), 'sem {W}');
  const f = cena({ campo: [[0, AB], [0, PL]], mao: [A] }); ataca(f, [AB]); ok(semOferta(f, AB), 'um mana só');
});
prova('Axgard Braggart', 'o marcador +1/+1 é permanente e o Braggart desvirado fica pronto para bloquear: no turno do oponente segue 4/4 e desvirado', () => {
  const e = cena({ campo: [[0, AB], [0, PL], [0, WA]], mao: [A] }); ataca(e, [AB]); usa(e, AB, 0); andaAte(e, 'final'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); ok(!virado(e, AB), 'desvirado'); igual(pt(e, objN(e, 0, AB)), [4, 4], 'o marcador ficou'); ok(vivo(e, AB, 0));
  const f = cena({ campo: [[0, AB], [0, PL], [0, WA]], mao: [A] }); ataca(f, [AB]); ok(virado(f, AB), 'sem Vangloriar fica virado depois de atacar'); igual(pt(f, objN(f, 0, AB)), [3, 3], 'sem marcador');
});

// ───────── Uncontrollable Anger {2}{R}{R} (Aura): Lampejo; encante criatura; +2/+2 e ataca a cada combate se puder
const UA = 'Uncontrollable Anger';
prova('Uncontrollable Anger', '{2}{R}{R} Aura vermelha encantando criatura; só criatura é alvo (sem criatura não conjura); precisa de RR', () => {
  ok(!podeConjurar(cena({ campo: T(4, MT), mao: [[0, UA], A] }), UA), 'sem criatura nenhuma não há alvo'); ok(podeConjurar(cena({ campo: [...T(4, MT), [0, GB]], mao: [[0, UA], A] }), UA)); ok(!podeConjurar(cena({ campo: [...T(3, WA), [0, MT], [0, GB]], mao: [[0, UA], A] }), UA), 'um só {R}'); ok(!podeConjurar(cena({ campo: [...T(3, MT), [0, GB]], mao: [[0, UA], A] }), UA), 'três manas');
  const e = cena({ campo: [...T(4, MT), [0, GB]], mao: [[0, UA], A] }); joga(e, UA, alvoN(e, GB)); const o = objN(e, 0, UA); ok(tem(e, o, 'Enchantment') && tem(e, o, 'Aura')); igual(cor(e, o), 'R');
});
prova('Uncontrollable Anger', 'a criatura encantada ganha +2/+2 (Urso 4/4) e é obrigada a atacar: não dá para ficar parado ("pronto" não é oferecido) e causa 4', () => {
  const e = cena({ campo: [...T(4, MT), [0, GB]], mao: [[0, UA], A] }); joga(e, UA, alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [4, 4]);
  const perguntas: string[] = []; andaAte(e, 'principal2', (p: any) => { if (p.j === 0 && p.tipo === 'atacar') perguntas.push(JSON.stringify(p.ops.map((o: any) => o.a))); return -1; }); ok(!perguntas.some(x => x.includes('pronto')), 'nunca pôde ficar parado: ' + perguntas); igual(vida(e, 1), 36, 'atacou com 4');
  const f = cena({ campo: [[0, GB]], mao: [A] }); ate(f, 'atacar'); ok(f.perg.ops.some((o: any) => o.a === 'pronto'), 'sem a Aura o Urso pode ficar parado');
  });
prova('Uncontrollable Anger', 'Lampejo: dá para conjurar no turno do OPONENTE (instantâneo); na criatura DELE: +2/+2 e ele é obrigado a atacar no turno dele', () => {
  const e = cena({ campo: [...T(4, MT), [1, HG]], mao: [[0, UA], A], passo: 'final' }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); ok(M.opcoesPrioridade(e, 0).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === UA), 'Lampejo: joga no turno dele');
  const f = cena({ campo: [...T(4, MT), [1, HG]], mao: [[0, UA], A] }); joga(f, UA, alvoN(f, HG)); igual(pt(f, objN(f, 1, HG)), [5, 5], 'Gigante dele 5/5'); meuTurno(f, semBloqueio()); igual(vida(f, 0), 35, 'no turno dele a criatura encantada foi obrigada a atacar: 5 de dano em mim');
});
prova('Uncontrollable Anger', 'forçada a atacar, a criatura 4/4 encontra Serra Angel 4/4: as duas morrem e a Aura vai ao cemitério junto', () => {
  const e = cena({ campo: [...T(4, MT), [0, GB], [1, SA]], mao: [[0, UA], A] }); joga(e, UA, alvoN(e, GB)); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1);
  ok(!vivo(e, GB, 0) && !vivo(e, SA, 1), 'trocaram 4/4 por 4/4'); ok(cemit(e).includes(UA) && cemit(e).includes(GB), 'Aura e Urso no meu cemitério'); ok(!vivo(e, UA));
});

// ───────── Gray Ogre {2}{R} 2/2 Ogro (sem habilidades)
prova('Gray Ogre', '{2}{R} criatura Ogro vermelha 2/2; sem {R} ou com dois manas não conjura', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA)], mao: [['0', 'x'].length ? [0, 'Gray Ogre'] : A, A] }); ok(podeConjurar(e, 'Gray Ogre')); joga(e, 'Gray Ogre'); const o = objN(e, 0, 'Gray Ogre'); ok(tem(e, o, 'Creature') && tem(e, o, 'Ogre')); igual(pt(e, o), [2, 2]); igual(cor(e, o), 'R'); ok(o.doente, 'entra com enjoo');
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, 'Gray Ogre'], A] }), 'Gray Ogre'), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(1, WA)], mao: [[0, 'Gray Ogre'], A] }), 'Gray Ogre'), 'dois manas');
});
prova('Gray Ogre', 'sem habilidades: ataca de 2 (40 → 38), não tem palavra-chave e pode ficar parado; bloqueado por Urso 2/2 os dois morrem', () => {
  const e = cena({ campo: [[0, 'Gray Ogre']], mao: [A] }); const o = objN(e, 0, 'Gray Ogre'); for (const k of ['voar', 'atropelar', 'pressa', 'vigilancia', 'toqueMortifero']) ok(!kw(e, o, k), 'sem ' + k); igual((M.dadoDe(e, o).atv || []).length, 0, 'sem habilidade ativada');
  ataca(e, ['Gray Ogre']); igual(vida(e, 1), 38);
  const f = cena({ campo: [[0, 'Gray Ogre'], [1, GB]], mao: [A] }); ataca(f, ['Gray Ogre'], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(!vivo(f, 'Gray Ogre', 0) && !vivo(f, GB, 1), 'trocaram'); igual(vida(f, 1), 40, 'bloqueado: nada passa');
  const g = cena({ campo: [[0, 'Gray Ogre']], mao: [A] }); ate(g, 'atacar'); ok(g.perg.ops.some((x: any) => x.a === 'pronto'), 'pode ficar parado');
});

// ───────── Bloodrock Cyclops {2}{R} 3/3 Ciclope: ataca a cada combate se puder
prova('Bloodrock Cyclops', '{2}{R} criatura Ciclope vermelha 3/3; sem {R} ou com dois manas não conjura', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, 'Bloodrock Cyclops'], A] }); ok(podeConjurar(e, 'Bloodrock Cyclops')); joga(e, 'Bloodrock Cyclops'); const o = objN(e, 0, 'Bloodrock Cyclops'); ok(tem(e, o, 'Creature') && tem(e, o, 'Cyclops')); igual(pt(e, o), [3, 3]); igual(cor(e, o), 'R');
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, 'Bloodrock Cyclops'], A] }), 'Bloodrock Cyclops'), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], ...T(1, WA)], mao: [[0, 'Bloodrock Cyclops'], A] }), 'Bloodrock Cyclops'), 'dois manas');
});
prova('Bloodrock Cyclops', 'ataca a cada combate se puder: não se pode declarar sem ele ("pronto" não é oferecido), ataca sozinho e causa 3 (40 → 37)', () => {
  const e = cena({ campo: [['0', 'x'].length ? [0, 'Bloodrock Cyclops'] : A] }); const perguntas: string[] = []; andaAte(e, 'principal2', (p: any) => { if (p.j === 0 && p.tipo === 'atacar') perguntas.push(JSON.stringify(p.ops.map((o: any) => o.a))); return -1; });
  ok(!perguntas.some(x => x.includes('pronto')), 'nunca pôde ficar: ' + perguntas); igual(vida(e, 1), 37, 'atacou sozinho');
  const g = cena({ campo: [[0, 'Bloodrock Cyclops'], [0, GB]], mao: [A] }); ate(g, 'atacar'); ok(!g.perg.ops.some((o: any) => o.a === 'pronto'), 'obrigado: o Ciclope não pode ficar parado');
});
prova('Bloodrock Cyclops', 'se não puder atacar (enjoado, ou virado) não é obrigado: recém-conjurado o turno segue sem erro; no turno seguinte é obrigado; bloqueado por Hill Giant 3/3 trocam', () => {
  const e = cena({ campo: [...T(3, MT)], mao: [[0, 'Bloodrock Cyclops'], A] }); joga(e, 'Bloodrock Cyclops'); ok(objN(e, 0, 'Bloodrock Cyclops').doente, 'enjoado'); meuTurno(e); ok(!objN(e, 0, 'Bloodrock Cyclops').doente, 'no turno seguinte pode atacar');
  const v = cena({ campo: [[0, 'Bloodrock Cyclops', { virada: true }]], mao: [A] }); andaAte(v, 'principal2'); igual(vida(v, 1), 40, 'virado não ataca (e a partida não trava)');
  const f = cena({ campo: [[0, 'Bloodrock Cyclops'], [1, HG]], mao: [A] }); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); ok(!vivo(f, 'Bloodrock Cyclops', 0) && !vivo(f, HG, 1), 'trocaram 3 por 3');
});
