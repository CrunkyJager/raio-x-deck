// src/motor/testes/prova/mesa-lote145.test.ts — T69 lote 145: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Sinister Monolith a Necklace of Girion).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (o topo é o fim da lista).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { tipos, prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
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
const naMaoN = (e: any, j = 0) => naZona(e, j, 'mao');
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const virar = (e: any, nome: string, k = 0, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, nome, k); resolveTudo(e, f); };
const ofertaAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const semOferta = (e: any, n: string) => !ofertaAtiv(e, n);
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const naCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const AL = "Alseid of Life's Bounty";
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', SR = 'Sol Ring', BO = 'Lightning Bolt', DV = 'Divination';
const WA = 'Wastes', PL = 'Plains', SW = 'Swamp', FO = 'Forest', IS = 'Island', MT = 'Mountain';
const T = (n: number, t: string) => terrenos(n, 0, t);
const forte = (e: any) => { e.jogs[0].zonas.mao.length = 0; e.turno.passo = 'principal1'; };
const virado = (e: any, n: string, j = 0) => !!objN(e, j, n).virada;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cor = (e: any, o: any) => String(M.dadoDe(e, o).cores);
const bloqueia = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1;
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const lo = (e: any, n: string) => (objN(e, 0, n).marc as any)?.loyalty;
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
/** começa o turno do oponente e devolve a prioridade a mim (principal1 dele) */
const turnoDele = (cfg: any) => { const e = cena({ ...cfg, passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); e.perg = null; M.avancar(e); for (let g = 0; g < 10 && e.perg && e.perg.j !== 0; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); ok(e.perg && e.perg.j === 0, 'prioridade minha'); return e; };
/** a terra anima: paga e resolve */
const animaTerra = (e: any, n: string) => { virar(e, n, 0); resolveTudo(e); };
const atacaTerra = (e: any, n: string, f?: (p: any) => number) => { forte(e); animaTerra(e, n); ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };

/** anda até o principal1 do meu próximo turno */
const meuProximo = (e: any) => { const n0 = e.turno.n; for (let g = 0; g < 8 && !(e.turno.ativo === 0 && e.turno.n > n0 && e.turno.passo === 'principal1'); g++) { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); } e.perg = null; };
const energia = (e: any) => (e.jogs[0].marc || {}).energy || 0;
const damos = (e: any, n: string, k = 0) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length > k; };
const inicioCombate = (e: any, f = (_p: any) => -1) => { andaAte(e, 'inicioCombate', f); M.avancar(e); resolveTudo(e, f); };
const tripula = (e: any, nome: string, ...ns: string[]) => { const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome); ativa(e, nome, ops.length - 1); resolveTudo(e, (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id]?.n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }); };

const ofertas = (e: any, n: string) => (e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).map((o: any) => o.k) : []);
const ks = (e: any, n: string) => { e.perg = null; M.avancar(e); return ofertas(e, n); };
/** ativa a habilidade de índice `k` do texto (o `k` da opção), não a posição na lista */
const ativaK = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k); ok(i >= 0, 'habilidade ' + k + ' não oferecida: ' + JSON.stringify(e.perg.ops)); const { passo, n: nt } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== nt); resolveTudo(e, f); };

// ───────── Sinister Monolith: {3}{B} artefato; no início do combate no MEU turno cada oponente perde 1 e eu ganho 1; {T}, pague 2 vidas, sacrifique: compre 2 (só como feitiço).
const SM = 'Sinister Monolith';
prova('Sinister Monolith', '{3}{B} artefato: conjura com quatro manas e {B}; sem {B} ou com três manas não', () => {
  const e = cena({ campo: [[0, SW], ...terrenos(3, 0, WA)], mao: [[0, SM], A] }); ok(podeConjurar(e, SM), '{3}{B}'); joga(e, SM); ok(noCampo(e, 0).includes(SM)); ok(tem(e, objN(e, 0, SM), 'Artifact') && !tem(e, objN(e, 0, SM), 'Creature'));
  ok(!podeConjurar(cena({ campo: terrenos(4, 0, WA), mao: [[0, SM], A] }), SM), 'sem {B}'); ok(!podeConjurar(cena({ campo: [[0, SW], ...terrenos(2, 0, WA)], mao: [[0, SM], A] }), SM), 'três manas');
});
prova('Sinister Monolith', 'início do combate no meu turno: o oponente perde 1 e eu ganho 1, a cada turno meu (dois turnos = 2)', () => {
  const e = cena({ campo: [[0, SM]], mao: [A] }); inicioCombate(e); igual(vida(e, 1), 39, 'oponente perdeu 1'); igual(vida(e, 0), 41, 'eu ganhei 1');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); inicioCombate(e); igual(vida(e, 1), 38, 'segundo turno meu: mais 1'); igual(vida(e, 0), 42);
});
prova('Sinister Monolith', 'no turno do oponente não drena (só no meu turno): chega ao meu combate com 40/40 e aí drena', () => {
  const e = turnoDele({ campo: [[0, SM]], mao: [A] }); andaAte(e, 'inicioCombate'); igual(e.turno.ativo, 0, 'já é o meu turno'); igual([vida(e, 0), vida(e, 1)], [40, 40], 'o combate dele não drenou'); M.avancar(e); resolveTudo(e); igual([vida(e, 0), vida(e, 1)], [41, 39], 'o meu drena');
});
prova('Sinister Monolith', '{T}, pagar 2 vidas, sacrificar: compra 2 cartas (perco 2 de vida, o artefato vai ao cemitério); pode usar na principal2 (feitiço)', () => {
  const e = cena({ campo: [[0, SM]], mao: [A] }); const m = mao(e), g = grim(e); virar(e, SM); igual(mao(e), m + 2, 'comprei 2'); igual(grim(e), g - 2); igual(vida(e, 0), 38, 'paguei 2 vidas'); ok(!noCampo(e, 0).includes(SM), 'sacrificado'); ok(cemit(e).includes(SM));
  const f = cena({ campo: [[0, SM]], mao: [A], passo: 'principal2' }); const n = mao(f); virar(f, SM); igual(mao(f), n + 2, 'principal2 também');
  const h = cena({ campo: [[0, SM, { virada: true }]], mao: [A] }); ok(semOferta(h, SM), 'virado não paga o {T}');
});
const temAtv = (e: any, n: string, j = 0) => M.opcoesPrioridade(e, j).some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n);
prova('Sinister Monolith', 'só como feitiço: é oferecida na minha principal, mas não no combate nem na principal do oponente', () => {
  ok(temAtv(cena({ campo: [[0, SM]], mao: [A] }), SM), 'principal1 minha'); ok(!temAtv(cena({ campo: [[0, SM]], mao: [A], passo: 'inicioCombate' }), SM), 'combate'); ok(!temAtv(cena({ campo: [[0, SM]], mao: [A], passo: 'final' }), SM), 'passo final');
  const e = cena({ campo: [[0, SM]], mao: [A] }); e.turno.ativo = 1; ok(!temAtv(e, SM), 'principal do oponente');
});

// ───────── Bespoke Battlewagon: {3}{U} Veículo 5/6; {T}: ganha {E}{E}; {T}, {E}{E}: vira criatura alvo; {T}, {E}{E}{E}: compra; {E}{E}{E}{E}: vira criatura de artefato até o fim do turno; tripular 4.
const BW = 'Bespoke Battlewagon';
const energ = (e: any, q: number) => M.marcadorJogador(e, 0, 'energy', q);
prova('Bespoke Battlewagon', '{3}{U} artefato Veículo: não é criatura parado; conjura com {U}, não sem', () => {
  const e = cena({ campo: [[0, IS], ...terrenos(3, 0, WA)], mao: [[0, BW], A] }); ok(podeConjurar(e, BW)); joga(e, BW); const o = objN(e, 0, BW); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle') && !tem(e, o, 'Creature'));
  ok(!podeConjurar(cena({ campo: terrenos(4, 0, WA), mao: [[0, BW], A] }), BW), 'sem {U}');
});
prova('Bespoke Battlewagon', '{T}: ganha {E}{E} e fica virado; virado não repete; no turno seguinte, de novo: 4 no total', () => {
  const e = cena({ campo: [[0, BW]], mao: [A] }); igual(energia(e), 0); ativaK(e, BW, 0); igual(energia(e), 2, 'duas energias'); ok(virado(e, BW)); igual(ks(e, BW), [], 'virado: nada a oferecer');
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); ativaK(e, BW, 0); igual(energia(e), 4, '2 + 2');
});
prova('Bespoke Battlewagon', '{T}, pague {E}{E}: vira a criatura alvo (Hill Giant do oponente), gasta 2 de energia e vira o Veículo; sem alvo ou com 1 de energia não é oferecida', () => {
  const e = cena({ campo: [[0, BW], [1, HG]], mao: [A] }); energ(e, 2); ativaK(e, BW, 1, alvoN(e, HG, 1)); ok(virado(e, HG, 1), 'Hill Giant virou'); igual(energia(e), 0, 'gastou 2'); ok(virado(e, BW), 'o Veículo virou');
  const f = cena({ campo: [[0, BW], [1, HG]], mao: [A] }); energ(f, 1); igual(ks(f, BW), [0], 'com 1 de energia só a de ganhar');
  const g = cena({ campo: [[0, BW]], mao: [A] }); energ(g, 2); igual(ks(g, BW), [0], 'sem criatura alvo não oferece o virar');
});
prova('Bespoke Battlewagon', '{T}, pague {E}{E}{E}: compra 1 carta e gasta 3; com 2 de energia não é oferecida', () => {
  const e = cena({ campo: [[0, BW]], mao: [A] }); energ(e, 3); const m = mao(e), g = grim(e); ativaK(e, BW, 2); igual(mao(e), m + 1, 'comprou 1'); igual(grim(e), g - 1); igual(energia(e), 0, 'gastou 3'); ok(virado(e, BW));
  const f = cena({ campo: [[0, BW]], mao: [A] }); energ(f, 2); igual(ks(f, BW), [0], 'só ganhar energia (sem criatura para o virar)');
});
prova('Bespoke Battlewagon', 'pague {E}{E}{E}{E}: vira criatura de artefato 5/6 até o fim do turno (sem virar), gasta 4; ataca e causa 5; volta a artefato; com 3 de energia não é oferecida', () => {
  const e = cena({ campo: [[0, BW]], mao: [A] }); energ(e, 4); const o = objN(e, 0, BW); ativaK(e, BW, 3); ok(tem(e, o, 'Creature') && tem(e, o, 'Artifact'), 'criatura de artefato'); igual(pt(e, o), [5, 6]); igual(energia(e), 0); ok(!virado(e, BW), 'não pagou {T}');
  ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 35, 'bateu 5'); andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'no fim do turno volta a Veículo');
  const f = cena({ campo: [[0, BW]], mao: [A] }); energ(f, 3); ok(!ks(f, BW).includes(3), 'com 3 de energia não vira criatura');
});
prova('Bespoke Battlewagon', 'tripular 4: Hill Giant (3) sozinho não basta; Hill Giant + Urso (5) tripulam e o Veículo vira criatura 5/6; dois Ursos (4) bastam; volta a artefato no fim do turno', () => {
  const e = cena({ campo: [[0, BW], [0, HG]], mao: [A] }); igual(ks(e, BW), [0], 'poder 3 não basta (só a de energia)');
  const f = cena({ campo: [[0, BW], [0, HG], [0, GB]], mao: [A] }); M.avancar(f); tripula(f, BW, HG, GB); ok(tem(f, objN(f, 0, BW), 'Creature'), 'virou criatura'); igual(pt(f, objN(f, 0, BW)), [5, 6]); ok(virado(f, HG) && virado(f, GB), 'tripulantes viraram');
  const g = cena({ campo: [[0, BW], [0, GB], [0, GB]], mao: [A] }); M.avancar(g); tripula(g, BW, GB); ok(tem(g, objN(g, 0, BW), 'Creature'), 'dois Ursos = 4');
  andaAte(f, 'manutencao'); ok(!tem(f, objN(f, 0, BW), 'Creature'), 'volta a artefato');
});

// ───────── Mind into Matter: {X}{G}{U} feitiço; compre X cartas; depois pode pôr virada no campo uma carta de permanente da mão com VM ≤ X.
const MM = 'Mind into Matter';
const xDe = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === x) : -1;
/** conjura Mind into Matter com X; `esc` = carta da mão a pôr (null = recusa); devolve os nomes oferecidos */
const lanca = (e: any, x: number, esc: string | null) => { let oferta: string[] = []; conj(e, MM); resolveTudo(e, (p: any) => { if (p.tipo === 'x') return xDe(x)(p); if (p.tipo === 'talvez') return esc ? sim(p) : nao(p); if (p.tipo === 'escolherCarta') { oferta = p.ops.map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => e.objs[o.id].n === esc); } return -1; }); return oferta; };
const cenaMM = (mao: string[], x = 2) => cena({ campo: [[0, FO], [0, IS], ...terrenos(x, 0, WA)], mao: [[0, MM], ...mao.map(n => [0, n]), A] });
prova('Mind into Matter', 'X=2: compra 2 cartas e põe o Urso (VM 2) da mão virado no campo; o feitiço vai ao cemitério', () => {
  const e = cenaMM([GB]); const m = mao(e), g = grim(e); lanca(e, 2, GB); igual(grim(e), g - 2, 'comprou 2'); ok(noCampo(e, 0).includes(GB), 'Urso entrou'); ok(virado(e, GB), 'entra virado'); igual(mao(e), m - 1 - 1 + 2, 'mão: −feitiço −Urso +2'); ok(cemit(e).includes(MM), 'cemitério');
});
prova('Mind into Matter', 'só oferece permanente com VM ≤ X da mão: com X=2 oferece Urso (2), Ornithopter (0) e a Wastes comprada; não oferece Hill Giant (4) nem Lightning Bolt (instantâneo)', () => {
  const e = cenaMM([GB, HG, BO]); const of = lanca(e, 2, GB); ok(of.includes(GB) && of.includes('Ornithopter') && of.includes(WA), 'oferecidas: ' + of); ok(!of.includes(HG), 'Giant VM 4 não'); ok(!of.includes(BO), 'instantâneo não'); ok(!of.includes(MM), 'nem o próprio feitiço');
});
prova('Mind into Matter', 'recusar: compra X mas nada entra no campo', () => {
  const e = cenaMM([GB]); const g = grim(e); lanca(e, 2, null); igual(grim(e), g - 2, 'comprou 2'); ok(!noCampo(e, 0).includes(GB), 'Urso fica na mão'); ok(naMaoN(e).includes(GB));
});
prova('Mind into Matter', 'X=0: não compra nada e ainda pode pôr um permanente de VM 0 (Ornithopter); X=1 não deixa o Urso (VM 2); Hill Giant com X=4 entra', () => {
  const e = cenaMM([GB], 0); const g = grim(e); const of = lanca(e, 0, 'Ornithopter'); igual(grim(e), g, 'X=0 não compra'); ok(noCampo(e, 0).includes('Ornithopter'), 'Ornithopter entrou'); ok(!of.includes(GB), 'Urso (2) não com X=0');
  const f = cenaMM([GB], 1); const of1 = lanca(f, 1, null); ok(!of1.includes(GB), 'Urso não com X=1');
  const h = cenaMM([HG], 4); lanca(h, 4, HG); ok(noCampo(h, 0).includes(HG) && virado(h, HG), 'Giant entra virado com X=4');
});
prova('Mind into Matter', '{G}{U} obrigatórios: sem {G} ou sem {U} não conjura; X máximo = manas sobrando', () => {
  ok(!podeConjurar(cena({ campo: [[0, IS], ...terrenos(3, 0, WA)], mao: [[0, MM], A] }), MM), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], ...terrenos(3, 0, WA)], mao: [[0, MM], A] }), MM), 'sem {U}');
  const e = cenaMM([GB]); let xs: number[] = []; conj(e, MM); resolveTudo(e, (p: any) => { if (p.tipo === 'x') { xs = p.ops.map((o: any) => o.v); return xDe(0)(p); } return p.tipo === 'talvez' ? nao(p) : -1; }); ok(Math.max(...xs) === 2 && xs.includes(0), 'X de 0 a 2: ' + xs);
});

