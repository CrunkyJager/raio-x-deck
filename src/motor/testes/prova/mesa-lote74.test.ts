// src/motor/testes/prova/mesa-lote74.test.ts — T69 lote 74: as cartas da lista fixa do FARSEER ainda não provadas no lote 73
// (de Heraldic Banner a Zuran Orb; as 10 primeiras da lista são as do mesa-lote73.test.ts).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha } from './ajuda';
const LOG = process.env.LOG74;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} j${p.j} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
beforeEach((ctx: any) => { if (LOG) appendFileSync(LOG, '=== ' + ctx.task.name.slice(0, 40) + '\n'); });
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
const A: any = [0, 'Ornithopter'];
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoTem = (e: any, n: string, j = 0) => naZona(e, j, 'mao').includes(n);
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const listaAlvos = (e: any, guarda: string[], f: (p: any) => number) => (p: any) => { if (p.tipo === 'alvo' && !guarda.length) guarda.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j' + q.jog)); return f(p); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const manaDe = (e: any, n: string, j = 0) => pacotes(e, objN(e, j, n));
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const podeConj2 = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, loga(f)); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const face = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const pagaVida = (sim: boolean) => (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => sim ? o.a === 'pagar' : o.a === 'naoPagar') : -1;
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade */
const oponenteConjura = (e: any, nome: string, ilhas = 4, terra = 'Island', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, terra); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
/** com a pilha vazia no turno do oponente, passa a prioridade dele até chegar em mim */
const minhaVez = (e: any) => { e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === 0 ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };
/** segue até a manutenção do próximo turno (do jogador 1) e de novo até a minha principal */
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); };

const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', DV = 'Divination', CT = 'Counterspell', SR = 'Sol Ring', LE = 'Llanowar Elves';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes', DM = 'Colossal Dreadmaw';

const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim' || o.v === true) === v) : -1;
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
/** nomes dos que podem bloquear `n` */
const bloqueadores = (e: any, n: string) => { const l: string[] = []; const atk = objN(e, 0, n); ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear' && o.atk === atk.id).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
/** põe no campo pelo movimento (dispara "ao entrar") e resolve */
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, loga(f)); return o; };
const morre = (e: any, o: any) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e); };

/** avança até a minha próxima principal */
const meuTurno = (e: any) => { for (let g = 0; g < 4; g++) { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); if (e.turno.ativo === 0) return; } ok(false, 'não voltou a minha vez'); };

const opJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const naoJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a !== 'jogar') : -1;
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
/** posso conjurar agora, ainda no turno do oponente */
const naVez = (e: any, n: string) => e.turno.ativo === 1 && !!e.perg && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n);
const limpa = (e: any) => { e.perg = null!; e.vCamada = (e.vCamada || 0) + 1; };

/** o jogador `j` recebe a prioridade; devolve o que ele pode conjurar */
const minhaVezDe = (e: any, j: number) => { e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== j && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === j ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };

