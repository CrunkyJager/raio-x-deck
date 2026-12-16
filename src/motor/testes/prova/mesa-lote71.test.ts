// src/motor/testes/prova/mesa-lote71.test.ts — T69 lote 71: 24 cartas da lista fixa do FARSEER (de Sundering Eruption a Forbidden Orchard).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Cada carta testada em tudo o que o Oracle diz.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, alvoObj } from './ajuda';
const LOG = process.env.LOG71;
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

// ---------- mágicas ----------
prova('Sundering Eruption', 'destrua o terreno alvo; o controlador pode buscar um básico virado; quem não voa não bloqueia neste turno; atrás é terreno que paga 3 de vida ou entra virado; {T}: {R}', () => {
  const X = 'Sundering Eruption';
  const cen = () => { const e = cena({ campo: [...terrenos(3, 0, MT), [0, HG], [1, 'Hallowed Fountain'], [1, GB], [1, 'Serra Angel']], mao: [[0, X], A] }); noGrim(e, 'Overgrown Tomb', 1); noGrim(e, IS, 1); return e; };
  const e = cen(); const quem: number[] = []; const ofer: string[] = []; joga(e, X, p => { if (p.tipo === 'buscar') { quem.push(p.j); ofer.push(...p.ops.filter((o: any) => o.id !== undefined || o.o !== undefined).map((o: any) => e.objs[o.id ?? o.o].n)); } const k = alvoN(e, 'Hallowed Fountain')(p); return k >= 0 ? k : p.tipo === 'buscar' ? escolhe(e, IS)(p) : -1; });
  ok(cemit(e, 1).includes('Hallowed Fountain'), 'destruído'); ok(objN(e, 1, IS)?.virada, 'básico virado'); igual(quem[0], 1, 'o dono do terreno busca'); ok(!ofer.includes('Overgrown Tomb'), 'só básico: ' + ofer);
  const l = bloqueadores(e, HG); ok(!l.includes(GB), 'sem voar não bloqueia: ' + l); ok(l.includes('Serra Angel'), 'voador bloqueia: ' + l);
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); for (const i of e.campo) e.objs[i].virada = false; e.perg = null!; ok(bloqueadores(e, HG).includes(GB), 'só neste turno');
  const n = cen(); joga(n, X, p => alvoN(n, 'Hallowed Fountain')(p) >= 0 ? alvoN(n, 'Hallowed Fountain')(p) : p.tipo === 'talvez' ? sim(false)(p) : p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.a === 'nao') : -1); ok(!objN(n, 1, IS), 'pode não buscar');
  const m = cena({ campo: [...terrenos(3, 0, MT), [0, W]], mao: [[0, X], A] }); noGrim(m, FO); joga(m, X, ou(alvoN(m, W), escolhe(m, FO))); ok(cemit(m).includes(W) && objN(m, 0, FO)?.virada, 'no meu terreno eu busco');
  for (const s of [true, false]) { const v = cena({ mao: [[0, X], A] }); face(v, X, pagaVida(s)); const o = objN(v, 0, X); igual(vida(v, 0), s ? 37 : 40); igual(o.virada, !s); o.virada = false; igual(cores(pacotes(v, o)), 'R'); }
});
prova('Chain Reaction', 'X de dano a cada criatura, X = número de criaturas no campo', () => {
  const X = 'Chain Reaction';
  const e = cena({ campo: [...terrenos(4, 0, MT), [0, HG], [0, DM], [1, GB], [1, 'Serra Angel']], mao: [[0, X], A] }); joga(e, X);
  ok(cemit(e).includes(HG) && cemit(e, 1).includes(GB) && cemit(e, 1).includes('Serra Angel'), '4 criaturas: 4 de dano'); igual(objN(e, 0, DM).dano, 4); igual([vida(e, 0), vida(e, 1)], [40, 40], 'jogadores não');
  const d = cena({ campo: [...terrenos(4, 0, MT), [0, HG], [1, HG]], mao: [[0, X], A] }); joga(d, X); ok(objN(d, 0, HG) && objN(d, 1, HG), '2 criaturas: 2 de dano não mata 3/3'); igual(objN(d, 1, HG).dano, 2);
});
prova('Fact or Fiction', 'revele cinco do topo; um oponente separa em duas pilhas; uma vai à mão, a outra ao cemitério', () => {
  const X = 'Fact or Fiction'; const cs = [GB, HG, LB, DV, SR];
  const e = cena({ campo: terrenos(4, 0, IS), mao: [[0, X], A] }); for (const n of cs) noGrim(e, n); const g = grim(e); const m = mao(e); const perg: string[] = [];
  joga(e, X, p => { if (p.tipo !== 'acao') perg.push(p.tipo + ':' + p.j); return -1; });
  igual(grim(e), g - 5); const naM = cs.filter(n => naMaoTem(e, n)), noC = cs.filter(n => cemit(e).includes(n)); igual(naM.length + noC.length, 5, 'as cinco saíram: ' + naM + ' / ' + noC); igual(mao(e), m - 1 + naM.length); ok(perg.some(p => p.endsWith(':1')), 'o oponente separa: ' + perg); ok(perg.some(p => p.endsWith(':0')), 'eu escolho a pilha: ' + perg);
});
prova("Narset's Reversal", 'copie a instantânea/feitiço alvo e devolva a original à mão do dono; posso escolher novos alvos da cópia', () => {
  const X = "Narset's Reversal";
  const e = cena({ campo: terrenos(2, 0, IS), mao: [[0, X], A] }); oponenteConjura(e, LB, 1, MT, alvoJ(0)); conj(e, X); resolveTudo(e, loga(ou(sim(true), p => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === 1 || (o.o !== undefined && e.objs[o.o].n === LB))) : -1)));
  igual([vida(e, 0), vida(e, 1)], [40, 37], 'a cópia foi para ele'); ok(naMaoTem(e, LB, 1), 'original voltou à mão dele'); ok(!cemit(e, 1).includes(LB)); ok(cemit(e).includes(X));
  const k = cena({ campo: terrenos(2, 0, IS), mao: [[0, X], A] }); oponenteConjura(k, LB, 1, MT, alvoJ(0)); conj(k, X); resolveTudo(k, loga(ou(sim(false), p => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => (o.o !== undefined && k.objs[o.o].n === LB) || o.jog === 0)) : -1))); igual(vida(k, 0), 37, 'posso manter o alvo'); ok(naMaoTem(k, LB, 1));
  const c = cena({ campo: terrenos(2, 0, IS), mao: [[0, X], A] }); oponenteConjura(c, GB, 2, FO); ok(!podeConj2(c, X), 'mágica de criatura não');
});
prova('Grim Tutor', 'busque um card, ponha na mão, embaralhe; perco 3 de vida', () => {
  const X = 'Grim Tutor';
  for (const n of [GB, LB, FO]) { const e = cena({ campo: terrenos(3, 0, SW), mao: [[0, X], A] }); noGrim(e, n); const g = grim(e); joga(e, X, escolhe(e, n)); ok(naMaoTem(e, n), 'na mão: ' + n); igual(vida(e, 0), 37); igual(vida(e, 1), 40); igual(grim(e), g - 1); }
  ok(!podeConjurar(cena({ campo: terrenos(2, 0, SW), mao: [[0, X], A] }), X), 'custa 3');
});
reprovada('Cloudshift', 'exile a criatura alvo que controlo e devolva-a ao campo sob o meu controle', 'criatura do oponente que controlo (Act of Treason) volta para o dono em vez de voltar sob o meu controle. Com criatura minha, ficha e alvos sai certo', () => {
  const X = 'Cloudshift';
  const e = cena({ campo: [[0, PL], [1, GB]], mao: [[0, X], A] }); const w = e.por(0, 'Imperial Recruiter'); w.marc = { '+1/+1': 2 } as any; w.dano = 1; noGrim(e, GB); const al: string[] = []; joga(e, X, listaAlvos(e, al, ou(alvoN(e, 'Imperial Recruiter'), escolhe(e, GB))));
  const r = objN(e, 0, 'Imperial Recruiter'); ok(r, 'voltou'); igual(marc(r), 0, 'objeto novo: sem marcadores'); igual(r.dano, 0); ok(naMaoTem(e, GB), 'o "ao entrar" disparou de novo'); ok(!al.includes(GB) || al.length === 0, 'só as minhas: ' + al);
  const t = cena({ campo: [[0, PL], [0, PL], [0, MT], [0, MT]], mao: [[0, 'Dragon Fodder'], [0, X], A] }); joga(t, 'Dragon Fodder'); joga(t, X); igual(fichas(t).length, 1, 'a ficha exilada não volta');
  const d = cena({ campo: [[0, PL], ...terrenos(3, 0, MT), [1, HG]], mao: [[0, 'Act of Treason'], [0, X], A] }); joga(d, 'Act of Treason', alvoN(d, HG)); ok(objN(d, 0, HG), 'roubei'); d.por(0, PL); d.perg = null!; joga(d, X, alvoN(d, HG)); andaAte(d, 'manutencao'); ok(objN(d, 0, HG), 'volta sob o MEU controle e fica comigo depois do turno: ' + noCampo(d, 1));
});