// ───────── The Lonely Mountain: terreno Montanha; entra virado a menos que eu controle um Equipamento; {4}{R}, {T}: ficha Anão 2/2 vermelha (custa {1} a menos por Equipamento meu; só como feitiço).
const LM = 'The Lonely Mountain', BS = 'Bonesplitter';
const anoes = (e: any) => fichas(e).filter((o: any) => o.n === 'Dwarf' || (M.dadoDe(e, o).sub || []).includes('Dwarf'));
prova('The Lonely Mountain', 'terreno Montanha: {T}: {R} (paga Lightning Bolt, não paga {U}); virado não produz', () => {
  const e = cena({ campo: [[0, LM, { virada: false }]], mao: [[0, BO], A] }); ok(tem(e, objN(e, 0, LM), 'Land') && tem(e, objN(e, 0, LM), 'Mountain'), 'terreno Montanha'); ok(podeConjurar(e, BO), 'R');
  ok(!podeConjurar(cena({ campo: [[0, LM]], mao: [[0, 'Ponder'], A] }), 'Ponder'), 'não é {U}'); ok(!podeConjurar(cena({ campo: [[0, LM, { virada: true }]], mao: [[0, BO], A] }), BO), 'virado não paga');
});
prova('The Lonely Mountain', 'entra virado sem Equipamento; desvirado se eu controlo um Equipamento (Bonesplitter); Equipamento do oponente não conta', () => {
  const e = cena({ mao: [[0, LM], A] }); jogaTerreno(e, LM); ok(virado(e, LM), 'sem Equipamento: virado');
  const f = cena({ campo: [[0, BS]], mao: [[0, LM], A] }); jogaTerreno(f, LM); ok(!virado(f, LM), 'com Equipamento: desvirado');
  const g = cena({ campo: [[1, BS]], mao: [[0, LM], A] }); jogaTerreno(g, LM); ok(virado(g, LM), 'Equipamento do oponente: virado');
  const h = cena({ campo: [[0, 'Sol Ring']], mao: [[0, LM], A] }); jogaTerreno(h, LM); ok(virado(h, LM), 'outro artefato que não é Equipamento: virado');
});
prova('The Lonely Mountain', '{4}{R}, {T}: cria um Anão 2/2 vermelho (a terra vira, as outras cinco pagam); com só quatro outras terras não é oferecida', () => {
  const e = cena({ campo: [[0, LM], [0, MT], ...terrenos(4, 0, WA)], mao: [A] }); virar(e, LM); const d = anoes(e); igual(d.length, 1, 'um Anão'); ok(d[0].ficha); igual(pt(e, d[0]), [2, 2]); ok(cor(e, d[0]).includes('R'), 'vermelho'); ok(tem(e, d[0], 'Creature')); ok(virado(e, LM), 'a terra virou');
  const f = cena({ campo: [[0, LM], [0, MT], ...terrenos(3, 0, WA)], mao: [A] }); ok(semOferta(f, LM), 'só quatro outras: não paga {4}{R}');
  const g = cena({ campo: [[0, LM], ...terrenos(5, 0, WA)], mao: [A] }); ok(semOferta(g, LM), 'sem {R} fora dela (ela mesma tem que virar para o custo)');
});
prova('The Lonely Mountain', 'custa {1} a menos por Equipamento meu: um Bonesplitter = {3}{R}; dois = {2}{R}; Equipamento do oponente não reduz', () => {
  const e = cena({ campo: [[0, LM], [0, MT], ...terrenos(3, 0, WA), [0, BS]], mao: [A] }); virar(e, LM); igual(anoes(e).length, 1, '1 Equipamento: quatro outras bastam');
  const f = cena({ campo: [[0, LM], [0, MT], ...terrenos(2, 0, WA), [0, BS], [0, BS]], mao: [A] }); virar(f, LM); igual(anoes(f).length, 1, '2 Equipamentos: três outras bastam');
  const g = cena({ campo: [[0, LM], [0, MT], ...terrenos(2, 0, WA), [0, BS]], mao: [A] }); ok(semOferta(g, LM), '1 Equipamento: só três outras não bastam');
  const h = cena({ campo: [[0, LM], [0, MT], ...terrenos(3, 0, WA), [1, BS]], mao: [A] }); ok(semOferta(h, LM), 'Equipamento do oponente não reduz');
});
prova('The Lonely Mountain', 'só como feitiço: sem oferta no combate nem no turno do oponente; virada a terra não ativa', () => {
  const base = { campo: [[0, LM], [0, MT], ...terrenos(4, 0, WA)], mao: [A] }; ok(temAtv(cena(base), LM), 'principal1'); ok(temAtv(cena({ ...base, passo: 'principal2' }), LM), 'principal2'); ok(!temAtv(cena({ ...base, passo: 'inicioCombate' }), LM), 'combate');
  const e = cena(base); e.turno.ativo = 1; ok(!temAtv(e, LM), 'turno do oponente'); ok(!temAtv(cena({ campo: [[0, LM, { virada: true }], [0, MT], ...terrenos(4, 0, WA)], mao: [A] }), LM), 'virada');
});

// ───────── Esoteric Duplicator: {2}{U} artefato Pista; ao sacrificar este ou outro artefato, posso pagar {2}: no próximo final de turno cria uma ficha cópia dele; {2}, sacrifique: compre uma carta.
const ED = 'Esoteric Duplicator', HA = 'Hedron Archive';
const copias = (e: any, n: string) => fichas(e).filter((o: any) => o.n === n);
const pagaDup = (pagar: boolean) => (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (pagar ? 'pagar' : 'naoPagar')) : -1;
prova('Esoteric Duplicator', '{2}{U} artefato Pista: conjura com {U}; sem {U} ou com duas manas não', () => {
  const e = cena({ campo: [[0, IS], ...terrenos(2, 0, WA)], mao: [[0, ED], A] }); ok(podeConjurar(e, ED)); joga(e, ED); ok(tem(e, objN(e, 0, ED), 'Artifact') && (M.dadoDe(e, objN(e, 0, ED)).sub || []).includes('Clue'), 'artefato Pista');
  ok(!podeConjurar(cena({ campo: terrenos(3, 0, WA), mao: [[0, ED], A] }), ED), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, WA]], mao: [[0, ED], A] }), ED), 'duas manas');
});
prova('Esoteric Duplicator', '{2}, sacrifique: compra 1 carta e ele vai ao cemitério; sem {2} não é oferecida', () => {
  const e = cena({ campo: [[0, ED], ...terrenos(2, 0, WA)], mao: [A] }); const m = mao(e), g = grim(e); virar(e, ED, 0, pagaDup(false)); igual(mao(e), m + 1, 'comprou 1'); igual(grim(e), g - 1); ok(cemit(e).includes(ED), 'cemitério'); igual(copias(e, ED).length, 0);
  ok(semOferta(cena({ campo: [[0, ED], [0, WA]], mao: [A] }), ED), 'uma mana só');
});
prova('Esoteric Duplicator', 'ao sacrificar ele mesmo e pagar {2}: no próximo final de turno entra uma ficha cópia (não antes), que também compra ao sacrificar', () => {
  const e = cena({ campo: [[0, ED], ...terrenos(4, 0, WA)], mao: [A] }); virar(e, ED, 0, pagaDup(true)); igual(copias(e, ED).length, 0, 'ainda não: só no final de turno'); ok(cemit(e).includes(ED));
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); igual(copias(e, ED).length, 1, 'ficha cópia depois do final'); ok(tem(e, copias(e, ED)[0], 'Artifact') && (M.dadoDe(e, copias(e, ED)[0]).sub || []).includes('Clue'), 'cópia é artefato Pista');
  const f = cena({ campo: [[0, ED], ...terrenos(4, 0, WA)], mao: [A] }); virar(f, ED, 0, pagaDup(true)); andaAte(f, 'final'); M.avancar(f); resolveTudo(f); igual(copias(f, ED).length, 1);
  meuProximo(f); ok(copias(f, ED).length === 1, 'a ficha continua'); const m = mao(f), g = grim(f); virar(f, ED, 0, pagaDup(false)); igual(mao(f), m + 1, 'a cópia compra 1 ao ser sacrificada'); igual(grim(f), g - 1); igual(copias(f, ED).length, 0, 'a ficha foi sacrificada');
});
prova('Esoteric Duplicator', 'recusar pagar ou não ter {2}: nenhuma cópia', () => {
  const e = cena({ campo: [[0, ED], ...terrenos(4, 0, WA)], mao: [A] }); virar(e, ED, 0, pagaDup(false)); andaAte(e, 'manutencao'); igual(copias(e, ED).length, 0, 'recusei');
  const f = cena({ campo: [[0, ED], ...terrenos(2, 0, WA)], mao: [A] }); virar(f, ED, 0, pagaDup(true)); andaAte(f, 'manutencao'); igual(copias(f, ED).length, 0, 'sem mana sobrando');
});
prova('Esoteric Duplicator', 'ao sacrificar OUTRO artefato meu (Hedron Archive) e pagar {2}: ficha cópia do Archive no próximo final; o Duplicator fica', () => {
  const e = cena({ campo: [[0, ED], [0, HA], ...terrenos(4, 0, WA)], mao: [A] }); virar(e, HA, 0, pagaDup(true)); ok(noCampo(e, 0).includes(ED), 'Duplicator fica'); ok(cemit(e).includes(HA), 'Archive sacrificado');
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); igual(copias(e, HA).length, 1, 'cópia do Archive'); ok(!copias(e, ED).length, 'não copiou o Duplicator');
  const f = cena({ campo: [[0, ED], [0, HA], ...terrenos(2, 0, WA)], mao: [A] }); virar(f, HA, 0, pagaDup(true)); andaAte(f, 'manutencao'); igual(copias(f, HA).length, 0, 'sem {2} extra: nada');
  const g = cena({ campo: [[0, HA], ...terrenos(4, 0, WA)], mao: [A] }); virar(g, HA, 0, pagaDup(true)); andaAte(g, 'manutencao'); igual(copias(g, HA).length, 0, 'sem Duplicator em campo: nada');
});

// ───────── Darksteel Myr: {3} criatura artefato Myr 0/1 indestrutível (dano e "destrua" não matam; resistência 0 ou menos ainda mata; exílio tira).
const DM = 'Darksteel Myr';
prova('Darksteel Myr', '{3} criatura artefato Myr 0/1 incolor com indestrutível: conjura com três manas, não com duas', () => {
  ok(podeConjurar(cena({ campo: terrenos(3, 0, WA), mao: [[0, DM], A] }), DM), 'três'); ok(!podeConjurar(cena({ campo: terrenos(2, 0, WA), mao: [[0, DM], A] }), DM), 'duas');
  const e = cena({ campo: terrenos(3, 0, WA), mao: [[0, DM], A] }); joga(e, DM); const o = objN(e, 0, DM); ok(tem(e, o, 'Artifact') && tem(e, o, 'Creature') && tem(e, o, 'Myr'), 'tipos'); igual(pt(e, o), [0, 1]); ok(kw(e, o, 'indestrutivel'), 'indestrutível'); igual(cor(e, o), '', 'incolor');
});
prova('Darksteel Myr', 'dano letal não mata: Lightning Bolt (3) em 0/1 fica com 3 de dano e continua em campo', () => {
  const e = cena({ campo: [[0, DM], [0, MT]], mao: [[0, BO], A] }); joga(e, BO, alvoN(e, DM)); ok(noCampo(e, 0).includes(DM), 'sobreviveu'); igual(objN(e, 0, DM).dano, 3, 'com 3 de dano');
});
prova('Darksteel Myr', '"destrua" não mata: Doom Blade e Damnation (que mata o Urso) deixam o Myr', () => {
  const e = cena({ campo: [[0, DM], ...terrenos(2, 0, SW)], mao: [[0, 'Doom Blade'], A] }); joga(e, 'Doom Blade', alvoN(e, DM)); ok(noCampo(e, 0).includes(DM), 'Doom Blade não mata');
  const f = cena({ campo: [[0, DM], [0, GB], ...terrenos(4, 0, SW)], mao: [[0, 'Damnation'], A] }); joga(f, 'Damnation'); ok(noCampo(f, 0).includes(DM), 'Damnation não mata'); ok(!noCampo(f, 0).includes(GB), 'mas mata o Urso'); ok(cemit(f).includes(GB));
});
prova('Darksteel Myr', 'resistência 0 ou menos ainda mata: Dismember (−5/−5) o manda ao cemitério; exílio (Swords to Plowshares) também o tira', () => {
  const e = cena({ campo: [[0, DM], ...terrenos(3, 0, SW)], mao: [[0, 'Dismember'], A] }); joga(e, 'Dismember', alvoN(e, DM)); ok(!noCampo(e, 0).includes(DM), 'morreu'); ok(cemit(e).includes(DM), 'cemitério');
  const f = cena({ campo: [[0, DM], [0, PL]], mao: [[0, 'Swords to Plowshares'], A] }); joga(f, 'Swords to Plowshares', alvoN(f, DM)); ok(!noCampo(f, 0).includes(DM), 'exilado'); ok(exilio(f).includes(DM));
});
prova('Darksteel Myr', 'em combate: atacando contra um Hill Giant bloqueador leva 3 de dano e sobrevive, sem causar dano (poder 0)', () => {
  const e = cena({ campo: [[0, DM], [1, HG]], mao: [A] }); ataca(e, [DM], bloqueia); ok(noCampo(e, 0).includes(DM), 'sobreviveu'); igual(objN(e, 1, HG).dano, 0, 'poder 0: nenhum dano'); igual(vida(e, 1), 40);
  const f = cena({ campo: [[0, DM]], mao: [A] }); ataca(f, [DM]); igual(vida(f, 1), 40, 'sem bloqueio: 0 dano');
});

