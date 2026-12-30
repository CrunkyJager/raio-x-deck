// src/motor/testes/prova/mesa-lote159.test.ts — T69 lote 159: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Invasion of Lorwyn a Skull of Ramos).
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
const jogaFace = (e: any, n: string, face: number | string | undefined, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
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

const lanca = (e: any, n: string, f = (_p: any) => -1) => { conj(e, n); resolveTudo(e, f); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;
const tipoDe = (e: any, o: any, t: string) => tem(e, o, t);
const marc = (o: any, k: string) => (o.marc as any)?.[k] || 0;
// ativa a k-ésima habilidade da carta com a prioridade de volta no começo (antes da pilha)
const usa = (e: any, n: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const campoTodos = (e: any) => e.campo.map((id: number) => e.objs[id]);
const nomesCampo = (e: any, j = 0) => campoTodos(e).filter((o: any) => o.ctrl === j).map((o: any) => o.n);
const cont = (l: string[], n: string) => l.filter(x => x === n).length;

const cartaoMao = (e: any, j = 0) => naZona(e, j, 'mao');
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const surv = (dest: string) => (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === dest) : -1;

const SO = 'Boros Swiftblade', EB = 'Elvish Mystic';
const marcador = (o: any, k: string) => (o.marc as any)?.[k] || 0;
const duasFontes = (e: any, n: string, cor: string) => M.fontesDeMana(e, 0).filter((x: any) => e.objs[x.id].n === n).flatMap((x: any) => x.pacotes).some((p: any) => p[cor] === 2);

// ───────── Keldon Megaliths: terreno; entra virado; {T}: {R}; Hellbent — {1}{R},{T}: 1 de dano a qualquer alvo, só sem cartas na mão.
const KM = 'Keldon Megaliths';
prova('Keldon Megaliths', 'terreno que entra VIRADO; {T}: {R} (paga Bolt; não paga Mother of Runes); virado não produz', () => {
  const e = cena({ mao: [[0, KM], A] }); jogaTerreno(e, KM); const o = objN(e, 0, KM); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(o.virada, 'entra virado');
  ok(podeConjurar(cena({ campo: [[0, KM], [1, GB]], mao: [[0, BO], A] }), BO), '{R}'); ok(!podeConjurar(cena({ campo: [[0, KM]], mao: [[0, IH], A] }), IH), 'só {R}'); ok(!podeConjurar(cena({ campo: [[0, KM, { virada: true }], [1, GB]], mao: [[0, BO], A] }), BO), 'virado não produz');
});
prova('Keldon Megaliths', 'Hellbent: sem cartas na mão, {1}{R},{T}: 1 de dano ao jogador oponente (e a mim — qualquer alvo); Megaliths fica virada e a terra não é sacrificada', () => {
  const e = cena({ campo: [[0, KM], [0, MT], [0, WA]], mao: [] }); const v = vida(e, 1); usa(e, KM, 0, alvoJ(1)); igual(vida(e, 1), v - 1, '1 de dano'); ok(virado(e, KM), 'virou'); ok(vivo(e, KM), 'não é sacrificada');
  const f = cena({ campo: [[0, KM], [0, MT], [0, WA]], mao: [] }); const w = vida(f, 0); usa(f, KM, 0, alvoJ(0)); igual(vida(f, 0), w - 1, 'posso mirar a mim');
});
prova('Keldon Megaliths', 'Hellbent: o dano de 1 mata Elvish Mystic 1/1 e não mata Grizzly Bears 2/2 (fica com 1 de dano)', () => {
  const e = cena({ campo: [[0, KM], [0, MT], [0, WA], [1, EB]], mao: [] }); usa(e, KM, 0, alvoN(e, EB, 1)); ok(cemit(e, 1).includes(EB), 'Mystic morreu');
  const f = cena({ campo: [[0, KM], [0, MT], [0, WA], [1, GB]], mao: [] }); usa(f, KM, 0, alvoN(f, GB, 1)); ok(vivo(f, GB, 1), 'Urso sobrevive');
});
prova('Keldon Megaliths', 'Hellbent só vale com a mão VAZIA: com uma carta na mão a habilidade não é oferecida; com a mão vazia é', () => {
  igual(ativas(cena({ campo: [[0, KM], [0, MT], [0, WA]], mao: [A] }), KM), 0, 'com carta na mão não');
  igual(ativas(cena({ campo: [[0, KM], [0, MT], [0, WA]], mao: [] }), KM), 1, 'mão vazia: sim');
});
prova('Keldon Megaliths', 'custa {1}{R} além de virar: sem {R}, só com um mana (a própria terra vira de custo e não paga), ou virada, não oferece', () => {
  igual(ativas(cena({ campo: [[0, KM], [0, WA], [0, WA]], mao: [] }), KM), 0, 'sem {R}');
  igual(ativas(cena({ campo: [[0, KM], [0, MT]], mao: [] }), KM), 0, 'só um mana além dela');
  igual(ativas(cena({ campo: [[0, KM, { virada: true }], [0, MT], [0, WA]], mao: [] }), KM), 0, 'virada não');
});

// ───────── Daru Encampment: terreno; {T}: {C}; {W},{T}: o Soldado alvo ganha +1/+1 até o fim do turno.
const DE = 'Daru Encampment';
prova('Daru Encampment', 'terreno que entra desvirado; {T}: {C} (paga Sol Ring {1}; não paga Bolt {R}); virado não produz', () => {
  const e = cena({ mao: [[0, DE], A] }); jogaTerreno(e, DE); const o = objN(e, 0, DE); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(!o.virada, 'entra desvirado');
  ok(podeConjurar(cena({ campo: [[0, DE]], mao: [[0, SR], A] }), SR), '{1} paga com {C}'); ok(!podeConjurar(cena({ campo: [[0, DE]], mao: [[0, BO], A] }), BO), 'não dá {R}'); ok(!podeConjurar(cena({ campo: [[0, DE, { virada: true }]], mao: [[0, SR], A] }), SR), 'virada não produz');
});
prova('Daru Encampment', '{W},{T}: Soldado alvo ganha +1/+1 até o fim do turno (Boros Swiftblade 1/2 → 2/3; some na limpeza)', () => {
  const e = cena({ campo: [[0, DE], [0, PL], [0, SO]], mao: [A] }); igual(pt(e, objN(e, 0, SO)), [1, 2]); usa(e, DE, 0, alvoN(e, SO, 0)); igual(pt(e, objN(e, 0, SO)), [2, 3], '+1/+1'); ok(virado(e, DE), 'terra virou');
  andaAte(e, 'limpeza'); M.avancar(e); igual(pt(e, objN(e, 0, SO)), [1, 2], 'acabou no fim do turno');
});
prova('Daru Encampment', 'só Soldado é alvo: Grizzly Bears (Urso) não é oferecido; posso mirar o Soldado do oponente; sem Soldado em campo não oferece', () => {
  igual(ativas(cena({ campo: [[0, DE], [0, PL], [0, GB]], mao: [A] }), DE), 0, 'só Urso: sem alvo');
  const e = cena({ campo: [[0, DE], [0, PL], [0, GB], [1, SO]], mao: [A] }); e.perg = null; M.avancar(e); ok(ativas(e, DE) === 1, 'oferece com um Soldado do oponente'); ativa(e, DE, 0); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === GB), 'Urso não é alvo'); return alvoN(e, SO, 1)(p); } return -1; });
  igual(pt(e, objN(e, 1, SO)), [2, 3], 'o Soldado dele ganhou +1/+1');
});
prova('Daru Encampment', 'exige {W}: com Wastes no lugar da Plains, ou virada, não oferece', () => {
  igual(ativas(cena({ campo: [[0, DE], [0, WA], [0, SO]], mao: [A] }), DE), 0, 'sem {W}');
  igual(ativas(cena({ campo: [[0, DE, { virada: true }], [0, PL], [0, SO]], mao: [A] }), DE), 0, 'virada');
  igual(ativas(cena({ campo: [[0, DE], [0, PL], [0, SO]], mao: [A] }), DE), 1, 'completo: sim');
});

// ───────── Rushwood Grove: terreno; entra virado; {T}: põe um marcador de armazenamento; {T}, tire qualquer número de marcadores: {G} para cada um tirado.
const RG = 'Rushwood Grove';
prova('Rushwood Grove', 'terreno que entra VIRADO; sem marcadores ela não produz mana (nem desvirada)', () => {
  const e = cena({ mao: [[0, RG], A] }); jogaTerreno(e, RG); const o = objN(e, 0, RG); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(o.virada, 'entra virada'); igual(marcador(o, 'storage'), 0);
  ok(!podeConjurar(cena({ campo: [[0, RG], [0, GB]], mao: [[0, 'Giant Growth'], A] }), 'Giant Growth'), 'sem marcador não paga {G}');
});
prova('Rushwood Grove', '{T}: põe um marcador de armazenamento (virou; sem produzir mana); virada não põe', () => {
  const e = cena({ campo: [[0, RG]], mao: [A] }); usa(e, RG, 0); igual(marcador(objN(e, 0, RG), 'storage'), 1, '+1 marcador'); ok(virado(e, RG), 'virou');
  igual(ativas(cena({ campo: [[0, RG, { virada: true }]], mao: [A] }), RG), 0, 'virada não oferece');
});
prova('Rushwood Grove', '{T}, tira marcadores: {G} para cada um tirado (1 marcador → {G}; 2 → {G}{G}; 3 → três); desvirada com marcadores paga mana verde', () => {
  for (const [n, cor] of [[1, 1], [2, 2], [3, 3]] as [number, number][]) { const h = cena({ campo: [[0, RG]] }); (objN(h, 0, RG).marc as any).storage = n; ok(duasFontes(h, RG, 'G') || M.fontesDeMana(h, 0).filter((x: any) => h.objs[x.id].n === RG).flatMap((x: any) => x.pacotes).some((p: any) => p.G === cor), `com ${n} marcadores dá ${cor} de {G}`); }
  const h2 = cena({ campo: [[0, RG], [0, GB]], mao: [[0, 'Giant Growth'], A] }); (objN(h2, 0, RG).marc as any).storage = 1; ok(podeConjurar(h2, 'Giant Growth'), '1 marcador paga {G}');
  const h3 = cena({ campo: [[0, RG]], mao: [[0, GB], A] }); (objN(h3, 0, RG).marc as any).storage = 1; ok(!podeConjurar(h3, GB), '1 marcador só dá um mana: Urso {1}{G} não');
  const h4 = cena({ campo: [[0, RG]], mao: [[0, GB], A] }); (objN(h4, 0, RG).marc as any).storage = 2; ok(podeConjurar(h4, GB), '2 marcadores pagam {1}{G}');
});
prova('Rushwood Grove', 'pagar Grizzly Bears {1}{G} com a Grove gasta os 2 marcadores e vira a terra; virada não produz mesmo com marcadores', () => {
  const e = cena({ campo: [[0, RG]], mao: [[0, GB], A] }); (objN(e, 0, RG).marc as any).storage = 2; joga(e, GB); ok(vivo(e, GB, 0), 'Urso entrou'); igual(marcador(objN(e, 0, RG), 'storage'), 0, 'os 2 marcadores foram tirados'); ok(virado(e, RG), 'Grove virou');
  ok(!podeConjurar(cena({ campo: [[0, RG, { virada: true }], [0, GB]], mao: [[0, 'Giant Growth'], A] }), 'Giant Growth'), 'virada não produz mesmo com marcadores');
});

