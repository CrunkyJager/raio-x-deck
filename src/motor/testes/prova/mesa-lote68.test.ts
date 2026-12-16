// src/motor/testes/prova/mesa-lote68.test.ts — T69 lote 68: 24 cartas da lista fixa do FARSEER (de Strip Mine a Opposition Agent).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Cada carta testada em tudo o que o Oracle diz.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const LOG = process.env.LOG68;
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

// ---------- terrenos ----------
prova('Strip Mine', '{T}: {C}; {T}, sacrifica: destrua o terreno alvo (inclusive básico, o meu ou o do oponente)', () => {
  const X = 'Strip Mine';
  const c = cena({ campo: [[0, X]], mao: [A] }); ok(manaDe(c, X).some((p: any) => p.C === 1) && cores(manaDe(c, X)) === '', 'só {C}');
  const u = cena({ mao: [[0, X], A] }); terreno(u, X); ok(!objN(u, 0, X).virada, 'entra desvirado');
  const e = cena({ campo: [[0, X], [0, FO], [1, IS], [1, HG], [1, SR]], mao: [A] }); const al: string[] = []; meu(e, X, listaAlvos(e, al, alvoN(e, IS))); ok(cemit(e).includes(X), 'sacrificado'); ok(cemit(e, 1).includes(IS), 'básico destruído'); ok(al.includes(FO) && !al.includes(HG) && !al.includes(SR), 'só terrenos: ' + al);
  const d = cena({ campo: [[0, X], [1, 'Darksteel Citadel']], mao: [A] }); meu(d, X, alvoN(d, 'Darksteel Citadel')); ok(objN(d, 1, 'Darksteel Citadel'), 'indestrutível fica'); ok(cemit(d).includes(X));
  const m = cena({ campo: [[0, X], [0, FO]], mao: [A] }); meu(m, X, alvoN(m, FO)); ok(cemit(m).includes(FO), 'o meu também');
  const t = cena({ campo: [[0, X, { virada: true }], [1, IS]], mao: [A] }); ok(!podeAtivar(t, X), 'virada não ativa');
});
prova('Emergence Zone', '{T}: {C}; {1}, {T}, sacrifica: neste turno conjure mágicas como se tivessem lampejo', () => {
  const X = 'Emergence Zone';
  const c = cena({ campo: [[0, X]], mao: [A] }); ok(manaDe(c, X).some((p: any) => p.C === 1) && cores(manaDe(c, X)) === '');
  const cen = () => { const e = cena({ campo: [[0, X], [0, W], [0, FO], [0, FO], [0, MT], [0, MT]], mao: [[0, GB], [0, DV], A] }); e.turno.ativo = 1; return e; };
  const s = cen(); ok(!podeConj2(s, GB), 'sem ativar não');
  const e = cen(); meu(e, X); ok(cemit(e).includes(X), 'sacrificada'); igual(virados(e, W) + virados(e, FO) + virados(e, MT), 1, 'paguei {1}'); ok(podeConj2(e, GB), 'criatura no turno do oponente');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); ok(!podeConj2(e, GB), 'só neste turno');
  const n = cena({ campo: [[0, X]], mao: [[0, GB], A] }); ok(!podeAtivar(n, X), 'precisa do {1} além de virar ela');
});
prova('Graven Cairns', '{T}: {C}; {B/R}, {T}: {B}{B}, {B}{R} ou {R}{R}', () => {
  const X = 'Graven Cairns';
  const s = cena({ campo: [[0, X]], mao: [[0, LB], A] }); ok(!podeConjurar(s, LB), 'sozinho não dá cor'); ok(manaDe(s, X).some((p: any) => p.C === 1), '{C}');
  const com = (t: string, n: string, mais: any[] = []) => { const e = cena({ campo: [[0, X], [0, t], ...mais], mao: [[0, n], A] }); return podeConjurar(e, n); };
  ok(com(SW, 'Sign in Blood'), '{B}{B} com um Pântano'); ok(com(MT, 'Sign in Blood'), '{R} paga o filtro e sai {B}{B}'); ok(com(SW, 'Dragon Fodder') === true, '{1}{R}');
  ok(com(SW, 'Goblin Chieftain', [[0, MT]]), '{R}{R} do filtro + Montanha'); ok(!com(W, 'Sign in Blood'), '{C} não paga {B/R}'); ok(!com(FO, LB), '{G} não paga o filtro');
  ok(com(SW, 'Terminate', [[1, GB]]), '{B}{R}');
  const u = cena({ mao: [[0, X], A] }); terreno(u, X); ok(!objN(u, 0, X).virada, 'entra desvirado');
});
function vigia(X: string, cor: string, sub: string[]) {
  const vai = (cem: boolean) => { const e = cena({ mao: [[0, X], A] }); noGrim(e, HG); let perguntou = false; terreno(e, X, (p: any) => { if (p.tipo === 'acao') return -1; perguntou = true; return p.ops.findIndex((o: any) => o.a === (cem ? 'cemiterio' : 'topo')); }); return { e, perguntou }; };
  const c = vai(true); ok(c.perguntou, 'vigiar pergunta'); ok(cemit(c.e).includes(HG), 'foi ao cemitério');
  const t = vai(false); igual(cemit(t.e), [], 'ficou no grimório'); igual(topo(t.e), HG);
  const o = objN(t.e, 0, X); ok(o.virada, 'entra virado'); ok(!pacotes(t.e, o).length, 'virado não dá mana'); o.virada = false; igual(cores(manaDe(t.e, X)), cor); ok(manaDe(t.e, X).every((p: any) => !p.C && Object.values<number>(p).reduce((a, b) => a + b, 0) === 1), 'uma mana por vez'); const d = M.dadoDe(t.e, o); ok(sub.every(s => d.sub.includes(s)), 'subtipos: ' + d.sub);
}
prova('Hedge Maze', 'Floresta e Ilha; entra virado; ao entrar, vigiar 1; {T}: {G} ou {U}', () => vigia('Hedge Maze', 'UG', [FO, IS]));
prova('Raucous Theater', 'Pântano e Montanha; entra virado; ao entrar, vigiar 1; {T}: {B} ou {R}', () => vigia('Raucous Theater', 'BR', [SW, MT]));
prova('Shadowy Backstreet', 'Planície e Pântano; entra virado; ao entrar, vigiar 1; {T}: {W} ou {B}', () => vigia('Shadowy Backstreet', 'WB', [PL, SW]));
prova('Gloomlake Verge', '{T}: {U}; {T}: {B} só se você controla uma Ilha ou um Pântano', () => {
  const X = 'Gloomlake Verge';
  const com = (...c: any[]) => { const e = cena({ campo: [[0, X], ...c], mao: [A] }); return cores(manaDe(e, X)); };
  igual(com(), 'U', 'sozinho (ele não é Ilha)'); igual(com([0, IS]), 'UB'); igual(com([0, SW]), 'UB'); igual(com([0, 'Watery Grave']), 'UB'); igual(com([0, FO]), 'U'); igual(com([1, IS], [1, SW]), 'U', 'os do oponente não contam'); igual(com([0, X]), 'U');
  const e = cena({ campo: [[0, X]], mao: [[0, 'Reassembling Skeleton'], A] }); e.por(0, W); ok(!podeConjurar(e, 'Reassembling Skeleton'), 'sem {B}'); const u = cena({ mao: [[0, X], A] }); terreno(u, X); ok(!objN(u, 0, X).virada, 'entra desvirado');
});
prova('Maze of Ith', '{T}: desvire a criatura atacante alvo e previna o dano de combate causado a ela e por ela neste turno', () => {
  const X = 'Maze of Ith';
  const c = cena({ campo: [[0, X]], mao: [[0, LB], A] }); ok(!pacotes(c, objN(c, 0, X)).length, 'não dá mana');
  const n = cena({ campo: [[0, X], [0, GB], [1, HG]], mao: [A] }); ok(!podeAtivar(n, X), 'sem atacante, sem alvo');
  const vai = (bloqueia: boolean) => {
    const e = cena({ campo: [[0, X], [0, GB], [1, HG]], mao: [A] }); e.turno.ativo = 1; const h = objN(e, 1, HG); M.avancar(e);
    let usou = false; const al: string[] = [];
    for (let g = 0; e.perg && !e.fim && e.turno.passo !== 'principal2' && g < 80; g++) {
      const p = e.perg; let k = -1;
      if (p.tipo === 'atacar') { k = p.ops.findIndex((o: any) => o.a === 'atacar' && o.id === h.id); if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'pronto'); }
      else if (p.tipo === 'bloquear') { k = bloqueia ? p.ops.findIndex((o: any) => o.a === 'bloquear') : -1; if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'pronto'); }
      else if (p.tipo === 'alvo') { al.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); k = 0; }
      else if (p.tipo === 'acao') { const a = !usou && p.j === 0 && (!bloqueia || e.turno.passo !== 'atacantes') ? p.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === X) : -1; if (a >= 0) { usou = true; k = a; } else k = p.ops.findIndex((o: any) => o.a === 'passar'); }
      else k = M.agenteBasico()(e, p);
      M.responder(e, k); if (!e.perg) M.avancar(e);
    }
    ok(usou, 'ativei'); return { e, h, al };
  };
  const a = vai(false); igual(vida(a.e, 0), 40, 'sem dano em mim'); ok(!a.h.virada, 'atacante desvirada'); ok(!a.al.includes(GB), 'só atacante: ' + a.al);
  const b = vai(true); ok(objN(b.e, 0, GB), 'o bloqueador sobrevive'); igual(b.h.dano, 0, 'ela não toma dano');
  const m = cena({ campo: [[0, X], [0, HG]], mao: [A] }); const h = objN(m, 0, HG); ate(m, 'atacar'); atacaCom(m, h); fecha(m, 'atacar'); meu(m, X, alvoN(m, HG)); ok(!h.virada, 'a minha também desvira'); andaAte(m, 'principal2'); igual(vida(m, 1), 40, 'e não causa dano');
});
prova('Talon Gates of Madara', 'Portão; ao entrar, até uma criatura alvo sai de fase; {T}: {C}; {1},{T}: qualquer cor; {4}: ponha da sua mão no campo', () => {
  const X = 'Talon Gates of Madara';
  const e = cena({ campo: [[1, HG]], mao: [[0, X], A] }); const h = objN(e, 1, HG); terreno(e, X, alvoN(e, HG)); ok(!noCampo(e, 1).includes(HG) && h.zona === 'faseado', 'saiu de fase: ' + h.zona); const t = objN(e, 0, X); ok(!t.virada, 'entra desvirado'); ok(M.dadoDe(e, t).sub.includes('Gate'));
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); ok(noCampo(e, 1).includes(HG), 'volta na etapa de desvirar do dono');
  const z = cena({ campo: [[1, HG]], mao: [[0, X], A] }); terreno(z, X, nada); ok(noCampo(z, 1).includes(HG), 'até uma: posso não escolher');
  const s = cena({ campo: [[0, X]], mao: [[0, LE], A] }); ok(manaDe(s, X).some((p: any) => p.C === 1), '{C}'); ok(!podeConjurar(s, LE), 'sem o {1} não há cor');
  const c = cena({ campo: [[0, X], [0, W]], mao: [[0, LE], A] }); ok(podeConjurar(c, LE), '{1},{T}: {G}');
  const m = cena({ campo: terrenos(4, 0, W), mao: [[0, X], A] }); m.turno.feito = true; meu(m, X, nada); ok(noCampo(m, 0).includes(X), '{4}: entra mesmo já tendo jogado terreno'); igual(virados(m, W), 4);
  const i = cena({ campo: terrenos(4, 0, W), mao: [[0, X], A] }); i.turno.ativo = 1; ok(podeAtivar(i, X), 'habilidade ativada: vale no turno do oponente');
  ok(!podeAtivar(cena({ campo: terrenos(3, 0, W), mao: [[0, X], A] }), X), 'com 3 não');
});
prova("Thespian's Stage", "{T}: {C}; {2},{T}: vira cópia do terreno alvo, mantendo esta habilidade", () => {
  const X = "Thespian's Stage";
  const c = cena({ campo: [[0, X]], mao: [A] }); ok(manaDe(c, X).some((p: any) => p.C === 1) && cores(manaDe(c, X)) === '');
  const e = cena({ campo: [[0, X], [0, W], [0, W], [1, IS], [1, HG]], mao: [A] }); const s = objN(e, 0, X); const al: string[] = []; meu(e, X, listaAlvos(e, al, alvoN(e, IS))); ok(al.includes(W) && !al.includes(HG), 'alvo: terreno (de qualquer um): ' + al);
  const d = M.dadoDe(e, s); ok(d.sub.includes(IS), 'virou Ilha: ' + d.sub); ok(s.virada, 'continua virada'); s.virada = false; igual(cores(pacotes(e, s)), 'U', 'mana da Ilha'); ok(!pacotes(e, s).some((p: any) => p.C), 'perdeu o {C} do Stage');
  for (const o of e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === W)) o.virada = false;
  meu(e, s.n, alvoN(e, W)); ok(!(M.dadoDe(e, s).sub || []).includes(IS), 'mantém a habilidade: copia de novo'); s.virada = false; ok(pacotes(e, s).some((p: any) => p.C === 1), 'agora Wastes');
  ok(!podeAtivar(cena({ campo: [[0, X], [0, W], [1, IS]], mao: [A] }), X), '{2} com só um terreno a mais não');
});

