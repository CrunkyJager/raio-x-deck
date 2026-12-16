// src/motor/testes/prova/mesa-lote79.test.ts — T69 lote 79: 24 cartas da lista fixa do FARSEER (de Pest Infestation a Jace, Wielder of Mysteries).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG79;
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
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const manaDe = (e: any, n: string, j = 0) => pacotes(e, objN(e, j, n));
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, loga(f)); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, loga(f)); return o; };
const morre = (e: any, o: any) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e); };
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const alvos = (e: any, ...ns: string[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; while (k < ns.length) { const i = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === ns[k]); k++; if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || (o.o === undefined && o.jog === undefined)); }; };
const noAlvo = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.jog !== undefined ? 'j' + q.jog : '-')); return -1; };
const nada = (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => ['nenhum', 'pronto', 'nao', 'naoPagar'].includes(o.a)) : -1;
const vis = (e: any, l: string[]) => (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; };
const total = (ps: any[], c: string) => Math.max(0, ...ps.map((p: any) => p[c] || 0));
const opJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const naoJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a !== 'jogar') : -1;
const naoBloq = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const limpa = (e: any) => { e.perg = null!; e.vCamada = (e.vCamada || 0) + 1; };
const ofertas = (e: any, a: string) => { e.perg = null!; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === a).map((o: any) => e.objs[o.id]?.n) : []; };
const conjuraveis = (e: any) => ofertas(e, 'conjurar');
const bloqueadores = (e: any, n: string) => { const l: string[] = []; const atk = objN(e, 0, n); ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear' && o.atk === atk.id).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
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
const minhaVezDe = (e: any, j: number) => { e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== j && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === j ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', DV = 'Divination', SR = 'Sol Ring', LE = 'Llanowar Elves', OT = 'Ornithopter';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes', DM = 'Colossal Dreadmaw';
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const subs = (e: any, o: any): string[] => M.dadoDe(e, o).sub;
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e, loga(() => -1)); };

const PI = 'Pest Infestation';
prova('Pest Infestation', 'destrói até X artefatos/encantamentos (de qualquer lado) e cria 2X Pragas 1/1 preto e verde', () => {
  const e = cena({ campo: [...terr(5, FO), [1, SR], [1, 'Ghostly Prison'], [1, 'Mind Stone'], [1, HG]], mao: [[0, PI], A] }); const l: string[] = [];
  joga(e, PI, ou(xis(2), noAlvo(e, l), alvos(e, SR, 'Ghostly Prison'))); ok(!noCampo(e, 1).includes(SR) && !noCampo(e, 1).includes('Ghostly Prison'), noCampo(e, 1).join()); ok(noCampo(e, 1).includes('Mind Stone'), 'só X'); ok(!l.includes(HG) && !l.includes(FO), 'alvos: ' + l);
  const f = fichas(e); igual(f.length, 4); for (const o of f) { igual(pt(e, o), [1, 1]); ok(subs(e, o).includes('Pest'), 'Praga'); } igual(virados(e, FO), 5);
});
prova('Pest Infestation', 'posso destruir menos que X (ou nada) e ainda crio 2X; Praga morrendo dá 1 de vida', () => {
  const e = cena({ campo: [...terr(5, FO), [1, SR]], mao: [[0, PI], A] }); joga(e, PI, ou(xis(2), alvos(e))); ok(noCampo(e, 1).includes(SR), 'até X'); igual(fichas(e).length, 4);
  const v = vida(e, 0), v1 = vida(e, 1); sai(e, fichas(e)[0]); igual(vida(e, 0), v + 1); igual(vida(e, 1), v1); igual(fichas(e).length, 3);
  const z = cena({ campo: [[0, FO], [1, SR]], mao: [[0, PI], A] }); joga(z, PI, xis(0)); igual(fichas(z).length, 0); ok(noCampo(z, 1).includes(SR), 'X=0');
});

const CV = 'Castle Vantress';
prova('Castle Vantress', 'entra virado sem Ilha; desvirado com Ilha; {T}: {U}', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, CV], A] }); terreno(e, CV); ok(objN(e, 0, CV).virada);
  const i = cena({ campo: [[0, IS]], mao: [[0, CV], A] }); terreno(i, CV); ok(!objN(i, 0, CV).virada); igual(cores(manaDe(i, CV)), 'U');
});
prova('Castle Vantress', '{2}{U}{U}, {T}: vidência 2', () => {
  const e = cena({ campo: [[0, CV], ...terr(4, IS)], mao: [A] }); noGrim(e, HG); noGrim(e, GB); const g = grim(e); const l: string[] = [];
  meu(e, CV, vis(e, l)); ok(l.includes(GB) && l.includes(HG), 'viu as duas: ' + l); igual(grim(e), g); ok(objN(e, 0, CV).virada); igual(virados(e, IS), 4);
  const s = cena({ campo: [[0, CV], ...terr(3, IS)], mao: [A] }); ok(!podeAtivar(s, CV), 'três manas não bastam');
});