// ───────── Q Continuum: terreno; entra virado a menos que você controle 2+ outros terrenos; ao entrar desvirado: +1/+1 e vigilância numa criatura OU vigiar 1; {T}: {G}.
const QC = 'Q Continuum';
prova('Q Continuum', 'com 2+ outros terrenos entra DESVIRADO; com 0 ou 1 entra virado e o gatilho não dispara', () => {
  const e = cena({ campo: [...T(2, WA), [0, GB]], mao: [[0, QC], A] }); jogaTerreno(e, QC); const o = objN(e, 0, QC); ok(tem(e, o, 'Land') && !tem(e, o, 'Creature'), 'terreno'); ok(!o.virada, 'desvirado');
  for (const k of [0, 1]) { const f = cena({ campo: [...T(k, WA), [0, GB]], mao: [[0, QC], A] }); const g = grim(f); jogaTerreno(f, QC); ok(objN(f, 0, QC).virada, 'virado com ' + k + ' outros'); igual(grim(f), g, 'sem vigiar'); igual(pt(f, objN(f, 0, GB)), [2, 2], 'sem +1/+1'); ok(!kw(f, objN(f, 0, GB), 'vigilancia')); }
});
prova('Q Continuum', 'modo 1: a criatura alvo ganha +1/+1 e vigilância até o fim do turno (Urso 3/3) e volta ao normal depois; não vigia', () => {
  const e = cena({ campo: [...T(2, WA), [0, GB]], mao: [[0, QC], A] }); e.por(0, HG, { zona: 'grimorio' }); const g = grim(e); e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === QC);
  resolveTudo(e, (p: any) => p.tipo === 'modo' ? modo(0)(p) : alvoN(e, GB, 0)(p)); igual(pt(e, objN(e, 0, GB)), [3, 3], '+1/+1'); ok(kw(e, objN(e, 0, GB), 'vigilancia'), 'vigilância'); igual(grim(e), g, 'não vigiou'); ok(!cemit(e).includes(HG));
  andaAte(e, 'limpeza'); M.avancar(e); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno'); ok(!kw(e, objN(e, 0, GB), 'vigilancia'), 'sem vigilância');
});
prova('Q Continuum', 'modo 1: posso mirar criatura do oponente (qualquer criatura); modo 2: vigiar 1 (carta do topo vai ao cemitério) sem dar +1/+1', () => {
  const e = cena({ campo: [...T(2, WA), [0, GB], [1, HG]], mao: [[0, QC], A] }); e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === QC);
  resolveTudo(e, (p: any) => p.tipo === 'modo' ? modo(0)(p) : alvoN(e, HG, 1)(p)); igual(pt(e, objN(e, 1, HG)), [4, 4], 'a do oponente ganhou');
  const f = cena({ campo: [...T(2, WA), [0, GB]], mao: [[0, QC], A] }); f.por(0, HG, { zona: 'grimorio' }); const g = grim(f); f.turno.feito = false; f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'terreno' && f.objs[o.id].n === QC);
  let viu = false; resolveTudo(f, (p: any) => { if (p.tipo === 'modo') return modo(1)(p); if (p.tipo === 'vigiar') { viu = true; return p.ops.findIndex((o: any) => o.a === 'cemiterio'); } return -1; });
  ok(viu, 'perguntou vigiar'); igual(grim(f), g - 1); ok(cemit(f).includes(HG)); igual(pt(f, objN(f, 0, GB)), [2, 2], 'sem +1/+1');
});
prova('Q Continuum', '{T}: {G} (paga Giant Growth; não paga Bolt); virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, QC], [0, GB]], mao: [[0, 'Giant Growth'], A] }), 'Giant Growth'), '{G}'); ok(!podeConjurar(cena({ campo: [[0, QC]], mao: [[0, BO], A] }), BO), 'só {G}'); ok(!podeConjurar(cena({ campo: [[0, QC, { virada: true }], [0, GB]], mao: [[0, 'Giant Growth'], A] }), 'Giant Growth'), 'virado');
});

// ───────── Eye / Tooth / Skull of Ramos: {3} artefato; {T}: um mana (U / W / B); sacrifique: um mana da mesma cor.
type Ramos = { N: string; cor: string; barato: string; dobro: string; extra: number };
const RAMOS: Record<string, Ramos> = { Eye: { N: 'Eye of Ramos', cor: 'U', barato: 'Brainstorm', dobro: 'Lord of Atlantis', extra: 0 }, Tooth: { N: 'Tooth of Ramos', cor: 'W', barato: IH, dobro: SA, extra: 3 }, Skull: { N: 'Skull of Ramos', cor: 'B', barato: DR, dobro: VN, extra: 1 } };
const ramosCusto = (r: Ramos) => () => {
  const e = cena({ campo: T(3, WA), mao: [[0, r.N], A] }); ok(podeConjurar(e, r.N)); joga(e, r.N); const o = objN(e, 0, r.N); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature'), 'artefato'); igual(cor(e, o), '', 'incolor'); igual(M.dadoDe(e, o).vm, 3);
  ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, r.N], A] }), r.N), 'dois manas não');
};
const ramosVirar = (r: Ramos) => () => {
  ok(podeConjurar(cena({ campo: [[0, r.N]], mao: [[0, r.barato], A] }), r.barato), `{${r.cor}}`); ok(!podeConjurar(cena({ campo: [[0, r.N]], mao: [[0, BO], A] }), BO), 'não dá {R}');
  ok(!podeConjurar(cena({ campo: [[0, r.N, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado e outra cor');
};
const ramosSacrifica = (r: Ramos) => () => {
  ok(podeConjurar(cena({ campo: [[0, r.N, { virada: true }]], mao: [[0, r.barato], A] }), r.barato), 'virado: sacrifica e paga um mana');
  const f = cena({ campo: [[0, r.N, { virada: true }], ...T(r.extra, WA)], mao: [[0, r.dobro], A] }); ok(!podeConjurar(f, r.dobro), 'virado: só o mana do sacrifício, falta um');
};
const ramosDois = (r: Ramos) => () => {
  const e = cena({ campo: [[0, r.N], ...T(r.extra, WA)], mao: [[0, r.dobro], A] }); ok(podeConjurar(e, r.dobro), `${r.dobro}: virar (um mana) + sacrificar (outro) = dois de ${r.cor}`);
  joga(e, r.dobro); ok(cemit(e).includes(r.N), 'o artefato foi sacrificado'); ok(vivo(e, r.dobro, 0), r.dobro + ' entrou');
};
const ramosCemiterio = (r: Ramos) => () => {
  const e = cena({ campo: [[0, r.N, { virada: true }]], mao: [[0, r.barato], A] }); joga(e, r.barato); ok(cemit(e).includes(r.N), 'sacrificado ao pagar'); ok(!vivo(e, r.N));
};
prova('Eye of Ramos', '{3} artefato incolor; sem três manas não conjura', ramosCusto(RAMOS.Eye));
prova('Eye of Ramos', '{T}: {U} (paga Brainstorm; não paga {R}); virado não produz {R}', ramosVirar(RAMOS.Eye));
prova('Eye of Ramos', 'sacrifique: {U} — virado ainda paga sacrificando; sem pagar com virar', ramosSacrifica(RAMOS.Eye));
prova('Eye of Ramos', 'pagar com o sacrifício manda o artefato ao cemitério', ramosCemiterio(RAMOS.Eye));
reprovada('Eye of Ramos', 'virar para {U} E sacrificar para outro {U} no mesmo pagamento (Lord of Atlantis com {U}{U})', 'a fonte de mana só entra uma vez por objeto no pagamento: virar + sacrificar do mesmo artefato (duas habilidades de mana) não soma dois U (fontesDeMana lista k0 e k1, mas Lord of Atlantis não é conjurável)', ramosDois(RAMOS.Eye));
prova('Tooth of Ramos', '{3} artefato incolor; sem três manas não conjura', ramosCusto(RAMOS.Tooth));
prova('Tooth of Ramos', '{T}: {W} (paga Mother of Runes; não paga {R}); virado não produz {R}', ramosVirar(RAMOS.Tooth));
prova('Tooth of Ramos', 'sacrifique: {W} — virado ainda paga sacrificando; virado não paga {W}{W}', ramosSacrifica(RAMOS.Tooth));
prova('Tooth of Ramos', 'pagar com o sacrifício manda o artefato ao cemitério', ramosCemiterio(RAMOS.Tooth));
reprovada('Tooth of Ramos', 'virar para {W} E sacrificar para outro {W} no mesmo pagamento (Serra Angel com {W}{W})', 'a fonte de mana só entra uma vez por objeto no pagamento: virar + sacrificar do mesmo artefato (duas habilidades de mana) não soma dois W (fontesDeMana lista k0 e k1, mas Serra Angel não é conjurável)', ramosDois(RAMOS.Tooth));
prova('Skull of Ramos', '{3} artefato incolor; sem três manas não conjura', ramosCusto(RAMOS.Skull));
prova('Skull of Ramos', '{T}: {B} (paga Dark Ritual; não paga {R}); virado não produz {R}', ramosVirar(RAMOS.Skull));
prova('Skull of Ramos', 'sacrifique: {B} — virado ainda paga sacrificando; virado não paga {B}{B}', ramosSacrifica(RAMOS.Skull));
prova('Skull of Ramos', 'pagar com o sacrifício manda o artefato ao cemitério', ramosCemiterio(RAMOS.Skull));
reprovada('Skull of Ramos', 'virar para {B} E sacrificar para outro {B} no mesmo pagamento (Vampire Nighthawk com {B}{B})', 'a fonte de mana só entra uma vez por objeto no pagamento: virar + sacrificar do mesmo artefato (duas habilidades de mana) não soma dois B (fontesDeMana lista k0 e k1, mas Vampire Nighthawk não é conjurável)', ramosDois(RAMOS.Skull));

const pegaCav = (e: any, ...nomes: string[]) => (p: any) => p.tipo === 'cavar' ? (k => k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'nenhum'))(p.ops.findIndex((o: any) => o.a === 'cavar' && nomes.includes(e.objs[o.id].n))) : -1;
const pegaBusca = (e: any, nome: string) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar' && e.objs[o.id].n === nome) : -1;
const opcoesBusca = (e: any, L: string[]) => (p: any) => { if (p.tipo === 'buscar') L.push(...p.ops.filter((o: any) => o.a === 'buscar').map((o: any) => e.objs[o.id].n)); return -1; };
const eleitoSemBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const bloqueiaSe = (p: any) => p.tipo === 'bloquear' ? (k => k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'))(p.ops.findIndex((o: any) => o.a !== 'pronto' && o.a !== 'passar')) : -1;
const aoTurnoDele = (e: any) => { e.jogs[0].zonas.mao.length = 0; andaAte(e, 'manutencao', eleitoSemBloqueio); andaAte(e, 'principal1'); ok(e.turno.ativo === 1, 'turno do oponente'); };

// ───────── Giant Spider: {3}{G} criatura Aranha 2/4 com alcance.
const GS = 'Giant Spider';
prova('Giant Spider', '{3}{G} criatura Aranha 2/4 verde com alcance; sem {G} não conjura', () => {
  const e = cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, GS], A] }); ok(podeConjurar(e, GS)); joga(e, GS); const o = objN(e, 0, GS); ok(tem(e, o, 'Creature') && tem(e, o, 'Spider'), 'criatura Aranha'); igual(pt(e, o), [2, 4]); ok(kw(e, o, 'alcance'), 'alcance'); ok(!kw(e, o, 'voar'), 'sem voar'); ok(cor(e, o).includes('G'), 'verde');
  ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, GS], A] }), GS), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...T(2, WA)], mao: [[0, GS], A] }), GS), 'só três manas');
});
prova('Giant Spider', 'alcance: bloqueia a Serra Angel que ataca voando (a Serra 4/4 leva 2 e vive; a Aranha 2/4 leva 4 e morre); Hill Giant sem alcance não pode', () => {
  const e = cena({ campo: [[0, SA], [1, GS]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, SA)); fecha(e, 'atacar'); let bloqueou = false;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { bloqueou = p.ops.some((o: any) => o.a !== 'pronto' && o.a !== 'passar'); return bloqueiaSe(p); } return -1; });
  ok(bloqueou, 'a Aranha foi oferecida como bloqueadora'); igual(vida(e, 1), 40, 'sem dano no jogador'); ok(cemit(e, 1).includes(GS), 'Aranha recebeu 4 e morreu'); ok(vivo(e, SA, 0), 'Serra Angel sobrevive (2 de dano)');
  const f = cena({ campo: [[0, SA], [1, HG]], mao: [A] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, SA)); fecha(f, 'atacar'); let ofereceu = false;
  andaAte(f, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { ofereceu = p.ops.some((o: any) => o.a !== 'pronto' && o.a !== 'passar'); return eleitoSemBloqueio(p); } return -1; }); ok(!ofereceu, 'Hill Giant não bloqueia voador'); igual(vida(f, 1), 36);
});
prova('Giant Spider', 'também bloqueia atacante terrestre: Grizzly Bears 2/2 atacando contra a Aranha 2/4 morre e a Aranha sobrevive (2 de dano em 4)', () => {
  const e = cena({ campo: [[0, GB], [1, GS]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueiaSe); igual(vida(e, 1), 40, 'bloqueado'); ok(cemit(e, 0).includes(GB), 'Urso morreu'); ok(vivo(e, GS, 1), 'Aranha sobrevive');
});

// ───────── Boggart Brute: {2}{R} criatura Goblin Guerreiro 3/2 com ameaça.
const BB = 'Boggart Brute';
prova('Boggart Brute', '{2}{R} criatura Goblin Guerreiro 3/2 vermelha com ameaça; sem {R} não conjura', () => {
  const e = cena({ campo: [[0, MT], ...T(2, WA)], mao: [[0, BB], A] }); ok(podeConjurar(e, BB)); joga(e, BB); const o = objN(e, 0, BB); ok(tem(e, o, 'Creature') && tem(e, o, 'Goblin') && tem(e, o, 'Warrior'), 'Goblin Guerreiro'); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'ameaca'), 'ameaça'); ok(cor(e, o).includes('R'));
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, BB], A] }), BB), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA]], mao: [[0, BB], A] }), BB), 'só dois manas');
});
prova('Boggart Brute', 'ameaça: UM bloqueador só não pode bloquear (3 de dano passam); DOIS bloqueadores podem (o Brute 3/2 morre)', () => {
  const e = cena({ campo: [[0, BB], [1, GB]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, BB)); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueiaSe); igual(vida(e, 1), 37, 'bloqueio sozinho não vale: 3 de dano'); ok(vivo(e, BB, 0) && vivo(e, GB, 1), 'ninguém morreu');
  const f = cena({ campo: [[0, BB], [1, GB], [1, GB]], mao: [A] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, BB)); fecha(f, 'atacar'); andaAte(f, 'principal2', bloqueiaSe); igual(vida(f, 1), 40, 'dois bloquearam: sem dano no jogador'); ok(cemit(f, 0).includes(BB), 'o Brute 3/2 morreu para dois Ursos');
});

