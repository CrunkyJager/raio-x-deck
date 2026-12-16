// src/motor/testes/prova/mesa-lote76.test.ts — T69 lote 76: lista fixa do FARSEER (Spell Pierce e Wastewood Verge já estão no lote 75).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha } from './ajuda';
const LOG = process.env.LOG76;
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
const tes = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Treasure')).length;
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const nada = (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => ['nenhum', 'pronto', 'nao', 'naoPagar'].includes(o.a)) : -1;
const atacaTodos = (e: any, ns: string[], f = (_p: any) => -1, jog = 1) => { ate(e, 'atacar'); for (const n of ns) atacaCom(e, objN(e, 0, n), { jog }); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
const oferece = (e: any, n: string) => ativas(e, n) > 0;

prova('Essence Flux', 'exila criatura minha e devolve (nova: entra de novo, sem marcadores); Espírito ganha +1/+1', () => {
  const c = (n: string) => cena({ campo: [[0, IS], [0, n], [1, HG]], mao: [[0, 'Essence Flux'], A] });
  const e = c('Elvish Visionary'); objN(e, 0, 'Elvish Visionary').marc = { '+1/+1': 2 } as any; limpa(e); const g = grim(e); const al: string[] = []; joga(e, 'Essence Flux', ou(nomesAlvo(e, al), alvoN(e, 'Elvish Visionary')));
  igual(grim(e), g - 1, 'entrou de novo'); igual(marc(objN(e, 0, 'Elvish Visionary')), 0, 'não é Espírito'); ok(!al.includes(HG), 'só minha: ' + al);
  const s = c('Selfless Spirit'); joga(s, 'Essence Flux'); igual(marc(objN(s, 0, 'Selfless Spirit')), 1, 'Espírito');
});

const DM_ = 'Desolate Mire';
prova('Desolate Mire', '{1},{T}: {W}{B}; sozinha não faz mana', () => {
  const s = cena({ campo: [[0, DM_]], mao: [A] }); igual(total(manaDe(s, DM_), 'W') + total(manaDe(s, DM_), 'B') + total(manaDe(s, DM_), 'C'), 0, 'sem {1} nada');
  const c = (terras: string[], n: string) => podeConjurar(cena({ campo: terras.map(t => [0, t]), mao: [[0, n], A] }), n);
  ok(c([DM_, W], 'Vindicate') === false, '{1}{W}{B} pede três'); ok(c([DM_, W, W], 'Vindicate'), 'Wastes paga o {1}: W e B'); ok(!c([DM_, W], 'Sign in Blood'), 'um {B} só: não paga {B}{B}');
});

prova('Serum Visions', 'compre uma carta e depois vidência 2', () => {
  const e = cena({ campo: [[0, IS]], mao: [[0, 'Serum Visions'], A] }); noGrim(e, SR); noGrim(e, HG); noGrim(e, GB); const g = grim(e); const vistas: string[] = [];
  joga(e, 'Serum Visions', (p: any) => { if (p.tipo === 'acao') return -1; const k = p.ops.findIndex((o: any) => o.a === 'fundo'); vistas.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return k >= 0 ? k : -1; });
  ok(naMaoTem(e, GB), 'comprou o topo antes'); ok(vistas.includes(HG) && vistas.includes(SR), 'olhou as duas seguintes: ' + vistas); igual(grim(e), g - 1); igual(topo(e), W, 'as duas foram para o fundo');
});

const BU = 'Burgeoning';
const terraDoOp = (e: any, f = (_p: any) => -1) => { e.por(1, MT, { zona: 'mao' }); e.turno.ativo = 1; e.turno.feito = false; e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'terreno'); resolveTudo(e, loga(f)); };
prova('Burgeoning', 'oponente joga terreno: posso pôr um terreno da mão no campo', () => {
  const e = cena({ campo: [[0, BU]], mao: [[0, FO], [0, GB]] }); terraDoOp(e, ou(sim(true), escolhe(e, FO))); ok(noCampo(e, 0).includes(FO), 'Floresta no campo'); ok(!objN(e, 0, FO).virada); ok(naMaoTem(e, GB));
  const n = cena({ campo: [[0, BU]], mao: [[0, FO], A] }); terraDoOp(n, ou(sim(false), nada)); ok(!noCampo(n, 0).includes(FO), 'é "pode"');
  const m = cena({ campo: [[0, BU]], mao: [[0, FO], [0, IS], A] }); terreno(m, FO, ou(sim(true), escolhe(m, IS))); ok(!noCampo(m, 0).includes(IS), 'meu terreno não dispara');
});

