// src/motor/testes/prova/mesa-lote77.test.ts — T69 lote 77: 24 cartas da lista fixa do FARSEER (de Blightsteel Colossus a Chain of Vapor).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, ate, atacaCom, fecha } from './ajuda';
const LOG = process.env.LOG77;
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
const AY = 'Ayara, First of Locthwain';
const joga2 = (e: any, n: string) => { conj(e, n); resolveTudo(e); };
const cor = (c: string) => (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.cor === c || o.c === c || o.v === c) : -1;
const tes = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub.includes('Treasure')).length;
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const nada = (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => ['nenhum', 'pronto', 'nao', 'naoPagar'].includes(o.a)) : -1;
const paga = (sim_: boolean) => (p: any) => p.tipo.startsWith('aMenosQue') || p.tipo === 'custo' || p.tipo === 'pagar' ? p.ops.findIndex((o: any) => o.a === (sim_ ? 'pagar' : 'naoPagar')) : -1;
const naoBloq = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const vis = (e: any, l: string[]) => (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; };
const atacaTodos = (e: any, ns: string[], f = (_p: any) => -1, jog = 1) => { ate(e, 'atacar'); for (const n of ns) atacaCom(e, objN(e, 0, n), { jog }); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const desvira = (e: any) => { for (const i of e.campo) e.objs[i].virada = false; limpa(e); };

prova('Blightsteel Colossus', '11/11 atropelar, infectar, indestrutível; iria ao cemitério de qualquer lugar: volta embaralhado', () => {
  const X = 'Blightsteel Colossus';
  const e = cena({ campo: [[0, X], [1, GB]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [11, 11]); ok(kw(e, o, 'atropelar') && kw(e, o, 'infectar') && kw(e, o, 'indestrutivel'));
  atacaTodos(e, [X], (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((q: any) => q.a === 'bloquear') : -1); igual((e.jogs[1] as any).veneno, 9, 'atropela 9 como veneno'); igual(vida(e, 1), 40); ok(cemit(e, 1).includes(GB), 'o bloqueador morre');
  for (const z of ['campo', 'mao', 'grimorio']) { const c = cena({ mao: [A] }); const q = c.por(0, X, z === 'campo' ? undefined : { zona: z }); const g = grim(c); c.perg = null!; M.mover(c, q.id, 'cemiterio'); M.avancar(c); ok(!cemit(c).includes(X), 'de ' + z + ' não vai ao cemitério'); ok(naZona(c, 0, 'grimorio').includes(X), 'de ' + z + ' para o grimório'); igual(grim(c), z === 'grimorio' ? g : g + 1, 'uma carta no grimório'); }
});

const FP = 'Fountainport';
prova('Fountainport', '{C}; {2} + sacrificar ficha: comprar; {3} + 1 vida: Peixe 1/1 azul; {4}: Tesouro', () => {
  igual(total(manaDe(cena({ campo: [[0, FP]], mao: [A] }), FP), 'C'), 1);
  const e = cena({ campo: [[0, FP], ...terr(4, W)], mao: [A] }); meu(e, FP, () => -1, ativas(e, FP) - 1); igual(tes(e), 1, 'Tesouro'); ok(objN(e, 0, FP).virada);
  const p = cena({ campo: [[0, FP], ...terr(3, W)], mao: [A] }); meu(p, FP, () => -1, 0); const f = fichas(p)[0]; ok(f, 'ficha'); const d = M.dadoDe(p, f); ok(d.sub.includes('Fish') && String(d.cores) === 'U', 'Peixe azul'); igual(pt(p, f), [1, 1]); igual(vida(p, 0), 39, 'pagou 1');
  desvira(p); const m = mao(p); meu(p, FP, () => -1, 0); igual(mao(p), m + 1, 'comprou'); igual(fichas(p).length, 0, 'sacrificou a ficha');
  const s = cena({ campo: [[0, FP], ...terr(2, W), [0, GB]], mao: [A] }); igual(ativas(s, FP), 0, 'sem ficha e sem {3} nada');
});

const SE = 'Solve the Equation';
prova('Solve the Equation', 'busca instantânea ou feitiço, revela, mão', () => {
  for (const alvo of [LB, DV]) { const e = cena({ campo: terr(3, IS), mao: [[0, SE], A] }); noGrim(e, GB); noGrim(e, alvo); noGrim(e, SR); const l: string[] = []; joga(e, SE, ou(vis(e, l), escolhe(e, alvo))); ok(naMaoTem(e, alvo), alvo); ok(!l.includes(GB) && !l.includes(SR), 'só instantânea/feitiço: ' + l); }
});

const CD = 'Cut a Deal';
prova('Cut a Deal', 'cada oponente compra; compro uma por oponente que comprou', () => {
  const e = cena({ jogs: 4, campo: terr(3, PL), mao: [[0, CD], A] }); const g = [0, 1, 2, 3].map(j => grim(e, j)); joga(e, CD); igual([0, 1, 2, 3].map(j => g[j] - grim(e, j)), [3, 1, 1, 1]);
});

const AC = 'Archon of Cruelty';
const arconte = (e: any) => { igual(vida(e, 1), 37, 'perdeu 3'); igual(vida(e, 0), 43, 'ganhei 3'); };
prova('Archon of Cruelty', '6/6 voar; entra: oponente alvo sacrifica criatura, descarta, perde 3; compro 1 e ganho 3', () => {
  const e = cena({ campo: [...terr(8, SW), [1, GB], [1, SR], [0, HG]], mao: [[0, AC], A] }); e.por(1, DV, { zona: 'mao' }); limpa(e); const g = grim(e); const quem: number[] = []; joga(e, AC, (p: any) => { if (p.tipo === 'sacrificar' || p.tipo === 'descartar') quem.push(p.j); return -1; });
  const o = objN(e, 0, AC); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'voar')); ok(cemit(e, 1).includes(GB) && cemit(e, 1).includes(DV), 'sacrificou e descartou'); ok(noCampo(e, 1).includes(SR), 'artefato não'); ok(noCampo(e, 0).includes(HG), 'o meu não'); arconte(e); igual(grim(e), g - 1); ok(quem.every(j => j === 1), 'quem escolhe é o oponente: ' + quem);
  const v = cena({ campo: terr(8, SW), mao: [[0, AC], A] }); joga(v, AC); arconte(v);
});
prova('Archon of Cruelty', 'atacando, dispara de novo', () => {
  const e = cena({ campo: [[0, AC], [1, GB]], mao: [A] }); atacaTodos(e, [AC], naoBloq); ok(cemit(e, 1).includes(GB)); igual(vida(e, 1), 31, '3 do gatilho + 6'); igual(vida(e, 0), 43);
});

const AA = "Alhammarret's Archive";
prova("Alhammarret's Archive", 'ganho o dobro de vida', () => {
  const e = cena({ campo: [[0, AA], [0, SW]], mao: [[0, 'Zuran Orb'], A] }); joga(e, 'Zuran Orb'); meu(e, 'Zuran Orb'); igual(vida(e, 0), 44, '2 vira 4');
});
prova("Alhammarret's Archive", 'compro duas em vez de uma, menos a primeira compra da etapa de compra', () => {
  const e = cena({ campo: [[0, AA], ...terr(3, IS)], mao: [[0, DV], A] }); const g = grim(e); joga(e, DV); igual(grim(e), g - 4, 'Divination compra 4');
  const t = cena({ campo: [[0, AA]], mao: [A] }); andaAte(t, 'manutencao'); andaAte(t, 'principal1'); andaAte(t, 'manutencao'); const gt = grim(t); andaAte(t, 'principal1'); igual(t.turno.ativo, 0); igual(grim(t), gt - 1, 'a da etapa de compra é uma só');
  const o = cena({ campo: [[0, AA]], mao: [A] }); const go = grim(o, 1); oponenteConjura(o, DV, 3); resolveTudo(o); igual(grim(o, 1), go - 2, 'oponente normal');
});

const AP = 'Approach of the Second Sun';
prova('Approach of the Second Sun', 'primeira vez: vai para a 7ª posição do topo e ganho 7; segunda vez: ganho o jogo', () => {
  const e = cena({ campo: terr(7, PL), mao: [[0, AP], A] }); joga(e, AP); igual(vida(e, 0), 47); const g = e.jogs[0].zonas.grimorio; igual(e.objs[g[g.length - 7]].n, AP, '7ª do topo'); ok(!cemit(e).includes(AP)); ok(!e.fim, 'não ganhou');
  e.por(0, AP, { zona: 'mao' }); desvira(e); joga(e, AP); ok(e.fim || (e.jogs[1] as any).saiu, 'ganhei o jogo');
});

const SS = 'Sejiri Shelter';
prova('Sejiri Shelter', 'criatura minha ganha proteção contra a cor escolhida até o fim do turno', () => {
  const e = cena({ campo: [[0, PL], [0, W], [0, GB], [1, HG]], mao: [[0, SS], A] }); const al: string[] = []; joga(e, SS, ou(cor('R'), nomesAlvo(e, al), alvoN(e, GB))); ok(!al.includes(HG), 'só minha: ' + al);
  ok(bloqueadores(e, GB).length === 0, 'protegida de vermelho: o Gigante não bloqueia');
  const d = cena({ campo: [[0, PL], [0, W], [0, GB], [1, HG]], mao: [[0, SS], A] }); joga(d, SS, ou(cor('R'), alvoN(d, GB))); meuTurno(d); desvira(d); igual(bloqueadores(d, GB), [HG], 'acaba no fim do turno');
});
prova('Sejiri Shelter', 'verso Sejiri Glacier: entra virado, {T}: {W}', () => {
  const e = cena({ mao: [[0, SS], A] }); face(e, SS); const o = e.objs[e.campo[0]]; ok(o.virada, 'virado'); o.virada = false; limpa(e); igual(cores(pacotes(e, o)), 'W');
});

const AD = 'All Is Dust';
prova('All Is Dust', 'cada jogador sacrifica os permanentes com cor (indestrutível também); incolores e terrenos ficam', () => {
  const e = cena({ campo: [...terr(7, W), [0, GB], [0, SR], [1, HG], [1, 'Phyrexian Arena'], [1, 'Ornithopter'], [1, FO]], mao: [[0, AD], A] }); joga(e, AD);
  ok(cemit(e).includes(GB) && cemit(e, 1).includes(HG) && cemit(e, 1).includes('Phyrexian Arena'), 'coloridos saem'); ok(noCampo(e, 0).includes(SR) && noCampo(e, 1).includes('Ornithopter') && noCampo(e, 1).includes(FO), 'incolores ficam'); igual(noCampo(e, 0).filter((n: string) => n === W).length, 7);
});

const CR = 'Crashing Drawbridge';
prova('Crashing Drawbridge', '0/4 defensor; {T}: minhas criaturas ganham ímpeto até o fim do turno', () => {
  const e = cena({ campo: [[0, CR], [0, GB], [1, HG]], mao: [A] }); e.turno.n = 3; const o = objN(e, 0, CR); igual(pt(e, o), [0, 4]); ok(kw(e, o, 'defensor')); meu(e, CR); ok(o.virada); ok(kw(e, objN(e, 0, GB), 'pressa')); ok(!kw(e, objN(e, 1, HG), 'pressa'), 'só minhas'); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, GB), 'pressa'));
  const n = cena({ campo: [...terr(2, W)], mao: [[0, CR], A] }); joga(n, CR); igual(ativas(n, CR), 0, 'recém-chegado não pode virar');
});

