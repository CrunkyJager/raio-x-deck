// src/motor/testes/prova/mesa-lote69.test.ts — T69 lote 69: 24 cartas da lista fixa do FARSEER (de Mulldrifter a Altar of Dementia).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Cada carta testada em tudo o que o Oracle diz.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const LOG = process.env.LOG69;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} j${p.j} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
beforeEach((ctx: any) => { if (LOG) appendFileSync(LOG, '=== ' + ctx.task.name.slice(0, 40) + '\n'); });
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
const A: any = [0, 'Ornithopter'];
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const naMaoTem = (e: any, n: string, j = 0) => naZona(e, j, 'mao').includes(n);
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const nada = (p: any) => p.tipo === 'acao' ? -1 : p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'nao' || o.a === 'pronto');
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const listaAlvos = (e: any, guarda: string[], f: (p: any) => number) => (p: any) => { if (p.tipo === 'alvo' && !guarda.length) guarda.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : 'j' + q.jog)); return f(p); };
const vistas = (e: any, l: string[], f: (p: any) => number) => (p: any) => { if (p.tipo !== 'acao') l.push(...p.ops.map((o: any) => o.id ?? o.o).filter((i: any) => i !== undefined && e.objs[i]).map((i: any) => e.objs[i].n)); return f(p); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const manaDe = (e: any, n: string, j = 0) => pacotes(e, objN(e, j, n));
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const podeConj2 = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, loga(f)); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const ataca = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
/** nomes dos que podem bloquear `atk` */
const bloqueadores = (e: any, atk: any) => { const l: string[] = []; ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear' && o.atk === atk.id).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade */
const oponenteConjura = (e: any, nome: string, ilhas = 4, terra = 'Island', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, terra); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};

const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', DV = 'Divination', CT = 'Counterspell', SR = 'Sol Ring', LE = 'Llanowar Elves';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', OR = 'Ornithopter', W = 'Wastes', DM = 'Colossal Dreadmaw';

/** escolhe a face de trás (terreno) da carta de duas faces na mão */
const face = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const pagaVida = (sim: boolean) => (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => sim ? o.a === 'pagar' : o.a === 'naoPagar') : -1;
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;