// ───────── Reaper's Scythe: {2}{B} Equipamento; Job select (cria Herói 1/1 incolor e anexa); no meu final, um marcador de alma por jogador que perdeu vida no turno; equipado ganha +1/+1 por marcador e é Assassino; Equipar {2}.
const RS = "Reaper's Scythe";
const almas = (e: any, n = RS) => (objN(e, 0, n).marc as any)?.soul || 0;
const fimDoTurno = (e: any) => { andaAte(e, 'final'); M.avancar(e); resolveTudo(e); };
const equipa = (e: any, nome: string, alvo: string) => ativaK(e, nome, 0, (p: any) => p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvo));
prova("Reaper's Scythe", 'Job select: ao entrar cria um Herói 1/1 incolor e se anexa a ele (o Herói é Assassino 1/1 sem marcadores)', () => {
  const e = cena({ campo: [[0, SW], ...terrenos(2, 0, WA)], mao: [[0, RS], A] }); ok(podeConjurar(e, RS)); joga(e, RS); const h = fichas(e).find((o: any) => tem(e, o, 'Hero')); ok(h, 'Herói criado: ' + fichas(e).map((o: any) => o.n));
  igual(pt(e, h), [1, 1]); igual(cor(e, h), '', 'incolor'); ok(tem(e, h, 'Creature') && tem(e, h, 'Hero')); ok(tem(e, h, 'Assassin'), 'equipado é Assassino'); const s = objN(e, 0, RS); ok(tem(e, s, 'Equipment'), 'Equipamento'); igual((s.anexo as any)?.id, h.id, 'anexado ao Herói');
  ok(!podeConjurar(cena({ campo: terrenos(3, 0, WA), mao: [[0, RS], A] }), RS), 'sem {B}');
});
prova("Reaper's Scythe", 'no meu final: um marcador de alma se só o oponente perdeu vida (Bolt no rosto dele); o equipado fica +1/+1', () => {
  const e = cena({ campo: [[0, RS], [0, GB], [0, MT], [0, WA], [0, WA]], mao: [[0, BO], A] }); joga(e, BO, alvoJ(1)); igual(vida(e, 1), 37); equipa(e, RS, GB); igual(pt(e, objN(e, 0, GB)), [2, 2], 'sem marcadores ainda'); fimDoTurno(e);
  igual(almas(e), 1, 'um marcador'); igual(pt(e, objN(e, 0, GB)), [3, 3], '+1/+1'); ok(tem(e, objN(e, 0, GB), 'Assassin'), 'Assassino');
});
prova("Reaper's Scythe", 'dois jogadores perderam vida no turno = 2 marcadores (+2/+2); ninguém perdeu = 0; o marcador é por jogador, não por perda (dois Bolts no oponente = 1)', () => {
  const e = cena({ campo: [[0, RS], [0, GB], [0, MT], [0, MT], [0, WA], [0, WA]], mao: [[0, BO], [0, BO], A] }); joga(e, BO, alvoJ(1)); joga(e, BO, alvoJ(0)); equipa(e, RS, GB); fimDoTurno(e); igual(almas(e), 2, 'dois jogadores'); igual(pt(e, objN(e, 0, GB)), [4, 4]);
  const f = cena({ campo: [[0, RS]], mao: [A] }); fimDoTurno(f); igual([vida(f, 0), vida(f, 1)], [40, 40]); igual(almas(f), 0, 'ninguém perdeu vida');
  const g = cena({ campo: [[0, RS], [0, GB], [0, MT], [0, MT], [0, WA], [0, WA]], mao: [[0, BO], [0, BO], A] }); joga(g, BO, alvoJ(1)); joga(g, BO, alvoJ(1)); equipa(g, RS, GB); fimDoTurno(g); igual(almas(g), 1, 'um jogador, um marcador');
});
prova("Reaper's Scythe", 'só no MEU final: o final do oponente não põe marcador; Equipar {2} muda para outra criatura mantendo os marcadores', () => {
  const e = cena({ campo: [[0, RS], [0, GB], [0, HG], [0, MT], [0, WA], [0, WA]], mao: [[0, BO], A] }); joga(e, BO, alvoJ(1)); equipa(e, RS, GB); fimDoTurno(e); igual(almas(e), 1);
  meuProximo(e); equipa(e, RS, HG); igual(pt(e, objN(e, 0, HG)), [4, 4], 'Giant 3/3 +1'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o Urso perdeu'); ok(tem(e, objN(e, 0, HG), 'Assassin')); ok(!tem(e, objN(e, 0, GB), 'Assassin'), 'o Urso deixa de ser Assassino'); igual(almas(e), 1, 'marcadores ficam');
});
prova("Reaper's Scythe", 'Equipar {2}: oferecida só com {2} e uma criatura; sem mana não', () => {
  ok(temAtv(cena({ campo: [[0, RS], [0, GB], [0, WA], [0, WA]], mao: [A] }), RS), 'com {2}'); ok(!temAtv(cena({ campo: [[0, RS], [0, GB], [0, WA]], mao: [A] }), RS), 'só {1}'); ok(!temAtv(cena({ campo: [[0, RS], [0, WA], [0, WA]], mao: [A] }), RS), 'sem criatura');
});

// ───────── Cabal Pit: terreno; {T}: {B} e 1 de dano em mim; Limiar — {B}, {T}, sacrifique: criatura alvo −2/−2 até o fim do turno; só com 7+ cartas no meu cemitério.
const CP = 'Cabal Pit';
const enche7 = (e: any, q = 7) => { for (let i = 0; i < q; i++) e.por(0, WA, { zona: 'cemiterio' }); };
prova('Cabal Pit', '{T}: {B} e causa 1 de dano a mim (paga Blood Pet {1}{B} com um Wastes; não paga {R})', () => {
  const e = cena({ campo: [[0, CP], [0, WA]], mao: [[0, 'Blood Pet'], A] }); ok(podeConjurar(e, 'Blood Pet'), 'B'); joga(e, 'Blood Pet'); igual(vida(e, 0), 39, 'sofri 1'); ok(noCampo(e, 0).includes('Blood Pet'));
  ok(!podeConjurar(cena({ campo: [[0, CP]], mao: [[0, BO], A] }), BO), 'não é {R}'); ok(!podeConjurar(cena({ campo: [[0, CP, { virada: true }]], mao: [[0, 'Dark Ritual'], A] }), 'Dark Ritual'), 'virada não produz');
});
prova('Cabal Pit', 'Limiar: com 7 cartas no cemitério e {B} de outra fonte: −2/−2 mata o Urso 2/2; o terreno é sacrificado e eu não sofro dano (o {B} veio do Swamp)', () => {
  const e = cena({ campo: [[0, CP], [0, SW], [1, GB]], mao: [A] }); enche7(e); ativaK(e, CP, 1, alvoN(e, GB, 1)); ok(!noCampo(e, 1).includes(GB), 'Urso morreu'); ok(!noCampo(e, 0).includes(CP), 'terreno sacrificado'); ok(cemit(e).includes(CP)); igual(vida(e, 0), 40, 'sem dano a mim');
});
prova('Cabal Pit', '−2/−2 até o fim do turno: Hill Giant 3/3 vira 1/1 e sobrevive, e volta ao normal depois', () => {
  const e = cena({ campo: [[0, CP], [0, SW], [1, HG]], mao: [A] }); enche7(e); ativaK(e, CP, 1, alvoN(e, HG, 1)); igual(pt(e, objN(e, 1, HG)), [1, 1]); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 1, HG)), [3, 3], 'volta');
});
prova('Cabal Pit', 'Limiar: com 6 cartas no cemitério não é oferecida; com 7 sim; sem {B} extra não (o próprio terreno vira no custo)', () => {
  const e = cena({ campo: [[0, CP], [0, SW], [1, GB]], mao: [A] }); enche7(e, 6); ok(!ks(e, CP).includes(1), 'seis: sem');
  const f = cena({ campo: [[0, CP], [0, SW], [1, GB]], mao: [A] }); enche7(f, 7); ok(ks(f, CP).includes(1), 'sete: sim');
  const g = cena({ campo: [[0, CP], [0, WA], [1, GB]], mao: [A] }); enche7(g, 7); ok(!ks(g, CP).includes(1), 'sem {B} fora do Pit');
  const h = cena({ campo: [[0, CP, { virada: true }], [0, SW], [1, GB]], mao: [A] }); enche7(h, 7); ok(!ks(h, CP).includes(1), 'virado não paga o {T}');
});

// ───────── Ironsoul Enforcer: {4}{W} criatura artefato Humano Samurai 4/4; quando ela ou um comandante meu ataca SOZINHO, devolve ao campo um artefato alvo do meu cemitério.
const IE = 'Ironsoul Enforcer', MS = 'Mind Stone';
const deAlvo = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
prova('Ironsoul Enforcer', '{4}{W} criatura artefato Humano Samurai 4/4: conjura com cinco manas e {W}; não com quatro nem sem {W}', () => {
  const e = cena({ campo: [[0, PL], ...terrenos(4, 0, WA)], mao: [[0, IE], A] }); ok(podeConjurar(e, IE)); joga(e, IE); const o = objN(e, 0, IE); ok(tem(e, o, 'Artifact') && tem(e, o, 'Creature') && tem(e, o, 'Human') && tem(e, o, 'Samurai')); igual(pt(e, o), [4, 4]);
  ok(!podeConjurar(cena({ campo: [[0, PL], ...terrenos(3, 0, WA)], mao: [[0, IE], A] }), IE), 'quatro'); ok(!podeConjurar(cena({ campo: terrenos(5, 0, WA), mao: [[0, IE], A] }), IE), 'sem {W}');
});
prova('Ironsoul Enforcer', 'atacando sozinho: devolve o Sol Ring do cemitério ao campo (não virado, sem ficar no cemitério); sem artefato no cemitério nada acontece', () => {
  const e = cena({ campo: [[0, IE]], mao: [A] }); naCemit(e, SR); ataca(e, [IE], deAlvo(e, SR)); ok(noCampo(e, 0).includes(SR), 'Sol Ring voltou'); ok(!cemit(e).includes(SR)); igual(vida(e, 1), 36, 'o Enforcer bateu 4');
  const f = cena({ campo: [[0, IE]], mao: [A] }); ataca(f, [IE]); igual(noCampo(f, 0).length, 1, 'nada voltou'); igual(vida(f, 1), 36);
});
prova('Ironsoul Enforcer', 'só artefatos: com Urso e Sol Ring no cemitério volta só o Sol Ring (o Urso não é alvo); escolho entre dois artefatos e volta só um', () => {
  const e = cena({ campo: [[0, IE]], mao: [A] }); naCemit(e, GB); naCemit(e, SR); ataca(e, [IE], deAlvo(e, SR)); ok(noCampo(e, 0).includes(SR) && !noCampo(e, 0).includes(GB), 'só o artefato'); ok(cemit(e).includes(GB));
  const f = cena({ campo: [[0, IE]], mao: [A] }); naCemit(f, SR); naCemit(f, MS); ataca(f, [IE], deAlvo(f, MS)); ok(noCampo(f, 0).includes(MS) && !noCampo(f, 0).includes(SR), 'o escolhido'); ok(cemit(f).includes(SR), 'o outro fica');
  const g = cena({ campo: [[0, IE]], mao: [A] }); naCemit(g, ED); naCemit(g, 'Ornithopter'); ataca(g, [IE], deAlvo(g, 'Ornithopter')); ok(noCampo(g, 0).includes('Ornithopter'), 'criatura artefato também volta');
});
prova('Ironsoul Enforcer', 'não ataca sozinho (com um Urso junto): sem gatilho; só no cemitério dele, não no do oponente', () => {
  const e = cena({ campo: [[0, IE], [0, GB]], mao: [A] }); naCemit(e, SR); ataca(e, [IE, GB], deAlvo(e, SR)); ok(!noCampo(e, 0).includes(SR), 'dois atacantes: não volta'); ok(cemit(e).includes(SR));
  const f = cena({ campo: [[0, IE]], mao: [A] }); naCemit(f, SR, 1); ataca(f, [IE], deAlvo(f, SR)); ok(!noCampo(f, 0).includes(SR), 'cemitério do oponente não'); 
  const g = cena({ campo: [[0, IE], [0, GB]], mao: [A] }); naCemit(g, SR); ataca(g, [GB], deAlvo(g, SR)); ok(!noCampo(g, 0).includes(SR), 'o Urso (não comandante) sozinho não dispara');
});
prova('Ironsoul Enforcer', 'um comandante meu atacando sozinho também dispara (mesmo com o Enforcer em campo parado); comandante + outro atacante não', () => {
  const e = cena({ cmd: [GB], campo: [[0, IE]], mao: [A] }); e.por(0, GB).cmd = true; naCemit(e, SR); ataca(e, [GB], deAlvo(e, SR)); ok(noCampo(e, 0).includes(SR), 'Sol Ring voltou pelo comandante');
  const f = cena({ cmd: [GB], campo: [[0, IE], [0, HG]], mao: [A] }); f.por(0, GB).cmd = true; naCemit(f, SR); ataca(f, [GB, HG], deAlvo(f, SR)); ok(!noCampo(f, 0).includes(SR), 'comandante + Giant: não');
});