const DA = 'Descent into Avernus';
prova('Descent into Avernus', 'minha manutenção: 2 marcadores; cada jogador cria X Tesouros e toma X de dano', () => {
  const e = cena({ campo: [[0, DA]], mao: [A] }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); igual([tes(e, 0), tes(e, 1), vida(e, 0), vida(e, 1)], [0, 0, 40, 40], 'na manutenção do oponente nada');
  meuTurno(e); igual(marc(objN(e, 0, DA), 'descent'), 2); igual([tes(e, 0), tes(e, 1), vida(e, 0), vida(e, 1)], [2, 2, 38, 38]);
  meuTurno(e); igual(marc(objN(e, 0, DA), 'descent'), 4); igual([tes(e, 0), tes(e, 1), vida(e, 0), vida(e, 1)], [6, 6, 34, 34], 'X = 4 na segunda');
});

prova('Murder', 'destrói a criatura alvo (qualquer controlador); indestrutível fica', () => {
  const c = () => cena({ campo: [[0, SW], [0, SW], [0, SW], [0, GB], [1, HG], [1, 'Darksteel Myr'], [1, SR]], mao: [[0, 'Murder'], A] });
  const e = c(); const al: string[] = []; joga(e, 'Murder', ou(nomesAlvo(e, al), alvoN(e, HG))); ok(cemit(e, 1).includes(HG)); ok(al.includes(GB) && !al.includes(SR), 'só criaturas: ' + al);
  const i = c(); joga(i, 'Murder', alvoN(i, 'Darksteel Myr')); ok(noCampo(i, 1).includes('Darksteel Myr'));
  const o = cena({ campo: [[0, SW], [0, SW], [0, SW], [1, HG]], mao: [[0, 'Murder']] }); oponenteConjura(o, DV, 4); ok(naVez(o, 'Murder'), 'instantânea');
});

const TP = 'Tainted Pact';
const pacto = () => { const e = cena({ campo: [[0, SW], [0, SW]], mao: [[0, TP], A] }); return e; };
prova('Tainted Pact', 'exila o topo; posso pô-lo na mão', () => {
  const e = pacto(); noGrim(e, HG); noGrim(e, GB); const g = grim(e); joga(e, TP, ou(sim(true), escolhe(e, GB))); ok(naMaoTem(e, GB)); igual(grim(e), g - 1); ok(!exil(e).includes(GB));
});
reprovada('Tainted Pact', 'recusando, repete até pegar uma ou repetir um nome', 'não oferece recusar: pega o topo direto (banco anota em falta)', () => {
  const e = pacto(); noGrim(e, HG); noGrim(e, GB); joga(e, TP, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1); ok(!naMaoTem(e, GB) && exil(e).includes(GB), 'recusei a primeira');
  const d = pacto(); const g = grim(d); joga(d, TP, sim(false)); igual(exil(d).filter((n: string) => n === W).length, 2, 'dois Wastes: para'); igual(grim(d), g - 2);
});

const RM = 'Reconnaissance Mission';
prova('Reconnaissance Mission', 'cada criatura minha que causa dano de combate a jogador: posso comprar; ciclar {2}', () => {
  const e = cena({ campo: [[0, RM], [0, GB], [0, HG]], mao: [A] }); const m = mao(e); atacaTodos(e, [GB, HG], sim(true)); igual(mao(e), m + 2);
  const n = cena({ campo: [[0, RM], [0, GB]], mao: [A] }); const mn = mao(n); atacaTodos(n, [GB], sim(false)); igual(mao(n), mn, 'é "pode"');
  const c = cena({ campo: [[0, W], [0, W]], mao: [[0, RM], A] }); const mc = mao(c); const g = grim(c); ciclar(c, RM); ok(cemit(c).includes(RM)); igual(mao(c), mc); igual(grim(c), g - 1);
});