// ---------- criaturas ----------
reprovada('Mulldrifter', '2/2 voar; ao entrar, compre dois; evocar {2}{U}: é sacrificado ao entrar e ainda compra', 'evocado por {2}{U} não é sacrificado (fica no campo 2/2). Custo cheio, voar e a compra de dois saem certo', () => {
  const X = 'Mulldrifter';
  const e = cena({ campo: terrenos(5, 0, IS), mao: [[0, X], A] }); const m = mao(e); joga(e, X, p => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v?.evocar) : -1); const o = objN(e, 0, X); ok(o, 'ficou'); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'voar')); igual(mao(e), m - 1 + 2);
  const v = cena({ campo: terrenos(3, 0, IS), mao: [[0, X], A] }); const q = mao(v); joga(v, X); ok(cemit(v).includes(X), 'evocado é sacrificado'); igual(mao(v), q - 1 + 2, 'compra mesmo assim');
  ok(!podeConjurar(cena({ campo: terrenos(2, 0, IS), mao: [[0, X], A] }), X), 'com 2 não');
});
prova('Arbor Elf', '1/1; {T}: desvire a Floresta alvo (qualquer terreno com o tipo Floresta)', () => {
  const X = 'Arbor Elf';
  const e = cena({ campo: [[0, X], [0, FO, { virada: true }], [0, SW, { virada: true }], [0, 'Vernal Fen', { virada: true }]], mao: [A] }); const elfo = objN(e, 0, X); igual(pt(e, elfo), [1, 1]); const al: string[] = []; meu(e, X, listaAlvos(e, al, alvoN(e, 'Vernal Fen'))); ok(!objN(e, 0, 'Vernal Fen').virada, 'não básica com tipo Floresta'); ok(al.includes(FO) && !al.includes(SW), 'só Florestas: ' + al); ok(elfo.virada);
  const b = cena({ campo: [[0, X], [1, FO, { virada: true }]], mao: [A] }); meu(b, X, alvoN(b, FO)); ok(!objN(b, 1, FO).virada, 'a do oponente também vale');
  ok(!podeAtivar(cena({ campo: [[0, X, { doente: true }], [0, FO, { virada: true }]], mao: [A] }), X), 'enjoado não ativa');
});
prova('Hydroelectric Specimen', '1/4 com lampejo; ao entrar, pode mudar para ele o alvo único de uma instantânea/feitiço; atrás é terreno que paga 3 de vida ou entra virado; {T}: {U}', () => {
  const X = 'Hydroelectric Specimen';
  const e = cena({ campo: [[0, GB], ...terrenos(3, 0, IS)], mao: [[0, X], A] }); oponenteConjura(e, LB, 1, MT, alvoN(e, GB)); ok(podeConj2(e, X), 'lampejo'); conj(e, X); resolveTudo(e, loga(p => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === LB)) : -1)); ok(objN(e, 0, GB), 'o Urso foi salvo'); const s = objN(e, 0, X); ok(s, 'ficou'); igual(pt(e, s), [1, 4]); igual(s.dano, 3, 'o Raio foi para ele');
  const j = cena({ campo: terrenos(3, 0, IS), mao: [[0, X], A] }); oponenteConjura(j, LB, 1, MT, alvoJ(0)); conj(j, X); resolveTudo(j, loga(p => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && j.objs[o.o].n === LB)) : -1)); igual(vida(j, 0), 40, 'o Raio que mirava em mim foi para ele'); igual(objN(j, 0, X).dano, 3);
  for (const sim of [true, false]) { const t = cena({ mao: [[0, X], A] }); face(t, X, pagaVida(sim)); const o = objN(t, 0, X); igual(vida(t, 0), sim ? 37 : 40); igual(o.virada, !sim); o.virada = false; igual(cores(pacotes(t, o)), 'U'); }
});
prova('Boggart Trawler', '3/1; ao entrar, exile o cemitério do jogador alvo; atrás é terreno que paga 3 de vida ou entra virado; {T}: {B}', () => {
  const X = 'Boggart Trawler';
  for (const j of [0, 1]) { const e = cena({ campo: terrenos(3, 0, SW), mao: [[0, X], A] }); noCemit(e, GB, 0); noCemit(e, LB, 1); noCemit(e, FO, 1); joga(e, X, alvoJ(j)); igual(pt(e, objN(e, 0, X)), [3, 1]); igual(cemit(e, j), [], 'exilado'); ok(cemit(e, 1 - j).length, 'o outro fica'); ok(naZona(e, j, 'exilio').includes(j ? LB : GB)); }
  for (const sim of [true, false]) { const t = cena({ mao: [[0, X], A] }); face(t, X, pagaVida(sim)); const o = objN(t, 0, X); igual(vida(t, 0), sim ? 37 : 40); igual(o.virada, !sim); o.virada = false; igual(cores(pacotes(t, o)), 'B'); }
});
prova('Deathrite Shaman', '1/2; exila terreno do cemitério: uma mana de qualquer cor; {B}: exila instantânea/feitiço, oponentes perdem 2; {G}: exila criatura, ganho 2', () => {
  const X = 'Deathrite Shaman';
  const cen = (t: string) => { const e = cena({ jogs: 3, campo: [[0, X], [0, t]], mao: [[0, GB], A] }); noCemit(e, FO, 1); noCemit(e, DV, 1); noCemit(e, HG, 0); noCemit(e, LB, 0); return e; };
  const b = cen(SW); igual(pt(b, objN(b, 0, X)), [1, 2]); const al: string[] = []; meu(b, X, listaAlvos(b, al, alvoN(b, DV)), 1); igual([vida(b, 0), vida(b, 1), vida(b, 2)], [40, 38, 38]); ok(naZona(b, 1, 'exilio').includes(DV)); ok(al.includes(DV) && al.includes(LB) && !al.includes(FO) && !al.includes(HG), 'só instantânea/feitiço: ' + al);
  const g = cen(FO); meu(g, X, alvoN(g, HG), 1); igual([vida(g, 0), vida(g, 1)], [42, 40]); ok(naZona(g, 0, 'exilio').includes(HG));
  const m = cen(SW); m.perg = null!; M.avancar(m); const op = m.perg.ops.filter((o: any) => (o.a === 'ativar' || o.a === 'mana' || o.a === 'manaEsc') && m.objs[o.id].n === X); ok(op.length, 'mana de terreno no cemitério oferecida: ' + JSON.stringify(m.perg.ops));
  const n = cena({ campo: [[0, X]], mao: [[0, LE], A] }); ok(!podeConjurar(n, LE), 'sem terreno no cemitério não há mana');
  // a 1ª habilidade tem alvo: não é habilidade de mana (usa a pilha); resolve e a mana vai para a reserva
  const c = cena({ campo: [[0, X]], mao: [[0, LE], A] }); noCemit(c, FO, 1); meu(c, X, p => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === 'G') : alvoN(c, FO)(p)); igual((c.jogs[0] as any).reserva.G, 1, 'uma verde'); ok(naZona(c, 1, 'exilio').includes(FO), 'o terreno foi exilado'); ok(podeConj2(c, LE), 'dá para conjurar o Elfo');
});
prova('Goreclaw, Terror of Qal Sisma', '4/3; minhas criaturas de poder 4+ custam {2} a menos; ao atacar, minhas criaturas de poder 4+ ganham +1/+1 e atropelar até o fim do turno', () => {
  const X = 'Goreclaw, Terror of Qal Sisma';
  const com = (n: string, q: number, t = FO, j = 0) => podeConjurar(cena({ campo: [[j, X], ...terrenos(q, 0, t)], mao: [[0, n], A] }), n);
  ok(com(DM, 4), 'Dreadmaw por 4'); ok(!com(DM, 3)); ok(!com(DM, 4, FO, 1), 'o do oponente não'); ok(!com(HG, 2, MT), 'poder 3 não reduz');
  const e = cena({ campo: [[0, X], [0, DM], [0, GB], [1, DM]], mao: [A] }); const g = objN(e, 0, X); igual(pt(e, g), [4, 3]); ate(e, 'atacar'); atacaCom(e, g); fecha(e, 'atacar'); resolveTudo(e, loga(() => -1)); igual(pt(e, g), [5, 4]); ok(kw(e, g, 'atropelar')); igual(pt(e, objN(e, 0, DM)), [7, 7], 'mesmo sem atacar'); igual(pt(e, objN(e, 0, GB)), [2, 2]); ok(!kw(e, objN(e, 0, GB), 'atropelar')); igual(pt(e, objN(e, 1, DM)), [6, 6]);
  andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, DM)), [6, 6], 'acaba no fim do turno'); ok(!kw(e, g, 'atropelar'));
});
prova('Plaguecrafter', '3/2; ao entrar, cada jogador sacrifica criatura ou planeswalker à escolha; quem não puder descarta um card', () => {
  const X = 'Plaguecrafter';
  const e = cena({ campo: [...terrenos(3, 0, SW), [0, GB], [1, HG], [1, SR]], mao: [[0, X], A] }); joga(e, X, escolhe(e, GB)); ok(cemit(e).includes(GB), 'sacrifiquei o Urso'); ok(objN(e, 0, X), 'fico com o Plaguecrafter'); igual(pt(e, objN(e, 0, X)), [3, 2]); ok(cemit(e, 1).includes(HG)); ok(objN(e, 1, SR), 'artefato não');
  const s = cena({ campo: terrenos(3, 0, SW), mao: [[0, X], A] }); s.por(1, LB, { zona: 'mao' }); joga(s, X); ok(cemit(s).includes(X), 'só há ele: sacrifica a si'); ok(cemit(s, 1).includes(LB), 'sem criatura: descarta');
  const p = cena({ campo: terrenos(3, 0, SW), mao: [[0, X], A] }); const w = p.por(1, 'Karn, Scion of Urza'); w.marc = { loyalty: 5 } as any; p.por(1, LB, { zona: 'mao' }); joga(p, X); ok(cemit(p, 1).includes('Karn, Scion of Urza'), 'planeswalker serve'); ok(naMaoTem(p, LB, 1), 'e então não descarta');
});

