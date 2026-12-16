// src/motor/testes/prova/mesa-lote66.test.ts — T69 lote 66: 24 cartas da lista fixa do FARSEER (de Pact of Negation a Rise of the Dark Realms).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Cada carta testada em tudo o que o Oracle diz.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const LOG = process.env.LOG66;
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

// ---------- terrenos ----------
prova('Undercity Sewers', 'tipos Ilha e Pântano; entra virado; ao entrar, vigiar 1; {T}: {U} ou {B}', () => {
  const X = 'Undercity Sewers';
  const vai = (cem: boolean) => { const e = cena({ mao: [[0, X], A] }); noGrim(e, HG); e.turno.feito = false; let perguntou = false; jogaTerreno(e, X, (p: any) => { if (p.tipo === 'acao') return -1; perguntou = true; return p.ops.findIndex((o: any) => o.a === (cem ? 'cemiterio' : 'topo')); }); return { e, perguntou }; };
  const c = vai(true); ok(c.perguntou, 'vigiar pergunta'); ok(cemit(c.e).includes(HG), 'o Gigante foi ao cemitério');
  const t = vai(false); igual(cemit(t.e), [], 'ficou no grimório'); igual(topo(t.e), HG, 'no topo');
  const o = objN(t.e, 0, X); ok(o.virada, 'entra virado'); o.virada = false; const ps = pacotes(t.e, o); ok(tem(ps, 'U') && tem(ps, 'B') && !tem(ps, 'W') && !tem(ps, 'R') && !tem(ps, 'G'), JSON.stringify(ps));
  const d = M.dadoDe(t.e, o); ok(d.sub.includes('Island') && d.sub.includes('Swamp'), 'subtipos: ' + d.sub);
});
prova('Temple of Malice', 'entra virado; ao entrar, vidência 1; {T}: {B} ou {R}', () => {
  const X = 'Temple of Malice';
  const vai = (fundo: boolean) => { const e = cena({ mao: [[0, X], A] }); noGrim(e, HG); e.turno.feito = false; let perguntou = false; jogaTerreno(e, X, (p: any) => { if (p.tipo === 'acao') return -1; perguntou = true; return p.ops.findIndex((o: any) => o.a === (fundo ? 'fundo' : 'topo')); }); return { e, perguntou }; };
  const f = vai(true); ok(f.perguntou, 'vidência pergunta'); igual(f.e.objs[f.e.jogs[0].zonas.grimorio[0]].n, HG, 'foi ao fundo');
  const t = vai(false); igual(topo(t.e), HG, 'deixei no topo');
  const o = objN(t.e, 0, X); ok(o.virada, 'entra virado'); o.virada = false; const ps = pacotes(t.e, o); ok(tem(ps, 'B') && tem(ps, 'R') && !tem(ps, 'U') && !tem(ps, 'G'), JSON.stringify(ps));
});
prova('Shadowblood Ridge', '{1}, {T}: adiciona {B}{R}', () => {
  const X = 'Shadowblood Ridge';
  const so = cena({ campo: [[0, X]], mao: [[0, 'Sign in Blood'], A] }); ok(!podeConjurar(so, 'Sign in Blood'), 'sozinho não dá mana'); const s2 = cena({ campo: [[0, X]], mao: [[0, 'Sol Ring'], A] }); ok(!podeConjurar(s2, 'Sol Ring'), 'não tem {T}: {C}');
  const e = cena({ campo: [[0, X], [0, 'Wastes']], mao: [[0, 'Terminate'], A] }); ok(podeConjurar(e, 'Terminate') === false, 'sem criatura não há alvo');
  const c = cena({ campo: [[0, X], [0, 'Wastes'], [1, HG]], mao: [[0, 'Terminate'], A] }); ok(podeConjurar(c, 'Terminate'), '{1} da Wastes + {B}{R}'); joga(c, 'Terminate', alvoN(c, HG)); ok(cemitDe(c, 1).includes(HG)); ok(objN(c, 0, X).virada && objN(c, 0, 'Wastes').virada);
  const u = cena({ campo: [[0, X], [0, 'Wastes']], mao: [[0, 'Sign in Blood'], A] }); ok(!podeConjurar(u, 'Sign in Blood'), 'só um {B}: {B}{B} não dá');
});
prova("Urza's Cave", '{T}: {C}; {3}, {T}, sacrifica: busca qualquer card de terreno, entra virado', () => {
  const X = "Urza's Cave";
  const cen = (n = 3) => { const e = cena({ campo: [[0, X], ...terrenos(n, 0, 'Wastes')], mao: [A] }); noGrim(e, HG); noGrim(e, MT); noGrim(e, 'Indatha Triome'); noGrim(e, 'Ancient Tomb'); return e; };
  const e0 = cen(0); const ps = pacotes(e0, objN(e0, 0, X)); ok(tem(ps, 'C'), '{C}: ' + JSON.stringify(ps));
  for (const alvo of ['Ancient Tomb', MT]) { const e = cen(); const l: string[] = []; meu(e, X, vistas(e, l, escolhe(e, alvo))); const t = objN(e, 0, alvo); ok(t, alvo + ' entrou'); ok(t.virada, 'virado'); ok(cemit(e).includes(X), 'sacrificada'); ok(!l.includes(HG), 'só terrenos: ' + [...new Set(l)]); }
  const c = cen(2); ok(!podeAtivar(c, X), 'com 2 outros terrenos não paga {3} (ela mesma vira)');
});
prova('Demolition Field', '{T}: {C}; {2}, {T}, sacrifica: destrói terreno não básico do oponente; o dono e eu podemos buscar um básico', () => {
  const X = 'Demolition Field';
  const cen = () => { const e = cena({ campo: [[0, X], [0, 'Wastes'], [0, 'Wastes'], [0, 'Ancient Tomb'], [1, 'Ancient Tomb'], [1, 'Indatha Triome'], [1, MT]], mao: [A] }); noGrim(e, FO, 0); noGrim(e, 'Indatha Triome', 0); noGrim(e, IS, 1); noGrim(e, 'Indatha Triome', 1); return e; };
  const e = cen(); ok(tem(pacotes(e, objN(e, 0, X)), 'C'), '{C}'); const l: string[] = []; const al: string[] = []; meu(e, X, ou(listaAlvos(e, al, alvoN(e, 'Ancient Tomb', 1)), vistas(e, l, escolhe(e, FO, IS))));
  ok(cemitDe(e, 1).includes('Ancient Tomb'), 'destruído'); ok(cemit(e).includes(X), 'sacrificado'); ok(objN(e, 1, IS), 'ele buscou o básico'); ok(objN(e, 0, FO), 'eu busquei o meu'); ok(!objN(e, 1, IS)?.virada && !objN(e, 0, FO)?.virada, 'entram desvirados'); ok(!al.includes(MT), 'básico não é alvo'); igual(al.filter(n => n === 'Ancient Tomb').length, 1, 'o meu não é alvo: ' + al); ok(!l.includes('Indatha Triome'), 'só básicos: ' + l);
  const n = cen(); meu(n, X, ou(alvoN(n, 'Ancient Tomb', 1), nada)); ok(cemitDe(n, 1).includes('Ancient Tomb')); ok(!objN(n, 1, IS) && !objN(n, 0, FO), '"pode": ninguém buscou');
  const b = cena({ campo: [[0, X], [0, 'Wastes'], [0, 'Wastes'], [1, MT]], mao: [A] }); ok(!podeAtivar(b, X), 'só básico do outro lado: sem alvo');
  const p = cena({ campo: [[0, X], [0, 'Wastes'], [1, 'Ancient Tomb']], mao: [A] }); ok(!podeAtivar(p, X), '{2} além dele mesmo');
});
prova('Treasure Vault', 'terreno artefato; {T}: {C}; {X}{X}, {T}, sacrifica: cria X Tesouros', () => {
  const X = 'Treasure Vault';
  const e = cena({ campo: [[0, X], ...terrenos(6, 0, 'Wastes')], mao: [A] }); const o = objN(e, 0, X); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Land'), 'terreno artefato'); ok(tem(pacotes(e, o), 'C'), '{C}');
  let vx: number[] = []; meu(e, X, (p: any) => { if (p.tipo === 'x') { vx = p.ops.map((q: any) => q.v); return p.ops.findIndex((q: any) => q.v === 3); } return -1; });
  igual(tesouros(e).length, 3, 'X=3 com seis terrenos (opções ' + vx + ')'); ok(cemit(e).includes(X), 'sacrificado'); igual(e.campo.filter((i: number) => e.objs[i].n === 'Wastes' && e.objs[i].virada).length, 6, 'pagou {3}{3}'); ok(Math.max(...vx) === 3, 'X no máximo 3: ' + vx);
  const i = cena({ campo: [[0, X], ...terrenos(5, 0, 'Wastes')], mao: [A] }); meu(i, X, (p: any) => p.tipo === 'x' ? p.ops.findIndex((q: any) => q.v === 2) : -1); igual(tesouros(i).length, 2); igual(i.campo.filter((k: number) => i.objs[k].n === 'Wastes' && i.objs[k].virada).length, 4, 'X=2 custa 4');
});
reprovada('Plaza of Heroes', '{C}; qualquer cor só para lendária; cor entre os lendários que você controla; {3}, {T}, exila: lendária alvo ganha antimagia e indestrutível', 'a mana de qualquer cor só para lendária não existe no jogo: com Plaza + Wastes não dá para conjurar Thalia ({1}{W}) e a fonte só oferece {C}. {C}, a cor entre os lendários e a proteção saem certos', () => {
  const X = 'Plaza of Heroes';
  const a = cena({ campo: [[0, X]], mao: [[0, 'Llanowar Elves'], A] }); ok(!podeConjurar(a, 'Llanowar Elves'), 'sem lendário no campo, {G} não serve para não lendária'); ok(tem(pacotes(a, objN(a, 0, X)), 'C'), '{C}');
  const b = cena({ campo: [[0, X], [0, 'Wastes']], mao: [[0, 'Thalia, Guardian of Thraben'], A] }); respE(b, (o: any) => o.a === 'mana' && b.objs[o.id].n === X); b.perg = null!; joga(b, 'Thalia, Guardian of Thraben'); ok(objN(b, 0, 'Thalia, Guardian of Thraben'));
  const c = cena({ campo: [[0, X], [0, K]], mao: [[0, 'Lightning Bolt'], A] }); ok(podeConjurar(c, 'Lightning Bolt'), 'Krenko vermelho: {R} para qualquer coisa'); const c2 = cena({ campo: [[0, X], [0, K]], mao: [[0, 'Llanowar Elves'], A] }); ok(!podeConjurar(c2, 'Llanowar Elves'), 'verde não está entre os lendários');
  const op = cena({ campo: [[0, X], [1, K]], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(op, 'Lightning Bolt'), 'lendário do oponente não conta');
  const d = cena({ campo: [[0, X], [0, K], [0, HG], [1, K], ...terrenos(3, 0, 'Wastes')], mao: [A] }); const al: string[] = []; meu(d, X, listaAlvos(d, al, alvoN(d, K, 0))); const k = objN(d, 0, K); ok(M.temKw(d, k, 'antimagia') && M.temKw(d, k, 'indestrutivel'), 'ganhou as duas'); ok(!al.includes(HG), 'não lendária não é alvo: ' + al); ok(exilado(d, X), 'exilada'); andaAte(d, 'manutencao'); ok(!M.temKw(d, objN(d, 0, K), 'indestrutivel') && !M.temKw(d, objN(d, 0, K), 'antimagia'), 'só até o fim do turno');
});

// ---------- mágicas ----------
prova('Pact of Negation', 'anula mágica alvo; na sua próxima manutenção pague {3}{U}{U} ou perde o jogo', () => {
  const X = 'Pact of Negation';
  const cen = (n: number, alvo = DV) => { const e = cena({ campo: terrenos(n, 0, IS), mao: [[0, X], A] }); oponenteConjura(e, alvo, 4); ok(podeConj2(e, X), 'custa {0}'); conj(e, X); resolveTudo(e); ok(cemitDe(e, 1).includes(alvo), alvo + ' anulada'); return e; };
  const paga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar' || o.a === 'sim') : -1;
  const e = cen(5); igual(mao(e, 1), 0); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'minha manutenção'); andaAte(e, 'compra', loga(paga)); ok(!e.fim && !e.jogs[0].perdeu, 'paguei: sigo vivo'); 
  const s = cen(4); andaAte(s, 'manutencao'); andaAte(s, 'compra', loga(paga)); ok(s.fim || s.jogs[0].perdeu, 'sem os cinco: perco');
  const c = cen(0, 'Cloudkin Seer'); ok(!noCampo(c, 1).includes('Cloudkin Seer'), 'criatura também é anulada');
});
prova("Nature's Claim", 'destrói artefato ou encantamento alvo; o controlador dele ganha 4 de vida', () => {
  const X = "Nature's Claim";
  for (const alvo of [SR, 'Ghostly Prison']) { const e = cena({ campo: [[0, FO], [1, alvo], [1, HG]], mao: [[0, X], A] }); const al: string[] = []; joga(e, X, listaAlvos(e, al, alvoN(e, alvo))); ok(cemitDe(e, 1).includes(alvo)); igual([vida(e, 0), vida(e, 1)], [40, 44], 'ele ganha 4'); ok(!al.includes(HG) && !al.includes(FO), 'só artefato/encantamento: ' + al); }
  const m = cena({ campo: [[0, FO], [0, SR]], mao: [[0, X], A] }); joga(m, X, alvoN(m, SR)); ok(cemit(m).includes(SR)); igual(vida(m, 0), 44, 'no meu, eu ganho');
  const i = cena({ campo: [[0, FO], [1, 'Darksteel Citadel']], mao: [[0, X], A] }); joga(i, X, alvoN(i, 'Darksteel Citadel')); ok(objN(i, 1, 'Darksteel Citadel'), 'indestrutível fica'); igual(vida(i, 1), 44, 'e o dono ganha 4 mesmo assim');
});
prova('Damnation', 'destrói todas as criaturas; não podem ser regeneradas', () => {
  const X = 'Damnation'; const e = cena({ campo: [...terrenos(4, 0, SW), [0, GB], [1, HG], [1, VN], [1, SR], [1, 'Darksteel Myr']], mao: [[0, X], A] }); joga(e, X);
  igual(noCampo(e).filter((n: string) => n !== SW).sort(), ['Darksteel Myr', SR], 'só o indestrutível e o artefato ficam'); ok(cemit(e).includes(GB) && cemitDe(e, 1).includes(HG) && cemitDe(e, 1).includes(VN));
  const r = cena({ campo: [...terrenos(4, 0, SW), [1, 'Nightscape Familiar']], mao: [[0, X], A] }); const nf = objN(r, 1, 'Nightscape Familiar'); M.executar(r, { op: 'regenerar', em: 'este' }, { voce: 1, alvos: [], ilegal: {}, lki: { alvos: [] }, este: nf.id }, () => ({ a: 'nao' })); ok(nf.regen, 'escudo posto'); joga(r, X); ok(cemitDe(r, 1).includes('Nightscape Familiar'), 'regeneração não salva');
});
prova('Cabal Ritual', 'adiciona {B}{B}{B}; limiar: {B}{B}{B}{B}{B} com sete ou mais cards no cemitério', () => {
  const X = 'Cabal Ritual';
  const vai = (n: number, op = 0) => { const e = cena({ campo: terrenos(2, 0, SW), mao: [[0, X], [0, 'Demonic Tutor'], A] }); for (let i = 0; i < n; i++) noCemit(e, 'Wastes'); for (let i = 0; i < op; i++) noCemit(e, 'Wastes', 1); M.avancar(e); conj(e, X); for (let g = 0; e.pilha.length && g < 5; g++) respE(e, (o: any) => o.a === 'passar'); return e.jogs[0].reserva as any; };
  const soma = (r: any) => JSON.stringify(r);
  const a = vai(0), b = vai(6), c = vai(7), d = vai(12), f = vai(0, 9);
  igual(a.B, 3, 'sem limiar: ' + soma(a)); igual(b.B, 3, 'seis (o Ritual ainda na pilha não conta): ' + soma(b)); igual(c.B, 5, 'sete: ' + soma(c)); igual(d.B, 5, 'doze'); igual(f.B, 3, 'o cemitério do oponente não conta');
});
prova('Red Elemental Blast', 'escolha um: anula mágica azul alvo; ou destrói permanente azul alvo', () => {
  const X = 'Red Elemental Blast';
  const c = cena({ campo: [[0, MT]], mao: [[0, X], A] }); oponenteConjura(c, DV, 3); ok(podeConj2(c, X)); conj(c, X); resolveTudo(c, loga((p: any) => p.tipo === 'alvo' || p.tipo === 'modo' ? 0 : -1)); ok(cemitDe(c, 1).includes(DV)); igual(mao(c, 1), 0, 'anulada: ele não comprou');
  const d = cena({ campo: [[0, MT], [1, 'Cloudkin Seer'], [1, HG]], mao: [[0, X], A] }); const al: string[] = []; joga(d, X, ou((p: any) => p.tipo === 'modo' ? 0 : -1, listaAlvos(d, al, alvoN(d, 'Cloudkin Seer')))); ok(cemitDe(d, 1).includes('Cloudkin Seer'), 'permanente azul destruída'); ok(!al.includes(HG) && !al.includes(MT), 'só azul: ' + al);
  const n = cena({ campo: [[0, MT], [1, HG], [1, SR]], mao: [[0, X], A] }); ok(!podeConjurar(n, X), 'nada azul: sem alvo');
  const r = cena({ campo: [[0, MT]], mao: [[0, X], A] }); oponenteConjura(r, SR, 1); ok(!podeConj2(r, X), 'mágica não azul não é alvo');
});
prova('Rise of the Dark Realms', 'põe todas as cartas de criatura de todos os cemitérios no campo sob seu controle', () => {
  const X = 'Rise of the Dark Realms'; const e = cena({ jogs: 3, campo: terrenos(9, 0, SW), mao: [[0, X], A] }); noCemit(e, GB, 0); noCemit(e, HG, 1); noCemit(e, VN, 2); noCemit(e, OR, 1); noCemit(e, LB, 1); noCemit(e, SR, 0); noCemit(e, FO, 2); joga(e, X);
  igual(noCampo(e, 0).filter((n: string) => n !== SW).sort(), [GB, HG, OR, VN].sort(), 'todas as criaturas, minhas e deles'); ok(cemitDe(e, 1).includes(LB) && cemit(e).includes(SR) && cemitDe(e, 2).includes(FO), 'o resto fica'); ok(cemit(e).includes(X));
  igual(objN(e, 0, HG).dono, 1, 'o dono continua o oponente');
});