const GH = 'Grim Hireling';
prova('Grim Hireling', '3/2; uma ou mais criaturas minhas causam dano de combate a um jogador: dois Tesouros', () => {
  const e = cena({ campo: [[0, GH], [0, GB], [0, HG]], mao: [A] }); igual(pt(e, objN(e, 0, GH)), [3, 2]); atacaTodos(e, [GB, HG]); igual(tes(e), 2, 'uma vez só para duas');
  const d = cena({ jogs: 3, campo: [[0, GH], [0, GB], [0, HG]], mao: [A] }); ate(d, 'atacar'); atacaCom(d, objN(d, 0, GB), { jog: 1 }); atacaCom(d, objN(d, 0, HG), { jog: 2 }); fecha(d, 'atacar'); andaAte(d, 'principal2'); igual(tes(d), 4, 'dois jogadores');
});
prova('Grim Hireling', '{B}, sacrifique X Tesouros: criatura -X/-X até o fim do turno, só como feitiço', () => {
  const c = () => { const e = cena({ campo: [[0, GH], ...Array(4).fill([0, MT]), [1, 'Serra Angel']], mao: [[0, 'Big Score'], [0, GB]] }); joga(e, 'Big Score', escolhe(e, GB)); return e; };
  const e = c(); igual(tes(e), 2); e.por(0, SW); limpa(e); meu(e, GH, ou(xis(2), alvoN(e, 'Serra Angel'))); igual(tes(e), 0, 'sacrificou os dois'); igual(pt(e, objN(e, 1, 'Serra Angel')), [2, 2]);
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 1, 'Serra Angel')), [4, 4], 'só até o fim do turno');
  const s = c(); s.por(0, SW); limpa(s); oponenteConjura(s, DV, 4); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === GH), 'só na hora de feitiço');
});

const BB = 'Bristly Bill, Spine Sower';
prova('Bristly Bill, Spine Sower', '2/2; terreno meu entra: marcador +1/+1 na criatura alvo', () => {
  const e = cena({ campo: [[0, BB], [1, HG]], mao: [[0, FO], A] }); igual(pt(e, objN(e, 0, BB)), [2, 2]); terreno(e, FO, alvoN(e, HG)); igual(marc(objN(e, 1, HG)), 1, 'qualquer criatura');
  entra(e, IS, 0, alvoN(e, BB)); igual(marc(objN(e, 0, BB)), 1, 'sem ser jogado também'); entra(e, IS, 1); igual(marc(objN(e, 0, BB)) + marc(objN(e, 1, HG)), 2, 'terreno do oponente não');
});
reprovada('Bristly Bill, Spine Sower', '{3}{G}{G}: dobra os marcadores +1/+1 de cada criatura minha', 'a habilidade não é oferecida (banco anota em falta)', () => {
  const e = cena({ campo: [[0, BB], [0, GB], ...Array(5).fill([0, FO])], mao: [A] }); objN(e, 0, GB).marc = { '+1/+1': 2 } as any; limpa(e); meu(e, BB); igual(marc(objN(e, 0, GB)), 4);
});

const TE = 'Throne of Eldraine';
const trono = () => { const e = cena({ campo: Array(5).fill([0, W]), mao: [[0, TE], A] }); joga(e, TE, (p: any) => p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.cor === 'G' || o.c === 'G' || o.v === 'G') : -1); e.turno.feito = false; for (const i of e.campo) e.objs[i].virada = false; limpa(e); return e; };
prova('Throne of Eldraine', 'escolhe cor; {T}: quatro manas da cor', () => {
  const e = trono(); igual(cores(manaDe(e, TE)), 'G'); igual(total(manaDe(e, TE), 'G'), 4);
});
reprovada('Throne of Eldraine', 'a mana só vale para mágicas monocoloridas da cor; {3},{T}: compre duas só com mana da cor', 'sem restrição: a mana paga mágica incolor, e a compra aceita mana de qualquer tipo (banco anota em falta)', () => {
  const e = trono(); e.por(0, 'Mind Stone', { zona: 'mao' }); for (const i of e.campo) if (e.objs[i].n === W) e.objs[i].virada = true; limpa(e); ok(!podeConjurar(e, 'Mind Stone'), 'incolor não');
  const c = trono(); ok(!oferece(c, TE), 'só com Wastes não dá para ativar a compra');
});