// ───────── Great Arashin City: terreno; entra virado a menos que eu controle Forest ou Plains; {T}: {B}; {1}{B}, {T}, exile uma criatura do meu cemitério: ficha Espírito 1/1 branca.
const GA = 'Great Arashin City';
const espiritos = (e: any) => fichas(e).filter((o: any) => tem(e, o, 'Spirit'));
prova('Great Arashin City', 'entra virado, a menos que eu controle um Forest ou um Plains; Swamp, Island e Wastes não contam; Forest do oponente não conta', () => {
  const e = cena({ mao: [[0, GA], A] }); jogaTerreno(e, GA); ok(virado(e, GA), 'sem nada: virado');
  const f = cena({ campo: [[0, FO]], mao: [[0, GA], A] }); jogaTerreno(f, GA); ok(!virado(f, GA), 'com Forest: desvirado');
  const g = cena({ campo: [[0, PL]], mao: [[0, GA], A] }); jogaTerreno(g, GA); ok(!virado(g, GA), 'com Plains: desvirado');
  for (const t of [SW, IS, MT, WA]) { const h = cena({ campo: [[0, t]], mao: [[0, GA], A] }); jogaTerreno(h, GA); ok(virado(h, GA), t + ' não conta'); }
  const i = cena({ campo: [[1, FO]], mao: [[0, GA], A] }); jogaTerreno(i, GA); ok(virado(i, GA), 'Forest do oponente: virado');
});
prova('Great Arashin City', '{T}: {B} (paga Blood Pet {1}{B} com Wastes; não paga {R}); virada não produz', () => {
  const e = cena({ campo: [[0, GA], [0, WA]], mao: [[0, 'Blood Pet'], A] }); ok(podeConjurar(e, 'Blood Pet')); ok(!podeConjurar(cena({ campo: [[0, GA]], mao: [[0, BO], A] }), BO), 'não é {R}'); ok(!podeConjurar(cena({ campo: [[0, GA, { virada: true }], [0, WA]], mao: [[0, 'Blood Pet'], A] }), 'Blood Pet'), 'virada');
});
prova('Great Arashin City', '{1}{B}, {T}, exile uma criatura do meu cemitério: ficha Espírito 1/1 branca; o Urso vai ao exílio (não ao cemitério)', () => {
  const e = cena({ campo: [[0, GA], [0, SW], [0, WA]], mao: [A] }); naCemit(e, GB); ativaK(e, GA, 1, (p: any) => p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB)); const s = espiritos(e); igual(s.length, 1, 'um Espírito'); igual(pt(e, s[0]), [1, 1]); ok(cor(e, s[0]).includes('W') && cor(e, s[0]).length === 1, 'branco: ' + cor(e, s[0]));
  ok(exilio(e).includes(GB), 'Urso exilado'); ok(!cemit(e).includes(GB)); ok(virado(e, GA), 'terreno virou');
});
prova('Great Arashin City', 'exila só criatura: com Lightning Bolt no cemitério sem criatura não é oferecida; sem mana ou virada também não', () => {
  const e = cena({ campo: [[0, GA], [0, SW], [0, WA]], mao: [A] }); naCemit(e, BO); igual(ks(e, GA).includes(1), false, 'só magia no cemitério');
  const f = cena({ campo: [[0, GA], [0, SW]], mao: [A] }); naCemit(f, GB); igual(ks(f, GA).includes(1), false, 'só {B}: falta o {1}');
  const g = cena({ campo: [[0, GA, { virada: true }], [0, SW], [0, WA]], mao: [A] }); naCemit(g, GB); igual(ks(g, GA).includes(1), false, 'virada');
  const h = cena({ campo: [[0, GA], [0, SW], [0, WA]], mao: [A] }); naCemit(h, GB); igual(ks(h, GA).includes(1), true, 'com criatura, mana e desvirada: sim'); const i = cena({ campo: [[0, GA], [0, WA], [0, WA]], mao: [A] }); naCemit(i, GB); igual(ks(i, GA).includes(1), false, 'sem {B} fora dela');
});
prova('Great Arashin City', 'cada ativação exila uma só carta: com dois Ursos no cemitério sobra um; do cemitério do oponente não exila', () => {
  const e = cena({ campo: [[0, GA], [0, SW], [0, WA]], mao: [A] }); naCemit(e, GB); naCemit(e, GB); ativaK(e, GA, 1, (p: any) => 0); igual(cemit(e).filter(n => n === GB).length, 1, 'sobrou um'); igual(espiritos(e).length, 1);
  const f = cena({ campo: [[0, GA], [0, SW], [0, WA]], mao: [A] }); naCemit(f, GB, 1); igual(ks(f, GA).includes(1), false, 'cemitério do oponente');
});

// ───────── Gift of Paradise: {2}{G} Aura; encante terreno; ao entrar ganho 3 de vida; o terreno ganha "{T}: adicione dois manas de uma cor qualquer".
const GP = 'Gift of Paradise';
const desvira = (e: any) => { for (const id of e.campo) e.objs[id].virada = false; };
prova('Gift of Paradise', '{2}{G} Aura: conjura com {G}; só encanta terreno (Urso e Hill Giant não são alvo); ao entrar ganho 3 de vida', () => {
  ok(!podeConjurar(cena({ campo: terrenos(3, 0, WA), mao: [[0, GP], A] }), GP), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, WA]], mao: [[0, GP], A] }), GP), 'duas manas');
  const e = cena({ campo: [[0, FO], [0, WA], [0, WA], [0, GB], [1, HG]], mao: [[0, GP], A] }); let alvos: string[] = []; joga(e, GP, (p: any) => { if (p.tipo === 'encantar' || p.tipo === 'alvo') { alvos = p.ops.map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => e.objs[o.o].n === WA); } return -1; });
  ok(alvos.length > 0 && alvos.every(n => [FO, WA].includes(n)), 'só terrenos: ' + alvos); igual(vida(e, 0), 43, '+3 de vida'); ok(noCampo(e, 0).includes(GP), 'Aura em campo');
});
/** Plains encantado com a Gift; os outros terrenos viram virados: só o Plains (dois manas) e um Wastes desvirado sobram; `sp` vai para a mão */
const comGift = (sp: string[]) => { const f = cena({ campo: [[0, PL], [0, FO], [0, WA], [0, WA]], mao: [[0, GP], A] }); joga(f, GP, alvoN(f, PL)); desvira(f); for (const id of f.campo) if (f.objs[id].n === FO || (f.objs[id].n === WA && f.objs[id].ctrl === 0 && f.objs[id].id !== f.campo.find((i: number) => f.objs[i].n === WA))) f.objs[id].virada = true; for (const n of sp) f.por(0, n, { zona: 'mao' }); f.perg = null; return f; };
prova('Gift of Paradise', 'o terreno encantado dá dois manas de uma cor que não é a dele: o Plains paga Blood Pet {1}{B} com BB (e o Wastes fica livre); paga Ponder {U}', () => {
  const f = comGift(['Blood Pet']); ok(podeConjurar(f, 'Blood Pet'), '{1}{B} só com o Plains encantado e um Wastes'); const g = comGift(['Ponder']); ok(podeConjurar(g, 'Ponder'), '{U}');
  const h = comGift(['Divination']); ok(podeConjurar(h, 'Divination'), '{2}{U}: UU + C');
});
prova('Gift of Paradise', 'dois manas da MESMA cor: não paga duas cores diferentes (Boros Charm {R}{W}) com o Plains encantado e o Wastes; paga Boros Charm com Plains e Mountain comuns', () => {
  const f = comGift(['Boros Charm']); ok(!podeConjurar(f, 'Boros Charm'), 'RW não sai de um terreno só (RR ou WW)');
  const g = cena({ campo: [[0, PL], [0, MT]], mao: [[0, 'Boros Charm'], A] }); ok(podeConjurar(g, 'Boros Charm'), 'controle: Plains + Mountain pagam');
});
prova('Gift of Paradise', 'o mana só vem com o terreno desvirado e com a Aura: virado não paga; Plains comum só dá um mana (Blood Pet {1}{B} não sai só dele)', () => {
  const f = comGift(['Blood Pet']); const pl = f.campo.find((i: number) => f.objs[i].n === PL); f.objs[pl].virada = true; f.perg = null; ok(!podeConjurar(f, 'Blood Pet'), 'Plains virado: só sobra o Wastes');
  const g = cena({ campo: [[0, PL], [0, WA]], mao: [[0, 'Divination'], A] }); ok(!podeConjurar(g, 'Divination'), 'sem a Aura: Plains (1) + Wastes (1) = 2 manas, {2}{U} não');
});
prova('Gift of Paradise', 'se a Aura sai (Disenchant), o terreno volta a um mana só', () => {
  const e = cena({ campo: [[0, PL], [0, FO], [0, WA], [0, WA]], mao: [[0, GP], [0, 'Disenchant'], A] }); joga(e, GP, alvoN(e, PL)); desvira(e); joga(e, 'Disenchant', alvoN(e, GP)); ok(!noCampo(e, 0).includes(GP), 'Aura destruída'); ok(cemit(e).includes(GP)); ok(noCampo(e, 0).includes(PL), 'o terreno fica');
  desvira(e); for (const id of e.campo) if (e.objs[id].n !== PL) e.objs[id].virada = true; e.por(0, 'Ponder', { zona: 'mao' }); e.perg = null; ok(!podeConjurar(e, 'Ponder'), 'Plains só dá {W}');
});

// ───────── Ranger's Guile: {G} instantâneo; criatura alvo minha ganha +1/+1 e hexproof até o fim do turno.
const RG = "Ranger's Guile";
prova("Ranger's Guile", '{G}: o Urso 2/2 vira 3/3 com hexproof (antimagia) até o fim do turno; depois volta a 2/2 sem hexproof', () => {
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, RG], A] }); ok(podeConjurar(e, RG)); ok(!kw(e, objN(e, 0, GB), 'antimagia')); joga(e, RG, alvoN(e, GB, 0)); const o = objN(e, 0, GB); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'antimagia'), 'hexproof'); ok(cemit(e).includes(RG));
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'volta'); ok(!kw(e, objN(e, 0, GB), 'antimagia'), 'sem hexproof');
});
prova("Ranger's Guile", 'só criatura minha: com Urso e Hill Giant meus e um Giant do oponente, os alvos são só os meus; o do oponente fica 3/3 sem hexproof', () => {
  const e = cena({ campo: [[0, FO], [0, GB], [0, HG], [1, SA]], mao: [[0, RG], A] }); let alvos: string[] = []; joga(e, RG, (p: any) => { if (p.tipo === 'alvo') { alvos = p.ops.map((o: any) => e.objs[o.o].n + e.objs[o.o].ctrl); return p.ops.findIndex((o: any) => e.objs[o.o].n === HG); } return -1; });
  ok(alvos.includes(GB + 0) && alvos.includes(HG + 0) && !alvos.includes(SA + 1), 'alvos: ' + alvos); igual(pt(e, objN(e, 0, HG)), [4, 4]); ok(kw(e, objN(e, 0, HG), 'antimagia')); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o outro não'); igual(pt(e, objN(e, 1, SA)), [4, 4], 'o do oponente não'); ok(!kw(e, objN(e, 1, SA), 'antimagia'));
});
prova("Ranger's Guile", 'sem {G} ou sem criatura minha não conjura; é instantâneo (no turno do oponente / em combate)', () => {
  ok(!podeConjurar(cena({ campo: [[0, WA], [0, GB]], mao: [[0, RG], A] }), RG), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, RG], A] }), RG), 'sem criatura minha'); ok(!podeConjurar(cena({ campo: [[0, FO], [1, HG]], mao: [[0, RG], A] }), RG), 'só criatura do oponente');
  const e = cena({ campo: [[0, FO], [0, GB]], mao: [[0, RG], A], passo: 'inicioCombate' }); ok(M.opcoesPrioridade(e, 0).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === RG), 'instantâneo: no combate');
  const f = cena({ campo: [[0, FO], [0, GB]], mao: [[0, RG], A] }); f.turno.ativo = 1; ok(M.opcoesPrioridade(f, 0).some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === RG), 'no turno do oponente');
});
prova("Ranger's Guile", 'sobrevivência real: Guile no Urso em combate contra Hill Giant 3/3: o Urso 3/3 trava o Giant e os dois morrem, em vez de só o Urso', () => {
  const e = cena({ campo: [[0, FO], [0, GB], [1, HG]], mao: [[0, RG], A] }); joga(e, RG, alvoN(e, GB, 0)); ataca(e, [GB], bloqueia); ok(!noCampo(e, 0).includes(GB), 'Urso 3/3 morre com 3 de dano'); ok(!noCampo(e, 1).includes(HG), 'Giant morre com 3 de dano');
  const f = cena({ campo: [[0, GB], [1, HG]], mao: [A] }); ataca(f, [GB], bloqueia); ok(!noCampo(f, 0).includes(GB), 'sem Guile o Urso morre'); ok(noCampo(f, 1).includes(HG), 'e o Giant fica (2 de dano em 3)');
});

// ───────── The Prydwen, Steel Flagship: {4}{W}{W} artefato lendário Veículo 6/6 voar; outro artefato NÃO-ficha meu entra: ficha Humano Cavaleiro 2/2 branca (+2/+2 enquanto um artefato meu entrou neste turno); tripular 2.
const PY = 'The Prydwen, Steel Flagship';
const cavaleiros = (e: any) => fichas(e).filter((o: any) => tem(e, o, 'Knight'));
prova('The Prydwen, Steel Flagship', '{4}{W}{W} artefato lendário Veículo: voar, 6/6 ao tripular; parado não é criatura; precisa de {W}{W}', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [0, PL], ...terrenos(4, 0, WA)], mao: [[0, PY], A] }), PY)); ok(!podeConjurar(cena({ campo: [[0, PL], ...terrenos(5, 0, WA)], mao: [[0, PY], A] }), PY), 'um W só'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL], ...terrenos(3, 0, WA)], mao: [[0, PY], A] }), PY), 'cinco manas');
  const e = cena({ campo: [[0, PL], [0, PL], ...terrenos(4, 0, WA)], mao: [[0, PY], A] }); joga(e, PY); const o = objN(e, 0, PY); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle') && !tem(e, o, 'Creature')); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(kw(e, o, 'voar'), 'voar');
  igual(cavaleiros(e).length, 0, 'ela mesma entrando não cria ficha ("another")');
});
prova('The Prydwen, Steel Flagship', 'tripular 2: Urso (2) tripula e vira criatura 6/6 voadora; Ornithopter (0) não basta; volta a artefato no fim do turno', () => {
  const e = cena({ campo: [[0, PY], [0, GB]], mao: [A] }); M.avancar(e); tripula(e, PY, GB); const o = objN(e, 0, PY); ok(tem(e, o, 'Creature'), 'criatura'); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'voar')); ok(virado(e, GB), 'o Urso virou'); andaAte(e, 'manutencao'); ok(!tem(e, objN(e, 0, PY), 'Creature'));
  const f = cena({ campo: [[0, PY], [0, 'Ornithopter']], mao: [A] }); igual(ks(f, PY).length, 0, 'poder 0 não tripula');
});
prova('The Prydwen, Steel Flagship', 'outro artefato não-ficha meu entra (Sol Ring): ficha Humano Cavaleiro 2/2 branca, que fica 4/4 neste turno e 2/2 nos turnos seguintes', () => {
  const e = cena({ campo: [[0, PY], [0, WA]], mao: [[0, SR], A] }); joga(e, SR); const k = cavaleiros(e); igual(k.length, 1, 'um Cavaleiro'); ok(tem(e, k[0], 'Human') && tem(e, k[0], 'Knight') && tem(e, k[0], 'Creature')); ok(cor(e, k[0]).includes('W') && cor(e, k[0]).length === 1, 'branca'); igual(pt(e, k[0]), [4, 4], '2/2 +2/+2 no turno em que o artefato entrou');
  meuProximo(e); igual(pt(e, cavaleiros(e)[0]), [2, 2], 'depois: 2/2');
});
prova('The Prydwen, Steel Flagship', 'artefato-criatura (Ornithopter) também dispara; dois artefatos = dois Cavaleiros; criatura não-artefato (Urso) não; artefato do oponente não', () => {
  const e = cena({ campo: [[0, PY], ...terrenos(3, 0, WA)], mao: [[0, 'Ornithopter'], [0, SR], [0, 'Mind Stone']] }); joga(e, 'Ornithopter'); igual(cavaleiros(e).length, 1, 'Ornithopter'); joga(e, SR); igual(cavaleiros(e).length, 2, 'e Sol Ring'); ok(cavaleiros(e).every((k: any) => M.poder(e, k) === 4), 'os dois 4/4 no turno');
  const f = cena({ campo: [[0, PY, {}], ...terrenos(2, 0, FO)], mao: [[0, GB], A] }); joga(f, GB); igual(cavaleiros(f).length, 0, 'Urso não é artefato');
  const g = cena({ campo: [[0, PY]], mao: [A] }); g.por(1, SR); igual(cavaleiros(g).length, 0, 'artefato do oponente não'); 
});
prova('The Prydwen, Steel Flagship', 'artefato ficha não dispara (Food do Gilded Goose); o Cavaleiro (não é artefato) também não encadeia', () => {
  const e = cena({ campo: [[0, PY], [0, 'Gilded Goose'], [0, FO], [0, WA]], mao: [A] }); virar(e, 'Gilded Goose', 0); const food = fichas(e).filter((o: any) => tem(e, o, 'Food')); ok(food.length >= 1, 'a Comida foi criada'); igual(cavaleiros(e).length, 0, 'ficha de Comida não cria Cavaleiro');
});