// ---------- artefatos ----------
prova('Worn Powerstone', 'entra virado; {T}: {C}{C}', () => {
  const X = 'Worn Powerstone';
  const e = cena({ campo: terrenos(3, 0, W), mao: [[0, X], A] }); joga(e, X); const o = objN(e, 0, X); ok(o.virada, 'entra virado'); o.virada = false; const ps = pacotes(e, o); ok(ps.length === 1 && ps[0].C === 2, JSON.stringify(ps));
});
prova('Emerald Medallion', 'mágicas verdes que você conjura custam {1} a menos', () => {
  const X = 'Emerald Medallion';
  const com = (n: string, campo: any[]) => podeConjurar(cena({ campo: [[0, X], ...campo], mao: [[0, n], A] }), n);
  ok(com(GB, [[0, FO]]), '{1}{G} por {G}'); ok(!com(LE, []), 'o {G} não se reduz'); ok(!com(GB, [[0, W]]), 'falta o {G}'); ok(!com(HG, terrenos(3, 0, MT)), 'vermelha não');
  ok(!com('Putrefy', [[0, FO]]), 'multicolorida ainda pede o {B}');
  ok(!podeConjurar(cena({ campo: [[1, X], [0, FO]], mao: [[0, GB], A] }), GB), 'o do oponente não me ajuda');
  ok(podeConjurar(cena({ campo: [[0, X], [0, X], [0, FO]], mao: [[0, 'Elvish Archdruid'], A] }), 'Elvish Archdruid') === false, 'dois: {1}{G}{G} ainda pede dois {G}');
  ok(podeConjurar(cena({ campo: [[0, X], [0, FO], [0, FO]], mao: [[0, 'Elvish Archdruid'], A] }), 'Elvish Archdruid'), 'um: {G}{G}');
});

