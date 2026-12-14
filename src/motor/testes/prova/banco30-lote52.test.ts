// src/motor/testes/prova/banco30-lote52.test.ts — T69 lote 52: banco de 30 por frequência (deck do Bello e encantamentos verdes/vermelhos: Fanatic of
// Rhonas, Giggling Skitterspike, Nylea, Overlord of the Boilerbilges, Overlord of the Hauntwoods, Trailtracker Scout, Wandertale Mentor, Wildsear,
// Asceticism, Berserkers' Onslaught, Case of the Locked Hothouse, Fiery Emancipation, Gimli's Reckless Might, Glorious Sunrise, Gratuitous Violence,
// Greater Good, Gruul War Chant, Nature's Will, Path of Discovery, Primeval Bounty, Thickest in the Thicket, Unnatural Growth, Warstorm Surge,
// Collective Resistance; terrenos: Adarkar Wastes, Flooded Grove, Razorverge Thicket, Seachrome Coast, Seaside Citadel, Skycloud Expanse, Temple of
// Plenty; marcadores: Body of Knowledge, Chasm Skulker, Kalonian Hydra, Managorger Hydra).
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Colossal Dreadmaw (6/6 atropelar).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG52;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vida = (e: any, j: number) => e.jogs[j].vida;
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, loga(f)); };
const opCompra = (e: any, n = 1, f = (_p: any) => -1) => { M.comprar(e, 1, n); segue(e); resolveTudo(e, loga(f)); };
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, loga(f)); };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const doOponente = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
/** conjura pelo custo normal (normal = true) ou pelo alternativo, quando a carta oferece os dois */
const jogaCusto = (e: any, n: string, normal: boolean, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && !!o.normal === normal); resolveTudo(e, loga(f)); };
/** não ataca: fecha a declaração de atacantes vazia */
const semAtacar = (e: any) => { ate(e, 'atacar'); fecha(e, 'atacar'); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const tipoEsc = (re: RegExp) => (p: any) => /tipo|escolh/i.test(p.tipo) ? Math.max(0, nomeOp(re)(p)) : -1;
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

const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const A: any = [0, 'Ornithopter'];
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const bears = (e: any, j = 0) => objN(e, j, 'Grizzly Bears');
/** quem o oponente pode pôr para bloquear quando eu ataco com `quem` */
const bloqueadores = (e: any, quem: string[]) => { let r: string[] = []; ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; r = p.ops.filter((o: any) => o.a !== 'pronto').map((o: any) => e.objs[o.id ?? o.b ?? o.o]?.n); return p.ops.findIndex((o: any) => o.a === 'pronto'); }); return r; };
const inicioCombate = (e: any, f = (_p: any) => -1) => { andaAte(e, 'inicioCombate', f); M.avancar(e); resolveTudo(e, loga(f)); };

const entra = (e: any, j: number, n: string, f = (_p: any) => -1) => { const o = e.por(j, n); segue(e); resolveTudo(e, loga(f)); return o; };
const temOp = (e: any, a: string, n: string) => !!e.perg && e.perg.ops.some((o: any) => o.a === a && e.objs[o.id]?.n === n);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const xIgual = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x || o.n === x) : -1;
const paga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const quantos = (e: any, j: number, n: string) => noCampo(e, j).filter((x: string) => x === n).length;
const KF = "Kiora's Follower";
const esc = (tipo: string) => ({ obj: { escolha: { tipo } } });
/** no turno do oponente, passa até a prioridade ser minha */
const minhaVez = (e: any) => { if (!e.perg) M.avancar(e); for (let g = 0; e.perg && !(e.perg.j === 0 && e.perg.tipo === 'acao') && g < 12; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg && x.perg.j === 0); ok(e.perg && e.perg.j === 0, 'prioridade minha'); };
const turnoDele = (e: any) => { e.turno.ativo = 1; e.perg = null; minhaVez(e); igual(e.turno.ativo, 1, 'turno do oponente'); };
/** ativa a habilidade de índice k (posição no texto) */
const ativaK = (e: any, n: string, k: number) => { if (!e.perg) M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k); ok(i >= 0, `habilidade ${k} de ${n} não oferecida: ` + JSON.stringify(e.perg.ops).slice(0, 300)); const { passo, n: t } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== t); };
const temAtivarK = (e: any, n: string, k: number) => { if (!e.perg) M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k); };
const umAlvo = (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined || o.p !== undefined || o.id !== undefined)) : -1;
const criaturas = (e: any, j: number) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Creature')).map((o: any) => o.n).sort();
/** o oponente conjura `nome` no turno dele com n terrenos; f responde os alvos */
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => { e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, loga(f)); };