// ---------- criaturas ----------
prova('Changeling Outcast', '1/1; todos os tipos de criatura; não bloqueia e não pode ser bloqueada', () => {
  const X = 'Changeling Outcast';
  const e = cena({ campo: [[0, X], [1, HG], [1, 'Serra Angel']], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [1, 1]); e.por(0, 'Elvish Archdruid'); igual(pt(e, o), [2, 2], 'é Elfo'); igual(bloqueadores(e, X), [], 'ninguém bloqueia');
  const m = cena({ mao: [[0, 'Goblin Matron'], A], campo: terrenos(3, 0, MT) }); noGrim(m, X); joga(m, 'Goblin Matron', escolhe(m, X)); ok(naMaoTem(m, X), 'no grimório também é Goblin');
  const b = cena({ campo: [[0, HG], [1, X]], mao: [A] }); ok(!bloqueadores(b, HG).includes(X), 'não bloqueia');
});
reprovada('Archivist of Oghma', '2/2 lampejo; quando um oponente procura no grimório, ganho 1 e compro', 'uma busca do oponente dispara duas vezes (ganho 2 e compro 2). Lampejo, 2/2 e a minha própria busca não disparar saem certos', () => {
  const X = 'Archivist of Oghma';
  const e = cena({ campo: [[0, X]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [2, 2]); const m = mao(e); noGrim(e, HG, 1); oponenteConjura(e, 'Diabolic Tutor', 4, SW); resolveTudo(e, loga(escolhe(e, HG))); igual(vida(e, 0), 41); igual(mao(e), m + 1);
  const n = cena({ campo: [[0, X], ...terrenos(4, 0, SW)], mao: [[0, 'Diabolic Tutor'], A] }); noGrim(n, HG); const q = mao(n); joga(n, 'Diabolic Tutor', escolhe(n, HG)); igual(vida(n, 0), 40, 'minha busca não'); igual(mao(n), q - 1 + 1);
  const f = cena({ campo: terrenos(2, 0, PL), mao: [[0, X], A] }); oponenteConjura(f, DV, 3); ok(podeConj2(f, X), 'lampejo');
});
prova('Imperial Recruiter', '1/1; ao entrar, busque criatura de poder 2 ou menos, revele, ponha na mão, embaralhe', () => {
  const X = 'Imperial Recruiter';
  const e = cena({ campo: terrenos(3, 0, MT), mao: [[0, X], A] }); noGrim(e, HG); noGrim(e, LB); noGrim(e, GB); const ofer: string[] = []; const g = grim(e); joga(e, X, p => { if (p.tipo === 'buscar') ofer.push(...p.ops.filter((o: any) => o.id !== undefined || o.o !== undefined).map((o: any) => e.objs[o.id ?? o.o].n)); return escolhe(e, GB)(p); });
  igual(pt(e, objN(e, 0, X)), [1, 1]); ok(naMaoTem(e, GB)); ok(!ofer.includes(HG) && !ofer.includes(LB), 'só poder 2-: ' + ofer); igual(grim(e), g - 1);
});
prova('Palladium Myr', '2/2; {T}: {C}{C}', () => {
  const X = 'Palladium Myr';
  const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 2]); ok(pacotes(e, o).some((p: any) => p.C === 2), 'duas incolores'); ok(M.dadoDe(e, o).tipos.includes('Artifact'));
  ok(podeConjurar(cena({ campo: [[0, X]], mao: [[0, 'Fire Diamond'], A] }), 'Fire Diamond'), 'paga {2}'); ok(!podeConjurar(cena({ campo: [[0, X, { doente: true }]], mao: [[0, 'Fire Diamond'], A] }), 'Fire Diamond'), 'enjoado não');
});
prova('Sheoldred, Whispering One', '6/6 andar no pântano; na minha manutenção devolvo criatura do meu cemitério; na de cada oponente ele sacrifica uma criatura', () => {
  const X = 'Sheoldred, Whispering One';
  const e = cena({ jogs: 3, campo: [[0, X], [1, GB], [1, HG], [1, SR], [2, GB]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [6, 6]); noCemit(e, DM); noCemit(e, LB); noCemit(e, 'Serra Angel', 1);
  const quem: number[] = []; const f = (p: any) => { if (p.tipo !== 'acao' && p.j === 1) quem.push(1); return p.j === 1 ? escolhe(e, GB)(p) : p.tipo === 'alvo' ? alvoN(e, DM)(p) : -1; };
  andaAte(e, 'manutencao'); if (!e.perg) M.avancar(e); resolveTudo(e, loga(f)); igual(e.turno.ativo, 1); ok(cemit(e, 1).includes(GB) && objN(e, 1, HG) && objN(e, 1, SR), 'o jogador 1 escolheu e sacrificou só uma criatura'); ok(quem.length, 'a escolha é dele'); ok(objN(e, 2, GB), 'o jogador 2 não na vez do 1'); ok(!objN(e, 0, DM), 'não devolvo na vez dele');
  andaAte(e, 'principal1', loga(f)); andaAte(e, 'manutencao', loga(f)); if (!e.perg) M.avancar(e); resolveTudo(e, loga(f)); igual(e.turno.ativo, 2); ok(cemit(e, 2).includes(GB));
  andaAte(e, 'principal1', loga(f)); andaAte(e, 'manutencao', loga(f)); if (!e.perg) M.avancar(e); resolveTudo(e, loga(f)); igual(e.turno.ativo, 0); ok(objN(e, 0, DM), 'devolvi o Dreadmaw'); ok(!noCampo(e, 0).includes('Serra Angel'), 'só do meu cemitério');
  for (const t of [SW, IS]) { const b = cena({ campo: [[0, X], [1, DM], [1, t]], mao: [A] }); const l = bloqueadores(b, X); igual(l.includes(DM), t === IS, 'andar no pântano com ' + t); }
});
prova('Mockingbird', '{X}{U} 1/1 voar; pode entrar como cópia de criatura com valor de mana até a mana gasta, sendo Ave e com voar', () => {
  const X = 'Mockingbird';
  const joga_ = (x: number, quer: boolean, alvo: string) => { const e = cena({ campo: [...terrenos(x + 1, 0, IS), [1, HG], [1, DM], [1, GB]], mao: [[0, X], A] }); const ofer: string[] = []; joga(e, X, p => { if (p.tipo === 'acao') return -1; if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.v === x || o.x === x || o.n === x); if (p.tipo === 'talvez') return sim(quer)(p); ofer.push(...p.ops.filter((o: any) => o.o !== undefined || o.id !== undefined).map((o: any) => e.objs[o.o ?? o.id]?.n)); if (!quer) return p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'nao' || o.a === 'pronto'); return escolhe(e, alvo)(p); }); return { e, ofer }; };
  const { e, ofer } = joga_(3, true, HG); const o = e.campo.map((i: number) => e.objs[i]).find((q: any) => q.ctrl === 0 && M.dadoDe(e, q).n !== IS)!; const d = M.dadoDe(e, o); igual(d.n, HG, 'copiou o Gigante (VM 4, gastei 4)'); igual(pt(e, o), [3, 3]); ok(d.sub.includes('Bird') && d.sub.includes('Giant'), 'Ave além de Gigante: ' + d.sub); ok(kw(e, o, 'voar')); ok(!ofer.includes(DM), 'VM 6 não: ' + ofer);
  const p = joga_(1, true, GB).e; const q = p.campo.map((i: number) => p.objs[i]).find((z: any) => z.ctrl === 0 && M.dadoDe(p, z).n !== IS)!; igual(M.dadoDe(p, q).n, GB, 'VM 2 com X=1');
  const n = joga_(3, false, HG).e; const m = objN(n, 0, X); ok(m, 'pode não copiar'); igual(pt(n, m), [1, 1]); ok(kw(n, m, 'voar'));
});
prova('Enduring Innocence', '2/1 vínculo com a vida; outra(s) criatura(s) de poder 2 ou menos: compre um, uma vez por turno; ao morrer como criatura volta como encantamento', () => {
  const X = 'Enduring Innocence';
  const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 1]); ok(kw(e, o, 'vinculoVida')); let m = mao(e);
  entra(e, HG); igual(mao(e), m, 'poder 3 não'); entra(e, GB, 1); igual(mao(e), m, 'do oponente não'); entra(e, GB); igual(mao(e), m + 1); entra(e, GB); igual(mao(e), m + 1, 'uma vez por turno');
  morre(e, o); const v = objN(e, 0, X); ok(v, 'voltou'); const d = M.dadoDe(e, v); ok(d.tipos.includes('Enchantment') && !d.tipos.includes('Creature'), 'só encantamento: ' + d.tipos);
  andaAte(e, 'manutencao'); m = mao(e); entra(e, GB); igual(mao(e), m + 1, 'como encantamento continua comprando');
  morre(e, v); ok(cemit(e).includes(X) && !objN(e, 0, X), 'já não era criatura: não volta');
  const s = cena({ campo: [...terrenos(3, 0, PL)], mao: [[0, X], A] }); const q = mao(s); joga(s, X); igual(mao(s), q - 1, 'ele mesmo não dispara');
});
prova('Elvish Spirit Guide', '3 manas 2/2; exile da mão: {G}', () => {
  const X = 'Elvish Spirit Guide';
  const e = cena({ mao: [[0, X], [0, LE]] }); M.avancar(e); respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === X); igual((e.jogs[0] as any).reserva.G, 1); joga(e, LE); ok(exil(e).includes(X), 'exilado da mão'); ok(objN(e, 0, LE));
  const c = cena({ campo: terrenos(3, 0, FO), mao: [[0, X], A] }); joga(c, X); igual(pt(c, objN(c, 0, X)), [2, 2]);
  const b = cena({ campo: [[0, X]], mao: [[0, LE], A] }); ok(!podeConjurar(b, LE), 'do campo não dá mana'); const g = cena({ mao: [A, [0, LE]] }); noCemit(g, X); ok(!podeConjurar(g, LE), 'do cemitério não');
});