const NE = 'Necromancy';
prova('Necromancy', 'no meu turno principal: devolve criatura de qualquer cemitério sob meu controle, vira Aura e fica', () => {
  const e = cena({ campo: terr(3, SW), mao: [[0, NE], A] }); noCemit(e, DM, 1); noCemit(e, SR, 1); const l: string[] = [];
  joga(e, NE, ou(noAlvo(e, l), alvos(e, DM))); ok(noCampo(e, 0).includes(DM), 'sob meu controle: ' + noCampo(e)); ok(!l.includes(SR), 'só criatura: ' + l);
  const n = objN(e, 0, NE); ok(n, 'fica no campo'); ok(subs(e, n).includes('Aura'), 'é Aura'); igual((n as any).anexo?.id, objN(e, 0, DM).id, 'presa na criatura');
  proximoMeu(e); ok(noCampo(e, 0).includes(DM) && noCampo(e, 0).includes(NE), 'não é sacrificada');
});
prova('Necromancy', 'Necromancy saindo do campo: o controlador sacrifica a criatura', () => {
  const e = cena({ campo: terr(3, SW), mao: [[0, NE], A] }); noCemit(e, GB); joga(e, NE, alvos(e, GB)); sai(e, objN(e, 0, NE)); ok(!noCampo(e).includes(GB), 'sacrificada'); ok(cemit(e).includes(GB));
});
prova('Necromancy', 'criatura saindo do campo: a Aura vai ao cemitério', () => {
  const e = cena({ campo: terr(3, SW), mao: [[0, NE], A] }); noCemit(e, GB); joga(e, NE, alvos(e, GB)); sai(e, objN(e, 0, GB)); ok(!noCampo(e).includes(NE) && cemit(e).includes(NE), 'aura caiu: ' + noCampo(e));
});
reprovada('Necromancy', 'com lampejo (turno do oponente): a permanente é sacrificada na próxima limpeza, e a criatura junto', 'conjurada como instantâneo, nada é sacrificado na limpeza (banco anota em falta)', () => {
  const e = cena({ campo: terr(3, SW), mao: [[0, NE], A] }); noCemit(e, DM); e.turno.ativo = 1; ok(minhaVezDe(e, 0).includes(NE), 'lampejo'); conj(e, NE); resolveTudo(e, loga(alvos(e, DM))); ok(noCampo(e, 0).includes(DM), 'voltou');
  andaAte(e, 'manutencao'); e.perg = null!; M.avancar(e); resolveTudo(e); igual(e.turno.ativo, 0); ok(!noCampo(e).includes(NE), 'Necromancy sacrificada'); ok(!noCampo(e).includes(DM), 'criatura também'); ok(cemit(e).includes(NE) && cemit(e).includes(DM));
});

const AT = 'Abandoned Air Temple';
prova('Abandoned Air Temple', 'entra virado sem terreno básico; desvirado com básico; {T}: {W}', () => {
  const e = cena({ campo: [[0, CV]], mao: [[0, AT], A] }); terreno(e, AT); ok(objN(e, 0, AT).virada);
  const b = cena({ campo: [[0, FO]], mao: [[0, AT], A] }); terreno(b, AT); ok(!objN(b, 0, AT).virada); igual(cores(manaDe(b, AT)), 'W');
});
prova('Abandoned Air Temple', '{3}{W}, {T}: marcador +1/+1 em cada criatura minha', () => {
  const e = cena({ campo: [[0, AT], ...terr(4, PL), [0, GB], [0, HG], [0, 'Ghostly Prison'], [1, DM]], mao: [A] }); meu(e, AT);
  igual([marc(objN(e, 0, GB)), marc(objN(e, 0, HG)), marc(objN(e, 0, 'Ghostly Prison')), marc(objN(e, 1, DM))], [1, 1, 0, 0]); ok(objN(e, 0, AT).virada); igual(virados(e, PL), 4);
  const s = cena({ campo: [[0, AT], ...terr(3, PL), [0, GB]], mao: [A] }); ok(!podeAtivar(s, AT));
});