const AG = "Agadeem's Awakening";
prova("Agadeem's Awakening", 'X: devolve criaturas do meu cemitério com valores de mana diferentes, todos ≤ X', () => {
  const e = cena({ campo: terr(7, SW), mao: [[0, AG], A] }); for (const n of [LE, GB, HG, 'Serra Angel']) noCemit(e, n); noCemit(e, SR); noCemit(e, 'Ornithopter', 1); const al: string[] = [];
  joga(e, AG, ou(xis(4), nomesAlvo(e, al), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined) : -1)); ok(!al.includes(SR) && !al.includes('Ornithopter') && !al.includes('Serra Angel'), 'só criatura minha de VM ≤ 4: ' + al); ok([LE, GB, HG].every(n => noCampo(e, 0).includes(n)), 'voltaram: ' + noCampo(e, 0));
  const d = cena({ campo: terr(5, SW), mao: [[0, AG], A] }); noCemit(d, GB); noCemit(d, GB); joga(d, AG, ou(xis(2), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined) : -1)); igual(noCampo(d, 0).filter((n: string) => n === GB).length, 1, 'mesmo VM só uma');
});
prova("Agadeem's Awakening", 'verso Agadeem, the Undercrypt: pago 3 de vida ou entra virado; {T}: {B}', () => {
  const v = (s: boolean) => { const e = cena({ mao: [[0, AG], A] }); face(e, AG, paga(s)); return [e, e.objs[e.campo[0]]] as const; };
  const [a, oa] = v(true); ok(!oa.virada); igual(vida(a, 0), 37); igual(cores(pacotes(a, oa)), 'B'); const [b, ob] = v(false); ok(ob.virada); igual(vida(b, 0), 40);
});