// ───────── Boros Swiftblade: {R}{W} criatura Humano Soldado 1/2 com golpe duplo.
prova('Boros Swiftblade', '{R}{W} criatura Humano Soldado 1/2 vermelha e branca com golpe duplo; precisa dos dois coloridos', () => {
  const e = cena({ campo: [[0, MT], [0, PL]], mao: [[0, SO], A] }); ok(podeConjurar(e, SO)); joga(e, SO); const o = objN(e, 0, SO); ok(tem(e, o, 'Creature') && tem(e, o, 'Human') && tem(e, o, 'Soldier'), 'Humano Soldado'); igual(pt(e, o), [1, 2]); ok(kw(e, o, 'golpeDuplo'), 'golpe duplo'); igual(cor(e, o).split('').sort().join(''), 'RW', 'vermelha e branca');
  ok(!podeConjurar(cena({ campo: [[0, MT], [0, MT]], mao: [[0, SO], A] }), SO), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL]], mao: [[0, SO], A] }), SO), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT]], mao: [[0, SO], A] }), SO), 'um mana só');
});
prova('Boros Swiftblade', 'golpe duplo sem bloqueio: 1 de dano de primeiro golpe + 1 do golpe normal = 2 no jogador', () => {
  const e = cena({ campo: [[0, SO]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, SO)); fecha(e, 'atacar'); andaAte(e, 'principal2', eleitoSemBloqueio); igual(vida(e, 1), 38, '2 de dano (1 + 1)');
});
prova('Boros Swiftblade', 'golpe duplo contra bloqueador: Elvish Mystic 1/1 morre no primeiro golpe e não devolve dano; Grizzly Bears 2/2 leva 1+1 e morre, mas mata a Swiftblade 1/2 no golpe normal', () => {
  const e = cena({ campo: [[0, SO], [1, EB]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, SO)); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueiaSe); ok(cemit(e, 1).includes(EB), 'Mystic morreu'); ok(vivo(e, SO, 0), 'Swiftblade sem dano');
  const f = cena({ campo: [[0, SO], [1, GB]], mao: [A] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, SO)); fecha(f, 'atacar'); andaAte(f, 'principal2', bloqueiaSe); ok(cemit(f, 1).includes(GB), 'Urso morreu (1 + 1)'); ok(cemit(f, 0).includes(SO), 'Swiftblade 1/2 morreu: o Urso bateu 2 no golpe normal');
});

// ───────── Starnheim Memento: {3} artefato; {T}: {W}; {1}{W},{T}: criatura alvo ganha +1/+1 e voar até o fim do turno. Ative só como feitiço.
const SM = 'Starnheim Memento';
prova('Starnheim Memento', '{3} artefato incolor; sem três manas não conjura; {T}: {W} (paga Mother of Runes; não paga Bolt); virado não produz', () => {
  const e = cena({ campo: T(3, WA), mao: [[0, SM], A] }); ok(podeConjurar(e, SM)); joga(e, SM); const o = objN(e, 0, SM); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature'), 'artefato'); igual(cor(e, o), '', 'incolor'); ok(!podeConjurar(cena({ campo: T(2, WA), mao: [[0, SM], A] }), SM), 'dois manas não');
  ok(podeConjurar(cena({ campo: [[0, SM]], mao: [[0, IH], A] }), IH), '{W}'); ok(!podeConjurar(cena({ campo: [[0, SM]], mao: [[0, BO], A] }), BO), 'só {W}'); ok(!podeConjurar(cena({ campo: [[0, SM, { virada: true }]], mao: [[0, IH], A] }), IH), 'virado');
});
prova('Starnheim Memento', '{1}{W},{T}: Urso 2/2 vira 3/3 com voar até o fim do turno e volta ao normal depois (posso mirar a do oponente)', () => {
  const e = cena({ campo: [[0, SM], [0, PL], [0, WA], [0, GB]], mao: [A] }); ok(!kw(e, objN(e, 0, GB), 'voar')); usa(e, SM, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(kw(e, objN(e, 0, GB), 'voar'), 'voar'); ok(virado(e, SM), 'Memento virou');
  andaAte(e, 'limpeza'); M.avancar(e); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou'); ok(!kw(e, objN(e, 0, GB), 'voar'));
  const f = cena({ campo: [[0, SM], [0, PL], [0, WA], [1, HG]], mao: [A] }); usa(f, SM, 0, alvoN(f, HG, 1)); igual(pt(f, objN(f, 1, HG)), [4, 4]); ok(kw(f, objN(f, 1, HG), 'voar'));
});
prova('Starnheim Memento', 'exige {1}{W} além de virar: sem {W}, sem o segundo mana, ou virado, não oferece; só como feitiço (no turno do oponente não)', () => {
  igual(ativas(cena({ campo: [[0, SM], [0, WA], [0, WA], [0, GB]], mao: [A] }), SM), 0, 'sem {W}'); igual(ativas(cena({ campo: [[0, SM], [0, PL], [0, GB]], mao: [A] }), SM), 0, 'só um mana');
  igual(ativas(cena({ campo: [[0, SM, { virada: true }], [0, PL], [0, WA], [0, GB]], mao: [A] }), SM), 0, 'virado'); igual(ativas(cena({ campo: [[0, SM], [0, PL], [0, WA], [0, GB]], mao: [A] }), SM), 1, 'completo: sim');
  const e = cena({ campo: [[0, SM], [0, PL], [0, WA], [0, GB]], mao: [A] }); aoTurnoDele(e); e.perg = null; M.avancar(e); ok(!ofertaAgora(e, SM), 'no turno do oponente a ativação não é oferecida');
});

// ───────── Temur Monument / Sultai Monument: {2} artefato; ao entrar busque um terreno básico dos três tipos, revele, mão, embaralhe; {3}{G}{U}{R} / {2}{B}{G}{U},{T}, sacrifique, só como feitiço: ficha.
const TM = 'Temur Monument', SMo = 'Sultai Monument';
prova('Temur Monument', '{2} artefato incolor; ao entrar busca Forest, Island ou Mountain (nunca Plains/Swamp), revela e põe na mão; o resto do grimório fica embaralhado', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, TM], A] }); for (const n of ['Plains', FO, MT, IS, SW]) e.por(0, n, { zona: 'grimorio' }); const L: string[] = []; const g = grim(e);
  e.perg = null; M.avancar(e); conj(e, TM); resolveTudo(e, ou(opcoesBusca(e, L), pegaBusca(e, MT))); const o = objN(e, 0, TM); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature'), 'artefato'); igual(cor(e, o), '', 'incolor');
  igual([...new Set(L)].sort(), [FO, IS, MT], 'só Forest, Island e Mountain são oferecidos'); ok(naMaoN(e).includes(MT), 'Mountain na mão'); igual(grim(e), g - 1, 'saiu uma carta do grimório');
  ok(!podeConjurar(cena({ campo: [[0, WA]], mao: [[0, TM], A] }), TM), 'um mana não conjura');
});
prova('Temur Monument', 'sem Forest/Island/Mountain no grimório a busca não acha nada (só Plains e Swamp, Wastes): a mão não ganha terra', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, TM], A] }); for (const n of ['Plains', SW]) e.por(0, n, { zona: 'grimorio' }); const m = mao(e); joga(e, TM); igual(mao(e), m - 1, 'só a Monument saiu da mão'); ok(!naMaoN(e).includes('Plains') && !naMaoN(e).includes(SW));
});
prova('Temur Monument', '{3}{G}{U}{R},{T}, sacrifique (só feitiço): ficha Elefante verde 5/5; a Monument vai ao cemitério', () => {
  const e = cena({ campo: [[0, TM], [0, FO], [0, IS], [0, MT], ...T(3, WA)], mao: [A] }); usa(e, TM, 0); const f = fichas(e); igual(f.length, 1, 'uma ficha'); ok(tem(e, f[0], 'Elephant') && tem(e, f[0], 'Creature'), 'Elefante'); igual(pt(e, f[0]), [5, 5]); ok(cor(e, f[0]).includes('G'), 'verde'); ok(cemit(e).includes(TM), 'sacrificada'); ok(!vivo(e, TM));
});
prova('Temur Monument', 'a ativação exige {G}, {U} e {R} + 3 (6 manas além dela): sem {R}, com cinco manas, virada ou no turno do oponente não oferece', () => {
  igual(ativas(cena({ campo: [[0, TM], [0, FO], [0, IS], ...T(4, WA)], mao: [A] }), TM), 0, 'sem {R}'); igual(ativas(cena({ campo: [[0, TM], [0, FO], [0, IS], [0, MT], ...T(2, WA)], mao: [A] }), TM), 0, 'cinco manas');
  igual(ativas(cena({ campo: [[0, TM, { virada: true }], [0, FO], [0, IS], [0, MT], ...T(3, WA)], mao: [A] }), TM), 0, 'virada'); igual(ativas(cena({ campo: [[0, TM], [0, FO], [0, IS], [0, MT], ...T(3, WA)], mao: [A] }), TM), 1, 'completo');
  const e = cena({ campo: [[0, TM], [0, FO], [0, IS], [0, MT], ...T(3, WA)], mao: [A] }); aoTurnoDele(e); e.perg = null; M.avancar(e); ok(!ofertaAgora(e, TM), 'no turno dele não');
});
prova('Sultai Monument', '{2} artefato incolor; ao entrar busca Swamp, Forest ou Island (nunca Plains/Mountain), revela e põe na mão', () => {
  const e = cena({ campo: T(2, WA), mao: [[0, SMo], A] }); for (const n of ['Plains', FO, MT, IS, SW]) e.por(0, n, { zona: 'grimorio' }); const L: string[] = []; const g = grim(e);
  e.perg = null; M.avancar(e); conj(e, SMo); resolveTudo(e, ou(opcoesBusca(e, L), pegaBusca(e, SW))); const o = objN(e, 0, SMo); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature'), 'artefato'); igual(cor(e, o), '', 'incolor');
  igual([...new Set(L)].sort(), [FO, IS, SW], 'só Swamp, Forest e Island são oferecidos'); ok(naMaoN(e).includes(SW), 'Swamp na mão'); igual(grim(e), g - 1);
  ok(!podeConjurar(cena({ campo: [[0, WA]], mao: [[0, SMo], A] }), SMo), 'um mana não conjura');
});
prova('Sultai Monument', '{2}{B}{G}{U},{T}, sacrifique (só feitiço): duas fichas Zumbi Druida pretas 2/2; a Monument vai ao cemitério', () => {
  const e = cena({ campo: [[0, SMo], [0, SW], [0, FO], [0, IS], ...T(2, WA)], mao: [A] }); usa(e, SMo, 0); const f = fichas(e); igual(f.length, 2, 'duas fichas'); for (const x of f) { ok(tem(e, x, 'Zombie') && tem(e, x, 'Druid') && tem(e, x, 'Creature'), 'Zumbi Druida'); igual(pt(e, x), [2, 2]); ok(cor(e, x).includes('B') && !cor(e, x).includes('G'), 'preta'); } ok(cemit(e).includes(SMo), 'sacrificada');
});
prova('Sultai Monument', 'a ativação exige {B}, {G} e {U} + 2 (5 manas além dela): sem {U}, com quatro manas, virada ou no turno do oponente não oferece', () => {
  igual(ativas(cena({ campo: [[0, SMo], [0, SW], [0, FO], ...T(3, WA)], mao: [A] }), SMo), 0, 'sem {U}'); igual(ativas(cena({ campo: [[0, SMo], [0, SW], [0, FO], [0, IS], [0, WA]], mao: [A] }), SMo), 0, 'quatro manas');
  igual(ativas(cena({ campo: [[0, SMo, { virada: true }], [0, SW], [0, FO], [0, IS], ...T(2, WA)], mao: [A] }), SMo), 0, 'virada'); igual(ativas(cena({ campo: [[0, SMo], [0, SW], [0, FO], [0, IS], ...T(2, WA)], mao: [A] }), SMo), 1, 'completo');
  const e = cena({ campo: [[0, SMo], [0, SW], [0, FO], [0, IS], ...T(2, WA)], mao: [A] }); aoTurnoDele(e); e.perg = null; M.avancar(e); ok(!ofertaAgora(e, SMo), 'no turno dele não');
});