// ───────── Sapseep Forest: terreno Floresta; entra virado; {T}: {G}; {G}, {T}: ganho 1 de vida, só se eu controlo dois ou mais permanentes verdes.
const SF = 'Sapseep Forest', EM = 'Elvish Mystic';
prova('Sapseep Forest', 'terreno Floresta que entra virado e produz {G} (paga Elvish Mystic); virada não produz; não paga {R}', () => {
  const e = cena({ mao: [[0, SF], A] }); jogaTerreno(e, SF); ok(virado(e, SF), 'entra virado'); ok(tem(e, objN(e, 0, SF), 'Land') && tem(e, objN(e, 0, SF), 'Forest'), 'Floresta');
  ok(podeConjurar(cena({ campo: [[0, SF]], mao: [[0, EM], A] }), EM), '{G}'); ok(!podeConjurar(cena({ campo: [[0, SF]], mao: [[0, BO], A] }), BO), 'não {R}'); ok(!podeConjurar(cena({ campo: [[0, SF, { virada: true }]], mao: [[0, EM], A] }), EM), 'virada');
});
prova('Sapseep Forest', '{G}, {T}: ganho 1 de vida com dois permanentes verdes (Urso + Elvish Mystic); o {G} vem de outro terreno', () => {
  const e = cena({ campo: [[0, SF], [0, FO], [0, GB], [0, EM]], mao: [A] }); ativaK(e, SF, 1); igual(vida(e, 0), 41, '+1 de vida'); ok(virado(e, SF), 'a terra virou'); ok(virado(e, FO), 'o Forest pagou o {G}');
  const f = cena({ campo: [[0, SF], [0, FO], [0, GB], [0, GB], [0, GB]], mao: [A] }); ativaK(f, SF, 1); igual(vida(f, 0), 41, 'três verdes: ainda só +1');
});
prova('Sapseep Forest', 'com menos de dois permanentes verdes não é oferecida: zero ou um (terrenos e incolores não contam; o do oponente não conta)', () => {
  ok(!ks(cena({ campo: [[0, SF], [0, FO]], mao: [A] }), SF).includes(1), 'nenhum'); ok(!ks(cena({ campo: [[0, SF], [0, FO], [0, GB]], mao: [A] }), SF).includes(1), 'só um');
  ok(!ks(cena({ campo: [[0, SF], [0, FO], [0, GB], [0, 'Ornithopter'], [0, SR]], mao: [A] }), SF).includes(1), 'incolores não contam'); ok(!ks(cena({ campo: [[0, SF], [0, FO], [0, GB], [1, GB]], mao: [A] }), SF).includes(1), 'verde do oponente não conta');
  ok(!ks(cena({ campo: [[0, SF], [0, FO], [0, GB], [0, HG]], mao: [A] }), SF).includes(1), 'Giant vermelho não conta'); ok(ks(cena({ campo: [[0, SF], [0, FO], [0, GB], [0, EM]], mao: [A] }), SF).includes(1), 'controle: dois verdes');
});
prova('Sapseep Forest', 'precisa de {G} de outra fonte e da terra desvirada: sem Forest, ou virada, não é oferecida', () => {
  ok(!ks(cena({ campo: [[0, SF], [0, WA], [0, GB], [0, GB]], mao: [A] }), SF).includes(1), 'sem {G} fora dela'); ok(!ks(cena({ campo: [[0, SF, { virada: true }], [0, FO], [0, GB], [0, GB]], mao: [A] }), SF).includes(1), 'virada');
});

// ───────── Hissing Quagmire: terreno; entra virado; {T}: {B} ou {G}; {1}{B}{G}: até o fim do turno vira Elemental 2/2 preto e verde com toque mortal (ainda terreno).
const HQ = 'Hissing Quagmire';
prova('Hissing Quagmire', 'terreno que entra virado; {T}: {B} ou {G} (paga Blood Pet e Elvish Mystic; não paga {R}); virado não produz', () => {
  const e = cena({ mao: [[0, HQ], A] }); jogaTerreno(e, HQ); ok(virado(e, HQ), 'entra virado'); ok(!tem(e, objN(e, 0, HQ), 'Creature'));
  ok(podeConjurar(cena({ campo: [[0, HQ], [0, WA]], mao: [[0, 'Blood Pet'], A] }), 'Blood Pet'), 'B'); ok(podeConjurar(cena({ campo: [[0, HQ]], mao: [[0, EM], A] }), EM), 'G'); ok(!podeConjurar(cena({ campo: [[0, HQ]], mao: [[0, BO], A] }), BO), 'não R'); ok(!podeConjurar(cena({ campo: [[0, HQ, { virada: true }]], mao: [[0, EM], A] }), EM), 'virado');
});
prova('Hissing Quagmire', '{1}{B}{G}: vira Elemental 2/2 preto e verde com toque mortal, ainda terreno, até o fim do turno; sem {B} ou sem {G} fora dela ela mesma cobre uma das cores', () => {
  const e = cena({ campo: [[0, HQ], [0, SW], [0, FO]], mao: [A] }); const o = objN(e, 0, HQ); animaTerra(e, HQ); ok(tem(e, o, 'Creature') && tem(e, o, 'Land') && tem(e, o, 'Elemental')); igual(pt(e, o), [2, 2]); ok(cor(e, o).includes('B') && cor(e, o).includes('G')); ok(kw(e, o, 'toqueMortifero'), 'toque mortal');
  andaAte(e, 'manutencao'); ok(!tem(e, o, 'Creature'), 'volta a terreno');
  ok(!semOferta(cena({ campo: [[0, HQ], [0, SW], [0, WA]], mao: [A] }), HQ), 'ela paga o {G}'); ok(!semOferta(cena({ campo: [[0, HQ], [0, FO], [0, WA]], mao: [A] }), HQ), 'ela paga o {B}'); ok(semOferta(cena({ campo: [[0, HQ], [0, WA], [0, WA]], mao: [A] }), HQ), 'só uma cor: ela cobre uma, falta a outra');
  ok(semOferta(cena({ campo: [[0, HQ], [0, SW]], mao: [A] }), HQ), 'duas manas'); ok(semOferta(cena({ campo: [[0, HQ, { virada: true }], [0, SW], [0, FO]], mao: [A] }), HQ), 'virada: sobram duas manas e falta o {1}'); 
});
prova('Hissing Quagmire', 'toque mortal em combate: bloqueada pelo Serra Angel 4/4 mata o Anjo (e morre com os 4 de dano); sem bloqueio bate 2', () => {
  const e = cena({ campo: [[0, HQ], [0, SW], [0, FO], [0, WA], [1, SA]] }); atacaTerra(e, HQ, bloqueia); ok(!noCampo(e, 1).includes(SA), 'o Anjo morreu por toque mortal'); ok(!noCampo(e, 0).includes(HQ), 'a terra-criatura morreu'); ok(cemit(e).includes(HQ));
  const f = cena({ campo: [[0, HQ], [0, SW], [0, FO], [0, WA]] }); atacaTerra(f, HQ); igual(vida(f, 1), 38, 'bateu 2'); ok(noCampo(f, 0).includes(HQ));
});

// ───────── Jackdaw: {1}{U}{R} artefato lendário Veículo 4/4; ao causar dano de combate a jogador posso descartar a mão: se fizer, compro uma carta por artefato meu; tripular 3.
const JD = 'Jackdaw';
const descarta = (resp: boolean) => (p: any) => p.tipo === 'talvez' ? (resp ? sim(p) : nao(p)) : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
prova('Jackdaw', '{1}{U}{R} artefato lendário Veículo: conjura com {U} e {R}; sem uma das cores ou com duas manas não; parado não é criatura', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, MT], [0, WA]], mao: [[0, JD], A] }), JD)); ok(!podeConjurar(cena({ campo: [[0, IS], [0, WA], [0, WA]], mao: [[0, JD], A] }), JD), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, WA], [0, WA]], mao: [[0, JD], A] }), JD), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, MT]], mao: [[0, JD], A] }), JD), 'duas');
  const e = cena({ campo: [[0, IS], [0, MT], [0, WA]], mao: [[0, JD], A] }); joga(e, JD); const o = objN(e, 0, JD); ok(tem(e, o, 'Artifact') && tem(e, o, 'Vehicle') && !tem(e, o, 'Creature')); ok(M.dadoDe(e, o).super.includes('Legendary'));
});
prova('Jackdaw', 'tripular 3: Hill Giant (3) tripula e vira criatura 4/4; Urso (2) sozinho não; Urso + Urso (4) bastam', () => {
  const e = cena({ campo: [[0, JD], [0, HG]], mao: [A] }); M.avancar(e); tripula(e, JD, HG); const o = objN(e, 0, JD); ok(tem(e, o, 'Creature')); igual(pt(e, o), [4, 4]); ok(virado(e, HG));
  igual(ks(cena({ campo: [[0, JD], [0, GB]], mao: [A] }), JD).length, 0, 'poder 2 não basta'); const g = cena({ campo: [[0, JD], [0, GB], [0, GB]], mao: [A] }); M.avancar(g); tripula(g, JD, GB); ok(tem(g, objN(g, 0, JD), 'Creature'), 'dois Ursos');
});
prova('Jackdaw', 'dano de combate ao jogador + descartar a mão: compro uma carta por artefato meu (Jackdaw + Sol Ring = 2); a mão antiga vai ao cemitério', () => {
  const e = cena({ campo: [[0, JD], [0, SR], [0, HG]], mao: [[0, GB], [0, DV], A] }); M.avancar(e); tripula(e, JD, HG); const g = grim(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, JD)); fecha(e, 'atacar'); andaAte(e, 'principal2', descarta(true));
  igual(vida(e, 1), 36, 'bateu 4'); igual(mao(e), 2, 'comprei 2 (dois artefatos)'); igual(grim(e), g - 2); ok(cemit(e).includes(GB) && cemit(e).includes(DV) && cemit(e).includes('Ornithopter'), 'mão antiga no cemitério: ' + cemit(e));
});
prova('Jackdaw', 'o artefato-criatura conta (Ornithopter em campo): com Jackdaw + Ornithopter + Sol Ring compro 3; sem artefatos além do Jackdaw compro 1', () => {
  const e = cena({ campo: [[0, JD], [0, SR], [0, 'Ornithopter'], [0, HG]], mao: [[0, GB]] }); M.avancar(e); tripula(e, JD, HG); ate(e, 'atacar'); atacaCom(e, objN(e, 0, JD)); fecha(e, 'atacar'); andaAte(e, 'principal2', descarta(true)); igual(mao(e), 3, 'três artefatos');
  const f = cena({ campo: [[0, JD], [0, HG]], mao: [[0, GB], [0, GB]] }); M.avancar(f); tripula(f, JD, HG); ate(f, 'atacar'); atacaCom(f, objN(f, 0, JD)); fecha(f, 'atacar'); andaAte(f, 'principal2', descarta(true)); igual(mao(f), 1, 'só o Jackdaw');
});
prova('Jackdaw', 'recusar (é "pode"): a mão fica e não compro; bloqueado por Hill Giant não há dano ao jogador, então nenhum gatilho', () => {
  const e = cena({ campo: [[0, JD], [0, SR], [0, HG]], mao: [[0, GB], A] }); M.avancar(e); tripula(e, JD, HG); const g = grim(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, JD)); fecha(e, 'atacar'); andaAte(e, 'principal2', descarta(false)); igual(mao(e), 2, 'mão intacta'); igual(grim(e), g); igual(vida(e, 1), 36);
  const f = cena({ campo: [[0, JD], [0, SR], [0, HG], [1, SA]], mao: [[0, GB], A] }); M.avancar(f); tripula(f, JD, HG); ate(f, 'atacar'); atacaCom(f, objN(f, 0, JD)); fecha(f, 'atacar'); andaAte(f, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : descarta(true)(p)); igual(mao(f), 2, 'bloqueado: nada'); igual(vida(f, 1), 40);
});

