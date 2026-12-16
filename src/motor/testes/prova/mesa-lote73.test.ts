// src/motor/testes/prova/mesa-lote73.test.ts — T69 lote 73: 24 cartas da lista fixa do FARSEER (de Ornithopter a Blightstep Pathway).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Cada carta testada em tudo o que o Oracle diz.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha } from './ajuda';
const LOG = process.env.LOG73;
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

prova('Ornithopter', '{0}: criatura artefato 0/2 com voar; só voar/alcance bloqueiam', () => {
  const X = 'Ornithopter';
  const e = cena({ mao: [[0, X]] }); joga(e, X); const o = objN(e, 0, X); igual(pt(e, o), [0, 2]); ok(kw(e, o, 'voar'));
  const d = M.dadoDe(e, o); ok(d.tipos.includes('Artifact') && d.tipos.includes('Creature') && d.sub.includes('Thopter') && !d.cores);
  const b = cena({ campo: [[0, X], [1, GB], [1, 'Serra Angel'], [1, 'Giant Spider']], mao: [[0, 'Sol Ring']] }); igual(voadorSoPorVoador(b, X), ['Giant Spider', 'Serra Angel']);
});

prova('The Soul Stone', 'indestrutível; {T}: {B}', () => {
  const X = 'The Soul Stone';
  const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); ok(kw(e, o, 'indestrutivel')); igual(cores(manaDe(e, X)), 'B');
  oponenteConjura(e, 'Beast Within', 3, FO, alvoN(e, X)); resolveTudo(e); ok(noCampo(e, 0).includes(X), 'destruir não tira');
});
prova('The Soul Stone', '{6}{B}, {T}, exile criatura: aproveitar; depois, na minha manutenção, volta criatura do cemitério', () => {
  const X = 'The Soul Stone';
  const e = cena({ campo: [[0, X], [0, GB], ...Array(7).fill([0, SW])], mao: [A] }); noCemit(e, HG);
  igual(ativas(e, X), 1, 'oferece aproveitar'); meu(e, X, alvoN(e, GB)); ok(exil(e).includes(GB), 'exilou como custo');
  proximoMeu(e, alvoN(e, HG)); ok(noCampo(e, 0).includes(HG), 'voltou do cemitério');
  const n = cena({ campo: [[0, X]], mao: [A] }); noCemit(n, HG); proximoMeu(n); ok(cemit(n).includes(HG), 'sem aproveitar, ∞ não vale');
  const s0 = cena({ campo: [[0, X], ...Array(7).fill([0, SW])], mao: [A] }); igual(ativas(s0, X), 0, 'sem criatura para exilar não');
  const so = cena({ campo: [[0, X], [0, GB], ...Array(7).fill([0, SW])], mao: [A] }); noCemit(so, SR); noCemit(so, HG, 1); meu(so, X, alvoN(so, GB)); proximoMeu(so); ok(cemit(so).includes(SR) && cemit(so, 1).includes(HG), 'só criatura do meu cemitério');
});