// ───────── Dune Drifter: {X}{W}{B} Veículo artefato 3/3; ao entrar, devolva ao campo carta de artefato ou criatura de VM X ou menos do seu cemitério; Tripular 2.
const DD = 'Dune Drifter';
const lancaX = (e: any, x: number, alvo: string | null, L: string[] = []) => { e.perg = null; M.avancar(e); conj(e, DD); resolveTudo(e, (p: any) => { if (p.tipo === 'x') return xEsc(x)(p); if (p.tipo === 'alvo') { L.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n + '/' + e.objs[o.o].dono)); return alvo ? alvoN(e, alvo, undefined)(p) : -1; } return -1; }); };
const campoDD = (x: number) => [[0, PL], [0, SW], ...T(x, WA)];
prova('Dune Drifter', '{X}{W}{B} Veículo artefato (não é criatura sem tripular): precisa de {W} e {B}; X=0 custa só {W}{B}; X=2 custa quatro manas', () => {
  const e = cena({ campo: campoDD(0), mao: [[0, DD], A] }); ok(podeConjurar(e, DD), 'X=0 com Plains+Swamp'); joga(e, DD, xEsc(0)); const o = objN(e, 0, DD); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle') && !tem(e, o, 'Creature'), 'Veículo artefato, não criatura'); igual(M.poder(e, o), 3, 'poder 3 (Veículo)');
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL]], mao: [[0, DD], A] }), DD), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW]], mao: [[0, DD], A] }), DD), 'sem {W}'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, WA]], mao: [[0, DD], A] }), DD), 'sem {B}, com Wastes');
  const f = cena({ campo: campoDD(2), mao: [[0, DD], A] }); let xMax = -1; f.perg = null; M.avancar(f); conj(f, DD); if (f.perg.tipo === 'x') xMax = Math.max(...f.perg.ops.map((o: any) => o.v)); igual(xMax, 2, 'X vai até 2 com quatro manas');
});
prova('Dune Drifter', 'ao entrar com X=2: só cartas de artefato/criatura com VM ≤ 2 do MEU cemitério são alvo (Grizzly Bears VM 2 e Sol Ring VM 1 sim; Hill Giant VM 4, Plains e carta do cemitério do oponente não); a escolhida volta ao campo', () => {
  const e = cena({ campo: campoDD(2), mao: [[0, DD], A] }); for (const n of [HG, SR, GB, PL]) e.por(0, n, { zona: 'cemiterio' }); e.por(1, 'Elvish Mystic', { zona: 'cemiterio' }); const L: string[] = []; lancaX(e, 2, GB, L);
  igual([...new Set(L.map(x => x.split('/')[0]))].sort(), [GB, SR].sort(), 'alvos oferecidos'); ok(!L.some(x => x.startsWith(EB)), 'cemitério do oponente não'); ok(vivo(e, GB, 0), 'Urso voltou ao campo'); ok(!cemit(e).includes(GB), 'saiu do cemitério'); ok(cemit(e).includes(HG) && cemit(e).includes(SR), 'o resto fica'); ok(vivo(e, DD, 0));
  const f = cena({ campo: campoDD(2), mao: [[0, DD], A] }); f.por(0, SR, { zona: 'cemiterio' }); lancaX(f, 2, SR); ok(vivo(f, SR, 0), 'artefato Sol Ring também volta');
});
prova('Dune Drifter', 'X=0 devolve só VM 0 (Ornithopter, artefato criatura de VM 0); X=4 já alcança o Hill Giant (VM 4); sem alvo válido o gatilho não faz nada', () => {
  const e = cena({ campo: campoDD(0), mao: [[0, DD], A] }); e.por(0, 'Ornithopter', { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' }); lancaX(e, 0, 'Ornithopter'); ok(vivo(e, 'Ornithopter', 0), 'Ornithopter voltou'); ok(cemit(e).includes(GB), 'Urso (VM 2) não');
  const f = cena({ campo: campoDD(4), mao: [[0, DD], A] }); f.por(0, HG, { zona: 'cemiterio' }); lancaX(f, 4, HG); ok(vivo(f, HG, 0), 'Hill Giant voltou com X=4');
  const g = cena({ campo: campoDD(2), mao: [[0, DD], A] }); g.por(0, HG, { zona: 'cemiterio' }); const L: string[] = []; lancaX(g, 2, null, L); igual(L.length, 0, 'nenhum alvo'); ok(vivo(g, DD, 0) && cemit(g).includes(HG), 'Veículo entra e o Gigante (VM 4) fica no cemitério');
});
prova('Dune Drifter', 'Tripular 2: Grizzly Bears (poder 2) sozinho tripula e o Veículo vira criatura artefato 3/3 até o fim do turno; Elvish Mystic (1) sozinho não; Mystic + Mystic (2) sim', () => {
  const e = cena({ campo: [[0, DD], [0, GB]], mao: [A] }); ok(!tem(e, objN(e, 0, DD), 'Creature')); tripula(e, DD, GB); const o = objN(e, 0, DD); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [3, 3]); ok(objN(e, 0, GB).virada, 'o Urso virou');
  andaAte(e, 'limpeza'); M.avancar(e); ok(!tem(e, objN(e, 0, DD), 'Creature'), 'volta a ser só Veículo no fim do turno');
  const f = cena({ campo: [[0, DD], [0, EB]], mao: [A] }); f.perg = null; M.avancar(f); ok(!ofertaAgora(f, DD), 'um Mystic (poder 1) não paga Tripular 2: não oferece');
  const g = cena({ campo: [[0, DD], [0, EB], [0, EB]], mao: [A] }); tripula(g, DD, EB, EB); ok(tem(g, objN(g, 0, DD), 'Creature'), 'dois Mystics (1+1) tripulam');
});

// ───────── Transwarp Hub: {2}{U} artefato Nave; ao entrar mói 5 e pode pôr até duas cartas de artefato dentre elas na mão; Estação; 3+: {T}: criatura alvo não pode ser bloqueada neste turno.
const HUB = 'Transwarp Hub';
const carga = (o: any) => (o.marc as any)?.charge || 0;
const ativaPor = (e: any, nave: string, estacao: boolean) => { e.perg = null; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === nave && !!M.atvDe(e, e.objs[o.id])[o.k]._estacao === estacao); ok(ops.length, 'não oferecido (estação=' + estacao + ')'); M.responder(e, e.perg.ops.indexOf(ops[0])); };
const estaciona = (e: any, nave: string, quem: string) => { ativaPor(e, nave, true); resolveTudo(e, ou(alvoN(e, quem, 0), (p: any) => p.tipo === 'custo' || p.tipo === 'tripular' ? p.ops.findIndex((o: any) => e.objs[o.id]?.n === quem) : -1)); };
const estacionaH = (e: any, quem: string) => estaciona(e, HUB, quem);
const estacionaV = (e: any, quem: string) => estaciona(e, 'U.S.S. Voyager, Lone Wanderer', quem);
const hubNaMesa = (n = 0, extra: any[] = [], mao: any[] = [A]) => cena({ campo: [[0, HUB, n ? { obj: { marc: { charge: n } } } : {}], ...extra], mao });
const topo = (e: any, ...nomes: string[]) => { for (const n of [...nomes].reverse()) e.por(0, n, { zona: 'grimorio' }); };
const lancaHub = (e: any, ...pega: string[]) => { e.perg = null; M.avancar(e); conj(e, HUB); resolveTudo(e, pegaCav(e, ...pega)); };
prova('Transwarp Hub', '{2}{U} artefato Nave (Spacecraft, não criatura); precisa de {U}', () => {
  const e = cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, HUB], A] }); ok(podeConjurar(e, HUB)); joga(e, HUB, pegaCav(e)); const o = objN(e, 0, HUB); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && !tem(e, o, 'Creature'), 'Nave artefato'); igual(M.dadoDe(e, o).vm, 3);
  ok(!podeConjurar(cena({ campo: T(3, WA), mao: [[0, HUB], A] }), HUB), 'sem {U}');
});
prova('Transwarp Hub', 'ao entrar mói cinco: com Sol Ring, Ornithopter e Eye of Ramos (artefatos) entre elas só duas vão à mão (as outras, e as não-artefato, ficam no cemitério); só artefatos são oferecidos', () => {
  const e = cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, HUB], A] }); topo(e, SR, 'Ornithopter', 'Eye of Ramos', HG, GB); const g = grim(e); const L: string[] = [];
  e.perg = null; M.avancar(e); conj(e, HUB); resolveTudo(e, (p: any) => { if (p.tipo === 'cavar') L.push(...p.ops.filter((o: any) => o.a === 'cavar').map((o: any) => e.objs[o.id].n)); return pegaCav(e, SR, 'Ornithopter', 'Eye of Ramos')(p); });
  igual(grim(e), g - 5, 'cinco cartas moídas'); ok(!L.includes(HG) && !L.includes(GB), 'só artefatos oferecidos'); const m = naMaoN(e); igual(m.filter(n => [SR, 'Ornithopter', 'Eye of Ramos'].includes(n)).length - 1, 2, 'duas pegas além da Ornithopter da âncora: ' + m.join()); ok(cemit(e).includes(HG) && cemit(e).includes(GB), 'não-artefatos no cemitério'); igual(cemit(e).length, 3, 'cinco moídas − duas pegas');
});
prova('Transwarp Hub', '"pode" pôr até duas: escolhendo nenhuma, as cinco ficam no cemitério e a mão não ganha carta; com só um artefato entre as cinco, só ele vai à mão', () => {
  const e = cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, HUB], A] }); topo(e, SR, HG, GB, HG, GB); const m = mao(e); lancaHub(e); igual(mao(e), m - 1, 'só a Nave saiu da mão'); igual(cemit(e).length, 5, 'cinco no cemitério'); ok(cemit(e).includes(SR));
  const f = cena({ campo: [[0, IS], ...T(2, WA)], mao: [[0, HUB], A] }); topo(f, SR, HG, GB, HG, GB); const m2 = mao(f); lancaHub(f, SR); igual(mao(f), m2, 'a Nave saiu e o Sol Ring entrou'); ok(naMaoN(f).includes(SR)); igual(cemit(f).length, 4);
});
prova('Transwarp Hub', 'estação (só feitiço): viro outra criatura minha e ponho cargas iguais ao PODER (Hill Giant 3); criatura virada não serve; no turno do oponente não é oferecida', () => {
  const e = hubNaMesa(0, [[0, HG], [0, GB]]); estacionaH(e, HG); igual(carga(objN(e, 0, HUB)), 3, 'Gigante: 3 cargas'); ok(objN(e, 0, HG).virada, 'virou'); estacionaH(e, GB); igual(carga(objN(e, 0, HUB)), 5, '+2 do Urso');
  const f = hubNaMesa(0, [[0, HG, { virada: true }]]); f.perg = null; M.avancar(f); ok(!ofertaAgora(f, HUB), 'só criatura virada: sem estação');
  const g = hubNaMesa(0, [[0, HG]]); aoTurnoDele(g); g.perg = null; M.avancar(g); ok(!ofertaAgora(g, HUB), 'no turno do oponente não');
});
prova('Transwarp Hub', '3+: {T}: criatura alvo não pode ser bloqueada neste turno — Hill Giant ataca e o Urso do oponente não bloqueia (3 de dano); com 2 cargas a habilidade não é oferecida', () => {
  igual(ativas(hubNaMesa(2, [[0, HG], [1, GB]]), HUB), 1, 'com 2 cargas só a estação'); 
  const e = hubNaMesa(3, [[0, HG], [1, GB]]); igual(ativas(e, HUB), 2, 'com 3 cargas: estação e a habilidade'); ativaPor(e, HUB, false); resolveTudo(e, alvoN(e, HG, 0)); ok(virado(e, HUB), 'Nave virou');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar'); let ofereceu = false; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { ofereceu = p.ops.some((o: any) => o.a !== 'pronto' && o.a !== 'passar'); return eleitoSemBloqueio(p); } return -1; }); ok(!ofereceu, 'o Urso não pôde bloquear'); igual(vida(e, 1), 37);
  const f = hubNaMesa(3, [[0, HG], [1, GB]]); ate(f, 'atacar'); atacaCom(f, objN(f, 0, HG)); fecha(f, 'atacar'); let podia = false; andaAte(f, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { podia = p.ops.some((o: any) => o.a !== 'pronto' && o.a !== 'passar'); return eleitoSemBloqueio(p); } return -1; }); ok(podia, 'controle: sem a habilidade o Urso bloqueia');
});