const ofertas = (e: any, a: string) => { e.perg = null!; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === a).map((o: any) => e.objs[o.id]?.n) : []; };
const ativas = (e: any, n: string) => ofertas(e, 'ativar').filter((x: string) => x === n).length;
const conjuraveis = (e: any) => ofertas(e, 'conjurar');
const nomesAlvo = (e: any, guarda: string[]) => (p: any) => { if (p.tipo === 'alvo' && !guarda.length) guarda.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j' + q.jog)); return -1; };
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const total = (ps: any[], c: string) => Math.max(0, ...ps.map((p: any) => p[c] || 0));
const prod = (campo: string[], n: string, c = 'C') => total(manaDe(cena({ campo: campo.map(x => [0, x]), mao: [A] }), n), c);
/** jogador 0 ataca com `n` e devolve quem pode bloqueá-lo */
const voadorSoPorVoador = (e: any, n: string) => bloqueadores(e, n).sort();

const MG = 'The Mycosynth Gardens', SU = 'Sunken Ruins';
const caminho = (X: string, tras: string, c1: string, c2: string) => () => {
  const f = cena({ mao: [[0, X], A] }); terreno(f, X); let o = objN(f, 0, X); ok(o && !o.virada, 'frente entra desvirada'); igual(cores(manaDe(f, X)), c1);
  const t = cena({ mao: [[0, X], [0, FO], A] }); face(t, X); o = t.objs[t.campo[0]]; ok(!o.virada, 'verso entra desvirado'); igual(M.dadoDe(t, o).n ?? o.n, tras, 'nome do verso'); igual(cores(pacotes(t, o)), c2);
  igual(noCampo(t, 0).length, 1); ok(!ofertas(t, 'terreno').length, 'é um terreno só por turno');
};
prova('Riverglide Pathway', 'frente {T}: {U}; verso Lavaglide {T}: {R}; só uma face', caminho('Riverglide Pathway', 'Lavaglide Pathway', 'U', 'R'));
prova('Needleverge Pathway', 'frente {T}: {R}; verso Pillarverge {T}: {W}; só uma face', caminho('Needleverge Pathway', 'Pillarverge Pathway', 'R', 'W'));

const HB = 'Heraldic Banner';
prova('Heraldic Banner', 'escolhe cor ao entrar; minhas criaturas da cor +1/+0; {T}: uma mana da cor', () => {
  const e = cena({ campo: [...Array(3).fill([0, W]), [0, GB], [0, 'Serra Angel'], [1, GB]], mao: [[0, HB], A] });
  joga(e, HB, (p: any) => p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.cor === 'G' || o.c === 'G' || o.v === 'G') : -1);
  igual(pt(e, objN(e, 0, GB)), [3, 2], 'verde minha +1/+0'); igual(pt(e, objN(e, 0, 'Serra Angel')), [4, 4], 'branca não'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'do oponente não');
  igual(cores(manaDe(e, HB)), 'G'); igual(total(manaDe(e, HB), 'G'), 1);
});