const SK = 'Spellskite';
prova('Spellskite', '0/4; {U/P}: a mágica do oponente passa a mirar o Spellskite (pago 2 de vida sem mana)', () => {
  const e = cena({ campo: [[0, SK], [0, GB]], mao: [A] }); igual(pt(e, objN(e, 0, SK)), [0, 4]);
  oponenteConjura(e, LB, 1, MT, alvoN(e, GB)); ativa(e, SK); resolveTudo(e, loga(ou(alvos(e, LB), alvoN(e, LB))));
  ok(noCampo(e, 0).includes(GB), 'urso salvo'); igual(objN(e, 0, SK).dano, 3); igual(vida(e, 0), 38);
});
prova('Spellskite', '{U/P} pago com {U}: não perco vida', () => {
  const e = cena({ campo: [[0, SK], [0, GB], [0, IS]], mao: [A] });
  oponenteConjura(e, LB, 1, MT, alvoN(e, GB)); mana(e, IS); ativa(e, SK); resolveTudo(e, loga(alvos(e, LB)));
  ok(noCampo(e, 0).includes(GB)); igual(vida(e, 0), 40); igual(virados(e, IS), 1);
});
prova('Spellskite', 'vale para habilidade: o dano do Prodigal Pyromancer vai para o Spellskite', () => {
  const e = cena({ campo: [[0, SK], [0, GB, { obj: { dano: 1 } }], [1, 'Prodigal Pyromancer']], mao: [A] }); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Prodigal Pyromancer'); if (e.perg.tipo === 'alvo') respE(e, (o: any) => o.o !== undefined && e.objs[o.o].n === GB);
  if (e.perg.j !== 0) respE(e, (o: any) => o.a === 'passar'); ativa(e, SK); resolveTudo(e, loga((p: any) => p.tipo === 'alvo' ? 0 : -1));
  ok(noCampo(e, 0).includes(GB), 'urso salvo'); igual(objN(e, 0, SK).dano, 1);
});

const SY = 'Swarmyard';
prova('Swarmyard', '{T}: {C}; {T}: regenera Rato alvo', () => {
  igual(total(manaDe(cena({ campo: [[0, SY]], mao: [A] }), SY), 'C'), 1);
  const e = cena({ campo: [[0, SY], [0, 'Typhoid Rats'], [0, MT]], mao: [[0, LB], A] }); meu(e, SY, alvos(e, 'Typhoid Rats')); ok(objN(e, 0, SY).virada);
  joga(e, LB, alvos(e, 'Typhoid Rats')); const r = objN(e, 0, 'Typhoid Rats'); ok(r, 'regenerou'); ok(r.virada, 'fica virado'); igual(r.dano || 0, 0, 'dano curado');
});
prova('Swarmyard', 'só mira Inseto, Rato, Aranha ou Esquilo', () => {
  const e = cena({ campo: [[0, SY], [0, GB], [1, 'Typhoid Rats'], [1, 'Giant Spider']], mao: [A] }); const l: string[] = []; meu(e, SY, noAlvo(e, l));
  ok(l.includes('Giant Spider') && l.includes('Typhoid Rats') && !l.includes(GB), 'alvos: ' + l);
  const s = cena({ campo: [[0, SY], [0, GB]], mao: [A] }); ok(!podeAtivar(s, SY), 'sem alvo legal');
});

const SM = 'Syphon Mind';
prova('Syphon Mind', 'cada outro jogador descarta um card; compro um por card descartado', () => {
  const e = cena({ jogs: 3, campo: terr(4, SW), mao: [[0, SM], A, [1, GB], [1, HG], [2, SR]] }); const g = grim(e);
  joga(e, SM); igual([mao(e, 1), mao(e, 2)], [1, 0]); igual(grim(e), g - 2); ok(naMaoTem(e, OT), 'eu não descarto'); igual(mao(e, 0), 3);
  const v = cena({ jogs: 3, campo: terr(4, SW), mao: [[0, SM], A, [1, GB]] }); const gv = grim(v); joga(v, SM); igual(grim(v), gv - 1, 'mão vazia não conta');
});

const AD = 'Apex Devastator';
const segueApex = (e: any, f = opJogar) => { M.avancar(e); conj(e, AD); resolveTudo(e, loga(f)); };
prova('Apex Devastator', '10/10; cascata quatro vezes: quatro mágicas de graça, pulando terreno e carta de VM 10', () => {
  const e = cena({ campo: terr(10, FO), mao: [[0, AD], A] }); for (const n of [SR, LE, HG, GB]) noGrim(e, n); noGrim(e, AD); const g = grim(e);
  segueApex(e); igual(conta(e, AD), 1, 'o Apex de VM 10 não sai na cascata'); igual(pt(e, objN(e, 0, AD)), [10, 10]);
  for (const n of [SR, LE, HG, GB]) igual(conta(e, n), 1, n); igual(grim(e), g - 4, 'o resto volta para o fundo'); igual(virados(e, FO), 10);
});
prova('Apex Devastator', 'posso não conjurar; e entrar sem ser conjurado não tem cascata', () => {
  const e = cena({ campo: terr(10, FO), mao: [[0, AD], A] }); noGrim(e, GB); const g = grim(e); segueApex(e, naoJogar); igual(conta(e, GB), 0); ok(!naMaoTem(e, GB)); igual(grim(e), g, 'foi para o fundo');
  const r = cena({ mao: [A] }); noGrim(r, GB); const gr = grim(r); entra(r, AD, 0, opJogar); igual(conta(r, GB), 0); igual(grim(r), gr);
});