const GM = 'Gold Myr', OR = 'Ornithopter', SR = 'Sol Ring', HG = 'Hill Giant', GB = 'Grizzly Bears';
const terras = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const sub = (e: any, o: any) => M.dadoDe(e, o).sub || [];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const comBloqueio = (e: any, quem: string[]) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const entraVirado = (campo: any[], n: string, mais: any[] = [], f = (_p: any) => -1) => { const e = cena({ campo, mao: [[0, n], ...mais, A] }); e.turno.feito = false; jogaTerreno(e, n, f); const o = objN(e, 0, n); ok(o, n + ' entrou'); return [!!o.virada, e] as [boolean, any]; };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
/** terreno que entra virado e dá as cores cs */
const viradoCom = (n: string, cs: string[], f = (_p: any) => -1) => { const [v, e] = entraVirado([], n, [], f); igual(v, true, 'entra virado'); const o = objN(e, 0, n); o.virada = false; ok(tem(pacotes(e, o), ...cs), cs.join('/') + ': ' + JSON.stringify(pacotes(e, o))); return e; };
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const soC = (ps: any[], q: number) => ps.length === 1 && ps[0].C === q && ['W', 'U', 'B', 'R', 'G'].every(c => !ps[0][c]);
const ehArtCriatura = (e: any, o: any) => M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature');

const CD = 'Colossal Dreadmaw', LB = 'Lightning Bolt', GG = 'Giant Growth';
const HH = 'Helpful Hunter', CS = 'Cloudkin Seer', KH = 'Kalonian Hydra';
/** conjura escolhendo o custo cheio (iminente = false) ou o iminente */
const jogaOpc = (e: any, n: string, iminente: boolean, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.iminente === iminente) : -1, f))); };
/** eu ataco e o oponente tenta bloquear uma vez com o primeiro que puder; depois fecha */
const tentaBloqueio = (e: any, quem: string[]) => { let n = 0; ate(e, 'atacar'); for (const a of quem) atacaCom(e, objN(e, 0, a)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear'); return k >= 0 && n++ === 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }); };
const tempo = (o: any) => (o.marc as any)?.time || 0;
const doGrimorio = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => ['conjurar', 'terreno'].includes(o.a) && e.objs[o.id].n === n && e.objs[o.id].zona === 'grimorio'); };

// ---------- terrenos ----------
prova('Adarkar Wastes', '{T}: {C}; {T}: {W} ou {U} com 1 de dano em você', () => {
  const W = 'Adarkar Wastes'; const e = cena({ campo: [[0, W]] }); const ps = pacotes(e, objN(e, 0, W)); ok(['C', 'W', 'U'].every(c => ps.some((p: any) => p[c] === 1)), 'C, W, U: ' + JSON.stringify(ps));
  const r = cena({ campo: [[0, W]], mao: [[0, HH], [0, 'Opt']] }); joga(r, 'Opt'); igual(vida(r, 0), 39, '{U} dói 1'); const c = cena({ campo: [[0, W]], mao: [[0, OR], [0, SR]] }); joga(c, SR); igual(vida(c, 0), 40, '{C} não dói');
});
prova('Flooded Grove', '{T}: {C}; {G/U},{T}: {G}{G}, {G}{U} ou {U}{U}', () => {
  const F = 'Flooded Grove', CC = 'Cackling Counterpart'; const e = cena({ campo: [[0, F], [0, 'Forest'], [0, 'Wastes'], [0, OR]], mao: [[0, CC]] }); ok(tem(pacotes(e, objN(e, 0, F)), 'C'), 'C'); ok(podeConjurar(e, CC), 'a Floresta paga o {G/U} e o Grove dá {U}{U}: {1}{U}{U} cabe');
  const s = cena({ campo: [[0, F], [0, 'Wastes'], [0, 'Wastes'], [0, OR]], mao: [[0, CC], A] }); ok(!podeConjurar(s, CC), 'sem quem pague o filtro: não cabe');
  const g = cena({ campo: [[0, F], [0, 'Island'], ...terrenos(3, 0, 'Wastes')], mao: [[0, KH], A] }); ok(podeConjurar(g, KH), 'a Ilha paga o {G/U} e sai {G}{G}: {3}{G}{G} cabe'); const w = cena({ campo: [[0, F], ...terrenos(5, 0, 'Wastes')], mao: [[0, KH], A] }); ok(!podeConjurar(w, KH), 'sem cor para o filtro não sai verde');
});
for (const [n, c1, c2] of [['Razorverge Thicket', 'G', 'W'], ['Seachrome Coast', 'W', 'U']] as const)
  prova(n, 'entra virado a menos que você controle dois ou menos outros terrenos; {T}: {' + c1 + '} ou {' + c2 + '}', () => {
    const [v, e] = entraVirado(terrenos(2, 0, 'Wastes'), n); igual(v, false, 'dois outros: desvirado'); ok(tem(pacotes(e, objN(e, 0, n)), c1, c2), c1 + ' e ' + c2); igual(entraVirado(terrenos(3, 0, 'Wastes'), n)[0], true, 'três outros: virado');
  });