// ---------- artefatos ----------
prova('Expedition Map', '{2}, {T}, sacrifica: busca card de terreno, revela e põe na mão', () => {
  const X = 'Expedition Map';
  const cen = (n = 2) => { const e = cena({ campo: [[0, X], ...terrenos(n, 0, 'Wastes')], mao: [A] }); noGrim(e, HG); noGrim(e, 'Ancient Tomb'); noGrim(e, FO); return e; };
  for (const alvo of ['Ancient Tomb', FO]) { const e = cen(); const l: string[] = []; meu(e, X, vistas(e, l, escolhe(e, alvo))); ok(naMaoTem(e, alvo), alvo + ' na mão'); ok(cemit(e).includes(X)); ok(!l.includes(HG), 'só terrenos: ' + l); }
  ok(!podeAtivar(cen(1), X), 'um terreno não paga {2}');
});
reprovada("Conjurer's Closet", 'no começo do seu passo final, pode exilar criatura alvo que você controla e devolvê-la sob seu controle', 'criatura do oponente roubada com Threaten volta sob o controle do dono, não sob o meu. Com criatura minha, recusar e turno do oponente saem certos', () => {
  const X = "Conjurer's Closet";
  const e = cena({ campo: [[0, X], [0, 'Elvish Visionary'], [1, HG]], mao: [A] }); const o = objN(e, 0, 'Elvish Visionary'); o.marc['+1/+1'] = 2; o.virada = true; const m0 = mao(e); const al: string[] = []; M.avancar(e); ateFinal(e, ou(sim, listaAlvos(e, al, alvoN(e, 'Elvish Visionary'))));
  const n = objN(e, 0, 'Elvish Visionary'); ok(n, 'voltou'); igual(mais1(n), 0, 'objeto novo: sem marcadores'); ok(!n.virada, 'volta desvirada'); igual(mao(e), m0 + 1, 'o ETB disparou de novo'); ok(!al.includes(HG), 'só as minhas: ' + al);
  const r = cena({ campo: [[0, X], [0, 'Elvish Visionary']], mao: [A] }); const h = mao(r); M.avancar(r); ateFinal(r, ou(recusa, nada)); igual(mao(r), h, '"pode": recusei');
  const d = cena({ campo: [[0, X], [0, 'Elvish Visionary']], mao: [A] }); d.turno.ativo = 1; const id0 = objN(d, 0, 'Elvish Visionary').id; andaAte(d, 'final', ou(sim)); M.avancar(d); resolveTudo(d, sim); igual(objN(d, 0, 'Elvish Visionary').id, id0, 'não no turno do oponente'); igual(mao(d), 2, 'só a compra do meu turno');
  const f = cena({ campo: [[0, X], [1, HG], ...terrenos(3, 0, MT)], mao: [[0, 'Threaten'], A] }); joga(f, 'Threaten', alvoN(f, HG)); ok(objN(f, 0, HG), 'roubei o Gigante'); ateFinal(f, ou(sim, alvoN(f, HG))); ok(objN(f, 0, HG), 'volta sob MEU controle'); andaAte(f, 'manutencao'); ok(objN(f, 0, HG), 'e continua meu depois do turno');
});
prova("Commander's Plate", '+3/+3 e proteção das cores fora da identidade do comandante; equipar comandante {3}, equipar {5}', () => {
  const X = "Commander's Plate";
  const e = cena({ cmd: [K], campo: [[0, X], [0, HG], ...terrenos(5, 0, 'Wastes')], mao: [A] }); meu(e, X, alvoN(e, HG)); const g = objN(e, 0, HG); igual(objN(e, 0, X).anexo?.id, g.id, 'equipou a não comandante pagando {5}'); igual(pt(e, g), [6, 6]);
  igual(e.campo.filter((i: number) => e.objs[i].n === 'Wastes' && e.objs[i].virada).length, 5, 'equipar {5}');
  for (const [s, prot] of [[LB, false], ['Doom Blade', true], ['Unsummon', true], ['Swords to Plowshares', true], ['Beast Within', true]] as const) {
    const t = cena({ cmd: [K], campo: [[0, X], [0, HG], [1, LE], [1, 'Elvish Visionary'], [1, SR], ...terrenos(5, 0, 'Wastes')], mao: [A] }); meu(t, X, alvoN(t, HG)); for (const l of [SW, IS, PL, FO, FO, FO, MT]) t.por(0, l);
    const al: string[] = []; t.por(0, s, { zona: 'mao' }); t.perg = null!; joga(t, s, listaAlvos(t, al, alvoN(t, LE)));
    ok(al.length, s + ': perguntou o alvo'); igual(al.includes(HG), !prot, s + (prot ? ' não pode mirar' : ' pode mirar') + ': ' + al);
  }
  const c = cena({ cmd: [K], campo: [[0, X], [0, HG], ...terrenos(3, 0, 'Wastes')], mao: [A] }); c.por(0, K, { obj: { cmd: true } }); const al: string[] = []; meu(c, X, listaAlvos(c, al, alvoN(c, K))); igual(pt(c, objN(c, 0, K)), [6, 6], 'equipar comandante {3}'); ok(!al.includes(HG), 'com {3} só o comandante: ' + al);
});
prova('Helm of the Host', 'no começo do combate no seu turno, ficha cópia da equipada, não lendária, com ímpeto; equipar {5}', () => {
  const X = 'Helm of the Host';
  const e = cena({ campo: [[0, X], [0, K], ...terrenos(5, 0, 'Wastes')], mao: [A] }); meu(e, X, alvoN(e, K)); objN(e, 0, K).marc['+1/+1'] = 2; andaAte(e, 'principal2', loga((p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1));
  const fs = fichas(e); igual(fs.length, 1, 'uma ficha'); const f = fs[0]; igual(f.n, K); ok(M.temKw(e, f, 'pressa'), 'ímpeto'); igual(mais1(f), 0, 'sem os marcadores'); ok(!M.dadoDe(e, f).super?.includes('Legendary'), 'não lendária'); ok(objN(e, 0, K) && e.campo.filter((i: number) => e.objs[i].n === K).length === 2, 'as duas ficam (sem regra da lenda)');
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(fichas(e).length, 1, 'nada no turno do oponente'); andaAte(e, 'principal2', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(fichas(e).length, 2, 'outra no meu turno');
  const s = cena({ campo: [[0, X], [0, HG]], mao: [A] }); andaAte(s, 'principal2', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(fichas(s).length, 0, 'solto: nada');
  const c = cena({ campo: [[0, X], [0, HG], ...terrenos(4, 0, 'Wastes')], mao: [A] }); ok(!podeAtivar(c, X), 'quatro terrenos não pagam {5}');
});

// ---------- criaturas ----------
prova('Toski, Bearer of Secrets', 'não pode ser anulada; indestrutível; ataca todo combate; criatura sua causa dano de combate a jogador: compra', () => {
  const X = 'Toski, Bearer of Secrets';
  const n = cena({ campo: terrenos(4, 0, FO), mao: [[0, X], A] }); n.por(1, CT, { zona: 'mao' }); n.por(1, IS); n.por(1, IS); M.avancar(n); conj(n, X); resolveTudo(n, loga((p: any) => p.tipo === 'alvo' ? 0 : -1)); for (let g = 0; n.pilha.length && g < 8; g++) { const k = n.perg.ops.findIndex((o: any) => o.a === 'conjurar' && n.objs[o.id].n === CT); respE(n, (o: any) => k >= 0 ? o === n.perg.ops[k] : o.a === 'passar'); } ok(objN(n, 0, X), 'resolveu apesar do Counterspell: ' + noCampo(n));
  const d = cena({ campo: [[0, X], ...terrenos(4, 0, SW)], mao: [[0, 'Damnation'], A] }); joga(d, 'Damnation'); ok(objN(d, 0, X), 'indestrutível');
  const a = cena({ campo: [[0, X], [0, GB], [0, HG], [1, VN]], mao: [A] }); const h = mao(a); ate(a, 'atacar'); ok(!a.perg.ops.some((o: any) => o.a === 'pronto'), 'obrigada a atacar: não dá para fechar sem ela'); atacaCom(a, objN(a, 0, X)); atacaCom(a, objN(a, 0, GB)); fecha(a, 'atacar'); andaAte(a, 'principal2', loga(semBloqueio())); igual(vida(a, 1), 37); igual(mao(a), h + 2, 'uma por criatura que acertou');
  const b = cena({ campo: [[0, X], [1, HG]], mao: [A] }); const hb = mao(b); andaAte(b, 'principal2', loga((p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1)); igual(mao(b), hb, 'bloqueada: nada'); ok(objN(b, 0, X), 'sobrevive ao bloqueio');
});
prova('Ohran Frostfang', 'criatura de neve; suas atacantes têm toque mortífero; criatura sua causa dano de combate a jogador: compra', () => {
  const X = 'Ohran Frostfang';
  const e = cena({ campo: [[0, X], [0, GB], [0, LE], [1, 'Colossal Dreadmaw']], mao: [A] }); ok(M.dadoDe(e, objN(e, 0, X)).super?.includes('Snow'), 'neve'); ok(!M.temKw(e, objN(e, 0, GB), 'toqueMortifero'), 'fora do ataque não'); const h = mao(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); atacaCom(e, objN(e, 0, LE)); fecha(e, 'atacar');
  andaAte(e, 'principal2', loga((p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.atk].n === GB); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }));
  ok(cemitDe(e, 1).includes('Colossal Dreadmaw'), 'toque mortífero matou o 6/4'); igual(vida(e, 1), 39); igual(mao(e), h + 1, 'comprou pela que acertou');
  const b = cena({ campo: [[0, X], [0, GB], [1, HG]], mao: [A] }); b.turno.ativo = 1; let tm = true; andaAte(b, 'principal2', loga((p: any) => { if (p.tipo === 'bloquear') { tm = M.temKw(b, objN(b, 0, GB), 'toqueMortifero'); return p.ops.findIndex((o: any) => o.a === 'bloquear' && o.id === objN(b, 0, GB).id); } if (p.tipo === 'atacar') { const k = p.ops.findIndex((o: any) => o.a === 'atacar' && b.objs[o.id].n === HG); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; })); ok(!tm, 'bloqueando não tem toque mortífero'); ok(objN(b, 1, HG), 'o Gigante vive');
});
prova('Soul Warden', 'sempre que outra criatura entra, você ganha 1 de vida', () => {
  const X = 'Soul Warden';
  const s = cena({ campo: [[0, PL]], mao: [[0, X], A] }); joga(s, X); igual(vida(s, 0), 40, 'ela mesma não');
  const e = cena({ campo: [[0, X]], mao: [[0, OR], [0, SR]] }); joga(e, OR); igual(vida(e, 0), 41); const w = cena({ campo: [[0, X], [0, PL]], mao: [[0, SR], A] }); joga(w, SR); igual(vida(w, 0), 40, 'não criatura não');
  const o = cena({ campo: [[0, X], [1, 'Island']], mao: [A] }); o.por(1, HG); M.avancar(o, (x: any) => !!x.perg); resolveTudo(o); igual(vida(o, 0), 41, 'criatura do oponente também'); igual(vida(o, 1), 40);
  const t = cena({ campo: [[0, X], ...terrenos(4, 0, MT)], mao: [[0, 'Dragon Fodder'], A] }); joga(t, 'Dragon Fodder'); igual(vida(t, 0), 42, 'duas fichas: 2');
});
prova('Disciple of Freyalise', 'ao entrar, pode sacrificar outra criatura: ganha X de vida e compra X (poder dela)', () => {
  const X = 'Disciple of Freyalise'; const base = () => cena({ campo: [...terrenos(6, 0, FO), [0, HG], [0, GB], [1, VN]], mao: [[0, X], A] });
  const e = base(); objN(e, 0, HG).marc['+1/+1'] = 2; const l: string[] = []; jogaFace(e, X, undefined, vistas(e, l, ou(sim, escolhe(e, HG)))); ok(cemit(e).includes(HG), 'sacrificado'); igual(vida(e, 0), 45, 'poder 5 com marcadores'); igual(mao(e), 6, 'âncora + 5'); ok(!l.includes(VN) && !l.includes(X), 'só outra criatura minha: ' + l);
  const r = base(); jogaFace(r, X, undefined, ou(recusa, nada)); ok(objN(r, 0, HG) && objN(r, 0, GB), '"pode": recusei'); igual([vida(r, 0), mao(r)], [40, 1]);
  const s = cena({ campo: terrenos(6, 0, FO), mao: [[0, X], A] }); jogaFace(s, X, undefined, sim); ok(objN(s, 0, X), 'sozinha não se sacrifica'); igual([vida(s, 0), mao(s)], [40, 1]);
});
prova('Disciple of Freyalise', 'verso Garden of Freyalise: paga 3 de vida ou entra virado; {T}: {G}', () => {
  const X = 'Disciple of Freyalise';
  for (const paga of [true, false]) { const e = cena({ mao: [[0, X], A] }); e.turno.feito = false; const o = terrenoFace(e, X, 0, (p: any) => p.tipo === 'aMenosQue' || p.tipo === 'talvez' ? p.ops.findIndex((q: any) => q.a === (paga ? 'pagar' : 'naoPagar') || q.a === (paga ? 'sim' : 'nao')) : -1); igual(vida(e, 0), paga ? 37 : 40); igual(!!o.virada, !paga); o.virada = false; const ps = pacotes(e, o); ok(tem(ps, 'G') && !tem(ps, 'B'), '{G}: ' + JSON.stringify(ps)); }
});
prova('Walking Ballista', 'entra com X marcadores; {4}: põe um; remova um: 1 de dano em qualquer alvo', () => {
  const X = 'Walking Ballista';
  const entra = (n: number, x: number) => { const e = cena({ campo: [...terrenos(n, 0, 'Wastes'), [1, LE]], mao: [[0, X], A] }); joga(e, X, (p: any) => p.tipo === 'x' ? p.ops.findIndex((q: any) => q.v === x) : -1); return e; };
  const e = entra(6, 3); const o = objN(e, 0, X); ok(o, 'entrou'); igual(mais1(o), 3); igual(pt(e, o), [3, 3]); igual(e.campo.filter((i: number) => e.objs[i].n === 'Wastes' && e.objs[i].virada).length, 6, '{X}{X}');
  const z = entra(4, 0); ok(cemit(z).includes(X), 'X=0: 0/0 morre');
  const p = entra(8, 2); meu(p, X); const b = objN(p, 0, X); const usadas = p.campo.filter((i: number) => p.objs[i].n === 'Wastes' && p.objs[i].virada).length; ok(mais1(b) === 3 ? usadas === 8 : usadas === 4, 'primeira habilidade: ' + mais1(b) + ' marcadores, ' + usadas + ' terrenos virados');
  const d = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [A] }); d.por(0, X, { obj: { marc: { '+1/+1': 2 } } }); d.por(1, LE);
  const ab = (k: number, f: (p: any) => number) => { d.perg = null!; M.avancar(d); ativa(d, X, k); resolveTudo(d, loga(f)); };
  d.perg = null!; M.avancar(d); const ops = d.perg.ops.filter((q: any) => q.a === 'ativar' && d.objs[q.id].n === X); igual(ops.length, 2, 'duas ativadas');
  const kPing = ops.findIndex((q: any) => /dano|remov/i.test(JSON.stringify(M.atvDe(d, d.objs[q.id])[q.k]))); ok(kPing >= 0, 'acha o ping');
  ab(kPing, alvoN(d, LE)); ok(cemitDe(d, 1).includes(LE), '1 de dano mata o Elfo'); igual(mais1(objN(d, 0, X)), 1); ab(kPing, alvoJ(1)); igual(vida(d, 1), 39, 'jogador'); ok(cemit(d).includes(X), 'sem marcador morre');
  const q = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [A] }); q.por(0, X, { obj: { marc: { '+1/+1': 1 } } }); q.perg = null!; M.avancar(q); const oq = q.perg.ops.filter((r: any) => r.a === 'ativar'); ativa(q, X, oq.findIndex((r: any) => r.k !== ops[kPing].k)); resolveTudo(q); igual(mais1(objN(q, 0, X)), 2, '{4}: +1'); igual(q.campo.filter((i: number) => q.objs[i].n === 'Wastes' && q.objs[i].virada).length, 4);
});
prova('Dauthi Voidwalker', 'sombra; cards que iriam ao cemitério de oponente são exilados com marcador; {T}, sacrifica: jogar um deles sem pagar neste turno', () => {
  const X = 'Dauthi Voidwalker';
  const a = cena({ campo: [[0, X], [1, HG], [1, 'Colossal Dreadmaw']], mao: [A] }); ate(a, 'atacar'); atacaCom(a, objN(a, 0, X)); fecha(a, 'atacar'); igual(bloqueios(a, X), [], 'sombra: sem sombra não bloqueia'); igual(vida(a, 1), 37);
  const b = cena({ campo: [[0, X], [1, HG]], mao: [A] }); b.turno.ativo = 1; let podeB: boolean | null = null; andaAte(b, 'principal2', (p: any) => { if (p.tipo === 'atacar') { const k = p.ops.findIndex((o: any) => o.a === 'atacar' && b.objs[o.id].n === HG); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } if (p.tipo === 'bloquear') { podeB = p.ops.some((o: any) => o.a === 'bloquear' && b.objs[o.id].n === X); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); ok(podeB !== true, 'sombra não bloqueia quem não tem'); igual(vida(b, 0), 37, 'o Gigante atacou');
  const cen = () => { const e = cena({ campo: [[0, X], [1, HG], ...terrenos(3, 0, SW)], mao: [[0, 'Doom Blade'], A] }); return e; };
  const m = cen(); joga(m, 'Doom Blade', alvoN(m, HG)); ok(exilado(m, HG) && !cemitDe(m, 1).includes(HG), 'criatura do oponente exilada'); ok(cemit(m).includes('Doom Blade'), 'a minha vai ao cemitério');
  const s = cen(); s.por(1, DV, { zona: 'mao' }); const dv = s.jogs[1].zonas.mao[s.jogs[1].zonas.mao.length - 1]; M.mover(s, dv, 'cemiterio'); ok(exilado(s, DV), 'da mão também'); const ob = Object.values<any>(s.objs).find((o: any) => o.n === DV); ok(ob.marc?.void >= 1, 'com marcador void: ' + JSON.stringify(ob.marc));
  const u = cen(); joga(u, 'Doom Blade', alvoN(u, HG)); const v = objN(u, 0, X); v.doente = false; meu(u, X, escolhe(u, HG)); ok(cemit(u).includes(X), 'sacrificada'); u.perg = null!; M.avancar(u); ok(u.perg.ops.some((o: any) => o.a === 'conjurar' && u.objs[o.id].n === HG), 'posso jogar o Gigante sem pagar (só 1 Pântano livre)'); joga(u, HG); ok(objN(u, 0, HG), 'entrou sob meu controle');
  const t = cen(); joga(t, 'Doom Blade', alvoN(t, HG)); objN(t, 0, X).doente = false; meu(t, X, escolhe(t, HG)); andaAte(t, 'manutencao'); andaAte(t, 'compra'); andaAte(t, 'principal1'); ok(!podeConj2(t, HG), 'só neste turno');
});
prova("Thassa's Oracle", 'ao entrar, olha X do topo (devoção ao azul): até uma no topo, resto no fundo; X ≥ cards no grimório: vence', () => {
  const X = "Thassa's Oracle";
  const e = cena({ campo: terrenos(2, 0, IS), mao: [[0, X], A] }); noGrim(e, HG); noGrim(e, GB); const n = e.jogs[0].zonas.grimorio.length; const l: string[] = []; joga(e, X, vistas(e, l, escolhe(e, HG))); ok(l.includes(HG) && l.includes(GB), 'olhou as duas: ' + l); igual(topo(e), HG, 'escolhi o Gigante para o topo'); igual(e.objs[e.jogs[0].zonas.grimorio[0]].n, GB, 'o Urso ao fundo'); igual(e.jogs[0].zonas.grimorio.length, n); ok(!e.fim);
  const z = cena({ campo: terrenos(2, 0, IS), mao: [[0, X], A] }); noGrim(z, HG); noGrim(z, GB); joga(z, X, nada); ok(![HG, GB].includes(topo(z)), '"até uma": nenhuma, as duas ao fundo: ' + topo(z));
  const v = cena({ grimorio: 2, campo: terrenos(2, 0, IS), mao: [[0, X], A] }); joga(v, X); ok(v.fim || v.jogs[1].perdeu, 'devoção 2, grimório 2: venci');
  const q = cena({ grimorio: 3, campo: terrenos(2, 0, IS), mao: [[0, X], A] }); joga(q, X); ok(!q.fim && !q.jogs[1].perdeu, 'grimório 3: não');
  const d = cena({ grimorio: 3, campo: [...terrenos(2, 0, IS), [0, 'Cloudkin Seer']], mao: [[0, X], A] }); joga(d, X); ok(d.fim || d.jogs[1].perdeu, 'devoção 3 com o Cloudkin Seer');
});