const AR = 'Archmage of Runes';
prova('Archmage of Runes', '3/6; instantâneas e feitiços meus custam {1} a menos e me fazem comprar', () => {
  const e = cena({ campo: [[0, AR], [0, IS], [0, IS]], mao: [[0, DV], A] }); igual(pt(e, objN(e, 0, AR)), [3, 6]); const g = grim(e); joga(e, DV); igual(grim(e), g - 3, '2 do Divination + 1');
  const c = (campo: string[], n: string) => podeConjurar(cena({ campo: campo.map(x => [0, x]), mao: [[0, n], A] }), n);
  ok(c([AR, IS], 'Opt') && !c([AR], 'Opt'), 'o {U} não baixa'); ok(!c([AR, FO], GB), 'criatura não baixa');
  const k = cena({ campo: [[0, AR], [0, FO], [0, FO]], mao: [[0, GB], A] }); const gk = grim(k); joga(k, GB); igual(grim(k), gk, 'criatura não compra');
  const o = cena({ campo: [[0, AR]], mao: [A] }); const go = grim(o); oponenteConjura(o, DV, 3); resolveTudo(o); igual(grim(o), go, 'mágica do oponente não');
});

const SH = 'Sword of Hearth and Home';
const espada = (quem = 'Elvish Visionary') => { const e = cena({ campo: [[0, SH], [0, quem], [0, W], [0, W], [1, GB], [1, 'Serra Angel'], [1, HG]], mao: [A] }); e.por(0, MG, { zona: 'grimorio' }); e.por(0, FO, { zona: 'grimorio' }); meu(e, SH, alvoN(e, quem)); return e; };
prova('Sword of Hearth and Home', 'equipar {2}; +2/+2 e proteção contra verde e branco', () => {
  const e = espada(); const v = objN(e, 0, 'Elvish Visionary'); igual(pt(e, v), [3, 3]); igual(bloqueadores(e, 'Elvish Visionary'), [HG], 'verde e branca não bloqueiam');
});
prova('Sword of Hearth and Home (volta)', 'dano de combate a jogador: exila até uma criatura minha, busca básico; as duas voltam sob meu controle', () => {
  const e = espada(); const g = grim(e); const m = mao(e); const al: string[] = []; atacaTodos(e, ['Elvish Visionary'], ou(nomesAlvo(e, al), alvoN(e, 'Elvish Visionary'), escolhe(e, FO), (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1));
  ok(noCampo(e, 0).includes(FO), 'básico no campo'); ok(!objN(e, 0, FO).virada, 'desvirado'); ok(noCampo(e, 0).includes('Elvish Visionary'), 'voltou'); igual(mao(e), m + 1, 'entrou de novo: comprou'); ok(!al.includes(HG), 'só criatura minha: ' + al); ok(!noCampo(e, 0).includes(MG), 'só básico');
  const z = espada(); atacaTodos(z, ['Elvish Visionary'], ou((p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1, escolhe(z, FO), (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1)); ok(noCampo(z, 0).includes(FO), 'sem alvo ainda busca');
});

const CF = 'City on Fire';
prova('City on Fire', 'convocar; dano de fontes minhas é triplicado (jogador, criatura, combate); do oponente não', () => {
  const c = (n: number) => podeConjurar(cena({ campo: [...Array(n).fill([0, GB]), ...Array(3).fill([0, MT]), [0, W]], mao: [[0, CF], A] }), CF);
  ok(c(4), '4 terrenos + 4 criaturas = 8'); ok(!c(3), 'com 7 não');
  const e = cena({ campo: [[0, CF], [0, MT], [0, GB]], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 31, 'Bolt = 9'); atacaTodos(e, [GB]); igual(vida(e, 1), 25, 'combate 2 = 6');
  const k = cena({ campo: [[0, CF], [0, MT], [1, 'Serra Angel']], mao: [[0, LB], A] }); joga(k, LB, alvoN(k, 'Serra Angel')); ok(cemit(k, 1).includes('Serra Angel'), '9 na criatura');
  const s = cena({ campo: [[0, CF], [0, MT]], mao: [[0, LB], A] }); joga(s, LB, alvoJ(0)); igual(vida(s, 0), 31, 'em mim também triplica');
  const o = cena({ campo: [[0, CF]], mao: [A] }); oponenteConjura(o, LB, 1, MT, alvoJ(0)); resolveTudo(o); igual(vida(o, 0), 37, 'do oponente não');
});

const AI = 'Archway of Innovation';
prova('Archway of Innovation', 'entra virado a menos que eu controle Ilha; {T}: {U}', () => {
  const j = (campo: string[], dono = 0) => { const e = cena({ campo: campo.map(t => [dono, t]), mao: [[0, AI], A] }); terreno(e, AI); return objN(e, 0, AI).virada; };
  ok(j([]) === true); ok(!j([IS])); ok(j([IS], 1) === true, 'Ilha do oponente não'); ok(j([FO, SW]) === true); igual(cores(manaDe(cena({ campo: [[0, AI]], mao: [A] }), AI)), 'U');
});
prova('Archway of Innovation (improvisar)', '{U},{T}: a próxima mágica neste turno tem improvisar', () => {
  const e = cena({ campo: [[0, AI], [0, IS], [0, SR]], mao: [A] }); ok(oferece(e, AI));
  const c = cena({ campo: [[0, AI, { virada: true }], [0, IS, { virada: true }], [0, 'Ornithopter']], mao: [[0, 'Sol Ring'], A] }); ok(!podeConjurar(c, 'Sol Ring'), 'controle: sem improvisar o Ornithopter não paga');
  const t = cena({ campo: [[0, AI], [0, IS], [0, 'Ornithopter']], mao: [[0, 'Sol Ring'], A] });
  meu(t, AI); ok(podeConjurar(t, 'Sol Ring'), 'improvisar: o Ornithopter paga o {1}');
});

const VE = 'Vesuva';
prova('Vesuva', 'pode entrar virado como cópia de qualquer terreno no campo; pode recusar', () => {
  const e = cena({ campo: [[1, SU]], mao: [[0, VE], A] }); terreno(e, VE, ou(sim(true), escolhe(e, SU))); const o = e.objs[e.campo.find((i: number) => e.objs[i].ctrl === 0)!]; igual(M.dadoDe(e, o).n ?? o.n, SU, 'copiou o do oponente'); ok(o.virada, 'virado'); o.virada = false; limpa(e); igual(total(pacotes(e, o), 'C'), 1);
  const f = cena({ campo: [[0, FO]], mao: [[0, VE], A] }); terreno(f, VE, escolhe(f, FO)); const c = f.objs[f.campo[1]]; ok(M.dadoDe(f, c).sub.includes('Forest'), 'Floresta'); ok(c.virada); c.virada = false; limpa(f); igual(cores(pacotes(f, c)), 'G');
  const n = cena({ campo: [[0, FO]], mao: [[0, VE], A] }); terreno(n, VE, ou(sim(false), nada)); const v = objN(n, 0, VE); ok(v, 'entra como Vesuva'); ok(!v.virada, 'recusando, desvirado'); igual(pacotes(n, v).length, 0, 'sem mana');
});

const SR_ = 'Shared Roots';
prova('Shared Roots', 'busca um terreno básico para o campo virado e embaralha', () => {
  const e = cena({ campo: [[0, FO], [0, FO]], mao: [[0, SR_], A] }); noGrim(e, MG); noGrim(e, IS); const vistas: string[] = []; joga(e, SR_, (p: any) => { if (p.tipo !== 'acao') vistas.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return escolhe(e, IS)(p); });
  ok(noCampo(e, 0).includes(IS)); ok(objN(e, 0, IS).virada, 'virado'); ok(!vistas.includes(MG), 'só básico: ' + vistas);
});

const DC = 'Demonic Consultation';
prova('Demonic Consultation', 'instantânea de {B}: põe a carta procurada na mão', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, DC], A] }); for (let i = 0; i < 8; i++) e.por(0, W, { zona: 'grimorio' }); joga(e, DC, ou((p: any) => p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.nome === W || o.v === W) : -1, escolhe(e, W))); ok(naMaoTem(e, W));
});
prova('Demonic Consultation (exila)', 'diga um nome, exile as seis do topo, revele até achar; exile as outras reveladas', () => {
  const e = cena({ campo: [[0, SW]], mao: [[0, DC], A] }); noGrim(e, HG); for (let i = 0; i < 6; i++) noGrim(e, GB); const g = grim(e);
  joga(e, DC, ou((p: any) => p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.nome === HG || o.v === HG) : -1, escolhe(e, HG))); ok(naMaoTem(e, HG)); igual(exil(e).length, 6); igual(grim(e), g - 7);
});

