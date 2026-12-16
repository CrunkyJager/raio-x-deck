// src/motor/testes/prova/mesa-lote67.test.ts — T69 lote 67: 24 cartas da lista fixa do FARSEER (de Pyroblast a Pinnacle Monk).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Cada carta testada em tudo o que o Oracle diz.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const LOG = process.env.LOG67;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} j${p.j} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
beforeEach((ctx: any) => { if (LOG) appendFileSync(LOG, '=== ' + ctx.task.name.slice(0, 40) + '\n'); });
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vida = (e: any, j: number) => e.jogs[j].vida;
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const A: any = [0, 'Ornithopter'];
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const cemitDe = (e: any, j: number) => naZona(e, j, 'cemiterio');
const exilado = (e: any, n: string) => Object.values<any>(e.objs).some((o: any) => o.n === n && o.zona === 'exilio');
const naMaoTem = (e: any, n: string, j = 0) => naZona(e, j, 'mao').includes(n);
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const pagaVida = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const naoVida = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const listaAlvos = (e: any, guarda: string[], f: (p: any) => number) => (p: any) => { if (p.tipo === 'alvo' && !guarda.length) guarda.push(...p.ops.filter((q: any) => q.o !== undefined).map((q: any) => e.objs[q.o].n)); return f(p); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const atvMana = (e: any, o: any, cor: string) => { const fo = M.fontesDeMana(e, 0).find((x: any) => x.id === o.id); ok(fo, o.n + ' é fonte'); const k = fo.pacotes.findIndex((p: any) => p[cor] >= 1); ok(k >= 0, cor + ' em ' + JSON.stringify(fo.pacotes)); M.ativarMana(e, 0, o.id, fo.k, k); };
const reserva = (e: any) => JSON.stringify(e.jogs[0].reserva);
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const doOponente = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const morre = (e: any, o: any, f = (_p: any) => -1) => { M.mover(e, o.id, 'cemiterio'); segue(e); resolveTudo(e, loga(f)); };
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, loga(f)); };
const terrenoFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, loga(f)); return e.objs[e.campo[e.campo.length - 1]]; };
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null!; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const entraVirado = (campo: any[], n: string, mais: any[] = [], f = (_p: any) => -1) => { const e = cena({ campo, mao: [[0, n], ...mais, A] }); e.turno.feito = false; jogaTerreno(e, n, f); const o = objN(e, 0, n); ok(o, n + ' entrou'); return [!!o.virada, e] as [boolean, any]; };
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
/** pergunta de novo a prioridade antes de olhar se dá para conjurar */
const podeConj2 = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const K = 'Krenko, Mob Boss';

const HG = 'Hill Giant', GB = 'Grizzly Bears', VN = 'Vampire Nighthawk', LB = 'Lightning Bolt', GG = 'Giant Growth', DV = 'Divination', CT = 'Counterspell', PP = 'Prodigal Pyromancer';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', OR = 'Ornithopter', SR = 'Sol Ring', LE = 'Llanowar Elves', JB = 'Jace Beleren', SH = 'Shock';
/** nomes das cartas oferecidas numa pergunta que não é de prioridade */
const vistas = (e: any, l: string[], f: (p: any) => number) => (p: any) => { if (p.tipo !== 'acao') l.push(...p.ops.map((o: any) => o.id ?? o.o).filter((i: any) => i !== undefined && e.objs[i]).map((i: any) => e.objs[i].n)); return f(p); };
/** anda até o meu próximo passo final (a devolução do investida) */
const ateFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, loga(f)); };
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };

const recusa = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const nada = (p: any) => p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'nao' || o.a === 'pronto');
const meu = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); ativa(e, n); resolveTudo(e, loga(f)); };
const ataca = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
const bloqueios = (e: any, nomeAtq: string) => { let l: string[] = []; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear' && e.objs[o.atk].n === nomeAtq).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };

const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const resv = (e: any) => e.jogs[0].reserva as any;
/** conjura e resolve sem deixar a etapa passar (para ler a reserva) */
const soResolve = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); for (let g = 0; e.perg && (e.pilha.length || e.perg.tipo !== 'acao') && g < 10; g++) { if (e.perg.tipo === 'acao') respE(e, (o: any) => o.a === 'passar'); else { const p = e.perg; const k = f(p); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p)); } } };
const meuTurnoSeguinte = (e: any, passo = 'principal1', f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'compra', f); andaAte(e, 'manutencao', f); andaAte(e, passo, f); };
const manaDe = (e: any, n: string, j = 0) => pacotes(e, objN(e, j, n));
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; jogaTerreno(e, n, f); };
const extorque = (p: any) => p.tipo === 'talvez' || p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'pagar') : -1;