const GQ = 'Ghost Quarter';
prova('Ghost Quarter', '{T}: {C}; {T}, sacrifique: destrua o terreno alvo; o controlador pode buscar um básico para o campo', () => {
  const s = cena({ campo: [[0, GQ]], mao: [A] }); igual(total(manaDe(s, GQ), 'C'), 1);
  const base = () => { const e = cena({ campo: [[0, GQ], [1, SU], [1, GB]], mao: [A] }); e.por(1, FO, { zona: 'grimorio' }); e.por(1, MG, { zona: 'grimorio' }); return e; };
  const e = base(); const al: string[] = []; const vistas: string[] = []; let quem = -1;
  meu(e, GQ, ou(nomesAlvo(e, al), alvoN(e, SU), (p: any) => { if (p.tipo === 'acao' || p.tipo === 'alvo') return -1; quem = p.j; vistas.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return escolhe(e, FO)(p); }));
  ok(cemit(e).includes(GQ), 'sacrificado'); ok(cemit(e, 1).includes(SU), 'destruiu'); ok(noCampo(e, 1).includes(FO), 'o dono buscou o básico'); ok(!objN(e, 1, FO).virada, 'entra desvirado'); igual(quem, 1, 'quem escolhe é o controlador'); ok(!vistas.includes(MG), 'só básico: ' + vistas); ok(!al.includes(GB), 'só terreno: ' + al);
  const n = base(); const g = grim(n, 1); meu(n, GQ, ou(alvoN(n, SU), sim(false), (p: any) => p.tipo !== 'acao' && p.tipo !== 'alvo' ? p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto' || o.a === 'nao') : -1)); ok(!noCampo(n, 1).includes(FO), 'pode não buscar'); igual(grim(n, 1), g);
  const m = cena({ campo: [[0, GQ], [0, SU]], mao: [A] }); m.por(0, IS, { zona: 'grimorio' }); meu(m, GQ, ou(alvoN(m, SU), escolhe(m, IS))); ok(cemit(m).includes(SU) && noCampo(m, 0).includes(IS), 'no meu próprio terreno eu busco');
});

const EN = 'Elesh Norn, Grand Cenobite';
prova('Elesh Norn, Grand Cenobite', '4/7 vigilância; outras criaturas minhas +2/+2; dos oponentes -2/-2', () => {
  const e = cena({ jogs: 3, campo: [...Array(7).fill([0, PL]), [0, GB], [1, HG], [1, GB], [2, LE]], mao: [[0, EN], A] }); joga(e, EN);
  const n = objN(e, 0, EN); igual(pt(e, n), [4, 7], 'não se conta'); ok(kw(e, n, 'vigilancia')); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual(pt(e, objN(e, 1, HG)), [1, 1]); ok(cemit(e, 1).includes(GB), '2/2 morre'); ok(cemit(e, 2).includes(LE), 'do outro oponente também');
  morre(e, n); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(pt(e, objN(e, 1, HG)), [3, 3]);
  const a = cena({ campo: [[0, EN]], mao: [A] }); ate(a, 'atacar'); atacaCom(a, objN(a, 0, EN)); fecha(a, 'atacar'); andaAte(a, 'principal2'); igual(vida(a, 1), 36); ok(!objN(a, 0, EN).virada, 'vigilância');
});

const NB = "Nadier's Nightblade";
const fodder = (extra: any[] = []) => { const e = cena({ jogs: 3, campo: [[0, NB], [0, MT], [0, MT], ...extra], mao: [[0, 'Dragon Fodder'], A] }); joga(e, 'Dragon Fodder'); return e; };
const vidas = (e: any) => e.jogs.map((j: any) => j.vida);
prova("Nadier's Nightblade", 'ficha minha sai do campo: cada oponente perde 1, ganho 1 (morrer, exílio ou devolver)', () => {
  const e = fodder(); igual(vidas(e), [40, 40, 40], 'entrar não conta'); const [a, b] = fichas(e); morre(e, a); igual(vidas(e), [41, 39, 39], 'morreu');
  e.perg = null!; M.mover(e, b.id, 'exilio'); M.avancar(e); resolveTudo(e); igual(vidas(e), [42, 38, 38], 'exilada');
  const d = fodder(); d.perg = null!; M.mover(d, fichas(d)[0].id, 'mao'); M.avancar(d); resolveTudo(d); igual(vidas(d), [41, 39, 39], 'devolvida');
  const n = fodder([[0, GB]]); morre(n, objN(n, 0, GB)); igual(vidas(n), [40, 40, 40], 'carta não é ficha'); igual(pt(n, objN(n, 0, NB)), [1, 3]);
  const o = cena({ campo: [[0, NB]], mao: [A] }); oponenteConjura(o, 'Dragon Fodder', 2, MT); resolveTudo(o); morre(o, fichas(o, 1)[0]); igual(vidas(o), [40, 40], 'ficha do oponente não');
});

const DL = 'Delney, Streetwise Lookout';
prova('Delney, Streetwise Lookout', 'minhas criaturas de poder ≤ 2 não são bloqueadas por poder ≥ 3', () => {
  const b = (atk: string, delney = true) => bloqueadores(cena({ campo: [...(delney ? [[0, DL]] : [[0, W]]), [0, atk], [1, HG], [1, GB]], mao: [A] }), atk).sort();
  igual(b(GB), [GB], 'poder 2: o 3/3 não bloqueia'); igual(b(HG), [GB, HG], 'poder 3 minha: qualquer um'); igual(b(GB, false), [GB, HG], 'sem Delney');
  const s = cena({ campo: [[0, DL], [1, HG]], mao: [A] }); igual(bloqueadores(s, DL), [], 'a própria Delney'); igual(pt(s, objN(s, 0, DL)), [2, 2]);
});
prova('Delney, Streetwise Lookout', 'gatilho de criatura minha de poder ≤ 2 dispara uma vez a mais; poder ≥ 3 e oponente não', () => {
  const e = cena({ campo: [[0, DL], [0, NB], [0, MT], [0, MT]], mao: [[0, 'Dragon Fodder'], A] }); joga(e, 'Dragon Fodder'); morre(e, fichas(e)[0]); igual([vida(e, 0), vida(e, 1)], [42, 38], 'Nightblade (poder 1) dobrou');
  const v = cena({ campo: [[0, DL]], mao: [A] }); const g = grim(v); entra(v, 'Elvish Visionary'); igual(grim(v), g - 2, 'ao entrar dobrou');
  const m = cena({ campo: [[0, DL]], mao: [A] }); const gm = grim(m); entra(m, 'Mulldrifter'); igual(grim(m), gm - 4, 'Mulldrifter 2/2: compra 2, duas vezes');
  const o = cena({ campo: [[0, DL]], mao: [A] }); const go = grim(o, 1); entra(o, 'Elvish Visionary', 1); igual(grim(o, 1), go - 1, 'do oponente não');
});

const XO = 'Xorn';
const tes = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Treasure')).length;
prova('Xorn', '3/2; ao criar Tesouros, cria um a mais (um só por vez, não por Tesouro)', () => {
  const um = cena({ campo: [[0, XO], [0, MT]], mao: [[0, 'Strike It Rich'], A] }); igual(pt(um, objN(um, 0, XO)), [3, 2]); joga(um, 'Strike It Rich'); igual(tes(um), 2, '1 vira 2');
  const dois = cena({ campo: [[0, XO], ...Array(4).fill([0, MT])], mao: [[0, 'Big Score'], [0, GB]] }); joga(dois, 'Big Score', escolhe(dois, GB)); igual(tes(dois), 3, '2 viram 3');
  const out = cena({ campo: [[0, XO], [0, MT], [0, MT]], mao: [[0, 'Dragon Fodder'], A] }); joga(out, 'Dragon Fodder'); igual(fichas(out).length, 2, 'ficha que não é Tesouro');
  const op = cena({ campo: [[0, XO]], mao: [A] }); oponenteConjura(op, 'Strike It Rich', 1, MT); resolveTudo(op); igual(tes(op, 1), 1, 'do oponente não');
});

const CS = 'Curse of the Swine';
const javali = (e: any, j: number) => { const f = fichas(e, j); igual(f.length, 1, 'um Javali para o jogador ' + j); const d = M.dadoDe(e, f[0]); igual(pt(e, f[0]), [2, 2]); ok(d.sub.includes('Boar') && d.tipos.includes('Creature') && String(d.cores) === 'G', 'Javali verde: ' + d.cores); };
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
prova('Curse of the Swine', 'X = 1: exila a criatura alvo e o controlador dela cria um Javali 2/2 verde', () => {
  const e = cena({ campo: [...Array(3).fill([0, IS]), [0, GB], [1, HG]], mao: [[0, CS], A] }); joga(e, CS, ou(xis(1), alvoN(e, HG))); ok(exil(e, 1).includes(HG), 'exilou'); javali(e, 1); igual(fichas(e, 0).length, 0, 'eu não');
});
reprovada('Curse of the Swine', 'X = 2: exila duas criaturas e cada controlador cria um Javali', 'com X = 2 só pede um alvo e exila uma só', () => {
  const e = cena({ campo: [...Array(4).fill([0, IS]), [0, GB], [1, HG], [1, 'Serra Angel']], mao: [[0, CS], A] });
  joga(e, CS, ou(xis(2), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && [GB, HG].includes(e.objs[o.o].n)) : -1));
  ok(exil(e).includes(GB) && exil(e, 1).includes(HG), 'exilou as duas'); ok(noCampo(e, 1).includes('Serra Angel'), 'só X'); javali(e, 0); javali(e, 1);
});
reprovada('Curse of the Swine', 'X = 0: não há alvo e nada é exilado', 'com X = 0 ainda oferece um alvo; escolhido, exila a criatura e dá o Javali', () => {
  const z = cena({ campo: [[0, IS], [0, IS], [1, HG]], mao: [[0, CS], A] }); joga(z, CS); ok(noCampo(z, 1).includes(HG), 'X = 0 não exila'); igual(fichas(z, 1).length, 0);
});

const BS = 'Blade of Selves';
prova('Blade of Selves', 'equipar {4}; miríade: cópia virada e atacando cada outro oponente, exilada no fim do combate', () => {
  const eq = cena({ campo: [[0, BS], [0, HG], ...Array(3).fill([0, W])], mao: [A] }); igual(ativas(eq, BS), 0, '{3} não equipa');
  const base = (jogs = 4) => { const e = cena({ jogs, campo: [[0, BS], [0, HG], ...Array(4).fill([0, W])], mao: [A] }); meu(e, BS, alvoN(e, HG)); return e; };
  const corre = (e: any, quer: boolean) => { const vistos: any[] = []; ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG), { jog: 1 }); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (!vistos.length && fichas(e).length) vistos.push(...fichas(e).map((o: any) => ({ n: o.n, virada: o.virada }))); return sim(quer)(p); }); return vistos; };
  const e = base(); corre(e, true); igual([vida(e, 1), vida(e, 2), vida(e, 3)], [37, 37, 37], 'um Gigante em cada'); igual(fichas(e).length, 0, 'fichas exiladas no fim do combate'); igual(noCampo(e, 0).filter((n: string) => n === HG).length, 1);
  const n = base(); corre(n, false); igual([vida(n, 1), vida(n, 2), vida(n, 3)], [37, 40, 40], 'é "pode"');
  const d = base(2); corre(d, true); igual(vida(d, 1), 37, 'com um oponente só, nada');
});