prova('Seaside Citadel', 'entra virado; {T}: {G}, {W} ou {U}', () => { viradoCom('Seaside Citadel', ['G', 'W', 'U']); });
prova('Temple of Plenty', 'entra virado; ao entrar, vidência 1; {T}: {G} ou {W}', () => { const perg: string[] = []; viradoCom('Temple of Plenty', ['G', 'W'], (p: any) => { perg.push(p.tipo); return -1; }); ok(perg.some(t => t !== 'acao'), 'a vidência perguntou: ' + perg); });
prova('Skycloud Expanse', '{1},{T}: {W}{U}', () => {
  const X = 'Skycloud Expanse'; const s = cena({ campo: [[0, X]], mao: [[0, 'Opt'], A] }); ok(!podeConjurar(s, 'Opt'), 'sozinho não dá mana'); const e = cena({ campo: [[0, X], [0, 'Wastes']], mao: [[0, 'Opt'], [0, HH], [0, CS], A] }); ok(podeConjurar(e, 'Opt'), 'com {1} dá {U}');
  ok(podeConjurar(e, HH), 'e {W}{U} paga {1}{W}'); ok(!podeConjurar(e, CS), 'são só duas manas ({2}{U} não cabe)');
});

// ---------- criaturas do Bello ----------
prova('Fanatic of Rhonas', '{T}: {G}; feroz: {T}: {G}{G}{G}{G} se você controla criatura de poder 4+; eternizar {2}{G}{G}: ficha cópia 4/4 preta Zumbi', () => {
  const X = 'Fanatic of Rhonas', P4 = 'Path of Discovery'; const e = cena({ campo: [[0, X], [0, CD, { virada: true }]], mao: [[0, P4], A] }); igual(pt(e, objN(e, 0, X)), [1, 4]); ok(podeConjurar(e, P4), 'com o Dreadmaw (6/6) dá {G}{G}{G}{G}');
  const s = cena({ campo: [[0, X], [0, HG, { virada: true }]], mao: [[0, P4], [0, 'Llanowar Elves'], A] }); ok(!podeConjurar(s, P4), 'com poder 3 não'); ok(podeConjurar(s, 'Llanowar Elves'), 'mas dá {G}');
  const z = cena({ campo: terrenos(4, 0, 'Forest'), mao: [A] }); noCemit(z, X); M.avancar(z); ativa(z, X); resolveTudo(z); const f = fichas(z); igual(f.length, 1, 'eternizou'); igual(pt(z, f[0]), [4, 4]); igual(M.coresEntre(z, [f[0]]), ['B']);
  ok(['Zombie', 'Snake', 'Druid'].every(t => sub(z, f[0]).includes(t)), 'Zumbi Cobra Druida'); ok(naZona(z, 0, 'exilio').includes(X), 'a carta é exilada do cemitério');
});
prova('Giggling Skitterspike', 'indestrutível; ataca, bloqueia ou vira alvo de mágica: causa dano igual ao poder a cada oponente; {5}: monstruosidade 5 (o bloqueio não foi provado)', () => {
  const X = 'Giggling Skitterspike'; const e = cena({ campo: [[0, X], ...terrenos(5, 0, 'Wastes'), [0, 'Forest']], mao: [[0, GG], A] }); const o = objN(e, 0, X); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'indestrutivel'), 'indestrutível');
  M.avancar(e); ativa(e, X); resolveTudo(e); igual(mais1(o), 5, 'monstruosidade 5'); igual(pt(e, o), [6, 6]); joga(e, GG, alvoN(e, X, 0)); igual(vida(e, 1), 34, 'virou alvo de mágica: 6 de dano (antes do Giant Growth resolver)'); igual(pt(e, o), [9, 9]);
  ataca(e, [X]); igual(vida(e, 1), 16, 'atacou: 9 do gatilho + 9 de combate');
  const j = cena({ jogs: 3, campo: [[0, X]] }); ataca(j, [X]); igual([vida(j, 1), vida(j, 2)], [38, 39], 'cada oponente toma 1 do gatilho; o atacado mais 1');
});
prova('Nylea, God of the Hunt', 'indestrutível; com devoção ao verde menor que cinco não é criatura; outras criaturas suas têm atropelar; {3}{G}: criatura alvo ganha +2/+2', () => {
  const N = 'Nylea, God of the Hunt', UG = 'Unnatural Growth'; const e = cena({ campo: [[0, N], [0, GB], [1, GB], ...terrenos(4, 0, 'Forest')], mao: [A] }); M.avancar(e); const o = objN(e, 0, N); ok(!M.temTipo(e, o, 'Creature'), 'devoção 2: não é criatura'); ok(kw(e, o, 'indestrutivel'), 'indestrutível');
  igual([kw(e, bears(e), 'atropelar'), kw(e, bears(e, 1), 'atropelar')], [true, false], 'atropelar só nas minhas'); ativa(e, N); resolveTudo(e, alvoN(e, GB, 0)); igual(pt(e, bears(e)), [4, 4], '+2/+2');
  const q = cena({ campo: [[0, N], [0, 'Asceticism'], [0, GB]], mao: [A] }); M.avancar(q); ok(!M.temTipo(q, objN(q, 0, N), 'Creature'), 'devoção 4 (1 + 2 + 1): ainda não');
  const d = cena({ campo: [[0, N], [0, UG]], mao: [A] }); M.avancar(d); ok(M.temTipo(d, objN(d, 0, N), 'Creature'), 'devoção 5 (1 + 4 da Unnatural Growth): é criatura'); igual(pt(d, objN(d, 0, N)), [6, 6]); ok(!kw(d, objN(d, 0, N), 'atropelar'), 'ela mesma não ganha atropelar');
});
prova('Overlord of the Boilerbilges', 'iminente 4 por {2}{R}{R} (entra com quatro marcadores de tempo e não é criatura; sua etapa final tira um); entra ou ataca: 4 de dano a qualquer alvo', () => {
  const X = 'Overlord of the Boilerbilges'; const e = cena({ campo: terrenos(6, 0, 'Mountain'), mao: [[0, X], A] }); jogaOpc(e, X, false, alvoJ(1)); const o = objN(e, 0, X); igual(vida(e, 1), 36, 'entrou: 4'); ok(M.temTipo(e, o, 'Creature'), 'custo cheio: criatura'); igual(pt(e, o), [5, 5]); igual(tempo(o), 0);
  const i = cena({ campo: terrenos(6, 0, 'Mountain'), mao: [[0, X], A] }); jogaOpc(i, X, true, alvoJ(1)); const q = objN(i, 0, X); igual(vida(i, 1), 36, 'iminente: entra e causa 4'); igual(tempo(q), 4, 'quatro marcadores de tempo'); ok(!M.temTipo(i, q, 'Creature'), 'não é criatura');
  igual(terras(i).filter((t: any) => !t.virada).length, 2, 'pagou só {2}{R}{R}'); passoFinal(i, alvoJ(1)); igual(tempo(q), 3, 'etapa final: tira um'); q.marc = { time: 1 }; andaAte(i, 'manutencao'); andaAte(i, 'principal1'); igual(i.turno.ativo, 0, 'meu turno seguinte'); passoFinal(i, alvoJ(1)); igual(tempo(q), 0); ok(M.temTipo(i, q, 'Creature'), 'sem marcadores vira criatura');
  const a = cena({ campo: [[0, X]] }); ataca(a, [X], alvoJ(1)); igual(vida(a, 1), 31, 'atacou: 4 + 5 de combate');
});
prova('Overlord of the Hauntwoods', 'iminente 4 por {1}{G}{G}; entra ou ataca: cria uma ficha de terreno incolor virada chamada Everywhere, de todos os tipos básicos', () => {
  const X = 'Overlord of the Hauntwoods'; const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, X], A] }); jogaOpc(e, X, false); const o = objN(e, 0, X); igual(pt(e, o), [6, 5]); ok(M.temTipo(e, o, 'Creature'), 'custo cheio: criatura'); const f = fichas(e); igual(f.length, 1, 'uma ficha');
  igual(f[0].n, 'Everywhere'); ok(M.temTipo(e, f[0], 'Land') && f[0].virada, 'terreno virado'); igual(M.coresEntre(e, [f[0]]), []); ok(['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'].every(t => sub(e, f[0]).includes(t)), 'todos os tipos básicos');
  const i = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, X], A] }); jogaOpc(i, X, true); const q = objN(i, 0, X); igual(tempo(q), 4, 'iminente: quatro marcadores'); ok(!M.temTipo(i, q, 'Creature'), 'não é criatura'); igual(fichas(i).length, 1, 'e cria a ficha');
  const a = cena({ campo: [[0, X]] }); ataca(a, [X]); igual(fichas(a).length, 1, 'atacou: outra ficha'); igual(vida(a, 1), 34);
});
prova('Trailtracker Scout', '{T}: um mana de qualquer cor; você gasta a 8ª mana do turno em mágicas: devolve até um card de permanente alvo do seu cemitério à mão', () => {
  const X = 'Trailtracker Scout'; const c = cena({ campo: [[0, X]] }); ok(tem(pacotes(c, objN(c, 0, X)), 'W', 'U', 'B', 'R', 'G'), 'qualquer cor'); igual(pt(c, objN(c, 0, X)), [1, 3]);
  const e = cena({ campo: [[0, X, { virada: true }], ...terrenos(8, 0, 'Forest')], mao: [[0, CD], [0, GB], A] }); noCemit(e, HG); noCemit(e, GG); joga(e, CD, alvoN(e, HG)); ok(naZona(e, 0, 'cemiterio').includes(HG), 'com 6 gastas ainda não');
  joga(e, GB, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === GG), 'mágica instantânea não é card de permanente'); return pega(e, HG)(p); }); ok(naZona(e, 0, 'mao').includes(HG), '8ª mana gasta: o Gigante volta à mão');
});
prova('Wandertale Mentor', 'você gasta a 4ª mana do turno em mágicas: um marcador +1/+1 nele; {T}: {R} ou {G}', () => {
  const X = 'Wandertale Mentor'; const e = cena({ campo: [[0, X, { virada: true }], ...terrenos(6, 0, 'Forest')], mao: [[0, GB], [0, GB], [0, GB], A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 2]); joga(e, GB); igual(mais1(o), 0, 'duas gastas'); joga(e, GB); igual(mais1(o), 1, 'quarta mana: marcador');
  joga(e, GB); igual(mais1(o), 1, 'só uma vez por turno'); const c = cena({ campo: [[0, X]] }); const ps = pacotes(c, objN(c, 0, X)); ok(tem(ps, 'R', 'G'), 'R e G');
});
prova('Wildsear, Scouring Maw', 'atropelar; mágicas de encantamento conjuradas da sua mão têm cascata', () => {
  const X = 'Wildsear, Scouring Maw'; const e = cena({ campo: [[0, X], ...terrenos(5, 0, 'Forest')], mao: [[0, 'Asceticism'], A] }); const o = objN(e, 0, X); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'atropelar'), 'atropelar'); noGrim(e, GB); noGrim(e, CD); noGrim(e, 'Forest');
  joga(e, 'Asceticism', sim); ok(objN(e, 0, 'Asceticism'), 'o encantamento entra'); ok(bears(e), 'cascata: o Urso (VM 2 < 5) sai de graça; a Floresta e o Dreadmaw (VM 6) passam'); ok(!objN(e, 0, CD), 'VM 6 não sai');
  const s = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], A] }); noGrim(s, 'Llanowar Elves'); joga(s, GB, sim); ok(!objN(s, 0, 'Llanowar Elves'), 'mágica de criatura não tem cascata');
});