prova('Ranger-Captain of Eos', '3/3; ao entrar pode buscar criatura de VM ≤ 1 para a mão', () => {
  const X = 'Ranger-Captain of Eos';
  const e = cena({ campo: [[0, PL], [0, PL], [0, PL]], mao: [[0, X], A] }); noGrim(e, GB); noGrim(e, LE); noGrim(e, SR);
  const vistas: string[] = []; joga(e, X, (p: any) => { if (p.tipo !== 'acao') vistas.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return escolhe(e, LE)(p); });
  igual(pt(e, objN(e, 0, X)), [3, 3]); ok(naMaoTem(e, LE), 'elfo na mão'); ok(!vistas.includes(GB) && !vistas.includes(SR), 'VM 2 e não-criatura não: ' + vistas);
  const n = cena({ campo: [[0, PL], [0, PL], [0, PL]], mao: [[0, X], A] }); noGrim(n, LE); const g = grim(n); joga(n, X, ou(sim(false), (p: any) => p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto' || o.a === 'nao') : -1)); ok(!naMaoTem(n, LE), 'pode não buscar'); igual(grim(n), g);
});
prova('Ranger-Captain of Eos', 'sacrifício: oponentes não conjuram mágica não-criatura neste turno (criatura pode; eu posso; acaba no fim do turno)', () => {
  const X = 'Ranger-Captain of Eos';
  const cenaC = () => cena({ campo: [[0, X], [0, MT], [1, MT], [1, FO], [1, FO]], mao: [[0, LB], [1, LB], [1, GB], A] });
  const e = cenaC(); meu(e, X); ok(cemit(e).includes(X), 'sacrificado'); ok(conjuraveis(e).includes(LB), 'eu posso');
  e.turno.ativo = 1; e.turno.feito = false; const op = minhaVezDe(e, 1); ok(!op.includes(LB), 'oponente não conjura Bolt: ' + op); ok(op.includes(GB), 'mas conjura criatura: ' + op);
  const d = cenaC(); meu(d, X); andaAte(d, 'manutencao'); andaAte(d, 'principal1'); igual(d.turno.ativo, 1); ok(minhaVezDe(d, 1).includes(LB), 'no turno seguinte volta a poder');
});

prova('Return to Nature', 'escolha um: destruir artefato / destruir encantamento / exilar carta de um cemitério', () => {
  const X = 'Return to Nature';
  const base = () => { const e = cena({ campo: [[0, FO], [0, FO], [1, SR], [1, 'Mind Stone'], [1, 'Phyrexian Arena'], [1, 'Intangible Virtue'], [1, GB]], mao: [[0, X], A] }); noCemit(e, HG, 1); noCemit(e, DV, 0); return e; };
  const a = base(); const va: string[] = []; joga(a, X, ou(modo(0), nomesAlvo(a, va), alvoN(a, SR))); ok(cemit(a, 1).includes(SR), 'destruiu artefato'); ok(va.includes(SR) && !va.includes(GB) && !va.includes('Phyrexian Arena'), 'só artefato: ' + va);
  const b = base(); const vb: string[] = []; joga(b, X, ou(modo(1), nomesAlvo(b, vb), alvoN(b, 'Phyrexian Arena'))); ok(cemit(b, 1).includes('Phyrexian Arena'), 'destruiu encantamento'); ok(!vb.includes(SR) && !vb.includes(GB), 'só encantamento: ' + vb);
  const c = base(); const vc: string[] = []; joga(c, X, ou(modo(2), nomesAlvo(c, vc), alvoN(c, HG))); ok(exil(c, 1).includes(HG), 'exilou do cemitério do oponente'); ok(vc.includes(DV), 'qualquer cemitério: ' + vc);
});

const rit = (x: number, extra: any[] = []) => cena({ campo: [...Array(2 + x).fill([0, FO]), ...extra], mao: [[0, "Nature's Rhythm"], A] });
const maiorX = (p: any) => p.tipo === 'x' ? p.ops.reduce((m: number, o: any, i: number) => (o.x ?? o.v ?? o.n) > (p.ops[m].x ?? p.ops[m].v ?? p.ops[m].n) ? i : m, 0) : -1;
prova("Nature's Rhythm", '{X}{G}{G} feitiço: busca criatura de VM ≤ X direto para o campo', () => {
  const X = "Nature's Rhythm";
  const e = rit(2); noGrim(e, HG); noGrim(e, SR); noGrim(e, GB); const vistas: string[] = [];
  joga(e, X, ou(maiorX, (p: any) => { if (p.tipo !== 'acao' && p.tipo !== 'x') vistas.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return escolhe(e, GB)(p); }));
  ok(noCampo(e, 0).includes(GB), 'Urso no campo'); ok(!vistas.includes(HG) && !vistas.includes(SR), 'VM 4 e artefato não: ' + vistas); ok(cemit(e).includes(X));
});
prova("Nature's Rhythm", 'harmonizar: do cemitério por {X}{G}{G}{G}{G}, virando criatura para reduzir o genérico; depois exila', () => {
  const X = "Nature's Rhythm";
  const e = cena({ campo: [...Array(4).fill([0, FO]), [0, GB]], mao: [A] }); noCemit(e, X); noGrim(e, GB);
  ok(conjuraveis(e).includes(X), 'conjurável do cemitério'); joga(e, X, ou(maiorX, escolhe(e, GB)));
  igual(noCampo(e, 0).filter((n: string) => n === GB).length, 2, 'buscou com X = 2 (poder do Urso)'); ok(exil(e).includes(X), 'exilada');
  const p = cena({ campo: Array(3).fill([0, FO]), mao: [A] }); noCemit(p, X); ok(!conjuraveis(p).includes(X), 'três Florestas não pagam {G}{G}{G}{G} nem com X = 0');
  const o = cena({ campo: [...Array(6).fill([0, FO]), [0, HG]], mao: [A] }); noCemit(o, X); oponenteConjura(o, DV, 4); ok(!o.perg.ops.some((q: any) => q.a === 'conjurar' && o.objs[q.id].n === X), 'só na hora de feitiço');
});

const caminho = (X: string, tras: string, c1: string, c2: string) => () => {
  const f = cena({ mao: [[0, X], A] }); terreno(f, X); let o = objN(f, 0, X); ok(o && !o.virada, 'frente entra desvirada'); igual(cores(manaDe(f, X)), c1);
  const t = cena({ mao: [[0, X], [0, FO], A] }); face(t, X); o = t.objs[t.campo.find((i: number) => t.objs[i].ctrl === 0)!]; ok(!o.virada, 'verso entra desvirado'); igual(M.dadoDe(t, o).n ?? o.n, tras, 'nome do verso'); igual(cores(pacotes(t, o)), c2);
  igual(noCampo(t, 0).length, 1); ok(!ofertas(t, 'terreno').length, 'é um terreno só por turno');
};
prova('Clearwater Pathway', 'frente {T}: {U}; verso Murkwater {T}: {B}; só uma face', caminho('Clearwater Pathway', 'Murkwater Pathway', 'U', 'B'));
prova('Blightstep Pathway', 'frente {T}: {B}; verso Searstep {T}: {R}; só uma face', caminho('Blightstep Pathway', 'Searstep Pathway', 'B', 'R'));

prova('Ayara, First of Locthwain', 'ela ou outra criatura preta minha entra: cada oponente perde 1, ganho 1', () => {
  const X = 'Ayara, First of Locthwain';
  const e = cena({ jogs: 3, campo: [[0, SW], [0, SW], [0, SW]], mao: [[0, X], A] }); joga(e, X); igual(pt(e, objN(e, 0, X)), [2, 3]);
  igual([vida(e, 0), vida(e, 1), vida(e, 2)], [41, 39, 39], 'a própria');
  entra(e, 'Vampire Nighthawk'); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [42, 38, 38], 'outra preta');
  entra(e, GB); entra(e, 'Vampire Nighthawk', 1); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [42, 38, 38], 'verde e de oponente não');
});
prova('Ayara, First of Locthwain', '{T}, sacrifique OUTRA criatura preta: compre uma carta', () => {
  const X = 'Ayara, First of Locthwain'; const V = 'Vampire Nighthawk';
  const so = cena({ campo: [[0, X], [0, GB]], mao: [A] }); so.turno.n = 3; igual(ativas(so, X), 0, 'nem ela mesma nem a verde');
  const e = cena({ campo: [[0, X], [0, V], [0, GB]], mao: [A] }); e.turno.n = 3; const m = mao(e); meu(e, X, escolhe(e, V));
  ok(cemit(e).includes(V), 'sacrificou a preta'); igual(mao(e), m + 1); ok(objN(e, 0, X).virada); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(X));
});