const RS = 'Resculpt';
prova('Resculpt', 'exila artefato ou criatura; o controlador cria um Elemental 4/4 azul e vermelho', () => {
  const c = () => cena({ campo: [[0, IS], [0, IS], [0, GB], [1, SR], [1, HG], [1, 'Phyrexian Arena']], mao: [[0, RS], A] });
  for (const [n, j] of [[HG, 1], [SR, 1], [GB, 0]] as any) { const e = c(); const al: string[] = []; joga(e, RS, ou(nomesAlvo(e, al), alvoN(e, n))); ok(exil(e, j).includes(n), 'exilou ' + n); const f = fichas(e, j); igual(f.length, 1, 'ficha do controlador de ' + n); const d = M.dadoDe(e, f[0]); igual(pt(e, f[0]), [4, 4]); ok(d.sub.includes('Elemental') && d.tipos.includes('Creature') && String(d.cores).split('').filter(x => x !== ',').sort().join('') === 'RU', 'azul e vermelho: ' + d.cores); ok(!al.includes('Phyrexian Arena'), 'encantamento não'); }
});

const PT = 'Pull from Tomorrow';
prova('Pull from Tomorrow', 'compre X cartas e depois descarte uma', () => {
  const e = cena({ campo: Array(5).fill([0, IS]), mao: [[0, PT], A] }); noGrim(e, HG); noGrim(e, GB); noGrim(e, SR); const g = grim(e); joga(e, PT, ou(xis(3), escolhe(e, HG))); igual(grim(e), g - 3); ok(cemit(e).includes(HG), 'descartou uma das compradas'); ok(naMaoTem(e, GB) && naMaoTem(e, SR)); igual(mao(e), 3);
  const i = cena({ campo: Array(3).fill([0, IS]), mao: [[0, PT]] }); oponenteConjura(i, DV, 4); ok(naVez(i, PT), 'instantânea');
});