const BC = 'Bloodfell Caves';
prova('Bloodfell Caves', 'entra virado; ganho 1; {T}: {B} ou {R}', () => {
  const e = cena({ mao: [[0, BC], A] }); terreno(e, BC); ok(objN(e, 0, BC).virada); igual(vida(e, 0), 41); igual(cores(manaDe(cena({ campo: [[0, BC]], mao: [A] }), BC)), 'BR');
});

const CS_ = 'Cabal Stronghold';
prova('Cabal Stronghold', '{C}; {3},{T}: {B} por Pântano básico meu', () => {
  igual(total(manaDe(cena({ campo: [[0, CS_]], mao: [A] }), CS_), 'C'), 1);
  const na = (pantanos: string[]) => { const e = cena({ campo: [[0, CS_], ...pantanos.map(x => [0, x]), ...terr(3, W)], mao: [A] }); const cs = objN(e, 0, CS_); M.avancar(e); for (let i = 0; i < 3; i++) respE(e, (o: any) => o.a === 'mana' && e.objs[o.id].n === W); respE(e, (o: any) => o.a === 'mana' && o.id === cs.id && o.k === 1); return (e.jogs[0] as any).reserva.B; };
  igual(na([SW, SW]), 2, 'um {B} por Pântano básico'); igual(na([SW, 'Witch\'s Cottage']), 1, 'o não básico não conta'); igual(na([SW, SW, SW]), 3);
});
prova('Cabal Stronghold', 'a habilidade {3},{T} paga mágicas como as outras fontes de mana', () => {   // conserto: o plano aceita filtro que dá menos do que custa (mana-plano.ts)
  const com = (sw: number, w: number) => cena({ campo: [[0, CS_], ...terr(sw, SW), ...terr(w, W)], mao: [[0, AY], A] });
  ok(podeConjurar(com(2, 3), AY)); ok(podeConjurar(com(2, 2), AY), 'um {B} ajuda a pagar o {3}'); ok(!podeConjurar(com(2, 1), AY), 'sem o {3} não'); ok(!podeConjurar(com(1, 3), AY), 'um {B} do Stronghold mais um do Pântano não bastam');
  const e = com(2, 3); joga(e, AY); ok(noCampo(e, 0).includes(AY), 'conjurada pagando pelo plano');
});