prova('Sky Diamond', 'entra virado; {T}: {U}', () => {
  const X = 'Sky Diamond';
  const e = cena({ campo: [[0, W], [0, W]], mao: [[0, X], A] }); joga(e, X); ok(objN(e, 0, X).virada, 'entra virado');
  const d = cena({ campo: [[0, X]], mao: [A] }); igual(cores(manaDe(d, X)), 'U'); igual(total(manaDe(d, X), 'U'), 1);
});

prova('High Fae Trickster', 'lampejo, voar 4/2; conjuro mágicas como se tivessem lampejo', () => {
  const X = 'High Fae Trickster';
  const f = cena({ campo: Array(4).fill([0, IS]), mao: [[0, X]] }); const v = oponenteConjura(f, DV, 4); void v; ok(naVez(f, X), 'lampejo no turno do oponente');
  const e = cena({ campo: [[0, X], [0, FO], [0, FO], [0, FO]], mao: [[0, GB], [0, "Nature's Lore"]] }); oponenteConjura(e, DV, 4); ok(naVez(e, GB), 'criatura no turno do oponente'); ok(naVez(e, "Nature's Lore"), 'feitiço também');
  const s = cena({ campo: [[0, FO], [0, FO], [0, FO]], mao: [[0, GB], [0, LE]] }); oponenteConjura(s, DV, 4); ok(!naVez(s, GB) && !naVez(s, LE), 'sem a fada não');
  const o = cena({ campo: [[0, X]], mao: [A] }); ok(kw(o, objN(o, 0, X), 'voar') && kw(o, objN(o, 0, X), 'lampejo')); igual(pt(o, objN(o, 0, X)), [4, 2]);
  const p = cena({ campo: [[0, X], [1, FO], [1, FO]], mao: [[1, GB], A] }); ok(!minhaVezDe(p, 1).includes(GB), 'o oponente não ganha lampejo');
});