const BM = 'Breach the Multiverse';
const brecha = () => { const e = cena({ campo: Array(7).fill([0, SW]), mao: [[0, BM], A] }); noCemit(e, GB); noCemit(e, HG, 1); return e; };
prova('Breach the Multiverse', 'cada jogador moe dez', () => {
  const e = brecha(); const g = grim(e), g1 = grim(e, 1); joga(e, BM); igual(grim(e), g - 10); igual(grim(e, 1), g1 - 10);
});
prova('Breach the Multiverse', 'para cada jogador, uma criatura ou planeswalker do cemitério dele entra sob meu controle; minhas criaturas viram Phyrexianas', () => {
  const e = brecha(); joga(e, BM, escolhe(e, GB, HG)); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(HG), 'as duas sob meu controle'); ok(M.dadoDe(e, objN(e, 0, GB)).sub.includes('Phyrexian'));
  const t = cena({ campo: [...Array(7).fill([0, SW]), [0, LE], [1, HG]], mao: [[0, BM], A] }); noCemit(t, SR); noCemit(t, GB); joga(t, BM, escolhe(t, GB)); ok(noCampo(t, 0).includes(GB) && !noCampo(t, 0).includes(SR), 'artefato não volta');
  ok(M.dadoDe(t, objN(t, 0, LE)).sub.includes('Phyrexian'), 'a que já estava também'); ok(M.dadoDe(t, objN(t, 0, LE)).sub.includes('Elf'), 'sem perder os tipos'); ok(!M.dadoDe(t, objN(t, 1, HG)).sub.includes('Phyrexian'), 'do oponente não');
});