const CG = 'Caged Sun';
prova('Caged Sun', 'escolhe cor; minhas criaturas da cor +1/+1; terreno que gera a cor gera uma a mais', () => {
  const e = cena({ campo: [...terr(6, W), [0, GB], [0, 'Serra Angel'], [1, GB]], mao: [[0, CG], A] }); joga(e, CG, cor('G')); igual(pt(e, objN(e, 0, GB)), [3, 3]); igual(pt(e, objN(e, 0, 'Serra Angel')), [4, 4]); igual(pt(e, objN(e, 1, GB)), [2, 2]);
  const fo = e.por(0, FO); const le = e.por(0, LE); le.virouCampo = 0; limpa(e); M.avancar(e); respE(e, (o: any) => o.a === 'mana' && o.id === fo.id); igual((e.jogs[0] as any).reserva.G, 2, 'Floresta: GG');
  (e.jogs[0] as any).reserva.G = 0; respE(e, (o: any) => o.a === 'mana' && o.id === le.id); igual((e.jogs[0] as any).reserva.G, 1, 'criatura não é terreno');
});

const DP = 'Dispel';
prova('Dispel', 'anula mágica instantânea', () => {
  const e = cena({ campo: [[0, IS], [0, GB]], mao: [[0, DP], A] }); oponenteConjura(e, 'Beast Within', 3, FO, alvoN(e, GB)); ok(naVez(e, DP)); joga2(e, DP); ok(noCampo(e, 0).includes(GB), 'anulada'); ok(cemit(e, 1).includes('Beast Within'));
});
prova('Dispel', 'não mira feitiço', () => {
  const e = cena({ campo: [[0, IS], [0, IS]], mao: [[0, DP], [0, 'Opt'], A] }); oponenteConjura(e, DV, 3); ok(naVez(e, 'Opt'), 'tenho prioridade'); ok(!naVez(e, DP), 'feitiço não é alvo');
});