// ───────── U.S.S. Voyager, Lone Wanderer: {3}{G} artefato Nave lendário; ao entrar, revele até dois terrenos, ponha-os virados no campo e o resto no fundo em ordem aleatória; Estação; 8+: criatura artefato 3/3 com voar e vigilância.
const VY = 'U.S.S. Voyager, Lone Wanderer';
prova('U.S.S. Voyager, Lone Wanderer', '{3}{G} artefato Nave LENDÁRIO verde, não criatura; precisa de {G}', () => {
  const e = cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, VY], A] }); ok(podeConjurar(e, VY)); joga(e, VY); const o = objN(e, 0, VY); ok(tem(e, o, 'Artifact') && tem(e, o, 'Spacecraft') && tem(e, o, 'Legendary') && !tem(e, o, 'Creature'), 'Nave artefato lendária'); ok(cor(e, o).includes('G'), 'verde'); igual(M.dadoDe(e, o).vm, 4);
  ok(!podeConjurar(cena({ campo: T(4, WA), mao: [[0, VY], A] }), VY), 'sem {G}'); ok(!kw(e, o, 'voar') && !kw(e, o, 'vigilancia'), 'sem voar/vigilância abaixo de 8');
});
prova('U.S.S. Voyager, Lone Wanderer', 'ao entrar: revela até dois terrenos e os põe VIRADOS no campo; as não-terra reveladas vão ao fundo (nem mão nem cemitério); a carta abaixo do segundo terreno não é tocada', () => {
  const e = cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, VY], A] }); topo(e, HG, SR, PL, GB, MT, 'Serra Angel'); const g = grim(e); joga(e, VY);
  igual(grim(e), g - 2, 'duas terras saíram do grimório'); ok(!naMaoN(e).includes(HG) && !naMaoN(e).includes(SR) && !cemit(e).includes(HG), 'reveladas não vão à mão nem ao cemitério');
  const terras = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && (o.n === PL || o.n === MT)); igual(terras.length, 2, 'Plains e Mountain no campo'); ok(terras.every((o: any) => o.virada), 'viradas');
  const lib = e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n); igual(lib.slice(0, 3).sort(), [GB, HG, SR].sort(), 'Hill Giant, Sol Ring e Urso foram para o fundo (início da lista)'); igual(lib[lib.length - 1], 'Serra Angel', 'a carta depois do segundo terreno continua no topo'); ok(lib.includes(GB));
});
prova('U.S.S. Voyager, Lone Wanderer', 'com um terreno só no grimório revela tudo: põe o terreno e as outras vão ao fundo; sem terreno nenhum, nada entra no campo', () => {
  const e = cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, VY], A] }); e.jogs[0].zonas.grimorio.length = 0; for (const n of [HG, FO, GB]) e.por(0, n, { zona: 'grimorio' }); const antes = e.campo.length; joga(e, VY); igual(e.campo.length, antes + 2, 'Voyager + o único terreno'); igual(grim(e), 2, 'as duas não-terra voltaram ao grimório');
  const f = cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, VY], A] }); f.jogs[0].zonas.grimorio.length = 0; for (const n of [HG, GB]) f.por(0, n, { zona: 'grimorio' }); const a2 = f.campo.length; joga(f, VY); igual(f.campo.length, a2 + 1, 'só a Nave'); igual(grim(f), 2);
});
prova('U.S.S. Voyager, Lone Wanderer', 'estação: cargas = poder da criatura virada (Hill Giant 3 + Serra Angel 4 = 7: ainda não é criatura; + Urso 2 = 9: criatura artefato com voar e vigilância)', () => {
  const e = cena({ campo: [[0, VY], [0, HG], [0, SA], [0, GB]], mao: [A] }); estacionaV(e, HG); estacionaV(e, SA); igual(carga(objN(e, 0, VY)), 7); ok(!tem(e, objN(e, 0, VY), 'Creature'), '7 cargas: não é criatura'); ok(!kw(e, objN(e, 0, VY), 'voar'));
  estacionaV(e, GB); const o = objN(e, 0, VY); igual(carga(o), 9); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact') && tem(e, o, 'Legendary'), 'criatura artefato lendária'); ok(kw(e, o, 'voar') && kw(e, o, 'vigilancia'), 'voar e vigilância'); igual(M.poder(e, o), 3);
});
prova('U.S.S. Voyager, Lone Wanderer', '8 cargas: criatura 3/3 com voar e vigilância ataca sem virar e causa 3 de dano; com 7 cargas não é criatura e não ataca', () => {
  const e = cena({ campo: [[0, VY, { obj: { marc: { charge: 8 } } }]], mao: [A] }); const o = objN(e, 0, VY); ok(tem(e, o, 'Creature'), 'criatura com 8'); ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', eleitoSemBloqueio); igual(vida(e, 1), 37, '3 de dano'); ok(!objN(e, 0, VY).virada, 'vigilância: não virou');
  const f = cena({ campo: [[0, VY, { obj: { marc: { charge: 7 } } }]], mao: [A] }); ok(!tem(f, objN(f, 0, VY), 'Creature'), '7 cargas: não é criatura'); ok(!kw(f, objN(f, 0, VY), 'voar'));
});

// ───────── Invasion of Lorwyn // Winnowing Forces: {4}{B}{G} Batalha Cerco (defesa 5); ao entrar destrua criatura NÃO-Elfo alvo do oponente com poder ≤ nº de terrenos seus. Derrotada: Winnowing Forces (Elfo Guerreiro, P/T = nº de terrenos).
const IL = 'Invasion of Lorwyn', SO7 = 'Sliver Overlord';
const campoIL = () => [[0, SW], [0, FO], ...T(4, WA)];
const aceita = (p: any) => p.tipo === 'jogar' ? 0 : p.tipo === 'talvez' ? 0 : -1;
const lancaIL = (e: any, alvo: string | null, L: string[] = []) => { e.perg = null; M.avancar(e); conj(e, IL); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { L.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvo ? alvoN(e, alvo, 1)(p) : -1; } return -1; }); };
const derrota = (e: any, b: any, quem: string[]) => { forte(e); ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n), { o: b.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(aceita)); };
prova('Invasion of Lorwyn', '{4}{B}{G} Batalha Cerco (não é criatura) com defesa 5 e o oponente como protetor; precisa de {B} e {G}', () => {
  const e = cena({ campo: campoIL(), mao: [[0, IL], A] }); ok(podeConjurar(e, IL)); lancaIL(e, null); const b = objN(e, 0, IL); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'Batalha Cerco'); igual(marc(b, 'defense'), 5, 'defesa 5'); igual(b.protetor, 1, 'o oponente a protege'); igual(M.dadoDe(e, b).vm, 6);
  ok(!podeConjurar(cena({ campo: [[0, SW], ...T(5, WA)], mao: [[0, IL], A] }), IL), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...T(5, WA)], mao: [[0, IL], A] }), IL), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, FO], ...T(3, WA)], mao: [[0, IL], A] }), IL), 'só cinco manas');
});
prova('Invasion of Lorwyn', 'ao entrar destrói criatura do oponente que não é Elfo e tem poder ≤ meus terrenos (6): Hill Giant e Serra Angel sim', () => {
  const e = cena({ campo: [...campoIL(), [1, HG], [1, SA]], mao: [[0, IL], A] }); const L: string[] = []; lancaIL(e, HG, L); ok(L.includes(HG) && L.includes(SA), 'ambos oferecidos'); ok(cemit(e, 1).includes(HG), 'Hill Giant destruído'); ok(vivo(e, SA, 1), 'a outra fica');
  const f = cena({ campo: [...campoIL(), [1, SA]], mao: [[0, IL], A] }); lancaIL(f, SA); ok(cemit(f, 1).includes(SA), 'Serra Angel (4 ≤ 6) destruída');
});
prova('Invasion of Lorwyn', 'NÃO-ELFO: Elvish Mystic (Elfo) não é alvo; poder acima dos terrenos (Sliver Overlord 7 > 6) não é alvo; criatura minha não é alvo', () => {
  const e = cena({ campo: [...campoIL(), [1, EB], [1, SO7], [0, GB]], mao: [[0, IL], A] }); const L: string[] = []; lancaIL(e, null, L); ok(!L.includes(EB), 'Elfo não'); ok(!L.includes(SO7), 'poder 7 > 6 terrenos'); ok(!L.includes(GB), 'minha criatura não'); ok(vivo(e, EB, 1) && vivo(e, SO7, 1) && vivo(e, GB, 0), 'nada morreu');
});
prova('Invasion of Lorwyn', 'o limite acompanha os terrenos: com um sétimo terreno o Sliver Overlord (7) já é alvo', () => {
  const e = cena({ campo: [...campoIL(), [0, WA], [1, SO7]], mao: [[0, IL], A] }); lancaIL(e, SO7); ok(cemit(e, 1).includes(SO7), 'Sliver Overlord (7) destruído com 7 terrenos');
});
prova('Invasion of Lorwyn', 'derrotada (5 de dano): exilada e conjurada transformada — Winnowing Forces, Elfo Guerreiro criatura com P/T igual aos meus terrenos (6; com mais um terreno 7)', () => {
  const e = cena({ campo: [...campoIL(), [0, HG], [0, GB]], mao: [[0, IL], A] }); lancaIL(e, null); const b = objN(e, 0, IL); derrota(e, b, [HG, GB]);
  const c = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && o.n === IL); ok(c, 'voltou ao campo'); ok(tem(e, c, 'Creature') && tem(e, c, 'Elf') && tem(e, c, 'Warrior') && !tem(e, c, 'Battle'), 'Elfo Guerreiro criatura'); igual(pt(e, c), [6, 6], '6 terrenos'); e.por(0, WA); igual(pt(e, c), [7, 7], 'acompanha os terrenos');
});
prova('Invasion of Lorwyn', 'só 3 de dano não derrota (defesa 5): fica Batalha com 2 de defesa', () => {
  const e = cena({ campo: [...campoIL(), [0, HG]], mao: [[0, IL], A] }); lancaIL(e, null); const b = objN(e, 0, IL); derrota(e, b, [HG]); const c = objN(e, 0, IL); ok(tem(e, c, 'Battle') && !tem(e, c, 'Creature'), 'segue Batalha'); igual(marc(c, 'defense'), 2, '5 − 3');
});