// ---------- artefatos e encantamentos ----------
prova('Charcoal Diamond', 'entra virado; {T}: {B}', () => {
  const X = 'Charcoal Diamond';
  const e = cena({ campo: terrenos(2, 0, W), mao: [[0, X], A] }); joga(e, X); const o = objN(e, 0, X); ok(o.virada); proximoMeu(e); ok(!o.virada); igual(cores(pacotes(e, o)), 'B');
});
prova('Fire Diamond', 'entra virado; {T}: {R}', () => {
  const X = 'Fire Diamond';
  const e = cena({ campo: terrenos(2, 0, W), mao: [[0, X], A] }); joga(e, X); const o = objN(e, 0, X); ok(o.virada); proximoMeu(e); ok(!o.virada); igual(cores(pacotes(e, o)), 'R');
});
reprovada("Innkeeper's Talent", 'no meu combate, marcador +1/+1 em criatura minha; nível 2 dá resguardo {1} a permanentes com marcadores; nível 3 dobra marcadores que eu ponho', 'no nível 3 o veneno posto em jogador não dobra (infectar de 3 dá 3, devia dar 6). Marcador no combate, nível 2, dobrar marcadores em permanentes e velocidade de feitiço saem certos', () => {
  const X = "Innkeeper's Talent";
  const combate = (e: any, f = (_p: any) => -1) => { andaAte(e, 'inicioCombate', loga(f)); if (!e.perg) M.avancar(e); resolveTudo(e, loga(f)); };
  const e = cena({ campo: [[0, GB], [1, HG], ...terrenos(5, 0, FO)], mao: [[0, X], A] }); joga(e, X); const g = objN(e, 0, GB); const al: string[] = []; combate(e, listaAlvos(e, al, alvoN(e, GB))); igual(marc(g), 1); ok(!al.includes(HG), 'só minhas: ' + al);
  andaAte(e, 'manutencao'); combate(e); igual(e.turno.ativo, 1); igual(marc(g), 1, 'no combate do oponente não');
  meuTurno(e); for (const i of e.campo) e.objs[i].virada = false;
  ok(!M.temKw(e, g, 'resguardo'), 'nível 1 sem resguardo'); meu(e, X); ok(M.temKw(e, g, 'resguardo'), 'nível 2'); meu(e, X); combate(e, alvoN(e, GB)); igual(marc(g), 3, 'nível 3: dobra (1 + 2)');
  const r = cena({ campo: [[0, GB], ...terrenos(1, 0, FO)], mao: [A] }); r.por(0, X); objN(r, 0, GB).marc = { '+1/+1': 1 } as any; r.vCamada = (r.vCamada || 0) + 1; meu(r, X); oponenteConjura(r, LB, 1, MT, alvoN(r, GB)); resolveTudo(r, loga(p => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1)); ok(objN(r, 0, GB), 'resguardo anulou o Raio sem {1}');
  const s = cena({ campo: [[0, X], [0, 'Blighted Agent'], ...terrenos(5, 0, FO)], mao: [A] }); meu(s, X); meu(s, X); combate(s, alvoN(s, 'Blighted Agent')); andaAte(s, 'principal2'); igual(marc(objN(s, 0, 'Blighted Agent')), 2); igual((s.jogs[1] as any).veneno, 6, 'veneno em jogador também dobra (3 de poder)');
  // qualquer permanente meu dobra; os marcadores que o oponente põe nas coisas dele, não
  const o = cena({ campo: [[0, X], [0, 'Black Market'], [1, 'Black Market'], [0, GB], ...terrenos(6, 0, FO)], mao: [A] }); meu(o, X); meu(o, X); morre(o, objN(o, 0, GB)); igual(marc(objN(o, 0, 'Black Market'), 'charge'), 2, 'meu encantamento: dobra'); igual(marc(objN(o, 1, 'Black Market'), 'charge'), 1, 'o do oponente não');
  const f = cena({ campo: [[0, X], [0, MT], ...terrenos(5, 0, FO)], mao: [[0, LB]], passo: 'inicioCombate' }); ok(!podeAtivar(f, X), 'subir de nível só como feitiço: ' + f.turno.passo); igual(f.turno.passo, 'inicioCombate');
});
prova('Terrasymbiosis', 'quando ponho marcadores +1/+1 em criatura minha, posso comprar essa quantidade; só uma vez por turno', () => {
  const X = 'Terrasymbiosis'; const WB = 'Walking Ballista';
  const cen = () => cena({ campo: [[0, X], ...terrenos(8, 0, W)], mao: [[0, WB], [0, WB], A] });
  const x2 = (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 2 || o.x === 2 || o.n === 2) : -1;
  const e = cen(); const m = mao(e); joga(e, WB, ou(x2, sim(true))); const b = marc(objN(e, 0, WB)); ok(b >= 2, 'marcadores ' + b); igual(mao(e), m - 1 + b, 'compro um por marcador'); const q = mao(e); if (e.campo.length) { joga(e, WB, ou(x2, sim(true))); igual(mao(e), q - 1, 'uma vez por turno'); }
  const n = cen(); const r = mao(n); joga(n, WB, ou(x2, sim(false))); igual(mao(n), r - 1, 'posso recusar');
});
prova('Whip of Erebos', 'minhas criaturas têm vínculo com a vida; {2}{B}{B},{T}: devolva criatura do meu cemitério com ímpeto; exilada no próximo passo final ou se fosse sair; só como feitiço', () => {
  const X = 'Whip of Erebos';
  const cen = () => { const e = cena({ campo: [[0, X], [0, GB], [1, HG], ...terrenos(4, 0, SW)], mao: [A] }); noCemit(e, DM); noCemit(e, LB); noCemit(e, 'Serra Angel', 1); return e; };
  const e = cen(); ok(kw(e, objN(e, 0, GB), 'vinculoVida')); ok(!kw(e, objN(e, 1, HG), 'vinculoVida')); const al: string[] = []; meu(e, X, listaAlvos(e, al, alvoN(e, DM))); const d = objN(e, 0, DM); ok(d, 'voltou'); ok(kw(e, d, 'pressa')); ok(!al.includes(LB) && !al.includes('Serra Angel'), 'alvos: ' + al);
  ataca(e, DM); igual([vida(e, 0), vida(e, 1)], [46, 34], 'ataca já e ganho a vida'); andaAte(e, 'manutencao'); ok(!objN(e, 0, DM) && exil(e).includes(DM), 'exilado no passo final');
  const s = cen(); meu(s, X, alvoN(s, DM)); morre(s, objN(s, 0, DM)); ok(exil(s).includes(DM) && !cemit(s).includes(DM), 'se fosse sair, vai para o exílio');
  const c = cena({ campo: [[0, X], ...terrenos(4, 0, SW), [0, MT]], mao: [[0, LB]], passo: 'inicioCombate' }); noCemit(c, DM); ok(!podeAtivar(c, X), 'só como feitiço'); igual(c.turno.passo, 'inicioCombate');
});