const CC = 'Cabaretti Courtyard';
prova('Cabaretti Courtyard', 'entra, é sacrificado; busca Montanha, Floresta ou Planície básica virada e ganho 1', () => {
  for (const t of [MT, FO, PL]) { const e = cena({ mao: [[0, CC], A] }); noGrim(e, IS); noGrim(e, t); noGrim(e, MG); const l: string[] = []; terreno(e, CC, ou(vis(e, l), escolhe(e, t))); ok(cemit(e).includes(CC), 'sacrificado'); ok(noCampo(e, 0).includes(t), t); ok(objN(e, 0, t).virada, 'virado'); igual(vida(e, 0), 41); ok(!l.includes(IS) && !l.includes(MG), 'só os três: ' + l); }
});

const BW = 'Blighted Woodland';
prova('Blighted Woodland', '{C}; {3}{G},{T}, sacrifique: até dois básicos virados', () => {
  igual(total(manaDe(cena({ campo: [[0, BW]], mao: [A] }), BW), 'C'), 1);
  const e = cena({ campo: [[0, BW], ...terr(3, W), [0, FO]], mao: [A] }); e.por(0, IS, { zona: 'grimorio' }); e.por(0, SW, { zona: 'grimorio' }); e.por(0, MG, { zona: 'grimorio' }); const l: string[] = []; meu(e, BW, ou(vis(e, l), escolhe(e, IS, SW))); ok(cemit(e).includes(BW)); ok(noCampo(e, 0).includes(IS) && noCampo(e, 0).includes(SW), 'os dois: ' + noCampo(e, 0)); ok(objN(e, 0, IS).virada && objN(e, 0, SW).virada); ok(!l.includes(MG), 'só básico');
  const s = cena({ campo: [[0, BW], ...terr(4, W)], mao: [A] }); igual(ativas(s, BW), 0, 'sem {G} não');
});