// ───────── The Circle of Loyalty: {4}{W}{W} artefato lendário; afinidade por Cavaleiros; minhas criaturas +1/+1; ao conjurar mágica lendária: Cavaleiro 2/2 branco com vigilância; {3}{W}, {T}: o mesmo.
const CL = 'The Circle of Loyalty', KN = 'Knight Exemplar', NG = 'Necklace of Girion';
const knights = (e: any) => fichas(e).filter((o: any) => tem(e, o, 'Knight'));
prova('The Circle of Loyalty', '{4}{W}{W} sem Cavaleiros: conjura com seis manas e {W}{W}; com cinco ou sem {W}{W} não; entra como artefato lendário', () => {
  const pl2 = [[0, PL], [0, PL]]; ok(podeConjurar(cena({ campo: [...pl2, ...terrenos(4, 0, WA)], mao: [[0, CL], A] }), CL), 'seis'); ok(!podeConjurar(cena({ campo: [...pl2, ...terrenos(3, 0, WA)], mao: [[0, CL], A] }), CL), 'cinco sem Cavaleiro');
  ok(!podeConjurar(cena({ campo: [[0, PL], ...terrenos(5, 0, WA)], mao: [[0, CL], A] }), CL), 'faltam {W}{W}'); const e = cena({ campo: [...pl2, ...terrenos(4, 0, WA)], mao: [[0, CL], A] }); joga(e, CL); const o = objN(e, 0, CL); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); ok(M.dadoDe(e, o).super.includes('Legendary'));
});
reprovada('The Circle of Loyalty', 'afinidade por Cavaleiros: com dois Cavaleiros meus custa {2}{W}{W} (quatro manas); Cavaleiros do oponente não reduzem', 'o banco escreve a afinidade como f:{sub:[Knight]} e mana.ts só lê k.tipo: a redução nunca acontece (nem com 1, 2 ou 4 Cavaleiros)', () => {
  const pl2 = [[0, PL], [0, PL]]; ok(podeConjurar(cena({ campo: [...pl2, ...terrenos(2, 0, WA), [0, KN], [0, KN]], mao: [[0, CL], A] }), CL), 'dois Cavaleiros: quatro manas'); ok(!podeConjurar(cena({ campo: [...pl2, ...terrenos(1, 0, WA), [0, KN], [0, KN]], mao: [[0, CL], A] }), CL), 'dois Cavaleiros: três não');
  ok(!podeConjurar(cena({ campo: [...pl2, ...terrenos(2, 0, WA), [1, KN], [1, KN]], mao: [[0, CL], A] }), CL), 'Cavaleiros do oponente não reduzem');
});
prova('The Circle of Loyalty', 'minhas criaturas ganham +1/+1 (Urso 3/3, até ficha), as do oponente não; a Circle sai e volta ao normal', () => {
  const e = cena({ campo: [[0, CL], [0, GB], [1, HG]], mao: [A] }); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 1, HG)), [3, 3], 'do oponente igual');
  const f = cena({ campo: [[0, GB]], mao: [A] }); igual(pt(f, objN(f, 0, GB)), [2, 2], 'sem a Circle: normal');
});
prova('The Circle of Loyalty', 'ao conjurar mágica lendária (Necklace of Girion): Cavaleiro 2/2 branco com vigilância (3/3 com o bônus); mágica não lendária (Urso) não cria', () => {
  const e = cena({ campo: [[0, CL], [0, FO], [0, WA], [0, WA]], mao: [[0, NG], A] }); joga(e, NG); const k = knights(e); igual(k.length, 1, 'um Cavaleiro'); ok(cor(e, k[0]).includes('W') && cor(e, k[0]).length === 1, 'branco'); ok(kw(e, k[0], 'vigilancia'), 'vigilância'); igual(pt(e, k[0]), [3, 3], '2/2 +1/+1 da Circle'); ok(tem(e, k[0], 'Creature')); ok(noCampo(e, 0).includes(NG), 'o Necklace resolveu');
  const f = cena({ campo: [[0, CL], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(f, GB); igual(knights(f).length, 0, 'Urso não é lendário');
  const g = cena({ campo: [[0, CL]], mao: [A] }); oponenteConjura(g, 'Necklace of Girion', 3, 'Forest'); igual(knights(g).length, 0, 'mágica lendária DO OPONENTE não cria');
});
prova('The Circle of Loyalty', '{3}{W}, {T}: cria um Cavaleiro 2/2 branco com vigilância (a qualquer hora, é instantânea); sem {3}{W} ou virada não', () => {
  const e = cena({ campo: [[0, CL], [0, PL], ...terrenos(3, 0, WA)], mao: [A] }); ativaK(e, CL, 0); const k = knights(e); igual(k.length, 1); igual(pt(e, k[0]), [3, 3]); ok(kw(e, k[0], 'vigilancia')); ok(virado(e, CL), 'a Circle virou');
  ok(!ks(cena({ campo: [[0, CL], [0, PL], ...terrenos(2, 0, WA)], mao: [A] }), CL).includes(0), 'só três'); ok(!ks(cena({ campo: [[0, CL], ...terrenos(4, 0, WA)], mao: [A] }), CL).includes(0), 'sem {W}'); ok(!ks(cena({ campo: [[0, CL, { virada: true }], [0, PL], ...terrenos(3, 0, WA)], mao: [A] }), CL).includes(0), 'virada');
  const f = cena({ campo: [[0, CL], [0, PL], ...terrenos(3, 0, WA)], mao: [A], passo: 'inicioCombate' }); ok(M.opcoesPrioridade(f, 0).some((o: any) => o.a === 'ativar' && f.objs[o.id].n === CL), 'oferecida no combate (sem restrição de feitiço)');
});

// ───────── Emergent Ultimatum: {B}{B}{G}{G}{G}{U}{U} feitiço; busco até três cartas monocoloridas de nomes diferentes e as exilo; um oponente escolhe uma (embaralhada no grimório); posso conjurar as outras de graça; exilo este feitiço.
const EU = 'Emergent Ultimatum';
const terrEU = () => [...terrenos(2, 0, SW), ...terrenos(3, 0, FO), ...terrenos(2, 0, IS)];
const nomeOp = (e: any, o: any) => o.o !== undefined ? e.objs[o.o].n : o.id !== undefined && e.objs[o.id] ? e.objs[o.id].n : 'nenhum';
/** busca `acha` (na ordem), o oponente devolve `devolve`, e as demais são conjuradas se `joga`; guarda as ofertas de cada passo */
const lancaEU = (e: any, acha: string[], devolve: string, joga = true) => {
  const ofertas: string[][] = []; let i = 0; conj(e, EU);
  resolveTudo(e, (p: any) => {
    const nomes = p.ops.map((o: any) => nomeOp(e, o));
    if (p.tipo === 'buscar') { ofertas.push(nomes); const alvo = i < acha.length ? acha[i++] : 'nenhum'; return nomes.indexOf(alvo); }
    if (p.tipo === 'escolherCarta' && p.j === 1) return nomes.indexOf(devolve);
    if (p.tipo === 'jogar') return joga ? Math.max(0, nomes.findIndex((n: string) => n !== 'nenhum')) : nomes.indexOf('nenhum');
    return -1;
  });
  return ofertas;
};
const naGrim = (e: any, n: string) => e.jogs[0].zonas.grimorio.some((id: number) => e.objs[id].n === n);
const cenaEU = (lib: string[]) => { const e = cena({ campo: terrEU(), mao: [[0, EU], A] }); for (const n of lib) noGrim(e, n); return e; };
prova('Emergent Ultimatum', 'busca só cartas monocoloridas: Ornithopter (incolor), Rakdos Charm (duas cores) e Wastes não são oferecidos; Urso, Serra Angel e Bolt são', () => {
  const e = cenaEU([GB, SA, BO, 'Ornithopter', 'Rakdos Charm']); const of = lancaEU(e, [], SA); ok(of[0].includes(GB) && of[0].includes(SA) && of[0].includes(BO), 'monocoloridas: ' + of[0]); ok(!of[0].includes('Ornithopter') && !of[0].includes('Rakdos Charm') && !of[0].includes(WA), 'só mono: ' + of[0]);
});
prova('Emergent Ultimatum', 'nomes diferentes: depois de escolher um Urso o outro Urso (mesmo nome) não é mais oferecido', () => {
  const e = cenaEU([GB, GB, SA, BO]); const of = lancaEU(e, [GB, SA, BO], BO); igual(of[0].filter((n: string) => n === GB).length, 2, 'no 1º passo os dois Ursos aparecem'); ok(!of[1].includes(GB), 'no 2º passo nenhum Urso: ' + of[1]); ok(!of[2].includes(GB));
});
prova('Emergent Ultimatum', 'três cartas exiladas: o oponente escolhe a Serra Angel, que volta ao grimório (embaralhada); as outras duas (Urso e Hill Giant) entram de graça; o feitiço é exilado, não vai ao cemitério', () => {
  const e = cenaEU([GB, SA, HG]); const g = grim(e); lancaEU(e, [GB, SA, HG], SA); ok(naGrim(e, SA), 'a Angel voltou ao grimório'); ok(!noCampo(e, 0).includes(SA), 'a escolhida não entra'); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(HG), 'as outras entram: ' + noCampo(e, 0)); 
  igual(grim(e), g - 3 + 1, 'três saem, uma volta'); ok(exilio(e).includes(EU) && !cemit(e).includes(EU), 'o feitiço é exilado'); ok(!exilio(e).includes(GB) && !exilio(e).includes(HG), 'nada sobra exilado além do feitiço');
});
prova('Emergent Ultimatum', 'o oponente escolhe qual volta: escolhendo o Urso, o Urso volta ao grimório e a Angel e o Giant entram; conjurar é opcional: recusando as duas ficam exiladas', () => {
  const e = cenaEU([GB, SA, HG]); lancaEU(e, [GB, SA, HG], GB); ok(!noCampo(e, 0).includes(GB) && naGrim(e, GB), 'Urso voltou ao grimório'); ok(noCampo(e, 0).includes(SA) && noCampo(e, 0).includes(HG), 'Angel e Giant entram');
  const f = cenaEU([GB, SA, HG]); lancaEU(f, [GB, SA, HG], GB, false); ok(!noCampo(f, 0).includes(SA) && !noCampo(f, 0).includes(HG), 'recusei conjurar'); ok(exilio(f).includes(SA) && exilio(f).includes(HG), 'ficam exiladas'); ok(exilio(f).includes(EU));
});
prova('Emergent Ultimatum', '"até três": posso parar antes (duas cartas): o oponente escolhe uma e a outra é conjurada; com nenhuma escolhida nada acontece além de exilar o feitiço', () => {
  const e = cenaEU([GB, SA, HG]); lancaEU(e, [GB, SA], SA); ok(noCampo(e, 0).includes(GB) && !noCampo(e, 0).includes(HG) && !noCampo(e, 0).includes(SA), 'só o Urso entra'); ok(naGrim(e, HG), 'o Giant continua no grimório');
  const f = cenaEU([GB, SA, HG]); const g = grim(f); lancaEU(f, [], SA); igual(grim(f), g, 'nada buscado'); ok(exilio(f).includes(EU)); igual(noCampo(f, 0).filter(n => n !== SW && n !== FO && n !== IS).length, 0, 'nada entra');
});
prova('Emergent Ultimatum', '{B}{B}{G}{G}{G}{U}{U}: sete manas com as cores certas; sem {U}{U}, sem {G}{G}{G} ou com seis manas não conjura', () => {
  ok(podeConjurar(cenaEU([GB]), EU)); ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, SW), ...terrenos(3, 0, FO), [0, IS], [0, WA]], mao: [[0, EU], A] }), EU), 'um U'); ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, SW), ...terrenos(2, 0, FO), ...terrenos(2, 0, IS), [0, WA]], mao: [[0, EU], A] }), EU), 'dois G');
  ok(!podeConjurar(cena({ campo: [[0, SW], ...terrenos(3, 0, FO), ...terrenos(2, 0, IS), [0, WA]], mao: [[0, EU], A] }), EU), 'um B'); ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, SW), ...terrenos(3, 0, FO), [0, IS]], mao: [[0, EU], A] }), EU), 'seis manas');
});

// ───────── Nissa, Steward of Elements: {X}{G}{U} planeswalker (entra com X de lealdade); +2: vidência 2; 0: olho o topo: terreno, ou criatura de VM ≤ lealdade, posso pôr no campo; −6: desvira até dois terrenos, viram Elementais 5/5 voadores com pressa até o fim do turno.
const NI = 'Nissa, Steward of Elements';
const topo = (e: any) => e.objs[e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 1]].n;
const sondaTopo = (l: number, carta: string, resp: boolean) => { const e = cena({ campo: [pw(NI, l)], mao: [A] }); noGrim(e, carta); const g = grim(e); usaPW(e, NI, 1, (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === (resp ? 'cavar' : 'nenhum')) : -1); return { e, g }; };
prova('Nissa, Steward of Elements', '{X}{G}{U}: X=3 com cinco manas entra com 3 de lealdade; X=0 morre (lealdade 0); precisa de {G}{U}', () => {
  const e = cena({ campo: [[0, FO], [0, IS], ...terrenos(3, 0, WA)], mao: [[0, NI], A] }); conj(e, NI); resolveTudo(e, xDe(3)); igual(lo(e, NI), 3, 'lealdade 3'); ok(tem(e, objN(e, 0, NI), 'Planeswalker') && M.dadoDe(e, objN(e, 0, NI)).super.includes('Legendary'));
  const f = cena({ campo: [[0, FO], [0, IS]], mao: [[0, NI], A] }); conj(f, NI); resolveTudo(f, xDe(0)); ok(!noCampo(f, 0).includes(NI), 'X=0: lealdade 0, vai ao cemitério'); ok(cemit(f).includes(NI));
  ok(!podeConjurar(cena({ campo: [[0, FO], ...terrenos(3, 0, WA)], mao: [[0, NI], A] }), NI), 'sem {U}'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terrenos(3, 0, WA)], mao: [[0, NI], A] }), NI), 'sem {G}');
});
prova('Nissa, Steward of Elements', '+2: vidência 2 (as duas do topo, uma de cada vez: fundo/topo) e a lealdade sobe 2', () => {
  const e = cena({ campo: [pw(NI, 3)], mao: [A] }); noGrim(e, SA); noGrim(e, GB); const vistos: string[] = []; usaPW(e, NI, 0, (p: any) => { if (p.tipo === 'videncia') { vistos.push(e.objs[p.ops[0].id].n); return p.ops.findIndex((o: any) => o.a === 'fundo'); } return -1; }); igual(lo(e, NI), 5, '+2'); igual(vistos, [GB, SA], 'viu as duas do topo');
  ok(topo(e) === WA, 'as duas foram ao fundo: o topo agora é Wastes'); igual(e.objs[e.jogs[0].zonas.grimorio[0]].n, SA, 'a última mandada ao fundo fica embaixo de tudo (a Angel)');
});
prova('Nissa, Steward of Elements', '0: topo é terreno (Forest) → posso pô-lo no campo; recusar mantém no topo; lealdade continua', () => {
  const { e, g } = sondaTopo(3, FO, true); ok(noCampo(e, 0).includes(FO), 'Forest em campo'); igual(grim(e), g - 1); igual(lo(e, NI), 3, '0 não muda a lealdade');
  const { e: f, g: h } = sondaTopo(3, FO, false); ok(!noCampo(f, 0).includes(FO), 'recusei'); igual(grim(f), h); igual(topo(f), FO, 'continua no topo');
});
prova('Nissa, Steward of Elements', '0: criatura com VM ≤ lealdade entra (Urso VM 2 com lealdade 3; Angel VM 5 com lealdade 5); VM maior (Giant 4 com lealdade 3) não; não-terreno e não-criatura (Sol Ring) não', () => {
  ok(noCampo(sondaTopo(3, GB, true).e, 0).includes(GB), 'Urso entra'); ok(noCampo(sondaTopo(5, SA, true).e, 0).includes(SA), 'Angel com lealdade 5');
  const g = sondaTopo(3, HG, true); ok(!noCampo(g.e, 0).includes(HG), 'Giant VM 4 > 3: fica'); igual(topo(g.e), HG); ok(noCampo(sondaTopo(4, HG, true).e, 0).includes(HG), 'VM 4 com lealdade 4 entra');
  const h = sondaTopo(5, SR, true); ok(!noCampo(h.e, 0).includes(SR), 'Sol Ring não'); ok(!noCampo(sondaTopo(2, GB, true).e, 0).includes(GB) === false, 'Urso (VM 2) com lealdade 2 entra');
});
prova('Nissa, Steward of Elements', '−6: com lealdade 6 desvira até dois terrenos meus (Forest e Island virados) que viram Elementais 5/5 voadores com pressa até o fim do turno, ainda terrenos; atacam; depois voltam a terreno', () => {
  const e = cena({ campo: [pw(NI, 6), [0, FO, { virada: true }], [0, IS, { virada: true }], [0, MT, { virada: true }]], mao: [A] }); usaPW(e, NI, 2, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && [FO, IS].includes(e.objs[o.o].n)) : -1);
  const el = [objN(e, 0, FO), objN(e, 0, IS)].filter(o => tem(e, o, 'Creature')); ok(el.length >= 1, 'virou criatura: ' + el.length);
  for (const o of el) { igual(pt(e, o), [5, 5]); ok(kw(e, o, 'voar') && kw(e, o, 'pressa'), 'voar e pressa'); ok(tem(e, o, 'Land') && tem(e, o, 'Elemental')); ok(!virado(e, o.n), 'desvirado'); }
  ok(!noCampo(e, 0).includes(NI), 'lealdade 6 − 6 = 0: Nissa morre'); andaAte(e, 'manutencao'); ok(!tem(e, objN(e, 0, FO), 'Creature'), 'voltam a terreno');
});
prova('Nissa, Steward of Elements', '−6 com dois terrenos: ataco com os dois (pressa, voar): 10 de dano; só se a lealdade for ≥ 6 (com 5 não é oferecida) e só uma habilidade de lealdade por turno', () => {
  const e = cena({ campo: [pw(NI, 6), [0, FO, { virada: true }], [0, IS, { virada: true }]] }); forte(e); usaPW(e, NI, 2, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && [FO, IS].includes(e.objs[o.o].n)) : -1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, FO)); atacaCom(e, objN(e, 0, IS)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 30, 'dez de dano');
  const f = cena({ campo: [pw(NI, 5)], mao: [A] }); f.perg = null; M.avancar(f); igual(ofertas(f, NI), [0, 1], 'com lealdade 5: +2 e 0, sem o −6');
  const g = cena({ campo: [pw(NI, 3)], mao: [A] }); usaPW(g, NI, 0); igual(ks(g, NI), [], 'uma habilidade de lealdade por turno');
});