const RR = 'Rite of Replication';
prova('Rite of Replication', 'cria uma ficha cópia da criatura alvo; com reforço {5}, cinco', () => {
  const um = cena({ campo: [...Array(4).fill([0, IS]), [1, 'Serra Angel'], [1, GB]], mao: [[0, RR], A] }); joga(um, RR, alvoN(um, 'Serra Angel'));
  igual(fichas(um).length, 1); const f = fichas(um)[0]; igual(f.n, 'Serra Angel'); igual(pt(um, f), [4, 4]); ok(kw(um, f, 'voar') && kw(um, f, 'vigilancia')); ok(noCampo(um, 1).includes('Serra Angel'), 'a original fica');
  const c = cena({ campo: [...Array(9).fill([0, IS]), [0, 'Elvish Visionary'], [1, GB]], mao: [[0, RR], A] }); const g = grim(c);
  joga(c, RR, ou((p: any) => p.tipo !== 'acao' && p.tipo !== 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pagar' || o.a === 'sim' || o.kicker || o.chute) : -1, alvoN(c, 'Elvish Visionary')));
  igual(fichas(c).length, 5, 'cinco'); igual(grim(c), g - 5, 'cada cópia compra ao entrar');
});

const KC = 'Kappa Cannoneer';
prova('Kappa Cannoneer', 'improvisar: artefatos pagam o genérico, não o {U}', () => {
  const c = (campo: string[]) => podeConjurar(cena({ campo: campo.map(x => [0, x]), mao: [[0, KC], A] }), KC);
  const arts = Array(5).fill('Ornithopter');
  ok(c([IS, ...arts]), 'Island + 5 artefatos'); ok(!c([W, ...arts]), 'artefato não paga {U}'); ok(!c([IS, ...arts.slice(1)]), 'faltando um não');
});
prova('Kappa Cannoneer', 'ao entrar ele ou outro artefato meu: marcador +1/+1 e não pode ser bloqueado neste turno', () => {
  const e = cena({ campo: [[1, GB]], mao: [A] }); const k = entra(e, KC); igual(marc(k), 1, 'ele mesmo'); igual(pt(e, k), [5, 5]);
  entra(e, SR); igual(marc(k), 2, 'outro artefato'); entra(e, GB); igual(marc(k), 2, 'não-artefato não'); entra(e, SR, 1); igual(marc(k), 2, 'do oponente não');
  const b = cena({ campo: [[0, KC], [1, GB]], mao: [A] }); igual(bloqueadores(b, KC), [GB], 'sem artefato entrando é bloqueável');
  const n = cena({ campo: [[0, KC], [1, GB]], mao: [A] }); entra(n, SR); igual(bloqueadores(n, KC), [], 'não pode ser bloqueado');
  const d = cena({ campo: [[0, KC], [1, GB]], mao: [A] }); entra(d, SR); meuTurno(d); for (const i of d.campo) d.objs[i].virada = false; limpa(d); igual(bloqueadores(d, KC), [GB], 'só neste turno');
});
prova('Kappa Cannoneer', 'resguardo {4}: mágica do oponente é anulada se não pagar', () => {
  const cen = (ilhas: number) => { const e = cena({ campo: [[0, KC], [0, GB]], mao: [A] }); oponenteConjura(e, 'Beast Within', ilhas, FO, alvoN(e, KC)); resolveTudo(e, loga((p: any) => p.tipo.startsWith('aMenosQue') ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1)); return e; };
  ok(noCampo(cen(3), 0).includes(KC), 'sem mana para pagar: anulada'); ok(!noCampo(cen(7), 0).includes(KC), 'pagando {4} resolve');
});

const ZO = 'Zuran Orb';
prova('Zuran Orb', '{0}; sacrifique um terreno: ganhe 2 de vida (quantas vezes quiser)', () => {
  const s = cena({ campo: [[0, ZO], [1, FO]], mao: [A] }); igual(ativas(s, ZO), 0, 'terreno do oponente não');
  const e = cena({ mao: [[0, ZO], A] }); joga(e, ZO); ok(objN(e, 0, ZO), 'custa {0}'); e.por(0, FO); e.por(0, IS); limpa(e);
  meu(e, ZO, escolhe(e, FO)); igual(vida(e, 0), 42); ok(cemit(e).includes(FO)); meu(e, ZO, escolhe(e, IS)); igual(vida(e, 0), 44); ok(!objN(e, 0, ZO).virada, 'não vira');
});