const HH = 'Herd Heirloom';
prova('Herd Heirloom', '{T}: uma mana de qualquer cor, só para mágica de criatura', () => {
  const c = cena({ campo: [[0, HH]], mao: [[0, LE], [0, LB]] }); ok(podeConjurar(c, LE), 'criatura verde'); ok(podeConjurar(cena({ campo: [[0, HH]], mao: [[0, 'Serra Ascendant'], A] }), 'Serra Ascendant'), 'criatura branca: qualquer cor'); ok(!podeConjurar(c, LB), 'instantânea não');
});
prova('Herd Heirloom', '{T}: minha criatura de poder 4+ ganha atropelar e "causou dano de combate a jogador: compre um"', () => {
  const mk = (extra: any[] = []) => cena({ campo: [[0, HH], [0, HG, { obj: { marc: { '+1/+1': 1 } } }], [0, GB], [1, DM], ...extra], mao: [A] });
  const e = mk(); const l: string[] = []; meu(e, HH, ou(noAlvo(e, l), alvos(e, HG))); ok(!l.includes(GB) && !l.includes(DM), 'só a minha de poder 4+: ' + l); ok(kw(e, objN(e, 0, HG), 'atropelar'));
  const g = grim(e); ataca(e, HG, naoBloq); igual(vida(e, 1), 36); igual(grim(e), g - 1, 'um card, não o total do dano');
  proximoMeu(e); ok(!kw(e, objN(e, 0, HG), 'atropelar'), 'só neste turno'); const g2 = grim(e); ataca(e, HG, naoBloq); igual(grim(e), g2, 'gatilho acabou');
  const s = cena({ campo: [[0, HH], [0, HG]], mao: [A] }); ok(!podeAtivar(s, HH), 'poder 3 não');
});

const KV = 'Krosan Verge';
prova('Krosan Verge', 'entra virado; {T}: {C}', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, KV], A] }); terreno(e, KV); ok(objN(e, 0, KV).virada); igual(total(manaDe(cena({ campo: [[0, KV]], mao: [A] }), KV), 'C'), 1);
});
prova('Krosan Verge', '{2}, {T}, sacrifica: procura uma Floresta e uma Planície, as duas entram viradas', () => {
  const e = cena({ campo: [[0, KV], ...terr(2, W)], mao: [A] }); noGrim(e, PL); noGrim(e, FO); noGrim(e, FO); meu(e, KV, escolhe(e, FO, PL));
  ok(cemit(e).includes(KV), 'sacrificado'); igual([conta(e, FO), conta(e, PL)], [1, 1], noCampo(e).join()); ok(objN(e, 0, FO).virada && objN(e, 0, PL).virada);
  const d = cena({ campo: [[0, KV], ...terr(2, W)], mao: [A] }); noGrim(d, 'Temple Garden'); meu(d, KV, escolhe(d, 'Temple Garden')); igual(conta(d, 'Temple Garden'), 1, 'não básico com o tipo serve');
  const s = cena({ campo: [[0, KV], [0, W]], mao: [A] }); ok(!podeAtivar(s, KV));
});

const EN = 'Elesh Norn, Mother of Machines', SO = 'Soul Warden', EV = 'Elvish Visionary';
prova('Elesh Norn, Mother of Machines', '4/7 vigilância; meus gatilhos causados por permanente entrando disparam mais uma vez', () => {
  const e = cena({ campo: [[0, EN], [0, SO]], mao: [A] }); igual(pt(e, objN(e, 0, EN)), [4, 7]); ok(kw(e, objN(e, 0, EN), 'vigilancia'));
  const g = grim(e); entra(e, EV); igual(grim(e), g - 2, 'o gatilho do próprio que entrou dobra'); igual(vida(e, 0), 42, 'Soul Warden duas vezes');
  entra(e, GB, 1); igual(vida(e, 0), 44, 'permanente do oponente entrando também dobra o meu');
});
prova('Elesh Norn, Mother of Machines', 'permanente entrando não dispara habilidade de permanente do oponente', () => {
  const e = cena({ campo: [[0, EN], [1, SO]], mao: [A] }); entra(e, GB); igual(vida(e, 1), 40, 'a minha não dispara a dele'); const g = grim(e, 1); entra(e, EV, 1); igual(grim(e, 1), g, 'nem o ETB dele'); igual(vida(e, 1), 40);
});
prova('Elesh Norn, Mother of Machines', 'gatilho que não é de entrada não dobra', () => {
  const e = cena({ campo: [[0, EN], [0, 'Wurmcoil Engine']], mao: [A] }); sai(e, objN(e, 0, 'Wurmcoil Engine')); igual(fichas(e).length, 2);
});