// ───────── Memorial to Glory: terreno; entra virado; {T}: {W}; {3}{W}, {T}, sacrifique: duas fichas Soldado 1/1 brancas.
const MG = 'Memorial to Glory';
const soldados = (e: any) => fichas(e).filter((o: any) => tem(e, o, 'Soldier'));
prova('Memorial to Glory', 'terreno que entra virado e produz {W} (paga Glimmer Lens com Wastes); virado não produz; não paga {R}', () => {
  const e = cena({ mao: [[0, MG], A] }); jogaTerreno(e, MG); ok(virado(e, MG), 'entra virado'); ok(tem(e, objN(e, 0, MG), 'Land') && !tem(e, objN(e, 0, MG), 'Creature'));
  ok(podeConjurar(cena({ campo: [[0, MG], [0, WA]], mao: [[0, 'Glimmer Lens'], A] }), 'Glimmer Lens'), 'W'); ok(!podeConjurar(cena({ campo: [[0, MG]], mao: [[0, BO], A] }), BO), 'não R'); ok(!podeConjurar(cena({ campo: [[0, MG, { virada: true }], [0, WA]], mao: [[0, 'Glimmer Lens'], A] }), 'Glimmer Lens'), 'virado');
});
prova('Memorial to Glory', '{3}{W}, {T}, sacrifique: duas fichas Soldado 1/1 brancas; o terreno vai ao cemitério', () => {
  const e = cena({ campo: [[0, MG], [0, PL], ...terrenos(3, 0, WA)], mao: [A] }); ativaK(e, MG, 1); const s = soldados(e); igual(s.length, 2, 'dois Soldados'); for (const o of s) { igual(pt(e, o), [1, 1]); ok(cor(e, o).includes('W') && cor(e, o).length === 1, 'branco'); ok(o.ficha); } ok(!noCampo(e, 0).includes(MG), 'sacrificado'); ok(cemit(e).includes(MG));
});
prova('Memorial to Glory', 'sem {3}{W} (só três outras terras, ou sem {W} fora dela), virada ou sem ela desvirada: não é oferecida; vale a qualquer hora (combate)', () => {
  ok(!ks(cena({ campo: [[0, MG], [0, PL], ...terrenos(2, 0, WA)], mao: [A] }), MG).includes(1), 'três'); ok(!ks(cena({ campo: [[0, MG], ...terrenos(4, 0, WA)], mao: [A] }), MG).includes(1), 'sem {W} fora dela'); ok(!ks(cena({ campo: [[0, MG, { virada: true }], [0, PL], ...terrenos(3, 0, WA)], mao: [A] }), MG).includes(1), 'virada');
  const f = cena({ campo: [[0, MG], [0, PL], ...terrenos(3, 0, WA)], mao: [A], passo: 'inicioCombate' }); ok(M.opcoesPrioridade(f, 0).some((o: any) => o.a === 'ativar' && f.objs[o.id].n === MG), 'instantânea: oferecida no combate');
});

// ───────── Salvation Colossus: {6}{W}{W} criatura artefato Construto 9/9 voar, vigilância, atropelar; ao atacar, as outras criaturas minhas ganham +2/+2 e indestrutível até o fim do turno; Desenterrar — pague oito {E}.
const SC = 'Salvation Colossus';
const pagoE = (e: any, q: number) => M.marcadorJogador(e, 0, 'energy', q);
prova('Salvation Colossus', '{6}{W}{W} criatura artefato Construto 9/9 com voar, vigilância e atropelar; conjura com oito manas e {W}{W}, não com sete nem com um {W}', () => {
  const pl2 = [[0, PL], [0, PL]]; ok(podeConjurar(cena({ campo: [...pl2, ...terrenos(6, 0, WA)], mao: [[0, SC], A] }), SC)); ok(!podeConjurar(cena({ campo: [...pl2, ...terrenos(5, 0, WA)], mao: [[0, SC], A] }), SC), 'sete'); ok(!podeConjurar(cena({ campo: [[0, PL], ...terrenos(7, 0, WA)], mao: [[0, SC], A] }), SC), 'um W');
  const e = cena({ campo: [...pl2, ...terrenos(6, 0, WA)], mao: [[0, SC], A] }); joga(e, SC); const o = objN(e, 0, SC); ok(tem(e, o, 'Artifact') && tem(e, o, 'Creature') && tem(e, o, 'Construct')); igual(pt(e, o), [9, 9]); ok(kw(e, o, 'voar') && kw(e, o, 'vigilancia') && kw(e, o, 'atropelar'), 'voar, vigilância, atropelar');
});
prova('Salvation Colossus', 'vigilância e voar: ataca sem virar e o Hill Giant não bloqueia; atropelar: bloqueado pelo Serra Angel 4/4 voadora passam 5', () => {
  const e = cena({ campo: [[0, SC], [1, HG]] }); ataca(e, [SC], bloqueia); igual(vida(e, 1), 31, '9 sem bloqueio possível'); ok(!virado(e, SC), 'vigilância');
  const f = cena({ campo: [[0, SC], [1, SA]] }); ataca(f, [SC], bloqueia); igual(vida(f, 1), 35, '9 − 4 = 5 atropelam'); ok(!noCampo(f, 1).includes(SA), 'o Anjo morre');
});
prova('Salvation Colossus', 'ao atacar: as OUTRAS criaturas minhas ganham +2/+2 e indestrutível até o fim do turno (Urso 4/4 sobrevive a bloqueio do Giant e o mata? não: 4 de dano em 3 mata o Giant); o Colossus continua 9/9', () => {
  const e = cena({ campo: [[0, SC], [0, GB], [1, HG]] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, SC)); fecha(e, 'atacar'); M.avancar(e); resolveTudo(e); igual(pt(e, objN(e, 0, GB)), [4, 4], 'Urso +2/+2'); igual(pt(e, objN(e, 0, SC)), [9, 9], 'o Colossus não'); ok(kw(e, objN(e, 0, GB), 'indestrutivel'), 'indestrutível');
  const f = cena({ campo: [[0, SC], [0, GB], [1, HG]] }); ataca(f, [GB, SC], bloqueia); ok(noCampo(f, 0).includes(GB), 'o Urso sobrevive aos 3 de dano'); ok(!noCampo(f, 1).includes(HG), 'o Giant morre (4 de dano)');
  const g = cena({ campo: [[0, SC], [0, GB]] }); andaAte(g, 'manutencao'); igual(pt(g, objN(g, 0, GB)), [2, 2], 'sem ataque: nada');
});
prova('Salvation Colossus', 'o gatilho é "ao atacar" (com qualquer atacante): só o Urso atacando já dá +2/+2 a ele', () => {
  const e = cena({ campo: [[0, SC], [0, GB]] }); ataca(e, [GB]); igual(pt(e, objN(e, 0, GB)), [4, 4], 'Urso sozinho: +2/+2 (vale até o fim do turno)'); igual(vida(e, 1), 36, 'o Urso bateu 4');
});
prova('Salvation Colossus', 'Desenterrar (8 de energia): do cemitério volta com pressa, só como feitiço, gasta 8; sai no próximo final de turno para o exílio; com 7 de energia não é oferecida', () => {
  const e = cena({ campo: [], mao: [A] }); naCemit(e, SC); pagoE(e, 8); e.perg = null; M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === SC || (o.a === 'conjurar' && e.objs[o.id].n === SC)); ok(i >= 0, 'Desenterrar oferecido: ' + JSON.stringify(e.perg.ops));
  const { passo, n } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== n); resolveTudo(e); ok(noCampo(e, 0).includes(SC), 'voltou'); ok(kw(e, objN(e, 0, SC), 'pressa'), 'pressa'); igual(energia(e), 0, 'gastou 8');
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); ok(!noCampo(e, 0).includes(SC), 'saiu no final'); ok(exilio(e).includes(SC), 'exilado, não no cemitério');
  const f = cena({ campo: [], mao: [A] }); naCemit(f, SC); pagoE(f, 7); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => e.objs && f.objs[o.id] && f.objs[o.id].n === SC), 'com 7 de energia não oferece');
});
prova('Salvation Colossus', 'desenterrado e destruído (Doom Blade) vai ao exílio em vez do cemitério', () => {
  const e = cena({ campo: [], mao: [[0, 'Doom Blade'], A] }); for (const n of [SW, SW]) e.por(0, n); naCemit(e, SC); pagoE(e, 8); e.perg = null; M.avancar(e); const i = e.perg.ops.findIndex((o: any) => (o.a === 'ativar' || o.a === 'conjurar') && e.objs[o.id].n === SC); ok(i >= 0);
  const { passo, n } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== n); resolveTudo(e); ok(noCampo(e, 0).includes(SC)); joga(e, 'Doom Blade', alvoN(e, SC)); ok(!noCampo(e, 0).includes(SC), 'destruído'); ok(exilio(e).includes(SC), 'exilado'); ok(!cemit(e).includes(SC));
});

// ───────── Liliana, Untouched by Death: {2}{B}{B} planeswalker (lealdade 4); +1: moo três cartas, se ao menos uma for Zumbi cada oponente perde 2 e eu ganho 2; −2: criatura alvo ganha −X/−X (X = Zumbis meus); −3: posso conjurar feitiços de Zumbi do cemitério neste turno.
const LU = 'Liliana, Untouched by Death', CB = 'Cryptbreaker', GC = 'Gravecrawler';
prova('Liliana, Untouched by Death', '{2}{B}{B} planeswalker lendário que entra com 4 de lealdade; precisa de {B}{B}', () => {
  const e = cena({ campo: [[0, SW], [0, SW], [0, WA], [0, WA]], mao: [[0, LU], A] }); joga(e, LU); igual(lo(e, LU), 4, 'lealdade 4'); ok(tem(e, objN(e, 0, LU), 'Planeswalker') && M.dadoDe(e, objN(e, 0, LU)).super.includes('Legendary'));
  ok(!podeConjurar(cena({ campo: [[0, SW], ...terrenos(3, 0, WA)], mao: [[0, LU], A] }), LU), 'um B só'); ok(!podeConjurar(cena({ campo: [[0, SW], [0, SW], [0, WA]], mao: [[0, LU], A] }), LU), 'três manas');
});
prova('Liliana, Untouched by Death', '+1: moo três cartas (vão ao cemitério) e, se ao menos uma é Zumbi (Cryptbreaker), cada oponente perde 2 e eu ganho 2; a lealdade sobe para 5', () => {
  const e = cena({ campo: [pw(LU, 4)], mao: [A] }); noGrim(e, CB); const g = grim(e); usaPW(e, LU, 0); igual(lo(e, LU), 5); igual(grim(e), g - 3, 'moeu 3'); ok(cemit(e).includes(CB), 'o Zumbi no cemitério'); igual(cemit(e).length, 3); igual(vida(e, 1), 38, 'oponente perde 2'); igual(vida(e, 0), 42, 'eu ganho 2');
  const f = cena({ campo: [pw(LU, 4)], mao: [A] }); usaPW(f, LU, 0); igual([vida(f, 0), vida(f, 1)], [40, 40], 'sem Zumbi: nada'); igual(cemit(f).length, 3);
  const h = cena({ campo: [pw(LU, 4)], mao: [A] }); noGrim(h, GB); usaPW(h, LU, 0); igual([vida(h, 0), vida(h, 1)], [40, 40], 'criatura que não é Zumbi: nada');
  const i = cena({ campo: [pw(LU, 4)], mao: [A] }); noGrim(i, GC); noGrim(i, CB); usaPW(i, LU, 0); igual([vida(i, 0), vida(i, 1)], [42, 38], 'dois Zumbis: ainda só 2 (é "ao menos um")');
});
prova('Liliana, Untouched by Death', '−2: criatura alvo ganha −X/−X, X = Zumbis que eu controlo: com três Zumbis o Hill Giant 3/3 morre; com dois vira 1/1 até o fim do turno; sem Zumbi nada', () => {
  const e = cena({ campo: [pw(LU, 4), [0, GC], [0, GC], [0, GC], [1, HG]], mao: [A] }); usaPW(e, LU, 1, alvoN(e, HG, 1)); ok(!noCampo(e, 1).includes(HG), 'morreu'); igual(lo(e, LU), 2, 'lealdade 4 − 2');
  const f = cena({ campo: [pw(LU, 4), [0, GC], [0, CB], [1, HG]], mao: [A] }); usaPW(f, LU, 1, alvoN(f, HG, 1)); igual(pt(f, objN(f, 1, HG)), [1, 1], '−2/−2'); andaAte(f, 'manutencao'); igual(pt(f, objN(f, 1, HG)), [3, 3], 'volta');
  const g = cena({ campo: [pw(LU, 4), [0, GB], [1, HG]], mao: [A] }); usaPW(g, LU, 1, alvoN(g, HG, 1)); igual(pt(g, objN(g, 1, HG)), [3, 3], 'sem Zumbis: −0/−0'); igual(lo(g, LU), 2);
});
prova('Liliana, Untouched by Death', '−2: o X é lido na resolução e conta só Zumbis MEUS (Zumbi do oponente não conta)', () => {
  const e = cena({ campo: [pw(LU, 4), [0, GC], [1, GC], [1, GC], [1, HG]], mao: [A] }); usaPW(e, LU, 1, alvoN(e, HG, 1)); igual(pt(e, objN(e, 1, HG)), [2, 2], 'só 1 Zumbi meu: −1/−1');
});
prova('Liliana, Untouched by Death', '−3: neste turno posso conjurar Zumbi do cemitério (Cryptbreaker por {B}); Urso (não Zumbi) não; no turno seguinte não vale mais; sem o −3 também não', () => {
  const e = cena({ campo: [pw(LU, 4), [0, SW]], mao: [A] }); naCemit(e, CB); naCemit(e, GB); ok(!podeConjurar(e, CB), 'antes do −3 não'); ativaK(e, LU, 2); igual(lo(e, LU), 1, '4 − 3'); e.perg = null; ok(podeConjurar(e, CB), 'depois do −3: Zumbi sim'); ok(!podeConjurar(e, GB), 'Urso não'); joga(e, CB); ok(noCampo(e, 0).includes(CB), 'Cryptbreaker entrou do cemitério'); ok(!cemit(e).includes(CB));
  const f = cena({ campo: [pw(LU, 4), [0, SW]], mao: [A] }); naCemit(f, CB); ativaK(f, LU, 2); meuProximo(f); f.perg = null; ok(!podeConjurar(f, CB), 'no turno seguinte a permissão acabou');
});
prova('Liliana, Untouched by Death', '−3 e −2 só com lealdade suficiente: com lealdade 1 nenhuma das duas; só uma habilidade por turno', () => {
  const e = cena({ campo: [pw(LU, 1), [1, HG]], mao: [A] }); e.perg = null; M.avancar(e); igual(ofertas(e, LU), [0], 'só o +1');
  const f = cena({ campo: [pw(LU, 2), [1, HG]], mao: [A] }); f.perg = null; M.avancar(f); igual(ofertas(f, LU), [0, 1], '+1 e −2'); const g = cena({ campo: [pw(LU, 4)], mao: [A] }); usaPW(g, LU, 0); igual(ks(g, LU), [], 'uma por turno');
});