// ---------- criaturas ----------
prova('Laboratory Maniac', '2/2; se você fosse comprar com o grimório vazio, você vence', () => {
  const X = 'Laboratory Maniac';
  const e = cena({ campo: [[0, X], ...terrenos(3, 0, IS)], mao: [[0, DV], A], grimorio: 0 }); igual(pt(e, objN(e, 0, X)), [2, 2]); joga(e, DV); ok(e.fim, 'acabou'); igual((e.fim as any).vencedor, 0, 'eu venci');
  const u = cena({ campo: [[0, X], ...terrenos(3, 0, IS)], mao: [[0, DV], A], grimorio: 2 }); joga(u, DV); ok(!u.fim, 'comprar as últimas não vence'); igual(grim(u), 0);
  const o = cena({ jogs: 3, campo: [[1, X], ...terrenos(3, 0, IS)], mao: [[0, DV], A], grimorio: 0 }); M.avancar(o); conj(o, DV); resolveTudo(o); ok(!o.jogs[1].perdeu ? true : false, 'o Maniac é do oponente'); igual((o.jogs[0] as any).saiu, 'perdeu', 'eu perco por comprar de grimório vazio');
});
prova('Mayhem Devil', '3/3; sempre que um jogador sacrificar um permanente, 1 de dano em qualquer alvo', () => {
  const X = 'Mayhem Devil';
  const e = cena({ campo: [[0, X], [0, 'Strip Mine'], [1, IS], [1, HG]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [3, 3]); meu(e, 'Strip Mine', ou(alvoN(e, IS), alvoJ(1))); igual(vida(e, 1), 39, 'meu sacrifício (terreno)');
  const c = cena({ campo: [[0, X], [0, SW], [0, GB], [1, HG]], mao: [[0, 'Culling the Weak'], A] }); joga(c, 'Culling the Weak', ou(escolhe(c, GB), alvoN(c, HG))); igual(objN(c, 1, HG).dano, 1, 'em criatura também');
  const o = cena({ campo: [[0, X], [1, 'Strip Mine'], [0, FO]], mao: [A] }); o.turno.ativo = 1; o.perg = null!; M.avancar(o); for (let g = 0; o.perg && !cemit(o, 1).includes('Strip Mine') && g < 20; g++) { const p = o.perg; let k = p.j === 1 ? p.ops.findIndex((q: any) => q.a === 'ativar') : -1; if (p.tipo === 'alvo') k = Math.max(0, p.ops.findIndex((q: any) => q.o !== undefined && o.objs[q.o].n === FO)); if (k < 0) k = p.ops.findIndex((q: any) => q.a === 'passar'); M.responder(o, k); if (!o.perg) M.avancar(o); } resolveTudo(o, loga(alvoJ(1))); igual(vida(o, 1), 39, 'sacrifício do oponente também');
  const m = cena({ campo: [[0, X], [0, GB], [0, SW], [0, SW], [0, SW]], mao: [[0, 'Murder'], A] }); joga(m, 'Murder', alvoN(m, GB)); igual([vida(m, 0), vida(m, 1)], [40, 40], 'morrer sem sacrifício não dispara');
});
prova('Selfless Spirit', '2/1 voar; sacrifica: suas criaturas ganham indestrutível até o fim do turno', () => {
  const X = 'Selfless Spirit';
  const e = cena({ campo: [[0, X], [0, GB], [1, HG], ...terrenos(3, 0, SW)], mao: [[0, 'Murder'], A] }); const s = objN(e, 0, X); igual(pt(e, s), [2, 1]); ok(kw(e, s, 'voar')); meu(e, X); ok(cemit(e).includes(X)); ok(kw(e, objN(e, 0, GB), 'indestrutivel'), 'as minhas'); ok(!kw(e, objN(e, 1, HG), 'indestrutivel'), 'não a do oponente'); joga(e, 'Murder', alvoN(e, GB)); ok(objN(e, 0, GB), 'sobrevive à destruição');
  andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, GB), 'indestrutivel'), 'acaba no fim do turno');
  const d = cena({ campo: [[0, X, { doente: true }]], mao: [A] }); ok(podeAtivar(d, X), 'sem {T}');
});
prova('Champion of Lambholt', '1/1; criaturas de poder menor não bloqueiam as suas; outra criatura sua entra: +1/+1 nele', () => {
  const X = 'Champion of Lambholt';
  const e = cena({ campo: terrenos(2, 0, FO).concat([[0, X]]), mao: [[0, GB], A] }); const c = objN(e, 0, X); igual(pt(e, c), [1, 1]); joga(e, GB); igual(mais1(c), 1); igual(pt(e, c), [2, 2]);
  const o = cena({ campo: [[0, X]], mao: [A] }); o.por(1, GB); M.avancar(o); resolveTudo(o); igual(mais1(objN(o, 0, X)), 0, 'do oponente não');
  const s = cena({ campo: terrenos(3, 0, FO), mao: [[0, X], A] }); joga(s, X); igual(mais1(objN(s, 0, X)), 0, 'ele mesmo não conta');
  const b = cena({ campo: [[0, X, { obj: { marc: { '+1/+1': 2 } } }], [0, LE], [1, GB], [1, HG], [1, DM]], mao: [A] }); const l = bloqueadores(b, objN(b, 0, LE)); ok(!l.includes(GB), 'poder 2 < 3 não bloqueia o Elfo: ' + l); ok(l.includes(HG) && l.includes(DM), 'poder 3 ou mais bloqueia: ' + l);
  const k = cena({ campo: [[0, X, { obj: { marc: { '+1/+1': 2 } } }], [1, GB], [1, HG]], mao: [A] }); const l2 = bloqueadores(k, objN(k, 0, X)); ok(!l2.includes(GB) && l2.includes(HG), 'vale para ele também: ' + l2);
});
prova('Displacer Kitten', '2/2; sempre que você conjurar mágica que não é criatura, exile até um permanente seu que não é terreno e devolva-o', () => {
  const X = 'Displacer Kitten';
  const e = cena({ campo: [[0, X], [0, GB, { obj: { marc: { '+1/+1': 2 } } }], [0, FO], [1, HG], [0, W]], mao: [[0, SR], A] }); igual(pt(e, objN(e, 0, X)), [2, 2]); const al: string[] = []; const antes = objN(e, 0, GB).ts; joga(e, SR, listaAlvos(e, al, alvoN(e, GB))); ok(!al.includes(FO) && !al.includes(W) && !al.includes(HG), 'só meus não terrenos: ' + al); const g = objN(e, 0, GB); ok(g && mais1(g) === 0, 'voltou novo, sem marcadores'); ok(g.ts !== antes, 'objeto novo');
  const n = cena({ campo: [[0, X], [0, GB, { obj: { marc: { '+1/+1': 2 } } }], [0, MT]], mao: [[0, SR], A] }); joga(n, SR, nada); igual(mais1(objN(n, 0, GB)), 2, 'até um: posso não escolher');
  const c = cena({ campo: [[0, X], [0, FO], [0, FO]], mao: [[0, GB], A] }); const al2: string[] = []; joga(c, GB, listaAlvos(c, al2, () => -1)); igual(al2.length, 0, 'criatura não dispara');
  // ficha exilada não volta
  const f = cena({ campo: [[0, X], [0, MT], [0, MT], [0, MT]], mao: [[0, 'Dragon Fodder'], [0, SR], A] }); joga(f, 'Dragon Fodder', nada); igual(fichas(f).length, 2); joga(f, SR, alvoN(f, 'Goblin Token')); igual(fichas(f).length, 1, 'ficha não volta');
  // devolve ao campo sob o controle do DONO
  const d = cena({ campo: [[0, X], [1, HG], ...terrenos(4, 0, MT)], mao: [[0, 'Threaten'], [0, SR], A] }); joga(d, 'Threaten', ou(alvoN(d, HG), nada)); joga(d, SR, alvoN(d, HG)); ok(objN(d, 1, HG), 'volta ao dono: ' + noCampo(d));
});
prova('Opposition Agent', 'lampejo; 3/2; você controla a busca do oponente; o que ele achar é exilado e você pode jogar com mana de qualquer cor', () => {
  const X = 'Opposition Agent';
  const l = cena({ campo: terrenos(3, 0, SW), mao: [[0, X], A] }); l.turno.ativo = 1; ok(podeConj2(l, X), 'lampejo'); joga(l, X); igual(pt(l, objN(l, 0, X)), [3, 2]);
  const e = cena({ campo: [[0, X]], mao: [A] }); noGrim(e, HG, 1); oponenteConjura(e, 'Diabolic Tutor', 4, SW); resolveTudo(e, loga(escolhe(e, HG))); ok(naZona(e, 1, 'exilio').includes(HG) && !naMaoTem(e, HG, 1), 'o card achado vai ao exílio: ' + naZona(e, 1, 'mao'));
});