// ───────── Invasion of Muraganda // Primordial Plasm: {4}{G} Batalha Cerco (defesa 6); ao entrar ponha um marcador +1/+1 em criatura sua e ela lute com até uma criatura que você não controla. Derrotada: Primordial Plasm 4/4 (no início do combate, outra criatura alvo ganha +2/+2 e perde todas as habilidades).
const IM = 'Invasion of Muraganda';
const campoIM = () => [[0, FO], ...T(4, WA)];
const pref = (e: any, ...ps: [string, number][]) => (p: any) => { if (p.tipo !== 'alvo') return -1; for (const [n, c] of ps) { const k = alvoN(e, n, c)(p); if (k >= 0) return k; } return -1; };
const nenhumAlvo = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const lancaIM = (e: any, ...ps: [string, number][]) => { e.perg = null; M.avancar(e); conj(e, IM); resolveTudo(e, pref(e, ...ps)); };
prova('Invasion of Muraganda', '{4}{G} Batalha Cerco (não é criatura) com defesa 6 e o oponente como protetor; precisa de {G}', () => {
  const e = cena({ campo: campoIM(), mao: [[0, IM], A] }); ok(podeConjurar(e, IM)); lancaIM(e); const b = objN(e, 0, IM); ok(tem(e, b, 'Battle') && tem(e, b, 'Siege') && !tem(e, b, 'Creature'), 'Batalha Cerco'); igual(marc(b, 'defense'), 6, 'defesa 6'); igual(b.protetor, 1); igual(M.dadoDe(e, b).vm, 5);
  ok(!podeConjurar(cena({ campo: T(5, WA), mao: [[0, IM], A] }), IM), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...T(3, WA)], mao: [[0, IM], A] }), IM), 'só quatro manas');
});
prova('Invasion of Muraganda', 'ao entrar: marcador +1/+1 na minha criatura (Hill Giant 4/4) e ela luta com a do oponente (Hill Giant 3/3 morre; a minha leva 3 e sobrevive); o primeiro alvo só pode ser criatura MINHA', () => {
  const e = cena({ campo: [...campoIM(), [0, HG], [0, GB], [1, HG]], mao: [[0, IM], A] }); const L1: string[] = []; e.perg = null; M.avancar(e); conj(e, IM); let k = 0;
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; k++; if (k === 1) { L1.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].ctrl + e.objs[o.o].n)); return alvoN(e, HG, 0)(p); } return alvoN(e, HG, 1)(p); });
  igual(L1.length, 2, 'duas criaturas minhas oferecidas: ' + L1.join()); ok(L1.every(x => x.startsWith('0')), 'primeiro alvo só meu'); igual(mais1(objN(e, 0, HG)), 1, 'marcador +1/+1'); igual(pt(e, objN(e, 0, HG)), [4, 4]); ok(cemit(e, 1).includes(HG), 'o do oponente morreu'); igual(objN(e, 0, HG).dano, 3, '3 de dano na minha'); igual(mais1(objN(e, 0, GB)), 0, 'o outro Urso sem marcador');
});
prova('Invasion of Muraganda', 'a luta é de mão dupla: meu Urso 3/3 (com o marcador) contra a Serra Angel 4/4: o Urso morre e a Serra leva 3 e sobrevive', () => {
  const e = cena({ campo: [...campoIM(), [0, GB], [1, SA]], mao: [[0, IM], A] }); lancaIM(e, [GB, 0], [SA, 1]); ok(cemit(e, 0).includes(GB), 'Urso morreu'); ok(vivo(e, SA, 1), 'Serra sobrevive');
});
prova('Invasion of Muraganda', '"até uma": sem escolher a segunda criatura só vem o marcador e ninguém luta; sem criatura minha o marcador/luta não acontece', () => {
  const e = cena({ campo: [...campoIM(), [0, HG], [1, GB]], mao: [[0, IM], A] }); e.perg = null; M.avancar(e); conj(e, IM); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? (p.ops.some((o: any) => o.a === 'pronto') ? nenhumAlvo(p) : alvoN(e, HG, 0)(p)) : -1); igual(mais1(objN(e, 0, HG)), 1, 'marcador'); ok(vivo(e, GB, 1), 'ninguém lutou'); igual(objN(e, 0, HG).dano, 0, 'sem dano');
  const f = cena({ campo: [...campoIM(), [1, GB]], mao: [[0, IM], A] }); lancaIM(f); ok(vivo(f, GB, 1), 'sem criatura minha o Urso do oponente fica'); ok(tem(f, objN(f, 0, IM), 'Battle'));
});
prova('Invasion of Muraganda', 'derrotada (6 de dano: Hill Giant 4 com o marcador + Serra Angel 4 = 8; 4 só não bastam): exilada e conjurada transformada — Primordial Plasm, Ooze 4/4', () => {
  const e = cena({ campo: [...campoIM(), [0, HG], [0, SA]], mao: [[0, IM], A] }); lancaIM(e, [HG, 0]); const b = objN(e, 0, IM); derrota(e, b, [HG, SA]);
  const c = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && o.n === IM); ok(c, 'voltou'); ok(tem(e, c, 'Creature') && tem(e, c, 'Ooze') && !tem(e, c, 'Battle'), 'Ooze criatura'); igual(pt(e, c), [4, 4]);
  const f = cena({ campo: [...campoIM(), [0, HG]], mao: [[0, IM], A] }); lancaIM(f, [HG, 0]); const b2 = objN(f, 0, IM); derrota(f, b2, [HG]); const c2 = objN(f, 0, IM); ok(tem(f, c2, 'Battle'), 'segue Batalha'); igual(marc(c2, 'defense'), 2, '6 − 4');
});
const combate = (e: any, n: string | null, L: string[] = []) => { andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'alvo') { L.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n + '/' + e.objs[q.o].ctrl : 'j')); return n ? p.ops.findIndex((q: any) => q.o !== undefined && e.objs[q.o].n === n) : -1; } return p.tipo === 'bloquear' || p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); };
prova('Invasion of Muraganda', 'Primordial Plasm no campo: no início do combate no MEU turno, OUTRA criatura alvo (a minha ou a do oponente; nunca ela mesma) ganha +2/+2 e perde todas as habilidades (Serra Angel 6/6 sem voar) até o fim do turno', () => {
  const e = cena({ campo: [[0, IM, { obj: { face: 0 } }], [0, SA], [1, HG]], mao: [A] }); const L: string[] = []; combate(e, SA, L); ok(!L.includes(IM + '/0'), 'ela mesma não é alvo'); ok(L.includes(SA + '/0') && L.includes(HG + '/1'), 'qualquer outra criatura'); igual(pt(e, objN(e, 0, SA)), [6, 6]); ok(!kw(e, objN(e, 0, SA), 'voar') && !kw(e, objN(e, 0, SA), 'vigilancia'), 'perdeu voar'); igual(pt(e, objN(e, 0, IM)), [4, 4]);
  andaAte(e, 'limpeza'); M.avancar(e); igual(pt(e, objN(e, 0, SA)), [4, 4], 'acabou no fim do turno'); ok(kw(e, objN(e, 0, SA), 'voar'), 'voar voltou');
  const f = cena({ campo: [[0, IM, { obj: { face: 0 } }], [0, SA], [1, HG]], mao: [A] }); combate(f, HG); igual(pt(f, objN(f, 1, HG)), [5, 5], 'posso mirar a do oponente');
});

// ───────── Consecrate // Consume: Consecrate {1}{W/B} instantâneo: exile carta alvo de um cemitério; compre uma carta. Consume {2}{W}{B} feitiço: o jogador alvo sacrifica a criatura de maior poder; você ganha vida igual ao poder dela.
const CO = 'Consecrate';
const vezDele = (e: any) => { aoTurnoDele(e); e.por(0, CO, { zona: 'mao' }); e.perg = null; M.avancar(e); };
const alvoCart = (e: any, n: string, j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].dono === j) : -1;
prova('Consecrate', 'Consecrate {1}{W/B}: exila a carta alvo do cemitério do oponente e compra uma carta (mão e grimório: −Consecrate +1; −1)', () => {
  const e = cena({ campo: [[0, PL], [0, WA]], mao: [[0, CO], A] }); e.por(1, HG, { zona: 'cemiterio' }); const m = mao(e), g = grim(e); jogaFace(e, CO, 'esq', alvoCart(e, HG, 1)); ok(exilio(e, 1).includes(HG), 'Hill Giant exilado'); ok(!cemit(e, 1).includes(HG)); igual(mao(e), m, 'saiu Consecrate, entrou a compra'); igual(grim(e), g - 1, 'comprou 1'); ok(cemit(e, 0).includes(CO), 'o instantâneo vai ao meu cemitério');
});
prova('Consecrate', 'o alvo pode ser carta do MEU cemitério; qualquer tipo de carta (um terreno também)', () => {
  const e = cena({ campo: [[0, PL], [0, WA]], mao: [[0, CO], A] }); e.por(0, PL, { zona: 'cemiterio' }); e.por(1, GB, { zona: 'cemiterio' }); jogaFace(e, CO, 'esq', alvoCart(e, PL, 0)); ok(exilio(e, 0).includes(PL), 'minha Plains exilada'); ok(cemit(e, 1).includes(GB), 'a do oponente fica');
});
prova('Consecrate', 'custo híbrido {1}{W/B}: Plains+Wastes e Swamp+Wastes pagam; Mountain+Wastes e um mana só não; sem carta em nenhum cemitério não há alvo e não conjura', () => {
  for (const [t, v] of [[PL, true], [SW, true], [MT, false]] as [string, boolean][]) { const e = cena({ campo: [[0, t], [0, WA]], mao: [[0, CO], A] }); e.por(1, HG, { zona: 'cemiterio' }); igual(podeConjurar(e, CO), v, t); }
  const f = cena({ campo: [[0, PL]], mao: [[0, CO], A] }); f.por(1, HG, { zona: 'cemiterio' }); ok(!podeConjurar(f, CO), 'um mana só'); const g = cena({ campo: [[0, PL], [0, WA]], mao: [[0, CO], A] }); ok(!podeConjurar(g, CO), 'cemitérios vazios: sem alvo');
});
prova('Consecrate', 'Consecrate é instantâneo: conjurável no turno do oponente; Consume é feitiço e não', () => {
  const e = cena({ campo: [[0, PL], [0, SW], ...T(2, WA)], mao: [A] }); e.por(1, HG, { zona: 'cemiterio' }); vezDele(e); ok(podeConjurarAgora(e, CO, 0), 'Consecrate no turno dele'); ok(!M.opcoesPrioridade(e, 0).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CO && o.face === 0), 'Consume não (feitiço)');
});
prova('Consecrate', 'Consume {2}{W}{B}: o oponente sacrifica a criatura de MAIOR PODER (Hill Giant 3 em vez do Urso 2) e eu ganho vida igual ao poder dela (3)', () => {
  const e = cena({ campo: [[0, PL], [0, SW], ...T(2, WA), [1, HG], [1, GB]], mao: [[0, CO], A] }); const v = vida(e, 0); jogaFace(e, CO, 0, alvoJ(1)); ok(cemit(e, 1).includes(HG), 'Hill Giant sacrificado'); ok(vivo(e, GB, 1), 'Urso fica'); igual(vida(e, 0), v + 3, '+3'); ok(cemit(e, 0).includes(CO));
});
prova('Consecrate', 'Consume: poder atual conta (Urso com dois marcadores +1/+1 = 4/4 supera o Hill Giant 3/3: o Urso é sacrificado e ganho 4); sem criaturas no alvo não ganho vida', () => {
  const e = cena({ campo: [[0, PL], [0, SW], ...T(2, WA), [1, HG], [1, GB, { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, CO], A] }); const v = vida(e, 0); jogaFace(e, CO, 0, alvoJ(1)); ok(cemit(e, 1).includes(GB), 'Urso 4/4 sacrificado'); ok(vivo(e, HG, 1)); igual(vida(e, 0), v + 4, '+4');
  const f = cena({ campo: [[0, PL], [0, SW], ...T(2, WA)], mao: [[0, CO], A] }); const w = vida(f, 0); jogaFace(f, CO, 0, alvoJ(1)); igual(vida(f, 0), w, 'sem criatura: sem vida');
});
prova('Consecrate', 'Consume também pode mirar a mim: sacrifico a minha criatura de maior poder (Hill Giant) e ganho 3; precisa de {W} e {B}', () => {
  const e = cena({ campo: [[0, PL], [0, SW], ...T(2, WA), [0, HG], [0, GB]], mao: [[0, CO], A] }); const v = vida(e, 0); jogaFace(e, CO, 0, alvoJ(0)); ok(cemit(e, 0).includes(HG), 'meu Hill Giant'); igual(vida(e, 0), v + 3);
  ok(!M.opcoesPrioridade(cena({ campo: [[0, PL], [0, PL], ...T(2, WA), [1, HG]], mao: [[0, CO], A] }), 0).some((o: any) => o.a === 'conjurar' && o.face === 0), 'sem {B}: Consume não');
});

// ───────── Assure // Assemble: Assure {G/W}{G/W} instantâneo: marcador +1/+1 na criatura alvo; ela ganha indestrutível até o fim do turno. Assemble {4}{G}{W}: três fichas Elfo Cavaleiro 2/2 verdes e brancas com vigilância.
const AS = 'Assure';
prova('Assure', 'Assure {G/W}{G/W}: marcador +1/+1 permanente (Urso 3/3) e indestrutível até o fim do turno; o marcador fica depois', () => {
  const e = cena({ campo: [[0, FO], [0, PL], [0, GB]], mao: [[0, AS], A] }); jogaFace(e, AS, 'esq', alvoN(e, GB, 0)); igual(mais1(objN(e, 0, GB)), 1); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(kw(e, objN(e, 0, GB), 'indestrutivel'), 'indestrutível'); ok(cemit(e).includes(AS));
  andaAte(e, 'limpeza'); M.avancar(e); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'), 'acabou'); igual(pt(e, objN(e, 0, GB)), [3, 3], 'o marcador fica');
});
prova('Assure', 'indestrutível de verdade: Urso 3/3 (Assure) leva 3 de dano de Bolt e sobrevive; sem Assure, Bolt mata o Urso', () => {
  const e = cena({ campo: [[0, FO], [0, PL], [0, GB], [1, MT]], mao: [[0, AS], A] }); jogaFace(e, AS, 'esq', alvoN(e, GB, 0)); e.por(1, BO, { zona: 'mao' }); e.turno.ativo = 0; const alvoDano = objN(e, 0, GB); alvoDano.dano = 3; M.avancar(e); ok(vivo(e, GB, 0), 'dano letal não destrói indestrutível');
  const f = cena({ campo: [[0, GB]], mao: [A] }); objN(f, 0, GB).dano = 2; M.avancar(f); ok(!vivo(f, GB, 0), 'controle: sem Assure o dano letal destrói o Urso (a checagem de estado roda)');
});
prova('Assure', 'custo híbrido: {G}{G}, {W}{W} ou {G}{W} pagam; Mountain não; um mana só não; mira criatura do oponente também', () => {
  for (const [cs, v] of [[[FO, FO], true], [[PL, PL], true], [[FO, PL], true], [[MT, FO], false], [[FO], false]] as [string[], boolean][]) igual(podeConjurar(cena({ campo: [...cs.map(t => [0, t]), [0, GB]], mao: [[0, AS], A] }), AS), v, cs.join('+'));
  const e = cena({ campo: [[0, FO], [0, FO], [1, HG]], mao: [[0, AS], A] }); jogaFace(e, AS, 'esq', alvoN(e, HG, 1)); igual(mais1(objN(e, 1, HG)), 1, 'posso mirar a do oponente'); igual(pt(e, objN(e, 1, HG)), [4, 4]);
});
prova('Assure', 'Assure é instantâneo (no turno do oponente) e exige uma criatura alvo no campo', () => {
  const e = cena({ campo: [[0, FO], [0, PL], [0, GB]], mao: [A] }); aoTurnoDele(e); e.por(0, AS, { zona: 'mao' }); e.perg = null; M.avancar(e); ok(podeConjurarAgora(e, AS, 0), 'no turno dele'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, PL]], mao: [[0, AS], A] }), AS), 'sem criatura em campo: sem alvo');
});
prova('Assure', 'Assemble {4}{G}{W}: três fichas Elfo Cavaleiro 2/2 verdes e brancas com vigilância; precisa de {G} e {W} e seis manas; instantâneo', () => {
  const e = cena({ campo: [[0, FO], [0, PL], ...T(4, WA)], mao: [[0, AS], A] }); jogaFace(e, AS, 0); const f = fichas(e); igual(f.length, 3, 'três fichas'); for (const x of f) { ok(tem(e, x, 'Elf') && tem(e, x, 'Knight') && tem(e, x, 'Creature'), 'Elfo Cavaleiro'); igual(pt(e, x), [2, 2]); igual(cor(e, x).split('').sort().join(''), 'GW', 'verde e branca'); ok(kw(e, x, 'vigilancia'), 'vigilância'); }
  ok(!M.opcoesPrioridade(cena({ campo: [[0, FO], ...T(5, WA)], mao: [[0, AS], A] }), 0).some((o: any) => o.a === 'conjurar' && o.face === 0), 'sem {W}'); ok(!M.opcoesPrioridade(cena({ campo: [[0, FO], [0, PL], ...T(3, WA)], mao: [[0, AS], A] }), 0).some((o: any) => o.a === 'conjurar' && o.face === 0), 'cinco manas');
  const g = cena({ campo: [[0, FO], [0, PL], ...T(4, WA)], mao: [A] }); aoTurnoDele(g); g.por(0, AS, { zona: 'mao' }); g.perg = null; M.avancar(g); ok(M.opcoesPrioridade(g, 0).some((o: any) => o.a === 'conjurar' && g.objs[o.id].n === AS && o.face === 0), 'Assemble no turno do oponente');
});