const WE = 'Wear';
const mkW = () => cena({ campo: [[0, MT], [0, MT], [0, PL], [1, SR], [1, 'Ghostly Prison'], [1, GB]], mao: [[0, WE], A] });
const opsW = (e: any) => { e.perg = null!; M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WE); };
const usa = (e: any, pred: (o: any) => boolean, f: (p: any) => number) => { e.perg = null!; M.avancar(e); if (LOG) appendFileSync(LOG, 'ops ' + JSON.stringify(e.perg.ops) + '\n'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WE && pred(o)); resolveTudo(e, loga(f)); };
prova('Wear', 'Wear: destrói o artefato alvo (só artefato)', () => {
  const e = mkW(); const l: string[] = []; usa(e, o => o.face === 'esq', ou(noAlvo(e, l), alvos(e, SR))); ok(!noCampo(e, 1).includes(SR)); ok(noCampo(e, 1).includes('Ghostly Prison')); ok(!l.includes('Ghostly Prison') && !l.includes(GB), 'alvos: ' + l);
});
prova('Wear', 'Tear: destrói o encantamento alvo, por {W}', () => {
  const e = mkW(); const l: string[] = []; usa(e, o => o.face === 0, ou(noAlvo(e, l), alvos(e, 'Ghostly Prison'))); ok(!noCampo(e, 1).includes('Ghostly Prison'), noCampo(e, 1).join()); ok(noCampo(e, 1).includes(SR)); igual(virados(e, MT), 0); igual(virados(e, PL), 1);
});
prova('Wear', 'fundir: conjuro as duas metades da mão e destruo artefato e encantamento', () => {
  const e = mkW(); ok(opsW(e).length >= 3, 'três formas: ' + JSON.stringify(opsW(e))); usa(e, o => o.face === 'fundida', alvos(e, SR, 'Ghostly Prison')); ok(!noCampo(e, 1).includes(SR) && !noCampo(e, 1).includes('Ghostly Prison'), noCampo(e, 1).join()); igual(virados(e, MT) + virados(e, PL), 3);
});