const MP = 'Mechanized Production';
const prod_ = (n: number) => { const e = cena({ campo: [...terr(4, IS), ...Array(n).fill([0, SR]), [1, 'Mind Stone']], mao: [[0, MP], A] }); const al: string[] = []; joga(e, MP, ou(nomesAlvo(e, al), alvoN(e, SR), (p: any) => p.tipo === 'encantar' ? p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === SR) : -1)); return e; };
prova('Mechanized Production', 'encanta artefato meu; minha manutenção: ficha cópia; com 8 artefatos de mesmo nome, ganho', () => {
  const e = prod_(1); ok(noCampo(e, 0).includes(MP), 'aura no campo'); meuTurno(e); igual(noCampo(e, 0).filter((n: string) => n === SR).length, 2, 'copiou'); ok(!e.fim && !(e.jogs[1] as any).saiu);
  const g = prod_(7); try { meuTurno(g); } catch { /* o jogo acaba no meio */ } ok(g.fim || (g.jogs[1] as any).saiu, 'oito Sol Ring: ganhei');
  const a = cena({ campo: [...terr(4, IS), [1, SR]], mao: [[0, MP], A] }); ok(!podeConj2(a, MP), 'artefato do oponente não');
});

const WR = 'Wilderness Reclamation';
prova('Wilderness Reclamation', 'no meu passo final, desviro todos os meus terrenos', () => {
  const corre = (com: boolean) => { const e = cena({ campo: [...(com ? [[0, WR]] : []), ...terr(2, FO), [0, GB]], mao: [A] }); for (const i of e.campo) e.objs[i].virada = true; limpa(e); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); return e; };
  const e = corre(true); igual(virados(e, FO), 0, 'desvirou no meu passo final'); ok(objN(e, 0, GB).virada, 'criatura não'); igual(virados(corre(false), FO), 2, 'sem o encantamento ficam viradas');
});