prova('Enduring Curiosity', 'lampejo; cada criatura minha que causa dano de combate a jogador: compro', () => {
  const X = 'Enduring Curiosity';
  const f = cena({ campo: Array(4).fill([0, IS]), mao: [[0, X]] }); oponenteConjura(f, DV, 4); ok(naVez(f, X), 'lampejo');
  const e = cena({ campo: [[0, X], [0, HG], [0, GB]], mao: [[0, 'Sol Ring']] }); igual(pt(e, objN(e, 0, X)), [4, 3]); const m = mao(e);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(vida(e, 1), 35); igual(mao(e), m + 2, 'uma por criatura');
  const b = cena({ campo: [[0, X], [0, GB], [1, 'Hill Giant']], mao: [[0, 'Sol Ring']] }); const mb = mao(b); ataca(b, GB, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(mao(b), mb, 'dano em criatura não');
});
prova('Enduring Curiosity', 'morre sendo criatura: volta como encantamento (não é criatura); morrendo de novo, fica no cemitério', () => {
  const X = 'Enduring Curiosity';
  const e = cena({ campo: [[0, X], [0, GB]], mao: [A] }); morre(e, objN(e, 0, X)); const v = objN(e, 0, X); ok(v, 'voltou'); const d = M.dadoDe(e, v); ok(d.tipos.includes('Enchantment') && !d.tipos.includes('Creature'), 'só encantamento: ' + d.tipos);
  const m = mao(e); ataca(e, GB); igual(mao(e), m + 1, 'o gatilho continua'); morre(e, objN(e, 0, X)); ok(!noCampo(e, 0).includes(X), 'não volta'); ok(cemit(e).includes(X));
});

const TO = "Urza's Tower", MI = "Urza's Mine", PP = "Urza's Power Plant";
prova("Urza's Tower", '{C}; com Mine e Power-Plant minhas, {C}{C}{C}', () => {
  igual(prod([TO], TO), 1); igual(prod([TO, MI], TO), 1, 'só Mine'); igual(prod([TO, PP], TO), 1, 'só Plant'); igual(prod([TO, MI, PP], TO), 3);
  const o = cena({ campo: [[0, TO], [1, MI], [1, PP]], mao: [A] }); igual(total(manaDe(o, TO), 'C'), 1, 'as do oponente não contam');
  const c = (campo: string[]) => podeConjurar(cena({ campo: campo.map(x => [0, x]), mao: [[0, 'Forsaken Monument'], A] }), 'Forsaken Monument');
  ok(c([TO, MI, PP]), '3+2+2 = 7 paga 5'); ok(!c([TO, MI, W]), 'sem o trio são 3');
});
prova("Urza's Mine", '{C}; com Power-Plant e Tower, {C}{C}', () => {
  igual(prod([MI], MI), 1); igual(prod([MI, PP], MI), 1); igual(prod([MI, TO], MI), 1); igual(prod([MI, PP, TO], MI), 2);
  const o = cena({ campo: [[0, MI], [1, TO], [1, PP]], mao: [A] }); igual(total(manaDe(o, MI), 'C'), 1);
});
prova("Urza's Power Plant", '{C}; com Mine e Tower, {C}{C}', () => {
  igual(prod([PP], PP), 1); igual(prod([PP, MI], PP), 1); igual(prod([PP, TO], PP), 1); igual(prod([PP, MI, TO], PP), 2);
  const o = cena({ campo: [[0, PP], [1, TO], [1, MI]], mao: [A] }); igual(total(manaDe(o, PP), 'C'), 1);
});

const YA = 'Yawgmoth, Thran Physician';
prova('Yawgmoth, Thran Physician', 'pague 1 de vida, sacrifique outra criatura: -1/-1 em até uma criatura e compre', () => {
  const so = cena({ campo: [[0, YA]], mao: [A] }); igual(ativas(so, YA), 0, 'não sacrifica a si');
  const e = cena({ campo: [[0, YA], [0, GB], [1, HG]], mao: [A] }); const m = mao(e); meu(e, YA, ou(alvoN(e, HG), escolhe(e, GB)));
  ok(cemit(e).includes(GB)); igual(vida(e, 0), 39); igual(marc(objN(e, 1, HG), '-1/-1'), 1); igual(pt(e, objN(e, 1, HG)), [2, 2]); igual(mao(e), m + 1);
  const z = cena({ campo: [[0, YA], [0, GB], [1, HG]], mao: [A] }); const mz = mao(z); meu(z, YA, ou((p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === undefined && o.jog === undefined) : -1, escolhe(z, GB))); igual(mao(z), mz + 1, 'zero alvos ainda compra'); igual(marc(objN(z, 1, HG), '-1/-1'), 0);
});
prova('Yawgmoth, Thran Physician', '{B}{B}, descarte uma carta: proliferar (permanentes e jogadores)', () => {
  const e = cena({ campo: [[0, YA], [0, SW], [0, SW], [0, GB]], mao: [[0, DV]] }); objN(e, 0, GB).marc = { '+1/+1': 1 } as any; (e.jogs[1] as any).veneno = 2; limpa(e);
  meu(e, YA, (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((o: any) => o.a !== 'pronto' && !o.marcado) : -1, ativas(e, YA) - 1);
  ok(cemit(e).includes(DV), 'descartou'); igual(marc(objN(e, 0, GB)), 2); igual((e.jogs[1] as any).veneno, 3, 'veneno do oponente');
});
prova('Yawgmoth, Thran Physician', '2/4, proteção contra Humanos: não é bloqueado por Humano', () => {
  const e = cena({ campo: [[0, YA], [1, 'Mother of Runes'], [1, GB]], mao: [[0, 'Sol Ring']] }); igual(pt(e, objN(e, 0, YA)), [2, 4]); igual(bloqueadores(e, YA), [GB]);
});
prova('Yawgmoth, Thran Physician', 'proteção contra Humanos: o dano de criatura Humana é prevenido', () => {
  const e = cena({ campo: [[0, YA], [1, 'Mother of Runes']], mao: [A] }); e.turno.ativo = 1; e.turno.n = 3; let bloqueou = false;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'atacar') { const k = p.ops.findIndex((o: any) => o.a === 'atacar' && o.jog === 0); return k >= 0 && !bloqueou ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } if (p.tipo === 'bloquear') { const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === YA); if (k >= 0 && !bloqueou) { bloqueou = true; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  ok(bloqueou, 'bloqueei a Humana'); const y: any = objN(e, 0, YA); ok(y, 'vivo'); igual(y.dano || 0, 0, 'sem dano'); ok(!noCampo(e, 1).includes('Mother of Runes'), 'a Humana morreu');
});

const SU = 'Sunken Ruins';
prova('Sunken Ruins', '{T}: {C}; {U/B},{T}: {U}{U}, {U}{B} ou {B}{B}', () => {
  const s = cena({ campo: [[0, SU]], mao: [A] }); igual(total(manaDe(s, SU), 'C'), 1); 
  const c = (terras: string[], n: string) => podeConjurar(cena({ campo: terras.map(t => [0, t]), mao: [[0, n], A] }), n);
  ok(c([SU, IS], 'Baleful Strix'), '{U}{B} pagando com U'); ok(c([SU, SW], 'Baleful Strix'), '{U}{B} pagando com B'); ok(!c([SU, W], 'Baleful Strix'), 'incolor não paga o filtro');
  ok(c([SU, SW, W, W], 'Enduring Curiosity'), '{U}{U} de um Swamp'); ok(c([SU, IS], 'Sign in Blood'), '{B}{B} de uma Island'); ok(!c([SU, MT], 'Sign in Blood'), 'R não paga {U/B}');
});

const EV = 'Evendo, Waking Haven';
prova('Evendo, Waking Haven', 'entra virado; {T}: {G}; estacionar (só na velocidade de feitiço) põe carga = poder; com 12+, {G},{T}: {G} por criatura', () => {
  const t = cena({ mao: [[0, EV], A] }); terreno(t, EV); ok(objN(t, 0, EV).virada, 'entra virado');
  const e = cena({ campo: [[0, EV], [0, DM], [0, HG]], mao: [A] }); igual(cores(manaDe(e, EV)), 'G'); igual(total(manaDe(e, EV), 'G'), 1);
  meu(e, EV, escolhe(e, DM)); igual(marc(objN(e, 0, EV), 'charge'), 6, 'poder do Dreadmaw'); ok(objN(e, 0, DM).virada); ok(!objN(e, 0, EV).virada, 'o terreno não vira'); ok(total(manaDe(e, EV), 'G') === 1, 'abaixo de 12 só {G}');
  const s = cena({ campo: [[0, EV], [0, HG]], mao: [A] }); oponenteConjura(s, DV, 4); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === EV), 'estacionar não é em velocidade de instantânea');
  const doze = (terra: string) => { const d = cena({ campo: [[0, EV], [0, GB], [0, HG], ...Array(4).fill([0, 'Serra Angel']), ...(terra ? [[0, terra]] : [])], mao: [[0, DM], A] }); objN(d, 0, EV).marc = { charge: 12 } as any; limpa(d); return d; };
  ok(podeConjurar(doze(FO), DM) === true, 'Forest paga o {G}: 6 criaturas = seis {G}, dá o Dreadmaw de 6');
  ok(!podeConjurar(doze(''), DM), 'sem {G} para ativar não há bônus');
});