const SA = 'Sakashima of a Thousand Faces', KD = 'Kardur, Doomscourge';
/** quantos no campo têm esse nome, já contando cópia */
const qtd = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].ctrl === j && M.dadoDe(e, e.objs[i]).n === n).length;
const copia = (e: any, n: string, l: string[] = []) => ou(vis(e, l), escolhe(e, n), (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
prova('Sakashima of a Thousand Faces', 'entra como cópia de outra criatura minha (com o gatilho de entrada dela)', () => {
  const e = cena({ campo: [...terr(4, IS), [0, EV], [1, DM]], mao: [[0, SA], A] }); const g = grim(e); const l: string[] = []; joga(e, SA, copia(e, EV, l));
  igual(qtd(e, EV), 2, noCampo(e).join()); igual(grim(e), g - 1); ok(!l.includes(DM), 'só minhas: ' + l);
});
prova('Sakashima of a Thousand Faces', 'a cópia mantém a outra habilidade dele: a regra das lendas não vale para mim', () => {
  const e = cena({ campo: [...terr(4, IS), [0, KD]], mao: [[0, SA], A] }); joga(e, SA, copia(e, KD)); igual(qtd(e, KD), 2, noCampo(e).join() + ' / ' + cemit(e));
  const m = cena({ campo: [[0, SA], [0, 'Oketra\'s Monument']], mao: [A] }); entra(m, 'Oketra\'s Monument'); igual(conta(m, 'Oketra\'s Monument'), 2, 'qualquer permanente minha');
  const o = cena({ campo: [[0, SA], [1, KD]], mao: [A] }); entra(o, KD, 1); igual(conta(o, KD, 1), 1, 'oponente continua sob a regra');
});
prova('Sakashima of a Thousand Faces', 'posso não copiar: fica 3/1', () => {
  const e = cena({ campo: [...terr(4, IS), [0, GB]], mao: [[0, SA], A] }); joga(e, SA, (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => ['nenhum', 'nao', 'pronto'].includes(o.a)) : -1); igual(conta(e, SA), 1, noCampo(e).join()); igual(pt(e, objN(e, 0, SA)), [3, 1]);
});

const UW = 'Unwind';
prova('Unwind', 'anula a mágica não criatura e desvira até três terrenos', () => {
  const e = cena({ campo: [...terr(4, IS).map(x => [x[0], x[1], { virada: true }]), ...terr(3, IS)], mao: [[0, UW], A] }); const g = grim(e, 1);
  oponenteConjura(e, DV, 3); conj(e, UW); resolveTudo(e, loga(ou(alvos(e, DV), (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.a !== 'pronto' && o.a !== 'nenhum') : -1)));
  ok(cemit(e, 1).includes(DV)); igual(grim(e, 1), g, 'anulada'); igual(virados(e, IS), 4, 'sete viradas − três');
});
prova('Unwind', 'não mira mágica de criatura', () => {
  const e = cena({ campo: terr(3, IS), mao: [[0, UW], A] }); oponenteConjura(e, GB, 2, FO); ok(!podeConjurar(e, UW), 'sem alvo legal');
});

const PP = 'Portal to Phyrexia';
prova('Portal to Phyrexia', 'ao entrar: cada oponente sacrifica três criaturas à escolha dele', () => {
  const e = cena({ jogs: 3, campo: [...terr(9, W), [0, GB], [1, GB], [1, HG], [1, DM], [1, LE], [2, GB], [2, HG]], mao: [[0, PP], A] }); const quem: number[] = [];
  joga(e, PP, (p: any) => { if (p.tipo !== 'acao') quem.push(p.j); return -1; }); igual(noCampo(e, 1).length, 1, noCampo(e, 1).join()); igual(noCampo(e, 2).length, 0); ok(noCampo(e, 0).includes(GB), 'as minhas ficam'); ok(!quem.includes(0), 'quem escolhe é o dono: ' + quem);
});
prova('Portal to Phyrexia', 'na minha manutenção: criatura de qualquer cemitério volta sob meu controle', () => {
  const e = cena({ campo: [[0, PP]], mao: [A] }); noCemit(e, GB, 1); noCemit(e, SR, 1); const l: string[] = [];
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal1'); ok(cemit(e, 1).includes(GB), 'não na do oponente');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); e.perg = null!; M.avancar(e); resolveTudo(e, loga(ou(noAlvo(e, l), alvos(e, GB))));
  ok(noCampo(e, 0).includes(GB), noCampo(e).join()); ok(!l.includes(SR), 'só criatura');
});
reprovada('Portal to Phyrexia', 'a criatura devolvida é Phyrexiana além dos outros tipos', 'não ganha o tipo Phyrexian (banco anota em falta)', () => {
  const e = cena({ campo: [[0, PP]], mao: [A] }); noCemit(e, GB); e.turno.ativo = 1; andaAte(e, 'principal1'); andaAte(e, 'manutencao'); e.perg = null!; M.avancar(e); resolveTudo(e, alvos(e, GB)); const s = subs(e, objN(e, 0, GB)); ok(s.includes('Phyrexian') && s.includes('Bear'), 'tipos: ' + s);
});

const JF = "Jhoira's Familiar", HB = 'Of Herbs and Stewed Rabbit';
prova("Jhoira's Familiar", '2/2 voar; artefato, lendária e Saga custam {1} a menos', () => {
  const b = cena({ campo: [[0, JF]], mao: [A] }); igual(pt(b, objN(b, 0, JF)), [2, 2]); ok(kw(b, objN(b, 0, JF), 'voar'));
  const k = (n: number, com = true) => cena({ campo: [...(com ? [[0, JF]] : []), ...terr(n, SW), [0, MT]], mao: [[0, KD], A] });
  ok(podeConjurar(k(2), KD), 'lendária por 3'); ok(!podeConjurar(k(2, false), KD));
  ok(podeConjurar(cena({ campo: [[0, JF], [0, W]], mao: [[0, 'Mind Stone'], A] }), 'Mind Stone'), 'artefato por 1');
  ok(podeConjurar(cena({ campo: [[0, JF], [0, PL], [0, PL]], mao: [[0, HB], A] }), HB), 'saga por 2');
});
prova("Jhoira's Familiar", 'não histórica paga cheio; o do oponente não me ajuda', () => {
  ok(!podeConjurar(cena({ campo: [[0, JF], ...terr(3, MT)], mao: [[0, HG], A] }), HG), 'criatura comum');
  ok(!podeConjurar(cena({ campo: [[1, JF], [0, W]], mao: [[0, 'Mind Stone'], A] }), 'Mind Stone'), 'do oponente');
});

const OM = "Oketra's Monument", WM = 'Windborn Muse';
prova("Oketra's Monument", 'mágica de criatura branca custa {1} a menos; outras não', () => {
  const b = cena({ campo: [[0, OM], ...terr(3, PL)], mao: [[0, WM], A] }); ok(podeConjurar(b, WM), 'branca por 3');
  ok(!podeConjurar(cena({ campo: [[0, OM], ...terr(3, MT)], mao: [[0, HG], A] }), HG), 'vermelha paga cheio');
  ok(!podeConjurar(cena({ campo: [[0, OM], [0, PL], [0, PL]], mao: [[0, HB], A] }), HB), 'branca não criatura paga cheio');
});
prova("Oketra's Monument", 'conjurar qualquer criatura: ficha Guerreiro 1/1 branca com vigilância; não criatura e entrar sem conjurar não', () => {
  const e = cena({ campo: [[0, OM], [0, FO], [0, FO]], mao: [[0, GB], A] }); joga(e, GB); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]); ok(subs(e, f[0]).includes('Warrior') && kw(e, f[0], 'vigilancia'), 'guerreiro vigilante');
  const n = cena({ campo: [[0, OM], [0, W]], mao: [[0, SR], A] }); joga(n, SR); igual(fichas(n).length, 0); entra(n, GB); igual(fichas(n).length, 0, 'não foi conjurada');
  const o = cena({ campo: [[0, OM]], mao: [A] }); o.turno.ativo = 1; o.por(1, OT, { zona: 'mao' }); ok(minhaVezDe(o, 1).includes(OT)); conj(o, OT); resolveTudo(o); igual(fichas(o).length, 0, 'do oponente não');
});