// ---------- encantamentos ----------
prova('Asceticism', 'suas criaturas têm antimagia; {1}{G}: regenera a criatura alvo', () => {
  const X = 'Asceticism'; const e = cena({ campo: [[0, X], [0, GB], [1, HG], ...terrenos(2, 0, 'Forest'), [0, 'Mountain']], mao: [[0, LB], A] }); M.avancar(e); igual([kw(e, bears(e), 'antimagia'), kw(e, objN(e, 1, HG), 'antimagia')], [true, false]);
  ativa(e, X); resolveTudo(e, alvoN(e, GB, 0)); joga(e, LB, alvoN(e, GB, 0)); ok(bears(e), 'regenerou'); ok(bears(e).virada, 'regenerado fica virado');
  const o = cena({ campo: [[0, X], [0, GB]] }); oponenteMira(o, 'Shock', 'Mountain', 1, ou(alvoN(o, GB, 0), alvoJ(0))); ok(bears(o), 'o oponente não consegue mirar o Urso'); igual(bears(o).dano, 0);
});
prova("Berserkers' Onslaught", 'suas criaturas atacantes têm golpe duplo', () => { const e = cena({ campo: [[0, "Berserkers' Onslaught"], [0, GB]] }); ok(!kw(e, bears(e), 'golpeDuplo'), 'parada não tem'); ataca(e, [GB]); igual(vida(e, 1), 36, '2 + 2'); });
prova('Fiery Emancipation', 'fonte sua causaria dano a permanente ou jogador: causa o triplo', () => {
  const X = 'Fiery Emancipation'; const e = cena({ campo: [[0, X], [0, GB], [0, 'Mountain'], [1, CD]], mao: [[0, LB], A] }); joga(e, LB, alvoN(e, CD, 1)); ok(naZona(e, 1, 'cemiterio').includes(CD), 'Bolt com 9 mata o 6/6'); ataca(e, [GB]); igual(vida(e, 1), 34, 'Urso bate com 6');
  const o = cena({ campo: [[1, X], [0, GB]] }); ataca(o, [GB]); igual(vida(o, 1), 38, 'a do oponente não triplica o meu dano');
});
prova('Gratuitous Violence', 'criatura sua causaria dano a permanente ou jogador: causa o dobro', () => {
  const X = 'Gratuitous Violence'; const e = cena({ campo: [[0, X], [0, GB], [0, 'Mountain']], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37, 'mágica não dobra'); ataca(e, [GB]); igual(vida(e, 1), 33, 'Urso bate com 4');
});
prova("Gimli's Reckless Might", 'suas criaturas têm ímpeto; formidável: você ataca com poder total 8+: a atacante alvo sua luta com até uma criatura alvo que você não controla', () => {
  const X = "Gimli's Reckless Might"; const e = cena({ campo: [[0, X], [0, CD], ...terrenos(2, 0, 'Forest'), [1, HG, { virada: true }]], mao: [[0, GB]] }); joga(e, GB); ok(kw(e, bears(e), 'pressa'), 'ímpeto'); ataca(e, [CD, GB], ou(alvoN(e, CD, 0), alvoN(e, HG, 1)));
  ok(naZona(e, 1, 'cemiterio').includes(HG), 'poder 8: o Dreadmaw luta com o Gigante e mata'); igual(vida(e, 1), 32, '6 + 2 (o Urso ataca no turno em que entrou)');
  const s = cena({ campo: [[0, X], [0, CD], [1, HG, { virada: true }]] }); ataca(s, [CD], ou(alvoN(s, CD, 0), alvoN(s, HG, 1))); ok(objN(s, 1, HG), 'poder 6: não luta'); igual(vida(s, 1), 34);
});
prova('Glorious Sunrise', 'início do combate no seu turno, escolha um: suas criaturas +1/+1 e atropelar; terreno alvo ganha "{T}: {G}{G}{G}"; compra 1 se controla criatura de poder 3+; ganha 3 de vida (o modo do terreno não foi provado)', () => {
  const X = 'Glorious Sunrise'; const a = cena({ campo: [[0, X], [0, GB], [1, GB]] }); inicioCombate(a, modos(0)); igual([pt(a, bears(a)), pt(a, bears(a, 1))], [[3, 3], [2, 2]]); ok(kw(a, bears(a), 'atropelar'), 'atropelar');
  const c = cena({ campo: [[0, X], [0, HG]] }); const m0 = mao(c); inicioCombate(c, modos(2)); igual(mao(c) - m0, 1, 'poder 3: compra'); const n = cena({ campo: [[0, X], [0, GB]] }); const n0 = mao(n); inicioCombate(n, modos(2)); igual(mao(n) - n0, 0, 'poder 2: não compra');
  const v = cena({ campo: [[0, X], [0, GB]] }); inicioCombate(v, modos(3)); igual(vida(v, 0), 43);
});
prova('Greater Good', 'sacrifique uma criatura: compra cartas iguais ao poder dela e depois descarta três', () => {
  const X = 'Greater Good'; const e = cena({ campo: [[0, X], [0, CD]], mao: [A] }); M.avancar(e); const m0 = mao(e); ativa(e, X); resolveTudo(e, escolhe(e, CD, 'Wastes', OR)); ok(naZona(e, 0, 'cemiterio').includes(CD), 'sacrificado'); igual(mao(e) - m0, 3, '+6 −3');
  igual(naZona(e, 0, 'cemiterio').length, 4, 'o Dreadmaw e três descartes');
});
prova('Gruul War Chant', 'suas criaturas atacantes ganham +1/+0 e têm ameaçar', () => {
  const W = 'Gruul War Chant'; const e = cena({ campo: [[0, W], [0, GB]] }); igual(pt(e, bears(e)), [2, 2]); ok(!kw(e, bears(e), 'ameaca'), 'parada não tem'); ataca(e, [GB]); igual(vida(e, 1), 37, 'atacando: +1/+0');
  const m = cena({ campo: [[0, W], [0, GB], [1, HG]] }); tentaBloqueio(m, [GB]); igual(vida(m, 1), 37, 'ameaçar: um bloqueador só não bloqueia'); igual(objN(m, 1, HG).dano, 0);
  const c = cena({ campo: [[0, GB], [1, HG]] }); tentaBloqueio(c, [GB]); igual(vida(c, 1), 40, 'controle: sem o encantamento o Gigante bloqueia');
});
prova("Nature's Will", 'criaturas suas causam dano de combate a um jogador: vira todos os terrenos dele e desvira todos os seus', () => {
  const e = cena({ campo: [[0, "Nature's Will"], [0, GB], [0, 'Forest', { virada: true }], [0, 'Forest', { virada: true }], [1, 'Island'], [1, 'Island']] }); ataca(e, [GB]); igual(terras(e, 0).map((t: any) => !!t.virada), [false, false], 'os meus desviram'); igual(terras(e, 1).map((t: any) => !!t.virada), [true, true], 'os dele viram');
});
prova('Path of Discovery', 'criatura sua entra: ela explora (terreno no topo vai para a mão; senão um marcador +1/+1)', () => {
  const X = 'Path of Discovery'; const e = cena({ campo: [[0, X], ...terrenos(4, 0, 'Forest')], mao: [[0, GB], [0, 'Llanowar Elves'], A] }); noGrim(e, CD); noGrim(e, 'Forest'); joga(e, GB); igual(mais1(bears(e)), 0, 'terreno no topo: sem marcador'); ok(naZona(e, 0, 'mao').includes('Forest'), 'a Floresta vai para a mão');
  joga(e, 'Llanowar Elves'); igual(mais1(objN(e, 0, 'Llanowar Elves')), 1, 'não-terreno no topo: marcador'); ok(!naZona(e, 0, 'mao').includes(CD), 'a carta não vai para a mão');
});
prova('Primeval Bounty', 'você conjura criatura: cria uma Besta 3/3 verde; não-criatura: três marcadores +1/+1 na criatura alvo sua; terreno seu entra: ganha 3', () => {
  const X = 'Primeval Bounty'; const e = cena({ campo: [[0, X], ...terrenos(3, 0, 'Forest')], mao: [[0, GB], [0, GG], [0, 'Forest'], A] }); joga(e, GB); const f = fichas(e); igual(f.length, 1, 'uma Besta'); igual(pt(e, f[0]), [3, 3]); igual(M.coresEntre(e, [f[0]]), ['G']); ok(sub(e, f[0]).includes('Beast'), 'Besta');
  joga(e, GG, alvoN(e, GB, 0)); igual(mais1(bears(e)), 3, 'três marcadores'); igual(fichas(e).length, 1); e.turno.feito = false; jogaTerreno(e, 'Forest'); igual(vida(e, 0), 43, 'terreno: +3');
});
prova('Thickest in the Thicket', 'entra: X marcadores +1/+1 na criatura alvo, X = poder dela; sua etapa final: compra duas se você controla a criatura de maior poder (ou empatada)', () => {
  const X = 'Thickest in the Thicket'; const e = cena({ campo: [...terrenos(5, 0, 'Forest'), [0, GB], [1, HG]], mao: [[0, X], A] }); joga(e, X, alvoN(e, GB, 0)); igual(mais1(bears(e)), 2, 'poder 2: dois marcadores'); igual(pt(e, bears(e)), [4, 4]); const m0 = mao(e); passoFinal(e); igual(mao(e) - m0, 2, 'maior poder: compra duas');
  const n = cena({ campo: [[0, X], [0, GB, { virada: true }], [1, HG]], mao: [A] }); const n0 = mao(n); passoFinal(n); igual(mao(n) - n0, 0, 'o oponente tem a maior: nada'); const t = cena({ campo: [[0, X], [0, HG, { virada: true }], [1, HG]], mao: [A] }); const t0 = mao(t); passoFinal(t); igual(mao(t) - t0, 2, 'empate vale');
});
prova('Unnatural Growth', 'início de cada combate: dobra o poder e a resistência de cada criatura sua até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Unnatural Growth'], [0, GB], [1, GB]] }); inicioCombate(e); igual([pt(e, bears(e)), pt(e, bears(e, 1))], [[4, 4], [2, 2]]); const a = cena({ campo: [[0, 'Unnatural Growth'], [0, GB]] }); ataca(a, [GB]); igual(vida(a, 1), 36);
});
prova('Warstorm Surge', 'criatura sua entra: ela causa dano igual ao poder dela a qualquer alvo', () => {
  const e = cena({ campo: [[0, 'Warstorm Surge'], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], A] }); joga(e, GB, alvoJ(1)); igual(vida(e, 1), 38); const o = cena({ campo: [[0, 'Warstorm Surge']] }); oponenteMira(o, GB, 'Forest', 2, alvoJ(0)); igual(vida(o, 0), 40, 'criatura do oponente: nada');
});
prova('Collective Resistance', 'intensificar {G}; escolha um ou mais: destrói artefato alvo; destrói encantamento alvo; criatura alvo ganha antimagia e indestrutível', () => {
  const X = 'Collective Resistance', WS = 'Warstorm Surge'; const mk = (n: number) => cena({ campo: [...terrenos(n, 0, 'Forest'), [0, GB], [1, SR], [1, WS]], mao: [[0, X], A] });
  const e = mk(2); joga(e, X, ou(modos(0), alvoN(e, SR, 1))); ok(naZona(e, 1, 'cemiterio').includes(SR), 'um modo: artefato'); ok(objN(e, 1, WS), 'o encantamento fica');
  const d = mk(4); joga(d, X, ou(modos(0, 1, 2), alvoN(d, SR, 1), alvoN(d, WS, 1), alvoN(d, GB, 0))); ok(naZona(d, 1, 'cemiterio').includes(SR) && naZona(d, 1, 'cemiterio').includes(WS), 'três modos por {1}{G}{G}{G}'); ok(kw(d, bears(d), 'antimagia') && kw(d, bears(d), 'indestrutivel'), 'antimagia e indestrutível');
  const s = mk(2); joga(s, X, ou(modos(0, 1), alvoN(s, SR, 1), alvoN(s, WS, 1))); ok(!(naZona(s, 1, 'cemiterio').includes(SR) && naZona(s, 1, 'cemiterio').includes(WS)), 'com duas manas não dá para dois modos');
});
prova('Case of the Locked Hothouse', 'um terreno adicional por turno; resolve com sete ou mais terrenos na sua etapa final; resolvido: joga terrenos e conjura criaturas e encantamentos do topo do grimório', () => {
  const X = 'Case of the Locked Hothouse'; const e = cena({ campo: [[0, X], ...terrenos(7, 0, 'Forest')], mao: [A] }); M.avancar(e); igual(M.terrenosPorTurno(e, 0), 2, 'dois terrenos por turno'); noGrim(e, GB); ok(!doGrimorio(e, GB), 'sem resolver: o topo não é jogável');
  passoFinal(e); noGrim(e, GG); noGrim(e, GB); noGrim(e, 'Wastes'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'meu turno'); ok(doGrimorio(e, GB), 'resolvido: criatura do topo é conjurável'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB); resolveTudo(e);
  ok(bears(e), 'o Urso veio do topo'); ok(!doGrimorio(e, GG), 'mágica instantânea do topo não');
  const s = cena({ campo: [[0, X], ...terrenos(6, 0, 'Forest')], mao: [A] }); passoFinal(s); noGrim(s, GB); noGrim(s, 'Wastes'); andaAte(s, 'manutencao'); andaAte(s, 'principal1'); ok(!doGrimorio(s, GB), 'com seis terrenos não resolve');
});