/** o oponente conjura Lightning Bolt (mirando o meu Urso, se houver) e eu fico com a prioridade */
const raioDele = (e: any) => { e.por(0, PP); e.por(1, LB, { zona: 'mao' }); e.turno.ativo = 1; M.avancar(e); for (let g = 0; e.perg && g < 20; g++) { const p = e.perg; if (e.pilha.length && p.j === 0 && p.tipo === 'acao') break; let k = -1; if (p.tipo === 'alvo') { k = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB); if (k < 0) k = p.ops.findIndex((o: any) => o.jog === 0); } else if (p.j === 1 && !e.pilha.length) k = p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar'); M.responder(e, k, (x: any) => x.pilha.length > 0 && x.perg?.j === 0); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); } ok(e.pilha.length, 'o Raio está na pilha'); };

// ---------- terrenos ----------
prova('Azorius Chancery', 'entra virado; ao entrar, devolva um terreno seu à mão; {T}: {W}{U}', () => karoo('Azorius Chancery', 'W', 'U'));
prova('Rakdos Carnarium', 'entra virado; ao entrar, devolva um terreno seu à mão; {T}: {B}{R}', () => karoo('Rakdos Carnarium', 'B', 'R'));
function karoo(X: string, a: string, b: string) {
  const e = cena({ campo: [[0, FO], [0, SR], [1, MT]], mao: [[0, X], A] }); const al: string[] = []; terreno(e, X, vistas(e, al, escolhe(e, FO)));
  ok(naMaoTem(e, FO), 'a Floresta voltou'); ok(!noCampo(e, 0).includes(FO)); ok(objN(e, 1, MT), 'o do oponente fica'); ok(!al.includes(MT) && !al.includes(SR), 'só terreno meu: ' + al); ok(objN(e, 0, X).virada, 'entra virado');
  const o = objN(e, 0, X); o.virada = false; const ps = manaDe(e, X); ok(ps.length === 1 && ps[0][a] === 1 && ps[0][b] === 1, 'as duas de uma vez: ' + JSON.stringify(ps));
  const s = cena({ mao: [[0, X], A] }); terreno(s, X); ok(naMaoTem(s, X), 'sozinho: devolve a si mesmo (obrigatório)'); ok(!noCampo(s, 0).includes(X));
}
prova('Underground Mortuary', 'tipos Pântano e Floresta; entra virado; ao entrar, vigiar 1; {T}: {B} ou {G}', () => {
  const X = 'Underground Mortuary';
  const vai = (cem: boolean) => { const e = cena({ mao: [[0, X], A] }); noGrim(e, HG); let perguntou = false; terreno(e, X, (p: any) => { if (p.tipo === 'acao') return -1; perguntou = true; return p.ops.findIndex((o: any) => o.a === (cem ? 'cemiterio' : 'topo')); }); return { e, perguntou }; };
  const c = vai(true); ok(c.perguntou, 'vigiar pergunta'); ok(cemit(c.e).includes(HG), 'foi ao cemitério');
  const t = vai(false); igual(cemit(t.e), [], 'ficou no grimório'); igual(topo(t.e), HG);
  const o = objN(t.e, 0, X); ok(o.virada, 'entra virado'); o.virada = false; igual(cores(manaDe(t.e, X)), 'BG'); const d = M.dadoDe(t.e, o); ok(d.sub.includes('Swamp') && d.sub.includes('Forest'), 'subtipos: ' + d.sub);
});
prova('Blazemire Verge', '{T}: {B}; {T}: {R} só se você controla um Pântano ou uma Montanha', () => {
  const X = 'Blazemire Verge';
  const com = (...c: any[]) => { const e = cena({ campo: [[0, X], ...c], mao: [A] }); return cores(manaDe(e, X)); };
  igual(com(), 'B', 'sozinho (ele não é Pântano)'); igual(com([0, SW]), 'BR'); igual(com([0, MT]), 'BR'); igual(com([0, 'Overgrown Tomb']), 'BR', 'duplo com tipo Pântano'); igual(com([0, FO]), 'B'); igual(com([1, SW], [1, MT]), 'B', 'os do oponente não contam'); igual(com([0, X]), 'B', 'outro Verge não conta');
  const e = cena({ campo: [[0, X]], mao: [[0, X], [0, LB], A] }); ok(!podeConjurar(e, LB), 'sem {R}'); const u = cena({ mao: [[0, X], A] }); terreno(u, X); ok(!objN(u, 0, X).virada, 'entra desvirado');
});
prova('Tainted Peak', '{T}: {C}; {T}: {B} ou {R} só se você controla um Pântano', () => {
  const X = 'Tainted Peak';
  const com = (...c: any[]) => { const e = cena({ campo: [[0, X], ...c], mao: [A] }); const ps = manaDe(e, X); ok(ps.some((p: any) => p.C >= 1), '{C}: ' + JSON.stringify(ps)); return cores(ps); };
  igual(com(), ''); igual(com([0, MT]), '', 'Montanha não basta'); igual(com([0, SW]), 'BR'); igual(com([0, 'Overgrown Tomb']), 'BR'); igual(com([1, SW]), '', 'Pântano do oponente não conta');
  const u = cena({ mao: [[0, X], A] }); terreno(u, X); ok(!objN(u, 0, X).virada, 'entra desvirado');
});

// ---------- mana e artefatos ----------
reprovada("Bender's Waterskin", 'desvira durante a etapa de desvirar de cada outro jogador; {T}: uma mana de qualquer cor', 'não desvira na etapa de desvirar dos outros jogadores: fica virada no turno do oponente. Cor e custo saem certos', () => {
  const X = "Bender's Waterskin";
  const e = cena({ jogs: 3, campo: [[0, X], [0, SR]], mao: [A] }); igual(cores(manaDe(e, X)), 'WUBRG'); const w = objN(e, 0, X), s = objN(e, 0, SR); w.virada = true; s.virada = true;
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); ok(!w.virada, 'desvirou na etapa do jogador 1'); ok(s.virada, 'controle: Sol Ring continua virado');
  w.virada = true; andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 2); ok(!w.virada, 'e na do jogador 2');
  andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); ok(!w.virada && !s.virada, 'na minha, normal');
  const u = cena({ mao: [[0, X], [0, 'Swords to Plowshares'], A], campo: terrenos(3, 0, 'Wastes') }); joga(u, X); ok(objN(u, 0, X) && !objN(u, 0, X).virada, 'custa {3} e entra desvirado');
});
prova('Burnished Hart', '{3}, sacrifica: busca até dois terrenos básicos, põe virados, embaralha', () => {
  const X = 'Burnished Hart';
  const cen = (n = 3, extra = true) => { const e = cena({ campo: [[0, X], ...terrenos(n, 0, 'Wastes')], mao: [A], grimorio: 0 }); noGrim(e, HG); noGrim(e, 'Ancient Tomb'); if (extra) { noGrim(e, FO); noGrim(e, IS); noGrim(e, MT); } return e; };
  const e = cen(); const l: string[] = []; const falta = [FO, IS]; meu(e, X, vistas(e, l, (p: any) => { const k = escolhe(e, ...falta)(p); if (k >= 0 && p.ops[k].a !== 'pronto') { const i = p.ops[k].id ?? p.ops[k].o; falta.splice(falta.indexOf(e.objs[i].n), 1); } return k; }));
  ok(cemit(e).includes(X), 'sacrificado'); ok(objN(e, 0, FO)?.virada && objN(e, 0, IS)?.virada, 'os dois entram virados: ' + noCampo(e, 0)); ok(!objN(e, 0, MT), 'no máximo dois'); ok(!l.includes(HG) && !l.includes('Ancient Tomb'), 'só básicos: ' + l);
  const z = cen(); meu(z, X, nada); ok(!objN(z, 0, FO) && !objN(z, 0, MT), 'até dois: posso não achar'); ok(cemit(z).includes(X));
  ok(!podeAtivar(cen(2), X), '{3}: com 2 não');
  const d = cen(); objN(d, 0, X).doente = true; ok(podeAtivar(d, X), 'sem {T}: ativa mesmo recém-chegado');
});
prova("Avacyn's Pilgrim", '1/1; {T}: adiciona {W}', () => {
  const X = "Avacyn's Pilgrim"; const e = cena({ campo: [[0, X]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [1, 1]); const ps = manaDe(e, X); ok(ps.length === 1 && cores(ps) === 'W', JSON.stringify(ps));
  const d = cena({ campo: [[0, X, { doente: true }], [0, 'Wastes']], mao: [[0, 'Mother of Runes'], A] }); ok(!pacotes(d, objN(d, 0, X)).length, 'recém-chegada não vira');
  const c = cena({ campo: [[0, X]], mao: [[0, 'Mother of Runes'], [0, LE], A] }); ok(!podeConjurar(c, LE), 'não dá {G}'); joga(c, 'Mother of Runes'); ok(objN(c, 0, 'Mother of Runes') && objN(c, 0, X).virada, '{W} paga');
});
prova('Culling the Weak', 'custo adicional: sacrifique uma criatura; adiciona {B}{B}{B}{B}', () => {
  const X = 'Culling the Weak';
  const e = cena({ campo: [[0, SW], [0, GB], [1, HG]], mao: [[0, X], A] }); const al: string[] = []; soResolve(e, X, vistas(e, al, escolhe(e, GB))); ok(cemit(e).includes(GB), 'sacrifiquei o Urso'); ok(objN(e, 1, HG) && !al.includes(HG), 'só as minhas'); igual(resv(e).B, 4, JSON.stringify(resv(e))); ok(cemit(e).includes(X));
  const s = cena({ campo: [[0, SW], [1, HG]], mao: [[0, X], A] }); ok(!podeConjurar(s, X), 'sem criatura minha não conjuro');
  const c = cena({ campo: [[0, SW], [0, GB], [1, IS], [1, IS]], mao: [[0, X], [1, CT], A] }); M.avancar(c); conj(c, X); for (let g = 0; c.perg && (c.pilha.length || c.perg.tipo !== 'acao') && g < 12; g++) { const p = c.perg; let k = p.j === 1 ? p.ops.findIndex((o: any) => o.a === 'conjurar') : -1; if (p.tipo === 'alvo') k = 0; if (k < 0) k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : escolhe(c, GB)(p); M.responder(c, k >= 0 ? k : 0); }
  ok(cemitDe(c, 1).includes(CT) && cemit(c).includes(X), 'anulada'); ok(cemit(c).includes(GB), 'o sacrifício é custo: fica pago'); ok(!resv(c).B, 'sem mana: ' + JSON.stringify(resv(c)));
});

// ---------- anulações e mira ----------
prova('Pyroblast', 'escolha um: anule a mágica alvo se ela for azul; ou destrua o permanente alvo se ele for azul', () => {
  const X = 'Pyroblast'; const alvoOuModo = (e: any, n: string) => ou((p: any) => p.tipo === 'modo' ? 0 : -1, alvoN(e, n));
  const c = cena({ campo: [[0, MT]], mao: [[0, X], A] }); oponenteConjura(c, DV, 3); ok(podeConj2(c, X)); conj(c, X); resolveTudo(c, loga((p: any) => p.tipo === 'alvo' || p.tipo === 'modo' ? 0 : -1)); ok(cemitDe(c, 1).includes(DV)); igual(mao(c, 1), 0, 'anulada: ele não comprou');
  const d = cena({ campo: [[0, MT], [1, 'Cloudkin Seer']], mao: [[0, X], A] }); joga(d, X, ou((p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 1) : -1, alvoN(d, 'Cloudkin Seer'))); ok(cemitDe(d, 1).includes('Cloudkin Seer'), 'permanente azul destruída');
  // o alvo não precisa ser azul (só o efeito olha a cor): posso mirar o Gigante e nada acontece
  const n = cena({ campo: [[0, MT], [1, HG]], mao: [[0, X], A] }); ok(podeConjurar(n, X), 'alvo não azul é legal'); joga(n, X, alvoOuModo(n, HG)); ok(objN(n, 1, HG), 'não é azul: fica'); ok(cemit(n).includes(X));
  const r = cena({ campo: [[0, MT]], mao: [[0, X], A] }); oponenteConjura(r, SR, 1); ok(podeConj2(r, X), 'mágica não azul também é alvo'); conj(r, X); resolveTudo(r, loga((p: any) => p.tipo === 'alvo' || p.tipo === 'modo' ? 0 : -1)); ok(objN(r, 1, SR), 'não azul: não é anulada');
});
reprovada('Redirect Lightning', 'custo adicional: 5 de vida ou {2}; mude o alvo de mágica ou habilidade com um único alvo', 'o jogo trata como "pode escolher novos alvos": pergunta se quer e deixa manter o mesmo alvo; a carta manda mudar o alvo. Custo de 5 de vida ou {2} sai certo', () => {
  const X = 'Redirect Lightning';
  const v = cena({ campo: [[0, MT], [1, MT], [0, GB], [1, HG]], mao: [[0, X], A] }); raioDele(v); ok(podeConj2(v, X), 'pagando 5 de vida'); const antes = [vida(v, 0), vida(v, 1)]; conj(v, X); resolveTudo(v, loga((p: any) => { if (p.tipo === 'alvo') { const k = p.ops.findIndex((o: any) => o.jog === 1); return k >= 0 ? k : 0; } return -1; }));
  igual(vida(v, 0), antes[0] - 5, 'paguei 5'); igual(vida(v, 1), antes[1] - 3, 'o Raio foi nele');
  const m = cena({ campo: [[0, MT], [0, 'Wastes'], [0, 'Wastes'], [1, MT]], mao: [[0, X], A] }); raioDele(m); m.jogs[0].vida = 4; ok(podeConj2(m, X), 'com 4 de vida pago {2}'); conj(m, X); resolveTudo(m, loga((p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === 1)) : -1)); ok(m.jogs[0].vida >= 1, 'não paguei vida: ' + vida(m, 0)); igual(virados(m, 'Wastes'), 2, 'paguei {2}');
  const s = cena({ campo: [[0, MT], [1, MT]], mao: [[0, X], A] }); raioDele(s); s.jogs[0].vida = 4; ok(!podeConj2(s, X), 'sem 5 de vida nem {2}');
  const d = cena({ campo: [[0, MT], [1, MT]], mao: [[0, X], A] }); oponenteConjura(d, DV, 3); ok(!podeConj2(d, X), 'mágica sem alvo não serve');
  const h = cena({ campo: [[0, MT], [0, GB], [1, HG], [1, PP]], mao: [[0, X], A] }); h.turno.ativo = 1; M.avancar(h); for (let g = 0; !h.pilha.length && h.perg && g < 20; g++) { const k = h.perg.tipo === 'alvo' ? h.perg.ops.findIndex((o: any) => o.o !== undefined && h.objs[o.o].n === GB) : h.perg.j === 1 ? h.perg.ops.findIndex((o: any) => o.a === 'ativar') : -1; M.responder(h, k >= 0 ? k : h.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  ok(h.pilha.length, 'ele ativou o Pyromancer'); for (let g = 0; h.perg && h.perg.j !== 0 && g < 10; g++) respE(h, (o: any) => o.a === 'passar'); ok(podeConj2(h, X), 'habilidade também'); const a2 = [vida(h, 0), vida(h, 1)]; conj(h, X); resolveTudo(h, loga((p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === 1)) : -1)); igual(vida(h, 1), a2[1] - 1, 'o ping foi nele: ' + [a2, vida(h, 0), vida(h, 1)]);
  // a troca é obrigatória: sem "quer?" e sem o alvo atual entre as opções
  const t = cena({ campo: [[0, MT], [1, MT], [0, 'Colossal Dreadmaw'], [1, HG]], mao: [[0, X], A] }); raioDele(t); ok(podeConj2(t, X)); conj(t, X); const vistos: string[] = []; let atual: any[] = []; resolveTudo(t, loga((p: any) => { if (p.tipo === 'talvez') { vistos.push('quer?'); return p.ops.findIndex((o: any) => o.a === 'nao'); } if (p.tipo === 'alvo') { atual = p.ops; return 0; } return -1; })); ok(!vistos.length, 'não pode recusar'); ok(!atual.some((o: any) => o.jog === 0), 'o alvo atual não é opção: ' + JSON.stringify(atual));
});
reprovada('Bolt Bend', 'custa {3} a menos se você controla criatura de poder 4+; mude o alvo de mágica ou habilidade com um único alvo', 'o jogo trata como "pode escolher novos alvos": pergunta se quer e deixa manter o mesmo alvo; a carta manda mudar o alvo. A redução de {3} sai certa', () => {
  const X = 'Bolt Bend'; const nele = (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === 1)) : -1;
  const cen = (campo: any[]) => { const e = cena({ campo: [[1, MT], ...campo], mao: [[0, X], A] }); raioDele(e); return e; };
  const e = cen([[0, MT], [0, 'Colossal Dreadmaw']]); ok(podeConj2(e, X), '{R} com poder 6'); const v1 = vida(e, 1); conj(e, X); resolveTudo(e, loga(nele)); igual(vida(e, 1), v1 - 3, 'o Raio foi nele');
  ok(!podeConj2(cen([[0, MT], [0, HG]]), X), 'poder 3 não reduz'); ok(!podeConj2(cen([[0, MT], [1, 'Colossal Dreadmaw']]), X), 'a criatura do oponente não conta');
  const c = cen([[0, MT], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']]); ok(podeConj2(c, X), '{3}{R} cheio'); conj(c, X); resolveTudo(c, loga(nele)); igual(virados(c, 'Wastes'), 3);
  const d = cena({ campo: [[0, MT], [1, MT], [0, 'Colossal Dreadmaw']], mao: [[0, X], A] }); oponenteConjura(d, DV, 3); ok(!podeConj2(d, X), 'mágica sem alvo não serve');
  // a troca é obrigatória: sem "quer?" e sem o alvo atual entre as opções
  const t = cena({ campo: [[0, MT], [1, MT], [0, 'Colossal Dreadmaw'], [1, HG]], mao: [[0, X], A] }); raioDele(t); ok(podeConj2(t, X)); conj(t, X); const vistos: string[] = []; let atual: any[] = []; resolveTudo(t, loga((p: any) => { if (p.tipo === 'talvez') { vistos.push('quer?'); return p.ops.findIndex((o: any) => o.a === 'nao'); } if (p.tipo === 'alvo') { atual = p.ops; return 0; } return -1; })); ok(!vistos.length, 'não pode recusar'); ok(!atual.some((o: any) => o.jog === 0), 'o alvo atual não é opção: ' + JSON.stringify(atual));
});

// ---------- remoção e varredura ----------
prova('Bedevil', 'destrói artefato, criatura ou planeswalker alvo', () => {
  const X = 'Bedevil'; const lands = [...terrenos(2, 0, SW), [0, MT]];
  for (const alvo of [SR, HG, JB, 'Darksteel Citadel']) { const e = cena({ campo: [...lands, [1, alvo], [1, 'Ghostly Prison'], [1, FO]], mao: [[0, X], A] }); if (alvo === JB) objN(e, 1, JB).marc.lealdade = 3; const al: string[] = []; joga(e, X, listaAlvos(e, al, alvoN(e, alvo))); if (alvo === 'Darksteel Citadel') ok(objN(e, 1, alvo), 'indestrutível fica'); else ok(cemitDe(e, 1).includes(alvo), alvo + ' destruído'); ok(!al.includes('Ghostly Prison') && !al.includes(FO), 'não mira encantamento nem terreno comum: ' + al); }
  const s = cena({ campo: [...lands, [1, 'Ghostly Prison'], [1, FO]], mao: [[0, X], A] }); ok(!podeConjurar(s, X), 'sem alvo legal');
});
prova('Blasphemous Edict', 'pode pagar {B} se há 13+ criaturas no campo; cada jogador sacrifica treze criaturas à escolha dele', () => {
  const X = 'Blasphemous Edict'; const n = (c: number, j: number, c2 = GB) => Array(c).fill([j, c2]);
  const quantas = (e: any, j: number) => e.campo.filter((i: number) => e.objs[i].ctrl === j && M.temTipo(e, e.objs[i], 'Creature')).length;
  const a = cena({ campo: [[0, SW], ...n(6, 0), ...n(7, 1)], mao: [[0, X], A] }); ok(podeConjurar(a, X), '13 no campo (6+7): custa {B}'); joga(a, X); igual([quantas(a, 0), quantas(a, 1)], [0, 0], 'todos têm menos de 13: vão todas'); ok(objN(a, 0, SW), 'terreno fica');
  const b = cena({ campo: [[0, SW], ...n(5, 0), ...n(7, 1)], mao: [[0, X], A] }); ok(!podeConjurar(b, X), '12: não vale o custo alternativo');
  const c = cena({ jogs: 3, campo: [...terrenos(5, 0, SW), ...n(15, 0), ...n(2, 1, 'Darksteel Myr'), [1, SR], ...n(14, 2)], mao: [[0, X], A] }); joga(c, X); igual([quantas(c, 0), quantas(c, 1), quantas(c, 2)], [2, 0, 1], 'sobra o que passa de 13; indestrutível é sacrificada'); ok(objN(c, 1, SR), 'artefato fica');
  const p = cena({ campo: [...terrenos(5, 0, SW), [0, GB], [1, HG]], mao: [[0, X], A] }); joga(p, X); igual([quantas(p, 0), quantas(p, 1)], [0, 0], 'pelo custo normal com poucas');
});
prova('Overwhelming Stampede', 'até o fim do turno, suas criaturas ganham atropelar e +X/+X, X = maior poder entre elas', () => {
  const X = 'Overwhelming Stampede'; const e = cena({ campo: [...terrenos(5, 0, FO), [0, GB], [0, HG], [1, 'Colossal Dreadmaw']], mao: [[0, X], [0, OR], A] }); joga(e, X);
  igual(pt(e, objN(e, 0, GB)), [5, 5], 'X = 3'); igual(pt(e, objN(e, 0, HG)), [6, 6]); ok(kw(e, objN(e, 0, GB), 'atropelar') && kw(e, objN(e, 0, HG), 'atropelar')); igual(pt(e, objN(e, 1, 'Colossal Dreadmaw')), [6, 6], 'a do oponente não muda');
  joga(e, OR); igual(pt(e, objN(e, 0, OR)), [0, 2], 'quem entra depois não ganha'); ok(!kw(e, objN(e, 0, OR), 'atropelar'));
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, HG)), [3, 3], 'acaba no fim do turno'); ok(!kw(e, objN(e, 0, HG), 'atropelar'));
});
prova('Massacre Wurm', '6/5; ao entrar, criaturas dos oponentes recebem -2/-2; sempre que criatura de oponente morrer, ele perde 2', () => {
  const X = 'Massacre Wurm';
  const e = cena({ jogs: 3, campo: [...terrenos(6, 0, SW), [0, GB], [1, GB], [1, LE], [1, HG], [2, GB], [2, 'Colossal Dreadmaw']], mao: [[0, X], [0, 'Murder'], [0, 'Murder'], A] }); joga(e, X);
  igual(pt(e, objN(e, 0, X)), [6, 5]); ok(objN(e, 0, GB), 'as minhas não'); igual(pt(e, objN(e, 1, HG)), [1, 1]); igual(pt(e, objN(e, 2, 'Colossal Dreadmaw')), [4, 4]); ok(cemitDe(e, 1).includes(GB) && cemitDe(e, 1).includes(LE) && cemitDe(e, 2).includes(GB)); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 36, 38], '2 por criatura que morreu, a cada dono');
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 1, HG)), [3, 3], 'o -2/-2 acaba');
  const m = cena({ campo: [...terrenos(12, 0, SW), [0, GB], [1, HG]], mao: [[0, X], [0, 'Murder'], [0, 'Murder'], A] }); joga(m, X); igual(vida(m, 1), 40); joga(m, 'Murder', alvoN(m, HG)); igual(vida(m, 1), 38, 'morte posterior também'); joga(m, 'Murder', alvoN(m, GB)); igual([vida(m, 0), vida(m, 1)], [40, 38], 'a minha que morre não');
});