// ───────── Turn // Burn: Turn {2}{U} instantâneo: até o fim do turno a criatura alvo perde todas as habilidades e vira Estranho vermelho com P/T base 0/1. Burn {1}{R}: 2 de dano a qualquer alvo. Fusão.
const TU = 'Turn';
const campoTU = (ilhas: number, mts: number, wa = 0) => [...T(ilhas, IS), ...T(mts, MT), ...T(wa, WA)];
prova('Turn', 'Turn {2}{U}: Serra Angel 4/4 vira Estranho vermelho 0/1 sem voar nem vigilância até o fim do turno; perde o tipo Anjo; depois volta', () => {
  const e = cena({ campo: [...campoTU(1, 0, 2), [1, SA]], mao: [[0, TU], A] }); jogaFace(e, TU, 'esq', alvoN(e, SA, 1)); const s = objN(e, 1, SA); igual(pt(e, s), [0, 1]); ok(!kw(e, s, 'voar') && !kw(e, s, 'vigilancia'), 'sem habilidades'); igual(cor(e, s), 'R', 'vermelha'); ok(tem(e, s, 'Weird') && !tem(e, s, 'Angel') && tem(e, s, 'Creature'), 'Estranho (e não mais Anjo)');
  andaAte(e, 'limpeza'); M.avancar(e); const d = objN(e, 1, SA); igual(pt(e, d), [4, 4]); ok(kw(e, d, 'voar'), 'voltou'); ok(tem(e, d, 'Angel') && !tem(e, d, 'Weird')); igual(cor(e, d), 'W');
});
prova('Turn', 'P/T BASE 0/1: marcadores +1/+1 continuam valendo (Urso com dois marcadores vira 2/3); a habilidade de mana some (Elvish Mystic deixa de produzir {G})', () => {
  const e = cena({ campo: [...campoTU(1, 0, 2), [1, GB, { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, TU], A] }); igual(pt(e, objN(e, 1, GB)), [4, 4]); jogaFace(e, TU, 'esq', alvoN(e, GB, 1)); igual(pt(e, objN(e, 1, GB)), [2, 3], 'base 0/1 + 2 marcadores');
  const f = cena({ campo: [...campoTU(1, 0, 2), [0, EB]], mao: [[0, TU], [0, 'Giant Growth'], A] }); ok(podeConjurar(cena({ campo: [[0, EB], [0, GB]], mao: [[0, 'Giant Growth'], A] }), 'Giant Growth'), 'controle: o Mystic dá {G}'); jogaFace(f, TU, 'esq', alvoN(f, EB, 0)); ok(!podeConjurarAgora(f, 'Giant Growth', 0), 'sem a habilidade de mana, Giant Growth ({G}) não sai com as Ilhas e Wastes'); 
});
prova('Turn', 'Turn {2}{U}: precisa de {U} e três manas; é instantâneo; só criatura é alvo (sem criatura em campo não conjura)', () => {
  ok(!podeConjurar(cena({ campo: [...campoTU(0, 0, 3), [1, HG]], mao: [[0, TU], A] }), TU), 'sem {U}'); ok(!podeConjurar(cena({ campo: [...campoTU(1, 0, 1), [1, HG]], mao: [[0, TU], A] }), TU), 'dois manas'); ok(!podeConjurar(cena({ campo: [...campoTU(1, 0, 2)], mao: [[0, TU], A] }), TU), 'sem criatura');
  const e = cena({ campo: [...campoTU(1, 0, 2), [1, HG]], mao: [A] }); aoTurnoDele(e); e.por(0, TU, { zona: 'mao' }); e.perg = null; M.avancar(e); ok(podeConjurarAgora(e, TU, 0), 'no turno dele');
});
prova('Turn', 'Burn {1}{R}: 2 de dano ao jogador, e mata o Urso 2/2 mas não o Hill Giant 3/3; precisa de {R}', () => {
  const e = cena({ campo: [...campoTU(0, 1, 1)], mao: [[0, TU], A] }); const v = vida(e, 1); jogaFace(e, TU, 0, alvoJ(1)); igual(vida(e, 1), v - 2, '2 de dano');
  const f = cena({ campo: [...campoTU(0, 1, 1), [1, GB]], mao: [[0, TU], A] }); jogaFace(f, TU, 0, alvoN(f, GB, 1)); ok(cemit(f, 1).includes(GB), 'Urso morreu'); const g = cena({ campo: [...campoTU(0, 1, 1), [1, HG]], mao: [[0, TU], A] }); jogaFace(g, TU, 0, alvoN(g, HG, 1)); ok(vivo(g, HG, 1), 'Giant sobrevive');
  ok(!M.opcoesPrioridade(cena({ campo: [...campoTU(2, 0, 0)], mao: [[0, TU], A] }), 0).some((o: any) => o.a === 'conjurar' && o.face === 0), 'sem {R}: Burn não');
});
prova('Turn', 'fusão (as duas metades da mão, 5 manas): Turn na Serra Angel e Burn nela: a 0/1 morre; fusão não é oferecida com quatro manas; Turn e Burn em alvos diferentes (criatura e jogador)', () => {
  const e = cena({ campo: [...campoTU(1, 1, 3), [1, SA]], mao: [[0, TU], A] }); jogaFace(e, TU, 'fundida', alvoN(e, SA, 1)); ok(cemit(e, 1).includes(SA), 'Serra Angel 0/1 morreu com 2 de dano'); ok(cemit(e, 0).includes(TU), 'a carta vai ao cemitério');
  const f = cena({ campo: [...campoTU(1, 1, 2), [1, SA]], mao: [[0, TU], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === TU && o.face === 'fundida'), 'quatro manas: sem fusão'); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === TU && o.face === 'esq'), 'mas Turn sozinha sim');
  const g = cena({ campo: [...campoTU(1, 1, 3), [1, HG]], mao: [[0, TU], A] }); const v = vida(g, 1); g.perg = null; M.avancar(g); respE(g, (o: any) => o.a === 'conjurar' && g.objs[o.id].n === TU && o.face === 'fundida'); resolveTudo(g, (p: any) => p.tipo === 'alvo' ? (p.ops.some((o: any) => o.jog !== undefined) ? alvoJ(1)(p) : alvoN(g, HG, 1)(p)) : -1); igual(pt(g, objN(g, 1, HG)), [0, 1], 'Giant 0/1'); igual(vida(g, 1), v - 2, 'Burn no jogador');
});