// ---------- encantamento e mágicas ----------
prova("Teferi's Ageless Insight", 'se você fosse comprar um card, menos o primeiro de cada etapa de compra, compre dois', () => {
  const X = "Teferi's Ageless Insight";
  const e = cena({ campo: [[0, X], ...terrenos(3, 0, IS)], mao: [[0, DV], A] }); const m = mao(e); joga(e, DV); igual(mao(e), m - 1 + 4, 'cada compra vira duas');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); const n = mao(e); andaAte(e, 'principal1'); igual(mao(e), n + 1, 'o primeiro da minha etapa de compra é um só');
  const o = cena({ campo: [[1, X], ...terrenos(3, 0, IS)], mao: [[0, DV], A] }); const q = mao(o); joga(o, DV); igual(mao(o), q - 1 + 2, 'o do oponente não me dobra');
});
prova('Imperial Seal', 'busque um card, embaralhe e ponha-o no topo; você perde 2 de vida', () => {
  const X = 'Imperial Seal';
  for (const alvo of [HG, LB, FO]) { const e = cena({ campo: [[0, SW]], mao: [[0, X], A] }); for (const c of [HG, LB, FO]) noGrim(e, c); noGrim(e, W); const t = grim(e); joga(e, X, escolhe(e, alvo)); igual(topo(e), alvo, 'no topo'); igual(grim(e), t); ok(!naMaoTem(e, alvo)); igual(vida(e, 0), 38); ok(cemit(e).includes(X)); }
  const i = cena({ campo: [[0, SW], [0, MT]], mao: [[0, X], [0, LB], A] }); i.turno.ativo = 1; ok(podeConj2(i, LB), 'turno do oponente'); igual(i.turno.ativo, 1); ok(!podeConj2(i, X), 'é feitiço');
});
prova('Reprieve', 'devolva a mágica alvo à mão do dono; compre um card', () => {
  const X = 'Reprieve';
  const e = cena({ campo: terrenos(2, 0, PL), mao: [[0, X], A] }); oponenteConjura(e, DV, 3); const m = mao(e), m1 = mao(e, 1); ok(podeConj2(e, X)); conj(e, X); resolveTudo(e, loga(p => p.tipo === 'alvo' ? 0 : -1)); ok(naMaoTem(e, DV, 1), 'voltou à mão dele'); ok(!cemit(e, 1).includes(DV)); igual(mao(e, 1), m1 + 1, 'ele não comprou'); igual(mao(e), m, 'saiu o Reprieve, entrou 1'); ok(cemit(e).includes(X));
  const n = cena({ campo: terrenos(2, 0, PL), mao: [[0, X], A] }); ok(!podeConjurar(n, X), 'sem mágica na pilha');
  // mágica que não pode ser anulada também volta (não é anular)
  const u = cena({ campo: terrenos(2, 0, PL), mao: [[0, X], A] }); oponenteConjura(u, 'Supreme Verdict', 4, 'Hallowed Fountain'); ok(podeConj2(u, X)); conj(u, X); resolveTudo(u, loga(p => p.tipo === 'alvo' ? 0 : -1)); ok(naMaoTem(u, 'Supreme Verdict', 1), 'não anulável volta à mão');
});
prova('Saw in Half', 'destrói a criatura; se morrer assim, o controlador cria duas fichas cópias com metade do poder e resistência, para cima', () => {
  const X = 'Saw in Half';
  const e = cena({ campo: [...terrenos(3, 0, SW), [1, HG]], mao: [[0, X], A] }); joga(e, X, alvoN(e, HG)); ok(cemit(e, 1).includes(HG)); const f = fichas(e, 1); igual(f.length, 2, 'duas do controlador'); for (const o of f) { igual(o.n, HG); igual(pt(e, o), [2, 2], '3/3 -> 2/2'); } igual(fichas(e, 0).length, 0);
  const d = cena({ campo: [...terrenos(3, 0, SW), [0, DM]], mao: [[0, X], A] }); joga(d, X, alvoN(d, DM)); const g = fichas(d); igual(g.length, 2); igual(pt(d, g[0]), [3, 3], '6/6 -> 3/3'); ok(kw(d, g[0], 'atropelar'), 'copia o texto');
  const p = cena({ campo: [...terrenos(3, 0, SW), [1, 'Massacre Wurm']], mao: [[0, X], A] }); joga(p, X, alvoN(p, 'Massacre Wurm')); igual(pt(p, fichas(p, 1)[0]), [3, 3], '6/5 -> 3/3');
  const i = cena({ campo: [...terrenos(3, 0, SW), [1, 'Darksteel Myr']], mao: [[0, X], A] }); joga(i, X, alvoN(i, 'Darksteel Myr')); ok(objN(i, 1, 'Darksteel Myr') && !fichas(i, 1).length, 'indestrutível: não morre, sem fichas');
  const t = cena({ campo: [...terrenos(3, 0, SW), [1, HG]], mao: [[0, X], A] }); t.turno.ativo = 1; ok(podeConj2(t, X), 'instantânea');
});
prova('Culling Ritual', 'destrói cada permanente não terreno de valor de mana 2 ou menos; adiciona {B} ou {G} por cada destruído', () => {
  const X = 'Culling Ritual';
  const e = cena({ campo: [...terrenos(2, 0, SW), ...terrenos(2, 0, FO), [0, LE], [1, GB], [1, SR], [1, 'Darksteel Myr'], [1, HG], [1, IS]], mao: [[0, X], [0, 'Elvish Archdruid'], A] });
  M.avancar(e); conj(e, X); for (let g = 0; e.perg && (e.pilha.length || e.perg.tipo !== 'acao') && g < 30; g++) { if (e.perg.tipo === 'acao') respE(e, (o: any) => o.a === 'passar'); else { const p = e.perg; M.responder(e, M.agenteBasico()(e, p)); } }
  ok(cemit(e).includes(LE) && cemit(e, 1).includes(GB) && cemit(e, 1).includes(SR), 'os baratos'); ok(objN(e, 1, HG), 'valor 4 fica'); ok(objN(e, 1, IS) && objN(e, 0, SW), 'terrenos ficam'); ok(objN(e, 1, 'Darksteel Myr'), 'indestrutível fica');
  const r: any = e.jogs[0].reserva; igual((r.B || 0) + (r.G || 0), 3, 'três destruídos (o indestrutível não conta): ' + JSON.stringify(r)); ok(!r.W && !r.U && !r.R && !r.C);
});
prova("Tibalt's Trickery", 'anule a mágica alvo; o controlador moi 1 a 3, exila até um não terreno de outro nome e pode conjurá-lo de graça', () => {
  const X = "Tibalt's Trickery";
  const e = cena({ campo: terrenos(2, 0, MT), mao: [[0, X], A] }); noGrim(e, GB, 1); noGrim(e, W, 1); noGrim(e, W, 1); noGrim(e, W, 1); oponenteConjura(e, DV, 3); const t = grim(e, 1); conj(e, X); resolveTudo(e, loga(p => p.tipo === 'alvo' ? 0 : -1)); ok(cemit(e, 1).includes(DV), 'anulada'); ok(grim(e, 1) < t, 'moeu');
});
prova('Opposition Agent', 'quem controla o Agent escolhe na busca do oponente e pode conjurar o achado com mana de qualquer cor', () => {
  const e = cena({ campo: [[0, 'Opposition Agent'], ...terrenos(4, 0, 'Wastes')], mao: [A] }); noGrim(e, HG, 1); oponenteConjura(e, 'Diabolic Tutor', 4, SW); let quem = -1; resolveTudo(e, loga((p: any) => { if (p.tipo === 'buscar') quem = p.j; return escolhe(e, HG)(p); })); igual(quem, 0, 'eu escolho');
  for (let g = 0; e.turno.ativo !== 0 && g < 6; g++) { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); }
  ok(podeConjurar(e, HG), 'posso conjurar o exilado só com {C}'); conj(e, HG); resolveTudo(e, loga(() => -1)); ok(objN(e, 0, HG), 'entra sob meu controle');
});
prova("Tibalt's Trickery", 'depois de anular: exila até um não terreno de outro nome, o dono pode conjurar de graça, o resto vai para o fundo', () => {
  const e = cena({ campo: terrenos(2, 0, MT), mao: [[0, "Tibalt's Trickery"], A] }); noGrim(e, GB, 1); for (let i = 0; i < 5; i++) noGrim(e, W, 1); oponenteConjura(e, DV, 3); const t = grim(e, 1); conj(e, "Tibalt's Trickery"); resolveTudo(e, loga(p => p.tipo === 'alvo' ? 0 : p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1));
  ok(noCampo(e, 1).includes(GB), 'conjurou o urso de graça'); const moidas = cemit(e, 1).filter((n: string) => n === W).length; ok(moidas >= 1 && moidas <= 3, 'moeu 1 a 3: ' + moidas); igual(grim(e, 1), t - 1 - moidas, 'as exiladas voltaram ao fundo'); igual(naZona(e, 1, 'exilio'), []);
});