// ---------- extorquir ----------
const recusaExt = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
function extorsao(X: string) {
  const e = cena({ jogs: 3, campo: [[0, X], [0, PL], [0, SW]], mao: [[0, OR], [0, OR], A] }); joga(e, OR, extorque); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [42, 39, 39], 'cada oponente perde 1, ganho o total');
  const n = cena({ campo: [[0, X], [0, PL]], mao: [[0, OR], A] }); joga(n, OR, (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1); igual([vida(n, 0), vida(n, 1)], [40, 40], 'posso recusar'); ok(!objN(n, 0, PL).virada);
  const s = cena({ campo: [[0, X], [0, IS]], mao: [[0, OR], A] }); joga(s, OR, extorque); igual([vida(s, 0), vida(s, 1)], [40, 40], '{U} não paga {W/B}');
  const t = cena({ campo: [[0, X], [0, PL]], mao: [[0, FO], A] }); terreno(t, FO, extorque); igual(vida(t, 1), 40, 'terreno não é mágica');
  const o = cena({ campo: [[0, X], [0, PL], [1, MT]], mao: [A] }); raioDele(o); resolveTudo(o, loga(extorque)); ok(!objN(o, 0, PL)?.virada, 'mágica do oponente não dispara');
}
prova('Blind Obedience', 'extorquir; artefatos e criaturas dos oponentes entram virados', () => {
  const X = 'Blind Obedience'; extorsao(X);
  const dele = (n: string) => { const e = cena({ campo: [[0, X], [1, PL], [1, PL], [1, FO], [1, MT]], mao: [A, [1, n]] }); e.turno.ativo = 1; M.avancar(e); for (let g = 0; e.perg && g < 12 && !(e.campo.some((i: number) => e.objs[i].ctrl === 1 && ![PL, FO, MT].includes(e.objs[i].n)) && !e.pilha.length); g++) { const p = e.perg; let k = p.j === 1 ? p.ops.findIndex((o: any) => o.a === 'conjurar') : -1; if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar'); M.responder(e, k); if (!e.perg) M.avancar(e); } return e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 1 && ![PL, FO, MT].includes(o.n)); };
  for (const [n, quantos] of [[GB, 1], [SR, 1], ['Dragon Fodder', 2]] as const) { const l = dele(n); igual(l.length, quantos, n + ' entrou'); ok(l.every((o: any) => o.virada), 'oponente: ' + n + ' entra virado'); }
  const g = dele('Land Tax'); ok(g.length === 1 && !g[0].virada, 'encantamento não');
  const m = cena({ campo: [[0, X], [0, PL], [0, PL]], mao: [[0, 'Mother of Runes'], A] }); joga(m, 'Mother of Runes', recusaExt); ok(!objN(m, 0, 'Mother of Runes').virada, 'os meus entram normais');
});
prova('Crypt Ghast', '2/2; extorquir; sempre que virar um Pântano por mana, adicione mais {B}', () => {
  const X = 'Crypt Ghast'; extorsao(X);
  const e = cena({ campo: [[0, X], [0, SW]], mao: [[0, 'Sign in Blood'], A] }); igual(pt(e, objN(e, 0, X)), [2, 2]); ok(podeConjurar(e, 'Sign in Blood'), 'um Pântano dá {B}{B}');
  const f = cena({ campo: [[0, X], [0, FO]], mao: [[0, 'Sign in Blood'], A] }); ok(!podeConjurar(f, 'Sign in Blood'), 'Floresta não');
  const o = cena({ campo: [[1, X], [0, SW]], mao: [[0, 'Sign in Blood'], A] }); ok(!podeConjurar(o, 'Sign in Blood'), 'Ghast do oponente não me ajuda');
  const d = cena({ campo: [[0, X], [0, X], [0, SW]], mao: [[0, 'Phyrexian Arena'], A] }); ok(podeConjurar(d, 'Phyrexian Arena'), 'duas: {B}{B}{B}');
  const g = cena({ campo: [[0, X], [0, 'Overgrown Tomb']], mao: [[0, 'Abrupt Decay'], A], }); g.por(1, SR); ok(podeConjurar(g, 'Abrupt Decay'), 'Pântano duplo virado para {G} ainda dá o {B} extra');
  const m = cena({ campo: [[0, X], [0, SW]], mao: [A] }); M.avancar(m); respE(m, (q: any) => q.a === 'mana' && m.objs[q.id].n === SW); igual(resv(m).B, 2, 'virando à mão: ' + JSON.stringify(resv(m)));
});

// ---------- buscas e compra ----------
prova('Diabolic Tutor', 'busca qualquer card, põe na mão, embaralha', () => {
  const X = 'Diabolic Tutor';
  for (const alvo of [HG, LB, FO, SR]) { const e = cena({ campo: terrenos(4, 0, SW), mao: [[0, X], A] }); for (const c of [HG, LB, FO, SR]) noGrim(e, c); const t = e.jogs[0].zonas.grimorio.length; joga(e, X, escolhe(e, alvo)); ok(naMaoTem(e, alvo), alvo + ' na mão'); igual(e.jogs[0].zonas.grimorio.length, t - 1); ok(cemit(e).includes(X)); }
});
prova('Read the Bones', 'vidência 2, depois compre dois; você perde 2 de vida', () => {
  const X = 'Read the Bones';
  const vai = (fundo: boolean) => { const e = cena({ campo: terrenos(3, 0, SW), mao: [[0, X], A] }); noGrim(e, GB); noGrim(e, HG); let viu = false; joga(e, X, (p: any) => { if (p.tipo === 'acao') return -1; viu = true; const k = p.ops.findIndex((o: any) => o.a === (fundo ? 'fundo' : 'topo')); return k; }); ok(viu, 'vidência pergunta'); return e; };
  const t = vai(false); ok(naMaoTem(t, HG) && naMaoTem(t, GB), 'deixei no topo e comprei: ' + naZona(t, 0, 'mao')); igual(vida(t, 0), 38); igual(mao(t), 3);
  const f = vai(true); ok(!naMaoTem(f, HG) && !naMaoTem(f, GB), 'mandei ao fundo antes de comprar: ' + naZona(f, 0, 'mao')); igual(mao(f), 3); igual(vida(f, 0), 38);
});
prova('Chord of Calling', 'convocar; busca criatura de valor de mana X ou menos, põe no campo, embaralha', () => {
  const X = 'Chord of Calling'; const xis = (v: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((q: any) => q.v === v) : -1;
  const cen = (campo: any[]) => { const e = cena({ campo, mao: [[0, X], A] }); for (const c of [LE, GB, HG, SR]) noGrim(e, c); return e; };
  const e = cen(terrenos(5, 0, FO)); const l: string[] = []; joga(e, X, ou(xis(2), vistas(e, l, escolhe(e, GB)))); ok(objN(e, 0, GB), 'o Urso no campo'); ok(!l.includes(HG) && !l.includes(SR), 'só criatura até 2: ' + l); ok(l.includes(LE), 'e menor também'); igual(virados(e, FO), 5);
  const c = cen([[0, GB, { doente: true }], [0, GB, { doente: true }], [0, GB, { doente: true }]]); ok(podeConjurar(c, X), 'convoco {G}{G}{G} com criaturas recém-chegadas'); joga(c, X, ou(xis(0), nada)); igual(c.campo.filter((i: number) => c.objs[i].n === GB && c.objs[i].virada).length, 3);
  const m = cen([[0, SR], ...terrenos(2, 0, FO)]); ok(!podeConjurar(m, X), 'sem o terceiro {G}');
  const i = cen(terrenos(4, 0, FO)); i.turno.ativo = 1; ok(podeConj2(i, X), 'é instantânea: no turno do oponente');
});
prova("Green Sun's Zenith", 'busca criatura verde de valor X ou menos para o campo; embaralha; o Zênite volta ao grimório', () => {
  const X = "Green Sun's Zenith"; const xis = (v: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((q: any) => q.v === v) : -1;
  const cen = (n: number) => { const e = cena({ campo: terrenos(n, 0, FO), mao: [[0, X], A] }); for (const c of [LE, GB, HG, VN, 'Dryad Arbor']) noGrim(e, c); return e; };
  const e = cen(4); const l: string[] = []; joga(e, X, ou(xis(3), vistas(e, l, escolhe(e, GB)))); ok(objN(e, 0, GB)); ok(!l.includes(HG) && !l.includes(VN), 'só verde: ' + l); ok(!cemit(e).includes(X), 'não vai ao cemitério'); ok(naZona(e, 0, 'grimorio').includes(X), 'voltou ao grimório'); igual(virados(e, FO), 4);
  const z = cen(1); const l2: string[] = []; joga(z, X, ou(xis(0), vistas(z, l2, escolhe(z, 'Dryad Arbor')))); ok(objN(z, 0, 'Dryad Arbor'), 'X=0: Dryad Arbor'); ok(!l2.includes(LE), 'valor 1 > 0: ' + l2);
  ok(!podeConjurar(cen(0), X), 'precisa do {G}');
  const c = cena({ campo: [[0, FO], [1, IS], [1, IS]], mao: [[0, X], [1, CT], A] }); M.avancar(c); conj(c, X); for (let g = 0; c.perg && (c.pilha.length || c.perg.tipo !== 'acao') && g < 12; g++) { const p = c.perg; let k = p.j === 1 ? p.ops.findIndex((o: any) => o.a === 'conjurar') : -1; if (k < 0) k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : 0; M.responder(c, k); } ok(cemitDe(c, 1).includes(CT), 'ele anulou'); ok(cemit(c).includes(X) && !naZona(c, 0, 'grimorio').includes(X), 'anulado vai ao cemitério, não volta ao grimório');
});
prova('Necropotence', 'pule a compra; card descartado vai ao exílio; pague 1 de vida: exile o topo, na mão no seu próximo passo final', () => {
  const X = 'Necropotence';
  const e = cena({ campo: [[0, X]], mao: [A] }); noGrim(e, HG); const m0 = mao(e); meu(e, X); igual(vida(e, 0), 39, 'pago 1 de vida'); ok(exilado(e, HG), 'topo exilado'); ok(!naMaoTem(e, HG), 'ainda não está na mão'); andaAte(e, 'final'); M.avancar(e); resolveTudo(e); ok(naMaoTem(e, HG), 'na mão no passo final'); igual(mao(e), m0 + 1);
  const t = e.jogs[0].zonas.grimorio.length; meuTurnoSeguinte(e); igual(e.turno.ativo, 0); igual(e.jogs[0].zonas.grimorio.length, t, 'pulei a compra');
  const o = cena({ campo: [[0, X]], mao: [A] }); o.turno.ativo = 1; noGrim(o, HG); meu(o, X); ok(exilado(o, HG), 'no turno do oponente'); andaAte(o, 'manutencao'); igual(o.turno.ativo, 0); ok(!naMaoTem(o, HG), 'o passo final dele não é o meu'); andaAte(o, 'final'); M.avancar(o); resolveTudo(o); ok(naMaoTem(o, HG), 'no meu passo final');
  const f = cena({ campo: [[0, X]], mao: [A] }); ateFinal(f); noGrim(f, HG); meu(f, X); ok(!naMaoTem(f, HG), 'ativado no meu passo final: só no próximo'); andaAte(f, 'manutencao'); ok(!naMaoTem(f, HG)); meuTurnoSeguinte(f, 'manutencao'); igual(f.turno.ativo, 0); ok(!naMaoTem(f, HG), 'ainda não na minha manutenção'); ateFinal(f); ok(naMaoTem(f, HG), 'no passo final seguinte');
  const d = cena({ campo: [[0, X]], mao: [A, ...Array(8).fill([0, GB])] }); andaAte(d, 'manutencao'); igual(d.turno.ativo, 1); ok(mao(d) === 7, 'descartei até 7: ' + mao(d)); ok(!cemit(d).includes(GB) && !cemit(d).includes(OR), 'descartados não ficam no cemitério: ' + cemit(d)); ok(exilado(d, GB) || exilado(d, OR), 'foram ao exílio');
});

// ---------- Pinnacle Monk ----------
prova('Pinnacle Monk', '2/2 destreza; ao entrar, devolve instantânea ou feitiço do seu cemitério; verso Mystic Peak: pague 3 ou entra virado, {T}: {R}', () => {
  const X = 'Pinnacle Monk';
  const e = cena({ campo: terrenos(5, 0, MT), mao: [[0, X], [0, SR], A] }); noCemit(e, LB); noCemit(e, DV); noCemit(e, GB); noCemit(e, SH, 1); const al: string[] = []; joga(e, X, listaAlvos(e, al, alvoN(e, DV))); ok(naMaoTem(e, DV), 'o feitiço voltou'); ok(!al.includes(GB) && !al.includes(SH), 'só instantânea/feitiço meu: ' + al); const o = objN(e, 0, X); igual(pt(e, o), [2, 2]);
  const p = cena({ campo: [[0, X], [0, 'Wastes']], mao: [[0, SR], [0, GB], A] }); joga(p, SR); igual(pt(p, objN(p, 0, X)), [3, 3], 'destreza com mágica não criatura'); andaAte(p, 'manutencao'); igual(pt(p, objN(p, 0, X)), [2, 2]);
  const c = cena({ campo: [[0, X], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(c, GB); igual(pt(c, objN(c, 0, X)), [2, 2], 'criatura não dispara');
  const verso = (paga: boolean) => { const v = cena({ mao: [[0, X], A] }); v.turno.feito = false; M.avancar(v); respE(v, (q: any) => q.a === 'terreno' && !!v.objs[q.id].n.match(/Pinnacle|Mystic/)); for (let g = 0; v.perg && v.perg.tipo !== 'acao' && g < 3; g++) M.responder(v, v.perg.ops.findIndex((q: any) => paga ? q.a === 'pagar' || q.a === 'sim' : q.a === 'naoPagar' || q.a === 'nao')); const t = v.objs[v.campo[v.campo.length - 1]]; return { v, t }; };
  const s = verso(true); igual(vida(s.v, 0), 37, 'paguei 3'); ok(!s.t.virada, 'entra desvirado'); igual(cores(pacotes(s.v, s.t)), 'R'); ok(M.temTipo(s.v, s.t, 'Land') && !M.temTipo(s.v, s.t, 'Creature'), 'é terreno');
  const n = verso(false); igual(vida(n.v, 0), 40); ok(n.t.virada, 'entra virado');
});