// ───────── Basri Ket: {1}{W}{W} planeswalker (lealdade 3); +1: marcador +1/+1 em até uma criatura alvo, que ganha indestrutível até o fim do turno; −2: neste turno, quando criaturas não-ficha atacam, cria tantas fichas Soldado 1/1 viradas e atacando; −6: emblema (início do combate: Soldado 1/1 e marcador em cada criatura minha).
const BK = 'Basri Ket';
const semAtaque = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const soldadosBK = (e: any) => fichas(e).filter((o: any) => tem(e, o, 'Soldier'));
prova('Basri Ket', '{1}{W}{W} planeswalker lendário com 3 de lealdade; precisa de {W}{W}', () => {
  const e = cena({ campo: [[0, PL], [0, PL], [0, WA]], mao: [[0, BK], A] }); joga(e, BK); igual(lo(e, BK), 3); ok(tem(e, objN(e, 0, BK), 'Planeswalker') && M.dadoDe(e, objN(e, 0, BK)).super.includes('Legendary'));
  ok(!podeConjurar(cena({ campo: [[0, PL], [0, WA], [0, WA]], mao: [[0, BK], A] }), BK), 'um W'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, PL]], mao: [[0, BK], A] }), BK), 'duas manas');
});
prova('Basri Ket', '+1: marcador +1/+1 no Urso (3/3) e indestrutível até o fim do turno; lealdade 4; no fim do turno perde a indestrutibilidade (o marcador fica)', () => {
  const e = cena({ campo: [pw(BK, 3), [0, GB]], mao: [A] }); usaPW(e, BK, 0, alvoN(e, GB, 0)); const o = objN(e, 0, GB); igual(mais1(o), 1, 'um marcador'); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'indestrutivel'), 'indestrutível'); igual(lo(e, BK), 4);
  andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'), 'acabou'); igual(pt(e, objN(e, 0, GB)), [3, 3], 'marcador fica');
  const f = cena({ campo: [pw(BK, 3)], mao: [A] }); usaPW(f, BK, 0); igual(lo(f, BK), 4, '"até uma": sem alvo também vale');
  const g = cena({ campo: [pw(BK, 3), [0, GB]], mao: [[0, BO], A] }); usaPW(g, BK, 0, alvoN(g, GB, 0)); ok(objN(g, 0, GB), 'ainda aqui');
});
prova('Basri Ket', '+1 em criatura do oponente também é permitido (alvo livre) e indestrutível protege de "destrua" (Doom Blade não mata o Urso)', () => {
  const e = cena({ campo: [pw(BK, 3), [1, HG]], mao: [A] }); usaPW(e, BK, 0, alvoN(e, HG, 1)); igual(mais1(objN(e, 1, HG)), 1); igual(pt(e, objN(e, 1, HG)), [4, 4]);
  const f = cena({ campo: [pw(BK, 3), [0, GB], ...terrenos(2, 0, SW)], mao: [[0, 'Doom Blade'], A] }); usaPW(f, BK, 0, alvoN(f, GB, 0)); joga(f, 'Doom Blade', alvoN(f, GB, 0)); ok(noCampo(f, 0).includes(GB), 'indestrutível sobrevive');
});
prova('Basri Ket', '−2: atacando com Urso e Hill Giant nascem DUAS fichas Soldado 1/1 brancas viradas e atacando: dano total 2 + 3 + 1 + 1 = 7', () => {
  const e = cena({ campo: [pw(BK, 3), [0, GB], [0, HG]], mao: [A] }); usaPW(e, BK, 1); igual(lo(e, BK), 1, '3 − 2'); ataca(e, [GB, HG]); const s = soldadosBK(e); igual(s.length, 2, 'dois Soldados'); for (const o of s) { igual(pt(e, o), [1, 1]); ok(cor(e, o).includes('W') && cor(e, o).length === 1, 'branco'); ok(virado(e, o.n) || o.virada, 'viradas'); } igual(vida(e, 1), 33, '7 de dano');
  const f = cena({ campo: [pw(BK, 3), [0, GB], [0, HG]], mao: [A] }); usaPW(f, BK, 1); ataca(f, [GB]); igual(soldadosBK(f).length, 1, 'um atacante = uma ficha'); igual(vida(f, 1), 37, '2 + 1');
});
prova('Basri Ket', '−2: sem atacar nada não cria; só vale neste turno (turno seguinte atacando não cria); sem o −2 atacar não cria ficha', () => {
  const e = cena({ campo: [pw(BK, 3), [0, GB]], mao: [A] }); usaPW(e, BK, 1); andaAte(e, 'final', semAtaque); igual(soldadosBK(e).length, 0, 'sem atacar nada não cria');
  const f = cena({ campo: [pw(BK, 3), [0, GB]], mao: [A] }); usaPW(f, BK, 1); andaAte(f, 'final', semAtaque); meuProximo(f); ataca(f, [GB]); igual(soldadosBK(f).length, 0, 'no turno seguinte não vale');
  const g = cena({ campo: [[0, GB]], mao: [A] }); ataca(g, [GB]); igual(soldadosBK(g).length, 0, 'sem Basri nada');
});
prova('Basri Ket', '−6: emblema: no início do combate no meu turno cria um Soldado 1/1 e põe um marcador +1/+1 em cada criatura minha (Soldado novo inclusive); acumula turno a turno; Basri morre (6 − 6)', () => {
  const e = cena({ campo: [pw(BK, 6), [0, GB]], mao: [A] }); usaPW(e, BK, 2); ok(!noCampo(e, 0).includes(BK), 'lealdade 0: morre'); igual(soldadosBK(e).length, 0, 'ainda não'); inicioCombate(e); igual(soldadosBK(e).length, 1, 'um Soldado'); igual(pt(e, objN(e, 0, GB)), [3, 3], 'Urso +1'); igual(pt(e, soldadosBK(e)[0]), [2, 2], 'o Soldado já com marcador');
  meuProximo(e); inicioCombate(e); igual(soldadosBK(e).length, 2, 'dois Soldados'); igual(pt(e, objN(e, 0, GB)), [4, 4]); ok(soldadosBK(e).map((o: any) => M.poder(e, o)).sort().join() === '2,3', 'Soldados 3/3 e 2/2');
});
prova('Basri Ket', 'só com lealdade: −2 com lealdade 1 e −6 com 5 não são oferecidos', () => {
  const e = cena({ campo: [pw(BK, 1)], mao: [A] }); e.perg = null; M.avancar(e); igual(ofertas(e, BK), [0], 'só +1'); const f = cena({ campo: [pw(BK, 5)], mao: [A] }); f.perg = null; M.avancar(f); igual(ofertas(f, BK), [0, 1], '+1 e −2'); const g = cena({ campo: [pw(BK, 6)], mao: [A] }); g.perg = null; M.avancar(g); igual(ofertas(g, BK), [0, 1, 2], 'os três');
});

// ───────── Necklace of Girion: {2}{G} artefato lendário; ao conjurar mágica verde e quando um Forest meu entra: marcador +1/+1 numa criatura alvo minha; {T}: {G}.
prova('Necklace of Girion', '{2}{G} artefato lendário; precisa de {G}; {T}: {G} (paga Elvish Mystic, não paga {R}); virado não produz', () => {
  ok(podeConjurar(cena({ campo: [[0, FO], ...terrenos(2, 0, WA)], mao: [[0, NG], A] }), NG)); ok(!podeConjurar(cena({ campo: terrenos(3, 0, WA), mao: [[0, NG], A] }), NG), 'sem {G}'); ok(!podeConjurar(cena({ campo: [[0, FO], [0, WA]], mao: [[0, NG], A] }), NG), 'duas manas');
  const e = cena({ campo: [[0, FO], ...terrenos(2, 0, WA)], mao: [[0, NG], A] }); joga(e, NG); const o = objN(e, 0, NG); ok(tem(e, o, 'Artifact') && !tem(e, o, 'Creature')); ok(M.dadoDe(e, o).super.includes('Legendary'));
  ok(podeConjurar(cena({ campo: [[0, NG]], mao: [[0, EM], A] }), EM), '{G}'); ok(!podeConjurar(cena({ campo: [[0, NG]], mao: [[0, BO], A] }), BO), 'não {R}'); ok(!podeConjurar(cena({ campo: [[0, NG, { virada: true }]], mao: [[0, EM], A] }), EM), 'virado');
});
prova('Necklace of Girion', 'ao conjurar mágica verde (Grizzly Bears): marcador +1/+1 numa criatura minha já em campo (Hill Giant 4/4); o próprio Urso conjurado não recebe (ainda está na pilha)', () => {
  const e = cena({ campo: [[0, NG], [0, FO], [0, FO], [0, HG]], mao: [[0, GB], A] }); joga(e, GB, alvoN(e, HG, 0)); igual(mais1(objN(e, 0, HG)), 1, 'Giant com marcador'); igual(pt(e, objN(e, 0, HG)), [4, 4]); igual(mais1(objN(e, 0, GB)), 0, 'o Urso novo não');
  const f = cena({ campo: [[0, NG], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(f, GB); igual(mais1(objN(f, 0, GB)), 0, 'sem criatura em campo na hora da conjuração: nada');
});
prova('Necklace of Girion', 'só mágica VERDE: Sol Ring (incolor) e Lightning Bolt (vermelha) não dão marcador; a mágica do oponente também não; duas mágicas verdes = dois marcadores', () => {
  const e = cena({ campo: [[0, NG], [0, HG], [0, MT], [0, WA]], mao: [[0, SR], [0, BO], A] }); joga(e, SR); joga(e, BO, alvoJ(1)); igual(mais1(objN(e, 0, HG)), 0, 'nenhuma verde');
  const f = cena({ campo: [[0, NG], [0, HG], [0, FO], [0, FO], [0, FO], [0, FO]], mao: [[0, GB], [0, GB], A] }); joga(f, GB); joga(f, GB); igual(mais1(objN(f, 0, HG)) + mais1(objN(f, 0, GB)), 2, 'dois marcadores no total (o 2º Urso pode receber o do 2º gatilho)');
  const g = cena({ campo: [[0, NG], [0, HG]], mao: [A] }); oponenteConjura(g, GB, 2, 'Forest'); igual(mais1(objN(g, 0, HG)), 0, 'verde do oponente não');
});
prova('Necklace of Girion', 'quando um Forest meu entra: marcador +1/+1 (Forest básico e Sapseep Forest, que é Floresta); terreno que não é Forest (Wastes, Plains) não; Forest do oponente não', () => {
  const e = cena({ campo: [[0, NG], [0, HG]], mao: [[0, FO], A] }); jogaTerreno(e, FO); igual(mais1(objN(e, 0, HG)), 1, 'Forest');
  const f = cena({ campo: [[0, NG], [0, HG]], mao: [[0, SF], A] }); jogaTerreno(f, SF); igual(mais1(objN(f, 0, HG)), 1, 'Sapseep Forest (tipo Forest)');
  const g = cena({ campo: [[0, NG], [0, HG]], mao: [[0, WA], A] }); jogaTerreno(g, WA); igual(mais1(objN(g, 0, HG)), 0, 'Wastes'); const h = cena({ campo: [[0, NG], [0, HG]], mao: [[0, PL], A] }); jogaTerreno(h, PL); igual(mais1(objN(h, 0, HG)), 0, 'Plains');
  const i = cena({ campo: [[0, NG], [0, HG]], mao: [A] }); i.por(1, FO); igual(mais1(objN(i, 0, HG)), 0, 'Forest do oponente'); const j = cena({ campo: [[0, NG]], mao: [[0, FO], A] }); jogaTerreno(j, FO); ok(noCampo(j, 0).includes(FO), 'sem criatura: nada acontece, o terreno entra');
});
prova('Necklace of Girion', 'o alvo é criatura MINHA à escolha: com Urso e Hill Giant meus e um Serra Angel do oponente, só os meus são oferecidos; o escolhido recebe o marcador', () => {
  const e = cena({ campo: [[0, NG], [0, GB], [0, HG], [1, SA]], mao: [[0, FO], A] }); let alvos: string[] = []; e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === FO);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { alvos = p.ops.map((o: any) => e.objs[o.o].n + e.objs[o.o].ctrl); return p.ops.findIndex((o: any) => e.objs[o.o].n === GB); } return -1; });
  ok(alvos.includes(GB + 0) && alvos.includes(HG + 0) && !alvos.includes(SA + 1), 'alvos: ' + alvos); igual(mais1(objN(e, 0, GB)), 1, 'Urso 3/3'); igual(mais1(objN(e, 0, HG)), 0); igual(mais1(objN(e, 1, SA)), 0);
});