const BM = 'Barren Moor';
prova('Barren Moor', 'entra virado; {T}: {B}; reciclar {B}', () => {
  const e = cena({ mao: [[0, BM], A] }); terreno(e, BM); ok(objN(e, 0, BM).virada); igual(cores(manaDe(cena({ campo: [[0, BM]], mao: [A] }), BM)), 'B');
  const c = cena({ campo: [[0, SW]], mao: [[0, BM], A] }); const g = grim(c); ciclar(c, BM); ok(cemit(c).includes(BM)); igual(grim(c), g - 1); igual(virados(c, SW), 1);
  const s = cena({ campo: [[0, MT]], mao: [[0, BM], A] }); ok(!podeAtivar(s, BM), 'precisa de {B}');
});

const BS = 'Blossoming Sands';
prova('Blossoming Sands', 'entra virado; ao entrar ganho 1; {T}: {G} ou {W}', () => {
  const e = cena({ mao: [[0, BS], A] }); terreno(e, BS); ok(objN(e, 0, BS).virada); igual(vida(e, 0), 41); igual(cores(manaDe(cena({ campo: [[0, BS]], mao: [A] }), BS)), 'WG');
});

const BC = 'Badgermole Cub';
prova('Badgermole Cub', '2/2; ao entrar: dobra 1 — meu terreno vira criatura 0/0 com ímpeto e um marcador, ainda terreno', () => {
  const e = cena({ campo: [[0, MT], [1, FO]], mao: [A] }); const l: string[] = []; entra(e, BC, 0, ou(noAlvo(e, l), alvos(e, MT))); const m = objN(e, 0, MT);
  igual(pt(e, objN(e, 0, BC)), [2, 2]); ok(M.temTipo(e, m, 'Creature') && M.temTipo(e, m, 'Land'), 'criatura e terreno'); igual(pt(e, m), [1, 1]); ok(kw(e, m, 'pressa'), 'ímpeto'); ok(!l.includes(FO), 'só meu: ' + l);
});
prova('Badgermole Cub', 'o terreno dobrado que morre ou é exilado volta virado', () => {
  for (const z of ['cemiterio', 'exilio'] as const) {
    const e = cena({ campo: [[0, MT]], mao: [A] }); entra(e, BC, 0, alvos(e, MT)); sai(e, objN(e, 0, MT), z); const m = objN(e, 0, MT); ok(m, 'voltou de ' + z); ok(m.virada, 'virado'); ok(!M.temTipo(e, m, 'Creature'), 'terreno comum de novo');
  }
});
prova('Badgermole Cub', 'virar criatura para mana dá um {G} a mais; terreno comum e criatura do oponente não', () => {
  ok(podeConjurar(cena({ campo: [[0, BC], [0, LE]], mao: [[0, GB], A] }), GB), 'Elfos dão duas');
  ok(!podeConjurar(cena({ campo: [[0, BC], [0, FO]], mao: [[0, GB], A] }), GB), 'Floresta comum dá uma');
  ok(!podeConjurar(cena({ campo: [[1, BC], [0, LE]], mao: [[0, GB], A] }), GB), 'Cub do oponente');
  const t = cena({ campo: [[0, FO]], mao: [[0, GB], A] }); entra(t, BC, 0, alvos(t, FO)); ok(podeConjurar(t, GB), 'terreno dobrado é criatura');
});

const BL = 'Blackcleave Cliffs';
prova('Blackcleave Cliffs', 'desvirado com até dois outros terrenos; virado com três; {B} ou {R}', () => {
  for (const n of [0, 2]) { const e = cena({ campo: terr(n, W), mao: [[0, BL], A] }); terreno(e, BL); ok(!objN(e, 0, BL).virada, 'com ' + n); }
  const t = cena({ campo: terr(3, W), mao: [[0, BL], A] }); terreno(t, BL); ok(objN(t, 0, BL).virada); igual(cores(manaDe(cena({ campo: [[0, BL]], mao: [A] }), BL)), 'BR');
});