// ---------- terrenos ----------
prova("Minamo, School at Water's Edge", "lendário; {T}: {U}; {U},{T}: desvire o permanente lendário alvo", () => {
  const X = "Minamo, School at Water's Edge"; const R = 'Goreclaw, Terror of Qal Sisma';
  const c = cena({ campo: [[0, X]], mao: [A] }); igual(cores(manaDe(c, X)), 'U');
  const e = cena({ campo: [[0, X], [0, IS], [0, R, { virada: true }], [0, GB, { virada: true }], [1, 'Sram, Senior Edificer']], mao: [A] }); const al: string[] = []; meu(e, X, listaAlvos(e, al, alvoN(e, R))); ok(!objN(e, 0, R).virada, 'desvirou'); ok(al.includes('Sram, Senior Edificer') && !al.includes(GB) && !al.includes(IS), 'só lendários: ' + al); ok(objN(e, 0, X).virada && objN(e, 0, IS).virada, 'paguei {U}');
  ok(!podeAtivar(cena({ campo: [[0, X], [0, MT], [0, R, { virada: true }]], mao: [A] }), X), 'precisa de {U}');
});
prova('Floodfarm Verge', '{T}: {W}; {T}: {U} só se você controla uma Planície ou Ilha', () => {
  const X = 'Floodfarm Verge';
  const com = (...c: any[]) => { const e = cena({ campo: [[0, X], ...c], mao: [A] }); return cores(manaDe(e, X)); };
  igual(com(), 'W'); igual(com([0, PL]), 'WU'); igual(com([0, IS]), 'WU'); igual(com([0, 'Hallowed Fountain']), 'WU'); igual(com([0, SW]), 'W'); igual(com([1, PL], [1, IS]), 'W', 'do oponente não');
  const u = cena({ mao: [[0, X], A] }); terreno(u, X); ok(!objN(u, 0, X).virada, 'entra desvirado');
});
prova('Vernal Fen', 'Pântano e Floresta; entra virado a menos que você controle dois terrenos básicos; {T}: {B} ou {G}', () => {
  const X = 'Vernal Fen';
  const cen = (...c: any[]) => { const e = cena({ campo: c, mao: [[0, X], A] }); terreno(e, X); return { e, o: objN(e, 0, X) }; };
  ok(cen().o.virada); ok(cen([0, FO]).o.virada, 'um básico não basta'); ok(!cen([0, FO], [0, IS]).o.virada, 'dois básicos'); ok(cen([0, 'Watery Grave'], [0, 'Watery Grave']).o.virada, 'não básicos não contam'); ok(cen([1, FO], [1, IS]).o.virada, 'do oponente não');
  const { e, o } = cen([0, FO], [0, IS]); igual(cores(pacotes(e, o)), 'BG'); const d = M.dadoDe(e, o); ok(d.sub.includes(SW) && d.sub.includes(FO), 'subtipos ' + d.sub);
});
prova("Shizo, Death's Storehouse", '{T}: {B}; {B},{T}: a criatura lendária alvo ganha medo até o fim do turno', () => {
  const X = "Shizo, Death's Storehouse"; const R = 'Goreclaw, Terror of Qal Sisma';
  const c = cena({ campo: [[0, X]], mao: [A] }); igual(cores(manaDe(c, X)), 'B');
  const e = cena({ campo: [[0, X], [0, SW], [0, R], [0, GB], [1, HG], [1, 'Ornithopter'], [1, 'Typhoid Rats']], mao: [A] }); const g = objN(e, 0, R); const al: string[] = []; meu(e, X, listaAlvos(e, al, alvoN(e, R))); ok(al.length === 0 || !al.includes(GB), 'só lendárias: ' + al);
  const l = bloqueadores(e, g); ok(!l.includes(HG), 'vermelha não bloqueia: ' + l); ok(l.includes(OR), 'artefato criatura bloqueia: ' + l); ok(l.includes('Typhoid Rats'), 'preta bloqueia: ' + l);
  const f = cena({ campo: [[0, X], [0, SW], [0, R], [1, HG]], mao: [A] }); meu(f, X); andaAte(f, 'manutencao'); andaAte(f, 'compra'); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); objN(f, 1, HG).virada = false; ok(!kw(f, objN(f, 0, R), 'medo'), 'o medo saiu'); ok(bloqueadores(f, objN(f, 0, R)).includes(HG), 'só até o fim do turno');
  ok(!podeAtivar(cena({ campo: [[0, X], [0, SW], [0, GB]], mao: [A] }), X), 'sem lendária não há alvo');
});