const PD = 'Peregrine Drake';
prova('Peregrine Drake', '2/3 voar; ao entrar, desvira até cinco terrenos', () => {
  const e = cena({ campo: [...Array(7).fill([0, IS]), [0, GB]], mao: [[0, PD], A] }); objN(e, 0, GB).virada = true; for (const i of e.campo.slice(0, 2)) e.objs[i].virada = true; limpa(e);
  joga(e, PD); const o = objN(e, 0, PD); igual(pt(e, o), [2, 3]); ok(kw(e, o, 'voar')); igual(virados(e, IS), 2, '7 virados (2 antes + 5 do custo), desvira 5'); ok(objN(e, 0, GB).virada, 'criatura não');
});

const DR = 'Desperate Ritual';
const ritual = (ms: number, outra: boolean) => cena({ campo: Array(ms).fill([0, MT]), mao: outra ? [[0, DR], [0, DR], A] : [[0, DR], A] });
prova('Desperate Ritual', 'adiciona {R}{R}{R}', () => {
  const e = ritual(2, false); M.avancar(e); conj(e, DR); for (let g = 0; e.pilha.length && g < 5; g++) respE(e, (o: any) => o.a === 'passar'); igual((e.jogs[0] as any).reserva.R, 3);
});
prova('Desperate Ritual', 'unir a Arcano {1}{R}: revela da mão, paga, soma o efeito e a carta fica na mão', () => {
  const e = ritual(4, true); M.avancar(e); conj(e, DR);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 6; g++) respE(e, (o: any) => o.v?.unir?.length || ['pagar', 'sim'].includes(o.a) || (o.id !== undefined && e.objs[o.id].n === DR));
  for (let g = 0; e.pilha.length && g < 5; g++) respE(e, (o: any) => o.a === 'passar');
  igual((e.jogs[0] as any).reserva.R, 6, 'três do ritual + três unidas'); igual(naZona(e, 0, 'mao').filter((n: string) => n === DR).length, 1, 'a unida fica na mão'); igual(virados(e, MT), 4);
});