const HI = "Hunter's Insight";
const mkH = (extra: any[] = []) => cena({ campo: [...terr(3, FO), [0, HG], [0, GB], [1, DM], ...extra], mao: [[0, HI], A] });
prova("Hunter's Insight", 'a criatura escolhida causando dano de combate a jogador: compro esse tanto', () => {
  const e = mkH(); const l: string[] = []; joga(e, HI, ou(noAlvo(e, l), alvos(e, HG))); ok(!l.includes(DM), 'só minha: ' + l); const g = grim(e); ataca(e, HG, naoBloq); igual(grim(e), g - 3);
  const o = mkH(); joga(o, HI, alvos(o, HG)); const go = grim(o); ataca(o, GB, naoBloq); igual(grim(o), go, 'outra criatura não');
  const b = mkH(); joga(b, HI, alvos(b, HG)); const gb = grim(b); ataca(b, HG, (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((q: any) => q.a === 'bloquear') : -1); igual(grim(b), gb, 'bloqueada não');
  const t = mkH(); joga(t, HI, alvos(t, HG)); proximoMeu(t); const gt = grim(t); ataca(t, HG, naoBloq); igual(grim(t), gt, 'só neste turno');
});
prova("Hunter's Insight", 'vale para dano em planeswalker', () => {
  const e = mkH([[1, 'Jace, Wielder of Mysteries', { obj: { marc: { loyalty: 6 } } }]]); joga(e, HI, alvos(e, HG)); const g = grim(e); const j = objN(e, 1, 'Jace, Wielder of Mysteries');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG), { o: j.id }); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(naoBloq)); igual(j.marc.loyalty, 3); igual(grim(e), g - 3);
});

const WC = 'Wurmcoil Engine';
prova('Wurmcoil Engine', '6/6 toque mortífero e vínculo; morrendo cria dois Vermes 3/3, um com cada', () => {
  const e = cena({ campo: [[0, WC]], mao: [A] }); const o = objN(e, 0, WC); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'toqueMortifero') && kw(e, o, 'vinculoVida'));
  sai(e, o); const f = fichas(e); igual(f.length, 2); for (const x of f) { igual(pt(e, x), [3, 3]); ok(M.temTipo(e, x, 'Artifact') && subs(e, x).includes('Wurm') && subs(e, x).includes('Phyrexian'), 'tipos'); }
  igual(f.map((x: any) => [kw(e, x, 'toqueMortifero'), kw(e, x, 'vinculoVida')]).sort(), [[false, true], [true, false]]);
  const z = cena({ campo: [[0, WC]], mao: [A] }); sai(z, objN(z, 0, WC), 'exilio'); igual(fichas(z).length, 0, 'exilado não');
});

const JA = 'Jace, Wielder of Mysteries';
const lo = (e: any) => objN(e, 0, JA).marc.loyalty;
const semGrim = (e: any, j = 0) => { e.jogs[j].zonas.grimorio.length = 0; };
const jc = (l: number, extra: any[] = [], mz: any[] = []) => cena({ campo: [[0, JA, { obj: { marc: { loyalty: l } } }], ...extra], mao: [...mz, A] });
const venci = (e: any) => e.fim?.vencedor === 0;
prova('Jace, Wielder of Mysteries', 'lealdade 4; +1: o jogador alvo moi duas e eu compro uma', () => {
  const c = cena({ campo: terr(4, IS), mao: [[0, JA], A] }); joga(c, JA); igual(lo(c), 4);
  const e = jc(4); const g = grim(e), g1 = grim(e, 1); meu(e, JA, alvoJ(1)); igual(lo(e), 5); igual(grim(e, 1), g1 - 2); igual(cemit(e, 1).length, 2); igual(grim(e), g - 1);
});
prova('Jace, Wielder of Mysteries', 'comprar com o grimório vazio: venço o jogo', () => {
  const e = jc(4, [[0, IS], [0, IS], [0, IS]], [[0, DV]]); semGrim(e); joga(e, DV); ok(venci(e), 'fim: ' + JSON.stringify(e.fim));
});
prova('Jace, Wielder of Mysteries', '−8: compro sete; grimório vazio depois, venço; sobrando card, não', () => {
  const e = jc(9); e.jogs[0].zonas.grimorio.length = 7; e.perg = null!; M.avancar(e); const n = ofertas(e, 'ativar').filter((x: string) => x === JA).length; meu(e, JA, nada, n - 1); ok(venci(e), 'sete exatos: ' + JSON.stringify(e.fim));
  const s = jc(9); const g = grim(s); meu(s, JA, nada, 1); igual(grim(s), g - 7); ok(!s.fim, 'ainda há grimório'); igual(lo(s), 1);
});