// ---------- terrenos ----------
reprovada('Riveteers Overlook', 'ao entrar, sacrifique; então busque Pântano, Montanha ou Floresta básico, virado, e ganhe 1', 'é sacrificado ao entrar e o "quando fizer" não acontece: não busca o básico nem ganha 1', () => {
  const X = 'Riveteers Overlook';
  const e = cena({ mao: [[0, X], A] }); for (const n of ['Overgrown Tomb', IS, PL, MT]) noGrim(e, n); const ofer: string[] = []; terreno(e, X, p => { if (p.tipo === 'buscar') ofer.push(...p.ops.filter((o: any) => o.id !== undefined || o.o !== undefined).map((o: any) => e.objs[o.id ?? o.o].n)); return escolhe(e, MT)(p); });
  ok(cemit(e).includes(X), 'sacrificado'); ok(objN(e, 0, MT)?.virada); igual(vida(e, 0), 41); ok(!ofer.includes(IS) && !ofer.includes(PL) && !ofer.includes('Overgrown Tomb'), 'só os três básicos: ' + ofer);
});
reprovada('Castle Garenbrig', 'entra virado a menos que eu controle Floresta; {T}: {G}; {2}{G}{G},{T}: seis {G} só para criaturas', 'a habilidade {2}{G}{G},{T}: seis {G} não é usada nem oferecida (Colossal Dreadmaw não é conjurável com o Castle e quatro Florestas). Entrar virado e {G} saem certos', () => {
  const X = 'Castle Garenbrig';
  const ent = (...c: any[]) => { const e = cena({ campo: c, mao: [[0, X], A] }); terreno(e, X); return { e, o: objN(e, 0, X) }; };
  ok(ent().o.virada); ok(!ent([0, FO]).o.virada); ok(!ent([0, 'Overgrown Tomb']).o.virada, 'tipo Floresta vale'); ok(ent([1, FO]).o.virada);
  const { e, o } = ent([0, FO]); igual(cores(pacotes(e, o)), 'G');
  const tem = (n: string) => podeConjurar(cena({ campo: [[0, X], ...terrenos(4, 0, FO)], mao: [[0, n], A] }), n);
  ok(tem('Kalonian Hydra'), 'criatura de 5'); ok(tem(DM), 'Dreadmaw {4}{G}{G}'); ok(!podeConjurar(cena({ campo: [[0, X], ...terrenos(4, 0, FO)], mao: [[0, "Innkeeper's Talent"], [0, 'Cathars\' Crusade'], A] }), "Cathars' Crusade"), 'as seis não servem para encantamento');
});
prova('Bleachbone Verge', '{T}: {B}; {T}: {W} só se controlo Planície ou Pântano', () => {
  const X = 'Bleachbone Verge';
  const com = (...c: any[]) => { const e = cena({ campo: [[0, X], ...c], mao: [A] }); return cores(manaDe(e, X)); };
  igual(com(), 'B'); igual(com([0, PL]), 'WB'); igual(com([0, SW]), 'WB'); igual(com([0, 'Hallowed Fountain']), 'WB'); igual(com([0, FO]), 'B'); igual(com([1, PL], [1, SW]), 'B');
  const u = cena({ mao: [[0, X], A] }); terreno(u, X); ok(!objN(u, 0, X).virada);
});
prova('Mystic Gate', '{T}: {C}; {W/U},{T}: {W}{W}, {W}{U} ou {U}{U}', () => {
  const X = 'Mystic Gate';
  const s = cena({ campo: [[0, X]], mao: [A] }); const so = manaDe(s, X); ok(so.some((p: any) => p.C === 1), 'incolor'); igual(cores(so), '', 'sem pagar não há cor');
  const tem = (t: string, n: string) => podeConjurar(cena({ campo: [[0, X], [0, t]], mao: [[0, n], A] }), n);
  for (const t of [PL, IS]) { ok(tem(t, 'Knight of the White Orchid'), 'WW com ' + t); }
  const uu = (t: string) => { const e = cena({ campo: [[0, X], [0, t], ...terrenos(4, 0, W)], mao: [[0, 'Consecrated Sphinx'], A] }); return podeConjurar(e, 'Consecrated Sphinx'); };
  ok(uu(PL), 'UU com Planície'); ok(uu(IS), 'UU com Ilha'); ok(!tem(MT, 'Knight of the White Orchid'), 'Montanha não paga {W/U}');
});
prova('Forbidden Orchard', '{T}: uma mana de qualquer cor; ao virar por mana, o oponente alvo cria um Espírito 1/1 incolor', () => {
  const X = 'Forbidden Orchard';
  const c = cena({ campo: [[0, X]], mao: [A] }); igual(cores(manaDe(c, X)), 'WUBRG');
  const e = cena({ jogs: 3, campo: [[0, X]], mao: [[0, LE], A] }); joga(e, LE, alvoJ(2)); ok(objN(e, 0, LE)); igual(fichas(e, 2).length, 1, 'o alvo ganha a ficha'); igual(fichas(e, 1).length, 0); igual(fichas(e, 0).length, 0); const f = fichas(e, 2)[0]; igual(pt(e, f), [1, 1]); const d = M.dadoDe(e, f); ok(d.sub.includes('Spirit') && !d.cores, 'Espírito incolor: ' + d.sub + ' ' + d.cores);
});
