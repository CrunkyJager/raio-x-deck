// src/motor/testes/prova/mesa-lote72.test.ts — T69 lote 72: 24 cartas da lista fixa do FARSEER (de Loyal Apprentice a Tocasia's Welcome).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Cada carta testada em tudo o que o Oracle diz.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, alvoObj } from './ajuda';
const LOG = process.env.LOG72;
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

prova('Loyal Apprentice', '2/1 ímpeto; no meu combate, se controlo meu comandante, crio Tóptero 1/1 voador artefato incolor com ímpeto até o fim do turno', () => {
  const X = 'Loyal Apprentice';
  const combate = (e: any) => { andaAte(e, 'inicioCombate'); if (!e.perg) M.avancar(e); resolveTudo(e); };
  const e = cena({ cmd: [HG], campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 1]); ok(kw(e, o, 'pressa'));
  e.por(0, HG, { obj: { cmd: true } }); limpa(e); combate(e); const f = fichas(e); igual(f.length, 1, 'um Tóptero'); const t = f[0]; igual(pt(e, t), [1, 1]); ok(kw(e, t, 'voar') && kw(e, t, 'pressa')); const d = M.dadoDe(e, t); ok(d.sub.includes('Thopter') && d.tipos.includes('Artifact') && d.tipos.includes('Creature') && !d.cores, 'artefato criatura incolor');
  andaAte(e, 'manutencao'); ok(!kw(e, t, 'pressa'), 'ímpeto só até o fim do turno'); combate(e); igual(e.turno.ativo, 1); igual(fichas(e).length, 1, 'no combate do oponente não');
  const s = cena({ cmd: [HG], campo: [[0, X], [0, GB]], mao: [A] }); combate(s); igual(fichas(s).length, 0, 'sem comandante no campo nada');
});
prova('Oran-Rief, the Vastwood', 'entra virado; {T}: {G}; {T}: +1/+1 em cada criatura verde que entrou neste turno', () => {
  const X = 'Oran-Rief, the Vastwood';
  const u = cena({ mao: [[0, X], A] }); terreno(u, X); ok(objN(u, 0, X).virada, 'entra virado');
  const e = cena({ campo: [[0, X], [0, GB]], mao: [A] }); igual(cores(manaDe(e, X)), 'G'); e.turno.n = 3;
  const n = entra(e, LE); const op = entra(e, GB, 1); const az = entra(e, 'Serra Angel'); meu(e, X);
  igual(marc(n), 1, 'verde nova'); igual(marc(op), 1, 'de qualquer jogador'); igual(marc(az), 0, 'branca não'); igual(marc(e.objs[e.campo.find((i: number) => e.objs[i].n === GB && e.objs[i].ctrl === 0)!]), 0, 'a antiga não'); ok(objN(e, 0, X).virada);
});
prova('Golgari Signet', '{1}, {T}: {B}{G}', () => {
  const X = 'Golgari Signet';
  const c = (n: string, terra: boolean) => podeConjurar(cena({ campo: terra ? [[0, X], [0, W]] : [[0, X]], mao: [[0, n], A] }), n);
  ok(c('Baleful Strix', true) === false, 'não faz azul'); ok(c('Sign in Blood', true) === false, 'um {B} só'); ok(c(GB, true), '{G} e genérico');  ok(!c(LE, false), 'sem o {1} não dá mana');
  ok(podeConjurar(cena({ campo: [[0, X], [0, W], [1, SR]], mao: [[0, "Assassin's Trophy"], A] }), "Assassin's Trophy"), '{B}{G} juntos');
});
prova('Aqueous Form', 'encante criatura; ela não pode ser bloqueada; quando ataca, vidência 1', () => {
  const X = 'Aqueous Form';
  const e = cena({ campo: [[0, IS], [0, HG], [1, 'Serra Angel'], [1, GB]], mao: [[0, X], A] }); joga(e, X, ou(alvoN(e, HG), (p: any) => p.tipo === 'encantar' ? p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === HG) : -1));
  ok(objN(e, 0, X), 'no campo'); noGrim(e, DM); const g = grim(e); const vis: string[] = [];
  const l: string[] = []; const atk = objN(e, 0, HG); ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } if (p.tipo !== 'acao') vis.push(p.tipo); return -1; });
  igual(l, [], 'ninguém bloqueia'); ok(vis.length, 'vidência perguntou'); igual(grim(e), g, 'vidência não tira carta'); igual(vida(e, 1), 37);
  morre(e, atk); ok(cemit(e).includes(X), 'aura vai ao cemitério');
});
prova('Revitalizing Repast', '+1/+1 marcador e indestrutível até o fim do turno; atrás, terreno que entra virado e faz {B} ou {G}', () => {
  const X = 'Revitalizing Repast';
  for (const t of [SW, FO]) { const e = cena({ campo: [[0, t], [1, GB]], mao: [[0, X], A] }); joga(e, X, alvoN(e, GB)); const g = objN(e, 1, GB); igual(marc(g), 1); ok(kw(e, g, 'indestrutivel'), 'indestrutível (qualquer criatura)'); andaAte(e, 'manutencao'); ok(!kw(e, g, 'indestrutivel'), 'só neste turno'); igual(marc(g), 1); }
  ok(!podeConjurar(cena({ campo: [[0, IS], [0, GB]], mao: [[0, X], A] }), X), '{B/G}');
  const u = cena({ mao: [[0, X], A] }); face(u, X); const o = objN(u, 0, X) || u.objs[u.campo[0]]; ok(o, 'virou terreno'); ok(o.virada, 'entra virado'); o.virada = false; limpa(u); igual(cores(pacotes(u, o)), 'BG');
});
prova("Elspeth, Sun's Champion", 'lealdade 4; +1 três Soldados 1/1 brancos; −3 destrói todas as de poder 4+; −7 emblema +2/+2 e voar', () => {
  const X = "Elspeth, Sun's Champion";
  const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); o.marc = { loyalty: 4 } as any; limpa(e); meu(e, X); const f = fichas(e); igual(f.length, 3); igual(pt(e, f[0]), [1, 1]); const d = M.dadoDe(e, f[0]); ok(d.sub.includes('Soldier') && d.cores === 'W', 'Soldado branco'); igual(marc(o, 'loyalty'), 5); ok(!podeAtivar(e, X), 'uma por turno');
  const c = cena({ jogs: 2, campo: [...terrenos(6, 0, PL), [0, DM], [0, HG], [1, 'Serra Angel'], [1, GB]], mao: [[0, X], A] }); joga(c, X); igual(marc(objN(c, 0, X), 'loyalty'), 4, 'entra com 4'); meu(c, X, () => -1, 1);
  ok(cemit(c).includes(DM) && cemit(c, 1).includes('Serra Angel'), 'poder 4+ dos dois lados'); ok(objN(c, 0, HG) && objN(c, 1, GB), 'menores ficam'); igual(marc(objN(c, 0, X), 'loyalty'), 1);
  const u = cena({ campo: [[0, X], [0, GB], [1, HG]], mao: [A] }); const p = objN(u, 0, X); p.marc = { loyalty: 7 } as any; limpa(u); meu(u, X, () => -1, 2); ok(cemit(u).includes(X), 'lealdade 0'); const g = objN(u, 0, GB); igual(pt(u, g), [4, 4]); ok(kw(u, g, 'voar')); igual(pt(u, objN(u, 1, HG)), [3, 3], 'só as minhas'); const n = entra(u, LE); igual(pt(u, n), [3, 3], 'novas também'); andaAte(u, 'manutencao'); igual(pt(u, g), [4, 4], 'emblema fica');
});
prova('Valley Floodcaller', 'lampejo; mágicas que não são criatura como lampejo; ao conjurar uma, Aves, Sapos, Lontras e Ratos meus +1/+1 e desviram', () => {
  const X = 'Valley Floodcaller';
  const e = cena({ campo: [[0, X], [0, 'Changeling Outcast'], [0, GB], [1, 'Changeling Outcast'], ...terrenos(3, 0, IS)], mao: [[0, 'Opt'], A] });
  const l = objN(e, 0, X), c = objN(e, 0, 'Changeling Outcast'), g = objN(e, 0, GB), op = objN(e, 1, 'Changeling Outcast'); for (const o of [l, c, g, op]) o.virada = true;
  joga(e, 'Opt'); igual(pt(e, l), [3, 3]); igual(pt(e, c), [2, 2]); ok(!l.virada && !c.virada, 'desviram'); igual(pt(e, g), [2, 2], 'Urso não'); ok(g.virada); igual(pt(e, op), [1, 1], 'do oponente não'); ok(op.virada);
  andaAte(e, 'manutencao'); igual(pt(e, l), [2, 2], 'só no turno');
  const k = cena({ campo: [[0, X], ...terrenos(2, 0, FO)], mao: [[0, GB], A] }); joga(k, GB); igual(pt(k, objN(k, 0, X)), [2, 2], 'criatura não dispara');
  const s = cena({ campo: [[0, X], ...terrenos(3, 0, IS)], mao: [[0, DV], A] }); oponenteConjura(s, LB, 1, MT, alvoJ(0)); ok(naVez(s, DV), 'feitiço como lampejo');
  const n = cena({ campo: [[0, X], ...terrenos(2, 0, FO)], mao: [[0, GB], A] }); oponenteConjura(n, LB, 1, MT, alvoJ(0)); ok(!naVez(n, GB), 'criatura não ganha lampejo');
  const f = cena({ campo: terrenos(3, 0, IS), mao: [[0, X], A] }); oponenteConjura(f, LB, 1, MT, alvoJ(0)); ok(naVez(f, X), 'a própria tem lampejo');
});
prova('Sunbillow Verge', '{T}: {W}; {T}: {R} só se controlo Montanha ou Planície', () => {
  const X = 'Sunbillow Verge';
  const com = (...c: any[]) => cores(manaDe(cena({ campo: [[0, X], ...c], mao: [A] }), X));
  igual(com(), 'W'); igual(com([0, MT]), 'WR'); igual(com([0, PL]), 'WR'); igual(com([0, 'Elegant Parlor']), 'WR'); igual(com([0, FO]), 'W'); igual(com([1, MT], [1, PL]), 'W');
  const u = cena({ mao: [[0, X], A] }); terreno(u, X); ok(!objN(u, 0, X).virada);
});
prova('Leyline of Anticipation', 'mágicas como se tivessem lampejo (inclusive criatura); conjurável por {2}{U}{U}', () => {
  const X = 'Leyline of Anticipation';
  const cen = (com: boolean) => cena({ campo: [...(com ? [[0, X]] : []), ...terrenos(2, 0, FO), ...terrenos(3, 0, IS)], mao: [[0, GB], [0, DV], A] });
  for (const com of [true, false]) { const e = cen(com); oponenteConjura(e, LB, 1, MT, alvoJ(0)); igual(naVez(e, GB), com, 'criatura'); igual(naVez(e, DV), com, 'feitiço'); }
  const c = cena({ campo: terrenos(4, 0, IS), mao: [[0, X], A] }); joga(c, X); ok(objN(c, 0, X));
  const o = cena({ campo: [[1, X], ...terrenos(2, 0, FO)], mao: [[0, GB], A] }); oponenteConjura(o, LB, 1, MT, alvoJ(0)); ok(!naVez(o, GB), 'só o controlador');
});
prova('Leyline of Anticipation', 'com ela na mão inicial posso começar o jogo com ela no campo', () => {
  const e: any = M.novoJogo([{ comandante: [], cartas: Array(30).fill('Leyline of Anticipation') }, { comandante: [], cartas: Array(30).fill(W) }] as any, { semente: 3 });
  for (let g = 0; g < 60 && !e.fim; g++) { M.avancar(e); if (e.campo.length || (e.turno.n > 0 && e.perg?.tipo === 'acao')) break; const p = e.perg; if (!p) break; const k = p.ops.findIndex((o: any) => o.a === 'sim' || o.a === 'comecar' || o.a === 'campo' || o.v === true); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p)); }
  ok(e.campo.some((i: number) => e.objs[i].n === 'Leyline of Anticipation'), 'começou no campo: ' + JSON.stringify(e.perg?.ops).slice(0, 200));
});
prova('Isochron Scepter', 'ao entrar posso exilar instantânea VM 2- da mão; {2},{T}: copio e posso conjurar a cópia de graça, repetidamente', () => {
  const X = 'Isochron Scepter';
  const e = cena({ campo: terrenos(4, 0, W), mao: [[0, X], [0, LB], [0, DV], [0, 'Fact or Fiction'], A] }); const ofer: string[] = [];
  joga(e, X, p => { if (p.tipo === 'acao') return -1; if (p.tipo === 'talvez') return sim(true)(p); ofer.push(...p.ops.filter((o: any) => o.id !== undefined || o.o !== undefined).map((o: any) => e.objs[o.id ?? o.o].n)); return escolhe(e, LB)(p); });
  ok(exil(e).includes(LB), 'imprimiu'); ok(!ofer.includes(DV) && !ofer.includes('Fact or Fiction'), 'só instantânea VM 2-: ' + ofer);
  const f = ou(opJogar, sim(true), alvoJ(1)); meu(e, X, f); igual(vida(e, 1), 37, 'a cópia deu 3'); ok(exil(e).includes(LB), 'o original fica no exílio'); ok(!cemit(e).includes(LB), 'cópia some');
  ok(!podeAtivar(e, X), 'virado'); objN(e, 0, X).virada = false; for (const i of e.campo) e.objs[i].virada = false; limpa(e); meu(e, X, f); igual(vida(e, 1), 34, 'de novo');
  for (const i of e.campo) e.objs[i].virada = false; limpa(e); meu(e, X, ou(naoJogar, sim(false))); igual(vida(e, 1), 34, 'posso não conjurar');
  const n = cena({ campo: terrenos(2, 0, W), mao: [[0, X], [0, LB], A] }); joga(n, X, sim(false)); ok(naMaoTem(n, LB), 'pode não imprimir');
});
prova('Vanquish the Horde', 'custa {1} a menos por criatura no campo; destrói todas', () => {
  const X = 'Vanquish the Horde';
  const cen = (t: number) => cena({ campo: [...terrenos(t, 0, PL), [0, GB], [0, HG], [1, GB], [1, DM], [1, SR]], mao: [[0, X], A] });
  ok(!podeConjurar(cen(3), X), '8-4=4'); const e = cen(4); ok(podeConjurar(e, X), 'quatro terrenos'); limpa(e); joga(e, X);
  ok(cemit(e).includes(GB) && cemit(e).includes(HG) && cemit(e, 1).includes(GB) && cemit(e, 1).includes(DM)); ok(objN(e, 1, SR), 'artefato fica');
  ok(!podeConjurar(cena({ campo: [[0, PL], ...Array(9).fill([1, GB])], mao: [[0, X], A] }), X), '{W}{W} não reduz');
});
prova('Eldritch Evolution', 'sacrifique criatura; busque criatura VM até 2+VM dela, ponha no campo, embaralhe, exile a mágica', () => {
  const X = 'Eldritch Evolution';
  const e = cena({ campo: [...terrenos(3, 0, FO), [0, GB]], mao: [[0, X], A] }); for (const n of [DM, HG, LB, 'Serra Angel']) noGrim(e, n); const ofer: string[] = []; const g = grim(e);
  joga(e, X, p => { if (p.tipo === 'buscar') ofer.push(...p.ops.filter((o: any) => o.id !== undefined || o.o !== undefined).map((o: any) => e.objs[o.id ?? o.o].n)); return escolhe(e, HG, GB)(p); });
  ok(cemit(e).includes(GB), 'sacrificado'); ok(objN(e, 0, HG), 'VM 4 = 2+2'); ok(!ofer.includes(DM) && !ofer.includes('Serra Angel') && !ofer.includes(LB), 'só criatura VM 4-: ' + ofer); ok(exil(e).includes(X) && !cemit(e).includes(X), 'exilada'); igual(grim(e), g - 1);
  ok(!podeConjurar(cena({ campo: terrenos(3, 0, FO), mao: [[0, X], A] }), X), 'sem criatura não conjuro');
});
prova("Soul's Attendant", 'quando outra criatura entra, posso ganhar 1', () => {
  const X = "Soul's Attendant";
  const e = cena({ campo: [[0, X]], mao: [A] }); entra(e, GB, 0, sim(true)); igual(vida(e, 0), 41); entra(e, GB, 1, sim(true)); igual(vida(e, 0), 42, 'do oponente também'); entra(e, SR, 0, sim(true)); igual(vida(e, 0), 42, 'artefato não'); entra(e, GB, 0, sim(false)); igual(vida(e, 0), 42, 'posso recusar');
  const s = cena({ campo: [[0, PL]], mao: [[0, X], A] }); joga(s, X, sim(true)); igual(vida(s, 0), 40, 'ele mesmo não');
});
prova('Elegant Parlor', 'Montanha Planície: {R} ou {W}; entra virado; ao entrar, vigiar 1', () => {
  const X = 'Elegant Parlor';
  for (const tira of [true, false]) { const e = cena({ mao: [[0, X], A] }); noGrim(e, HG); const g = grim(e); const vis: string[] = []; terreno(e, X, p => { if (p.tipo === 'acao') return -1; vis.push(p.tipo); const k = p.ops.findIndex((o: any) => tira ? (o.a === 'cemiterio' || o.a === 'sim' || o.v === true || o.para === 'cemiterio') : (o.a === 'topo' || o.a === 'ficar' || o.a === 'nao' || o.a === 'pronto' || o.v === false)); return k; });
    ok(vis.length, 'vigiou'); const o = objN(e, 0, X); ok(o.virada); if (tira) { ok(cemit(e).includes(HG), 'para o cemitério: ' + vis); igual(grim(e), g - 1); } else { igual(topo(e), HG, 'ficou no topo'); igual(grim(e), g); }
    o.virada = false; limpa(e); igual(cores(pacotes(e, o)), 'WR'); const d = M.dadoDe(e, o); ok(d.sub.includes('Mountain') && d.sub.includes('Plains')); }
});
prova('Sylvan Safekeeper', 'sacrifique um terreno: criatura minha ganha manto até o fim do turno', () => {
  const X = 'Sylvan Safekeeper';
  const e = cena({ campo: [[0, X], [0, GB], [1, HG], [0, FO], [0, FO]], mao: [A] }); const al: string[] = []; meu(e, X, listaAlvos(e, al, alvoN(e, GB))); const g = objN(e, 0, GB); ok(kw(e, g, 'manto'), 'manto'); ok(!al.includes(HG), 'só minhas: ' + al); igual(conta(e, FO), 1, 'um terreno sacrificado');
  oponenteConjura(e, LB, 1, MT, (p: any) => { if (p.tipo !== 'alvo') return -1; ok(!p.ops.some((o: any) => o.o === g.id), 'oponente não mira'); return p.ops.findIndex((o: any) => o.jog === 0); });
  limpa(e); e.pilha = []; e.turno.ativo = 0; andaAte(e, 'manutencao'); ok(!kw(e, g, 'manto'), 'só no turno');
  const s = cena({ campo: [[0, X]], mao: [A] }); ok(!podeAtivar(s, X), 'sem terreno não');
});
prova('Drannith Magistrate', 'oponentes não conjuram de fora da mão (cemitério, exílio, comando); eu sim; da mão deles sim', () => {
  const X = 'Drannith Magistrate';
  const cenaOp = (com: boolean) => { const e = cena({ cmd: [undefined, HG], campo: [...(com ? [[0, X]] : []), ...terrenos(6, 1, MT)], mao: [A] }); e.por(1, 'Faithless Looting', { zona: 'cemiterio' }); e.por(1, GB, { zona: 'mao' }); e.por(1, FO); e.por(1, FO); e.turno.ativo = 1; limpa(e); M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n); };
  const sem = cenaOp(false); ok(sem.includes(HG) && sem.includes('Faithless Looting'), 'controle sem ele: ' + sem); const com = cenaOp(true); ok(!com.includes(HG), 'comandante não: ' + com); ok(!com.includes('Faithless Looting'), 'retrospectiva não'); ok(com.includes(GB), 'da mão sim');
  const m = cena({ cmd: [HG], campo: [[0, X], ...terrenos(6, 0, MT)], mao: [A] }); ok(podeConjurar(m, HG), 'eu posso o comandante'); igual(pt(m, objN(m, 0, X)), [1, 3]);
});
prova('Ferrous Lake', '{1}, {T}: {U}{R}', () => {
  const X = 'Ferrous Lake';
  const c = (n: string, terra: boolean) => podeConjurar(cena({ campo: terra ? [[0, X], [0, W]] : [[0, X]], mao: [[0, n], A] }), n);
  ok(c('Izzet Charm', true), 'U e R'); ok(!c(GB, true), 'não faz verde'); ok(!c(LB, false), 'sem {1} nada');
  const u = cena({ mao: [[0, X], A] }); terreno(u, X); ok(!objN(u, 0, X).virada);
});
prova('Castle Locthwain', 'entra virado a menos que eu controle Pântano; {B}; {1}{B}{B},{T}: compro e perco vida igual às cartas na mão', () => {
  const X = 'Castle Locthwain';
  const ent = (...c: any[]) => { const e = cena({ campo: c, mao: [[0, X], A] }); terreno(e, X); return objN(e, 0, X).virada; };
  ok(ent()); ok(!ent([0, SW])); ok(!ent([0, 'Overgrown Tomb'])); ok(ent([1, SW]));
  igual(cores(manaDe(cena({ campo: [[0, X]], mao: [A] }), X)), 'B');
  const e = cena({ campo: [[0, X], ...terrenos(3, 0, SW)], mao: [A, [0, GB], [0, HG]] }); const m = mao(e); meu(e, X); igual(mao(e), m + 1); igual(vida(e, 0), 40 - (m + 1), 'conta depois de comprar'); ok(objN(e, 0, X).virada);
  ok(!podeAtivar(cena({ campo: [[0, X], ...terrenos(2, 0, SW)], mao: [A] }), X), 'custa 3 além do próprio');
});
prova('Dryad Arbor', 'terreno criatura Floresta Dríade 1/1 verde; não é mágica; {T}: {G}, com enjoo de invocação', () => {
  const X = 'Dryad Arbor';
  const e = cena({ mao: [[0, X], A] }); ok(!podeConjurar(e, X), 'não se conjura'); limpa(e); terreno(e, X); const o = objN(e, 0, X); const d = M.dadoDe(e, o); ok(d.tipos.includes('Land') && d.tipos.includes('Creature') && d.sub.includes('Forest') && d.sub.includes('Dryad')); igual(pt(e, o), [1, 1]); igual(d.cores, 'G');
  limpa(e); igual(pacotes(e, o).length, 0, 'enjoada não dá mana'); proximoMeu(e); igual(cores(pacotes(e, o)), 'G');
  ataca(e, X); igual(vida(e, 1), 39, 'ataca'); morre(e, o); ok(cemit(e).includes(X));
});
prova('Enduring Tenacity', '4/3; quando ganho vida, o oponente alvo perde igual; ao morrer como criatura volta só como encantamento', () => {
  const X = 'Enduring Tenacity';
  const ganha = (e: any, f = (_p: any) => -1) => { joga(e, 'Voyage Home', f); };
  const e = cena({ jogs: 3, campo: [[0, X], ...terrenos(7, 0, PL), ...terrenos(7, 0, IS)], mao: [[0, 'Voyage Home'], [0, 'Voyage Home'], A] }); const o = objN(e, 0, X); igual(pt(e, o), [4, 3]); const al: string[] = []; ganha(e, listaAlvos(e, al, alvoJ(2))); igual(vida(e, 0), 43); igual([vida(e, 1), vida(e, 2)], [40, 37], 'alvo: ' + al);
  morre(e, o); const v = objN(e, 0, X); ok(v, 'voltou'); const d = M.dadoDe(e, v); ok(d.tipos.includes('Enchantment') && !d.tipos.includes('Creature'), '' + d.tipos); ganha(e, alvoJ(1)); igual(vida(e, 1), 37, 'continua drenando'); morre(e, v); ok(cemit(e).includes(X) && !objN(e, 0, X), 'não volta de novo');
  const r = cena({ campo: [[1, X]], mao: [A] }); const t = objN(r, 1, X); t.ctrl = 0; limpa(r); morre(r, t); ok(objN(r, 1, X), 'volta sob o controle do dono');
});
prova('Spinerock Knoll', 'esconderijo 4; entra virado; {R}; {R},{T}: jogo a carta exilada de graça se um oponente tomou 7+ neste turno', () => {
  const X = 'Spinerock Knoll';
  const cen = () => { const e = cena({ campo: terrenos(5, 0, MT), mao: [[0, X], [0, LB], [0, LB], [0, LB], A] }); noGrim(e, DM); const g = grim(e); terreno(e, X, escolhe(e, DM)); ok(exil(e).includes(DM), 'escondeu'); igual(grim(e), g - 1); const o = objN(e, 0, X); ok(o.virada); o.virada = false; limpa(e); return e; };
  const ativaEsc = (e: any) => { if (!podeAtivar(e, X)) return; meu(e, X, ou(opJogar, sim(true))); };
  const e = cen(); igual(cores(pacotes(e, objN(e, 0, X))), 'R'); for (let i = 0; i < 2; i++) { joga(e, LB, alvoJ(1)); limpa(e); } ativaEsc(e); ok(!objN(e, 0, DM), '6 de dano não basta');
  objN(e, 0, X).virada = false; limpa(e); joga(e, LB, alvoJ(1)); limpa(e); ativaEsc(e); ok(objN(e, 0, DM), '9 de dano: jogo o Dreadmaw de graça');
});
prova('Irrigated Farmland', 'Planície Ilha: {W} ou {U}; entra virado; ciclar {2}', () => {
  const X = 'Irrigated Farmland';
  const e = cena({ mao: [[0, X], A] }); terreno(e, X); const o = objN(e, 0, X); ok(o.virada); o.virada = false; limpa(e); igual(cores(pacotes(e, o)), 'WU'); const d = M.dadoDe(e, o); ok(d.sub.includes('Plains') && d.sub.includes('Island'));
  const c = cena({ campo: terrenos(2, 0, W), mao: [[0, X], A] }); const m = mao(c); const g = grim(c); ciclar(c, X); ok(cemit(c).includes(X)); igual(mao(c), m); igual(grim(c), g - 1);
});
prova('High Tide', 'até o fim do turno, todo jogador que virar Ilha por mana adiciona {U} a mais', () => {
  const X = 'High Tide';
  const cen = () => cena({ campo: terrenos(3, 0, IS), mao: [[0, X], [0, 'Fact or Fiction'], A] });
  const e = cen(); joga(e, X); respE(e, (o: any) => o.a === 'mana'); igual((e.jogs[0] as any).reserva.U, 2, 'uma Ilha = {U}{U}'); respE(e, (o: any) => o.a === 'mana'); igual((e.jogs[0] as any).reserva.U, 4);
  const p = cen(); joga(p, X); ok(podeConjurar(p, 'Fact or Fiction'), 'duas Ilhas pagam 4');
  const o = cena({ campo: [[0, IS], ...terrenos(2, 1, IS)], mao: [[0, X], A] }); joga(o, X); o.por(1, 'Fact or Fiction', { zona: 'mao' }); o.turno.ativo = 1; limpa(o); M.avancar(o); ok(o.perg.ops.some((q: any) => q.a === 'conjurar' && o.objs[q.id].n === 'Fact or Fiction'), 'o oponente também dobra');
  const d = cen(); joga(d, X); meuTurno(d); for (const i of d.campo) d.objs[i].virada = false; limpa(d); ok(!podeConjurar(d, 'Fact or Fiction'), 'acaba no fim do turno');
  const w = cena({ campo: [[0, IS], [0, W]], mao: [[0, X], [0, X], A] }); joga(w, X); w.objs[w.campo[0]].virada = false; limpa(w); joga(w, X); for (const i of w.campo) w.objs[i].virada = false; (w.jogs[0] as any).reserva.U = 0; limpa(w); M.avancar(w);
  respE(w, (q: any) => q.a === 'mana' && w.objs[q.id].n === IS); igual((w.jogs[0] as any).reserva.U, 3, 'duas High Tide somam {U}{U} extras'); respE(w, (q: any) => q.a === 'mana' && w.objs[q.id].n === W); igual((w.jogs[0] as any).reserva.U, 3, 'Wastes não é Ilha');
});
prova("Tocasia's Welcome", 'quando criaturas minhas de VM 3 ou menos entram, compro uma; uma vez por turno', () => {
  const X = "Tocasia's Welcome";
  const e = cena({ campo: [[0, X]], mao: [A] }); const m = mao(e); entra(e, HG); igual(mao(e), m, 'VM 4 não'); entra(e, GB, 1); igual(mao(e), m, 'do oponente não'); entra(e, GB); igual(mao(e), m + 1); entra(e, LE); igual(mao(e), m + 1, 'uma por turno'); andaAte(e, 'manutencao'); const q = mao(e); entra(e, LE); igual(mao(e), q + 1, 'no turno seguinte de novo');
  const t = cena({ campo: [[0, X], ...terrenos(2, 0, MT)], mao: [[0, 'Dragon Fodder'], A] }); const r = mao(t); joga(t, 'Dragon Fodder'); igual(mao(t), r - 1 + 1, 'duas fichas juntas: uma carta');
});