// ---------- artefatos e encantamentos ----------
prova('Strionic Resonator', '{2},{T}: copie a habilidade desencadeada alvo que você controla', () => {
  const X = 'Strionic Resonator';
  const e = cena({ campo: [[0, X], ...terrenos(7, 0, IS)], mao: [[0, 'Mulldrifter'], A] }); const m = mao(e); M.avancar(e); conj(e, 'Mulldrifter');
  for (let g = 0; e.perg && !(objN(e, 0, 'Mulldrifter') && e.pilha.length) && g < 10; g++) { if (e.perg.tipo === 'opcao') M.responder(e, e.perg.ops.findIndex((o: any) => !o.v?.evocar)); else respE(e, (o: any) => o.a === 'passar'); }
  ativa(e, X); resolveTudo(e, loga(() => -1)); igual(mao(e), m - 1 + 4, 'gatilho copiado: compra 4'); ok(objN(e, 0, X).virada);
  const t = cena({ campo: [[0, X], ...terrenos(5, 0, SW)], mao: [[0, 'Boggart Trawler'], A] }); noCemit(t, GB, 0); noCemit(t, LB, 1); M.avancar(t); conj(t, 'Boggart Trawler');
  for (let g = 0; t.perg && !(objN(t, 0, 'Boggart Trawler') && t.pilha.length && t.perg.tipo === 'acao') && g < 10; g++) { if (t.perg.tipo === 'alvo') M.responder(t, t.perg.ops.findIndex((o: any) => o.jog === 1)); else respE(t, (o: any) => o.a === 'passar'); }
  ativa(t, X); let n = 0; resolveTudo(t, loga(p => p.tipo === 'alvo' ? (n++ ? p.ops.findIndex((o: any) => o.jog === 0) : 0) : -1)); ok(!cemit(t, 1).includes(LB), 'o original exilou o dele'); ok(!cemit(t, 0).includes(GB), 'a cópia, com novo alvo, exilou o meu');
  ok(!podeAtivar(cena({ campo: [[0, X], ...terrenos(2, 0, W)], mao: [A] }), X), 'sem gatilho na pilha não há alvo');
});
prova('Bitterblossom', 'na sua manutenção, você perde 1 de vida e cria uma ficha Faerie Rogue 1/1 preta voadora', () => {
  const X = 'Bitterblossom';
  const e = cena({ campo: terrenos(2, 0, SW), mao: [[0, X], A] }); joga(e, X); igual(fichas(e).length, 0);
  const turnoDe = (j: number) => { andaAte(e, 'principal2'); andaAte(e, 'principal1'); igual(e.turno.ativo, j); };
  turnoDe(1); igual(fichas(e).length, 0, 'não na manutenção dele'); igual(vida(e, 0), 40);
  turnoDe(0); igual(vida(e, 0), 39); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]); ok(kw(e, f[0], 'voar')); const d = M.dadoDe(e, f[0]); ok(d.sub.includes('Faerie') && d.sub.includes('Rogue'), '' + d.sub); ok(String(d.cores).includes('B'), 'preta: ' + d.cores);
  turnoDe(1); turnoDe(0); igual(fichas(e).length, 2); igual(vida(e, 0), 38);
});
prova('Trouble in Pairs', 'turno extra de oponente é pulado; compro um quando o oponente me ataca com 2+, compra o 2º card do turno ou conjura a 2ª mágica do turno', () => {
  const X = 'Trouble in Pairs';
  const d = cena({ campo: [[0, X], ...terrenos(3, 1, IS)], mao: [A] }); d.por(1, DV, { zona: 'mao' }); d.turno.ativo = 1; const m = mao(d); M.avancar(d);
  for (let g = 0; d.perg && !cemit(d, 1).includes(DV) && g < 20; g++) { const p = d.perg; let k = p.j === 1 ? p.ops.findIndex((o: any) => o.a === 'conjurar') : -1; if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar'); M.responder(d, k); if (!d.perg) M.avancar(d); }
  resolveTudo(d); igual(mao(d), m + 1, 'Divination dele: o 2º card (1º da mágica foi o 1º do turno)');
  const s = cena({ campo: [[0, X], ...terrenos(2, 1, MT)], mao: [A] }); s.por(1, LB, { zona: 'mao' }); s.por(1, LB, { zona: 'mao' }); s.turno.ativo = 1; const q = mao(s); M.avancar(s);
  for (let g = 0; s.perg && cemit(s, 1).length < 2 && g < 30; g++) { const p = s.perg; let k = p.j === 1 ? p.ops.findIndex((o: any) => o.a === 'conjurar') : -1; if (p.tipo === 'alvo') k = p.ops.findIndex((o: any) => o.jog === 0); if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar'); M.responder(s, k); if (!s.perg) M.avancar(s); }
  resolveTudo(s); igual(cemit(s, 1).length, 2); igual(mao(s), q + 1 + (s.turno.ativo === 0 ? 1 : 0), 'só a segunda mágica (+ a minha compra, se o turno já virou)');
  for (const n of [1, 2]) { const a = cena({ campo: [[0, X], ...[[1, DM], [1, HG]].slice(0, n) as any], mao: [A] }); a.turno.ativo = 1; const r = mao(a); andaAte(a, 'principal2'); ok(vida(a, 0) < 40, 'atacou'); igual(mao(a), r + (n === 2 ? 1 : 0), n + ' atacante(s)'); }
  for (const tem of [true, false]) {
    const t = cena({ campo: [...(tem ? [[0, X]] : []), ...terrenos(5, 1, IS)] as any, mao: [A] }); t.por(1, 'Time Warp', { zona: 'mao' }); t.turno.ativo = 1; M.avancar(t);
    for (let g = 0; t.perg && !cemit(t, 1).includes('Time Warp') && g < 30; g++) { const p = t.perg; let k = p.j === 1 ? p.ops.findIndex((o: any) => o.a === 'conjurar') : -1; if (p.tipo === 'alvo') k = p.ops.findIndex((o: any) => o.jog === 1); if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar'); M.responder(t, k); if (!t.perg) M.avancar(t); }
    ok(cemit(t, 1).includes('Time Warp'), 'resolveu'); if (t.turno.ativo === 1) { andaAte(t, 'compra'); andaAte(t, 'manutencao'); } igual(t.turno.ativo, tem ? 0 : 1, tem ? 'o turno extra dele é pulado' : 'controle: sem o encantamento ele tem o turno extra');
  }
});
reprovada('Tribute to the World Tree', 'criatura sua entra: poder 3 ou mais, compre um; senão, dois marcadores +1/+1 nela', 'nunca dispara: nem compra (poder 3+) nem põe os dois marcadores (poder menor)', () => {
  const X = 'Tribute to the World Tree';
  const g = cena({ campo: [[0, X], ...terrenos(4, 0, MT)], mao: [[0, HG], A] }); const m = mao(g); joga(g, HG); igual(mao(g), m - 1 + 1, 'poder 3 compra'); igual(mais1(objN(g, 0, HG)), 0);
  const p = cena({ campo: [[0, X], ...terrenos(2, 0, FO)], mao: [[0, GB], A] }); const q = mao(p); joga(p, GB); igual(mais1(objN(p, 0, GB)), 2); igual(mao(p), q - 1, 'não compra');
  const o = cena({ campo: [[0, X]], mao: [A] }); o.por(1, GB); M.avancar(o); resolveTudo(o); igual(mais1(objN(o, 1, GB)), 0, 'do oponente não');
});
prova('The Earth Crystal', 'mágicas verdes custam {1} a menos; marcadores +1/+1 nas minhas criaturas dobram; {4}{G}{G},{T}: distribua dois entre uma ou duas criaturas minhas', () => {
  const X = 'The Earth Crystal';
  const com = (n: string, c: any[]) => podeConjurar(cena({ campo: [[0, X], ...c], mao: [[0, n], A] }), n);
  ok(com(GB, [[0, FO]])); ok(!com(HG, terrenos(3, 0, MT)), 'vermelha não');
  const um = cena({ campo: [[0, X], [0, GB], [1, HG], ...terrenos(6, 0, FO)], mao: [A] }); const al: string[] = []; let n = 0; meu(um, X, listaAlvos(um, al, p => p.tipo === 'alvo' ? (n++ ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.ops.findIndex((o: any) => o.o !== undefined && um.objs[o.o].n === GB)) : -1)); igual(mais1(objN(um, 0, GB)), 4, 'dois dobrados'); ok(!al.includes(HG), 'só minhas: ' + al); ok(objN(um, 0, X).virada);
  const dois = cena({ campo: [[0, X], [0, GB], [0, HG], ...terrenos(6, 0, FO)], mao: [A] }); meu(dois, X, p => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined)) : -1); igual([mais1(objN(dois, 0, GB)), mais1(objN(dois, 0, HG))], [2, 2], 'um em cada, dobrado');
  ok(!podeAtivar(cena({ campo: [[0, X], [0, GB], ...terrenos(5, 0, FO)], mao: [A] }), X), 'com 5 não');
});
prova('Altar of Dementia', 'sacrifique uma criatura: o jogador alvo moi cards igual ao poder dela', () => {
  const X = 'Altar of Dementia';
  for (const j of [0, 1]) { const e = cena({ campo: [[0, X], [0, HG]], mao: [A] }); const g = grim(e, j); meu(e, X, ou(alvoJ(j), escolhe(e, HG))); ok(cemit(e).includes(HG), 'sacrificada'); igual(grim(e, j), g - 3); ok(!objN(e, 0, X).virada, 'sem {T}'); }
  const m = cena({ campo: [[0, X], [0, GB, { obj: { marc: { '+1/+1': 2 } } }]], mao: [A] }); const g = grim(m, 1); meu(m, X, ou(alvoJ(1), escolhe(m, GB))); igual(grim(m, 1), g - 4, 'usa o poder atual');
  ok(!podeAtivar(cena({ campo: [[0, X], [1, HG]], mao: [A] }), X), 'sem criatura minha');
});

// ---------- instantâneas e feitiços ----------
reprovada("Archdruid's Charm", 'um de três: buscar criatura/terreno (terreno entra virado, criatura vai à mão); +1/+1 e dano igual ao poder; exilar artefato ou encantamento', 'no modo do marcador o dano sai com o poder de ANTES do +1/+1 (Urso com marcador causa 2, não 3). Busca e exílio saem certo', () => {
  const X = "Archdruid's Charm";
  const cen = (...c: any[]) => cena({ campo: [...terrenos(3, 0, FO), ...c], mao: [[0, X], A] });
  const b = cen(); noGrim(b, HG); joga(b, X, ou(modo(0), escolhe(b, HG))); ok(naMaoTem(b, HG), 'criatura à mão'); ok(!objN(b, 0, HG));
  const t = cen(); noGrim(t, 'Watery Grave'); joga(t, X, ou(modo(0), escolhe(t, 'Watery Grave'), pagaVida(false))); const o = objN(t, 0, 'Watery Grave'); ok(o && o.virada, 'terreno entra virado no campo');
  const d = cen([0, GB], [1, HG]); joga(d, X, ou(modo(1), alvoN(d, GB, 0), alvoN(d, HG, 1))); igual(mais1(objN(d, 0, GB)), 1); ok(cemit(d, 1).includes(HG), '3 de dano'); igual(objN(d, 0, GB).dano, 0, 'o dele não revida');
  for (const n of [SR, 'Ghostly Prison']) { const e = cen([1, n]); joga(e, X, ou(modo(2), alvoN(e, n))); ok(naZona(e, 1, 'exilio').includes(n), 'exilou ' + n); }
});
prova('Torment of Hailfire', 'X vezes: cada oponente perde 3 a menos que sacrifique um permanente não terreno ou descarte um card', () => {
  const X = 'Torment of Hailfire';
  const x = (q: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => (o.x ?? o.v) === q) : -1;
  const s = cena({ jogs: 3, campo: terrenos(5, 0, SW), mao: [[0, X], A] }); joga(s, X, x(3)); igual([vida(s, 0), vida(s, 1), vida(s, 2)], [40, 31, 31], 'sem nada: 3 vezes 3');
  const e = cena({ campo: [...terrenos(5, 0, SW), [1, HG], [1, IS]], mao: [[0, X], A] }); e.por(1, LB, { zona: 'mao' }); const vistos: any[] = []; joga(e, X, p => { if (p.tipo === 'x') return x(3)(p); vistos.push(p.tipo + ' j' + p.j + ' ' + JSON.stringify(p.ops)); return p.j === 1 ? p.ops.findIndex((o: any) => !['nao', 'naoPagar', 'nenhum', 'pronto', 'perder'].includes(o.a)) : -1; }); if (LOG) appendFileSync(LOG, vistos.join('\n') + '\n'); ok(cemit(e, 1).includes(HG) && cemit(e, 1).includes(LB), 'pagou sacrificando e descartando: ' + cemit(e, 1)); igual(vida(e, 1), 37, 'a terceira vez perde 3'); ok(objN(e, 1, IS), 'terreno não serve');
});
reprovada('Dig Through Time', 'delve; olhe os sete do topo, dois vão para a mão e o resto para o fundo', 'os cinco que sobram ficam no TOPO do grimório em vez de irem para o fundo. Delve e os dois para a mão saem certo', () => {
  const X = 'Dig Through Time';
  const e = cena({ campo: terrenos(8, 0, IS), mao: [[0, X], A] }); noGrim(e, SR); for (let i = 0; i < 5; i++) noGrim(e, W); noGrim(e, HG); noGrim(e, LB); const g = grim(e), m = mao(e); joga(e, X, escolhe(e, HG, LB)); ok(naMaoTem(e, HG) && naMaoTem(e, LB), 'os dois escolhidos: ' + naZona(e, 0, 'mao')); igual(mao(e), m - 1 + 2); igual(grim(e), g - 2, 'o resto fica no grimório'); igual(cemit(e), [X], 'nada moído'); igual(topo(e), SR, 'os 5 restantes foram para o fundo');
  const d = cena({ campo: terrenos(2, 0, IS), mao: [[0, X], A] }); for (let i = 0; i < 6; i++) noCemit(d, GB); ok(podeConjurar(d, X), 'delve paga {6}'); joga(d, X); igual(naZona(d, 0, 'exilio').length, 6, 'exilados'); 
  const p = cena({ campo: terrenos(2, 0, IS), mao: [[0, X], A] }); for (let i = 0; i < 5; i++) noCemit(p, GB); ok(!podeConjurar(p, X), '5 no cemitério não bastam');
  ok(!podeConjurar(cena({ campo: terrenos(1, 0, IS), mao: [[0, X], A] }), X), 'delve não paga {U}');
});
reprovada("Imp's Mischief", 'mude o alvo da mágica de alvo único; você perde vida igual ao valor de mana dela', 'não é oferecida contra mágica de alvo único que mira um JOGADOR. Contra alvo criatura redireciona e cobra a vida certo', () => {
  const X = "Imp's Mischief";
  const e = cena({ campo: [[0, GB], [1, HG], ...terrenos(2, 0, SW)], mao: [[0, X], A] }); oponenteConjura(e, LB, 1, MT, alvoN(e, GB)); conj(e, X); resolveTudo(e, loga(p => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (e.pilha.length > 1 ? LB : HG))) : -1)); ok(objN(e, 0, GB), 'o Urso escapou'); ok(cemit(e, 1).includes(HG), 'o Raio foi para o gigante dele'); igual(vida(e, 0), 39, 'perco 1 (VM do Raio)'); ok(cemit(e).includes(X));
  const j = cena({ campo: terrenos(2, 0, SW), mao: [[0, X], A] }); oponenteConjura(j, LB, 1, MT, alvoJ(0)); ok(podeConj2(j, X), 'Raio mirando um jogador também é mágica de alvo único');
});
prova('Noxious Revival', '{G/P}: paga com {G} ou 2 de vida; o card alvo de um cemitério vai para o topo do grimório do dono', () => {
  const X = 'Noxious Revival';
  const g = cena({ campo: [[0, FO]], mao: [[0, X], A] }); noCemit(g, HG); joga(g, X, ou(alvoN(g, HG), p => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v?.vida && !o.v?.phi) : -1)); igual(topo(g), HG); ok(!cemit(g).includes(HG)); ok(objN(g, 0, FO).virada || vida(g, 0) === 38, 'pagou algo');
  const v = cena({ mao: [[0, X], A] }); noCemit(v, LB, 1); ok(podeConjurar(v, X), 'sem terreno: 2 de vida'); joga(v, X, alvoN(v, LB)); igual(topo(v, 1), LB, 'topo do dono'); igual(vida(v, 0), 38); ok(!naMaoTem(v, LB, 1));
  const t = cena({ mao: [[0, X], A] }); noCemit(t, LB, 1); t.turno.ativo = 1; ok(podeConj2(t, X), 'instantânea');
});
prova('Fog', 'previna todo o dano de combate deste turno', () => {
  const X = 'Fog';
  const e = cena({ campo: [[1, DM], [0, FO], [0, GB]], mao: [[0, X], A] }); e.turno.ativo = 1; const m = () => 0; M.avancar(e); conj(e, X); resolveTudo(e); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1); igual(vida(e, 0), 40); ok(objN(e, 0, GB), 'o bloqueador vive'); igual(objN(e, 1, DM).dano, 0); ok(cemit(e).includes(X)); ok(m() === 0);
  andaAte(e, 'compra'); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); andaAte(e, 'principal2'); ok(vida(e, 0) < 40 || cemit(e).includes(GB), 'só neste turno');
  const d = cena({ campo: [[0, DM], [0, FO], [0, 'Prodigal Pyromancer']], mao: [[0, X], A] }); joga(d, X); meu(d, 'Prodigal Pyromancer', alvoJ(1)); igual(vida(d, 1), 39, 'dano que não é de combate passa'); ataca(d, [objN(d, 0, DM)]); igual(vida(d, 1), 39, 'o meu também é prevenido');
});
prova('Rite of Flame', 'adicione {R}{R}, mais {R} por cada Rite of Flame em cada cemitério', () => {
  const X = 'Rite of Flame';
  for (const [meus, dele] of [[0, 0], [1, 0], [1, 2]]) { const e = cena({ campo: [[0, MT]], mao: [[0, X], A] }); for (let i = 0; i < meus; i++) noCemit(e, X, 0); for (let i = 0; i < dele; i++) noCemit(e, X, 1); joga(e, X); igual((e.jogs[0] as any).reserva.R, 2 + meus + dele, `${meus}+${dele} nos cemitérios`); ok(cemit(e).includes(X)); }
});