const KG = 'Karmic Guide';
const guia = () => { const e = cena({ campo: terr(5, PL), mao: [[0, KG], A] }); noCemit(e, HG); noCemit(e, SR); noCemit(e, GB, 1); const al: string[] = []; joga(e, KG, ou(nomesAlvo(e, al), alvoN(e, HG))); return [e, al] as const; };
prova('Karmic Guide', '2/2 voar, proteção contra preto; ao entrar devolve criatura do meu cemitério', () => {
  const [e, al] = guia(); const o = objN(e, 0, KG); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'voar')); ok(noCampo(e, 0).includes(HG), 'voltou'); ok(!al.includes(SR) && !al.includes(GB), 'só criatura minha: ' + al);
  const b = cena({ campo: [[0, KG], [1, 'Vampire Nighthawk']], mao: [A] }); igual(bloqueadores(b, KG), [], 'preta não bloqueia');
});
prova('Karmic Guide', 'eco {3}{W}{W}: na próxima manutenção paga ou sacrifica; só uma vez', () => {
  const corre = (s: boolean) => { const [e] = guia(); desvira(e); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao', loga(paga(s))); andaAte(e, 'principal1', loga(paga(s))); return e; };
  const n = corre(false); ok(cemit(n).includes(KG), 'não pagou: sacrificada'); const p = corre(true); ok(noCampo(p, 0).includes(KG), 'pagou: fica'); igual(virados(p, PL), 5, 'pagou 5'); meuTurno(p); ok(noCampo(p, 0).includes(KG), 'não cobra de novo');
});

const WV = 'Willowrush Verge';
prova('Willowrush Verge', '{T}: {U}; {T}: {G} só com Floresta ou Ilha', () => {
  const c = (o: string[], j = 0) => cores(manaDe(cena({ campo: [[0, WV], ...o.map(t => [j, t])], mao: [A] }), WV));
  igual(c([]), 'U'); igual(c([FO]), 'UG'); igual(c([IS]), 'UG'); igual(c([SW, MT, PL, W, WV]), 'U'); igual(c([FO], 1), 'U');
  const e = cena({ mao: [[0, WV], A] }); terreno(e, WV); ok(!objN(e, 0, WV).virada);
});

const IV = 'Inspiring Statuary';
prova('Inspiring Statuary', 'minhas mágicas não-artefato têm improvisar', () => {
  const e = cena({ campo: [[0, IV], [0, FO], [0, 'Ornithopter']], mao: [[0, GB], A] }); ok(podeConjurar(e, GB), 'Floresta + 1 artefato improvisado paga {1}{G}');
  const c = cena({ campo: [[0, IV], [0, 'Ornithopter']], mao: [[0, 'Sol Ring'], A] }); ok(!podeConjurar(c, 'Sol Ring'), 'mágica de artefato não improvisa');
  const s = cena({ campo: [[0, FO], [0, 'Ornithopter']], mao: [[0, GB], A] }); ok(!podeConjurar(s, GB), 'controle: sem a Estatuária não paga');
});

const SK = 'Sokenzan, Crucible of Defiance';
const canal = (e: any) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SK); };
prova('Sokenzan, Crucible of Defiance', '{T}: {R}; canalizar {3}{R}: dois Espíritos 1/1 incolores com ímpeto; {1} a menos por criatura lendária minha', () => {
  igual(cores(manaDe(cena({ campo: [[0, SK]], mao: [A] }), SK)), 'R');
  const c = (n: number, lend: string[] = [], j = 0) => cena({ campo: [...terr(n, MT), ...lend.map(x => [j, x])], mao: [[0, SK], A] });
  ok(canal(c(4))); ok(!canal(c(3)), '3 não'); ok(canal(c(3, [AY])), 'uma lendária: 3'); ok(!canal(c(3, [AY], 1)), 'lendária do oponente não'); ok(!canal(c(3, [GB])), 'não lendária não');
  const e = c(4); canal(e); ativa(e, SK); resolveTudo(e); ok(cemit(e).includes(SK), 'descartou'); const f = fichas(e); igual(f.length, 2); for (const t of f) { igual(pt(e, t), [1, 1]); const d = M.dadoDe(e, t); ok(d.sub.includes('Spirit') && !String(d.cores), 'incolor'); ok(kw(e, t, 'pressa')); } andaAte(e, 'manutencao'); ok(!kw(e, f[0], 'pressa'), 'ímpeto só no turno');
});

const CV = 'Chain of Vapor';
prova('Chain of Vapor', 'devolve permanente não-terreno à mão do dono', () => {
  const e = cena({ campo: [[0, IS], [0, GB], [1, SR], [1, FO]], mao: [[0, CV], A] }); const al: string[] = []; joga(e, CV, ou(nomesAlvo(e, al), alvoN(e, SR), nada)); ok(naMaoTem(e, SR, 1)); ok(!al.includes(FO) && !al.includes(IS), 'terreno não: ' + al);
});
prova('Chain of Vapor (copiar)', 'o controlador pode sacrificar um terreno para copiar a mágica', () => {
  const e = cena({ campo: [[0, IS], [1, SR], [1, FO], [0, GB]], mao: [[0, CV], A] }); joga(e, CV, ou(alvoN(e, SR), sim(true), (p: any) => p.tipo === 'sacrificar' ? 0 : -1, alvoN(e, GB))); ok(cemit(e, 1).includes(FO), 'sacrificou o terreno'); ok(naMaoTem(e, GB), 'copiou');
  const n = cena({ campo: [[0, IS], [1, SR], [1, FO], [0, GB]], mao: [[0, CV], A] }); joga(n, CV, ou(alvoN(n, SR), sim(false))); ok(naMaoTem(n, SR, 1) && !cemit(n, 1).includes(FO), 'controle: recusou, não sacrifica'); ok(noCampo(n, 0).includes(GB), 'e não copia');
});