// ───────── Toil // Trouble: Toil {2}{B} feitiço: o jogador alvo compra duas cartas e perde 2 de vida. Trouble {2}{R}: dano ao jogador alvo igual ao número de cartas na mão dele. Fusão.
const TOIL = 'Toil';
const campoTO = (pretos: number, verm: number, wa = 0) => [...T(pretos, SW), ...T(verm, MT), ...T(wa, WA)];
const maoOp = (e: any) => mao(e, 1);
prova('Toil', 'Toil {2}{B}: eu compro duas e perco 2 de vida (mirando a mim); feitiço, precisa de {B}', () => {
  const e = cena({ campo: campoTO(1, 0, 2), mao: [[0, TOIL], A] }); const m = mao(e), v = vida(e, 0); jogaFace(e, TOIL, 'esq', alvoJ(0)); igual(mao(e), m - 1 + 2, 'comprei duas'); igual(vida(e, 0), v - 2, '−2'); ok(cemit(e).includes(TOIL));
  ok(!podeConjurar(cena({ campo: campoTO(0, 0, 3), mao: [[0, TOIL], A] }), TOIL), 'sem {B}'); ok(!podeConjurar(cena({ campo: campoTO(1, 0, 1), mao: [[0, TOIL], A] }), TOIL), 'dois manas');
});
prova('Toil', 'Toil no OPONENTE: ele compra duas e perde 2 (eu nada); não é conjurável no turno dele (feitiço)', () => {
  const e = cena({ campo: campoTO(1, 0, 2), mao: [[0, TOIL], A] }); const m1 = maoOp(e), v1 = vida(e, 1), v0 = vida(e, 0), m0 = mao(e); jogaFace(e, TOIL, 'esq', alvoJ(1)); igual(maoOp(e), m1 + 2, 'ele comprou duas'); igual(vida(e, 1), v1 - 2); igual(vida(e, 0), v0); igual(mao(e), m0 - 1);
  const f = cena({ campo: campoTO(1, 0, 2), mao: [A] }); aoTurnoDele(f); f.por(0, TOIL, { zona: 'mao' }); f.perg = null; M.avancar(f); ok(!podeConjurarAgora(f, TOIL, 0), 'não no turno dele');
});
prova('Toil', 'Trouble {2}{R}: dano ao alvo = cartas na mão dele (3 cartas → 3 de dano; mão vazia → 0); precisa de {R}', () => {
  const e = cena({ campo: campoTO(0, 1, 2), mao: [[0, TOIL], A] }); for (let k = 0; k < 3; k++) e.por(1, GB, { zona: 'mao' }); const n = maoOp(e); const v = vida(e, 1); jogaFace(e, TOIL, 0, alvoJ(1)); igual(vida(e, 1), v - n, `${n} cartas na mão = ${n} de dano`); ok(n >= 3);
  const f = cena({ campo: campoTO(0, 1, 2), mao: [[0, TOIL], A] }); f.jogs[1].zonas.mao.length = 0; const w = vida(f, 1); jogaFace(f, TOIL, 0, alvoJ(1)); igual(vida(f, 1), w, 'mão vazia: 0 de dano');
  ok(!M.opcoesPrioridade(cena({ campo: campoTO(3, 0, 0), mao: [[0, TOIL], A] }), 0).some((o: any) => o.a === 'conjurar' && o.face === 0), 'sem {R}: Trouble não');
});
prova('Toil', 'Trouble na minha própria mão: dano a mim = cartas na minha mão no momento de resolver (depois de pagar)', () => {
  const e = cena({ campo: campoTO(0, 1, 2), mao: [[0, TOIL], A, [0, GB], [0, HG]] }); const v = vida(e, 0); const antes = mao(e) - 1; jogaFace(e, TOIL, 0, alvoJ(0)); igual(vida(e, 0), v - antes, 'dano = ' + antes);
});
prova('Toil', 'fusão (6 manas, {B} e {R}): Toil resolve antes — o oponente compra duas e perde 2; Trouble então bate pelo tamanho da mão dele JÁ com as duas cartas', () => {
  const e = cena({ campo: campoTO(1, 1, 4), mao: [[0, TOIL], A] }); e.jogs[1].zonas.mao.length = 0; e.por(1, GB, { zona: 'mao' }); const v = vida(e, 1); jogaFace(e, TOIL, 'fundida', alvoJ(1)); igual(maoOp(e), 3, 'mão dele: 1 + 2'); igual(vida(e, 1), v - 2 - 3, '−2 de Toil e −3 de Trouble (mão cheia)');
  const f = cena({ campo: campoTO(1, 1, 3), mao: [[0, TOIL], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === TOIL && o.face === 'fundida'), 'cinco manas: sem fusão');
});

// ───────── Vivien, Nature's Avenger (lealdade 3): +1: três marcadores +1/+1 em até uma criatura alvo. −1: revele até uma criatura, ponha-a na mão e o resto no fundo em ordem aleatória. −6: criatura alvo ganha +10/+10 e atropelar até o fim do turno.
const VNA = "Vivien, Nature's Avenger";
const campoViv = () => [[0, FO], [0, FO], ...T(4, WA)];
prova("Vivien, Nature's Avenger", '{4}{G}{G} Planeswalker lendário Vivien (não é criatura) entra com lealdade 3; precisa de {G}{G}', () => {
  const e = cena({ campo: campoViv(), mao: [[0, VNA], A] }); ok(podeConjurar(e, VNA)); joga(e, VNA); const o = objN(e, 0, VNA); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Vivien') && !tem(e, o, 'Creature'), 'Planeswalker lendário'); igual(lo(e, VNA), 3, 'lealdade 3'); igual(M.dadoDe(e, o).vm, 6);
  ok(!podeConjurar(cena({ campo: [[0, FO], ...T(5, WA)], mao: [[0, VNA], A] }), VNA), 'só um {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, VNA], A] }), VNA), 'cinco manas');
});
prova("Vivien, Nature's Avenger", '+1: três marcadores +1/+1 na criatura alvo (Urso 5/5, permanente), lealdade 4; só uma habilidade de lealdade por turno', () => {
  const e = cena({ campo: [pw(VNA, 3), [0, GB]], mao: [A] }); usaPW(e, VNA, 0, alvoN(e, GB, 0)); igual(mais1(objN(e, 0, GB)), 3, 'três marcadores'); igual(pt(e, objN(e, 0, GB)), [5, 5]); igual(lo(e, VNA), 4, '3 + 1'); igual(ativas(e, VNA), 0, 'sem segunda ativação no turno');
  andaAte(e, 'limpeza'); M.avancar(e); igual(pt(e, objN(e, 0, GB)), [5, 5], 'o marcador não some');
});
prova("Vivien, Nature's Avenger", '+1 "até uma": posso não escolher criatura (só a lealdade sobe); posso mirar a do oponente', () => {
  const e = cena({ campo: [pw(VNA, 3), [0, GB], [1, HG]], mao: [A] }); usaPW(e, VNA, 0, nenhumAlvo); igual(lo(e, VNA), 4, 'lealdade subiu'); igual(mais1(objN(e, 0, GB)), 0); igual(mais1(objN(e, 1, HG)), 0);
  const f = cena({ campo: [pw(VNA, 3), [0, GB], [1, HG]], mao: [A] }); usaPW(f, VNA, 0, alvoN(f, HG, 1)); igual(mais1(objN(f, 1, HG)), 3, 'qualquer criatura'); igual(pt(f, objN(f, 1, HG)), [6, 6]);
  const g = cena({ campo: [pw(VNA, 3)], mao: [A] }); usaPW(g, VNA, 0); igual(lo(g, VNA), 4, 'sem criaturas: ainda dá para ativar');
});
prova("Vivien, Nature's Avenger", '−1: revela até uma criatura: Sol Ring e Plains vão ao fundo, Hill Giant vai à mão, e o resto fica; lealdade 2', () => {
  const e = cena({ campo: [pw(VNA, 3)], mao: [A] }); topo(e, SR, PL, HG, 'Serra Angel', GB); const g = grim(e), m = mao(e); usaPW(e, VNA, 1); igual(lo(e, VNA), 2, '3 − 1'); ok(naMaoN(e).includes(HG), 'Hill Giant na mão'); igual(mao(e), m + 1); igual(grim(e), g - 1, 'só uma carta saiu do grimório');
  const lib = e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n); igual(lib.slice(0, 2).sort(), [PL, SR].sort(), 'Sol Ring e Plains no fundo'); igual(lib[lib.length - 1], 'Serra Angel', 'a seguinte continua no topo'); ok(!cemit(e).includes(SR) && !naMaoN(e).includes(SR), 'reveladas não vão ao cemitério/mão');
});
prova("Vivien, Nature's Avenger", '−1 sem criatura no grimório: revela tudo e nada vai à mão; a lealdade cai mesmo assim', () => {
  const e = cena({ campo: [pw(VNA, 3)], mao: [A] }); const m = mao(e), g = grim(e); usaPW(e, VNA, 1); igual(lo(e, VNA), 2); igual(mao(e), m, 'nada na mão'); igual(grim(e), g, 'o grimório voltou inteiro (fundo)');
});
prova("Vivien, Nature's Avenger", '−6 (só com lealdade 6+): a criatura alvo ganha +10/+10 e atropelar até o fim do turno e a Vivien (0) vai ao cemitério; com lealdade 5 não é oferecida', () => {
  const e = cena({ campo: [pw(VNA, 6), [0, GB]], mao: [A] }); igual(ativas(e, VNA), 3, 'as três'); usaPW(e, VNA, 2, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [12, 12]); ok(kw(e, objN(e, 0, GB), 'atropelar'), 'atropelar'); ok(cemit(e).includes(VNA), 'lealdade 0: morre'); ok(!vivo(e, VNA, 0));
  andaAte(e, 'limpeza'); M.avancar(e); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou'); ok(!kw(e, objN(e, 0, GB), 'atropelar'));
  igual(ativas(cena({ campo: [pw(VNA, 5), [0, GB]], mao: [A] }), VNA), 2, 'lealdade 5: só +1 e −1');
});
prova("Vivien, Nature's Avenger", '−6 mata o oponente em combate: Urso 12/12 atropelar contra bloqueador Hill Giant causa 9 de excesso no jogador', () => {
  const e = cena({ campo: [pw(VNA, 6), [0, GB], [1, HG]], mao: [A] }); usaPW(e, VNA, 2, alvoN(e, GB, 0)); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueiaSe); igual(vida(e, 1), 40 - 9, '12 − 3 de resistência = 9 de excesso'); ok(cemit(e, 1).includes(HG));
});

// ───────── Vivien of the Arkbow (lealdade 5): +2: dois marcadores +1/+1 em até uma criatura alvo. −3: a criatura sua alvo causa dano igual ao seu poder à criatura alvo que você não controla. −9: criaturas suas ganham +4/+4 e atropelar até o fim do turno.
const VAB = 'Vivien of the Arkbow';
prova('Vivien of the Arkbow', '{4}{G}{G} Planeswalker lendário Vivien (não é criatura) entra com lealdade 5; precisa de {G}{G}', () => {
  const e = cena({ campo: campoViv(), mao: [[0, VAB], A] }); ok(podeConjurar(e, VAB)); joga(e, VAB); const o = objN(e, 0, VAB); ok(tem(e, o, 'Planeswalker') && tem(e, o, 'Legendary') && tem(e, o, 'Vivien') && !tem(e, o, 'Creature'), 'Planeswalker lendário'); igual(lo(e, VAB), 5, 'lealdade 5'); igual(M.dadoDe(e, o).vm, 6);
  ok(!podeConjurar(cena({ campo: [[0, FO], ...T(5, WA)], mao: [[0, VAB], A] }), VAB), 'só um {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, FO], ...T(3, WA)], mao: [[0, VAB], A] }), VAB), 'cinco manas');
});
prova('Vivien of the Arkbow', '+2: dois marcadores +1/+1 na criatura alvo (Urso 4/4, permanente), lealdade 7; "até uma": pode não escolher (só sobe); uma ativação por turno', () => {
  const e = cena({ campo: [pw(VAB, 5), [0, GB]], mao: [A] }); usaPW(e, VAB, 0, alvoN(e, GB, 0)); igual(mais1(objN(e, 0, GB)), 2); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual(lo(e, VAB), 7, '5 + 2'); igual(ativas(e, VAB), 0, 'uma por turno');
  const f = cena({ campo: [pw(VAB, 5), [0, GB]], mao: [A] }); usaPW(f, VAB, 0, nenhumAlvo); igual(lo(f, VAB), 7); igual(mais1(objN(f, 0, GB)), 0, 'sem alvo');
  const g = cena({ campo: [pw(VAB, 5), [0, GB], [1, HG]], mao: [A] }); usaPW(g, VAB, 0, alvoN(g, HG, 1)); igual(mais1(objN(g, 1, HG)), 2, 'posso mirar a do oponente');
});
prova('Vivien of the Arkbow', '−3: o Hill Giant (3) causa 3 de dano ao Urso do oponente (morre) e NÃO recebe dano de volta (não é luta); lealdade 2', () => {
  const e = cena({ campo: [pw(VAB, 5), [0, HG], [1, GB]], mao: [A] }); usaPW(e, VAB, 1, pref(e, [HG, 0], [GB, 1])); ok(cemit(e, 1).includes(GB), 'Urso morreu'); igual(objN(e, 0, HG).dano, 0, 'sem dano de volta'); igual(lo(e, VAB), 2, '5 − 3');
  const f = cena({ campo: [pw(VAB, 5), [0, GB], [1, SA]], mao: [A] }); usaPW(f, VAB, 1, pref(f, [GB, 0], [SA, 1])); ok(vivo(f, SA, 1), 'Serra 4/4 sobrevive a 2 de dano'); igual(f.objs[objN(f, 1, SA).id].dano, 2, 'dano igual ao poder do Urso (2)'); igual(objN(f, 0, GB).dano, 0, 'sem retorno');
});
prova('Vivien of the Arkbow', '−3: dano = poder ATUAL (Urso com dois marcadores 4/4 mata a Serra Angel 4/4); só mirar criatura que eu NÃO controlo (a segunda); sem criatura do oponente não oferece; lealdade 2 não paga −3', () => {
  const e = cena({ campo: [pw(VAB, 5), [0, GB, { obj: { marc: { '+1/+1': 2 } } }], [1, SA]], mao: [A] }); usaPW(e, VAB, 1, pref(e, [GB, 0], [SA, 1])); ok(cemit(e, 1).includes(SA), 'Serra morreu (4 de dano)');
  const f = cena({ campo: [pw(VAB, 5), [0, GB], [0, HG]], mao: [A] }); igual(ativas(f, VAB), 1, 'sem criatura do oponente só o +2 (o −3 exige a segunda alvo)');
  igual(ativas(cena({ campo: [pw(VAB, 2), [0, GB], [1, HG]], mao: [A] }), VAB), 1, 'lealdade 2: só +2');
});
prova('Vivien of the Arkbow', '−9 (só com lealdade 9+): minhas criaturas ganham +4/+4 e atropelar até o fim do turno, as do oponente não; a Vivien (0) vai ao cemitério; com lealdade 8 não é oferecida', () => {
  const e = cena({ campo: [pw(VAB, 9), [0, GB], [0, HG], [1, GB]], mao: [A] }); igual(ativas(e, VAB), 3, 'as três'); usaPW(e, VAB, 2); igual(pt(e, objN(e, 0, GB)), [6, 6]); igual(pt(e, objN(e, 0, HG)), [7, 7]); ok(kw(e, objN(e, 0, GB), 'atropelar') && kw(e, objN(e, 0, HG), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'a do oponente não'); ok(!kw(e, objN(e, 1, GB), 'atropelar')); ok(cemit(e).includes(VAB), 'lealdade 0: morre');
  andaAte(e, 'limpeza'); M.avancar(e); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou no fim do turno');
  igual(ativas(cena({ campo: [pw(VAB, 8), [0, GB], [1, HG]], mao: [A] }), VAB), 2, 'lealdade 8: só +2 e −3');
});