// ---------- marcadores ----------
reprovada('Body of Knowledge', 'poder e resistência iguais ao número de cartas na sua mão; sofre dano: compra essa quantidade (o "sem tamanho máximo de mão" não foi provado)', 'toma 3 de dano do Bolt e não compra: o banco escreve o gatilho com quem {este} (dano CAUSADO por ele) em vez de recebe {este}, como na Ripjaw Raptor', () => {
  const X = 'Body of Knowledge'; const e = cena({ campo: [[0, X], [0, 'Mountain']], mao: [[0, LB], A, A, A, A] }); M.avancar(e); const o = objN(e, 0, X); igual(pt(e, o), [5, 5], 'cinco cartas'); joga(e, LB, alvoN(e, X, 0)); igual(mao(e), 7, '4 na mão + 3 de dano'); ok(objN(e, 0, X), 'sobrevive'); igual(pt(e, o), [7, 7]);
});
prova('Chasm Skulker', 'você compra uma carta: um marcador +1/+1 nele; morre: cria X Lulas 1/1 azuis com travessia de ilha, X = marcadores +1/+1 nele', () => {
  const X = 'Chasm Skulker'; const e = cena({ campo: [[0, X], ...terrenos(3, 0, 'Island'), ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Divination'], [0, 'Murder'], A] }); const o = objN(e, 0, X); igual(pt(e, o), [1, 1]); joga(e, 'Divination'); igual(mais1(o), 2, 'duas compras'); igual(pt(e, o), [3, 3]);
  joga(e, 'Murder', alvoN(e, X, 0)); const f = fichas(e); igual(f.length, 2, 'duas Lulas'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['U']); ok(sub(e, f[0]).includes('Squid'), 'Lula');
});
prova('Kalonian Hydra', 'atropelar; entra com quatro marcadores +1/+1; ataca: dobra os marcadores +1/+1 de cada criatura sua', () => {
  const X = 'Kalonian Hydra'; const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, X], A] }); joga(e, X); const o = objN(e, 0, X); igual(mais1(o), 4); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'atropelar'), 'atropelar');
  const a = cena({ campo: [[0, X, { obj: { marc: { '+1/+1': 4 } } }], [0, GB, { obj: { marc: { '+1/+1': 1 } } }], [1, GB, { obj: { marc: { '+1/+1': 1 } } }]] }); for (const [j, n, q] of [[0, X, 4], [0, GB, 1], [1, GB, 1]] as const) objN(a, j, n).marc = { '+1/+1': q };
  ate(a, 'atacar'); atacaCom(a, objN(a, 0, X)); fecha(a, 'atacar'); andaAte(a, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((x: any) => x.a === 'pronto') : -1); igual([mais1(objN(a, 0, X)), mais1(bears(a)), mais1(bears(a, 1))], [8, 2, 1], 'dobra só nas minhas'); igual(vida(a, 1), 32);
});
prova('Managorger Hydra', 'atropelar; um jogador conjura uma mágica: um marcador +1/+1 nela', () => {
  const X = 'Managorger Hydra'; const e = cena({ campo: [[0, X]], mao: [A, A] }); const o = objN(e, 0, X); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'atropelar'), 'atropelar'); joga(e, OR); igual(mais1(o), 1, 'minha mágica'); oponenteConjura(e, OR, 0); resolveTudo(e); igual(mais1(o), 2, 'mágica do oponente');
});