const LS = 'Ledger Shredder';
prova('Ledger Shredder', '1/3 voar; segunda mágica de um jogador no turno: conspira (compra, descarta; não-terreno = +1/+1)', () => {
  const e = cena({ campo: [[0, LS]], mao: [[0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Ornithopter'], [0, HG]] }); const o = objN(e, 0, LS); igual(pt(e, o), [1, 3]); ok(kw(e, o, 'voar'));
  const g = grim(e); joga(e, 'Ornithopter'); igual(grim(e), g, '1ª não'); joga(e, 'Ornithopter', escolhe(e, HG)); igual(grim(e), g - 1, '2ª compra'); ok(cemit(e).includes(HG), 'descartou'); igual(marc(o), 1);
  joga(e, 'Ornithopter'); igual(grim(e), g - 1, '3ª não');
  const t = cena({ campo: [[0, LS]], mao: [A, A] }); joga(t, 'Ornithopter'); joga(t, 'Ornithopter', escolhe(t, W)); ok(cemit(t).includes(W), 'descartou terreno'); igual(marc(objN(t, 0, LS)), 0, 'terreno não dá marcador');
});
prova('Ledger Shredder', 'vale para o oponente também', () => {
  const e = cena({ campo: [[0, LS]], mao: [A] }); const o = objN(e, 0, LS); const g = grim(e); const g1 = grim(e, 1); e.por(1, LB, { zona: 'mao' });
  oponenteConjura(e, LB, 3, MT, alvoJ(0)); for (let k = 0; e.pilha.length && k < 10; k++) respE(e, (x: any) => x.a === 'passar'); igual(grim(e), g, '1ª dele não');
  for (let k = 0; e.perg && e.perg.j !== 1 && k < 4; k++) respE(e, (x: any) => x.a === 'passar'); respE(e, (x: any) => x.a === 'conjurar' && e.objs[x.id].n === LB); resolveTudo(e, loga(alvoJ(0)));
  igual(e.turno.ativo, 1, 'ainda no turno dele'); igual(grim(e), g - 1, 'eu comprei'); igual(grim(e, 1), g1, 'ele não'); ok(cemit(e).length === 1, 'eu descartei'); igual(marc(o), 0, 'descartei Wastes');
});

const CB = 'Cankerbloom';
prova('Cankerbloom', '{1}, sacrifique: destruir artefato / destruir encantamento / proliferar', () => {
  const base = () => cena({ campo: [[0, CB], [0, W], [0, GB], [1, SR], [1, 'Mind Stone'], [1, 'Phyrexian Arena'], [1, 'Intangible Virtue'], [1, HG]], mao: [A] });
  const a = base(); igual(pt(a, objN(a, 0, CB)), [3, 2]); const va: string[] = []; meu(a, CB, ou(modo(0), nomesAlvo(a, va), alvoN(a, SR))); ok(cemit(a).includes(CB)); ok(cemit(a, 1).includes(SR)); ok(va.includes(SR) && !va.includes(HG) && !va.includes('Phyrexian Arena'), 'só artefato: ' + va);
  const b = base(); const vb: string[] = []; meu(b, CB, ou(modo(1), nomesAlvo(b, vb), alvoN(b, 'Phyrexian Arena'))); ok(cemit(b, 1).includes('Phyrexian Arena')); ok(vb.includes('Intangible Virtue') && !vb.includes(SR) && !vb.includes(HG), 'só encantamento: ' + vb);
  const c = base(); objN(c, 0, GB).marc = { '+1/+1': 1 } as any; limpa(c); meu(c, CB, ou(modo(2), (p: any) => p.tipo === 'proliferar' ? p.ops.findIndex((o: any) => o.a !== 'pronto' && !o.marcado) : -1)); igual(marc(objN(c, 0, GB)), 2);
  const s = cena({ campo: [[0, CB]], mao: [A] }); igual(ativas(s, CB), 0, 'sem {1} não');
  const i = cena({ campo: [[0, CB], [0, W]], mao: [A] }); oponenteConjura(i, DV, 4); ok(i.perg.ops.some((o: any) => o.a === 'ativar' && i.objs[o.id].n === CB), 'em velocidade de instantânea');
});

const MG = 'The Mycosynth Gardens';
prova('The Mycosynth Gardens', '{T}: {C}; {1},{T}: uma mana de qualquer cor', () => {
  const s = cena({ campo: [[0, MG]], mao: [A] }); igual(total(manaDe(s, MG), 'C'), 1);
  const c = (terras: string[], n: string) => podeConjurar(cena({ campo: terras.map(t => [0, t]), mao: [[0, n], A] }), n);
  for (const n of [LE, 'Sol Ring']) ok(c([MG, W], n), n); ok(c([MG, W], 'Mother of Runes'), '{W}'); ok(!c([MG], LE), 'sem o {1} não faz cor');
});
prova('The Mycosynth Gardens', '(copiar) {X},{T}: vira cópia de artefato meu não-ficha de VM X', () => {
  const e = cena({ campo: [[0, MG], [0, W], [0, SR]], mao: [A] }); igual(ativas(e, MG), 1, 'oferece copiar'); meu(e, MG, ou(maiorX, alvoN(e, SR)));
  igual(e.campo.filter((id: number) => M.dadoDe(e, e.objs[id]).n === SR).length, 2, 'virou cópia do Sol Ring (o nome efetivo, camada 1)');
  const mg = e.objs[e.campo.find((id: number) => e.objs[id].n === MG)!]; ok(M.temTipo(e, mg, 'Artifact') && !M.temTipo(e, mg, 'Land'), 'é artefato e deixou de ser terreno');
});

const FM = 'Forsaken Monument';
prova('Forsaken Monument', 'criaturas incolores minhas +2/+2; virar permanente por {C} dá {C} a mais; mágica incolor: ganho 2', () => {
  const e = cena({ campo: [[0, FM], [0, 'Ornithopter'], [0, GB], [1, 'Ornithopter']], mao: [A] }); igual(pt(e, objN(e, 0, 'Ornithopter')), [2, 4]); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(pt(e, objN(e, 1, 'Ornithopter')), [0, 2]);
  const c = (campo: string[], n: string) => podeConjurar(cena({ campo: campo.map(t => [0, t]), mao: [[0, n], A] }), n);
  ok(c([FM, W], 'Mind Stone'), 'Wastes dá {C}{C}'); ok(!c([W], 'Mind Stone'), 'sem o monumento não'); ok(!c([FM, FO], 'Mind Stone'), '{G} não ganha bônus');
  const s = cena({ campo: [[0, FM], [0, W], [0, FO], [0, FO]], mao: [[0, 'Mind Stone'], [0, GB]] }); joga(s, 'Mind Stone'); igual(vida(s, 0), 42, 'artefato incolor'); joga(s, GB); igual(vida(s, 0), 42, 'colorida não');
  const o = cena({ campo: [[0, FM]], mao: [A] }); oponenteConjura(o, 'Ornithopter', 0); resolveTudo(o); igual(vida(o, 0), 40, 'do oponente não');
});

const RS = 'Radiant Summit';
prova('Radiant Summit', 'Mountain Plains; {R} ou {W}; entra virado se não controlo 2+ básicos', () => {
  const joga2 = (campo: string[]) => { const e = cena({ campo: campo.map(t => [0, t]), mao: [[0, RS], A] }); terreno(e, RS); return e; };
  ok(objN(joga2([]), 0, RS).virada); ok(objN(joga2([MT]), 0, RS).virada, 'um básico'); ok(!objN(joga2([MT, FO]), 0, RS).virada, 'dois básicos'); ok(objN(joga2([SU, MG]), 0, RS).virada, 'não-básicos não contam');
  const op = cena({ campo: [[1, MT], [1, MT]], mao: [[0, RS], A] }); terreno(op, RS); ok(objN(op, 0, RS).virada, 'os do oponente não');
  const e = cena({ campo: [[0, RS]], mao: [A] }); igual(cores(manaDe(e, RS)), 'WR'); const d = M.dadoDe(e, objN(e, 0, RS)); ok(d.sub.includes('Mountain') && d.sub.includes('Plains'));
});

const LF = 'Lotus Field';
prova('Lotus Field', 'antimagia; entra virado; ao entrar sacrifico dois terrenos; {T}: três manas de uma mesma cor', () => {
  const e = cena({ campo: [[0, FO], [0, MT], [0, IS]], mao: [[0, LF], A] }); terreno(e, LF, escolhe(e, FO, MT)); const o = objN(e, 0, LF); ok(o && o.virada, 'entra virado'); ok(kw(e, o, 'antimagia'));
  igual(noCampo(e, 0).length, 2, 'sobrou o Field e um: ' + noCampo(e, 0)); igual(cemit(e).length, 2);
  const um = cena({ campo: [[0, FO]], mao: [[0, LF], A] }); terreno(um, LF); igual(noCampo(um, 0), [], 'com um só, sacrifica os dois');
  const m = cena({ campo: [[0, LF]], mao: [A] }); const ps = manaDe(m, LF); for (const c of 'WUBRG') ok(ps.some((p: any) => p[c] === 3), '3 ' + c); ok(ps.every((p: any) => 'WUBRG'.split('').filter(c => p[c]).length === 1), 'uma cor só: ' + JSON.stringify(ps));
  const h = cena({ campo: [[0, LF], [0, GB]], mao: [A] }); const al: string[] = []; oponenteConjura(h, 'Beast Within', 3, FO, ou(nomesAlvo(h, al), alvoN(h, GB))); ok(al.includes(GB) && !al.includes(LF), 'oponente não mira: ' + al);
});

const WC = "Witch's Cottage";
prova("Witch's Cottage", 'Swamp: {B}; entra virado sem 3 outros Swamps; desvirado, posso pôr criatura do meu cemitério no topo', () => {
  const joga3 = (n: number, f = (_e: any) => (p: any) => -1) => { const e = cena({ campo: Array(n).fill([0, SW]), mao: [[0, WC], A] }); noCemit(e, HG); noCemit(e, SR); noCemit(e, GB, 1); terreno(e, WC, f(e)); return e; };
  const v: string[] = []; const a = joga3(2, e => nomesAlvo(e, v)); ok(objN(a, 0, WC).virada, 'dois não bastam'); ok(cemit(a).includes(HG), 'virado não dispara');
  const va: string[] = []; const b = joga3(3, e => ou(sim(true), nomesAlvo(e, va), alvoN(e, HG))); ok(!objN(b, 0, WC).virada, 'entra desvirado'); igual(topo(b), HG, 'no topo'); ok(!va.includes(SR) && !va.includes(GB), 'só criatura do meu: ' + va);
  const c = joga3(3, () => sim(false)); ok(cemit(c).includes(HG), 'posso não');
  const d = cena({ campo: [[0, WC]], mao: [A] }); igual(cores(manaDe(d, WC)), 'B'); ok(M.dadoDe(d, objN(d, 0, WC)).sub.includes('Swamp'));
});
